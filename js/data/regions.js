// =====================================================================
// Regions (지역) and the maps (카지노) inside them. A turn first spins the
// REGION roulette, then the MAP roulette inside the chosen region.
//   need: item that must be in the bag before the region can be chosen
//         (used up on entry) — wings / space suit / oxygen tank
// The old world map is "Casino Land 1"; every new map below gets one
// generated slot (slots/regionSlots.js) and one generated casino game
// (data/casino.js). Admins can move / rename / re-wire all of it on the
// 지역·맵 관리 page (data/mapAdmin.js).
// =====================================================================
export const REGIONS = [
    { id: "sky",      name: "하늘나라",      en: "SKY KINGDOM",   emoji: "☁️", color: "#7dd3fc", need: "wings" },
    { id: "space",    name: "우주",          en: "OUTER SPACE",   emoji: "🪐", color: "#a78bfa", need: "space_suit" },
    { id: "cl1",      name: "카지노 랜드 1", en: "CASINO LAND 1", emoji: "🎰", color: "#facc15" },
    { id: "cl2",      name: "카지노 랜드 2", en: "CASINO LAND 2", emoji: "🎲", color: "#f472b6" },
    { id: "fantasy",  name: "판타지랜드",    en: "FANTASY LAND",  emoji: "🦄", color: "#c084fc" },
    { id: "under",    name: "지하세계",      en: "UNDERWORLD",    emoji: "⛏️", color: "#b45309" },
    { id: "spooky",   name: "스푸키 랜드",   en: "SPOOKY LAND",   emoji: "🎃", color: "#fb923c" },
    { id: "deepsea",  name: "심해",          en: "DEEP SEA",      emoji: "🐙", color: "#0ea5e9", need: "oxygen" },
    { id: "arctic",   name: "북극",          en: "NORTH POLE",    emoji: "🧊", color: "#bae6fd" },
    // ---- 6 rule regions
    //   fallback: refused / unpaid entry → straight to this map (no re-roll)
    //   needAny:  the region can only be picked while holding one of these (not used up)
    { id: "randomland", name: "랜덤랜드",          en: "RANDOM LAND",     emoji: "🎲", color: "#f59e0b", fallback: "plaza" },
    { id: "richland",   name: "리치랜드",          en: "RICH LAND",       emoji: "💰", color: "#eab308", fallback: "beggar_shelter" },
    { id: "noslot",     name: "No Slot 랜드",      en: "NO SLOT LAND",    emoji: "🃏", color: "#22c55e" },
    { id: "nocasino",   name: "No Casino Game 랜드", en: "NO CASINO LAND", emoji: "🎰", color: "#ef4444" },
    { id: "npcland",    name: "NPC 랜드",          en: "NPC LAND",        emoji: "👹", color: "#7c3aed" },
    { id: "combo",      name: "콤보랜드",          en: "COMBO LAND",      emoji: "🧩", color: "#14b8a6", needAny: ["wings", "space_suit", "oxygen"] },
    // ---- 5 more regions (2026-11)
    //   restricted: every map lets only one kind of player in (others need its map pass)
    //   deadland:   the most dangerous region — a warning pops up when it is drawn
    { id: "restricted", name: "제한구역",       en: "RESTRICTED ZONE", emoji: "🚧", color: "#facc15" },
    { id: "deadland",   name: "Dead Land",      en: "DEAD LAND",       emoji: "☠️", color: "#7f1d1d", danger: true },
    { id: "desert",     name: "사막",           en: "DESERT",          emoji: "🏜️", color: "#f59e0b" },
    { id: "emoland",    name: "EmoMonster Land", en: "EMOMONSTER LAND", emoji: "🐾", color: "#34d399" },
    { id: "difficult",  name: "Difficult Land", en: "DIFFICULT LAND",  emoji: "🧗", color: "#64748b" },
    // ✈️ Airport (2026-11): open until the plane takes off once per season (game/travel.js airportOpen)
    { id: "airport",    name: "Airport",        en: "AIRPORT",         emoji: "✈️", color: "#0ea5e9", airport: true },
    // 🔄 패자부활전 only: hidden (off) in normal rounds — game/revival.js syncSurvivalLand() opens it while the revival runs
    { id: "survival",   name: "Survival Land",  en: "SURVIVAL LAND",   emoji: "🔄", color: "#14b8a6", revival: true, off: true }
];

