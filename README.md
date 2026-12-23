<p><img src="public/assets/resident-logo.svg" width="72" alt="the Resident logo"></p>

# the Resident — Clinical Exam Prep for Doctors

**the Resident** is a mobile-first postgraduate medical exam preparation prototype designed for time-starved doctors preparing for **FCPS Part 1/2, MRCP, USMLE, and PLAB**.

**Live demo:** https://resident-zeta.vercel.app

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FXiumMan%2Fresident&project-name=resident&repository-name=resident)

## Mobile-First UX Highlights

- **Ward / On-Call Micro-Sessions (`Today`)**: Instant `5 / 15 / 30 min` triage launcher, offline hospital-ward pack indicator, interactive **Rapid Recall** flashcards (populated live from saved exam pearls), and **"Confident + Wrong"** blind-spot surfacing.
- **Anti-Mis-Tap Clinical Q-Bank (`Practice`)**:
  - Two-step answer lock (`Tap to select → Submit Answer`) with `48px+` thumb-safe targets and swipe-left / button **strike-through** (`~~distractor~~`).
  - Tap-to-highlight clinical clues right inside the patient vignette.
  - **Clinical ECG & CXR Viewer** with `1x / 2x / 3x` zoom, in-viewer landscape rotate, and toggleable **Findings Overlay**.
  - **Layered Progressive Remediation**: 1-sentence Educational Objective → *Your Choice vs. Correct Choice* Contrast Card → Peer Trap percentages → 1-tap Slide-Over Smart Note & video timestamp drawer → Grounded distractor Q&A chips → Unlocked peer clinical thread.
  - Sticky **`Peek Stem`** split drawer & searchable **Reference Lab Values** bottom sheet with **`SI ↔ Conventional`** unit switching.
- **Synced Micro-Chapter Video & Smart Notes (`Learn`)**: Pinned `16:9` lecture player with chapter jumps, `1x–2x` speed, silence trimming, **Audio-Only Commute Mode**, **High-Yield Buzzword** spotlight toggle, inline term definition sheets, and recall checks.
- **Realistic Mock Forensics (`Mocks`)**: Dual skin switching between **Results & Forensics** (answer-changing & pacing analytics) and a sterile **Strict Exam Simulation** using wall-clock timer drift protection (`targetEndTime - Date.now()`).
- **Actionable Mastery & Study Pods (`Mastery`)**: Interactive **Discipline × Organ System** heatmap, Confidence vs. Accuracy blind-spot quadrant, and private **FCPS Med Pod** accountability card.
- **3 Eye-Care Reading Themes**: **Daylight Clinical**, **Warm Paper**, and OLED-safe **Night Call** (deep slate `#0B1120`, never pure black).

## Run Locally

No external packages required (Node.js 18+).

```bash
npm run build
npm start
```

Open `http://localhost:8080`.

## Deploy to Vercel

1. **One-click GitHub import**: Click the **Deploy with Vercel** button above. `vercel.json` is pre-configured to serve `public/` directly on Vercel's Edge Network.
2. **Direct API deploy**: Set `VERCEL_TOKEN` and run:

```bash
npm run deploy:vercel
```
