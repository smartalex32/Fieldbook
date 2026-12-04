# Fieldbook platform UX/UI specification

Status: Reviewed and accepted for implementation. See the design README for API dispositions. Owner: Claude (design). Implementation: Codex.
Visual reference: [mockups/](mockups/index.html) and [screenshots/](screenshots/). Acceptance checks: [acceptance-criteria.md](acceptance-criteria.md).

---

## 1. Existing design system assessment

The baseline was captured at `b6a689c` in [baseline/](baseline/). The reference captures cover the catalog and lesson pages at 1440 and 390 widths, in light and dark themes.

### What to preserve

| Area | Current implementation | Keep |
| --- | --- | --- |
| Identity | Manrope Variable for UI and prose; IBM Plex Mono for eyebrows, counts and metadata (uppercase, 0.08em tracking, 10.5–11.5px); the orange book mark; a drafting-grid hero | Use the same pairing everywhere. Set numbers in mono with `tabular-nums`. |
| Light theme | Warm paper canvas `#f5f4ef`, white surfaces, cobalt accent `#244cbe`, teal for "done" (`--green`), amber for `--warm` | Use the tokens only. Never hard-code a hex value in components. |
| Dark theme | Slate surfaces, signal-orange accent `#ffab76`, teal `#34d5bf` | The accent changes hue between themes. Never describe state as "blue" or "orange" in copy. |
| Shell | A 296px sticky sidebar (252px at ≤920px; a drawer dialog at ≤800px) and a workspace bar at the top right with the theme switch and a disabled account button | Extend the shell; do not replace it. The account button slot is where the new account control goes. |
| Surfaces | Cards and panels with a 1px `--line` border, 10px radius, `--shadow-xs`, and hover changing the border to `--accent-border` | Use the same recipe for path cards, step cards and panels. |
| Section headings | A 19px/780 h2 followed by a hairline rule (`.content-section > h2::after`) | Use it for every new page section. `.section-header` adds a right-aligned link. |
| Progress | Native `<progress>`, 6px tall, accent fill, with a mono "n / N" counter (`CourseProgress`) | Reuse it for course progress and for path progress, where the unit is courses. |
| Completion marker | `.lesson-marker`: an outline dot, or a check in a teal soft circle | Status chips follow the same meaning: teal plus a check means complete. |
| Interaction | `:focus-visible` shows a 2px accent outline. Targets are at least 44px at ≤800px. The drawer has a focus trap and Escape. `prefers-reduced-motion` is honoured. | Every new control meets the same rules. |

### Gaps the platform work fills

- There are no form controls beyond search and the lab inputs. **Add** text input, textarea, choice (radio/checkbox card) and field hint/error. `textarea` is missing from the font-inherit reset.
- There are no dialogs, popovers, toasts or banners. **Add** them, using `--shadow-drawer`, `--backdrop` and a z-index scale.
- There is no error or danger colour. **Add** `--danger`, `--danger-soft` and `--danger-border`.
- There are no status chips. **Add** `.status[data-state]`, which pairs an icon with a word.
- There are no tables. **Add** `.data-table`, which stacks into cards at ≤800px.
- On every not-started course card, the grey "0 / N" bar adds noise. **Change** it as described in §5.2.

### Tokens to add (`foundation.css`)

```css
/* light */
--danger: #b42318;  --danger-soft: #fdecea;  --danger-border: #efb0a8;
/* dark */
--danger: #ff8f80;  --danger-soft: #2c1715;  --danger-border: #6b2f29;
/* both: layering above existing 3 (tabs), 4 (bar), 8–9 (drawer), 20 (skip link) */
--z-popover: 12;  --z-dialog: 30;  --z-toast: 40;
/* optional, for new code only — do not mass-refactor existing radii */
--radius-sm: 6px;  --radius: 8px;  --radius-lg: 10px;
```

Contrast: `--danger` on `--surface` is about 6.4:1 in light and about 8:1 in dark. `--danger` on `--danger-soft` is at least 5.5:1. All text tokens in use (`--text`, `--muted`, `--quiet`, `--accent`, `--green`, `--warm`) already reach 4.5:1 on their surfaces.

---

## 2. Information architecture and navigation

