import type { Locale } from '@/lib/i18n/types';

export type ParkEventId =
  | 'umbrella-sky'
  | 'harvest-festival'
  | 'christmas'
  | 'winter-wonderland'
  | 'none';

export interface ParkEventMeta {
  id: Exclude<ParkEventId, 'none'>;
  color: string;
  officialUrl: string;
  periodLabel: Record<Locale, string>;
  title: Record<Locale, string>;
  shortLabel: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const PARK_EVENTS: Record<Exclude<ParkEventId, 'none'>, ParkEventMeta> = {
  'umbrella-sky': {
    id: 'umbrella-sky',
    color: '#e089b4',
    officialUrl: 'https://metsa-hanno.com/en/lp/umbrella2026/',
    periodLabel: {
      'zh-TW': '4 月中旬 ～ 9 月上旬',
      en: 'Mid-Apr – Early Sep',
      es: 'Med. abr – Prin. sep',
      de: 'Mitte Apr – Anf. Sep',
      ja: '4月中旬 ～ 9月上旬',
      ko: '4월 중순 ~ 9월 초',
    },
    title: {
      'zh-TW': '嚕嚕米谷與雨傘天空（Umbrella Sky）',
      en: 'Moominvalley and Umbrella Sky',
      es: 'Cielo de Paraguas en el Valle Moomin',
      de: 'Mumintal & Regenschirmhimmel',
      ja: 'ムーミン谷とアンブレラ',
      ko: '무민 밸리와 우산 하늘',
    },
    shortLabel: {
      'zh-TW': '雨傘天空',
      en: 'Umbrella Sky',
      es: 'Paraguas',
      de: 'Schirme',
      ja: 'アンブレラ',
      ko: '우산 하늘',
    },
    description: {
      'zh-TW':
        '入口林中通道高掛近百把粉彩半透明雨傘，陽光穿透灑落繽紛光影，步道兩側點綴繡球花海，夜晚更有夢幻漸層點燈！',
      en: 'Nearly a hundred pastel translucent umbrellas float above the forest promenade, casting colorful shadows over hydrangea beds and glowing with gradient lights at dusk.',
      es: 'Casi cien paraguas translúcidos pastel flotan sobre el paseo del bosque, proyectando sombras de colores sobre hortensias y brillando al anochecer.',
      de: 'Fast hundert pastellfarbene Regenschirme schweben über dem Waldweg, werfen bunte Schatten auf Hortensien und leuchten abends in sanften Farbverläufen.',
      ja: '入口の並木道に色とりどりのパステル傘が浮かび、木漏れ日とカラフルな影、足元の紫陽花、夜のライトアップが幻想的な空間を彩ります。',
      ko: '입구 숲길 위로 파스텔 톤 반투명 우산들이 펼쳐져 수국 화단 위로 다채로운 빛그림자를 드리우고 밤에는 환상적인 조명이 켜집니다.',
    },
  },
  'harvest-festival': {
    id: 'harvest-festival',
    color: '#d94d38',
    officialUrl: 'https://metsa-hanno.com/en/events/39857/',
    periodLabel: {
      'zh-TW': '9 月中旬 ～ 10 月底',
      en: 'Mid-Sep – Late Oct',
      es: 'Med. sep – Fin. oct',
      de: 'Mitte Sep – Ende Okt',
      ja: '9月中旬 ～ 10月末',
      ko: '9월 중순 ~ 10월 말',
    },
    title: {
      'zh-TW': '嚕嚕米谷豐收祭・蘋果氣球天空＆波波草花海',
      en: 'Moominvalley Harvest: Apple Balloon Sky & Kochia',
      es: 'Festival de la Cosecha: Globos Manzana y Kochia',
      de: 'Mumintal-Erntefest: Apfelballons & Kochia',
      ja: 'ムーミンバレーパークのハーベスト',
      ko: '무민 밸리 수확제 · 사과 풍선 하늘 & 댑싸리',
    },
    shortLabel: {
      'zh-TW': '豐收祭',
      en: 'Harvest',
      es: 'Cosecha',
      de: 'Erntefest',
      ja: 'ハーベスト',
      ko: '수확제',
    },
    description: {
      'zh-TW':
        '入口林道懸掛滿滿紅、綠、金黃蘋果造型氣球，步道兩側鋪滿圓滾滾的秋色波波草花海與溫馨南瓜果實，洋溢濃濃北歐秋日豐收氛圍。',
      en: 'Glossy red, green, and golden apple balloons float above the autumn promenade, lined with fluffy rounded kochia bushes and festive harvest pumpkins.',
      es: 'Globos de manzana rojos, verdes y dorados flotan sobre el paseo otoñal rodeado de mullidos arbustos de kochia y calabazas de cosecha.',
      de: 'Glänzende rote, grüne und goldene Apfelballons schweben über dem Herbstweg, gesäumt von runden Kochia-Büschen und Erntekürbissen.',
      ja: '並木道の頭上にりんごモチーフのバルーンが彩られ、足元には丸々としたコキアとかぼちゃ・秋の果実が広がる温かな収穫祭です。',
      ko: '숲길 하늘 가득 빨강·초록·황금빛 사과 풍선이 떠 있고, 양옆으로 동글동글한 가을 댑싸리와 호박 장식이 펼쳐지는 수확 축제입니다.',
    },
  },
  christmas: {
    id: 'christmas',
    color: '#c93c3c',
    officialUrl: 'https://metsa-hanno.com/en/events/archive/',
    periodLabel: {
      'zh-TW': '11 月 1 日 ～ 12 月 25 日',
      en: 'Nov 1 – Dec 25',
      es: '1 nov – 25 dic',
      de: '1. Nov – 25. Dez',
      ja: '11月1日 ～ 12月25日',
      ko: '11월 1일 ~ 12월 25일',
    },
    title: {
      'zh-TW': '嚕嚕米谷白雪聖誕季（Moominvalley Christmas）',
      en: 'Moominvalley Christmas',
      es: 'Navidad en el Valle Moomin',
      de: 'Mumintal Weihnachten',
      ja: 'ムーミン谷のクリスマス',
      ko: '무민 밸리 크리스마스',
    },
    shortLabel: {
      'zh-TW': '聖誕季',
      en: 'Christmas',
      es: 'Navidad',
      de: 'Weihnachten',
      ja: 'クリスマス',
      ko: '크리스마스',
    },
    description: {
      'zh-TW':
        '迎接不知聖誕節為何物的嚕嚕米一家！入口林道垂掛暖金星光燈串與紅金聖誕吊飾，步道兩側佇立覆雪迷你聖誕樹。',
      en: 'Spend a magical white Christmas with the Moomin family! Warm golden fairy lights, crimson ornaments, and snow-dusted Christmas trees line the entrance promenade.',
      es: 'Vive una Navidad mágica con la familia Moomin bajo guirnaldas doradas, adornos rojos y abetos nevados.',
      de: 'Feiere weiße Weihnachten mit den Mumins unter warmen Lichterketten, roten Kugeln und verschneiten Tannen.',
      ja: 'クリスマスを知らないムーミン一家と過ごす特別な冬。温かな光のイルミネーションとオーナメントが並木道を彩ります。',
      ko: '크리스마스를 모르는 무민 가족과 함께하는 마법 같은 겨울! 따뜻한 금빛 조명과 크리스마스 트리가 입구 숲길을 밝힙니다.',
    },
  },
  'winter-wonderland': {
    id: 'winter-wonderland',
    color: '#6bb4e8',
    officialUrl: 'https://metsa-hanno.com/en/events/48782/',
    periodLabel: {
      'zh-TW': '12 月 26 日 ～ 2 月底',
      en: 'Dec 26 – End of Feb',
      es: '26 dic – Fin de feb',
      de: '26. Dez – Ende Feb',
      ja: '12月26日 ～ 2月末',
      ko: '12월 26일 ~ 2월 말',
    },
    title: {
      'zh-TW': 'WINTER WONDERLAND in MOOMIN VALLEY PARK',
      en: 'WINTER WONDERLAND in MOOMIN VALLEY PARK',
      es: 'WINTER WONDERLAND en MOOMIN VALLEY PARK',
      de: 'WINTER WONDERLAND im MOOMIN VALLEY PARK',
      ja: 'WINTER WONDERLAND in MOOMIN VALLEY PARK',
      ko: 'WINTER WONDERLAND in MOOMIN VALLEY PARK',
    },
    shortLabel: {
      'zh-TW': '冬日仙境',
      en: 'Winter',
      es: 'Invierno',
      de: 'Winter',
      ja: 'ウィンター',
      ko: '윈터 원더랜드',
    },
    description: {
      'zh-TW':
        '以《嚕嚕米谷的冬天》為主題！入口林道閃耀冰晶雪光燈海，迎賓海灣登場 4 公尺高「雪馬」雕像，入夜後更能仰望在嚕嚕米谷夜空舞動的極光！',
      en: 'Inspired by "Moominland Midwinter": icy crystal light garlands arch over the forest path, a 4-meter Snow Horse greets visitors at Welcome Cove, and the aurora borealis dances across the night sky!',
      es: 'Inspirado en «La familia Moomin en invierno»: luces de cristal helado sobre el camino, el Caballo de Nieve en Welcome Cove y auroras boreales por la noche.',
      de: 'Inspiriert von „Winter im Mumintal“: Eiskristall-Lichter über dem Waldweg, das 4 Meter große Schneepferd am Eingang und Polarlichter am Nachthimmel!',
      ja: '『ムーミン谷の冬』をテーマに、氷晶イルミネーションの並木道、はじまりの入り江の「雪の馬」、そして夜空に輝くオーロラを楽しめます！',
      ko: '『무민 골짜기의 겨울』을 테마로 입구 숲길의 얼음 결정 조명, 웰컴 코브의 4m 눈말 조형물, 밤하늘의 오로라를 만날 수 있습니다!',
    },
  },
};

export const ADMIN_EVENT_PRESETS: Array<{ id: ParkEventId; color: string }> = [
  { id: 'umbrella-sky', color: '#e089b4' },
  { id: 'harvest-festival', color: '#d94d38' },
  { id: 'christmas', color: '#c93c3c' },
  { id: 'winter-wonderland', color: '#6bb4e8' },
  { id: 'none', color: '#8fa39b' },
];

/**
 * Determine active Moominvalley Park seasonal event from real-world calendar date:
 * - Dec 26 – Feb 29: winter-wonderland
 * - Apr 15 – Sep 10: umbrella-sky
 * - Sep 15 – Oct 31: harvest-festival
 * - Nov 1  – Dec 25: christmas
 * - Otherwise (Mar 1 – Apr 14, Sep 11 – Sep 14): none
 */
export function getBrowserParkEvent(date: Date = new Date()): ParkEventId {
  const m = date.getMonth() + 1; // 1..12
  const d = date.getDate(); // 1..31
  const md = m * 100 + d;

  if (md >= 1226 || md <= 229) return 'winter-wonderland';
  if (md >= 415 && md <= 910) return 'umbrella-sky';
  if (md >= 915 && md <= 1031) return 'harvest-festival';
  if (md >= 1101 && md <= 1225) return 'christmas';
  return 'none';
}
