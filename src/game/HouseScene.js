import Phaser from 'phaser';
import {
  TILE,
  MAP_COLS,
  MAP_ROWS,
  WORLD_W,
  WORLD_H,
  ROOMS,
  DOORWAYS,
  WINDOWS,
  FURNITURE,
  RUGS,
  LIGHT_SOURCES,
  NPC_ACTIVITIES,
  SPECIAL_GIFT_POS,
  KEEPSAKE_GLOBE_POS,
  KEEPSAKE_LETTER_POS,
  DINING_EVENT_LAYOUT,
  TOP_WALLS_X,
  buildWallColliders,
  ROOM_LABELS_AT,
} from './houseData.js';
import { CHARACTER_DIALOGUES, OBJECT_DIALOGUES, DINNER_AFTER_DIALOGUE, PORTRAITS } from './dialogueData.js';
import { generateHouseTextures, createSeatedTexture } from './textures.js';
import { HousePathfinder } from './pathfinding.js';
import { CinematicController } from './CinematicController.js';
import { SantaEventController } from './SantaEventController.js';
import { ChristmasDinnerController } from './ChristmasDinnerController.js';
import { christmasAudio } from '../audio/ChristmasAudio.js';

const LETTER_STORAGE_KEY = 'olch_christmas_letter_unlocked_v1';

