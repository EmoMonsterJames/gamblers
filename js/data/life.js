// =====================================================================
// 🍚 Life systems — definitions only (rules: game/life.js · game/employ.js,
// screens: screens/lifeCorners.js · admin: screens/adminMaps.js).
//   FOODS        every food (price = the admin's default; a map's food corner may change it)
//   FOOD_CORNERS food corner templates (an admin adds them to maps: loc.food = [{ k, entry, fee, items }])
//   WEATHERS     map weather (random on every map, WEATHER_ODDS) — HP loss every 1:00 on a map
//   LODGES       lodging corners (loc.lodge = [{ k, entry, fee }]) — shelter from weather + NPCs
//   SCHOOL_GRADE school → A+ … F (employment corner)
//   COMPANIES    the employment corner's companies
// Food items are also bag items (ITEMS "food_<id>") so the Self-Business markets can sell them.
// =====================================================================
import { ITEMS, ITEM_BY_ID } from "./catalog.js";

// ---------------------------------------------------------------- 🍚 food gauge
export const FOOD_MAX = 100, FOOD_START = 30;
export const FOOD_DRAIN = 10, FOOD_DRAIN_SEC = 120;   // −10 every 2 minutes of play
export const STARVE_HP = 10;                         // starving (the gauge hit 0): HP −10 on the clock below
// 🍽️ starving: once the gauge hits 0, HP −10 comes on a clock until the gauge is back at 11+ (then −10 food every 2:00 again).
// The clock depends on what is left in the gauge: 0 / 1~3 → 0:30 · 4~7 → 1:00 · 8~10 → 1:30 — the bit left is used up, then HP −10.
export const STARVE_EXIT = 11;
export const starveDelay = food => food <= 3 ? 30 : food <= 7 ? 60 : 90;
export const FOOD_USES_PER_ROUND = 2;                // purchases in food corners per round (all corners together)

// art: a drawn icon (ui/foodArt.js), else the emoji · (no food is limited to a race any more — only the ☀️ 햇살 상점 corner is: FOOD_CORNER_RACES)
const F = (id, name, emoji, price, food, x = {}) => ({ id, name, emoji, price, food, ...x });
export const FOODS = [
    F("rice", "밥", "🍚", 3000, 20),
    F("ramen", "라면", "🍜", 4000, 22),
    F("bread", "빵", "🍞", 1000, 10),
    F("creambread", "크림빵", "🥯", 2000, 12, { art: "creambread" }),
    F("jji", "찌", "⚫", 0, -10, { art: "jji", desc: "검은 슬라임 같은 정체불명의 음식… 먹으면 오히려 배가 꺼진다" }),
    F("puseong", "푸성귀", "🥬", 500, 5, { art: "puseong" }),
    F("ddeogwi", "떠귀", "🐟", 500, 5, { art: "ddeogwi", desc: "뼈만 남은 생선" }),
    F("poop", "똥", "💩", 0, -5),
    F("chicken", "닭고기", "🍗", 10000, 50),
    F("minichicken", "미니닭고기", "🍗", 7000, 30, { art: "minichicken" }),
    F("kkorong", "꼬롱살", "🦐", 5000, 30, { art: "kkorong", desc: "하얀 새우 속살" }),
    F("kkomeal", "꼬밀", "🍱", 10000, 60, { art: "kkomeal", desc: "꼬롱살 밀키트 (뽀동이 스티커 부착)" }),
    F("icecream", "아이스크림", "🍦", 3000, 10),
    F("minicake", "미니케이크", "🧁", 4000, 10),
    F("cake", "케이크", "🎂", 10000, 30),
    F("carrot", "구운당근", "🥕", 5000, 30, { art: "carrot" }),
    F("ricetower", "라이스타워", "🍘", 8000, 40, { art: "ricetower", desc: "쌀과자가 탑처럼 쌓인 간식" }),
    F("burger", "햄버거", "🍔", 4000, 20),
    F("cheese", "치즈", "🧀", 1500, 7),
    F("cola", "콜라", "🥤", 1000, 3, { art: "cola" }),
    F("fries", "감자튀김", "🍟", 2500, 10),
    F("water", "물", "💧", 300, 1, { art: "water" }),
    F("tea", "Tea", "🍵", 600, 3),
    F("coffee", "커피", "☕", 1000, 4),
    F("energydrink", "에너지드링크", "⚡", 2000, 15, { art: "energydrink" }),
    F("milk", "우유", "🥛", 1500, 10),
    F("ddongju", "똥주", "🍶", 300, 1, { art: "ddongju", desc: "똥 그림이 그려진 소주" }),
    F("kongchip", "콩칩", "🫘", 2500, 5, { art: "kongchip" }),
    F("bagettn", "바게튼", "🥖", 2000, 6, { art: "bagettn" }),
    F("guraball", "구라볼", "🟤", 1500, 4, { art: "guraball" }),
    F("jjongji", "쫑지", "🥬", 3000, 13, { art: "jjongji", desc: "김치 모양 반찬" }),
    F("bosongkimchi", "보송이 김치", "🫙", 9000, 40, { art: "bosongkimchi", desc: "고급 통에 담긴 김치" }),
    F("clearjuice", "투명주스", "🧃", 2000, 10, { art: "clearjuice", desc: "유령 무늬가 새겨진 투명한 주스" }),
    // 🐝 Spelling Bee 라운지 꿀벌 자판기 (시즌 1회 무료 랜덤 증정) — hp: fixed HP heal
    F("honeypot", "벌꿀통", "🍯", 10000, 40, { hp: 10, desc: "꿀이 가득 찬 꿀벌 통" }),
    F("beeicecream", "꿀벌아이스크림", "🍦", 5000, 15, { hp: 5, desc: "꿀벌 모양 아이스크림" }),
    F("minihoneypot", "미니 벌꿀통", "🍯", 7000, 20, { hp: 7, desc: "작은 꿀단지" }),
    F("antnoodle", "개밋입국수", "🍜", 5000, 40, { art: "antnoodle" }),
    F("pinenoodle", "솔잎국수", "🍜", 3000, 30, { art: "pinenoodle" }),
    F("shapecookie", "도형쿠키", "🍪", 4000, 10, { art: "shapecookie" }),
    F("sunshine", "햇살", "☀️", 5000, 50, { art: "sunshine", desc: "햇살이 담긴 상자 — 눈부시다!" }),
    F("fish", "생선", "🐟", 3000, 25),
    F("energybar", "에너지바", "🍫", 2500, 20, { art: "energybar" }),
    F("yogurt", "요거트", "🥣", 2000, 15, { art: "yogurt" }),
    F("feast", "만찬", "🍽️", 30000, 100, { art: "feast", desc: "닭고기와 각종 야채가 올려진 푸짐한 한상" }),
    // 🍱 combo sets (sold only in their restaurant)
    F("combo_sol", "콤보세트 (솔잎국수+쫑지+물)", "🍱", 18000, 50, { combo: ["pinenoodle", "jjongji", "water"] }),
    F("combo_burger", "콤보세트 (햄버거+콜라+감자튀김)", "🍱", 10000, 40, { combo: ["burger", "cola", "fries"] }),
    F("combo_ddeogwi", "콤보세트 (떠귀+밥+물)", "🍱", 6000, 30, { combo: ["ddeogwi", "rice", "water"] }),
    F("combo_carrot", "콤보세트 (구운당근+콜라+감자튀김+아이스크림)", "🍱", 15000, 65, { combo: ["carrot", "cola", "fries", "icecream"] })
];
export const FOOD_BY_ID = Object.fromEntries(FOODS.map(f => [f.id, f]));
// ❤️ every food also heals HP by its price: 1 HP per 1,000G (min 1 · max 30) — except the foods that hurt (찌 · 똥 · 똥주)
export const FOOD_NO_HP = ["jji", "poop", "ddongju"];
export const foodHp = f => !f || FOOD_NO_HP.includes(f.id) || f.food < 0 ? 0 : f.hp != null ? f.hp : Math.max(1, Math.min(30, Math.round((f.price || 0) / 1000)));
export const foodItemId = id => "food_" + id;
export const foodOfItem = itemId => String(itemId || "").startsWith("food_") ? FOOD_BY_ID[itemId.slice(5)] || null : null;
const norm = s => String(s || "").trim().toLowerCase();
export const canEatRace = (food, ethnicity) => !food?.races || food.races.some(r => norm(r) === norm(ethnicity));
// every food is a bag item too (Self-Business markets · gifts) — eaten from the 🎒 inventory
for (const f of FOODS) {
    if (ITEM_BY_ID[foodItemId(f.id)]) continue;
    const it = { id: foodItemId(f.id), name: f.name, emoji: f.emoji, food: f.food, foodPrice: f.price, desc: `${f.desc ? f.desc + " · " : ""}식량 게이지 ${f.food >= 0 ? "+" : ""}${f.food}${foodHp(f) ? ` · HP +${foodHp(f)}` : ""}${f.races ? ` · ${f.races.join("/")} 종족만` : ""} (🎒 인벤토리에서 먹기)` };
    ITEMS.push(it); ITEM_BY_ID[it.id] = it;
}

