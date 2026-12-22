# Almario Studio

**Your creative AI workspace.**

Almario Studio is an evolving creative workspace for turning ideas into structured storyboards and production-ready prompts for AI video tools. It begins with a powerful model-aware video prompt builder and is designed to grow into a broader creative production environment.

## Current capabilities

- **Seven model-aware prompt formatters:** Veo 3, Sora, Runway Gen-4, Kling 2.0, Luma Dream Machine, Hailuo/MiniMax, and Pika 2.2.
- **Cinematic sample gallery:** Explore and remix curated shot presets.
- **Visual shot builder:** Configure subject action, environment, camera movement, lens, lighting, pacing, color grade, aspect ratio, audio, and negative prompts.
- **Idea expansion and prompt linting:** Improve rough concepts and catch common prompt issues.
- **Cross-model comparison:** Compare how one shot is formatted for different video models.
- **Local prompt vault:** Save and revisit prompts in the current browser.

## Product direction

The long-term workspace is planned around:

1. AI Video Prompt Builder
2. Storyboard and scene sequencing
3. Character consistency library
4. UGC and advertisement workflows
5. Prompt library and reusable creative presets
6. Saved projects, accounts, and team workspaces

These are product roadmap items, not claims that every module is already implemented.

## Tech stack

- React 18
- TypeScript
- Vite
- Lucide React
- Vitest

The current app is a static frontend and does not require API keys or a backend.

## Run locally

```bash
npm install
npm run dev
```

## Build and test

```bash
npm run build
npm test
```

## Deployment

The production build is generated in `dist/` and can be deployed to Vercel, Netlify, or another static hosting provider.

## Development principles

- Extend the existing app incrementally; do not replace working features without a clear reason.
- Keep prompt formatting logic independent from UI components.
- Keep model-specific behavior isolated and testable.
- Preserve users' locally saved work when changing storage or branding.
- Add backend services only when a feature genuinely requires them.


## Image Prompt Builder

Almario Studio now includes a dedicated image-prompt workflow alongside the video Shot Builder. Choose an image model, describe the subject, then refine visual style, composition, lighting, palette, camera details, aspect ratio, exact in-image text, and negative prompts where supported. Image and video prompts can both be saved in the local Prompt Vault.


### Image prompt workflow refinements
- Model-specific guidance for GPT Image, Midjourney, FLUX, Ideogram, Stable Diffusion, and Imagen.
- A local idea-polishing helper that adds a visual-detail scaffold without requiring an API call.
- Starter examples for product imagery, editorial portraits, poster design, anime character concepts, and landscapes.
- Dedicated handling for Midjourney parameters, Ideogram typography emphasis, and Stable Diffusion positive/negative prompt formatting.
- Aspect ratio guidance remains visible for models where it is configured in the generator rather than encoded in prompt text.


### Image Prompt Gallery
- Dedicated searchable gallery for image prompt starter ideas.
- Filter by product, portrait, graphic design, illustration, and environment categories.
- Preview prompts using the currently selected image model before opening the builder.
- Load any example directly into the image builder for editing and saving.
- Gallery artwork is lightweight CSS illustration; it is not a generated reference image.
