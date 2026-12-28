import type { Locale } from '@/lib/i18n/types';
import type { SeasonId } from '@/lib/constellations';
import type { WeatherCondition } from '@/lib/weather';

export type RoamingCharacterId =
  | 'moomintroll'
  | 'moominpappa'
  | 'moominmamma'
  | 'snorkmaiden'
  | 'snufkin'
  | 'little-my'
  | 'sniff'
  | 'hattifatteners'
  | 'stinky'
  | 'too-ticky';

export interface RoamingSpot {
  x: number;
  z: number;
  wanderRadius: number;
  label: string;
}

export interface RoamingCharacterDef {
  id: RoamingCharacterId;
  spritePath: string;
  height: number;
  aspect: number;
  behavior: 'curious' | 'adventurer' | 'calm' | 'daydream' | 'wanderer' | 'cheeky' | 'timid' | 'electric' | 'sneaky' | 'artisan';
  spots: RoamingSpot[];
  name: Record<Locale, string>;
}

export const ROAMING_CHARACTERS: RoamingCharacterDef[] = [
  {
    id: 'moomintroll',
    spritePath: '/images/characters/moomintroll.png?v=3',
    height: 1.72,
    aspect: 0.6186,
    behavior: 'curious',
    spots: [
      { x: -95.5, z: 6.5, wanderRadius: 2.6, label: 'western-beach' },
      { x: -56.0, z: 18.0, wanderRadius: 3.0, label: 'forest-trail' },
      { x: -69.0, z: 14.0, wanderRadius: 2.4, label: 'moominhouse-lawn' },
    ],
    name: {
      'zh-TW': '嚕嚕米',
      en: 'Moomintroll',
      es: 'Moomintroll',
      de: 'Mumin',
      ja: 'ムーミントロール',
      ko: '무민트롤',
    },
  },
  {
    id: 'moominpappa',
    spritePath: '/images/characters/moominpappa.png?v=3',
    height: 1.92,
    aspect: 0.6642,
    behavior: 'adventurer',
    spots: [
      { x: -97.5, z: -12.0, wanderRadius: 1.8, label: 'western-pier' },
      { x: -12.0, z: -24.0, wanderRadius: 2.2, label: 'lighthouse-shore' },
      { x: -24.0, z: 17.0, wanderRadius: 2.0, label: 'bathing-hut' },
    ],
    name: {
      'zh-TW': '嚕嚕米爸爸',
      en: 'Moominpappa',
      es: 'Papá Moomin',
      de: 'Muminpapa',
      ja: 'ムーミンパパ',
      ko: '무민파파',
    },
  },
  {
    id: 'moominmamma',
    spritePath: '/images/characters/moominmamma.png?v=3',
    height: 1.84,
    aspect: 0.6077,
    behavior: 'calm',
    spots: [
      { x: -72.5, z: 11.5, wanderRadius: 2.0, label: 'rose-garden' },
      { x: -8.5, z: 32.0, wanderRadius: 2.2, label: 'welcome-flowerbed' },
      { x: -33.0, z: 24.0, wanderRadius: 2.0, label: 'meadow-picnic' },
    ],
    name: {
      'zh-TW': '嚕嚕米媽媽',
      en: 'Moominmamma',
      es: 'Mamá Moomin',
      de: 'Muminmama',
      ja: 'ムーミンママ',
      ko: '무민마마',
    },
  },
  {
    id: 'snorkmaiden',
    spritePath: '/images/characters/snorkmaiden.png?v=3',
    height: 1.7,
    aspect: 0.6095,
    behavior: 'daydream',
    spots: [
      { x: -97.0, z: -21.0, wanderRadius: 2.2, label: 'sandy-beach' },
      { x: -55.0, z: 35.0, wanderRadius: 2.4, label: 'emmas-meadow' },
      { x: -94.0, z: 15.0, wanderRadius: 2.0, label: 'sunny-shore' },
    ],
    name: {
      'zh-TW': '可兒',
      en: 'Snorkmaiden',
      es: 'Snorkita',
      de: 'Snorkfräulein',
      ja: 'スノークのおじょうさん',
      ko: '스노크메이든',
    },
  },
  {
    id: 'snufkin',
    spritePath: '/images/characters/snufkin.png',
    height: 1.88,
    aspect: 0.6621,
    behavior: 'wanderer',
    spots: [
      { x: -24.0, z: -48.0, wanderRadius: 2.6, label: 'tent-riverside' },
      { x: -76.5, z: 16.5, wanderRadius: 1.8, label: 'moominhouse-bridge' },
      { x: -42.0, z: 28.0, wanderRadius: 2.6, label: 'forest-promenade' },
    ],
    name: {
      'zh-TW': '阿金（史力奇）',
      en: 'Snufkin',
      es: 'Snufkin',
      de: 'Schnupferich',
      ja: 'スナフキン',
      ko: '스너프킨',
    },
  },
  {
    id: 'little-my',
    spritePath: '/images/characters/little-my.png?v=3',
    height: 1.25,
    aspect: 0.3796,
    behavior: 'cheeky',
    spots: [
      { x: -50.5, z: 11.5, wanderRadius: 1.8, label: 'little-my-bushes' },
      { x: -82.0, z: 14.5, wanderRadius: 2.0, label: 'moominhouse-bushes' },
      { x: -16.0, z: 36.0, wanderRadius: 1.8, label: 'welcome-bushes' },
    ],
    name: {
      'zh-TW': '小不點',
      en: 'Little My',
      es: 'Pequeña My',
      de: 'Kleine Mü',
      ja: 'リトルミイ',
      ko: '리틀 미이',
    },
  },
  {
    id: 'sniff',
    spritePath: '/images/characters/sniff.png',
    height: 1.86,
    aspect: 0.4361,
    behavior: 'timid',
    spots: [
      { x: -94.0, z: -4.0, wanderRadius: 2.0, label: 'shell-beach' },
      { x: -77.8, z: 43.2, wanderRadius: 2.2, label: 'kokemus-yard' },
      { x: 96.0, z: 22.0, wanderRadius: 2.2, label: 'lonely-mountain-foot' },
    ],
    name: {
      'zh-TW': '大耳',
      en: 'Sniff',
      es: 'Sniff',
      de: 'Schnüferl',
      ja: 'スニフ',
      ko: '스니프',
    },
  },
  {
    id: 'hattifatteners',
    spritePath: '/images/characters/hattifatteners.png?v=3',
    height: 1.55,
    aspect: 0.6734,
    behavior: 'electric',
    spots: [
      { x: -97.5, z: 1.5, wanderRadius: 1.4, label: 'river-mouth-shore' },
      { x: -98.5, z: -28.0, wanderRadius: 1.8, label: 'west-coast' },
    ],
    name: {
      'zh-TW': '溜溜們',
      en: 'Hattifatteners',
      es: 'Hattifatteners',
      de: 'Hatifnatten',
      ja: 'ニョロニョロ',
      ko: '해티패트너',
    },
  },
  {
    id: 'stinky',
    spritePath: '/images/characters/stinky.png',
    height: 1.28,
    aspect: 0.8063,
    behavior: 'sneaky',
    spots: [
      { x: -65.0, z: 24.0, wanderRadius: 2.8, label: 'signpost-ambush' },
      { x: -12.0, z: 40.0, wanderRadius: 2.4, label: 'welcome-prank' },
      { x: 75.0, z: -12.0, wanderRadius: 2.6, label: 'metsa-jam-heist' },
    ],
    name: {
      'zh-TW': '史丁奇',
      en: 'Stinky',
      es: 'Stinky',
      de: 'Stinky',
      ja: 'スティンキー',
      ko: '스팅키',
    },
  },
  {
    id: 'too-ticky',
    spritePath: '/images/characters/too-ticky.png',
    height: 1.72,
    aspect: 0.4599,
    behavior: 'artisan',
    spots: [
      { x: -25.5, z: 18.5, wanderRadius: 1.8, label: 'bathing-hut-home' },
      { x: -96.5, z: -14.5, wanderRadius: 1.8, label: 'boat-workshop' },
      { x: -34.0, z: -20.0, wanderRadius: 2.0, label: 'observatory-path' },
    ],
    name: {
      'zh-TW': '道迪姬',
      en: 'Too-ticky',
      es: 'Too-ticky',
      de: 'Tooticki',
      ja: 'トゥーティッキ',
      ko: '투티키',
    },
  },
];

