// Stage enhancements: Guided Auto-Play ("Watch"), playback speed, and click-to-inspect entity chip.

const SPEEDS = [0.75, 1, 1.5, 2];

const stepWordCount = (step) => {
  if (!step) return 45;
  const raw = [...(step.body || []), step.callout?.text || ''].join(' ').replace(/<[^>]+>/g, ' ');
  return Math.max(20, raw.trim().split(/\s+/).filter(Boolean).length);
};

// Calm reading dwell (ms) at 1x speed: base 2.2s + ~210 wpm reading pace, clamped [4.5s, 11s].
const stepDwellMs = (step, speed) => {
  const words = stepWordCount(step);
  const base = Math.max(4500, Math.min(11000, 2200 + words * 115));
  return Math.round(base / speed);
};

export function createAutoPlay({ getLesson, getStep, goTo, onState, onTick, bar }) {
  let playing = false;
  let speedIdx = 1; // 1x default
  let timer = null;
  let raf = null;
  let startedAt = 0;
  let dwell = 6000;

  const speed = () => SPEEDS[speedIdx];

  const clearTimers = () => {
    if (timer) clearTimeout(timer);
    if (raf) cancelAnimationFrame(raf);
    timer = null;
    raf = null;
    bar.style.setProperty('--watch-p', '0');
  };

  const paintProgress = () => {
    if (!playing) return;
    const p = Math.max(0, Math.min(1, (performance.now() - startedAt) / dwell));
    bar.style.setProperty('--watch-p', p.toFixed(3));
    onTick?.(p, Math.ceil((dwell * (1 - p)) / 1000));
    if (p < 1) raf = requestAnimationFrame(paintProgress);
  };

  const scheduleCurrent = () => {
    clearTimers();
    const lesson = getLesson();
    if (!lesson || !playing) return;
    const idx = getStep();
    const st = lesson.steps[idx];
    dwell = stepDwellMs(st, speed());
    startedAt = performance.now();
    raf = requestAnimationFrame(paintProgress);
    timer = setTimeout(() => {
      if (!playing) return;
      const cur = getStep();
      if (cur < lesson.steps.length - 1) {
        goTo(lesson.id, cur + 1, { fromAuto: true });
      } else {
        stop();
      }
    }, dwell);
  };

  const stop = () => {
    if (!playing) return;
    playing = false;
    clearTimers();
    document.documentElement.classList.remove('is-watching');
    onState?.({ playing: false, speed: speed() });
  };

  const start = () => {
    const lesson = getLesson();
    if (!lesson) return;
    playing = true;
    document.documentElement.classList.add('is-watching');
    // If already on the final step, restart calmly from step 1
    if (getStep() >= lesson.steps.length - 1) {
      goTo(lesson.id, 0, { fromAuto: true });
    }
    onState?.({ playing: true, speed: speed() });
    scheduleCurrent();
  };

  const toggle = () => (playing ? stop() : start());

  const cycleSpeed = (delta = 1) => {
    speedIdx = (speedIdx + delta + SPEEDS.length) % SPEEDS.length;
    onState?.({ playing, speed: speed() });
    if (playing) scheduleCurrent();
  };

  const onStepChange = (fromAuto) => {
    if (!playing) return;
    if (!fromAuto) {
      stop();
    } else {
      scheduleCurrent();
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (!playing) return;
    if (document.hidden) clearTimers();
    else scheduleCurrent();
  });

  return {
    toggle,
    start,
    stop,
    cycleSpeed,
    onStepChange,
    isPlaying: () => playing,
    getSpeed: speed,
  };
}

export function attachEntityInspector(stageHost, getScene, icons) {
  let card = null;
  let activeId = null;

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const close = () => {
    if (card) card.remove();
    card = null;
    activeId = null;
  };

  const describe = (id, ent) => {
    const rawTitle = Array.isArray(ent.label) ? ent.label.join(' ') : ent.label || id;
    const sub = ent.sub || '';
    const inspect = ent.inspect || '';
    const tagText = (ent.tags || []).map((t) => t.text).filter(Boolean).slice(0, 3);
    const kindMap = {
      block: 'Service / Component',
      db: 'Data Store',
      device: 'Client / Endpoint',
      queue: 'Buffer / Queue',
      crowd: 'Traffic / Users',
      ghost: 'Planned / Replaced',
    };
    const fallbackNote =
      ent.dead
        ? 'Currently unreachable or stopped in this step.'
        : ent.heat >= 0.7
          ? 'Under heavy load or acting as the bottleneck here.'
          : ent.cpu >= 0
            ? `Running around ${Math.round(ent.cpu * 100)}% utilization in this step.`
            : sub
              ? `Role: ${sub}.`
              : 'Active part of the system topology for this step.';
    return {
      title: rawTitle,
      kind: kindMap[ent.type] || 'Component',
      note: inspect || fallbackNote,
      tags: tagText,
      icon: icons(ent.glyph || (ent.type === 'db' ? 'database' : ent.type === 'device' ? 'smartphone' : ent.type === 'queue' ? 'inbox' : 'box')),
    };
  };

  const onClick = (ev) => {
    if (ev.target.closest('.node-tip') || stageHost.classList.contains('is-inspect')) return;
    const target = ev.target.closest('.ent[data-id]');
    if (!target) {
      close();
      return;
    }
    const id = target.dataset.id;
    if (activeId === id) {
      close();
      return;
    }
    const sc = getScene();
    const ent = sc?.entities?.[id];
    if (!ent || ent.type === 'zone' || ent.type === 'panel' || ent.type === 'ring') {
      close();
      return;
    }
    close();
    activeId = id;
    const info = describe(id, ent);
    card = document.createElement('div');
    card.className = 'node-tip';
    card.setAttribute('role', 'status');
    card.innerHTML = `
      <div class="node-tip__head">
        <span class="node-tip__ico">${info.icon}</span>
        <div>
          <div class="node-tip__title">${esc(info.title)}</div>
          <div class="node-tip__kind">${esc(info.kind)}</div>
        </div>
        <button class="node-tip__x" type="button" aria-label="Dismiss">×</button>
      </div>
      <p class="node-tip__body">${esc(info.note)}</p>
      ${info.tags.length ? `<div class="node-tip__tags">${info.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
    `;
    card.querySelector('.node-tip__x').onclick = () => { close(); target.focus?.({ preventScroll: true }); };
    stageHost.closest('.stage')?.appendChild(card);
  };

  stageHost.addEventListener('click', onClick);
  return { close };
}