```
Fieldbook
├─ Catalog            #courses (default)  ← primary landing, unchanged
│   ├─ Domain         #domain/<id>
│   └─ Course         #course/<id>/overview | /<lesson> | /assessment/<id> | /reference | /sources
├─ My learning        #learning
│   └─ Practice history  #learning/assessments
├─ Learning paths     #paths
│   ├─ Path           #path/<slug>         (shareable, stable)
│   └─ Suggest a path #paths/suggest       (signed in)
├─ Account            #account             (from account menu)
├─ Sign in            #sign-in[?return=<hash>]
└─ Administration     (admins only; entered from the account menu)
    ├─ Paths          #admin/paths[?status=draft|archived]
    ├─ New / edit     #admin/paths/new · #admin/paths/<id>
    ├─ Preview        #admin/paths/<id>/preview
    └─ Suggestions    #admin/suggestions[/<id>]
```

### Primary navigation (sidebar, domain mode)

The navigation is a list `ul.primary-nav` placed below the brand and above the "Domains" label. It has three items:

| Item | Icon (lucide) | Goes to |
| --- | --- | --- |
| Catalog | `LayoutGrid` | `#courses` |
| My learning | `BookMarked` | `#learning` |
| Learning paths | `Route` | `#paths` |

- The current item gets `aria-current="page"` and the same accent-soft treatment as `.domain-link[aria-current]`.
- **Course mode:** the course sidebar (`CourseSidebar`) does not change. Learners return through the existing "← Domain" back link or the brand.
- **Admin mode:** a third sidebar variant contains "← Back to catalog", the label "Administration", and the items Learning paths, Suggestions (with a count) and Import & export. Its footer note reads "Individual learners' records are not available here".
- **Guests:** a `sidebar-footer` note reads "Your progress is saved in this browser only. **Sign in** to keep it across devices." It is hidden when guest access is the only mode, meaning no providers are configured.
- **Phone:** the same sidebar appears inside the existing drawer. No new navigation surface is added.

### Workspace bar

The order is unchanged: menu toggle (phone) … theme switch, then the account control.

- **Guest:** `a.sign-in-button` is a pill with the `UserRound` icon and "Sign in", linking to `#sign-in?return=<current hash>`. Hide it on `#sign-in` itself.
- **Signed in:** `button.account-button[aria-haspopup=menu]` with initials in `.account-avatar`. Its accessible name is "Account: <name>", followed by ", <sync problem>" when a problem exists. `.sync-badge` sits at the bottom right and shows only for syncing, offline or error.
- **Account menu** (`.menu-popover`, menu-button pattern) contains:
  - a header with the provider label (mono), name and email;
  - a `.sync-line` status (`role=status`) with a Retry button on error;
  - the items My learning, Saved paths, Account & preferences;
  - for administrators, a separator followed by Manage learning paths and Path suggestions (with a count);
  - a separator followed by Sign out.

  Interaction: Enter, Space or ArrowDown opens the menu and focuses the first item. Up and Down arrows cycle through items. Escape closes the menu and returns focus to the button. Clicking outside closes it. At ≤800px the menu is `position: fixed` below the bar, inset 14px.

---

## 3. Key flows

### 3.1 Guest → sign in → import (critical scenario steps 1–3)

1. A guest completes lessons. Progress goes to browser storage exactly as it does today.
2. The guest selects Sign in, either from the toolbar pill, the sidebar note, Save on a path, or "Suggest a path". They land on `#sign-in?return=<hash>`.
3. They choose a provider. The button shows `aria-busy` with the label "Opening Google…" and the other buttons are disabled. The browser redirects to the identity provider and back.
4. After the callback, the app returns to the validated `return` hash, or `#courses` if there is none. If this browser holds non-empty guest records that are not yet imported or dismissed for this account, the **import dialog** opens.
5. **Import progress** runs the merge. The dialog shows "Importing…", then closes, and a toast reports the counts actually added. If "Remove the guest copy" is checked (the default), the local guest namespace is cleared.
6. **Not now** closes the dialog. The guest copy remains. My learning then shows an import banner, and Account → Your learning data shows "Review import…". The dialog does not open again automatically for this account on this browser.
7. **Error:** the dialog stays open and shows an error banner with Retry. Nothing is partially applied.

