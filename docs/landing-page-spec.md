# Fieldbook (`fieldbooks.dev`) — Landing Page Design & Architecture Spec

## 1. Product Positioning
Fieldbook is an illustrated, interactive engineering learning platform for STEM professionals. It teaches unfamiliar engineering disciplines through:
- Progressive intuition-first explanations paired with mathematical foundations
- Interactive browser labs and simulations
- Engineering examples, case studies, and practice exercises
- Knowledge checks and course assessments

**Tone:** Technical, crisp, editorial, and grounded like a modern field manual. Avoid generic SaaS hype, stock illustrations, or soft consumer-edtech gradients.

---

## 2. Visual Identity & Design Tokens

The landing page supports two first-class themes toggled from the sticky navbar: **Field Paper (Light)** and **Blueprint Dark (Dark)**.

### Color Palette

The [shared theme stylesheet](../src/styles/theme.css) defines the site palette. The preview lab styles own `--lab-signal` for their threshold traces.

| Token | Field Paper (Light) | Blueprint Dark (Dark) | Usage |
|---|---|---|---|
| `--canvas` | `#F7F5F0` | `#0B1220` | Primary page background |
| `--surface` | `#FFFFFF` | `#111B2E` | Cards, modals, lab containers |
| `--surface-muted` | `#EFECE4` | `#16233B` | Secondary panels, code/telemetry strips |
| `--line` | `#DDD7C9` | `#22324F` | Structural borders, gridlines |
| `--text` | `#171A1F` | `#E8EEF7` | Headings, primary copy |
| `--muted` | `#4E5663` | `#94A3B8` | Subtitles, metadata, captions |
| `--accent` | `#1D4ED8` | `#FFAB76` (shared site accent) | Primary CTAs, active tabs, telemetry highlights |
| `--lab-signal` | `#D97706` | `#F59E0B` | Preview lab thresholds and signal indicators |
| `--green` | `#0F766E` | `#34D399` | Completed checkpoints, passing states |

### Typography
- **Display / Headings:** Clean geometric or neo-grotesque sans (e.g., `Inter`, `Space Grotesk`, or existing app sans) with tight tracking (`-0.02em`).
- **Body:** Readable editorial sans or serif-accented prose (`16px–18px`, line-height `1.6`).
- **Technical / Metadata / IDs:** Monospace (`JetBrains Mono`, `IBM Plex Mono`, or `ui-monospace`) for catalog IDs (`FB-01`), telemetry readouts, math parameters, and status badges.

### Surface & Geometry
- Subtle engineering grid background pattern (low-opacity `24px` or `32px` gridlines) in the hero and lab frames.
- Crisp `1px` borders over heavy drop shadows.
- Compact border radii (`6px–10px`) to reinforce a technical-manual aesthetic.

---

## 3. Page Architecture (Section by Section)

### A. Sticky Navigation Bar
- **Left:** Fieldbook wordmark.
- **Center:** Anchor links (`Curriculum`, `Interactive Labs`, `Lesson preview`, `Methodology`).
- **Right:**
  - Theme toggle (`Field Paper` / `Blueprint Dark`).
  - Primary CTA (`Start reading` for guests and `My learning` for signed-in learners).

### B. Split Hero Section + Live Dual-Mode Mini-Lab
- **Left Column (Value Prop):**
  - Eyebrow badge (monospace) reads `Illustrated engineering courses`.
  - Headline: Clear, direct statement of what Fieldbook does for STEM professionals.
  - Subheadline describes illustrated lessons, mathematical explanations, labs, and practice.
  - Primary CTA (`Browse curriculum`) and secondary CTA (`Try a lesson`).
  - Counts for available courses, interactive labs, and disciplines come from the course registry.
- **Right Column (Interactive Hero Mini-Lab):**
  - Framed like a benchtop instrument with a tab switcher for two live simulations:
    1. **Radar Pulse-Echo & SNR Oscilloscope:**
       - Live HTML5 Canvas waveform showing transmitted pulse, target echo return, and noise floor.
       - Sliders for target range, echo SNR, and pulse width.
       - Live monospace telemetry readout (calculated delay, SNR in dB, range resolution).
    2. **Gradient Descent Visualizer:**
       - Live HTML5 Canvas loss curve / contour with animated step trajectory.
       - Learning rate and momentum sliders, plus reset, step, play, and pause controls.
       - Live telemetry readout (current step, loss value, convergence/divergence state).

### C. Filterable Course Catalog
- **Header** has the section title and filters for the disciplines in the course registry.
- **Grid:** Responsive 1-, 2-, or 3-column grid of course cards.
- **Each Card Displays:**
  - Monospace catalog code (e.g., `FB-01`) + Status badge (`Available`, `In Progress`, `Planned`).
  - Course title & 1–2 sentence technical summary.
  - Metadata footer: Unit/Lesson count, lab count, and discipline tag.
  - Click action: Opens the **Syllabus Preview Modal** (or navigates directly if preferred, with a secondary "Preview Syllabus" trigger).
- **Syllabus Preview Modal:**
  - Displays the course's real Group -> Unit -> Lesson hierarchy.
  - Highlights included interactive labs or assessments.
  - Primary CTA to jump directly into Lesson 1 (or the user's current lesson if progress exists).

### D. Interactive Lesson Preview

- **Reading Pane** presents a short radar example with inline math and a link to the full lesson.
- **Knowledge Check Pane** pairs the excerpt with a sample knowledge check that uses the app’s assessment form.

### E. Methodology ("How you’ll learn")
Four approaches used across the courses.
1. **Intuition** — Visual mental models before formal notation.
2. **Foundations** — Mathematical derivations and edge cases.
3. **Interactive labs** — Change parameters and observe the results.
4. **Applications & practice** — Engineering examples and practice questions.

### F. Footer & Shared Feedback Launcher
- The footer includes Fieldbook branding, links to the curriculum and the GitHub repository and issue tracker, and the active theme name.
- When a deployment enables GitHub Issues feedback (`FEEDBACK_GITHUB_TOKEN`), a shared feedback launcher floats across learner-facing routes (a circular `?` action button at the lower right on desktop, and a sticky right-edge `Feedback` tab on mobile). Opening it shows **Request a course**, **Suggest a lesson or topic**, and **Report an error** for signed-in learners, or a **Sign in** entry for guests when sign-in providers are configured.

---

## 4. Data Binding & Adaptation Rules
1. **Source of Truth:** Always pull course lists, titles, descriptions, units, and lessons from the repository's existing data layer (Markdown frontmatter, JSON/TS registries, or database queries).
2. **No Dead Links:** Every CTA and course card must route to a valid existing path or show the planned scope for an upcoming course.
3. **Performance:** Pause Canvas `requestAnimationFrame` loops when the hero lab is scrolled out of view (`IntersectionObserver`) or when the tab is hidden.
