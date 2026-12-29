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

const { WORLD_EXPANSION_QUESTIONS } = require("../src/lib/vicdanExpansionPack.ts");
const {
  ATLAS_REGIONS,
  ATLAS_TERRITORIES,
  ALL_COMBINED_QUESTIONS,
  isTerritoryUnlocked,
  getAtlasSummary,
  buildTerritoryMissionDeck,
} = require("../src/lib/vicdanAtlasData.ts");
const {
  MAP_DUEL_NODES,
  createInitialMapBoard,
  pickMapDuelEstimate,
  pickMapDuelTerritoryMcq,
  resolveClosestEstimate,
  resolveBorderClash,
  calculateMapDuelTotals,
} = require("../src/lib/vicdanMapDuel.ts");

test("Faz B+D expansion pack adds 24 sourced questions for Bosna, Arakan & Sudan (total 150 unique)", () => {
  assert.equal(WORLD_EXPANSION_QUESTIONS.length, 24);
  assert.equal(ALL_COMBINED_QUESTIONS.length, 150);

  const ids = new Set();
  for (const q of ALL_COMBINED_QUESTIONS) {
    assert.ok(!ids.has(q.id), `Duplicate ID across combined bank: ${q.id}`);
    ids.add(q.id);
    assert.ok(q.sourceUrl.startsWith("https://"), `Invalid sourceUrl on ${q.id}`);
  }

  const geos = new Set(WORLD_EXPANSION_QUESTIONS.map((q) => q.geography));
  assert.ok(geos.has("bosna"));
  assert.ok(geos.has("arakan"));
  assert.ok(geos.has("sudan"));
});

test("Faz B Hafıza Atlası has 25 connected territories with valid Fog of War reachability", () => {
  assert.equal(ATLAS_REGIONS.length, 3);
  assert.equal(ATLAS_TERRITORIES.length, 25);

  const byId = new Map(ATLAS_TERRITORIES.map((t) => [t.id, t]));
  for (const region of ATLAS_REGIONS) {
    const nodes = ATLAS_TERRITORIES.filter((t) => t.region === region.id);
    const starters = nodes.filter((t) => t.isStarter);
    assert.ok(starters.length >= 1, `Region ${region.id} must have a starter node`);

    // BFS from starters must reach 100% of territories in that region
    const visited = new Set(starters.map((s) => s.id));
    const queue = [...starters.map((s) => s.id)];
    while (queue.length > 0) {
      const cur = byId.get(queue.shift());
      for (const nId of cur.neighbors) {
        assert.ok(byId.has(nId), `Unknown neighbor ${nId} on ${cur.id}`);
        if (!visited.has(nId) && byId.get(nId).region === region.id) {
          visited.add(nId);
          queue.push(nId);
        }
      }
    }
    assert.equal(
      visited.size,
      nodes.length,
      `All territories in ${region.id} must be reachable from starter`,
    );
  }
});

test("Faz B Fog of War unlocks adjacent territories and mission deck returns 3 unique questions", () => {
  const empty = {};
  assert.equal(isTerritoryUnlocked("ps-kudus", empty), true);
  assert.equal(isTerritoryUnlocked("ps-ramallah", empty), false);

  const afterKudus = { "ps-kudus": { stars: 2, illuminatedAt: "2026-12-27T00:00:00Z" } };
  assert.equal(isTerritoryUnlocked("ps-ramallah", afterKudus), true);
  assert.equal(isTerritoryUnlocked("ps-beytullahim", afterKudus), true);
  assert.equal(isTerritoryUnlocked("ps-akka", afterKudus), false);

  const summary = getAtlasSummary(afterKudus);
  assert.equal(summary.illuminated, 1);
  assert.equal(summary.total, 25);
  assert.equal(summary.totalStars, 2);

  const deck = buildTerritoryMissionDeck("ps-kudus");
  assert.equal(deck.length, 3);
  assert.equal(new Set(deck.map((q) => q.id)).size, 3);
});

test("Faz C 1v1 Harita Düellosu has 9 nodes, Citadel scoring, and Border Clash Tie-Breaker", () => {
  assert.equal(MAP_DUEL_NODES.length, 9);
  const citadel = MAP_DUEL_NODES.find((n) => n.isCitadel);
  assert.ok(citadel);
  assert.equal(citadel.id, "ps-kudus");
  assert.equal(citadel.basePoints, 450);

  const est = pickMapDuelEstimate(123456);
  assert.equal(est.kind, "estimate");
  const mcq = pickMapDuelTerritoryMcq("dt-kasgar", 123456);
  assert.equal(mcq.kind, "mcq");

  assert.equal(resolveClosestEstimate(1948, 1960, 1948).winner, "me");
  assert.equal(resolveClosestEstimate(1900, 1945, 1948).winner, "opp");
  assert.equal(resolveClosestEstimate(1950, 1946, 1948).winner, "draw");

  // Border clash where both answer right triggers Estimate Tie-Breaker
  const tie = resolveBorderClash({ targetOwner: "opp", myCorrect: true, oppCorrect: true });
  assert.equal(tie.needsTieBreaker, true);

  const capture = resolveBorderClash({ targetOwner: "opp", myCorrect: true, oppCorrect: false });
  assert.equal(capture.newOwner, "me");
  assert.equal(capture.needsTieBreaker, false);

  const board = createInitialMapBoard();
  board["ps-kudus"] = "me";
  board["ps-gazze"] = "me";
  board["dt-kasgar"] = "opp";
  const totals = calculateMapDuelTotals(board, 50, 0);
  assert.equal(totals.myCities, 2);
  assert.equal(totals.oppCities, 1);
  assert.equal(totals.myPoints, 700); // 450 + 200 + 50
  assert.equal(totals.outcome, "win");
  assert.equal(totals.rpEarned, 85);
});

test("Faz D Supabase migration defines v2 tables, RLS policies, and get_group_atlas_progress RPC", () => {
  const sqlPath = path.join(
    __dirname,
    "../supabase/migrations/2026122700_vicdan_atlas_and_questions_v2.sql",
  );
  const sql = fs.readFileSync(sqlPath, "utf8");
  assert.ok(sql.includes("create table if not exists public.awareness_questions_v2"));
  assert.ok(sql.includes("create table if not exists public.user_question_mastery"));
  assert.ok(sql.includes("create table if not exists public.user_territory_progress"));
  assert.ok(sql.includes("enable row level security"));
  assert.ok(sql.includes("create or replace function public.get_group_atlas_progress"));
});
