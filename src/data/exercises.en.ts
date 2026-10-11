import type { Group, Quality, SkillId } from './types';
import { EXTRA_EXERCISES_EN } from './exercises.extra';

// English translations of EXERCISES (same ids, same number of cues in the same order).
// Tempo is always in beats (quarter notes) per minute.

const FULCRUM =
  "Hold the stick between your thumb and index finger (the fulcrum sits roughly a third of the way up from the butt end). Your remaining fingers rest on the stick but don't clamp it.";

const BASE_EN: Record<string, { title: string; summary: string; cues: string[]; why?: string }> = {
  // ───────────── Relaxation ─────────────
  'relax-drop': {
    title: 'Stick drop',
    summary: "The stick drops onto the pad and rebounds on its own. You do nothing except stay out of its way.",
    cues: [
      FULCRUM,
      "Lift the tip of the stick 8–10 cm (3–4 in) above the pad and simply let go. Don't push it or press down.",
      'Count the small bounces. Goal: 6 or more in a row with each hand.',
      "Compare with your right hand. If the left bounces fewer times, there's tension somewhere: loosen your grip and try again.",
      "If the fingers underneath curl in against the stick on their own, that's the “propping up” habit. Open them and let the stick rest on the fulcrum.",
    ],
    why: "Shows how much rebound your left hand gives without extra help. This is your main benchmark for relaxation.",
  },
  'relax-free-left': {
    title: 'Free left-hand stroke, quarter notes',
    summary: 'One hand, slowly. The stick rebounds upward and returns to its starting height.',
    cues: [
      FULCRUM,
      "Starting height 10–15 cm (4–6 in). Strike, then let the stick rise back by itself, without pulling it up with your fingers.",
      "Watch your shoulder and forearm: they shouldn't lift the elbow toward your ear.",
      "Exhale on every stroke. If you catch yourself holding your breath, your arm has already tensed up.",
      'Every stroke should sound like the one before it. If the volume jumps around, lower your starting height.',
    ],
    why: 'Builds a free, relaxed stroke with no speed pressure. Slow, but correct.',
  },
  'relax-mirror': {
    title: 'Mirror: both hands together',
    summary: 'Both sticks strike at the same time. The left should move and sound exactly like the right.',
    cues: [
      'Watch both sticks at once. Stroke height, lift time, and wrist angle should all match.',
      'Listen: do you hear one stroke or two? If it sounds like a flam instead of a single hit, one hand is late.',
      "If the right hand feels lighter, don't force the left. Play the right slightly softer and match it to the left.",
      'Record a 20-second video from the side and compare your hands. It is the quickest check there is.',
    ],
    why: 'Your right hand already moves the “correct” way. The mirror helps your left hand copy its motion.',
  },
  'relax-copy': {
    title: 'Right shows, left copies',
    summary: 'Half a bar with the right, half a bar with the left. The left sounds and rebounds just like the right.',
    cues: [
      'First listen to how the right hand sounds: note its height, volume, and the “length” of the stroke.',
      "The left should do the same thing with the same effort. Don't add extra force.",
      "If the left sounds harder, you're pressing. Raise the tip higher and loosen your grip.",
      "Switch hands every bar rather than waiting until you're tired.",
    ],
  },

  // ───────────── Left hand ─────────────
  'left-solo-8': {
    title: 'Left hand solo, eighth notes',
    summary: 'Left hand only, even eighth notes. Every stroke comes from the wrist; the fingers only act as a safety net.',
    cues: [
      FULCRUM,
      "Your working tempo is the one where your hand doesn't tense up. If you feel tension in your forearm, drop the tempo by 10 BPM.",
      "All strokes at the same height. The tip of the stick shouldn't “fall” onto the pad.",
      "The fingers underneath don't work on every stroke. They only join in on a fast rebound.",
      'Two relaxed minutes beat six forced ones.',
    ],
    why: "The main rebound trainer for your left hand. Only raise the tempo when it's clean and light.",
  },
  'left-solo-16': {
    title: 'Left hand solo, sixteenth notes',
    summary: 'Four left-hand strokes per beat. A demanding exercise: work in short sets.',
    cues: [
      'Short sets: 20–30 seconds of work, then a pause and shake out your hand.',
      "Watch your elbow and shoulder: any shoulder lift means the tempo is above your relaxed limit.",
      "Match the volume to the first stroke of each beat: the other three should be neither louder nor softer.",
      "If your arm “jams up” (burning, shaking), end the set. That's your signal.",
    ],
  },
  'left-double-solo': {
    title: 'Left-hand double stroke with a rest',
    summary: 'Two left-hand strokes in a row, then a rest. The first comes from the wrist, the second from the rebound.',
    cues: [
      "The wrist plays the first stroke. Don't force the second with your fingers; pick it up from the rebound.",
      'Both strokes at the same volume. If the second is softer, the rebound is getting lost.',
      'Compare with “Right-hand double stroke”: can you hear the difference?',
      'If the second stroke only comes out when you press with the fingers underneath, slow down until it appears without pressing.',
    ],
    why: "Left-hand double strokes depend directly on rebound. This is the easiest place to hear it.",
  },
  'right-double-solo': {
    title: 'Right-hand double stroke (reference)',
    summary: 'The right hand shows how a double stroke should feel. Memorize the sensation.',
    cues: [
      'Notice exactly what the wrist does and what the fingers do in this exercise.',
      "Remember how easily the stick comes back. That's what you need to transfer to the left hand.",
      'Then play “Left-hand double stroke with a rest” right away and compare the feel.',
    ],
  },

  // ───────────── Single strokes ─────────────
  'singles-8': {
    title: 'Single strokes, eighth notes',
    summary: 'RLRL in eighth notes. The foundation of everything. Both hands sound the same.',
    cues: [
      "Don't watch the speed, watch for the same sound from right and left.",
      'The wrists lead the motion; the elbows barely work.',
      'Play with your eyes closed for 10 seconds: can you hear where the left hand is?',
      'Play left-hand lead (the “Left leads” button) as a separate set, since it is harder.',
    ],
  },
  'singles-acc-left': {
    title: 'Accent on the left',
    summary: 'The left hand plays the accent, the other strokes are softer. Teaches you to control the left hand’s volume.',
    cues: [
      'You make the accent with stroke height, not with pressure.',
      'Regular strokes low (3–5 cm / 1–2 in), accents 15–20 cm (6–8 in). After the accent, the hand drops back down without a pause.',
      "If the note after the accent “sticks,” you're pressing into the pad. Let the stick rebound.",
    ],
  },
  'singles-16': {
    title: 'Single strokes, sixteenth notes',
    summary: 'Four strokes per beat, hands alternating. Control and evenness.',
    cues: [
      'If your sixteenths start falling apart, drop 10 BPM and make them even.',
      "The left shouldn't be softer. If it “caves in,” listen to yourself rather than the metronome.",
      "Shake out your hands every 30 seconds instead of waiting until you're tired.",
    ],
  },
  'singles-trip': {
    title: 'Single strokes in triplets',
    summary: 'Three strokes per beat: the leading hand switches every beat. Develops independence.',
    cues: [
      'Notice that the metronome click falls on the right hand, then the left. That is normal.',
      'The hand that starts on the beat should sound the same as the one that starts on the second note.',
    ],
  },

  // ───────────── Double strokes ─────────────
  'doubles-8': {
    title: 'Double strokes, eighth notes',
    summary: 'RRLL in eighth notes. The second stroke of each pair should be no softer than the first.',
    cues: [
      'In each pair, the wrist plays the first stroke and the rebound plays the second. Listen specifically to the second.',
      "If the left hand's second stroke is weaker, slow down. Speed won't fix a weak rebound.",
      "Check your elbow: it shouldn't move back and forth.",
      'Turn on “Sound the pattern” once to hear how it should sound.',
    ],
    why: 'The key exercise for your goal: left-hand double strokes and relaxation.',
  },
  'doubles-16': {
    title: 'Double strokes, sixteenth notes',
    summary: 'RRLL in sixteenth notes: a fast cascade. Play in short sets.',
    cues: [
      'Sets of 20–30 seconds with a rest. It is easy to burn out here.',
      "If the rhythm “wanders” (the pairs are uneven), the tempo is already above your clean limit.",
      'Breathe out: exhaling at the start of each pair keeps you from holding your breath.',
    ],
  },
  'doubles-trip': {
    title: 'Three-two (RLL RRL)',
    summary: 'A single stroke, then a pair. The leading hand changes on every beat.',
    cues: [
      'The pair comes from the rebound; the single stroke flows smoothly into it.',
      'Even sound at the joins: the single and the first stroke of the pair at the same volume.',
    ],
  },

  // ───────────── Paradiddles ─────────────
  'para-single': {
    title: 'Single paradiddle',
    summary: 'RLRR LRLL. Combines single and double strokes, so it tests both techniques at once.',
    cues: [
      'Each hand’s double stroke should sound like two equal strokes, not “one-and.”',
      'The joins “R R” → “L” and “L L” → “R” are where the hand usually tenses up.',
      "Do a set starting with the left hand: it's a different pattern for your brain.",
    ],
  },
  'para-accent': {
    title: 'Paradiddle with accents',
    summary: 'Accent on the first stroke of each group. The hand moves between high and low.',
    cues: [
      "Regular strokes at 3–4 cm (about 1.5 in), accents at 15 cm (6 in). Don't confuse volume with striking force.",
      'The left-hand accent (the second group) should match the right-hand accent.',
    ],
  },
  'para-diddle': {
    title: 'Paradiddle-diddle',
    summary: 'RLRRLL in triplets. A pattern common in rock and rolls.',
    cues: [
      "The two pairs in a row (RR and LL) come from the rebound. Don't push them out.",
      'Play evenly; accents are optional.',
    ],
  },
  'para-inverted': {
    title: 'Inverted paradiddle',
    summary: 'RRLR LLRL. The pair comes first, the single strokes at the end.',
    cues: [
      'The pair at the start of the group is harder because the strong beat lands on it.',
      "This is a heavy variation for the left hand: if your hand tenses up, drop the tempo by 10–15 BPM.",
    ],
  },
  'para-double': {
    title: 'Double paradiddle',
    summary: 'RLRLRR LRLRLL in triplets: four beats.',
    cues: ['Control over a long chain: the single strokes must not speed up before the pair.'],
  },

  // ───────────── Rolls ─────────────
  'roll-5': {
    title: 'Five-stroke roll',
    summary: 'RRLLR, then LLRRL. Paired strokes with an accented finish.',
    cues: [
      'The pairs come from the rebound; one hand plays the accent from a high lift.',
      "Land the accent exactly on the beat, and don't rush it.",
    ],
  },
  'roll-7': {
    title: 'Seven-stroke roll',
    summary: 'RRLLRRL: three pairs and an accent.',
    cues: ['Play in short sets. This is the hardest roll for the left hand.'],
  },

  // ───────────── Flams ─────────────
  'flam-basic': {
    title: 'Flam',
    summary: 'A soft note right before the main one. It sounds like one “fat” stroke.',
    cues: [
      'Grace note low (2–3 cm / about 1 in), primary note high (12–15 cm / 5–6 in). Both hands touch the pad almost simultaneously.',
      'If you hear two separate strokes, bring your hands closer together in time.',
      "Play the left-hand grace note softly and precisely; don't “toss” it.",
    ],
  },
  'flam-tap': {
    title: 'Flam tap',
    summary: 'A flam, then a stroke with the same hand. Hands alternate.',
    cues: ['The tap after the flam is low and no louder than the primary note.'],
  },
  'flam-accent': {
    title: 'Flam accent',
    summary: 'A flam at the start of each triplet group.',
    cues: ['The flam is always on the beat. The other two notes are low and even.'],
  },

  // ───────────── Accents and dynamics ─────────────
  'acc-one': {
    title: 'Accent on the one',
    summary: 'One accent per bar, with the other strokes soft and even.',
    cues: [
      "The soft strokes need to be genuinely soft, not “nothing.” The left hand doesn't disappear.",
      'Height makes the accent, not pressure. Prepare the lift in advance, during the previous note.',
    ],
  },
  'acc-332': {
    title: 'Eighth notes 3+3+2',
    summary: 'Accents every three, three, and two notes. A rhythmic figure for songs and accompaniment.',
    cues: [
      'The left-hand accent in the middle of the bar should be as clear as the right-hand one.',
      'Count out loud: “one-and-two, one-and-two, one-and.”',
    ],
  },
  'acc-ghost': {
    title: 'Ghost notes',
    summary: 'Accents with very quiet notes in between. The left hand controls volume, not speed.',
    cues: [
      'Ghost notes are barely audible: the stick rises only 1–2 cm (under an inch).',
      "If you catch yourself squeezing your hand, the soft note has become too “careful.” Relax.",
      "Left-lead mode puts the accents in the left hand. That's a separate challenge.",
    ],
  },

  // ───────────── Grooves ─────────────
  'groove-8beat': {
    title: 'Rock eighths: hi-hat and backbeat',
    summary: 'The right hand plays steady eighth notes; the left adds the backbeat on 2 and 4 (both hands together).',
    cues: [
      'On the pad, the backbeat is played together with the right hand. The left strikes slightly harder.',
      "The right hand doesn't change when the left joins in.",
      'Play along with your ensemble songs at this same tempo.',
    ],
    why: 'The basic “flat” foundation that your ensemble songs are built on.',
  },
  'groove-swing': {
    title: 'Swing: ride and left hand on 2 and 4',
    summary: 'The swing ride pattern in the right hand (“spang-a-lang”) with the left hand on 2 and 4.',
    cues: [
      'The right hand’s third triplet note is light, like a soft little tail, not a third quarter note.',
      'The left hand on 2 and 4 is steady, with no accent.',
    ],
  },

  // ───────────── Endurance ─────────────
  'endur-left-80': {
    title: 'Left-hand endurance',
    summary: 'Left hand solo at an easy tempo to see when tension shows up.',
    cues: [
      "Stop at the first sign of tension (shoulder, forearm, fingers), not when your hand has “died.”",
      'Write down the time until tension appears. It should grow from week to week.',
      "Pain or numbness isn't fatigue. It is a signal to stop completely.",
    ],
    why: 'A measure of your main problem: time until tension sets in.',
  },
  'endur-singles': {
    title: 'Long single strokes',
    summary: "Five minutes of even single strokes at an easy tempo. Don't try to speed up.",
    cues: [
      "Check your shoulders, neck, and breathing every minute. If something tightens, relax it and keep going.",
      'The tempo is slow enough that you could hold a conversation.',
    ],
  },
  'cool-slow': {
    title: 'Cool-down: slow single strokes',
    summary: 'Very slow, big free strokes, then shake out your hands.',
    cues: [
      "Strike, wait, let the hand return. Don't rush.",
      'After the exercise, shake out your wrists and stretch your fingers and forearms.',
    ],
  },

  // ───────────── Grip experiment ─────────────
  'trad-grip': {
    title: 'Traditional grip: experiment',
    summary: 'Left hand in traditional grip. A short attempt at the end of a session, with no forcing.',
    cues: [
      'The stick rests in the pocket between your thumb and index finger, palm turned up. The thumb lies on top.',
      'The motion comes from forearm rotation, like turning a key. The fingers act as a safety net.',
      "Keep the tempo low. Feel matters more than sound here.",
      'Note in your log how the attempt went. The app will compare it with matched grip.',
    ],
    why: "You want to test the grip without risking your main practice. The data will show whether it helps.",
  },
};

