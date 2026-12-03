import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '../../src/styles.css';
import App from '../../src/app/App.jsx';
import { createCatalog } from '../../src/catalog.js';
import radar from '../../src/courses/radar/course.js';
import measurements from './measurements/course.js';

const catalog = createCatalog([radar, measurements], { legacyCourseId: 'radar' });

createRoot(document.getElementById('root')).render(<App catalog={catalog} />);
