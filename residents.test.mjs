import test from "node:test";
import assert from "node:assert/strict";
import { residents, advance, conversation } from "./src/residents.js";
function town() {
  return {
    tiles: {
      "0,0": 2,
      "0,1": 1,
      "1,1": 1,
      "2,1": 1,
      "3,1": 1,
      "1,0": 4,
      "2,0": 3,
      "3,0": 5,
    },
    lines: [
      {
        cells: [
          [2, 1],
          [5, 1],
        ],
      },
    ],
    light: "auto",
    pop: 100,
    phase: 0,
    lifeTime: 0,
  };
}
test("only accessible destinations are visited", () => {
  const state = town();
  const people = residents(state);
  assert.deepEqual(
    people.map((p) => p.activity),
    ["work", "shop", "station", "park", "play", "work"],
  );
  delete state.tiles["1,1"];
  assert(residents(state).every((p) => p.activity === "stroll"));
  delete state.tiles["0,1"];
  assert.equal(residents(state).length, 0);
});
test("morning commute, afternoon play, return home and repeat", () => {
  const state = town(),
    people = residents(state);
  state.phase = 94;
  advance(people, state);
  assert.equal(people[0].status, "出勤中");
  const before = people[0].x;
  advance(people, state);
  assert.equal(people[0].x, before);
  const activities = new Set();
  for (let t = 0; t < 120; t += 0.25) {
    state.phase = t;
    advance(people, state);
    for (const p of people.filter((p) => p.visible)) {
      assert(Number.isFinite(p.x + p.z));
      assert(conversation(p, state, 90)[0]);
      activities.add(p.status);
    }
  }
  for (const status of [
    "駅で電車待ち",
    "買い物中",
    "公園で遊んでいる",
    "帰宅中",
  ])
    assert(activities.has(status), status);
  state.phase = 62;
  advance(people, state);
  assert(people.every((p) => !p.visible));
});
test("fixed lighting keeps walking and old towns scale to population", () => {
  const state = town();
  state.light = "day";
  const people = residents(state);
  advance(people, state);
  const before = people[0].z;
  state.lifeTime = 1;
  advance(people, state);
  assert.notEqual(people[0].z, before);
  state.pop = 0;
  assert.equal(residents(state).length, 0);
});