const SPRITE_FILES = [
  'yana_front', 'yana_side1', 'yana_back', 'yana_w_front', 'yana_w_side1', 'yana_w_side2', 'yana_w_back',
  'yuno_front', 'yuno_side1', 'yuno_back', 'yuno_w_front', 'yuno_w_side1', 'yuno_w_back1', 'yuno_w_back2',
  'reze_front', 'reze_happy', 'reze_back', 'reze_w_front', 'reze_w_side1', 'reze_w_side2', 'reze_w_back',
  'reze_w_side_f0', 'reze_w_side_f1', 'reze_w_side_f2', 'reze_w_side_f3',
  'zerotwo_front', 'zerotwo_pose1', 'zerotwo_happy', 'zerotwo_smile',
  'zerotwo_w_side1', 'zerotwo_w_side2', 'zerotwo_w_front', 'zerotwo_w_side3', 'zerotwo_w_back',
  'usagi_front', 'usagi_side', 'usagi_back', 'usagi_hop1', 'usagi_hop2', 'usagi_happy',
  'usagi_jump', 'usagi_bounce', 'usagi_roll', 'usagi_sleep',
  'usagi_wink', 'usagi_cheer', 'usagi_sing', 'usagi_curious',
  // Santa Klaus revamped pure-black-extraction sprite set (all side/walk/kneel/sack sprites face RIGHT)
  'santa_front', 'santa_back', 'santa_side', 'santa_idle',
  'santa_walk1', 'santa_walk2', 'santa_walk3',
  'santa_sack', 'santa_sack_run', 'santa_sit', 'santa_kneel',
  'santa_curious', 'santa_hum', 'santa_shy', 'santa_sparkle', 'santa_wave',
  // Lucy extracted transparent orthographic sprite set + full 4-frame walk cycles (lucy_side faces LEFT)
  'lucy_front', 'lucy_side', 'lucy_side_r', 'lucy_back',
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

export class HouseScene extends Phaser.Scene {
  constructor(callbacks) {
    super('HouseScene');
    this.callbacks = callbacks || {};
    this.joyInput = { x: 0, y: 0 };
    this.isPaused = false;
    this.dialogueOpen = false;
    this.lightsOn = true;
    this.fireStrong = true;
    this.playerState = 'IDLE'; // 'IDLE' | 'WALKING' | 'SITTING' | 'INTERACTING' | 'SLEEPING'
    this.isSitting = false;
    this.currentSeat = null;
    this.isSleeping = false;
    this.lastRoom = '';
    this.facing = 'down';
    this.walkPhase = 0;
    this.stepTimer = 0;
    this.idleTimer = 0;
    this.usagiState = 'follow';
    this.usagiStateTimer = 0;
    this.usagiWanderTarget = null;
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
    // Camera zoom state (independent of collision/pathfinding)
    this.baseZoom = 1.12;
    this.isCloseUp = false;
    this.zoomLockedByEvent = false;
    // Celebration reactions & floating heart particle manager
    this.celebrationReactions = [];
    this.celebrationTimers = [];
    this.celebrationParticles = [];
  }

  preload() {
    this.load.on('progress', (val) => {
      this.callbacks.onLoadProgress?.(Math.round(val * 100));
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
    generateHouseTextures(this);
    this.createSeatedTextures();
    this.createAnimations();
    this.buildHouseMap();
    this.pathfinder = new HousePathfinder(this.solidRects);

    // Create event state controllers FIRST so the initial closed gift state is applied before anything renders!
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

    // Guarantee fresh experience always begins with closed gift box & AVAILABLE Santa event + LOCKED Dinner event
    this.syncGiftBoxState();
    this.syncDinnerIndicator(false);
    this.callbacks.onSantaEventState?.('AVAILABLE');
    this.callbacks.onDinnerStateChange?.('LOCKED');

    // Hold on the peaceful snowy cottage Start screen until the player explicitly presses Start!
    this.showStartScreen();
    this.callbacks.onReady?.();
  }

  createSeatedTextures() {
    // Generate real bent-knee sitting poses from each character's actual pixel-art sprites
    ['yana', 'yuno', 'reze', 'zerotwo', 'lucy'].forEach((k) => {
      createSeatedTexture(this, `${k}_front`, `${k}_sit_down`, 'down');
      createSeatedTexture(this, `${k}_back`, `${k}_sit_up`, 'up');
    });
  }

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

    // USAGI
    mk('usagi_idle', ['usagi_front', 'usagi_happy'], 1.5);
    mk('usagi_hop', ['usagi_hop1', 'usagi_hop2', 'usagi_bounce'], 6.8);
    mk('usagi_sleep', ['usagi_sleep'], 1);
    mk('usagi_cheer', ['usagi_cheer', 'usagi_wink', 'usagi_sing'], 2.4);

    // SANTA KLAUS — revamped animations (side/walk/sack/kneel frames all face RIGHT)
    mk('santa_idle_down', ['santa_front'], 1);
    mk('santa_idle_up', ['santa_back'], 1);
    mk('santa_idle_side', ['santa_side'], 1);
    mk('santa_idle_front', ['santa_idle'], 1);
    mk('santa_idle_sack', ['santa_sack'], 1);
    mk('santa_walk_down', ['santa_front', 'santa_idle'], 3.2);
    mk('santa_walk_up', ['santa_back'], 1);
    mk('santa_walk_side', ['santa_walk1', 'santa_walk2', 'santa_walk3', 'santa_walk2'], 6.2);
    mk('santa_walk_sack', ['santa_sack', 'santa_sack_run'], 5.2);
    mk('santa_sit_down', ['santa_sit'], 1);
    mk('santa_sit_up', ['santa_back'], 1);
    mk('santa_sit_pose', ['santa_sit'], 1);
    mk('santa_kneel_pose', ['santa_kneel'], 1);
    mk('santa_wave_pose', ['santa_wave'], 1);
    mk('santa_hum_pose', ['santa_hum'], 1);
    mk('santa_curious_pose', ['santa_curious'], 1);
    mk('santa_sparkle_pose', ['santa_sparkle'], 1);
    mk('santa_shy_pose', ['santa_shy'], 1);

    // LUCY — faithful orthographic sprites + full 4-frame alternating walk cycles (lucy_side faces LEFT)
    mk('lucy_idle_down', ['lucy_front'], 1);
    mk('lucy_idle_up', ['lucy_back'], 1);
    mk('lucy_idle_side', ['lucy_side'], 1);
    mk('lucy_sit_down', ['lucy_sit_down'], 1);
    mk('lucy_sit_up', ['lucy_sit_up'], 1);
    mk('lucy_walk_down', ['lucy_w_down0', 'lucy_w_down1', 'lucy_w_down2', 'lucy_w_down3'], 7.0);
    mk('lucy_walk_up', ['lucy_w_up0', 'lucy_w_up1', 'lucy_w_up2', 'lucy_w_up3'], 7.0);
    mk('lucy_walk_side', ['lucy_w_side0', 'lucy_w_side1', 'lucy_w_side2', 'lucy_w_side3'], 7.2);
  }

  playCharIdleAnim(sprite, charKey, facing) {
    const f = facing || 'down';
    sprite.setRotation(0);
    if (sprite.anims) sprite.anims.timeScale = 1;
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
    sprite.setFlipX(false);
    const animKey = facing === 'up' ? `${charKey}_sit_up` : `${charKey}_sit_down`;
    if (this.anims.exists(animKey)) {
      sprite.play(animKey, true);
    } else {
      this.playCharIdleAnim(sprite, charKey, facing);
    }
  }

  buildHouseMap() {
    this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 0x100c18).setDepth(-100);

    // Room floors — verify every texture key exists before drawing (prevents missing black/green placeholders!)
    ROOMS.forEach((room) => {
      const texKey = `tile_${room.floor}`;
      const safeKey = this.textures.exists(texKey) ? texKey : 'tile_wood_honey';
      for (let ty = room.y; ty < room.y + room.h; ty++) {
        for (let tx = room.x; tx < room.x + room.w; tx++) {
          this.add.image(tx * TILE + TILE / 2, ty * TILE + TILE / 2, safeKey).setDepth(0);
        }
      }
      // Doorway floor transition strip on row 10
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

    // Doorway top evergreen garlands
    DOORWAYS.forEach((d) => {
      const cx = (d.x + d.w / 2) * TILE;
      this.add.rectangle(cx, 10 * TILE - 1, d.w * TILE + 10, 6, 0x265e41).setDepth(12);
      this.add.rectangle(cx, 10 * TILE + 2, d.w * TILE + 4, 2, 0xe8c46b).setDepth(13);
    });

    // Snowy Windows with live falling snow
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

    // Floor Rugs
    RUGS.forEach((rug) => {
      this.add.image((rug.x + rug.w / 2) * TILE, (rug.y + rug.h / 2) * TILE, rug.texture)
        .setDisplaySize(rug.w * TILE, rug.h * TILE)
        .setDepth(2);
    });

    this.solidRects = buildWallColliders();

    // Place Furniture with precise chair/sofa depth layering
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
        // Chair backrest stays neatly BEHIND anyone seated on it!
        sp.setDepth(fy + fh - 16);
      } else if (f.seatLayer === 'chair_south') {
        // South chair backrest supports the back rim IN FRONT of seated lower hips
        sp.setDepth(fy + fh + 2);
      } else if (f.seatLayer === 'sofa' || f.seatLayer === 'armchair') {
        // Sofa & armchair sit cleanly behind the seated character's hips/back!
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
        // Dining chairs are REAL solid non-passable obstacles matching their visible seat, back & legs!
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

  // Dedicated Special Glowing Gift Box (closed & opened states) + Keepsake Snow Globe & Letter props beside the Christmas tree!
  buildSpecialGift() {
    const gx = SPECIAL_GIFT_POS.x;
    const gy = SPECIAL_GIFT_POS.y;

    this.specialGiftGlow = this.add.image(gx, gy - 16, 'glow_radial')
      .setTint(0xffd26a)
      .setDisplaySize(92, 92)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.45)
      .setDepth(gy - 2)
      .setVisible(true);

    // CLOSED gift box — sole trigger for the Santa Klaus surprise event!
    this.specialGiftSprite = this.add.image(gx, gy, 'prop_special_gift')
      .setOrigin(0.5, 0.92)
      .setScale(0.32)
      .setDepth(gy)
      .setVisible(true)
      .setInteractive(new Phaser.Geom.Rectangle(-16, -16, 181, 186), Phaser.Geom.Rectangle.Contains);
    this.specialGiftSprite.input.cursor = 'pointer';

    // Tapping directly on the CLOSED special gift box opens the confirmation prompt cleanly
    this.specialGiftSprite.on('pointerdown', () => {
      if (this.waitingForStart || this.cinematic?.active || this.isPaused || this.dialogueOpen) return;
      if (!this.santaEvent?.canPrompt()) return;
      christmasAudio.unlock();
      christmasAudio.playChime(783.99);
      this.santaEvent.requestConfirmation();
    });

    // OPENED gift box — stays visibly open behind the keepsake snow globe & letter once opened!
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

    // ── Keepsake Snow Globe & Folded Parchment Letter (revealed ONLY after the Santa event opens & finishes!) ──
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

    // Apply initial closed state immediately from the single event-state controller
    this.syncGiftBoxState();
  }

  // Subtle warm festive glow halo at the dining table ONLY after Christmas Eve Dinner unlocks!
  buildDinnerIndicator() {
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

  // Single visual synchronizer locking the gift box & revealed keepsakes to SantaEventController state
  syncGiftBoxState() {
    const canPrompt = Boolean(this.santaEvent?.canPrompt());
    const giftOpen = Boolean(this.santaEvent?.isGiftOpen());
    const contentsRevealed = Boolean(this.santaEvent?.areContentsRevealed());
    const isPlaying = Boolean(this.santaEvent?.isPlaying());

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
    this.syncGiftBoxState();
  }

  openLetterKeepsake() {
    christmasAudio.unlock();
    christmasAudio.playChime(783.99, 0.14);
    this.setJoystickInput(0, 0);
    this.playerState = 'INTERACTING';
    this.dialogueOpen = true;
    this.callbacks.onLetterOpen?.(true);
  }

  openSnowGlobeKeepsake() {
    christmasAudio.unlock();
    christmasAudio.playMagicGlobe();
    this.setJoystickInput(0, 0);
    this.playerState = 'INTERACTING';
    this.dialogueOpen = true;
    this.callbacks.onSnowGlobeKeepsakeOpen?.();
  }

  buildCharacters() {
    const addShadow = (x, y, w = 34, h = 12) =>
      this.add.ellipse(x, y, w, h, 0x120a0a, 0.38).setDepth(y - 1);

    // ── YANA (Main Playable Character) ──
    const startX = 7.4 * TILE;
    const startY = 18.2 * TILE;
    this.yanaShadow = addShadow(startX, startY, 32, 12);
    this.yana = this.add.sprite(startX, startY, 'yana_front')
      .setOrigin(0.5, 0.96)
      .setScale(0.54)
      .setDepth(startY);
    this.playCharIdleAnim(this.yana, 'yana', 'down');

    // ── USAGI (Companion Bunny) ──
    this.usagiShadow = addShadow(startX - 42, startY + 8, 26, 10);
    this.usagi = this.add.sprite(startX - 42, startY + 8, 'usagi_front')
      .setOrigin(0.5, 0.95)
      .setScale(0.62)
      .setDepth(startY + 8);
    this.usagi.play('usagi_idle');

    // ── SANTA KLAUS (Hidden until player explicitly confirms the Christmas surprise event!) ──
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
      state: 'HIDDEN', // 'HIDDEN' | 'CINEMATIC' | 'IDLE' | 'WALKING' | 'SITTING' | 'WAVING' | 'INTERACTING'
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

    // ── YUNO, REZE, ZERO TWO, LUCY ──
    const makeNpc = (key, name, x, y, phaseOffset, scale = 0.54) => {
      const sh = addShadow(x, y, 32, 12);
      const sp = this.add.sprite(x, y, `${key}_front`)
        .setOrigin(0.5, 0.96)
        .setScale(scale)
        .setDepth(y);
      this.playCharIdleAnim(sp, key, 'down');
      return {
        key,
        name,
        sprite: sp,
        shadow: sh,
        facing: 'down',
        state: 'IDLE', // 'IDLE' | 'WALKING' | 'SITTING' | 'INTERACTING' | 'CINEMATIC'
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
    // Gentle cozy warm evening veil when lights are ON — leaves honey wood & kitchen cream tile rich & crisp!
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
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    this.baseZoom = this.getBaseZoom();
    this.isCloseUp = false;
    this.zoomLockedByEvent = false;
    cam.setZoom(this.baseZoom);
    cam.setFollowOffset(0, 26);
    cam.centerOn(this.yana.x, this.yana.y - 26);
  }

  getBaseZoom() {
    const w = this.scale.width;
    const h = this.scale.height;
    const minDim = Math.min(w, h);
    if (w < 640 && h > w) return 1.06;
    if (minDim < 500) return 0.98;
    if (w >= 1100) return 1.28;
    return 1.12;
  }

  getCloseUpZoom() {
    const w = this.scale.width;
    const h = this.scale.height;
    const minDim = Math.min(w, h);
    // Keep characters comfortably framed with breathing room on both desktop & mobile
    const factor = minDim < 480 ? 1.52 : 1.66;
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
    if (this.waitingForStart || this.cinematic?.active || this.santaEvent?.isPlaying()) return;
    if (this.isCloseUp) return;
    const cam = this.cameras.main;
    this.isCloseUp = true;
    this.baseZoom = this.getBaseZoom();
    // Smoothly frame Yana (slightly adjusted toward nearby friend if conversing)
    cam.startFollow(this.yana, true, 0.12, 0.12);
    cam.setFollowOffset(0, 26);
    cam.zoomTo(this.getCloseUpZoom(), 460, 'Sine.easeInOut', true);
    this.callbacks.onZoomChange?.(true);
  }

  zoomOutCharacter() {
    if (this.waitingForStart || this.cinematic?.active || this.santaEvent?.isPlaying()) return;
    if (!this.isCloseUp) return;
    const cam = this.cameras.main;
    this.isCloseUp = false;
    this.baseZoom = this.getBaseZoom();
    cam.startFollow(this.yana, true, 0.08, 0.08);
    cam.setFollowOffset(0, 26);
    cam.zoomTo(this.baseZoom, 460, 'Sine.easeInOut', true);
    this.callbacks.onZoomChange?.(false);
  }

  resetCameraZoomImmediate() {
    const cam = this.cameras.main;
    this.baseZoom = this.getBaseZoom();
    this.isCloseUp = false;
    this.zoomLockedByEvent = false;
    if (cam) {
      cam.zoomEffect?.reset();
      cam.panEffect?.reset();
      cam.setZoom(this.baseZoom);
      cam.setFollowOffset(0, 26);
    }
    this.callbacks.onZoomChange?.(false);
  }

  focusCameraCinematic(x, y, zoomMultiplier = 1.56, duration = 1200) {
    const cam = this.cameras.main;
    if (!cam) return;
    this.zoomLockedByEvent = true;
    this.isCloseUp = false;
    this.callbacks.onZoomChange?.(false);
    this.baseZoom = this.getBaseZoom();
    cam.stopFollow();
    const targetZoom = Math.min(2.15, Math.max(this.baseZoom * 1.12, this.baseZoom * zoomMultiplier));
    cam.pan(x, y, duration, 'Sine.easeInOut', true);
    cam.zoomTo(targetZoom, duration, 'Sine.easeInOut', true);
  }

  returnCameraFromCinematic(duration = 1100) {
    const cam = this.cameras.main;
    if (!cam) return;
    this.zoomLockedByEvent = false;
    this.isCloseUp = false;
    this.callbacks.onZoomChange?.(false);
    this.baseZoom = this.getBaseZoom();
    cam.pan(this.yana.x, this.yana.y - 26, duration, 'Sine.easeInOut', true);
    cam.zoomTo(this.baseZoom, duration, 'Sine.easeInOut', true);
    this.time.delayedCall(duration, () => {
      if (!this.zoomLockedByEvent && !this.santaEvent?.isPlaying() && !this.dinnerEvent?.isPlaying()) {
        cam.setFollowOffset(0, 26);
        cam.startFollow(this.yana, true, 0.08, 0.08);
      }
    });
  }

  handleResize() {
    this.updateCameraZoom(0);
  }

  beginPlayableState() {
    const cam = this.cameras.main;
    this.occupiedSeats.clear();

    this.yana.setVisible(true).setAlpha(1).setPosition(7.4 * TILE, 18.0 * TILE).setRotation(0);
    this.facing = 'down';
    this.playerState = 'IDLE';
    this.isSitting = false;
    this.currentSeat = null;
    this.isSleeping = false;
    this.playCharIdleAnim(this.yana, 'yana', 'down');

    this.usagi.setPosition(6.1 * TILE, 18.3 * TILE);
    this.usagi.play('usagi_idle');
    this.usagiState = 'follow';

    // Set friends to lively starting spots & short staggered wait timers so house feels alive immediately!
    this.npcs.yuno.sprite.setPosition(5.8 * TILE, 17.5 * TILE);
    this.npcs.yuno.state = 'IDLE';
    this.npcs.yuno.sitting = false;
    this.npcs.yuno.path = [];
    this.npcs.yuno.waitTimer = 1400;
    this.playCharIdleAnim(this.npcs.yuno.sprite, 'yuno', 'left');

    this.npcs.reze.sprite.setPosition(16.8 * TILE, 4.4 * TILE);
    this.npcs.reze.state = 'IDLE';
    this.npcs.reze.sitting = false;
    this.npcs.reze.path = [];
    this.npcs.reze.waitTimer = 2600;
    this.playCharIdleAnim(this.npcs.reze.sprite, 'reze', 'up');

    // Start Zero Two properly seated in the green armchair!
    this.npcs.zerotwo.sprite.setPosition(13.88 * TILE, 17.08 * TILE);
    this.npcs.zerotwo.state = 'SITTING';
    this.npcs.zerotwo.sitting = true;
    this.npcs.zerotwo.seatId = 'armchair_1';
    this.occupiedSeats.add('armchair_1');
    this.npcs.zerotwo.facing = 'down';
    this.npcs.zerotwo.path = [];
    this.npcs.zerotwo.waitTimer = 5000;
    this.playCharSitAnim(this.npcs.zerotwo.sprite, 'zerotwo', 'down');

    // Position Lucy independently at her designated cozy living-room spot
    if (this.npcs.lucy) {
      this.npcs.lucy.sprite.setPosition(15.6 * TILE, 14.35 * TILE);
      this.npcs.lucy.state = 'IDLE';
      this.npcs.lucy.sitting = false;
      this.npcs.lucy.path = [];
      this.npcs.lucy.waitTimer = 4200;
      this.playCharIdleAnim(this.npcs.lucy.sprite, 'lucy', 'down');
    }

    cam.fadeIn(500, 18, 12, 18);
    cam.startFollow(this.yana, true, 0.08, 0.08);
    this.updateCameraZoom();
    this.callbacks.onGameplayStart?.();
    this.emitRoomLabel();
  }

  showStartScreen() {
    this.waitingForStart = true;
    this.destroyStartLayer();
    const cam = this.cameras.main;
    this.startLayer = this.add.container(0, 0).setDepth(9500).setScrollFactor(0);
    const bg = this.add.rectangle(cam.width / 2, cam.height / 2, cam.width * 2.5, cam.height * 2.5, 0x0b1224);
    const img = this.add.image(cam.width / 2, cam.height / 2, 'cinematic_cottage');
    const coverScale = Math.max(cam.width / 640, cam.height / 420) * 1.08;
    img.setScale(coverScale);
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
    if (this.cinematic?.active) this.cinematic.stop(false);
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

  // Complete state reset returning the entire Christmas world cleanly to its initial Start screen
  restartExperience() {
    this.clearEventMovers();
    this.stopCelebrationReaction();
    this.clearCelebrationEffects();
    this.cinematic?.stop(true);
    this.santaEvent?.reset();
    this.dinnerEvent?.reset();
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.resetCameraZoomImmediate();

    // Clear any saved completion key so restart behaves identically to a fresh first visit
    try {
      window.localStorage.removeItem(LETTER_STORAGE_KEY);
    } catch {
      // Ignore storage errors cleanly
    }

    // Reset gameplay flags & counters
    this.occupiedSeats.clear();
    this.joyInput = { x: 0, y: 0 };
    this.isPaused = false;
    this.dialogueOpen = false;
    this.isSitting = false;
    this.currentSeat = null;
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

    // Synchronize gift box strictly back to its CLOSED initial state & hide revealed contents
    this.syncGiftBoxState();

    // Reset all character positions & idle states
    const startX = 7.4 * TILE;
    const startY = 18.2 * TILE;
    this.yana.setVisible(true).setAlpha(1).setRotation(0).setPosition(startX, startY);
    this.playCharIdleAnim(this.yana, 'yana', 'down');
    this.usagi.setVisible(true).setAlpha(1).setPosition(startX - 56, startY - 10).setFlipX(false);
    this.usagi.play('usagi_idle');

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

  // Reusable collision-aware scripted path mover so NO character walks through furniture or chairs during events!
  moveActorAlongPath(sprite, charKey, targetX, targetY, speed = 78, opts = {}) {
    if (!sprite) {
      opts.onComplete?.();
      return null;
    }
    const safeGoal = this.pathfinder.findOpenPoint(targetX, targetY);
    const path = this.pathfinder.findPath(sprite.x, sprite.y, safeGoal.x, safeGoal.y);
    // Remove any existing mover controlling this same sprite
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
            // Attempt one smart re-path around unexpected chair/corner obstacles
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

        // Update facing & animation cleanly
        if (m.charKey === 'usagi') {
          if (Math.abs(dx) > 4) m.sprite.setFlipX(dx > 0);
          m.sprite.play('usagi_hop', true);
        } else if (m.charKey === 'santa') {
          if (m.walkAnim) {
            m.sprite.setFlipX(m.walkAnim === 'santa_walk_sack' ? false : dx < 0);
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
          // Sync walk animation cadence naturally with scripted movement speed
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
          m.sprite.play(m.endAnim || 'usagi_idle', true);
        } else if (m.charKey === 'santa' && m.endAnim) {
          m.sprite.setFlipX(m.endFacing === 'left');
          m.sprite.play(m.endAnim, true);
        } else if (m.endFacing) {
          this.playCharIdleAnim(m.sprite, m.charKey, m.endFacing);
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

  // Soft gently-swaying floating heart used during the heartwarming Santa Klaus & Yana celebration
  spawnFloatingHeart(x, y, opts = {}) {
    if (!this.textures.exists('fx_heart')) return null;
    const scale = opts.scale || 1.05;
    const driftY = opts.driftY || 44;
    const sway = (opts.sway ?? (Math.random() - 0.5) * 18);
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

  // Start warm celebratory poses + floating hearts for nearby characters (no clapping)
  startCelebrationReaction(actorEntries, focusX, focusY) {
    this.stopCelebrationReaction();
    actorEntries.forEach((entry, idx) => {
      const { sprite, charKey } = entry;
      if (!sprite || !sprite.visible) return;
      const baseX = sprite.x;
      const baseY = sprite.y;

      // Face warmly toward Klaus & Yana while holding their spot with natural animations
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

      // Gentle repeating floating hearts rising above each happy friend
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

      this.celebrationReactions.push({
        sprite,
        charKey,
        baseX,
        baseY,
      });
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

  // Exact seat exit lookup so Yana, NPCs, AND Santa step outside solid chairs cleanly!
  getSeatExit(seatId) {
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

  // Smooth collision-escape helper returning nearest guaranteed standable point outside all solid rects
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

  // Push a sprite cleanly out if it ever accidentally overlaps a solid chair/furniture edge
  resolvePosition(sprite, radius = 10) {
    if (!sprite || this.canStand(sprite.x, sprite.y, radius)) return;
    const safe = this.findNearestStandable(sprite.x, sprite.y, radius);
    sprite.setPosition(safe.x, safe.y);
  }

  // Axis-separated movement with gentle corner nudge so characters glide around chair corners smoothly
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
        // Gentle corner slide when approaching a solid chair straight-on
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

    // Safety recovery: if somehow already trapped inside an obstacle, nudge cleanly outward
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
    const room = ROOM_LABELS_AT(this.yana.x, this.yana.y);
    if (room !== this.lastRoom) {
      this.lastRoom = room;
      this.callbacks.onRoomChange?.(room);
    }
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    const t = time / 1000;

    this.updateAtmosphere(t, dt);

    if (this.waitingForStart) {
      // Gently animate falling snow behind the Start button while keeping all intro animations paused!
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
      .setPosition(this.yana.x, this.yana.y - (this.isSitting ? 4 : 0))
      .setDepth(this.yana.y - 4)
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
      this.santaShadow.setPosition(this.santa.x, this.santa.y - (sSit ? 4 : 0)).setDepth(this.santa.y - 4).setVisible(true);
      if (sSit && this.santaNpc?.seatDepth) {
        this.santa.setDepth(this.santaNpc.seatDepth);
      } else {
        this.santa.setDepth(this.santa.y);
      }
    } else {
      this.santaShadow.setVisible(false);
    }

    Object.values(this.npcs).forEach((n) => {
      n.shadow.setPosition(n.sprite.x, n.sprite.y - (n.sitting ? 4 : 0)).setDepth(n.sprite.y - 4);
      if (n.sitting && n.seatDepth) {
        n.sprite.setDepth(n.seatDepth);
      } else {
        n.sprite.setDepth(n.sprite.y);
      }
    });
  }

  updatePlayer(dt) {
    if (this.dialogueOpen || this.santaEvent?.state === 'CONFIRMATION') {
      if (this.isSitting) this.playCharSitAnim(this.yana, 'yana', this.facing);
      else this.playCharIdleAnim(this.yana, 'yana', this.facing);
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

      this.playerState = 'WALKING';
      this.idleTimer = 0;
      const nx = ix / Math.max(1, mag);
      const ny = iy / Math.max(1, mag);
      const speed = 138;
      const dx = nx * speed * dt;
      const dy = ny * speed * dt;

      this.moveWithSlide(this.yana, dx, dy, 11);

      if (Math.abs(nx) > Math.abs(ny)) this.facing = nx > 0 ? 'right' : 'left';
      else this.facing = ny > 0 ? 'down' : 'up';

      this.playCharWalkAnim(this.yana, 'yana', this.facing);

      // Natural expressive walk sway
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
      if (this.isSitting) {
        this.playerState = 'SITTING';
        this.playCharSitAnim(this.yana, 'yana', this.facing);
      } else {
        this.playerState = 'IDLE';
        this.playCharIdleAnim(this.yana, 'yana', this.facing);
      }
    }
  }

  sitOnSeat(seat) {
    if (!seat) return;
    if (this.currentSeat) this.occupiedSeats.delete(this.currentSeat.id);
    this.isSitting = true;
    this.playerState = 'SITTING';
    this.currentSeat = seat;
    this.occupiedSeats.add(seat.id);
    this.facing = seat.facing || 'down';
    this.yana.setRotation(0);
    // Smooth gentle sit-down drop transition!
    this.tweens.add({
      targets: this.yana,
      x: seat.x,
      y: seat.y,
      duration: 210,
      ease: 'Sine.easeOut',
      onStart: () => this.playCharSitAnim(this.yana, 'yana', this.facing),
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
  }

  updateUsagi(dt) {
    if (this.isSleeping) {
      const bx = 6.5 * TILE;
      const by = 3.7 * TILE;
      const d = Phaser.Math.Distance.Between(this.usagi.x, this.usagi.y, bx, by);
      if (d > 12) {
        const a = Math.atan2(by - this.usagi.y, bx - this.usagi.x);
        this.usagi.x += Math.cos(a) * 92 * dt;
        this.usagi.y += Math.sin(a) * 92 * dt;
        this.usagi.setFlipX(Math.cos(a) > 0);
        this.usagi.play('usagi_hop', true);
      } else {
        this.usagi.setFlipX(false);
        this.usagi.play('usagi_sleep', true);
      }
      return;
    }

    this.usagiStateTimer -= dt;

    // Gentle pet-like idle animations when Yana stops moving
    if (this.idleTimer > 4.4 && this.usagiState === 'follow' && this.usagiStateTimer <= 0) {
      const r = Math.random();
      if (r < 0.28) {
        this.usagiState = 'sleep';
        this.usagiStateTimer = 5 + Math.random() * 4.5;
        this.usagi.play('usagi_sleep', true);
        return;
      } else if (r < 0.65) {
        this.usagiState = 'cheer';
        this.usagiStateTimer = 3.2;
        this.usagi.play('usagi_cheer', true);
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

    // Wake up cleanly & follow smoothly if Yana walks away comfortably far (> 98px)
    if (this.usagiState === 'sleep' || this.usagiState === 'cheer') {
      const distY = Phaser.Math.Distance.Between(this.usagi.x, this.usagi.y, this.yana.x, this.yana.y);
      if (distY > 98 || this.usagiStateTimer <= 0) {
        this.usagiState = 'follow';
      } else {
        return;
      }
    }

    // Directional pet-following offset: stays comfortably behind/beside Yana (~66–72px), never hugging or overlapping!
    const followOffsets = {
      down: { x: -56, y: -22 },
      up: { x: 52, y: 34 },
      left: { x: 64, y: 12 },
      right: { x: -64, y: 12 },
    };
    const off = followOffsets[this.facing] || followOffsets.down;
    let tx = this.usagiState === 'wander' && this.usagiWanderTarget ? this.usagiWanderTarget.x : this.yana.x + off.x;
    let ty = this.usagiState === 'wander' && this.usagiWanderTarget ? this.usagiWanderTarget.y : this.yana.y + off.y;

    // Gentle interactive-object clearance: step aside slightly if close to the player's target or key props!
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

    // Also maintain minimum comfortable personal space (~58px) from Yana herself so sprites never overlap awkwardly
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
      const spd = dist > 190 ? 132 : Phaser.Math.Clamp(dist * 1.9, 52, 102);
      const mx = (dx / dist) * spd * dt;
      const my = (dy / dist) * spd * dt;
      this.moveWithSlide(this.usagi, mx, my, 9);
      if (Math.abs(dx) > 6) this.usagi.setFlipX(dx > 0);
      this.usagi.play('usagi_hop', true);
    } else {
      if (this.usagiState === 'wander' && this.usagiStateTimer <= 0) this.usagiState = 'follow';
      this.usagi.play('usagi_idle', true);
    }
  }

  // Rich autonomous NPC routines with BFS pathfinding, chair alignment, idle glances & expressions!
  updateNpcs(dt) {
    Object.values(this.npcs).forEach((npc) => {
      // Face Yana warmly when talking to her!
      if (this.dialogueOpen && this.nearestInteract?.npcKey === npc.key) {
        const dx = this.yana.x - npc.sprite.x;
        const dy = this.yana.y - npc.sprite.y;
        const f = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        if (npc.sitting) this.playCharSitAnim(npc.sprite, npc.key, npc.facing);
        else this.playCharIdleAnim(npc.sprite, npc.key, f);
        return;
      }

      if (npc.state === 'WALKING' && npc.path.length > 0) {
        const wp = npc.path[0];
        const dx = wp.x - npc.sprite.x;
        const dy = wp.y - npc.sprite.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 6) {
          const spd = 62;
          const sx = (dx / dist) * spd * dt;
          const sy = (dy / dist) * spd * dt;
          const moved = this.moveWithSlide(npc.sprite, sx, sy, 9);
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
              npc.seatDepth = act.y + 4;
              this.occupiedSeats.add(act.seatId);
              npc.state = 'SITTING';
              this.tweens.add({
                targets: npc.sprite,
                x: act.x,
                y: act.y,
                duration: 240,
                ease: 'Sine.easeOut',
                onStart: () => this.playCharSitAnim(npc.sprite, npc.key, npc.facing),
              });
            } else {
              npc.sitting = false;
              npc.state = 'IDLE';
              this.playCharIdleAnim(npc.sprite, npc.key, npc.facing);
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

      // Randomized living idle behaviors (looking around, joyful bounce, glancing at nearby friends)
      npc.idleActionTimer -= dt;
      if (npc.idleActionTimer <= 0 && !npc.sitting) {
        const roll = Math.random();
        if (roll < 0.45) {
          const dirs = ['down', 'left', 'right', 'up'];
          npc.facing = dirs[Math.floor(Math.random() * dirs.length)];
          this.playCharIdleAnim(npc.sprite, npc.key, npc.facing);
        } else if (roll < 0.72) {
          // Cute stretch / joyful mini-hop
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
        // Release seat & step cleanly out to a guaranteed collision-free spot outside the chair!
        if (npc.sitting && npc.seatId) {
          const exit = this.getSeatExit(npc.seatId);
          if (exit) npc.sprite.setPosition(exit.x, exit.y);
          this.occupiedSeats.delete(npc.seatId);
          npc.sitting = false;
          npc.seatId = null;
          npc.seatDepth = null;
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

  // Activate Santa Klaus as a living autonomous guest without teleporting him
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
    const npc = this.santaNpc;
    if (!this.santaPresent || !npc || !this.santa?.visible) return;
    if (npc.state === 'CINEMATIC' || npc.state === 'HIDDEN') return;

    // Face Yana warmly and wave/smile while chatting!
    if (this.dialogueOpen && this.nearestInteract?.npcKey === 'santa') {
      const dx = this.yana.x - this.santa.x;
      const dy = this.yana.y - this.santa.y;
      npc.state = 'INTERACTING';
      if (npc.sitting) {
        this.santa.setRotation(0).setFlipX(false);
        this.santa.play('santa_sit_pose', true);
      } else {
        this.santa.setRotation(0);
        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          this.santa.setFlipX(dx < 0); // raw santa_side faces RIGHT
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
        this.santa.setFlipX(false).play('santa_sit_pose', true);
      } else {
        this.santa.setFlipX(false).play('santa_idle_front', true);
      }
    }

    if (npc.state === 'WALKING' && npc.path.length > 0) {
      const wp = npc.path[0];
      const dx = wp.x - this.santa.x;
      const dy = wp.y - this.santa.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 6) {
        const spd = 56;
        const stepX = (dx / dist) * spd * dt;
        const stepY = (dy / dist) * spd * dt;
        const moved = this.moveWithSlide(this.santa, stepX, stepY, 10);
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
            npc.seatDepth = act.y + 4;
            this.occupiedSeats.add(act.seatId);
            npc.state = 'SITTING';
            this.tweens.add({
              targets: this.santa,
              x: act.x,
              y: act.y,
              duration: 280,
              ease: 'Sine.easeOut',
              onStart: () => {
                this.santa.setFlipX(false);
                this.santa.play('santa_sit_pose', true);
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

    // Autonomous expressive idle habits (wave, hum, look curious, sparkle, gentle glance)
    npc.idleActionTimer -= dt;
    if (npc.idleActionTimer <= 0 && !npc.sitting) {
      const distYana = Phaser.Math.Distance.Between(this.santa.x, this.santa.y, this.yana.x, this.yana.y);
      const roll = Math.random();
      if (distYana < 130 && roll < 0.45) {
        this.santa.setFlipX(false);
        this.santa.play('santa_wave_pose', true);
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

  // Friends gently notice each other and wave/smile when near!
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

    // Special glowing present gentle pulse + subtle rising golden sparkles (only while AVAILABLE!)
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

    // Soft warm glow pulse beneath the keepsake Snow Globe & Letter once revealed
    if (this.santaEvent?.areContentsRevealed() && this.keepsakeGlow?.visible) {
      const pulse = 0.24 + 0.14 * Math.sin(t * 2.2);
      this.keepsakeGlow.setAlpha(pulse);
    }

    // Subtle festive sparkle halo above the dining table while Christmas Eve Dinner is unlocked & waiting!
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

    // 1. HIGHEST PRIORITY: Special Santa Surprise Gift & Keepsake Letter / Snow Globe
    //    (NEVER blocked by Usagi or NPCs standing visually nearby!)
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
        // Unlocked Christmas Eve Dinner table takes top priority so nearby chairs/Usagi don't block it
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

    // 2. Interactive house objects, furniture, doors, windows & gifts (ALWAYS priority over Usagi!)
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

    // 3. Resident characters (Santa Klaus, Yuno, Reze, Zero Two, Lucy)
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

    // 4. Usagi pet companion (LOWEST interaction priority so she NEVER blocks doors, gifts, furniture, or friends!)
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
    christmasAudio.unlock();
    if (this.cinematic?.active || this.isPaused) return;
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

    // Special glowing CLOSED gift box — strictly opens explicit confirmation modal first!
    if (target.action === 'santa_surprise') {
      if (!this.santaEvent?.canPrompt()) return;
      christmasAudio.playChime(783.99);
      this.santaEvent.requestConfirmation();
      return;
    }

    // Reopen Klaus's personal Christmas letter anytime after completing the gift scene
    if (target.action === 'reopen_letter') {
      if (!this.santaEvent?.areContentsRevealed()) return;
      this.openLetterKeepsake();
      return;
    }

    // Reopen the magical Snow Globe keepsake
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
        this.usagiStateTimer = 3.0;
        this.usagi.play('usagi_cheer', true);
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

    // Manual dining table interaction: launches Christmas Eve Family Dinner ONLY after Santa Klaus completes!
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
