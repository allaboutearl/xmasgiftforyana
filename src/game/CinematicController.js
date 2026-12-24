// Animated 6-scene Opening Christmas Cinematic inside HouseScene.
// Uses actual pixel-art character animations, smooth camera pans, snowfall, and live lighting — NOT a slideshow.

import { CINEMATIC_CAPTIONS } from './dialogueData.js';
import { TILE } from './houseData.js';
import { christmasAudio } from '../audio/ChristmasAudio.js';

export class CinematicController {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.active = false;
    this.stage = -1;
    this.timers = [];
    this.tweens = [];
    this.cottageImg = null;
    this.cottageSnow = [];
    this.smokeTimer = null;
  }

  schedule(ms, fn) {
    const t = this.scene.time.delayedCall(ms, () => {
      if (this.active) fn();
    });
    this.timers.push(t);
    return t;
  }

  tween(cfg) {
    const tw = this.scene.tweens.add(cfg);
    this.tweens.push(tw);
    return tw;
  }

  start() {
    this.stop(true);
    this.active = true;
    this.stage = 0;

    // Put everyone into their starting cinematic spots
    const { yana, usagi, npcs } = this.scene;
    yana.setVisible(false);
    yana.setPosition(9.9 * TILE, 21.6 * TILE);

    npcs.yuno.sprite.setPosition(5.2 * TILE, 14.0 * TILE);
    npcs.reze.sprite.setPosition(21.5 * TILE, 16.5 * TILE);
    npcs.zerotwo.sprite.setPosition(11.6 * TILE, 14.0 * TILE);
    if (npcs.lucy) npcs.lucy.sprite.setPosition(15.6 * TILE, 14.2 * TILE);

    usagi.setPosition(5.8 * TILE, 15.6 * TILE);
    this.scene.setLightsState(true, true);

    this.playScene1Exterior();
  }

  setCaption(index) {
    this.callbacks.onCinematicStep?.(index, CINEMATIC_CAPTIONS[index] || '');
  }

  playScene1Exterior() {
    this.stage = 0;
    this.setCaption(0);
    const cam = this.scene.cameras.main;

    // Scene 1 soundscape: gentle winter night wind, distant bell & delicate opening chime
    christmasAudio.setWinterWind(0.95);
    christmasAudio.setFireProximity(0.05);
    christmasAudio.setMusicWarmth(0.58);
    christmasAudio.playDistantBell();
    this.schedule(1400, () => christmasAudio.playChristmasBells(true));
    this.schedule(3200, () => christmasAudio.playDistantBell());

    // Create full-screen crisp cottage vignette locked to camera center
    this.cottageLayer = this.scene.add.container(0, 0).setDepth(9000).setScrollFactor(0);
    const bg = this.scene.add.rectangle(cam.width / 2, cam.height / 2, cam.width * 2, cam.height * 2, 0x0b1224);
    const img = this.scene.add.image(cam.width / 2, cam.height / 2, 'cinematic_cottage');
    const coverScale = Math.max(cam.width / 640, cam.height / 420) * 1.08;
    img.setScale(coverScale);
    this.cottageImg = img;
    this.cottageLayer.add([bg, img]);

    // Gentle snow across exterior night scene
    for (let i = 0; i < 48; i++) {
      const f = this.scene.add.image(
        Math.random() * cam.width,
        Math.random() * cam.height,
        'fx_snow'
      ).setAlpha(0.55 + Math.random() * 0.4).setScale(0.6 + Math.random() * 0.9);
      this.cottageLayer.add(f);
      this.cottageSnow.push({
        sprite: f,
        speed: 22 + Math.random() * 34,
        drift: (Math.random() - 0.5) * 18,
      });
    }

    // Slow cinematic zoom-in toward the glowing front door
    this.tween({
      targets: img,
      scale: coverScale * 1.16,
      y: cam.height / 2 - 14,
      duration: 5000,
      ease: 'Sine.easeInOut',
    });

    this.schedule(4800, () => this.playScene2Prepare());
  }

  playScene2Prepare() {
    this.stage = 1;
    this.setCaption(1);
    const cam = this.scene.cameras.main;

    // Scene 2 audio transition: wind softens outdoors, fireplace & warm music rise indoors!
    christmasAudio.setWinterWind(0.22);
    christmasAudio.setFireProximity(0.75);
    christmasAudio.setMusicWarmth(0.92);
    christmasAudio.playSparkle();
    this.schedule(1800, () => christmasAudio.playDistantBell());

    // Fade away exterior cottage smoothly into our live connected house
    if (this.cottageLayer) {
      this.tween({
        targets: this.cottageLayer,
        alpha: 0,
        duration: 900,
        onComplete: () => this.destroyCottageLayer(),
      });
    }

    cam.stopFollow();
    cam.centerOn(13.5 * TILE, 15.2 * TILE);
    this.tween({
      targets: cam,
      scrollX: 9.5 * TILE - cam.width / 2,
      scrollY: 14.5 * TILE - cam.height / 2,
      duration: 4600,
      ease: 'Sine.easeInOut',
    });

    // Yuno steps gently near the tree decorating (collision-aware!)
    const { npcs } = this.scene;
    this.scene.moveActorAlongPath(npcs.yuno.sprite, 'yuno', 5.65 * TILE, 14.0 * TILE, 64, {
      endFacing: 'left',
    });

    // Zero Two walks cleanly around the fireplace & sofa
    this.scene.moveActorAlongPath(npcs.zerotwo.sprite, 'zerotwo', 9.9 * TILE, 14.05 * TILE, 66, {
      endFacing: 'up',
      onComplete: () => {
        this.scene.spawnBubble(npcs.zerotwo.sprite.x, npcs.zerotwo.sprite.y - 68, 'fx_heart');
      },
    });

    // Reze glides in from the dining room around tables & chairs checking the cozy atmosphere
    this.scene.moveActorAlongPath(npcs.reze.sprite, 'reze', 15.2 * TILE, 15.8 * TILE, 76, {
      endFacing: 'left',
      onComplete: () => {
        this.scene.spawnBubble(npcs.reze.sprite.x, npcs.reze.sprite.y - 68, 'fx_note');
      },
    });

    // Lucy calmly strolls near the glowing fairy lights & drifting snow with balanced spacing
    if (npcs.lucy) {
      this.scene.moveActorAlongPath(npcs.lucy.sprite, 'lucy', 13.6 * TILE, 14.6 * TILE, 58, {
        endFacing: 'down',
        onComplete: () => {
          this.scene.spawnBubble(npcs.lucy.sprite.x, npcs.lucy.sprite.y - 68, 'fx_sparkle');
        },
      });
    }

    this.schedule(4800, () => this.playScene3UsagiTree());
  }

  playScene3UsagiTree() {
    this.stage = 2;
    this.setCaption(2);
    const cam = this.scene.cameras.main;
    const { usagi } = this.scene;

    this.tween({
      targets: cam,
      scrollX: 4.5 * TILE - cam.width / 2,
      scrollY: 14.8 * TILE - cam.height / 2,
      duration: 900,
      ease: 'Sine.easeOut',
    });

    // Usagi hops joyfully around the glowing Christmas tree in a playful orbit!
    usagi.play('usagi_hop');
    const path = [
      { x: 6.4 * TILE, y: 15.8 * TILE },
      { x: 6.6 * TILE, y: 13.8 * TILE },
      { x: 5.5 * TILE, y: 12.6 * TILE },
      { x: 6.8 * TILE, y: 14.8 * TILE },
      { x: 5.4 * TILE, y: 16.5 * TILE },
    ];
    path.forEach((pt, idx) => {
      this.schedule(idx * 680, () => {
        this.scene.spawnBubble(usagi.x, usagi.y - 42, idx % 2 === 0 ? 'fx_note' : 'fx_heart');
        if (idx % 2 === 0) christmasAudio.playUsagiSound();
        this.tween({
          targets: usagi,
          x: pt.x,
          y: pt.y,
          duration: 620,
          ease: 'Bounce.easeOut',
        });
      });
    });

    this.schedule(4200, () => this.playScene4YanaArrives());
  }

  playScene4YanaArrives() {
    this.stage = 3;
    this.setCaption(3);
    const cam = this.scene.cameras.main;
    const { yana, usagi } = this.scene;

    // Gentle door open + footsteps as Yana walks home!
    christmasAudio.playDoorOpen();
    this.schedule(480, () => christmasAudio.playFootstep());
    this.schedule(860, () => christmasAudio.playFootstep());
    this.schedule(1280, () => christmasAudio.playFootstep());
    this.schedule(1680, () => christmasAudio.playDoorClose());
    christmasAudio.setMusicWarmth(1.12);

    yana.setPosition(10.0 * TILE, 21.8 * TILE).setVisible(true).setAlpha(0);
    this.scene.playCharWalkAnim(yana, 'yana', 'up');

    this.tween({
      targets: cam,
      scrollX: 10.0 * TILE - cam.width / 2,
      scrollY: 18.8 * TILE - cam.height / 2,
      duration: 1200,
      ease: 'Sine.easeInOut',
    });

    this.tween({
      targets: yana,
      alpha: 1,
      y: 18.9 * TILE,
      duration: 2800,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.scene.playCharIdleAnim(yana, 'yana', 'up');
        this.scene.spawnBubble(yana.x, yana.y - 72, 'fx_heart');
      },
    });

    // Usagi rushes excitedly over to greet Yana!
    this.schedule(700, () => {
      usagi.play('usagi_hop');
      christmasAudio.playUsagiSound();
      this.tween({
        targets: usagi,
        x: 8.8 * TILE,
        y: 19.3 * TILE,
        duration: 1800,
        ease: 'Quad.easeOut',
        onComplete: () => {
          usagi.play('usagi_idle');
          this.scene.spawnBubble(usagi.x, usagi.y - 44, 'fx_heart');
        },
      });
    });

    this.schedule(4200, () => this.playScene5CelebrateTree());
  }

  playScene5CelebrateTree() {
    this.stage = 4;
    this.setCaption(4);
    const cam = this.scene.cameras.main;
    const { yana, usagi, npcs } = this.scene;

    this.tween({
      targets: cam,
      scrollX: 6.8 * TILE - cam.width / 2,
      scrollY: 15.6 * TILE - cam.height / 2,
      duration: 1400,
      ease: 'Sine.easeInOut',
    });

    // Everyone (Yuno, Reze, Zero Two, and Lucy) gathers around the Christmas tree using collision-aware routes!
    const gather = [
      { sp: yana, key: 'yana', x: 6.3 * TILE, y: 17.6 * TILE, f: 'left' },
      { sp: npcs.yuno.sprite, key: 'yuno', x: 5.0 * TILE, y: 16.3 * TILE, f: 'down' },
      { sp: npcs.reze.sprite, key: 'reze', x: 7.7 * TILE, y: 16.4 * TILE, f: 'left' },
      { sp: npcs.zerotwo.sprite, key: 'zerotwo', x: 7.5 * TILE, y: 18.2 * TILE, f: 'left' },
      ...(npcs.lucy ? [{ sp: npcs.lucy.sprite, key: 'lucy', x: 9.0 * TILE, y: 17.25 * TILE, f: 'left' }] : []),
    ];

    gather.forEach((g) => {
      this.scene.moveActorAlongPath(g.sp, g.key, g.x, g.y, 78, {
        endFacing: g.f,
        onComplete: () => {
          this.scene.spawnBubble(g.sp.x, g.sp.y - 68, 'fx_sparkle');
        },
      });
    });

    this.scene.moveActorAlongPath(usagi, 'usagi', 5.2 * TILE, 18.2 * TILE, 88, {
      endAnim: 'usagi_cheer',
      onComplete: () => {
        this.scene.spawnBubble(usagi.x, usagi.y - 46, 'fx_heart');
      },
    });

    christmasAudio.playChristmasBells();
    christmasAudio.playSparkle();
    christmasAudio.setMusicWarmth(1.2);
    this.schedule(4600, () => this.playScene6Dinner());
  }

  playScene6Dinner() {
    this.stage = 5;
    this.setCaption(5);
    const cam = this.scene.cameras.main;
    const { yana, usagi, npcs } = this.scene;
    christmasAudio.playDistantBell();
    christmasAudio.setMusicWarmth(1.0);

    // Move all five smoothly to the festive candlelit dining room table!
    this.scene.cameras.main.fade(380, 18, 12, 18, false, (_cam, progress) => {
      if (progress === 1) {
        yana.setPosition(26.8 * TILE, 14.35 * TILE);
        this.scene.playCharIdleAnim(yana, 'yana', 'down');

        npcs.yuno.sprite.setPosition(24.7 * TILE, 14.35 * TILE);
        this.scene.playCharIdleAnim(npcs.yuno.sprite, 'yuno', 'down');

        npcs.zerotwo.sprite.setPosition(28.9 * TILE, 14.35 * TILE);
        this.scene.playCharIdleAnim(npcs.zerotwo.sprite, 'zerotwo', 'down');

        npcs.reze.sprite.setPosition(24.9 * TILE, 18.65 * TILE);
        this.scene.playCharIdleAnim(npcs.reze.sprite, 'reze', 'up');

        if (npcs.lucy) {
          npcs.lucy.sprite.setPosition(27.0 * TILE, 18.65 * TILE);
          this.scene.playCharIdleAnim(npcs.lucy.sprite, 'lucy', 'up');
        }

        usagi.setPosition(28.9 * TILE, 18.65 * TILE);
        usagi.play('usagi_cheer');

        cam.centerOn(26.8 * TILE, 16.2 * TILE);
        cam.fadeIn(450, 18, 12, 18);

        // Joyful little heart/note celebration pulses around the feast
        [0, 700, 1400, 2100, 2800].forEach((ms, i) => {
          this.schedule(ms + 500, () => {
            const targets = [
              yana,
              npcs.yuno.sprite,
              npcs.reze.sprite,
              npcs.zerotwo.sprite,
              ...(npcs.lucy ? [npcs.lucy.sprite] : []),
              usagi,
            ];
            const t = targets[i % targets.length];
            this.scene.spawnBubble(t.x, t.y - 60, i % 2 === 0 ? 'fx_heart' : 'fx_note');
          });
        });

        this.schedule(4200, () => {
          this.stage = 6;
          this.callbacks.onCinematicTitle?.();
        });
      }
    });
  }

  update(dt) {
    if (!this.active || !this.cottageLayer || !this.cottageLayer.visible) return;
    const cam = this.scene.cameras.main;
    for (const f of this.cottageSnow) {
      f.sprite.y += f.speed * dt;
      f.sprite.x += f.drift * dt;
      if (f.sprite.y > cam.height + 10) {
        f.sprite.y = -10;
        f.sprite.x = Math.random() * cam.width;
      }
      if (f.sprite.x < -10) f.sprite.x = cam.width + 10;
      if (f.sprite.x > cam.width + 10) f.sprite.x = -10;
    }
  }

  destroyCottageLayer() {
    if (this.cottageLayer) {
      this.cottageLayer.destroy(true);
      this.cottageLayer = null;
      this.cottageSnow = [];
      this.cottageImg = null;
    }
  }

  stop(skipCallback = false) {
    this.active = false;
    this.timers.forEach((t) => t.remove(false));
    this.timers = [];
    this.tweens.forEach((tw) => tw.stop());
    this.tweens = [];
    this.scene.clearEventMovers?.();
    this.destroyCottageLayer();
    christmasAudio.setWinterWind(0.08);
    christmasAudio.setMusicWarmth(1.0);

    if (!skipCallback) {
      this.scene.beginPlayableState();
    }
  }
}
