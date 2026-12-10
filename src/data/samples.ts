import type { VideoModelId } from './models';

export type SampleCategory =
  | 'All'
  | 'Cinematic'
  | 'Product Ad'
  | 'FPV & Action'
  | 'Macro Slow-Mo'
  | 'Anime & Stylized'
  | 'Nature & Doc'
  | 'Character';

export type PreviewMotionStyle =
  | 'cyberpunk-rain'
  | 'espresso-pour'
  | 'fpv-canyon'
  | 'anime-blade'
  | 'aurora-fjord'
  | 'watch-orbit'
  | 'noir-detective'
  | 'macro-droplet'
  | 'city-hyperlapse'
  | 'chef-flame';

export interface SampleShot {
  id: string;
  title: string;
  category: Exclude<SampleCategory, 'All'>;
  recommendedModel: VideoModelId;
  duration: string;
  aspectRatio: '16:9' | '9:16' | '21:9' | '1:1';
  motionPreview: PreviewMotionStyle;
  palette: [string, string, string];
  subjectAction: string;
  environment: string;
  cameraId: string;
  lensId: string;
  lightingId: string;
  pacingId: string;
  gradeId: string;
  audioCue: string;
  negativePrompt: string;
  tags: string[];
}

export const SAMPLE_CATEGORIES: SampleCategory[] = [
  'All',
  'Cinematic',
  'Product Ad',
  'FPV & Action',
  'Macro Slow-Mo',
  'Anime & Stylized',
  'Nature & Doc',
  'Character'
];

