# Radar Fieldbook

An interactive radar engineering course built from the two *Radar Engineering, Second Illustrated Edition* coursebooks and their answer keys, with Radartutorial as a reference. The course begins with no radar prerequisites and progresses through related units in Foundations, Advanced Techniques, and Applications. Examples include civilian sensing and historical military and public-service uses. Radartutorial examples are used within the relevant units.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Vite prints the local address. The course works as a static site. Each lesson presents concepts, static and interactive illustrations, and practice with revealable answers. Use the sidebar to browse units, search across lessons, or open Sources. The header switches between light and dark themes. Theme and progress are saved in the current browser.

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
