import type { Locale } from '@/lib/i18n/types';
import type { DayPeriodId } from '@/lib/timeOfDay';
import type { SeasonId } from '@/lib/constellations';
import type { WeatherCondition } from '@/lib/weather';
import type { FlowerSpeciesId } from '@/lib/flowers';
import type { GreetCharacterId } from '@/lib/greetSchedule';
import type { Landmark } from '@/lib/coordinates';

export const PERIOD_LABELS: Record<Locale, Record<DayPeriodId, string>> = {
  'zh-TW': {
    sunrise: '日出',
    morning: '上午',
    afternoon: '下午',
    sunset: '日落',
    night: '夜晚',
  },
  en: {
    sunrise: 'Sunrise',
    morning: 'Morning',
    afternoon: 'Afternoon',
    sunset: 'Sunset',
    night: 'Night',
  },
  es: {
    sunrise: 'Amanecer',
    morning: 'Mañana',
    afternoon: 'Tarde',
    sunset: 'Atardecer',
    night: 'Noche',
  },
  de: {
    sunrise: 'Sonnenaufgang',
    morning: 'Morgen',
    afternoon: 'Nachmittag',
    sunset: 'Sonnenuntergang',
    night: 'Nacht',
  },
  ja: {
    sunrise: '日の出',
    morning: '午前',
    afternoon: '午後',
    sunset: '夕暮れ',
    night: '夜',
  },
  ko: {
    sunrise: '일출',
    morning: '오전',
    afternoon: '오후',
    sunset: '일몰',
    night: '밤',
  },
};

export const SEASON_LABELS: Record<
  Locale,
  Record<SeasonId, { name: string; months: string }>
> = {
  'zh-TW': {
    spring: { name: '春季', months: '3-5月' },
    summer: { name: '夏季', months: '6-8月' },
    autumn: { name: '秋季', months: '9-11月' },
    winter: { name: '冬季', months: '12-2月' },
  },
  en: {
    spring: { name: 'Spring', months: 'Mar–May' },
    summer: { name: 'Summer', months: 'Jun–Aug' },
    autumn: { name: 'Autumn', months: 'Sep–Nov' },
    winter: { name: 'Winter', months: 'Dec–Feb' },
  },
  es: {
    spring: { name: 'Primavera', months: 'Mar–May' },
    summer: { name: 'Verano', months: 'Jun–Ago' },
    autumn: { name: 'Otoño', months: 'Sep–Nov' },
    winter: { name: 'Invierno', months: 'Dic–Feb' },
  },
  de: {
    spring: { name: 'Frühling', months: 'Mär–Mai' },
    summer: { name: 'Sommer', months: 'Jun–Aug' },
    autumn: { name: 'Herbst', months: 'Sep–Nov' },
    winter: { name: 'Winter', months: 'Dez–Feb' },
  },
  ja: {
    spring: { name: '春', months: '3〜5月' },
    summer: { name: '夏', months: '6〜8月' },
    autumn: { name: '秋', months: '9〜11月' },
    winter: { name: '冬', months: '12〜2月' },
  },
  ko: {
    spring: { name: '봄', months: '3~5월' },
    summer: { name: '여름', months: '6~8월' },
    autumn: { name: '가을', months: '9~11월' },
    winter: { name: '겨울', months: '12~2월' },
  },
};

export const WEATHER_LABELS: Record<
  Locale,
  Record<WeatherCondition, { label: string; desc: string }>
> = {
  'zh-TW': {
    sunny: { label: '晴天', desc: '預設晴朗繪本天色' },
    cloudy: { label: '陰天', desc: '整體刷上一層灰藍色調' },
    rainy: { label: '雨天', desc: '細密斜雨與湖面漣漪' },
    windy: { label: '有風', desc: '植物隨風陣陣飄逸、水面波動' },
  },
  en: {
    sunny: { label: 'Sunny', desc: 'Clear storybook daylight' },
    cloudy: { label: 'Cloudy', desc: 'Soft overcast blue-grey tint' },
    rainy: { label: 'Rainy', desc: 'Slanted rainfall & lake ripples' },
    windy: { label: 'Windy', desc: 'Swaying flora & breezy lake waves' },
  },
  es: {
    sunny: { label: 'Soleado', desc: 'Cielo despejado de cuento' },
    cloudy: { label: 'Nublado', desc: 'Tono gris azulado suave' },
    rainy: { label: 'Lluvioso', desc: 'Lluvia fina y ondas en el lago' },
    windy: { label: 'Ventoso', desc: 'Flores al viento y olas suaves' },
  },
  de: {
    sunny: { label: 'Sonnig', desc: 'Klares Bilderbuch-Tageslicht' },
    cloudy: { label: 'Bewölkt', desc: 'Sanfter blaugrauer Himmel' },
    rainy: { label: 'Regnerisch', desc: 'Feiner Regen & Seewellen' },
    windy: { label: 'Windig', desc: 'Wiegende Pflanzen & Brise' },
  },
  ja: {
    sunny: { label: '晴れ', desc: '爽やかな絵本の青空' },
    cloudy: { label: 'くもり', desc: 'やわらかな灰青色の曇天' },
    rainy: { label: '雨', desc: 'しとしと降る雨と湖面の波紋' },
    windy: { label: '風', desc: '草木が揺れ、湖面にさざ波が立つ' },
  },
  ko: {
    sunny: { label: '맑음', desc: '화창한 그림책 하늘' },
    cloudy: { label: '흐림', desc: '은은한 회청색 흐린 하늘' },
    rainy: { label: '비', desc: '빗줄기와 호수의 물결' },
    windy: { label: '바람', desc: '바람에 흔들리는 풀꽃과 잔물결' },
  },
};

