import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STICKERS,
  STICKER_COST,
  TOTAL_LEVELS,
  canUnlockSticker,
  computeChildProgressSummary,
  isAllLevelsCompleted,
  pickNextSticker,
  unlockNextSticker,
} from "../src/utils/stickers.ts";

describe("stickers & endgame progress", () => {
  it("defines 12 unique 3D stickers with valid art asset paths", () => {
    assert.equal(STICKERS.length, 12);
    const ids = new Set(STICKERS.map((s) => s.id));
    assert.equal(ids.size, 12);
    for (const s of STICKERS) {
      assert.ok(s.img.startsWith("./assets/art/"), `Expected art path for ${s.id}`);
    }
  });

  it("checks gift unlock eligibility based on stars and remaining stickers", () => {
    const allIds = STICKERS.map((s) => s.id);
    assert.equal(STICKER_COST, 15);
    assert.equal(canUnlockSticker(14, []), false);
    assert.equal(canUnlockSticker(15, []), true);
    assert.equal(canUnlockSticker(50, allIds), false);
  });

  it("picks a guaranteed non-duplicate next sticker", () => {
    const first = pickNextSticker([], 0);
    assert.ok(first !== null);
    assert.equal(first.id, STICKERS[0].id);

    const second = pickNextSticker([first.id], 0);
    assert.ok(second !== null);
    assert.notEqual(second.id, first.id);

    const allIds = STICKERS.map((s) => s.id);
    assert.equal(pickNextSticker(allIds, 0.5), null);
  });

  it("deducts 15 stars and appends unlocked sticker atomically", () => {
    const result = unlockNextSticker({ stars: 20, unlockedStickers: [] }, 0);
    assert.ok(result !== null);
    assert.equal(result.stars, 5);
    assert.equal(result.unlockedStickers.length, 1);
    assert.equal(result.unlockedStickers[0], result.unlocked.id);

    assert.equal(unlockNextSticker({ stars: 10, unlockedStickers: [] }, 0), null);
  });

  it("detects when all 15 unique levels are completed", () => {
    assert.equal(TOTAL_LEVELS, 15);
    assert.equal(
      isAllLevelsCompleted([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]),
      true
    );
    assert.equal(isAllLevelsCompleted([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), false);
    assert.equal(
      isAllLevelsCompleted([1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
      false
    );
    assert.equal(isAllLevelsCompleted([1, 2, 3]), false);
  });

  it("computes accurate child progress summary for Parent Corner", () => {
    const summary = computeChildProgressSummary({
      stars: 25,
      completedLevels: [1, 2, 3, 4, 5, 5],
      unlockedStickers: ["momo-party", "piko-pilot"],
    });
    assert.deepEqual(summary, {
      completedCount: 5,
      totalLevels: 15,
      completionPercent: 33,
      stickerCount: 2,
      totalStickers: 12,
      isGrandChampion: false,
      canOpenGift: true,
    });
  });
});
