export interface ChipOption {
  id: string;
  label: string;
  snippet: string;
}

export const CAMERA_MOVEMENTS: ChipOption[] = [
  { id: 'dolly-in', label: 'Slow Dolly-In', snippet: 'slow, steady dolly-in pushing closer to the subject' },
  { id: 'orbit-360', label: 'Orbit 360°', snippet: 'smooth 360-degree orbital tracking shot circling the subject' },
  { id: 'fpv-drone', label: 'FPV Drone Dive', snippet: 'high-speed FPV drone diving and weaving dynamically through the scene' },
  { id: 'handheld', label: 'Handheld Doc', snippet: 'subtle handheld documentary camera with organic micro-shake' },
  { id: 'crane-up', label: 'Crane Reveal', snippet: 'sweeping crane shot rising smoothly to reveal the wide environment' },
  { id: 'tracking-side', label: 'Side Tracking', snippet: 'low-angle lateral tracking shot keeping pace alongside the motion' },
  { id: 'static-locked', label: 'Locked Tripod', snippet: 'locked-off static tripod composition letting motion unfold inside the frame' },
  { id: 'whip-pan', label: 'Whip Pan', snippet: 'energetic whip-pan transition snapping cleanly onto the focal action' }
];

export const LENS_FRAMINGS: ChipOption[] = [
  { id: '35mm-anamorphic', label: '35mm Anamorphic', snippet: 'shot on 35mm anamorphic cinema lens with shallow depth of field and subtle horizontal flares' },
  { id: '85mm-portrait', label: '85mm Close-Up', snippet: 'tight 85mm medium close-up with creamy bokeh separating subject from background' },
  { id: 'macro-100', label: '100mm Macro', snippet: 'extreme 100mm macro lens capturing microscopic textures and water droplets in razor focus' },
  { id: '24mm-wide', label: '24mm Wide Establishing', snippet: 'expansive 24mm wide-angle establishing frame emphasizing architectural scale' },
  { id: 'top-down', label: 'Overhead Top-Down', snippet: 'birds-eye 90-degree top-down framing looking straight down' },
  { id: 'low-hero', label: 'Low-Angle Hero', snippet: 'dramatic low-angle hero framing looking upward to amplify presence' }
];

export const LIGHTING_MOODS: ChipOption[] = [
  { id: 'golden-hour', label: 'Golden Hour', snippet: 'warm golden-hour sunlight casting long amber rim light and soft dust motes' },
  { id: 'neon-rain', label: 'Neon Cyberpunk Rain', snippet: 'wet asphalt reflecting electric cyan and magenta neon signage through fine mist' },
  { id: 'chiaroscuro', label: 'Moody Chiaroscuro', snippet: 'high-contrast chiaroscuro studio key light with deep velvet shadows' },
  { id: 'clean-studio', label: 'Commercial Softbox', snippet: 'crisp luxury studio softbox lighting with clean specular highlights' },
  { id: 'overcast-mist', label: 'Overcast Mist', snippet: 'diffused overcast daylight filtering through drifting morning fog' },
  { id: 'volumetric-godrays', label: 'Volumetric God-Rays', snippet: 'dramatic volumetric light shafts cutting through atmospheric haze' }
];

export const MOTION_PACINGS: ChipOption[] = [
  { id: 'realtime-24', label: '24fps Cinema', snippet: 'natural 24fps cinematic motion blur' },
  { id: 'slowmo-120', label: '120fps Slow-Mo', snippet: 'ultra-smooth 120fps slow motion suspending airborne particles and splashes' },
  { id: 'hyperlapse', label: 'Hyperlapse', snippet: 'accelerated hyperlapse motion with streaking light trails and rushing clouds' },
  { id: 'fluid-action', label: 'High-Energy Action', snippet: 'kinetic, high-momentum action with realistic inertia and fabric movement' }
];

export const COLOR_GRADES: ChipOption[] = [
  { id: 'kodak-film', label: '35mm Kodak Grain', snippet: 'rich Kodak 2383 film print color grade with fine organic grain' },
  { id: 'teal-amber', label: 'Teal & Amber', snippet: 'cinematic teal shadows balanced against warm tungsten amber highlights' },
  { id: 'monochrome-noir', label: 'B&W Film Noir', snippet: 'crisp silver-halide black-and-white noir contrast' },
  { id: 'vivid-anime', label: 'Hand-Painted Anime', snippet: 'vibrant cel-shaded theatrical anime palette with luminous bloom' },
  { id: 'natural-doc', label: 'Natural True-Color', snippet: 'authentic documentary color science with natural skin tones' }
];

export const ASPECT_RATIOS = ['16:9', '9:16', '21:9', '1:1'] as const;
