# BudgGo roadmap (engineering)

The living product plan is the "BudgGo plan and progress" doc in the Claude project.
This file covers the technical path.

## 1. PWA (now)
- [x] Core screens, offline, installable, data on device
- [x] Timesheet print/PDF (4 templates) + CSV
- [ ] Swap in final Budgie illustrations + motion variations (from the illustrations chat)
- [ ] CSV **statement import** (bank CSV → spending), the free alternative to bank linking
- [ ] "Sleep on it" reminders (Notifications API; needs permission UX)
- [ ] Run the user survey; adjust features from the results

## 2. Google Play (same codebase)
Recommended: **Trusted Web Activity** via [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap)
- Needs: hosted PWA on your own domain, `/.well-known/assetlinks.json`, Play Console **organisation** account (finance apps), Financial features declaration.
- Icons ready: `public/icons/maskable-512.png`, `store-1024.png`.
- Alternative: **Capacitor** if we need native plugins (secure storage, background notifications, bank SDKs).

## 3. Accounts + sync (before paid features)
- Move `persist` storage in `src/lib/store.ts` to a backend (screens don't change).
- POPIA: Information Officer registered, privacy policy, consent screens, data export/delete (already in Settings).

## 4. Paid tier
- Bank linking (direct bank APIs or a licensed aggregator; **never** screen scraping)
- Unlimited Budgie chats, custom timesheet logo / no footer, partner sharing
- Free tier stays fully usable: Before you Go, hours, export, signature lines, debt tracker are never paywalled.

## Security & testing
Handled in the dedicated security chat. Before bank data: encryption, audit logs, breach plan, pen test.
