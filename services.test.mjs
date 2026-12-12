import test from "node:test";
import assert from "node:assert/strict";
import { coverage, kinds, services } from "./src/services.js";
import { network, residents, advance, conversation } from "./src/residents.js";
const report = (tiles) => coverage(tiles, network({ tiles, lines: [] }).places);
test("connected homes benefit once, even with duplicate facilities", () => {
  const tiles = {
    "0,0": 2,
    "1,0": 2,
    "0,1": 1,
    "1,1": 1,
    "2,1": 1,
    "2,0": 10,
    "2,2": 10,
    "1,2": 11,
    "0,2": 12,
    "3,1": 13,
  };
  let r = report(tiles);
  assert.equal(r.capacity, 20);
  assert.equal(r.happiness, 14);
  assert.equal(r.taxRate, 0.15);
  assert.equal(r.upkeep, 80);
  assert.equal(r[10].active, 2);
  delete tiles["1,1"];
  r = report(tiles);
  assert.equal(r[10].homes, 0);
  assert.equal(r[11].active, 0);
  assert.equal(r.happiness, 3);
  assert.equal(r.taxRate, 0);
  assert.equal(r.upkeep, 80);
});
test("residents walk to all four facilities and return home", () => {
  const state = {
    tiles: {
      "0,0": 2,
      "0,1": 1,
      "1,1": 1,
      "2,1": 1,
      "3,1": 1,
      "0,2": 10,
      "1,2": 11,
      "2,2": 12,
      "3,2": 13,
    },
    lines: [],
    pop: 100,
    light: "auto",
  };
  const people = residents(state);
  for (const kind of kinds) {
    const p = people.find((p) => p.activity === services[kind].key);
    assert.ok(p);
    assert.ok(conversation(p, state, 90)[1]);
    let returned = false;
    for (let i = 0; i < 120; i++) {
      state.phase = i;
      advance([p], state);
      if (p.status === "帰宅中") returned = true;
    }
    assert(returned);
  }
});
