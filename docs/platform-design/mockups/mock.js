// Mockup shell. Builds the shared app chrome (workspace bar, sidebar, account menu)
// around each mockup's <main> so the screens stay focused on new content.
// Query parameters: ?theme=light|dark  ?user=guest|member|admin  ?menu=open
//                   ?drawer=open  ?sync=synced|syncing|offline|error  ?notes=off
// This file is documentation tooling. Do not port it; the React shell owns this behaviour.

(function () {
  const params = new URLSearchParams(location.search);
  const body = document.body;
  const root = document.documentElement;
  const theme = params.get('theme') || 'light';
  const user = params.get('user') || body.dataset.user || 'member';
  const requestedSync = params.get('sync') || body.dataset.sync;
  let sync = 'synced';
  if (requestedSync === 'syncing') sync = 'syncing';
  if (requestedSync === 'offline') sync = 'offline';
  if (requestedSync === 'error') sync = 'error';
  const nav = body.dataset.nav || '';
  const sidebarKind = params.get('sidebar') || body.dataset.sidebar || 'domains';
  root.dataset.theme = theme;
  if (params.get('notes') === 'off') root.dataset.annotations = 'off';

  const icon = (name, size = 16, extra = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${window.FIELDBOOK_ICONS[name] || ''}</svg>`;
  window.fbIcon = icon;

  const domains = [
    ['mathematics', 'Mathematics & science', 'sigma', 4],
    ['sensors', 'Sensors & aerospace', 'radar', 8],
    ['modeling', 'Modeling & data science', 'chart-spline', 6],
    ['software', 'Software engineering', 'code-xml', 9],
    ['infrastructure', 'Infrastructure & security', 'shield-check', 5],
    ['professional', 'Engineering practice', 'workflow', 2],
  ];

  const syncCopy = {
    synced: ['circle-check', 'Progress saved to your account'],
    syncing: ['refresh-cw', 'Saving progress…'],
    offline: ['cloud-off', 'Offline. Changes are kept on this device and will sync.'],
    error: ['triangle-alert', 'Couldn’t save to your account.'],
  };

  const current = (key) => (nav === key ? ' aria-current="page"' : '');

  function primaryNav() {
    return `<ul class="primary-nav" aria-label="Main">
      <li><a class="primary-link" href="catalog.html"${current('catalog')}>${icon('layout-grid')}<span>Catalog</span></a></li>
      <li><a class="primary-link" href="my-learning.html"${current('learning')}>${icon('book-marked')}<span>My learning</span></a></li>
      <li><a class="primary-link" href="paths.html"${current('paths')}>${icon('route')}<span>Learning paths</span></a></li>
    </ul>`;
  }

  function domainSidebar() {
    const active = body.dataset.domain;
    return `<aside class="sidebar" id="course-sidebar">
      <a class="brand" href="catalog.html"><img class="brand-icon" src="../../../src/assets/fieldbook.svg" alt="" width="30" height="30"><span>Fieldbook</span></a>
      <nav class="sidebar-scroll domain-nav" aria-label="Fieldbook">
        ${primaryNav()}
        <h2 class="sidebar-label" id="domain-nav-label">Domains</h2>
        <ul class="domain-list" aria-labelledby="domain-nav-label">${domains.map(([id, label, ic, n]) => `
          <li><a class="domain-link" href="domain.html"${active === id ? ' aria-current="page"' : ''}>${icon(ic)}<span>${label}</span><small>${n}<span class="visually-hidden"> courses</span></small></a></li>`).join('')}
        </ul>
      </nav>
      ${user === 'guest' ? `<div class="sidebar-footer"><p class="sidebar-note">Your progress is saved in this browser only. <a href="sign-in.html">Sign in</a> to keep it across devices.</p></div>` : ''}
    </aside>`;
  }

  function adminSidebar() {
    const link = (key, href, ic, label, count) =>
      `<li><a class="primary-link" href="${href}"${current(key)}>${icon(ic)}<span>${label}</span>${count ? `<span class="nav-count">${count}<span class="visually-hidden"> new</span></span>` : ''}</a></li>`;
    return `<aside class="sidebar" id="course-sidebar">
      <a class="brand" href="catalog.html"><img class="brand-icon" src="../../../src/assets/fieldbook.svg" alt="" width="30" height="30"><span>Fieldbook</span></a>
      <nav class="sidebar-scroll" aria-label="Administration">
        <div class="course-sidebar-header"><a class="course-back" href="catalog.html">${icon('arrow-left', 14)}Back to catalog</a></div>
        <h2 class="sidebar-label">Administration</h2>
        <ul class="primary-nav" style="border:0">
          ${link('admin-paths', 'admin-paths.html', 'route', 'Learning paths')}
          ${link('admin-suggestions', 'admin-suggestion.html', 'inbox', 'Suggestions', 3)}
          ${link('admin-transfer', 'admin-paths.html#transfer', 'file-json', 'Import & export')}
        </ul>
      </nav>
      <div class="sidebar-footer"><p class="sidebar-note">Administrators curate learning paths. Individual learners’ records are not available here.</p></div>
    </aside>`;
  }

  function accountControl() {
    if (user === 'guest') {
      return `<a class="sign-in-button" href="sign-in.html">${icon('user-round', 15)}<span>Sign in</span></a>`;
    }
    const [ic, text] = syncCopy[sync];
    const admin = user === 'admin';
    return `<div style="position:relative">
      <button type="button" class="account-button" aria-haspopup="menu" aria-expanded="false" aria-controls="account-menu"
        aria-label="Account: Sam Rivera${sync === 'synced' ? '' : ', ' + text}">
        <span class="account-avatar" aria-hidden="true">SR</span>
        <span class="sync-badge" data-sync="${sync}" aria-hidden="true">${icon(ic, 10)}</span>
      </button>
      <div class="menu-popover" id="account-menu" hidden>
        <div class="menu-header">
          <span class="menu-provider">Signed in with Google</span>
          <strong>Sam Rivera</strong><small>sam.rivera@example.org</small>
        </div>
        <p class="sync-line" data-sync="${sync}" role="status">${icon(ic, 15)}<span>${text}</span>${sync === 'error' ? '<button type="button" class="button button-quiet">Retry</button>' : ''}</p>
        <ul class="menu-list" role="menu" aria-label="Account">
          <li role="none"><a role="menuitem" class="menu-item" href="my-learning.html">${icon('book-marked')}My learning</a></li>
          <li role="none"><a role="menuitem" class="menu-item" href="paths.html#saved">${icon('bookmark')}Saved paths</a></li>
          <li role="none"><a role="menuitem" class="menu-item" href="account.html">${icon('settings')}Account &amp; preferences</a></li>
          ${admin ? `<li role="none" class="menu-separator"></li>
          <li role="none"><a role="menuitem" class="menu-item" href="admin-paths.html">${icon('shield')}Manage learning paths</a></li>
          <li role="none"><a role="menuitem" class="menu-item" href="admin-suggestion.html">${icon('inbox')}Path suggestions<span class="nav-count">3<span class="visually-hidden"> new</span></span></a></li>` : ''}
          <li role="none" class="menu-separator"></li>
          <li role="none"><button role="menuitem" type="button" class="menu-item" data-open-dialog="signout">${icon('log-out')}Sign out</button></li>
        </ul>
      </div>
    </div>`;
  }

  const main = document.querySelector('main');
  const layout = document.createElement('div');
  layout.className = 'layout';
  layout.innerHTML = `
    <div class="workspace-bar">
      <button type="button" class="menu-toggle" aria-label="Open navigation" aria-controls="course-sidebar" aria-expanded="false">${icon('menu', 22)}</button>
      <div class="workspace-controls">
        <button type="button" class="theme-toggle" role="switch" aria-label="Dark mode" aria-checked="${theme === 'dark'}">
          <span class="theme-track" aria-hidden="true"><span class="theme-thumb">${icon(theme === 'dark' ? 'moon' : 'sun', 14)}</span></span>
        </button>
        ${accountControl()}
      </div>
    </div>
    <div class="sidebar-backdrop" aria-hidden="true"></div>
    <div class="sidebar-drawer">
      <button type="button" class="drawer-close button" aria-label="Close navigation">${icon('x', 19)}</button>
      ${sidebarKind === 'admin' ? adminSidebar() : sidebarKind === 'none' ? '' : domainSidebar()}
    </div>`;
  if (sidebarKind === 'none') layout.style.gridTemplateColumns = 'minmax(0, 1fr)';
  main.parentNode.insertBefore(layout, main);
  layout.appendChild(main);
  main.id = 'main-content';
  main.classList.add('main');
  main.tabIndex = -1;
  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#main-content';
  skip.textContent = 'Skip to content';
  body.prepend(skip);

  // Screen states: ?state=x shows [data-when~="x"] and hides [data-unless~="x"].
  const state = params.get('state') || 'default';
  document.querySelectorAll('[data-when]').forEach((el) => { el.hidden = !el.dataset.when.split(' ').includes(state); });
  document.querySelectorAll('[data-unless]').forEach((el) => { if (el.dataset.unless.split(' ').includes(state)) el.hidden = true; });

  // Replace <i data-icon="name" data-size="16"></i> placeholders.
  document.querySelectorAll('i[data-icon]').forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, Number(el.dataset.size || 16));
  });

  // Theme toggle (mock): swap via query so screenshots stay deterministic.
  layout.querySelector('.theme-toggle').addEventListener('click', () => {
    params.set('theme', theme === 'dark' ? 'light' : 'dark');
    location.search = params.toString();
  });

  // Drawer (mirrors App.jsx behaviour at <=800px).
  const toggle = layout.querySelector('.menu-toggle');
  const setDrawer = (open) => {
    layout.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setDrawer(true));
  layout.querySelector('.drawer-close').addEventListener('click', () => setDrawer(false));
  layout.querySelector('.sidebar-backdrop').addEventListener('click', () => setDrawer(false));
  if (params.get('drawer') === 'open') setDrawer(true);

  // Account menu: menu-button pattern with Escape / outside click to close.
  const accountButton = layout.querySelector('.account-button[aria-haspopup]');
  if (accountButton) {
    const menu = document.getElementById('account-menu');
    const setMenu = (open) => {
      menu.hidden = !open;
      accountButton.setAttribute('aria-expanded', String(open));
      if (open) menu.querySelector('[role=menuitem]')?.focus({ preventScroll: true });
    };
    accountButton.addEventListener('click', () => setMenu(menu.hidden));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); accountButton.focus(); }
      if (!menu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        const items = [...menu.querySelectorAll('[role=menuitem]')];
        const i = items.indexOf(document.activeElement);
        items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
        e.preventDefault();
      }
    });
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !accountButton.contains(e.target)) setMenu(false);
    });
    if (params.get('menu') === 'open') setMenu(true);
  }

  // Simple dialog opener for mockups: [data-open-dialog="id"] shows <div data-dialog="id">.
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open-dialog]');
    const closer = e.target.closest('[data-close-dialog]');
    if (opener) {
      const d = document.querySelector(`[data-dialog="${opener.dataset.openDialog}"]`);
      if (d) { d.hidden = false; d.querySelector('h2')?.focus(); }
    }
    if (closer) closer.closest('[data-dialog]').hidden = true;
  });
  const dialog = params.get('dialog');
  if (dialog) {
    const d = document.querySelector(`[data-dialog="${dialog}"]`);
    if (d) d.hidden = false;
  }

  // Toggle buttons (save path, filter chips) for interactive feel.
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.save-toggle, .filter-chip');
    if (!t) return;
    const pressed = t.getAttribute('aria-pressed') === 'true';
    t.setAttribute('aria-pressed', String(!pressed));
    if (t.classList.contains('save-toggle')) {
      t.innerHTML = icon(pressed ? 'bookmark' : 'bookmark-check', 15) + (pressed ? 'Save' : 'Saved');
    }
  });
})();
