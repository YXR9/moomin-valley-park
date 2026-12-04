import { NextRequest, NextResponse } from 'next/server';
import {
  classifyOpenMeteoWeather,
  type WeatherInfo,
} from '@/lib/weather';

// Default fallback coordinates: Moominvalley Park (Hannō, Saitama, Japan)
const PARK_LAT = 35.8722;
const PARK_LON = 139.3277;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const latParam = searchParams.get('lat');
  const lonParam = searchParams.get('lon');

  let lat: number | null = latParam ? Number(latParam) : null;
  let lon: number | null = lonParam ? Number(lonParam) : null;
  let source: WeatherInfo['source'] = 'gps';
  let locationLabel = '目前位置';

  if (
    lat === null ||
    lon === null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180
  ) {
    lat = null;
    lon = null;

    // Fallback 1: lightweight IP geolocation (using client x-forwarded-for if public)
    try {
      const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
      const ipQuery =
        forwarded &&
        !forwarded.startsWith('127.') &&
        !forwarded.startsWith('10.') &&
        !forwarded.startsWith('192.168.') &&
        forwarded !== '::1'
          ? `https://ipwho.is/${encodeURIComponent(forwarded)}`
          : 'https://ipwho.is/';
      const ipRes = await fetch(ipQuery, {
        signal: AbortSignal.timeout(2500),
        cache: 'no-store',
      });
      if (ipRes.ok) {
        const ipData = await ipRes.json();
        if (
          ipData?.success &&
          typeof ipData.latitude === 'number' &&
          typeof ipData.longitude === 'number'
        ) {
          lat = ipData.latitude;
          lon = ipData.longitude;
          source = 'ip';
          locationLabel = ipData.city || ipData.region || '所在城市';
        }
      }
    } catch {
      // Fall through to park coordinates
    }

    // Fallback 2: Moominvalley Park's actual live weather in Hannō, Saitama
    if (lat === null || lon === null) {
      lat = PARK_LAT;
      lon = PARK_LON;
      source = 'park-default';
      locationLabel = '飯能・宮澤湖';
    }
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}` +
      `&current=temperature_2m,weather_code,wind_speed_10m,cloud_cover&timezone=auto`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const data = await res.json();
    const cur = data?.current ?? {};
    const weatherCode = typeof cur.weather_code === 'number' ? cur.weather_code : 0;
    const windSpeedKmh =
      typeof cur.wind_speed_10m === 'number' ? cur.wind_speed_10m : 5;
    const cloudCover = typeof cur.cloud_cover === 'number' ? cur.cloud_cover : 15;
    const temperatureC =
      typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null;

    const { condition, isWindy } = classifyOpenMeteoWeather(
      weatherCode,
      windSpeedKmh,
      cloudCover
    );

    const payload: WeatherInfo = {
      condition,
      isWindy,
      temperatureC,
      windSpeedKmh: Math.round(windSpeedKmh),
      weatherCode,
      locationLabel,
      source,
    };

    return NextResponse.json(payload);
  } catch {
    const fallback: WeatherInfo = {
      condition: 'sunny',
      isWindy: false,
      temperatureC: null,
      windSpeedKmh: 6,
      weatherCode: 0,
      locationLabel,
      source,
    };
    return NextResponse.json(fallback);
  }
}
