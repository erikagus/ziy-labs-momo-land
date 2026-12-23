import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BUBBLE_WASH_GERM_COUNT,
  BUBBLE_WASH_ROUNDS,
  BUBBLE_WASH_TARGET_MASCOTS,
  COLOR_PALETTE,
  HABITAT_ANIMALS,
  SILHOUETTE_ITEMS,
  applyBubbleWashRinse,
  applyBubbleWashScrub,
  buildColorPopRounds,
  buildOddOneOutRounds,
  buildPatternRounds,
  buildShadowMatchRounds,
  createBubbleWashSession,
  getBathMascotSprite,
  getLevelStarDisplay,
  getNextBathMascot,
  isBathGoalComplete,
  markMascotBathed,
  pickHabitatAnimals,
  resolveBathMascotMood,
  selectBubbleWashTool,
} from "../src/utils/gameLogic.ts";
import { DEFAULT_APP_STATE, parseAppState } from "../src/utils/storage.ts";
import { VOICE_CLIPS, normalizeVoiceKey } from "../src/utils/voiceManifest.ts";

describe("map stars & app state parsing", () => {
  it("shows empty stars when level is not completed even for level 1", () => {
    assert.equal(getLevelStarDisplay(1, []), "empty");
    assert.equal(getLevelStarDisplay(2, [1]), "empty");
    assert.equal(getLevelStarDisplay(1, [1]), "earned");
    assert.equal(getLevelStarDisplay(15, [1, 15]), "earned");
  });

  it("starts new players with 0 stars, unlockedLevel 1, and empty completedLevels", () => {
    assert.equal(DEFAULT_APP_STATE.stars, 0);
    assert.equal(DEFAULT_APP_STATE.unlockedLevel, 1);
    assert.deepEqual(DEFAULT_APP_STATE.completedLevels, []);

    const fresh = parseAppState(null);
    assert.equal(fresh.stars, 0);
    assert.equal(fresh.unlockedLevel, 1);
    assert.deepEqual(fresh.completedLevels, []);
  });

  it("clamps levels to 1..15 and preserves all 11 mini-game IDs", () => {
    const allGames = [
      "tap-object",
      "drag-habitat",
      "match-card",
      "odd-one-out",
      "count-fun",
      "space-pop",
      "coloring",
      "color-pop",
      "shadow-match",
      "pattern-train",
      "bubble-wash",
    ] as const;

    const clamped = parseAppState(
      JSON.stringify({
        stars: 12,
        unlockedLevel: 99,
        completedLevels: [0, 1, 10, 15, 16, "bad"],
        activeLevel: 15,
        lastGame: "bubble-wash",
      })
    );

    assert.equal(clamped.stars, 12);
    assert.equal(clamped.unlockedLevel, 15);
    assert.deepEqual(clamped.completedLevels, [1, 10, 15]);
    assert.equal(clamped.activeLevel, 15);
    assert.equal(clamped.lastGame, "bubble-wash");

    for (const game of allGames) {
      const parsed = parseAppState(JSON.stringify({ lastGame: game }));
      assert.equal(parsed.lastGame, game);
    }

    const outOfRangeActive = parseAppState(JSON.stringify({ activeLevel: 16 }));
    assert.equal(outOfRangeActive.activeLevel, null);
  });
});

describe("odd-one-out round generator", () => {
  it("builds 5 normal rounds and 6 champion rounds with exactly 1 odd item", () => {
    const normalRounds = buildOddOneOutRounds("normal");
    const championRounds = buildOddOneOutRounds("champion");

    assert.equal(normalRounds.length, 5);
    assert.equal(championRounds.length, 6);

    for (const round of [...normalRounds, ...championRounds]) {
      assert.equal(round.options.length, 4);
      assert.ok(round.oddIndex >= 0 && round.oddIndex <= 3);
      const oddItem = round.options[round.oddIndex];
      const counts = new Map<string, number>();
      for (const item of round.options) {
        counts.set(item, (counts.get(item) ?? 0) + 1);
      }
      assert.equal(counts.size, 2);
      assert.equal(counts.get(oddItem), 1);
    }
  });
});

describe("color-pop round generator", () => {
  it("uses only the 7 offline-voiced colors with unique targets and 4 unique choices", () => {
    assert.equal(COLOR_PALETTE.length, 7);
    const rounds = buildColorPopRounds(5);
    assert.equal(rounds.length, 5);

    const seenTargets = new Set<string>();
    for (const round of rounds) {
      assert.equal(seenTargets.has(round.target.id), false);
      seenTargets.add(round.target.id);
      assert.ok(
        VOICE_CLIPS[normalizeVoiceKey(round.target.label)],
        `Missing offline voice clip for color ${round.target.label}`
      );
      assert.equal(round.choices.length, 4);
      const choiceIds = new Set(round.choices.map((c) => c.id));
      assert.equal(choiceIds.size, 4);
      assert.ok(choiceIds.has(round.target.id));
    }
  });
});

