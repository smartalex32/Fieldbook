import { clearSessionCookies } from '../auth/session.ts';
import { createLearningRoutes } from './learning.ts';
import { createPathRoutes } from './paths.ts';

export function platformRoutes() {
  return [createLearningRoutes({ clearSessionCookies }), createPathRoutes()];
}
