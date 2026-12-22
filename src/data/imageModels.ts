export type ImageModelId = 'gpt-image' | 'midjourney' | 'flux' | 'ideogram' | 'stable-diffusion' | 'imagen';

export interface ImageModelSpec {
  id: ImageModelId;
  name: string;
  vendor: string;
  tagline: string;
  promptStyle: 'natural' | 'parameterized' | 'descriptive' | 'typographic' | 'tag-based';
  supportsNegativePrompt: boolean;
  defaultNegative: string;
  accentColor: string;
}

export const IMAGE_MODELS: ImageModelSpec[] = [
  { id: 'gpt-image', name: 'GPT Image', vendor: 'OpenAI', tagline: 'Natural-language image direction and precise visual editing', promptStyle: 'natural', supportsNegativePrompt: false, defaultNegative: '', accentColor: '#38bdf8' },
  { id: 'midjourney', name: 'Midjourney', vendor: 'Midjourney', tagline: 'Art direction, stylized imagery, and visual exploration', promptStyle: 'parameterized', supportsNegativePrompt: true, defaultNegative: 'text, watermark, logo, blurry details', accentColor: '#a78bfa' },
  { id: 'flux', name: 'FLUX', vendor: 'Black Forest Labs', tagline: 'Detailed photorealism, materials, and coherent compositions', promptStyle: 'descriptive', supportsNegativePrompt: false, defaultNegative: '', accentColor: '#34d399' },
  { id: 'ideogram', name: 'Ideogram', vendor: 'Ideogram', tagline: 'Typography-aware layouts, posters, and graphic design', promptStyle: 'typographic', supportsNegativePrompt: true, defaultNegative: 'misspelled text, clutter, watermark', accentColor: '#fb7185' },
  { id: 'stable-diffusion', name: 'Stable Diffusion', vendor: 'Stability AI', tagline: 'Flexible prompt weighting and negative-prompt control', promptStyle: 'tag-based', supportsNegativePrompt: true, defaultNegative: 'low quality, blurry, distorted anatomy, watermark', accentColor: '#f59e0b' },
  { id: 'imagen', name: 'Imagen', vendor: 'Google', tagline: 'Natural visual descriptions and polished photorealistic scenes', promptStyle: 'natural', supportsNegativePrompt: false, defaultNegative: '', accentColor: '#f472b6' }
];

export const IMAGE_MODEL_BY_ID = Object.fromEntries(IMAGE_MODELS.map((model) => [model.id, model])) as Record<ImageModelId, ImageModelSpec>;
