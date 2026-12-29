/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return origResolve.call(
    this,
    request.startsWith("@/")
      ? path.join(__dirname, "../src", request.slice(2))
      : request,
    ...args,
  );
};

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

const {
  VICDAN_QUESTION_BANK,
  VICDAN_MCQ_BANK,
  VICDAN_ESTIMATE_BANK,
  VICDAN_CHRONOLOGY_BANK,
  VICDAN_FACT_CHECK_BANK,
  scoreEstimateAnswer,
} = require("../src/lib/vicdanQuestionBank.ts");
const {
  defaultMasteryState,
  recordQuestionOutcome,
  selectAdaptiveItems,
  getMasterySummary,
} = require("../src/lib/adaptiveDeckEngine.ts");
const { MEMORY_PAIR_BANK } = require("../src/lib/vicdanMemoryData.ts");
const { HANGMAN_BANK, pickHangmanSeries } = require("../src/lib/vicdanHangmanData.ts");

test("question bank contains >=120 unique sourced questions across all 4 formats and both geographies", () => {
  assert.ok(VICDAN_QUESTION_BANK.length >= 120, `Expected >=120 questions, got ${VICDAN_QUESTION_BANK.length}`);
  assert.ok(VICDAN_MCQ_BANK.length >= 60);
  assert.ok(VICDAN_ESTIMATE_BANK.length >= 20);
  assert.ok(VICDAN_CHRONOLOGY_BANK.length >= 12);
  assert.ok(VICDAN_FACT_CHECK_BANK.length >= 20);

  const ids = new Set();
  for (const q of VICDAN_QUESTION_BANK) {
    assert.ok(!ids.has(q.id), `Duplicate question ID: ${q.id}`);
    ids.add(q.id);
    assert.ok(q.prompt.trim().length > 10, q.id);
    assert.ok(q.explanation.trim().length > 10, q.id);
    assert.match(q.sourceUrl, /^https:\/\//, q.id);
    if (q.kind === "mcq") {
      assert.equal(q.options.length, 4, q.id);
      assert.equal(new Set(q.options).size, 4, `Duplicate options in ${q.id}`);
    } else if (q.kind === "estimate") {
      assert.ok(q.correctValue >= q.minRange && q.correctValue <= q.maxRange, q.id);
    } else if (q.kind === "chronology") {
      assert.equal(q.items.length, 3, q.id);
      assert.ok(q.items[0].year < q.items[1].year && q.items[1].year < q.items[2].year, q.id);
    }
  }

  const psCount = VICDAN_QUESTION_BANK.filter((q) => q.geography === "filistin").length;
  const dtCount = VICDAN_QUESTION_BANK.filter((q) => q.geography === "dogu_turkistan").length;
  assert.ok(psCount >= 60 && dtCount >= 60, `Balance check failed: ${psCount} vs ${dtCount}`);
});

test("AdaptiveDeckEngine delivers 0 repeated questions across 6 consecutive 5-question matches", () => {
  let mastery = defaultMasteryState();
  const allSeen = new Set();
  const baseNow = Date.parse("2026-12-27T12:00:00Z");

  for (let match = 0; match < 6; match++) {
    const picked = selectAdaptiveItems(VICDAN_MCQ_BANK, mastery, {
      count: 5,
      seed: 100000 + match * 7919,
      nowMs: baseNow + match * 60000,
      balanceGeographies: true,
    });
    assert.equal(picked.length, 5);
    for (const q of picked) {
      assert.ok(!allSeen.has(q.id), `Repeated question ${q.id} in match ${match + 1}`);
      allSeen.add(q.id);
      mastery = recordQuestionOutcome(mastery, q.id, true, baseNow + match * 60000);
    }
  }
  assert.equal(allSeen.size, 30);
  const summary = getMasterySummary(VICDAN_MCQ_BANK.map((q) => q.id), mastery, baseNow + 999999);
  assert.equal(summary.discovered, 30);
});

test("AdaptiveDeckEngine schedules wrong answers into Box 0 and resurfaces them for review after cooldown", () => {
  let mastery = defaultMasteryState();
  const baseNow = Date.parse("2026-12-27T12:00:00Z");
  const missedId = VICDAN_MCQ_BANK[0].id;
  mastery = recordQuestionOutcome(mastery, missedId, false, baseNow);
  assert.equal(mastery.records[missedId].box, 0);

  // Simulate moving past cooldown window by removing from recentQuestionIds
  mastery = { ...mastery, recentQuestionIds: [] };
  const pickedLater = selectAdaptiveItems(VICDAN_MCQ_BANK, mastery, {
    count: 5,
    seed: 54321,
    nowMs: baseNow + 1000 * 60 * 20, // 20 min later (>10 min box-0 interval)
    balanceGeographies: false,
  });
  assert.ok(
    pickedLater.some((q) => q.id === missedId && q.isReview === true),
    "Expected missed question to resurface with isReview=true",
  );
});

test("scoreEstimateAnswer awards maximum points on exact hit and scales down gracefully", () => {
  const sample = VICDAN_ESTIMATE_BANK[0];
  const exact = scoreEstimateAnswer(sample.correctValue, sample, 12000);
  const far = scoreEstimateAnswer(sample.maxRange, sample, 12000);
  assert.equal(exact.exact, true);
  assert.equal(exact.isClose, true);
  assert.equal(exact.points, 250);
  assert.ok(far.points < exact.points);
});

test("memory bank has 48 unique balanced pairs and hangman has 50 unique words with exclusion", () => {
  assert.equal(MEMORY_PAIR_BANK.length, 48);
  assert.equal(new Set(MEMORY_PAIR_BANK.map((p) => p.key)).size, 48);
  assert.equal(MEMORY_PAIR_BANK.filter((p) => p.geography === "filistin").length, 24);
  assert.equal(MEMORY_PAIR_BANK.filter((p) => p.geography === "dogu_turkistan").length, 24);

  assert.equal(HANGMAN_BANK.length, 50);
  assert.equal(new Set(HANGMAN_BANK.map((w) => w.id)).size, 50);

  const firstRun = pickHangmanSeries("all", 3);
  const secondRun = pickHangmanSeries("all", 3, firstRun.map((w) => w.id));
  for (const w of secondRun) {
    assert.ok(!firstRun.some((f) => f.id === w.id), `Hangman repeated excluded word ${w.id}`);
  }
});
