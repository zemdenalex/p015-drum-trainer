# Сэмплы метронома — первоисточники

Все 11 файлов в `public/sounds/` — **CC0** (Creative Commons Zero, public domain dedication). Лицензия проверена
10.10.2026 на странице каждого звука: блок лицензии «Creative Commons 0» → `http://creativecommons.org/publicdomain/zero/1.0/`.
Атрибуция не обязательна; авторы указаны из вежливости и в `src/data/samples.ts`.

Исходник — `-hq.mp3` preview с freesound.org (MP3 VBR ≈150–190 kbps, 44.1 kHz, без логина), не оригинал. Обработка у всех одна:
downmix в mono → 44.1 kHz → highpass (Hz в колонке) → начало за 1 ms до первого сэмпла с |amp| > 0.1·peak →
обрезка по −50 dB / лимиту длины + fade-out 30 ms → peak-normalize ≈ −1 dBFS (после кодирования) →
Ogg Vorbis q5, mono.

| id | Source URL | Автор | Лицензия | Что сделано |
|---|---|---|---|---|
| woodblock_high | https://freesound.org/people/hollandm/sounds/692828/ | hollandm | CC0 | «Woodblock-soft.wav»; HP 60 Hz, trim → 124 ms, norm −0.8 dBFS |
| woodblock_low | https://freesound.org/people/thomasjaunism/sounds/218461/ | thomasjaunism | CC0 | «wood block»; HP 60 Hz, trim → 297 ms, norm −0.9 dBFS |
| cowbell | https://freesound.org/people/timgormly/sounds/159765/ | timgormly | CC0 | «Cowbell_OS_5.aif»; HP 60 Hz, trim → 225 ms, norm −1.1 dBFS |
| claves | https://freesound.org/people/MarleneAyni/sounds/90017/ | MarleneAyni | CC0 | «claveshi.wav»; HP 60 Hz, trim → 254 ms, norm −1.1 dBFS |
| sticks | https://freesound.org/people/Robo9418/sounds/840321/ | Robo9418 | CC0 | «Wooden Short Click!» (две деревянные палочки); HP 120 Hz (гул), trim → 119 ms, norm −0.8 dBFS |
| cross_stick | https://freesound.org/people/zanderrradical/sounds/673998/ | zanderrradical | CC0 | «cross-stick.wav» (room mic); HP 60 Hz, trim → 287 ms, norm −1.1 dBFS |
| hihat_closed | https://freesound.org/people/pjcohen/sounds/45664/ | pjcohen | CC0 | «Zildjian A Custom Hi-Hat Cymbals Closed Hit»; HP 200 Hz, trim → 271 ms, norm −0.9 dBFS |
| tambourine | https://freesound.org/people/dfeltch/sounds/171658/ | dfeltch | CC0 | «tambourine one shot.wav»; HP 200 Hz, trim → 277 ms, norm −1.0 dBFS |
| shaker | https://freesound.org/people/sgossner/sounds/375638/ | sgossner | CC0 | «Shaker (shake7.wav)», Versilian CO2 CE; HP 200 Hz, trim → 216 ms, norm −1.2 dBFS |
| metronome | https://freesound.org/people/jonopodmore/sounds/607216/ | jonopodmore | CC0 | «Metronome.wav» — Wittner Taktell Piccolo, 108 BPM, 73 s; вырезан один тик (61-й из 127), HP 60 Hz, trim → 182 ms, norm −0.9 dBFS |
| kick_soft | https://freesound.org/people/captain%20k%20man/sounds/124998/ | captain k man | CC0 | «Bass Kick drum Soft Hit.wav»; HP 25 Hz, trim → 278 ms, norm −1.2 dBFS |

Отброшены при отборе: `186992` Close claves (несколько отскоков), `26245` rimshot (beatbox, не барабан),
`218460` (тот же вудблок, что `218461`), `201161` kick (сустейн > 400 ms).
Скрипты обработки — в scratchpad сессии 10.10.2026, в проект не входят.
