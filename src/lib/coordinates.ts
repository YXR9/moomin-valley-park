export interface Landmark {
  id: string;
  nameZh: string;
  nameEn: string;
  area: 'Welcome Cove' | 'Moominvalley Area' | 'Lonely Mountain' | 'Metsä Village';
  /** Normalized map coordinates (0..1) aligned to public/images/park-map.png */
  mapU: number;
  mapV: number;
  /** 3D world coordinates (meters) */
  x: number;
  z: number;
  /** Radius (meters) within which the player can interact / discover this landmark */
  triggerRadius: number;
  /** Solid building footprint radius (meters) for collision */
  collisionRadius: number;
  accentColor: string;
  shortDesc: string;
  story: string;
  highlight: string;
  /** Recommended spawn offset when teleporting to this landmark */
  spawnOffset: [number, number];
}

/**
 * World bounds mapped linearly to the park map image (aspect ~ 1.42:1)
 * World X: -115 (West) .. +115 (East)  => 230m wide
 * World Z: -80  (North) .. +80 (South) => 160m deep
 */
export const WORLD_BOUNDS = {
  minX: -115,
  maxX: 115,
  minZ: -80,
  maxZ: 80,
};

export const EYE_HEIGHT = 1.75;

/**
 * Convert normalized map coordinates (u: 0..1 left-to-right, v: 0..1 top-to-bottom)
 * into 3D world coordinates (x, z).
 */
export function mapToWorld(u: number, v: number): { x: number; z: number } {
  const x = WORLD_BOUNDS.minX + u * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
  const z = WORLD_BOUNDS.minZ + v * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
  return { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) };
}

/**
 * Convert 3D world coordinates (x, z) to normalized map coordinates (u, v in 0..1).
 */
