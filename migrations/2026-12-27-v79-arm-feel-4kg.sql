-- v79 (Sun Dec 27 2026): arm_feel may carry 3 and 4 kg too, e.g. 'curl=easy@3kg;row=@4kg'.
-- Her words: "now i have 1,2,3,4 kg weights" (15:18), then "put all in everything" (15:45) to "Should I add 3 and 4 kg now?".
-- Additive: every value that passed before still passes. move_feel already allowed any @Nkg, so it is untouched.
ALTER TABLE public.workout_sessions DROP CONSTRAINT IF EXISTS workout_sessions_arm_feel_check;
ALTER TABLE public.workout_sessions ADD CONSTRAINT workout_sessions_arm_feel_check CHECK (arm_feel IS NULL OR arm_feel ~ '^(curl=(easy|right|hard)?(@[1-4]kg)?)?(;?row=(easy|right|hard)?(@[1-4]kg)?)?$');
