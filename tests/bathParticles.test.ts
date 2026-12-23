import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FACE_GUARD,
  MAX_FOAM_PUFFS,
  clearBathParticleWorld,
  createBathParticleWorld,
  spawnFoamPuffs,
  stepBathParticles,
} from "../src/utils/bathParticles.ts";

describe("bathParticles physics engine", () => {
  it("spawns spring-popping foam puffs capped at MAX_FOAM_PUFFS and protects face oval", () => {
    const world = createBathParticleWorld();
    assert.equal(world.puffs.length, 0);

    // Attempt spawning right on top of the protected face center
    spawnFoamPuffs(world, DEFAULT_FACE_GUARD.cx, DEFAULT_FACE_GUARD.cy, 6, DEFAULT_FACE_GUARD);
    assert.equal(world.puffs.length, 6);

    for (const p of world.puffs) {
      assert.ok(p.r < p.targetR, "new foam puffs should start smaller for pop-in animation");
      const nx = (p.x - DEFAULT_FACE_GUARD.cx) / DEFAULT_FACE_GUARD.rx;
      const ny = (p.y - DEFAULT_FACE_GUARD.cy) / DEFAULT_FACE_GUARD.ry;
      assert.ok(nx * nx + ny * ny >= 0.95, `puff (${p.x}, ${p.y}) encroached on face oval`);
    }

    // Flood spawning must respect MAX_FOAM_PUFFS cap
    for (let i = 0; i < 60; i++) {
      spawnFoamPuffs(world, 189, 320, 6, DEFAULT_FACE_GUARD);
    }
    assert.ok(world.puffs.length <= MAX_FOAM_PUFFS);
  });

  it("grows puffs, spawns gravity water jets/splashes/ripples, melts touched foam, and expires droplets", () => {
    const world = createBathParticleWorld();
    spawnFoamPuffs(world, 189, 315, 8, DEFAULT_FACE_GUARD);
    const initialR = world.puffs[0].r;

    // Step without spray: puffs grow smoothly toward targetR
    const idleResult = stepBathParticles(world, 0.1, null);
    assert.equal(idleResult.washedCount, 0);
    assert.ok(world.puffs[0].r > initialR);
    assert.equal(world.water.length, 0);

    // Aim shower spray directly onto the foam crown above Koko's head
    const spray = { x: 240, y: 245, active: true };
    let totalWashed = 0;
    for (let i = 0; i < 45; i++) {
      const res = stepBathParticles(world, 1 / 60, spray);
      totalWashed += res.washedCount;
    }

    assert.ok(world.water.some((w) => w.kind === "jet"), "should emit water jet droplets");
    assert.ok(
      world.water.some((w) => w.kind === "splash" || w.kind === "ripple"),
      "should spawn splashes or waterline ripples"
    );

    // Continue rinsing until foam melts and washes downward
    for (let i = 0; i < 150; i++) {
      const res = stepBathParticles(world, 1 / 60, { x: 225, y: 255, active: true });
      totalWashed += res.washedCount;
    }
    assert.ok(totalWashed > 0, `expected foam to wash away, got ${totalWashed}`);

    // Stop spraying and let water expire cleanly
    for (let i = 0; i < 180; i++) {
      stepBathParticles(world, 1 / 60, null);
    }
    assert.equal(world.water.length, 0);

    clearBathParticleWorld(world);
    assert.equal(world.puffs.length, 0);
  });
});
