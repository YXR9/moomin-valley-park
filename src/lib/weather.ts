import * as THREE from 'three';

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'windy';

export interface WeatherInfo {
  condition: WeatherCondition;
  isWindy: boolean;
  temperatureC: number | null;
  windSpeedKmh: number;
  weatherCode: number;
  locationLabel: string;
  source: 'gps' | 'ip' | 'park-default';
}

export interface WeatherPreset {
  id: WeatherCondition;
  labelZh: string;
  emoji: string;
  descZh: string;
}

export const WEATHER_PRESETS: WeatherPreset[] = [
  { id: 'sunny', labelZh: '晴天', emoji: '☀️', descZh: '預設晴朗繪本天色' },
  { id: 'cloudy', labelZh: '陰天', emoji: '☁️', descZh: '整體刷上一層灰藍色調' },
  { id: 'rainy', labelZh: '雨天', emoji: '🌧️', descZh: '細密斜雨與湖面漣漪' },
  { id: 'windy', labelZh: '有風', emoji: '🍃', descZh: '植物隨風陣陣飄逸、水面波動' },
];

export const DEFAULT_WEATHER_INFO: WeatherInfo = {
  condition: 'sunny',
  isWindy: false,
  temperatureC: null,
  windSpeedKmh: 6,
  weatherCode: 0,
  locationLabel: '預設天氣',
  source: 'park-default',
};

export function getWeatherLabelZh(condition: WeatherCondition): string {
  switch (condition) {
    case 'rainy':
      return '雨天';
    case 'cloudy':
      return '陰天';
    case 'windy':
      return '有風';
    default:
      return '晴天';
  }
}

/**
 * Classify Open-Meteo WMO weather_code + wind_speed_10m + cloud_cover
 * into our 4 storybook weather states.
 */
export function classifyOpenMeteoWeather(
  weatherCode: number,
  windSpeedKmh: number,
  cloudCover: number
): { condition: WeatherCondition; isWindy: boolean } {
  const isWindy = windSpeedKmh >= 18;

  // WMO 51..99 cover drizzle, rain, freezing rain, snow, showers, thunderstorms
  if (weatherCode >= 51) {
    return { condition: 'rainy', isWindy };
  }
  // Noticeably windy day -> windy mode
  if (isWindy) {
    return { condition: 'windy', isWindy: true };
  }
  // Overcast, fog, or heavy cloud cover -> cloudy mode
  if (
    weatherCode === 3 ||
    weatherCode === 45 ||
    weatherCode === 48 ||
    (weatherCode === 2 && cloudCover >= 70)
  ) {
    return { condition: 'cloudy', isWindy: false };
  }
  return { condition: 'sunny', isWindy: false };
}

export interface WeatherAtmosphereParams {
  /** Blend factor toward overcast blue-grey sky */
  skyBlend: number;
  skyTargetDay: THREE.Color;
  skyTargetNight: THREE.Color;
  /** Blend factor toward overcast blue-grey fog */
  fogBlend: number;
  fogTargetDay: THREE.Color;
  fogTargetNight: THREE.Color;
  fogNearScale: number;
  fogFarScale: number;
  /** Lighting intensity multipliers */
  dirLightScale: number;
  hemiLightScale: number;
  lightTintColor: THREE.Color;
  lightTintAmount: number;
  /** Sun visibility multiplier (0 = hidden behind thick clouds) */
  sunOpacityScale: number;
  /** Cloud tint & speed */
  cloudColor: THREE.Color;
  cloudSpeedScale: number;
  /** Wind gust intensity (0..1) for swaying flora & drifting leaves */
  windStrength: number;
  /** Lake wave & ripple intensity (0..1) */
  waveStrength: number;
  /** Rain streak intensity (0..1) */
  rainStrength: number;
}

