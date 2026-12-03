import * as THREE from 'three';

export type DayPeriodId = 'sunrise' | 'morning' | 'afternoon' | 'sunset' | 'night';

export interface TimeKeyframe {
  hour: number;
  period: DayPeriodId;
  labelZh: string;
  skyColor: string;
  fogColor: string;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  dirLightColor: string;
  dirLightIntensity: number;
  waterColor: string;
  sunOpacity: number;
  moonOpacity: number;
  windowEmissive: number;
  nightFactor: number;
}

/**
 * 5 Storybook Time-of-Day Keyframes calibrated to user's reference illustrations:
 * - 06:00 Sunrise (Ref 1): Powder-blue sky, butter-yellow ring sun, crisp morning mist
 * - 09:30 Morning (Ref 2): Warm pastel butter-cream sky, bright white radiating sun
 * - 14:30 Afternoon (Ref 3): Golden peach-cream sky, warm rose-gold afternoon glow
 * - 17:45 Sunset (Ref 4): Soft lavender-twilight sky & lake, golden-orange half-setting sun
 * - 20:30 Night (Ref 5): Deep Prussian night blue, large butter-yellow full moon, warm glowing windows
 */
export const TIME_KEYFRAMES: TimeKeyframe[] = [
  {
    hour: 6.0,
    period: 'sunrise',
    labelZh: '日出',
    skyColor: '#99cef0',
    fogColor: '#f2efe4',
    hemiSkyColor: '#e8f6ff',
    hemiGroundColor: '#b5c99a',
    hemiIntensity: 1.05,
    dirLightColor: '#fff3d1',
    dirLightIntensity: 1.25,
    waterColor: '#76b5c4',
    sunOpacity: 1,
    moonOpacity: 0,
    windowEmissive: 0.35,
    nightFactor: 0.1,
  },
  {
    hour: 9.5,
    period: 'morning',
    labelZh: '上午',
    skyColor: '#f9ec93',
    fogColor: '#fcf6cc',
    hemiSkyColor: '#fffbe0',
    hemiGroundColor: '#98c7b8',
    hemiIntensity: 1.22,
    dirLightColor: '#fffbe6',
    dirLightIntensity: 1.45,
    waterColor: '#7dc3c7',
    sunOpacity: 1,
    moonOpacity: 0,
    windowEmissive: 0.12,
    nightFactor: 0,
  },
  {
    hour: 14.5,
    period: 'afternoon',
    labelZh: '下午',
    skyColor: '#fae6ab',
    fogColor: '#f7e5c6',
    hemiSkyColor: '#fff2d6',
    hemiGroundColor: '#c9a675',
    hemiIntensity: 1.15,
    dirLightColor: '#ffe9ba',
    dirLightIntensity: 1.38,
    waterColor: '#79b3be',
    sunOpacity: 1,
    moonOpacity: 0,
    windowEmissive: 0.18,
    nightFactor: 0,
  },
  {
    hour: 17.75,
    period: 'sunset',
    labelZh: '日落',
    skyColor: '#d9d4e6',
    fogColor: '#efe9eb',
    hemiSkyColor: '#ebe4f2',
    hemiGroundColor: '#9c96b3',
    hemiIntensity: 0.88,
    dirLightColor: '#ffd27d',
    dirLightIntensity: 1.05,
    waterColor: '#b5b2d2',
    sunOpacity: 0.92,
    moonOpacity: 0.15,
    windowEmissive: 0.72,
    nightFactor: 0.45,
  },
  {
    hour: 20.5,
    period: 'night',
    labelZh: '夜晚',
    skyColor: '#0b5da6',
    fogColor: '#124a82',
    hemiSkyColor: '#3a7bbf',
    hemiGroundColor: '#1d456b',
    hemiIntensity: 0.62,
    dirLightColor: '#cfe5ff',
    dirLightIntensity: 0.58,
    waterColor: '#144d82',
    sunOpacity: 0,
    moonOpacity: 1,
    windowEmissive: 1.35,
    nightFactor: 1,
  },
];

export const PRESET_TIMES: Array<{
  period: DayPeriodId;
  labelZh: string;
  hour: number;
  swatch: string;
}> = [
  { period: 'sunrise', labelZh: '日出', hour: 6.0, swatch: '#99cef0' },
  { period: 'morning', labelZh: '上午', hour: 9.5, swatch: '#f9ec93' },
  { period: 'afternoon', labelZh: '下午', hour: 14.5, swatch: '#fae6ab' },
  { period: 'sunset', labelZh: '日落', hour: 17.75, swatch: '#b5b2d2' },
  { period: 'night', labelZh: '夜晚', hour: 20.5, swatch: '#0b5da6' },
];

export function getBrowserHour(): number {
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
}

