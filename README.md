# Kawal Dhillon · Portfolio

Personal software engineering portfolio built with React, TypeScript, Vite, Framer Motion, and Lenis.

## Structure & Routes

- **`/` — Main Showcase**
  - **Hero & Technical Background** — Scroll-linked header docking into a floating navigation pill, quote, and core technical stack.
  - **Mycelium** — Graph-native, Functions-as-a-File IDE & engine paired with AMAR, showcased through automated micro-animations (atomic layout, call-following navigation + live graph, verified refactoring).
  - **PC Control** — 4-tier ESP32 remote Wake-on-LAN & real-time Linux hardware telemetry suite, showcased with live packet-flow, telemetry, and reliability micro-animations.
  - **CaliberTrack** — Production mobile-first workout tracker (React + TypeScript + FastAPI + PostgreSQL) with mobile video walkthroughs.
- **`/projects/:slug` — Engineering Case Studies**
  - `/projects/mycelium` — Interactive 3-column Mycelium IDE prototype synchronized with a live clickable call graph, plus architecture & design tradeoffs.
  - `/projects/pc-control` — Animated star-topology architecture (Railway WebSocket bridge hub connecting the React client, ESP32, and Linux systemd daemon) with a compact mobile diagram and engineering tradeoffs.
  - `/projects/calibertrack` — System architecture, engineering decisions, and live production launch card with demo credentials.
- **`/projects` — Other Projects Archive**
  - Houses **BlogPost**, **TicTacToe** (Socket.IO real-time multiplayer), and **Extra Projects**.

## Highlights

- **Scroll-Driven Header Docking** — Reusable `SectionHeader` transitions from full-viewport dark framing into a corner-docked inverted pill with curved-arc motion and `ResizeObserver`-based centering.
- **Smooth Performance** — Compressed H.264 showcase videos paired with `useSettledPlayback` / `SmartVideo` so videos pause on their first frame while scrolling or scaling and play once motion settles.
- **Route Flow & Scroll Memory** — `ScrollToTop` preserves homepage scroll position when returning from project case studies and supports hash deep-links (e.g. `/projects/calibertrack#try-live`).
- **SPA Deployment Ready** — Includes `public/_redirects` (Netlify / Cloudflare Pages) and `vercel.json` (Vercel) so client-side routes never 404 on refresh.

## Tech Stack

- **Core**: React 19, TypeScript, Vite
- **Routing & Motion**: React Router v7, Framer Motion, Lenis
- **Styling**: Custom CSS, Montserrat & Inter typography

## Local Development

```bash
npm install
npm run dev
```

## Lint & Production Build

```bash
npm run lint
npm run build
npm run preview
```