### 3.2 Second device (scenario steps 4–5)

The learner signs in, and progress hydrates from the account. Course cards, the overview, My learning and paths render first from local cache when it is available. A skeleton appears only for account-only data that is missing, after 300ms.

### 3.3 Sync lifecycle

| State | Badge | Menu line | Page treatment |
| --- | --- | --- | --- |
| synced | none | `CircleCheck` "Progress saved to your account" | none |
| syncing (>1s) | `RefreshCw`, which spins unless reduced motion is set | "Saving progress…" | none |
| offline | `CloudOff`, warm | "Offline. Changes are kept on this device and will sync." | none; lesson completion still works |
| error (after retries) | `TriangleAlert`, danger | "Couldn't save to your account." + Retry | none unless it persists, then the error banner on My learning |
| session expired | `TriangleAlert` | n/a | warning banner "Your session ended… Sign in" with return |
| reset elsewhere | n/a | n/a | info banner on that course's overview: "Progress for X was reset on another device. Lessons completed here before the reset weren't restored." |

### 3.4 Sign out

If there are no pending changes, sign out immediately. Show the toast "Signed out. Your progress is saved to your account." The account cache is removed from this browser, and the UI then shows this browser's guest record, if any.

If changes are pending, show an `alertdialog` titled "N changes haven't synced yet" with the actions **Sync and sign out** (primary) and **Sign out anyway** (danger).

### 3.5 Administrator creates and publishes a path (scenario steps 6–9, 13)

1. Account menu → Manage learning paths → **New path**.
2. Enter a name. The slug is generated automatically until the administrator edits the slug field.
3. Search or filter the picker and select **Add**. The course is appended and the button becomes a disabled "Added ✓".
4. Reorder by dragging the handle, with the Move up/down buttons, or by keyboard pick-up on the handle.
5. **Save draft.** The save state reads "Saved 10:41", or "Unsaved changes" while edits are pending.
6. **Preview** opens `#admin/paths/<id>/preview`. This is the learner page with a warm preview banner, populated with the administrator's own progress.
7. **Publish…** opens a confirmation dialog with a checklist. After confirming, the toast reads "Path published. It's live in Learning paths." and the status chip becomes Published.
8. **Editing a published path:** the primary button reads "Publish changes…". "Unpublish to draft" is under More actions.

### 3.6 Learner suggests a path

`#paths/suggest` → fill in the form → **Send suggestion** → a success banner, with the suggestion listed under "Your suggestions" as Received. An administrator then selects **Create draft from this** (the editor opens pre-filled and the suggestion becomes Converted) or **Dismiss** (a toast with Undo).

---

## 4. Shared layout, typography and spacing

| Element | Spec |
| --- | --- |
| Page container | Existing `.main`: max 1120px, padding `24px clamp(22px, 4.2vw, 60px)`. Account and admin pages use it unchanged. |
| Page heading | Existing `.page-heading`: h1 `clamp(28px, 3.8vw, 44px)` / 800 / −0.036em, lead paragraph 15–17px `--muted`, max 68ch |
| Breadcrumb | Existing `.lesson-breadcrumb` (mono uppercase) on every second-level page |
| Section | `.content-section` with 38px top margin, h2 19px/780 and a hairline rule; `.section-header` adds a right-aligned `.section-link` (13px/750, accent, arrow icon) |
| Page + rail | `.page-layout` with columns `1fr 288px`, a 40px gap and a sticky rail. It collapses to one column at ≤1100px, where the rail becomes an auto-fit grid of panels. |
| Panel | `.surface-panel`: 18px padding, 10px radius, `--surface`, 12px internal gap; title in `.panel-title` (mono 10.5px uppercase `--quiet`) |
| Body text | 14–15px, line-height 1.55–1.6, `--muted` for supporting copy |
| Metadata | Mono 11–12.5px, `--quiet`, tabular numerals |
| Spacing rhythm | 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28 and 40px. These are the values already in use, so do not introduce new ones. |
| Icons | `lucide-react`: 14–16px inline, 18–20px in toasts, 28px in empty states, always `aria-hidden` |

---

## 5. Screen specifications

Each screen lists its layout (mockup), component hierarchy, information hierarchy, interactions, responsive behaviour, theme treatment and accessibility. Selectors refer to [platform.css](mockups/platform.css).

