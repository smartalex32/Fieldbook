import React from 'react';
import { ArrowLeft, ArrowLeftRight, BookMarked, LayoutGrid, MessageSquare, Route } from 'lucide-react';
import { SidebarBrand } from '../app/navigation.jsx';
import { signInHref } from './account/session.js';

const navigation = [
  { href: '#courses', title: 'Catalog', Icon: LayoutGrid, pages: ['catalog', 'domain'] },
  { href: '#learning', title: 'My learning', Icon: BookMarked, pages: ['learning', 'learning-history'] },
  { href: '#paths', title: 'Learning paths', Icon: Route, pages: ['paths', 'path', 'suggest-path'] },
];

export function PrimaryNav({ platform, route, onSelect }) {
  if (platform.configuration === undefined) return null;
  return (
    <nav className="primary-navigation" aria-label="Fieldbook">
      <ul className="primary-nav">
        {navigation.filter(item => item.href !== '#paths' || platform.configuration).map(({ href, title, Icon, pages }) => (
          <li key={href}>
            <a className="primary-link" href={href} onClick={onSelect}
              aria-current={pages.includes(route.page) ? 'page' : undefined}>
              <Icon size={16} aria-hidden="true" /><span>{title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function GuestNote({ platform, hash, onSelect }) {
  if (platform.profile || platform.sessionUnavailable || !platform.configuration?.guestAccess || !platform.configuration.providers.length) return null;
  return <p className="sidebar-note">
    Your progress is saved in this browser. <a href={signInHref(hash)} onClick={onSelect}>Sign in</a> to keep it across devices.
  </p>;
}

export function AdminSidebar({ route, onSelect }) {
  const activeSuggestions = route.page === 'admin-suggestions';
  const transfers = route.page === 'admin-paths' && route.query.has('transfer');
  return (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      <nav className="sidebar-scroll domain-nav" aria-labelledby="admin-nav-label">
        <a className="primary-link" href="#courses" onClick={onSelect}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to catalog
        </a>
        <h2 className="sidebar-label" id="admin-nav-label">Administration</h2>
        <ul className="primary-nav">
          <li><a className="primary-link" href="#admin/paths" onClick={onSelect}
            aria-current={!activeSuggestions && !transfers ? 'page' : undefined}>
            <Route size={16} aria-hidden="true" /><span>Learning paths</span>
          </a></li>
          <li><a className="primary-link" href="#admin/suggestions" onClick={onSelect}
            aria-current={activeSuggestions ? 'page' : undefined}>
            <MessageSquare size={16} aria-hidden="true" /><span>Suggestions</span>
          </a></li>
          <li><a className="primary-link" href="#admin/paths?transfer=1" onClick={onSelect}
            aria-current={transfers ? 'page' : undefined}>
            <ArrowLeftRight size={16} aria-hidden="true" /><span>Import &amp; export</span>
          </a></li>
        </ul>
      </nav>
      <p className="sidebar-note">Individual learners’ records are private.</p>
    </aside>
  );
}
