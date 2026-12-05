import { hardwareModels } from './hardware-models.js';
import { processingModels } from './processing-models.js';
import { verificationModels } from './verification-models.js';
import { applicationModels } from './application-models.js';

export const lessonModels = {
  ...hardwareModels,
  ...processingModels,
  ...verificationModels,
  ...applicationModels,
};