### 5.1 Catalog home: `catalog.html`

**Hierarchy:**

```
Home
├─ HomeHero (unchanged)
├─ ContinueLearning section
│   ├─ section-header: h2 + "All in My learning" link
│   └─ resume-list (≤3)
├─ Domains section (unchanged)
└─ PathsTeaser section
    ├─ section-header: h2 + "Browse all N paths" link
    ├─ intro paragraph
    └─ path-grid (≤2 PathCard)
```

**Information order:** hero → resume → domains → paths. The paths teaser comes **after** Domains.

**Behaviour:**

- Hide the paths teaser when there are no published paths.
- Show "Continue learning" only when at least one course has been started. Rows are sorted by most recent activity.

**Responsive:** this is the existing behaviour. The resume row stacks its progress bar below the text at ≤800px.

### 5.2 Course card progress: `domain.html`

There are three card footer states:

| State | Rule | Footer left | CTA |
| --- | --- | --- | --- |
| Not started | 0 completed and no resume location | `.course-card-status` "N lessons" (mono) | "View course →" |
| In progress | ≥1 completed or a resume location, and not all completed | existing `CourseProgress` compact bar | "Continue →" |
| Completed | all lessons completed | `.status[data-state=complete]` with `CircleCheck` and "Completed" | "Review →" |

Accessibility: the chip's text is the accessible information, and the card keeps `aria-labelledby` on its title. Do not add assessment results or path badges to cards.

The sidebar course list (`.course-link`) keeps its compact progress bar unchanged, because it is only visible inside the active domain.

### 5.3 Course overview: `course-overview.html`

Changes to the existing `aside.overview-panel`, in order:

1. `CourseProgress`, unchanged.
2. Primary CTA, unchanged.
3. Up next, unchanged. When all lessons are done, add "Completed on <date>" for signed-in users.
4. **New** `.panel-block` "Practice results". Shown only when the course has assessments. Copy: "*a* of *b* assessments attempted · latest **x / y** on *title*", followed by the link "Attempt history →", which goes to `#learning/assessments?course=<id>`. If nothing has been attempted, show "No practice attempts yet".
5. **New** `.panel-block` "In learning paths". Shown only when published paths contain the course, with at most 3 entries and a "+N more" link to `#paths?course=<id>`. Each entry shows the `Route` icon, the path name and "Step k of n".
6. Existing `.overview-links`, plus **new** `button.overview-link-button` "Reset course progress…", which opens the reset dialog.

At ≤1100px the panel already becomes a two-column grid. New blocks span the full width (`grid-column: 1 / -1`).

**Reset dialog:** `role=dialog`, with the title "Reset progress for <course>?". The body explains the scope: account-wide when signed in, or "this browser" for guests. It notes that practice history is kept. The actions are Cancel and **Reset course progress** (`.button-danger-solid`).

### 5.4 Sign in: `sign-in.html`

**Hierarchy:**

```
auth-page
└─ auth-card
    ├─ auth-mark
    ├─ h1 (focus target)
    ├─ lead paragraph
    ├─ error banner (conditional)
    ├─ provider-list (provider-button × n)
    ├─ auth-divider + "Continue without an account" (guest enabled only)
    └─ auth-fineprint
```

- **Providers:** render them from configuration, in configuration order. The label is "Continue with <label>". The mark is the provider initial or a configured icon. The generic OIDC provider uses `Shield`. Do not use third-party brand logos unless the provider's guidelines are followed; text marks are acceptable.
- **No password fields.**
- **Errors:** errors are generic and never reveal whether an account exists. The cases are: cancelled ("Sign-in was cancelled"), organization restriction, and unavailable or unknown (show a link to try again).
- **Guest access disabled:** the sidebar and the guest link are hidden, the lead text changes, and every other route redirects here with `return`.
- **Layout:** centred card, max 420px, over the drafting-grid background. On phones the card has 18px padding and buttons are at least 48px tall.
- **Focus:** on load, focus moves to the h1.

### 5.5 Guest progress import: `import-progress.html`

**Hierarchy:**

