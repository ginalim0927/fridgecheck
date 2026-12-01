import { test } from "node:test";
import assert from "node:assert/strict";
import { LOCALSTORAGE_KEY } from "../storage.js";

test("uses the agreed LocalStorage key", () => {
  assert.equal(LOCALSTORAGE_KEY, "fridgecheck_inventory");
});
