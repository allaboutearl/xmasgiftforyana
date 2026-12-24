// Christmas Eve Family Dinner Special Event Controller
// State Machine: LOCKED -> UNLOCKED -> PLAYING -> COMPLETED
// Strictly unlocked ONLY after the Santa Klaus Special Event finishes.
// Strictly triggered ONLY when the player manually interacts with the dining table.
// Zero clapping animations anywhere!

import { DINING_EVENT_LAYOUT, TILE } from './houseData.js';
import {
  DINNER_CALL_LINES,
  DINNER_REACTION_LINES,
  DINNER_CONVERSATION_LINES,
  DINNER_ENDING_LINES,
} from './dialogueData.js';
import { christmasAudio } from '../audio/ChristmasAudio.js';

const HUMAN_KEYS = ['reze', 'yana', 'santa', 'zerotwo', 'lucy'];

export class ChristmasDinnerController {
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

  // Strictly unlocks ONLY after Santa Klaus completes — never auto-starts or moves anyone!
  unlockFromSantaEvent() {
    if (this.state !== 'LOCKED') return;
    this.state = 'UNLOCKED';
    this.scene.syncDinnerIndicator?.(true);
    christmasAudio.playChristmasBells(true);
    this.callbacks.onDinnerStateChange?.('UNLOCKED');
    this.callbacks.onDinnerUnlockBanner?.(true);
  }

  reset() {
    this.destroy();
    this.state = 'LOCKED';
    this.stoppingEating = false;
    this.sittingDone.clear();
    this.arrivedCalled = false;
    this.endingOpen = false;
    this.scene.syncDinnerIndicator?.(false);
    this.callbacks.onDinnerUnlockBanner?.(false);
    this.callbacks.onDinnerEndingOpen?.(false);
    this.callbacks.onDinnerCaption?.('');
    this.callbacks.onDinnerDialogue?.(null);
    this.callbacks.onDinnerStateChange?.('LOCKED');
  }

