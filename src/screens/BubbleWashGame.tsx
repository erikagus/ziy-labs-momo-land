import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import {
  playBoing,
  playBubblePop,
  playCelebration,
  playPeekGiggle,
  playPop,
  playSplash,
  playSquishPop,
  playTickle,
  speakId,
  unlockAudio,
} from "../utils/audio";
import { isActivationKey, shouldStepBathAnimation } from "../utils/a11y";
import {
  BATH_STAGE_H,
  BATH_STAGE_W,
  BathParticleWorld,
  DEFAULT_FACE_GUARD,
  MASCOT_FOAM_BOUNDS,
  clearBathParticleWorld,
  createBathParticleWorld,
  spawnFoamPuffs,
  stepBathParticles,
} from "../utils/bathParticles";
import {
  BathThreeRenderer,
  createBathThreeRenderer,
} from "../utils/bathThreeScene";
import {
  BUBBLE_WASH_ROUNDS,
  BUBBLE_WASH_TARGET_MASCOTS,
  BathMascotReaction,
  BubbleWashMascotId,
  BubbleWashSessionState,
  BubbleWashTool,
  applyBubbleWashRinse,
  applyBubbleWashScrub,
  createBubbleWashSession,
  getBathMascotSprite,
  getNextBathMascot,
  markMascotBathed,
  resolveBathMascotMood,
  selectBubbleWashTool,
} from "../utils/gameLogic";
import { impactLight, impactMedium } from "../utils/haptics";

interface BubbleWashGameProps {
  stars: number;
  onAddStars: (delta: number) => void;
  onBack: () => void;
  onOpenSettings: () => void;
  onComplete: () => void;
}

interface FloatingBubble {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  hue: string;
}

const MUD_CANVAS_SIZE = 280;
const DPR = 2;

// Exact mascot box inside virtual 378x672 (matches left 26.2%, width 47.6%, top 43.2%, height 27.4%)
const MASCOT_BOX = {
  left: 99,
  top: 290,
  width: 180,
  height: 184,
};

const GERM_POSITIONS: ReadonlyArray<{ x: number; y: number; rot: number }> = [
  { x: 35, y: 27, rot: -10 },
  { x: 65, y: 31, rot: 12 },
  { x: 36, y: 58, rot: -8 },
  { x: 63, y: 60, rot: 9 },
];

const PRIMARY_TOOLS: ReadonlyArray<{ id: BubbleWashTool; img: string; label: string }> = [
  { id: "sponge", img: "./assets/art/toy-loofah.png", label: "Busa" },
  { id: "shower", img: "./assets/art/toy-shower.png", label: "Siram" },
];

const BONUS_TOYS: ReadonlyArray<{ id: BubbleWashTool; img: string; label: string }> = [
  { id: "wand", img: "./assets/art/toy-bubble-wand.png", label: "Gelembung" },
  { id: "duck", img: "./assets/art/toy-duck.png", label: "Bebek" },
];

const PointerHandSvg: React.FC<{ rotate?: number }> = ({ rotate = 0 }) => (
  <svg
    aria-hidden="true"
    width="40"
    height="40"
    viewBox="0 0 24 24"
    style={{
      transform: `rotate(${rotate}deg)`,
      filter: "drop-shadow(0 3px 5px rgba(15,31,75,0.45))",
      pointerEvents: "none",
    }}
  >
    <path
      d="M12 2a2 2 0 0 1 2 2v5h1.2a2 2 0 0 1 1.9 1.4l.1.3a2 2 0 0 1 1.7 1.3l.3 1a2 2 0 0 1-.2 1.7l-1.9 3.4A4 4 0 0 1 13.6 20H10a4 4 0 0 1-3.6-2.3l-2.3-4.9a1.8 1.8 0 0 1 2.9-2L9 13V4a2 2 0 0 1 2-2Z"
      fill="#FFFFFF"
      stroke="#0F1F4B"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
  </svg>
);

const PRELOAD_MASCOT_SPRITES: readonly string[] = [
  "./assets/koko-dino.png",
  "./assets/art/koko-bath-sad.png",
  "./assets/art/koko-bath-laugh.png",
  "./assets/lulu-elephant.png",
  "./assets/art/lulu-bath-sad.png",
  "./assets/art/lulu-bath-laugh.png",
];

function paintOrganicMud(
  mudCanvas: HTMLCanvasElement,
  mascotImg: HTMLImageElement
): void {
  const ctx = mudCanvas.getContext("2d");
  if (!ctx) return;

  const temp = document.createElement("canvas");
  temp.width = MUD_CANVAS_SIZE;
  temp.height = MUD_CANVAS_SIZE;
  const tctx = temp.getContext("2d");
  if (!tctx) return;

  const splatters = [
    [108, 74, 34],
    [172, 72, 30],
    [140, 106, 28],
    [86, 128, 26],
    [194, 126, 26],
    [122, 146, 36],
    [168, 158, 30],
    [98, 162, 26],
    [142, 186, 34],
    [152, 124, 24],
    [116, 154, 24],
    [182, 102, 22],
    [96, 94, 22],
    [140, 168, 28],
  ];

  for (let i = 0; i < splatters.length; i++) {
    const [cx, cy, r] = splatters[i];
    const grad = tctx.createRadialGradient(cx - r * 0.15, cy - r * 0.15, r * 0.1, cx, cy, r);
    if (i % 3 === 0) {
      grad.addColorStop(0, "rgba(120, 74, 38, 0.88)");
      grad.addColorStop(0.62, "rgba(138, 90, 48, 0.68)");
      grad.addColorStop(1, "rgba(138, 90, 48, 0)");
    } else if (i % 3 === 1) {
      grad.addColorStop(0, "rgba(154, 108, 62, 0.82)");
      grad.addColorStop(0.58, "rgba(115, 76, 40, 0.58)");
      grad.addColorStop(1, "rgba(115, 76, 40, 0)");
    } else {
      grad.addColorStop(0, "rgba(105, 86, 66, 0.78)");
      grad.addColorStop(0.6, "rgba(122, 98, 72, 0.52)");
      grad.addColorStop(1, "rgba(122, 98, 72, 0)");
    }
    tctx.fillStyle = grad;
    tctx.beginPath();
    tctx.arc(cx, cy, r, 0, Math.PI * 2);
    tctx.fill();
  }

  // Mask strictly to the real 3D plush mascot PNG alpha silhouette
  tctx.globalCompositeOperation = "destination-in";
  tctx.drawImage(mascotImg, 0, 0, MUD_CANVAS_SIZE, MUD_CANVAS_SIZE);

  ctx.clearRect(0, 0, MUD_CANVAS_SIZE, MUD_CANVAS_SIZE);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(temp, 0, 0);
}