export const SAMPLE_SHOTS: SampleShot[] = [
  {
    id: 'neon-tokyo-courier',
    title: 'Neon Rain Street Courier',
    category: 'Cinematic',
    recommendedModel: 'veo3',
    duration: '8s',
    aspectRatio: '21:9',
    motionPreview: 'cyberpunk-rain',
    palette: ['#07131f', '#0ea5e9', '#ec4899'],
    subjectAction:
      'A hooded motorcycle courier pauses at a rain-slicked crosswalk, visor reflecting glowing kanji signs, then twists the throttle and accelerates smoothly through shallow puddles spraying mist.',
    environment: 'Dense Neo-Tokyo backstreet at midnight with steaming street-food vents and glowing vertical neon signs',
    cameraId: 'tracking-side',
    lensId: '35mm-anamorphic',
    lightingId: 'neon-rain',
    pacingId: 'realtime-24',
    gradeId: 'teal-amber',
    audioCue: 'Steady rain pattering on a helmet visor, low electric-bike hum rising into a wet tire splash, distant city siren',
    negativePrompt: 'warped wheel spokes, garbled English text, flickering neon, plastic reflections',
    tags: ['cyberpunk', 'night', 'rain', 'anamorphic']
  },
  {
    id: 'luxury-espresso-pour',
    title: 'Luxury Espresso Crema Pour',
    category: 'Product Ad',
    recommendedModel: 'kling2',
    duration: '6s',
    aspectRatio: '9:16',
    motionPreview: 'espresso-pour',
    palette: ['#1a0f0a', '#b45309', '#f59e0b'],
    subjectAction:
      'Rich velvety espresso cascades from a brushed-brass portafilter into a clear double-walled glass, forming swirling tiger-striped golden crema and tiny rising micro-bubbles.',
    environment: 'Minimalist dark slate coffee bar with soft rising steam backlit against deep shadows',
    cameraId: 'dolly-in',
    lensId: 'macro-100',
    lightingId: 'clean-studio',
    pacingId: 'slowmo-120',
    gradeId: 'kodak-film',
    audioCue: 'Rich slow-motion espresso extraction hiss and gentle ceramic clink, no background music',
    negativePrompt: 'unnatural liquid teleporting, floating cup, blurry glass rim, watermark',
    tags: ['commercial', 'coffee', 'slow-mo', 'vertical']
  },
  {
    id: 'fpv-basalt-canyon',
    title: 'FPV Waterfall Canyon Dive',
    category: 'FPV & Action',
    recommendedModel: 'luma',
    duration: '10s',
    aspectRatio: '16:9',
    motionPreview: 'fpv-canyon',
    palette: ['#0a191e', '#0d9488', '#fbbf24'],
    subjectAction:
      'An agile FPV camera plunges straight down a towering mossy basalt waterfall, threading through swirling spray before pulling level above an emerald river canyon.',
    environment: 'Icelandic volcanic highlands at sunrise with low-hanging golden mist and jagged wet cliffs',
    cameraId: 'fpv-drone',
    lensId: '24mm-wide',
    lightingId: 'golden-hour',
    pacingId: 'fluid-action',
    gradeId: 'natural-doc',
    audioCue: 'Rushing wind roar transitioning into thunderous cascading waterfall spray',
    negativePrompt: 'stuttering motion, warped horizon, artificial CGI water',
    tags: ['fpv', 'drone', 'nature', 'epic']
  },
  {
    id: 'swiss-watch-orbit',
    title: 'Chronograph Mechanical Orbit',
    category: 'Product Ad',
    recommendedModel: 'runway-gen4',
    duration: '8s',
    aspectRatio: '16:9',
    motionPreview: 'watch-orbit',
    palette: ['#0c0c0e', '#d97706', '#e5e7eb'],
    subjectAction:
      'A matte-titanium skeleton wristwatch rests on dark volcanic stone while exposed golden balance gears tick rhythmically beneath a curved sapphire crystal catching sweeping rim reflections.',
    environment: 'Dark luxury studio pedestal with subtle floating dust motes catching a razor-thin spotlight',
    cameraId: 'orbit-360',
    lensId: 'macro-100',
    lightingId: 'chiaroscuro',
    pacingId: 'realtime-24',
    gradeId: 'kodak-film',
    audioCue: 'Crisp amplified mechanical watch escapement ticking in quiet room tone',
    negativePrompt: 'melting watch hands, distorted numerals, flickering specular highlights',
    tags: ['luxury', 'product', 'orbit', 'studio']
  },
  {
    id: 'anime-rooftop-duel',
    title: 'Sakura Rooftop Blade Dash',
    category: 'Anime & Stylized',
    recommendedModel: 'kling2',
    duration: '6s',
    aspectRatio: '16:9',
    motionPreview: 'anime-blade',
    palette: ['#1e1028', '#f43f5e', '#38bdf8'],
    subjectAction:
      'A lone samurai in a billowing indigo coat sprints across terracotta shrine rooftops, unsheathing a luminous katana in a single sweeping arc that sends hundreds of pink cherry blossom petals spiraling.',
    environment: 'Twilight hillside Kyoto temple overlooking lantern-lit alleys under a crimson-violet sky',
    cameraId: 'tracking-side',
    lensId: 'low-hero',
    lightingId: 'volumetric-godrays',
    pacingId: 'fluid-action',
    gradeId: 'vivid-anime',
    audioCue: 'Sharp metallic blade unsheathing ring, rushing wind and fluttering fabric',
    negativePrompt: '3D CGI plastic look, extra swords, stiff walk cycle, off-model face',
    tags: ['anime', 'action', 'sakura', 'dynamic']
  },
  {
    id: 'aurora-glacier-doc',
    title: 'Arctic Fjord Aurora Sweep',
    category: 'Nature & Doc',
    recommendedModel: 'sora',
    duration: '12s',
    aspectRatio: '16:9',
    motionPreview: 'aurora-fjord',
    palette: ['#050d1a', '#10b981', '#6366f1'],
    subjectAction:
      'Ribbons of emerald and violet northern lights ripple gracefully across a star-filled polar sky, mirrored perfectly on mirror-still glacial water as drifting ice floes glide past.',
    environment: 'Remote Norwegian fjord surrounded by snow-dusted granite peaks in deep blue twilight',
    cameraId: 'crane-up',
    lensId: '24mm-wide',
    lightingId: 'overcast-mist',
    pacingId: 'hyperlapse',
    gradeId: 'natural-doc',
    audioCue: 'Subtle arctic wind whisper and distant creaking glacial ice',
    negativePrompt: 'banded sky compression, flickering stars, cartoonish green glow',
    tags: ['aurora', 'documentary', 'landscape', 'sora']
  },
  {
    id: 'noir-alley-monologue',
    title: 'Rainy Diner Spoken Monologue',
    category: 'Character',
    recommendedModel: 'veo3',
    duration: '8s',
    aspectRatio: '16:9',
    motionPreview: 'noir-detective',
    palette: ['#141210', '#d97706', '#64748b'],
    subjectAction:
      'A weary 45-year-old detective in a damp trench coat sits in a late-night diner booth, glances toward the rain-streaked window, turns to the camera and says softly: "Every shortcut leaves a bill someone else has to pay."',
    environment: 'Empty 1970s corner diner glowing with warm tungsten booth lamps and passing car headlights outside',
    cameraId: 'dolly-in',
    lensId: '85mm-portrait',
    lightingId: 'chiaroscuro',
    pacingId: 'realtime-24',
    gradeId: 'kodak-film',
    audioCue: 'Calm gravelly voice delivering the exact spoken line, soft rain against glass, faint refrigerator hum, no music',
    negativePrompt: 'subtitles, caption bar, unnatural lip sync, dead stare',
    tags: ['dialogue', 'veo3', 'character', 'cinema']
  },
  {
    id: 'macro-dewdrop-impact',
    title: 'Emerald Leaf Dewdrop Splash',
    category: 'Macro Slow-Mo',
    recommendedModel: 'kling2',
    duration: '6s',
    aspectRatio: '9:16',
    motionPreview: 'macro-droplet',
    palette: ['#062016', '#22c55e', '#a7f3d0'],
    subjectAction:
      'A single crystal-clear raindrop falls onto a velvety emerald fern leaf, exploding into a symmetrical crown of hovering micro-droplets that shimmer like liquid glass in sunlit air.',
    environment: 'Lush tropical rainforest canopy illuminated by crisp morning sunbeams',
    cameraId: 'static-locked',
    lensId: 'macro-100',
    lightingId: 'volumetric-godrays',
    pacingId: 'slowmo-120',
    gradeId: 'natural-doc',
    audioCue: 'Delicate resonant water droplet chime and soft rainforest morning ambience',
    negativePrompt: 'blurry focus breathing, muddy green colors, jittery water physics',
    tags: ['macro', 'water', '120fps', 'satisfying']
  },
  {
    id: 'skyline-sunset-hyperlapse',
    title: 'Golden-to-Blue Hour Skyline',
    category: 'Cinematic',
    recommendedModel: 'sora',
    duration: '10s',
    aspectRatio: '16:9',
    motionPreview: 'city-hyperlapse',
    palette: ['#181024', '#f97316', '#3b82f6'],
    subjectAction:
      'The camera glides forward down an elevated boulevard as the blazing sunset melts into deep cobalt dusk, office tower windows illuminating in waves while traffic stretches into silky amber and crimson light ribbons.',
    environment: 'Modern glass-and-steel metropolis skyline with dramatic layered clouds overhead',
    cameraId: 'dolly-in',
    lensId: '24mm-wide',
    lightingId: 'golden-hour',
    pacingId: 'hyperlapse',
    gradeId: 'teal-amber',
    audioCue: 'Subtle atmospheric low-pass city pulse and soft wind rush',
    negativePrompt: 'warped skyscrapers, popping buildings, strobing exposure',
    tags: ['hyperlapse', 'city', 'architecture', 'transition']
  },
  {
    id: 'wok-fire-commercial',
    title: 'Chef Wok Flame Toss',
    category: 'Product Ad',
    recommendedModel: 'hailuo',
    duration: '6s',
    aspectRatio: '9:16',
    motionPreview: 'chef-flame',
    palette: ['#1a0b05', '#ea580c', '#fde047'],
    subjectAction:
      'A focused street chef flicks a seasoned carbon-steel wok upward, launching glistening noodles, scallions, and sesame seeds through a sudden golden burst of wok-hei flame.',
    environment: 'Bustling night-market open kitchen glowing with warm hanging bulbs and rising aromatic smoke',
    cameraId: 'handheld',
    lensId: '35mm-anamorphic',
    lightingId: 'chiaroscuro',
    pacingId: 'slowmo-120',
    gradeId: 'kodak-film',
    audioCue: 'Fierce sizzling wok crackle and crisp whoosh of open flame',
    negativePrompt: 'melting food shapes, extra fingers, overexposed white blowout',
    tags: ['food', 'fire', 'slow-mo', 'commercial']
  }
];
