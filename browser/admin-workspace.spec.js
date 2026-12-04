import { expect, test } from '@playwright/test';

const fixture = '/browser/fixtures/admin-workspace.html';
const api = '/api/admin/paths';
const date = '2026-08-22T12:00:00.000Z';
const existing = '4ec2eef5-f194-4e62-b07e-59aff239d842';
const suggestionId = '86ff4fa8-41a1-4abc-99e7-3d981cf5335e';
const definition = { name: 'Scientific Computing', slug: 'scientific-computing', description: 'Work with numerical methods.', courseIds: ['math'] };

function detail(fields, extra = {}) {
  return {
    ...fields, id: existing, status: 'draft', version: 1, origin: 'admin', unavailableCourseIds: [],
    createdAt: date, updatedAt: date, ...extra,
  };
}

function portable(paths) {
  return { format: 'fieldbook-paths', version: 1, paths };
}

async function stubAdmin(page, initialPaths = []) {
  const paths = new Map(initialPaths.map(path => [path.id, path]));
  const writes = [];
  const suggestions = [{
    id: suggestionId, name: 'Data Engineering', description: 'Build a data pipeline.',
    courseIds: ['database', 'systems'], status: 'open', createdAt: date, submitter: { name: 'Hidden Learner' },
  }];

  function insert(fields, extra = {}) {
    const path = detail(fields, { id: crypto.randomUUID(), ...extra });
    paths.set(path.id, path);
    return path;
  }

  await page.route('**/api/admin/**', async intercept => {
    const request = intercept.request();
    const method = request.method();
    const url = new URL(request.url());
    const body = request.postDataJSON();
    const [resource, id, action] = url.pathname.split('/').slice(3);
    const send = (json, status = 200) => intercept.fulfill({ status, json });
    const error = (status, code, message, details) => send({ error: { code, message, details } }, status);
    if (method !== 'GET') {
      expect(request.headers()['x-fieldbook-account']).toBe('curator');
      writes.push({ method, url: url.pathname, body });
    }

    if (resource === 'suggestions') {
      if (method === 'GET') return send({ suggestions });
      const suggestion = suggestions.find(item => item.id === id);
      if (action === 'dismiss') {
        suggestion.status = 'dismissed';
        return intercept.fulfill({ status: 204 });
      }
      const { name, description, courseIds } = suggestion;
      const path = insert({ name, description, courseIds, slug: 'data-engineering' }, { origin: 'suggestion' });
      suggestion.status = 'converted';
      suggestion.convertedPathId = path.id;
      return send(path, 201);
    }

    if (method === 'GET' && id === 'export') {
      const ids = url.searchParams.get('ids')?.split(',');
      return send(portable([...paths.values()].filter(path => !ids || ids.includes(path.id))
        .map(({ name, slug, description, courseIds, status }) => ({ name, slug, description, courseIds, status }))));
    }
    if (method === 'POST' && id === 'import') {
      const results = body.paths.map(({ status, ...fields }) => {
        const slug = [...paths.values()].some(path => path.slug === fields.slug) ? fields.slug + '-imported' : fields.slug;
        return { path: insert({ ...fields, slug }, { origin: 'import' }), unknownCourseIds: [] };
      });
      return send({ results }, 201);
    }
    const path = paths.get(id);
    if (method === 'GET') {
      if (!id) return send({ paths: [...paths.values()] });
      return path ? send(path) : error(404, 'not_found', 'Learning path not found.');
    }
    if (action === 'duplicate') {
      const { name, slug, description, courseIds } = path;
      return send(insert({ name, slug: slug + '-copy', description, courseIds }), 201);
    }
    if (path && path.version !== body.version) {
      return error(409, 'version_conflict', 'The path changed. Reload the latest version.', path);
    }
    if (action) {
      path.status = { publish: 'published', archive: 'archived', unarchive: 'draft' }[action];
      path.version += 1;
      return send(path);
    }

    if (!body.name.trim()) return error(400, 'invalid_request', 'Check the request fields.', [
      { path: ['name'], message: 'Enter a path name.' },
    ]);
    if ([...paths.values()].some(item => item.id !== id && item.slug === body.slug)) {
      return error(409, 'slug_taken', 'That path URL is already in use.');
    }
    if (!path) return send(insert(body), 201);
    Object.assign(path, body, { version: path.version + 1 });
    return send(path);
  });

  return { paths, stubWrites: writes };
}