```
Dialog
├─ h2
├─ description
├─ dl.compare (This browser | Your account)
├─ details "What will change" (reason-list)
├─ checkbox "Remove the guest copy…"
└─ dialog-actions [Not now] [Import progress]
```

- Use a modal `role=dialog` with `aria-labelledby` and `aria-describedby`, and trap focus.
- Escape is the same as Not now. Clicking the backdrop does nothing, so the decision is not lost by accident.
- At ≤800px the dialog becomes a bottom sheet: full width, top corners 16px, actions stacked full width with the primary action on top.
- Counts are numbers in mono. The "What will change" list is generated from the dry run.

**File import variant** (Account → Import a progress file): the same dialog with the comparison and change list, titled "Import progress from <filename>?". An invalid file shows an error banner inside the dialog: "This file isn't a Fieldbook progress export." Course or lesson IDs that this Fieldbook doesn't have are listed as "Skipped: 3 lessons from courses not on this site".

### 5.6 Account and preferences: `account.html`

`#account` uses `.page-layout`. The main column has five sections, and the rail holds the "On this page" table of contents and a Sign out button.

1. **Profile:** a read-only `dl.overview-facts` (name, email, provider) and the hint "change at your provider".
2. **Preferences:** a theme radio group (Match system, Light, Dark). It is stored with the account and kept in sync with the toolbar switch. Match system follows `prefers-color-scheme` live.
3. **Learning interests:** domains (checkboxes), starting level (radios with a description) and goals (checkboxes). Save is explicit, and a polite status reports "Saved".
4. **Your learning data:** a sync summary banner, and `.settings-rows` for Download my data, Import a progress file and Guest progress on this browser (shown when present).
5. **Reset or delete:** a danger-bordered `.settings-rows` with Reset all progress… and Delete account…. Deleting requires typing `delete` in the confirmation dialog.

Guests see Preferences and Interests (stored locally) and Your learning data (export and import only), with a "Sign in to sync" banner. Profile and Delete are not shown to guests.

### 5.7 My learning: `my-learning.html`

**Hierarchy:**

```
MyLearning
├─ page-heading ("Only you can see it.")
├─ [banner: guest-only / guest data to import / load error]
├─ ResumeHero (most recent unfinished activity)
├─ stats-strip (4 personal totals)
└─ page-layout
    ├─ main
    │   ├─ In progress (resume-list, sorted by recency, all)
    │   ├─ Practice history (table, latest 5 + "All N attempts")
    │   └─ Completed courses (resume-list with completion date + status chip)
    └─ rail
        ├─ Saved paths (mini-path ≤3)
        ├─ Suggested next (≤2 courses with reasons)
        └─ Recently opened (≤5)
```

- **Resume hero:** the eyebrow shows "Continue where you left off · <relative time>", followed by the h2 course title, "Next: <lesson>", the compact progress bar, and the CTA "Resume lesson →". The hero uses the drafting-grid background with an accent border, and it is the only accent-bordered element on the page. Hide it when nothing is in progress.
- **Stats:** Lessons completed, Courses completed, Courses in progress and Practice attempts. These are counts only: no percentages, no streaks and no time-on-site.
- **Practice history:** caption copy "Self-checked practice results… not a verified credential." Columns are Assessment (with the course below it), Result (`x / y` in mono) and Date. Attempts on an older assessment revision show "earlier version of this assessment". The full history page at `#learning/assessments` uses the same table, with course filter chips and pagination of 25.
- **Responsive:** at ≤1100px the rail drops below the main column as a grid of panels. At ≤800px the stats become 2×2, the hero CTA is full width, and the table stacks.
- **Empty:** an `.empty-state` with "Browse the catalog" and "Explore learning paths", a "Set interests" banner, and up to 2 starter recommendations (courses with no preparation that open the most paths).

### 5.8 Learning path catalog: `paths.html`

**Hierarchy:**

```
Paths
├─ page-heading
├─ Suggested for you (conditional)
│   └─ path-grid of PathCard.recommended (≤3, dashed accent border, reason-list)
├─ All paths
│   ├─ path-toolbar (search-box + filter chips All / Saved / Started)
│   └─ path-grid of PathCard
└─ Suggest banner (signed in) / "Sign in to suggest a path" (guest)
```

**PathCard:**