export const FLOWER_NAMES: Record<Locale, Record<FlowerSpeciesId, string>> = {
  'zh-TW': {
    'yellow-daisy': '奶油黃雛菊',
    'hosta-umbel': '白傘玉簪花',
    'white-daisy': '純白草地雛菊',
    'star-lily': '紅橘星形百合',
    'crown-tulip': '冠狀鬱金香',
    'blue-bell': '北歐藍白鈴蘭',
    'forest-fern': '森間羽葉蕨',
  },
  en: {
    'yellow-daisy': 'Buttercup Daisy',
    'hosta-umbel': 'Nordic White Umbel',
    'white-daisy': 'Meadow White Daisy',
    'star-lily': 'Terracotta Star Lily',
    'crown-tulip': 'Crown-Tipped Tulip',
    'blue-bell': 'Nordic Meadow Bell',
    'forest-fern': 'Storybook Forest Fern',
  },
  es: {
    'yellow-daisy': 'Margarita Dorada',
    'hosta-umbel': 'Umbela Blanca Nórdica',
    'white-daisy': 'Margarita Blanca',
    'star-lily': 'Lirio Estrella Terracota',
    'crown-tulip': 'Tulipán Corona',
    'blue-bell': 'Campanilla Azul',
    'forest-fern': 'Helecho del Bosque',
  },
  de: {
    'yellow-daisy': 'Butterblumen-Gänseblümchen',
    'hosta-umbel': 'Nordische Weiße Dolde',
    'white-daisy': 'Wiesen-Margerite',
    'star-lily': 'Terrakotta-Sternlilie',
    'crown-tulip': 'Kronen-Tulpe',
    'blue-bell': 'Nordische Glockenblume',
    'forest-fern': 'Märchenwald-Farn',
  },
  ja: {
    'yellow-daisy': 'クリームイエローデイジー',
    'hosta-umbel': '白いギボウシ花',
    'white-daisy': '野原の白デイジー',
    'star-lily': '茜色の星ゆり',
    'crown-tulip': '王冠チューリップ',
    'blue-bell': '北欧の青白すずらん',
    'forest-fern': '森の羽シダ',
  },
  ko: {
    'yellow-daisy': '버터컵 데이지',
    'hosta-umbel': '북유럽 흰 옥잠화',
    'white-daisy': '들판 흰 데이지',
    'star-lily': '주홍 별백합',
    'crown-tulip': '왕관 튤립',
    'blue-bell': '북유럽 푸른 방울꽃',
    'forest-fern': '숲속 고사리',
  },
};

export const CONSTELLATION_NAMES: Record<Locale, Record<string, string>> = {
  'zh-TW': {
    moomintroll: '嚕嚕米座',
    snorkmaiden: '可兒座',
    snufkin: '史力奇座',
    moominmamma: '嚕嚕米媽媽座',
    'little-my': '小不點座',
    hattifatteners: '溜溜座',
    moominpappa: '嚕嚕米爸爸座',
    sniff: '史尼夫座',
    fillyjonk: '菲利約克座',
    'the-groke': '莫蘭座',
    stinky: '史丁奇座',
    'moominhouse-star': '嚕嚕米之家座',
  },
  en: {
    moomintroll: 'Moomintroll',
    snorkmaiden: 'Snorkmaiden',
    snufkin: 'Snufkin',
    moominmamma: 'Moominmamma',
    'little-my': 'Little My',
    hattifatteners: 'Hattifatteners',
    moominpappa: 'Moominpappa',
    sniff: 'Sniff',
    fillyjonk: 'Fillyjonk',
    'the-groke': 'The Groke',
    stinky: 'Stinky',
    'moominhouse-star': 'Moominhouse',
  },
  es: {
    moomintroll: 'Moomintroll',
    snorkmaiden: 'Señorita Snork',
    snufkin: 'Snufkin',
    moominmamma: 'Mamá Moomin',
    'little-my': 'Pequeña My',
    hattifatteners: 'Hattifatteners',
    moominpappa: 'Papá Moomin',
    sniff: 'Sniff',
    fillyjonk: 'Fillyjonk',
    'the-groke': 'La Groke',
    stinky: 'Stinky',
    'moominhouse-star': 'Casa Moomin',
  },
  de: {
    moomintroll: 'Mumin',
    snorkmaiden: 'Snorkfräulein',
    snufkin: 'Schnupferich',
    moominmamma: 'Muminmama',
    'little-my': 'Kleine Mü',
    hattifatteners: 'Hatifnatten',
    moominpappa: 'Muminpapa',
    sniff: 'Schnüfferl',
    fillyjonk: 'Filifjonka',
    'the-groke': 'Die Morra',
    stinky: 'Stinky',
    'moominhouse-star': 'Muminhaus',
  },
  ja: {
    moomintroll: 'ムーミン座',
    snorkmaiden: 'スノークのおじょうさん座',
    snufkin: 'スナフキン座',
    moominmamma: 'ムーミンママ座',
    'little-my': 'リトルミイ座',
    hattifatteners: 'ニョロニョロ座',
    moominpappa: 'ムーミンパパ座',
    sniff: 'スニフ座',
    fillyjonk: 'フィリフヨンカ座',
    'the-groke': 'モラン座',
    stinky: 'スティンキー座',
    'moominhouse-star': 'ムーミン屋敷座',
  },
  ko: {
    moomintroll: '무민 자리',
    snorkmaiden: '스노크메이든 자리',
    snufkin: '스너프킨 자리',
    moominmamma: '무민마마 자리',
    'little-my': '리틀 미이 자리',
    hattifatteners: '해티패트너 자리',
    moominpappa: '무민파파 자리',
    sniff: '스니프 자리',
    fillyjonk: '필리용크 자리',
    'the-groke': '그로크 자리',
    stinky: '스팅키 자리',
    'moominhouse-star': '무민 하우스 자리',
  },
};

export const CHARACTER_LOCALIZED: Record<
  Locale,
  Record<GreetCharacterId, { name: string; greeting: string }>
