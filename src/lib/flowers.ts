export type FlowerSpeciesId =
  | 'yellow-daisy'
  | 'hosta-umbel'
  | 'white-daisy'
  | 'star-lily'
  | 'crown-tulip'
  | 'blue-bell'
  | 'forest-fern';

export interface FlowerSpecies {
  id: FlowerSpeciesId;
  nameZh: string;
  nameEn: string;
  note: string;
  tapeColor: string;
  accentColor: string;
}

export const FLOWER_SPECIES: FlowerSpecies[] = [
  {
    id: 'yellow-daisy',
    nameZh: '奶油黃雛菊',
    nameEn: 'Buttercup Daisy',
    note: '帶著青綠色手繪輪廓的陽光小雛菊，壓乾後依然保有溫暖的金黃色澤。',
    tapeColor: '#e8c488',
    accentColor: '#e8b931',
  },
  {
    id: 'hosta-umbel',
    nameZh: '白傘玉簪花',
    nameEn: 'Nordic White Umbel',
    note: '從寬大葉脈的玉簪葉中抽出的潔白傘狀花球，散發淡淡林間清香。',
    tapeColor: '#a8c7a3',
    accentColor: '#6d9c63',
  },
  {
    id: 'white-daisy',
    nameZh: '純白草地雛菊',
    nameEn: 'Meadow White Daisy',
    note: '嚕嚕米與夥伴們最愛圍坐野餐的白色花毯，小巧純淨。',
    tapeColor: '#c9d9cc',
    accentColor: '#4b7367',
  },
  {
    id: 'star-lily',
    nameZh: '紅橘星形百合',
    nameEn: 'Terracotta Star Lily',
    note: '六瓣綻放的暖紅橘色野百合，常生長在通往嚕嚕米之家的步道旁。',
    tapeColor: '#e3a594',
    accentColor: '#c94c38',
  },
  {
    id: 'crown-tulip',
    nameZh: '冠狀鬱金香',
    nameEn: 'Crown-Tipped Tulip',
    note: '獨特鋸齒皇冠花瓣的墨色與奶油白鬱金香，是北歐繪本裡的秘密珍藏。',
    tapeColor: '#c2bdb5',
    accentColor: '#3d3a36',
  },
  {
    id: 'blue-bell',
    nameZh: '北歐藍白鈴蘭',
    nameEn: 'Nordic Meadow Bell',
    note: '有著纖細花蕊的藍白三瓣小花，隨風輕搖彷彿在森林裡唱著輕柔旋律。',
    tapeColor: '#a8cbe3',
    accentColor: '#5693c9',
  },
  {
    id: 'forest-fern',
    nameZh: '森間羽葉蕨',
    nameEn: 'Storybook Forest Fern',
    note: '蜷曲舒展的翠綠羽狀蕨葉，夾在繪本扉頁裡最能留住北歐森林的氣息。',
    tapeColor: '#9bbd8e',
    accentColor: '#4f8242',
  },
];

export const FLOWER_MAP: Record<FlowerSpeciesId, FlowerSpecies> =
  FLOWER_SPECIES.reduce(
    (acc, f) => {
      acc[f.id] = f;
      return acc;
    },
    {} as Record<FlowerSpeciesId, FlowerSpecies>
  );

export interface WorldFlowerSpot {
  speciesId: FlowerSpeciesId;
  x: number;
  z: number;
}

/** Lightweight runtime registry populated by StorybookFlora for proximity picking */
let registeredFlowers: WorldFlowerSpot[] = [];

export function setRegisteredFlowers(spots: WorldFlowerSpot[]): void {
  registeredFlowers = spots;
}

export function findNearestFlower(
  x: number,
  z: number,
  maxDist = 4.6
): { species: FlowerSpecies; distance: number } | null {
  let bestDist = maxDist;
  let bestId: FlowerSpeciesId | null = null;

  for (let i = 0; i < registeredFlowers.length; i++) {
    const f = registeredFlowers[i];
    const dx = x - f.x;
    const dz = z - f.z;
    if (Math.abs(dx) > bestDist || Math.abs(dz) > bestDist) continue;
    const d = Math.hypot(dx, dz);
    if (d < bestDist) {
      bestDist = d;
      bestId = f.speciesId;
    }
  }

  if (!bestId) return null;
  return { species: FLOWER_MAP[bestId], distance: bestDist };
}
