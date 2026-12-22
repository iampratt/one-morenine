// Dark-mode-aware SVG micro-charts rendered inside isometric stage panel() cards.
// Supports: bars, hockey, stack, curve, matrix, seq, pipeline.

const fmt = (v) => Math.round(v * 100) / 100;
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const approxW = (str, size = 10.5) => String(str ?? '').length * size * 0.62;

export function panelTheme(isDark) {
  return isDark
    ? {
        bg: '#161920',
        border: '#4f5563',
        divider: '#272b35',
        shadow: 'rgba(0,0,0,0.55)',
        title: '#9ea4b2',
        text: '#e4e7ee',
        muted: '#8d93a1',
        axis: '#6d7382',
        track: '#232732',
        okBg: '#17301e',
        okFg: '#89e097',
        warnBg: '#322610',
        warnFg: '#f5be62',
        badBg: '#3a1b1d',
        badFg: '#ff9e96',
        infoBg: '#16273c',
        infoFg: '#8cc5fa',
        violetBg: '#271e3f',
        violetFg: '#c7b0f7',
        tones: {
          green: '#5bc46d',
          amber: '#efb041',
          orange: '#e8834d',
          red: '#ee655c',
          blue: '#5ca7ea',
          violet: '#a98be8',
          teal: '#38b2a3',
          gray: '#7b8190',
          ink: '#d6dae2',
        },
        textTones: { green: '#5bc46d', amber: '#efb041', orange: '#e8834d', red: '#ff8a82', blue: '#5ca7ea', violet: '#b49af0', teal: '#38b2a3', gray: '#a3a9b7', ink: '#d6dae2' },
        stroke: '#0d0f14',
      }
    : {
        bg: '#fbf7f1',
        border: '#1d1b18',
        divider: '#e6ddd0',
        shadow: 'rgba(60,40,20,0.2)',
        title: '#6f6961',
        text: '#34302b',
        muted: '#655f56',
        axis: '#a59c90',
        track: '#efe6d8',
        okBg: '#dcefd2',
        okFg: '#24521c',
        warnBg: '#fbe5bd',
        warnFg: '#7c4c07',
        badBg: '#f8d5cf',
        badFg: '#8f2a22',
        infoBg: '#d6e5f6',
        infoFg: '#1f5388',
        violetBg: '#e7ddf5',
        violetFg: '#533991',
        tones: {
          green: '#7fc278',
          amber: '#efb041',
          orange: '#e8834d',
          red: '#e5534b',
          blue: '#5fa1de',
          violet: '#9c82d8',
          teal: '#3ea89b',
          gray: '#b5aca0',
          ink: '#34302b',
        },
        // Darker than the bar colours, so that small text is readable on paper.
        textTones: { green: '#2f6b25', amber: '#7c4c07', orange: '#8f3f10', red: '#a02c24', blue: '#1f5388', violet: '#533991', teal: '#1b5f56', gray: '#5f584f', ink: '#34302b' },
        stroke: '#1d1b18',
      };
}

