export interface FoamPuff {
  x: number;
  y: number;
  r: number;
  targetR: number;
  phase: number;
  tint: "white" | "blue" | "pink";
  hasGlossBubble: boolean;
  washing: boolean;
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

export function spawnFoamPuffs(
  world: BathParticleWorld,
  x: number,
  y: number,
  count = 4,
  face: FaceGuardOval = DEFAULT_FACE_GUARD
): void {
  const tints: ReadonlyArray<FoamPuff["tint"]> = ["white", "white", "blue", "pink"];
  for (let i = 0; i < count; i++) {
    const jitterAng = Math.random() * Math.PI * 2;
    const jitterDist = 4 + Math.random() * 20;
    const rawX = x + Math.cos(jitterAng) * jitterDist;
    const rawY = y + Math.sin(jitterAng) * jitterDist;
    const pos = deflectFromFace(rawX, rawY, face);

    const targetR = 11 + Math.random() * 14;
    const puff: FoamPuff = {
      x: Math.max(20, Math.min(BATH_STAGE_W - 20, pos.x)),
      y: Math.max(120, Math.min(BATH_WATERLINE_Y + 6, pos.y)),
      r: targetR * 0.28,
      targetR,
      phase: Math.random() * Math.PI * 2,
      tint: tints[(world.nextId + i) % tints.length],
      hasGlossBubble: (world.nextId + i) % 3 === 0,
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