// x / y = % on the region map. req: { country, pass } | { points } |
// { random: true, races: [...] } (coin flip at the door, those races walk in) |
// { fee: gold } | { feePts: points }
// slot.tpl picks a calibrated feature set (see slots/regionSlots.js).
// casino.kind: wheel | pick | coinflip | dice | hilo | scratch | gacha | plinko | lottery
export const NEW_MAPS = [
    // ------------------------------------------------ 하늘나라
    { id: "sky_casino", region: "sky", name: "Sky Casino", emoji: "☁️", color: "#38bdf8", x: 22, y: 30, shops: ["general", "pet", "decor"], job: true,
      slot: { name: "Sky High Fortune", brand: "CLOUD GAMING", tpl: "pearl", hi: ["🦅", "🌈", "🪁"], lo: ["☁️", "🌤️"], wild: "🌟", sp: "💠", bg: ["#bae6fd", "#0c4a6e"], acc: "#38bdf8" },
      casino: { name: "Cloud Wheel", kind: "wheel", icon: "🌀", desc: "구름 위의 휠! 최대 x25" } },
    { id: "dove", region: "sky", name: "Dove Casino", emoji: "🕊️", color: "#e2e8f0", x: 50, y: 18, shops: ["general", "pet"], earn: ["trailer", "survival", "labor"],
      slot: { name: "Peace Doves", brand: "CLOVER-TECH", tpl: "rabbit", hi: ["🕊️", "🫒", "💌"], lo: ["🪶", "🤍"], wild: "🕊️", sp: "🌕", bg: ["#f8fafc", "#475569"], acc: "#f1f5f9" },
      casino: { name: "Dove Nest Pick", kind: "pick", icon: "🪺", desc: "둥지 4개 중 황금알을 찾아라!", n: 4, closed: "🪺", prize: "🥚", miss: "🪶" } },
    { id: "cloud", region: "sky", name: "Cloud Casino", emoji: "🌫️", color: "#cbd5e1", x: 78, y: 32, shops: ["general", "pet", "weapon"], req: { country: "Foggy Nation", pass: "pass_cloud" },
      slot: { name: "Misty Cloud", brand: "BLK", tpl: "ghost", hi: ["🌫️", "🌙", "🦉"], lo: ["💧", "🌧️"], wild: "⛈️", sp: "🔮", bg: ["#94a3b8", "#0f172a"], acc: "#cbd5e1", font: "'Creepster', cursive" },
      casino: { name: "Fog Scratch", kind: "scratch", icon: "🌫️", desc: "안개를 긁어내라! 번개 3개 x40", syms: ["💧", "🌧️", "🌙", "🦉", "⚡"] } },
    { id: "balloon", region: "sky", name: "Balloon Casino", emoji: "🎈", color: "#f87171", x: 30, y: 66, shops: ["general", "decor", "point"],
      slot: { name: "Pop Pop Balloons", brand: "HYHG GAMING", tpl: "ant", hi: ["🎈", "🎀", "🎊"], lo: ["🧁", "🍬"], wild: "🎪", sp: "🎁", bg: ["#fecdd3", "#9f1239"], acc: "#fb7185" },
      casino: { name: "Balloon Darts", kind: "pick", icon: "🎯", desc: "풍선 5개 중 하나를 터뜨려라!", n: 5, closed: "🎈", prize: "💰", miss: "💨" } },
    { id: "winners", region: "sky", name: "Winners Take It All", emoji: "🏆", color: "#facc15", x: 60, y: 56, shops: ["general", "weapon", "point"], discount: true,
      slot: { name: "Winner's Crown", brand: "Scrooge-Slots", tpl: "dragon", hi: ["🏆", "👑", "🥇"], lo: ["🎖️", "🏅"], wild: "💫", sp: "👁️", bg: ["#fde68a", "#713f12"], acc: "#facc15", font: "'Rye', serif" },
      casino: { name: "Champion Dice", kind: "dice", icon: "🎲", desc: "챔피언의 주사위! 6-6 이면 x30" } },
    { id: "wingers", region: "sky", name: "Wingers", emoji: "🪽", color: "#fef3c7", x: 84, y: 74, shops: ["general", "weapon"], req: { random: true }, npc: true,
      slot: { name: "Wing Rush", brand: "Rabbit-Gaming", tpl: "pearl", hi: ["🪽", "🦢", "🐦"], lo: ["🪶", "🌬️"], wild: "😇", sp: "✨", bg: ["#fef9c3", "#854d0e"], acc: "#fde047" },
      casino: { name: "Feather Flip", kind: "coinflip", icon: "🪶", desc: "깃털 동전 던지기! 맞히면 x1.9" } },

    // ------------------------------------------------ 우주
    { id: "cosmic", region: "space", name: "Cosmic Casino", emoji: "🌌", color: "#818cf8", x: 20, y: 28, shops: ["general", "weapon", "point"], job: true,
      slot: { name: "Cosmic Cash", brand: "BLK", tpl: "ghost", hi: ["🪐", "☄️", "🌠"], lo: ["🌑", "🛸"], wild: "🌌", sp: "🔭", bg: ["#312e81", "#020617"], acc: "#818cf8" },
      casino: { name: "Nebula Wheel", kind: "wheel", icon: "🌌", desc: "성운 휠! 최대 x30" } },
    { id: "stars", region: "space", name: "Stars", emoji: "⭐", color: "#fde047", x: 48, y: 16, shops: ["general", "decor"], npc: true,
      slot: { name: "Star Collector", brand: "CLOUD GAMING", tpl: "rabbit", hi: ["⭐", "🌟", "💫"], lo: ["✨", "🌙"], wild: "🌠", sp: "🌕", bg: ["#1e1b4b", "#000"], acc: "#fde047" },
      casino: { name: "Star Scratch", kind: "scratch", icon: "⭐", desc: "별 3개를 긁어라! 은하 3개 x50", syms: ["✨", "🌙", "⭐", "🪐", "🌌"] } },
    { id: "zodiac", region: "space", name: "Zodiac Casino", emoji: "♈", color: "#f0abfc", x: 76, y: 30, shops: ["general", "pet", "point"],
      slot: { name: "Zodiac Fortune", brand: "YG GAMING", tpl: "dragon", hi: ["♌", "♏", "♓"], lo: ["♈", "♉"], wild: "☯️", sp: "👁️", bg: ["#701a75", "#0c0a1e"], acc: "#f0abfc" },
      casino: { name: "Zodiac Hi-Lo", kind: "hilo", icon: "♈", desc: "별자리 카드 하이로우. 맞히면 x1.9" } },
    { id: "celebrity", region: "space", name: "Celebrity Casino", emoji: "🌟", color: "#fb7185", x: 30, y: 68, shops: ["general", "decor", "pet"], discount: true,
      slot: { name: "Red Carpet Riches", brand: "DAEBAK", tpl: "ant", hi: ["🎬", "💃", "🕺"], lo: ["📸", "🍾"], wild: "🌟", sp: "🏆", bg: ["#9f1239", "#1f0510"], acc: "#fb7185" },
      casino: { name: "Paparazzi Pick", kind: "pick", icon: "📸", desc: "스타가 숨은 리무진을 찾아라!", n: 3, closed: "🚘", prize: "🌟", miss: "📸" } },
    { id: "spacetown", region: "space", name: "Space Town", emoji: "🚀", color: "#22d3ee", x: 70, y: 70, shops: ["general", "weapon", "pet"], req: { fee: 1000 },
      slot: { name: "Rocket Town", brand: "IPEX", tpl: "pearl", hi: ["🚀", "👨‍🚀", "🛰️"], lo: ["🌍", "🌕"], wild: "👽", sp: "🛸", bg: ["#0e7490", "#020617"], acc: "#22d3ee" },
      casino: { name: "Meteor Plinko", kind: "plinko", icon: "☄️", desc: "운석을 떨어뜨려라! 양 끝 x25" } },

    // ------------------------------------------------ 카지노 랜드 2
    { id: "super", region: "cl2", name: "Super Casino", emoji: "🦸", color: "#ef4444", x: 18, y: 24, shops: ["general", "weapon", "pet"], job: true,
      slot: { name: "Super Spin", brand: "Scrooge-Slots", tpl: "dragon", hi: ["🦸", "🦹", "⚡"], lo: ["💥", "🛡️"], wild: "🦸‍♀️", sp: "👁️", bg: ["#b91c1c", "#1e0505"], acc: "#ef4444" },
      casino: { name: "Super Wheel", kind: "wheel", icon: "💥", desc: "슈퍼 휠! 최대 x30" } },
    { id: "gambleables", region: "cl2", name: "Gambleables", emoji: "🎲", color: "#a3e635", x: 42, y: 16, shops: ["general", "decor", "point"], npc: true, beg: true,
      slot: { name: "Gamble Mania", brand: "Classic Gaming", tpl: "ghost", hi: ["🎲", "🃏", "🎰"], lo: ["♠️", "♥️"], wild: "🤑", sp: "🔮", bg: ["#3f6212", "#0a1402"], acc: "#a3e635" },
      casino: { name: "Gamble Dice", kind: "dice", icon: "🎲", desc: "도박꾼의 주사위 한 판!" } },
    { id: "ribbit", region: "cl2", name: "Ribbit Ribbit Town", emoji: "🐸", color: "#4ade80", x: 66, y: 18, shops: ["general", "pet"],
      slot: { name: "Lily Pad Loot", brand: "IPEX", tpl: "pearl", hi: ["🐸", "🪷", "🐞"], lo: ["🍃", "💧"], wild: "👑", sp: "🪙", bg: ["#16a34a", "#052e16"], acc: "#4ade80" },
      casino: { name: "Frog Flip", kind: "coinflip", icon: "🐸", desc: "개구리 동전 던지기! x1.9" } },
    { id: "emo2", region: "cl2", name: "Emo World Casino 2", emoji: "🐰", color: "#c084fc", x: 86, y: 32, shops: ["general", "pet", "weapon"], req: { country: "Emo World", pass: "pass_emo2" },
      slot: { name: "Emo Dreams", brand: "Rabbit-Gaming", tpl: "rabbit", hi: ["🐰", "💜", "🎀"], lo: ["🍓", "🌸"], wild: "🐇", sp: "🌕", bg: ["#7e22ce", "#1a0530"], acc: "#c084fc" },
      casino: { name: "Emo Gacha 2", kind: "gacha", icon: "🐰", desc: "이모 월드 캡슐머신 2호기" } },
    { id: "downtown", region: "cl2", name: "Downtown", emoji: "🏙️", color: "#60a5fa", x: 24, y: 62, shops: ["general", "weapon", "decor"], earn: ["blood", "sell", "survival", "trailer", "guess"], job: true, discount: true,
      slot: { name: "City Lights", brand: "CLOUD GAMING", tpl: "ant", hi: ["🏙️", "🚕", "💼"], lo: ["☕", "🚦"], wild: "🌃", sp: "💎", bg: ["#1e3a8a", "#030712"], acc: "#60a5fa" },
      casino: { name: "Downtown Lottery", kind: "lottery", icon: "🎱", desc: "도심 로또! 5개 다 맞히면 x300" } },
    { id: "eastern", region: "cl2", name: "Eastern Casino", emoji: "🏯", color: "#f97316", x: 50, y: 50, shops: ["general", "pet", "weapon"], job: true,
      slot: { name: "Eastern Dragon Gate", brand: "YG GAMING", tpl: "dragon", hi: ["🐉", "🏯", "🧧"], lo: ["🏮", "🎋"], wild: "🐲", sp: "👁️", bg: ["#c2410c", "#200a02"], acc: "#f97316", font: "'Rye', serif" },
      casino: { name: "Mahjong Pick", kind: "pick", icon: "🀄", desc: "마작패 4장 중 하나를 뒤집어라!", n: 4, closed: "🀫", prize: "🀄", miss: "🀆" } },
    { id: "western", region: "cl2", name: "Western Casino", emoji: "🤠", color: "#d97706", x: 76, y: 62, shops: ["general", "weapon", "point"], req: { feePts: 30 }, job: true,
      slot: { name: "Gold Rush Saloon", brand: "Scrooge-Slots", tpl: "pearl", hi: ["🤠", "🐎", "🌵"], lo: ["🥃", "🪙"], wild: "⭐", sp: "💰", bg: ["#b45309", "#1c0a02"], acc: "#fbbf24", font: "'Rye', serif" },
      casino: { name: "Saloon Cards", kind: "hilo", icon: "🃏", desc: "살롱 하이로우! 조커 x10" } },
    { id: "dung2", region: "cl2", name: "Dung Town Casino 2", emoji: "💩", color: "#a16207", x: 48, y: 84, shops: ["general", "pet", "weapon"], req: { country: "Dung Town", pass: "pass_dung2" },
      slot: { name: "Dung Fortune 2", brand: "IPEX", tpl: "ghost", hi: ["💩", "👑", "🏆"], lo: ["🧻", "🪠"], wild: "✨", sp: "🔮", bg: ["#a16207", "#1c0f02"], acc: "#facc15" },
      casino: { name: "Dung Scratch", kind: "scratch", icon: "💩", desc: "응가 스크래치! 황금 응가 3개 x40", syms: ["🧻", "🪠", "🚽", "👑", "💩"] } },

    // ------------------------------------------------ 판타지랜드
    { id: "fantasy", region: "fantasy", name: "Fantasy Casino", emoji: "🦄", color: "#e879f9", x: 22, y: 26, shops: ["general", "pet", "decor"], discount: true,
      slot: { name: "Unicorn Kingdom", brand: "CLOVER-TECH", tpl: "rabbit", hi: ["🦄", "🏰", "👸"], lo: ["🌸", "🍄"], wild: "🌈", sp: "🌕", bg: ["#a21caf", "#1e0524"], acc: "#e879f9" },
      casino: { name: "Unicorn Wheel", kind: "wheel", icon: "🦄", desc: "유니콘 휠! 최대 x30" } },
    { id: "mj2", region: "fantasy", name: "MJ World Casino 2", emoji: "🐱", color: "#2dd4bf", x: 52, y: 16, shops: ["general", "pet", "weapon"], req: { country: "MJ World", pass: "pass_mj2" },
      slot: { name: "MJ Paradise", brand: "YG GAMING", tpl: "dragon", hi: ["🐱", "🎏", "🍣"], lo: ["🍵", "🎐"], wild: "😸", sp: "👁️", bg: ["#0f766e", "#021614"], acc: "#2dd4bf" },
      casino: { name: "MJ Dice", kind: "dice", icon: "🐾", desc: "고양이 주사위 한 판!" } },
    { id: "magic", region: "fantasy", name: "Magic Town", emoji: "🪄", color: "#a855f7", x: 80, y: 30, shops: ["general", "weapon", "point"], earn: ["trailer", "labor", "guess"], job: true, npc: true,
      slot: { name: "Wizard's Vault", brand: "BLK", tpl: "ghost", hi: ["🧙", "📜", "🧪"], lo: ["🕯️", "🪄"], wild: "🔮", sp: "⚗️", bg: ["#581c87", "#0b0214"], acc: "#a855f7" },
      casino: { name: "Potion Gacha", kind: "gacha", icon: "🧪", desc: "물약 캡슐 뽑기! 전설 물약 x50" } },
    { id: "cany", region: "fantasy", name: "Candy Spinners", emoji: "🍭", color: "#f472b6", x: 28, y: 66, shops: ["general", "decor"], req: { random: true }, npc: true,
      slot: { name: "Candy Spinners", brand: "HYHG GAMING", tpl: "pearl", hi: ["🍭", "🍬", "🧁"], lo: ["🍫", "🍩"], wild: "🍰", sp: "🍒", bg: ["#ec4899", "#3b0420"], acc: "#f9a8d4" },
      casino: { name: "Candy Scratch", kind: "scratch", icon: "🍬", desc: "사탕 스크래치! 롤리팝 3개 x40", syms: ["🍫", "🍩", "🧁", "🍬", "🍭"] } },
    { id: "rainbow", region: "fantasy", name: "Rainbow Casino", emoji: "🌈", color: "#facc15", x: 56, y: 58, shops: ["general", "pet", "point"],
      slot: { name: "Over the Rainbow", brand: "CLOVER-TECH", tpl: "ant", hi: ["🌈", "🍀", "🎩"], lo: ["☀️", "🌦️"], wild: "🦄", sp: "🏺", bg: ["#ea580c", "#4c1d95"], acc: "#facc15" },
      casino: { name: "Rainbow Plinko", kind: "plinko", icon: "🌈", desc: "무지개 플링코! 양 끝 x25" } },
    { id: "poly2", region: "fantasy", name: "Polynesia Casino 2", emoji: "🌺", color: "#fb923c", x: 82, y: 76, shops: ["general", "pet", "weapon"], req: { country: "Polynesia", pass: "pass_poly2" },
      slot: { name: "Aloha Treasures", brand: "HYHG GAMING", tpl: "dragon", hi: ["🗿", "🌺", "🐢"], lo: ["🥥", "🍍"], wild: "🌋", sp: "👁️", bg: ["#ea580c", "#270a02"], acc: "#fb923c" },
      casino: { name: "Tiki Pick", kind: "pick", icon: "🗿", desc: "티키 5개 중 보물을 품은 티키는?", n: 5, closed: "🗿", prize: "💎", miss: "🥥" } },
    // 🍀 Good Luck Casino: its own job corner (game/travel.js LUCK_JOBS) + 💎 Point Slots · Point Mania (screens/pointMania.js)
    { id: "good_luck", v2: true, region: "fantasy", name: "Good Luck Casino", emoji: "🍀", color: "#22c55e", x: 40, y: 90, shops: ["general", "point", "pet"], job: true, luckJobs: true, pointMania: true,
      slots: [sl("Lucky Clover Gold", "Rabbit-Gaming", "rabbit", "🍀 🧧 🐉", "🪙 🎋", "🌈", "🌕", "#166534", "#031a0a", "#4ade80")],
      casinos: [cg("wheel", "Fortune Wheel", "🍀", "행운의 휠! 최대 x30"), cg("gacha", "Lucky Pouch Gacha", "🧧", "복주머니 캡슐 뽑기! 레전드 x50")] },

    // ------------------------------------------------ 스푸키 랜드
    { id: "ghost", region: "spooky", name: "Ghost Casino", emoji: "👻", color: "#e2e8f0", x: 20, y: 26, shops: ["general", "weapon"], req: { random: true, races: ["Ghost", "Invisible"] }, npc: true,
      slot: { name: "Haunted Riches", brand: "BLK", tpl: "ghost", hi: ["👻", "🕯️", "🦇"], lo: ["🕸️", "🪦"], wild: "💀", sp: "🔮", bg: ["#334155", "#020617"], acc: "#e2e8f0", font: "'Creepster', cursive" },
      casino: { name: "Ouija Wheel", kind: "wheel", icon: "🔮", desc: "위자보드 휠… 최대 x30" } },
    { id: "spooky", region: "spooky", name: "Spooky Casino", emoji: "🎃", color: "#f97316", x: 48, y: 18, shops: ["general", "pet", "decor"], job: true,
      slot: { name: "Pumpkin Patch Payout", brand: "DAEBAK", tpl: "pearl", hi: ["🎃", "🧹", "🐈‍⬛"], lo: ["🍬", "🕷️"], wild: "🧙‍♀️", sp: "🍭", bg: ["#c2410c", "#170601"], acc: "#fb923c", font: "'Creepster', cursive" },
      casino: { name: "Pumpkin Pick", kind: "pick", icon: "🎃", desc: "호박 4개 중 사탕이 든 호박은?", n: 4, closed: "🎃", prize: "🍬", miss: "🕷️" } },
    { id: "dracula", region: "spooky", name: "Dracula Castle", emoji: "🧛", color: "#dc2626", x: 78, y: 28, shops: ["general", "weapon", "point"], npc: true,
      slot: { name: "Count's Fortune", brand: "Scrooge-Slots", tpl: "dragon", hi: ["🧛", "🦇", "🍷"], lo: ["🕯️", "⚰️"], wild: "🌕", sp: "👁️", bg: ["#7f1d1d", "#0a0101"], acc: "#ef4444", font: "'Creepster', cursive" },
      casino: { name: "Blood Moon Dice", kind: "dice", icon: "🩸", desc: "핏빛 달 아래 주사위!" } },
    { id: "coffin", region: "spooky", name: "Coffin Casino", emoji: "⚰️", color: "#78716c", x: 26, y: 66, shops: ["general", "decor"], npc: true,
      slot: { name: "Rest in Riches", brand: "BLK", tpl: "ant", hi: ["⚰️", "💀", "🌹"], lo: ["🕯️", "🪦"], wild: "🧟", sp: "⚱️", bg: ["#44403c", "#0c0a09"], acc: "#d6d3d1", font: "'Creepster', cursive" },
      casino: { name: "Coffin Pick", kind: "pick", icon: "⚰️", desc: "관 3개 중 보물이 든 관은…?", n: 3, closed: "⚰️", prize: "💰", miss: "🧟" } },
    { id: "graveyard", region: "spooky", name: "Graveyard", emoji: "🪦", color: "#94a3b8", x: 54, y: 56, shops: ["general", "weapon"], earn: ["blood", "poop"], beg: true, npc: true,
      slot: { name: "Midnight Graveyard", brand: "CLOUD GAMING", tpl: "rabbit", hi: ["🪦", "🦉", "🌕"], lo: ["🕸️", "🦴"], wild: "👻", sp: "🌑", bg: ["#1e293b", "#000"], acc: "#94a3b8", font: "'Creepster', cursive" },
      casino: { name: "Tombstone Scratch", kind: "scratch", icon: "🪦", desc: "묘비 스크래치! 해골 3개 x40", syms: ["🦴", "🕸️", "🦉", "🌕", "💀"] } },
    { id: "blackwater", region: "spooky", name: "Black Water Casino", emoji: "🌊", color: "#1e40af", x: 82, y: 74, shops: ["general", "pet", "point"],
      slot: { name: "Black Water Kraken", brand: "IPEX", tpl: "pearl", hi: ["🦑", "🐍", "⚓"], lo: ["🫧", "🐟"], wild: "🌊", sp: "🪙", bg: ["#1e3a8a", "#000814"], acc: "#3b82f6" },
      casino: { name: "Deep Dark Hi-Lo", kind: "hilo", icon: "🌊", desc: "검은 물속 하이로우" } },

    // ------------------------------------------------ 지하세계
    { id: "underground", region: "under", name: "Underground Casino", emoji: "⛏️", color: "#d97706", x: 22, y: 30, shops: ["general", "weapon", "pet"], earn: ["labor", "sell"], job: true,
      slot: { name: "Mole Miner", brand: "BLK", tpl: "dragon", hi: ["⛏️", "💎", "🪨"], lo: ["🔦", "🪵"], wild: "🐀", sp: "👁️", bg: ["#78350f", "#0f0602"], acc: "#f59e0b" },
      casino: { name: "Mine Plinko", kind: "plinko", icon: "⛏️", desc: "광산 플링코! 양 끝 x25" } },
    { id: "blackout", region: "under", name: "Blackout Casino", emoji: "🔦", color: "#475569", x: 72, y: 24, shops: ["general", "decor"], npc: true,
      slot: { name: "Lights Out", brand: "Classic Gaming", tpl: "ghost", hi: ["🔦", "🕯️", "💡"], lo: ["🌑", "🦇"], wild: "⚡", sp: "🔮", bg: ["#1f2937", "#000"], acc: "#fde047" },
      casino: { name: "Blackout Flip", kind: "coinflip", icon: "🌑", desc: "깜깜한 동전 던지기! x1.9" } },
    { id: "ground2", region: "under", name: "Ground Town Casino 2", emoji: "🐜", color: "#84cc16", x: 30, y: 72, shops: ["general", "pet", "weapon"], req: { country: "Ground Town", pass: "pass_ground2" },
      slot: { name: "Ant Empire", brand: "BLK", tpl: "ant", hi: ["🐜", "👸", "🍯"], lo: ["🌰", "🍂"], wild: "🌳", sp: "🍯", bg: ["#4d7c0f", "#0c1402"], acc: "#a3e635" },
      casino: { name: "Ant Lottery", kind: "lottery", icon: "🐜", desc: "개미 로또! 1~30 중 5개" } },
    { id: "dungeon", region: "under", name: "Dungeon", emoji: "🗝️", color: "#a8a29e", x: 74, y: 70, shops: ["general", "weapon", "point"], req: { random: true }, npc: true,
      slot: { name: "Dungeon Crawler", brand: "Scrooge-Slots", tpl: "pearl", hi: ["🗡️", "🛡️", "🐉"], lo: ["🗝️", "🕯️"], wild: "🧙", sp: "💰", bg: ["#57534e", "#0c0a09"], acc: "#fbbf24", font: "'Rye', serif" },
      casino: { name: "Treasure Chest Pick", kind: "pick", icon: "🧰", desc: "보물상자 3개 중 하나!", n: 3, closed: "🧰", prize: "💰", miss: "🐀" } },

    // ------------------------------------------------ 심해
    { id: "bubble", region: "deepsea", name: "Bubble Casino", emoji: "🫧", color: "#67e8f9", x: 24, y: 34, shops: ["general", "pet", "decor"], earn: ["trailer", "survival"],
      slot: { name: "Bubble Bonanza", brand: "CLOUD GAMING", tpl: "rabbit", hi: ["🫧", "🐠", "🐡"], lo: ["🐚", "🦐"], wild: "🧜‍♀️", sp: "🌕", bg: ["#0891b2", "#042f2e"], acc: "#67e8f9" },
      casino: { name: "Bubble Gacha", kind: "gacha", icon: "🫧", desc: "거품 캡슐 뽑기!" } },
    { id: "deepsea_casino", region: "deepsea", name: "Deep Sea Casino", emoji: "🐙", color: "#0ea5e9", x: 66, y: 28, shops: ["general", "weapon", "point"], job: true,
      slot: { name: "Abyss Treasures", brand: "HYHG GAMING", tpl: "dragon", hi: ["🐙", "🦈", "🐋"], lo: ["🦀", "🐚"], wild: "🔱", sp: "👁️", bg: ["#075985", "#00060f"], acc: "#38bdf8" },
      casino: { name: "Abyss Wheel", kind: "wheel", icon: "🐙", desc: "심연의 휠! 최대 x30" } },
    { id: "shipwreck", region: "deepsea", name: "Shipwreck", emoji: "🏴‍☠️", color: "#fbbf24", x: 46, y: 70, shops: ["general", "weapon"], req: { random: true }, npc: true,
      slot: { name: "Sunken Gold", brand: "Scrooge-Slots", tpl: "pearl", hi: ["🏴‍☠️", "🦜", "⚓"], lo: ["🪙", "🍾"], wild: "☠️", sp: "💰", bg: ["#155e75", "#030a0c"], acc: "#fbbf24", font: "'Rye', serif" },
      casino: { name: "Pirate Dice", kind: "dice", icon: "🏴‍☠️", desc: "해적의 주사위 한 판!" } },

    // ------------------------------------------------ 북극
    { id: "ice", region: "arctic", name: "Ice Casino", emoji: "🧊", color: "#7dd3fc", x: 24, y: 30, shops: ["general", "decor", "weapon"], job: true,
      slot: { name: "Ice Crystal Wins", brand: "CLOUD GAMING", tpl: "ghost", hi: ["🧊", "❄️", "💎"], lo: ["⛄", "🌨️"], wild: "🌬️", sp: "🔮", bg: ["#bae6fd", "#0c4a6e"], acc: "#7dd3fc" },
      casino: { name: "Ice Scratch", kind: "scratch", icon: "❄️", desc: "얼음 스크래치! 다이아 3개 x40", syms: ["⛄", "🌨️", "❄️", "🧊", "💎"] } },
    { id: "igloo", region: "arctic", name: "Igloo", emoji: "🛖", color: "#e0f2fe", x: 70, y: 32, shops: ["general", "pet", "point"], earn: ["labor", "survival"], discount: true,
      slot: { name: "Igloo Gold", brand: "IPEX", tpl: "ant", hi: ["🛖", "🦭", "🐻‍❄️"], lo: ["🐟", "🧣"], wild: "🌌", sp: "🐟", bg: ["#e0f2fe", "#1e3a8a"], acc: "#93c5fd" },
      casino: { name: "Snowball Pick", kind: "pick", icon: "⛄", desc: "눈덩이 4개 중 하나를 깨라!", n: 4, closed: "⚪", prize: "💎", miss: "❄️" } },
    { id: "penguin_casino", region: "arctic", name: "Penguin Casino", emoji: "🐧", color: "#38bdf8", x: 46, y: 70, shops: ["general", "decor"], req: { random: true }, npc: true,
      slot: { name: "Penguin Party", brand: "Rabbit-Gaming", tpl: "pearl", hi: ["🐧", "🐟", "🎉"], lo: ["❄️", "🧊"], wild: "🐧", sp: "🪙", bg: ["#0284c7", "#082f49"], acc: "#38bdf8" },
      casino: { name: "Penguin Slide", kind: "plinko", icon: "🐧", desc: "펭귄 미끄럼 플링코! 양 끝 x25" } },

    // =========================================================== 🎲 랜덤랜드
    // every map but 중앙광장 is a coin-flip door; refused → 중앙광장
    { id: "random_casino", region: "randomland", name: "Random Casino", emoji: "🎲", color: "#f59e0b", x: 20, y: 26, shops: ["general", "weapon"], req: { random: true }, job: true,
      slots: [sl("Random Riches", "Classic Gaming", "ghost", "🎲 🃏 🎰", "❓ 🔀", "🤪", "🔮", "#b45309", "#1c0a02", "#fbbf24")],
      casinos: [cg("wheel", "Random Wheel", "🔀", "아무거나 걸리는 랜덤 휠! 최대 x30"), cg("dice", "Chaos Dice", "🎲", "혼돈의 주사위 한 판!")] },
    { id: "odd_casino", region: "randomland", name: "Odd Casino", emoji: "🦄", color: "#a3e635", x: 50, y: 14, shops: ["general", "pet", "decor"], req: { random: true },
      slots: [sl("Odd Fellows", "HYHG GAMING", "ant", "🦄 🐙 🦩", "🧦 🥨", "👽", "🪙", "#4d7c0f", "#0c1402", "#bef264")],
      casinos: [cg("pick", "Odd One Out", "🧦", "짝 없는 양말 4개 중 하나!", { n: 4, closed: "🧦", prize: "💰", miss: "🧦" }), cg("coinflip", "Odd or Even", "🪙", "홀? 짝? 맞히면 x1.9")] },
    { id: "possibility", region: "randomland", name: "Possibility Town", emoji: "🔮", color: "#c084fc", x: 80, y: 26, shops: ["general", "point"], req: { random: true }, earn: ["guess", "trailer"],
      slots: [sl("Infinite Possibility", "CLOVER-TECH", "rabbit", "🔮 🌠 🗝️", "✨ 🌀", "♾️", "🌕", "#6b21a8", "#12021f", "#d8b4fe")],
      casinos: [cg("gacha", "Chance Capsule", "💊", "가능성 캡슐 뽑기! 레전드 x50"), cg("hilo", "Maybe Hi-Lo", "🔮", "될까? 안 될까? 하이로우")] },
    { id: "rtp_town", region: "randomland", name: "RTP Town", emoji: "📊", color: "#38bdf8", x: 22, y: 64, shops: ["general", "weapon", "pet"], req: { random: true }, discount: true,
      slots: [sl("Return to Player", "IPEX", "pearl", "📊 💹 🧮", "📉 📈", "💯", "🪙", "#0369a1", "#020617", "#7dd3fc")],
      casinos: [cg("plinko", "Percent Plinko", "📊", "확률 플링코! 양 끝 x25"), cg("scratch", "Stat Scratch", "🧮", "통계 스크래치! 100% 3개 x40", { syms: ["📉", "📈", "🧮", "💹", "💯"] })] },
    { id: "plaza", region: "randomland", name: "중앙광장", emoji: "⛲", color: "#e2e8f0", x: 52, y: 50, shops: ["general", "pet", "decor", "point"], earn: ["trailer", "sell", "labor"], beg: true,
      slots: [sl("Fountain Fortune", "CLOUD GAMING", "rabbit", "⛲ 🕊️ 🎠", "🪙 🎈", "🗿", "🌕", "#64748b", "#0f172a", "#e2e8f0")],
      casinos: [cg("pick", "Fountain Coins", "⛲", "분수 속 동전 3개 중 행운의 동전은?", { n: 3, closed: "⛲", prize: "🪙", miss: "💧" }), cg("lottery", "Plaza Lotto", "🎱", "광장 로또! 5개 다 맞히면 x300")] },
    { id: "crazy_casino", region: "randomland", name: "Crazy Casino", emoji: "🤪", color: "#f43f5e", x: 80, y: 66, shops: ["general", "weapon"], req: { random: true }, crazy: true, npc: true,
      slots: [sl("Crazy Time Bomb", "DAEBAK", "dragon", "🤪 💣 🌀", "⏰ 🧨", "🤡", "👁️", "#be123c", "#1f0510", "#fb7185", "'Creepster', cursive")],
      casinos: [cg("wheel", "Crazy Wheel", "🌀", "미친 듯이 도는 휠! 최대 x30"), cg("plinko", "Madness Plinko", "🤪", "광기의 플링코! 양 끝 x25")] },
    { id: "space_center", region: "randomland", name: "Space Center", emoji: "🛰️", color: "#818cf8", x: 50, y: 84, shops: ["general", "weapon", "point"], req: { random: true, gear: ["space_suit"], passGear: ["oxygen"] }, job: true,
      slots: [sl("Launch Countdown", "BLK", "pearl", "🛰️ 🚀 👩‍🚀", "🔧 📡", "🌍", "🛸", "#3730a3", "#020617", "#a5b4fc")],
      casinos: [cg("dice", "Countdown Dice", "🚀", "카운트다운 주사위! 6-6 발사 x30"), cg("scratch", "Mission Control Scratch", "📡", "관제 스크래치! 로켓 3개 x40", { syms: ["🔧", "📡", "🛰️", "👩‍🚀", "🚀"] })] },

    // =========================================================== 💰 리치랜드
    // every map but 거지쉼터 asks an entry fee (always asked) — refuse / can't pay → 거지쉼터
    { id: "riches", region: "richland", name: "Riches to Riches", emoji: "💸", color: "#facc15", x: 20, y: 26, shops: ["general", "weapon", "point"], req: { fee: 10000, ask: true }, job: true,
      slots: [sl("Riches to Riches", "Scrooge-Slots", "dragon", "💸 💰 🏦", "🪙 💵", "🤑", "👁️", "#a16207", "#1c1002", "#fde047", "'Rye', serif")],
      casinos: [cg("wheel", "Money Wheel", "💸", "돈다발 휠! 최대 x30"), cg("hilo", "Banker Hi-Lo", "🏦", "은행가의 하이로우")] },
    { id: "wealthy", region: "richland", name: "Wealthy Casino", emoji: "🎩", color: "#fbbf24", x: 50, y: 14, shops: ["general", "decor", "pet"], req: { fee: 5000, ask: true }, discount: true,
      slots: [sl("Top Hat Treasury", "CLOVER-TECH", "rabbit", "🎩 🍾 🛥️", "🥂 🚬", "💎", "🌕", "#854d0e", "#140c02", "#fcd34d")],
      casinos: [cg("pick", "Champagne Pick", "🍾", "샴페인 4병 중 황금 코르크는?", { n: 4, closed: "🍾", prize: "🥇", miss: "🫧" }), cg("dice", "Wealthy Dice", "🎲", "부자들의 주사위!")] },
    { id: "highroller", region: "richland", name: "High-Roller Town", emoji: "🎲", color: "#dc2626", x: 80, y: 26, shops: ["general", "weapon"], req: { fee: 8000, ask: true },
      slots: [sl("High Roller Heat", "YG GAMING", "pearl", "🎲 🃏 🥃", "🚬 🎱", "🔥", "💰", "#991b1b", "#140202", "#f87171")],
      casinos: [cg("coinflip", "Big Bet Flip", "🪙", "한 방 코인플립! x1.9"), cg("lottery", "Roller Lotto", "🎱", "하이롤러 로또! 5개 다 맞히면 x300")] },
    { id: "beggar_shelter", region: "richland", name: "거지쉼터", emoji: "🥣", color: "#a8a29e", x: 22, y: 64, shops: ["general", "pet"], earn: ["labor", "sell", "poop", "survival"], beg: true,
      slots: [sl("Empty Pockets", "Classic Gaming", "ant", "🥣 🧥 🪑", "🍞 🪙", "🍀", "🥫", "#57534e", "#0c0a09", "#d6d3d1")],
      casinos: [cg("scratch", "Lucky Can Scratch", "🥫", "깡통 스크래치! 네잎클로버 3개 x40", { syms: ["🍞", "🥫", "🧥", "🪙", "🍀"] }), cg("coinflip", "Last Coin Flip", "🪙", "마지막 동전을 던져라! x1.9")] },
    { id: "highlimit", region: "richland", name: "High-Limit Casino", emoji: "💳", color: "#6366f1", x: 52, y: 50, shops: ["general", "point", "weapon"], req: { feePts: 50, ask: true },
      slots: [sl("Black Card", "BLK", "ghost", "💳 🖤 💼", "🔑 🍸", "👑", "🔮", "#1e1b4b", "#000", "#a5b4fc")],
      casinos: [cg("hilo", "VIP Hi-Lo", "💳", "VIP 하이로우! 조커 x10"), cg("wheel", "Platinum Wheel", "💿", "플래티넘 휠! 최대 x30")] },
    { id: "goldbar", region: "richland", name: "Gold Bar Town", emoji: "🪙", color: "#f59e0b", x: 80, y: 66, shops: ["general", "decor"], req: { fee: 10000, ask: true }, earn: ["labor", "sell"],
      slots: [sl("Gold Bar Stack", "IPEX", "ant", "🪙 ⚱️ 🏺", "⛏️ 🧱", "🌟", "🪙", "#b45309", "#1c0a02", "#fcd34d")],
      casinos: [cg("plinko", "Gold Bar Plinko", "🧱", "금괴 플링코! 양 끝 x25"), cg("pick", "Vault Pick", "🔐", "금고 3개 중 금괴가 든 금고는?", { n: 3, closed: "🔐", prize: "🪙", miss: "🕸️" })] },
    { id: "diamond_casino", region: "richland", name: "Diamond Casino", emoji: "💎", color: "#67e8f9", x: 50, y: 84, shops: ["general", "point", "pet"], req: { feePts: 100, ask: true },
      slots: [sl("Diamond Dynasty", "CLOUD GAMING", "dragon", "💎 💍 👑", "💠 🔹", "✨", "👁️", "#0e7490", "#021014", "#a5f3fc")],
      casinos: [cg("gacha", "Gem Gacha", "💎", "보석 캡슐 뽑기! 레전드 x50"), cg("scratch", "Diamond Scratch", "💍", "다이아 스크래치! 다이아 3개 x40", { syms: ["🔹", "💠", "💍", "👑", "💎"] })] },

    // =========================================================== 🃏 No Slot 랜드 (casino games only — 4 each)
    { id: "noslot_casino", region: "noslot", name: "No Slot Casino", emoji: "🚫", color: "#22c55e", x: 24, y: 30, shops: ["general", "weapon", "point"], job: true,
      slots: [],
      casinos: [cg("wheel", "No-Reel Wheel", "🎡", "릴은 없다! 휠만 있다! 최대 x30"), cg("hilo", "Green Table Hi-Lo", "🃏", "그린 테이블 하이로우"), cg("dice", "Felt Dice", "🎲", "펠트 위의 주사위!"), cg("lottery", "Ball Draw Lotto", "🎱", "추첨 로또! 5개 다 맞히면 x300")] },
    { id: "games_only", region: "noslot", name: "Casino Games Only Town", emoji: "🎯", color: "#16a34a", x: 74, y: 26, shops: ["general", "pet", "decor"], discount: true, earn: ["guess", "trailer"],
      slots: [],
      casinos: [cg("pick", "Card Shark Pick", "🦈", "카드 5장 중 에이스를 찾아라!", { n: 5, closed: "🂠", prize: "🂡", miss: "🃏" }), cg("coinflip", "Table Flip", "🪙", "테이블 위 동전 던지기! x1.9"), cg("plinko", "Chip Drop", "🔴", "칩 떨어뜨리기! 양 끝 x25"), cg("scratch", "Chip Scratch", "🟢", "칩 스크래치! 블랙칩 3개 x40", { syms: ["⚪", "🔴", "🔵", "🟢", "⚫"] })] },
    { id: "weird_casino", region: "noslot", name: "Weird Casino", emoji: "👁️", color: "#a855f7", x: 30, y: 72, shops: ["general", "decor"], npc: true,
      slots: [],
      casinos: [cg("gacha", "Weird Capsule", "🥚", "이상한 캡슐! 뭐가 나올지 모름"), cg("pick", "Which Eye?", "👁️", "눈알 4개 중 진짜 보석은?", { n: 4, closed: "👁️", prize: "💎", miss: "🫠" }), cg("wheel", "Wobbly Wheel", "🌀", "흐물흐물 휠! 최대 x30"), cg("hilo", "Upside-Down Hi-Lo", "🙃", "거꾸로 하이로우?!")] },
    { id: "picky", region: "noslot", name: "Picky Town", emoji: "🧐", color: "#84cc16", x: 72, y: 70, shops: ["general", "weapon", "pet"], req: { random: true },
      slots: [],
      casinos: [cg("pick", "Picky Pick", "🧐", "까다롭게 하나만 골라라! (3개 중)", { n: 3, closed: "🎁", prize: "💰", miss: "🥦" }), cg("dice", "Picky Dice", "🎲", "까다로운 주사위!"), cg("coinflip", "Fussy Flip", "🪙", "깐깐한 동전 던지기! x1.9"), cg("lottery", "Choosy Lotto", "🎱", "골라 골라 로또! x300")] },

    // =========================================================== 🎰 No Casino Game 랜드 (slots only — 2 each)
    { id: "noc_casino", region: "nocasino", name: "No Casino Game Casino", emoji: "🎰", color: "#ef4444", x: 24, y: 30, shops: ["general", "weapon", "point"], job: true,
      slots: [sl("Reels Forever", "Classic Gaming", "pearl", "🎰 🍒 🔔", "🍋 🍇", "7️⃣", "💰", "#b91c1c", "#1e0505", "#fca5a5"),
              sl("Triple Bar Blast", "Scrooge-Slots", "dragon", "💰 🔔 💎", "🍒 🍋", "⭐", "👁️", "#7f1d1d", "#0a0101", "#facc15", "'Rye', serif")],
      casinos: [] },
    { id: "slots_only", region: "nocasino", name: "Slots Only Town", emoji: "🍒", color: "#f97316", x: 74, y: 26, shops: ["general", "pet", "decor"], discount: true, earn: ["trailer", "labor"],
      slots: [sl("Cherry Town", "HYHG GAMING", "rabbit", "🍒 🍓 🍉", "🍋 🍊", "🍬", "🌕", "#c2410c", "#200a02", "#fdba74"),
              sl("Neon Fruit Night", "DAEBAK", "ant", "🍍 🥝 🍇", "🍌 🍑", "🌃", "🍒", "#9d174d", "#0f0310", "#f9a8d4")] ,
      casinos: [] },
    { id: "redblue", region: "nocasino", name: "Red & Blue Casino", emoji: "🟥", color: "#3b82f6", x: 30, y: 72, shops: ["general", "weapon"], npc: true,
      slots: [sl("Red Fire", "YG GAMING", "dragon", "🔴 🔥 🐉", "🌶️ 🍎", "❤️‍🔥", "👁️", "#b91c1c", "#1a0202", "#f87171"),
              sl("Blue Ice", "CLOUD GAMING", "ghost", "🔵 🧊 🐳", "💧 🫐", "💙", "🔮", "#1d4ed8", "#020617", "#93c5fd")],
      casinos: [] },
    { id: "ocean_town", region: "nocasino", name: "Ocean Town", emoji: "🌊", color: "#06b6d4", x: 72, y: 70, shops: ["general", "pet", "point"], req: { gear: ["oxygen"] },
      slots: [sl("Ocean Breeze", "IPEX", "pearl", "🐬 🐳 🐠", "🐚 🦀", "🌊", "🪙", "#0e7490", "#021014", "#67e8f9"),
              sl("Coral Kingdom", "Rabbit-Gaming", "rabbit", "🪸 🧜 🐢", "🦐 🐟", "🔱", "🌕", "#0f766e", "#011513", "#5eead4")],
      casinos: [] },

    // =========================================================== 👹 NPC 랜드 (NPCs show up 100%)
    { id: "colosseum", region: "npcland", name: "Colosseum Casino", emoji: "🏛️", color: "#d97706", x: 18, y: 24, shops: ["general", "weapon", "point"], npc: "always", job: true,
      slots: [sl("Gladiator Gold", "Scrooge-Slots", "dragon", "🏛️ ⚔️ 🦁", "🛡️ 🏺", "🗡️", "👁️", "#92400e", "#140802", "#fbbf24", "'Rye', serif")],
      casinos: [cg("dice", "Arena Dice", "⚔️", "검투사의 주사위!"), cg("pick", "Lion's Gate", "🦁", "문 3개 중 사자가 없는 문은?", { n: 3, closed: "🚪", prize: "💰", miss: "🦁" })] },
    { id: "npc_town", region: "npcland", name: "NPC Town", emoji: "🧑‍🤝‍🧑", color: "#a78bfa", x: 44, y: 16, shops: ["general", "pet", "decor"], npc: "always", earn: ["labor", "trailer"],
      slots: [sl("Townsfolk Fortune", "Rabbit-Gaming", "rabbit", "👵 🧙 🥷", "🤖 🐹", "👼", "🌕", "#5b21b6", "#0e0420", "#c4b5fd")],
      casinos: [cg("gacha", "NPC Gacha", "🎎", "NPC 피규어 뽑기! 레전드 x50"), cg("hilo", "Townhall Hi-Lo", "🏘️", "마을회관 하이로우")] },
    { id: "sky_tower", region: "npcland", name: "Sky Tower", emoji: "🗼", color: "#38bdf8", x: 72, y: 20, shops: ["general", "weapon"], npc: "always", req: { gear: ["wings"] },
      slots: [sl("Tower Top", "CLOUD GAMING", "pearl", "🗼 🦅 🌤️", "☁️ 🪁", "🪽", "💰", "#0369a1", "#020617", "#bae6fd")],
      casinos: [cg("plinko", "Tower Drop", "🗼", "타워 꼭대기에서 떨어뜨려라! 양 끝 x25"), cg("coinflip", "Wind Flip", "🌬️", "바람 동전 던지기! x1.9")] },
    { id: "death_casino", region: "npcland", name: "Death Casino", emoji: "💀", color: "#0f172a", x: 88, y: 48, shops: ["general", "weapon", "point"], npc: "always", npcOnly: "reaper",
      slots: [sl("Last Breath", "BLK", "ghost", "💀 ⚰️ 🪦", "🕯️ 🦴", "☠️", "🔮", "#1e293b", "#000", "#94a3b8", "'Creepster', cursive")],
      casinos: [cg("wheel", "Wheel of Fate", "☠️", "운명의 휠… 최대 x30"), cg("scratch", "Grave Scratch", "🪦", "무덤 스크래치! 해골 3개 x40", { syms: ["🦴", "🕯️", "⚰️", "🪦", "💀"] })] },
    { id: "evil_town", region: "npcland", name: "Evil Town", emoji: "😈", color: "#dc2626", x: 22, y: 62, shops: ["general", "weapon"], npc: "always", evil: 10,
      slots: [sl("Evil Empire", "DAEBAK", "dragon", "😈 🔱 🔥", "🩸 🕷️", "👿", "👁️", "#7f1d1d", "#0a0101", "#ef4444", "'Creepster', cursive")],
      casinos: [cg("dice", "Devil's Dice", "😈", "악마의 주사위! 6-6 이면 x30"), cg("pick", "Cursed Chests", "🧰", "저주받은 상자 4개 중 하나!", { n: 4, closed: "🧰", prize: "💰", miss: "👿" })] },
    { id: "nightmare", region: "npcland", name: "Nightmare Casino", emoji: "😱", color: "#4c1d95", x: 50, y: 50, shops: ["general", "decor", "point"], npc: "always",
      slots: [sl("Bad Dream", "BLK", "ghost", "😱 🕷️ 🌑", "🦇 🕸️", "👹", "🔮", "#3b0764", "#05000a", "#c084fc", "'Creepster', cursive")],
      casinos: [cg("hilo", "Sleepless Hi-Lo", "🌑", "잠 못 드는 하이로우"), cg("gacha", "Nightmare Capsule", "😱", "악몽 캡슐 뽑기! 레전드 x50")] },
    { id: "donation", region: "npcland", name: "Donation Casino", emoji: "🎁", color: "#f472b6", x: 74, y: 74, shops: ["general", "pet", "decor"], npc: "always", donation: true, earn: ["labor", "survival"],
      slots: [sl("Giving Hearts", "CLOVER-TECH", "rabbit", "🎁 💝 🤝", "🧸 🍪", "😇", "🌕", "#be185d", "#1f0410", "#f9a8d4")],
      casinos: [cg("pick", "Charity Box", "📦", "기부함 4개 중 행운의 상자는?", { n: 4, closed: "📦", prize: "💝", miss: "🧸" }), cg("lottery", "Charity Lotto", "🎟️", "자선 로또! 5개 다 맞히면 x300")] },
    { id: "npc_casino", region: "npcland", name: "NPC Casino", emoji: "🤖", color: "#64748b", x: 40, y: 84, shops: ["general", "weapon", "pet"], npc: "always", discount: true,
      slots: [sl("NPC Showdown", "IPEX", "ant", "🤖 🐊 🧳", "🐹 👼", "💀", "🎫", "#334155", "#020617", "#cbd5e1")],
      casinos: [cg("wheel", "NPC Roulette Wheel", "🎡", "누가 나올까 NPC 휠! 최대 x30"), cg("coinflip", "Robot Flip", "🤖", "로봇 동전 던지기! x1.9")] },

    // =========================================================== 🧩 콤보랜드 (needs wings / space suit / oxygen — any one)
    { id: "sky_bridge", region: "combo", name: "Sky Bridge", emoji: "🌉", color: "#7dd3fc", x: 18, y: 24, shops: ["general", "weapon"], req: { gear: ["wings"] },
      slots: [sl("Bridge in the Clouds", "CLOUD GAMING", "pearl", "🌉 🦢 🌤️", "☁️ 🪶", "🪽", "💰", "#0284c7", "#082f49", "#bae6fd")],
      casinos: [cg("coinflip", "Bridge Toss", "🌉", "다리 위 동전 던지기! x1.9"), cg("wheel", "Cloud Bridge Wheel", "🌤️", "구름다리 휠! 최대 x30")] },
    { id: "rocketship", region: "combo", name: "Rocketship", emoji: "🚀", color: "#a78bfa", x: 44, y: 16, shops: ["general", "point"], req: { gear: ["space_suit"] }, job: true,
      slots: [sl("Rocket Fuel", "BLK", "dragon", "🚀 👨‍🚀 🛸", "🌙 ⛽", "🔥", "👁️", "#4338ca", "#020617", "#c7d2fe")],
      casinos: [cg("plinko", "Booster Drop", "🚀", "부스터 플링코! 양 끝 x25"), cg("dice", "Orbit Dice", "🪐", "궤도 주사위!")] },
    { id: "island", region: "combo", name: "Island", emoji: "🏝️", color: "#fbbf24", x: 72, y: 20, shops: ["general", "pet", "decor"], earn: ["survival", "labor", "trailer"], beg: true,
      slots: [sl("Island Paradise", "HYHG GAMING", "ant", "🏝️ 🥥 🦜", "🐚 🍹", "🌴", "🥥", "#0d9488", "#011513", "#fde68a")],
      casinos: [cg("pick", "Coconut Pick", "🥥", "코코넛 4개 중 보물은?", { n: 4, closed: "🥥", prize: "💎", miss: "🦀" }), cg("scratch", "Sandy Scratch", "🏝️", "모래 스크래치! 보물상자 3개 x40", { syms: ["🐚", "🦀", "🍹", "🦜", "💰"] })] },
    { id: "deep_ocean", region: "combo", name: "Deep Ocean", emoji: "🐋", color: "#0369a1", x: 88, y: 48, shops: ["general", "weapon", "point"], req: { gear: ["oxygen"] }, npc: true,
      slots: [sl("Leviathan", "IPEX", "dragon", "🐋 🦑 🦈", "🐡 🫧", "🔱", "👁️", "#075985", "#00060f", "#7dd3fc")],
      casinos: [cg("gacha", "Pearl Capsule", "🦪", "진주 캡슐 뽑기! 레전드 x50"), cg("hilo", "Pressure Hi-Lo", "🫧", "수압 하이로우")] },
    { id: "star_sky", region: "combo", name: "Star Sky", emoji: "🌠", color: "#fde047", x: 22, y: 62, shops: ["general", "decor", "point"], req: { gear: ["wings", "space_suit"] },
      slots: [sl("Shooting Stars", "CLOVER-TECH", "rabbit", "🌠 ⭐ 🪽", "✨ 🌙", "🌟", "🌕", "#1e1b4b", "#000", "#fde047")],
      casinos: [cg("scratch", "Wish Scratch", "🌠", "소원 스크래치! 별똥별 3개 x40", { syms: ["✨", "🌙", "⭐", "🪐", "🌠"] }), cg("wheel", "Constellation Wheel", "✨", "별자리 휠! 최대 x30")] },
    { id: "space_lake", region: "combo", name: "Space Lake", emoji: "🪐", color: "#22d3ee", x: 50, y: 50, shops: ["general", "pet", "weapon"], req: { gear: ["space_suit", "oxygen"] },
      slots: [sl("Galactic Lake", "YG GAMING", "pearl", "🪐 🐙 🛸", "🫧 🌑", "🌌", "💰", "#155e75", "#020617", "#67e8f9")],
      casinos: [cg("pick", "Alien Fishing", "🎣", "외계 호수 낚시! 낚싯대 3개 중 하나", { n: 3, closed: "🎣", prize: "👽", miss: "🫧" }), cg("lottery", "Galaxy Lotto", "🌌", "은하 로또! 5개 다 맞히면 x300")] },
    { id: "sky_pond", region: "combo", name: "Sky Pond", emoji: "🦆", color: "#5eead4", x: 74, y: 74, shops: ["general", "decor"], req: { gear: ["wings", "oxygen"] },
      slots: [sl("Floating Pond", "Rabbit-Gaming", "ant", "🦆 🪷 🐟", "💧 ☁️", "🌈", "🪙", "#0f766e", "#022c22", "#99f6e4")],
      casinos: [cg("coinflip", "Pond Skip", "🪨", "물수제비 동전! x1.9"), cg("plinko", "Raindrop Plinko", "💧", "빗방울 플링코! 양 끝 x25")] },
    { id: "combo_town", region: "combo", name: "Combo Town", emoji: "🧩", color: "#14b8a6", x: 40, y: 84, shops: ["general", "weapon", "point", "pet"], req: { gear: ["wings", "space_suit", "oxygen"] }, job: true, discount: true,
      slots: [sl("Triple Combo", "Scrooge-Slots", "dragon", "🧩 🪽 🤿", "🧑‍🚀 🔗", "💥", "👁️", "#115e59", "#011513", "#5eead4")],
      casinos: [cg("dice", "Combo Dice", "🧩", "콤보 주사위! 더블이면 대박"), cg("gacha", "Combo Capsule", "🔗", "콤보 캡슐 뽑기! 레전드 x50")] },

    // =========================================================== 🚧 제한구역 (one kind of player only — everyone else needs the map pass)
    // req.who: baby | female | male | senior | lgbt | vip | other  (see whoOk() in game/season.js)
    // 🚹 No Girls Casino = men only · 🚺 No Boys Casino = women only. The live admin map settings put 👔 Gentlemen's Club (rs_no_boys)
    // in No Girls and 💄 Ladies Night (rs_no_girls) in No Boys — the slot ids keep their old names.
    { id: "baby_town", region: "restricted", name: "Baby Town", emoji: "🍼", color: "#f9a8d4", x: 18, y: 24, shops: ["general", "pet"], req: { who: "baby" },
      slots: [sl("Baby Bottle Bonanza", "Rabbit-Gaming", "rabbit", "🍼 🧸 🐣", "🧷 🎈", "👶", "🌕", "#f9a8d4", "#500724", "#fbcfe8")],
      casinos: [cg("pick", "Rattle Pick", "🪇", "딸랑이 4개 중 사탕이 든 딸랑이는?", { n: 4, closed: "🪇", prize: "🍭", miss: "🧷" })] },
    { id: "no_girls", region: "restricted", name: "No Girls Casino", emoji: "🚹", color: "#60a5fa", x: 46, y: 14, shops: ["general", "decor"], req: { who: "male" },
      slots: [sl("Ladies Night", "DAEBAK", "pearl", "💄 👠 👛", "💅 🎀", "👑", "💰", "#be185d", "#1f0410", "#f9a8d4")],
      casinos: [cg("wheel", "Lipstick Wheel", "💄", "립스틱 휠! 최대 x30")] },
    { id: "no_boys", region: "restricted", name: "No Boys Casino", emoji: "🚺", color: "#f472b6", x: 76, y: 22, shops: ["general", "weapon"], req: { who: "female" },
      slots: [sl("Gentlemen's Club", "Scrooge-Slots", "dragon", "🎩 👔 ⌚", "🥃 🚬", "💼", "👁️", "#1e3a8a", "#030712", "#93c5fd", "'Rye', serif")],
      casinos: [cg("dice", "Cigar Dice", "🎲", "신사의 주사위! 6-6 이면 x30")] },
    { id: "senior_casino", region: "restricted", name: "Senior Casino", emoji: "👴", color: "#a8a29e", x: 22, y: 62, shops: ["general", "point"], req: { who: "senior" },
      slots: [sl("Golden Years", "Classic Gaming", "ant", "👴 👵 🫖", "🧶 👓", "🦯", "🥫", "#78716c", "#1c1917", "#e7e5e4")],
      casinos: [cg("lottery", "Bingo Hall", "🎱", "경로당 빙고 로또! 5개 다 맞히면 x300")] },
    { id: "lgbt_nation", region: "restricted", name: "LGBTQ Nation", emoji: "🏳️‍🌈", color: "#c084fc", x: 50, y: 50, shops: ["general", "decor", "pet"], req: { who: "lgbt" },
      slots: [sl("Pride Parade", "CLOVER-TECH", "rabbit", "🏳️‍🌈 🦄 💖", "🌈 ✨", "🎉", "🌕", "#7c3aed", "#1e0524", "#f0abfc")],
      casinos: [cg("scratch", "Rainbow Scratch", "🌈", "무지개 스크래치! 하트 3개 x40", { syms: ["✨", "🌈", "🦄", "🎉", "💖"] })] },
    { id: "vip_casino", region: "restricted", name: "VIP Casino (Top 10)", emoji: "🎖️", color: "#facc15", x: 78, y: 62, shops: ["general", "point", "weapon"], req: { who: "vip" },
      slots: [sl("Top Ten Treasury", "YG GAMING", "dragon", "🎖️ 🏆 🥇", "🎗️ 🏅", "👑", "👁️", "#a16207", "#140c02", "#fde047", "'Rye', serif")],
      casinos: [cg("hilo", "VIP Lounge Hi-Lo", "🎖️", "VIP 라운지 하이로우! 조커 x10")] },
    { id: "other_casino", region: "restricted", name: "Other Casino", emoji: "👽", color: "#22d3ee", x: 46, y: 84, shops: ["general", "pet"], req: { who: "other" },
      slots: [sl("Other Worlds", "IPEX", "ghost", "👽 🛸 🧿", "🌀 🫧", "❔", "🔮", "#0e7490", "#020617", "#67e8f9")],
      casinos: [cg("gacha", "Mystery Capsule", "❔", "정체불명 캡슐 뽑기! 레전드 x50")] },
    // 🔐 Bunker: anybody — but only with a 🪪 Access Card bought at the door (10,000G). No card → Dead Land / Difficult Land / NPC Land.
    // While playing here (first 6 minutes) a 🔑 Bunker Key may turn up (20%) → the hidden vault (screens/bunker.js)
    { id: "bunker", region: "restricted", name: "Bunker", emoji: "🔐", color: "#57534e", x: 82, y: 86, shops: ["general", "weapon"], req: { fee: 10000, ask: true }, accessCard: true, bunker: true,
      slots: [sl("Bunker Buster", "IPEX", "dragon", "🪖 💣 🔦", "📻 🥫", "🔑", "👁️", "#3f3f46", "#0a0a0a", "#a8a29e")],
      casinos: [cg("pick", "Safe Crack", "🔐", "금고 4개 중 금괴가 든 금고는?", { n: 4, closed: "🔐", prize: "🪙", miss: "💣" })] },

    // =========================================================== ☠️ Dead Land (NPCs 100% — Dead Land NPCs only — except Sugar Casino)
    // noPass: no map pass / random map ticket works here · endLock: the turn can only be ended with ≤ 5:00 left
    { id: "death_door", region: "deadland", name: "Death Door", emoji: "🚪", color: "#450a0a", x: 18, y: 26, shops: ["general", "weapon"], npc: "always", deadNpc: true, deathWheel: true,
      slots: [], casinos: [cg("wheel", "Door of Doom Wheel", "🚪", "죽음의 문 휠… 최대 x30"), cg("pick", "Which Door?", "🚪", "문 3개 중 살아남는 문은?", { n: 3, closed: "🚪", prize: "💰", miss: "💀" })] },
    { id: "hell", region: "deadland", name: "Hell", emoji: "🔥", color: "#dc2626", x: 50, y: 14, shops: ["general", "weapon"], npc: "always", deadNpc: true, noPass: true, endLock: true,
      slots: [], casinos: [cg("dice", "Hellfire Dice", "🔥", "지옥불 주사위! 6-6 이면 x30"), cg("plinko", "Lava Plinko", "🌋", "용암 플링코! 양 끝 x25")] },
    { id: "sugar_casino", region: "deadland", name: "Sugar Casino", emoji: "🍬", color: "#f472b6", x: 80, y: 26, shops: ["general"], npc: "never", noPass: true, endLock: true, sugar: true,
      slots: [], casinos: [cg("scratch", "Candy Crush Scratch", "🍬", "사탕 스크래치! 케이크 3개 x40", { syms: ["🍬", "🍭", "🍩", "🧁", "🎂"] }), cg("gacha", "Sugar Rush Gacha", "🍭", "설탕 캡슐 뽑기! 레전드 x50")] },
    { id: "dark_space", region: "deadland", name: "Dark Space", emoji: "🌑", color: "#1e1b4b", x: 22, y: 66, shops: ["general"], npc: "always", deadNpc: true, dark: true, req: { gear: ["space_suit"] },
      slots: [], casinos: [cg("hilo", "Black Hole Hi-Lo", "🕳️", "블랙홀 하이로우… 보이지 않는다"), cg("coinflip", "Dark Matter Flip", "🌑", "암흑 동전 던지기! x1.9")] },
    { id: "magma_town", region: "deadland", name: "Magma Town", emoji: "🌋", color: "#ea580c", x: 52, y: 52, shops: ["general", "weapon"], npc: "always", deadNpc: true, magma: true,
      slots: [], casinos: [cg("wheel", "Magma Wheel", "🌋", "마그마 휠! 최대 x30"), cg("scratch", "Lava Scratch", "🔥", "용암 스크래치! 화산 3개 x40", { syms: ["🪨", "💨", "🔥", "♨️", "🌋"] })] },
    { id: "terror_casino", region: "deadland", name: "Terror Casino", emoji: "💣", color: "#57534e", x: 80, y: 70, shops: ["general"], npc: "always", npcOnly: "terrorist", noPass: true, endLock: true,
      slots: [], casinos: [cg("pick", "Bomb Defuse", "💣", "전선 4개 중 하나를 끊어라!", { n: 4, closed: "🧨", prize: "💰", miss: "💥" }), cg("dice", "Hostage Dice", "🎲", "인질의 주사위…")] },
    // 🪆 Doll Factory: Evil Doll · Clown Doll only (always) · thunder, ghost dolls, blackouts, the jack-in-the-box (screens/specialMaps.js)
    { id: "doll_factory", v2: true, region: "deadland", name: "Doll Factory", emoji: "🪆", color: "#7e22ce", x: 50, y: 88, shops: ["general", "weapon"], npc: "always", npcList: ["evil_doll", "clown_doll"], dollFactory: true, minStay: 300,
      slots: [sl("Haunted Toybox", "IPEX", "ghost", "🪆 🧸 🎎", "🧵 🪡", "🤡", "📦", "#3b0764", "#0a0010", "#c084fc", "'Creepster', cursive")],
      casinos: [cg("pick", "Which Doll?", "🪆", "인형 4개 중 웃지 않는 인형은?", { n: 4, closed: "🪆", prize: "💰", miss: "🤡" }), cg("scratch", "Stitch Scratch", "🧵", "바느질 스크래치! 삐에로 3개 x40", { syms: ["🧵", "🪡", "🧸", "🎎", "🤡"] })] },
    // 🏕️ Campsite: 5 random off-season Campers · hide in one of 6 places · 🔪 Masked Killer · 🪰 Fly (screens/specialMaps.js)
    { id: "campsite", v2: true, region: "deadland", name: "Campsite", emoji: "🏕️", color: "#166534", x: 16, y: 88, shops: [], npc: "never", campsite: true, minStay: 300, noPass: true, food: [], lodge: [],
      slots: [], casinos: [] },

    // =========================================================== 🏜️ 사막
    { id: "desert_casino", region: "desert", name: "Desert Casino", emoji: "🏜️", color: "#f59e0b", x: 22, y: 30, shops: ["general", "weapon", "point"], job: true,
      slots: [], casinos: [cg("wheel", "Sandstorm Wheel", "🌪️", "모래폭풍 휠! 최대 x30"), cg("dice", "Camel Dice", "🐪", "낙타 주사위!")] },
    { id: "oasis", region: "desert", name: "Oasis", emoji: "🌴", color: "#22d3ee", x: 72, y: 26, shops: ["general", "pet", "decor"], req: { gear: ["oxygen"] },
      slots: [], casinos: [cg("pick", "Palm Pick", "🌴", "야자수 4그루 중 보물은?", { n: 4, closed: "🌴", prize: "💧", miss: "🦂" }), cg("plinko", "Water Drop Plinko", "💧", "물방울 플링코! 양 끝 x25")] },
    { id: "sand_castle", region: "desert", name: "Sand Castle", emoji: "🏰", color: "#fcd34d", x: 46, y: 70, shops: ["general", "point"],
      slots: [], casinos: [cg("scratch", "Pharaoh Scratch", "🔺", "파라오 스크래치! 피라미드 3개 x40", { syms: ["🦂", "🐪", "🏺", "👁️", "🔺"] }), cg("hilo", "Sphinx Hi-Lo", "🦁", "스핑크스 하이로우")] },
    // ☀️ Sunny Town: the weather is ALWAYS sun (game/life.js weatherAt → wxFixed)
    { id: "sunny_town", v2: true, region: "desert", name: "Sunny Town", emoji: "☀️", color: "#facc15", x: 82, y: 76, shops: ["general", "point", "decor"], wxFixed: "sun", job: true,
      slots: [], casinos: [cg("wheel", "Sunshine Wheel", "☀️", "햇살 휠! 최대 x30"), cg("coinflip", "Sun & Moon Flip", "🌞", "해와 달 동전 던지기! x1.9")] },

    // =========================================================== 🐾 EmoMonster Land (EmoMon Capture everywhere)
    { id: "emo_casino", region: "emoland", name: "EmoMonster Casino", emoji: "🐾", color: "#34d399", x: 20, y: 26, shops: ["general", "pet"], capture: true, needMon: true,
      slots: [], casinos: [cg("gacha", "EmoMon Capsule", "🐾", "이모몬 캡슐 뽑기! 레전드 x50"), cg("wheel", "Monster Ball Wheel", "🔴", "몬스터볼 휠! 최대 x30")] },
    { id: "battle_town", region: "emoland", name: "Battle Town", emoji: "⚔️", color: "#ef4444", x: 50, y: 14, shops: ["general", "weapon"], capture: true, battleGate: true,
      slots: [], casinos: [cg("dice", "Duel Dice", "⚔️", "결투 주사위! 6-6 이면 x30"), cg("coinflip", "Battle Flip", "🪙", "배틀 동전 던지기! x1.9")] },
    { id: "emo_forest", region: "emoland", name: "EmoMonster Forest", emoji: "🌲", color: "#16a34a", x: 80, y: 26, shops: ["general", "pet"], capture: true, req: { fee: 2000, ask: true, freeTypes: ["Bug", "Grass"] },
      slots: [], casinos: [cg("pick", "Bug Net Pick", "🪲", "풀숲 4곳 중 벌레가 숨은 곳은?", { n: 4, closed: "🌿", prize: "🪲", miss: "🍂" }), cg("scratch", "Forest Scratch", "🌳", "숲 스크래치! 나무 3개 x40", { syms: ["🍂", "🍄", "🐛", "🦋", "🌳"] })] },
    { id: "monster_casino", region: "emoland", name: "Monster Casino", emoji: "👾", color: "#a855f7", x: 26, y: 66, shops: ["general", "point"], capture: true,
      slots: [], casinos: [cg("hilo", "Monster Hi-Lo", "👾", "몬스터 하이로우!"), cg("plinko", "Monster Drop", "👾", "몬스터 플링코! 양 끝 x25")] },
    { id: "type_casino", region: "emoland", name: "Type Casino", emoji: "🔷", color: "#3b82f6", x: 72, y: 66, shops: ["general"], capture: true, typeGate: true,
      slots: [], casinos: [cg("wheel", "Type Wheel", "🔷", "속성 휠! 최대 x30"), cg("lottery", "Type Lotto", "🎱", "속성 로또! 5개 다 맞히면 x300")] },

    // =========================================================== 🧗 Difficult Land (NPCs on every map but Hurry Up Town)
    { id: "stuck_casino", region: "difficult", name: "Stuck Casino", emoji: "🪤", color: "#78716c", x: 18, y: 24, shops: ["general"], npc: "always", noPass: true,
      slots: [], casinos: [] },
    { id: "jail", region: "difficult", name: "Jail", emoji: "⛓️", color: "#475569", x: 44, y: 14, shops: ["general"], npc: "always", noPass: true, endLock: true,
      slots: [], casinos: [cg("dice", "Cell Block Dice", "⛓️", "감방 주사위…"), cg("coinflip", "Parole Flip", "🪙", "가석방 동전 던지기! x1.9")] },
    { id: "hurry_town", region: "difficult", name: "Hurry Up Town", emoji: "⏱️", color: "#f97316", x: 74, y: 18, shops: ["general"], npc: "never", hurry: true,
      slots: [], casinos: [cg("coinflip", "Quick Flip", "⚡", "빨리빨리 동전 던지기! x1.9"), cg("hilo", "Rush Hi-Lo", "⏱️", "1분 하이로우!")] },
    { id: "nothing_casino", region: "difficult", name: "Nothing Casino", emoji: "🫥", color: "#94a3b8", x: 86, y: 50, shops: [], npc: "always", bare: true,
      slots: [], casinos: [] },
    { id: "cursed_casino", region: "difficult", name: "Cursed Casino", emoji: "🥶", color: "#1e3a8a", x: 22, y: 64, shops: ["general"], npc: "always", noPass: true, endLock: true, cursed: true, fluChance: 0.3, rtpCut: 0.1,
      slots: [], casinos: [cg("pick", "Frozen Coffin", "⚰️", "얼어붙은 관 3개 중 하나…", { n: 3, closed: "⚰️", prize: "💰", miss: "🥶" }), cg("wheel", "Blizzard Wheel", "❄️", "저주받은 눈보라 휠")] },
    { id: "radioactive", region: "difficult", name: "Radioactive Town", emoji: "☢️", color: "#84cc16", x: 50, y: 82, shops: ["general"], npc: "always", noPass: true, endLock: true, cancerChance: 0.3,
      slots: [], casinos: [cg("scratch", "Fallout Scratch", "☢️", "방사능 스크래치! 해골 3개 x40", { syms: ["🧪", "🦠", "☣️", "☢️", "💀"] }), cg("plinko", "Isotope Plinko", "⚛️", "동위원소 플링코! 양 끝 x25")] },
    // 💻 Cyber Town: 👨‍💻 Hacker only (always) · every corner may GLITCH (up to 70%) — screens/specialMaps.js
    { id: "cyber_town", v2: true, region: "difficult", name: "Cyber Town", emoji: "💻", color: "#22d3ee", x: 78, y: 84, shops: ["general", "weapon"], npc: "always", npcOnly: "hacker", glitch: true, minStay: 300,
      community: true, job: true, highlight: true, help: true, hospital: true, food: [{ k: "burger_shop" }, { k: "supermarket" }],
      slots: [sl("Glitch Matrix", "BLK", "pearl", "💻 🧬 📡", "💾 🔌", "👾", "🛰️", "#083344", "#020617", "#22d3ee")],
      casinos: [cg("hilo", "Binary Hi-Lo", "💻", "0과 1의 하이로우! 맞히면 x1.9"), cg("plinko", "Packet Plinko", "📡", "데이터 패킷 플링코! 양 끝 x25")] },
    // 🛗 Elevator: at most 6 trapped players · everybody starts on 1F · floors are their own rooms (sub maps elev_*)
    { id: "elevator", v2: true, region: "difficult", name: "Elevator", emoji: "🛗", color: "#a8a29e", x: 50, y: 48, shops: [], npc: "never", elevator: true, food: [], lodge: [],
      slots: [], casinos: [] },

    // =========================================================== 🔄 Survival Land (패자부활전 only — see game/revival.js)
    // revival: only reachable during the revival round · noEnd: the turn can never be ended by hand (only time up / death)
    // deadNpc: Dead Land NPCs (no Terrorist) · survivalOnly passes: 45,000G, sold only in Survival Land shops
    //   disaster: earthquake / flood / gale (screens/survivalLand.js)
//   every Survival Land map: a 5-minute turn · other Survival Land passes only after 2:00 on the map (game/revival.js)
    //   arcade: the arcade platformer (screens/arcade.js) — its corners are found inside the game
    //   buttonTax: HP −5 for every button pressed in the play area · church: fog · devil statue · Priest NPC
    { id: "disaster_casino", region: "survival", name: "Disaster Casino", emoji: "🌪️", color: "#0369a1", x: 22, y: 28, shops: ["general", "weapon"], npc: "always", deadNpc: true, revival: true, noEnd: true, disaster: true, highlight: true,
      slots: [sl("Catastrophe Reels", "IPEX", "dragon", "🌋 🌊 🌪️", "⚡ 🧯", "🆘", "🚨", "#0c4a6e", "#020617", "#38bdf8")],
      casinos: [cg("wheel", "Disaster Wheel", "🌪️", "재난 휠! 최대 x30"), cg("dice", "Quake Dice", "🫨", "지진 주사위! 6-6 이면 x30")] },
    { id: "arcade", region: "survival", name: "Arcade", emoji: "🕹️", color: "#7c3aed", x: 74, y: 24, shops: ["general"], npc: "always", deadNpc: true, revival: true, noEnd: true, arcade: true, capture: true,
      slots: [sl("Pixel Jackpot", "IPEX", "rabbit", "👾 🕹️ 🍄", "⭐ 🪙", "🎮", "🏰", "#312e81", "#0b0420", "#a78bfa")],
      casinos: [cg("coinflip", "Pixel Flip", "🪙", "8비트 동전 던지기! x1.9"), cg("pick", "Treasure Block", "🧱", "블록 4개 중 코인이 든 블록은?", { n: 4, closed: "🧱", prize: "🪙", miss: "💥" })] },
    { id: "button_casino", region: "survival", name: "Button Casino", emoji: "🔘", color: "#dc2626", x: 26, y: 70, shops: ["general", "pet"], npc: "always", deadNpc: true, revival: true, noEnd: true, buttonTax: 5, spell: true, emoshop: true, capture: true,
      slots: [sl("Press Your Luck", "IPEX", "dragon", "🔴 🟡 🟢", "🔵 ⚪", "🔘", "🛑", "#7f1d1d", "#1c0505", "#f87171")],
      casinos: [cg("hilo", "Button Hi-Lo", "🔘", "누를 때마다 아프다! 하이로우"), cg("plinko", "Push Plinko", "🔴", "버튼 플링코! 양 끝 x25")] },
    { id: "foggy_church", region: "survival", name: "Foggy Church", emoji: "⛪", color: "#475569", x: 72, y: 70, shops: ["general", "weapon"], npc: "always", deadNpc: true, revival: true, noEnd: true, church: true, spell: true, highlight: true, emoshop: true, capture: true,
      slots: [sl("Sinner's Bell", "IPEX", "ghost", "🔔 🕯️ ⛪", "📿 🕊️", "✝️", "😈", "#1e293b", "#020617", "#cbd5e1")],
      casinos: [cg("wheel", "Confession Wheel", "🕯️", "고해성사 휠… 최대 x30"), cg("scratch", "Holy Scratch", "📿", "성수 스크래치! 종 3개 x40", { syms: ["🕯️", "📿", "🕊️", "⛪", "🔔"] })] },
    //   quiz: quiz popups (at least one every 2 min) — 3 hints (HP −10 each), a wrong answer spins the Penalty roulette
    { id: "quiz_casino", region: "survival", name: "Quiz Casino", emoji: "🧠", color: "#0284c7", x: 50, y: 47, shops: ["general"], npc: "always", deadNpc: true, revival: true, noEnd: true, quiz: true, capture: true, spell: true,
      slots: [sl("Brain Teaser Reels", "IPEX", "pearl", "🧠 📚 🎓", "❓ ✏️", "💡", "🏆", "#075985", "#020617", "#7dd3fc")],
      casinos: [cg("hilo", "Quiz Hi-Lo", "❓", "정답은 높을까 낮을까? 하이로우"), cg("lottery", "Answer Lotto", "🎱", "정답 로또! 5개 다 맞히면 x300")] },
    //   inferno: every corner opens only after the death roulette (20% death · 50% open · 30% HP −20 and spin again) · noPass: no map pass works here
    //   slots: Suicide Spin (3 X-marked profiles = death) · Kill Me Gently (knife meter → death) — screens/infernoSlots.js
    { id: "inferno_casino", region: "survival", name: "Inferno Casino", emoji: "🔥", color: "#b91c1c", x: 50, y: 88, shops: ["general", "weapon"], npc: "always", deadNpc: true, revival: true, noEnd: true, noPass: true, inferno: true,
      slots: [{ ...sl("Suicide Spin", "Death Slot", "dragon", "💀 ⚰️ 🩸", "🕯️ ⛓️", "☠️", "🪦", "#450a0a", "#0a0000", "#ef4444"), x: { mode: "suicide", sym: "DX", w: 1.7 } },
              { ...sl("Kill Me Gently", "Death Slot", "rabbit", "🗡️ 🌹 🩸", "🕯️ 🥀", "💀", "⚰️", "#1c1917", "#000000", "#f43f5e"), x: { mode: "knife", sym: "KN", w: 1.1 } }],
      casinos: [cg("plinko", "Inferno Plinko", "🔥", "지옥 플링코! ☠️ 해골 칸에 떨어지면 바로 사망 · 양 끝 x25", { death: 0.08 }),
                cg("pick", "Bomb Pick", "💣", "폭탄 4개 중 하나를 고르세요! ☠️ 바로 사망 폭탄 주의", { n: 4, closed: "💣", prize: "💰", miss: "💥", death: 0.1 })] },
    //   icy: 40% flu on arrival · every corner behind a solid ice wall — 🔨 hammer (30 hits, 10 s recharge) breaks it at random
    //        · only the 👸 Ice Queen comes (Icy Breath: the whole screen freezes for 30 s) — screens/survivalIce.js
    { id: "icy_castle", region: "survival", name: "Icy Castle", emoji: "🧊", color: "#38bdf8", x: 10, y: 48, shops: ["general", "weapon"], npc: "always", npcOnly: "ice_queen", revival: true, noEnd: true, icy: true, fluChance: 0.4, capture: true, highlight: true,
      slots: [sl("Frozen Throne", "IPEX", "pearl", "🧊 ❄️ 👑", "⛄ 🔷", "💎", "🏰", "#0c4a6e", "#020617", "#7dd3fc")],
      casinos: [cg("wheel", "Blizzard Crown Wheel", "❄️", "얼음 여왕의 휠! 최대 x30"), cg("hilo", "Frostbite Hi-Lo", "🧊", "꽁꽁 언 하이로우")] },
    //   decal: the play screen is split like a decalcomania — two identical halves, every object real on one side and
    //          fake (slightly off) on the other · a fake one pressed = HP −10 · only the 🎭 Fake Profile comes (Profile Copy)
    { id: "decal_casino", region: "survival", name: "Decalcomania Casino", emoji: "🦋", color: "#c026d3", x: 90, y: 48, shops: ["general", "pet"], npc: "always", npcOnly: "fake_profile", revival: true, noEnd: true, decal: true, capture: true, spell: true,
      slots: [sl("Mirror Mirror", "IPEX", "dragon", "🦋 🪞 🎭", "🃏 🔮", "🪞", "🎭", "#4a044e", "#0a0010", "#f0abfc")],
      casinos: [cg("coinflip", "Twin Flip", "🪞", "거울 동전 던지기! x1.9"), cg("pick", "Which Is Real?", "🎭", "가면 3개 중 진짜는?", { n: 3, closed: "🎭", prize: "💰", miss: "🃏" })] },
    //   mosquito: little mosquitoes buzz all over the play screen · 🦟 Tiny Mosquito bites often (HP −1, 5% cancer) ·
    //             a giant mosquito egg grows under the pet → at 100 it hatches the 🦟 Monster Mosquito (battle — lose = death)
    { id: "mosquito_forest", region: "survival", name: "모기 숲", emoji: "🦟", color: "#4d7c0f", x: 50, y: 10, shops: ["general", "weapon"], npc: "always", npcList: ["tiny_mosquito"], revival: true, noEnd: true, mosquito: true, capture: true,
      slots: [sl("Bloodsucker Bayou", "IPEX", "ghost", "🦟 🩸 🌿", "🍃 🐸", "🌳", "🥚", "#14532d", "#020a04", "#84cc16")],
      casinos: [cg("dice", "Swamp Dice", "🦟", "늪지 주사위! 6-6 이면 x30"), cg("pick", "Egg Hunt", "🥚", "알 4개 중 하나… 모기알 주의!", { n: 4, closed: "🥚", prize: "💰", miss: "🦟" })] },

    // =========================================================== ✈️ Airport (game/travel.js — open until the plane leaves, once per season)
    //   gates are indoors: weather shows but never hurts (wxNoHarm) · every gate: 🎫 ticket counter · 📋 accident reports (+ gate 1/2: 🛎️ airport service · gate 3: 🛋️ lounge)
    { id: "gate1", region: "airport", name: "Airport Gate 1", emoji: "🛫", color: "#0ea5e9", x: 22, y: 44, shops: ["general"], gate: 1, noPass: true, wxNoHarm: true, npcList: ["beggar", "granny", "peddler"], food: [{ k: "marshall" }, { k: "carrot_rest" }], lodge: [],
      slots: [sl("Jet Set Jackpot", "CLOUD GAMING", "pearl", "✈️ 🧳 🛂", "🎫 🗺️", "🌍", "🛫", "#0c4a6e", "#020617", "#38bdf8")],
      casinos: [cg("coinflip", "Boarding Flip", "🎫", "탑승권 동전 던지기! x1.9")] },
    { id: "gate2", region: "airport", name: "Airport Gate 2", emoji: "🛬", color: "#38bdf8", x: 50, y: 28, shops: ["general"], gate: 2, noPass: true, wxNoHarm: true, npcList: ["beggar", "granny", "peddler"], food: [{ k: "mini_deli" }], lodge: [],
      slots: [sl("Duty Free Fortune", "HYHG GAMING", "rabbit", "🛍️ 💼 🕶️", "🎫 🧳", "💎", "🛬", "#075985", "#020617", "#7dd3fc")],
      casinos: [cg("dice", "Baggage Dice", "🧳", "수하물 주사위! 6-6 이면 x30")] },
    { id: "gate3", region: "airport", name: "Airport Gate 3", emoji: "🛩️", color: "#0284c7", x: 78, y: 44, shops: ["general"], gate: 3, noPass: true, wxNoHarm: true, npcList: ["beggar", "granny", "peddler"], food: [], lodge: [],
      slots: [sl("Runway Riches", "IPEX", "dragon", "🛩️ 🗼 🧭", "🎫 ☁️", "🌐", "👁️", "#0c4a6e", "#030712", "#0ea5e9")],
      casinos: [cg("pick", "Lost & Found", "🧳", "가방 4개 중 내 가방은?", { n: 4, closed: "🧳", prize: "💰", miss: "🧦" })] },

    // =========================================================== 🔒 sub rooms (region "sub" — never on a map / roulette; entered only by game/travel.js)
    //   sub: the map they belong to · indoor: no weather · wxNoHarm: weather shown but never hurts (the plane)
    { id: "plane", region: "sub", sub: "airport", minStay: 120, name: "비행기", emoji: "✈️", color: "#0ea5e9", x: 50, y: 50, shops: [], plane: true, vipGames: 3, capture: true, npc: true, npcList: ["peddler"], noPass: true, wxNoHarm: true, food: [], lodge: [],
      slots: [sl("Sky High Jet", "AIRWAY GAMING", "pearl", "✈️ 🌤️ 🧳", "🥤 🎧", "👨‍✈️", "🛫", "#0369a1", "#020617", "#7dd3fc")],
      casinos: [cg("wheel", "Turbulence Wheel", "🌀", "난기류 휠! 최대 x30")] },
    // 🛗 the elevator floors (floor 11 = 옥상)
    { id: "elev_1", region: "sub", sub: "elevator", minStay: 120, floor: 1, name: "엘리베이터 1층", emoji: "1️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "never", indoor: true, community: true, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_2", region: "sub", sub: "elevator", minStay: 120, floor: 2, name: "엘리베이터 2층", emoji: "2️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "always", npcList: ["beggar", "granny"], indoor: true, beg: true, randGames: 2, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_3", region: "sub", sub: "elevator", minStay: 120, floor: 3, name: "엘리베이터 3층", emoji: "3️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "never", indoor: true, elevShop: true, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_4", region: "sub", sub: "elevator", minStay: 120, floor: 4, name: "엘리베이터 4층", emoji: "4️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "always", npcList: ["samurai"], indoor: true, elevWeapons: true, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_5", region: "sub", sub: "elevator", minStay: 120, floor: 5, name: "엘리베이터 5층", emoji: "5️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "never", indoor: true, food: [{ k: "mini_deli" }, { k: "ddeogwi_rest" }], lodge: [], slots: [], casinos: [] },
    { id: "elev_6", region: "sub", sub: "elevator", minStay: 120, floor: 6, name: "엘리베이터 6층", emoji: "6️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "always", npcList: ["wizard"], indoor: true, elevPassShop: true, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_7", region: "sub", sub: "elevator", minStay: 120, floor: 7, name: "엘리베이터 7층 (출구)", emoji: "7️⃣", color: "#22c55e", x: 50, y: 50, shops: [], npc: "never", indoor: true, elevExit: true, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_8", region: "sub", sub: "elevator", minStay: 120, floor: 8, name: "엘리베이터 8층", emoji: "8️⃣", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "never", indoor: true, capture: true, elevFinds: 3, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_9", region: "sub", sub: "elevator", minStay: 120, floor: 9, name: "엘리베이터 9층 (침수)", emoji: "9️⃣", color: "#0ea5e9", x: 50, y: 50, shops: [], npc: "always", npcList: ["croc"], indoor: true, flooded: true, food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_10", region: "sub", sub: "elevator", minStay: 120, floor: 10, name: "엘리베이터 10층", emoji: "🔟", color: "#a8a29e", x: 50, y: 50, shops: [], npc: "never", indoor: true, bank: true, earn: ["blood", "labor", "poop", "sell", "trailer", "survival", "guess"], food: [], lodge: [], slots: [], casinos: [] },
    { id: "elev_roof", region: "sub", sub: "elevator", minStay: 120, floor: 11, name: "엘리베이터 옥상", emoji: "🏙️", color: "#64748b", x: 50, y: 50, shops: [], npc: "always", npcList: ["samurai", "beggar", "granny"], randGames: 2, food: [], lodge: [], slots: [], casinos: [] },
    // 🏕️ the Campsite hiding places (game/travel.js CAMP_SPOTS: the Masked Killer's chance to find whoever hides there)
    { id: "camp_trash", region: "sub", sub: "campsite", minStay: 300, spot: "trash", name: "쓰레기통", emoji: "🗑️", color: "#4d7c0f", x: 50, y: 50, shops: [], npc: "always", npcList: ["fly"], indoor: true, noPass: true, beg: true, randGames: 2, food: [{ k: "ddong_mart" }], lodge: [], slots: [], casinos: [] },
    { id: "camp_house", region: "sub", sub: "campsite", minStay: 300, spot: "house", name: "빈집", emoji: "🏚️", color: "#57534e", x: 50, y: 50, shops: [], npc: "always", npcList: ["granny"], indoor: true, noPass: true, highlight: true, community: true, randGames: 2, food: [], lodge: [], slots: [], casinos: [] },
    { id: "camp_forest", region: "sub", sub: "campsite", minStay: 300, spot: "forest", name: "숲속", emoji: "🌲", color: "#166534", x: 50, y: 50, shops: [], npc: "always", npcList: ["tiny_mosquito"], noPass: true, capture: true, hospital: true, randGames: 2, food: [], lodge: [], slots: [], casinos: [] },
    { id: "camp_lake", region: "sub", sub: "campsite", minStay: 300, spot: "lake", name: "호숫가", emoji: "🏞️", color: "#0369a1", x: 50, y: 50, shops: [], npc: "always", npcList: ["croc"], noPass: true, capture: true, needOxygen: true, randGames: 2, food: [{ k: "ddeogwi_rest" }], lodge: [], slots: [], casinos: [] },
    { id: "camp_basement", region: "sub", sub: "campsite", minStay: 300, spot: "basement", name: "지하실", emoji: "🕳️", color: "#1c1917", x: 50, y: 50, shops: [], npc: "always", npcList: ["reaper"], indoor: true, noPass: true, capture: true, lab: true, emoshop: true, randGames: 2, food: [], lodge: [], slots: [], casinos: [] },
    { id: "camp_tent", region: "sub", sub: "campsite", minStay: 300, spot: "tent", name: "텐트", emoji: "⛺", color: "#ca8a04", x: 50, y: 50, shops: ["general"], npc: "never", indoor: true, noPass: true, randGames: 2, food: [], lodge: [], slots: [], casinos: [] }
];
// the room terrorists drag a kidnapped player into (not on any map — see game/extra.js)
export const KIDNAP_ROOM = { id: "terror_room", region: "kidnap", name: "테러리스트 납치 공간", emoji: "⛓️", color: "#4b5563", x: 50, y: 50, shops: [], npc: "always", npcOnly: "terror_boss", kidnap: true, slots: [], casino: [] };

// the 6 rule regions added last — their slots / casino games get their own odds
export const RULE_REGIONS = ["randomland", "richland", "noslot", "nocasino", "npcland", "combo"];
// stable 0..1 number per id (odds that never change between page loads)
export function seed01(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }

// compact builders for the region maps above
function sl(name, brand, tpl, hi, lo, wild, sp, bg0, bg1, acc, font) {
    return { name, brand, tpl, hi: hi.split(" "), lo: lo.split(" "), wild, sp, bg: [bg0, bg1], acc, ...(font ? { font } : {}) };
}
function cg(kind, name, icon, desc, extra = {}) { return { kind, name, icon, desc, ...extra }; }
// every region map's slot / casino-game list (old maps: one of each; new ones: slots[] / casinos[])
export const mapSlots = m => m.slots || (m.slot ? [m.slot] : []);
export const mapCasinos = m => m.casinos || (m.casino ? [m.casino] : []);
export const slotIdOf = (m, i) => "rs_" + m.id + (i ? "_" + (i + 1) : "");
export const casinoIdOf = (m, i) => "rc_" + m.id + (i ? "_" + (i + 1) : "");

// extra corners / region for the original Casino Land 1 maps
export const CL1_PATCH = {
    lucky:    { discount: true },
    seaside:  { job: true },
    twins:    { discount: true },
    gamblers: { earn: ["blood", "labor", "trailer"], job: true },
    dungdung: { earn: ["poop", "sell", "survival"], npc: true },
    noluck:   { npc: true },
    oink:     { earn: ["labor", "sell", "trailer"], job: true },
    foggy:    { earn: ["blood", "survival", "poop"], npc: true },
    dungtown: { earn: ["poop", "trailer", "sell"] }
};

// region-entry items + map passes (map pass = go straight to that map)
export const REGION_ITEMS = [
    { id: "wings",      name: "날개",   emoji: "🪽", price: 5000, region: "sky",     desc: "하늘나라를 선택하려면 필요합니다. 입장할 때 한 번 쓰고 사라집니다." },
    { id: "space_suit", name: "우주복", emoji: "🧑‍🚀", price: 5000, region: "space",   desc: "우주를 선택하려면 필요합니다. 입장할 때 한 번 쓰고 사라집니다." },
    { id: "oxygen",     name: "산소통", emoji: "🤿", price: 3000, region: "deepsea", desc: "심해를 선택하려면 필요합니다. 입장할 때 한 번 쓰고 사라집니다." }
];
