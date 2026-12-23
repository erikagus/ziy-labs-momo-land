import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { TapSparkleLayer } from "./components/JuiceEffects";
import { HomeHubScreen } from "./screens/HomeHubScreen";
import { SplashScreen } from "./screens/SplashScreen";
import { AppState, MiniGameId, ScreenId } from "./types";
import { initAds, maybeShowPromoInterstitial } from "./utils/ads";
import { playWhoosh, setAmbientMode, setAudioPrefs, speakOpeningWelcome, unlockAudio } from "./utils/audio";
import { resolveScreenAmbientMode } from "./utils/bgmState";
import {
  TOTAL_LEVELS,
  canUnlockSticker,
  isAllLevelsCompleted,
  StickerDef,
  unlockNextSticker,
} from "./utils/stickers";
import { DEFAULT_APP_STATE, loadAppState, saveAppState } from "./utils/storage";

const BubbleWashGame = lazy(() => import("./screens/BubbleWashGame").then((m) => ({ default: m.BubbleWashGame })));
const CelebrationScreen = lazy(() => import("./screens/CelebrationScreen").then((m) => ({ default: m.CelebrationScreen })));
const ColorPopGame = lazy(() => import("./screens/ColorPopGame").then((m) => ({ default: m.ColorPopGame })));
const ColoringScreen = lazy(() => import("./screens/ColoringScreen").then((m) => ({ default: m.ColoringScreen })));
const CountFunGame = lazy(() => import("./screens/CountFunGame").then((m) => ({ default: m.CountFunGame })));
const DragHabitatGame = lazy(() => import("./screens/DragHabitatGame").then((m) => ({ default: m.DragHabitatGame })));
const GamesGridScreen = lazy(() => import("./screens/GamesGridScreen").then((m) => ({ default: m.GamesGridScreen })));
const LessonMapScreen = lazy(() => import("./screens/LessonMapScreen").then((m) => ({ default: m.LessonMapScreen })));
const MatchCardGame = lazy(() => import("./screens/MatchCardGame").then((m) => ({ default: m.MatchCardGame })));
const OddOneOutGame = lazy(() => import("./screens/OddOneOutGame").then((m) => ({ default: m.OddOneOutGame })));
const ParentCornerScreen = lazy(() => import("./screens/ParentCornerScreen").then((m) => ({ default: m.ParentCornerScreen })));
const ParentalGateScreen = lazy(() => import("./screens/ParentalGateScreen").then((m) => ({ default: m.ParentalGateScreen })));
const PatternTrainGame = lazy(() => import("./screens/PatternTrainGame").then((m) => ({ default: m.PatternTrainGame })));
const ShadowMatchGame = lazy(() => import("./screens/ShadowMatchGame").then((m) => ({ default: m.ShadowMatchGame })));
const SpacePopGame = lazy(() => import("./screens/SpacePopGame").then((m) => ({ default: m.SpacePopGame })));
const StickerBookScreen = lazy(() => import("./screens/StickerBookScreen").then((m) => ({ default: m.StickerBookScreen })));
const TapObjectGame = lazy(() => import("./screens/TapObjectGame").then((m) => ({ default: m.TapObjectGame })));

const MINI_GAME_IDS: ReadonlySet<string> = new Set([
  "tap-object",
  "drag-habitat",
  "match-card",
  "odd-one-out",
  "count-fun",
  "space-pop",
  "coloring",
  "color-pop",
  "shadow-match",
  "pattern-train",
  "bubble-wash",
]);

function isMiniGameId(id: ScreenId): id is MiniGameId {
  return MINI_GAME_IDS.has(id);
}

