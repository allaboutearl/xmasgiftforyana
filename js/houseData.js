// Connected single-house map layout, room definitions, furniture, colliders, and interactables.
// Pure Vanilla JS (ES6+) attached to window.XmasApp for GitHub Pages compatibility.
// Tile size = 32px. World = 36 x 24 tiles = 1152 x 768 logical pixels.

(function () {
  window.XmasApp = window.XmasApp || {};

  const TILE = 32;
  const MAP_COLS = 36;
  const MAP_ROWS = 24;
  const WORLD_W = MAP_COLS * TILE;
  const WORLD_H = MAP_ROWS * TILE;

  const ROOMS = [
    { id: 'bedroom', name: 'Cozy Bedroom', x: 1, y: 2, w: 11, h: 8, floor: 'wood_warm' },
    { id: 'kitchen', name: 'Kitchen', x: 13, y: 2, w: 11, h: 8, floor: 'kitchen' },
    { id: 'bathroom', name: 'Bathroom', x: 25, y: 2, w: 10, h: 8, floor: 'bath' },
    { id: 'living', name: 'Living Room', x: 1, y: 11, w: 19, h: 12, floor: 'wood_honey' },
    { id: 'dining', name: 'Dining Room', x: 20, y: 11, w: 15, h: 12, floor: 'wood_honey' },
  ];

  const DOORWAYS = [
    { x: 5, y: 10, w: 3 },   // Bedroom <-> Living Room
    { x: 17, y: 10, w: 3 },  // Kitchen <-> Living Room
    { x: 28, y: 10, w: 3 },  // Bathroom <-> Dining Room
  ];

  const TOP_WALLS_X = [12, 24];

  const WINDOWS = [
    { id: 'win_bed', x: 4, y: 0, w: 3, h: 2, label: 'Bedroom Window', dialogKey: 'window_bedroom' },
    { id: 'win_kitchen', x: 16, y: 0, w: 3, h: 2, label: 'Kitchen Window', dialogKey: 'window_kitchen' },
    { id: 'win_living_l', x: 2, y: 23, w: 3, h: 1, label: 'Snowy Window', dialogKey: 'window_living', side: 'bottom' },
    { id: 'win_living_r', x: 13, y: 23, w: 3, h: 1, label: 'Snowy Window', dialogKey: 'window_living', side: 'bottom' },
    { id: 'win_dining_1', x: 23, y: 23, w: 3, h: 1, label: 'Dining Window', dialogKey: 'window_dining', side: 'bottom' },
    { id: 'win_dining_2', x: 30, y: 23, w: 3, h: 1, label: 'Dining Window', dialogKey: 'window_dining', side: 'bottom' },
    { id: 'win_bath', x: 29, y: 0, w: 2, h: 2, label: 'Frosted Window', dialogKey: 'window_bath' },
  ];

  function buildWallColliders() {
    const walls = [];
    walls.push({ x: 0, y: 0, w: WORLD_W, h: TILE * 2 });
    walls.push({ x: 0, y: (MAP_ROWS - 1) * TILE, w: WORLD_W, h: TILE });
    walls.push({ x: 0, y: 0, w: TILE, h: WORLD_H });
    walls.push({ x: (MAP_COLS - 1) * TILE, y: 0, w: TILE, h: WORLD_H });

    walls.push({ x: 12 * TILE, y: 2 * TILE, w: TILE, h: 9 * TILE });
    walls.push({ x: 24 * TILE, y: 2 * TILE, w: TILE, h: 9 * TILE });

    const doorRanges = DOORWAYS.map((d) => [d.x, d.x + d.w - 1]).sort((a, b) => a[0] - b[0]);
    let cur = 1;
    for (const [dx0, dx1] of doorRanges) {
      if (cur < dx0) {
        walls.push({ x: cur * TILE, y: 10 * TILE, w: (dx0 - cur) * TILE, h: TILE });
      }
      cur = dx1 + 1;
    }
    if (cur < MAP_COLS - 1) {
      walls.push({ x: cur * TILE, y: 10 * TILE, w: (MAP_COLS - 1 - cur) * TILE, h: TILE });
    }
    return walls;
  }

  const FURNITURE = [
    // ── BEDROOM ──
    {
      id: 'bed', texture: 'furn_bed', x: 1.8, y: 2.3, w: 3.1, h: 3.4,
      solid: true, padBottom: 6,
      interact: { label: 'Rest', icon: 'moon', action: 'sleep', dist: 76 },
    },
    {
      id: 'usagi_bed', texture: 'furn_usagi_bed', x: 5.5, y: 2.8, w: 2.1, h: 1.6,
      solid: false,
      interact: { label: 'Usagi Bed', icon: 'heart', dialogKey: 'usagi_bed', dist: 64 },
    },
    {
      id: 'nightstand', texture: 'furn_nightstand', x: 1.2, y: 5.8, w: 1.2, h: 1.1,
      solid: true,
      interact: { label: 'Lamp', icon: 'sparkles', action: 'toggle_lights', dist: 64 },
    },
    {
      id: 'desk', texture: 'furn_desk', x: 8.6, y: 2.1, w: 2.8, h: 1.9,
      solid: true,
      interact: { label: 'Desk', icon: 'book', dialogKey: 'bedroom_desk', dist: 68 },
    },
    {
      id: 'wardrobe', texture: 'furn_wardrobe', x: 9.7, y: 5.8, w: 2.0, h: 2.4,
      solid: true,
      interact: { label: 'Wardrobe', icon: 'sparkles', dialogKey: 'bedroom_wardrobe', dist: 70 },
    },
    {
      id: 'bed_switch', texture: 'furn_switch', x: 4.1, y: 10.1, w: 0.7, h: 0.8,
      solid: false,
      interact: { label: 'Lights', icon: 'light', action: 'toggle_lights', dist: 60 },
    },

    // ── KITCHEN ──
    {
      id: 'fridge', texture: 'furn_fridge', x: 13.4, y: 1.8, w: 1.8, h: 2.6,
      solid: true,
      interact: { label: 'Fridge', icon: 'coffee', dialogKey: 'kitchen_fridge', dist: 68 },
    },
    {
      id: 'counter_left', texture: 'furn_counter_food', x: 15.5, y: 2.1, w: 3.0, h: 1.6,
      solid: true,
      interact: { label: 'Cookies', icon: 'heart', dialogKey: 'kitchen_cookies', dist: 68 },
    },
    {
      id: 'stove', texture: 'furn_stove', x: 18.8, y: 2.0, w: 2.0, h: 1.8,
      solid: true,
      interact: { label: 'Stove', icon: 'flame', dialogKey: 'kitchen_stove', dist: 68 },
    },
    {
      id: 'counter_right', texture: 'furn_counter_cocoa', x: 21.1, y: 2.1, w: 2.6, h: 1.6,
      solid: true,
      interact: { label: 'Hot Cocoa', icon: 'coffee', dialogKey: 'kitchen_cocoa', dist: 68 },
    },
    {
      id: 'kitchen_island', texture: 'furn_island', x: 16.0, y: 5.5, w: 4.6, h: 2.0,
      solid: true,
      interact: { label: 'Holiday Prep', icon: 'gift', dialogKey: 'kitchen_island', dist: 72 },
    },

    // ── BATHROOM ──
    {
      id: 'bathtub', texture: 'furn_bathtub', x: 30.8, y: 2.1, w: 3.6, h: 2.3,
      solid: true,
      interact: { label: 'Bathtub', icon: 'sparkles', dialogKey: 'bath_tub', dist: 76 },
    },
    {
      id: 'sink_mirror', texture: 'furn_sink', x: 25.6, y: 1.8, w: 2.5, h: 2.0,
      solid: true,
      interact: { label: 'Mirror', icon: 'sparkles', dialogKey: 'bath_mirror', dist: 68 },
    },
    {
      id: 'bath_plant', texture: 'furn_plant', x: 33.1, y: 6.4, w: 1.3, h: 1.6,
      solid: true,
      interact: { label: 'Plant', icon: 'sparkles', dialogKey: 'decoration', dist: 60 },
    },

    // ── LIVING ROOM ──
    {
      id: 'fireplace', texture: 'furn_fireplace', x: 8.1, y: 10.7, w: 3.6, h: 2.4,
      solid: true,
      interact: { label: 'Fireplace', icon: 'flame', action: 'fireplace', dist: 84 },
    },
    {
      id: 'xmas_tree', texture: 'furn_tree', x: 1.8, y: 11.4, w: 3.6, h: 4.5,
      solid: true, padTop: 58,
      interact: { label: 'Tree', icon: 'tree', dialogKey: 'christmas_tree', dist: 92 },
    },
    {
      id: 'presents_1', texture: 'furn_presents_a', x: 1.4, y: 15.8, w: 2.0, h: 1.4,
      solid: true,
      interact: { label: 'Presents', icon: 'gift', dialogKey: 'presents_yuno', dist: 64 },
    },
    {
      id: 'presents_2', texture: 'furn_presents_b', x: 4.0, y: 15.6, w: 2.1, h: 1.4,
      solid: true,
      interact: { label: 'Presents', icon: 'gift', dialogKey: 'presents_reze', dist: 64 },
    },
    {
      id: 'presents_3', texture: 'furn_presents_c', x: 5.7, y: 13.8, w: 1.6, h: 1.3,
      solid: true,
      interact: { label: 'Presents', icon: 'gift', dialogKey: 'presents_zerotwo', dist: 64 },
    },
    {
      id: 'sofa', texture: 'furn_sofa', x: 8.0, y: 15.2, w: 4.0, h: 1.9,
      solid: true, padBottom: 14, seatLayer: 'sofa',
      interact: {
        label: 'Sit',
        icon: 'armchair',
        action: 'sit',
        seat: {
          id: 'sofa_center',
          x: 10.0 * TILE,
          y: 16.42 * TILE,
          facing: 'down',
          depth: 16.65 * TILE,
          exitX: 10.0 * TILE,
          exitY: 17.35 * TILE,
        },
        dist: 82,
      },
    },
    {
      id: 'festive_arrangement', texture: 'furn_festive_arrangement', x: 9.3, y: 19.25, w: 1.45, h: 1.0,
      solid: false,
      interact: { label: 'Arrangement', icon: 'sparkles', dialogKey: 'festive_arrangement', dist: 62 },
    },
    {
      id: 'armchair', texture: 'furn_armchair', x: 13.0, y: 15.8, w: 1.8, h: 1.8,
      solid: true, padBottom: 14, seatLayer: 'armchair',
      interact: {
        label: 'Sit',
        icon: 'armchair',
        action: 'sit',
        seat: {
          id: 'armchair_1',
          x: 13.88 * TILE,
          y: 16.88 * TILE,
          facing: 'down',
          depth: 17.2 * TILE,
          exitX: 13.9 * TILE,
          exitY: 18.0 * TILE,
        },
        dist: 70,
      },
    },
    {
      id: 'living_switch', texture: 'furn_switch', x: 16.0, y: 10.6, w: 0.7, h: 0.8,
      solid: false,
      interact: { label: 'Lights', icon: 'light', action: 'toggle_lights', dist: 64 },
    },
    {
      id: 'front_door_mat', texture: 'furn_doormat', x: 8.7, y: 21.6, w: 2.6, h: 1.2,
      solid: false,
      interact: { label: 'Front Door', icon: 'door', dialogKey: 'front_door', dist: 64 },
    },
    {
      id: 'living_plant', texture: 'furn_plant', x: 15.8, y: 12.2, w: 1.3, h: 1.6,
      solid: true,
      interact: { label: 'Poinsettia', icon: 'sparkles', dialogKey: 'decoration', dist: 60 },
    },

    // ── DINING ROOM ──
    {
      id: 'dining_table', texture: 'furn_dining_table', x: 23.4, y: 15.0, w: 6.4, h: 3.0,
      solid: true, padTop: 22, padBottom: 8,
      interact: { label: 'Feast', icon: 'coffee', dialogKey: 'dining_feast', dist: 92 },
    },
    // EXACTLY SIX stationary dining chairs present from the beginning (3 north, 3 south)
    // Final dinner seating: Reze(1), Yana(2), Santa(3), Zero Two(4), Lucy(5), Yuno(6) + Usagi on floor!
    {
      id: 'chair_1', texture: 'furn_chair', x: 24.0, y: 13.85, w: 1.2, h: 1.2,
      solid: false, seatLayer: 'chair_north',
      interact: {
        label: 'Sit', icon: 'armchair', action: 'sit',
        seat: { id: 'chair_1', x: 24.6 * TILE, y: 14.56 * TILE, facing: 'down', depth: 14.78 * TILE, exitX: 24.6 * TILE, exitY: 13.25 * TILE },
        dist: 56,
      },
    },
    {
      id: 'chair_2', texture: 'furn_chair', x: 26.0, y: 13.85, w: 1.2, h: 1.2,
      solid: false, seatLayer: 'chair_north',
      interact: {
        label: 'Sit', icon: 'armchair', action: 'sit',
        seat: { id: 'chair_2', x: 26.6 * TILE, y: 14.56 * TILE, facing: 'down', depth: 14.78 * TILE, exitX: 26.6 * TILE, exitY: 13.25 * TILE },
        dist: 56,
      },
    },
    {
      id: 'chair_3', texture: 'furn_chair', x: 28.0, y: 13.85, w: 1.2, h: 1.2,
      solid: false, seatLayer: 'chair_north',
      interact: {
        label: 'Sit', icon: 'armchair', action: 'sit',
        seat: { id: 'chair_3', x: 28.6 * TILE, y: 14.56 * TILE, facing: 'down', depth: 14.78 * TILE, exitX: 28.6 * TILE, exitY: 13.25 * TILE },
        dist: 56,
      },
    },
    {
      id: 'chair_4', texture: 'furn_chair_back', x: 24.0, y: 17.95, w: 1.2, h: 1.2,
      solid: false, seatLayer: 'chair_south',
      interact: {
        label: 'Sit', icon: 'armchair', action: 'sit',
        seat: { id: 'chair_4', x: 24.6 * TILE, y: 18.42 * TILE, facing: 'up', depth: 18.56 * TILE, exitX: 24.6 * TILE, exitY: 19.75 * TILE },
        dist: 56,
      },
    },
    {
      id: 'chair_5', texture: 'furn_chair_back', x: 26.0, y: 17.95, w: 1.2, h: 1.2,
      solid: false, seatLayer: 'chair_south',
      interact: {
        label: 'Sit', icon: 'armchair', action: 'sit',
        seat: { id: 'chair_5', x: 26.6 * TILE, y: 18.42 * TILE, facing: 'up', depth: 18.56 * TILE, exitX: 26.6 * TILE, exitY: 19.75 * TILE },
        dist: 56,
      },
    },
    {
      id: 'chair_6', texture: 'furn_chair_back', x: 28.0, y: 17.95, w: 1.2, h: 1.2,
      solid: false, seatLayer: 'chair_south',
      interact: {
        label: 'Sit', icon: 'armchair', action: 'sit',
        seat: { id: 'chair_6', x: 28.6 * TILE, y: 18.42 * TILE, facing: 'up', depth: 18.56 * TILE, exitX: 28.6 * TILE, exitY: 19.75 * TILE },
        dist: 56,
      },
    },
    {
      id: 'sideboard', texture: 'furn_sideboard', x: 24.5, y: 10.9, w: 3.1, h: 1.5,
      solid: true,
      interact: { label: 'Candles', icon: 'sparkles', dialogKey: 'dining_sideboard', dist: 68 },
    },
    {
      id: 'dining_tree_mini', texture: 'furn_mini_tree', x: 32.3, y: 11.4, w: 1.8, h: 2.4,
      solid: true,
      interact: { label: 'Mini Tree', icon: 'tree', dialogKey: 'decoration', dist: 64 },
    },
    {
      id: 'dining_switch', texture: 'furn_switch', x: 31.4, y: 10.6, w: 0.7, h: 0.8,
      solid: false,
      interact: { label: 'Lights', icon: 'light', action: 'toggle_lights', dist: 64 },
    },
  ];

  const SPECIAL_GIFT_POS = { x: 6.45 * TILE, y: 15.85 * TILE };
  const KEEPSAKE_GLOBE_POS = { x: 6.12 * TILE, y: 15.82 * TILE };
  const KEEPSAKE_LETTER_POS = { x: 7.05 * TILE, y: 15.92 * TILE };

  const RUGS = [
    { texture: 'rug_living', x: 6.2, y: 14.3, w: 8.6, h: 6.0 },
    { texture: 'rug_bedroom', x: 3.0, y: 6.2, w: 5.0, h: 3.1 },
    { texture: 'rug_dining', x: 22.2, y: 13.25, w: 10.6, h: 6.7 },
    { texture: 'rug_bath', x: 26.2, y: 4.5, w: 3.2, h: 2.2 },
  ];

  // Christmas Eve Family Dinner seating layout:
  // EXACTLY 6 chairs occupied by the 6 human characters (Yuno on the 6th chair!)
  // Usagi sits on the floor right beside the dining table with her enormous food pile.
  const DINING_EVENT_LAYOUT = {
    focusX: 27.65 * TILE,
    focusY: 16.45 * TILE,
    tableCenterX: 26.6 * TILE,
    tableCenterY: 16.5 * TILE,
    // Yana walks to this spot beside the dining table BEFORE calling everyone to dinner!
    yanaStage: {
      x: 22.25 * TILE,
      y: 16.55 * TILE,
      facing: 'left',
    },
    // Cozy pre-dinner standing gathering right below the glowing dining table (after fade-to-black!)
    gatheringFocus: {
      x: 26.6 * TILE,
      y: 19.65 * TILE,
    },
    gatheringSpots: {
      yana:    { x: 25.95 * TILE, y: 20.15 * TILE, facing: 'down' },
      santa:   { x: 27.25 * TILE, y: 20.15 * TILE, facing: 'down' },
      reze:    { x: 24.45 * TILE, y: 20.75 * TILE, facing: 'right' },
      zerotwo: { x: 25.05 * TILE, y: 21.65 * TILE, facing: 'up' },
      lucy:    { x: 26.60 * TILE, y: 21.85 * TILE, facing: 'up' },
      yuno:    { x: 28.15 * TILE, y: 21.65 * TILE, facing: 'up' },
      usagi:   { x: 28.80 * TILE, y: 20.75 * TILE, facing: 'left' },
    },
    seats: {
      reze:    { seatId: 'chair_1', x: 24.6 * TILE, y: 14.56 * TILE, approachX: 24.6 * TILE, approachY: 13.2 * TILE, facing: 'down', depth: 14.78 * TILE, exitX: 24.6 * TILE, exitY: 13.25 * TILE },
      yana:    { seatId: 'chair_2', x: 26.6 * TILE, y: 14.56 * TILE, approachX: 26.6 * TILE, approachY: 13.2 * TILE, facing: 'down', depth: 14.78 * TILE, exitX: 26.6 * TILE, exitY: 13.25 * TILE },
      santa:   { seatId: 'chair_3', x: 28.6 * TILE, y: 14.56 * TILE, approachX: 28.6 * TILE, approachY: 13.2 * TILE, facing: 'down', depth: 14.78 * TILE, exitX: 28.6 * TILE, exitY: 13.25 * TILE },
      zerotwo: { seatId: 'chair_4', x: 24.6 * TILE, y: 18.42 * TILE, approachX: 24.6 * TILE, approachY: 19.75 * TILE, facing: 'up',   depth: 18.56 * TILE, exitX: 24.6 * TILE, exitY: 19.75 * TILE },
      lucy:    { seatId: 'chair_5', x: 26.6 * TILE, y: 18.42 * TILE, approachX: 26.6 * TILE, approachY: 19.75 * TILE, facing: 'up',   depth: 18.56 * TILE, exitX: 26.6 * TILE, exitY: 19.75 * TILE },
      yuno:    { seatId: 'chair_6', x: 28.6 * TILE, y: 18.42 * TILE, approachX: 28.6 * TILE, approachY: 19.75 * TILE, facing: 'up',   depth: 18.56 * TILE, exitX: 28.6 * TILE, exitY: 19.75 * TILE },
    },
    usagi: {
      x: 31.65 * TILE,
      y: 16.95 * TILE,
      approachX: 31.65 * TILE,
      approachY: 16.95 * TILE,
      facing: 'left',
    },
    foodPile: {
      x: 30.65 * TILE,
      y: 17.35 * TILE,
    },
  };

  const NPC_ACTIVITIES = {
    yuno: [
      { name: 'admire_tree', x: 5.8 * TILE, y: 17.5 * TILE, facing: 'left', emote: 'fx_sparkle', duration: [5000, 8500] },
      { name: 'fireplace_warm', x: 9.8 * TILE, y: 14.2 * TILE, facing: 'up', emote: 'fx_heart', duration: [5500, 9000] },
      { name: 'sofa_sit', x: 10.0 * TILE, y: 16.42 * TILE, seatId: 'sofa_center', facing: 'down', sitting: true, approachX: 10.0 * TILE, approachY: 17.4 * TILE, duration: [7000, 12000] },
      { name: 'dining_sit', x: 24.6 * TILE, y: 14.56 * TILE, seatId: 'chair_1', facing: 'down', sitting: true, seatDepth: 14.78 * TILE, approachX: 24.6 * TILE, approachY: 13.25 * TILE, duration: [6500, 11000] },
      { name: 'kitchen_window', x: 17.6 * TILE, y: 4.5 * TILE, facing: 'up', emote: 'fx_note', duration: [4500, 7500] },
      { name: 'check_presents', x: 6.2 * TILE, y: 17.9 * TILE, facing: 'up', emote: 'fx_heart', duration: [4500, 8000] },
      { name: 'living_window', x: 14.5 * TILE, y: 21.6 * TILE, facing: 'down', duration: [4500, 7500] },
      { name: 'bedroom_visit', x: 6.5 * TILE, y: 6.5 * TILE, facing: 'up', duration: [4500, 7500] },
    ],
    reze: [
      { name: 'bake_cookies', x: 16.8 * TILE, y: 4.4 * TILE, facing: 'up', emote: 'fx_note', duration: [5500, 9500] },
      { name: 'simmer_cocoa', x: 21.8 * TILE, y: 4.5 * TILE, facing: 'up', emote: 'fx_heart', duration: [5000, 8500] },
      { name: 'kitchen_island', x: 18.2 * TILE, y: 8.3 * TILE, facing: 'up', duration: [4500, 7500] },
      { name: 'festive_arrangement', x: 10.0 * TILE, y: 20.6 * TILE, facing: 'up', emote: 'fx_sparkle', duration: [5000, 8500] },
      { name: 'dining_sit', x: 26.6 * TILE, y: 14.56 * TILE, seatId: 'chair_2', facing: 'down', sitting: true, seatDepth: 14.78 * TILE, approachX: 26.6 * TILE, approachY: 13.25 * TILE, duration: [7000, 12000] },
      { name: 'living_stroll', x: 16.2 * TILE, y: 15.2 * TILE, facing: 'left', duration: [4500, 7500] },
      { name: 'kitchen_window', x: 19.4 * TILE, y: 4.5 * TILE, facing: 'up', duration: [4500, 7500] },
      { name: 'dining_window', x: 24.6 * TILE, y: 21.6 * TILE, facing: 'down', duration: [4500, 7500] },
    ],
    zerotwo: [
      { name: 'armchair_sit', x: 13.88 * TILE, y: 16.88 * TILE, seatId: 'armchair_1', facing: 'down', sitting: true, seatDepth: 17.2 * TILE, approachX: 13.9 * TILE, approachY: 18.0 * TILE, duration: [7000, 12000] },
      { name: 'admire_tree', x: 5.5 * TILE, y: 19.2 * TILE, facing: 'up', emote: 'fx_heart', duration: [5000, 8500] },
      { name: 'fireplace_warm', x: 11.4 * TILE, y: 14.0 * TILE, facing: 'left', emote: 'fx_sparkle', duration: [5000, 8000] },
      { name: 'dining_sit', x: 28.6 * TILE, y: 14.56 * TILE, seatId: 'chair_3', facing: 'down', sitting: true, seatDepth: 14.78 * TILE, approachX: 28.6 * TILE, approachY: 13.25 * TILE, duration: [6500, 11000] },
      { name: 'check_feast', x: 22.0 * TILE, y: 16.8 * TILE, facing: 'right', emote: 'fx_note', duration: [4500, 8000] },
      { name: 'mini_tree', x: 31.2 * TILE, y: 13.5 * TILE, facing: 'right', duration: [4500, 7500] },
      { name: 'kitchen_snacks', x: 14.6 * TILE, y: 6.2 * TILE, facing: 'left', emote: 'fx_heart', duration: [4500, 7500] },
      { name: 'front_window', x: 3.5 * TILE, y: 21.5 * TILE, facing: 'down', duration: [4500, 7500] },
    ],
    santa: [
      { name: 'fireplace_warm', x: 9.1 * TILE, y: 14.35 * TILE, facing: 'up', emote: 'fx_sparkle', idleAnim: 'santa_hum_pose', duration: [6500, 10500] },
      { name: 'admire_tree', x: 5.95 * TILE, y: 14.7 * TILE, facing: 'left', emote: 'fx_sparkle', idleAnim: 'santa_sparkle_pose', duration: [5500, 9500] },
      { name: 'armchair_sit', x: 13.88 * TILE, y: 16.88 * TILE, seatId: 'armchair_1', facing: 'down', sitting: true, seatDepth: 17.2 * TILE, approachX: 13.9 * TILE, approachY: 18.0 * TILE, duration: [8000, 13000] },
      { name: 'living_window', x: 14.5 * TILE, y: 21.45 * TILE, facing: 'down', emote: 'fx_note', idleAnim: 'santa_curious_pose', duration: [5000, 8500] },
      { name: 'front_wave', x: 9.9 * TILE, y: 19.8 * TILE, facing: 'down', emote: 'fx_heart', idleAnim: 'santa_wave_pose', duration: [4500, 7500] },
      { name: 'dining_feast', x: 22.2 * TILE, y: 15.8 * TILE, facing: 'right', emote: 'fx_note', idleAnim: 'santa_hum_pose', duration: [5500, 9000] },
      { name: 'dining_sit', x: 28.6 * TILE, y: 14.56 * TILE, seatId: 'chair_3', facing: 'down', sitting: true, seatDepth: 14.78 * TILE, approachX: 28.6 * TILE, approachY: 13.25 * TILE, duration: [7500, 12500] },
      { name: 'kitchen_cocoa', x: 21.4 * TILE, y: 4.55 * TILE, facing: 'up', emote: 'fx_heart', idleAnim: 'santa_curious_pose', duration: [5000, 8500] },
      { name: 'mini_tree', x: 31.1 * TILE, y: 13.4 * TILE, facing: 'right', emote: 'fx_sparkle', idleAnim: 'santa_sparkle_pose', duration: [5000, 8500] },
    ],
    lucy: [
      { name: 'living_window_east', x: 15.6 * TILE, y: 14.35 * TILE, facing: 'down', emote: 'fx_sparkle', duration: [6500, 11000] },
      { name: 'snowy_window_south', x: 14.6 * TILE, y: 21.35 * TILE, facing: 'down', emote: 'fx_sparkle', duration: [6000, 10000] },
      { name: 'dining_corner', x: 31.0 * TILE, y: 15.2 * TILE, facing: 'right', emote: 'fx_note', duration: [5500, 9500] },
      { name: 'mini_tree_gaze', x: 31.3 * TILE, y: 13.6 * TILE, facing: 'right', duration: [5500, 9000] },
      { name: 'bedroom_window', x: 5.5 * TILE, y: 3.1 * TILE, facing: 'up', emote: 'fx_sparkle', duration: [6000, 9500] },
      { name: 'kitchen_quiet', x: 14.5 * TILE, y: 7.6 * TILE, facing: 'up', duration: [5000, 8500] },
      { name: 'living_hearth_side', x: 12.15 * TILE, y: 14.2 * TILE, facing: 'left', emote: 'fx_heart', duration: [5500, 9500] },
    ],
  };

  const LIGHT_SOURCES = [
    { x: 3.6 * TILE, y: 13.6 * TILE, r: 165, color: 0xffd27a, strength: 0.95, flicker: true },
    { x: 9.9 * TILE, y: 12.1 * TILE, r: 195, color: 0xff9a44, strength: 1.0, flicker: true },
    { x: 1.8 * TILE, y: 6.2 * TILE, r: 105, color: 0xffd288, strength: 0.72, flicker: false },
    { x: 10.0 * TILE, y: 2.9 * TILE, r: 90, color: 0xffd894, strength: 0.65, flicker: false },
    { x: 26.6 * TILE, y: 16.4 * TILE, r: 165, color: 0xffcf78, strength: 0.85, flicker: true },
    { x: 19.8 * TILE, y: 2.9 * TILE, r: 115, color: 0xffcf88, strength: 0.78, flicker: false },
    { x: 18.2 * TILE, y: 6.2 * TILE, r: 120, color: 0xffe0a6, strength: 0.65, flicker: false },
    { x: 33.2 * TILE, y: 12.6 * TILE, r: 95, color: 0xffd67c, strength: 0.75, flicker: true },
    { x: 5.5 * TILE, y: 1.4 * TILE, r: 105, color: 0x9ec4ff, strength: 0.45, flicker: false },
    { x: 17.5 * TILE, y: 1.4 * TILE, r: 105, color: 0x9ec4ff, strength: 0.45, flicker: false },
  ];

  const ROOM_LABELS_AT = (px, py) => {
    const tx = px / TILE;
    const ty = py / TILE;
    for (const r of ROOMS) {
      if (tx >= r.x && tx <= r.x + r.w && ty >= r.y && ty <= r.y + r.h + 1) {
        return r.name;
      }
    }
    return 'Cozy Home';
  };

  Object.assign(window.XmasApp, {
    TILE,
    MAP_COLS,
    MAP_ROWS,
    WORLD_W,
    WORLD_H,
    ROOMS,
    DOORWAYS,
    TOP_WALLS_X,
    WINDOWS,
    buildWallColliders,
    FURNITURE,
    SPECIAL_GIFT_POS,
    KEEPSAKE_GLOBE_POS,
    KEEPSAKE_LETTER_POS,
    RUGS,
    DINING_EVENT_LAYOUT,
    NPC_ACTIVITIES,
    LIGHT_SOURCES,
    ROOM_LABELS_AT,
  });
})();
