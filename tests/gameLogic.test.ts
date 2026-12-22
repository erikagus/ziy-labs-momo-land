import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BUBBLE_WASH_ROUNDS,
  COLOR_PALETTE,
  HABITAT_ANIMALS,
  MUD_SPOT_COUNT,
  SILHOUETTE_ITEMS,
  buildColorPopRounds,
  buildOddOneOutRounds,
  buildPatternRounds,
  buildShadowMatchRounds,
  createBubbleWashRound,
  getLevelStarDisplay,
  pickHabitatAnimals,
  rinseBubbles,
  scrubMudSpot,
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

describe("bubble-wash game state", () => {
  it("defines 3 mascot rounds (koko, lulu, momo) with valid assets and 6 mud spots", () => {
    assert.equal(MUD_SPOT_COUNT, 6);
    assert.deepEqual(
      BUBBLE_WASH_ROUNDS.map((r) => r.id),
      ["koko", "lulu", "momo"]
    );
    for (const round of BUBBLE_WASH_ROUNDS) {
      assert.match(round.image, /^\.\/assets\/[a-z0-9-]+\.png$/);
      assert.ok(round.name.trim().length > 0);
    }
  });

  it("scrubs unique mud spots until all 6 are foamy, then transitions to rinse and sparkle", () => {
    let state = createBubbleWashRound(0);
    assert.equal(state.roundIndex, 0);
    assert.equal(state.phase, "scrub");
    assert.deepEqual(state.cleanedSpots, []);
    assert.equal(state.rinseProgress, 0);

    // Rinsing during scrub phase is a no-op
    state = rinseBubbles(state, 50);
    assert.equal(state.phase, "scrub");
    assert.equal(state.rinseProgress, 0);

    // Ignores invalid indices
    state = scrubMudSpot(state, -1);
    state = scrubMudSpot(state, MUD_SPOT_COUNT);
    assert.equal(state.cleanedSpots.length, 0);

    // Scrubs spots 0..4 (still in scrub phase), ignores duplicates
    for (let i = 0; i < MUD_SPOT_COUNT - 1; i++) {
      state = scrubMudSpot(state, i);
      state = scrubMudSpot(state, i);
      assert.equal(state.phase, "scrub");
    }
    assert.equal(state.cleanedSpots.length, MUD_SPOT_COUNT - 1);

    // Scrubbing final spot moves to rinse phase
    state = scrubMudSpot(state, MUD_SPOT_COUNT - 1);
    assert.equal(state.cleanedSpots.length, MUD_SPOT_COUNT);
    assert.equal(state.phase, "rinse");

    // Rinsing advances clamped to 100 and completes into sparkle
    state = rinseBubbles(state, 40);
    assert.equal(state.phase, "rinse");
    assert.equal(state.rinseProgress, 40);

    state = rinseBubbles(state, 80);
    assert.equal(state.phase, "sparkle");
    assert.equal(state.rinseProgress, 100);
  });
});
