import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createApi } from '../../src/api/client.js';
import { AdminPage } from '../../src/platform/admin/index.jsx';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '../../src/styles.css';
import '../../docs/platform-design/mockups/platform.css';

const courses = [
  { id: 'database', title: 'Database Engineering', lessons: [{ id: 'schema' }] },
  { id: 'systems', title: 'Distributed Systems', lessons: [{ id: 'consensus' }] },
  { id: 'math', title: 'Numerical Methods', lessons: [{ id: 'methods' }] },
];
const domains = [
  { id: 'software', title: 'Software', courses: courses.slice(0, 2) },
  { id: 'mathematics', title: 'Mathematics', courses: courses.slice(2) },
];
const catalog = {
  courses, domains, coursesById: new Map(courses.map(course => [course.id, course])),
  domainOf: course => domains.find(domain => domain.courses.includes(course)),
};
const fixture = new URLSearchParams(window.location.search);
const platform = {
  api: createApi(), configuration: {}, accountId: 'curator',
  profile: { roles: fixture.has('nonAdmin') ? [] : ['admin'] },
};
document.documentElement.dataset.theme = fixture.get('theme') ?? 'light';

function readRoute() {
  const [hash, search] = window.location.hash.slice(1).split('?');
  const [, view, id, preview] = hash.split('/');
  const page = view === 'suggestions' ? 'admin-suggestions'
    : preview ? 'admin-preview' : id ? 'admin-edit' : 'admin-paths';
  return { page, id, query: new URLSearchParams(search) };
}

function Fixture() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const read = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
      document.querySelector('main').focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  return <div className="layout">
    <div className="workspace-bar" aria-hidden="true" />
    <div className="sidebar-drawer"><aside className="sidebar">
      <a href="#admin/paths">Manage paths</a>
      <a href="#admin/suggestions">Suggestions</a>
    </aside></div>
    <main className="main" tabIndex={-1}>
      <AdminPage platform={platform} catalog={catalog} route={route} renderPathPreview={path => (
        <article aria-label="Learner path preview"><h1>{path.name}</h1><ol>
          {path.courseIds.map(id => <li key={id}>{catalog.coursesById.get(id).title}</li>)}
        </ol></article>
      )} />
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<Fixture />);
