# Almario Studio

**Your creative AI workspace.**

Almario Studio is an evolving creative workspace for turning ideas into structured storyboards and production-ready prompts for AI video tools. It begins with a powerful model-aware video prompt builder and is designed to grow into a broader creative production environment.

## Current capabilities

- **Seven model-aware prompt formatters:** Veo 3, Sora, Runway Gen-4, Kling 2.0, Luma Dream Machine, Hailuo/MiniMax, Pika 2.2, HappyWan, and Muse Video 2.
- **Cinematic sample gallery:** Explore and remix curated shot presets.
- **Visual shot builder:** Configure subject action, environment, camera movement, lens, lighting, pacing, color grade, aspect ratio, audio, and negative prompts.
- **Idea expansion and prompt linting:** Improve rough concepts and catch common prompt issues.
- **Cross-model comparison:** Compare how one shot is formatted for different video models.
- **Local prompt vault:** Save and revisit prompts in the current browser.
- **Storyboard Builder:** Create multi-scene projects, reorder shots, configure each scene, and export model-ready prompts.

## Product direction

The long-term workspace is planned around:

1. AI Video Prompt Builder
2. Character consistency library
3. UGC and advertisement workflows
4. Prompt library and reusable creative presets
5. Saved projects, accounts, and team workspaces
6. Cloud projects and team workspaces

These are product roadmap items, not claims that every module is already implemented.

## Tech stack

- React 18
- TypeScript
- Vite 8
- Lucide React
- Vitest 5

The current app is a static frontend and does not require API keys or a backend.

## Run locally

```bash
npm install
npm run dev
```

## Build and test

Continuous integration refreshes the npm lockfile, runs `npm ci`, enforces `npm audit --audit-level=moderate`, then runs `npm run build` and `npm test` on pushes to the main and feature branches and on pull requests targeting main.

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


### Storyboard Builder
- Multi-project storyboard workspace with browser-local persistence.
- Add, rename, reorder, and remove scenes; each project retains at least one scene.
- Per-scene duration, action, environment, camera, lens, lighting, pacing, grade, aspect ratio, audio/dialogue, and negative prompt.
- Live prompt formatting uses the selected video model's existing prompt engine.
- Duration reference warnings, missing-action warnings, and copy-all export.
- Storyboard projects are stored locally in the current browser; they are not synced across devices.
