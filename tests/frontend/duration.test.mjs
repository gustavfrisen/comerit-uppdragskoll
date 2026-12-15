import assert from "node:assert/strict";
import { minutesOf, decimalHours, duration } from "../../frontend/src/utils/duration.js";

assert.equal(minutesOf(), 0);
assert.equal(minutesOf({ hours: "1", minutes: "05" }), 65);
assert.equal(minutesOf({ minutes: "59" }), 59);
assert.equal(minutesOf({ hours: "1.5" }), null);
for (const minutes of ["60", "99", "-1", "3,5", "1e2"])
  assert.equal(minutesOf({ minutes }), null);
assert.equal(duration(90), "1 h 30 min");
assert.equal(duration(20), "20 min");
assert.equal(decimalHours(20), 0.33);
for (let m = 0; m < 120; m++)
  assert.equal(Math.round(decimalHours(m) * 60), m);
