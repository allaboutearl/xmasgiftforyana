// Strictly player-triggered 6-scene Santa Klaus Christmas Surprise Event.
// Pure Vanilla JS (ES6+) attached to window.XmasApp for GitHub Pages compatibility.
// Fixes Santa's disappearing bag (visible during entrance, walk to Yana, and placed gently on the rug when kneeling).
// Preserves original Santa Klaus event dialogue and sequence verbatim.

(function () {
  window.XmasApp = window.XmasApp || {};

  class SantaEventController {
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
      this.placedBag = null;
      this.placedBagShadow = null;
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
      return (this.state === 'PLAYING' || this.state === 'COMPLETED') && this.giftOpened;
    }

    areContentsRevealed() {
      return (this.state === 'PLAYING' || this.state === 'COMPLETED') && this.contentsRevealed;
    }

    openGiftBox() {
      if (this.state !== 'PLAYING' && this.state !== 'COMPLETED') return;
      if (this.giftOpened) return;
      this.giftOpened = true;
      this.scene.syncGiftBoxState?.();
    }

    revealGiftContents() {
      if (this.state !== 'PLAYING' && this.state !== 'COMPLETED') return;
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
      if (this.state !== 'CONFIRMATION' || this.giftOpened) return;
      this.state = 'PLAYING';
      this.stage = 1;
      this.giftOpened = false;
      this.contentsRevealed = false;
      this.scene3Arrived = { santa: false, yana: false };
      this.scene4Started = false;
      this.removePlacedBag(true);
      this.scene.syncGiftBoxState?.();
      this.callbacks.onSantaConfirmClose?.();
      this.callbacks.onSantaEventState?.('PLAYING');

      this.scene.setJoystickInput(0, 0);
      this.scene.isSitting = false;
      this.scene.isSleeping = false;
      this.scene.dialogueOpen = false;
      this.scene.callbacks.onDialogueClose?.();
      this.scene.interactRing.setVisible(false);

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

    // Gently place Santa's crimson gift bag beside him on the rug so it NEVER vanishes!
    placeSantaBagOnRug(x, y) {
      if (this.placedBag) {
        this.placedBag.setPosition(x, y).setVisible(true).setAlpha(1);
        this.placedBagShadow?.setPosition(x, y - 1).setVisible(true).setAlpha(0.36);
        return;
      }
      if (!this.scene.textures.exists('prop_santa_bag')) return;

      this.placedBagShadow = this.scene.add.ellipse(x, y - 1, 28, 10, 0x120a0a, 0.36)
        .setDepth(y - 2)
        .setAlpha(0);

      this.placedBag = this.scene.add.image(x, y - 8, 'prop_santa_bag')
        .setOrigin(0.5, 0.94)
        .setScale(0.24)
        .setDepth(y - 1)
        .setAlpha(0);

      this.tween({
        targets: this.placedBagShadow,
        alpha: 0.36,
        duration: 280,
        ease: 'Sine.easeOut',
      });
      this.tween({
        targets: this.placedBag,
        y,
        alpha: 1,
        duration: 320,
        ease: 'Bounce.easeOut',
      });
      this.scene.spawnBubble(x, y - 24, 'fx_sparkle');
    }

    removePlacedBag(immediate = false) {
      const bag = this.placedBag;
      const sh = this.placedBagShadow;
      this.placedBag = null;
      this.placedBagShadow = null;
      if (!bag && !sh) return;

      if (immediate) {
        bag?.destroy();
        sh?.destroy();
        return;
      }
      if (bag) {
        this.scene.tweens.add({
          targets: bag,
          alpha: 0,
          duration: 420,
          ease: 'Sine.easeInOut',
          onComplete: () => bag.destroy(),
        });
      }
      if (sh) {
        this.scene.tweens.add({
          targets: sh,
          alpha: 0,
          duration: 420,
          ease: 'Sine.easeInOut',
          onComplete: () => sh.destroy(),
        });
      }
    }

    playScene1Atmosphere() {
      const { TILE, christmasAudio } = window.XmasApp;
      this.stage = 1;
      const cam = this.scene.cameras.main;
      const { yana, usagi, npcs } = this.scene;

      cam.stopFollow();
      christmasAudio.playChristmasBells();
      this.schedule(900, () => christmasAudio.playSparkle());
      this.setCaption('The fairy lights shimmer softly as gentle sleigh bells drift through the snow...');

      this.tween({
        targets: cam,
        scrollX: 8.6 * TILE - cam.width / 2,
        scrollY: 17.0 * TILE - cam.height / 2,
        duration: 2100,
        ease: 'Sine.easeInOut',
      });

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
      const { TILE, christmasAudio } = window.XmasApp;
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

      santa.setVisible(true).setAlpha(0).setRotation(0).setPosition(9.9 * TILE, 21.85 * TILE).setFlipX(false);
      this.scene.santaShadow.setVisible(true);
      santa.play('santa_walk_sack');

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
        endFacing: 'left',
        onComplete: () => {
          this.scene.spawnBubble(santa.x, santa.y - 72, 'fx_note');
          christmasAudio.playChristmasBells(true);
        },
      });

      this.schedule(3800, () => this.playScene3Welcome());
    }

    playScene3Welcome() {
      const { TILE, christmasAudio } = window.XmasApp;
      this.stage = 3;
      const cam = this.scene.cameras.main;
      const { santa, yana, usagi, npcs } = this.scene;

      this.setCaption('Santa Klaus steps into the warm glow as everyone gathers excitedly.');

      this.scene.playCharIdleAnim(npcs.yuno.sprite, 'yuno', 'right');
      this.scene.playCharIdleAnim(npcs.reze.sprite, 'reze', 'left');
      this.scene.playCharIdleAnim(npcs.zerotwo.sprite, 'zerotwo', 'left');
      if (npcs.lucy) this.scene.playCharIdleAnim(npcs.lucy.sprite, 'lucy', 'left');
      this.scene.playCharIdleAnim(yana, 'yana', 'right');

      this.scene.spawnBubble(npcs.yuno.sprite.x, npcs.yuno.sprite.y - 68, 'fx_heart');
      this.scene.spawnBubble(npcs.zerotwo.sprite.x, npcs.zerotwo.sprite.y - 68, 'fx_sparkle');
      this.scene.spawnBubble(usagi.x, usagi.y - 44, 'fx_heart');

      this.scene.moveActorAlongPath(usagi, 'usagi', 6.85 * TILE, 18.75 * TILE, 88, {
        endAnim: 'usagi_cheer',
      });

      this.tween({
        targets: cam,
        scrollX: 8.65 * TILE - cam.width / 2,
        scrollY: 17.55 * TILE - cam.height / 2,
        duration: 2000,
        ease: 'Sine.easeInOut',
      });

      christmasAudio.setMusicWarmth(1.18);
      christmasAudio.playChime(659.25, 0.14);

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

      this.scene.moveActorAlongPath(yana, 'yana', 8.0 * TILE, 17.9 * TILE, 78, {
        endFacing: 'right',
        onComplete: () => {
          this.scene3Arrived.yana = true;
          maybeStartGift();
        },
      });

      // FIX: Santa keeps carrying his crimson gift bag all the way up to Yana (no vanishing bag!)
      this.scene.moveActorAlongPath(santa, 'santa', 9.35 * TILE, 17.9 * TILE, 66, {
        playSteps: true,
        walkAnim: 'santa_walk_sack',
        endFacing: 'left',
        endAnim: 'santa_idle_sack',
        onComplete: () => {
          santa.setFlipX(true); // raw santa_sack faces RIGHT -> flipX=true faces LEFT toward Yana
          this.scene3Arrived.santa = true;
          maybeStartGift();
        },
      });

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
      santa.setFlipX(true); // raw santa_sack / santa_kneel face RIGHT -> flipX=true faces LEFT toward Yana
      santa.play('santa_idle_sack', true);
    }

    playScene4Present() {
      const { TILE, PORTRAITS, christmasAudio } = window.XmasApp;
      this.stage = 4;
      const { santa, yana, usagi, npcs } = this.scene;
      const focusX = (yana.x + santa.x) / 2;
      const focusY = (yana.y + santa.y) / 2 - 24;

      this.scene.focusCameraCinematic?.(focusX, focusY, 1.56, 1200);

      // Gently set Santa's gift bag down on the rug right beside him as he kneels!
      this.placeSantaBagOnRug(santa.x + 28, santa.y + 4);

      santa.setRotation(0);
      santa.play('santa_kneel_pose');
      santa.setFlipX(true);
      this.scene.playCharIdleAnim(yana, 'yana', 'right');
      this.scene.spawnFloatingHeart(focusX, yana.y - 68, { scale: 1.18, driftY: 46, duration: 1900 });
      christmasAudio.playGiftPresent();

      this.setCaption('Santa Klaus kneels warmly and offers you a special gift.');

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

      // Original Santa Klaus dialogue preserved verbatim (+ key for consistent portrait frame)
      this.callbacks.onSantaDialogue?.({
        key: 'santa',
        speaker: 'Santa Klaus',
        portrait: PORTRAITS.santa_love,
        text: 'Merry Christmas, Yana. I walked all the way through the snow to give this to you personally.',
      });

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
      const { christmasAudio } = window.XmasApp;
      this.stage = 5;
      this.callbacks.onSantaDialogue?.(null);
      this.setCaption('');
      this.scene.stopCelebrationReaction?.();
      christmasAudio.playMagicGlobe();
      this.callbacks.onSnowGlobeOpen?.();
    }

    finishFromSnowGlobe() {
      const { christmasAudio } = window.XmasApp;
      if (this.state !== 'PLAYING') return;
      this.callbacks.onSnowGlobeClose?.();
      this.stage = 5.5;
      christmasAudio.playSparkle();
      this.callbacks.onLetterOpen?.(false);
    }

    finishFromLetter() {
      if (this.state !== 'PLAYING') return;
      this.callbacks.onLetterClose?.();
      this.revealGiftContents();
      this.scene.markLetterUnlocked();
      this.playScene6Ending();
    }

    playScene6Ending() {
      const { PORTRAITS, christmasAudio } = window.XmasApp;
      this.stage = 6;
      const { santa, yana, usagi, npcs } = this.scene;
      const focusX = (yana.x + santa.x) / 2;
      const focusY = (yana.y + santa.y) / 2 - 22;

      this.scene.focusCameraCinematic?.(focusX, focusY, 1.38, 900);

      // Keep the placed bag visible on the rug right beside Santa through the ending!
      if (this.placedBag) {
        this.placedBag.setVisible(true).setAlpha(1);
        this.placedBagShadow?.setVisible(true).setAlpha(0.36);
      }

      santa.setFlipX(false).setRotation(0);
      santa.play('santa_wave_pose');
      this.scene.spawnFloatingHeart(yana.x, yana.y - 72, { scale: 1.15, driftY: 46, duration: 1850 });
      this.scene.spawnFloatingHeart(santa.x, santa.y - 72, { scale: 1.15, driftY: 46, duration: 1850 });

      this.setCaption('Everyone gathers close beneath the glowing tree, celebrating joyfully together.');
      christmasAudio.playChristmasBells(true);

      const celebrants = [
        { sprite: npcs.yuno.sprite, charKey: 'yuno' },
        { sprite: npcs.reze.sprite, charKey: 'reze' },
        { sprite: npcs.zerotwo.sprite, charKey: 'zerotwo' },
        ...(npcs.lucy ? [{ sprite: npcs.lucy.sprite, charKey: 'lucy' }] : []),
        { sprite: usagi, charKey: 'usagi' },
      ];
      this.scene.startCelebrationReaction?.(celebrants, focusX, (yana.y + santa.y) / 2);

      // Original Santa Klaus dialogue preserved verbatim (+ key for consistent portrait frame)
      this.callbacks.onSantaDialogue?.({
        key: 'santa',
        speaker: 'Santa Klaus',
        portrait: PORTRAITS.santa_happy,
        text: 'I will stay by the fireplace tonight so we can celebrate together. Merry Christmas!',
      });

      this.schedule(4800, () => {
        this.callbacks.onSantaDialogue?.(null);
        this.setCaption('');

        this.scene.stopCelebrationReaction?.();
        this.removePlacedBag(false);

        this.giftOpened = true;
        this.contentsRevealed = true;
        this.state = 'COMPLETED';
        this.scene.saveProgress?.({
          santaCompleted: true,
          letterRevealed: true,
          dinnerUnlocked: true,
        });
        this.scene.syncGiftBoxState?.();

        christmasAudio.setMusicWarmth(1.0);
        this.scene.activateSantaAutonomous();

        Object.values(this.scene.npcs).forEach((n) => {
          n.state = 'IDLE';
          n.waitTimer = 1500 + Math.random() * 2500;
        });
        this.scene.usagiState = 'follow';

        this.callbacks.onSantaEventState?.('COMPLETED');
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
      this.removePlacedBag(true);
      this.scene.stopCelebrationReaction?.();
      this.scene.clearCelebrationEffects?.();
    }
  }

  window.XmasApp.SantaEventController = SantaEventController;
})();
