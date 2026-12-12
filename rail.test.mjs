import { plan, trainPosition, checkLine, starter, fares } from "./src/rail.js";
import assert from "node:assert/strict";
import test from "node:test";
test("trains wait at each platform and reverse on both axes", () => {
  for (const b of [
    [5, 0],
    [0, 5],
  ]) {
    const line = plan([0, 0], b);
    const end = line.length * 0.95 + 2;
    const at = (t) => trainPosition({ ...line, clock: t });
    assert.equal(at(0).distance, 2.5);
    assert.equal(at(2).distance, 2.5);
    assert.equal(at(end).distance, 47.5);
    assert.equal(at(end).dir, -1);
    assert.equal(at(end + 1).distance, 47.5);
    assert.equal(at(2 * end).distance, 2.5);
  }
});
test("routes preserve existing buildings and cannot overlap", () => {
  const line = plan([0, 0], [5, 0]);
  assert(checkLine(line, [line], {}));
  assert(checkLine(line, [], { "0,0": 2 }));
  assert.equal(checkLine(line, [], {}), "");
  assert(!plan([0, 0], [1, 1]));
  assert.equal(
    starter({ "0,-1": 2, "0,2": 2, "0,-4": 3, "0,-6": 5 }).length,
    0,
  );
});
test("each building contributes once per line", () => {
  assert.equal(fares(plan([0, 0], [2, 0]), { "1,1": 2 }), 5);
});