test('creates, reorders, previews, publishes, and restores a draft through the curator controls', async ({ page }) => {
  const { paths, stubWrites } = await stubAdmin(page);
  await page.goto(fixture + '#admin/paths');
  await page.getByRole('link', { name: 'New path' }).click();
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('textbox', { name: 'Name' }).fill('  Dátabase Systems  ');
  await expect(page.getByRole('textbox', { name: 'URL' })).toHaveValue('database-systems');
  await page.getByRole('button', { name: 'Software', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Search courses' });
  await search.fill('database');
  await page.getByRole('button', { name: 'Add Database Engineering' }).click();
  await expect(page.getByRole('button', { name: 'Database Engineering added', exact: true })).toBeDisabled();
  await search.fill('');
  await page.getByRole('button', { name: 'Add Distributed Systems' }).click();

  const handle = page.getByRole('button', { name: /Reorder Distributed Systems/ });
  await handle.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowUp');
  await expect(handle).toBeFocused();
  await expect(handle).toHaveAccessibleName('Reorder Distributed Systems, position 1 of 2');
  await expect(page.getByText('Moved to position 1 of 2.')).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(handle).toHaveAccessibleName('Reorder Distributed Systems, position 2 of 2');

  const source = await handle.boundingBox();
  const target = await page.getByRole('button', { name: /Reorder Database Engineering/ }).boundingBox();
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 6 });
  await expect(page.locator('.order-item[data-dropzone]')).toHaveCount(1);
  await page.mouse.up();
  await expect(handle).toHaveAccessibleName('Reorder Distributed Systems, position 1 of 2');

  await page.getByRole('link', { name: 'Paths', exact: true }).click();
  const discard = page.getByRole('alertdialog', { name: 'Discard unsaved changes?' });
  await expect(discard.getByRole('button', { name: 'Keep editing' })).toBeFocused();
  await discard.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByRole('link', { name: 'Paths', exact: true })).toBeFocused();

  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page).toHaveURL(/#admin\/paths\/[\da-f-]+$/);
  await page.getByRole('link', { name: 'Preview', exact: true }).click();
  await expect(page.locator('.preview-banner')).toBeVisible();
  await expect(page.getByRole('article', { name: 'Learner path preview' }).locator('li')).toHaveText([
    'Distributed Systems', 'Database Engineering',
  ]);
  await page.getByRole('link', { name: 'Back to editor' }).click();
  await page.getByRole('button', { name: 'Publish…' }).click();
  const publish = page.getByRole('dialog', { name: /Publish/ });
  await expect(publish.getByRole('heading')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(publish.getByRole('button', { name: 'Publish path' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(publish.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await publish.getByRole('button', { name: 'Publish path' }).click();
  await expect(page.getByText('Published', { exact: true })).toBeVisible();

  const path = [...paths.values()][0];
  await page.getByRole('textbox', { name: 'Description' }).fill('A published edit.');
  await page.getByRole('button', { name: 'Publish changes…' }).click();
  await page.getByRole('button', { name: 'Publish changes', exact: true }).click();
  await expect(page.getByText('Published path updated.')).toBeVisible();
  expect(path.description).toBe('A published edit.');
  await page.getByRole('link', { name: 'Paths', exact: true }).click();
  await page.getByRole('button', { name: /Archive .*tabase Systems/ }).click();
  await page.getByRole('button', { name: 'Archive path' }).click();
  await page.getByRole('link', { name: 'Archived 1' }).click();
  await page.getByRole('button', { name: /Restore .*tabase Systems/ }).click();
  await expect(page.getByText('Path restored as a draft.')).toBeVisible();
  await page.getByRole('link', { name: 'Drafts 1' }).click();
  await page.getByRole('button', { name: /Duplicate .*tabase Systems/ }).click();
  await expect(page.getByRole('textbox', { name: 'URL' })).toHaveValue('database-systems-copy');
  expect(stubWrites.filter(write => write.url.includes('/publish'))).toHaveLength(1);
});

test('keeps stale edits intact and offers the latest version or a draft copy', async ({ page }) => {
  const { paths, stubWrites } = await stubAdmin(page, [detail(definition)]);
  await page.goto(fixture + '#admin/paths/' + existing);
  const name = page.getByRole('textbox', { name: 'Name' });
  await name.fill('My changes');
  const current = paths.get(existing);
  Object.assign(current, { name: 'Other curator’s version', version: 2 });
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('alert')).toContainText('Someone else saved this path');
  await expect(name).toHaveValue('My changes');
  await page.getByRole('button', { name: 'Load latest version' }).click();
  await expect(name).toHaveValue('Other curator’s version');
  await name.fill('My second edit');
  Object.assign(current, { name: 'Newest version', version: 3 });
  await page.getByRole('button', { name: 'Save draft' }).click();
  await page.getByRole('button', { name: 'Save mine as a copy' }).click();
  await expect(page.getByRole('textbox', { name: 'URL' })).toHaveValue('scientific-computing-copy');
  await expect(name).toHaveValue('My second edit');
  expect(current.name).toBe('Newest version');
  expect(stubWrites.filter(write => write.method === 'PUT').map(write => write.body.version)).toEqual([1, 2]);
});

test('imports and exports portable JSON, with a review of collisions and unavailable courses', async ({ page }) => {
  const { paths, stubWrites } = await stubAdmin(page, [detail(definition, { status: 'published' })]);
  await page.goto(fixture + '#admin/paths');
  const file = page.getByLabel('Path JSON file');
  await expect(page.getByRole('table', { name: 'Published learning paths' })).toBeVisible();
  await file.setInputFiles({
    name: 'bad.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(portable([{ ...definition, courseIds: ['missing-id'], status: 'published' }]))),
  });
  const review = page.getByRole('dialog', { name: 'Review path import' });
  await expect(review).toContainText('Unavailable courses: missing-id');
  await expect(review.getByRole('button', { name: 'Import drafts' })).toBeDisabled();
  await page.keyboard.press('Escape');
  expect(stubWrites).toHaveLength(0);
  await file.setInputFiles({
    name: 'paths.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(portable([{ ...definition, status: 'published' }]))),
  });
  await expect(review).toContainText('scientific-computing-imported');
  await review.getByRole('button', { name: 'Import drafts' }).click();
  await expect(page.getByRole('table', { name: 'Draft learning paths' })).toBeVisible();
  expect([...paths.values()].map(path => path.status)).toEqual(['published', 'draft']);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export Scientific Computing as JSON' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('scientific-computing-imported.json');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual(portable([
    { ...definition, slug: 'scientific-computing-imported', status: 'draft' },
  ]));
});