- The `h3 > a` is a stretched link covering the whole card. Its focus ring is drawn on the card with `:has(:focus-visible)`.
- `.save-toggle` sits above the stretched link (`z-index:1`). It is a toggle button with `aria-pressed`, labelled "Save <path name>". Its visible text is Save or Saved.
- The description is limited to 2 lines (use `line-clamp`).
- `.path-strip` has one segment per course (complete = green, in progress = half accent, not started = line). It is `aria-hidden`.
- The footer reads "**n of N** courses completed", "Not started" or "All N courses completed", with mono metadata "N courses · H hr".

**Search** matches path names, descriptions and the titles of courses in the path. Filter chips are toggle buttons.

**Guests selecting Save** see a popover anchored to the button: "Sign in to save paths across devices." [Sign in] [Not now]. Guests cannot save paths locally, which keeps the import model simple. Recommendations for guests use local progress plus any interests stored locally.

### 5.9 Path detail: `path-detail.html`

This page follows the same structure as the course overview, so learners see a pattern they already know.

**Hierarchy:**

```
PathDetail
├─ [preview-banner (admin preview) | archived banner]
├─ breadcrumb (Learning paths / Path)
├─ page-heading (name, description)
├─ overview-facts (Courses, Lessons, Study time, Level range)
└─ overview-layout
    ├─ overview-panel
    │   ├─ CourseProgress-style label + progress (courses)
    │   ├─ primary CTA "Continue <course>" / "Start with <course>" / "Review path"
    │   ├─ overview-next "Next recommended"
    │   ├─ save-toggle + "Copy link"
    │   └─ hint "Progress comes from your course records…"
    └─ overview-body
        └─ ol.path-sequence > li.path-step × n
            ├─ step-marker (✓ | numeral; dashed ring when in progress; filled accent when next)
            └─ article.step-card
                ├─ [next-label "Next recommended"]
                ├─ head: h3 link (visually-hidden "Step k: ") + status chip
                ├─ summary
                └─ foot: meta | compact progress + "Resume: <lesson>" | prereq-note
```

- **Next recommended:** take the first course in path order that is not completed. If an in-progress course comes before an earlier not-started course, the in-progress one wins.
- **Completed path:** the CTA reads "Review path" and the panel note reads "All N courses completed".
- **Copy link** copies the canonical `#path/<slug>` URL and announces "Link copied" through a polite toast.
- **Unavailable courses:** omit them for learners.
- **Archived paths:** show the neutral banner and hide Save.
- **Unknown slugs:** show the not-found empty state with "Browse paths".
- **Responsive:** at ≤1100px the panel moves above the sequence, as on the overview page. At ≤520px the step markers shrink to 28px.

### 5.10 Suggest a path: `suggest-path.html`

The page uses `.editor-layout`:

- **Form column:** Proposed name (80 characters max), learning objective (600 characters max, with a counter), an `OrderedCourseList` of 2–12 courses, an optional note, and Send/Cancel.
- **Picker column:** `CoursePicker`.
- **Phone:** the picker appears **directly below the course list**, before the note and submit. This order is shown in the mockup, so implement it with that DOM order, or a disclosure titled "Add courses".

"Your suggestions" sits below the form and shows the statuses Received, Used for a path and Closed. Validation errors are inline (`.field-error`, `aria-invalid`, `aria-describedby`). A summary banner at the top lists the errors, and focus moves to it on submit.

### 5.11 Manage paths (admin): `admin-paths.html`

- A heading, a `path-toolbar` with `view-tabs` (Published / Drafts / Archived, with counts), and the buttons Import JSON and **New path**.
- A warning banner listing paths with unavailable course IDs, with a "Review" button.
- `table.data-table.stack` with the columns Path (name link plus mono slug and any warning chip), Courses, Updated, Source (Seeded / Seeded, edited / Created here / Imported), and actions (icon buttons Edit, Duplicate, Export JSON, Archive, each with an explicit `aria-label`). Archived rows show Restore instead of Archive.
- An Import & export section with `.settings-rows`.
- **Archive confirmation:** "Archive <name>? It disappears from Learning paths. Learners keep all course progress."
- **Import flow:** choose a file, then review a dialog listing each path as "New", "Slug exists, will import as <slug>-2", or "k unknown course IDs (kept, flagged)". All imported paths arrive as **drafts**.

