// Opens every equation and glossary pop-up in a course and saves each definition beside the sentence it explains.
// FIELDBOOK_BROWSER_PORT=4138 node scripts/audit-equation-popups.mjs <output folder> <course-id> [course-id ...]
// The script flags missing and cut-off definitions. A person must read the saved file to find wrong ones.
import fs from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { catalog } from '../src/courses.js';
import { courseEquationTerms } from '../test/fixtures/equation-terms.js';
const port = Number(process.env.FIELDBOOK_BROWSER_PORT);
if (!port) throw Error('Set FIELDBOOK_BROWSER_PORT to a free local port.');
const [folder, ...ids] = process.argv.slice(2);
if (!folder || !ids.length) throw Error('Expected an output folder and at least one course ID.');
for (const id of ids) if (!catalog.coursesById.has(id)) throw Error('Unknown course ' + id);
fs.mkdirSync(folder, { recursive: true });
// The resolver also checks the reference sheet and assessments, which need not
// have the same set of symbols as the visible lesson.
function checkDefinitions(resolved, entries, lesson) {
  const issues = [];
  const fragment =
    /[\uE000-\uF8FF]|^(?:In |Of |Own |Definition unavailable)|(?:-| of| at| about| with| only needs)\.$/u;
  for (const term of resolved) {
    if (!term.explanation?.trim() || fragment.test(term.explanation))
      issues.push([term.where, term.key, term.explanation]);
  }
  for (const e of entries) {
    if (!e.sentence || (e.word && !e.sentence.includes(e.word)))
      issues.push([lesson, e.word || e.tex, 'No sentence']);
    if (e.word && (!e.term || !e.definition)) issues.push([lesson, e.word, 'Missing glossary definition']);
    for (const t of e.terms ?? []) {
      if (!t.definition || fragment.test(t.definition)) issues.push([lesson, t.symbol, t.definition]);
    }
  }
  return issues;
}
const server = await createServer({ server: { host: '127.0.0.1', port, strictPort: true, watch: null } });
await server.listen();
const browser = await chromium.launch();
try {
  for (const id of ids) {
    const course = catalog.coursesById.get(id);
    const file = join(folder, id + '-popups.json');
    const page = await browser.newPage({ viewport: { width: 1280, height: 960 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    const lessons = {};
    const resolved = courseEquationTerms(course);
    errors.push(...checkDefinitions(resolved, []));
    for (const lesson of course.lessons) {
      await page.goto('http://127.0.0.1:' + port + '/#course/' + id + '/' + lesson.id);
      await page.getByRole('heading', { level: 1, name: lesson.title, exact: true }).waitFor();
      await page.waitForFunction(
        (n) => document.querySelectorAll('.static-illustration').length === n,
        lesson.illustration === false
          ? 0
          : lesson.conceptFigures
            ? Number(Boolean(lesson.figureAfter)) + Object.values(lesson.conceptFigures).flat().length
            : Number(Boolean(course.Illustration)),
      );
      if (lesson.lab) await page.locator('.experiment').locator('.lab-stage-plot, svg[role=img], canvas').first().waitFor();
      await page.evaluate(() => {
        for (const d of document.querySelectorAll('main details.lesson-disclosure')) d.open = true;
        for (const b of document.querySelectorAll('main .practice-question .reveal')) b.click();
        for (const q of document.querySelectorAll('#knowledge-check fieldset')) q.querySelector('input').click();
      });
      const submit = page.locator('#knowledge-check [type=submit]');
      if (await submit.count()) {
        await submit.click();
        await page.locator('#knowledge-check .assessment-feedback').first().waitFor();
      }
      await page.waitForFunction(
        () => !document.querySelector('main [data-loading],main .practice-answer[hidden]'),
      );
      const entries = await page.evaluate(async () => {
        const entries = [];
        const normalise = (v) => v.replace(/\s+/g, ' ').trim();
        const blocks = new Map();
        const sentenceFor = (el) => {
          const block =
            el.closest(
              'p,td,th,li,legend,h1,h2,h3,h4,figcaption,.practice-heading,.assessment-choice,.lab-caption',
            ) || el.parentElement;
          if (!blocks.has(block)) {
            const clone = block.cloneNode(true);
            for (const b of clone.querySelectorAll('.equation-trigger'))
              b.textContent = '⟦' + b.querySelector('annotation')?.textContent + '⟧';
            const triggers = Array.from(block.querySelectorAll('.equation-trigger,.definition-term'));
            const cloneTriggers = Array.from(clone.querySelectorAll('.equation-trigger,.definition-term'));
            cloneTriggers.forEach((b, i) => b.prepend('⦃' + i + '⦄'));
            const prose = normalise(clone.textContent);
            const parts = prose.split(/(?<=[.!?])\s+(?=\S)/);
            blocks.set(
              block,
              new Map(
                triggers.map((b, i) => [
                  b,
                  (parts.find((s) => s.includes('⦃' + i + '⦄')) || prose).replace(/⦃\d+⦄/g, ''),
                ]),
              ),
            );
          }
          return blocks.get(block).get(el);
        };
        for (const b of document.querySelectorAll('main .equation-trigger,main .definition-term')) {
          const sentence = sentenceFor(b);
          b.click();
          await Promise.resolve();
          if (!b.matches('[aria-expanded=true]')) await new Promise((r) => requestAnimationFrame(r));
          const tip = document.getElementById(b.getAttribute('aria-describedby'));
          if (!tip) throw Error('No pop-up for ' + b.textContent.slice(0, 100));
          if (b.matches('.equation-trigger')) {
            const tex = b.querySelector('annotation')?.textContent;
            const terms = Array.from(tip.querySelectorAll('.equation-legend > div'), (row) => ({
              symbol: row.querySelector('dt').textContent,
              definition: normalise(row.querySelector('dd').textContent),
            }));
            entries.push({ tex, display: b.matches('.equation-display'), terms, sentence });
          } else
            entries.push({
              word: b.textContent,
              term: tip.querySelector('strong').textContent,
              definition: normalise(tip.lastElementChild.textContent),
              sentence,
            });
        }
        return entries;
      });
      const definitions = resolved.filter((t) => t.where === lesson.id);
      for (const item of entries)
        if (item.terms) {
          const match = definitions.filter((t) => t.tex === item.tex?.trim());
          item.terms.forEach((t, j) => {
            t.key = match[j]?.key ?? t.symbol;
          });
        }
      errors.push(...checkDefinitions([], entries, lesson.id));
      lessons[lesson.id] = entries;
      const links = entries.filter((e) => e.word).length;
      const terms = entries.flatMap((e) => e.terms ?? []);
      console.log(
        id,
        lesson.id,
        terms.length,
        links,
        entries.filter((e) => e.display).length,
        terms.filter((t) => !t.definition || t.definition.startsWith('Definition unavailable')).length,
      );
      fs.writeFileSync(file, JSON.stringify({ id, lessons, errors, resolved }, null, 2));
    }
    await page.close();
    if (errors.length) {
      console.error(JSON.stringify(errors.slice(0, 15)));
      process.exitCode = 1;
    }
  }
} finally {
  await browser.close();
  await server.close();
}
