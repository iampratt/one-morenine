

export var blockAt = (e2, t2, n2 = {}) => ({ type: `block`, x: e2, y: t2, color: `blue`, glyph: `server`, ...n2 });
export var balancerAt = (e2, t2, n2 = {}) => ({ type: `block`, x: e2, y: t2, color: `orange`, glyph: `balancer`, label: [`Load`, `Balancer`], pills: `below`, ...n2 });
export var crowdAt = (e2, t2, n2, r2 = {}) => ({ type: `crowd`, ...e2, count: t2, label: n2, ...r2 });
export var ghostAt = (e2, t2, n2, r2, i2) => ({ type: `ghost`, x: e2, y: t2, s: n2, h: r2, label: i2 });
export var linkOf = (e2, t2, n2, r2 = {}) => ({ from: e2, to: t2, pts: n2, heads: `end`, ...r2 });
export var DEAD_STATE = { dead: 1, heat: 0, cpu: -1, tags: [{ text: `DOWN`, tone: `red`, icon: `alert` }] };
export var loadState = (e2) => ({ heat: 0, dead: 0, cpu: e2 });
export var zoneAt = (e2, t2, n2 = {}) => ({ type: `zone`, ...e2, label: t2, ...n2 });
export var panelAt = (e2, t2, n2, r2 = {}) => ({ type: `panel`, ...e2, title: t2, lines: n2, ...r2 });
export var dbAt = (e2, t2, n2 = {}) => ({ type: `db`, x: e2, y: t2, ...n2 });
