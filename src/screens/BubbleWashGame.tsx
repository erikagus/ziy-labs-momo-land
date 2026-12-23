import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { ToyButton } from "../components/GameUI";
import { ConfettiBurst, FloatingStarPop } from "../components/JuiceEffects";
import {
  playBoing,
  playBubblePop,
  playCelebration,
  playPop,
  playSplash,
  playSquishPop,
  playTouchSparkle,
  speakId,
  unlockAudio,
} from "../utils/audio";
import {
  BUBBLE_WASH_ROUNDS,
  BUBBLE_WASH_TARGET_MASCOTS,
  BubbleWashMascotId,
  BubbleWashSessionState,
  BubbleWashTool,
  applyBubbleWashRinse,
  applyBubbleWashScrub,
  createBubbleWashSession,
  isBathGoalComplete,
  markMascotBathed,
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

const CANVAS_SIZE = 280;

const GERM_POSITIONS: ReadonlyArray<{ x: number; y: number; rot: number }> = [
  { x: 35, y: 29, rot: -10 },
  { x: 65, y: 33, rot: 12 },
  { x: 37, y: 58, rot: -8 },
  { x: 62, y: 60, rot: 9 },
];

const PICKER_THOUGHT_ICON: Record<BubbleWashMascotId, string> = {
  koko: "./assets/art/toy-loofah.png",
  lulu: "./assets/art/toy-shower.png",
  momo: "./assets/art/toy-duck.png",
};

const RACK_TOOLS: ReadonlyArray<{
  id: BubbleWashTool;
  img: string;
  label: string;
}> = [
  { id: "sponge", img: "./assets/art/toy-loofah.png", label: "Busa" },
  { id: "shower", img: "./assets/art/toy-shower.png", label: "Siram" },
  { id: "wand", img: "./assets/art/toy-bubble-wand.png", label: "Gelembung" },
  { id: "duck", img: "./assets/art/toy-duck.png", label: "Bebek" },
];

function paintOrganicMud(
  mudCanvas: HTMLCanvasElement,
  mascotImage: HTMLImageElement
): void {
  const ctx = mudCanvas.getContext("2d");
  if (!ctx) return;

  const temp = document.createElement("canvas");
  temp.width = CANVAS_SIZE;
  temp.height = CANVAS_SIZE;
  const tctx = temp.getContext("2d");
  if (!tctx) return;

  // Concentrate soft painterly earthy mud splatters across upper body & belly visible above tub rim
  const splatters = [
    [108, 72, 34],
    [164, 68, 28],
    [136, 98, 28],
    [88, 122, 24],
    [188, 118, 26],
    [126, 138, 36],
    [166, 152, 30],
    [100, 156, 26],
    [138, 178, 32],
    [148, 116, 22],
    [114, 146, 24],
    [176, 96, 20],
    [98, 86, 20],
    [138, 158, 28],
  ];

  for (let i = 0; i < splatters.length; i++) {
    const [cx, cy, r] = splatters[i];
    const grad = tctx.createRadialGradient(cx - r * 0.15, cy - r * 0.15, r * 0.1, cx, cy, r);
    if (i % 3 === 0) {
      grad.addColorStop(0, "rgba(120, 74, 38, 0.9)");
      grad.addColorStop(0.62, "rgba(138, 90, 48, 0.7)");
      grad.addColorStop(1, "rgba(138, 90, 48, 0)");
    } else if (i % 3 === 1) {
      grad.addColorStop(0, "rgba(154, 108, 62, 0.86)");
      grad.addColorStop(0.58, "rgba(115, 76, 40, 0.62)");
      grad.addColorStop(1, "rgba(115, 76, 40, 0)");
    } else {
      grad.addColorStop(0, "rgba(105, 86, 66, 0.82)");
      grad.addColorStop(0.6, "rgba(122, 98, 72, 0.56)");
      grad.addColorStop(1, "rgba(122, 98, 72, 0)");
    }
    tctx.fillStyle = grad;
    tctx.beginPath();
    tctx.arc(cx, cy, r, 0, Math.PI * 2);
    tctx.fill();

    for (let d = 0; d < 2; d++) {
      const ang = i * 2.1 + d * 2.6;
      const dx = cx + Math.cos(ang) * r * 0.62;
      const dy = cy + Math.sin(ang) * r * 0.55;
      tctx.beginPath();
      tctx.arc(dx, dy, r * 0.28, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  tctx.globalCompositeOperation = "destination-in";
  const iw = mascotImage.naturalWidth || CANVAS_SIZE;
  const ih = mascotImage.naturalHeight || CANVAS_SIZE;
  const scale = Math.min(CANVAS_SIZE / iw, CANVAS_SIZE / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  tctx.drawImage(mascotImage, (CANVAS_SIZE - dw) / 2, (CANVAS_SIZE - dh) / 2, dw, dh);

  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(temp, 0, 0);
}

function paintFoamCloud(
  foamCanvas: HTMLCanvasElement,
  x: number,
  y: number,
  foamSprite: HTMLImageElement | null
): void {
  const ctx = foamCanvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.globalCompositeOperation = "source-over";

  if (foamSprite && foamSprite.complete && foamSprite.naturalWidth > 0) {
    // Stamp 2-3 lush overlapping rotated 3D soap foam clouds (BabyBus style!)
    const count = 2 + (Math.random() > 0.45 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const size = 56 + Math.random() * 34;
      const jx = x + (Math.random() - 0.5) * 28;
      const jy = y + (Math.random() - 0.5) * 26;
      const rot = (Math.random() - 0.5) * 1.4;
      ctx.save();
      ctx.translate(jx, jy);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.94 + Math.random() * 0.06;
      ctx.drawImage(foamSprite, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Fallback creamy puff if sprite hasn't loaded yet
  for (let i = 0; i < 4; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * 16;
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist;
    const r = 13 + Math.random() * 14;
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const ShowerWaterStream: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const jets = [
    { x1: 28, y1: 12, x2: 4, y2: 124 },
    { x1: 31, y1: 14, x2: 16, y2: 128 },
    { x1: 34, y1: 15, x2: 28, y2: 130 },
    { x1: 37, y1: 16, x2: 40, y2: 132 },
    { x1: 40, y1: 16, x2: 52, y2: 130 },
    { x1: 43, y1: 15, x2: 64, y2: 126 },
    { x1: 46, y1: 13, x2: 76, y2: 120 },
  ];

  return (
    <svg
      width="92"
      height="146"
      viewBox="0 0 88 144"
      style={{
        position: "absolute",
        top: 34,
        left: -26,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      {/* Translucent fan mist glow */}
      <polygon
        points="26,10 49,12 78,124 2,126"
        fill="rgba(125,211,252,0.22)"
      />
      {/* 7 Distinct glossy animated multi-jet water streams */}
      {jets.map((j, i) => (
        <g key={i}>
          <line
            x1={j.x1}
            y1={j.y1}
            x2={j.x2}
            y2={j.y2}
            stroke="rgba(56,189,248,0.82)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <motion.line
            x1={j.x1}
            y1={j.y1}
            x2={j.x2}
            y2={j.y2}
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="10 12"
            animate={{ strokeDashoffset: [22, 0] }}
            transition={{
              duration: 0.32 + (i % 3) * 0.04,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </g>
      ))}
      {/* Impact splash crown & bouncing droplets */}
      <motion.g
        animate={{ scale: [0.88, 1.15, 0.88], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 0.34, repeat: Infinity }}
        style={{ transformOrigin: "40px 124px" }}
      >
        <path
          d="M14 126 Q24 108 32 120 Q40 100 48 120 Q58 106 68 126"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {[
          [10, 108],
          [22, 98],
          [38, 94],
          [56, 98],
          [70, 110],
          [16, 134],
          [42, 138],
          [64, 134],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx % 2 === 0 ? 3.5 : 2.6}
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="1.2"
          />
        ))}
      </motion.g>
    </svg>
  );
};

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

export const BubbleWashGame: React.FC<BubbleWashGameProps> = ({
  stars,
  onAddStars,
  onBack,
  onOpenSettings,
  onComplete,
}) => {
  const [bathedIds, setBathedIds] = useState<BubbleWashMascotId[]>([]);
  const [session, setSession] = useState<BubbleWashSessionState | null>(null);
  const [toolPos, setToolPos] = useState<{ xPct: number; yPct: number } | null>(null);
  const [isHoldingRinseBtn, setIsHoldingRinseBtn] = useState(false);
  const [duckFloating, setDuckFloating] = useState(false);
  const [duckBounceKey, setDuckBounceKey] = useState(0);
  const [floatingBubbles, setFloatingBubbles] = useState<FloatingBubble[]>([]);
  const [confettiKey, setConfettiKey] = useState(0);
  const [starPopKey, setStarPopKey] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const mudCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const foamCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const foamSpriteRef = useRef<HTMLImageElement | null>(null);
  const isPointerDownRef = useRef(false);
  const lastStrokePosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSplashTsRef = useRef(0);
  const lastScrubTsRef = useRef(0);
  const lastBubbleSpawnTsRef = useRef(0);
  const rinseSweepRef = useRef<number | null>(null);
  const rinseSweepAngleRef = useRef(0);
  const danceTimerRef = useRef<number | null>(null);
  const rewardedSessionKeyRef = useRef<string | null>(null);
  const bubbleIdRef = useRef(1);

  const currentRound = session
    ? BUBBLE_WASH_ROUNDS.find((r) => r.id === session.mascotId) ?? BUBBLE_WASH_ROUNDS[0]
    : null;

  useEffect(() => {
    const img = new Image();
    img.src = "./assets/art/toy-foam-puff.png";
    foamSpriteRef.current = img;
    return () => {
      if (rinseSweepRef.current !== null) window.clearInterval(rinseSweepRef.current);
      if (danceTimerRef.current !== null) window.clearTimeout(danceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!session || !currentRound) return;
    if (session.phase !== "scrub" || session.mudCleanPct > 0) return;

    const img = new Image();
    img.src = currentRound.image;
    const drawMud = () => {
      if (mudCanvasRef.current) {
        paintOrganicMud(mudCanvasRef.current, img);
      }
      if (foamCanvasRef.current) {
        const fctx = foamCanvasRef.current.getContext("2d");
        fctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      }
    };
    if (img.complete) {
      drawMud();
    } else {
      img.onload = drawMud;
    }
  }, [session?.mascotId, currentRound]);

  useEffect(() => {
    if (!session || session.phase !== "dance") return;

    const sessionKey = `${session.mascotId}-${bathedIds.length}`;
    if (rewardedSessionKeyRef.current === sessionKey) return;
    rewardedSessionKeyRef.current = sessionKey;

    if (rinseSweepRef.current !== null) {
      window.clearInterval(rinseSweepRef.current);
      rinseSweepRef.current = null;
    }
    setIsHoldingRinseBtn(false);
    setToolPos(null);

    const mctx = mudCanvasRef.current?.getContext("2d");
    mctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const fctx = foamCanvasRef.current?.getContext("2d");
    fctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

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
      if (isBathGoalComplete(nextBathed)) {
        onComplete();
      } else {
        setSession(null);
        setDuckFloating(false);
        setFloatingBubbles([]);
      }
    }, 2600);
  }, [session?.phase, session?.mascotId, onAddStars, onComplete]);

  const spawnWandBubbles = useCallback(() => {
    const hues = [
      "rgba(186,230,253,0.72)",
      "rgba(252,231,243,0.72)",
      "rgba(254,240,138,0.68)",
      "rgba(221,214,254,0.72)",
    ];
    const fresh: FloatingBubble[] = Array.from({ length: 8 }, (_, i) => ({
      id: bubbleIdRef.current++,
      xPct: 14 + Math.random() * 64,
      yPct: 40 + Math.random() * 24,
      size: 28 + Math.random() * 22,
      hue: hues[i % hues.length],
    }));
    setFloatingBubbles((prev) => [...prev.slice(-10), ...fresh]);
    playBubblePop(1);
    void impactLight();
  }, []);

  const popFloatingBubble = (id: number) => {
    unlockAudio();
    playBubblePop(2);
    void impactLight();
    setFloatingBubbles((prev) => prev.filter((b) => b.id !== id));
  };

  const startBath = (mascotId: BubbleWashMascotId) => {
    unlockAudio();
    playSquishPop();
    playTouchSparkle(0.6);
    void impactMedium();
    setDuckFloating(false);
    setFloatingBubbles([]);
    setToolPos(null);
    rewardedSessionKeyRef.current = null;
    setSession(createBubbleWashSession(mascotId));
    speakId("Yey! Ayo kita mulai!");
  };

  const handleRackSelect = (tool: BubbleWashTool) => {
    unlockAudio();
    playSquishPop();
    void impactLight();
    setSession((prev) => (prev ? selectBubbleWashTool(prev, tool) : prev));
    if (tool === "wand") {
      spawnWandBubbles();
    } else if (tool === "duck") {
      playBoing();
      setDuckFloating(true);
      setDuckBounceKey((k) => k + 1);
    } else if (tool === "shower") {
      setToolPos({ xPct: 74, yPct: 14 });
    }
  };

  const applyInteractionAt = (clientX: number, clientY: number, isInitialTap: boolean) => {
    if (!stageRef.current || !session || session.phase === "dance") return;
    unlockAudio();

    const rect = stageRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const cx = relX * CANVAS_SIZE;
    const cy = relY * CANVAS_SIZE;

    setToolPos({ xPct: relX * 100, yPct: relY * 100 });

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
      }
      return;
    }

    const now = performance.now();
    const prev = lastStrokePosRef.current;
    const dist = prev ? Math.hypot(cx - prev.x, cy - prev.y) : 14;
    if (!isInitialTap && dist < 5) return;
    lastStrokePosRef.current = { x: cx, y: cy };

    if (session.activeTool === "sponge" && session.phase === "scrub") {
      if (mudCanvasRef.current) eraseCanvasSoft(mudCanvasRef.current, cx, cy, 34);
      if (foamCanvasRef.current) {
        paintFoamCloud(foamCanvasRef.current, cx, cy, foamSpriteRef.current);
      }

      if (now - lastBubbleSpawnTsRef.current > 380) {
        lastBubbleSpawnTsRef.current = now;
        const hues = [
          "rgba(186,230,253,0.72)",
          "rgba(252,231,243,0.68)",
          "rgba(255,255,255,0.78)",
        ];
        setFloatingBubbles((prev) => [
          ...prev.slice(-8),
          {
            id: bubbleIdRef.current++,
            xPct: 24 + Math.random() * 44,
            yPct: 44 + Math.random() * 14,
            size: 16 + Math.random() * 14,
            hue: hues[Math.floor(Math.random() * hues.length)],
          },
        ]);
      }

      let hitGerm: number | undefined;
      GERM_POSITIONS.forEach((gp, idx) => {
        if (session.removedGerms.includes(idx)) return;
        if (Math.hypot(relX * 100 - gp.x, relY * 100 - gp.y) <= 18) hitGerm = idx;
      });

      if (hitGerm !== undefined) {
        playPop(hitGerm);
        void impactLight();
      } else if (now - lastScrubTsRef.current > 140) {
        playBubblePop(0);
        lastScrubTsRef.current = now;
      }

      setSession((curr) =>
        curr ? applyBubbleWashScrub(curr, Math.min(5.5, 2.4 + dist * 0.08), hitGerm) : curr
      );
      return;
    }

    if (session.activeTool === "sponge" && session.phase === "rinse") {
      if (foamCanvasRef.current) {
        paintFoamCloud(foamCanvasRef.current, cx, cy, foamSpriteRef.current);
      }
      if (now - lastScrubTsRef.current > 150) {
        playBubblePop(0);
        lastScrubTsRef.current = now;
      }
      return;
    }

    if (session.activeTool === "shower" && session.phase === "rinse") {
      if (foamCanvasRef.current) eraseCanvasSoft(foamCanvasRef.current, cx, cy, 44);
      if (mudCanvasRef.current) eraseCanvasSoft(mudCanvasRef.current, cx, cy, 40);
      if (now - lastSplashTsRef.current > 170) {
        playSplash();
        lastSplashTsRef.current = now;
      }
      setSession((curr) =>
        curr ? applyBubbleWashRinse(curr, Math.min(8, 3.4 + dist * 0.14)) : curr
      );
    }
  };

  const startHoldRinse = () => {
    unlockAudio();
    setSession((curr) => (curr ? selectBubbleWashTool(curr, "shower") : curr));
    setIsHoldingRinseBtn(true);
    if (rinseSweepRef.current !== null) window.clearInterval(rinseSweepRef.current);

    rinseSweepRef.current = window.setInterval(() => {
      rinseSweepAngleRef.current += 0.55;
      const sx = 50 + Math.sin(rinseSweepAngleRef.current) * 32;
      const sy = 38 + Math.cos(rinseSweepAngleRef.current * 0.7) * 24;
      setToolPos({ xPct: sx, yPct: sy });

      const cx = (sx / 100) * CANVAS_SIZE;
      const cy = (sy / 100) * CANVAS_SIZE;
      if (foamCanvasRef.current) eraseCanvasSoft(foamCanvasRef.current, cx, cy, 48);
      if (mudCanvasRef.current) eraseCanvasSoft(mudCanvasRef.current, cx, cy, 44);

      const now = performance.now();
      if (now - lastSplashTsRef.current > 190) {
        playSplash();
        lastSplashTsRef.current = now;
      }

      setSession((curr) => (curr ? applyBubbleWashRinse(curr, 7.5) : curr));
    }, 110);
  };

  const stopHoldRinse = () => {
    setIsHoldingRinseBtn(false);
    setToolPos(null);
    if (rinseSweepRef.current !== null) {
      window.clearInterval(rinseSweepRef.current);
      rinseSweepRef.current = null;
    }
  };

  // --- STAGE A: Cozy Honey-Wood Nursery Character Picker (NO Bathtub Behind!) ---
  if (!session || !currentRound) {
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "#F6E7CB",
          overflow: "hidden",
        }}
      >
        {/* Pixel-locked 9:16 Nursery Floor Stage */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: 'url("./assets/art/bg-bath-picker.png")',
            backgroundSize: "cover",
            backgroundPosition: "center bottom",
            pointerEvents: "none",
          }}
        />

        {/* Clean De-cluttered Top HUD (Only TopBar + 1 Banner!) */}
        <div style={{ position: "relative", zIndex: 20 }}>
          <GameTopBar
            title="MANDI BUSA"
            titleColor="#FFE14D"
            stars={stars}
            onBack={onBack}
            onOpenSettings={onOpenSettings}
          />
          <GamePromptBanner
            text="Pilih teman yang mau mandi!"
            theme="sky"
            badgeText={`${bathedIds.length}/${BUBBLE_WASH_TARGET_MASCOTS}`}
          />
        </div>

        {/* 3 Buddies Firmly Grounded on the Honey-Wood Floor */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "15%",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-evenly",
            padding: "0 12px",
            zIndex: 15,
          }}
        >
          {BUBBLE_WASH_ROUNDS.map((buddy, idx) => {
            const isDone = bathedIds.includes(buddy.id);
            return (
              <motion.button
                key={buddy.id}
                type="button"
                aria-label={`Mandikan ${buddy.name}`}
                whileTap={{ scaleX: 1.06, scaleY: 0.9, y: 4 }}
                animate={{ y: [0, -5, 0] }}
                transition={{
                  y: { duration: 2.3, delay: idx * 0.25, repeat: Infinity, ease: "easeInOut" },
                }}
                onPointerDown={() => startBath(buddy.id)}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                {/* Generous Unclipped Thought Bubble */}
                <div
                  style={{
                    position: "relative",
                    marginBottom: 10,
                    minWidth: isDone ? 86 : 62,
                    height: isDone ? 36 : 52,
                    padding: isDone ? "0 12px" : "4px",
                    borderRadius: 999,
                    backgroundColor: isDone ? "#DCFCE7" : "#FFFFFF",
                    border: "2.8px solid #0F1F4B",
                    boxShadow: "0 4px 0 #0F1F4B",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  {isDone ? (
                    <span
                      style={{
                        fontFamily: "var(--font-titan)",
                        fontSize: 12,
                        color: "#15803D",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ✓ Bersih!
                    </span>
                  ) : (
                    <img
                      src={PICKER_THOUGHT_ICON[buddy.id]}
                      alt=""
                      draggable={false}
                      style={{ width: 36, height: 36, objectFit: "contain" }}
                    />
                  )}
                  <div
                    style={{
                      position: "absolute",
                      bottom: -7,
                      left: "50%",
                      marginLeft: -5,
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      backgroundColor: isDone ? "#DCFCE7" : "#FFFFFF",
                      border: "2.2px solid #0F1F4B",
                    }}
                  />
                </div>

                {/* Mascot standing cleanly with soft contact shadow on wood floor */}
                <div
                  style={{
                    position: "relative",
                    width: 108,
                    height: 108,
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      bottom: 2,
                      width: 72,
                      height: 15,
                      borderRadius: 999,
                      backgroundColor: "rgba(92, 58, 24, 0.28)",
                      filter: "blur(3px)",
                      pointerEvents: "none",
                    }}
                  />
                  <img
                    src={buddy.image}
                    alt={buddy.name}
                    draggable={false}
                    style={{
                      position: "relative",
                      width: 106,
                      height: 106,
                      objectFit: "contain",
                      filter: isDone
                        ? "drop-shadow(0 0 14px rgba(254,240,138,0.9))"
                        : undefined,
                    }}
                  />
                  {!isDone && (
                    <>
                      <div
                        style={{
                          position: "absolute",
                          left: 30,
                          top: 34,
                          width: 18,
                          height: 14,
                          borderRadius: 999,
                          background: "radial-gradient(circle, rgba(120,74,38,0.78) 0%, rgba(120,74,38,0) 80%)",
                          pointerEvents: "none",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          right: 28,
                          bottom: 24,
                          width: 22,
                          height: 16,
                          borderRadius: 999,
                          background: "radial-gradient(circle, rgba(138,90,48,0.75) 0%, rgba(138,90,48,0) 80%)",
                          pointerEvents: "none",
                        }}
                      />
                    </>
                  )}
                </div>

                {/* Crisp Name Pill Sitting on Foreground Wood Floor */}
                <div
                  style={{
                    marginTop: 8,
                    padding: "4px 14px",
                    borderRadius: 999,
                    backgroundColor: isDone ? "#22C55E" : "#0EA5E9",
                    border: "2.6px solid #0F1F4B",
                    boxShadow: "0 3.5px 0 #0F1F4B",
                    fontFamily: "var(--font-titan)",
                    fontSize: 13.5,
                    color: "#FFFFFF",
                    textShadow: "0 1.5px 0 #0F1F4B",
                  }}
                >
                  {buddy.name}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- STAGE B & C: Pixel-Locked 3-Layer Front-Facing Bathtub Stack ---
  const progressValue =
    session.phase === "scrub"
      ? session.mudCleanPct
      : session.phase === "rinse"
        ? session.rinsePct
        : 100;

  const promptText =
    session.phase === "dance"
      ? `Yey! ${currentRound.name} bersih & wangi!`
      : session.phase === "rinse"
        ? session.activeTool === "shower"
          ? `Siram busa ${currentRound.name} sampai bersih!`
          : "Ketuk ikon shower di kanan!"
        : session.activeTool === "wand"
          ? "Tap gelembung warna-warni!"
          : session.activeTool === "duck"
            ? `Main bebek bareng ${currentRound.name}!`
            : `Gosok lumpur di badan ${currentRound.name}!`;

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
      <FloatingStarPop burstKey={starPopKey} text="+1 ⭐" />

      {/* Centered Pixel-Locked 9:16 Layered Bathtub Scene (bg -> mascot -> front rim) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            maxWidth: "100%",
            aspectRatio: "756 / 1344",
          }}
        >
          {/* LAYER 1: Empty Front-Facing Bathroom + Water Surface */}
          <img
            src="./assets/art/bg-bath-room-front.png"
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

          {/* LAYER 2: Interactive Mascot Waist-Deep Inside the Bathtub */}
          <div
            ref={stageRef}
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
              if (!isHoldingRinseBtn) setToolPos(null);
            }}
            onPointerCancel={() => {
              isPointerDownRef.current = false;
              lastStrokePosRef.current = null;
              if (!isHoldingRinseBtn) setToolPos(null);
            }}
            style={{
              position: "absolute",
              left: "26.2%",
              width: "47.6%",
              top: "43.2%",
              height: "27.4%",
              zIndex: session.phase === "dance" ? 16 : 6,
              pointerEvents: "auto",
              cursor: session.phase === "dance" ? "default" : "grab",
            }}
          >
            <motion.img
              key={currentRound.id}
              src={currentRound.image}
              alt={currentRound.name}
              draggable={false}
              animate={
                session.phase === "dance"
                  ? { y: [0, -26, 0, -14, 0], rotate: [-10, 10, -10, 10, 0], scale: [1, 1.12, 1.04, 1.1, 1] }
                  : { y: [0, -2.5, 0] }
              }
              transition={
                session.phase === "dance"
                  ? { duration: 1.05, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 2.3, repeat: Infinity, ease: "easeInOut" }
              }
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                position: "relative",
                zIndex: 4,
                filter:
                  session.phase === "dance"
                    ? "drop-shadow(0 0 22px rgba(254,240,138,0.95))"
                    : undefined,
                pointerEvents: "none",
              }}
            />

            {/* Alpha-Masked Organic Mud Canvas */}
            <canvas
              ref={mudCanvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 6,
                pointerEvents: "none",
              }}
            />

            {/* Fluffy Layered Soap Foam Canvas */}
            <canvas
              ref={foamCanvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                zIndex: 8,
                pointerEvents: "none",
              }}
            />

            {/* 4 Cute Wiggly Germs on Upper Body */}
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
                    exit={{ scale: 0, rotate: 180, opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      delay: idx * 0.15,
                      repeat: Infinity,
                      ease: "easeInOut",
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

            {/* Extra Bouncing Rubber Duck Toy */}
            <AnimatePresence>
              {duckFloating && session.phase !== "dance" && (
                <motion.img
                  key={duckBounceKey}
                  src="./assets/art/toy-duck.png"
                  alt="Bebek Karet"
                  draggable={false}
                  initial={{ y: -80, x: 40, scale: 0.4, rotate: 20 }}
                  animate={{ y: [0, -14, 0, -6, 0], x: 0, scale: 1, rotate: [0, -8, 5, 0] }}
                  transition={{ duration: 0.8 }}
                  style={{
                    position: "absolute",
                    right: -24,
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

            {/* Wet Water-Sheen Drip Overlay while spraying with Shower */}
            <AnimatePresence>
              {session.phase === "rinse" &&
                session.activeTool === "shower" &&
                (isHoldingRinseBtn || isPointerDownRef.current) && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      zIndex: 9,
                      pointerEvents: "none",
                      overflow: "hidden",
                    }}
                  >
                    {[28, 44, 62, 74].map((x, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: [0.85, 0.75, 0], y: [14, 150] }}
                        transition={{
                          duration: 0.75,
                          delay: idx * 0.14,
                          repeat: Infinity,
                          ease: "easeIn",
                        }}
                        style={{
                          position: "absolute",
                          left: `${x}%`,
                          top: "18%",
                          width: 9,
                          height: 18,
                          borderRadius: "50% 50% 58% 58% / 65% 65% 35% 35%",
                          background: "linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(56,189,248,0.85) 100%)",
                          boxShadow: "0 2px 4px rgba(14,165,233,0.3)",
                        }}
                      />
                    ))}
                  </div>
                )}
            </AnimatePresence>

            {/* Finger-Following 3D Tool + BabyBus Multi-Jet Water Spray */}
            {toolPos && session.phase !== "dance" && (
              <div
                style={{
                  position: "absolute",
                  left: `${toolPos.xPct}%`,
                  top: `${toolPos.yPct}%`,
                  zIndex: 25,
                  pointerEvents: "none",
                }}
              >
                {session.activeTool === "shower" ? (
                  <div style={{ position: "relative", transform: "translate(-18%, -92%)" }}>
                    <ShowerWaterStream active={isHoldingRinseBtn || isPointerDownRef.current} />
                    <img
                      src="./assets/art/toy-shower.png"
                      alt="Shower"
                      draggable={false}
                      style={{
                        position: "relative",
                        zIndex: 2,
                        width: 88,
                        height: 88,
                        objectFit: "contain",
                        transform: "rotate(-10deg)",
                        filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.28))",
                      }}
                    />
                  </div>
                ) : session.activeTool === "wand" ? (
                  <img
                    src="./assets/art/toy-bubble-wand.png"
                    alt="Wand"
                    draggable={false}
                    style={{
                      width: 74,
                      height: 74,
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
                      width: 78,
                      height: 78,
                      objectFit: "contain",
                      transform: "translate(-50%, -50%) rotate(-10deg)",
                      filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.26))",
                    }}
                  />
                ) : null}
              </div>
            )}
          </div>

          {/* LAYER 3: Sliced Front Bathtub Rim + Ducky (Covers Mascot's Waist & Legs!) */}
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

      {/* Interactive Poppable Soap Bubbles from Bubble Wand */}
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
            onPointerDown={() => popFloatingBubble(b.id)}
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

      {/* Clean De-cluttered Top HUD */}
      <div style={{ position: "relative", zIndex: 20 }}>
        <GameTopBar
          title="MANDI BUSA"
          titleColor="#FFE14D"
          stars={stars}
          onBack={() => {
            stopHoldRinse();
            setSession(null);
            onBack();
          }}
          onOpenSettings={onOpenSettings}
        />

        <GamePromptBanner
          text={promptText}
          theme={session.phase === "dance" ? "emerald" : "sky"}
          badgeText={`${Math.round(progressValue)}%`}
        />
      </div>

      {/* Right-Side 4-Tier BabyBus Bathroom Tool Rack */}
      {session.phase !== "dance" && (
        <div
          style={{
            position: "absolute",
            right: 8,
            top: "27%",
            width: 64,
            padding: "8px 5px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(224,242,254,0.9) 100%)",
            border: "2.6px solid #0F1F4B",
            boxShadow: "0 5px 0 rgba(15,31,75,0.25), inset 0 2px 0 rgba(255,255,255,0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            zIndex: 24,
          }}
        >
          {RACK_TOOLS.map((tool) => {
            const isActive = session.activeTool === tool.id;
            const shouldHint =
              (session.phase === "scrub" && tool.id === "sponge" && !isActive) ||
              (session.phase === "rinse" && tool.id === "shower" && !isActive);

            return (
              <motion.button
                key={tool.id}
                type="button"
                aria-label={tool.label}
                whileTap={{ scale: 0.85 }}
                animate={shouldHint ? { scale: [1, 1.14, 1] } : undefined}
                transition={shouldHint ? { duration: 1.0, repeat: Infinity } : undefined}
                onPointerDown={() => handleRackSelect(tool.id)}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 15,
                  background: isActive
                    ? "linear-gradient(180deg, #5CE1FF 0%, #0EA5E9 100%)"
                    : shouldHint
                      ? "linear-gradient(180deg, #FEF08A 0%, #FACC15 100%)"
                      : "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
                  border: isActive
                    ? "2.8px solid #0F1F4B"
                    : shouldHint
                      ? "3px solid #0F1F4B"
                      : "2px solid #94A3B8",
                  boxShadow: shouldHint
                    ? "0 0 0 4px rgba(250,204,21,0.55), 0 3px 0 #0F1F4B"
                    : isActive
                      ? "0 3px 0 #0F1F4B"
                      : "inset 0 -2px 0 rgba(148,163,184,0.3)",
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
                  style={{ width: 38, height: 38, objectFit: "contain" }}
                />
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Low-Profile Bottom Bar on Bathroom Floor */}
      <div
        style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 14,
          zIndex: 22,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {session.phase === "scrub" && (
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              padding: "8px 14px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%)",
              border: "2.8px solid #0F1F4B",
              boxShadow: "0 4px 0 #0F1F4B",
            }}
          >
            <motion.img
              src="./assets/art/toy-loofah.png"
              alt="Loofah"
              draggable={false}
              animate={{ rotate: [-10, 10, -10], x: [-2, 2, -2] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ width: 34, height: 34, objectFit: "contain", flexShrink: 0 }}
            />
            <span
              style={{
                fontFamily: "var(--font-titan)",
                fontSize: 14,
                color: "#0369A1",
                whiteSpace: "nowrap",
              }}
            >
              Usap badan {currentRound.name}! ({Math.round(session.mudCleanPct)}%)
            </span>
          </div>
        )}

        {session.phase === "rinse" && session.activeTool !== "shower" && (
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              padding: "8px 14px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #FEF9C3 0%, #FDE047 100%)",
              border: "2.8px solid #0F1F4B",
              boxShadow: "0 4px 0 #0F1F4B",
            }}
          >
            <motion.img
              src="./assets/art/toy-shower.png"
              alt="Shower"
              draggable={false}
              animate={{ rotate: [-12, 8, -12], scale: [1, 1.08, 1] }}
              transition={{ duration: 1.0, repeat: Infinity, ease: "easeInOut" }}
              style={{ width: 34, height: 34, objectFit: "contain", flexShrink: 0 }}
            />
            <span
              style={{
                fontFamily: "var(--font-titan)",
                fontSize: 14,
                color: "#78350F",
                whiteSpace: "nowrap",
              }}
            >
              Ketuk shower di kanan dulu ya! 👉
            </span>
          </div>
        )}

        {session.phase === "rinse" && session.activeTool === "shower" && (
          <ToyButton
            variant="cyan"
            size="lg"
            fullWidth
            sheen
            pulse={!isHoldingRinseBtn}
            aria-label="Tahan untuk siram air"
            onPointerDown={startHoldRinse}
            style={{ minHeight: 58 }}
          >
            <div
              onPointerUp={stopHoldRinse}
              onPointerLeave={stopHoldRinse}
              onPointerCancel={stopHoldRinse}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%" }}
            >
              <img
                src="./assets/art/toy-shower.png"
                alt="Shower"
                draggable={false}
                style={{ width: 32, height: 32, objectFit: "contain" }}
              />
              <span style={{ fontSize: 18 }}>
                TAHAN UNTUK SIRAM! ({Math.round(session.rinsePct)}%)
              </span>
            </div>
          </ToyButton>
        )}

        {session.phase === "dance" && (
          <div
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              background: "linear-gradient(180deg, #FEF08A 0%, #FACC15 100%)",
              border: "3px solid #0F1F4B",
              boxShadow: "0 4px 0 #0F1F4B",
              fontFamily: "var(--font-titan)",
              fontSize: 19,
              color: "#78350F",
            }}
          >
            Joget Kinclong! ⭐
          </div>
        )}
      </div>

      {isHoldingRinseBtn && (
        <div
          onPointerUp={stopHoldRinse}
          onPointerCancel={stopHoldRinse}
          style={{ position: "fixed", inset: 0, zIndex: 21, background: "transparent" }}
        />
      )}
    </div>
  );
};
