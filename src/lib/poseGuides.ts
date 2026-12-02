export interface PoseGuide {
  rawLabel: string;
  displayName: string;
  sanskritName: string;
  focusArea: string;
  difficulty: 'Beginner' | 'Intermediate' | 'All Levels';
  description: string;
  benefits: string[];
  alignmentTip: string;
  breathCue: string;
}

interface PoseKnowledgeEntry {
  keywords: string[];
  displayName: string;
  sanskritName: string;
  focusArea: string;
  difficulty: 'Beginner' | 'Intermediate' | 'All Levels';
  description: string;
  benefits: string[];
  alignmentTip: string;
  breathCue: string;
}

const POSE_KNOWLEDGE_BASE: PoseKnowledgeEntry[] = [
  {
    keywords: ['downdog', 'down_dog', 'downward', 'adho'],
    displayName: 'Downward Dog',
    sanskritName: 'Adho Mukha Svanasana',
    focusArea: 'Shoulders · Spine · Hamstrings',
    difficulty: 'Beginner',
    description:
      'An energizing inverted V-shape posture that lengthens the entire posterior chain while grounding firmly through the palms and heels.',
    benefits: [
      'Stretches calves, hamstrings, and upper back tension',
      'Builds balanced shoulder and arm stability',
      'Refreshes circulation and calms mental fatigue',
    ],
    alignmentTip:
      'Press evenly through your knuckles, soften your knees slightly if hamstrings feel tight, and lengthen your tailbone toward the ceiling.',
    breathCue: 'Slow nasal exhale as you press your chest gently toward your thighs.',
  },
  {
    keywords: ['goddess', 'utkata_konasana', 'konasana'],
    displayName: 'Goddess Pose',
    sanskritName: 'Utkata Konasana',
    focusArea: 'Hips · Quads · Core Stability',
    difficulty: 'All Levels',
    description:
      'A wide-legged, grounded squat that opens the hips and builds lower-body endurance while keeping the torso upright and radiant.',
    benefits: [
      'Strengthens quadriceps, glutes, and pelvic floor muscles',
      'Opens tight inner thighs and hip flexors',
      'Encourages upright spinal posture and steady focus',
    ],
    alignmentTip:
      'Turn your toes out about 45 degrees and track your knees directly over your middle toes without letting them collapse inward.',
    breathCue: 'Inhale to lift your crown; exhale to sink an inch deeper into the stance.',
  },
  {
    keywords: ['plank', 'phalakasana'],
    displayName: 'Plank Pose',
    sanskritName: 'Phalakasana',
    focusArea: 'Core · Wrists · Upper Body',
    difficulty: 'Beginner',
    description:
      'A foundational isometric hold creating one clean, unbroken line of strength from the crown of your head through your heels.',
    benefits: [
      'Engages deep transverse abdominal and spinal stabilizers',
      'Builds endurance across shoulders, chest, and wrists',
      'Improves full-body alignment awareness',
    ],
    alignmentTip:
      'Stack your shoulders directly over your wrists, push the floor away to broaden your shoulder blades, and avoid dipping your lower back.',
    breathCue: 'Maintain steady, rhythmic breaths rather than holding your breath.',
  },
  {
    keywords: ['tree', 'vrksasana', 'vrikshasana'],
    displayName: 'Tree Pose',
    sanskritName: 'Vrksasana',
    focusArea: 'Balance · Ankles · Focus',
    difficulty: 'Beginner',
    description:
      'A serene single-leg standing balance that cultivates poise, ankle stability, and quiet concentration through an unmoving gaze.',
    benefits: [
      'Strengthens stabilizing muscles in the standing foot and ankle',
      'Gently opens the lifted hip and groin',
      'Trains neuromuscular balance and mental calm',
    ],
    alignmentTip:
      'Rest your lifted foot against your inner calf or upper thigh—never directly on the side of your knee joint—and fix your gaze on one still point.',
    breathCue: 'Inhale to grow tall through your spine; exhale to root down through your standing foot.',
  },
  {
    keywords: ['warrior2', 'warrior_2', 'warrior ii', 'virabhadrasana'],
    displayName: 'Warrior II',
    sanskritName: 'Virabhadrasana II',
    focusArea: 'Legs · Hips · Chest Opening',
    difficulty: 'All Levels',
    description:
      'A bold, expansive standing lunge with arms reaching wide in opposite directions, blending lower-body strength with open-hearted ease.',
    benefits: [
      'Builds stamina in thighs, ankles, and hips',
      'Opens chest and shoulders to support deeper breathing',
      'Develops grounded confidence and directional focus',
    ],
    alignmentTip:
      'Stack your front knee directly above your ankle, keep your torso centered between both legs, and relax your shoulders away from your ears.',
    breathCue: 'Soften your jaw and gaze calmly past your front fingertips on each exhale.',
  },
  {
    keywords: ['warrior1', 'warrior_1', 'warrior i'],
    displayName: 'Warrior I',
    sanskritName: 'Virabhadrasana I',
    focusArea: 'Hip Flexors · Shoulders · Legs',
    difficulty: 'Beginner',
    description:
      'An uplifting standing lunge with squared hips and arms reaching overhead to lengthen the torso and strengthen the legs.',
    benefits: [
      'Stretches hip flexors and front torso',
      'Strengthens quads, calves, and back muscles',
      'Encourages deep rib-cage expansion',
    ],
    alignmentTip:
      'Anchor your back heel at a 45-degree angle and draw your lower ribs gently inward as you reach upward.',
    breathCue: 'Inhale as your arms lift; exhale to settle steadily into your front knee.',
  },
  {
    keywords: ['cobra', 'bhujangasana'],
    displayName: 'Cobra Pose',
    sanskritName: 'Bhujangasana',
    focusArea: 'Upper Back · Chest · Spine',
    difficulty: 'Beginner',
    description:
      'A gentle prone backbend that opens the chest and counteracts rounded-shoulder posture from daily desk work.',
    benefits: [
      'Strengthens spinal extensors and upper back',
      'Opens the chest and front shoulders',
      'Supports healthy spinal mobility',
    ],
    alignmentTip:
      'Hug your elbows close to your ribs and lift primarily using back strength with light pressure in your palms.',
    breathCue: 'Inhale smoothly to lift your collarbone forward and up.',
  },
  {
    keywords: ['child', 'balasana'],
    displayName: "Child's Pose",
    sanskritName: 'Balasana',
    focusArea: 'Lower Back · Hips · Recovery',
    difficulty: 'Beginner',
    description:
      'A restorative resting posture that folds the torso softly over the thighs to release back tension and quiet the nervous system.',
    benefits: [
      'Gently lengthens lower back and hips',
      'Reduces neck and shoulder strain',
      'Encourages slow diaphragmatic breathing',
    ],
    alignmentTip:
      'Let your forehead rest comfortably on the mat and widen your knees slightly to give your breath ample space.',
    breathCue: 'Breathe deeply into the back of your ribs on every inhale.',
  },
  {
    keywords: ['chair', 'utkatasana'],
    displayName: 'Chair Pose',
    sanskritName: 'Utkatasana',
    focusArea: 'Quads · Glutes · Core',
    difficulty: 'All Levels',
    description:
      'A dynamic standing squat that awakens heat in the legs and challenges upper-back strength as arms reach upward.',
    benefits: [
      'Tones thighs, glutes, and calves',
      'Strengthens ankles and spinal stabilizers',
      'Builds heat and cardiovascular focus',
    ],
    alignmentTip:
      'Shift your weight back toward your heels so you can lightly wiggle your toes while keeping your chest lifted.',
    breathCue: 'Inhale to lengthen your spine; exhale to hold steadily.',
  },
  {
    keywords: ['bridge', 'setu'],
    displayName: 'Bridge Pose',
    sanskritName: 'Setu Bandhasana',
    focusArea: 'Glutes · Spine · Chest',
    difficulty: 'Beginner',
    description:
      'A supportive supine backbend that strengthens the posterior chain while opening the front of the hips and chest.',
    benefits: [
      'Activates glutes and hamstrings',
      'Opens tight chest and hip flexors',
      'Relieves mild lower-back stiffness',
    ],
    alignmentTip:
      'Keep your knees hip-width apart and press evenly through your heels without turning your head side to side.',
    breathCue: 'Inhale to expand across your collarbones; exhale to keep your pelvis steady.',
  },
  {
    keywords: ['triangle', 'trikonasana'],
    displayName: 'Triangle Pose',
    sanskritName: 'Trikonasana',
    focusArea: 'Side Body · Hamstrings · Balance',
    difficulty: 'All Levels',
    description:
      'A crisp geometric standing stretch that lengthens both sides of the waist while opening the hips and chest.',
    benefits: [
      'Stretches hamstrings, hips, and obliques',
      'Improves lateral spinal mobility',
      'Strengthens legs and core alignment',
    ],
    alignmentTip:
      'Keep both sides of your torso long rather than collapsing downward, resting your bottom hand lightly on your shin or a block.',
    breathCue: 'Inhale to reach out through the crown; exhale to stack your shoulders open.',
  },
];

