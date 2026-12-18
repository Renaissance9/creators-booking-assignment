import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emailValid,
  phoneValid,
  usernameValid,
  validHours,
  initialHours,
  rangeLabel,
  clock,
  currency,
} from "../src/data.js";
test("email validation", () => {
  assert.equal(emailValid("aanya@example.com"), true);
  assert.equal(emailValid("aanya@"), false);
  assert.equal(emailValid("aanya example.com"), false);
});
test("Indian mobile validation", () => {
  assert.equal(phoneValid("9876543210"), true);
  assert.equal(phoneValid("1234567890"), false);
  assert.equal(phoneValid("98765"), false);
});
test("username validation", () => {
  assert.equal(usernameValid("aanya_22"), true);
  assert.equal(usernameValid("a!"), false);
  assert.equal(usernameValid("ABCD"), false);
});
test("time range formatting", () => {
  assert.equal(clock("00:30"), "12:30 AM");
  assert.equal(rangeLabel(["15:00", "18:00"]), "3:00 – 6:00 PM");
  assert.equal(rangeLabel(["10:00", "13:00"]), "10:00 AM – 1:00 PM");
});
test("default hours are valid", () =>
  assert.equal(validHours(initialHours), ""));
test("overlapping ranges fail", () => {
  const hours = structuredClone(initialHours);
  hours[0].slots = [
    ["10:00", "14:00"],
    ["13:00", "16:00"],
  ];
  assert.match(validHours(hours), /overlap/);
});
test("reversed times fail", () => {
  const hours = structuredClone(initialHours);
  hours[0].slots = [["16:00", "10:00"]];
  assert.match(validHours(hours), /end time/);
});
test("active day needs hours", () => {
  const hours = structuredClone(initialHours);
  hours[0].slots = [];
  assert.match(validHours(hours), /at least one/);
});
test("empty disabled day is valid", () => {
  const hours = structuredClone(initialHours);
  hours[6].slots = [];
  assert.equal(validHours(hours), "");
});
test("rupee currency formatting", () => assert.equal(currency(1500), "₹1,500"));
