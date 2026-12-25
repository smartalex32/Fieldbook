import { applicationLabs } from './applications/registry.js';
import { foundationLabs } from './foundations/registry.js';

export const labs = { ...foundationLabs, ...applicationLabs };
