import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createChristmasGame } from './game/createGame.js';
import { christmasAudio } from './audio/ChristmasAudio.js';
import LoadingScreen from './components/LoadingScreen.jsx';
import VirtualJoystick from './components/VirtualJoystick.jsx';
import InteractButton from './components/InteractButton.jsx';
import DialogueBox from './components/DialogueBox.jsx';
import CinematicOverlay from './components/CinematicOverlay.jsx';
import TopHud from './components/TopHud.jsx';
import PauseMenu from './components/PauseMenu.jsx';
import RotateHint from './components/RotateHint.jsx';
import SantaConfirmPrompt from './components/SantaConfirmPrompt.jsx';
import SnowGlobeModal from './components/SnowGlobeModal.jsx';
import ChristmasLetterModal from './components/ChristmasLetterModal.jsx';
import StartScreen from './components/StartScreen.jsx';
import ZoomControls from './components/ZoomControls.jsx';
import DinnerUnlockBanner from './components/DinnerUnlockBanner.jsx';
import DinnerEndingOverlay from './components/DinnerEndingOverlay.jsx';

export default function App() {
  const containerRef = useRef(null);
  const gameRef = useRef(null);
  const sceneRef = useRef(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [phase, setPhase] = useState('loading'); // 'loading' | 'start' | 'cinematic' | 'title' | 'playing'
  const [caption, setCaption] = useState('');
  const [roomName, setRoomName] = useState('Living Room');
  const [interactTarget, setInteractTarget] = useState(null);
  const [dialogueLines, setDialogueLines] = useState(null);
  const [advanceSignal, setAdvanceSignal] = useState(0);
  const [paused, setPaused] = useState(false);

  const [lightsOn, setLightsOn] = useState(true);
  const [soundUnlocked, setSoundUnlocked] = useState(() => christmasAudio.isUnlocked());
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [ambienceEnabled, setAmbienceEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.48);
  const [ambienceVolume, setAmbienceVolume] = useState(0.55);
  const [sfxVolume, setSfxVolume] = useState(0.62);

  // Santa Klaus Christmas Surprise Event UI state (strictly player-triggered!)
  const [santaConfirmOpen, setSantaConfirmOpen] = useState(false);
  const [santaEventState, setSantaEventState] = useState('AVAILABLE');
  const [santaCaption, setSantaCaption] = useState('');
  const [santaDialogue, setSantaDialogue] = useState(null);
  const [snowGlobeOpen, setSnowGlobeOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [letterReopened, setLetterReopened] = useState(false);
  const [isCloseUp, setIsCloseUp] = useState(false);

  // Christmas Eve Family Dinner event UI state (strictly unlocked after Santa Klaus completes!)
  const [dinnerState, setDinnerState] = useState('LOCKED');
  const [dinnerUnlockBanner, setDinnerUnlockBanner] = useState(false);
  const [dinnerCaption, setDinnerCaption] = useState('');
  const [dinnerDialogue, setDinnerDialogue] = useState(null);
  const [dinnerEndingOpen, setDinnerEndingOpen] = useState(false);

  // Track audio unlock state + unlock Web Audio cleanly on first touch/click (iOS/Android autoplay compliance)
  useEffect(() => {
    const unsubscribe = christmasAudio.onUnlockChange(setSoundUnlocked);
    const unlockOnce = () => {
      christmasAudio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Prevent double-tap zoom / accidental pinch scrolling inside mobile browsers
  useEffect(() => {
    const blockGesture = (e) => e.preventDefault();
    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });
    return () => {
      document.removeEventListener('gesturestart', blockGesture);
      document.removeEventListener('gesturechange', blockGesture);
    };
  }, []);

  // Mount Phaser 3 game cleanly once
  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const { game, scene } = createChristmasGame(containerRef.current, {
      onLoadProgress: (pct) => setLoadProgress(pct),
      onReady: () => setPhase('start'),
      onRestartToStart: () => {
        setPaused(false);
        setDialogueLines(null);
        setInteractTarget(null);
        setLightsOn(true);
        setSantaConfirmOpen(false);
        setSantaEventState('AVAILABLE');
        setSantaCaption('');
        setSantaDialogue(null);
        setSnowGlobeOpen(false);
        setLetterOpen(false);
        setLetterReopened(false);
        setDinnerState('LOCKED');
        setDinnerUnlockBanner(false);
        setDinnerCaption('');
        setDinnerDialogue(null);
        setDinnerEndingOpen(false);
        setCaption('');
        setRoomName('Living Room');
        setIsCloseUp(false);
        setPhase('start');
      },
      onCinematicStep: (_idx, text) => setCaption(text),
      onCinematicTitle: () => setPhase('title'),
      onGameplayStart: () => setPhase('playing'),
      onRoomChange: (name) => setRoomName(name),
      onInteractTarget: (t) => setInteractTarget(t),
      onDialogueOpen: (lines) => setDialogueLines(lines),
      onDialogueClose: () => {
        setDialogueLines(null);
        sceneRef.current?.setDialogueOpen(false);
      },
      onAdvanceDialogue: () => {
        setAdvanceSignal((n) => n + 1);
      },
      onLightsChange: (on) => setLightsOn(on),
      // Santa Klaus event callbacks
      onSantaConfirmOpen: () => setSantaConfirmOpen(true),
      onSantaConfirmClose: () => setSantaConfirmOpen(false),
      onSantaEventState: (st) => setSantaEventState(st),
      onSantaCaption: (text) => setSantaCaption(text),
      onSantaDialogue: (line) => setSantaDialogue(line),
      onSnowGlobeOpen: () => setSnowGlobeOpen(true),
      onSnowGlobeClose: () => setSnowGlobeOpen(false),
      onSnowGlobeKeepsakeOpen: () => setSnowGlobeOpen(true),
      onLetterOpen: (reopened = false) => {
        setLetterReopened(Boolean(reopened));
        setLetterOpen(true);
      },
      onLetterClose: () => setLetterOpen(false),
      // Christmas Eve Family Dinner event callbacks
      onDinnerStateChange: (st) => setDinnerState(st),
      onDinnerUnlockBanner: (open) => setDinnerUnlockBanner(Boolean(open)),
      onDinnerCaption: (text) => setDinnerCaption(text),
      onDinnerDialogue: (line) => setDinnerDialogue(line),
      onDinnerEndingOpen: (open) => setDinnerEndingOpen(Boolean(open)),
      onZoomChange: (closeUp) => setIsCloseUp(Boolean(closeUp)),
    });

    gameRef.current = game;
    sceneRef.current = scene;

    return () => {
      sceneRef.current?.shutdown();
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
      christmasAudio.destroy();
    };
  }, []);

  const handleJoystickMove = useCallback((x, y) => {
    sceneRef.current?.setJoystickInput(x, y);
  }, []);

  const handleInteract = useCallback(() => {
    christmasAudio.unlock();
    sceneRef.current?.triggerInteract();
  }, []);

  const handleCloseDialogue = useCallback(() => {
    christmasAudio.playClick();
    setDialogueLines(null);
    sceneRef.current?.setDialogueOpen(false);
  }, []);

  const handleStartExperience = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playChristmasBells(true);
    setCaption('');
    setPhase('cinematic');
    sceneRef.current?.startExperience();
  }, []);

  const handleSkipIntro = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playChime(659.25);
    sceneRef.current?.skipCinematic();
  }, []);

  const handleEnterHouse = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playSparkle();
    sceneRef.current?.skipCinematic();
  }, []);

  const handleToggleLights = useCallback(() => {
    christmasAudio.unlock();
    const next = !lightsOn;
    setLightsOn(next);
    sceneRef.current?.setLightsState(next);
  }, [lightsOn]);

  const handleEnableSound = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playChristmasBells(true);
  }, []);

  const handleToggleMusic = useCallback(() => {
    christmasAudio.unlock();
    const next = !musicEnabled;
    setMusicEnabled(next);
    christmasAudio.setMusicEnabled(next);
  }, [musicEnabled]);

  const handleToggleAmbience = useCallback(() => {
    christmasAudio.unlock();
    const next = !ambienceEnabled;
    setAmbienceEnabled(next);
    christmasAudio.setAmbienceEnabled(next);
  }, [ambienceEnabled]);

  const handleToggleSfx = useCallback(() => {
    christmasAudio.unlock();
    const next = !sfxEnabled;
    setSfxEnabled(next);
    christmasAudio.setSfxEnabled(next);
  }, [sfxEnabled]);

  const handleMusicVolume = useCallback((v) => {
    setMusicVolume(v);
    christmasAudio.setMusicVolume(v);
    if (v > 0 && !musicEnabled) {
      setMusicEnabled(true);
      christmasAudio.setMusicEnabled(true);
    }
  }, [musicEnabled]);

  const handleAmbienceVolume = useCallback((v) => {
    setAmbienceVolume(v);
    christmasAudio.setAmbienceVolume(v);
    if (v > 0 && !ambienceEnabled) {
      setAmbienceEnabled(true);
      christmasAudio.setAmbienceEnabled(true);
    }
  }, [ambienceEnabled]);

  const handleSfxVolume = useCallback((v) => {
    setSfxVolume(v);
    christmasAudio.setSfxVolume(v);
    if (v > 0 && !sfxEnabled) {
      setSfxEnabled(true);
      christmasAudio.setSfxEnabled(true);
    }
  }, [sfxEnabled]);

  const handleOpenPause = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playClick();
    setPaused(true);
    sceneRef.current?.setPaused(true);
  }, []);

  const handleResume = useCallback(() => {
    christmasAudio.playClick();
    setPaused(false);
    sceneRef.current?.setPaused(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    christmasAudio.playChime(523.25);
    setPaused(false);
    setDialogueLines(null);
    setInteractTarget(null);
    setPhase('cinematic');
    sceneRef.current?.replayCinematic();
  }, []);

  const handleRestartExperience = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playChime(523.25);
    setPaused(false);
    sceneRef.current?.restartExperience();
  }, []);

  const handleConfirmSanta = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playChristmasBells();
    sceneRef.current?.confirmSantaSurprise();
  }, []);

  const handleCancelSanta = useCallback(() => {
    christmasAudio.playClick();
    sceneRef.current?.cancelSantaSurprise();
  }, []);

  const handleFinishSnowGlobe = useCallback(() => {
    christmasAudio.playSparkle();
    setSnowGlobeOpen(false);
    sceneRef.current?.finishSnowGlobeReveal();
  }, []);

  const handleFinishLetter = useCallback(() => {
    christmasAudio.playSparkle();
    setLetterOpen(false);
    sceneRef.current?.finishLetterReveal();
  }, []);

  const handleCloseLetter = useCallback(() => {
    christmasAudio.playClick();
    setLetterOpen(false);
    setLetterReopened(false);
    sceneRef.current?.setDialogueOpen(false);
  }, []);

  const handleZoomIn = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playClick();
    sceneRef.current?.zoomInCharacter();
  }, []);

  const handleZoomOut = useCallback(() => {
    christmasAudio.unlock();
    christmasAudio.playClick();
    sceneRef.current?.zoomOutCharacter();
  }, []);

  const handleDismissDinnerBanner = useCallback(() => {
    setDinnerUnlockBanner(false);
  }, []);

  const handleFinishDinner = useCallback(() => {
    christmasAudio.playChime(587.33);
    setDinnerEndingOpen(false);
    sceneRef.current?.finishDinnerEvent();
  }, []);

  const santaPlaying = santaEventState === 'PLAYING';
  const dinnerPlaying = dinnerState === 'PLAYING';
  const showControls =
    phase === 'playing' &&
    !dialogueLines &&
    !paused &&
    !santaConfirmOpen &&
    !santaPlaying &&
    !dinnerPlaying &&
    !snowGlobeOpen &&
    !letterOpen;

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#120e18] select-none touch-none">
      {/* Phaser 3 HTML5 Canvas Container */}
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Our Little Christmas Home interactive pixel-art canvas"
      />

      {phase === 'loading' && <LoadingScreen progress={loadProgress} />}

      {phase === 'start' && <StartScreen onStart={handleStartExperience} />}

      {(phase === 'cinematic' || phase === 'title') && (
        <CinematicOverlay
          caption={caption}
          showTitle={phase === 'title'}
          soundUnlocked={soundUnlocked}
          onEnableSound={handleEnableSound}
          onSkip={handleSkipIntro}
          onEnter={handleEnterHouse}
        />
      )}

      {phase === 'playing' && (
        <>
          {!santaPlaying && !dinnerPlaying && (
            <TopHud
              roomName={roomName}
              lightsOn={lightsOn}
              musicEnabled={musicEnabled}
              onToggleLights={handleToggleLights}
              onToggleSound={handleToggleMusic}
              onOpenPause={handleOpenPause}
            />
          )}
          <DinnerUnlockBanner
            open={dinnerUnlockBanner && !santaPlaying && !dinnerPlaying && !paused}
            onDismiss={handleDismissDinnerBanner}
          />
          <RotateHint />
          <ZoomControls
            visible={showControls}
            isCloseUp={isCloseUp}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
          />
          <VirtualJoystick visible={showControls} onMove={handleJoystickMove} />
          <InteractButton
            visible={showControls}
            target={interactTarget}
            onInteract={handleInteract}
          />
          {dialogueLines && (
            <DialogueBox
              lines={dialogueLines}
              advanceSignal={advanceSignal}
              onClose={handleCloseDialogue}
            />
          )}
          {/* Santa Klaus Surprise Event Captions & Cinematic Dialogue */}
          {santaPlaying && santaCaption && !snowGlobeOpen && !letterOpen && (
            <div className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center px-4 safe-top">
              <p className="max-w-xl rounded-xl bg-[#140e14]/75 px-5 py-2 text-center text-sm leading-relaxed text-[#fdf6e9] backdrop-blur-sm">
                {santaCaption}
              </p>
            </div>
          )}
          {santaPlaying && santaDialogue && !snowGlobeOpen && !letterOpen && (
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 safe-bottom sm:px-6">
              <div className="flex w-full max-w-2xl items-end gap-3 rounded-2xl border border-[#ebc680]/45 bg-[#1f1519]/95 p-3.5 shadow-2xl shadow-black/60 backdrop-blur-md sm:gap-4 sm:p-4">
                {santaDialogue.portrait && (
                  <img
                    src={santaDialogue.portrait}
                    alt={santaDialogue.speaker}
                    className="pixelated h-20 w-20 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24"
                  />
                )}
                <div className="min-w-0 flex-1 pb-0.5">
                  <span className="font-display text-base font-semibold text-[#f2bc66] sm:text-lg">
                    {santaDialogue.speaker}
                  </span>
                  <p className="mt-1 text-sm leading-relaxed text-[#fdf6e9] sm:text-[15px]">
                    {santaDialogue.text}
                  </p>
                </div>
              </div>
            </div>
          )}
          {/* Christmas Eve Family Dinner Captions & Anime-Style Dialogue */}
          {dinnerPlaying && dinnerCaption && !dinnerEndingOpen && (
            <div className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center px-4 safe-top">
              <p className="max-w-xl rounded-xl bg-[#140e14]/75 px-5 py-2 text-center text-sm leading-relaxed text-[#fdf6e9] backdrop-blur-sm">
                {dinnerCaption}
              </p>
            </div>
          )}
          {dinnerPlaying && dinnerDialogue && !dinnerEndingOpen && (
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 safe-bottom sm:px-6">
              <div className="flex w-full max-w-2xl items-end gap-3 rounded-2xl border border-[#ebc680]/45 bg-[#1f1519]/95 p-3.5 shadow-2xl shadow-black/60 backdrop-blur-md sm:gap-4 sm:p-4">
                {dinnerDialogue.portrait && (
                  <img
                    src={dinnerDialogue.portrait}
                    alt={dinnerDialogue.speaker}
                    className="pixelated h-20 w-20 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24"
                  />
                )}
                <div className="min-w-0 flex-1 pb-0.5">
                  <span className="font-display text-base font-semibold text-[#f2bc66] sm:text-lg">
                    {dinnerDialogue.speaker}
                  </span>
                  <p className="mt-1 text-sm leading-relaxed text-[#fdf6e9] sm:text-[15px]">
                    {dinnerDialogue.text}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <DinnerEndingOverlay
        open={dinnerEndingOpen}
        onContinue={handleFinishDinner}
      />

      <SantaConfirmPrompt
        open={santaConfirmOpen}
        onConfirm={handleConfirmSanta}
        onCancel={handleCancelSanta}
      />

      <SnowGlobeModal
        open={snowGlobeOpen}
        onContinue={handleFinishSnowGlobe}
      />

      <ChristmasLetterModal
        open={letterOpen}
        reopened={letterReopened}
        onContinue={handleFinishLetter}
        onClose={handleCloseLetter}
      />

      <PauseMenu
        open={paused}
        musicEnabled={musicEnabled}
        ambienceEnabled={ambienceEnabled}
        sfxEnabled={sfxEnabled}
        lightsOn={lightsOn}
        musicVolume={musicVolume}
        ambienceVolume={ambienceVolume}
        sfxVolume={sfxVolume}
        onToggleMusic={handleToggleMusic}
        onToggleAmbience={handleToggleAmbience}
        onToggleSfx={handleToggleSfx}
        onMusicVolume={handleMusicVolume}
        onAmbienceVolume={handleAmbienceVolume}
        onSfxVolume={handleSfxVolume}
        onToggleLights={handleToggleLights}
        onReplayIntro={handleReplayIntro}
        onRestart={handleRestartExperience}
        onResume={handleResume}
      />
    </main>
  );
}
