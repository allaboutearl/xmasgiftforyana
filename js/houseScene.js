// Main Phaser Scene: Our Little Christmas Home
// Pure Vanilla JS (ES6+) attached to window.XmasApp for GitHub Pages compatibility.
// Fixes:
// - Santa Klaus sits using chairless generated seated textures (NO duplicate baked-in chair!)
// - Santa Klaus faces movement direction properly when carrying his crimson sack (no moonwalking!)
// - Resilient preload with loaderror handling so one missing asset never breaks the scene.

(function () {
  window.XmasApp = window.XmasApp || {};

  const LETTER_STORAGE_KEY = 'olch_christmas_letter_unlocked_v1';

  const SPRITE_FILES = [
    'yana_front', 'yana_side1', 'yana_back', 'yana_w_front', 'yana_w_side1', 'yana_w_side2', 'yana_w_back',
    'yana_sit_down', 'yana_sit_up',
    'yuno_front', 'yuno_side1', 'yuno_back', 'yuno_w_front', 'yuno_w_side1', 'yuno_w_back1', 'yuno_w_back2',
    'yuno_sit_down', 'yuno_sit_up',
    'reze_front', 'reze_happy', 'reze_back', 'reze_w_front', 'reze_w_side1', 'reze_w_side2', 'reze_w_back',
    'reze_w_side_f0', 'reze_w_side_f1', 'reze_w_side_f2', 'reze_w_side_f3',
    'reze_sit_down', 'reze_sit_up',
    'zerotwo_front', 'zerotwo_pose1', 'zerotwo_happy', 'zerotwo_smile',
    'zerotwo_w_side1', 'zerotwo_w_side2', 'zerotwo_w_front', 'zerotwo_w_side3', 'zerotwo_w_back',
    'zerotwo_sit_down', 'zerotwo_sit_up',
    // Clean verified Usagi sprites only (broken/warped frames excluded: happy, bounce, wink, sing, roll, jump)
    'usagi_front', 'usagi_side', 'usagi_back', 'usagi_hop1', 'usagi_hop2',
    'usagi_sleep', 'usagi_cheer', 'usagi_curious',
    // Santa Klaus sprite set + dedicated chairless sitting sprites (never reuse santa_sit.png which has a baked-in chair!)
    'santa_front', 'santa_back', 'santa_side', 'santa_idle',
    'santa_sit_down', 'santa_sit_up',
    'santa_walk1', 'santa_walk2', 'santa_walk3',
    'santa_sack', 'santa_sack_run', 'santa_kneel',
    'santa_curious', 'santa_hum', 'santa_shy', 'santa_sparkle', 'santa_wave',
    // Lucy sprite set (lucy_side faces LEFT)
    'lucy_front', 'lucy_side', 'lucy_side_r', 'lucy_back',
    'lucy_sit_down', 'lucy_sit_up',
    'lucy_w_down0', 'lucy_w_down1', 'lucy_w_down2', 'lucy_w_down3',
    'lucy_w_side0', 'lucy_w_side1', 'lucy_w_side2', 'lucy_w_side3',
    'lucy_w_up0', 'lucy_w_up1', 'lucy_w_up2', 'lucy_w_up3',
  ];

  // Which direction each character's raw side sprite faces naturally
  const SIDE_FACES_LEFT = {
    yana: true,
    yuno: true,
    reze: false,
    zerotwo: false,
    usagi: true,
    santa: false,
    lucy: true,
  };

  // Measured pelvis/hip contact Y ratios inside each dedicated sitting sprite canvas.
  // Switching originY to the hip line anchors every character's pelvis directly onto the chair cushion!
  const CHAR_HIP_ORIGIN_Y = {
    yana:    { down: 0.765, up: 0.779 },
    yuno:    { down: 0.765, up: 0.779 },
    reze:    { down: 0.772, up: 0.779 },
    zerotwo: { down: 0.779, up: 0.787 },
    lucy:    { down: 0.765, up: 0.757 },
    santa:   { down: 0.779, up: 0.794 },
  };

  class HouseScene extends Phaser.Scene {
    constructor(callbacks) {
      super('HouseScene');
      this.callbacks = callbacks || {};
      this.joyInput = { x: 0, y: 0 };
      this.isPaused = false;
      this.dialogueOpen = false;
      this.lightsOn = true;
      this.fireStrong = true;
      this.playerState = 'IDLE';
      this.isSitting = false;
      this.currentSeat = null;
      this.isStandingFromIntro = false;
      this.isSleeping = false;
      this.lastRoom = '';
      this.facing = 'down';
      this.walkPhase = 0;
      this.stepTimer = 0;
      this.idleTimer = 0;
      this.usagiState = 'follow';
      this.usagiStateTimer = 0;
      this.usagiWanderTarget = null;
      this.usagiAnimState = 'idle_standing';
      this.yanaAnimState = 'idle_standing';
      this.charAnimTimers = new Map();
      this.charAnimTweens = new Map();
      this.charBaseScales = new Map();
      this.dialogCounters = { usagi: 0, yuno: 0, reze: 0, zerotwo: 0, santa: 0, lucy: 0 };
      this.nearestInteract = null;
      this.occupiedSeats = new Set();

      this.lightSprites = [];
      this.fairyLights = [];
      this.windowSnow = [];
      this.fireFlames = [];
      this.fireEmbers = [];
      this.steamParticles = [];
      this.interactRing = null;
      this.solidRects = [];
      this.chairRects = [];
      this.eventMovers = [];
      this.waitingForStart = true;
      this.startLayer = null;
      this.startSnow = [];
      this.interactables = [];
      this.npcs = {};
      this.santaNpc = null;
      this.pathfinder = null;
      this.santaPresent = false;
      this.specialGiftSprite = null;
      this.specialGiftOpenSprite = null;
      this.specialGiftGlow = null;
      this.keepsakeMat = null;
      this.keepsakeGlobeSprite = null;
      this.keepsakeLetterSprite = null;
      this.keepsakeGlow = null;
      this.giftSparkleTimer = 0;
      this.cursors = null;
      this.wasd = null;
      this.cinematic = null;
      this.santaEvent = null;
      this.dinnerEvent = null;
      this.dinnerGlow = null;
      this.dinnerSparkleTimer = 0;
      this.sleepOverlay = null;
      this.darkOverlay = null;
      this.baseZoom = 1.12;
      this.isCloseUp = false;
      this.zoomLockedByEvent = false;
      this.celebrationReactions = [];
      this.celebrationTimers = [];
      this.celebrationParticles = [];
    }

    preload() {
      const { PORTRAITS } = window.XmasApp;

      this.load.on('progress', (val) => {
        this.callbacks.onLoadProgress?.(Math.round(val * 100));
      });
      this.load.on('loaderror', (file) => {
        if (file && file.key) {
          console.warn('Could not load asset:', file.key, file.src);
        }
      });

      SPRITE_FILES.forEach((key) => {
        this.load.image(key, `./assets/sprites/${key}.png`);
      });

      Object.entries(PORTRAITS).forEach(([key, url]) => {
        this.load.image(`portrait_${key}`, url);
      });

      this.load.image('prop_special_gift', './assets/props/special_gift.png');
      this.load.image('prop_santa_bag', './assets/props/santa_bag.png');
      this.load.image('prop_snow_globe', './assets/props/snow_globe.png');
    }

    create() {
      const {
        generateHouseTextures,
        HousePathfinder,
        CinematicController,
        SantaEventController,
        ChristmasDinnerController,
      } = window.XmasApp;

      generateHouseTextures(this);
      this.createAnimations();
      this.buildHouseMap();
      this.pathfinder = new HousePathfinder(this.solidRects);

      this.cinematic = new CinematicController(this, this.callbacks);
      this.santaEvent = new SantaEventController(this, this.callbacks);
      this.dinnerEvent = new ChristmasDinnerController(this, this.callbacks);

      this.buildSpecialGift();
      this.buildDinnerIndicator();
      this.buildCharacters();
      this.buildAtmosphere();
      this.buildLighting();
      this.buildControls();
      this.setupCamera();

      this.scale.on('resize', this.handleResize, this);

      this.syncGiftBoxState();
      this.restoreSavedProgress();

      this.showStartScreen();
      this.callbacks.onReady?.();
    }

    loadProgress() {
      const defaults = {
        version: 1,
        santaCompleted: false,
        letterRevealed: false,
        dinnerUnlocked: false,
        dinnerCompleted: false,
      };
      try {
        const raw = window.localStorage.getItem(LETTER_STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return defaults;
        return {
          version: 1,
          santaCompleted: Boolean(parsed.santaCompleted),
          letterRevealed: Boolean(parsed.letterRevealed),
          dinnerUnlocked: Boolean(parsed.dinnerUnlocked),
          dinnerCompleted: Boolean(parsed.dinnerCompleted),
        };
      } catch {
        return defaults;
      }
    }

    saveProgress(patch) {
      const next = { ...this.loadProgress(), ...(patch || {}), version: 1 };
      try {
        window.localStorage.setItem(LETTER_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota or private-mode errors safely
      }
      return next;
    }

    restoreSavedProgress() {
      // Every fresh load/reload begins with the Christmas box CLOSED, zero contents visible,
      // Santa Claus event NOT yet triggered, and Christmas Dinner LOCKED until Santa finishes.
      if (this.santaEvent) {
        this.santaEvent.state = 'AVAILABLE';
        this.santaEvent.giftOpened = false;
        this.santaEvent.contentsRevealed = false;
      }
      if (this.dinnerEvent) {
        this.dinnerEvent.state = 'LOCKED';
      }
      this.syncGiftBoxState();
      this.syncDinnerIndicator(false);
      this.callbacks.onSantaEventState?.('AVAILABLE');
      this.callbacks.onDinnerStateChange?.('LOCKED');
    }

    // Dedicated sitting sprites (*_sit_down.png / *_sit_up.png) are loaded directly from ./assets/sprites/.
    // Standing sprites are NEVER sliced or reused as sitting poses.

    createAnimations() {
      const mk = (key, frames, rate, repeat = -1) => {
        if (this.anims.exists(key)) return;
        const valid = frames.filter((f) => this.textures.exists(f));
        if (!valid.length) return;
        this.anims.create({
          key,
          frames: valid.map((f) => ({ key: f })),
          frameRate: rate,
          repeat,
        });
      };

      // YANA
      mk('yana_idle_down', ['yana_front'], 1);
      mk('yana_idle_up', ['yana_back'], 1);
      mk('yana_idle_side', ['yana_w_side2'], 1);
      mk('yana_sit_down', ['yana_sit_down'], 1);
      mk('yana_sit_up', ['yana_sit_up'], 1);
      mk('yana_walk_down', ['yana_front', 'yana_w_front'], 6.5);
      mk('yana_walk_up', ['yana_back', 'yana_w_back'], 6.5);
      mk('yana_walk_side', ['yana_w_side1', 'yana_w_side2'], 6.5);

      // YUNO
      mk('yuno_idle_down', ['yuno_front'], 1);
      mk('yuno_idle_up', ['yuno_back'], 1);
      mk('yuno_idle_side', ['yuno_side1'], 1);
      mk('yuno_sit_down', ['yuno_sit_down'], 1);
      mk('yuno_sit_up', ['yuno_sit_up'], 1);
      mk('yuno_walk_down', ['yuno_front', 'yuno_w_front'], 6);
      mk('yuno_walk_up', ['yuno_w_back1', 'yuno_w_back2'], 6);
      mk('yuno_walk_side', ['yuno_side1', 'yuno_w_side1'], 6);

      // REZE
      mk('reze_idle_down', ['reze_front'], 1);
      mk('reze_happy_down', ['reze_happy'], 1);
      mk('reze_idle_up', ['reze_back'], 1);
      mk('reze_idle_side', ['reze_w_side1'], 1);
      mk('reze_sit_down', ['reze_sit_down'], 1);
      mk('reze_sit_up', ['reze_sit_up'], 1);
      mk('reze_walk_down', ['reze_front', 'reze_w_front'], 6.2);
      mk('reze_walk_up', ['reze_back', 'reze_w_back'], 6.2);
      mk('reze_walk_side', ['reze_w_side_f0', 'reze_w_side_f1', 'reze_w_side_f2', 'reze_w_side_f3'], 7.2);

      // ZERO TWO
      mk('zerotwo_idle_down', ['zerotwo_front'], 1);
      mk('zerotwo_happy_down', ['zerotwo_happy'], 1);
      mk('zerotwo_idle_up', ['zerotwo_w_back'], 1);
      mk('zerotwo_idle_side', ['zerotwo_w_side1'], 1);
      mk('zerotwo_sit_down', ['zerotwo_sit_down'], 1);
      mk('zerotwo_sit_up', ['zerotwo_sit_up'], 1);
      mk('zerotwo_walk_down', ['zerotwo_front', 'zerotwo_pose1', 'zerotwo_smile'], 4.5);
      mk('zerotwo_walk_up', ['zerotwo_w_back', 'zerotwo_w_back'], 5);
      mk('zerotwo_walk_side', ['zerotwo_w_side1', 'zerotwo_w_side2', 'zerotwo_w_side3'], 6.5);

      // USAGI — clean verified frames ONLY (no warped/flickering happy/bounce/wink/sing/roll/jump)
      mk('usagi_idle_standing', ['usagi_front'], 1);
      mk('usagi_idle_sitting', ['usagi_cheer'], 1);
      mk('usagi_sitting_transition', ['usagi_front', 'usagi_cheer'], 9, 0);
      mk('usagi_standing_transition', ['usagi_cheer', 'usagi_front'], 9, 0);
      mk('usagi_idle', ['usagi_front'], 1);
      mk('usagi_sit_down', ['usagi_cheer'], 1);
      mk('usagi_sit_up', ['usagi_back'], 1);
      mk('usagi_side', ['usagi_side'], 1);
      mk('usagi_back', ['usagi_back'], 1);
      mk('usagi_hop', ['usagi_hop1', 'usagi_hop2'], 6.0);
      mk('usagi_sleep', ['usagi_sleep'], 1);
      mk('usagi_curious', ['usagi_curious'], 1);
      mk('usagi_cheer', ['usagi_cheer'], 1);

      // SANTA KLAUS — uses chairless generated santa_sit_down / santa_sit_up (NO extra chair sprite!)
      mk('santa_idle_down', ['santa_front'], 1);
      mk('santa_idle_up', ['santa_back'], 1);
      mk('santa_idle_side', ['santa_side'], 1);
      mk('santa_idle_front', ['santa_idle'], 1);
      mk('santa_idle_sack', ['santa_sack'], 1);
      mk('santa_walk_down', ['santa_front', 'santa_idle'], 3.2);
      mk('santa_walk_up', ['santa_back'], 1);
      mk('santa_walk_side', ['santa_walk1', 'santa_walk2', 'santa_walk3', 'santa_walk2'], 6.2);
      mk('santa_walk_sack', ['santa_sack', 'santa_sack_run'], 5.2);
      mk('santa_sit_down', ['santa_sit_down'], 1);
      mk('santa_sit_up', ['santa_sit_up'], 1);
      mk('santa_sit_pose', ['santa_sit_down'], 1);
      mk('santa_kneel_pose', ['santa_kneel'], 1);
      mk('santa_wave_pose', ['santa_wave'], 1);
      mk('santa_hum_pose', ['santa_hum'], 1);
      mk('santa_curious_pose', ['santa_curious'], 1);
      mk('santa_sparkle_pose', ['santa_sparkle'], 1);
      mk('santa_shy_pose', ['santa_shy'], 1);

      // LUCY
      mk('lucy_idle_down', ['lucy_front'], 1);
      mk('lucy_idle_up', ['lucy_back'], 1);
      mk('lucy_idle_side', ['lucy_side'], 1);
      mk('lucy_sit_down', ['lucy_sit_down'], 1);
      mk('lucy_sit_up', ['lucy_sit_up'], 1);
      mk('lucy_walk_down', ['lucy_w_down0', 'lucy_w_down1', 'lucy_w_down2', 'lucy_w_down3'], 7.0);
      mk('lucy_walk_up', ['lucy_w_up0', 'lucy_w_up1', 'lucy_w_up2', 'lucy_w_up3'], 7.0);
      mk('lucy_walk_side', ['lucy_w_side0', 'lucy_w_side1', 'lucy_w_side2', 'lucy_w_side3'], 7.2);
    // Explicit 4-state animation registrations for every human character
      ['yana', 'yuno', 'reze', 'zerotwo', 'lucy', 'santa'].forEach((k) => {
        mk(`${k}_idle_standing`, [`${k}_front`], 1);
        mk(`${k}_idle_sitting`, [`${k}_sit_down`], 1);
        mk(`${k}_sitting_transition`, [`${k}_front`, `${k}_sit_down`], 10, 0);
        mk(`${k}_standing_transition`, [`${k}_sit_down`, `${k}_front`], 10, 0);
      });
    }

    getCharBaseScale(sprite) {
      if (!sprite) return { x: 0.54, y: 0.54 };
      if (!this.charBaseScales.has(sprite)) {
        this.charBaseScales.set(sprite, { x: sprite.scaleX || 0.54, y: sprite.scaleY || 0.54 });
      }
      return this.charBaseScales.get(sprite);
    }

    clearCharAnimTransition(sprite) {
      if (!sprite) return;
      const oldTimer = this.charAnimTimers.get(sprite);
      if (oldTimer) {
        oldTimer.remove(false);
        this.charAnimTimers.delete(sprite);
      }
      const oldTween = this.charAnimTweens.get(sprite);
      if (oldTween) {
        oldTween.stop();
        this.charAnimTweens.delete(sprite);
      }
    }

    getCharSitOriginY(charKey, facing) {
      if (charKey === 'usagi') return 0.95;
      const entry = CHAR_HIP_ORIGIN_Y[charKey];
      if (!entry) return 0.77;
      return facing === 'up' ? entry.up : entry.down;
    }

    // Unified 4-state animation manager:
    //   'idle_standing' | 'idle_sitting' | 'sitting_transition' | 'standing_transition'
    setCharAnimState(sprite, charKey, nextState, facing = 'down', opts = {}) {
      if (!sprite || !sprite.active) return;
      const base = this.getCharBaseScale(sprite);
      const isUp = facing === 'up';
      const standOriginY = charKey === 'usagi' ? 0.95 : 0.96;
      const sitOriginY = this.getCharSitOriginY(charKey, facing);
      const setRecorded = (val) => {
        if (charKey === 'yana') this.yanaAnimState = val;
        else if (charKey === 'usagi') this.usagiAnimState = val;
        else if (charKey === 'santa' && this.santaNpc) this.santaNpc.animState = val;
        else if (this.npcs?.[charKey]) this.npcs[charKey].animState = val;
        sprite.setData?.('animState', val);
      };

      const currentState = sprite.getData?.('animState') || null;
      const currentFacing = sprite.getData?.('animFacing') || null;
      if (
        !opts.force &&
        currentState === nextState &&
        currentFacing === facing &&
        (nextState === 'idle_standing' || nextState === 'idle_sitting')
      ) {
        return;
      }

      this.clearCharAnimTransition(sprite);
      sprite.setData?.('animFacing', facing);
      setRecorded(nextState);
      sprite.setRotation(0);
      if (sprite.anims) sprite.anims.timeScale = 1;

      if (nextState === 'idle_standing') {
        sprite.setOrigin(0.5, standOriginY);
        sprite.setScale(base.x, base.y);
        if (charKey === 'usagi') {
          if (facing === 'up') {
            sprite.setFlipX(false).play('usagi_back', true);
          } else if (facing === 'left' || facing === 'right') {
            sprite.setFlipX(facing === 'right').play('usagi_side', true);
          } else {
            sprite.setFlipX(false).play('usagi_idle_standing', true);
          }
        } else {
          this.playCharIdleAnim(sprite, charKey, facing);
        }
        return;
      }

      if (nextState === 'idle_sitting') {
        sprite.setOrigin(0.5, sitOriginY);
        sprite.setScale(base.x, base.y);
        if (charKey === 'usagi') {
          sprite.setFlipX(facing === 'right').play(isUp ? 'usagi_sit_up' : 'usagi_idle_sitting', true);
        } else {
          this.playCharSitAnim(sprite, charKey, facing);
        }
        return;
      }

      if (nextState === 'sitting_transition') {
        const sitKey = isUp ? `${charKey}_sit_up` : `${charKey}_sit_down`;
        const standKey = isUp ? `${charKey}_idle_up` : `${charKey}_idle_down`;
        sprite.setFlipX(charKey === 'usagi' ? facing === 'right' : false);
        sprite.setOrigin(0.5, sitOriginY);
        if (this.anims.exists(charKey === 'usagi' ? 'usagi_idle_standing' : standKey)) {
          sprite.play(charKey === 'usagi' ? 'usagi_idle_standing' : standKey, true);
        }
        const tw = this.tweens.add({
          targets: sprite,
          scaleX: base.x * 1.04,
          scaleY: base.y * 0.92,
          duration: 105,
          ease: 'Sine.easeIn',
          onComplete: () => {
            if (!sprite.active) return;
            sprite.setOrigin(0.5, sitOriginY);
            if (this.anims.exists(sitKey)) {
              sprite.play(sitKey, true);
            } else {
              this.playCharSitAnim(sprite, charKey, facing);
            }
            const settleTw = this.tweens.add({
              targets: sprite,
              scaleX: base.x,
              scaleY: base.y,
              duration: 145,
              ease: 'Sine.easeOut',
              onComplete: () => {
                this.charAnimTweens.delete(sprite);
                setRecorded('idle_sitting');
                if (opts.onComplete) opts.onComplete();
              },
            });
            this.charAnimTweens.set(sprite, settleTw);
          },
        });
        this.charAnimTweens.set(sprite, tw);
        return;
      }

      if (nextState === 'standing_transition') {
        const sitKey = isUp ? `${charKey}_sit_up` : `${charKey}_sit_down`;
        sprite.setFlipX(charKey === 'usagi' ? facing === 'right' : false);
        sprite.setOrigin(0.5, standOriginY);
        if (this.anims.exists(sitKey)) {
          sprite.play(sitKey, true);
        }
        const tw = this.tweens.add({
          targets: sprite,
          scaleX: base.x * 1.03,
          scaleY: base.y * 0.93,
          duration: 90,
          ease: 'Sine.easeIn',
          onComplete: () => {
            if (!sprite.active) return;
            sprite.setOrigin(0.5, standOriginY);
            if (charKey === 'usagi') {
              sprite.play(isUp ? 'usagi_back' : 'usagi_idle_standing', true);
            } else {
              this.playCharIdleAnim(sprite, charKey, facing);
            }
            const riseTw = this.tweens.add({
              targets: sprite,
              scaleX: base.x,
              scaleY: base.y,
              duration: 125,
              ease: 'Sine.easeOut',
              onComplete: () => {
                this.charAnimTweens.delete(sprite);
                setRecorded('idle_standing');
                if (opts.onComplete) opts.onComplete();
              },
            });
            this.charAnimTweens.set(sprite, riseTw);
          },
        });
        this.charAnimTweens.set(sprite, tw);
      }
    }

    playCharIdleAnim(sprite, charKey, facing) {
      const f = facing || 'down';
      sprite.setRotation(0);
      if (sprite.anims) sprite.anims.timeScale = 1;
      if (charKey === 'usagi') {
        sprite.setFlipX(f === 'right');
        const key = f === 'up' ? 'usagi_back' : (f === 'left' || f === 'right') ? 'usagi_side' : 'usagi_idle_standing';
        if (sprite.anims?.currentAnim?.key !== key) sprite.play(key, true);
        return;
      }
      if (f === 'up') {
        sprite.setFlipX(false);
        sprite.play(`${charKey}_idle_up`, true);
      } else if (f === 'left') {
        sprite.setFlipX(!SIDE_FACES_LEFT[charKey]);
        sprite.play(`${charKey}_idle_side`, true);
      } else if (f === 'right') {
        sprite.setFlipX(SIDE_FACES_LEFT[charKey]);
        sprite.play(`${charKey}_idle_side`, true);
      } else {
        sprite.setFlipX(false);
        sprite.play(`${charKey}_idle_down`, true);
      }
    }

    playCharWalkAnim(sprite, charKey, facing) {
      const f = facing || 'down';
      if (f === 'up') {
        sprite.setFlipX(false);
        sprite.play(`${charKey}_walk_up`, true);
      } else if (f === 'left') {
        sprite.setFlipX(!SIDE_FACES_LEFT[charKey]);
        sprite.play(`${charKey}_walk_side`, true);
      } else if (f === 'right') {
        sprite.setFlipX(SIDE_FACES_LEFT[charKey]);
        sprite.play(`${charKey}_walk_side`, true);
      } else {
        sprite.setFlipX(false);
        sprite.play(`${charKey}_walk_down`, true);
      }
    }

    playCharSitAnim(sprite, charKey, facing) {
      sprite.setRotation(0);
      if (charKey === 'usagi') {
        sprite.setFlipX(facing === 'right');
        const key = facing === 'up' ? 'usagi_sit_up' : 'usagi_idle_sitting';
        if (sprite.anims?.currentAnim?.key !== key) sprite.play(key, true);
        return;
      }
      sprite.setFlipX(false);
      const animKey = facing === 'up' ? `${charKey}_sit_up` : `${charKey}_sit_down`;
      if (this.anims.exists(animKey)) {
        if (sprite.anims?.currentAnim?.key !== animKey) sprite.play(animKey, true);
      } else {
        this.playCharIdleAnim(sprite, charKey, facing);
      }
    }

    buildHouseMap() {
      const {
        TILE, MAP_COLS, MAP_ROWS, WORLD_W, WORLD_H,
        ROOMS, DOORWAYS, TOP_WALLS_X, WINDOWS, RUGS, FURNITURE, buildWallColliders,
      } = window.XmasApp;

      this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 0x100c18).setDepth(-100);

      ROOMS.forEach((room) => {
        const texKey = `tile_${room.floor}`;
        const safeKey = this.textures.exists(texKey) ? texKey : 'tile_wood_honey';
        for (let ty = room.y; ty < room.y + room.h; ty++) {
          for (let tx = room.x; tx < room.x + room.w; tx++) {
            this.add.image(tx * TILE + TILE / 2, ty * TILE + TILE / 2, safeKey).setDepth(0);
          }
        }
        if (room.id === 'living' || room.id === 'dining') {
          for (let tx = room.x; tx < room.x + room.w; tx++) {
            this.add.image(tx * TILE + TILE / 2, 10 * TILE + TILE / 2, safeKey).setDepth(0);
          }
        }
      });

      const wallTop = (x, y) => this.add.image(x * TILE + 16, y * TILE + 16, 'tile_wall_top').setDepth(2);
      const wallFace = (x, y, bath = false) =>
        this.add.image(x * TILE + 16, y * TILE + 16, bath ? 'tile_wall_bath' : 'tile_wall_face').setDepth(3);

      for (let tx = 0; tx < MAP_COLS; tx++) {
        wallTop(tx, 0);
        wallFace(tx, 1, tx >= 25 && tx < 35);
      }
      for (let tx = 0; tx < MAP_COLS; tx++) {
        wallTop(tx, MAP_ROWS - 1);
      }
      for (let ty = 1; ty < MAP_ROWS - 1; ty++) {
        wallTop(0, ty);
        wallTop(MAP_COLS - 1, ty);
      }

      TOP_WALLS_X.forEach((wx) => {
        for (let ty = 1; ty <= 10; ty++) {
          wallTop(wx, ty);
        }
      });

      const isDoor = (tx) => DOORWAYS.some((d) => tx >= d.x && tx < d.x + d.w);
      for (let tx = 1; tx < MAP_COLS - 1; tx++) {
        if (!isDoor(tx)) {
          wallFace(tx, 10, false);
        } else {
          this.add.rectangle(tx * TILE + 16, 10 * TILE + 16, TILE, TILE, 0x7e4e31).setDepth(1);
          this.add.rectangle(tx * TILE + 16, 10 * TILE + 16, TILE, 4, 0x573320).setDepth(1);
        }
      }

      DOORWAYS.forEach((d) => {
        const cx = (d.x + d.w / 2) * TILE;
        this.add.rectangle(cx, 10 * TILE - 1, d.w * TILE + 10, 6, 0x265e41).setDepth(12);
        this.add.rectangle(cx, 10 * TILE + 2, d.w * TILE + 4, 2, 0xe8c46b).setDepth(13);
      });

      WINDOWS.forEach((w) => {
        const wx = (w.x + w.w / 2) * TILE;
        const wy = w.side === 'bottom' ? w.y * TILE + 16 : 1 * TILE - 2;
        const key = w.side === 'bottom' ? 'furn_window_bottom' : 'furn_window_snow';
        const img = this.add.image(wx, wy, key).setDepth(w.side === 'bottom' ? 999 : 6);
        img.setDisplaySize(w.w * TILE, w.side === 'bottom' ? 28 : 60);

        this.interactables.push({
          id: w.id,
          x: wx,
          y: w.side === 'bottom' ? (w.y - 0.6) * TILE : 2.3 * TILE,
          dist: 66,
          label: 'Look Out',
          icon: 'snow',
          dialogKey: w.dialogKey,
        });

        if (w.side !== 'bottom') {
          for (let i = 0; i < 6; i++) {
            const fl = this.add.image(
              wx - (w.w * TILE) / 2 + 12 + Math.random() * (w.w * TILE - 24),
              wy - 20 + Math.random() * 40,
              'fx_snow'
            ).setDepth(7).setScale(0.55).setAlpha(0.85);
            this.windowSnow.push({
              sprite: fl,
              minX: wx - (w.w * TILE) / 2 + 10,
              maxX: wx + (w.w * TILE) / 2 - 10,
              minY: wy - 22,
              maxY: wy + 18,
              speed: 14 + Math.random() * 14,
            });
          }
        }
      });

      RUGS.forEach((rug) => {
        this.add.image((rug.x + rug.w / 2) * TILE, (rug.y + rug.h / 2) * TILE, rug.texture)
          .setDisplaySize(rug.w * TILE, rug.h * TILE)
          .setDepth(2);
      });

      this.solidRects = buildWallColliders();

      FURNITURE.forEach((f) => {
        const fx = f.x * TILE;
        const fy = f.y * TILE;
        const fw = f.w * TILE;
        const fh = f.h * TILE;
        const sp = this.add.image(fx + fw / 2, fy + fh, f.texture)
          .setOrigin(0.5, 1)
          .setDisplaySize(fw, fh);

        if (f.texture === 'furn_doormat' || f.texture === 'furn_usagi_bed') {
          sp.setDepth(4);
        } else if (f.seatLayer === 'chair_north') {
          sp.setDepth(fy + fh - 20);
        } else if (f.seatLayer === 'chair_south') {
          // Place seat cushion behind seated characters, and draw wooden backrest rail in front
          sp.setDepth(fy + fh - 24);
          if (this.textures.exists('furn_chair_back_rail')) {
            this.add.image(fx + fw / 2, fy + fh, 'furn_chair_back_rail')
              .setOrigin(0.5, 1)
              .setDisplaySize(fw, fh)
              .setDepth(fy + fh + 10);
          }
        } else if (f.seatLayer === 'sofa' || f.seatLayer === 'armchair') {
          sp.setDepth(fy + fh - 18);
        } else if (f.texture === 'furn_switch') {
          sp.setDepth(8);
        } else {
          sp.setDepth(fy + fh);
        }

        if (f.solid) {
          const padT = f.padTop || Math.min(20, fh * 0.34);
          const padB = f.padBottom || 0;
          this.solidRects.push({
            x: fx + 4,
            y: fy + padT,
            w: fw - 8,
            h: Math.max(12, fh - padT - padB),
          });
        } else if (f.seatLayer === 'chair_north' || f.seatLayer === 'chair_south') {
          const chairRect = {
            x: fx + 2,
            y: fy + 4,
            w: fw - 4,
            h: fh - 6,
          };
          this.chairRects.push(chairRect);
          this.solidRects.push(chairRect);
        }

        if (f.interact) {
          this.interactables.push({
            id: f.id,
            x: fx + fw / 2,
            y: fy + fh / 2 + (f.interact.action === 'sit' ? 6 : 12),
            dist: f.interact.dist || 68,
            label: f.interact.label,
            icon: f.interact.icon,
            action: f.interact.action,
            seat: f.interact.seat,
            dialogKey: f.interact.dialogKey,
          });
        }
      });

      this.interactRing = this.add.ellipse(0, 0, 38, 16, 0xffd77c, 0.32)
        .setStrokeStyle(2, 0xffe8a3, 0.85)
        .setDepth(5)
        .setVisible(false);
    }

    buildSpecialGift() {
      const { SPECIAL_GIFT_POS, KEEPSAKE_GLOBE_POS, KEEPSAKE_LETTER_POS, TILE, christmasAudio } = window.XmasApp;
      const gx = SPECIAL_GIFT_POS.x;
      const gy = SPECIAL_GIFT_POS.y;

      this.specialGiftGlow = this.add.image(gx, gy - 16, 'glow_radial')
        .setTint(0xffd26a)
        .setDisplaySize(92, 92)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.45)
        .setDepth(gy - 2)
        .setVisible(true);

      this.specialGiftSprite = this.add.image(gx, gy, 'prop_special_gift')
        .setOrigin(0.5, 0.92)
        .setScale(0.32)
        .setDepth(gy)
        .setVisible(true)
        .setInteractive(new Phaser.Geom.Rectangle(-16, -16, 181, 186), Phaser.Geom.Rectangle.Contains);
      this.specialGiftSprite.input.cursor = 'pointer';

      this.specialGiftSprite.on('pointerdown', () => {
        if (this.waitingForStart || this.cinematic?.active || this.isPaused || this.dialogueOpen) return;
        if (!this.santaEvent?.canPrompt()) return;
        christmasAudio.unlock();
        christmasAudio.playChime(783.99);
        this.santaEvent.requestConfirmation();
      });

      this.specialGiftOpenSprite = this.add.image(6.55 * TILE, 15.52 * TILE, 'prop_special_gift_open')
        .setOrigin(0.5, 0.9)
        .setScale(0.95)
        .setDepth(15.52 * TILE)
        .setVisible(false);

      this.interactables.push({
        id: 'special_santa_gift',
        x: gx,
        y: gy - 6,
        dist: 80,
        label: 'Christmas Surprise',
        icon: 'gift',
        action: 'santa_surprise',
        priority: 1,
      });

      const matX = (KEEPSAKE_GLOBE_POS.x + KEEPSAKE_LETTER_POS.x) / 2;
      const matY = KEEPSAKE_LETTER_POS.y + 1;
      this.keepsakeMat = this.add.image(matX, matY, 'prop_keepsake_mat')
        .setOrigin(0.5, 0.85)
        .setDepth(matY - 12)
        .setVisible(false);

      this.keepsakeGlow = this.add.image(matX, matY - 14, 'glow_radial')
        .setTint(0xffdf94)
        .setDisplaySize(102, 102)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.34)
        .setDepth(matY - 10)
        .setVisible(false);

      this.keepsakeGlobeSprite = this.add.image(KEEPSAKE_GLOBE_POS.x, KEEPSAKE_GLOBE_POS.y, 'prop_snow_globe')
        .setOrigin(0.5, 0.92)
        .setScale(0.145)
        .setDepth(KEEPSAKE_GLOBE_POS.y)
        .setVisible(false)
        .setInteractive(new Phaser.Geom.Rectangle(-24, -24, 236, 274), Phaser.Geom.Rectangle.Contains);
      this.keepsakeGlobeSprite.input.cursor = 'pointer';
      this.keepsakeGlobeSprite.on('pointerdown', () => {
        if (this.waitingForStart || this.cinematic?.active || this.isPaused || this.dialogueOpen) return;
        if (!this.santaEvent?.areContentsRevealed() || this.santaEvent?.isPlaying()) return;
        this.openSnowGlobeKeepsake();
      });

      this.keepsakeLetterSprite = this.add.image(KEEPSAKE_LETTER_POS.x, KEEPSAKE_LETTER_POS.y, 'prop_christmas_letter')
        .setOrigin(0.5, 0.88)
        .setScale(1.18)
        .setDepth(KEEPSAKE_LETTER_POS.y + 1)
        .setVisible(false)
        .setInteractive(new Phaser.Geom.Rectangle(-14, -18, 54, 48), Phaser.Geom.Rectangle.Contains);
      this.keepsakeLetterSprite.input.cursor = 'pointer';
      this.keepsakeLetterSprite.on('pointerdown', () => {
        if (this.waitingForStart || this.cinematic?.active || this.isPaused || this.dialogueOpen) return;
        if (!this.santaEvent?.areContentsRevealed() || this.santaEvent?.isPlaying()) return;
        this.openLetterKeepsake();
      });

      this.interactables.push({
        id: 'keepsake_letter',
        x: KEEPSAKE_LETTER_POS.x,
        y: KEEPSAKE_LETTER_POS.y - 4,
        dist: 76,
        label: 'Read Letter',
        icon: 'mail',
        action: 'reopen_letter',
        priority: 1,
      });
      this.interactables.push({
        id: 'keepsake_globe',
        x: KEEPSAKE_GLOBE_POS.x,
        y: KEEPSAKE_GLOBE_POS.y - 4,
        dist: 66,
        label: 'Snow Globe',
        icon: 'sparkles',
        action: 'reopen_snow_globe',
        priority: 1,
      });

      this.syncGiftBoxState();
    }

    buildDinnerIndicator() {
      const { DINING_EVENT_LAYOUT, TILE } = window.XmasApp;
      this.dinnerGlow = this.add.image(
        DINING_EVENT_LAYOUT.tableCenterX,
        DINING_EVENT_LAYOUT.tableCenterY + 2,
        'glow_radial'
      )
        .setTint(0xffd982)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(17.95 * TILE + 4)
        .setScale(0.75)
        .setAlpha(0)
        .setVisible(false);
    }

    syncDinnerIndicator(visible) {
      if (this.dinnerGlow) {
        this.dinnerGlow.setVisible(Boolean(visible));
      }
      const tableItem = this.interactables.find((it) => it.id === 'dining_table');
      if (tableItem) {
        if (visible) {
          tableItem.label = 'Christmas Dinner';
          tableItem.icon = 'sparkles';
          tableItem.dist = 112;
        } else {
          tableItem.label = 'Feast';
          tableItem.icon = 'coffee';
          tableItem.dist = 92;
        }
      }
    }

    finishDinnerEvent() {
      this.dinnerEvent?.finishAndReturnToGameplay();
    }

    syncGiftBoxState() {
      const santaState = this.santaEvent?.state || 'AVAILABLE';
      const eventActiveOrDone = santaState === 'PLAYING' || santaState === 'COMPLETED';
      const canPrompt = Boolean(this.santaEvent?.canPrompt());
      const giftOpen = eventActiveOrDone && Boolean(this.santaEvent?.isGiftOpen());
      const contentsRevealed = eventActiveOrDone && Boolean(this.santaEvent?.areContentsRevealed());
      const isPlaying = santaState === 'PLAYING';

      if (this.specialGiftSprite) {
        this.specialGiftSprite.setVisible(!giftOpen);
        if (this.specialGiftSprite.input) {
          this.specialGiftSprite.input.enabled = canPrompt && !giftOpen && !isPlaying;
        }
      }
      this.specialGiftGlow?.setVisible(!giftOpen);
      this.specialGiftOpenSprite?.setVisible(giftOpen);

      this.keepsakeMat?.setVisible(contentsRevealed);
      this.keepsakeGlow?.setVisible(contentsRevealed);
      if (this.keepsakeGlobeSprite) {
        this.keepsakeGlobeSprite.setVisible(contentsRevealed);
        if (this.keepsakeGlobeSprite.input) {
          this.keepsakeGlobeSprite.input.enabled = contentsRevealed && !isPlaying;
        }
      }
      if (this.keepsakeLetterSprite) {
        this.keepsakeLetterSprite.setVisible(contentsRevealed);
        if (this.keepsakeLetterSprite.input) {
          this.keepsakeLetterSprite.input.enabled = contentsRevealed && !isPlaying;
        }
      }
    }

    markLetterUnlocked() {
      this.saveProgress({ letterRevealed: true });
      this.syncGiftBoxState();
    }

    openLetterKeepsake() {
      const { christmasAudio } = window.XmasApp;
      christmasAudio.unlock();
      christmasAudio.playChime(783.99, 0.14);
      this.setJoystickInput(0, 0);
      this.playerState = 'INTERACTING';
      this.dialogueOpen = true;
      this.callbacks.onLetterOpen?.(true);
    }

    openSnowGlobeKeepsake() {
      const { christmasAudio } = window.XmasApp;
      christmasAudio.unlock();
      christmasAudio.playMagicGlobe();
      this.setJoystickInput(0, 0);
      this.playerState = 'INTERACTING';
      this.dialogueOpen = true;
      this.callbacks.onSnowGlobeKeepsakeOpen?.();
    }

    buildCharacters() {
      const { TILE } = window.XmasApp;
      const addShadow = (x, y, w = 34, h = 12) =>
        this.add.ellipse(x, y, w, h, 0x120a0a, 0.38).setDepth(y - 1);

      const startX = 7.4 * TILE;
      const startY = 18.2 * TILE;
      this.yanaShadow = addShadow(startX, startY, 32, 12);
      this.yana = this.add.sprite(startX, startY, 'yana_front')
        .setOrigin(0.5, 0.96)
        .setScale(0.54)
        .setDepth(startY);
      this.charBaseScales.set(this.yana, { x: 0.54, y: 0.54 });
      this.setCharAnimState(this.yana, 'yana', 'idle_standing', 'down', { force: true });

      this.usagiShadow = addShadow(startX - 42, startY + 8, 26, 10);
      this.usagi = this.add.sprite(startX - 42, startY + 8, 'usagi_front')
        .setOrigin(0.5, 0.95)
        .setScale(0.62)
        .setDepth(startY + 8);
      this.charBaseScales.set(this.usagi, { x: 0.62, y: 0.62 });
      this.setCharAnimState(this.usagi, 'usagi', 'idle_standing', 'down', { force: true });

      this.santaShadow = addShadow(9.9 * TILE, 21.5 * TILE, 36, 13).setVisible(false);
      this.santa = this.add.sprite(9.9 * TILE, 21.5 * TILE, 'santa_idle')
        .setOrigin(0.5, 0.96)
        .setScale(0.56)
        .setVisible(false)
        .setDepth(21.5 * TILE);
      this.santaNpc = {
        key: 'santa',
        name: 'Santa Klaus',
        sprite: this.santa,
        shadow: this.santaShadow,
        facing: 'down',
        state: 'HIDDEN',
        path: [],
        target: null,
        waitTimer: 4800,
        activityIdx: -1,
        sitting: false,
        seatId: null,
        seatDepth: null,
        walkPhase: 0,
        idleActionTimer: 3.2,
      };

      const makeNpc = (key, name, x, y, phaseOffset, scale = 0.54) => {
        const sh = addShadow(x, y, 32, 12);
        const sp = this.add.sprite(x, y, `${key}_front`)
          .setOrigin(0.5, 0.96)
          .setScale(scale)
          .setDepth(y);
        this.charBaseScales.set(sp, { x: scale, y: scale });
        this.setCharAnimState(sp, key, 'idle_standing', 'down', { force: true });
        return {
          key,
          name,
          sprite: sp,
          shadow: sh,
          facing: 'down',
          state: 'IDLE',
          animState: 'idle_standing',
          path: [],
          target: null,
          waitTimer: 1600 + phaseOffset * 1400,
          activityIdx: 0,
          sitting: false,
          seatId: null,
          walkPhase: Math.random() * Math.PI * 2,
          idleActionTimer: 2.5 + Math.random() * 3.5,
        };
      };

      this.npcs = {
        yuno: makeNpc('yuno', 'Yuno', 5.8 * TILE, 17.5 * TILE, 0),
        reze: makeNpc('reze', 'Reze', 16.8 * TILE, 4.4 * TILE, 1),
        zerotwo: makeNpc('zerotwo', 'Zero Two', 13.88 * TILE, 17.08 * TILE, 2),
        lucy: makeNpc('lucy', 'Lucy', 15.6 * TILE, 14.35 * TILE, 3, 0.50),
      };
    }

    buildAtmosphere() {
      const { TILE, MAP_COLS } = window.XmasApp;
      const bulbColors = [0xff6b6b, 0xffdf70, 0x73e8a4, 0x7cc8ff, 0xffb3d1];
      for (let x = 1.6 * TILE; x < (MAP_COLS - 1.5) * TILE; x += 28) {
        const col = bulbColors[Math.floor(x / 28) % bulbColors.length];
        const y = 10.65 * TILE + Math.sin(x * 0.04) * 5;
        const bulb = this.add.circle(x, y, 2.5, col, 0.95).setDepth(15);
        this.fairyLights.push({ sprite: bulb, phase: Math.random() * Math.PI * 2 });
      }
      for (let x = 1.6 * TILE; x < 24 * TILE; x += 36) {
        if (x > 11.4 * TILE && x < 12.6 * TILE) continue;
        const col = bulbColors[Math.floor(x / 36) % bulbColors.length];
        const bulb = this.add.circle(x, 2.02 * TILE + Math.sin(x * 0.05) * 4, 2.4, col, 0.9).setDepth(10);
        this.fairyLights.push({ sprite: bulb, phase: Math.random() * Math.PI * 2 });
      }
      const treePts = [
        [3.6, 12.1], [3.1, 12.7], [4.1, 12.8], [2.8, 13.5], [3.6, 13.4], [4.4, 13.6],
        [2.5, 14.3], [3.3, 14.2], [4.0, 14.4], [4.7, 14.2], [2.9, 14.9], [4.2, 14.9],
      ];
      treePts.forEach(([tx, ty], i) => {
        const bulb = this.add.circle(tx * TILE, ty * TILE, 3.1, bulbColors[i % bulbColors.length], 1).setDepth(16 * TILE);
        this.fairyLights.push({ sprite: bulb, phase: i * 0.7 });
      });

      const fx = 9.9 * TILE;
      const fy = 12.55 * TILE;
      for (let i = 0; i < 6; i++) {
        const col = i % 2 === 0 ? 0xffae42 : i % 3 === 0 ? 0xffe07d : 0xff6233;
        const f = this.add.rectangle(fx - 14 + i * 5.5, fy, 7, 14 + Math.random() * 8, col, 0.92).setDepth(fy + 18);
        this.fireFlames.push({ sprite: f, baseY: fy, baseX: fx - 14 + i * 5.5, phase: i * 1.1 });
      }
      for (let i = 0; i < 8; i++) {
        const e = this.add.rectangle(fx + (Math.random() - 0.5) * 28, fy - Math.random() * 20, 2, 2, 0xffd27a, 0.85)
          .setDepth(fy + 20);
        this.fireEmbers.push({ sprite: e, x0: fx, y0: fy, speed: 18 + Math.random() * 18, phase: Math.random() * 6 });
      }

      const steamSpots = [
        { x: 19.3 * TILE, y: 2.1 * TILE },
        { x: 32.2 * TILE, y: 3.1 * TILE },
      ];
      steamSpots.forEach((s) => {
        for (let i = 0; i < 3; i++) {
          const p = this.add.circle(s.x + (i - 1) * 5, s.y - i * 8, 3.5, 0xfff8ee, 0.25).setDepth(900);
          this.steamParticles.push({ sprite: p, x0: s.x, y0: s.y, phase: i * 2.1 });
        }
      });
    }

    buildLighting() {
      const { WORLD_W, WORLD_H, LIGHT_SOURCES } = window.XmasApp;
      this.darkOverlay = this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 0x16142e, 0.08)
        .setDepth(4000);

      LIGHT_SOURCES.forEach((ls) => {
        const glow = this.add.image(ls.x, ls.y, 'glow_radial')
          .setTint(ls.color)
          .setDisplaySize(ls.r * 2.1, ls.r * 2.1)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(ls.strength * 0.22)
          .setDepth(4001);
        this.lightSprites.push({ sprite: glow, cfg: ls, phase: Math.random() * Math.PI * 2 });
      });

      this.sleepOverlay = this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 600, WORLD_H + 600, 0x0b0e1f, 0)
        .setDepth(5000);
    }

    buildControls() {
      this.cursors = this.input.keyboard?.createCursorKeys() || null;
      this.wasd = this.input.keyboard?.addKeys('W,A,S,D,E,SPACE') || null;
      if (this.input.keyboard) {
        this.input.keyboard.on('keydown-E', () => this.triggerInteract());
        this.input.keyboard.on('keydown-SPACE', () => this.triggerInteract());
        this.input.keyboard.on('keydown-ENTER', () => this.triggerInteract());
      }
    }

    setupCamera() {
      const { WORLD_W, WORLD_H } = window.XmasApp;
      const cam = this.cameras.main;
      cam.setBounds(0, 0, WORLD_W, WORLD_H);
      this.baseZoom = this.getBaseZoom();
      this.isCloseUp = false;
      this.zoomLockedByEvent = false;
      this.cameraFocus = {
        mode: 'follow',
        x: this.yana.x,
        y: this.yana.y - 26,
        zoomMult: 1.0,
        offsetY: 26,
        minMult: 1.0,
      };
      cam.setZoom(this.baseZoom);
      cam.setFollowOffset(0, 26);
      cam.centerOn(this.yana.x, this.yana.y - 26);
    }

    getBaseZoom() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w < 640 && h > w) return 1.06;
      if (w > h && h <= 540) {
        return Math.max(0.88, Math.min(1.06, (h / 410) * 0.96));
      }
      if (Math.min(w, h) < 500) return 0.98;
      if (w >= 1100) return 1.28;
      return 1.12;
    }

    getCloseUpZoom() {
      const w = this.scale.width;
      const h = this.scale.height;
      const factor = (w > h && h <= 540) ? 1.44 : Math.min(w, h) < 480 ? 1.52 : 1.66;
      return Math.min(2.2, this.baseZoom * factor);
    }

    updateCameraZoom(duration = 0) {
      const cam = this.cameras.main;
      if (!cam) return;
      this.baseZoom = this.getBaseZoom();
      if (this.zoomLockedByEvent) return;
      const target = this.isCloseUp ? this.getCloseUpZoom() : this.baseZoom;
      if (duration > 0) {
        cam.zoomTo(target, duration, 'Sine.easeInOut', true);
      } else {
        cam.setZoom(target);
      }
    }

    zoomInCharacter() {
      if (this.waitingForStart || this.isStandingFromIntro || this.cinematic?.active || this.santaEvent?.isPlaying() || this.dinnerEvent?.isPlaying()) return;
      if (this.isCloseUp) return;
      const cam = this.cameras.main;
      this.isCloseUp = true;
      this.baseZoom = this.getBaseZoom();
      cam.startFollow(this.yana, true, 0.12, 0.12);
      cam.setFollowOffset(0, 26);
      cam.zoomTo(this.getCloseUpZoom(), 460, 'Sine.easeInOut', true);
      this.callbacks.onZoomChange?.(true);
    }

    zoomOutCharacter() {
      if (this.waitingForStart || this.isStandingFromIntro || this.cinematic?.active || this.santaEvent?.isPlaying() || this.dinnerEvent?.isPlaying()) return;
      if (!this.isCloseUp) return;
      const cam = this.cameras.main;
      this.isCloseUp = false;
      this.baseZoom = this.getBaseZoom();
      cam.startFollow(this.yana, true, 0.08, 0.08);
      cam.setFollowOffset(0, 26);
      cam.zoomTo(this.baseZoom, 460, 'Sine.easeInOut', true);
      this.callbacks.onZoomChange?.(false);
    }

    setCameraFocusTarget(mode, x, y, zoomMult = 1.0, offsetY = 0, minMult = 1.0) {
      this.cameraFocus = {
        mode: mode || 'follow',
        x: Number.isFinite(x) ? x : (this.yana?.x || 0),
        y: Number.isFinite(y) ? y : (this.yana?.y || 0),
        zoomMult: Number.isFinite(zoomMult) ? zoomMult : 1.0,
        offsetY: Number.isFinite(offsetY) ? offsetY : 0,
        minMult: Number.isFinite(minMult) ? minMult : 1.0,
      };
    }

    getGatheringCameraTarget() {
      const { DINING_EVENT_LAYOUT, TILE } = window.XmasApp;
      const cam = this.cameras.main;
      const w = cam?.width || this.scale.width || 960;
      const h = cam?.height || this.scale.height || 540;
      const gf = DINING_EVENT_LAYOUT.gatheringFocus || {
        x: DINING_EVENT_LAYOUT.tableCenterX,
        y: 19.65 * TILE,
      };
      const isShortLandscape = w > h && h <= 540;
      const base = this.getBaseZoom();
      // Keep all 7 gathering characters comfortably framed with room for bottom dialogue box
      const fitW = (w * 0.86) / 210;
      const fitH = (h * (isShortLandscape ? 0.62 : 0.56)) / 150;
      const desired = Math.min(fitW, fitH);
      const zoom = Math.max(base * 0.9, Math.min(isShortLandscape ? 1.24 : 1.65, desired));
      const offsetY = isShortLandscape ? 14 : 12;
      return { x: gf.x, y: gf.y + offsetY, zoom, offsetY };
    }

    resetCameraZoomImmediate() {
      const cam = this.cameras.main;
      this.baseZoom = this.getBaseZoom();
      this.isCloseUp = false;
      this.zoomLockedByEvent = false;
      this.setCameraFocusTarget('follow', this.yana?.x || 0, (this.yana?.y || 0) - 26, 1.0, 26, 1.0);
      if (cam) {
        cam.zoomEffect?.reset();
        cam.panEffect?.reset();
        cam.setZoom(this.baseZoom);
        cam.setFollowOffset(0, 26);
      }
      this.callbacks.onZoomChange?.(false);
    }

    panCameraToWorld(x, y, duration = 1200, zoomMultiplier = 1.0) {
      const cam = this.cameras.main;
      if (!cam) return;
      this.zoomLockedByEvent = true;
      this.isCloseUp = false;
      this.callbacks.onZoomChange?.(false);
      this.baseZoom = this.getBaseZoom();
      this.setCameraFocusTarget('cinematic', x, y, zoomMultiplier, 0, 0.85);
      cam.stopFollow();
      const targetZoom = Math.min(2.15, Math.max(this.baseZoom * 0.85, this.baseZoom * zoomMultiplier));
      if (duration > 0) {
        cam.pan(x, y, duration, 'Sine.easeInOut', true);
        cam.zoomTo(targetZoom, duration, 'Sine.easeInOut', true);
      } else {
        cam.zoomEffect?.reset();
        cam.panEffect?.reset();
        cam.setZoom(targetZoom);
        cam.centerOn(x, y);
      }
    }

    focusCameraCinematic(x, y, zoomMultiplier = 1.56, duration = 1200) {
      const cam = this.cameras.main;
      if (!cam) return;
      this.zoomLockedByEvent = true;
      this.isCloseUp = false;
      this.callbacks.onZoomChange?.(false);
      this.baseZoom = this.getBaseZoom();
      this.setCameraFocusTarget('cinematic', x, y, zoomMultiplier, 0, 1.12);
      cam.stopFollow();
      const targetZoom = Math.min(2.15, Math.max(this.baseZoom * 1.12, this.baseZoom * zoomMultiplier));
      if (duration > 0) {
        cam.pan(x, y, duration, 'Sine.easeInOut', true);
        cam.zoomTo(targetZoom, duration, 'Sine.easeInOut', true);
      } else {
        cam.zoomEffect?.reset();
        cam.panEffect?.reset();
        cam.setZoom(targetZoom);
        cam.centerOn(x, y);
      }
    }

    returnCameraFromCinematic(duration = 1100) {
      const cam = this.cameras.main;
      if (!cam) return;
      this.zoomLockedByEvent = false;
      this.isCloseUp = false;
      this.callbacks.onZoomChange?.(false);
      this.baseZoom = this.getBaseZoom();
      this.setCameraFocusTarget('follow', this.yana.x, this.yana.y - 26, 1.0, 26, 1.0);
      cam.pan(this.yana.x, this.yana.y - 26, duration, 'Sine.easeInOut', true);
      cam.zoomTo(this.baseZoom, duration, 'Sine.easeInOut', true);
      this.time.delayedCall(duration, () => {
        if (!this.zoomLockedByEvent && !this.santaEvent?.isPlaying() && !this.dinnerEvent?.isPlaying()) {
          cam.setFollowOffset(0, 26);
          cam.startFollow(this.yana, true, 0.08, 0.08);
        }
      });
    }

    handleResize(arg) {
      const cam = this.cameras?.main;
      if (!cam) return;
      const smooth = arg !== false;
      const dur = smooth ? 260 : 0;
      const w = cam.width || this.scale.width || 960;
      const h = cam.height || this.scale.height || 540;
      const { WORLD_W, WORLD_H, DINING_EVENT_LAYOUT } = window.XmasApp;

      cam.setBounds(0, 0, WORLD_W, WORLD_H);
      this.baseZoom = this.getBaseZoom();

      // Keep Start Screen cottage backdrop scaled & centered cleanly on orientation change
      if (this.waitingForStart && this.startLayer?.active) {
        if (this.startBg?.active) {
          this.startBg.setPosition(w / 2, h / 2).setSize(w * 2.5, h * 2.5);
        }
        if (this.startImg?.active) {
          const coverScale = Math.max(w / 640, h / 420) * 1.08;
          this.startImg.setPosition(w / 2, h / 2).setScale(coverScale);
        }
      }

      // Opening Cinematic: smoothly reframe active stage without restarting timeline
      if (this.cinematic?.active) {
        this.cinematic.onViewportResize?.(w, h, smooth);
        return;
      }

      const focus = this.cameraFocus || { mode: 'follow', x: this.yana?.x || 0, y: (this.yana?.y || 0) - 26, zoomMult: 1, offsetY: 26, minMult: 1 };

      // Pre-dinner standing gathering scene: keep all 7 standing characters framed
      if (focus.mode === 'gathering') {
        const gt = this.getGatheringCameraTarget();
        cam.stopFollow();
        if (dur > 0) {
          cam.pan(gt.x, gt.y, dur, 'Sine.easeInOut', true);
          cam.zoomTo(gt.zoom, dur, 'Sine.easeInOut', true);
        } else {
          cam.zoomEffect?.reset();
          cam.panEffect?.reset();
          cam.setZoom(gt.zoom);
          cam.centerOn(gt.x, gt.y);
        }
        return;
      }

      // Main dinner table scene: recalculate fit zoom from live viewport dimensions
      if (focus.mode === 'dinner' && this.dinnerEvent?.isPlaying()) {
        const mult = this.dinnerEvent.getDinnerCameraZoom();
        const targetZoom = Math.min(2.15, Math.max(this.baseZoom * 0.75, this.baseZoom * mult));
        const fx = DINING_EVENT_LAYOUT.focusX;
        const fy = DINING_EVENT_LAYOUT.focusY;
        this.cameraFocus.x = fx;
        this.cameraFocus.y = fy;
        this.cameraFocus.zoomMult = mult;
        cam.stopFollow();
        if (dur > 0) {
          cam.pan(fx, fy, dur, 'Sine.easeInOut', true);
          cam.zoomTo(targetZoom, dur, 'Sine.easeInOut', true);
        } else {
          cam.zoomEffect?.reset();
          cam.panEffect?.reset();
          cam.setZoom(targetZoom);
          cam.centerOn(fx, fy);
        }
        return;
      }

      // Any locked cinematic focus (Santa event, dinner call, close-up dialogue shot)
      if (focus.mode === 'cinematic' || this.zoomLockedByEvent) {
        const minMult = Number.isFinite(focus.minMult) ? focus.minMult : 0.85;
        const zoomMult = Number.isFinite(focus.zoomMult) ? focus.zoomMult : 1.0;
        const targetZoom = Math.min(2.15, Math.max(this.baseZoom * minMult, this.baseZoom * zoomMult));
        cam.stopFollow();
        if (dur > 0) {
          cam.pan(focus.x, focus.y, dur, 'Sine.easeInOut', true);
          cam.zoomTo(targetZoom, dur, 'Sine.easeInOut', true);
        } else {
          cam.zoomEffect?.reset();
          cam.panEffect?.reset();
          cam.setZoom(targetZoom);
          cam.centerOn(focus.x, focus.y);
        }
        return;
      }

      // Normal free-roam gameplay: keep Yana centered & smoothly adapt zoom to new aspect ratio
      const targetZoom = this.isCloseUp ? this.getCloseUpZoom() : this.baseZoom;
      if (dur > 0) {
        cam.zoomTo(targetZoom, dur, 'Sine.easeInOut', true);
      } else {
        cam.setZoom(targetZoom);
      }
      if (this.yana?.active) {
        cam.setFollowOffset(0, 26);
        cam.startFollow(this.yana, true, this.isCloseUp ? 0.12 : 0.08, this.isCloseUp ? 0.12 : 0.08);
        if (!smooth) {
          cam.centerOn(this.yana.x, this.yana.y - 26);
        }
      }
    }

    beginPlayableState() {
      const { TILE } = window.XmasApp;
      const cam = this.cameras.main;
      this.occupiedSeats.clear();

      this.yana.setVisible(true).setAlpha(1).setPosition(7.4 * TILE, 18.0 * TILE).setRotation(0);
      this.facing = 'down';
      this.playerState = 'IDLE';
      this.isSitting = false;
      this.currentSeat = null;
      this.isStandingFromIntro = false;
      this.isSleeping = false;
      this.setCharAnimState(this.yana, 'yana', 'idle_standing', 'down', { force: true });

      this.usagi.setPosition(6.1 * TILE, 18.3 * TILE);
      this.setCharAnimState(this.usagi, 'usagi', 'idle_standing', 'down', { force: true });
      this.usagiState = 'follow';

      this.npcs.yuno.sprite.setPosition(5.8 * TILE, 17.5 * TILE);
      this.npcs.yuno.state = 'IDLE';
      this.npcs.yuno.sitting = false;
      this.npcs.yuno.path = [];
      this.npcs.yuno.waitTimer = 1400;
      this.setCharAnimState(this.npcs.yuno.sprite, 'yuno', 'idle_standing', 'left', { force: true });

      this.npcs.reze.sprite.setPosition(16.8 * TILE, 4.4 * TILE);
      this.npcs.reze.state = 'IDLE';
      this.npcs.reze.sitting = false;
      this.npcs.reze.path = [];
      this.npcs.reze.waitTimer = 2600;
      this.setCharAnimState(this.npcs.reze.sprite, 'reze', 'idle_standing', 'up', { force: true });

      this.npcs.zerotwo.sprite.setPosition(13.88 * TILE, 16.88 * TILE);
      this.npcs.zerotwo.state = 'SITTING';
      this.npcs.zerotwo.sitting = true;
      this.npcs.zerotwo.seatId = 'armchair_1';
      this.npcs.zerotwo.seatDepth = 17.2 * TILE;
      this.occupiedSeats.add('armchair_1');
      this.npcs.zerotwo.facing = 'down';
      this.npcs.zerotwo.path = [];
      this.npcs.zerotwo.waitTimer = 5000;
      this.setCharAnimState(this.npcs.zerotwo.sprite, 'zerotwo', 'idle_sitting', 'down', { force: true });

      if (this.npcs.lucy) {
        this.npcs.lucy.sprite.setPosition(15.6 * TILE, 14.35 * TILE);
        this.npcs.lucy.state = 'IDLE';
        this.npcs.lucy.sitting = false;
        this.npcs.lucy.path = [];
        this.npcs.lucy.waitTimer = 4200;
        this.setCharAnimState(this.npcs.lucy.sprite, 'lucy', 'idle_standing', 'down', { force: true });
      }

      // Santa Klaus stays hidden until his official event is triggered by the player.
      this.syncGiftBoxState();

      cam.fadeIn(500, 18, 12, 18);
      this.setCameraFocusTarget('follow', this.yana.x, this.yana.y - 26, 1.0, 26, 1.0);
      cam.startFollow(this.yana, true, 0.08, 0.08);
      this.updateCameraZoom();
      this.callbacks.onGameplayStart?.();
      this.emitRoomLabel();
    }

    showStartScreen() {
      const { christmasAudio } = window.XmasApp;
      this.waitingForStart = true;
      this.destroyStartLayer();
      const cam = this.cameras.main;
      this.startLayer = this.add.container(0, 0).setDepth(9500).setScrollFactor(0);
      const bg = this.add.rectangle(cam.width / 2, cam.height / 2, cam.width * 2.5, cam.height * 2.5, 0x0b1224);
      const img = this.add.image(cam.width / 2, cam.height / 2, 'cinematic_cottage');
      const coverScale = Math.max(cam.width / 640, cam.height / 420) * 1.08;
      img.setScale(coverScale);
      this.startBg = bg;
      this.startImg = img;
      this.startLayer.add([bg, img]);
      this.startSnow = [];
      for (let i = 0; i < 42; i++) {
        const f = this.add.image(Math.random() * cam.width, Math.random() * cam.height, 'fx_snow')
          .setAlpha(0.5 + Math.random() * 0.4)
          .setScale(0.6 + Math.random() * 0.85);
        this.startLayer.add(f);
        this.startSnow.push({ sprite: f, speed: 18 + Math.random() * 28, drift: (Math.random() - 0.5) * 16 });
      }
      christmasAudio.setWinterWind(0.35);
      christmasAudio.setFireProximity(0.0);
      christmasAudio.setMusicWarmth(0.8);
    }

    destroyStartLayer() {
      if (this.startLayer) {
        this.startLayer.destroy(true);
        this.startLayer = null;
        this.startSnow = [];
      }
    }

    startExperience() {
      if (!this.waitingForStart) return;
      this.waitingForStart = false;
      this.destroyStartLayer();
      this.cinematic?.start();
    }

    skipCinematic() {
      if (!this.cinematic?.active) return;
      if (this.cinematic.dinnerSeated) {
        this.beginGameplayFromDining();
        return;
      }
      this.cinematic.stop(false);
    }

    startFromIntroDining() {
      if (this.cinematic?.active) {
        if (this.cinematic.dinnerSeated) {
          this.beginGameplayFromDining();
        } else {
          // Wait/seat cleanly in dining room instead of teleporting back to living room
          this.cinematic.stop(true);
          this.beginGameplayFromDining(true);
        }
        return;
      }
    }

    beginGameplayFromDining(ensureSeated = false) {
      const { DINING_EVENT_LAYOUT, christmasAudio } = window.XmasApp;
      const cam = this.cameras.main;
      const seats = DINING_EVENT_LAYOUT.seats;
      const uCfg = DINING_EVENT_LAYOUT.usagi;

      // Stop intro controller without resetting positions or teleporting to living room!
      if (this.cinematic?.active) {
        this.cinematic.stop(true);
      }
      if (this.cinematic) this.cinematic.dinnerSeated = false;

      // Ensure Yana & companions remain seated in the dining room at their exact chairs
      if (ensureSeated || !this.isSitting || !this.currentSeat) {
        this.occupiedSeats.clear();
        const yanaSeat = seats.yana;
        this.occupiedSeats.add(yanaSeat.seatId);
        this.isSitting = true;
        this.currentSeat = { id: yanaSeat.seatId, ...yanaSeat };
        this.facing = yanaSeat.facing || 'down';
        this.yana.setVisible(true).setAlpha(1).setRotation(0).setPosition(yanaSeat.x, yanaSeat.y).setDepth(yanaSeat.depth);
        this.setCharAnimState(this.yana, 'yana', 'idle_sitting', this.facing, { force: true });

        ['reze', 'zerotwo', 'lucy', 'yuno'].forEach((k, idx) => {
          const npc = this.npcs?.[k];
          const sc = seats[k];
          if (!npc?.sprite || !sc) return;
          this.occupiedSeats.add(sc.seatId);
          npc.path = [];
          npc.target = null;
          npc.state = 'SITTING';
          npc.sitting = true;
          npc.seatId = sc.seatId;
          npc.seatDepth = sc.depth;
          npc.facing = sc.facing || 'down';
          npc.waitTimer = 18000 + idx * 4500;
          npc.sprite.setVisible(true).setAlpha(1).setRotation(0).setPosition(sc.x, sc.y).setDepth(sc.depth);
          this.setCharAnimState(npc.sprite, k, 'idle_sitting', sc.facing || 'down', { force: true });
        });

        this.usagi.setVisible(true).setAlpha(1).setRotation(0).setPosition(uCfg.x, uCfg.y).setDepth(uCfg.y);
        this.setCharAnimState(this.usagi, 'usagi', 'idle_sitting', uCfg.facing || 'left', { force: true });
      } else {
        // Keep every seated NPC calmly seated for a long comfortable window after Start
        ['reze', 'zerotwo', 'lucy', 'yuno'].forEach((k, idx) => {
          const npc = this.npcs?.[k];
          if (npc?.sitting) {
            npc.state = 'SITTING';
            npc.path = [];
            npc.target = null;
            npc.waitTimer = Math.max(npc.waitTimer || 0, 18000 + idx * 4500);
          }
        });
      }

      // Keep Usagi calmly seated beside the table while Yana gets up
      this.usagiState = 'cheer';
      this.usagiStateTimer = 12;

      // Santa Klaus remains hidden until his official event is triggered by the player
      this.syncGiftBoxState();

      // Lock player input until Yana finishes naturally standing up from her exact chair!
      this.joyInput = { x: 0, y: 0 };
      this.isSleeping = false;
      this.isStandingFromIntro = true;
      this.playerState = 'STANDING_UP';
      this.zoomLockedByEvent = false;
      this.isCloseUp = false;
      this.callbacks.onZoomChange?.(false);

      // Hide title card / Start button and smoothly follow Yana right in the dining room
      this.callbacks.onGameplayStart?.();
      this.emitRoomLabel();

      const seat = this.currentSeat || { id: seats.yana.seatId, ...seats.yana };
      const startX = this.yana.x;
      const startY = this.yana.y;
      const exitTarget = this.findNearestStandable(seat.exitX || startX, seat.exitY || startY - 38, 11);
      const yBase = this.getCharBaseScale(this.yana);

      this.baseZoom = this.getBaseZoom();
      this.setCameraFocusTarget('follow', startX, startY - 26, 1.0, 26, 1.0);
      cam.setFollowOffset(0, 26);
      cam.startFollow(this.yana, true, 0.08, 0.08);
      cam.zoomTo(this.baseZoom, 520, 'Sine.easeInOut', true);

      // Step 1: Brief pause in exact sitting pose so player visibly sees Yana get up from her chair
      this.time.delayedCall(120, () => {
        if (!this.isStandingFromIntro || !this.yana?.active) return;

        // Step 2: Slight lean/push-off still at exact chair coordinates
        this.yana.setRotation(0);
        this.yanaAnimState = 'standing_transition';
        this.yana.setData?.('animState', 'standing_transition');
        this.yana.setOrigin(0.5, 0.96);
        this.playCharSitAnim(this.yana, 'yana', this.facing || 'down');

        this.tweens.add({
          targets: this.yana,
          scaleX: yBase.x * 1.04,
          scaleY: yBase.y * 0.92,
          duration: 140,
          ease: 'Sine.easeIn',
          onComplete: () => {
            if (!this.isStandingFromIntro || !this.yana?.active) return;

            // Step 3: Transition to standing frame and rise smoothly behind the chair to standable floor
            this.playCharIdleAnim(this.yana, 'yana', 'down');
            this.occupiedSeats.delete(seat.id);
            this.isSitting = false;
            this.currentSeat = null;
            this.facing = 'down';
            christmasAudio.playClick?.();

            this.tweens.add({
              targets: this.yana,
              x: exitTarget.x,
              y: exitTarget.y,
              scaleX: yBase.x,
              scaleY: yBase.y,
              duration: 420,
              ease: 'Sine.easeInOut',
              onUpdate: () => {
                this.yana.setDepth(this.yana.y);
              },
              onComplete: () => {
                if (!this.yana?.active) return;
                this.yana.setScale(yBase.x, yBase.y).setRotation(0).setOrigin(0.5, 0.96).setDepth(this.yana.y);
                this.yanaAnimState = 'idle_standing';
                this.yana.setData?.('animState', 'idle_standing');
                this.setCharAnimState(this.yana, 'yana', 'idle_standing', 'down', { force: true });
                this.isStandingFromIntro = false;
                this.playerState = 'IDLE';
                this.idleTimer = 0;
                this.joyInput = { x: 0, y: 0 };
                this.emitRoomLabel();
              },
            });
          },
        });
      });
    }

    replayCinematic() {
      this.clearEventMovers();
      this.stopCelebrationReaction();
      this.resetCameraZoomImmediate();
      this.isPaused = false;
      this.dialogueOpen = false;
      this.callbacks.onDialogueClose?.();
      this.cinematic?.start();
    }

    restartExperience() {
      const { TILE, christmasAudio } = window.XmasApp;
      this.clearEventMovers();
      this.stopCelebrationReaction();
      this.clearCelebrationEffects();
      this.cinematic?.stop(true);
      this.santaEvent?.reset();
      this.dinnerEvent?.reset();
      this.tweens.killAll();
      this.time.removeAllEvents();
      this.resetCameraZoomImmediate();

      try {
        window.localStorage.removeItem(LETTER_STORAGE_KEY);
      } catch {
        // Ignore storage errors cleanly
      }

      this.occupiedSeats.clear();
      this.joyInput = { x: 0, y: 0 };
      this.isPaused = false;
      this.dialogueOpen = false;
      this.isSitting = false;
      this.currentSeat = null;
      this.isStandingFromIntro = false;
      this.isSleeping = false;
      this.playerState = 'IDLE';
      this.facing = 'down';
      this.walkPhase = 0;
      this.stepTimer = 0;
      this.idleTimer = 0;
      this.lastRoom = '';
      this.nearestInteract = null;
      this.santaPresent = false;
      this.lightsOn = true;
      this.fireStrong = true;
      this.dialogCounters = { usagi: 0, yuno: 0, reze: 0, zerotwo: 0, santa: 0, lucy: 0 };
      this.usagiState = 'follow';
      this.usagiStateTimer = 0;
      this.usagiWanderTarget = null;
      this.giftSparkleTimer = 0;
      this.dinnerSparkleTimer = 0;
      this.interactRing?.setVisible(false);
      this.sleepOverlay?.setAlpha(0);
      this.darkOverlay?.setAlpha(0.08);

      this.syncGiftBoxState();

      const startX = 7.4 * TILE;
      const startY = 18.2 * TILE;
      this.charAnimTimers.forEach((t) => t?.remove(false));
      this.charAnimTimers.clear();
      this.charAnimTweens.clear();
      this.yana.setVisible(true).setAlpha(1).setRotation(0).setPosition(startX, startY);
      this.setCharAnimState(this.yana, 'yana', 'idle_standing', 'down', { force: true });
      this.usagi.setVisible(true).setAlpha(1).setPosition(startX - 56, startY - 10).setFlipX(false);
      this.setCharAnimState(this.usagi, 'usagi', 'idle_standing', 'down', { force: true });

      this.santa.setVisible(false).setAlpha(1).setRotation(0).setFlipX(false).setPosition(9.9 * TILE, 21.5 * TILE);
      this.santaShadow.setVisible(false);
      if (this.santaNpc) {
        this.santaNpc.state = 'HIDDEN';
        this.santaNpc.sitting = false;
        this.santaNpc.seatId = null;
        this.santaNpc.seatDepth = null;
        this.santaNpc.path = [];
        this.santaNpc.target = null;
        this.santaNpc.waitTimer = 4800;
        this.santaNpc.activityIdx = -1;
      }

      const resetSpots = {
        yuno: [5.8 * TILE, 17.5 * TILE],
        reze: [16.8 * TILE, 4.4 * TILE],
        zerotwo: [13.88 * TILE, 17.08 * TILE],
        lucy: [15.6 * TILE, 14.35 * TILE],
      };
      Object.values(this.npcs).forEach((n) => {
        const [rx, ry] = resetSpots[n.key];
        n.sprite.setVisible(true).setAlpha(1).setRotation(0).setPosition(rx, ry);
        n.state = 'IDLE';
        n.sitting = false;
        n.seatId = null;
        n.seatDepth = null;
        n.path = [];
        n.target = null;
        n.activityIdx = 0;
        n.facing = 'down';
        n.waitTimer = 1800 + Math.random() * 1400;
        this.playCharIdleAnim(n.sprite, n.key, 'down');
      });

      this.cameras.main.stopFollow();
      this.cameras.main.centerOn(startX, startY);
      this.syncShadows();
      christmasAudio.setPaused(false);
      christmasAudio.setWinterWind(0.35);
      christmasAudio.setMusicWarmth(0.8);

      this.showStartScreen();
      this.callbacks.onRestartToStart?.();
    }

    moveActorAlongPath(sprite, charKey, targetX, targetY, speed = 78, opts = {}) {
      if (!sprite) {
        opts.onComplete?.();
        return null;
      }
      const safeGoal = this.pathfinder.findOpenPoint(targetX, targetY);
      const path = this.pathfinder.findPath(sprite.x, sprite.y, safeGoal.x, safeGoal.y);
      this.eventMovers = this.eventMovers.filter((m) => m.sprite !== sprite);
      const mover = {
        sprite,
        charKey,
        path: path.length > 0 ? path : [safeGoal],
        speed,
        walkAnim: opts.walkAnim || null,
        endFacing: opts.endFacing || null,
        endAnim: opts.endAnim || null,
        onComplete: opts.onComplete || null,
        walkPhase: 0,
        stepTimer: 0.18,
        playSteps: Boolean(opts.playSteps),
        stuckTimer: 0,
      };
      this.eventMovers.push(mover);
      return mover;
    }

    clearEventMovers() {
      this.eventMovers = [];
    }

    updateEventMovers(dt) {
      const { christmasAudio } = window.XmasApp;
      if (!this.eventMovers.length) return;
      const finished = [];
      for (const m of this.eventMovers) {
        if (!m.path.length) {
          finished.push(m);
          continue;
        }
        const wp = m.path[0];
        const dx = wp.x - m.sprite.x;
        const dy = wp.y - m.sprite.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 6) {
          const sx = (dx / dist) * m.speed * dt;
          const sy = (dy / dist) * m.speed * dt;
          const moved = this.moveWithSlide(m.sprite, sx, sy, 9);

          if (!moved) {
            m.stuckTimer += dt;
            if (m.stuckTimer > 0.25 && !m.repathed) {
              const endPt = m.path[m.path.length - 1];
              const safeEnd = this.pathfinder.findOpenPoint(endPt.x, endPt.y, 9);
              const newPath = this.pathfinder.findPath(m.sprite.x, m.sprite.y, safeEnd.x, safeEnd.y);
              if (newPath.length > 0) {
                m.path = newPath;
                m.repathed = true;
                m.stuckTimer = 0;
              } else {
                m.path.shift();
                m.stuckTimer = 0;
              }
            } else if (m.stuckTimer > 0.5) {
              m.path.shift();
              m.stuckTimer = 0;
            }
          } else {
            m.stuckTimer = 0;
            m.repathed = false;
          }

          if (m.charKey === 'usagi') {
            this.clearCharAnimTransition(m.sprite);
            const uBase = this.getCharBaseScale(m.sprite);
            m.sprite.setScale(uBase.x, uBase.y);
            if (Math.abs(dx) > 4) m.sprite.setFlipX(dx > 0);
            if (m.sprite.anims?.currentAnim?.key !== 'usagi_hop') {
              m.sprite.play('usagi_hop', true);
            }
            this.usagiAnimState = 'idle_standing';
            m.sprite.setData?.('animState', 'idle_standing');
          } else if (m.charKey === 'santa') {
            // FIX: Always face movement direction (including santa_walk_sack!) to prevent moonwalking!
            if (m.walkAnim) {
              if (Math.abs(dx) > 1.5) m.sprite.setFlipX(dx < 0);
              m.sprite.play(m.walkAnim, true);
            } else if (Math.abs(dx) >= Math.abs(dy) * 0.72) {
              m.sprite.setFlipX(dx < 0);
              m.sprite.play('santa_walk_side', true);
            } else {
              m.sprite.setFlipX(false);
              m.sprite.play(dy > 0 ? 'santa_walk_down' : 'santa_walk_up', true);
            }
            m.walkPhase += dt * 8.6;
            m.sprite.setRotation(Math.sin(m.walkPhase) * 0.032);
          } else {
            const facing = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'down' : 'up');
            this.playCharWalkAnim(m.sprite, m.charKey, facing);
            if (m.sprite.anims) {
              m.sprite.anims.timeScale = Phaser.Math.Clamp(m.speed / 68, 0.78, 1.35);
            }
            m.walkPhase += dt * (m.speed * 0.14);
            m.sprite.setRotation(Math.sin(m.walkPhase) * 0.032);
          }

          if (m.playSteps) {
            m.stepTimer -= dt;
            if (m.stepTimer <= 0) {
              christmasAudio.playFootstep();
              m.stepTimer = 0.42;
            }
          }
        } else {
          m.path.shift();
          if (!m.path.length) finished.push(m);
        }
      }

      if (finished.length) {
        this.eventMovers = this.eventMovers.filter((m) => !finished.includes(m));
        for (const m of finished) {
          m.sprite.setRotation(0);
          if (m.charKey === 'usagi') {
            const endA = m.endAnim || 'usagi_idle_standing';
            if (endA === 'usagi_cheer' || endA === 'usagi_idle_sitting' || endA === 'usagi_sit_down') {
              this.setCharAnimState(m.sprite, 'usagi', 'idle_sitting', m.endFacing || 'down', { force: true });
            } else {
              this.setCharAnimState(m.sprite, 'usagi', 'idle_standing', m.endFacing || 'down', { force: true });
            }
          } else if (m.charKey === 'santa' && m.endAnim) {
            m.sprite.setFlipX(m.endFacing === 'left');
            m.sprite.play(m.endAnim, true);
          } else if (m.endFacing) {
            this.setCharAnimState(m.sprite, m.charKey, 'idle_standing', m.endFacing, { force: true });
          }
          m.onComplete?.();
        }
      }
    }

    confirmSantaSurprise() {
      this.santaEvent?.start();
    }

    cancelSantaSurprise() {
      this.santaEvent?.cancelConfirmation();
    }

    finishSnowGlobeReveal() {
      if (this.santaEvent?.state === 'PLAYING') {
        this.santaEvent.finishFromSnowGlobe();
      } else {
        this.dialogueOpen = false;
        this.playerState = this.isSitting ? 'SITTING' : 'IDLE';
      }
    }

    finishLetterReveal() {
      if (this.santaEvent?.state === 'PLAYING') {
        this.santaEvent.finishFromLetter();
      } else {
        this.dialogueOpen = false;
        this.playerState = this.isSitting ? 'SITTING' : 'IDLE';
      }
    }

    setJoystickInput(x, y) {
      this.joyInput.x = x;
      this.joyInput.y = y;
    }

    setPaused(paused) {
      const { christmasAudio } = window.XmasApp;
      this.isPaused = paused;
      christmasAudio.setPaused(paused);
    }

    setDialogueOpen(open) {
      this.dialogueOpen = open;
      if (!open && this.playerState === 'INTERACTING') {
        this.playerState = this.isSitting ? 'SITTING' : 'IDLE';
      }
    }

    setLightsState(on, silent = false) {
      const { christmasAudio } = window.XmasApp;
      this.lightsOn = on;
      if (!silent) christmasAudio.playClick();
      this.tweens.add({
        targets: this.darkOverlay,
        alpha: on ? 0.08 : 0.56,
        duration: 450,
        ease: 'Sine.easeInOut',
      });
      this.callbacks.onLightsChange?.(on);
    }

    spawnBubble(x, y, texKey = 'fx_heart') {
      if (!this.textures.exists(texKey)) return;
      const img = this.add.image(x, y, texKey).setDepth(4500).setScale(0.2).setAlpha(0);
      this.tweens.add({
        targets: img,
        y: y - 28,
        scale: 1.15,
        alpha: 1,
        duration: 260,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: img,
            y: y - 48,
            alpha: 0,
            duration: 600,
            delay: 420,
            onComplete: () => img.destroy(),
          });
        },
      });
    }

    spawnFloatingHeart(x, y, opts = {}) {
      if (!this.textures.exists('fx_heart')) return null;
      const scale = opts.scale || 1.05;
      const driftY = opts.driftY || 44;
      const sway = opts.sway !== undefined ? opts.sway : (Math.random() - 0.5) * 18;
      const duration = opts.duration || 1650;
      const img = this.add.image(x, y, 'fx_heart')
        .setDepth(4520)
        .setScale(0.25)
        .setAlpha(0);
      this.celebrationParticles.push(img);

      this.tweens.add({
        targets: img,
        scale,
        alpha: 0.96,
        duration: 280,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: img,
        x: x + sway,
        y: y - driftY,
        duration,
        ease: 'Sine.easeOut',
        onComplete: () => {
          this.celebrationParticles = this.celebrationParticles.filter((p) => p !== img);
          img.destroy();
        },
      });
      this.tweens.add({
        targets: img,
        alpha: 0,
        delay: Math.round(duration * 0.52),
        duration: Math.round(duration * 0.48),
        ease: 'Sine.easeIn',
      });
      return img;
    }

    startCelebrationReaction(actorEntries, focusX, focusY) {
      this.stopCelebrationReaction();
      actorEntries.forEach((entry, idx) => {
        const { sprite, charKey } = entry;
        if (!sprite || !sprite.visible) return;
        const baseX = sprite.x;
        const baseY = sprite.y;

        if (charKey === 'usagi') {
          sprite.setFlipX(focusX > baseX);
          sprite.play('usagi_cheer', true);
        } else {
          const dx = focusX - baseX;
          const dy = focusY - baseY;
          const facing = Math.abs(dx) >= Math.abs(dy) * 0.5 ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'down' : 'up');
          this.playCharIdleAnim(sprite, charKey, facing);
        }

        const isPet = charKey === 'usagi';
        const emitHeart = () => {
          if (!this.celebrationReactions.length) return;
          this.spawnFloatingHeart(
            baseX + (Math.random() - 0.5) * 20,
            baseY - (isPet ? 42 : 66),
            { scale: isPet ? 0.88 : 1.0, driftY: 38, duration: 1550 }
          );
        };
        const firstHeart = this.time.delayedCall(260 + idx * 210, emitHeart);
        const heartLoop = this.time.addEvent({
          delay: 1450 + idx * 140,
          loop: true,
          callback: emitHeart,
        });
        this.celebrationTimers.push(firstHeart, heartLoop);

        this.celebrationReactions.push({ sprite, charKey, baseX, baseY });
      });
    }

    stopCelebrationReaction() {
      for (const timer of this.celebrationTimers) {
        timer?.remove(false);
      }
      this.celebrationTimers = [];
      this.celebrationReactions = [];
    }

    clearCelebrationEffects() {
      for (const p of this.celebrationParticles) {
        if (p && p.active) p.destroy();
      }
      this.celebrationParticles = [];
    }

    getSeatExit(seatId) {
      const { FURNITURE } = window.XmasApp;
      if (!seatId) return null;
      for (const f of FURNITURE) {
        if (f.interact?.seat?.id === seatId) {
          const sx = f.interact.seat.exitX ?? f.interact.seat.x;
          const sy = f.interact.seat.exitY ?? f.interact.seat.y + 18;
          return this.findNearestStandable(sx, sy, 10);
        }
      }
      return null;
    }

    findNearestStandable(px, py, radius = 10) {
      if (this.canStand(px, py, radius)) return { x: px, y: py };
      for (let dist = 4; dist <= 56; dist += 4) {
        for (let step = 0; step < 12; step++) {
          const ang = (step / 12) * Math.PI * 2;
          const tx = px + Math.cos(ang) * dist;
          const ty = py + Math.sin(ang) * dist;
          if (this.canStand(tx, ty, radius)) return { x: tx, y: ty };
        }
      }
      return this.pathfinder ? this.pathfinder.findOpenPoint(px, py, radius) : { x: px, y: py };
    }

    resolvePosition(sprite, radius = 10) {
      if (!sprite || this.canStand(sprite.x, sprite.y, radius)) return;
      const safe = this.findNearestStandable(sprite.x, sprite.y, radius);
      sprite.setPosition(safe.x, safe.y);
    }

    moveWithSlide(sprite, dx, dy, radius = 10) {
      if (!sprite) return false;
      let moved = false;
      const startX = sprite.x;
      const startY = sprite.y;

      if (Math.abs(dx) > 0.001) {
        if (this.canStand(sprite.x + dx, sprite.y, radius)) {
          sprite.x += dx;
          moved = true;
        } else if (Math.abs(dy) < 0.01) {
          const nudge = Math.max(0.6, Math.abs(dx) * 0.65);
          if (this.canStand(sprite.x + dx * 0.5, sprite.y - nudge, radius)) {
            sprite.y -= nudge;
            moved = true;
          } else if (this.canStand(sprite.x + dx * 0.5, sprite.y + nudge, radius)) {
            sprite.y += nudge;
            moved = true;
          }
        }
      }

      if (Math.abs(dy) > 0.001) {
        if (this.canStand(sprite.x, sprite.y + dy, radius)) {
          sprite.y += dy;
          moved = true;
        } else if (Math.abs(dx) < 0.01) {
          const nudge = Math.max(0.6, Math.abs(dy) * 0.65);
          if (this.canStand(sprite.x - nudge, sprite.y + dy * 0.5, radius)) {
            sprite.x -= nudge;
            moved = true;
          } else if (this.canStand(sprite.x + nudge, sprite.y + dy * 0.5, radius)) {
            sprite.x += nudge;
            moved = true;
          }
        }
      }

      if (!moved && !this.canStand(sprite.x, sprite.y, radius)) {
        this.resolvePosition(sprite, radius);
        moved = Math.hypot(sprite.x - startX, sprite.y - startY) > 0.5;
      }

      return moved;
    }

    canStand(px, py, radius = 11) {
      for (const r of this.solidRects) {
        const cx = Math.max(r.x, Math.min(px, r.x + r.w));
        const cy = Math.max(r.y, Math.min(py, r.y + r.h));
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy < radius * radius) return false;
      }
      return true;
    }

    emitRoomLabel() {
      const { ROOM_LABELS_AT } = window.XmasApp;
      const room = ROOM_LABELS_AT(this.yana.x, this.yana.y);
      if (room !== this.lastRoom) {
        this.lastRoom = room;
        this.callbacks.onRoomChange?.(room);
      }
    }

    update(time, delta) {
      const { TILE, christmasAudio } = window.XmasApp;
      const dt = Math.min(delta / 1000, 0.05);
      const t = time / 1000;

      this.updateAtmosphere(t, dt);

      if (this.waitingForStart) {
        const cam = this.cameras.main;
        for (const f of this.startSnow) {
          f.sprite.y += f.speed * dt;
          f.sprite.x += f.drift * dt;
          if (f.sprite.y > cam.height + 10) {
            f.sprite.y = -10;
            f.sprite.x = Math.random() * cam.width;
          }
          if (f.sprite.x < -10) f.sprite.x = cam.width + 10;
          if (f.sprite.x > cam.width + 10) f.sprite.x = -10;
        }
        return;
      }

      if (this.cinematic?.active) {
        this.updateEventMovers(dt);
        this.cinematic.update(dt);
        this.syncShadows();
        return;
      }

      if (this.santaEvent?.state === 'PLAYING') {
        this.updateEventMovers(dt);
        this.syncShadows();
        return;
      }

      if (this.dinnerEvent?.isPlaying()) {
        this.updateEventMovers(dt);
        this.dinnerEvent.update(dt, t);
        this.syncShadows();
        return;
      }

      if (this.isPaused) return;

      this.updatePlayer(dt);
      this.updateUsagi(dt);
      this.updateNpcs(dt);
      this.updateSantaNpc(dt);
      this.updateNpcSocialReactions();
      this.updateNearestInteract();
      this.syncShadows();

      const distFire = Phaser.Math.Distance.Between(this.yana.x, this.yana.y, 9.9 * TILE, 12.6 * TILE);
      const fireProx = Phaser.Math.Clamp(1 - distFire / 480, 0.05, 1) * (this.fireStrong ? 1 : 0.45);
      christmasAudio.setFireProximity(fireProx);
    }

    syncShadows() {
      this.yanaShadow
        .setPosition(this.yana.x, this.yana.y + (this.isSitting ? 12 : 0))
        .setDepth(this.isSitting ? this.yana.y - 18 : this.yana.y - 4)
        .setVisible(this.yana.visible);
      if (!this.isSitting) {
        this.yana.setDepth(this.yana.y);
      } else if (this.currentSeat?.depth) {
        this.yana.setDepth(this.currentSeat.depth);
      }

      this.usagiShadow.setPosition(this.usagi.x, this.usagi.y).setDepth(this.usagi.y - 1);
      this.usagi.setDepth(this.usagi.y);

      if (this.santa?.visible) {
        const sSit = Boolean(this.santaNpc?.sitting);
        this.santaShadow
          .setPosition(this.santa.x, this.santa.y + (sSit ? 12 : 0))
          .setDepth(sSit ? this.santa.y - 18 : this.santa.y - 4)
          .setVisible(true);
        if (sSit && this.santaNpc?.seatDepth) {
          this.santa.setDepth(this.santaNpc.seatDepth);
        } else {
          this.santa.setDepth(this.santa.y);
        }
      } else {
        this.santaShadow.setVisible(false);
      }

      Object.values(this.npcs).forEach((n) => {
        n.shadow
          .setPosition(n.sprite.x, n.sprite.y + (n.sitting ? 12 : 0))
          .setDepth(n.sitting ? n.sprite.y - 18 : n.sprite.y - 4);
        if (n.sitting && n.seatDepth) {
          n.sprite.setDepth(n.seatDepth);
        } else {
          n.sprite.setDepth(n.sprite.y);
        }
      });
    }

    updatePlayer(dt) {
      const { christmasAudio } = window.XmasApp;
      if (this.isStandingFromIntro) {
        return;
      }
      if (this.dialogueOpen || this.santaEvent?.state === 'CONFIRMATION') {
        if (this.yanaAnimState !== 'sitting_transition' && this.yanaAnimState !== 'standing_transition') {
          this.setCharAnimState(this.yana, 'yana', this.isSitting ? 'idle_sitting' : 'idle_standing', this.facing);
        }
        return;
      }

      let ix = this.joyInput.x;
      let iy = this.joyInput.y;

      if (this.cursors && this.wasd) {
        if (this.cursors.left.isDown || this.wasd.A.isDown) ix = -1;
        else if (this.cursors.right.isDown || this.wasd.D.isDown) ix = 1;
        if (this.cursors.up.isDown || this.wasd.W.isDown) iy = -1;
        else if (this.cursors.down.isDown || this.wasd.S.isDown) iy = 1;
      }

      const mag = Math.hypot(ix, iy);
      if (mag > 0.14) {
        if (this.isSleeping) this.wakeUp();
        if (this.isSitting) {
          this.standUpFromSeat();
        }
        this.clearCharAnimTransition(this.yana);
        const yBase = this.getCharBaseScale(this.yana);
        this.yana.setOrigin(0.5, 0.96).setScale(yBase.x, yBase.y);
        this.yanaAnimState = 'idle_standing';
        this.yana.setData?.('animState', 'idle_standing');

        this.playerState = 'WALKING';
        this.idleTimer = 0;
        const nx = ix / Math.max(1, mag);
        const ny = iy / Math.max(1, mag);
        const speed = 138;
        this.moveWithSlide(this.yana, nx * speed * dt, ny * speed * dt, 11);

        if (Math.abs(nx) > Math.abs(ny)) this.facing = nx > 0 ? 'right' : 'left';
        else this.facing = ny > 0 ? 'down' : 'up';

        this.playCharWalkAnim(this.yana, 'yana', this.facing);
        this.walkPhase += dt * 11;
        this.yana.setRotation(Math.sin(this.walkPhase) * 0.045);

        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          christmasAudio.playFootstep();
          this.stepTimer = 0.34;
        }
        this.emitRoomLabel();
      } else {
        this.idleTimer += dt;
        this.yana.setRotation(0);
        if (this.yanaAnimState !== 'sitting_transition' && this.yanaAnimState !== 'standing_transition') {
          if (this.isSitting) {
            this.playerState = 'SITTING';
            this.setCharAnimState(this.yana, 'yana', 'idle_sitting', this.facing);
          } else {
            this.playerState = 'IDLE';
            this.setCharAnimState(this.yana, 'yana', 'idle_standing', this.facing);
          }
        }
      }
    }

    sitOnSeat(seat) {
      const { christmasAudio } = window.XmasApp;
      if (!seat) return;
      if (this.currentSeat) this.occupiedSeats.delete(this.currentSeat.id);
      this.isSitting = true;
      this.playerState = 'SITTING';
      this.currentSeat = seat;
      this.occupiedSeats.add(seat.id);
      this.facing = seat.facing || 'down';
      this.yana.setRotation(0);
      this.setCharAnimState(this.yana, 'yana', 'sitting_transition', this.facing, { force: true });
      this.tweens.add({
        targets: this.yana,
        x: seat.x,
        y: seat.y,
        duration: 240,
        ease: 'Sine.easeOut',
      });
      christmasAudio.playClick();
      this.spawnBubble(seat.x, seat.y - 62, 'fx_heart');
    }

    standUpFromSeat() {
      if (!this.isSitting) return;
      const prev = this.currentSeat;
      if (prev) {
        this.occupiedSeats.delete(prev.id);
        const exit = this.findNearestStandable(prev.exitX || prev.x, prev.exitY || prev.y + 20, 11);
        this.yana.setPosition(exit.x, exit.y);
      }
      this.isSitting = false;
      this.currentSeat = null;
      this.playerState = 'IDLE';
      this.setCharAnimState(this.yana, 'yana', 'standing_transition', this.facing, { force: true });
    }

    updateUsagi(dt) {
      const { TILE, MAP_COLS, MAP_ROWS, SPECIAL_GIFT_POS, KEEPSAKE_LETTER_POS } = window.XmasApp;
      const uBase = this.getCharBaseScale(this.usagi);
      if (this.isSleeping) {
        const bx = 6.5 * TILE;
        const by = 3.7 * TILE;
        const d = Phaser.Math.Distance.Between(this.usagi.x, this.usagi.y, bx, by);
        if (d > 12) {
          this.clearCharAnimTransition(this.usagi);
          this.usagi.setScale(uBase.x, uBase.y);
          const a = Math.atan2(by - this.usagi.y, bx - this.usagi.x);
          this.usagi.x += Math.cos(a) * 92 * dt;
          this.usagi.y += Math.sin(a) * 92 * dt;
          this.usagi.setFlipX(Math.cos(a) > 0);
          if (this.usagi.anims?.currentAnim?.key !== 'usagi_hop') this.usagi.play('usagi_hop', true);
        } else {
          this.usagi.setFlipX(false).setScale(uBase.x, uBase.y);
          if (this.usagi.anims?.currentAnim?.key !== 'usagi_sleep') this.usagi.play('usagi_sleep', true);
        }
        return;
      }

      if (this.usagiAnimState === 'sitting_transition' || this.usagiAnimState === 'standing_transition') {
        return;
      }

      this.usagiStateTimer -= dt;

      if (this.idleTimer > 4.4 && this.usagiState === 'follow' && this.usagiStateTimer <= 0) {
        const r = Math.random();
        if (r < 0.28) {
          this.usagiState = 'sleep';
          this.usagiStateTimer = 5 + Math.random() * 4.5;
          this.clearCharAnimTransition(this.usagi);
          this.usagi.setFlipX(false).setScale(uBase.x, uBase.y);
          this.usagi.play('usagi_sleep', true);
          return;
        } else if (r < 0.65) {
          this.usagiState = 'cheer';
          this.usagiStateTimer = 3.6;
          this.setCharAnimState(this.usagi, 'usagi', 'sitting_transition', 'down', { force: true });
          this.spawnBubble(this.usagi.x, this.usagi.y - 42, 'fx_note');
          return;
        } else {
          this.usagiState = 'wander';
          this.usagiWanderTarget = {
            x: Phaser.Math.Clamp(this.yana.x + (Math.random() - 0.5) * 180, 2 * TILE, (MAP_COLS - 2) * TILE),
            y: Phaser.Math.Clamp(this.yana.y + (Math.random() - 0.5) * 130, 3 * TILE, (MAP_ROWS - 2) * TILE),
          };
          this.usagiStateTimer = 3.8;
        }
      }

      if (this.usagiState === 'sleep' || this.usagiState === 'cheer') {
        const distY = Phaser.Math.Distance.Between(this.usagi.x, this.usagi.y, this.yana.x, this.yana.y);
        if (distY > 98 || this.usagiStateTimer <= 0) {
          const wasSeated = this.usagiState === 'cheer';
          this.usagiState = 'follow';
          if (wasSeated) {
            this.setCharAnimState(this.usagi, 'usagi', 'standing_transition', 'down', { force: true });
            return;
          }
        } else {
          // Gentle subtle breathing while seated/sleeping (no texture swap or head warp!)
          if (this.usagiState === 'cheer' && this.usagiAnimState === 'idle_sitting') {
            const breathe = Math.sin(this.time.now * 0.0042) * 0.014;
            this.usagi.setScale(uBase.x * (1 - breathe * 0.5), uBase.y * (1 + breathe));
          }
          return;
        }
      }

      const followOffsets = {
        down: { x: -56, y: -22 },
        up: { x: 52, y: 34 },
        left: { x: 64, y: 12 },
        right: { x: -64, y: 12 },
      };
      const off = followOffsets[this.facing] || followOffsets.down;
      let tx = this.usagiState === 'wander' && this.usagiWanderTarget ? this.usagiWanderTarget.x : this.yana.x + off.x;
      let ty = this.usagiState === 'wander' && this.usagiWanderTarget ? this.usagiWanderTarget.y : this.yana.y + off.y;

      const avoidPts = [];
      if (this.nearestInteract && this.nearestInteract.npcKey !== 'usagi') {
        avoidPts.push({ x: this.nearestInteract.x, y: this.nearestInteract.y, r: 52 });
      }
      if (this.specialGiftSprite?.visible && this.santaEvent?.canPrompt()) {
        avoidPts.push({ x: SPECIAL_GIFT_POS.x, y: SPECIAL_GIFT_POS.y, r: 56 });
      }
      if (this.santaEvent?.areContentsRevealed()) {
        avoidPts.push({ x: KEEPSAKE_LETTER_POS.x, y: KEEPSAKE_LETTER_POS.y, r: 54 });
      }

      for (const pt of avoidPts) {
        const ax = this.usagi.x - pt.x;
        const ay = this.usagi.y - pt.y;
        const ad = Math.hypot(ax, ay);
        if (ad > 0.1 && ad < pt.r) {
          const push = (pt.r - ad) * 1.4;
          tx += (ax / ad) * push;
          ty += (ay / ad) * push;
        }
      }

      const ydx = this.usagi.x - this.yana.x;
      const ydy = this.usagi.y - this.yana.y;
      const yDist = Math.hypot(ydx, ydy);
      if (yDist > 0.1 && yDist < 54 && this.usagiState !== 'wander') {
        tx += (ydx / yDist) * (58 - yDist);
        ty += (ydy / yDist) * (58 - yDist);
      }

      tx = Phaser.Math.Clamp(tx, 1.8 * TILE, (MAP_COLS - 1.8) * TILE);
      ty = Phaser.Math.Clamp(ty, 2.8 * TILE, (MAP_ROWS - 1.8) * TILE);

      const dx = tx - this.usagi.x;
      const dy = ty - this.usagi.y;
      const dist = Math.hypot(dx, dy);
      const stopDist = this.usagiState === 'wander' ? 14 : 18;

      if (dist > stopDist) {
        if (this.usagiAnimState === 'idle_sitting') {
          this.setCharAnimState(this.usagi, 'usagi', 'standing_transition', 'down', { force: true });
          return;
        }
        const spd = dist > 190 ? 132 : Phaser.Math.Clamp(dist * 1.9, 52, 102);
        this.moveWithSlide(this.usagi, (dx / dist) * spd * dt, (dy / dist) * spd * dt, 9);
        this.usagi.setScale(uBase.x, uBase.y);
        if (Math.abs(dx) > 6) this.usagi.setFlipX(dx > 0);
        if (this.usagi.anims?.currentAnim?.key !== 'usagi_hop') {
          this.usagi.play('usagi_hop', true);
        }
      } else {
        if (this.usagiState === 'wander' && this.usagiStateTimer <= 0) this.usagiState = 'follow';
        this.setCharAnimState(this.usagi, 'usagi', 'idle_standing', 'down');
        const breathe = Math.sin(this.time.now * 0.004) * 0.012;
        this.usagi.setScale(uBase.x * (1 - breathe * 0.5), uBase.y * (1 + breathe));
      }
    }

    updateNpcs(dt) {
      const { NPC_ACTIVITIES } = window.XmasApp;
      Object.values(this.npcs).forEach((npc) => {
        if (this.dialogueOpen && this.nearestInteract?.npcKey === npc.key) {
          const dx = this.yana.x - npc.sprite.x;
          const dy = this.yana.y - npc.sprite.y;
          const f = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          if (npc.sitting) this.playCharSitAnim(npc.sprite, npc.key, npc.facing);
          else this.playCharIdleAnim(npc.sprite, npc.key, f);
          return;
        }

        if (npc.state === 'WALKING' && npc.path.length > 0) {
          this.clearCharAnimTransition(npc.sprite);
          const nBase = this.getCharBaseScale(npc.sprite);
          npc.sprite.setOrigin(0.5, 0.96).setScale(nBase.x, nBase.y);
          npc.animState = 'idle_standing';
          npc.sprite.setData?.('animState', 'idle_standing');
          const wp = npc.path[0];
          const dx = wp.x - npc.sprite.x;
          const dy = wp.y - npc.sprite.y;
          const dist = Math.hypot(dx, dy);

          if (dist > 6) {
            const spd = 62;
            const moved = this.moveWithSlide(npc.sprite, (dx / dist) * spd * dt, (dy / dist) * spd * dt, 9);
            if (!moved) {
              npc.stuckTimer = (npc.stuckTimer || 0) + dt;
              if (npc.stuckTimer > 0.35) {
                const finalTarget = npc.target;
                const destX = finalTarget ? (finalTarget.approachX ?? finalTarget.x) : wp.x;
                const destY = finalTarget ? (finalTarget.approachY ?? finalTarget.y) : wp.y;
                const retry = this.pathfinder.findPath(npc.sprite.x, npc.sprite.y, destX, destY);
                if (retry.length > 0 && !npc.repathed) {
                  npc.path = retry;
                  npc.repathed = true;
                } else {
                  npc.path = [];
                  npc.target = null;
                  npc.state = 'IDLE';
                  npc.waitTimer = 1800 + Math.random() * 1400;
                }
                npc.stuckTimer = 0;
              }
            } else {
              npc.stuckTimer = 0;
              npc.repathed = false;
            }
            npc.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
            this.playCharWalkAnim(npc.sprite, npc.key, npc.facing);
            npc.walkPhase += dt * 9.5;
            npc.sprite.setRotation(Math.sin(npc.walkPhase) * 0.042);
          } else {
            npc.path.shift();
            if (npc.path.length === 0 && npc.target) {
              npc.sprite.setRotation(0);
              const act = npc.target;
              npc.facing = act.facing || 'down';
              if (act.sitting && act.seatId && !this.occupiedSeats.has(act.seatId)) {
                npc.sitting = true;
                npc.seatId = act.seatId;
                npc.seatDepth = act.seatDepth ?? (act.y + 2);
                this.occupiedSeats.add(act.seatId);
                npc.state = 'SITTING';
                this.setCharAnimState(npc.sprite, npc.key, 'sitting_transition', npc.facing, { force: true });
                this.tweens.add({
                  targets: npc.sprite,
                  x: act.x,
                  y: act.y,
                  duration: 280,
                  ease: 'Sine.easeOut',
                  onComplete: () => {
                    npc.sprite.setDepth(npc.seatDepth);
                  },
                });
              } else {
                npc.sitting = false;
                npc.state = 'IDLE';
                this.setCharAnimState(npc.sprite, npc.key, 'idle_standing', npc.facing, { force: true });
              }
              npc.waitTimer = Phaser.Math.Between(act.duration[0], act.duration[1]);
              npc.idleActionTimer = 2.0 + Math.random() * 2.5;
              if (act.emote && Math.random() < 0.72) {
                this.spawnBubble(npc.sprite.x, npc.sprite.y - 68, act.emote);
              }
              npc.target = null;
            }
          }
          return;
        }

        npc.idleActionTimer -= dt;
        if (npc.idleActionTimer <= 0 && !npc.sitting) {
          const roll = Math.random();
          if (roll < 0.45) {
            const dirs = ['down', 'left', 'right', 'up'];
            npc.facing = dirs[Math.floor(Math.random() * dirs.length)];
            this.playCharIdleAnim(npc.sprite, npc.key, npc.facing);
          } else if (roll < 0.72) {
            this.tweens.add({
              targets: npc.sprite,
              y: npc.sprite.y - 5,
              duration: 140,
              yoyo: true,
              ease: 'Sine.easeOut',
            });
          } else {
            this.spawnBubble(npc.sprite.x, npc.sprite.y - 68, Math.random() < 0.5 ? 'fx_note' : 'fx_heart');
          }
          npc.idleActionTimer = 2.6 + Math.random() * 3.8;
        }

        npc.waitTimer -= dt * 1000;
        if (npc.waitTimer <= 0) {
          if (npc.sitting && npc.seatId) {
            const exit = this.getSeatExit(npc.seatId);
            if (exit) npc.sprite.setPosition(exit.x, exit.y);
            this.occupiedSeats.delete(npc.seatId);
            npc.sitting = false;
            npc.seatId = null;
            npc.seatDepth = null;
            this.setCharAnimState(npc.sprite, npc.key, 'standing_transition', npc.facing, { force: true });
          }
          const acts = NPC_ACTIVITIES[npc.key];
          const candidates = acts.filter((a, i) => i !== npc.activityIdx && (!a.seatId || !this.occupiedSeats.has(a.seatId)));
          const nextAct = candidates[Math.floor(Math.random() * candidates.length)] || acts[0];
          npc.activityIdx = acts.indexOf(nextAct);

          const destX = nextAct.approachX ?? nextAct.x;
          const destY = nextAct.approachY ?? nextAct.y;
          const route = this.pathfinder.findPath(npc.sprite.x, npc.sprite.y, destX, destY);

          if (route.length > 0) {
            npc.target = nextAct;
            npc.path = route;
            npc.state = 'WALKING';
          } else {
            npc.waitTimer = 2500 + Math.random() * 2000;
          }
        }
      });
    }

    activateSantaAutonomous() {
      if (!this.santa || !this.santaNpc) return;
      this.santaPresent = true;
      this.santa.setVisible(true).setAlpha(1).setRotation(0);
      this.santaNpc.state = 'IDLE';
      this.santaNpc.sitting = false;
      this.santaNpc.seatId = null;
      this.santaNpc.seatDepth = null;
      this.santaNpc.path = [];
      this.santaNpc.target = null;
      this.santaNpc.facing = 'down';
      this.santaNpc.waitTimer = 3600;
      this.santaNpc.idleActionTimer = 2.8;
      this.santa.setFlipX(false);
      this.santa.play('santa_wave_pose', true);
    }

    updateSantaNpc(dt) {
      const { NPC_ACTIVITIES } = window.XmasApp;
      const npc = this.santaNpc;
      if (!this.santaPresent || !npc || !this.santa?.visible) return;
      if (npc.state === 'CINEMATIC' || npc.state === 'HIDDEN') return;

      if (this.dialogueOpen && this.nearestInteract?.npcKey === 'santa') {
        const dx = this.yana.x - this.santa.x;
        const dy = this.yana.y - this.santa.y;
        npc.state = 'INTERACTING';
        if (npc.sitting) {
          this.playCharSitAnim(this.santa, 'santa', npc.facing || 'down');
        } else {
          this.santa.setRotation(0);
          if (Math.abs(dx) > Math.abs(dy) * 1.15) {
            this.santa.setFlipX(dx < 0);
            this.santa.play('santa_idle_side', true);
          } else if (dy < -16) {
            this.santa.setFlipX(false);
            this.santa.play('santa_idle_up', true);
          } else {
            this.santa.setFlipX(false);
            this.santa.play('santa_wave_pose', true);
          }
        }
        return;
      }

      if (npc.state === 'INTERACTING') {
        npc.state = npc.sitting ? 'SITTING' : 'IDLE';
        npc.idleActionTimer = 2.6;
        if (npc.sitting) {
          this.playCharSitAnim(this.santa, 'santa', npc.facing || 'down');
        } else {
          this.santa.setFlipX(false).play('santa_idle_front', true);
        }
      }

      if (npc.state === 'WALKING' && npc.path.length > 0) {
        this.clearCharAnimTransition(this.santa);
        const sBase = this.getCharBaseScale(this.santa);
        this.santa.setOrigin(0.5, 0.96).setScale(sBase.x, sBase.y);
        npc.animState = 'idle_standing';
        this.santa.setData?.('animState', 'idle_standing');
        const wp = npc.path[0];
        const dx = wp.x - this.santa.x;
        const dy = wp.y - this.santa.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 6) {
          const spd = 56;
          const moved = this.moveWithSlide(this.santa, (dx / dist) * spd * dt, (dy / dist) * spd * dt, 10);
          if (!moved) {
            npc.stuckTimer = (npc.stuckTimer || 0) + dt;
            if (npc.stuckTimer > 0.35) {
              const finalTarget = npc.target;
              const destX = finalTarget ? (finalTarget.approachX ?? finalTarget.x) : wp.x;
              const destY = finalTarget ? (finalTarget.approachY ?? finalTarget.y) : wp.y;
              const retry = this.pathfinder.findPath(this.santa.x, this.santa.y, destX, destY);
              if (retry.length > 0 && !npc.repathed) {
                npc.path = retry;
                npc.repathed = true;
              } else {
                npc.path = [];
                npc.target = null;
                npc.state = 'IDLE';
                npc.waitTimer = 2200 + Math.random() * 1400;
              }
              npc.stuckTimer = 0;
            }
          } else {
            npc.stuckTimer = 0;
            npc.repathed = false;
          }

          if (Math.abs(dx) >= Math.abs(dy) * 0.72) {
            npc.facing = dx >= 0 ? 'right' : 'left';
            this.santa.setFlipX(dx < 0);
            this.santa.play('santa_walk_side', true);
          } else {
            npc.facing = dy > 0 ? 'down' : 'up';
            this.santa.setFlipX(false);
            this.santa.play(dy > 0 ? 'santa_walk_down' : 'santa_walk_up', true);
          }
          npc.walkPhase += dt * 8.6;
          this.santa.setRotation(Math.sin(npc.walkPhase) * 0.035);
        } else {
          npc.path.shift();
          if (npc.path.length === 0 && npc.target) {
            const act = npc.target;
            this.santa.setRotation(0);
            npc.facing = act.facing || 'down';
            if (act.sitting && act.seatId && !this.occupiedSeats.has(act.seatId)) {
              npc.sitting = true;
              npc.seatId = act.seatId;
              npc.seatDepth = act.seatDepth ?? (act.y + 2);
              this.occupiedSeats.add(act.seatId);
              npc.state = 'SITTING';
              this.setCharAnimState(this.santa, 'santa', 'sitting_transition', npc.facing, { force: true });
              this.tweens.add({
                targets: this.santa,
                x: act.x,
                y: act.y,
                duration: 290,
                ease: 'Sine.easeOut',
                onComplete: () => {
                  this.santa.setDepth(npc.seatDepth);
                },
              });
            } else {
              npc.sitting = false;
              npc.state = 'IDLE';
              this.santa.setFlipX(npc.facing === 'left');
              if (act.idleAnim && this.anims.exists(act.idleAnim) && npc.facing !== 'up') {
                this.santa.play(act.idleAnim, true);
              } else {
                this.playCharIdleAnim(this.santa, 'santa', npc.facing);
              }
            }
            npc.waitTimer = Phaser.Math.Between(act.duration[0], act.duration[1]);
            npc.idleActionTimer = 2.4 + Math.random() * 2.6;
            if (act.emote && Math.random() < 0.72) {
              this.spawnBubble(this.santa.x, this.santa.y - 72, act.emote);
            }
            npc.target = null;
          }
        }
        return;
      }

      npc.idleActionTimer -= dt;
      if (npc.idleActionTimer <= 0 && !npc.sitting) {
        const distYana = Phaser.Math.Distance.Between(this.santa.x, this.santa.y, this.yana.x, this.yana.y);
        const roll = Math.random();
        if (distYana < 130 && roll < 0.45) {
          this.santa.setFlipX(false).play('santa_wave_pose', true);
          this.spawnBubble(this.santa.x, this.santa.y - 72, 'fx_heart');
        } else if (roll < 0.28) {
          this.santa.setFlipX(false).play('santa_hum_pose', true);
          this.spawnBubble(this.santa.x, this.santa.y - 72, 'fx_note');
        } else if (roll < 0.5) {
          this.santa.setFlipX(false).play('santa_sparkle_pose', true);
        } else if (roll < 0.72) {
          this.santa.setFlipX(Math.random() < 0.5).play('santa_curious_pose', true);
        } else if (roll < 0.86) {
          this.santa.setFlipX(false).play('santa_shy_pose', true);
        } else {
          const dirs = ['down', 'left', 'right', 'up'];
          npc.facing = dirs[Math.floor(Math.random() * dirs.length)];
          this.playCharIdleAnim(this.santa, 'santa', npc.facing);
        }
        npc.idleActionTimer = 3.0 + Math.random() * 3.8;
      }

      npc.waitTimer -= dt * 1000;
      if (npc.waitTimer <= 0) {
        if (npc.sitting && npc.seatId) {
          const exit = this.getSeatExit(npc.seatId);
          if (exit) this.santa.setPosition(exit.x, exit.y);
          this.occupiedSeats.delete(npc.seatId);
          npc.sitting = false;
          npc.seatId = null;
          npc.seatDepth = null;
          this.setCharAnimState(this.santa, 'santa', 'standing_transition', npc.facing, { force: true });
        }
        const acts = NPC_ACTIVITIES.santa;
        const candidates = acts.filter((a, i) => i !== npc.activityIdx && (!a.seatId || !this.occupiedSeats.has(a.seatId)));
        const nextAct = candidates[Math.floor(Math.random() * candidates.length)] || acts[0];
        npc.activityIdx = acts.indexOf(nextAct);

        const destX = nextAct.approachX ?? nextAct.x;
        const destY = nextAct.approachY ?? nextAct.y;
        const route = this.pathfinder.findPath(this.santa.x, this.santa.y, destX, destY);

        if (route.length > 0) {
          npc.target = nextAct;
          npc.path = route;
          npc.state = 'WALKING';
        } else {
          npc.waitTimer = 2800 + Math.random() * 2000;
        }
      }
    }

    updateNpcSocialReactions() {
      const list = Object.values(this.npcs);
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          if (a.state !== 'IDLE' || b.state !== 'IDLE') continue;
          const d = Phaser.Math.Distance.Between(a.sprite.x, a.sprite.y, b.sprite.x, b.sprite.y);
          if (d < 86 && Math.random() < 0.0028) {
            const dx = b.sprite.x - a.sprite.x;
            a.facing = dx >= 0 ? 'right' : 'left';
            b.facing = dx >= 0 ? 'left' : 'right';
            this.playCharIdleAnim(a.sprite, a.key, a.facing);
            this.playCharIdleAnim(b.sprite, b.key, b.facing);
            this.spawnBubble(a.sprite.x, a.sprite.y - 68, 'fx_heart');
            this.spawnBubble(b.sprite.x, b.sprite.y - 68, 'fx_note');
          }
        }
      }
    }

    updateAtmosphere(t, dt) {
      const { SPECIAL_GIFT_POS, DINING_EVENT_LAYOUT } = window.XmasApp;
      for (const fl of this.fairyLights) {
        const wave = 0.55 + 0.45 * Math.sin(t * 2.6 + fl.phase);
        fl.sprite.setAlpha(this.lightsOn ? 0.5 + wave * 0.5 : 0.72 + wave * 0.28);
      }

      const fireBoost = this.fireStrong ? 1.15 : 0.72;
      for (const f of this.fireFlames) {
        const h = (12 + 8 * Math.abs(Math.sin(t * 7.5 + f.phase))) * fireBoost;
        f.sprite.height = h;
        f.sprite.y = f.baseY - h / 2 + 4;
        f.sprite.x = f.baseX + Math.sin(t * 9 + f.phase) * 1.4;
      }

      for (const e of this.fireEmbers) {
        e.sprite.y -= e.speed * dt * fireBoost;
        e.sprite.x += Math.sin(t * 4 + e.phase) * 12 * dt;
        const age = e.y0 - e.sprite.y;
        e.sprite.setAlpha(Math.max(0, 1 - age / 42));
        if (age > 42) {
          e.sprite.y = e.y0 - 4;
          e.sprite.x = e.x0 + (Math.random() - 0.5) * 26;
        }
      }

      for (const s of this.windowSnow) {
        s.sprite.y += s.speed * dt;
        s.sprite.x += Math.sin(t * 1.4 + s.maxX) * 8 * dt;
        if (s.sprite.y > s.maxY) {
          s.sprite.y = s.minY;
          s.sprite.x = s.minX + Math.random() * (s.maxX - s.minX);
        }
      }

      for (const st of this.steamParticles) {
        const cyc = (t * 0.55 + st.phase) % 1;
        st.sprite.y = st.y0 - cyc * 24;
        st.sprite.x = st.x0 + Math.sin(t * 2 + st.phase) * 4;
        st.sprite.setAlpha((1 - cyc) * 0.34);
        st.sprite.setScale(0.7 + cyc * 0.8);
      }

      for (const l of this.lightSprites) {
        const base = this.lightsOn ? 0.2 : 0.62;
        const flick = l.cfg.flicker ? 0.05 * Math.sin(t * 5.2 + l.phase) : 0;
        const fireScale = l.cfg.color === 0xff9a44 && !this.fireStrong ? 0.68 : 1;
        l.sprite.setAlpha((base + flick) * l.cfg.strength * fireScale);
      }

      if (this.specialGiftSprite?.visible && this.santaEvent?.canPrompt()) {
        const pulse = 0.36 + 0.22 * Math.sin(t * 3.1);
        this.specialGiftGlow?.setAlpha(pulse).setScale(0.35 + 0.04 * Math.sin(t * 3.1));
        this.giftSparkleTimer -= dt;
        if (this.giftSparkleTimer <= 0) {
          this.spawnBubble(
            SPECIAL_GIFT_POS.x + (Math.random() - 0.5) * 32,
            SPECIAL_GIFT_POS.y - 28,
            'fx_sparkle'
          );
          this.giftSparkleTimer = 2.1 + Math.random() * 1.4;
        }
      }

      if (this.santaEvent?.areContentsRevealed() && this.keepsakeGlow?.visible) {
        const pulse = 0.24 + 0.16 * Math.sin(t * 2.4);
        this.keepsakeGlow.setAlpha(pulse).setScale(0.35 + 0.04 * Math.sin(t * 2.4));
        if (this.keepsakeGlobeSprite?.visible) {
          this.keepsakeGlobeSprite.setScale(0.145 + 0.004 * Math.sin(t * 2.2));
        }
        if (this.keepsakeLetterSprite?.visible) {
          this.keepsakeLetterSprite.setScale(1.18 + 0.03 * Math.sin(t * 2.6 + 0.8));
        }
        this.giftSparkleTimer -= dt;
        if (this.giftSparkleTimer <= 0 && !this.santaEvent?.isPlaying()) {
          const { KEEPSAKE_GLOBE_POS, KEEPSAKE_LETTER_POS } = window.XmasApp;
          const onLetter = Math.random() < 0.5;
          this.spawnBubble(
            (onLetter ? KEEPSAKE_LETTER_POS.x : KEEPSAKE_GLOBE_POS.x) + (Math.random() - 0.5) * 18,
            (onLetter ? KEEPSAKE_LETTER_POS.y : KEEPSAKE_GLOBE_POS.y) - 18,
            'fx_sparkle'
          );
          this.giftSparkleTimer = 2.6 + Math.random() * 1.8;
        }
      }

      if (this.dinnerEvent?.canTrigger() && this.dinnerGlow?.visible) {
        const pulse = 0.2 + 0.14 * Math.sin(t * 2.6);
        this.dinnerGlow.setAlpha(pulse).setScale(0.72 + 0.08 * Math.sin(t * 2.6));
        this.dinnerSparkleTimer -= dt;
        if (this.dinnerSparkleTimer <= 0) {
          this.spawnBubble(
            DINING_EVENT_LAYOUT.tableCenterX + (Math.random() - 0.5) * 140,
            DINING_EVENT_LAYOUT.tableCenterY - 24,
            'fx_sparkle'
          );
          this.dinnerSparkleTimer = 2.4 + Math.random() * 1.5;
        }
      }
    }

    updateNearestInteract() {
      if (this.dialogueOpen || this.isSleeping || this.santaEvent?.state === 'CONFIRMATION') {
        this.interactRing.setVisible(false);
        return;
      }

      let best = null;
      let bestDist = Infinity;

      let bestSpecial = null;
      let bestSpecialDist = Infinity;
      const contentsRevealed = Boolean(this.santaEvent?.areContentsRevealed());
      const dinnerReady = Boolean(this.dinnerEvent?.canTrigger());
      for (const item of this.interactables) {
        if (item.action === 'santa_surprise') {
          if (!this.santaEvent?.canPrompt()) continue;
        } else if (item.action === 'reopen_letter' || item.action === 'reopen_snow_globe') {
          if (!contentsRevealed) continue;
        } else if (item.id === 'dining_table' && dinnerReady) {
          // Top priority when dinner event is unlocked
        } else {
          continue;
        }
        const d = Phaser.Math.Distance.Between(this.yana.x, this.yana.y, item.x, item.y);
        if (d < item.dist && d < bestSpecialDist) {
          bestSpecialDist = d;
          bestSpecial = item;
        }
      }
      if (bestSpecial) {
        best = bestSpecial;
        bestDist = bestSpecialDist;
      }

      if (!best) {
        for (const item of this.interactables) {
          if (
            item.action === 'santa_surprise' ||
            item.action === 'reopen_letter' ||
            item.action === 'reopen_snow_globe'
          ) continue;
          const d = Phaser.Math.Distance.Between(this.yana.x, this.yana.y, item.x, item.y);
          if (d < item.dist && d < bestDist) {
            bestDist = d;
            best = item;
          }
        }
      }

      if (!best) {
        if (this.santaPresent && this.santa?.visible) {
          const sDist = Phaser.Math.Distance.Between(this.yana.x, this.yana.y, this.santa.x, this.santa.y);
          if (sDist < 72 && sDist < bestDist) {
            bestDist = sDist;
            best = { id: 'santa', npcKey: 'santa', x: this.santa.x, y: this.santa.y, label: 'Talk to Klaus', icon: 'heart' };
          }
        }
        Object.values(this.npcs).forEach((n) => {
          const d = Phaser.Math.Distance.Between(this.yana.x, this.yana.y, n.sprite.x, n.sprite.y);
          if (d < 70 && d < bestDist) {
            bestDist = d;
            best = { id: n.key, npcKey: n.key, x: n.sprite.x, y: n.sprite.y, label: `Talk to ${n.name}`, icon: 'chat' };
          }
        });
      }

      if (!best) {
        const uDist = Phaser.Math.Distance.Between(this.yana.x, this.yana.y, this.usagi.x, this.usagi.y);
        if (uDist < 78) {
          bestDist = uDist;
          best = { id: 'usagi', npcKey: 'usagi', x: this.usagi.x, y: this.usagi.y, label: 'Pet Usagi', icon: 'heart' };
        }
      }

      const prevId = this.nearestInteract?.id || null;
      this.nearestInteract = best;

      if (best) this.interactRing.setPosition(best.x, best.y + 4).setVisible(true);
      else this.interactRing.setVisible(false);

      if ((best?.id || null) !== prevId) {
        this.callbacks.onInteractTarget?.(best ? { id: best.id, label: best.label, icon: best.icon } : null);
      }
    }

    triggerInteract() {
      const { CHARACTER_DIALOGUES, OBJECT_DIALOGUES, DINNER_AFTER_DIALOGUE, TILE, christmasAudio } = window.XmasApp;
      christmasAudio.unlock();
      if (this.cinematic?.active || this.isPaused || this.isStandingFromIntro) return;
      if (this.santaEvent?.state === 'PLAYING' || this.santaEvent?.state === 'CONFIRMATION') return;
      if (this.dinnerEvent?.isPlaying()) return;
      if (this.dialogueOpen) {
        this.callbacks.onAdvanceDialogue?.();
        return;
      }
      if (this.isSleeping) {
        this.wakeUp();
        return;
      }

      const target = this.nearestInteract;
      if (!target) return;

      if (target.action === 'santa_surprise') {
        if (!this.santaEvent?.canPrompt()) return;
        christmasAudio.playChime(783.99);
        this.santaEvent.requestConfirmation();
        return;
      }

      if (target.action === 'reopen_letter') {
        if (!this.santaEvent?.areContentsRevealed()) return;
        this.openLetterKeepsake();
        return;
      }

      if (target.action === 'reopen_snow_globe') {
        if (!this.santaEvent?.areContentsRevealed()) return;
        this.openSnowGlobeKeepsake();
        return;
      }

      if (target.npcKey) {
        const key = target.npcKey;
        const lines = CHARACTER_DIALOGUES[key];
        const line = lines[this.dialogCounters[key] % lines.length];
        this.dialogCounters[key] += 1;

        if (key === 'usagi') {
          christmasAudio.playUsagiSound();
          this.usagiState = 'cheer';
          this.usagiStateTimer = 3.4;
          this.setCharAnimState(this.usagi, 'usagi', 'sitting_transition', 'down', { force: true });
          this.spawnBubble(this.usagi.x, this.usagi.y - 44, 'fx_heart');
        } else if (key === 'santa') {
          christmasAudio.playChristmasBells(true);
          if (!this.santaNpc?.sitting) {
            this.santa.setFlipX(false).setRotation(0);
            this.santa.play('santa_wave_pose', true);
          }
          this.spawnBubble(this.santa.x, this.santa.y - 72, 'fx_heart');
        } else {
          christmasAudio.playChime(587.33);
          const npc = this.npcs[key];
          this.spawnBubble(npc.sprite.x, npc.sprite.y - 70, 'fx_heart');
        }
        this.playerState = 'INTERACTING';
        this.dialogueOpen = true;
        this.callbacks.onDialogueOpen?.([line]);
        return;
      }

      if (target.action === 'toggle_lights') {
        this.setLightsState(!this.lightsOn);
        this.spawnBubble(this.yana.x, this.yana.y - 68, 'fx_sparkle');
        return;
      }

      if (target.action === 'fireplace') {
        this.fireStrong = !this.fireStrong;
        christmasAudio.playChime(this.fireStrong ? 523.25 : 440);
        this.spawnBubble(9.9 * TILE, 12.1 * TILE, 'fx_sparkle');
        this.playerState = 'INTERACTING';
        this.dialogueOpen = true;
        this.callbacks.onDialogueOpen?.(OBJECT_DIALOGUES.fireplace_warm);
        return;
      }

      if (target.action === 'sit' && target.seat) {
        this.sitOnSeat(target.seat);
        return;
      }

      if (target.action === 'sleep') {
        this.goToSleep();
        return;
      }

      if (target.id === 'dining_table') {
        if (this.dinnerEvent?.canTrigger()) {
          this.dinnerEvent.start();
          return;
        }
        if (this.dinnerEvent?.isCompleted()) {
          christmasAudio.playChime(659.25);
          this.playerState = 'INTERACTING';
          this.dialogueOpen = true;
          this.callbacks.onDialogueOpen?.(DINNER_AFTER_DIALOGUE);
          return;
        }
      }

      if (target.dialogKey && OBJECT_DIALOGUES[target.dialogKey]) {
        christmasAudio.playChime(659.25);
        if (target.dialogKey === 'christmas_tree' || target.dialogKey.startsWith('presents_')) {
          this.spawnBubble(target.x, target.y - 42, 'fx_sparkle');
        }
        this.playerState = 'INTERACTING';
        this.dialogueOpen = true;
        this.callbacks.onDialogueOpen?.(OBJECT_DIALOGUES[target.dialogKey]);
      }
    }

    goToSleep() {
      const { TILE, christmasAudio } = window.XmasApp;
      this.isSleeping = true;
      this.playerState = 'SLEEPING';
      this.yana.setPosition(3.3 * TILE, 4.1 * TILE);
      this.facing = 'down';
      this.playCharIdleAnim(this.yana, 'yana', 'down');
      christmasAudio.playChime(392);
      this.tweens.add({ targets: this.sleepOverlay, alpha: 0.62, duration: 900, ease: 'Sine.easeInOut' });
      this.callbacks.onInteractTarget?.({ id: 'wake', label: 'Wake Up', icon: 'sun' });
    }

    wakeUp() {
      const { TILE, christmasAudio } = window.XmasApp;
      if (!this.isSleeping) return;
      this.isSleeping = false;
      this.playerState = 'IDLE';
      this.yana.setPosition(5.2 * TILE, 4.7 * TILE);
      christmasAudio.playChime(587.33);
      this.tweens.add({ targets: this.sleepOverlay, alpha: 0, duration: 600, ease: 'Sine.easeOut' });
    }

    shutdown() {
      this.scale.off('resize', this.handleResize, this);
      this.clearEventMovers();
      this.stopCelebrationReaction();
      this.clearCelebrationEffects();
      this.destroyStartLayer();
      this.cinematic?.stop(true);
      this.santaEvent?.destroy();
      this.dinnerEvent?.destroy();
    }
  }

  window.XmasApp.HouseScene = HouseScene;
})();
