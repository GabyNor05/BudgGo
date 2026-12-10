# BudgGo — notes for coding agents

- Stack: React 18 + TypeScript + Vite + vite-plugin-pwa, react-router v6, zustand (persisted to localStorage).
- Design source of truth: Figma file abDigYTVFUhQw7PPjyMaqO, pages "BudgGo" (section H = chosen screens) and "BudgGo · Budgie".
- Fonts: Syne for headings only; Figtree for everything else. Money uses tabular numbers. Show money as `R1 240` via `rand()`.
- Colours: use the CSS variables in `src/styles/app.css`. Veranda Blue and Cupid Pink are never used for text (contrast); use `--primary`, `--ink`, `--alert`.
- Accessibility: 48px+ touch targets, status never by colour alone (icon + words), honour reduced motion.
- Budgie: only through `<Budgie />`; change art/motion in `src/budgie/budgie.config.ts`. Keep him off screens where people do maths (hours lists, charts, timesheet).
- Budgie explains trade-offs; it never recommends financial products (FAIS).
- Never ask for bank passwords. Bank linking is a future paid feature via approved APIs only.
- Before committing: `npx tsc -b && npm run build`.