// ---------------------------------------------------------------- 🏪 food corners
// 🎡 every food corner on a map is entered through a roulette (50% in / 50% refused), spun once per corner per round:
//   free 30% · 1,000G 5% · 3,000G 5% · 5,000G 5% · 10,000G 5% · refused 50%
// 🏠 a corner's home country gets kinder odds: free 50% · 1,000G 20% · refused 30%
// (inner corners — hotel mini shop · cave vending machine · penthouse restaurants · HYHG Pantry — keep their own door)
const SEG = (kind, w, fee = 0) => ({ kind, w, fee });
export const FOOD_ENTRY_WHEEL = [SEG("free", 30), SEG("paid", 5, 1000), SEG("paid", 5, 3000), SEG("paid", 5, 5000), SEG("paid", 5, 10000), SEG("no", 50)];
export const FOOD_HOME_WHEEL = [SEG("free", 50), SEG("paid", 20, 1000), SEG("no", 30)];
export const FOOD_HOME_COUNTRY = { sol_rest: "Emo World", ddeogwi_rest: "Dung Town", juice_shop: "Foggy Nation", cookie_shop: "Polynesia", antnoodle_rest: "Ground Town", carrot_rest: "MJ World" };
// 🧬 food corners open to everyone (any country · any race) — except these
export const FOOD_CORNER_RACES = { sunshine_shop: ["Smile"] };
export const sameCountry = (a, b) => { const k = x => String(x || "").toLowerCase().replace(/naturalized/, "").replace(/[^a-z]/g, ""); return k(a) === k(b); }; // "X (Naturalized)" = X
export const cornerRaceOk = (k, ethnicity) => !FOOD_CORNER_RACES[k] || FOOD_CORNER_RACES[k].some(r => norm(r) === norm(ethnicity));
// entry (inner corners only now): "free" | "paid" (fee) | "random" (60% in / 40% refused)
export const ENTRY_KINDS = { free: "무료 입장", paid: "유료 입장", random: "랜덤 입장 (60% 허용)" };
export const ROULETTE_LABEL = "🎡 입장 룰렛 (50% 입장)";
export const RANDOM_ENTRY = 0.6;
const C = (id, name, emoji, color, items, x = {}) => ({ id, name, emoji, color, items, entry: "free", fee: 0, ...x });
export const FOOD_CORNERS = {
    mini_deli: C("mini_deli", "미니 델리", "🥪", "#f59e0b", ["bread", "fish", "bagettn", "water", "minichicken", "cola", "milk", "guraball"]),
    supermarket: C("supermarket", "슈퍼마켓", "🛒", "#22c55e", ["bread", "creambread", "fish", "chicken", "water", "milk", "kongchip", "bagettn", "yogurt", "sunshine", "kkorong", "coffee", "ramen", "guraball"]),
    sol_rest: C("sol_rest", "솔잎국수 레스토랑", "🌲", "#15803d", ["pinenoodle", "jjongji", "water", "combo_sol"], { entry: "random" }),
    burger_shop: C("burger_shop", "버거샵 Fast Food", "🍔", "#dc2626", ["burger", "cola", "fries", "combo_burger"]),
    ddeogwi_rest: C("ddeogwi_rest", "베스트떠귀 레스토랑", "🐟", "#0ea5e9", ["ddeogwi", "rice", "water", "combo_ddeogwi"], { entry: "random" }),
    juice_shop: C("juice_shop", "투명주스 Shop", "🧃", "#7dd3fc", ["clearjuice", "water"], { entry: "random" }),
    cookie_shop: C("cookie_shop", "도형쿠키 Shop", "🍪", "#f97316", ["shapecookie", "water"], { entry: "random" }),
    dessert: C("dessert", "디저트상점", "🍰", "#f472b6", ["icecream", "creambread", "cake", "minicake", "shapecookie", "yogurt"]),
    kimchi_shop: C("kimchi_shop", "보송이김치 Shop", "🫙", "#ef4444", ["bosongkimchi", "jjongji", "rice"], { entry: "random" }),
    marshall: C("marshall", "마샬티 (Marshall Tea)", "🍵", "#84cc16", ["tea", "coffee", "water", "minicake", "shapecookie"]),
    sunshine_shop: C("sunshine_shop", "햇살 상점", "☀️", "#facc15", ["sunshine", "water"], { entry: "random" }),
    antnoodle_rest: C("antnoodle_rest", "개밋잎국 레스토랑 Shop", "🐜", "#65a30d", ["antnoodle", "water"], { entry: "random" }),
    carrot_rest: C("carrot_rest", "구운당근 레스토랑", "🥕", "#ea580c", ["carrot", "water", "cola", "fries", "icecream", "combo_carrot"], { entry: "random" }),
    ricetower_rest: C("ricetower_rest", "라이스타워 레스토랑", "🍘", "#d97706", ["ricetower", "water", "energydrink", "milk"], { entry: "random" }),
    luxury_deli: C("luxury_deli", "럭셔리 Deli", "💎", "#a855f7", ["kkomeal", "sunshine", "shapecookie", "bosongkimchi", "yogurt", "feast", "kongchip", "energydrink", "cake", "chicken", "ramen"], { entry: "paid", fee: 3000 }),
    free_share: C("free_share", "무료음식나눔", "🤲", "#a8a29e", ["bread", "water", "milk", "rice", "puseong", "jji", "guraball"], { free: true }),
    ddong_mart: C("ddong_mart", "똥네마트", "💩", "#a16207", ["jji", "puseong", "ddeogwi", "ddongju", "poop", "water"]),
    // ---- inner corners (not placed on maps by the admin)
    hotel_mini: C("hotel_mini", "호텔 미니 상점", "🛎️", "#eab308", ["bread", "milk", "water", "cola", "kongchip", "kkorong"], { inner: true }),
    cave_vending: C("cave_vending", "음지동굴자판기", "🏧", "#475569", ["jji", "puseong", "water", "poop", "bread"], { inner: true, entry: "paid", fee: 200 }),
    hyhg_pantry: C("hyhg_pantry", "HYHG Pantry", "🥤", "#0ea5e9", ["coffee", "water", "guraball"], { inner: true, entry: "random", free: true, pantry: true })
};
export const FOOD_CORNER_LIST = Object.values(FOOD_CORNERS).filter(c => !c.inner);
export const priceOfFood = (id, override) => FOOD_CORNERS[override?.corner]?.free ? 0 : (override?.price ?? FOOD_BY_ID[id]?.price ?? 0);
// default placement (an admin can add / remove / edit them on every map)
export const FOOD_HOME = {
    free_share: ["beggar_shelter", "plaza", "dungtown"], ddong_mart: ["dungdung", "dung2", "dungtown"], sol_rest: ["foggy", "cloud", "emo_forest"],
    burger_shop: ["downtown", "gamblers", "western", "spacetown"], ddeogwi_rest: ["seaside", "shipwreck", "ocean_town", "island"], juice_shop: ["ghost", "spooky", "graveyard"],
    cookie_shop: ["poly", "poly2", "odd_casino"], dessert: ["cany", "twins", "balloon", "rainbow"], kimchi_shop: ["emo", "emo2", "wealthy"],
    marshall: ["highlimit", "eastern", "magic"], sunshine_shop: ["stars", "star_sky", "sky_pond"], antnoodle_rest: ["ground", "ground2", "underground"],
    carrot_rest: ["oink", "ribbit", "oasis"], ricetower_rest: ["mj", "mj2", "sky_tower"], luxury_deli: ["riches", "diamond_casino", "goldbar", "celebrity"],
    supermarket: ["lucky", "super", "combo_town", "ice"]
};

