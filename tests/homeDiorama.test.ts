import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  HOME_BOTTOM_ACTIONS,
  HOME_DIORAMA_MASCOTS,
  getHomeMascotById,
} from "../src/utils/homeDiorama.ts";
import { VOICE_CLIPS, normalizeVoiceKey } from "../src/utils/voiceManifest.ts";

describe("homeDiorama mascots", () => {
  it("defines all 4 living mascots with valid assets, safe bounds, and offline voices", () => {
    assert.deepEqual(
      HOME_DIORAMA_MASCOTS.map((m) => m.id),
      ["momo", "koko", "lulu", "piko"]
    );

    for (const mascot of HOME_DIORAMA_MASCOTS) {
      assert.match(mascot.image, /^\.\/assets\/[a-z0-9-]+\.png$/);
      assert.ok(mascot.leftPct >= 8 && mascot.leftPct <= 92, `${mascot.id} leftPct out of safe bounds`);
      assert.ok(mascot.bottomPct >= 16 && mascot.bottomPct <= 56, `${mascot.id} bottomPct out of safe bounds`);
      assert.ok(mascot.size > 0, `${mascot.id} size must be positive`);
      assert.ok(mascot.name.trim().length > 0, `${mascot.id} name must be non-empty`);
      assert.ok(mascot.speechText.trim().length > 0, `${mascot.id} speechText must be non-empty`);
      assert.ok(
        VOICE_CLIPS[normalizeVoiceKey(mascot.voiceText)],
        `Missing offline voice clip for mascot ${mascot.id}: ${mascot.voiceText}`
      );
    }
  });

  it("looks up mascots by id and returns undefined for unknown ids", () => {
    assert.equal(getHomeMascotById("momo")?.name, "Momo");
    assert.equal(getHomeMascotById("koko")?.name, "Koko");
    assert.equal(getHomeMascotById("lulu")?.name, "Lulu");
    assert.equal(getHomeMascotById("piko")?.name, "Piko");
    assert.equal(getHomeMascotById("unknown"), undefined);
  });
});

describe("homeDiorama bottom floating arcade bar", () => {
  it("defines exactly 3 symmetric floating actions with no 4-card grid items", () => {
    assert.equal(HOME_BOTTOM_ACTIONS.length, 3);
    assert.deepEqual(
      HOME_BOTTOM_ACTIONS.map((a) => ({
        target: a.target,
        label: a.label,
        variant: a.variant,
        primary: Boolean(a.primary),
      })),
      [
        { target: "games-grid", label: "GAME", variant: "gold", primary: false },
        { target: "lesson-map", label: "MAIN", variant: "cyan", primary: true },
        { target: "sticker-book", label: "STIKER", variant: "coral", primary: false },
      ]
    );
  });
});
