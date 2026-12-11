import { chromium } from '@playwright/test';
import { catalog, courseHref } from '../../src/courses.js';

const [origin, ...courseIds] = process.argv.slice(2);
if (!origin || !courseIds.length) {
  throw new Error('Pass a running production preview URL followed by one or more course IDs.');
}

const cpuRate = Number(process.env.FIELDBOOK_LAB_CPU_RATE ?? 1);
const width = Number(process.env.FIELDBOOK_LAB_VIEWPORT_WIDTH ?? 1280);
if (!Number.isFinite(cpuRate) || cpuRate < 1 || !Number.isInteger(width) || width < 320) {
  throw new Error('Use a CPU rate of at least 1 and a viewport width of at least 320 px.');
}

const browser = await chromium.launch();
try {
  for (const id of courseIds) {
    const course = catalog.coursesById.get(id);
    if (!course) throw new Error('Unknown course ' + id);
    const labLessons = new Map(course.lessons.filter(lesson => lesson.lab).map(lesson => [lesson.lab, lesson]));
    for (const [labId, lesson] of labLessons) {
      const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
      try {
        if (cpuRate !== 1) {
          const session = await page.context().newCDPSession(page);
          await session.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
        }
        await page.goto(new URL('/#course/' + course.id + '/overview', origin).href);
        await page.getByRole('link', { name: 'Start course' }).waitFor();
        const initialResources = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
        const lab = page.getByRole('region', { name: course.labs[labId].title, exact: true });
        const target = courseHref(course, lesson);
        const loadStart = performance.now();
        await page.evaluate(hash => { window.location.hash = hash; }, target);
        await lab.waitFor();
        await lab.getByRole('button', { name: 'Reset lab parameters' }).waitFor();
        await lab.getByText('Loading lab…').waitFor({ state: 'detached' });
        if (await lab.getByText('This lab could not load.', { exact: true }).count()) {
          throw new Error('Lab failed to load for ' + course.id + '/' + lesson.id);
        }
        const routeToReadyMs = Math.round(performance.now() - loadStart);
        const addedResources = await page.evaluate(initial => performance.getEntriesByType('resource')
          .filter(entry => !initial.includes(entry.name) && /\.(?:js|css|png|webp|jpg)$/.test(entry.name))
          .map(entry => [new URL(entry.name).pathname, entry.decodedBodySize]), initialResources);

        const control = lab.getByRole('slider').or(lab.getByRole('combobox')).or(lab.getByRole('checkbox')).first();
        const controlToPaintMs = [];
        if (await control.count()) {
          const type = await control.evaluate(element => element.type);
          const choices = type === 'range' ? ['Home', 'End'] : type === 'checkbox' ? ['Space']
            : await control.locator('option:not(:disabled)').evaluateAll(options => options.slice(0, 2).map(option => option.value));
          for (const choice of [...choices, ...choices, ...choices]) {
            if (type !== 'checkbox') {
              const current = await control.inputValue();
              const requested = type === 'range' ? await control.getAttribute(choice === 'Home' ? 'min' : 'max') : choice;
              if (current === requested) continue;
            }
            await control.evaluate(element => {
              window.fieldbookPaint = new Promise(resolve => {
                element.addEventListener('input', () => {
                  const start = performance.now();
                  requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - start)));
                }, { once: true });
              });
            });
            if (type === 'range' || type === 'checkbox') await control.press(choice);
            else await control.selectOption(choice);
            const measured = await page.evaluate(() => Promise.race([
              window.fieldbookPaint, new Promise(resolve => setTimeout(() => resolve(null), 1000)),
            ]));
            if (measured !== null) controlToPaintMs.push(Math.round(measured));
          }
        }
        console.log(JSON.stringify({
          course: id, lab: labId, lesson: lesson.id, width, cpuRate, routeToReadyMs, controlToPaintMs,
          addedResourceBytes: addedResources.reduce((total, [, bytes]) => total + bytes, 0),
          addedResources,
        }));
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