// ---------------------------------------------------------------- 🌦️ weather
// hp: HP lost when it hits (every 1:00 on the map) · a room in that map's lodging keeps the player safe
export const WEATHERS = {
    sun: { id: "sun", name: "해", emoji: "☀️", hp: 0 },
    rain: { id: "rain", name: "비", emoji: "🌧️", hp: 5 },
    storm: { id: "storm", name: "폭우", emoji: "⛈️", hp: 10 },
    snow: { id: "snow", name: "눈", emoji: "🌨️", hp: 5 },
    blizzard: { id: "blizzard", name: "폭설", emoji: "❄️", hp: 10 },
    hail: { id: "hail", name: "우박", emoji: "🧊", hp: 20 },
    heat: { id: "heat", name: "폭염", emoji: "🥵", hp: 15 }
};
export const WEATHER_FIRST = 60, WEATHER_EVERY = 60; // 1:00 on the map, then every 1:00
// 🎲 EVERY map draws its weather at random each round with these odds (%) — a map's own setting is no longer used
export const WEATHER_ODDS = { sun: 10, rain: 10, storm: 20, snow: 10, blizzard: 20, hail: 20, heat: 10 };
// loc.weather: one of WEATHERS · "random" (drawn per round) · "" / missing → the region default below
export const WEATHER_DEFAULT_BY_REGION = { arctic: "snow", desert: "heat", spooky: "rain", sky: "random" };

