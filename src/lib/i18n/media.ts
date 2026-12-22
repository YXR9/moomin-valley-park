import type { Locale } from '@/lib/i18n/types';

const PHOTO_CAPTIONS: Record<Exclude<Locale, 'zh-TW'>, Record<string, string>> = {
  en: {
    '/images/landmarks/welcome-gate-summer.jpg':
      'Welcome Gate Panorama: Four giant hardcover book gates lined up in sequence with the blue inkpot "MOOMIN VALLEY PARK" monument.',
    '/images/landmarks/welcome-gate-autumn.jpg':
      'Autumn Foliage at Welcome Gate: Storybook book spines and character silhouette archways framed by crimson maple leaves.',
    '/images/landmarks/bathing-hut.jpg':
      'Bathing Hut: Scalloped red-tile spire, pale-yellow octagonal wooden hut, signed door, and lakeside wooden jetty.',
    '/images/landmarks/emmas-theatre.jpg':
      "Emma's Theatre: Bright red polygonal all-weather tent, painted leafy curtains, crimson pennants, and wooden bench seating.",
    '/images/landmarks/kokemus.jpg':
      'Kokemus: Three-story patchwork facade, ivy-draped balcony, outdoor shaded terrace, and Moomintroll holding a rose at the entrance.',
    '/images/landmarks/moominhouse.jpg':
      'Moominhouse: Sky-blue timber planks, pointed white porch, side balcony, dormer windows, and red scalloped conical roof.',
    '/images/landmarks/moominhouse-bridge.jpg':
      'Wooden Arch Bridge & Stream: Timber-railed footbridge, creekside mailbox signpost, and Moominhouse rising in the background.',
    '/images/landmarks/observatory.jpg':
      'Observatory: Rocky grey peak, mint-green domed tower, and silhouettes of the three heroes climbing the cliffside.',
    '/images/landmarks/hemulens-playground.jpg':
      "Hemulen's Playground: Natural timber railings, three-story treehouse, pointed wooden posts, spiral slide, and tube slides.",
    '/images/landmarks/lighthouse.jpg':
      'Lighthouse Exterior: Pure white conical tower, red-trimmed observation balcony, stone steps, and lakeside iron-railed promenade.',
    '/images/landmarks/lighthouse-interior.jpg':
      "Lighthouse Interior: Moominmamma's hand-painted blue roses & furniture mural, loft ladder, striped apron, paint buckets, and oil lamp.",
    '/images/landmarks/snufkins-tent.jpg':
      "Snufkin's Tent: Deep green conical tent on a wooden deck, Snufkin statue seated on a fallen log, twig campfire, and stump benches.",
    '/images/landmarks/metsa-village.jpg':
      'Metsä Village Market Hall: Charred cedar exterior, warm timber "metsä village." facade, wide outdoor steps, and lakeside parasols.',
    '/images/landmarks/little-my-store.jpg':
      'Little My Store (Pikku Myy kauppa): Sunflower-yellow timber cottage, crimson awning, open white French doors, and wrought-iron signboard.',
  },

  es: {
    '/images/landmarks/welcome-gate-summer.jpg':
      'Puerta de Bienvenida: Cuatro grandes arcos de libros ilustrados en fila junto al monumento azul del tintero «MOOMIN VALLEY PARK».',
    '/images/landmarks/welcome-gate-autumn.jpg':
      'Otoño en la Puerta de Bienvenida: Lomos de libros y siluetas de personajes enmarcados por arces rojos.',
    '/images/landmarks/bathing-hut.jpg':
      'Caseta de Baño: Techo rojo en espiral, caseta octogonal amarilla y muelle de madera sobre el lago.',
    '/images/landmarks/emmas-theatre.jpg':
      'Teatro de Emma: Carpa poligonal roja, telón pintado con hojas verdes, banderines rojos y gradas de madera.',
    '/images/landmarks/kokemus.jpg':
      'Kokemus: Fachada de tres plantas, balcón con hiedra, terraza exterior y escultura de Moomintroll con una rosa.',
    '/images/landmarks/moominhouse.jpg':
      'Casa Moomin: Paredes de madera azul cielo, porche blanco, balcón lateral, buhardillas y techo cónico de tejas rojas.',
    '/images/landmarks/moominhouse-bridge.jpg':
      'Puente de madera y arroyo: Puente arqueado sobre el arroyo, buzón junto a la orilla y la Casa Moomin al fondo.',
    '/images/landmarks/observatory.jpg':
      'Observatorio: Cumbre rocosa gris, cúpula verde menta y siluetas de los tres protagonistas escalando la ladera.',
    '/images/landmarks/hemulens-playground.jpg':
      'Parque de Hemulen: Barandillas de madera natural, casa del árbol de tres pisos, tobogán en espiral y toboganes de tubo.',
    '/images/landmarks/lighthouse.jpg':
      'Exterior del Faro: Torre cónica blanca, balcón mirador con borde rojo, escaleras de piedra y paseo frente al lago.',
    '/images/landmarks/lighthouse-interior.jpg':
      'Interior del Faro: Mural de rosas azules pintado por Mamá Moomin, escalera al desván, delantal a rayas, botes de pintura y lámpara.',
    '/images/landmarks/snufkins-tent.jpg':
      'Tienda de Snufkin: Tienda cónica verde sobre tarima de madera, estatua de Snufkin en un tronco, fogata y bancos de tocón.',
    '/images/landmarks/metsa-village.jpg':
      'Market Hall de Metsä Village: Fachada de cedro oscuro con el letrero «metsä village.», escalinata exterior y sombrillas.',
    '/images/landmarks/little-my-store.jpg':
      'Tienda de la Pequeña My (Pikku Myy kauppa): Cabaña amarilla girasol, toldo carmesí, puertas francesas blancas y letrero de hierro.',
  },

  de: {
    '/images/landmarks/welcome-gate-summer.jpg':
      'Willkommenstor-Panorama: Vier große Buch-Tore in Reihe mit dem blauen Tintenfass-Monument „MOOMIN VALLEY PARK“.',
    '/images/landmarks/welcome-gate-autumn.jpg':
      'Herbstlaub am Willkommenstor: Buchrücken und Figurensilhouetten eingerahmt von rotem Ahornlaub.',
    '/images/landmarks/bathing-hut.jpg':
      'Badehaus: Rotes Schindeldach, achteckiges hellgelbes Holzhaus und hölzerner Seesteg.',
    '/images/landmarks/emmas-theatre.jpg':
      'Emmas Theater: Leuchtend rotes Allwetterzelt, bemalter Blättervorhang, rote Wimpel und Holzbänke.',
    '/images/landmarks/kokemus.jpg':
      'Kokemus: Dreistöckige Fassade, Efeubalkon, Außenterrasse und Mumin-Skulptur mit Rose am Eingang.',
    '/images/landmarks/moominhouse.jpg':
      'Muminhaus: Himmelblaue Holzwände, weißer Vorbau, Seitenbalkon, Gauben und rotes Spitzdach.',
    '/images/landmarks/moominhouse-bridge.jpg':
      'Holzbrücke & Bach: Rundholzbrücke mit Geländer, Wegweiser-Briefkasten am Ufer und das Muminhaus im Hintergrund.',
    '/images/landmarks/observatory.jpg':
      'Observatorium: Grauer Felsgipfel, mintgrüne Kuppel und Silhouetten der drei Helden beim Aufstieg.',
    '/images/landmarks/hemulens-playground.jpg':
      'Hemuls Spielplatz: Naturholzgeländer, dreistöckiges Baumhaus, Wendel- und Röhrenrutschen.',
    '/images/landmarks/lighthouse.jpg':
      'Leuchtturm außen: Weißer Kegelturm, Aussichtsbalkon mit roter Kante, Steinstufen und Seepromenade.',
    '/images/landmarks/lighthouse-interior.jpg':
      'Leuchtturm innen: Muminmamas gemalte blaue Rosen, Dachbodenleiter, gestreifte Schürze, Farbeimer und Öllampe.',
    '/images/landmarks/snufkins-tent.jpg':
      'Schnupferichs Zelt: Dunkelgrünes Kegelzelt auf Holzdeck, Schnupferich-Statue auf einem Baumstamm, Lagerfeuer und Holzstümpfe.',
    '/images/landmarks/metsa-village.jpg':
      'Metsä Village Markthalle: Dunkle Zedernholzfassade mit „metsä village.“-Schriftzug, Außentreppe und Sonnenschirmen.',
    '/images/landmarks/little-my-store.jpg':
      'Kleine Mü Laden (Pikku Myy kauppa): Sonnenblumengelbes Holzhaus, rote Markise, weiße Flügeltüren und schmiedeeisernes Schild.',
  },

  ja: {
    '/images/landmarks/welcome-gate-summer.jpg':
      'ウェルカムゲート全景：4 冊の立体ブックゲートと右手前の青いインク壺「MOOMIN VALLEY PARK」モニュメント。',
    '/images/landmarks/welcome-gate-autumn.jpg':
      '秋のウェルカムゲート：紅葉に映えるハードカバーの背表紙とキャラクターシルエットの門。',
    '/images/landmarks/bathing-hut.jpg':
      '水浴び小屋：赤い鱗瓦のとんがり屋根、淡い黄色の八角形木造小屋、湖へ伸びる木製桟橋。',
    '/images/landmarks/emmas-theatre.jpg':
      'エンマの劇場：鮮やかな赤い多角形テント、緑葉が描かれた幕、赤いフラッグと木製ベンチ客席。',
    '/images/landmarks/kokemus.jpg':
      'コケムス：3 階建てのモダンな外観、ツタの絡むバルコニー、屋外テラスとバラを持つムーミン像。',
    '/images/landmarks/moominhouse.jpg':
      'ムーミン屋敷：鮮やかな水色の木壁、白い三角屋根のポーチ、バルコニー、ドーマー窓と赤い円錐屋根。',
    '/images/landmarks/moominhouse-bridge.jpg':
      '屋敷前の木の橋と小川：丸太の手すり橋、川辺の郵便ポスト、奥にそびえるムーミン屋敷の全景。',
    '/images/landmarks/observatory.jpg':
      '天文台：灰色の岩山、淡い緑のドーム塔、岩壁を登る 3 人のシルエット。',
    '/images/landmarks/hemulens-playground.jpg':
      'ヘムレンさんの遊園地：自然木の手すり、3 層ツリーハウス、らせん滑り台とチューブスライダー。',
    '/images/landmarks/lighthouse.jpg':
      '灯台の外観：真っ白な円錐の塔、赤い縁取りの展望バルコニー、石段と湖畔の遊歩道。',
    '/images/landmarks/lighthouse-interior.jpg':
      '灯台の内部：ムーミンママが描いた青いバラと家具の壁画、ロフトへのはしご、縞模様のエプロンとランプ。',
    '/images/landmarks/snufkins-tent.jpg':
      'スナフキンのテント：ウッドデッキ上の深緑の円錐テント、倒木に座るスナフキン像、焚き火と切り株ベンチ。',
    '/images/landmarks/metsa-village.jpg':
      'メッツァビレッジ マーケットホール：焼杉の外壁、「metsä village.」サイン、大階段とパラソル席。',
    '/images/landmarks/little-my-store.jpg':
      'リトルミイの店（Pikku Myy kauppa）：ひまわり色の木造コテージ、赤いオーニング、白い両開き扉と右側のアイアン看板。',
  },

  ko: {
    '/images/landmarks/welcome-gate-summer.jpg':
      '웰컴 게이트 전경: 나란히 선 4개의 대형 동화책 게이트와 오른쪽 앞 파란 잉크병 「MOOMIN VALLEY PARK」 조형물.',
    '/images/landmarks/welcome-gate-autumn.jpg':
      '가을 단풍 속 웰컴 게이트: 붉은 단풍과 어우러진 양장본 책등과 캐릭터 실루엣 아치.',
    '/images/landmarks/bathing-hut.jpg':
      '목욕 오두막: 붉은 비늘 기와 지붕, 연노랑 팔각 나무 오두막과 호수 위 나무 부두.',
    '/images/landmarks/emmas-theatre.jpg':
      '엠마 극장: 선명한 붉은 다각형 천막, 초록 잎 그림 커튼, 붉은 깃발과 나무 벤치 객석.',
    '/images/landmarks/kokemus.jpg':
      '코케무스: 3층 모던 외관, 담쟁이 발코니, 야외 테라스와 장미를 든 무민 동상.',
    '/images/landmarks/moominhouse.jpg':
      '무민 하우스: 하늘색 나무 벽, 흰 삼각 현관, 측면 발코니, 다락창과 붉은 원뿔 지붕.',
    '/images/landmarks/moominhouse-bridge.jpg':
      '집 앞 나무 다리와 시냇물: 원목 난간 아치 다리, 냇가 우체통과 멀리 보이는 무민 하우스.',
    '/images/landmarks/observatory.jpg':
      '천문대: 회색 바위 봉우리, 연녹색 돔 타워와 암벽을 오르는 세 주인공의 실루엣.',
    '/images/landmarks/hemulens-playground.jpg':
      '헤물렌의 놀이터: 자연 원목 난간, 3층 트리하우스, 나선형 미끄럼틀과 원통 슬라이드.',
    '/images/landmarks/lighthouse.jpg':
      '등대 외관: 순백의 원뿔 타워, 붉은 테두리 전망 발코니, 돌계단과 호숫가 산책로.',
    '/images/landmarks/lighthouse-interior.jpg':
      '등대 내부: 무민마마가 그린 푸른 장미와 가구 벽화, 다락 사다리, 줄무늬 앞치마, 페인트통과 램프.',
    '/images/landmarks/snufkins-tent.jpg':
      '스너프킨의 텐트: 나무 데크 위 짙은 초록 원뿔 텐트, 통나무에 앉은 스너프킨 동상, 모닥불과 그루터기 벤치.',
    '/images/landmarks/metsa-village.jpg':
      '메차 빌리지 마켓 홀: 짙은 삼나무 외관, 「metsä village.」 간판, 야외 대형 계단과 파라솔 좌석.',
    '/images/landmarks/little-my-store.jpg':
      '리틀 미이 스토어 (Pikku Myy kauppa): 해바라기 노란 목조 오두막, 진홍색 어닝, 하얀 양여닫이문과 철제 간판.',
  },
};

