// Pure Vanilla JS DOM UI Controller for Our Little Christmas Home.
// Zero React, zero JSX, zero build step — runs directly on GitHub Pages.
// Includes unified decorative pixel-art portrait frames for all 7 characters across
// normal dialogue, Santa Klaus Special Event, and Christmas Eve Family Dinner.

(function () {
  window.XmasApp = window.XmasApp || {};

  function svgIcon(name, size = 20, cls = '') {
    const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${cls ? ` class="${cls}"` : ''}`;
    switch (name) {
      case 'sparkles':
        return `<svg ${common}><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>`;
      case 'play':
        return `<svg ${common}><polygon points="6 3 20 12 6 21 6 3" fill="currentColor" stroke="none"/></svg>`;
      case 'skip':
        return `<svg ${common}><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`;
      case 'volume-on':
        return `<svg ${common}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
      case 'volume-off':
        return `<svg ${common}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
      case 'sun':
        return `<svg ${common}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
      case 'moon':
        return `<svg ${common}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
      case 'light':
        return `<svg ${common}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`;
      case 'pause':
        return `<svg ${common}><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>`;
      case 'zoom-in':
        return `<svg ${common}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`;
      case 'zoom-out':
        return `<svg ${common}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`;
      case 'x':
        return `<svg ${common}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
      case 'heart':
        return `<svg ${common}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
      case 'chat':
        return `<svg ${common}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`;
      case 'gift':
        return `<svg ${common}><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>`;
      case 'coffee':
        return `<svg ${common}><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>`;
      case 'flame':
        return `<svg ${common}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`;
      case 'mail':
        return `<svg ${common}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
      case 'book':
        return `<svg ${common}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`;
      case 'armchair':
        return `<svg ${common}><path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0Z"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>`;
      case 'tree':
        return `<svg ${common}><path d="m12 3-5 6h2l-4 6h14l-4-6h2Z"/><path d="M12 15v6"/></svg>`;
      case 'door':
        return `<svg ${common}><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/></svg>`;
      case 'snow':
        return `<svg ${common}><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`;
      case 'rotate':
        return `<svg ${common}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`;
      case 'chevron-right':
        return `<svg ${common}><path d="m9 18 6-6-6-6"/></svg>`;
      case 'hand':
      default:
        return `<svg ${common}><path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`;
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  class XmasUI {
    constructor(handlers) {
      this.handlers = handlers || {};
      this.root = document.getElementById('ui-layer');
      this.loadingScreen = document.getElementById('loading-screen');
      this.loadingStatus = document.getElementById('loading-status');
      this.loadingBar = document.getElementById('loading-bar');
      this.loadingPct = document.getElementById('loading-pct');

      this.mode = 'start'; // 'start' | 'cinematic' | 'playing'
      this.ready = false;
      this.cinematicCaption = '';
      this.cinematicTitleVisible = false;
      this.roomName = 'Living Room';
      this.lightsOn = true;
      this.closeUp = false;
      this.paused = false;
      this.restartConfirm = false;
      this.interactTarget = null;

      this.audio = {
        muted: false,
        musicMuted: false,
        musicVolume: 0.72,
        ambienceMuted: false,
        ambienceVolume: 0.65,
        sfxMuted: false,
        sfxVolume: 0.85,
      };

      this.santaState = 'AVAILABLE';
      this.santaConfirmOpen = false;
      this.santaCaption = '';
      this.santaDialogue = null;

      this.dinnerState = 'LOCKED';
      this.dinnerBannerOpen = false;
      this.dinnerBannerTimer = null;
      this.dinnerCaption = '';
      this.dinnerDialogue = null;
      this.dinnerEndingOpen = false;

      // Interactive dialogue typewriter state
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      this.dialogueShown = 0;
      this.dialogueTimer = null;

      // Snow globe modal state
      this.globeOpen = false;
      this.globeKeepsake = false;

      // Christmas letter modal state
      this.letterOpen = false;
      this.letterReopened = false;
      this.letterCharCount = 0;
      this.letterPhase = 'writing'; // 'writing' | 'closing_pause' | 'with_love' | 'signing' | 'complete'
      this.letterTimers = [];

      // Joystick runtime state
      this.joyPointerId = null;
      this.joyBaseRect = null;

      this.buildContainers();
      this.render();
    }

    buildContainers() {
      this.root.innerHTML = `
        <div id="ui-start"></div>
        <div id="ui-cinematic"></div>
        <div id="ui-hud"></div>
        <div id="ui-controls"></div>
        <div id="ui-event-caption"></div>
        <div id="ui-dinner-banner"></div>
        <div id="ui-dialogue"></div>
        <div id="ui-modals"></div>
      `;
      this.els = {
        start: document.getElementById('ui-start'),
        cinematic: document.getElementById('ui-cinematic'),
        hud: document.getElementById('ui-hud'),
        controls: document.getElementById('ui-controls'),
        eventCaption: document.getElementById('ui-event-caption'),
        dinnerBanner: document.getElementById('ui-dinner-banner'),
        dialogue: document.getElementById('ui-dialogue'),
        modals: document.getElementById('ui-modals'),
      };
    }

    // ── Loading Screen ──
    setLoadProgress(pct) {
      const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
      if (this.loadingBar) this.loadingBar.style.width = `${Math.max(6, clamped)}%`;
      if (this.loadingPct) this.loadingPct.textContent = `${clamped}%`;
    }

    onGameReady() {
      this.ready = true;
      this.setLoadProgress(100);
      if (this.loadingScreen) {
        this.loadingScreen.classList.add('is-hiding');
        setTimeout(() => {
          this.loadingScreen?.classList.add('hidden');
        }, 360);
      }
      this.render();
    }

    // ── Mode Transitions ──
    onGameplayStart() {
      this.mode = 'playing';
      this.cinematicTitleVisible = false;
      this.cinematicCaption = '';
      this.render();
    }

    onRestartToStart() {
      this.clearLetterTimers();
      this.clearDialogueTimer();
      if (this.dinnerBannerTimer) {
        clearTimeout(this.dinnerBannerTimer);
        this.dinnerBannerTimer = null;
      }
      this.mode = 'start';
      this.paused = false;
      this.restartConfirm = false;
      this.cinematicTitleVisible = false;
      this.cinematicCaption = '';
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      this.santaState = 'AVAILABLE';
      this.santaConfirmOpen = false;
      this.santaCaption = '';
      this.santaDialogue = null;
      this.dinnerState = 'LOCKED';
      this.dinnerBannerOpen = false;
      this.dinnerCaption = '';
      this.dinnerDialogue = null;
      this.dinnerEndingOpen = false;
      this.globeOpen = false;
      this.letterOpen = false;
      this.closeUp = false;
      this.lightsOn = true;
      this.interactTarget = null;
      this.render();
    }

    setCinematicCaption(caption) {
      this.cinematicCaption = caption || '';
      if (this.mode === 'cinematic') this.renderCinematic();
    }

    showCinematicTitleCard() {
      this.cinematicTitleVisible = true;
      this.renderCinematic();
    }

    setRoomName(room) {
      this.roomName = room || 'Cozy Home';
      this.renderHud();
    }

    setLightsOn(on) {
      this.lightsOn = Boolean(on);
      this.renderHud();
      if (this.paused) this.renderModals();
    }

    setZoomCloseUp(closeUp) {
      this.closeUp = Boolean(closeUp);
      this.renderHud();
    }

    setInteractTarget(target) {
      this.interactTarget = target || null;
      this.renderInteractButtonOnly();
    }

    setSantaEventState(state) {
      this.santaState = state;
      this.render();
    }

    setSantaConfirmOpen(open) {
      this.santaConfirmOpen = Boolean(open);
      this.renderModals();
      this.renderControls();
    }

    setSantaCaption(text) {
      this.santaCaption = text || '';
      this.renderEventCaption();
    }

    setSantaDialogue(line) {
      this.santaDialogue = line || null;
      this.renderDialogue();
    }

    setDinnerEventState(state) {
      this.dinnerState = state;
      this.render();
    }

    setDinnerUnlockBanner(open) {
      if (this.dinnerBannerTimer) {
        clearTimeout(this.dinnerBannerTimer);
        this.dinnerBannerTimer = null;
      }
      this.dinnerBannerOpen = Boolean(open);
      this.renderDinnerBanner();
      if (open) {
        this.dinnerBannerTimer = setTimeout(() => {
          this.dismissDinnerBanner();
        }, 7200);
      }
    }

    dismissDinnerBanner() {
      if (this.dinnerBannerTimer) {
        clearTimeout(this.dinnerBannerTimer);
        this.dinnerBannerTimer = null;
      }
      const wrap = this.els.dinnerBanner.querySelector('.dinner-banner-wrap');
      if (wrap) {
        wrap.classList.add('is-closing');
        setTimeout(() => {
          this.dinnerBannerOpen = false;
          this.renderDinnerBanner();
        }, 280);
      } else {
        this.dinnerBannerOpen = false;
        this.renderDinnerBanner();
      }
    }

    setDinnerCaption(text) {
      this.dinnerCaption = text || '';
      this.renderEventCaption();
    }

    setDinnerDialogue(line) {
      this.dinnerDialogue = line || null;
      this.renderDialogue();
    }

    setDinnerEndingOpen(open) {
      this.dinnerEndingOpen = Boolean(open);
      this.renderModals();
    }

    // ── Interactive Dialogue (with typewriter effect) ──
    clearDialogueTimer() {
      if (this.dialogueTimer) {
        clearTimeout(this.dialogueTimer);
        this.dialogueTimer = null;
      }
    }

    openInteractiveDialogue(lines) {
      this.clearDialogueTimer();
      this.dialogueLines = Array.isArray(lines) ? lines : [];
      this.dialogueIndex = 0;
      this.dialogueShown = 0;
      this.renderDialogue();
      this.renderControls();
      this.tickDialogueTypewriter();
    }

    tickDialogueTypewriter() {
      this.clearDialogueTimer();
      const line = this.dialogueLines[this.dialogueIndex];
      if (!line) return;
      const fullLen = (line.text || '').length;
      if (this.dialogueShown >= fullLen) return;
      this.dialogueTimer = setTimeout(() => {
        this.dialogueShown += 2;
        const textEl = this.els.dialogue.querySelector('.dialogue-text');
        const hintEl = this.els.dialogue.querySelector('.dialogue-hint');
        if (textEl) textEl.textContent = line.text.slice(0, this.dialogueShown);
        if (hintEl && this.dialogueShown >= fullLen) {
          hintEl.innerHTML = `${this.dialogueIndex < this.dialogueLines.length - 1 ? 'Next' : 'Close'}${svgIcon('chevron-right', 14)}`;
        }
        this.tickDialogueTypewriter();
      }, 22);
    }

    advanceInteractiveDialogue() {
      if (!this.dialogueLines.length) return;
      const line = this.dialogueLines[this.dialogueIndex];
      const fullLen = (line.text || '').length;
      if (this.dialogueShown < fullLen) {
        this.clearDialogueTimer();
        this.dialogueShown = fullLen;
        this.renderDialogue();
        return;
      }
      if (this.dialogueIndex + 1 < this.dialogueLines.length) {
        this.dialogueIndex += 1;
        this.dialogueShown = 0;
        this.renderDialogue();
        this.tickDialogueTypewriter();
      } else {
        this.closeInteractiveDialogue();
        this.handlers.onDialogueOpenState?.(false);
      }
    }

    closeInteractiveDialogue() {
      this.clearDialogueTimer();
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      this.dialogueShown = 0;
      this.renderDialogue();
      this.renderControls();
    }

    // ── Snow Globe Modal ──
    openSnowGlobe(isKeepsake) {
      this.globeOpen = true;
      this.globeKeepsake = Boolean(isKeepsake);
      this.renderModals();
      this.renderControls();
    }

    closeSnowGlobe() {
      this.globeOpen = false;
      this.renderModals();
      this.renderControls();
    }

    // ── Handwritten Christmas Letter Modal ──
    clearLetterTimers() {
      this.letterTimers.forEach((id) => clearTimeout(id));
      this.letterTimers = [];
    }

    queueLetter(ms, fn) {
      const id = setTimeout(fn, ms);
      this.letterTimers.push(id);
      return id;
    }

    getLetterParagraphs() {
      return window.XmasApp.LETTER_PARAGRAPHS || ['merry christmas, my darling'];
    }

    getSignatureStrokes() {
      return window.XmasApp.SIGNATURE_STROKES || [];
    }

    openLetter(reopened) {
      this.clearLetterTimers();
      this.letterOpen = true;
      this.letterReopened = Boolean(reopened);

      const paragraphs = this.getLetterParagraphs();
      const totalChars = paragraphs.reduce((sum, p) => sum + p.length, 0);

      if (this.letterReopened) {
        this.letterCharCount = totalChars;
        this.letterPhase = 'complete';
        this.renderModals();
        this.renderControls();
        return;
      }

      this.letterCharCount = 0;
      this.letterPhase = 'writing';
      this.renderModals();
      this.renderControls();
      this.tickLetterTypewriter(paragraphs, totalChars);
    }

    tickLetterTypewriter(paragraphs, totalChars) {
      if (!this.letterOpen || this.letterReopened || this.letterPhase !== 'writing') return;

      if (this.letterCharCount >= totalChars) {
        this.letterPhase = 'closing_pause';
        this.queueLetter(620, () => {
          this.letterPhase = 'with_love';
          this.renderLetterContentsOnly();
          this.queueLetter(650, () => {
            this.letterPhase = 'signing';
            this.renderLetterContentsOnly();
            const audio = window.XmasApp.christmasAudio;
            [0, 340, 780, 1220, 1680, 2180].forEach((ms, idx) => {
              this.queueLetter(ms, () => audio.playPenStroke(idx === 5 ? 360 : 210));
            });
            this.queueLetter(2920, () => {
              this.letterPhase = 'complete';
              audio.playChime(783.99, 0.16);
              this.queueLetter(240, () => audio.playChristmasBells(true));
              this.renderModals();
            });
          });
        });
        return;
      }

      let remaining = this.letterCharCount;
      let currentChar = ' ';
      let atEnd = false;
      for (const p of paragraphs) {
        if (remaining < p.length) {
          currentChar = p[remaining];
          atEnd = remaining === p.length - 1;
          break;
        }
        remaining -= p.length;
      }

      let delay = 22;
      if (atEnd) delay = 220;
      else if (currentChar === '.' || currentChar === ',') delay = 95;

      this.queueLetter(delay, () => {
        this.letterCharCount += 1;
        this.renderLetterContentsOnly();
        this.tickLetterTypewriter(paragraphs, totalChars);
      });
    }

    closeLetter() {
      this.clearLetterTimers();
      this.letterOpen = false;
      this.renderModals();
      this.renderControls();
    }

    // ── Helper: Build Unified Decorative Portrait Frame HTML ──
    buildPortraitFrame(line) {
      const { speakerToCharKey } = window.XmasApp;
      if (!line || !line.portrait) return '';
      const charKey = line.key || line.charKey || (speakerToCharKey ? speakerToCharKey(line.speaker) : null) || 'default';
      return `
        <div class="portrait-frame" data-char="${escapeHtml(charKey)}">
          <span class="portrait-corner tl" aria-hidden="true"></span>
          <span class="portrait-corner tr" aria-hidden="true"></span>
          <span class="portrait-corner bl" aria-hidden="true"></span>
          <span class="portrait-corner br" aria-hidden="true"></span>
          <img
            class="portrait-img"
            src="${escapeHtml(line.portrait)}"
            alt="${escapeHtml(line.speaker)}"
            onerror="this.closest('.portrait-frame').style.display='none'"
          />
        </div>
      `;
    }

    isEventActive() {
      return this.santaState === 'PLAYING' || this.dinnerState === 'PLAYING';
    }

    isOverlayOpen() {
      return (
        this.paused ||
        this.santaConfirmOpen ||
        this.globeOpen ||
        this.letterOpen ||
        this.dinnerEndingOpen ||
        this.dialogueLines.length > 0
      );
    }

    // ── Render Sections ──
    render() {
      this.renderStart();
      this.renderCinematic();
      this.renderHud();
      this.renderControls();
      this.renderEventCaption();
      this.renderDinnerBanner();
      this.renderDialogue();
      this.renderModals();
    }

    renderStart() {
      if (this.mode !== 'start') {
        this.els.start.innerHTML = '';
        return;
      }
      this.els.start.innerHTML = `
        <div class="start-screen">
          <div class="start-vignette"></div>
          <div class="start-content animate-title-in">
            <div class="start-kicker">
              ${svgIcon('sparkles', 16)}
              <span>A Winter Gift for Yana</span>
              ${svgIcon('sparkles', 16)}
            </div>
            <h1 class="start-title font-display">Our Little Christmas Home</h1>
            <p class="start-desc">
              Step inside from the falling snow, warm up by the fireplace, and spend Christmas Eve with everyone.
            </p>
            <button type="button" id="btn-start-experience" class="btn-primary-festive btn-start">
              ${svgIcon('play', 18)}
              <span>Start</span>
            </button>
          </div>
        </div>
      `;
      document.getElementById('btn-start-experience')?.addEventListener('click', () => {
        this.mode = 'cinematic';
        this.cinematicTitleVisible = false;
        this.render();
        this.handlers.onStart?.();
      });
    }

    renderCinematic() {
      if (this.mode !== 'cinematic') {
        this.els.cinematic.innerHTML = '';
        return;
      }
      const soundBtn = this.audio.muted
        ? `<button type="button" id="btn-cine-sound" class="hud-pill-btn sound-btn">${svgIcon('volume-on', 16)}<span>Enable Sound</span></button>`
        : `<span></span>`;

      if (this.cinematicTitleVisible) {
        this.els.cinematic.innerHTML = `
          <div class="cinematic-overlay">
            <div class="cinematic-top safe-top safe-left safe-right">${soundBtn}<span></span></div>
            <div class="title-card-backdrop">
              <div class="title-card-inner animate-title-in">
                <div class="start-kicker">${svgIcon('sparkles', 16)}<span>Christmas Eve</span>${svgIcon('sparkles', 16)}</div>
                <h1 class="start-title font-display">Our Little Christmas Home</h1>
                <p class="start-desc" style="margin: 0.85rem auto 0;">A cozy winter evening made for Yana, Usagi, Yuno, Reze, Zero Two, and Lucy.</p>
                <button type="button" id="btn-enter-house" class="btn-primary-festive btn-start" style="margin-top: 1.8rem;">Enter the House</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('btn-enter-house')?.addEventListener('click', () => {
          this.handlers.onEnterHouse?.();
        });
      } else {
        this.els.cinematic.innerHTML = `
          <div class="cinematic-overlay">
            <div class="cinematic-top safe-top safe-left safe-right">
              ${soundBtn}
              <button type="button" id="btn-skip-intro" class="hud-pill-btn">
                <span>Skip Intro</span>
                ${svgIcon('skip', 16)}
              </button>
            </div>
            <div class="cinematic-caption-wrap safe-bottom">
              ${this.cinematicCaption ? `<p class="caption-bar">${escapeHtml(this.cinematicCaption)}</p>` : ''}
            </div>
          </div>
        `;
        document.getElementById('btn-skip-intro')?.addEventListener('click', () => {
          this.handlers.onSkipIntro?.();
        });
      }

      document.getElementById('btn-cine-sound')?.addEventListener('click', () => {
        this.toggleMasterMute(false);
      });
    }

    renderHud() {
      if (this.mode !== 'playing' || this.isEventActive()) {
        this.els.hud.innerHTML = '';
        return;
      }
      const zoomDisabled = this.paused || this.santaConfirmOpen || this.globeOpen || this.letterOpen;
      this.els.hud.innerHTML = `
        <header class="top-hud safe-top safe-left safe-right">
          <div class="room-label font-display">${escapeHtml(this.roomName)}</div>
          <div class="top-hud-actions">
            <button type="button" id="btn-hud-lights" class="icon-btn ${this.lightsOn ? 'lights-on' : 'lights-off'}" aria-label="${this.lightsOn ? 'Turn off lights' : 'Turn on lights'}">
              ${svgIcon(this.lightsOn ? 'sun' : 'moon', 20)}
            </button>
            <button type="button" id="btn-hud-mute" class="icon-btn ${this.audio.muted ? 'muted' : ''}" aria-label="${this.audio.muted ? 'Unmute audio' : 'Mute audio'}">
              ${svgIcon(this.audio.muted ? 'volume-off' : 'volume-on', 20)}
            </button>
            <button type="button" id="btn-hud-pause" class="icon-btn" aria-label="Pause menu">
              ${svgIcon('pause', 20)}
            </button>
          </div>
        </header>
        <div class="zoom-controls safe-right">
          <button type="button" id="btn-zoom-in" class="icon-btn" aria-label="Zoom in" ${zoomDisabled || this.closeUp ? 'disabled' : ''}>
            ${svgIcon('zoom-in', 20)}
          </button>
          <button type="button" id="btn-zoom-out" class="icon-btn" aria-label="Zoom out" ${zoomDisabled || !this.closeUp ? 'disabled' : ''}>
            ${svgIcon('zoom-out', 20)}
          </button>
        </div>
      `;

      document.getElementById('btn-hud-lights')?.addEventListener('click', () => this.handlers.onToggleLights?.());
      document.getElementById('btn-hud-mute')?.addEventListener('click', () => this.toggleMasterMute());
      document.getElementById('btn-hud-pause')?.addEventListener('click', () => this.setPaused(true));
      document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.handlers.onZoomIn?.());
      document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.handlers.onZoomOut?.());
    }

    renderControls() {
      if (this.mode !== 'playing' || this.isEventActive() || this.isOverlayOpen()) {
        this.els.controls.innerHTML = '';
        this.joyPointerId = null;
        return;
      }

      const active = Boolean(this.interactTarget);
      const label = this.interactTarget ? this.interactTarget.label : '';
      const icon = this.interactTarget ? this.interactTarget.icon : 'hand';

      this.els.controls.innerHTML = `
        <div class="joystick-wrap safe-bottom safe-left">
          <div id="virtual-joystick" class="joystick-base" role="group" aria-label="Movement joystick">
            <span class="joy-arrow up">▲</span>
            <span class="joy-arrow down">▼</span>
            <span class="joy-arrow left">◄</span>
            <span class="joy-arrow right">►</span>
            <div id="virtual-joystick-knob" class="joystick-knob"></div>
          </div>
        </div>
        <div class="interact-wrap safe-bottom safe-right">
          <span id="interact-label" class="interact-label" ${label ? '' : 'style="visibility:hidden"'}>${escapeHtml(label || 'Interact')}</span>
          <button type="button" id="btn-interact" class="interact-btn ${active ? 'is-active' : ''}" aria-label="${escapeHtml(label || 'Interact')}" ${active ? '' : 'disabled'}>
            ${svgIcon(icon, 26)}
          </button>
        </div>
      `;

      const joy = document.getElementById('virtual-joystick');
      const knob = document.getElementById('virtual-joystick-knob');
      if (joy && knob) {
        const radius = 38;
        const resetJoy = () => {
          this.joyPointerId = null;
          joy.classList.remove('is-active');
          knob.style.transform = 'translate3d(0px, 0px, 0)';
          this.handlers.onJoystick?.(0, 0);
        };
        const updateJoy = (clientX, clientY) => {
          if (!this.joyBaseRect) return;
          const cx = this.joyBaseRect.left + this.joyBaseRect.width / 2;
          const cy = this.joyBaseRect.top + this.joyBaseRect.height / 2;
          let dx = clientX - cx;
          let dy = clientY - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > radius) {
            dx = (dx / dist) * radius;
            dy = (dy / dist) * radius;
          }
          knob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          this.handlers.onJoystick?.(dx / radius, dy / radius);
        };
        joy.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.joyPointerId = e.pointerId;
          this.joyBaseRect = joy.getBoundingClientRect();
          joy.setPointerCapture?.(e.pointerId);
          joy.classList.add('is-active');
          updateJoy(e.clientX, e.clientY);
        });
        joy.addEventListener('pointermove', (e) => {
          if (this.joyPointerId !== e.pointerId) return;
          e.preventDefault();
          updateJoy(e.clientX, e.clientY);
        });
        joy.addEventListener('pointerup', (e) => {
          if (this.joyPointerId === e.pointerId) resetJoy();
        });
        joy.addEventListener('pointercancel', (e) => {
          if (this.joyPointerId === e.pointerId) resetJoy();
        });
      }

      document.getElementById('btn-interact')?.addEventListener('click', () => {
        this.handlers.onInteract?.();
      });
    }

    renderInteractButtonOnly() {
      const btn = document.getElementById('btn-interact');
      const lbl = document.getElementById('interact-label');
      if (!btn || !lbl) return;
      const active = Boolean(this.interactTarget);
      btn.disabled = !active;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-label', active ? this.interactTarget.label : 'Interact');
      btn.innerHTML = svgIcon(active ? this.interactTarget.icon : 'hand', 26);
      if (active) {
        lbl.textContent = this.interactTarget.label;
        lbl.style.visibility = 'visible';
      } else {
        lbl.style.visibility = 'hidden';
      }
    }

    renderEventCaption() {
      const caption =
        this.santaState === 'PLAYING'
          ? this.santaCaption
          : this.dinnerState === 'PLAYING'
            ? this.dinnerCaption
            : '';
      if (!caption) {
        this.els.eventCaption.innerHTML = '';
        return;
      }
      this.els.eventCaption.innerHTML = `
        <div class="event-caption-wrap safe-top">
          <p class="caption-bar">${escapeHtml(caption)}</p>
        </div>
      `;
    }

    renderDinnerBanner() {
      if (!this.dinnerBannerOpen) {
        this.els.dinnerBanner.innerHTML = '';
        return;
      }
      const flakes = [
        { left: '8%', dur: '4.4s', delay: '0s', size: 4 },
        { left: '22%', dur: '5.2s', delay: '0.6s', size: 3 },
        { left: '38%', dur: '4.8s', delay: '1.1s', size: 4 },
        { left: '54%', dur: '5.5s', delay: '0.3s', size: 3 },
        { left: '70%', dur: '4.6s', delay: '0.9s', size: 4 },
        { left: '86%', dur: '5.1s', delay: '0.2s', size: 3 },
      ];
      this.els.dinnerBanner.innerHTML = `
        <div class="dinner-banner-wrap safe-top" role="status" aria-live="polite">
          <div class="dinner-banner animate-title-in">
            <div class="banner-snow-layer" aria-hidden="true">
              ${flakes.map((f) => `<span class="banner-flake animate-banner-snow" style="left:${f.left};width:${f.size}px;height:${f.size}px;animation-duration:${f.dur};animation-delay:${f.delay};"></span>`).join('')}
            </div>
            <span class="banner-sparkle-left animate-gentle-pulse">${svgIcon('sparkles', 16)}</span>
            <span class="banner-sparkle-right animate-gentle-pulse">${svgIcon('sparkles', 14)}</span>
            <button type="button" id="btn-banner-close" class="banner-close-btn" aria-label="Dismiss announcement">
              ${svgIcon('x', 15)}
            </button>
            <div class="banner-garland" aria-hidden="true">
              <span class="banner-garland-line-l"></span>
              <span class="gem-red"></span>
              <span class="gem-gold"></span>
              <span class="gem-green"></span>
              <span class="banner-garland-line-r"></span>
            </div>
            <h2 class="banner-title font-display">🎄 A Christmas Eve Celebration is Ready!</h2>
            <p class="banner-subtitle">Something special is waiting at the dining table!</p>
          </div>
        </div>
      `;
      document.getElementById('btn-banner-close')?.addEventListener('click', () => this.dismissDinnerBanner());
    }

    // Unified framed DialogueBox used by normal dialogue, Santa event, AND Christmas Eve dinner!
    renderDialogue() {
      const eventLine =
        this.santaState === 'PLAYING'
          ? this.santaDialogue
          : this.dinnerState === 'PLAYING'
            ? this.dinnerDialogue
            : null;

      if (eventLine) {
        this.els.dialogue.innerHTML = `
          <div class="dialogue-backdrop safe-bottom">
            <div class="dialogue-card" role="dialog" aria-live="polite">
              ${this.buildPortraitFrame(eventLine)}
              <div class="dialogue-body">
                <div class="dialogue-header">
                  <span class="dialogue-speaker">${escapeHtml(eventLine.speaker)}</span>
                </div>
                <p class="dialogue-text">${escapeHtml(eventLine.text)}</p>
              </div>
            </div>
          </div>
        `;
        return;
      }

      const line = this.dialogueLines[this.dialogueIndex];
      if (!line) {
        this.els.dialogue.innerHTML = '';
        return;
      }
      const fullLen = (line.text || '').length;
      const done = this.dialogueShown >= fullLen;
      this.els.dialogue.innerHTML = `
        <div class="dialogue-backdrop interactive safe-bottom" id="dialogue-backdrop">
          <div class="dialogue-card clickable" id="dialogue-card" role="dialog" aria-live="polite">
            ${this.buildPortraitFrame(line)}
            <div class="dialogue-body">
              <div class="dialogue-header">
                <span class="dialogue-speaker">${escapeHtml(line.speaker)}</span>
                <span class="dialogue-hint">
                  ${done ? `${this.dialogueIndex < this.dialogueLines.length - 1 ? 'Next' : 'Close'}${svgIcon('chevron-right', 14)}` : ''}
                </span>
              </div>
              <p class="dialogue-text">${escapeHtml(line.text.slice(0, this.dialogueShown))}</p>
            </div>
          </div>
        </div>
      `;
      document.getElementById('dialogue-backdrop')?.addEventListener('click', () => {
        this.advanceInteractiveDialogue();
      });
    }

    renderModals() {
      if (this.santaConfirmOpen) {
        this.els.modals.innerHTML = `
          <div class="modal-backdrop">
            <div class="modal-card" role="dialog" aria-modal="true" style="text-align:center;">
              <div class="confirm-gift-box">
                <img src="./assets/props/special_gift.png" alt="Special Christmas Gift" class="confirm-gift-img pixelated" />
              </div>
              <h2 class="modal-title font-display" style="font-size:1.35rem;">Are you sure you want to start this event?</h2>
              <p style="margin:0.5rem 0 1.25rem;font-size:0.86rem;line-height:1.5;color:#cbb89e;">
                A special Christmas surprise is waiting beneath the tree.
              </p>
              <div style="display:flex;gap:0.7rem;">
                <button type="button" id="btn-santa-no" class="btn-secondary-festive" style="flex:1;">No</button>
                <button type="button" id="btn-santa-yes" class="btn-primary-festive" style="flex:1;">Yes</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('btn-santa-no')?.addEventListener('click', () => this.handlers.onSantaCancel?.());
        document.getElementById('btn-santa-yes')?.addEventListener('click', () => this.handlers.onSantaConfirm?.());
        return;
      }

      if (this.globeOpen) {
        const sparkles = [
          'left:16%;top:22%;animation-delay:0s',
          'left:82%;top:26%;animation-delay:0.6s',
          'left:24%;top:72%;animation-delay:1.1s',
          'left:78%;top:70%;animation-delay:0.4s',
          'left:48%;top:12%;animation-delay:0.8s',
          'left:64%;top:80%;animation-delay:1.4s',
        ];
        const flakes = Array.from({ length: 14 }, (_, i) =>
          `<span class="globe-flake animate-globe-snow" style="left:${18 + ((i * 37) % 64)}%;top:${18 + ((i * 23) % 34)}%;width:${3 + (i % 3)}px;height:${3 + (i % 3)}px;animation-delay:${(i * 0.24).toFixed(2)}s;animation-duration:${(2.5 + (i % 3) * 0.7).toFixed(2)}s;"></span>`
        ).join('');
        this.els.modals.innerHTML = `
          <div class="globe-backdrop" role="dialog" aria-modal="true" aria-label="Special Christmas Snow Globe">
            ${sparkles.map((st) => `<span class="globe-sparkle-dot animate-gentle-pulse" style="${st}"></span>`).join('')}
            <div class="globe-inner animate-title-in">
              <div class="globe-halo animate-gentle-pulse"></div>
              <div class="globe-stage animate-soft-float">
                <img src="./assets/props/snow_globe.png" alt="Enchanted snow globe gift" class="globe-img pixelated" />
                <div class="globe-snow-layer">${flakes}</div>
                <span class="globe-star animate-gentle-pulse">${svgIcon('sparkles', 20)}</span>
              </div>
              <h2 class="globe-title font-display">A Special Christmas Snow Globe</h2>
              <p class="globe-desc">
                ${this.globeKeepsake
                  ? 'Snowflakes swirl softly inside the glass — a tiny keepsake from Klaus to keep beside the tree forever.'
                  : 'Snowflakes swirl gently inside the glass, glowing with the warmth of everyone celebrating together tonight.'}
              </p>
              <button type="button" id="btn-globe-continue" class="btn-primary-festive">
                ${this.globeKeepsake ? 'Close' : 'Continue'}
              </button>
            </div>
          </div>
        `;
        document.getElementById('btn-globe-continue')?.addEventListener('click', () => {
          this.closeSnowGlobe();
          this.handlers.onSnowGlobeContinue?.();
        });
        return;
      }

      if (this.letterOpen) {
        const showCloseX = this.letterReopened;
        const showFooter = this.letterPhase === 'complete';
        this.els.modals.innerHTML = `
          <div class="letter-backdrop safe-top safe-bottom" role="dialog" aria-modal="true" aria-label="Personal Christmas letter from Klaus">
            <div class="letter-glow"></div>
            <div class="parchment-paper animate-letter-in">
              <div class="letter-frame-outer"></div>
              <div class="letter-frame-inner"></div>
              <span class="letter-corner-flake tl">${svgIcon('snow', 15)}</span>
              <span class="letter-corner-flake tr">${svgIcon('snow', 15)}</span>
              <span class="letter-corner-flake bl">${svgIcon('snow', 15)}</span>
              <span class="letter-corner-flake br">${svgIcon('snow', 15)}</span>
              ${showCloseX ? `<button type="button" id="btn-letter-x" class="letter-close-x" aria-label="Close letter">${svgIcon('x', 16)}</button>` : ''}
              <div id="letter-scroll" class="letter-scroll">
                <div class="letter-divider">
                  <span class="letter-divider-line-l"></span>
                  <span class="letter-divider-diamond"></span>
                  <span class="letter-divider-line-r"></span>
                </div>
                <div id="letter-content-area" class="letter-paragraphs font-letter"></div>
              </div>
              ${showFooter ? `
                <div class="letter-footer">
                  <button type="button" id="btn-letter-btn" class="btn-letter">
                    ${this.letterReopened ? 'Close Letter' : 'Continue'}
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        `;
        this.renderLetterContentsOnly();
        document.getElementById('btn-letter-x')?.addEventListener('click', () => {
          this.closeLetter();
          this.handlers.onLetterClose?.();
        });
        document.getElementById('btn-letter-btn')?.addEventListener('click', () => {
          if (this.letterReopened) {
            this.closeLetter();
            this.handlers.onLetterClose?.();
          } else {
            this.closeLetter();
            this.handlers.onLetterContinue?.();
          }
        });
        return;
      }

      if (this.dinnerEndingOpen) {
        this.els.modals.innerHTML = `
          <div class="ending-backdrop" role="dialog" aria-modal="true" aria-label="Christmas Eve Family Dinner Ending">
            <div class="ending-card animate-dinner-ending">
              <div class="ending-ornament" aria-hidden="true">
                <span class="ending-ornament-line"></span>
                ${svgIcon('sparkles', 16)}
                <span class="ending-ornament-line"></span>
              </div>
              <p class="ending-message font-display">Christmas is even more special when everyone is together. ♡</p>
              <div class="ending-actions">
                <button type="button" id="btn-dinner-finish" class="btn-ending">Back to the House</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('btn-dinner-finish')?.addEventListener('click', () => {
          this.dinnerEndingOpen = false;
          this.renderModals();
          this.handlers.onDinnerEndingClose?.();
        });
        return;
      }

      if (this.paused) {
        const audioRow = (idPrefix, label, muted, vol) => `
          <div>
            <div class="audio-row-head">
              <span>${label}</span>
              <button type="button" id="${idPrefix}-toggle" class="audio-toggle-btn">
                ${svgIcon(muted ? 'volume-off' : 'volume-on', 15, muted ? 'is-off' : 'is-on')}
                <span>${muted ? 'Off' : 'On'}</span>
              </button>
            </div>
            <input type="range" id="${idPrefix}-slider" class="audio-slider" min="0" max="1" step="0.05" value="${muted ? 0 : vol}" aria-label="${label} volume" />
          </div>
        `;

        this.els.modals.innerHTML = `
          <div class="modal-backdrop">
            <div class="modal-card" role="dialog" aria-modal="true" aria-label="Game menu">
              <div class="modal-header">
                <div>
                  <h2 class="modal-title font-display">Paused</h2>
                  <p class="modal-subtitle">Our Little Christmas Home</p>
                </div>
                <button type="button" id="btn-pause-close" class="modal-close" aria-label="Close menu">${svgIcon('x', 20)}</button>
              </div>
              <div class="settings-group">
                ${audioRow('music', 'Christmas Music', this.audio.musicMuted, this.audio.musicVolume)}
                ${audioRow('ambience', 'Fireplace &amp; Snow', this.audio.ambienceMuted, this.audio.ambienceVolume)}
                ${audioRow('sfx', 'Sound Effects', this.audio.sfxMuted, this.audio.sfxVolume)}
                <button type="button" id="btn-pause-lights" class="lights-row-btn">
                  <span class="lights-row-left">${svgIcon('light', 16)}${this.lightsOn ? 'House Lights: On' : 'House Lights: Dimmed'}</span>
                  <span style="font-size:0.75rem;color:#e0c088;">Toggle</span>
                </button>
              </div>
              ${this.restartConfirm ? `
                <div class="restart-confirm-box">
                  <p style="margin:0;font-size:0.86rem;line-height:1.45;color:#fdf6e9;">Are you sure you want to restart the experience?</p>
                  <div class="restart-confirm-actions">
                    <button type="button" id="btn-restart-no" class="btn-secondary-festive">No</button>
                    <button type="button" id="btn-restart-yes" class="btn-primary-festive">Yes</button>
                  </div>
                </div>
              ` : `
                <div class="menu-actions">
                  <button type="button" id="btn-pause-resume" class="btn-primary-festive" style="width:100%;">
                    ${svgIcon('play', 16)}<span>Resume</span>
                  </button>
                  <button type="button" id="btn-pause-replay" class="btn-secondary-festive" style="width:100%;">
                    ${svgIcon('rotate', 16)}<span>Replay Intro</span>
                  </button>
                  <button type="button" id="btn-pause-restart" class="btn-restart-warn">
                    ${svgIcon('rotate', 16)}<span>Restart</span>
                  </button>
                </div>
              `}
            </div>
          </div>
        `;

        document.getElementById('btn-pause-close')?.addEventListener('click', () => this.setPaused(false));
        document.getElementById('btn-pause-lights')?.addEventListener('click', () => this.handlers.onToggleLights?.());
        document.getElementById('btn-pause-resume')?.addEventListener('click', () => this.setPaused(false));
        document.getElementById('btn-pause-replay')?.addEventListener('click', () => {
          this.setPaused(false);
          this.mode = 'cinematic';
          this.cinematicTitleVisible = false;
          this.render();
          this.handlers.onReplayIntro?.();
        });
        document.getElementById('btn-pause-restart')?.addEventListener('click', () => {
          this.restartConfirm = true;
          this.renderModals();
        });
        document.getElementById('btn-restart-no')?.addEventListener('click', () => {
          this.restartConfirm = false;
          this.renderModals();
        });
        document.getElementById('btn-restart-yes')?.addEventListener('click', () => {
          this.restartConfirm = false;
          this.setPaused(false);
          this.handlers.onRestart?.();
        });

        this.bindAudioChannel('music', 'musicMuted', 'musicVolume', 'setMusic');
        this.bindAudioChannel('ambience', 'ambienceMuted', 'ambienceVolume', 'setAmbience');
        this.bindAudioChannel('sfx', 'sfxMuted', 'sfxVolume', 'setSfx');
        return;
      }

      this.els.modals.innerHTML = '';
    }

    renderLetterContentsOnly() {
      const area = document.getElementById('letter-content-area');
      if (!area) return;
      const paragraphs = this.getLetterParagraphs();
      const strokes = this.getSignatureStrokes();

      let budget = this.letterCharCount;
      let html = '';
      paragraphs.forEach((p, idx) => {
        const slice = budget >= p.length ? p : budget > 0 ? p.slice(0, budget) : '';
        budget -= p.length;
        if (!slice) return;
        const cls = idx === 0 ? 'letter-greeting' : idx === paragraphs.length - 1 ? 'letter-closing' : '';
        html += `<p class="${cls}">${escapeHtml(slice)}</p>`;
      });

      const showWithLove =
        this.letterPhase === 'with_love' ||
        this.letterPhase === 'signing' ||
        this.letterPhase === 'complete';
      if (showWithLove) {
        const sigCls =
          this.letterPhase === 'complete'
            ? 'sig-stroke sig-stroke-done'
            : this.letterPhase === 'signing'
              ? 'sig-stroke sig-stroke-animate'
              : 'sig-stroke';
        html += `
          <div class="letter-sig-wrap">
            <p class="letter-with-love">with love,</p>
            <svg viewBox="0 0 212 78" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Handwritten signature: Klaus" class="klaus-signature-svg">
              ${strokes.map((s) => `<path d="${s.d}" stroke="#6e1828" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round" class="${sigCls}" style="--len:${s.len}px;--dur:${s.dur}s;--delay:${s.delay}s;" />`).join('')}
            </svg>
          </div>
        `;
      }

      area.innerHTML = html;
      if (!this.letterReopened) {
        const scroller = document.getElementById('letter-scroll');
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      }
    }

    bindAudioChannel(prefix, mutedKey, volKey, methodName) {
      const audio = window.XmasApp.christmasAudio;
      document.getElementById(`${prefix}-toggle`)?.addEventListener('click', () => {
        audio.unlock();
        this.audio[mutedKey] = !this.audio[mutedKey];
        if (!this.audio[mutedKey] && this.audio[volKey] < 0.05) {
          this.audio[volKey] = 0.7;
        }
        audio[methodName]?.(this.audio[mutedKey], this.audio[volKey]);
        this.renderModals();
      });
      document.getElementById(`${prefix}-slider`)?.addEventListener('input', (e) => {
        audio.unlock();
        const v = Number(e.target.value);
        this.audio[volKey] = v;
        this.audio[mutedKey] = v <= 0.01;
        audio[methodName]?.(this.audio[mutedKey], v);
        const toggleBtn = document.getElementById(`${prefix}-toggle`);
        if (toggleBtn) {
          toggleBtn.innerHTML = `${svgIcon(this.audio[mutedKey] ? 'volume-off' : 'volume-on', 15, this.audio[mutedKey] ? 'is-off' : 'is-on')}<span>${this.audio[mutedKey] ? 'Off' : 'On'}</span>`;
        }
      });
    }

    toggleMasterMute(playClick = true) {
      const audio = window.XmasApp.christmasAudio;
      audio.unlock();
      this.audio.muted = !this.audio.muted;
      audio.setMuted(this.audio.muted);
      if (!this.audio.muted && playClick) audio.playClick();
      if (this.mode === 'cinematic') this.renderCinematic();
      this.renderHud();
    }

    setPaused(paused) {
      this.paused = Boolean(paused);
      if (!this.paused) this.restartConfirm = false;
      this.handlers.onPauseChange?.(this.paused);
      this.renderHud();
      this.renderControls();
      this.renderModals();
    }
  }

  window.XmasApp.XmasUI = XmasUI;
})();
