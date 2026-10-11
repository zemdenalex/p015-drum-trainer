import type { TechniqueTopic } from './content-types';

// Справочник по технике. Текст рассчитан на любую руку: «слабая рука» — та, что отстаёт.
// Только в теме традиционного хвата речь именно о левой: так устроен сам хват.
// Видео проверены 10.10.2026 через YouTube oEmbed (название и канал совпали).

export const TECHNIQUE: TechniqueTopic[] = [
  // ───────────── 1. Хват матчед ─────────────
  {
    id: 'matched-grip',
    title: { ru: 'Симметричный хват (матчед)', en: 'Matched grip setup' },
    intro: {
      ru: 'Обе руки держат палочку одинаково, ладонями вниз. От хвата зависит всё остальное: если палочка зажата, отскока не будет, сколько ни занимайся.',
      en: 'Both hands hold the stick the same way, palms down. Everything else depends on the grip: if the stick is clamped, there is no rebound however much you practise.',
    },
    steps: [
      {
        ru: 'Найди точку баланса: положи палочку на вытянутый указательный палец и сдвигай, пока она не повиснет ровно. Точка опоры будет чуть ближе к толстому концу, примерно на трети длины от него (на палочке 40 см это 13–15 см от торца).',
        en: 'Find the balance point: lay the stick across your extended index finger and slide it until it hangs level. The fulcrum sits a little behind that, about a third of the way from the butt (13–15 cm from the end on a 40 cm stick).',
      },
      {
        ru: 'Возьми палочку в этом месте подушечкой большого пальца и указательным пальцем между первой и второй фалангой. Большой палец лежит вдоль палочки сбоку и смотрит на кончик, а не сверху поперёк.',
        en: 'Hold it at that spot between the pad of your thumb and your index finger, between the first and second joints. The thumb lies flat along the side of the stick pointing at the tip, not across the top.',
      },
      {
        ru: 'Средний, безымянный и мизинец мягко обнимают палочку снизу. Они касаются её, но не сжимают. Между ладонью и палочкой остаётся просвет около сантиметра, туда должен пролезть карандаш.',
        en: 'The middle, ring and little fingers wrap loosely underneath. They touch the stick but do not squeeze. Leave a gap of about 1 cm between the palm and the stick, roughly enough to slide a pencil through.',
      },
      {
        ru: 'Толстый конец выходит из-за ладони на 2–4 см и не упирается в запястье.',
        en: 'The butt sticks out 2–4 cm past the heel of the hand and does not press into the wrist.',
      },
      {
        ru: 'Разверни кисть: тыльная сторона смотрит вверх и чуть наружу, примерно под 45° (так называемый американский вариант). Это компромисс между силой кисти и свободой пальцев.',
        en: 'Rotate the hand so the back faces up and slightly outward, about 45° (the American variant). It balances wrist power with finger freedom.',
      },
      {
        ru: 'Над пэдом палочки образуют букву V с углом 60–90° между ними. Кончики почти сходятся в центре пэда, между ними 2–5 см.',
        en: 'Over the pad the sticks form a V with 60–90° between them. The tips nearly meet in the middle of the pad, 2–5 cm apart.',
      },
      {
        ru: 'Сравни руки: возьми палочки, посмотри сверху и подстрой слабую руку под сильную так, чтобы картинка была зеркальной.',
        en: 'Compare the hands: look down at both and adjust the weaker hand until it mirrors the stronger one.',
      },
    ],
    selfCheck: [
      {
        ru: 'Другой рукой можно легко вытянуть палочку вперёд, и она скользит, а не застревает.',
        en: 'Your other hand can easily slide the stick forward out of the grip; it does not stick.',
      },
      {
        ru: 'Подушечка большого пальца не белеет. Усилие на точке опоры — 2–3 из 10.',
        en: 'The pad of the thumb does not go white. Pressure at the fulcrum is about 2–3 out of 10.',
      },
      {
        ru: 'В зеркале обе кисти развёрнуты одинаково, и локти висят на одной высоте.',
        en: 'In a mirror both hands are rotated the same way and the elbows hang at the same height.',
      },
      {
        ru: 'Под ладонью виден просвет, задние пальцы не прижаты к палочке.',
        en: 'There is visible air under the palm; the back fingers are not pressed against the stick.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Хват слишком близко к хвосту: палочка тяжёлая спереди и «клюёт».',
          en: 'Holding too close to the butt: the stick feels tip-heavy and dives.',
        },
        fix: {
          ru: 'Сдвинь точку опоры на 1–2 см к кончику и сделай тест сброса: палочка должна отскакивать сама.',
          en: 'Move the fulcrum 1–2 cm toward the tip and do the drop test: the stick should bounce on its own.',
        },
      },
      {
        mistake: {
          ru: 'Большой палец лежит сверху поперёк палочки и давит на неё.',
          en: 'The thumb sits across the top and presses down.',
        },
        fix: {
          ru: 'Разверни большой палец вдоль палочки, подушечкой к её боку. Давить вниз не нужно, палочка лежит на указательном.',
          en: 'Turn the thumb to lie along the stick, pad on its side. No downward pressure; the stick rests on the index finger.',
        },
      },
      {
        mistake: {
          ru: 'Палочка зажата в кулаке, просвета под ладонью нет.',
          en: 'The stick is held in a fist with no air under the palm.',
        },
        fix: {
          ru: 'Разожми задние пальцы до лёгкого касания. Пусть пару минут они вообще не трогают палочку, потом верни их по одному.',
          en: 'Open the back fingers to a light touch. For a couple of minutes let them stay off the stick entirely, then bring them back one at a time.',
        },
      },
      {
        mistake: {
          ru: 'Слабая рука развёрнута иначе, чем сильная (например, ладонью к себе).',
          en: 'The weaker hand is rotated differently from the stronger one (for example, palm facing you).',
        },
        fix: {
          ru: 'Поставь обе палочки на пэд и выровняй кисти по сильной руке. Проверяй в зеркале в начале каждого занятия.',
          en: 'Put both sticks on the pad and match the weaker hand to the stronger one. Check in a mirror at the start of every session.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-matched-side',
        src: 'img/tech/tech-matched-side.webp',
        alt: {
          ru: 'Хват матчед сбоку: большой и указательный держат палочку на трети от хвоста, под ладонью просвет',
          en: 'Matched grip from the side: thumb and index hold the stick a third from the butt, air under the palm',
        },
      },
      {
        id: 'tech-matched-top',
        src: 'img/tech/tech-matched-top.webp',
        alt: {
          ru: 'Вид сверху: палочки над пэдом буквой V, кисти под 45°',
          en: 'Top view: sticks over the pad in a V, hands at 45°',
        },
      },
    ],
    videos: [
      {
        title: 'Vic Firth Rudiment Lessons: Grip and Basic Strokes',
        author: 'Vic Firth',
        url: 'https://www.youtube.com/watch?v=4aAE65zt82A',
        lang: 'en',
        note: {
          ru: 'Джон Вутон показывает хват и базовые удары: короткое и точное объяснение.',
          en: 'John Wooton shows the grip and the basic strokes: short and precise.',
        },
      },
      {
        title: 'How to hold your sticks (for the absolute BEGINNER)',
        author: 'Stephen Clark',
        url: 'https://www.youtube.com/watch?v=8HImpAK8e44',
        lang: 'en',
        note: {
          ru: 'Хват за три шага, подробно. Полезно даже не новичку как проверка.',
          en: 'The grip in three steps, in detail. Useful as a check even if you are not a beginner.',
        },
      },
      {
        title: 'Как держать барабанные палочки?',
        author: 'Vorontsov',
        url: 'https://www.youtube.com/watch?v=r4kWA663jSA',
        lang: 'ru',
        note: {
          ru: 'Короткий ролик (shorts) Сергея Воронцова о хвате и популярном мифе про «правильный» хват.',
          en: 'A short by Sergey Vorontsov on the grip and a common myth about the "right" grip (Russian).',
        },
      },
    ],
    relatedExercises: ['relax-drop', 'relax-free-left', 'relax-mirror'],
  },

  // ───────────── 2. Точка опоры ─────────────
  {
    id: 'fulcrum',
    title: { ru: 'Точка опоры (фулкрум)', en: 'The fulcrum' },
    intro: {
      ru: 'Точка опоры — место, вокруг которого палочка качается, как качели. Если опора свободна, палочка отскакивает сама и большую часть работы делает за тебя.',
      en: 'The fulcrum is the pivot the stick rocks around, like a seesaw. If the pivot is free, the stick rebounds by itself and does most of the work for you.',
    },
    steps: [
      {
        ru: 'Держи палочку только большим и указательным пальцами, остальные убери. Это и есть опора: два пальца, и больше ничего.',
        en: 'Hold the stick with only the thumb and index finger, the others away. That is the fulcrum: two fingers and nothing else.',
      },
      {
        ru: 'Подними кончик на 8–10 см над пэдом и отпусти, не толкая. Палочка должна отскочить 5–8 раз, затухая.',
        en: 'Raise the tip 8–10 cm above the pad and let go without pushing. The stick should bounce 5–8 times, dying away.',
      },
      {
        ru: 'Если отскоков меньше трёх, сдвигай опору по 1 см вперёд или назад и повторяй. Найди место, где отскоков больше всего, и запомни его на ощупь (или отметь маркером).',
        en: 'If you get fewer than three bounces, move the fulcrum 1 cm forward or back and repeat. Find the spot with the most bounces and remember it by feel (or mark it with a marker).',
      },
      {
        ru: 'Ослабь давление: представь, что держишь палочку как птенца, чтобы не раздавить и не выронить.',
        en: 'Ease the pressure: hold it like a small bird, firm enough not to drop it, light enough not to crush it.',
      },
      {
        ru: 'Верни задние пальцы, но только так, чтобы они касались палочки. Отскоков должно остаться столько же. Если стало меньше, пальцы давят.',
        en: 'Bring the back fingers back, only touching the stick. The number of bounces should stay the same. If it drops, the fingers are pressing.',
      },
      {
        ru: 'Сделай тот же тест сильной рукой и сравни. Цель — чтобы у слабой руки было не меньше отскоков.',
        en: 'Do the same test with the stronger hand and compare. The goal is for the weaker hand to get at least as many bounces.',
      },
    ],
    selfCheck: [
      {
        ru: 'Во время отскоков ты чувствуешь, как палочка качается между большим и указательным, словно на оси.',
        en: 'During the bounces you feel the stick rocking between thumb and index, as if on an axle.',
      },
      {
        ru: 'Хвост палочки свободно ходит вверх-вниз и не упирается в ладонь.',
        en: 'The butt moves up and down freely and does not hit the palm.',
      },
      {
        ru: 'Количество отскоков у обеих рук отличается не больше чем на 1–2.',
        en: 'The bounce count of the two hands differs by no more than 1–2.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Опора «плавает»: палочка смещается в руке во время игры.',
          en: 'The fulcrum drifts: the stick slides in the hand while playing.',
        },
        fix: {
          ru: 'Отметь точку опоры полоской изоленты и раз в минуту проверяй, где лежат пальцы.',
          en: 'Mark the fulcrum with a strip of tape and check every minute where your fingers are.',
        },
      },
      {
        mistake: {
          ru: 'Опора слишком тугая, отскок глохнет после 1–2 раз.',
          en: 'The fulcrum is too tight; the rebound dies after 1–2 bounces.',
        },
        fix: {
          ru: 'Ослабь большой палец до ощущения «вот-вот выпадет», затем добавь совсем чуть-чуть.',
          en: 'Loosen the thumb until the stick almost falls, then add just a touch of pressure.',
        },
      },
      {
        mistake: {
          ru: 'Опора на среднем пальце у одной руки и на указательном у другой.',
          en: 'One hand pivots on the middle finger, the other on the index.',
        },
        fix: {
          ru: 'Оба варианта рабочие, но на время перестройки выбери один и держи его на обеих руках.',
          en: 'Both are valid, but while you rebuild, pick one and use it in both hands.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-fulcrum-two-fingers',
        src: 'img/tech/tech-fulcrum-two-fingers.webp',
        alt: {
          ru: 'Палочка держится только большим и указательным пальцами, остальные отведены',
          en: 'Stick held by thumb and index only, other fingers lifted away',
        },
      },
      {
        id: 'tech-fulcrum-seesaw',
        src: 'img/tech/tech-fulcrum-seesaw.webp',
        alt: {
          ru: 'Схема качелей: палочка поворачивается вокруг точки опоры, кончик вниз — хвост вверх',
          en: 'Seesaw diagram: the stick pivots around the fulcrum, tip down and butt up',
        },
      },
    ],
    videos: [
      {
        title: 'Why Fulcrum Is Important - Drum Lesson (Stephen Taylor)',
        author: 'Stephen Taylor',
        url: 'https://www.youtube.com/watch?v=cY1HoBr7l7M',
        lang: 'en',
        note: {
          ru: 'Что такое точка опоры и как ею пользоваться.',
          en: 'What the fulcrum is and how to use it.',
        },
      },
      {
        title: '3 Tips For Better Stick Rebound - Drum Lesson (Stephen Taylor)',
        author: 'Stephen Taylor',
        url: 'https://www.youtube.com/watch?v=53jDwKQbm1U',
        lang: 'en',
        note: {
          ru: 'Хват, точка опоры и как «участвовать» в отскоке, а не мешать ему.',
          en: 'Grip, fulcrum and how to work with the rebound instead of against it.',
        },
      },
    ],
    relatedExercises: ['relax-drop', 'relax-free-left', 'left-solo-8'],
  },

  // ───────────── 3. Кисть и четыре удара ─────────────
  {
    id: 'wrist-strokes',
    title: { ru: 'Кисть, а не пальцы: отскок и четыре удара', en: 'Wrist, not fingers: rebound and the four strokes' },
    intro: {
      ru: 'Основное движение идёт от запястья: кисть опускается и поднимается, как будто ты стучишь мячом об пол. Все удары собираются из четырёх видов, которые отличаются только тем, где палочка начинает и где заканчивает.',
      en: 'The main motion comes from the wrist: the hand drops and rises as if dribbling a ball. Every stroke is built from four types that differ only in where the stick starts and where it ends.',
    },
    steps: [
      {
        ru: 'Предплечье почти неподвижно, локоть висит свободно. Двигается только кисть в запястье, вверх-вниз, без поворота.',
        en: 'The forearm stays nearly still, the elbow hangs free. Only the hand moves at the wrist, up and down, without rotating.',
      },
      {
        ru: 'Удар с отскоком (полный удар): палочка стоит высоко, 20–30 см над пэдом (кончик почти вертикально вверх). Кисть бросает её вниз, палочка отскакивает и возвращается на ту же высоту. Ты только сопровождаешь её вверх, не подтягиваешь.',
        en: 'Rebound stroke (full stroke): the stick starts high, 20–30 cm above the pad (tip pointing almost straight up). The wrist throws it down, it bounces and comes back to the same height. You only follow it up; you do not pull it.',
      },
      {
        ru: 'Удар вниз (даун-строк): старт высоко, после удара палочка останавливается низко, в 2–5 см от пэда. Это акцент, после которого идут тихие ноты. Останавливай палочку мягко, задними пальцами и кистью, а не зажимом.',
        en: 'Down stroke: starts high, and after the hit the stick stops low, 2–5 cm above the pad. It is the accent that leads into quiet notes. Stop the stick softly with the back fingers and the wrist, not by clamping.',
      },
      {
        ru: 'Тап: старт низко (3–5 см) и финиш низко. Маленький удар с отскоком, тихий и ровный.',
        en: 'Tap: starts low (3–5 cm) and ends low. A small rebound stroke, quiet and even.',
      },
      {
        ru: 'Ап-строк: старт низко, тихий удар, и на отскоке кисть поднимает палочку наверх, готовя следующий акцент. Подъём делает кисть, а не пальцы снизу.',
        en: 'Up stroke: starts low, a quiet hit, and on the rebound the wrist lifts the stick high, ready for the next accent. The wrist lifts; the fingers do not push from below.',
      },
      {
        ru: 'Собери цикл из четырёх на одной руке: полный — вниз — тап — вверх, затем снова полный. Медленно, 60 ударов в минуту, по 1–2 минуты на руку.',
        en: 'Build a four-stroke loop on one hand: full, down, tap, up, then full again. Slowly, 60 BPM, 1–2 minutes per hand.',
      },
    ],
    selfCheck: [
      {
        ru: 'Высота палочки определяет громкость: высокие удары одинаково громкие, тапы одинаково тихие.',
        en: 'Stick height sets the volume: all high strokes are equally loud, all taps equally quiet.',
      },
      {
        ru: 'После удара вниз палочка замирает низко и не дребезжит.',
        en: 'After a down stroke the stick settles low without chattering.',
      },
      {
        ru: 'На ап-строке пальцы не сжимаются: подъём идёт от запястья, локоть не дёргается вверх.',
        en: 'On the up stroke the fingers do not squeeze: the lift comes from the wrist and the elbow does not jerk up.',
      },
      {
        ru: 'Предплечье слабой руки двигается не больше, чем у сильной.',
        en: 'The weaker forearm moves no more than the stronger one.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Палочку «вколачивают» в пэд и держат на нём: звук глухой, отскока нет.',
          en: 'Driving the stick into the pad and holding it there: dull sound, no rebound.',
        },
        fix: {
          ru: 'Думай о том, чтобы вытащить звук из пэда, а не забить его. Сразу после касания расслабь опору.',
          en: 'Think of pulling the sound out of the pad, not hammering it in. Release the fulcrum the instant you touch.',
        },
      },
      {
        mistake: {
          ru: 'Удар вниз останавливают сжатием всей кисти.',
          en: 'Stopping the down stroke by squeezing the whole hand.',
        },
        fix: {
          ru: 'Останавливай движением кисти: она просто перестаёт подниматься. Задние пальцы лишь касаются палочки.',
          en: 'Stop it with the wrist: it simply stops rising. The back fingers only touch the stick.',
        },
      },
      {
        mistake: {
          ru: 'Подъём на ап-строке делают пальцы, подталкивая палочку снизу.',
          en: 'The up stroke is done by the fingers pushing the stick from below.',
        },
        fix: {
          ru: 'Сделай ап-строк с открытой ладонью (задние пальцы отведены). Если палочка всё равно поднимается, значит работает кисть. Потом верни пальцы, не меняя движения.',
          en: 'Play the up stroke with an open hand (back fingers off). If the stick still rises, the wrist is doing it. Then bring the fingers back without changing the motion.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-four-strokes',
        src: 'img/tech/tech-four-strokes.webp',
        alt: {
          ru: 'Четыре удара: полный, вниз, тап и вверх, со стрелками высоты до и после',
          en: 'The four strokes: full, down, tap and up, with arrows for height before and after',
        },
      },
      {
        id: 'tech-wrist-motion',
        src: 'img/tech/tech-wrist-motion.webp',
        alt: {
          ru: 'Движение кисти в запястье: предплечье неподвижно, кисть вверх и вниз',
          en: 'Wrist motion: forearm still, hand moving up and down',
        },
      },
    ],
    videos: [
      {
        title: 'Vic Firth Rudiment Lessons: Grip and Basic Strokes',
        author: 'Vic Firth',
        url: 'https://www.youtube.com/watch?v=4aAE65zt82A',
        lang: 'en',
        note: {
          ru: 'Четыре базовых удара на малом барабане, с показом высоты палочки.',
          en: 'The four basic strokes on a snare, with stick heights shown.',
        },
      },
      {
        title: 'Emmanuelle Caplette: Warmup - Full Stroke Free Lesson On Practice Pad',
        author: 'Emmanuelle Caplette',
        url: 'https://www.youtube.com/watch?v=DMwYD5JOyLM',
        lang: 'en',
        note: {
          ru: 'Полный удар с отскоком на пэде, как разминка.',
          en: 'The full rebound stroke on a pad, as a warm-up.',
        },
      },
    ],
    relatedExercises: ['relax-free-left', 'left-solo-8', 'acc-one', 'acc-332', 'acc-ghost'],
  },

  // ───────────── 4. Пальцы снизу и зажим ─────────────
  {
    id: 'finger-lift',
    title: {
      ru: '«Пальцы подпирают снизу» и зажим: как переучиться',
      en: '"Fingers helping from below" and the death grip: how to retrain',
    },
    intro: {
      ru: 'Если слабая рука поднимает палочку пальцами снизу, а не кистью, она одновременно сжимает её. Отскок гаснет, предплечье забивается, и через 8–10 минут рука устаёт. Переучивание идёт по ступеням: следующую берёшь, только когда предыдущая получается без зажима.',
      en: 'When the weaker hand lifts the stick with the fingers from below instead of with the wrist, it also squeezes it. The rebound dies, the forearm tightens, and after 8–10 minutes the hand is tired. Retraining goes in steps: move on only when the previous one works without tension.',
    },
    steps: [
      {
        ru: 'Ступень 1. Тест сброса: палочка падает с 8–10 см, ты ничего не делаешь. Считай отскоки на каждой руке. Это твоя точка отсчёта на сегодня.',
        en: 'Step 1. Drop test: the stick falls from 8–10 cm and you do nothing. Count the bounces on each hand. This is your baseline for today.',
      },
      {
        ru: 'Ступень 2. Два пальца: только большой и указательный, остальные отведены в воздух на 1–2 см. Четверти на 60 BPM слабой рукой, высота 10–15 см, 1–2 минуты. Палочку поднимает только отскок и кисть.',
        en: 'Step 2. Two fingers: thumb and index only, the others held 1–2 cm off the stick. Quarter notes at 60 BPM with the weaker hand, 10–15 cm high, 1–2 minutes. Only the rebound and the wrist raise the stick.',
      },
      {
        ru: 'Ступень 3. Добавь средний палец: он ложится на палочку сверху-сбоку и просто едет вместе с ней. Если чувствуешь, что он толкает палочку вверх, убери его и вернись на ступень 2.',
        en: 'Step 3. Add the middle finger: it rests on the stick and simply rides along. If you feel it pushing the stick up, take it off and go back to step 2.',
      },
      {
        ru: 'Ступень 4. Безымянный и мизинец касаются палочки, не сжимая. Проверка: на отскоке между ними и палочкой можно просунуть лист бумаги.',
        en: 'Step 4. The ring and little fingers touch the stick without squeezing. Check: on the rebound you could slip a sheet of paper between them and the stick.',
      },
      {
        ru: 'Ступень 5. Зеркало: сыграй 4 удара сильной рукой, затем 4 слабой, стараясь скопировать ощущение, высоту и звук. Потом обе руки вместе.',
        en: 'Step 5. Mirror: play 4 strokes with the stronger hand, then 4 with the weaker, copying the feel, height and sound. Then both hands together.',
      },
      {
        ru: 'Ступень 6. Двойки слабой рукой медленно (восьмые на 60–70 BPM): первый удар кистью, второй — отскок плюс лёгкий толчок кисти. Пальцы снизу не подключаются.',
        en: 'Step 6. Slow doubles on the weaker hand (eighths at 60–70 BPM): the first stroke from the wrist, the second from the rebound plus a light wrist push. No fingers from below.',
      },
      {
        ru: 'Ступень 7. Поднимай темп на 5 BPM только после двух чистых подходов подряд без зажима. Как только зажим вернулся, темп на 10 ниже.',
        en: 'Step 7. Raise the tempo by 5 BPM only after two clean, tension-free sets in a row. The moment tension comes back, drop 10 BPM.',
      },
    ],
    selfCheck: [
      {
        ru: 'Отскоков в тесте сброса у слабой руки столько же, сколько у сильной.',
        en: 'In the drop test the weaker hand gets as many bounces as the stronger one.',
      },
      {
        ru: 'Положи пальцы другой руки на предплечье слабой, чуть ниже локтя. Если мышцы там каменеют на каждом ударе, ты сжимаешь палочку.',
        en: 'Put the fingers of the other hand on the weaker forearm just below the elbow. If the muscle there turns hard on every stroke, you are squeezing.',
      },
      {
        ru: 'Звук слабой руки такой же открытый и звонкий, как у сильной, а не глухой.',
        en: 'The weaker hand sounds as open and ringing as the stronger one, not dull.',
      },
      {
        ru: 'Дыхание ровное. Задержал дыхание — значит рука уже напряглась.',
        en: 'Your breathing is even. Holding your breath means the hand has already tensed.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Задние пальцы подтягивают палочку к ладони на каждом ударе.',
          en: 'The back fingers pull the stick into the palm on every stroke.',
        },
        fix: {
          ru: 'Вернись на ступень 2 (два пальца) на 2–3 минуты, затем возвращай пальцы по одному.',
          en: 'Go back to step 2 (two fingers) for 2–3 minutes, then bring the fingers back one at a time.',
        },
      },
      {
        mistake: {
          ru: 'Чтобы было громче, рука сжимается сильнее.',
          en: 'Squeezing harder to play louder.',
        },
        fix: {
          ru: 'Громкость даёт высота, а не сила хвата. Хочешь громче — поднимай палочку выше, давление оставь прежним.',
          en: 'Volume comes from height, not grip pressure. To play louder, raise the stick higher and keep the pressure the same.',
        },
      },
      {
        mistake: {
          ru: 'Продолжать играть через нарастающий зажим, «дожимая» подход.',
          en: 'Playing on through growing tension to finish the set.',
        },
        fix: {
          ru: 'Остановись, встряхни кисть 20–30 секунд и начни с темпа на 10 BPM ниже. Подход, сыгранный в зажиме, закрепляет зажим.',
          en: 'Stop, shake the hand out for 20–30 seconds and restart 10 BPM slower. A set played tense trains tension.',
        },
      },
      {
        mistake: {
          ru: 'Сравнивать слабую руку с сильной на высоком темпе.',
          en: 'Comparing the weaker hand with the stronger one at high tempo.',
        },
        fix: {
          ru: 'Сравнивай на медленном: на 60–80 BPM слабая рука должна звучать так же. Скорость придёт после этого.',
          en: 'Compare slowly: at 60–80 BPM the weaker hand should sound the same. Speed comes after that.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-fingers-lifting',
        src: 'img/tech/tech-fingers-lifting.webp',
        alt: {
          ru: 'Ошибка: задние пальцы сжимают палочку и толкают её вверх снизу',
          en: 'Mistake: the back fingers squeeze the stick and push it up from below',
        },
      },
      {
        id: 'tech-fingers-relaxed',
        src: 'img/tech/tech-fingers-relaxed.webp',
        alt: {
          ru: 'Правильно: задние пальцы только касаются палочки, под ладонью просвет',
          en: 'Correct: the back fingers only touch the stick, air under the palm',
        },
      },
      {
        id: 'tech-open-hand',
        src: 'img/tech/tech-open-hand.webp',
        alt: {
          ru: 'Упражнение с открытой ладонью: палочка на большом и указательном, остальные пальцы отведены',
          en: 'Open-hand drill: stick on thumb and index, other fingers held away',
        },
      },
    ],
    videos: [
      {
        title: '3 Tips For Better Stick Rebound - Drum Lesson (Stephen Taylor)',
        author: 'Stephen Taylor',
        url: 'https://www.youtube.com/watch?v=53jDwKQbm1U',
        lang: 'en',
        note: {
          ru: 'Почему зажатая рука убивает отскок и как его вернуть.',
          en: 'Why a clamped hand kills the rebound and how to get it back.',
        },
      },
      {
        title: 'Why Fulcrum Is Important - Drum Lesson (Stephen Taylor)',
        author: 'Stephen Taylor',
        url: 'https://www.youtube.com/watch?v=cY1HoBr7l7M',
        lang: 'en',
        note: {
          ru: 'Опора на двух пальцах — основа ступеней 2–4.',
          en: 'The two-finger fulcrum, the basis of steps 2–4.',
        },
      },
    ],
    relatedExercises: ['relax-drop', 'relax-free-left', 'relax-mirror', 'relax-copy', 'left-solo-8', 'left-double-solo'],
  },

  // ───────────── 5. Посадка ─────────────
  {
    id: 'posture',
    title: { ru: 'Посадка, высота пэда и свободные плечи', en: 'Posture, seat and pad height, relaxed shoulders' },
    intro: {
      ru: 'Неудобная посадка заставляет плечо и предплечье держать руку на весу, и зажим начинается ещё до первого удара. Пять минут на настройку экономят часы.',
      en: 'A bad setup makes the shoulder and forearm hold the arm up, so tension starts before the first stroke. Five minutes of setup saves hours.',
    },
    steps: [
      {
        ru: 'Стул: бёдра горизонтально или чуть вниз от таза к коленям (таз на 2–5 см выше колен). Стопы стоят на полу полностью, колени под углом около 90–110°.',
        en: 'Seat: thighs level or sloping slightly down from hips to knees (hips 2–5 cm above the knees). Feet flat on the floor, knees at about 90–110°.',
      },
      {
        ru: 'Сядь на передние две трети сиденья, спина прямая, но не натянутая. Вес на седалищных костях.',
        en: 'Sit on the front two thirds of the seat, back straight but not stiff. Weight on your sit bones.',
      },
      {
        ru: 'Опусти руки вдоль тела и согни в локтях, держа палочки. Пэд ставится туда, где окажутся кончики: обычно на уровне пупка или чуть ниже, на 5–10 см над бёдрами.',
        en: 'Let your arms hang, then bend at the elbows holding the sticks. Place the pad where the tips land: usually around navel height or a little lower, 5–10 cm above the thighs.',
      },
      {
        ru: 'Угол в локте 90–110°, предплечья горизонтально или немного вниз. Палочки идут к пэду под углом 10–15° к горизонту.',
        en: 'Elbow angle 90–110°, forearms level or sloping slightly down. The sticks meet the pad at 10–15° above horizontal.',
      },
      {
        ru: 'Локти висят на 10–15 см от корпуса: не прижаты к рёбрам и не разведены «крыльями».',
        en: 'Elbows hang 10–15 cm from your sides: not glued to the ribs and not winged out.',
      },
      {
        ru: 'Плечи вниз. Подними их к ушам на вдохе и брось на выдохе — запомни это нижнее положение.',
        en: 'Shoulders down. Shrug them to your ears on an inhale and drop them on the exhale — remember that low position.',
      },
      {
        ru: 'Пэд по центру, прямо перед тобой, а не под сильную руку. Обе руки должны дотягиваться одинаково.',
        en: 'Pad centred straight in front of you, not toward the stronger hand. Both arms should reach it equally.',
      },
    ],
    selfCheck: [
      {
        ru: 'Через 5 минут игры плечи на той же высоте, что в начале.',
        en: 'After 5 minutes of playing your shoulders are at the same height as at the start.',
      },
      {
        ru: 'Ты можешь оторвать обе стопы от пола на секунду и не потерять равновесие.',
        en: 'You can lift both feet off the floor for a second without losing balance.',
      },
      {
        ru: 'Слабая рука не тянется дальше сильной: локти на одной высоте.',
        en: 'The weaker arm does not reach further than the stronger one: elbows at the same height.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Пэд слишком высоко: локти поднимаются, плечи зажимаются.',
          en: 'Pad too high: elbows rise and shoulders tense.',
        },
        fix: {
          ru: 'Опусти пэд на 5 см или подними стул. Предплечья должны быть горизонтально или чуть вниз.',
          en: 'Lower the pad 5 cm or raise the seat. Forearms should be level or slightly down.',
        },
      },
      {
        mistake: {
          ru: 'Пэд на коленях: играешь сгорбившись.',
          en: 'Pad on your knees: you play hunched over.',
        },
        fix: {
          ru: 'Поставь пэд на стойку, стол или стопку книг на нужной высоте.',
          en: 'Put the pad on a stand, a table or a stack of books at the right height.',
        },
      },
      {
        mistake: {
          ru: 'Сидишь на краю, ноги поджаты под стул.',
          en: 'Perching on the edge with feet tucked under the chair.',
        },
        fix: {
          ru: 'Стопы вперёд, под колени или чуть дальше. Без опоры на ноги корпус держат плечи.',
          en: 'Feet forward, under the knees or a bit beyond. Without the legs supporting you, the shoulders end up holding the torso.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-posture-side',
        src: 'img/tech/tech-posture-side.webp',
        alt: {
          ru: 'Посадка сбоку: бёдра чуть вниз, локоть 90–110°, пэд на уровне пупка',
          en: 'Seated posture from the side: thighs slightly down, elbow at 90–110°, pad at navel height',
        },
      },
      {
        id: 'tech-posture-front',
        src: 'img/tech/tech-posture-front.webp',
        alt: {
          ru: 'Вид спереди: плечи опущены, локти на 10–15 см от корпуса, пэд по центру',
          en: 'Front view: shoulders down, elbows 10–15 cm from the body, pad centred',
        },
      },
    ],
    videos: [
      {
        title: 'How To Have Good Posture On The Drums',
        author: 'Drumeo',
        url: 'https://www.youtube.com/watch?v=7fvkDL-jRNU',
        lang: 'en',
        note: {
          ru: 'Посадка за установкой: высота стула, спина, плечи.',
          en: 'Posture at the kit: seat height, back, shoulders.',
        },
      },
      {
        title: 'Уроки игры на барабанах',
        author: 'Vorontsov',
        url: 'https://www.youtube.com/playlist?list=PLv118HnL_lsGTTGj82UWAslnkulexkMnb',
        lang: 'ru',
        note: {
          ru: 'Плейлист Сергея Воронцова на русском: начинается с посадки за установкой.',
          en: 'Sergey Vorontsov playlist in Russian, starting with how to sit at the kit.',
        },
      },
    ],
    relatedExercises: ['relax-mirror', 'cool-slow'],
  },

  // ───────────── 6. Традиционный хват ─────────────
  {
    id: 'traditional-grip',
    title: { ru: 'Традиционный хват (левая рука)', en: 'Traditional grip (left hand)' },
    intro: {
      ru: 'В традиционном хвате левая рука держит палочку ладонью вверх, а движение идёт от вращения предплечья. Правая остаётся в матчеде. Это эксперимент: короткие попытки в конце занятия, без форсирования.',
      en: 'In traditional grip the left hand holds the stick palm up, and the motion comes from rotating the forearm. The right hand stays in matched. Treat it as an experiment: short tries at the end of a session, never forced.',
    },
    steps: [
      {
        ru: 'Разверни левую кисть ладонью вверх и чуть к себе, как будто держишь поднос под углом.',
        en: 'Turn the left hand palm up and slightly toward you, as if holding a tilted tray.',
      },
      {
        ru: 'Вложи палочку в ямку между большим и указательным пальцами, на той же трети от хвоста. Хвост выходит за ладонь на 5–8 см. Это и есть точка опоры.',
        en: 'Seat the stick in the web between thumb and index, at the same third from the butt. The butt sticks out 5–8 cm behind the hand. This web is the fulcrum.',
      },
      {
        ru: 'Палочка лежит на безымянном пальце, у основания ногтя. Мизинец поддерживает безымянный снизу.',
        en: 'The stick rests on the ring finger, at the base of the nail. The little finger supports the ring finger from below.',
      },
      {
        ru: 'Средний палец лежит сбоку на палочке, указательный мягко загнут сверху. Большой палец лежит на указательном или вдоль палочки, без давления.',
        en: 'The middle finger rests on the side of the stick, the index curls lightly over the top. The thumb lies on the index or along the stick, without pressure.',
      },
      {
        ru: 'Движение — поворот предплечья, как поворот ключа в замке или дверной ручки. Пальцы страхуют палочку, но не бьют.',
        en: 'The motion is forearm rotation, like turning a key or a doorknob. The fingers keep the stick in place but do not do the striking.',
      },
      {
        ru: 'Палочка приходит на пэд под меньшим углом, чем правая. Если неудобно, наклони пэд от себя или вправо на 5–10° или чуть приподними левый локоть.',
        en: 'The stick meets the pad at a flatter angle than the right one. If it feels awkward, tilt the pad 5–10° away or to the right, or raise the left elbow slightly.',
      },
      {
        ru: 'Играй четверти на 50–60 BPM, 2–3 минуты. Отмечай в дневнике ощущение и звук, чтобы сравнивать с матчедом.',
        en: 'Play quarter notes at 50–60 BPM for 2–3 minutes. Note the feel and sound in the diary so you can compare with matched.',
      },
    ],
    selfCheck: [
      {
        ru: 'Удар идёт от поворота предплечья: тыльная сторона кисти поворачивается, а пальцы почти неподвижны.',
        en: 'The stroke comes from forearm rotation: the back of the hand turns while the fingers barely move.',
      },
      {
        ru: 'Ямку между большим и указательным не натирает и не сводит.',
        en: 'The web between thumb and index is not rubbed sore or cramping.',
      },
      {
        ru: 'Тест сброса работает и здесь: палочка отскакивает 4 и более раз.',
        en: 'The drop test still works: the stick bounces 4 or more times.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Бьют пальцами или кистью вверх-вниз, как в матчеде.',
          en: 'Striking with the fingers or with an up-down wrist, as in matched.',
        },
        fix: {
          ru: 'Положи правую ладонь на левое предплечье и почувствуй его вращение. Без вращения это не традиционный хват.',
          en: 'Put the right palm on the left forearm and feel it rotate. Without rotation it is not traditional grip.',
        },
      },
      {
        mistake: {
          ru: 'Большой палец сильно прижимает палочку сверху.',
          en: 'The thumb presses hard on the stick from above.',
        },
        fix: {
          ru: 'Опора в ямке, а не под большим пальцем. Большой палец просто лежит.',
          en: 'The fulcrum is the web, not the thumb. The thumb just rests.',
        },
      },
      {
        mistake: {
          ru: 'Долгие подходы, пока хват ещё непривычный.',
          en: 'Long sets while the grip is still unfamiliar.',
        },
        fix: {
          ru: 'Не больше 3–5 минут за занятие на первых неделях. Устал или зажался — вернись в матчед.',
          en: 'No more than 3–5 minutes per session in the first weeks. Tired or tense — go back to matched.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-trad-palm',
        src: 'img/tech/tech-trad-palm.webp',
        alt: {
          ru: 'Традиционный хват: палочка в ямке между большим и указательным, лежит на безымянном',
          en: 'Traditional grip: stick in the thumb-index web, resting on the ring finger',
        },
      },
      {
        id: 'tech-trad-rotation',
        src: 'img/tech/tech-trad-rotation.webp',
        alt: {
          ru: 'Движение традиционного хвата: поворот предплечья, стрелка как у поворота ключа',
          en: 'Traditional grip motion: forearm rotation, arrow like turning a key',
        },
      },
    ],
    videos: [
      {
        title: 'How to Develop an AMAZING Traditional Grip (All Applications: Drumline, Drum set, etc.) Drum Lesson',
        author: 'Taylor Edwards',
        url: 'https://www.youtube.com/watch?v=QJNYeyTAGlA',
        lang: 'en',
        note: {
          ru: 'Постановка традиционного хвата шаг за шагом.',
          en: 'Traditional grip setup step by step.',
        },
      },
    ],
    relatedExercises: ['trad-grip'],
  },

  // ───────────── 7. Свободный и контролируемый удар ─────────────
  {
    id: 'free-vs-controlled',
    title: { ru: 'Свободный и контролируемый удар', en: 'Free stroke vs controlled stroke' },
    intro: {
      ru: 'Свободный удар отдаёт палочку отскоку целиком: она сама возвращается на исходную высоту. Контролируемый удар останавливает её низко, чтобы следующая нота была тихой. В музыке нужны оба, но учиться начинают со свободного.',
      en: 'A free stroke gives the stick fully to the rebound: it returns to its starting height by itself. A controlled stroke stops it low so the next note can be quiet. Music needs both, but you learn the free one first.',
    },
    steps: [
      {
        ru: 'Свободный: старт с 15–20 см, бросок кистью вниз, и сразу отпусти опору. Палочка поднимается сама, кисть только едет за ней вверх.',
        en: 'Free: start at 15–20 cm, throw the stick down with the wrist and release the fulcrum at once. The stick rises by itself; the wrist just rides up with it.',
      },
      {
        ru: 'Сыграй 8 свободных ударов подряд на одной руке. Каждый должен прийти на ту же высоту без подтягивания.',
        en: 'Play 8 free strokes in a row on one hand. Each one should come back to the same height without pulling.',
      },
      {
        ru: 'Контролируемый: тот же старт, но после удара кисть не поднимается вслед, и палочка останавливается в 2–5 см над пэдом. Остановка мягкая, как ловишь мяч, а не хватаешь его.',
        en: 'Controlled: same start, but after the hit the wrist does not rise, and the stick stops 2–5 cm above the pad. A soft stop, like catching a ball rather than grabbing it.',
      },
      {
        ru: 'Чередуй: свободный — контролируемый — два тапа — подъём. Это и есть основа акцентов.',
        en: 'Alternate: free, controlled, two taps, lift. This is the basis of accents.',
      },
      {
        ru: 'На слабой руке начни с одних свободных ударов. Контролируемые добавляй, только когда свободный отскок у неё не хуже, чем у сильной.',
        en: 'On the weaker hand start with free strokes only. Add controlled strokes once its free rebound is as good as the stronger hand.',
      },
    ],
    selfCheck: [
      {
        ru: 'Свободные удары звучат открыто, контролируемые не дребезжат после остановки.',
        en: 'Free strokes sound open; controlled strokes do not buzz after the stop.',
      },
      {
        ru: 'Для остановки не нужно сжимать кулак: хватает того, что кисть перестаёт подниматься.',
        en: 'Stopping takes no fist: it is enough that the wrist stops rising.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Каждый удар контролируемый: рука играет «в пэд» и быстро устаёт.',
          en: 'Every stroke is controlled: the hand plays into the pad and tires quickly.',
        },
        fix: {
          ru: 'По умолчанию играй свободно, а контролируемый удар оставь только для акцента, после которого идут тихие ноты.',
          en: 'Play free by default; keep the controlled stroke only for an accent that leads into quiet notes.',
        },
      },
      {
        mistake: {
          ru: 'Свободный удар подталкивают вверх пальцами.',
          en: 'Pushing the free stroke up with the fingers.',
        },
        fix: {
          ru: 'Снизь высоту до 10 см и проверь тестом сброса: палочка сама знает, куда вернуться.',
          en: 'Lower the height to 10 cm and check with the drop test: the stick knows where to go back to.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-free-vs-controlled',
        src: 'img/tech/tech-free-vs-controlled.webp',
        alt: {
          ru: 'Две траектории: свободный удар возвращается наверх, контролируемый останавливается низко',
          en: 'Two paths: the free stroke returns high, the controlled stroke stops low',
        },
      },
    ],
    videos: [
      {
        title: 'Emmanuelle Caplette: Warmup - Full Stroke Free Lesson On Practice Pad',
        author: 'Emmanuelle Caplette',
        url: 'https://www.youtube.com/watch?v=DMwYD5JOyLM',
        lang: 'en',
        note: {
          ru: 'Свободный полный удар на пэде.',
          en: 'The free full stroke on a pad.',
        },
      },
      {
        title: 'Vic Firth Rudiment Lessons: Grip and Basic Strokes',
        author: 'Vic Firth',
        url: 'https://www.youtube.com/watch?v=4aAE65zt82A',
        lang: 'en',
        note: {
          ru: 'Разница между полным ударом и ударом вниз.',
          en: 'The difference between a full stroke and a down stroke.',
        },
      },
    ],
    relatedExercises: ['relax-free-left', 'acc-one', 'acc-332'],
  },

  // ───────────── 8. Мёллер ─────────────
  {
    id: 'moeller',
    title: { ru: 'Техника Мёллера: основы', en: 'Moeller technique basics' },
    intro: {
      ru: 'Мёллер — хлыстовое движение руки: плечо, предплечье, кисть и палочка двигаются по очереди, как звенья кнута. Один взмах даёт акцент и несколько тихих нот без лишнего усилия. Начинать её стоит, когда свободный удар уже работает.',
      en: 'Moeller is a whip motion of the arm: shoulder, forearm, hand and stick move in sequence like the links of a whip. One motion gives an accent and a few quiet notes without extra effort. Start it once the free stroke already works.',
    },
    steps: [
      {
        ru: 'Подъём: локоть и предплечье поднимаются первыми, кисть висит расслабленно и тянется следом, палочка смотрит кончиком вниз.',
        en: 'Lift: the elbow and forearm rise first, the hand hangs loose and trails behind, the stick tip points down.',
      },
      {
        ru: 'Удар: предплечье идёт вниз, и в последний момент кисть «щёлкает», выбрасывая палочку на пэд. Это акцент — удар вниз.',
        en: 'Strike: the forearm comes down, and at the last moment the wrist snaps, throwing the stick at the pad. This is the accent, a down stroke.',
      },
      {
        ru: 'Три ноты на взмах: акцент вниз, тихий тап, затем ап-строк, во время которого предплечье снова поднимается. На пэде: R> r r, потом то же другой рукой.',
        en: 'Three notes per motion: accented down stroke, quiet tap, then an up stroke as the forearm lifts again. On the pad: R> r r, then the same on the other hand.',
      },
      {
        ru: 'Начни очень медленно, на 50–60 BPM триолями, и большими движениями. Скорость приходит, когда движение становится меньше, а не быстрее.',
        en: 'Start very slowly, triplets at 50–60 BPM, with big motions. Speed comes when the motion gets smaller, not faster.',
      },
      {
        ru: 'Слабой рукой — сначала отдельно, по 1 минуте, глядя на сильную в зеркало.',
        en: 'With the weaker hand, first on its own, a minute at a time, watching the stronger hand in a mirror.',
      },
    ],
    selfCheck: [
      {
        ru: 'Акцент заметно громче тапов, при этом хват не крепче, чем на тапах.',
        en: 'The accent is clearly louder than the taps, yet the grip is no tighter than on the taps.',
      },
      {
        ru: 'Плечо остаётся опущенным, движение начинается в локте, а не в плечевом поясе.',
        en: 'The shoulder stays down; the motion starts at the elbow, not the shoulder girdle.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Кисть и предплечье двигаются одновременно, одним блоком: хлыста нет.',
          en: 'Hand and forearm move together as one block: no whip.',
        },
        fix: {
          ru: 'Отработай подъём отдельно: локоть вверх, кисть висит. Только потом добавь удар.',
          en: 'Practise the lift alone: elbow up, hand hanging. Only then add the strike.',
        },
      },
      {
        mistake: {
          ru: 'Акцент выбивают зажатой рукой.',
          en: 'Forcing the accent with a clamped hand.',
        },
        fix: {
          ru: 'Громкость акцента даёт высота и хлыст. Хват остаётся тем же, что и на тапах.',
          en: 'Accent volume comes from height and the whip. The grip stays the same as on the taps.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-moeller-whip',
        src: 'img/tech/tech-moeller-whip.webp',
        alt: {
          ru: 'Три фазы Мёллера: локоть вверх с висящей кистью, удар со щелчком кисти, подъём',
          en: 'Three Moeller phases: elbow up with the hand hanging, strike with a wrist snap, lift',
        },
      },
    ],
    videos: [
      {
        title: 'Jim Chapin Drum Lesson: THE MOELLER TECHNIQUE   - PART I',
        author: 'DRUMMERWORLD by Bernhard Castiglioni',
        url: 'https://www.youtube.com/watch?v=fBYN08ugw6c',
        lang: 'en',
        note: {
          ru: 'Джим Чапин, ученик самого Мёллера, показывает движение.',
          en: 'Jim Chapin, who studied with Moeller himself, demonstrates the motion.',
        },
      },
      {
        title: 'Perfect Your Moeller Stroke!',
        author: 'Rory Quinn',
        url: 'https://www.youtube.com/watch?v=rNGtsPcMBZE',
        lang: 'en',
        note: {
          ru: 'Современный разбор хлыстового удара.',
          en: 'A modern breakdown of the whip stroke.',
        },
      },
    ],
    relatedExercises: ['acc-one', 'acc-332', 'acc-ghost'],
  },

  // ───────────── 9. Разминка и когда остановиться ─────────────
  {
    id: 'warmup-stop',
    title: { ru: 'Разминка и когда остановиться', en: 'Warm-up and when to stop' },
    intro: {
      ru: 'Разогретые руки меньше зажимаются. Но важнее разминки — вовремя остановиться: усталость нормальна, боль — нет. Приложение не ставит диагнозов.',
      en: 'Warm hands tense less. But stopping in time matters more than warming up: fatigue is normal, pain is not. The app does not diagnose anything.',
    },
    steps: [
      {
        ru: 'Перед игрой: встряхни кисти 20–30 секунд, сделай по 10 медленных кругов запястьями в каждую сторону, 10 раз сожми и раскрой ладонь.',
        en: 'Before playing: shake your hands out for 20–30 seconds, do 10 slow wrist circles each way, open and close your hands 10 times.',
      },
      {
        ru: 'Мягко потяни предплечья: вытяни руку вперёд, другой рукой слегка отогни ладонь вниз, потом вверх, по 15–20 секунд. Тянуть до ощущения растяжения, не до боли.',
        en: 'Gently stretch the forearms: arm straight out, use the other hand to ease the palm down, then up, 15–20 seconds each. Stretch to a pull, never to pain.',
      },
      {
        ru: 'Первые 3–5 минут на пэде — тихо и низко: тапы с 5 см, одиночные удары на 60–70 BPM.',
        en: 'The first 3–5 minutes on the pad stay quiet and low: taps from 5 cm, single strokes at 60–70 BPM.',
      },
      {
        ru: 'Нагрузка на слабую руку — блоками по 2–5 минут с минутой отдыха между ними. План дня уже так устроен, не растягивай блоки.',
        en: 'Load the weaker hand in 2–5 minute blocks with a minute of rest between them. The daily plan already works this way; do not stretch the blocks.',
      },
      {
        ru: 'Нормальная усталость: мышцы предплечья тёплые и тяжёлые, проходит за пару минут отдыха. Сбавь темп или сделай паузу.',
        en: 'Normal fatigue: forearm muscles feel warm and heavy and recover after a couple of minutes of rest. Slow down or take a break.',
      },
      {
        ru: 'Стоп сразу: боль (особенно острая или в суставе), онемение, покалывание, жжение, слабость, когда палочка выпадает. Прекрати занятие и, если это не прошло или повторяется, обратись к врачу.',
        en: 'Stop at once for pain (especially sharp or in a joint), numbness, tingling, burning, or weakness where the stick slips out. End the session, and if it does not go away or keeps coming back, see a doctor.',
      },
      {
        ru: 'В конце — 2 минуты медленных ударов, потом встряхнуть кисти и растянуть предплечья.',
        en: 'At the end, 2 minutes of slow strokes, then shake the hands out and stretch the forearms.',
      },
    ],
    selfCheck: [
      {
        ru: 'Через 10 минут после занятия рука ощущается обычной, а не ноющей.',
        en: '10 minutes after the session the hand feels normal, not aching.',
      },
      {
        ru: 'На следующий день нет боли в запястье, локте или у основания большого пальца.',
        en: 'The next day there is no pain in the wrist, elbow or at the base of the thumb.',
      },
      {
        ru: 'Ты отмечаешь зажим в приложении честно, а не «чтобы план не урезался».',
        en: 'You log tension in the app honestly, not to keep the plan from shrinking.',
      },
    ],
    mistakes: [
      {
        mistake: {
          ru: 'Терпеть боль, чтобы доиграть план.',
          en: 'Playing through pain to finish the plan.',
        },
        fix: {
          ru: 'Нажми «Рука болит»: занятие остановится и сохранится. Завтрашний план станет легче сам.',
          en: 'Press "Hand hurts": the session stops and is saved. Tomorrow\'s plan becomes lighter by itself.',
        },
      },
      {
        mistake: {
          ru: 'Начинать сразу с быстрых упражнений на холодные руки.',
          en: 'Starting straight into fast exercises with cold hands.',
        },
        fix: {
          ru: 'Сначала 3–5 минут тихо и медленно, скорость — только после разогрева.',
          en: 'First 3–5 minutes quiet and slow; speed only once you are warm.',
        },
      },
      {
        mistake: {
          ru: 'Сильно тянуть запястья перед игрой «через не могу».',
          en: 'Forcing deep wrist stretches before playing.',
        },
        fix: {
          ru: 'Перед игрой растяжка лёгкая, глубже — после занятия, и тоже без боли.',
          en: 'Keep stretches light before playing; go a little deeper after the session, still without pain.',
        },
      },
    ],
    pictures: [
      {
        id: 'tech-warmup-stretch',
        src: 'img/tech/tech-warmup-stretch.webp',
        alt: {
          ru: 'Растяжка предплечья: рука вперёд, другая рука мягко отгибает ладонь',
          en: 'Forearm stretch: arm out, the other hand gently bends the palm back',
        },
      },
      {
        id: 'tech-stop-signals',
        src: 'img/tech/tech-stop-signals.webp',
        alt: {
          ru: 'Сигналы остановиться: области запястья, большого пальца и предплечья выделены',
          en: 'Stop signals: wrist, thumb base and forearm areas highlighted',
        },
      },
    ],
    videos: [
      {
        title: 'Emmanuelle Caplette Best Beginner 5 Minute Pad Warmup',
        author: 'Emmanuelle Caplette',
        url: 'https://www.youtube.com/watch?v=Mw_TqUnD5AA',
        lang: 'en',
        note: {
          ru: 'Пятиминутная разминка на пэде: одиночные, двойки, акценты.',
          en: 'A five-minute pad warm-up: singles, doubles, accents.',
        },
      },
      {
        title: 'Beginner Practice Pad Warm-Up Exercise | Episode 1',
        author: 'Rayna Vandel',
        url: 'https://www.youtube.com/watch?v=f8qWnUn5G4o',
        lang: 'en',
        note: {
          ru: 'Разминка с акцентами шестнадцатыми, ноты есть по ссылке в описании.',
          en: 'A sixteenth-note accent warm-up; notation is linked in the description.',
        },
      },
    ],
    relatedExercises: ['relax-drop', 'relax-mirror', 'cool-slow', 'endur-left-80', 'endur-singles'],
  },
];
