export interface LandmarkPhoto {
  src: string;
  caption: string;
}

export interface LandmarkTravelGuide {
  originStory: string;
  highlights: string[];
  visitorTips: string[];
  officialLinks?: Array<{ label: string; url: string }>;
}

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
  /** Real-world park photos for pre-trip / in-park reference */
  photos?: LandmarkPhoto[];
  /** Rich travel guide details sourced from official Moominvalley Park site */
  travelGuide?: LandmarkTravelGuide;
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

/** Western Sea & Hattifatteners' Island geometry constants (shared single source of truth) */
export const WESTERN_SEA_SHORE_X = -102;
export const HATTIFATTENERS_ISLAND_POS = { x: -154, z: -34, radius: 13.5 };
export const BOAT_MAINLAND_PIER = { x: -102, z: -12 };
export const BOAT_ISLAND_DOCK = { x: -140, z: -29 };

function createLandmark(
  base: Omit<Landmark, 'x' | 'z'> & { worldX?: number; worldZ?: number }
): Landmark {
  const { worldX, worldZ, ...rest } = base;
  const mapped = mapToWorld(rest.mapU, rest.mapV);
  return {
    ...rest,
    x: worldX ?? mapped.x,
    z: worldZ ?? mapped.z,
  };
}

export const LANDMARKS: Landmark[] = [
  createLandmark({
    id: 'park-entrance',
    nameZh: '迎賓海灣・書本迎賓大門',
    nameEn: 'Welcome Cove & Welcome Gate',
    area: 'Welcome Cove',
    mapU: 0.485,
    mapV: 0.725,
    triggerRadius: 12,
    collisionRadius: 0, // Walk right through the 4 giant storybook frames!
    accentColor: '#4b7367',
    shortDesc: '穿過四座巨型立體繪本大門與藍色墨水瓶紀念碑，正式踏入嚕嚕米小說世界。',
    story:
      '許多人認識嚕嚕米是從動畫或角色周邊開始，但其實原著是一系列經典北歐奇幻小說。迎賓海灣（Welcome Cove）是旅途的起點與回味回憶的地方，入口處佇立著四座以原著小說封面為靈感的巨型精裝書本大門，搭配右前方經典的藍色墨水瓶造景，帶領旅人一步步走進嚕嚕米谷的故事中。',
    highlight: '可以直接從四本書的角色剪影門洞依序穿行！每一本書都對應不同的經典角色組合。',
    photos: [
      {
        src: '/images/landmarks/welcome-gate-summer.jpg',
        caption: '迎賓書本大門全景：依序排列的四座立體精裝書本大門與右前方藍色墨水瓶「MOOMIN VALLEY PARK」造景',
      },
      {
        src: '/images/landmarks/welcome-gate-autumn.jpg',
        caption: '四季風情・秋楓中的書本大門：紅楓映襯下的精裝書脊與角色剪影門洞',
      },
    ],
    travelGuide: {
      originStory:
        '四座立體書本由前至後分別描繪了「嚕嚕米與可兒」、「撐傘的小不點與史力奇剪影」、「拎著手提包的嚕嚕米媽媽與雙胞胎精靈」、「戴著高帽的嚕嚕米爸爸與燈塔島上的溜溜們」，象徵翻開朵貝・楊笙筆下的故事篇章。',
      highlights: [
        '入口右前方的「藍色墨水瓶」與花環拱門是最具人氣的必拍打卡點，不同季節會換上季節花飾。',
        '鄰近設施包含服務中心（Information，提供嬰兒車與輪椅租借及失物招領）、Lettula Lounge 湖畔鬆餅咖啡廳，以及 Beginning Store 入口選物店。',
        '四季風景變化鮮明：春櫻、夏綠、秋楓與冬雪各有不同的繪本氛圍。',
      ],
      visitorTips: [
        '園區一日券（One-Day Pass）預售票較現場購票優惠（成人預售 ¥3,900／現場 ¥4,300；4 歲至高中生預售 ¥1,000／現場 ¥1,300），現場售票至閉園前 1 小時止。',
        '建議入園時先在 Beginning Store 挑選頭箍或應援小物，離園時再順道補齊伴手禮。',
        '書本大門地板設有官方推薦拍照點標記，站在標記上最容易拍出「人站在角色剪影中」的構圖！',
      ],
      officialLinks: [
        { label: '官網：Welcome Cove 區域介紹', url: 'https://metsa-hanno.com/en/place/33410/' },
        { label: '官網：Welcome Gate 書本大門', url: 'https://metsa-hanno.com/en/place/242/' },
      ],
    },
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
      '這座架設在湖面木樁上的八角形沐浴小屋，是嚕嚕米爸爸親手搭建的作品。夏天時，嚕嚕米一家會在這裡游泳、釣魚與吹風休憩；到了寒冷的冬天，這裡則搖身一變，成為另一位居民「杜娣琪（Tootikki）」過冬的家。',
    highlight: '沿著木棧橋一路走到八角木平台上，可以近距離從多格玻璃窗往屋內窺探故事小細節！',
    photos: [
      {
        src: '/images/landmarks/bathing-hut.jpg',
        caption: '沐浴小屋實景：魚鱗紅瓦尖頂、八角淡黃木屋、掛牌木門與附安全網的湖面棧橋',
      },
    ],
    travelGuide: {
      originStory:
        '在原著《嚕嚕米谷的冬天》中，提早從冬眠中醒來的嚕嚕米，正是在這座沐浴小屋裡遇見了居住於此的杜娣琪與隱形老鼠們，展開了一段認識冬天的奇妙旅程。',
      highlights: [
        '招牌「凹弧魚鱗瓦尖頂＋金色球形塔尖」造型，搭配溫暖鵝黃色八角木牆與多格細框長窗。',
        '靠近木門可看見門上掛著復古手寫木牌，透過左右兩側玻璃窗往裡看，能發現屋內充滿故事彩蛋。',
        '八角露台外圍掛著橘白相間的救生圈，是宮澤湖畔最詩意的取景角度之一。',
      ],
      visitorTips: [
        '位在嚕嚕米谷區湖畔入口側，從書本大門往前步行不久即可抵達，非常適合當作入園後第一個湖景拍照點。',
        '小屋內部不開放進入，僅供在八角木平台繞行並從窗外欣賞內部陳設。',
        '晴天午後陽光灑在鵝黃木牆與湖面上時光線最柔和，傍晚與夜晚點燈也別有韻味。',
      ],
      officialLinks: [
        { label: '官網：Bathing Hut 沐浴小屋', url: 'https://metsa-hanno.com/en/place/337/' },
      ],
    },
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
    shortDesc: '2026 年改裝為全天候大型鮮紅帳篷劇院，全天輪番上演嚕嚕米歌舞與故事秀。',
    story:
      '靈感源自原著《仲夏夜狂想曲》中，因大洪水漂流進嚕嚕米谷、由劇院管理員「艾瑪（Emma）」看守的水上劇院。劇院於 2026 年 3 月全新翻修為全天候大型鮮紅帳篷場館（高約 10 公尺、寬約 30 公尺、約 300 個座位），無論晴雨都能盡情欣賞嚕嚕米與朋友們的歌舞演出與見面互動！',
    highlight: '鮮紅帳篷帷幕上繪有藍綠色植物藤蔓圖騰，頂端還矗立著精緻的鐵藝圓形徽章。',
    photos: [
      {
        src: '/images/landmarks/emmas-theatre.jpg',
        caption: '艾瑪劇院實景：鮮紅多邊形全天候帳篷、綠葉彩繪帷幕、紅旗幟與木質長椅觀眾席',
      },
    ],
    travelGuide: {
      originStory:
        '原著故事裡，嚕嚕米一家在大洪水時意外住進了一棟漂浮的劇院，並遇見個性率直的劇院老奶奶艾瑪，在她的指導下排演了嚕嚕米爸爸寫的戲劇。園區以這段故事打造出充滿戲劇魅力的舞台。',
      highlights: [
        '每日輪番上演四大主題節目：季節限定故事秀（如冬季聖誕短劇）、《Dance-time with Friends》互動唱跳、《Tell Me! Moomin》親子趣味問答，以及《Gyugyu Happy!》角色近距離見面會。',
        '全天候帳篷面積達 600㎡，約 300 席自由入座長椅，屋頂採氟素塗層膜材遮陽擋雨。',
        '舞台背景以繪本筆觸描繪嚕嚕米谷山巒風光，搭配經典原創配樂演出。',
      ],
      visitorTips: [
        '全區皆為自由席（Unreserved），不可只放行李佔位，建議開演前 15–20 分鐘到場選好視野。',
        '演出中禁止使用閃光燈、腳架與自拍棒；攜帶寵物（輔助犬除外）可在專屬寵物觀賞區一同觀劇。',
        '出發前建議先在官網確認當月最新演出時刻表（雷雨或極端高溫時可能調整或取消）。',
      ],
      officialLinks: [
        { label: '官網：Emma\'s Theatre 演出與節目表', url: 'https://metsa-hanno.com/en/place/237/' },
      ],
    },
    spawnOffset: [0, 9],
  }),
  createLandmark({
    id: 'kokemus',
    nameZh: 'KOKEMUS 體驗展覽館',
    nameEn: 'Kokemus Exhibition Facility',
    area: 'Moominvalley Area',
    mapU: 0.17,
    mapV: 0.72,
    triggerRadius: 13,
    collisionRadius: 6.5,
    accentColor: '#7c6a8d',
    shortDesc: '三層樓北歐現代建築，集結常設展、特展、巨型嚕嚕米谷模型、餐廳與最大旗艦商店。',
    story:
      '「Kokemus」在芬蘭語中意為「體驗」。這棟三層樓的北歐風格展館以灰褐幾何拼塊外牆搭配層層垂墜綠意，館內帶領旅人重溫原著作者朵貝・楊笙（Tove Jansson）的創作人生與嚕嚕米故事世界，並結合餐廳、圖書咖啡廳、兒童遊戲空間與園區規模最大的旗艦紀念品店。',
    highlight: '展館前方草地上有白色的「KOKEMUS」雕塑長椅，上面站著手拿紅玫瑰的嚕嚕米雕像！',
    photos: [
      {
        src: '/images/landmarks/kokemus.jpg',
        caption: 'KOKEMUS 實景：三層灰褐拼塊立面、垂墜常春藤陽台、戶外遮陽露台與門前持玫瑰的嚕嚕米雕塑',
      },
    ],
    travelGuide: {
      originStory:
        '館內除了重現朵貝・楊笙的生平與原畫魅力外，2 樓特展《嚕嚕米谷的幸福生活形態（Moominvalley\'s Forms of Happy Living）》更精心還原了連實際嚕嚕米之家都無法進入的「嚕嚕米爸爸的書房」與「小不點的房間」！',
      highlights: [
        '【3F → 2F 展覽空間】貫穿樓層的高達 8 公尺巨型「嚕嚕米谷立體微縮模型」、作者常設展與 2F 特展（可拍出化身小不點比例的趣味照片，並欣賞貝殼門牌與手寫解說等手作細節）。',
        '【1F 餐飲與最大商店】Main Shop Moominvalley（園區商品最齊全、面積最大的紀念品店）與 Restaurant Moominvalley 北歐主題餐廳。',
        '【親子與休憩】設有 Library Cafe 繪本圖書咖啡廳、BorneLund 監修的室內兒童遊戲區，以及週末草地繪本朗讀活動。',
      ],
      visitorTips: [
        '建議從 3 樓一路往下參觀至 2 樓特展與 1 樓商店，動線最順暢且不遺漏細節。',
        '全室內空調空間，非常適合作為雨天備案或中午炎熱時段用餐與深度逛展的據點。',
        '別忘了在館外草坪上的「KOKEMUS 白色雕塑與手拿紅玫瑰的嚕嚕米」合影留念！',
      ],
      officialLinks: [
        { label: '官網：Kokemus 區域總覽', url: 'https://metsa-hanno.com/en/place/33412/' },
        { label: '官網：Kokemus 2F 幸福生活特展', url: 'https://metsa-hanno.com/en/place/37105/' },
      ],
    },
    spawnOffset: [0, 10],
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
    shortDesc: '嚕嚕米爸爸親手設計建造的湛藍圓塔木屋，屋前有圓木拱橋與潺潺小溪相映。',
    story:
      '嚕嚕米谷公園最具代表性的地標「嚕嚕米之家」，依照原著作者朵貝・楊笙遺留的藍圖與手工模型忠實重現。這棟湛藍圓柱形木屋共有地下室與地上三層加閣樓，屋內藏著許多重現故事場景的巧妙機關，屋前則有跨過小溪的圓木拱橋與繽紛花圃。',
    highlight: '每日 09:00–17:00 整點在屋前廣場舉辦角色見面會！走過前方的圓木小橋即可正對嚕嚕米之家全景。',
    photos: [
      {
        src: '/images/landmarks/moominhouse.jpg',
        caption: '嚕嚕米之家實景：湛藍直條木牆、白色尖頂門廊、側門陽台、老虎窗與魚鱗紅瓦圓錐屋頂',
      },
      {
        src: '/images/landmarks/moominhouse-bridge.jpg',
        caption: '屋前圓木拱橋與流水小溪：木造欄杆小橋、溪畔路標郵筒與遠方的嚕嚕米之家全景',
      },
    ],
    travelGuide: {
      originStory:
        '原著中嚕嚕米爸爸親手畫下藍圖並建造了這棟圓筒形的藍色房子，外型靈感來自芬蘭傳統的圓柱形瓷磚暖爐。嚕嚕米之家的大門永遠為朋友敞開，充滿果醬香氣與家的溫暖。',
      highlights: [
        '【B1 地下室】嚕嚕米媽媽收藏果醬與物資的儲藏室。',
        '【1F 廚房與餐廳】溫馨的餐桌與廚房，感受嚕嚕米一家日常聚餐的氣息。',
        '【2F 客廳與爸媽房間】充滿復古北歐家具的起居室與嚕嚕米爸爸・媽媽臥室。',
        '【3F 嚕嚕米、小不點與客房】各具角色個性的臥室，屋頂閣樓則是嚕嚕米爸爸寫回憶錄的書房。',
      ],
      visitorTips: [
        '屋內為狹窄階梯動線，無法使用輪椅進入；學齡前兒童需由國中生以上陪同。有心臟疾病、血壓異常、暈眩或密閉恐懼者請斟酌入場，且寵物不可入內。',
        '熱門時段可能提前截止排隊入場，建議入園後提早參觀或善用人潮較少的離峰時段。',
        '站在屋前「圓木拱橋」前方往房子拍，可一次將流水小溪、木橋、路標與湛藍嚕嚕米之家完美同框！',
      ],
      officialLinks: [
        { label: '官網：Moominhouse 嚕嚕米之家', url: 'https://metsa-hanno.com/en/place/324/' },
      ],
    },
    spawnOffset: [9, 6],
  }),
  createLandmark({
    id: 'little-my-attraction',
    nameZh: '小不點遊樂屋',
    nameEn: 'Little My Store',
    area: 'Moominvalley Area',
    mapU: 0.275,
    mapV: 0.585,
    triggerRadius: 10,
    collisionRadius: 4.2,
    accentColor: '#e6b233',
    shortDesc: '以坐在嚕嚕米谷向日葵上的小不點為靈感打造的鵝黃色木屋專賣店，集結園區限定小不點周邊與人氣玩偶。',
    story:
      '「Little My Store（芬蘭語：Pikku Myy kauppa）」是以坐在嚕嚕米谷盛開向日葵上的小不點為靈感打造的專屬主題木屋。鮮明的向日葵鵝黃色外牆搭配深紅波浪遮雨棚與溫馨水晶吊燈，屋內滿滿都是只有在嚕嚕米主題公園才買得到的小不點限定商品與人氣絨毛玩偶！',
    highlight: '門口右側掛有古典鐵藝吊牌與小不點向日葵白線壁畫，屋內擺放著 365 天生日鑰匙圈與小不點印章等園區限定商品！',
    photos: [
      {
        src: '/images/landmarks/little-my-store.jpg',
        caption: '小不點遊樂屋（Pikku Myy kauppa）實景：向日葵黃木屋、深紅「Pikku Myy kauppa」遮雨棚、敞開的白色法式對開門與右側鐵藝門牌',
      },
    ],
    travelGuide: {
      originStory:
        '小不點個性率真直爽、總帶著俏皮微笑。這座專賣店以「坐在嚕嚕米谷向日葵上的小不點」為設計主題，從向日葵黃色木板外牆、右側牆面上的白線向日葵壁畫到屋內溫暖的木質展示桌，處處展現小不點獨有的活力魅力。',
      highlights: [
        '【園區限定小不點周邊】專門收錄只有在嚕嚕米主題公園才能入手的小不點主題商品，包含超人氣絨毛玩偶。',
        '【人氣推薦商品】「365 Days Keychain (Little My)」¥990（含稅）、「Name Stamp 小不點姓名印章」¥990（含稅）、「Original Tissue Pouch 原創面紙收納包」¥1,800（含稅）。',
        '【必拍建築外觀】向日葵黃木屋、酒紅色「Pikku Myy kauppa」法文感手寫遮雨棚、白色法式雙開門與右側木箱壁畫角落。',
      ],
      visitorTips: [
        '位於 Moominvalley Area 核心區域，鄰近 Emma\'s Theatre 劇場草坪與嚕嚕米之家，逛完劇場即可順路入店尋寶。',
        '店內支援多元付款方式：信用卡、電子貨幣、交通 IC 卡、QR Code 行動支付與現金皆可使用。',
        '熱門限定商品為限量販售，偶有售罄情況，看到喜歡的小不點小物建議直接入手。',
      ],
      officialLinks: [
        { label: '官網：Little My Store（小不點商店）商品與介紹', url: 'https://metsa-hanno.com/en/place/1838/' },
      ],
    },
    spawnOffset: [0, -8.5],
  }),
  createLandmark({
    id: 'hobgoblin-zipline',
    nameZh: '飛行鬼滑索冒險',
    nameEn: "Hobgoblin's Zipline",
    area: 'Lonely Mountain',
    mapU: 0.390,
    mapV: 0.455,
    triggerRadius: 11,
    collisionRadius: 3.4,
    accentColor: '#5b8473',
    shortDesc: '乘風橫越宮澤湖面的高空滑索，化身騎乘黑豹尋找王者紅寶石的冒險者！',
    story:
      '以原著小說《快樂的嚕嚕米一家》中，擁有神秘力量、耗時 300 年尋找世界最大「王者紅寶石」的飛行鬼（Hobgoblin）為主題。跟隨飛行鬼的弟子登上孤獨山山頂，彷彿騎乘著在空中奔馳的黑豹，鼓起勇氣一口氣滑越壯闊的宮澤湖面！',
    highlight: '抬頭就能看見橫跨宮澤湖的雙條滑索鋼纜，季節限定期間還會推出「雙人同時滑行」特別活動。',
    travelGuide: {
      originStory:
        '飛行鬼戴著高高的黑帽、披著斗篷，總是騎著會飛的黑豹穿梭在宇宙與山谷之間，只為尋找閃耀紅光的「王者紅寶石」。這座滑索讓旅人親身體驗他御風而行的暢快視角。',
      highlights: [
        '費用：¥3,000（含稅、專業導覽員帶領與體驗證明書；需另購入園一日券）。',
        '單次 1 人滑行（冬季等限定期間會舉辦「Pair Zipline 雙人並肩同時出發」活動）。',
        '橫跨自然森林與宮澤湖面，可從空中 360 度飽覽嚕嚕米谷與湖光山色。',
      ],
      visitorTips: [
        '安全參加條件（須全部符合）：① 小學三年級以上 ② 身高 120cm 以上未滿 190cm、體重 30kg 以上未滿 100kg ③ 能自行穿脫安全吊帶 ④ 可簽署同意書（未滿 18 歲須監護人親筆簽名）。',
        '請務必穿著好走的包鞋（禁止涼鞋、高跟鞋或易脫落鞋款）；孕婦、飲酒者及輪椅使用者恕無法參加。',
        '並非每日運行（多為週末、假日或特定營運日，每日約 3–10 梯次），建議行前先至官網確認營運日曆並下載填寫同意書，當日現場購票。',
      ],
      officialLinks: [
        { label: '官網：Hobgoblin\'s Zipline 票價與營運日曆', url: 'https://metsa-hanno.com/en/place/301/' },
      ],
    },
    spawnOffset: [-6, 5],
  }),
  createLandmark({
    id: 'observatory',
    nameZh: '孤獨山天文台',
    nameEn: 'Observatory',
    area: 'Lonely Mountain',
    mapU: 0.235,
    mapV: 0.275,
    triggerRadius: 11,
    collisionRadius: 4.5,
    accentColor: '#5b8266',
    shortDesc: '矗立在孤獨山岩峰上的圓頂天文台，山坡上還有嚕嚕米一行人的攀登剪影。',
    story:
      '重現原著小說《彗星來臨》中的孤獨山天文台。當嚕嚕米與史尼夫得知彗星可能撞上地球時，兩人踏上了前往孤獨山頂天文台查明真相的冒險旅程，也正是在這趟旅途中，嚕嚕米第一次遇見了摯友史力奇。',
    highlight: '仔細看天文台下方的岩石山坡，會發現嚕嚕米、史尼夫與史力奇正在努力爬山的黑色剪影！',
    photos: [
      {
        src: '/images/landmarks/observatory.jpg',
        caption: '孤獨山天文台實景：灰岩山峰、淡綠圓頂塔樓與沿著岩壁攀登的三位主角剪影',
      },
    ],
    travelGuide: {
      originStory:
        '在《彗星來臨》裡，天文台的教授們透過巨大的望遠鏡計算出彗星逼近的軌跡，讓這座高聳在岩山上的天文台成為嚕嚕米系列裡象徵「未知冒險與友情起點」的重要場景。',
      highlights: [
        '灰白色嶙峋岩石山丘上矗立著淡灰綠色圓柱塔樓與肋骨狀圓頂，頂端點綴著綠色觀星飾頂。',
        '岩壁側邊設有嚕嚕米、史尼夫與史力奇三人結伴登山的黑色剪影裝置，是極受書迷喜愛的隱藏彩蛋。',
        '位處孤獨山（Lonely Mountain）森林林蔭深處，充滿靜謐的探索氛圍。',
      ],
      visitorTips: [
        '位於孤獨山區高處步道旁，鄰近赫木倫遊樂場，建議由下往上散步時一併探訪。',
        '從低角度仰拍，可以同時捕捉天文台圓頂、藍天樹影與山坡上的角色攀登剪影！',
      ],
      officialLinks: [
        { label: '官網：Observatory 孤獨山天文台', url: 'https://metsa-hanno.com/en/place/33888/' },
      ],
    },
    spawnOffset: [6, 7],
  }),
  createLandmark({
    id: 'hemulens-playground',
    nameZh: '赫木倫遊樂場',
    nameEn: "Hemulen's Playground",
    area: 'Lonely Mountain',
    mapU: 0.305,
    mapV: 0.315,
    triggerRadius: 12,
    collisionRadius: 5.5,
    accentColor: '#966b47',
    shortDesc: '以天然原木與森林大樹打造的三層奇幻樹屋遊樂場，結合旋轉滑梯與森林野餐區。',
    story:
      '源自原著《嚕嚕米谷的朋友們》中《喜歡安靜的赫木倫》故事——曾在遊樂園工作的赫木倫，在遊樂園歇業後親手打造了一座屬於自己的靜謐森林遊樂場。園區以此為題，在孤獨山林間建起多層原木樹屋、吊橋與溜滑梯，讓孩子盡情放電、大人悠閒享受森林浴。',
    highlight: '三層原木樹屋環繞著高聳松樹搭建，附有旋轉溜滑梯、紅管溜滑梯、樹下吊床與蘑菇黑板！',
    photos: [
      {
        src: '/images/landmarks/hemulens-playground.jpg',
        caption: '赫木倫遊樂場實景：天然原木枝幹欄杆、三層樹屋、尖頂木柱、旋轉滑梯與管狀溜滑梯',
      },
    ],
    travelGuide: {
      originStory:
        '原本在遊樂園剪票的赫木倫最討厭吵雜，退休後卻在被遺棄的公園裡親手修起遊具與樹屋，默默成了孩子們最愛的秘密樂園——這座遊樂場正是為了傳達那份既童趣又寧靜的森林時光。',
      highlights: [
        '【吊橋與三層主樹屋】全天然原木搭建，搭配不規則枝幹護欄、精靈尖帽造型木柱與旋轉／管狀雙滑梯。',
        '【蘑菇黑板（Mushroom Blackboard）】可自由塗鴉繪畫，也能當成小小表演舞台。',
        '【森林野餐區】可鋪設野餐墊休憩用餐（須食用於梅薩村或嚕嚕米谷公園內購買之餐點）。',
      ],
      visitorTips: [
        '遊具適用年齡：3 歲至小學生（主樹屋內部的「管狀溜滑梯 Tube Slide」限 6 歲至小學生使用）；3–6 歲學齡前兒童須由國中生以上陪同。',
        '野餐墊須自備（園方不提供租借，且禁止搭設帳篷與遮陽棚、禁止吸菸與明火）。',
        '地面多為木屑、泥土與草地，建議穿著好走不怕髒的運動鞋；寵物不可進入遊具區（旁有牽繩掛鉤）。',
      ],
      officialLinks: [
        { label: '官網：Hemulen\'s Playground 赫木倫遊樂場', url: 'https://metsa-hanno.com/en/place/278/' },
      ],
    },
    spawnOffset: [8, 8],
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
    shortDesc: '矗立於北側半島上的白色燈塔，敞開木門即可窺見嚕嚕米媽媽手繪的藍色玫瑰壁畫。',
    story:
      '重現原著小說《嚕嚕米爸爸與海》中的經典燈塔。總覺得家人不再依賴自己的嚕嚕米爸爸，帶著全家搬到這座孤島燈塔展開新生活；想念嚕嚕米之家的嚕嚕米媽媽，便在冰冷的白色內牆上親手畫滿了心愛的花朵與家具。太陽下山後燈塔會點亮暖光，展現日夜截然不同的風貌。',
    highlight: '走到燈塔敞開的木門前，就能看見屋內通往閣樓的鐵梯、紅白條紋圍裙與牆上的藍色玫瑰壁畫！',
    photos: [
      {
        src: '/images/landmarks/lighthouse.jpg',
        caption: '燈塔外觀實景：純白圓錐塔身、紅邊觀景陽台、岩石階梯與臨湖黑鐵護欄步道',
      },
      {
        src: '/images/landmarks/lighthouse-interior.jpg',
        caption: '燈塔內部實景：嚕嚕米媽媽手繪藍玫瑰與桌椅壁畫、通往閣樓的鐵梯、紅白條紋圍裙、油漆桶與煤油燈',
      },
    ],
    travelGuide: {
      originStory:
        '《嚕嚕米爸爸與海》是嚕嚕米系列最富深意的一部作品。嚕嚕米媽媽在牆上畫出記憶中的花園，甚至走進畫裡尋找慰藉，而這座燈塔忠實保留了她的畫作、手提包、油漆罐與掛在梯子上的條紋圍裙。',
      highlights: [
        '純白灰泥塔身搭配頂部暗紅色迴廊陽台與玻璃燈室，日落後塔頂暖光亮起，倒映在宮澤湖面上格外迷人。',
        '敞開的拱形雙扇木門內完整呈現 1 樓生活場景：藍玫瑰壁畫、木桌上的油漆罐、黑色手提包、翻倒的木桶工具與昏黃提燈。',
        '燈塔旁為臨湖岩石步道，三面環湖視野遼闊，可遠眺對岸梅薩村。',
      ],
      visitorTips: [
        '燈塔內部僅供從敞開的門口探頭參觀與拍照，無法攀爬鐵梯上樓。',
        '強烈推薦白天看清室內壁畫細節，傍晚天色轉暗時再回來欣賞點燈後的浪漫燈塔剪影！',
      ],
      officialLinks: [
        { label: '官網：Lighthouse 湖畔燈塔', url: 'https://metsa-hanno.com/en/place/339/' },
      ],
    },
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
    shortDesc: '隱身於孤獨山最深處海灣的森林營地，史力奇正坐在營火旁的圓木上靜靜烤火。',
    story:
      '「史力奇的帳篷」靜靜佇立在孤獨山最深處的小海灣裡，長年不變地融入自然林蔭之間。墨綠色的圓錐帳篷搭在原木平台上，前方燃著石頭圍起的柴火堆，熱愛自由、旅行與音樂的史力奇正坐在倒木上微笑取暖，彷彿下一秒就要吹起悠揚的口琴。',
    highlight: '園區最北端的靜謐秘境，可以坐在旁邊的原木長椅上，與史力奇一起享受森林微風。',
    photos: [
      {
        src: '/images/landmarks/snufkins-tent.jpg',
        caption: '史力奇的帳篷實景：原木棧板上的深綠圓錐帳篷、坐於倒木上的史力奇雕像、樹枝營火與樹樁長椅',
      },
    ],
    travelGuide: {
      originStory:
        '史力奇每逢秋天都會隻身向南流浪，春天再回到嚕嚕米谷搭起他熟悉的綠色帳篷。他不追求擁有財物，只在乎自由、釣魚與創作旋律，是許多旅人最嚮往的北歐生活哲學象徵。',
      highlights: [
        '深森林綠色圓錐帆布帳篷架在木樁圍邊的原木平台上，掀開帳篷門簾還能隱約看見裡面的木板床與行囊。',
        '營火旁坐著等比例的史力奇雕像（綠尖帽、黃圍巾、叼著煙斗、雙手向火取暖），旁邊擺著樹樁與原木長椅可供旅人並肩合影。',
        '遠離園區主要人潮，四周被高大林木與靜謐湖灣包圍，是最能沉澱心情的散步終點。',
      ],
      visitorTips: [
        '位於園區步道最深處（過燈塔後繼續往北步行），往返需要一些步程，建議預留 15–20 分鐘散步時間。',
        '非常適合坐在史力奇身旁的倒木或樹樁上拍照留念，黃昏時分氛圍尤其療癒。',
      ],
      officialLinks: [
        { label: '官網：Snufkin\'s Tent 史力奇的帳篷', url: 'https://metsa-hanno.com/en/place/33890/' },
      ],
    },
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
    collisionRadius: 6.8,
    accentColor: '#8d5b3e',
    shortDesc: '免費入場的北歐生活體驗村！兩層樓木造「Market Hall」匯集北歐美食、埼玉選物與逾百個北歐設計品牌。',
    story:
      '「Metsä」在芬蘭語中意為「森林」，這片被森林與宮澤湖環抱的區域主打悠閒的北歐慢活美學。指標性的兩層樓深色木造建築「Market Hall」採大面挑高斜屋頂與戶外階梯設計，1 樓匯集北歐與埼玉在地美食伴手禮，2 樓則網羅超過 100 個北歐進口生活品牌，走出門外即是露天咖啡座與湖畔碼頭。',
    highlight: '梅薩村屬於免費開放區，無論是進入嚕嚕米谷公園前小憩用餐，或離園後採買北歐雜貨都非常方便！',
    photos: [
      {
        src: '/images/landmarks/metsa-village.jpg',
        caption: '梅薩村 Market Hall 實景：深色燒杉木外觀、暖木色中央立面「metsä village.」標誌、右側大型戶外階梯與露天陽傘座',
      },
    ],
    travelGuide: {
      originStory:
        '整個園區由兩大主題區構成：體驗北歐生活風格的「梅薩村（Metsä Village）」與以故事為主題的「嚕嚕米谷公園（Moominvalley Park）」。Market Hall 正是梅薩村最熱鬧的美食與選物心臟地帶。',
      highlights: [
        '【Market Hall 1F｜北歐與埼玉在地美食】包含北歐肉丸專賣店「Toroli」（提供鹿肉等特色肉丸）、食用花甜甜圈「10+Flowers」、狹山茶名店新井園本店抹茶甜點「武藏利休（Musashi Rikyu）」、50 種果乾與鮮榨果汁「Good Harvest!」、埼玉嚴選伴手禮「Moi saitama」、北歐生活選物「LAAVU」，以及不需門票即可選購的「Moominvalley Park Shop」。',
        '【Market Hall 2F｜逾 100 個北歐進口設計品牌】匯集北歐布料織品專賣店「LUNE D\'EAU」（擁有多款限定花色）與網羅最新北歐家居雜貨的「Nordic goods」。',
        '【戶外露台與湖畔碼頭】建築左側設有遮陽傘露天座位區，前方即是可眺望宮澤湖景與體驗划船的悠閒木碼頭。',
      ],
      visitorTips: [
        '梅薩村免費入園（僅停車與各店消費／體驗另計），且全區友善寵物（Pets allowed），非常適合安排在入園前或閉園前順道逛街採買。',
        '可由建築右側的寬敞黑色戶外階梯直接走上 2 樓陽台進入北歐雜貨區，或從 1 樓中央入口進入美食市集。',
        '營業時間通常較嚕嚕米谷公園稍早開門、稍晚打烊（實際依季節調整，建議出發前查詢官網）。',
      ],
      officialLinks: [
        { label: '官網：Market Hall 1F 美食與選物', url: 'https://metsa-hanno.com/en/place/32874/' },
        { label: '官網：Market Hall 2F 北歐雜貨品牌', url: 'https://metsa-hanno.com/en/place/32875/' },
      ],
    },
    spawnOffset: [-12, 6],
  }),
  createLandmark({
    id: 'hattifatteners-island',
    nameZh: '溜溜們的島',
    nameEn: "Hattifatteners' Island",
    area: 'Lonely Mountain',
    mapU: 0.04,
    mapV: 0.28,
    worldX: HATTIFATTENERS_ISLAND_POS.x,
    worldZ: HATTIFATTENERS_ISLAND_POS.z,
    triggerRadius: 15,
    collisionRadius: 0, // Walkable island!
    accentColor: '#6d99ba',
    shortDesc:
      '【繪本原著地標・現實園區無此設施】位於西側外海的無人孤島，須從海岸碼頭搭乘木船前往，島上聚集著渴望雷電、微微發光的白色「溜溜」。',
    story:
      '※ 本景點為朵貝・楊笙繪本與原著小說《魔法師的帽子》中的經典地標，現實中的日本嚕嚕米主題公園（Moominvalley Park）並無此實體景點，特此於本 3D 園區中融合還原。這座無人小島上豎立著觀測氣壓的神秘晴雨計，每當暴風雨或雷電即將來臨時，成群結隊的白色精靈「溜溜們（Hattifatteners）」就會從各地划船聚集於此，在雷雨交加的夜晚吸收靜電並發出神秘的銀白螢光！',
    highlight: '從西側海岸碼頭搭乘木船即可航行登島！島上可近距離觀賞成群搖曳發光的溜溜們，並隨時再搭船返回本島。',
    travelGuide: {
      originStory:
        '在朵貝・楊笙筆下的《魔法師的帽子》裡，嚕嚕米一家乘船航向這座外海孤島過夜，遇見了成百上千沉默卻渴望雷電的溜溜們，甚至在島上拾獲了珍貴寶物。',
      highlights: [
        '【外海航行體驗】從西岸碼頭搭上木船，乘風破浪穿越西側外海即可登島。',
        '【發光的溜溜們】成群白色身影在島上輕輕搖曳，天色漸暗或雨天時會散發更明顯的神秘螢光。',
        '【雷電晴雨計】島中央還原了原作中溜溜們守護的晴雨計柱與被雷電劈過的枯樹。',
      ],
      visitorTips: [
        '【旅遊須知】此為繪本原著限定地標，現實中的日本飯能市 Moominvalley Park 並無此島嶼與搭船設施，僅於本線上園區特別呈現。',
        '沿著 KOKEMUS 與嚕嚕米之家西側草原往海邊走，就能看到伸向西側大海的木造小碼頭與停泊木船。',
        '登島後可自由繞行整座小島，返回島嶼東側碼頭按下 B 鍵或點擊按鈕即可乘船回到本島。',
      ],
    },
    spawnOffset: [
      BOAT_ISLAND_DOCK.x - 2.5 - HATTIFATTENERS_ISLAND_POS.x,
      BOAT_ISLAND_DOCK.z - HATTIFATTENERS_ISLAND_POS.z,
    ],
  }),
  createLandmark({
    id: 'lonely-mountains-groke',
    nameZh: '孤山山脈・莫拉的邊界',
    nameEn: 'The Lonely Mountains & The Groke',
    area: 'Lonely Mountain',
    mapU: 0.94,
    mapV: 0.66,
    triggerRadius: 13,
    collisionRadius: 3.6,
    accentColor: '#5c6b8a',
    shortDesc: '環繞山谷東側的高聳灰藍山脈，山腳寒霧繚繞處正佇立著孤單又神秘的「莫拉（The Groke）」。',
    story:
      '在朵貝・楊笙的原著地圖與小說裡，高聳險峻的「孤山（The Lonely Mountains）」是守護嚕嚕米谷東側的天然邊界，也是神秘生物「莫拉（The Groke）」出沒的地方。凡是莫拉所經過與駐足的草地都會瞬間凝結成冰霜，她其實只是渴望溫暖與光亮，卻總是令人敬畏地站在山影之中。',
    highlight: '走近東側孤山山腳即可看見散發冷藍寒氣與冰霜光暈的莫拉，並仰望壯闊的東方山脊。',
    travelGuide: {
      originStory:
        '在《魔法師的帽子》與《嚕嚕米爸爸與海》中，莫拉總是沉默地追尋著燈光與溫暖。直到後來嚕嚕米明白她的孤單，才用一盞空提燈與真心陪伴化解了她的冰冷。',
      highlights: [
        '【東側孤山群峰】層層疊疊的灰紫與石板藍鋸齒山脈，構成嚕嚕米谷東方的壯麗天際線。',
        '【冰霜莫拉】站在孤山山腳的岩石旁，腳下凝結著淡淡冰藍霜環，周圍飄著微弱寒霧。',
      ],
      visitorTips: [
        '位於梅薩村南側、東側山腳的林間高地，與山谷西側的蔚藍外海遙遙相望，呈現原作「東山、西海、中央溪流」的經典地理格局。',
      ],
    },
    spawnOffset: [-8, 3],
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

/** Extended playable bounds allowing exploration to Western Sea Island & Eastern Lonely Mountains */
export const PLAYABLE_BOUNDS = {
  minX: -178,
  maxX: 112,
  minZ: -74,
  maxZ: 74,
};

/**
 * Lake Miyazawa ellipses calibrated to official HD map (image_3.png: u ~ 0.44..0.82, v ~ 0.08..0.52)
 */
export const LAKE_ELLIPSES = [
  { ...mapToWorld(0.65, 0.28), rx: 36, rz: 24 },
  { ...mapToWorld(0.51, 0.47), rx: 19, rz: 16 },
  { ...mapToWorld(0.62, 0.36), rx: 24, rz: 15 },
];

/** Wooden piers where players CAN walk over Lake Miyazawa & Western Sea */
export const WALKABLE_PIERS = (() => {
  const bh = mapToWorld(0.415, 0.605);
  return [
    // Bathing Hut bridge & octagonal deck
    { minX: bh.x - 16, maxX: bh.x + 6, minZ: bh.z - 5, maxZ: bh.z + 5 },
    // Boat Rental / Metsä Pier
    { minX: 14, maxX: 34, minZ: -8, maxZ: 6 },
    // Western Sea Mainland Boat Pier
    { minX: -108, maxX: -94, minZ: -15.5, maxZ: -8.5 },
    // Hattifatteners' Island Boat Dock
    { minX: -146, maxX: -136, minZ: -32.5, maxZ: -25.5 },
  ];
})();

export function isPointInLake(x: number, z: number, margin = 1.6): boolean {
  for (const pier of WALKABLE_PIERS) {
    if (x >= pier.minX && x <= pier.maxX && z >= pier.minZ && z <= pier.maxZ) {
      return false;
    }
  }
  // Western Sea (with walkable Hattifatteners' Island!)
  if (x < WESTERN_SEA_SHORE_X - margin * 0.4) {
    const distIsland = Math.hypot(
      x - HATTIFATTENERS_ISLAND_POS.x,
      z - HATTIFATTENERS_ISLAND_POS.z
    );
    if (distIsland <= HATTIFATTENERS_ISLAND_POS.radius - margin) {
      return false;
    }
    return true;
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
  let x = Math.max(PLAYABLE_BOUNDS.minX, Math.min(PLAYABLE_BOUNDS.maxX, nextX));
  let z = Math.max(PLAYABLE_BOUNDS.minZ, Math.min(PLAYABLE_BOUNDS.maxZ, nextZ));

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
