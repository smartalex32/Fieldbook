import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '../../../src/styles.css';
import '../../../docs/platform-design/mockups/platform.css';
import { catalog } from '../../../src/courses.js';
import { usePlatform } from '../../../src/learning-store/usePlatform.js';
import { LearningPage, PathDetail, PathPage, PathsPage, SuggestPathPage } from '../../../src/platform/learner/index.jsx';

function LearnerFixture() {
  const platform = usePlatform(catalog);
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const navigate = () => setHash(window.location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  const route = hash.split('?')[0];
  const props = { platform, catalog };

  return <main className="main">
    {route === '#learning' || route === '#learning/assessments'
      ? <LearningPage {...props} historyOnly={route.endsWith('/assessments')} />
      : route === '#paths/suggest' ? <SuggestPathPage {...props} />
        : route === '#preview' ? <PathDetail {...props} preview path={{
          id: 'draft', status: 'draft', name: 'Draft preview', description: '', slug: 'draft-preview',
          courseIds: ['radar', 'unavailable-course'],
        }} />
          : route.startsWith('#path/') ? <PathPage {...props} slug={route.slice(6)} />
            : route === '#sign-in' ? <h1>Sign in</h1> : <PathsPage {...props} />}
  </main>;
}

document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
createRoot(document.getElementById('root')).render(<LearnerFixture />);
