import React, { useLayoutEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import FieldbookMark from '../components/FieldbookMark.jsx';
import ThemeButton from '../components/ThemeButton.jsx';
import { AccountControl } from '../platform/account/index.jsx';
import { landingSections } from './landing/sections.js';

export function SiteBrand() {
  return (
    <a className="site-brand" href="#" aria-label="Fieldbook">
      <FieldbookMark />
      <strong>Fieldbook</strong>
      <span className="site-domain">fieldbooks.dev</span>
    </a>
  );
}

export default function SiteHeader({ platform, hash, theme, setThemePreference, readingHref, signingIn, menuToggle, inert }) {
  const header = useRef(null);
  const isLanding = Boolean(readingHref);
  const startReading = isLanding && !platform.profile;

  useLayoutEffect(() => {
    const root = document.documentElement;
    const navbar = header.current;
    function measure() {
      root.style.setProperty('--site-header-height', navbar.offsetHeight + 'px');
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(navbar);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-header-height');
    };
  }, [isLanding]);

  return (
    <header className={'site-header' + (isLanding ? ' site-header-landing' : '')} ref={header} inert={inert}>
      <div className="site-container site-header-inner">
        <div className="site-header-start">
          {menuToggle}
          <SiteBrand />
        </div>
        <div className="site-header-actions">
          {!signingIn && (
            <a className="button button-primary button-large site-header-cta" href={startReading ? readingHref : '#learning'}
              aria-current={hash === '#learning' ? 'page' : undefined}>
              {startReading ? 'Start reading' : 'My learning'} <ArrowRight size={15} aria-hidden="true" />
            </a>
          )}
          <ThemeButton {...{ theme, setThemePreference }} />
          {!signingIn && <AccountControl platform={platform} hash={hash} />}
        </div>
        {!signingIn && <nav className="site-header-links" aria-label="Landing page">
          {landingSections.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={hash === '#' + id ? 'location' : undefined}>{label}</a>
          ))}
        </nav>}
      </div>
    </header>
  );
}
