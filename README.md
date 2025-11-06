## CapFrame Studio — CapCut Inspired Browser Editor

CapFrame Studio recreates the feel of CapCut Web inside a deploy-ready Next.js application. Import footage, stack cinematic filters, layer animated captions, and trigger one-click templates without leaving the browser. Everything runs locally — no watermarks, no paywalls.

### ✨ Highlights

- **Realtime filter stack** — brightness, contrast, saturation, hue, temperature, fade, blur, vignette
- **CapCut-style captioning** — timeline scrubbing, per-caption timing, typography, and animation controls
- **Template launcher** — one-click travel, lifestyle, and tech presets that auto-populate captions + filters
- **Tailwind-powered UI** — glassmorphism panels, timeline grid, adaptive layout for widescreen editors
- **Lucide icons & animations** — polished micro-interactions and motion that mirror CapCut’s UX

### 🚀 Getting Started

```bash
npm install
npm run dev
# open http://localhost:3000
```

### 📦 Tech Stack

- Next.js App Router (TypeScript)
- Tailwind CSS with custom keyframes
- Lucide React icon set

### 🛠️ Scripts

- `npm run dev` — start local dev server
- `npm run build` — production build
- `npm run start` — serve production output
- `npm run lint` — lint with ESLint

### 📁 Project Layout

```
src/
  app/
    page.tsx       # CapFrame Studio experience
    globals.css    # Tailwind + custom animations
```

Extend the editor with audio tracks, cloud sync, or additional CapCut-inspired features. Panels are modular and ready for expansion.
