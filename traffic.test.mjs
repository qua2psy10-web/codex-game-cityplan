import test from "node:test";
import assert from "node:assert/strict";
import { streets, signal, advanceTraffic } from "./src/traffic.js";

const rush = { light: "auto", phase: 100, pop: 680 };
const line = Array.from({ length: 9 }, (_, i) => [i - 4, 0]);
test("bus follows the longest street, stops and turns back", () => {
  const f = streets(line);
  const visited = new Set(),
    stops = new Set();
  for (let i = 0; i < 900; i++) {
    advanceTraffic(f, { ...rush, pop: 0 }, 0.1);
    const b = f.cars[0];
    assert.ok(b.bus);
    visited.add(b.n.x);
    if (b.reason === "停車") stops.add(b.n.x);
  }
  assert.equal(visited.size, 9);
  assert.equal(stops.size, 3);
  assert.equal(streets(line.filter(([x]) => x !== 0)).route.length, 0);
});
test("pedestrians and avatar stop traffic, pause freezes it", () => {
  for (const avatar of [true, false]) {
    const f = streets(line);
    const state = { ...rush, pop: 0 };
    advanceTraffic(f, state, 0);
    const b = f.cars[0];
    const p = { x: b.x + Math.sin(b.angle) * 8, z: b.z, visible: true };
    advanceTraffic(f, state, 5, avatar ? [] : [p], avatar ? p : null);
    assert.equal(b.reason, "横断");
    const x = b.x;
    advanceTraffic(f, state, 0);
    assert.equal(b.x, x);
    advanceTraffic(f, state, 0.5);
    assert.notEqual(b.x, x);
  }
});
test("commuters queue, clear signals and thin out at night", () => {
  const roads = [];
  for (let x = -5; x <= 3; x++)
    for (let z = -5; z <= 4; z++)
      if ([-4, -1, 2].includes(x) || [-4, -1, 2].includes(z))
        roads.push([x, z]);
  for (let x = 4; x <= 7; x++) roads.push([x, 2]);
  const f = streets(roads);
  const reasons = new Set();
  for (let i = 0; i < 600; i++) {
    advanceTraffic(f, rush, 0.5);
    for (const c of f.cars) reasons.add(c.reason);
    const n = f.nodes.get("-1,-1");
    assert.ok(signal(n, 0, f.time) === "red" || signal(n, 1, f.time) === "red");
  }
  assert.ok(reasons.has("信号") && reasons.has("車列"));
  assert.ok(f.cars.every((c) => c.bus || c.turns > 60));
  const count = f.cars.length;
  advanceTraffic(f, { ...rush, light: "night" }, 1);
  assert.ok(f.cars.length < count);
});