export function measureChart(e) {
  switch (e.chart) {
    case 'hockey':
      return { w: 228, h: 96, pad: 22 };
    case 'bars': {
      const bars = e.bars || [];
      const lw = Math.max(40, ...bars.map((b) => approxW(b.label, 10.5))) + 14;
      const nw = Math.max(46, ...bars.map((b) => approxW(b.note || '', 10) + 12));
      return { w: lw + 184 + nw, h: bars.length * 19, pad: 12, lw, nw };
    }
    case 'stack': {
      const segs = e.segments || [];
      const rows = Math.ceil(segs.length / 2);
      return { w: 286, h: 40 + rows * 16 + (e.note ? 16 : 0), pad: 14 };
    }
    case 'curve': {
      const series = e.series || [];
      return { w: 276, h: 112 + (series.length > 1 ? 18 : 0), pad: 16 };
    }
    case 'matrix': {
      const rows = e.rows || [];
      const cols = (e.cols || []).length || Math.max(2, ...(rows.map((r) => r.cells?.length || 0)));
      const headW = Math.max(82, ...rows.map((r) => approxW(r.label, 9.6) + 14));
      return { w: Math.max(296, headW + cols * 94), h: 24 + rows.length * 36, pad: 12, headW };
    }
    case 'seq': {
      const actors = e.actors || [];
      const msgs = e.messages || [];
      return {
        w: Math.max(276, actors.length * 88 + 20),
        h: 30 + msgs.length * 24 + 8,
        pad: 12,
      };
    }
    case 'pipeline': {
      const stages = e.stages || [];
      const cardW = Math.max(78, ...stages.map((s) => Math.max(approxW(s.label, 9.4), approxW(s.value, 10.5)) + 16));
      return { w: Math.max(300, stages.length * cardW + Math.max(0, stages.length - 1) * 14 + 4), h: 68 + (e.note ? 16 : 0), pad: 14 };
    }
    default:
      return { w: 0, h: 0, pad: 0 };
  }
}

export function renderChart(e, x, y, w, h, m, isDark) {
  const th = panelTheme(isDark);
  switch (e.chart) {
    case 'hockey':
      return renderHockey(x, y, w, h - 14, e.marker ?? 0.7, th);
    case 'bars':
      return renderBars(x, y - 2, w, m.lw, e.bars || [], m.nw, th);
    case 'stack':
      return renderStack(x, y, w, e, th);
    case 'curve':
      return renderCurve(x, y, w, h, e, th);
    case 'matrix':
      return renderMatrix(x, y, w, e, th);
    case 'seq':
      return renderSeq(x, y, w, e, th);
    case 'pipeline':
      return renderPipeline(x, y, w, e, th);
    default:
      return '';
  }
}

function renderHockey(x, y, w, h, marker, th) {
  const fn = (u) => Math.min(1, 0.06 / Math.max(0.02, 1 - u));
  const px = (u) => x + u * w;
  const py = (v) => y + h - v * h;
  let path = '';
  for (let i = 0; i <= 60; i++) {
    const u = (i / 60) * 0.985;
    path += `${i ? 'L' : 'M'}${fmt(px(u))},${fmt(py(fn(u)))} `;
  }
  const ml = Math.min(0.985, marker);
  const mx = px(ml);
  const my = py(fn(ml));
  const col = marker >= 0.85 ? th.tones.red : marker >= 0.6 ? th.tones.amber : th.tones.green;
  return `
    <path d="M${fmt(x)},${fmt(y)} V${fmt(y + h)} H${fmt(x + w)}" fill="none" stroke="${th.axis}" stroke-width="1.2"/>
    <rect x="${fmt(px(0.8))}" y="${fmt(y)}" width="${fmt(px(1) - px(0.8))}" height="${fmt(h)}" fill="${th.tones.red}" opacity=".1"/>
    <path class="ch-line" d="${path}" fill="none" stroke="${th.text}" stroke-width="2" pathLength="100"/>
    <path d="M${fmt(mx)},${fmt(y + h)} V${fmt(my)}" stroke="${col}" stroke-width="1.4" stroke-dasharray="3 3"/>
    <circle class="ch-dot" cx="${fmt(mx)}" cy="${fmt(my)}" r="4.5" fill="${col}" stroke="${th.stroke}" stroke-width="1.4"/>
    <text x="${fmt(x)}" y="${fmt(y + h + 12)}" font-size="9" fill="${th.muted}">0%</text>
    <text x="${fmt(x + w)}" y="${fmt(y + h + 12)}" font-size="9" text-anchor="end" fill="${th.muted}">100% busy</text>
    <text x="${fmt(x + 4)}" y="${fmt(y + 9)}" font-size="9" fill="${th.muted}">latency</text>`;
}

