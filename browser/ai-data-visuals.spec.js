import { catalog } from '../src/courses.js';
import { checkNarrowVisuals } from './fixtures/narrow-visuals.js';

// The other courses in this domain join once their visuals are rebuilt.
const rebuilt = ['ai-ml', 'generative-ai-agentic-systems', 'data-engineering', 'data-visualization-analysis'];
const domain = catalog.domains.find(item => item.courses.some(course => course.id === 'ai-ml'));

checkNarrowVisuals({ ...domain, courses: domain.courses.filter(course => rebuilt.includes(course.id)) });
