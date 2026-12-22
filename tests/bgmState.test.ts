import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_BGM_VOLUME,
  DUCKED_BGM_VOLUME,
  resolveBgmTrack,
  resolveBgmVolume,
  resolveScreenAmbientMode,
  shouldPlayBgm,
} from "../src/utils/bgmState.ts";

describe("bgmState", () => {
  it("resolves the expected BGM track URL per ambient mode", () => {
    assert.equal(resolveBgmTrack("day"), "./assets/audio/bgm-sunny-island.mp3?v=1");
    assert.equal(resolveBgmTrack("space"), "./assets/audio/bgm-space-adventure.mp3?v=1");
    assert.equal(resolveBgmTrack("night"), "./assets/audio/bgm-space-adventure.mp3?v=1");
    assert.equal(resolveBgmTrack("off"), null);
  });

  it("ducks BGM volume smoothly when character voice is playing", () => {
    assert.equal(resolveBgmVolume({ isVoicePlaying: false }), DEFAULT_BGM_VOLUME);
    assert.equal(resolveBgmVolume({ isVoicePlaying: true }), DUCKED_BGM_VOLUME);
    assert.ok(DUCKED_BGM_VOLUME < DEFAULT_BGM_VOLUME);
  });

  it("plays BGM only when music is enabled, mode is active, and page is visible", () => {
    assert.equal(shouldPlayBgm({ musicEnabled: true, mode: "day", isPageHidden: false }), true);
    assert.equal(shouldPlayBgm({ musicEnabled: true, mode: "space", isPageHidden: false }), true);
    assert.equal(shouldPlayBgm({ musicEnabled: false, mode: "day", isPageHidden: false }), false);
    assert.equal(shouldPlayBgm({ musicEnabled: true, mode: "off", isPageHidden: false }), false);
    assert.equal(shouldPlayBgm({ musicEnabled: true, mode: "day", isPageHidden: true }), false);
  });

  it("maps app screens to the matching ambient mode", () => {
    assert.equal(resolveScreenAmbientMode("space-pop", true), "space");
    assert.equal(resolveScreenAmbientMode("home", true), "day");
    assert.equal(resolveScreenAmbientMode("sticker-book", true), "day");
    assert.equal(resolveScreenAmbientMode("lesson-map", true), "day");
    assert.equal(resolveScreenAmbientMode("color-pop", true), "day");
    assert.equal(resolveScreenAmbientMode("shadow-match", true), "day");
    assert.equal(resolveScreenAmbientMode("pattern-train", true), "day");
    assert.equal(resolveScreenAmbientMode("piano-rainbow", true), "off");
    assert.equal(resolveScreenAmbientMode("splash", true), "day");
    assert.equal(resolveScreenAmbientMode("parent-gate", true), "off");
    assert.equal(resolveScreenAmbientMode("parent-corner", true), "off");
    assert.equal(resolveScreenAmbientMode("home", false), "off");
  });
});
