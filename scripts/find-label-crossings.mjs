// Lists drawing labels that a line or shape may cross, for a person to check by eye.
// Start a dev server, then: node scripts/find-label-crossings.mjs http://127.0.0.1:4137 <course-id> [width ...] [--bounds]
// --bounds also checks each lab with every control at its lowest and highest value.
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { catalog } from '../src/courses.js';

// A shortlist for visual review. Halos, occlusion, dash gaps and deliberate lettering inside shapes can give false positives.
export function crossings(drawings) {
  const hits = [];
  for (const svg of drawings) {
    const visible = (node) =>
      node.getClientRects().length &&
      !node.closest('defs,clipPath,mask,pattern') &&
      getComputedStyle(node).visibility !== 'hidden' &&
      +getComputedStyle(node).opacity > 0;
    const labels = [...svg.querySelectorAll('text')].filter(visible).map((node) => {
      const { x, y, width, height } = node.getBBox();
      const inset = Math.min(height * 0.17, width * 0.1);
      return {
        text: node.textContent.trim(),
        inverse: node.getScreenCTM().inverse(),
        left: x + inset * 0.5,
        right: x + width - inset * 0.5,
        top: y + inset,
        bottom: y + height - inset,
        frame: node.getBoundingClientRect(),
        marks: new Set(),
      };
    });
    for (const shape of svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')) {
      if (!visible(shape)) continue;
      const style = getComputedStyle(shape);
      const stroke = style.stroke !== 'none' && parseFloat(style.strokeWidth) && +style.strokeOpacity > 0;
      if (!stroke && !(shape.matches('polygon,path') && style.fill !== 'none' && +style.fillOpacity > 0)) continue;
      const b = shape.getBoundingClientRect(),
        m = shape.getScreenCTM();
      // A rectangular clip often keeps moving waves out of the caption above or below a plot.
      const parent = shape.closest('[clip-path]');
      const clipId = parent?.getAttribute('clip-path').match(/#([^)"']+)/)?.[1];
      const clip = clipId && document.getElementById(clipId);
      const rect =
        clip?.children.length === 1 &&
        clip.firstElementChild.matches('rect:not([transform])') &&
        clip.getAttribute('clipPathUnits') !== 'objectBoundingBox' &&
        !clip.hasAttribute('transform') &&
        clip.firstElementChild.getBBox();
      const toClip = rect && parent.getScreenCTM().inverse().multiply(m);
      const near = labels.filter(
        ({ frame: f }) => b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top,
      );
      if (!near.length) continue;
      const length = shape.getTotalLength();
      if (!length) continue;
      const n = Math.min(5000, Math.ceil(length * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d))));
      let samples = Array.from({ length: n + 1 }, (_, i) => shape.getPointAtLength((length * i) / n));
      if (rect)
        samples = samples.filter((p) => {
          const q = new DOMPoint(p.x, p.y).matrixTransform(toClip);
          return q.x >= rect.x && q.x <= rect.x + rect.width && q.y >= rect.y && q.y <= rect.y + rect.height;
        });
      for (const label of near) {
        const t = label.inverse.multiply(m);
        if (
          samples.some(({ x, y }) => {
            const u = t.a * x + t.c * y + t.e,
              v = t.b * x + t.d * y + t.f;
            return u > label.left && u < label.right && v > label.top && v < label.bottom;
          })
        ) {
          const detail =
            shape.getAttribute('d') ||
            shape.getAttribute('points') ||
            [...shape.attributes]
              .filter((a) => /^(x|y|cx|cy)/.test(a.name))
              .map((a) => a.value)
              .join(',');
          label.marks.add(shape.tagName + ' ' + detail.slice(0, 36));
        }
      }
    }
    const title =
      svg.closest('figure')?.querySelector('figcaption h3,figcaption h4,strong')?.textContent ||
      svg.getAttribute('aria-label') ||
      svg.querySelector('title')?.textContent ||
      'SVG';
    for (const label of labels)
      if (label.marks.size) hits.push([title.slice(0, 42), label.text, [...label.marks].join(' | ')]);
  }
  return hits;
}

async function main([base, id, ...sizes]) {
  const bounds = sizes.includes('--bounds');
  sizes = sizes.filter((s) => s !== '--bounds');
  const widths = sizes.length ? sizes.flatMap((s) => s.split(',')).map(Number) : [1280, 320];
  if (!base || !id || widths.some((w) => !Number.isInteger(w) || w < 1))
    throw Error('Expected base-URL course-id [width ...]');
  const course = catalog.coursesById.get(id);
  if (!course) throw Error('Unknown course ' + id);
  const browser = await chromium.launch();
  try {
    for (const width of widths) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: 'reduce',
        colorScheme: 'light',
      });
      page.setDefaultTimeout(10000);
      let total = 0,
        figures = 0;
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      for (const lesson of course.lessons) {
        await page.goto(new URL('#course/' + id + '/' + lesson.id, base).href);
        await page.getByRole('heading', { name: lesson.title, level: 1, exact: true }).waitFor();
        if (course.Illustration && lesson.illustration !== false) {
          const count = lesson.conceptFigures
            ? Number(Boolean(lesson.figureAfter)) + Object.values(lesson.conceptFigures).flat().length
            : 1;
          if (count) await page.locator('.static-illustration').nth(count - 1).waitFor();
        }
        const lab = page.locator('.experiment');
        if (lesson.lab) await lab.locator('.lab-stage-plot, svg[role=img], canvas').first().waitFor();
        const inspect = async (selector, state) => {
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          });
          const drawings = page.locator(selector);
          figures += await drawings.count();
          for (const hit of await drawings.evaluateAll(crossings)) {
            total++;
            console.log([width, lesson.id + state, ...hit].join('\t'));
          }
        };
        await inspect(
          '.static-illustration > svg:visible, .experiment svg:visible, .cfd-figure-compact svg:visible',
          '',
        );
        if (bounds && lesson.lab)
          for (const [key, state] of [
            ['Home', '/min'],
            ['End', '/max'],
          ]) {
            const sliders = lab.locator('input[type=range]');
            for (let i = 0; i < (await sliders.count()); i++) {
              const slider = sliders.nth(i);
              if ((await slider.isVisible()) && (await slider.isEnabled())) await slider.press(key);
            }
            for (const select of await lab.locator('select:visible:enabled').all())
              await select.selectOption({
                index: key === 'Home' ? 0 : (await select.locator('option').count()) - 1,
              });
            await inspect('.experiment svg:visible', state);
          }
        if (errors.length) throw Error(lesson.id + ' ' + errors.join('; '));
      }
      console.error(id, width, course.lessons.length, 'lessons', figures, 'SVGs', total, 'possible crossings');
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url)
  await main(process.argv.slice(2));
