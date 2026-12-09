import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '../../src/styles.css';
import App from '../../src/app/App.jsx';
import { readUpcomingCourses } from '../../src/app/landing/roadmap.js';
import { createCatalog } from '../../src/catalog.js';
import radar from '../../src/courses/radar/course.js';
import measurements from './measurements/course.js';
import { makeStressCourse } from './stress.js';

const data = new URLSearchParams(window.location.search).get('data');
const definitions = data === 'worst' || data === 'adversarial'
  ? [makeStressCourse(data === 'adversarial'), measurements]
  : data === 'empty' ? [] : data === 'single' ? [measurements] : [radar, measurements];
const catalog = createCatalog(definitions, { legacyCourseId: 'radar' });
const upcoming = data === 'planned' ? readUpcomingCourses(`
## Sensors, aerospace and physical systems
| future-monograph | Field Measurements | P1 | Planned | Basic arithmetic | Applied cases in measurement and calibration | None | Unassigned | Pending |
`) : [];

createRoot(document.getElementById('root')).render(<App catalog={catalog} upcoming={upcoming} />);