export const GROUP_LABEL_EN: Record<Group, string> = {
  relax: 'Relaxation',
  left: 'Left hand',
  singles: 'Single strokes',
  doubles: 'Double strokes',
  paradiddles: 'Paradiddles',
  rolls: 'Rolls',
  flams: 'Flams',
  accents: 'Accents and dynamics',
  groove: 'Grooves',
  endurance: 'Endurance',
};

export const SKILL_LABEL_EN: Record<SkillId, string> = {
  relax: 'Relaxation',
  singles: 'Single strokes',
  leftSolo: 'Left-hand solo',
  doubles: 'Double strokes',
  paradiddles: 'Paradiddles',
  rudiments: 'Rudiments',
  dynamics: 'Dynamics',
  groove: 'Groove',
  endurance: 'Endurance',
};

export const QUALITY_LABEL_EN: Record<Quality, string> = {
  easy: 'Clean and easy',
  tense: 'Clean, but tense',
  sloppy: 'Got sloppy',
  fail: "Couldn't do it",
};

const TRAD_EN: Record<string, { title: string; summary: string; cues: string[]; why?: string }> = {
  'trad-taps': {
    title: 'Trad: left-hand taps, eighths',
    summary: 'Left hand only in traditional grip, low even strokes. Learning the forearm rotation without the fingers.',
    cues: [
      'Height 5–8 cm (2–3 in). The stroke is a forearm rotation, like turning a key in a lock.',
      'The ring finger underneath only supports the stick; it does not push it up.',
      'Shoulder and elbow stay calm: elbow neither pressed to the body nor flared out.',
      'Every stroke sounds the same. If the volume jumps, lower the tempo.',
    ],
    why: 'Low taps set up the core traditional-grip motion without load.',
  },
  'trad-doubles': {
    title: 'Trad: left doubles against the right',
    summary: 'Doubles: right in matched, left in traditional. The left second note comes from the rebound.',
    cues: [
      'Left first note from forearm rotation, the second from the rebound, without pushing with the fingers.',
      'Compare by ear: the left double should sound like the right double.',
      'If the thumb or forearm clamps, stop and shake the hand out.',
      'Short sets. This is an experiment, not your main work.',
    ],
    why: 'Checks whether traditional grip gives the left hand a freer second note than matched.',
  },
  'trad-accents': {
    title: 'Trad: accent and soft notes',
    summary: 'One accent and three soft notes per hand. Stick height sets the volume, not grip pressure.',
    cues: [
      'For the accent the stick is high (15–20 cm / 6–8 in), soft notes low (3–5 cm / 1–2 in).',
      'After the accent the stick stays low: a controlled stroke, no extra rebound.',
      'Left in traditional grip, right in matched. Compare which hand keeps the soft notes more even.',
      'The grip does not squeeze on the accent: height makes the volume.',
    ],
    why: 'Dynamics are what traditional grip was made for. This shows whether you gain anything.',
  },
};

export const EXERCISES_EN: Record<string, { title: string; summary: string; cues: string[]; why?: string }> = { ...BASE_EN, ...TRAD_EN, ...EXTRA_EXERCISES_EN };
