// Complete Christmas Eve Family Dinner Event Controller.
// Pure Vanilla JS (ES6+) attached to window.XmasApp for GitHub Pages compatibility.
// State Machine: LOCKED -> UNLOCKED -> PLAYING -> COMPLETED
// - Unlocks ONLY after Santa Klaus Special Event completes (returns to normal gameplay first).
// - Triggered ONLY when player manually interacts with the dining table.
// - Exactly 6 stationary chairs occupied by: Reze(1), Yana(2), Santa(3), Zero Two(4), Lucy(5), Yuno(6).
// - Usagi is the ONLY character sitting on the floor (beside his enormous food pile).
// - Yana walks physically to the dining area first before calling everyone!
// - Zero clapping animations anywhere!

(function () {
  window.XmasApp = window.XmasApp || {};

  const HUMAN_KEYS = ['reze', 'yana', 'santa', 'zerotwo', 'lucy', 'yuno'];

  class ChristmasDinnerController {
    constructor(scene, callbacks = {}) {
      this.scene = scene;
      this.callbacks = callbacks;
      this.state = 'LOCKED'; // 'LOCKED' | 'UNLOCKED' | 'PLAYING' | 'COMPLETED'
      this.timers = [];
      this.tweens = [];
      this.props = [];
      this.extraPlates = [];
      this.tableExtraOverlay = null;
      this.usagiFoodPile = null;
      this.dinnerSnow = [];
      this.ambientLoop = null;
      this.usagiLoop = null;
      this.stoppingEating = false;
      this.sittingDone = new Set();
      this.arrivedCalled = false;
      this.endingOpen = false;
      this.callStarted = false;
      this.cakeSeqStarted = false;
      this.cakeSeqDone = false;
      this.usagiCarryingCake = false;
      this.cakeCarryOffset = { x: -12, y: -22 };
    }

    isLocked() {
      return this.state === 'LOCKED';
    }

    isUnlocked() {
      return this.state === 'UNLOCKED';
    }

    isPlaying() {
      return this.state === 'PLAYING';
    }

    isCompleted() {
      return this.state === 'COMPLETED';
    }

    canTrigger() {
      return this.state === 'UNLOCKED';
    }

    // Strictly unlocks ONLY after Santa Klaus finishes — never auto-starts or moves anyone!
    unlockFromSantaEvent() {
      const { christmasAudio } = window.XmasApp;
      if (this.state !== 'LOCKED') return;
      this.state = 'UNLOCKED';
      this.scene.saveProgress?.({ dinnerUnlocked: true });
      this.scene.syncDinnerIndicator?.(true);
      christmasAudio.playChristmasBells(true);
      this.callbacks.onDinnerStateChange?.('UNLOCKED');
      this.callbacks.onDinnerUnlockBanner?.(true);
    }

    reset() {
      this.destroy();
      this.scene.cameras?.main?.resetFX?.();
      this.state = 'LOCKED';
      this.stoppingEating = false;
      this.sittingDone.clear();
      this.arrivedCalled = false;
      this.endingOpen = false;
      this.callStarted = false;
      this.cakeSeqStarted = false;
      this.cakeSeqDone = false;
      this.usagiCarryingCake = false;
      this.cakeCarryOffset = { x: -12, y: -22 };
      this.scene.syncDinnerIndicator?.(false);
      this.callbacks.onDinnerUnlockBanner?.(false);
      this.callbacks.onDinnerEndingOpen?.(false);
      this.callbacks.onDinnerCaption?.('');
      this.callbacks.onDinnerDialogue?.(null);
      this.callbacks.onDinnerStateChange?.('LOCKED');
    }

    schedule(ms, fn) {
      const t = this.scene.time.delayedCall(ms, () => {
        if (this.state === 'PLAYING') fn();
      });
      this.timers.push(t);
      return t;
    }

    tween(cfg) {
      const tw = this.scene.tweens.add(cfg);
      this.tweens.push(tw);
      return tw;
    }

    setCaption(text) {
      this.callbacks.onDinnerCaption?.(text || '');
    }

    setDialogue(line) {
      if (!line) {
        this.callbacks.onDinnerDialogue?.(null);
        return;
      }
      this.callbacks.onDinnerDialogue?.({
        key: line.key || line.charKey || null,
        speaker: line.speaker,
        portrait: line.portrait || null,
        text: line.text,
      });
    }

    getSprite(charKey) {
      if (charKey === 'yana') return this.scene.yana;
      if (charKey === 'usagi') return this.scene.usagi;
      if (charKey === 'santa') return this.scene.santa;
      return this.scene.npcs?.[charKey]?.sprite || null;
    }

    releaseCharacterPose(charKey) {
      if (charKey === 'yana') {
        if (this.scene.isSleeping) this.scene.wakeUp();
        if (this.scene.isSitting) this.scene.standUpFromSeat();
        return;
      }
      if (charKey === 'santa') {
        const npc = this.scene.santaNpc;
        if (npc?.sitting && npc.seatId) {
          const exit = this.scene.getSeatExit(npc.seatId);
          if (exit) this.scene.santa.setPosition(exit.x, exit.y);
          this.scene.occupiedSeats.delete(npc.seatId);
          npc.sitting = false;
          npc.seatId = null;
          npc.seatDepth = null;
        }
        if (npc) npc.state = 'EVENT';
        return;
      }
      if (charKey === 'usagi') {
        this.scene.usagiState = 'event';
        return;
      }
      const npc = this.scene.npcs?.[charKey];
      if (!npc) return;
      if (npc.sitting && npc.seatId) {
        const exit = this.scene.getSeatExit(npc.seatId);
        if (exit) npc.sprite.setPosition(exit.x, exit.y);
        this.scene.occupiedSeats.delete(npc.seatId);
        npc.sitting = false;
        npc.seatId = null;
        npc.seatDepth = null;
      }
      npc.state = 'EVENT';
    }

    getDinnerCameraZoom() {
      const cam = this.scene.cameras.main;
      const base = this.scene.getBaseZoom?.() || 1.12;
      const worldSpanW = 365;
      const worldSpanH = 268;
      const fitW = (cam.width * 0.88) / worldSpanW;
      const fitH = (cam.height * 0.66) / worldSpanH;
      const desired = Math.min(fitW, fitH);
      return Math.max(0.75, Math.min(1.42, desired / base));
    }

    // Triggered strictly when the player manually interacts with the dining table after unlock!
    start() {
      const { DINING_EVENT_LAYOUT, christmasAudio } = window.XmasApp;
      if (!this.canTrigger()) return false;
      this.state = 'PLAYING';
      this.stoppingEating = false;
      this.sittingDone.clear();
      this.arrivedCalled = false;
      this.endingOpen = false;
      this.callStarted = false;
      this.cakeSeqStarted = false;
      this.cakeSeqDone = false;
      this.usagiCarryingCake = false;
      this.cakeCarryOffset = { x: -12, y: -22 };

      this.scene.syncDinnerIndicator?.(false);
      this.scene.dialogueOpen = false;
      this.scene.clearEventMovers?.();
      this.scene.stopCelebrationReaction?.();
      this.scene.zoomLockedByEvent = true;

      this.callbacks.onDinnerUnlockBanner?.(false);
      this.callbacks.onDinnerStateChange?.('PLAYING');

      // Pause ALL other characters right where they currently stand (DO NOT move them before Yana calls!)
      ['reze', 'zerotwo', 'lucy', 'yuno'].forEach((k) => {
        const npc = this.scene.npcs?.[k];
        if (npc) {
          npc.path = [];
          npc.target = null;
          npc.state = 'EVENT';
        }
      });
      if (this.scene.santaNpc) {
        this.scene.santaNpc.path = [];
        this.scene.santaNpc.target = null;
        this.scene.santaNpc.state = 'EVENT';
      }
      this.scene.usagiState = 'event';

      christmasAudio.setMusicWarmth(1.12);
      christmasAudio.playChime(659.25);

      // Ensure Yana is physically beside the dining table BEFORE she calls everyone!
      this.releaseCharacterPose('yana');
      const stage = DINING_EVENT_LAYOUT.yanaStage;
      const distToStage = Math.hypot(this.scene.yana.x - stage.x, this.scene.yana.y - stage.y);

      const beginCallFromStage = () => {
        if (this.state !== 'PLAYING' || this.callStarted) return;
        this.callStarted = true;
        this.scene.playCharIdleAnim(this.scene.yana, 'yana', stage.facing || 'left');
        this.scene.spawnBubble(this.scene.yana.x, this.scene.yana.y - 68, 'fx_heart');
        this.scene.focusCameraCinematic?.(this.scene.yana.x, this.scene.yana.y - 16, 1.18, 700);
        this.schedule(320, () => this.playCallSequence());
      };

      if (distToStage > 22) {
        this.setCaption('Yana steps beside the dining table to call everyone...');
        this.scene.focusCameraCinematic?.(
          (this.scene.yana.x + stage.x) / 2,
          (this.scene.yana.y + stage.y) / 2 - 12,
          1.12,
          900
        );
        this.scene.moveActorAlongPath(this.scene.yana, 'yana', stage.x, stage.y, 108, {
          endFacing: stage.facing || 'left',
          playSteps: true,
          onComplete: beginCallFromStage,
        });
        // Safety fallback if somehow delayed
        this.schedule(5000, beginCallFromStage);
      } else {
        beginCallFromStage();
      }

      return true;
    }

    // ACT 1: Yana calls everyone from beside the dining table -> smooth fade to black!
    playCallSequence() {
      const { DINNER_CALL_LINES } = window.XmasApp;
      const callLine = DINNER_CALL_LINES[0];
      this.setDialogue(callLine);
      this.setCaption('');

      this.schedule(450, () => {
        this.scene.spawnBubble(this.scene.yana.x + 14, this.scene.yana.y - 64, 'fx_sparkle');
      });

      const fadeStartMs = callLine.duration + callLine.pauseAfter;

      // Immediately after Yana finishes calling everyone, smoothly fade to black!
      this.schedule(fadeStartMs, () => {
        this.setDialogue(null);
        this.setCaption('');
        this.transitionToGatheringScene();
      });
    }

    // ACT 1.5: Fade to completely black (~600ms), hold black (~1000ms), assemble all 7 standing together, fade back in (~650ms)!
    transitionToGatheringScene() {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const cam = this.scene.cameras.main;
      const FADE_OUT_MS = 600;
      const BLACK_HOLD_MS = 1000;
      const FADE_IN_MS = 650;

      if (cam?.fadeOut) {
        cam.fadeOut(FADE_OUT_MS, 0, 0, 0);
      }

      // While the screen is completely black, gently assemble all 7 characters in one close standing group
      this.schedule(FADE_OUT_MS + 40, () => {
        this.revealDiningAtmosphere();

        const spots = DINING_EVENT_LAYOUT.gatheringSpots || {};
        const allKeys = ['yana', 'santa', 'reze', 'zerotwo', 'lucy', 'yuno', 'usagi'];
        allKeys.forEach((key) => {
          this.releaseCharacterPose(key);
          const sp = this.getSprite(key);
          const spot = spots[key];
          if (!sp || !spot) return;

          if (key === 'santa') {
            if (this.scene.santaNpc) {
              this.scene.santaNpc.path = [];
              this.scene.santaNpc.target = null;
              this.scene.santaNpc.state = 'EVENT';
              this.scene.santaNpc.facing = spot.facing || 'down';
            }
          } else if (key === 'usagi') {
            this.scene.usagiState = 'event';
          } else if (key !== 'yana' && this.scene.npcs?.[key]) {
            this.scene.npcs[key].path = [];
            this.scene.npcs[key].target = null;
            this.scene.npcs[key].state = 'EVENT';
            this.scene.npcs[key].facing = spot.facing || 'down';
          } else if (key === 'yana') {
            this.scene.facing = spot.facing || 'down';
          }

          sp.setRotation(0);
          sp.setVisible(true).setAlpha(1);
          sp.setPosition(spot.x, spot.y);
          sp.setDepth(spot.y);
          this.scene.setCharAnimState?.(sp, key, 'idle_standing', spot.facing || 'down', { force: true });
        });

        // Position camera cleanly over the cozy pre-dinner gathering (with table glowing behind them!)
        const gt = this.scene.getGatheringCameraTarget
          ? this.scene.getGatheringCameraTarget()
          : {
              x: (DINING_EVENT_LAYOUT.gatheringFocus?.x || DINING_EVENT_LAYOUT.tableCenterX),
              y: (DINING_EVENT_LAYOUT.gatheringFocus?.y || 19.65 * window.XmasApp.TILE) + 12,
              zoom: Math.min(2.0, (this.scene.getBaseZoom?.() || 1.08) * 1.12),
              offsetY: 12,
            };
        this.scene.setCameraFocusTarget?.('gathering', gt.x, gt.y, gt.zoom, gt.offsetY, 0.9);
        cam.stopFollow();
        cam.zoomEffect?.reset();
        cam.panEffect?.reset();
        cam.setZoom(gt.zoom);
        cam.centerOn(gt.x, gt.y);
      });

      // Hold completely black for ~1 full second, then smoothly fade back into the gathering scene!
      this.schedule(FADE_OUT_MS + BLACK_HOLD_MS, () => {
        if (cam?.fadeIn) {
          cam.fadeIn(FADE_IN_MS, 0, 0, 0);
        }
        this.schedule(FADE_IN_MS + 180, () => {
          this.playGatheringConversation();
        });
      });
    }

    // ACT 1.6: Cozy standing pre-dinner gathering conversation — NO sitting yet!
    playGatheringConversation() {
      const { DINNER_REACTION_LINES, DINNER_GATHERING_LINES, christmasAudio } = window.XmasApp;
      const lines = [...(DINNER_REACTION_LINES || []), ...(DINNER_GATHERING_LINES || [])];

      let cursor = 0;
      lines.forEach((line, idx) => {
        this.schedule(cursor, () => {
          const sp = this.getSprite(line.key);
          if (sp && sp.visible) {
            // Subtle standing reactions so the huddle feels alive and natural
            if (line.key === 'usagi') {
              christmasAudio.playUsagiSound();
              this.scene.setCharAnimState?.(sp, 'usagi', 'idle_standing', 'left', { force: true });
              this.tween({
                targets: sp,
                y: sp.y - 9,
                duration: 165,
                yoyo: true,
                repeat: 1,
                ease: 'Sine.easeOut',
              });
            } else if (line.key === 'santa') {
              christmasAudio.playChristmasBells(true);
              if (this.scene.anims.exists('santa_wave_pose')) {
                sp.play('santa_wave_pose', true);
              }
            } else {
              christmasAudio.playChime(523.25 + (idx % 5) * 38);
              this.tween({
                targets: sp,
                rotation: line.key === 'zerotwo' ? 0.04 : -0.025,
                duration: 190,
                yoyo: true,
                ease: 'Sine.easeInOut',
              });
            }
            this.scene.spawnBubble(sp.x, sp.y - (line.key === 'usagi' ? 42 : 68), line.emote || 'fx_sparkle');
          }
          this.setDialogue(line);
        });
        cursor += line.duration + (line.pauseAfter !== undefined ? line.pauseAfter : 500);
      });

      // Only AFTER their gathering conversation finishes do they walk smoothly to their seats!
      this.schedule(cursor, () => {
        this.setDialogue(null);
        this.setCaption('Everyone heads cheerfully to their seats around the table...');
        this.beginWalkingArrival();
      });
    }

    // ACT 2: Natural BFS pathfinding walks with full walk animations — zero teleporting!
    beginWalkingArrival() {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const camZoom = this.getDinnerCameraZoom();
      this.scene.focusCameraCinematic?.(
        DINING_EVENT_LAYOUT.focusX,
        DINING_EVENT_LAYOUT.focusY,
        camZoom,
        1400
      );
      this.scene.setCameraFocusTarget?.(
        'dinner',
        DINING_EVENT_LAYOUT.focusX,
        DINING_EVENT_LAYOUT.focusY,
        camZoom,
        0,
        0.75
      );

      this.revealDiningAtmosphere();

      const arrivals = [
        { key: 'reze',    speed: 98 },
        { key: 'yana',    speed: 102 },
        { key: 'santa',   speed: 94 },
        { key: 'zerotwo', speed: 100 },
        { key: 'lucy',    speed: 96 },
        { key: 'yuno',    speed: 99 }, // Yuno takes the 6th chair!
      ];

      arrivals.forEach(({ key, speed }, idx) => {
        this.releaseCharacterPose(key);
        const seatCfg = DINING_EVENT_LAYOUT.seats[key];
        const sp = this.getSprite(key);
        if (!sp) {
          this.markArrived(key);
          return;
        }

        this.schedule(idx * 120, () => {
          this.scene.moveActorAlongPath(sp, key, seatCfg.approachX, seatCfg.approachY, speed, {
            endFacing: seatCfg.facing,
            playSteps: key === 'yana',
            onComplete: () => this.sitCharacterSmoothly(key, seatCfg),
          });
        });
      });

      // Usagi is the ONLY character sitting on the floor, smoothly fetching & presenting the Christmas cake platter!
      const uCfg = DINING_EVENT_LAYOUT.usagi;
      this.releaseCharacterPose('usagi');
      this.scene.moveActorAlongPath(this.scene.usagi, 'usagi', uCfg.approachX, uCfg.approachY, 124, {
        endFacing: 'left',
        endAnim: 'usagi_idle',
        onComplete: () => {
          this.presentUsagiCakeSequence();
        },
      });

      // Safety fallback in case any actor gets unexpectedly delayed
      this.schedule(15000, () => {
        if (this.state !== 'PLAYING' || this.arrivedCalled) return;
        arrivals.forEach(({ key }) => {
          if (!this.sittingDone.has(key)) {
            const sp = this.getSprite(key);
            const seatCfg = DINING_EVENT_LAYOUT.seats[key];
            if (sp) {
              this.scene.eventMovers = this.scene.eventMovers.filter((m) => m.sprite !== sp);
              sp.setPosition(seatCfg.approachX, seatCfg.approachY);
              this.sitCharacterSmoothly(key, seatCfg);
            }
          }
        });
        if (!this.sittingDone.has('usagi') && !this.cakeSeqStarted && !this.cakeSeqDone) {
          this.scene.eventMovers = this.scene.eventMovers.filter((m) => m.sprite !== this.scene.usagi);
          this.scene.usagi.setPosition(uCfg.x, uCfg.y).setFlipX(false).setRotation(0);
          this.scene.setCharAnimState?.(this.scene.usagi, 'usagi', 'idle_sitting', 'left', { force: true });
          this.revealUsagiFoodPile();
          this.cakeSeqDone = true;
          this.markArrived('usagi');
        }
      });
    }

    sitCharacterSmoothly(key, seatCfg) {
      const sp = this.getSprite(key);
      if (!sp) return;

      this.scene.occupiedSeats.add(seatCfg.seatId);
      if (key === 'yana') {
        this.scene.isSitting = true;
        this.scene.currentSeat = { id: seatCfg.seatId, ...seatCfg };
        this.scene.facing = seatCfg.facing;
      } else if (key === 'santa' && this.scene.santaNpc) {
        this.scene.santaNpc.sitting = true;
        this.scene.santaNpc.seatId = seatCfg.seatId;
        this.scene.santaNpc.seatDepth = seatCfg.depth;
      } else if (this.scene.npcs?.[key]) {
        this.scene.npcs[key].sitting = true;
        this.scene.npcs[key].seatId = seatCfg.seatId;
        this.scene.npcs[key].seatDepth = seatCfg.depth;
        this.scene.npcs[key].facing = seatCfg.facing;
      }

      sp.setRotation(0);
      sp.setDepth(seatCfg.depth);
      this.scene.setCharAnimState?.(sp, key, 'idle_standing', seatCfg.facing, { force: true });

      // Smoothly transition standing -> sitting_transition -> idle_sitting onto the chair cushion
      this.schedule(90, () => {
        if (!sp.active) return;
        this.scene.setCharAnimState?.(sp, key, 'sitting_transition', seatCfg.facing, { force: true });
        this.tween({
          targets: sp,
          x: seatCfg.x,
          y: seatCfg.y,
          duration: 260,
          ease: 'Sine.easeOut',
          onComplete: () => {
            sp.setDepth(seatCfg.depth);
            this.scene.setCharAnimState?.(sp, key, 'idle_sitting', seatCfg.facing);
            this.scene.spawnBubble(seatCfg.x, seatCfg.y - 54, 'fx_heart');
            this.markArrived(key);
          },
        });
      });
    }

    markArrived(key) {
      this.sittingDone.add(key);
      if (this.arrivedCalled) return;
      const needed = [...HUMAN_KEYS, 'usagi'];
      if (needed.every((k) => this.sittingDone.has(k))) {
        this.arrivedCalled = true;
        this.schedule(1100, () => {
          this.setCaption('');
          this.startDinnerAnimations();
          this.playDinnerConversation();
        });
      }
    }

    revealDiningAtmosphere() {
      const { DINING_EVENT_LAYOUT, TILE } = window.XmasApp;
      if (this.tableExtraOverlay) return;
      this.tableExtraOverlay = this.scene.add.image(
        DINING_EVENT_LAYOUT.tableCenterX,
        DINING_EVENT_LAYOUT.tableCenterY + 6,
        'prop_feast_table_extra'
      )
        .setDisplaySize(196, 80)
        .setDepth(17.95 * TILE + 2)
        .setAlpha(0);
      this.props.push(this.tableExtraOverlay);
      this.tween({ targets: this.tableExtraOverlay, alpha: 1, duration: 900, ease: 'Sine.easeOut' });

      for (let i = 0; i < 16; i++) {
        const fx = this.scene.add.image(
          21.8 * TILE + Math.random() * 12 * TILE,
          12.4 * TILE + Math.random() * 8 * TILE,
          i % 3 === 0 ? 'fx_sparkle' : 'fx_snow'
        )
          .setDepth(4400)
          .setScale(i % 3 === 0 ? 0.55 + Math.random() * 0.35 : 0.5 + Math.random() * 0.45)
          .setAlpha(0);
        this.props.push(fx);
        this.dinnerSnow.push({
          sprite: fx,
          baseX: fx.x,
          speed: 10 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
        });
        this.tween({ targets: fx, alpha: 0.42 + Math.random() * 0.25, duration: 1000 });
      }
    }

    // Choreographed Usagi cake fetch -> carry-in -> gradual set-down -> proud presentation gesture
    presentUsagiCakeSequence() {
      const { DINING_EVENT_LAYOUT, christmasAudio } = window.XmasApp;
      if (this.cakeSeqStarted || this.cakeSeqDone || this.state !== 'PLAYING') return;
      const usagi = this.scene.usagi;
      if (!usagi || !usagi.active) {
        this.revealUsagiFoodPile();
        this.cakeSeqDone = true;
        this.markArrived('usagi');
        return;
      }

      this.cakeSeqStarted = true;
      this.usagiCarryingCake = false;
      const uCfg = DINING_EVENT_LAYOUT.usagi;
      const fp = DINING_EVENT_LAYOUT.foodPile;
      const fetchX = uCfg.x + 38;
      const fetchY = uCfg.y;
      const carryOffX = -12;
      const carryOffY = -22;
      this.cakeCarryOffset = { x: carryOffX, y: carryOffY };

      // Ensure no duplicate cake exists before presentation begins
      if (this.usagiFoodPile && this.usagiFoodPile.active) {
        this.usagiFoodPile.destroy();
      }
      this.usagiFoodPile = null;

      // Step 1: Tiny pause, turn right, and hop east to fetch the Christmas cake platter
      this.scene.setCharAnimState?.(usagi, 'usagi', 'idle_standing', 'right', { force: true });
      this.schedule(140, () => {
        if (!usagi.active) return;
        usagi.setFlipX(true).setRotation(0);
        if (this.scene.anims.exists('usagi_hop')) usagi.play('usagi_hop', true);

        this.tween({
          targets: usagi,
          x: fetchX,
          y: fetchY,
          duration: 420,
          ease: 'Sine.easeInOut',
          onUpdate: () => {
            usagi.setDepth(usagi.y);
          },
          onComplete: () => {
            if (this.state !== 'PLAYING' || !usagi.active) return;
            // Step 2: Smoothly lift the cake platter up into Usagi's paws
            usagi.setFlipX(false).setRotation(0);
            this.scene.setCharAnimState?.(usagi, 'usagi', 'idle_standing', 'left', { force: true });

            const pile = this.scene.add.image(fetchX + 6, fetchY - 2, 'prop_usagi_food_pile')
              .setOrigin(0.5, 0.85)
              .setDepth(fetchY + 6)
              .setScale(0.68)
              .setAlpha(0);
            this.usagiFoodPile = pile;
            this.props.push(pile);

            christmasAudio.playUsagiSound?.();
            this.scene.spawnBubble(usagi.x, usagi.y - 42, 'fx_excl');

            this.tween({
              targets: pile,
              x: fetchX + carryOffX,
              y: fetchY + carryOffY,
              scale: 0.88,
              alpha: 1,
              duration: 280,
              ease: 'Sine.easeOut',
              onComplete: () => {
                if (this.state !== 'PLAYING' || !usagi.active || !pile.active) return;
                // Step 3: Carry cake smoothly toward everyone (per-frame sync inside update())
                this.usagiCarryingCake = true;
                if (this.scene.anims.exists('usagi_hop')) usagi.play('usagi_hop', true);
                usagi.setFlipX(false);

                this.tween({
                  targets: usagi,
                  x: uCfg.x,
                  y: uCfg.y,
                  duration: 660,
                  ease: 'Sine.easeInOut',
                  onUpdate: () => {
                    usagi.setDepth(usagi.y);
                  },
                  onComplete: () => {
                    if (this.state !== 'PLAYING' || !usagi.active || !pile.active) return;
                    // Step 4: Gently lower and place the cake onto the floor spot (no snap!)
                    this.usagiCarryingCake = false;
                    usagi.setRotation(0);
                    this.scene.setCharAnimState?.(usagi, 'usagi', 'idle_standing', 'left', { force: true });
                    pile.setDepth(fp.y + 4);

                    this.tween({
                      targets: usagi,
                      y: uCfg.y + 3,
                      rotation: -0.075,
                      duration: 290,
                      yoyo: true,
                      ease: 'Sine.easeInOut',
                    });

                    this.tween({
                      targets: pile,
                      x: fp.x,
                      y: fp.y,
                      scaleX: 1.0,
                      scaleY: 1.0,
                      alpha: 1,
                      duration: 580,
                      ease: 'Quad.easeInOut',
                      onComplete: () => {
                        if (this.state !== 'PLAYING' || !pile.active) return;
                        pile.setDepth(fp.y - 2);
                        // Subtle soft cushion settle after touching the floor
                        this.tween({
                          targets: pile,
                          scaleX: 1.04,
                          scaleY: 0.96,
                          duration: 95,
                          yoyo: true,
                          ease: 'Sine.easeInOut',
                          onComplete: () => {
                            if (this.state !== 'PLAYING' || !usagi.active) return;
                            pile.setScale(1.0, 1.0);
                            // Step 5: Cute proud presentation gesture (strictly after placement completes!)
                            this.scene.setCharAnimState?.(usagi, 'usagi', 'idle_sitting', 'left', { force: true });
                            usagi.setFlipX(false).setRotation(0).setPosition(uCfg.x, uCfg.y).setDepth(uCfg.y);
                            christmasAudio.playSparkle();
                            this.scene.spawnBubble(fp.x, fp.y - 36, 'fx_sparkle');
                            this.scene.spawnBubble(fp.x - 20, fp.y - 28, 'fx_sparkle');
                            this.scene.spawnBubble(fp.x + 18, fp.y - 30, 'fx_sparkle');
                            this.scene.spawnFloatingHeart?.(usagi.x, usagi.y - 46, {
                              scale: 1.0,
                              driftY: 34,
                              duration: 1500,
                            });

                            this.tween({
                              targets: usagi,
                              y: uCfg.y - 7,
                              duration: 150,
                              yoyo: true,
                              ease: 'Sine.easeOut',
                              onComplete: () => {
                                if (!usagi.active) return;
                                usagi.y = uCfg.y;
                                this.tween({
                                  targets: usagi,
                                  rotation: 0.08,
                                  duration: 110,
                                  yoyo: true,
                                  repeat: 1,
                                  ease: 'Sine.easeInOut',
                                  onComplete: () => {
                                    if (usagi.active) usagi.setRotation(0);
                                    this.cakeSeqDone = true;
                                    this.markArrived('usagi');
                                  },
                                });
                              },
                            });
                          },
                        });
                      },
                    });
                  },
                });
              },
            });
          },
        });
      });
    }

    revealUsagiFoodPile() {
      const { DINING_EVENT_LAYOUT, christmasAudio } = window.XmasApp;
      if (this.usagiFoodPile) return;
      const fp = DINING_EVENT_LAYOUT.foodPile;
      this.usagiFoodPile = this.scene.add.image(fp.x, fp.y, 'prop_usagi_food_pile')
        .setOrigin(0.5, 0.85)
        .setDepth(fp.y - 2)
        .setScale(1.0)
        .setAlpha(0);
      this.props.push(this.usagiFoodPile);
      this.tween({
        targets: this.usagiFoodPile,
        alpha: 1,
        duration: 420,
        ease: 'Sine.easeOut',
      });
      christmasAudio.playSparkle();
      for (let i = 0; i < 4; i++) {
        this.scene.spawnBubble(
          fp.x + (Math.random() - 0.5) * 56,
          fp.y - 22 - Math.random() * 24,
          'fx_sparkle'
        );
      }
    }

    spawnExtraSnackPlate() {
      const { DINING_EVENT_LAYOUT, christmasAudio } = window.XmasApp;
      if (this.extraPlates.length >= 3) return;
      const fp = DINING_EVENT_LAYOUT.foodPile;
      const offsets = [
        { dx: -26, dy: 16 },
        { dx: 18, dy: 19 },
        { dx: -4, dy: -26 },
      ];
      const off = offsets[this.extraPlates.length];
      const plate = this.scene.add.image(fp.x + off.dx, fp.y + off.dy, 'prop_food_snack_plate')
        .setDepth(fp.y + off.dy)
        .setScale(0.15)
        .setAlpha(0);
      this.extraPlates.push(plate);
      this.props.push(plate);
      this.tween({
        targets: plate,
        scale: 1.0,
        alpha: 1,
        duration: 380,
        ease: 'Back.easeOut',
      });
      this.scene.spawnBubble(plate.x, plate.y - 14, 'fx_sparkle');
      christmasAudio.playSparkle();
    }

    animateEatingBite(charKey) {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      if (this.stoppingEating || this.state !== 'PLAYING') return;
      const sp = this.getSprite(charKey);
      if (!sp || !sp.visible) return;
      const seatCfg = DINING_EVENT_LAYOUT.seats[charKey];
      if (!seatCfg) return;
      const isNorth = seatCfg.facing === 'down';
      const sideOffset = charKey === 'santa' ? -8 : 8;
      const startX = seatCfg.x + sideOffset;
      const startY = seatCfg.y - (isNorth ? 16 : 22);

      const bite = this.scene.add.image(startX, startY, 'prop_food_hand')
        .setDepth(4530)
        .setScale(0.75)
        .setAlpha(0);
      this.props.push(bite);

      this.tween({
        targets: bite,
        alpha: 1,
        y: startY - 14,
        x: seatCfg.x + sideOffset * 0.4,
        duration: 280,
        ease: 'Sine.easeOut',
        onComplete: () => {
          this.tween({
            targets: bite,
            alpha: 0,
            scale: 0.4,
            duration: 180,
            delay: 140,
            onComplete: () => {
              this.props = this.props.filter((p) => p !== bite);
              bite.destroy();
            },
          });
        },
      });

      this.tween({
        targets: sp,
        rotation: 0.025,
        duration: 180,
        delay: 260,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeInOut',
      });
    }

    animateRaiseMug(charKey, holdMs = 1100) {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const sp = this.getSprite(charKey);
      const seatCfg = DINING_EVENT_LAYOUT.seats[charKey];
      if (!sp || !seatCfg) return;
      const isNorth = seatCfg.facing === 'down';
      const mug = this.scene.add.image(seatCfg.x + 9, seatCfg.y - (isNorth ? 18 : 24), 'prop_drink_mug')
        .setDepth(4540)
        .setScale(0.82)
        .setAlpha(0);
      this.props.push(mug);

      this.tween({
        targets: mug,
        alpha: 1,
        y: seatCfg.y - (isNorth ? 34 : 38),
        scale: 0.96,
        duration: 360,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tween({
            targets: mug,
            alpha: 0,
            y: seatCfg.y - (isNorth ? 20 : 24),
            duration: 380,
            delay: holdMs,
            onComplete: () => {
              this.props = this.props.filter((p) => p !== mug);
              mug.destroy();
            },
          });
        },
      });
      this.tween({
        targets: sp,
        rotation: -0.024,
        duration: 280,
        yoyo: true,
        ease: 'Sine.easeOut',
      });
    }

    animateUsagiChomp(extraExcited = false) {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      if (this.state !== 'PLAYING') return;
      const u = this.scene.usagi;
      const uCfg = DINING_EVENT_LAYOUT.usagi;
      if (!u) return;
      u.setFlipX(false);
      if (u.anims?.currentAnim?.key !== 'usagi_idle_sitting') {
        u.play('usagi_idle_sitting', true);
      }

      this.tween({
        targets: u,
        x: uCfg.x - (extraExcited ? 10 : 6),
        y: uCfg.y - (extraExcited ? 8 : 4),
        duration: extraExcited ? 150 : 140,
        yoyo: true,
        repeat: extraExcited ? 2 : 1,
        ease: 'Sine.easeInOut',
      });

      const crumb = this.scene.add.image(
        uCfg.x - 16 + (Math.random() - 0.5) * 14,
        uCfg.y - 18,
        'fx_crumb'
      )
        .setDepth(4545)
        .setScale(0.95);
      this.props.push(crumb);
      this.tween({
        targets: crumb,
        x: crumb.x - 8 + Math.random() * 14,
        y: crumb.y - 14,
        alpha: 0,
        duration: 520,
        ease: 'Sine.easeOut',
        onComplete: () => {
          this.props = this.props.filter((p) => p !== crumb);
          crumb.destroy();
        },
      });
    }

    animateShareFood(fromKey, toKey) {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const a = DINING_EVENT_LAYOUT.seats[fromKey];
      const b = DINING_EVENT_LAYOUT.seats[toKey];
      if (!a || !b) return;
      const item = this.scene.add.image(a.x, a.y - 14, 'prop_food_hand')
        .setDepth(4550)
        .setScale(0.95);
      this.props.push(item);
      this.tween({
        targets: item,
        x: b.x,
        y: b.y - 14,
        duration: 850,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.scene.spawnBubble(b.x, b.y - 54, 'fx_heart');
          this.props = this.props.filter((p) => p !== item);
          item.destroy();
        },
      });
    }

    animateCoupleGaze() {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const yanaCfg = DINING_EVENT_LAYOUT.seats.yana;
      const santaCfg = DINING_EVENT_LAYOUT.seats.santa;
      if (!yanaCfg || !santaCfg) return;
      this.lookBriefly('yana', santaCfg.x, santaCfg.y);
      this.lookBriefly('santa', yanaCfg.x, yanaCfg.y);
      const midX = (yanaCfg.x + santaCfg.x) / 2;
      const midY = (yanaCfg.y + santaCfg.y) / 2 - 62;
      this.scene.spawnFloatingHeart(midX, midY, { scale: 1.15, driftY: 42, duration: 1850 });
      this.schedule(360, () => {
        this.scene.spawnFloatingHeart(yanaCfg.x + 6, yanaCfg.y - 58, { scale: 0.92, driftY: 38, duration: 1650 });
        this.scene.spawnFloatingHeart(santaCfg.x - 6, santaCfg.y - 58, { scale: 0.92, driftY: 38, duration: 1650 });
      });
    }

    lookBriefly(charKey, targetX, targetY) {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const sp = this.getSprite(charKey);
      const seatCfg = DINING_EVENT_LAYOUT.seats[charKey];
      if (!sp || !seatCfg) return;
      const dx = targetX - seatCfg.x;
      const lean = Math.max(-0.045, Math.min(0.045, dx * 0.0005));
      this.tween({
        targets: sp,
        rotation: lean,
        duration: 280,
        yoyo: true,
        hold: 750,
        ease: 'Sine.easeInOut',
      });
      if (Math.abs(dx) > 40 && Math.abs(targetY - seatCfg.y) < 30) {
        this.tween({
          targets: sp,
          x: seatCfg.x + (dx > 0 ? 1.5 : -1.5),
          duration: 260,
          yoyo: true,
          hold: 600,
        });
      }
    }

    animateLaugh(charKey) {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      const sp = this.getSprite(charKey);
      const seatCfg = DINING_EVENT_LAYOUT.seats[charKey];
      if (!sp || !seatCfg) return;
      this.scene.spawnBubble(seatCfg.x, seatCfg.y - 58, 'fx_laugh');
      this.tween({
        targets: sp,
        rotation: 0.032,
        duration: 140,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.easeInOut',
      });
    }

    // Continuous layered ambient eating, sipping, glances & occasional couple affection!
    startDinnerAnimations() {
      const { DINING_EVENT_LAYOUT } = window.XmasApp;
      this.ambientLoop = this.scene.time.addEvent({
        delay: 1900,
        loop: true,
        callback: () => {
          if (this.stoppingEating || this.state !== 'PLAYING') return;
          const k = HUMAN_KEYS[Math.floor(Math.random() * HUMAN_KEYS.length)];
          const roll = Math.random();
          if (roll < 0.56) {
            this.animateEatingBite(k);
          } else if (roll < 0.78) {
            this.animateRaiseMug(k, 850);
          } else if (roll < 0.88) {
            this.animateCoupleGaze();
          } else {
            const other = HUMAN_KEYS[Math.floor(Math.random() * HUMAN_KEYS.length)];
            const oCfg = DINING_EVENT_LAYOUT.seats[other];
            if (oCfg) this.lookBriefly(k, oCfg.x, oCfg.y);
          }
        },
      });
      this.timers.push(this.ambientLoop);

      // Usagi eats ~2.5x more frequently than everyone else!
      this.usagiLoop = this.scene.time.addEvent({
        delay: 1050,
        loop: true,
        callback: () => {
          if (this.state !== 'PLAYING') return;
          this.animateUsagiChomp(!this.stoppingEating && Math.random() < 0.38);
        },
      });
      this.timers.push(this.usagiLoop);
    }

    // ACT 3: Long, expressive, anime-accurate Christmas Eve Dinner conversation!
    playDinnerConversation() {
      const { DINING_EVENT_LAYOUT, DINNER_CONVERSATION_LINES, christmasAudio } = window.XmasApp;
      let cursor = 0;

      DINNER_CONVERSATION_LINES.forEach((line) => {
        this.schedule(cursor, () => {
          this.setDialogue(line);
          if (line.caption !== undefined) this.setCaption(line.caption);

          const sp = this.getSprite(line.key);
          if (sp && sp.visible) {
            if (line.key === 'usagi') {
              christmasAudio.playUsagiSound();
            } else {
              christmasAudio.playChime(
                line.key === 'santa' ? 523.25 : line.key === 'lucy' ? 587.33 : 659.25
              );
            }
            HUMAN_KEYS.forEach((hk) => {
              if (hk !== line.key) this.lookBriefly(hk, sp.x, sp.y);
            });
          }

          switch (line.action) {
            case 'toast':
              HUMAN_KEYS.forEach((hk, i) => {
                this.schedule(i * 75, () => this.animateRaiseMug(hk, 1400));
              });
              christmasAudio.playChristmasBells();
              break;
            case 'sip':
              this.animateRaiseMug(line.key, 1000);
              break;
            case 'eat':
              this.animateEatingBite(line.key);
              break;
            case 'couple_gaze':
              this.animateCoupleGaze();
              break;
            case 'usagi_feast':
              this.animateUsagiChomp(true);
              this.spawnExtraSnackPlate();
              break;
            case 'usagi_more_food':
              this.animateUsagiChomp(true);
              this.spawnExtraSnackPlate();
              this.scene.spawnBubble(DINING_EVENT_LAYOUT.foodPile.x, DINING_EVENT_LAYOUT.foodPile.y - 36, 'fx_sparkle');
              break;
            case 'usagi_cozy_nibble':
              this.stoppingEating = true;
              this.animateUsagiChomp(false);
              break;
            case 'look_usagi':
              this.lookBriefly(line.key, DINING_EVENT_LAYOUT.usagi.x, DINING_EVENT_LAYOUT.usagi.y);
              if (line.emote) {
                const sCfg = DINING_EVENT_LAYOUT.seats[line.key];
                if (sCfg) this.scene.spawnBubble(sCfg.x, sCfg.y - 56, line.emote);
              }
              break;
            case 'look_target': {
              const tCfg = DINING_EVENT_LAYOUT.seats[line.lookTarget];
              if (tCfg) this.lookBriefly(line.key, tCfg.x, tCfg.y);
              break;
            }
            case 'tease': {
              const tCfg = DINING_EVENT_LAYOUT.seats[line.lookTarget];
              if (tCfg) this.lookBriefly(line.key, tCfg.x, tCfg.y);
              this.animateLaugh(line.key);
              break;
            }
            case 'laugh':
              this.animateLaugh(line.key);
              line.reactors?.forEach((rk, i) => {
                this.schedule(180 + i * 110, () => this.animateLaugh(rk));
              });
              break;
            case 'group_laugh':
              HUMAN_KEYS.forEach((hk, i) => {
                this.schedule(i * 110, () => this.animateLaugh(hk));
              });
              this.animateUsagiChomp(true);
              break;
            case 'share_food':
              this.animateShareFood(line.shareFrom, line.shareTo);
              break;
            case 'warm_watch': {
              const sCfg = DINING_EVENT_LAYOUT.seats[line.key];
              if (sCfg) this.scene.spawnFloatingHeart(sCfg.x, sCfg.y - 58, { scale: 1.0, driftY: 36, duration: 1700 });
              break;
            }
            default:
              break;
          }
        });

        cursor += line.duration + (line.pauseAfter || 600);
      });

      this.schedule(cursor, () => this.playEndingSequence());
    }

    // ACT 4: Calm warm ending after everyone slows down eating (NO clapping!)
    playEndingSequence() {
      const { DINING_EVENT_LAYOUT, DINNER_ENDING_LINES, christmasAudio } = window.XmasApp;
      this.stoppingEating = true;
      this.setCaption('');

      HUMAN_KEYS.forEach((hk, idx) => {
        const sCfg = DINING_EVENT_LAYOUT.seats[hk];
        if (!sCfg) return;
        this.schedule(idx * 160, () => {
          this.scene.spawnFloatingHeart(sCfg.x, sCfg.y - 58, { scale: 1.02, driftY: 40, duration: 1900 });
        });
      });

      let cursor = 400;
      DINNER_ENDING_LINES.forEach((line) => {
        this.schedule(cursor, () => {
          this.setDialogue(line);
          christmasAudio.playChime(line.key === 'santa' ? 523.25 : 659.25);
        });
        cursor += line.duration + (line.pauseAfter || 650);
      });

      this.schedule(cursor, () => {
        this.setDialogue(null);
        this.setCaption('');
        christmasAudio.playChristmasBells(true);
        this.endingOpen = true;
        this.callbacks.onDinnerEndingOpen?.(true);
      });
    }

    finishAndReturnToGameplay() {
      const { DINING_EVENT_LAYOUT, christmasAudio } = window.XmasApp;
      if (this.state !== 'PLAYING') return;
      this.endingOpen = false;
      this.callbacks.onDinnerEndingOpen?.(false);
      this.setDialogue(null);
      this.setCaption('');

      this.clearTimersAndTweens();
      this.clearProps();

      HUMAN_KEYS.forEach((key) => {
        const seatCfg = DINING_EVENT_LAYOUT.seats[key];
        const sp = this.getSprite(key);
        this.scene.occupiedSeats.delete(seatCfg.seatId);
        if (key === 'yana') {
          this.scene.isSitting = false;
          this.scene.currentSeat = null;
          this.scene.playerState = 'IDLE';
          this.scene.yana.setRotation(0).setPosition(seatCfg.exitX, seatCfg.exitY);
          this.scene.setCharAnimState?.(this.scene.yana, 'yana', 'standing_transition', 'down', { force: true });
        } else if (key === 'santa' && this.scene.santaNpc) {
          this.scene.santaNpc.sitting = false;
          this.scene.santaNpc.seatId = null;
          this.scene.santaNpc.seatDepth = null;
          this.scene.santaNpc.state = 'IDLE';
          this.scene.santaNpc.waitTimer = 2600;
          this.scene.santa.setRotation(0).setPosition(seatCfg.exitX, seatCfg.exitY);
          this.scene.setCharAnimState?.(this.scene.santa, 'santa', 'standing_transition', 'down', { force: true });
        } else if (this.scene.npcs?.[key]) {
          const npc = this.scene.npcs[key];
          npc.sitting = false;
          npc.seatId = null;
          npc.seatDepth = null;
          npc.state = 'IDLE';
          npc.waitTimer = 1800 + Math.random() * 2000;
          sp?.setRotation(0).setPosition(seatCfg.exitX, seatCfg.exitY);
          this.scene.setCharAnimState?.(sp, key, 'standing_transition', 'down', { force: true });
        }
      });

      this.scene.usagiState = 'follow';
      this.scene.setCharAnimState?.(this.scene.usagi, 'usagi', 'standing_transition', 'down', { force: true });

      christmasAudio.setMusicWarmth(1.0);
      this.state = 'COMPLETED';
      this.scene.saveProgress?.({ dinnerUnlocked: true, dinnerCompleted: true });
      this.scene.syncDinnerIndicator?.(false);
      this.callbacks.onDinnerStateChange?.('COMPLETED');
      this.scene.returnCameraFromCinematic?.(1100);
    }

    update(dt, timeSec) {
      const { TILE } = window.XmasApp;
      if (this.state !== 'PLAYING') return;

      // Lock cake platter smoothly to Usagi's paws while carrying, with a cheerful waddle-bob
      if (this.usagiCarryingCake && this.usagiFoodPile?.active && this.scene.usagi?.active) {
        const u = this.scene.usagi;
        const bob = Math.sin(timeSec * 14) * 2.2;
        this.usagiFoodPile.x = u.x + this.cakeCarryOffset.x;
        this.usagiFoodPile.y = u.y + this.cakeCarryOffset.y + bob;
        this.usagiFoodPile.setDepth(u.y + 6);
      }

      for (const f of this.dinnerSnow) {
        if (!f.sprite?.active) continue;
        f.sprite.y += f.speed * dt;
        f.sprite.x = f.baseX + Math.sin(timeSec * 0.9 + f.phase) * 14;
        if (f.sprite.y > 20.6 * TILE) {
          f.sprite.y = 12.2 * TILE;
        }
      }
    }

    clearTimersAndTweens() {
      this.timers.forEach((t) => t?.remove(false));
      this.timers = [];
      this.ambientLoop = null;
      this.usagiLoop = null;
      this.tweens.forEach((tw) => tw?.stop());
      this.tweens = [];
    }

    clearProps() {
      this.props.forEach((p) => {
        if (p && p.active) p.destroy();
      });
      this.props = [];
      this.extraPlates = [];
      this.tableExtraOverlay = null;
      this.usagiFoodPile = null;
      this.dinnerSnow = [];
      this.usagiCarryingCake = false;
      this.cakeSeqStarted = false;
      this.cakeSeqDone = false;
    }

    destroy() {
      this.clearTimersAndTweens();
      this.clearProps();
      this.scene.cameras?.main?.resetFX?.();
    }
  }

  window.XmasApp.ChristmasDinnerController = ChristmasDinnerController;
})();