function eraseCanvasSoft(canvas: HTMLCanvasElement, x: number, y: number, radius: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const grad = ctx.createRadialGradient(x, y, radius * 0.25, x, y, radius);
  grad.addColorStop(0, "rgba(0, 0, 0, 1)");
  grad.addColorStop(0.75, "rgba(0, 0, 0, 0.85)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderBathFallback2D(ctx: CanvasRenderingContext2D, world: BathParticleWorld): void {
  ctx.clearRect(0, 0, BATH_STAGE_W, BATH_STAGE_H);

  // Soft outlineless radial fallback only for non-WebGL devices
  for (const w of world.water) {
    if (w.kind !== "ripple") continue;
    const t = w.life / w.maxLife;
    const alpha = Math.max(0, (1 - t) * 0.55);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2 * (1 - t * 0.5);
    ctx.beginPath();
    ctx.ellipse(w.x, w.y, w.r, w.r * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const p of world.puffs) {
    if (p.r < 1.5) continue;
    const grad = ctx.createRadialGradient(
      p.x - p.r * 0.28,
      p.y - p.r * 0.28,
      p.r * 0.1,
      p.x,
      p.y,
      p.r
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    grad.addColorStop(0.68, "rgba(240, 249, 255, 0.92)");
    grad.addColorStop(1, "rgba(219, 234, 254, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const w of world.water) {
    if (w.kind === "ripple") continue;
    const alpha = Math.max(0, (1 - (w.life / w.maxLife) * 0.65) * 0.78);
    ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const BubbleWashGame: React.FC<BubbleWashGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const [bathedIds, setBathedIds] = useState<BubbleWashMascotId[]>([]);
  const [session, setSession] = useState<BubbleWashSessionState>(() =>
    createBubbleWashSession("koko")
  );
  const [toolVirtualPos, setToolVirtualPos] = useState<{ x: number; y: number } | null>(null);
  const [isSpraying, setIsSpraying] = useState(false);
  const [reaction, setReaction] = useState<BathMascotReaction>("none");
  const [duckFloating, setDuckFloating] = useState(false);
  const [duckBounceKey, setDuckBounceKey] = useState(0);
  const [floatingBubbles, setFloatingBubbles] = useState<FloatingBubble[]>([]);
  const [confettiKey, setConfettiKey] = useState(0);
  const [starPopKey, setStarPopKey] = useState(0);

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const mudCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const threeRef = useRef<BathThreeRenderer | null>(null);
  const worldRef = useRef<BathParticleWorld>(createBathParticleWorld());
  const sprayRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const isPointerDownRef = useRef(false);
  const lastStrokePosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSplashTsRef = useRef(0);
  const lastScrubTsRef = useRef(0);
  const lastGiggleTsRef = useRef(0);
  const lastBubbleSpawnTsRef = useRef(0);
  const sweepAngleRef = useRef(0);
  const reactionTimerRef = useRef<number | null>(null);
  const danceTimerRef = useRef<number | null>(null);
  const rewardedSessionKeyRef = useRef<string | null>(null);
  const bubbleIdRef = useRef(1);

  const currentRound =
    BUBBLE_WASH_ROUNDS.find((r) => r.id === session.mascotId) ?? BUBBLE_WASH_ROUNDS[0];

  const triggerTransientReaction = useCallback(
    (next: Exclude<BathMascotReaction, "none" | "splash">, durationMs: number) => {
      setReaction(next);
      if (reactionTimerRef.current !== null) window.clearTimeout(reactionTimerRef.current);
      reactionTimerRef.current = window.setTimeout(() => {
        setReaction((curr) => (curr === next ? "none" : curr));
        reactionTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  useEffect(() => {
    PRELOAD_MASCOT_SPRITES.forEach((src) => {
      const pre = new Image();
      pre.src = src;
    });
    return () => {
      if (reactionTimerRef.current !== null) window.clearTimeout(reactionTimerRef.current);
      if (danceTimerRef.current !== null) window.clearTimeout(danceTimerRef.current);
    };
  }, []);

  // Initialize Three.js WebGL 3D foam/water renderer once per mount (zero context churn!)
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;

    const renderer = createBathThreeRenderer(canvas);
    threeRef.current = renderer;

    return () => {
      renderer?.dispose();
      threeRef.current = null;
    };
  }, []);

  // 60fps Full-Stage Physics & Rendering Loop (auto-pauses when hidden or idle)
  useEffect(() => {
    if (session.phase === "dance") return;

    let rafId = 0;
    let lastTs = performance.now();
    let hadActiveFrame = true;

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const world = worldRef.current;
      const shouldStep = shouldStepBathAnimation({
        phase: session.phase,
        pageHidden: document.hidden,
        puffCount: world.puffs.length,
        waterCount: world.water.length,
        isSpraying: Boolean(sprayRef.current?.active),
      });

      if (shouldStep) {
        hadActiveFrame = true;
        stepBathParticles(world, dt, sprayRef.current);
      }

      if (shouldStep || hadActiveFrame) {
        if (threeRef.current) {
          threeRef.current.render(world);
        } else {
          const canvas = fxCanvasRef.current;
          if (canvas) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.save();
              ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
              renderBathFallback2D(ctx, world);
              ctx.restore();
            }
          }
        }
        if (!shouldStep) {
          hadActiveFrame = false;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [session.mascotId, session.phase]);

  // Effortless Auto-Spray + Manual-Aim Shower Effect!
  // As soon as the child taps the Shower icon in rinse phase, water sprays gently
  // while sweeping above the mascot — and dragging manually overrides the aim anytime.
  useEffect(() => {
    if (session.phase !== "rinse" || session.activeTool !== "shower") {
      sprayRef.current = null;
      setIsSpraying(false);
      setReaction((prev) => (prev === "splash" ? "none" : prev));
      return;
    }

    setIsSpraying(true);
    setReaction("splash");

    const intervalId = window.setInterval(() => {
      if (isPointerDownRef.current) return;

      sweepAngleRef.current += 0.34;
      const sx = 222 + Math.sin(sweepAngleRef.current) * 56;
      const sy = 256 + Math.cos(sweepAngleRef.current * 0.7) * 20;
      setToolVirtualPos({ x: sx, y: sy });
      sprayRef.current = { x: sx, y: sy, active: true };

      if (mudCanvasRef.current) {
        const mx = ((sx - 28 - MASCOT_BOX.left) / MASCOT_BOX.width) * MUD_CANVAS_SIZE;
        const my = ((sy + 82 - MASCOT_BOX.top) / MASCOT_BOX.height) * MUD_CANVAS_SIZE;
        eraseCanvasSoft(mudCanvasRef.current, mx, my, 46);
      }

      const now = performance.now();
      if (now - lastSplashTsRef.current > 220) {
        playSplash();
        lastSplashTsRef.current = now;
      }

      setSession((curr) => applyBubbleWashRinse(curr, 4.8));
    }, 90);

    return () => {
      window.clearInterval(intervalId);
      sprayRef.current = null;
      setIsSpraying(false);
    };
  }, [session.phase, session.activeTool]);

  // Paint alpha-masked organic mud onto the real 3D mascot silhouette
  useEffect(() => {
    if (session.phase !== "scrub" || session.mudCleanPct > 0) return;

    clearBathParticleWorld(worldRef.current);
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || !mudCanvasRef.current) return;
      paintOrganicMud(mudCanvasRef.current, img);
    };
    img.src = currentRound.image;

    return () => {
      cancelled = true;
    };
  }, [session.mascotId, currentRound.image]);

  // Celebrate with Disco Dance upon finishing rinse
  useEffect(() => {
    if (session.phase !== "dance") return;

    const sessionKey = `${session.mascotId}-${bathedIds.length}`;
    if (rewardedSessionKeyRef.current === sessionKey) return;
    rewardedSessionKeyRef.current = sessionKey;

    sprayRef.current = null;
    setIsSpraying(false);
    setReaction("none");
    setToolVirtualPos(null);

    const mctx = mudCanvasRef.current?.getContext("2d");
    mctx?.clearRect(0, 0, MUD_CANVAS_SIZE, MUD_CANVAS_SIZE);
    clearBathParticleWorld(worldRef.current);
    if (threeRef.current) {
      threeRef.current.render(worldRef.current);
    } else {
      const fxCtx = fxCanvasRef.current?.getContext("2d");
      fxCtx?.clearRect(0, 0, BATH_STAGE_W * DPR, BATH_STAGE_H * DPR);
    }

    onAddStars(1);
    setConfettiKey((k) => k + 1);
    setStarPopKey((k) => k + 1);
    playCelebration();
    void impactMedium();
    speakId("Hore! Kamu hebat sekali!");

    const nextBathed = markMascotBathed(bathedIds, session.mascotId);
    setBathedIds(nextBathed);

    danceTimerRef.current = window.setTimeout(() => {
      danceTimerRef.current = null;
      const nextMascot = getNextBathMascot(nextBathed);
      if (!nextMascot) {
        onComplete();
      } else {
        clearBathParticleWorld(worldRef.current);
        sprayRef.current = null;
        setDuckFloating(false);
        setFloatingBubbles([]);
        setToolVirtualPos(null);
        setIsSpraying(false);
        rewardedSessionKeyRef.current = null;
        setSession(createBubbleWashSession(nextMascot));
      }
    }, 2600);
  }, [session.phase, session.mascotId, onAddStars, onComplete]);

  const spawnWandBubbles = useCallback(() => {
    const hues = [
      "rgba(186,230,253,0.78)",
      "rgba(252,231,243,0.78)",
      "rgba(254,240,138,0.74)",
      "rgba(221,214,254,0.78)",
    ];
    const fresh: FloatingBubble[] = Array.from({ length: 8 }, (_, i) => ({
      id: bubbleIdRef.current++,
      xPct: 38 + Math.random() * 24,
      yPct: 48 + Math.random() * 10,
      size: 26 + Math.random() * 24,
      hue: hues[i % hues.length],
    }));
    setFloatingBubbles((prev) => [...prev.slice(-10), ...fresh]);
    triggerTransientReaction("blow", 1100);
    playBubblePop(1);
    playPeekGiggle();
    void impactLight();
  }, [triggerTransientReaction]);

  const popFloatingBubble = (id: number) => {
    unlockAudio();
    playBubblePop(2);
    void impactLight();
    setFloatingBubbles((prev) => prev.filter((b) => b.id !== id));
  };

  const handleRackSelect = (tool: BubbleWashTool) => {
    unlockAudio();
    playSquishPop();
    void impactLight();
    setSession((prev) => selectBubbleWashTool(prev, tool));
    if (tool === "wand") {
      sprayRef.current = null;
      setIsSpraying(false);
      spawnWandBubbles();
    } else if (tool === "duck") {
      sprayRef.current = null;
      setIsSpraying(false);
      playBoing();
      setDuckFloating(true);
      setDuckBounceKey((k) => k + 1);
      triggerTransientReaction("bonk", 700);
    } else if (tool === "shower") {
      setToolVirtualPos({ x: 244, y: 260 });
    } else {
      sprayRef.current = null;
      setIsSpraying(false);
    }
  };

  const applyInteractionAt = (clientX: number, clientY: number, isInitialTap: boolean) => {
    if (!sceneRef.current || session.phase === "dance") return;
    unlockAudio();

    const rect = sceneRef.current.getBoundingClientRect();
    const vx = Math.max(0, Math.min(BATH_STAGE_W, ((clientX - rect.left) / rect.width) * BATH_STAGE_W));
    const vy = Math.max(0, Math.min(BATH_STAGE_H, ((clientY - rect.top) / rect.height) * BATH_STAGE_H));

    setToolVirtualPos({ x: vx, y: vy });

    if (session.activeTool === "wand") {
      if (isInitialTap) spawnWandBubbles();
      return;
    }

    if (session.activeTool === "duck") {
      if (isInitialTap) {
        playBoing();
        void impactLight();
        setDuckFloating(true);
        setDuckBounceKey((k) => k + 1);
        triggerTransientReaction("bonk", 700);
      }
      return;
    }

    const now = performance.now();
    const prev = lastStrokePosRef.current;
    const dist = prev ? Math.hypot(vx - prev.x, vy - prev.y) : 14;
    if (!isInitialTap && dist < 4) return;
    lastStrokePosRef.current = { x: vx, y: vy };

    if (session.activeTool === "sponge") {
      const nearMascot =
        vx >= MASCOT_BOX.left - 8 &&
        vx <= MASCOT_BOX.left + MASCOT_BOX.width + 8 &&
        vy >= MASCOT_BOX.top - 8 &&
        vy <= MASCOT_BOX.top + MASCOT_BOX.height + 6;

      if (nearMascot) {
        triggerTransientReaction("tickle", 340);
        spawnFoamPuffs(worldRef.current, vx, vy, 4, DEFAULT_FACE_GUARD, MASCOT_FOAM_BOUNDS);

        if (now - lastGiggleTsRef.current > 980) {
          lastGiggleTsRef.current = now;
          if (Math.random() > 0.45) {
            playTickle();
          } else {
            playPeekGiggle();
          }
        }

        if (now - lastBubbleSpawnTsRef.current > 400) {
          lastBubbleSpawnTsRef.current = now;
          const hues = [
            "rgba(186,230,253,0.75)",
            "rgba(252,231,243,0.7)",
            "rgba(255,255,255,0.8)",
          ];
          setFloatingBubbles((list) => [
            ...list.slice(-8),
            {
              id: bubbleIdRef.current++,
              xPct: (vx / BATH_STAGE_W) * 100 - 4,
              yPct: (vy / BATH_STAGE_H) * 100 - 4,
              size: 15 + Math.random() * 14,
              hue: hues[Math.floor(Math.random() * hues.length)],
            },
          ]);
        }

        if (mudCanvasRef.current && session.phase === "scrub") {
          const mx = ((vx - MASCOT_BOX.left) / MASCOT_BOX.width) * MUD_CANVAS_SIZE;
          const my = ((vy - MASCOT_BOX.top) / MASCOT_BOX.height) * MUD_CANVAS_SIZE;
          eraseCanvasSoft(mudCanvasRef.current, mx, my, 44);
        }

        if (session.phase === "scrub") {
          let hitGerm: number | undefined;
          const relX = ((vx - MASCOT_BOX.left) / MASCOT_BOX.width) * 100;
          const relY = ((vy - MASCOT_BOX.top) / MASCOT_BOX.height) * 100;
          GERM_POSITIONS.forEach((gp, idx) => {
            if (session.removedGerms.includes(idx)) return;
            if (Math.hypot(relX - gp.x, relY - gp.y) <= 20) hitGerm = idx;
          });

          if (hitGerm !== undefined) {
            playPop(hitGerm);
            void impactLight();
          } else if (now - lastScrubTsRef.current > 140) {
            playBubblePop(0);
            lastScrubTsRef.current = now;
          }

          setSession((curr) =>
            applyBubbleWashScrub(curr, Math.min(5.5, 2.2 + dist * 0.08), hitGerm)
          );
        } else if (now - lastScrubTsRef.current > 160) {
          playBubblePop(0);
          lastScrubTsRef.current = now;
        }
      }
      return;
    }

    if (session.activeTool === "shower") {
      sprayRef.current = { x: vx, y: vy, active: true };
      setIsSpraying(true);
      setReaction("splash");

      if (session.phase === "rinse") {
        if (mudCanvasRef.current) {
          const mx = ((vx - 28 - MASCOT_BOX.left) / MASCOT_BOX.width) * MUD_CANVAS_SIZE;
          const my = ((vy + 82 - MASCOT_BOX.top) / MASCOT_BOX.height) * MUD_CANVAS_SIZE;
          eraseCanvasSoft(mudCanvasRef.current, mx, my, 48);
        }
        if (now - lastSplashTsRef.current > 170) {
          playSplash();
          lastSplashTsRef.current = now;
        }
        setSession((curr) =>
          applyBubbleWashRinse(curr, Math.min(7.5, 3.0 + dist * 0.14))
        );
      }
    }
  };

  const roundDisplay = `${Math.min(bathedIds.length + 1, BUBBLE_WASH_TARGET_MASCOTS)}/${BUBBLE_WASH_TARGET_MASCOTS}`;

  const promptText =
    session.phase === "dance"
      ? `Hore, ${currentRound.name} bersih wangi!`
      : session.phase === "rinse"
        ? session.activeTool === "shower"
          ? "Asyik, siram sampai bersih!"
          : "Ketuk shower di kanan!"
        : session.activeTool === "wand"
          ? "Tap gelembung warna-warni!"
          : session.activeTool === "duck"
            ? `Main bebek bareng ${currentRound.name}!`
            : `Gosok busa di badan ${currentRound.name}!`;

  const mascotMood = resolveBathMascotMood({
    phase: session.phase,
    mudCleanPct: session.mudCleanPct,
    reaction: isSpraying && session.phase === "rinse" ? "splash" : reaction,
  });

  const mascotAnimate =
    session.phase === "dance"
      ? { y: [0, -22, 0, -12, 0], rotate: [-6, 6, -6, 6, 0], scale: [1, 1.09, 1.02, 1.07, 1] }
      : mascotMood === "bonk"
        ? { scaleX: [1, 1.12, 0.94, 1], scaleY: [1, 0.86, 1.06, 1], y: [0, 8, -4, 0] }
        : mascotMood === "tickle"
          ? { scaleX: [1, 1.06, 0.95, 1], scaleY: [1, 0.94, 1.05, 1], rotate: [-3, 3, -2, 0] }
          : mascotMood === "splash"
            ? { y: [0, -4, 0], rotate: [-2, 2, -2] }
            : mascotMood === "blow"
              ? { scale: [1, 1.04, 1], rotate: [0, -3, 0] }
              : mascotMood === "dirty"
                ? { x: [-1.5, 1.5, -1.5, 0], y: [0, 1, 0] }
                : { y: [0, -2, 0] };

  const mascotTransition =
    session.phase === "dance"
      ? { duration: 1.0, repeat: Infinity, ease: "easeInOut" as const }
      : mascotMood === "bonk"
        ? { duration: 0.45, ease: "easeOut" as const }
        : mascotMood === "tickle"
          ? { duration: 0.34, ease: "easeInOut" as const }
          : mascotMood === "splash"
            ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" as const }
            : mascotMood === "blow"
              ? { duration: 0.7, ease: "easeInOut" as const }
              : mascotMood === "dirty"
                ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const }
                : { duration: 2.3, repeat: Infinity, ease: "easeInOut" as const };

  const mascotFilter =
    session.phase === "dance"
      ? "drop-shadow(0 0 20px rgba(254,240,138,0.92))"
      : mascotMood === "splash"
        ? "drop-shadow(0 0 12px rgba(125,211,252,0.75))"
        : undefined;

  const showScrubGhostHand =
    session.phase === "scrub" &&
    session.activeTool === "sponge" &&
    session.mudCleanPct === 0 &&
    !toolVirtualPos;

  const showShowerPointer = session.phase === "rinse" && session.activeTool !== "shower";

  const renderShelfButton = (tool: { id: BubbleWashTool; img: string; label: string }) => {
    const isActive = session.activeTool === tool.id;
    const isTakenFromShelf = isActive && (tool.id === "sponge" || tool.id === "shower");
    const shouldHint =
      (session.phase === "scrub" && tool.id === "sponge" && !isActive) ||
      (session.phase === "rinse" && tool.id === "shower" && !isActive);

    return (
      <motion.button
        key={tool.id}
        type="button"
        aria-label={tool.label}
        aria-pressed={isActive}
        whileTap={{ scale: 0.85 }}
        animate={shouldHint ? { scale: [1, 1.14, 1] } : undefined}
        transition={shouldHint ? { duration: 0.95, repeat: Infinity } : undefined}
        onPointerDown={(e) => {
          e.stopPropagation();
          handleRackSelect(tool.id);
        }}
        onKeyDown={(e) => {
          if (isActivationKey(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            handleRackSelect(tool.id);
          }
        }}
        style={{
          position: "relative",
          width: 48,
          height: 48,
          borderRadius: 15,
          background: isTakenFromShelf
            ? "rgba(255,255,255,0.28)"
            : shouldHint
              ? "linear-gradient(180deg, #FEF08A 0%, #FACC15 100%)"
              : isActive
                ? "linear-gradient(180deg, #BAE6FD 0%, #38BDF8 100%)"
                : "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(241,245,249,0.88) 100%)",
          border: isTakenFromShelf
            ? "2px dashed rgba(15,31,75,0.28)"
            : shouldHint
              ? "3px solid #0F1F4B"
              : isActive
                ? "2.5px solid #0F1F4B"
                : "1.8px solid rgba(255,255,255,0.95)",
          boxShadow: isTakenFromShelf
            ? "inset 0 2px 5px rgba(15,31,75,0.12)"
            : shouldHint
              ? "0 0 0 4px rgba(250,204,21,0.58), 0 3px 0 #0F1F4B"
              : "0 2px 6px rgba(15,31,75,0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 3,
          cursor: "pointer",
        }}
      >
        <img
          src={tool.img}
          alt={tool.label}
          draggable={false}
          style={{
            width: 38,
            height: 38,
            objectFit: "contain",
            opacity: isTakenFromShelf ? 0.34 : 1,
            transition: "opacity 0.2s ease",
          }}
        />
      </motion.button>
    );
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#C7EAF9",
        overflow: "hidden",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      <ConfettiBurst triggerKey={confettiKey} count={30} originY="48%" />
      <FloatingStarPop burstKey={starPopKey} text="+1" />

      {/* Centered Pixel-Locked 9:16 Layered Bathtub Stage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        <div
          ref={sceneRef}
          tabIndex={0}
          role="application"
          aria-label="Area Mandi Busa — geser untuk menggosok atau tekan Enter atau Spasi"
          onKeyDown={(e) => {
            if (!isActivationKey(e.key) || session.phase === "dance" || !sceneRef.current) return;
            e.preventDefault();
            const rect = sceneRef.current.getBoundingClientRect();
            const cx = rect.left + rect.width * 0.5;
            const cy = rect.top + rect.height * 0.56;
            applyInteractionAt(cx, cy, true);
          }}
          onPointerDown={(e) => {
            if (session.phase === "dance") return;
            isPointerDownRef.current = true;
            lastStrokePosRef.current = null;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            applyInteractionAt(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => {
            if (!isPointerDownRef.current || session.phase === "dance") return;
            applyInteractionAt(e.clientX, e.clientY, false);
          }}
          onPointerUp={() => {
            isPointerDownRef.current = false;
            lastStrokePosRef.current = null;
            if (session.activeTool !== "shower") {
              sprayRef.current = null;
              setIsSpraying(false);
              setToolVirtualPos(null);
            }
          }}
          onPointerCancel={() => {
            isPointerDownRef.current = false;
            lastStrokePosRef.current = null;
            if (session.activeTool !== "shower") {
              sprayRef.current = null;
              setIsSpraying(false);
              setToolVirtualPos(null);
            }
          }}
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            maxWidth: "100%",
            aspectRatio: "756 / 1344",
            cursor: session.phase === "dance" ? "default" : "grab",
          }}
        >
          {/* LAYER 1: Empty Front-Facing Bathroom + Tub Water */}
          <img
            src="./assets/art/bg-bath-room-front.webp"
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "fill",
              zIndex: 1,
              pointerEvents: "none",
            }}
          />

          {/* LAYER 2: Mascot + Alpha-Masked Organic Mud + Wiggly Germs (ALWAYS inside tub behind front rim!) */}
          <div
            style={{
              position: "absolute",
              left: "26.2%",
              width: "47.6%",
              top: "43.2%",
              height: "27.4%",
              zIndex: 6,
              pointerEvents: "none",
            }}
          >
            <motion.div
              key={currentRound.id}
              animate={mascotAnimate}
              transition={mascotTransition}
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
                zIndex: 4,
                filter: mascotFilter,
              }}
            >
              <img
                src={getBathMascotSprite(session.mascotId, mascotMood)}
                alt={currentRound.name}
                draggable={false}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  pointerEvents: "none",
                }}
              />
            </motion.div>

            {/* Lightweight subtle micro-FX overlay complementing the 3D plush sprites */}
            <AnimatePresence>
              {mascotMood === "bonk" && (
                <motion.span
                  key={`bonk-spark-${duckBounceKey}`}
                  initial={{ scale: 0.4, opacity: 0, y: 10 }}
                  animate={{ scale: [0.6, 1.35, 1], opacity: [0, 1, 0], y: -22 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "4%",
                    marginLeft: -14,
                    fontSize: 28,
                    lineHeight: 1,
                    color: "#FACC15",
                    textShadow: "0 2px 0 #92400E, 0 0 10px rgba(254,240,138,0.95)",
                    zIndex: 5,
                    pointerEvents: "none",
                  }}
                >
                  ✦
                </motion.span>
              )}
            </AnimatePresence>

            {mascotMood === "splash" && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 5,
                  pointerEvents: "none",
                  overflow: "hidden",
                }}
              >
                {[
                  { left: "28%", top: "24%", delay: 0 },
                  { left: "50%", top: "18%", delay: 0.16 },
                  { left: "69%", top: "28%", delay: 0.3 },
                ].map((drop, i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, 56], opacity: [0, 0.85, 0] }}
                    transition={{
                      duration: 0.58,
                      delay: drop.delay,
                      repeat: Infinity,
                      ease: "easeIn",
                    }}
                    style={{
                      position: "absolute",
                      left: drop.left,
                      top: drop.top,
                      width: 4,
                      height: 18,
                      borderRadius: 999,
                      background:
                        "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(125,211,252,0.85) 100%)",
                    }}
                  />
                ))}
              </div>
            )}

            <canvas
              ref={mudCanvasRef}
              width={MUD_CANVAS_SIZE}
              height={MUD_CANVAS_SIZE}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 6,
                pointerEvents: "none",
              }}
            />

            <AnimatePresence>
              {session.phase === "scrub" &&
                GERM_POSITIONS.map((gp, idx) => {
                  if (session.removedGerms.includes(idx)) return null;
                  return (
                    <motion.img
                      key={`germ-${idx}`}
                      src="./assets/art/toy-germ.png"
                      alt="Kuman"
                      draggable={false}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{
                        scale: [1, 1.08, 1],
                        rotate: [gp.rot - 8, gp.rot + 8, gp.rot - 8],
                        opacity: 1,
                      }}
                      exit={{
                        scale: [1, 1.38, 0.2],
                        x: idx % 2 === 0 ? -130 : 130,
                        y: -145,
                        rotate: idx % 2 === 0 ? -520 : 520,
                        opacity: 0,
                        transition: { duration: 0.52, ease: "easeOut" },
                      }}
                      transition={{
                        scale: { duration: 1.5, delay: idx * 0.15, repeat: Infinity, ease: "easeInOut" },
                        rotate: { duration: 1.5, delay: idx * 0.15, repeat: Infinity, ease: "easeInOut" },
                      }}
                      style={{
                        position: "absolute",
                        left: `${gp.x}%`,
                        top: `${gp.y}%`,
                        width: 38,
                        height: 38,
                        marginLeft: -19,
                        marginTop: -19,
                        objectFit: "contain",
                        zIndex: 10,
                        filter: "drop-shadow(0 3px 4px rgba(15,31,75,0.28))",
                        pointerEvents: "none",
                      }}
                    />
                  );
                })}
            </AnimatePresence>

            <AnimatePresence>
              {duckFloating && session.phase !== "dance" && (
                <motion.img
                  key={duckBounceKey}
                  src="./assets/art/toy-duck.png"
                  alt="Bebek Karet"
                  draggable={false}
                  initial={{ y: -155, x: -46, scale: 0.8, rotate: -18 }}
                  animate={{
                    y: [-155, -24, -68, 12],
                    x: [-46, -42, -16, 18],
                    scale: [0.85, 1.1, 0.96, 1],
                    rotate: [-18, 18, -12, 0],
                  }}
                  transition={{ duration: 0.82, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    right: -20,
                    bottom: 24,
                    width: 58,
                    height: 58,
                    objectFit: "contain",
                    zIndex: 11,
                    filter: "drop-shadow(0 5px 7px rgba(15,31,75,0.24))",
                    pointerEvents: "none",
                  }}
                />
              )}
            </AnimatePresence>
          </div>

          {/* LAYER 2.5: FULL-STAGE UNCLIPPED 60FPS FOAM & WATER PHYSICS CANVAS */}
          <canvas
            ref={fxCanvasRef}
            width={BATH_STAGE_W * DPR}
            height={BATH_STAGE_H * DPR}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              zIndex: 10,
              pointerEvents: "none",
            }}
          />

          {/* LAYER 3: Sliced Front Bathtub Rim + Ducky */}
          <img
            src="./assets/art/bg-bath-tub-front-rim.png"
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "fill",
              zIndex: 12,
              pointerEvents: "none",
            }}
          />

          {/* Non-reader Ghost Hand Scrub Cue (disappears once child touches mascot!) */}
          <AnimatePresence>
            {showScrubGhostHand && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x: [-40, 40, -40], y: [0, -8, 0] }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{
                  opacity: { duration: 0.25 },
                  x: { duration: 1.7, repeat: Infinity, ease: "easeInOut" },
                  y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" },
                }}
                style={{
                  position: "absolute",
                  left: "45%",
                  top: "52%",
                  display: "flex",
                  alignItems: "center",
                  zIndex: 27,
                  pointerEvents: "none",
                }}
              >
                <img
                  src="./assets/art/toy-loofah.png"
                  alt=""
                  draggable={false}
                  style={{ width: 52, height: 52, objectFit: "contain", opacity: 0.92 }}
                />
                <div style={{ marginLeft: -18, marginTop: 18 }}>
                  <PointerHandSvg rotate={-16} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* LAYER 4: Active 3D Tool Following Finger */}
          {toolVirtualPos && session.phase !== "dance" && (
            <div
              style={{
                position: "absolute",
                left: `${(toolVirtualPos.x / BATH_STAGE_W) * 100}%`,
                top: `${(toolVirtualPos.y / BATH_STAGE_H) * 100}%`,
                zIndex: 26,
                pointerEvents: "none",
              }}
            >
              {session.activeTool === "shower" ? (
                <motion.img
                  src="./assets/art/toy-shower.png"
                  alt="Shower"
                  draggable={false}
                  animate={isSpraying ? { rotate: [-12, -8, -12], y: [0, -2, 0] } : { rotate: -6, y: [0, -4, 0] }}
                  transition={{ duration: isSpraying ? 0.28 : 1.6, repeat: Infinity }}
                  style={{
                    width: 92,
                    height: 92,
                    objectFit: "contain",
                    transform: "translate(-22%, -46%)",
                    filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.28))",
                  }}
                />
              ) : session.activeTool === "wand" ? (
                <img
                  src="./assets/art/toy-bubble-wand.png"
                  alt="Wand"
                  draggable={false}
                  style={{
                    width: 78,
                    height: 78,
                    objectFit: "contain",
                    transform: "translate(-50%, -50%) rotate(-12deg)",
                    filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.24))",
                  }}
                />
              ) : session.activeTool === "sponge" ? (
                <img
                  src="./assets/art/toy-loofah.png"
                  alt="Loofah"
                  draggable={false}
                  style={{
                    width: 82,
                    height: 82,
                    objectFit: "contain",
                    transform: "translate(-50%, -50%) rotate(-10deg)",
                    filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.26))",
                  }}
                />
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Disco Spotlight Overlay during Victory Dance */}
      <AnimatePresence>
        {session.phase === "dance" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.36)",
              zIndex: 14,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            {[
              { color: "rgba(244,114,182,0.44)", left: "8%", rot: [-18, 12, -18] },
              { color: "rgba(56,189,248,0.42)", left: "38%", rot: [10, -10, 10] },
              { color: "rgba(250,204,21,0.44)", left: "66%", rot: [16, -14, 16] },
            ].map((beam, i) => (
              <motion.div
                key={i}
                animate={{ rotate: beam.rot }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  position: "absolute",
                  top: -40,
                  left: beam.left,
                  width: 140,
                  height: 760,
                  transformOrigin: "top center",
                  background: `linear-gradient(180deg, ${beam.color} 0%, rgba(255,255,255,0) 82%)`,
                  clipPath: "polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)",
                }}
              />
            ))}

            <motion.div
              initial={{ y: -90 }}
              animate={{ y: 82, rotate: 360 }}
              transition={{
                y: { type: "spring", stiffness: 200, damping: 18 },
                rotate: { duration: 4, repeat: Infinity, ease: "linear" },
              }}
              style={{
                position: "absolute",
                left: "50%",
                marginLeft: -34,
                width: 68,
                height: 68,
                borderRadius: 999,
                background:
                  "radial-gradient(circle at 32% 30%, #FFFFFF 0%, #CBD5E1 35%, #64748B 80%, #1E293B 100%)",
                border: "3px solid #0F1F4B",
                boxShadow: "0 0 28px rgba(255,255,255,0.85), 0 0 48px rgba(56,189,248,0.65)",
              }}
            />

            {["♪", "♫", "♪", "♫"].map((note, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: [0, 1, 0], y: -120, x: [0, idx % 2 === 0 ? 18 : -18, 0] }}
                transition={{ duration: 1.8, delay: idx * 0.3, repeat: Infinity }}
                style={{
                  position: "absolute",
                  left: `${18 + idx * 20}%`,
                  bottom: "42%",
                  fontSize: 34,
                  fontWeight: 900,
                  color: ["#FDE047", "#F472B6", "#38BDF8", "#86EFAC"][idx],
                  textShadow: "0 2px 0 #0F1F4B",
                }}
              >
                {note}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Poppable Floating Soap Bubbles */}
      <AnimatePresence>
        {floatingBubbles.map((b) => (
          <motion.button
            key={b.id}
            type="button"
            aria-label="Pecahkan gelembung"
            initial={{ scale: 0.2, opacity: 0, y: 0 }}
            animate={{ scale: 1, opacity: 1, y: -220, x: [0, 14, -10, 0] }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 4.5, ease: "easeOut" }}
            onPointerDown={(e) => {
              e.stopPropagation();
              popFloatingBubble(b.id);
            }}
            onKeyDown={(e) => {
              if (isActivationKey(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                popFloatingBubble(b.id);
              }
            }}
            style={{
              position: "absolute",
              left: `${b.xPct}%`,
              top: `${b.yPct}%`,
              width: b.size,
              height: b.size,
              borderRadius: 999,
              background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.95) 0%, ${b.hue} 65%, rgba(255,255,255,0.35) 100%)`,
              border: "1.8px solid rgba(255,255,255,0.95)",
              boxShadow: "inset 0 -3px 6px rgba(14,165,233,0.22)",
              zIndex: 28,
              cursor: "pointer",
            }}
          />
        ))}
      </AnimatePresence>

      {/* Clean Minimal Top HUD (Zero Cluttered Bottom Text!) */}
      <div style={{ position: "relative", zIndex: 20 }}>
        <GameTopBar
          title="MANDI BUSA"
          titleColor="#FFE14D"
          stars={stars}
          onBack={onBack}
          onOpenSettings={onOpenSettings}
        />

        <GamePromptBanner
          text={promptText}
          theme={session.phase === "dance" ? "emerald" : "sky"}
          badgeText={roundDisplay}
        />
      </div>

      {/* Tactile Frosted-Glass Bathroom Caddy (Tools vs Bonus Toys) */}
      {session.phase !== "dance" && (
        <div
          style={{
            position: "absolute",
            right: 8,
            top: "27%",
            width: 62,
            padding: "8px 5px",
            borderRadius: 24,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.84) 0%, rgba(224,242,254,0.82) 100%)",
            border: "2px solid rgba(255,255,255,0.95)",
            boxShadow:
              "0 6px 16px rgba(15,31,75,0.14), inset 0 2px 0 rgba(255,255,255,0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            zIndex: 30,
          }}
        >
          {PRIMARY_TOOLS.map(renderShelfButton)}

          <div
            style={{
              width: 34,
              height: 2,
              borderRadius: 999,
              backgroundColor: "rgba(15,31,75,0.14)",
            }}
          />

          {BONUS_TOYS.map(renderShelfButton)}

          {/* Bouncing Pointer Hand Cue Pointing Directly at Shower Icon */}
          <AnimatePresence>
            {showShowerPointer && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: [0, 8, 0] }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.2 },
                  x: { duration: 0.75, repeat: Infinity, ease: "easeInOut" },
                }}
                style={{
                  position: "absolute",
                  left: -46,
                  top: 66,
                  pointerEvents: "none",
                }}
              >
                <PointerHandSvg rotate={90} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Celebratory Badge Only During Victory Dance */}
      <AnimatePresence>
        {session.phase === "dance" && (
          <motion.div
            initial={{ scale: 0.7, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 22,
              zIndex: 30,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                padding: "10px 26px",
                borderRadius: 999,
                background: "linear-gradient(180deg, #FEF08A 0%, #FACC15 100%)",
                border: "3px solid #0F1F4B",
                boxShadow: "0 4px 0 #0F1F4B",
                fontFamily: "var(--font-titan)",
                fontSize: 20,
                color: "#78350F",
              }}
            >
              Joget Kinclong! ⭐
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
