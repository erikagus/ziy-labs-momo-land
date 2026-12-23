import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FACE_GUARD,
  MASCOT_FOAM_BOUNDS,
  MAX_FOAM_PUFFS,
  buildFoamClusterSpecs,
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

  it("clamps foam puffs inside mascot silhouette bounds with volumetric z depth", () => {
    const world = createBathParticleWorld();
    // Try spawning far outside mascot (over the rubber duck / empty tub air)
    spawnFoamPuffs(world, 40, 370, 10, DEFAULT_FACE_GUARD, MASCOT_FOAM_BOUNDS);
    assert.equal(world.puffs.length, 10);

    for (const p of world.puffs) {
      assert.ok(Number.isFinite(p.z) && p.z >= 4 && p.z <= 36, `invalid foam z=${p.z}`);
      const bnx = (p.x - MASCOT_FOAM_BOUNDS.cx) / MASCOT_FOAM_BOUNDS.rx;
      const bny = (p.y - MASCOT_FOAM_BOUNDS.cy) / MASCOT_FOAM_BOUNDS.ry;
      assert.ok(
        bnx * bnx + bny * bny <= 1.08,
        `puff (${p.x}, ${p.y}) escaped MASCOT_FOAM_BOUNDS`
      );
      const fnx = (p.x - DEFAULT_FACE_GUARD.cx) / DEFAULT_FACE_GUARD.rx;
      const fny = (p.y - DEFAULT_FACE_GUARD.cy) / DEFAULT_FACE_GUARD.ry;
      assert.ok(
        fnx * fnx + fny * fny >= 0.95,
        `puff (${p.x}, ${p.y}) encroached on DEFAULT_FACE_GUARD`
      );
    }
  });

  it("builds deterministic multi-lobe 3D foam clusters with optional iridescent bubble", () => {
    const world = createBathParticleWorld();
    spawnFoamPuffs(world, 189, 315, 6, DEFAULT_FACE_GUARD, MASCOT_FOAM_BOUNDS);

    const puff = world.puffs.find((p) => p.hasGlossBubble) ?? world.puffs[0];
    puff.r = 12;
    puff.hasGlossBubble = true;

    const cluster = buildFoamClusterSpecs(puff, 1.25);
    assert.ok(
      cluster.lobes.length >= 3 && cluster.lobes.length <= 4,
      `expected 3..4 lobes, got ${cluster.lobes.length}`
    );
    for (const lobe of cluster.lobes) {
      assert.ok(
        Number.isFinite(lobe.x) &&
          Number.isFinite(lobe.y) &&
          Number.isFinite(lobe.z) &&
          lobe.rx > 0 &&
          lobe.ry > 0 &&
          lobe.rz > 0
      );
    }
    assert.ok(cluster.bubble !== null, "expected iridescent bubble when hasGlossBubble && r > 5");
    assert.ok(cluster.bubble.r > 0 && cluster.bubble.z > cluster.lobes[0].z);

    // Deterministic output for same puff & time
    const repeat = buildFoamClusterSpecs(puff, 1.25);
    assert.deepEqual(repeat, cluster);

    // Tiny melting puffs omit the glossy satellite bubble
    puff.r = 4;
    assert.equal(buildFoamClusterSpecs(puff, 1.25).bubble, null);
  });
});