> = {
  'zh-TW': {
    moomintroll: {
      name: '嚕嚕米',
      greeting: '歡迎來到嚕嚕米之家！一起拍張紀念照吧！',
    },
    snorkmaiden: {
      name: '可兒',
      greeting: '今天天氣真好，我們在花園前合照一張吧！',
    },
    moominpappa: {
      name: '嚕嚕米爸爸',
      greeting: '這將是我回憶錄裡最精彩的一張照片！',
    },
    moominmamma: {
      name: '嚕嚕米媽媽',
      greeting: '拍完照記得進來喝杯果醬紅茶喔！',
    },
    hattifatteners: {
      name: '溜溜',
      greeting: '（靜靜地微微發光，搖曳著和你合照…）',
    },
    'little-my': {
      name: '小不點',
      greeting: '喂！快點按下快門啦，我可沒那麼多時間站著不動！',
    },
  },
  en: {
    moomintroll: {
      name: 'Moomintroll',
      greeting: "Welcome to Moominhouse! Let's take a photo together!",
    },
    snorkmaiden: {
      name: 'Snorkmaiden',
      greeting: "What a lovely day! Let's take a picture by the garden!",
    },
    moominpappa: {
      name: 'Moominpappa',
      greeting: 'This will be the finest photograph in my memoirs!',
    },
    moominmamma: {
      name: 'Moominmamma',
      greeting: 'Do come inside for jam and tea after our photo!',
    },
    hattifatteners: {
      name: 'Hattifatteners',
      greeting: '(Quietly swaying with a gentle electric glow…)',
    },
    'little-my': {
      name: 'Little My',
      greeting: "Hey! Snap the photo already, I can't stand still forever!",
    },
  },
  es: {
    moomintroll: {
      name: 'Moomintroll',
      greeting: '¡Bienvenido a la Casa Moomin! ¡Tomémonos una foto juntos!',
    },
    snorkmaiden: {
      name: 'Señorita Snork',
      greeting: '¡Qué lindo día! ¡Hagámonos una foto frente al jardín!',
    },
    moominpappa: {
      name: 'Papá Moomin',
      greeting: '¡Esta será la mejor fotografía de mis memorias!',
    },
    moominmamma: {
      name: 'Mamá Moomin',
      greeting: '¡Después de la foto pasa a tomar té con mermelada!',
    },
    hattifatteners: {
      name: 'Hattifatteners',
      greeting: '(Se mecen en silencio con un suave brillo eléctrico…)',
    },
    'little-my': {
      name: 'Pequeña My',
      greeting: '¡Oye! ¡Dispara ya la cámara, no tengo todo el día!',
    },
  },
  de: {
    moomintroll: {
      name: 'Mumin',
      greeting: 'Willkommen am Muminhaus! Lass uns ein Foto machen!',
    },
    snorkmaiden: {
      name: 'Snorkfräulein',
      greeting: 'Was für ein schöner Tag! Ein Foto vor dem Garten, bitte!',
    },
    moominpappa: {
      name: 'Muminpapa',
      greeting: 'Das wird das großartigste Bild in meinen Memoiren!',
    },
    moominmamma: {
      name: 'Muminmama',
      greeting: 'Komm danach gern auf Tee und Marmelade herein!',
    },
    hattifatteners: {
      name: 'Hatifnatten',
      greeting: '(Wiegen sich lautlos mit einem sanften elektrischen Schimmer…)',
    },
    'little-my': {
      name: 'Kleine Mü',
      greeting: 'He! Drück endlich ab, ich bleibe nicht ewig still stehen!',
    },
  },
  ja: {
    moomintroll: {
      name: 'ムーミン',
      greeting: 'ムーミン屋敷へようこそ！一緒に写真を撮ろうよ！',
    },
    snorkmaiden: {
      name: 'スノークのおじょうさん',
      greeting: 'いいお天気ね！お花畑の前で一緒に撮りましょう！',
    },
    moominpappa: {
      name: 'ムーミンパパ',
      greeting: 'わしの回想録に載せる最高の一枚になるぞ！',
    },
    moominmamma: {
      name: 'ムーミンママ',
      greeting: '写真を撮ったら、ジャムと紅茶を召し上がれね！',
    },
    hattifatteners: {
      name: 'ニョロニョロ',
      greeting: '（静かにほのかに光りながら揺れている…）',
    },
    'little-my': {
      name: 'リトルミイ',
      greeting: 'ほら、早くシャッター押しなさいよ！じっとしてられないわ！',
    },
  },
  ko: {
    moomintroll: {
      name: '무민',
      greeting: '무민 하우스에 어서 와! 같이 기념사진 찍자!',
    },
    snorkmaiden: {
      name: '스노크메이든',
      greeting: '오늘 날씨 정말 좋다! 정원 앞에서 같이 사진 찍자!',
    },
    moominpappa: {
      name: '무민파파',
      greeting: '내 회고록에 실릴 가장 멋진 사진이 되겠군!',
    },
    moominmamma: {
      name: '무민마마',
      greeting: '사진 찍고 나서 잼이랑 홍차 한 잔 하고 가렴!',
    },
    hattifatteners: {
      name: '해티패트너',
      greeting: '(조용히 은은한 빛을 내며 흔들리고 있다…)',
    },
    'little-my': {
      name: '리틀 미이',
      greeting: '야! 빨리 셔터 눌러! 나 오래 가만히 못 서 있다고!',
    },
  },
};

export interface LocalizedLandmarkText {
  name: string;
  subtitle: string;
  area: string;
  shortDesc: string;
  story: string;
  highlight: string;
}

const LANDMARK_TRANSLATIONS: Record<
  Exclude<Locale, 'zh-TW'>,
  Record<string, Omit<LocalizedLandmarkText, 'subtitle'>>
