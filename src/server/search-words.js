// Splits text into words for the search. The index and each query use the same rules.
import { Gp as isCjk, Wp as cjkRuns, Zp as fold } from '../lib/search-text.js';

export function wordsIn(text) {
  const folded = fold(text), out = [];
  for (const [word] of folded.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
    if (!isCjk(word)) { out.push(word); continue; }
    // Chinese and Japanese have no spaces between words, so each pair of letters is a word.
    let from = 0;
    for (const run of word.matchAll(cjkRuns)) {
      const [letters] = run;
      if (run.index > from) out.push(word.slice(from, run.index));
      if (letters.length === 1) out.push(letters);
      for (let i = 0; i + 1 < letters.length; i++) out.push(letters.slice(i, i + 2));
      from = run.index + letters.length;
    }
    if (from < word.length) out.push(word.slice(from));
  }
  // "write-ahead" is also "writeahead".
  for (const [joined] of folded.matchAll(/[\p{L}\p{M}\p{N}]+(?:[-–/][\p{L}\p{M}\p{N}]+)+/gu)) if (!isCjk(joined)) out.push(joined.replace(/[-–/]/g, ''));
  return out;
}

export function stem(word) {
  if (word.length <= 4 || /\d/.test(word)) return word;
  const short = word.replace(/ies$/, 'y').replace(/(ing|ed|es|s|e)$/, '');
  return short.length >= 3 ? short : word;
}