function renderBars(x, y, w, lw, bars, nw, th) {
  const bw = Math.max(40, w - lw - nw);
  return bars
    .map((b, idx) => {
      const ry = y + idx * 19;
      const sx = x + lw + (b.from || 0) * bw;
      const sw = Math.max(3, ((b.to ?? 1) - (b.from || 0)) * bw);
      const fill = th.tones[b.tone || 'gray'] || th.tones.gray;
      return `
        <text x="${fmt(x)}" y="${fmt(ry + 12)}" font-size="10.2" font-weight="${b.bold ? 800 : 500}" fill="${th.text}">${esc(b.label)}</text>
        <rect x="${fmt(x + lw)}" y="${fmt(ry + 3)}" width="${fmt(bw)}" height="11" rx="3" fill="${th.track}"/>
        <rect class="ch-bar" style="--d:${idx * 55}ms" x="${fmt(sx)}" y="${fmt(ry + 3)}" width="${fmt(sw)}" height="11" rx="3" fill="${fill}" stroke="${th.stroke}" stroke-opacity=".5" stroke-width="1"/>
        <text x="${fmt(sx + sw + 6)}" y="${fmt(ry + 12)}" font-size="9.8" font-weight="800" fill="${th.text}">${esc(b.note || '')}</text>`;
    })
    .join('');
}

function renderStack(x, y, w, e, th) {
  const segs = e.segments || [];
  const total = segs.reduce((s, a) => s + (Number(a.value) || 0), 0) || 1;
  let cx = x;
  const barH = 22;
  const barSvg = segs
    .map((s, idx) => {
      const sw = Math.max(4, ((Number(s.value) || 0) / total) * w);
      const fill = th.tones[s.tone || 'blue'] || th.tones.blue;
      const left = cx;
      cx += sw;
      const showLbl = sw >= 38 && s.short;
      return `
        <rect class="ch-bar" style="--d:${idx * 65}ms" x="${fmt(left)}" y="${fmt(y)}" width="${fmt(Math.max(2, sw - (idx < segs.length - 1 ? 1.5 : 0)))}" height="${barH}" rx="4" fill="${fill}" stroke="${th.stroke}" stroke-opacity=".45" stroke-width="1"/>
        ${showLbl ? `<text x="${fmt(left + sw / 2)}" y="${fmt(y + 14.5)}" text-anchor="middle" font-size="9.2" font-weight="800" fill="#181715">${esc(s.short)}</text>` : ''}`;
    })
    .join('');

  const colW = w / 2;
  const legSvg = segs
    .map((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = x + col * colW;
      const ly = y + barH + 16 + row * 16;
      const fill = th.tones[s.tone || 'blue'] || th.tones.blue;
      return `
        <rect x="${fmt(lx)}" y="${fmt(ly - 8)}" width="9" height="9" rx="2.5" fill="${fill}" stroke="${th.stroke}" stroke-opacity=".45" stroke-width="0.9"/>
        <text x="${fmt(lx + 13)}" y="${fmt(ly)}" font-size="9.8" fill="${th.text}">${esc(s.label)}</text>`;
    })
    .join('');
  const noteY = y + barH + 16 + Math.ceil(segs.length / 2) * 16;
  return `${barSvg}${legSvg}${e.note ? `<text x="${fmt(x)}" y="${fmt(noteY)}" font-size="9.6" fill="${th.muted}">${esc(e.note)}</text>` : ''}`;
}

