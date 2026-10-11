import type { Etude, KitPiece } from './content-types';

// Этюды для пэда и малого барабана + пьесы для установки.
// Запись тактов пэда — как в pattern.ts: один токен = одна доля деления (subdiv).
// В каждом такте ровно beatsPerBar * subdiv токенов (для установки — символов на голос).
// Темп в ударах (четвертях) в минуту.
// origin 'original' — написано для этого приложения. 'public-domain' — переписано
// из издания до 1929 года, ссылка на скан в source.

type KitBar = KitPiece['bars'][number];

// ───────────── Такты для установки (переиспользуются внутри пьес) ─────────────

// Уровень 1: рок-восьмые (subdiv 2, 8 символов)
const ROCK8: KitBar = { HH: 'xxxxxxxx', SD: '--X---X-', BD: 'x---x---' };
const ROCK8_CRASH: KitBar = { CR: 'x-------', HH: '-xxxxxxx', SD: '--X---X-', BD: 'x---x---' };
const ROCK8_FILL_A: KitBar = { HH: 'xxxx----', SD: '--X-xxxx', BD: 'x---x---' };
const ROCK8_FILL_B: KitBar = { SD: 'xx------', T1: '--xx----', T2: '----xx--', FT: '------xx', BD: 'x-------' };

// Уровень 1: баллада (subdiv 2)
const BALLAD_VERSE: KitBar = { HH: 'xxxxxxxx', BD: 'x----x--' };
const BALLAD_GROOVE: KitBar = { HH: 'xxxxxxxx', SD: '--x---x-', BD: 'x----x--' };
const BALLAD_CHORUS: KitBar = { RD: 'xxxxxxxx', SD: '--X---X-', BD: 'x----xx-' };
const BALLAD_CHORUS_CR: KitBar = { CR: 'x-------', RD: '-xxxxxxx', SD: '--X---X-', BD: 'x----xx-' };
const BALLAD_FILL: KitBar = { HH: 'xxxx----', SD: '----xx--', FT: '------xx', BD: 'x-------' };
const BALLAD_END: KitBar = { CR: 'x-------', BD: 'x-------' };

// Уровень 2: диско (subdiv 4, 16 символов)
const DISCO: KitBar = { HH: 'x-o-x-o-x-o-x-o-', SD: '----X-------X---', BD: 'x---x---x---x---' };
const DISCO_CRASH: KitBar = { CR: 'x---------------', HH: '--o-x-o-x-o-x-o-', SD: '----X-------X---', BD: 'x---x---x---x---' };
const DISCO_16: KitBar = { HH: 'xxoxxxoxxxoxxxox', SD: '----X-------X---', BD: 'x---x---x---x---' };
const DISCO_FILL: KitBar = { HH: 'x-o-x-o---------', SD: '----X---xxxxXXXX', BD: 'x---x---x---x---' };

// Уровень 2: half-time (subdiv 4)
const HALF: KitBar = { HH: 'x-x-x-x-x-x-x-x-', SD: '--------X-------', BD: 'x-----x---x-----' };
const HALF_B: KitBar = { HH: 'x-x-x-x-x-x-x-o-', SD: '--------X-------', BD: 'x-----x-x-----x-' };
const HALF_CRASH: KitBar = { CR: 'x---------------', HH: '--x-x-x-x-x-x-x-', SD: '--------X-------', BD: 'x-----x---x-----' };
const HALF_FILL: KitBar = { HH: 'x-x-x-x---------', SD: '--------X-xx----', T1: '------------xx--', FT: '--------------xx', BD: 'x-----x---------' };

// Уровень 2: поп с синкопой в бочке (subdiv 4)
const POP: KitBar = { HH: 'x-x-x-x-x-x-x-x-', SD: '----X-------X---', BD: 'x------xx-x-----' };
const POP_B: KitBar = { HH: 'x-x-x-x-x-x-x-x-', SD: '----X-------X---', BD: 'x-x----x--x-----' };
const POP_CRASH: KitBar = { CR: 'x---------------', HH: '--x-x-x-x-x-x-x-', SD: '----X-------X---', BD: 'x------xx-x-----' };
const POP_FILL: KitBar = { HH: 'x-x-x-x---------', SD: '----X---xx------', T1: '----------xx----', FT: '------------xxxx', BD: 'x---------------' };

// Уровень 3: шаффл (subdiv 3, 12 символов)
const SHUF: KitBar = { HH: 'x-xx-xx-xx-x', SD: '---X-----X--', BD: 'x-----x-----' };
const SHUF_B: KitBar = { HH: 'x-xx-xx-xx-x', SD: '---X-----X--', BD: 'x----xx-----' };
const SHUF_CRASH: KitBar = { CR: 'x-----------', HH: '--xx-xx-xx-x', SD: '---X-----X--', BD: 'x-----x-----' };
const SHUF_FILL: KitBar = { SD: 'xxxxxx------', T1: '------xxx---', FT: '---------xxx', BD: 'x-----------' };

// Уровень 3: фанк с призрачными (subdiv 4)
const FUNK: KitBar = { HH: 'x-x-x-x-x-x-x-x-', SD: '-g--X--g-g--X--g', BD: 'x-x----x--x-----' };
const FUNK_OPEN: KitBar = { HH: 'x-x-x-x-x-x-x-o-', SD: '-g--X--g-g--X---', BD: 'x-x----x--x---x-' };
const FUNK_CRASH: KitBar = { CR: 'x---------------', HH: '--x-x-x-x-x-x-x-', SD: '-g--X--g-g--X--g', BD: 'x-x----x--x-----' };
const FUNK_FILL: KitBar = { HH: 'x-x-x-x---------', SD: '-g--X--gXgXg----', T1: '------------xx--', FT: '--------------xx', BD: 'x-x-------------' };

// Уровень 3: свинг на райде (subdiv 3)
const SWING: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', BD: 'g--g--g--g--' };
const SWING_C1: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '-----x------', BD: 'g--g--g--g--' };
const SWING_C2: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '--x--------x', BD: 'g--g--g--g--' };
const SWING_C3: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '--------x---', BD: 'g--g--g--g-x' };
const SWING_FILL: KitBar = { HHf: '---x-----x--', SD: 'x-xx-xx-x---', T1: '---------x--', FT: '-----------x', BD: 'g-----------' };
const SWING_END: KitBar = { CR: 'X-----------', BD: 'x-----------' };

