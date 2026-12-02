# Radar Fieldbook

An interactive radar engineering course built from the two *Radar Engineering, Second Illustrated Edition* coursebooks, their answer keys, and the English Radartutorial curriculum. The examples use civilian sensing scenarios such as environmental monitoring, geophysical surveys, marine navigation, and Earth observation.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Vite prints the local address. The course works as a static site, keeps progress in the current browser, and supports direct links to lessons and labs. Use the curriculum search to find a topic, the Labs page to compare models, and the Sources page to see the source inventory and scope decisions.

## Validate

```sh
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:browser
```

The production build goes in `dist/`. Publish the directory with a static host. Hash-based lesson routes work without a server-side router.

## Curriculum and assumptions

- [Source inventory](docs/source-audit.md) maps the material to the coursebooks and Radartutorial.
- [Curriculum cross-check](docs/curriculum-crosscheck.md) compares the scope with public radar references and records specialized topics for possible follow-up.
- Each exercise has a revealable explanation. Progress markers are optional and lessons can be opened in any order.
- Lab inputs and plotted results use synthetic scenes and stated model assumptions. The original PDFs remain the source for their complete assessments and worked solutions.