test('reviews suggestions without submitter identity, dismisses with confirmation and converts directly to draft', async ({ page }) => {
  await stubAdmin(page);
  await page.goto(fixture + '#admin/suggestions/' + suggestionId);
  await expect(page.getByRole('heading', { name: 'Data Engineering' })).toBeVisible();
  await expect(page.getByText('Hidden Learner')).toHaveCount(0);
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toHaveAccessibleName(/Dismiss.*Data Engineering/);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Create draft from this' }).click();
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Data Engineering');
  await page.goto(fixture + '#admin/suggestions/' + suggestionId);
  await expect(page.getByRole('link', { name: 'View path' })).toBeVisible();

  await page.unrouteAll();
  await stubAdmin(page);
  await page.reload();
  await page.getByRole('button', { name: 'Dismiss', exact: true }).click();
  await page.getByRole('button', { name: 'Dismiss suggestion' }).click();
  await expect(page.getByText('Suggestion dismissed.')).toBeVisible();
  await page.getByRole('link', { name: 'Dismissed 1' }).click();
  await expect(page.getByRole('heading', { name: 'Data Engineering' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create draft from this' })).toHaveCount(0);
});

test('blocks non-curators and handles an API permission failure', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/admin/**', route => {
    requests += 1;
    return route.fulfill({ status: 403, json: { error: { code: 'forbidden', message: 'Administrator access is required.' } } });
  });
  await page.goto(fixture + '?nonAdmin#admin/paths');
  await expect(page.getByText('You don’t have access to this page')).toBeVisible();
  expect(requests).toBe(0);
  await page.goto(fixture + '#admin/paths');
  await expect(page.getByText('You don’t have access to this page')).toBeVisible();
  expect(requests).toBe(1);
});

for (const [width, theme] of [[320, 'dark'], [390, 'light'], [900, 'dark'], [1440, 'light']]) {
  test('keeps curator screens operable at ' + width + 'px in ' + theme, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const longId = 'unavailable-' + 'x'.repeat(130);
    await stubAdmin(page, [detail({ ...definition, slug: longId, courseIds: ['database', 'systems', longId] }, {
      status: 'published', unavailableCourseIds: [longId],
    })]);
    const base = fixture + '?theme=' + theme;
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

    await page.goto(base + '#admin/paths');
    await expect(page.getByText('1 unavailable course', { exact: true })).toBeVisible();
    expect(await fits()).toBe(true);
    await page.getByRole('link', { name: definition.name, exact: true }).click();
    await expect(page.getByText('Unavailable course', { exact: true })).toBeVisible();
    expect(await fits()).toBe(true);
    const move = page.getByRole('button', { name: 'Move Distributed Systems up' });
    const handle = page.getByRole('button', { name: /Reorder Database Engineering/ });
    const remove = page.getByRole('button', { name: 'Remove unavailable course ' + longId });
    if (width <= 800) {
      await expect(handle).toBeHidden();
      expect((await move.boundingBox()).height).toBeGreaterThanOrEqual(44);
      expect((await remove.boundingBox()).height).toBeGreaterThanOrEqual(44);
      const header = await page.locator('.admin-header').boundingBox();
      const details = await page.getByRole('heading', { name: 'Details', exact: true }).boundingBox();
      expect(details.y).toBeGreaterThanOrEqual(header.y + header.height);
    } else {
      await expect(handle).toBeVisible();
    }
    await move.click();
    await expect(move).toBeFocused();
    await expect(move).toBeDisabled();
    await page.getByRole('button', { name: 'Publish changes…' }).click();
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Publish changes', exact: true })).toBeDisabled();
    await page.keyboard.press('Escape');
    await remove.click();
    await expect(page.getByText('Unavailable course', { exact: true })).toHaveCount(0);

    await page.goto(base + '#admin/suggestions');
    await expect(page.getByRole('link', { name: /Data Engineering/ })).toBeVisible();
    expect(await fits()).toBe(true);
    await page.getByRole('link', { name: /Data Engineering/ }).click();
    await expect(page.getByRole('heading', { name: 'Data Engineering' })).toBeVisible();
    expect(await fits()).toBe(true);
  });
}