// Уровень 4: линейный фанк (subdiv 4): никакие два голоса не звучат одновременно
const LINEAR: KitBar = { HH: '-xxx-x--xx-x-x-x', SD: '----X--g----X-g-', BD: 'x-----x---x-----' };
const LINEAR_B: KitBar = { HH: '-xx--x-xx----xx-', SD: '----X------gX--g', BD: 'x--x--x---x-----' };
const LINEAR_CRASH: KitBar = { CR: 'x---------------', HH: '-xxx-x--xx-x-x-x', SD: '----X--g----X-g-', BD: '------x---x-----' };
const LINEAR_FILL: KitBar = { HH: '-x--------------', SD: '----X-gg-g--X-g-', T1: '--------x-------', FT: '----------x----x', BD: 'x--x-------x----' };

// Уровень 4: джаз, компинг (subdiv 3)
const JAZZ_A: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '--x-----x---', BD: 'g--g--g--g--' };
const JAZZ_B: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '-----x-----x', BD: 'g--g-xg--g--' };
const JAZZ_C: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '--x--x--x---', BD: 'g--g--g--g-x' };
const JAZZ_D: KitBar = { RD: 'x--x-xx--x-x', HHf: '---x-----x--', SD: '-------x--x-', BD: 'g----xg--g--' };
const JAZZ_TRADE: KitBar = { HHf: '---x-----x--', SD: 'x-xx-x--x-xx', T1: '------xx----', FT: '---------x--', BD: '-----x-----x' };
const JAZZ_TRADE_B: KitBar = { HHf: '---x-----x--', SD: 'xxx---x-x---', T1: '---xx-------', FT: '-------x-xxx', BD: '-----x------' };

// Уровень 5: half-time шаффл с призрачными (subdiv 3)
const HTS: KitBar = { HH: 'x-xx-xx-xx-x', SD: '-g--g-X---g-', BD: 'x----x-----x' };
const HTS_B: KitBar = { HH: 'x-xx-xx-xx-x', SD: '-g--g-X-g-g-', BD: 'x-x--x----x-' };
const HTS_OPEN: KitBar = { HH: 'x-xx-xx-xo-x', SD: '-g--g-X---g-', BD: 'x----x---x-x' };
const HTS_CRASH: KitBar = { CR: 'x-----------', HH: '--xx-xx-xx-x', SD: '-g--g-X---g-', BD: 'x----x-----x' };
const HTS_FILL: KitBar = { HH: 'x-x---------', SD: '-g--g-XxxXxx', BD: 'x----x------' };
const HTS_FILL_B: KitBar = { SD: 'XggXgg------', T1: '------Xx----', T2: '--------x---', FT: '---------XxX', BD: 'x-----------' };

// Уровень 5: диско-фанк, шестнадцатые на хэте (subdiv 4)
const DF: KitBar = { HH: 'xxxoxxxoxxxoxxxo', SD: '-g--X--g-g--X-g-', BD: 'x---x---x---x---' };
const DF_B: KitBar = { HH: 'xxxoxxxoxxxoxxxo', SD: '-g--X--g-g--X--g', BD: 'x---x--xx---x-x-' };
const DF_CRASH: KitBar = { CR: 'x---------------', HH: '-xxoxxxoxxxoxxxo', SD: '-g--X--g-g--X-g-', BD: 'x---x---x---x---' };
const DF_BREAK: KitBar = { HH: 'x-------x-------', SD: '----X-gg----X-gX', BD: 'x--x--x---x--x--' };
const DF_FILL: KitBar = { HH: 'xxxoxxxo--------', SD: '----X--gXgXgXxXX', BD: 'x---x---x---x---' };
const DF_FILL_B: KitBar = { SD: 'XggXggXg--------', T1: '--------XgX-----', FT: '-----------XgXX-', CR: '---------------X', BD: 'x---x---x---x--x' };

