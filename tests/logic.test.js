import test from "node:test";
import assert from "node:assert/strict";
import { startOfWeek, toKey, daysLeft, nextDeadline, progress, validateDeadline, lecturesSplit, sortedDeadlines, weekNumber, moduleProgress, semesterWeek } from "../lib/logic.js";
import { initialModules, initialLectures, initialDeadlines, DEMO_TODAY } from "../lib/data.js";

test("Woche beginnt am Montag", () => {
  assert.equal(toKey(startOfWeek(new Date(2026, 10, 15))), "2026-11-09"); // Sonntag
  assert.equal(toKey(startOfWeek(DEMO_TODAY)), "2026-11-09");
});
test("Kalenderwoche wie im Prototyp (Woche 9)", () => {
  assert.equal(weekNumber(DEMO_TODAY), 46); // ISO-Woche
});
test("Semesterwoche", () => {
  assert.equal(semesterWeek(DEMO_TODAY, new Date(2026, 8, 14)), 9);
  assert.equal(semesterWeek(new Date(2026, 8, 14), new Date(2026, 8, 14)), 1);
});
test("Tage bis zur Abgabe", () => {
  assert.equal(daysLeft("2026-11-13", DEMO_TODAY), 4);
  assert.equal(daysLeft("2026-11-09", DEMO_TODAY), 0);
  assert.equal(daysLeft("2026-11-08", DEMO_TODAY), -1);
});
test("Naechste Abgabe ueberspringt erledigte", () => {
  assert.equal(nextDeadline(initialDeadlines, initialModules, DEMO_TODAY).id, "d4");
  const done = initialDeadlines.map((d) => (d.id === "d4" ? { ...d, done: true } : d));
  assert.equal(nextDeadline(done, initialModules, DEMO_TODAY).id, "d5");
});
test("Heute und spaeter diese Woche, inaktive Module fehlen", () => {
  const s = lecturesSplit(initialLectures, initialModules, DEMO_TODAY);
  assert.deepEqual(s.today.map((l) => l.moduleId), ["daprad", "wecote", "coneba", "coms"]);
  assert.deepEqual(s.later.map((l) => l.moduleId), ["daprad", "protea", "damaba"]);
  const off = initialModules.map((m) => (m.id === "coms" ? { ...m, active: false } : m));
  assert.deepEqual(lecturesSplit(initialLectures, off, DEMO_TODAY).today.map((l) => l.moduleId), ["daprad", "wecote", "coneba"]);
});
test("Fortschritt pro Modul nach Gewichtung, sonst nach Anzahl", () => {
  assert.equal(moduleProgress(initialDeadlines, "coneba"), 0);
  const d1 = initialDeadlines.map((d) => (d.id === "d4" ? { ...d, done: true } : d));
  assert.equal(moduleProgress(d1, "coneba"), 20); // 20 von 100
  const d2 = initialDeadlines.map((d) => (d.id === "d5" ? { ...d, done: true } : d));
  assert.equal(moduleProgress(d2, "damaba"), 100); // 40 von 40, Rest ohne Gewichtung
  assert.equal(moduleProgress([], "wecote"), 0);
});
test("Gesamtfortschritt", () => {
  assert.deepEqual(progress(initialDeadlines, initialModules), { done: 0, total: 15, percent: 0 });
});
test("Sortierung nach Datum", () => {
  const s = sortedDeadlines(initialDeadlines, initialModules).map((d) => d.due);
  assert.deepEqual(s, [...s].sort());
});
test("Validierung", () => {
  assert.ok(validateDeadline({ title: "  ", moduleId: "a", due: "2027-01-01", weight: 10 }));
  assert.ok(validateDeadline({ title: "x", moduleId: "", due: "2027-01-01", weight: 10 }));
  assert.ok(validateDeadline({ title: "x", moduleId: "a", due: "", weight: 10 }));
  assert.ok(validateDeadline({ title: "x", moduleId: "a", due: "2027-01-01", weight: 120 }));
  assert.equal(validateDeadline({ title: "x", moduleId: "a", due: "2027-01-01", weight: 10 }), "");
});
