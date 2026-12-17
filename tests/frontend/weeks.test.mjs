import assert from "node:assert/strict";
import test from "node:test";
import { currentWeek, reportWeek, weeksOfYear } from "../../frontend/src/utils/weeks.js";

test("ISO-året kan skilja sig från kalenderåret", () => {
  assert.deepEqual(currentWeek(new Date(2025, 11, 29)), { year: 2026, number: 1 });
  assert.deepEqual(currentWeek(new Date(2027, 0, 3)), { year: 2026, number: 53 });
  assert.deepEqual(currentWeek(new Date(2027, 0, 4)), { year: 2027, number: 1 });
});

test("Veckolistan ger rätt måndag vid månads- och årsskiften", () => {
  const weeks = weeksOfYear(2026);
  assert.equal(weeks.length, 53);
  assert.equal(weeks[0].monday, "2025-12-29");
  assert.equal(weeks[48].monday, "2026-11-30");
  assert.equal(weeks[52].monday, "2026-12-28");
  assert.equal(weeksOfYear(2027).length, 52);
});

test("Historik och veckoväljare visar samma vecka från måndag till söndag", () => {
  assert.equal(reportWeek("2026-12-14"), "Vecka 51 (14 dec.–20 dec.)");
  assert.equal(reportWeek("2026-11-30"), "Vecka 49 (30 nov.–6 dec.)");
  assert.equal(reportWeek("2025-12-29"), "Vecka 1 (29 dec.–4 jan.)");
  assert.equal(reportWeek("2026-12-28"), "Vecka 53 (28 dec.–3 jan.)");
  for (const week of weeksOfYear(2026))
    assert.equal(reportWeek(week.monday), week.label);
});
