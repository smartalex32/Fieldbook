import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '../../src/styles.css';
import App from '../../src/app/App.jsx';
import { createCatalog } from '../../src/catalog.js';
import radar from '../../src/courses/radar/course.js';
import measurements from './measurements/course.js';
import { makeStressCourse } from './stress.js';

const data = new URLSearchParams(window.location.search).get('data');
const definitions = data === 'worst' || data === 'adversarial'
  ? [makeStressCourse(data === 'adversarial'), measurements]
  : data === 'empty' ? [] : data === 'single' ? [measurements] : [radar, measurements];
const planned = data === 'planned' ? [{
  id: 'future-course',
  title: 'Field Measurements',
  discipline: 'signal-processing-sensing',
  summary: 'Applied cases in measurement and calibration',
  status: 'In development',
}] : [];
const catalog = createCatalog(definitions, { legacyCourseId: 'radar', planned });

createRoot(document.getElementById('root')).render(<App catalog={catalog} />);