### 5.12 Path editor (admin): `admin-path-editor.html`

**Hierarchy:**

```
PathEditor
├─ admin-header (sticky)
│   ├─ admin-title: back link · h1 · status chip · save-state (role=status)
│   └─ actions: Preview · Save draft · Publish… (or Publish changes…)
├─ [conflict banner]
└─ editor-layout
    ├─ form-stack
    │   ├─ Details panel: Name · URL (input-prefix "#path/") · Description (+counter)
    │   ├─ Courses panel: OrderedCourseList (+ instructions, live region, publish errors)
    │   └─ More actions disclosure: Duplicate · Export JSON · Archive / Unpublish
    └─ aside (sticky): CoursePicker
        ├─ search-box
        ├─ domain filter chips
        ├─ result count (role=status)
        └─ picker-results (Add / Added ✓ disabled)
```

**OrderedCourseList item:**

```
[handle 28px] [index mono] [title + mono id · lessons] [↑] [↓] [🗑]
```

- The handle is a `button` with `aria-label="Reorder <title>, position k of n"` and `aria-describedby` pointing to the hidden instructions.
- **Keyboard:** Space or Enter picks up the item (`aria-pressed=true` and `data-grabbed`). ArrowUp and ArrowDown move it. Space or Enter drops it, and Escape cancels and restores the original position. Each step announces through an assertive live region, for example "Moved to position 3 of 4." Focus stays on the handle.
- **Pointer:** drag the handle. The drop location shows as a dashed accent placeholder (`.order-item[data-dropzone]`). Drag uses pointer events, so no HTML5 DnD is needed on touch.
- **Buttons:** Move up and Move down are disabled at the ends. After a move, focus follows the moved item's same button.
- **Remove:** after removing, focus moves to the next item's handle, or to the picker search if the list is empty. Announce "Removed <title>."
- **Unavailable ID:** the row uses `data-invalid` with a `TriangleAlert` icon in place of the handle, the title "Unavailable course", the mono id with "not in this Fieldbook's catalog", and a single danger "Remove" button.

**Validation:**

- **Server-side:** empty name, slug taken or invalid, no courses (publish only; drafts may be empty), duplicate course, unknown course ID, and stale version.
- **Display:** server errors appear inline on the field. Publish is not blocked in the UI before the server responds, but the Publish dialog lists unmet checks as `.field-error` items and disables the confirm button.
- **Unsaved changes:** `save-state` reads "Unsaved changes", "Saving…", "Saved 10:41" or "Couldn't save". Navigating away with unsaved changes prompts with a confirm dialog that has Discard and Keep editing (native `beforeunload` for tab close).
- **Conflict (409):** show the error banner with **Load latest version** and **Save mine as a copy**. Never offer an overwrite.

**Responsive:**

- At ≤1100px the layout is one column and the picker follows the courses panel.
- At ≤800px the header buttons share the row equally (minimum 44px), the drag handle is hidden, and the buttons remain.
- Admin pages are designed desktop-first, but they must stay fully operable at 390px.

### 5.13 Suggestion review (admin): `admin-suggestion.html`

- `view-tabs` show New, Converted and Dismissed.
- On desktop, a two-pane layout shows the list on the left (`.suggestion-list`, with the selected item marked `aria-current=true`) and the detail panel on the right. On phones the detail is a separate route.
- **Detail:** the title, the quoted objective, the proposed order as a numbered list (unavailable IDs flagged), a privacy hint, and the actions **Create draft from this** and **Dismiss**.

### 5.14 System states: `states.html`

Use the components exactly as shown:

| Need | Component |
| --- | --- |
| Persistent condition on a page | `.banner[data-tone]` with an icon, a bold sentence, one explanatory line and at most one action. Use `role=alert` only for errors that block the current task. |
| Transient confirmation | `.toast` in `.toast-region` (`aria-live=polite`; errors use `role=alert`). Auto-dismiss after 6s, pausing on hover or focus. At most 3 stack. Bottom right on desktop; bottom, full width, above the safe area on phones. |
| Loading account data | `.skeleton` shapes matching the final layout, after a 300ms delay, with `aria-busy` on the container. Never block catalog, lesson or lab rendering on the network. |
| Nothing to show | `.empty-state` with an icon, an h3, one sentence and one or two actions |
| No permission | an `.empty-state` with the `Shield` icon and the title "You don't have access to this page". The same state is used for 403 and for an admin route accessed as a non-admin. |

