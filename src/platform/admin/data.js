import { pathExport, pathWrite } from '../../../shared/contracts/paths.ts';

export const pathsHash = '#admin/paths';
export const suggestionsHash = '#admin/suggestions';
export const pathsApi = '/api/admin/paths';
export const suggestionsApi = '/api/admin/suggestions';
export const pathHref = id => pathsHash + '/' + encodeURIComponent(id);
export const pathEndpoint = id => pathsApi + '/' + encodeURIComponent(id);

export const pathTabs = [
  ['published', 'Published'], ['draft', 'Drafts'], ['archived', 'Archived'],
];

export const suggestionTabs = [
  ['open', 'New'], ['converted', 'Converted'], ['dismissed', 'Dismissed'],
];

const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
export const shortDate = value => date.format(new Date(value));
export const shortTime = value => time.format(new Date(value));

export function draftFields({ name = '', slug = '', description = '', courseIds = [] } = {}) {
  return { name, slug, description, courseIds };
}

export function slugFromName(name) {
  return name.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 160).replace(/-+$/, '');
}

function suffixedSlug(slug, suffix) {
  return slug.slice(0, 160 - suffix.length).replace(/-+$/, '') + suffix;
}

export function importReview(paths, existing, coursesById) {
  const claimed = new Set(existing.map(path => path.slug));
  return paths.map(path => {
    let slug = path.slug;
    for (let attempt = 1; claimed.has(slug); attempt += 1) {
      slug = suffixedSlug(path.slug, attempt === 1 ? '-imported' : '-imported-' + attempt);
    }
    claimed.add(slug);
    return { path, slug, unavailable: path.courseIds.filter(id => !coursesById.has(id)) };
  });
}

export function parseImport(source) {
  let value;
  try {
    value = JSON.parse(source);
  } catch {
    throw new Error('This file does not contain valid JSON.');
  }
  const result = pathExport.safeParse(value);
  if (!result.success) {
    const issue = result.error.issues[0];
    const location = issue.path.length ? ' (' + issue.path.join('.') + ')' : '';
    throw new Error('This file does not match the Fieldbook path format' + location + '. ' + issue.message + '.');
  }
  return result.data;
}

export async function copyEditedDraft(request, fields, coursesById) {
  // The create endpoint rejects unavailable IDs. Keep the edits so the curator can remove them first.
  if (fields.courseIds.some(id => !coursesById.has(id))) {
    throw Object.assign(new Error('Remove unavailable courses before saving a copy.'), { code: 'unknown_course' });
  }
  const data = draftFields(fields);
  const firstCandidate = data.slug || slugFromName(data.name) || 'learning-path';
  for (let attempt = 1; attempt <= 100; attempt += 1) {
    const suffix = attempt === 1 ? '-copy' : '-copy-' + attempt;
    const slug = suffixedSlug(firstCandidate, suffix);
    try {
      return await request(pathsApi, { method: 'POST', body: { ...data, slug } });
    } catch (error) {
      if (error.code !== 'slug_taken') throw error;
    }
  }
  throw new Error('Could not find an available URL for the copy. Change the URL and try again.');
}

export function editorErrors(error) {
  if (error.code === 'slug_taken') return { slug: error.message };
  if (['unknown_course', 'duplicate_course', 'empty_path'].includes(error.code)) return { courseIds: error.message };
  if (!Array.isArray(error.details)) return {};
  const errors = {};
  for (const issue of error.details) {
    const field = issue.path?.[0];
    if (field in draftFields() && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

export function publishChecks(fields, catalog) {
  return [
    ['A name is set', fields.name.trim() ? '' : 'Enter a name.'],
    ['The path URL is valid', pathWrite.shape.slug.safeParse(fields.slug).success
      ? '' : 'Use lowercase letters, numbers and hyphens in the URL.'],
    [fields.courseIds.length + ' courses, no duplicates',
      fields.courseIds.length === 0 ? 'Choose at least one course.'
        : new Set(fields.courseIds).size !== fields.courseIds.length ? 'A course can appear only once.'
        : fields.courseIds.some(id => !catalog.coursesById.has(id)) ? 'Remove unavailable courses before publishing.' : ''],
  ];
}

export async function exportPaths(request, path) {
  const url = pathsApi + '/export' + (path ? '?ids=' + encodeURIComponent(path.id) : '');
  const data = pathExport.parse(await request(url));
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
  const download = document.createElement('a');
  download.href = URL.createObjectURL(blob);
  download.download = path ? path.slug + '.json' : 'fieldbook-paths.json';
  download.click();
  setTimeout(() => URL.revokeObjectURL(download.href), 1000);
}
