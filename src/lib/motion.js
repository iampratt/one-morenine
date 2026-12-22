import { env } from '../views/env.js';

const reduced = () => env.fixed || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const resetSize = (el) => {
  clearTimeout(el.growTimer);
  el.style.height = el.style.overflow = el.style.transition = '';
};

// Animates an element from an old height to its new one.
export function growFrom(el, oldHeight) {
  resetSize(el);
  const height = el.offsetHeight;
  if (Math.abs(height - oldHeight) < 1 || reduced()) return Promise.resolve();
  return new Promise((done) => {
    el.style.height = `${oldHeight}px`;
    el.style.overflow = 'hidden';
    el.offsetHeight;
    el.style.transition = 'height 320ms cubic-bezier(0.2, 0.7, 0.2, 1)';
    el.style.height = `${height}px`;
    el.growTimer = setTimeout(() => { resetSize(el); done(); }, 360);
  });
}

function clipSides(box) {
  if (box.clipTimer) clearTimeout(box.clipTimer);
  else if (getComputedStyle(box).overflowX === 'visible') box.style.overflowX = 'clip';
  else return;
  box.clipTimer = setTimeout(() => { box.clipTimer = null; box.style.overflowX = ''; }, 650);
}

// Replaces the content of an element. The old content slides out and the new content slides in.
export function swap(el, html, direction = 0, { grow = false } = {}) {
  if (!el || el.swapHtml === html) return Promise.resolve();
  if (env.fixed) { el.innerHTML = html; return Promise.resolve(); }
  const box = el.parentElement, had = el.innerHTML.trim() !== '', height = el.offsetHeight;
  box.querySelectorAll(':scope > .swap-ghost').forEach((old) => old.remove());
  if (direction) clipSides(box);
  if (had && !reduced()) {
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const ghost = el.cloneNode(true), top = el.scrollTop;
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    ghost.classList.remove('swap-in');
    ghost.classList.add('swap-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.style.cssText = `top:${el.offsetTop}px;left:${el.offsetLeft}px;width:${el.offsetWidth}px;height:${height}px;overflow:hidden;--slide:${-direction * 36}px`;
    box.appendChild(ghost);
    ghost.scrollTop = top;
    setTimeout(() => ghost.remove(), 200);
  }
  resetSize(el);
  el.swapHtml = html;
  el.innerHTML = html;
  el.scrollTop = 0;
  el.style.setProperty('--slide', `${direction * 36}px`);
  el.classList.remove('swap-in');
  el.offsetWidth;
  el.classList.add('swap-in');
  return had || grow ? growFrom(el, height) : Promise.resolve();
}

// Restarts the short fade-in of an element.
export function freshen(el) {
  if (!el || env.fixed) return;
  el.classList.remove('is-fresh');
  el.offsetWidth;
  el.classList.add('is-fresh');
}
