export interface FoamPuff {
  x: number;
  y: number;
  z: number;
  r: number;
  targetR: number;
  phase: number;
  seed: number;
  tint: "white" | "blue" | "pink";
  hasGlossBubble: boolean;
  washing: boolean;
}

export interface FoamLobeSpec {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  tint: FoamPuff["tint"];
}

export interface FoamBubbleSpec {
  x: number;
  y: number;
  z: number;
  r: number;
}

export interface FoamClusterSpecs {
  lobes: FoamLobeSpec[];
  bubble: FoamBubbleSpec | null;
}

export type WaterParticleKind = "jet" | "splash" | "ripple";

export interface WaterParticle {
  kind: WaterParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

export interface FaceGuardOval {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface SprayEmitter {
  x: number;
  y: number;
  active: boolean;
}

export interface BathParticleWorld {
  puffs: FoamPuff[];
  water: WaterParticle[];
  time: number;
  nextId: number;
}

export const BATH_STAGE_W = 378;
export const BATH_STAGE_H = 672;
export const BATH_WATERLINE_Y = 428;
export const MAX_FOAM_PUFFS = 110;
export const MAX_WATER_PARTICLES = 180;

export const DEFAULT_FACE_GUARD: FaceGuardOval = {
  cx: 189,
  cy: 360,
  rx: 36,
  ry: 25,
};

export const MASCOT_FOAM_BOUNDS: FaceGuardOval = {
  cx: 189,
  cy: 368,
  rx: 72,
  ry: 74,
};

export function createBathParticleWorld(): BathParticleWorld {
  return {
    puffs: [],
    water: [],
    time: 0,
    nextId: 1,
  };
}

export function clearBathParticleWorld(world: BathParticleWorld): void {
  world.puffs.length = 0;
  world.water.length = 0;
  world.time = 0;
}

function clampToBounds(
  x: number,
  y: number,
  bounds: FaceGuardOval
): { x: number; y: number } {
  const dx = x - bounds.cx;
  const dy = y - bounds.cy;
  const nx = dx / bounds.rx;
  const ny = dy / bounds.ry;
  const distSq = nx * nx + ny * ny;
  if (distSq <= 1) return { x, y };
  const scale = 1 / Math.sqrt(distSq);
  return {
    x: bounds.cx + dx * scale,
    y: bounds.cy + dy * scale,
  };
}

function deflectFromFace(
  x: number,
  y: number,
  face: FaceGuardOval
): { x: number; y: number } {
  const dx = x - face.cx;
  const dy = y - face.cy;
  const nx = dx / face.rx;
  const ny = dy / face.ry;
  const distSq = nx * nx + ny * ny;
  if (distSq >= 1) return { x, y };

  const dist = Math.sqrt(distSq);
  if (dist < 0.001) {
    // Push upward toward hair/foam crown by default so eyes/smile stay clear
    return { x: face.cx, y: face.cy - face.ry * 1.15 };
  }
  const push = 1.06 / dist;
  return {
    x: face.cx + dx * push,
    y: face.cy + dy * push,
  };
}

export function buildFoamClusterSpecs(
  puff: FoamPuff,
  time: number
): FoamClusterSpecs {
  const breathe = 1 + Math.sin(time * 2.8 + puff.phase) * 0.045;
  const r = puff.r * breathe;
  const s = puff.seed;
  const baseAng = (s * 2.399963) % (Math.PI * 2);

  const lobes: FoamLobeSpec[] = [
    {
      x: puff.x,
      y: puff.y,
      z: puff.z,
      rx: r * 1.08,
      ry: r * 0.96,
      rz: r * 0.86,
      tint: puff.tint,
    },
  ];

  // 2-3 clinging smaller satellite suds for lush organic 3D pillowiness
  const satCount = 2 + (s % 2);
  for (let i = 0; i < satCount; i++) {
    const ang = baseAng + (i * Math.PI * 2) / satCount + ((s + i) % 5) * 0.11;
    const dist = r * (0.58 + ((s + i * 3) % 4) * 0.08);
    const satScale = 0.44 + ((s * 3 + i * 5) % 4) * 0.07;
    const sr = r * satScale;
    const satTint: FoamPuff["tint"] =
      (s + i) % 5 === 0 ? "blue" : (s + i) % 7 === 0 ? "pink" : "white";
    lobes.push({
      x: puff.x + Math.cos(ang) * dist,
      y: puff.y + Math.sin(ang) * dist * 0.88,
      z: puff.z + 2 + i * 2.2,
      rx: sr * 1.04,
      ry: sr * 0.98,
      rz: sr * 0.9,
      tint: satTint,
    });
  }

  const bubble: FoamBubbleSpec | null =
    puff.hasGlossBubble && puff.r > 5
      ? {
          x: puff.x + Math.cos(baseAng + 0.9) * r * 0.42,
          y:
            puff.y +
            Math.sin(baseAng + 0.9) * r * 0.34 +
            Math.sin(time * 3.4 + puff.phase) * 0.8,
          z: puff.z + r * 0.72 + 4,
          r: r * 0.34,
        }
      : null;

  return { lobes, bubble };
}

export function spawnFoamPuffs(
  world: BathParticleWorld,
  x: number,
  y: number,
  count = 4,
  face: FaceGuardOval = DEFAULT_FACE_GUARD,
  bounds: FaceGuardOval = MASCOT_FOAM_BOUNDS
): void {
  const tints: ReadonlyArray<FoamPuff["tint"]> = ["white", "white", "blue", "pink"];
  for (let i = 0; i < count; i++) {
    const jitterAng = Math.random() * Math.PI * 2;
    const jitterDist = 3 + Math.random() * 14;
    const rawX = x + Math.cos(jitterAng) * jitterDist;
    const rawY = y + Math.sin(jitterAng) * jitterDist;

    const clampedInitial = clampToBounds(rawX, rawY, bounds);
    const deflected = deflectFromFace(clampedInitial.x, clampedInitial.y, face);
    const pos = clampToBounds(deflected.x, deflected.y, bounds);

    const targetR = 9 + Math.random() * 9;
    const seed = world.nextId;
    const puff: FoamPuff = {
      x: Math.max(20, Math.min(BATH_STAGE_W - 20, pos.x)),
      y: Math.max(120, Math.min(BATH_WATERLINE_Y + 4, pos.y)),
      z: 6 + ((seed * 7) % 24),
      r: targetR * 0.28,
      targetR,
      phase: Math.random() * Math.PI * 2,
      seed,
      tint: tints[(seed + i) % tints.length],
      hasGlossBubble: (seed + i) % 3 === 0,
      washing: false,
    };

    if (world.puffs.length >= MAX_FOAM_PUFFS) {
      world.puffs.shift();
    }
    world.puffs.push(puff);
    world.nextId += 1;
  }
}

export function stepBathParticles(
  world: BathParticleWorld,
  dt: number,
  spray: SprayEmitter | null
): { washedCount: number } {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  world.time += safeDt;

  let washedCount = 0;

  // 1. Emit parabolic multi-jet water streams when spraying
  if (spray && spray.active) {
    const jetCount = 6;
    for (let i = 0; i < jetCount; i++) {
      if (world.water.length >= MAX_WATER_PARTICLES) break;
      const spread = (i / (jetCount - 1)) - 0.5;
      world.water.push({
        kind: "jet",
        x: spray.x - 10 + spread * 10,
        y: spray.y + 8 + Math.random() * 4,
        vx: -115 + spread * 120 + (Math.random() - 0.5) * 18,
        vy: 170 + Math.random() * 65,
        r: 3.2 + Math.random() * 2.0,
        life: 0,
        maxLife: 0.72,
      });
    }

    // Impact splash zone below & slightly left of nozzle
    const impactX = spray.x - 36;
    const impactY = spray.y + 92;

    if (Math.random() < 0.7 && world.water.length < MAX_WATER_PARTICLES) {
      world.water.push({
        kind: "splash",
        x: impactX + (Math.random() - 0.5) * 44,
        y: Math.min(BATH_WATERLINE_Y, impactY + (Math.random() - 0.5) * 28),
        vx: (Math.random() - 0.5) * 150,
        vy: -120 - Math.random() * 90,
        r: 2.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.48,
      });
    }

    if (Math.random() < 0.35 && world.water.length < MAX_WATER_PARTICLES) {
      world.water.push({
        kind: "ripple",
        x: Math.max(70, Math.min(BATH_STAGE_W - 70, impactX + (Math.random() - 0.5) * 60)),
        y: BATH_WATERLINE_Y - 4 + (Math.random() - 0.5) * 10,
        vx: 0,
        vy: 0,
        r: 8,
        life: 0,
        maxLife: 0.55,
      });
    }

    // Physical water-to-foam wash collision along spray cone
    for (const p of world.puffs) {
      const dy = p.y - spray.y;
      if (dy >= -18 && dy <= 210) {
        const expectedX = spray.x - dy * 0.32;
        const halfCone = 34 + Math.max(0, dy) * 0.24;
        if (Math.abs(p.x - expectedX) <= halfCone) {
          p.washing = true;
          p.targetR -= 56 * safeDt;
          p.y += 62 * safeDt;
          p.x += (Math.random() - 0.5) * 28 * safeDt;
        }
      }
    }
  }

  // 2. Advance foam puffs (pop-in spring, breathing, melting)
  for (let i = world.puffs.length - 1; i >= 0; i--) {
    const p = world.puffs[i];
    const diff = p.targetR - p.r;
    p.r += diff * Math.min(1, safeDt * 12);

    if (p.washing && p.targetR > 0) {
      p.targetR -= 16 * safeDt;
      p.y += 28 * safeDt;
    }

    if (p.r < 2.2 || p.y > BATH_WATERLINE_Y + 28) {
      world.puffs.splice(i, 1);
      washedCount += 1;
    }
  }

  // 3. Advance water jets, splashes, and tub waterline ripples
  for (let i = world.water.length - 1; i >= 0; i--) {
    const w = world.water[i];
    w.life += safeDt;

    if (w.kind === "jet") {
      w.vy += 940 * safeDt;
      w.x += w.vx * safeDt;
      w.y += w.vy * safeDt;
      if (w.y >= BATH_WATERLINE_Y) {
        if (world.water.length < MAX_WATER_PARTICLES && Math.random() < 0.25) {
          world.water.push({
            kind: "ripple",
            x: w.x,
            y: BATH_WATERLINE_Y - 2,
            vx: 0,
            vy: 0,
            r: 6,
            life: 0,
            maxLife: 0.45,
          });
        }
        world.water.splice(i, 1);
        continue;
      }
    } else if (w.kind === "splash") {
      w.vy += 680 * safeDt;
      w.x += w.vx * safeDt;
      w.y += w.vy * safeDt;
    } else {
      w.r += 58 * safeDt;
    }

    if (w.life >= w.maxLife || w.y > BATH_STAGE_H + 20) {
      world.water.splice(i, 1);
    }
  }

  return { washedCount };
}
