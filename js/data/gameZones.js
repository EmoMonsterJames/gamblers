// =====================================================================
// 🎮 GAME corner — 6 zones × (6 bosses + 1 final boss). Data only: the engine is screens/gameCorner.js.
//   A boss stage = ~1:30 side-scroller (one 🛍️ Game Shop door halfway) → 🏰 boss room (2:30 limit).
//   ⚡ 번개 에너지 100 (player + every boss) · 🔫 기본 무기 20발 · every hit −5 (boss: −5 a shot, −10 upgraded).
//
// Monsters (no energy — one shot or a stomp kills them): { e, b, ... } where b is a behaviour:
//   walk · run · hop · fly · dive · chase · charge · throw · shoot · fall · roll · ambush · mine · web ·
//   swim · fastswim · float · gift · moon · push · stretch · drop (drops things while flying) · statue
// Boss weapons: { a, name, ... } — `a` is an engine action (see screens/gameCorner.js ACTIONS)
// =====================================================================

// ---------------------------------------------------------------- monsters
export const GC_MON = {
    // 🏗️ construction
    helmet: { e: "⛑️", b: "walk", sp: 55 }, worker: { e: "👷", b: "throw", proj: "🔨" }, rat: { e: "🐀", b: "run", sp: 150 },
    boulder: { e: "🪨", b: "roll", sp: 260 }, scaffold: { e: "👷", b: "throw", proj: "🔨", high: true },
    // ☁️ sky
    drone: { e: "🛸", b: "shoot", fly: true, proj: "laser" }, para: { e: "🪂", b: "float", sp: 40 }, propbird: { e: "🐦", b: "chase", sp: 120 },
    balloonmis: { e: "🎈", b: "fall", proj: "🚀" }, parabear: { e: "🧸", b: "throw", fly: true, proj: "🪨", para: true },
    // 🥕 space
    jumpbunny: { e: "🐇", b: "hop" }, bombcarrot: { e: "🥕", b: "mine" }, mole: { e: "🐹", b: "ambush" }, slimer: { e: "👾", b: "throw", proj: "🟢" },
    meteor: { e: "☄️", b: "fall" }, astro: { e: "🧑‍🚀", b: "float", sp: 35 },
    // 💎 crystal cave
    crystal: { e: "💎", b: "float", sp: 30 }, laserbat: { e: "🦇", b: "shoot", fly: true, proj: "laser" }, crow: { e: "🐦‍⬛", b: "dive" },
    lightsprite: { e: "✨", b: "chase", sp: 70 }, spider: { e: "🕷️", b: "web", sp: 160 },
    // 🛣️ highway
    bikebot: { e: "🏍️", b: "run", sp: 260 }, rollerdrone: { e: "🛞", b: "roll", sp: 160 }, turbocar: { e: "🏎️", b: "charge", sp: 520 },
    hurdle: { e: "🚧", b: "statue" }, mixer: { e: "🚛", b: "throw", proj: "🪨" },
    // ❄️ snow
    penguin: { e: "🐧", b: "walk", sp: 80 }, iceslime: { e: "🧊", b: "hop" }, snowman: { e: "⛄", b: "throw", proj: "⚪" }, icebat: { e: "🦇", b: "dive", tint: "ice" },
    icicle: { e: "🧊", b: "fall", tip: true }, squid: { e: "🦑", b: "swim" }, fish: { e: "🐟", b: "swim" },
    // 🏛️ temple
    statue: { e: "🗿", b: "walk", sp: 45 }, viper: { e: "🐍", b: "stretch" }, gargoyle: { e: "🦇", b: "dive", tint: "stone" },
    mummy: { e: "🧟", b: "run", sp: 170 }, ghost: { e: "👻", b: "float", sp: 45 },
    // 🧪 lab
    scissors: { e: "✂️", b: "chase", sp: 110 }, mutant: { e: "🦠", b: "stretch" }, syringe: { e: "💉", b: "dive" }, franken: { e: "🧟‍♂️", b: "charge", sp: 380 },
    // 🌲 cursed forest
    walktree: { e: "🌳", b: "walk", sp: 40 }, ghostshroom: { e: "🍄", b: "float", sp: 30 }, vine: { e: "🌿", b: "stretch" }, monflower: { e: "🌺", b: "throw", proj: "🌰" },
    // 🕳️ sewer
    slime: { e: "🟢", b: "walk", sp: 50 }, poop: { e: "💩", b: "throw", proj: "💩", walker: true }, bolt: { e: "🔩", b: "fall" }, roach: { e: "🪳", b: "run", sp: 240 },
    bat: { e: "🦇", b: "dive" }, monfish: { e: "🐡", b: "fastswim" },
    // 🧛 castle
    rolleye: { e: "👁️", b: "roll", sp: 150 }, moon: { e: "🌕", b: "moon" },
    // 🪞 mirror theater
    dancedoll: { e: "💃", b: "hop" }, glassbat: { e: "🦇", b: "dive", tint: "glass" }, mirrorspirit: { e: "🪞", b: "chase", sp: 70 }, shadowman: { e: "👤", b: "run", sp: 130, dark: true },
    // 🌊 sea
    piranha: { e: "🐟", b: "fastswim", tint: "red" }, jelly: { e: "🪼", b: "float", sp: 30 }, subdrone: { e: "🚤", b: "swim" },
    // 🎭 puppet theater
    cursedoll: { e: "🪆", b: "hop" }, soldier: { e: "💂", b: "walk", sp: 70 }, shadowpuppet: { e: "👥", b: "chase", sp: 80, dark: true }, stringclown: { e: "🤡", b: "float", sp: 60 },
    // 🌪️ typhoon city
    windspirit: { e: "🌬️", b: "push" }, spindrone: { e: "🌀", b: "chase", sp: 110 }, raincloud: { e: "🌧️", b: "drop", proj: "💧" }, thunderbird: { e: "🐦", b: "dive", tint: "gold" },
    // 🦅 sky
    eagle: { e: "🦅", b: "dive" }, hawkdrone: { e: "🛩️", b: "shoot", fly: true, proj: "laser" }, rockfall: { e: "🪨", b: "fall" },
    // 🎄 christmas
    elf: { e: "🧝", b: "hop" }, giftbox: { e: "🎁", b: "gift" }, deer: { e: "🦌", b: "charge", sp: 420 },
    // 🐸 swamp
    frog: { e: "🐸", b: "hop" }, mosquito: { e: "🦟", b: "chase", sp: 90 }, swampmon: { e: "🧌", b: "walk", sp: 30 }, tadpole: { e: "🐟", b: "fastswim", tint: "dark" },
    // 🏛️ museum
    guardbot: { e: "🤖", b: "walk", sp: 70 }, laserdev: { e: "🔦", b: "shoot", proj: "laser" }, camera: { e: "📹", b: "shoot", fly: true, proj: "laser" }, jewelbat: { e: "🦇", b: "drop", proj: "💎" },
    mummystatue: { e: "⚱️", b: "statue", breaks: "mummy" },
    // 🏁 night racing
    racecar: { e: "🏎️", b: "run", sp: 320 }, motorbike: { e: "🏍️", b: "run", sp: 280 }, turbodrone: { e: "🚁", b: "chase", sp: 130 }, oilcan: { e: "🛢️", b: "throw", proj: "🔥" },
    // 🥋 dojo
    trainee: { e: "🥋", b: "throw", proj: "👊", walker: true }, ninja: { e: "🥷", b: "throw", proj: "✴️", flat: true }, monk: { e: "🧘", b: "hop" }, woodman: { e: "🪵", b: "walk", sp: 60 },
    // 🌋 volcano
    lavaslime: { e: "🫠", b: "hop", tint: "red" }, firebat: { e: "🦇", b: "dive", tint: "red" }, firespirit: { e: "🔥", b: "chase", sp: 90 }, volcrock: { e: "🪨", b: "fall", tint: "red" },
    // 🏜️ canyon
    golem: { e: "🗿", b: "walk", sp: 40 }, sandworm: { e: "🪱", b: "ambush" }, rockturtle: { e: "🐢", b: "walk", sp: 30 }, scorpion: { e: "🦂", b: "run", sp: 120 },
    // 🐚 underwater palace
    crab: { e: "🦀", b: "walk", sp: 60 }, whirlspirit: { e: "🌀", b: "chase", sp: 60 },
    // 🏰 ice castle
    iceknight: { e: "🛡️", b: "walk", sp: 60 }, yeti: { e: "🦍", b: "charge", sp: 300, tint: "ice" }, snowfairy: { e: "🧚", b: "float", sp: 70 },
    // ⚡ power plant
    edrone: { e: "🛸", b: "shoot", fly: true, proj: "⚡" }, plasma: { e: "🟣", b: "float", sp: 80 }, coilbot: { e: "🤖", b: "throw", proj: "⚡" }, eslime: { e: "🟡", b: "hop" }, thunder: { e: "⚡", b: "fall" },
    // ⛩️ sky temple
    windspirit2: { e: "🌬️", b: "push" }, thunderbird2: { e: "🐦", b: "dive", tint: "gold" }, cloudmon: { e: "☁️", b: "float", sp: 40 }, whirlorb: { e: "🌀", b: "roll", sp: 120 },
    // 🔱 element temple
    firespirit2: { e: "🔥", b: "chase", sp: 90 }, waterspirit: { e: "💧", b: "hop" }, icespirit: { e: "❄️", b: "float", sp: 60 }, voltspirit: { e: "⚡", b: "chase", sp: 110 },
    // 🎈 balloon festival
    flyballoon: { e: "🎈", b: "float", sp: 50 }, boomballoon: { e: "🎈", b: "mine", tint: "red", fly: true }, heliumslime: { e: "🫧", b: "float", sp: 40 }, monkey: { e: "🐒", b: "throw", proj: "🍌" },
    // 🎪 circus
    acrobat: { e: "🤸", b: "hop" }, unicyclist: { e: "🤡", b: "run", sp: 160 }, tamer: { e: "🦁", b: "charge", sp: 340 }, juggler: { e: "🤹", b: "throw", proj: "🔥" },
    // 🏚️ haunted mansion
    maid: { e: "👻", b: "float", sp: 60 }, candle: { e: "🕯️", b: "float", sp: 40 }, armor: { e: "🛡️", b: "walk", sp: 50 },
    // 🎡 twisted park
    smileball: { e: "😃", b: "roll", sp: 170 }, carousel: { e: "🐴", b: "hop" }, jackbox: { e: "🎁", b: "mine", tint: "dark" },
    // 👁️ bio lab
    eyemon: { e: "👁️", b: "hop" }, tentacle: { e: "🐙", b: "stretch" }, brainslime: { e: "🧠", b: "walk", sp: 40 }, watchdrone: { e: "📡", b: "shoot", fly: true, proj: "laser" },
    // 🧸 toy warehouse
    toydoll: { e: "🪆", b: "throw", proj: "🧷" }, windup: { e: "🤖", b: "run", sp: 120 }, toycar: { e: "🚙", b: "charge", sp: 420 },
    // 📚 fairy world
    minidragon: { e: "🐉", b: "fly" }, fairy: { e: "🧚", b: "chase", sp: 80 }, minotaur: { e: "🐂", b: "charge", sp: 360 }, picbook: { e: "📖", b: "fly" },
    // 💾 network
    datacube: { e: "🧊", b: "hop", tint: "cyan" }, virusbit: { e: "🦠", b: "chase", sp: 100 }, lasernode: { e: "🔷", b: "shoot", proj: "laser" }, secdrone: { e: "🛸", b: "dive" },
    walkpc: { e: "🖥️", b: "throw", proj: "⚡", walker: true },
    // 🌱 EmoMonster forest (Battler Lilly)
    eggie: { e: "🥚", b: "roll", sp: 150, wobble: true }, poopi: { e: "💩", b: "walk", sp: 60 }, hearty: { e: "💗", b: "fly" }, mago: { e: "🧙", b: "walk", sp: 25 },
    leafy: { e: "🍃", b: "fall" }, droppie: { e: "💧", b: "hop" }, galaxyon: { e: "🌌", b: "chase", sp: 90 },
    // 🌐 collapsing cyberspace
    virus: { e: "🦠", b: "chase", sp: 110 }, malware: { e: "👾", b: "hop" }, trojan: { e: "🐴", b: "charge", sp: 360, tint: "cyan" }, firewall: { e: "🧱", b: "walk", sp: 50, tint: "red" },
    // 🔺 unfinished 3D
    wireframe: { e: "🔲", b: "walk", sp: 70 }, lowpoly: { e: "🔻", b: "hop" }, spincube: { e: "🎲", b: "roll", sp: 140 }, geoslime: { e: "🔷", b: "hop" },
    // 📕 sky library
    magicbook: { e: "📕", b: "fly" }, libgolem: { e: "🗿", b: "walk", sp: 40 }, mage: { e: "🧙", b: "throw", proj: "✨" }, runespirit: { e: "🔮", b: "chase", sp: 70 }, broom: { e: "🧹", b: "dive" }
};

