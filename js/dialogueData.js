// Heartfelt Christmas dialogues for all 7 characters and cozy house objects.
// Pure Vanilla JS attached to window.XmasApp for GitHub Pages compatibility.
// Includes original Santa event lines, anime-accurate personalities, Yuno's 6th-chair role,
// Usagi's food obsession, and warm Yana × Santa Klaus couple moments.

(function () {
  window.XmasApp = window.XmasApp || {};

  const CHARACTER_PORTRAITS = {
    yana: {
      neutral: './assets/portraits/yana/neutral.png',
      happy: './assets/portraits/yana/happy.png',
      angry: './assets/portraits/yana/angry.png',
      sad: './assets/portraits/yana/sad.png',
      surprised: './assets/portraits/yana/surprised.png',
      shy: './assets/portraits/yana/shy.png',
      sleepy: './assets/portraits/yana/sleepy.png',
      love: './assets/portraits/yana/love.png',
    },
    usagi: {
      neutral: './assets/portraits/usagi/neutral.png',
      happy: './assets/portraits/usagi/happy.png',
      shy: './assets/portraits/usagi/shy.png',
      surprised: './assets/portraits/usagi/surprised.png',
      angry: './assets/portraits/usagi/angry.png',
      sleepy: './assets/portraits/usagi/sleepy.png',
      love: './assets/portraits/usagi/love.png',
      laughing: './assets/portraits/usagi/laughing.png',
    },
    yuno: {
      neutral: './assets/portraits/yuno/neutral.png',
      happy: './assets/portraits/yuno/happy.png',
      angry: './assets/portraits/yuno/angry.png',
      sad: './assets/portraits/yuno/sad.png',
      surprised: './assets/portraits/yuno/surprised.png',
      shy: './assets/portraits/yuno/shy.png',
      sleepy: './assets/portraits/yuno/sleepy.png',
      love: './assets/portraits/yuno/love.png',
    },
    reze: {
      neutral: './assets/portraits/reze/neutral.png',
      happy: './assets/portraits/reze/happy.png',
      angry: './assets/portraits/reze/angry.png',
      sad: './assets/portraits/reze/sad.png',
      surprised: './assets/portraits/reze/surprised.png',
      shy: './assets/portraits/reze/shy.png',
      sleepy: './assets/portraits/reze/sleepy.png',
      love: './assets/portraits/reze/love.png',
    },
    zerotwo: {
      neutral: './assets/portraits/zerotwo/neutral.png',
      happy: './assets/portraits/zerotwo/happy.png',
      angry: './assets/portraits/zerotwo/angry.png',
      sad: './assets/portraits/zerotwo/sad.png',
      surprised: './assets/portraits/zerotwo/surprised.png',
      shy: './assets/portraits/zerotwo/shy.png',
      sleepy: './assets/portraits/zerotwo/sleepy.png',
      love: './assets/portraits/zerotwo/love.png',
    },
    santa: {
      neutral: './assets/portraits/santa/neutral.png',
      happy: './assets/portraits/santa/happy.png',
      angry: './assets/portraits/santa/angry.png',
      annoyed: './assets/portraits/santa/annoyed.png',
      surprised: './assets/portraits/santa/surprised.png',
      sleepy: './assets/portraits/santa/sleepy.png',
      love: './assets/portraits/santa/love.png',
      sparkle: './assets/portraits/santa/laughing.png',
      shy: './assets/portraits/santa/laughing.png',
      laughing: './assets/portraits/santa/happy.png',
    },
    lucy: {
      neutral: './assets/portraits/lucy/neutral.png',
      happy: './assets/portraits/lucy/happy.png',
      shy: './assets/portraits/lucy/shy.png',
      sleepy: './assets/portraits/lucy/sleepy.png',
      annoyed: './assets/portraits/lucy/annoyed.png',
      sparkle: './assets/portraits/lucy/sparkle.png',
    },
  };

  function getCharacterPortrait(charKey, emotion = 'neutral') {
    const set = CHARACTER_PORTRAITS[charKey];
    if (!set) return null;
    return set[emotion] || set.neutral;
  }

  function speakerToCharKey(speaker) {
    if (!speaker) return null;
    const s = speaker.toLowerCase();
    if (s.includes('yana')) return 'yana';
    if (s.includes('santa') || s.includes('klaus')) return 'santa';
    if (s.includes('usagi')) return 'usagi';
    if (s.includes('yuno')) return 'yuno';
    if (s.includes('zero two') || s.includes('zerotwo')) return 'zerotwo';
    if (s.includes('reze')) return 'reze';
    if (s.includes('lucy')) return 'lucy';
    return null;
  }

  const PORTRAITS = {
    yana: CHARACTER_PORTRAITS.yana.neutral,
    yana_happy: CHARACTER_PORTRAITS.yana.happy,
    yana_shy: CHARACTER_PORTRAITS.yana.shy,
    yana_surprised: CHARACTER_PORTRAITS.yana.surprised,
    yana_sleepy: CHARACTER_PORTRAITS.yana.sleepy,
    yana_love: CHARACTER_PORTRAITS.yana.love,
    yana_angry: CHARACTER_PORTRAITS.yana.angry,
    yana_sad: CHARACTER_PORTRAITS.yana.sad,

    usagi: CHARACTER_PORTRAITS.usagi.neutral,
    usagi_happy: CHARACTER_PORTRAITS.usagi.happy,
    usagi_shy: CHARACTER_PORTRAITS.usagi.shy,
    usagi_surprised: CHARACTER_PORTRAITS.usagi.surprised,
    usagi_angry: CHARACTER_PORTRAITS.usagi.angry,
    usagi_sleepy: CHARACTER_PORTRAITS.usagi.sleepy,
    usagi_love: CHARACTER_PORTRAITS.usagi.love,
    usagi_laughing: CHARACTER_PORTRAITS.usagi.laughing,

    yuno: CHARACTER_PORTRAITS.yuno.neutral,
    yuno_happy: CHARACTER_PORTRAITS.yuno.happy,
    yuno_angry: CHARACTER_PORTRAITS.yuno.angry,
    yuno_sad: CHARACTER_PORTRAITS.yuno.sad,
    yuno_surprised: CHARACTER_PORTRAITS.yuno.surprised,
    yuno_shy: CHARACTER_PORTRAITS.yuno.shy,
    yuno_sleepy: CHARACTER_PORTRAITS.yuno.sleepy,
    yuno_love: CHARACTER_PORTRAITS.yuno.love,

    reze: CHARACTER_PORTRAITS.reze.neutral,
    reze_happy: CHARACTER_PORTRAITS.reze.happy,
    reze_angry: CHARACTER_PORTRAITS.reze.angry,
    reze_sad: CHARACTER_PORTRAITS.reze.sad,
    reze_surprised: CHARACTER_PORTRAITS.reze.surprised,
    reze_shy: CHARACTER_PORTRAITS.reze.shy,
    reze_sleepy: CHARACTER_PORTRAITS.reze.sleepy,
    reze_love: CHARACTER_PORTRAITS.reze.love,

    zerotwo: CHARACTER_PORTRAITS.zerotwo.neutral,
    zerotwo_happy: CHARACTER_PORTRAITS.zerotwo.happy,
    zerotwo_angry: CHARACTER_PORTRAITS.zerotwo.angry,
    zerotwo_sad: CHARACTER_PORTRAITS.zerotwo.sad,
    zerotwo_surprised: CHARACTER_PORTRAITS.zerotwo.surprised,
    zerotwo_shy: CHARACTER_PORTRAITS.zerotwo.shy,
    zerotwo_sleepy: CHARACTER_PORTRAITS.zerotwo.sleepy,
    zerotwo_love: CHARACTER_PORTRAITS.zerotwo.love,

    santa: CHARACTER_PORTRAITS.santa.neutral,
    santa_happy: CHARACTER_PORTRAITS.santa.happy,
    santa_laugh: CHARACTER_PORTRAITS.santa.laughing,
    santa_surprise: CHARACTER_PORTRAITS.santa.surprised,
    santa_shy: CHARACTER_PORTRAITS.santa.shy,
    santa_love: CHARACTER_PORTRAITS.santa.love,
    santa_angry: CHARACTER_PORTRAITS.santa.angry,
    santa_annoyed: CHARACTER_PORTRAITS.santa.annoyed,
    santa_sleepy: CHARACTER_PORTRAITS.santa.sleepy,
    santa_sparkle: CHARACTER_PORTRAITS.santa.sparkle,

    lucy: CHARACTER_PORTRAITS.lucy.neutral,
    lucy_happy: CHARACTER_PORTRAITS.lucy.happy,
    lucy_shy: CHARACTER_PORTRAITS.lucy.shy,
    lucy_sleepy: CHARACTER_PORTRAITS.lucy.sleepy,
    lucy_annoyed: CHARACTER_PORTRAITS.lucy.annoyed,
    lucy_sparkle: CHARACTER_PORTRAITS.lucy.sparkle,
  };

  // Helper to attach charKey and readable duration cleanly
  function line(key, speaker, emotion, text, opts = {}) {
    const baseMs = Math.max(4400, Math.min(8200, 2600 + text.length * 46));
    return Object.assign({
      key,
      charKey: key,
      speaker,
      emotion,
      portrait: getCharacterPortrait(key, emotion),
      text,
      duration: opts.duration || baseMs,
      pauseAfter: opts.pauseAfter !== undefined ? opts.pauseAfter : 650,
    }, opts);
  }

  const CHARACTER_DIALOGUES = {
    usagi: [
      { key: 'usagi', speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'happy'), text: 'Una! Ya-ha! Usagi is so happy you came home for Christmas!' },
      { key: 'usagi', speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'laughing'), text: 'Puri~ Usagi bounced right around the tree three whole times while waiting for you.' },
      { key: 'usagi', speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'shy'), text: 'Ha! *Usagi wiggles both fluffy ears and nudges your hand toward the cookies.*' },
      { key: 'usagi', speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'sleepy'), text: 'Uraa... the fireplace makes Usagi feel so warm and sleepy...' },
      { key: 'usagi', speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'love'), text: 'Yaha! *Usagi does a tiny joyful spin in place just for you.*' },
    ],
    yuno: [
      { key: 'yuno', speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'happy'), text: 'Merry Christmas, Yana. I made sure every single fairy light was hanging just right.' },
      { key: 'yuno', speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'love'), text: 'Having everyone in one warm little house while it snows outside... it feels really peaceful.' },
      { key: 'yuno', speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'shy'), text: 'I wrapped the crimson ribbon present under the tree for you. Open it whenever you want—no rush at all.' },
      { key: 'yuno', speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'neutral'), text: 'Sit by the fireplace for a while if your hands are cold. We have nowhere else we need to be tonight.' },
    ],
    reze: [
      { key: 'reze', speaker: 'Reze', portrait: getCharacterPortrait('reze', 'happy'), text: 'Hey, Yana. Merry Christmas. The snow looks pretty from the kitchen window, right?' },
      { key: 'reze', speaker: 'Reze', portrait: getCharacterPortrait('reze', 'love'), text: 'I baked extra gingerbread and kept the hot cocoa simmering. Grab a cup whenever you feel like it.' },
      { key: 'reze', speaker: 'Reze', portrait: getCharacterPortrait('reze', 'shy'), text: 'Usagi tried sneaking a marshmallow earlier, so I slipped an extra one onto the little plate.' },
      { key: 'reze', speaker: 'Reze', portrait: getCharacterPortrait('reze', 'neutral'), text: 'Even when the whole world is noisy, nights like this stay quiet and warm in your memory.' },
    ],
    zerotwo: [
      { key: 'zerotwo', speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'happy'), text: 'Darling—I mean, Yana! Merry Christmas! You finally made it inside out of the snow.' },
      { key: 'zerotwo', speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'love'), text: 'The dining table is piled high with sweets and honey glaze. Let us feast together later, okay?' },
      { key: 'zerotwo', speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'shy'), text: 'I hung the gold star on top of the tree. Pretty good work for someone who almost got distracted by the cake.' },
      { key: 'zerotwo', speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'neutral'), text: 'Stay close to the fire and enjoy tonight. This little house is ours for as long as we want.' },
    ],
    santa: [
      { key: 'santa', speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'happy'), text: 'Merry Christmas, Yana. I hope you like keeping the snow globe somewhere warm.' },
      { key: 'santa', speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'love'), text: 'No matter how far apart the seasons take us, tonight is always right here for you.' },
      { key: 'santa', speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'laughing'), text: 'Your friends really know how to decorate a cozy home—and Usagi almost jumped straight into my gift sack.' },
      { key: 'santa', speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'shy'), text: 'I practiced kneeling with that box twice in the snow outside so I would not drop it.' },
    ],
    lucy: [
      { key: 'lucy', speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'neutral'), text: 'Merry Christmas, Yana. The snow outside looks almost like staring up at the moon.' },
      { key: 'lucy', speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'happy'), text: 'I usually prefer quiet nights, but staying inside with everyone here feels unexpectedly warm.' },
      { key: 'lucy', speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'sparkle'), text: 'The fairy lights reflect nicely off the frosted glass. Good choice for a winter evening.' },
      { key: 'lucy', speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'shy'), text: '...Fine, I admit it. The hot cocoa and the company are both worth coming in from the cold for.' },
    ],
  };

  const OBJECT_DIALOGUES = {
    christmas_tree: [
      { speaker: 'Christmas Tree', text: 'Warm amber fairy lights blink softly across pine branches, glass baubles, and tinsel. The gold star glows overhead.' },
      { key: 'yana', speaker: 'Yana', portrait: getCharacterPortrait('yana', 'happy'), text: 'It smells like fresh pine and cinnamon in here...' },
    ],
    presents_yuno: [
      { speaker: 'Wrapped Presents', text: 'A neatly tied box with a satin crimson bow. The little tag reads: "For Yana — may every winter stay warm and gentle. Love, Yuno."' },
    ],
    presents_reze: [
      { speaker: 'Wrapped Presents', text: 'Kraft paper wrapped with twine and a tiny sprig of rosemary. Inside is a jar of vanilla coffee beans and a handwritten card from Reze.' },
    ],
    presents_zerotwo: [
      { speaker: 'Wrapped Presents', text: 'A bright scarlet box topped with a golden ribbon. Zero Two wrote in bold ink: "Sweetest Christmas ever, Yana! Plus one box of strawberry candy."' },
    ],
    fireplace_warm: [
      { speaker: 'Fireplace', text: 'Embers crackle warmly inside the hearth. Three knitted stockings sway gently by the mantelpiece.' },
    ],
    festive_arrangement: [
      { speaker: 'Christmas Arrangement', text: 'A woven brass tray cradling fresh pine boughs, crimson poinsettias, holly berries, and a softly glowing beeswax candle.' },
    ],
    dining_feast: [
      { speaker: 'Christmas Dinner', text: 'Six place settings glow by candlelight: roasted herb dinner, warm rolls, creamy soup, glazed berries, and a frosted Christmas cake.' },
    ],
    dining_sideboard: [
      { speaker: 'Candlelight', text: 'Beeswax candles flicker beside pinecones and evergreen garland. Everything feels calm and unhurried.' },
    ],
    kitchen_fridge: [
      { speaker: 'Refrigerator', text: 'Neatly stocked with whipped cream, fresh milk, strawberries for the cake, and a tiny sticky note from Reze with a smiling bunny doodle.' },
    ],
    kitchen_cookies: [
      { speaker: 'Gingerbread Cookies', text: 'Freshly cooled star-shaped cookies dusted with powdered sugar. One of them is shaped unmistakably like Usagi.' },
    ],
    kitchen_stove: [
      { speaker: 'Simmering Pot', text: 'Spiced apple cider and rich cinnamon gently bubble on the stove, filling the whole house with sweetness.' },
    ],
    kitchen_cocoa: [
      { speaker: 'Hot Cocoa Station', text: 'A cozy row of mugs, tiny candy canes, and cocoa powder ready for anyone who wants a warm refill.' },
    ],
    kitchen_island: [
      { speaker: 'Baking Counter', text: 'A light dusting of flour, cookie cutters, and a ribbon-tied apron resting neatly after tonight’s holiday baking.' },
    ],
    usagi_bed: [
      { speaker: 'Usagi’s Bed', text: 'A soft cream plush cushion tucked into a little wooden basket, complete with a miniature knitted blanket.' },
    ],
    bedroom_desk: [
      { speaker: 'Desk', text: 'A tiny brass lamp illuminates a sketchbook, fountain pen, and a stack of warm Christmas postcards.' },
    ],
    bedroom_wardrobe: [
      { speaker: 'Wardrobe', text: 'Cozy winter scarves, fluffy sweaters, and wool socks folded neatly inside.' },
    ],
    bath_mirror: [
      { speaker: 'Mirror', text: 'Soft warm light reflects back from the fog-edged mirror. Tonight feels gently unforgettable.' },
    ],
    bath_tub: [
      { speaker: 'Bathtub', text: 'Clean porcelain filled with lavender bath salts waiting for a quiet snowy night soak.' },
    ],
    window_bedroom: [
      { speaker: 'Bedroom Window', text: 'Soft snowflakes drift past pine branches beneath a silver winter moon.' },
    ],
    window_kitchen: [
      { speaker: 'Kitchen Window', text: 'Frost curls delicately at the corners of the glass while snow settles quietly outside.' },
    ],
    window_living: [
      { speaker: 'Snowy Window', text: 'Golden light from the living room spills across the fresh snow on the front porch.' },
    ],
    window_dining: [
      { speaker: 'Dining Window', text: 'Deep blue winter night outside makes the candlelight indoors glow even warmer.' },
    ],
    window_bath: [
      { speaker: 'Frosted Window', text: 'Pale blue moonlight glows softly through the frosted panes.' },
    ],
    front_door: [
      { speaker: 'Front Door', text: 'An evergreen wreath with a red bow hangs inside. Tonight, there is nowhere else you need to go.' },
    ],
    decoration: [
      { speaker: 'Christmas Decor', text: 'Red velvet ribbons, pine garlands, and golden bells brighten every quiet corner of the house.' },
    ],
  };

  const CINEMATIC_CAPTIONS = [
    'A quiet winter night, soft snow falling over our little house...',
    'Inside, Yuno, Reze, Zero Two, and Lucy prepare a warm Christmas evening.',
    'Usagi can hardly wait—bouncing happily around the glowing tree!',
    'Then the front door opens gently, welcoming Yana home from the snow.',
    'All of us gathered beneath the twinkling lights, together.',
    'Warm dinner, laughter, and presents shared with nowhere else to be.',
  ];

  // ── COMPLETE CHRISTMAS EVE FAMILY DINNER EVENT ──
  // 1. Yana calls everyone from beside the dining table.
  const DINNER_CALL_LINES = [
    line('yana', 'Yana', 'happy', "Everyone! Dinner is ready! Come on, let's eat together!", {
      duration: 5000,
      pauseAfter: 800,
      action: 'call',
    }),
  ];

  // 2. ALL six others react with recognizable anime personalities BEFORE walking over!
  const DINNER_REACTION_LINES = [
    line('lucy', 'Lucy', 'happy', "Finally. I was starting to think we'd never eat.", {
      duration: 4600,
      pauseAfter: 450,
      emote: 'fx_sparkle',
    }),
    line('zerotwo', 'Zero Two', 'happy', "Hehe! I hope there's something really delicious!", {
      duration: 4700,
      pauseAfter: 450,
      emote: 'fx_heart',
    }),
    line('reze', 'Reze', 'happy', "That sounds nice. I've been looking forward to this.", {
      duration: 4700,
      pauseAfter: 450,
      emote: 'fx_note',
    }),
    line('yuno', 'Yuno', 'love', "Of course, Yana! Let's all enjoy dinner together.", {
      duration: 4800,
      pauseAfter: 450,
      emote: 'fx_heart',
    }),
    line('santa', 'Santa Klaus', 'laughing', "Hahaha! Come along, everyone! There's plenty for all of us!", {
      duration: 5000,
      pauseAfter: 450,
      emote: 'fx_laugh',
    }),
    line('usagi', 'Usagi', 'laughing', "FOOD?! I'M COMING!!", {
      duration: 4300,
      pauseAfter: 500,
      emote: 'fx_sparkle',
    }),
  ];

  // 2b. Short warm pre-dinner gathering conversation while everyone stands close together before sitting!
  const DINNER_GATHERING_LINES = [
    line('yana', 'Yana', 'love', "I'm so happy we're all together right here. Everything smells amazing tonight!", {
      duration: 4800,
      pauseAfter: 500,
      emote: 'fx_heart',
    }),
    line('zerotwo', 'Zero Two', 'happy', "Ooh, look at those candles on the table! Someone went all out for Christmas Eve!", {
      duration: 4800,
      pauseAfter: 500,
      emote: 'fx_sparkle',
    }),
    line('santa', 'Santa Klaus', 'happy', "Ho ho! Well then, what are we waiting for? Let's grab our seats around the table and feast!", {
      duration: 5000,
      pauseAfter: 600,
      emote: 'fx_laugh',
    }),
  ];

  // 3. Long, lively, continuous anime-crossover Christmas Eve dinner conversation!
  //    Every character keeps their authentic anime voice, Yuno participates warmly & intensely on chair_6,
  //    Usagi eats constantly from the giant floor food pile, and Yana × Santa Klaus share affectionate moments.
  const DINNER_CONVERSATION_LINES = [
    // Opening toast
    line('yana', 'Yana', 'love', "Thank you all for being here tonight. Let's raise our mugs—Merry Christmas Eve, everyone!", {
      action: 'toast',
      caption: 'Warm cocoa mugs rise beneath the candlelight.',
      pauseAfter: 800,
    }),
    line('santa', 'Santa Klaus', 'love', 'To good friends, warm food, and a night none of us will ever forget. Cheers!', {
      action: 'toast',
      pauseAfter: 650,
    }),
    line('yuno', 'Yuno', 'happy', 'Merry Christmas Eve! I set the sixth chair right here so nobody gets left out—and I kept an eye on the frosting so no one ruined it.', {
      action: 'look_target',
      lookTarget: 'yana',
      caption: '',
      pauseAfter: 700,
    }),
    line('reze', 'Reze', 'happy', "Cheers, everyone. I spiced the cider with extra cinnamon and cloves—tell me if it tastes cozy enough.", {
      action: 'sip',
      pauseAfter: 800,
    }),

    // Usagi discovers his enormous food pile on the floor!
    line('usagi', 'Usagi', 'laughing', 'YAHAAA!! *nom nom nom* WAIT... this whole mountain is ALL for Usagi?!', {
      action: 'usagi_feast',
      caption: 'Usagi dives straight into an enormous Christmas food pile beside the table!',
      pauseAfter: 650,
    }),
    line('lucy', 'Lucy', 'annoyed', 'How is he still eating?! That food pile is literally taller than my chair...', {
      action: 'look_usagi',
      emote: 'fx_sparkle',
      pauseAfter: 600,
    }),
    line('zerotwo', 'Zero Two', 'happy', 'I think he came here just for the food!', {
      action: 'laugh',
      reactors: ['reze', 'santa', 'yuno'],
      pauseAfter: 600,
    }),
    line('reze', 'Reze', 'shy', "Should we have prepared more? I thought three baking trays was already ridiculous.", {
      action: 'look_usagi',
      pauseAfter: 600,
    }),
    line('usagi', 'Usagi', 'surprised', "Mmm!! There's still more?! *chew chew* A whole layer of gingerbread underneath?!", {
      action: 'usagi_more_food',
      caption: 'Somehow, even more Christmas dishes appear right beside Usagi!',
      pauseAfter: 850,
    }),

    // Yuno sweet + slightly intimidating devotion moment (authentic Future Diary vibe!)
    line('yuno', 'Yuno', 'happy', 'Everything looks so delicious, Yana! If you want the last glazed berry, I saved it just for you.', {
      action: 'share_food',
      shareFrom: 'yuno',
      shareTo: 'yana',
      caption: '',
      pauseAfter: 650,
    }),
    line('zerotwo', 'Zero Two', 'shy', 'Ooh, Yuno, you look super sweet when you smile like that... though why do I feel like grabbing that berry would be a bad idea?', {
      action: 'tease',
      lookTarget: 'yuno',
      pauseAfter: 650,
    }),
    line('yuno', 'Yuno', 'angry', "Oh, I wouldn't worry, Zero Two. I'm just making sure everyone behaves nicely tonight.", {
      action: 'look_target',
      lookTarget: 'zerotwo',
      pauseAfter: 600,
    }),
    line('yuno', 'Yuno', 'love', '...And enjoys our lovely Christmas Eve together! Right, Yana? ♡', {
      action: 'warm_watch',
      pauseAfter: 700,
    }),
    line('lucy', 'Lucy', 'annoyed', "...Yeah, okay. Nobody touch Yana's plate. Got it.", {
      action: 'sip',
      pauseAfter: 750,
    }),

    // Yana & Santa Klaus affectionate couple moments + group teasing!
    line('santa', 'Santa Klaus', 'love', "I have to admit, everything feels more special when you're here, Yana.", {
      action: 'couple_gaze',
      lookTarget: 'yana',
      caption: 'Santa Klaus and Yana exchange a warm, affectionate smile.',
      pauseAfter: 700,
    }),
    line('yana', 'Yana', 'shy', "You're only saying that because I helped prepare dinner!", {
      action: 'share_food',
      shareFrom: 'yana',
      shareTo: 'santa',
      pauseAfter: 650,
    }),
    line('santa', 'Santa Klaus', 'laughing', 'Hahaha! Maybe a little. But mostly because I get to spend Christmas with you.', {
      action: 'laugh',
      reactors: ['yana'],
      pauseAfter: 700,
    }),
    line('zerotwo', 'Zero Two', 'love', 'Awww! Look at those two!', {
      action: 'look_target',
      lookTarget: 'santa',
      caption: '',
      pauseAfter: 550,
    }),
    line('lucy', 'Lucy', 'annoyed', "They're making the rest of us look single.", {
      action: 'look_target',
      lookTarget: 'yana',
      pauseAfter: 600,
    }),
    line('reze', 'Reze', 'happy', 'Let them enjoy their moment! Honestly, it kind of makes the whole room feel warmer.', {
      action: 'group_laugh',
      pauseAfter: 750,
    }),

    // Playful teasing & relaxed camaraderie (Cyberpunk, Darling, Chainsaw Man, Chiikawa!)
    line('zerotwo', 'Zero Two', 'happy', "Hey, Lucy—don't pretend I didn't see you eyeing that strawberry shortcake ten minutes ago.", {
      action: 'tease',
      lookTarget: 'lucy',
      pauseAfter: 600,
    }),
    line('lucy', 'Lucy', 'shy', '...I was assessing the structural integrity of the frosting. Very serious work.', {
      action: 'look_target',
      lookTarget: 'zerotwo',
      pauseAfter: 650,
    }),
    line('reze', 'Reze', 'happy', "Hehe, glad my frosting passed inspection, Lucy. Here, take an extra slice—I promise no teasing.", {
      action: 'share_food',
      shareFrom: 'reze',
      shareTo: 'lucy',
      pauseAfter: 650,
    }),
    line('lucy', 'Lucy', 'sparkle', "...Thanks, Reze. It's actually really good. Better than eating instant noodles staring at the rain.", {
      action: 'sip',
      pauseAfter: 750,
    }),

    // Usagi interrupts again with hilarious food discovery!
    line('usagi', 'Usagi', 'laughing', 'UNA!! *munch munch* SANTA!! Did you hide a honey cake behind the turkey too?!', {
      action: 'usagi_more_food',
      caption: 'Usagi triumphantly uncovers another dessert from the pile!',
      pauseAfter: 650,
    }),
    line('santa', 'Santa Klaus', 'happy', 'Ho ho! Better guard the sleigh tonight, everyone—before Usagi decides the reindeer carrots are appetizers!', {
      action: 'laugh',
      reactors: ['yana', 'zerotwo', 'reze', 'lucy', 'yuno'],
      pauseAfter: 650,
    }),
    line('zerotwo', 'Zero Two', 'happy', "Haha! Give him five more minutes and he'll be eyeing the candy canes on the Christmas tree!", {
      action: 'group_laugh',
      caption: 'Laughter rings warmly around the dining table.',
      pauseAfter: 700,
    }),
    line('yuno', 'Yuno', 'happy', "It's kind of adorable how happy he gets over every single cookie, though.", {
      action: 'look_usagi',
      caption: '',
      pauseAfter: 600,
    }),
    line('lucy', 'Lucy', 'sparkle', 'Admittedly, having that much pure joy over a biscuit... kind of impressive.', {
      action: 'look_usagi',
      pauseAfter: 700,
    }),

    // Warm couple & group reflection as dinner winds gently down
    line('yana', 'Yana', 'happy', "Here, Klaus—try one of these warm cinnamon rolls before they cool down.", {
      action: 'share_food',
      shareFrom: 'yana',
      shareTo: 'santa',
      pauseAfter: 650,
    }),
    line('santa', 'Santa Klaus', 'love', 'Thank you, sweetheart. Sitting right beside you with all of these wonderful friends... my heart feels fuller than my gift sack.', {
      action: 'couple_gaze',
      lookTarget: 'yana',
      pauseAfter: 700,
    }),
    line('yana', 'Yana', 'love', "I'm really glad you came inside from the snow tonight, Klaus. Merry Christmas Eve.", {
      action: 'warm_watch',
      pauseAfter: 700,
    }),
    line('reze', 'Reze', 'love', "Seeing everyone relaxed like this... I'm glad I stayed to bake today. Nights like this are rare.", {
      action: 'warm_watch',
      pauseAfter: 650,
    }),
    line('zerotwo', 'Zero Two', 'love', "Same here! Let's do this again next year—and make twice as much honey cake so Usagi doesn't clear us out!", {
      action: 'toast',
      pauseAfter: 700,
    }),
    line('yuno', 'Yuno', 'love', "Every single Christmas together sounds like a dream come true. I'll keep decorating just as nicely next time.", {
      action: 'warm_watch',
      pauseAfter: 650,
    }),
    line('lucy', 'Lucy', 'happy', "Usually winter feels long and cold. Tonight... I don't really want it to end.", {
      action: 'warm_watch',
      pauseAfter: 700,
    }),
    line('usagi', 'Usagi', 'sleepy', 'Uraa... so full... *softly nibbles one tiny cookie* ...maybe just one last bite?', {
      action: 'usagi_cozy_nibble',
      caption: 'Everyone slowly finishes eating, smiling warmly in the candlelight.',
      pauseAfter: 950,
    }),
  ];

  // 4. Heartwarming ending lines before displaying the final message overlay
  const DINNER_ENDING_LINES = [
    line('yana', 'Yana', 'love', 'Thank you for the best Christmas Eve dinner ever, everyone. ♡', {
      duration: 5000,
      pauseAfter: 600,
    }),
    line('santa', 'Santa Klaus', 'love', 'Merry Christmas Eve, my dear friends. And Merry Christmas, my darling Yana.', {
      duration: 5400,
      pauseAfter: 1200,
    }),
  ];

  const DINNER_AFTER_DIALOGUE = [
    {
      speaker: 'Christmas Table',
      text: 'Candles flicker softly over empty plates and crumbs of gingerbread. Everyone still remembers tonight’s laughter.',
    },
    {
      key: 'yana',
      speaker: 'Yana',
      portrait: getCharacterPortrait('yana', 'love'),
      text: 'Christmas really is even more special when everyone is together. ♡',
    },
  ];

  Object.assign(window.XmasApp, {
    CHARACTER_PORTRAITS,
    getCharacterPortrait,
    speakerToCharKey,
    PORTRAITS,
    CHARACTER_DIALOGUES,
    OBJECT_DIALOGUES,
    CINEMATIC_CAPTIONS,
    DINNER_CALL_LINES,
    DINNER_REACTION_LINES,
    DINNER_GATHERING_LINES,
    DINNER_CONVERSATION_LINES,
    DINNER_ENDING_LINES,
    DINNER_AFTER_DIALOGUE,
  });
})();
