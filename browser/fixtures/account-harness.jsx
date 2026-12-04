// Exercise the account module on its own while the application shell is integrated separately.
import React, { useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/styles.css';
import '../../docs/platform-design/mockups/platform.css';
import { usePlatform } from '../../src/learning-store/usePlatform.js';
import {
  AccountControl, AccountPage, GuestImport, SignInPage, useFieldbookTheme,
} from '../../src/platform/account/index.jsx';

const course = {
  id: 'radar', title: 'Radar', lessonsById: new Map([['first', {}], ['second', {}]]), assessments: new Map(),
};
const catalog = {
  courses: [course], domains: [{ id: 'sensors', title: 'Sensors and aerospace' }],
  coursesById: new Map([[course.id, course]]),
  readProgress: storage => JSON.parse(storage.getItem('fieldbook-course-progress')) ?? {},
};

function subscribe(listener) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

function Harness() {
  const platform = usePlatform(catalog);
  const { theme, setThemePreference } = useFieldbookTheme();
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const [route, query] = hash.split('?');
  return (
    <>
      <div className="workspace-bar">
        <div className="workspace-controls">
          <button type="button" onClick={() => setThemePreference(theme === 'dark' ? 'light' : 'dark')}>Toggle theme</button>
          <AccountControl platform={platform} hash={hash} />
        </div>
      </div>
      <main className="main">
        {route === '#sign-in' ? <SignInPage platform={platform} returnHash={new URLSearchParams(query).get('return')} />
          : route === '#account' ? <AccountPage platform={platform} catalog={catalog} />
            : <>
              <h1>Test catalog</h1>
              <p>Completed lessons: {platform.view.progress.radar?.length ?? 0}</p>
              <button type="button" disabled={!platform.accountStore}
                onClick={() => platform.accountStore.setComplete('radar', 'second', true)}>
                Complete a lesson
              </button>
            </>}
      </main>
      <GuestImport platform={platform} />
    </>
  );
}

createRoot(document.querySelector('#root')).render(<Harness />);
