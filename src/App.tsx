import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { TapSparkleLayer } from "./components/JuiceEffects";
import { CelebrationScreen } from "./screens/CelebrationScreen";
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
import { SpacePopGame } from "./screens/SpacePopGame";
import { SplashScreen } from "./screens/SplashScreen";
import { TapObjectGame } from "./screens/TapObjectGame";
import { AppState, MiniGameId, ScreenId } from "./types";
import { initAds, maybeShowPromoInterstitial } from "./utils/ads";
import { playWhoosh, setAmbientMode, setAudioPrefs } from "./utils/audio";
import { loadAppState, saveAppState } from "./utils/storage";

export const App: React.FC = () => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [screen, setScreen] = useState<ScreenId>("splash");
  const [returnScreen, setReturnScreen] = useState<ScreenId>("home");
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
    setAudioPrefs({
      musicEnabled: state.musicEnabled,
      voiceEnabled: state.voiceEnabled,
    });
  }, [state]);

  useEffect(() => {
    const playScreens: ScreenId[] = [
      "home",
      "lesson-map",
      "games-grid",
      "tap-object",
      "drag-habitat",
      "match-card",
      "odd-one-out",
      "count-fun",
      "space-pop",
      "coloring",
      "celebration",
    ];
    if (state.musicEnabled && playScreens.includes(screen)) {
      setAmbientMode("day");
    } else {
      setAmbientMode("off");
    }
  }, [screen, state.musicEnabled]);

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
      setState((prev) => {
        const level = prev.activeLevel;
        const completedLevels =
          level && !prev.completedLevels.includes(level)
            ? [...prev.completedLevels, level]
            : prev.completedLevels;
        const unlockedLevel = level
          ? Math.min(10, Math.max(prev.unlockedLevel, level + 1))
          : prev.unlockedLevel;

        return {
          ...prev,
          stars: prev.stars + 3,
          lastGame: game,
          completedLevels,
          unlockedLevel,
        };
      });
      goScreen("celebration");
    },
    [goScreen]
  );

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
              onNavigate={(target) => {
                if (target === "parent-gate") {
                  openParentGate("home");
                } else if (
                  target === "tap-object" ||
                  target === "drag-habitat" ||
                  target === "match-card" ||
                  target === "odd-one-out" ||
                  target === "count-fun" ||
                  target === "space-pop" ||
                  target === "coloring"
                ) {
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
              onStartLevel={(level, game) => launchGame(game, level)}
              onBack={() => goScreen("home")}
              onOpenSettings={() => openParentGate("lesson-map")}
            />
          )}

          {screen === "games-grid" && (
            <GamesGridScreen
              stars={state.stars}
              onSelectScreen={(target) => {
                if (
                  target === "tap-object" ||
                  target === "drag-habitat" ||
                  target === "match-card" ||
                  target === "odd-one-out" ||
                  target === "count-fun" ||
                  target === "space-pop" ||
                  target === "coloring"
                ) {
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
              onAddStars={addStars}
              onBack={() => goScreen(state.activeLevel ? "lesson-map" : "games-grid")}
              onOpenSettings={() => openParentGate("odd-one-out")}
              onComplete={() => handleFinishGame("odd-one-out")}
            />
          )}

          {screen === "count-fun" && (
            <CountFunGame
              stars={state.stars}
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

          {screen === "celebration" && (
            <CelebrationScreen
              completedLevel={state.activeLevel ?? 1}
              unlockedLevel={state.unlockedLevel}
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
              musicEnabled={state.musicEnabled}
              voiceEnabled={state.voiceEnabled}
              onToggleMusic={() =>
                setState((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
              }
              onToggleVoice={() =>
                setState((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
              }
              onClose={() => goScreen(returnScreen)}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default App;
