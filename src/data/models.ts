export type VideoModelId =
  | 'veo3'
  | 'sora'
  | 'runway-gen4'
  | 'kling2'
  | 'luma'
  | 'hailuo'
  | 'pika'
  | 'happywan'
  | 'muse-video-2';

export interface VideoModelSpec {
  id: VideoModelId;
  name: string;
  vendor: string;
  tagline: string;
  maxDuration: string;
  aspectRatios: string[];
  supportsAudio: boolean;
  supportsNegativePrompt: boolean;
  promptStyle: 'cinematic_narrative_audio' | 'natural_prose' | 'structured_director' | 'physics_motion';
  strengths: string[];
  tips: string[];
  defaultNegative: string;
  accentColor: string;
}

export const VIDEO_MODELS: VideoModelSpec[] = [
  {
    id: 'veo3',
    name: 'Veo 3',
    vendor: 'Google DeepMind',
    tagline: 'Cinematic realism with native synchronized dialogue, SFX, and ambient audio',
    maxDuration: '8s',
    aspectRatios: ['16:9', '9:16'],
    supportsAudio: true,
    supportsNegativePrompt: true,
    promptStyle: 'cinematic_narrative_audio',
    strengths: ['Native dialogue & foley SFX', 'Film-grade physics & lighting', 'Precise camera choreography'],
    tips: [
      'Explicitly describe ambient sound, foley, or spoken dialogue in quotes.',
      'Anchor one clear primary action per 8-second shot.',
      'Name exact lens + camera movement (e.g., 35mm anamorphic slow dolly-in).'
    ],
    defaultNegative: 'subtitles, watermark, morphing hands, jittery camera, oversaturated HDR, plastic skin',
    accentColor: '#f59e0b'
  },
  {
    id: 'sora',
    name: 'Sora',
    vendor: 'OpenAI',
    tagline: 'Fluid natural-language storytelling and rich world consistency',
    maxDuration: '20s',
    aspectRatios: ['16:9', '9:16', '1:1'],
    supportsAudio: false,
    supportsNegativePrompt: false,
    promptStyle: 'natural_prose',
    strengths: ['Longer continuous shots', 'Natural prose comprehension', 'Complex environmental storytelling'],
    tips: [
      'Write in vivid present-tense prose rather than comma-separated keyword spam.',
      'Describe how the scene evolves from the opening beat to the closing beat.',
      'Avoid negative-prompt syntax; describe what SHOULD be in frame instead.'
    ],
    defaultNegative: '',
    accentColor: '#38bdf8'
  },
  {
    id: 'runway-gen4',
    name: 'Runway Gen-4',
    vendor: 'Runway',
    tagline: 'Director-grade camera control and consistent character/product continuity',
    maxDuration: '10s',
    aspectRatios: ['16:9', '9:16', '21:9', '1:1'],
    supportsAudio: false,
    supportsNegativePrompt: true,
    promptStyle: 'structured_director',
    strengths: ['Consistent subjects across shots', 'Predictable camera paths', 'Commercial & editorial polish'],
    tips: [
      'Lead with camera movement + framing, then subject action, then lighting.',
      'Keep motion verbs concrete (glides, pans, tilts, tracks) instead of vague adjectives.',
      'Use clean positive framing; reserve negative prompts for artifacts.'
    ],
    defaultNegative: 'blurry motion, warped geometry, flickering lights, text overlay, logo distortion',
    accentColor: '#a78bfa'
  },
  {
    id: 'kling2',
    name: 'Kling 2.0',
    vendor: 'Kuaishou',
    tagline: 'Dynamic high-energy motion, complex choreography, and strong physical realism',
    maxDuration: '10s',
    aspectRatios: ['16:9', '9:16', '1:1'],
    supportsAudio: true,
    supportsNegativePrompt: true,
    promptStyle: 'physics_motion',
    strengths: ['Fast action & cloth/fluid physics', 'Expressive facial micro-movements', 'Strong negative prompt adherence'],
    tips: [
      'Follow Subject + Action + Environment + Camera + Lighting + Mood structure.',
      'Specify motion speed explicitly (e.g., 120fps slow motion or rapid FPV tracking).',
      'Use the negative prompt field to prevent extra limbs or morphing.'
    ],
    defaultNegative: 'deformed anatomy, flickering edges, low resolution, static slide show, watermark, text artifacts',
    accentColor: '#34d399'
  },
  {
    id: 'luma',
    name: 'Dream Machine',
    vendor: 'Luma Labs',
    tagline: 'Smooth cinematic camera trajectories and dreamy atmospheric transitions',
    maxDuration: '10s',
    aspectRatios: ['16:9', '9:16', '21:9', '4:3'],
    supportsAudio: false,
    supportsNegativePrompt: false,
    promptStyle: 'natural_prose',
    strengths: ['Sweeping crane & orbit shots', 'Smooth start-to-end keyframe motion', 'Atmospheric volumetric light'],
    tips: [
      'Describe one continuous camera move from start to finish (e.g., low-angle push-in rising into an aerial reveal).',
      'Pair physical textures (wet asphalt, mist, glass reflections) with directional light.'
    ],
    defaultNegative: '',
    accentColor: '#f472b6'
  },
  {
    id: 'hailuo',
    name: 'Hailuo / MiniMax',
    vendor: 'MiniMax',
    tagline: 'Expressive human performances, crisp micro-expressions, and stylized drama',
    maxDuration: '6s',
    aspectRatios: ['16:9', '9:16'],
    supportsAudio: false,
    supportsNegativePrompt: false,
    promptStyle: 'structured_director',
    strengths: ['Human emotion & close-ups', 'Stylized anime & 3D aesthetics', 'Clean handheld realism'],
    tips: [
      'Keep prompts focused on a single 6-second emotional beat or gesture.',
      'Describe eye direction, subtle facial shifts, and clothing movement.'
    ],
    defaultNegative: '',
    accentColor: '#fb7185'
  },
  {
    id: 'pika',
    name: 'Pika 2.2',
    vendor: 'Pika Labs',
    tagline: 'Playful creative effects, stylized product visuals, and punchy social clips',
    maxDuration: '10s',
    aspectRatios: ['16:9', '9:16', '1:1'],
    supportsAudio: true,
    supportsNegativePrompt: true,
    promptStyle: 'physics_motion',
    strengths: ['Creative visual effects', 'Punchy vertical social ads', 'Stylized textures & sound FX'],
    tips: [
      'Use crisp, punchy visual language with bold color contrast.',
      'Specify sound effects if you want synchronized Pika SFX.'
    ],
    defaultNegative: 'muddy lighting, unreadable text, choppy frame rate, watermark',
    accentColor: '#facc15'
  }  ,{
    id: 'happywan',
    name: 'HappyWan',
    vendor: 'Alibaba Cloud',
    tagline: 'Long-form cinematic video with multimodal references, scene continuity, dialogue, and sound',
    maxDuration: '2–45s',
    aspectRatios: ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'],
    supportsAudio: true,
    supportsNegativePrompt: false,
    promptStyle: 'structured_director',
    strengths: ['Longer multi-shot narratives', 'Image, video, and audio references', 'Character and scene continuity'],
    tips: [
      'Describe the subject, setting, action, camera, and sound clearly.',
      'For longer sequences, use explicit time ranges and keep consecutive beats continuous.',
      'Assign each reference a clear role, such as character, setting, motion, or audio.'
    ],
    defaultNegative: '',
    accentColor: '#a3a3a3'
  },
  {
    id: 'muse-video-2',
    name: 'Muse Video 2',
    vendor: 'Meta',
    tagline: 'Cinematic video with generated audio, reference media, and shot continuation',
    maxDuration: '4–30s',
    aspectRatios: ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'],
    supportsAudio: true,
    supportsNegativePrompt: false,
    promptStyle: 'natural_prose',
    strengths: ['Synchronized dialogue and sound effects', 'Character and style references', 'Clip continuation and editing'],
    tips: [
      'Write the prompt like a clear film shot: who, where, what happens, camera, and sound.',
      'Put spoken dialogue in quotation marks and identify the speaker.',
      'For a longer clip, divide the action into consecutive timed beats.'
    ],
    defaultNegative: '',
    accentColor: '#d4d4d8'
  }
];

export const MODEL_BY_ID: Record<VideoModelId, VideoModelSpec> = Object.fromEntries(
  VIDEO_MODELS.map((m) => [m.id, m])
) as Record<VideoModelId, VideoModelSpec>;