describe("shadow-match round generator", () => {
  it("includes all 15 transparent silhouette assets including the 3 new animals", () => {
    assert.equal(SILHOUETTE_ITEMS.length, 15);
    for (const id of ["dino", "elephant", "octopus"] as const) {
      assert.ok(SILHOUETTE_ITEMS.includes(id), `Expected ${id} in SILHOUETTE_ITEMS`);
    }
  });

  it("builds 5 and 6 rounds strictly from transparent silhouette assets", () => {
    const allowed = new Set<string>(SILHOUETTE_ITEMS);
    for (const count of [5, 6]) {
      const rounds = buildShadowMatchRounds(count);
      assert.equal(rounds.length, count);
      const seenTargets = new Set<string>();
      for (const round of rounds) {
        assert.ok(allowed.has(round.target));
        assert.equal(seenTargets.has(round.target), false);
        seenTargets.add(round.target);
        assert.equal(round.options.length, 4);
        const optSet = new Set(round.options);
        assert.equal(optSet.size, 4);
        assert.ok(optSet.has(round.target));
        for (const opt of round.options) {
          assert.ok(allowed.has(opt));
        }
      }
    }
  });
});

describe("habitat animals pool", () => {
  it("defines 7 balanced animals (4 forest, 3 ocean) and picks 4 unique balanced animals", () => {
    assert.equal(HABITAT_ANIMALS.length, 7);
    assert.equal(HABITAT_ANIMALS.filter((a) => a.habitat === "forest").length, 4);
    assert.equal(HABITAT_ANIMALS.filter((a) => a.habitat === "ocean").length, 3);

    const picked = pickHabitatAnimals();
    assert.equal(picked.length, 4);
    const ids = new Set(picked.map((a) => a.id));
    assert.equal(ids.size, 4);
    assert.equal(picked.filter((a) => a.habitat === "forest").length, 2);
    assert.equal(picked.filter((a) => a.habitat === "ocean").length, 2);
  });
});

describe("pattern-train round generator", () => {
  it("builds 5 rounds with sequence length 3 or 4 and 3 unique choices containing answer", () => {
    const rounds = buildPatternRounds(5);
    assert.equal(rounds.length, 5);

    for (const round of rounds) {
      assert.ok(round.sequence.length === 3 || round.sequence.length === 4);
      assert.equal(round.options.length, 3);
      const optSet = new Set(round.options);
      assert.equal(optSet.size, 3);
      assert.ok(optSet.has(round.answer));
    }
  });
});

