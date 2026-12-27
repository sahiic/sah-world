/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    filename,
  );

const { getFidanAtmosphere } = require("../src/lib/fidanAtmosphere.ts");
const {
  MONTHLY_EMANET_QUOTA,
  normalizeEmanetState,
  activateEmanetForToday,
  deactivateEmanetForToday,
  remainingEmanetQuota,
  isEmanetActiveOnDate,
} = require("../src/lib/streakShield.ts");
const {
  extractQuietLibrarySeats,
  formatFocusMinutesElapsed,
} = require("../src/lib/communityHub.ts");

test("fidan atmosphere maps prayer phases and solar hours accurately", () => {
  assert.equal(getFidanAtmosphere(10, "Fajr").phase, "seher");
  assert.equal(getFidanAtmosphere(10, "Dhuhr").phase, "ogle");
  assert.equal(getFidanAtmosphere(10, "Maghrib").phase, "aksam");
  assert.equal(getFidanAtmosphere(10, "Isha").phase, "gece");

  assert.equal(getFidanAtmosphere(5).phase, "seher");
  assert.equal(getFidanAtmosphere(9).phase, "sabah");
  assert.equal(getFidanAtmosphere(13).phase, "ogle");
  assert.equal(getFidanAtmosphere(16).phase, "ikindi");
  assert.equal(getFidanAtmosphere(19).phase, "aksam");
  assert.equal(getFidanAtmosphere(23).phase, "gece");
});

test("emanet molasi grants 2 monthly shields, prevents over-use, and resets on new month", () => {
  const start = normalizeEmanetState(null, "2026-12-27");
  assert.equal(remainingEmanetQuota(start, "2026-12-27"), MONTHLY_EMANET_QUOTA);

  const first = activateEmanetForToday(start, "2026-12-27");
  assert.equal(first.changed, true);
  assert.equal(isEmanetActiveOnDate(first.state, "2026-12-27"), true);
  assert.equal(remainingEmanetQuota(first.state, "2026-12-27"), 1);

  // Duplicate activation on same day is a no-op
  const dup = activateEmanetForToday(first.state, "2026-12-27");
  assert.equal(dup.changed, false);

  const second = activateEmanetForToday(first.state, "2026-12-28");
  assert.equal(second.changed, true);
  assert.equal(remainingEmanetQuota(second.state, "2026-12-28"), 0);

  // Third shield in same month blocked
  const third = activateEmanetForToday(second.state, "2026-12-29");
  assert.equal(third.changed, false);

  // Deactivating today refunds quota
  const refunded = deactivateEmanetForToday(second.state, "2026-12-28");
  assert.equal(refunded.changed, true);
  assert.equal(remainingEmanetQuota(refunded.state, "2026-12-28"), 1);

  // Next month resets quota cleanly to 2
  const nextMonth = normalizeEmanetState(second.state, "2027-01-01");
  assert.equal(remainingEmanetQuota(nextMonth, "2027-01-01"), MONTHLY_EMANET_QUOTA);
});

test("quiet library extracts active focusing seats and formats elapsed study minutes", () => {
  const seats = extractQuietLibrarySeats({
    u1: [{ user_id: "u1", name: "Yusuf", focusing: true, focus_subject: "Veri Yapıları", focus_started_at: "2026-12-27T12:00:00Z" }],
    u2: [{ user_id: "u2", name: "Ahmet", focusing: false }],
    u3: [{ user_id: "u3", name: "Zeynep", focusing: true, focus_subject: "", focus_started_at: "2026-12-27T11:10:00Z" }],
  });
  assert.equal(seats.length, 2);
  assert.equal(seats[0].subject, "Veri Yapıları");
  assert.equal(seats[1].subject, "Sessiz odak");

  const now = Date.parse("2026-12-27T12:25:00Z");
  assert.equal(formatFocusMinutesElapsed("2026-12-27T12:00:00Z", now), "25 dk");
  assert.equal(formatFocusMinutesElapsed("2026-12-27T11:10:00Z", now), "1 sa 15 dk");
});