> = {
  en: {
    'park-entrance': {
      name: 'Welcome Cove & Welcome Gate',
      area: 'Welcome Cove',
      shortDesc: 'Blue inkpot monument & four storybook book gates.',
      story:
        'Step past the giant inkpot and paintbrush monument through four hardcover book gates featuring Moomintroll, Snufkin, Moominmamma, and Moominpappa as you enter Moominvalley.',
      highlight: 'Walk through the four storybook arches to begin your journey.',
    },
    'bathing-hut': {
      name: 'Bathing Hut',
      area: 'Moominvalley Area',
      shortDesc: 'Moominpappa’s pastel lakeside wooden pier & hut.',
      story:
        'Built by Moominpappa on the shores of Lake Miyazawa, this timber bathing house sits at the end of a long wooden jetty overlooking shimmering water.',
      highlight: 'Stroll out to the pier for panoramic views across Lake Miyazawa.',
    },
    'emmas-theatre': {
      name: "Emma's Theatre",
      area: 'Moominvalley Area',
      shortDesc: 'Open-air lakeside stage with live Moomin shows.',
      story:
        'Inspired by the floating theatre in Moominsummer Madness, Emma’s Theatre hosts lively musical performances with Moomin and friends under the open sky.',
      highlight: 'Catch the cheerful outdoor theatre stage and festive pennant flags.',
    },
    kokemus: {
      name: 'Kokemus Exhibition Facility',
      area: 'Moominvalley Area',
      shortDesc: 'Three-story interactive gallery & giant Moominvalley diorama.',
      story:
        'Kokemus ("experience" in Finnish) showcases Tove Jansson’s art, an 8-meter Moominvalley miniature diorama, workshops, café, and the world’s largest Moomin shop.',
      highlight: 'Explore Finnish storybook design, exhibitions, and workshops.',
    },
    moominhouse: {
      name: 'Moominhouse',
      area: 'Moominvalley Area',
      shortDesc: 'Iconic three-story sky-blue tower house by the stream.',
      story:
        'Hand-built by Moominpappa, this beloved blue cylindrical home welcomes every guest. Cross the wooden bridge over the flowing stream and check the daily character greet board!',
      highlight: 'Meet characters hourly (09:00–17:00) in front of Moominhouse!',
    },
    'little-my-attraction': {
      name: 'Little My Store',
      area: 'Moominvalley Area',
      shortDesc: 'Sunflower-yellow boutique inspired by Little My sitting on a blooming sunflower.',
      story:
        'A cheerful sunflower-yellow cabin inspired by Little My sitting on a sunflower in Moominvalley. Inside, discover park-exclusive Little My goods, popular plush toys, 365 Days Keychains (¥990), Name Stamps (¥990), and Original Tissue Pouches (¥1,800).',
      highlight: "Look for the crimson 'Pikku Myy kauppa' awning and right-side iron signboard!",
    },
    'hobgoblin-zipline': {
      name: "Hobgoblin's Zipline",
      area: 'Lonely Mountain',
      shortDesc: 'Soar across Lake Miyazawa on an exhilarating 400m zipline.',
      story:
        'Inspired by the Hobgoblin searching for the King’s Ruby, this lakeside adventure lets thrill-seekers glide above the forest and sparkling water.',
      highlight: 'Take in the dramatic lake-crossing cables from the wooden launch deck.',
    },
    observatory: {
      name: 'Observatory',
      area: 'Lonely Mountain',
      shortDesc: 'Hilltop dome observatory from Comet in Moominland.',
      story:
        'Perched atop Lonely Mountain, this domed observatory recalls Moomintroll and Sniff’s quest to learn about the approaching comet.',
      highlight: 'Visit at night to gaze up at the 12 seasonal Moomin constellations!',
    },
    'hemulens-playground': {
      name: "Hemulen's Playground",
      area: 'Lonely Mountain',
      shortDesc: 'Whimsical treehouse, slides & forest play area.',
      story:
        'Inspired by the Hemulen who built a joyful amusement park in the woods, this hillside playground features wooden treehouses, rope bridges, and slides.',
      highlight: 'Climb through the Nordic forest playground nestled among the pines.',
    },
    lighthouse: {
      name: 'Lighthouse',
      area: 'Lonely Mountain',
      shortDesc: 'White seaside-style lighthouse from Moominpappa at Sea.',
      story:
        'Standing tall along the shore, the lighthouse echoes the Moomin family’s island adventure where Moominpappa dreamed of tending the beacon.',
      highlight: 'Peek inside at the spiral staircase and glowing lantern room.',
    },
    'snufkins-tent': {
      name: "Snufkin's Tent",
      area: 'Lonely Mountain',
      shortDesc: 'Snufkin’s quiet green camp by the river and wooden bridge.',
      story:
        'Tucked peacefully near the water’s edge, Snufkin pitches his green canvas tent beside a crackling campfire, fishing rod, and harmonica melodies.',
      highlight: 'Pause by the campfire and listen to the gentle forest breeze.',
    },
    'metsa-village': {
      name: 'Metsä Village Market & Pier',
      area: 'Metsä Village',
      shortDesc: 'Nordic lakeside market halls, cafés & boat pier.',
      story:
        'Experience authentic Scandinavian lifestyle with Nordic design goods, lakeside cafés, open meadows, and peaceful views of Lake Miyazawa.',
      highlight: 'Relax along the timber waterfront promenade before entering the valley.',
    },
    'hattifatteners-island': {
      name: "Hattifatteners' Island",
      area: 'Western Sea',
      shortDesc: '[Storybook Landmark — Not in Real Park] Mysterious sea island glowing with silent Hattifatteners.',
      story:
        'Note: This is a fictional landmark from Tove Jansson\'s Moomin storybook "Finn Family Moomintroll" and does not exist in the real-life Moominvalley Park in Japan. Sail across the Western Sea from the coastal pier to discover this rocky islet where luminous Hattifatteners gather around their barometer.',
      highlight: 'Board the wooden boat at the shore pier (press B) to sail here!',
    },
    'lonely-mountains-groke': {
      name: 'The Lonely Mountains & The Groke',
      area: 'Lonely Mountain',
      shortDesc: 'Misty eastern peaks where the silent Groke wanders.',
      story:
        'Towering along the eastern horizon of Moominvalley, the craggy Lonely Mountains are haunted by the chilly, solitary Groke who simply longs for warmth.',
      highlight: 'Spot the Groke gazing quietly from the rocky eastern foothills.',
    },
  },

  es: {
    'park-entrance': {
      name: 'Bahía de Bienvenida y Puerta de Libros',
      area: 'Welcome Cove',
      shortDesc: 'Tintero gigante y cuatro arcos en forma de libros ilustrados.',
      story:
        'Cruza el monumento del tintero azul y atraviesa cuatro grandes puertas de libros con Moomintroll, Snufkin, Mamá Moomin y Papá Moomin.',
      highlight: 'Pasa por los cuatro arcos de libros para comenzar tu aventura.',
    },
    'bathing-hut': {
      name: 'Caseta de Baño',
      area: 'Valle Moomin',
      shortDesc: 'Muelle de madera y caseta junto al lago Miyazawa.',
      story:
        'Construida por Papá Moomin sobre el agua, esta encantadora caseta de baño ofrece vistas serenas del lago Miyazawa.',
      highlight: 'Camina hasta el final del muelle para contemplar el lago.',
    },
    'emmas-theatre': {
      name: 'Teatro de Emma',
      area: 'Valle Moomin',
      shortDesc: 'Escenario al aire libre con espectáculos de Moomin.',
      story:
        'Inspirado en el teatro flotante de «Una loca noche de San Juan», aquí se presentan musicales y cuentos al aire libre.',
      highlight: 'Disfruta del alegre escenario decorado con banderines.',
    },
    kokemus: {
      name: 'Centro de Exposiciones Kokemus',
      area: 'Valle Moomin',
      shortDesc: 'Galería interactiva de tres plantas y gran diorama del valle.',
      story:
        'Kokemus («experiencia» en finés) exhibe el arte de Tove Jansson, un diorama gigante de 8 metros, talleres y la tienda Moomin más grande del mundo.',
      highlight: 'Explora el diseño nórdico y la maqueta del Valle Moomin.',
    },
    moominhouse: {
      name: 'Casa Moomin',
      area: 'Valle Moomin',
      shortDesc: 'Icónica casa torre azul cielo junto al arroyo.',
      story:
        'Construida por Papá Moomin, esta casa azul de tres pisos siempre tiene las puertas abiertas. ¡Cruza el puente y consulta el tablón de encuentros!',
      highlight: '¡Saluda a los personajes cada hora (09:00–17:00) frente a la casa!',
    },
    'little-my-attraction': {
      name: 'Tienda de la Pequeña My',
      area: 'Valle Moomin',
      shortDesc: 'Cabaña amarilla inspirada en la Pequeña My sentada sobre un girasol.',
      story:
        'Una encantadora tienda amarilla girasol inspirada en la Pequeña My. Aquí encontrarás artículos exclusivos del parque, peluches populares, llaveros 365 Días (¥990), sellos de nombre (¥990) y estuches originales (¥1,800).',
      highlight: '¡Busca el toldo rojo «Pikku Myy kauppa» y el letrero de hierro a la derecha!',
    },
    'hobgoblin-zipline': {
      name: 'Tirolina del Duende',
      area: 'Montaña Solitaria',
      shortDesc: 'Emocionante tirolina de 400 m sobre el lago Miyazawa.',
      story:
        'Inspirada en el Duende que busca el Rubí del Rey, permite volar entre los pinos y sobre las aguas brillantes del lago.',
      highlight: 'Contempla la plataforma de lanzamiento con vista al lago.',
    },
    observatory: {
      name: 'Observatorio',
      area: 'Montaña Solitaria',
      shortDesc: 'Cúpula astronómica en la cima inspirada en «La llegada del cometa».',
      story:
        'Situado en lo alto de la Montaña Solitaria, recuerda el viaje de Moomintroll y Sniff para observar el cometa.',
      highlight: '¡Ven de noche para descubrir las 12 constelaciones Moomin!',
    },
    'hemulens-playground': {
      name: 'Parque de Hemulen',
      area: 'Montaña Solitaria',
      shortDesc: 'Casa del árbol, toboganes y juegos en el bosque.',
      story:
        'Inspirado en el Hemulen que construyó un parque de diversiones en el bosque, lleno de puentes colgantes y toboganes.',
      highlight: 'Explora la casa del árbol escondida entre los pinos.',
    },
    lighthouse: {
      name: 'Faro',
      area: 'Montaña Solitaria',
      shortDesc: 'Faro blanco de «Papá Moomin y el mar».',
      story:
        'Alzado junto a la orilla, evoca la gran aventura isleña de la familia Moomin cuidando la luz del faro.',
      highlight: 'Asómate a la escalera de caracol y la linterna luminosa.',
    },
    'snufkins-tent': {
      name: 'Tienda de Snufkin',
      area: 'Montaña Solitaria',
      shortDesc: 'Campamento verde de Snufkin junto al río y el puente.',
      story:
        'En un rincón tranquilo junto al agua, Snufkin descansa junto a su fogata, caña de pescar y melodías de armónica.',
      highlight: 'Detente junto a la fogata y disfruta la brisa del bosque.',
    },
    'metsa-village': {
      name: 'Mercado y Muelle de Metsä Village',
      area: 'Metsä Village',
      shortDesc: 'Mercado nórdico, cafeterías y paseo junto al lago.',
      story:
        'Vive el estilo de vida escandinavo entre tiendas de diseño nórdico, cafés frente al lago y praderas abiertas.',
      highlight: 'Pasea por el muelle de madera con vistas al lago Miyazawa.',
    },
    'hattifatteners-island': {
      name: 'Isla de los Hattifatteners',
      area: 'Mar del Oeste',
      shortDesc: '[Lugar del libro — No existe en el parque real] Isla misteriosa donde brillan los silenciosos Hattifatteners.',
      story:
        'Nota: Este es un lugar clásico de los libros originales de Tove Jansson y no existe físicamente en el Moominvalley Park real de Japón. Navega en barco de madera desde el muelle costero hasta esta isla rocosa donde se reúnen los luminosos Hattifatteners.',
      highlight: '¡Sube al barco en el muelle (tecla B) para navegar hasta aquí!',
    },
    'lonely-mountains-groke': {
      name: 'Montañas Solitarias y La Groke',
      area: 'Montaña Solitaria',
      shortDesc: 'Cumbres orientales brumosas donde vaga La Groke.',
      story:
        'En el borde oriental del valle se alzan las escarpadas Montañas Solitarias, hogar de la fría y solitaria Groke.',
      highlight: 'Observa a La Groke contemplando en silencio desde las rocas.',
    },
  },

  de: {
    'park-entrance': {
      name: 'Willkommensbucht & Buch-Tore',
      area: 'Welcome Cove',
      shortDesc: 'Blaues Tintenfass-Monument & vier Bilderbuch-Tore.',
      story:
        'Spaziere vorbei am riesigen Tintenfass durch vier große Buch-Tore mit Mumin, Schnupferich, Muminmama und Muminpapa hinein ins Mumintal.',
      highlight: 'Durchschreite die vier Bilderbuch-Bögen zum Start deiner Reise.',
    },
    'bathing-hut': {
      name: 'Badehaus am See',
      area: 'Mumintal',
      shortDesc: 'Muminpapas hölzernes Badehaus auf dem Steg.',
      story:
        'Von Muminpapa am Ufer des Miyazawa-Sees erbaut, thront dieses pastellfarbene Badehaus am Ende eines langen Holzstegs.',
      highlight: 'Spaziere bis zum Stegende für einen weiten Blick über den See.',
    },
    'emmas-theatre': {
      name: 'Emmas Theater',
      area: 'Mumintal',
      shortDesc: 'Freilichtbühne am See mit Mumin-Aufführungen.',
      story:
        'Inspiriert vom schwimmenden Theater aus «Sturm im Mumintal» finden hier fröhliche Shows unter freiem Himmel statt.',
      highlight: 'Entdecke die liebevoll geschmückte Open-Air-Bühne.',
    },
    kokemus: {
      name: 'Kokemus Ausstellungsgebäude',
      area: 'Mumintal',
      shortDesc: 'Dreistöckige Erlebnisgalerie & riesiges Mumintal-Diorama.',
      story:
        'Kokemus (finnisch für „Erlebnis“) zeigt Tove Janssons Kunst, ein 8 Meter großes Mumintal-Modell, Workshops und den größten Mumin-Shop.',
      highlight: 'Entdecke nordisches Design und das riesige Mumintal-Diorama.',
    },
    moominhouse: {
      name: 'Muminhaus',
      area: 'Mumintal',
      shortDesc: 'Berühmtes himmelblaues Turmhaus am Bach.',
      story:
        'Von Muminpapa erbaut, heißt das runde blaue Haus jeden Gast willkommen. Überquere die Holzbrücke und sieh dir den täglichen Treffplan an!',
      highlight: 'Triff die Figuren stündlich (09:00–17:00) vor dem Muminhaus!',
    },
    'little-my-attraction': {
      name: 'Kleine Mü Laden',
      area: 'Mumintal',
      shortDesc: 'Sonnenblumengelbes Holzhaus inspiriert von der Kleinen Mü auf einer Sonnenblume.',
      story:
        'Ein fröhlicher gelber Laden mit parkexklusiven Kleine-Mü-Artikeln, beliebten Plüschfiguren, 365-Tage-Schlüsselanhängern (¥990), Namensstempeln (¥990) und Original-Taschentuchtaschen (¥1.800).',
      highlight: 'Halte Ausschau nach der roten Markise „Pikku Myy kauppa“ und dem Eisenschild rechts!',
    },
    'hobgoblin-zipline': {
      name: 'Zauberer-Seilrutsche',
      area: 'Einsame Berge',
      shortDesc: '400 Meter lange Seilrutsche über den Miyazawa-See.',
      story:
        'Inspiriert vom Zauberer auf der Suche nach dem Königsrubin schwebt man hier über Kiefern und glitzerndes Wasser.',
      highlight: 'Genieße den Blick von der hölzernen Startplattform über den See.',
    },
    observatory: {
      name: 'Observatorium',
      area: 'Einsame Berge',
      shortDesc: 'Kuppel-Sternwarte aus «Komet im Mumintal».',
      story:
        'Hoch oben auf den Einsamen Bergen erinnert diese Sternwarte an Mumins und Schnüfferls Reise zum Kometen.',
      highlight: 'Komm nachts vorbei und entdecke alle 12 Mumin-Sternbilder!',
    },
    'hemulens-playground': {
      name: 'Hemuls Spielplatz',
      area: 'Einsame Berge',
      shortDesc: 'Baumhaus, Rutschen & Waldspielplatz.',
      story:
        'Inspiriert vom Hemul, der einen fröhlichen Freizeitpark im Wald baute, warten hier Baumhäuser, Hängebrücken und Rutschen.',
      highlight: 'Erkunde den nordischen Waldspielplatz zwischen den Kiefern.',
    },
    lighthouse: {
      name: 'Leuchtturm',
      area: 'Einsame Berge',
      shortDesc: 'Weißer Leuchtturm aus «Mumins wundersame Inselabenteuer».',
      story:
        'Stolz am Ufer gelegen, erinnert der Leuchtturm an Muminpapas Traum, als Leuchtturmwärter zu leben.',
      highlight: 'Wirf einen Blick auf die Wendeltreppe und das Leuchtfeuer.',
    },
    'snufkins-tent': {
      name: 'Schnupferichs Zelt',
      area: 'Einsame Berge',
      shortDesc: 'Grünes Zelt am Fluss neben der Holzbrücke.',
      story:
        'Friedlich am Ufer schlägt Schnupferich sein grünes Zelt auf – mit Lagerfeuer, Angelrute und Mundharmonika.',
      highlight: 'Verweile am Lagerfeuer und lausche der Waldbrise.',
    },
    'metsa-village': {
      name: 'Metsä Village Markt & Steg',
      area: 'Metsä Village',
      shortDesc: 'Nordische Markthallen, Cafés & See-Promenade.',
      story:
        'Erlebe skandinavisches Lebensgefühl mit Design-Shops, gemütlichen Cafés und freiem Blick auf den Miyazawa-See.',
      highlight: 'Entspanne am hölzernen Ufersteg vor dem Eingang ins Tal.',
    },
    'hattifatteners-island': {
      name: 'Insel der Hatifnatten',
      area: 'Westliches Meer',
      shortDesc: '[Bilderbuch-Schauplatz — Nicht im realen Park] Geheimnisvolle Insel der lautlos leuchtenden Hatifnatten.',
      story:
        'Hinweis: Dieser Ort stammt aus Tove Janssons originalen Mumin-Büchern und existiert nicht im realen Moominvalley Park in Japan. Segle vom Küstensteg über das Westliche Meer zu dieser felsigen Insel, auf der sich die Hatifnatten um ihr Barometer versammeln.',
      highlight: 'Steige am Steg ins Holzboot (Taste B), um überzusetzen!',
    },
    'lonely-mountains-groke': {
      name: 'Die Einsamen Berge & Die Morra',
      area: 'Einsame Berge',
      shortDesc: 'Neblige Ostgipfel, durch die die stille Morra streift.',
      story:
        'Am östlichen Horizont ragen die schroffen Einsamen Berge empor, wo die kühle, einsame Morra nach Wärme sucht.',
      highlight: 'Entdecke die Morra zwischen den Felsen im Osten.',
    },
  },

  ja: {
    'park-entrance': {
      name: 'はじまりの入り江・ウェルカムゲート',
      area: 'はじまりの入り江',
      shortDesc: '青いインク壺のモニュメントと 4 冊の本型ゲート。',
      story:
        '巨大なインク壺と絵筆のモニュメントを抜け、ムーミンやスナフキンたちが描かれた 4 つの本型ゲートを通って物語の世界へ。',
      highlight: '4 つの絵本ゲートをくぐって冒険をスタートしよう。',
    },
    'bathing-hut': {
      name: '水浴び小屋',
      area: 'ムーミン谷エリア',
      shortDesc: 'ムーミンパパが建てた湖畔の木製桟橋と小屋。',
      story:
        '宮沢湖のほとりに伸びる桟橋の先に建つ水浴び小屋。穏やかな湖面と北欧の森を一望できる癒しのスポットです。',
      highlight: '桟橋の先端まで歩いて宮沢湖のパノラマを楽しもう。',
    },
    'emmas-theatre': {
      name: 'エンマの劇場',
      area: 'ムーミン谷エリア',
      shortDesc: 'ムーミンたちのライブショーが開かれる野外劇場。',
      story:
        '『ムーミン谷の夏まつり』の浮かぶ劇場をモチーフにした開放的なステージで、楽しい歌と物語が繰り広げられます。',
      highlight: 'ガーランドが彩る湖畔のオープンステージを見学しよう。',
    },
    kokemus: {
      name: 'コケムス 展示施設',
      area: 'ムーミン谷エリア',
      shortDesc: '3 階建ての体験展示館と巨大ムーミン谷ジオラマ。',
      story:
        'フィンランド語で「体験」を意味するコケムス。トーベ・ヤンソンの世界観や 8m の巨大ジオラマ、カフェ、世界最大級のショップが揃います。',
      highlight: '北欧デザインとムーミン谷の精密なジオラマを体感しよう。',
    },
    moominhouse: {
      name: 'ムーミン屋敷',
      area: 'ムーミン谷エリア',
      shortDesc: '小川のほとりに建つ象徴的な水色の 3 階建て屋敷。',
      story:
        'ムーミンパパが建てた温かな我が家。木の橋を渡って屋敷前の掲示板をチェックすると、本日のグリーティング予定が見られます！',
      highlight: '09:00〜17:00 の毎正時にキャラクターと記念撮影しよう！',
    },
    'little-my-attraction': {
      name: 'リトルミイの店',
      area: 'ムーミン谷エリア',
      shortDesc: 'ひまわりの上にちょこんと座るリトルミイをイメージした黄色いショップ。',
      story:
        'ムーミン谷に咲くひまわりの上に座るリトルミイをモチーフにしたショップ。人気のぬいぐるみや365日キーホルダー（¥990）、ネームスタンプ（¥990）、オリジナルティッシュポーチ（¥1,800）など、ここでしか手に入らない限定グッズが揃います。',
      highlight: '赤い「Pikku Myy kauppa」オーニングと右側のアイアン看板が目印！',
    },
    'hobgoblin-zipline': {
      name: '飛行おにのジップラインアドベンチャー',
      area: 'おさびし山エリア',
      shortDesc: '宮沢湖の上空を滑空する爽快な 400m ジップライン。',
      story:
        'ルビーの王様を探す飛行おにのように、森と湖の上を一気に駆け抜けるスリル満点のアトラクションです。',
      highlight: '湖を見渡す木製スタートデッキからの絶景を楽しもう。',
    },
    observatory: {
      name: '天文台',
      area: 'おさびし山エリア',
      shortDesc: '『ムーミン谷の彗星』に登場する山頂のドーム天文台。',
      story:
        'おさびし山の頂に建つ天文台。ムーミンとスニフが彗星の謎を求めて訪れた物語の舞台です。',
      highlight: '夜に訪れて 12 種類の四季のムーミン星座を探してみよう！',
    },
    'hemulens-playground': {
      name: 'ヘムレンさんの遊園地',
      area: 'おさびし山エリア',
      shortDesc: 'ツリーハウスや滑り台がある森の遊び場。',
      story:
        '静かな森に楽しい遊園地を作ったヘムレンさんの物語から生まれた、子どもも大人もワクワクする木製アスレチックです。',
      highlight: '松林に囲まれたツリーハウスと吊り橋を散策しよう。',
    },
    lighthouse: {
      name: '灯台',
      area: 'おさびし山エリア',
      shortDesc: '『ムーミンパパ海へいく』の白い灯台。',
      story:
        '海辺の冒険を思わせる白い灯台。ムーミン一家が暮らした孤島の灯台の雰囲気をそのまま再現しています。',
      highlight: '内部のらせん階段と灯火室のディテールを覗いてみよう。',
    },
    'snufkins-tent': {
      name: 'スナフキンのテント',
      area: 'おさびし山エリア',
      shortDesc: '川辺と木の橋のそばに佇むスナフキンの緑のテント。',
      story:
        '焚き火と釣り竿、ハーモニカの音色が似合う静かなキャンプ地。自由を愛する旅人スナフキンの暮らしを感じられます。',
      highlight: '焚き火のそばで森を吹き抜ける風に耳を傾けよう。',
    },
    'metsa-village': {
      name: 'メッツァビレッジ マーケット＆桟橋',
      area: 'メッツァビレッジ',
      shortDesc: '北欧雑貨マーケット、カフェ、湖畔のウッドデッキ。',
      story:
        '北欧のライフスタイルを体感できる湖畔の複合エリア。マーケットホールやカフェでゆったりとした時間を過ごせます。',
      highlight: '湖沿いのプロムナードで北欧の風を感じよう。',
    },
    'hattifatteners-island': {
      name: 'ニョロニョロの島',
      area: '西の海',
      shortDesc: '【原作絵本スポット・実際のパークには存在しません】静かに発光するニョロニョロたちが集う神秘の孤島。',
      story:
        '※こちらはトーベ・ヤンソンの原作小説・絵本『たのしいムーミン一家』に登場する架空のスポットであり、実際のムーミンバレーパーク（飯能）には存在しません。海岸の桟橋から木舟に乗って西の海を渡ると、気圧計のまわりにニョロニョロが集う岩の島へ上陸できます。',
      highlight: '海岸の桟橋で B キーを押して木舟で島へ渡ろう！',
    },
    'lonely-mountains-groke': {
      name: 'おさびし山脈・モランの境界',
      area: 'おさびし山エリア',
      shortDesc: '東の彼方にそびえる険しい山脈と静かなモラン。',
      story:
        'ムーミン谷の東を守るおさびし山脈のふもとに、温もりを求めて佇む冷たくてどこか切ないモランの姿が見えます。',
      highlight: '東の岩山に佇むモランをそっと見つけてみよう。',
    },
  },

  ko: {
    'park-entrance': {
      name: '웰컴 코브 & 북 웰컴 게이트',
      area: '웰컴 코브',
      shortDesc: '파란 잉크병 조형물과 4개의 동화책 아치 게이트.',
      story:
        '거대한 잉크병과 붓 조형물을 지나 무민, 스너프킨, 무민마마, 무민파파가 그려진 4개의 동화책 문을 통과해 무민 골짜기로 입장하세요.',
      highlight: '4개의 동화책 아치를 지나 여행을 시작해 보세요.',
    },
    'bathing-hut': {
      name: '호숫가 목욕 오두막',
      area: '무민 골짜기',
      shortDesc: '무민파파가 지은 미야자와 호수의 나무 부두와 오두막.',
      story:
        '미야자와 호수 위로 뻗은 나무 부두 끝에 자리한 아담한 목욕 오두막에서 잔잔한 호수 풍경을 감상할 수 있습니다.',
      highlight: '나무 부두 끝까지 걸어가 탁 트인 호수를 바라보세요.',
    },
    'emmas-theatre': {
      name: '엠마 극장',
      area: '무민 골짜기',
      shortDesc: '무민 친구들의 공연이 열리는 야외 극장.',
      story:
        '『무민 골짜기의 여름 축제』 속 수상 극장에서 영감을 받은 야외 무대로, 즐거운 음악 공연이 펼쳐집니다.',
      highlight: '알록달록 가랜드가 걸린 호숫가 야외 무대를 구경하세요.',
    },
    kokemus: {
      name: '코케무스 전시관',
      area: '무민 골짜기',
      shortDesc: '3층 규모의 체험형 전시관과 거대한 무민 골짜기 디오라마.',
      story:
        '핀란드어로 "경험"을 뜻하는 코케무스에는 토베 얀손의 작품, 8m 크기의 무민 골짜기 미니어처, 카페와 대형 무민 숍이 있습니다.',
      highlight: '북유럽 감성의 전시와 거대한 무민 골짜기 모형을 만나보세요.',
    },
    moominhouse: {
      name: '무민 하우스',
      area: '무민 골짜기',
      shortDesc: '시냇가 옆에 우뚝 선 상징적인 하늘색 3층 집.',
      story:
        '무민파파가 직접 지은 둥근 파란 집은 언제나 손님을 환영합니다. 나무 다리를 건너 오늘의 캐릭터 그리팅 시간표를 확인하세요!',
      highlight: '09:00~17:00 매 정시, 무민 하우스 앞에서 캐릭터와 사진을 찍으세요!',
    },
    'little-my-attraction': {
      name: '리틀 미이 스토어',
      area: '무민 골짜기',
      shortDesc: '무민 골짜기 해바라기 위에 앉은 리틀 미이를 모티브로 한 노란 목조 숍.',
      story:
        '해바라기 위에 앉은 리틀 미이에서 영감을 받은 전용 굿즈 스토어입니다. 인기 봉제 인형을 비롯해 365일 키링(¥990), 네임 스탬프(¥990), 오리지널 티슈 파우치(¥1,800) 등 파크 한정 리틀 미이 굿즈를 만나볼 수 있습니다.',
      highlight: '붉은 「Pikku Myy kauppa」 어닝과 오른쪽 철제 간판을 찾아보세요!',
    },
    'hobgoblin-zipline': {
      name: '호브고블린 짚라인',
      area: '외로운 산',
      shortDesc: '미야자와 호수 위를 가로지르는 짜릿한 400m 짚라인.',
      story:
        '왕의 루비를 찾아 하늘을 나는 호브고블린처럼 숲과 호수 위를 시원하게 활강하는 액티비티입니다.',
      highlight: '호수를 내려다보는 목조 출발 데크의 절경을 감상하세요.',
    },
    observatory: {
      name: '천문대',
      area: '외로운 산',
      shortDesc: '『무민 골짜기의 혜성』 속 산꼭대기 돔 천문대.',
      story:
        '외로운 산 정상에 자리한 천문대는 혜성의 비밀을 찾아 떠난 무민과 스니프의 모험을 떠올리게 합니다.',
      highlight: '밤에 방문해 밤하늘의 12개 사계절 무민 별자리를 찾아보세요!',
    },
    'hemulens-playground': {
      name: '헤물렌의 놀이터',
      area: '외로운 산',
      shortDesc: '트리하우스와 미끄럼틀이 있는 숲속 놀이터.',
      story:
        '조용한 숲에 즐거운 놀이공원을 만든 헤물렌의 이야기에서 탄생한 나무 트리하우스와 출렁다리 놀이터입니다.',
      highlight: '소나무 숲속에 숨어 있는 아기자기한 트리하우스를 탐험하세요.',
    },
    lighthouse: {
      name: '등대',
      area: '외로운 산',
      shortDesc: '『무민파파와 바다』 속 하얀 해변 등대.',
      story:
        '무민 가족이 섬으로 떠나 등대지기를 꿈꾸던 모험 이야기를 그대로 담아낸 하얀 등대입니다.',
      highlight: '등대 안쪽의 나선형 계단과 환한 등불을 살펴보세요.',
    },
    'snufkins-tent': {
      name: '스너프킨의 텐트',
      area: '외로운 산',
      shortDesc: '강가와 나무 다리 옆에 자리한 스너프킨의 초록 텐트.',
      story:
        '모닥불과 낚싯대, 하모니카 선율이 어우러진 자유로운 방랑자 스너프킨의 평화로운 캠프입니다.',
      highlight: '모닥불 옆에서 숲속 산들바람을 느끼며 쉬어가세요.',
    },
    'metsa-village': {
      name: '메차 빌리지 마켓 & 부두',
      area: '메차 빌리지',
      shortDesc: '북유럽 라이프스타일 마켓, 카페, 호숫가 산책로.',
      story:
        '북유럽 디자인 소품과 호숫가 카페, 탁 트인 잔디밭에서 여유로운 북유럽의 일상을 즐길 수 있습니다.',
      highlight: '호수를 따라 이어진 나무 산책로에서 여유를 만끽하세요.',
    },
    'hattifatteners-island': {
      name: '해티패트너의 섬',
      area: '서쪽 바다',
      shortDesc: '[원작 동화 명소 · 실제 파크에는 없음] 은은히 빛나는 해티패트너들이 모이는 신비로운 섬.',
      story:
        '※ 이 장소는 토베 얀손의 원작 동화에 등장하는 가상의 명소로, 실제 일본 무민밸리 파크에는 존재하지 않습니다. 해안 선착장에서 나무배를 타고 서쪽 바다를 건너면 기압계 주변에 모인 해티패트너들의 바위섬에 상륙할 수 있습니다.',
      highlight: '해안 선착장에서 B 키를 눌러 나무배를 타고 섬으로 가 보세요!',
    },
    'lonely-mountains-groke': {
      name: '외로운 산맥 & 그로크의 경계',
      area: '외로운 산',
      shortDesc: '동쪽 능선 너머 조용히 서 있는 그로크.',
      story:
        '무민 골짜기 동쪽을 감싸는 험준한 산맥 기슭에서 온기를 그리워하는 차갑고 외로운 그로크를 만날 수 있습니다.',
      highlight: '동쪽 바위 언덕에서 조용히 바라보는 그로크를 찾아보세요.',
    },
  },
};

export function getLocalizedLandmark(
  locale: Locale,
  landmark: Landmark
): LocalizedLandmarkText {
  if (locale === 'zh-TW') {
    return {
      name: landmark.nameZh,
      subtitle: landmark.nameEn,
      area: landmark.area,
      shortDesc: landmark.shortDesc,
      story: landmark.story,
      highlight: landmark.highlight,
    };
  }
  const translated = LANDMARK_TRANSLATIONS[locale]?.[landmark.id];
  if (!translated) {
    return {
      name: landmark.nameEn,
      subtitle: landmark.nameZh,
      area: landmark.area,
      shortDesc: landmark.shortDesc,
      story: landmark.story,
      highlight: landmark.highlight,
    };
  }
  return {
    ...translated,
    subtitle: locale === 'en' ? landmark.nameZh : landmark.nameEn,
  };
}