// ---------------------------------------------------------------- 🏨 lodging
// rooms: { k, label, n, price, pick: "random" (draw a room first, then pay) | "direct" (pick a free one, pay first) }
// reserve: 1–3 rounds can be booked (price × rounds) · needTypes: an EmoMonster of one of these attributes is needed
// freeTypes: those monster owners stay for free · shop: an inner food corner for guests only · foods: restaurants inside (guests only)
const L = (id, name, emoji, color, rooms, x = {}) => ({ id, name, emoji, color, rooms, reserve: true, entry: "random", fee: 1000, ...x });
const room = (k, label, n, price, pick = "random") => ({ k, label, n, price, pick });
export const LODGES = {
    hotel: L("hotel", "호텔", "🏨", "#eab308", [room("normal", "일반 객실", 10, 10000), room("suite", "스위트룸", 2, 30000, "direct")], { shop: "hotel_mini", hyhg: 0.2 }),
    house: L("house", "하우스", "🏠", "#f97316", [room("room", "방", 3, 5000), room("master", "마스터룸", 1, 15000, "direct")]),
    hideout: L("hideout", "은신처", "🕳️", "#57534e", [room("spot", "자리", 2, 3000)], { reserve: false }),
    cave: L("cave", "음지동굴", "⛰️", "#334155", [room("spot", "자리", 5, 200)], { reserve: false, freeTypes: ["Light", "Electric", "Earth"], shop: "cave_vending" }),
    ghost_capsule: L("ghost_capsule", "고스트 캡슐", "👻", "#6b7280", [room("cap", "캡슐", 5, 5000)], { needTypes: ["Ghost", "Evil", "Abnormal"] }),
    steel_capsule: L("steel_capsule", "Steel Capsule", "🤖", "#94a3b8", [room("cap", "캡슐", 4, 5000)], { needTypes: ["Normal", "Steel", "Robot", "Power", "Fire"] }),
    magic_capsule: L("magic_capsule", "Magic Capsule", "🔮", "#a855f7", [room("cap", "캡슐", 4, 5000)], { needTypes: ["Magic", "Mind"] }),
    water_house: L("water_house", "수중하우스", "🫧", "#0ea5e9", [room("room", "방", 3, 7000), room("suite", "스위트룸", 2, 20000, "direct")], { needTypes: ["Water"] }),
    igloo: L("igloo", "이글루", "🧊", "#7dd3fc", [room("room", "방", 2, 6000), room("suite", "스위트룸", 1, 18000, "direct")], { needTypes: ["Ice"] }),
    space_capsule: L("space_capsule", "스페이스 캡슐", "🚀", "#6366f1", [room("cap", "캡슐", 4, 5000)], { needTypes: ["Space", "Air"] }),
    condo: L("condo", "콘도", "🏢", "#0d9488", [room("normal", "일반 객실", 10, 20000)]),
    nest_house: L("nest_house", "둥지하우스", "🪺", "#a16207", [room("room", "방", 3, 8000), room("suite", "스위트룸", 1, 24000, "direct")], { needTypes: ["Fly", "Air"] }),
    angel_house: L("angel_house", "천사의집", "👼", "#fde68a", [room("room", "방", 2, 6000), room("suite", "스위트룸", 1, 18000, "direct")], { needTypes: ["Angel", "Fairy"] }),
    tree_house: L("tree_house", "트리하우스", "🌳", "#16a34a", [room("room", "방", 2, 5000), room("suite", "스위트룸", 1, 15000, "direct")], { needTypes: ["Bug", "Grass", "Fly"] }),
    free_shelter: L("free_shelter", "무료 쉼터", "⛺", "#a8a29e", [room("room", "방", 3, 0)], { reserve: false, entry: "free", fee: 0 }),
    cube1: L("cube1", "1인용 큐브", "🟦", "#38bdf8", [room("cube", "큐브", 1, 3000, "direct")]),
    cube3: L("cube3", "3인용 큐브", "🟪", "#a78bfa", [room("cube", "큐브", 3, 3000)]),
    cube5: L("cube5", "5인용 큐브", "🟩", "#4ade80", [room("cube", "큐브", 5, 3000)]),
    penthouse: L("penthouse", "펜트하우스", "🌇", "#f472b6", [room("ph", "펜트하우스", 5, 50000, "direct")], { foods: ["carrot_rest", "ricetower_rest"], entry: "paid" }),
    // 🐾 펫 숙소 / 🖼️ 프레임 숙소: only pet owners / players wearing a frame get in — 입장계기판 60% · with the matching effect too 85%
    // (not placed on any map by default — the admin adds them in ⚙️ 지역·맵 관리)
    pet_lodge: L("pet_lodge", "펫 숙소", "🐾", "#f59e0b", [room("room", "펫 룸", 4, 5000), room("suite", "펫 스위트", 1, 15000, "direct")], { needPet: true, chance: 0.6, comboChance: 0.85 }),
    frame_lodge: L("frame_lodge", "프레임 숙소", "🖼️", "#8b5cf6", [room("room", "프레임 룸", 4, 5000), room("suite", "갤러리 스위트", 1, 15000, "direct")], { needFrame: true, chance: 0.6, comboChance: 0.85 })
};
export const LODGE_LIST = Object.values(LODGES);
export const MAX_RESERVE = 3;
// 🏪 a Self-Business owner's own free room on the map of their business (the whole season · random door)
export const OWNER_ROOM = { id: "owner_room", name: "오너 하우스", emoji: "🔑", color: "#c084fc", rooms: [room("owner", "오너 전용 방", 1, 0, "direct")], reserve: false, entry: "random", fee: 0, owner: true };
export const LODGE_HOME = {
    hotel: ["riches", "lucky", "downtown", "sky_casino"], house: ["gamblers", "seaside"], hideout: ["noluck", "nightmare"], cave: ["underground", "dungeon", "blackout"],
    ghost_capsule: ["ghost", "graveyard"], steel_capsule: ["cosmic", "space_center"], magic_capsule: ["magic"], water_house: ["bubble", "deepsea_casino"], igloo: ["igloo"],
    space_capsule: ["spacetown", "star_sky"], condo: ["wealthy"], nest_house: ["wingers"], angel_house: ["dove"], tree_house: ["emo_forest"], free_shelter: ["beggar_shelter", "plaza"],
    cube1: ["combo_town"], cube3: ["odd_casino"], cube5: ["rtp_town"], penthouse: ["diamond_casino", "highroller"]
};

// ---------------------------------------------------------------- default placement on the maps (data/mapAdmin.js runs this
// before it keeps the defaults, so the admin's ↺ 기본값 brings these back)
export function applyLifeDefaults(locations) {
    const NO = l => l.region === "survival" || l.kidnap;
    for (const l of locations) {
        if (NO(l)) continue;
        const food = Object.entries(FOOD_HOME).filter(([, ids]) => ids.includes(l.id)).map(([k]) => ({ k }));
        // every map has something to eat: a mini deli where nothing else was placed (not on the bare / stuck maps)
        if (!food.length && !l.bare && !l.stuck && !(l.id === "stuck_casino")) food.push({ k: "mini_deli" });
        if (l.food === undefined) l.food = food;
        if (l.lodge === undefined) l.lodge = Object.entries(LODGE_HOME).filter(([, ids]) => ids.includes(l.id)).map(([k]) => ({ k }));
    }
}

