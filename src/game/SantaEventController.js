// Strictly player-triggered 6-scene Santa Klaus Christmas Surprise Event.
// State Machine: AVAILABLE -> CONFIRMATION -> PLAYING -> COMPLETED
// NEVER triggers randomly or automatically!

import { TILE } from './houseData.js';
import { PORTRAITS } from './dialogueData.js';
import { christmasAudio } from '../audio/ChristmasAudio.js';

export class SantaEventController {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks || {};
    this.state = 'AVAILABLE'; // 'AVAILABLE' | 'CONFIRMATION' | 'PLAYING' | 'COMPLETED'
    this.giftOpened = false;
    this.contentsRevealed = false;
    this.timers = [];
    this.tweens = [];
    this.stage = 0;
    this.scene3Arrived = { santa: false, yana: false };
    this.scene4Started = false;
  }

  reset() {
    this.destroy();
    this.scene.clearEventMovers?.();
    this.scene.stopCelebrationReaction?.();
    this.scene.clearCelebrationEffects?.();
    this.scene.resetCameraZoomImmediate?.();
    this.state = 'AVAILABLE';
    this.giftOpened = false;
    this.contentsRevealed = false;
    this.stage = 0;
    this.scene3Arrived = { santa: false, yana: false };
    this.scene4Started = false;
    this.scene.syncGiftBoxState?.();
  }

  canPrompt() {
    return this.state === 'AVAILABLE' && !this.giftOpened && !this.contentsRevealed;
  }

  isPlaying() {
    return this.state === 'PLAYING';
  }

  isCompleted() {
    return this.state === 'COMPLETED';
  }

  isGiftOpen() {
    return this.giftOpened || this.state === 'COMPLETED';
  }

  areContentsRevealed() {
    return this.contentsRevealed || this.state === 'COMPLETED';
  }

  openGiftBox() {
    if (this.giftOpened) return;
    this.giftOpened = true;
    this.scene.syncGiftBoxState?.();
  }

  revealGiftContents() {
    this.giftOpened = true;
    this.contentsRevealed = true;
    this.scene.syncGiftBoxState?.();
  }

  requestConfirmation() {
    if (!this.canPrompt()) return;
    this.state = 'CONFIRMATION';
    this.scene.syncGiftBoxState?.();
    this.callbacks.onSantaConfirmOpen?.();
  }

  cancelConfirmation() {
    if (this.state === 'CONFIRMATION') {
      this.state = 'AVAILABLE';
      this.scene.syncGiftBoxState?.();
    }
    this.callbacks.onSantaConfirmClose?.();
  }

  start() {
    // Prevent accidental double activation, mid-event re-entry, or replay after completion
    if (this.state !== 'CONFIRMATION' || this.giftOpened) return;
    this.state = 'PLAYING';
    this.stage = 1;
    this.giftOpened = false;
    this.contentsRevealed = false;
    this.scene3Arrived = { santa: false, yana: false };
    this.scene4Started = false;
    this.scene.syncGiftBoxState?.();
    this.callbacks.onSantaConfirmClose?.();
    this.callbacks.onSantaEventState?.('PLAYING');

    this.scene.setJoystickInput(0, 0);
    this.scene.isSitting = false;
    this.scene.isSleeping = false;
    this.scene.dialogueOpen = false;
    this.scene.callbacks.onDialogueClose?.();
    this.scene.interactRing.setVisible(false);

    // Ensure everyone pauses autonomous wandering during the movie scene
    Object.values(this.scene.npcs).forEach((n) => {
      n.path = [];
      n.target = null;
      n.sitting = false;
      n.state = 'CINEMATIC';
    });
    if (this.scene.santaNpc) {
      this.scene.santaNpc.state = 'CINEMATIC';
      this.scene.santaNpc.path = [];
      this.scene.santaNpc.target = null;
    }

    this.playScene1Atmosphere();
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
    this.callbacks.onSantaCaption?.(text);
  }

  playScene1Atmosphere() {
    this.stage = 1;
    const cam = this.scene.cameras.main;
    const { yana, usagi, npcs } = this.scene;

    cam.stopFollow();
    christmasAudio.playChristmasBells();
    this.schedule(900, () => christmasAudio.playSparkle());
    this.setCaption('The fairy lights shimmer softly as gentle sleigh bells drift through the snow...');

    // Smooth camera focus toward the glowing Christmas tree & open red-sofa living room rug
    this.tween({
      targets: cam,
      scrollX: 8.6 * TILE - cam.width / 2,
      scrollY: 17.0 * TILE - cam.height / 2,
      duration: 2100,
      ease: 'Sine.easeInOut',
    });

    // Collision-aware movement: everyone walks AROUND sofa, chairs, and obstacles!
    this.scene.moveActorAlongPath(yana, 'yana', 8.0 * TILE, 17.9 * TILE, 92, {
      endFacing: 'down',
    });

    this.scene.moveActorAlongPath(usagi, 'usagi', 6.5 * TILE, 18.45 * TILE, 98, {
      endAnim: 'usagi_idle',
    });

    const spots = [
      { n: npcs.yuno, x: 6.45 * TILE, y: 17.5 * TILE, f: 'right' },
      { n: npcs.reze, x: 10.65 * TILE, y: 17.35 * TILE, f: 'left' },
      { n: npcs.zerotwo, x: 10.75 * TILE, y: 18.6 * TILE, f: 'left' },
      ...(npcs.lucy ? [{ n: npcs.lucy, x: 11.75 * TILE, y: 17.85 * TILE, f: 'left' }] : []),
    ];
    spots.forEach(({ n, x, y, f }) => {
      this.scene.moveActorAlongPath(n.sprite, n.key, x, y, 80, { endFacing: f });
    });

    this.schedule(3200, () => this.playScene2Arrival());
  }

  playScene2Arrival() {
    this.stage = 2;
    const cam = this.scene.cameras.main;
    const { santa, yana, usagi, npcs } = this.scene;

    christmasAudio.playApproachingSleigh();
    this.schedule(1050, () => christmasAudio.playDoorKnock());
    this.schedule(1750, () => christmasAudio.playDoorOpen());
    this.schedule(2150, () => christmasAudio.playFootstep());
    this.schedule(2550, () => christmasAudio.playFootstep());
    this.schedule(2950, () => christmasAudio.playDoorClose());
    this.setCaption('Soft sleigh bells draw closer... then a gentle knock echoes at the front door.');

    // Everyone reacts with surprise '!' toward the front door!
    const reactors = [yana, usagi, npcs.yuno.sprite, npcs.reze.sprite, npcs.zerotwo.sprite];
    if (npcs.lucy) reactors.push(npcs.lucy.sprite);
    reactors.forEach((sp, i) => {
      this.scene.spawnBubble(sp.x, sp.y - (sp === usagi ? 44 : 68), 'fx_excl');
      if (i === 1) usagi.play('usagi_hop');
    });

    this.tween({
      targets: cam,
      scrollX: 9.8 * TILE - cam.width / 2,
      scrollY: 18.8 * TILE - cam.height / 2,
      duration: 1500,
      ease: 'Sine.easeInOut',
    });

    // Spawn Santa Klaus entering through the front door carrying his crimson gift sack!
    santa.setVisible(true).setAlpha(0).setRotation(0).setPosition(9.9 * TILE, 21.85 * TILE).setFlipX(false);
    this.scene.santaShadow.setVisible(true);
    santa.play('santa_walk_sack');

    // Burst of crisp snow sparkles at doorway
    for (let i = 0; i < 6; i++) {
      this.scene.spawnBubble(
        9.4 * TILE + Math.random() * 44,
        21.0 * TILE + Math.random() * 18,
        'fx_sparkle'
      );
    }

    this.tween({ targets: santa, alpha: 1, duration: 700, ease: 'Sine.easeOut' });
    this.scene.moveActorAlongPath(santa, 'santa', 10.95 * TILE, 19.8 * TILE, 58, {
      walkAnim: 'santa_walk_sack',
      endAnim: 'santa_idle_sack',
      onComplete: () => {
        this.scene.spawnBubble(santa.x, santa.y - 72, 'fx_note');
        christmasAudio.playChristmasBells(true);
      },
    });

    this.schedule(3800, () => this.playScene3Welcome());
  }

  playScene3Welcome() {
    this.stage = 3;
    const cam = this.scene.cameras.main;
    const { santa, yana, usagi, npcs } = this.scene;

    this.setCaption('Santa Klaus steps into the warm glow as everyone gathers excitedly.');

    // Everyone turns curiously & happily toward Santa!
    this.scene.playCharIdleAnim(npcs.yuno.sprite, 'yuno', 'right');
    this.scene.playCharIdleAnim(npcs.reze.sprite, 'reze', 'left');
    this.scene.playCharIdleAnim(npcs.zerotwo.sprite, 'zerotwo', 'left');
    if (npcs.lucy) this.scene.playCharIdleAnim(npcs.lucy.sprite, 'lucy', 'left');
    this.scene.playCharIdleAnim(yana, 'yana', 'right');

    this.scene.spawnBubble(npcs.yuno.sprite.x, npcs.yuno.sprite.y - 68, 'fx_heart');
    this.scene.spawnBubble(npcs.zerotwo.sprite.x, npcs.zerotwo.sprite.y - 68, 'fx_sparkle');
    this.scene.spawnBubble(usagi.x, usagi.y - 44, 'fx_heart');

    // Usagi hops playfully close along collision-safe path
    this.scene.moveActorAlongPath(usagi, 'usagi', 6.85 * TILE, 18.75 * TILE, 88, {
      endAnim: 'usagi_cheer',
    });

    // Camera focuses closely on the open rug space directly in front of the red sofa
    this.tween({
      targets: cam,
      scrollX: 8.65 * TILE - cam.width / 2,
      scrollY: 17.55 * TILE - cam.height / 2,
      duration: 2000,
      ease: 'Sine.easeInOut',
    });

    christmasAudio.setMusicWarmth(1.18);
    christmasAudio.playChime(659.25, 0.14);

    // Wait cleanly until BOTH Yana and Santa Klaus arrive at their close face-to-face handover positions!
    this.scene3Arrived = { santa: false, yana: false };
    this.scene4Started = false;
    const maybeStartGift = () => {
      if (this.state !== 'PLAYING' || this.scene4Started) return;
      if (this.scene3Arrived.santa && this.scene3Arrived.yana) {
        this.scene4Started = true;
        this.playCharFacingPair();
        this.schedule(520, () => this.playScene4Present());
      }
    };

    // Yana steps into her exact standing position facing RIGHT toward Klaus
    this.scene.moveActorAlongPath(yana, 'yana', 8.0 * TILE, 17.9 * TILE, 78, {
      endFacing: 'right',
      onComplete: () => {
        this.scene3Arrived.yana = true;
        maybeStartGift();
      },
    });

    // Santa Klaus walks cleanly around the arrangement & sofa right up to Yana (close 1.35 tile = ~43px!)
    this.scene.moveActorAlongPath(santa, 'santa', 9.35 * TILE, 17.9 * TILE, 66, {
      playSteps: true,
      endFacing: 'left',
      endAnim: 'santa_wave_pose',
      onComplete: () => {
        santa.setFlipX(false);
        this.scene3Arrived.santa = true;
        maybeStartGift();
      },
    });

    // Safety fallback timer in case an actor was already very far away
    this.schedule(7000, () => {
      if (!this.scene4Started) {
        this.scene4Started = true;
        this.playCharFacingPair();
        this.playScene4Present();
      }
    });
  }

  playCharFacingPair() {
    const { santa, yana } = this.scene;
    this.scene.playCharIdleAnim(yana, 'yana', 'right');
    santa.setRotation(0);
    santa.setFlipX(true); // raw santa_side / santa_kneel face RIGHT -> flipX=true faces LEFT toward Yana
    santa.play('santa_idle_side', true);
  }

  playScene4Present() {
    this.stage = 4;
    const { santa, yana, usagi, npcs } = this.scene;
    const focusX = (yana.x + santa.x) / 2;
    const focusY = (yana.y + santa.y) / 2 - 24;

    // 1. Cinematic smooth close-up camera zooming right onto Klaus & Yana (keeping nearby friends in frame!)
    this.scene.focusCameraCinematic?.(focusX, focusY, 1.56, 1200);

    // Ensure both stand close face-to-face with full attention on each other
    santa.setRotation(0);
    santa.play('santa_kneel_pose');
    santa.setFlipX(true);
    this.scene.playCharIdleAnim(yana, 'yana', 'right');
    this.scene.spawnFloatingHeart(focusX, yana.y - 68, { scale: 1.18, driftY: 46, duration: 1900 });
    christmasAudio.playGiftPresent();

    this.setCaption('Santa Klaus kneels warmly and offers you a special gift.');

    // 2. Start warm celebratory poses + gentle floating hearts for nearby characters
    const celebrants = [
      { sprite: npcs.yuno.sprite, charKey: 'yuno' },
      { sprite: npcs.reze.sprite, charKey: 'reze' },
      { sprite: npcs.zerotwo.sprite, charKey: 'zerotwo' },
      ...(npcs.lucy ? [{ sprite: npcs.lucy.sprite, charKey: 'lucy' }] : []),
      { sprite: usagi, charKey: 'usagi' },
    ];
    this.schedule(340, () => {
      this.scene.startCelebrationReaction?.(celebrants, focusX, (yana.y + santa.y) / 2);
    });

    // 3. Synchronized gentle offer lean (Klaus) & joyful receiving hop (Yana)!
    this.schedule(560, () => {
      const startY = yana.y;
      const startX = yana.x;
      const santaStartX = santa.x;
      this.tween({
        targets: santa,
        x: santaStartX - 3,
        duration: 240,
        yoyo: true,
        ease: 'Sine.easeInOut',
      });
      this.tween({
        targets: yana,
        x: startX + 5,
        y: startY - 4,
        duration: 220,
        yoyo: true,
        ease: 'Sine.easeOut',
      });
      this.scene.spawnFloatingHeart(yana.x + 6, yana.y - 70, { scale: 1.12, driftY: 42, duration: 1700 });
      this.scene.spawnFloatingHeart(santa.x - 6, santa.y - 70, { scale: 1.05, driftY: 40, duration: 1650 });
    });

    // Show heartfelt portrait line briefly via dialogue callback!
    this.callbacks.onSantaDialogue?.({
      speaker: 'Santa Klaus',
      portrait: PORTRAITS.santa_love,
      text: 'Merry Christmas, Yana. I walked all the way through the snow to give this to you personally.',
    });

    // 4. Subtle warm heart & sparkle transfer directly between their hands — transition gift box to OPENED!
    this.schedule(1400, () => {
      this.openGiftBox();
      for (let i = 0; i < 6; i++) {
        this.scene.spawnBubble(
          focusX + (Math.random() - 0.5) * 30,
          yana.y - 34 + (Math.random() - 0.5) * 20,
          i % 2 === 0 ? 'fx_sparkle' : 'fx_heart'
        );
      }
      this.scene.spawnFloatingHeart(focusX - 10, yana.y - 54, { scale: 1.1, driftY: 48, duration: 1750 });
      this.scene.spawnFloatingHeart(focusX + 10, yana.y - 58, { scale: 1.04, driftY: 50, duration: 1850 });
      this.scene.spawnBubble(6.45 * TILE, 15.35 * TILE, 'fx_sparkle');
      christmasAudio.playSparkle();
    });

    this.schedule(4400, () => this.playScene5SnowGlobe());
  }

  playScene5SnowGlobe() {
    this.stage = 5;
    this.callbacks.onSantaDialogue?.(null);
    this.setCaption('');
    this.scene.stopCelebrationReaction?.();
    christmasAudio.playMagicGlobe();
    // Open the breathtaking animated Snow Globe Showcase modal!
    this.callbacks.onSnowGlobeOpen?.();
  }

  // Called when the player taps Continue on the magical Snow Globe modal — reveals Klaus's handwritten letter!
  finishFromSnowGlobe() {
    if (this.state !== 'PLAYING') return;
    this.callbacks.onSnowGlobeClose?.();
    this.stage = 5.5;
    christmasAudio.playSparkle();
    this.callbacks.onLetterOpen?.(false);
  }

  // Called when the player finishes reading Klaus's handwritten letter and taps Continue
  finishFromLetter() {
    if (this.state !== 'PLAYING') return;
    this.callbacks.onLetterClose?.();
    this.revealGiftContents();
    this.scene.markLetterUnlocked();
    this.playScene6Ending();
  }

  playScene6Ending() {
    this.stage = 6;
    const { santa, yana, usagi, npcs } = this.scene;
    const focusX = (yana.x + santa.x) / 2;
    const focusY = (yana.y + santa.y) / 2 - 22;

    // Maintain a warm slightly wider close-up so Klaus, Yana, and all nearby friends shine together
    this.scene.focusCameraCinematic?.(focusX, focusY, 1.38, 900);

    // Santa stands up warmly waving & smiling toward Yana
    santa.setFlipX(false).setRotation(0);
    santa.play('santa_wave_pose');
    this.scene.spawnFloatingHeart(yana.x, yana.y - 72, { scale: 1.15, driftY: 46, duration: 1850 });
    this.scene.spawnFloatingHeart(santa.x, santa.y - 72, { scale: 1.15, driftY: 46, duration: 1850 });

    this.setCaption('Everyone gathers close beneath the glowing tree, celebrating joyfully together.');
    christmasAudio.playChristmasBells(true);

    // Everyone keeps warm celebrating poses with floating hearts around Klaus & Yana
    const celebrants = [
      { sprite: npcs.yuno.sprite, charKey: 'yuno' },
      { sprite: npcs.reze.sprite, charKey: 'reze' },
      { sprite: npcs.zerotwo.sprite, charKey: 'zerotwo' },
      ...(npcs.lucy ? [{ sprite: npcs.lucy.sprite, charKey: 'lucy' }] : []),
      { sprite: usagi, charKey: 'usagi' },
    ];
    this.scene.startCelebrationReaction?.(celebrants, focusX, (yana.y + santa.y) / 2);

    this.callbacks.onSantaDialogue?.({
      speaker: 'Santa Klaus',
      portrait: PORTRAITS.santa_happy,
      text: 'I will stay by the fireplace tonight so we can celebrate together. Merry Christmas!',
    });

    this.schedule(4800, () => {
      this.callbacks.onSantaDialogue?.(null);
      this.setCaption('');

      // Stop all celebration loops & clean up temporary celebration effects cleanly!
      this.scene.stopCelebrationReaction?.();

      // Keep the gift box visibly open alongside its revealed keepsake contents!
      this.giftOpened = true;
      this.contentsRevealed = true;
      this.state = 'COMPLETED';
      this.scene.syncGiftBoxState?.();

      // Keep Santa seamlessly in place and hand off to autonomous living routines (NO teleport!)
      christmasAudio.setMusicWarmth(1.0);
      this.scene.activateSantaAutonomous();

      // Return all NPCs to living autonomous state machines
      Object.values(this.scene.npcs).forEach((n) => {
        n.state = 'IDLE';
        n.waitTimer = 1500 + Math.random() * 2500;
      });
      this.scene.usagiState = 'follow';

      this.callbacks.onSantaEventState?.('COMPLETED');

      // Smoothly zoom camera back out to the original gameplay view & resume following Yana
      this.scene.returnCameraFromCinematic?.(1100);

      // Announce the newly unlocked Christmas Eve Celebration AFTER returning to normal gameplay
      // (NEVER auto-starts dinner or moves characters toward the dining table!)
      this.scene.time.delayedCall(1250, () => {
        if (this.state === 'COMPLETED') {
          this.scene.dinnerEvent?.unlockFromSantaEvent?.();
        }
      });
    });
  }

  destroy() {
    this.timers.forEach((t) => t.remove(false));
    this.timers = [];
    this.tweens.forEach((tw) => tw.stop());
    this.tweens = [];
    this.scene.stopCelebrationReaction?.();
    this.scene.clearCelebrationEffects?.();
  }
}
