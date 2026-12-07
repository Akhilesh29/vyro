import type { Block, Equipment, Exercise, Impact, Joint, Region } from "./types";

function ex(
  id: string,
  name: string,
  cue: string,
  how: string,
  muscles: string[],
  equipment: Equipment,
  difficulty: 1 | 2 | 3,
  stress: Joint[],
  alts: string[],
  mode: "reps" | "time",
  amount: number,
  blocks: Block[],
  region: Region,
  impact: Impact,
): Exercise {
  return {
    id,
    name,
    cue,
    how,
    muscles,
    equipment,
    difficulty,
    stress,
    alts,
    mode,
    amount,
    blocks,
    region,
    impact,
  };
}

export const exercises: Exercise[] = [
  ex("march-in-place", "March in place", "Lift your knees only as high as feels easy.", "Stand tall, swing your arms, and keep the steps quiet.", ["legs"], "none", 1, [], [], "time", 40, ["warmup", "main"], "mobility", "low"),
  ex("arm-circles", "Arm circles", "Small circles, then a little wider.", "Stand tall and circle both arms forward, then back.", ["shoulders"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("shoulder-rolls", "Shoulder rolls", "Lift, roll back, and drop.", "Roll both shoulders up, back, and down. Keep the jaw soft.", ["shoulders"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("neck-nods", "Neck nods", "Small yes and no, very slow.", "Nod and turn only a little. Stop before any pinch.", ["neck"], "none", 1, [], [], "time", 30, ["warmup", "finisher"], "mobility", "low"),
  ex("torso-twists", "Torso twists", "Turn gently. Hips stay forward.", "Rotate the chest left and right with soft knees.", ["core"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("hip-circles", "Hip circles", "Hands on hips, slow circles.", "Circle the hips both ways. Keep the chest tall.", ["hips"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("ankle-circles", "Ankle circles", "One foot, then the other.", "Lift one foot and draw slow circles with the ankle.", ["ankles"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("wrist-circles", "Wrist circles", "Loose circles, both wrists.", "Circle the wrists slowly. Shake the hands out after.", ["wrists"], "none", 1, [], [], "time", 30, ["warmup", "finisher"], "mobility", "low"),
  ex("scapular-squeezes", "Shoulder blade squeezes", "Squeeze, hold, and release.", "Sit or stand tall. Draw the shoulder blades together, then let go.", ["upper back"], "none", 1, [], [], "reps", 10, ["warmup", "main"], "upper", "low"),
  ex("cat-cow", "Cat-cow", "Move between a round back and a long back.", "On hands and knees, round the back, then gently lengthen it.", ["back"], "none", 1, [], [], "time", 40, ["warmup", "finisher"], "mobility", "low"),
  ex("dead-bug-breath", "Dead bug breath", "Back stays heavy as you breathe.", "Lie down, knees bent up, and breathe into your belly.", ["core"], "none", 1, [], [], "time", 40, ["warmup"], "core", "low"),
  ex("standing-side-bend", "Standing side bend", "Reach up and lean a little.", "One arm reaches up, then you lean slightly to the side.", ["core"], "none", 1, [], [], "time", 30, ["warmup", "finisher"], "mobility", "low"),
  ex("pelvic-tilt", "Pelvic tilt", "A small tilt, ribs soft.", "Lie down with knees bent. Gently flatten the lower back, then release.", ["core"], "none", 1, [], [], "reps", 8, ["warmup", "main"], "core", "low"),
  ex("ankle-rocks", "Ankle rocks", "Shift forward and back.", "Stand with feet hip-width. Rock your weight toward the toes, then the heels.", ["ankles"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("weight-shift", "Weight shift", "Shift from one foot to the other.", "Stand tall and slowly move your weight side to side.", ["legs"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("reach-and-twist", "Reach and twist", "Reach up, then turn a little.", "Reach both arms overhead and rotate the chest gently.", ["core"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("slow-arm-swings", "Slow arm swings", "Let the arms swing past your sides.", "Turn the torso just enough for the arms to swing loosely.", ["shoulders"], "none", 1, [], [], "time", 30, ["warmup"], "mobility", "low"),
  ex("easy-side-step", "Easy side step", "Step out, then back in.", "Step one foot wide, then bring it back. Stay light on your feet.", ["legs"], "none", 1, [], [], "time", 40, ["warmup", "main"], "lower", "low"),

  ex("chair-squat", "Chair squat", "Sit back to a chair, then stand.", "Use a sturdy chair. Lower only as far as the knees allow, then stand tall.", ["legs"], "none", 1, [], [], "reps", 8, ["main"], "lower", "low"),
  ex("squat", "Squat", "Sit your hips back. Knees track over the toes.", "Feet about shoulder-width. Keep the chest up and the heels down.", ["legs"], "none", 2, ["knee"], ["chair-squat", "glute-bridge"], "reps", 10, ["main"], "lower", "moderate"),
  ex("glute-bridge", "Glute bridge", "Press through your heels and pause.", "Lie down, feet flat. Lift the hips, pause, and lower with control.", ["glutes"], "none", 1, [], [], "reps", 10, ["main"], "lower", "low"),
  ex("single-leg-bridge", "Single-leg bridge", "Hips stay level as one foot lifts.", "Hold a bridge and extend one leg. Keep the hips from dropping.", ["glutes"], "none", 2, [], [], "reps", 8, ["main"], "lower", "low"),
  ex("calf-raise", "Calf raise", "Rise slowly, lower slower.", "Hold a wall for balance. Lift both heels, pause, and lower.", ["calves"], "none", 1, [], [], "reps", 12, ["main"], "lower", "low"),
  ex("hip-hinge", "Hip hinge", "Soft knees, push the hips back.", "Slide the hips back with a long spine. Stand by pressing the floor away.", ["hamstrings"], "none", 1, [], [], "reps", 8, ["main"], "lower", "low"),
  ex("standing-hip-abduction", "Standing hip lift", "Hold a wall and lift the leg out.", "Keep the hips facing forward and lift one leg to the side.", ["hips"], "none", 1, [], [], "reps", 10, ["main"], "lower", "low"),
  ex("side-lying-leg-raise", "Side-lying leg raise", "Heel leads, hips stacked.", "Lie on your side and lift the top leg a little. Keep it slow.", ["hips"], "none", 1, [], [], "reps", 10, ["main"], "lower", "low"),
  ex("clamshell", "Clamshell", "Feet together, open the top knee.", "Lie on your side with knees bent. Open the top knee without rolling back.", ["hips"], "none", 1, [], [], "reps", 12, ["main"], "lower", "low"),
  ex("donkey-kick", "Donkey kick", "Hips square, heel toward the ceiling.", "On hands and knees, press one heel up. Keep the back quiet.", ["glutes"], "none", 1, ["knee"], ["glute-bridge", "standing-hip-abduction"], "reps", 10, ["main"], "lower", "low"),
  ex("fire-hydrant", "Fire hydrant", "Lift the knee out. Hips stay still.", "On hands and knees, lift one knee to the side without twisting.", ["hips"], "none", 1, ["knee"], ["glute-bridge", "standing-hip-abduction"], "reps", 10, ["main"], "lower", "low"),
  ex("reverse-lunge", "Reverse lunge", "Step back, both knees soft.", "Take a short step back and lower until both knees are comfortable.", ["legs"], "none", 2, ["knee"], ["chair-squat", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("split-squat", "Split squat", "Short stance, lower straight down.", "One foot forward, one back. Drop down a little and push back up.", ["legs"], "none", 3, ["knee"], ["chair-squat", "standing-hip-abduction"], "reps", 8, ["main"], "lower", "moderate"),
  ex("wall-sit", "Wall sit", "Back on the wall, knees comfortable.", "Slide down only as far as the knees like. Hold and breathe.", ["legs"], "none", 2, ["knee"], ["chair-squat", "glute-bridge"], "time", 30, ["main"], "lower", "moderate"),
  ex("step-touch", "Step touch", "Step side to side, light on your feet.", "Step out and tap the other foot in. Keep the shoulders relaxed.", ["legs"], "none", 1, [], [], "time", 40, ["main"], "lower", "low"),
  ex("good-morning", "Good morning", "Hinge until the back of the legs talk.", "Hands at your shoulders or hips. Hinge a little, then stand tall.", ["hamstrings"], "none", 2, ["lower_back"], ["hip-hinge", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("bridge-march", "Bridge march", "At the top, lift one foot briefly.", "Hold a bridge and switch feet. Keep the hips steady.", ["glutes"], "none", 2, [], [], "reps", 8, ["main"], "lower", "low"),
  ex("standing-knee-drive", "Standing knee drive", "Drive one knee up, stay tall.", "Hold a wall if you need it. Lift one knee, lower, then switch.", ["core", "hips"], "none", 1, [], [], "reps", 10, ["main"], "core", "low"),

  ex("wall-push-up", "Wall push-up", "Hands on the wall, body in one line.", "Stand an arm's length from the wall. Bend the elbows, then press back.", ["chest"], "none", 1, [], [], "reps", 10, ["main"], "upper", "low"),
  ex("knee-push-up", "Knee push-up", "Knees down, body in one line.", "From the knees, lower the chest and press the floor away.", ["chest"], "none", 2, ["wrist"], ["wall-push-up", "towel-row"], "reps", 8, ["main"], "upper", "low"),
  ex("push-up", "Push-up", "Body straight, chest lowers.", "Hands under the shoulders. Lower with control and press back up.", ["chest"], "none", 3, ["wrist"], ["wall-push-up", "towel-row"], "reps", 8, ["main"], "upper", "moderate"),
  ex("towel-row", "Towel row", "Pull your elbows toward your ribs.", "Loop a towel around a sturdy post. Lean back a little and pull.", ["upper back"], "none", 1, [], [], "reps", 10, ["main"], "upper", "low"),
  ex("prone-y", "Prone Y raise", "Lift the arms a little, thumbs up.", "Lie face down. Raise the arms into a Y only as high as the shoulders like.", ["upper back"], "none", 1, ["shoulder"], ["scapular-squeezes", "towel-row"], "reps", 8, ["main"], "upper", "low"),
  ex("superman", "Superman", "Lift the chest and legs a little.", "Lie face down. Raise the arms and legs slightly, then lower.", ["back"], "none", 2, ["lower_back"], ["bird-dog", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("forearm-plank", "Forearm plank", "Elbows under shoulders, ribs quiet.", "Hold a straight line from head to knees or feet. Breathe.", ["core"], "none", 2, [], [], "time", 25, ["main"], "core", "low"),
  ex("side-plank", "Side plank", "Knees down if you need them.", "Lie on your side, elbow under the shoulder, and lift the hips a little.", ["core"], "none", 2, ["shoulder"], ["dead-bug", "bird-dog"], "time", 20, ["main"], "core", "low"),
  ex("dead-bug", "Dead bug", "Opposite arm and leg, back stays down.", "Lie down, reach one arm and the opposite leg, then switch.", ["core"], "none", 1, [], [], "reps", 8, ["main"], "core", "low"),
  ex("bird-dog", "Bird dog", "Reach long. Hips stay still.", "On hands and knees, reach one arm and the opposite leg, then switch.", ["core", "back"], "none", 1, [], [], "reps", 8, ["main"], "core", "low"),
  ex("heel-taps", "Heel taps", "Knees bent, tap one heel at a time.", "Lie down, reach one hand toward the heel, then the other.", ["core"], "none", 1, [], [], "reps", 12, ["main"], "core", "low"),
  ex("plank-shoulder-tap", "Plank shoulder tap", "Hips stay quiet as you tap.", "From a plank, tap one shoulder with the opposite hand.", ["core"], "none", 3, ["wrist"], ["dead-bug", "bird-dog"], "reps", 8, ["main"], "core", "moderate"),
  ex("high-plank", "High plank", "Hands under shoulders, body long.", "Hold a straight line. Knees can rest down if you need them.", ["core"], "none", 2, ["wrist"], ["forearm-plank", "dead-bug"], "time", 20, ["main"], "core", "moderate"),
  ex("counter-push-up", "Counter push-up", "Hands on a counter, body straight.", "The higher the surface, the easier the press. Keep the wrists comfortable.", ["chest"], "none", 1, ["wrist"], ["wall-push-up", "towel-row"], "reps", 10, ["main"], "upper", "low"),
  ex("shadow-box", "Easy shadow box", "Light punches, shoulders relaxed.", "Stand tall and throw easy punches. Keep the jaw and shoulders soft.", ["arms"], "none", 1, [], [], "time", 40, ["main"], "upper", "low"),
  ex("step-jack", "Step jack", "Step one foot out as the arms lift.", "No jump. Step wide and lift the arms, then step back in.", ["full body"], "none", 1, [], [], "time", 40, ["main"], "full", "low"),
  ex("jumping-jack", "Jumping jack", "Land softly, knees slightly bent.", "Jump the feet out and in. Keep the landings quiet.", ["full body"], "none", 2, ["knee"], ["step-jack", "march-in-place"], "time", 30, ["main"], "full", "moderate"),
  ex("high-knees", "High knees", "Light feet, short range if you need it.", "March or jog with the knees lifting. Stay tall.", ["legs"], "none", 2, ["knee"], ["march-in-place", "step-touch"], "time", 30, ["main"], "full", "moderate"),
  ex("skater-step", "Skater step", "Step wide. Do not jump.", "Step to one side and reach the other foot across, then switch.", ["legs"], "none", 1, [], [], "time", 40, ["main"], "lower", "low"),
  ex("squat-to-reach", "Squat to reach", "Sit back, then reach up.", "Squat as far as is comfortable and reach the arms overhead as you stand.", ["legs"], "none", 2, ["knee"], ["hip-hinge", "chair-squat"], "reps", 8, ["main"], "full", "moderate"),
  ex("seated-knee-lift", "Seated knee lift", "Sit tall and lift one knee.", "From a chair, lift one knee, lower it, and switch. Hold the seat if you like.", ["core"], "none", 1, [], [], "reps", 10, ["main"], "core", "low"),
  ex("reverse-crunch", "Reverse crunch", "Knees travel toward the chest.", "Lie down and lift the hips a little as the knees come in. Keep it small.", ["core"], "none", 2, ["lower_back"], ["dead-bug", "heel-taps"], "reps", 8, ["main"], "core", "low"),

  ex("band-row", "Band row", "Pull the band to your ribs.", "Sit or stand. Pull the elbows back and squeeze the shoulder blades.", ["upper back"], "bands", 1, [], [], "reps", 12, ["main"], "upper", "low"),
  ex("band-pull-apart", "Band pull-apart", "Arms long, pull the band apart.", "Hold the band at chest height and pull until the shoulder blades meet.", ["upper back"], "bands", 1, [], [], "reps", 12, ["main"], "upper", "low"),
  ex("band-squat", "Band squat", "Band above the knees, sit back.", "Press the knees out gently against the band as you sit back and stand.", ["legs"], "bands", 2, ["knee"], ["chair-squat", "glute-bridge"], "reps", 10, ["main"], "lower", "moderate"),
  ex("band-chest-press", "Band chest press", "Anchor the band behind you and press.", "Step forward to create tension, then press the hands away from the chest.", ["chest"], "bands", 1, [], [], "reps", 10, ["main"], "upper", "low"),
  ex("band-curl", "Band curl", "Elbows still, curl without swinging.", "Stand on the band and curl the hands up. Lower slowly.", ["arms"], "bands", 1, [], [], "reps", 12, ["main"], "upper", "low"),
  ex("band-lateral-walk", "Band lateral walk", "Small steps, band above the knees.", "Sit into a small bend and step sideways. Keep tension on the band.", ["hips"], "bands", 2, [], [], "reps", 10, ["main"], "lower", "low"),
  ex("band-face-pull", "Band face pull", "Pull toward your face, thumbs back.", "Pull the band toward the forehead and finish with the hands wide.", ["upper back"], "bands", 1, [], [], "reps", 12, ["main"], "upper", "low"),
  ex("band-hinge", "Band hinge", "Stand on the band and hinge.", "Hold the band, push the hips back, then stand tall.", ["hamstrings"], "bands", 2, ["lower_back"], ["hip-hinge", "glute-bridge"], "reps", 10, ["main"], "lower", "moderate"),
  ex("band-press", "Band overhead press", "Press up only as far as the shoulders allow.", "Start at the shoulders and press up. Keep the ribs down.", ["shoulders"], "bands", 2, ["shoulder"], ["towel-row", "scapular-squeezes"], "reps", 8, ["main"], "upper", "moderate"),
  ex("band-good-morning", "Band good morning", "Band across the shoulders, hinge a little.", "The band adds load as you hinge. Keep the range small.", ["hamstrings"], "bands", 2, ["lower_back"], ["hip-hinge", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("band-pallof", "Band press-out", "Hold the band at the chest, press it out.", "Stand side-on to the anchor. Press the hands forward and resist the twist.", ["core"], "bands", 2, [], [], "reps", 8, ["main"], "core", "low"),
  ex("band-kickback", "Band glute kickback", "Small kick, hips facing forward.", "Anchor the band low. Press one heel back without arching.", ["glutes"], "bands", 1, [], [], "reps", 10, ["main"], "lower", "low"),
  ex("band-pulldown", "Band pulldown", "Pull the band down to the chest.", "Arms start above you. Pull the elbows down and in.", ["upper back"], "bands", 1, ["shoulder"], ["towel-row", "scapular-squeezes"], "reps", 10, ["main"], "upper", "low"),
  ex("band-tricep", "Band triceps press", "Straighten the arms, ribs down.", "Anchor the band around chest height and press the hands down.", ["arms"], "bands", 1, [], [], "reps", 10, ["main"], "upper", "low"),
  ex("band-glute-bridge", "Band glute bridge", "Band above the knees, hips lift.", "Press the knees out a little as you lift the hips.", ["glutes"], "bands", 1, [], [], "reps", 10, ["main"], "lower", "low"),
  ex("band-dead-bug", "Band dead bug", "Band in the hands, back stays down.", "Press the band apart as you reach the opposite arm and leg.", ["core"], "bands", 2, [], [], "reps", 8, ["main"], "core", "low"),

  ex("db-goblet-squat", "Goblet squat", "Hold the weight at your chest.", "Sit back and stand tall. Keep the weight close.", ["legs"], "dumbbells", 2, ["knee"], ["chair-squat", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("db-hinge", "Dumbbell hinge", "Weights stay close to the legs.", "Hinge the hips back, then stand. Keep the range comfortable.", ["hamstrings"], "dumbbells", 2, ["lower_back"], ["hip-hinge", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("db-floor-press", "Floor press", "Press from the floor, elbows soft.", "Lie down and press the weights up from the sides of the chest.", ["chest"], "dumbbells", 1, [], [], "reps", 8, ["main"], "upper", "low"),
  ex("db-row", "Dumbbell row", "One hand on a chair, pull to the hip.", "Support yourself with one hand. Pull the weight toward the hip.", ["upper back"], "dumbbells", 1, [], [], "reps", 10, ["main"], "upper", "low"),
  ex("db-press", "Dumbbell press", "Press only as high as the shoulders allow.", "Stand or sit tall and press the weights overhead.", ["shoulders"], "dumbbells", 2, ["shoulder"], ["db-row", "towel-row", "scapular-squeezes"], "reps", 8, ["main"], "upper", "moderate"),
  ex("db-curl", "Dumbbell curl", "Elbows still, lower slowly.", "Curl the weights up and lower them without swinging.", ["arms"], "dumbbells", 1, [], [], "reps", 10, ["main"], "upper", "low"),
  ex("db-raise", "Lateral raise", "Lift to shoulder height, soft elbows.", "Raise the weights out to the sides only as high as is comfortable.", ["shoulders"], "dumbbells", 2, ["shoulder"], ["towel-row", "scapular-squeezes"], "reps", 10, ["main"], "upper", "moderate"),
  ex("db-reverse-lunge", "Dumbbell reverse lunge", "Step back, weights at your sides.", "Take a short step back and push through the front foot to stand.", ["legs"], "dumbbells", 3, ["knee"], ["chair-squat", "glute-bridge"], "reps", 6, ["main"], "lower", "moderate"),
  ex("db-farmer", "Farmer hold", "Stand tall and hold the weights.", "Grip the weights and stand still. Shoulders down, breathe.", ["grip", "core"], "dumbbells", 1, [], [], "time", 30, ["main"], "full", "low"),
  ex("db-sumo-squat", "Sumo squat", "Wide stance, weight hangs.", "Toes slightly out. Sit down a little and stand by pressing the floor away.", ["legs"], "dumbbells", 2, ["knee"], ["chair-squat", "glute-bridge"], "reps", 8, ["main"], "lower", "moderate"),
  ex("db-calf", "Dumbbell calf raise", "Rise slowly with the weights at your sides.", "Hold a wall if you need balance. Lift the heels and lower slowly.", ["calves"], "dumbbells", 1, [], [], "reps", 12, ["main"], "lower", "low"),
  ex("db-bent-row", "Two-hand row", "Hinge, then pull both weights.", "Soft knees, long spine. Pull the weights toward the ribs.", ["upper back"], "dumbbells", 2, ["lower_back"], ["db-row", "towel-row", "scapular-squeezes"], "reps", 8, ["main"], "upper", "moderate"),
  ex("db-thruster", "Thruster", "Sit a little, then press.", "A small squat and a press. Keep the range inside what feels steady.", ["full body"], "dumbbells", 3, ["knee", "shoulder"], ["chair-squat", "glute-bridge"], "reps", 6, ["main"], "full", "moderate"),
  ex("db-dead-bug", "Dumbbell dead bug", "Weights toward the ceiling, back down.", "Reach one weight away as the opposite leg reaches. Move slowly.", ["core"], "dumbbells", 2, [], [], "reps", 8, ["main"], "core", "low"),
  ex("db-halo", "Halo", "Circle the weight around the head.", "Hold one weight and circle it slowly around the head. Keep the ribs down.", ["shoulders"], "dumbbells", 2, ["shoulder"], ["towel-row", "scapular-squeezes"], "reps", 6, ["main"], "upper", "moderate"),
  ex("db-side-bend", "Dumbbell side bend", "Lean a little, then come back up.", "Hold one weight and lean to that side only a short way.", ["core"], "dumbbells", 2, ["lower_back"], ["standing-side-bend", "easy-breathing"], "reps", 8, ["main"], "core", "low"),

  ex("easy-breathing", "Easy breathing", "Inhale, then a longer exhale.", "Sit or lie down. Let the exhale last a little longer than the inhale.", ["breath"], "none", 1, [], [], "time", 40, ["finisher"], "mobility", "low"),
  ex("hamstring-stretch", "Hamstring stretch", "One heel forward, hinge a little.", "Soft front knee. Hinge until you feel the back of the thigh, then breathe.", ["hamstrings"], "none", 1, [], [], "time", 40, ["finisher"], "mobility", "low"),
  ex("calf-stretch", "Calf stretch", "Hands on a wall, heel heavy.", "Step one foot back and press the heel down. Switch sides halfway.", ["calves"], "none", 1, [], [], "time", 40, ["finisher"], "mobility", "low"),
  ex("figure-four", "Figure-four stretch", "Ankle over the knee, sit back only a little.", "Use a chair. Rest one ankle on the other thigh and sit tall.", ["hips"], "none", 1, ["knee"], ["hamstring-stretch", "legs-up"], "time", 40, ["finisher"], "mobility", "low"),
  ex("chest-opener", "Chest opener", "Open the chest without forcing the shoulders.", "Clasp the hands behind you, or hold a towel, and lift only a little.", ["chest"], "none", 1, ["shoulder"], ["easy-breathing", "neck-nods"], "time", 30, ["finisher"], "mobility", "low"),
  ex("neck-stretch", "Neck stretch", "Ear toward the shoulder, very gentle.", "Sit tall and let one ear drift toward the shoulder. Switch halfway.", ["neck"], "none", 1, [], [], "time", 30, ["finisher"], "mobility", "low"),
  ex("wrist-stretch", "Wrist stretch", "Gentle range. Stop before pain.", "Extend one arm and use the other hand to ease the wrist into a stretch.", ["wrists"], "none", 1, [], [], "time", 30, ["finisher"], "mobility", "low"),
  ex("childs-pose", "Child's pose", "Hips travel back only as far as the knees like.", "Kneel, sit toward the heels, and reach the arms forward or rest them.", ["back"], "none", 1, ["knee"], ["easy-breathing", "legs-up"], "time", 40, ["finisher"], "mobility", "low"),
  ex("supine-twist", "Supine twist", "Knees fall to one side, shoulders heavy.", "Lie down and let both knees drift to one side. Switch halfway.", ["back"], "none", 1, ["lower_back"], ["easy-breathing", "legs-up"], "time", 40, ["finisher"], "mobility", "low"),
  ex("quad-stretch", "Standing quad stretch", "Hold a wall, heel toward the hip.", "Bend one knee and hold the ankle. Keep the knees close.", ["quads"], "none", 1, ["knee"], ["hamstring-stretch", "calf-stretch"], "time", 40, ["finisher"], "mobility", "low"),
  ex("seated-side-stretch", "Seated side stretch", "One arm up, lean a little.", "Sit tall, reach one arm up, and lean gently. Switch halfway.", ["core"], "none", 1, [], [], "time", 30, ["finisher"], "mobility", "low"),
  ex("forward-fold", "Forward fold", "Soft knees, let the arms hang.", "Hinge from the hips and hang. Bend the knees as much as you need.", ["hamstrings"], "none", 1, ["lower_back"], ["easy-breathing", "legs-up"], "time", 40, ["finisher"], "mobility", "low"),
  ex("legs-up", "Legs on a chair", "Lie back, calves on a chair.", "Rest the calves on a chair or bed. Let the arms rest and breathe.", ["recovery"], "none", 1, [], [], "time", 45, ["finisher"], "mobility", "low"),
  ex("cat-cow-slow", "Slow cat-cow", "One breath each way.", "On hands and knees, round and lengthen the back with the breath.", ["back"], "none", 1, [], [], "time", 40, ["finisher", "warmup"], "mobility", "low"),
  ex("shoulder-stretch", "Shoulder stretch", "Draw one arm across the chest.", "Hug one arm across the body. Keep the shoulder down. Switch halfway.", ["shoulders"], "none", 1, ["shoulder"], ["neck-stretch", "easy-breathing"], "time", 30, ["finisher"], "mobility", "low"),
  ex("seated-hamstring", "Seated hamstring stretch", "One leg long, sit tall, hinge a little.", "Sit on a chair or the floor. Hinge until the back of the thigh feels a stretch.", ["hamstrings"], "none", 1, [], [], "time", 40, ["finisher"], "mobility", "low"),
];

const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));

export function getExercise(id: string) {
  const exercise = byId.get(id);
  if (!exercise) throw new Error(`Unknown exercise: ${id}`);
  return exercise;
}

export function validateLibrary() {
  const errors: string[] = [];
  const seen = new Set<string>();
  if (exercises.length < 80) errors.push(`Library has ${exercises.length} exercises, expected at least 80.`);

  for (const exercise of exercises) {
    if (seen.has(exercise.id)) errors.push(`Duplicate id ${exercise.id}`);
    seen.add(exercise.id);
    if (!exercise.name || !exercise.cue || !exercise.how) errors.push(`Missing copy for ${exercise.id}`);
    if (exercise.stress.length === 0) continue;
    if (exercise.alts.length < 2) errors.push(`${exercise.id} needs two alternatives`);
    const safe = exercise.alts.filter((id) => {
      const alt = byId.get(id);
      if (!alt) {
        errors.push(`${exercise.id} is missing alternative ${id}`);
        return false;
      }
      if (alt.stress.some((joint) => exercise.stress.includes(joint))) {
        errors.push(`${exercise.id} alternative ${id} shares a stress tag`);
        return false;
      }
      return alt.equipment === "none";
    });
    if (safe.length < 2) errors.push(`${exercise.id} needs two bodyweight alternatives without shared stress`);
  }

  return errors;
}
