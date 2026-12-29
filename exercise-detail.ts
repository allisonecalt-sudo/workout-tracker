// exercise-detail.ts — the enriched, low-overwhelm per-exercise detail card
// (Allison Jul 9 2026).
//
// WHY this exists (separate from exercise-howto.ts): her Jul-7 voice notes asked
// for every exercise to carry a proper breakdown — numbered form steps, do/don't,
// common mistakes, a muscle-target picture, and a playable voice note. But she
// then set the hard constraint that governs the whole design:
//   "if cards have too much im gonna get overwhelmed... show whats important...
//    everything else i click to open."  (memory feedback_cards_show_important_dropdown_rest)
// So the card face shows ONLY the important, low-reading things — the ▶ voice
// note and the muscle-target picture — and Steps / Do & Don't / Common mistakes
// are each a COLLAPSED dropdown she opens on tap.
//
// CONTENT SOURCING: every cue here is derived from the already-vetted
// EXERCISE_GUIDE / EXERCISE_HOWTO text in app.ts — no new clinical claims. Her
// standing constraints are preserved verbatim (no hand/palm load — wrist stays
// out; knee pain ceiling; tall chest / flat back).
//
// VOICE NOTES: pre-generated with edge-tts (en-US-AvaMultilingualNeural — the
// same voice Claude speaks her notes in; her call Jul 9: "no i want your voice").
// MP3s live in ./assets/voice/<slug>.mp3, committed + shell-cached for offline
// gym use. The spoken script is kept in `voiceScript` so it's regenerable.
//
// VOICE CHECK (Sep 24 2026, v48 P8): the v48 plan asked for a "VOICE RE-RECORD
// QUEUED" note here for curl, hinge, plank, calf raises, modified dead bug,
// clamshells, belly breathing and pelvic tilts (second-brain
// self/health/workout-app-audit-2026-09-24/content.md #1-3, #7). Checked line by
// line in P8: that audit read v44. v45 (4404a4e) had already fixed those cards'
// visible text AND their voiceScripts, and re-recorded all eight mp3s (plus four
// more) in the same commit. So nothing is queued. This note replaces the queue
// note, because a note saying the audio is stale would be false.
// The rule stays: a voiceScript change regenerates its mp3 in the same commit.
// Never let the text and the audio say different things.
//
// ROLLOUT: this file starts with two exemplars (Bodyweight squats + the
// previously-bare Eccentric step-down) to validate the format on the live app
// before fanning the card out to all ~50 exercises.

export interface ExerciseMistake {
  mistake: string;
  fix: string;
}

export interface ExerciseDetail {
  exercise: string;
  /** Path to the pre-generated voice-note MP3 (relative to index.html). */
  voiceSrc: string;
  /** The spoken script — kept so the MP3 can be regenerated deterministically. */
  voiceScript: string;
  /** Muscle regions to highlight in the target diagram (see MUSCLE_REGIONS). */
  muscles: MuscleRegion[];
  /** Human label for the target, e.g. "Quads, glutes, core". */
  muscleLabel: string;
  /** Numbered form steps — concise, one action each. */
  steps: string[];
  dos: string[];
  donts: string[];
  mistakes: ExerciseMistake[];
}

// ---------- muscle-target diagram ----------
// A simple front-facing body silhouette. Target muscles light up in the accent
// color; everything else stays muted. Deliberately schematic — glanceability on
// a phone shelf beats anatomical precision (same philosophy as exercise-howto).

// The diagram is a body-AREA cue, not a precise anatomy chart — the muscleLabel
// text carries the exact target. So a few regions light the nearest visible
// area (e.g. 'back' lights the shoulder yoke on a front view; 'forearms' lights
// the arms for wrist work). Glanceability beats precision, same as
// exercise-howto's stick figures.
export type MuscleRegion =
  | 'neck'
  | 'shoulders'
  | 'chest'
  | 'back' // upper-back work — lit at the shoulder yoke on this front view
  | 'forearms' // arms/wrist work (tuna-can, wall lean, curls, prone row)
  | 'core'
  | 'hips' // hip flexors / hip mobility
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

const MUSCLE_BASE = '#525c54'; // muted body fill
// highlighted target. Sep 24 2026, v48 P8: was var(--accent) — sage on a
// picture read as a second primary action next to Done · Next (her rule: sage =
// "the primary action right now"). currentColor = .muscle-svg's --text-dim.
const MUSCLE_ON = 'currentColor';

