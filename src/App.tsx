import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { TapSparkleLayer } from "./components/JuiceEffects";
import { CelebrationScreen } from "./screens/CelebrationScreen";
import { ColorPopGame } from "./screens/ColorPopGame";
import { ColoringScreen } from "./screens/ColoringScreen";
import { CountFunGame } from "./screens/CountFunGame";
import { DragHabitatGame } from "./screens/DragHabitatGame";
import { GamesGridScreen } from "./screens/GamesGridScreen";
import { HomeHubScreen } from "./screens/HomeHubScreen";
import { LessonMapScreen } from "./screens/LessonMapScreen";
import { MatchCardGame } from "./screens/MatchCardGame";
import { OddOneOutGame } from "./screens/OddOneOutGame";
import { ParentCornerScreen } from "./screens/ParentCornerScreen";
import { ParentalGateScreen } from "./screens/ParentalGateScreen";
import { PatternTrainGame } from "./screens/PatternTrainGame";
import { PianoRainbowGame } from "./screens/PianoRainbowGame";
import { ShadowMatchGame } from "./screens/ShadowMatchGame";
import { SpacePopGame } from "./screens/SpacePopGame";
import { SplashScreen } from "./screens/SplashScreen";
import { StickerBookScreen } from "./screens/StickerBookScreen";
import { TapObjectGame } from "./screens/TapObjectGame";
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
  "piano-rainbow",
]);

function isMiniGameId(id: ScreenId): id is MiniGameId {
  return MINI_GAME_IDS.has(id);
}

export const App: React.FC = () => {
  const shellRef = useRef<HTMLDivElement | null>(null);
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
    <div ref={shellRef} className="momo-shell">
      <TapSparkleLayer containerRef={shellRef} />

      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.85 }}
          style={{ width: "100%", height: "100%" }}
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

          {screen === "piano-rainbow" && (
            <PianoRainbowGame
              stars={state.stars}
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("piano-rainbow")}
              onComplete={() => handleFinishGame("piano-rainbow")}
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default App;