// ---------------------------------------------------------------- 🎓 school grades (employment)
// "MJ Univ." / "MJ University" → "mjuniv" (the player list writes "Univ.")
const sch = s => String(s || "").toLowerCase().replace(/university/g, "univ").replace(/[^a-z]/g, "");
export function schoolGrade(school) {
    const k = sch(school);
    if (!k || k.includes("nodegree") || k.includes("highschool")) return "F";
    if (k.includes("cyber")) return "D";                                   // Dungtong / MJ / Polynesia Cyber Univ.
    if (/^mjuniv|hyhgfilm|hyghfilm|hyhguniv|hyghuniv/.test(k)) return "A+"; // MJ Univ. · HYHG Film School · HYHG Univ.
    if (/polynesiauniv|^emouniv|bosongiuniv/.test(k)) return "A";
    if (/groundtown|foggynation|kriminal|rainbow|^skyuniv/.test(k)) return "B";
    if (/osan|dungtong/.test(k)) return "C";
    return "F";
}
export const GRADE_ORDER = ["A+", "A", "B", "C", "D", "F"];

// ---------------------------------------------------------------- 🏢 companies (employment corner)
// stage kinds: "score" (HYHG 1st: ≥100 points) · "chance" · "test" (Arizal Tech Test)
// guarantee: "all" (every stage keeps at least 1) · "final2" (Arizal: the last stage keeps 1 when ≥ 2 reached it) · null
// fireOver: fired when a season ends with a rank worse than TOP N · fullFire: when the staff is full, this many random ones go
// promoTop / promoAdd (max 3) · mgrTop / mgrPay: manager (salary fixed)
export const APPLY_MAX = 5, APPLY_PER_SEASON = 2;
export const COMPANIES = {
    hyhg: { id: "hyhg", warnAvg: 15, name: "HYHG Corp.", emoji: "🏙️", color: "#0ea5e9", cap: 20, perSeason: 1, fee: 5000, pay: 20000, pts: 3,
        stages: ["score", "chance", "chance"], guarantee: "all", fireOver: 17, fullFire: 1, promoTop: 6, promoAdd: 5000, mgrTop: 2, mgrPay: 50000,
        gifts: [{ item: "flu_cure" }, { item: "hp_50" }, { item: "mission_pass" }], giftOne: true, pantry: true, hotelOff: 0.2,
        reqText: "이모몬스터 1마리 이상 · NPC 랜드 / Difficult Land 맵 3곳 이상 체험 · 지원료 5,000G (취소 불가)",
        perks: ["매 라운드 급여 20,000G + 3P", "입사선물: 감기치료제 / HP+50약 / 미션완료권 중 1개", "라운드당 HYHG Pantry 1회 무료 (입장 60%)", "호텔 일반 객실 · 스위트룸 20% 할인"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 6마다 호봉 +5,000G (최대 3번) · 👔 매니저 (50,000G)는 진급 신청으로" },
    gm: { id: "gm", warnAvg: 16, name: "General Motors", emoji: "🚗", color: "#2563eb", cap: 20, perSeason: 1, fee: 3000, pay: 15000, pts: 1,
        stages: ["chance", "chance", "chance"], guarantee: "all", fireOver: 15, fullFire: 1, promoTop: 10, promoAdd: 3000, mgrTop: 3, mgrPay: 35000,
        gifts: [{ emo: "ITEM003" }, { item: "hp_10" }, { emo: "EMO_HP10" }], giftOne: true, pantry: true,
        reqText: "카지노 랜드 1 · 2 맵 5곳 이상 체험 · 지원료 3,000G (취소 불가)",
        perks: ["매 라운드 급여 15,000G + 1P", "입사선물: Hyper Ball / HP+10약 / 이모몬스터 HP+10약 중 1개", "라운드당 HYHG Pantry 1회 무료 (입장 60%)"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +3,000G (최대 3번) · 👔 매니저 (35,000G)는 진급 신청으로" },
    arizal: { id: "arizal", warnAvg: 16, name: "Arizal Tech", emoji: "🛰️", color: "#7c3aed", cap: 15, perSeason: 1, fee: 3000, pay: 12000, pts: 1,
        stages: ["chance", "test", "chance"], guarantee: "final2", fireOver: 13, fullFire: 1, promoTop: 10, promoAdd: 2500, mgrTop: 3, mgrPay: 30000,
        gifts: [{ gold: 5000 }], weaponOff: 0.01,
        reqText: "랜덤랜드 맵 3곳 이상 체험 · 지원료 3,000G (취소 불가)",
        perks: ["매 라운드 급여 12,000G + 1P", "입사선물: 상여금 5,000G", "모든 무기 상점 1% 추가 할인"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +2,500G (최대 3번) · 👔 매니저 (30,000G)는 진급 신청으로" },
    poly: { id: "poly", warnAvg: 16, name: "Poly Tech", emoji: "🔺", color: "#f97316", cap: 15, perSeason: 1, fee: 3000, pay: 12000, pts: 1,
        stages: ["chance", "chance"], guarantee: "all", fireOver: 13, fullFire: 1, promoTop: 10, promoAdd: 2500, mgrTop: 3, mgrPay: 30000,
        gifts: [{ item: "food_shapecookie" }, { item: "pass_poly" }],
        reqText: "지원료 3,000G (취소 불가)",
        perks: ["매 라운드 급여 12,000G + 1P", "입사선물: 도형쿠키 + Polynesia Casino 맵권"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +2,500G (최대 3번) · 👔 매니저 (30,000G)는 진급 신청으로" },
    robot: { id: "robot", warnAvg: 17, name: "Robot Call Center", emoji: "📞", color: "#64748b", cap: 30, perSeason: 2, fee: 1000, pay: 10000, pts: 0,
        stages: ["chance", "chance"], guarantee: "all", fireOver: 10, fullFire: 3, promoTop: 10, promoAdd: 1500, mgrTop: 6, mgrPay: 25000,
        gifts: [{ emo: "ITEM001", w: 30 }, { emo: "BALL_ROBOT", w: 10 }, { emo: "BALL_DUNG", w: 30 }, { emo: "BALL_REPEAT", w: 30 }], giftOne: true,
        reqText: "지원료 1,000G (취소 불가)",
        perks: ["매 라운드 급여 10,000G", "입사선물 (랜덤): 몬스터볼 / Robot 속성볼 (10%) / 똥볼 / Repeat Ball"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +1,500G (최대 3번) · 👔 매니저 (25,000G)는 진급 신청으로" },
    sparkle: { id: "sparkle", warnAvg: 17, name: "Sparkling Cleaners", emoji: "🧽", color: "#22d3ee", cap: 30, perSeason: 2, fee: 0, pay: 8000, pts: 0,
        stages: ["chance", "chance"], guarantee: "all", fireOver: 10, fullFire: 3, promoTop: 10, promoAdd: 1000, mgrTop: 6, mgrPay: 15000,
        gifts: [], reqText: "무료 지원 (취소 불가)",
        perks: ["매 라운드 급여 8,000G"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +1,000G (최대 3번) · 👔 매니저 (15,000G)는 진급 신청으로" },
    dungdung: { id: "dungdung", warnAvg: 18, name: "Dung Dung's", emoji: "💩", color: "#a16207", cap: 30, perSeason: 2, fee: 0, pay: 5000, pts: 0,
        stages: ["chance", "chance"], guarantee: "all", fireOver: 10, fullFire: 3, promoTop: 10, promoAdd: 500, mgrTop: 6, mgrPay: 10000,
        gifts: [], reqText: "무료 지원 (취소 불가)",
        perks: ["매 라운드 급여 5,000G"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +500G (최대 3번) · 👔 매니저 (10,000G)는 진급 신청으로" },
    // 🤲 Voluntary Inc. — free, instant result (30 s wait), up to 4 hires a season (at least 2 from the applicants)
    voluntary: { id: "voluntary", warnAvg: 19, name: "Voluntary Inc.", emoji: "🤲", color: "#16a34a", cap: 50, perSeason: 4, minPerSeason: 2, fee: 0, pay: 4000, pts: 0,
        instant: true, waitSec: 30, applyMax: 2, stages: ["chance"], guarantee: null, promoTop: 0, promoAdd: 0, mgrTop: 0, mgrPay: 12000,
        gifts: [], reqText: "무료 지원 (취소 불가) · 시즌당 최대 2회 지원 · 지원 후 30초 뒤 바로 결과 (대기 중 턴 종료 · 나가기 → 탈락)",
        perks: ["Voluntary 1~4팀 Worker 4,000G · 부매니저 8,000G · 총괄매니저 12,000G", "HR · 회계 · 비서팀 사원 6,000G · 매니저 10,000G", "청소부 3,000G (진급 없음)"],
        promoText: "⚠️ 경고 3회 → 해고 · 👔 Worker → 부매니저 → 총괄매니저 (진급 신청)" },
    // ✈️ Gamblers Airlines — 1차 비행테스트 (apply → a 30 s flappy-plane flight right away) · 2차 서류심사 · 3차 최종인터뷰
    //   up to 3 hires a season, at least 2 (guarantee "min2") · a crash death while flying pays 1,000,000G to the account
    airlines: { id: "airlines", warnAvg: 16, name: "Gamblers Airlines", emoji: "✈️", color: "#0284c7", cap: 50, perSeason: 3, minPerSeason: 2, fee: 4000, pay: 12000, pts: 0,
        stages: ["flight", "chance", "chance"], stageLabels: ["1차 비행테스트", "2차 서류심사", "3차 최종인터뷰"], guarantee: "min2", flightTest: true, crashPay: 1000000, rankPay: { sub: 16000, head: 22000, manager: 20000 },
        fireOver: 13, fullFire: 2, promoTop: 10, promoAdd: 2000, mgrTop: 3, mgrPay: 20000,
        gifts: [{ item: "umbrella_1" }],
        reqText: "🛂 여권 소지자 · ✈️ 비행기 이용 최소 1회 · 지원료 4,000G (취소 불가)",
        perks: ["매 라운드 급여 12,000G · 비행팀 부매니저 16,000G · 총괄매니저 22,000G · 기타 팀 매니저 20,000G", "✈️ 비행기 이용 중 추락 사망 시 사망보상금 1,000,000G (계좌 입금)", "입사선물: 🌂 1회용 우산", "통번역팀 국가별 직원은 그 나라 출신 · 귀화자 · 영주권자만"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 10마다 호봉 +2,000G (최대 3번) · 👔 승무원 → 부매니저 → 총괄매니저 (진급 신청)" },
    // 🎬 HYHG Films — 1차 서류심사 · 2차 면접 · 3차 최종 면접 (영화 출연자 10명과의 친밀도 합계 순)
    //   up to 2 hires a season, at least 1 · 영화배우팀 members get extra when a film they play in is watched
    hyhgfilms: { id: "hyhgfilms", warnAvg: 15, name: "HYHG Films", emoji: "🎬", color: "#facc15", cap: 30, perSeason: 2, minPerSeason: 1, fee: 5000, pay: 20000, pts: 2,
        stages: ["chance", "chance", "rank"], stageLabels: ["1차 서류심사", "2차 면접", "3차 최종 면접"], guarantee: "all",
        fireOver: 15, fullFire: 1, promoTop: 6, promoAdd: 5000, mgrTop: 2, mgrPay: 28000,
        gifts: [{ item: "flu_cure" }, { item: "hp_50" }, { item: "mission_pass" }], giftOne: true, pantry: true, hotelOff: 0.2, rankPay: { sub: 25000, head: 30000, manager: 28000 }, actorBonus: { staff: 1000, sub: 3000, manager: 5000 },
        reqText: "📼 비디오 3개 이상 보유 · 지원료 5,000G (취소 불가)",
        perks: ["매 라운드 급여 20,000G + 2P · 영화배우팀 부매니저 25,000G · 총괄매니저 30,000G · 기타 팀 매니저 28,000G", "입사선물: 감기치료제 / HP+50약 / 미션완료권 중 1개", "라운드당 HYHG Pantry 1회 무료 (입장 60%)", "호텔 일반 객실 · 스위트룸 20% 할인",
            "🎭 영화배우팀이 출연한 영화를 누군가 감상하면 추가 지급: 배우 1,000G · 부매니저 3,000G · 총괄매니저 5,000G"],
        promoText: "⚠️ 경고 3회 → 해고 · TOP 6마다 호봉 +5,000G (최대 3번) · 👔 매니저는 진급 신청으로 · HYHG Film School 출신 → 제작 / 디자인팀 · 배우 · 모델 · 엔터테이너 → 영화배우팀" }
};
export const COMPANY_LIST = Object.values(COMPANIES);
// 🗂️ org charts: under the 🤖 CEO, teams of 1 manager seat + staff seats (managers + staff = the company's 정원)
//   kind: mgmt 경영 · hr HR · acct 회계 · sec 비서 · work (콜센터 / 청소부 / 똥쓸이 n팀)
const TEAM = (id, name, emoji, staff, kind = id, extra = {}) => ({ id, name, emoji, staff, kind, ...extra });
const OFFICE = ([m, hr, ac, sec]) => [TEAM("mgmt", "경영팀", "📊", m), TEAM("hr", "HR팀", "🤝", hr), TEAM("acct", "회계팀", "🧮", ac), TEAM("sec", "비서팀", "💼", sec)];
const WORKS = (base, name, emoji) => [1, 2, 3, 4].map(i => TEAM(`${base}${i}`, `${name} ${i}팀`, emoji, 5, "work")).concat([TEAM("hr", "HR팀", "🤝", 1), TEAM("acct", "회계팀", "🧮", 1), TEAM("sec", "비서팀", "💼", 1)]);
export const ORG = {
    hyhg: OFFICE([4, 4, 4, 4]), gm: OFFICE([4, 4, 4, 4]), arizal: OFFICE([3, 3, 3, 2]), poly: OFFICE([3, 3, 3, 2]),
    robot: WORKS("call", "로봇콜센터", "📞"), sparkle: WORKS("clean", "청소부", "🧽"), dungdung: WORKS("dung", "똥쓸이", "💩"),
    // 🤲 Voluntary Inc.: 4 work teams (총괄매니저 1 · 부매니저 3 · Worker 7) + HR / 회계 / 비서 (매니저 1 · 사원 2) + 청소부 1 (no promotion)
    voluntary: [1, 2, 3, 4].map(i => TEAM(`vol${i}`, `Voluntary ${i}팀`, "🤲", 7, "work", { subs: 3, staffLabel: "Voluntary Worker", mgrLabel: "총괄매니저" }))
        .concat([TEAM("hr", "HR팀", "🤝", 2), TEAM("acct", "회계팀", "🧮", 2), TEAM("sec", "비서팀", "💼", 2), TEAM("clean", "청소부", "🧹", 1, "clean", { noMgr: true, noPromo: true, staffLabel: "청소부" })])
};
// ✈️ 통번역팀: one seat per country (citizens · naturalized · 영주권자 of that country only)
export const AIR_NATIONS = ["Emo World", "MJ World", "Polynesia", "Dung Town", "Ground Town", "Foggy Nation"];
ORG.airlines = [1, 2, 3].map(i => TEAM(`flight${i}`, `비행 ${i}팀`, "✈️", 6, "work", { subs: 3, staffLabel: "승무원", mgrLabel: "총괄매니저" }))
    .concat([TEAM("trans", "통번역팀", "🌐", AIR_NATIONS.length, "trans", { nations: AIR_NATIONS, staffLabel: "통번역 직원" }),
        TEAM("hr", "HR 팀", "🤝", 2), TEAM("acct", "회계 팀", "🧮", 2), TEAM("sec", "비서 팀", "💼", 2), TEAM("mgmt", "경영 팀", "📊", 2),
        TEAM("clean", "청소부", "🧹", 1, "clean", { noMgr: true, noPromo: true, staffLabel: "청소부" })]);
ORG.hyhgfilms = [TEAM("prod", "영화제작팀", "🎥", 3, "prod"), TEAM("design", "영화디자인팀", "🎨", 3, "design"),
    TEAM("actor", "영화배우팀", "🎭", 10, "actor", { subs: 2, staffLabel: "배우", mgrLabel: "총괄매니저" }),
    TEAM("acct", "회계팀", "🧮", 2), TEAM("sec", "비서팀", "💼", 2), TEAM("mgmt", "경영팀", "📊", 2)];
export const FILM_ACTOR_JOBS = ["actor", "actress", "model", "commercial model", "entertainer"];
export const CEO_NAME = { hyhg: "HYHG-X1", gm: "GM-Bot 9000", arizal: "ARZ-Prime", poly: "Poly-Tron", robot: "Call-Bot Alpha", sparkle: "Sparkle-Bot", dungdung: "Dung-Bot Mk.II", voluntary: "Robot CEO", airlines: "ROBOT CEO", hyhgfilms: "ROBOT CEO" };
// 🎯 in-company missions (one at a time, from the day of joining · deadline: before only 3 players are left in that season)
export const CO_MISSIONS = [
    { id: "maxi", emoji: "💎", text: "SLOT 게임으로 MAXI 이상 잭팟 획득하기" },
    { id: "casino8k", emoji: "🃏", text: "카지노게임으로 8,000G 이상 벌기", goal: 8000 },
    { id: "capture", emoji: "🔍", text: "{attr} 속성 이모몬스터 캡쳐하기" },
    { id: "spell", emoji: "🐝", text: "스펠링비 완성하기" },
    { id: "dead2", emoji: "☠️", text: "DEAD LAND 지역 맵 아무 곳이나 2회 체험하고 살아남기", goal: 2 },
    { id: "bonus5", emoji: "🎁", text: "SLOT 게임에서 5회 스핀 안에 보너스 터뜨리기", spins: 5 },
    { id: "big30k", emoji: "🤝", text: "SLOT 1,000G 베팅으로 30,000G 이상 벌기 + 도움주기 코너에서 {race} 종족 비시즌 참가자 도움주기", bet: 1000, win: 30000 },
    { id: "blank5", emoji: "🥚", text: "꽝캡슐 최소 5개 이상 팔기 (♻️ 꽝 캡슐 수거)", goal: 5 },
    { id: "arena2", emoji: "🏟️", text: "아레나에서 이모몬스터 배틀 최소 2번 이상 승리하기", goal: 2 },
    { id: "spet", emoji: "🐾", text: "특수펫 구입하여 장착하기" },
    { id: "f_kkomeal", emoji: "🍱", text: "푸드 코너에서 꼬밀 밀키트 구입하기", food: "kkomeal" },
    { id: "f_energy", emoji: "⚡", text: "푸드 코너에서 에너지드링크 구입하기", food: "energydrink" },
    { id: "f_burger", emoji: "🍔", text: "푸드 코너에서 버거샵 콤보세트 구입하기", food: "combo_burger" },
    { id: "rentw", emoji: "🏷️", text: "이모몬스터 Rent Shop에서 이모몬스터를 \"무기와 함께\" 최소 1회 대여하기" },
    { id: "casino5k", emoji: "🃏", text: "카지노게임 5회 안에 5,000G 이상 벌기 (카지노 손익 계산됨)", goal: 5000, plays: 5 },
    { id: "casino40k", emoji: "💰", text: "카지노게임에서 10,000G 베팅으로 40,000G 이상 벌기 (손익 계산 안 됨)", bet: 10000, win: 40000 },
    { id: "brands", emoji: "🎰", text: "모든 브랜드의 슬롯 게임을 최소 한 번씩 플레이하기" }
];
// ⚠️ firing (every company): 3 warnings → fired at once.
//   · a warning whenever a season ends with the player's average rank (seasons since joining) at warnAvg or worse
//   · a warning for every failed in-company mission (MISSION_ROUNDS rounds of play to finish each one — rounds while
//     eliminated / not playing don't count, the clock goes on when the player is back in a season)
export const WARN_MAX = 3, MISSION_ROUNDS = 3;
// 👔 promotion request: N missions done → 30% + bonuses (HR people with intimacy ≥ 10: +2% each). Never certain.
//   types: owns a monster of one of these attributes → +typeAdd · types2 → +types2Add · otherAdd: any other monster
//   bonus: job (career count ≥ n) · jp (slot jackpots of tier+ since joining ≥ n) · emoWin (arena / capture battles won since joining ≥ n)
//          jobs (똥쓸이 or 카지노청소부 ≥ n → +20, ≥ small → +5)
export const PROMO_BASE = 30, PROMO_HR_MIN = 10, PROMO_HR_ADD = 2;
export const PROMO = {
    hyhg: { need: 3, types: ["Mind", "Evil", "Fairy", "Space"], typeAdd: 20, bonus: { kind: "job", job: "secretary", n: 8, add: 20, label: "형용형근회사 비서" } },
    gm: { need: 3, types: ["Robot", "Steel", "Power"], typeAdd: 20, bonus: { kind: "jp", tier: "MAXI", n: 2, add: 20, label: "입사 후 슬롯 MAXI 보너스" } },
    arizal: { need: 3, types: ["Ghost", "Light", "Air", "Magic"], typeAdd: 20, bonus: { kind: "jp", tier: "MINOR", n: 6, add: 20, label: "입사 후 슬롯 MINOR 보너스" } },
    poly: { need: 3, types: ["Fire", "Electric", "Abnormal", "Ice", "Grass", "Bug"], typeAdd: 20, bonus: { kind: "jp", tier: "MINI", n: 10, add: 20, label: "입사 후 슬롯 MINI 보너스" } },
    robot: { need: 2, types: ["Robot", "Steel", "Power"], typeAdd: 20, types2: ["Water", "Fly", "Earth"], types2Add: 15, bonus: { kind: "emoWin", n: 2, add: 20, label: "입사 후 아레나 · Monster Capture 배틀 승리" } },
    sparkle: { need: 2, types: ["Normal", "Abnormal"], typeAdd: 20, otherAdd: 10, bonus: { kind: "jobs", jobs: ["dungsweep", "cleaner"], n: 10, add: 20, small: 5, smallAdd: 5, label: "똥쓸이 · 카지노청소부" } },
    dungdung: { need: 2, types: ["Grass", "Bug"], typeAdd: 20, otherAdd: 10, bonus: { kind: "emoWin", n: 2, add: 20, label: "입사 후 아레나 · Monster Capture 배틀 승리" } },
    voluntary: { need: 2, types: ["Angel"], typeAdd: 20, bonus: { kind: "job", job: "volunteer", n: 8, add: 20, label: "봉사활동 알바" } },
    airlines: { need: 3, types: ["Air", "Fly"], typeAdd: 20, bonus: { kind: "emoWin", n: 2, add: 20, label: "입사 후 아레나 · Monster Capture 배틀 승리" } },
    hyhgfilms: { need: 3, types: ["Magic", "Fairy", "Mind", "Light"], typeAdd: 20, bonus: { kind: "jp", tier: "MAXI", n: 1, add: 20, label: "입사 후 슬롯 MAXI 보너스" } }
};
// 💵 Voluntary Inc. pay by seat (other companies: C.pay · manager C.mgrPay)
export const SEAT_PAY = { voluntary: { work: { staff: 4000, sub: 8000, manager: 12000 }, office: { staff: 6000, manager: 10000 }, clean: { staff: 3000 } } };
export function seatPay(co, T, role) {
    const t = SEAT_PAY[co];
    if (!t || !T) return null;
    const row = T.kind === "work" ? t.work : T.kind === "clean" ? t.clean : t.office;
    return row?.[role] ?? row?.staff ?? null;
}
// 🤲 Voluntary Inc. application chance (%)
export const VOL_GRADE = { "A+": 10, A: 8, B: 7, C: 6, D: 5 };
export const VOL_JOBS = ["voluntary worker", "voluntary clerk", "voluntary work part-timer"];
// 👔 promotion request: 1 month after joining (and 1 month after a failed try)
export const PROMO_WAIT_DAYS = 30;
export const STAGE_LABEL = (co, i) => co.stageLabels?.[i] || (co.stages.length === 2 ? ["1차 서류심사", "최종 인터뷰"][i] : co.stages[i] === "test" ? "2차 Arizal Tech Test" : ["1차 서류심사", "2차 인터뷰", "3차 최종 인터뷰"][i]);
// ✈️ Gamblers Airlines 비행테스트: 30 s of flying without hitting anything
export const FLIGHT_TEST_SEC = 30;
// 🧪 Arizal Tech Test: 60 s, bets of 100~300G only, win 10,000G or more (wins added up)
export const ARIZAL_TEST = { sec: 60, min: 100, max: 300, goal: 10000 };

// ---------------------------------------------------------------- 🏦 bank additions
export const LOAN_ERASE = { id: "loan_erase", gold: 50000 };
export const ACCOUNT_PRODUCTS = [
    { id: "biz_benefit", name: "비즈니스 전용 계좌 혜택", emoji: "🏪", gold: 100000, rate: 0.05, every: 3, need: "biz", desc: "계좌를 Self-Business와 연동한 플레이어 전용 · 구입 즉시 3라운드마다 계좌에 5% 이자" },
    { id: "emp_benefit", name: "취업 전용 계좌 혜택", emoji: "💼", gold: 50000, rate: 0.03, every: 3, need: "emp", desc: "계좌를 취업 코너(회사 급여)와 연동한 플레이어 전용 · 구입 즉시 3라운드마다 계좌에 3% 이자" }
];
if (!ITEM_BY_ID.loan_erase) {
    const it = { id: "loan_erase", name: "대부기록 삭제권", emoji: "🧾", bank: true, desc: "대출을 못 갚았거나 갚았어도 남아 있는 대출 이용 기록을 삭제합니다. 계좌 개설 때 대출 심사의 영향을 받지 않습니다 (🎒 인벤토리에서 사용 · 계좌 신청 때 자동 사용)." };
    ITEMS.push(it); ITEM_BY_ID[it.id] = it;
}
