export interface Landmark {
  id: string;
  nameZh: string;
  nameEn: string;
  area: 'Welcome Cove' | 'Moominvalley Area' | 'Lonely Mountain' | 'Metsä Village';
  /** Normalized map coordinates (0..1) calibrated to official HD guide map (1024x693) */
  mapU: number;
  mapV: number;
  /** 3D world coordinates (meters) */
  x: number;
  z: number;
  /** Radius (meters) within which the player can interact / discover this landmark */
  triggerRadius: number;
  /** Solid building footprint radius (meters) for collision (0 = walkable) */
  collisionRadius: number;
  accentColor: string;
  shortDesc: string;
  story: string;
  highlight: string;
  /** Recommended spawn offset when teleporting to this landmark */
  spawnOffset: [number, number];
}

/**
 * World bounds mapped linearly to the official HD park map image (1024x693, ~1.48:1)
 * World X: -118 (West) .. +118 (East)  => 236m wide
 * World Z: -80  (North) .. +80 (South) => 160m deep
 */
export const WORLD_BOUNDS = {
  minX: -118,
  maxX: 118,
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

function createLandmark(base: Omit<Landmark, 'x' | 'z'>): Landmark {
  const { x, z } = mapToWorld(base.mapU, base.mapV);
  return { ...base, x, z };
}

export const LANDMARKS: Landmark[] = [
  createLandmark({
    id: 'park-entrance',
    nameZh: '嚕嚕米谷書本大門',
    nameEn: 'Moominvalley Park Entrance',
    area: 'Welcome Cove',
    mapU: 0.485,
    mapV: 0.725,
    triggerRadius: 12,
    collisionRadius: 0, // Walk right through the 4 giant storybook frames!
    accentColor: '#4b7367',
    shortDesc: '穿過四座巨型立體繪本拱門與墨水瓶紀念碑，踏入北歐童話世界。',
    story:
      '矗立在入口迎賓大道上的四座巨型精裝繪本大門，封面刻畫著嚕嚕米與夥伴們的剪影，一旁還有經典的藍色墨水瓶歡迎造景，穿過書頁即可正式進入嚕嚕米谷。',
    highlight: '可以直接從書本剪影門洞穿行而過！往北步行即可看到湖畔沐浴小屋。',
    spawnOffset: [0, 12],
  }),
  createLandmark({
    id: 'bathing-hut',
    nameZh: '湖畔沐浴小屋',
    nameEn: 'Bathing Hut',
    area: 'Moominvalley Area',
    mapU: 0.415,
    mapV: 0.605,
    triggerRadius: 11,
    collisionRadius: 2.3,
    accentColor: '#a36e4b',
    shortDesc: '延伸入宮澤湖面的木棧橋與八角形淡黃尖頂沐浴小屋。',
    story:
      '嚕嚕米爸爸親手搭建在湖面木樁上的八角形沐浴小屋，有著圓弧魚鱗瓦尖頂與金色塔尖、掛著救生圈的木欄杆露台，是園區內最詩意的湖畔秘境。',
    highlight: '可以沿著木棧道一直走到八角木平台上近距離欣賞小屋與湖景！',
    spawnOffset: [-11, 2],
  }),
  createLandmark({
    id: 'emmas-theatre',
    nameZh: '艾瑪劇院',
    nameEn: "Emma's Theatre",
    area: 'Moominvalley Area',
    mapU: 0.285,
    mapV: 0.705,
    triggerRadius: 11,
    collisionRadius: 5.2,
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
    mapU: 0.135,
    mapV: 0.625,
    triggerRadius: 13,
    collisionRadius: 6.5,
    accentColor: '#7c6a8d',
    shortDesc: '三層樓的北歐風格展館，藏著高達 8 公尺的嚕嚕米谷模型。',
    story:
      '「Kokemus」在芬蘭語中代表「體驗」。館內重現了原著繪本的經典場景、互動光影與北歐主題咖啡廳，讓人流連忘返。',
    highlight: '建築屋頂種滿了北歐綠植，與周圍森林融為一體。',
    spawnOffset: [10, 4],
  }),
  createLandmark({
    id: 'moominhouse',
    nameZh: '嚕嚕米之家',
    nameEn: 'Moominhouse',
    area: 'Moominvalley Area',
    mapU: 0.175,
    mapV: 0.545,
    triggerRadius: 12,
    collisionRadius: 4.8,
    accentColor: '#4a638f',
    shortDesc: '經典靛藍高塔搭配魚鱗紅瓦尖頂，全園區最夢幻的地標。',
    story:
      '嚕嚕米一家溫暖的家！圓柱形的藍色木屋總是不鎖門，隨時歡迎旅人前來品嚐嚕嚕米媽媽烤的鬆餅與果醬。',
    highlight: '周圍開滿了紅橘黃藍的朵貝・楊笙風格鬱金香花海。',
    spawnOffset: [9, 6],
  }),
  createLandmark({
    id: 'little-my-attraction',
    nameZh: '小不點遊樂屋',
    nameEn: "Little My's Shop & Attraction",
    area: 'Moominvalley Area',
    mapU: 0.275,
    mapV: 0.585,
    triggerRadius: 10,
    collisionRadius: 4.2,
    accentColor: '#d16b3b',
    shortDesc: '充滿俏皮惡作劇與互動驚喜的溫暖木屋。',
    story:
      '住著勇敢又調皮的小不點！屋內充滿奇思妙想的互動機關與可愛週邊，展現小不點率真直爽的迷人魅力。',
    highlight: '位於嚕嚕米之家與湖畔沐浴小屋之間，順路即可一次造訪。',
    spawnOffset: [5, 7],
  }),
  createLandmark({
    id: 'hobgoblin-zipline',
    nameZh: '飛行鬼滑索平台',
    nameEn: "Hobgoblin's Zipline",
    area: 'Lonely Mountain',
    mapU: 0.390,
    mapV: 0.455,
    triggerRadius: 11,
    collisionRadius: 3.4,
    accentColor: '#5b8473',
    shortDesc: '橫越宮澤湖面的高空滑索起點，俯瞰整座湖畔美景。',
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
    mapU: 0.255,
    mapV: 0.295,
    triggerRadius: 12,
    collisionRadius: 5.2,
    accentColor: '#5b8266',
    shortDesc: '隱身於林間高地的圓頂天文台與赫木倫的冒險樹屋。',
    story:
      '沿著孤獨山的蜿蜒林蔭小徑往上走，會遇見觀星圓頂天文台與赫木倫的木造遊樂樹屋，是遠眺湖光山色的秘密高點。',
    highlight: '周圍環繞著柔和色調的繪本森林與遠方銀白山稜。',
    spawnOffset: [7, 8],
  }),
  createLandmark({
    id: 'lighthouse',
    nameZh: '湖畔燈塔',
    nameEn: 'Lighthouse',
    area: 'Lonely Mountain',
    mapU: 0.465,
    mapV: 0.335,
    triggerRadius: 11,
    collisionRadius: 3.5,
    accentColor: '#c74d3f',
    shortDesc: '矗立在北側半島上的紅白燈塔，散發溫暖微光。',
    story:
      '重現原著《嚕嚕米爸爸與海》中的經典燈塔，塔頂柔和旋轉的暖黃燈火，靜靜守望著平靜的宮澤湖面。',
    highlight: '半島三面環水，是欣賞湖心與對岸梅薩村的絕佳角度。',
    spawnOffset: [-7, 4],
  }),
  createLandmark({
    id: 'snufkins-tent',
    nameZh: '史力奇的帳篷',
    nameEn: "Snufkin's Tent",
    area: 'Lonely Mountain',
    mapU: 0.415,
    mapV: 0.160,
    triggerRadius: 11,
    collisionRadius: 2.8,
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
    mapU: 0.855,
    mapV: 0.455,
    triggerRadius: 14,
    collisionRadius: 6.2,
    accentColor: '#8d5b3e',
    shortDesc: '充滿北歐木造市集、維京大廳與湖畔划船碼頭的悠閒村落。',
    story:
      '「Metsä」在芬蘭語中意為「森林」。這裡聚集了北歐風格市集大廳、維京餐廳與湖畔木碼頭，能欣賞色彩繽紛的划船與悠閒時光。',
    highlight: '可從南側林蔭大道步行抵達，感受與嚕嚕米谷截然不同的北歐小鎮風情。',
    spawnOffset: [-11, 5],
  }),
];

/** Default guest spawn position right in front of the 4 giant Book Archways */
export const DEFAULT_SPAWN = (() => {
  const entrance = LANDMARKS.find((l) => l.id === 'park-entrance')!;
  return {
    x: entrance.x,
    y: EYE_HEIGHT,
    z: entrance.z + 12,
    yaw: 0, // Facing North (-Z) straight through the Book Archways!
  };
})();

/**
 * Lake Miyazawa ellipses calibrated to official HD map (image_3.png: u ~ 0.44..0.82, v ~ 0.08..0.52)
 */
export const LAKE_ELLIPSES = [
  { ...mapToWorld(0.65, 0.28), rx: 36, rz: 24 },
  { ...mapToWorld(0.51, 0.47), rx: 19, rz: 16 },
  { ...mapToWorld(0.62, 0.36), rx: 24, rz: 15 },
];

/** Wooden piers where players CAN walk over Lake Miyazawa */
export const WALKABLE_PIERS = (() => {
  const bh = mapToWorld(0.415, 0.605);
  return [
    // Bathing Hut bridge & octagonal deck
    { minX: bh.x - 16, maxX: bh.x + 6, minZ: bh.z - 5, maxZ: bh.z + 5 },
    // Boat Rental / Metsä Pier
    { minX: 14, maxX: 34, minZ: -8, maxZ: 6 },
  ];
})();

export function isPointInLake(x: number, z: number, margin = 1.6): boolean {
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

export function resolveCollision(
  nextX: number,
  nextZ: number,
  prevX: number,
  prevZ: number
): { x: number; z: number } {
  let x = Math.max(WORLD_BOUNDS.minX + 8, Math.min(WORLD_BOUNDS.maxX - 8, nextX));
  let z = Math.max(WORLD_BOUNDS.minZ + 8, Math.min(WORLD_BOUNDS.maxZ - 8, nextZ));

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