/** Context-aware storybook dialogue reflecting character personality, weather, season & time of day */
export function getRoamingDialogue(
  id: RoamingCharacterId,
  locale: Locale,
  weather: WeatherCondition,
  season: SeasonId,
  isNight: boolean
): string {
  const isZh = locale === 'zh-TW';
  const isJa = locale === 'ja';
  const isKo = locale === 'ko';
  const isEs = locale === 'es';
  const isDe = locale === 'de';

  const pick = (zh: string, en: string, ja: string, ko: string, es: string, de: string) =>
    isZh ? zh : isJa ? ja : isKo ? ko : isEs ? es : isDe ? de : en;

  switch (id) {
    case 'moomintroll':
      if (season === 'autumn') {
        return pick(
          '秋天到了，阿金很快就要往南旅行…但我還是會好好收藏海邊撿到的石頭！',
          'Autumn is here and Snufkin will head south soon... still, look at these shells I found!',
          '秋になるとスナフキンが南へ旅立っちゃう…でも海辺で綺麗な貝殻を見つけたよ！',
          '가을이 되어 스너프킨이 남쪽으로 떠날 때가 다가와… 그래도 해변에서 예쁜 조개를 주웠어!',
          'Llega el otoño y Snufkin viajará al sur... ¡pero mira estas conchas que encontré!',
          'Der Herbst kommt und Schnupferich zieht nach Süden... aber sieh dir diese Muscheln an!'
        );
      }
      return pick(
        '嗨！我剛在海邊跟森林找到好漂亮的貝殼，歡迎隨時來姆明屋作客！',
        'Hi! I just found the prettiest shells by the sea and forest—come visit Moominhouse!',
        'やあ！海辺と森で素敵な石と貝殻を見つけたんだ。ムーミン屋敷にも遊びに来てね！',
        '안녕! 해변과 숲에서 예쁜 조개와 돌을 찾았어. 무민 하우스에도 놀러 와!',
        '¡Hola! Encontré conchas preciosas junto al mar y el bosque. ¡Ven a la Casa Moomin!',
        'Hallo! Ich habe tolle Muscheln am Meer gefunden. Komm gern ins Muminhaus!'
      );

    case 'moominpappa':
      if (weather === 'rainy' || weather === 'windy') {
        return pick(
          '太棒了！這正是出海冒險、為我的《回憶錄》寫下最驚險一章的好天氣！',
          'Splendid! Stormy weather at last—the perfect moment to set sail for my Memoirs!',
          '素晴らしい嵐だ！今こそ海へ出て、我が『回想録』の最高の一章を書く時だ！',
          '멋진 폭풍우군! 지금이야말로 바다로 나가 내 《회고록》의 명장면을 쓸 때야!',
          '¡Magnífico! ¡Un temporal perfecto para zarpar y escribir mis Memorias!',
          'Herrlich! Genau das richtige Wetter zum Segeln und für meine Memoiren!'
        );
      }
      return pick(
        '嗯…平靜的日子實在有點無聊，真想動手造艘木筏或去燈塔探險啊！',
        'Hmm... quiet days are rather dull. I ought to build a raft or sail to the Lighthouse!',
        'うむ…平穏すぎる日は退屈だな。いかだを作るか灯台へ冒険に出たいものだ！',
        '음… 너무 평온한 날은 좀 심심해. 뗏목을 만들거나 등대로 모험을 떠나고 싶군!',
        'Hmm... los días tranquilos aburren. ¡Construiré una balsa o iré al Faro!',
        'Hmm... ruhige Tage sind langweilig. Ich sollte ein Floß bauen oder zum Leuchtturm segeln!'
      );

    case 'moominmamma':
      if (weather === 'rainy') {
        return pick(
          '別擔心下雨，我的黑色手提包裡有乾襪子跟糖果，先進屋喝杯熱咖啡配鬆餅吧！',
          "Don't mind the rain—I have dry socks and sweets in my handbag. Let's make coffee and pancakes!",
          '雨でも大丈夫よ。黒いハンドバッグに乾いた靴下があるわ。まずコーヒーとパンケーキにしましょう！',
          '비가 와도 괜찮아. 내 검은 핸드백에 마른 양말과 사탕이 있단다. 먼저 커피랑 팬케이크 먹자!',
          'No temas a la lluvia: llevo calcetines secos en mi bolso. ¡Primero café y panqueques!',
          'Keine Sorge wegen des Regens: Ich habe trockene Socken in der Handtasche. Erst mal Kaffee!'
        );
      }
      return pick(
        '玫瑰花今天開得真漂亮呢，要不要嚐嚐我剛煮好的果醬與熱鬆餅？',
        'The roses are blooming so nicely today. Would you like some fresh jam and warm pancakes?',
        'バラがとても綺麗に咲いたわ。焼きたてのパンケーキとジャムはいかが？',
        '오늘 장미가 참 예쁘게 피었네. 갓 만든 잼이랑 팬케이크 좀 먹을래?',
        'Las rosas están preciosas hoy. ¿Te apetece mermelada casera y panqueques?',
        'Die Rosen blühen heute wunderschön. Möchtest du frische Marmelade und Pfannkuchen?'
      );

    case 'snorkmaiden':
      if (weather === 'rainy') {
        return pick(
          '呀！雷雨天千萬別靠近會放電的溜溜，我最怕瀏海被靜電燒焦了！',
          'Eek! Stay away from electric Hattifatteners in this storm—they might singe my fringe!',
          'きゃっ！雷雨のニョロニョロには近づかないで、前髪が焦げちゃうわ！',
          '으악! 비 오는 날 해티패트너 근처는 위험해, 내 금발 앞머리가 타면 어떡해!',
          '¡Ay! ¡Aléjate de los Hattifatteners eléctricos o me chamuscarán el flequillo!',
          'Ohje! Bloß weg von den elektrischen Hatifnatten, sonst versengt mein Pony!'
        );
      }
      return pick(
        '陽光好舒服～你看我今天在耳後戴的花和金色腳環，是不是很適合做白日夢？',
        'Such lovely sunshine! Does this flower behind my ear match my golden anklet?',
        '気持ちいい日差しね。耳に飾ったお花と金のアンクレット、似合っているかしら？',
        '햇살이 참 따뜻해~ 귀에 꽂은 꽃이랑 금빛 발찌, 잘 어울리지 않아?',
        '¡Qué sol tan agradable! ¿Combina esta flor con mi tobillera dorada?',
        'So schöner Sonnenschein! Passt die Blume hinter meinem Ohr zu meinem goldenen Fußkettchen?'
      );

    case 'snufkin':
      if (season === 'autumn') {
        return pick(
          '秋風吹起了，等大家準備冬眠前，我也該背起行囊往南旅行囉。春天再見！',
          'The autumn breeze is calling. I will travel south before hibernation—see you in spring!',
          '秋の風が吹いてきたね。冬眠の前に南へ旅立つよ。また春に会おう！',
          '가을바람이 불어오네. 다들 겨울잠에 들기 전에 남쪽으로 떠날 거야. 봄에 다시 만나자!',
          'Sopla el viento otoñal. Viajaré al sur antes del invierno. ¡Nos vemos en primavera!',
          'Der Herbstwind ruft. Vor dem Winterschlaf ziehe ich nach Süden. Bis zum Frühling!'
        );
      }
      return pick(
        '別被多餘的告示牌束縛了。聽著溪水聲吹口琴、寫首詩，這才是真正的自由。',
        'Forget unnecessary signs. Playing harmonica by the stream is what true freedom feels like.',
        '余計な立て札なんて気にしなくていい。川辺でハーモニカを吹くのが本当の自由さ。',
        '쓸데없는 표지판 따윈 신경 쓰지 마. 시냇가에서 하모니카를 부는 게 진짜 자유지.',
        'Olvida los carteles innecesarios. Tocar la armónica junto al arroyo es verdadera libertad.',
        'Vergiss unnötige Schilder. Mundharmonika am Bach zu spielen ist wahre Freiheit.'
      );

    case 'little-my':
      return pick(
        '嘿！躲在草叢裡偷看大家真有趣——你剛剛是不是差點被自己的腳絆倒啦？',
        'Hah! Hiding in the bushes is the best spot to watch everyone stumble around!',
        'ふふっ、茂みに隠れてみんなを観察するのって最高！あんた今つまずきかけたでしょ？',
        '히히, 풀숲에 숨어서 구경하는 게 제일 재밌어! 너 방금 발 헛디딜 뻔했지?',
        '¡Ja! Esconderse en los arbustos es genial para ver a todos tropezar.',
        'Haha! Im Gebüsch zu sitzen ist perfekt, um alle beim Stolpern zu beobachten!'
      );

    case 'sniff':
      if (isNight || weather === 'rainy') {
        return pick(
          '嗚哇！天黑了而且海邊好可怕…那個聲音該不會是怪物吧？！我還是先躲起來好了！',
          'Yikes! It is dark and the sea sounds spooky... I am hiding with my shiny shell!',
          'うわっ！暗くて海の音が怖いよ…今の音、お化けじゃないよね！？隠れなきゃ！',
          '으악! 어둡고 바다 소리가 너무 무서워… 방금 소리 괴물 아니지?! 숨어야겠어!',
          '¡Uyyy! Está oscuro y el mar da miedo... ¡me escondo con mi concha brillante!',
          'Huah! Es ist dunkel und das Meer klingt gruselig... ich verstecke mich lieber!'
        );
      }
      return pick(
        '噓！你看我撿到的亮晶晶貝殼，說不定這附近藏著能賺大錢的寶藏呢！',
        'Psst! Look at this shiny treasure shell—there must be a fortune hidden around here!',
        'しっ！見てよこのキラキラの貝殻！この辺りに大儲けできる宝が隠れてるはずさ！',
        '쉿! 내가 찾은 반짝이는 조개 좀 봐! 이 근처에 보물이 숨겨져 있을지도 몰라!',
        '¡Chst! Mira esta concha brillante... ¡seguro hay un tesoro escondido por aquí!',
        'Psst! Sieh dir diese glänzende Muschel an—hier ist bestimmt ein Schatz versteckt!'
      );

    case 'hattifatteners':
      if (weather === 'rainy') {
        return pick(
          '滋滋…⚡ 雷雨天河水上漲了！我們正順著水流漂向大海與海底火山口！小心別被靜電電到…',
          'Bzzzt... ⚡ The river is swelling! We are drifting out to sea toward the Underwater Volcano!',
          'ビリビリ…⚡ 雨で川が増水した！海と海底火山へ向かって流れていくよ！静電気に気をつけて…',
          '찌릿찌릿…⚡ 비가 와서 강물이 불었어! 바다와 해저 화산으로 떠내려가는 중이야! 감전 조심…',
          '¡Bzzzt! ⚡ El río sube y vamos hacia el mar y el volcán submarino. ¡Cuidado con las chispas!',
          'Bzzzt... ⚡ Der Fluss steigt! Wir treiben ins Meer zum Unterwasservulkan—Vorsicht vor Funken!'
        );
      }
      return pick(
        '（沙沙顫抖…靜靜望著西側地平線，等待下一場雷雨的到來…）',
        '(Silently trembling together, gazing steadily toward the western horizon...)',
        '（小さく震えながら、無言で西の水平線を見つめている…）',
        '(조용히 몸을 떨며 말없이 서쪽 수평선을 바라보고 있다…)',
        '(Tiemblan en silencio mirando fijamente hacia el horizonte occidental...)',
        '(Sie zittern leise nebeneinander und blicken stumm zum westlichen Horizont...)'
      );

    case 'stinky':
      if (weather === 'rainy') {
        return pick(
          '啐！我最討厭水跟下雨了！等雨停了我一定要去偷拿果醬、把路標通通拔掉！',
          'Blegh! I hate rain and water! Once it dries up, I am stealing jam and swapping signposts!',
          'ちぇっ！水も雨も大嫌いだ！止んだらジャムを盗んで道標を全部ひっこ抜いてやる！',
          '흥! 난 물이랑 비가 제일 싫어! 비만 그치면 잼을 훔치고 표지판을 다 뽑아버릴 거야!',
          '¡Puaj! ¡Odio la lluvia! En cuanto pare, robaré mermelada y cambiaré los carteles.',
          'Igitt! Ich hasse Regen! Sobald es trocken ist, klaue ich Marmelade und verdrehe Schilder!'
        );
      }
      if (isNight) {
        return pick(
          '嘿嘿嘿…趁著天黑，正好去姆明屋偷一罐果醬，順便惡作劇一下！',
          'Hehehe... nighttime is the best time for a little jam heist and harmless mischief!',
          'へへへ…夜のあいだにジャムをこっそりいただいて、いたずらしてやるんだ！',
          '헤헤헤… 밤이 되었으니 몰래 잼을 훔치고 장난 좀 쳐볼까!',
          'Jejeje... la noche es perfecta para robar mermelada y hacer alguna travesura.',
          'Hehehe... nachts ist die beste Zeit für einen kleinen Marmeladen-Streich!'
        );
      }
      return pick(
        '別盯著我看！我只是「剛好」路過這塊路標，才沒打算搞惡作劇呢！嘿嘿～',
        'Stop staring! I am totally NOT plotting to pull up this signpost... hehehe!',
        'じろじろ見るなよ！別に道標を抜こうとしてたわけじゃないんだからな！へへっ',
        '뭘 쳐다봐! 난 그냥 지나가는 길이지, 표지판을 뽑으려던 게 아니라고! 헤헤~',
        '¡No me mires así! Seguro que NO planeo mover este cartel... ¡jejeje!',
        'Schau mich nicht so an! Ich habe bestimmt NICHT vor, dieses Schild zu klauen... hehe!'
      );

    case 'too-ticky':
      if (season === 'winter') {
        return pick(
          '冬天住在澡堂和隱形鼩鼱作伴很舒服喔。等春天到了，我會搖起手搖風琴叫醒大家！',
          'Winter in the Bathing Hut with the invisible shrews is cozy. I will play my barrel organ come spring!',
          '冬は水浴び小屋で姿の見えないネズミたちと過ごすのが快適なの。春になったら手回しオルガンでみんなを起こすわ。',
          '겨울엔 목욕 오두막에서 보이지 않는 쥐들과 지내는 게 포근해. 봄이 오면 손풍금으로 모두를 깨워줄게!',
          'El invierno en la caseta de baño es acogedor. ¡Tocaré mi organillo cuando llegue la primavera!',
          'Der Winter im Badehaus ist gemütlich. Im Frühling wecke ich alle mit meiner Drehorgel!'
        );
      }
      return pick(
        '船隻跟工具都得親手試過才懂。有什麼機械修繕的難題，交給我就對了！',
        'You learn best by trying things yourself. Need a boat mended or a gadget built? Happy to help!',
        '何事も自分で経験してみるのが一番よ。船の修理や工作なら私に任せて！',
        '무엇이든 직접 경험해봐야 아는 법이지. 배 수리나 만들기가 필요하면 나한테 맡겨!',
        'Se aprende mejor con la experiencia. ¿Necesitas reparar un barco? ¡Cuenta conmigo!',
        'Man lernt am besten durch eigene Erfahrung. Muss ein Boot repariert werden? Ich helfe gern!'
      );
  }
}
