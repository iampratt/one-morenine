import { FOUNDATIONS_OVERRIDES_LESSONS } from './module-foundations-overrides.js';
import { OS_LESSONS } from './module-os.js';
import { NET_LESSONS } from './module-net.js';
import { LLD_LESSONS } from './module-lld.js';
import { DB_INT_LESSONS } from './module-db-int.js';
import { SECURITY_OPS_LESSONS } from './module-security-ops.js';
import { CLIENT_LESSONS } from './module-client.js';
import { DATA_LESSONS } from './module-data.js';
import { AI_INFRA_LESSONS } from './module-ai-infra.js';
import { AI_APPS_LESSONS } from './module-ai-apps.js';
import { AI_AGENTS_LESSONS } from './module-ai-agents.js';
import { INTEGRATIONS_LESSONS } from './module-integrations.js';
import { CLOUD_LESSONS } from './module-cloud.js';
import { FDE_LESSONS } from './module-fde.js';
import { SYSTEMS_LESSONS } from './module-systems.js';
import { FAANG_LESSONS } from './module-faang.js';
import { CAPSTONES_LESSONS } from './module-capstones.js';
import { AI_ERA_LESSONS } from './module-ai-era.js';
import { ADDITIONS_A_LESSONS } from './module-additions-a.js';
import { ADDITIONS_B_LESSONS } from './module-additions-b.js';
import { DESIGN_LESSONS } from './designs/index.js';
import { EXTRA_METRICS } from './metrics.js';

import { SYLLABUS_MODULES, TRACK_LABELS, LESSON_ID_MIGRATIONS } from './syllabus.js';
export { SYLLABUS_MODULES, TRACK_LABELS, LESSON_ID_MIGRATIONS };

// Kept for backward compatibility if anything inspects flat module list
export const EXTRA_MODULES = SYLLABUS_MODULES;

export const EXTRA_LESSONS = {
  ...FOUNDATIONS_OVERRIDES_LESSONS,
  ...OS_LESSONS,
  ...NET_LESSONS,
  ...LLD_LESSONS,
  ...DB_INT_LESSONS,
  ...SECURITY_OPS_LESSONS,
  ...CLIENT_LESSONS,
  ...DATA_LESSONS,
  ...AI_INFRA_LESSONS,
  ...AI_APPS_LESSONS,
  ...AI_AGENTS_LESSONS,
  ...INTEGRATIONS_LESSONS,
  ...CLOUD_LESSONS,
  ...FDE_LESSONS,
  ...SYSTEMS_LESSONS,
  ...FAANG_LESSONS,
  ...CAPSTONES_LESSONS,
  ...AI_ERA_LESSONS,
  ...ADDITIONS_A_LESSONS,
  ...ADDITIONS_B_LESSONS,
  ...DESIGN_LESSONS,
};

export { EXTRA_METRICS };