function renderCurve(x, y, w, h, e, th) {
  const series = e.series || [];
  const plotL = x + 32;
  const plotW = w - 40;
  const plotT = y + 6;
  const plotH = h - 28 - (series.length > 1 ? 16 : 0);
  const maxY = e.maxY ?? Math.max(1, ...series.flatMap((s) => (s.points || []).map((p) => p[1])));
  const maxX = e.maxX ?? Math.max(1, ...series.flatMap((s) => (s.points || []).map((p) => p[0])));
  const minX = e.minX ?? 0;
  const minY = e.minY ?? 0;
  const sx = (v) => plotL + ((v - minX) / Math.max(1e-6, maxX - minX)) * plotW;
  const sy = (v) => plotT + plotH - ((v - minY) / Math.max(1e-6, maxY - minY)) * plotH;

  let svg = `
    <line x1="${fmt(plotL)}" y1="${fmt(plotT)}" x2="${fmt(plotL)}" y2="${fmt(plotT + plotH)}" stroke="${th.axis}" stroke-width="1.2"/>
    <line x1="${fmt(plotL)}" y1="${fmt(plotT + plotH)}" x2="${fmt(plotL + plotW)}" y2="${fmt(plotT + plotH)}" stroke="${th.axis}" stroke-width="1.2"/>
    <line x1="${fmt(plotL)}" y1="${fmt(plotT + plotH / 2)}" x2="${fmt(plotL + plotW)}" y2="${fmt(plotT + plotH / 2)}" stroke="${th.divider}" stroke-width="1" stroke-dasharray="3 3"/>
    <text x="${fmt(plotL - 4)}" y="${fmt(plotT + 7)}" font-size="8.8" text-anchor="end" fill="${th.muted}">${esc(e.yMaxLabel ?? String(maxY))}</text>
    <text x="${fmt(plotL - 4)}" y="${fmt(plotT + plotH)}" font-size="8.8" text-anchor="end" fill="${th.muted}">${esc(e.yMinLabel ?? String(minY))}</text>
    <text x="${fmt(plotL)}" y="${fmt(plotT + plotH + 12)}" font-size="8.8" fill="${th.muted}">${esc(e.xMinLabel ?? String(minX))}</text>
    <text x="${fmt(plotL + plotW)}" y="${fmt(plotT + plotH + 12)}" font-size="8.8" text-anchor="end" fill="${th.muted}">${esc(e.xMaxLabel ?? String(maxX))}</text>`;

  if (e.xLabel) {
    svg += `<text x="${fmt(plotL + plotW / 2)}" y="${fmt(plotT + plotH + 12)}" font-size="8.8" text-anchor="middle" fill="${th.muted}">${esc(e.xLabel)}</text>`;
  }

  if (e.threshold != null) {
    const ty = sy(e.threshold);
    svg += `<line x1="${fmt(plotL)}" y1="${fmt(ty)}" x2="${fmt(plotL + plotW)}" y2="${fmt(ty)}" stroke="${th.tones.red}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    if (e.thresholdLabel) {
      svg += `<text x="${fmt(plotL + plotW - 2)}" y="${fmt(ty - 3)}" font-size="8.5" text-anchor="end" font-weight="700" fill="${th.textTones.red}">${esc(e.thresholdLabel)}</text>`;
    }
  }

  series.forEach((s, si) => {
    const col = th.tones[s.tone || (si === 0 ? 'green' : 'red')] || th.tones.blue;
    const pts = s.points || [];
    const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${fmt(sx(px))},${fmt(sy(py))}`).join(' ');
    svg += `<path class="ch-line" style="--d:${si * 120}ms" d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="100"${s.dashed ? ' stroke-dasharray="5 3.5"' : ''}/>`;
    if (pts.length) {
      const [lx, ly] = pts[pts.length - 1];
      svg += `<circle class="ch-dot" cx="${fmt(sx(lx))}" cy="${fmt(sy(ly))}" r="3.4" fill="${col}" stroke="${th.stroke}" stroke-width="1.1"/>`;
    }
  });

  if (series.length > 1) {
    const legY = plotT + plotH + 27;
    const stepW = w / series.length;
    series.forEach((s, si) => {
      const col = th.tones[s.tone || (si === 0 ? 'green' : 'red')] || th.tones.blue;
      const lx = x + si * stepW + 6;
      svg += `<line x1="${fmt(lx)}" y1="${fmt(legY - 3)}" x2="${fmt(lx + 14)}" y2="${fmt(legY - 3)}" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`;
      svg += `<text x="${fmt(lx + 18)}" y="${fmt(legY)}" font-size="9.5" font-weight="600" fill="${th.text}">${esc(s.label)}</text>`;
    });
  }
  return svg;
}