export function formatHourToClock(rawHour: number): string {
  const hNorm = ((rawHour % 24) + 24) % 24;
  const hh = Math.floor(hNorm);
  const mm = Math.floor((hNorm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function getPeriodLabel(rawHour: number): {
  period: DayPeriodId;
  labelZh: string;
} {
  const h = ((rawHour % 24) + 24) % 24;
  if (h >= 5.0 && h < 7.5) return { period: 'sunrise', labelZh: '日出' };
  if (h >= 7.5 && h < 12.0) return { period: 'morning', labelZh: '上午' };
  if (h >= 12.0 && h < 16.8) return { period: 'afternoon', labelZh: '下午' };
  if (h >= 16.8 && h < 19.2) return { period: 'sunset', labelZh: '日落' };
  return { period: 'night', labelZh: '夜晚' };
}

export interface EvaluatedTimeOfDay {
  hour: number;
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  hemiSkyColor: THREE.Color;
  hemiGroundColor: THREE.Color;
  hemiIntensity: number;
  dirLightColor: THREE.Color;
  dirLightIntensity: number;
  waterColor: THREE.Color;
  sunPosition: [number, number, number];
  moonPosition: [number, number, number];
  sunOpacity: number;
  moonOpacity: number;
  windowEmissive: number;
  nightFactor: number;
}

const c1 = new THREE.Color();
const c2 = new THREE.Color();

function lerpColorHex(a: string, b: string, t: number): THREE.Color {
  c1.set(a);
  c2.set(b);
  return c1.clone().lerp(c2, t);
}

/**
 * Smoothly interpolate between the 5 storybook keyframes for any hour in [0, 24).
 */
export function evaluateTimeOfDay(rawHour: number): EvaluatedTimeOfDay {
  const hour = ((rawHour % 24) + 24) % 24;

  // Find surrounding keyframes (handling midnight wrap-around between 20:30 and 06:00)
  let prev = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1];
  let next = TIME_KEYFRAMES[0];
  let span = 24 - prev.hour + next.hour;
  let elapsed = hour >= prev.hour ? hour - prev.hour : 24 - prev.hour + hour;

  for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
    const a = TIME_KEYFRAMES[i];
    const b = TIME_KEYFRAMES[i + 1];
    if (hour >= a.hour && hour <= b.hour) {
      prev = a;
      next = b;
      span = b.hour - a.hour;
      elapsed = hour - a.hour;
      break;
    }
  }

  // Smoothstep easing for organic sky transitions
  const linearT = span > 0 ? Math.max(0, Math.min(1, elapsed / span)) : 0;
  const t = linearT * linearT * (3 - 2 * linearT);

  // Sun arc: rises East (+X) around 05:30, peaks overhead around 12:00, sets West (-X) around 18:15
  const sunAngle = ((hour - 6) / 12) * Math.PI; // 0 at 06:00, PI/2 at noon, PI at 18:00
  const sunX = Math.cos(sunAngle) * 115;
  const sunY = Math.sin(sunAngle) * 86 + 6;
  const sunZ = -140;

  // Moon arc: rises around 18:30, peaks around 00:00, sets around 05:30
  const moonHour = hour >= 18 ? hour - 18 : hour + 6;
  const moonAngle = (moonHour / 12) * Math.PI;
  const moonX = Math.cos(moonAngle) * 90;
  const moonY = Math.sin(moonAngle) * 72 + 10;
  const moonZ = -142;

  return {
    hour,
    skyColor: lerpColorHex(prev.skyColor, next.skyColor, t),
    fogColor: lerpColorHex(prev.fogColor, next.fogColor, t),
    hemiSkyColor: lerpColorHex(prev.hemiSkyColor, next.hemiSkyColor, t),
    hemiGroundColor: lerpColorHex(prev.hemiGroundColor, next.hemiGroundColor, t),
    hemiIntensity: THREE.MathUtils.lerp(prev.hemiIntensity, next.hemiIntensity, t),
    dirLightColor: lerpColorHex(prev.dirLightColor, next.dirLightColor, t),
    dirLightIntensity: THREE.MathUtils.lerp(prev.dirLightIntensity, next.dirLightIntensity, t),
    waterColor: lerpColorHex(prev.waterColor, next.waterColor, t),
    sunPosition: [sunX, sunY, sunZ],
    moonPosition: [moonX, moonY, moonZ],
    sunOpacity: THREE.MathUtils.lerp(prev.sunOpacity, next.sunOpacity, t),
    moonOpacity: THREE.MathUtils.lerp(prev.moonOpacity, next.moonOpacity, t),
    windowEmissive: THREE.MathUtils.lerp(prev.windowEmissive, next.windowEmissive, t),
    nightFactor: THREE.MathUtils.lerp(prev.nightFactor, next.nightFactor, t),
  };
}