  schedule(ms, fn) {
    const t = this.scene.time.delayedCall(ms, fn);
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

  // Safely release any chair/sofa/bed occupied by a character before walking to dinner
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

  // Computes a responsive zoom multiplier so the entire 6-chair table + Usagi + food pile fit cleanly on mobile & desktop
  getDinnerCameraZoom() {
    const cam = this.scene.cameras.main;
    const base = this.scene.getBaseZoom?.() || 1.12;
    const worldSpanW = 365; // Covers chair_1 left through Usagi on the east rug!
    const worldSpanH = 265; // Covers north seated heads through south seated legs
    const fitW = (cam.width * 0.88) / worldSpanW;
    const fitH = (cam.height * 0.68) / worldSpanH; // Leaves comfortable room for portrait dialogue at bottom
    const desired = Math.min(fitW, fitH);
    return Math.max(0.75, Math.min(1.42, desired / base));
  }

  // Triggered strictly when the player manually interacts with the dining table after unlock!
  start() {
    if (!this.canTrigger()) return false;
    this.state = 'PLAYING';
    this.stoppingEating = false;
    this.sittingDone.clear();
    this.arrivedCalled = false;
    this.endingOpen = false;

    this.scene.syncDinnerIndicator?.(false);
    this.scene.dialogueOpen = false;
    this.scene.clearEventMovers?.();
    this.scene.stopCelebrationReaction?.();
    this.scene.zoomLockedByEvent = true;

    this.callbacks.onDinnerUnlockBanner?.(false);
    this.callbacks.onDinnerStateChange?.('PLAYING');

    // Keep everyone exactly where they currently are (DO NOT pre-move them before Yana calls!)
    // Just pause autonomous AI timers cleanly so nobody wanders mid-call.
    ['reze', 'zerotwo', 'lucy'].forEach((k) => {
      const npc = this.scene.npcs?.[k];
      if (npc) {
        npc.savedState = npc.state;
        npc.path = [];
        npc.state = 'EVENT';
      }
    });
    if (this.scene.santaNpc) {
      this.scene.santaNpc.path = [];
      this.scene.santaNpc.state = 'EVENT';
    }
    this.scene.usagiState = 'event';

    // Keep Yuno warmly in the living room out of the dining frame so the 6th chair stays strictly empty
    const yuno = this.scene.npcs?.yuno;
    if (yuno) {
      yuno.path = [];
      yuno.state = 'EVENT';
      if (yuno.sprite.x > 19.5 * TILE) {
        if (yuno.sitting && yuno.seatId) {
          this.scene.occupiedSeats.delete(yuno.seatId);
          yuno.sitting = false;
          yuno.seatId = null;
          yuno.seatDepth = null;
        }
        this.scene.moveActorAlongPath(yuno.sprite, 'yuno', 10.0 * TILE, 17.5 * TILE, 90, {
          endFacing: 'up',
        });
      }
    }

    // Gently frame Yana first while she calls everyone to dinner
    christmasAudio.setMusicWarmth(1.12);
    christmasAudio.playChime(659.25);
    this.scene.focusCameraCinematic?.(this.scene.yana.x, this.scene.yana.y - 16, 1.18, 850);

    // Ensure Yana stands up if sitting & faces warmly out toward the house when calling
    this.releaseCharacterPose('yana');
    this.scene.playCharIdleAnim(this.scene.yana, 'yana', 'down');
    this.scene.spawnBubble(this.scene.yana.x, this.scene.yana.y - 68, 'fx_heart');

    this.playCallSequence();
    return true;
  }

  // ACT 1: Yana calls everyone to dinner -> each character reacts from where they stand!
  playCallSequence() {
    const callLine = DINNER_CALL_LINES[0];
    this.setDialogue(callLine);
    this.setCaption('');

    // Tiny joyful sparkle pulse above Yana
    this.schedule(450, () => {
      this.scene.spawnBubble(this.scene.yana.x + 14, this.scene.yana.y - 64, 'fx_sparkle');
    });

    let cursor = callLine.duration + callLine.pauseAfter;

    // Show each character reacting briefly from their current spot BEFORE walking over!
    DINNER_REACTION_LINES.forEach((line, idx) => {
      this.schedule(cursor, () => {
        const sp = this.getSprite(line.key);
        if (sp && sp.visible) {
          // Gently pan toward speakers who are in the scene without snapping wildly
          if (idx === 0 || idx === 3 || idx === 4) {
            this.scene.focusCameraCinematic?.(
              (sp.x * 0.55) + (this.scene.yana.x * 0.45),
              (sp.y * 0.55) + (this.scene.yana.y * 0.45) - 18,
              1.06,
              650
            );
          }
          if (line.key === 'usagi') {
            christmasAudio.playUsagiSound();
            sp.play('usagi_cheer', true);
            this.tween({
              targets: sp,
              y: sp.y - 10,
              duration: 180,
              yoyo: true,
              repeat: 1,
              ease: 'Sine.easeOut',
            });
          } else if (line.key === 'santa') {
            christmasAudio.playChristmasBells(true);
            if (!this.scene.santaNpc?.sitting) {
              sp.play('santa_wave_pose', true);
            }
          } else {
            christmasAudio.playChime(523.25 + idx * 45);
          }
          this.scene.spawnBubble(sp.x, sp.y - (line.key === 'usagi' ? 42 : 68), line.emote || 'fx_sparkle');
        }
        this.setDialogue(line);
      });
      cursor += line.duration + line.pauseAfter;
    });

    // ACT 2 begins strictly AFTER Yana has called and everyone has reacted!
    this.schedule(cursor, () => {
      this.setDialogue(null);
      this.setCaption('Everyone heads cheerfully toward the glowing dining table...');
      this.beginWalkingArrival();
    });
  }

  // ACT 2: Natural BFS pathfinding walks with full walk animations — zero teleporting!
  beginWalkingArrival() {
    const camZoom = this.getDinnerCameraZoom();
    this.scene.focusCameraCinematic?.(
      DINING_EVENT_LAYOUT.focusX,
      DINING_EVENT_LAYOUT.focusY,
      camZoom,
      1400
    );

    // Reveal subtle festive table garnish & falling sparkle ambiance in dining room
    this.revealDiningAtmosphere();

    const arrivals = [
      { key: 'reze',    speed: 98 },
      { key: 'yana',    speed: 102 },
      { key: 'santa',   speed: 94 },
      { key: 'zerotwo', speed: 100 },
      { key: 'lucy',    speed: 96 },
    ];

    arrivals.forEach(({ key, speed }, idx) => {
      this.releaseCharacterPose(key);
      const seatCfg = DINING_EVENT_LAYOUT.seats[key];
      const sp = this.getSprite(key);
      if (!sp) {
        this.markArrived(key);
        return;
      }

      // Stagger starts gently by 120ms so everyone feels natural & organic
      this.schedule(idx * 120, () => {
        this.scene.moveActorAlongPath(sp, key, seatCfg.approachX, seatCfg.approachY, speed, {
          endFacing: seatCfg.facing,
          playSteps: key === 'yana',
          onComplete: () => this.sitCharacterSmoothly(key, seatCfg),
        });
      });
    });

    // Usagi excitedly hops FIRST toward her floor spot right beside her food mountain!
    const uCfg = DINING_EVENT_LAYOUT.usagi;
    this.releaseCharacterPose('usagi');
    this.scene.moveActorAlongPath(this.scene.usagi, 'usagi', uCfg.approachX, uCfg.approachY, 126, {
      endFacing: 'left',
      endAnim: 'usagi_idle',
      onComplete: () => {
        this.scene.usagi.setFlipX(false); // facing left toward food pile!
        this.scene.usagi.play('usagi_cheer', true);
        this.revealUsagiFoodPile();
        this.markArrived('usagi');
      },
    });

    // Safety fallback in case any actor gets unusually delayed across rooms
    this.schedule(14000, () => {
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
      if (!this.sittingDone.has('usagi')) {
        this.scene.eventMovers = this.scene.eventMovers.filter((m) => m.sprite !== this.scene.usagi);
        this.scene.usagi.setPosition(uCfg.x, uCfg.y).setFlipX(false);
        this.revealUsagiFoodPile();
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
    this.tween({
      targets: sp,
      x: seatCfg.x,
      y: seatCfg.y,
      duration: 280,
      ease: 'Sine.easeOut',
      onStart: () => this.scene.playCharSitAnim(sp, key, seatCfg.facing),
      onComplete: () => {
        sp.setDepth(seatCfg.depth);
        this.scene.playCharSitAnim(sp, key, seatCfg.facing);
        this.scene.spawnBubble(seatCfg.x, seatCfg.y - 54, 'fx_heart');
        this.markArrived(key);
      },
    });
  }

  markArrived(key) {
    this.sittingDone.add(key);
    if (this.arrivedCalled) return;
    const needed = [...HUMAN_KEYS, 'usagi'];
    if (needed.every((k) => this.sittingDone.has(k))) {
      this.arrivedCalled = true;
      // Short peaceful breath after everyone sits down before the opening toast!
      this.schedule(1100, () => {
        this.setCaption('');
        this.startDinnerAnimations();
        this.playDinnerConversation();
      });
    }
  }

  revealDiningAtmosphere() {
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

    // Subtle magical falling snow/sparkle flecks drifting near the dining room atmosphere
    for (let i = 0; i < 14; i++) {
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

  revealUsagiFoodPile() {
    if (this.usagiFoodPile) return;
    const fp = DINING_EVENT_LAYOUT.foodPile;
    this.usagiFoodPile = this.scene.add.image(fp.x, fp.y, 'prop_usagi_food_pile')
      .setOrigin(0.5, 0.85)
      .setDepth(fp.y - 2)
      .setScale(0.2)
      .setAlpha(0);
    this.props.push(this.usagiFoodPile);
    this.tween({
      targets: this.usagiFoodPile,
      scale: 1.0,
      alpha: 1,
      duration: 520,
      ease: 'Back.easeOut',
    });
    christmasAudio.playSparkle();
    for (let i = 0; i < 5; i++) {
      this.scene.spawnBubble(
        fp.x + (Math.random() - 0.5) * 64,
        fp.y - 22 - Math.random() * 26,
        'fx_sparkle'
      );
    }
  }

  spawnExtraSnackPlate() {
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

  // Softly animate a tiny food morsel rising to mouth + gentle chewing bounce (NO clapping!)
  animateEatingBite(charKey) {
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
      x: seatCfg.x + (sideOffset * 0.4),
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

    // Subtle natural chewing / nodding motion anchored cleanly at seatY!
    this.tween({
      targets: sp,
      y: seatCfg.y - 1.6,
      duration: 190,
      delay: 260,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
    });
  }

  // Raise a cozy steaming cocoa mug for toasts & sipping moments
  animateRaiseMug(charKey, holdMs = 1100) {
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
      y: seatCfg.y - 2.4,
      duration: 320,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  // Usagi's extra-frequent comical munching & crumb pops!
  animateUsagiChomp(extraExcited = false) {
    if (this.state !== 'PLAYING') return;
    const u = this.scene.usagi;
    const uCfg = DINING_EVENT_LAYOUT.usagi;
    if (!u) return;
    u.setFlipX(false); // facing left toward giant food mountain
    u.play(extraExcited ? 'usagi_cheer' : 'usagi_idle', true);

    this.tween({
      targets: u,
      x: uCfg.x - (extraExcited ? 10 : 6),
      y: uCfg.y - (extraExcited ? 8 : 4),
      duration: extraExcited ? 150 : 140,
      yoyo: true,
      repeat: extraExcited ? 2 : 1,
      ease: 'Sine.easeInOut',
    });

    // Little joyful food crumbs near Usagi's mouth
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

  // Small sparkling food-sharing arc gliding smoothly across the table between friends!
  animateShareFood(fromKey, toKey) {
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

  // Gentle seated head-turn toward a speaking friend or Usagi
  lookBriefly(charKey, targetX, targetY) {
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
      // Tiny horizontal glance nod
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
    const sp = this.getSprite(charKey);
    const seatCfg = DINING_EVENT_LAYOUT.seats[charKey];
    if (!sp || !seatCfg) return;
    this.scene.spawnBubble(seatCfg.x, seatCfg.y - 58, 'fx_laugh');
    this.tween({
      targets: sp,
      y: seatCfg.y - 2.6,
      duration: 150,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
    });
  }

  // Continuous ambient layered eating/chewing/looking animations running throughout the long dinner!
  startDinnerAnimations() {
    this.ambientLoop = this.scene.time.addEvent({
      delay: 1950,
      loop: true,
      callback: () => {
        if (this.stoppingEating || this.state !== 'PLAYING') return;
        // Pick 1–2 human diners randomly to take a bite, nod, or glance across the table
        const k = HUMAN_KEYS[Math.floor(Math.random() * HUMAN_KEYS.length)];
        const roll = Math.random();
        if (roll < 0.62) {
          this.animateEatingBite(k);
        } else if (roll < 0.85) {
          this.animateRaiseMug(k, 800);
        } else {
          const other = HUMAN_KEYS[Math.floor(Math.random() * HUMAN_KEYS.length)];
          const oCfg = DINING_EVENT_LAYOUT.seats[other];
          if (oCfg) this.lookBriefly(k, oCfg.x, oCfg.y);
        }
      },
    });
    this.timers.push(this.ambientLoop);

    // Usagi eats ~2.5x MORE frequently than everyone else!
    this.usagiLoop = this.scene.time.addEvent({
      delay: 1050,
      loop: true,
      callback: () => {
        if (this.state !== 'PLAYING') return;
        this.animateUsagiChomp(!this.stoppingEating && Math.random() < 0.35);
      },
    });
    this.timers.push(this.usagiLoop);
  }

  // ACT 3: Long, readable, expressive anime-style Christmas Eve Dinner conversation!
  playDinnerConversation() {
    let cursor = 0;

    DINNER_CONVERSATION_LINES.forEach((line) => {
      this.schedule(cursor, () => {
        this.setDialogue(line);
        if (line.caption !== undefined) this.setCaption(line.caption);

        // Speaker reaction & natural table interaction
        const sp = this.getSprite(line.key);
        if (sp && sp.visible) {
          if (line.key === 'usagi') {
            christmasAudio.playUsagiSound();
          } else {
            christmasAudio.playChime(line.key === 'santa' ? 523.25 : line.key === 'lucy' ? 587.33 : 659.25);
          }

          // Everyone naturally glances gently toward whoever is speaking
          HUMAN_KEYS.forEach((hk) => {
            if (hk !== line.key) this.lookBriefly(hk, sp.x, sp.y);
          });
        }

        // Trigger bespoke scene action for each beat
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

    // ACT 4: Calm warm ending after everyone finishes eating
    this.schedule(cursor, () => this.playEndingSequence());
  }

  // ACT 4: Gradual slowdown, heartwarming group moment & final message overlay
  playEndingSequence() {
    this.stoppingEating = true;
    this.setCaption('');

    // Gently nudge everyone to face toward the candlelight with warm hearts (NO clapping!)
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

  // Called when player clicks "Back to the House" on the ending message overlay
  finishAndReturnToGameplay() {
    if (this.state !== 'PLAYING') return;
    this.endingOpen = false;
    this.callbacks.onDinnerEndingOpen?.(false);
    this.setDialogue(null);
    this.setCaption('');

    // Clean up temporary dinner props & snow flecks
    this.clearTimersAndTweens();
    this.clearProps();

    // Smoothly stand up all characters at their guaranteed-open chair exit points (zero stuck/overlap!)
    HUMAN_KEYS.forEach((key) => {
      const seatCfg = DINING_EVENT_LAYOUT.seats[key];
      const sp = this.getSprite(key);
      this.scene.occupiedSeats.delete(seatCfg.seatId);
      if (key === 'yana') {
        this.scene.isSitting = false;
        this.scene.currentSeat = null;
        this.scene.playerState = 'IDLE';
        this.scene.yana.setRotation(0).setPosition(seatCfg.exitX, seatCfg.exitY);
        this.scene.playCharIdleAnim(this.scene.yana, 'yana', 'down');
      } else if (key === 'santa' && this.scene.santaNpc) {
        this.scene.santaNpc.sitting = false;
        this.scene.santaNpc.seatId = null;
        this.scene.santaNpc.seatDepth = null;
        this.scene.santaNpc.state = 'IDLE';
        this.scene.santaNpc.waitTimer = 2600;
        this.scene.santa.setRotation(0).setPosition(seatCfg.exitX, seatCfg.exitY);
        this.scene.playCharIdleAnim(this.scene.santa, 'santa', 'down');
      } else if (this.scene.npcs?.[key]) {
        const npc = this.scene.npcs[key];
        npc.sitting = false;
        npc.seatId = null;
        npc.seatDepth = null;
        npc.state = 'IDLE';
        npc.waitTimer = 1800 + Math.random() * 2000;
        sp?.setRotation(0).setPosition(seatCfg.exitX, seatCfg.exitY);
        this.scene.playCharIdleAnim(sp, key, 'down');
      }
    });

    // Release Yuno back into her living autonomous routine
    const yuno = this.scene.npcs?.yuno;
    if (yuno) {
      yuno.state = 'IDLE';
      yuno.waitTimer = 2000;
    }

    // Usagi happily returns to following Yana!
    this.scene.usagiState = 'follow';
    this.scene.usagi.setRotation(0).play('usagi_idle', true);

    christmasAudio.setMusicWarmth(1.0);
    this.state = 'COMPLETED';
    this.scene.syncDinnerIndicator?.(false);
    this.callbacks.onDinnerStateChange?.('COMPLETED');
    this.scene.returnCameraFromCinematic?.(1100);
  }

  // Gentle drift update for the dining room sparkle/snow overlay during the event
  update(dt, timeSec) {
    if (this.state !== 'PLAYING') return;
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
  }

  destroy() {
    this.clearTimersAndTweens();
    this.clearProps();
  }
}
