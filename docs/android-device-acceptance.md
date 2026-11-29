# Android device acceptance: first plan with TalkBack

**Status: ready for a device tester; no physical-device result recorded.**

Test the [pinned staging preview](https://project-k90mw-anwc4j2mb-minato420ashish-1637s-projects.vercel.app) for `40ee883`. [QA run 215](https://github.com/Namikaze420-ab/Cosmic-App/actions/runs/46257951321) passed 68 Chromium and 50 Firefox/WebKit checks; two Chromium-only offline cases were skipped in the latter suite. Those checks do not measure TalkBack speech or accessibility focus on Android.

## First walkthrough

Use Chrome on an Android phone, portrait, with TalkBack enabled. Use the **demo** and a fictional plan. If Vercel asks for access, use your existing authorized account; do not create a public link. Do not submit a real birth profile, journal text or personal calendar data.

| Step | Action | What to listen or look for |
| --- | --- | --- |
| 1. Enter | Choose **Continue in demo**, then **Plan**. | Both controls have understandable spoken names. You can tell that Plan is the active destination. |
| 2. Select | Find tomorrow in the month grid (advance the month if needed). Activate the date. | TalkBack identifies the full date and its plan count. The chosen date is distinguishable from the others, and all seven weekday columns are visible without sideways scrolling. |
| 3. Cancel | Use **Add** in the selected-day panel, then **Cancel**. | The form has a name; the title field is reachable. Swipe navigation does not wander behind the open form. After Cancel you can continue from the selected day. |
| 4. Save | Reopen **Add**, enter “Device check”, select High priority, and choose **Add to planner**. | The selected priority is distinguishable by speech. The form closes and the new plan appears on the intended day once, not today by mistake. |
| 5. Return | Reload the same tab, re-enter the demo if prompted, and revisit that date. | The plan is still there. Quick actions can open Journal without a keyboard; navigating back to Plan is possible. Delete only the test plan if desired. |

Word order varies by TalkBack version. Judge whether the meaning and next action are clear, not whether speech matches an exact sentence. If blocked, stop at that step. Record the step number, expected action, actual speech or focus destination, and Android/Chrome/TalkBack versions if handy. If all five work, record a pass for that device and build. Do not include account details or private recordings.

## Separate gate: closed-app reminders

**Not run; sending remains disabled.** A foreground reminder, a demo notification, and a passing fail-closed dispatcher test are not evidence of background delivery. Before attempting delivery, confirm explicit approval for staging-only sending, an isolated test recipient and test device, and staging configuration. Do not change production or enable a general scheduler for this walkthrough.
