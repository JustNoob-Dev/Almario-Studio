# JmPrompts — AI Video Prompt Studio

[![CI](https://github.com/JustNoob-Dev/JmPrompts/actions/workflows/ci.yml/badge.svg)](https://github.com/JustNoob-Dev/JmPrompts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b.svg)](LICENSE)

Pick your target AI video generator (**Veo 3, Sora, Runway Gen-4, Kling 2.0, Luma Dream Machine, Hailuo/MiniMax, Pika 2.2**), browse clickable animated sample shots, remix camera/lighting/audio chips, and copy a ready-to-paste prompt tailored to that exact model.

---

## Features
- **7 Model-Aware Formatters:** Automatically adapts syntax, audio/dialogue cues, and negative prompts for Veo 3, Sora, Runway Gen-4, Kling 2.0, Dream Machine, Hailuo, and Pika 2.2.
- **Clickable Sample Reel Gallery:** 10 curated cinematic shot presets with live animated motion previews — click any card to remix in the Studio or copy immediately for your selected model.
- **Visual Shot Builder:** Clickable filmmaker chips for Camera Movement, Lens & Framing, Lighting, Motion Pacing, Color Grade, Aspect Ratio, Audio/Dialogue, and Negative Prompt.
- **Expand Rough Idea & Prompt Linter:** Turn a 5-word idea into a film-grade single-shot prompt and catch common video-AI pitfalls (missing camera motion, on-screen text warping, unsupported audio cues).
- **Compare Across Models & Local Prompt Vault:** Preview the exact same shot formatted for all 7 models side-by-side and save favorites locally in your browser (100% static frontend — zero API keys required).

---

## Run Locally

```bash
cd JmPrompts
npm install
npm run dev
```

Open `http://localhost:5174`.

### Build & Test
```bash
npm run build
npm test
```

## Deploy Free
Because **JmPrompts** is a 100% static Vite + React app with no backend or secrets, you can deploy `dist/` directly to **Vercel**, **Netlify**, or **GitHub Pages**.
