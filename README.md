<p><img src="public/assets/resident-logo.svg" width="72" alt="the Resident logo"></p>

# the Resident — Clinical Exam Prep for Doctors

**the Resident** is a mobile-first postgraduate medical exam preparation web app built with **React, Vite, and Phosphor Icons**, designed for time-starved doctors preparing for **FCPS Part 1, MRCP Part 1, USMLE Step 2 CK, and PLAB 1**.

**Live demo:** https://resident-zeta.vercel.app

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FXiumMan%2Fresident&project-name=resident&repository-name=resident)

## Highlights

- **Real Mobile-First Shell (Zero Mockup Chrome)**: Fixed frosted-glass top header, native document scrolling, and a floating fully-rounded glassmorphic bottom navbar.
- **Separate Exam Packs**: Switch exams from the top bar (`FCPS Part 1`, `MRCP Part 1`, `USMLE Step 2 CK`, `PLAB 1`). Each exam is purchased separately (unlocked interactively in the demo) with its own independent question bank, rapid recall deck, lecture, mock simulation, mastery heatmap, study pod, and saved progress.
- **Personalized Start Screen (`Today`)**: Time-aware doctor greeting (`Good morning, Dr. Ahmed`), 3 airy KPI squircle cards, a vibrant focal continue card with quick-session pills, and a compact Rapid Recall flip card.
- **Active Clinical Q-Bank (`Practice`)**: Two-step answer selection, swipe-left/button strike-through, tap-to-highlight stems, expandable ECG/CXR viewer with zoom/rotate/findings overlay, searchable `SI ↔ Conventional` Reference Labs sheet, and progressive remediation.
- **Synced Micro-Lectures (`Learn`)**: Video/audio-only commute player, chapter pills, High-Yield Buzzwords toggle, inline glossary terms, and recall checks.
- **Mock Forensics (`Mocks`)**: Behavioral forensics (answer-changing & pacing analytics) and a strict timed simulation mode.
- **Mastery & Study Pods (`Mastery`)**: Interactive Discipline × Organ System heatmap, Confidence vs. Accuracy matrix, and cohort pod challenge.
- **3 Reading Themes**: **Daylight**, **Warm Paper**, and **Night Call**.

## Run Locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Pushes to `main` auto-deploy via Vercel's GitHub integration (`vercel.json` is configured for Vite with output directory `dist`).