function renderMatrix(x, y, w, e, th) {
  const cols = e.cols || [];
  const rows = e.rows || [];
  const headW = Math.max(82, ...rows.map((r) => approxW(r.label, 9.6) + 14));
  const colW = (w - headW) / Math.max(1, cols.length);
  const toneBg = (t) =>
    t === 'good' || t === 'green'
      ? th.okBg
      : t === 'bad' || t === 'red'
        ? th.badBg
        : t === 'warn' || t === 'amber'
          ? th.warnBg
          : t === 'info' || t === 'blue'
            ? th.infoBg
            : t === 'violet'
              ? th.violetBg
              : th.track;
  const toneFg = (t) =>
    t === 'good' || t === 'green'
      ? th.okFg
      : t === 'bad' || t === 'red'
        ? th.badFg
        : t === 'warn' || t === 'amber'
          ? th.warnFg
          : t === 'info' || t === 'blue'
            ? th.infoFg
            : t === 'violet'
              ? th.violetFg
              : th.text;

  let svg = cols
    .map(
      (c, ci) =>
        `<text x="${fmt(x + headW + ci * colW + colW / 2)}" y="${fmt(y + 13)}" font-size="9.4" font-weight="800" text-anchor="middle" fill="${th.muted}">${esc(c)}</text>`
    )
    .join('');

  rows.forEach((r, ri) => {
    const ry = y + 22 + ri * 36;
    svg += `<text x="${fmt(x + 2)}" y="${fmt(ry + 19)}" font-size="9.6" font-weight="800" fill="${th.text}">${esc(r.label)}</text>`;
    (r.cells || []).forEach((cell, ci) => {
      const obj = typeof cell === 'string' ? { text: cell, tone: 'neutral' } : cell;
      const cx = x + headW + ci * colW + 2;
      svg += `
        <rect class="ch-bar" style="--d:${(ri * cols.length + ci) * 45}ms" x="${fmt(cx)}" y="${fmt(ry)}" width="${fmt(colW - 4)}" height="30" rx="6" fill="${toneBg(obj.tone)}" stroke="${th.divider}" stroke-width="1"/>
        <text x="${fmt(cx + (colW - 4) / 2)}" y="${fmt(ry + 19)}" font-size="9.5" font-weight="700" text-anchor="middle" fill="${toneFg(obj.tone)}">${esc(obj.text)}</text>`;
    });
  });
  return svg;
}

