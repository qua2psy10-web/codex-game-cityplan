const dirs = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const opposite = (a) => (a + 2) % 4;
const colors = [
  "#ff5342",
  "#ffc42c",
  "#fff8ed",
  "#39bffa",
  "#36d793",
  "#975de1",
];
export function period(state) {
  if (state.light !== "auto") return state.light;
  const t = state.phase;
  return t >= 92 && t < 110
    ? "rush"
    : t >= 36 && t < 86
      ? "night"
      : t >= 20 && t < 36
        ? "dusk"
        : "day";
}
export function signal(n, axis, time) {
  const t = (time + n.offset + axis * 7) % 14;
  return t < 5.6 ? "green" : t < 6.5 ? "amber" : "red";
}

export function streets(roads) {
  const nodes = new Map();
  for (const [x, z] of roads)
    nodes.set(x + "," + z, { x, z, offset: (x + z + 24) * 2 });
  let route = [];
  for (const n of nodes.values()) {
    n.next = dirs.map(([x, z]) => nodes.get([n.x + x, n.z + z].join()));
    n.exits = [0, 1, 2, 3].filter((i) => n.next[i]);
    n.junction = n.exits.length >= 3;
    for (const a of [0, 1]) {
      const [x, z] = dirs[a];
      if (nodes.has([n.x - x, n.z - z].join())) continue;
      const line = [];
      for (let p = n; p; p = nodes.get([p.x + x, p.z + z].join())) line.push(p);
      if (line.length >= 5 && line.length > route.length) route = line;
    }
  }
  const axis = route.length ? route[0].next.indexOf(route[1]) : -1;
  let last = -4;
  route.forEach((n, i) => {
    n.route = axis;
    if (
      i &&
      i < route.length - 1 &&
      !n.junction &&
      i - last >= 3 &&
      n.x !== 4
    ) {
      n.stop = true;
      last = i;
    }
  });
  const lanes = [];
  for (const n of nodes.values())
    if (!n.junction || n.route !== undefined)
      for (const a of n.exits) lanes.push({ n, a });
  // Distribute starting positions across the network, independently of tile insertion order.
  let seed = 53;
  for (let i = lanes.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
  }
  return { nodes, route, axis, lanes, cars: [], serial: 0, time: 0 };
}

