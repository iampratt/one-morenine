// Text helpers for the search: the server finds the matches, the browser marks them.
export var Hp = { ł: `l`, ı: `i`, ß: `ss`, đ: `d`, ø: `o`, æ: `ae`, œ: `oe`, ς: `σ`, ى: `ی`, ي: `ی`, ك: `ک`, ة: `ه` };
export var Up = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u;
export var Wp = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu;
export var Gp = (e2) => Up.test(e2);
export var Zp = (e2) => e2.normalize(`NFKD`).replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u065f\u0670\u200c]/g, ``).normalize(`NFC`).replace(/[’'‘`]/g, ``).toLowerCase().replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (e3) => String(e3.charCodeAt(0) & 15)).replace(/[łıßđøæœςىيكة]/g, (e3) => Hp[e3]);
export var rm = (e2) => String(e2).replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`).replace(/"/g, `&quot;`);
export function im(e2, t2) {
  let n2 = [];
  if (!t2 || !t2.size) return n2;
  for (let r3 of e2.matchAll(/[\p{L}\p{M}\p{N}’'‘`]+/gu)) t2.has(Zp(r3[0])) && n2.push([r3.index, r3.index + r3[0].length]);
  for (let r3 of t2) if (Gp(r3)) for (let t3 = e2.indexOf(r3); t3 >= 0; t3 = e2.indexOf(r3, t3 + 1)) n2.push([t3, t3 + r3.length]);
  n2.sort((e3, t3) => e3[0] - t3[0]);
  let r2 = [];
  for (let e3 of n2) {
    let t3 = r2[r2.length - 1];
    t3 && e3[0] <= t3[1] ? t3[1] = Math.max(t3[1], e3[1]) : r2.push([...e3]);
  }
  return r2;
}
export function am(e2, t2) {
  let n2 = ``, r2 = 0;
  for (let [i2, a2] of im(e2, t2)) n2 += `${rm(e2.slice(r2, i2))}<mark>${rm(e2.slice(i2, a2))}</mark>`, r2 = a2;
  return n2 + rm(e2.slice(r2));
}
export function om(e2, t2, n2 = 190) {
  let r2 = im(e2, t2)[0]?.[0] ?? -1;
  if (r2 < 0 || r2 < 60) return e2.length > n2 ? `${e2.slice(0, e2.lastIndexOf(` `, n2))}…` : e2;
  let i2 = e2.lastIndexOf(` `, r2 - 34);
  i2 = i2 < 0 ? 0 : i2 + 1;
  let a2 = e2.lastIndexOf(`. `, r2);
  a2 >= 0 && a2 + 2 > i2 && a2 + 2 <= r2 && (i2 = a2 + 2);
  let o2 = i2 + n2 < e2.length ? e2.lastIndexOf(` `, i2 + n2) : e2.length, s2 = e2.slice(i2, o2).replace(/^[\s·]+/, ``);
  return `${i2 ? `…` : ``}${s2}${o2 < e2.length ? `…` : ``}`;
}
