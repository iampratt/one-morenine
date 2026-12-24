// Replaces the diagrams of a lesson with one system that grows from step to step.
import { STORIES as TRIAL } from './trial.js';
import { read } from './read.js';
import { BASICS } from './basics.js';
import { NETWORK } from './network.js';
import { DESIGN } from './design.js';
import { DATA } from './data.js';
import { OPERATIONS } from './operations.js';
import { CLIENT } from './client.js';
import { PIPELINES } from './pipelines.js';
import { MODELS } from './models.js';
import { AI } from './ai.js';
import { CUSTOMER } from './customer.js';
import { CASES } from './cases.js';
import { ENTERPRISE } from './enterprise.js';
import { JUDGMENT } from './judgment.js';
import { ADDITIONS_A } from './additions-a.js';
import { ADDITIONS_B } from './additions-b.js';
import { DESIGN_STORIES } from '../designs/index.js';

const TEXTS = { ...ENTERPRISE, ...JUDGMENT, ...CUSTOMER, ...CASES, ...AI, ...CLIENT, ...PIPELINES, ...MODELS, ...DATA, ...OPERATIONS, ...DESIGN, ...BASICS, ...NETWORK, ...ADDITIONS_A, ...ADDITIONS_B, ...DESIGN_STORIES };
export const STORIES = { ...TRIAL, ...Object.fromEntries(Object.entries(TEXTS).map(([id, text]) => [id, read(id, text)])) };

const merge = (base, changes) => ({ ...base, ...changes });

export function tellStories(lessons) {
  for (const [id, story] of Object.entries(STORIES)) {
    const steps = lessons[id].steps, on = new Set(), parts = { ...story.parts }, links = { ...story.links };
    if (steps.length !== story.steps.length) throw new Error(`${id}: the story has ${story.steps.length} steps, the lesson has ${steps.length}`);
    story.steps.forEach(({ add = '', drop = '', keep = {}, set = {}, flows = [] }, i) => {
      for (const k of drop.split(' ')) on.delete(k);
      for (const k of add.split(' ').filter(Boolean)) on.add(k);
      for (const [k, v] of Object.entries(keep)) { const at = parts[k] ? parts : links; if (v) at[k] = merge(at[k], v); else delete at[k]; }
      const scene = { entities: {}, links: {}, flows: flows.map(([route, kind, rate, tag, bounce]) => ({ route: route.split(' '), kind, rate, ...(tag && { tag }), ...(bounce && { bounce: true }) })) };
      for (const k of on) scene.entities[k] = merge(parts[k], set[k]);
      for (const [k, l] of Object.entries(links)) if (on.has(l.from) && on.has(l.to)) scene.links[k] = { ...l, pts: [l.from, l.to], ...set[k] };
      for (const [k, e] of Object.entries(steps[i].scene.entities)) if (e.type === 'panel') scene.entities[`panel-${k}`] = merge(e, story.panel);
      for (const k of [...Object.keys(set), ...flows.flatMap((f) => f[0].split(' '))]) if (!scene.entities[k] && !scene.links[k]) throw new Error(`${id}/${i + 1}: "${k}" is not in the diagram`);
      steps[i].scene = scene;
    });
  }
}
