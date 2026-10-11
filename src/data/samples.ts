// Click / percussion one-shots shipped in public/sounds/.
// All CC0 (public domain dedication), confirmed on each freesound.org page on 2026-10-10.
// Provenance and processing: docs/sources-samples.md.

export interface Sample {
  id: string;
  /** Relative to public/ (the app uses base './'). */
  file: string;
  label: { ru: string; en: string };
  license: 'CC0';
  /** Page where the CC0 license was confirmed. */
  source: string;
  author: string;
}

export const SAMPLES: Sample[] = [
  {
    id: 'woodblock_high',
    file: 'sounds/woodblock_high.ogg',
    label: { ru: 'Вудблок (высокий)', en: 'Woodblock (high)' },
    license: 'CC0',
    source: 'https://freesound.org/people/hollandm/sounds/692828/',
    author: 'hollandm',
  },
  {
    id: 'woodblock_low',
    file: 'sounds/woodblock_low.ogg',
    label: { ru: 'Вудблок (низкий)', en: 'Woodblock (low)' },
    license: 'CC0',
    source: 'https://freesound.org/people/thomasjaunism/sounds/218461/',
    author: 'thomasjaunism',
  },
  {
    id: 'cowbell',
    file: 'sounds/cowbell.ogg',
    label: { ru: 'Ковбелл', en: 'Cowbell' },
    license: 'CC0',
    source: 'https://freesound.org/people/timgormly/sounds/159765/',
    author: 'timgormly',
  },
  {
    id: 'claves',
    file: 'sounds/claves.ogg',
    label: { ru: 'Клавесы', en: 'Claves' },
    license: 'CC0',
    source: 'https://freesound.org/people/MarleneAyni/sounds/90017/',
    author: 'MarleneAyni',
  },
  {
    id: 'sticks',
    file: 'sounds/sticks.ogg',
    label: { ru: 'Палочки', en: 'Stick click' },
    license: 'CC0',
    source: 'https://freesound.org/people/Robo9418/sounds/840321/',
    author: 'Robo9418',
  },
  {
    id: 'cross_stick',
    file: 'sounds/cross_stick.ogg',
    label: { ru: 'Кросс-стик', en: 'Cross-stick' },
    license: 'CC0',
    source: 'https://freesound.org/people/zanderrradical/sounds/673998/',
    author: 'zanderrradical',
  },
  {
    id: 'hihat_closed',
    file: 'sounds/hihat_closed.ogg',
    label: { ru: 'Закрытый хай-хэт', en: 'Closed hi-hat' },
    license: 'CC0',
    source: 'https://freesound.org/people/pjcohen/sounds/45664/',
    author: 'pjcohen',
  },
  {
    id: 'tambourine',
    file: 'sounds/tambourine.ogg',
    label: { ru: 'Бубен', en: 'Tambourine' },
    license: 'CC0',
    source: 'https://freesound.org/people/dfeltch/sounds/171658/',
    author: 'dfeltch',
  },
  {
    id: 'shaker',
    file: 'sounds/shaker.ogg',
    label: { ru: 'Шейкер', en: 'Shaker' },
    license: 'CC0',
    source: 'https://freesound.org/people/sgossner/sounds/375638/',
    author: 'sgossner',
  },
  {
    id: 'metronome',
    file: 'sounds/metronome.ogg',
    label: { ru: 'Механический метроном', en: 'Mechanical metronome' },
    license: 'CC0',
    source: 'https://freesound.org/people/jonopodmore/sounds/607216/',
    author: 'jonopodmore',
  },
  {
    id: 'kick_soft',
    file: 'sounds/kick_soft.ogg',
    label: { ru: 'Мягкая бочка', en: 'Soft kick' },
    license: 'CC0',
    source: 'https://freesound.org/people/captain%20k%20man/sounds/124998/',
    author: 'captain k man',
  },
];