const ATMOSPHERE_MAP: Record<WeatherCondition, WeatherAtmosphereParams> = {
  sunny: {
    skyBlend: 0,
    skyTargetDay: new THREE.Color('#b8def5'),
    skyTargetNight: new THREE.Color('#13213c'),
    fogBlend: 0,
    fogTargetDay: new THREE.Color('#f3ebd8'),
    fogTargetNight: new THREE.Color('#192945'),
    fogNearScale: 1,
    fogFarScale: 1,
    dirLightScale: 1,
    hemiLightScale: 1,
    lightTintColor: new THREE.Color('#ffffff'),
    lightTintAmount: 0,
    sunOpacityScale: 1,
    cloudColor: new THREE.Color('#fffdf7'),
    cloudSpeedScale: 1,
    windStrength: 0.14,
    waveStrength: 0.16,
    rainStrength: 0,
  },
  cloudy: {
    skyBlend: 0.64,
    skyTargetDay: new THREE.Color('#7f94ab'),
    skyTargetNight: new THREE.Color('#1f2c3d'),
    fogBlend: 0.68,
    fogTargetDay: new THREE.Color('#8e9fb2'),
    fogTargetNight: new THREE.Color('#243347'),
    fogNearScale: 0.78,
    fogFarScale: 0.82,
    dirLightScale: 0.56,
    hemiLightScale: 0.88,
    lightTintColor: new THREE.Color('#8ea5bd'),
    lightTintAmount: 0.45,
    sunOpacityScale: 0.12,
    cloudColor: new THREE.Color('#a6b4c4'),
    cloudSpeedScale: 1.4,
    windStrength: 0.28,
    waveStrength: 0.28,
    rainStrength: 0,
  },
  rainy: {
    skyBlend: 0.76,
    skyTargetDay: new THREE.Color('#667c94'),
    skyTargetNight: new THREE.Color('#172233'),
    fogBlend: 0.78,
    fogTargetDay: new THREE.Color('#778ca3'),
    fogTargetNight: new THREE.Color('#1d2a3d'),
    fogNearScale: 0.62,
    fogFarScale: 0.68,
    dirLightScale: 0.42,
    hemiLightScale: 0.78,
    lightTintColor: new THREE.Color('#7c95b0'),
    lightTintAmount: 0.52,
    sunOpacityScale: 0,
    cloudColor: new THREE.Color('#7c8c9e'),
    cloudSpeedScale: 2.1,
    windStrength: 0.52,
    waveStrength: 0.68,
    rainStrength: 1.0,
  },
  windy: {
    skyBlend: 0.18,
    skyTargetDay: new THREE.Color('#9ec4de'),
    skyTargetNight: new THREE.Color('#182a45'),
    fogBlend: 0.15,
    fogTargetDay: new THREE.Color('#dce6ec'),
    fogTargetNight: new THREE.Color('#1d2f4a'),
    fogNearScale: 0.96,
    fogFarScale: 0.96,
    dirLightScale: 0.94,
    hemiLightScale: 0.98,
    lightTintColor: new THREE.Color('#d9eaf5'),
    lightTintAmount: 0.12,
    sunOpacityScale: 0.92,
    cloudColor: new THREE.Color('#eef4f8'),
    cloudSpeedScale: 4.5,
    windStrength: 1.0,
    waveStrength: 1.0,
    rainStrength: 0,
  },
};

export function getWeatherAtmosphere(
  condition: WeatherCondition
): WeatherAtmosphereParams {
  return ATMOSPHERE_MAP[condition] ?? ATMOSPHERE_MAP.sunny;
}

/**
 * Natural rolling gust envelope (一陣一陣的風):
 * Smoothly pulses between gentle breeze and strong sweeping gusts over ~6-second cycles.
 */
export function evaluateWindGust(elapsedTime: number): number {
  const slowWave = 0.5 + 0.5 * Math.sin(elapsedTime * 0.85);
  const mediumWave = 0.5 + 0.5 * Math.sin(elapsedTime * 1.9 + 1.2);
  const pulse = Math.pow(slowWave * 0.68 + mediumWave * 0.32, 1.35);
  return 0.25 + pulse * 0.75;
}
