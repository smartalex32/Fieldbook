# Frontend acceptance criteria: platform UX

Use these criteria for implementation and Claude's visual review. Each item should be verifiable in a browser test (Playwright, `browser/`) or a reviewed screenshot. "Both themes" means `html[data-theme=light]` and `[data-theme=dark]`. "Phone" means 390×844, "tablet" means 820×1180 and "desktop" means 1440×900.

## A. Preservation

- [ ] Every existing route listed in `docs/platform-design/spec.md` §2 under Catalog resolves and renders as it did at `b6a689c`, apart from the documented changes. This includes the catalog, domains, overview, lessons, assessments, reference, sources and legacy Radar routes.
- [ ] Existing browser tests pass without editing their expectations, except the card-footer test, whose expectations change because of §5.2.
- [ ] Guests can browse the catalog, complete lessons and submit assessments without signing in whenever guest access is enabled. No new prompt interrupts lesson flow.
- [ ] Catalog, lesson and lab rendering never waits on an API request. With the API offline, these pages render fully.
- [ ] Persisted storage keys and lesson IDs are unchanged for guests.

## B. Navigation and account control

- [ ] The domain sidebar shows Catalog, My learning and Learning paths above Domains. The current item has `aria-current="page"`.
- [ ] Guests see a "Sign in" pill in the workspace bar, except on `#sign-in`. Signed-in users see an initials button with `aria-haspopup="menu"` and `aria-expanded`.
- [ ] The account menu opens with click, Enter, Space or ArrowDown. Arrow keys move between items, Escape closes the menu and returns focus to the button, and clicking outside closes it.
- [ ] Administrator entries appear only for administrators. A non-administrator opening any `#admin/*` route sees the access-denied state, and the API returns 403. Hiding the entries is not the security boundary.
- [ ] The sync badge appears only for the syncing, offline and error states. Its icon differs for each state, and the button's accessible name includes the problem.

## C. Authentication and import

- [ ] The sign-in page lists exactly the configured providers, in configured order, and shows no password field.
- [ ] A selected provider shows a busy state, and the other providers are disabled until the redirect happens.
- [ ] Sign-in errors are generic and never disclose whether an account exists. The page keeps the `return` destination, which must be a validated hash.
- [ ] With guest access disabled, every route redirects to the sign-in gate, and no guest link or sidebar is shown.
- [ ] After sign-in with non-empty guest records, the import dialog opens once. It shows counts from a dry run, applies a merge that never removes account data, and its default checkbox clears the guest copy.
- [ ] Choosing "Not now" leaves the guest data intact, shows the My learning banner and the Account "Review import…" row, and does not open the dialog automatically again.
- [ ] Importing a progress file from another origin reaches the same review step. An invalid file shows an error in the dialog and saves nothing.
- [ ] Signing out with pending changes shows the unsynced dialog. Signing out otherwise is immediate and removes the account cache from the browser.
- [ ] Two accounts used one after the other in the same browser context never show each other's records. A browser test covers this.

## D. Progress display

- [ ] Course cards show three distinct footers. Not started shows "N lessons" with no bar. In progress shows the bar with "n / N" and "Continue". Completed shows the chip with a check icon and the word "Completed", plus "Review".
- [ ] The course overview panel shows Practice results and In learning paths only when they apply. Practice results use raw counts only.
- [ ] Assessment results never appear as percentages, grades, badges or certificates anywhere. Practice history labels results as self-checked.
- [ ] Course reset asks for confirmation and states its scope: account-wide or this browser. After a reset, the card, overview, My learning and every path containing the course update without a reload.

## E. My learning

- [ ] The page renders in this order: resume hero, four totals, In progress, Practice history, Completed, then the rail with saved paths, suggestions and recently opened items.
- [ ] The page contains no rankings, streaks, comparisons or time-on-site metrics.
- [ ] A new account shows the empty state with both actions. Guests see local data and the "Saved in this browser only" banner.
- [ ] Practice attempts from an earlier assessment revision remain listed, labelled "earlier version".

## F. Learning paths

- [ ] `#paths` lists published paths only. Recommended cards show 1–2 plain-language reasons. Search matches path names and course titles.
- [ ] A path card is fully clickable. Save is independently focusable and is a toggle with `aria-pressed`.
- [ ] `#path/<slug>` shows the ordered steps. Every course link works regardless of progress, and no step is locked or hidden.
- [ ] Path progress equals the number of its available courses that are completed. Completing a course updates every path that contains it, both in the list and in the detail view.
- [ ] "Next recommended" follows the rule in the spec (§5.9), and the primary CTA targets that course.
- [ ] Unknown course IDs are omitted for learners. An archived path URL shows the archived banner and no Save button. An unknown slug shows the not-found state.
- [ ] A guest pressing Save sees the sign-in popover, and no local save occurs.