export function worldToMap(x: number, z: number): { u: number; v: number } {
  const u = (x - WORLD_BOUNDS.minX) / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
  const v = (z - WORLD_BOUNDS.minZ) / (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
  return {
    u: Math.max(0.03, Math.min(0.97, u)),
    v: Math.max(0.05, Math.min(0.95, v)),
  };
}

function createLandmark(
  base: Omit<Landmark, 'x' | 'z'>
): Landmark {
  const { x, z } = mapToWorld(base.mapU, base.mapV);
  return { ...base, x, z };
}

export const LANDMARKS: Landmark[] = [
  createLandmark({
    id: 'park-entrance',
    nameZh: '嚕嚕米谷書本大門',
    nameEn: 'Moominvalley Park Entrance',
    area: 'Welcome Cove',
    mapU: 0.51,
    mapV: 0.77,
    triggerRadius: 11,
    collisionRadius: 2.2,
    accentColor: '#4c7c66',
    shortDesc: '翻開巨大繪本之門，正式踏入北歐童話世界。',
    story:
      '矗立在入口處的四座巨型書本造型拱門，象徵著走進朵貝・楊笙筆下的故事篇章。穿過書頁之間，湖畔微風與森林松香迎面而來。',
    highlight: '推薦起點：往西走可達艾瑪劇院與嚕嚕米之家，往北則通往沐浴小屋與燈塔。',
    spawnOffset: [0, 8],
  }),
  createLandmark({
    id: 'bathing-hut',
    nameZh: '湖畔沐浴小屋',
    nameEn: 'Bathing Hut',
    area: 'Moominvalley Area',
    mapU: 0.45,
    mapV: 0.62,
    triggerRadius: 10,
    collisionRadius: 3.4,
    accentColor: '#3f7699',
    shortDesc: '延伸入湖面的木棧道尖頂小屋，靜賞宮澤湖波光。',
    story:
      '嚕嚕米爸爸親手搭建的湖邊沐浴小屋，夏天是全家跳水戲水的秘密基地，冬天則是阿丁與夥伴們靜靜沉思的場所。',
    highlight: '沿著木棧道走到盡頭，可以一眼望見對岸的梅薩村與湖上的獨木舟。',
    spawnOffset: [-7, 4],
  }),
  createLandmark({
    id: 'emmas-theatre',
    nameZh: '艾瑪劇院',
    nameEn: "Emma's Theatre",
    area: 'Moominvalley Area',
    mapU: 0.31,
    mapV: 0.74,
    triggerRadius: 11,
    collisionRadius: 5.5,
    accentColor: '#c25445',
    shortDesc: '紅白條紋帷幕的露天舞台，不時傳出歡快的音樂聲。',
    story:
      '以劇院管理員艾瑪命名的可愛舞台，每天上演嚕嚕米、小不點與史力奇的溫馨故事與歌劇演出，充滿笑聲與掌聲。',
    highlight: '舞台前方設有露天木椅，是散步途中歇腳的好地方。',
    spawnOffset: [0, 9],
  }),
  createLandmark({
    id: 'kokemus',
    nameZh: 'KOKEMUS 體驗展覽館',
    nameEn: 'Kokemus Exhibition Facility',
    area: 'Moominvalley Area',
    mapU: 0.14,
    mapV: 0.73,
    triggerRadius: 13,
    collisionRadius: 7.5,
    accentColor: '#7c6a8d',
    shortDesc: '三層樓的北歐風格展館，藏著高達 8 公尺的嚕嚕米谷模型。',
    story:
      '「Kokemus」在芬蘭語中代表「體驗」。館內重現了原著繪本的經典場景、互動光影與北歐主題咖啡廳，讓人流連忘返。',
    highlight: '建築屋頂種滿了北歐綠植，與周圍森林融為一體。',
    spawnOffset: [11, 2],
  }),
  createLandmark({
    id: 'moominhouse',
    nameZh: '嚕嚕米之家',
    nameEn: 'Moominhouse',
    area: 'Moominvalley Area',
    mapU: 0.18,
    mapV: 0.54,
    triggerRadius: 12,
    collisionRadius: 5.2,
    accentColor: '#2d6ea3',
    shortDesc: '夢幻天藍高塔搭配紅瓦尖頂，全園區最經典的地標。',
    story:
      '嚕嚕米一家溫暖的家！圓柱形的藍色木屋總是不鎖門，隨時歡迎旅人前來品嚐嚕嚕米媽媽烤的鬆餅與果醬。',
    highlight: '別忘了繞著圓形木廊走一圈，欣賞不同角度的童話窗框。',
    spawnOffset: [9, 6],
  }),
  createLandmark({
    id: 'little-my-attraction',
    nameZh: '小不點遊樂屋',
    nameEn: "Little My's Attraction",
    area: 'Moominvalley Area',
    mapU: 0.26,
    mapV: 0.56,
    triggerRadius: 10,
    collisionRadius: 4.5,
    accentColor: '#d16b3b',
    shortDesc: '充滿俏皮惡作劇與互動驚喜的溫暖木屋。',
    story:
      '住著勇敢又調皮的小不點！屋內充滿奇思妙想的互動機關與笑料，展現小不點率真直爽的迷人魅力。',
    highlight: '就在嚕嚕米之家東側不遠處，順路即可一次造訪。',
    spawnOffset: [5, 7],
  }),
  createLandmark({
    id: 'hobgoblin-zipline',
    nameZh: '飛行鬼滑索平台',
    nameEn: "Hobgoblin's Zipline",
    area: 'Lonely Mountain',
    mapU: 0.43,
    mapV: 0.49,
    triggerRadius: 11,
    collisionRadius: 3.5,
    accentColor: '#5c7c47',
    shortDesc: '橫越湖面的高空滑索起點，俯瞰整座宮澤湖美景。',
    story:
      '以追尋王者紅寶石的飛行鬼為靈感，從山丘高台一路滑向湖泊對岸，感受乘風飛翔的暢快視角。',
    highlight: '抬頭就能看見橫跨湖面的鋼索一路延伸至入口附近。',
    spawnOffset: [-6, 5],
  }),
  createLandmark({
    id: 'observatory',
    nameZh: '孤獨山天文台與樹屋',
    nameEn: "Observatory & Hemulen's Playground",
    area: 'Lonely Mountain',
    mapU: 0.27,
    mapV: 0.30,
    triggerRadius: 12,
    collisionRadius: 5.5,
    accentColor: '#5b8266',
    shortDesc: '隱身於林間高地的圓頂天文台與冒險樹屋。',
    story:
      '沿著孤獨山的蜿蜒林蔭小徑往上走，會遇見觀星圓頂天文台與赫木倫的木造遊樂樹屋，是遠眺湖光山色的秘密高點。',
    highlight: '周圍環繞著高大的北歐松林，鳥鳴聲格外清脆。',
    spawnOffset: [7, 8],
  }),
  createLandmark({
    id: 'lighthouse',
    nameZh: '湖畔燈塔',
    nameEn: 'Lighthouse',
    area: 'Lonely Mountain',
    mapU: 0.52,
    mapV: 0.33,
    triggerRadius: 11,
    collisionRadius: 3.6,
    accentColor: '#c74d3f',
    shortDesc: '矗立在北側半島上的紅白燈塔，散發溫暖微光。',
    story:
      '重現原著《嚕嚕米爸爸與海》中的經典燈塔，塔頂柔和旋轉的暖黃燈火，靜靜守望著平靜的湖面與遠方的旅人。',
    highlight: '半島三面環水，是欣賞湖心景色的絕佳角度。',
    spawnOffset: [-7, 4],
  }),
  createLandmark({
    id: 'snufkins-tent',
    nameZh: '史力奇的帳篷',
    nameEn: "Snufkin's Tent",
    area: 'Lonely Mountain',
    mapU: 0.49,
    mapV: 0.20,
    triggerRadius: 11,
    collisionRadius: 3.0,
    accentColor: '#3d6e4c',
    shortDesc: '步道最北端的森林營火與綠色圓錐帳篷，靜謐自在。',
    story:
      '熱愛自由與音樂的旅人史力奇在溪畔紮起綠色帳篷，營火劈啪作響，彷彿隨時能聽見口琴吹奏出的溫柔旋律。',
    highlight: '園區最北端的隱藏靜謐角落，適合停下腳步聆聽森林微風。',
    spawnOffset: [0, 7],
  }),
  createLandmark({
    id: 'metsa-village',
    nameZh: '梅薩村北歐市集與碼頭',
    nameEn: 'Metsä Village Market & Pier',
    area: 'Metsä Village',
    mapU: 0.85,
    mapV: 0.48,
    triggerRadius: 14,
    collisionRadius: 6.5,
    accentColor: '#8d5b3e',
    shortDesc: '充滿北歐木造建築、手作雜貨與湖畔碼頭的悠閒村落。',
    story:
      '「Metsä」在芬蘭語中意為「森林」。這裡聚集了北歐風格市集大廳、維京餐廳與湖畔木碼頭，能欣賞色彩繽紛的划船與悠閒時光。',
    highlight: '可從南側林蔭大道步行抵達，感受與嚕嚕米谷截然不同的北歐小鎮風情。',
    spawnOffset: [-11, 5],
  }),
];

/** Default guest spawn position right in front of the Book Archway Entrance */
export const DEFAULT_SPAWN = (() => {
  const entrance = LANDMARKS.find((l) => l.id === 'park-entrance')!;
  return {
    x: entrance.x,
    y: EYE_HEIGHT,
    z: entrance.z + 10,
    yaw: 0, // Facing North (-Z) into the park
  };
})();

/**
 * Lake ellipses for both visual water shaping and smooth collision exclusion.
 * Positioned to match the bright water body in park-map.png (u ~ 0.48..0.82, v ~ 0.25..0.55)
 */
export const LAKE_ELLIPSES = [
  { ...mapToWorld(0.65, 0.41), rx: 32, rz: 20 },
  { ...mapToWorld(0.56, 0.50), rx: 18, rz: 13 },
  { ...mapToWorld(0.73, 0.34), rx: 20, rz: 14 },
];

/** Wooden piers where players CAN walk over the lake */
export const WALKABLE_PIERS = [
  // Bathing hut pier extending east from west shore
  { minX: -19, maxX: -4, minZ: 14, maxZ: 24 },
  // Metsa pier on the east shore
  { minX: 60, maxX: 84, minZ: -28, maxZ: -14 },
];

export function isPointInLake(x: number, z: number, margin = 1.6): boolean {
  // Allow walking on piers
  for (const pier of WALKABLE_PIERS) {
    if (x >= pier.minX && x <= pier.maxX && z >= pier.minZ && z <= pier.maxZ) {
      return false;
    }
  }
  for (const e of LAKE_ELLIPSES) {
    const dx = (x - e.x) / (e.rx + margin);
    const dz = (z - e.z) / (e.rz + margin);
    if (dx * dx + dz * dz < 1) {
      return true;
    }
  }
  return false;
}

/**
 * Resolve player movement against world bounds, lake shoreline, and landmark footprints
 * with smooth sliding behavior.
 */
export function resolveCollision(
  nextX: number,
  nextZ: number,
  prevX: number,
  prevZ: number
): { x: number; z: number } {
  // Clamp to park outer boundaries
  let x = Math.max(WORLD_BOUNDS.minX + 8, Math.min(WORLD_BOUNDS.maxX - 8, nextX));
  let z = Math.max(WORLD_BOUNDS.minZ + 8, Math.min(WORLD_BOUNDS.maxZ - 8, nextZ));

  // Push out of landmark solid footprints
  for (const lm of LANDMARKS) {
    if (lm.collisionRadius <= 0) continue;
    const dx = x - lm.x;
    const dz = z - lm.z;
    const distSq = dx * dx + dz * dz;
    const minDist = lm.collisionRadius + 0.9;
    if (distSq < minDist * minDist && distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      x = lm.x + (dx / dist) * minDist;
      z = lm.z + (dz / dist) * minDist;
    }
  }

  // Prevent walking into the lake (allow sliding along X or Z independently)
  if (isPointInLake(x, z)) {
    if (!isPointInLake(x, prevZ)) {
      z = prevZ;
    } else if (!isPointInLake(prevX, z)) {
      x = prevX;
    } else {
      x = prevX;
      z = prevZ;
    }
  }

  return { x, z };
}

export function findNearestLandmark(x: number, z: number): {
  landmark: Landmark;
  distance: number;
} {
  let nearest = LANDMARKS[0];
  let bestDist = Infinity;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d < bestDist) {
      bestDist = d;
      nearest = lm;
    }
  }
  return { landmark: nearest, distance: bestDist };
}