export const ETUDES: Etude[] = [
  // ═════════════ Пэд: уровень 1 ═════════════
  {
    kind: 'pad',
    id: 'pad-1-call-answer',
    title: { ru: 'Вопрос и ответ', en: 'Call and answer' },
    level: 1,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 60, start: 70, max: 110 },
    bars: [
      'R> - L - R - L -',
      'R L R L R> - - -',
      'L> - R - L - R -',
      'L R L R L> - - -',
      'R> - L - R - L -',
      'R L R L R L R> -',
      'L> - R - L - R -',
      'L R L R L R L> -',
    ],
    form: 'A B A′ B′',
    notes: {
      ru: 'Двухтактная фраза правой (вопрос) и та же фраза от левой (ответ). Тренирует одиночные удары и ровный звук при смене ведущей руки. Слушай, чтобы ответ левой звучал так же, как вопрос правой, а не тише и не жёстче. Акцент делай высотой подъёма, без нажима.',
      en: 'A two-bar phrase led by the right (the call), then the same phrase led by the left (the answer). It trains single strokes and an even sound when the lead hand changes. Listen for the left answer to sound like the right call, not quieter and not harsher. Make the accent with stick height, not pressure.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-1-left-echo',
    title: { ru: 'Эхо левой', en: 'Left-hand echo' },
    level: 1,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 55, start: 65, max: 100 },
    bars: [
      'R - R - R R R -',
      'L - L - L L L -',
      'R R - R R R - -',
      'L L - L L L - -',
      'R - R R - R R -',
      'L - L L - L L -',
      'R L R L R - - -',
      'L R L R L - - -',
    ],
    form: 'A A′ B B′ C C′ D D′',
    notes: {
      ru: 'Правая играет короткий ритм, левая повторяет его эхом в следующем такте. Тренирует свободный отскок левой по образцу правой. Каждое эхо играй с тем же подъёмом и той же громкостью. Если левая зажимается, снизь темп, а не высоту.',
      en: 'The right plays a short rhythm and the left echoes it in the next bar. It trains free left-hand rebound modelled on the right. Play each echo with the same lift and the same volume. If the left tenses, drop the tempo, not the stick height.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-1-loud-soft',
    title: { ru: 'Громко и тихо', en: 'Loud and soft' },
    level: 1,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 60, start: 70, max: 110 },
    bars: [
      'R> L> R> L> R> L> R> L>',
      'r l r l r l r l',
      'L> R> L> R> L> R> L> R>',
      'l r l r l r l r',
      'R> L R> L R> L R> L',
      'L> R L> R L> R L> R',
      'R> l r l R> l r l',
      'B> - B> - B> - - -',
    ],
    form: 'A B A′ B′ C C′ D E',
    notes: {
      ru: 'Два уровня громкости: высокий подъём и низкий. Сначала целые такты громко и тихо, потом акцент через ноту, в конце акценты внутри тихих нот. Тренирует контроль высоты палочки. Тихие ноты держи низко, 2–3 см, но не души палочку: она всё равно отскакивает.',
      en: 'Two volume levels: high lift and low lift. First whole bars loud and soft, then every other note accented, finally accents inside soft notes. It trains stick-height control. Keep soft notes low, 2–3 cm (about an inch), but do not choke the stick: it still rebounds.',
    },
  },

  // ═════════════ Пэд: уровень 2 ═════════════
  {
    kind: 'pad',
    id: 'pad-2-doubles-march',
    title: { ru: 'Марш на двойках', en: 'Doubles march' },
    level: 2,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 60, start: 70, max: 120 },
    bars: [
      'R L R L R R L L',
      'R L R L R> - - -',
      'L R L R L L R R',
      'L R L R L> - - -',
      'R R L L R R L L',
      'R R L L R> - L> -',
      'L L R R L L R R',
      'L L R R L> - R> -',
    ],
    form: 'A A′ B B′',
    notes: {
      ru: 'Одиночные переходят в двойные и обратно. Вторая половина начинается с левой пары. Тренирует ровные двойки: второй удар пары не тише первого. Двойку играй одним движением кисти и отскоком, без подталкивания пальцами снизу.',
      en: 'Singles turn into doubles and back. The second half starts with a left double. It trains even doubles: the second stroke of a pair is not quieter than the first. Play each double with one wrist motion and the rebound, without pushing from below with the fingers.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-2-paradiddle-song',
    title: { ru: 'Песня парадиддла', en: 'Paradiddle song' },
    level: 2,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 50, start: 60, max: 95 },
    bars: [
      'R> L R R L R L L R> L R R L R L L',
      'R> L R R L R L L R> - - - R> - - -',
      'L> R L L R L R R L> R L L R L R R',
      'L> R L L R L R R L> - - - L> - - -',
      'R> L R R L R L L R> L R R L R L L',
      'R> L R R L> R L L R> L R R L> R L L',
      'R L R L R L R L R R L L R R L L',
      'R> - - - L> - - - B> - - - - - - -',
    ],
    form: 'A A′ B B′ A C D E',
    notes: {
      ru: 'Одиночный парадиддл шестнадцатыми с ответом левой. Тренирует смену ведущей руки и акцент в начале группы. Акцентная нота высокая, остальные три низкие. Начинай медленно: шестнадцатые при 60 уже быстро для свободной левой.',
      en: 'Single paradiddle in sixteenths, answered by the left. It trains switching the lead hand and the accent at the start of each group. The accented note is high, the other three are low. Start slowly: sixteenths at 60 are already fast for a relaxed left hand.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-2-triplet-waltz',
    title: { ru: 'Вальс в триолях', en: 'Triplet waltz' },
    level: 2,
    origin: 'original',
    beatsPerBar: 3,
    subdiv: 3,
    bpm: { min: 50, start: 60, max: 100 },
    bars: [
      'R> L R L R L R L R',
      'L> R L R L R L> - -',
      'R> L R L> R L R> L R',
      'L> R L R> L R L> - -',
      'R> l r L> r l R> l r',
      'L> r l R> l r L> - -',
      'R> L R L R L R L R',
      'L R L R L R B> - -',
    ],
    form: 'A A′ B B′ C C′ A D',
    notes: {
      ru: 'Размер на три, триоли одиночными. При чередовании рук каждая доля начинается с другой руки, поэтому левая получает половину долей. Тренирует триольное чувство и акцент левой на доле. Акцент левой должен быть таким же, как правой.',
      en: 'Three beats per bar, triplets with single strokes. Alternating hands makes every beat start on the other hand, so the left gets half of the downbeats. It trains triplet feel and left-hand accents on the beat. The left accent should match the right.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-2-left-lead',
    title: { ru: 'Ведёт левая', en: 'Left leads' },
    level: 2,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 50, start: 55, max: 90 },
    bars: [
      'L> R L R L R L R L> R L R L R L R',
      'L> R L R L> R L R L> - - - - - - -',
      'L> R L R L R L> R L R L R L> R L R',
      'L R L R L R L R L> - - - L> - - -',
      'L> R L R L R L R L> R L R L R L R',
      'L> R L R L> R L R L> - - - - - - -',
      'l r l r L> r l r l r l r L> r l r',
      'L> R L R L> R L R L> - - - B> - - -',
    ],
    form: 'A B C D A B E F',
    notes: {
      ru: 'Шестнадцатые одиночными, каждая фраза начинается с левой. Тренирует слабую руку как ведущую: она стоит на всех долях. В третьем такте акценты через 6, 6 и 4 ноты. Короткие подходы, и встряхни кисть между проходами.',
      en: 'Sixteenth-note singles where every phrase starts with the left. It trains the weaker hand as the lead: it lands on every beat. In bar 3 the accents fall every 6, 6 and 4 notes. Use short sets and shake the wrist out between runs.',
    },
  },

  // ═════════════ Пэд: уровень 3 ═════════════
  {
    kind: 'pad',
    id: 'pad-3-flam-march',
    title: { ru: 'Марш на флэмах', en: 'Flam march' },
    level: 3,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 60, start: 70, max: 115 },
    bars: [
      'fR - fL - fR R fL L',
      'fR L R fL R L fR -',
      'fL - fR - fL L fR R',
      'fL R L fR L R fL -',
      'fR R fL L fR R fL L',
      'fR L R R fL R L L',
      'fL R L L fR L R R',
      'fR - fL - fR> - - -',
    ],
    form: 'A A′ B C C′ D',
    notes: {
      ru: 'Флэмы, флэм-тапы, флэм-акценты и флэм-парадиддлы в одной маршевой фразе. Тренирует две высоты одновременно: грейс-нота низко, основная высоко. Флэм должен звучать как один толстый удар. Вторая половина начинается с левого флэма, это отдельная работа.',
      en: 'Flams, flam taps, flam accents and flam paradiddles in one march phrase. It trains two stick heights at once: the grace note low, the main note high. A flam should sound like one fat stroke. The second half starts with a left flam, which is its own challenge.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-3-ghost-backbeat',
    title: { ru: 'Призрачные ноты и смещённый акцент', en: 'Ghost notes and shifted accents' },
    level: 3,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 55, start: 65, max: 105 },
    bars: [
      'R> l r l r l r l R> l r l r l r l',
      'r l r L> r l r L> r l r L> r l r L>',
      'R> l r l r L> r l R> l r l r L> r l',
      'r L> r l r L> r l r L> r L> r L> r L>',
      'R> l r l r l r l R> l r l r l r l',
      'r l r L> r l r L> r l r L> r l r L>',
      'R> l r l r L> r l R> l r l r L> r l',
      'R> l r l R> l r l R> L> R> L> R> - - -',
    ],
    form: 'A B C D A B C E',
    notes: {
      ru: 'Шестнадцатые одиночными на тихом фоне, акцент переезжает с доли на последнюю шестнадцатую, и его берёт левая. Тренирует динамику левой: громкий удар между тихими без зажима. Призрачные ноты на 1–2 см. Акцент готовь подъёмом во время предыдущей ноты.',
      en: 'Sixteenth-note singles on a soft bed. The accent moves from the beat to the last sixteenth, where the left takes it. It trains left-hand dynamics: a loud stroke between soft ones without tensing. Keep ghost notes at 1–2 cm. Prepare the accent by lifting during the note before it.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-3-diddle-triplets',
    title: { ru: 'Диддлы в триолях', en: 'Diddles in triplets' },
    level: 3,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 55, start: 65, max: 110 },
    bars: [
      'R L R R L L R L R R L L',
      'R L R R L L R> - - R> - -',
      'L R L L R R L R L L R R',
      'L R L L R R L> - - L> - -',
      'R L L R L L R L L R L L',
      'L R R L R R L R R L R R',
      'R> L R R> L R R> L R R> L R',
      'R L R R L L R> - - B> - -',
    ],
    form: 'A A′ B B′ C D E F',
    notes: {
      ru: 'Парадиддл-диддл в триолях от каждой руки, потом двойки левой между одиночными правой и наоборот. Тренирует двойки в триольном чувстве. Такт 5 тяжёлый для левой: если отскок пропадает, остановись и вернись к такту 1.',
      en: 'Paradiddle-diddles in triplets from each hand, then left doubles between right singles and the reverse. It trains doubles in a triplet feel. Bar 5 is heavy on the left: if the rebound disappears, stop and go back to bar 1.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-3-five-strokes',
    title: { ru: 'Фразы на пятиударных', en: 'Five-stroke phrases' },
    level: 3,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 50, start: 60, max: 100 },
    bars: [
      'R R L L R> - L L R R L> - R L R L',
      'R R L L R> - L L R R L> - R> - - -',
      'L L R R L> - R R L L R> - L R L R',
      'L L R R L> - R R L L R> - L> - - -',
      'R> L R L R R L L R> L R L L L R R',
      'R R L L R R L L R> - - - L> - - -',
      'R R L L R> - L L R R L> - R L R L',
      'R R L L R> - - - L L R R L> - - -',
    ],
    form: 'A A′ B B′ C D A E',
    notes: {
      ru: 'Пятиударные россыпи, связанные одиночными, и девятиударные в шестом такте. Тренирует двойки шестнадцатыми и чистый акцент в конце россыпи. Пары играются отскоком, акцент одной рукой с высокого подъёма. Не торопи финальную ноту.',
      en: 'Five-stroke rolls joined by singles, with nine-stroke rolls in bar 6. It trains sixteenth-note doubles and a clean accent at the end of each roll. Play the pairs off the rebound and the accent from a high lift with one hand. Do not rush the final note.',
    },
  },

  // ═════════════ Пэд: уровень 4 ═════════════
  {
    kind: 'pad',
    id: 'pad-4-flam-sixteenths',
    title: { ru: 'Флэмы шестнадцатыми', en: 'Flams in sixteenths' },
    level: 4,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 50, start: 60, max: 100 },
    bars: [
      'fR L R R fL R L L fR L R R fL R L L',
      'fR L R R fL R L L fR - fL - fR - - -',
      'fR R fL L fR R fL L fR R fL L fR R fL L',
      'fR L R fL R L fR L R fL R L fR - - -',
      'fR L R R fL R L L fR L R R fL R L L',
      'fL R L L fR L R R fL R L L fR L R R',
      'fL L fR R fL L fR R fL L fR R fL L fR R',
      'fL R L fR L R fL R L fR L R fL - - -',
    ],
    form: 'A A′ B C A D E F',
    notes: {
      ru: 'Флэм-парадиддлы, флэм-тапы и флэм-акценты шестнадцатыми, вторая половина от левой. Флэм-акценты идут группами по три поверх счёта на четыре. Тренирует быструю смену высот. Грейс-нота остаётся низкой и на скорости, иначе флэм превращается в двойной удар.',
      en: 'Flam paradiddles, flam taps and flam accents in sixteenths, with the second half led by the left. The flam accents run in groups of three over a four count. It trains fast height changes. The grace note stays low even at speed, otherwise the flam turns into two separate strokes.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-4-moving-accent',
    title: { ru: 'Бегущий акцент', en: 'Moving accent' },
    level: 4,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 60, start: 70, max: 120 },
    bars: [
      'R> l r l R> l r l R> l r l R> l r l',
      'r L> r l r L> r l r L> r l r L> r l',
      'r l R> l r l R> l r l R> l r l R> l',
      'r l r L> r l r L> r l r L> r l r L>',
      'R> l r L> r l R> l r L> r l R> l r L>',
      'r l R> l r L> r l R> l r L> r l R> l',
      'R> L> R> L> r l r l R> L> R> L> r l r l',
      'R> l r L> r l R> l r L> r l R> - - -',
    ],
    form: 'A B C D E F G H',
    notes: {
      ru: 'Ровные шестнадцатые, акцент каждый такт сдвигается на одну шестнадцатую. В пятом и шестом тактах акценты через три ноты поверх счёта на четыре. Тренирует независимость высоты и времени: тихие ноты не ускоряются перед акцентом. Считай доли вслух.',
      en: 'Even sixteenths where the accent moves one sixteenth later each bar. In bars 5 and 6 the accents fall every three notes over a four count. It trains keeping height and time separate: soft notes do not speed up before an accent. Count the beats out loud.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-4-left-triplets',
    title: { ru: 'Левая ведёт в триолях', en: 'Left leads in triplets' },
    level: 4,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 60, start: 70, max: 120 },
    bars: [
      'L> R L R> L R L> R L R> L R',
      'L R L L R R L R L L R R',
      'L> R R L> R R L> R R L> R R',
      'L> L R L> L R L> L R L> - -',
      'L> R L R> L R L> R L R> L R',
      'l r L> r l R> l r L> r l R>',
      'L> R L L> R L L> R L L> R L',
      'L R L R L R L R L B> - -',
    ],
    form: 'A B C D A E F G',
    notes: {
      ru: 'Триоли, где левая начинает каждую фразу: одиночные, обратный парадиддл-диддл, двойки правой под акценты левой. Тренирует левую как ведущую на триольной сетке. В четвёртом такте двойка левой стоит на доле, это самое тяжёлое место. Играй подходами по 30–40 секунд.',
      en: 'Triplets where the left starts every phrase: singles, a reversed paradiddle-diddle, right doubles under left accents. It trains the left as the lead hand on a triplet grid. In bar 4 the left double lands on the beat, which is the hardest spot. Play in sets of 30–40 seconds.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-4-roll-phrases',
    title: { ru: 'Семь и девять', en: 'Sevens and nines' },
    level: 4,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 55, start: 65, max: 110 },
    bars: [
      'R R L L R R L> - L L R R L L R> -',
      'R R L L R R L L R> - - - L> - - -',
      'L L R R L L R> - R R L L R R L> -',
      'L L R R L L R R L> - - - R> - - -',
      'R R L L R> - L L R R L> - R R L L',
      'R R L L R R L L R R L L R R L> -',
      'R R L L R R L> - L L R R L L R> -',
      'R R L L R R L L R> - L> - B> - - -',
    ],
    form: 'A B A′ B′ C D A E',
    notes: {
      ru: 'Семиударные и девятиударные россыпи шестнадцатыми от обеих рук, в шестом такте пятнадцать ударов подряд. Тренирует длинные цепочки двоек без провала вторых ударов левой. Это тяжёлая нагрузка на левую: короткие подходы, остановка при первом зажиме.',
      en: 'Seven-stroke and nine-stroke rolls in sixteenths from both hands, with fifteen strokes in a row in bar 6. It trains long chains of doubles without the left second strokes dropping out. This is heavy for the left: keep sets short and stop at the first sign of tension.',
    },
  },

  // ═════════════ Пэд: уровень 5 ═════════════
  {
    kind: 'pad',
    id: 'pad-5-flam-storm',
    title: { ru: 'Флэмовый шторм', en: 'Flam storm' },
    level: 5,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 60, start: 70, max: 120 },
    bars: [
      'fR L R fL fR L R fL fR L R fL fR L R fL',
      'fR L R fL fR L R fL fR - fL - fR> - - -',
      'fR L> R L fL R> L R fL R> L R fR L> R L',
      'fL R L fR fL R L fR fL R L fR fL> - - -',
      'fR R L R fL L R L fR R L R fL L R L',
      'fR L R R fL R L L fR R fL L fR L R fL',
      'fR L R fL fR L R fL fR L R fL fR L R fL',
      'fR L R fL fR L R fL fR> - fL> - fR> - fL> -',
    ],
    form: 'A A′ B C D E A F',
    notes: {
      ru: 'Патафлафла, флэмакью, флэм-парадиддлы и инвертированные флэмы шестнадцатыми. Флэмы стоят и на «и», и на последней шестнадцатой, поэтому руки всё время меняют высоту. Тренирует флэмовые рудименты на скорости. Если флэмы «расплываются», вернись к 60 и играй каждую строку отдельно.',
      en: 'Pataflaflas, flamacues, flam paradiddles and inverted flams in sixteenths. Flams land on the "and" and on the last sixteenth too, so the hands change height all the time. It trains flam rudiments at speed. If the flams smear, drop back to 60 and practise each line on its own.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-5-sextuplet-accents',
    title: { ru: 'Акценты в секстолях', en: 'Sextuplet-feel accents' },
    level: 5,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 80, start: 90, max: 150 },
    bars: [
      'R> L R L R L R> L R L R L',
      'R L> R L R L R L> R L R L',
      'R L R> L R L R L R> L R L',
      'R> L R> L R> L R> L R> L R> L',
      'R> L L R> L L R> L L R> L L',
      'L> R R L> R R L> R R L> R R',
      'R> L R R L L R> L R R L L',
      'R> l r L> r l R> l r L> r l',
      'R> L R L R L R> L R L R L',
      'R L> R L R L R L> R L R L',
      'R L R> L R L R L R> L R L',
      'R> L R L R L B> - - - - -',
    ],
    form: 'A B C D E F G H A B C I',
    notes: {
      ru: 'Быстрые триоли одиночными на высоком темпе: триоли при 150 — это секстоли при 75, если считать вдвое медленнее. Акцент сдвигается на первые три позиции, потом стоит через ноту, потом группы с двойкой и парадиддл-диддл. Тренирует акценты на скорости и выносливость обеих рук. Это предельный этюд: работай 30–40 секунд, затем пауза.',
      en: 'Fast triplet singles at a high tempo, so triplets at 150 equal sextuplets at 75, felt in half time. The accent shifts through the first three positions, then lands on every other note, then come groups with a double and paradiddle-diddles. It trains accents at speed and endurance in both hands. This is a limit etude: work 30–40 seconds, then rest.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-5-left-funk',
    title: { ru: 'Левый фанк', en: 'Left-hand funk' },
    level: 5,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 60, start: 70, max: 115 },
    bars: [
      'l r l R> l r L> r l r l R> l r L> r',
      'L> r l r l R> l r L> r l R> l r l r',
      'L> r l l r l r r L> r l l r l r r',
      'L> R L> R l r l r L> R L> R l r l r',
      'l r l R> l r L> r l r l R> l r L> r',
      'L> r l r l R> l r L> r l R> l r l r',
      'L> r l l R> l r r L> r l l R> l r r',
      'L> r l r l R> l r L> r L> r B> - - -',
    ],
    form: 'A B C D A B E F',
    notes: {
      ru: 'Шестнадцатые от левой с призрачными нотами и синкопированными акцентами обеих рук, как партия малого в фанке. Тренирует быструю смену громкости у слабой руки. Призрачные почти не слышны, акценты резкие. Ведёт левая весь этюд, поэтому подходы короткие.',
      en: 'Sixteenths led by the left, with ghost notes and syncopated accents in both hands, like a funk snare part. It trains fast volume changes in the weaker hand. Ghost notes are barely audible, accents are sharp. The left leads the whole etude, so keep sets short.',
    },
  },
  {
    kind: 'pad',
    id: 'pad-5-double-sprint',
    title: { ru: 'Спринт на двойках', en: 'Double-stroke sprint' },
    level: 5,
    origin: 'original',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 60, start: 75, max: 130 },
    bars: [
      'R R> L L> R R> L L> R R> L L> R R> L L>',
      'R> R L> L R> R L> L R> R L> L R> R L> L',
      'R L L R R L L R R L L R R L L R',
      'L R R L L R R L L R R L L R R L',
      'R R L L R R L L R R L L R R L L',
      'L L R R L L R R L L R R L L R R',
      'R R> L L> R R> L L> R R> L L> R R> L L>',
      'R R L L R R L L R R L L R> - L> -',
    ],
    form: 'A B C D E F A G',
    notes: {
      ru: 'Двойки шестнадцатыми с акцентом на втором ударе, потом на первом, потом смещённые на шестнадцатую. Акцент на втором ударе левой — главная проверка того, что вторая нота играется кистью, а не пальцами снизу. Тренирует открытую дробь на скорости. Короткие подходы, при зажиме сразу пауза.',
      en: 'Sixteenth-note doubles accented on the second stroke, then on the first, then shifted by a sixteenth. Accenting the second left stroke is the real test that the second note comes from the wrist, not the fingers pushing from below. It trains an open double-stroke roll at speed. Keep sets short and rest at the first sign of tension.',
    },
  },

  // ═════════════ Пэд: общественное достояние ═════════════
  {
    kind: 'pad',
    id: 'pd-strube-flam-accent',
    title: { ru: 'Флэм-акцент (Strube, 1869)', en: 'The Flam Accent (Strube, 1869)' },
    level: 3,
    origin: 'public-domain',
    source:
      "Gardiner A. Strube, «Strube's Drum and Fife Instructor», New York: D. Appleton & Co., © 1869, изд. 1870. Стр. 27, «Remarks and Explanations», «The Flam Accent», вторая система (6/8). Скан: https://archive.org/details/strubesdrumfifei00stru, страница https://archive.org/download/strubesdrumfifei00stru/page/n20.jpg",
    beatsPerBar: 2,
    subdiv: 3,
    bpm: { min: 50, start: 60, max: 110 },
    bars: ['fR> L R fL> R L', 'fR> L R fL> R L', 'fR> - - - - -'],
    notes: {
      ru: 'Трёхтактный пример рудимента из учебника Страбе. У Страбе правая записана в нижнем промежутке нотного стана, левая в верхнем, флэмы с акцентом. Играй его как образец: флэм на каждой доле, две тихие ноты между ними. Это пример рудимента, а не пьеса, поэтому повторяй его подряд.',
      en: "A three-bar rudiment example from Strube's tutor. Strube writes the right hand in the lower space of the staff and the left in the upper space, and marks the flams with accents. Play it as a model: a flam on every beat, two soft notes between them. It is a rudiment example, not a piece, so repeat it back to back.",
    },
  },
  {
    kind: 'pad',
    id: 'pd-strube-flam-tap',
    title: { ru: 'Флэм-тап (Strube, 1869)', en: 'The Flam Tap (Strube, 1869)' },
    level: 3,
    origin: 'public-domain',
    source:
      "Gardiner A. Strube, «Strube's Drum and Fife Instructor», New York: D. Appleton & Co., © 1869, изд. 1870. Стр. 27, «Remarks and Explanations», «The Flam Tap», первая система (4/4). Скан: https://archive.org/details/strubesdrumfifei00stru, страница https://archive.org/download/strubesdrumfifei00stru/page/n20.jpg",
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 50, start: 60, max: 110 },
    bars: ['fR - R - fL - L -', 'fR R fL L fR R fL L', 'fR - - - - - - -'],
    notes: {
      ru: 'Трёхтактный пример рудимента из учебника Страбе: сначала флэм-тап четвертями, потом восьмыми, в конце один флэм. Четверти здесь записаны как восьмая и пауза, на пэде это то же самое. Акцентов в оригинале нет: тап после флэма ровный и низкий.',
      en: "A three-bar rudiment example from Strube's tutor: the flam tap first in quarter notes, then in eighths, ending on a single flam. Quarter notes are written here as an eighth plus a rest, which sounds the same on a pad. The original has no accents: the tap after each flam is even and low.",
    },
  },

  // ═════════════ Установка: уровень 1 ═════════════
  {
    kind: 'kit',
    id: 'kit-1-rock-eighths',
    title: { ru: 'Рок-восьмые с брейками', en: 'Rock eighths with fills' },
    level: 1,
    origin: 'original',
    style: 'rock/pop',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 70, start: 85, max: 130 },
    bars: [ROCK8_CRASH, ROCK8, ROCK8, ROCK8_FILL_A, ROCK8_CRASH, ROCK8, ROCK8, ROCK8_FILL_B],
    form: 'A A A F1 | A A A F2',
    notes: {
      ru: 'Базовый рок: восьмые на хэте, малый на 2 и 4, бочка на 1 и 3. Брейк в четвёртом такте на малом, в восьмом по томам. Тренирует форму в 8 тактов и возврат на тарелку после брейка. На пэде: хэт правой, малый левой, бочку отстукивай ногой.',
      en: 'Basic rock: eighths on the hi-hat, snare on 2 and 4, kick on 1 and 3. A snare fill in bar 4 and a tom fill in bar 8. It trains an 8-bar form and landing on the crash after a fill. On a pad: hi-hat with the right, snare with the left, tap the kick with your foot.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-1-ballad',
    title: { ru: 'Баллада', en: 'Ballad' },
    level: 1,
    origin: 'original',
    style: 'ballad',
    beatsPerBar: 4,
    subdiv: 2,
    bpm: { min: 60, start: 68, max: 90 },
    bars: [
      BALLAD_VERSE,
      BALLAD_VERSE,
      BALLAD_GROOVE,
      BALLAD_GROOVE,
      BALLAD_GROOVE,
      BALLAD_GROOVE,
      BALLAD_GROOVE,
      BALLAD_FILL,
      BALLAD_CHORUS_CR,
      BALLAD_CHORUS,
      BALLAD_CHORUS,
      BALLAD_END,
    ],
    form: 'Intro 2 · Verse 5 + fill · Chorus 3 · End',
    notes: {
      ru: 'Медленная баллада: вступление только хэт и бочка, куплет тихий, припев на райде с громким малым. Тренирует динамику целой части и терпение на медленном темпе. Самое трудное — не ускоряться в припеве. Удары малого в куплете мягкие, в припеве полные.',
      en: 'A slow ballad: the intro is hi-hat and kick only, the verse is quiet, the chorus moves to the ride with a full snare. It trains dynamics across whole sections and patience at a slow tempo. The hardest part is not speeding up in the chorus. Snare hits are soft in the verse and full in the chorus.',
    },
  },

  // ═════════════ Установка: уровень 2 ═════════════
  {
    kind: 'kit',
    id: 'kit-2-disco',
    title: { ru: 'Диско: бочка на каждую долю', en: 'Disco: four on the floor' },
    level: 2,
    origin: 'original',
    style: 'disco',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 90, start: 100, max: 120 },
    bars: [DISCO_CRASH, DISCO, DISCO, DISCO_FILL, DISCO_CRASH, DISCO_16, DISCO_16, DISCO_FILL],
    form: 'A A A F | A B B F',
    notes: {
      ru: 'Общий диско-грув: бочка на каждую долю, открытый хэт на «и», малый на 2 и 4. Это не партия с записи, а заготовка для репетиций «I Will Survive» с ансамблем. Тренирует ровную бочку и открытие хэта точно между долями. Во второй половине хэт шестнадцатыми.',
      en: 'A generic disco groove: kick on every beat, open hi-hat on the "and", snare on 2 and 4. It is not the drum part from the record, but a template for rehearsing "I Will Survive" with the ensemble. It trains a steady kick and opening the hi-hat exactly between beats. The second half has sixteenths on the hi-hat.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-2-half-time',
    title: { ru: 'Half-time', en: 'Half-time' },
    level: 2,
    origin: 'original',
    style: 'half-time',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 70, start: 80, max: 120 },
    bars: [HALF_CRASH, HALF, HALF, HALF_B, HALF, HALF, HALF_B, HALF_FILL],
    form: 'A A A B A A B F',
    notes: {
      ru: 'Малый только на третью долю: ощущение вдвое медленнее, чем у хэта. Тренирует длинную паузу между ударами малого и точную бочку на шестнадцатых. Не торопи третью долю: она должна лечь тяжело. В восьмом такте брейк шестнадцатыми.',
      en: 'Snare only on beat 3: it feels half as fast as the hi-hat. It trains the long gap between snare hits and an accurate kick on sixteenths. Do not rush beat 3: it should land heavy. Bar 8 is a sixteenth-note fill.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-2-pop-syncopated',
    title: { ru: 'Поп с синкопой', en: 'Syncopated pop' },
    level: 2,
    origin: 'original',
    style: 'rock/pop',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 80, start: 90, max: 125 },
    bars: [POP_CRASH, POP, POP, POP_B, POP, POP, POP_B, POP_FILL, POP_CRASH, POP, POP, POP_B, POP, POP, POP_B, POP_FILL],
    form: '(A A A B A A B F) ×2',
    notes: {
      ru: 'Поп-грув с синкопой бочки на последней шестнадцатой второй доли. Шестнадцать тактов, два одинаковых квадрата. Тренирует точную бочку на шестнадцатых при ровных восьмых хэта. Брейк в конце каждого квадрата шестнадцатыми по малому и томам.',
      en: 'A pop groove with a syncopated kick on the last sixteenth of beat 2. Sixteen bars, two identical eight-bar blocks. It trains an accurate sixteenth-note kick under even hi-hat eighths. Each block ends with a sixteenth-note fill across snare and toms.',
    },
  },

  // ═════════════ Установка: уровень 3 ═════════════
  {
    kind: 'kit',
    id: 'kit-3-shuffle',
    title: { ru: 'Шаффл', en: 'Shuffle' },
    level: 3,
    origin: 'original',
    style: 'shuffle',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 80, start: 95, max: 140 },
    bars: [SHUF_CRASH, SHUF, SHUF, SHUF_B, SHUF, SHUF, SHUF_B, SHUF_FILL, SHUF_CRASH, SHUF, SHUF, SHUF_B],
    form: 'A A A B A A B F | A A A B',
    notes: {
      ru: 'Шаффл на триольной сетке: хэт играет первую и третью триоль каждой доли. Тренирует свинговое чувство и малый на 2 и 4 поверх шаффла. Брейк триолями по малому и томам. Средняя триоль пустая, не заполняй её.',
      en: 'A shuffle on a triplet grid: the hi-hat plays the first and third triplet of each beat. It trains swing feel and a backbeat on 2 and 4 over the shuffle. The fill runs in triplets over snare and toms. The middle triplet is empty, do not fill it.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-3-funk-ghosts',
    title: { ru: 'Фанк с призрачными', en: 'Funk with ghost notes' },
    level: 3,
    origin: 'original',
    style: 'funk',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 70, start: 85, max: 110 },
    bars: [FUNK_CRASH, FUNK, FUNK, FUNK_OPEN, FUNK, FUNK, FUNK_OPEN, FUNK_FILL],
    form: 'A A A B A A B F',
    notes: {
      ru: 'Фанковый грув: восьмые на хэте, громкий малый на 2 и 4 и тихие призрачные удары левой между ними. Тренирует две громкости в левой руке, как на этюдах уровня 3. Призрачные почти не слышны, бэкбит полный. В четвёртом такте хэт открывается на последней восьмой.',
      en: 'A funk groove: hi-hat eighths, a loud snare on 2 and 4, and quiet left-hand ghost notes between. It trains two volume levels in the left hand, like the level 3 etudes. Ghost notes are barely audible, the backbeat is full. In bar 4 the hi-hat opens on the last eighth.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-3-swing-ride',
    title: { ru: 'Свинг на райде', en: 'Swing ride' },
    level: 3,
    origin: 'original',
    style: 'jazz/swing',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 90, start: 110, max: 170 },
    bars: [SWING, SWING, SWING_C1, SWING_C2, SWING, SWING_C3, SWING_C1, SWING_FILL, SWING, SWING_C2, SWING_C3, SWING_END],
    form: 'A A B C A D B F | A C D End',
    notes: {
      ru: 'Джазовый райд «дин, дин-да, дин, дин-да» на триольной сетке, хэт ногой на 2 и 4, бочка очень тихо на все доли. Малый иногда отвечает короткими ударами между долями. Тренирует свинговый райд и независимость левой. Компинг малого тихий, райд ведёт.',
      en: 'A jazz ride "ding, ding-a, ding, ding-a" on a triplet grid, hi-hat foot on 2 and 4, the kick feathered very quietly on every beat. The snare answers now and then with short off-beat hits. It trains the swing ride pattern and left-hand independence. The snare comping is quiet; the ride leads.',
    },
  },

  // ═════════════ Установка: уровень 4 ═════════════
  {
    kind: 'kit',
    id: 'kit-4-linear-funk',
    title: { ru: 'Линейный фанк', en: 'Linear funk' },
    level: 4,
    origin: 'original',
    style: 'funk',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 70, start: 80, max: 110 },
    bars: [LINEAR_CRASH, LINEAR, LINEAR, LINEAR_B, LINEAR, LINEAR, LINEAR_B, LINEAR_FILL],
    form: 'A A A B A A B F',
    notes: {
      ru: 'Линейный грув: в каждой шестнадцатой звучит только один голос. Хэт, малый и бочка складываются в одну непрерывную линию. Тренирует координацию и точность шестнадцатых без опоры на одновременные удары. Сначала медленно и по голосам, потом вместе.',
      en: 'A linear groove: only one voice sounds on each sixteenth. Hi-hat, snare and kick add up to one continuous line. It trains coordination and sixteenth-note accuracy without unison hits to lean on. Start slowly voice by voice, then put it together.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-4-jazz-trading',
    title: { ru: 'Джаз: компинг и обмены', en: 'Jazz: comping and trading' },
    level: 4,
    origin: 'original',
    style: 'jazz/swing',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 110, start: 130, max: 200 },
    bars: [JAZZ_A, JAZZ_B, JAZZ_C, JAZZ_D, JAZZ_A, JAZZ_C, JAZZ_TRADE, JAZZ_TRADE_B, JAZZ_B, JAZZ_D, JAZZ_A, JAZZ_C, JAZZ_TRADE, JAZZ_TRADE_B, JAZZ_A, SWING_END],
    form: 'Comp 6 · Trade 2 · Comp 4 · Trade 2 · Comp · End',
    notes: {
      ru: 'Свинг на райде с компингом малого и бочки, затем два такта соло («обмен») и снова компинг. Тренирует быстрый райд, свободный компинг и возврат в грув после соло без потери формы. В тактах соло хэт ногой продолжает идти на 2 и 4.',
      en: 'A swing ride with snare and kick comping, then two bars of solo (a "trade") and back to comping. It trains a fast ride, loose comping and getting back into the groove after a solo without losing the form. During the solo bars the hi-hat foot keeps going on 2 and 4.',
    },
  },

  // ═════════════ Установка: уровень 5 ═════════════
  {
    kind: 'kit',
    id: 'kit-5-half-time-shuffle',
    title: { ru: 'Half-time шаффл', en: 'Half-time shuffle' },
    level: 5,
    origin: 'original',
    style: 'shuffle',
    beatsPerBar: 4,
    subdiv: 3,
    bpm: { min: 70, start: 80, max: 100 },
    bars: [HTS_CRASH, HTS, HTS, HTS_B, HTS, HTS, HTS_OPEN, HTS_FILL, HTS_CRASH, HTS_B, HTS, HTS_B, HTS, HTS_B, HTS_OPEN, HTS_FILL_B],
    form: 'A A A B A A C F | A B A B A B C F2',
    notes: {
      ru: 'Шаффл, где малый звучит только на третьей доле, а между ударами хэта стоят призрачные ноты левой. Тренирует триольные призрачные ноты, тяжёлую третью долю и долгую форму в 16 тактов. Самое трудное — держать призрачные тихими, когда рука устаёт.',
      en: 'A shuffle where the snare backbeat sits only on beat 3, with left-hand ghost notes between the hi-hat strokes. It trains triplet ghost notes, a heavy beat 3 and a long 16-bar form. The hardest part is keeping the ghosts quiet as the hand tires.',
    },
  },
  {
    kind: 'kit',
    id: 'kit-5-disco-funk',
    title: { ru: 'Диско-фанк', en: 'Disco-funk' },
    level: 5,
    origin: 'original',
    style: 'disco',
    beatsPerBar: 4,
    subdiv: 4,
    bpm: { min: 100, start: 110, max: 125 },
    bars: [DF_CRASH, DF, DF, DF_B, DF, DF, DF_B, DF_FILL, DF_CRASH, DF_B, DF, DF_B, DF_BREAK, DF_BREAK, DF_B, DF_FILL_B],
    form: 'A A A B A A B F | A B A B Break Break B F2',
    notes: {
      ru: 'Диско на шестнадцатых: хэт одной рукой с открытием на последней шестнадцатой, бочка на каждую долю, призрачные малого. Подходит как продвинутая версия для «I Will Survive», но это не партия с записи. В тактах 13–14 брейк без бочки на долю. Тренирует скорость правой и призрачные левой одновременно.',
      en: 'Sixteenth-note disco: one-handed hi-hat opening on the last sixteenth, kick on every beat, snare ghost notes. It works as an advanced version for "I Will Survive", but it is not the drum part from the record. Bars 13–14 are a break with no kick on every beat. It trains right-hand speed and left-hand ghosts at the same time.',
    },
  },
];
