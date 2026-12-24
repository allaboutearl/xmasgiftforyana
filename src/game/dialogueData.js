// Heartfelt, peaceful Christmas dialogues featuring all 5 characters and cozy house objects.
// Zero quests, zero pressure — just warm companionship.

export const CHARACTER_PORTRAITS = {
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

export function getCharacterPortrait(charKey, emotion = 'neutral') {
  const set = CHARACTER_PORTRAITS[charKey];
  if (!set) return null;
  return set[emotion] || set.neutral;
}

export const PORTRAITS = {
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

export const CHARACTER_DIALOGUES = {
  usagi: [
    { speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'happy'), text: 'Una! Ya-ha! Usagi is so happy you came home for Christmas!' },
    { speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'laughing'), text: 'Puri~ Usagi bounced right around the tree three whole times while waiting for you.' },
    { speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'shy'), text: 'Ha! *Usagi wiggles both fluffy ears and nudges your hand toward the cookies.*' },
    { speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'sleepy'), text: 'Uraa... the fireplace makes Usagi feel so warm and sleepy...' },
    { speaker: 'Usagi', portrait: getCharacterPortrait('usagi', 'love'), text: 'Yaha! *Usagi does a tiny joyful spin in place just for you.*' },
  ],
  yuno: [
    { speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'happy'), text: 'Merry Christmas, Yana. I made sure every single fairy light was hanging just right.' },
    { speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'love'), text: 'Having everyone in one warm little house while it snows outside... it feels really peaceful.' },
    { speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'shy'), text: 'I wrapped the crimson ribbon present under the tree for you. Open it whenever you want—no rush at all.' },
    { speaker: 'Yuno', portrait: getCharacterPortrait('yuno', 'neutral'), text: 'Sit by the fireplace for a while if your hands are cold. We have nowhere else we need to be tonight.' },
  ],
  reze: [
    { speaker: 'Reze', portrait: getCharacterPortrait('reze', 'happy'), text: 'Hey, Yana. Merry Christmas. The snow looks pretty from the kitchen window, right?' },
    { speaker: 'Reze', portrait: getCharacterPortrait('reze', 'love'), text: 'I baked extra gingerbread and kept the hot cocoa simmering. Grab a cup whenever you feel like it.' },
    { speaker: 'Reze', portrait: getCharacterPortrait('reze', 'shy'), text: 'Usagi tried sneaking a marshmallow earlier, so I slipped an extra one onto the little plate.' },
    { speaker: 'Reze', portrait: getCharacterPortrait('reze', 'neutral'), text: 'Even when the whole world is noisy, nights like this stay quiet and warm in your memory.' },
  ],
  zerotwo: [
    { speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'happy'), text: 'Darling—I mean, Yana! Merry Christmas! You finally made it inside out of the snow.' },
    { speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'love'), text: 'The dining table is piled high with sweets and honey glaze. Let us feast together later, okay?' },
    { speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'shy'), text: 'I hung the gold star on top of the tree. Pretty good work for someone who almost got distracted by the cake.' },
    { speaker: 'Zero Two', portrait: getCharacterPortrait('zerotwo', 'neutral'), text: 'Stay close to the fire and enjoy tonight. This little house is ours for as long as we want.' },
  ],
  santa: [
    { speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'happy'), text: 'Merry Christmas, Yana. I hope you like keeping the snow globe somewhere warm.' },
    { speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'love'), text: 'No matter how far apart the seasons take us, tonight is always right here for you.' },
    { speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'laughing'), text: 'Your friends really know how to decorate a cozy home—and Usagi almost jumped straight into my gift sack.' },
    { speaker: 'Santa Klaus', portrait: getCharacterPortrait('santa', 'shy'), text: 'I practiced kneeling with that box twice in the snow outside so I would not drop it.' },
  ],
  lucy: [
    { speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'neutral'), text: 'Merry Christmas, Yana. The snow outside looks almost like staring up at the moon.' },
    { speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'happy'), text: 'I usually prefer quiet nights, but staying inside with everyone here feels unexpectedly warm.' },
    { speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'sparkle'), text: 'The fairy lights reflect nicely off the frosted glass. Good choice for a winter evening.' },
    { speaker: 'Lucy', portrait: getCharacterPortrait('lucy', 'shy'), text: '...Fine, I admit it. The hot cocoa and the company are both worth coming in from the cold for.' },
  ],
};

