import { SYLLABUS_MODULES } from '../content/syllabus.js';

export var chapters = { setup: { label: `Setup`, tone: `sand` }, problem: { label: `Problem`, tone: `red` }, solution: { label: `Solution`, tone: `green` }, technique: { label: `Technique`, tone: `blue` }, tradeoff: { label: `Trade-off`, tone: `amber` }, insight: { label: `Insight`, tone: `violet` }, recap: { label: `Recap`, tone: `ink` } };
export var courseModules = SYLLABUS_MODULES;
export var allLessons = courseModules.flatMap((e2) => e2.lessons.map((t2, n2) => ({ ...t2, module: e2, index: n2 + 1, of: e2.lessons.length })));
export var lessonMeta = (e2) => allLessons.find((t2) => t2.id === e2);
export var nextLesson = (e2) => allLessons[allLessons.findIndex((t2) => t2.id === e2) + 1] || null;
