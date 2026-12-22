// Gives a diagram more height, so that each name has free space below its block. Lines keep their direction.
const point = (x, y, k) => { const u = x + y, v = (x - y) * k; return [(u + v) / 2, (u - v) / 2]; };
export function spreadScene(scene, k) {
  const entities = Object.fromEntries(Object.entries(scene.entities).map(([id, e]) => {
    if (e.type === 'panel' || e.type === 'ring') return [id, e];
    if (e.x0 !== undefined) {
      const cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2, [x, y] = point(cx, cy, k), zone = e.type === 'zone' ? (k - 1) / 2 + 1 : 1;
      return [id, { ...e, x0: x + (e.x0 - cx) * zone, x1: x + (e.x1 - cx) * zone, y0: y + (e.y0 - cy) * zone, y1: y + (e.y1 - cy) * zone }];
    }
    if (e.tray) { // The middle of a tray moves, not its first dot.
      const { n = 4, gap = 0.7, dir = [1, 0] } = e, half = Math.max(0, n - 1) * gap / 2, dx = dir[0] * half, dy = dir[1] * half, [x, y] = point(e.x + dx, e.y + dy, k);
      return [id, { ...e, x: x - dx, y: y - dy }];
    }
    const [x, y] = point(e.x, e.y, k);
    return [id, { ...e, x, y }];
  }));
  const links = Object.fromEntries(Object.entries(scene.links || {}).map(([id, l]) => [id, { ...l, pts: l.pts.map((p) => (Array.isArray(p) && p.every((n) => typeof n === 'number') ? point(...p, k) : p)) }]));
  return { ...scene, entities, links };
}
// Moves parts of a diagram by a number of pixels to the right and down.
export function moveParts(scene, moves) {
  const entities = { ...scene.entities };
  for (const [id, [right, down]] of Object.entries(moves)) {
    const e = entities[id], dx = right / 28 + down / 14, dy = right / 28 - down / 14;
    if (e) entities[id] = e.x0 !== undefined ? { ...e, x0: e.x0 + dx, x1: e.x1 + dx, y0: e.y0 + dy, y1: e.y1 + dy } : { ...e, x: e.x + dx, y: e.y + dy };
  }
  return { ...scene, entities };
}
