export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonMeta {
  id: SeasonId;
  labelZh: string;
  monthsLabel: string;
  color: string;
}

export const SEASONS: SeasonMeta[] = [
  { id: 'spring', labelZh: '春', monthsLabel: '3-5月', color: '#84b876' },
  { id: 'summer', labelZh: '夏', monthsLabel: '6-8月', color: '#5fa6c7' },
  { id: 'autumn', labelZh: '秋', monthsLabel: '9-11月', color: '#d68245' },
  { id: 'winter', labelZh: '冬', monthsLabel: '12-2月', color: '#6b8cc2' },
];

export function getBrowserSeason(): SeasonId {
  const m = new Date().getMonth() + 1; // 1..12
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

export function getSeasonLabelZh(season: SeasonId): string {
  return SEASONS.find((s) => s.id === season)?.labelZh ?? '春';
}

export interface ConstellationDef {
  id: string;
  nameZh: string;
  nameEn: string;
  season: SeasonId;
  /** Azimuth in degrees around sky dome (0 = North/-Z, 90 = East/+X, -90 = West/-X) */
  azimuthDeg: number;
  /** Elevation in degrees above horizon */
  elevationDeg: number;
  /** Visual angular size on the sky dome */
  scale: number;
  /** Polyline strokes in normalized 2D coordinates [-1..1, -1..1] */
  strokes: Array<Array<[number, number]>>;
}

/**
 * 12 Iconic Moomin Character Constellations divided evenly across 4 seasons (3 per season).
 * Placed generously across the Northern / Eastern / Western sky so players can easily spot & collect them.
 */
export const CHARACTER_CONSTELLATIONS: ConstellationDef[] = [
  // ==================== SPRING (春：3-5月) ====================
  {
    id: 'moomintroll',
    nameZh: '嚕嚕米座',
    nameEn: 'Moomintroll',
    season: 'spring',
    azimuthDeg: 0,
    elevationDeg: 38,
    scale: 25,
    strokes: [
      [
        [-0.25, 0.55],
        [-0.32, 0.92],
        [-0.14, 0.68],
        [-0.02, 0.94],
        [0.06, 0.62],
        [0.42, 0.52],
        [0.64, 0.34],
        [0.54, 0.12],
        [0.24, 0.1],
      ],
      [
        [-0.25, 0.55],
        [-0.44, 0.05],
        [-0.5, -0.45],
        [-0.28, -0.78],
        [0.32, -0.78],
        [0.52, -0.42],
        [0.42, 0.1],
      ],
      [
        [-0.48, -0.52],
        [-0.78, -0.72],
        [-0.92, -0.62],
      ],
      [
        [0.14, 0.44],
        [0.22, 0.44],
      ],
    ],
  },
  {
    id: 'snorkmaiden',
    nameZh: '可兒座',
    nameEn: 'Snorkmaiden',
    season: 'spring',
    azimuthDeg: -52,
    elevationDeg: 40,
    scale: 23,
    strokes: [
      [
        [-0.08, 0.68],
        [0.02, 0.92],
        [0.16, 0.78],
        [0.32, 0.88],
        [0.26, 0.6],
      ],
      [
        [-0.08, 0.68],
        [-0.56, 0.44],
        [-0.54, 0.18],
        [-0.18, 0.12],
      ],
      [
        [-0.18, 0.12],
        [-0.36, -0.45],
        [-0.14, -0.78],
        [0.38, -0.75],
        [0.44, -0.15],
        [0.26, 0.6],
      ],
    ],
  },
  {
    id: 'snufkin',
    nameZh: '史力奇座',
    nameEn: 'Snufkin',
    season: 'spring',
    azimuthDeg: 52,
    elevationDeg: 40,
    scale: 25,
    strokes: [
      [
        [-0.56, 0.48],
        [0.54, 0.48],
      ],
      [
        [-0.32, 0.48],
        [0.0, 1.04],
        [0.32, 0.48],
      ],
      [
        [-0.2, 0.36],
        [-0.44, -0.58],
        [0.42, -0.58],
        [0.2, 0.36],
      ],
      [
        [-0.14, -0.58],
        [-0.14, -0.88],
      ],
      [
        [0.16, -0.58],
        [0.16, -0.88],
      ],
      [
        [-0.48, -0.4],
        [-0.64, 0.92],
        [-0.84, 0.12],
      ],
    ],
  },

  // ==================== SUMMER (夏：6-8月) ====================
  {
    id: 'moominmamma',
    nameZh: '嚕嚕米媽媽座',
    nameEn: 'Moominmamma',
    season: 'summer',
    azimuthDeg: -45,
    elevationDeg: 40,
    scale: 24,
    strokes: [
      [
        [-0.18, 0.6],
        [-0.12, 0.94],
        [0.02, 0.7],
        [0.14, 0.92],
        [0.16, 0.62],
        [0.52, 0.42],
        [0.48, 0.2],
        [0.2, 0.15],
      ],
      [
        [-0.18, 0.6],
        [-0.44, 0.02],
        [-0.52, -0.68],
        [0.44, -0.68],
        [0.36, 0.12],
      ],
      [
        [-0.16, -0.18],
        [-0.02, -0.02],
        [0.12, -0.18],
      ],
      [
        [-0.24, -0.18],
        [0.18, -0.18],
        [0.24, -0.58],
        [-0.3, -0.58],
        [-0.24, -0.18],
      ],
    ],
  },
  {
    id: 'little-my',
    nameZh: '小不點座',
    nameEn: 'Little My',
    season: 'summer',
    azimuthDeg: 8,
    elevationDeg: 42,
    scale: 22,
    strokes: [
      [
        [-0.1, 0.62],
        [-0.14, 0.88],
        [0.0, 1.02],
        [0.14, 0.88],
        [0.1, 0.62],
      ],
      [
        [-0.1, 0.62],
        [-0.34, 0.44],
        [-0.28, 0.16],
        [0.0, 0.08],
        [0.28, 0.16],
        [0.34, 0.44],
        [0.1, 0.62],
      ],
      [
        [-0.14, 0.06],
        [-0.48, -0.68],
        [0.48, -0.68],
        [0.14, 0.06],
      ],
      [
        [-0.16, -0.68],
        [-0.22, -0.9],
      ],
      [
        [0.16, -0.68],
        [0.22, -0.9],
      ],
    ],
  },
  {
    id: 'hattifatteners',
    nameZh: '溜溜座',
    nameEn: 'Hattifatteners',
    season: 'summer',
    azimuthDeg: 58,
    elevationDeg: 38,
    scale: 24,
    strokes: [
      [
        [-0.64, -0.68],
        [-0.66, 0.25],
        [-0.52, 0.45],
        [-0.38, 0.25],
        [-0.4, -0.68],
      ],
      [
        [-0.16, -0.72],
        [-0.18, 0.52],
        [0.0, 0.78],
        [0.18, 0.52],
        [0.16, -0.72],
      ],
      [
        [0.4, -0.68],
        [0.38, 0.32],
        [0.54, 0.54],
        [0.68, 0.32],
        [0.64, -0.68],
      ],
      [
        [-0.18, 0.14],
        [-0.34, 0.24],
      ],
      [
        [0.18, 0.14],
        [0.34, 0.24],
      ],
    ],
  },

  // ==================== AUTUMN (秋：9-11月) ====================
  {
    id: 'moominpappa',
    nameZh: '嚕嚕米爸爸座',
    nameEn: 'Moominpappa',
    season: 'autumn',
    azimuthDeg: -8,
    elevationDeg: 40,
    scale: 25,
    strokes: [
      [
        [-0.38, 0.64],
        [0.36, 0.64],
      ],
      [
        [-0.24, 0.64],
        [-0.28, 1.05],
        [0.26, 1.05],
        [0.22, 0.64],
      ],
      [
        [-0.2, 0.62],
        [-0.58, 0.46],
        [-0.54, 0.24],
        [-0.24, 0.18],
        [-0.4, -0.35],
        [-0.24, -0.78],
        [0.28, -0.78],
        [0.4, -0.25],
        [0.22, 0.58],
      ],
      [
        [-0.64, -0.02],
        [-0.54, 0.08],
        [-0.48, -0.02],
        [-0.6, -0.78],
      ],
      [
        [0.38, -0.48],
        [0.72, -0.68],
        [0.86, -0.54],
      ],
    ],
  },
  {
    id: 'sniff',
    nameZh: '史尼夫座',
    nameEn: 'Sniff',
    season: 'autumn',
    azimuthDeg: 48,
    elevationDeg: 38,
    scale: 24,
    strokes: [
      [
        [-0.18, 0.56],
        [-0.52, 0.98],
        [-0.02, 0.72],
        [0.14, 0.94],
        [0.18, 0.62],
      ],
      [
        [0.18, 0.62],
        [0.68, 0.54],
        [0.24, 0.3],
      ],
      [
        [-0.18, 0.56],
        [-0.42, -0.15],
        [-0.44, -0.72],
        [0.38, -0.72],
        [0.24, 0.3],
      ],
      [
        [-0.44, -0.58],
        [-0.86, -0.78],
      ],
    ],
  },
  {
    id: 'fillyjonk',
    nameZh: '菲利約克座',
    nameEn: 'Fillyjonk',
    season: 'autumn',
    azimuthDeg: -56,
    elevationDeg: 40,
    scale: 23,
    strokes: [
      [
        [-0.12, 0.68],
        [0.02, 1.04],
        [0.16, 0.68],
      ],
      [
        [0.16, 0.68],
        [0.54, 0.62],
        [0.14, 0.44],
      ],
      [
        [-0.12, 0.68],
        [-0.24, -0.18],
        [-0.22, -0.82],
        [0.34, -0.82],
        [0.24, -0.18],
        [0.14, 0.44],
      ],
    ],
  },

  // ==================== WINTER (冬：12-2月) ====================
  {
    id: 'the-groke',
    nameZh: '莫蘭座',
    nameEn: 'The Groke',
    season: 'winter',
    azimuthDeg: -48,
    elevationDeg: 38,
    scale: 25,
    strokes: [
      [
        [-0.58, -0.75],
        [-0.54, 0.05],
        [-0.74, 0.22],
        [-0.34, 0.52],
        [-0.14, 0.88],
        [0.16, 0.88],
        [0.44, 0.42],
        [0.64, -0.18],
        [0.62, -0.75],
        [-0.58, -0.75],
      ],
      [
        [-0.14, 0.56],
        [0.08, 0.56],
      ],
    ],
  },
  {
    id: 'stinky',
    nameZh: '史丁奇座',
    nameEn: 'Stinky',
    season: 'winter',
    azimuthDeg: 52,
    elevationDeg: 42,
    scale: 21,
    strokes: [
      [
        [0.0, 0.64],
        [0.44, 0.42],
        [0.52, -0.1],
        [0.32, -0.58],
        [-0.32, -0.58],
        [-0.52, -0.1],
        [-0.44, 0.42],
        [0.0, 0.64],
      ],
      [
        [-0.22, 0.56],
        [-0.38, 0.92],
      ],
      [
        [0.22, 0.56],
        [0.38, 0.92],
      ],
      [
        [-0.18, -0.58],
        [-0.24, -0.88],
      ],
      [
        [0.18, -0.58],
        [0.24, -0.88],
      ],
    ],
  },
  {
    id: 'moominhouse-star',
    nameZh: '嚕嚕米之家座',
    nameEn: 'Moominhouse',
    season: 'winter',
    azimuthDeg: 4,
    elevationDeg: 42,
    scale: 24,
    strokes: [
      [
        [0.0, 1.05],
        [0.0, 0.82],
      ],
      [
        [-0.52, 0.22],
        [0.0, 0.82],
        [0.52, 0.22],
        [-0.52, 0.22],
      ],
      [
        [-0.38, 0.22],
        [-0.42, -0.82],
        [0.42, -0.82],
        [0.38, 0.22],
      ],
      [
        [-0.12, -0.15],
        [0.12, -0.15],
      ],
    ],
  },
];

export function getConstellationsBySeason(season: SeasonId): ConstellationDef[] {
  return CHARACTER_CONSTELLATIONS.filter((c) => c.season === season);
}
