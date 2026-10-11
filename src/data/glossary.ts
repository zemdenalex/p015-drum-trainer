import type { GlossaryEntry, Picture } from './content-types';

// Глоссарий. Рисунки (pattern) записаны в нотации src/lib/pattern.ts:
// R / L — удары, B — обе руки, - — пауза, r / l — тихая нота, R> — акцент, fR — флэм.
// Картинки — только у физических предметов (установка, палочка, хваты).

const pic = (id: string, ru: string, en: string): Picture => ({
  id,
  src: `img/glossary/${id}.webp`,
  alt: { ru, en },
});

export const GLOSSARY: GlossaryEntry[] = [
  // ───────────── Установка ─────────────
  {
    id: 'snare',
    term: { ru: 'Малый барабан', en: 'Snare drum' },
    aka: ['snare', 'рабочий барабан', 'снейр'],
    category: 'kit',
    definition: {
      ru: 'Главный барабан установки, стоит между коленями. Под нижним пластиком натянуты металлические струны (подструнник), отсюда сухой треск. На нём играют бэкбит и большинство рудиментов; пэд имитирует именно его.',
      en: 'The central drum of the kit, set between the knees. Metal wires (snares) under the bottom head give its crisp crack. It carries the backbeat and most rudiments; a practice pad stands in for it.',
    },
    picture: pic('snare', 'Малый барабан с подструнником снизу', 'Snare drum with snare wires underneath'),
  },
  {
    id: 'bass-drum',
    term: { ru: 'Бас-бочка', en: 'Bass drum' },
    aka: ['kick', 'бочка', 'большой барабан'],
    category: 'kit',
    definition: {
      ru: 'Самый большой барабан, лежит на боку на полу. Играется ногой через педаль и даёт низ ритма, обычно на сильные доли.',
      en: 'The largest drum, lying on its side on the floor. Played with the foot via a pedal; it supplies the low end of the beat, usually on strong beats.',
    },
    picture: pic('bass-drum', 'Бас-бочка с педалью', 'Bass drum with pedal'),
  },
  {
    id: 'hi-hat',
    term: { ru: 'Хай-хэт', en: 'Hi-hat' },
    aka: ['hi-hat', 'хэт', 'чарльстон'],
    category: 'kit',
    definition: {
      ru: 'Две тарелки на стойке, одна над другой. Педаль сводит и разводит их, поэтому хай-хэт звучит по-разному: закрытый, открытый, ногой.',
      en: 'Two cymbals on a stand, one above the other. A pedal brings them together or apart, so the hi-hat has several sounds: closed, open, foot.',
    },
    picture: pic('hi-hat', 'Хай-хэт на стойке с педалью', 'Hi-hat on its stand with pedal'),
  },
  {
    id: 'hi-hat-closed',
    term: { ru: 'Закрытый хай-хэт', en: 'Closed hi-hat' },
    category: 'kit',
    definition: {
      ru: 'Педаль нажата, тарелки сжаты. Короткий сухой «тц». Основа большинства грувов.',
      en: 'Pedal down, cymbals pressed together. A short, tight "chick". The basis of most grooves.',
    },
    picture: pic('hi-hat-closed', 'Закрытый хай-хэт: тарелки сомкнуты', 'Closed hi-hat: cymbals pressed together'),
  },
  {
    id: 'hi-hat-open',
    term: { ru: 'Открытый хай-хэт', en: 'Open hi-hat' },
    category: 'kit',
    definition: {
      ru: 'Педаль отпущена, между тарелками зазор 1–2 см. Длинный шипящий звук, часто как акцент перед закрытием.',
      en: 'Pedal released, a 1–2 cm gap between the cymbals. A long sizzling sound, often an accent before closing.',
    },
    picture: pic('hi-hat-open', 'Открытый хай-хэт: зазор между тарелками', 'Open hi-hat: gap between the cymbals'),
  },
  {
    id: 'hi-hat-foot',
    term: { ru: 'Хай-хэт ногой', en: 'Hi-hat foot' },
    aka: ['foot chick', 'педаль хэта'],
    category: 'kit',
    definition: {
      ru: 'Звук от одного нажатия педали без удара палочкой: короткий «чк». Часто на 2 и 4 в джазе.',
      en: 'The sound of pressing the pedal alone, without a stick: a short "chk". Often on 2 and 4 in jazz.',
    },
    picture: pic('hi-hat-foot', 'Нога нажимает педаль хай-хэта', 'Foot pressing the hi-hat pedal'),
  },
  {
    id: 'ride',
    term: { ru: 'Райд', en: 'Ride cymbal' },
    aka: ['ride', 'райд-тарелка'],
    category: 'kit',
    definition: {
      ru: 'Большая тарелка (обычно 20–22 дюйма) справа. На ней держат ровный ритм вместо хай-хэта, особенно в джазе и в припевах.',
      en: 'A large cymbal (usually 20–22 inches) on the right. Used to keep a steady pattern instead of the hi-hat, especially in jazz and choruses.',
    },
    picture: pic('ride', 'Райд-тарелка на стойке', 'Ride cymbal on its stand'),
  },
  {
    id: 'crash',
    term: { ru: 'Крэш', en: 'Crash cymbal' },
    aka: ['crash', 'крэш-тарелка'],
    category: 'kit',
    definition: {
      ru: 'Тарелка для ярких акцентов, обычно в начале фразы вместе с бочкой. Звук взрывной и быстро затухает.',
      en: 'A cymbal for bright accents, usually at the start of a phrase together with the bass drum. Explosive sound that decays quickly.',
    },
    picture: pic('crash', 'Крэш-тарелка на стойке', 'Crash cymbal on its stand'),
  },
  {
    id: 'tom',
    term: { ru: 'Том', en: 'Tom' },
    aka: ['rack tom', 'подвесной том', 'альт'],
    category: 'kit',
    definition: {
      ru: 'Барабан без подструнника, крепится над бас-бочкой. Обычно их один-два, звучат выше напольного. Основа сбивок.',
      en: 'A drum without snares, mounted above the bass drum. Usually one or two, pitched higher than the floor tom. The core of fills.',
    },
    picture: pic('tom', 'Подвесной том над бас-бочкой', 'Rack tom mounted above the bass drum'),
  },
  {
    id: 'floor-tom',
    term: { ru: 'Напольный том', en: 'Floor tom' },
    aka: ['флор-том', 'бас-том'],
    category: 'kit',
    definition: {
      ru: 'Крупный том на ножках, стоит справа от стула. Самый низкий из томов.',
      en: 'A large tom on legs, standing to the right of the seat. The lowest of the toms.',
    },
    picture: pic('floor-tom', 'Напольный том на трёх ножках', 'Floor tom on three legs'),
  },
  {
    id: 'throne',
    term: { ru: 'Стул барабанщика', en: 'Drum throne' },
    aka: ['throne', 'трон'],
    category: 'kit',
    definition: {
      ru: 'Круглое сиденье без спинки с регулировкой высоты. Высота подбирается так, чтобы бёдра шли чуть вниз от таза к коленям.',
      en: 'A round, backless, height-adjustable seat. Set it so the thighs slope slightly down from hips to knees.',
    },
    picture: pic('throne', 'Стул барабанщика с регулировкой высоты', 'Height-adjustable drum throne'),
  },
  {
    id: 'pedal',
    term: { ru: 'Педаль', en: 'Bass drum pedal' },
    aka: ['kick pedal'],
    category: 'kit',
    definition: {
      ru: 'Механизм с колотушкой: нажатие стопы бьёт колотушкой по бас-бочке. Пружина возвращает её обратно.',
      en: 'A mechanism with a beater: pressing with the foot swings the beater into the bass drum, and a spring brings it back.',
    },
    picture: pic('pedal', 'Педаль бас-бочки с колотушкой', 'Bass drum pedal with beater'),
  },
  {
    id: 'practice-pad',
    term: { ru: 'Тренировочный пэд', en: 'Practice pad' },
    aka: ['pad', 'пэд'],
    category: 'kit',
    definition: {
      ru: 'Резиновая или силиконовая площадка на деревянной основе. Тихо, честно показывает отскок и ровность рук. Ставится на стойку или колени, лучше на стойку.',
      en: 'A rubber or gum surface on a wooden base. Quiet, and honest about rebound and evenness. Goes on a stand or the lap; a stand is better.',
    },
    picture: pic('practice-pad', 'Круглый тренировочный пэд на стойке', 'Round practice pad on a stand'),
  },
  {
    id: 'drum-head',
    term: { ru: 'Пластик', en: 'Drumhead' },
    aka: ['head', 'мембрана'],
    category: 'kit',
    definition: {
      ru: 'Натянутая плёнка, по которой бьют. От натяжения зависит высота звука и сила отскока.',
      en: 'The stretched film you strike. Its tension sets the pitch and how much rebound you get.',
    },
    picture: pic('drum-head', 'Пластик барабана с обручем', 'Drumhead with its hoop'),
  },
  {
    id: 'rim',
    term: { ru: 'Обод', en: 'Rim' },
    aka: ['обруч', 'hoop'],
    category: 'kit',
    definition: {
      ru: 'Металлический или деревянный обруч по краю барабана, держит пластик. По нему играют римшот и кросс-стик.',
      en: 'The metal or wooden hoop around the edge of the drum that holds the head. Used for rimshots and cross-stick.',
    },
    picture: pic('rim', 'Обод малого барабана крупным планом', 'Close-up of a snare drum rim'),
  },

  // ───────────── Палочка ─────────────
  {
    id: 'stick-tip',
    term: { ru: 'Головка палочки', en: 'Stick tip' },
    aka: ['tip', 'кончик'],
    category: 'stick',
    definition: {
      ru: 'Утолщение на конце, которым бьют. Форма (капля, бочонок, шар) и материал (дерево, нейлон) меняют звук на тарелках.',
      en: 'The bead at the end you strike with. Its shape (teardrop, barrel, round) and material (wood, nylon) change the sound on cymbals.',
    },
    picture: pic('stick-tip', 'Головка палочки крупным планом', 'Close-up of a stick tip'),
  },
  {
    id: 'stick-shoulder',
    term: { ru: 'Плечо палочки', en: 'Stick shoulder' },
    aka: ['shoulder', 'сужение'],
    category: 'stick',
    definition: {
      ru: 'Участок, где палочка сужается к головке. По нему бьют по краю хай-хэта и крэша.',
      en: 'The section where the stick tapers toward the tip. Used to hit the edge of the hi-hat and crash.',
    },
    picture: pic('stick-shoulder', 'Плечо палочки: сужение к головке', 'Stick shoulder: the taper to the tip'),
  },
  {
    id: 'stick-shaft',
    term: { ru: 'Тело палочки', en: 'Stick shaft' },
    aka: ['shaft'],
    category: 'stick',
    definition: {
      ru: 'Ровная цилиндрическая часть. Здесь же точка опоры, примерно на трети от хвоста.',
      en: 'The straight cylindrical part. The fulcrum sits here, about a third from the butt.',
    },
    picture: pic('stick-shaft', 'Тело палочки с отмеченной точкой опоры', 'Stick shaft with the fulcrum point marked'),
  },
  {
    id: 'stick-butt',
    term: { ru: 'Хвост палочки', en: 'Stick butt' },
    aka: ['butt', 'толстый конец'],
    category: 'stick',
    definition: {
      ru: 'Толстый конец за ладонью. При хорошем хвате он свободно ходит вверх-вниз и не упирается в запястье.',
      en: 'The thick end behind the hand. With a good grip it moves up and down freely and does not press into the wrist.',
    },
    picture: pic('stick-butt', 'Хвост палочки за ладонью', 'Stick butt behind the hand'),
  },
  {
    id: 'stick-sizes',
    term: { ru: 'Размеры палочек', en: 'Stick sizes' },
    aka: ['7A', '5A', '5B', '2B'],
    category: 'stick',
    definition: {
      ru: 'Буквенно-цифровая маркировка толщины и веса. 7A — тонкие и лёгкие, для тихой игры и джаза. 5A — самый ходовой средний размер. 5B — толще и тяжелее, для рока и пэда. 2B — толстые и тяжёлые, для силы и занятий. Чем меньше цифра, тем толще палочка.',
      en: 'A letter-number code for thickness and weight. 7A: thin and light, for soft playing and jazz. 5A: the most common middle size. 5B: thicker and heavier, for rock and pad work. 2B: thick and heavy, for power and practice. The lower the number, the thicker the stick.',
    },
    picture: pic('stick-sizes', 'Четыре палочки рядом: 7A, 5A, 5B, 2B по толщине', 'Four sticks side by side: 7A, 5A, 5B, 2B by thickness'),
  },

  // ───────────── Удары ─────────────
  {
    id: 'full-stroke',
    term: { ru: 'Полный удар', en: 'Full stroke' },
    aka: ['удар с отскоком', 'legato stroke'],
    category: 'stroke',
    definition: {
      ru: 'Старт высоко, финиш высоко: палочка отскакивает и возвращается на исходную высоту. Повторяющиеся полные удары — ровные громкие ноты.',
      en: 'Starts high, ends high: the stick rebounds back to its starting height. Repeated full strokes give even loud notes.',
    },
    pattern: 'R> R> R> R>',
    subdiv: 1,
  },
  {
    id: 'down-stroke',
    term: { ru: 'Удар вниз', en: 'Down stroke' },
    aka: ['даун-строк', 'controlled stroke'],
    category: 'stroke',
    definition: {
      ru: 'Старт высоко, финиш низко: после акцента палочка останавливается в 2–5 см от пэда, готовая к тихим нотам.',
      en: 'Starts high, ends low: after the accent the stick stops 2–5 cm above the pad, ready for quiet notes.',
    },
    pattern: 'R> r r r',
    subdiv: 4,
  },
  {
    id: 'tap-stroke',
    term: { ru: 'Тап', en: 'Tap stroke' },
    aka: ['tap'],
    category: 'stroke',
    definition: {
      ru: 'Старт низко, финиш низко: маленький тихий удар с отскоком с высоты 3–5 см.',
      en: 'Starts low, ends low: a small, quiet rebound stroke from 3–5 cm.',
    },
    pattern: 'r l r l',
    subdiv: 4,
  },
  {
    id: 'up-stroke',
    term: { ru: 'Удар вверх', en: 'Up stroke' },
    aka: ['ап-строк'],
    category: 'stroke',
    definition: {
      ru: 'Старт низко, тихий удар, и на отскоке кисть поднимает палочку наверх к следующему акценту. В рисунке это последняя тихая нота перед акцентом.',
      en: 'Starts low, a quiet hit, and on the rebound the wrist lifts the stick high for the next accent. In a pattern it is the last quiet note before an accent.',
    },
    pattern: 'r r r R>',
    subdiv: 4,
  },
  {
    id: 'rebound',
    term: { ru: 'Отскок', en: 'Rebound' },
    category: 'stroke',
    definition: {
      ru: 'Энергия, с которой палочка сама отлетает от пластика. Хорошая техника не мешает отскоку, а использует его. Зажатая рука его гасит.',
      en: 'The energy that sends the stick back off the head by itself. Good technique uses the rebound instead of fighting it. A clamped hand kills it.',
    },
  },
  {
    id: 'ghost-note',
    term: { ru: 'Призрачная нота', en: 'Ghost note' },
    aka: ['ghost', 'гоуст', 'тихая нота'],
    category: 'stroke',
    definition: {
      ru: 'Очень тихая нота с 1–3 см, которую скорее чувствуешь, чем слышишь. Даёт груву плотность. В записи приложения — строчные r и l.',
      en: 'A very quiet note from 1–3 cm, felt more than heard. It fills out a groove. In the app\'s notation it is lowercase r and l.',
    },
    pattern: 'R> l r l R> l r l',
    subdiv: 4,
  },
  {
    id: 'accent',
    term: { ru: 'Акцент', en: 'Accent' },
    category: 'stroke',
    definition: {
      ru: 'Нота громче соседних. Громкость даёт высота палочки, а не сила хвата. В записи — знак > после буквы.',
      en: 'A note louder than its neighbours. Volume comes from stick height, not grip pressure. Notated with > after the letter.',
    },
    pattern: 'R> L R L R> L R L',
    subdiv: 4,
  },
  {
    id: 'rimshot',
    term: { ru: 'Римшот', en: 'Rimshot' },
    category: 'stroke',
    definition: {
      ru: 'Одновременный удар по пластику и ободу. Громкий, звонкий, «стреляющий» бэкбит.',
      en: 'Hitting the head and the rim at the same time. A loud, ringing, cracking backbeat.',
    },
  },
  {
    id: 'cross-stick',
    term: { ru: 'Кросс-стик', en: 'Cross-stick' },
    aka: ['side stick', 'по ободу'],
    category: 'stroke',
    definition: {
      ru: 'Палочка лежит на пластике, ладонь прижимает её, и по ободу бьёт хвост. Сухой деревянный щелчок для баллад и босановы.',
      en: 'The stick lies across the head under the palm and the butt clicks on the rim. A dry woody click for ballads and bossa nova.',
    },
  },
  {
    id: 'buzz-stroke',
    term: { ru: 'Базз-удар', en: 'Buzz stroke' },
    aka: ['press roll', 'многоударный удар'],
    category: 'stroke',
    definition: {
      ru: 'Палочку слегка прижимают к пластику, и она делает много мелких отскоков подряд. Из таких ударов строится плотная дробь.',
      en: 'The stick is pressed lightly into the head so it makes many small bounces in a row. Buzz strokes make up a closed roll.',
    },
  },

  // ───────────── Рудименты ─────────────
  {
    id: 'single-stroke-roll',
    term: { ru: 'Одиночная дробь', en: 'Single stroke roll' },
    aka: ['singles', 'одиночные удары'],
    category: 'rudiment',
    definition: {
      ru: 'Руки чередуются по одному удару. Самый базовый рудимент, проверка ровности рук.',
      en: 'Hands alternate one stroke each. The most basic rudiment and a test of evenness.',
    },
    pattern: 'R L R L R L R L',
    subdiv: 4,
  },
  {
    id: 'double-stroke-roll',
    term: { ru: 'Двойная дробь', en: 'Double stroke roll' },
    aka: ['doubles', 'двойки', 'мама-папа'],
    category: 'rudiment',
    definition: {
      ru: 'По два удара каждой рукой. Второй удар идёт от отскока, а не от пальцев снизу. Обе ноты должны быть одинаковыми.',
      en: 'Two strokes per hand. The second comes from the rebound, not from the fingers pushing from below. Both notes should match.',
    },
    pattern: 'R R L L R R L L',
    subdiv: 4,
  },
  {
    id: 'five-stroke-roll',
    term: { ru: 'Пятиударная дробь', en: 'Five stroke roll' },
    category: 'rudiment',
    definition: {
      ru: 'Две двойки и акцентированный одиночный удар в конце.',
      en: 'Two doubles and an accented single at the end.',
    },
    pattern: 'R R L L R> - - -',
    subdiv: 4,
  },
  {
    id: 'seven-stroke-roll',
    term: { ru: 'Семиударная дробь', en: 'Seven stroke roll' },
    category: 'rudiment',
    definition: {
      ru: 'Три двойки и акцент.',
      en: 'Three doubles and an accent.',
    },
    pattern: 'R R L L R R L> -',
    subdiv: 4,
  },
  {
    id: 'nine-stroke-roll',
    term: { ru: 'Девятиударная дробь', en: 'Nine stroke roll' },
    category: 'rudiment',
    definition: {
      ru: 'Четыре двойки и акцент.',
      en: 'Four doubles and an accent.',
    },
    pattern: 'R R L L R R L L R> - - -',
    subdiv: 4,
  },
  {
    id: 'single-paradiddle',
    term: { ru: 'Парадидл', en: 'Single paradiddle' },
    aka: ['paradiddle'],
    category: 'rudiment',
    definition: {
      ru: 'Два одиночных и одна двойка (па-ра-дид-дл). Ведущая рука меняется каждую группу.',
      en: 'Two singles and a double (pa-ra-did-dle). The leading hand switches every group.',
    },
    pattern: 'R L R R L R L L',
    subdiv: 4,
  },
  {
    id: 'double-paradiddle',
    term: { ru: 'Двойной парадидл', en: 'Double paradiddle' },
    category: 'rudiment',
    definition: {
      ru: 'Четыре одиночных и двойка. Удобно ложится на триоли.',
      en: 'Four singles and a double. Fits naturally into triplets.',
    },
    pattern: 'R L R L R R L R L R L L',
    subdiv: 3,
  },
  {
    id: 'triple-paradiddle',
    term: { ru: 'Тройной парадидл', en: 'Triple paradiddle' },
    category: 'rudiment',
    definition: {
      ru: 'Шесть одиночных и двойка.',
      en: 'Six singles and a double.',
    },
    pattern: 'R L R L R L R R L R L R L R L L',
    subdiv: 4,
  },
  {
    id: 'paradiddle-diddle',
    term: { ru: 'Парадидл-дидл', en: 'Paradiddle-diddle' },
    aka: ['para-diddle-diddle'],
    category: 'rudiment',
    definition: {
      ru: 'Два одиночных и две двойки. Ведущая рука не меняется. Часто играется триолями.',
      en: 'Two singles and two doubles. The leading hand stays the same. Often played as triplets.',
    },
    pattern: 'R L R R L L',
    subdiv: 3,
  },
  {
    id: 'inverted-paradiddle',
    term: { ru: 'Обращённый парадидл', en: 'Inverted paradiddle' },
    category: 'rudiment',
    definition: {
      ru: 'Парадидл, начатый с двойки. Двойка на сильной доле — хорошая проверка второй ноты.',
      en: 'A paradiddle that starts with the double. The double on the strong beat is a good test of the second note.',
    },
    pattern: 'R R L R L L R L',
    subdiv: 4,
  },
  {
    id: 'flam',
    term: { ru: 'Флэм', en: 'Flam' },
    aka: ['форшлаг'],
    category: 'rudiment',
    definition: {
      ru: 'Тихая грейс-нота одной рукой чуть раньше основной ноты другой. Звучит как одна «толстая» нота «флэм». В записи — буква f перед основной нотой.',
      en: 'A quiet grace note in one hand just before the main note in the other. Sounds like one fat note, "flam". Notated as f before the main note.',
    },
    pattern: 'fR fL',
    subdiv: 2,
  },
  {
    id: 'flam-tap',
    term: { ru: 'Флэм-тап', en: 'Flam tap' },
    category: 'rudiment',
    definition: {
      ru: 'Флэм и тап той же рукой, затем то же с другой. Учит быстро опускать палочку после акцента.',
      en: 'A flam and a tap on the same hand, then the other side. Teaches dropping the stick low right after an accent.',
    },
    pattern: 'fR R fL L',
    subdiv: 4,
  },
  {
    id: 'flam-accent',
    term: { ru: 'Флэм-акцент', en: 'Flam accent' },
    category: 'rudiment',
    definition: {
      ru: 'Флэм и два одиночных удара в триоли. Флэм каждый раз с другой руки.',
      en: 'A flam and two singles as a triplet. The flam alternates hands.',
    },
    pattern: 'fR L R fL R L',
    subdiv: 3,
  },
  {
    id: 'flamacue',
    term: { ru: 'Флэмакью', en: 'Flamacue' },
    category: 'rudiment',
    definition: {
      ru: 'Флэм, акцент на второй ноте, ещё две ноты и флэм на следующую долю. Учит ставить акцент не на сильную долю.',
      en: 'A flam, an accent on the second note, two more notes and a flam on the next beat. Teaches accenting off the beat.',
    },
    pattern: 'fR L> R L fR - - -',
    subdiv: 4,
  },
  {
    id: 'drag',
    term: { ru: 'Драг', en: 'Drag' },
    aka: ['ruff (в части школ)'],
    category: 'rudiment',
    definition: {
      ru: 'Две тихие грейс-ноты одной рукой (двойка) перед основной нотой другой. Как флэм, только вместо одной грейс-ноты — двойка. Записью приложения грейс-двойку не передать, поэтому рисунка нет.',
      en: 'Two quiet grace notes on one hand (a double) before the main note on the other. Like a flam, but with a double instead of one grace note. The app\'s notation cannot show grace doubles, so no pattern is given.',
    },
  },
  {
    id: 'ruff',
    term: { ru: 'Рафф', en: 'Ruff' },
    aka: ['three-stroke ruff'],
    category: 'rudiment',
    definition: {
      ru: 'Старое название группы из грейс-нот перед основной нотой. Чаще всего так называют драг; в некоторых школах рафф — две одиночные грейс-ноты (L R перед L), а не двойка.',
      en: 'An older name for grace notes before a main note. Most often it means the drag; in some schools a ruff is two single grace notes (L R before L) rather than a double.',
    },
  },

  // ───────────── Ритм и запись ─────────────
  {
    id: 'beat',
    term: { ru: 'Доля', en: 'Beat' },
    category: 'rhythm',
    definition: {
      ru: 'Равномерный пульс музыки, то, что отбиваешь ногой. В размере 4/4 в такте четыре доли.',
      en: 'The steady pulse of the music, what you tap your foot to. In 4/4 there are four beats per bar.',
    },
  },
  {
    id: 'bar',
    term: { ru: 'Такт', en: 'Bar' },
    aka: ['measure'],
    category: 'notation',
    definition: {
      ru: 'Группа долей между тактовыми чертами. Сколько долей в такте, говорит размер.',
      en: 'A group of beats between bar lines. The time signature says how many beats a bar holds.',
    },
  },
  {
    id: 'bpm',
    term: { ru: 'Темп (BPM)', en: 'Tempo (BPM)' },
    aka: ['beats per minute', 'удары в минуту'],
    category: 'rhythm',
    definition: {
      ru: 'Сколько долей в минуту. В приложении темп везде указан в четвертях: 60 BPM — одна четверть в секунду.',
      en: 'Beats per minute. Throughout the app tempo is given in quarter notes: 60 BPM is one quarter note per second.',
    },
  },
  {
    id: 'time-signature',
    term: { ru: 'Размер', en: 'Time signature' },
    aka: ['4/4', '3/4', '6/8'],
    category: 'notation',
    definition: {
      ru: 'Дробь в начале нот: верхняя цифра — сколько долей в такте, нижняя — какая длительность считается долей. 4/4 — четыре четверти.',
      en: 'The fraction at the start of the music: the top number is beats per bar, the bottom is which note value counts as a beat. 4/4 is four quarter notes.',
    },
  },
  {
    id: 'subdivision',
    term: { ru: 'Дробление доли', en: 'Subdivision' },
    category: 'rhythm',
    definition: {
      ru: 'На сколько равных частей делится доля: на 1 (четверти), 2 (восьмые), 3 (триоли) или 4 (шестнадцатые). Метроном может щёлкать каждую часть.',
      en: 'How many equal parts each beat is split into: 1 (quarters), 2 (eighths), 3 (triplets) or 4 (sixteenths). The metronome can click every part.',
    },
  },
  {
    id: 'quarter-note',
    term: { ru: 'Четверть', en: 'Quarter note' },
    category: 'notation',
    definition: {
      ru: 'Нота длиной в одну долю (в 4/4). Счёт: «раз, два, три, четыре».',
      en: 'A note one beat long (in 4/4). Count: "one, two, three, four".',
    },
    pattern: 'R L R L',
    subdiv: 1,
  },
  {
    id: 'eighth-note',
    term: { ru: 'Восьмая', en: 'Eighth note' },
    category: 'notation',
    definition: {
      ru: 'Две ноты на долю. Счёт: «раз-и, два-и».',
      en: 'Two notes per beat. Count: "one-and, two-and".',
    },
    pattern: 'R L R L',
    subdiv: 2,
  },
  {
    id: 'sixteenth-note',
    term: { ru: 'Шестнадцатая', en: 'Sixteenth note' },
    category: 'notation',
    definition: {
      ru: 'Четыре ноты на долю. Счёт: «раз-и-а-и» или «1-e-&-a».',
      en: 'Four notes per beat. Count: "1-e-and-a".',
    },
    pattern: 'R L R L R L R L',
    subdiv: 4,
  },
  {
    id: 'triplet',
    term: { ru: 'Триоль', en: 'Triplet' },
    category: 'rhythm',
    definition: {
      ru: 'Три равные ноты на долю. Счёт: «раз-и-а» или «три-о-ли». При одиночных ударах ведущая рука меняется каждую долю.',
      en: 'Three equal notes per beat. Count: "one-trip-let". With singles the leading hand switches every beat.',
    },
    pattern: 'R L R L R L',
    subdiv: 3,
  },
  {
    id: 'count-in',
    term: { ru: 'Отсчёт', en: 'Count-in' },
    category: 'rhythm',
    definition: {
      ru: 'Один такт щелчков (или «раз, два, три, четыре») перед началом, чтобы войти в темп.',
      en: 'A bar of clicks (or "one, two, three, four") before you start, to lock into the tempo.',
    },
  },
  {
    id: 'groove',
    term: { ru: 'Грув', en: 'Groove' },
    aka: ['бит', 'ритм'],
    category: 'rhythm',
    definition: {
      ru: 'Повторяющийся ритмический рисунок, на котором держится песня, и ощущение, что он «качает».',
      en: 'The repeating pattern a song rests on, and the feel that makes it move.',
    },
    pattern: 'R R B R R R B R',
    subdiv: 2,
  },
  {
    id: 'fill',
    term: { ru: 'Сбивка', en: 'Fill' },
    aka: ['брейк', 'филл'],
    category: 'rhythm',
    definition: {
      ru: 'Короткая фраза (обычно 1–4 доли), которая прерывает грув и ведёт в следующую часть песни.',
      en: 'A short phrase (usually 1–4 beats) that breaks the groove and leads into the next section.',
    },
  },
  {
    id: 'backbeat',
    term: { ru: 'Бэкбит', en: 'Backbeat' },
    category: 'rhythm',
    definition: {
      ru: 'Удар малого барабана на 2 и 4 в размере 4/4. Основа рока, попа и фанка.',
      en: 'The snare on beats 2 and 4 in 4/4. The backbone of rock, pop and funk.',
    },
    pattern: 'R R B R R R B R',
    subdiv: 2,
  },
  {
    id: 'swing',
    term: { ru: 'Свинг', en: 'Swing' },
    category: 'rhythm',
    definition: {
      ru: 'Восьмые играются неровно: первая длиннее, вторая короче, почти как первая и третья нота триоли. Классический рисунок на райде: «динь, динь-да-динь».',
      en: 'Eighth notes played unevenly: the first longer, the second shorter, close to the first and third notes of a triplet. The classic ride pattern: "ding, ding-a-ding".',
    },
    pattern: 'R - - R - R R - - R - R',
    subdiv: 3,
  },
  {
    id: 'shuffle',
    term: { ru: 'Шаффл', en: 'Shuffle' },
    category: 'rhythm',
    definition: {
      ru: 'Ровный триольный рисунок с пропущенной средней нотой на каждой доле: «та-а-та, та-а-та». Блюз и рок-н-ролл.',
      en: 'A steady triplet pattern with the middle note of each beat left out: "ta-a-ta, ta-a-ta". Blues and rock and roll.',
    },
    pattern: 'R - L R - L',
    subdiv: 3,
  },

  // ───────────── Техника ─────────────
  {
    id: 'fulcrum',
    term: { ru: 'Точка опоры', en: 'Fulcrum' },
    aka: ['фулкрум'],
    category: 'technique',
    definition: {
      ru: 'Место хвата, вокруг которого палочка качается: обычно большой и указательный (или средний) палец, примерно на трети от хвоста. Чем она свободнее, тем лучше отскок.',
      en: 'The point of the grip the stick pivots around: usually thumb and index (or middle) finger, about a third from the butt. The freer it is, the better the rebound.',
    },
  },
  {
    id: 'matched-grip',
    term: { ru: 'Симметричный хват', en: 'Matched grip' },
    aka: ['матчед'],
    category: 'technique',
    definition: {
      ru: 'Обе руки держат палочки одинаково, ладонями вниз. Бывает немецким, американским и французским — в зависимости от разворота кисти.',
      en: 'Both hands hold the sticks the same way, palms down. Comes in German, American and French variants depending on hand rotation.',
    },
    picture: pic('matched-grip', 'Обе руки в симметричном хвате над пэдом', 'Both hands in matched grip over a pad'),
  },
  {
    id: 'traditional-grip',
    term: { ru: 'Традиционный хват', en: 'Traditional grip' },
    aka: ['трад', 'джазовый хват'],
    category: 'technique',
    definition: {
      ru: 'Левая рука держит палочку ладонью вверх, в ямке между большим и указательным пальцами; движение идёт от вращения предплечья. Правая — в матчеде. Пришёл от военных барабанов, которые висели на ремне под углом.',
      en: 'The left hand holds the stick palm up in the web between thumb and index, and the motion comes from forearm rotation. The right hand stays matched. It comes from marching drums slung at an angle.',
    },
    picture: pic('traditional-grip', 'Левая рука в традиционном хвате, правая в матчеде', 'Left hand in traditional grip, right hand matched'),
  },
  {
    id: 'german-grip',
    term: { ru: 'Немецкий хват', en: 'German grip' },
    category: 'technique',
    definition: {
      ru: 'Вариант матчеда: ладони смотрят вниз, палочки под углом около 90° друг к другу. Работает в основном кисть, много силы и громкости.',
      en: 'A matched variant: palms face down, sticks at about 90° to each other. Mostly wrist, with plenty of power and volume.',
    },
    picture: pic('german-grip', 'Немецкий хват: ладони вниз, палочки под 90°', 'German grip: palms down, sticks at 90°'),
  },
  {
    id: 'american-grip',
    term: { ru: 'Американский хват', en: 'American grip' },
    category: 'technique',
    definition: {
      ru: 'Вариант матчеда между немецким и французским: кисть развёрнута примерно на 45°. Универсальный хват, с него обычно начинают.',
      en: 'A matched variant between German and French: the hand is rotated about 45°. An all-round grip and the usual starting point.',
    },
    picture: pic('american-grip', 'Американский хват: кисти под 45°', 'American grip: hands at 45°'),
  },
  {
    id: 'french-grip',
    term: { ru: 'Французский хват', en: 'French grip' },
    category: 'technique',
    definition: {
      ru: 'Вариант матчеда: большие пальцы смотрят вверх, ладони друг к другу, палочки почти параллельны. Больше работы пальцев, тонкий контроль на тихой динамике и на тарелках.',
      en: 'A matched variant: thumbs up, palms facing each other, sticks nearly parallel. More finger work, fine control at soft dynamics and on cymbals.',
    },
    picture: pic('french-grip', 'Французский хват: большие пальцы вверх, палочки почти параллельны', 'French grip: thumbs up, sticks nearly parallel'),
  },
  {
    id: 'moeller',
    term: { ru: 'Техника Мёллера', en: 'Moeller technique' },
    aka: ['Moeller method', 'хлыст'],
    category: 'technique',
    definition: {
      ru: 'Хлыстовое движение руки, при котором локоть, предплечье, кисть и палочка двигаются по очереди. Один взмах даёт акцент и несколько тихих нот.',
      en: 'A whip-like arm motion in which elbow, forearm, hand and stick move in sequence. One motion gives an accent and several quiet notes.',
    },
    pattern: 'R> r r L> l l',
    subdiv: 3,
  },
  {
    id: 'free-stroke',
    term: { ru: 'Свободный удар', en: 'Free stroke' },
    category: 'technique',
    definition: {
      ru: 'Удар, после которого палочка без помощи возвращается на исходную высоту. Основа расслабленной игры.',
      en: 'A stroke after which the stick returns to its starting height unaided. The basis of relaxed playing.',
    },
    pattern: 'L L L L',
    subdiv: 1,
  },
  {
    id: 'sticking',
    term: { ru: 'Аппликатура', en: 'Sticking' },
    category: 'notation',
    definition: {
      ru: 'Какой рукой играется каждая нота: R — правой, L — левой. В приложении рисунок записывается буквами через пробел.',
      en: 'Which hand plays each note: R for right, L for left. In the app a pattern is written as letters separated by spaces.',
    },
    pattern: 'R L R R L R L L',
    subdiv: 4,
  },
];