/**
 * Turns raw Teachable Machine class identifiers (e.g., "downdog", "warrior2",
 * "seated_twist") into clean, readable title-case labels.
 */
export function formatPoseLabel(rawLabel: string): string {
  const normalized = rawLabel.trim().toLowerCase();
  const matched = POSE_KNOWLEDGE_BASE.find((entry) =>
    entry.keywords.some((kw) => normalized === kw || normalized.includes(kw))
  );
  if (matched) {
    return matched.displayName;
  }

  // Dynamic fallback formatting for any arbitrary label in metadata.json
  return rawLabel
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Returns rich guidance for any yoga pose label loaded dynamically from metadata.json.
 */
export function getPoseGuide(rawLabel: string): PoseGuide {
  const normalized = rawLabel.trim().toLowerCase();
  const matched = POSE_KNOWLEDGE_BASE.find((entry) =>
    entry.keywords.some((kw) => normalized === kw || normalized.includes(kw))
  );

  if (matched) {
    return {
      rawLabel,
      ...matched,
    };
  }

  const displayName = formatPoseLabel(rawLabel);

  return {
    rawLabel,
    displayName,
    sanskritName: 'Custom Posture',
    focusArea: 'Alignment · Breath · Balance',
    difficulty: 'All Levels',
    description: `${displayName} is a mindful yoga posture recognized by your Teachable Machine model, blending steady muscular engagement with calm breath control.`,
    benefits: [
      `Builds body awareness and joint stability in ${displayName}`,
      'Encourages balanced muscle engagement and posture control',
      'Cultivates calm focus through steady isometric holding',
    ],
    alignmentTip: `Enter ${displayName} smoothly, align your head and spine comfortably, and keep your full silhouette clearly visible within the camera frame.`,
    breathCue: 'Maintain smooth, unhurried nasal breaths throughout your hold.',
  };
}
