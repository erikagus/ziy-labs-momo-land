import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  COLOR_PALETTE,
  HABITAT_ANIMALS,
  RAINBOW_NOTES,
  RAINBOW_SONGS,
  SILHOUETTE_ITEMS,
  advanceSongStep,
  buildColorPopRounds,
  buildOddOneOutRounds,
  buildPatternRounds,
  buildShadowMatchRounds,
  getLevelStarDisplay,
  pickHabitatAnimals,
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
      "piano-rainbow",
    ] as const;

    const clamped = parseAppState(
      JSON.stringify({
        stars: 12,
        unlockedLevel: 99,
        completedLevels: [0, 1, 10, 15, 16, "bad"],
        activeLevel: 15,
        lastGame: "piano-rainbow",
      })
    );

    assert.equal(clamped.stars, 12);
    assert.equal(clamped.unlockedLevel, 15);
    assert.deepEqual(clamped.completedLevels, [1, 10, 15]);
    assert.equal(clamped.activeLevel, 15);
    assert.equal(clamped.lastGame, "piano-rainbow");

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

describe("piano-rainbow song progression", () => {
  it("defines 7 rainbow keys and 3 guided songs", () => {
    assert.equal(RAINBOW_NOTES.length, 7);
    assert.equal(RAINBOW_SONGS.length, 3);
  });

  it("handles wrong note, mid-song advance, song completion, and finale completion", () => {
    const firstNote = RAINBOW_SONGS[0].notes[0];
    const wrongNote = (firstNote + 1) % 7;

    assert.deepEqual(advanceSongStep(0, 0, wrongNote), {
      matched: false,
      songCompleted: false,
      allCompleted: false,
      nextSongIndex: 0,
      nextStepIndex: 0,
    });

    assert.deepEqual(advanceSongStep(0, 0, firstNote), {
      matched: true,
      songCompleted: false,
      allCompleted: false,
      nextSongIndex: 0,
      nextStepIndex: 1,
    });

    const firstSongLastIdx = RAINBOW_SONGS[0].notes.length - 1;
    assert.deepEqual(
      advanceSongStep(0, firstSongLastIdx, RAINBOW_SONGS[0].notes[firstSongLastIdx]),
      {
        matched: true,
        songCompleted: true,
        allCompleted: false,
        nextSongIndex: 1,
        nextStepIndex: 0,
      }
    );

    const lastSongIdx = RAINBOW_SONGS.length - 1;
    const lastSongLastStep = RAINBOW_SONGS[lastSongIdx].notes.length - 1;
    assert.deepEqual(
      advanceSongStep(
        lastSongIdx,
        lastSongLastStep,
        RAINBOW_SONGS[lastSongIdx].notes[lastSongLastStep]
      ),
      {
        matched: true,
        songCompleted: true,
        allCompleted: true,
        nextSongIndex: lastSongIdx,
        nextStepIndex: lastSongLastStep,
      }
    );
  });
});
