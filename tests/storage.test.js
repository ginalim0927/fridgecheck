import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LOCALSTORAGE_KEY,
  calculateDeadline,
  calculatePackageDeadline,
  getDaysRemaining,
  getCountdownLabel,
  getUrgencyLevel,
  isValidStartingDate,
  sortItemsByUrgency,
  getSummary,
  parseInventory,
} from "../src/storage.js";

test("uses the agreed LocalStorage key", () => {
  assert.equal(LOCALSTORAGE_KEY, "fridgecheck_inventory");
});

test("calculates the recommended storage deadline by adding the storage duration to the storage date", () => {
  // Cooked meat or poultry: cooked on 2026-12-01 with a conservative
  // storage duration of 3 days → deadline 2026-12-04.
  const deadline = calculateDeadline(new Date(2026, 11, 1), 3);
  assert.equal(deadline.getFullYear(), 2026);
  assert.equal(deadline.getMonth(), 11);
  assert.equal(deadline.getDate(), 4);
});

test("uses a manually entered package date directly as the deadline without inventing a duration", () => {
  const deadline = calculatePackageDeadline(new Date(2026, 11, 10));
  assert.equal(deadline.getFullYear(), 2026);
  assert.equal(deadline.getMonth(), 11);
  assert.equal(deadline.getDate(), 10);
});

test("computes days remaining between today and the deadline", () => {
  const deadline = new Date(2026, 11, 6); // 2026-12-06
  const today = new Date(2026, 11, 1); // 2026-12-01
  assert.equal(getDaysRemaining(deadline, today), 5);
});

test("returns countdown labels for remaining, due, and overdue items", () => {
  assert.equal(getCountdownLabel(5), "5 days left");
  assert.equal(getCountdownLabel(1), "1 day left");
  assert.equal(getCountdownLabel(0), "Due today");
  assert.equal(getCountdownLabel(-1), "1 day overdue");
  assert.equal(getCountdownLabel(-2), "2 days overdue");
});

test("maps days remaining to the four urgency levels", () => {
  assert.equal(getUrgencyLevel(5), "green");
  assert.equal(getUrgencyLevel(3), "green");
  assert.equal(getUrgencyLevel(2), "yellow");
  assert.equal(getUrgencyLevel(1), "yellow");
  assert.equal(getUrgencyLevel(0), "orange");
  assert.equal(getUrgencyLevel(-1), "red");
});

test("handles month and year transitions when calculating deadlines", () => {
  const deadline = calculateDeadline(new Date(2026, 11, 28), 4); // 2026-12-28 + 4 days → 2027-01-01
  assert.equal(deadline.getFullYear(), 2027);
  assert.equal(deadline.getMonth(), 0);
  assert.equal(deadline.getDate(), 1);

  const deadlineInMonth = calculateDeadline(new Date(2026, 10, 28), 3); // 2026-11-28 + 3 days
  assert.equal(deadlineInMonth.getFullYear(), 2026);
  assert.equal(deadlineInMonth.getMonth(), 11);
  assert.equal(deadlineInMonth.getDate(), 1);
});

test("handles leap-year date arithmetic", () => {
  const deadline = calculateDeadline(new Date(2028, 1, 28), 2); // 2028-02-28 + 2 days
  assert.equal(deadline.getFullYear(), 2028);
  assert.equal(deadline.getMonth(), 2); // March
  assert.equal(deadline.getDate(), 1);
});

test("computes whole days correctly across daylight-saving transitions", () => {
  const deadline = new Date(2026, 2, 10); // 2026-03-10
  const today = new Date(2026, 2, 8); // 2026-03-08
  assert.equal(getDaysRemaining(deadline, today), 2);
});

test("rejects invalid input", () => {
  assert.throws(() => calculateDeadline(new Date(2026, 11, 1), -1));
  assert.throws(() => getCountdownLabel(1.5));
});

test("allows future, present, and past package dates for manual entries", () => {
  const today = "2026-12-01";
  assert.equal(isValidStartingDate("2026-12-01", true, today), true); // present
  assert.equal(isValidStartingDate("2026-11-01", true, today), true); // past
  assert.equal(isValidStartingDate("2027-06-15", true, today), true); // future
});

test("rejects future purchase, cooking, and opening dates but allows past and present ones", () => {
  const today = "2026-12-01";
  assert.equal(isValidStartingDate("2026-11-01", false, today), true); // past allowed
  assert.equal(isValidStartingDate("2026-12-01", false, today), true); // present allowed
  assert.equal(isValidStartingDate("2027-06-15", false, today), false); // future rejected
});

test("sorts items from most urgent to least urgent", () => {
  const items = [
    { deadline: "2026-12-06" }, // green — low urgency
    { deadline: "2026-11-20" }, // red — overdue
    { deadline: "2026-12-01" }, // orange — due today
  ];
  const sorted = sortItemsByUrgency(items, new Date(2026, 11, 1));
  assert.equal(sorted[0].deadline, "2026-11-20");
  assert.equal(sorted[1].deadline, "2026-12-01");
  assert.equal(sorted[2].deadline, "2026-12-06");
});

test("computes summary counts for total, attention, and overdue items", () => {
  const items = [
    { deadline: "2026-12-06" }, // green — not attention
    { deadline: "2026-12-01" }, // orange — attention
    { deadline: "2026-11-20" }, // red — overdue
    { deadline: "2026-12-03" }, // yellow — attention
  ];
  const summary = getSummary(items, new Date(2026, 11, 1));
  assert.equal(summary.total, 4);
  assert.equal(summary.attention, 2);
  assert.equal(summary.overdue, 1);
});

test("returns an empty inventory when localStorage data is missing or invalid", () => {
  assert.deepEqual(parseInventory(null), []);
  assert.deepEqual(parseInventory(undefined), []);
  assert.deepEqual(parseInventory({ not: "an array" }), []);
});

test("filters invalid inventory entries", () => {
  const items = [
    { id: "1", name: "Chicken", deadline: "2026-12-04" },
    { name: "No deadline" },
  ];
  const parsed = parseInventory(items);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].id, "1");
});
