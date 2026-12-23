import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isActivationKey, shouldStepBathAnimation } from "../src/utils/a11y.ts";

describe("a11y & performance helpers", () => {
  it("recognizes only Enter and Space as keyboard button activation keys", () => {
    assert.equal(isActivationKey("Enter"), true);
    assert.equal(isActivationKey(" "), true);
    assert.equal(isActivationKey("Escape"), false);
    assert.equal(isActivationKey("Tab"), false);
    assert.equal(isActivationKey("a"), false);
    assert.equal(isActivationKey("ArrowDown"), false);
  });

  it("pauses the 60fps bath loop when dancing, hidden, or completely idle", () => {
    assert.equal(
      shouldStepBathAnimation({
        phase: "dance",
        pageHidden: false,
        puffCount: 10,
        waterCount: 5,
        isSpraying: true,
      }),
      false
    );
    assert.equal(
      shouldStepBathAnimation({
        phase: "scrub",
        pageHidden: true,
        puffCount: 10,
        waterCount: 0,
        isSpraying: false,
      }),
      false
    );
    assert.equal(
      shouldStepBathAnimation({
        phase: "scrub",
        pageHidden: false,
        puffCount: 0,
        waterCount: 0,
        isSpraying: false,
      }),
      false
    );
    assert.equal(
      shouldStepBathAnimation({
        phase: "scrub",
        pageHidden: false,
        puffCount: 1,
        waterCount: 0,
        isSpraying: false,
      }),
      true
    );
    assert.equal(
      shouldStepBathAnimation({
        phase: "rinse",
        pageHidden: false,
        puffCount: 0,
        waterCount: 0,
        isSpraying: true,
      }),
      true
    );
    assert.equal(
      shouldStepBathAnimation({
        phase: "rinse",
        pageHidden: false,
        puffCount: 0,
        waterCount: 3,
        isSpraying: false,
      }),
      true
    );
  });
});
