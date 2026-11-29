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

Candidate `25992d6` passed the local build, offline manifest check and all 15 parity tests. Its Vercel preview is READY. [CI run 209](https://github.com/Namikaze420-ab/Cosmic-App/actions/runs/45479262604) stopped at disposable-account creation with HTTP 500, before browser tests ran. Supabase reported `ACTIVE_HEALTHY`, but two read-only database queries timed out; a detailed log query was also unavailable. No backend configuration was changed and the underlying service failure is not yet resolved.

The workflow now runs independent demo/UI checks after a test-account outage, while retaining the failed account-creation step and failed overall release gate. Firefox/WebKit checks also run independently. This is not signed-in acceptance: missing disposable credentials remain explicit test skips, and the full staging gate must pass before release review.

Protected Vercel visual review also needs approved access. No preview sharing, protection settings, database schema, RLS, billing or analytics configuration was changed. Physical-device, screen-reader and closed-app notification checks remain outstanding. This follow-up does not claim to repeat the earlier 63-state visual audit.

Production remains locked: no merge to `main`, production promotion, live Stripe or PostHog without explicit owner approval.

## 29 November follow-up

[CI run 210](https://github.com/Namikaze420-ab/Cosmic-App/actions/runs/46250213386) exercised the independent Chromium suite despite the ongoing test-account failure: 53 passed, four signed-in tests skipped and two failed. Firefox/WebKit passed 44 checks, skipped the two Chromium-only offline cases and reproduced the mobile-target failure in both engines. The settings focus, failed-write and deliberate-retry cases passed. The failures exposed an older `!important` rule overriding the intended 44px mobile target and a test assuming tomorrow always belongs to the current Monday–Sunday week.

The conflicting theme/task height rules are corrected. Week-view coverage now uses fixed midweek and Sunday fixtures and navigates to the following week when appropriate. A demo-only visual review captures the main screens at 1280, 390 and 320 CSS pixels in light and dark themes; it blocks external requests, uses no signed-in state and retains only PNG screenshots in a seven-day CI artifact. Screenshot capture and automated bounds checks are evidence for review, not a claim of manual or physical-device acceptance. Consult the subsequent commit-specific run for the fixes' results.

The mobile walkthrough also found a legacy rule hiding the quick-actions button. The visible header control is restored with a 44px target; a regression opens Journal through its search and dismisses an empty result with the close button. The subsequent QA attempt successfully provisioned its disposable accounts without any backend configuration change; full acceptance still depends on that commit's tests and cleanup, not provisioning alone.

The retained screenshots exposed a second legacy layout constraint: the month grid remained 650px wide on phones, hiding the later weekdays inside a horizontally scrollable card. The calendar now fits all seven columns, keeps its month navigation together and avoids stretching the desktop month card to the full selected-day timeline height. The selected-day panel also gets sufficient desktop width, while tablets retain the stacked layout. The regression checks internal calendar and action bounds plus Sunday selection at 320, 390, 768, 1024 and 1280px; page-level overflow alone did not catch the issue.

Intermediate commit `eeea577` passed all 67 Chromium checks, including all four disposable-account flows, and its cleanup step succeeded ([run 212](https://github.com/Namikaze420-ab/Cosmic-App/actions/runs/46251218412)). It also generated all 84 demo screen captures. The calendar correction follows that checkpoint and requires its own commit-specific Chromium and Firefox/WebKit results.
