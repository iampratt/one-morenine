// The form of one design lesson. Everything about the lesson is in its own file; index.js gives the parts to the rest of the site.
import { panel } from '../helpers.js';

const scene = (side) => ({ entities: side ? { side } : {}, links: {}, flows: [] });
// Panels beside the diagram: text lines, or a chart (matrix, bars, seq, curve, stack). charts.js shows the fields of each chart.
export const card = (title, lines) => panel({}, title, lines, { icon: 'chart' });
export const chart = (kind, title, fields, lines = []) => panel({}, title, lines, { icon: 'chart', chart: kind, ...fields });
// step(name in the timeline, chapter, title, paragraphs, gauge values, panel, callout)
export const step = (short, chapter, title, body, metrics, side, callout) => ({ short, chapter, title, body, metrics, scene: scene(side), ...(callout && { callout: { kind: callout[0], text: callout[1] } }) });
export const recap = (points, when, metrics) => step('Recap', 'recap', 'Remember this', [`<ul>${points.map(([head, text]) => `<li><b>${head}</b> ${text}</li>`).join('')}</ul>`, when], metrics);
