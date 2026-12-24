import a from './scenarios/a.js';
import b from './scenarios/b.js';
import c from './scenarios/c.js';
import { DESIGN_SCENARIOS } from './designs/index.js';
import { metrics } from '../lib/metrics.js';
import { lessonMeta } from '../lib/course.js';

// Each line has 14 fields, with " | " between them: lesson, title, brief, question, start step,
// best option (text, step, why), option that helps a little (text, step, why), bad option (text, why), take away.
// The steps name the diagrams of the lesson. The numbers come from the same steps.
const titles = { best: 'That’s the fix', ok: 'It helps, but not enough', bad: 'This does not solve it' };

export const scenarios = (lessons) => [a, b, c, DESIGN_SCENARIOS].flatMap((part) => part.trim().split('\n')).map((line) => {
  const [id, title, brief, ask, start, best, bestStep, bestWhy, ok, okStep, okWhy, bad, badWhy, takeaway] = line.split(' | ');
  const lesson = lessons[id], at = (step) => lesson.steps[step - 1];
  const values = (step) => Object.fromEntries(lesson.metrics.map((key) => {
    const { fmt, level } = metrics[key], v = at(step).metrics[key];
    return [key, [fmt(v), level?.(v) || 'none']];
  }));
  const option = (verdict, text, step, why) => ({ text, verdict, title: titles[verdict], why: [why], scene: `${id}/${step}`, values: values(step) });
  return {
    id: `s-${id}`, kind: 'incident', title, blurb: brief.split('. ')[0].replace(/\.?$/, '.'), lesson: id, level: lessonMeta(id).level || lesson.level, minutes: 2,
    legend: lesson.legend, gauges: lesson.metrics.map((key) => ({ key, label: metrics[key].label, icon: metrics[key].icon })),
    brief: [brief], ask, start: { scene: `${id}/${start}`, values: values(start) },
    options: [option('best', best, bestStep, bestWhy), option('ok', ok, okStep, okWhy), option('bad', bad, start, badWhy)],
    takeaway, see: `${id}/${bestStep}`,
  };
});