export const App: React.FC = () => {
  const shellRef = useRef<HTMLElement | null>(null);
  const hasPlayedOpeningRef = useRef(false);
  const [screen, setScreen] = useState<ScreenId>("splash");
  const [returnScreen, setReturnScreen] = useState<ScreenId>("home");
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [lastAwardedStars, setLastAwardedStars] = useState(3);

  const isGrandChampion = isAllLevelsCompleted(state.completedLevels);
  const canOpenGift = canUnlockSticker(state.stars, state.unlockedStickers);

  useEffect(() => {
    saveAppState(state);
    setAudioPrefs({
      musicEnabled: state.musicEnabled,
      voiceEnabled: state.voiceEnabled,
    });
  }, [state]);

  useEffect(() => {
    setAmbientMode(resolveScreenAmbientMode(screen, state.musicEnabled));
    if (screen === "home" && !hasPlayedOpeningRef.current) {
      hasPlayedOpeningRef.current = true;
      speakOpeningWelcome();
    }
  }, [screen, state.musicEnabled]);

  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudio();
    };
    handleFirstGesture();
    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("touchstart", handleFirstGesture, { passive: true });
    window.addEventListener("click", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("touchstart", handleFirstGesture);
      window.removeEventListener("click", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };
  }, []);

  useEffect(() => {
    void initAds();
    if (Capacitor.isNativePlatform()) {
      void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      void StatusBar.setBackgroundColor({ color: "#1E1B4B" }).catch(() => {});
      void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    }
  }, []);

  const goScreen = useCallback((next: ScreenId) => {
    playWhoosh();
    setScreen(next);
  }, []);

  const addStars = useCallback((delta: number) => {
    setState((prev) => ({
      ...prev,
      stars: prev.stars + delta,
    }));
  }, []);

  const openParentGate = useCallback(
    (from: ScreenId) => {
      setReturnScreen(from);
      goScreen("parent-gate");
    },
    [goScreen]
  );

  const launchGame = useCallback(
    (game: MiniGameId, levelNum: number | null = null) => {
      setState((prev) => ({
        ...prev,
        lastGame: game,
        activeLevel: levelNum,
      }));
      goScreen(game);
    },
    [goScreen]
  );

  const handleFinishGame = useCallback(
    (game: MiniGameId) => {
      const reward = state.activeLevel === TOTAL_LEVELS ? 10 : 3;
      setLastAwardedStars(reward);
      setState((prev) => {
        const level = prev.activeLevel;
        const completedLevels =
          level && !prev.completedLevels.includes(level)
            ? [...prev.completedLevels, level]
            : prev.completedLevels;
        const unlockedLevel = level
          ? Math.min(TOTAL_LEVELS, Math.max(prev.unlockedLevel, level + 1))
          : prev.unlockedLevel;

        return {
          ...prev,
          stars: prev.stars + reward,
          lastGame: game,
          completedLevels,
          unlockedLevel,
        };
      });
      goScreen("celebration");
    },
    [goScreen, state.activeLevel]
  );

  const handleUnlockSticker = useCallback((): StickerDef | null => {
    const result = unlockNextSticker({
      stars: state.stars,
      unlockedStickers: state.unlockedStickers,
    });
    if (!result) return null;
    setState((prev) => ({
      ...prev,
      stars: result.stars,
      unlockedStickers: result.unlockedStickers,
    }));
    return result.unlocked;
  }, [state.stars, state.unlockedStickers]);

  const handleResetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_APP_STATE,
      musicEnabled: prev.musicEnabled,
      voiceEnabled: prev.voiceEnabled,
    }));
  }, []);

  const handleContinueFromCelebration = () => {
    void maybeShowPromoInterstitial("natural_break");
    goScreen(state.activeLevel ? "lesson-map" : "games-grid");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main ref={shellRef} className="momo-shell" aria-label="Momo Land">
        <TapSparkleLayer containerRef={shellRef as React.RefObject<HTMLDivElement | null>} />

        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.85 }}
            style={{ width: "100%", height: "100%" }}
          >
            <Suspense
              fallback={
                <div
                  aria-busy="true"
                  aria-label="Memuat layar"
                  style={{ width: "100%", height: "100%", backgroundColor: "#1E1B4B" }}
                />
              }
            >
          {screen === "splash" && (
            <SplashScreen
              onDone={() => {
                goScreen("home");
              }}
            />
          )}

          {screen === "home" && (
            <HomeHubScreen
              stars={state.stars}
              unlockedStickersCount={state.unlockedStickers.length}
              canOpenGift={canOpenGift}
              isGrandChampion={isGrandChampion}
              onNavigate={(target) => {
                if (target === "parent-gate") {
                  openParentGate("home");
                } else if (isMiniGameId(target)) {
                  launchGame(target, null);
                } else {
                  goScreen(target);
                }
              }}
            />
          )}

          {screen === "lesson-map" && (
            <LessonMapScreen
              stars={state.stars}
              unlockedLevel={state.unlockedLevel}
              completedLevels={state.completedLevels}
              unlockedStickersCount={state.unlockedStickers.length}
              onStartLevel={(level, game) => launchGame(game, level)}
              onOpenStickerBook={() => goScreen("sticker-book")}
              onBack={() => goScreen("home")}
              onOpenSettings={() => openParentGate("lesson-map")}
            />
          )}

          {screen === "games-grid" && (
            <GamesGridScreen
              stars={state.stars}
              onSelectScreen={(target) => {
                if (isMiniGameId(target)) {
                  launchGame(target, null);
                } else {
                  goScreen(target);
                }
              }}
              onBack={() => goScreen("home")}
              onOpenSettings={() => openParentGate("games-grid")}
            />
          )}

          {screen === "tap-object" && (
            <TapObjectGame
              stars={state.stars}
              level={state.activeLevel}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("tap-object")}
              onComplete={() => handleFinishGame("tap-object")}
            />
          )}

          {screen === "drag-habitat" && (
            <DragHabitatGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("drag-habitat")}
              onComplete={() => handleFinishGame("drag-habitat")}
            />
          )}

          {screen === "match-card" && (
            <MatchCardGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("match-card")}
              onComplete={() => handleFinishGame("match-card")}
            />
          )}

          {screen === "odd-one-out" && (
            <OddOneOutGame
              stars={state.stars}
              level={state.activeLevel}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("odd-one-out")}
              onComplete={() => handleFinishGame("odd-one-out")}
            />
          )}

          {screen === "count-fun" && (
            <CountFunGame
              stars={state.stars}
              level={state.activeLevel}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("count-fun")}
              onComplete={() => handleFinishGame("count-fun")}
            />
          )}

          {screen === "space-pop" && (
            <SpacePopGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("space-pop")}
              onComplete={() => handleFinishGame("space-pop")}
            />
          )}

          {screen === "coloring" && (
            <ColoringScreen
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "home")}
              onOpenSettings={() => openParentGate("coloring")}
              onComplete={() => handleFinishGame("coloring")}
            />
          )}

          {screen === "color-pop" && (
            <ColorPopGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("color-pop")}
              onComplete={() => handleFinishGame("color-pop")}
            />
          )}

          {screen === "shadow-match" && (
            <ShadowMatchGame
              stars={state.stars}
              level={state.activeLevel}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("shadow-match")}
              onComplete={() => handleFinishGame("shadow-match")}
            />
          )}

          {screen === "pattern-train" && (
            <PatternTrainGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("pattern-train")}
              onComplete={() => handleFinishGame("pattern-train")}
            />
          )}

          {screen === "bubble-wash" && (
            <BubbleWashGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("bubble-wash")}
              onComplete={() => handleFinishGame("bubble-wash")}
            />
          )}

          {screen === "sticker-book" && (
            <StickerBookScreen
              stars={state.stars}
              unlockedStickers={state.unlockedStickers}
              onUnlockSticker={handleUnlockSticker}
              onBack={() => goScreen("home")}
              onPlayGames={() => goScreen("games-grid")}
              onOpenSettings={() => openParentGate("sticker-book")}
            />
          )}

          {screen === "celebration" && (
            <CelebrationScreen
              completedLevel={state.activeLevel ?? 1}
              unlockedLevel={state.unlockedLevel}
              isGrandChampion={
                isGrandChampion && (state.activeLevel === TOTAL_LEVELS || state.activeLevel === null)
              }
              canOpenGift={canOpenGift}
              bonusStars={lastAwardedStars}
              onOpenStickerBook={() => goScreen("sticker-book")}
              onReplay={() => goScreen(state.lastGame)}
              onContinue={handleContinueFromCelebration}
            />
          )}

          {screen === "parent-gate" && (
            <ParentalGateScreen
              musicEnabled={state.musicEnabled}
              voiceEnabled={state.voiceEnabled}
              onToggleMusic={() =>
                setState((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
              }
              onToggleVoice={() =>
                setState((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
              }
              onSuccess={() => goScreen("parent-corner")}
              onGoHome={() => goScreen("home")}
              onCancel={() => goScreen(returnScreen)}
            />
          )}

          {screen === "parent-corner" && (
            <ParentCornerScreen
              stars={state.stars}
              completedLevels={state.completedLevels}
              unlockedStickers={state.unlockedStickers}
              musicEnabled={state.musicEnabled}
              voiceEnabled={state.voiceEnabled}
              onToggleMusic={() =>
                setState((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
              }
              onToggleVoice={() =>
                setState((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
              }
              onResetProgress={handleResetProgress}
              onClose={() => goScreen(returnScreen)}
            />
          )}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
};

export default App;
