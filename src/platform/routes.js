const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const historyPage = 'learning-history';

export function resolvePlatformRoute(hash) {
  const [pathname, ...settings] = hash.slice(1).split('?');
  const query = new URLSearchParams(settings.join('?'));
  const parts = pathname.split('/');
  const [root, resource, id, subpage] = parts;

  if (parts.length === 1) {
    if (root === 'learning') return { page: 'learning', query };
    if (root === 'paths' || root === 'account' || root === 'sign-in') return { page: root, query };
  }
  if (parts.length === 2) {
    if (root === 'learning' && resource === 'assessments') return { page: historyPage, query };
    if (root === 'paths' && resource === 'suggest') return { page: 'suggest-path', query };
    if (root === 'path' && slug.test(resource)) return { page: 'path', slug: resource, query };
    if (root === 'admin' && (resource === 'paths' || resource === 'suggestions')) {
      return { page: 'admin-' + resource, query };
    }
  }
  if (root === 'admin' && resource === 'paths' && parts.length <= 4) {
    if (parts.length === 3 && id === 'new') return { page: 'admin-edit', query };
    if (uuid.test(id ?? '')) {
      if (parts.length === 3) return { page: 'admin-edit', id, query };
      if (subpage === 'preview') return { page: 'admin-preview', id, query };
    }
  }
  if (root === 'admin' && resource === 'suggestions' && parts.length === 3 && uuid.test(id)) {
    return { page: 'admin-suggestions', id, query };
  }
  return null;
}

const titles = {
  account: 'Account & preferences',
  'sign-in': 'Sign in',
  learning: 'My learning',
  [historyPage]: 'Practice history',
  paths: 'Learning paths',
  path: 'Learning path',
  'suggest-path': 'Suggest a path',
  'admin-paths': 'Manage learning paths',
  'admin-edit': 'Edit learning path',
  'admin-preview': 'Learning path preview',
  'admin-suggestions': 'Path suggestions',
};

export function platformTitle(page) {
  return titles[page];
}
