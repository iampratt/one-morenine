import { LENSES_A } from './interview-lenses-a.js';
import { LENSES_B } from './interview-lenses-b.js';
import { DESIGN_LENSES } from './designs/index.js';
import { ROLE_TRACKS, MOCK_PROMPTS, LEVEL_RUBRICS, RED_FLAGS, BEHAVIORAL_PROMPTS } from './interview-hub.js';

export const LESSON_INTERVIEW_LENS = {
  ...LENSES_A,
  ...LENSES_B,
  ...DESIGN_LENSES,
};

export { ROLE_TRACKS, MOCK_PROMPTS, LEVEL_RUBRICS, RED_FLAGS, BEHAVIORAL_PROMPTS };