## G. Suggestions

- [ ] Only signed-in users can submit suggestions. The form enforces 2–12 courses and accepts no duplicates (the picker shows "Added"). Errors are inline with `aria-invalid` and `aria-describedby`, and an error summary receives focus.
- [ ] Learners see only the Received, Used for a path and Closed statuses.
- [ ] An administrator can convert a suggestion to a pre-filled draft or dismiss it (with Undo). There are no other actions.

## H. Administrator editor

- [ ] An administrator can create, save as draft, preview, publish, edit, duplicate, archive and restore a path, and import or export it as JSON, entirely in the UI.
- [ ] A newly published path appears in `#paths` for a learner session without a redeploy or reload beyond normal navigation.
- [ ] Reordering works by pointer drag, by Move up/down buttons (disabled at the ends) and by keyboard pick-up on the handle (Space, arrows, Space or Escape), with live-region announcements. Focus stays on the moved item.
- [ ] Below 800px the drag handle is hidden, and the buttons alone can reorder the list.
- [ ] The picker filters by text and domain. Added courses show a disabled "Added" button. Duplicates rejected by the server surface inline.
- [ ] Unavailable IDs render as invalid rows with a Remove action, and the list page banner reports them. Publishing is blocked until they are removed.
- [ ] A stale save shows the conflict banner with "Load latest version" and "Save mine as a copy". No action overwrites another administrator's save.
- [ ] Leaving the editor with unsaved changes prompts the user.
- [ ] Preview renders the learner page with the preview banner. Learners cannot reach a draft through any URL.
- [ ] Imported paths always arrive as drafts. Exports contain no user data.
- [ ] No administration screen shows learner names, counts, completion rates or analytics.

## I. Responsive

- [ ] At phone, tablet and desktop sizes, in both themes, every new screen has no horizontal page scroll. Any table either stacks (`.stack`) or is the only element that scrolls.
- [ ] At ≤800px all new interactive targets are at least 44×44px. Text inputs use a 16px font so iOS does not zoom.
- [ ] At ≤800px dialogs become bottom sheets with full-width stacked actions, and toasts span the width above the safe area.
- [ ] The page rail and the editor picker move below the main column at ≤1100px. On the suggestion form the picker follows the course list directly.
- [ ] The sidebar drawer behaviour from the current app, including its focus trap and Escape, applies unchanged to the new navigation items and the admin sidebar.

## J. Accessibility (WCAG 2.2 AA)

- [ ] Every new page has one h1, sections with labelled h2s, and the existing skip link. Route changes move focus to `#main-content`, as they do today. The sign-in page focuses its h1.
- [ ] State is never conveyed by colour alone. Status chips, step markers, the sync badge and invalid rows each pair a distinct icon or shape with text.
- [ ] Text contrast is at least 4.5:1 and non-text UI contrast is at least 3:1 in both themes, including the danger tokens, chips and focus rings.
- [ ] All controls are native elements, or follow APG patterns: menu button, modal dialog and alertdialog, toggle button, tabs as links with `aria-current`, and the live-region reorder.
- [ ] Dialogs trap focus, label themselves (`aria-labelledby` and `aria-describedby`) and return focus to their opener. Destructive confirmations use `alertdialog`.
- [ ] Decorative graphics (the path strip, avatar initials, provider marks and icons) are `aria-hidden`, and the same information is available as text.
- [ ] Skeleton containers carry `aria-busy`. Status messages (save state, result counts, sync) use `role=status`, and blocking errors use `role=alert`.
- [ ] `prefers-reduced-motion` stops the spinner and shimmer animations and the drawer transition.
- [ ] Content reflows at 320 CSS px and at 200% zoom without loss of function.
- [ ] Keyboard-only completion of critical scenario steps 1–14 succeeds in a Playwright test.

## K. Visual fidelity

- [ ] The implementation uses existing tokens and the three new danger tokens. Component code contains no raw hex values.
- [ ] Typography follows spec §4: Manrope for UI, Plex Mono for metadata and numbers, and the existing heading scale.
- [ ] Screenshots of every screen in `docs/platform-design/screenshots/`, in both themes at phone and desktop sizes, match the mockups in layout, hierarchy and states. Any deviations are listed with reasons for the design review.
