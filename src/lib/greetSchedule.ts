export type GreetCharacterId =
  | 'moomintroll'
  | 'snorkmaiden'
  | 'moominpappa'
  | 'moominmamma'
  | 'hattifatteners'
  | 'little-my';

export interface GreetCharacterMeta {
  id: GreetCharacterId;
  nameZh: string;
  nameEn: string;
  greetingLine: string;
  accentColor: string;
}

export const GREET_CHARACTERS: Record<GreetCharacterId, GreetCharacterMeta> = {
  moomintroll: {
    id: 'moomintroll',
    nameZh: '嚕嚕米',
    nameEn: 'Moomintroll',
    greetingLine: '歡迎來到嚕嚕米之家！一起拍張紀念照吧！',
    accentColor: '#4a638f',
  },
  snorkmaiden: {
    id: 'snorkmaiden',
    nameZh: '可兒',
    nameEn: 'The Snork Maiden',
    greetingLine: '今天天氣真好，我們在花園前合照一張吧！',
    accentColor: '#e8b948',
  },
  moominpappa: {
    id: 'moominpappa',
    nameZh: '嚕嚕米爸爸',
    nameEn: 'Moominpappa',
    greetingLine: '這將是我回憶錄裡最精彩的一張照片！',
    accentColor: '#36414f',
  },
  moominmamma: {
    id: 'moominmamma',
    nameZh: '嚕嚕米媽媽',
    nameEn: 'Moominmamma',
    greetingLine: '拍完照記得進來喝杯果醬紅茶喔！',
    accentColor: '#b84c3e',
  },
  hattifatteners: {
    id: 'hattifatteners',
    nameZh: '溜溜',
    nameEn: 'Hattifatteners',
    greetingLine: '（靜靜地微微發光，搖曳著和你合照…）',
    accentColor: '#79a8c9',
  },
  'little-my': {
    id: 'little-my',
    nameZh: '小不點',
    nameEn: 'Little My',
    greetingLine: '喂！快點按下快門啦，我可沒那麼多時間站著不動！',
    accentColor: '#cf5338',
  },
};

export interface ScheduleSlot {
  hour: number; // 9..17
  timeLabel: string; // "09:00 - 09:10"
  character: GreetCharacterMeta;
}

function hashDateString(dateStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Generates the daily 09:00–17:00 character meet-and-greet schedule (9 hourly slots).
 * Guarantees:
 * - Moomintroll appears in exactly 3 slots every day
 * - All other 5 characters appear at least once
 * - Daily order changes deterministically based on calendar date
 */
export function getDailyGreetSchedule(dateKey = getTodayDateKey()): ScheduleSlot[] {
  const rand = mulberry32(hashDateString(`moomin-greet-${dateKey}`));
  const others: GreetCharacterId[] = [
    'snorkmaiden',
    'moominpappa',
    'moominmamma',
    'hattifatteners',
    'little-my',
  ];

  // 3 Moomintroll + all 5 others + 1 random extra from others = 9 slots (09:00..17:00)
  const extraOther = others[Math.floor(rand() * others.length)];
  const pool: GreetCharacterId[] = [
    'moomintroll',
    'moomintroll',
    'moomintroll',
    ...others,
    extraOther,
  ];

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.map((charId, idx) => {
    const hour = 9 + idx;
    const hh = String(hour).padStart(2, '0');
    return {
      hour,
      timeLabel: `${hh}:00 – ${hh}:10`,
      character: GREET_CHARACTERS[charId],
    };
  });
}

export interface ActiveGreetState {
  slot: ScheduleSlot;
  /** 'walking-out' (0..0.7m), 'posing' (0.7..9.3m), 'walking-in' (9.3..10.0m) */
  phase: 'walking-out' | 'posing' | 'walking-in';
  /** 0 = at front door, 1 = at greeting spot in front of Moominhouse */
  walkProgress: number;
  minutesRemaining: number;
}

/**
 * Evaluates whether a character is currently outside Moominhouse for the given float hour (0..24).
 */
export function evaluateActiveGreet(
  rawHour: number,
  schedule = getDailyGreetSchedule()
): ActiveGreetState | null {
  const hourNorm = ((rawHour % 24) + 24) % 24;
  const currentHour = Math.floor(hourNorm);
  const minute = (hourNorm - currentHour) * 60; // 0..60

  if (currentHour < 9 || currentHour > 17 || minute >= 10) {
    return null;
  }

  const slot = schedule.find((s) => s.hour === currentHour);
  if (!slot) return null;

  let phase: 'walking-out' | 'posing' | 'walking-in' = 'posing';
  let walkProgress = 1;

  if (minute < 0.7) {
    phase = 'walking-out';
    walkProgress = Math.max(0, Math.min(1, minute / 0.7));
  } else if (minute > 9.3) {
    phase = 'walking-in';
    walkProgress = Math.max(0, Math.min(1, (10 - minute) / 0.7));
  }

  return {
    slot,
    phase,
    walkProgress,
    minutesRemaining: Math.max(0, 10 - minute),
  };
}