export function muscleDiagram(regions: MuscleRegion[]): string {
  const on = new Set(regions);
  const lit = (...rs: MuscleRegion[]): boolean => rs.some((r) => on.has(r));
  const fill = (...rs: MuscleRegion[]): string => (lit(...rs) ? MUSCLE_ON : MUSCLE_BASE);
  // viewBox 0 0 120 200, front view, arms at sides.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200" class="muscle-svg" role="img" aria-label="Muscle target">
    <!-- head -->
    <circle cx="60" cy="20" r="12" fill="${MUSCLE_BASE}" />
    <!-- neck -->
    <rect x="55" y="31" width="10" height="8" rx="3" fill="${fill('neck')}" />
    <!-- shoulders (also lit for upper-back work) -->
    <rect x="38" y="39" width="44" height="12" rx="6" fill="${fill('shoulders', 'back')}" />
    <!-- chest -->
    <rect x="43" y="52" width="34" height="16" rx="6" fill="${fill('chest')}" />
    <!-- core / abdomen -->
    <rect x="45" y="69" width="30" height="26" rx="6" fill="${fill('core')}" />
    <!-- arms / forearms -->
    <rect x="30" y="41" width="8" height="52" rx="4" fill="${fill('forearms')}" />
    <rect x="82" y="41" width="8" height="52" rx="4" fill="${fill('forearms')}" />
    <!-- hips / glutes -->
    <rect x="44" y="96" width="32" height="16" rx="6" fill="${fill('glutes', 'hips')}" />
    <!-- thighs / quads -->
    <rect x="45" y="113" width="14" height="40" rx="6" fill="${fill('quads')}" />
    <rect x="61" y="113" width="14" height="40" rx="6" fill="${fill('quads')}" />
    <!-- hamstrings share the thigh block visually; a lower-thigh cue -->
    ${
      on.has('hamstrings')
        ? `<rect x="45" y="133" width="14" height="20" rx="6" fill="${MUSCLE_ON}" opacity="0.85" />
           <rect x="61" y="133" width="14" height="20" rx="6" fill="${MUSCLE_ON}" opacity="0.85" />`
        : ''
    }
    <!-- calves -->
    <rect x="46" y="156" width="12" height="34" rx="6" fill="${fill('calves')}" />
    <rect x="62" y="156" width="12" height="34" rx="6" fill="${fill('calves')}" />
  </svg>`;
}

// ---------- the detail data ----------

export const EXERCISE_DETAIL: Record<string, ExerciseDetail> = {
  'Bodyweight squats': {
    exercise: 'Bodyweight squats',
    voiceSrc: './assets/voice/bodyweight-squats.mp3',
    voiceScript:
      "Bodyweight squats. Feet about hip to shoulder width, toes turned slightly out, arms crossed over your chest. Lower down slowly, taking three seconds, into a comfortable depth. You don't need to go deep. Your knees can stay above ninety degrees. Pause one second at the bottom, then stand back up over three seconds. Breathe in on the way down, out on the way up. The main thing to get right: push your knees out toward your pinky toes so they don't cave inward, and stay tall through your chest. If your balance wobbles, stand near a wall and let your shoulder lightly touch it, not your hand. And never push past today's knee pain ceiling. Slow and controlled beats deep and fast.",
    muscles: ['quads', 'glutes', 'core'],
    muscleLabel: 'Quads, glutes, core',
    steps: [
      'Feet hip- to shoulder-width, toes slightly out, arms crossed over your chest.',
      'Lower for 3 seconds into a comfortable depth — knees can stay above 90°.',
      'Pause 1 second at the bottom.',
      'Stand back up over 3 seconds.',
      'Inhale on the way down, exhale on the way up.',
    ],
    dos: [
      'Push your knees out toward your pinky toes.',
      'Stay tall through your chest.',
      'Spread your weight across your whole foot — heel, big-toe base, and pinky-toe base.',
    ],
    donts: [
      "Don't let your knees cave inward.",
      "Don't grip a wall — a light shoulder-touch only if balance wobbles.",
      "Don't push past today's knee pain ceiling.",
    ],
    mistakes: [
      {
        mistake: 'Knees collapsing inward',
        fix: 'Actively push them out toward your pinky toes as you lower.',
      },
      {
        mistake: 'Chest dropping forward',
        fix: 'Cross your arms and stay tall — lead with the chest.',
      },
      {
        mistake: 'Gripping a wall for balance',
        fix: 'Stand near a wall and let your shoulder lightly touch — never your hand.',
      },
    ],
  },

  'Eccentric step-down': {
    exercise: 'Eccentric step-down',
    voiceSrc: './assets/voice/eccentric-step-down.mp3',
    voiceScript:
      'Eccentric step-down. This is a quad-control move for stairs and slopes. Stand on a low, sturdy step, like a single stair or a thick book. Put your whole weight on one leg on the step, and let the other foot hang just off the edge. Now slowly lower the hanging heel toward the floor, taking three to four full seconds. Your standing thigh is doing all the controlling. Lightly tap the floor, or just hover, then push back up through the standing leg. A fingertip on a wall for balance is fine, but no gripping and no weight through your hand. Your wrist stays completely out of this. Keep your standing knee pointing over your toes, not caving in. Start with a low step and a small range. The magic is the slow lowering, not the height. Stop the set if the knee pinches.',
    muscles: ['quads'],
    muscleLabel: 'Quads (eccentric control)',
    steps: [
      'Stand on a low, sturdy step — a single stair or a thick book.',
      'Put your whole weight on ONE leg on the step; let the other foot hang off the edge.',
      'Slowly lower the hanging heel toward the floor over 3–4 seconds.',
      'Lightly tap the floor (or just hover), then push back up through the standing leg.',
    ],
    dos: [
      'Let the standing thigh do all the controlling — slow is the whole point.',
      'Keep the standing knee pointing over your toes.',
      'Start with a low step and a small range.',
    ],
    donts: [
      // v61 (Sep 28 2026), checker's carry-over k: reworded to start with
      // "Don't" — the whole point of the new donts-shape test.
      "Don't grip or put weight through your hand — your wrist stays out of this.",
      "Don't let the standing knee cave inward.",
      "Don't chase height — the magic is the slow lowering, not the depth.",
    ],
    mistakes: [
      {
        mistake: 'Dropping down fast',
        fix: 'Count 3–4 full seconds on the way down — the eccentric lowering is the exercise.',
      },
      {
        mistake: 'Leaning on your hand for balance',
        fix: 'A fingertip on the wall only — no grip, no weight through the wrist.',
      },
      {
        mistake: 'Knee pinching',
        fix: 'Stop the set — lower the step height and reduce the range.',
      },
    ],
  },
  // ===== AUTO-GENERATED (workflow) — 45 exercises, verified =====
  '1 kg biceps curl': {
    exercise: '1 kg biceps curl',
    voiceSrc: './assets/voice/1-kg-biceps-curl.mp3',
    // v60 · fix (Sep 28 2026, health check): "one kilogram" was still fixed
    // in the spoken line — the LOAD CHIP is where she actually picks 1 or 2
    // kg (rule 8e, same fix the row's own mp3 already got in v55 fix r3).
    // Regenerated with the same edge-tts voice (en-US-AvaMultilingualNeural),
    // same pipeline as the row/hinge mp3s.
    voiceScript:
      "This is the biceps curl — one or two kilos, whichever you picked. Hold the weight lightly with your elbow tucked at your side and your forearm hanging straight down. Keep your wrist and fingers neutral and straight the whole time. Curl the forearm up toward your shoulder, keeping the elbow pinned in place, so only the forearm moves. Then lower slowly under control. Do the reps on your screen. The main cue: hold light and stay controlled. The main don't: don't let the wrist bend back, and don't swing your body for momentum. Light hold, wrist neutral, and pain tells — a little pain is fine, back off if it's sharp, climbing, or still there tomorrow.",
    muscles: ['forearms'],
    muscleLabel: 'Biceps (arm)',
    steps: [
      // v55 · fix r1 (Sep 27 2026): "the 1 kg" → "the weight" — the LOAD CHIP
      // is where she picks 1 or 2 kg now (rule 8e). Text only; voiceScript/
      // voiceSrc above are unchanged (the mp3 wasn't re-recorded this pass).
      'Hold the weight lightly, elbow tucked at your side, forearm hanging down, wrist and fingers neutral and straight.',
      'Curl the forearm up toward your shoulder, keeping the elbow pinned in place so only the forearm moves.',
      'Lower slowly under control.',
      'Do the reps on your screen. Pain tells — back off if it is sharp, climbing, or still there tomorrow.',
    ],
    dos: [
      'Hold the weight lightly, wrist and fingers neutral',
      'Keep the elbow tucked and pinned at your side',
      'Lower slow and controlled',
      'Back off if it is sharp, climbing, or still there tomorrow',
    ],
    donts: [
      "Don't let the wrist bend back or hyperextend",
      "Don't swing the body for momentum",
      "Don't let the elbow drift forward",
      "Don't over-grip or go too heavy",
    ],
    mistakes: [
      {
        mistake: 'Swinging the body or the elbow drifting forward for momentum.',
        fix: "Keep the elbow pinned and go slow and controlled — that's the work.",
      },
      {
        mistake: 'Over-gripping or too-heavy, which makes the wrist bend back.',
        fix: 'Hold lightly with a neutral wrist — lighter is right.',
      },
    ],
  },
  // Sep 7 2026 (v30). The indoor half of the cardio either/or. NOTE the hard
  // rule this card obeys: NO duration and no weekly-changing number anywhere in
  // the script or the steps — the block is 10 minutes in A and B and 25 in C,
  // and a baked number went stale in this repo once already. It says "your
  // minutes" and lets the timer be the source of truth.
  'Apartment cardio': {
    exercise: 'Apartment cardio',
    voiceSrc: './assets/voice/apartment-cardio.mp3',
    voiceScript:
      "Apartment cardio. This is the walk, done inside, on the days you don't want to go out — and you don't have to invent it or remember it. Start the timer and the strip on screen runs the routine for you: five easy moves, two minutes each, cycling in order until your minutes are up, and the screen always tells you which one is live right now. You begin with easy marching in place, arms loose and swinging, just getting moving. Then step touch, side to side: step out, tap the other foot in, and reach the arms as you go. Then knee lifts, marching taller, bringing the opposite hand toward the knee. Then heel kicks back, light and quiet, with one foot always on the floor. And you finish with marching again, a bit quicker, warm but still able to talk. That last part is the whole rule for effort: conversational, full sentences, never breathless. Nothing here jumps and nothing lands hard, so it stays quiet for the neighbours and easy on your back, and there's nothing to grip and no hands on the floor. If you'd rather take the building stairs, that's a great swap — same minutes, up at an easy effort, and walk down as your rest. Otherwise, just start the timer and follow the screen.",
    muscles: ['quads', 'glutes', 'calves'],
    muscleLabel: 'Legs + cardio — indoor warm-up',
    steps: [
      'Tap Start timer — the strip below runs itself and tells you which move is live.',
      'Easy marching in place: loose arms swinging, just get moving.',
      'Step touch, side to side: step out, tap the other foot in, reach the arms as you go.',
      'Knee lifts: march taller, bring the opposite hand toward the knee.',
      'Heel kicks back: light and quiet, one foot always on the floor.',
      'Marching, a bit quicker: finish warm, still able to talk.',
      'It loops back round until your minutes are done. Tap done when the timer ends.',
    ],
    dos: [
      'Keep it conversational — full sentences, never breathless.',
      'Let the screen tell you the move; you just follow it.',
      'Keep one foot on the floor — quiet for the neighbours, kind to your back.',
      'Building stairs are a fine swap: same minutes, up easy, walk down as the rest.',
    ],
    donts: [
      "Don't jump or add hops — no flight phase in this one.",
      "Don't put your hands on the floor or grip anything.",
      "Don't push the pace until your breathing goes ragged.",
      // v61 (Sep 28 2026), checker's carry-over k: every donts entry starts
      // with "Don't"/"Never" (tests/pain-rule.test.ts) — this used to be a
      // bare question ("Can't go out? This is the lane."), which read fine
      // but broke that shape.
      "Don't skip cardio just because you can't go outside — this is the lane.",
    ],
    mistakes: [
      {
        mistake: 'Turning it into a HIIT session and going breathless.',
        fix: 'Ease back to conversational — this is a warm-up, not a workout on its own.',
      },
      {
        mistake: 'Adding jumping jacks or hops because it feels too easy.',
        fix: 'Stay grounded — one foot on the floor. Go a little quicker instead if you want more.',
      },
      {
        mistake: 'Stopping between moves to work out what comes next.',
        fix: 'Keep moving and glance at the screen — it already switched for you.',
      },
    ],
  },
  'Belly breathing': {
    exercise: 'Belly breathing',
    voiceSrc: './assets/voice/belly-breathing.mp3',
    voiceScript:
      'Belly breathing. Lie on your back with your knees bent and feet flat, and let your arms rest relaxed at your sides. Breathe in through your nose for four seconds, and let your belly rise while your chest stays still. Then breathe out slowly through your mouth for six seconds, longer than the inhale, and feel your belly settle flat. The main thing here: let your belly lead, not your chest. Keep your arms loose. If your chest starts rising instead, slow down and put less effort into the inhale. Take five to eight slow breaths.',
    muscles: ['core'],
    muscleLabel: 'Diaphragm / core',
    steps: [
      'Lie on your back, knees bent, feet flat.',
      'Rest your arms loosely at your sides.',
      'Inhale through your nose for 4 seconds — let your belly rise while your chest stays still.',
      'Exhale slowly through your mouth for 6 seconds, letting your belly settle flat.',
      'Repeat for 5 to 8 slow breaths.',
    ],
    dos: [
      'Let your belly rise, not your chest — the diaphragm leads.',
      'Keep the exhale slow and longer than the inhale.',
      'Keep your arms relaxed at your sides.',
    ],
    donts: [
      "Don't tense your shoulders or arms — let them rest loose at your sides.",
      "Don't rush the exhale.",
      "Don't let your chest rise instead of your belly.",
    ],
    mistakes: [
      {
        mistake: 'Chest rises instead of the belly — breathing too shallow.',
        fix: 'Slow down and put less effort into the inhale so the belly leads.',
      },
      {
        mistake: 'Rushing the exhale.',
        fix: 'Make the exhale longer than the inhale — about 6 seconds.',
      },
    ],
  },
  'Biceps stretch — left': {
    exercise: 'Biceps stretch — left',
    voiceSrc: './assets/voice/biceps-stretch-left.mp3',
    voiceScript:
      // v61 (Sep 28 2026), checker's carry-over k (v60 round-2 should #6): the
      // tail used to end "...or just stop. Never push through wrist pain." —
      // the same alarm-toned wording v60 already replaced on the RIGHT side's
      // own script. Matched to it here (regenerate the mp3 in the same commit
      // — VOICE NOTES above).
      "Biceps stretch, left side. Stand sideways to a wall with your left arm nearest it. Raise that arm to shoulder height, turn the palm up, and place it flat on the wall with your fingers spread. Now slowly turn your body away from the wall until you feel the stretch in your biceps and the front of your shoulder. Hold for about forty-five seconds and keep breathing. Remember, this is not a wrist stretch, so don't force the wrist back and don't rotate the palm down. Keep the wrist comfortable. If it complains, bend the elbow slightly — a little pain is fine, back off if it's sharp, climbing, or still there tomorrow.",
    muscles: ['shoulders'],
    muscleLabel: 'Biceps + front of shoulder',
    steps: [
      'Stand sideways to a wall with your left arm nearest to it.',
      'Raise your left arm to shoulder height and rotate the palm up.',
      'Place the palm flat on the wall with your fingers spread.',
      'Slowly turn your body away from the wall until you feel the biceps stretch.',
      'Hold for about 45 seconds and keep breathing.',
    ],
    dos: [
      'Keep the palm flat at shoulder height, fingers spread.',
      'Turn away from the wall until you feel it in the biceps and front of the shoulder.',
      'Keep the wrist comfortable and breathe steadily.',
    ],
    donts: [
      "Don't force the wrist back — this isn't a wrist stretch.",
      "Don't rotate the palm down.",
      "Don't push through wrist pain — a little is fine, back off if it is sharp, climbing, or still there tomorrow.",
    ],
    mistakes: [
      {
        mistake: 'Treating it like a wrist stretch and forcing the wrist backward.',
        fix: 'Keep the wrist neutral and comfortable; feel the stretch in the biceps, not the wrist.',
      },
      {
        mistake: 'The wrist complains as you turn away from the wall.',
        fix: 'Bend the elbow slightly, or stop.',
      },
      {
        mistake: 'Rotating the palm down during the hold.',
        fix: "Keep the palm turned up and flat on the wall — don't rotate it down.",
      },
    ],
  },
  'Biceps stretch — right': {
    exercise: 'Biceps stretch — right',
    voiceSrc: './assets/voice/biceps-stretch-right.mp3',
    voiceScript:
      "Biceps stretch, right side. Stand sideways to the wall with your right arm closest. Raise that arm to shoulder height, rotate your palm up, and place it flat on the wall with your fingers spread. Now slowly turn your body away from the wall until you feel the stretch in your biceps and the front of your shoulder. Hold there for about forty-five seconds and keep breathing. Remember, this is not a wrist stretch, so don't force the wrist back and don't rotate the palm down. Keep the wrist comfortable. If it complains, bend the elbow slightly — a little pain is fine, back off if it's sharp, climbing, or still there tomorrow.",
    muscles: ['shoulders', 'chest'],
    muscleLabel: 'Biceps + front of shoulder',
    steps: [
      'Stand sideways to a wall with your right arm nearest.',
      'Raise your right arm to shoulder height and rotate the palm up.',
      'Place the palm flat on the wall, fingers spread.',
      'Slowly turn your body away from the wall until you feel the stretch in the biceps and front of the shoulder.',
      'Hold about 45 seconds, breathing steadily.',
    ],
    dos: [
      'Keep the palm flat on the wall at shoulder height, fingers spread.',
      'Turn your body away from the wall until the biceps stretches.',
      'Keep the wrist comfortable.',
      'Breathe steadily through the hold.',
    ],
    donts: [
      "Don't force the wrist back — this isn't a wrist stretch.",
      "Don't rotate the palm down.",
      "Don't push through wrist pain — a little is fine, back off if it is sharp, climbing, or still there tomorrow.",
      "Don't stay locked out if the wrist complains — bend the elbow slightly.",
    ],
    mistakes: [
      {
        mistake: 'Treating it like a wrist stretch and forcing the wrist back.',
        fix: 'Keep the wrist neutral and comfortable — the stretch belongs in the biceps, not the wrist.',
      },
      { mistake: 'The wrist complains during the hold.', fix: 'Bend the elbow slightly, or stop.' },
      { mistake: 'Rotating the palm down.', fix: 'Keep the palm up and flat against the wall.' },
    ],
  },
  // Round-2 Week-2 addition (2026-09-07) — the first palms-on-floor move since
  // April, at the beginner rung of the weight-bearing ladder. Both hands stay
  // DOWN (symmetric load); the full bird dog, where one hand lifts, is the next
  // rung. Her stop rule leads every section: pain ends it, pressure doesn't.
  // Round-2 Week-4 (Sep 19 2026) — the road's split squat. Cues derived from
  // the EXERCISE_GUIDE entry in app.ts; the "fingertips, no grip, no weight
  // through the hands" line is her standing hand constraint, kept verbatim even
  // though she said tonight the wrist is healing — balance-only is the point.
  'Supported split squat': {
    exercise: 'Supported split squat',
    voiceSrc: './assets/voice/supported-split-squat.mp3',
    voiceScript:
      'Supported split squat. Stand a long step in front of a chair or the couch, and rest your fingertips on it, for balance only. Light touch. No gripping, and no weight through your hands. Front foot flat, back heel up. Keep your chest tall and lower straight down, so the back knee moves toward the floor and the front thigh comes near parallel. Think elevator, not escalator. Then push through the front heel to stand. Keep the range shallow, and do the reps on your screen. If the front knee pinches, or you wobble a lot, make the range smaller and keep your fingertips down. That is the right call, not a failure.',
    muscles: ['quads', 'glutes', 'core'],
    muscleLabel: 'Quads + glutes, one leg at a time',
    steps: [
      'Stand a long step in front of the couch or a sturdy chair; fingertips on it for balance only.',
      'One foot forward and flat; the other foot back with the heel up. Chest tall.',
      'Lower straight down — back knee toward the floor, front thigh near parallel. Elevator, not escalator.',
      'Push through the front heel to stand.',
      'Keep it shallow. Do the reps on your screen.',
    ],
    dos: [
      'Keep the fingertips down the whole set — a light touch is the support.',
      'Keep the front knee tracking over the front foot, not caving in.',
      'Stay tall through the chest; the torso goes down, not forward.',
      'Make the range smaller the moment the front knee pinches.',
    ],
    donts: [
      "Don't grip the couch or lean weight into your hands — balance only.",
      "Don't let the front heel lift; drive through it.",
      "Don't push past today's knee pain ceiling.",
    ],
    mistakes: [
      {
        mistake: 'Torso pitching forward as you lower.',
        fix: 'Think elevator: drop straight down between the feet, chest tall, eyes forward.',
      },
      {
        mistake: 'Front knee drifting inward.',
        fix: 'Push the knee out toward the pinky toe, same cue as your squats.',
      },
      {
        mistake: 'Wobbling a lot, so you start gripping the couch.',
        fix: 'Widen the stance a little front-to-back and shorten the range — the fingertips stay a light touch.',
      },
    ],
  },

  // v73.1 (Nov 11 2026): the Round 3 wording of the split squat, looked up by the Round 3 exercise's
  // `detailKey`. Round 2's card above is untouched. Her wrist is fine now (Nov 11: "writs ti s good"), so
  // the old fingertips-only wrist rule is gone; hold a chair or counter lightly. The pain rule is hers
  // (workout-rules.md section 0). The video stays the name-keyed one in exercise-visuals.ts.
  'Supported split squat (Round 3)': {
    exercise: 'Supported split squat',
    voiceSrc: './assets/voice/supported-split-squat-r3.mp3',
    voiceScript:
      "Supported split squat. Stand a long step in front of a chair or the counter, and hold it lightly for balance. Front foot flat, back heel up. Keep your chest tall and lower straight down, shallow, so the back knee moves toward the floor and the front knee stays over the toes, not past. Then push through the front heel to stand. Do the reps on your screen. If you wobble a lot, make the range smaller. A little pain is okay. If it is above your usual, hold, and don't add. If it is sharp, climbing during the set, or not settled by the next morning, step back.",
    muscles: ['quads', 'glutes', 'core'],
    muscleLabel: 'Quads + glutes, one leg at a time',
    steps: [
      'Stand a long step in front of a chair or the counter; hold it lightly for balance.',
      'One foot forward and flat; the other foot back with the heel up. Chest tall.',
      'Lower straight down, shallow. Back knee toward the floor, front knee over the toes, not past.',
      'Push through the front heel to stand.',
      'Do the reps on your screen. Wobbling a lot? Make the range smaller.',
    ],
    dos: [
      'Hold the chair or counter lightly. It is there for balance.',
      'Keep the front knee over the toes, not past, and tracking over the front foot.',
      'Stay tall through the chest; the torso goes down, not forward.',
      'A little pain is OK. Above your usual, hold and do not add.',
    ],
    donts: [
      "Don't let the front knee travel past the toes.",
      "Don't let the front heel lift; drive through it.",
      "Don't push on through sharp pain, pain that climbs during the set, or pain that has not settled by the next morning. Step back.",
    ],
    mistakes: [
      {
        mistake: 'Torso pitching forward as you lower.',
        fix: 'Think elevator: drop straight down between the feet, chest tall, eyes forward.',
      },
      {
        mistake: 'Front knee drifting inward.',
        fix: 'Push the knee out toward the pinky toe, same cue as your squats.',
      },
      {
        mistake: 'Wobbling a lot.',
        fix: 'Shorten the range a little and hold the chair lightly. That is the right call, not a failure.',
      },
    ],
  },

  'Bird dog (legs only)': {
    exercise: 'Bird dog (legs only)',
    voiceSrc: './assets/voice/bird-dog-legs-only.mp3',
    voiceScript:
      "Bird dog, legs only. This is your first move back on your hands, so we start at the gentlest rung. Get on your hands and knees. Hands flat under your shoulders with your fingers turned slightly out, knees under your hips, back long and flat. If flat palms bother you, make fists and rest on your knuckles instead. If that still bothers you, put your hands up on the couch or a low step — the higher your hands, the less weight goes through them. Both hands stay down the whole time. Now slide one leg straight back until it's level with your body. Hold two seconds, then lower it with control. Alternate sides, six each side, two sets. Keep your hips square, like you're balancing a cup on your lower back, and keep your neck long with your eyes on the floor. Here's the rule that matters most: pressure and stretch are fine, and a little pain is fine too — back off if it's sharp, climbing, or still there the next morning, and shake your hands out and call it for today.",
    muscles: ['core', 'glutes', 'back', 'forearms'],
    muscleLabel: 'Deep core + glutes (with light, even hand load)',
    steps: [
      'On hands and knees: hands flat under the shoulders, fingers turned slightly out; knees under the hips.',
      'Fists instead of flat palms, or hands up on the couch / a low step, if flat palms bother you — both hands stay down either way.',
      'Long flat back, neck long, eyes on the floor.',
      'Slide ONE leg straight back until it is level with your body. Hold 2 seconds.',
      'Lower with control and switch sides. 6 each side, 2 sets.',
    ],
    dos: [
      'Keep BOTH hands down the whole time — this rung is legs only.',
      'Keep the hips square; a hip bone should not roll open.',
      'Hold 2 seconds at the top and lower slowly.',
      'Raise your hands onto the couch or a step if the floor is too much.',
    ],
    donts: [
      "Don't lift a hand or an arm — the full bird dog is the next rung.",
      // v61 (Sep 28 2026), checker's carry-over k: reworded as a "Don't" —
      // it used to read "A little pain is fine — back off if...", which sat
      // under a red ✗ in the Don't list saying the OPPOSITE of a don't
      // (tests/pain-rule.test.ts's new "every donts starts with Don't/Never"
      // check).
      "Don't stop for a little pain — back off if it's sharp, climbing, or still there tomorrow morning.",
      "Don't let the low back sag or the leg swing up past level.",
      "Don't crane your neck up to look forward.",
    ],
    mistakes: [
      {
        mistake: 'Wrist or palm discomfort on the floor.',
        fix: 'Turn the fingers out a little more, switch to fists, or move the hands up onto the couch or a low step.',
      },
      {
        mistake: 'Hips rolling open as the leg goes back.',
        fix: 'Lift the leg less and keep both hip bones pointing at the floor.',
      },
      {
        mistake: 'Feeling it in the low back instead of the glute.',
        fix: 'Lower the leg to hip height, no higher, and squeeze the glute to lift it.',
      },
    ],
  },
  'Bodyweight hip hinge': {
    exercise: 'Bodyweight hip hinge',
    voiceSrc: './assets/voice/bodyweight-hip-hinge.mp3',
    // v55 (Sep 27 2026): the old line ended "nothing heavier without Lisa" —
    // her rule 8e, "Get rid of Lisa. I decide based on pain" (Sep 26 23:15).
    // Regenerated with edge-tts (same voice, en-US-AvaMultilingualNeural) —
    // see VOICE NOTES above.
    voiceScript:
      "Bodyweight hip hinge. Stand tall, feet hip-width, with soft, unlocked knees and your hands resting on the front of your thighs. Now hinge at the hips — push your butt back as your hands slide down your thighs toward your knees. Keep your spine flat and neutral the whole way, and you'll feel it in your hamstrings and glutes. Then stand back up by driving your hips forward and squeezing your glutes. The main thing: push your hips back, don't squat down. And don't round your low back — keep it flat the whole way. Today you hold two kilos, in your hands. A little pain is OK, keep moving — but sharp pain, climbing pain, or pain still there the next morning means back off.",
    muscles: ['hamstrings', 'glutes', 'hips'],
    muscleLabel: 'Hamstrings + glutes (hip hinge)',
    steps: [
      'Stand tall, feet hip-width, knees soft and unlocked, hands resting on the front of your thighs.',
      'Hinge at the hips — push your butt back as your hands slide down your thighs toward your knees.',
      'Keep your spine flat and neutral the whole way; feel the load in your hamstrings and glutes.',
      'Stand back up by driving your hips forward and squeezing your glutes. Do the reps on your screen.',
    ],
    dos: [
      'Push your hips back, not down.',
      'Keep your spine flat and neutral the whole way.',
      'Keep a soft, unlocked bend in your knees.',
      'Feel it in your hamstrings and glutes.',
    ],
    donts: [
      "Don't round your low back — flat spine the whole way.",
      "Don't squat down — the move is hips back, not knees forward.",
      "Don't lock your knees.",
      // Sep 24 2026, v48 P8: the one rule, said once — the card's steps and the
      // screen's reps already say "bodyweight or the 1 kg". v55 (Sep 27 2026):
      // "nothing heavier without Lisa" retired (rule 8e) — the pain rule
      // replaces it: her own call, by how it feels. v61 (Sep 28 2026): reworded
      // as a "Don't" — it used to read "A little pain is OK, keep moving; ...",
      // the opposite of a don't under a red ✗ (checker's carry-over k).
      "Don't stop for a little pain — back off if it's sharp, climbing, or still there next morning.",
    ],
    mistakes: [
      {
        mistake: 'Squatting down with the knees going forward instead of hinging.',
        fix: 'Push your hips back rather than dropping your knees forward.',
      },
      {
        mistake: 'Letting the low back round.',
        fix: 'Keep your spine flat and neutral the whole way up and down.',
      },
      { mistake: 'Locking the knees.', fix: 'Keep a soft, unlocked bend in the knees throughout.' },
    ],
  },
  'Both knees to chest': {
    exercise: 'Both knees to chest',
    voiceSrc: './assets/voice/both-knees-to-chest.mp3',
    voiceScript:
      "Both knees to chest. Lie on your back on the mat, bend both knees, and bring them up toward your chest. Wrap your hands around your shins and pull both knees gently in. Let your low back round and soften underneath you, and breathe into it. Hold here for about forty-five seconds. Keep it easy, don't grip hard or yank the knees in. And keep your head resting on the mat, don't lift your head or neck to pull harder. A gentle rock side to side is fine if it feels good. Just relax and let the low back release.",
    muscles: ['back'],
    muscleLabel: 'Low back (lumbar release)',
    steps: [
      'Lie on your back on the mat.',
      'Bend both knees and bring them up toward your chest.',
      'Wrap your hands around your shins.',
      'Pull both knees gently in and let your low back round and soften.',
      'Hold for 45 seconds, breathing into your low back.',
    ],
    dos: [
      'Pull both knees gently in, hands around your shins.',
      'Let your low back round and soften.',
      'Breathe into your low back.',
      'A gentle side-to-side rock is fine if it feels good.',
    ],
    donts: ["Don't grip hard.", "Don't lift your head or neck off the mat to pull harder."],
    mistakes: [
      {
        mistake: 'Gripping and yanking the knees in hard.',
        fix: 'Ease off and let the low back round and soften instead of forcing it.',
      },
      {
        mistake: 'Lifting the head and neck off the mat to pull deeper.',
        fix: 'Keep your head resting on the mat and let your hands do the gentle pulling.',
      },
      {
        mistake: 'Pushing into a pinch or sharp pressure in the spine.',
        fix: 'A pinch or sharp pressure IN your spine (not a gentle stretch) means ease off and shorten the range — check with your PT first if your back is sensitive to bending forward.',
      },
    ],
  },
  'Calf stretch on wall — left': {
    exercise: 'Calf stretch on wall — left',
    voiceSrc: './assets/voice/calf-stretch-on-wall-left.mp3',
    voiceScript:
      "Calf stretch on the wall, left leg. Face the wall and put both hands on it. Step your left leg back and keep it straight, then press that heel flat into the floor with your toes pointing forward. Now bend your right front knee and lean gently into the wall until you feel the stretch in your left calf. The main thing to remember: keep that back heel pressed down. If it lifts, you lose the stretch. Don't bounce, just hold a steady lean for about forty-five seconds and breathe. Nice and easy.",
    muscles: ['calves'],
    muscleLabel: 'Calf (back lower leg)',
    steps: [
      'Face the wall and place both hands on it.',
      'Step your LEFT leg back and keep it straight, with the toes pointing forward.',
      'Press the back (left) heel down flat into the floor.',
      'Bend your right front knee and lean in toward the wall.',
      'Hold the stretch for 45 seconds, steady.',
    ],
    dos: [
      'Keep the back left leg straight, heel pressed down.',
      'Point the back toes forward.',
      'Bend the front knee and lean in steadily.',
    ],
    donts: [
      "Don't let the back heel lift — that loses the stretch.",
      "Don't bounce — steady lean only.",
    ],
    mistakes: [
      {
        mistake: 'The back heel lifts off the floor.',
        fix: "Press the heel down flat — that's where the stretch comes from.",
      },
      {
        mistake: 'Bouncing to push deeper into the stretch.',
        fix: 'Hold a steady lean instead of bouncing.',
      },
    ],
  },
  'Calf stretch on wall — right': {
    exercise: 'Calf stretch on wall — right',
    voiceSrc: './assets/voice/calf-stretch-on-wall-right.mp3',
    voiceScript:
      "Calf stretch on wall, right side. Stand facing the wall and place both hands on it. Step your right leg straight back and press that heel down into the floor. Then bend your left front knee and lean in toward the wall until you feel the stretch in your right calf. Keep the back leg straight and your toes pointing forward. The main thing here: keep that back heel pressed down. If it lifts, you lose the stretch. And don't bounce, just a steady lean. Hold it for forty-five seconds and breathe.",
    muscles: ['calves'],
    muscleLabel: 'Calf (gastrocnemius)',
    steps: [
      'Stand facing a wall and place both hands on it.',
      'Step your RIGHT leg straight back, keeping it straight, and press the heel down into the floor.',
      'Bend your LEFT front knee and lean in toward the wall.',
      'Keep the back leg straight with toes pointing forward, and hold for 45 seconds.',
    ],
    dos: [
      'Press the back heel down into the floor.',
      'Keep the back (right) leg straight, toes pointing forward.',
      'Bend the front knee and lean steadily into the wall.',
    ],
    donts: [
      "Don't let the back heel lift — that loses the stretch.",
      "Don't bounce — steady lean only.",
    ],
    mistakes: [
      {
        mistake: 'The back heel lifts off the floor, so the stretch disappears.',
        fix: "Press the heel down and keep it planted the whole time — that's where the stretch lives.",
      },
      {
        mistake: 'Bouncing to try to push deeper into the stretch.',
        fix: 'Hold a steady lean instead — no bouncing.',
      },
    ],
  },
  'Doorway pec stretch': {
    exercise: 'Doorway pec stretch',
    voiceSrc: './assets/voice/doorway-pec-stretch.mp3',
    voiceScript:
      "Doorway pec stretch. Stand in a doorway and rest your forearms on the frame, elbows bent to about ninety degrees and level with your shoulders — that's your T-shape. Keep your chest forward, your spine tall, and your head neutral. Now slowly step one foot through the doorway until you feel a stretch across your chest, and hold there, breathing easily, for about thirty to forty-five seconds. The main thing: don't let your elbows drop below shoulder height. And don't arch your low back or poke your chin forward — stay tall and open through the chest.",
    muscles: ['chest'],
    muscleLabel: 'Chest (pectorals — sternal fibers)',
    steps: [
      'Stand in a doorway with your forearms flat on the frame, elbows bent about 90 degrees in an L / T-shape, at shoulder height.',
      'Set your posture: chest forward, head neutral (no chin poke), spine tall.',
      'Slowly step one foot through the doorway until you feel a stretch across your chest.',
      'Hold about 30 to 45 seconds, breathing easily and keeping your spine tall.',
    ],
    dos: [
      'Keep elbows at shoulder height, bent about 90 degrees (T-shape).',
      'Step one foot through slowly until you feel the chest stretch.',
      'Chest forward, spine tall, breathe.',
    ],
    donts: [
      "Don't let your elbows drop below shoulder height.",
      "Don't poke your chin forward — keep your head neutral.",
      "Don't arch your low back.",
    ],
    mistakes: [
      {
        mistake: 'Elbows drift below shoulder height, so the stretch misses the chest.',
        fix: 'Reset your forearms on the frame with elbows level with your shoulders in the T-shape.',
      },
      {
        mistake: 'Chin pokes forward as you step through.',
        fix: 'Keep your head neutral and your spine tall.',
      },
      {
        mistake: 'Arching the low back to reach for more stretch.',
        fix: 'Keep the spine tall and let the stretch come from stepping through, not from arching.',
      },
    ],
  },
  'Figure-4 stretch': {
    exercise: 'Figure-4 stretch',
    voiceSrc: './assets/voice/figure-4-stretch.mp3',
    voiceScript:
      "Figure-4 stretch. Lie on your back, knees bent, feet flat. Cross your right ankle over your left knee, so your right leg makes a figure-4 shape, and let that right knee fall open to the side. To go a little deeper, use your forearms, not your hands, to gently draw your left leg toward you. Keep your wrists off and hook with the forearms only. Let the bent knee open passively, don't force it down. And don't push for depth, this is about opening the hip, not deepening it. Hold for forty-five seconds, breathing slow, then switch sides.",
    muscles: ['hips', 'glutes'],
    muscleLabel: 'Piriformis + outer hip',
    steps: [
      'Lie on your back, knees bent, feet flat.',
      'Cross your right ankle over your left knee to make a figure-4 shape.',
      'Let the right knee fall open outward to open the right hip.',
      'Using your forearms (not your hands), gently draw the left leg toward you.',
      'Hold 45 seconds, breathing slowly, then switch sides.',
    ],
    dos: [
      'Let the bent knee open passively, outward.',
      'Draw the leg in with your forearms only, wrists off.',
      'Hold 45 sec each side and breathe slow.',
    ],
    donts: [
      "Don't grip with your hands, forearm-hook only.",
      "Don't force the bent knee down or outward.",
      "Don't push for depth, it's opening, not deepening.",
    ],
    mistakes: [
      {
        mistake: 'Forcing the bent knee down with your other hand.',
        fix: "Let the knee open passively, don't push it.",
      },
      {
        mistake: 'Gripping the leg with your hands to pull it in.',
        fix: 'Hook with your forearms only and keep your wrists off.',
      },
    ],
  },
  'Forearm plank': {
    exercise: 'Forearm plank',
    voiceSrc: './assets/voice/forearm-plank.mp3',
    voiceScript:
      "Forearm plank. Set your forearms on the mat with your elbows right under your shoulders, and tuck your toes. Here's the key: stay up on your forearms only — your hands and wrists stay off the floor. Lift into a straight line from your head all the way to your heels. Now the part that does the work: tuck your tailbone under, squeeze your glutes, and pull your ribs down. That small tuck makes the same hold harder, without adding a second. Hold for the time on your screen and keep breathing through it. Quality beats survival time — come down when the line breaks, not when the timer ends.",
    muscles: ['core', 'glutes', 'shoulders'],
    muscleLabel: 'Core + glutes (trunk stability)',
    steps: [
      'Set your forearms on the mat with elbows under your shoulders — hands and wrists stay off the floor.',
      'Tuck your toes and lift up onto your forearms.',
      'Make a straight line from head to heels, squeezing your glutes and core so your hips stay level with your shoulders.',
      'Tuck your tailbone under and pull your ribs down — a small tilt of the pelvis, held the whole time.',
      'Hold for the time on your screen, breathing through the hold.',
    ],
    dos: [
      'Keep elbows under your shoulders, weight on forearms only.',
      'Squeeze glutes and core so hips stay level with your shoulders.',
      'Hold the tailbone tuck the whole time — it is the difference between an easy plank and a working one.',
      'Hold the straight line head to heels and breathe through it.',
    ],
    donts: [
      "Don't drop onto your palms — forearms only, wrists stay off.",
      "Don't let your hips sag or pike out of line.",
      "Don't chase a longer hold — the tuck is what makes it harder, not the clock.",
    ],
    mistakes: [
      {
        mistake: 'Dropping down onto your hands or palms.',
        fix: 'Stay up on your forearms with your wrists off the floor.',
      },
      {
        mistake: 'Hips sagging or piking out of the line.',
        fix: 'Squeeze your glutes and core to hold a flat line from head to heels.',
      },
      {
        mistake: 'Jumping to a longer hold too soon.',
        fix: 'Hold the time on your screen — the tuck is the progression.',
      },
    ],
  },
  // Round-2 Week-2 addition (2026-09-07) — the modified dead bug graduates: the
  // opposite arm now reaches overhead with the leg. Queued as the "free win"
  // since Jun 22; the arms travel through the AIR, so it stays zero wrist load.
  'Full dead bug': {
    exercise: 'Full dead bug',
    voiceSrc: './assets/voice/full-dead-bug.mp3',
    voiceScript:
      "Full dead bug. This is the level up from the modified version you've been doing. Same start: on your back, hips and knees both at ninety degrees in the air, shins parallel to the ceiling. Now reach both arms straight up toward the ceiling. Extend one leg out low, and at the same time let the opposite arm reach back overhead toward the floor. Then bring them both home and switch sides. Do the reps on your screen. The whole exercise is your lower back — it stays pressed into the mat the entire time. If it lifts off, bend the extending knee more. A shorter lever is the fix; pushing through is not. Breathe out as the arm and leg travel away from you, and keep your ribs down so they don't flare as the arm goes overhead. Your arms move through the air, so there's zero weight on your wrists.",
    muscles: ['core'],
    muscleLabel: 'Abs / deep core (anti-arch, now with the arms)',
    steps: [
      'Lie on your back, hips and knees both at 90° in the air, shins parallel to the ceiling.',
      'Reach both arms straight up toward the ceiling.',
      'Extend ONE leg out low while the OPPOSITE arm reaches back overhead toward the floor.',
      'Bring both home to the start, then switch sides. Do the reps on your screen.',
      'Low back stays pressed to the mat the whole time — exhale as the limbs travel away.',
    ],
    dos: [
      'Press the low back into the mat from start to finish.',
      'Move the opposite arm and leg together, slowly.',
      'Keep the ribs down as the arm goes overhead.',
      'Bend the extending knee more if the back lifts.',
    ],
    donts: [
      "Don't let the low back arch off the mat — shorten the range instead.",
      "Don't let the ribs flare as the arm reaches back.",
      "Don't rush; slow is the point.",
      "Don't push a hand into the floor — the arms travel in the air, wrists stay out of it.",
    ],
    mistakes: [
      {
        mistake: 'Lower back arches as the arm and leg extend.',
        fix: 'Bend the extending knee more and shorten the arm reach — a shorter lever, not more effort.',
      },
      {
        mistake: 'Ribs flaring up as the arm goes overhead.',
        fix: 'Exhale on the reach and keep the ribs pulled down toward the hips.',
      },
      {
        mistake: 'Same-side arm and leg moving together.',
        fix: 'It is OPPOSITE arm to leg — right arm with left leg, then swap.',
      },
    ],
  },
  'Glute bridges': {
    exercise: 'Glute bridges',
    voiceSrc: './assets/voice/glute-bridges.mp3',
    voiceScript:
      'Glute bridges. Lie on your back with your knees bent and feet flat, about hip-width apart, arms relaxed at your sides with your palms up. The key is to squeeze your glutes first, and then lift your hips. Drive up through your heels, not your toes, and hold for two seconds at the top before lowering slowly. Aim for a straight line from your knees to your shoulders. The main thing to avoid is going super high or pushing into a backbend, so keep your lower back neutral, not arched. This is the single best lower-back-friendly glute exercise, so take it slow and controlled.',
    muscles: ['glutes', 'hips'],
    muscleLabel: 'Glutes (hip extensors)',
    steps: [
      'Lie on your back, knees bent, feet flat and hip-width apart, arms relaxed at your sides with palms up.',
      'Squeeze your glutes first, then lift your hips to a comfortable height.',
      "Keep a straight line from knees to shoulders — don't go super high.",
      'Drive up through your heels, not your toes.',
      'Hold 2 seconds at the top, then lower slowly. Exhale on the lift, inhale on the lower.',
    ],
    dos: [
      'Squeeze your glutes first, then lift.',
      'Drive through your heels, not your toes.',
      'Keep a straight line from knees to shoulders.',
      'Hold 2 seconds at the top, then lower with control.',
    ],
    donts: [
      "Don't over-arch or push into a backbend at the top.",
      "Don't go super high — keep knees-to-shoulders straight, not an arch.",
      "Don't load your palms — keep arms relaxed at your sides, palms up.",
    ],
    mistakes: [
      {
        mistake: 'Pushing the lower back into a backbend at the top.',
        fix: 'Drive through your heels instead of your toes, and keep a straight line from knees to shoulders.',
      },
      {
        mistake: 'Hips coming up before the glutes engage.',
        fix: 'Squeeze your glutes first, then lift.',
      },
    ],
  },
  'Glute squeezes': {
    exercise: 'Glute squeezes',
    voiceSrc: './assets/voice/glute-squeezes.mp3',
    voiceScript:
      "Glute squeezes. Lie on your back with your knees bent and feet flat. Gently tighten your butt muscles, like you're holding a coin between them. Aim for about fifty percent effort — this is about awareness, not maximum force. Hold for three seconds, then fully release for two seconds before the next one. Keep breathing normally the whole time. The main thing to avoid is squeezing your abs or your pelvic floor along with it — try to isolate only the glutes. This wakes up the muscle group that's about to do most of today's work.",
    muscles: ['glutes'],
    muscleLabel: 'Glutes (isometric hold)',
    steps: [
      'Lie on your back, knees bent, feet flat.',
      "Gently tighten your butt muscles like you're holding a coin — about 50% effort.",
      'Hold the squeeze for 3 seconds, breathing normally.',
      'Fully release for 2 seconds, then repeat for 10 holds.',
    ],
    dos: [
      'Aim for a 50% squeeze — awareness, not max effort.',
      'Hold 3 sec, then fully release for 2 sec between reps.',
      'Breathe normally throughout.',
      'Isolate only the glutes.',
    ],
    donts: [
      "Don't max-squeeze — it's about awareness, not maximum effort.",
      "Don't squeeze your abs or pelvic floor.",
      "Don't hold your breath.",
    ],
    mistakes: [
      {
        mistake: 'Squeezing the abs or pelvic floor along with the glutes.',
        fix: 'Focus on isolating ONLY the glutes.',
      },
      {
        mistake: 'Cranking the squeeze up to 100% effort.',
        fix: 'Aim for a 50% squeeze — the goal is awareness, not max force.',
      },
    ],
  },
  'Heel taps': {
    exercise: 'Heel taps',
    voiceSrc: './assets/voice/heel-taps.mp3',
    voiceScript:
      "Heel taps. Lie on your back with your knees bent and feet flat near your butt. Let your arms rest at your sides with your palms facing up, and keep your weight off your hands. Slowly extend one leg and tap that heel toward the floor, don't slam it down, then bring it back and switch sides. Ten each side, nice and slow. The key thing: keep your lower back in contact with the mat, and exhale as you tap. If your back starts to arch, just shorten the range. Remember, this is an anti-arch exercise, not a stretch, so stay steady and controlled.",
    muscles: ['core'],
    muscleLabel: 'Deep core / lower abs (anti-arch)',
    steps: [
      'Lie on your back, knees bent, feet flat near your butt.',
      'Rest your arms at your sides with your palms facing up.',
      'Slowly extend one leg and tap that heel toward the floor, without slamming it.',
      'Return to the start and alternate sides, 10 each side, slowly.',
      'Keep your lower back in contact with the mat and exhale on each tap.',
    ],
    dos: [
      'Keep your palms facing up and arms relaxed and flat.',
      'Move slowly and tap the heel lightly.',
      'Press your lower back into the mat throughout.',
      'Exhale as you tap the heel down.',
    ],
    donts: [
      "Don't load your palms, keep the arms flat.",
      "Don't slam the heel to the floor.",
      "Don't let your lower back arch, shorten the range if it lifts.",
      "Don't treat it as a stretch, it's an anti-arch move.",
    ],
    mistakes: [
      {
        mistake: 'Lower back arches off the mat as the leg extends.',
        fix: 'Shorten the leg extension until your back stays in contact with the mat.',
      },
      {
        mistake: 'Slamming the heel down to the floor.',
        fix: 'Lower slowly and tap lightly instead of dropping the leg.',
      },
    ],
  },
  'Hip flexor — left knee in, right leg dangles': {
    exercise: 'Hip flexor — left knee in, right leg dangles',
    voiceSrc: './assets/voice/hip-flexor-left-knee-in-right-leg-dangles.mp3',
    voiceScript:
      "This is the hip flexor stretch, with your left knee in and your right leg dangling. Lie on the edge of a couch or bed. Pull your left knee up to your chest and hug it in with your hands. Now let your right leg dangle off the edge. That dangling leg is the stretch, right across the front of your hip. Let the hanging thigh relax and drop toward the floor. Don't arch your low back, and don't grip the couch. Just stay relaxed and breathe. Hold it here for forty-five seconds.",
    muscles: ['hips'],
    muscleLabel: 'Hip flexors (front of hip)',
    steps: [
      'Lie on the edge of a couch or bed.',
      'Pull your LEFT knee to your chest and hug it in with your hands.',
      'Let your RIGHT leg dangle off the edge — the dangling leg is the stretch across the front of the hip.',
      'Relax the hanging thigh toward the floor and hold 45 seconds.',
    ],
    dos: [
      'Hug the left knee in and let the right leg dangle off the edge',
      'Relax the hanging leg toward the floor',
      'Let the dangling thigh drop',
      'Stay relaxed and breathe throughout',
    ],
    donts: ["Don't arch the low back", "Don't grip the wall or couch — stay relaxed"],
    mistakes: [
      {
        mistake: 'Arching the low back to feel more stretch',
        fix: 'Keep the low back neutral and let the dangling thigh drop toward the floor instead.',
      },
      {
        mistake: 'Gripping the wall or couch for support',
        fix: 'Let go and stay relaxed — let the hanging leg drop on its own.',
      },
    ],
  },
  'Hip flexor — right knee in, left leg dangles': {
    exercise: 'Hip flexor — right knee in, left leg dangles',
    voiceSrc: './assets/voice/hip-flexor-right-knee-in-left-leg-dangles.mp3',
    voiceScript:
      "This is the hip flexor stretch, right knee in, left leg dangles. Lie on the edge of a couch or bed. Pull your right knee up to your chest and hold it there with your hands. Now let your left leg dangle off the edge — that dangling leg is the stretch, right across the front of your left hip. Let the hanging thigh relax and drop toward the floor. Keep it gentle: don't arch your low back, and don't grip the couch — just stay relaxed and let the leg fall. Hold for forty-five seconds and breathe.",
    muscles: ['hips'],
    muscleLabel: 'Hip flexors (front of hip)',
    steps: [
      'Lie on the edge of a couch or bed.',
      'Pull your RIGHT knee to your chest with your hands.',
      'Let your LEFT leg dangle off the edge — the dangling leg is the stretch across the front of the hip.',
      'Relax the hanging leg toward the floor and hold for 45 seconds.',
    ],
    dos: [
      'Hug the right knee in toward your chest.',
      'Let the dangling left thigh drop and relax toward the floor.',
      'Feel the stretch across the front of the left hip.',
    ],
    donts: ["Don't arch your low back.", "Don't grip the wall or couch — stay relaxed."],
    mistakes: [
      {
        mistake: 'Arching the low back to reach further.',
        fix: 'Keep the low back down and let the dangling thigh drop instead.',
      },
      {
        mistake: 'Gripping the wall or couch and tensing up.',
        fix: 'Stay relaxed and let the hanging leg fall toward the floor.',
      },
    ],
  },
  'IWYT raises': {
    exercise: 'IWYT raises',
    voiceSrc: './assets/voice/iwyt-raises.mp3',
    voiceScript:
      "IWYT raises. Lie face down on the mat with your forehead on a folded towel, so your neck stays long and relaxed. Keep your thumbs pointing up the whole time — that keeps your wrists neutral, with no weight through the palms. For each letter, make the shape, lift your arms just a few centimeters off the floor by squeezing your upper back, hold one breath, and lower. Rest your hands on the floor between reps — that's the rest position. Do the reps on your screen for each letter: I, W, Y, and T. Lift from the upper back, not the neck, and keep it gentle — stop if your neck complains.",
    muscles: ['back', 'shoulders'],
    muscleLabel: 'Upper back + rear shoulders',
    steps: [
      'Lie face down on the mat, forehead on a folded towel so the neck stays long and relaxed.',
      'Point your thumbs UP the entire time — this keeps the wrists neutral with no palm pressure.',
      "Make each letter's shape: I — arms straight down along your sides; W — elbows bent toward your ribs; Y — narrow overhead V; T — arms straight out at shoulder height.",
      'Lift the arms a few centimeters off the floor by squeezing your upper back, hold one breath, then lower.',
      'Rest your hands ON the floor between reps, and finish all reps of one letter before moving to the next.',
      'Do the reps on your screen for each letter (I, W, Y, T) — keep it gentle for the neck.',
    ],
    dos: [
      'Thumbs up throughout — keeps the wrist neutral with no palm load.',
      'Lift from the upper back, squeezing the shoulder blades.',
      'Rest your hands on the floor between reps — the floor is the rest position.',
      'Keep the neck long, eyes on the towel.',
    ],
    donts: [
      "Don't put weight through the palms — thumbs up protects the wrist.",
      "Don't crane or lift from your neck.",
      "Don't hover the arms between reps — set them down.",
      "Don't force big swings; stop if the neck complains.",
    ],
    mistakes: [
      {
        mistake: 'Craning the neck to lift the arms.',
        fix: 'Lift from the upper back instead — if the neck starts doing the work, the lift is too big, so make it smaller.',
      },
      {
        mistake: 'Hovering the arms between reps.',
        fix: 'Set the hands down on the floor — the floor is the rest position; you only lift for the squeeze.',
      },
      {
        mistake: 'Big swings for height.',
        fix: 'Small, controlled lifts a few centimeters off the floor beat big swings.',
      },
    ],
  },
  'Knee drops side-to-side': {
    exercise: 'Knee drops side-to-side',
    voiceSrc: './assets/voice/knee-drops-side-to-side.mp3',
    voiceScript:
      "Here's knee drops side to side. With your knees bent, gently let them rock over toward one side, bring them back through the middle, and let them fall toward the other side. Keep the movement small — this is a gentle warm-up, not a deep stretch. The main thing to remember: keep the range small and easy. Don't force your knees all the way down to the floor. Just let them drop as far as feels comfortable, then come back through the middle. Aim for about eight to each side, nice and relaxed.",
    muscles: ['core', 'hips'],
    muscleLabel: 'Trunk rotation + hips (lower back)',
    steps: [
      'Bend your knees so they can rock from side to side.',
      'Gently lower your knees toward one side, keeping the range small.',
      'Bring them back through the middle.',
      'Lower them toward the other side, just as gently.',
      'Continue side to side, about 8 times each way.',
    ],
    dos: [
      'Keep the range small and gentle.',
      'Let your knees rock smoothly from side to side.',
      'Aim for about 8 to each side.',
    ],
    donts: [
      "Don't force your knees all the way down to the floor.",
      "Don't make the movement big — keep the range small.",
    ],
    mistakes: [
      {
        mistake: 'Letting the knees drop too far to each side.',
        fix: 'Keep the range small — only lower them as far as feels comfortable, then return through the middle.',
      },
    ],
  },
  'Knee-to-chest hugs': {
    exercise: 'Knee-to-chest hugs',
    voiceSrc: './assets/voice/knee-to-chest-hugs.mp3',
    voiceScript:
      "Knee-to-chest hugs. Lie on your back with your knees bent and your feet flat on the floor. Bring one knee up toward your chest. Here's the key: hook your forearm around that leg to draw the knee in. Don't grip or pull with your hands — keeping the load off your palms protects your wrist while it heals. Give it a gentle hug, then lower the leg and switch to the other side. Do five on each side, easy and slow. This is a warmup, so keep it light — no cranking the knee in hard, just a soft hug each time.",
    muscles: ['back', 'glutes'],
    muscleLabel: 'Lower back + glutes',
    steps: [
      'Lie on your back, knees bent, feet flat on the floor.',
      'Bring one knee up toward your chest.',
      "Hook your forearm around that leg to draw the knee in — don't grip with your hands.",
      'Give it a gentle hug, then lower the leg back down.',
      'Switch sides and repeat, 5 hugs on each side.',
    ],
    dos: [
      'Hook the leg with your forearm to draw the knee in.',
      "Keep each hug gentle and easy — it's a warmup.",
      'Alternate sides, 5 on each.',
    ],
    donts: [
      "Don't grip or pull the knee with your hands.",
      "Don't crank the knee in hard — keep it a soft hug.",
    ],
    mistakes: [
      {
        mistake: 'Grabbing the knee and pulling it in with your hands.',
        fix: 'Hook your forearm around the leg instead, so no load goes through your wrist.',
      },
      {
        mistake: 'Yanking the knee in too hard.',
        fix: 'Draw it in gently — this is an easy warmup hug, not a deep stretch.',
      },
      {
        mistake: 'Pushing into a pinch or sharp pressure in the spine.',
        fix: 'A pinch or sharp pressure IN your spine (not a gentle stretch) means ease off and shorten the range — check with your PT first if your back is sensitive to bending forward.',
      },
    ],
  },
  'Knees-to-chest hold': {
    exercise: 'Knees-to-chest hold',
    voiceSrc: './assets/voice/knees-to-chest-hold.mp3',
    voiceScript:
      "Knees-to-chest hold. Lie on your back and gently bring both thighs toward your chest. Here's the key: hook your forearms behind your thighs to support them, not your hands. Your wrists stay off, so don't grip with your hands. Let your legs rest passively on your forearms, don't actively pull them in, and breathe slowly. Hold for about sixty seconds. If your tailbone lifts off the mat, the angle's too tight, so just let your legs come a little further from your chest. This one releases your lower back fully. Passive release only, no crunching.",
    muscles: ['back'],
    muscleLabel: 'Lower back release',
    steps: [
      'Lie on your back on the mat.',
      'Gently bring both thighs toward your chest.',
      'Hook your forearms behind your thighs to support them, not your hands.',
      'Let your legs rest passively on your forearms and breathe slowly.',
      'Hold about 60 seconds; if your tailbone lifts off the mat, let the legs come a little further from your chest.',
    ],
    dos: [
      'Hook your forearms behind your thighs for support',
      'Let the legs rest passively on your forearms',
      'Breathe slowly through the hold',
      'If your tailbone lifts, ease the legs further from your chest',
    ],
    donts: [
      "Don't grip with your hands, wrists stay off",
      "Don't actively pull your legs in",
      "Don't crunch into the stretch",
      "Don't force the angle so tight the tailbone lifts",
    ],
    mistakes: [
      {
        mistake: 'Gripping with your hands, which defeats the wrist protection.',
        fix: 'Hook your forearms behind your thighs instead and keep your hands off.',
      },
      {
        mistake: 'Actively pulling the legs in or crunching into the stretch.',
        fix: 'Let the legs rest passively on your forearms; passive release only.',
      },
      {
        mistake: 'Angle too tight, so the tailbone lifts off the mat.',
        fix: 'Let the legs come a little further from your chest.',
      },
      {
        mistake: 'Pushing into a pinch or sharp pressure in the spine.',
        fix: 'A pinch or sharp pressure IN your spine (not a gentle stretch) means ease off and shorten the range — check with your PT first if your back is sensitive to bending forward.',
      },
    ],
  },
  'Leg cross — left': {
    exercise: 'Leg cross — left',
    voiceSrc: './assets/voice/leg-cross-left.mp3',
    voiceScript:
      "Leg cross, left side. Lie on your back with your knees bent, and cross your left ankle over the opposite bent knee, so your legs make a figure-four shape. To deepen it, forearm-hook the support thigh and draw it gently in toward you. Keep your wrists off — no gripping with your hands. Then let the crossed knee open passively toward the floor, and don't force it down. This is a gentle hold, about forty-five seconds. Just breathe and let the hip release.",
    muscles: ['glutes'],
    muscleLabel: 'Glutes / piriformis (hip)',
    steps: [
      'Lie on your back with both knees bent, feet on the floor.',
      'Cross your LEFT ankle over the opposite bent knee, into a figure-4 shape.',
      'Forearm-hook the support thigh and draw it gently in — keep your wrists off.',
      'Let the crossed knee open passively toward the floor and hold gently for 45 seconds.',
    ],
    dos: [
      'Cross the left ankle over the opposite bent knee (figure-4).',
      'Forearm-hook the thigh to draw the support leg gently in.',
      'Let the crossed knee open passively toward the floor.',
      'Keep it a gentle, easy hold.',
    ],
    donts: [
      "Don't grip with your hands — keep your wrists off.",
      "Don't force the crossed knee down with your hand.",
    ],
    mistakes: [
      {
        mistake: 'Gripping the leg with your hands to pull it in.',
        fix: 'Forearm-hook the thigh instead and keep your wrists off.',
      },
      {
        mistake: 'Forcing the crossed knee down toward the floor with your hand.',
        fix: "Let the knee open passively on its own — don't push it.",
      },
    ],
  },
  'Leg cross — right': {
    exercise: 'Leg cross — right',
    voiceSrc: './assets/voice/leg-cross-right.mp3',
    voiceScript:
      "Leg cross, right side. Lie on your back with your knees bent and feet flat. Cross your right ankle over the opposite bent knee, so your right leg makes a figure-four. Now just let that crossed knee open passively out toward the floor — no forcing it. If you want a little more, hook your forearm behind the support thigh and draw it gently in. Keep your wrists off the whole time — don't grip with your hands, and don't push the knee down with your hand. Hold gently for about forty-five seconds, breathing slow. This one opens up your glute and outer hip.",
    muscles: ['glutes', 'hips'],
    muscleLabel: 'Glutes + piriformis (outer hip)',
    steps: [
      'Lie on your back, knees bent, feet flat.',
      'Cross your RIGHT ankle over the opposite bent knee, so the right leg makes a figure-4.',
      'Let the crossed knee open passively out toward the floor.',
      'To deepen gently, forearm-hook the support thigh and draw it in — wrists stay off.',
      'Hold about 45 seconds, breathing slowly.',
    ],
    dos: [
      'Let the crossed knee open passively toward the floor.',
      'Forearm-hook the thigh to draw it gently in.',
      'Keep the hold gentle and breathe slowly.',
    ],
    donts: [
      "Don't grip with your hands — wrists stay off.",
      "Don't force the knee down with your hand.",
    ],
    mistakes: [
      {
        mistake: 'Forcing the crossed knee down with your hand.',
        fix: 'Let it open passively toward the floor on its own.',
      },
      {
        mistake: 'Gripping the thigh with your hands.',
        fix: 'Hook it with your forearm instead, keeping your wrists off.',
      },
    ],
  },
  'Leg up in air — left': {
    exercise: 'Leg up in air — left',
    voiceSrc: './assets/voice/leg-up-in-air-left.mp3',
    voiceScript:
      "Leg up in air, left side. This is a hamstring stretch. Lie on your back with your right leg relaxed along the floor. Raise your left leg straight up toward the ceiling, and rest your hands behind the thigh. If reaching is hard, loop a strap behind the thigh instead. Keep a soft bend in the knee — you don't need to lock it straight. Keep that down leg relaxed and let the stretch settle into the back of the thigh. One thing to avoid: don't pull on the back of the knee. Hold here for about forty-five seconds and just breathe.",
    muscles: ['hamstrings'],
    muscleLabel: 'Hamstrings (left leg)',
    steps: [
      'Lie on your back with your right down-leg relaxed along the floor.',
      'Raise your LEFT leg straight up toward the ceiling.',
      'Rest your hands behind the THIGH (loop a strap behind the thigh if it helps).',
      'Keep a soft bend in the knee and hold for 45 seconds.',
    ],
    dos: [
      'Keep a soft bend in the knee.',
      'Keep the down-leg relaxed along the floor.',
      'Hold behind the thigh — use a strap if it helps.',
    ],
    donts: ["Don't lock the knee straight.", "Don't pull on the back of the knee."],
    mistakes: [
      {
        mistake: 'Locking the knee straight to get the leg higher.',
        fix: 'Keep a soft bend — a slight bend in the knee is fine.',
      },
      {
        mistake: 'Gripping and pulling on the back of the knee.',
        fix: 'Hold behind the thigh instead, or loop a strap behind the thigh.',
      },
    ],
  },
  'Leg up in air — right': {
    exercise: 'Leg up in air — right',
    voiceSrc: './assets/voice/leg-up-in-air-right.mp3',
    voiceScript:
      "This is Leg up in air, right side — a supine hamstring stretch. Lie on your back and raise your right leg straight up toward the ceiling. Rest your hands behind the thigh, not behind the knee — use a strap behind the thigh if that helps you reach. Keep a soft bend in the knee; don't lock it out straight. Let your down-leg stay relaxed along the floor. Hold gently for about forty-five seconds. The main thing to avoid: don't pull on the back of the knee. Keep the stretch easy and steady behind the thigh.",
    muscles: ['hamstrings'],
    muscleLabel: 'Hamstrings',
    steps: [
      'Lie on your back.',
      'Raise your right leg straight up toward the ceiling.',
      'Hold your hands behind the thigh (use a strap behind the thigh if it helps).',
      "Keep a soft bend in the knee — don't lock it.",
      'Let the down-leg stay relaxed along the floor.',
      'Hold for 45 seconds.',
    ],
    dos: [
      'Hands behind the thigh, not the knee.',
      'Keep a soft bend in the knee.',
      'Keep the down-leg relaxed on the floor.',
      'Use a strap behind the thigh if it helps.',
    ],
    donts: ["Don't lock the knee — a soft bend is fine.", "Don't pull on the back of the knee."],
    mistakes: [
      { mistake: 'Locking the knee out straight.', fix: 'Keep a soft bend in the knee.' },
      { mistake: 'Pulling on the back of the knee.', fix: 'Hold behind the thigh instead.' },
    ],
  },
  'Modified dead bug': {
    exercise: 'Modified dead bug',
    voiceSrc: './assets/voice/modified-dead-bug.mp3',
    voiceScript:
      'Modified dead bug. Lie on your back and lift both legs so your hips and knees are at 90 degrees, shins parallel to the ceiling in a tabletop position. Rest your arms flat and relaxed at your sides, palms facing up. Slowly extend one leg straight out, hovering it above the floor, and exhale as it goes. Bring it back to tabletop, then switch sides. Do the reps on your screen. Keep your lower back glued to the mat the whole time. If it arches, your range is too big, so shorten it. Slow is harder and better here.',
    muscles: ['core'],
    muscleLabel: 'Abs / deep core (anti-arch)',
    steps: [
      'Lie on your back, hips and knees both at 90 degrees in the air, shins parallel to the ceiling (tabletop position).',
      'Rest your arms flat and relaxed at your sides on the mat, palms up.',
      'Slowly extend ONE leg straight out, hovering it above the floor; exhale on the extension.',
      'Bring it back to tabletop, then switch sides. The reps on your screen, each side.',
      'Keep your lower back glued to the mat the whole time.',
    ],
    dos: [
      'Keep shins parallel to the ceiling in tabletop.',
      'Lower back stays glued to the mat throughout.',
      'Move slowly - slow = harder = better.',
      'Exhale as you extend the leg.',
    ],
    donts: [
      "Don't put your hands behind your head - arms stay flat.",
      "Don't press down through your hands - arms stay relaxed, palms up.",
      "Don't let your lower back arch - shorten the range if it does.",
      "Don't rush the movement.",
    ],
    mistakes: [
      {
        mistake: 'Lower back arches off the mat as the leg extends.',
        fix: 'Shorten the leg range - if it arches, your range is too big.',
      },
      { mistake: 'Moving too fast.', fix: 'Slow down; slow is harder and better here.' },
      {
        mistake: 'Pressing down through the hands to hold the back flat.',
        fix: 'Keep arms relaxed and flat with palms up - let the core do the work.',
      },
    ],
  },
  'Neck stretch': {
    exercise: 'Neck stretch',
    voiceSrc: './assets/voice/neck-stretch.mp3',
    voiceScript:
      "Neck stretch. Sit or stand tall and let your shoulders drop down. Gently tilt one ear toward that shoulder until you feel an easy stretch along the side of your neck. You can rest a light hand over your head, but only for a little weight — don't pull. Let the weight of your head do the work. Keep the opposite shoulder relaxed and down, and don't let it shrug up toward your ear. Hold for about forty-five seconds, breathing slowly, then switch to the other side. Easy and gentle the whole way.",
    muscles: ['neck'],
    muscleLabel: 'Side of the neck (lateral neck)',
    steps: [
      'Sit or stand tall and let both shoulders drop down.',
      'Gently tilt one ear toward that shoulder.',
      "Rest a light hand over your head for weight only — let the head's weight do the work.",
      'Hold 45 seconds, keeping the opposite shoulder relaxed and down.',
      'Switch sides.',
    ],
    dos: [
      'Tilt your ear gently toward one shoulder.',
      'Use a light hand for weight only.',
      'Keep the opposite shoulder relaxed and down.',
    ],
    donts: [
      "Don't yank — let the head's weight do the work.",
      "Don't shrug the stretched side up toward the ear.",
    ],
    mistakes: [
      {
        mistake: 'Pulling the head down hard with your hand.',
        fix: "Let the hand be for weight only and let the head's own weight do the work.",
      },
      {
        mistake: 'Shrugging the stretched side up toward the ear.',
        fix: 'Keep the opposite shoulder relaxed and down.',
      },
    ],
  },
  'Outdoor walk': {
    exercise: 'Outdoor walk',
    voiceSrc: './assets/voice/outdoor-walk.mp3',
    voiceScript:
      "Outdoor walk. This one's simple, and it might be your most underrated exercise. Head outside if you can, because the visual variety and sunlight really do matter. Keep it at a conversational pace: you should be able to talk in full sentences without getting breathless. Slip your phone in your pocket, lift your eyes, and just scan the world around you. The main thing to avoid is power-walking until your breathing gets ragged, so ease back if it does. And don't skip on a low-energy day, because even ten minutes counts. When your minutes are up, tap done. That's cardio in the bank.",
    muscles: ['quads', 'glutes', 'calves'],
    muscleLabel: 'Legs + cardio — whole-body walk',
    steps: [
      'Head outside when you can — the visual variety and sunlight matter.',
      'Set a conversational pace: you can talk in full sentences without getting breathless.',
      'Phone in pocket, eyes up, scan your surroundings.',
      'Keep going for your minutes (aim for at least 20).',
      'Tap done when your minutes are complete — it counts as cardio.',
    ],
    dos: [
      'Keep a conversational pace — talk full sentences without panting.',
      'Take it outdoors for the visual variety and sunlight.',
      'Eyes up, phone in pocket, scan your surroundings.',
      'Tap done when your minutes are complete.',
    ],
    donts: [
      "Don't power-walk if your breathing gets ragged.",
      "Don't doom-scroll while walking — it defeats the reset.",
      "Don't skip on low-energy days; even 10 minutes counts.",
    ],
    mistakes: [
      {
        mistake: 'Pushing the pace until your breathing gets ragged.',
        fix: 'Ease back to a conversational pace where you can still talk in full sentences.',
      },
      {
        mistake: 'Doom-scrolling on your phone as you walk.',
        fix: "Pocket the phone, lift your eyes, and scan your surroundings — that's the mental reset.",
      },
      {
        mistake: 'Skipping the walk on a low-energy day.',
        fix: 'Go anyway — even 10 minutes counts.',
      },
    ],
  },
  'Pelvic tilts': {
    exercise: 'Pelvic tilts',
    voiceSrc: './assets/voice/pelvic-tilts.mp3',
    voiceScript:
      'Pelvic tilts. Lie on your back with your knees bent and your feet flat, hip-width apart. Let your arms rest loosely at your sides, palms up. Tilt your pelvis so your lower back gently flattens into the mat, tucking your tailbone slightly toward you. Exhale as you tilt, hold for a second or two, then inhale and release back to neutral. Keep the movement small, just an inch or two at the hip. The main thing to avoid is over-arching on the release. Just come back to neutral, never into a backbend. Do ten slow reps.',
    muscles: ['core', 'hips'],
    muscleLabel: 'Pelvis-spine connection / core',
    steps: [
      'Lie on your back, knees bent, feet flat hip-width apart, arms relaxed at your sides with palms up.',
      'Tilt your pelvis so your lower back gently flattens into the mat, tucking your tailbone slightly toward you.',
      'Exhale as you tilt and hold 1-2 seconds.',
      'Inhale and release back to neutral. Do 10 slow reps.',
    ],
    dos: [
      'Keep the movement small, just 1-2 inches at the hip.',
      'Exhale on the tilt, inhale on the release.',
      'Flatten your lower back into the mat, then return to neutral.',
    ],
    donts: [
      "Don't tense your arms, keep them relaxed at your sides, palms up.",
      "Don't over-arch on the release.",
      "Don't push into a backbend, flat back then neutral.",
    ],
    mistakes: [
      {
        mistake: 'Over-arching your lower back on the release.',
        fix: 'Just return to neutral, not into a backbend.',
      },
      {
        mistake: 'Making the tilt too big.',
        fix: 'Keep it small, only 1-2 inches of movement at the hip.',
      },
    ],
  },
  'Prone row (bodyweight)': {
    exercise: 'Prone row (bodyweight)',
    voiceSrc: './assets/voice/prone-row-bodyweight.mp3',
    // v55 · fix r3 (Sep 28 2026, should #2): "holding the one kilo — your
    // call" -> "holding one or two kilos, whichever you pick" — the LOAD
    // CHIP is her pick by pain, never a fixed weight (rule 8e). Regenerated
    // assets/voice/prone-row-bodyweight.mp3 with the same edge-tts voice
    // (en-US-AvaMultilingualNeural), same pipeline as the hinge mp3.
    voiceScript:
      "Prone row. Lie face down on a bed or bench edge, or stand and hinge over, with your arm hanging straight down toward the floor and your wrist neutral and straight. Bodyweight, or holding one or two kilos, whichever you pick. Keep your head down, don't lift it, because lifting strains the neck. Drive your elbow up toward the ceiling, leading with the elbow and squeezing your shoulder blade toward your spine, then lower slowly. Do the reps on your screen, each side. Keep the wrist straight and the grip light. Pain tells — a little pain is fine, back off if it's sharp, climbing, or still there tomorrow.",
    muscles: ['back'],
    muscleLabel: 'Lower trap + mid-back (shoulder blade)',
    steps: [
      'Lie face-down on a bed or bench edge (or stand and hinge over), arm hanging straight down toward the floor.',
      // v55 · fix r1 (Sep 27 2026): "the 1 kg" → "the weight" — the LOAD CHIP
      // is where she picks 1 or 2 kg now (rule 8e). Text only; voiceScript/
      // voiceSrc above are unchanged (the mp3 wasn't re-recorded this pass).
      'Set the wrist neutral and straight — light grip if you hold the weight.',
      'Keep your head DOWN — do not lift it (lifting strains the neck).',
      'Drive your elbow UP toward the ceiling, leading with the elbow.',
      'Squeeze your shoulder blade toward your spine, then lower slowly.',
      'Do the reps on your screen, each side. Bodyweight or holding the weight — your call.',
    ],
    dos: [
      'Lead with the elbow, driving it up toward the ceiling',
      'Squeeze the shoulder blade toward your spine',
      'Keep the wrist neutral and straight throughout',
      'Lower slowly',
    ],
    donts: [
      "Don't bear weight through the palm — let the arm just hang",
      "Don't bend the wrist — keep it straight, no palm load",
      "Don't lift your head — keep it down",
      "Don't yank with the arm instead of leading with the elbow and blade",
    ],
    mistakes: [
      {
        mistake: 'Bending the wrist or loading the palm',
        fix: 'Keep the wrist straight and neutral throughout; the arm just hangs, no palm weight-bearing. Back off if it is sharp, climbing, or still there tomorrow.',
      },
      {
        mistake: 'Yanking with the arm instead of leading with the elbow and blade',
        fix: 'Drive the elbow up and squeeze the shoulder blade toward your spine, then lower slowly.',
      },
      { mistake: 'Lifting the head', fix: 'Keep your head down — lifting it strains the neck.' },
    ],
  },
  'Scapular squeezes': {
    exercise: 'Scapular squeezes',
    voiceSrc: './assets/voice/scapular-squeezes.mp3',
    voiceScript:
      "Scapular squeezes. Sit or stand up tall, with your arms relaxed at your sides. Gently squeeze your shoulder blades together, like you're pinching a pencil between them, and hold for five seconds. Then release slowly. Do two sets of ten. The main thing to feel is the squeeze between your shoulder blades, not in your neck. Don't shrug up toward your ears, so keep your shoulders down. And there's no grip in this one at all, so let your wrists stay completely neutral and relaxed the whole time. Nice and easy.",
    muscles: ['back', 'shoulders'],
    muscleLabel: 'Upper back + rear shoulders (scapular retractors)',
    steps: [
      'Sit or stand tall with your arms relaxed at your sides.',
      'Gently squeeze your shoulder blades together, like pinching a pencil between them.',
      'Hold the squeeze for 5 seconds.',
      'Release slowly. Do 2 sets of 10 reps.',
    ],
    dos: [
      'Sit or stand tall, arms relaxed at your sides.',
      'Feel it between your shoulder blades.',
      'Keep your wrists completely neutral — no grip.',
    ],
    donts: [
      "Don't shrug up toward your ears.",
      "Don't grip with your hands — wrists stay neutral.",
      "Don't feel it in your neck.",
    ],
    mistakes: [
      {
        mistake: 'Shrugging up toward the ears instead of squeezing the blades.',
        fix: 'Keep your shoulders down and draw the shoulder blades together, not up.',
      },
      {
        mistake: 'Feeling the effort in your neck rather than between the blades.',
        fix: 'Pull the shoulder blades toward your spine so you feel it between them, not in the neck.',
      },
    ],
  },
  'Seated forward fold': {
    exercise: 'Seated forward fold',
    voiceSrc: './assets/voice/seated-forward-fold.mp3',
    voiceScript:
      "Seated forward fold. Sit on the mat with your legs extended in front of you. A slight bend in the knees is totally fine, just don't lock them out. Let your arms rest in your lap; you're not reaching forward. Now hinge from your hips, not by rounding your back, until you feel a gentle stretch in the back of your legs. Stop at about a two out of ten stretch. This isn't a depth competition. The main thing: stay tall and hinge at the hips. Don't round your upper back to fake more depth. Staying tall with a smaller fold beats collapsing deep. Hold and breathe.",
    muscles: ['hamstrings'],
    muscleLabel: 'Hamstrings (back of legs)',
    steps: [
      "Sit on the mat with your legs extended in front of you; a slight knee bend is fine, don't lock the knees.",
      'Rest your arms in your lap, not reaching forward.',
      'Hinge forward from the HIPS, not by rounding your back, until you feel a gentle stretch in the back of your legs.',
      'Stop at a 2/10 stretch, then hold and breathe for about 60 seconds.',
    ],
    dos: [
      'Keep a soft bend in the knees.',
      'Hinge from the hips.',
      'Rest your arms in your lap.',
      'Stay tall with a smaller fold.',
    ],
    donts: [
      "Don't lock your knees.",
      "Don't round your upper back to fake more depth.",
      "Don't reach forward with your hands.",
      "Don't treat it as a depth competition.",
    ],
    mistakes: [
      {
        mistake: 'Rounding the upper back to make the stretch look deeper.',
        fix: 'Stay tall and hinge from the hips — a smaller fold that keeps you tall beats collapsing deep.',
      },
      {
        mistake: 'Reaching forward with your hands to get lower.',
        fix: 'Keep your arms resting in your lap; the stretch comes from the hip hinge, not the arms.',
      },
    ],
  },
  'Shoulder stretch': {
    exercise: 'Shoulder stretch',
    voiceSrc: './assets/voice/shoulder-stretch.mp3',
    voiceScript:
      "Shoulder stretch. Bring one arm straight across the front of your body. Use your opposite forearm to cradle it just above the elbow, and draw it gently in toward your chest. You should feel this in the back and outside of your shoulder. Hold for forty-five seconds, keep breathing, then switch arms. One thing to watch: cradle above the elbow, not right on the joint, so don't pull on the elbow itself. And keep your torso square. Don't twist your body to fake more range. Let the shoulder do the stretching. Nice and easy.",
    muscles: ['shoulders'],
    muscleLabel: 'Rear and outer shoulder',
    steps: [
      'Bring one arm straight across the front of your body.',
      'With the opposite forearm, cradle it just above the elbow.',
      'Draw the arm gently in toward your chest until you feel the back and outside of the shoulder.',
      'Hold 45 seconds, breathing, then switch arms.',
    ],
    dos: [
      'Cradle just above the elbow.',
      'Feel it in the back and outside of the shoulder.',
      'Keep breathing through the hold.',
    ],
    donts: ["Don't pull on the elbow joint itself.", "Don't rotate your torso to fake more range."],
    mistakes: [
      {
        mistake: 'Pulling on the elbow joint.',
        fix: 'Cradle the arm just above the elbow instead of on the joint.',
      },
      {
        mistake: 'Twisting the torso to reach further.',
        fix: 'Keep your torso square and let the stretch stay in the shoulder.',
      },
    ],
  },
  // v80 (Dec 29 2026): the 8-move series, from the video her PT sent (guided-series.ts holds the moves).
  'Side-lying hip series': {
    exercise: 'Side-lying hip series',
    voiceSrc: './assets/voice/side-lying-hip-series.mp3',
    voiceScript:
      "Side-lying hip series. Eight small moves on your side, thirty seconds each, then the same eight on the other side. Lie on your side with your knees bent and your hips stacked. Put your head down on your arm or a pillow, not propped on your hand. The top leg does all the work. One, open and close the top knee, feet together. Two, the same, with the top foot held an inch above the other. Three, keep the knee still and tap your toe behind you. Four, straighten the leg and turn the toes up and down. Five, take the straight leg back, hips still. Six, bring it a little in front and make small circles. Seven, roll toward the floor, rest the top foot on the back of the other leg, and lift the knee. Eight, stay there with the foot lifted, and hold. I'll say each move when it starts, and tell you when to roll over. If a move bothers you, rest through it and join at the next one.",
    muscles: ['glutes', 'hips'],
    muscleLabel: 'Side and back of the hip',
    steps: [
      'Lie on your side, knees bent, hips stacked, head down on your arm or a pillow.',
      'Start the timer. It says each move and moves on by itself, 30 seconds each.',
      'The first three moves are with a bent knee, the next three with a straight leg.',
      'For the last two, roll your body toward the floor with the top foot at the back of the other leg.',
      'Half way it tells you to roll over. Same eight moves on the other side.',
    ],
    dos: [
      'Keep your hips still; only the top leg moves.',
      'Small and slow is fine.',
      'Rest through a move that bothers you and join at the next one.',
    ],
    donts: [
      "Don't prop your head on your hand; it loads the wrist and the neck.",
      "Don't roll backward to lift higher.",
    ],
    mistakes: [
      {
        mistake: 'Hips roll backward as the leg lifts.',
        fix: 'Lift less, and keep one hip right above the other.',
      },
      {
        mistake: 'The low back arches when the straight leg goes back.',
        fix: 'Take the leg back only as far as your back stays still.',
      },
    ],
  },
  'Side-lying clamshells': {
    exercise: 'Side-lying clamshells',
    voiceSrc: './assets/voice/side-lying-clamshells.mp3',
    voiceScript:
      "Side-lying clamshells. Lie on your side with your hips and shoulders stacked vertically and your knees bent about ninety degrees. Rest your head on the mat or a thin pillow, and let your bottom arm extend along the floor, relaxed. Keep your feet together, then open your top knee like a clam shell, lifting only to a comfortable range. Exhale as you open, inhale as you lower with control. The main thing: keep those hips stacked. Don't roll the top hip backward to lift higher. Smaller and clean beats big and sloppy. Do the reps on your screen.",
    muscles: ['glutes', 'hips'],
    muscleLabel: 'Glute medius + hips',
    steps: [
      'Lie on your side with hips and shoulders stacked vertically, knees bent about 90 degrees.',
      'Rest your head on the mat or a thin pillow, not propped on your forearm. Let your bottom arm extend along the floor under your head.',
      'Keep your feet together throughout.',
      'Open your top knee like a clam shell, keeping the bottom knee on the mat. Lift only to a comfortable range, exhaling as you open.',
      'Lower with control, inhaling on the way down. The reps on your screen, each side.',
    ],
    dos: [
      'Keep hips and shoulders stacked vertically through the whole rep.',
      'Keep your feet together and lift only to a comfortable range.',
      'Rest your head on the mat or a thin pillow.',
      'Lower with control: exhale as you open, inhale as you lower.',
    ],
    donts: [
      "Don't prop your head on your forearm; head down keeps your neck in line.",
      "Don't roll the top hip backward to lift higher.",
      "Don't force the range; smaller and clean beats big and sloppy.",
    ],
    mistakes: [
      {
        mistake: 'Hips roll backward as the top knee opens.',
        fix: 'Keep hips and shoulders stacked vertically the whole rep and lift only as high as you can without rolling back.',
      },
      {
        mistake: 'Propping your head up on your forearm.',
        fix: 'Rest your head directly on the mat or a thin pillow, with the bottom arm extended along the floor.',
      },
      {
        mistake: 'Forcing a bigger range of motion.',
        fix: 'Open only to a comfortable range; a smaller, clean lift beats a big, sloppy one.',
      },
    ],
  },
  'Side-lying leg raises': {
    exercise: 'Side-lying leg raises',
    voiceSrc: './assets/voice/side-lying-leg-raises.mp3',
    voiceScript:
      "Side-lying leg raises. Lie on your side with your hips stacked, head resting on the mat or a thin pillow — not propped up on your forearm. Bend your bottom leg for stability and keep your top leg straight. Slowly lift that top leg about thirty to forty-five degrees, with your toes pointing forward, not toward the ceiling — that's what targets the glute. Then lower it over a slow three-second count; the slow descent is doing the work. Don't roll your hip backward as you lift, and don't bounce — height isn't the point. Exhale as you lift, then switch sides.",
    muscles: ['glutes', 'hips'],
    muscleLabel: 'Glute medius + lateral hip',
    steps: [
      'Lie on your side with hips stacked, head resting on the mat or a thin pillow — not propped on your forearm.',
      'Bend the bottom leg for stability and keep the top leg straight.',
      'Slowly lift the top leg 30 to 45 degrees, toes pointing forward (not toward the ceiling).',
      'Lower the leg with control over 3 seconds, exhaling as you lift.',
      'Finish the set, then switch to the other side.',
    ],
    dos: [
      'Keep hips stacked and the bottom leg bent for stability.',
      'Point your toes forward, not the ceiling — that targets the glute medius.',
      'Lower slowly over 3 seconds; the slow descent does the work.',
      'Exhale on the lift.',
    ],
    donts: [
      "Don't prop on your forearm — rest your head on the mat or a thin pillow.",
      "Don't roll your hip backward — that hijacks the glute work.",
      "Don't lift super high; height isn't the point.",
      "Don't bounce.",
    ],
    mistakes: [
      {
        mistake:
          'Rolling the hip backward as you lift — the leg goes higher but it becomes a hip-flexor move instead of a glute one.',
        fix: 'Keep hips stacked and toes pointing forward so the glute medius does the work.',
      },
      {
        mistake: 'Bouncing or lowering fast.',
        fix: 'Lower over a slow 3-second count — the controlled descent is where the work is.',
      },
      {
        mistake: 'Propping your head up on your forearm.',
        fix: 'Rest your head on the mat or a thin pillow and keep the top leg straight.',
      },
    ],
  },
  'Single-leg glute bridges': {
    exercise: 'Single-leg glute bridges',
    voiceSrc: './assets/voice/single-leg-glute-bridges.mp3',
    voiceScript:
      "Single-leg glute bridges. Set up like a regular glute bridge — on your back, knees bent, feet flat, arms relaxed at your sides with your palms up. Lift one foot off the mat, either with that knee tucked toward your chest or the leg extended straight. Now squeeze the glute on your standing leg first, drive through that heel, and lift your hips. Hold two seconds at the top and keep your pelvis level — picture balancing a glass of water on it. Lower slow, then switch legs after the set. Don't let your hips drop toward the lifted side, and don't load your wrists. And don't push past today's back pain ceiling.",
    muscles: ['glutes', 'hips', 'core'],
    muscleLabel: 'Glutes (single-leg) + core',
    steps: [
      'Lie on your back, knees bent, feet flat, arms relaxed at your sides with palms up.',
      'Lift ONE foot off the mat — knee tucked toward your chest or the leg extended straight.',
      'Squeeze the glute on your standing leg first, then drive through that heel to lift your hips.',
      'Hold at the top for 2 seconds, keeping your pelvis level.',
      'Lower slowly, then switch legs after the set.',
    ],
    dos: [
      'Squeeze the standing-leg glute first, then drive through the heel.',
      'Keep your pelvis level — like balancing a glass of water on it.',
      'Hold 2 seconds at the top.',
    ],
    donts: [
      "Don't load your wrists — keep arms relaxed at your sides, palms up.",
      "Don't let your hips drop toward the lifted-leg side.",
      "Don't push past today's back pain ceiling.",
    ],
    mistakes: [
      {
        mistake: 'Hips dropping toward the lifted-leg side.',
        fix: 'Keep them level — imagine balancing a glass of water on your pelvis.',
      },
      {
        mistake: 'Bearing weight through the wrists/hands.',
        fix: 'Keep your arms relaxed at your sides with palms up — no load through the wrists.',
      },
    ],
  },
  'Slow breathing': {
    exercise: 'Slow breathing',
    voiceSrc: './assets/voice/slow-breathing.mp3',
    voiceScript:
      "Let's finish with slow breathing. Sit comfortably or stay lying down, and let your eyes close if you like. Inhale through your nose for 4 counts, then exhale through your mouth for 6 counts. The longer exhale is the key part — it activates your rest-and-recover nervous system. Do 8 full rounds. This is the official workout-is-over signal, telling your body to switch out of effort mode. The main thing to avoid: don't rush just because the workout is done. The cool-down is actually where adaptation happens, so don't skip it.",
    muscles: ['core'],
    muscleLabel: 'Diaphragm (breathing / rest-and-recover)',
    steps: [
      'Sit comfortably or stay lying down; eyes can close.',
      'Inhale through your nose for 4 counts.',
      'Exhale through your mouth for 6 counts — longer than the inhale.',
      'Repeat for 8 full rounds.',
    ],
    dos: [
      'Exhale longer than you inhale (6 out, 4 in)',
      'Breathe through the nose in, mouth out',
      'Let your eyes close and slow down',
      'Treat this as the workout-is-over signal',
    ],
    donts: [
      "Don't rush because the workout is done",
      "Don't skip the cool-down — it's where adaptation happens",
      "Don't make the exhale shorter than the inhale",
    ],
    mistakes: [
      {
        mistake: 'Rushing the breaths because the workout is over',
        fix: "Slow down — the cool-down is when adaptation actually happens, so don't skip it.",
      },
      {
        mistake: 'Exhaling as fast as you inhale',
        fix: 'Stretch the exhale to 6 counts, longer than the 4-count inhale, to activate the rest-and-recover nervous system.',
      },
    ],
  },
  'Slow supine bicycle': {
    exercise: 'Slow supine bicycle',
    voiceSrc: './assets/voice/slow-supine-bicycle.mp3',
    voiceScript:
      "Let's do the slow supine bicycle. Lie on your back with your knees bent and your feet flat. Keep your arms relaxed at your sides, never behind your head; that protects your neck and your wrists. Bring one knee up toward your chest, then slowly extend that leg out as the other knee comes up. Keep it continuous and slow, like pedaling underwater. Keep your lower back glued to the mat the whole time, and exhale each time a leg extends. The main thing to avoid is speeding up; this is a control exercise, not cardio. Eight on each side, nice and slow.",
    muscles: ['core', 'hips'],
    muscleLabel: 'Core + hip flexors',
    steps: [
      'Lie on your back with knees bent and feet flat.',
      'Rest your arms relaxed at your sides, never behind your head.',
      'Bring one knee up toward your chest.',
      'Slowly extend that leg out as you bring the other knee up.',
      'Keep alternating slowly, like pedaling underwater, 8 each side.',
      'Keep your lower back glued to the mat and exhale on each leg extension.',
    ],
    dos: [
      'Keep your arms relaxed at your sides.',
      'Move slowly and controlled, like pedaling underwater.',
      'Keep your lower back glued to the mat.',
      'Exhale on each leg extension.',
    ],
    donts: [
      "Don't put your hands behind your head.",
      "Don't speed up; this is control, not cardio.",
      "Don't let your lower back lift off the mat.",
    ],
    mistakes: [
      {
        mistake: 'Going too fast and turning it into a cardio move.',
        fix: 'Slow right down and control each pedal, like moving underwater.',
      },
      {
        mistake: 'Bringing the hands behind the head.',
        fix: 'Keep your arms relaxed at your sides to protect your neck and wrists.',
      },
    ],
  },
  'Standing calf raises': {
    exercise: 'Standing calf raises',
    voiceSrc: './assets/voice/standing-calf-raises.mp3',
    voiceScript:
      "Standing calf raises. Stand tall with your feet about hip-width apart. Rest just a light fingertip touch on the wall for balance — no gripping, and no weight on your hand. Slowly lift your heels until you're up on the balls of your feet, taking about three seconds to rise. Hold for one second at the top, then lower back down slowly over three seconds. Breathe out as you lift, and in as you lower. The main thing: don't bounce for momentum — that slow, controlled tempo is what does the work. Do the reps on your screen.",
    muscles: ['calves'],
    muscleLabel: 'Calves',
    steps: [
      'Stand tall with your feet hip-width apart.',
      'Rest a light fingertip touch on a wall for balance — no grip, no weight on your hand.',
      "Slowly lift your heels until you're on the balls of your feet — 3 seconds up.",
      'Hold 1 second at the top.',
      'Lower slowly back down — 3 seconds down.',
      'Exhale as you rise onto your toes, inhale as you lower. The reps on your screen.',
    ],
    dos: [
      'Stand tall, feet hip-width apart.',
      'Use a light fingertip touch on the wall for balance only.',
      '3 seconds up, hold 1 second, 3 seconds down.',
      'Exhale as you rise, inhale as you lower.',
    ],
    donts: [
      "Don't grip the wall — fingertips only, no weight on your hand.",
      "Don't bounce for momentum — slow tempo IS the exercise.",
    ],
    mistakes: [
      {
        mistake: 'Bouncing for momentum, which kills the work the calves are doing.',
        fix: 'Slow down — take 3 seconds up and 3 seconds down; the slow tempo is doing the heavy lifting.',
      },
      {
        mistake: 'Gripping the wall or leaning weight onto your hand.',
        fix: 'Use only a light fingertip touch for balance — no grip, no weight through the hand.',
      },
    ],
  },
  'Wall angels': {
    exercise: 'Wall angels',
    voiceSrc: './assets/voice/wall-angels.mp3',
    voiceScript:
      "Wall angels. Stand with your back flat against the wall, ribs down, chin gently tucked. Rest your elbows and wrists lightly on the wall, then slide both arms up, keeping that light contact the whole way. Then lower back down slowly, with control. Do two sets of ten slow reps. The main thing to hold: keep your back flat, don't arch your low back to reach higher, and don't shrug your shoulders up toward your ears. And watch your wrists. If they lift off the wall, just stop there. No forcing. This is bodyweight only, keeping the wrists neutral the whole time.",
    muscles: ['back', 'shoulders'],
    muscleLabel: 'Upper back + shoulder blades (scapular control)',
    steps: [
      'Stand with your back flat against the wall, ribs down, chin gently tucked.',
      'Rest your elbows and wrists lightly against the wall.',
      'Slide both arms up the wall, keeping elbows and wrists in light contact.',
      'If your wrists lift off the wall, stop there — no forcing.',
      'Slide your arms back down slowly with control. Do 2 sets of 10 slow reps.',
    ],
    dos: [
      'Keep your back flat on the wall, ribs down, chin gently tucked.',
      'Keep elbows and wrists lightly touching the wall as you slide up.',
      'Lower slowly, with control.',
    ],
    donts: [
      "Don't arch your low back to reach higher.",
      "Don't shrug your shoulders up toward your ears.",
      "Don't force past the point where your wrists lift off the wall.",
    ],
    mistakes: [
      {
        mistake: 'Arching the low back to reach the arms higher.',
        fix: 'Keep your back flat and ribs down — reach only as far as you can without arching.',
      },
      {
        mistake: 'Shrugging the shoulders up toward the ears.',
        fix: 'Keep your shoulders relaxed and down as the arms slide.',
      },
      {
        mistake: 'Forcing the arms higher after the wrists lift off the wall.',
        fix: 'Stop at the point where the wrists lose contact — no forcing.',
      },
    ],
  },
  'Wall lean (wrist on-ramp)': {
    exercise: 'Wall lean (wrist on-ramp)',
    voiceSrc: './assets/voice/wall-lean-wrist-on-ramp.mp3',
    voiceScript:
      "Wall lean, your wrist on-ramp. Stand a small step back from a wall, and place your palms flat on it at shoulder height, fingers pointing up. Keep your elbows soft — don't lock them. Now lean in gently, just enough that your palms take light weight, and keep breathing. This is a gentle rehab on-ramp, not a push-up, so nothing intense. Hold for fifteen to twenty seconds, shake your hands out, then do one more round. And the important one: pressure is fine, and a little pain is fine too — back off if it's sharp, climbing, or still there tomorrow. When this feels like nothing, tell me and the next step unlocks.",
    muscles: ['forearms'],
    muscleLabel: 'Wrist / forearm (weight-bearing on-ramp)',
    steps: [
      'Stand a small step back from a wall.',
      'Place your palms flat on the wall at shoulder height, fingers pointing up, elbows soft.',
      'Lean in gently so your palms take LIGHT weight, and breathe.',
      'Hold 15-20 seconds, then shake your hands out.',
      'Repeat once more for 2 rounds total.',
    ],
    dos: [
      'Keep your palms flat on the wall at shoulder height, fingers up.',
      'Keep your elbows soft.',
      'Let your palms take only LIGHT weight, and breathe.',
      'Shake your hands out between the two rounds.',
    ],
    donts: [
      "Don't lock your elbows.",
      "Don't push hard — this is a rehab on-ramp, not a push-up.",
      // v61 (Sep 28 2026), checker's carry-over k: reworded as a "Don't" (was
      // "A little pain is fine — ...", the opposite of a don't under a red ✗).
      "Don't stop for a little pain — back off if it's sharp, climbing, or still there tomorrow.",
    ],
    mistakes: [
      { mistake: 'Locking your elbows straight.', fix: 'Keep them soft and slightly bent.' },
      {
        mistake: 'Leaning in hard like a push-up.',
        fix: 'Lean gently so your palms take only LIGHT weight.',
      },
      {
        // v61 (Sep 28 2026), v60 round-2 checker's should #6: the old header
        // ("Worrying that any wrist or thumb pain means stop.") named the
        // WORRY, not the behavior to fix — this names the actual habit.
        mistake: 'Stopping at the first twinge in the wrist or thumb.',
        fix: 'Pressure is fine, and a little pain is OK — back off if it is sharp, climbing, or still there tomorrow.',
      },
    ],
  },
  'Wall sit': {
    exercise: 'Wall sit',
    voiceSrc: './assets/voice/wall-sit.mp3',
    voiceScript:
      "Wall sit. Stand with your back flat against the wall, then slide down until your knees are somewhere between ninety and a hundred-twenty degrees. Steeper is harder, shallower is easier, so pick what feels safe today. Keep your knees over your ankles, not past your toes. Rest your hands on your thighs or let them hang loose, and don't push on the wall. Breathe normally and stay relaxed up top, because the main thing people get wrong here is holding their breath. Hold steady and track your time — this is your weekly benchmark, and always honor a sore-knee day. Shallower is completely fine.",
    muscles: ['quads'],
    muscleLabel: 'Quadriceps (front thighs)',
    steps: [
      'Stand with your back flat against a wall.',
      'Slide down until your knees are between 90 and 120 degrees — steeper is harder, shallower is easier; pick what feels safe today.',
      'Keep your knees stacked over your ankles, not past your toes.',
      'Rest your hands on your thighs or let them hang loose — no pushing on the wall.',
      'Hold steady, breathing normally. This is your weekly progress benchmark — track the time held.',
    ],
    dos: [
      'Keep your back flat against the wall.',
      'Slide deeper only as far as feels comfortable.',
      'Keep knees stacked over your ankles.',
      'Breathe normally and stay relaxed in your upper body.',
    ],
    donts: [
      "Don't push on the wall with your hands — let your arms hang.",
      "Don't let your knees travel past your toes.",
      "Don't hold your breath.",
      "Don't slide deep on a sore-knee day — shallower is fine.",
    ],
    mistakes: [
      {
        mistake: 'Holding your breath during the hold.',
        fix: 'Breathe normally and keep your upper body relaxed.',
      },
      {
        mistake: 'Letting your knees drift forward past your toes.',
        fix: 'Keep knees stacked over your ankles; slide deeper only as comfortable.',
      },
      {
        mistake: 'Pushing on the wall with your hands.',
        fix: 'Rest your hands on your thighs or let them hang loose.',
      },
    ],
  },
  'Wrist extension — left': {
    exercise: 'Wrist extension — left',
    voiceSrc: './assets/voice/wrist-extension-left.mp3',
    voiceScript:
      "Wrist extension, left side. Extend your left arm forward with your palm facing down. Use your right hand to gently pull your left fingers up toward you. You're looking for just a mild stretch on the underside of your forearm — nothing intense. Keep the elbow soft and hold for about forty-five seconds, breathing the whole time. The main thing: keep it easy and steady, no bouncing. And if you feel any pain or pins-and-needles, ease right off. Gentle is the goal here.",
    muscles: ['forearms'],
    muscleLabel: 'Wrist flexors (underside of forearm)',
    steps: [
      'Extend your left arm forward, palm facing down.',
      'With your right hand, gently pull your left fingers up toward you.',
      'Ease into a mild stretch on the underside of the forearm — keep it gentle.',
      'Hold about 45 seconds, breathing steadily with a soft elbow.',
    ],
    dos: [
      'Keep the left palm facing down.',
      'Pull the fingers up gently with your right hand.',
      'Keep an easy, steady hold with a soft elbow.',
      'Breathe throughout the hold.',
    ],
    donts: [
      "Don't bounce the stretch.",
      "Don't push into pain — ease off at any pain or pins-and-needles.",
      "Don't force it — stay gentle, only a mild stretch.",
    ],
    mistakes: [
      {
        mistake: 'Bouncing to try to deepen the stretch.',
        fix: 'Hold it easy and steady instead — no bouncing.',
      },
      {
        mistake: 'Pushing until it hurts or tingles.',
        fix: 'Ease off the moment you feel any pain or pins-and-needles.',
      },
      {
        mistake: 'Stretching too hard.',
        fix: 'Keep it gentle — you only want a mild stretch on the underside of the forearm.',
      },
    ],
  },
  'Wrist extension — right': {
    exercise: 'Wrist extension — right',
    voiceSrc: './assets/voice/wrist-extension-right.mp3',
    voiceScript:
      "Wrist extension on the right side. Extend your right arm forward with your palm facing down. Use your left hand to gently pull your right fingers up toward you. You're looking for a mild stretch on the underside of the forearm, nothing more. Hold it easy and steady for about forty-five seconds. Keep breathing, and keep the elbow soft. The main thing here is to stay gentle — no bouncing, no forcing it. And if you feel any pain or pins-and-needles, ease right off. This is a light stretch, not a strain. Nice and relaxed.",
    muscles: ['forearms'],
    muscleLabel: 'Forearm flexors (underside)',
    steps: [
      'Extend your right arm forward, palm facing down.',
      'With your left hand, gently pull your right fingers up toward you.',
      'Ease into a mild stretch on the underside of the forearm.',
      'Hold about 45 seconds — breathe steadily and keep the elbow soft.',
    ],
    dos: [
      'Keep it gentle — a mild stretch only.',
      'Hold easy and steady, no bouncing.',
      'Keep the elbow soft and keep breathing.',
    ],
    donts: [
      "Don't bounce or force the stretch.",
      "Don't push into pain or pins-and-needles — ease off.",
    ],
    mistakes: [
      {
        mistake: 'Yanking the fingers hard to get a deeper stretch.',
        fix: 'Stay gentle — you only want a mild stretch on the underside of the forearm.',
      },
      {
        mistake: 'Feeling pain or pins-and-needles and holding through it.',
        fix: "Ease off right away until it's just a light, comfortable stretch.",
      },
      {
        mistake: 'Bouncing to push the range.',
        fix: 'Hold one easy, steady position for the full 45 seconds.',
      },
    ],
  },
  'Wrist flexion — left': {
    exercise: 'Wrist flexion — left',
    voiceSrc: './assets/voice/wrist-flexion-left.mp3',
    voiceScript:
      "Wrist flexion, left side. Extend your left arm forward with your palm facing down. Use your right hand to gently press your fingers down. You should feel the stretch along the top of your forearm. Keep your elbow soft, and hold it easy and steady for about forty-five seconds, breathing the whole time. Don't bounce, and stay gentle with the pressure. If you feel any pain, or any pins-and-needles, ease off right away. That's your cue to back out of the stretch.",
    muscles: ['forearms'],
    muscleLabel: 'Wrist extensors — top of forearm',
    steps: [
      'Extend your left arm forward with the palm facing down.',
      'With your right hand, gently press your left fingers down.',
      'Feel the stretch on the TOP of the forearm; keep the elbow soft.',
      'Hold for 45 seconds, breathing steadily.',
    ],
    dos: [
      'Keep the elbow soft.',
      'Press the fingers down gently with your right hand.',
      'Feel the stretch on the top of the forearm.',
      'Hold easy and steady, breathing throughout.',
    ],
    donts: [
      "Don't bounce — keep the hold steady.",
      "Don't push into pain or pins-and-needles — ease off.",
      "Don't force it — stay gentle.",
    ],
    mistakes: [
      {
        mistake: 'Bouncing or jerking through the stretch.',
        fix: 'Hold it easy and steady with no bouncing.',
      },
      {
        mistake: 'Pushing until it hurts or you feel pins-and-needles.',
        fix: 'Ease off right away and stay gentle.',
      },
    ],
  },
  'Wrist flexion — right': {
    exercise: 'Wrist flexion — right',
    voiceSrc: './assets/voice/wrist-flexion-right.mp3',
    voiceScript:
      'Wrist flexion, right side. Reach your right arm forward with your palm facing down. Then use your left hand to gently press your right fingers down. You should feel the stretch across the top of your forearm. Keep it an easy, steady hold — no bouncing — and let your elbow stay soft while you breathe. Hold for about forty-five seconds. The main thing here is to stay gentle. If you feel any pain or pins-and-needles, ease right off. This is a stretch, not a strain.',
    muscles: ['forearms'],
    muscleLabel: 'Top of the forearm (wrist extensors)',
    steps: [
      'Extend your right arm forward with your palm facing DOWN.',
      'With your left hand, gently press your right fingers DOWN.',
      'Feel the stretch across the TOP of your forearm.',
      'Hold for 45 seconds — easy and steady, breathing, elbow soft.',
    ],
    dos: [
      'Keep the right palm down and press the fingers down gently.',
      'Keep it an easy, steady hold and breathe.',
      'Keep the elbow soft.',
    ],
    donts: [
      "Don't bounce the stretch.",
      "Don't force it — stay gentle.",
      "Don't push through pain or pins-and-needles — ease off.",
    ],
    mistakes: [
      { mistake: 'Bouncing or forcing the hold.', fix: 'Hold easy and steady — no bouncing.' },
      {
        mistake: 'Pushing on despite pain or pins-and-needles.',
        fix: 'Ease off the stretch right away.',
      },
    ],
  },
  // ===== v73 (Nov 11 2026) — Round 3's new moves. Same shape as above; the script
  // is the card's how-to in short spoken sentences (edge-tts, en-US-AvaMultilingualNeural).
  // The pain rule is hers (workout-rules §0): a little pain is OK; above your
  // usual -> hold at this level; sharp, climbing, or still there tomorrow ->
  // step back a rung. Video ids + oEmbed checks live in exercise-visuals.ts. =====
  '1-minute primer': {
    exercise: '1-minute primer',
    voiceSrc: './assets/voice/1-minute-primer.mp3',
    voiceScript:
      'One-minute primer. This comes right after the ride, and it takes about a minute. Take five slow belly breaths. On each breath out, tilt your pelvis gently so your low back flattens, hold it two to three seconds, then let go. After the fifth, do one light practice set of your first move today. Easy, about half effort. That is it. It wakes up your back and hips without another long warm-up.',
    muscles: ['core', 'hips'],
    muscleLabel: 'Deep core + hips, gently woken up',
    steps: [
      'Right after the ride, lie on your back with knees bent, or stand tall.',
      '5 slow belly breaths. On each breath out, tilt the pelvis so the low back flattens; hold it 2-3 seconds, then release.',
      'Then one light practice set of the first move of the day, at about half effort.',
    ],
    dos: [
      'Keep the tilt small and slow — an inch or two at the hips.',
      'Breathe out on the tilt, in on the release.',
      'Keep the practice set easy, about half effort.',
    ],
    donts: [
      "Don't turn it into a workout — it is about a minute.",
      "Don't over-arch on the release; go back to neutral.",
      "Don't hold your breath.",
    ],
    mistakes: [
      {
        mistake: 'Chest rising instead of the belly on the breath in.',
        fix: 'Slow down and ease off the effort of the breath in.',
      },
      {
        mistake: 'Making the practice set heavy or fast.',
        fix: 'Half effort only — the real sets come next.',
      },
    ],
  },
  'Chair squat': {
    exercise: 'Chair squat',
    voiceSrc: './assets/voice/chair-squat.mp3',
    voiceScript:
      'Chair squat. Stand in front of a sturdy chair, feet about hip-width apart, toes turned out a little. Sit back toward the chair, like you are reaching for it with your hips, lightly touch it, and stand back up. Keep your knees over your toes. They can go toward your toes, but not past them. Chest tall, eyes forward. Breathe out as you stand. When it feels easy, hold two kilos at your chest. Do the reps on your screen. Effort six to seven out of ten: the last two or three reps feel hard, never to failure. A little pain is OK. If it is above your usual, hold at this level. If it is sharp, climbing, or still there tomorrow, step back.',
    muscles: ['quads', 'glutes', 'core'],
    muscleLabel: 'Quads + glutes',
    steps: [
      'Stand in front of a sturdy chair, feet hip-width, toes turned out a little.',
      'Sit back toward the chair, hips first, and lightly touch it.',
      'Stand back up, breathing out. Knees stay over the toes, not past them.',
      'When it feels easy, hold 2 kg at your chest. Do the reps on your screen.',
    ],
    dos: [
      'Sit back like reaching for the chair with your hips.',
      'Keep your knees over your toes, tracking out toward the pinky toe.',
      'Keep your chest tall and your eyes forward.',
      'Stop 2-3 reps short of failure — effort 6-7 out of 10.',
    ],
    donts: [
      "Don't let the knees travel past the toes.",
      "Don't flop onto the chair — touch it and stand.",
      "Don't let the knees cave inward.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Knees drifting past the toes.',
        fix: 'Sit back further with the hips and keep the shins more upright.',
      },
      {
        mistake: 'Dropping onto the chair.',
        fix: 'Lower slowly and just touch the seat before standing.',
      },
      {
        mistake: 'Chest dropping toward the knees.',
        fix: 'Eyes forward, chest tall, and hold the weight close to your chest.',
      },
    ],
  },
  'Band row': {
    exercise: 'Band row',
    voiceSrc: './assets/voice/band-row.mp3',
    voiceScript:
      'Band row. Anchor the band at chest height, on a closed door, or sit with your legs out and loop the band round your feet. Hold the ends with your thumbs up and your arms long. Squeeze your shoulder blades back and together as you pull your elbows past your sides. Then let the band back slowly. Keep your wrists straight, your ribs down, and do not lean back or shrug. Do the reps on your screen. Effort six to seven out of ten, never to failure. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['back', 'shoulders', 'forearms'],
    muscleLabel: 'Upper back + rear shoulders',
    steps: [
      'Anchor the band at chest height, or sit with legs out and the band looped round your feet.',
      'Hold the ends with thumbs UP, arms long, wrists straight.',
      'Squeeze the shoulder blades back and together and pull the elbows past your sides.',
      'Return slowly. Do the reps on your screen.',
    ],
    dos: [
      'Keep your thumbs up and your wrists straight.',
      'Start the pull from the shoulder blades, then let the arms follow.',
      'Keep your ribs down and your neck long.',
      'Return slowly — the way back counts too.',
    ],
    donts: [
      "Don't lean back to finish the pull.",
      "Don't shrug the shoulders up to your ears.",
      "Don't bend the wrists — keep them in line with the forearms.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Shoulders creeping up toward the ears.',
        fix: 'Set the shoulders down and back first, then pull.',
      },
      {
        mistake: 'Leaning back to get the band in.',
        fix: 'Sit or stand tall; use a lighter band or move closer to the anchor.',
      },
      {
        mistake: 'Wrists bending as you grip.',
        fix: 'Thumbs up, grip light, wrist in line with the forearm.',
      },
    ],
  },
  'Incline push-up on fists': {
    exercise: 'Incline push-up on fists',
    voiceSrc: './assets/voice/incline-push-up-on-fists.mp3',
    voiceScript:
      'Incline push-up on fists. Make two fists and rest them on a sturdy counter, a little wider than your shoulders. Fists keep your wrists straight. Walk your feet back until your body is one long line from head to heels. Lower your chest toward the counter, elbows about forty-five degrees from your body, then push back up. Squeeze your glutes and brace your belly so your low back does not sag. The higher the counter, the easier it is. Do the reps on your screen. Effort six to seven out of ten, never to failure. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['chest', 'shoulders', 'core'],
    muscleLabel: 'Chest, front of shoulders, core',
    steps: [
      'Make two fists and rest them on a sturdy counter, a little wider than the shoulders. Wrists straight.',
      'Walk the feet back until the body is one line from head to heels.',
      'Lower the chest toward the counter, elbows about 45° from the body.',
      'Push back up. Squeeze the glutes, brace the belly. Do the reps on your screen.',
    ],
    dos: [
      'Keep the wrists straight — that is what the fists are for.',
      'Keep the body in one line from head to heels.',
      'Use a higher counter if it feels too hard.',
      'Stop 2-3 reps short of failure — effort 6-7 out of 10.',
    ],
    donts: [
      "Don't let the low back sag or the hips pike up.",
      "Don't flare the elbows straight out to the sides.",
      "Don't let the head drop forward — keep the neck long.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Hips sagging toward the counter.',
        fix: 'Squeeze the glutes and brace the belly, or use a higher counter.',
      },
      {
        mistake: 'Wrists bending on the fists.',
        fix: 'Keep the fist stacked under the forearm; raise the counter height.',
      },
      {
        mistake: 'Elbows flaring wide.',
        fix: 'Keep them about 45° from the body.',
      },
    ],
  },
  'Band pull-apart': {
    exercise: 'Band pull-apart',
    voiceSrc: './assets/voice/band-pull-apart.mp3',
    voiceScript:
      'Band pull-apart. Stand tall with the band in both hands, arms straight out in front at chest height, hands about shoulder-width apart. Pull the band apart by squeezing your shoulder blades back and together, until the band touches your chest or your arms are out to the sides. Then come back slowly. Keep your ribs down, your shoulders away from your ears, and your wrists straight. Do the reps on your screen. Effort six to seven out of ten, never to failure. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['back', 'shoulders'],
    muscleLabel: 'Upper back + rear shoulders',
    steps: [
      'Stand tall, band in both hands, arms straight out in front at chest height.',
      'Pull the band apart by squeezing the shoulder blades back and together.',
      'Go until the band touches the chest or the arms are out to the sides.',
      'Return slowly. Ribs down, wrists straight. Do the reps on your screen.',
    ],
    dos: [
      'Start the pull from the shoulder blades.',
      'Keep your arms level and your wrists straight.',
      'Keep your ribs down and your neck long.',
      'Return slowly.',
    ],
    donts: [
      "Don't shrug your shoulders up.",
      "Don't arch the low back to pull further.",
      "Don't let the band snap back — control it on the way in.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Shoulders shrugging up.',
        fix: 'Set the shoulders down first; use a lighter band.',
      },
      {
        mistake: 'Arching the back to finish the pull.',
        fix: 'Ribs down, belly braced, shorter range.',
      },
      {
        mistake: 'Letting the band whip back.',
        fix: 'Take 2-3 seconds on the way back in.',
      },
    ],
  },
  'One-arm dumbbell row': {
    exercise: 'One-arm dumbbell row',
    voiceSrc: './assets/voice/one-arm-dumbbell-row.mp3',
    voiceScript:
      'One-arm dumbbell row. Stand beside a sturdy chair, one hand flat on it, with a two-kilo weight in the other hand. Hinge forward at the hips with a flat back, soft knees and a long neck. Let the weight hang under your shoulder. Row it toward your hip, with your elbow close to your side and your shoulder blade squeezing back. Lower it slowly. Keep your wrist straight. Do all the reps on one side, then switch. Do the reps on your screen. Effort six to seven out of ten, never to failure. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['back', 'shoulders', 'forearms'],
    muscleLabel: 'Upper back + lats, one side at a time',
    steps: [
      'Stand beside a sturdy chair, one hand flat on it, a 2 kg weight in the other hand.',
      'Hinge forward at the hips: flat back, soft knees, long neck. Let the weight hang under the shoulder.',
      'Row it toward your hip, elbow close to your side, shoulder blade squeezing back.',
      'Lower slowly. All reps on one side, then switch. Do the reps on your screen.',
    ],
    dos: [
      'Keep your back flat and your hips square to the floor.',
      'Keep the elbow close to your side.',
      'Keep your wrist straight, grip light.',
      'Lower the weight slowly.',
    ],
    donts: [
      "Don't round the low back.",
      "Don't twist the chest open to lift the weight.",
      "Don't lift your head to look forward — keep the neck long.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Twisting the torso to lift the weight.',
        fix: 'Keep the shoulders square; lift with the shoulder blade.',
      },
      {
        mistake: 'Rounding the back as you tire.',
        fix: 'Stand a little more upright, or end the set a rep earlier.',
      },
      {
        mistake: 'Swinging the weight up.',
        fix: 'Slow down: 1 second up, 2 seconds down.',
      },
    ],
  },
  'Bird dog': {
    exercise: 'Bird dog',
    voiceSrc: './assets/voice/bird-dog.mp3',
    voiceScript:
      'Bird dog. This is the full version: the opposite arm and leg reach out together. Get on your hands and knees, hands under your shoulders, knees under your hips, back long and flat. Hands flat is fine. If flat palms bother your wrist, make fists and rest on your knuckles instead. Reach one arm forward and the opposite leg back, until both are level with your body. Hold three seconds. Lower with control and switch sides. Do the reps on your screen. Keep your hips square, like balancing a cup on your lower back, your neck long, and your eyes on the floor. Do not let your low back sag. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back to the legs-only version.',
    muscles: ['core', 'glutes', 'back', 'forearms'],
    muscleLabel: 'Deep core + glutes + back (opposite arm and leg)',
    steps: [
      'On hands and knees: hands under the shoulders (flat, or on fists), knees under the hips, back long and flat.',
      'Reach ONE arm forward and the OPPOSITE leg back until both are level with your body.',
      'Hold 3 seconds. Lower with control and switch sides.',
      'Hips square, neck long, eyes on the floor. Do the reps on your screen.',
    ],
    dos: [
      'Move the opposite arm and leg together, slowly.',
      'Keep the hips square — a hip bone should not roll open.',
      'Use fists if flat palms bother the wrist.',
      'Hold 3 seconds and lower with control.',
    ],
    donts: [
      "Don't let the low back sag or the leg swing up past level.",
      "Don't crane your neck up to look forward.",
      "Don't rush — slow beats high.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back to legs only.",
    ],
    mistakes: [
      {
        mistake: 'Hips rolling open as the leg goes back.',
        fix: 'Lift the leg less and keep both hip bones pointing at the floor.',
      },
      {
        mistake: 'Low back sagging or arching.',
        fix: 'Brace the belly, and reach only as high as your body line.',
      },
      {
        mistake: 'Wrist discomfort on the floor.',
        fix: 'Switch to fists, or put the hands up on a couch or low step.',
      },
    ],
  },
  'Floor press': {
    exercise: 'Floor press',
    voiceSrc: './assets/voice/floor-press.mp3',
    voiceScript:
      'Floor press. Lie on your back on the floor, knees bent and feet flat, with a two-kilo weight in each hand. Elbows bent and resting on the floor, thumbs facing in. Press the weights straight up over your chest, then lower slowly until your elbows lightly touch the floor. Keep your wrists straight, stacked over your forearms, and do not let your low back arch. Do the reps on your screen. Effort six to seven out of ten, never to failure. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['chest', 'shoulders', 'forearms'],
    muscleLabel: 'Chest, front of shoulders, back of the arm',
    steps: [
      'Lie on your back, knees bent, feet flat, a 2 kg weight in each hand.',
      'Elbows bent and resting on the floor, thumbs facing in.',
      'Press the weights straight up over the chest.',
      'Lower slowly until the elbows lightly touch the floor. Do the reps on your screen.',
    ],
    dos: [
      'Keep your wrists straight, stacked over the forearms.',
      'Keep thumbs facing in.',
      'Touch the elbows to the floor lightly, then press.',
      'Lower the weights slowly.',
    ],
    donts: [
      "Don't let the low back arch off the floor.",
      "Don't bend the wrists back under the weight.",
      "Don't drop the elbows onto the floor.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Wrists folding back under the weight.',
        fix: 'Grip lightly and keep the knuckles pointing up toward the ceiling.',
      },
      {
        mistake: 'Back arching to push up.',
        fix: 'Keep your feet flat, belly braced, and use a lighter weight.',
      },
      {
        mistake: 'Elbows flaring straight out.',
        fix: 'Keep them about 45° from the body, thumbs facing in.',
      },
    ],
  },
  'Side plank on knees': {
    exercise: 'Side plank on knees',
    voiceSrc: './assets/voice/side-plank-on-knees.mp3',
    voiceScript:
      'Side plank on knees. Lie on your side with your knees bent and your forearm on the floor, elbow right under your shoulder. Lift your hips until your body is one straight line from knees to head. Hold it, breathing normally, for fifteen to twenty-five seconds. Lower and switch sides. Do not let your hips sag, and do not roll forward or back. Forearm only, with no weight through your hand. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['core', 'glutes', 'shoulders'],
    muscleLabel: 'Side core + hip (anti-sag)',
    steps: [
      'Lie on your side, knees bent, forearm on the floor with the elbow right under the shoulder.',
      'Lift the hips until the body is one line from knees to head.',
      'Hold 15-25 seconds, breathing normally. The timer runs 20.',
      'Lower, switch sides.',
    ],
    dos: [
      'Keep the elbow right under the shoulder.',
      'Keep the body in one line — hips, shoulders and knees stacked.',
      'Breathe normally through the hold.',
      'Stay on the forearm, not the hand.',
    ],
    donts: [
      "Don't let the hips sag toward the floor.",
      "Don't roll forward or backward.",
      "Don't hold your breath.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Hips sagging toward the floor.',
        fix: 'Squeeze the glutes and lift the hips; shorten the hold.',
      },
      {
        mistake: 'Rolling the chest toward the floor.',
        fix: 'Stack the shoulders and open the chest to face forward.',
      },
      {
        mistake: 'Shoulder complaining.',
        fix: 'Check the elbow is right under the shoulder, and shorten the hold.',
      },
    ],
  },
  'Hammer curl': {
    exercise: 'Hammer curl',
    voiceSrc: './assets/voice/hammer-curl.mp3',
    voiceScript:
      'Hammer curl. This one is optional, for the sixty-minute path, when there is time. Stand tall with a two-kilo weight in each hand, thumbs up, palms facing each other. Keep your elbows at your sides and curl both weights up toward your shoulders. Keep your wrists straight. Then lower slowly. No swinging, and no leaning back. Do the reps on your screen. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['forearms', 'shoulders'],
    muscleLabel: 'Biceps + forearm (thumbs-up grip)',
    steps: [
      'Stand tall, a 2 kg weight in each hand, thumbs up, palms facing each other.',
      'Elbows at your sides: curl both weights up toward the shoulders.',
      'Keep the wrists straight.',
      'Lower slowly. Do the reps on your screen.',
    ],
    dos: [
      'Keep your elbows pinned at your sides.',
      'Keep your thumbs up and your wrists straight.',
      'Lower the weights slowly.',
      'Pick your weight with the chips, by how it feels.',
    ],
    donts: [
      "Don't swing the weights up with your back.",
      "Don't let the wrists bend back.",
      "Don't let the elbows drift forward.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow — step back a rung.",
    ],
    mistakes: [
      {
        mistake: 'Leaning back to get the weight up.',
        fix: 'Stand tall against a wall if needed, and use the lighter weight.',
      },
      {
        mistake: 'Wrists bending back.',
        fix: 'Keep thumbs up and the wrist in line with the forearm.',
      },
      {
        mistake: 'Elbows drifting forward.',
        fix: 'Pin them to your sides.',
      },
    ],
  },
  'Chin tucks': {
    exercise: 'Chin tucks',
    voiceSrc: './assets/voice/chin-tucks.mp3',
    voiceScript:
      'Chin tucks. Lie on your back with a small towel under your head, or sit tall. Look straight ahead. Glide your chin straight back, like making a gentle double chin, without tilting your head up or down. Hold five to ten seconds, then relax. Do eight to ten slow reps. You should feel a mild stretch at the back of your neck, never a strain. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['neck'],
    muscleLabel: 'Deep neck flexors (posture)',
    steps: [
      'Lie on your back with a small towel under the head, or sit tall. Look straight ahead.',
      'Glide the chin straight back, like a gentle double chin. Do not tilt the head.',
      'Hold 5-10 seconds, then relax.',
      '8-10 slow reps.',
    ],
    dos: [
      'Keep your eyes level and glide the chin straight back.',
      'Keep it gentle — a mild stretch at the back of the neck.',
      'Relax fully between reps.',
    ],
    donts: [
      "Don't nod the head down or tip it up.",
      "Don't strain or force the chin back.",
      "Don't hold your breath.",
    ],
    mistakes: [
      {
        mistake: 'Nodding the head down instead of gliding back.',
        fix: 'Keep your eyes level; the chin travels straight back, like on a rail.',
      },
      {
        mistake: 'Pushing hard into the stretch.',
        fix: 'About half effort — mild stretch only.',
      },
    ],
  },
  // ===== v74 (Nov 11 2026): the three variant cards for "Not my best day?" (day-mode.ts). Voice notes:
  // edge-tts en-US-AvaMultilingualNeural, like every note above. =====
  'Wall push-up on forearms': {
    exercise: 'Wall push-up on forearms',
    voiceSrc: './assets/voice/wall-push-up-on-forearms.mp3',
    voiceScript:
      'Wall push-up on forearms. This is the wrist-friendly push-up, for a day your wrists are sore. Stand about an arm and a half from a wall. Put your forearms flat on the wall at shoulder height, elbows under your shoulders, fingers pointing up. Keep your body in one long line. Lean in toward the wall, then press back out. No weight goes through your hands. Do the reps on your screen. Effort five to six out of ten, about half your usual reps. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['chest', 'shoulders', 'forearms'],
    muscleLabel: 'Chest, front of shoulders, back of the arm (no weight on the hands)',
    steps: [
      'Stand about an arm and a half from a wall.',
      'Forearms flat on the wall at shoulder height, elbows under the shoulders, fingers up.',
      'Lean in toward the wall, body in one long line, then press back out.',
      'No weight through the hands. Do the reps on your screen.',
    ],
    dos: [
      'Keep your forearms flat and your elbows under the shoulders.',
      'Keep your body in one line, glutes squeezed.',
      'Go slowly in and out.',
      'Use this on a day your wrist is sore.',
    ],
    donts: [
      "Don't let the low back sag or the hips poke back.",
      "Don't press through your palms or bend the wrists back.",
      "Don't shrug the shoulders up to your ears.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow, step back.",
    ],
    mistakes: [
      {
        mistake: 'Hips poking back, body bent in the middle.',
        fix: 'Squeeze the glutes and lean from the ankles.',
      },
      {
        mistake: 'Elbows flaring out wide.',
        fix: 'Keep them under the shoulders, close to your sides.',
      },
      {
        mistake: 'Wrists bending back to push.',
        fix: 'Keep the whole forearm flat on the wall.',
      },
    ],
  },
  'Bird dog on forearms': {
    exercise: 'Bird dog on forearms',
    voiceSrc: './assets/voice/bird-dog-on-forearms.mp3',
    voiceScript:
      'Bird dog on forearms. This is the wrist-friendly bird dog, for a day your wrists are sore. Get on your hands and knees, then lower onto your forearms, with your elbows right under your shoulders. Back long and flat. Reach one arm forward and the opposite leg back, until both are level with your body. Hold three seconds. Lower with control and switch sides. Do the reps on your screen. Keep your hips square, your neck long, and your eyes on the floor. Do not let your low back sag. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['core', 'glutes', 'back', 'forearms'],
    muscleLabel: 'Deep core + glutes + back, weight on the forearms',
    steps: [
      'On hands and knees, then lower onto your forearms, elbows right under the shoulders.',
      'Reach ONE arm forward and the OPPOSITE leg back until both are level with your body.',
      'Hold 3 seconds. Lower with control and switch sides.',
      'Hips square, neck long, eyes on the floor. Do the reps on your screen.',
    ],
    dos: [
      'Rest your weight on the forearms, not the hands.',
      'Move the opposite arm and leg together, slowly.',
      'Keep the hips square.',
      'Hold 3 seconds and lower with control.',
    ],
    donts: [
      "Don't let the low back sag or the leg swing up past level.",
      "Don't crane your neck up to look forward.",
      "Don't rush: slow beats high.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow, step back.",
    ],
    mistakes: [
      {
        mistake: 'Hips rolling open as the leg goes back.',
        fix: 'Lift the leg less and keep both hip bones pointing at the floor.',
      },
      {
        mistake: 'Low back sagging or arching.',
        fix: 'Brace the belly, and reach only as high as your body line.',
      },
      {
        mistake: 'Shoulders sinking between the arms.',
        fix: 'Press the forearms into the floor and push the floor away.',
      },
    ],
  },
  'Hip hinge, no weight, hands on the wall': {
    exercise: 'Hip hinge, no weight, hands on the wall',
    voiceSrc: './assets/voice/hip-hinge-no-weight-hands-on-the-wall.mp3',
    voiceScript:
      'Hip hinge, no weight, hands on the wall. This is the back-friendly hinge, for a day your back is sore. Stand facing a wall, about an arm and a half away, with your hands on the wall at hip height and soft knees. Now push your hips back, keeping your back flat, until you feel it in the backs of your thighs. Then squeeze your glutes and stand tall. Push the hips back, do not squat down. The wall holds you up, so there is no weight and no load on your low back. Do not round your low back. Do the reps on your screen. Effort five to six out of ten, about half your usual reps. A little pain is OK. Above your usual, hold. Sharp, climbing, or still there tomorrow, step back.',
    muscles: ['hamstrings', 'glutes', 'hips'],
    muscleLabel: 'Hamstrings + glutes, the wall takes the load off the back',
    steps: [
      'Stand facing a wall, about an arm and a half away, hands on the wall at hip height, knees soft.',
      'Push your hips back, flat back, until you feel the backs of your thighs.',
      'Squeeze the glutes and stand tall.',
      'No weight in the hands. Do the reps on your screen.',
    ],
    dos: [
      'Push the hips back, like closing a door with your bottom.',
      'Keep the back flat and the neck long.',
      'Let the wall take some of your weight.',
      'Squeeze the glutes to stand.',
    ],
    donts: [
      "Don't round the low back.",
      "Don't squat down: send the hips back instead.",
      "Don't lock the knees.",
      "Don't push through pain that is sharp, climbs within a set, or is still there tomorrow, step back.",
    ],
    mistakes: [
      {
        mistake: 'Rounding the low back at the bottom.',
        fix: 'Hinge less far: stop where the back is still flat.',
      },
      {
        mistake: 'Bending the knees into a squat.',
        fix: 'Keep them soft and push the hips straight back.',
      },
      {
        mistake: 'Standing back up with the back, not the hips.',
        fix: 'Squeeze the glutes to bring the hips forward.',
      },
    ],
  },
  // ===== END AUTO-GENERATED =====
};
