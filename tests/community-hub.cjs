/* eslint-disable @typescript-eslint/no-require-imports -- Existing Node CommonJS test runner */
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

const {
  COMMUNITY_TEMPLATES,
  QUICK_NUDGES,
  buildWhatsAppInviteUrl,
  computeCircleProgress,
  formatNudgeMessage,
  friendlyCommunityError,
  normalizeGroupCode,
} = require("../src/lib/communityHub.ts");

test("normalizeGroupCode sanitizes lowercase, whitespace, symbols and length", () => {
  assert.equal(normalizeGroupCode("  ab-12 c999 "), "AB12C9");
  assert.equal(normalizeGroupCode("s@h!99"), "SH99");
});

test("computeCircleProgress scales co-op target with group size and assigns ranks", () => {
  const small = computeCircleProgress([
    { user_id: "1", display_name: "Ali", xp: 200, streak_current: 3 },
    { user_id: "2", display_name: "Veli", xp: 150, streak_current: 0 },
  ]);
  assert.equal(small.totalXp, 350);
  assert.equal(small.targetXp, 700);
  assert.equal(small.percent, 50);
  assert.equal(small.activeStreakMembers, 1);
  assert.equal(small.totalStreakDays, 3);
  assert.equal(small.circleRank, "Tohum Çemberi");
  assert.equal(small.nextRank, "Filiz Çemberi");

  const high = computeCircleProgress([
    { user_id: "1", display_name: "Ali", xp: 1600, streak_current: 12 },
    { user_id: "2", display_name: "Ayşe", xp: 1500, streak_current: 8 },
  ]);
  assert.equal(high.circleRank, "Çınar Çemberi");
  assert.equal(high.nextRank, null);
});

test("formatNudgeMessage adds first-name mention cleanly", () => {
  assert.equal(
    formatNudgeMessage("Ahmet Yılmaz", "🌿 Harika gidiyorsun!"),
    "@Ahmet · 🌿 Harika gidiyorsun!",
  );
  assert.equal(formatNudgeMessage(null, "  Selam  "), "Selam");
});

test("buildWhatsAppInviteUrl encodes group name, normalized code and app origin", () => {
  const url = buildWhatsAppInviteUrl("Sabah Halkası", "ab-12c3", "https://sahi.btugecerken.com");
  assert.ok(url.startsWith("https://wa.me/?text="));
  const decoded = decodeURIComponent(url.replace("https://wa.me/?text=", ""));
  assert.ok(decoded.includes("Sabah Halkası"));
  assert.ok(decoded.includes("AB12C3"));
  assert.ok(decoded.includes("https://sahi.btugecerken.com"));
});

test("templates, quick nudges, and friendly errors are complete", () => {
  assert.ok(COMMUNITY_TEMPLATES.length >= 3);
  assert.ok(QUICK_NUDGES.length >= 4);
  assert.match(friendlyCommunityError({ code: "42501" }), /güvenli oturum/i);
  assert.match(friendlyCommunityError({ message: "Failed to fetch" }), /Bağlantı/i);
});