// Each tile has an incoming and outgoing lane. Smoothly turn between
// their midpoints at the tile edges, including a U-turn at a terminus.
function pose(c) {
  const [dx, dz] = dirs[c.incoming],
    [ex, ez] = dirs[c.out];
  const t = c.s / 10,
    u = 1 - t,
    r = 1.65;
  const x0 = -5 * dx + r * dz,
    z0 = -5 * dz - r * dx;
  const x1 = 5 * ex + r * ez,
    z1 = 5 * ez - r * ex;
  const bend =
    c.incoming === c.out
      ? 10 / 3
      : c.incoming === opposite(c.out)
        ? 6.5
        : (5 - r * (dz * ex - dx * ez)) * 0.55;
  const point = (a, b, d, e) =>
    a * u * u * u +
    3 * (a + d * bend) * u * u * t +
    3 * (b - e * bend) * u * t * t +
    b * t * t * t;
  const tangent = (a, b, d, e) =>
    bend * (d * u * u + e * t * t) + 2 * u * t * (b - a - (e + d) * bend);
  c.x = c.n.x * 10 + point(x0, x1, dx, ex);
  c.z = c.n.z * 10 + point(z0, z1, dz, ez);
  c.angle = Math.atan2(tangent(x0, x1, dx, ex), tangent(z0, z1, dz, ez));
}
function enter(c, n, a) {
  c.n = n;
  c.incoming = a;
  const options = n.exits.filter((i) => i !== opposite(a));
  const through = options.filter((i) => n.next[i].exits.length > 1);
  const exits = through.length ? through : options;
  c.out = c.bus
    ? n.next[a]
      ? a
      : opposite(a)
    : exits.length
      ? exits[(c.id * 7 + c.turns++) % exits.length]
      : opposite(a);
  c.served = false;
}
function spawn(flow, bus) {
  const lanes = bus
    ? [...flow.lanes].sort(
        (l, r) =>
          Number(!!r.n.stop) - Number(!!l.n.stop) ||
          Math.abs(l.n.x) + Math.abs(l.n.z) - Math.abs(r.n.x) - Math.abs(r.n.z),
      )
    : flow.lanes;
  for (const { n, a } of lanes) {
    if (!bus && n.junction) continue;
    if (
      bus &&
      (n.route !== flow.axis || a % 2 !== flow.axis || !n.next[opposite(a)])
    )
      continue;
    if (flow.cars.some((c) => Math.hypot(c.x - n.x * 10, c.z - n.z * 10) < 8))
      continue;
    const id = flow.serial++;
    const c = {
      bus,
      id,
      s: 5,
      turns: 0,
      wait: 0,
      half: bus ? 3.15 : 1.8,
      color: bus ? "#00b6ac" : colors[id % colors.length],
    };
    enter(c, n, n.next[opposite(a)] ? a : opposite(a));
    pose(c);
    flow.cars.push(c);
    return true;
  }
  return false;
}
function drive(flow, c, dt, walkers) {
  c.reason = "";
  if (c.bus && c.n.stop && !c.served && c.s >= 5) {
    c.wait = 2;
    c.served = true;
  }
  if (c.wait > 0) {
    c.wait -= dt;
    c.reason = "停車";
    return;
  }
  const next = c.n.next[c.out];
  const [dx, dz] = dirs[c.out];
  let step = dt * (c.bus ? 5.6 : 7.4);
  function limit(gap, reason) {
    if (gap < step) {
      step = Math.max(0, gap);
      c.reason = reason;
    }
  }
  const line = 10 - c.s - c.half - 0.25;
  if (next.junction && line >= -1e-6) {
    if (signal(next, c.out % 2, flow.time) !== "green") limit(line, "信号");
    if (
      flow.cars.some(
        (o) =>
          o !== c &&
          (o.n === next ||
            (o.n.next[o.out] === next && 10 - o.s - o.half < 0.24)),
      )
    )
      limit(line, "車列");
  }
  for (const o of flow.cars) {
    if (o === c) continue;
    const distance =
      o.n === next && o.incoming === c.out
        ? 10 - c.s + o.s
        : o.n === c.n &&
            o.s > c.s &&
            (o.incoming === c.incoming || o.out === c.out)
          ? o.s - c.s
          : Infinity;
    limit(distance - o.half - c.half - 0.85, "車列");
  }
  for (const p of walkers) {
    const x = p.x - c.x,
      z = p.z - c.z;
    const ahead = x * dx + z * dz;
    if (ahead > 0 && Math.abs(x * dz - z * dx) < 1.65)
      limit(ahead - c.half - 1, "横断");
  }
  c.s += step;
  if (c.s >= 10) {
    c.s -= 10;
    enter(c, next, c.out);
  }
  pose(c);
}
export function advanceTraffic(flow, state, dt, people = [], avatar = null) {
  const mode = period(state);
  const density = { rush: 1, dusk: 0.8, day: 0.65, night: 0.27 }[mode];
  const count = Math.ceil(
    Math.min(36, flow.lanes.length * 0.24, state.pop / 30) * density,
  );
  if (flow.route.length && !flow.cars.some((c) => c.bus)) spawn(flow, true);
  const target = count + Number(flow.cars.some((c) => c.bus));
  while (flow.cars.length < target && spawn(flow, false)) {}
  while (flow.cars.length > target) flow.cars.pop();
  const walkers = people.filter((p) => p.visible);
  if (avatar) walkers.push(avatar);
  while (dt > 0) {
    const step = Math.min(dt, 0.05);
    flow.time += step;
    for (const c of flow.cars) drive(flow, c, step, walkers);
    dt -= step;
  }
}
