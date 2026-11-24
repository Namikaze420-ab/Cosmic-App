# Settings usability follow-up — 25 November 2026

Baseline: `586a6c313ca91ebc96e661410631413cf38f4032`, staging only.

## Findings and changes

- Source inspection found three obsolete roadmap switches that only toggled a CSS class. They did not save preferences or activate a feature. Removed them; the existing real reminder, calendar, push and privacy sections remain.
- The demo account card claimed its database was connected. It now correctly identifies browser-only storage, without implying cloud backup.
- Appearance, palette, guidance and guide-reset controls were replaced during rendering, losing keyboard position. Profile rendering now restores the originating control when appropriate, without taking focus from another screen or control.
- Guidance controls now expose an in-progress save and prevent overlapping preference writes. Failed requests keep the previous selection, re-enable the controls and allow retry. A browser-storage failure no longer reports success.
- Mobile appearance, accent and task-action buttons now have at least 44-pixel touch targets. Long account identifiers can wrap.

## Verification

Five new browser regressions in `tests/settings-review.spec.js` cover capability honesty, focus retention, failed/deferred saves, refused browser-storage writes and six light/dark/accent combinations at 320 CSS pixels. The same tests are included in the Firefox/WebKit release matrix. Existing signed-in preference tests continue to verify real Supabase persistence and reloads using disposable CI accounts.

Local Next build, static/offline manifest verification and calculation/runtime parity are required before publishing. Local browser execution is unavailable in this workspace (browser download denied; installed Chromium cannot create its required socket). Use commit-specific staging CI for browser acceptance, not the attempted local run.

Protected Vercel visual review also needs approved access. No preview sharing, protection settings, database schema, RLS, billing or analytics configuration was changed. Physical-device, screen-reader and closed-app notification checks remain outstanding. This follow-up does not claim to repeat the earlier 63-state visual audit.

Production remains locked: no merge to `main`, production promotion, live Stripe or PostHog without explicit owner approval.
