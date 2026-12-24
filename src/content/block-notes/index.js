// What each part of a lesson diagram is, by lesson and part.
import one from './1.js';
import two from './2.js';
import three from './3.js';
import { DESIGN_NOTES } from '../designs/index.js';

export const blockNotes = { ...one, ...two, ...three, ...DESIGN_NOTES };
