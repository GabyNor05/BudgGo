# BudgGo

Budget around every shift, every income and every "should I buy this?" moment.
A South African budgeting app for people whose income doesn't arrive as one neat salary.

**Status:** PWA preview (v0.1). All data stays on the device.

## What's in v0.1

| Area | What works |
| --- | --- |
| Onboarding | Name → income sources (hourly / salary / other, each with its own rate) → main bills |
| Home | Safe to spend this week, earned vs still expected, coming up, top goal, quick add spending |
| Hours | Log shifts by date (start, end, break), weekly view, filter by job, edit/delete |
| Timesheet export | Pick period, jobs, times, earnings, signature lines, logo, template → print / Save as PDF, or CSV |
| Before you Go ★ | Price → cost in hours per job, effect on bills, goal and safe-to-spend. Swipe or tap: save / sleep on it / go |
| Plan | Goals with the goal trail, set-aside pots (monthly amount + on-track), manual debt tracker with payoff dates |
| Insights | Earned vs spent (6 weeks), income by source, Learn cards |
| Settings | Edit income sources and bills, Budgie's reminder tone, backup / restore (JSON), delete all data |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run icons      # regenerate app icons from src/budgie/art/primary.svg
```

Install on a phone: open the deployed site in Chrome → menu → **Add to Home screen**.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes on every push to `main`.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
The app is then at `https://<user>.github.io/<repo>/`.

## Budgie

Everything about Budgie lives in `src/budgie/`:

- `art/*.svg` — poses exported from Figma (Personal Projects → "BudgGo · Budgie" → section J). Replace a file to update a pose everywhere.
- `budgie.config.ts` — which art each pose uses, its default motion, and motion timings.
- `budgie.css` — one `@keyframes` block per motion (idle, wave, hop, breathe, wobble, walk, peek).
- Usage: `<Budgie pose="celebrate" />`, `<Budgie pose="hello" motion="none" size={64} blob />`.

## Project structure

```
src/
  budgie/       Budgie component, config, motion CSS, SVG art
  components/   UI primitives (ui.tsx), income/bill editors, goal trail
  lib/          store (zustand + localStorage), calculations, dates, money, CSV, learn content
  screens/      one file per screen
  styles/       app.css (tokens match Figma "BudgGo Colours"), print.css (timesheet templates)
```

See `docs/ROADMAP.md` for what comes next (Play Store, paid tier, bank linking).
