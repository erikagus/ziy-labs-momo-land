import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GamePromptBanner } from "../components/GamePromptBanner";
import { GameTopBar } from "../components/GameTopBar";
import { ToyButton, ToyProgressBar } from "../components/GameUI";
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

const CANVAS_SIZE = 260;

const GERM_POSITIONS: ReadonlyArray<{ x: number; y: number; rot: number }> = [
  { x: 35, y: 27, rot: -10 },
  { x: 65, y: 31, rot: 12 },
  { x: 34, y: 61, rot: -8 },
  { x: 63, y: 65, rot: 9 },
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

  // Draw 16 soft painterly earthy mud splatters (no harsh outlines)
  const splatters = [
    [95, 72, 34],
    [152, 68, 28],
    [122, 96, 26],
    [76, 118, 24],
    [176, 116, 26],
    [118, 134, 34],
    [156, 152, 30],
    [92, 162, 28],
    [128, 184, 32],
    [164, 186, 22],
    [82, 194, 20],
    [140, 112, 20],
    [104, 148, 22],
    [168, 92, 18],
    [88, 86, 18],
    [130, 162, 26],
  ];

  for (let i = 0; i < splatters.length; i++) {
    const [cx, cy, r] = splatters[i];
    const grad = tctx.createRadialGradient(cx - r * 0.15, cy - r * 0.15, r * 0.1, cx, cy, r);
    if (i % 3 === 0) {
      grad.addColorStop(0, "rgba(120, 74, 38, 0.92)");
      grad.addColorStop(0.62, "rgba(138, 90, 48, 0.72)");
      grad.addColorStop(1, "rgba(138, 90, 48, 0)");
    } else if (i % 3 === 1) {
      grad.addColorStop(0, "rgba(154, 108, 62, 0.88)");
      grad.addColorStop(0.58, "rgba(115, 76, 40, 0.65)");
      grad.addColorStop(1, "rgba(115, 76, 40, 0)");
    } else {
      grad.addColorStop(0, "rgba(105, 86, 66, 0.85)");
      grad.addColorStop(0.6, "rgba(122, 98, 72, 0.58)");
      grad.addColorStop(1, "rgba(122, 98, 72, 0)");
    }
    tctx.fillStyle = grad;
    tctx.beginPath();
    tctx.arc(cx, cy, r, 0, Math.PI * 2);
    tctx.fill();

    // Small companion splatter droplets for natural organic shape
    for (let d = 0; d < 2; d++) {
      const ang = (i * 2.1 + d * 2.6);
      const dx = cx + Math.cos(ang) * r * 0.62;
      const dy = cy + Math.sin(ang) * r * 0.55;
      tctx.beginPath();
      tctx.arc(dx, dy, r * 0.28, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  // Alpha-mask strictly to the mascot's silhouette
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

function paintFoamCloud(foamCanvas: HTMLCanvasElement, x: number, y: number): void {
  const ctx = foamCanvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  const puffs = 5;
  for (let i = 0; i < puffs; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * 18;
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist;
    const r = 10 + Math.random() * 14;

    const grad = ctx.createRadialGradient(px - r * 0.25, py - r * 0.3, r * 0.1, px, py, r);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    grad.addColorStop(0.68, "rgba(232, 246, 255, 0.92)");
    grad.addColorStop(1, "rgba(186, 230, 253, 0.0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft glossy specular dot inside larger soap puff
    if (r > 16) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(px - r * 0.28, py - r * 0.28, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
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
  const isPointerDownRef = useRef(false);
  const lastStrokePosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSplashTsRef = useRef(0);
  const lastScrubTsRef = useRef(0);
  const rinseSweepRef = useRef<number | null>(null);
  const rinseSweepAngleRef = useRef(0);
  const danceTimerRef = useRef<number | null>(null);
  const rewardedSessionKeyRef = useRef<string | null>(null);
  const bubbleIdRef = useRef(1);

  const currentRound = session
    ? BUBBLE_WASH_ROUNDS.find((r) => r.id === session.mascotId) ?? BUBBLE_WASH_ROUNDS[0]
    : null;

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (rinseSweepRef.current !== null) window.clearInterval(rinseSweepRef.current);
      if (danceTimerRef.current !== null) window.clearTimeout(danceTimerRef.current);
    };
  }, []);

  // Load mascot image and paint alpha-masked organic mud whenever a new bath starts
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

  // Clear mud/foam canvases cleanly upon entering dance finale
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
      xPct: 16 + Math.random() * 64,
      yPct: 38 + Math.random() * 28,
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
      if (mudCanvasRef.current) {
        eraseCanvasSoft(mudCanvasRef.current, cx, cy, 30);
      }
      if (foamCanvasRef.current) {
        paintFoamCloud(foamCanvasRef.current, cx, cy);
      }

      let hitGerm: number | undefined;
      GERM_POSITIONS.forEach((gp, idx) => {
        if (session.removedGerms.includes(idx)) return;
        const gDist = Math.hypot(relX * 100 - gp.x, relY * 100 - gp.y);
        if (gDist <= 17) hitGerm = idx;
      });

      if (hitGerm !== undefined) {
        playPop(hitGerm);
        void impactLight();
      } else if (now - lastScrubTsRef.current > 140) {
        playBubblePop(0);
        lastScrubTsRef.current = now;
      }

      setSession((curr) =>
        curr ? applyBubbleWashScrub(curr, Math.min(5.5, 2.2 + dist * 0.08), hitGerm) : curr
      );
      return;
    }

    if (session.activeTool === "shower" && session.phase === "rinse") {
      if (foamCanvasRef.current) {
        eraseCanvasSoft(foamCanvasRef.current, cx, cy, 42);
      }
      if (mudCanvasRef.current) {
        eraseCanvasSoft(mudCanvasRef.current, cx, cy, 38);
      }
      if (now - lastSplashTsRef.current > 170) {
        playSplash();
        lastSplashTsRef.current = now;
      }
      setSession((curr) =>
        curr ? applyBubbleWashRinse(curr, Math.min(8, 3.2 + dist * 0.14)) : curr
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
      const sy = 38 + Math.cos(rinseSweepAngleRef.current * 0.7) * 26;
      setToolPos({ xPct: sx, yPct: sy });

      const cx = (sx / 100) * CANVAS_SIZE;
      const cy = (sy / 100) * CANVAS_SIZE;
      if (foamCanvasRef.current) eraseCanvasSoft(foamCanvasRef.current, cx, cy, 46);
      if (mudCanvasRef.current) eraseCanvasSoft(mudCanvasRef.current, cx, cy, 42);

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

  // --- STAGE A: Character Selection with Thought Bubbles ---
  if (!session || !currentRound) {
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundImage: 'url("./assets/art/bg-bubble-wash.png")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(14,165,233,0.18) 0%, rgba(255,255,255,0.22) 100%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", zIndex: 10 }}>
          <GameTopBar
            title="MANDI BUSA"
            titleColor="#FFE14D"
            stars={stars}
            onBack={onBack}
            onOpenSettings={onOpenSettings}
          />

          <ToyProgressBar
            current={bathedIds.length}
            total={BUBBLE_WASH_TARGET_MASCOTS}
            color="cyan"
          />

          <GamePromptBanner
            text="Pilih teman yang mau mandi!"
            theme="sky"
            badgeText={`${bathedIds.length}/${BUBBLE_WASH_TARGET_MASCOTS}`}
          />
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 12,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            padding: "0 14px 48px",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, width: "100%" }}>
            {BUBBLE_WASH_ROUNDS.map((buddy, idx) => {
              const isDone = bathedIds.includes(buddy.id);
              return (
                <motion.button
                  key={buddy.id}
                  type="button"
                  aria-label={`Mandikan ${buddy.name}`}
                  whileTap={{ scaleX: 1.06, scaleY: 0.9, y: 4 }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    y: { duration: 2.3, delay: idx * 0.25, repeat: Infinity, ease: "easeInOut" },
                  }}
                  onPointerDown={() => startBath(buddy.id)}
                  style={{
                    position: "relative",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  {/* Cute Thought Bubble above buddy */}
                  <div
                    style={{
                      position: "relative",
                      marginBottom: 8,
                      width: 58,
                      height: 48,
                      borderRadius: 999,
                      backgroundColor: isDone ? "#FEF08A" : "#FFFFFF",
                      border: "2.8px solid #0F1F4B",
                      boxShadow: "0 4px 0 #0F1F4B",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {isDone ? (
                      <span
                        style={{
                          fontFamily: "var(--font-titan)",
                          fontSize: 12,
                          color: "#92400E",
                        }}
                      >
                        ✓ Bersih!
                      </span>
                    ) : (
                      <img
                        src={PICKER_THOUGHT_ICON[buddy.id]}
                        alt=""
                        draggable={false}
                        style={{ width: 34, height: 34, objectFit: "contain" }}
                      />
                    )}
                    <div
                      style={{
                        position: "absolute",
                        bottom: -7,
                        left: "48%",
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: isDone ? "#FEF08A" : "#FFFFFF",
                        border: "2.2px solid #0F1F4B",
                      }}
                    />
                  </div>

                  {/* Buddy portrait with soft mud tint when unbathed */}
                  <div
                    style={{
                      position: "relative",
                      width: 108,
                      height: 108,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img
                      src={buddy.image}
                      alt={buddy.name}
                      draggable={false}
                      style={{
                        width: 104,
                        height: 104,
                        objectFit: "contain",
                        filter: isDone
                          ? "drop-shadow(0 0 12px rgba(254,240,138,0.9)) drop-shadow(0 6px 8px rgba(15,31,75,0.2))"
                          : "drop-shadow(0 6px 8px rgba(15,31,75,0.22))",
                      }}
                    />
                    {!isDone && (
                      <>
                        <div
                          style={{
                            position: "absolute",
                            left: 28,
                            top: 32,
                            width: 18,
                            height: 14,
                            borderRadius: 999,
                            background: "radial-gradient(circle, rgba(120,74,38,0.85) 0%, rgba(120,74,38,0) 80%)",
                            pointerEvents: "none",
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            right: 26,
                            bottom: 24,
                            width: 22,
                            height: 18,
                            borderRadius: 999,
                            background: "radial-gradient(circle, rgba(138,90,48,0.82) 0%, rgba(138,90,48,0) 80%)",
                            pointerEvents: "none",
                          }}
                        />
                      </>
                    )}
                  </div>

                  <div
                    style={{
                      marginTop: 4,
                      padding: "4px 12px",
                      borderRadius: 999,
                      backgroundColor: isDone ? "#22C55E" : "#38BDF8",
                      border: "2.5px solid #0F1F4B",
                      boxShadow: "0 3px 0 #0F1F4B",
                      fontFamily: "var(--font-titan)",
                      fontSize: 13,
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
      </div>
    );
  }

  // --- STAGE B & C: Bathing Room + 4-Tier Rack + Disco Dance ---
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
        ? `Bilas busa ${currentRound.name} pakai shower!`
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
        backgroundImage: 'url("./assets/art/bg-bubble-wash.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      <ConfettiBurst triggerKey={confettiKey} count={30} originY="50%" />
      <FloatingStarPop burstKey={starPopKey} text="+1 ⭐" />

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
              zIndex: 8,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            {/* 3 Sweeping Spotlight Cones */}
            {[
              { color: "rgba(244,114,182,0.42)", left: "10%", rot: [-18, 12, -18] },
              { color: "rgba(56,189,248,0.4)", left: "40%", rot: [10, -10, 10] },
              { color: "rgba(250,204,21,0.42)", left: "66%", rot: [16, -14, 16] },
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

            {/* Descending Glittery Disco Ball */}
            <motion.div
              initial={{ y: -90 }}
              animate={{ y: 74, rotate: 360 }}
              transition={{
                y: { type: "spring", stiffness: 200, damping: 18 },
                rotate: { duration: 4, repeat: Infinity, ease: "linear" },
              }}
              style={{
                position: "absolute",
                left: "50%",
                marginLeft: -36,
                width: 72,
                height: 72,
                borderRadius: 999,
                background:
                  "radial-gradient(circle at 32% 30%, #FFFFFF 0%, #CBD5E1 35%, #64748B 80%, #1E293B 100%)",
                border: "3px solid #0F1F4B",
                boxShadow: "0 0 28px rgba(255,255,255,0.85), 0 0 48px rgba(56,189,248,0.65)",
              }}
            />

            {/* Floating Musical Notes */}
            {["♪", "♫", "♪", "♫"].map((note, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: [0, 1, 0], y: -120, x: [0, idx % 2 === 0 ? 18 : -18, 0] }}
                transition={{ duration: 1.8, delay: idx * 0.3, repeat: Infinity }}
                style={{
                  position: "absolute",
                  left: `${18 + idx * 20}%`,
                  bottom: "38%",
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

      {/* Interactive Wand Floating Soap Bubbles */}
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

      {/* Top HUD */}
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

        <ToyProgressBar
          current={Math.round(progressValue)}
          total={100}
          color={session.phase === "rinse" ? "cyan" : "green"}
          showCounter={false}
          progressOverride={progressValue}
        />

        <GamePromptBanner
          text={promptText}
          theme={session.phase === "dance" ? "emerald" : "sky"}
          badgeText={`${Math.round(progressValue)}%`}
        />
      </div>

      {/* Right-Side 4-Tier Bathroom Tool Rack (BabyBus Signature) */}
      {session.phase !== "dance" && (
        <div
          style={{
            position: "absolute",
            right: 8,
            top: "30%",
            width: 68,
            padding: "8px 6px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(224,242,254,0.85) 100%)",
            border: "2.8px solid #0F1F4B",
            boxShadow: "0 6px 0 rgba(15,31,75,0.28), inset 0 2px 0 rgba(255,255,255,0.95)",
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
                  position: "relative",
                  width: 52,
                  height: 52,
                  borderRadius: 16,
                  background: isActive
                    ? "linear-gradient(180deg, #5CE1FF 0%, #0EA5E9 100%)"
                    : "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
                  border: isActive ? "3px solid #0F1F4B" : "2.2px solid #94A3B8",
                  boxShadow: isActive ? "0 3px 0 #0F1F4B" : "inset 0 -3px 0 rgba(148,163,184,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 4,
                  cursor: "pointer",
                }}
              >
                <img
                  src={tool.img}
                  alt={tool.label}
                  draggable={false}
                  style={{ width: 40, height: 40, objectFit: "contain" }}
                />
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Center Mascot Bathtub Stage with Real HTML5 Canvas Mud + Foam */}
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 68,
          paddingRight: session.phase === "dance" ? 0 : 42,
          zIndex: 14,
        }}
      >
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
            position: "relative",
            width: CANVAS_SIZE,
            height: CANVAS_SIZE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: session.phase === "dance" ? "default" : "grab",
          }}
        >
          {/* Base 3D Mascot */}
          <motion.img
            key={currentRound.id}
            src={currentRound.image}
            alt={currentRound.name}
            draggable={false}
            animate={
              session.phase === "dance"
                ? { y: [0, -28, 0, -16, 0], rotate: [-10, 10, -10, 10, 0], scale: [1, 1.12, 1.04, 1.1, 1] }
                : { y: [0, -3, 0] }
            }
            transition={
              session.phase === "dance"
                ? { duration: 1.05, repeat: Infinity, ease: "easeInOut" }
                : { duration: 2.3, repeat: Infinity, ease: "easeInOut" }
            }
            style={{
              width: CANVAS_SIZE,
              height: CANVAS_SIZE,
              objectFit: "contain",
              position: "relative",
              zIndex: 4,
              filter:
                session.phase === "dance"
                  ? "drop-shadow(0 0 22px rgba(254,240,138,0.95))"
                  : "drop-shadow(0 8px 12px rgba(15,31,75,0.18))",
              pointerEvents: "none",
            }}
          />

          {/* Canvas Layer 1: Alpha-Masked Organic Mud */}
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

          {/* Canvas Layer 2: Continuous Fluffy Layered Soap Foam */}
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

          {/* 4 Cute Wiggly Cartoon Germs */}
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
                    width: 46,
                    height: 46,
                    marginLeft: -23,
                    marginTop: -23,
                    objectFit: "contain",
                    zIndex: 10,
                    filter: "drop-shadow(0 3px 5px rgba(15,31,75,0.28))",
                    pointerEvents: "none",
                  }}
                />
              );
            })}

          {/* Bouncing Floating Rubber Duck Toy in tub */}
          <AnimatePresence>
            {duckFloating && session.phase !== "dance" && (
              <motion.img
                key={duckBounceKey}
                src="./assets/art/toy-duck.png"
                alt="Bebek Karet"
                draggable={false}
                initial={{ y: -90, x: -50, scale: 0.5, rotate: -20 }}
                animate={{ y: [0, -14, 0, -6, 0], x: 0, scale: 1, rotate: [0, 8, -5, 0] }}
                transition={{ duration: 0.8 }}
                style={{
                  position: "absolute",
                  left: -14,
                  bottom: 18,
                  width: 68,
                  height: 68,
                  objectFit: "contain",
                  zIndex: 14,
                  filter: "drop-shadow(0 6px 8px rgba(15,31,75,0.24))",
                  pointerEvents: "none",
                }}
              />
            )}
          </AnimatePresence>

          {/* Active Finger-Following 3D Tool + Water Spray Fan */}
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
                <div style={{ position: "relative", transform: "translate(0%, -85%)" }}>
                  <img
                    src="./assets/art/toy-shower.png"
                    alt="Shower"
                    draggable={false}
                    style={{
                      width: 86,
                      height: 86,
                      objectFit: "contain",
                      transform: "rotate(-12deg)",
                      filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.28))",
                    }}
                  />
                  {/* Sparkling Water Spray Cone */}
                  <motion.div
                    animate={{ opacity: [0.55, 0.9, 0.55], scaleY: [0.94, 1.06, 0.94] }}
                    transition={{ duration: 0.25, repeat: Infinity }}
                    style={{
                      position: "absolute",
                      top: 50,
                      left: -34,
                      width: 72,
                      height: 118,
                      transformOrigin: "top right",
                      transform: "rotate(18deg)",
                      background:
                        "linear-gradient(180deg, rgba(186,230,253,0.88) 0%, rgba(56,189,248,0.52) 60%, rgba(56,189,248,0) 100%)",
                      clipPath: "polygon(52% 0%, 82% 0%, 100% 100%, 0% 100%)",
                    }}
                  />
                </div>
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
                    filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.25))",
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
                    filter: "drop-shadow(0 6px 10px rgba(15,31,75,0.28))",
                  }}
                />
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Helper Bar */}
      <div
        style={{
          position: "relative",
          zIndex: 22,
          padding: "6px 18px 18px",
          display: "flex",
          alignItems: "center",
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
              padding: "9px 14px",
              borderRadius: 22,
              background: "linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%)",
              border: "3px solid #0F1F4B",
              boxShadow: "0 4px 0 #0F1F4B",
            }}
          >
            <motion.img
              src="./assets/art/toy-loofah.png"
              alt="Loofah"
              draggable={false}
              animate={{ rotate: [-10, 10, -10], x: [-3, 3, -3] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ width: 44, height: 44, objectFit: "contain", flexShrink: 0 }}
            />
            <span
              style={{
                fontFamily: "var(--font-titan)",
                fontSize: 15,
                color: "#0369A1",
                lineHeight: 1.2,
              }}
            >
              Usap badan {currentRound.name} sampai berbusa! ({Math.round(session.mudCleanPct)}%)
            </span>
          </div>
        )}

        {session.phase === "rinse" && (
          <ToyButton
            variant="cyan"
            size="lg"
            fullWidth
            sheen
            pulse={!isHoldingRinseBtn}
            aria-label="Tahan untuk siram air"
            onPointerDown={startHoldRinse}
            style={{ minHeight: 62 }}
          >
            <div
              onPointerUp={stopHoldRinse}
              onPointerLeave={stopHoldRinse}
              onPointerCancel={stopHoldRinse}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%" }}
            >
              <img
                src="./assets/art/toy-shower.png"
                alt="Shower"
                draggable={false}
                style={{ width: 36, height: 36, objectFit: "contain" }}
              />
              <span style={{ fontSize: 19 }}>
                TAHAN UNTUK SIRAM! ({Math.round(session.rinsePct)}%)
              </span>
            </div>
          </ToyButton>
        )}

        {session.phase === "dance" && (
          <div
            style={{
              padding: "11px 26px",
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