describe("bubble-wash BabyBus session engine", () => {
  it("defines 3 mascots (koko, lulu, momo), 4 germs, and 2-mascot goal", () => {
    assert.equal(BUBBLE_WASH_GERM_COUNT, 4);
    assert.equal(BUBBLE_WASH_TARGET_MASCOTS, 2);
    assert.deepEqual(
      BUBBLE_WASH_ROUNDS.map((r) => r.id),
      ["koko", "lulu", "momo"]
    );
    for (const round of BUBBLE_WASH_ROUNDS) {
      assert.match(round.image, /^\.\/assets\/[a-z0-9-]+\.png$/);
      assert.ok(round.name.trim().length > 0);
    }
  });

  it("supports tool switching, continuous mud/foam scrubbing, germ removal, rinse, and dance", () => {
    let state = createBubbleWashSession("koko");
    assert.equal(state.mascotId, "koko");
    assert.equal(state.phase, "scrub");
    assert.equal(state.mudCleanPct, 0);
    assert.equal(state.foamPct, 0);
    assert.equal(state.rinsePct, 0);
    assert.equal(state.activeTool, "sponge");
    assert.deepEqual(state.removedGerms, []);

    state = selectBubbleWashTool(state, "wand");
    assert.equal(state.activeTool, "wand");
    state = selectBubbleWashTool(state, "sponge");

    // Rinsing during scrub is a no-op
    state = applyBubbleWashRinse(state, 50);
    assert.equal(state.phase, "scrub");
    assert.equal(state.rinsePct, 0);

    // Scrubbing increases mudCleanPct and foamPct and deduplicates valid germs
    state = applyBubbleWashScrub(state, 30, 1);
    state = applyBubbleWashScrub(state, 20, 1);
    state = applyBubbleWashScrub(state, 0, 99);
    assert.equal(state.mudCleanPct, 50);
    assert.equal(state.foamPct, 50);
    assert.deepEqual(state.removedGerms, [1]);
    assert.equal(state.phase, "scrub");

    // Crossing 85% mudCleanPct moves to rinse phase, clears germs, but KEEPS sponge until user taps shower
    state = applyBubbleWashScrub(state, 40);
    assert.equal(state.phase, "rinse");
    assert.equal(state.mudCleanPct, 100);
    assert.equal(state.foamPct, 100);
    assert.equal(state.activeTool, "sponge");
    assert.equal(state.removedGerms.length, BUBBLE_WASH_GERM_COUNT);

    // Rinsing is ignored while activeTool is not "shower"
    state = applyBubbleWashRinse(state, 40);
    assert.equal(state.phase, "rinse");
    assert.equal(state.rinsePct, 0);
    assert.equal(state.foamPct, 100);

    // Once user taps shower icon, rinsing reduces foam and increases rinsePct
    state = selectBubbleWashTool(state, "shower");
    state = applyBubbleWashRinse(state, 40);
    assert.equal(state.phase, "rinse");
    assert.equal(state.rinsePct, 40);
    assert.equal(state.foamPct, 60);

    // Crossing 85% rinsePct moves to dance with spotless mascot
    state = applyBubbleWashRinse(state, 50);
    assert.equal(state.phase, "dance");
    assert.equal(state.rinsePct, 100);
    assert.equal(state.foamPct, 0);
  });

  it("tracks deduplicated bathed mascots, next mascot queue, and goal completion", () => {
    assert.equal(getNextBathMascot([]), "koko");

    let bathed = markMascotBathed([], "koko");
    bathed = markMascotBathed(bathed, "koko");
    assert.deepEqual(bathed, ["koko"]);
    assert.equal(isBathGoalComplete(bathed), false);
    assert.equal(getNextBathMascot(bathed), "lulu");

    bathed = markMascotBathed(bathed, "lulu");
    assert.deepEqual(bathed, ["koko", "lulu"]);
    assert.equal(isBathGoalComplete(bathed), true);
    assert.equal(getNextBathMascot(bathed), null);
  });

  it("resolves live mascot mood from phase, mud progress, and transient reactions", () => {
    assert.equal(
      resolveBathMascotMood({ phase: "scrub", mudCleanPct: 0, reaction: "none" }),
      "dirty"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "scrub", mudCleanPct: 35, reaction: "none" }),
      "idle"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "rinse", mudCleanPct: 100, reaction: "none" }),
      "idle"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "scrub", mudCleanPct: 10, reaction: "tickle" }),
      "tickle"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "rinse", mudCleanPct: 100, reaction: "splash" }),
      "splash"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "scrub", mudCleanPct: 10, reaction: "blow" }),
      "blow"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "rinse", mudCleanPct: 100, reaction: "bonk" }),
      "bonk"
    );
    assert.equal(
      resolveBathMascotMood({ phase: "dance", mudCleanPct: 100, reaction: "tickle" }),
      "dance"
    );
  });

  it("maps mascot moods to matching 3D plush expression sprites", () => {
    assert.equal(getBathMascotSprite("koko", "dirty"), "./assets/art/koko-bath-sad.png");
    assert.equal(getBathMascotSprite("koko", "idle"), "./assets/koko-dino.png");
    assert.equal(getBathMascotSprite("koko", "tickle"), "./assets/art/koko-bath-laugh.png");
    assert.equal(getBathMascotSprite("koko", "splash"), "./assets/art/koko-bath-laugh.png");
    assert.equal(getBathMascotSprite("koko", "dance"), "./assets/art/koko-bath-laugh.png");
    assert.equal(getBathMascotSprite("koko", "blow"), "./assets/koko-dino.png");
    assert.equal(getBathMascotSprite("koko", "bonk"), "./assets/koko-dino.png");

    assert.equal(getBathMascotSprite("lulu", "dirty"), "./assets/art/lulu-bath-sad.png");
    assert.equal(getBathMascotSprite("lulu", "tickle"), "./assets/art/lulu-bath-laugh.png");
    assert.equal(getBathMascotSprite("lulu", "idle"), "./assets/lulu-elephant.png");

    assert.equal(getBathMascotSprite("momo", "dirty"), "./assets/momo-fullbody.png");
    assert.equal(getBathMascotSprite("momo", "dance"), "./assets/momo-fullbody.png");
  });
});