// ---------------------------------------------------------------- stages (the ~1:30 run)
// bg: sky gradient · gr: [ground top, ground fill] · deco: background emoji · fx: snow · rain · stars · leaves · embers · glitch
// cloud: cloud platforms over the void (a fall = ⚡ 0 — 🪽 날개 saves once) · water: "mid" (a sea part) · "all" (under water) · ice: slippery
const st = (bg, gr, deco, mons, more = {}) => ({ bg, gr, deco, mons, ...more });

// ---------------------------------------------------------------- the zones
// weapon helper: w(action, name, params)
const w = (a, name, p = {}) => ({ a, name, ...p });
// boss arena: plats [{ x, y, w }] · cloud: cloud floor (gaps, fall = 0) · water: 0..1 level · ice · rain · snow · mirrors · dolls
const P3 = [{ x: 130, y: 300, w: 150 }, { x: 405, y: 230, w: 150 }, { x: 680, y: 300, w: 150 }];
const P2 = [{ x: 190, y: 290, w: 170 }, { x: 600, y: 290, w: 170 }];

export const GC_ZONES = [
    { id: "adventure", name: "Adventure Zone", emoji: "🗺️", color: "#22c55e", bosses: [
        { id: "sawblader", name: "Sawblader", e: "🤖", acc: "🪚", color: "#f59e0b",
          stage: st(["#fde68a", "#fbbf24", "#92400e"], ["#a16207", "#57340b"], ["🏗️", "🚧", "🧱", "🏢"], ["helmet", "worker", "rat", "boulder", "scaffold"], { scaffold: true }),
          arena: { plats: P2, gr: ["#a16207", "#57340b"], bg: ["#fcd34d", "#d97706", "#451a03"] },
          weapons: [w("dash", "전기톱 돌진", { sp: 560, e: "🪚" }), w("shot", "톱날 투척", { e: "⚙️", n: 2, sp: 330, bounce: true, persist: true, spin: true }),
                    w("tnt", "TNT 설치", { n: 2 }), w("rain", "낙석", { e: "🪨", n: 6, warn: 0.6 })] },
        { id: "jetwinger", name: "Jetwinger", e: "🦅", acc: "✈️", color: "#38bdf8",
          stage: st(["#7dd3fc", "#bae6fd", "#e0f2fe"], ["#ffffff", "#e2e8f0"], ["☁️", "☁️", "🌤️"], ["drone", "para", "propbird", "balloonmis", "parabear"], { cloud: true }),
          arena: { cloud: true, plats: [{ x: 60, y: 330, w: 170 }, { x: 300, y: 250, w: 150 }, { x: 520, y: 330, w: 150 }, { x: 740, y: 250, w: 170 }], bg: ["#38bdf8", "#7dd3fc", "#e0f2fe"] },
          flyer: true,
          weapons: [w("crossdash", "초고속 횡단 비행", { sp: 900 }), w("homing", "유도 미사일", { e: "🚀", n: 2, sp: 220 }), w("vortex", "프로펠러 회오리", { e: "🌪️", dur: 3, pull: 160 }),
                    w("rain", "공중 폭격", { e: "💣", n: 6, warn: 0.5 }), w("burrow", "아래에서 솟아오르기", { from: "below" }), w("wind", "바람 불기", { dur: 2.5, force: 420 })] },
        { id: "rabbitella", name: "Rabbitella", e: "🐰", acc: "🥕", color: "#f472b6",
          stage: st(["#0f0a2e", "#1e1b4b", "#312e81"], ["#6b7280", "#374151"], ["🥕", "⭐", "🌙", "🪐"], ["jumpbunny", "bombcarrot", "mole", "slimer", "meteor", "astro"], { fx: "stars", lowgrav: true }),
          arena: { plats: P3, gr: ["#6b7280", "#1f2937"], bg: ["#0f0a2e", "#1e1b4b", "#020617"], fx: "stars" },
          weapons: [w("jump", "연속 점프", { n: 4 }), w("vortex", "블랙홀", { e: "🕳️", dur: 3, pull: 260, kill: true }), w("homing", "당근 미사일", { e: "🥕", n: 3, sp: 240 }),
                    w("burrow", "땅굴 잠복 후 기습"), w("radial", "별 던지기", { e: "⭐", n: 8, sp: 260 })] },
        { id: "prisma", name: "Prisma", e: "👸", acc: "💎", color: "#a78bfa",
          stage: st(["#1e1b4b", "#4c1d95", "#2e1065"], ["#7c3aed", "#2e1065"], ["💎", "🔮", "✨"], ["crystal", "laserbat", "crow", "lightsprite", "spider"]),
          arena: { plats: P2, gr: ["#7c3aed", "#2e1065"], bg: ["#4c1d95", "#2e1065", "#0a0118"] },
          weapons: [w("beam", "프리즘 레이저", { dir: "aim", color: "#f0abfc", n: 1 }), w("decoy", "분신 생성", { n: 2, dur: 5 }),
                    w("shot", "빛 공격", { e: "🌟", n: 3, sp: 360, bounce: true, ttl: 4 }), w("beam", "무지개 빔 난사", { dir: "fan", rainbow: true, n: 5 }), w("clone", "플레이어 복제", { dur: 6 })] },
        { id: "velocity", name: "Velocity Man", e: "🦸", acc: "💨", color: "#ef4444",
          stage: st(["#020617", "#1e3a8a", "#312e81"], ["#334155", "#0f172a"], ["🛣️", "🏙️", "💡"], ["bikebot", "rollerdrone", "turbocar", "hurdle", "mixer"], { fast: true }),
          arena: { plats: P2, gr: ["#334155", "#0f172a"], bg: ["#1e3a8a", "#0f172a", "#020617"] },
          weapons: [w("dash", "순간 가속", { sp: 700 }), w("screen", "분진 가루", { k: "blur", dur: 3 }), w("dash", "대시 어택", { sp: 520, n: 2 }),
                    w("dash", "초고속 돌진", { sp: 1100, aim: true }), w("shot", "빠른 빔", { e: "laser", n: 3, sp: 700 })] },
        { id: "blizzard", name: "Blizzard Man", e: "⛄", acc: "🎿", color: "#7dd3fc",
          stage: st(["#cbd5e1", "#e2e8f0", "#f8fafc"], ["#f8fafc", "#cbd5e1"], ["🏔️", "🌲", "❄️"], ["penguin", "iceslime", "snowman", "icebat", "icicle", "squid", "fish"], { fx: "snow", water: "mid" }),
          arena: { plats: P2, gr: ["#f8fafc", "#94a3b8"], bg: ["#94a3b8", "#cbd5e1", "#f1f5f9"], fx: "snow" },
          weapons: [w("rain", "고드름 낙하", { e: "🧊", n: 7, warn: 0.7 }), w("screen", "눈보라 소환", { k: "snowstorm", dur: 3 }), w("shot", "눈 굴리기", { e: "⚪", n: 1, sp: 260, roll: true, grow: true }),
                    w("wind", "얼음바람", { dur: 1.5, force: 300, freeze: 2 })] },
        { id: "gorgon", name: "Gorgon Queen", final: true, e: "🐍", acc: "👑", color: "#16a34a",
          stage: st(["#78350f", "#a16207", "#fef3c7"], ["#d6d3d1", "#78716c"], ["🏛️", "🗿", "⚱️"], ["statue", "viper", "gargoyle", "mummy", "ghost"]),
          arena: { plats: P3, gr: ["#d6d3d1", "#57534e"], bg: ["#a16207", "#78350f", "#1c1917"] },
          weapons: [w("beam", "석화 광선", { dir: "aim", color: "#a3a3a3", stone: 1.5 }), w("summon", "뱀 소환", { m: "viper", n: 3, ttl: 5 }), w("summon", "석상 병사 소환", { m: "statue", n: 2, ttl: 5 }),
                    w("summon", "미이라 소환", { m: "mummy", n: 2, ttl: 5 }), w("snakes", "메두사 뱀 머리 공격", { n: 4 }), w("spin", "회전 돌진", { dur: 3, sp: 520 })] }
    ] },
    { id: "madness", name: "Madness Zone", emoji: "🧪", color: "#a855f7", bosses: [
        { id: "madsci", name: "Mad Scientist", e: "🧑‍🔬", acc: "🧪", color: "#84cc16",
          stage: st(["#052e16", "#14532d", "#1a2e05"], ["#3f6212", "#1a2e05"], ["🧪", "⚗️", "🔬", "🧫"], ["scissors", "rat", "mutant", "syringe", "franken"]),
          arena: { plats: P2, gr: ["#3f6212", "#1a2e05"], bg: ["#14532d", "#052e16", "#020617"] },
          weapons: [w("shot", "액체 투척", { e: "🧪", n: 2, sp: 300, grav: true, spawn: "mutant", spawnTtl: 3 }), w("shot", "눈알 공격", { e: "👁️", n: 1, sp: 280, roll: true, size: 46 }),
                    w("bounce", "공으로 변해 튕기기", { dur: 4, sp: 480 }), w("dash", "빠르게 돌진", { sp: 620 }), w("shot", "주사기 던지기", { e: "💉", n: 3, sp: 420, spread: 0.25 })] },
        { id: "gravetree", name: "Gravetree", e: "🌳", acc: "💀", color: "#65a30d", rooted: true,
          stage: st(["#1c1917", "#14532d", "#052e16"], ["#3f2a14", "#1c1009"], ["🌲", "🪦", "🌳", "🕸️"], ["walktree", "crow", "ghostshroom", "vine", "monflower"], { fx: "leaves" }),
          arena: { plats: P3, gr: ["#3f2a14", "#1c1009"], bg: ["#14532d", "#1c1917", "#020617"], fx: "leaves" },
          weapons: [w("root", "뿌리 공격", { n: 2 }), w("rain", "나뭇잎 공격", { e: "🍂", n: 9, sp: 160, sway: true }), w("radial", "박쥐 공격", { e: "🦇", n: 6, sp: 220 }),
                    w("summon", "나무 괴물 소환", { m: "walktree", n: 2, ttl: 5 }), w("burrow", "땅속 이동", { stay: true })] },
        { id: "plaguerat", name: "Plague Rat", e: "🐀", acc: "☣️", color: "#a3e635",
          stage: st(["#1c1917", "#292524", "#0c0a09"], ["#57534e", "#1c1917"], ["🕳️", "🚽", "🧱"], ["rat", "slime", "poop", "bolt", "roach", "bat", "monfish"], { water: "mid", sludge: true }),
          arena: { plats: P2, gr: ["#57534e", "#1c1917"], bg: ["#292524", "#1c1917", "#0c0a09"], pipes: true },
          weapons: [w("wallcrawl", "벽 기어다니기", { dur: 3 }), w("shot", "독침 뱉기", { e: "🟢", n: 3, sp: 380, poison: 5 }), w("dash", "쥐 이빨 틀니", { sp: 520, e: "🦷" }),
                    w("flood", "파이프 뚫기", { dur: 8, level: 0.5, sludge: true, mons: "monfish" })] },
        { id: "dracula", name: "Dracula", e: "🧛", acc: "🦇", color: "#dc2626",
          stage: st(["#1e1b4b", "#450a0a", "#0a0118"], ["#3f3f46", "#09090b"], ["🏰", "🕯️", "⚰️", "🦇"], ["bat", "rolleye", "monflower", "moon"]),
          arena: { plats: P3, gr: ["#3f3f46", "#09090b"], bg: ["#450a0a", "#1e1b4b", "#020617"] },
          weapons: [w("dash", "빠르게 돌진", { sp: 640 }), w("batform", "대형 박쥐 변신", { dur: 4 }), w("summon", "눈알 소환", { m: "rolleye", n: 2, ttl: 3 }),
                    w("summon", "박쥐 소환", { m: "bat", n: 3, ttl: 3 }), w("teleport", "사라졌다 등장", { n: 2 })] },
        { id: "mirrordiva", name: "Mirror Diva", e: "💃", acc: "🪞", color: "#f0abfc",
          stage: st(["#4a044e", "#701a75", "#1e1b4b"], ["#a21caf", "#4a044e"], ["🪞", "🎭", "🎶"], ["dancedoll", "glassbat", "mirrorspirit", "shadowman"]),
          arena: { plats: P2, gr: ["#a21caf", "#4a044e"], bg: ["#701a75", "#4a044e", "#1e1b4b"], mirrors: true },
          weapons: [w("clone", "플레이어 복제", { dur: 6 }), w("teleport", "순간이동", { n: 2 }), w("shot", "거울 반사", { e: "🌟", n: 2, sp: 420, bounce: true, ttl: 4 }),
                    w("summon", "할머니 환영", { m: "grandma", n: 1, ttl: 3 }), w("mirrorbreak", "거울 깨부수기 (노래)", { dur: 4 })] },
        { id: "sharko", name: "Sharko", e: "🦈", acc: "🔱", color: "#0ea5e9", swimmer: true,
          stage: st(["#0e7490", "#0c4a6e", "#082f49"], ["#a16207", "#422006"], ["🐠", "🪸", "🐚"], ["piranha", "jelly", "monfish", "subdrone", "fish"], { water: "all" }),
          arena: { water: 1, plats: P2, gr: ["#a16207", "#422006"], bg: ["#0e7490", "#0c4a6e", "#020617"] },
          weapons: [w("dash", "상어 돌진", { sp: 560, aim: true }), w("vortex", "물 회오리", { e: "🌀", dur: 3, pull: 200 }), w("dash", "지느러미 칼날", { sp: 680, e: "🔪" }),
                    w("summon", "물고기 뿜기", { m: "piranha", n: 4, ttl: 3 }), w("shot", "방울 공격", { e: "🫧", n: 2, sp: 220, trap: 3 })] },
        { id: "marionette", name: "Marionette Lord", final: true, e: "🎎", acc: "🎭", color: "#b91c1c",
          stage: st(["#1c1917", "#44403c", "#0c0a09"], ["#78350f", "#451a03"], ["🎭", "🪆", "🎪"], ["cursedoll", "soldier", "shadowpuppet", "stringclown"]),
          arena: { plats: P3, gr: ["#78350f", "#451a03"], bg: ["#44403c", "#1c1917", "#0c0a09"], dolls: true },
          weapons: [w("dolls", "인형 조종"), w("beam", "줄 공격", { dir: "v", color: "#e5e7eb", n: 3 }), w("summon", "꼭두각시 소환", { m: "puppet", n: 2, ttl: 3 }),
                    w("summon", "거대 괴물곰인형", { m: "bigbear", n: 1, ttl: 5 }), w("summon", "군사인형 소환", { m: "gunsoldier", n: 2, ttl: 4 }), w("spin", "회전 돌진", { dur: 3, sp: 520 })] }
    ] },
    { id: "festival", name: "Festival Zone", emoji: "🎉", color: "#f97316", bosses: [
        { id: "cyclone", name: "Cyclone Man", e: "🌪️", acc: "🌀", color: "#94a3b8", flyer: true,
          stage: st(["#334155", "#475569", "#64748b"], ["#475569", "#1e293b"], ["🏢", "🌪️", "🌧️"], ["windspirit", "spindrone", "raincloud", "thunderbird"], { fx: "rain", windy: true }),
          arena: { plats: P3, gr: ["#475569", "#1e293b"], bg: ["#475569", "#334155", "#0f172a"], fx: "rain" },
          weapons: [w("vortex", "회오리 생성", { e: "🌪️", dur: 3, pull: 180 }), w("fly", "공중 비행"), w("shot", "바람 칼날", { e: "〰️", n: 3, sp: 460, spread: 0.3 }),
                    w("dash", "태풍 돌진", { sp: 600, e: "🌀" }), w("shot", "회오리 날리기", { e: "🌪️", n: 2, sp: 260, ground: true })] },
        { id: "skytalon", name: "Sky Talon", e: "🦅", acc: "🪶", color: "#a16207", flyer: true,
          stage: st(["#7dd3fc", "#bae6fd", "#f0f9ff"], ["#ffffff", "#e2e8f0"], ["☁️", "⛰️"], ["eagle", "hawkdrone", "bat", "rockfall", "crow"], { cloud: true }),
          arena: { cloud: true, plats: [{ x: 60, y: 330, w: 170 }, { x: 300, y: 250, w: 150 }, { x: 520, y: 330, w: 150 }, { x: 740, y: 250, w: 170 }], bg: ["#38bdf8", "#bae6fd", "#f0f9ff"] },
          weapons: [w("radial", "깃털 날리기", { e: "🪶", n: 7, sp: 300 }), w("shot", "회오리 날리기", { e: "🌪️", n: 2, sp: 240 }), w("egg", "새알 낳기", { n: 2 }), w("fly", "솟구쳤다 내려오기")] },
        { id: "santa", name: "Santa", e: "🎅", acc: "🛷", color: "#dc2626",
          stage: st(["#0c4a6e", "#1e3a8a", "#172554"], ["#f8fafc", "#cbd5e1"], ["🎄", "🏠", "⛄", "🔔"], ["soldier", "elf", "giftbox", "deer"], { fx: "snow" }),
          arena: { plats: P2, gr: ["#f8fafc", "#94a3b8"], bg: ["#1e3a8a", "#172554", "#020617"], fx: "snow" },
          weapons: [w("shot", "선물 폭탄", { e: "🎁", n: 2, sp: 300, grav: true, boom: true }), w("gift", "선물 상자", { n: 2 }), w("shot", "눈덩이 굴리기", { e: "⚪", n: 1, sp: 260, roll: true, grow: true }),
                    w("dash", "돌진하기", { sp: 560 }), w("sleigh", "썰매 타기", { dur: 3 }), w("summon", "양말 소환", { m: "sock", n: 2, ttl: 3 })] },
        { id: "frogger", name: "Frogger", e: "🐸", acc: "👅", color: "#22c55e",
          stage: st(["#14532d", "#166534", "#365314"], ["#4d7c0f", "#1a2e05"], ["🪷", "🌾", "🌿"], ["frog", "mosquito", "swampmon", "fish", "tadpole"], { water: "mid", fx: "rain" }),
          arena: { water: 0.5, lotus: true, plats: [{ x: 120, y: 222, w: 110 }, { x: 420, y: 222, w: 110 }, { x: 720, y: 222, w: 110 }, { x: 270, y: 140, w: 110 }, { x: 570, y: 140, w: 110 }], gr: ["#4d7c0f", "#1a2e05"], bg: ["#166534", "#14532d", "#052e16"], fx: "rain", mons: "tadpole" },
          weapons: [w("jump", "초고속 점프", { n: 3, fast: true }), w("tongue", "혀 공격"), w("summon", "모기 소환", { m: "mosquito", n: 3, ttl: 5 }), w("shot", "물방울 공격", { e: "🫧", n: 2, sp: 240, trap: 3 })] },
        { id: "phantom", name: "Phantom Thief", e: "🕵️", acc: "🎩", color: "#1e293b",
          stage: st(["#1c1917", "#292524", "#44403c"], ["#a8a29e", "#57534e"], ["🖼️", "🏺", "💎", "🗿"], ["guardbot", "laserdev", "camera", "jewelbat", "mummystatue"]),
          arena: { plats: P2, gr: ["#a8a29e", "#44403c"], bg: ["#44403c", "#292524", "#0c0a09"] },
          weapons: [w("teleport", "순간이동", { n: 2 }), w("tnt", "폭탄 설치", { n: 2, e: "💣" }), w("screen", "연막탄", { k: "smoke", dur: 2 }), w("decoy", "그림자 분신", { n: 2, dur: 4 }),
                    w("shot", "보석 던지기", { e: "💎", n: 3, sp: 380, spread: 0.3 }), w("coins", "골드 던지기", { n: 5 }), w("lasers", "레이저 장치", { dur: 5 })] },
        { id: "nitro", name: "Nitro Car", e: "🏎️", acc: "🔥", color: "#f97316",
          stage: st(["#020617", "#1e1b4b", "#0f172a"], ["#27272a", "#09090b"], ["🏁", "🌃", "💡"], ["racecar", "motorbike", "turbodrone", "oilcan", "meteor"]),
          arena: { plats: P2, gr: ["#27272a", "#09090b"], bg: ["#1e1b4b", "#0f172a", "#020617"] },
          weapons: [w("spin", "드리프트 돌진", { dur: 2, sp: 620 }), w("dash", "니트로 가속 돌진", { sp: 1200, aim: true }), w("shot", "엔진 화염", { e: "🔥", n: 4, sp: 340, spread: 0.2, back: true }),
                    w("shot", "타이어 공격", { e: "🛞", n: 2, sp: 300, roll: true }), w("fly", "차문 펄럭 비행")] },
        { id: "dragonfist", name: "Dragon Fist", final: true, e: "🐲", acc: "🥋", color: "#eab308",
          stage: st(["#7f1d1d", "#b91c1c", "#450a0a"], ["#a16207", "#451a03"], ["🏯", "🏮", "🎋"], ["trainee", "ninja", "monk", "woodman"]),
          arena: { plats: P3, gr: ["#a16207", "#451a03"], bg: ["#b91c1c", "#7f1d1d", "#1c1917"] },
          weapons: [w("shot", "표창 공격", { e: "✴️", n: 3, sp: 460, spread: 0.25 }), w("shot", "파동권", { e: "🔵", n: 1, sp: 380, size: 46 }), w("beam", "용 형상 에너지", { dir: "h", color: "#facc15", dragon: true }),
                    w("decoy", "분신술", { n: 3, dur: 4 }), w("teleport", "순간 이동", { n: 2 })] }
    ] },
    { id: "element", name: "Element Zone", emoji: "🔥", color: "#ef4444", bosses: [
        { id: "inferno", name: "Inferno King", e: "👹", acc: "🔥", color: "#dc2626",
          stage: st(["#450a0a", "#7f1d1d", "#1c0606"], ["#7c2d12", "#270b02"], ["🌋", "🔥"], ["lavaslime", "firebat", "firespirit", "volcrock"], { fx: "embers" }),
          arena: { plats: P3, gr: ["#7c2d12", "#270b02"], bg: ["#7f1d1d", "#450a0a", "#0c0a09"], fx: "embers" },
          weapons: [w("shot", "화염구 발사", { e: "🔥", n: 3, sp: 360, spread: 0.25 }), w("pillar", "용암 기둥", { e: "🔥", n: 3, dur: 3, color: "#f97316" }), w("dash", "화염 돌진", { sp: 600, e: "🔥" }),
                    w("lava", "바닥을 용암으로", { dur: 2 }), w("summon", "불꽃 박쥐 소환", { m: "firebat", n: 3, ttl: 3 })] },
        { id: "terra", name: "Terra Titan", e: "🗿", acc: "⛰️", color: "#a16207",
          stage: st(["#fdba74", "#c2410c", "#7c2d12"], ["#a16207", "#451a03"], ["🏜️", "⛰️", "🏛️"], ["golem", "sandworm", "rockturtle", "scorpion"]),
          arena: { plats: P2, gr: ["#a16207", "#451a03"], bg: ["#c2410c", "#7c2d12", "#1c1917"] },
          weapons: [w("shot", "거대 바위 투척", { e: "🪨", n: 1, sp: 320, grav: true, size: 56 }), w("quake", "지진 발생", { n: 6 }), w("dash", "바위 돌진", { sp: 540 }),
                    w("pillar", "암석 기둥", { e: "🪨", n: 3, dur: 3, color: "#78716c" }), w("screen", "분진 공격", { k: "dust", dur: 2 })] },
        { id: "aqua", name: "Aqua Lord", e: "🧜‍♂️", acc: "🔱", color: "#0284c7", swimmer: true,
          stage: st(["#0369a1", "#075985", "#082f49"], ["#0e7490", "#083344"], ["🏛️", "🐚", "🪸"], ["jelly", "piranha", "crab", "monfish", "whirlspirit"], { water: "all" }),
          arena: { water: 1, plats: P2, gr: ["#0e7490", "#083344"], bg: ["#0369a1", "#082f49", "#020617"] },
          weapons: [w("beam", "물대포", { dir: "h", color: "#38bdf8" }), w("wave", "거대 파도"), w("shot", "물 폭탄", { e: "💧", n: 3, sp: 300, grav: true, boom: true }),
                    w("teleport", "수중 순간이동", { n: 2 }), w("shot", "삼지창 던지기", { e: "🔱", n: 2, sp: 520 }), w("shot", "물방울 공격", { e: "🫧", n: 2, sp: 220, trap: 3 })] },
        { id: "frost", name: "Frost Queen", e: "👸", acc: "❄️", color: "#93c5fd",
          stage: st(["#bfdbfe", "#dbeafe", "#eff6ff"], ["#e0f2fe", "#93c5fd"], ["🏰", "❄️", "🧊"], ["iceknight", "penguin", "yeti", "snowfairy"], { fx: "snow", ice: true }),
          arena: { plats: P2, ice: true, gr: ["#e0f2fe", "#60a5fa"], bg: ["#93c5fd", "#bfdbfe", "#eff6ff"], fx: "snow" },
          weapons: [w("shot", "눈 굴리기", { e: "⚪", n: 1, sp: 260, roll: true, grow: true }), w("shot", "얼음 화살", { e: "🏹", n: 3, sp: 520, spread: 0.2 }), w("wall", "빙벽 생성", { e: "🧊", dur: 3 }),
                    w("shot", "냉기", { e: "❄️", n: 3, sp: 340, freeze: 3, spread: 0.3 }), w("blades", "주문 — 눈이 칼로!", { dur: 2 })] },
        { id: "volt", name: "Volt Emperor", e: "🤴", acc: "⚡", color: "#eab308",
          stage: st(["#1c1917", "#422006", "#0c0a09"], ["#52525b", "#18181b"], ["🏭", "🗼", "⚡"], ["edrone", "plasma", "coilbot", "eslime", "thunder"]),
          arena: { plats: P3, gr: ["#52525b", "#18181b"], bg: ["#422006", "#1c1917", "#020617"] },
          weapons: [w("rain", "번개 낙하", { e: "⚡", n: 5, warn: 0.6, bolt: true }), w("field", "전기장 생성", { dur: 3 }), w("homing", "플라즈마 구체", { e: "🟣", n: 2, sp: 180 }),
                    w("teleport", "순간 텔레포트", { n: 2 }), w("summon", "코일 로봇 생성", { m: "coilbot", n: 2, ttl: 3 })] },
        { id: "tempest", name: "Tempest Ruler", e: "🧙‍♂️", acc: "🌩️", color: "#6366f1", flyer: true,
          stage: st(["#6366f1", "#a5b4fc", "#e0e7ff"], ["#ffffff", "#e2e8f0"], ["⛩️", "☁️", "🌩️"], ["windspirit2", "thunderbird2", "crow", "cloudmon", "whirlorb"], { cloud: true }),
          arena: { cloud: true, plats: [{ x: 60, y: 330, w: 170 }, { x: 300, y: 250, w: 150 }, { x: 520, y: 330, w: 150 }, { x: 740, y: 250, w: 170 }], bg: ["#6366f1", "#a5b4fc", "#e0e7ff"] },
          weapons: [w("vortex", "태풍 생성", { e: "🌪️", dur: 3, pull: 180 }), w("fly", "공중 비행"), w("shot", "바람 칼날", { e: "〰️", n: 3, sp: 460, spread: 0.3 }),
                    w("rain", "번개 폭풍", { e: "⚡", n: 6, warn: 0.6, bolt: true }), w("wind", "바람 불기", { dur: 2.5, force: 420 })] },
        { id: "sovereign", name: "Elemental Sovereign", final: true, e: "🧞", acc: "🔱", color: "#8b5cf6",
          stage: st(["#312e81", "#4c1d95", "#1e1b4b"], ["#6d28d9", "#2e1065"], ["🔥", "💧", "❄️", "⚡", "🪨"], ["firespirit2", "waterspirit", "icespirit", "voltspirit"]),
          arena: { plats: P3, gr: ["#6d28d9", "#2e1065"], bg: ["#4c1d95", "#312e81", "#020617"] },
          weapons: [w("shield", "원소 보호막", { dur: 3 }), w("elements", "원소 소환 공격", { dur: 2 }), w("lava", "땅 용암 만들기", { dur: 2 }), w("shot", "눈굴리기", { e: "⚪", n: 1, sp: 260, roll: true, grow: true }),
                    w("flood", "홍수 공격", { dur: 3, level: 0.5 }), w("rain", "천둥번개", { e: "⚡", n: 6, warn: 0.6, bolt: true })] }
    ] },
    { id: "freaky", name: "Freaky Zone", emoji: "🎪", color: "#ec4899", bosses: [
        { id: "popper", name: "Popper Man", e: "🤡", acc: "🎈", color: "#f43f5e", flyer: true,
          stage: st(["#fbcfe8", "#f9a8d4", "#fce7f3"], ["#16a34a", "#14532d"], ["🎈", "🎪", "🎡"], ["flyballoon", "boomballoon", "heliumslime", "monkey"]),
          arena: { plats: P3, gr: ["#16a34a", "#14532d"], bg: ["#f9a8d4", "#f472b6", "#831843"] },
          weapons: [w("shot", "풍선 폭탄", { e: "🎈", n: 3, sp: 200, float: true, boom: true }), w("fly", "공중 부양"), w("decoy", "풍선 분신", { n: 2, dur: 4 }),
                    w("rain", "거대 풍선 낙하", { e: "🎈", n: 3, warn: 0.8, size: 60 }), w("bunnyballoon", "토끼 풍선 소환")] },
        { id: "circusx", name: "Circus X", e: "🎩", acc: "🎪", color: "#dc2626",
          stage: st(["#7f1d1d", "#991b1b", "#450a0a"], ["#b45309", "#451a03"], ["🎪", "🎠", "🎟️"], ["acrobat", "unicyclist", "tamer", "juggler"]),
          arena: { plats: P2, gr: ["#b45309", "#451a03"], bg: ["#991b1b", "#7f1d1d", "#1c0606"] },
          weapons: [w("shot", "저글링 폭탄", { e: "💣", n: 3, sp: 320, grav: true, boom: true }), w("hoops", "불고리 생성", { dur: 4 }), w("jump", "곡예 점프", { n: 3 }),
                    w("summon", "맹수 소환", { m: "tamer", n: 2, ttl: 3 }), w("spring", "스프링 소환")] },
        { id: "specter", name: "Specter Soul", e: "👻", acc: "🔮", color: "#a5b4fc", flyer: true,
          stage: st(["#1e1b4b", "#312e81", "#0a0118"], ["#3f3f46", "#09090b"], ["🏚️", "🕯️", "🪦"], ["maid", "candle", "armor", "bat", "franken", "mummy"]),
          arena: { plats: P2, gr: ["#3f3f46", "#09090b"], bg: ["#312e81", "#1e1b4b", "#020617"] },
          weapons: [w("invisible", "투명인간 되기", { dur: 4 }), w("summon", "유령 소환", { m: "ghost", n: 3, ttl: 3 }), w("shot", "거대한 눈알", { e: "👁️", n: 1, sp: 260, size: 56, roll: true }),
                    w("hand", "손 소환"), w("spin", "사방으로 튕기기", { dur: 3, sp: 560 })] },
        { id: "jester", name: "Jester Doom", e: "🃏", acc: "🔨", color: "#7c3aed",
          stage: st(["#4c1d95", "#6d28d9", "#2e1065"], ["#a21caf", "#4a044e"], ["🎡", "🎢", "🎠"], ["smileball", "carousel", "jackbox", "soldier"]),
          arena: { plats: P2, gr: ["#a21caf", "#4a044e"], bg: ["#6d28d9", "#4c1d95", "#1e1b4b"] },
          weapons: [w("shot", "카드 던지기", { e: "🃏", n: 4, sp: 420, spread: 0.35 }), w("tongue", "혀 공격"), w("hammer", "광대 망치"), w("clownball", "삐에로 공 튕기기"),
                    w("shot", "칼 던지기", { e: "🔪", n: 3, sp: 500, spread: 0.2 })] },
        { id: "omnieye", name: "Omni Eye", e: "👁️", acc: "🧠", color: "#f43f5e",
          stage: st(["#4c0519", "#881337", "#1c0410"], ["#9f1239", "#4c0519"], ["🧬", "🧫", "👁️"], ["eyemon", "tentacle", "brainslime", "watchdrone", "rat"]),
          arena: { plats: P2, gr: ["#9f1239", "#4c0519"], bg: ["#881337", "#4c0519", "#0c0a09"] },
          weapons: [w("beam", "레이저 쏘기", { dir: "aim", color: "#ef4444" }), w("bounce", "빠르게 구르기", { dur: 3, sp: 520, ground: true }), w("summon", "작은 눈알 소환", { m: "eyemon", n: 3, ttl: 3 }),
                    w("radial", "촉수 공격", { e: "🐙", n: 8, sp: 300 }), w("screen", "화면 깜빡이기", { k: "flash", dur: 3 })] },
        { id: "toymaker", name: "Toymaker", e: "🧸", acc: "🔧", color: "#f59e0b",
          stage: st(["#78350f", "#b45309", "#451a03"], ["#a16207", "#451a03"], ["📦", "🧸", "🪀", "🚂"], ["giftbox", "soldier", "toydoll", "windup", "toycar"]),
          arena: { plats: P2, gr: ["#a16207", "#451a03"], bg: ["#b45309", "#78350f", "#1c1917"] },
          weapons: [w("gift", "선물 상자 생성", { n: 2 }), w("rain", "랜덤 폭탄 선물", { e: "🎁", n: 5, warn: 0.6 }), w("fakeitem", "가짜 아이템"), w("box", "거대 상자로 변신", { dur: 4 }),
                    w("summon", "장난감 병정 소환", { m: "soldier", n: 3, ttl: 3 }), w("summon", "괴물곰인형 소환", { m: "bigbear", n: 1, ttl: 5 })] },
        { id: "freakshow", name: "Freakshow Prime", final: true, e: "🎪", acc: "😈", color: "#be123c",
          stage: st(["#450a0a", "#7f1d1d", "#0a0118"], ["#7f1d1d", "#1c0606"], ["🎪", "🤡", "🎈", "👁️"], ["flyballoon", "boomballoon", "monkey", "acrobat", "juggler", "maid", "candle", "smileball", "jackbox", "eyemon", "tentacle", "toydoll", "toycar"]),
          arena: { plats: P3, gr: ["#7f1d1d", "#1c0606"], bg: ["#7f1d1d", "#450a0a", "#020617"] },
          forms: [
              { name: "광대 형태", e: "🤡", weapons: [w("shot", "카드 던지기", { e: "🃏", n: 4, sp: 420, spread: 0.35 }), w("hammer", "광대 망치"), w("clownball", "삐에로 공")] },
              { name: "풍선 형태", e: "🎈", weapons: [w("shot", "풍선 폭탄", { e: "🎈", n: 3, sp: 200, float: true, boom: true }), w("rain", "거대 풍선 낙하", { e: "🎈", n: 3, warn: 0.8, size: 60 }), w("fly", "공중 부양")] },
              { name: "유령 형태", e: "👻", weapons: [w("invisible", "투명화", { dur: 3 }), w("summon", "유령 소환", { m: "ghost", n: 3, ttl: 3 }), w("hand", "손 소환")] },
              { name: "눈알 형태", e: "👁️", weapons: [w("beam", "레이저", { dir: "aim", color: "#ef4444" }), w("radial", "촉수 공격", { e: "🐙", n: 8, sp: 300 }), w("screen", "깜빡이기", { k: "flash", dur: 2 })] },
              { name: "최종 융합 형태", e: "😈", final: true, weapons: [w("spin", "융합 돌진", { dur: 3, sp: 620 }), w("radial", "카오스 폭발", { e: "💥", n: 10, sp: 320 }), w("summon", "괴물 총출동", { m: ["ghost", "eyemon", "boomballoon"], n: 3, ttl: 3 }), w("beam", "융합 레이저", { dir: "fan", rainbow: true, n: 5 })] }
          ],
          weapons: [w("form", "변신!")] }
    ] },
    { id: "unreality", name: "Unreality Zone", emoji: "🌀", color: "#06b6d4", bosses: [
        { id: "mytheaver", name: "Mytheaver", e: "🧝‍♀️", acc: "📜", color: "#d946ef",
          stage: st(["#fdf4ff", "#f5d0fe", "#a855f7"], ["#65a30d", "#1a2e05"], ["🏰", "🌈", "🍄", "📚"], ["minidragon", "fairy", "minotaur", "picbook"]),
          arena: { plats: P3, gr: ["#65a30d", "#1a2e05"], bg: ["#f5d0fe", "#c084fc", "#3b0764"] },
          weapons: [w("summon", "환상 생물 소환", { m: ["minidragon", "fairy", "minotaur"], n: 2, ttl: 3 }), w("shot", "마법 화살", { e: "🏹", n: 3, sp: 480, spread: 0.25 }),
                    w("screen", "동화 세계 변환", { k: "fairy", dur: 3 }), w("decoy", "착시 공격", { n: 2, dur: 3 }), w("summon", "쥐 소환", { m: "rat", n: 3, ttl: 3 })] },
        { id: "cybercore", name: "Cyber Core", e: "💻", acc: "🔷", color: "#22d3ee",
          stage: st(["#020617", "#083344", "#0c4a6e"], ["#0e7490", "#042f2e"], ["💾", "🖥️", "📡"], ["datacube", "virusbit", "lasernode", "secdrone", "walkpc"], { fx: "glitch" }),
          arena: { plats: P3, gr: ["#0e7490", "#042f2e"], bg: ["#083344", "#020617", "#020617"], fx: "glitch" },
          weapons: [w("beam", "데이터 빔", { dir: "h", color: "#22d3ee", n: 2 }), w("wall", "방어벽 생성", { e: "🧱", dur: 3 }), w("summon", "프로그램 소환", { m: "virusbit", n: 3, ttl: 3 }),
                    w("screen", "화면 글리치", { k: "glitch", dur: 3 }), w("summon", "마우스 소환", { m: "mouse", n: 3, ttl: 3 }), w("homing", "마우스 커서 공격", { e: "🖱️", n: 3, sp: 240 }),
                    w("decoy", "보스 카피", { n: 1, dur: 3 })] },
        { id: "lilly", name: "Battler Lilly", e: "👧", acc: "⚪", color: "#f472b6",
          stage: st(["#bbf7d0", "#86efac", "#14532d"], ["#16a34a", "#14532d"], ["🌳", "🌸", "🍀"], ["eggie", "poopi", "hearty", "mago"]),
          arena: { plats: P2, gr: ["#16a34a", "#14532d"], bg: ["#86efac", "#22c55e", "#052e16"] },
          weapons: [w("shot", "볼 던지기", { e: "⚪", n: 2, sp: 340, trap: 3, ball: true }), w("summon", "Leafy 소환", { m: "leafy", n: 4, ttl: 3 }), w("summon", "Droppie 소환", { m: "droppie", n: 3, ttl: 3 }),
                    w("shot", "마스터볼 던지기", { e: "🟣", n: 1, sp: 300, master: true }), w("summon", "Poopi 소환", { m: "poopi", n: 3, ttl: 3 }), w("summon", "Galaxyon 소환", { m: "galaxyon", n: 2, ttl: 3 })] },
        { id: "nullhacker", name: "Null Hacker", e: "🧑‍💻", acc: "🕶️", color: "#4ade80",
          stage: st(["#020617", "#052e16", "#000000"], ["#14532d", "#020617"], ["💀", "🧬", "📟"], ["virus", "malware", "trojan", "firewall"], { fx: "glitch" }),
          arena: { plats: P3, gr: ["#14532d", "#020617"], bg: ["#052e16", "#020617", "#000000"], fx: "glitch" },
          weapons: [w("invert", "플레이어 조작 반전", { dur: 4 }), w("screen", "화면 왜곡", { k: "warp", dur: 3 }), w("summon", "바이러스 소환", { m: "virus", n: 3, ttl: 3 }),
                    w("spin", "사방으로 움직이기", { dur: 3, sp: 600 }), w("copyshot", "플레이어 무기 복사", { n: 4 }), w("coins", "가짜 돈 던지기", { n: 5, fake: true })] },
        { id: "polygon", name: "Polygon Man", e: "🔺", acc: "🔷", color: "#38bdf8",
          stage: st(["#e0f2fe", "#94a3b8", "#475569"], ["#94a3b8", "#334155"], ["🔺", "🔷", "⬛", "🟦"], ["wireframe", "lowpoly", "spincube", "geoslime"], { wire: true }),
          arena: { plats: P2, gr: ["#94a3b8", "#334155"], bg: ["#cbd5e1", "#64748b", "#0f172a"], wire: true },
          weapons: [w("terrain", "지형 생성", { dur: 4 }), w("shot", "다각형 투척", { e: "🔷", n: 4, sp: 380, spread: 0.35, spin: true }), w("screen", "공간 왜곡", { k: "warp", dur: 3 }), w("radial", "저해상도 폭발", { e: "🟪", n: 10, sp: 320 })] },
        { id: "arcane", name: "Arcane Mage", e: "🧙", acc: "📕", color: "#7c3aed", flyer: true,
          stage: st(["#1e1b4b", "#3730a3", "#0f172a"], ["#78350f", "#451a03"], ["📚", "🕯️", "🔮", "⭐"], ["magicbook", "libgolem", "mage", "runespirit", "broom"], { fx: "stars", cloud: true }),
          arena: { plats: P3, gr: ["#78350f", "#451a03"], bg: ["#3730a3", "#1e1b4b", "#020617"], fx: "stars" },
          weapons: [w("shot", "화염 마법", { e: "🔥", n: 3, sp: 380, spread: 0.25 }), w("shot", "얼음 마법", { e: "❄️", n: 3, sp: 340, freeze: 2, spread: 0.3 }), w("rain", "번개 마법", { e: "⚡", n: 5, warn: 0.6, bolt: true }),
                    w("flood", "수중 마법", { dur: 4, level: 1 }), w("teleport", "순간이동", { n: 2 })] },
        { id: "imaginus", name: "Imaginus Rex", final: true, e: "🦖", acc: "🌀", color: "#06b6d4",
          stage: st(["#0f0a2e", "#4c1d95", "#06b6d4"], ["#6d28d9", "#1e1b4b"], ["🌀", "🌌", "🪐", "💫"], "ALL", { fx: "glitch" }),
          arena: { plats: P3, gr: ["#6d28d9", "#1e1b4b"], bg: ["#4c1d95", "#0f0a2e", "#020617"], fx: "glitch" },
          weapons: [w("mimic", "보스 기술 복제"), w("mimic", "보스 기술 복제"), w("screen", "현실 왜곡", { k: "warp", dur: 3 }), w("shuffle", "패턴 랜덤 변경"), w("decoy", "가짜 보스 소환", { n: 2, dur: 4 })],
          dragon: { at: 30, e: "🐉", name: "거대 차원룡", weapons: [w("radial", "차원 브레스", { e: "🌌", n: 12, sp: 340 }), w("beam", "차원 레이저", { dir: "fan", rainbow: true, n: 6 }), w("rain", "운석 낙하", { e: "☄️", n: 7, warn: 0.5 }), w("mimic", "보스 기술 복제")] } }
    ] }
];

