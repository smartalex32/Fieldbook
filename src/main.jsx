import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import App from './app/App.jsx';
import { catalog } from './courses.js';

createRoot(document.getElementById('root')).render(<App catalog={catalog} />);