function renderSeq(x, y, w, e, th) {
  const actors = e.actors || [];
  const msgs = e.messages || [];
  const gap = w / Math.max(1, actors.length);
  const ax = (i) => x + gap * i + gap / 2;
  const topY = y + 22;
  const botY = topY + msgs.length * 24 + 6;

  let svg = actors
    .map((a, i) => {
      const px = ax(i);
      const bw = Math.min(76, gap - 8);
      return `
        <line x1="${fmt(px)}" y1="${fmt(topY)}" x2="${fmt(px)}" y2="${fmt(botY)}" stroke="${th.axis}" stroke-width="1.1" stroke-dasharray="3 3"/>
        <rect x="${fmt(px - bw / 2)}" y="${fmt(y)}" width="${fmt(bw)}" height="18" rx="5" fill="${th.track}" stroke="${th.border}" stroke-opacity=".55" stroke-width="1"/>
        <text x="${fmt(px)}" y="${fmt(y + 12.5)}" font-size="9.4" font-weight="800" text-anchor="middle" fill="${th.text}">${esc(a)}</text>`;
    })
    .join('');

  msgs.forEach((m, i) => {
    const my = topY + 18 + i * 24;
    const x1 = ax(m.from);
    const x2 = ax(m.to);
    const col = th.tones[m.tone || 'ink'] || th.text;
    const dir = x2 >= x1 ? 1 : -1;
    const lx = x1 === x2 ? x1 + 14 : (x1 + x2) / 2;
    if (x1 === x2) {
      svg += `<path class="ch-line" style="--d:${i * 120}ms" d="M${fmt(x1)},${fmt(my - 4)} h18 v10 h-16" fill="none" stroke="${col}" stroke-width="1.6" pathLength="100"/>`;
    } else {
      svg += `<line class="ch-line" style="--d:${i * 120}ms" x1="${fmt(x1)}" y1="${fmt(my)}" x2="${fmt(x2 - dir * 5)}" y2="${fmt(my)}" stroke="${col}" stroke-width="1.7" pathLength="100"${m.dashed ? ' stroke-dasharray="4 3"' : ''}/>`;
      svg += `<polygon points="${fmt(x2)},${fmt(my)} ${fmt(x2 - dir * 6)},${fmt(my - 3.3)} ${fmt(x2 - dir * 6)},${fmt(my + 3.3)}" fill="${col}"/>`;
    }
    svg += `<rect x="${fmt(lx - approxW(m.label, 8.8) / 2 - 4)}" y="${fmt(my - 13)}" width="${fmt(approxW(m.label, 8.8) + 8)}" height="11" rx="3" fill="${th.bg}"/>`;
    svg += `<text x="${fmt(lx)}" y="${fmt(my - 4.5)}" font-size="8.8" font-weight="700" text-anchor="middle" fill="${th.textTones[m.tone || 'ink'] || th.text}">${esc(m.label)}</text>`;
  });
  return svg;
}

function renderPipeline(x, y, w, e, th) {
  const stages = e.stages || [];
  const gap = 14;
  const sw = (w - gap * Math.max(0, stages.length - 1)) / Math.max(1, stages.length);
  const bh = 54;
  const svg = stages
    .map((s, i) => {
      const sx = x + i * (sw + gap);
      const fill = th.tones[s.tone || 'blue'] || th.tones.blue;
      const arrow =
        i < stages.length - 1
          ? `<path d="M${fmt(sx + sw + 2)},${fmt(y + bh / 2)} h${gap - 5} m-4,-3.5 l4,3.5 l-4,3.5" fill="none" stroke="${th.axis}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`
          : '';
      return `
        <rect class="ch-bar" style="--d:${i * 75}ms" x="${fmt(sx)}" y="${fmt(y)}" width="${fmt(sw)}" height="${bh}" rx="7" fill="${th.track}" stroke="${fill}" stroke-width="1.6"/>
        <rect x="${fmt(sx)}" y="${fmt(y)}" width="${fmt(sw)}" height="5" rx="3" fill="${fill}"/>
        <text x="${fmt(sx + sw / 2)}" y="${fmt(y + 22)}" font-size="9.4" font-weight="800" text-anchor="middle" fill="${th.text}">${esc(s.label)}</text>
        <text x="${fmt(sx + sw / 2)}" y="${fmt(y + 37)}" font-size="10.5" font-weight="800" text-anchor="middle" fill="${th.textTones[s.tone || 'blue'] || th.textTones.blue}">${esc(s.value)}</text>
        ${s.sub ? `<text x="${fmt(sx + sw / 2)}" y="${fmt(y + 49)}" font-size="8.2" text-anchor="middle" fill="${th.muted}">${esc(s.sub)}</text>` : ''}
        ${arrow}`;
    })
    .join('');
  return `${svg}${e.note ? `<text x="${fmt(x)}" y="${fmt(y + bh + 15)}" font-size="9.5" fill="${th.muted}">${esc(e.note)}</text>` : ''}`;
}
