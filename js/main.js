// Pure Vanilla JS Bootstrap for Our Little Christmas Home
// Works directly on GitHub Pages, local HTTP servers, or file:// with zero build step.

(function () {
  function showFatalMessage(message) {
    const statusEl = document.getElementById('loading-status');
    const pctEl = document.getElementById('loading-pct');
    const barEl = document.getElementById('loading-bar');
    if (statusEl) statusEl.textContent = message;
    if (pctEl) pctEl.textContent = 'Error';
    if (barEl) barEl.style.width = '100%';
  }

  window.addEventListener('error', (event) => {
    console.error('Runtime error:', event.error || event.message);
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
  });

  // Prevent accidental iOS Safari pinch-zoom gesture interference
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });

  function bootstrap() {
    if (typeof window.Phaser === 'undefined') {
      showFatalMessage('Could not load the game engine (js/vendor/phaser.min.js). Please refresh or check file paths.');
      return;
    }

    const App = window.XmasApp || {};
    const { HouseScene, XmasUI, christmasAudio } = App;
    if (!HouseScene || !XmasUI || !christmasAudio) {
      showFatalMessage('Some game scripts failed to load. Please refresh the page.');
      return;
    }

    const container = document.getElementById('game-container');
    if (!container) {
      showFatalMessage('Missing #game-container element.');
      return;
    }

    let sceneRef = null;
    const ui = new XmasUI({
      getScene: () => sceneRef,
      onStart: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.startExperience();
      },
      onSkipIntro: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.skipCinematic();
      },
      onEnterHouse: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.startFromIntroDining();
      },
      onInteract: () => {
        sceneRef?.triggerInteract();
      },
      onJoystick: (x, y) => {
        sceneRef?.setJoystickInput(x, y);
      },
      onToggleLights: () => {
        christmasAudio.unlock();
        sceneRef?.setLightsState(!sceneRef.lightsOn);
      },
      onZoomIn: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.zoomInCharacter();
      },
      onZoomOut: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.zoomOutCharacter();
      },
      onPauseChange: (paused) => {
        sceneRef?.setPaused(paused);
      },
      onReplayIntro: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.replayCinematic();
      },
      onRestart: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.restartExperience();
      },
      onSantaConfirm: () => {
        christmasAudio.unlock();
        christmasAudio.playChristmasBells(true);
        sceneRef?.confirmSantaSurprise();
      },
      onSantaCancel: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.cancelSantaSurprise();
      },
      onSnowGlobeContinue: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.finishSnowGlobeReveal();
      },
      onLetterContinue: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.finishLetterReveal();
      },
      onLetterClose: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.setDialogueOpen(false);
      },
      onDialogueOpenState: (open) => {
        sceneRef?.setDialogueOpen(open);
      },
      onDinnerEndingClose: () => {
        christmasAudio.unlock();
        christmasAudio.playClick();
        sceneRef?.finishDinnerEvent();
      },
      onViewportChange: (nextW, nextH) => {
        const vv = window.visualViewport;
        const w = Math.max(1, Math.round(nextW || (vv && vv.width) || window.innerWidth || 960));
        const h = Math.max(1, Math.round(nextH || (vv && vv.height) || window.innerHeight || 540));
        const game = window.XmasApp.game;
        if (game?.scale) {
          if (Math.round(game.scale.width) !== w || Math.round(game.scale.height) !== h) {
            game.scale.resize(w, h);
          } else {
            game.scale.refresh();
          }
        }
        sceneRef?.handleResize(true);
      },
    });

    const unlockOnce = () => {
      christmasAudio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    const callbacks = {
      onLoadProgress: (pct) => ui.setLoadProgress(pct),
      onReady: () => ui.onGameReady(),
      onGameplayStart: () => ui.onGameplayStart(),
      onRestartToStart: () => ui.onRestartToStart(),
      onCinematicStep: (idx, caption) => ui.setCinematicCaption(caption),
      onCinematicTitle: () => ui.showCinematicTitleCard(),
      onRoomChange: (room) => ui.setRoomName(room),
      onLightsChange: (on) => ui.setLightsOn(on),
      onZoomChange: (closeUp) => ui.setZoomCloseUp(closeUp),
      onInteractTarget: (target) => ui.setInteractTarget(target),
      onDialogueOpen: (lines) => ui.openInteractiveDialogue(lines),
      onDialogueClose: () => ui.closeInteractiveDialogue(),
      onAdvanceDialogue: () => ui.advanceInteractiveDialogue(),
      onSantaConfirmOpen: () => ui.setSantaConfirmOpen(true),
      onSantaConfirmClose: () => ui.setSantaConfirmOpen(false),
      onSantaEventState: (state) => ui.setSantaEventState(state),
      onSantaCaption: (text) => ui.setSantaCaption(text),
      onSantaDialogue: (line) => ui.setSantaDialogue(line),
      onSnowGlobeOpen: () => ui.openSnowGlobe(false),
      onSnowGlobeKeepsakeOpen: () => ui.openSnowGlobe(true),
      onSnowGlobeClose: () => ui.closeSnowGlobe(),
      onLetterOpen: (reopened) => ui.openLetter(Boolean(reopened)),
      onLetterClose: () => ui.closeLetter(),
      onDinnerStateChange: (state) => ui.setDinnerEventState(state),
      onDinnerUnlockBanner: (open) => ui.setDinnerUnlockBanner(Boolean(open)),
      onDinnerCaption: (text) => ui.setDinnerCaption(text),
      onDinnerDialogue: (line) => ui.setDinnerDialogue(line),
      onDinnerEndingOpen: (open) => ui.setDinnerEndingOpen(Boolean(open)),
    };

    const scene = new HouseScene(callbacks);
    sceneRef = scene;

    const vv = window.visualViewport;
    const width = Math.max(1, Math.round((vv && vv.width) || window.innerWidth || 960));
    const height = Math.max(1, Math.round((vv && vv.height) || window.innerHeight || 540));

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width,
      height,
      backgroundColor: '#100c18',
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      input: {
        activePointers: 3,
      },
      scene: [scene],
    });

    window.XmasApp.game = game;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