// boss-only helpers summoned in fights (not in stages)
export const GC_SUMMON = {
    grandma: { e: "👵", b: "float", sp: 70, ghostly: true },
    puppet: { e: "🪆", b: "throw", proj: "🧷" },
    bigbear: { e: "🧸", b: "charge", sp: 320, size: 72 },
    gunsoldier: { e: "💂", b: "throw", proj: "•", flat: true },
    sock: { e: "🧦", b: "walk", sp: 110 },
    mouse: { e: "🖱️", b: "run", sp: 300 }
};

export const GC_BOSS_BY_ID = Object.fromEntries(GC_ZONES.flatMap(z => z.bosses.map(b => [b.id, { ...b, zone: z.id }])));
export const GC_ZONE_BY_ID = Object.fromEntries(GC_ZONES.map(z => [z.id, z]));
// every monster of every stage (Imaginus Rex "ALL")
export const GC_ALL_MONS = [...new Set(GC_ZONES.flatMap(z => z.bosses.flatMap(b => Array.isArray(b.stage.mons) ? b.stage.mons : [])))];

// ---------------------------------------------------------------- rules
export const GC_ENERGY = 100, GC_AMMO = 20, GC_HIT = 5, GC_SHOT_DMG = 5, GC_SHOT_DMG_UP = 10;
export const GC_STAGE_LEN = 12900, GC_BOSS_SEC = 150;
export const GC_REWARD = { boss: 30000, final: 50000, zone: 100000, all: 1000000, allPts: 100 };
// 🎁 an item for each zone cleared, in zone order · kind: item = ps.items · weapon = an EmoMonster weapon by name
export const GC_ZONE_ITEM = {
    adventure: { kind: "item", id: "mission_pass", label: "🎫 미션완료권" },
    madness:   { kind: "emo", id: "ITEM008", label: "🌀 Crazy Ball" },
    festival:  { kind: "item", id: "npc_block10", label: "🎫 NPC 공격 Block 권 (10회)" },
    element:   { kind: "item", id: "final_shield", label: "🛡️ 최종후보선택제외권" },
    freaky:    { kind: "weapon", name: "Light Tap", label: "⚔️ Light Tap (Normal) 몬스터 무기" },
    unreality: { kind: "weapon", name: "Splash", label: "💦 Splash (Water) 몬스터 무기" }
};
export const GC_KEYS = "← → 이동 · ↑ 점프 (↑↑ 2단 점프 · 물속: 위로 헤엄) · ↓ 엎드리기 / 아래로 헤엄 / 문 들어가기 · SPACE 기본 무기 발사";
// 🛍️ Game Shop (once in the middle of every stage) — paid with the player's gold, for this play only
export const GC_SHOP = [
    { id: "upgrade", emoji: "🔫", name: "무기 업그레이드", price: 30000, desc: "보스에게 주는 데미지 −5 → −10 (이번 보스/플레이에서만 · 1회 · 바로 적용)" },
    { id: "energy", emoji: "⚡", name: "Full Energy", price: 20000, desc: "번개 에너지를 FULL로 채웁니다 (바로 적용)" },
    { id: "flippers", emoji: "🦆", name: "오리발", price: 10000, desc: "물속 맵 · 물속 보스 공간에서 평소처럼 움직입니다" },
    { id: "skis", emoji: "🎿", name: "스키부츠", price: 10000, desc: "얼음 맵에서 미끄러지지 않고 평소처럼 움직입니다" },
    { id: "wings", emoji: "🪽", name: "날개", price: 30000, desc: "구름에서 떨어져도 바로 죽지 않고 다시 올라옵니다 (1회성)" }
];
// 🗺️ which maps have the Game corner: ~80% of the maps with a 💪 돈벌기 corner (not Survival Land) — a fixed draw per map
export function gameCornerAt(loc, earnKindsFn) {
    if (!loc || loc.region === "survival" || loc.arcade || loc.kidnap || !earnKindsFn(loc).length) return false;
    let h = 2166136261;
    for (const c of "game-corner:" + loc.id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 1000) / 1000 < 0.8;
}
