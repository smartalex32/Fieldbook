# Fieldbook (`fieldbooks.dev`) — Landing Page Design & Architecture Spec

## 1. Product Positioning
Fieldbook is an illustrated, interactive engineering learning platform for STEM professionals. It teaches unfamiliar engineering disciplines through:
- Progressive intuition-first explanations paired with mathematical foundations
- Interactive browser labs and simulations
- Real-world engineering case studies
- Local-first study notes and checkpoint assessments

**Tone:** Technical, crisp, editorial, and grounded—like a modern field manual or engineering monograph. Avoid generic SaaS hype, stock illustrations, or soft consumer-edtech gradients.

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
- **Left:** Fieldbook wordmark + subtle monospace badge (`fieldbooks.dev`).
- **Center:** Anchor links (`Curriculum`, `Interactive Labs`, `Workspace`, `Methodology`).
- **Right:**
  - Theme toggle (`Field Paper` / `Blueprint Dark`).
  - Primary CTA (e.g., `Start Reading` or `Open Dashboard` if authenticated).

### B. Split Hero Section + Live Dual-Mode Mini-Lab
- **Left Column (Value Prop):**
  - Eyebrow badge (monospace): e.g., `ILLUSTRATED ENGINEERING MONOGRAPHS`
  - Headline: Clear, direct statement of what Fieldbook does for STEM professionals.
  - Subheadline: Explains the progression (intuition -> math -> interactive lab -> case study).
  - Primary CTA (`Browse Curriculum`) + Secondary CTA (`Try a Lesson`).
  - Compact 3-stat strip (bound to real repo counts where possible: e.g., number of courses, interactive labs, local-first notes).
- **Right Column (Interactive Hero Mini-Lab):**
  - Framed like a benchtop instrument with a tab switcher for two live simulations:
    1. **Radar Pulse-Echo & SNR Oscilloscope:**
       - Live HTML5 Canvas waveform showing transmitted pulse, target echo return, and noise floor.
       - Sliders: `Target Range`, `Noise Floor / SNR`, `Pulse Width`.
       - Live monospace telemetry readout (calculated delay, SNR in dB, range resolution).
    2. **Gradient Descent Visualizer:**
       - Live HTML5 Canvas loss curve / contour with animated step trajectory.
       - Sliders: `Learning Rate (α)`, `Momentum`, plus `Reset` / `Step` controls.
       - Live telemetry readout (current step, loss value, convergence/divergence state).

### C. Filterable Monograph Catalog
- **Header:** Section title + discipline filter pills (derived dynamically from real course categories/batches in the repo; e.g., `All`, `AI & ML`, `Systems`, `Signals & Radar`, `Graphics`, `Data & Architecture`).
- **Grid:** Responsive 2- or 3-column grid of Monograph Cards.
- **Each Card Displays:**
  - Monospace catalog code (e.g., `FB-01`) + Status badge (`Available`, `In Progress`, `Planned`).
  - Course title & 1–2 sentence technical summary.
  - Metadata footer: Unit/Lesson count, lab count, and discipline tag.
  - Click action: Opens the **Syllabus Preview Modal** (or navigates directly if preferred, with a secondary "Preview Syllabus" trigger).
- **Syllabus Preview Modal:**
  - Displays the course's real Group -> Unit -> Lesson hierarchy.
  - Highlights included interactive labs or assessments.
  - Primary CTA to jump directly into Lesson 1 (or the user's current lesson if progress exists).

### D. Interactive Lesson Workspace Preview
A live, self-contained miniature version of the Fieldbook reading experience showing how lessons work:
- **Left/Main Pane:** Short technical excerpt with an inline mathematical formula and a working **Checkpoint Quiz** (multiple-choice with instant explanation feedback, not just a static mockup).
- **Right/Side Pane:** Working **Local Notes** scratchpad persisted to `localStorage` (with a subtle indicator showing notes are saved locally in the browser).
- **Feedback Hook:** Subtle footer note referencing GitHub Issues curriculum feedback for signed-in users (if applicable in the repo).

### E. Instructional Architecture Strip ("How a Fieldbook Works")
A clean 4-step horizontal progression illustrating the pedagogical loop:
1. **Intuition** — Visual mental models before formal notation.
2. **Foundations** — Mathematical derivations and edge cases.
3. **Interactive Lab** — Parameter manipulation and live telemetry.
4. **Case Study & Checkpoints** — Applied engineering scenarios + retention checks.

### F. Footer
- Minimal technical footer: Fieldbook branding, key links (Curriculum, GitHub, Feedback/Issues), and theme/version metadata.

---

## 4. Data Binding & Adaptation Rules
1. **Source of Truth:** Always pull course lists, titles, descriptions, units, and lessons from the repository's existing data layer (Markdown frontmatter, JSON/TS registries, or database queries).
2. **No Dead Links:** Every CTA and monograph card must route to a valid existing path or gracefully indicate upcoming content.
3. **State & Persistence:** Namespace any preview `localStorage` keys (e.g., `fieldbook:landing:demo-notes`) so they never collide with real lesson notes.
4. **Performance:** Pause Canvas `requestAnimationFrame` loops when the hero lab is scrolled out of view (`IntersectionObserver`) or when the tab is hidden.
