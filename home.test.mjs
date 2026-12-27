import test from "node:test";
import assert from "node:assert/strict";
import {
  canPlace,
  starterRoom,
  routeTo,
  cellAt,
  cellPos,
  chooseHouse,
} from "./src/home.js";
test("only residences are suggested, preferring the waterfront", () => {
  assert.deepEqual(chooseHouse({ "0,4": 1, "0,1": 2, "1,3": 2 }), [1, 3]);
  assert.equal(chooseHouse({ "0,1": 3 }), undefined);
});
test("floor picking and walking respect walls and furniture", () => {
  const layout = starterRoom();
  for (let i = 0; i < 12; i++) {
    const { x, z } = cellPos(i);
    assert.equal(cellAt(x, z), i);
  }
  assert.equal(cellAt(7, 0), -1);
  assert.deepEqual(routeTo(layout, 10, 7), [6, 7]);
  assert.equal(routeTo(layout, 10, 1), null);
  assert.equal(routeTo(layout, 7, 8), null);
});
test("decorating keeps the entrance and walking path clear", () => {
  const layout = starterRoom();
  assert.equal(canPlace(layout, 10), false);
  assert.equal(canPlace(layout, 6), false);
  assert.equal(canPlace(layout, 7), true);
  layout[7] = "lamp";
  layout[9] = "lamp";
  assert.equal(canPlace(layout, 6), false);
  layout[0] = "";
  assert.equal(canPlace(layout, 0), true);
});