---

## 6. Component inventory

New React components, the suggested files that own them, and their CSS:

| Component | Suggested owner | Reuses | CSS |
| --- | --- | --- | --- |
| `PrimaryNav` | `src/app/navigation.jsx` | `.domain-link` look | `.primary-nav`, `.primary-link`, `.nav-count` |
| `AccountControl` (`SignInButton`, `AccountMenu`, `SyncBadge`) | `src/app/account/` | `.account-button` slot | `.sign-in-button`, `.account-avatar`, `.sync-badge`, `.menu-popover`, `.menu-*`, `.sync-line` |
| `StatusChip` | `src/components/` | n/a | `.status[data-state]` |
| `CourseCardStatus` | `src/app/Catalog.jsx` | `CourseProgress` | `.course-card-status` |
| `Banner`, `Toast`/`useToast`, `Dialog`, `ConfirmDialog` | `src/components/feedback/` | `--shadow-drawer`, `--backdrop` | `.banner`, `.toast*`, `.dialog*` |
| `Field`, `TextInput`, `Textarea`, `ChoiceGroup` | `src/components/forms/` | `.search-box` focus ring | `.field*`, `.text-input`, `.textarea`, `.choice*`, `.input-prefix` |
| `DataTable` (thin) | `src/components/` | n/a | `.data-table`, `.table-wrap`, `.stack` |
| `EmptyState`, `Skeleton` | `src/components/feedback/` | n/a | `.empty-state`, `.skeleton` |
| `SignInPage`, `ImportDialog`, `AccountPage` | `src/app/account/` | `.home-hero` grid | `.auth-*`, `.provider-*`, `.compare`, `.settings-*` |
| `MyLearning`, `ResumeHero`, `StatsStrip`, `PracticeHistory` | `src/app/learning/` | `.resume-entry`, `.home-stats` | `.resume-hero`, `.stats-strip`, `.mini-*` |
| `PathCard`, `PathStrip`, `SaveToggle`, `ReasonList` | `src/app/paths/` | `.course-card` recipe | `.path-*`, `.save-toggle`, `.reason-list`, `.recommend-card` |
| `PathDetail`, `PathSequence`, `PathStep` | `src/app/paths/` | `.overview-*`, `CourseProgress` | `.path-sequence`, `.path-step`, `.step-*` |
| `OrderedCourseList`, `CoursePicker` | `src/app/paths/editor/`, shared with the suggestion form | `.search-box` | `.order-*`, `.picker*`, `.filter-chip` |
| `PathEditor`, `AdminPaths`, `SuggestionReview`, `AdminSidebar` | `src/app/admin/` | `.lesson-tabs` look | `.admin-*`, `.editor-layout`, `.view-tabs`, `.preview-banner`, `.suggestion-*` |
| `SuggestPath` | `src/app/paths/` | `OrderedCourseList`, `CoursePicker` | n/a |

Suggested split of the CSS into new files, imported in `styles.css` before `responsive.css`: `forms.css`, `feedback.css`, `account.css`, `paths.css` and `admin.css`. The additions to `shell.css` cover the navigation and the account control, and `browse.css` covers the card and panel additions. Media-query rules move into `responsive.css` to match the current structure. The mockup-only selectors (`.mock-annotation`, `.state-*`) and the inline gallery styles are not ported.

### Copy conventions

- Use sentence case.
- Say "course", "lesson", "path" and "practice result". Do not say "module", "training", "assignment", "enroll", "score", "grade" or "certificate".
- Say "Save" for paths, not "Enroll", "Join" or "Follow".
- Recommendation reasons are full plain sentences built from the structured reason types:

| Reason type | Copy |
| --- | --- |
| `goal` | Matches your goal "…" |
| `interest` | In your interest "…" |
| `next-in-path` | Next in your saved path after … |
| `prereqs-met` | You've completed its recommended preparation |
| `started` | You've started k of its n courses |
| `foundational` | Has no prerequisites and is recommended before k other courses |