export const OBJECT_DIALOGUES = {
  christmas_tree: [
    { speaker: 'Christmas Tree', text: 'Warm amber fairy lights blink softly across pine branches, glass baubles, and tinsel. The gold star glows overhead.' },
    { speaker: 'Yana', portrait: getCharacterPortrait('yana', 'happy'), text: 'It smells like fresh pine and cinnamon in here...' },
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

export const CINEMATIC_CAPTIONS = [
  'A quiet winter night, soft snow falling over our little house...',
  'Inside, Yuno, Reze, Zero Two, and Lucy prepare a warm Christmas evening.',
  'Usagi can hardly wait—bouncing happily around the glowing tree!',
  'Then the front door opens gently, welcoming Yana home from the snow.',
  'All of us gathered beneath the twinkling lights, together.',
  'Warm dinner, laughter, and presents shared with nowhere else to be.',
];

// ── Christmas Eve Family Dinner Special Event (Unlocked after Santa Klaus Event) ──
// Generous reading durations (4.6–7.4s) + distinct anime-style voices & matched emotional portraits!
export const DINNER_CALL_LINES = [
  {
    key: 'yana',
    speaker: 'Yana',
    portrait: getCharacterPortrait('yana', 'happy'),
    text: "Everyone! Dinner is ready! Come on, let's all eat together!",
    duration: 5200,
    pauseAfter: 900,
    action: 'call',
  },
];

export const DINNER_REACTION_LINES = [
  {
    key: 'lucy',
    speaker: 'Lucy',
    portrait: getCharacterPortrait('lucy', 'happy'),
    text: 'Finally! I was wondering when we were going to eat.',
    duration: 4600,
    pauseAfter: 450,
    emote: 'fx_sparkle',
  },
  {
    key: 'zerotwo',
    speaker: 'Zero Two',
    portrait: getCharacterPortrait('zerotwo', 'happy'),
    text: "Hehe! I hope there's something delicious—especially something sweet!",
    duration: 4900,
    pauseAfter: 450,
    emote: 'fx_heart',
  },
  {
    key: 'reze',
    speaker: 'Reze',
    portrait: getCharacterPortrait('reze', 'happy'),
    text: "That sounds nice. Everything's still piping hot—let's go!",
    duration: 4700,
    pauseAfter: 450,
    emote: 'fx_note',
  },
  {
    key: 'santa',
    speaker: 'Santa Klaus',
    portrait: getCharacterPortrait('santa', 'laughing'),
    text: 'Hahaha! Everyone, come and enjoy the feast!',
    duration: 4700,
    pauseAfter: 450,
    emote: 'fx_laugh',
  },
  {
    key: 'usagi',
    speaker: 'Usagi',
    portrait: getCharacterPortrait('usagi', 'laughing'),
    text: "FOOD?! YAHAAA! I'M COMING!",
    duration: 4400,
    pauseAfter: 500,
    emote: 'fx_sparkle',
  },
];

export const DINNER_CONVERSATION_LINES = [
  // Opening toast — everyone raises warm mugs together!
  {
    key: 'yana',
    speaker: 'Yana',
    portrait: getCharacterPortrait('yana', 'love'),
    text: "Thank you all for being here tonight. Let's raise our cups—Merry Christmas Eve, everyone!",
    duration: 5800,
    pauseAfter: 850,
    action: 'toast',
    caption: 'Warm mugs rise beneath the candlelight.',
  },
  {
    key: 'santa',
    speaker: 'Santa Klaus',
    portrait: getCharacterPortrait('santa', 'love'),
    text: 'To warmth, friendship, and a table overflowing with good memories. Cheers!',
    duration: 5400,
    pauseAfter: 700,
    action: 'toast',
  },
  {
    key: 'reze',
    speaker: 'Reze',
    portrait: getCharacterPortrait('reze', 'happy'),
    text: 'Cheers! I put a little extra cinnamon in the cocoa just for tonight.',
    duration: 5000,
    pauseAfter: 900,
    action: 'sip',
    caption: '',
  },

  // Usagi discovers her ENORMOUS food pile!
  {
    key: 'usagi',
    speaker: 'Usagi',
    portrait: getCharacterPortrait('usagi', 'laughing'),
    text: 'YAHAAA!! *nom nom nom* Wait... is this giant mountain ALL for Usagi?!',
    duration: 5400,
    pauseAfter: 650,
    action: 'usagi_feast',
    caption: 'Usagi dives right into an enormous feast beside the table!',
  },
  {
    key: 'lucy',
    speaker: 'Lucy',
    portrait: getCharacterPortrait('lucy', 'annoyed'),
    text: 'How is he still eating?! That food pile is literally taller than my chair...',
    duration: 5500,
    pauseAfter: 600,
    action: 'look_usagi',
    emote: 'fx_sparkle',
  },
  {
    key: 'zerotwo',
    speaker: 'Zero Two',
    portrait: getCharacterPortrait('zerotwo', 'happy'),
    text: 'Hahaha! I swear he only came to Christmas Eve dinner for the roast and the cake!',
    duration: 5600,
    pauseAfter: 650,
    action: 'laugh',
    reactors: ['reze', 'santa'],
  },
  {
    key: 'reze',
    speaker: 'Reze',
    portrait: getCharacterPortrait('reze', 'shy'),
    text: "I thought I baked way too much this afternoon... now I'm wondering if we should have made another tray.",
    duration: 6000,
    pauseAfter: 600,
    action: 'look_usagi',
  },
  {
    key: 'usagi',
    speaker: 'Usagi',
    portrait: getCharacterPortrait('usagi', 'surprised'),
    text: "Mmm!! *chew chew* Wait—THERE'S STILL MORE underneath the gingerbread?!",
    duration: 5400,
    pauseAfter: 850,
    action: 'usagi_more_food',
    caption: 'Somehow, even more Christmas snacks appeared beside Usagi!',
  },

  // Playful teasing & cozy one-on-one banter
  {
    key: 'zerotwo',
    speaker: 'Zero Two',
    portrait: getCharacterPortrait('zerotwo', 'shy'),
    text: "Hey, Lucy—don't act all cool like you didn't sneak an extra slice of shortcake earlier.",
    duration: 5900,
    pauseAfter: 650,
    action: 'tease',
    lookTarget: 'lucy',
    caption: '',
  },
  {
    key: 'lucy',
    speaker: 'Lucy',
    portrait: getCharacterPortrait('lucy', 'shy'),
    text: "...I was quality-testing it. Someone had to make sure the frosting was safe.",
    duration: 5500,
    pauseAfter: 600,
    action: 'look_target',
    lookTarget: 'zerotwo',
  },
  {
    key: 'reze',
    speaker: 'Reze',
    portrait: getCharacterPortrait('reze', 'happy'),
    text: "Hehe, I'll happily take that as a compliment on my frosting, Lucy.",
    duration: 5200,
    pauseAfter: 550,
    action: 'laugh',
    reactors: ['yana', 'lucy'],
  },
  {
    key: 'lucy',
    speaker: 'Lucy',
    portrait: getCharacterPortrait('lucy', 'sparkle'),
    text: "Fine. It's actually really good. Definitely beats eating alone on a cold night.",
    duration: 5700,
    pauseAfter: 650,
    action: 'sip',
  },
  {
    key: 'zerotwo',
    speaker: 'Zero Two',
    portrait: getCharacterPortrait('zerotwo', 'love'),
    text: "See? Even you melted for Christmas dinner! Pass the honey glaze, darling—I mean, Yana!",
    duration: 6000,
    pauseAfter: 600,
    action: 'share_food',
    shareFrom: 'yana',
    shareTo: 'zerotwo',
  },
  {
    key: 'yana',
    speaker: 'Yana',
    portrait: getCharacterPortrait('yana', 'shy'),
    text: "Hehe, right here, Zero Two! Save a strawberry from the top for Reze too, okay?",
    duration: 5600,
    pauseAfter: 750,
    action: 'eat',
  },

  // Santa Klaus watches warmly & group laughter
  {
    key: 'santa',
    speaker: 'Santa Klaus',
    portrait: getCharacterPortrait('santa', 'happy'),
    text: 'Ho ho... watching everyone laugh and tease each other like this is better than any present I could ever pack.',
    duration: 6400,
    pauseAfter: 650,
    action: 'warm_watch',
  },
  {
    key: 'usagi',
    speaker: 'Usagi',
    portrait: getCharacterPortrait('usagi', 'laughing'),
    text: 'Una!! WAIT—Santa brought a cookie sack too?! *munch munch munch*',
    duration: 5200,
    pauseAfter: 550,
    action: 'usagi_more_food',
  },
  {
    key: 'santa',
    speaker: 'Santa Klaus',
    portrait: getCharacterPortrait('santa', 'shy'),
    text: 'Easy there, little bunny! You already have a whole castle of sweets right beside you!',
    duration: 5700,
    pauseAfter: 550,
    action: 'laugh',
    reactors: ['yana', 'zerotwo', 'reze', 'lucy'],
  },
  {
    key: 'lucy',
    speaker: 'Lucy',
    portrait: getCharacterPortrait('lucy', 'sparkle'),
    text: "A cookie castle. Honestly, that's the most accurate thing I've heard all night.",
    duration: 5400,
    pauseAfter: 550,
    action: 'look_usagi',
  },
  {
    key: 'zerotwo',
    speaker: 'Zero Two',
    portrait: getCharacterPortrait('zerotwo', 'happy'),
    text: "Better watch your sleigh, Santa—one blink and Usagi will eat the reindeer treats too!",
    duration: 5900,
    pauseAfter: 700,
    action: 'group_laugh',
    caption: 'Laughter echoes warmly around the dining table.',
  },
  {
    key: 'reze',
    speaker: 'Reze',
    portrait: getCharacterPortrait('reze', 'love'),
    text: "Haha, stop—my cheeks hurt from smiling so much tonight.",
    duration: 5000,
    pauseAfter: 850,
    action: 'laugh',
    caption: '',
  },

  // Sharing food & heartfelt quiet Christmas Eve reflection
  {
    key: 'yana',
    speaker: 'Yana',
    portrait: getCharacterPortrait('yana', 'happy'),
    text: 'Here—try a warm roll, Klaus, and Reze, take the last glazed berry tart!',
    duration: 5600,
    pauseAfter: 650,
    action: 'share_food',
    shareFrom: 'yana',
    shareTo: 'santa',
  },
  {
    key: 'reze',
    speaker: 'Reze',
    portrait: getCharacterPortrait('reze', 'love'),
    text: "Mmm, thank you, Yana... It really feels like time slows down inside this little house.",
    duration: 5800,
    pauseAfter: 650,
    action: 'share_food',
    shareFrom: 'reze',
    shareTo: 'lucy',
  },
  {
    key: 'lucy',
    speaker: 'Lucy',
    portrait: getCharacterPortrait('lucy', 'happy'),
    text: "Usually winter nights just feel long and quiet. Tonight... I don't really want it to end.",
    duration: 6000,
    pauseAfter: 650,
    action: 'warm_watch',
  },
  {
    key: 'zerotwo',
    speaker: 'Zero Two',
    portrait: getCharacterPortrait('zerotwo', 'shy'),
    text: "Aww, look who's getting sentimental. Don't worry—we're not letting you wander off yet!",
    duration: 5900,
    pauseAfter: 650,
    action: 'look_target',
    lookTarget: 'lucy',
  },
  {
    key: 'santa',
    speaker: 'Santa Klaus',
    portrait: getCharacterPortrait('santa', 'love'),
    text: 'Hold on to nights like this, Yana. Even after the snow melts, the warmth stays right here.',
    duration: 6300,
    pauseAfter: 750,
    action: 'warm_watch',
  },
  {
    key: 'usagi',
    speaker: 'Usagi',
    portrait: getCharacterPortrait('usagi', 'sleepy'),
    text: 'Uraa... so full... *softly nibbles one more tiny cookie* ...maybe just one last bite?',
    duration: 5800,
    pauseAfter: 1000,
    action: 'usagi_cozy_nibble',
    caption: 'Everyone slowly finishes dinner, smiling warmly in the glow.',
  },
];

export const DINNER_ENDING_LINES = [
  {
    key: 'yana',
    speaker: 'Yana',
    portrait: getCharacterPortrait('yana', 'love'),
    text: 'Thank you for the best Christmas Eve dinner ever, everyone. ♡',
    duration: 5200,
    pauseAfter: 600,
  },
  {
    key: 'santa',
    speaker: 'Santa Klaus',
    portrait: getCharacterPortrait('santa', 'love'),
    text: 'Merry Christmas Eve, my dear friends.',
    duration: 4800,
    pauseAfter: 1200,
  },
];

export const DINNER_AFTER_DIALOGUE = [
  {
    speaker: 'Christmas Table',
    text: 'Candles flicker softly over empty plates and crumbs of gingerbread. Everyone still remembers tonight’s laughter.',
  },
  {
    speaker: 'Yana',
    portrait: getCharacterPortrait('yana', 'love'),
    text: 'Christmas really is even more special when everyone is together. ♡',
  },
];