const OFFICIAL_LINK_LABELS: Record<
  Exclude<Locale, 'zh-TW'>,
  Record<string, string>
> = {
  en: {
    'https://metsa-hanno.com/en/place/33410/': 'Official Site: Welcome Cove Guide',
    'https://metsa-hanno.com/en/place/242/': 'Official Site: Welcome Gate',
    'https://metsa-hanno.com/en/place/337/': 'Official Site: Bathing Hut',
    'https://metsa-hanno.com/en/place/237/': "Official Site: Emma's Theatre Shows",
    'https://metsa-hanno.com/en/place/33412/': 'Official Site: Kokemus Overview',
    'https://metsa-hanno.com/en/place/37105/': 'Official Site: Kokemus 2F Exhibition',
    'https://metsa-hanno.com/en/place/324/': 'Official Site: Moominhouse',
    'https://metsa-hanno.com/en/place/301/':
      "Official Site: Hobgoblin's Zipline Tickets & Hours",
    'https://metsa-hanno.com/en/place/33888/': 'Official Site: Observatory',
    'https://metsa-hanno.com/en/place/278/': "Official Site: Hemulen's Playground",
    'https://metsa-hanno.com/en/place/339/': 'Official Site: Lighthouse',
    'https://metsa-hanno.com/en/place/33890/': "Official Site: Snufkin's Tent",
    'https://metsa-hanno.com/en/place/32874/':
      'Official Site: Market Hall 1F Food & Goods',
    'https://metsa-hanno.com/en/place/32875/':
      'Official Site: Market Hall 2F Nordic Shops',
    'https://metsa-hanno.com/en/place/1838/': 'Official Site: Little My Store',
  },

  es: {
    'https://metsa-hanno.com/en/place/33410/': 'Sitio oficial: Guía de Welcome Cove',
    'https://metsa-hanno.com/en/place/242/': 'Sitio oficial: Puerta de Bienvenida',
    'https://metsa-hanno.com/en/place/337/': 'Sitio oficial: Caseta de Baño',
    'https://metsa-hanno.com/en/place/237/': 'Sitio oficial: Teatro de Emma y horarios',
    'https://metsa-hanno.com/en/place/33412/': 'Sitio oficial: Kokemus',
    'https://metsa-hanno.com/en/place/37105/': 'Sitio oficial: Exposición Kokemus 2F',
    'https://metsa-hanno.com/en/place/324/': 'Sitio oficial: Casa Moomin',
    'https://metsa-hanno.com/en/place/301/':
      'Sitio oficial: Tirolina del Duende (entradas)',
    'https://metsa-hanno.com/en/place/33888/': 'Sitio oficial: Observatorio',
    'https://metsa-hanno.com/en/place/278/': 'Sitio oficial: Parque de Hemulen',
    'https://metsa-hanno.com/en/place/339/': 'Sitio oficial: Faro',
    'https://metsa-hanno.com/en/place/33890/': 'Sitio oficial: Tienda de Snufkin',
    'https://metsa-hanno.com/en/place/32874/':
      'Sitio oficial: Market Hall 1F Gastronomía',
    'https://metsa-hanno.com/en/place/32875/':
      'Sitio oficial: Market Hall 2F Diseño Nórdico',
    'https://metsa-hanno.com/en/place/1838/': 'Sitio oficial: Tienda de la Pequeña My',
  },

  de: {
    'https://metsa-hanno.com/en/place/33410/': 'Offizielle Website: Welcome Cove',
    'https://metsa-hanno.com/en/place/242/': 'Offizielle Website: Welcome Gate',
    'https://metsa-hanno.com/en/place/337/': 'Offizielle Website: Badehaus',
    'https://metsa-hanno.com/en/place/237/': 'Offizielle Website: Emmas Theater Programm',
    'https://metsa-hanno.com/en/place/33412/': 'Offizielle Website: Kokemus Übersicht',
    'https://metsa-hanno.com/en/place/37105/': 'Offizielle Website: Kokemus 2F Ausstellung',
    'https://metsa-hanno.com/en/place/324/': 'Offizielle Website: Muminhaus',
    'https://metsa-hanno.com/en/place/301/':
      'Offizielle Website: Zauberer-Seilrutsche & Tickets',
    'https://metsa-hanno.com/en/place/33888/': 'Offizielle Website: Observatorium',
    'https://metsa-hanno.com/en/place/278/': 'Offizielle Website: Hemuls Spielplatz',
    'https://metsa-hanno.com/en/place/339/': 'Offizielle Website: Leuchtturm',
    'https://metsa-hanno.com/en/place/33890/': 'Offizielle Website: Schnupferichs Zelt',
    'https://metsa-hanno.com/en/place/32874/':
      'Offizielle Website: Market Hall 1F Essen & Shops',
    'https://metsa-hanno.com/en/place/32875/':
      'Offizielle Website: Market Hall 2F Nordische Marken',
    'https://metsa-hanno.com/en/place/1838/': 'Offizielle Website: Kleine Mü Laden',
  },

  ja: {
    'https://metsa-hanno.com/en/place/33410/': '公式サイト：はじまりの入り江エリア',
    'https://metsa-hanno.com/en/place/242/': '公式サイト：ウェルカムゲート',
    'https://metsa-hanno.com/en/place/337/': '公式サイト：水浴び小屋',
    'https://metsa-hanno.com/en/place/237/': '公式サイト：エンマの劇場 ショースケジュール',
    'https://metsa-hanno.com/en/place/33412/': '公式サイト：コケムス 施設案内',
    'https://metsa-hanno.com/en/place/37105/': '公式サイト：コケムス 2F 企画展',
    'https://metsa-hanno.com/en/place/324/': '公式サイト：ムーミン屋敷',
    'https://metsa-hanno.com/en/place/301/': '公式サイト：飛行おにのジップライン 料金・営業',
    'https://metsa-hanno.com/en/place/33888/': '公式サイト：天文台',
    'https://metsa-hanno.com/en/place/278/': '公式サイト：ヘムレンさんの遊園地',
    'https://metsa-hanno.com/en/place/339/': '公式サイト：灯台',
    'https://metsa-hanno.com/en/place/33890/': '公式サイト：スナフキンのテント',
    'https://metsa-hanno.com/en/place/32874/': '公式サイト：マーケットホール 1F グルメ',
    'https://metsa-hanno.com/en/place/32875/': '公式サイト：マーケットホール 2F 北欧雑貨',
    'https://metsa-hanno.com/en/place/1838/': '公式サイト：リトルミイの店',
  },

  ko: {
    'https://metsa-hanno.com/en/place/33410/': '공식 사이트: 웰컴 코브 안내',
    'https://metsa-hanno.com/en/place/242/': '공식 사이트: 웰컴 게이트',
    'https://metsa-hanno.com/en/place/337/': '공식 사이트: 호숫가 목욕 오두막',
    'https://metsa-hanno.com/en/place/237/': '공식 사이트: 엠마 극장 공연 일정',
    'https://metsa-hanno.com/en/place/33412/': '공식 사이트: 코케무스 안내',
    'https://metsa-hanno.com/en/place/37105/': '공식 사이트: 코케무스 2F 특별전',
    'https://metsa-hanno.com/en/place/324/': '공식 사이트: 무민 하우스',
    'https://metsa-hanno.com/en/place/301/': '공식 사이트: 호브고블린 짚라인 요금·운영',
    'https://metsa-hanno.com/en/place/33888/': '공식 사이트: 천문대',
    'https://metsa-hanno.com/en/place/278/': '공식 사이트: 헤물렌의 놀이터',
    'https://metsa-hanno.com/en/place/339/': '공식 사이트: 등대',
    'https://metsa-hanno.com/en/place/33890/': '공식 사이트: 스너프킨의 텐트',
    'https://metsa-hanno.com/en/place/32874/': '공식 사이트: 마켓 홀 1F 푸드 & 굿즈',
    'https://metsa-hanno.com/en/place/32875/': '공식 사이트: 마켓 홀 2F 북유럽 숍',
    'https://metsa-hanno.com/en/place/1838/': '공식 사이트: 리틀 미이 스토어',
  },
};

export function getPhotoCaptionLocalized(
  locale: Locale,
  src: string,
  fallback: string
): string {
  if (locale === 'zh-TW') return fallback;
  return PHOTO_CAPTIONS[locale]?.[src] ?? fallback;
}

export function getOfficialLinkLabelLocalized(
  locale: Locale,
  url: string,
  fallback: string
): string {
  if (locale === 'zh-TW') return fallback;
  return OFFICIAL_LINK_LABELS[locale]?.[url] ?? fallback;
}
