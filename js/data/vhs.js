// ================================================================ 📼 VHS — 동행 비디오 가게 · VHS Collection · 영화DB · 🎬 영화관
//   genres · ratings (띠) · brands (= 영화사) · the 37 shop kinds · the movie catalog:
//     • built-in movies (복덩이 사기단 …) + movies made in the admin generator (Store.vhs.movies)
//     (only movies the admin ordered — the game makes none up)
//   A movie a player buys is stored as a snapshot (game/vhs.js), so its cast never changes afterwards.
import { Store } from "../core/store.js";
import { COUNTRIES } from "./catalog.js";

export const GENRES = ["코미디", "액션", "판타지", "SF", "공포", "스릴러", "성인", "가족", "드라마", "로맨스", "뮤직", "어드벤처"];
export const GENRE_EMOJI = { 코미디: "🤣", 액션: "💥", 판타지: "🧚", SF: "🛸", 공포: "👻", 스릴러: "🔪", 성인: "💋", 가족: "👨‍👩‍👧", 드라마: "🎭", 로맨스: "💘", 뮤직: "🎵", 어드벤처: "🗺️" };

// 띠 = the age rating · age: index in AGE_ORDER the player needs at least
//   (빨간띠 · 불띠 · 이모띠 · 이모부띠 · HYHG띠 are all shown in red)
export const AGE_ORDER = ["Baby", "Young Adult", "Adult", "Middle-Aged", "Senior"];
export const RATINGS = [
    { id: "white", name: "흰띠", color: "#f8fafc", ink: "#111", age: 0 },
    { id: "green", name: "초록띠", color: "#22c55e", ink: "#fff", age: 0 },
    { id: "yellow", name: "노랑띠", color: "#facc15", ink: "#111", age: 1 },
    { id: "bam", name: "밤띠", color: "#7c4a1e", ink: "#fff", age: 1 },
    { id: "red", name: "빨간띠", color: "#dc2626", ink: "#fff", age: 1 },
    { id: "water", name: "물띠", color: "#0ea5e9", ink: "#fff", age: 2 },
    { id: "fire", name: "불띠", color: "#dc2626", ink: "#fff", age: 2 },
    { id: "flower", name: "꽃띠", color: "#ec4899", ink: "#fff", age: 2 },
    { id: "emo", name: "이모띠", color: "#dc2626", ink: "#fff", age: 3 },
    { id: "emobu", name: "이모부띠", color: "#dc2626", ink: "#fff", age: 3 },
    { id: "hyhg", name: "HYHG띠", color: "#dc2626", ink: "#fff", age: 4 }
];
export const RATING_BY_ID = Object.fromEntries(RATINGS.map(r => [r.id, r]));
export const ratingText = id => { const r = RATING_BY_ID[id]; return r ? `${r.name} · ${r.age === 0 ? "모든 연령" : AGE_ORDER[r.age] + "부터"}` : "-"; };
export const ageIndex = ageGroup => { const i = AGE_ORDER.findIndex(a => a.toLowerCase() === String(ageGroup || "").trim().toLowerCase()); return i < 0 ? 1 : i; };

// 영화사 = 비디오 브랜드 · only: a nation / genre / black-and-white the brand is limited to
export const BRANDS = [
    { id: "hyhg", name: "HYHG Film", logo: "HYHG", color: "#facc15", ink: "#111", shape: "crown" },
    { id: "bmovie", name: "B-Movie Entertainment", logo: "B·M", color: "#ef4444", ink: "#fff", shape: "star" },
    { id: "ghost", name: "Ghost Reels", logo: "GR", color: "#94a3b8", ink: "#0f172a", shape: "ghost", nation: "Foggy Nation" },
    { id: "mj", name: "MJ Films", logo: "MJ", color: "#a855f7", ink: "#fff", shape: "circle", nation: "MJ World" },
    { id: "dung", name: "Dung Films", logo: "DF", color: "#92400e", ink: "#fde68a", shape: "swirl", nation: "Dung Town" },
    { id: "ground", name: "Ground Cinema", logo: "GC", color: "#65a30d", ink: "#fff", shape: "ant", nation: "Ground Town" },
    { id: "emo", name: "Emo Screen", logo: "ES", color: "#ec4899", ink: "#fff", shape: "heart", nation: "Emo World" },
    { id: "poly", name: "Polycinema", logo: "PC", color: "#0ea5e9", ink: "#fff", shape: "wave", nation: "Polynesia" },
    { id: "bw", name: "Black & White", logo: "B&W", color: "#111827", ink: "#f9fafb", shape: "square", bw: true },
    { id: "jolja", name: "拙作 ENT", logo: "拙", color: "#78716c", ink: "#fff", shape: "square", note: "졸작영화 전문" },
    { id: "ppori", name: "뽀리", logo: "뽀리", color: "#f472b6", ink: "#fff", shape: "circle" },
    { id: "samsaek", name: "삼색시네마", logo: "三色", color: "#2563eb", ink: "#fff", shape: "tri" },
    { id: "goodfilm", name: "Good Film!", logo: "GF!", color: "#16a34a", ink: "#fff", shape: "star" },
    { id: "myeongjak", name: "명작시네마", logo: "名作", color: "#b45309", ink: "#fef3c7", shape: "crown", note: "명작 영화 전문" },
    { id: "moviescreen", name: "Movie Screen", logo: "MS", color: "#0f766e", ink: "#fff", shape: "square" },
    { id: "action123", name: "Action 123", logo: "A123", color: "#f97316", ink: "#111", shape: "bolt", genre: "액션" },
    { id: "kidz", name: "Kidz!", logo: "Kidz!", color: "#facc15", ink: "#1e3a8a", shape: "circle", genre: "가족" },
    { id: "adultfilms", name: "Adult Films", logo: "AF", color: "#be123c", ink: "#fff", shape: "heart", genre: "성인" },
    { id: "redlips", name: "Red Lips", logo: "💋", color: "#e11d48", ink: "#fff", shape: "lips", genre: "성인" },
    { id: "cinematheque", name: "Cinematheque", logo: "CQ", color: "#334155", ink: "#e2e8f0", shape: "square" },
    { id: "crazy", name: "Crazy Films", logo: "CRZ", color: "#84cc16", ink: "#111", shape: "star", genre: "코미디" },
    { id: "dodo", name: "Dodo Movie", logo: "dodo", color: "#38bdf8", ink: "#0c4a6e", shape: "circle" },
    { id: "rgb", name: "R.G.B Screen", logo: "RGB", color: "#111827", ink: "#fff", shape: "rgb" },
    { id: "spookies", name: "Spookies", logo: "👻", color: "#4c1d95", ink: "#e9d5ff", shape: "ghost", genre: "공포" }
];
export const BRAND_BY_ID = Object.fromEntries(BRANDS.map(b => [b.id, b]));

// ---------------------------------------------------------------- 🏪 the 37 shop kinds
//   genre: only that genre (null = all) · nation: only movies made there · stars: [min, max]
//   gear: needs that item (used up) · fee / feePts: entry fee · chance: random entry (0~1) · battle: win an EmoMon battle first
//   resident: citizens / naturalized / 영주권자 of `nation` walk in, others get `chance`
const S = (id, name, o) => ({ id, name, genre: null, nation: null, stars: [1, 7], ...o });
export const SHOP_KINDS = [
    S("basic", "Basic VHS", { stars: [1, 1] }),
    S("sky", "Sky VHS", { gear: "wings" }),
    S("bubble", "Bubble VHS", { gear: "oxygen" }),
    S("space", "Space VHS", { gear: "space_suit" }),
    S("funmovie", "Fun Movie", { genre: "코미디", stars: [1, 6], chance: 0.6 }),
    S("diamond", "Diamond VHS", { stars: [4, 7], feePts: 50 }),
    S("richs", "Rich's VHS", { stars: [3, 6], fee: 10000 }),
    S("battle", "Battle VHS", { stars: [5, 7], battle: true }),
    S("hyhg", "HYHG VHS", { stars: [3, 6], chance: 0.6 }),
    S("bmovie", "B-Movie VHS", { stars: [4, 7], chance: 0.6 }),
    S("horrormania", "Horror Mania", { genre: "공포", stars: [1, 3] }),
    S("vhsland", "VHS Land", { stars: [3, 7], chance: 0.6 }),
    S("vhsmania", "VHS Mania", { stars: [1, 3] }),
    S("rare", "Rare VHS", { stars: [4, 7], chance: 0.3 }),
    S("donghaeng", "同行 VHS", { stars: [4, 7], chance: 0.3 }),
    S("actionmania", "Action Mania", { genre: "액션", stars: [1, 3] }),
    S("thrillermania", "Thriller Mania", { genre: "스릴러", stars: [1, 3] }),
    S("dramamania", "Drama Mania", { genre: "드라마", stars: [1, 3] }),
    S("romancemania", "Romance Mania", { genre: "로맨스", stars: [1, 3] }),
    S("comedymania", "Comedy Mania", { genre: "코미디", stars: [1, 3] }),
    S("sfmania", "SF Mania", { genre: "SF", stars: [1, 3] }),
    S("fantasymania", "Fantasy Mania", { genre: "판타지", stars: [1, 3] }),
    S("adultmania", "Adult Mania", { genre: "성인", stars: [1, 3] }),
    S("musicalmania", "Music Mania", { genre: "뮤직", stars: [1, 3] }),
    S("familymania", "Family Mania", { genre: "가족", stars: [1, 3] }),
    S("horrorland", "Horror Land", { genre: "공포", stars: [4, 7], chance: 0.6 }),
    S("adultland", "Adult Land", { genre: "성인", stars: [4, 7], chance: 0.6 }),
    S("horrorparty", "Horror Party", { genre: "공포", chance: 0.5 }),
    S("actionland", "Action Land", { genre: "액션", stars: [4, 7], chance: 0.6 }),
    S("adultparty", "Adult Party", { genre: "성인", chance: 0.5 }),
    ...COUNTRIES.map(c => S("nat_" + c.toLowerCase().replace(/[^a-z]/g, ""), `${c} VHS`, { nation: c, stars: [1, 3], chance: 0.4, resident: true })),
    S("lgbtq", "LGBTQ Mania", { lgbtq: true }),
    S("oneworld", "One World VHS", {})
];
export const SHOP_BY_ID = Object.fromEntries(SHOP_KINDS.map(s => [s.id, s]));
export const shopRule = k => [
    k.genre ? `${GENRE_EMOJI[k.genre] || ""} ${k.genre} 장르` : k.lgbtq ? "🏳️‍🌈 LGBTQ 영화" : "모든 장르",
    k.nation ? `${k.nation} 제작` : "모든 국가",
    `희귀도 ★${k.stars[0]}${k.stars[1] !== k.stars[0] ? `~${k.stars[1]}` : ""}`
].join(" · ");
export const shopDoor = k => k.gear ? `${{ wings: "🪽 날개", oxygen: "🤿 산소통", space_suit: "🧑‍🚀 우주복" }[k.gear]} 필요 (입장할 때 1개 사용)`
    : k.fee ? `입장료 ${k.fee.toLocaleString()}G` : k.feePts ? `입장료 ${k.feePts}P`
    : k.battle ? "⚔ 랜덤 NPC 배틀러와 이모몬스터 대결 — 이겨야 입장 (HP · 질병은 그대로 남음)"
    : k.resident ? `${k.nation} 시민권자 · 귀화자 · 영주권자는 바로 입장, 아니면 ${Math.round(k.chance * 100)}% 확률`
    : k.chance ? `랜덤 입장 (승인 확률 ${Math.round(k.chance * 100)}%)` : "자유 입장";

// ---------------------------------------------------------------- 💰 prices (동행 Video Shop)
//   one 0~1 score decides both prices — the more, the dearer:
//     희귀도 ★1 → ★7 (40%) · 작품성 ★7 → ★1 (30%) · 장르 (15%): 뮤직·드라마·가족 < 판타지·SF·액션·어드벤처·스릴러·로맨스 < 코미디·공포·성인
//     · 등급 (15%): 흰띠 → HYHG띠
//   비디오 표지 꺼내기 500 ~ 10,000G · 비디오 구입 10,000 ~ 100,000G
//   (the dearest: ★7 rarity · ★1 quality · 코미디/공포/성인 · HYHG띠)
export const GENRE_TIER = { 뮤직: 0, 드라마: 0, 가족: 0, 판타지: 1, SF: 1, 액션: 1, 어드벤처: 1, 스릴러: 1, 로맨스: 1, 코미디: 2, 공포: 2, 성인: 2 };
export const COVER_FEE = [500, 10000];
export const BUY_PRICE = [10000, 100000];
const clamp7 = n => Math.min(7, Math.max(1, +n || 1));
export function priceScore(m) {
    const rare = (clamp7(m.stars) - 1) / 6;
    const bad = (7 - clamp7(m.quality || 7)) / 6;
    const genre = Math.max(0, ...(m.genres || []).map(g => GENRE_TIER[g] ?? 1)) / 2;
    const ri = RATINGS.findIndex(r => r.id === m.rating);
    const rating = Math.max(0, ri) / (RATINGS.length - 1);
    return rare * 0.4 + bad * 0.3 + genre * 0.15 + rating * 0.15;
}
const scaled = ([a, b], s, step) => Math.round((a + s * (b - a)) / step) * step;
export const coverFeeOf = m => scaled(COVER_FEE, priceScore(m), 100);
export const buyPriceOf = m => scaled(BUY_PRICE, priceScore(m), 1000);

// 🔑 영화DB: a movie's covers and film open only with its creator's code (null = no code set yet → stays locked)
export const CREATOR_CODES = { James: "2026", Dylan: "1234" };
// a changed code (🔁 코드 변경하기 on 영화DB) lives in Store.vhs.creatorCodes and wins over the default above
export const creatorCode = (who, saved) => saved?.[who] || CREATOR_CODES[who] || null;
export const creatorOf = m => m.creator || "James";
// 💀 Body Count: the cast members who die in the film (on screen or found dead off-screen) — ghosts, monsters and spirits are not counted
//   an entry is a role name, or { r: role, scene: "Scene 6 · 헛간", how: "how they died", off: true (Off Screen) } — listed in the order they die
const bcRole = e => typeof e === "string" ? e : e?.r;
export const bodyCountInfo = m => (m.bodyCount || []).map(e => {
    const c = m.cast.find(x => x.role === bcRole(e) || x.short === bcRole(e));
    return c ? { c, scene: e?.scene || "", how: e?.how || "", off: !!e?.off, shot: e?.shot || null } : null;   // shot: { bg } — a little screenshot of them beside the line
}).filter(Boolean);
export const bodyCountOf = m => bodyCountInfo(m).map(x => x.c);

// ---------------------------------------------------------------- seeded random
export function seeded(str) {
    let h = 2166136261;
    for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
// ---------------------------------------------------------------- 🖼️ cover style per brand (영화사)
//   중간표지 (spine): main = the big title ("ko" Korean, one vertical line · "en" the English title sideways)
//                     sub = the small title ("en" · "ko" Korean small · "row" Korean across in a small row · null = none)
//                     still = "none" · "small" (a small still) · "under" (a still under the Korean row) · band = the 띠 colour block
//   front / back: the brand's own default cover layout (a movie's own cover order — cover.front.layout / cover.back.layout — wins)
const BS = (band, main, sub, still, front, back) => ({ band, main, sub, still, front, back });
export const BRAND_STYLE = {
    hyhg: BS(1, "ko", "en", "small", "lineup", "stills4"),
    bmovie: BS(0, "en", "row", "under", "still", "still1"),
    ghost: BS(1, "ko", "en", "none", "spotlight", "stills2"),
    mj: BS(1, "ko", "en", "none", "stage", "strip3"),
    dung: BS(1, "ko", "en", "none", "pyramid", "stills2"),
    ground: BS(1, "ko", "en", "none", "lineup", "filmstrip"),
    emo: BS(1, "ko", "en", "none", "duo", "polaroid"),
    poly: BS(1, "ko", "en", "none", "hero", "stills3"),
    bw: BS(1, "ko", "en", "small", "frame", "filmstrip"),
    jolja: BS(0, "en", "row", "none", "panels", "still1"),
    ppori: BS(1, "ko", "en", "small", "hero", "stills4"),
    samsaek: BS(0, "ko", "en", "small", "split", "stills3"),
    goodfilm: BS(1, "ko", null, "small", "hero", "stills2"),
    myeongjak: BS(1, "ko", "en", "none", "frame", "text"),
    moviescreen: BS(1, "ko", "en", "small", "lineup", "stills4"),
    action123: BS(1, "ko", "en", "small", "split", "strip3"),
    kidz: BS(1, "ko", "en", "small", "pyramid", "polaroid"),
    adultfilms: BS(1, "ko", "en", "small", "duo", "stills2"),
    redlips: BS(1, "ko", "en", "small", "spotlight", "still1"),
    cinematheque: BS(0, "ko", null, "none", "frame", "polaroid"),
    crazy: BS(0, "ko", null, "small", "panels", "stills4"),
    dodo: BS(1, "en", "ko", "none", "hero", "strip3"),
    rgb: BS(0, "en", "ko", "none", "split", "filmstrip"),
    spookies: BS(0, "en", "ko", "none", "spotlight", "stills2")
};
export const brandStyle = id => BRAND_STYLE[id] || BRAND_STYLE.hyhg;
export const FRONT_LAYOUTS = [["", "영화사 기본"], ["lineup", "배우들 일렬"], ["hero", "주연 크게 + 조연"], ["duo", "주연 둘 마주보기"], ["still", "스틸컷 한 장"], ["spotlight", "스포트라이트"],
    ["stage", "무대 위"], ["pyramid", "피라미드"], ["frame", "액자"], ["panels", "만화 칸"], ["split", "대각선 분할"], ["money-burst", "돈뭉치 위 주연 + 뚫고 나온 배우들"], ["rocket", "날아온 로켓 위 주연 + 지켜보는 배우들"],
    ["concert", "공연장 무대 위 주연 전원"], ["barn", "촛불 들고 헛간 앞에 선 주연"], ["moon", "보름달을 뚫고 째려보는 빨간 눈 + 늑대 실루엣"], ["clawmoon", "보름달 뜬 숲 + 뚫고 나온 늑대손"], ["gunman", "총 든 주연 + 양옆 45° 스틸컷"]];
export const BACK_LAYOUTS = [["", "영화사 기본"], ["stills4", "스틸컷 4장"], ["stills3", "스틸컷 3장"], ["stills2", "스틸컷 2장"], ["still1", "스틸컷 1장 크게"], ["strip3", "가로 띠 3장"],
    ["filmstrip", "필름 스트립"], ["polaroid", "폴라로이드"], ["side3", "왼쪽 세로 스틸컷 3장"], ["text", "글 위주 (스틸컷 없음)"]];
export const STILL_N = { stills4: 4, stills3: 3, stills2: 2, still1: 1, strip3: 3, filmstrip: 3, polaroid: 2, side3: 3, text: 0 };

// ---------------------------------------------------------------- 😀 a line's mood (when the script doesn't say)
export function lineMood(text) {
    const t = String(text || "");
    if (/크크|ㅋㅋ|후후|흐흐/.test(t)) return "evil";
    if (/뭐야|당장|놓쳤|잡아|거기 서|사기꾼|이놈|비켜/.test(t)) return "angry";
    if (/헉|어\?|\?!|깜짝|세상에/.test(t)) return "shock";
    if (/튀어|도망|살려/.test(t)) return "scared";
    if (/…|ㅠ|흑/.test(t)) return "sad";
    if (/!!|~!|최고|좋아|역시/.test(t)) return "excited";
    if (/~/.test(t)) return "happy";
    if (/\?/.test(t)) return "shock";
    return "happy";
}
// what a line does with the body (when the script doesn't say)
export const lineAct = text => /튀어|도망|비켜|거기 서/.test(text) ? "run" : /!!/.test(text) ? "stomp" : /~/.test(text) ? "hop" : "talk";

// ---------------------------------------------------------------- players by name (the cast)
const findPid = nameKo => Store.allPlayers.find(p => p.name_ko === nameKo)?.id ?? null;

// ---------------------------------------------------------------- ⭐ built-in movie: 복덩이 사기단 (the admin's own idea · saved in the movie DB)
//   cast: { pid, ko: player name (kept for the record), role, part: lead | support | extra, nude?, look? (how they always look in the film, e.g. { outfit: "clothes" }) }
//   script: parts the 🎬 cinema plays (screens/vhs.js) — sec = seconds on screen
//   a scene: who (roles on screen) · cast { role: { expr, pose, hold, act } } (how they start) · lines [who, text, { expr, pose, hold, act }]
//            · nude (roles shown topless) · props · bg · fx
const fortuneSwindlers = () => {
    const P = n => findPid(n);
    const HENRY = "Henry", JUSTIN = "Justin", JACK = "Jack, the Gang Boss", PAUL = "Paul, the Gangster", LILY = "Lily", TAXI = "Taxi Driver", BABE = "Jack's Babe", BANKER = "Banker";
    return {
        id: "m_fortune_swindlers", builtin: true,
        en: "Fortune Swindlers", ko: "복덩이 사기단",
        brand: "hyhg", nation: "Emo World", date: "0-02-14", creator: "James", stock: { maps: 105, shops: 195, spread: true }, bodyCount: [],
        genres: ["코미디"], rating: "water", stars: 1, quality: 6, lgbtq: false,
        cast: [
            { ko: "짱구", pid: P("짱구"), role: HENRY, part: "lead" },
            { ko: "스마일", pid: P("스마일"), role: JUSTIN, part: "lead" },
            { ko: "남자이모", pid: P("남자이모"), role: JACK, short: "Jack", part: "support" },
            { ko: "힘쎈이", pid: P("힘쎈이"), role: PAUL, short: "Paul", part: "support" },
            { ko: "행복이모", pid: P("행복이모"), role: LILY, part: "support" },
            { ko: "보라곰돌이", pid: P("보라곰돌이"), role: TAXI, part: "extra" },
            { ko: "완전에로년덩이", pid: P("완전에로년덩이"), role: BABE, part: "extra", nude: true },
            { ko: "똥멜론", pid: P("똥멜론"), role: BANKER, part: "extra" }
        ],
        plot: "사고만 치고 다니는 두 친구 Henry와 Justin이 우연히 범죄에 휘말리게 되면서 벌어지는 대소동.",
        tagline: "이들이 나타나면 온 세상 배꼽이 뒤집어 진다!!",
        music: "comic",
        cover: {
            // 중간표지 · 앞표지: the movie's own picture (Henry · Justin run off with bags of money · Paul · Lily · Jack burst out of the pile behind)
            spine: { font: "comic", picStill: { src: "images/movies/fortune_swindlers_front.jpg", size: [1024, 1024], box: [0.06, 0.12, 0.98, 0.96] } },
            front: { layout: "picture", picture: "images/movies/fortune_swindlers_front.jpg", bg: "#1f3a1c",
                // (before: Henry · Justin on a bed of money bundles — Paul · Jack · Lily bursting out of the money)
                was: "money-burst",
                main: [{ r: HENRY, expr: "excited", pose: "both", hold: "money" }, { r: JUSTIN, expr: "excited", pose: "wave", hold: "money" }],
                back: [{ r: PAUL, expr: "annoyed", pose: "point", hold: "gun" }, { r: LILY, expr: "annoyed", pose: "hips" }, { r: JACK, expr: "angry", pose: "point", hold: "gun" }] },
            // 뒷표지: 4 stills made again for the cover
            back: { layout: "stills4", stills: [
                { bg: "street", props: ["🧦"], cap: "오늘만 특가!", who: [{ r: JUSTIN, expr: "excited", pose: "wave", hold: "sock" }, { r: HENRY, expr: "smug", pose: "point" }, { r: LILY, expr: "love", pose: "hips" }] },
                { bg: "bank", props: ["💰"], cap: "오늘도 한껀 했다!", who: [{ r: BANKER, expr: "happy", pose: "down" }, { r: JUSTIN, expr: "evil", hold: "money" }, { r: HENRY, expr: "excited", pose: "both" }] },
                { bg: "street", props: ["💎"], cap: "헉! 금은보화가!!", who: [{ r: JUSTIN, expr: "shock", hold: "bag" }, { r: HENRY, expr: "shock", pose: "shrug" }] },
                { bg: "taxi", props: ["🚕"], cap: "아무 곳이나요~!!", who: [{ r: TAXI, expr: "happy", pose: "down" }, { r: JUSTIN, expr: "excited", pose: "wave" }, { r: HENRY, expr: "excited", pose: "both" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 8, style: "comic" },
            { k: "cast", sec: 7, parts: ["lead", "support"] },
            { k: "scene", n: 1, place: "거리 · 양말 노점", music: "market", sec: 12, bg: "street", props: ["🧦", "🧦"], who: [JUSTIN, HENRY, LILY],
                cast: { [JUSTIN]: { hold: "sock" }, [LILY]: { expr: "happy" } },
                lines: [
                    [JUSTIN, "자자~ 오늘만 특가! 세상에서 제일 부드러운 양말이 왔어요!", { expr: "excited", pose: "wave", hold: "sock", act: "hop" }],
                    [LILY, "어머, 이 양말 얼마예요?", { expr: "love", pose: "hips" }],
                    [HENRY, "100,000G입니다! 최고급 양말이에요, 손님!", { expr: "smug", pose: "point" }],
                    [LILY, "좋아요, 살게요!", { expr: "excited", pose: "both", act: "hop" }]] },
            { k: "scene", n: 2, place: "거리 · 추격", music: "chase", sec: 9, bg: "street", props: ["📱"], who: [LILY, JUSTIN, HENRY], fx: "chase",
                lines: [
                    [LILY, "(검색 중…) 뭐야? 10,000G짜리잖아?!", { expr: "shock", hold: "phone" }],
                    [LILY, "이 사기꾼들아!! 거기 서!!", { expr: "angry", pose: "point", act: "stomp" }],
                    [HENRY, "튀어!!", { expr: "scared", pose: "both", act: "run" }]] },
            { k: "scene", n: 3, place: "은행", music: "lounge", sec: 9, bg: "bank", props: ["💰"], who: [JUSTIN, HENRY, BANKER],
                lines: [
                    [BANKER, "어서 오세요~ 100,000G 출금 도와드릴게요.", { expr: "happy", pose: "wave" }],
                    [JUSTIN, "오늘도 한껀 했다!", { expr: "excited", hold: "money", act: "hop" }],
                    [HENRY, "크크크, 역시 우리야!", { expr: "evil", pose: "hips" }]] },
            { k: "scene", n: 4, place: "뒷골목", music: "mystery", sec: 10, bg: "street", props: ["💼", "💎"], who: [JUSTIN, HENRY], fx: "sparkle",
                lines: [
                    [JUSTIN, "어? 이거 누가 떨어뜨린 돈가방인데…?", { expr: "shock", pose: "point" }],
                    [HENRY, "헉! 금은보화가 가득해!!", { expr: "shock", pose: "shrug", act: "jump" }],
                    [JUSTIN, "일단 들고 튀자!", { expr: "evil", hold: "bag", act: "run" }]] },
            // 아지트: Jack's Babe dances topless, shaking her chest, the whole scene
            { k: "scene", n: 5, place: "갱단 아지트", music: "club", sec: 11, bg: "hideout", props: ["🍾"], who: [JACK, BABE, PAUL], nude: [BABE], fx: "music",
                cast: { [BABE]: { expr: "wink", pose: "both", act: "dance" }, [JACK]: { expr: "cool", pose: "hips" } },
                lines: [
                    [PAUL, "보스… 돈가방이 없어졌습니다.", { expr: "scared", pose: "shrug", act: "shake" }],
                    [JACK, "뭐야?! 당장 그 돈가방 찾아와!!", { expr: "angry", pose: "point", hold: "gun", act: "stomp" }]] },
            { k: "scene", n: 6, place: "은행 앞", music: "noir", sec: 10, bg: "bank", who: [PAUL, LILY],
                lines: [
                    [PAUL, "이봐, 혹시 돈가방 든 놈들 못 봤어?", { expr: "annoyed", pose: "point", hold: "gun" }],
                    [LILY, "봤죠! 양말 파는 사기꾼 둘이요. 하나는 웃는 얼굴, 하나는 짱구 머리!", { expr: "angry", pose: "point", act: "stomp" }]] },
            { k: "scene", n: 7, place: "거리 · 대추격", music: "action", sec: 13, bg: "street", props: ["🚕", "💸", "💸", "💸"], who: [JUSTIN, HENRY, JACK, PAUL], fx: "money",
                cast: { [JACK]: { hold: "gun" }, [PAUL]: { hold: "gun" } },
                lines: [
                    [JACK, "저기 있다! 잡아!!", { expr: "angry", pose: "point", hold: "gun", act: "stomp" }],
                    [JUSTIN, "택시!! 그리고… 받아라~!", { expr: "excited", pose: "both", hold: "money", act: "jump" }],
                    [PAUL, "돈이다!! 비켜, 비켜!!", { expr: "love", pose: "both", act: "run" }],
                    [JACK, "놓쳤잖아!!", { expr: "angry", pose: "shrug", hold: "gun", act: "stomp" }]] },
            { k: "scene", n: 8, place: "거리 · 돈벼락", music: "happy", sec: 8, bg: "street", props: ["💸"], who: [LILY, HENRY], fx: "money",
                lines: [
                    [LILY, "어머, 하늘에서 돈이…!", { expr: "love", pose: "both", act: "hop" }],
                    [HENRY, "저희 더 이상 당신에게 빚 없어요~!", { expr: "tongue", pose: "wave", act: "hop" }]] },
            { k: "scene", n: 9, place: "택시 안", music: "road", sec: 10, bg: "taxi", props: ["🚕"], who: [TAXI, JUSTIN, HENRY],
                lines: [
                    [TAXI, "어디로 모실까요?", { expr: "happy", pose: "down" }],
                    [JUSTIN, "아무 곳이나요~!!", { expr: "excited", pose: "both", act: "hop" }],
                    [HENRY, "저희가 한 껀 또 했잖아요~!!", { expr: "excited", pose: "both", hold: "money", act: "jump" }]] },
            { k: "end", sec: 9, text: "The End", credits: true, music: "victory" }
        ]
    };
};

// ---------------------------------------------------------------- ⭐ built-in movie: 말하는 초콜릿 (Hello Baby · the admin's own idea)
//   music: audio/movies/hello_baby_theme_1.mp3 (title · cast · Tim's dream) · hello_baby_theme_2.mp3 (무도회장)
//   scene extras: dark (lights off) · line meta light "on"/"off" · music · set { role: { expr, act, nude, outfit, gone } } · to (aimed at)
const THEME1 = "audio/movies/hello_baby_theme_1.mp3", THEME2 = "audio/movies/hello_baby_theme_2.mp3";
const helloBaby = () => {
    const P = n => findPid(n);
    const VICKY = "Vicky", TIM = "Tim", JANE = "Jane", ANGELA = "Angela", BRANDON = "Brandon", RADIO = "Radio Boy",
        DG1 = "Tim's Dream Girl #1", DG2 = "Tim's Dream Girl #2", DG3 = "Tim's Dream Girl #3", SG1 = "Shower Girl #1", SG2 = "Shower Girl #2";
    return {
        id: "m_hello_baby", builtin: true,
        en: "Hello Baby", ko: "말하는 초콜릿",
        brand: "redlips", nation: "Emo World", date: "78-03-29", creator: "James", stock: { maps: 5, shops: 10 }, bodyCount: [],
        genres: ["코미디"], rating: "flower", stars: 6, quality: 1, lgbtq: false,
        cast: [
            { ko: "헬로토끼", pid: P("헬로토끼"), role: VICKY, part: "lead", nude: true },
            { ko: "매력철철이모부", pid: P("매력철철이모부"), role: TIM, part: "lead", sexy: true },
            { ko: "박세미", pid: P("박세미"), role: JANE, part: "support", sexy: true },
            { ko: "네미시스토끼", pid: P("네미시스토끼"), role: ANGELA, part: "support", nude: true },
            { ko: "케인이모부", pid: P("케인이모부"), role: BRANDON, part: "support" },
            { ko: "간지나는개미", pid: P("간지나는개미"), role: RADIO, part: "extra" },
            { ko: "누글이모", pid: P("누글이모"), role: DG1, part: "extra", nude: true },
            { ko: "완전에로년덩이", pid: P("완전에로년덩이"), role: DG2, part: "extra", nude: true },
            { ko: "메르베쟈토토", pid: P("메르베쟈토토"), role: DG3, part: "extra", nude: true },
            { ko: "언니야개미", pid: P("언니야개미"), role: SG1, part: "extra", nude: true },
            { ko: "미니마니모", pid: P("미니마니모"), role: SG2, part: "extra" }
        ],
        plot: "아리따운 시골 처녀가 도시에 상경하면서 벌어지는 화끈하고 재미난 사건들.",
        tagline: "",
        music: "smooth",
        cover: {
            // 📷 the admin's own cover picture (뒷표지 | 중간표지 | 앞표지) — the drawn cover below is kept only as a fallback
            //   the ★ printed at the foot of the spine is painted over with a plain piece of the spine
            whole: { src: "images/movies/hello_baby_cover.webp", back: [0, 0, 0.434, 1], spine: [0.434, 0, 0.577, 1], front: [0.577, 0, 1, 1],
                patch: [{ at: [0.1, 0.918, 0.9, 0.968], from: [0.45, 0.755, 0.56, 0.79] }],
                // 🩹 the printed mistakes: the label over the photo (gone) · 매력철철이모부 · 네미시스토끼
                size: [1687, 932],
                fix: [
                    { at: [0.246, 0.023, 0.413, 0.079], from: [0.081, 0.023, 0.246, 0.079] },
                    { at: [0.083, 0.49, 0.415, 0.528], from: [0.14, 0.664, 0.41, 0.7], text: "헬로토끼 (Vicky), 매력철철이모부 (Tim)", fs: 27, x: 4, tw: 473 },
                    { at: [0.083, 0.536, 0.415, 0.574], from: [0.14, 0.71, 0.41, 0.746], text: "박세미 (Jane), 네미시스토끼 (Angela), 케인이", fs: 27, x: 4, tw: 547 },
                    { at: [0.762, 0.038, 0.99, 0.088], from: [0.65, 0.038, 0.75, 0.088], text: "주연: 헬로토끼, 매력철철이모부", fs: 30, x: 10, tw: 363 }
                ] },
            // 중간표지: logo · 구름 글씨 Korean title · the English title small — nothing else
            spine: { font: "cloud", still: false, band: false },
            // 앞표지: Vicky rides a big rocket into the campus, lovely · small in the campus: Tim (hearts in his eyes) · Jane (angry)
            front: { layout: "rocket", bg: "#f9a8d4",
                main: [{ r: VICKY, expr: "love", pose: "wave" }],
                back: [{ r: TIM, expr: "love", pose: "both" }, { r: JANE, expr: "angry", pose: "hips" }] },
            // 뒷표지: the shower scene (steam · every chest under a mosaic)
            back: { layout: "still1", stills: [
                { bg: "shower", fx: "steam", mosaic: true, cap: "여자샤워실의 비밀 수다",
                    who: [{ r: SG1, expr: "annoyed", pose: "point", nude: true }, { r: VICKY, expr: "shy", nude: true }, { r: ANGELA, expr: "excited", pose: "both", nude: true }, { r: SG2, expr: "scared", pose: "shrug" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 4 },
            // 핑크빛 화면 · 날아다니는 로켓 · 영어 원제 → 입술 자국 → 한글 제목 (Theme 1)
            { k: "title", sec: 8, style: "rockets", font: "cloud", music: THEME1 },
            { k: "cast", sec: 8, parts: ["lead", "support"] },
            // Scene 1 · 대학교
            { k: "scene", n: 1, place: "대학교", music: "campus", sec: 13, bg: "campus", who: [VICKY, ANGELA], props: ["🏫"],
                cast: { [VICKY]: { expr: "excited", hold: "bag" } },
                lines: [
                    [VICKY, "와~ 여기가 도시의 대학교구나! 건물이 하늘까지 닿겠어~", { expr: "excited", pose: "both", act: "hop" }],
                    [ANGELA, "안녕! 나는 Angela야. 너 새로 왔구나?", { expr: "happy", pose: "wave", to: VICKY }],
                    [VICKY, "응, 시골에서 어제 막 올라왔어. 지하철은 너무 신기한데… 길을 잃을까 봐 걱정이야.", { expr: "sweat", pose: "shrug" }],
                    [ANGELA, "걱정 마~ 내가 다 알려줄게!", { expr: "wink", pose: "point", to: VICKY }]] },
            // Scene 2 · Tim의 방 — 불 꺼진 방, 잠든 Tim
            { k: "scene", n: 2, place: "Tim의 방", music: "lullaby", sec: 6, bg: "room", dark: true, who: [TIM], props: ["💤"],
                cast: { [TIM]: { expr: "sleepy", act: "sleep" } },
                lines: [["", "불 꺼진 방… 혈기왕성 청년 Tim이 잠이 들어 꿈을 꾸는데…"]] },
            // 꿈: 커튼을 치자 안개가 걷히고, Dream Girl 3명이 락음악에 맞춰 몸을 흔든다 (Theme 1)
            { k: "scene", n: 2, place: "Tim의 방 · 꿈속", sec: 14, bg: "room", fx: "fog", music: THEME1, who: [DG1, DG2, TIM, DG3], nude: [DG1, DG2, DG3], props: ["🎸", "🤘", "🎸"],
                cast: { [DG1]: { expr: "wink", pose: "both", act: "dance" }, [DG2]: { expr: "love", pose: "both", act: "dance" }, [DG3]: { expr: "wink", pose: "wave", act: "dance" }, [TIM]: { expr: "love", pose: "both" } },
                lines: [
                    [TIM, "어디 보자… (커튼을 촤악!)", { expr: "excited", pose: "both", act: "hop" }],
                    ["", "안개가 걷히고 락 음악이 쾅쾅! 요염한 Dream Girl들이 몸을 흔든다~"],
                    [DG1, "Tim~ 우리랑 놀자~", { expr: "wink", pose: "wave", act: "dance" }],
                    [TIM, "우와… 여기가 천국이구나!!", { expr: "love", pose: "both", act: "jump" }]] },
            // 방불이 켜지고 Jane의 호통 → 비키니 자랑
            { k: "scene", n: 2, place: "Tim의 방", music: "comic", sec: 14, bg: "room", dark: true, who: [TIM, JANE],
                cast: { [TIM]: { expr: "love", act: "sleep" }, [JANE]: { expr: "angry", pose: "hips" } },
                lines: [
                    [JANE, "Tim!!! 당장 일어나!!", { light: "on", expr: "angry", pose: "point", act: "stomp", to: TIM, set: { [TIM]: { expr: "shock", act: "shake" } } }],
                    [TIM, "헉! 자기야… 언제 왔어?", { expr: "sweat", pose: "shrug" }],
                    [JANE, "너 지금 야한 꿈 꿨지? 얼굴에 다 써 있어!", { expr: "annoyed", pose: "point", to: TIM, set: { [TIM]: { expr: "sweat", act: "" } } }],
                    [JANE, "흥, 그럼 이거 봐봐~ 어제 산 비키니야!", { expr: "smug", pose: "wave", hold: "bikini", act: "hop" }],
                    [TIM, "오오… 꿈보다 낫네~!", { expr: "love", pose: "both", act: "hop" }]] },
            // 방불이 다시 꺼진 채로, Tim과 Jane이 사랑을 나눈다
            { k: "scene", n: 2, place: "Tim의 방", music: "romance", sec: 8, bg: "room", dark: true, fx: "hearts", who: [TIM, JANE],
                cast: { [TIM]: { expr: "love", act: "kiss" }, [JANE]: { expr: "love", act: "kiss" } },
                lines: [
                    ["", "방 불이 다시 꺼지고… Tim과 Jane은 사랑을 나눈다 ♥"],
                    [JANE, "사랑해, Tim~", { expr: "love", act: "kiss", to: TIM }]] },
            // Scene 3 · 대학교 — 수업을 마친 Vicky와 Angela, Tim과 Brandon을 마주친다
            { k: "scene", n: 3, place: "대학교", music: "happy", sec: 10, bg: "campus", who: [VICKY, ANGELA, TIM, BRANDON],
                cast: { [ANGELA]: { hold: "book" }, [VICKY]: { hold: "book", expr: "shy" } },
                lines: [
                    [ANGELA, "휴~ 드디어 수업 끝!", { expr: "happy", pose: "wave", hold: "book" }],
                    [TIM, "Brandon, 저기 저 예쁘고 순해 보이는 여자는 누구야?", { expr: "love", pose: "point", to: VICKY }],
                    [BRANDON, "아~ 시골에서 온 신입생이래.", { expr: "smug", pose: "hips" }],
                    [VICKY, "(소곤) Angela… 저 남자가 자꾸 우리 쪽을 봐…", { expr: "shy", hold: "book" }]] },
            // Jane 등장 — Vicky에게 망신을 준다
            { k: "scene", n: 3, place: "대학교", music: "bitchy", sec: 10, bg: "campus", who: [JANE, VICKY, ANGELA, TIM],
                cast: { [JANE]: { expr: "annoyed", pose: "hips" }, [TIM]: { expr: "sweat" }, [VICKY]: { hold: "book", expr: "shy" } },
                lines: [
                    [JANE, "Tim, 지금 누굴 그렇게 쳐다봐?", { expr: "annoyed", pose: "hips", to: TIM }],
                    [JANE, "어머, 너 시골에서 왔다며? 옷차림이 왜 이러니? 촌스러워~", { expr: "roll", pose: "point", act: "stomp", to: VICKY, set: { [VICKY]: { expr: "cry", act: "shake" } } }],
                    [VICKY, "흑…", { expr: "cry", hold: "book" }],
                    [ANGELA, "너무하잖아, Jane!", { expr: "angry", pose: "point", to: JANE, act: "stomp" }]] },
            // Scene 4 · 여자샤워실 — 김이 모락모락, 상반신 노출 (미니마니모는 노출 없음)
            { k: "scene", n: 4, place: "여자샤워실", music: "bubbly", sec: 16, bg: "shower", fx: "steam", who: [SG1, VICKY, ANGELA, SG2], nude: [SG1, VICKY, ANGELA], props: ["🚿", "🧼", "🚿"],
                cast: { [VICKY]: { expr: "shy" }, [SG2]: { expr: "happy" } },
                lines: [
                    [VICKY, "Angela… 사실 나 Tim한테 관심이 생겼어.", { expr: "shy", to: ANGELA }],
                    [ANGELA, "정말?! 깜짝이야~ 잘 해봐, 응원할게!", { expr: "excited", pose: "both", act: "hop", to: VICKY }],
                    [SG1, "얘, Tim 여친 Jane 알지? 성격이 아주 못됐어. 조심해!", { expr: "annoyed", pose: "point", to: VICKY }],
                    [SG2, "맞아 맞아, 걔 진짜 무서워~", { expr: "scared", pose: "shrug", act: "shake" }]] },
            // Scene 5 · 대학교 — Tim의 고백과 키스, 몰래 본 Jane
            { k: "scene", n: 5, place: "대학교", music: "romance", sec: 13, bg: "campus", fx: "hearts", who: [JANE, TIM, VICKY],
                cast: { [JANE]: { expr: "angry", act: "sneak" }, [VICKY]: { expr: "shy" } },
                lines: [
                    [TIM, "Vicky, 처음 본 순간부터 너한테 관심이 있었어.", { expr: "love", pose: "point", to: VICKY }],
                    [VICKY, "네…? 저, 저는… 어쩌죠…", { expr: "shy", pose: "shrug", act: "shake" }],
                    [TIM, "(쪽♥)", { expr: "love", act: "kiss", to: VICKY, set: { [VICKY]: { expr: "shock", act: "kiss" } } }],
                    [JANE, "(몰래 보며) 뭐야?! 저 시골뜨기가 감히!!", { expr: "angry", act: "stomp" }]] },
            // Scene 6 · Tim의 방 — 고백, 둘 다 상의를 벗고 사랑을 나눈다
            { k: "scene", n: 6, place: "Tim의 방", music: "sexy", sec: 13, bg: "room", who: [TIM, VICKY],
                cast: { [VICKY]: { expr: "shy" } },
                lines: [
                    [TIM, "난 이제 Jane한테 관심 없어. 네가 내 타입이야.", { expr: "love", pose: "point", to: VICKY }],
                    [VICKY, "Tim… 나도 네가 좋아.", { expr: "shy", to: TIM }],
                    ["", "Tim이 셔츠를 벗고, Vicky도 상의를 벗는다…", { set: { [TIM]: { nude: true, expr: "love" }, [VICKY]: { nude: true, expr: "love" } } }],
                    ["", "그리고 둘은 사랑을 나눈다 ♥", { light: "off", set: { [TIM]: { act: "kiss" }, [VICKY]: { act: "kiss" } } }]] },
            // Scene 7 · 대학교 — Radio Boy의 무도회 안내
            { k: "scene", n: 7, place: "대학교", music: "march", sec: 7, bg: "campus", who: [RADIO, VICKY, ANGELA], props: ["📢"],
                cast: { [RADIO]: { hold: "radio" } },
                lines: [
                    [RADIO, "알립니다~! 종강 후 금요일 밤, 대망의 무도회가 열립니다~!", { expr: "excited", pose: "wave", hold: "radio", act: "hop" }],
                    [ANGELA, "무도회래! 너도 갈 거지, Vicky?", { expr: "excited", pose: "both", to: VICKY }]] },
            // Jane의 따귀 · Angela를 밀치고 떠난다
            { k: "scene", n: 7, place: "대학교", music: "tense", sec: 8, bg: "campus", who: [VICKY, JANE, ANGELA],
                cast: { [JANE]: { expr: "angry" } },
                lines: [
                    [JANE, "(찰싹!) 똑똑히 들어! Tim은 내 무도회 파트너야!", { expr: "angry", pose: "point", act: "slap", to: VICKY, set: { [VICKY]: { expr: "cry", act: "hit" } } }],
                    [ANGELA, "Jane, 그만해!", { expr: "angry", pose: "both", to: JANE }],
                    [JANE, "비켜!", { expr: "angry", act: "push", to: ANGELA, set: { [ANGELA]: { expr: "dizzy", act: "fall" } } }]] },
            // Tim의 위로 · Brandon의 계획
            { k: "scene", n: 7, place: "대학교", music: "sneaky", sec: 7, bg: "campus", who: [VICKY, TIM, BRANDON],
                cast: { [VICKY]: { expr: "cry" } },
                lines: [
                    [TIM, "Vicky, 괜찮아? 많이 아팠지…", { expr: "sad", pose: "both", to: VICKY }],
                    [VICKY, "흑… 괜찮아요…", { expr: "cry" }],
                    [BRANDON, "Tim, 걱정 마. Jane이랑 깔끔하게 헤어질 좋은 계획이 있어. 크크", { expr: "evil", pose: "point", to: TIM }]] },
            // Scene 8 · 무도회장 (Theme 2)
            { k: "scene", n: 8, place: "무도회장", sec: 26, bg: "ballroom", fx: "disco", music: THEME2, who: [VICKY, ANGELA, TIM, JANE, BRANDON], props: ["🎉", "😂", "🎉"],
                cast: { [VICKY]: { expr: "sad", act: "dance" }, [ANGELA]: { expr: "happy", act: "dance" }, [TIM]: { expr: "blank", act: "dance" }, [JANE]: { expr: "smug", act: "dance", outfit: "dress" }, [BRANDON]: { expr: "evil", act: "sneak" } },
                lines: [
                    [JANE, "오호호~ 오늘 밤 주인공은 나야!", { expr: "smug", pose: "both", act: "dance" }],
                    [VICKY, "(Tim을 바라보며) …Angela, 우리끼리 추자.", { expr: "sad", act: "dance", to: ANGELA }],
                    ["", "음악이 끝나고… Brandon이 몰래 Jane의 드레스 끈을 잡아당긴다!", { music: "stop", set: { [VICKY]: { act: "" }, [ANGELA]: { act: "" }, [TIM]: { act: "" }, [JANE]: { act: "" } } }],
                    [JANE, "꺄악!! 내 드레스!!", { expr: "shock", pose: "both", act: "shake", set: { [JANE]: { outfit: "bikini", expr: "cry" }, [VICKY]: { expr: "tongue", act: "laugh" }, [ANGELA]: { expr: "tongue", act: "laugh" }, [TIM]: { expr: "roll", act: "laugh" } } }],
                    [BRANDON, "너처럼 헤픈 애는 Tim의 상대가 아니야!", { expr: "smug", pose: "point", to: JANE }],
                    [JANE, "흥!! 다들 두고 봐!!", { expr: "angry", act: "run" }],
                    [TIM, "Vicky, 나랑 춤출래?", { expr: "love", pose: "wave", to: VICKY, music: THEME2, set: { [JANE]: { gone: true }, [VICKY]: { expr: "love", act: "dance" } } }],
                    [BRANDON, "Angela, 우리도 출까?", { expr: "love", pose: "wave", to: ANGELA, set: { [ANGELA]: { expr: "shy", act: "dance" }, [TIM]: { expr: "love", act: "dance" }, [BRANDON]: { expr: "happy", act: "dance" } } }],
                    [ANGELA, "좋아~!", { expr: "excited", act: "dance" }]] },
            { k: "end", sec: 8, text: "The End", credits: true }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 앙클베리 (Hurry Kid Me · the admin's own idea)
//   everyone plays themselves (Herself / Himself) → each cast member's `short` is their own name, and the script uses that
//   scene extras: crowd (> 7 on screen → two rows) · call (someone on the phone, in a bubble) · sfx · flash
const hurryKidMe = () => {
    const P = n => findPid(n);
    const me = (ko, part, she) => ({ ko, pid: P(ko), role: she ? "Herself" : "Himself", short: ko, part });
    const LEADS = ["하댕이", "파댕이", "꽃찌", "짱구", "스마일", "다람쥐토끼", "남자토끼", "방울토끼", "보라곰돌이", "호빵맨", "돌고래"];
    const SUPS = ["덩이", "가리", "거북이", "롱토끼", "빠찌", "뽀야", "공자"];
    const SHE = new Set(["하댕이", "꽃찌", "다람쥐토끼", "방울토끼", "롱토끼", "빠찌", "뽀야"]);
    const MC = "Show MC", A1 = "짱구이모", A2 = "1909이모부", A3 = "레인보우곰돌이";
    // on stage: the back row (supporting cast + 호빵맨 · 돌고래), the front row with 하댕이 in the middle
    const CHOIR = ["덩이", "가리", "거북이", "롱토끼", "호빵맨", "돌고래", "빠찌", "뽀야", "공자", "다람쥐토끼", "남자토끼", "짱구", "파댕이", "하댕이", "꽃찌", "방울토끼", "스마일", "보라곰돌이"];
    const TEAM = ["다람쥐토끼", "남자토끼", "방울토끼", "보라곰돌이", "호빵맨", "돌고래", "짱구", "파댕이", "하댕이", "꽃찌", "스마일"];
    const all = (list, o) => Object.fromEntries(list.map(r => [r, typeof o === "function" ? o(r) : o]));
    const sing = all(CHOIR, r => ({ expr: r === "꽃찌" ? "happy" : "excited", pose: r === "하댕이" ? "wave" : "both", act: "hop" }));
    const SONG = "hurrykid";
    return {
        id: "m_hurry_kid_me", builtin: true,
        en: "Hurry Kid Me", ko: "앙클베리",
        brand: "hyhg", nation: "Emo World", date: "0-10-13", creator: "James", stock: { maps: 120, shops: 250 }, bodyCount: [],
        genres: ["뮤직", "드라마"], rating: "white", stars: 1, quality: 7, lgbtq: false,
        cast: [
            ...LEADS.map(n => me(n, "lead", SHE.has(n))),
            ...SUPS.map(n => me(n, "support", SHE.has(n))),
            { ko: "남자이모", pid: P("남자이모"), role: MC, part: "extra" },
            { ko: A1, pid: P(A1), role: "Audience", short: A1, part: "extra" },
            { ko: A2, pid: P(A2), role: "Audience", short: A2, part: "extra" },
            { ko: A3, pid: P(A3), role: "Audience", short: A3, part: "extra" }
        ],
        plot: "'앙클베리' 합창단원들의 동고동락하는 이야기.",
        tagline: "'하댕이파' 인원들 전격 출연!!",
        music: "hurrykid",
        cover: {
            // 중간표지: logo · big Korean title (plain black) · the English title small and sideways beside it
            spine: { font: "plain", sub: "side", still: false },
            // 앞표지: the concert hall, the 11 leads gathered on the stage
            front: { layout: "concert", bg: "#1e1b4b",
                main: ["다람쥐토끼", "보라곰돌이", "짱구", "스마일", "남자토끼", "돌고래", "방울토끼", "파댕이", "하댕이", "꽃찌", "호빵맨"]
                    .map((r, i) => ({ r, expr: r === "방울토끼" ? "smug" : "excited", pose: i % 3 ? "both" : "wave" })) },
            // 뒷표지: plot + 2 stills + cast / date / logo
            back: { layout: "stills2", short: true, stills: [
                { bg: "practice", props: ["🎼"], cap: "너 때문에 연습이 안 되잖아!", who: [{ r: "하댕이", expr: "shock", pose: "both" }, { r: "꽃찌", expr: "cry" }, { r: "방울토끼", expr: "angry", pose: "point" }] },
                { bg: "stage", props: ["🎵"], cap: "♪ Hurry, Kid, Me~ ♪", who: [{ r: "파댕이", expr: "excited", pose: "both" }, { r: "하댕이", expr: "excited", pose: "wave" }, { r: "꽃찌", expr: "excited", pose: "both" }, { r: "방울토끼", expr: "happy", pose: "both" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 신나는 음악 · 영어 원제가 밝아졌다가 흐려지고 → 그 밑에 한글 제목 (출연 배우는 보여주지 않음)
            { k: "title", sec: 7, style: "fade", font: "comic", koAt: 3400, music: SONG },
            // Scene 1 · 연습실 — 하댕이가 이끄는 'Hurry Kid Me' 합창 (주연 + 조연 전원)
            { k: "scene", n: 1, place: "연습실", sec: 11, bg: "practice", fx: "music", props: ["🎼", "🎹", "🎼"], who: CHOIR, cast: sing,
                lines: [
                    ["하댕이", "자~ 앙클베리! 하나, 둘, 셋, 넷!", { expr: "excited", pose: "both", act: "jump" }],
                    ["", "♪ Hurry, Kid, Me~ 서둘러 달려가~ ♪"],
                    ["", "♪ Hurry, Kid, Me~ 손에 손을 잡고~ ♪"],
                    ["", "♪ 랄랄라 앙클베리~ 우리 노래 들어봐~! ♪"]] },
            // 꽃찌의 목이 쉬어 연습 중단 · 방울토끼의 화
            { k: "scene", n: 1, place: "연습실", sec: 9, bg: "practice", music: "stop", props: ["🎼"], who: ["짱구", "꽃찌", "하댕이", "방울토끼", "파댕이"],
                cast: { 꽃찌: { expr: "happy", pose: "both" }, 하댕이: { pose: "wave" } },
                lines: [
                    ["꽃찌", "♪ Hurry, Kid… 콜록! 켁켁…", { expr: "sweat", act: "shake", sfx: "cough" }],
                    ["하댕이", "잠깐! 연습 멈춰요~ 꽃찌야, 괜찮아?", { expr: "shock", pose: "both", to: "꽃찌", set: { 짱구: { expr: "shock" }, 파댕이: { expr: "shock" }, 꽃찌: { expr: "sad", pose: "down" } } }],
                    ["꽃찌", "목이… 쉬었나 봐… 미안해…", { expr: "sad" }],
                    ["방울토끼", "또야?! 너 때문에 연습이 제대로 안 되잖아!!", { expr: "angry", pose: "point", act: "stomp", to: "꽃찌", music: "bitchy", set: { 꽃찌: { expr: "cry", act: "shake" } } }]] },
            // Scene 2 · 연습실 밖 — 꽃찌의 걱정 · 짱구와 스마일의 뒷담 · 파댕이의 위로
            { k: "scene", n: 2, place: "연습실 밖", music: "sad", sec: 11, bg: "hallway", who: ["짱구", "스마일", "꽃찌", "하댕이", "파댕이"],
                cast: { 꽃찌: { expr: "sad" }, 하댕이: { expr: "sad" }, 파댕이: { expr: "sad" } },
                lines: [
                    ["꽃찌", "목소리가 제대로 안 나와… 이러다 공연에 못 서면 어떡하지…", { expr: "cry", to: "하댕이" }],
                    ["짱구", "방울토끼는 이런 사정도 모르면서 왜 그렇게 화를 내?", { expr: "annoyed", pose: "hips" }],
                    ["스마일", "맞아 맞아! 진짜 너무했어!", { expr: "annoyed", pose: "point", act: "stomp" }],
                    ["파댕이", "걱정 마, 꽃찌야~ 모두 다 잘 될 거야!", { expr: "happy", pose: "wave", to: "꽃찌", music: "happy", set: { 꽃찌: { expr: "shy" }, 하댕이: { expr: "happy" } } }]] },
            // Scene 3 · 공연 전날밤 — 네 명의 걱정
            { k: "scene", n: 3, place: "공연 전날밤", music: "lullaby", sec: 13, bg: "night", props: ["🌙"], who: ["다람쥐토끼", "남자토끼", "하댕이", "파댕이", "보라곰돌이", "돌고래"],
                cast: { 다람쥐토끼: { expr: "scared" }, 남자토끼: { expr: "sweat" }, 보라곰돌이: { expr: "dizzy" }, 돌고래: { expr: "sad" } },
                lines: [
                    ["다람쥐토끼", "하댕아… 내일 공연 생각하니까 너무 불안해…", { expr: "scared", act: "shake", to: "하댕이" }],
                    ["남자토끼", "나는 가사가 자꾸 까먹어져…", { expr: "sweat", pose: "shrug" }],
                    ["보라곰돌이", "나도! 2절이 하나도 기억 안 나…", { expr: "dizzy", pose: "shrug" }],
                    ["돌고래", "난… 자신감이 없어…", { expr: "sad" }],
                    ["하댕이", "걱정하지 마~ 우리 그동안 정말 열심히 연습했잖아!", { expr: "happy", pose: "both", music: "happy", set: { 다람쥐토끼: { expr: "shy" }, 남자토끼: { expr: "happy" }, 보라곰돌이: { expr: "happy" }, 돌고래: { expr: "shy" } } }],
                    ["파댕이", "모두 잘될 거야! 마침 다 같이 불러서 화이팅 한번 외쳐보자!", { expr: "excited", pose: "point", act: "hop" }]] },
            // 하댕이의 전화 — 호빵맨: 조연들은 못 온대
            { k: "scene", n: 3, place: "공연 전날밤", sec: 8, bg: "night", props: ["🌙"], who: ["파댕이", "하댕이"], call: "호빵맨",
                cast: { 하댕이: { hold: "phone", pose: "wave" } },
                lines: [
                    ["", "따르릉~ 따르릉~", { sfx: "ring" }],
                    ["하댕이", "여보세요, 호빵맨? 다들 지금 올 수 있어?", { hold: "phone", pose: "wave" }],
                    ["호빵맨", "거북이, 롱토끼, 빠찌, 뽀야, 공자는 일이 있어서 지금 못 온대~", { hold: "phone", expr: "sweat" }],
                    ["하댕이", "그렇구나~ 그럼 올 수 있는 사람들끼리 모이자!", { hold: "phone", pose: "wave", expr: "happy" }]] },
            // 주연 전원 화이팅!
            { k: "scene", n: 3, place: "공연 전날밤", music: "victory", sec: 6, bg: "night", fx: "sparkle", who: TEAM, cast: all(TEAM, { expr: "excited", pose: "both" }),
                lines: [
                    ["하댕이", "앙클베리~ 하나, 둘, 셋!", { expr: "excited", pose: "both", act: "hop" }],
                    ["", "모두: 화이팅~!!!", { set: all(TEAM, { expr: "excited", pose: "both", act: "jump" }) }]] },
            // Scene 4 · 공연 당일 — Show MC의 소개 · 반신반의하는 관중
            { k: "scene", n: 4, place: "공연 당일 · 무대", music: "march", sec: 8, bg: "stage", who: [A1, MC, A2, A3],
                cast: { [MC]: { hold: "mic", pose: "wave", expr: "excited" }, [A1]: { expr: "roll" }, [A2]: { expr: "blank" }, [A3]: { expr: "annoyed" } },
                lines: [
                    [MC, "자~ 다음 무대는! 합창단 '앙클베리'의 'Hurry Kid Me'입니다~!", { hold: "mic", pose: "wave", expr: "excited", act: "hop" }],
                    [A1, "합창단? 흠… 재미있으려나…", { expr: "roll", pose: "hips" }],
                    [A2, "(하품) 글쎄~", { expr: "sleepy" }]] },
            // 앙클베리 전원 무대 · 'Hurry Kid Me'
            { k: "scene", n: 4, place: "공연 당일 · 무대", sec: 11, bg: "stage", fx: "spot", music: SONG, who: CHOIR, cast: sing,
                lines: [
                    ["", "♪ Hurry, Kid, Me~ 서둘러 달려가~ ♪"],
                    ["", "♪ Hurry, Kid, Me~ 손에 손을 잡고~ ♪"],
                    ["꽃찌", "♪ 랄랄라 앙클베리~!! ♪", { expr: "excited", pose: "both", act: "jump" }],
                    ["", "♪ 우리 노래 들어봐~! ♪", { set: all(CHOIR, { expr: "excited", pose: "both", act: "dance" }) }]] },
            // 관중의 환호 · 박수갈채
            { k: "scene", n: 4, place: "공연 당일 · 객석", music: "victory", sec: 7, bg: "seats", fx: "clap", who: [A1, A2, A3],
                cast: { [A1]: { expr: "blank" }, [A2]: { expr: "blank" }, [A3]: { expr: "blank" } },
                lines: [
                    ["", "관중들이 하나둘 리듬을 타기 시작한다~", { set: { [A1]: { expr: "happy", act: "dance" }, [A2]: { expr: "excited", act: "dance" }, [A3]: { expr: "happy", act: "dance" } } }],
                    [A3, "우와~ 최고다!!", { expr: "excited", pose: "both", act: "jump" }],
                    ["", "짝짝짝짝!! 우레와 같은 박수갈채!", { sfx: "clap", set: { [A1]: { expr: "love", pose: "both", act: "hop" }, [A2]: { expr: "excited", pose: "both", act: "hop" }, [A3]: { expr: "excited", pose: "both", act: "jump" } } }]] },
            // 꽃찌의 기쁨 · 방울토끼의 사과
            { k: "scene", n: 4, place: "공연 당일 · 무대 뒤", music: "happy", sec: 10, bg: "stage", fx: "hearts", who: ["방울토끼", "꽃찌", "하댕이", "파댕이"],
                cast: { 방울토끼: { expr: "sad" }, 하댕이: { expr: "excited" }, 파댕이: { expr: "excited" } },
                lines: [
                    ["꽃찌", "하댕아, 파댕아! 나 너무 기뻐~ 목소리가 끝까지 나왔어!!", { expr: "excited", pose: "both", act: "jump", to: "하댕이" }],
                    ["하댕이", "거봐~ 우리 해냈잖아!", { expr: "excited", pose: "both", act: "hop" }],
                    ["방울토끼", "꽃찌야… 그때 무례하게 굴어서 정말 미안해.", { expr: "sad", to: "꽃찌", set: { 꽃찌: { expr: "shock" } } }],
                    ["꽃찌", "괜찮아~ 우린 앙클베리잖아!", { expr: "happy", pose: "wave", act: "hop", to: "방울토끼", set: { 방울토끼: { expr: "shy" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true, music: SONG }
        ]
    };
};

// ---------------------------------------------------------------- ⭐ built-in movie: 헛간 (Empty Den · the admin's own idea · Black & White → a black-and-white film)
//   scene extras: photo (a framed picture on the table) · held (a role holds another's head) · hid (not seen yet) · act ghost / ghostblink / dead
//   · light "black" (blackout) · fx candle (only a candle's light)
const emptyDen = () => {
    const P = n => findPid(n);
    const EMILY = "Emily", BILLY = "Billy", OLD = "Old Woman", JOHN = "John, the Police Officer", MOM = "Emily & Billy's Mom", COP1 = "Cop #1", COP2 = "Cop #2";
    return {
        id: "m_empty_den", builtin: true, bw: true,
        en: "Empty Den", ko: "헛간",
        brand: "bw", nation: "Dung Town", date: "0-08-11", creator: "James", stock: { maps: 110, shops: 200 },
        // 💀 Body Count: Old Woman is found dead in the barn (Mom is a ghost → not counted)
        bodyCount: [{ r: OLD, scene: "Scene 6 · 헛간", how: "헛간에서 죽은 채로 발견됨.", off: true }],
        genres: ["공포"], rating: "red", stars: 1, quality: 7, lgbtq: false,
        cast: [
            { ko: "친공미", pid: P("친공미"), role: EMILY, part: "lead" },
            { ko: "힘쎈이", pid: P("힘쎈이"), role: BILLY, part: "lead" },
            { ko: "김벳데이", pid: P("김벳데이"), role: OLD, part: "support" },
            { ko: "죠클라크", pid: P("죠클라크"), role: JOHN, short: "John", part: "support" },
            { ko: "김현옥", pid: P("김현옥"), role: MOM, short: "Mom", part: "support" },
            { ko: "나병신", pid: P("나병신"), role: COP1, part: "extra" },
            { ko: "천사파3호", pid: P("천사파3호"), role: COP2, part: "extra" }
        ],
        plot: "절대 경고!! 절대 그 헛간에 들어가지 마라!!",
        tagline: "",
        music: "horror",
        cover: {
            // 중간표지: logo · big Korean title (plain black, on a white label) · the English title small under it · a small still
            spine: { font: "plain", still: { bg: "barnout", who: [{ r: EMILY, expr: "scared", hold: "candle" }, { r: BILLY, expr: "scared", hold: "candle" }] } },
            // 앞표지: Emily and Billy, candles lit, trembling at the barn door
            front: { layout: "barn", bg: "#0a0a0a",
                main: [{ r: BILLY, expr: "scared", pose: "point", hold: "candle" }, { r: EMILY, expr: "scared", pose: "shrug", hold: "candle" }] },
            // 뒷표지: plot + 1 still + cast / date / logo
            back: { layout: "still1", stills: [
                { bg: "darkroad", cap: "절대 그 헛간에 들어가지 마라!!", who: [{ r: OLD, expr: "evil", pose: "point" }, { r: EMILY, expr: "scared", pose: "shrug" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 어두운 화면에 불빛이 비치며 영어 원제 · 한글 제목 — 해골 더미가 희미하게 잠깐
            { k: "title", sec: 8, style: "fire", koAt: 2600, music: "horror" },
            { k: "cast", sec: 6, parts: ["lead", "support"] },
            // Scene 1 · 시골길
            { k: "scene", n: 1, place: "시골길", music: "road", sec: 10, bg: "country", who: [EMILY, BILLY],
                lines: [
                    [EMILY, "오빠! 저기 길 너머 구석에 있는 헛간 보여? 나 예전부터 꼭 가보고 싶었어!", { expr: "excited", pose: "point", act: "hop" }],
                    [BILLY, "헛간? 거기 안 좋은 소문이 있다던데…", { expr: "sweat", pose: "shrug" }],
                    [BILLY, "별로 좋은 생각이 아닌 것 같아, Emily.", { expr: "annoyed", pose: "hips", to: EMILY }],
                    [EMILY, "치… 오빠는 겁쟁이야~", { expr: "tongue" }]] },
            // Scene 2 · 집 — 한밤중, 엄마 사진, 잠꼬대
            { k: "scene", n: 2, place: "집", music: "musicbox", sec: 12, bg: "home", dark: true, who: [BILLY, EMILY], photo: { r: MOM, expr: "happy" },
                cast: { [BILLY]: { expr: "sleepy", act: "sleep" }, [EMILY]: { expr: "sleepy", act: "sleep" } },
                lines: [
                    ["", "한밤중… Emily가 갑자기 잠에서 깬다.", { set: { [EMILY]: { expr: "shock", act: "" } } }],
                    [EMILY, "(탁자 위 엄마 사진을 보며) 엄마… 보고 싶어요…", { expr: "sad" }],
                    [EMILY, "(소곤) 오빠 자지…? 헛간 주변만 살짝 보고 올게…", { expr: "evil", act: "sneak", to: BILLY }],
                    [BILLY, "으음… 헛간… 가면… 안 돼…", { expr: "sleepy", act: "sleep", set: { [EMILY]: { expr: "shock", act: "shake" } } }],
                    [EMILY, "헉…! …휴, 잠꼬대였구나.", { expr: "sweat", act: "sneak" }]] },
            // Scene 3 · 어두운 시골길 — Old Woman의 경고
            { k: "scene", n: 3, place: "어두운 시골길", music: "horror", sec: 11, bg: "darkroad", fx: "mist", who: [EMILY, OLD],
                cast: { [EMILY]: { expr: "blank", act: "sneak" }, [OLD]: { hid: true } },
                lines: [
                    ["", "으스스한 시골길… 바람 소리만 들려온다…"],
                    [OLD, "거기 서라, 꼬마야!!", { expr: "angry", pose: "point", act: "stomp", sfx: "sting", flash: true, set: { [OLD]: { hid: false }, [EMILY]: { expr: "scared", act: "shake" } } }],
                    [OLD, "밑으로 더 내려가면 헛간이 나온다… 절대, 절대 들어가지 마라!", { expr: "evil", pose: "point", to: EMILY }],
                    [EMILY, "…쳇, 기분 나빠.", { expr: "annoyed", act: "run", set: { [OLD]: { expr: "evil" } } }]] },
            // Scene 4 · 헛간 주변 — 엄마의 목소리 · 문가에 보였다 말았다 하는 엄마
            { k: "scene", n: 4, place: "헛간 주변", music: "heartbeat", sec: 12, bg: "barnout", fx: "mist", who: [EMILY, MOM],
                cast: { [EMILY]: { expr: "scared", act: "sneak" }, [MOM]: { expr: "sad", act: "ghostblink" } },
                lines: [
                    ["", "헛간에 가까워질수록… 어디선가 목소리가 들려온다."],
                    [MOM, "Emily… Emily…", { expr: "sad", act: "ghostblink" }],
                    [EMILY, "엄마…? 엄마 목소리야…!", { expr: "shock", act: "shake" }],
                    [MOM, "억울하다… 억울하다…", { expr: "cry", act: "ghostblink" }],
                    [EMILY, "엄마! 기다려요!!", { expr: "cry", pose: "point", act: "run" }]] },
            // 헛간 안 — 칠흑같이 어둡다 · 비명
            { k: "scene", n: 4, place: "헛간 안", music: "tense", sec: 6, bg: "barn", dark: true, who: [EMILY],
                cast: { [EMILY]: { expr: "scared", act: "sneak" } },
                lines: [
                    [EMILY, "너무 어두워… 엄마, 어디 있어요…?", { expr: "scared", act: "shake" }],
                    [EMILY, "꺄아아아악!!!", { expr: "scared", pose: "both", act: "shake", sfx: "scream", flash: true, music: "stop", light: "black" }]] },
            // Scene 5 · 집 — Billy의 신고
            { k: "scene", n: 5, place: "집", music: "tense", sec: 12, bg: "home", dark: true, who: [BILLY], call: JOHN, photo: { r: MOM, expr: "happy" },
                cast: { [BILLY]: { expr: "sleepy", act: "sleep" } },
                lines: [
                    [BILLY, "(벌떡) …Emily? Emily가 없어!!", { expr: "shock", pose: "both", act: "shake", light: "on" }],
                    [BILLY, "여보세요, 경찰이죠? 동생이 사라졌어요!", { expr: "scared", hold: "phone" }],
                    ["John", "진정하세요. John 경관입니다. 무슨 일이죠?", { hold: "phone", expr: "blank" }],
                    [BILLY, "동생이 길 건너 헛간에 간 것 같아요… 낮에 거기 가고 싶다고 했거든요!", { expr: "sweat", hold: "phone" }],
                    ["John", "알겠습니다. 경찰들과 곧 그쪽으로 보내겠습니다.", { hold: "phone", expr: "cool" }],
                    [BILLY, "…기다릴 수 없어. 내가 가야겠어!", { expr: "angry", pose: "point", hold: "candle", act: "run" }]] },
            // Scene 6 · 헛간 — 촛불, 울음소리, 시체
            { k: "scene", n: 6, place: "헛간", music: "heartbeat", sec: 13, bg: "barn", dark: true, fx: "candle", who: [OLD, EMILY, BILLY],
                cast: { [BILLY]: { expr: "scared", hold: "candle", act: "sneak" }, [EMILY]: { expr: "cry", act: "shake", hid: true }, [OLD]: { hid: true, act: "dead", expr: "dizzy" } },
                lines: [
                    ["", "흑… 흐흑… (어디선가 울음소리가 들린다)", { sfx: "sob" }],
                    [BILLY, "Emily! 여기 있었구나… 괜찮아, 오빠 왔어. 근데 여긴 왜 왔어?", { expr: "sad", hold: "candle", to: EMILY, set: { [EMILY]: { hid: false } } }],
                    [EMILY, "오, 오빠… 저, 저기…", { expr: "scared", pose: "point", act: "shake", to: OLD }],
                    [BILLY, "…!!!", { expr: "shock", hold: "candle", act: "shake", sfx: "sting", flash: true, set: { [OLD]: { hid: false }, [EMILY]: { expr: "scared", act: "shake" } } }],
                    [BILLY, "튀어!!", { expr: "scared", hold: "candle", act: "run", set: { [EMILY]: { expr: "scared", act: "run" } } }]] },
            // 경찰 도착
            { k: "scene", n: 6, place: "헛간 앞", music: "noir", sec: 9, bg: "barnout", props: ["🚨"], who: [COP1, BILLY, EMILY, COP2],
                cast: { [BILLY]: { expr: "scared", hold: "candle" }, [EMILY]: { expr: "cry", act: "shake" }, [COP1]: { pose: "point", expr: "cool" }, [COP2]: { expr: "blank" } },
                lines: [
                    [COP1, "경찰이다! 무슨 일이야?!", { expr: "angry", pose: "point" }],
                    [COP2, "…헛간 안에 시체가 있다! 노인이야.", { expr: "shock", pose: "shrug" }],
                    [COP1, "얘들아, 이제 괜찮다. 진정하고… 같이 경찰서로 가자.", { expr: "sad", pose: "wave", to: BILLY, set: { [BILLY]: { expr: "sad" }, [EMILY]: { expr: "sad", act: "" } } }]] },
            // Scene 7 · 경찰조사실 — 충격적인 진실
            { k: "scene", n: 7, place: "경찰조사실", music: "mystery", sec: 15, bg: "police", who: [EMILY, JOHN, BILLY],
                cast: { [EMILY]: { expr: "sad" }, [BILLY]: { expr: "sad" }, [JOHN]: { expr: "blank" } },
                lines: [
                    ["John", "놀랐을 텐데… 너희에게 충격적인 이야기를 해야겠구나.", { expr: "blank", pose: "hips" }],
                    ["John", "너희가 어렸을 때, 너희 엄마는 계모의 미움을 받다가 그 헛간에서 스스로 생을 마감했단다.", { expr: "sad" }],
                    [BILLY, "엄마가… 그 헛간에서…?", { expr: "shock", act: "shake" }],
                    ["John", "오늘 발견된 노인… 아무래도 그 계모 같다. 사건 뒤로 정체를 숨기고, 지나가는 사람들에게 헛간에 가지 말라고 틈틈이 경고했다더군.", { expr: "cool", pose: "point" }],
                    [EMILY, "그 할머니가…!", { expr: "scared", act: "shake" }],
                    ["John", "그리고 오늘 밤, 다 늙은 계모가 그 헛간에서 죽은 채로 발견됐다. 원인은… 자살로 추정된다.", { expr: "blank" }]] },
            // 헛간 — 죽은 엄마가 Old Woman의 목을 들고 웃는다
            { k: "scene", n: 7, place: "헛간", music: "stop", sec: 7, bg: "barn", dark: true, fx: "mist", who: [MOM], held: { [MOM]: { r: OLD, expr: "dizzy" } },
                cast: { [MOM]: { expr: "evil", act: "ghost", pose: "wave" } },
                lines: [
                    ["", "그 시각… 아무도 없는 헛간…"],
                    ["Mom", "히히히… 히히히히히…", { expr: "evil", act: "ghost", pose: "wave", sfx: "laugh" }]] },
            { k: "end", sec: 5, text: "The End", credits: true, music: "horror" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 늑대인간의 밤 (Moonchild · the admin's own idea · 뽀리)
//   new here: title style "moon" (+ koSfx: a wolf's howl when the Korean title comes in) · fx moon / shadow · line meta claw (claw marks)
//   · flash "red" · wolf "half" / "full" / "claws" (ui/figure.js) · expr beast / redeye · act wolfing · close (a close-up scene)
const moonchild = () => {
    const P = n => findPid(n);
    const DENIS = "Denis", LYNN = "Lynn", TOM = "Tom", KIKI = "Kiki", PRIEST = "The Priest", PHIL = "Detective Phil",
        MINA = "Mina", TEACHER = "History Teacher", STUDENT = "Student";
    return {
        id: "m_moonchild", builtin: true,
        en: "Moonchild", ko: "늑대인간의 밤",
        brand: "ppori", nation: "Emo World", date: "14-02-07", creator: "James", stock: { maps: 78, shops: 80 },
        // 💀 Body Count (in the order they die): Mina (Scene 1) · The Priest · Denis (Scene 6)
        bodyCount: [
            { r: MINA, scene: "Scene 1 · 숲속", how: "밤의 숲속을 산책하다 정체모를 무언가의 길다란 손톱에 얼굴을 할퀴어 희생됨." },
            { r: PRIEST, scene: "Scene 6 · 성당", how: "늑대로 변한 Denis에게 목을 물어뜯겨 살해됨." },
            { r: DENIS, scene: "Scene 6 · 성당", how: "늑대인간으로 변한 채 탐정 Phil의 권총에 맞아 사망." }
        ],
        genres: ["공포"], rating: "bam", stars: 2, quality: 4, lgbtq: false,
        cast: [
            { ko: "남자이모", pid: P("남자이모"), role: DENIS, part: "lead" },
            { ko: "이모", pid: P("이모"), role: LYNN, part: "lead" },
            { ko: "파댕이", pid: P("파댕이"), role: TOM, part: "lead" },
            { ko: "노랑토끼", pid: P("노랑토끼"), role: KIKI, part: "lead" },
            { ko: "흰머리구름", pid: P("흰머리구름"), role: PRIEST, short: "Priest", part: "lead" },
            { ko: "하이스트이모부", pid: P("하이스트이모부"), role: PHIL, short: "Phil", part: "lead" },
            { ko: "꽃나리", pid: P("꽃나리"), role: MINA, part: "support" },
            { ko: "헤일리톰슨", pid: P("헤일리톰슨"), role: TEACHER, part: "support" },
            { ko: "그개미", pid: P("그개미"), role: STUDENT, part: "extra" }
        ],
        plot: "Denis는 아내 Lynn과 두 자녀 Tom, Kiki와 함께 화목한 가정을 꾸리고 있다. 어느날 Kiki의 학교 친구가 실종되는 사건이 발생하고, 탐정 Phil은 해당 사건에 관심을 갖고 조사를 시작한다. 한편, Denis는 보름달이 뜨는 밤만 되면 식은땀을 흘리고 피를 갈구하기 시작하는데…",
        tagline: "경고: 당신의 빨라지는 심장박동을 책임질 수 없습니다!",
        music: "fullmoon",
        cover: {
            // 중간표지: logo · the English title big · the Korean title small and sideways beside it · a small still
            spine: { main: "en", sub: "ko", still: { bg: "woods", who: [{ r: DENIS, expr: "beast", pose: "both", wolf: "half" }] } },
            // 앞표지: a dark night, a huge full moon — a red eye glares through it · a wolf's silhouette below
            front: { layout: "moon", bg: "#05030f" },
            // 뒷표지: 3 stills down the left · 줄거리 · 주연 (이모 · 남자이모 only) · 제작년월일 · logo
            back: { layout: "side3", leads: [LYNN, DENIS], minimal: true, stills: [
                { bg: "woods", cap: "누구 있어요…?", who: [{ r: MINA, expr: "scared", pose: "shrug" }] },
                { bg: "church", cap: "이 사탄아!!", who: [{ r: PRIEST, expr: "angry", pose: "point", hold: "cross" }, { r: DENIS, expr: "beast", pose: "both", wolf: "half" }] },
                { bg: "funeral", cap: "아빠…", who: [{ r: KIKI, expr: "cry" }, { r: LYNN, expr: "cry" }, { r: TOM, expr: "redeye" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // Scene 1 · 숲속 — a shadow behind Mina … the claws
            { k: "scene", n: 1, place: "숲속", music: "heartbeat", sec: 12, bg: "woods", dark: true, fx: "shadow", who: [MINA],
                cast: { [MINA]: { expr: "blank", act: "sneak" } },
                lines: [
                    ["", "고요한 밤의 숲속… Mina가 홀로 산책을 하고 있다."],
                    [MINA, "으… 오늘따라 왜 이렇게 쌀쌀하지…", { expr: "sweat", pose: "shrug", act: "shake" }],
                    ["", "Mina의 뒤로 어떤 그림자가 스윽— 드리운다…", { sfx: "growl" }],
                    [MINA, "…누구 있어요? (뒤를 돌아본다) …아무것도 없네.", { expr: "scared", act: "shake" }],
                    [MINA, "꺄아아아악!!!", { expr: "scared", pose: "both", act: "fall", sfx: "scream", claw: true, flash: "red", music: "stop" }],
                    ["", "정체모를 무언가의 길다란 손톱이 Mina의 얼굴을 할퀴고… Mina는 그렇게 희생당하고 만다.", { sfx: "slash", light: "black", set: { [MINA]: { expr: "dizzy", act: "dead" } } }]] },
            // 제목: looking up at the full moon from the forest · the Korean title comes in with a wolf's howl (출연 배우는 보여주지 않음)
            { k: "title", sec: 7, style: "moon", koAt: 3000, koSfx: "howl", music: "fullmoon" },
            // Scene 2 · 하우스 — a busy morning
            { k: "scene", n: 2, place: "하우스", music: "morning", sec: 9, bg: "house", who: [TOM, KIKI, LYNN, DENIS],
                cast: { [LYNN]: { expr: "annoyed", pose: "hips" }, [DENIS]: { expr: "sweat" }, [TOM]: { expr: "happy" }, [KIKI]: { expr: "happy" } },
                lines: [
                    [LYNN, "Tom! Kiki! 빨리 준비해, 학교 늦겠어!", { expr: "annoyed", pose: "hips", act: "stomp" }],
                    [DENIS, "(넥타이를 매며) 여보, 나도 늦었어! 오늘 회의가 있거든~", { expr: "sweat", pose: "shrug" }],
                    [TOM, "엄마, 저희 먼저 갈게요! (빵을 입에 문 채)", { expr: "excited", pose: "wave", act: "run" }],
                    [LYNN, "거기 서! 아침을 그렇게 대충 먹고 나가면 어떡하니!!", { expr: "angry", pose: "point", act: "stomp", to: TOM, set: { [TOM]: { expr: "sweat", act: "" }, [KIKI]: { expr: "sweat" } } }]] },
            { k: "scene", n: 2, place: "하우스", sec: 9, bg: "house", fx: "hearts", who: [TOM, KIKI, LYNN, DENIS],
                cast: { [LYNN]: { expr: "annoyed", pose: "hips" }, [TOM]: { expr: "sweat" }, [KIKI]: { expr: "sweat" } },
                lines: [
                    [DENIS, "여보~ 애들한테 너무 뭐라고 하지 마. 다 컸잖아~", { expr: "happy", pose: "wave", to: LYNN }],
                    [DENIS, "(쪽♥) 다녀올게!", { expr: "love", act: "kiss", to: LYNN, set: { [LYNN]: { expr: "shy", act: "kiss" } } }],
                    ["", "Denis는 Lynn에게 모닝키스를 하고 회사로 출근한다.", { set: { [DENIS]: { gone: true }, [LYNN]: { expr: "happy", act: "" } } }],
                    [TOM, "Kiki, 가자! 오빠 따라와~", { expr: "happy", pose: "wave", act: "run", to: KIKI, set: { [KIKI]: { expr: "happy", act: "run" } } }]] },
            // Scene 3 · 학교 — the school paper: Mina is dead
            { k: "scene", n: 3, place: "학교", music: "mystery", sec: 10, bg: "school", who: [STUDENT, TOM, KIKI],
                cast: { [STUDENT]: { expr: "sad", hold: "paper" } },
                lines: [
                    [STUDENT, "Tom, 학교 신문 받아. …아직도 믿기지 않아.", { expr: "sad", hold: "paper", to: TOM }],
                    [STUDENT, "우리 학교 Mina가… 숲속에서 죽은 채로 발견됐대.", { expr: "sad", hold: "paper", set: { [TOM]: { expr: "shock" }, [KIKI]: { expr: "shock" } } }],
                    [KIKI, "Mina…? 가끔 역사 수업을 같이 들었던 반 친구야… 너무 안타까워…", { expr: "cry", set: { [STUDENT]: { hold: "" } } }],
                    [TOM, "(신문을 읽으며) 물어뜯기고… 할퀴어 죽었다고…? 대체 무슨…", { expr: "shock", hold: "paper", set: { [KIKI]: { expr: "sad" } } }]] },
            // Scene 4 · 역사수업교실 — the legend of the monster families
            { k: "scene", n: 4, place: "역사수업교실", music: "mystery", sec: 12, bg: "classroom", who: [KIKI, TEACHER, TOM],
                cast: { [TEACHER]: { expr: "sad", hold: "book" }, [KIKI]: { expr: "sad" }, [TOM]: { expr: "blank" } },
                lines: [
                    [TEACHER, "먼저… 세상을 떠난 Mina에게 모두 조의를 표합시다.", { expr: "sad", hold: "book" }],
                    [TEACHER, "고대에는 사람이 괴물의 모습으로 변해 사람들을 잡아먹었다는 전설이 있지요.", { expr: "blank", pose: "point" }],
                    [TOM, "에이~ 선생님, 그런 말도 안 되는 소리가 어딨어요! 다 허풍이죠~", { expr: "roll", pose: "shrug" }],
                    [TEACHER, "고대 서적의 기록에 따르면… 대대로 그 피가 내려오는 괴물 가족들이 있었단다.", { expr: "evil", hold: "book", to: TOM }],
                    [TEACHER, "아마… 호랑이나 늑대 같은 동물의 모습을 하고 있겠지.", { expr: "evil", pose: "point", sfx: "growl", music: "tense", set: { [TOM]: { expr: "scared" }, [KIKI]: { expr: "scared", act: "shake" } } }]] },
            // Scene 5 · 하우스 — the full moon · Denis runs out
            { k: "scene", n: 5, place: "하우스 · 보름달 뜬 밤", music: "fullmoon", sec: 9, bg: "house", dark: true, fx: "moon", who: [LYNN, DENIS],
                cast: { [DENIS]: { expr: "sweat", act: "shake" }, [LYNN]: { expr: "blank" } },
                lines: [
                    ["", "집 밖에 밝은 보름달이 떠오른 밤…"],
                    [DENIS, "하아… 하아… (식은땀을 뻘뻘 흘리며 어쩔 줄 몰라한다)", { expr: "sweat", pose: "shrug", act: "shake" }],
                    [LYNN, "여보, 괜찮아? 얼굴이 너무 창백해…", { expr: "scared", pose: "both", to: DENIS }],
                    [DENIS, "괜찮아… 잠깐… 밖에 좀 나가 있을게…", { expr: "sweat", act: "run", set: { [LYNN]: { expr: "sad" } } }]] },
            // 숲속 — the change · Detective Phil sees it
            { k: "scene", n: 5, place: "숲속", sec: 10, bg: "woods", fx: "moon", who: [DENIS, PHIL],
                cast: { [DENIS]: { expr: "sweat", act: "shake" }, [PHIL]: { hid: true, expr: "blank" } },
                lines: [
                    [DENIS, "크으으… 아아아악!!! (몸을 주체하지 못한 채 울부짖는다)", { expr: "beast", pose: "both", act: "wolfing", wolf: "half", sfx: "howl", flash: "red", set: { [DENIS]: { expr: "beast", wolf: "half", pose: "both", act: "wolfing" } } }],
                    ["", "Denis가 황급히 숲속으로 도망간다… 마침 그곳에서 사건을 조사하던 탐정 Phil.", { set: { [PHIL]: { hid: false, expr: "cool", pose: "hips" } } }],
                    [PHIL, "이 근처에서 수상한 소리가…", { expr: "blank", pose: "point", to: DENIS }],
                    [PHIL, "…!!! 사, 사람이… 늑대로 변하고 있어…!", { expr: "shock", pose: "shrug", act: "shake", sfx: "sting", flash: true }]] },
            // Scene 6 · 성당 — Denis asks for help · the Priest calls him Satan
            { k: "scene", n: 6, place: "성당", music: "organ", sec: 10, bg: "church", who: [DENIS, PRIEST],
                cast: { [DENIS]: { expr: "cry", pose: "both", wolf: "half" }, [PRIEST]: { expr: "blank", pose: "both" } },
                lines: [
                    ["", "고요한 성당… 신부가 홀로 기도를 올리고 있다.", { sfx: "bell" }],
                    [DENIS, "신부님… 제발 저 좀 도와주세요… 제 몸이… 이상해요…", { expr: "cry", pose: "both", wolf: "half", act: "shake" }],
                    [PRIEST, "네 몸에는… 대대로 내려온 늑대인간 후손의 피가 흐르는구나!", { expr: "shock", pose: "point", hold: "cross", to: DENIS }],
                    [PRIEST, "이 사탄아!! 주님의 이름으로 물러가라!!", { expr: "angry", pose: "point", hold: "cross", act: "stomp", to: DENIS, music: "tense" }]] },
            // the wolf · the Priest dies · Phil shoots
            { k: "scene", n: 6, place: "성당", sec: 12, bg: "church", dark: true, who: [DENIS, PRIEST, PHIL],
                cast: { [DENIS]: { expr: "beast", pose: "both", wolf: "half" }, [PRIEST]: { expr: "angry", pose: "point", hold: "cross" }, [PHIL]: { hid: true } },
                lines: [
                    [DENIS, "크아아앙!!!", { expr: "beast", act: "jump", sfx: "growl", flash: "red", to: PRIEST, set: { [DENIS]: { wolf: "full", expr: "beast" } } }],
                    ["", "늑대로 변한 Denis가 신부의 목을 물어뜯는다…!", { sfx: "scream", claw: true, set: { [PRIEST]: { expr: "dizzy", act: "dead", hold: "", pose: "down" } } }],
                    [PHIL, "멈춰!!", { expr: "angry", pose: "point", hold: "gun", set: { [PHIL]: { hid: false, hold: "gun", pose: "point" } } }],
                    ["", "탕!! 탕!!", { sfx: "shot", flash: true, music: "stop", set: { [DENIS]: { wolf: "full", act: "dead" } } }],
                    [PHIL, "…끝났다. 이 처참한 살육도.", { expr: "sad", hold: "gun", pose: "down" }]] },
            // Scene 7 · Denis의 장례식
            { k: "scene", n: 7, place: "Denis의 장례식", music: "funeral", sec: 11, bg: "funeral", who: [TOM, LYNN, KIKI, PHIL], photo: { r: DENIS, expr: "happy" },
                cast: { [LYNN]: { expr: "cry" }, [KIKI]: { expr: "cry" }, [TOM]: { expr: "sad" }, [PHIL]: { expr: "blank" } },
                lines: [
                    [LYNN, "여보… 흐흑… 이렇게 가버리면 어떡해…", { expr: "cry", act: "shake" }],
                    [KIKI, "아빠… 흐흑…", { expr: "cry", act: "shake" }],
                    [TOM, "탐정님… 대체 무슨 일이 있었던 거예요? 아빠가 왜…!", { expr: "cry", pose: "point", to: PHIL }],
                    [PHIL, "……미안하구나. 지금은 아무 말도 해줄 수 없단다.", { expr: "sad" }],
                    ["", "탐정은 대답을 회피한 채, 터벅터벅 장례식장 밖으로 나간다…", { set: { [PHIL]: { gone: true } } }]] },
            // 장례식장 밖 — already dark, a full moon
            { k: "scene", n: 7, place: "장례식장 밖", music: "fullmoon", sec: 6, bg: "funeralout", fx: "moon", who: [PHIL],
                cast: { [PHIL]: { expr: "blank" } },
                lines: [
                    ["", "어느새 날은 어둡고… 하늘엔 보름달이 떠 있다."],
                    [PHIL, "(보름달을 올려다보며) …보름달이로군.", { expr: "blank" }]] },
            // 클로즈업 — Tom's eyes turn red, his nails grow long
            { k: "scene", n: 7, place: "Denis의 장례식", sec: 8, bg: "funeral", close: true, who: [TOM],
                cast: { [TOM]: { expr: "sad", pose: "both" } },
                lines: [
                    ["", "그 시각, 장례식장 안…"],
                    ["", "…Tom의 눈동자가 붉게 변하고, 손톱이 길게 자라난다.", { sfx: "growl", flash: "red", set: { [TOM]: { expr: "redeye", wolf: "claws", pose: "both" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true, music: "fullmoon" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 문차일드2 (Moonchild 2: Blood Vengeance · the admin's own idea · 뽀리)
//   music: audio/movies/moonchild2_theme.mp3 (the bikers' rock on the radio) · title art: images/movies/moonchild2_title*.webp
//   new here: title style "blood" (+ koImg · koClaw) · scene footage (an old clip from 늑대인간의 밤) · bg agency / bedroom / camp / lake / hospital
//   · fx camp / wake · act wiggle / swim · set { anon (no name tag), held: { r, expr, baby } } · outfit "bikini" on generated pictures
const MC2_THEME = "audio/movies/moonchild2_theme.mp3";
const moonchild2 = () => {
    const P = n => findPid(n);
    const TOM = "Tom", ERICA = "Erica", PHIL = "Detective Phil", SAGE = "Detective Sage",
        TO = "T.O", MIKE = "Mike", LING = "Ling Ling", SALLY = "Sally",
        KIKI = "Kiki", VINCENT = "Dr. Vincent", B3 = "Biker #3", BC3 = "Biker Chick #3", NURSE = "Nurse", BABY = "Erica's Baby", DENIS = "Denis";
    // the werewolf before anyone knows who it is: a whole wolf, no name tag
    const WOLF = { wolf: "full", expr: "beast", anon: true, hid: true };
    const PARTY = [B3, TO, LING, SALLY, MIKE, BC3];
    return {
        id: "m_moonchild2", builtin: true,
        en: "Moonchild 2: Blood Vengeance", ko: "문차일드2",
        brand: "ppori", nation: "Emo World", date: "30-10-16", creator: "James", stock: { maps: 25, shops: 25 },
        // 💀 Body Count (in the order they die)
        bodyCount: [
            { r: SALLY, scene: "Scene 4 · 숲속", how: "늑대인간에게 얼굴을 할퀴인 채 도망치다 나뭇가지에 걸려 넘어져 공격당함." },
            { r: MIKE, scene: "Scene 6 · 숲속 호숫가", how: "Sally를 찾아 호숫가를 헤매다 뒤에서 덮친 늑대인간에게 살해됨." },
            { r: TO, scene: "Scene 8 · 숲속 호숫가", how: "알몸으로 호수에 들어갔다가 물속으로 끌려가 늑대인간에게 물려 죽음." },
            { r: B3, scene: "Scene 9 · 숲속", how: "파티 장소에서 늑대인간에게 살해된 채 발견됨.", off: true },
            { r: BC3, scene: "Scene 9 · 숲속", how: "파티 장소에서 늑대인간에게 살해된 채 발견됨.", off: true },
            { r: LING, scene: "Scene 9 · 숲속", how: "친구들의 시체를 발견하고 비명을 지르던 순간, 위에서 뛰어내린 늑대인간에게 공격당함." },
            { r: SAGE, scene: "Scene 12 · 하우스", how: "늑대인간으로 변한 Tom에게 공격당해 신음하다 숨을 거둠." },
            { r: TOM, scene: "Scene 12 · 하우스", how: "늑대인간으로 변한 채 탐정 Phil의 권총에 맞아 사망." }
        ],
        genres: ["공포"], rating: "water", stars: 4, quality: 3, lgbtq: false,
        cast: [
            { ko: "파댕이", pid: P("파댕이"), role: TOM, part: "lead" },
            { ko: "부댕이", pid: P("부댕이"), role: ERICA, part: "lead", look: { outfit: "clothes" } },
            { ko: "하이스트이모부", pid: P("하이스트이모부"), role: PHIL, short: "Phil", part: "lead" },
            { ko: "힘쎈이", pid: P("힘쎈이"), role: SAGE, short: "Sage", part: "lead" },
            { ko: "매력철철이모부", pid: P("매력철철이모부"), role: "T.O, Biker #1", short: TO, part: "lead", sexy: true },
            { ko: "말차곰", pid: P("말차곰"), role: "Mike, Biker #2", short: MIKE, part: "lead", look: { outfit: "clothes" } },
            { ko: "나쁜년개미", pid: P("나쁜년개미"), role: "Ling Ling, Biker Chick #1", short: LING, part: "lead", sexy: true, look: { outfit: "clothes" } },
            { ko: "미라지댕이", pid: P("미라지댕이"), role: "Sally, Biker Chick #2", short: SALLY, part: "lead", nude: true },
            { ko: "노랑토끼", pid: P("노랑토끼"), role: KIKI, part: "support", look: { outfit: "clothes" } },
            { ko: "칼리스토52호", pid: P("칼리스토52호"), role: VINCENT, short: "Vincent", part: "support" },
            { ko: "소방차이모부", pid: P("소방차이모부"), role: B3, part: "support" },
            { ko: "로즈골드사다리꼴", pid: P("로즈골드사다리꼴"), role: BC3, part: "support" },
            { ko: "글로리아배추", pid: P("글로리아배추"), role: NURSE, part: "support" },
            { ko: "애기곰", pid: P("애기곰"), role: BABY, short: "Baby", part: "extra" },
            { ko: "남자이모", pid: P("남자이모"), role: DENIS, part: "extra", note: "Footage Scene" }
        ],
        plot: "밤만 되면 어느 사나이의 몸에서 흥분을 주체할 수 없이 피를 갈구하기 시작한다. 탐정 Phil은 이런 무차별한 살인이 지난날 자신이 겪었던 끔찍한 사건과 연관된 것인지를 알아보기 시작하는데…",
        music: "fullmoon",
        cover: {
            // 중간표지: logo · the Korean title art big · a small still
            spine: { img: "images/movies/moonchild2_title_v.webp", sub: "none", bg: "linear-gradient(180deg, #0a0a0a, #1c0505)",
                still: { bg: "woods", who: [{ r: TOM, expr: "beast", pose: "both", wolf: "half" }] } },
            // 앞표지: the full moon over the forest, a wolf's hand with long claws bursting out of the middle · the title art · no cast, no slogan
            front: { layout: "clawmoon", bg: "#04030c", titleImg: "images/movies/moonchild2_title.webp", noCast: true },
            // 뒷표지: one still · 줄거리 · 주연 (파댕이 · 힘쎈이 only) · 제작년월일 · logo
            back: { layout: "still1", leads: [TOM, SAGE], minimal: true, stills: [
                { bg: "lake", cap: "T.O? 장난치지 마…!", who: [{ r: LING, expr: "scared", pose: "shrug", outfit: "bikini" }, { r: TOM, expr: "beast", wolf: "full" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: blood runs down a black screen over the English title · a wolf's claw tears it and the Korean title comes in (출연 배우는 보여주지 않음)
            { k: "title", sec: 7, style: "blood", koImg: "images/movies/moonchild2_title.webp", koAt: 3600, koSfx: "slash", koClaw: true, music: "fullmoon" },
            // Scene 1 · Tom의 꿈속 — the old footage: his father Denis turns into a wolf (늑대인간의 밤)
            { k: "scene", n: 1, place: "Tom의 꿈속", music: "heartbeat", sec: 10, bg: "woods", fx: "moon", footage: true, who: [DENIS],
                cast: { [DENIS]: { expr: "sweat", act: "shake" } },
                lines: [
                    ["", "꿈속… 보름달이 뜬 숲속에 아버지 Denis가 서 있다."],
                    [DENIS, "크으으… 아아아악!!!", { expr: "beast", pose: "both", act: "wolfing", wolf: "half", sfx: "howl", flash: "red", set: { [DENIS]: { expr: "beast", wolf: "half", pose: "both", act: "wolfing" } } }],
                    ["", "Denis의 몸이 점점 늑대로 변해간다…", { sfx: "growl", set: { [DENIS]: { wolf: "full", act: "" } } }]] },
            // Scene 1 · 하우스 — Tom wakes up screaming
            { k: "scene", n: 1, place: "하우스 · 침실", sec: 11, bg: "bedroom", dark: true, who: [TOM, ERICA],
                cast: { [TOM]: { expr: "sleepy" }, [ERICA]: { expr: "sleepy" } },
                lines: [
                    [TOM, "으아아아악!!!", { expr: "scared", pose: "both", act: "shake", sfx: "scream", flash: true, music: "stop", set: { [ERICA]: { expr: "shock" } } }],
                    [ERICA, "여보, 괜찮아? 또 악몽 꿨어?", { expr: "sad", to: TOM }],
                    [TOM, "(식은땀을 닦으며) 괜찮아… 나 때문에 신경 쓰지 마.", { expr: "sweat", pose: "shrug" }],
                    [TOM, "당신은 아기 생각만 해. 태교에 집중해야지.", { expr: "happy", pose: "wave", to: ERICA, set: { [ERICA]: { expr: "shy" } } }]] },
            // Scene 2 · 탐정사무소 — Phil tells the new detective about the werewolf he shot
            { k: "scene", n: 2, place: "탐정사무소", music: "mystery", sec: 14, bg: "agency", who: [SAGE, PHIL],
                cast: { [PHIL]: { expr: "cool", pose: "hips" }, [SAGE]: { expr: "happy" } },
                lines: [
                    [PHIL, "Sage, 신입이니 들려주지. 몇 년 전 사람이 늑대로 변하는 사건이 있었어.", { expr: "cool", pose: "hips" }],
                    [PHIL, "그 괴물을… 내가 이 총으로 쏴 죽일 수밖에 없었지.", { expr: "blank", hold: "gun", pose: "point" }],
                    [SAGE, "에이~ 선배님, 늑대인간이요? 농담이시죠?", { expr: "roll", pose: "shrug" }],
                    [PHIL, "못 믿겠으면 이걸 봐. 그때 오려둔 신문 기사야.", { expr: "smug", hold: "paper", to: SAGE }],
                    [SAGE, "헉…! 이 시대에 어떻게 늑대인간 같은 괴물이 존재할 수 있죠?!", { expr: "shock", act: "shake" }],
                    [PHIL, "…믿든 말든, 자네 마음이지.", { expr: "blank", pose: "shrug" }]] },
            // Scene 3 · 숲속 — the bikers' party · the strip show
            { k: "scene", n: 3, place: "숲속 · 바이커들의 파티", music: MC2_THEME, sec: 22, bg: "camp", fx: "camp", amb: ["crickets", "chatter"], who: PARTY, props: ["🍺", "🏍️", "🍺"],
                cast: { [B3]: { expr: "excited", act: "dance" }, [TO]: { expr: "evil", hold: "radio" }, [LING]: { expr: "smug", outfit: "clothes" }, [SALLY]: { expr: "happy" }, [MIKE]: { expr: "excited", act: "hop" }, [BC3]: { expr: "happy", act: "dance" } },
                lines: [
                    ["", "어두운 밤, 숲속에 요란한 락음악이 울려 퍼지고… 바이커들이 술판을 벌이고 있다."],
                    [TO, "헤이~ 아가씨들! 분위기 좀 띄워봐! 스트립쇼 어때?!", { expr: "evil", pose: "point", to: LING }],
                    [MIKE, "벗어라! 벗어라! 벗어라!", { expr: "excited", pose: "both", act: "stomp" }],
                    [LING, "좋아~ 잘 봐둬!", { expr: "smug", act: "dance", sfx: "clap", set: { [LING]: { outfit: "bikini", act: "dance" }, [B3]: { act: "jump" }, [TO]: { expr: "excited", act: "jump" }, [MIKE]: { act: "jump" } } }],
                    [SALLY, "나, 나도…!", { expr: "shy", set: { [SALLY]: { outfit: "bikini", expr: "shy" } } }],
                    [TO, "에이~ Sally, 넌 Ling Ling보다 매력이 없잖아. 뭔가 더 보여줘야지!", { expr: "roll", pose: "shrug", to: SALLY, set: { [SALLY]: { expr: "annoyed" } } }],
                    [SALLY, "흥…! 그럼 이건 어때!", { expr: "angry", sfx: "clap", set: { [SALLY]: { nude: true, outfit: "", expr: "angry" } } }],
                    [TO, "오~ 이리 와봐. 한번 만져보자~", { expr: "evil", act: "sneak", to: SALLY }],
                    [SALLY, "만지지 마! 싫다고!!", { expr: "angry", act: "stomp", to: TO }],
                    ["", "기분이 상한 Sally가 자리를 박차고 숲속으로 사라진다.", { set: { [SALLY]: { gone: true } } }]] },
            // Scene 4 · 숲속 — Sally alone · the howl · the claws
            { k: "scene", n: 4, place: "숲속", music: "stop", sec: 17, bg: "woods", dark: true, fx: "shadow", who: [SALLY, TOM],
                cast: { [SALLY]: { expr: "sad" }, [TOM]: WOLF },
                lines: [
                    [SALLY, "(옷을 갈아입으며) 흑… 다들 날 뭘로 보는 거야…", { expr: "cry", act: "shake" }],
                    ["", "아우우우— 어디선가 늑대 울음소리가 들린다.", { sfx: "howl", set: { [SALLY]: { expr: "shock" } } }],
                    [SALLY, "…누구 있어? (뒤를 돌아본다) …아무도 없네.", { expr: "scared" }],
                    ["", "그 순간— 날카로운 늑대 손톱이 Sally의 얼굴을 할퀸다!", { claw: true, flash: "red", sfx: "slash", music: "chase" }],
                    [SALLY, "꺄아아악!! 살려줘!!", { expr: "scared", act: "run", sfx: "scream" }],
                    ["", "피를 흘리며 도망치던 Sally는 나뭇가지에 발이 걸려 넘어지고…", { sfx: "growl", set: { [SALLY]: { act: "fall", expr: "dizzy" }, [TOM]: { hid: false } } }],
                    ["", "뒤따라온 늑대인간이 그녀를 덮친다.", { flash: "red", claw: true, sfx: "scream", music: "stop", set: { [TOM]: { act: "jump" }, [SALLY]: { act: "dead" } } }]] },
            // Scene 5 · 숲속 — Mike goes to look for Sally
            { k: "scene", n: 5, place: "숲속 · 바이커들의 파티", music: MC2_THEME, sec: 10, bg: "camp", fx: "camp", amb: ["crickets", "chatter"], who: [B3, TO, LING, MIKE, BC3], props: ["🍺", "🏍️", "🍺"],
                cast: { [B3]: { expr: "excited", act: "dance" }, [TO]: { expr: "happy", hold: "radio" }, [LING]: { expr: "smug", outfit: "bikini" }, [MIKE]: { expr: "sweat" }, [BC3]: { expr: "happy", act: "dance" } },
                lines: [
                    [MIKE, "Sally 이 녀석, 왜 이렇게 안 와? 내가 찾아보고 올게.", { expr: "sweat", pose: "shrug" }],
                    [LING, "아마 어디서 혼자 Skinny Dipping 하고 있을걸~ 호숫가에 가봐.", { expr: "smug", pose: "point", to: MIKE }],
                    [MIKE, "오케이~ 호숫가로 가볼게!", { expr: "happy", pose: "wave", act: "run", set: { [MIKE]: { gone: true } } }]] },
            // Scene 6 · 숲속 호숫가 — Mike
            { k: "scene", n: 6, place: "숲속 호숫가", music: "heartbeat", sec: 11, bg: "lake", fx: "moon", who: [MIKE, TOM],
                cast: { [MIKE]: { expr: "sweat" }, [TOM]: WOLF },
                lines: [
                    ["", "호숫가 물결 위로 보름달이 비친다…"],
                    [MIKE, "Sally~! 어디 있어? Sally!!", { expr: "sweat", pose: "both" }],
                    ["", "등 뒤에서 누군가 뒤쫓는 느낌…", { sfx: "growl", set: { [MIKE]: { expr: "scared" } } }],
                    [MIKE, "누, 누구야…?! 으아아악!!", { expr: "scared", act: "shake", sfx: "scream", flash: "red", claw: true, music: "stop", set: { [TOM]: { hid: false, act: "jump" } } }],
                    ["", "Mike 역시 늑대인간에게 공격당해 목숨을 잃는다.", { set: { [MIKE]: { act: "dead", expr: "dizzy" } } }]] },
            // Scene 7 · 숲속 — T.O turns the radio off · Ling Ling and T.O go to the lake
            { k: "scene", n: 7, place: "숲속 · 바이커들의 파티", music: MC2_THEME, sec: 11, bg: "camp", fx: "camp", amb: ["crickets", "chatter"], who: [B3, TO, LING, BC3], props: ["🍺", "🏍️", "🍺"],
                cast: { [B3]: { expr: "happy", act: "dance" }, [TO]: { expr: "annoyed", hold: "radio" }, [LING]: { expr: "smug", outfit: "bikini" }, [BC3]: { expr: "happy", act: "dance" } },
                lines: [
                    [TO, "(라디오를 끄며) 에잇, 둘 다 왜 아직도 안 와? PARTY POOPERS 같으니라고!", { expr: "annoyed", hold: "radio", music: "stop", amb: "crickets", set: { [B3]: { act: "" }, [BC3]: { act: "" } } }],
                    [LING, "우리도 호숫가에 가보자~ 둘이 애정행각 중일지도 몰라~", { expr: "evil", to: TO }],
                    [TO, "좋지~ 난 훔쳐보는 걸 좋아하거든! 가자!", { expr: "evil", pose: "wave" }],
                    [B3, "너무 재밌게 놀다 오지는 마라~!", { expr: "tongue", pose: "wave", set: { [BC3]: { expr: "tongue", act: "laugh" } } }]] },
            // Scene 8 · 숲속 호숫가 — T.O in the water · Ling Ling teases · the wolf comes up with T.O's body
            { k: "scene", n: 8, place: "숲속 호숫가", music: "heartbeat", sec: 21, bg: "lake", fx: "moon", who: [LING, TO, TOM],
                cast: { [LING]: { expr: "sweat", outfit: "clothes" }, [TO]: { expr: "blank" }, [TOM]: WOLF },
                lines: [
                    [LING, "Mike~! Sally~! …아무 대답이 없네.", { expr: "sweat", pose: "both" }],
                    [TO, "에이, 그냥 포기하자. 대신 우리끼리 재밌는 거 하자고~", { expr: "evil", to: LING }],
                    ["", "T.O가 웃통을 벗고 Ling Ling에게 몸을 과시한다.", { set: { [TO]: { nude: true, act: "hop", pose: "both", expr: "cool" }, [LING]: { expr: "tongue", act: "laugh" } } }],
                    [TO, "Ling Ling~ 너도 들어와! 물 완전 시원해~", { expr: "love", pose: "wave", act: "swim", set: { [TO]: { act: "swim", expr: "love" } } }],
                    [LING, "흐흥~ 이거 보고 싶어? (윗옷을 벗어 비키니를 보여준다)", { expr: "smug", act: "dance", set: { [LING]: { outfit: "bikini", act: "" } } }],
                    ["", "그때— T.O가 무언가에 당겨지듯 물속으로 사라진다!", { sfx: "splash", flash: true, set: { [TO]: { gone: true } } }],
                    [LING, "T.O? 장난치지 마! …T.O!!", { expr: "scared", act: "shake" }],
                    ["", "물속에서 T.O의 시체를 문 거대한 늑대인간이 튀어나온다!!", { sfx: "growl", flash: "red", music: "chase", set: { [TOM]: { hid: false, act: "jump", held: { r: TO, expr: "dizzy", nude: true } } } }],
                    [LING, "꺄아아아악!!!", { expr: "scared", act: "run", sfx: "scream", set: { [LING]: { gone: true } } }]] },
            // Scene 9 · 숲속 — the party place, wrecked · Ling Ling
            { k: "scene", n: 9, place: "숲속 · 파티 장소", music: "stop", sec: 14, bg: "camp", dark: true, who: [B3, LING, BC3, TOM], props: ["🍺", "🏍️", "📻"],
                cast: { [B3]: { expr: "dizzy", act: "dead" }, [BC3]: { expr: "dizzy", act: "dead" }, [LING]: { expr: "scared", outfit: "bikini", act: "run" }, [TOM]: WOLF },
                lines: [
                    ["", "음악은 꺼져 있고… 파티 장소는 아수라장이 되어 있다.", { sfx: "sting" }],
                    [LING, "다들 어디… 헉!!", { expr: "shock", act: "shake" }],
                    [LING, "꺄아아악!! 죽었어…! 다 죽었어!!", { expr: "scared", act: "shake", sfx: "scream" }],
                    ["", "그때— 위에서 늑대인간이 뛰어내리며 그녀를 덮친다!", { flash: "red", claw: true, sfx: "growl", set: { [TOM]: { hid: false, act: "jump" } } }],
                    ["", "Ling Ling마저… 그렇게 숨을 거둔다.", { sfx: "slash", light: "black", set: { [LING]: { act: "dead", expr: "dizzy" } } }]] },
            // Scene 10 · 하우스 — Kiki calls · Tom snaps · the bloody clothes
            { k: "scene", n: 10, place: "하우스", music: "mystery", sec: 17, bg: "house", who: [TOM, ERICA], call: KIKI,
                cast: { [TOM]: { expr: "happy", hold: "phone" }, [ERICA]: { expr: "happy" } },
                lines: [
                    ["", "다음 날, Tom에게 멀리 이사 간 여동생 Kiki의 전화가 걸려온다.", { sfx: "ring" }],
                    [TOM, "Kiki! 오랜만이야, 거기서 잘 지내지?", { expr: "happy", hold: "phone" }],
                    [KIKI, "오빠… 숲속 살인사건 뉴스 봤어. 솔직히 말해. 오빠랑 관련 있지?", { expr: "angry" }],
                    [TOM, "무슨 소리야! 나랑은 아무 상관 없어!", { expr: "angry", hold: "phone", act: "stomp" }],
                    [ERICA, "여보, 무슨 일이야? 왜 그래?", { expr: "sad", to: TOM }],
                    [TOM, "신경 꺼! 당신이 알 거 없어!!", { expr: "angry", pose: "point", to: ERICA, set: { [ERICA]: { expr: "cry" } } }],
                    [ERICA, "…빨래나 할게.", { expr: "sad", set: { [TOM]: { gone: true } } }],
                    ["", "Tom의 옷을 빨래통에 넣으려던 Erica… 피 묻은 옷을 발견한다.", { sfx: "sting", flash: "red", set: { [ERICA]: { expr: "shock", act: "shake" } } }]] },
            // Scene 11 · 탐정사무소 — Denis's file · Tom and Kiki
            { k: "scene", n: 11, place: "탐정사무소", music: "mystery", sec: 10, bg: "agency", who: [PHIL, SAGE],
                cast: { [PHIL]: { expr: "blank", hold: "paper" }, [SAGE]: { expr: "blank" } },
                lines: [
                    [PHIL, "바이커 살인사건… 내가 겪은 그 사건이랑 너무 비슷해.", { expr: "blank", hold: "paper" }],
                    [PHIL, "Denis의 기록을 보니… 자식이 둘 있군. Tom과 Kiki.", { expr: "cool", hold: "book" }],
                    [PHIL, "Sage, 이 둘에게 연락 좀 해봐.", { pose: "point", to: SAGE }],
                    [SAGE, "(전화를 건다) …Tom은 안 받네요.", { expr: "sweat", hold: "phone", sfx: "ring" }]] },
            { k: "scene", n: 11, place: "탐정사무소", sec: 10, bg: "agency", who: [PHIL, SAGE], call: KIKI,
                cast: { [PHIL]: { expr: "blank" }, [SAGE]: { expr: "happy", hold: "phone" } },
                lines: [
                    [SAGE, "Kiki 씨죠? 오빠 Tom 씨에 대해 여쭤볼 게 있어서요.", { hold: "phone" }],
                    [KIKI, "요즘 오빠가 좀 이상해요… 주소 알려드릴게요. 꼭 가봐 주세요.", { expr: "sad" }],
                    [SAGE, "선배님, Tom의 집 주소를 알아냈어요!", { expr: "excited", hold: "phone", to: PHIL }]] },
            // Scene 12 · 하우스 — late at night · Erica's story · Tom turns · Phil shoots
            { k: "scene", n: 12, place: "하우스 · 늦은 밤", music: "tense", sec: 10, bg: "house", dark: true, fx: "moon", who: [PHIL, SAGE, TOM, ERICA],
                cast: { [PHIL]: { expr: "cool" }, [SAGE]: { expr: "blank" }, [TOM]: { expr: "roll" }, [ERICA]: { expr: "sad" } },
                lines: [
                    [PHIL, "Tom, 숲속 살인사건에 대해 아는 게 있나?", { expr: "cool", pose: "point", to: TOM }],
                    [TOM, "전 아무것도 몰라요. 그날 밤엔 집에 있었다고요.", { expr: "roll", pose: "shrug" }],
                    [ERICA, "탐정님… 잠깐 조용한 곳에서 얘기 좀 할 수 있을까요?", { expr: "sad", to: PHIL }]] },
            { k: "scene", n: 12, place: "하우스 · 부엌", sec: 10, bg: "house", dark: true, who: [ERICA, PHIL],
                cast: { [ERICA]: { expr: "sad" }, [PHIL]: { expr: "blank" } },
                lines: [
                    [ERICA, "사실… 남편 빨래에서 피 묻은 옷을 발견했어요.", { expr: "cry", act: "shake" }],
                    [PHIL, "역시… 이번 사건은 Tom과 관련이 있어.", { expr: "angry", pose: "hips" }],
                    ["", "그때— 거실에서 Sage의 비명이 들려온다!", { sfx: "scream", flash: "red", set: { [ERICA]: { expr: "scared" }, [PHIL]: { expr: "shock" } } }]] },
            { k: "scene", n: 12, place: "하우스 · 거실", music: "fullmoon", sec: 15, bg: "house", dark: true, fx: "moon", who: [ERICA, PHIL, SAGE, TOM],
                cast: { [ERICA]: { expr: "scared" }, [PHIL]: { expr: "shock", hold: "gun", pose: "point" }, [SAGE]: { expr: "dizzy", act: "fall" }, [TOM]: { expr: "beast", wolf: "half", pose: "both", act: "wolfing" } },
                lines: [
                    ["", "늑대인간으로 변해가는 Tom… 그 옆에 Sage가 신음하며 죽어가고 있다.", { sfx: "growl" }],
                    [SAGE, "서… 선배님… 으윽…", { expr: "dizzy", act: "fall", set: { [SAGE]: { act: "dead" } } }],
                    [TOM, "아우우우— 이건… 나의 아버지를 죽인 복수다!!", { expr: "beast", pose: "both", act: "wolfing", sfx: "howl", flash: "red", set: { [TOM]: { wolf: "full" } } }],
                    [PHIL, "Tom… 나도 정말 이러고 싶지 않았다.", { expr: "sad", hold: "gun", pose: "point", to: TOM }],
                    ["", "탕!! 탕!!", { sfx: "shot", flash: true, music: "stop", set: { [TOM]: { act: "dead" } } }],
                    ["", "이 모든 걸 지켜본 Erica는 정신을 잃고 쓰러진다.", { light: "black", set: { [ERICA]: { act: "fall", expr: "dizzy" } } }]] },
            // Scene 13 · 병원 — Erica wakes · the baby · Tom and Sage are dead
            { k: "scene", n: 13, place: "병원 · 병실", music: "lullaby", sec: 15, bg: "hospital", fx: "wake", who: [NURSE, ERICA, VINCENT, PHIL],
                cast: { [NURSE]: { expr: "happy" }, [ERICA]: { expr: "sleepy" }, [VINCENT]: { expr: "blank" }, [PHIL]: { expr: "blank" } },
                lines: [
                    [NURSE, "Erica 씨, 정신이 드세요?", { to: ERICA }],
                    ["", "Erica가 눈을 깜빡이며 깨어난다… 흐릿하던 얼굴들이 또렷해진다.", { set: { [ERICA]: { expr: "blank" } } }],
                    [NURSE, "축하드려요! 조산이었지만 아기는 건강하게 태어났어요~", { expr: "excited", to: ERICA, set: { [ERICA]: { expr: "happy", held: { r: BABY, expr: "sleepy", baby: true } } } }],
                    [PHIL, "고생 많았어요. 축하합니다.", { expr: "happy" }],
                    [ERICA, "탐정님… 제 남편이랑 Sage 씨는요…?", { expr: "sad", to: PHIL }],
                    [PHIL, "……안타깝게도 Tom과 Sage는… 세상을 떠났습니다.", { expr: "sad", set: { [ERICA]: { expr: "cry" } } }],
                    [VINCENT, "산모분께 따로 드릴 말씀이 있어서요. 잠시 자리 좀 비켜주시겠어요?", { expr: "blank", set: { [NURSE]: { gone: true }, [PHIL]: { gone: true } } }]] },
            // Dr. Vincent: the baby's heart · the unknown DNA
            { k: "scene", n: 13, place: "병원 · 병실", music: "mystery", sec: 13, bg: "hospital", who: [ERICA, VINCENT], held: { [ERICA]: { r: BABY, expr: "sleepy", baby: true } },
                cast: { [ERICA]: { expr: "sad" }, [VINCENT]: { expr: "blank" } },
                lines: [
                    [VINCENT, "아기는 정상적으로 태어났지만… 다른 아기들과 달리 굉장히 혈기왕성하고 심장박동이 매우 빠릅니다.", { expr: "sweat", amb: ["room", "heartbeat"] }],
                    [VINCENT, "혈액에선 이상징후가 없었는데… DNA 검사에서 한 번도 발견된 적 없는 고대 특수 종족의 DNA가 나왔어요.", { expr: "shock" }],
                    [VINCENT, "정말… 흥미롭군요.", { expr: "evil" }],
                    ["", "Erica는 품에 안긴 아기를 가만히 바라본다…", { set: { [ERICA]: { expr: "sad" } } }]] },
            // 클로즈업 — the baby's eyes turn red
            { k: "scene", n: 13, place: "병원 · 병실", music: "fullmoon", sec: 7, bg: "hospital", close: true, who: [BABY],
                cast: { [BABY]: { expr: "sleepy", swaddle: true } },
                lines: [
                    ["", "……"],
                    ["", "아기의 눈동자가 살짝… 빨갛게 변한다.", { sfx: "growl", flash: "red", set: { [BABY]: { expr: "redeye" } } }]] },
            { k: "end", sec: 4, text: "The End", credits: true, music: "fullmoon" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 늑대인간 (Moonchild 3: Werewolf · the admin's own idea · Movie Screen)
//   music: audio/movies/moonchild3_theme.mp3 · title art: images/movies/moonchild3_title*.png
//   new here: title style "jungle" (+ peek: who looks down from the plane) · cast { only, bg } · bg jungle / junglenight / village / hut
//   · fx bonfire / ritual · line pop { e, at, fly } · act kneel · hold knife / bow / pighead / necklace · look { tribal, beads } · wolf eyes "yellow"
const MC3_THEME = "audio/movies/moonchild3_theme.mp3";
const moonchild3 = () => {
    const P = n => findPid(n);
    const JIMMY = "Jimmy", JORDAN = "Jordan", MISSY = "Missy", KUMI = "Kumi", ARCH = "Archaeologist", NUKA = "Chief Nuka", BIZO = "Bizo",
        PILOT = "Pilot", DNA = "DNA Researcher", T1 = "Tribal Member #1", T2 = "Tribal Member #2", T3 = "Tribal Member #3";
    const FRIENDS = [JIMMY, JORDAN, MISSY, KUMI, ARCH], TRIBE = [BIZO, T1, T2, T3];
    const WOLF = { wolf: "full", expr: "beast", pose: "both" };
    return {
        id: "m_moonchild3", builtin: true,
        en: "Moonchild 3: Werewolf", ko: "늑대인간",
        brand: "moviescreen", nation: "Emo World", date: "68-10-07", creator: "James", stock: { maps: 34, shops: 40 },
        // 💀 Body Count (in the order they die)
        bodyCount: [
            { r: KUMI, scene: "Scene 7 · 부족의 집", how: "인기척에 밖으로 나갔다가 늑대인간이 된 Jimmy에게 습격당함." },
            { r: ARCH, scene: "Scene 7 · 부족의 집", how: "도망치다 Bizo가 쏜 부족의 화살에 머리를 맞고 사망." },
            { r: BIZO, scene: "Scene 7 · 부족의 집", how: "다시 화살을 꺼내려던 순간, 노란 눈으로 돌아온 늑대인간 Jimmy에게 살해됨." },
            { r: JIMMY, scene: "Scene 7 · 부족의 집", how: "늑대인간의 피를 원한 Chief Nuka의 칼에 찔려 사망." },
            { r: NUKA, scene: "Scene 7 · 부족의 집", how: "Missy를 공격하려다 Jordan이 내리꽂은 Bizo의 화살에 눈을 찔려 사망." }
        ],
        genres: ["공포", "스릴러"], rating: "emo", stars: 3, quality: 2, lgbtq: false,
        cast: [
            { ko: "전구곰돌이", pid: P("전구곰돌이"), role: JIMMY, part: "lead" },
            { ko: "잘안풀리는개미", pid: P("잘안풀리는개미"), role: JORDAN, part: "lead" },
            { ko: "덩찌", pid: P("덩찌"), role: MISSY, part: "lead", look: { outfit: "clothes" } },
            { ko: "마리드", pid: P("마리드"), role: KUMI, part: "lead", look: { outfit: "clothes" } },
            { ko: "깔깔구름", pid: P("깔깔구름"), role: ARCH, part: "lead" },
            { ko: "고동비네할아버지", pid: P("고동비네할아버지"), role: NUKA, part: "lead", look: { tribal: true } },
            { ko: "TD이모부", pid: P("TD이모부"), role: "Bizo, the Tribal Member", short: BIZO, part: "lead", nude: true },
            { ko: "케인이모부", pid: P("케인이모부"), role: PILOT, part: "support" },
            { ko: "파란눈동자세모", pid: P("파란눈동자세모"), role: DNA, part: "support" },
            { ko: "흑 (형)", pid: P("흑 (형)"), role: "Tribal Member", short: T1, part: "extra", nude: true },
            { ko: "누글이모", pid: P("누글이모"), role: "Tribal Member", short: T2, part: "extra", nude: true },
            { ko: "나병신", pid: P("나병신"), role: "Tribal Member", short: T3, part: "extra", nude: true }
        ],
        plot: "Jimmy는 DNA 연구센터로부터 Nuka 부족이 지닌 비밀을 파헤치기 위한 고대 정글로의 탐험을 제안받는다. 고민 끝에 Jimmy는 여자친구 및 그의 친구들과 정글 여행에 떠나기로 결정한다. 이윽고 Jimmy는 자신에 대한 무시무시한 정체를 알게되는데...",
        music: "fullmoon",
        cover: {
            // 중간표지: logo · the Korean title art standing tall · "Werewolf" small under it · a small still
            spine: { img: "images/movies/moonchild3_title_v.png", contain: true, sub: "en", enText: "Werewolf", bg: "linear-gradient(180deg, #0a0a0a, #052e16)",
                still: { bg: "junglenight", who: [{ r: JIMMY, ...WOLF }] } },
            // 앞표지: a forest under the full moon, a red-eyed werewolf glaring out of the middle · two small tilted stills · the title art big, "Werewolf" small · no cast, no slogan
            front: { layout: "wolfglare", bg: "#04030c", titleImg: "images/movies/moonchild3_title.png", plainImg: true, enText: "Werewolf", noCast: true, stills: [
                { bg: "village", who: [{ r: NUKA, expr: "redeye", pose: "both", tribal: true }, { r: BIZO, expr: "evil", hold: "bow", nude: "full" }] },
                { bg: "jungle", who: [{ r: KUMI, expr: "scared", pose: "shrug", outfit: "clothes" }, { r: JORDAN, expr: "shock", pose: "both" }] }
            ] },
            // 뒷표지: only the moon with a long-clawed wolf's hand cast over it like a shadow · the slogan · 제작년월일 · logo (no plot)
            back: { art: "clawshadow", promo: "충.격.공.포!! 괴물의 표적이 되지 마라!" }
        },
        script: [
            { k: "brand", sec: 3 },
            // Scene 1 · 하우스 — the DNA researcher calls Jimmy
            { k: "scene", n: 1, place: "하우스", music: "mystery", sec: 22, bg: "house", who: [JIMMY], call: DNA,
                cast: { [JIMMY]: { expr: "happy", hold: "phone" } },
                lines: [
                    ["", "어느 날, Jimmy에게 낯선 번호로 전화가 걸려온다.", { sfx: "ring" }],
                    [JIMMY, "여보세요? 누구시죠?", { hold: "phone" }],
                    [DNA, "DNA 연구센터입니다. Jimmy 씨, 당신의 몸에는 고대 DNA가 흐르고 있어요.", { expr: "blank" }],
                    [JIMMY, "네…? 고대 DNA요?", { expr: "shock", hold: "phone" }],
                    [DNA, "정글 깊은 곳의 Nuka 부족이 그 DNA의 근원을 알고 있죠. 정글 탐험을 제안드리고 싶습니다.", { expr: "smug" }],
                    [DNA, "모든 비용은 저희 연구소가 부담합니다. Jimmy 씨는 부족의 정보를 시스템에 등록하는 것만 도와주시면 돼요.", { expr: "happy" }],
                    [DNA, "비행기 조종사와, 부족과 대화할 고고학자도 붙여드리겠습니다.", { expr: "cool" }],
                    [JIMMY, "음… 조금만 생각해볼게요.", { expr: "sweat", hold: "phone", pose: "shrug" }]] },
            { k: "scene", n: 1, place: "하우스", sec: 17, bg: "house", who: [JIMMY], call: JORDAN,
                cast: { [JIMMY]: { expr: "sweat", hold: "phone" } },
                lines: [
                    ["", "고민하던 Jimmy는 친구 Jordan에게 전화를 건다.", { sfx: "ring" }],
                    [JIMMY, "Jordan, 이상한 전화를 받았어. 내 몸에 고대 DNA가 흐른대. 정글로 탐험을 가자는데…", { hold: "phone", expr: "sweat" }],
                    [JORDAN, "뭐?! 완전 흥미롭잖아! 공짜 정글 여행이라고? 당장 수락해!!", { expr: "excited" }],
                    [JORDAN, "Missy랑 Kumi도 데려가자. 이건 무조건 가야 돼!", { expr: "happy" }],
                    [JIMMY, "…에라 모르겠다!", { expr: "excited", hold: "phone", pose: "both" }]] },
            { k: "scene", n: 1, place: "하우스", sec: 11, bg: "house", who: [JIMMY], call: DNA,
                cast: { [JIMMY]: { expr: "cool", hold: "phone" } },
                lines: [
                    [JIMMY, "갈게요. 정글 탐험, 하겠습니다.", { hold: "phone", expr: "cool" }],
                    [DNA, "현명한 선택입니다. 같이 출발을 도울 고고학자와 조종사를 나중에 연결시켜주겠습니다.", { expr: "smug" }]] },
            // 제목 (the theme song starts): a plane flies over the jungle · Jimmy looks down from its window · the English title over the jungle, then the Korean title art spins in
            { k: "title", sec: 13, style: "jungle", peek: JIMMY, koImg: "images/movies/moonchild3_title.png", koAt: 9600, koSfx: "sting", music: MC3_THEME },
            // 출연 (the music goes on): the four leads over the jungle
            { k: "cast", sec: 12, only: [JIMMY, JORDAN, MISSY, KUMI], bg: "jungle" },
            // Scene 2 · 정글 — the pilot drops them off
            { k: "scene", n: 2, place: "정글", music: "stop", sec: 17, bg: "jungle", who: [PILOT, JIMMY, JORDAN, MISSY, KUMI, ARCH], props: ["✈️", "🌴"],
                cast: { [PILOT]: { expr: "cool" }, [JIMMY]: { expr: "happy" }, [JORDAN]: { expr: "excited" }, [MISSY]: { expr: "happy" }, [KUMI]: { expr: "happy" }, [ARCH]: { expr: "happy", hold: "book" } },
                lines: [
                    ["", "비행기가 정글 한가운데 공터에 내려앉는다."],
                    [PILOT, "다 왔습니다. Nuka 부족은 이 길을 따라 정글 깊숙이, 이틀 정도 걸어가면 나와요.", { pose: "point", expr: "cool" }],
                    [PILOT, "저는 여기 출발지에서 기다리고 있겠습니다. 조심들 하세요.", { pose: "wave" }],
                    [JORDAN, "좋아! 진짜 탐험의 시작이다~!", { expr: "excited", pose: "both", act: "hop" }],
                    [ARCH, "자, 저를 따라오세요.", { hold: "book", pose: "point" }]] },
            { k: "scene", n: 2, place: "정글 · 트레킹", sec: 20, bg: "jungle", fx: "shadow", who: [ARCH, JIMMY, JORDAN, MISSY, KUMI], props: ["🌴", "🌿", "🌴"],
                cast: { [ARCH]: { expr: "happy", hold: "book" }, [JIMMY]: { expr: "sweat" }, [JORDAN]: { expr: "happy" }, [MISSY]: { expr: "sweat" }, [KUMI]: { expr: "happy" } },
                lines: [
                    ["", "울창한 정글 속을 헤치며 일행이 걷는다…"],
                    ["", "Kumi의 뒤로… 무언가가 스윽 지나간다.", { sfx: "sting", set: { [KUMI]: { expr: "blank" } } }],
                    [KUMI, "…뭐야? (뒤를 돌아본다) …아무것도 없네.", { expr: "sweat", act: "who" }],
                    ["", "그때— Kumi의 뒤에서 커다란 뱀이 고개를 든다!", { pop: { e: "🐍", at: KUMI, cls: "snake" } }],
                    [KUMI, "꺄아아악!! 뱀이야!!", { expr: "scared", act: "shake", sfx: "scream", pose: "both" }],
                    [JORDAN, "쉿, 괜찮아 괜찮아. 가만히 있으면 가버려. 벌써 절반이나 왔어, 조금만 힘내자.", { expr: "happy", to: KUMI, set: { [KUMI]: { expr: "cry", act: "" } } }]] },
            // Scene 3 · 정글 중간지점 — the camp · the fire · the full moon
            { k: "scene", n: 3, place: "정글 중간지점", music: "mystery", sec: 13, bg: "junglenight", fx: "bonfire", who: [JIMMY, JORDAN, ARCH],
                cast: { [JIMMY]: { expr: "happy", act: "stomp" }, [JORDAN]: { expr: "happy", act: "hop" }, [ARCH]: { expr: "sleepy" } },
                lines: [
                    ["", "해가 지고, Jimmy와 Jordan이 텐트를 친다.", { sfx: "clap" }],
                    [ARCH, "하암… 전 먼저 자겠습니다. 내일도 많이 걸어야 해요.", { expr: "sleepy", pose: "wave" }],
                    ["", "고고학자가 먼저 텐트로 들어간다.", { set: { [ARCH]: { gone: true }, [JIMMY]: { act: "" }, [JORDAN]: { act: "" } } }]] },
            { k: "scene", n: 3, place: "정글 중간지점 · 모닥불", sec: 18, bg: "junglenight", fx: "bonfire", who: [JIMMY, JORDAN, MISSY, KUMI],
                cast: { [JIMMY]: { expr: "happy" }, [JORDAN]: { expr: "happy" }, [MISSY]: { expr: "happy" }, [KUMI]: { expr: "happy" } },
                lines: [
                    ["", "모닥불 가에 넷이 둘러앉는다.", { amb: ["crickets", "wind"] }],
                    [MISSY, "Jimmy, 근데 너희 가족은 어떤 과거가 있었던 거야? 그 DNA라는 거 말이야.", { expr: "blank", to: JIMMY }],
                    [JIMMY, "(짜증스럽게) 나도 몰라! 복잡하다고. 나도 궁금해서 가는 거야.", { expr: "annoyed", pose: "shrug" }],
                    [MISSY, "…알았어, 미안.", { expr: "sad" }]] },
            { k: "scene", n: 3, place: "정글 중간지점 · 모닥불", music: "heartbeat", sec: 16, bg: "junglenight", fx: "moon", who: [JIMMY, JORDAN, MISSY, KUMI],
                cast: { [JIMMY]: { expr: "blank" }, [JORDAN]: { expr: "happy" }, [MISSY]: { expr: "blank" }, [KUMI]: { expr: "blank" } },
                lines: [
                    ["", "나무 사이로 보름달이 떠오른다…", { sfx: "howl" }],
                    ["", "Jimmy의 몸이 부르르 떨린다.", { set: { [JIMMY]: { expr: "sweat", act: "shake" } } }],
                    [JORDAN, "Jimmy, 괜찮아?", { expr: "sad", to: JIMMY }],
                    [JIMMY, "…피곤해서 그래. 먼저 잘게.", { expr: "sweat", set: { [JIMMY]: { gone: true } } }],
                    [KUMI, "Jimmy 좀 이상하지 않아…?", { expr: "blank", to: MISSY, set: { [MISSY]: { expr: "sweat" } } }]] },
            // Scene 4 · 정글 → Nuka 부족 마을 — the ritual · the Chief kneels · the pig's head
            { k: "scene", n: 4, place: "정글", music: "stop", sec: 8, bg: "jungle", who: FRIENDS, props: ["🌴", "🌿", "🌴"],
                cast: { [JIMMY]: { expr: "blank" }, [JORDAN]: { expr: "sweat" }, [MISSY]: { expr: "sweat" }, [KUMI]: { expr: "sweat" }, [ARCH]: { expr: "excited", hold: "book" } },
                lines: [
                    ["", "다음 날, 일행은 정글을 헤매고…"],
                    [ARCH, "여러분! 거의 다 왔어요! 저기가 바로 Nuka 부족이 사는 곳입니다!", { expr: "excited", pose: "point", act: "hop" }]] },
            { k: "scene", n: 4, place: "Nuka 부족 마을 · 의식", music: "tense", sec: 17, bg: "village", fx: "ritual", amb: ["wind", "chatter"], who: [NUKA, ...TRIBE, ...FRIENDS], fullNude: TRIBE,
                cast: { [NUKA]: { expr: "cool", pose: "both" }, [BIZO]: { expr: "excited", act: "dance" }, [T1]: { expr: "excited", act: "dance" }, [T2]: { expr: "happy", act: "dance" }, [T3]: { expr: "excited", act: "dance" },
                    [JIMMY]: { expr: "blank" }, [JORDAN]: { expr: "blank" }, [MISSY]: { expr: "blank" }, [KUMI]: { expr: "blank" }, [ARCH]: { expr: "blank" } },
                lines: [
                    ["", "부족 마을에선 의식이 한창이다. 돼지머리를 둘러싸고 불길이 타오른다.", { sfx: "drum" }],
                    [NUKA, "우가 툼바! 우가 툼바 냐!!", { expr: "excited", pose: "both" }],
                    ["", "전통 옷을 입은 Chief Nuka… 그리고 Bizo와 부족원들은 모두 알몸이다.", { set: { [BIZO]: { act: "jump" }, [T2]: { act: "hop" } } }],
                    ["", "Jimmy와 친구들은 멍하니 그 광경을 바라본다…", { set: { [JORDAN]: { expr: "shock" }, [MISSY]: { expr: "shy" }, [KUMI]: { expr: "shock" } } }]] },
            { k: "scene", n: 4, place: "Nuka 부족 마을", music: "mystery", sec: 26, bg: "village", amb: ["wind", "birds"], who: [NUKA, BIZO, JIMMY, JORDAN, MISSY, KUMI, ARCH], fullNude: [BIZO],
                cast: { [NUKA]: { expr: "happy" }, [BIZO]: { expr: "happy" }, [JIMMY]: { expr: "blank" }, [JORDAN]: { expr: "sweat" }, [MISSY]: { expr: "sweat" }, [KUMI]: { expr: "sweat" }, [ARCH]: { expr: "happy", hold: "book" } },
                lines: [
                    ["", "의식이 끝나자, Chief Nuka가 일행에게 다가온다."],
                    [NUKA, "우바 카라마! 니쿠 니쿠 와!", { expr: "happy", pose: "wave" }],
                    ["", "그리고… Jimmy 앞에 무릎을 꿇는다!", { set: { [NUKA]: { act: "kneel", expr: "love" }, [JIMMY]: { expr: "shock" }, [JORDAN]: { expr: "shock" }, [MISSY]: { expr: "shock" }, [KUMI]: { expr: "shock" } } }],
                    [JIMMY, "어, 어…? 왜 이러세요?!", { expr: "sweat", pose: "shrug" }],
                    [ARCH, "(통역하며) Jimmy 씨가 족장님 친척의 조상님을 닮으셨답니다.", { expr: "blank", hold: "book" }],
                    ["", "Bizo가 잘 구운 돼지머리를 내민다.", { set: { [NUKA]: { act: "" }, [BIZO]: { hold: "pighead", pose: "point", expr: "excited" } } }],
                    [JORDAN, "우웩… 괜찮아요, 괜찮아요!", { expr: "roll", pose: "shrug", set: { [MISSY]: { expr: "annoyed" }, [KUMI]: { expr: "annoyed" }, [JIMMY]: { expr: "annoyed" } } }],
                    [BIZO, "(중얼중얼) 쿠루 바… 울프 마라 쿠…", { expr: "evil", hold: "pighead" }],
                    [KUMI, "방금 뭐라고 한 거예요?", { expr: "blank", to: ARCH }],
                    [ARCH, "아, 아무것도 아니에요. 신경 쓰지 마세요.", { expr: "sweat", hold: "book" }]] },
            // Scene 5 · 부족의 집 — the full moon · Jimmy wakes · the Chief's red eyes
            { k: "scene", n: 5, place: "부족의 집", music: "heartbeat", sec: 13, bg: "hut", dark: true, who: [JORDAN, MISSY, JIMMY, KUMI, ARCH],
                cast: { [JORDAN]: { expr: "sleepy", act: "sleep" }, [MISSY]: { expr: "sleepy", act: "sleep" }, [JIMMY]: { expr: "sleepy", act: "sleep" }, [KUMI]: { expr: "sleepy", act: "sleep" }, [ARCH]: { expr: "sleepy", act: "sleep" } },
                lines: [
                    ["", "보름달이 뜬 밤. 모두 부족의 집에서 잠들어 있다…", { sfx: "howl" }],
                    ["", "인기척에 Jimmy가 눈을 뜬다.", { set: { [JIMMY]: { expr: "blank", act: "" } } }],
                    [JIMMY, "(속삭이며) …족장이랑 Bizo가 없잖아?", { expr: "sweat", act: "who" }],
                    ["", "Jimmy는 조용히 밖으로 나간다.", { set: { [JIMMY]: { gone: true } } }]] },
            { k: "scene", n: 5, place: "Nuka 부족 마을 · 한밤중", sec: 16, bg: "village", dark: true, fx: "moon", who: [NUKA, BIZO, JIMMY], fullNude: [BIZO],
                cast: { [NUKA]: { expr: "evil", pose: "both" }, [BIZO]: { expr: "evil", pose: "both" }, [JIMMY]: { expr: "sweat", hid: true } },
                lines: [
                    ["", "달빛 아래, Chief Nuka와 Bizo가 알 수 없는 주문을 중얼거리며 의식을 치르고 있다.", { sfx: "drum" }],
                    [NUKA, "울프 마라… 쿠루 쿠루 바…", { expr: "evil", pose: "both", act: "shake" }],
                    ["", "숨어서 지켜보는 Jimmy…", { set: { [JIMMY]: { hid: false, expr: "scared" } } }],
                    ["", "그 순간— 족장의 눈이 붉게 변하며 Jimmy와 눈이 마주친다!", { flash: "red", sfx: "sting", set: { [NUKA]: { expr: "redeye", act: "" } } }],
                    ["", "Jimmy는 황급히 집 안으로 뛰어 들어간다.", { set: { [JIMMY]: { act: "run", expr: "scared", gone: true } } }]] },
            // Scene 6 · 정글 — the secret · the bone necklace
            { k: "scene", n: 6, place: "정글 · 부족 마을 앞", music: "mystery", sec: 28, bg: "jungle", who: [JIMMY, ARCH, NUKA, JORDAN, MISSY, KUMI],
                cast: { [JIMMY]: { expr: "angry" }, [ARCH]: { expr: "blank", hold: "book" }, [NUKA]: { expr: "cool" }, [JORDAN]: { expr: "blank" }, [MISSY]: { expr: "blank" }, [KUMI]: { expr: "blank" } },
                lines: [
                    [JIMMY, "족장님, 대체 무슨 비밀을 갖고 있는 거죠? 어젯밤 그건 뭐였어요?", { expr: "angry", pose: "point", to: NUKA }],
                    [NUKA, "와카 루 울프… 니쿠 마라 바.", { expr: "cool" }],
                    [ARCH, "(통역하며) …Jimmy 씨는 늑대인간의 후손이랍니다.", { expr: "shock", hold: "book", set: { [JORDAN]: { expr: "shock" }, [MISSY]: { expr: "shock" }, [KUMI]: { expr: "shock" } } }],
                    [ARCH, "옛날 늑대인간 부족이 이 부족과 대대로 함께 살았는데, 그중 하나가 Nuka 부족원과 사랑에 빠졌고…", { hold: "book" }],
                    [ARCH, "Nuka 부족의 한 여자가 늑대인간의 아이를 갖게 되었다고요.", { expr: "sweat", hold: "book" }],
                    [ARCH, "늑대인간 부족은 아주 강했기 때문에, Nuka 부족은 언제나 그들을 우상처럼 섬겨왔답니다.", { hold: "book" }],
                    ["", "Chief Nuka가 우상의 표시로 Jimmy에게 뼈 목걸이를 건넨다.", { set: { [NUKA]: { hold: "necklace", pose: "point" } } }],
                    [JIMMY, "…이걸 저한테요?", { expr: "blank", set: { [NUKA]: { hold: "", pose: "down", expr: "happy" }, [JIMMY]: { beads: true } } }]] },
            // Scene 7 · 부족의 집 — the full moon again · Kumi · the blood ritual · the arrows · the knife
            { k: "scene", n: 7, place: "부족의 집", music: "heartbeat", sec: 14, bg: "hut", dark: true, who: [JORDAN, MISSY, KUMI, ARCH],
                cast: { [JORDAN]: { expr: "sleepy", act: "sleep" }, [MISSY]: { expr: "sleepy", act: "sleep" }, [KUMI]: { expr: "sleepy", act: "sleep" }, [ARCH]: { expr: "sleepy", act: "sleep" } },
                lines: [
                    ["", "다시 보름달이 뜬 밤. 내일 떠날 채비를 마치고 모두 잠자리에 든다…"],
                    ["", "인기척에 Kumi가 눈을 뜬다.", { set: { [KUMI]: { expr: "blank", act: "" } } }],
                    [KUMI, "…Jimmy? 족장님이랑 Bizo도 없네…?", { expr: "sweat", act: "who" }],
                    ["", "Kumi는 조심스럽게 밖으로 나간다.", { set: { [KUMI]: { gone: true } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 한밤중", sec: 12, bg: "village", dark: true, fx: "moon", who: [KUMI, JIMMY],
                cast: { [KUMI]: { expr: "sweat" }, [JIMMY]: { ...WOLF, beads: true, hid: true } },
                lines: [
                    [KUMI, "Jimmy~? 어디 있어…?", { expr: "sweat", pose: "both" }],
                    ["", "아우우우— 바로 뒤에서 들리는 울음소리.", { sfx: "howl", set: { [KUMI]: { expr: "scared" } } }],
                    ["", "늑대인간이 된 Jimmy가 Kumi를 덮친다!", { flash: "red", claw: true, sfx: "growl", music: "chase", set: { [JIMMY]: { hid: false, act: "jump" } } }],
                    [KUMI, "꺄아아아악!!!", { expr: "scared", act: "shake", sfx: "scream", set: { [KUMI]: { act: "dead", expr: "dizzy" }, [JIMMY]: { act: "" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", music: "tense", sec: 14, bg: "village", dark: true, fx: "moon", who: [ARCH, JORDAN, MISSY, KUMI, JIMMY, NUKA, BIZO], fullNude: [BIZO],
                cast: { [ARCH]: { expr: "shock" }, [JORDAN]: { expr: "shock" }, [MISSY]: { expr: "shock" }, [KUMI]: { expr: "dizzy", act: "dead" }, [JIMMY]: { ...WOLF }, [NUKA]: { expr: "redeye", pose: "both" }, [BIZO]: { expr: "evil", pose: "both" } },
                lines: [
                    ["", "비명 소리에 뛰쳐나온 고고학자, Jordan, Missy…", { sfx: "sting" }],
                    ["", "Bizo와 족장, 그리고 늑대인간 Jimmy가 의식을 치르며 Kumi의 피를 마시고 있다!", { flash: "red", sfx: "growl" }],
                    [MISSY, "꺄아악!! Kumi!!!", { expr: "scared", act: "shake", sfx: "scream" }],
                    [ARCH, "으, 으아아…!", { expr: "scared", act: "run", set: { [ARCH]: { gone: true } } }]] },
            // 클로즈업 — the Archaeologist runs off on his own · Bizo's arrow
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 11, bg: "village", dark: true, close: true, who: [ARCH],
                cast: { [ARCH]: { expr: "scared" } },
                lines: [
                    ["", "혼자 살겠다고 몰래 도망치려는 고고학자…", { set: { [ARCH]: { act: "run", expr: "sweat" } } }],
                    [ARCH, "(헐떡이며) 난… 난 여기서 죽을 수 없어…!", { expr: "scared" }],
                    ["", "휙— 어둠 속에서 Bizo의 화살이 날아온다!", { pop: { e: "🏹", at: ARCH, fly: true }, set: { [ARCH]: { act: "", expr: "shock" } } }],
                    ["", "화살이 고고학자의 머리에 꽂힌다.", { sfx: "slash", flash: "red", light: "black", pop: { e: "🏹", at: ARCH, stay: true, cls: "stuck" }, set: { [ARCH]: { expr: "dizzy", act: "fall" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 14, bg: "village", dark: true, fx: "moon", who: [JORDAN, MISSY, KUMI, JIMMY, NUKA, BIZO], fullNude: [BIZO],
                cast: { [JORDAN]: { expr: "scared" }, [MISSY]: { expr: "scared" }, [KUMI]: { expr: "dizzy", act: "dead" }, [JIMMY]: { ...WOLF }, [NUKA]: { expr: "redeye", pose: "both" }, [BIZO]: { expr: "evil", hold: "bow", pose: "point" } },
                lines: [
                    [BIZO, "울프 마라! 쿠루 바!!", { expr: "evil", hold: "bow", pose: "point", to: JORDAN }],
                    [JORDAN, "Jimmy!! 제발 정신 차려! 우리 좀 도와줘!!", { expr: "cry", pose: "both", to: JIMMY }],
                    ["", "혼란스러워하는 늑대인간 Jimmy…", { set: { [JIMMY]: { act: "shake" } } }],
                    ["", "붉은 눈이… 노랗게 변한다.", { sfx: "sting", set: { [JIMMY]: { eyes: "yellow", act: "" } } }]] },
            // 클로즈업 — Bizo, torn down by the werewolf
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 9, bg: "village", dark: true, close: true, who: [BIZO], fullNude: [BIZO],
                cast: { [BIZO]: { expr: "evil", hold: "bow", pose: "point" } },
                lines: [
                    ["", "Bizo가 다시 화살을 꺼내는 순간—", { sfx: "sting" }],
                    ["", "늑대인간 Jimmy가 그를 덮친다!", { flash: "red", claw: true, sfx: "growl", set: { [BIZO]: { expr: "scared", act: "shake", hold: "", pose: "both" } } }],
                    [BIZO, "크아아아악!!", { expr: "scared", sfx: "scream", flash: "red", claw: true, light: "black", set: { [BIZO]: { expr: "dizzy", act: "fall", hold: "" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 6, bg: "village", dark: true, fx: "moon", who: [JORDAN, MISSY, KUMI, BIZO, JIMMY, NUKA], fullNude: [BIZO],
                cast: { [JORDAN]: { expr: "shock" }, [MISSY]: { expr: "shock" }, [KUMI]: { expr: "dizzy", act: "dead" }, [BIZO]: { expr: "dizzy", act: "dead" }, [JIMMY]: { ...WOLF, eyes: "yellow" }, [NUKA]: { expr: "angry", hold: "knife", pose: "point" } },
                lines: [
                    [NUKA, "우리는 너처럼 강해지기 위해 늑대인간의 피를 원한다!", { expr: "angry", hold: "knife", pose: "point", to: JIMMY }]] },
            // 클로즈업 — the Chief's knife · the werewolf falls
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 5, bg: "village", dark: true, close: true, who: [NUKA],
                cast: { [NUKA]: { expr: "angry", hold: "knife", pose: "point" } },
                lines: [
                    ["", "족장이 칼로 늑대인간 Jimmy를 찌른다!", { flash: "red", sfx: "slash", set: { [NUKA]: { expr: "evil", hold: "knife", pose: "both" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 8, bg: "village", dark: true, close: true, who: [JIMMY],
                cast: { [JIMMY]: { ...WOLF, eyes: "yellow" } },
                lines: [
                    [JIMMY, "크르릉… 아우우…", { sfx: "howl", act: "shake" }],
                    ["", "칼에 찔린 늑대인간 Jimmy가 숨을 거둔다.", { flash: "red", light: "black", set: { [JIMMY]: { act: "fall" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 12, bg: "village", dark: true, fx: "moon", who: [JORDAN, MISSY, KUMI, BIZO, JIMMY, NUKA], fullNude: [BIZO],
                cast: { [JORDAN]: { expr: "scared" }, [MISSY]: { expr: "scared" }, [KUMI]: { expr: "dizzy", act: "dead" }, [BIZO]: { expr: "dizzy", act: "dead" }, [JIMMY]: { ...WOLF, eyes: "yellow", act: "dead" }, [NUKA]: { expr: "redeye", hold: "knife", pose: "both" } },
                lines: [
                    ["", "흘러나온 Jimmy의 피를 마신 족장이 Jordan과 Missy를 바라본다.", { sfx: "growl" }],
                    [NUKA, "이제는 내가 가장 강력한 부족이다!!!", { expr: "beast", hold: "knife", pose: "both", act: "wolfing", sfx: "howl", flash: "red" }],
                    ["", "족장이 칼을 들고 Missy에게 달려든다—", { set: { [NUKA]: { act: "sneak", expr: "beast", hold: "knife" }, [MISSY]: { expr: "scared", act: "shake" } } }]] },
            // 클로즈업 — Jordan drives Bizo's arrow into the Chief's eye
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 5, bg: "village", dark: true, close: true, who: [JORDAN],
                cast: { [JORDAN]: { expr: "angry", pose: "both" } },
                lines: [
                    ["", "Jordan이 떨어진 Bizo의 화살을 주워 든다—", { sfx: "sting", pop: { e: "🏹", at: JORDAN, stay: true, cls: "grab" }, set: { [JORDAN]: { act: "push" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 8, bg: "village", dark: true, close: true, who: [NUKA],
                cast: { [NUKA]: { expr: "beast", hold: "knife", pose: "both" } },
                lines: [
                    ["", "…그리고 Nuka의 눈에 내리꽂는다!", { flash: "red", sfx: "slash", pop: { e: "🏹", at: NUKA, stay: true, cls: "stuck" }, set: { [NUKA]: { expr: "dizzy", act: "shake", hold: "" } } }],
                    [NUKA, "크억…!!", { expr: "dizzy", music: "stop", light: "black", set: { [NUKA]: { act: "fall" } } }]] },
            { k: "scene", n: 7, place: "Nuka 부족 마을 · 피의 의식", sec: 9, bg: "village", dark: true, fx: "moon", who: [JORDAN, MISSY, KUMI, BIZO, JIMMY, NUKA], fullNude: [BIZO],
                cast: { [JORDAN]: { expr: "cry" }, [MISSY]: { expr: "cry" }, [KUMI]: { expr: "dizzy", act: "dead" }, [BIZO]: { expr: "dizzy", act: "dead" }, [JIMMY]: { ...WOLF, eyes: "yellow", act: "dead" }, [NUKA]: { expr: "dizzy", act: "dead" } },
                lines: [
                    [MISSY, "흐흑… 흐아앙…", { expr: "cry", act: "shake" }],
                    ["", "Jordan과 Missy는 오열하며 부족의 집을 탈출한다.", { set: { [JORDAN]: { gone: true, act: "run" }, [MISSY]: { gone: true, act: "run" } } }]] },
            // Scene 8 · 정글 — the pilot · the Archaeologist's phone · the castle (quick: the pilot asks, Jordan answers, the phone rings)
            { k: "scene", n: 8, place: "정글 · 출발지", music: "mystery", sec: 8, bg: "jungle", who: [PILOT, JORDAN, MISSY], props: ["✈️", "🌴"],
                cast: { [PILOT]: { expr: "shock" }, [JORDAN]: { expr: "cry" }, [MISSY]: { expr: "cry" } },
                lines: [
                    [PILOT, "무슨 일이에요?! 다른 분들은요?", { expr: "shock", pose: "shrug", sec: 2.6 }],
                    [JORDAN, "끔찍했어요… 제발 빨리 여기서 떠나요!", { expr: "cry", pose: "both", sec: 2.8 }],
                    ["", "그때, Jordan의 가방 속 고고학자의 휴대폰이 울린다.", { sfx: "ring", sec: 2.6, set: { [JORDAN]: { hold: "phone", expr: "sweat" }, [PILOT]: { expr: "blank" } } }]] },
            { k: "scene", n: 8, place: "정글 · 출발지", sec: 21, bg: "jungle", who: [PILOT, JORDAN, MISSY], call: DNA, props: ["✈️", "🌴"],
                cast: { [PILOT]: { expr: "blank" }, [JORDAN]: { expr: "sweat", hold: "phone" }, [MISSY]: { expr: "sad" } },
                lines: [
                    [DNA, "아, 고고학자님? 깜빡하고 말씀 못 드린 게 있어서요.", { expr: "happy" }],
                    [JORDAN, "그 사람은 이미 죽었어요! 대체 무슨 일이 벌어지고 있는 거죠?!", { expr: "angry", hold: "phone", act: "stomp" }],
                    [DNA, "…Chief Nuka 부족과 연관된 DNA는 정글에서만 발견된 게 아니에요.", { expr: "blank" }],
                    [DNA, "고대의 어느 성에서도… 발견되었죠.", { expr: "evil", sfx: "sting" }],
                    [JORDAN, "당신들이 이 모든 걸 꾸민 거잖아!! (전화를 끊는다)", { expr: "angry", hold: "phone", pose: "point" }],
                    [MISSY, "(떨며) …우리가 비밀을 더 밝혀야 되지 않겠어…?", { expr: "sweat", act: "shake", music: "fullmoon", set: { [JORDAN]: { expr: "shock", hold: "" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true, music: MC3_THEME }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 저주받은고성 (Moonchild 4: Castle Freak · the admin's own idea · 拙作 ENT)
//   music: audio/movies/moonchild4_theme.mp3 (the TV ad) · moonchild4_car.mp3 (Revi's sports car) · moonchild4_sexy.mp3 (Chi Chi's dance)
//   covers: images/movies/moonchild4_front.webp (the werewolf · the castle · the title letters) · moonchild4_back.webp (the claw on her leg) — cut with CSS crops
//   new here: title style "storm" (+ koPic) · scene tv / cls · line win (a WIN card) / add / drop (set looks) · sets tvshow / busstop / bus / road / castleout / dining / castleroom / bath / castletop
//   · fx bus / busaway / busarrive / sportscar / storm / curtain / doorpeek / lens / gallery · sfx thunder / musicbox / engine / tvoff / horn · music "castle"
const MC4_THEME = "audio/movies/moonchild4_theme.mp3", MC4_CAR = "audio/movies/moonchild4_car.mp3", MC4_SEXY = "audio/movies/moonchild4_sexy.mp3";
const MC4_FRONT = "images/movies/moonchild4_front.webp", MC4_BACK = "images/movies/moonchild4_back.webp";
const MC4_TITLE = [0.02, 0.625, 0.975, 0.985];
// the six title letters (저 · 주 · 받 · 은 · 고 · 성) in the front picture
const MC4_GLYPHS = [[0.035, 0.63, 0.168, 0.95], [0.152, 0.63, 0.368, 0.95], [0.354, 0.63, 0.522, 0.95], [0.505, 0.63, 0.652, 0.95], [0.638, 0.63, 0.806, 0.95], [0.792, 0.63, 0.962, 0.95]];
const moonchild4 = () => {
    const P = n => findPid(n);
    const LINDA = "Linda", CAMDEN = "Camden", REVI = "Revi", CHICHI = "Chi Chi", JACOB = "Jacob", BONNIE = "Bonnie", CAM = "Cameraman",
        BUTLER = "Butler", MANDEL = "Mandel", YOLANDA = "Yolanda", AMY = "Amy", BOSS = "Linda's Boss", DRIVER = "Bus Driver";
    // the werewolf (nobody knows yet it's Revi: no name tag)
    const WOLF = { wolf: "full", expr: "beast", pose: "both", anon: true };
    const DEAD = { expr: "dizzy", act: "dead" };
    return {
        id: "m_moonchild4", builtin: true,
        en: "Moonchild 4: Castle Freak", ko: "저주받은고성",
        brand: "jolja", nation: "Emo World", date: "579-02-27", creator: "James", stock: { maps: 1, shops: 1 },
        // 💀 Body Count (in the order they die)
        bodyCount: [
            { r: AMY, scene: "Scene 5 · 숲속", how: "혼자 숲길을 걷다 갑자기 나타난 늑대인간의 습격을 받고 사망." },
            { r: YOLANDA, scene: "Scene 7 · 고성 2층", how: "샤워 중 커튼을 찢고 들어온 늑대인간에게 살해됨." },
            { r: MANDEL, scene: "Scene 9 · 고성 4층", how: "오르골 상자를 들고 달아났다가 피투성이로 발견됨.", off: true },
            { r: BONNIE, scene: "Scene 9 · 고성 4층", how: "Mandel의 시체를 보고 도망치려다 뒤에서 늑대인간에게 붙잡혀 사망." },
            { r: CHICHI, scene: "Scene 11 · 고성 3층", how: "카메라 앞에서 춤을 추다 늑대인간에게 살해됨." },
            { r: CAM, scene: "Scene 11 · 고성 3층", how: "정신을 차린 순간 늑대인간의 손톱에 할퀴어 사망." },
            { r: BUTLER, scene: "Scene 12 · 고성 1층", how: "거대한 늑대 같은 괴물에게 공격당해 1층에서 죽은 채 발견됨.", off: true },
            { r: JACOB, scene: "Scene 13 · 고성 5층", how: "늑대인간으로 변한 Revi에게 할퀴어 사망." },
            { r: REVI, scene: "Scene 13 · 고성 5층", how: "Camden이 등에 꽂은 식칼에 찔려 최후를 맞이함." }
        ],
        genres: ["공포"], rating: "flower", stars: 7, quality: 1, lgbtq: false,
        cast: [
            { ko: "꽃방귀토끼", pid: P("꽃방귀토끼"), role: LINDA, part: "lead", nude: true },
            { ko: "소동물이모부", pid: P("소동물이모부"), role: CAMDEN, part: "lead" },
            { ko: "여자투명인간", pid: P("여자투명인간"), role: "Revi, the MC", short: REVI, part: "lead" },
            { ko: "아름드리토끼", pid: P("아름드리토끼"), role: CHICHI, part: "lead", nude: true },
            { ko: "꽁지비", pid: P("꽁지비"), role: JACOB, part: "lead" },
            { ko: "찌덩", pid: P("찌덩"), role: BONNIE, part: "lead" },
            { ko: "나쁜스마일", pid: P("나쁜스마일"), role: CAM, part: "lead" },
            { ko: "뚜벅뚜벅곰", pid: P("뚜벅뚜벅곰"), role: BUTLER, part: "support" },
            { ko: "모스", pid: P("모스"), role: MANDEL, part: "support" },
            { ko: "완전에로년덩이", pid: P("완전에로년덩이"), role: YOLANDA, part: "support", nude: true },
            { ko: "지니고스트", pid: P("지니고스트"), role: AMY, part: "support" },
            { ko: "마종비", pid: P("마종비"), role: BOSS, part: "support" },
            { ko: "큰정사각형", pid: P("큰정사각형"), role: DRIVER, part: "support" }
        ],
        plot: "TV 리얼리티 쇼를 위해 비밀스러운 고성에 초대된 8명의 남녀들에게 무시무시한 일들이 벌어진다.",
        music: "castle",
        cover: {
            // 중간표지: logo · the title letters (cut out of the front picture) stacked tall · under them the werewolf's hand against the full moon (no English title, no still)
            spine: { art: "images/movies/moonchild4_spine_title.png", moonHand: { src: MC4_BACK, box: [0.17, 0.27, 0.47, 0.71] }, bg: "linear-gradient(180deg, #05060d, #0b1026 60%, #1e1b4b)" },
            // 앞표지: the admin's picture (the werewolf · the castle under the moon · the title letters) — no logo, no cast, no slogan
            front: { pic: { src: MC4_FRONT, size: [1152, 864], art: [0.06, 0, 0.94, 0.7], title: MC4_TITLE }, bg: "#05060d" },
            // 뒷표지: the admin's picture (the claw round her leg) · the plot · 제작년월일 · the logo
            back: { pic: { src: MC4_BACK, size: [1536, 1024], box: [0.02, 0.02, 0.98, 0.98] } }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: a night of thunder and lightning · the full moon rises · the English title, then (as it fades) the Korean title art slowly appears
            { k: "title", sec: 14, style: "storm", koPic: { src: MC4_FRONT, box: MC4_TITLE, size: [1152, 864] }, koAt: 8200, koSfx: "thunder", music: "castle" },
            // Scene 1 · TV 쇼 광고 — Revi, the new MC · the eight names (a WIN card each)
            { k: "scene", n: 1, place: "TV 쇼 광고 · Treasure Hunt", music: MC4_THEME, amb: [], sec: 44, bg: "tvshow", tv: "💎 Treasure Hunt", fx: "spot", who: [REVI],
                cast: { [REVI]: { expr: "excited", hold: "mic", pose: "wave" } },
                lines: [
                    [REVI, "안녕하세요~! 'Treasure Hunt'의 신입 MC, Revi입니다!", { hold: "mic", pose: "wave", expr: "excited", sec: 4 }],
                    [REVI, "이번 쇼의 기획은 바로 제가 맡았어요. 무대는… 무려 멋진 고성이랍니다!", { hold: "mic", pose: "both", sec: 4.5 }],
                    [REVI, "자, 드디어! 지원자들 중에 합격한 대망의 참가자들을 발표합니다!", { hold: "mic", expr: "excited", sec: 4 }],
                    [REVI, "첫 번째 참가자… Jacob!", { hold: "mic", pose: "point", win: JACOB, sfx: "clap", sec: 3.2 }],
                    [REVI, "Chi Chi!", { hold: "mic", pose: "point", win: CHICHI, sfx: "clap", sec: 3 }],
                    [REVI, "Mandel!", { hold: "mic", pose: "point", win: MANDEL, sfx: "clap", sec: 3 }],
                    [REVI, "Amy!", { hold: "mic", pose: "point", win: AMY, sfx: "clap", sec: 3 }],
                    [REVI, "Bonnie!", { hold: "mic", pose: "point", win: BONNIE, sfx: "clap", sec: 3 }],
                    [REVI, "Camden!", { hold: "mic", pose: "point", win: CAMDEN, sfx: "clap", sec: 3 }],
                    [REVI, "Yolanda!", { hold: "mic", pose: "point", win: YOLANDA, sfx: "clap", sec: 3 }],
                    [REVI, "그리고… 마지막 참가자는……", { hold: "mic", expr: "smug", win: "", sec: 3 }],
                    [REVI, "Linda!!!", { hold: "mic", pose: "both", expr: "excited", win: LINDA, sfx: "clap", flash: "white", sec: 3.8 }],
                    ["", "치직— TV가 꺼진다.", { add: "tv-off", sfx: "tvoff", music: "stop", sec: 2.5 }]] },
            // Scene 2 · 사무실 — Linda screams · the boss · all her leave
            { k: "scene", n: 2, place: "사무실", music: "stop", sec: 24, bg: "office", who: [LINDA, BOSS], props: ["📺", "🗂️"],
                cast: { [LINDA]: { expr: "shock" }, [BOSS]: { expr: "blank" } },
                lines: [
                    [LINDA, "꺄아아아아악!!!", { expr: "excited", act: "shake", sfx: "scream", pose: "both" }],
                    [BOSS, "무, 무슨 일이야?! 깜짝 놀랐잖아!", { expr: "shock", pose: "shrug" }],
                    [LINDA, "사장님! 'Treasure Hunt' 쇼 아시죠? 제가 거기 지원했는데… 합격했어요!! 저 가요!!", { expr: "excited", act: "hop", pose: "both", to: BOSS }],
                    [BOSS, "쓸데없는 소리 말고, 빨리 돌아가서 일이나 해!", { expr: "angry", pose: "point", to: LINDA }],
                    [LINDA, "남은 휴가 몽땅 신청할게요! 제발 승인해 주세요~ 네? 네?", { expr: "love", pose: "both", to: BOSS }],
                    [BOSS, "(못마땅하게) …으휴.", { expr: "annoyed", pose: "hips" }]] },
            // Scene 3 · 만남의 장소 — Camden smoking · the cameraman · live
            { k: "scene", n: 3, place: "만남의 장소", sec: 22, bg: "busstop", fx: "bus", who: [CAMDEN, LINDA, CAM],
                cast: { [CAMDEN]: { expr: "cool" }, [LINDA]: { expr: "happy" }, [CAM]: { expr: "happy" } },
                lines: [
                    ["", "만남의 장소에 Linda가 도착한다. 버스 옆에서 Camden이 담배를 피우고 있다.", { pop: { e: "🚬", at: CAMDEN, stay: true, cls: "smoke" } }],
                    [CAMDEN, "안녕하세요~", { expr: "cool", pose: "wave", to: LINDA }],
                    ["", "Linda도 눈웃음을 친다.", { set: { [LINDA]: { expr: "wink" } } }],
                    ["", "버스에 오르려는 Linda를 Cameraman이 따라온다.", { set: { [CAM]: { act: "sneak" } } }],
                    [LINDA, "잠깐, 지금 이 모든 게… 생방송으로 나가는 거예요?", { expr: "shock", to: CAM, set: { [CAM]: { act: "" } } }],
                    [CAM, "네, 그렇습니다. 최대한 자연스럽게 행동해 주세요.", { expr: "happy", pose: "point" }]] },
            // Scene 3 · 버스 안 — the VIP seat · Yolanda · Chi Chi late
            { k: "scene", n: 3, place: "버스 안", sec: 50, bg: "bus", who: [DRIVER, AMY, MANDEL, JACOB, BONNIE, LINDA, CAMDEN, YOLANDA, CHICHI, CAM],
                cast: { [DRIVER]: { expr: "happy" }, [AMY]: { expr: "blank" }, [MANDEL]: { expr: "blank" }, [JACOB]: { expr: "happy" }, [BONNIE]: { expr: "smug" }, [LINDA]: { expr: "happy" },
                    [CAMDEN]: { expr: "cool" }, [YOLANDA]: { gone: true }, [CHICHI]: { gone: true }, [CAM]: { expr: "happy" } },
                lines: [
                    [DRIVER, "어서 오세요~ 아무 데나 앉으세요.", { expr: "happy", pose: "wave" }],
                    ["", "버스 안에는 이미 Amy, Mandel, Jacob, Bonnie가 타 있다."],
                    ["", "Linda가 Bonnie 옆에 앉으려는데—", { set: { [LINDA]: { act: "sneak" } } }],
                    [BONNIE, "어머, 여긴 안 돼요. 저 같은 VIP를 위해 예약된 자리거든요.", { expr: "smug", pose: "hips", to: LINDA, set: { [LINDA]: { act: "" } } }],
                    [LINDA, "…네? (어이없음)", { expr: "roll", pose: "shrug" }],
                    [CAMDEN, "그럼 저랑 같이 앉을래요?", { expr: "cool", pose: "wave", to: LINDA }],
                    [LINDA, "아… 미안해요. 괜찮아요.", { expr: "shy" }],
                    ["", "이윽고, 화장을 고치며 호들갑스럽게 Yolanda가 올라탄다.", { set: { [YOLANDA]: { gone: false, expr: "excited", act: "hop" } } }],
                    [YOLANDA, "이번 시즌 쇼맨스 주인공은 저예요..!", { expr: "wink", pose: "wave", to: CAMDEN, set: { [YOLANDA]: { act: "" } } }],
                    ["", "마지막으로 Chi Chi가 헐레벌떡 뛰어 들어온다.", { set: { [CHICHI]: { gone: false, act: "run", expr: "sweat" } } }],
                    [CHICHI, "늦어서 미안해요~!", { expr: "sweat", pose: "both", set: { [CHICHI]: { act: "" } } }],
                    [DRIVER, "인원이 다 왔으니, 출발하겠습니다!", { expr: "happy", sfx: "horn" }],
                    [BONNIE, "근데 MC는 같이 안 타요?", { expr: "blank", to: CAM }],
                    [CAM, "MC님은 따로 도착하실 거예요.", { expr: "happy" }]] },
            // Scene 3 · the bus drives off (from behind)
            { k: "scene", n: 3, place: "고성으로 가는 길", sec: 6, bg: "road", fx: "busaway", who: [],
                lines: [["", "버스가 고성을 향해 떠난다…", { sfx: "engine" }]] },
            // Scene 4 · 고성 앞 — the castle · Bonnie moans · Chi Chi
            { k: "scene", n: 4, place: "고성 앞", music: "mystery", sec: 17, bg: "castleout", fx: "busarrive", who: [LINDA, CAMDEN, BONNIE, CHICHI, JACOB, MANDEL, AMY, YOLANDA, CAM],
                cast: { [LINDA]: { expr: "shock" }, [CAMDEN]: { expr: "blank" }, [BONNIE]: { expr: "annoyed" }, [CHICHI]: { expr: "happy" }, [JACOB]: { expr: "excited" }, [MANDEL]: { expr: "blank" }, [AMY]: { expr: "sweat" }, [YOLANDA]: { expr: "happy" }, [CAM]: { expr: "happy" } },
                lines: [
                    ["", "버스가 고성에 도착하고, 참가자들이 차례대로 내린다.", { sfx: "horn" }],
                    [BONNIE, "으… 이 낡아빠진 성 좀 봐. 퀴퀴한 냄새가 날 것 같아.", { expr: "annoyed", pose: "hips" }],
                    [CHICHI, "안녕! 난 Chi Chi야. 이번 시즌에 우리 같이 잘 협력해 보자!", { expr: "happy", pose: "wave", to: LINDA }],
                    ["", "Linda는 멋쩍은 웃음을 짓는다.", { set: { [LINDA]: { expr: "sweat" } } }]] },
            // Scene 4 · the sports car · Revi · the rules · Amy quits
            { k: "scene", n: 4, place: "고성 앞", sec: 48, bg: "castleout", fx: "sportscar", who: [REVI, LINDA, CAMDEN, BONNIE, CHICHI, JACOB, MANDEL, AMY, YOLANDA, CAM],
                cast: { [REVI]: { gone: true, expr: "cool", hold: "mic" }, [LINDA]: { expr: "blank" }, [CAMDEN]: { expr: "blank" }, [BONNIE]: { expr: "blank" }, [CHICHI]: { expr: "blank" }, [JACOB]: { expr: "blank" }, [MANDEL]: { expr: "blank" }, [AMY]: { expr: "blank" }, [YOLANDA]: { expr: "blank" }, [CAM]: { expr: "happy" } },
                lines: [
                    ["", "그때— 요란한 락음악과 함께 멋진 스포츠카가 도착한다!", { music: MC4_CAR, add: "car-in", sfx: "engine", set: { [JACOB]: { expr: "shock" }, [YOLANDA]: { expr: "love" }, [BONNIE]: { expr: "shock" } }, sec: 4.5 }],
                    ["", "차에서 내리는 MC Revi.", { set: { [REVI]: { gone: false, act: "hop" } }, sec: 3.5 }],
                    [REVI, "(음악을 끄며) 어때, 나 예쁘게 나와? 카메라 돌려!", { music: "stop", expr: "smug", pose: "point", to: CAM, set: { [REVI]: { act: "" } } }],
                    [REVI, "여러분, 'Treasure Hunt'에 오신 걸 환영합니다! 8명이 다 모였으니, 고성에 들어가는 순간 바로 쇼가 시작돼요.", { hold: "mic", expr: "excited", pose: "wave" }],
                    [REVI, "그리고 고성에 들어간 뒤 밖으로 나오면, 자진해서 상금을 포기한 걸로 간주합니다. 이의 있는 분 있나요?", { hold: "mic", expr: "cool" }],
                    [AMY, "저… 사실 깜빡하고 놓고 온 약이 있어서요. 시내에 가서 사 왔다가 돌아와도 될까요?", { expr: "sweat", pose: "shrug", to: REVI }],
                    [REVI, "그건 안 돼요. 지금 바로 그만두든지, 쇼를 하든지. 아프면 아픈 채로 있으시든가요~", { hold: "mic", expr: "smug", pose: "hips", to: AMY }],
                    [AMY, "TV에서는 안 그렇게 봤는데… MC 성격 진짜 뭐 같네. 그냥 포기하고 돌아갈게요.", { expr: "annoyed", pose: "shrug" }],
                    [REVI, "Whatever…", { expr: "roll", hold: "mic", set: { [AMY]: { gone: true } } }],
                    [REVI, "방금 보셨죠? 한 명이 자진 포기했으니, 7명의 참가자들과 쇼를 진행하겠습니다! 모두 고성으로 들어오세요!", { hold: "mic", expr: "excited", pose: "both" }],
                    [BONNIE, "One down, 6 more to go~♪", { expr: "evil", pose: "hips" }]] },
            // Scene 5 · 숲속 — the bus driver drops Amy off
            { k: "scene", n: 5, place: "숲속 · 보름달 뜬 밤", music: "fullmoon", sec: 13, bg: "woods", dark: true, fx: "moon", who: [DRIVER, AMY],
                cast: { [DRIVER]: { expr: "happy" }, [AMY]: { expr: "sweat" } },
                lines: [
                    ["", "보름달이 뜬 으스스한 밤. 버스 드라이버가 Amy를 숲길 앞에 내려 준다.", { sfx: "howl" }],
                    [DRIVER, "이 숲길을 따라 쭉 걸어가면, 시내로 향하는 표지판이 보일 거예요.", { expr: "happy", pose: "point" }],
                    [DRIVER, "그럼 조심히 가세요~", { pose: "wave", sfx: "engine", set: { [DRIVER]: { gone: true } } }]] },
            { k: "scene", n: 5, place: "숲속 · 보름달 뜬 밤", sec: 19, bg: "woods", dark: true, fx: "shadow", who: [AMY, REVI],
                cast: { [AMY]: { expr: "scared", act: "shake" }, [REVI]: { ...WOLF, hid: true } },
                lines: [
                    ["", "혼자 남은 Amy가 덜덜 떨며 숲속을 걷는다…", { amb: ["wind", "crickets"] }],
                    [AMY, "으… 추워. 무서워…", { expr: "scared", act: "shake" }],
                    ["", "휙— 무언가가 스쳐 지나간다.", { sfx: "sting", set: { [AMY]: { expr: "shock", act: "" } } }],
                    [AMY, "누, 누구야…?", { expr: "scared", act: "who" }],
                    ["", "갑자기 나타난 늑대인간이 Amy를 덮친다!", { flash: "red", claw: true, sfx: "growl", music: "chase", set: { [REVI]: { hid: false, act: "jump" } } }],
                    [AMY, "꺄아아아악!!!", { expr: "scared", sfx: "scream", light: "black", music: "stop", set: { [AMY]: DEAD, [REVI]: { act: "" } } }]] },
            // Scene 6 · 고성 1층 — the dinner · the butler · the treasure
            { k: "scene", n: 6, place: "고성 1층 · 만찬장", music: "mystery", sec: 40, bg: "dining", fx: "gallery", who: [REVI, BUTLER, LINDA, CAMDEN, CHICHI, BONNIE, JACOB, MANDEL, YOLANDA],
                cast: { [REVI]: { expr: "happy", hold: "mic" }, [BUTLER]: { expr: "blank" }, [LINDA]: { expr: "happy" }, [CAMDEN]: { expr: "cool" }, [CHICHI]: { expr: "excited" }, [BONNIE]: { expr: "blank" }, [JACOB]: { expr: "happy" }, [MANDEL]: { expr: "blank" }, [YOLANDA]: { expr: "happy" } },
                lines: [
                    [REVI, "자, 식사를 마음껏 즐기세요!", { hold: "mic", pose: "both", expr: "excited" }],
                    [REVI, "이쪽은 이 성의 집사님이에요. 집사님, 이분들께 음식을 계속 대접해 주세요.", { hold: "mic", pose: "point", to: BUTLER }],
                    [BUTLER, "…알겠습니다.", { expr: "blank" }],
                    [REVI, "지금부터 1층부터 5층까지, 이 고성 안 어딘가에 숨겨진 'Treasure' 박스를 찾으세요. 찾는 사람에게 상금 백만 골드!", { hold: "mic", expr: "excited", sfx: "clap" }],
                    [BONNIE, "밥 먹는 시간도 아까워! 난 먼저 간다!", { expr: "angry", act: "stomp" }],
                    ["", "Bonnie는 자리를 박차고 바로 2층으로 올라간다.", { set: { [BONNIE]: { gone: true, act: "run" } } }],
                    [LINDA, "어… 어떡하지?", { expr: "sweat", pose: "shrug" }],
                    [CAMDEN, "천천히 해도 돼요. 우선 먹고 가요.", { expr: "cool", to: LINDA }],
                    [CHICHI, "나도 배고파~ 다들 먹고 해요!", { expr: "happy", pose: "both" }],
                    [YOLANDA, "난 샤워가 필요해. 먼저 실례~", { expr: "smug", pose: "wave", set: { [YOLANDA]: { gone: true } } }],
                    [JACOB, "게임은 이제 시작이라고!", { expr: "excited", pose: "point" }],
                    ["", "Jacob과 Mandel도 자리를 뜬다.", { set: { [JACOB]: { gone: true }, [MANDEL]: { gone: true } } }]] },
            { k: "scene", n: 6, place: "고성 1층 · 만찬장", sec: 22, bg: "dining", fx: "gallery", who: [REVI, BUTLER, LINDA, CAMDEN, CHICHI],
                cast: { [REVI]: { expr: "blank" }, [BUTLER]: { expr: "blank" }, [LINDA]: { expr: "happy" }, [CAMDEN]: { expr: "cool" }, [CHICHI]: { expr: "happy" } },
                lines: [
                    [LINDA, "Camden은 왜 이 쇼에 지원했어요?", { expr: "happy", to: CAMDEN }],
                    [CAMDEN, "예전부터 저희 가족이 이 고성과 연루되었다는 이야기를 들었거든요.", { expr: "blank" }],
                    [CAMDEN, "마침 이 쇼의 촬영 장소가 이 고성이라길래, 지원했죠.", { expr: "cool", pose: "shrug" }],
                    [CHICHI, "흥미롭네! 가족들이 이 고성에 살았던 거야?", { expr: "excited", to: CAMDEN }],
                    [CAMDEN, "자세한 건… 저도 몰라요.", { expr: "blank", set: { [REVI]: { expr: "evil" } } }]] },
            // Scene 7 · 고성 2층 — Yolanda undresses · the shower
            { k: "scene", n: 7, place: "고성 2층 · 샤워실", music: "stop", sec: 14, bg: "bath", who: [YOLANDA],
                cast: { [YOLANDA]: { expr: "sleepy" } },
                lines: [
                    ["", "피곤함을 달래며, Yolanda가 옷을 위에서부터 하나씩 천천히 벗는다…", { set: { [YOLANDA]: { act: "wiggle" } } }],
                    ["", "비키니가 드러나고…", { set: { [YOLANDA]: { outfit: "bikini", expr: "smug" } } }],
                    ["", "…이윽고 상반신이 차례로 드러난다.", { set: { [YOLANDA]: { nude: true, act: "", expr: "happy" } } }]] },
            { k: "scene", n: 7, place: "고성 2층 · 샤워실", sec: 26, bg: "bath", fx: "curtain", who: [YOLANDA, JACOB], nude: [YOLANDA],
                cast: { [YOLANDA]: { expr: "happy" }, [JACOB]: { gone: true, expr: "shock" } },
                lines: [
                    ["", "샤워실에서 몸을 적시며 흥얼흥얼 몸을 헹구는 Yolanda.", { amb: ["water"] }],
                    [YOLANDA, "♪ 음~ 흠흠~ 라라라~", { expr: "happy", act: "wiggle" }],
                    ["", "샤워 커튼 너머로… 누군가 지켜보는 그림자가 비친다.", { add: "sh-man", sfx: "sting", set: { [YOLANDA]: { expr: "blank" } } }],
                    [YOLANDA, "…누구야?!", { expr: "shock" }],
                    ["", "Yolanda가 커튼을 확 젖히자— 놀란 Jacob이 고꾸라진다!", { add: "open", drop: "sh-man", set: { [JACOB]: { gone: false, act: "fall" } } }],
                    [YOLANDA, "꺄악! 이 변태야!! 당장 나가!!", { expr: "angry", pose: "point", act: "stomp", to: JACOB }],
                    ["", "Yolanda가 Jacob을 내쫓는다.", { drop: "open", set: { [JACOB]: { gone: true, act: "run" } } }]] },
            // 클로즈업 — a red eye and claws in the door gap
            { k: "scene", n: 7, place: "고성 2층 · 샤워실 문틈", sec: 9, bg: "castleroom", dark: true, close: true, fx: "doorpeek", who: [],
                lines: [
                    ["", "문틈 사이로… 붉은 눈이 번뜩인다.", { sfx: "growl" }],
                    ["", "날카로운 손톱과 털북숭이 손가락이 문을 붙잡는다.", { add: "claws", sfx: "sting" }]] },
            { k: "scene", n: 7, place: "고성 2층 · 샤워실", sec: 22, bg: "bath", fx: "curtain", who: [YOLANDA, REVI], nude: [YOLANDA],
                cast: { [YOLANDA]: { expr: "happy" }, [REVI]: { ...WOLF, gone: true } },
                lines: [
                    ["", "그것도 모르고, Yolanda는 여전히 샤워를 계속한다.", { amb: ["water"], set: { [YOLANDA]: { act: "wiggle" } } }],
                    ["", "다시, 커튼에 그림자가 비친다… 늑대의 그림자.", { add: "sh-wolf", sfx: "growl", set: { [YOLANDA]: { act: "" } } }],
                    [YOLANDA, "Jacob! 장난치지 말고 제발 꺼져! MC한테 다 말할 거야!", { expr: "annoyed", pose: "point" }],
                    ["", "찌이익— 날카로운 손톱이 커튼을 찢는다!", { add: "torn", drop: "sh-wolf", claw: true, sfx: "slash", set: { [REVI]: { gone: false, act: "jump" }, [YOLANDA]: { expr: "scared" } } }],
                    ["", "늑대인간이 샤워 중인 Yolanda를 덮친다!", { flash: "red", sfx: "growl", music: "chase" }],
                    [YOLANDA, "꺄아아아아악!!!", { expr: "scared", sfx: "scream", light: "black", music: "stop", set: { [YOLANDA]: DEAD, [REVI]: { act: "" } } }]] },
            // Scene 8 · 고성 1층 — the scream nobody minds · Revi's champagne · Jacob turned down
            { k: "scene", n: 8, place: "고성 1층 · 만찬장", music: "mystery", sec: 36, bg: "dining", fx: "gallery", who: [REVI, BUTLER, CHICHI, CAMDEN, LINDA, CAM, JACOB],
                cast: { [REVI]: { expr: "happy" }, [BUTLER]: { expr: "blank" }, [CHICHI]: { expr: "blank" }, [CAMDEN]: { expr: "cool" }, [LINDA]: { expr: "happy" }, [CAM]: { expr: "happy" }, [JACOB]: { gone: true } },
                lines: [
                    [CHICHI, "방금… 무슨 비명 소리 같은 거 안 들렸어?", { expr: "sweat", act: "who" }],
                    [CAMDEN, "누가 뭘 찾은 거 아닐까요? 이제 식사는 그만하고, 우리 셋이 같이 보물상자를 찾으러 가요.", { expr: "cool", pose: "both" }],
                    [LINDA, "저도 배불러요. 갈 준비 됐어요!", { expr: "excited", pose: "wave" }],
                    [CAMDEN, "3층으로 가 보죠.", { pose: "point", set: { [CAMDEN]: { gone: true }, [LINDA]: { gone: true }, [CHICHI]: { gone: true } } }],
                    [REVI, "카메라맨, 빨리 윗층으로 올라가서 아무나 촬영해 줘요.", { expr: "cool", pose: "point", to: CAM }],
                    [REVI, "집사님, 샴페인 한 잔만 더 가져다주세요~", { expr: "happy", pose: "wave", to: BUTLER, set: { [CAM]: { gone: true }, [BUTLER]: { act: "sneak" } } }],
                    ["", "마침 2층에서 Jacob이 내려온다.", { set: { [JACOB]: { gone: false, expr: "sweat" }, [BUTLER]: { act: "" } } }],
                    [JACOB, "별 소득이 없네… 어? MC님, 술 드시고 계셨어요? 저도 조인해도 될까요?", { expr: "love", to: REVI }],
                    [REVI, "미안. 난 그렇게 쉽게 유혹당하는 스타일이 아니라서.", { expr: "smug", pose: "hips", to: JACOB }]] },
            // Scene 9 · 고성 4층 — Bonnie alone · the music box · Mandel's treasure
            { k: "scene", n: 9, place: "고성 4층", music: "musicbox", sec: 13, bg: "castleroom", fx: "gallery", who: [BONNIE],
                cast: { [BONNIE]: { expr: "annoyed" } },
                lines: [
                    [BONNIE, "대체 보물상자는 어디 있는 거야? 짜증 나 죽겠네…", { expr: "annoyed", act: "stomp" }],
                    ["", "그때, 어디선가 오르골 소리가 들린다…", { sfx: "musicbox", set: { [BONNIE]: { act: "", expr: "blank" } } }],
                    ["", "소리를 따라 방에 들어가자—", { set: { [BONNIE]: { act: "sneak" } } }]] },
            { k: "scene", n: 9, place: "고성 4층 · 오르골 방", sec: 22, bg: "castleroom", fx: "gallery", who: [MANDEL, BONNIE],
                cast: { [MANDEL]: { expr: "excited" }, [BONNIE]: { expr: "shock" } },
                lines: [
                    [MANDEL, "이… 이게 그 상자 같아! 믿을 수가 없어!", { expr: "excited", pose: "both", pop: { e: "🎁", at: MANDEL, stay: true, cls: "box" } }],
                    ["", "Bonnie가 재빨리 오르골 상자를 빼앗으려 한다!", { set: { [BONNIE]: { act: "push", expr: "angry" } } }],
                    [MANDEL, "이 망할 년!", { expr: "angry", act: "push", to: BONNIE }],
                    ["", "Mandel은 상자를 꽉 잡고 그녀를 밀친 뒤 뛰쳐나간다.", { set: { [MANDEL]: { gone: true, act: "run" }, [BONNIE]: { act: "fall", expr: "dizzy" } } }],
                    [BONNIE, "너 같은 찌질이한테 우승 상금을 줄 순 없어!", { expr: "angry", pose: "point", act: "run", set: { [BONNIE]: { act: "" } } }]] },
            { k: "scene", n: 9, place: "고성 4층", music: "stop", sec: 17, bg: "castleroom", dark: true, fx: "gallery", who: [BONNIE],
                cast: { [BONNIE]: { expr: "sweat", act: "sneak" } },
                lines: [
                    [BONNIE, "Mandel~? 어디 있어~?", { expr: "sweat", act: "who" }],
                    [BONNIE, "우리 둘이서… 뭔가 화끈하고 재밌는 거 하지 않을래~?", { expr: "wink", pose: "hips" }],
                    ["", "다시 오르골 소리가 들린다.", { sfx: "musicbox" }],
                    ["", "기쁨에 들뜬 Bonnie가 소리 나는 쪽으로 다가가는데—", { set: { [BONNIE]: { expr: "excited", act: "sneak" } } }]] },
            { k: "scene", n: 9, place: "고성 4층", sec: 18, bg: "castleroom", dark: true, fx: "gallery", who: [MANDEL, BONNIE, REVI],
                cast: { [MANDEL]: DEAD, [BONNIE]: { expr: "excited" }, [REVI]: { ...WOLF, gone: true } },
                lines: [
                    ["", "피 묻은 오르골 상자… 그리고 그 옆에 죽은 채 쓰러져 있는 Mandel!", { flash: "red", sfx: ["sting", "musicbox"], pop: { e: "🎁", at: MANDEL, stay: true, cls: "box bloody" }, set: { [BONNIE]: { expr: "shock" } } }],
                    [BONNIE, "히익…!!", { expr: "scared", act: "shake" }],
                    ["", "도망치려는 Bonnie를— 뒤에서 늑대인간이 붙잡는다!", { claw: true, sfx: "growl", music: "chase", set: { [REVI]: { gone: false, act: "jump" }, [BONNIE]: { act: "run" } } }],
                    [BONNIE, "놔! 놔!! 꺄아아악!!!", { expr: "scared", sfx: "scream", flash: "red", light: "black", music: "stop", set: { [BONNIE]: DEAD, [REVI]: { act: "" } } }]] },
            // Scene 10 · 고성 3층 — Chi Chi leaves them alone · the confession · the kiss
            { k: "scene", n: 10, place: "고성 3층", music: "romance", sec: 24, bg: "castleroom", fx: "candle", who: [CAMDEN, LINDA, CHICHI],
                cast: { [CAMDEN]: { expr: "cool" }, [LINDA]: { expr: "happy" }, [CHICHI]: { expr: "smug" } },
                lines: [
                    ["", "3층. Camden과 Linda, Chi Chi가 어느 방에 들어선다."],
                    [CHICHI, "어머~ 핑크빛 기운이 느껴지는데? 난 따로 찾아볼게~", { expr: "wink", pose: "wave", set: { [CHICHI]: { gone: true } } }],
                    [CAMDEN, "Linda… 사실, 처음 보자마자 반했어요.", { expr: "love", to: LINDA }],
                    [LINDA, "네…? 가, 갑자기 그게 무슨…", { expr: "shy", pose: "shrug" }],
                    ["", "Camden이 Linda에게 입을 맞춘다.", { pop: { e: "💗", at: LINDA }, set: { [CAMDEN]: { act: "kiss", expr: "love" }, [LINDA]: { act: "kiss", expr: "love" } } }],
                    [LINDA, "…우리, 같이 잘 해봐요.", { expr: "love", set: { [CAMDEN]: { act: "" }, [LINDA]: { act: "" } } }]] },
            // Scene 11 · 고성 3층 — the cameraman's offer · the dance through the lens · the blood on the lens
            { k: "scene", n: 11, place: "고성 3층 · 다른 방", music: "stop", sec: 26, bg: "castleroom", fx: "gallery", who: [CHICHI, CAM],
                cast: { [CHICHI]: { expr: "blank" }, [CAM]: { expr: "smug" } },
                lines: [
                    ["", "보물상자를 찾던 Chi Chi가 우연히 카메라맨과 마주친다."],
                    [CAM, "Chi Chi 씨, 제가 당신을 스타로 만들어 드릴게요.", { expr: "smug", pose: "point", to: CHICHI }],
                    [CAM, "사실 돈을 찾는 것보다 더 중요한 건, 지금 당신이 TV에 나오고 있다는 거예요. 인기를 얻을 기회라고요!", { expr: "excited", pose: "both" }],
                    [CHICHI, "어떻게 하면 인기를 얻을 수 있는데요?", { expr: "blank", to: CAM }],
                    [CAM, "알잖아요~ 요즘은 섹시 댄스가 먹힌다니까요.", { expr: "evil", pose: "shrug" }],
                    [CHICHI, "으음… 별로 내키진 않는데…", { expr: "sweat" }]] },
            { k: "scene", n: 11, place: "카메라 렌즈 속", music: MC4_SEXY, sec: 30, bg: "castleroom", fx: "lens", who: [CHICHI],
                cast: { [CHICHI]: { expr: "shy", act: "wiggle" } },
                lines: [
                    ["", "섹시한 음악이 흐르고… Chi Chi가 천천히 리듬을 타며 춤을 춘다.", { set: { [CHICHI]: { act: "dance", expr: "wink" } } }],
                    ["", "상의를 벗어 던지는 Chi Chi.", { set: { [CHICHI]: { nude: true, act: "dance", expr: "love" } } }],
                    [CAM, "(헉헉) 좋아요, 아주 좋아…!", { sfx: "laugh" }],
                    ["", "렌즈 속에서, 상반신을 드러낸 채 춤을 추는 Chi Chi…", { set: { [CHICHI]: { act: "dance", expr: "smug" } } }],
                    [CHICHI, "꺄아아아아악!!!", { expr: "scared", music: "stop", sfx: ["scream", "slash"], flash: "red", claw: true, add: "bloody", set: { [CHICHI]: { act: "fall" } } }],
                    ["", "렌즈가 피로 물든다…", { sfx: "growl" }]] },
            { k: "scene", n: 11, place: "고성 3층 · 다른 방", sec: 13, bg: "castleroom", dark: true, fx: "gallery", who: [CHICHI, CAM, REVI], nude: [CHICHI],
                cast: { [CHICHI]: DEAD, [CAM]: { expr: "dizzy" }, [REVI]: { ...WOLF } },
                lines: [
                    ["", "정신을 차린 카메라맨… Chi Chi는 이미 죽어 있다.", { set: { [CAM]: { expr: "shock" } } }],
                    [CAM, "히, 히이익…!", { expr: "scared", act: "shake" }],
                    ["", "늑대인간이 카메라맨마저 할퀴어 죽여 버린다!", { flash: "red", claw: true, sfx: ["growl", "scream"], light: "black", set: { [CAM]: DEAD, [REVI]: { act: "jump" } } }]] },
            // Scene 12 · 고성 3층 → 1층 — the lovers stop · the bodies · the butler · Jacob hiding
            { k: "scene", n: 12, place: "고성 3층", sec: 14, bg: "castleroom", fx: "candle", who: [LINDA, CAMDEN], nude: [LINDA],
                cast: { [LINDA]: { expr: "love" }, [CAMDEN]: { expr: "love" } },
                lines: [
                    ["", "비명 소리에 놀란 Linda와 Camden이 사랑을 나누다 멈춘다.", { sfx: "sting", set: { [LINDA]: { expr: "shock" }, [CAMDEN]: { expr: "shock" } } }],
                    [LINDA, "방금 무슨 소리지…? 나가 봐야겠어요.", { expr: "sweat" }],
                    ["", "Linda가 옷을 다시 주워 입고, Camden도 뒤따라 나온다.", { set: { [LINDA]: { nude: false, outfit: "clothes", expr: "scared" } } }]] },
            { k: "scene", n: 12, place: "고성 3층 · 다른 방", sec: 10, bg: "castleroom", dark: true, fx: "gallery", who: [LINDA, CAMDEN, CHICHI, CAM], nude: [CHICHI],
                cast: { [LINDA]: { expr: "blank" }, [CAMDEN]: { expr: "blank" }, [CHICHI]: DEAD, [CAM]: DEAD },
                lines: [
                    ["", "다른 방을 둘러보던 두 사람… 쓰러져 있는 Chi Chi와 카메라맨!", { flash: "red", sfx: "sting", set: { [LINDA]: { expr: "shock" }, [CAMDEN]: { expr: "shock" } } }],
                    [LINDA, "꺄아악!!", { expr: "scared", sfx: "scream", act: "shake" }],
                    [CAMDEN, "빨리 내려가요!", { expr: "scared", set: { [LINDA]: { gone: true, act: "run" }, [CAMDEN]: { gone: true, act: "run" } } }]] },
            { k: "scene", n: 12, place: "고성 1층 · 만찬장", music: "heartbeat", sec: 32, bg: "dining", dark: true, fx: "gallery", who: [LINDA, CAMDEN, BUTLER, JACOB],
                cast: { [LINDA]: { expr: "scared" }, [CAMDEN]: { expr: "sweat" }, [BUTLER]: DEAD, [JACOB]: { hid: true, expr: "scared" } },
                lines: [
                    ["", "1층으로 내려온 두 사람은… 죽어 쓰러져 있는 집사를 발견한다.", { sfx: "sting" }],
                    [LINDA, "지, 집사님…!", { expr: "scared", act: "shake" }],
                    ["", "그때, 숨어 있던 Jacob이 벌벌 떨며 나타난다.", { set: { [JACOB]: { hid: false, act: "shake" }, [LINDA]: { act: "" } } }],
                    [JACOB, "거, 거대한 늑대 같은 괴물이… 집사를 공격하는 걸 봤어…!", { expr: "scared", act: "shake", pose: "both" }],
                    [CAMDEN, "다른 사람들은요? MC는 어디 있죠?", { expr: "angry", to: JACOB }],
                    [JACOB, "모, 몰라… MC는 제일 꼭대기로 올라갔어.", { expr: "sweat", pose: "point" }],
                    [JACOB, "나도 같이 갈래! 혹시 모르니까… 식칼이라도 챙겨야겠어.", { expr: "sweat", hold: "knife", set: { [JACOB]: { hold: "knife", act: "" } } }]] },
            // Scene 13 · 고성 5층 — Revi turns · Jacob · the knife · "we were family" · the red eyes
            { k: "scene", n: 13, place: "고성 꼭대기 · 5층", music: "stop", sec: 24, bg: "castletop", dark: true, fx: "storm", who: [LINDA, CAMDEN, JACOB, REVI],
                cast: { [LINDA]: { expr: "scared" }, [CAMDEN]: { expr: "angry" }, [JACOB]: { expr: "scared", hold: "knife" }, [REVI]: { gone: true, expr: "evil" } },
                lines: [
                    [CAMDEN, "Bonnie! Mandel! Revi!!", { expr: "angry", pose: "both" }],
                    [LINDA, "아무도… 없어요…?", { expr: "scared", act: "who" }],
                    ["", "그때— 늑대로 변해 가는 Revi가 모습을 드러낸다!", { sfx: ["thunder", "howl"], flash: "white", set: { [REVI]: { gone: false, act: "wolfing", expr: "beast", wolf: "half", pose: "both" } } }],
                    [LINDA, "꺄아악!! MC가…!!", { expr: "scared", sfx: "scream", act: "shake" }],
                    ["", "늑대인간이 된 Revi가 먼저 Jacob을 할퀴어 죽여 버린다!", { flash: "red", claw: true, sfx: "growl", set: { [REVI]: { wolf: "full", act: "jump", expr: "beast" }, [JACOB]: { ...DEAD, hold: "" } } }]] },
            // 클로즈업 — the knife on the floor · Camden picks it up
            { k: "scene", n: 13, place: "고성 꼭대기 · 5층", sec: 7, bg: "castletop", dark: true, close: true, who: [CAMDEN],
                cast: { [CAMDEN]: { expr: "blank" } },
                lines: [
                    ["", "Jacob이 죽으며 떨어뜨린 식칼… Camden이 이를 발견한다.", { sfx: "sting", pop: { e: "🔪", at: CAMDEN, stay: true, cls: "grab" }, set: { [CAMDEN]: { expr: "angry" } } }]] },
            // 클로즈업 — the knife in the werewolf's back
            { k: "scene", n: 13, place: "고성 꼭대기 · 5층", sec: 8, bg: "castletop", dark: true, close: true, who: [REVI],
                cast: { [REVI]: { wolf: "full", expr: "beast", pose: "both" } },
                lines: [
                    ["", "뒤에서— Camden이 있는 힘껏 늑대인간 Revi의 등을 칼로 찌른다!", { flash: "red", sfx: "slash", pop: { e: "🔪", at: REVI, stay: true, cls: "stuck" } }],
                    [REVI, "크아아아아…!!", { sfx: "howl", act: "shake" }]] },
            { k: "scene", n: 13, place: "고성 꼭대기 · 5층", sec: 20, bg: "castletop", dark: true, fx: "storm", who: [LINDA, CAMDEN, JACOB, REVI],
                cast: { [LINDA]: { expr: "scared" }, [CAMDEN]: { expr: "angry" }, [JACOB]: DEAD, [REVI]: { wolf: "half", expr: "dizzy", act: "fall" } },
                lines: [
                    ["", "울부짖으며 쓰러지는 Revi…", { sfx: "thunder" }],
                    [REVI, "Camden… 우리는… 한 가족인 줄 알았는데…", { expr: "sad", set: { [CAMDEN]: { expr: "blank" } } }],
                    ["", "Revi가 최후를 맞이한다.", { set: { [REVI]: { act: "dead", expr: "dizzy" } } }],
                    [LINDA, "하, 한 가족…?", { expr: "shock", to: CAMDEN }],
                    [CAMDEN, "…다 끝났어요. 빨리 여길 나가요!", { expr: "cool", pose: "point", to: LINDA }]] },
            { k: "scene", n: 13, place: "고성 앞", sec: 8, bg: "castleout", dark: true, fx: "busarrive", who: [DRIVER, LINDA, CAMDEN],
                cast: { [DRIVER]: { expr: "shock" }, [LINDA]: { expr: "cry" }, [CAMDEN]: { expr: "blank" } },
                lines: [
                    [DRIVER, "어서 타요! 빨리!", { expr: "shock", pose: "wave", sfx: "horn" }],
                    ["", "버스 드라이버의 도움을 받아, 두 사람은 고성을 빠져나온다.", { sfx: "engine", set: { [LINDA]: { gone: true }, [DRIVER]: { gone: true } } }]] },
            // 클로즈업 — Camden looks back at the castle · red eyes
            { k: "scene", n: 13, place: "고성 앞", music: "fullmoon", sec: 9, bg: "castleout", dark: true, close: true, fx: "moon", who: [CAMDEN],
                cast: { [CAMDEN]: { expr: "blank" } },
                lines: [
                    ["", "떠나기 전, 고성을 돌아보는 Camden…"],
                    ["", "그의 눈이… 붉게 빛난다.", { sfx: "growl", flash: "red", set: { [CAMDEN]: { expr: "redeye" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true, music: "castle" }
        ]
    };
};
// 🎬 the studio opening (part k "brand") is as long as the studio's own intro (screens/vhsIntro.js) — every film, built-in or made later
//   HYHG Film · B-Movie Entertainment · Black & White keep the script's own length
export const BRAND_INTRO_SEC = { ghost: 5.5, mj: 5.5, dung: 4.5, ground: 5.5, emo: 4.6, poly: 5.4, jolja: 5, ppori: 4.8, samsaek: 4.4, goodfilm: 4.4, myeongjak: 4.8, moviescreen: 4, action123: 4.4, kidz: 4.6, adultfilms: 5, redlips: 4.6, cinematheque: 4.4, crazy: 5.4, dodo: 5, rgb: 4.4, spookies: 6 };
export const partSec = (m, p) => p.k === "brand" && BRAND_INTRO_SEC[m.brand] ? Math.max(p.sec || 0, BRAND_INTRO_SEC[m.brand]) : (p.sec || 0);
export const scriptSeconds = m => (m.script || []).reduce((a, p) => a + partSec(m, p), 0);
// 🎞️ the whole film as it plays: the script + the 💀 Body Count roll at the end (4s + 2s a death)
//   a long list goes over several pages (BC_PAGE rows a page, "이어서 계속" under all but the last) · each page 4s + 2s a death
export const BC_PAGE = 5;
export const bodyCountPages = n => { const k = Math.ceil(n / BC_PAGE), out = []; for (let p = 0, i = 0; p < k; p++) { const c = Math.ceil((n - i) / (k - p)); out.push([i, c]); i += c; } return out; };
export const bodyCountPageSec = n => 4 + n * 2;
export const bodyCountSeconds = m => bodyCountPages(bodyCountInfo(m).length).reduce((a, [, n]) => a + bodyCountPageSec(n), 0);
export const filmSeconds = m => scriptSeconds(m) + bodyCountSeconds(m);
export const filmLengthText = m => (s => `${Math.floor(s / 60)}분 ${s % 60}초`)(Math.round(filmSeconds(m)));

// ---------------------------------------------------------------- the catalog: only movies the admin ordered (built-in + made in the admin generator)
let cache = null, cacheKey = "";
export function allMovies() {
    const key = `${(Store.allPlayers || []).length}|${(Store.vhs?.movies || []).map(m => m.updated || m.id).join(",")}`;
    if (cache && key === cacheKey) return cache;
    // 🎵 the genre once called 뮤지컬 is now 뮤직 — admin-made movies saved with the old name read as the new one
    const admin = (Store.vhs?.movies || []).filter(m => m && m.id && !m.off).map(m => m.genres?.includes("뮤지컬") ? { ...m, genres: m.genres.map(g => g === "뮤지컬" ? "뮤직" : g) } : m);
    cache = [...builtinMovies(), ...admin].map(paceScript); cacheKey = key;
    return cache;
}
// 📖 reading pace: every subtitle stays up at least as long as a person needs to read it out clearly (또박또박)
//   0.7s + 1s per 6 characters (spaces not counted) · never under 1.6s (sped up a little) — a scene too short for its lines is stretched to fit
//   (lines with their own meta.sec keep it) · applies to every film, old and new
export const READ_BASE = 0.7, READ_CPS = 6, READ_MIN = 1.6;
const oldReadSec = text => { const n = String(text || "").replace(/\s+/g, "").length; return n ? Math.max(2, 1 + n / 5) : 2; }; // the pace before
// pace: a movie's own reading speed ({ base, cps, min } — e.g. 아포칼립스 2001: 1s + 1s per 5 letters, at least 2s a line)
const rawReadSec = (text, pace = null) => { const n = String(text || "").replace(/\s+/g, "").length, P = pace || {}, mn = P.min ?? READ_MIN; return n ? Math.max(mn, (P.base ?? READ_BASE) + n / (P.cps ?? READ_CPS)) : mn; };
// ⏩ READ_TRIM: every film's lines move on a little sooner (×0.9 — the reading pace and a scene's spare time alike) · lines with their own meta.sec keep it
export const READ_TRIM = 0.9;
export const readSec = (text, pace = null) => rawReadSec(text, pace) * READ_TRIM;
export function paceScript(m) {
    if (!m?.script?.length) return m;
    let changed = false;
    const script = m.script.map(p => {
        if (p.k !== "scene" || !p.lines?.length) return p;
        const needRaw = p.lines.reduce((a, l) => a + (l[2]?.sec || rawReadSec(l[1], m.pace)), 0);
        const need = p.lines.reduce((a, l) => a + (l[2]?.sec || readSec(l[1], m.pace)), 0);
        // a scene sized for the old, slower pace (≤ 1.35× its old reading time) gets the faster pace too, in proportion
        const was = p.lines.reduce((a, l) => a + (l[2]?.sec || oldReadSec(l[1])), 0);
        let sec = p.sec || 0;
        if (!m.pace && sec > needRaw && sec <= was * 1.35 && was > needRaw) sec = Math.max(Math.ceil(needRaw), Math.round(sec * needRaw / was));
        else if (needRaw > sec) sec = Math.ceil(needRaw);
        // then the trim: never below what the lines need to be read
        sec = Math.max(Math.ceil(need), Math.round(sec * READ_TRIM * 10) / 10);
        if (sec === p.sec) return p;
        changed = true;
        return { ...p, sec };
    });
    return changed ? { ...m, script } : m;
}
export const movieById = id => allMovies().find(m => m.id === id) || null;
// ---------------------------------------------------------------- ⭐ built-in movie: 동정없는 세상 (No Sympathy For You · HYHG Film · James)
//   cover: images/movies/no_sympathy_front.webp (the poster, 1024×1536) — the front is the whole poster · the spine uses its vertical titles (cut with CSS crops)
//   new here: title style "neon" (a city at night · a neon sign) · music "nosympathy" / "nosympathyend" · sets park / cafe / livingroom / basement
//   · cast aka (one actor, two names: Jason ↔ Ethan) · look gen (a disguise drawn over a generated picture) · look tag (the name tag changes) · sfx punch / throw
const NS_POSTER = "images/movies/no_sympathy_front.webp", NS_SIZE = [1024, 1536];
const noSympathy = () => {
    const P = n => findPid(n);
    const ANNA = "Anna", JASON = "Jason", ETHAN = "Ethan", KEITH = "Keith", COP = "Cop";
    // Ethan = Jason in a special face mask: brown parted hair · horn-rimmed glasses · a moustache · an autumn jacket
    const MASK = { hair: "#4a2e1f", hairStyle: 2, glasses: 1, mustache: 0, beardColor: "#4a2e1f", season: "fall", outfit: 2, acc: -1 };
    const DRESS = { outfit: "clothes" }, LINGERIE = { outfit: "bikini", swim: 15 };   // 15: 레드 레이스 란제리
    const DEAD = { expr: "dizzy", act: "dead" };
    return {
        id: "m_no_sympathy", builtin: true,
        en: "No Sympathy For You", ko: "동정없는 세상",
        brand: "hyhg", nation: "Emo World", date: "1-08-25", creator: "James", stock: { maps: 100, shops: 180 },
        bodyCount: [
            { r: JASON, scene: "Scene 4 · 지하실", how: "Anna를 죽이려던 순간, 들이닥친 경찰의 총에 맞아 사망." }
        ],
        genres: ["스릴러"], rating: "bam", stars: 1, quality: 7, lgbtq: false,
        cast: [
            { ko: "도끼이모", pid: P("도끼이모"), role: ANNA, part: "lead", sexy: true, look: DRESS },
            { ko: "남자이모", pid: P("남자이모"), role: "Jason / Ethan", short: JASON, aka: ETHAN, part: "lead" },
            { ko: "스마일", pid: P("스마일"), role: KEITH, part: "lead" },
            { ko: "노랑곰돌이", pid: P("노랑곰돌이"), role: COP, part: "support" }
        ],
        plot: "아들의 양육권을 두고 전남편과 갈등하던 Anna. 까페에서 다정하게 다가온 낯선 남자 Ethan에게 마음을 열지만, 그날 밤 그녀의 집에서 끔찍한 진실이 드러난다.",
        music: "nosympathy",
        cover: {
            // 중간표지 (like 앙클베리): the logo · the 띠 · the Korean title big on a plain label · the English title small, sideways beside it · no still
            spine: { font: "plain", sub: "side", still: false },
            // 앞표지: the whole poster (the Korean title big, the English title small — both printed on it) · the logo · the actors' names only
            front: { poster: { src: NS_POSTER, size: NS_SIZE, logo: true, cast: true,
                // the vertical Korean (left) and English (right) titles melted away: the same spots blurred + darkened, film grain over them
                patch: [{ at: [0, 0.275, 0.115, 0.715], filter: "blur(7px) brightness(.55) saturate(.8)", grain: .35, bg: "#1f0707", fade: "right" },
                    { at: [0.9, 0.29, 1, 0.725], filter: "blur(9px) brightness(.4) grayscale(.6)", grain: .7, bg: "#0e0c0c", fade: "left" },
                    // the red streak left over beside his jacket: painted over with a piece of the jacket itself (fading into the dark on its left)
                    { at: [0, 0.17, 0.125, 0.72], from: [0.14, 0.4, 0.2, 0.62], bg: "#141112", fade: "left" }] }, bg: "#140606" },
            // 뒷표지: the logo · 3 stills · the plot · 제작년월일 · a red "액션 대작" stamp (no titles · no cast · no promo)
            back: { layout: "stills2", minimal: true, noCast: true, stills: [
                { bg: "cafe", props: ["☕"], who: [{ r: ANNA, expr: "shy", ...DRESS }, { r: ETHAN, expr: "happy", gen: MASK }] },
                { bg: "basement", who: [{ r: ANNA, expr: "scared", act: "shake", ...LINGERIE }, { r: JASON, expr: "evil", pose: "point" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: the camera pans along the city at night and stops at a neon sign — "No Sympathy For You" · the sign comes forward and becomes the English title · then the Korean title
            { k: "title", sec: 13, style: "neon", music: "nosympathy", koAt: 9800, koSfx: "sting" },
            { k: "cast", sec: 8 },
            // Scene 1 · 공원 — the weekly visit (no music)
            { k: "scene", n: 1, place: "공원", music: "stop", sec: 16, bg: "park", who: [ANNA, KEITH, JASON], props: ["🌳", "🛝"],
                cast: { [ANNA]: { expr: "blank" }, [KEITH]: { expr: "happy" }, [JASON]: { gone: true, expr: "blank" } },
                lines: [
                    ["", "일주일에 한 번, 아빠를 만나는 날. Anna와 Keith가 공원 벤치에서 전남편 Jason을 기다린다."],
                    [KEITH, "엄마, 아빠 언제 와?", { expr: "happy", to: ANNA }],
                    [ANNA, "곧 올 거야.", { expr: "blank" }],
                    ["", "Jason이 무뚝뚝한 얼굴로 다가온다.", { set: { [JASON]: { gone: false, act: "sneak" } } }],
                    [JASON, "…왔어.", { expr: "blank", to: ANNA, set: { [JASON]: { act: "" } } }],
                    [JASON, "Keith, 가자. 아빠가 오늘 맛있는 거 사줄게.", { expr: "happy", pose: "wave", to: KEITH }],
                    [KEITH, "와~ 신난다!", { expr: "excited", act: "hop" }],
                    [ANNA, "오후 5시까지는 꼭 이 공원으로 데려다줘.", { expr: "annoyed", pose: "point", to: JASON }],
                    [JASON, "알았어.", { expr: "roll", set: { [JASON]: { gone: true }, [KEITH]: { gone: true } } }]] },
            // Scene 2 · 까페 — Ethan (no music)
            { k: "scene", n: 2, place: "까페", music: "stop", sec: 28, bg: "cafe", who: [ANNA, ETHAN], props: ["☕", "🍰"], call: JASON, callLate: true,
                cast: { [ANNA]: { expr: "sad" }, [ETHAN]: { gone: true, expr: "happy", gen: MASK } },
                lines: [
                    ["", "혼자 까페에 앉아 있는 Anna. 한 남자가 다가온다.", { set: { [ETHAN]: { gone: false, act: "sneak" } } }],
                    [ETHAN, "실례지만… 아까부터 지켜봤는데, 무슨 고민 있으세요? 전 Ethan이라고 해요.", { expr: "happy", pose: "wave", to: ANNA, set: { [ETHAN]: { act: "" } } }],
                    [ANNA, "…사실, 전남편이랑 아들 양육권 문제 때문에 좀 힘들어서요.", { expr: "sad", to: ETHAN }],
                    [ETHAN, "저런… 제 친구도 양육권 문제로 고생 중이라, 그 마음 잘 알아요.", { expr: "sad", pose: "shrug" }],
                    [ANNA, "(살짝 미소) 이해해 주시니 고맙네요.", { expr: "shy" }],
                    [ETHAN, "잠깐 화장실 좀 다녀올게요.", { expr: "happy", set: { [ETHAN]: { gone: true } } }],
                    ["", "Ethan이 자리를 비운 사이, Anna의 휴대폰이 울린다.", { sfx: "ring", set: { [ANNA]: { hold: "phone", expr: "blank" } } }],
                    [JASON, "Keith가 나랑 더 있고 싶대. 지난달엔 못 봤잖아.", { expr: "blank" }],
                    [JASON, "내일 당신 집으로 데려다줄게.", { expr: "blank" }],
                    [ANNA, "…알았어. 그럼 내일 꼭 데려와.", { expr: "annoyed", hold: "phone" }],
                    ["", "전화를 끊자 Ethan이 돌아온다.", { hangup: true, set: { [ANNA]: { hold: "", expr: "sad" }, [ETHAN]: { gone: false } } }],
                    [ANNA, "괜찮으면… 우리 집에 가서 차 한잔할래요?", { expr: "shy", to: ETHAN }],
                    [ETHAN, "좋죠.", { expr: "smug" }]] },
            // Scene 3 · Anna의 집 — the romance · the cop's call · Ethan's hands round her neck (no music)
            { k: "scene", n: 3, place: "Anna의 집", music: "stop", sec: 28, bg: "livingroom", who: [ANNA, ETHAN], props: ["🍵", "🛋️"], call: COP, callLate: true,
                cast: { [ANNA]: { expr: "love" }, [ETHAN]: { expr: "love", gen: MASK } },
                lines: [
                    ["", "Anna의 집. 차를 마시던 두 사람 사이에 묘한 분위기가 흐른다.", { set: { [ANNA]: { expr: "shy" } } }],
                    [ETHAN, "오늘 처음 만났는데… 왠지 오래 알던 사람 같아요.", { expr: "love", to: ANNA }],
                    [ANNA, "(윗옷을 벗으며) …나도요.", { expr: "love", pose: "hips", set: { [ANNA]: LINGERIE } }],
                    [ETHAN, "잠깐 샤워 좀 하고 올게요.", { expr: "smug", set: { [ETHAN]: { gone: true } } }],
                    ["", "그때, 모르는 번호로 전화가 걸려온다.", { sfx: "ring", set: { [ANNA]: { hold: "phone", expr: "blank" } } }],
                    [COP, "여보세요, 경찰입니다. Keith가 당신 아들 맞습니까?", { expr: "blank" }],
                    [COP, "아이를 공원에 혼자 버려두다니요! 이건 명백한 아동 유기입니다!", { expr: "angry", pose: "point" }],
                    [ANNA, "네?! 아니에요, 전남편이 데려갔는데…!", { expr: "shock", hold: "phone", act: "shake" }],
                    ["", "그 순간— 누군가 뒤에서 Anna의 목을 조른다!", { sfx: "sting", flash: "red", set: { [ETHAN]: { gone: false, expr: "evil", act: "sneak" }, [ANNA]: { expr: "scared", hold: "phone" } } }],
                    [ANNA, "Ethan?! 경찰관님, 살려주세요!!", { expr: "scared", hold: "phone", act: "shake", sfx: "scream" }],
                    ["", "Ethan이 휴대폰을 집어던지고 Anna를 때려 기절시킨다.", { hangup: true, sfx: ["throw", "punch"], flash: "white", light: "black", set: { [ANNA]: { hold: "", expr: "dizzy" }, [ETHAN]: { act: "" } } }]] },
            // Scene 4 · 지하실 — the mask comes off · the cop · Keith (no music)
            { k: "scene", n: 4, place: "지하실", music: "stop", sec: 17, bg: "basement", dark: true, who: [ANNA, ETHAN],
                cast: { [ANNA]: { expr: "sleepy", act: "shake", ...LINGERIE }, [ETHAN]: { expr: "angry", gen: MASK } },
                lines: [
                    ["", "어두운 지하실. 묶인 채 깨어난 Anna 앞에서, Ethan이 노려보고 있다.", { set: { [ANNA]: { expr: "scared" } } }],
                    [ANNA, "왜… 왜 이러는 거예요?", { expr: "cry", act: "shake", to: ETHAN }],
                    ["", "Ethan이 얼굴의 특수 마스크를 벗겨낸다—", { sfx: "sting", flash: "white", set: { [ETHAN]: { gen: null, tag: JASON, expr: "evil" } } }],
                    [ANNA, "Jason…?!", { expr: "shock", act: "shake" }],
                    [JASON, "당신을 죽이고 사고로 위장할 거야. 보험금도 받고, Keith 양육권도 전부 내 차지지.", { expr: "evil", pose: "point", to: ANNA }],
                    [ANNA, "제발… 살려줘… Keith를 생각해서라도…", { expr: "cry", act: "shake", sfx: "sob" }],
                    [JASON, "동정 따윈 없어.", { expr: "evil", hold: "knife", to: ANNA }]] },
            // Scene 4 · the shot — the cop bursts in · Keith
            { k: "scene", n: 4, place: "지하실", sec: 16, bg: "basement", dark: true, who: [ANNA, JASON, COP, KEITH],
                cast: { [ANNA]: { expr: "cry", act: "shake", ...LINGERIE }, [JASON]: { expr: "evil", hold: "knife" }, [COP]: { gone: true, expr: "angry", hold: "gun" }, [KEITH]: { gone: true, expr: "sad" } },
                lines: [
                    ["", "탕!— 지하실 문을 박차고 들어온 경찰이 Jason을 쏜다!", { sfx: "shot", flash: "red", light: "on", set: { [COP]: { gone: false, act: "jump", pose: "point" }, [JASON]: { ...DEAD, hold: "" } } }],
                    [COP, "괜찮으십니까? 이제 안전합니다.", { expr: "blank", hold: "gun", set: { [COP]: { act: "" } } }],
                    ["", "경찰과 함께 있던 Keith가 달려온다.", { set: { [KEITH]: { gone: false, act: "run" }, [ANNA]: { act: "", expr: "cry" } } }],
                    [KEITH, "엄마! 아빠가 뭐 사 온다고 공원에 날 두고 갔는데… 안 돌아왔어.", { expr: "cry", to: ANNA, set: { [KEITH]: { act: "" } } }],
                    [ANNA, "이제 그 사람은 네 아빠가 아니야. 다 잊어버리고… 우리 둘이 잘 살자.", { expr: "sad", pose: "both", to: KEITH }],
                    [KEITH, "응, 엄마.", { expr: "happy", set: { [ANNA]: { expr: "happy" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true, music: "nosympathyend" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 모델아카데미 (Model Academy · the admin's own idea)
const MA_DIR = "audio/movies/model_academy_";
const MA_THEME = MA_DIR + "theme.mp3", MA_DREAMY = MA_DIR + "dreamy.mp3", MA_FUNKY = MA_DIR + "funky.mp3", MA_ROCK = MA_DIR + "rock.mp3";
const MA_COVER = "images/movies/model_academy_cover.jpg", MA_SIZE = [1024, 1024];
const modelAcademy = () => {
    const P = n => findPid(n);
    const OLIVIA = "Olivia", IVY = "Ivy", DEBRA = "Debra", INGA = "Inga", RAYMOND = "Raymond", NATALIE = "Natalie", M1 = "Model #1", M2 = "Model #2";
    const LINGERIE = { outfit: "bikini", swim: 15 }, BIKINI = { outfit: "bikini" }, SHIRTLESS = { outfit: "bikini" };
    const SWAY = { act: "sway" }, DANCE = { act: "dance" }, STILL = { act: "" };
    return {
        id: "m_model_academy", builtin: true,
        en: "Model Academy", ko: "모델아카데미",
        brand: "redlips", nation: "Emo World", date: "1287-03-18", creator: "James", stock: { maps: 3, shops: 3, spread: true }, bodyCount: [],
        genres: ["성인"], rating: "emobu", stars: 7, quality: 1, lgbtq: false,
        cast: [
            { ko: "박하사탕이모", pid: P("박하사탕이모"), role: OLIVIA, part: "lead", nude: true },
            { ko: "콩찌", pid: P("콩찌"), role: IVY, part: "lead", nude: true },
            { ko: "바니", pid: P("바니"), role: DEBRA, part: "lead" },
            { ko: "부비부비덩이", pid: P("부비부비덩이"), role: INGA, part: "lead", nude: true },
            { ko: "매력철철이모부", pid: P("매력철철이모부"), role: RAYMOND, part: "support", nude: true },
            { ko: "보돔이", pid: P("보돔이"), role: NATALIE, part: "support", sexy: true },
            { ko: "올챙이덩이", pid: P("올챙이덩이"), role: M1, part: "extra", nude: true },
            { ko: "옐로깨비", pid: P("옐로깨비"), role: M2, part: "extra", nude: true }
        ],
        plot: "Model Academy 란......?\n: 자신만의 개성과 육체미를 뽐내면서 사랑을 쟁취하는 특별한 장소...!",
        music: "smooth",
        cover: {
            // 중간표지: the logo · a new gold, moody vertical Korean title (no English title) · the picture's oval photo of the woman · only the 띠 at the foot
            spine: { goldTitle: true, picStill: { src: MA_COVER, size: MA_SIZE, box: [0.437, 0.772, 0.576, 0.988] },
                bandFoot: true, band: false, bg: "radial-gradient(circle, #fde68a55 0 .6px, transparent 1px) 0 0 / 7px 9px, linear-gradient(180deg, #1c1030, #2a1745 45%, #6b4f1d 78%, #20140b)" },
            // 앞표지: the academy at night · the admin's picture over it (the legs in red heels · the three models, faded out under their skirts) · the gold Korean title + Model Academy between the heels · the 띠
            front: { stage: { scene: "academy", art: "images/movies/model_academy_front.png", titles: true }, bg: "#0b0a1c" },
            // 뒷표지: the picture's oval photo · the rainbow promo · the plot · 주연 (박하사탕이모, 콩찌) · 제작년월일 · the logo · a still tilted 45° at the bottom right
            back: { photo: { src: MA_COVER, size: MA_SIZE, box: [0.028, 0.07, 0.395, 0.59] }, leads: [OLIVIA, IVY], rainbow: "섹/色/파/티에 당신을 초대합니다...!",
                tilt: { bg: "practice", who: [{ r: NATALIE, expr: "wink", pose: "both", ...LINGERIE }, { r: OLIVIA, expr: "love", pose: "wave", ...BIKINI }] } }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: a white screen · "Model Academy" is written out in cursive · '쪽!' a lip print at its end · then the Korean title, slowly
            { k: "title", sec: 12, style: "lipscript", music: MA_THEME, koAt: 6200 },
            // 배우 정보: the doors of the Model Academy (a military-academy-like gate) open · the four leads, two by two · the doors close
            { k: "cast", sec: 13, gate: "MODEL ACADEMY", only: [OLIVIA, IVY, DEBRA, INGA], pairs: true },
            // Scene 1 · 접수실 (no music)
            { k: "scene", n: 1, place: "접수실", music: "stop", sec: 18, bg: "office", who: [DEBRA, OLIVIA, IVY], props: ["📋", "🖊️"],
                cast: { [DEBRA]: { expr: "happy", hold: "book" }, [OLIVIA]: { expr: "shy" }, [IVY]: { gone: true, expr: "happy" } },
                lines: [
                    [DEBRA, "어서 오세요~ Model Academy 접수실입니다. 성함이 어떻게 되세요?", { expr: "happy", pose: "wave", to: OLIVIA }],
                    [OLIVIA, "Olivia예요. 저… 섹시한 포즈 모델에 관심이 있어서요. 꼭 배우고 싶어요!", { expr: "shy", pose: "both", to: DEBRA }],
                    [DEBRA, "잘 오셨어요! 여기가 바로 그걸 배우는 곳이랍니다~", { expr: "excited", pose: "both", act: "hop" }],
                    [DEBRA, "마침 잘됐네요. Ivy, 이리 와 볼래?", { expr: "happy", pose: "point", set: { [IVY]: { gone: false, act: "hop" } } }],
                    [IVY, "안녕~ 난 Ivy야! 반가워, Olivia~", { expr: "wink", pose: "wave", to: OLIVIA, set: { [IVY]: { act: "" } } }],
                    [IVY, "Debra 선생님, 제가 Olivia한테 다른 모델 친구들 소개해 줄게요!", { expr: "excited", pose: "point", to: DEBRA }],
                    [DEBRA, "그래, 부탁해~", { expr: "happy", pose: "wave" }]] },
            // Scene 2 · 모델 연습실 (no music)
            { k: "scene", n: 2, place: "모델 연습실", music: "stop", sec: 16, bg: "practice", who: [M1, NATALIE, IVY, OLIVIA, INGA, M2],
                cast: { [M1]: { expr: "happy" }, [M2]: { expr: "happy" }, [NATALIE]: { expr: "cool", pose: "hips" }, [INGA]: { expr: "wink", pose: "hips" }, [OLIVIA]: { expr: "shy" } },
                lines: [
                    [IVY, "여기가 우리 연습실이야! 얘는 Inga, 그리고 이쪽은 Natalie야.", { expr: "excited", pose: "point", to: INGA }],
                    [NATALIE, "Hi~ 신입이구나?", { expr: "cool", pose: "wave", to: OLIVIA }],
                    ["", "연습실에는 다른 모델들, Model #1과 Model #2도 함께 있다.", { set: { [M1]: { pose: "wave" }, [M2]: { pose: "wave" } } }],
                    [INGA, "반가워, Olivia! 우리가 연습한 섹시 모델 포즈들, 지금 보여줄게~", { expr: "wink", pose: "both", to: OLIVIA }],
                    [OLIVIA, "와… 정말요? 너무 기대돼요!", { expr: "excited", pose: "both", act: "hop" }]] },
            // Scene 3 · 모델 포즈 1 — Inga · Model #2 sway slowly (dreamy.mp3) · tops off · then everything
            { k: "scene", n: 3, place: "모델 포즈 1", music: MA_DREAMY, sec: 24, bg: "practice", fx: "dreamy", who: [OLIVIA, M2, INGA, IVY],
                cast: { [OLIVIA]: { expr: "love" }, [IVY]: { expr: "happy" }, [INGA]: { expr: "wink", pose: "both", ...SWAY }, [M2]: { expr: "love", pose: "wave", ...SWAY } },
                lines: [
                    ["", "몽환적인 음악이 흐르고… Inga가 섹시한 포즈로 천천히 몸을 흔든다.", { sec: 6 }],
                    ["", "그 옆에서 Model #2도 함께 천천히 움직인다~", { sec: 5 }],
                    ["", "이윽고 Inga와 Model #2가 상의를 벗는다…", { sec: 6, set: { [INGA]: { nude: true, expr: "love" }, [M2]: { nude: true, expr: "wink" }, [OLIVIA]: { expr: "shock" } } }],
                    ["", "그리고 마침내… 모든 것을 드러낸다!", { sec: 7, set: { [INGA]: { nude: "full", expr: "wink", pose: "both" }, [M2]: { nude: "full", expr: "love" }, [OLIVIA]: { expr: "love" }, [IVY]: { expr: "excited" } } }]] },
            // Scene 4 · 모델 포즈 2 — Ivy · Model #1 to funky music · tops off (funky.mp3)
            { k: "scene", n: 4, place: "모델 포즈 2", music: MA_FUNKY, sec: 18, bg: "practice", fx: "disco", who: [OLIVIA, IVY, M1, INGA],
                cast: { [OLIVIA]: { expr: "excited" }, [INGA]: { expr: "happy" }, [IVY]: { expr: "excited", pose: "both", ...SWAY }, [M1]: { expr: "wink", pose: "both", ...SWAY } },
                lines: [
                    ["", "음악이 바뀌고… 이번엔 Ivy가 신나는 펑키 음악에 맞춰 천천히 몸을 흔든다!", { sec: 6 }],
                    [IVY, "Olivia~ 잘 봐! 이게 바로 펑키 포즈야~", { expr: "wink", pose: "both", act: "sway", sec: 5, set: { [M1]: { expr: "love" } } }],
                    ["", "이윽고 Ivy와 Model #1도 상의를 벗어 던진다!", { sec: 7, set: { [IVY]: { nude: true, expr: "love" }, [M1]: { nude: true, expr: "excited" }, [OLIVIA]: { expr: "shock" } } }]] },
            // Scene 5 · 모델 포즈 3 — Natalie's rock party · the lingerie · Olivia joins in a bikini · Debra stops the music (Rock.mp3)
            { k: "scene", n: 5, place: "모델 포즈 3", music: MA_ROCK, sec: 26, bg: "practice", fx: "rock", who: [INGA, NATALIE, IVY, OLIVIA, DEBRA],
                cast: { [INGA]: { expr: "excited", pose: "both", ...DANCE }, [NATALIE]: { expr: "cool", pose: "both", ...DANCE }, [IVY]: { expr: "excited", pose: "both", ...DANCE }, [OLIVIA]: { expr: "excited" }, [DEBRA]: { gone: true, expr: "annoyed" } },
                lines: [
                    ["", "음악이 바뀌고… 락 음악이 쾅쾅! Natalie가 몸을 흔들고, Inga와 Ivy도 신나게 춤을 춘다!", { sec: 5 }],
                    [NATALIE, "Yeah~ 이 정도는 돼야지!!", { expr: "excited", pose: "both", act: "dance", sec: 3.5 }],
                    ["", "Natalie가 옷을 훌렁 벗더니, 섹시한 비키니 란제리를 자랑한다!", { sec: 4, set: { [NATALIE]: { ...LINGERIE, expr: "wink", act: "dance" } } }],
                    [NATALIE, "Olivia! 뭐해? 너도 같이 조인해~!!", { expr: "wink", pose: "point", to: OLIVIA, act: "dance", sec: 3.5 }],
                    ["", "Olivia도 비키니 차림으로 락 댄스 파티에 합류해 몸을 흔들어 댄다!", { sec: 4.5, set: { [OLIVIA]: { ...BIKINI, expr: "excited", act: "dance", pose: "both" } } }],
                    ["", "그때— Debra가 들어와 음악을 꺼 버린다.", { music: "stop", sfx: "tvoff", sec: 2.5, set: { [DEBRA]: { gone: false }, [INGA]: STILL, [NATALIE]: { ...STILL, expr: "shock" }, [IVY]: { ...STILL, expr: "shock" }, [OLIVIA]: { ...STILL, expr: "shock" } } }],
                    [DEBRA, "Olivia, 면회 온 분이 있어요~", { expr: "happy", pose: "point", to: OLIVIA, sec: 3 }]] },
            // Scene 6 · 마스터룸 — Raymond · the lights go out (no music)
            { k: "scene", n: 6, place: "마스터룸", music: "stop", sec: 14, bg: "bedroom", who: [RAYMOND, OLIVIA], props: ["🛏️", "🕯️"],
                cast: { [RAYMOND]: { expr: "happy" }, [OLIVIA]: { expr: "happy" } },
                lines: [
                    [OLIVIA, "자기야~ 여기가 내 방이야. 어때?", { expr: "excited", pose: "both", to: RAYMOND }],
                    [RAYMOND, "멋진데? 그래서… 모델 아카데미 생활은 어때?", { expr: "happy", pose: "point", to: OLIVIA }],
                    [OLIVIA, "너무 재미있어! 친구들도 많이 사귀었어~", { expr: "excited", act: "hop" }],
                    [OLIVIA, "자, 이제 내가 배운 걸 보여줄게…", { expr: "wink", pose: "hips", to: RAYMOND }],
                    ["", "딸깍— Olivia가 방의 불을 끈다.", { light: "black", sfx: "switch", set: { [RAYMOND]: { expr: "love" } } }]] },
            // Scene 7 · 모델 포즈 4 — the spotlight · Olivia sways, top off, then all · Raymond: shirt off, then all (Theme Song.mp3)
            { k: "scene", n: 7, place: "모델 포즈 4", music: MA_THEME, sec: 22, bg: "bedroom", dark: true, fx: "solo", who: [RAYMOND, OLIVIA],
                cast: { [RAYMOND]: { expr: "love" }, [OLIVIA]: { expr: "wink", pose: "both", ...SWAY } },
                lines: [
                    ["", "어두운 방, 스포트라이트가 Olivia를 비추고 음악이 시작된다…", { sec: 5 }],
                    ["", "Olivia가 남자친구 앞에서 천천히 몸을 흔들며 상의를 벗는다.", { sec: 5, set: { [OLIVIA]: { nude: true, expr: "love", act: "sway" } } }],
                    ["", "이윽고 하의까지 벗어 내린다…", { sec: 4, set: { [OLIVIA]: { nude: "full", expr: "wink", act: "sway" }, [RAYMOND]: { expr: "love", act: "hop" } } }],
                    ["", "그녀의 매력에 반한 Raymond도 셔츠를 벗고…", { sec: 4, add: "both-lit", set: { [RAYMOND]: { ...SHIRTLESS, expr: "love", act: "" } } }],
                    ["", "…모든 것을 벗어 던진다!", { sec: 4, set: { [RAYMOND]: { nude: "full", outfit: "", expr: "love" } } }]] },
            { k: "scene", n: 7, place: "모델 포즈 4", sec: 8, bg: "bedroom", dark: true, fx: "hearts", who: [RAYMOND, OLIVIA], fullNude: [RAYMOND, OLIVIA],
                cast: { [RAYMOND]: { expr: "love", act: "kiss" }, [OLIVIA]: { expr: "love", act: "kiss" } },
                lines: [
                    ["", "그리고 음악 속에서… 둘은 사랑을 나눈다 ♥"],
                    [OLIVIA, "사랑해, Raymond~", { expr: "love", act: "kiss", to: RAYMOND }]] },
            // Scene 8 · 졸업식 — the certificates (no music)
            { k: "scene", n: 8, place: "졸업식 · 모델 아카데미 수료식", music: "stop", sec: 24, bg: "stage", who: [M1, NATALIE, INGA, IVY, DEBRA, OLIVIA, RAYMOND, M2], props: ["🎓", "💐", "🎓"],
                cast: { [DEBRA]: { expr: "happy", hold: "mic" }, [M1]: { expr: "happy" }, [M2]: { expr: "happy" }, [RAYMOND]: { expr: "happy" }, [OLIVIA]: { expr: "happy" } },
                lines: [
                    [DEBRA, "여러분, 그동안 정말 수고 많았어요! 지금부터 수료자를 호명하겠습니다~", { expr: "excited", pose: "wave", hold: "mic", sec: 4 }],
                    [DEBRA, "Natalie!", { hold: "mic", pose: "point", to: NATALIE, cert: { r: NATALIE, skill: "Punk Rock Sexy Pose" }, sfx: "clap", sec: 3.5, set: { [NATALIE]: { expr: "cool", pose: "both" } } }],
                    [DEBRA, "Inga!", { hold: "mic", pose: "point", to: INGA, cert: { r: INGA, skill: "Vixen Pose" }, sfx: "clap", sec: 3.5, set: { [INGA]: { expr: "wink", pose: "both" } } }],
                    [DEBRA, "Ivy!", { hold: "mic", pose: "point", to: IVY, cert: { r: IVY, skill: "Cute and Sexy Pose" }, sfx: "clap", sec: 3.5, set: { [IVY]: { expr: "excited", pose: "both" } } }],
                    [DEBRA, "그리고… Olivia!", { hold: "mic", pose: "both", to: OLIVIA, cert: { r: OLIVIA, skill: "Seductive Pose" }, sfx: "clap", sec: 4, set: { [OLIVIA]: { expr: "love", pose: "both", act: "hop" } } }],
                    [RAYMOND, "축하해, Olivia~!!", { expr: "excited", pose: "both", act: "hop", cert: null, sfx: "clap", sec: 2.8, set: { [OLIVIA]: { act: "" } } }],
                    ["", "Model #1과 Model #2도 함께 축하해 준다 🎉", { sec: 2.7, set: { [M1]: { expr: "excited", pose: "both", act: "hop" }, [M2]: { expr: "excited", pose: "both", act: "hop" }, [RAYMOND]: { act: "hop" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 뉴저지의 킬러 (Killer · the admin's own idea)
const killer = () => {
    const P = n => findPid(n);
    const CALEB = "Caleb", NEILSON = "FBI Neilson", IGOR = "Igor", SANTOS = "FBI Santos", LILY = "Lily", HENCH = "Igor's Henchman";
    const DEAD = { expr: "dizzy", act: "dead", hold: "" };
    return {
        id: "m_killer", builtin: true,
        en: "Killer", ko: "뉴저지의 킬러",
        brand: "hyhg", nation: "Dung Town", date: "12-02-17", creator: "James", stock: { maps: 115, shops: 225, spread: true },
        // 💀 Body Count (in the order they die)
        bodyCount: [
            { r: HENCH, scene: "Scene 3 · 마약 소굴 안", how: "무전으로 침입자를 알리려다, Caleb의 총에 머리를 맞고 사망." },
            { r: SANTOS, scene: "Scene 4 · 보스 아지트", how: "숨어 있던 Igor가 뒤에서 난사한 총에 맞아 즉사." },
            { r: IGOR, scene: "Scene 4 · 보스 아지트", how: "Caleb의 머리에 총을 겨눈 순간, 뒤에서 FBI Neilson의 총에 맞아 사망." }
        ],
        genres: ["액션"], rating: "yellow", stars: 1, quality: 6, lgbtq: false,
        cast: [
            { ko: "뉴저지", pid: P("뉴저지"), role: CALEB, part: "lead" },
            { ko: "거북몽이", pid: P("거북몽이"), role: NEILSON, part: "lead" },
            { ko: "천사파10호", pid: P("천사파10호"), role: IGOR, part: "lead" },
            { ko: "칭챙총비", pid: P("칭챙총비"), role: SANTOS, part: "support" },
            { ko: "꽃나리", pid: P("꽃나리"), role: LILY, part: "support" },
            { ko: "바바리언", pid: P("바바리언"), role: HENCH, part: "support" }
        ],
        plot: "전직 킬러 Caleb이 FBI 요원의 부탁을 받고 다시 한 번 위험한 사냥에 뛰어든다!",
        tagline: "전직 킬러의 제대로 된 한 판!",
        music: "chase",
        cover: {
            // 중간표지: the logo · the Korean title big (vertical) · the English title small, sideways beside it · no still
            spine: { sub: "en", enFs: 12, still: false },
            // 앞표지: the logo · 주연 only · Caleb with his gun in the middle · a still tilted 45° on each side · the titles · the promo line
            front: { layout: "gunman", bg: "#140a0a",
                main: [{ r: CALEB, expr: "cool", pose: "point", hold: "gun" }],
                stills: [
                    { bg: "hideout", who: [{ r: IGOR, expr: "evil", pose: "point", hold: "gun" }, { r: CALEB, expr: "scared", act: "hit" }] },
                    { bg: "yacht", props: ["🥂"], who: [{ r: CALEB, expr: "cool", pose: "wave" }, { r: LILY, expr: "love", pose: "both" }] }
                ] },
            // 뒷표지: the logo · 3 stills · the plot · 제작년월일 · a red "액션 대작" stamp (no titles · no cast · no promo)
            back: { layout: "stills3", minimal: true, noCast: true, stamp: "액션 대작", stills: [
                { bg: "night", who: [{ r: SANTOS, expr: "happy", pose: "wave" }, { r: NEILSON, expr: "cool", pose: "point" }, { r: CALEB, expr: "cool", hold: "gun" }] },
                { bg: "basement", who: [{ r: CALEB, expr: "angry", pose: "point", hold: "gun" }, { r: HENCH, expr: "shock", hold: "gun" }] },
                { bg: "yacht", who: [{ r: CALEB, expr: "cool", pose: "wave" }, { r: LILY, expr: "love", pose: "hips" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: a chase beat · a black screen, bullet holes punched in · the English title · then the Korean title slides in from the side
            { k: "title", sec: 8, style: "bullets", music: "chase", koAt: 4600, koSfx: "whoosh" },
            { k: "cast", sec: 6, only: [CALEB, NEILSON, LILY] },
            // Scene 1 · 하우스 — Caleb & Lily · the call from FBI Neilson (no music)
            { k: "scene", n: 1, place: "하우스", music: "stop", sec: 24, bg: "house", who: [LILY, CALEB], props: ["🛋️", "🍷"], call: NEILSON, callLate: true,
                cast: { [CALEB]: { expr: "love" }, [LILY]: { expr: "love" } },
                lines: [
                    ["", "멋진 집, 전직 킬러 Caleb이 여자친구 Lily와 오붓한 시간을 보내고 있다.", { sec: 2.6 }],
                    ["", "그때 전화가 울린다— FBI Neilson이다.", { sfx: "ring", sec: 1.8, set: { [CALEB]: { hold: "phone", expr: "blank" } } }],
                    [NEILSON, "오랜만이야, Caleb. 감방 생활은 잘 마쳤나?", { expr: "smug", sec: 2 }],
                    [CALEB, "Neilson…? 갑자기 날 왜 찾는 거지?", { expr: "annoyed", hold: "phone", sec: 2 }],
                    [NEILSON, "Igor라는 마약 두목이 있어. 엄청나게 위험한 놈이지. 그놈을 처단하는 데 도움을 줬으면 해.", { expr: "blank", sec: 2.8 }],
                    [NEILSON, "마약을 유통해서 엄청난 돈을 세탁했고, 그 과정에서 많은 사람을 죽였어.", { expr: "angry", sec: 2.4 }],
                    [CALEB, "…얼마 줄 건데?", { expr: "cool", hold: "phone", sec: 1.6 }],
                    [NEILSON, "놈의 범죄 수익금, 그 절반을 주지.", { expr: "smug", sec: 1.8 }],
                    [LILY, "위험한 일이라 걱정되긴 하지만… 엄청 큰 돈이잖아! 우리 한탕 해보자, 자기야~", { expr: "excited", pose: "both", to: CALEB, sec: 2.6 }],
                    [CALEB, "좋아. 하지.", { expr: "cool", hold: "phone", sec: 1.4 }],
                    [NEILSON, "내 동료랑 같이 백업해 주지. 만날 정보는 문자로 보내겠네.", { expr: "happy", sec: 2.4 }],
                    ["", "뚝— 통화가 끊긴다.", { hangup: true, sec: 0.6, set: { [CALEB]: { hold: "", expr: "cool" } } }]] },
            // Scene 2 · 마약 소굴 근처 — night · Neilson & Santos · the plan (no music)
            { k: "scene", n: 2, place: "마약 소굴 근처", music: "stop", sec: 12, bg: "night", dark: true, who: [SANTOS, NEILSON, CALEB],
                cast: { [CALEB]: { expr: "cool" }, [NEILSON]: { expr: "blank" }, [SANTOS]: { expr: "happy" } },
                lines: [
                    ["", "어두운 밤, Caleb이 마약 소굴 근처에 도착한다. FBI Neilson과 Santos가 기다리고 있다."],
                    [SANTOS, "처음 뵙겠습니다. FBI Santos입니다.", { expr: "happy", pose: "wave", to: CALEB }],
                    [CALEB, "Caleb이야.", { expr: "cool" }],
                    [NEILSON, "먼저 소굴을 지키는 Igor의 부하를 차단하고, Igor를 체포한다.", { expr: "blank", pose: "point" }],
                    [NEILSON, "만약 Igor가 우릴 죽이려 들면… Caleb, 그땐 그냥 죽여.", { expr: "angry", pose: "point", to: CALEB }]] },
            // Scene 3 · 마약 소굴 안 — the henchman · (close-up) the kick · the head shot (no music)
            { k: "scene", n: 3, place: "마약 소굴 안", music: "stop", sec: 6, bg: "basement", dark: true, who: [CALEB, NEILSON, SANTOS, HENCH],
                cast: { [CALEB]: { expr: "cool", act: "sneak" }, [NEILSON]: { expr: "blank", act: "sneak" }, [SANTOS]: { expr: "blank", act: "sneak" }, [HENCH]: { expr: "blank", hold: "radio" } },
                lines: [
                    ["", "세 사람은 숨어서 소굴 안으로 들어간다… 그리고 Igor의 부하와 맞닥뜨린다!", { sec: 3 }],
                    [HENCH, "보스! 침입자다—!", { expr: "shock", hold: "radio", pose: "point", sec: 3, set: { [CALEB]: { act: "", expr: "angry" }, [NEILSON]: { act: "" }, [SANTOS]: { act: "" } } }]] },
            { k: "scene", n: 3, place: "마약 소굴 안 · 클로즈업", sec: 5, bg: "basement", close: true, who: [CALEB, HENCH],
                cast: { [CALEB]: { expr: "angry" }, [HENCH]: { expr: "shock", hold: "radio" } },
                lines: [
                    ["", "퍽! Caleb이 재빨리 발차기로 무전기를 멀리 차 버린다!", { sfx: "punch", sec: 5, pop: { e: "📻", at: HENCH, fly: true }, set: { [CALEB]: { act: "jump", expr: "angry" }, [HENCH]: { hold: "", expr: "dizzy", act: "hit" } } }]] },
            { k: "scene", n: 3, place: "마약 소굴 안", sec: 7, bg: "basement", dark: true, who: [CALEB, NEILSON, SANTOS, HENCH],
                cast: { [CALEB]: { expr: "angry" }, [NEILSON]: { expr: "shock" }, [SANTOS]: { expr: "shock" }, [HENCH]: { expr: "angry" } },
                lines: [
                    [HENCH, "이 자식이…!", { expr: "angry", hold: "gun", pose: "point", to: CALEB, sec: 2 }],
                    ["", "탕!— 더 빨리 총을 뽑은 Caleb의 총알이 Henchman의 머리에 명중한다.", { sfx: "shot", flash: "red", sec: 2.6, set: { [CALEB]: { hold: "gun", pose: "point", expr: "cool" }, [HENCH]: DEAD } }],
                    ["", "일행은 다시 숨을 죽인 채, Igor의 아지트로 향한다.", { sec: 2.4, set: { [CALEB]: { act: "sneak", hold: "gun" }, [NEILSON]: { act: "sneak", expr: "blank" }, [SANTOS]: { act: "sneak", expr: "blank" } } }]] },
            // Scene 4 · 보스 아지트 — empty · the ambush · Santos dies · Neilson hides · the shoot-out · the gun to Caleb's head · Neilson fires
            { k: "scene", n: 4, place: "보스 아지트", music: "chase", sec: 22, bg: "hideout", who: [NEILSON, SANTOS, CALEB, IGOR], props: ["🚪", "💊", "💰"],
                cast: { [CALEB]: { expr: "angry", hold: "gun" }, [NEILSON]: { expr: "blank", hold: "gun" }, [SANTOS]: { expr: "blank", hold: "gun" }, [IGOR]: { gone: true, expr: "evil", hold: "gun" } },
                lines: [
                    ["", "쾅!— 문을 부수고 들어간다. 그런데… 아무도 없다.", { sfx: "punch", flash: "white", sec: 2.2, set: { [CALEB]: { act: "jump" } } }],
                    [CALEB, "…어디 갔지?", { expr: "shock", hold: "gun", sec: 1.4, set: { [CALEB]: { act: "" } } }],
                    ["", "이미 눈치채고 숨어 있던 Igor가 뒤에서 총을 난사한다!", { sfx: "burst", flash: "red", sec: 2.4, set: { [IGOR]: { gone: false, act: "stomp", pose: "point" }, [SANTOS]: DEAD, [NEILSON]: { expr: "cry", act: "hit" } } }],
                    ["", "Santos는 즉사, 부상을 입은 Neilson은 장롱 속으로 몸을 숨긴다.", { sec: 2.2, set: { [NEILSON]: { hid: true } } }],
                    ["", "탕! 탕! 탕!— Caleb과 Igor의 총격전!", { sfx: ["shot", "burst"], flash: "white", sec: 2.4, set: { [CALEB]: { act: "shake", expr: "angry", pose: "point" }, [IGOR]: { act: "shake", pose: "point" } } }],
                    ["", "윽— Caleb이 팔에 총을 맞고 급히 도망치려 하지만…", { sfx: "shot", sec: 2.2, pop: { e: "🩸", at: CALEB }, set: { [CALEB]: { act: "run", expr: "sweat", hold: "" }, [IGOR]: { act: "" } } }],
                    ["", "Igor가 그를 붙잡아 머리에 총을 겨눈다.", { sec: 1.8, set: { [CALEB]: { act: "shake", expr: "scared" }, [IGOR]: { pose: "point", act: "push", expr: "evil" } } }],
                    [IGOR, "너 따위가 그렇게 대단한 킬러라고 들었는데, 막상 상대해 보니 별거 아닌걸…?", { expr: "evil", pose: "point", to: CALEB, sec: 3.8 }],
                    ["", "방아쇠를 당기려는 찰나— 탕! 뒤에서 Neilson이 Igor를 쏜다!", { sfx: "shot", flash: "red", music: "stop", sec: 2.6, set: { [NEILSON]: { hid: false, act: "", expr: "angry", pose: "point" }, [IGOR]: DEAD, [CALEB]: { act: "", expr: "shock" } } }]] },
            { k: "scene", n: 4, place: "보스 아지트", sec: 9, bg: "hideout", who: [NEILSON, CALEB, IGOR], props: ["🚪", "💊", "💰"],
                cast: { [NEILSON]: { expr: "sad", hold: "gun" }, [CALEB]: { expr: "sweat" }, [IGOR]: DEAD },
                lines: [
                    [NEILSON, "체포하고 싶었을 뿐인데… 죽이고 싶진 않았어.", { expr: "sad", hold: "gun", sec: 3 }],
                    [CALEB, "도와줘서 고마워. 이러다 우리 같이 감방 가야겠는걸?", { expr: "smug", pose: "shrug", to: NEILSON, sec: 3.2 }],
                    [NEILSON, "…하하, 농담도.", { expr: "tongue", act: "laugh", sec: 2.8 }]] },
            { k: "scene", n: 4, place: "보스 아지트 밖", sec: 7, bg: "night", who: [CALEB, LILY],
                cast: { [CALEB]: { expr: "sweat" }, [LILY]: { gone: true, expr: "cry" } },
                lines: [
                    ["", "아지트 밖, Caleb을 걱정하던 Lily가 마중 나와 그를 꼭 껴안는다.", { sec: 3, set: { [LILY]: { gone: false, act: "kiss" }, [CALEB]: { act: "kiss", expr: "love" } } }],
                    [LILY, "너무 걱정했어… 살아 돌아와서 정말 기뻐!", { expr: "cry", act: "kiss", to: CALEB, sec: 4 }]] },
            // Scene 5 · 고급 요트 — caviar and wine · Neilson calls again (an easy yacht tune)
            { k: "scene", n: 5, place: "고급 요트", music: "yacht", sec: 18, bg: "yacht", who: [CALEB, LILY], props: ["🍷", "🐟", "🥂"], call: NEILSON, callLate: true,
                cast: { [CALEB]: { expr: "cool" }, [LILY]: { expr: "love" } },
                lines: [
                    ["", "바닷가의 고급 요트. Igor 소탕의 대가로 FBI에게 받은 큰 보상금으로, Caleb과 Lily는 캐비어와 와인을 즐긴다.", { sec: 3 }],
                    ["", "그때 또다시 걸려온 Neilson의 전화.", { sfx: "ring", sec: 1.4, set: { [CALEB]: { hold: "phone", expr: "blank" } } }],
                    [CALEB, "무슨 일이야? 미리 말해 두지만, 킬러 일은 다시는 안 해.", { expr: "annoyed", hold: "phone", sec: 2.6 }],
                    [NEILSON, "하하, 그게 아냐. Igor 아지트에서 어마어마한 숨겨진 자산이 더 나왔어. 나도 그 돈으로 FBI를 은퇴할 거야!", { expr: "excited", sec: 3.6 }],
                    [CALEB, "축하해! 같은 일을 하고도 FBI라 보상금도 얼마 못 받았잖아. 이제 당신도 킬러 못지않은 부자군.", { expr: "happy", hold: "phone", sec: 3.6 }],
                    [CALEB, "나중에 내 요트에서 술이나 한잔하자고.", { expr: "cool", hold: "phone", sec: 2.4, set: { [LILY]: { expr: "excited", act: "hop" } } }],
                    ["", "", { hangup: true, sec: 1.4, set: { [CALEB]: { hold: "", expr: "love" }, [LILY]: { act: "" } } }]] },
            { k: "end", sec: 6, text: "The End", credits: true, music: "yacht" }
        ]
    };
};

// ---------------------------------------------------------------- ⭐ built-in movie: 문차일드 5 (Moonchild 5: The Legend · the admin's own idea · 뽀리)
//   cover: images/movies/moonchild5_cover.jpg (the dagger in the skull book · the werewolf behind) · the title letters cut out of it:
//   moonchild5_title.png ("문차일드 5", red ink, clear ground) · moonchild5_title_en.png (the gold English title)
//   new here: title style "book" (an ancient skull-bound book · pages turn · the English title bleeds onto a blank page · the Korean title fades in and out)
//   · music "legend" · sfx page · sets labfront / dnalab · fx arm (the hairy arm close-up: add "hairy" · "nails") · cls photoframe (a framed family photo)
const MC5_COVER = "images/movies/moonchild5_cover.jpg", MC5_TITLE = "images/movies/moonchild5_title.png", MC5_EN = "images/movies/moonchild5_title_en.png";
const moonchild5 = () => {
    const P = n => findPid(n);
    const PHIL = "Phil", NANCY = "Nancy", ALAN = "Dr. Alan", ROSE = "Rose", TEACHER = "School Teacher", SWAT1 = "S.W.A.T #1", SWAT2 = "S.W.A.T #2", RECEPT = "Receptionist";
    const CLAWS = { wolf: "claws" };   // Phil's nails grown sharp (from the shower on)
    return {
        id: "m_moonchild5", builtin: true,
        en: "Moonchild 5: The Legend", ko: "문차일드 5",
        brand: "ppori", nation: "Emo World", date: "1678-05-10", creator: "James", stock: { maps: 36, shops: 50, spread: true },
        bodyCount: [
            { r: PHIL, scene: "Scene 5 · 하우스", how: "늑대인간의 저주를 끝내기 위해 스스로 방아쇠를 당김." }
        ],
        genres: ["공포"], rating: "fire", stars: 3, quality: 1, lgbtq: false,
        cast: [
            { ko: "하이스트이모부", pid: P("하이스트이모부"), role: PHIL, part: "lead", nude: true },
            { ko: "부엉이이모", pid: P("부엉이이모"), role: NANCY, part: "lead" },
            { ko: "파란눈동자세모", pid: P("파란눈동자세모"), role: ALAN, part: "lead" },
            { ko: "베이비연노랑스마일", pid: P("베이비연노랑스마일"), role: ROSE, part: "support" },
            { ko: "왕날라리토댕이", pid: P("왕날라리토댕이"), role: TEACHER, part: "support" },
            { ko: "우걱곰", pid: P("우걱곰"), role: SWAT1, part: "support" },
            { ko: "스포츠카개미", pid: P("스포츠카개미"), role: SWAT2, part: "support" },
            { ko: "프린세스직사각형", pid: P("프린세스직사각형"), role: RECEPT, part: "extra" }
        ],
        plot: "지난 날의 기억을 잊은 채, 가족을 이루고 평범한 삶을 살고 있는 전직 탐정 Phil은 어느 날, 자신의 몸에서 괴물의 털이 자라는 것을 보고 소스라치게 놀란다. 그는 황급히 DNA 센터 연구 소장인 Dr. Alan에게 도움을 요청하는데...",
        tagline: "보름달이 뜨는 밤이면 총성보다 더 날카로운 늑대의 울음소리가 들린다!",
        music: "legend",
        cover: {
            // 중간표지: logo · "문차일드 5" in the cover's own bleeding red letters, one under another (big) · no English title · the werewolf's face in a circle at the foot
            spine: { glyphs: { src: MC5_TITLE, size: [636, 213], boxes: [[0.02, 0, 0.24, 1], [0.23, 0, 0.445, 1], [0.435, 0, 0.635, 1], [0.615, 0, 0.83, 1], [0.855, 0, 1, 1]] },
                picStill: { src: MC5_COVER, size: [1024, 1024], box: [0.415, 0.09, 0.61, 0.285], round: true }, bandFoot: true, band: false,
                bg: "linear-gradient(180deg, #05080c, #0b1820 55%, #04070a)" },
            // 앞표지: the admin's picture · its old title (with "더 레겐드") hidden under the dark · "문차일드 5" (red, big) + the English title (gold, small) · the logo
            //   (no cast · no stills · no plot · no slogan)
            front: { cutout: { src: MC5_COVER, size: [1024, 1024], box: [0.117, 0, 0.883, 1], title: MC5_TITLE, en: MC5_EN }, bg: "#05080c" },
            // 뒷표지: left — the same title as the front · the plot · 주연 · 제작년월일 / right — 3 stills / under them — the promo line in a horror style · the logo
            back: { side: { title: MC5_TITLE, en: MC5_EN }, leads: [PHIL], stills: [
                { bg: "shower", fx: "steam", who: [{ r: PHIL, expr: "shock", pose: "shrug", nude: true, ...CLAWS }] },
                { bg: "dnalab", props: ["🧬", "💉"], who: [{ r: ALAN, expr: "blank", pose: "point" }, { r: PHIL, expr: "scared", pose: "shrug", ...CLAWS }] },
                { bg: "moonhouse", who: [{ r: SWAT1, expr: "angry", pose: "point", hold: "gun" }, { r: PHIL, expr: "redeye", pose: "both", ...CLAWS }, { r: SWAT2, expr: "angry", pose: "point", hold: "gun" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: the skull-bound ancient book · its pages turn · the English title bleeds onto a blank page in red ink · then the Korean title fades in and out
            { k: "title", sec: 12, style: "book", koImg: MC5_TITLE, koAt: 8600, koSfx: "howl", music: "legend" },
            // Scene 1 · 학교 앞 — birdsong · Phil and Nancy drive up for Rose (no music)
            { k: "scene", n: 1, place: "학교 앞", music: "stop", amb: ["birds"], sec: 17, bg: "school", fx: "sportscar", who: [TEACHER, ROSE, NANCY, PHIL],
                cast: { [TEACHER]: { expr: "happy" }, [ROSE]: { expr: "blank" }, [NANCY]: { gone: true }, [PHIL]: { gone: true } },
                lines: [
                    [TEACHER, "Rose, 엄마 아빠 곧 오실 거야. 조금만 더 기다리자~", { expr: "happy", pose: "wave", to: ROSE }],
                    ["", "부릉— 차 한 대가 학교 앞에 멈춰 선다.", { add: "car-in", sfx: "engine" }],
                    [NANCY, "Rose~! 우리 딸, 오늘 재밌었어?", { expr: "excited", pose: "both", act: "hop", set: { [NANCY]: { gone: false, expr: "happy" }, [PHIL]: { gone: false, expr: "happy" } } }],
                    [ROSE, "엄마! 아빠!", { expr: "excited", act: "hop", set: { [ROSE]: { expr: "happy" } } }],
                    [PHIL, "선생님, 오늘 우리 Rose는 어땠나요?", { expr: "happy", pose: "wave", to: TEACHER }],
                    [TEACHER, "수업에 아주 잘 따라왔어요. 그럼 다음 주에 봬요~!", { expr: "happy", pose: "wave", to: PHIL }],
                    ["", "세 사람은 Rose를 차에 태우고 집으로 향한다.", { sfx: "engine" }]] },
            // Scene 2 · 하우스 — the happy family photo (close-up)
            { k: "scene", n: 2, place: "하우스 · 가족사진", sec: 4, bg: "house", cls: "photoframe", amb: [], who: [NANCY, ROSE, PHIL],
                cast: { [NANCY]: { expr: "happy", pose: "wave" }, [ROSE]: { expr: "excited", pose: "both" }, [PHIL]: { expr: "happy", pose: "wave" } },
                lines: [["", "Phil, Nancy, Rose의 행복한 가족사진.", {}]] },
            // the badge in the drawer
            { k: "scene", n: 2, place: "하우스", sec: 13, bg: "house", props: ["🗄️"], who: [PHIL, NANCY],
                cast: { [PHIL]: { expr: "blank" }, [NANCY]: { expr: "happy" } },
                lines: [
                    ["", "서랍을 정리하던 Phil이 무언가를 발견한다. 낡은 탐정 뱃지다.", { pop: { e: "🪪", at: PHIL } }],
                    [PHIL, "(…다시는 떠올리고 싶지 않은데.)", { expr: "sad" }],
                    [NANCY, "여보, 당신은 왜 탐정으로 일했던 걸 자랑스러워하지 않아?", { expr: "blank", pose: "point", to: PHIL }],
                    [PHIL, "…그 일에 대해서는 이야기하고 싶지 않아. 나 샤워 좀 할게.", { expr: "annoyed", pose: "shrug" }]] },
            // Scene 3 · 샤워실 — the shower on · he undresses · something feels wrong
            { k: "scene", n: 3, place: "샤워실", sec: 11, bg: "shower", fx: "steam", who: [PHIL],
                cast: { [PHIL]: { expr: "blank" } },
                lines: [
                    ["", "쏴아아— Phil이 샤워기를 틀고 셔츠를 벗는다.", { set: { [PHIL]: { nude: true } } }],
                    ["", "이어서 하의까지 모두 벗어 던지고 샤워를 시작한다.", { set: { [PHIL]: { nude: "full", expr: "happy" } } }],
                    ["", "…그런데 어딘가 이상한 느낌이 든다.", { expr: "shock", set: { [PHIL]: { expr: "shock" } } }]] },
            // the arm close-up: long fur grows · the nails sharpen
            { k: "scene", n: 3, place: "샤워실 · 클로즈업", sec: 8, bg: "shower", fx: "arm", who: [],
                lines: [
                    ["", "Phil이 자신의 팔을 유심히 바라본다…"],
                    ["", "놀랍게도, 팔에 짐승 같은 털이 길게 자라 있다!", { add: "hairy", sfx: "sting" }],
                    ["", "손톱 몇 개도 뾰족하게 자라나 있다…!", { add: "nails", sfx: "growl" }]] },
            // he bursts out and calls the DNA center
            { k: "scene", n: 3, place: "하우스", sec: 17, bg: "house", who: [PHIL], call: ALAN, callLate: true,
                cast: { [PHIL]: { nude: true, expr: "scared", hold: "phone", ...CLAWS } },
                lines: [
                    ["", "Phil이 샤워실 문을 박차고 뛰쳐나와 DNA 연구센터에 곧장 전화를 건다!", { act: "run", hold: "phone", sfx: "ring" }],
                    [ALAN, "네, DNA 연구센터입니다. 검사 예약 도와드릴까요?"],
                    [PHIL, "예약이 아니라… 제 DNA 분석에 도움이 필요합니다. 급해요!", { expr: "scared", hold: "phone" }],
                    [PHIL, "Dr. Alan, 저는 지난날의 늑대인간 사건에 대해 알고 있습니다.", { expr: "blank", hold: "phone" }],
                    [ALAN, "…! 내일 당장 스케줄을 비워 두겠습니다. 바로 오세요.", { expr: "shock" }],
                    ["", "뚝—", { hangup: true }]] },
            // Scene 4 · DNA 연구소 — the receptionist
            { k: "scene", n: 4, place: "DNA 연구센터 · 리셉션", sec: 6, bg: "labfront", who: [RECEPT, PHIL],
                cast: { [RECEPT]: { expr: "happy" }, [PHIL]: { expr: "blank", ...CLAWS } },
                lines: [
                    [RECEPT, "어서 오세요, Phil 님! Dr. Alan께서 기다리고 계세요.", { expr: "happy", pose: "wave", to: PHIL }],
                    [PHIL, "감사합니다.", { expr: "blank" }]] },
            // Alan's lab — the blood test · the werewolf gene · the pills · the call to S.W.A.T
            { k: "scene", n: 4, place: "Dr. Alan의 연구실", sec: 28, bg: "dnalab", props: ["🧬", "🔬"], who: [PHIL, ALAN],
                cast: { [PHIL]: { expr: "scared", pose: "both", ...CLAWS }, [ALAN]: { expr: "blank" } },
                lines: [
                    [PHIL, "박사님, 이 팔과 손톱 좀 보세요. 이게 대체 무슨 일입니까?", { expr: "scared", pose: "both", to: ALAN }],
                    [PHIL, "전 늑대인간 사건과 더는 엮이고 싶지 않아요. 제발 도와주세요!", { expr: "cry", pose: "shrug" }],
                    [ALAN, "진정하세요. 우선 피를 좀 뽑겠습니다.", { expr: "blank", pose: "point", pop: { e: "💉", at: PHIL } }],
                    ["", "Alan이 Phil의 피를 뽑아 DNA 분석을 시작한다…", { pop: { e: "🧬", at: ALAN } }],
                    [ALAN, "결과가 나왔습니다. Phil… 당신에게서 늑대인간으로 변하는 유전자가 발견됐어요.", { expr: "sad", sfx: "sting" }],
                    [PHIL, "마, 말도 안 돼…!", { expr: "shock", act: "shake" }],
                    [ALAN, "보름달이 뜬 뒤 이상한 증세를 느껴도, 우선 이 안정제를 먹고 아무 행동도 하지 마세요.", { expr: "blank", pose: "point", pop: { e: "💊", at: PHIL } }],
                    ["", "Phil이 약을 받아 들고 연구실을 떠난다.", { set: { [PHIL]: { gone: true } } }],
                    [ALAN, "S.W.A.T 로봇콜센터죠? 긴급 상황입니다! 당장 인원들을 Phil의 집으로 보내 주세요!", { hold: "phone", expr: "angry", sfx: "ring" }],
                    [ALAN, "…어쩔 수 없어. 이 저주는 반드시 막아야 해.", { expr: "sad", hold: "phone" }]] },
            // Scene 5 · 하우스 — the full moon · cold sweat · red eyes
            { k: "scene", n: 5, place: "하우스 · 보름달 뜬 밤", sec: 15, bg: "livingroom", dark: true, fx: "moon", amb: ["crickets", "wind"], who: [PHIL, NANCY, ROSE],
                cast: { [PHIL]: { expr: "sweat", ...CLAWS }, [NANCY]: { expr: "happy" }, [ROSE]: { expr: "sleepy" } },
                lines: [
                    ["", "보름달이 뜬 밤. Phil이 식은땀을 흘리며 불안해한다.", { sfx: "howl" }],
                    ["", "Nancy가 Rose를 방에 재운다.", { set: { [ROSE]: { gone: true } } }],
                    [NANCY, "여보, 괜찮아? 얼굴이 너무 창백해.", { expr: "sad", to: PHIL }],
                    [PHIL, "…추워. 너무 추워.", { expr: "scared", act: "shake" }],
                    [NANCY, "여보…! 눈이 왜 그래?! 당장 병원에 가야겠어!", { expr: "shock", pose: "shrug", flash: "red", sfx: "sting", set: { [PHIL]: { expr: "redeye" } } }]] },
            // S.W.A.T outside
            { k: "scene", n: 5, place: "하우스 밖", sec: 7, bg: "moonhouse", fx: "moon", who: [SWAT1, ALAN, SWAT2],
                cast: { [SWAT1]: { expr: "angry", hold: "gun", pose: "point" }, [ALAN]: { expr: "sad" }, [SWAT2]: { expr: "angry", hold: "gun", pose: "point" } },
                lines: [
                    [SWAT1, "Phil! 당신은 포위되었다!", { hold: "gun", pose: "point", flash: "red" }],
                    [SWAT2, "당장 밖으로 나오지 않으면 사살하겠다!", { hold: "gun", pose: "point" }]] },
            // the confession · Rose wakes · the last warning · the gun from the drawer
            { k: "scene", n: 5, place: "하우스 · 보름달 뜬 밤", sec: 22, bg: "livingroom", dark: true, fx: "moon", amb: ["wind"], who: [PHIL, NANCY, ROSE],
                cast: { [PHIL]: { expr: "redeye", ...CLAWS }, [NANCY]: { expr: "shock" }, [ROSE]: { gone: true, expr: "cry" } },
                lines: [
                    [NANCY, "이게 다 무슨 일이야?!", { expr: "shock", pose: "shrug", to: PHIL }],
                    [PHIL, "정말 미안해… 탐정 시절, 난 늑대인간에 의한 살인사건을 조사하다가 늑대인간 혈통을 지닌 자들에 대해 알게 됐어.", { expr: "sad", sec: 5.5 }],
                    [PHIL, "그 뒤로 주변 사람들이 계속 죽어 나갔고… 그게 트라우마가 됐어. 그런데 왜 내가 늑대인간이 되어가는지 모르겠어!", { expr: "cry", sec: 5.5 }],
                    ["", "갑작스러운 소동에 Rose가 울면서 방에서 나오고, Nancy가 그녀를 달랜다.", { sfx: "sob", set: { [ROSE]: { gone: false, expr: "cry" }, [NANCY]: { expr: "sad" } } }],
                    [SWAT1, "Phil! 마지막 경고다! 당장 나와라!!", { flash: "red" }],
                    ["", "다급해진 Phil이 서랍 속에 숨겨 둔 권총 한 자루를 꺼낸다…", { sfx: "sting" }]] },
            // the gun (close-up)
            { k: "scene", n: 5, place: "하우스 · 클로즈업", sec: 4, bg: "livingroom", dark: true, close: true, who: [PHIL],
                cast: { [PHIL]: { expr: "redeye", hold: "gun", pose: "shrug", ...CLAWS } },
                lines: [["", "서랍 속의 권총.", {}]] },
            { k: "scene", n: 5, place: "하우스 · 보름달 뜬 밤", sec: 10, bg: "livingroom", dark: true, fx: "moon", amb: ["wind"], who: [PHIL, NANCY, ROSE],
                cast: { [PHIL]: { expr: "sad", hold: "gun", pose: "wave", ...CLAWS }, [NANCY]: { expr: "cry" }, [ROSE]: { expr: "cry" } },
                lines: [
                    ["", "Phil이 권총을 자신의 머리에 갖다 댄다.", { hold: "gun", pose: "wave" }],
                    [NANCY, "안 돼, 여보!! 제발 이러지 마!!", { expr: "cry", pose: "both", act: "shake", to: PHIL }],
                    [PHIL, "나만 없어지면… 이 모든 저주가 끝나.", { expr: "sad", hold: "gun", pose: "wave" }]] },
            // the end of Phil (close-up) — the screen goes black at the shot
            { k: "scene", n: 5, place: "하우스 · 클로즈업", sec: 5, bg: "livingroom", dark: true, close: true, who: [PHIL],
                cast: { [PHIL]: { expr: "sad", hold: "gun", pose: "wave", ...CLAWS } },
                lines: [
                    ["", "…", { sec: 2.2 }],
                    ["", "탕—!!", { light: "black", sfx: "shot", flash: "red" }]] },
            // S.W.A.T and Alan burst in · the last truth
            { k: "scene", n: 5, place: "하우스", sec: 20, bg: "livingroom", dark: true, fx: "moon", amb: ["wind"], who: [ALAN, SWAT1, PHIL, NANCY, ROSE, SWAT2],
                cast: { [PHIL]: { expr: "dizzy", act: "dead", ...CLAWS }, [NANCY]: { expr: "cry" }, [ROSE]: { expr: "cry" }, [ALAN]: { gone: true, expr: "shock" }, [SWAT1]: { gone: true, hold: "gun", expr: "shock" }, [SWAT2]: { gone: true, hold: "gun", expr: "shock" } },
                lines: [
                    ["", "총소리가 울리자 S.W.A.T 팀과 Alan이 집 안으로 들이닥친다.", { sfx: "door", set: { [ALAN]: { gone: false }, [SWAT1]: { gone: false }, [SWAT2]: { gone: false } } }],
                    ["", "그들은 바닥에 쓰러져 있는 Phil을 발견한다.", { set: { [SWAT1]: { expr: "sad", pose: "down" }, [SWAT2]: { expr: "sad", pose: "down" } } }],
                    [ALAN, "Nancy 씨, Rose… 정말 유감입니다.", { expr: "sad", to: NANCY }],
                    [ALAN, "Phil에게 미처 전하지 못한 사실이 있어요. 최근 연구에서… 이 늑대 유전자가 전염된다는 결과가 나왔습니다.", { expr: "blank", sec: 6 }],
                    [ALAN, "부디… 이번이 마지막이기를.", { expr: "sad", sfx: "howl" }]] },
            { k: "end", sec: 5, music: "legend" }
        ]
    };
};

// ---------------------------------------------------------------- ⭐ built-in movie: 핫건즈 (Moonchild 6: A Werewolf in Space · the admin's own idea · B-Movie Entertainment)
//   pictures: images/movies/hotguns_front.jpg (the blue bear with his gun · the spaceship · one screaming bunny and the claw in its broken window · "핫건즈")
//   · hotguns_title.png (the chrome letters "핫건즈" cut out of it, clear ground) · hotguns_jar.webp (the one-eyed monster in a jar, in a lab)
//   new here: title style "space" · music "hotguns" · "spacejazz" · sfx alarm / boom / hiss / beam
//   · sets planet / planetfar / shipdeck / gym / cabin / shiplab / cockpit
//   · fx ship (add "ship-land" · "ship-off") · bug ("bug-on" · "bug-big" · "bug-dead") · tree · jar ("jar-hit") · critter ("crit-on" · "crit-held" · "crit-fly")
//     · gas ("gas-on" · "sealed") · cabin ("door-open" · "door-shadow") · redeyes ("eyes-on") · wreck ("warn" · "boom") · sample ("label") · cockpit sets: "sos" · "crash"
const HG_FRONT = "images/movies/hotguns_front.jpg", HG_TITLE = "images/movies/hotguns_title.png", HG_JAR = "images/movies/hotguns_jar.webp";
const hotGuns = () => {
    const P = n => findPid(n);
    const STEEL = "Steel", KEL = "Sergeant Kel", GERALD = "Gerald", LORI = "Lori", ODONG = "O'dong",
        SP1 = "Space Patrol #1", SP2 = "Space Patrol #2", SP3 = "Space Patrol #3", KELLY = "Dr. Kelly", PILOT = "Spaceship Pilot";
    // the werewolf (nobody knows yet that it is Steel: no name tag)
    const WOLF = { wolf: "full", expr: "beast", pose: "both", anon: true };
    const DEAD = { expr: "dizzy", act: "dead", hold: "" };
    const GUN = { hold: "gun" };
    return {
        id: "m_hotguns", builtin: true,
        en: "Moonchild 6: A Werewolf in Space", ko: "핫건즈",
        brand: "bmovie", nation: "MJ World", date: "1992-02-11", creator: "James", stock: { maps: 2, shops: 2, spread: true },
        // 💀 Body Count (in the order they die)
        bodyCount: [
            { r: SP1, scene: "Scene 3 · 미지의 행성", how: "수색 중 갑자기 나타난 늑대인간에게 여러 번 할퀴어 사망." },
            { r: SP2, scene: "Scene 4 · 붉은 행성", how: "옷이 찢긴 채 붉은 행성까지 도망쳤지만 끝내 늑대인간에게 붙잡혀 최후를 맞이함." },
            { r: SP3, scene: "Scene 5 · 미지의 행성", how: "픽업 호출이 끊긴 사이 등 뒤에서 다가온 무언가에게 습격당함." },
            { r: GERALD, scene: "Scene 7 · 우주선 헬스장", how: "운동 중 뒤에 나타난 거대한 늑대인간에게 목이 꺾여 사망." },
            { r: LORI, scene: "Scene 7 · 우주선 헬스장", how: "도망치려다 늑대인간이 던진 아령에 맞아 즉사." },
            { r: ODONG, scene: "Scene 8 · 우주선 객실", how: "불을 켜자 바로 옆에 있던 늑대인간에게 공격당해 사망." },
            { r: KELLY, scene: "Scene 10 · 우주선 연구소", how: "냉동고 앞에서 작은 녹색 우주괴물에게 공격당해 죽은 채 발견됨.", off: true },
            { r: PILOT, scene: "Scene 11 · 우주선 조종석", how: "조종석 문을 뚫고 들어온 늑대인간에게 할퀴어 사망." },
            { r: STEEL, scene: "Scene 11 · 미지의 행성", how: "늑대인간이 된 채 SOS 경고음과 함께 폭발하는 우주선 안에서 최후를 맞이함." }
        ],
        genres: ["공포"], rating: "flower", stars: 7, quality: 1, lgbtq: false,
        cast: [
            { ko: "감옥곰", pid: P("감옥곰"), role: STEEL, part: "lead" },
            { ko: "칼리스토333호", pid: P("칼리스토333호"), role: KEL, part: "lead" },
            { ko: "블루곰", pid: P("블루곰"), role: GERALD, part: "lead" },
            { ko: "요니토토", pid: P("요니토토"), role: LORI, part: "lead", nude: true },
            { ko: "콩찌", pid: P("콩찌"), role: ODONG, part: "lead", sexy: true },
            { ko: "두두곰", pid: P("두두곰"), role: SP1, part: "support" },
            { ko: "굴리스댕이", pid: P("굴리스댕이"), role: SP2, part: "support", nude: true },
            { ko: "온돌이모부", pid: P("온돌이모부"), role: SP3, part: "support" },
            { ko: "홍디나", pid: P("홍디나"), role: KELLY, part: "support" },
            { ko: "금색조랑말", pid: P("금색조랑말"), role: PILOT, part: "extra" }
        ],
        plot: "우주순찰대원들이 펼치는 무궁무진한 액션!",
        tagline: "긴장감 넘치는 액션과 강렬한 에로티시즘!!",
        music: "hotguns",
        cover: {
            // 중간표지: logo · "핫건즈" — the cover's own chrome letters, one under another (big), bullet holes punched through them
            //   · no English title · the blue bear (a square still out of the cover) at the foot
            spine: { glyphs: { src: HG_TITLE, size: [590, 200], boxes: [[0.025, 0.03, 0.372, 1], [0.392, 0.03, 0.664, 1], [0.676, 0.03, 1, 1]] },
                bullets: [[24, 12], [72, 27], [30, 47], [70, 63], [36, 84]],
                picStill: { src: HG_FRONT, size: [1024, 1024], box: [0.02, 0.215, 0.51, 0.705] },
                bg: "linear-gradient(180deg, #02040b, #0b1430 55%, #03050c)", brandName: "B-Movie ENT" },
            // 앞표지: the admin's picture (one screaming bunny left in the window · the claw) — its own title "핫건즈" (big, across)
            //   · the slogan at the very top in a tough metal letter (no logo · no cast · no plot · no still)
            front: { blast: { src: HG_FRONT, size: [1024, 1024], promo: "액.션.대.폭.발..!!", eyes: [692, 352] }, bg: "#02040b" },
            // 뒷표지: 3 stills down the left · the plot and 주연 beside them · the monster in the jar (cut out, tilted) at the bottom right
            //   · the slogan in one line to its left · 제작년월일 · the logo (no title)
            back: { jar: { src: HG_JAR, size: [1024, 1536], box: [0.155, 0.083, 0.835, 0.82] }, star: "액션 배우 '블루곰' 주연!", leads: [GERALD, LORI], promoLines: ["긴장감 넘치는 액션과", "강렬한 에로티시즘!!"], stills: [
                { bg: "gym", who: [{ r: GERALD, expr: "cool", pose: "both", nude: true }, { r: LORI, expr: "love", pose: "hips", nude: true }] },
                { bg: "cabin", who: [{ r: ODONG, expr: "scared", pose: "shrug", outfit: "bikini" }, { r: STEEL, ...WOLF }] },
                { bg: "shiplab", who: [{ r: KEL, expr: "angry", pose: "point", hold: "gun" }, { r: STEEL, ...WOLF }] }
            ] }
        },
        script: [
            { k: "brand", sec: 5 },
            // Scene 1 · 미지의 행성 — a light among the dim planets · the ship comes down and lets Space Patrol #1~3 off (no music)
            { k: "scene", n: 1, place: "미지의 행성", music: "stop", amb: ["wind"], sec: 12, bg: "planet", fx: "ship", who: [SP1, SP2, SP3],
                cast: { [SP1]: { gone: true, expr: "cool", ...GUN }, [SP2]: { gone: true, expr: "blank", ...GUN }, [SP3]: { gone: true, expr: "smug", ...GUN } },
                lines: [
                    ["", "침침한 행성들 사이로 한 줄기 빛이 보인다…", { sfx: "beam" }],
                    ["", "우주선 한 대가 행성 위로 천천히 내려앉는다.", { add: "ship-land", sfx: "engine" }],
                    ["", "빛줄기 속에서 우주순찰대원 세 명이 내린다.", { sfx: "beam", set: { [SP1]: { gone: false }, [SP2]: { gone: false }, [SP3]: { gone: false } } }]] },
            // Kel's orders over the radio · the ship leaves · #1 splits them up
            { k: "scene", n: 1, place: "미지의 행성", sec: 26, bg: "planet", fx: "ship", cls: "ship-land landed", amb: ["wind"], who: [SP1, SP2, SP3], call: KEL,
                cast: { [SP1]: { expr: "cool", ...GUN }, [SP2]: { expr: "blank", ...GUN }, [SP3]: { expr: "smug", ...GUN } },
                lines: [
                    [KEL, "여기는 Kel 상사. 이 행성에서 이상한 움직임이 포착됐다. 샅샅이 조사하도록!", { sec: 5 }],
                    [SP1, "알겠습니다, 상사님!", { expr: "cool", pose: "point", hold: "gun" }],
                    [KEL, "우리는 우주를 한 바퀴 돈 후에 다시 픽업하러 오겠다. 무운을 빈다.", { sec: 5 }],
                    ["", "우주선이 대원들을 남겨 둔 채 멀리 떠나간다.", { add: "ship-off", hangup: true, sfx: "engine" }],
                    [SP1, "난 먼저 여기를 둘러볼 테니, 너희 둘은 반대편을 둘러봐.", { expr: "cool", pose: "point", hold: "gun", to: SP2 }],
                    [SP3, "오케이~ 금방 끝내고 오자고.", { expr: "smug", pose: "wave", hold: "gun" }]] },
            // Scene 2 · 행성 반대편 — the space bug grows its teeth · #2 runs · #3 shoots it (no music)
            { k: "scene", n: 2, place: "행성 반대편", sec: 26, bg: "planetfar", fx: "bug", amb: ["wind"], who: [SP2, SP3],
                cast: { [SP2]: { expr: "blank", ...GUN }, [SP3]: { expr: "smug", ...GUN } },
                lines: [
                    ["", "Patrol #2와 #3이 행성 반대편을 둘러본다."],
                    [SP2, "어…? 저기 뭔가 꿈틀거리는데?", { expr: "shock", pose: "point", hold: "gun", add: "bug-on" }],
                    ["", "작은 외계 벌레 한 마리가 바닥을 기어다닌다."],
                    [SP2, "귀엽게 생겼네~ 이리 와 봐.", { expr: "happy", act: "sneak", hold: "gun" }],
                    ["", "그 순간— 벌레가 순식간에 커지더니 무시무시한 이빨을 드러낸다!", { add: "bug-big", sfx: ["growl", "sting"], flash: true, set: { [SP2]: { expr: "scared" } } }],
                    [SP2, "꺄아아아악!!!", { expr: "scared", act: "run", sfx: "scream", set: { [SP2]: { gone: true } } }],
                    [SP3, "쳇, 별것도 아닌 우주벌레잖아.", { expr: "smug", pose: "point", hold: "gun" }],
                    ["", "탕!", { sfx: "shot", flash: true, add: "bug-dead" }],
                    [SP3, "어이, 같이 가자고!", { expr: "happy", act: "run", hold: "gun", set: { [SP3]: { gone: true } } }]] },
            // Scene 3 · 미지의 행성 — something passes behind #1 · the werewolf (no music)
            { k: "scene", n: 3, place: "미지의 행성", sec: 20, bg: "planet", fx: "shadow", amb: ["wind"], who: [SP1, STEEL],
                cast: { [SP1]: { expr: "cool", act: "sneak", ...GUN }, [STEEL]: { ...WOLF, gone: true } },
                lines: [
                    ["", "Patrol #1이 홀로 수색을 벌인다."],
                    ["", "…그의 뒤로 무언가가 휙 지나간다.", { sfx: "whoosh" }],
                    [SP1, "…누구야?! (뒤를 돌아본다)", { expr: "shock", pose: "point", hold: "gun", set: { [SP1]: { act: "" } } }],
                    [SP1, "…아무것도 없잖아. 착각인가.", { expr: "blank", hold: "gun" }],
                    ["", "그 순간— 늑대인간이 나타난다!", { sfx: "growl", flash: "red", set: { [STEEL]: { gone: false, act: "jump" }, [SP1]: { expr: "scared" } } }],
                    ["", "늑대인간이 Patrol #1을 여러 번 할퀸다!", { claw: true, sfx: ["slash", "scream"], set: { [SP1]: { expr: "scared", act: "shake" }, [STEEL]: { act: "" } } }],
                    ["", "…", { claw: true, sfx: "slash", flash: "red", light: "black", set: { [SP1]: DEAD } }]] },
            // Scene 4 · 행성 반대편 — #2 alone · the strange tree · the claw tears her suit · she runs, half naked · caught (no music)
            { k: "scene", n: 4, place: "행성 반대편", sec: 34, bg: "planetfar", fx: "tree", amb: ["wind"], who: [SP2, STEEL],
                cast: { [SP2]: { expr: "scared", ...GUN }, [STEEL]: { ...WOLF, gone: true } },
                lines: [
                    [SP2, "얘들아…? 다들 어디 있어?", { expr: "scared", act: "sneak", hold: "gun" }],
                    ["", "아무도 없다. 혼자 남은 Patrol #2는 불길한 기운을 느낀다."],
                    ["", "그때, 처음 보는 이상한 형체의 나무 한 그루가 홀로 서 있다.", { add: "tree-glow" }],
                    [SP2, "휴… 잠깐만 쉬었다 가자.", { expr: "sweat", pose: "shrug", hold: "gun" }],
                    ["", "나무에 등을 기대는 순간— 늑대인간의 손이 그녀의 옷자락을 움켜쥔다!", { sfx: "growl", flash: "red", set: { [STEEL]: { gone: false, act: "jump" }, [SP2]: { expr: "shock" } } }],
                    ["", "찌이익—! 날카로운 손톱이 옷을 찢어 버린다!", { claw: true, sfx: "slash", set: { [SP2]: { nude: true, hold: "", expr: "scared" }, [STEEL]: { act: "" } } }],
                    [SP2, "꺄아아아아악!!!", { expr: "scared", pose: "both", act: "shake", sfx: "scream" }],
                    ["", "Patrol #2가 몸부림치다가 늑대인간의 손아귀에서 간신히 빠져나온다!", { sfx: "punch", set: { [SP2]: { act: "run", expr: "cry" }, [STEEL]: { act: "fall" } } }],
                    [SP2, "헉… 헉… 누가 좀 살려 줘…!", { expr: "cry", act: "run", set: { [SP2]: { gone: true } } }]] },
            // · the red planet — she runs on and on across another planet, the werewolf right behind her · caught at last (no music)
            { k: "scene", n: 4, place: "붉은 행성", sec: 26, bg: "planetred", amb: ["wind"], who: [STEEL, SP2],
                cast: { [SP2]: { nude: true, expr: "cry", act: "run", hold: "" }, [STEEL]: { ...WOLF, gone: true } },
                lines: [
                    ["", "정신없이 도망친 Patrol #2는 어느새 붉은 모래로 뒤덮인 다른 행성에 다다른다.", { sfx: "whoosh" }],
                    [SP2, "헉… 헉… 여기까진… 못 쫓아오겠지…?", { expr: "sweat", set: { [SP2]: { act: "" } } }],
                    ["", "크르르르… 붉은 모래 언덕 너머에서 늑대인간이 모습을 드러낸다!", { sfx: "growl", flash: "red", set: { [STEEL]: { gone: false, act: "jump" }, [SP2]: { expr: "scared" } } }],
                    [SP2, "꺄아아악!! 오지 마!!", { expr: "scared", act: "run", sfx: "scream", set: { [STEEL]: { act: "run" } } }],
                    ["", "쿵! 쿵! 쿵! 늑대인간이 무서운 속도로 그녀의 뒤를 쫓는다!", { sfx: ["thunder", "growl"], add: "chase" }],
                    [SP2, "누가 좀… 제발 살려 줘…!!", { expr: "cry", act: "run" }],
                    ["", "그러나 결국— 늑대인간에게 붙잡히고 만다.", { sfx: ["growl", "scream"], claw: true, flash: "red", light: "black", drop: "chase", set: { [SP2]: DEAD, [STEEL]: { act: "jump" } } }]] },
            // Scene 5 · 미지의 행성 — #3 finds #1's body · the pickup call won't go through · something behind him (no music)
            { k: "scene", n: 5, place: "미지의 행성", sec: 22, bg: "planet", amb: ["wind"], who: [SP1, SP3, STEEL],
                cast: { [SP1]: DEAD, [SP3]: { expr: "blank", act: "sneak", ...GUN }, [STEEL]: { ...WOLF, gone: true } },
                lines: [
                    ["", "Patrol #3이 동료들을 찾아 이쪽으로 넘어온다."],
                    [SP3, "……!!! 이, 이게 뭐야…?!", { expr: "shock", pose: "shrug", act: "shake", sfx: "sting", set: { [SP3]: { act: "" } } }],
                    [SP3, "본부! 본부! 여기는 Patrol #3! 당장 픽업 바란다!", { expr: "scared", hold: "phone" }],
                    ["", "치지직…… 통신이 연결되지 않는다.", { sfx: "tvoff" }],
                    [SP3, "젠장, 왜 안 되는 거야…! 제발…!", { expr: "sweat", hold: "phone", act: "shake" }],
                    ["", "…그의 뒤로 무언가가 천천히 다가온다.", { sfx: "growl", set: { [STEEL]: { gone: false, act: "sneak" } } }],
                    [SP3, "으아아아아악!!!", { expr: "scared", pose: "both", sfx: "scream", flash: "red", light: "black" }]] },
            // 제목: deep space · the spaceship flies past · claws tear the screen · the English title · then (as it goes) the chrome Korean title
            { k: "title", sec: 12, style: "space", koImg: HG_TITLE, koAt: 9400, koSfx: "shot", music: "hotguns", enLines: ["Moonchild 6", "A Werewolf in Space"] },
            // Scene 6 · 우주선 — Dr. Kelly's sample · the jar (close-up) · the others back from training (no music)
            { k: "scene", n: 6, place: "우주선", music: "stop", amb: [], sec: 12, bg: "shipdeck", who: [KELLY, KEL],
                cast: { [KELLY]: { expr: "excited" }, [KEL]: { expr: "cool" } },
                lines: [
                    ["", "우주선 안. 연구소에서 Dr. Kelly가 나온다.", { sfx: "door" }],
                    [KELLY, "상사님! 이것 좀 보세요. 행성에서 채집한 우주괴물 샘플이에요.", { expr: "excited", pose: "both", to: KEL, pop: { e: "🫙", at: KELLY } }],
                    [KEL, "…움직이고 있군.", { expr: "blank" }]] },
            { k: "scene", n: 6, place: "우주선 · 클로즈업", sec: 7, bg: "shiplab", fx: "jar", who: [],
                lines: [
                    ["", "유리병 속, 눈동자가 하나뿐인 작은 녹색 괴물이 꿈틀거린다…", { sfx: "growl" }],
                    ["", "쾅! 괴물이 유리벽에 달려든다!", { add: "jar-hit", sfx: "punch", flash: true }]] },
            { k: "scene", n: 6, place: "우주선", sec: 30, bg: "shipdeck", who: [KELLY, KEL, STEEL, LORI, ODONG],
                cast: { [KELLY]: { expr: "happy" }, [KEL]: { expr: "cool" }, [STEEL]: { gone: true, expr: "excited" }, [LORI]: { gone: true, expr: "happy" }, [ODONG]: { gone: true, expr: "happy" } },
                lines: [
                    [KEL, "냉동창고에 넣어서 얼려 둬. 나중에 실험할 때 쓰도록 하지.", { expr: "cool", pose: "point", to: KELLY }],
                    [KELLY, "알겠습니다, 상사님.", { expr: "happy", pose: "wave" }],
                    ["", "그때— 시끌벅적 소란을 피우며 훈련을 마친 대원들이 돌아온다.", { sfx: "laugh", set: { [STEEL]: { gone: false, act: "hop" }, [LORI]: { gone: false, act: "hop" }, [ODONG]: { gone: false } } }],
                    [STEEL, "우하하! 오늘 훈련도 내가 1등이야!", { expr: "excited", pose: "both", set: { [STEEL]: { act: "" }, [LORI]: { act: "" } } }],
                    [LORI, "흥, 다음엔 안 질 거야!", { expr: "smug", pose: "hips" }],
                    [ODONG, "(Kel을 몰래 바라보며) …상사님, 오늘도 멋있으시다♡", { expr: "love", to: KEL }],
                    [KEL, "다들 수고했다. 그런데 Gerald는 어디 있나?", { expr: "blank", to: STEEL }],
                    [STEEL, "Gerald는 헬스장에서 운동 중입니다!", { expr: "happy", pose: "point" }]] },
            // Scene 7 · 헬스장 — Gerald working out · Lori · the sexy workout (jazz) · the ship shakes · the werewolf behind him
            { k: "scene", n: 7, place: "우주선 헬스장", sec: 14, bg: "gym", who: [GERALD, LORI], nude: [GERALD],
                cast: { [GERALD]: { expr: "cool", pose: "both" }, [LORI]: { gone: true, expr: "love" } },
                lines: [
                    ["", "Gerald가 상의를 벗은 채 열심히 운동하고 있다.", { pop: { e: "🏋️", at: GERALD } }],
                    ["", "헬스장에 들어온 Lori가 그의 탄탄한 상반신을 보고 반한다.", { set: { [LORI]: { gone: false, expr: "love" } } }],
                    [LORI, "어머… Gerald, 몸이 정말 멋지다…", { expr: "love", pose: "both", to: GERALD }],
                    [GERALD, "Lori, 나랑 같이 섹시한 운동 한번 해 볼래?", { expr: "wink", pose: "wave", to: LORI }]] },
            { k: "scene", n: 7, place: "우주선 헬스장", music: "spacejazz", sec: 20, bg: "gym", fx: "hearts", who: [GERALD, LORI], nude: [GERALD, LORI],
                cast: { [GERALD]: { expr: "love", act: "sway" }, [LORI]: { expr: "love", act: "sway" } },
                lines: [
                    ["", "♪ 섹시한 재즈 음악이 흘러나오고…"],
                    ["", "Lori와 Gerald가 상의를 벗은 채 서로의 운동을 돕는다.", { set: { [LORI]: { act: "dance" }, [GERALD]: { act: "dance" } } }],
                    [LORI, "하나… 둘… 하나… 둘…♡", { expr: "love", act: "dance" }],
                    [GERALD, "좋아, 아주 잘하고 있어.", { expr: "cool", act: "dance" }]] },
            { k: "scene", n: 7, place: "우주선 헬스장", sec: 18, bg: "gym", who: [LORI, GERALD, STEEL], nude: [GERALD, LORI],
                cast: { [LORI]: { expr: "love" }, [GERALD]: { expr: "happy" }, [STEEL]: { ...WOLF, gone: true } },
                lines: [
                    ["", "쿠궁—! 갑자기 우주선이 크게 흔들린다!", { music: "stop", sfx: "thunder", add: "quake", set: { [LORI]: { act: "fall", expr: "dizzy" } } }],
                    [LORI, "아야야… (Gerald 쪽을 바라본다)", { expr: "sad", drop: "quake", set: { [LORI]: { act: "" } } }],
                    ["", "Gerald의 뒤에— 무시무시한 거대한 늑대인간이 서 있다!", { music: "hotguns", sfx: "sting", flash: "red", set: { [STEEL]: { gone: false }, [LORI]: { expr: "shock" } } }],
                    ["", "우두둑—! 늑대인간이 Gerald의 목을 꺾는다!", { sfx: ["punch", "growl"], set: { [GERALD]: DEAD } }],
                    [LORI, "꺄아아아아악!!!", { expr: "scared", act: "run", sfx: "scream" }],
                    ["", "늑대인간이 아령을 집어 도망치는 Lori에게 던진다!", { sfx: "throw", pop: { e: "●━●", at: LORI, fly: true, cls: "dumbbell" } }],
                    ["", "퍽—!", { sfx: "punch", flash: "red", light: "black", music: "stop", set: { [LORI]: DEAD } }]] },
            // Scene 8 · 우주선 객실 — O'dong in her bikini at the mirror · the door · the shadow · lights off · the red eyes (close-up) · lights on (no music)
            { k: "scene", n: 8, place: "우주선 객실", music: "stop", sec: 24, bg: "cabin", fx: "cabin", who: [ODONG, STEEL],
                cast: { [ODONG]: { outfit: "bikini", expr: "smug", pose: "hips" }, [STEEL]: { ...WOLF, gone: true } },
                lines: [
                    ["", "O'dong이 비키니를 입은 채 거울 앞에 서 있다.", { pop: { e: "🪞", at: ODONG } }],
                    [ODONG, "음~ 역시 이 몸매는 우주 최고야♡", { expr: "wink", pose: "hips", act: "wiggle" }],
                    [ODONG, "아… 이런 날엔 누군가의 손길이 필요한데… Kel 상사님…♡", { expr: "love", pose: "both" }],
                    ["", "철컥— 문이 열리는 소리가 들린다.", { sfx: "door", add: "door-open" }],
                    [ODONG, "…Kel 상사님? 상사님이세요?", { expr: "happy" }],
                    ["", "대답이 없다. 문틈으로 거대한 늑대인간의 그림자가 비친다…", { add: "door-shadow", sfx: "growl" }],
                    [ODONG, "(불을 끄며) 후훗… 부끄러워하지 마세요~", { light: "off", sfx: "switch", expr: "wink" }],
                    [ODONG, "(침대에 누워) 당신을… 기다리고 있었어요♡", { expr: "love", pose: "both", act: "sleep" }]] },
            { k: "scene", n: 8, place: "우주선 객실 · 클로즈업", sec: 7, bg: "cabin", fx: "redeyes", close: true, dark: true, who: [ODONG],
                cast: { [ODONG]: { outfit: "bikini", expr: "love" } },
                lines: [
                    ["", "어둠 속… O'dong의 바로 옆에서 빨간 눈이 번뜩인다.", { add: "eyes-on", sfx: "sting" }],
                    [ODONG, "(팔을 더듬으며) 상사님… 팔에 털이 왜 이렇게 많아요…?", { expr: "blank" }]] },
            // (close-up) she switches the light on — the werewolf right beside her · her scream · attacked
            { k: "scene", n: 8, place: "우주선 객실 · 클로즈업", sec: 12, bg: "cabin", close: true, dark: true, who: [ODONG, STEEL],
                cast: { [ODONG]: { outfit: "bikini", expr: "blank", pose: "point" }, [STEEL]: { ...WOLF, hid: true } },
                lines: [
                    ["", "이상한 느낌에… O'dong이 손을 뻗어 불을 켠다.", { sec: 3 }],
                    ["", "탁—", { light: "on", sfx: "switch", set: { [STEEL]: { hid: false } } }],
                    ["", "바로 옆에— 침을 흘리는 거대한 늑대인간이 그녀를 내려다보고 있다!", { sfx: "sting", flash: "red", set: { [ODONG]: { expr: "shock", pose: "down" } } }],
                    [ODONG, "꺄아아아아악!!!", { expr: "scared", pose: "both", act: "shake", sfx: "scream", flash: true }],
                    ["", "늑대인간이 O'dong을 덮친다!", { claw: true, sfx: ["growl", "slash"], flash: "red", light: "black", set: { [ODONG]: DEAD, [STEEL]: { act: "jump" } } }]] },
            // Scene 9 · 우주선 — Steel drooling, red-eyed · Kel shoots his leg and runs to the lab (no music)
            { k: "scene", n: 9, place: "우주선", sec: 20, bg: "shipdeck", who: [KEL, STEEL],
                cast: { [KEL]: { expr: "blank" }, [STEEL]: { expr: "blank" } },
                lines: [
                    [KEL, "Steel, 나머지 대원들은 다 어디 있나? 아무도 연락이 안 되는군.", { expr: "blank", to: STEEL }],
                    ["", "Steel이 침을 줄줄 흘리며… 빨간 눈으로 Kel을 응시한다.", { pop: { e: "💧", at: STEEL, stay: true, cls: "drool" }, sfx: "growl", set: { [STEEL]: { expr: "redeye" } } }],
                    [KEL, "(…이 녀석, 뭔가 이상해.)", { expr: "shock" }],
                    ["", "Kel이 재빨리 총을 꺼내 Steel의 다리를 겨눈다!", { sfx: "sting", set: { [KEL]: { hold: "gun", pose: "point", expr: "angry" } } }],
                    ["", "탕!!", { sfx: "shot", flash: "red", set: { [STEEL]: { expr: "redeye", act: "fall" } } }],
                    [STEEL, "크아아아아악!!!", { expr: "redeye", sfx: "growl" }],
                    ["", "Kel은 그 틈에 연구소 쪽으로 도망친다.", { set: { [KEL]: { act: "run", gone: true } } }]] },
            // Scene 10 · 우주선 연구소 — Dr. Kelly dead at the freezer, the little green monster on her · Kel grabs it · throws it at the werewolf's face
            //   · takes a sample · the poison gas · the door sealed (no music)
            { k: "scene", n: 10, place: "우주선 연구소", sec: 18, bg: "shiplab", fx: "critter", who: [KEL, KELLY],
                cast: { [KEL]: { expr: "sweat", act: "sneak", ...GUN }, [KELLY]: { ...DEAD, hid: true } },
                lines: [
                    [KEL, "Dr. Kelly! 어디 있나?!", { expr: "sweat", hold: "gun" }],
                    ["", "Kel이 냉동고 쪽으로 다가간다…", { set: { [KEL]: { act: "" } } }],
                    ["", "……!! 작은 녹색 우주괴물에게 공격당한 채 죽어 있는 Dr. Kelly!", { add: "crit-on", sfx: "sting", flash: "red", set: { [KELLY]: { hid: false } } }],
                    [KEL, "젠장…! 저 녀석이 냉동고에서 빠져나왔군.", { expr: "angry", hold: "gun" }],
                    [KEL, "…좋아. 네 녀석을 이용해 주마.", { expr: "smug", hold: "gun" }],
                    ["", "Kel이 우주괴물을 덥석 붙잡는다.", { add: "crit-held", sfx: "growl" }]] },
            { k: "scene", n: 10, place: "우주선 연구소", sec: 22, bg: "shiplab", fx: "critter", cls: "crit-on crit-held", who: [KEL, KELLY, STEEL],
                cast: { [KEL]: { expr: "angry", ...GUN }, [KELLY]: DEAD, [STEEL]: { ...WOLF, anon: false, gone: true } },
                lines: [
                    ["", "쾅!! 늑대인간으로 변한 Steel이 연구소로 들이닥친다!", { sfx: ["door", "growl"], flash: "red", set: { [STEEL]: { gone: false, act: "jump" } } }],
                    [KEL, "Steel… 결국 너였구나! 이거나 먹어라!!", { expr: "angry", pose: "point", hold: "gun", to: STEEL, set: { [STEEL]: { act: "" } } }],
                    ["", "Kel이 우주괴물을 늑대인간의 얼굴에 던진다!", { add: "crit-fly", sfx: "throw" }],
                    ["", "우주괴물이 늑대인간의 얼굴을 마구 물어뜯는다!", { sfx: ["growl", "slash"], claw: true, set: { [STEEL]: { act: "shake" } } }],
                    ["", "그 틈에 Kel이 연구실에서 이상한 샘플 하나를 챙긴다.", { pop: { e: "🧪", at: KEL } }],
                    ["", "Kel이 유독 가스 밸브를 열고, 연구소 문을 봉쇄한다!", { add: "gas-on sealed", sfx: ["hiss", "door"], set: { [KEL]: { gone: true } } }],
                    ["", "아우우우우— 가스 속에서 늑대인간 Steel이 울부짖는다.", { sfx: "howl", set: { [STEEL]: { act: "wolfing" } } }]] },
            // Scene 11 · 우주선 조종석 — to the planet · the SOS button · the werewolf through the door · the pilot · Kel's gun · the crash landing (music)
            { k: "scene", n: 11, place: "우주선 조종석", music: "hotguns", sec: 32, bg: "cockpit", who: [PILOT, KEL, STEEL],
                cast: { [PILOT]: { expr: "blank" }, [KEL]: { expr: "sweat", act: "run", ...GUN }, [STEEL]: { ...WOLF, anon: false, gone: true } },
                lines: [
                    [KEL, "조종사! 당장 착륙한다! 지난번에 대원 3명을 내려 줬던 그 행성으로 가!", { expr: "angry", pose: "point", hold: "gun", to: PILOT, set: { [KEL]: { act: "" } } }],
                    [PILOT, "네?! 하, 하지만 상사님…!", { expr: "shock", pose: "shrug" }],
                    [KEL, "잔말 말고 서둘러! 그리고… 이 우주선은 폭파시킨다.", { expr: "angry", hold: "gun" }],
                    ["", "Kel이 SOS 버튼을 누른다. 삐— 삐— 경고음이 울리기 시작한다.", { add: "sos", sfx: "alarm" }],
                    ["", "콰직—!! 조종석 문을 뚫고 늑대인간이 나타난다!", { sfx: ["punch", "growl"], flash: "red", set: { [STEEL]: { gone: false, act: "jump" }, [PILOT]: { expr: "scared" } } }],
                    ["", "늑대인간이 조종사를 할퀴어 버린다!", { claw: true, sfx: ["slash", "scream"], set: { [PILOT]: DEAD, [STEEL]: { act: "" } } }],
                    [KEL, "덤벼라, 이 괴물아!!", { expr: "angry", hold: "gun", pose: "point", to: STEEL }],
                    ["", "탕! 탕! 탕!", { sfx: ["shot", "alarm"], flash: true }],
                    ["", "하지만 늑대인간의 힘은 너무나도 세다…!", { sfx: "growl", set: { [KEL]: { act: "fall", expr: "scared" }, [STEEL]: { act: "jump" } } }],
                    ["", "우주선이 행성을 향해 비상착륙한다!", { add: "crash", sfx: ["thunder", "alarm"], flash: true, set: { [STEEL]: { act: "" } } }]] },
            // the planet — out through the cockpit window · the ship blows up · the sample: 'Steel' (close-up)
            { k: "scene", n: 11, place: "미지의 행성", sec: 18, bg: "planet", fx: "wreck", amb: ["wind"], who: [KEL],
                cast: { [KEL]: { expr: "scared", act: "fall", hold: "" } },
                lines: [
                    ["", "Kel이 있는 힘껏 조종실 창문을 깨고 밖으로 빠져나온다!", { sfx: "punch", set: { [KEL]: { act: "run" } } }],
                    ["", "삐— 삐— 삐—", { sfx: "alarm", add: "warn" }],
                    ["", "콰쾅—!!! 우주선이 폭발한다!", { add: "boom", drop: "warn", sfx: "boom", flash: true, set: { [KEL]: { act: "fall", expr: "shock" } } }],
                    [KEL, "하아… 하아… 살았다…", { expr: "sweat", set: { [KEL]: { act: "" } } }],
                    ["", "Kel이 연구실에서 챙긴 샘플을 바라보며 안도의 한숨을 내쉰다.", { pop: { e: "🧪", at: KEL, stay: true }, set: { [KEL]: { expr: "smug" } } }]] },
            { k: "scene", n: 11, place: "미지의 행성 · 클로즈업", sec: 8, bg: "planet", fx: "sample", who: [],
                lines: [
                    ["", "샘플에 적힌 이름은… 'Steel'.", { add: "label", sfx: "sting" }],
                    ["", "……", { sfx: "howl" }]] },
            { k: "end", sec: 6, music: "hotguns" },
            // after The End: the cast as a list — role ····· actor (leads, supporting, extras)
            { k: "credits", sec: 12, parts: ["lead", "support", "extra"] }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 행복한 가정 (Home Sweet Home · James)
//   a sad family drama: Mia, left at an orphanage as a baby, sets out to find her real parents
const homeSweetHome = () => {
    const P = n => findPid(n);
    const MIA = "Mia", HENRY = "Henry", WAITRESS = "Waitress", MOM = "Mia's Mom", JOSHUA = "Joshua", GUEST = "Restaurant Guest", MOTHER = "Mother", FATHER = "Father", BABY = "Baby";
    const APRON = { outfit: "clothes" };
    return {
        id: "m_home_sweet_home", builtin: true,
        en: "Home Sweet Home", ko: "행복한 가정",
        brand: "hyhg", nation: "Emo World", date: "2-05-14", creator: "James", stock: { maps: 108, shops: 195, spread: true }, bodyCount: [],
        genres: ["드라마"], rating: "green", stars: 1, quality: 7, lgbtq: false,
        cast: [
            { ko: "너구리토끼", pid: P("너구리토끼"), role: MIA, part: "lead" },
            { ko: "김덩용", pid: P("김덩용"), role: HENRY, part: "lead" },
            { ko: "흰토끼", pid: P("흰토끼"), role: WAITRESS, part: "support", look: APRON },
            { ko: "꼽슬이모", pid: P("꼽슬이모"), role: MOM, part: "support" },
            { ko: "햇님곰돌이", pid: P("햇님곰돌이"), role: JOSHUA, part: "support" },
            { ko: "누봉직사각형", pid: P("누봉직사각형"), role: GUEST, part: "support" },
            { ko: "누누비네엄마", pid: P("누누비네엄마"), role: MOTHER, part: "extra" },
            { ko: "이모부", pid: P("이모부"), role: FATHER, part: "extra" },
            { ko: "오동비네아가", pid: P("오동비네아가"), role: BABY, part: "extra" }
        ],
        plot: "어린 소녀 Mia는 어렸을 때부터 버림을 받고 홀로 힘들게 생활하던 중, 갑작스럽게 친부모를 찾기로 결심하고 이를 위해 긴 여정을 떠난다.",
        music: "hsh",
        cover: {
            // 중간표지: the logo · the Korean title (vertical, big, black) with the English title (vertical, small, green) beside it · 1 still
            spine: { sub: "side", koColor: "#111", enColor: "#15803d",
                still: { bg: "park", props: ["🌳"], who: [{ r: MIA, expr: "sad" }] } },
            // 앞표지: the promo line on top · Mia alone and sad in the park · 2 stills tilted 45° on both sides · the Korean title big, the English title small (no logo · no cast · no plot)
            front: { tear: {
                promo: "눈물샘을 자극하는 희대의 대작!!",
                hero: { bg: "park", who: [{ r: MIA, expr: "sad", pose: "down" }] },
                tilts: [
                    { bg: "restaurant", props: ["🍝"], who: [{ r: GUEST, expr: "angry", pose: "point" }, { r: MIA, expr: "sad" }] },
                    { bg: "park", props: ["🌳"], who: [{ r: MIA, expr: "cry", act: "hug" }, { r: MOM, expr: "cry" }] }] }, bg: "#0f3d2e" },
            // 뒷표지: the logo · left: 줄거리 → 주연 · 조연 → 제작년월일 · right: 3 stills down the side · foot: ★★★★★★★ + the critics' line
            back: { family: { stars: 7, line: "이모나라에서 뽑은 최고의 명작 가족 영화!" }, stills: [
                { bg: "restaurant", props: ["🍝"], who: [{ r: MIA, expr: "sad" }, { r: WAITRESS, expr: "happy", pose: "wave" }] },
                { bg: "house", who: [{ r: MIA, expr: "blank", hold: "phone" }] },
                { bg: "park", props: ["🌳"], who: [{ r: MIA, expr: "excited" }, { r: HENRY, expr: "blank" }] }] }
        },
        script: [
            { k: "brand", sec: 2 },
            // 제목: a sky · sad music · the English title, then the Korean title — then both drift away like fog
            { k: "title", sec: 8, style: "sky", music: "hsh", koAt: 3200 },
            { k: "cast", sec: 5 },
            // Scene 1 · 식당 — the busy restaurant · the cold food · "I don't even have a photo of my parents" (no music)
            { k: "scene", n: 1, place: "식당", music: "stop", sec: 13, bg: "restaurant", who: [GUEST, MIA, WAITRESS], props: ["🍝", "🍷"],
                cast: { [MIA]: { expr: "sweat", ...APRON }, [GUEST]: { expr: "blank" }, [WAITRESS]: { expr: "happy", gone: true } },
                lines: [
                    ["", "손님들로 북적이는 식당. Mia가 바쁘게 주문을 받고 있다.", { set: { [MIA]: { act: "run" } } }],
                    [GUEST, "이봐요! 음식이 다 식었잖아요! 이걸 먹으라고 내온 거예요?", { expr: "angry", pose: "point", to: MIA, set: { [MIA]: { act: "" } } }],
                    [MIA, "죄송합니다… 바로 다시 데워 드릴게요.", { expr: "sad", to: GUEST }],
                    ["", "Mia가 깊은 한숨을 쉰다. 하아…", { expr: "sad", set: { [MIA]: { expr: "sad" }, [GUEST]: { gone: true } } }],
                    [WAITRESS, "Mia, 괜찮아? 힘내. 조금만 있으면 퇴근 시간이야.", { expr: "happy", pose: "wave", to: MIA, set: { [WAITRESS]: { gone: false } } }],
                    [MIA, "고마워… 근데 요즘 부쩍 부모님이 보고 싶어.", { expr: "sad", to: WAITRESS }],
                    [MIA, "난 부모님 사진도 한 장 없거든.", { expr: "cry" }],
                    [WAITRESS, "그럼 당장 너를 키워준 보육원에 연락해서 부모님을 찾아보는 건 어때?", { expr: "blank", pose: "shrug" }],
                    [MIA, "…….", { expr: "blank" }],
                    ["", "잠시 고민하던 Mia는 곧바로 전화기를 집어 들고 보육원에 전화를 건다.", { sfx: "ring", set: { [MIA]: { hold: "phone", expr: "blank" } } }],
                    ["", "뚜르르… 뚜르르… 아무도 받지 않는다.", { sfx: "ring", set: { [MIA]: { expr: "sad" } } }]] },
            // Scene 2 · 하우스 — the second call · Joshua at 새싹보육원 (no music)
            { k: "scene", n: 2, place: "하우스", music: "stop", sec: 9, bg: "house", who: [MIA], call: JOSHUA, callLate: true,
                cast: { [MIA]: { expr: "blank" } },
                lines: [
                    ["", "집으로 돌아온 Mia. 다시 한 번 고민하다가, 용기를 내어 새싹보육원에 전화를 건다.", { sfx: "ring", set: { [MIA]: { hold: "phone" } } }],
                    [JOSHUA, "네, 새싹보육원입니다.", { expr: "happy" }],
                    [MIA, "안녕하세요, 저는 Mia라고 해요. 생일은 5월 14일이고요, 그곳에서 자랐는데, 제 친부모님을 찾고 싶어요.", { expr: "shy", hold: "phone" }],
                    [JOSHUA, "아… 제가 일한 지 얼마 안 돼서 잘 모르겠어요. 오래된 정보라 저한테는 없고요.", { expr: "sweat" }],
                    [JOSHUA, "전에 근무하셨던 원장님, Henry 씨에게 연락해 보세요. 연락처 알려 드릴게요.", { expr: "happy" }],
                    [MIA, "정말 고맙습니다…", { expr: "happy", hold: "phone" }],
                    ["", "전화를 끊은 Mia. 또 전화를 해야 할지, 말아야 할지 고민한다.", { hangup: true, set: { [MIA]: { hold: "", expr: "blank" } } }]] },
            // Scene 3 · 공원 — a happy family · the call to Henry (no music)
            { k: "scene", n: 3, place: "공원", music: "stop", sec: 10, bg: "park", who: [MIA, MOTHER, BABY, FATHER], props: ["🌳", "🛝"], call: HENRY, callLate: true,
                cast: { [MIA]: { expr: "blank" }, [MOTHER]: { expr: "happy" }, [FATHER]: { expr: "happy" }, [BABY]: { expr: "excited" } },
                lines: [
                    ["", "생각이 많은 Mia가 공원을 걷는다.", { set: { [MIA]: { act: "run" } } }],
                    ["", "그때 눈에 들어온 행복한 가족. 아기를 사이에 두고 웃고 있는 엄마와 아빠.", { set: { [MIA]: { act: "" }, [BABY]: { act: "hop" }, [MOTHER]: { pose: "wave" }, [FATHER]: { pose: "wave" } } }],
                    [MIA, "……나도 저런 가족이 있었으면.", { expr: "sad" }],
                    ["", "다시 용기를 낸 Mia가 Henry에게 전화를 건다.", { sfx: "ring", set: { [MIA]: { hold: "phone", expr: "blank" } } }],
                    [HENRY, "여보세요.", { expr: "blank" }],
                    [MIA, "안녕하세요, 저는 새싹보육원 출신이에요. 부모님을 찾고 싶은데… 도와주실 수 있을까요?", { expr: "shy", hold: "phone" }],
                    [HENRY, "난 더 이상 거기 직원이 아닙니다. 다시는 전화하지 마세요.", { expr: "annoyed" }],
                    ["", "뚝. Mia는 실망한 채 전화를 끊는다.", { hangup: true, set: { [MIA]: { hold: "", expr: "cry" } } }]] },
            // Scene 4 · 하우스 — staring at the wall · Henry calls back (no music)
            { k: "scene", n: 4, place: "하우스", music: "stop", sec: 7, bg: "house", who: [MIA], call: HENRY, callLate: true,
                cast: { [MIA]: { expr: "blank" } },
                lines: [
                    ["", "실망에 잠긴 Mia는 멍하니 벽만 바라본다…", { expr: "blank" }],
                    ["", "따르릉— 갑자기 전화벨이 울린다.", { sfx: "ring", set: { [MIA]: { hold: "phone", expr: "shock" } } }],
                    [HENRY, "아까는 미안했어요. Mia 씨 부모님을 찾을 수 있게 도와줄게요.", { expr: "happy" }],
                    [HENRY, "내일 공원 근처에서 만납시다.", { expr: "blank" }],
                    [MIA, "정말요?! 고맙습니다!", { expr: "excited", hold: "phone", act: "hop" }],
                    ["", "부모님을 만날 생각에 Mia의 마음이 들뜬다.", { hangup: true, set: { [MIA]: { hold: "", act: "", expr: "love" } } }]] },
            // Scene 5 · 공원 — Henry · Mia's Mom · the truth (no music)
            { k: "scene", n: 5, place: "공원", music: "stop", sec: 12, bg: "park", who: [MIA, MOM, HENRY], props: ["🌳"],
                cast: { [MIA]: { expr: "excited" }, [HENRY]: { expr: "blank", gone: true }, [MOM]: { expr: "sad", gone: true } },
                lines: [
                    ["", "다음 날, 공원. Mia가 기다리고 있다.", { set: { [MIA]: { act: "" } } }],
                    ["", "Henry가 나타난다.", { set: { [HENRY]: { gone: false, act: "run" } } }],
                    [HENRY, "내가 Henry예요. 정말로… 부모님을 만나고 싶어요?", { expr: "blank", to: MIA, set: { [HENRY]: { act: "" } } }],
                    [MIA, "이 순간만을 너무나 기다려 왔어요. 빨리 부모님을 만나게 도와주세요.", { expr: "cry", pose: "both", to: HENRY }],
                    [HENRY, "…어머님 연락처를 알고 있어요. 이 공원으로 오시라고 할게요.", { expr: "sad", hold: "phone" }],
                    ["", "잠시 후— Mia의 엄마가 공원에 나타난다.", { set: { [HENRY]: { hold: "" }, [MOM]: { gone: false, act: "run" } } }],
                    [MOM, "……Mia?", { expr: "cry", to: MIA, set: { [MOM]: { act: "" } } }],
                    ["", "Mia는 눈물을 흘리며 엄마를 꼭 부둥켜안는다.", { sfx: "sob", set: { [MIA]: { expr: "cry", act: "hug" }, [MOM]: { expr: "cry", act: "hug" } } }],
                    [MIA, "엄마… 근데 아빠는 왜 같이 안 왔어요?", { expr: "cry", to: MOM }],
                    [MOM, "그게…", { expr: "sad", set: { [MIA]: { act: "" }, [MOM]: { act: "" } } }]] },
            // Scene 5 · the confession → forgiveness — the sad ending music
            { k: "scene", n: 5, place: "공원", music: "hshend", sec: 9, bg: "park", who: [MIA, MOM, HENRY], props: ["🌳"],
                cast: { [MIA]: { expr: "blank" }, [HENRY]: { expr: "sad" }, [MOM]: { expr: "cry" } },
                lines: [
                    [MOM, "사실… 엄마는 어떤 남자에게 몹쓸 짓을 당해서 너를 가졌어.", { expr: "cry", to: MIA }],
                    [MOM, "그리고 너를… 보육원에 버렸단다. 그 남자의 얼굴은 지금도 몰라.", { expr: "cry", sfx: "sob" }],
                    [MOM, "평생 그걸 죄처럼 여기며 살아왔어. 미안하다, Mia…", { expr: "sad", pose: "both" }],
                    [MIA, "…!", { expr: "shock", act: "shake" }],
                    ["", "충격에 말을 잃은 Mia. 하지만 잠시 후, 엄마의 손을 꼭 잡는다.", { set: { [MIA]: { act: "", expr: "cry" } } }],
                    [MIA, "괜찮아요, 엄마. 다 용서할게요. 이제부터… 우리 행복하게 같이 살아요.", { expr: "cry", to: MOM, act: "hug" }],
                    ["", "두 사람은 다시 한 번 서로를 꼭 안는다.", { set: { [MIA]: { act: "hug", expr: "cry" }, [MOM]: { act: "hug", expr: "cry" }, [HENRY]: { expr: "happy" } } }]] },
            { k: "end", sec: 3, music: "hshend" },
            { k: "credits", sec: 7, parts: ["lead", "support", "extra"] }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 앵 (The Begging · Dylan)
//   a quiet drama: Maria, begging on the downtown streets, is given food, a little money and a book by a stranger — and starts to write her own story
const theBegging = () => {
    const P = n => findPid(n);
    const MARIA = "Maria", JACK = "Jack", CLERK = "Library Clerk";
    return {
        id: "m_the_begging", builtin: true,
        en: "The Begging", ko: "앵",
        brand: "hyhg", nation: "Emo World", date: "12-03-28", creator: "Dylan", stock: { maps: 89, shops: 120, spread: true }, bodyCount: [],
        genres: ["드라마", "가족"], rating: "white", stars: 1, quality: 5, lgbtq: false,
        cast: [
            { ko: "거지비", pid: P("거지비"), role: MARIA, part: "lead" },
            { ko: "스콧 피틀럭", pid: P("스콧 피틀럭"), role: JACK, part: "support" },
            { ko: "굽타마하르간지", pid: P("굽타마하르간지"), role: CLERK, part: "extra" }
        ],
        plot: "다운타운의 길거리에서 앵벌이 생활로 근근이 구걸을 하고 있는 Maria. 그녀는 병들고 지친 몸을 이끌고 앵벌이 구걸 생활을 하던 중 이름 모를 신사 Jack의 도움을 받아 음식과 소량의 돈을 제공받는다. Jack은 동시에 그녀에게 자신이 읽던 수필 서적 한 권을 선물해준다. Jack의 호의 이후 몸 상태가 나아진 Maria. 그녀는 Jack의 따뜻한 마음씨를 발판 삼아, 수필 책을 읽기 시작하고 조금씩 삶의 원동력을 찾기 시작하는데......",
        music: "begtitle",
        cover: {
            // 중간표지: the logo · the Korean title (vertical, big) with the English title (vertical, small) beside it · 1 still
            spine: { sub: "side", still: { bg: "street", props: ["🥣"], who: [{ r: MARIA, expr: "sad", pose: "both" }] } },
            // 앞표지: the logo + the cast · 1 big still · the Korean title big, the English title small (no plot · no promo line)
            front: { layout: "still", bg: "#1c1917" },
            // 뒷표지: the logo · the titles (명조 · the Korean one softly glowing) · 4 stills · the plot · 주연 · 제작년월일 · the promo line (명조 · glowing)
            back: { classic: { promo: "희대의 명작!!!!" }, stills: [
                { bg: "street", props: ["🥣"], who: [{ r: MARIA, expr: "sad", pose: "both" }] },
                { bg: "street", props: ["🍞"], who: [{ r: JACK, expr: "sad", hold: "book" }, { r: MARIA, expr: "cry" }] },
                { bg: "library", props: ["📚"], who: [{ r: CLERK, expr: "angry", pose: "point" }, { r: MARIA, expr: "cry", pose: "both" }] },
                { bg: "bookstore", props: ["📕"], who: [{ r: MARIA, expr: "happy", hold: "book" }] }] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: black and white, plain · a sad tune · Maria begging on the street slowly fades in behind the titles
            { k: "title", sec: 12, style: "beg", music: "begtitle", koAt: 5500, peek: MARIA },
            // 배우 정보: the lead and the supporting actor, slowly
            { k: "cast", sec: 8 },
            // Scene 1 · 도심 길거리 — nobody gives · Jack's bread, coins and his book
            { k: "scene", n: 1, place: "도심 길거리", music: "begstreet", sec: 32, bg: "street", who: [MARIA, JACK], props: ["🏙️"],
                cast: { [MARIA]: { expr: "sad", pose: "both" }, [JACK]: { expr: "blank", gone: true } },
                lines: [
                    ["", "차가운 도심의 길거리. 낡고 해진 옷을 입은 Maria가 빈 바구니를 앞에 두고 구걸을 하고 있다.", { pop: { e: "🥣", at: MARIA, stay: true, cls: "bowl" } }],
                    [MARIA, "제발… 동전 한 닢이라도… 배가 너무 고파요…", { expr: "sad", pose: "both" }],
                    ["", "하지만 지나가는 사람들은 그녀를 본체만체할 뿐, 누구 하나 동전이나 음식을 던져 주지 않는다.", { set: { [MARIA]: { expr: "dizzy" } } }],
                    [MARIA, "콜록… 콜록…", { expr: "dizzy", act: "shake" }],
                    ["", "그때, 말끔한 차림의 신사 Jack이 그녀 앞을 지나간다.", { set: { [JACK]: { gone: false, act: "run" } } }],
                    [JACK, "……많이 아파 보이는군요.", { expr: "sad", to: MARIA, set: { [JACK]: { act: "" } } }],
                    ["", "Jack이 Maria의 바구니에 빵과 약간의 돈을 놓아 준다.", { pop: [{ e: "🍞", at: MARIA }, { e: "💰", at: MARIA, cls: "box" }], set: { [JACK]: { pose: "point", expr: "happy" } } }],
                    [MARIA, "고, 고맙습니다…! 정말… 정말 고맙습니다…!", { expr: "cry", pose: "both", to: JACK }],
                    ["", "Maria는 허겁지겁 빵을 먹으며 몇 번이고 고개를 숙인다.", { pop: { e: "🍞", at: MARIA }, set: { [MARIA]: { expr: "tongue", act: "hop" }, [JACK]: { pose: "down", expr: "blank" } } }],
                    ["", "Jack은 잠시 고민하더니, 품 안에서 책 한 권을 꺼낸다.", { set: { [MARIA]: { act: "", expr: "blank" }, [JACK]: { hold: "book" } } }],
                    [JACK, "이 책을 받아요. 『The Begging』이라는 수필집이에요. 분명 힘이 되어 줄 거예요.", { expr: "happy", hold: "book", to: MARIA }],
                    ["", "책을 건넨 Jack은 조용히 길을 떠난다.", { set: { [JACK]: { gone: true, hold: "" }, [MARIA]: { hold: "book", pose: "down" } } }],
                    [MARIA, "The Begging…?", { expr: "shock", hold: "book" }],
                    ["", "책장을 한 장, 두 장 넘기던 Maria의 눈이 점점 반짝이기 시작한다.", { set: { [MARIA]: { expr: "excited", hold: "book" } } }]] },
            // Scene 2 · 도심 길거리 구석진 곳 — the worn-out book · its last page (no music)
            { k: "scene", n: 2, place: "도심 길거리 구석진 곳", music: "stop", sec: 18, bg: "alley", who: [MARIA], fx: "bookpage",
                cast: { [MARIA]: { expr: "blank", hold: "book" } },
                lines: [
                    ["", "며칠 뒤, 도심 길거리 구석진 곳. 종잇장이 너덜너덜해지도록 책을 읽고 또 읽는 Maria.", {}],
                    ["", "그녀는 책의 마지막 장에서 특히 눈을 떼지 못한다.", { add: "page-on", set: { [MARIA]: { expr: "shock" } } }],
                    ["", "\"I beg you to write something.\"", { sec: 4, sfx: "sting" }],
                    [MARIA, "……!", { expr: "shock", act: "shake", drop: "page-on" }],
                    [MARIA, "나도… 무언가를 써 볼 수 있을까?", { expr: "blank", hold: "book" }],
                    ["", "무언가 결심한 듯, Maria는 자리에서 일어나 도서관으로 향한다.", { set: { [MARIA]: { expr: "cool", act: "run" } } }]] },
            // Scene 3 · 도서관 — thrown out · begging to study · every day at the library
            { k: "scene", n: 3, place: "도서관", music: "beglib", sec: 26, bg: "library", who: [MARIA, CLERK], props: ["📚", "📖"],
                cast: { [MARIA]: { expr: "shy", hold: "book" }, [CLERK]: { expr: "blank" } },
                lines: [
                    ["", "초라한 행색의 Maria가 조심스럽게 도서관 안으로 들어온다.", { sfx: "door" }],
                    [CLERK, "이봐요! 여긴 당신 같은 사람이 올 곳이 아니에요. 당장 나가요!", { expr: "angry", pose: "point", to: MARIA }],
                    [MARIA, "제발요… 딱 한 번만, 여기서 공부하게 해 주세요. 부탁드릴게요.", { expr: "cry", pose: "both", act: "kneel", to: CLERK }],
                    [CLERK, "……", { expr: "annoyed" }],
                    [CLERK, "…좋아요. 대신 조용히 읽기만 해요.", { expr: "roll", pose: "shrug" }],
                    [MARIA, "고맙습니다! 정말 고맙습니다!", { expr: "excited", act: "hop" }],
                    ["", "그날부터 Maria는 도서관의 다양한 책들을 무료로 읽어 나가기 시작한다.", { set: { [MARIA]: { expr: "happy", hold: "book" }, [CLERK]: { expr: "blank" } } }],
                    ["", "다음 날도, 그다음 날도… Maria는 매일같이 도서관으로 출근한다.", { sfx: "page" }],
                    [CLERK, "또 왔군요. …오늘은 저 창가 자리가 비었어요.", { expr: "happy", pose: "point" }],
                    ["", "그렇게 조금씩, Maria는 구걸 생활에서 벗어나기 위한 기틀을 다져 나간다.", { set: { [MARIA]: { expr: "cool", hold: "paper" } } }]] },
            // Scene 4 · 서점 — the new book on the shelf: 『My Begging Story』
            { k: "scene", n: 4, place: "서점", music: "begstore", sec: 16, bg: "bookstore", who: [MARIA], fx: "newbook",
                cast: { [MARIA]: { expr: "happy" } },
                lines: [
                    ["", "시간이 흘러, 수많은 책들이 진열된 서점 안.", {}],
                    ["", "신간 코너에 당당히 이름을 올린 한 권의 책 — 『My Begging Story』.", { add: "book-on", sfx: "clap" }],
                    [MARIA, "내 책이… 정말로 여기에 있네.", { expr: "love", pose: "both" }],
                    ["", "자신의 책을 바라보며, Maria는 흐뭇하게 미소 짓는다.", { set: { [MARIA]: { expr: "happy", hold: "book" } } }],
                    [MARIA, "고마워요, Jack. 당신이 준 책 한 권이 제 인생을 바꿨어요.", { expr: "happy", hold: "book" }]] },
            // 엔딩: the street where Maria used to beg slowly fades out · The End
            { k: "end", sec: 6, music: "begend", fade: "street" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 사라 (Sarah · Dylan)
//   a horror film: Henrietta comes back to her childhood house — her burnt doll Sarah, found among the live wires in the basement, comes alive with a spark
//   new here: title style "spark" · figure look doll ("burnt" · "alive") · towel · act "zap" · sets cottage / garden / bathroom
//   · fx wires ("zap") · sink ("water-on" · "zap") · car ("may-in" · "plug-in" · "car-boom") · sirens ("lights-on") · cls flashback · scene label
//   · music sarah / sarahhome / sarahshower / sarahcellar / sarahzap / sarahkill · sfx zap / siren · covers: front.sarah · back.sarah · spine font "electric"
const sarah = () => {
    const P = n => findPid(n);
    const SARAH = "Sarah", HEN = "Henrietta", MAY = "Aunt May", JOHN = "Uncle John", MOM = "Henrietta's Mom", DAD = "Henrietta's Dad";
    const DOLL = { doll: "burnt" }, ALIVE = { doll: "alive" };
    const DEAD = { expr: "dizzy", act: "dead", hold: "" };
    return {
        id: "m_sarah", builtin: true,
        en: "Sarah", ko: "사라",
        brand: "hyhg", nation: "Emo World", date: "104-02-12", creator: "Dylan", stock: { maps: 67, shops: 104, spread: true },
        // 💀 Body Count (as listed by the creator)
        bodyCount: [
            { r: MAY, scene: "Scene 7 · 전원 주택의 정원", how: "자동차 안에서 화재로 인해 목숨을 잃음." },
            { r: JOHN, scene: "Scene 6 · 전원 주택의 침실", how: "Sarah가 던진 전깃줄에 감전사 당함." },
            { r: MOM, scene: "Scene 8 · 지하실 · 과거 (회상)", how: "Aunt May와 Uncle John이 보험금을 노리고 흘린 전기에 감전사 당함." },
            { r: DAD, scene: "Scene 8 · 지하실 · 과거 (회상)", how: "Aunt May와 Uncle John이 보험금을 노리고 흘린 전기에 감전사 당함." }
        ],
        genres: ["공포"], rating: "water", stars: 1, quality: 4, lgbtq: false,
        cast: [
            { ko: "꽃찌", pid: P("꽃찌"), role: SARAH, part: "lead", look: DOLL },
            { ko: "루루톰슨", pid: P("루루톰슨"), role: HEN, part: "lead", nude: true },
            { ko: "현규이모", pid: P("현규이모"), role: MAY, part: "support", nude: true },
            { ko: "TD이모부", pid: P("TD이모부"), role: JOHN, part: "support" },
            { ko: "오독순", pid: P("오독순"), role: MOM, part: "extra" },
            { ko: "호구이모부", pid: P("호구이모부"), role: DAD, part: "extra" }
        ],
        plot: "엄마와 아빠의 갑작스러운 죽음 이후, 오랜만에 자신이 어릴 적 살던 집을 찾은 Henrietta. 그 집은 부모님의 죽음 이후, Henrietta가 독립할 때까지 그녀를 돌봐준 Aunt May와 Uncle John이 인수를 했고, 둘이서 함께 살고 있다. 며칠 밤을 그곳에서 지내기로 한 Henrietta. 하지만 지하실에서 어릴 적에 가지고 놀던 인형 Sarah가 완전히 타 버린 채 발견이 되고, Sarah를 찾게 된 반가움에 Sarah를 물에 씻으려고 하자, 기쁨도 잠시, 거대한 스파크가 일어나면서 Sarah가 소생하게 된다. 연이어 이어지는 죽음의 복수와 충격적인 진실들!",
        tagline: "공포와 충격의 전율!!!!! 당신은 저주받은 인형 사라를 통해 온갖 공포에 시달릴 것이다!!!!!",
        music: "sarah",
        cover: {
            // 중간표지: the logo · the Korean title (vertical, big, crackling with electricity) · the English title (vertical, small) beside it · no still
            spine: { sub: "side", still: false, font: "electric", bg: "linear-gradient(180deg, #050608, #0b1220 50%, #050608)" },
            // 앞표지: the logo · 주연 · the titles across · the burnt doll Sarah in the middle with electric bolts spreading out (no plot) · 제작년월일 · the promo line in dripping blood (still — covers never move)
            front: { sarah: { promoLines: ["공포와 충격의 전율!!!!!", "당신은 저주받은 인형 사라를 통해", "온갖 공포에 시달릴 것이다!!!!!"] }, bg: "#07090f" },
            // 뒷표지: the logo · the titles across · 1 still · the shout line · the plot · 주연 · 조연 · 제작년월일 (no promo line)
            back: { sarah: { shout: "전 기 인 형 사 라!!!! 당 신 을 죽 이 려 고 왔 다!!!" }, stills: [
                { bg: "bathroom", who: [{ r: HEN, expr: "scared", pose: "both" }, { r: SARAH, expr: "evil", pose: "point", ...ALIVE }] }] }
        },
        script: [
            { k: "brand", sec: 3 },
            // 제목: a basement, live cords tangled over the wall, sparks · the burnt doll Sarah slowly closer and closer · an eerie music box over an electric hum
            { k: "title", sec: 11, style: "spark", music: "sarah", koAt: 5000, koSfx: "zap", peek: SARAH },
            // 배우 정보: 주연 → 조연, slowly, with their roles
            { k: "cast", sec: 8 },
            // Scene 1 · 허름한 전원 주택 — the holiday · Aunt May and Uncle John at the door
            { k: "scene", n: 1, place: "허름한 전원 주택", music: "sarahhome", sec: 13, bg: "cottage", who: [JOHN, HEN, MAY], props: ["🌲", "🧳"],
                cast: { [HEN]: { expr: "happy" }, [MAY]: { expr: "happy", gone: true }, [JOHN]: { expr: "happy", gone: true } },
                lines: [
                    ["", "휴가를 맞아, 어릴 적 추억이 고스란히 담긴 낡은 전원 주택을 찾은 Henrietta.", { set: { [HEN]: { act: "run" } } }],
                    [HEN, "와… 하나도 안 변했네. 이 집, 정말 오랜만이야.", { expr: "happy", set: { [HEN]: { act: "" } } }],
                    [MAY, "Henrietta! 우리 예쁜 조카, 어서 오렴~", { expr: "excited", pose: "wave", to: HEN, set: { [MAY]: { gone: false }, [JOHN]: { gone: false } } }],
                    [JOHN, "먼 길 오느라 고생 많았다. 짐은 이리 주렴.", { expr: "happy", pose: "wave" }],
                    [HEN, "Aunt May! Uncle John! 정말 보고 싶었어요.", { expr: "love", act: "hug", to: MAY }],
                    ["", "부모님의 의문사 이후, 그녀를 친딸처럼 돌봐 준 두 사람이 Henrietta를 친절하게 맞이한다.", { set: { [HEN]: { act: "" } } }],
                    [MAY, "며칠 푹 쉬다 가렴. 네 방도 그대로 있단다… 후후.", { expr: "smug" }]] },
            // Scene 2 · 전원 주택의 거실 — an ordinary office life · the insurance question · the looks they trade
            { k: "scene", n: 2, place: "전원 주택의 거실", sec: 16, bg: "livingroom", who: [MAY, HEN, JOHN], props: ["🛋️", "☕"],
                cast: { [HEN]: { expr: "happy" }, [MAY]: { expr: "happy" }, [JOHN]: { expr: "happy" } },
                lines: [
                    ["", "거실. 따뜻한 차를 마시며 이야기를 나누는 세 사람."],
                    [MAY, "그래, 회사 생활은 할 만하니?", { expr: "happy", to: HEN }],
                    [HEN, "그럭저럭요. 평범하게 출근하고, 평범하게 퇴근하고… 혼자 사는 것도 이젠 익숙해요.", { expr: "happy" }],
                    [JOHN, "그래그래… 그런데 혹시, 요즘 보험 같은 건 잘 들어 두었니?", { expr: "blank", to: HEN }],
                    [HEN, "네? 보험이요…? 갑자기 그건 왜요?", { expr: "shock" }],
                    [MAY, "어머, 이 양반이! 그냥 걱정돼서 그러는 거야, 호호호.", { expr: "sweat", pose: "shrug" }],
                    ["", "Aunt May와 Uncle John이 서로 의미심장한 눈빛을 주고받는다…", { sfx: "sting", set: { [MAY]: { expr: "evil" }, [JOHN]: { expr: "evil" } } }],
                    [HEN, "……", { expr: "blank" }]] },
            // Scene 3 · 전원 주택의 화장실 — undressing for a shower · someone watching · the curtain thrown open: Aunt May with a tray of food
            { k: "scene", n: 3, place: "전원 주택의 화장실", music: "sarahshower", sec: 16, bg: "bathroom", fx: "curtain", amb: ["water"], who: [HEN, MAY],
                cast: { [HEN]: { expr: "happy" }, [MAY]: { expr: "smug", gone: true } },
                lines: [
                    ["", "샤워를 하기 위해 화장실로 들어온 Henrietta."],
                    ["", "옷을 벗고, 샤워기를 트는 Henrietta…", { set: { [HEN]: { nude: true, expr: "happy" } } }],
                    ["", "그런데… 마치 누군가 지켜보는 듯한 음산한 느낌.", { add: "sh-man", set: { [HEN]: { expr: "blank" } } }],
                    [HEN, "…누, 누구 있어요?", { expr: "scared", act: "shake" }],
                    ["", "촤악—! Henrietta가 커튼을 확 젖힌다!", { add: "open", drop: "sh-man", flash: true, sfx: "sting", set: { [MAY]: { gone: false } }, pop: { e: "🍲", at: MAY, stay: true } }],
                    [MAY, "어머, 놀랐니? 배고플까 봐 간식 좀 가져왔단다~", { expr: "smug", pose: "both" }],
                    [HEN, "꺄악!! Aunt May!!", { expr: "shock", sfx: "scream", act: "shake" }],
                    ["", "놀란 Henrietta가 급하게 수건으로 자신의 알몸을 가린다.", { set: { [HEN]: { towel: true, expr: "shy" } } }],
                    [MAY, "후후… 우리 조카, 다 컸구나.", { expr: "evil" }]] },
            // Scene 4 · 지하실 — the old toys · Sarah, burnt black among the tangled wires
            { k: "scene", n: 4, place: "지하실", music: "sarahcellar", sec: 16, bg: "basement", fx: "wires", dark: true, amb: ["drone"], who: [HEN, SARAH],
                cast: { [HEN]: { expr: "blank", act: "sneak" }, [SARAH]: { ...DOLL, expr: "blank", hid: true } },
                lines: [
                    ["", "옷을 갈아입은 Henrietta가 어린 시절의 추억이 담긴 지하실로 천천히 내려간다.", { sfx: "door" }],
                    [HEN, "여기서 숨바꼭질도 하고, 인형 놀이도 했었는데…", { expr: "happy", set: { [HEN]: { act: "" } } }],
                    ["", "파직— 뒤엉킨 전선들 사이로 무언가가 보인다.", { sfx: "zap", set: { [SARAH]: { hid: false } } }],
                    [HEN, "어…? Sarah…? 내 인형 Sarah잖아!", { expr: "shock", to: SARAH }],
                    ["", "어릴 적 가장 아끼던 인형 Sarah. 그런데 온몸이 새까맣게 타 버린 채다."],
                    [HEN, "왜 이렇게 타 버린 거지…? 그리고 왜 하필 전선 사이에…?", { expr: "sweat" }],
                    [HEN, "불쌍한 Sarah… 내가 깨끗하게 씻겨 줄게.", { expr: "sad", pose: "both" }]] },
            // Scene 5 · 전원 주택의 화장실 — the sink · the tap turned on · a huge spark · Sarah wakes · Henrietta faints
            { k: "scene", n: 5, place: "전원 주택의 화장실", music: "sarahcellar", sec: 16, bg: "bathroom", fx: "sink", who: [HEN, SARAH],
                cast: { [HEN]: { expr: "happy" }, [SARAH]: { ...DOLL, expr: "blank" } },
                lines: [
                    ["", "Henrietta가 Sarah를 세면대에 눕힌다."],
                    [HEN, "자, 이제 깨끗해질 거야.", { expr: "happy" }],
                    ["", "수도꼭지를 트는 순간—", { add: "water-on", amb: ["water"] }],
                    ["", "파지지지직!!! 거대한 스파크가 일어난다!", { add: "zap", flash: true, sfx: "zap", music: "sarahzap", set: { [SARAH]: { ...ALIVE, act: "shake" }, [HEN]: { act: "shake", expr: "shock" } } }],
                    ["", "번쩍— Sarah의 두 눈이 떠진다.", { drop: "zap water-on", sfx: "sting", amb: [], set: { [SARAH]: { expr: "evil", act: "" } } }],
                    [HEN, "꺄아아아악!!!", { expr: "scared", sfx: "scream", act: "shake" }],
                    ["", "충격을 받은 Henrietta는 그 자리에서 기절하고 만다.", { set: { [HEN]: { act: "fall", expr: "dizzy" } } }],
                    [SARAH, "크크크크… 드디어… 깨어났구나.", { expr: "evil", sfx: "laugh" }],
                    ["", "악마의 인형 Sarah는 음흉한 미소를 지으며, 기절한 Henrietta를 두고 자리를 떠난다.", { set: { [SARAH]: { gone: true } } }]] },
            // Scene 6 · 전원 주택의 침실 — night · the two topless on the bed · Sarah with a live cord · Aunt May runs · Uncle John is electrocuted
            { k: "scene", n: 6, place: "전원 주택의 침실 · 밤", music: "sarahkill", sec: 17, bg: "bedroom", dark: true, who: [MAY, JOHN, SARAH], nude: [MAY, JOHN],
                cast: { [MAY]: { expr: "love", act: "kiss" }, [JOHN]: { expr: "love", act: "kiss" }, [SARAH]: { ...ALIVE, expr: "evil", hid: true } },
                lines: [
                    ["", "해가 지고 어두컴컴해진 저녁 무렵. 침실."],
                    ["", "상반신을 탈의한 Aunt May와 Uncle John이 한 침대에서 광란의 애무를 즐기고 있다.", { sfx: "kiss" }],
                    [JOHN, "드디어 그 애가 제 발로 왔군… 이번엔 실수 없이 해치우자고.", { expr: "evil", act: "kiss" }],
                    [MAY, "물론이지, 여보~ 보험금만 들어오면…", { expr: "love", act: "kiss" }],
                    ["", "끼이익— 침실 문이 열리고, 콘센트 전선을 든 Sarah가 나타난다.", { sfx: "door", set: { [SARAH]: { hid: false }, [MAY]: { act: "" }, [JOHN]: { act: "" } }, pop: { e: "🔌", at: SARAH, stay: true } }],
                    [SARAH, "크크크… 재밌는 얘기 하고 있네?", { expr: "evil", pose: "point" }],
                    [MAY, "꺄아아악!! 저, 저 인형이 왜 살아 움직여?!", { expr: "scared", sfx: "scream", act: "shake" }],
                    ["", "비명을 지르며 침실을 박차고 나가는 Aunt May!", { set: { [MAY]: { act: "run", expr: "scared" } } }],
                    [JOHN, "이, 이 빌어먹을 인형이…!", { expr: "angry", set: { [MAY]: { gone: true } } }],
                    ["", "휙— Sarah가 전깃줄을 던진다!", { sfx: "throw", set: { [SARAH]: { pose: "point" } } }],
                    ["", "파지지지직!!! Uncle John이 그 자리에서 감전되고 만다.", { flash: true, sfx: "zap", set: { [JOHN]: { act: "zap", expr: "shock" } } }],
                    ["", "……", { sfx: "sting", set: { [JOHN]: DEAD } }]] },
            // Scene 7 · 전원 주택의 정원 — Aunt May, topless, runs to the car · Sarah plugs a cord into it · the car blows up and burns
            { k: "scene", n: 7, place: "전원 주택의 정원 · 밤", sec: 16, bg: "garden", fx: "car", dark: true, who: [MAY, SARAH], nude: [MAY],
                cast: { [MAY]: { expr: "scared", act: "run" }, [SARAH]: { ...ALIVE, expr: "evil", hid: true } },
                lines: [
                    ["", "상반신을 탈의한 채, 옷도 하나 걸치지 못하고 정원으로 도망쳐 나온 Aunt May."],
                    [MAY, "헉… 헉… 차, 차에 타야 해!", { expr: "scared", act: "run" }],
                    ["", "정원 한 켠에 세워진 자동차에 급히 올라타는 Aunt May.", { add: "may-in", set: { [MAY]: { hid: true, act: "" } } }],
                    [MAY, "시동… 시동이 왜 안 걸려?!", { expr: "scared" }],
                    ["", "그때, 어둠 속에서 나타난 Sarah. 전기 코드를 자동차에 연결한다.", { add: "plug-in", sfx: "zap", set: { [SARAH]: { hid: false } } }],
                    [SARAH, "잘 가요, Aunt May. 크크크…", { expr: "evil", pose: "wave" }],
                    ["", "파지직— 콰과과광!!!", { add: "car-boom", flash: "red", sfx: ["zap", "boom"] }],
                    ["", "굉음과 함께 폭발한 자동차. 안에 갇힌 Aunt May는 불길 속에서 그대로 목숨을 잃는다…", { sfx: "scream" }]] },
            // Scene 8 · 전원 주택의 화장실 — Henrietta wakes · Sarah comes to her, smiling · "the soul of your dead mother is in this doll"
            { k: "scene", n: 8, place: "전원 주택의 화장실", music: "stop", sec: 14, bg: "bathroom", fx: "wake", who: [HEN, SARAH],
                cast: { [HEN]: { expr: "dizzy", act: "fall" }, [SARAH]: { ...ALIVE, expr: "happy", gone: true } },
                lines: [
                    ["", "기절했던 Henrietta가 천천히 눈을 뜬다."],
                    [HEN, "으음… 여긴… 화장실…?", { expr: "sleepy", set: { [HEN]: { act: "" } } }],
                    ["", "그녀 옆으로, 웃으면서 다가오는 Sarah.", { set: { [SARAH]: { gone: false, act: "sneak" } } }],
                    [HEN, "오, 오지 마!!", { expr: "scared", act: "shake", set: { [SARAH]: { act: "" } } }],
                    [SARAH, "무서워하지 마렴, Henrietta… 엄마란다.", { expr: "sad", to: HEN }],
                    [HEN, "…엄마…? 그게 무슨 소리야?!", { expr: "shock" }],
                    [SARAH, "이 인형의 몸에… 죽은 엄마의 영혼이 들어와 있단다.", { expr: "sad" }]] },
            // Scene 8 · (회상) 지하실 — years ago: May and John electrocute Henrietta's parents for the insurance · Mom's soul goes into Sarah
            { k: "scene", n: 8, place: "지하실 · 과거 (회상)", sec: 10, bg: "basement", fx: "wires", cls: "flashback", amb: ["drone"], who: [DAD, MOM, SARAH, MAY, JOHN],
                cast: { [MOM]: { expr: "scared" }, [DAD]: { expr: "scared" }, [SARAH]: { expr: "blank", doll: "intact" }, [MAY]: { expr: "evil", pose: "point" }, [JOHN]: { expr: "evil" } },
                lines: [
                    [SARAH, "그날… 네 아빠와 나는 Aunt May와 Uncle John에게 지하실로 끌려왔지.", { expr: "blank" }],
                    [MAY, "보험금만 손에 넣으면, 이 집도 전부 우리 거야!", { expr: "evil", pose: "point" }],
                    ["", "파지지지직!!! 두 사람은 그 자리에서 전기에 감전되어…", { add: "zap", flash: true, sfx: "zap", set: { [MOM]: { act: "zap", expr: "shock" }, [DAD]: { act: "zap", expr: "shock" } } }],
                    [SARAH, "그 순간… 옆에 있던 인형 Sarah의 몸으로, 엄마의 영혼이 들어왔단다.", { drop: "zap", sfx: "sting", set: { [MOM]: DEAD, [DAD]: DEAD, [SARAH]: { ...DOLL, expr: "sad" } } }]] },
            // Scene 8 · 전원 주택의 화장실 — the plan was for Henrietta too · the chill · she holds her mother to account and leaves
            { k: "scene", n: 8, place: "전원 주택의 화장실", sec: 14, bg: "bathroom", who: [HEN, SARAH],
                cast: { [HEN]: { expr: "shock" }, [SARAH]: { ...ALIVE, expr: "sad" } },
                lines: [
                    [SARAH, "이번에 너를 부른 것도 그 둘의 계략이었어. 네 사망 보험금을 노리고 말이야.", { expr: "angry" }],
                    [HEN, "말도 안 돼… 그래서 그동안 나를…!", { expr: "cry", act: "shake" }],
                    ["", "진실을 알게 된 Henrietta의 온몸에 소름이 돋는다.", { sfx: "sting", set: { [HEN]: { act: "shake", expr: "scared" } } }],
                    [HEN, "…엄마. 하지만 사람을 죽인 건… 엄마도 책임을 져야 해.", { expr: "sad", set: { [HEN]: { act: "" } } }],
                    [HEN, "안녕, 엄마. 이 집엔… 다시는 오지 않을 거야.", { expr: "cry" }],
                    ["", "Henrietta는 Sarah와 전원 주택을 뒤로한 채 떠난다.", { set: { [HEN]: { act: "run", gone: true } } }]] },
            // 엔딩: Sarah alone again · a nasty laugh · police sirens from everywhere
            { k: "scene", label: "엔딩", place: "허름한 전원 주택 · 밤", music: "stop", sec: 8, bg: "cottage", dark: true, fx: "sirens", amb: ["wind", "crickets"], who: [SARAH],
                cast: { [SARAH]: { ...ALIVE, expr: "blank" } },
                lines: [
                    ["", "다시 홀로 남겨진 Sarah."],
                    [SARAH, "크크크… 크크크크크…", { expr: "evil", sfx: "laugh" }],
                    ["", "그리고 여기저기서 들려오는 경찰 사이렌 소리…", { add: "lights-on", sfx: "siren" }],
                    ["", "", { sfx: "siren" }]] },
            { k: "end", sec: 4, music: "sarah" },
            { k: "credits", sec: 7, parts: ["lead", "support", "extra"] }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 타드의대소동 (What's Up, Ted? · Dylan)
//   a slapstick sex comedy: Ted, a thirty-year-old jobless prankster still living with his parents, drives his whole family and the neighbours mad
//   (every character is an adult) · music: tedtitle · tedtiptoe · tedprank · tedmirror · tedparty · tedchaos (screens/vhs.js STYLES)
//   title: { k: "balloons" } — a man like Ted pops balloon bunches → the Korean title, the English title, then lead → support one card at a time
const whatsUpTed = () => {
    const P = n => findPid(n);
    const TED = "Ted", MOM = "Ted's Mom", DAD = "Ted's Dad", SANDY = "Sandy", YANCY = "Neighbor Yancy", BABY = "Yancy's Baby", P1 = "Prostitute #1", P2 = "Prostitute #2";
    const UW = { outfit: "bikini", swim: 15 };   // Sandy's underwear (red lace)
    return {
        id: "m_whats_up_ted", builtin: true,
        en: "What's Up, Ted?", ko: "타드의대소동",
        brand: "kidz", nation: "Emo World", date: "13-11-04", creator: "Dylan", stock: { maps: 2, shops: 2 }, bodyCount: [],
        genres: ["코미디", "성인"], rating: "fire", stars: 7, quality: 1, lgbtq: false,
        cast: [
            { ko: "흰곰돌이", pid: P("흰곰돌이"), role: TED, part: "lead" },
            { ko: "현규이모", pid: P("현규이모"), role: MOM, part: "support", nude: true },
            { ko: "피카소", pid: P("피카소"), role: DAD, part: "support", nude: true },
            { ko: "옆줄토끼", pid: P("옆줄토끼"), role: SANDY, part: "support", sexy: true },
            { ko: "억척아줌마", pid: P("억척아줌마"), role: YANCY, part: "support" },
            { ko: "아기사슴단비", pid: P("아기사슴단비"), role: BABY, part: "extra" },
            { ko: "찌덩", pid: P("찌덩"), role: P1, part: "extra", nude: true },
            { ko: "꽃나비", pid: P("꽃나비"), role: P2, part: "extra", nude: true }
        ],
        plot: "주인공 Ted는 짓궂은 장난을 좋아하는 서른 살 백수 청년이다. 아직도 부모님 집에 얹혀사는 Ted의 장난으로 인해 Ted의 엄마, 아빠, 누나 Sandy를 비롯해서 이웃 주민들까지 모두 이골이 난 상태인데......",
        tagline: "",
        music: "tedtitle",
        cover: {
            // 중간표지: the logo · the Korean title big and vertical in bouncy 만화체 letters · no English title · no still (a playful kids' poster)
            spine: { font: "toon", still: false, sub: "none" },
            // 앞표지: the logo · the Korean title big across · 1 still (Ted with his lollipop, Yancy furious) — nothing else
            front: { bg: "#38bdf8", kidz: { still: { bg: "street", props: ["🌳"], who: [{ r: TED, expr: "tongue", pose: "both", hold: "lollipop" }, { r: YANCY, expr: "angry", pose: "point" }] } } },
            // 뒷표지: the logo · the English title small · 2 stills · the plot · 주연 · 제작년월일 (no promo)
            back: { kidz: true, stills: [
                // Ted's Mom (topless) about to jump out of bed · Ted's Dad, naked and shocked
                { bg: "bedroom", mosaic: true, who: [{ r: MOM, expr: "shock", pose: "both", nude: true }, { r: DAD, expr: "shock", pose: "shrug", nude: true }] },
                // Sandy in her underwear in front of the full-length mirror
                { bg: "bedroom", props: ["🪞"], who: [{ r: SANDY, expr: "wink", pose: "hips", ...UW }] }] }
        },
        script: [
            { k: "brand", sec: 3 },
            { k: "balloons", sec: 20, peek: TED, music: "tedtitle", parts: ["lead", "support"] },
            // Scene 1 · Ted의 방 — a little past 3 am · a sleepy, then wicked grin · strange moans from the parents' room
            { k: "scene", n: 1, place: "Ted의 방", music: "tedtiptoe", sec: 12, bg: "room", dark: true, who: [TED], props: ["🕒"],
                cast: { [TED]: { expr: "sleepy" } },
                lines: [
                    ["", "아직 아침이라고 하기엔 조금 이른 시간. 새벽 3시가 조금 넘었다."],
                    [TED, "흐아암… (씨익) 오늘은 과연 어떤 장난을 칠까?", { expr: "evil", pose: "point" }],
                    ["", "마침 부모님 방에서 이상한 신음 소리가 들려온다…", { set: { [TED]: { expr: "smug" } } }],
                    [TED, "(살금살금) 어디 한번 볼까~", { expr: "evil", act: "sneak" }]] },
            // Scene 2 · Ted 부모님의 방 — the parents in bed · the light snaps on · their underwear thrown in their faces
            { k: "scene", n: 2, place: "Ted 부모님의 방", music: "sexy", sec: 16, bg: "bedroom", dark: true, fx: "hearts", who: [MOM, DAD, TED], nude: [MOM, DAD],
                cast: { [MOM]: { expr: "love", act: "kiss" }, [DAD]: { expr: "love", act: "kiss" }, [TED]: { expr: "evil", gone: true } },
                lines: [
                    ["", "침대 위, 홀딱 벗은 Ted의 엄마와 아빠가 뜨거운 애무를 즐기고 있다…"],
                    [TED, "(불을 탁!) 굿모닝~!!", { light: "on", sfx: "switch", music: "tedprank", expr: "evil", pose: "both", hold: "undies", set: { [TED]: { gone: false } } }],
                    [TED, "엄마 팬티 받으세요~!", { sfx: "throw", pop: { e: "🩲", at: MOM, fly: true }, set: { [MOM]: { expr: "shock", act: "" } } }],
                    [TED, "아빠 것도요~!", { sfx: "throw", pop: { e: "🩲", at: DAD, fly: true }, set: { [DAD]: { expr: "shock", act: "shake" } } }],
                    [MOM, "꺄아아아악!!!", { sfx: "scream", expr: "scared", pose: "both", act: "run" }],
                    [DAD, "Ted!!! 너 이 녀석!!!", { expr: "angry", act: "stomp", to: TED }],
                    [TED, "깔깔깔~ 대성공!", { sfx: "laugh", expr: "tongue", act: "laugh", hold: "" }]] },
            // Scene 3 · 동네 길거리 — the lollipop lure · the neighbour's baby up the tree · a water balloon for Yancy
            { k: "scene", n: 3, place: "동네 길거리", music: "tedprank", sec: 26, bg: "street", who: [TED, YANCY, BABY], props: ["🌳"],
                cast: { [TED]: { expr: "blank", hold: "lollipop" }, [YANCY]: { expr: "happy", hold: "phone" }, [BABY]: { expr: "happy" } },
                lines: [
                    ["", "심심한 표정으로 나무에 기댄 채 롤리팝을 빨고 있는 Ted."],
                    ["", "마침 이웃집 여자 Yancy가 아기와 함께 지나간다. 통화에 정신이 팔린 채…"],
                    [YANCY, "어머, 정말? 그래서 그 남자가 뭐래? 호호호~", { expr: "excited", hold: "phone" }],
                    [TED, "(씨익) 좋은 생각이 났다~", { expr: "evil" }],
                    [TED, "아가야~ 이거 먹을래? 달콤한 롤리팝이야~", { expr: "happy", pose: "wave", to: BABY }],
                    [BABY, "까르르~!", { expr: "excited", act: "hop", hold: "lollipop", set: { [TED]: { hold: "water", expr: "evil" } } }],
                    ["", "롤리팝을 받아 든 아기가 아장아장… 나무를 타고 쭉쭉 올라간다!", { pop: { e: "🌳", at: BABY, stay: true }, set: { [BABY]: { act: "jump" } } }],
                    [TED, "그리고 이건 덤이에요~!", { sfx: "splash", pop: { e: "💦", at: YANCY }, expr: "tongue", pose: "both", set: { [YANCY]: { expr: "shock", act: "shake" } } }],
                    [YANCY, "꺄악!! 이게 뭐야?! …어? 우리 아기 어디 갔어?!", { expr: "shock", hold: "" }],
                    ["", "나뭇가지 위에서 롤리팝을 빨며 떨어질랑 말랑 위태롭게 매달린 아기!", { set: { [BABY]: { expr: "excited", act: "wiggle" } } }],
                    [YANCY, "꺄아아아악!!! 내 아기!!!", { sfx: "scream", expr: "scared", pose: "both", act: "shake" }],
                    [TED, "깔깔깔깔~!", { sfx: "laugh", expr: "tongue", act: "laugh", hold: "" }],
                    [YANCY, "Ted!!! 너 가만 안 둬!!!", { expr: "angry", pose: "point", act: "stomp", to: TED }]] },
            // Scene 4 · Sandy의 방 — the mirror · the wardrobe door · Ted leaps out
            { k: "scene", n: 4, place: "Sandy의 방", music: "tedmirror", sec: 14, bg: "bedroom", who: [SANDY, TED], props: ["🪞", "🚪"],
                cast: { [SANDY]: { ...UW, expr: "smug", pose: "hips" }, [TED]: { expr: "evil", gone: true } },
                lines: [
                    ["", "또 하루가 밝았다. 전신 거울 앞, 속옷만 입은 채 몸매를 체크하는 Sandy."],
                    [SANDY, "음~ 오늘도 완벽해. 새로 산 옷 한번 입어 볼까~?", { expr: "wink", pose: "hips" }],
                    ["", "Sandy가 옷장 문을 여는 순간—", { sfx: "door", music: "stop" }],
                    [TED, "왁!!!!", { music: "tedprank", sfx: "sting", expr: "evil", pose: "both", act: "jump", set: { [TED]: { gone: false }, [SANDY]: { expr: "shock", act: "shake" } } }],
                    [SANDY, "꺄아아악!!! 엄마!!! 엄마아아!!!", { sfx: "scream", expr: "scared", pose: "both", act: "shake" }],
                    [TED, "깔깔깔~ 놀랐지?", { sfx: "laugh", expr: "tongue", act: "laugh" }]] },
            // Scene 5 · Ted의 집, 거실 — the chase · Mom at the end of her rope · Dad home early · 외출 금지!
            { k: "scene", n: 5, place: "Ted의 집, 거실", music: "tedprank", sec: 24, bg: "livingroom", who: [SANDY, TED, MOM, DAD],
                cast: { [SANDY]: { ...UW, expr: "angry", act: "run" }, [TED]: { expr: "tongue", act: "run" }, [MOM]: { expr: "annoyed" }, [DAD]: { expr: "happy", hold: "bag", gone: true } },
                lines: [
                    ["", "화가 난 Sandy가 속옷 차림 그대로 거실로 뛰쳐나온다!"],
                    [SANDY, "Ted!!! 거기 안 서?!", { expr: "angry", pose: "point", act: "run", to: TED }],
                    [TED, "메롱~ 잡아 봐라~!", { expr: "tongue", pose: "both", act: "run" }],
                    [MOM, "Ted!!! 제발 그만 좀 해!!! 엄마가 못 살겠다 정말!!!", { expr: "angry", pose: "point", act: "stomp", to: TED }],
                    ["", "철컥— 그때, 일찍 퇴근한 Ted의 아빠가 집에 들어온다.", { sfx: "door", set: { [DAD]: { gone: false }, [SANDY]: { act: "" }, [TED]: { act: "" } } }],
                    [DAD, "여보~ 나 왔…", { expr: "happy", pose: "wave" }],
                    [SANDY, "꺄아아아악!!!", { sfx: "scream", expr: "shock", pose: "both", act: "shake", set: { [DAD]: { expr: "shock", act: "shake" } } }],
                    [DAD, "으아아악!!!", { expr: "shock", pose: "both", hold: "" }],
                    [TED, "깔깔깔깔~!!", { sfx: "laugh", expr: "tongue", act: "laugh" }],
                    ["", "망연자실한 Ted의 엄마…", { set: { [MOM]: { expr: "blank", act: "" }, [SANDY]: { act: "" }, [DAD]: { act: "" } } }],
                    [MOM, "오늘 치킨 먹으러 가는데, 너는 집에서 있어!!!! 외출 금지야!!!!", { expr: "angry", pose: "point", act: "stomp", to: TED, set: { [TED]: { expr: "sweat", act: "" } } }],
                    [TED, "에이~ 치사하게…", { expr: "sweat", pose: "shrug" }]] },
            // Scene 6 · Ted의 방 — night · two women on the street · Dad's wallet
            { k: "scene", n: 6, place: "Ted의 방", music: "tedtiptoe", sec: 14, bg: "room", dark: true, who: [TED, P1, P2], props: ["🪟"],
                cast: { [TED]: { expr: "sad", act: "sleep" }, [P1]: { expr: "smug", outfit: "dress", gone: true }, [P2]: { expr: "wink", outfit: "dress", gone: true } },
                lines: [
                    ["", "날이 어두워졌다. 텅 빈 집, 심심한 표정으로 누워 있는 Ted."],
                    [TED, "아~ 심심해… 나도 치킨 먹고 싶다…", { expr: "sad" }],
                    ["", "창밖을 내다보니, 길거리에서 두 여자가 호객 행위를 하고 있다.", { set: { [TED]: { act: "", expr: "excited" }, [P1]: { gone: false, pose: "wave" }, [P2]: { gone: false, pose: "hips" } } }],
                    [TED, "거기 누나들~! 이리 올라와요~!", { expr: "excited", pose: "wave", act: "hop" }],
                    [P1, "얘, 우리한테 줄 용돈은 충분히 있니?", { expr: "smug", pose: "hips", to: TED }],
                    [TED, "짜잔~! (아빠 지갑)", { expr: "evil", pose: "both", hold: "wallet" }],
                    [P2, "어머~ 제법 흥미진진하겠는데? 언니, 올라가자~!", { expr: "wink", pose: "point", to: P1 }]] },
            // Scene 6 · the wild party in Ted's room
            { k: "scene", n: 6, place: "Ted의 방", music: "tedparty", sec: 10, bg: "room", fx: "disco", who: [P1, TED, P2], nude: [P1, P2], props: ["🍾", "🎉", "💸"],
                cast: { [P1]: { expr: "excited", act: "dance", hold: "bottle" }, [TED]: { expr: "love", act: "dance", hold: "money" }, [P2]: { expr: "wink", act: "dance" } },
                lines: [
                    ["", "그렇게 Ted는 두 여자와 함께 자신의 방에서 광란의 파티를 벌인다~!"],
                    [P1, "꺄~ 오늘 밤은 끝까지 달리는 거야~!", { expr: "excited", act: "dance" }],
                    [TED, "이게 바로 인생이지~!", { expr: "love", act: "dance" }]] },
            // Scene 7 · Ted의 집, 거실 — the family comes home to the wreck · the fight · "Ted!!!!!!"
            { k: "scene", n: 7, place: "Ted의 집, 거실", music: "tedparty", sec: 28, bg: "livingroom", who: [P1, P2, DAD, MOM, SANDY, TED], nude: [P1, P2], props: ["🍾", "💸", "👛", "👗"],
                cast: { [P1]: { expr: "dizzy", act: "sway", hold: "money" }, [P2]: { expr: "dizzy", act: "dance", hold: "bottle" }, [DAD]: { expr: "happy", gone: true }, [MOM]: { expr: "happy", gone: true }, [SANDY]: { expr: "happy", gone: true }, [TED]: { expr: "evil", act: "dance" } },
                lines: [
                    ["", "가족 외식을 마치고 돌아온 Ted의 부모님과 Sandy.", { sfx: "door", set: { [DAD]: { gone: false }, [MOM]: { gone: false }, [SANDY]: { gone: false } } }],
                    ["", "거실에는 가슴을 훤히 드러낸 채 술에 취해 돈을 뿌려 대는 두 여자가!", { pop: { e: "💸", at: P1 }, set: { [DAD]: { expr: "shock" }, [MOM]: { expr: "shock" }, [SANDY]: { expr: "shock" } } }],
                    [MOM, "이… 이게 다 뭐야?!", { expr: "shock", pose: "both", act: "shake" }],
                    ["", "유독 가슴이 큰 한 여자… Ted의 아빠 눈이 휘둥그레진다.", { set: { [DAD]: { expr: "love" }, [P1]: { expr: "wink", act: "wiggle" } } }],
                    [P1, "아저씨~ 멋있다~ 우리 같이 놀아요~", { expr: "love", act: "wiggle", to: DAD, set: { [DAD]: { expr: "love", act: "shake" } } }],
                    [MOM, "이 여자가 감히 누구한테!!!", { music: "tedchaos", expr: "angry", pose: "point", act: "slap", to: P1, set: { [P1]: { expr: "angry", act: "hit" } } }],
                    [P1, "어머, 아줌마가 뭔데!", { expr: "angry", act: "push", to: MOM, set: { [MOM]: { expr: "angry", act: "hit" }, [DAD]: { expr: "sweat", act: "shake" } } }],
                    ["", "순식간에 거실은 싸움판! 내팽개쳐진 아빠 지갑, 널브러진 Sandy의 옷가지와 술병들…", { set: { [MOM]: { act: "slap" }, [P1]: { act: "stomp" }, [P2]: { act: "laugh" }, [SANDY]: { expr: "angry" } } }],
                    [SANDY, "Ted!!!!!!!!!!!!!!!!!!!!!!!!!!!!!", { sfx: "scream", expr: "angry", pose: "both", act: "stomp", set: { [MOM]: { act: "" }, [P1]: { act: "" }, [DAD]: { act: "" } } }],
                    [TED, "깔깔깔깔깔~!!!", { sfx: "laugh", expr: "tongue", pose: "both", act: "laugh" }]] },
            { k: "end", sec: 8, text: "The End", credits: true, music: "tedtitle" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 네크로 칩 (Necro Chip · Dylan)
//   a spy-action thriller: a microchip that can fire the nukes · the hitman Joe and the secretary Jenny, both betrayed, settle the score
//   title: { style: "barrel" } — a gun-barrel opening (dots → the barrel follows the hitman → a shot → red runs down) · the chip spins in, then the titles
//   music: necro · necrolab · necrorange · necrooffice · necrofight · necroresort · necroend (screens/vhs.js STYLES)
//   cover: spine font "spy" · front { necro } (back to back, guns drawn, the chip blown up between them) · back { titled } (neon promo)
const necroChip = () => {
    const P = n => findPid(n);
    const JOE = "Joe", JENNY = "Jenny", HENRY = "Henry", JAY = "Boss Jay", LEO = "Leopard", LADY = "Jay's Lady", SCI = "Scientist", GUARD = "Security Guard";
    const DEAD = { expr: "dizzy", act: "dead", hold: "", pose: "down" };
    const UW = { outfit: "bikini" };   // Jay's Lady in her underwear
    return {
        id: "m_necro_chip", builtin: true,
        en: "Necro Chip", ko: "네크로 칩",
        brand: "hyhg", nation: "Emo World", date: "1205-12-14", creator: "Dylan", stock: { maps: 48, shops: 59, spread: true },
        // 💀 Body Count (in the order they die) · shot: the little screenshot shown beside each one
        bodyCount: [
            { r: GUARD, scene: "Scene 4 · 국토부 비밀 창고", how: "Joe의 총에 맞아 죽은 채로 발견됨.", off: true, shot: { bg: "vault" } },
            { r: LEO, scene: "Scene 5 · Joe의 집", how: "Joe의 총에 맞아 즉사함.", shot: { bg: "shabby" } },
            { r: JAY, scene: "Scene 6 · Boss Jay의 리조트", how: "Joe의 총에 맞아 즉사함.", shot: { bg: "resort" } },
            { r: HENRY, scene: "Scene 7 · 정부청사", how: "Jenny의 총에 맞아 즉사함.", shot: { bg: "govoffice" } }
        ],
        genres: ["액션"], rating: "yellow", stars: 2, quality: 4, lgbtq: false,
        cast: [
            { ko: "나쁜스마일", pid: P("나쁜스마일"), role: JOE, part: "lead" },
            { ko: "공토끼", pid: P("공토끼"), role: JENNY, part: "lead" },
            { ko: "이모부", pid: P("이모부"), role: HENRY, part: "lead" },
            { ko: "천사파10호", pid: P("천사파10호"), role: JAY, part: "support" },
            { ko: "말차곰", pid: P("말차곰"), role: LEO, part: "support" },
            { ko: "제니잉", pid: P("제니잉"), role: LADY, part: "extra", sexy: true },
            { ko: "백발노인이모부", pid: P("백발노인이모부"), role: SCI, part: "extra", look: { coat: true } },
            { ko: "흑 (형)", pid: P("흑 (형)"), role: GUARD, part: "extra" }
        ],
        plot: "전세계를 재앙으로 몰아넣을 수 있는 핵폭발 실행 코드가 담긴 마이크로칩, 일명 네크로 칩! 네크로 칩을 손에 넣으려는 자들과 이를 지키려는 자들 간의 흥미진진한 한판 승부!",
        tagline: "상상초월 액션! 충격이 도가니!",
        music: "necro",
        cover: {
            // 중간표지: the logo · the Korean title big and vertical (steel-and-gold action letters) · the English title small, sideways · 1 still
            spine: { font: "spy", sub: "side", still: { bg: "range", who: [{ r: JOE, expr: "cool", pose: "point", hold: "gun" }] } },
            // 앞표지: the logo + 주연 · both titles big across · Joe & Jenny back to back, guns drawn · the Necro Chip blown up between them · the promo line (no still · no plot)
            front: { bg: "#07080d", necro: { promo: "상상초월 액션! 충격이 도가니!",
                left: { r: JOE, expr: "cool", pose: "point", hold: "gun" }, right: { r: JENNY, expr: "angry", pose: "point", hold: "gun" } } },
            // 뒷표지: the logo · both titles big across · 3 stills · the plot · 제작년월일 · the promo line in neon (no cast)
            back: { titled: { en: "big", promo: "아무도 감히 상상하지 못했다!", promoStyle: "neon" }, stills: [
                { bg: "vault", who: [{ r: JOE, expr: "angry", pose: "point", hold: "gun" }, { r: JENNY, expr: "scared", pose: "both", hold: "chip" }] },
                { bg: "resort", props: ["🌴"], who: [{ r: JAY, expr: "sweat", pose: "both" }, { r: JOE, expr: "angry", pose: "point", hold: "gun" }] },
                { bg: "govoffice", who: [{ r: JENNY, expr: "cool", pose: "point", hold: "gun" }, { r: HENRY, expr: "shock", pose: "both" }] }] }
        },
        script: [
            { k: "brand", sec: 3 },
            { k: "title", style: "barrel", font: "spy", peek: JOE, sec: 13, koAt: 8200, music: "necro" },
            { k: "cast", sec: 15, parts: ["lead", "support"] },
            // Scene 1 · Lab — the scientist finishes the chip · Henry takes charge of it, with his own plans
            { k: "scene", n: 1, place: "Lab · 극비 연구소", music: "necrolab", sec: 52, bg: "lab", who: [SCI, HENRY],
                cast: { [SCI]: { expr: "blank", hold: "chip" }, [HENRY]: { expr: "happy" } },
                lines: [
                    ["", "극비 연구소. 백발의 과학자가 마침내 하나의 마이크로칩을 완성한다.", { set: { [SCI]: { expr: "excited" } } }],
                    [SCI, "드디어 완성했어… 핵폭발 기구를 마음대로 조종하는 마스터 칩, 네크로 칩이야!", { expr: "excited", pose: "both", hold: "chip", pop: { e: "✨", at: SCI } }],
                    [SCI, "이 칩 하나면 핵무기의 버튼을 누를 수 있지. 그래서 오직 고위층 정부 관료만 지닐 수 있다네.", { expr: "blank", pose: "point", hold: "chip" }],
                    [HENRY, "물론입니다, 박사님. 제가 책임지고 안전하게 보관하겠습니다.", { expr: "happy", pose: "wave" }],
                    ["", "하지만 고위층 정부 관료 Henry의 속마음은 달랐다…", { sfx: "sting", set: { [HENRY]: { expr: "evil" } } }],
                    [HENRY, "(속으로) 크크… 이 칩만 손에 넣으면, 세상의 권력은 모두 내 것이다.", { expr: "evil", pose: "hips" }]] },
            // Scene 2 · Shooting Range — Joe at target practice · Boss Jay's order: kill Henry, bring back the chip
            { k: "scene", n: 2, place: "Shooting Range · 사격장", music: "necrorange", sec: 32, bg: "range", who: [JOE, JAY], props: ["🎯"],
                cast: { [JOE]: { expr: "cool", pose: "point", hold: "gun" }, [JAY]: { expr: "smug", gone: true } },
                lines: [
                    ["", "같은 시각, 사격장. 킬러 Joe가 묵묵히 사격 연습을 하고 있다."],
                    ["", "탕! 탕! 탕!", { sfx: ["shot", "burst"], flash: true, pop: { e: "🎯", at: JOE } }],
                    [JAY, "역시 실력은 녹슬지 않았군, Joe.", { expr: "smug", pose: "hips", set: { [JAY]: { gone: false } } }],
                    [JOE, "무슨 일입니까, 보스.", { expr: "cool", hold: "gun", pose: "down" }],
                    [JAY, "특명이다. 정부 관료 Henry를 죽이고, 그가 가진 네크로 칩을 빼앗아 와.", { expr: "evil", pose: "point", to: JOE }],
                    [JOE, "…알겠습니다.", { expr: "cool", pose: "point", hold: "gun", sfx: "shot", flash: true }]] },
            // Scene 3 · Government Office — Henry sends his secretary Jenny to the secret storeroom (his trap)
            { k: "scene", n: 3, place: "Government Office · 정부청사", music: "necrooffice", sec: 58, bg: "govoffice", who: [HENRY, JENNY],
                cast: { [HENRY]: { expr: "happy" }, [JENNY]: { expr: "happy" } },
                lines: [
                    ["", "정부청사, Henry의 집무실."],
                    [HENRY, "Jenny, 국토부 비밀 창고에 좀 다녀와 주겠나?", { expr: "happy", pose: "wave" }],
                    [JENNY, "비밀 창고요? 무슨 일로요?", { expr: "shock" }],
                    [HENRY, "낡은 사무용품들을 폐기해야 하거든. 출입 절차는 내가 미리 처리해 두지.", { expr: "smug", pose: "hips" }],
                    [JENNY, "네, 알겠습니다. 다녀올게요!", { expr: "happy", pose: "wave" }],
                    ["", "평소처럼 Henry의 일을 처리하기 위해 길을 나서는 Jenny.", { set: { [JENNY]: { act: "run", gone: true } } }],
                    ["", "하지만 이것은 Henry의 계략이었다.", { sfx: "sting", set: { [HENRY]: { expr: "evil" } } }],
                    ["", "불미스러운 일이 생겨도 자신은 빠질 수 있도록, 비서 Jenny에게 칩을 가져오게 한 것이다.", { set: { [HENRY]: { expr: "evil", pose: "hips" } } }],
                    [HENRY, "크크… 잘 부탁해, Jenny.", { expr: "evil" }]] },
            // Scene 4 · 국토부 비밀 창고 — the guard who opens the door is Joe · the chip · Leopard's shots · out through the secret passage
            { k: "scene", n: 4, place: "국토부 비밀 창고", music: "sneaky", sec: 91, bg: "vault", dark: true, who: [GUARD, JENNY, JOE, LEO], props: ["📦"],
                cast: { [GUARD]: { ...DEAD, gone: true }, [JENNY]: { expr: "happy" }, [JOE]: { expr: "blank", tag: "경비원", gone: true }, [LEO]: { expr: "evil", hold: "gun", gone: true } },
                lines: [
                    ["", "국토부 비밀 창고. 까다로운 보안을 Henry의 도움으로 통과한 Jenny."],
                    [JENNY, "실례합니다~ 폐기품 정리하러 왔어요.", { expr: "happy", pose: "wave" }],
                    ["", "끼익— 창고 문을 열어 준 경비원은…", { sfx: "door", set: { [JOE]: { gone: false } } }],
                    ["", "다름 아닌 킬러 Joe! 진짜 경비원을 처리하고, 몰래 경비원으로 위장한 것이다.", { sfx: "sting", set: { [JOE]: { expr: "cool", tag: "Joe" } } }],
                    ["", "창고 구석에는 진짜 경비원이 죽은 채 쓰러져 있었다…", { set: { [GUARD]: { gone: false } } }],
                    [JOE, "(무덤덤하게) 들어가시죠.", { expr: "blank", pose: "point" }],
                    ["", "아무것도 모른 채, Henry가 말한 폐기품 상자를 뒤지는 Jenny.", { set: { [JENNY]: { expr: "blank" } } }],
                    [JENNY, "어? 이건 뭐지… 작은 칩이네?", { expr: "shock", hold: "chip", set: { [JENNY]: { hold: "chip" } } }],
                    ["", "탕!!! 탕!!!", { sfx: ["shot", "burst"], flash: "red", music: "necrofight", set: { [JENNY]: { expr: "scared", act: "shake" }, [JOE]: { expr: "angry", act: "shake", hold: "gun" } } }],
                    [JENNY, "꺄아아악!!!", { sfx: "scream", expr: "scared", pose: "both", act: "shake" }],
                    [JOE, "엎드려! …누구냐?!", { expr: "angry", pose: "point", hold: "gun", set: { [JENNY]: { act: "" }, [JOE]: { act: "" } } }],
                    ["", "총성의 주인공은 Leopard! Joe와 Jenny를 죽이고 칩을 가로채려는 또 다른 킬러였다!", { set: { [LEO]: { gone: false, pose: "point" } } }],
                    [LEO, "크크크… 그 칩, 이리 내놔!", { expr: "evil", pose: "point", hold: "gun", to: JENNY }],
                    [JOE, "이쪽이야! 비밀 통로로!", { expr: "angry", act: "run", to: JENNY }],
                    ["", "Joe와 Jenny는 비밀 통로를 이용해 재빨리 국토부 건물을 빠져나온다.", { sfx: "door", set: { [JOE]: { act: "run", gone: true }, [JENNY]: { act: "run", gone: true }, [LEO]: { expr: "angry", act: "stomp" } } }]] },
            // Scene 5 · Joe의 집 — the truth about the chip and Henry · Leopard again · the shin · "Boss Jay sent me!" · Joe finishes him
            { k: "scene", n: 5, place: "Joe의 집", music: "noir", sec: 86, bg: "shabby", dark: true, who: [JENNY, JOE, LEO], props: ["🪟"],
                cast: { [JENNY]: { expr: "scared", hold: "chip" }, [JOE]: { expr: "cool", hold: "gun" }, [LEO]: { expr: "evil", hold: "gun", gone: true } },
                lines: [
                    ["", "허름한 Joe의 집. 네크로 칩을 손에 쥔 채 이곳으로 피신한 Jenny."],
                    [JENNY, "도대체 이게 다 무슨 일이에요? 이건 그냥 폐기품이잖아요!", { expr: "scared", hold: "chip" }],
                    [JOE, "그건 폐기품이 아니야. 핵무기를 조종할 수 있는 네크로 칩이다.", { expr: "cool", pose: "point" }],
                    [JOE, "Henry는 당신을 이용한 거야. 일이 틀어지면 당신이 모든 걸 뒤집어쓰도록.", { expr: "blank" }],
                    [JENNY, "말도 안 돼… Henry가 나를…?", { expr: "cry" }],
                    ["", "탕!! 쨍그랑!!", { sfx: ["shot", "burst"], flash: "red", music: "necrofight", set: { [LEO]: { gone: false, pose: "point" }, [JENNY]: { expr: "scared", act: "shake" } } }],
                    [LEO, "도망쳐 봤자 소용없어!", { expr: "evil", hold: "gun", pose: "point" }],
                    ["", "탕!— 사격의 달인 Joe가 Leopard의 정강이를 정확히 쏜다!", { sfx: "shot", flash: true, pop: { e: "🩸", at: LEO }, set: { [JOE]: { pose: "point", expr: "cool" }, [LEO]: { expr: "cry", act: "shake", hold: "", pose: "down" }, [JENNY]: { act: "" } } }],
                    [LEO, "으아아악!!! 내 다리!!!", { expr: "cry", act: "shake", sfx: "scream" }],
                    [JOE, "말해! 누가 보냈어?!", { expr: "angry", pose: "point", hold: "gun", to: LEO }],
                    [LEO, "Boss Jay가 시켰어!!!! 그를 믿지 마!!!!", { expr: "scared", act: "shake" }],
                    [LEO, "그리고 제발, 나를 살려줘!!!!!", { expr: "cry", pose: "both", act: "shake" }],
                    ["", "자신 역시 Jenny처럼 배신당했다는 것을 눈치챈 Joe.", { music: "stop", set: { [JOE]: { expr: "blank" } } }],
                    ["", "탕!!", { sfx: "shot", flash: "red", set: { [LEO]: DEAD, [JOE]: { expr: "cool", pose: "point" } } }],
                    [JENNY, "꺄아아아악!!!", { sfx: "scream", expr: "scared", pose: "both", act: "shake" }]] },
            // Scene 6 · Boss Jay's Resort — Jay with his lady · the shots · "why?" · Joe kills him · the lady is let go
            { k: "scene", n: 6, place: "Boss Jay's Resort · 리조트", music: "necroresort", sec: 84, bg: "resort", who: [LADY, JAY, JENNY, JOE], props: ["🍹"],
                cast: { [LADY]: { ...UW, expr: "love", act: "wiggle" }, [JAY]: { expr: "love" }, [JENNY]: { expr: "angry", gone: true }, [JOE]: { expr: "angry", hold: "gun", gone: true } },
                lines: [
                    ["", "주사위는 이미 던져졌다! 자신을 죽이려 한 Boss Jay를 찾아 그의 리조트에 온 Joe와 Jenny."],
                    ["", "마침 Boss Jay는 속옷 차림의 여인과 즐거운 시간을 보내고 있다."],
                    [LADY, "자기야~ 오늘 밤은 나랑만 있는 거지?", { expr: "love", act: "wiggle", to: JAY }],
                    [JAY, "흐흐흐… 물론이지~", { expr: "love" }],
                    ["", "탕! 탕! 탕!", { sfx: ["shot", "burst"], flash: true, music: "necrofight", set: { [JOE]: { gone: false, pose: "point" }, [JENNY]: { gone: false }, [JAY]: { expr: "shock", act: "shake" }, [LADY]: { expr: "scared", act: "shake" } } }],
                    [LADY, "꺄아아악!!!", { sfx: "scream", expr: "scared", pose: "both", act: "run" }],
                    [JAY, "히, 히익…!", { expr: "scared", act: "run", set: { [LADY]: { act: "shake" } } }],
                    ["", "Jenny가 도망치려는 Boss Jay의 앞을 막아선다.", { set: { [JENNY]: { expr: "angry", pose: "both", act: "stomp" }, [JAY]: { act: "shake" } } }],
                    [JOE, "왜 나를 배신했지?", { expr: "angry", pose: "point", hold: "gun", to: JAY, set: { [JENNY]: { act: "" } } }],
                    [JAY, "어… 어쩔 수 없었어! 정말이야, 어쩔 수 없었다고!", { expr: "sweat", pose: "both", act: "shake" }],
                    [JAY, "나도 어쩔 수 없었단 말이야!!", { expr: "cry", act: "shake" }],
                    ["", "탕!!", { sfx: "shot", flash: "red", music: "stop", set: { [JAY]: DEAD } }],
                    [JENNY, "꺄아악!!!", { sfx: "scream", expr: "scared", pose: "both", set: { [LADY]: { expr: "scared", act: "shake" } } }],
                    [LADY, "꺄아아악!!!", { sfx: "scream", expr: "scared", act: "shake" }],
                    [LADY, "흐흑… 전 아무 잘못 없어요… 제발 살려 주세요…", { expr: "cry", pose: "both", sfx: "sob" }],
                    [JOE, "…가.", { expr: "blank", hold: "gun", pose: "down" }],
                    ["", "Joe는 속옷 차림으로 흐느끼는 Jay's Lady를 놓아주기로 한다.", { set: { [LADY]: { act: "run", gone: true } } }]] },
            // Scene 7 · Government Office — Jenny takes the gun · Henry waiting for his chip · a bullet in his forehead · out with the chip
            { k: "scene", n: 7, place: "Government Office · 정부청사", music: "noir", sec: 77, bg: "govoffice", who: [JOE, JENNY, HENRY],
                cast: { [JOE]: { expr: "cool", hold: "gun" }, [JENNY]: { expr: "angry", hold: "chip" }, [HENRY]: { expr: "happy", gone: true } },
                lines: [
                    ["", "이제 남은 건 단 한 사람. 자신들을 배신한 Henry를 응징할 시간이다."],
                    [JENNY, "이번엔 제가 할게요. 제 손으로 끝내고 싶어요.", { expr: "angry" }],
                    ["", "Joe가 말없이 Jenny에게 총을 건넨다.", { set: { [JENNY]: { hold: "gun" }, [JOE]: { hold: "" } } }],
                    ["", "정부청사, Henry의 집무실. 네크로 칩을 기다리고 있던 Henry.", { set: { [HENRY]: { gone: false } } }],
                    [HENRY, "오, Jenny! 기다리고 있었어. 어서 그걸 이리 줘.", { expr: "excited", pose: "wave", to: JENNY }],
                    ["", "Jenny가 천천히… Henry를 향해 총구를 겨눈다.", { music: "tense", set: { [JENNY]: { hold: "gun", pose: "point", expr: "angry" } } }],
                    [HENRY, "Je… Jenny? 이게 무슨 짓이야?!", { expr: "shock", pose: "both", act: "shake" }],
                    ["", "탕!!—", { sfx: "shot", flash: "red", music: "stop", set: { [HENRY]: DEAD } }],
                    ["", "일말의 망설임도 없이 Henry의 이마에 총알을 꽂아 넣는 Jenny.", { set: { [JENNY]: { expr: "cool", pose: "point" } } }],
                    [JOE, "…대단한 솜씨군.", { expr: "shock" }],
                    [JENNY, "이제 끝났어요. 가요, Joe.", { expr: "cool", hold: "chip", pose: "down" }],
                    ["", "네크로 칩을 손에 쥔 채, 함께 정부청사를 빠져나가는 Joe와 Jenny.", { music: "necro", set: { [JOE]: { act: "run" }, [JENNY]: { act: "run", hold: "chip" } } }]] },
            { k: "end", sec: 6, text: "The End", music: "necroend" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 이쁜이 수술 (Vaginoplasty · Dylan)
//   a romantic sex comedy: a couple unhappy in bed · whose surgery will it be — hers or his? · the cheaper quote loses…
//   title: { style: "clinic" } — a hospital, comic music · the camera slowly closes in on Amy's scared face on the operating table
//   music: vagtitle · vagflop · vagoffice · vagtherapy · vagdebate · vagclinic · vagpanic · vagdom (screens/vhs.js STYLES)
//   cover: spine font "wobble" (comic, wobbly letters) · front { vag } (Amy screaming, swirls round her face) · back { titled } (4 stills)
const vaginoplasty = () => {
    const P = n => findPid(n);
    const AMY = "Amy", MASON = "Mason", VAG = "Dr. Vag", JJ = "JJ", BIG = "Dr. Big", SEXT = "Sex Therapist", PAT = "Vaginoplasty Patient";
    const UW = { outfit: "bikini" };   // the therapist down to her underwear
    return {
        id: "m_vaginoplasty", builtin: true,
        en: "Vaginoplasty", ko: "이쁜이 수술",
        brand: "hyhg", nation: "Emo World", date: "17-02-21", creator: "Dylan", stock: { maps: 43, shops: 56, spread: true }, bodyCount: [],
        genres: ["로맨스", "코미디"], rating: "hyhg", stars: 2, quality: 4, lgbtq: false,
        cast: [
            { ko: "하댕이이모", pid: P("하댕이이모"), role: AMY, part: "lead", nude: true },
            { ko: "축구공아빠", pid: P("축구공아빠"), role: MASON, part: "lead", nude: true },
            { ko: "신발끈사다리꼴", pid: P("신발끈사다리꼴"), role: VAG, part: "support" }, // no doctor's gown (a 사다리꼴 shape: the coat looked wrong on it)
            { ko: "천재곰돌이", pid: P("천재곰돌이"), role: JJ, part: "support" },
            { ko: "흐몽이구름", pid: P("흐몽이구름"), role: BIG, part: "support", look: { coat: true } },
            { ko: "버찌토끼", pid: P("버찌토끼"), role: SEXT, part: "support", sexy: true },
            { ko: "빼빼마른이모", pid: P("빼빼마른이모"), role: PAT, part: "extra", nude: true }
        ],
        plot: "남편이 잠자리에서 만족감을 느끼지 못해 질 축소술을 계획 중인 Amy. 그녀는 질 축소술에 관하여 병원 및 가격 정보 등을 알아보던 중, 남편의 음경 확대 수술이 더 적합하겠다고 판단하고, 자신의 질 축소술이 아닌 남편의 음경 확대 수술 쪽으로 밀어붙이기로 한다. 더 나은 침실 생활을 위해 두 남녀 사이에서 누가 수술을 강행할지에 관한 팽팽한 긴장감이 흐르는데!",
        tagline: "하댕이이모, 콧대 높은 그녀가 홀딱 벗었다!!!",
        music: "vagtitle",
        cover: {
            // 중간표지: the logo · the Korean title big and vertical in comic, wobbly letters · the English title small, sideways · 1 still
            spine: { font: "wobble", sub: "side", still: { bg: "surgery", who: [{ r: AMY, expr: "scared", pose: "both" }, { r: VAG, expr: "happy", pose: "wave" }] } },
            // 앞표지: the logo + 주연 · the Korean title big (comic) · the English title small · Amy screaming, swirls round her face · 제작년월일 · the promo line
            front: { bg: "#fde047", vag: { promo: "하댕이이모, 콧대 높은 그녀가 홀딱 벗었다!!!", face: { r: AMY, expr: "scared", pose: "both" } } },
            // 뒷표지: the logo · the Korean title big · the English title small · 4 stills · the plot · 제작년월일 (no cast · no promo)
            back: { titled: { en: "small", font: "wobble" }, stills: [
                { bg: "bedroom", mosaic: true, who: [{ r: AMY, expr: "annoyed", nude: true }, { r: MASON, expr: "sad", pose: "shrug", nude: true }] },
                { bg: "therapy", props: ["🪴"], who: [{ r: SEXT, expr: "angry", pose: "point", ...UW }, { r: AMY, expr: "sweat", pose: "shrug" }] },
                { bg: "clinic", props: ["💉"], who: [{ r: BIG, expr: "excited", pose: "both" }, { r: MASON, expr: "excited", pose: "both" }] },
                { bg: "livingroom", who: [{ r: AMY, expr: "evil", pose: "hips", hold: "whip", leather: true }, { r: MASON, expr: "scared", pose: "both" }] }] }
        },
        script: [
            { k: "brand", sec: 3 },
            { k: "title", style: "clinic", font: "wobble", peek: AMY, sec: 12, koAt: 1800, music: "vagtitle" },
            { k: "cast", sec: 18, parts: ["lead", "support"] },
            // Scene 1 · 병원 수술실 — "nervous?" · Amy, in tears, nods · [5 months earlier]
            { k: "scene", n: 1, place: "병원 수술실", music: "tense", sec: 17, bg: "surgery", who: [VAG, AMY],
                cast: { [VAG]: { expr: "happy" }, [AMY]: { expr: "scared" } },
                lines: [
                    [VAG, "긴장되시나요, Amy 씨?", { expr: "happy", pose: "wave", to: AMY }],
                    ["", "눈물 범벅이 된 Amy가 고개를 끄덕끄덕…", { sfx: "sob", set: { [AMY]: { expr: "cry", act: "shake" } } }],
                    [AMY, "(끄덕끄덕) 흐흑…", { expr: "cry" }],
                    ["", "[ 불과 5개월 전 ]", { light: "black", sfx: "whoosh", music: "stop" }]] },
            // Scene 2 · Amy의 집, 침실 — making love, both faces gloomy · his size · her tightness · they give up
            { k: "scene", n: 2, place: "Amy의 집, 침실", music: "vagflop", sec: 37, bg: "bedroom", dark: true, who: [AMY, MASON], nude: [AMY, MASON],
                cast: { [AMY]: { expr: "annoyed", act: "kiss" }, [MASON]: { expr: "sad", act: "kiss" } },
                lines: [
                    ["", "침대 위, 홀딱 벗은 채 사랑을 나누는 Amy와 Mason. 그런데 두 사람의 표정이 영 어둡다…"],
                    [AMY, "자기야… 솔직히 말할게. 자기 물건은 크기도 작고, 힘도 영 시원찮아.", { expr: "annoyed", act: "" }],
                    [MASON, "뭐? 그러는 당신은! 조임이 예전 같지 않잖아!", { expr: "angry", act: "" }],
                    [AMY, "뭐라고?!", { expr: "angry", act: "stomp", to: MASON }],
                    [MASON, "…에휴. 오늘은 그만하자.", { expr: "sad", pose: "shrug" }],
                    ["", "두 사람은 서둘러 잠자리를 끝낸다…", { sfx: "wahwah", set: { [AMY]: { expr: "annoyed", act: "" }, [MASON]: { expr: "sad", act: "" } } }]] },
            // Scene 3 · Mason의 회사, 사무실 — the computer engineer · a smoke break with JJ
            { k: "scene", n: 3, place: "Mason의 회사, 사무실", music: "vagoffice", sec: 19, bg: "devoffice", who: [MASON, JJ], props: ["💻"],
                cast: { [MASON]: { expr: "sad" }, [JJ]: { expr: "happy" } },
                lines: [
                    ["", "컴퓨터 엔지니어로 일하는 Mason. 오늘도 모니터 앞에서 한숨만 푹푹 쉰다."],
                    [JJ, "Mason, 담배 한 대 피우러 가자.", { expr: "happy", pose: "wave", to: MASON }],
                    [MASON, "그래, 좋지… 머리 좀 식히자.", { expr: "sad" }]] },
            // Scene 4 · Mason의 회사, 흡연라운지 — Mason's complaint · JJ's girlfriend had the surgery · the text message to Amy
            { k: "scene", n: 4, place: "Mason의 회사, 흡연라운지", music: "vagoffice", sec: 38, bg: "smoking", who: [MASON, JJ],
                cast: { [MASON]: { expr: "sad", hold: "cig" }, [JJ]: { expr: "smug", hold: "cig" } },
                lines: [
                    [MASON, "요즘 와이프랑 잠자리가 영 별로야. 서로 불만만 쌓이고…", { expr: "sad", hold: "cig" }],
                    [JJ, "그래? 내 여자친구는 얼마 전에 이쁜이 수술 받았잖아.", { expr: "smug", hold: "cig" }],
                    [JJ, "만족도가 완전 최상이야! 요즘은 매일 밤이 기다려진다니까~", { expr: "love", act: "hop", hold: "cig" }],
                    [MASON, "…부럽다, 정말.", { expr: "sad", hold: "cig" }],
                    ["", "부러움을 이기지 못한 Mason은 Amy에게 문자를 보낸다.", { set: { [MASON]: { hold: "phone", expr: "blank" } } }],
                    ["", "📱 \"너 이쁜이 수술 받으면 좋을 것 같아.\"", { sfx: "pop", pop: { e: "💬", at: MASON } }]] },
            // Scene 5 · Sex Therapist Office — the text · the therapist furious, takes her top off · "he should have the surgery!" · Amy comes round
            { k: "scene", n: 5, place: "Sex Therapist Office · 상담실", music: "vagtherapy", sec: 71, bg: "therapy", who: [AMY, SEXT], props: ["🪴"],
                cast: { [AMY]: { expr: "sad" }, [SEXT]: { expr: "happy", pose: "hips" } },
                lines: [
                    ["", "마침 그 시각, Sex Therapist에게 상담을 받고 있던 Amy."],
                    [AMY, "남편과의 잠자리가 너무 불만족스러워요…", { expr: "sad" }],
                    ["", "띠링— Amy의 휴대폰에 도착한 남편의 문자.", { sfx: "ring", pop: { e: "💬", at: AMY }, set: { [AMY]: { hold: "phone" } } }],
                    [AMY, "선생님… 이것 좀 보세요.", { expr: "sad", hold: "phone", to: SEXT }],
                    [SEXT, "뭐라고요?! 이쁜이 수술을 받으라고요?!", { expr: "shock", pose: "both", act: "shake", sfx: "sting" }],
                    [SEXT, "같은 여자로서 이건 너무 불공평해요!!! 너무 화가 나서 열이 올라요!!!", { expr: "angry", act: "stomp" }],
                    ["", "열이 오른다며 윗옷을 훌러덩 벗어 버리는 Sex Therapist!", { sfx: "whoosh", set: { [SEXT]: { ...UW, expr: "angry" }, [AMY]: { expr: "shock", hold: "" } } }],
                    [AMY, "(당황) 저… 선생님…? 어떻게 하면 좋을까요?", { expr: "sweat", pose: "shrug" }],
                    [SEXT, "오히려 남편분이 음경 확대 수술을 받아야죠!", { expr: "angry", pose: "point" }],
                    [SEXT, "그게 바로 여성과 남성이 평등한 사회로 가는 길이에요!", { expr: "excited", pose: "both" }],
                    [AMY, "듣고 보니… 그 말도 맞는 것 같아요.", { expr: "smug" }]] },
            // Scene 6 · Amy의 집, 거실 — "you have it" · "no, YOU have it" · the cold war · the cheaper quote decides
            { k: "scene", n: 6, place: "Amy의 집, 거실", music: "vagdebate", sec: 65, bg: "livingroom", who: [AMY, MASON], props: ["🍵"],
                cast: { [AMY]: { expr: "blank" }, [MASON]: { expr: "blank" } },
                lines: [
                    ["", "진지한 이야기를 하기 위해 거실 테이블에 마주 앉은 Amy와 Mason."],
                    [MASON, "여보, 우리 진지하게 얘기 좀 하자. 당신… 이쁜이 수술 받아 보는 게 어때?", { expr: "blank", to: AMY }],
                    ["", "순간, 얼굴이 빨개지는 Amy.", { pop: { e: "💢", at: AMY }, set: { [AMY]: { expr: "angry" } } }],
                    [AMY, "수술은 당신이 받아야지! 음경 확대 수술!", { expr: "angry", pose: "point", to: MASON }],
                    [AMY, "당신 거시기는 쪼막만한 난쟁이 똥자루보다도 못하다고!", { expr: "angry", act: "stomp" }],
                    [MASON, "뭐, 뭐라고?! 어이가 없네 정말!", { expr: "roll", pose: "shrug" }],
                    ["", "티격태격 말다툼은 결국 냉랭한 신경전으로 번지고…", { music: "stop", set: { [AMY]: { expr: "annoyed" }, [MASON]: { expr: "annoyed" } } }],
                    ["", "……"],
                    [AMY, "좋아. 그럼 이렇게 하자. 두 수술 중에 견적이 더 싼 쪽이 수술하는 거야.", { expr: "smug", pose: "point", music: "vagdebate" }],
                    [AMY, "병원은 집 근처 전문 병원으로 알아보고.", { expr: "blank" }],
                    [MASON, "…좋아, 콜!", { expr: "cool", pose: "point" }]] },
            // Scene 7 · 여성 병원 상담실 — a little pain · about 3,000,000 won
            { k: "scene", n: 7, place: "여성 병원 상담실", music: "vagclinic", sec: 31, bg: "clinic", who: [VAG, AMY], props: ["🩺"],
                cast: { [VAG]: { expr: "blank" }, [AMY]: { expr: "sweat" } },
                lines: [
                    ["", "Amy가 먼저 여성 병원 상담실을 찾는다."],
                    [VAG, "질 축소술은 약간의 고통이 따를 수 있습니다.", { expr: "blank", pose: "point" }],
                    [AMY, "그… 그렇군요. 그럼 최종 금액은 얼마인가요?", { expr: "sweat" }],
                    [VAG, "대략 300만 원 정도 생각하시면 됩니다.", { expr: "happy", pose: "wave" }],
                    [AMY, "(속으로) 300만 원이라… 제발 남편 쪽이 더 싸지 않기를…", { expr: "scared", pose: "both" }]] },
            // Scene 8 · 남성 병원 상담실 — Dr. Big · about 3,300,000 won · Mason wins · Amy on the phone: ruined
            { k: "scene", n: 8, place: "남성 병원 상담실", music: "vagclinic", sec: 49, bg: "clinic", who: [BIG, MASON], props: ["💉"], call: AMY, callLate: true,
                cast: { [BIG]: { expr: "smug", pose: "hips" }, [MASON]: { expr: "sweat" } },
                lines: [
                    ["", "같은 시각, 남성 병원을 찾은 Mason."],
                    [BIG, "음경 확대 수술 말씀이시죠? 제가 이 분야 전문입니다.", { expr: "smug", pose: "hips" }],
                    [MASON, "그래서… 최종 금액은 얼마죠?", { expr: "sweat" }],
                    [BIG, "최종 금액은 바로…", { music: "stop", sfx: "drum" }],
                    [BIG, "대략 330만 원 정도입니다!", { expr: "excited", pose: "both" }],
                    [MASON, "푸하하하! 30만 원 차이! 내가 이겼다!!!", { expr: "excited", act: "hop", pose: "both", sfx: "laugh", music: "victory" }],
                    ["", "더 저렴한 Amy의 이쁜이 수술 당첨! Mason은 곧장 이 소식을 Amy에게 알린다.", { sfx: "ring", set: { [MASON]: { hold: "phone", expr: "evil" } } }],
                    [MASON, "여보~ 당신 수술이 30만 원 더 싸대~!", { expr: "evil", hold: "phone" }],
                    [AMY, "……완전 망했다.", { expr: "cry", sfx: "wahwah" }]] },
            // Scene 9 · 병원 수술실 — back to now · the other patient screaming · "shut up and run!!!" · Amy bolts, naked
            { k: "scene", n: 9, place: "병원 수술실", music: "tense", sec: 44, bg: "surgery", who: [PAT, AMY, VAG], nude: [PAT, AMY],
                cast: { [PAT]: { expr: "cry", gone: true }, [AMY]: { expr: "scared" }, [VAG]: { expr: "happy" } },
                lines: [
                    ["", "다시 현재. 그리고 병원 수술실 안."],
                    [VAG, "자, Amy 씨. 차분히 누워 계세요.", { expr: "happy", pose: "wave", to: AMY }],
                    ["", "옆 수술대 위에는 발가벗은 채 고통에 몸부림치는 또 다른 환자가…", { set: { [PAT]: { gone: false, act: "shake", expr: "cry" } } }],
                    [PAT, "으아아아악!!! 아파!!!", { expr: "cry", act: "shake", sfx: "scream" }],
                    [AMY, "저… 저기요, 많이 아파요?", { expr: "scared", to: PAT }],
                    [PAT, "닥치고 어서 도망쳐!!!!!", { expr: "angry", pose: "point", act: "stomp", to: AMY, sfx: "sting" }],
                    ["", "망치로 머리를 맞은 듯, 발가벗은 채 수술대를 박차고 뛰쳐나가는 Amy!", { music: "vagpanic", set: { [AMY]: { act: "run", expr: "scared", pose: "both" } } }],
                    [VAG, "Amy 씨!!! 어디 가세요?!", { expr: "shock", pose: "both", act: "run", to: AMY, set: { [AMY]: { gone: true } } }]] },
            // Scene 10 · Amy의 집, 거실 — no surgery: toys instead · and sometimes a whip · Mason gives in
            { k: "scene", n: 10, place: "Amy의 집, 거실", music: "romance", sec: 31, bg: "livingroom", who: [AMY, MASON], props: ["🍵"],
                cast: { [AMY]: { expr: "sad" }, [MASON]: { expr: "blank" } },
                lines: [
                    ["", "다시 거실 테이블에 진지하게 마주 앉은 Amy와 Mason."],
                    [AMY, "여보, 우리 수술 말고… 다른 방법을 찾아보자.", { expr: "sad" }],
                    [MASON, "다른 방법?", { expr: "shock" }],
                    [AMY, "서로의 만족을 위해 보조 기구를 써 보는 거야. 때에 따라서는… 채찍 같은 SM 도구도!", { expr: "evil", hold: "whip" }],
                    [MASON, "채, 채찍…?! …그, 그래. 알았어.", { expr: "sweat", pose: "shrug" }]] },
            // Scene 11 · Mason의 회사, 흡연라운지 — "so, how is it?" · "perfect!" (a lie) · a scared look
            { k: "scene", n: 11, place: "Mason의 회사, 흡연라운지", music: "vagoffice", sec: 24, bg: "smoking", who: [JJ, MASON],
                cast: { [JJ]: { expr: "smug", hold: "cig" }, [MASON]: { expr: "blank", hold: "cig" } },
                lines: [
                    [JJ, "그래서, Amy 씨 이쁜이 수술 받고 나서 좀 달라졌어?", { expr: "smug", hold: "cig", to: MASON }],
                    [MASON, "어? 어… 그럼! 요즘 잠자리가 아주 완벽해~ 하하하!", { expr: "sweat", hold: "cig", act: "laugh" }],
                    [JJ, "거봐, 내 말이 맞지~?", { expr: "excited" }],
                    ["", "하지만 어딘가 두려워 보이는 Mason의 표정…", { set: { [MASON]: { expr: "scared", act: "shake" } } }]] },
            // Scene 12 · Amy의 집, 거실 — home from work · Amy in black leather, whip in hand · the crack · his scream (close-up)
            { k: "scene", n: 12, place: "Amy의 집, 거실", music: "vagdom", sec: 22, bg: "livingroom", dark: true, who: [MASON, AMY],
                cast: { [MASON]: { expr: "happy" }, [AMY]: { expr: "evil", leather: true, hold: "whip", pose: "hips", gone: true } },
                lines: [
                    ["", "회사 일을 마치고 집으로 돌아온 Mason.", { sfx: "door" }],
                    [MASON, "여보, 나 왔어~", { expr: "happy", pose: "wave" }],
                    ["", "거실에서 그를 반기는 건… 가죽 본디지 복장의 Amy!", { sfx: "sting", light: "on", set: { [AMY]: { gone: false }, [MASON]: { expr: "shock" } } }],
                    [AMY, "자기~ 준비됐어?", { expr: "evil", pose: "hips", hold: "whip", to: MASON }],
                    ["", "휘리릭— 찰싹!!", { sfx: "whip", flash: true, pop: { e: "💥", at: MASON }, set: { [AMY]: { pose: "both", act: "slap" }, [MASON]: { expr: "scared", act: "shake" } } }]] },
            { k: "scene", n: 12, place: "Amy의 집, 거실", music: "vagdom", sec: 5, bg: "livingroom", dark: true, close: true, who: [MASON],
                cast: { [MASON]: { expr: "scared", act: "shake" } },
                lines: [[MASON, "으아아아아악!!!", { expr: "scared", act: "shake", sfx: "scream" }]] },
            // 엔딩 — a dark bedroom: his screams, her moans · The End · the cast rolls up
            { k: "scene", label: "엔딩", place: "불 꺼진 침실", music: "vagdom", sec: 16, bg: "bedroom", dark: true, who: [],
                lines: [
                    ["", "불 꺼진 침실…", { light: "black" }],
                    ["", "(찰싹!) 으아아아악!!!", { sfx: ["whip", "scream"] }],
                    ["", "아~ 좋아~♡", { sfx: "kiss" }],
                    ["", "(찰싹!) 으아아아악!!! 아~ 좋아~♡", { sfx: ["whip", "scream"] }]] },
            { k: "end", sec: 5, text: "The End", music: "vagtitle" },
            { k: "credits", sec: 10, parts: ["lead", "support", "extra"] }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 감자도둑과 찐빵도둑 (Cherry & Bukie · HYHG Film · James)
//   title: { style: "bundle" } — a bulging 보따리 is flung in, bursts (potatoes · buns flying), the English title shakes in, the Korean title under it
//   music: cbtitle (a bouncy, honking comedy tune) · every scene: no music (only the sets' own sounds)
//   new sets: realty (부동산) · apartment (아파트 객실) · aptout (아파트 복도 · 이사 당일) · fx "poosea" (the office turns into a sea of 물똥: add "poo-on")
//   cover: images/movies/cherry_bukie.jpg (1024×1024 — the photo of the two over a city street, its printed title has a typo, so only the photo part is used)
//     spine: hand-lettered Korean title (font "hand") · the photo as the still · front { cherry } (promo in 만화체 on top · the photo · the corrected titles) · back side3
const CB_PIC = "images/movies/cherry_bukie.jpg", CB_SIZE = [1024, 1024], CB_PHOTO = [0.052, 0.046, 0.952, 0.744];
const cherryBukie = () => {
    const P = n => findPid(n);
    const CHERRY = "Cherry", BUKIE = "Bukie", DAVE = "Dave", ALICE = "Alice", SEC = "Secretary";
    return {
        id: "m_cherry_bukie", builtin: true,
        en: "Cherry & Bukie", ko: "감자도둑과 찐빵도둑",
        brand: "hyhg", nation: "Emo World", date: "54-07-23", creator: "James", stock: { maps: 101, shops: 163, spread: true }, bodyCount: [],
        genres: ["코미디"], rating: "white", stars: 1, quality: 6, lgbtq: false,
        cast: [
            { ko: "꽃찌", pid: P("꽃찌"), role: CHERRY, part: "lead" },
            { ko: "스마일", pid: P("스마일"), role: BUKIE, part: "lead" },
            { ko: "무지개오빠", pid: P("무지개오빠"), role: DAVE, part: "lead" },
            { ko: "대머리이모", pid: P("대머리이모"), role: ALICE, part: "support" },
            { ko: "젬마데빌", pid: P("젬마데빌"), role: SEC, part: "extra" }
        ],
        plot: "사고뭉치 두 콤비인 Cherry와 Bukie에게 갖가지 웃지못할 해프닝이 벌어진다.",
        tagline: "배꼽잡는 두 콤비가 떴다!!!",
        music: "cbtitle",
        cover: {
            // 중간표지: the logo · the Korean title (vertical · big · hand-lettered like the picture's, typo fixed) · no English title · 1 still: the two from the picture
            spine: { font: "hand", sub: "none", roomAdd: 40, bg: "linear-gradient(180deg, #f7f3ea, #efe7d6)", picStill: { src: CB_PIC, size: CB_SIZE, box: [0.05, 0.12, 0.95, 0.75] } },
            // 앞표지: the promo line on top (만화체) · the picture (the city street) · the logo · the Korean title big across · the English title small under it
            front: { bg: "#f7f3ea", cherry: { src: CB_PIC, size: CB_SIZE, box: CB_PHOTO, promo: "배꼽잡는 두 콤비가 떴다!!!" } },
            // 뒷표지: 3 stills down the left · the plot · 주연 · 조연 · 제작 (date) on the right · the logo (no titles · no promo)
            back: { layout: "side3", stills: [
                { bg: "park", who: [{ r: CHERRY, expr: "tongue", pose: "both" }, { r: BUKIE, expr: "excited", pose: "shrug" }] },
                { bg: "apartment", props: ["📝"], who: [{ r: DAVE, expr: "evil", pose: "hips" }, { r: CHERRY, expr: "happy", hold: "paper" }] },
                { bg: "realty", props: ["💩"], who: [{ r: DAVE, expr: "dizzy", pose: "both" }, { r: BUKIE, expr: "excited", pose: "point" }] }] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 8, style: "bundle", music: "cbtitle", koAt: 3800 },
            { k: "cast", sec: 6, parts: ["lead"] },
            // Scene 1 · 공원 — funny faces · Bukie laughs, Cherry doesn't · the rent runs out · let's find a new place together
            { k: "scene", n: 1, place: "공원", music: "stop", sec: 20, bg: "park", who: [CHERRY, BUKIE],
                cast: { [CHERRY]: { expr: "happy" }, [BUKIE]: { expr: "happy" } },
                lines: [
                    [CHERRY, "Bukie, 내 웃긴 표정 볼래? 짜잔~!", { expr: "tongue", pose: "both", act: "wiggle", sfx: "pop", to: BUKIE }],
                    [BUKIE, "푸하하하! 완전 못생겼어!", { expr: "excited", act: "laugh", sfx: "laugh", set: { [CHERRY]: { expr: "tongue" } } }],
                    [BUKIE, "나도 질 수 없지! 이건 어때?!", { expr: "dizzy", pose: "both", act: "wiggle", set: { [CHERRY]: { expr: "blank" } } }],
                    [CHERRY, "……응, 웃기네.", { expr: "sad" }],
                    [BUKIE, "왜 그래? 무슨 고민 있어?", { expr: "shock", to: CHERRY }],
                    [CHERRY, "집 렌트가 곧 끝나…", { expr: "sad", pose: "shrug" }],
                    [BUKIE, "그럼 당장 같이 알아보자!", { expr: "excited", pose: "point", act: "hop" }],
                    [CHERRY, "좋아!", { expr: "happy", act: "hop" }]] },
            // Scene 2 · 부동산 — the secretary · Dave the broker · a one-room place for a woman living alone
            { k: "scene", n: 2, place: "부동산", sec: 13, bg: "realty", who: [SEC, DAVE, CHERRY, BUKIE],
                cast: { [SEC]: { expr: "happy" }, [DAVE]: { expr: "smug", pose: "hips" } },
                lines: [
                    [SEC, "어서 오세요~ 반가워요!", { expr: "happy", pose: "wave", sfx: "door" }],
                    [DAVE, "중개인 Dave입니다. 어떤 방을 찾으세요?", { expr: "smug", pose: "hips", to: CHERRY }],
                    [CHERRY, "여자 혼자 살기 좋은 1인실이요.", { expr: "happy" }],
                    [DAVE, "안전하고 좋은 매물이 있어요. 가시죠!", { expr: "excited", pose: "point" }]] },
            // Scene 3 · 아파트 객실 내부 — the clean bathroom · the big living room · 15% off · she signs (close-up) · Dave's grin · Bukie's doubt
            { k: "scene", n: 3, place: "아파트 객실 내부", sec: 15, bg: "apartment", who: [DAVE, CHERRY, BUKIE],
                cast: { [DAVE]: { expr: "smug", pose: "point" } },
                lines: [
                    [DAVE, "깨끗한 화장실, 넓은 거실! 치안도 최고예요.", { expr: "excited", pose: "point", sfx: "door" }],
                    [CHERRY, "음… 어떡하지…", { expr: "sweat", pose: "shrug" }],
                    [BUKIE, "할인은 안 되나요?", { expr: "blank", pose: "point", to: DAVE }],
                    [DAVE, "특별히 시세보다 15% 싸게 드릴게요!", { expr: "excited", pose: "both" }],
                    [CHERRY, "……계약할게요!", { expr: "happy", hold: "paper" }]] },
            { k: "scene", n: 3, place: "아파트 객실 내부", sec: 3, bg: "apartment", close: true, who: [CHERRY],
                cast: { [CHERRY]: { expr: "happy", hold: "paper" } },
                lines: [["", "(사각사각) 서명하는 Cherry.", { pop: { e: "✍️", at: CHERRY } }]] },
            { k: "scene", n: 3, place: "아파트 객실 내부", sec: 3, bg: "apartment", close: true, who: [DAVE],
                cast: { [DAVE]: { expr: "evil" } },
                lines: [[DAVE, "(크크크… 걸려들었군.)", { expr: "evil" }]] },
            { k: "scene", n: 3, place: "아파트 객실 내부", sec: 6, bg: "apartment", who: [DAVE, CHERRY, BUKIE],
                cast: { [DAVE]: { expr: "evil", pose: "hips" }, [CHERRY]: { expr: "happy", hold: "paper" }, [BUKIE]: { expr: "sweat" } },
                lines: [
                    [BUKIE, "(뭔가 이상한데… 뭐, 이미 끝났으니.)", { expr: "sweat", set: { [BUKIE]: { expr: "blank" } } }]] },
            // Scene 4 · 이사 당일 — Alice from next door · 1,200,000G vs 480,000G · Dave tricked them · Bukie's plan
            { k: "scene", n: 4, place: "이사 당일 · 아파트 복도", sec: 26, bg: "aptout", who: [CHERRY, BUKIE, ALICE], props: ["📦", "🛋️", "📦"],
                cast: { [CHERRY]: { hold: "bag" }, [BUKIE]: { hold: "bag" }, [ALICE]: { expr: "happy" } },
                lines: [
                    [ALICE, "어머, 새로 이사 왔어요? 옆집 Alice예요~", { expr: "happy", pose: "wave", to: CHERRY, sfx: "whoosh" }],
                    [CHERRY, "네! 오늘 이사 왔어요.", { expr: "happy", hold: "bag" }],
                    [ALICE, "여기만큼 싸고 좋은 데 없죠. 렌트 얼마예요?", { expr: "smug", pose: "hips" }],
                    [CHERRY, "120만 골드요!", { expr: "excited", hold: "bag" }],
                    [ALICE, "뭐?! 난 20% 할인받아서 48만 골드인데!", { expr: "shock", pose: "both", act: "shake", sfx: "sting" }],
                    [ALICE, "어떻게 두 배나 냈어요… 쯧쯧.", { expr: "sad", pose: "shrug" }],
                    [BUKIE, "Dave 녀석이 우릴 속였어!!", { expr: "angry", act: "stomp", hold: "" }],
                    [BUKIE, "골탕 먹일 작전이 있어. 크크크…", { expr: "evil", pose: "point", to: CHERRY }]] },
            // Scene 5 · 부동산 — the bag of buns · potatoes and buns for Dave · the runs that won't stop · the sea of 물똥 · the crying secretary · "potato or bun?"
            { k: "scene", n: 5, place: "부동산", sec: 36, bg: "realty", fx: "poosea", who: [SEC, DAVE, CHERRY, BUKIE],
                cast: { [SEC]: { expr: "happy" }, [DAVE]: { expr: "smug", pose: "hips" }, [CHERRY]: { hold: "bag" }, [BUKIE]: { hold: "bag" } },
                lines: [
                    [SEC, "어머, 그 봉다리 가득 든 건 뭐예요?", { expr: "shock", pose: "point", sfx: "door" }],
                    [CHERRY, "찐빵이에요! 하나 드셔 보세요~", { expr: "happy", hold: "bag", pop: { e: "🥟", at: SEC } }],
                    [DAVE, "아이고, 입주는 잘 하셨어요?", { expr: "smug", pose: "wave" }],
                    [CHERRY, "고마워서 감자랑 찐빵 쪄 왔어요!", { expr: "happy", hold: "bag", to: DAVE, pop: { e: "🥔", at: DAVE } }],
                    [DAVE, "(우걱우걱) 맛있네요! …으윽, 배가…!!", { expr: "scared", act: "shake", sfx: "growl" }],
                    ["", "뿌지지직!!! 멈추지 않는 물똥!", { sfx: "splash", flash: true, add: "poo-on", pop: { e: "💩", at: DAVE, stay: true }, set: { [DAVE]: { expr: "dizzy", act: "shake" }, [SEC]: { expr: "shock" } } }],
                    [BUKIE, "푸하하! 다시는 돈 갖고 장난치지 마!", { expr: "excited", act: "laugh", sfx: "laugh", hold: "" }],
                    ["", "물똥을 뒤집어쓰고 우는 비서…", { add: "poo-sec", pop: { e: "💩", at: SEC, stay: true }, set: { [SEC]: { expr: "cry", act: "shake" } } }],
                    [CHERRY, "감자가 더 맛있었어요? 찐빵이 더 맛있었어요?", { expr: "smug", to: SEC }],
                    [SEC, "으아아앙!!!", { expr: "cry", act: "shake", sfx: "sob" }]] },
            { k: "end", sec: 6, text: "The End", music: "cbtitle" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 42항공모함특수단 (Air Fleet 42 · Ghost Reels · Dylan)
//   an air-force action film: the 42 Corps air base of Foggy Nation · the Polynesian 도형 항공 모함 (a flying carrier made of shapes)
//   title: { style: "jets" } — fighter jets streak across a stormy sky, contrails crossing · the titles rise from below
//   music: airtitle · airbase · airpit · airfight · airgrim · airsoar · airend (screens/vhs.js STYLES)
//   new sets: tower (사령탑) · jetpit (조종실) · airsky (하늘) · snowpeak (설산) · briefing (작전 회의실) · airdeck (이착륙 데크)
//   new fx: fight2 / fight1 (S2 / S1 against the shape carrier — add "shoot-a" · "shoot-b" · "hit-a" · "dodge-a" · "behind" · "shoot-a2" · "hit-b")
//     · crash (add "crash-go" · "crash-boom") · cruise (S1 crossing the sky, a contrail behind — add "away") · liftoff (add "lift") · landing (add "land")
//   cover: spine (no logo · bold gothic titles · 1 still) · front { jet } (S1 crossing a sky full of contrails) · back { jet } (2 stills · plot · date)
const airFleet42 = () => {
    const P = n => findPid(n);
    const JASON = "Jason", NICK = "Nick", KENNY = "Kenny", HAYDEN = "Hayden", JOHN = "John", PILOT = "Polynesian Pilot";
    return {
        id: "m_air_fleet_42", builtin: true,
        en: "Air Fleet 42", ko: "42항공모함특수단",
        brand: "ghost", nation: "Foggy Nation", date: "145-04-13", creator: "Dylan", stock: { maps: 27, shops: 31, spread: true },
        bodyCount: [
            { r: HAYDEN, scene: "Scene 4 · 안개나라의 설산 꼭대기", how: "도형 항공 모함의 미사일에 의해 항공기 날개 부분이 격추당하면서, 추락 및 폭발 사고로 즉사함.", shot: { bg: "snowpeak" } },
            { r: PILOT, scene: "Scene 10 · 하늘 (방공 식별 구역)", how: "42 항공 모함 S1의 미사일에 의해 뒷부분이 격추당하면서, 추락 및 폭발 사고로 즉사함.", shot: { bg: "airsky" } }
        ],
        genres: ["액션"], rating: "yellow", stars: 3, quality: 3, lgbtq: false,
        cast: [
            { ko: "큰고스트", pid: P("큰고스트"), role: JASON, part: "lead" },
            { ko: "닉고스트", pid: P("닉고스트"), role: NICK, part: "support" },
            { ko: "재물복고스트", pid: P("재물복고스트"), role: KENNY, part: "support" },
            { ko: "또이또이고스트", pid: P("또이또이고스트"), role: HAYDEN, part: "support" },
            { ko: "차차누가고스트", pid: P("차차누가고스트"), role: JOHN, part: "extra" },
            { ko: "S네모", pid: P("S네모"), role: PILOT, part: "extra" }
        ],
        plot: "안개나라의 공군기지, '42 Corps'. 이곳에서 작전 사령관으로 근무하는 Jason. 그는 과거에 격투기 파일럿으로 20년 동안 복역하다가 최근에 공로를 인정받아 작전 사령관으로 부임한 신출 장교이다. 최근 폴리네시아와 안개나라 사이의 영공을 벗어나 도형 항공 모함이 침투했다는 긴급 공지를 하달받는다. 급하게 42 항공 모함 S2을 보내는 Jason. 하지만 방공 식별 구역에서 Jason이 보낸 42 항공 모함 S2가 도형 항공 모함에 의해 격파됐다는 비보를 전해듣는데......",
        music: "airtitle",
        cover: {
            // 중간표지: no logo · the Korean title vertical, big, bold gothic · the English title small, sideways · 1 still · a stern steel-grey look
            spine: { font: "bold", sub: "side", noLogo: true, bg: "linear-gradient(180deg, #1e293b, #0f172a 55%, #1c1917)", koColor: "#e2e8f0", enColor: "#facc15",
                still: { bg: "jetpit", who: [{ r: JASON, expr: "cool", pose: "point", hold: "radio" }] } },
            // 앞표지: the logo + 주연 · the Korean title big across (bold gothic) · the English title small · S1 crossing a sky full of contrails · 제작년월일
            front: { bg: "#0b1a33", jet: {} },
            // 뒷표지: the logo · 2 stills · the plot · 제작년월일 (no titles · no cast · no promo) — the same sky as the front
            back: { jet: {}, stills: [
                { bg: "briefing", who: [{ r: KENNY, expr: "angry", pose: "point" }, { r: JASON, expr: "sweat", pose: "shrug" }, { r: NICK, expr: "scared" }] },
                { bg: "airdeck", who: [{ r: NICK, expr: "excited", pose: "both" }, { r: JASON, expr: "cool", pose: "hips" }, { r: KENNY, expr: "happy", pose: "wave" }] }] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 11, style: "jets", music: "airtitle", koAt: 6200 },
            { k: "cast", sec: 16, parts: ["lead", "support"] },
            // Scene 1 · 42 공군 기지 사령탑 — the alert: the shape carrier is over the border · Nick, send S2!
            { k: "scene", n: 1, place: "42 공군 기지 사령탑", music: "airbase", sec: 30, bg: "tower", who: [JASON, NICK],
                cast: { [JASON]: { expr: "blank", pose: "hips" }, [NICK]: { expr: "happy", hold: "radio" } },
                lines: [
                    ["", "안개나라의 공군기지 '42 Corps', 사령탑.", { sfx: "alarm" }],
                    ["", "📡 긴급 작전 명령: 폴리네시아의 도형 항공 모함이 영공을 벗어나 안개나라 영토로 침투!", { pop: { e: "🚨", at: JASON } }],
                    [JASON, "뭐라고?! 도형 항공 모함이 우리 영토에?!", { expr: "shock", pose: "both" }],
                    [JASON, "Nick! 당장 42 항공 모함 S2를 출격시켜!", { expr: "angry", pose: "point", to: NICK }],
                    [NICK, "네, 사령관님! 42 항공 모함 S2, 출격 준비!", { expr: "excited", pose: "wave", hold: "radio" }],
                    [JASON, "도형 항공 모함을 반드시 격추한다!", { expr: "cool", pose: "point" }]] },
            // Scene 2 · 42 항공 모함 S2 조종실 안 — Hayden hears the order on the radio · off into the sky
            { k: "scene", n: 2, place: "42 항공 모함 S2 조종실 안", music: "airpit", sec: 20, bg: "jetpit", who: [HAYDEN], call: JASON,
                cast: { [HAYDEN]: { expr: "cool", hold: "radio" } },
                lines: [
                    ["", "42 항공 모함 S2 조종실. 파일럿 Hayden이 조종간을 잡는다.", { sfx: "engine" }],
                    [JASON, "Hayden, 들리나? 방공 식별 구역의 도형 항공 모함을 격추하라!", {}],
                    [HAYDEN, "라저! 42 항공 모함 S2, 출격합니다!", { expr: "cool", pose: "point", hold: "radio" }],
                    ["", "콰아아앙— 창공을 가로지르며 날아오르는 S2!", { sfx: "whoosh", add: "boost", hangup: true }]] },
            // Scene 3 · 하늘 (방공 식별 구역) — S2 fires in a hurry · the shape carrier strikes back · the wing is hit · S2 falls
            { k: "scene", n: 3, place: "하늘 (방공 식별 구역)", music: "airfight", sec: 26, bg: "airsky", fx: "fight2", who: [],
                lines: [
                    ["", "방공 식별 구역. 영토를 침범한 도형 항공 모함이 눈앞에!", { sfx: "engine" }],
                    [HAYDEN, "타깃 확인! 미사일 발사!!", { sfx: "whoosh", add: "shoot-a" }],
                    [PILOT, "어림없지! 반격이다!", { sfx: "whoosh", add: "shoot-b", sec: 2.4 }],
                    ["", "콰광!!! 도형 항공 모함의 미사일이 S2의 날개에 명중!", { sfx: "boom", flash: true, add: "hit-a" }],
                    [HAYDEN, "날개가… 날개가 당했다!! 중심을 잃는다!!", { sfx: "alarm" }]] },
            // Scene 4 · 안개나라의 설산 꼭대기 — Hayden's scream (close-up) · S2 crashes into the snowy peak and blows up
            { k: "scene", n: 4, place: "42 항공 모함 S2 조종실 안", sec: 4, bg: "jetpit", close: true, cls: "alarm-red", who: [HAYDEN],
                cast: { [HAYDEN]: { expr: "scared", act: "shake" } },
                lines: [[HAYDEN, "으아아아아아악!!!", { expr: "scared", act: "shake", sfx: "scream" }]] },
            { k: "scene", n: 4, place: "안개나라의 설산 꼭대기", music: "stop", sec: 16, bg: "snowpeak", fx: "crash", who: [],
                lines: [
                    ["", "중심을 잃고 곤두박질치는 42 항공 모함 S2.", { add: "crash-go", sfx: "whoosh" }],
                    ["", "콰콰콰쾅!!! 설산 한가운데에 추락해 폭발하고 만다.", { add: "crash-boom", sfx: "boom", flash: "red" }],
                    ["", "Hayden은 그 자리에서 목숨을 잃고 말았다…", { music: "sad" }]] },
            // Scene 5 · 42 공군 기지 사령탑 — the radio goes dead · Hayden is dead · Jason's grim face · Kenny calls
            { k: "scene", n: 5, place: "42 공군 기지 사령탑", music: "airgrim", sec: 26, bg: "tower", who: [NICK, JASON],
                cast: { [NICK]: { expr: "scared", hold: "radio" }, [JASON]: { expr: "blank", pose: "hips" } },
                lines: [
                    ["", "치지직— 폭발음과 함께 무전이 끊긴다.", { sfx: "tvoff" }],
                    [NICK, "S2 응답하라! Hayden! Hayden!!", { expr: "scared", hold: "radio", act: "shake" }],
                    ["", "📻 \"…S2 추락. 파일럿 Hayden 사망 확인…\"", {}],
                    [NICK, "사령관님… Hayden이… 전사했습니다.", { expr: "cry", hold: "radio" }],
                    ["", "상황을 직감한 Jason의 얼굴이 굳어진다.", { set: { [JASON]: { expr: "annoyed" } } }],
                    ["", "띠리리링— 작전팀 중령 Kenny의 긴급 호출.", { sfx: "ring", set: { [JASON]: { expr: "sweat" } } }]] },
            // Scene 6 · 42 공군 기지 작전 회의실 — Kenny roars · only S1 can stop them · only Jason can fly S1 · he remembers
            { k: "scene", n: 6, place: "42 공군 기지 작전 회의실", music: "airgrim", sec: 34, bg: "briefing", who: [KENNY, JASON, NICK],
                cast: { [KENNY]: { expr: "angry" }, [JASON]: { expr: "sweat" }, [NICK]: { expr: "scared" } },
                lines: [
                    [KENNY, "42 항공 모함 S2를 보낸 건 Jason, 자네의 실수야!!!!", { expr: "angry", pose: "point", act: "stomp", to: JASON }],
                    [KENNY, "도형 항공 모함과 맞서려면, 42 항공 모함 S1을 보냈었어야 돼!!!!", { expr: "angry", pose: "both" }],
                    [KENNY, "폴리네시아 새끼들이 더 들어오기 전까지 빨리 이 사단을 막으라고!!!! 42 항공 모함 S1 밖에 없어!!!!", { expr: "angry", act: "stomp" }],
                    ["", "하지만 42 항공 모함 S1을 조종할 수 있는 파일럿은 Jason뿐…", { set: { [NICK]: { expr: "sweat" } } }],
                    [JASON, "(난감)……", { expr: "sweat", pose: "shrug" }],
                    ["", "Jason은 파일럿으로 일했던 시절을 떠올린다…", { sfx: "whoosh", music: "stop" }]] },
            // Scene 7 · 하늘 (안개나라 영토) — the memory: S1's last flight · John's congratulations · the contrail
            { k: "scene", n: 7, place: "하늘 (안개나라 영토) · 회상", music: "airsoar", sec: 9, bg: "airsky", fx: "cruise", cls: "flashback", who: [],
                lines: [
                    ["", "[ 회상 ] 안개나라 영토 위의 하늘.", { sfx: "engine" }],
                    ["", "42 항공 모함 S2보다 몸집이 3배 이상 큰 거대한 항공 모함, 42 항공 모함 S1."]] },
            { k: "scene", n: 7, place: "42 항공 모함 S1 조종실 · 회상", sec: 26, bg: "jetpit", cls: "flashback big", who: [JASON, JOHN],
                cast: { [JASON]: { expr: "excited", pose: "both" }, [JOHN]: { expr: "happy" } },
                lines: [
                    [JASON, "야호~!!! 마지막 비행이다!!!", { expr: "excited", pose: "both", act: "hop" }],
                    [JOHN, "작전 사령관 진급, 축하드립니다!", { expr: "happy", pose: "wave", to: JASON }],
                    [JOHN, "이제 더 이상 조종기 핸들 잡을 일 없으셔서 좋으시겠습니다!!!!", { expr: "excited" }],
                    [JASON, "고마워 John, 20년이나 잡았으면 이제 됐지 않나??? 나도 이제 지긋지긋해.", { expr: "smug", pose: "shrug" }],
                    [JASON, "사령탑에 편히 앉아서 날씨 예보나 들어야지!!!", { expr: "cool", act: "laugh" }]] },
            { k: "scene", n: 7, place: "하늘 (안개나라 영토) · 회상", sec: 7, bg: "airsky", fx: "cruise", cls: "flashback", who: [],
                lines: [["", "아름다운 비행운을 남기며 유유자적하게 사라지는 42 항공 모함 S1.", { add: "away" }]] },
            // Scene 8 · 42 공군 기지 작전 회의실 — back to now · "so what will you do?" · "I'll fly S1…" · Nick, take the tower
            { k: "scene", n: 8, place: "42 공군 기지 작전 회의실", music: "airgrim", sec: 30, bg: "briefing", who: [KENNY, JASON, NICK],
                cast: { [KENNY]: { expr: "annoyed", pose: "hips" }, [JASON]: { expr: "blank" }, [NICK]: { expr: "sweat" } },
                lines: [
                    ["", "다시 현실. 회의실 분위기는 삭막하기만 하다.", { sfx: "whoosh" }],
                    ["", "Nick은 Kenny와 Jason의 눈치만 살핀다.", { set: { [NICK]: { expr: "sweat", act: "shake" } } }],
                    [KENNY, "그래서 어떻게 할 작정이냐고!!!!!", { expr: "angry", pose: "point", act: "stomp", to: JASON }],
                    [JASON, "하… 제, 제가 하겠습니다. 42 항공 모함 S1… 운전대 다시 잡아야죠…", { expr: "sweat", pose: "shrug" }],
                    [NICK, "네?! 사령관님이 직접요?!", { expr: "shock", pose: "both" }],
                    [JASON, "Nick, 사령탑을 잠시 부탁한다.", { expr: "cool", pose: "wave", to: NICK }],
                    ["", "Jason이 회의실을 떠난다.", { sfx: "door", set: { [JASON]: { gone: true } } }]] },
            // Scene 9 · 42 항공 모함 S1 조종실 안 — the wheel again · the engines · S1 slowly lifts · Nick watches from the tower
            { k: "scene", n: 9, place: "42 항공 모함 S1 조종실 안", music: "airpit", sec: 18, bg: "jetpit", cls: "big", who: [JASON],
                cast: { [JASON]: { expr: "blank" } },
                lines: [
                    ["", "오랜만에 잡아 보는 42 항공 모함 S1의 운전대.", {}],
                    [JASON, "후우… 마음의 준비는 끝났다.", { expr: "cool" }],
                    ["", "부우우웅— 엔진에 시동이 걸린다.", { sfx: "engine" }]] },
            { k: "scene", n: 9, place: "42 공군 기지 이착륙 데크", sec: 8, bg: "airdeck", fx: "liftoff", who: [],
                lines: [["", "서서히 떠오르기 시작하는 42 항공 모함 S1.", { add: "lift", sfx: "engine" }]] },
            { k: "scene", n: 9, place: "42 공군 기지 사령탑", sec: 9, bg: "tower", who: [NICK],
                cast: { [NICK]: { expr: "scared", hold: "radio" } },
                lines: [
                    ["", "사령탑에서 이 모습을 불안하게 지켜보는 Nick.", {}],
                    [NICK, "사령관님… 제발 무사히…", { expr: "scared", hold: "radio", act: "shake" }]] },
            // Scene 10 · 하늘 (방공 식별 구역) — the carrier fires · a steep climb, the missile misses · from behind: two missiles · the pilot screams, falls
            { k: "scene", n: 10, place: "하늘 (방공 식별 구역)", music: "airfight", sec: 32, bg: "airsky", fx: "fight1", who: [],
                lines: [
                    ["", "도형 항공 모함이 활개를 치는 방공 식별 구역으로 진입하는 S1!", { sfx: "engine" }],
                    [PILOT, "또 왔군! 이번에도 떨어뜨려 주마!", {}],
                    [PILOT, "발사!!", { sfx: "whoosh", add: "shoot-b dodge-a", sec: 2 }],
                    [JASON, "어딜!!", { sfx: "whoosh" }],
                    ["", "가파른 급상승! 아슬아슬하게 미사일을 피하는 S1!", {}],
                    [JASON, "이제 내 차례다. 뒤를 잡았어!", { add: "behind" }],
                    ["", "슈슈숙— 도형 항공 모함의 뒤로 미사일 2발 발사!", { add: "shoot-a2", sfx: "burst", sec: 3.4 }],
                    ["", "콰광!!!", { add: "hit-b", sfx: "boom", flash: true }]] },
            { k: "scene", n: 10, place: "도형 항공 모함 조종석", sec: 7, bg: "jetpit", close: true, cls: "alarm-red foe", who: [PILOT],
                cast: { [PILOT]: { expr: "scared", act: "shake" } },
                lines: [
                    [PILOT, "으아아아악!!!", { expr: "scared", act: "shake", sfx: "scream" }],
                    ["", "Polynesian Pilot은 비명을 지르며 항공 모함과 함께 추락한다.", { sfx: "boom", flash: "red" }]] },
            // Scene 11 · 42 공군 기지 사령탑 — Nick cheers · Kenny slowly claps
            { k: "scene", n: 11, place: "42 공군 기지 사령탑", music: "victory", sec: 18, bg: "tower", who: [NICK, KENNY],
                cast: { [NICK]: { expr: "scared", hold: "radio" }, [KENNY]: { expr: "blank", pose: "hips" } },
                lines: [
                    ["", "📻 \"도형 항공 모함, 격추 확인!\"", {}],
                    [NICK, "와아아아!!! 해냈다!!! 사령관님이 해내셨어요!!!", { expr: "excited", pose: "both", act: "jump" }],
                    ["", "옆에 서 있던 Kenny가 흡족한 표정으로 천천히 박수를 친다.", { sfx: "clap", set: { [KENNY]: { expr: "smug", pose: "both", act: "hop" } } }],
                    [KENNY, "훌륭하군, Jason.", { expr: "smug", pose: "both" }]] },
            // Scene 12 · 42 공군 기지 이착륙 데크 — S1 lands · Jason, helmet off · the three hug
            { k: "scene", n: 12, place: "42 공군 기지 이착륙 데크", music: "airsoar", sec: 24, bg: "airdeck", fx: "landing", who: [NICK, JASON, KENNY],
                cast: { [JASON]: { expr: "cool", pose: "hips", gone: true }, [NICK]: { expr: "excited" }, [KENNY]: { expr: "smug", pose: "hips" } },
                lines: [
                    ["", "하늘을 가로지르던 42 항공 모함 S1이 천천히 데크에 착륙한다.", { add: "land", sfx: "engine" }],
                    ["", "헬멧을 벗으며 멋진 폼으로 걸어 나오는 Jason.", { sfx: "whoosh", pop: { e: "🪖", at: JASON }, set: { [JASON]: { gone: false, expr: "cool", pose: "hips" } } }],
                    [NICK, "사령관님!!!", { expr: "excited", pose: "both", act: "run", to: JASON }],
                    [KENNY, "잘 돌아왔네, Jason!", { expr: "happy", pose: "wave", to: JASON }],
                    ["", "세 사람은 서로를 껴안고 승리의 기쁨을 함께 즐긴다.", { music: "victory", sfx: "clap", set: { [NICK]: { act: "hug", expr: "love" }, [JASON]: { act: "hug", expr: "excited" }, [KENNY]: { act: "hug", expr: "excited" } } }]] },
            { k: "end", sec: 14, text: "The End", fade: "airsky", credits: true, music: "airend" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 아포칼립스 2001 (Moonchild 7: Apocalypse · James · Spookies)
//   the future: a ruined city overrun by werewolves · the special unit POWELL picks its secret weapons at an audition — and one night they hunt
//   pictures: images/movies/apocalypse2001_front.jpg (VHS.jpg: the bunny in the ruins, the pack around her, "아포칼립스 2001 Apocalypse")
//   · apocalypse2001_title.png / _title_v.png (the Korean title letters cut out of it — across · stacked for the spine)
//   · apocalypse2001_back.jpg (Back VHS.jpg: the armoured bunny with the gun) · apocalypse2001_bunny.png (the same, cut out of its white ground)
//   · apocalypse2001_ruins.svg (the ruined city: the sets, the title, the covers)
//   music: audio/movies/moonchild7_theme.mp3 (the audition · The End) · synth "apocruins" (the opening) · "apoctitle" (the title)
//     · "apocromance" (Scene 9) · "apocdread" (the scream on the radio)
//   new here: title style "apocalypse" · sets ruins / emptybld / bldin / audition / bldback / bldout / bldfront
//   · fx pack ("pk-l" · "pk-r" · "pk-darting" · "pk-attack" · "pk-shot" · "pk-dead1" · "pk-fire-on" · "pk-lead" · "pk-burnlead" · "pk-blast" · "pk-flee" · "pk-close")
//     · poster ("poster-close" · scene.posterPic) · bottle ("arrow-in" · "bottle-hit") · jeep ("jeep-in" · "jeep-off")
//   · line meta profile { r, skill, stamp } (the audition profile card · "합격") · holds flamer / grenade · pace (the subtitles' reading speed)
const MC7_THEME = "audio/movies/moonchild7_theme.mp3", MC7_AUDITION = "audio/movies/moonchild7_audition.mp3"; // 🎤 the audition has its own theme song (admin-supplied)
const AP_FRONT = "images/movies/apocalypse2001_front.jpg", AP_TITLE = "images/movies/apocalypse2001_title.png", AP_TITLE_V = "images/movies/apocalypse2001_title_v.png",
    AP_BUNNY = "images/movies/apocalypse2001_bunny.png", AP_RUINS = "images/movies/apocalypse2001_ruins.svg";
const apocalypse2001 = () => {
    const P = n => findPid(n);
    const BONITA = "Bonita", CHROME = "Chrome, POWELL Leader", CH = "Chrome", JIM = "Jim", DOO = "Doo", PHOEBE = "Phoebe",
        T1 = "Trooper #1", T2 = "Trooper #2", VICTIM = "The First Victim", A1 = "POWELL Applicant #1", A2 = "POWELL Applicant #2";
    const DEAD = { expr: "dizzy", act: "dead", hold: "" };
    const PROF = { [DOO]: "Strong Fist", [JIM]: "Tolerance", [PHOEBE]: "Amazing Arrow Skill", [A2]: "없음", [BONITA]: "화염방사기 자격증", [A1]: "Sexy" };
    const prof = (r, o = {}) => ({ profile: { r, skill: PROF[r], ...o } });
    const PASS = r => prof(r, { stamp: "합격" });
    // the audition: Chrome at the table with one applicant at a time (the theme song plays on)
    const aud = (who, lines, o = {}) => ({ k: "scene", n: 4, place: "오디션 장소 · Melrose Ruins", sec: 12, bg: "audition", amb: ["wind"], who: [CH, who],
        cast: { [CH]: { expr: "cool", pose: "hips" }, [who]: { expr: "happy", ...(o.cast || {}) } }, lines, ...(o.scene || {}) });
    return {
        id: "m_apocalypse2001", builtin: true,
        en: "Moonchild 7: Apocalypse", ko: "아포칼립스 2001",
        brand: "spookies", nation: "MJ World", date: "2001-10-08", creator: "James", stock: { maps: 1, shops: 1, spread: true },
        // 📖 every subtitle: 1 second + 1 second per 5 letters (spaces not counted) · at least 2 seconds a line
        pace: { base: 1, cps: 5, min: 2 },
        // 💀 Body Count (in the order they die)
        bodyCount: [
            { r: VICTIM, scene: "Scene 2 · 빈 건물", how: "늑대인간들에게 쫓겨 빈 건물에 숨었다가 늑대인간 3마리에게 마구 할퀴어 사망.", shot: { bg: "emptybld" } },
            { r: JIM, scene: "Scene 7 · 건물 뒤쪽", how: "Phoebe의 화살 실력에 감탄하던 중 뒤에서 나타난 늑대인간 무리에게 사정없이 공격당해 사망.", shot: { bg: "bldback" } },
            { r: PHOEBE, scene: "Scene 8 · 건물 외곽", how: "늑대인간 한 마리를 화살로 쓰러뜨렸지만 앞뒤로 늑대인간 무리에게 포위당해 사망.", shot: { bg: "bldout" } },
            { r: DOO, scene: "Scene 9 · 건물 뒤쪽", how: "2조를 찾으러 건물 뒤쪽으로 갔다가 늑대인간에게 습격당함 (무전기로 비명만 들려옴).", off: true, shot: { bg: "bldback" } },
            { r: CHROME, scene: "Scene 10 · 건물 뒤쪽", how: "총알이 떨어진 채 Bonita에게 도망치라고 외치다 늑대인간 무리에게 습격당해 사망.", shot: { bg: "bldback" } }
        ],
        genres: ["공포", "액션"], rating: "emobu", stars: 7, quality: 1, lgbtq: false,
        cast: [
            { ko: "인생꼬인덩이", pid: P("인생꼬인덩이"), role: BONITA, part: "lead", nude: true },
            { ko: "뚜벅뚜벅곰", pid: P("뚜벅뚜벅곰"), role: CHROME, short: CH, part: "lead" },
            { ko: "온누리육각형", pid: P("온누리육각형"), role: JIM, part: "lead" },
            { ko: "칼리스토4호", pid: P("칼리스토4호"), role: DOO, part: "lead" },
            { ko: "괴츠", pid: P("괴츠"), role: PHOEBE, part: "lead" },
            { ko: "봄네모", pid: P("봄네모"), role: T1, part: "support" },
            { ko: "사이몬", pid: P("사이몬"), role: T2, part: "support" },
            { ko: "새앙쥐", pid: P("새앙쥐"), role: VICTIM, part: "support" },
            { ko: "나탈리래빗", pid: P("나탈리래빗"), role: A1, part: "support", nude: true },
            { ko: "칼리스토333호", pid: P("칼리스토333호"), role: A2, part: "support" }
        ],
        plot: "미래의 배경. 이미 폐허가 된 도시는 늑대인간들의 습격을 받아 인류들은 고통과 두려움에 떨고 있는 상태이다. 더 이상 이러한 상황을 눈 뜨고 지켜볼 수만은 없어, 특전 부대 POWELL 팀은 비밀병기 용사들로 팀을 꾸려 재앙에 대비하기 위해서 맞서기 시작한다. 미래 도시를 배경으로 벌어지는 긴장감 넘치는 액션 소용돌이!",
        tagline: "화끈한 액션 대작!!",
        music: "apoctitle",
        cover: {
            // 중간표지: the logo · "아포칼립스 2001" — the cover's own letters, one under another (big) · no English title
            //   · the still: the armoured bunny (Back VHS.jpg, cut out) in a round frame over the ruined city
            spine: { art: AP_TITLE_V, orb: { src: AP_BUNNY, bg: AP_RUINS }, bg: "linear-gradient(180deg, #05090c, #10222a 55%, #05090c)" },
            // 앞표지: the admin's picture (VHS.jpg — its Korean title big across, the English title small under it) · no logo · no cast · no plot · no promo
            front: { apoc: { src: AP_FRONT, bg: AP_RUINS }, bg: "#0b1a22" },
            // 뒷표지: the ruined city · the logo · the Korean title big across · Back VHS.jpg in the middle (a still tilted on each side)
            //   · "화끈한 액션 대작!!" under it · the plot · 제작년월일
            back: { apoc: { bg: AP_RUINS, art: AP_BUNNY, title: AP_TITLE, promo: "화끈한 액션 대작!!" }, stills: [
                { bg: "audition", who: [{ r: CH, expr: "cool", pose: "hips", hold: "gun" }, { r: BONITA, expr: "excited", pose: "both", hold: "flamer" }] },
                { bg: "bldback", who: [{ r: PHOEBE, expr: "angry", pose: "point", hold: "bow" }, { r: JIM, expr: "shock", pose: "shrug" }] }
            ] }
        },
        script: [
            { k: "brand", sec: 5 },
            // Scene 1 · 폐허된 도시 — a gloomy tune · the mouse runs from the wolves · into an empty building
            { k: "scene", n: 1, place: "폐허된 도시", music: "apocruins", sec: 22, bg: "ruins", fx: "pack", amb: ["wind"], who: [VICTIM],
                cast: { [VICTIM]: { expr: "scared", act: "run" } },
                lines: [
                    ["", "늑대인간들의 습격으로 폐허가 되어 버린 미래의 도시…", { sfx: "howl", sec: 3.2 }],
                    ["", "무너진 빌딩 사이로 한 남자가 정신없이 달린다.", { set: { [VICTIM]: { act: "run" } } }],
                    [VICTIM, "헉… 헉… 누가 좀 살려 줘요!!", { expr: "scared", act: "run" }],
                    ["", "크르르르… 그 뒤로 늑대인간 무리가 쫓아온다!", { add: "pk-l", sfx: ["growl", "howl"] }],
                    [VICTIM, "저, 저기 빈 건물이다…! 일단 숨자!", { expr: "sweat", pose: "point", act: "run" }],
                    ["", "남자는 허겁지겁 어느 빈 건물 안으로 뛰어 들어간다.", { sfx: "door", drop: "pk-l", set: { [VICTIM]: { gone: true } } }]] },
            // Scene 2 · 빈 건물 — something darts past behind him · three werewolves · claws, again and again · his scream → the title
            { k: "scene", n: 2, place: "빈 건물", sec: 36, bg: "emptybld", fx: "pack", amb: ["room"], who: [VICTIM],
                cast: { [VICTIM]: { expr: "sweat", act: "sneak" } },
                lines: [
                    ["", "허름한 빈 건물 안. 남자가 숨을 고르며 주위를 살핀다."],
                    [VICTIM, "휴… 여기까진 못 따라왔겠지…?", { expr: "sweat", set: { [VICTIM]: { act: "" } } }],
                    ["", "…그의 뒤로 무언가가 빠르게 휙 지나간다.", { add: "pk-darting", sfx: "whoosh" }],
                    [VICTIM, "…누, 누구야?! (뒤를 돌아본다)", { expr: "shock", pose: "shrug", drop: "pk-darting" }],
                    [VICTIM, "…아무것도 없잖아. 내가 너무 예민해졌나 봐.", { expr: "blank" }],
                    ["", "그 순간— 어둠 속에서 늑대인간 3마리가 모습을 드러낸다!", { add: "pk-l", sfx: ["growl", "sting"], flash: "red", set: { [VICTIM]: { expr: "scared" } } }],
                    [VICTIM, "으, 으아아… 오지 마…!!", { expr: "scared", act: "shake" }],
                    ["", "늑대인간들이 남자에게 달려들어 마구잡이로 할퀸다!", { add: "pk-attack", claw: true, sfx: ["slash", "growl"], set: { [VICTIM]: { expr: "scared", act: "shake" } } }],
                    ["", "촤악— 촤악—!", { claw: true, sfx: "slash", flash: "red" }],
                    ["", "할퀴고… 또 할퀸다!", { claw: true, sfx: ["slash", "growl"] }],
                    [VICTIM, "꺄아아아아아악!!!", { expr: "scared", act: "shake", sfx: "scream", claw: true, flash: "red" }],
                    ["", "…", { claw: true, sfx: "slash", light: "black", set: { [VICTIM]: DEAD } }]] },
            // 제목: the ruined city · an explosion · "Moonchild 7 / Apocalypse" · the Korean title flies in like a planet and settles under it
            { k: "title", sec: 12, style: "apocalypse", koImg: AP_TITLE, koAt: 4200, koSfx: "whoosh", music: "apoctitle", enLines: ["Moonchild 7", "Apocalypse"] },
            // 배우: only 인생꼬인덩이 · 뚜벅뚜벅곰
            { k: "cast", sec: 8, only: [BONITA, CHROME] },
            // Scene 3 · 건물 안 — Jim wanders · the poster (close-up, with Chrome) · he makes up his mind (no music)
            { k: "scene", n: 3, place: "건물 안", music: "stop", sec: 16, bg: "bldin", fx: "poster", posterPic: CH, amb: ["room"], who: [JIM],
                cast: { [JIM]: { expr: "sad", act: "sneak" } },
                lines: [
                    ["", "어느 건물 안. Jim이 이리저리 서성이고 있다."],
                    [JIM, "도시가 온통 늑대인간 천지로군… 어떻게 해야 하지.", { expr: "sad", set: { [JIM]: { act: "" } } }],
                    ["", "그때, 벽에 붙어 있는 포스터 한 장이 Jim의 눈에 들어온다.", { set: { [JIM]: { expr: "shock", pose: "point" } } }],
                    [JIM, "응…? 이게 뭐지?", { expr: "shock", pose: "point" }]] },
            { k: "scene", n: 3, place: "건물 안 · 클로즈업", sec: 16, bg: "bldin", fx: "poster", cls: "poster-close", posterPic: CH, amb: ["room"], who: [CH],
                cast: { [CH]: { expr: "cool", pose: "hips", hold: "gun" } },
                lines: [
                    ["", "'POWELL 지원 부대 모집' — 인류를 지킬 용사를 찾습니다!", { sfx: "sting" }],
                    ["", "포스터 속 POWELL의 리더 Chrome이 매서운 눈빛으로 노려보고 있다.", { set: { [CH]: { expr: "angry", pose: "point", hold: "gun" } } }],
                    ["", "오디션 장소: Melrose Ruins, 11450", {}]] },
            { k: "scene", n: 3, place: "건물 안", sec: 14, bg: "bldin", fx: "poster", posterPic: CH, amb: ["room"], who: [JIM],
                cast: { [JIM]: { expr: "blank", pose: "point" } },
                lines: [
                    [JIM, "POWELL 지원 부대라… 늑대 무리가 인류를 점령하는 꼴을 이대로 볼 수는 없지.", { expr: "angry", pose: "both" }],
                    [JIM, "좋아! 오디션 장으로 찾아가 보겠어!", { expr: "excited", pose: "point", act: "stomp" }]] },
            // Scene 4 · 오디션 장소 — the table · Chrome's welcome · Bonita late, out of breath (no music)
            { k: "scene", n: 4, place: "오디션 장소 · Melrose Ruins", sec: 50, bg: "audition", amb: ["wind"], who: [DOO, JIM, PHOEBE, CH, A1, A2, BONITA],
                cast: { [CH]: { expr: "cool", pose: "hips" }, [DOO]: { expr: "cool" }, [JIM]: { expr: "cool" }, [PHOEBE]: { expr: "smug", pose: "hips" }, [A1]: { expr: "wink", pose: "hips" }, [A2]: { expr: "blank" }, [BONITA]: { gone: true, expr: "sweat" } },
                lines: [
                    ["", "Melrose Ruins. 폐허 한가운데에 테이블 하나가 놓여 있다."],
                    ["", "테이블 중간에는 POWELL의 리더 Chrome이 앉아 있다."],
                    [CH, "모두 와 줘서 고맙다. 나는 POWELL의 리더, Chrome이다.", { expr: "cool", pose: "wave" }],
                    [CH, "지금 지구는 늑대인간들에게 점령당했다. 이제는 강한 인류가 나서야 할 때다.", { expr: "angry", pose: "point" }],
                    [CH, "여러분의 용기 있는 지원에 진심으로 감사드린다. 곧 오디션을 시작하겠다.", { expr: "cool", pose: "both" }],
                    [CH, "흠… Bonita 외에는 모든 지원자가 도착한 것 같군. 그럼 바로 시작하지.", { expr: "blank", pose: "shrug" }],
                    ["", "그때— 누군가 헐레벌떡 뛰어 들어온다!", { sfx: "whoosh", set: { [BONITA]: { gone: false, act: "run" } } }],
                    [BONITA, "헉… 헉… 늦어서 정말 죄송합니다!!", { expr: "sweat", pose: "both", act: "run", set: { [BONITA]: { act: "" } } }],
                    [CH, "…이제 모두 왔으니, 오디션을 시작하겠다.", { expr: "annoyed", pose: "hips" }]] },
            // · the audition (the theme song, played twice, then silence): Chrome and one applicant at a time, the profile card beside them
            aud(DOO, [
                ["", "♪ POWELL 오디션 시작!", { music: MC7_AUDITION + "#x2", ...prof(DOO) }],
                [DOO, "제 특기는 Strong Fist! 주먹 하나로 늑대도 때려눕힙니다!", { expr: "angry", pose: "both", act: "stomp", sfx: "punch" }],
                [CH, "(속삭이며) …괜찮군.", { expr: "smug" }]], { cast: { expr: "cool" } }),
            aud(JIM, [
                ["", "다음 지원자, Jim.", { ...prof(JIM) }],
                [JIM, "제 특기는 Tolerance! 어떤 고통도 참아 낼 수 있습니다.", { expr: "cool", pose: "hips" }],
                [CH, "강한 정신력을 갖춘 친구군.", { expr: "cool", pose: "point" }]], { cast: { expr: "cool" } }),
            aud(PHOEBE, [
                ["", "다음 지원자, Phoebe.", { ...prof(PHOEBE) }],
                [PHOEBE, "제 특기는 Amazing Arrow Skill이에요. 백발백중이죠!", { expr: "smug", pose: "hips", hold: "bow" }],
                [CH, "(속삭이며) 예쁜데…? 게다가 화살 스킬까지… 놓칠 수 없지.", { expr: "love" }]], { cast: { expr: "smug", hold: "bow" } }),
            aud(A2, [
                ["", "다음 지원자, POWELL Applicant #2.", { ...prof(A2) }],
                [A2, "저, 저는… 특기가… 딱히 없습니다…", { expr: "sweat", pose: "shrug" }],
                [CH, "이 친구는 별 볼 일 없군…", { expr: "annoyed", pose: "shrug" }]], { cast: { expr: "sweat" } }),
            aud(BONITA, [
                ["", "다음 지원자, Bonita.", { ...prof(BONITA) }],
                [BONITA, "제 특기는 화염방사기 자격증이에요!", { expr: "excited", pose: "both", hold: "flamer" }],
                [CH, "(속삭이며) 오디션에 늦은 친구라서 별로 뽑고 싶지 않은데…", { expr: "annoyed" }],
                [CH, "(속삭이며) 화염방사기를 다룰 줄 아니까 기회를 줘 볼까…?", { expr: "blank", pose: "shrug" }]], { cast: { expr: "happy", hold: "flamer" } }),
            aud(A1, [
                ["", "마지막 지원자. Chrome이 프로필을 확인한다…", { ...prof(A1, { close: true }), set: { [CH]: { expr: "blank", pose: "down" } } }],
                [CH, "…'Sexy'가 특기라구요…?", { expr: "shock", pose: "shrug" }],
                [A1, "후훗… 그럼 직접 보여 드릴게요.", { expr: "wink", pose: "hips", profile: null }],
                ["", "POWELL Applicant #1이 Chrome 앞에서 상의를 벗어 던진다!", { set: { [A1]: { nude: true, expr: "love", act: "sway" }, [CH]: { expr: "shock" } } }],
                [A1, "이거면 되지 않나요?♡", { expr: "wink", pose: "both", act: "sway" }],
                ["", "Chrome은 할 말을 잃고 고개를 절레절레 흔든다.", { set: { [CH]: { expr: "annoyed", pose: "shrug", act: "shake" } } }]], { cast: { expr: "wink", pose: "hips" }, scene: { sec: 18 } }),
            // Scene 5 · 오디션 장소 — the results: the profile again, "합격" stamped on it · Doo and Jim · Bonita and Phoebe · tonight (no music)
            { k: "scene", n: 5, place: "오디션 장소 · Melrose Ruins", music: "stop", sec: 70, bg: "audition", amb: ["wind"], who: [DOO, JIM, PHOEBE, CH, A1, A2, BONITA],
                cast: { [CH]: { expr: "cool", pose: "hips" }, [DOO]: { expr: "blank" }, [JIM]: { expr: "blank" }, [PHOEBE]: { expr: "smug", pose: "hips", hold: "bow" }, [A1]: { expr: "happy" }, [A2]: { expr: "sweat" }, [BONITA]: { expr: "sweat", hold: "flamer" } },
                lines: [
                    ["", "오디션이 모두 끝나고, 지원자들이 한자리에 모였다."],
                    [CH, "지금부터 합격자를 발표하겠다.", { expr: "cool", pose: "point" }],
                    [CH, "첫 번째 합격자… Doo!", { expr: "cool", pose: "point", to: DOO, ...PASS(DOO) }],
                    [DOO, "좋았어!!", { expr: "excited", pose: "both", act: "jump", set: { [DOO]: { expr: "happy" } } }],
                    [CH, "두 번째 합격자… Phoebe!", { expr: "cool", pose: "point", to: PHOEBE, ...PASS(PHOEBE) }],
                    [PHOEBE, "흥, 당연한 결과죠.", { expr: "smug", pose: "hips" }],
                    [CH, "세 번째 합격자… Jim!", { expr: "cool", pose: "point", to: JIM, ...PASS(JIM) }],
                    [JIM, "감사합니다! 최선을 다하겠습니다!", { expr: "excited", pose: "wave", set: { [JIM]: { expr: "happy" } } }],
                    [CH, "그리고 마지막 합격자는……", { expr: "blank", profile: null, sfx: "drum" }],
                    [CH, "…Bonita!", { expr: "smug", pose: "point", to: BONITA, ...PASS(BONITA), set: { [A1]: { expr: "sad" }, [A2]: { expr: "cry" } } }],
                    [BONITA, "꺄아~! 정말요?! 감사합니다!!", { expr: "excited", pose: "both", act: "jump", set: { [BONITA]: { expr: "happy" } } }],
                    [DOO, "합격 축하해! 난 Doo라고 해. 잘 부탁한다!", { expr: "happy", pose: "wave", to: JIM, profile: null }],
                    [JIM, "난 Jim이야. 우리 같이 힘을 합쳐서 늑대인간들을 무찌르자!", { expr: "excited", pose: "point", to: DOO }],
                    [BONITA, "안녕, Phoebe! 우리 앞으로 잘 지내 보자~", { expr: "happy", pose: "wave", to: PHOEBE }],
                    [PHOEBE, "흥… 늦게 온 주제에 안 뽑힐 줄 알았는데, 용케 뽑혔네?", { expr: "smug", pose: "hips", to: BONITA }],
                    [BONITA, "……", { expr: "annoyed" }],
                    [CH, "합격자들은 잘 들어라. 늑대인간들을 사냥하기 위해 오늘 밤, 빈 건물에서 모이도록!", { expr: "cool", pose: "point" }]] },
            // Scene 6 · 빈 건물 — the full moon outside · the team splits up (no music)
            { k: "scene", n: 6, place: "빈 건물 밖", sec: 7, bg: "bldout", fx: "moon", amb: ["wind"], who: [],
                lines: [
                    ["", "그날 밤. 폐허가 된 도시 위로 보름달이 떠오른다…", { sfx: "howl" }]] },
            { k: "scene", n: 6, place: "빈 건물", sec: 44, bg: "emptybld", amb: ["room"], who: [DOO, BONITA, CH, JIM, PHOEBE],
                cast: { [CH]: { expr: "cool", hold: "gun" }, [BONITA]: { expr: "cool", hold: "flamer" }, [DOO]: { expr: "cool" }, [JIM]: { expr: "cool", hold: "gun" }, [PHOEBE]: { expr: "smug", hold: "bow" } },
                lines: [
                    ["", "빈 건물 안. POWELL 대원들이 하나둘 집결한다."],
                    [CH, "모두 모였군. 지금부터 1조와 2조로 나누어 순찰한다.", { expr: "cool", pose: "point", hold: "gun" }],
                    [CH, "1조는 Doo와 Bonita. 2조는 Jim과 Phoebe다.", { expr: "cool", pose: "both" }],
                    [CH, "나는 1조에 합류하겠다. 2조는 무슨 문제가 생기면 즉시 무전기로 알려라.", { expr: "cool", hold: "radio", to: JIM }],
                    [JIM, "알겠습니다, 리더!", { expr: "cool", pose: "point", hold: "gun" }],
                    [PHOEBE, "걱정 마세요. 제 화살이 있으니까요.", { expr: "smug", pose: "hips", hold: "bow" }],
                    [CH, "좋다. 그럼 흩어져서 늑대인간들을 무찔러라!", { expr: "angry", pose: "both", hold: "gun" }],
                    ["", "1조와 2조는 서로 다른 방향으로 흩어진다.", { sfx: "whoosh", set: { [JIM]: { gone: true }, [PHOEBE]: { gone: true } } }]] },
            // Scene 7 · 건물 뒤쪽 — Phoebe shows off · the bottle (close-up) · the howl · the pack falls on Jim · she runs (no music)
            { k: "scene", n: 7, place: "건물 뒤쪽", sec: 26, bg: "bldback", fx: "pack", amb: ["crickets", "wind"], who: [JIM, PHOEBE],
                cast: { [JIM]: { expr: "blank", act: "sneak", hold: "gun" }, [PHOEBE]: { expr: "blank", act: "sneak", hold: "bow" } },
                lines: [
                    ["", "건물 뒤쪽. 2조 Jim과 Phoebe가 조심스럽게 순찰 중이다."],
                    [PHOEBE, "…분위기가 왠지 싸늘하네.", { expr: "blank", set: { [JIM]: { act: "" }, [PHOEBE]: { act: "" } } }],
                    [PHOEBE, "심심한데, 내 화살 실력 한번 보여 줄까?", { expr: "smug", pose: "hips", hold: "bow", to: JIM }],
                    [PHOEBE, "저기 건물 뒤에 있는 빈 술병 보이지? 내가 저걸 명중시켜 볼게.", { expr: "smug", pose: "point", hold: "bow" }]] },
            { k: "scene", n: 7, place: "건물 뒤쪽 · 클로즈업", sec: 6, bg: "bldback", fx: "bottle", amb: ["crickets"], who: [],
                lines: [
                    ["", "낡은 나무 상자 위에 놓인 빈 술병 하나…", {}]] },
            { k: "scene", n: 7, place: "건물 뒤쪽", sec: 9, bg: "bldback", fx: "pack", amb: ["crickets", "wind"], who: [JIM, PHOEBE],
                cast: { [JIM]: { expr: "shock", hold: "gun" }, [PHOEBE]: { expr: "smug", pose: "point", hold: "bow" } },
                lines: [
                    [JIM, "정말? 어디 한번 해 봐!", { expr: "excited", pose: "both", hold: "gun" }],
                    ["", "Phoebe가 화살을 꺼내 시위를 당긴다…", { set: { [PHOEBE]: { expr: "cool", pose: "point", hold: "bow" } } }]] },
            { k: "scene", n: 7, place: "건물 뒤쪽 · 클로즈업", sec: 9, bg: "bldback", fx: "bottle", amb: ["crickets"], who: [],
                lines: [
                    ["", "피융—!", { add: "arrow-in", sfx: "whoosh" }],
                    ["", "쨍그랑!! 화살이 술병을 정확히 꿰뚫는다!", { add: "bottle-hit", sfx: ["pop", "slash"], flash: true }]] },
            { k: "scene", n: 7, place: "건물 뒤쪽", sec: 40, bg: "bldback", fx: "pack", amb: ["crickets", "wind"], who: [JIM, PHOEBE],
                cast: { [JIM]: { expr: "excited", hold: "gun" }, [PHOEBE]: { expr: "smug", pose: "hips", hold: "bow" } },
                lines: [
                    [JIM, "우와…! 대단한데? 정말 백발백중이야!", { expr: "excited", pose: "both", act: "hop", hold: "gun" }],
                    [PHOEBE, "흥, 이 정도쯤이야.", { expr: "smug", pose: "hips", hold: "bow" }],
                    ["", "아우우우우— 어디선가 늑대 울음소리가 들려온다.", { sfx: "howl" }],
                    [PHOEBE, "…Jim, 방금 뭔가 못 들었어?", { expr: "shock", hold: "bow", to: JIM }],
                    [JIM, "응? 아무것도 못 들었는데…", { expr: "blank", pose: "shrug", hold: "gun" }],
                    ["", "그때— Jim의 뒤로 늑대인간 무리가 나타난다!", { add: "pk-l", sfx: ["growl", "sting"], flash: "red", set: { [PHOEBE]: { expr: "scared" } } }],
                    ["", "늑대인간들이 Jim을 사정없이 공격한다!", { add: "pk-attack", claw: true, sfx: ["slash", "growl"], set: { [JIM]: { expr: "scared", act: "shake", hold: "" } } }],
                    [JIM, "으아아아악!!!", { expr: "scared", act: "shake", sfx: "scream", claw: true, flash: "red" }],
                    ["", "…", { claw: true, sfx: "slash", set: { [JIM]: DEAD } }],
                    [PHOEBE, "꺄아아아아악!!!", { expr: "scared", pose: "both", act: "shake", sfx: "scream" }],
                    ["", "Phoebe는 비명을 지르며 건물 뒤쪽을 빠져나와 도망친다.", { set: { [PHOEBE]: { act: "run", expr: "cry", gone: true } } }]] },
            // Scene 8 · 건물 외곽 — three behind her · one arrow, one wolf down (close-up) · three more in front · surrounded (no music)
            { k: "scene", n: 8, place: "건물 외곽", sec: 18, bg: "bldout", fx: "pack", amb: ["wind"], who: [PHOEBE],
                cast: { [PHOEBE]: { expr: "cry", act: "run", hold: "bow" } },
                lines: [
                    ["", "울면서 정신없이 도망치는 Phoebe."],
                    ["", "그 뒤로 늑대인간 3마리가 무섭게 쫓아온다!", { add: "pk-l", sfx: "growl" }],
                    [PHOEBE, "흐윽… 오지 마…! 오지 말라고!!", { expr: "cry", act: "run", hold: "bow" }],
                    ["", "Phoebe가 뒤돌아 화살을 당긴다!", { set: { [PHOEBE]: { act: "", pose: "point", hold: "bow", expr: "angry" } } }]] },
            { k: "scene", n: 8, place: "건물 외곽 · 클로즈업", sec: 8, bg: "bldout", fx: "pack", cls: "pk-l pk-close", amb: ["wind"], who: [],
                lines: [
                    ["", "피융— 퍽!", { add: "pk-shot", sfx: ["whoosh", "punch"] }],
                    ["", "화살이 늑대인간 한 마리를 정확히 꿰뚫는다!", { add: "pk-dead1", sfx: "growl", flash: "red" }]] },
            { k: "scene", n: 8, place: "건물 외곽", sec: 24, bg: "bldout", fx: "pack", cls: "pk-l pk-dead1", amb: ["wind"], who: [PHOEBE],
                cast: { [PHOEBE]: { expr: "sweat", pose: "point", hold: "bow" } },
                lines: [
                    [PHOEBE, "해, 해냈다…!", { expr: "sweat", hold: "bow" }],
                    ["", "하지만— 그녀의 앞에 또 다른 늑대인간 3마리가 나타난다!", { add: "pk-r", sfx: ["growl", "sting"], flash: "red", set: { [PHOEBE]: { expr: "scared" } } }],
                    [PHOEBE, "아… 안 돼…", { expr: "scared", act: "shake", hold: "bow" }],
                    ["", "앞뒤로 늑대인간 무리에게 포위당한 Phoebe…", { add: "pk-attack", sfx: "growl" }],
                    [PHOEBE, "꺄아아아아악!!!", { expr: "scared", act: "shake", sfx: "scream", claw: true, flash: "red" }],
                    ["", "…", { claw: true, sfx: "slash", light: "black", set: { [PHOEBE]: DEAD } }]] },
            // Scene 9 · 건물 앞쪽 — no answer from team 2 · Doo goes to look · Bonita's licence · the romance (romantic music) · Doo's scream on the radio
            { k: "scene", n: 9, place: "건물 앞쪽", sec: 60, bg: "bldfront", amb: ["crickets"], who: [CH, DOO, BONITA],
                cast: { [CH]: { expr: "cool", hold: "radio" }, [DOO]: { expr: "cool" }, [BONITA]: { expr: "cool", hold: "flamer" } },
                lines: [
                    [CH, "2조, 여기는 Chrome. 어떻게 되어 가나…?", { expr: "cool", hold: "radio" }],
                    ["", "치지직…… 무전기에서는 아무 응답이 없다.", { sfx: "tvoff" }],
                    [CH, "2조! 응답하라! …이상하군.", { expr: "sweat", hold: "radio" }],
                    [CH, "Doo, 2조가 걱정된다. 건물 뒤쪽으로 가 보고 상황을 무전으로 전해 줘.", { expr: "cool", pose: "point", hold: "radio", to: DOO }],
                    [DOO, "알겠습니다! 금방 다녀오죠.", { expr: "cool", pose: "point" }],
                    ["", "Doo가 건물 뒤쪽으로 사라진다.", { set: { [DOO]: { act: "run", gone: true } } }],
                    [CH, "그런데 Bonita, 화염방사기 자격은 어떻게 취득한 거지?", { expr: "happy", hold: "gun", to: BONITA }],
                    [BONITA, "어렸을 때부터 늑대인간들로부터 저를 보호하기 위해 익혔어요.", { expr: "cool", hold: "flamer" }],
                    [BONITA, "이 화염방사기만 있으면 늑대인간 따위 하나도 무섭지 않아요!", { expr: "excited", pose: "both", hold: "flamer" }],
                    [CH, "사실… 오디션에 늦어서 선입견을 갖고 봤었는데…", { expr: "shy", hold: "gun" }],
                    [CH, "알고 보니 굉장히 씩씩하고 매력적인 여성이군.", { expr: "love", to: BONITA }],
                    [BONITA, "어머… 사실 저도 처음부터 리더님께 관심이 있었어요…", { expr: "shy", to: CH }]] },
            { k: "scene", n: 9, place: "건물 앞쪽", music: "apocromance", sec: 22, bg: "bldfront", fx: "hearts", amb: ["crickets"], who: [CH, BONITA],
                cast: { [CH]: { expr: "love" }, [BONITA]: { expr: "shy" } },
                lines: [
                    ["", "♪ 로맨틱한 음악이 흐르고…"],
                    ["", "Chrome이 Bonita에게 다가가 입을 맞춘다.", { sfx: "kiss", set: { [CH]: { act: "kiss", expr: "love" }, [BONITA]: { act: "kiss", expr: "love" } } }],
                    ["", "Chrome이 상의를 벗어 던진다.", { set: { [CH]: { nude: true, act: "", expr: "love" } } }],
                    ["", "Bonita 또한 상의를 벗고… 두 사람은 사랑을 나누기 시작한다.", { set: { [BONITA]: { nude: true, act: "sway", expr: "love" }, [CH]: { act: "sway" } } }]] },
            { k: "scene", n: 9, place: "건물 앞쪽", sec: 20, bg: "bldfront", amb: ["crickets"], who: [CH, BONITA],
                cast: { [CH]: { nude: true, expr: "love", act: "sway" }, [BONITA]: { nude: true, expr: "love", act: "sway" } },
                lines: [
                    ["", "치지직—!! 그때, 무전기에서 Doo의 비명 소리가 터져 나온다!", { music: "apocdread", sfx: ["tvoff", "scream"], flash: "red", pop: { e: "📻", at: CH }, set: { [CH]: { act: "", expr: "shock" }, [BONITA]: { act: "", expr: "scared" } } }],
                    [CH, "Doo!! 무슨 일이 벌어진 거야?!", { expr: "shock", pose: "shrug", hold: "radio" }],
                    ["", "Chrome과 Bonita는 서둘러 옷을 다시 입는다.", { set: { [CH]: { nude: false, expr: "angry", hold: "gun" }, [BONITA]: { nude: false, expr: "scared", hold: "flamer" } } }],
                    [CH, "건물 뒤쪽이다. 어서 가 보자!", { expr: "angry", pose: "point", hold: "gun", act: "run" }]] },
            // Scene 10 · 건물 뒤쪽 — nobody answers · Doo's body · three wolves · the gun and the flamethrower · Chrome falls
            //   · the last grenade · the red-eyed leader · fire won't stop him · the grenade does · the pack runs (no music)
            { k: "scene", n: 10, place: "건물 뒤쪽", music: "stop", sec: 70, bg: "bldback", fx: "pack", amb: ["wind"], who: [BONITA, DOO, CH],
                cast: { [CH]: { expr: "sweat", hold: "gun", act: "sneak" }, [DOO]: { ...DEAD, hid: true }, [BONITA]: { expr: "scared", hold: "flamer", act: "sneak" } },
                lines: [
                    [CH, "Doo! Jim! Phoebe! 어디 있나?!", { expr: "shock", pose: "point", hold: "gun", set: { [CH]: { act: "" }, [BONITA]: { act: "" } } }],
                    [BONITA, "다들 대답 좀 해 봐요!!", { expr: "scared", pose: "both", hold: "flamer" }],
                    ["", "…아무도 대답하지 않는다.", { sfx: "howl" }],
                    ["", "그때, Bonita가 바닥에 쓰러져 있는 무언가를 발견한다.", { sfx: "sting", set: { [DOO]: { hid: false } } }],
                    [BONITA, "꺄악…! Doo예요…! 늑대인간에게 습격당한 것 같아요…", { expr: "scared", pose: "shrug", hold: "flamer" }],
                    [CH, "젠장… Doo…!", { expr: "sad", hold: "gun" }],
                    ["", "그 순간— 뒤에서 늑대인간 3마리가 쫓아온다!", { add: "pk-r", sfx: ["growl", "sting"], flash: "red", set: { [BONITA]: { expr: "scared" } } }],
                    [CH, "물러서, Bonita!! 이거나 먹어라!!", { expr: "angry", pose: "point", hold: "gun", sfx: "burst" }],
                    ["", "타타타타탕!!", { sfx: ["burst", "shot"], flash: true }],
                    [CH, "여긴 내가 막을 테니 어서 도망쳐!!", { expr: "angry", pose: "point", hold: "gun", to: BONITA }],
                    [BONITA, "싫어요! 당신을 내버려 두고 도망칠 수는 없어요!", { expr: "angry", pose: "both", hold: "flamer" }],
                    ["", "Bonita가 화염방사기를 꺼내 늑대인간들에게 커다란 불길을 뿜어 댄다!", { add: "pk-fire-on", sfx: ["hiss", "growl"], flash: true, set: { [BONITA]: { expr: "angry", pose: "point", hold: "flamer" } } }],
                    ["", "크아아앙—! 늑대인간들이 불길에 휩싸여 몸부림친다!", { sfx: ["growl", "hiss"] }],
                    ["", "하지만 늑대인간 무리가 끝도 없이 몰려온다!", { drop: "pk-fire-on", add: "pk-attack", sfx: ["growl", "howl"] }],
                    [CH, "끝도 없이 몰려오는군…!", { expr: "angry", hold: "gun", sfx: "burst", flash: true }],
                    ["", "탕! 탕!…… 철컥. 철컥.", { sfx: ["shot", "switch"] }],
                    [CH, "젠장, 총알이 떨어졌어…!", { expr: "sweat", pose: "shrug", hold: "gun" }],
                    [CH, "Bonita… 제발… 도망가!!", { expr: "scared", pose: "both", to: BONITA }],
                    ["", "늑대인간 무리가 Chrome에게 한꺼번에 달려든다!", { claw: true, sfx: ["slash", "growl", "scream"], flash: "red", set: { [CH]: { expr: "scared", act: "shake", hold: "" } } }],
                    ["", "…", { claw: true, sfx: "slash", set: { [CH]: DEAD } }],
                    [BONITA, "안 돼!!! Chrome!!!", { expr: "cry", pose: "both", act: "shake", sfx: "sob" }]] },
            { k: "scene", n: 10, place: "건물 뒤쪽", sec: 64, bg: "bldback", fx: "pack", cls: "pk-l pk-r pk-far", amb: ["wind"], who: [BONITA, CH, DOO],
                cast: { [CH]: DEAD, [DOO]: DEAD, [BONITA]: { expr: "cry", hold: "flamer" } },
                lines: [
                    [BONITA, "흑… 흐윽… Chrome…", { expr: "cry", hold: "flamer", sfx: "sob" }],
                    ["", "그때, Chrome의 조끼에서 무언가가 굴러 나온다… 최후의 수류탄!", { pop: { e: "💣", at: CH } }],
                    [BONITA, "…이걸로 끝장을 내 주겠어.", { expr: "angry", hold: "flamer", pop: { e: "💣", at: BONITA } }],
                    ["", "크르르르릉…… 늑대인간 무리 뒤에서 거대한 늑대인간이 모습을 드러낸다.", { add: "pk-lead", sfx: ["growl", "sting"], flash: "red", set: { [BONITA]: { expr: "shock" } } }],
                    ["", "어둠 속에서 번뜩이는… 붉은 눈.", { sfx: "growl" }],
                    [BONITA, "붉은 눈…! 저 녀석이 리더야!", { expr: "shock", pose: "point", hold: "flamer" }],
                    [BONITA, "(어릴 때 들었어… 늑대인간들은 리더가 당하면 나머지 무리도 모두 도망간다고…!)", { expr: "angry", hold: "flamer" }],
                    [BONITA, "이거나 먹어라!!!", { expr: "angry", pose: "point", hold: "flamer", add: "pk-burnlead", sfx: "hiss", flash: true }],
                    ["", "화르르륵—! 하지만 늑대인간 리더는 불길 속에서도 꿈쩍도 하지 않는다!", { sfx: ["hiss", "growl"] }],
                    ["", "리더가 거대한 발톱을 치켜들고 Bonita에게 다가온다…!", { drop: "pk-burnlead", sfx: "growl", set: { [BONITA]: { expr: "scared", act: "shake" } } }],
                    [BONITA, "…지금이야!!", { expr: "angry", pose: "point", hold: "grenade", act: "", sfx: "throw", pop: { e: "💣", at: BONITA, fly: true } }],
                    ["", "콰과광—!!!", { add: "pk-blast", sfx: ["boom", "growl"], flash: true }],
                    ["", "늑대인간 리더가 쓰러진다…", { sfx: "howl" }],
                    ["", "죽은 리더를 본 늑대인간들이 겁에 질려 모두 도망친다!", { add: "pk-flee", sfx: "growl", set: { [BONITA]: { expr: "shock", act: "", hold: "flamer" } } }],
                    [BONITA, "하아… 하아… 끝났어…", { expr: "sweat", pose: "shrug", hold: "flamer" }],
                    ["", "Bonita는 다친 몸을 이끌고 건물 밖으로 빠져나간다.", { set: { [BONITA]: { act: "sneak", expr: "sad", gone: true } } }]] },
            // Scene 11 · 건물 외곽 — the troopers · the news · the jeep · Bonita swears revenge and gets in (no music)
            { k: "scene", n: 11, place: "건물 외곽", sec: 56, bg: "bldout", fx: "jeep", amb: ["wind"], who: [T1, BONITA, T2],
                cast: { [T1]: { expr: "cool", hold: "gun" }, [T2]: { expr: "cool", hold: "gun" }, [BONITA]: { gone: true, expr: "sad", hold: "flamer" } },
                lines: [
                    ["", "건물 외곽. Trooper #1과 #2가 이미 도착해 있다."],
                    ["", "그때 Bonita가 비틀거리며 걸어 나온다.", { set: { [BONITA]: { gone: false, act: "sneak" } } }],
                    [T1, "괜찮습니까?! 나머지 POWELL 대원들은 어디 있습니까?", { expr: "shock", pose: "point", to: BONITA, set: { [BONITA]: { act: "" } } }],
                    [BONITA, "Chrome과 Doo는… 늑대인간들에게 죽었어요…", { expr: "sad", hold: "flamer" }],
                    [T1, "건물 다른 편에서 Phoebe와 Jim의 시신을 발견했습니다… 모두 죽은 것 같군요.", { expr: "sad", hold: "gun" }],
                    [BONITA, "…모두들, 편히 잠드세요. 당신들의 희생을 절대 잊지 않을게요.", { expr: "cry", sfx: "sob" }],
                    [T2, "많이 다치셨군요. 병원까지 모셔다 드리겠습니다. 차에 타시죠.", { expr: "happy", pose: "point", to: BONITA }],
                    ["", "부르릉— 차 한 대가 도착한다.", { add: "jeep-in", sfx: "engine" }],
                    [BONITA, "늑대인간들… 반드시 복수해 주겠어.", { expr: "angry", pose: "both", hold: "flamer" }],
                    ["", "Bonita가 차에 올라탄다…", { set: { [BONITA]: { gone: true }, [T1]: { gone: true }, [T2]: { gone: true } } }],
                    ["", "부르르릉—", { add: "jeep-off", sfx: "engine" }]] },
            { k: "end", sec: 10, text: "The End", fade: "ruins", music: MC7_THEME },
            { k: "credits", sec: 14, parts: ["lead", "support"] }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 열정남녀 (Night Of The Bells · Adult Films · James)
//   title: { style: "curtain" } — the shower running behind a drawn curtain, the English title's silhouette through it · the curtain opens · the Korean title comes and goes
//   music: bellstitle · bellslove (the wedding bed) · bellsshower · bellsclub (The Secrets) · bellsnight (the three of them) — scenes 2 · 3 have none
//   set: secrets (The Secrets — a secret club: neon sign, light beams, a dance floor) · nudity in two steps: set nude: true (상체), then nude: "full" (하체)
//   subtitles: every line ≥ 1s + 1s per 5 characters (spaces not counted), never under 2s — each line carries its own sec (PL), the scene is their sum
//   cover: images/movies/passion_front.jpg (1333×2000 — the poster; its Korean title has a typo "열정납녀", so the Korean title is drawn anew)
//     spine { neonTitle } (熱情男女 in red neon + the Korean title small + the two women as the still) · front { passion } (the picture down to the women's waist, cream paper under it) · back { passion }
const PL_PIC = "images/movies/passion_front.jpg", PL_SIZE = [1333, 2000];
const passionLovers = () => {
    const P = n => findPid(n);
    const JASON = "Jason", BELL = "Bell", ZUKI = "Zuki", MEMBER = "The Secrets Member", MA = "Member A", MB = "Member B";
    // a line that stays up 1s + 1s per 5 characters (spaces not counted), at least 2s · a scene as long as its lines
    const PL = (who, text, meta = {}) => [who, text, { sec: Math.max(2, Math.round((1 + text.replace(/\s+/g, "").length / 5) * 10) / 10), ...meta }];
    const SEC = lines => Math.ceil(lines.reduce((a, l) => a + l[2].sec, 0));
    const TOP = { nude: true }, ALL = { nude: "full" };
    // Scene 1 · 신혼방 — making love · his top, her top · then the rest
    const S1 = [
        PL("", "이제 막 신혼을 즐기는 Jason과 Bell. 은은한 불빛 아래 사랑을 나눈다.", { set: { [JASON]: { act: "kiss" }, [BELL]: { act: "kiss" } } }),
        PL("", "Jason이 셔츠를 벗고, Bell도 수줍게 윗옷을 벗는다.", { sfx: "whoosh", set: { [JASON]: { ...TOP, act: "" }, [BELL]: { ...TOP, act: "", expr: "love" } } }),
        PL("", "이윽고 남은 옷까지 모두 벗어 던지는 두 사람.", { sfx: "whoosh", set: { [JASON]: ALL, [BELL]: ALL } }),
        PL(BELL, "사랑해, Jason…", { expr: "love", act: "kiss", to: JASON, sfx: "kiss" }),
        PL(JASON, "나도 사랑해, Bell.", { expr: "love", act: "kiss", to: BELL })];
    // Scene 2 · 방 — Bell off to work · Jason does the laundry · strange panties in the wardrobe
    const S2 = [
        PL(BELL, "자기야, 나 출근할게!", { expr: "happy", pose: "wave", hold: "bag" }),
        PL(JASON, "잘 다녀와~ 빨래는 내가 해 놓을게.", { expr: "happy", pose: "wave", to: BELL }),
        PL("", "옷장을 뒤적이던 Jason의 손에… 처음 보는 여자 팬티가 걸려 나온다.", { sfx: "pop", pop: { e: "🩲", at: JASON }, set: { [BELL]: { gone: true }, [JASON]: { hold: "undies", expr: "shock" } } }),
        PL(JASON, "Bell은 이런 속옷 잘 안 입는데… 언제 산 거지?", { expr: "sweat", hold: "undies" })];
    // Scene 3 · 거실 — home from work · "new underwear?" · "nothing much" · the shower
    const S3 = [
        PL("", "저녁, 퇴근한 Bell이 집으로 돌아온다.", { sfx: "door", set: { [BELL]: { gone: false } } }),
        PL(JASON, "왔어? 오늘 하루 어땠어?", { expr: "happy", pose: "wave", to: BELL }),
        PL(JASON, "참, 옷장에 처음 보는 속옷이 있던데… 새로 산 거야?", { expr: "blank", hold: "undies" }),
        PL(BELL, "아, 그거? 별거 아니야. 나 샤워하고 올게~", { expr: "smug", pose: "shrug" }),
        PL("", "서둘러 욕실로 들어가는 Bell. Jason은 고개를 갸웃한다.", { set: { [BELL]: { gone: true }, [JASON]: { expr: "sweat", hold: "" } } })];
    // Scene 4 · 샤워실 — her top · then the rest · humming under the water
    const S4 = [
        PL("", "따뜻한 물줄기 아래, Bell이 천천히 윗옷을 벗는다.", { set: { [BELL]: TOP } }),
        PL("", "이어서 남은 옷까지 벗고, 샤워기 아래로 들어간다.", { set: { [BELL]: { ...ALL, act: "sway" } } }),
        PL(BELL, "(흥얼흥얼) 음~ 기분 좋다~", { expr: "love", act: "sway" })];
    // Scene 5 · 방 — her phone on the bed · the message from The Secrets · he'll go and see
    const S5 = [
        PL("", "그때, 침대 위 Bell의 휴대폰에 문자가 도착한다.", { sfx: "ring", pop: { e: "📱", at: JASON }, set: { [JASON]: { hold: "phone", expr: "shock" } } }),
        PL("", "📱 'The Secrets 방문을 환영합니다, 또 방문하세요! 주소: Luvell St, 100078'", { sfx: "pop", pop: { e: "💬", at: JASON } }),
        PL(JASON, "The Secrets…? 처음 듣는 곳인데.", { expr: "sweat", hold: "phone" }),
        PL(JASON, "(속으로) 이 주소… 내가 직접 가 봐야겠어.", { expr: "angry", hold: "phone" })];
    // Scene 6 · Luvell St 100078 — a black door with no sign
    const S6A = [
        PL("", "며칠 뒤 밤, Luvell St 100078. 간판도 없는 검은 문 하나.", { sfx: "door" }),
        PL(JASON, "여기가… The Secrets?", { expr: "sweat" })];
    // Scene 6 · The Secrets — two naked members dancing · Bell and Zuki in each other's arms · he leaves
    const S6B = [
        PL("", "안으로 들어서자, 발가벗은 두 회원이 몸을 맞대고 춤을 추고 있다.", { set: { [MA]: { act: "dance" }, [MB]: { act: "dance" } } }),
        PL(JASON, "세, 세상에… 여긴 대체 뭐 하는 곳이야?", { expr: "shock", act: "shake" }),
        PL("", "그리고 구석에서… 발가벗은 채 Zuki와 뜨겁게 끌어안은 Bell.", { sfx: "kiss", set: { [BELL]: { gone: false, act: "kiss" }, [ZUKI]: { gone: false, act: "kiss" } } }),
        PL(JASON, "……Bell?", { expr: "sad", music: "stop" }),
        PL("", "Jason은 아무 말도 하지 못한 채 클럽을 빠져나온다.", { set: { [JASON]: { expr: "cry", act: "run" } } })];
    // Scene 7 · 하우스 — the truth · she won't give him up · a threesome? · he says yes
    const S7A = [
        PL(BELL, "Jason, 솔직히 말할게. 사실 난… 여자랑 있을 때 더 설레.", { expr: "sad", to: JASON }),
        PL(BELL, "그래도 당신을 포기하고 싶지 않아.", { expr: "love", to: JASON }),
        PL(BELL, "그러니까… 우리 셋이 함께 하는 건 어때?", { expr: "smug", pose: "point" }),
        PL(JASON, "셋이서…?!", { expr: "shock", act: "shake" }),
        PL("", "깊은 고민에 빠진 Jason…", { set: { [JASON]: { expr: "blank" } } }),
        PL(JASON, "……좋아. 당신 뜻을 받아들일게.", { expr: "sweat", to: BELL })];
    // Scene 7 · 그날 밤 — Bell and Zuki at the door · tops off · then the rest · a dizzy, romantic night
    const S7B = [
        PL("", "그날 밤, Bell과 Zuki가 함께 집에 찾아온다.", { sfx: "door", set: { [BELL]: { gone: false }, [ZUKI]: { gone: false } } }),
        PL(ZUKI, "안녕, Jason. 오늘 밤 잘 부탁해~", { expr: "wink", pose: "wave", to: JASON }),
        PL("", "섹시한 음악 속에서, 세 사람은 서로의 윗옷을 벗긴다.", { music: "bellsnight", sfx: "whoosh", set: { [JASON]: TOP, [BELL]: TOP, [ZUKI]: TOP } }),
        PL("", "이어서 아래옷까지… 아찔하고 로맨틱한 밤이 깊어 간다.", { sfx: "kiss", set: { [JASON]: { ...ALL, act: "kiss", expr: "love" }, [BELL]: { ...ALL, act: "kiss", expr: "love" }, [ZUKI]: { ...ALL, act: "kiss", expr: "love" } } })];
    return {
        id: "m_passion_lovers", builtin: true,
        en: "Night Of The Bells", ko: "열정남녀",
        brand: "adultfilms", nation: "Dung Town", date: "1033-11-13", creator: "James", stock: { maps: 8, shops: 8, spread: true }, bodyCount: [],
        genres: ["드라마"], rating: "hyhg", stars: 5, quality: 2, lgbtq: true,
        cast: [
            { ko: "제이미쿠츠", pid: P("제이미쿠츠"), role: JASON, part: "lead", nude: true },
            { ko: "팥쥐", pid: 619, role: BELL, part: "lead", nude: true },   // two players are named 팥쥐: #619 (Human) is Bell
            { ko: "트릴리아몬트", pid: P("트릴리아몬트"), role: ZUKI, part: "lead", nude: true },
            { ko: "페이페이린", pid: P("페이페이린"), role: MEMBER, short: MA, part: "support", nude: true },
            { ko: "미라지댕이", pid: P("미라지댕이"), role: MEMBER, short: MB, part: "support", nude: true }
        ],
        plot: "이제 막 신혼을 즐기는 Jason은 어느 날 아내 Bell의 옷장에서 평소 아내가 입지 않는 속옷을 발견하게 된다. Jason은 새로 산 속옷이냐고 묻자 Bell은 별거 아닌 듯이 넘어간다. 의구심을 품던 Jason은 Bell의 핸드폰에서 낯선 여성으로부터 온 문자를 확인하게 되는데......",
        tagline: "음모와 섹스가 뒤얽힌 The Secrets 클럽에 당신을 초대합니다!",
        music: "bellstitle",
        cover: {
            // 중간표지: the logo · 熱情男女 in a red neon sign, one letter under another · the Korean title small in yellow dots beside it · the still: the two women from the poster
            spine: { font: "passion", sub: "none", bg: "linear-gradient(180deg, #0b1036, #2e1065 55%, #831843)", neonTitle: "熱情男女", picStill: { src: PL_PIC, size: PL_SIZE, box: [0.1, 0.16, 0.72, 0.52] } },
            // 앞표지: the poster — its picture cut at the women's waist, the cream paper rising up to there · the 漢字 title · the Korean title (typo fixed) in dots · the 띠
            front: { bg: "#fbf7e2", passion: { src: PL_PIC, size: PL_SIZE, art: [0, 0.06, 1, 0.62], hanja: [0.045, 0.705, 0.965, 0.905] } },
            // 뒷표지: the logo · the English title big in a sultry script · 2 stills · the plot · 제작년월일 · the promo line at the foot · the 띠
            back: { passion: true, stills: [
                { bg: "bedroom", mosaic: true, who: [{ r: JASON, expr: "love", nude: true }, { r: BELL, expr: "love", nude: true }] },
                { bg: "secrets", mosaic: true, who: [{ r: BELL, expr: "love", nude: true }, { r: ZUKI, expr: "wink", nude: true }] }] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 13, style: "curtain", music: "bellstitle", amb: ["water"], koAt: 7200 },
            { k: "cast", sec: 12, parts: ["lead", "support"] },
            { k: "scene", n: 1, place: "신혼방", music: "bellslove", sec: SEC(S1), bg: "bedroom", dark: true, who: [JASON, BELL],
                cast: { [JASON]: { expr: "love" }, [BELL]: { expr: "love" } }, lines: S1 },
            { k: "scene", n: 2, place: "방", music: "stop", sec: SEC(S2), bg: "bedroom", who: [JASON, BELL],
                cast: { [JASON]: { expr: "happy" }, [BELL]: { expr: "happy", hold: "bag" } }, lines: S2 },
            { k: "scene", n: 3, place: "거실", music: "stop", sec: SEC(S3), bg: "livingroom", who: [JASON, BELL],
                cast: { [JASON]: { expr: "happy" }, [BELL]: { expr: "sad", hold: "bag", gone: true } }, lines: S3 },
            { k: "scene", n: 4, place: "샤워실", music: "bellsshower", sec: SEC(S4), bg: "shower", amb: ["water"], who: [BELL],
                cast: { [BELL]: { expr: "love" } }, lines: S4 },
            { k: "scene", n: 5, place: "방", music: "tense", sec: SEC(S5), bg: "bedroom", who: [JASON],
                cast: { [JASON]: { expr: "blank" } }, lines: S5 },
            { k: "scene", n: 6, place: "Luvell St, 100078", music: "stop", sec: SEC(S6A), bg: "night", dark: true, who: [JASON],
                cast: { [JASON]: { expr: "sweat" } }, lines: S6A },
            { k: "scene", n: 6, place: "The Secrets", music: "bellsclub", sec: SEC(S6B), bg: "secrets", amb: ["chatter"], who: [JASON, MA, MB, BELL, ZUKI], fullNude: [MA, MB, BELL, ZUKI],
                cast: { [JASON]: { expr: "shock" }, [MA]: { expr: "wink", pose: "both", act: "dance" }, [MB]: { expr: "love", pose: "both", act: "dance" }, [BELL]: { expr: "love", gone: true }, [ZUKI]: { expr: "love", gone: true } }, lines: S6B },
            { k: "scene", n: 7, place: "하우스", music: "stop", sec: SEC(S7A), bg: "house", who: [JASON, BELL],
                cast: { [JASON]: { expr: "sad" }, [BELL]: { expr: "sad" } }, lines: S7A },
            { k: "scene", n: 7, place: "하우스 · 그날 밤", music: "bellsshower", sec: SEC(S7B), bg: "house", dark: true, who: [JASON, BELL, ZUKI],
                cast: { [JASON]: { expr: "sweat" }, [BELL]: { expr: "love", gone: true }, [ZUKI]: { expr: "wink", gone: true } }, lines: S7B },
            { k: "end", sec: 6, text: "The End", music: "bellsnight" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 악마의 요정 롤프 (Rolf · B-Movie Entertainment · Dylan)
//   an evil little imp of a fairy wakes in an empty lot — before dawn he must grant someone's wish, or sleep again: he "grants" them all to death
//   title: { style: "rolf" } — a gloomy night, crickets, red smears appear · the English title typed out in a typewriter face, dripping blood
//   music: rolftitle · rolfwake · rolfcar · rolfrock (the party) · rolflove · rolfwish · rolfswell · rolfcards · rolfquiet · rolfdawn (scenes 3 · 5 · 11 · 12 have none)
//   sets: lot · waterway (+ fx porsche) · porsche (+ fx drive) · livingroom (+ fx rock / mirror) · garden · bedroom · basement (+ fx cardtable) · housefront (+ fx dawn)
//   Rolf: look { mini: true, hold: "orb" } — a little imp with his crystal ball · the crystal ball talks (Rolf's Crystal Ball (Voice)): "orb-on" makes the scene glow
//   deaths: act "float" → "drop" (Helena) · stung: true (bees) · act "swell" → "burst" (Zuki) · cards + blood (Bobo) · act "torn" (Doyle)
//   subtitles: every line ≥ 1s + 1s per 5 characters (spaces not counted), never under 2s — each line carries its own sec (RL), the scene is their sum
//   cover: spine { rolf } (the logo · the English title big down the spine in a typewriter face, dripping blood · the Korean title small)
//     · front { rolf } (Rolf casting a spell over his crystal ball, Alex and Zuki on either side wrapped in spirits · the titles in a typewriter face · 제작년월일)
//     · back { rolf } (the logo · 4 stills · the plot · 제작년월일)
const rolf = () => {
    const P = n => findPid(n);
    const ROLF = "Rolf", ALEX = "Alex", HANK = "Hank", DOYLE = "Doyle (Alex's Stepfather)", DY = "Doyle", BOBO = "Bobo", ZUKI = "Zuki", HELENA = "Helena",
        GF = "Doyle's Girlfriend", CHUCK = "Chuck", BALL = "Rolf's Crystal Ball (Voice)", BALLV = "Crystal Ball";
    const RL = (who, text, meta = {}) => [who, text, { sec: Math.max(2, Math.round((1 + text.replace(/\s+/g, "").length / 5) * 10) / 10), ...meta }];
    const SEC = lines => Math.ceil(lines.reduce((a, l) => a + l[2].sec, 0));
    const IMP = { mini: true, hold: "orb" };
    const FRUMPY = { gen: { season: "winter", outfit: 17 } };   // Zuki before the wish: a grey turtleneck knit dress, her glasses on
    const SPELL = { add: "orb-on", sfx: "spell" }, DONE = { drop: "orb-on" };
    // Scene 1 · 공터 (밤) — he bursts out of the ground · the crystal ball speaks · he remembers what he is for
    const S1 = [
        RL("", "인적 없는 한밤의 공터. 어디선가 땅이 꿈틀거린다…", { sfx: "dig" }),
        RL("", "흙더미를 비집고, 악마의 난쟁이 요정 Rolf가 튀어나온다!", { add: "burrow-up", sfx: ["dig", "giggle"], flash: true }),
        RL("", "긴 잠에서 깨어난 듯, 흙먼지가 묻은 크리스탈 볼을 툭툭 털어내는 Rolf.", { set: { [ROLF]: { act: "shake", expr: "sleepy" } } }),
        RL(ROLF, "누가 나를 이렇게 오랫동안 잠들게 한 거야????", { expr: "angry", act: "stomp", set: { [ROLF]: { act: "" } } }),
        RL("", "그 목소리에 반응하듯, 크리스탈 볼이 보랏빛으로 빛나기 시작한다.", SPELL),
        RL(BALLV, "반가워, Rolf. 앞에 벌어졌던 일은 일단 생략할게."),
        RL(BALLV, "또 다시 잠들지 않으려면, 정말 간절한 누군가의 소원을 들어줘야 돼."),
        RL(BALLV, "동이 트기 전까지 누군가의 소원을 들어주지 않으면, 넌 또 다시 긴 잠에 빠지게 될 거야.", {}),
        RL(ROLF, "맞다! 나는 누군가의 소원을 들어줘야 돼.", { ...DONE, expr: "shock", pose: "point" }),
        RL(ROLF, "소원을 들어주지 못할 바에야, 가차없이 놈들을 죽이겠어… 히히히…", { expr: "evil", sfx: "giggle" }),
        RL(ROLF, "아주 잔인하게 말이야…", { expr: "evil" }),
        RL(ROLF, "내 간절한 소원이 필요한 사람이 누구일까나… 히히히…", { expr: "evil", pose: "point", sfx: "giggle" })];
    // Scene 2 · 공원 수변길 — Chuck and Helena in the Porsche · Rolf jumps in · Chuck runs · she won't wish · she floats up and falls · Alex calls
    const S2 = [
        RL("", "공원 수변길. 빨간 포르셰 한 대가 어둠 속에 서 있다.", {}),
        RL("", "차 안에서는 Chuck과 Helena가 뜨겁게 사랑을 나누려 하고 있다.", { sfx: "kiss", set: { [CHUCK]: { act: "kiss", expr: "love" }, [HELENA]: { act: "kiss", expr: "love" } } }),
        RL("", "크리스탈 볼을 든 Rolf가 천천히 자동차 뒷좌석으로 숨어든다…", { sfx: "giggle", set: { [ROLF]: { gone: false, act: "sneak", expr: "evil" } } }),
        RL("", "키스를 나누던 Helena가 천천히 옷을 벗고, 속옷까지 벗어 던진다.", { sfx: "whoosh", set: { [HELENA]: { nude: true, act: "", expr: "love" }, [ROLF]: { gone: true, act: "" } } }),
        RL("", "Helena의 가슴에 황홀한 표정을 짓는 Chuck.", { set: { [CHUCK]: { expr: "love", act: "" } } }),
        RL(CHUCK, "정말 아름다운 가슴이야, Helena.", { expr: "love", to: HELENA }),
        RL("", "그의 칭찬에 머쓱해하는 Helena.", { set: { [HELENA]: { expr: "shy" } } }),
        RL("", "그 순간— 두 사람 사이로 Rolf가 뛰어든다!", { sfx: ["sting", "giggle"], flash: true, set: { [ROLF]: { gone: false, act: "jump", expr: "evil" } } }),
        RL(HELENA, "꺄아아아악!!!", { expr: "scared", act: "shake", sfx: "scream", set: { [ROLF]: { act: "" } } }),
        RL("", "Chuck은 Helena를 버려둔 채, 급하게 차를 벗어나 도망친다.", { set: { [CHUCK]: { act: "run", expr: "scared" } } }),
        RL(ROLF, "비겁한 녀석. 저런 놈은 남자친구로는 빵점이야.", { expr: "annoyed", set: { [CHUCK]: { gone: true } } }),
        RL(ROLF, "좋아, Helena… 너는 좀 현명할 거라고 봐…", { expr: "evil", to: HELENA }),
        RL(ROLF, "죽기 싫으면 대답해… 어떤 소원을 원하니???", { expr: "evil", pose: "point", to: HELENA }),
        RL("", "너무 놀라 말을 잇지 못하는 Helena.", { set: { [HELENA]: { expr: "scared", act: "shake" } } }),
        RL(ROLF, "왜 대답이 없어? 어떤 소원을 원하냐니까???", { expr: "angry", to: HELENA }),
        RL(HELENA, "제, 제발… 나를 살려줘…", { expr: "cry" }),
        RL(ROLF, "소원을 빌지 않으면 너를 살려줄 수 없어.", { expr: "evil" }),
        RL("", "상반신을 드러낸 채, Helena가 갑자기 차에서 뛰쳐나와 도망친다!", { set: { [HELENA]: { act: "run", expr: "scared" } } }),
        RL("", "사악한 표정의 Rolf가 크리스탈 볼을 높이 치켜든다.", { ...SPELL, set: { [ROLF]: { pose: "both", expr: "evil" } } }),
        RL(ROLF, "크리스탈 볼, 지금 도망치는 Helena가 공중에 붕 떴다가 추락사하도록 소원을 빌게. 하하하하.", { expr: "evil", pose: "both", sfx: "laugh" }),
        RL("", "그러자 도망치던 Helena의 몸이 공중으로 붕 떠오른다!", { ...DONE, sfx: "whoosh", set: { [HELENA]: { act: "float", expr: "scared" }, [ROLF]: { pose: "point" } } }),
        RL(HELENA, "꺄아악!! 살려줘!!!", { expr: "scared", act: "float", sfx: "scream" }),
        RL("", "…그리고 그대로 바닥으로 곤두박질친다. Helena는 그 자리에서 숨을 거둔다.", { sfx: "thud", flash: "red", set: { [HELENA]: { act: "drop", expr: "dizzy", blood: true } } }),
        RL("", "따르르릉— 그때 울리는 전화벨 소리.", { sfx: "ring" }),
        RL("", "Rolf가 Helena의 전화를 받는다.", { set: { [ROLF]: { hold: "phone", pose: "down", expr: "smug" } } }),
        RL(ALEX, "Helena, 너 지금 어디니???? 애들 다 모여 있어!!!", { expr: "happy" }),
        RL(ALEX, "파티가 끝나기 전에 빨리 와야 될 걸???", { expr: "wink" }),
        RL("", "전화를 끊은 Rolf의 얼굴에 사악한 미소가 번진다. 뭔가 묘안이 떠오른 듯…", { hangup: true, sfx: "giggle", set: { [ROLF]: { hold: "orb", expr: "evil" } } })];
    // Scene 3 · 포르셰 안 (밤) — Let's Drive!!!
    const S3 = [
        RL(ROLF, "좋아, 다음 상대를 물색해야겠어!", { expr: "evil", pose: "point" }),
        RL(ROLF, "Let's Drive!!!! 히히히", { expr: "excited", pose: "both", sfx: ["engine", "giggle"] }),
        RL("", "그렇게 Rolf의 포르셰는 파티가 열리는 Alex의 집으로 향한다.", { sfx: "engine" })];
    // Scene 4 · Alex의 집, 거실 — the party · Rolf listens in · Doyle comes in · Hank punches him · Rolf follows him out
    const S4 = [
        RL("", "흥겨운 락 음악과 함께, Alex의 집 거실에서는 파티가 한창이다.", {}),
        RL("", "Alex와 남자친구 Hank, 친구 Bobo, 그리고 답답한 스웨터에 안경을 쓴 Zuki.", {}),
        RL("", "그 사이, Rolf가 천천히 거실로 잠입해 이들의 이야기를 엿듣는다.", { sfx: "giggle", set: { [ROLF]: { gone: false, act: "sneak" } } }),
        RL(HANK, "뭐야?? Helena랑 걔 남자친구는 오는 중이야???", { expr: "blank" }),
        RL(ALEX, "몰라, 또 어디선가 즐기고 있겠지.", { expr: "roll" }),
        RL(BOBO, "그나저나 Alex, 이사는 언제 할 생각이야???", { expr: "blank", to: ALEX }),
        RL(ALEX, "너무 스트레스야… 엄마가 죽고 나서, 이 계부 집에서 온갖 악몽은 다 꾸고 있어…", { expr: "sad" }),
        RL(ALEX, "저번에는 어떤 난쟁이 요괴가 나와서 엄마를 죽이는 꿈까지 꿨지 뭐야…", { expr: "sad" }),
        RL("", "깜짝 놀라는 Zuki. 그리고 대화를 엿듣던 Rolf가 뜨끔한다.", { pop: { e: "💦", at: ROLF }, set: { [ZUKI]: { expr: "shock" }, [ROLF]: { expr: "sweat", act: "" } } }),
        RL("", "마침 누군가가 들어온다. 바로 Alex의 계부, Doyle이다.", { sfx: "door", set: { [DY]: { gone: false, expr: "angry" }, [ZUKI]: { expr: "blank" } } }),
        RL(DY, "주변 사람들 다 깨울려고??? 언제까지 파티할 작정인데??? 쯧쯧쯧.", { expr: "annoyed" }),
        RL(ALEX, "여긴 엄마의 집이에요!!! 당신 집이 아니라구요!!!!", { expr: "angry", pose: "point", to: DY }),
        RL(DY, "네 죽은 엄마와 혼인 신고까지 마쳤으니, 여긴 내 집이 맞아!!!", { expr: "angry", pose: "point", to: ALEX }),
        RL(DY, "허튼 소리 집어치우고 다들 빨리 꺼지시지???", { expr: "evil" }),
        RL(HANK, "Alex에게 그딴 식으로 무례하게 굴면, 네 아구창을 털어버리겠어!!!!", { expr: "angry", pose: "point", to: DY }),
        RL("", "퍽!!! Hank가 Doyle에게 펀치를 훅 날린다!", { sfx: "punch", flash: true, set: { [HANK]: { act: "punch", expr: "angry" }, [DY]: { act: "fall", expr: "dizzy" } } }),
        RL("", "쓰러진 Doyle의 모습에, 거실에 있던 모두가 깜짝 놀란다.", { set: { [HANK]: { act: "" }, [ALEX]: { expr: "shock" }, [BOBO]: { expr: "shock" }, [ZUKI]: { expr: "shock" } } }),
        RL("", "분노한 Doyle이 집 밖으로 나가고, Rolf가 조심스럽게 그 뒤를 따라 나선다.", { sfx: "door", set: { [DY]: { gone: true }, [ROLF]: { act: "sneak", gone: true } } })];
    // Scene 5 · Alex의 집, 정원 (밤) — Doyle's girlfriend · "Poor Baby…" · he goes in to clean up · Rolf · the bees
    const S5 = [
        RL("", "Alex의 집 정원. 어둠 속에서 Doyle의 여자친구가 담배를 태우고 있다.", {}),
        RL("", "살짝 피를 흘리며 나온 Doyle의 모습에, 그녀가 Doyle에게 들러붙는다.", { sfx: "door", set: { [DY]: { gone: false } } }),
        RL(GF, "자기야, 무슨 일이야???", { expr: "shock", to: DY }),
        RL(DY, "미친, 그 딸내미 년의 남자친구가 한 대 쳤어…", { expr: "angry" }),
        RL("", "Doyle의 여자친구가 그를 어루만지며 달래 준다.", { set: { [GF]: { act: "hug", expr: "love", hold: "" }, [DY]: { act: "hug" } } }),
        RL(GF, "Poor Baby… 자기야, 걱정 마…", { expr: "love" }),
        RL(GF, "그 계집년은 곧 쫓겨날 거니까… 그 다음에 이 집은 완전히 우리 거잖아…", { expr: "evil" }),
        RL(GF, "조금만 더 참자… 애들이 파티하는 동안에… 여기서 잠깐…. 어때???", { expr: "wink" }),
        RL("", "그녀가 갑자기 옷을 벗는다. 여자친구의 가슴이 훌러덩 드러난다.", { sfx: "whoosh", set: { [GF]: { nude: true, act: "", expr: "love" }, [DY]: { act: "" } } }),
        RL(DY, "상처를 좀 먼저 치료해야겠어. 여기서 기다려.", { expr: "blank" }),
        RL("", "Doyle은 다시 집으로 들어가고, 혼자 남게 된 Doyle의 여자친구.", { sfx: "door", set: { [DY]: { gone: true }, [GF]: { expr: "annoyed" } } }),
        RL("", "그때 갑자기 튀어나오는 Rolf!", { flash: true, sfx: ["sting", "giggle"], set: { [ROLF]: { gone: false, act: "jump", expr: "evil" } } }),
        RL(GF, "꺄아아아악!!!", { expr: "scared", act: "shake", sfx: "scream", set: { [ROLF]: { act: "" } } }),
        RL("", "허겁지겁 옷을 걸치고 도망치려는 그녀에게, Rolf가 크리스탈 볼로 주문을 외운다.", { ...SPELL, set: { [GF]: { nude: false, act: "run", expr: "scared" }, [ROLF]: { pose: "both" } } }),
        RL(ROLF, "크리스탈 볼, 지금 도망치는 저 멍청한 여자한테 수많은 벌들이 달라붙어서 얼굴이 퉁퉁 부운 채로 죽도록 소원을 빌게.", { expr: "evil", pose: "both" }),
        RL(ROLF, "하하하하하하!!!", { expr: "evil", pose: "both", sfx: "laugh" }),
        RL("", "어디선가 벌떼가 몰려와, 그녀의 얼굴을 물어뜯기 시작한다!", { ...DONE, add: "bees-on", sfx: "buzz", set: { [GF]: { act: "shake", expr: "cry" }, [ROLF]: { pose: "point" } } }),
        RL(GF, "아악!!! 저리 가!!! 살려줘!!!", { expr: "cry", act: "shake", stung: true, sfx: ["buzz", "scream"] }),
        RL("", "얼굴이 퉁퉁 부운 채, 그녀는 그 자리에서 숨을 거둔다.", { sfx: "thud", set: { [GF]: { stung: true, act: "dead", expr: "dizzy" } } }),
        RL("", "킬킬거리며, Rolf는 다시 Alex의 집 안으로 들어간다.", { drop: "bees-on", sfx: "giggle", set: { [ROLF]: { act: "sneak", gone: true } } })];
    // Scene 6 · Alex의 침실 — "thank you for standing up for me" · a kiss · the lamp goes off
    const S6 = [
        RL("", "Alex의 침실. Alex가 Hank의 품에 안겨 있다.", { set: { [ALEX]: { act: "hug" }, [HANK]: { act: "hug" } } }),
        RL(ALEX, "오늘 나를 위해 맞서 줘서 고마워, Hank…", { expr: "love", to: HANK }),
        RL(HANK, "너를 위해서라면 모든 걸 할 수 있어…", { expr: "love", to: ALEX }),
        RL("", "두 사람이 키스를 나눈다.", { sfx: "kiss", set: { [ALEX]: { act: "kiss", expr: "love" }, [HANK]: { act: "kiss", expr: "love" } } }),
        RL("", "Alex가 천천히 Hank 앞에서 옷을 벗는다. Alex의 가슴이 드러난다.", { sfx: "whoosh", set: { [ALEX]: { nude: true, act: "", expr: "shy" }, [HANK]: { act: "" } } }),
        RL("", "그녀의 가슴을 어루만지는 Hank.", { set: { [HANK]: { act: "hug", expr: "love" }, [ALEX]: { act: "hug", expr: "love" } } }),
        RL("", "두 사람은 침대 옆의 조명을 끄고, 천천히 사랑을 나눈다…", { light: "off", sfx: "switch", set: { [ALEX]: { act: "kiss" }, [HANK]: { act: "kiss" } } })];
    // Scene 7 · Alex의 집, 거실 — Bobo goes to the basement · Zuki at the mirror · Rolf · "a seductive beauty" · poof
    const S7 = [
        RL("", "흥겨운 락 음악이 계속 흐르는 거실. Bobo와 Zuki, 두 사람만 덩그러니 남아 있다.", {}),
        RL("", "Zuki가 Bobo를 지그시 바라보며 유혹하려 하지만…", { set: { [ZUKI]: { expr: "love" } } }),
        RL("", "Bobo는 그런 Zuki를 뿌리친다.", { set: { [BOBO]: { act: "push", expr: "annoyed" } } }),
        RL("", "지루함을 느낀 Bobo가 지하실에 간다며 자리를 비운다.", { sfx: "door", set: { [BOBO]: { act: "", gone: true }, [ZUKI]: { expr: "sad" } } }),
        RL("", "서운해하는 Zuki. 그녀는 거울 앞에 선 채 자신의 모습을 바라본다.", {}),
        RL("", "답답하게 쓴 안경, 온몸을 꽁꽁 가린 옷… 자신의 모습이 한심해 보이는 Zuki.", { set: { [ZUKI]: { expr: "cry" } } }),
        RL(ZUKI, "왜 아무도 나를 봐주지 않는 거야…", { expr: "cry", sfx: "sob" }),
        RL("", "그때 갑자기 등장하는 Rolf!", { flash: true, sfx: "giggle", set: { [ROLF]: { gone: false, act: "jump", expr: "evil" } } }),
        RL(ZUKI, "꺄악!!!", { expr: "scared", act: "shake", sfx: "scream", set: { [ROLF]: { act: "" } } }),
        RL(ROLF, "계속 너를 지켜보고 있었어… 너의 아름다움이 드러날 수 있도록 해줄게… 알겠지?", { expr: "evil", to: ZUKI, music: "rolfwish" }),
        RL("", "Rolf의 말에, 자신도 모르게 고개를 끄덕이는 Zuki.", { set: { [ZUKI]: { expr: "blank" } } }),
        RL("", "Rolf가 크리스탈 볼을 꺼내 주문을 외운다.", { ...SPELL, set: { [ROLF]: { pose: "both" } } }),
        RL(ROLF, "크리스탈 볼, Zuki가 아주 요염한 자태의 요녀로 변신하도록 소원을 빌게.", { expr: "evil", pose: "both" }),
        RL("", "펑!!! 소리와 함께 연기가 자욱해진다.", { ...DONE, add: "poof", sfx: ["poof", "boom"], set: { [ZUKI]: { gen: { glasses: -1 }, nude: "full", expr: "shock" }, [ROLF]: { pose: "point" } } }),
        RL("", "연기가 걷히자… 답답한 옷과 안경은 온데간데없고, 위아래를 홀딱 벗은 요염한 자태의 Zuki만이 서 있다.", { drop: "poof" }),
        RL("", "자신의 모습을 보며 깜짝 놀라는 Zuki.", { set: { [ZUKI]: { expr: "shock", act: "sway" } } }),
        RL(ROLF, "자, 이제 네가 원하는 대로 해봐.", { expr: "evil", sfx: "giggle", to: ZUKI })];
    // Scene 8 · Alex의 집, Doyle의 방 — she offers herself · he leaves for his girlfriend · "I want to go back" · Rolf: swell and burst
    const S8 = [
        RL("", "Alex의 집, Doyle의 방. Hank에게 맞은 상처를 치료하는 Doyle.", {}),
        RL("", "똑똑— 누군가가 노크를 한다.", { sfx: "door" }),
        RL("", "홀딱 벗은 Zuki가 Doyle의 방으로 들어온다.", { set: { [ZUKI]: { gone: false, act: "sway", expr: "wink" } } }),
        RL("", "놀란 Doyle이 일순간 얼어붙는다.", { set: { [DY]: { expr: "shock" } } }),
        RL(DY, "너, 너는… 왜 그렇게 서 있는 거지??? 실오라기 하나 안 걸치고…", { expr: "shock", act: "shake" }),
        RL(ZUKI, "아저씨… 혹시 저를 가질 생각이 없으세요?", { expr: "wink", act: "sway", to: DY }),
        RL("", "순간 당황한 Doyle. 그러나 그는 자리를 박차고 일어난다.", { set: { [DY]: { expr: "sweat" } } }),
        RL(DY, "미안… 넌 너무 어려… 그리고 나한테는 더 아름다운 여자친구가 있어.", { expr: "blank" }),
        RL(DY, "지금 그녀가 기다리는 곳으로 가야 돼…", { expr: "blank" }),
        RL("", "그렇게 자리를 박차고 떠난 Doyle. 당황한 Zuki가 흐느끼기 시작한다.", { sfx: ["door", "sob"], set: { [DY]: { gone: true }, [ZUKI]: { act: "", expr: "cry" } } }),
        RL(ZUKI, "내가 원한 건 이런 게 아니야… 흑흑…", { expr: "cry", sfx: "sob" }),
        RL(ZUKI, "차라리 다시 예전으로 돌아갈래… 이건 너무 수치스러워… 흑흑…", { expr: "cry" }),
        RL("", "그때 갑자기, 사악한 표정의 Rolf가 나타난다!", { flash: true, sfx: "sting", set: { [ROLF]: { gone: false, expr: "angry" } } }),
        RL(ROLF, "안 돼!!! 진실된 소원을 빌었어야지, 이 멍청한 년!!!!", { expr: "angry", pose: "point", to: ZUKI }),
        RL(ROLF, "크리스탈 볼, Zuki가 아주 못생겨지고 계속 뚱뚱해지다가 폭발하도록 소원을 빌게!!!", { ...SPELL, expr: "evil", pose: "both" }),
        RL("", "주문이 끝나기가 무섭게, Zuki의 얼굴과 몸이 조금씩 붓고 뚱뚱해지기 시작한다.", { ...DONE, music: "rolfswell", set: { [ZUKI]: { act: "swell", expr: "shock" } } }),
        RL(ZUKI, "안 돼!!! 누가 좀 도와줘요!!!", { expr: "scared", act: "swell", sfx: "scream" }),
        RL("", "어쩔 줄 몰라 소리를 지르지만, 파티 음악 때문에 듣는 사람이 아무도 없다.", { set: { [ZUKI]: { expr: "cry" } } }),
        RL("", "계속 거대해지던 Zuki는… 펑!!! 완전히 폭발해 버린다.", { sfx: ["boom", "burst"], flash: "red", set: { [ZUKI]: { act: "burst" } } }),
        RL("", "깔깔거리며 자리를 떠나는 Rolf.", { sfx: "laugh", set: { [ROLF]: { act: "sneak", expr: "evil" } } })];
    // Scene 9 · Alex의 집, 지하실 — Bobo's cards · "wanna play?" · the cards fly into his face
    const S9 = [
        RL("", "Alex의 집 지하실. Bobo가 맥주를 마시며 혼자 카드 게임을 즐기고 있다.", {}),
        RL("", "그때 갑자기 Rolf가 들어온다.", { sfx: "door", set: { [ROLF]: { gone: false, act: "sneak" } } }),
        RL(ROLF, "나랑 같이 놀래?", { expr: "evil", sfx: "giggle", to: BOBO, set: { [ROLF]: { act: "" } } }),
        RL("", "비명을 지르며 도망치려는 Bobo!", { sfx: "scream", set: { [BOBO]: { expr: "scared", act: "run", hold: "" } } }),
        RL("", "Rolf가 재빨리 크리스탈 볼을 꺼내 주문을 외운다.", { ...SPELL, set: { [ROLF]: { pose: "both" } } }),
        RL(ROLF, "크리스탈 볼, 지금 도망치는 Bobo가 심심해하지 않게끔 카드 날을 그의 얼굴에 꽂아서 죽도록 소원을 빌게.", { expr: "evil", pose: "both" }),
        RL(ROLF, "하하하하하하!!!", { expr: "evil", pose: "both", sfx: "laugh" }),
        RL("", "맥주 테이블 위의 카드들이 부메랑처럼 Bobo의 얼굴로 날아와 꽂힌다!", { ...DONE, add: "cards-fly", sfx: ["whoosh", "slash"], set: { [ROLF]: { pose: "point" } } }),
        RL(BOBO, "으아아아악!!!", { expr: "scared", act: "shake", cards: true, blood: true, sfx: "scream", set: { [BOBO]: { cards: true, blood: true } } }),
        RL("", "피범벅이 된 Bobo는 그 자리에서 숨을 거둔다.", { sfx: "thud", set: { [BOBO]: { act: "dead", expr: "dizzy" } } }),
        RL("", "깔깔거리며 자리를 떠나는 Rolf.", { sfx: "laugh", set: { [ROLF]: { act: "sneak" } } })];
    // Scene 10 · Alex의 침실 — the house has gone quiet
    const S10 = [
        RL("", "Hank와 사랑을 나눈 Alex. 파티 음악도 더 이상 들리지 않고, 집 안이 조용하다.", {}),
        RL("", "다시 옷을 갈아입은 Alex.", {}),
        RL(ALEX, "집이 갑자기 너무 썰렁하고 조용하네.", { expr: "blank" }),
        RL(ALEX, "Helena 얘는 온다더니 연락도 없고…", { expr: "annoyed" }),
        RL(ALEX, "Hank, 아무래도 밖으로 나가 봐야겠어…", { expr: "sweat", to: HANK }),
        RL("", "Hank와 함께 거실로 나서는 Alex.", { sfx: "door", set: { [ALEX]: { act: "sneak" }, [HANK]: { act: "sneak" } } })];
    // Scene 11 · Alex의 집, 거실 — nobody answers · Doyle's scream
    const S11 = [
        RL("", "아무도 없는 텅 빈 거실. Alex와 Hank가 돌아온다.", {}),
        RL(HANK, "Zuki!!! 어디 있어???", { expr: "shock" }),
        RL(ALEX, "Bobo!!! 대답 좀 해 봐!!!", { expr: "sweat" }),
        RL("", "…아무런 응답이 없다.", {}),
        RL("", "그때— 정원 쪽에서 들려오는 Doyle의 비명 소리!", { sfx: "scream", flash: "red", set: { [ALEX]: { expr: "scared" }, [HANK]: { expr: "shock" } } }),
        RL("", "Alex와 Hank는 급히 정원 쪽으로 달려 나간다.", { set: { [ALEX]: { act: "run" }, [HANK]: { act: "run" } } })];
    // Scene 12 · Alex의 집, 정원 (동 트기 직전) — Doyle finds her · Rolf · Alex's wish · the spirit tears him apart
    const S12 = [
        RL("", "동이 트기 직전, Alex의 집 정원.", {}),
        RL("", "여자친구를 찾아 정원을 헤매던 Doyle이, 벌에 쏘여 얼굴이 망가진 채 죽어 있는 그녀를 발견한다.", { set: { [DY]: { expr: "shock" } } }),
        RL(DY, "으아아아아악!!!", { expr: "scared", act: "shake", sfx: "scream" }),
        RL("", "계속해서 비명을 지르는 Doyle. 때마침 Alex와 Hank가 정원에 도착한다.", { set: { [ALEX]: { gone: false, expr: "shock" }, [HANK]: { gone: false, expr: "shock" }, [DY]: { act: "shake" } } }),
        RL("", "그리고 그 순간, Doyle에게 슬금슬금 다가가는 Rolf.", { sfx: "giggle", set: { [ROLF]: { gone: false, act: "sneak" }, [DY]: { act: "" } } }),
        RL(DY, "누, 누구야, 너는!!!", { expr: "scared", to: ROLF, set: { [ROLF]: { act: "" } } }),
        RL(ROLF, "너무 놀라지는 마! 네 여자친구가 보톡스를 맞고 싶어해서 조금 도와준 것뿐이야.", { expr: "evil" }),
        RL(ROLF, "너는 어떤 소원을 바라는 게 없어???", { expr: "evil", pose: "point", to: DY }),
        RL(DY, "이런 망할 계집애!!! Alex??? 이놈도 네 불량 친구들 중 한 명이야?????", { expr: "angry", pose: "point", to: ALEX }),
        RL(ALEX, "뭐라고요???? 저는 지금 이 상황이랑 아무런 관련이 없어요!!!!!", { expr: "angry", to: DY }),
        RL(ALEX, "사람을 무시해도 정도껏이지!!!!! 엄마가 죽고 나니까 이제 눈에 뵈는 것도 없죠????", { expr: "angry", pose: "point", to: DY }),
        RL(ALEX, "제가 그렇게 만만하죠???", { expr: "cry" }),
        RL("", "Rolf가 갑자기 두 사람 사이를 가로막는다.", { set: { [ROLF]: { pose: "both" } } }),
        RL(ROLF, "워, 워, 워… 진정하시고!!!", { expr: "smug", pose: "both" }),
        RL(ROLF, "Alex, 상황을 듣자 하니, Doyle이 사고로 죽은 네 엄마한테 접근한 것 같은데…", { expr: "evil", to: ALEX }),
        RL(ROLF, "지금이 네 엄마를 위해서 되갚을 수 있는 기회야… 혹시 정말 간절히 바라는 게 없어???", { expr: "evil", to: ALEX }),
        RL("", "놀란 Hank. 그리고 갑자기 두려움에 떨기 시작하는 Doyle.", { set: { [HANK]: { expr: "shock" }, [DY]: { expr: "scared", act: "shake" } } }),
        RL("", "뭔가 작정한 표정으로, Alex가 Rolf에게 외친다.", { set: { [ALEX]: { expr: "angry" } } }),
        RL(ALEX, "아빠 행세를 하면서 코를 드는 저 계부 새끼의 몸이 갈기갈기 찢겨 죽었으면 좋겠어!!!!!!!!!!!!!", { expr: "angry", pose: "point", to: DY }),
        RL(ROLF, "크리스탈 볼? 들었지??? Alex의 간절한 소원을 지금 당장 들어줘.", { ...SPELL, expr: "evil", pose: "both" }),
        RL("", "주문이 끝나자마자, Doyle의 몸으로 혼령이 들어온다!", { ...DONE, add: "spirit-in", sfx: ["whoosh", "thunder"], set: { [ROLF]: { pose: "point" } } }),
        RL("", "Doyle의 온몸이 퍼즐처럼 조각조각 찢겨 나가기 시작한다!", { sfx: ["slash", "scream"], flash: "red", set: { [DY]: { act: "torn", expr: "scared" } } }),
        RL(DY, "으아아아아아악!!!!", { expr: "scared", act: "torn", sfx: "scream" }),
        RL("", "그 모습을 끔찍한 표정으로 지켜보는 Alex와 Hank.", { set: { [ALEX]: { expr: "scared" }, [HANK]: { expr: "scared" } } }),
        RL(HANK, "Alex… 뭔가 느낌이 불길해… 어서 여기를 떠나야 돼!!!", { expr: "scared", to: ALEX }),
        RL(HANK, "그렇지 않으면 우리도 저렇게 될 수 있어!!!", { expr: "scared" }),
        RL("", "Alex와 Hank가 급히 정원을 빠져나가고…", { set: { [ALEX]: { act: "run", gone: true }, [HANK]: { act: "run", gone: true } } }),
        RL("", "죽어 가는 Doyle 앞에서, Rolf가 너털웃음을 짓는다.", { sfx: "laugh", set: { [ROLF]: { expr: "evil", pose: "both" } } })];
    // Scene 13 · Alex의 집 앞 (동 트기 직전) — no more sleep for a while · he strolls away with his crystal ball
    const S13 = [
        RL("", "다시금 조용해진 Alex의 집 주변.", {}),
        RL("", "시계를 보니, 어느덧 동이 틀 무렵이다.", { pop: { e: "⏰", at: ROLF } }),
        RL("", "Rolf가 안도의 한숨을 내쉰다.", { set: { [ROLF]: { expr: "smug" } } }),
        RL(ROLF, "한동안 겨울잠을 자지 않아도 되겠군, 하하하하!", { expr: "evil", pose: "both", sfx: "laugh" }),
        RL("", "크리스탈 볼을 든 채, 유유자적 사라지는 Rolf…", { set: { [ROLF]: { act: "sneak", pose: "down", gone: true } } })];
    return {
        id: "m_rolf", builtin: true,
        en: "Rolf", ko: "악마의 요정 롤프",
        brand: "bmovie", nation: "Emo World", date: "0014-01-02", creator: "Dylan", stock: { maps: 1, shops: 1, spread: true },
        // 💀 in the order they die
        bodyCount: [
            { r: HELENA, scene: "Scene 2 · 공원 수변길", how: "마법에 의해 공중에 붕 떴다가 다시 떨어지면서 추락사함.", shot: { bg: "waterway" } },
            { r: GF, scene: "Scene 5 · 정원", how: "마법에 의해 수많은 벌떼가 얼굴에 달라붙어 벌침을 쏘고, 얼굴이 벌독으로 부어서 즉사함.", shot: { bg: "garden" } },
            { r: ZUKI, scene: "Scene 8 · Doyle의 방", how: "마법에 의해 얼굴과 몸이 조금씩 커지면서 붓다가 폭발해 버림.", shot: { bg: "bedroom" } },
            { r: BOBO, scene: "Scene 9 · 지하실", how: "마법에 의해 카드들이 얼굴로 날아와 박혀서 죽음.", shot: { bg: "basement" } },
            { r: DOYLE, scene: "Scene 12 · 정원", how: "마법에 의해 혼령이 몸으로 들어와 갈기갈기 찢겨서 죽음.", shot: { bg: "garden" } }
        ],
        genres: ["판타지", "공포"], rating: "fire", stars: 7, quality: 1, lgbtq: false,
        cast: [
            { ko: "리틀데빌", pid: P("리틀데빌"), role: ROLF, part: "lead", look: IMP },
            { ko: "밍쯔와나토끼", pid: P("밍쯔와나토끼"), role: ALEX, part: "lead", nude: true },
            { ko: "잭곰돌이", pid: P("잭곰돌이"), role: HANK, part: "lead" },
            { ko: "운동이모부", pid: P("운동이모부"), role: DOYLE, short: DY, part: "support" },
            { ko: "누리스마일", pid: P("누리스마일"), role: BOBO, part: "support" },
            { ko: "메르베쟈토토", pid: P("메르베쟈토토"), role: ZUKI, part: "support", nude: true },
            { ko: "또또토끼", pid: P("또또토끼"), role: HELENA, part: "support", nude: true },
            { ko: "한귀토끼", pid: P("한귀토끼"), role: GF, part: "extra", nude: true },
            { ko: "전구곰돌이", pid: P("전구곰돌이"), role: CHUCK, part: "extra" },
            { ko: "올가이모", pid: P("올가이모"), role: BALL, short: BALLV, part: "extra" }
        ],
        plot: "악마의 난쟁이 요정, 롤프! 절대 소원을 빌지 말 것!!!!!",
        tagline: "",
        music: "rolftitle",
        cover: {
            // 중간표지: the logo · "ROLF" big down the spine in a typewriter face, dripping blood · the Korean title small · no still — dark and grim
            spine: { rolf: true, sub: "none", still: false },
            // 앞표지: Rolf over his crystal ball casting a spell · Alex and Zuki on either side wrapped in spirits · the titles · 제작년월일 · the logo
            front: { rolf: { left: ALEX, right: ZUKI, imp: ROLF } },
            // 뒷표지: the logo · 4 stills · the plot · 제작년월일 (no titles, no cast, no promo)
            back: { rolf: true, stills: [
                { bg: "lot", who: [{ r: ROLF, expr: "evil", pose: "point", ...IMP }] },
                { bg: "livingroom", who: [{ r: HANK, expr: "angry", pose: "point" }, { r: DY, expr: "dizzy" }] },
                { bg: "basement", who: [{ r: BOBO, expr: "dizzy", cards: true, blood: true }, { r: ROLF, expr: "evil", pose: "both", ...IMP }] },
                { bg: "garden", who: [{ r: ALEX, expr: "angry", pose: "point" }, { r: ROLF, expr: "evil", ...IMP }] }] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 10, style: "rolf", music: "rolftitle", amb: ["crickets", "wind"], koAt: 6600 },
            { k: "cast", sec: 9, parts: ["lead"] },
            { k: "scene", n: 1, place: "공터 (밤)", music: "rolfwake", sec: SEC(S1), bg: "lot", fx: "burrow", dark: true, amb: ["crickets", "wind"], who: [ROLF],
                cast: { [ROLF]: { expr: "sleepy" } }, lines: S1 },
            { k: "scene", n: 2, place: "공원 수변길 · 포르셰 (밤)", music: "rolfcar", sec: SEC(S2), bg: "waterway", fx: "porsche", amb: ["water", "crickets"], who: [CHUCK, HELENA, ROLF], call: ALEX, callLate: true,
                cast: { [CHUCK]: { expr: "love" }, [HELENA]: { expr: "love" }, [ROLF]: { gone: true } }, lines: S2 },
            { k: "scene", n: 3, place: "포르셰 안 (밤)", music: "stop", sec: SEC(S3), bg: "porsche", fx: "drive", amb: ["engine"], who: [ROLF],
                cast: { [ROLF]: { expr: "evil" } }, lines: S3 },
            { k: "scene", n: 4, place: "Alex의 집 · 거실", music: "rolfrock", sec: SEC(S4), bg: "livingroom", fx: "rock", amb: ["chatter"], who: [ZUKI, BOBO, ALEX, HANK, DY, ROLF],
                cast: { [ZUKI]: { ...FRUMPY, expr: "happy" }, [BOBO]: { expr: "happy", hold: "beer" }, [ALEX]: { expr: "happy" }, [HANK]: { expr: "happy" }, [DY]: { gone: true }, [ROLF]: { gone: true } }, lines: S4 },
            { k: "scene", n: 5, place: "Alex의 집 · 정원 (밤)", music: "stop", sec: SEC(S5), bg: "garden", fx: "bees", dark: true, amb: ["crickets", "wind"], who: [DY, ROLF, GF],
                cast: { [DY]: { gone: true, expr: "angry", blood: true }, [ROLF]: { gone: true }, [GF]: { expr: "blank", hold: "cig" } }, lines: S5 },
            { k: "scene", n: 6, place: "Alex의 집 · Alex의 침실", music: "rolflove", sec: SEC(S6), bg: "bedroom", dark: true, who: [ALEX, HANK],
                cast: { [ALEX]: { expr: "love" }, [HANK]: { expr: "love" } }, lines: S6 },
            { k: "scene", n: 7, place: "Alex의 집 · 거실", music: "rolfrock", sec: SEC(S7), bg: "livingroom", fx: "mirror", who: [ZUKI, ROLF, BOBO],
                cast: { [ZUKI]: { ...FRUMPY, expr: "blank" }, [ROLF]: { gone: true }, [BOBO]: { expr: "blank", hold: "beer" } }, lines: S7 },
            { k: "scene", n: 8, place: "Alex의 집 · Doyle의 방", music: "rolfwish", sec: SEC(S8), bg: "bedroom", who: [DY, ZUKI, ROLF],
                cast: { [DY]: { expr: "blank" }, [ZUKI]: { gen: { glasses: -1 }, nude: "full", gone: true }, [ROLF]: { gone: true } }, lines: S8 },
            { k: "scene", n: 9, place: "Alex의 집 · 지하실", music: "rolfcards", sec: SEC(S9), bg: "basement", fx: "cardtable", who: [BOBO, ROLF],
                cast: { [BOBO]: { expr: "happy", hold: "beer" }, [ROLF]: { gone: true } }, lines: S9 },
            { k: "scene", n: 10, place: "Alex의 집 · Alex의 침실", music: "rolfquiet", sec: SEC(S10), bg: "bedroom", dark: true, who: [ALEX, HANK],
                cast: { [ALEX]: { expr: "blank" }, [HANK]: { expr: "happy" } }, lines: S10 },
            { k: "scene", n: 11, place: "Alex의 집 · 거실", music: "stop", sec: SEC(S11), bg: "livingroom", dark: true, who: [ALEX, HANK],
                cast: { [ALEX]: { expr: "sweat" }, [HANK]: { expr: "blank" } }, lines: S11 },
            { k: "scene", n: 12, place: "Alex의 집 · 정원 (동 트기 직전)", music: "stop", sec: SEC(S12), bg: "garden", cls: "predawn", fx: "spirit", amb: ["wind"], who: [ALEX, HANK, DY, ROLF, GF],
                cast: { [ALEX]: { gone: true }, [HANK]: { gone: true }, [DY]: { expr: "shock" }, [ROLF]: { gone: true }, [GF]: { stung: true, act: "dead", expr: "dizzy" } }, lines: S12 },
            { k: "scene", n: 13, place: "Alex의 집 앞 (동 트기 직전)", music: "rolfdawn", sec: SEC(S13), bg: "housefront", fx: "dawn", amb: ["wind", "birds"], who: [ROLF],
                cast: { [ROLF]: { expr: "smug" } }, lines: S13 },
            { k: "end", sec: 14, style: "bloodink", text: "The End", music: "rolftitle" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 정원 (Garden · Ground Cinema · James)
//   Kiki, new at the Earth Orphanage, is teased by the others — the orphanage's garden project turns them into friends
//   title: { style: "garden" } — a sunny garden, butterflies · the English title in grey (monotone), the Korean title under it · music gardentitle
//   cast: { only: the four children, pairs: true } — two cast cards at a time · every scene has no music
//   sets: orphanage (+ fx orphsign) · dorm · vegpatch (+ fx plants · cls "grown": ripe) · messhall (+ fx feast)
//   subtitles: every line ≥ 1s + 1s per 5 characters (spaces not counted), never under 2s — each line carries its own sec (GL), the scene is their sum
//   cover: spine { garden } (no logo · the Korean title big down the spine, old-style handwriting · the English title small in a classic serif · 1 still)
//     · front { garden } (the garden · Kiki in the middle holding the dinner · Dean, Chloe, Thomas left · the director, Victoria, Jay right, smaller
//       · the promo line on top · the titles at the foot · a gold star badge) · back { garden } (2 stills · 주연 · plot · 제작년월일 · 2 stills)
const garden = () => {
    const P = n => findPid(n);
    const KIKI = "Kiki", DEAN = "Dean", CHLOE = "Chloe", DIR = "Orphanage Director", THOMAS = "Thomas", JAY = "Jay", VIC = "Victoria", O1 = "Orphan #1", O2 = "Orphan #2";
    const GL = (who, text, meta = {}) => [who, text, { sec: Math.max(2, Math.round((1 + text.replace(/\s+/g, "").length / 5) * 10) / 10), ...meta }];
    const SEC = lines => Math.ceil(lines.reduce((a, l) => a + l[2].sec, 0));
    // Scene 1 · 고아원 — the new girl · Thomas sneers, Chloe and Jay laugh · the director scolds · Dean comforts her
    const S1 = [
        GL("", "Earth Orphanage. 원장이 Dean, Chloe, Thomas, Jay에게 새로 온 아이를 소개한다.", {}),
        GL(DIR, "얘들아, 오늘부터 함께 지내게 될 새 친구 Kiki란다.", { expr: "happy", pose: "wave", to: KIKI }),
        GL("", "수줍어하는 Kiki가 조심스럽게 인사를 건넨다.", { set: { [KIKI]: { expr: "shy" } } }),
        GL(KIKI, "아, 안녕… 나는 Kiki라고 해…", { expr: "shy", pose: "wave" }),
        GL(THOMAS, "흥, Earth Orphanage에서는 너 같은 풋내기는 적응하기 힘들걸?", { expr: "smug", pose: "point", to: KIKI }),
        GL("", "Chloe와 Jay가 깔깔 웃는다.", { sfx: "laugh", set: { [CHLOE]: { act: "laugh", expr: "excited" }, [JAY]: { act: "laugh", expr: "excited" } } }),
        GL(DIR, "그만들 하렴!!! 새 친구한테 그게 무슨 짓이니!", { expr: "angry", pose: "hips", set: { [CHLOE]: { act: "", expr: "sweat" }, [JAY]: { act: "", expr: "sweat" }, [THOMAS]: { expr: "sweat" } } }),
        GL("", "풀이 죽은 Kiki에게 Dean이 다가온다.", { set: { [KIKI]: { expr: "sad" } } }),
        GL(DEAN, "당분간은 적응하기 힘들 거야. 그래도 꼭 이겨 내.", { expr: "happy", to: KIKI }),
        GL(KIKI, "고마워, Dean…", { expr: "shy", to: DEAN })];
    // Scene 2 · 여자 기숙사 — the fake cockroach · Kiki cries · "scaredy-cat" · lights out
    const S2 = [
        GL("", "여자 고아들이 지내는 기숙사. Kiki가 들어오기 전, Chloe가 재빨리 골탕 먹일 준비를 한다.", { set: { [CHLOE]: { expr: "evil" } } }),
        GL("", "Chloe가 Kiki의 침대 안에 가짜 바퀴벌레 모형을 넣어 둔다.", { pop: { e: "🪳", at: CHLOE } }),
        GL(CHLOE, "쉿, Victoria! 조용히 해.", { expr: "evil", to: VIC }),
        GL("", "Kiki가 방으로 들어온다.", { sfx: "door", set: { [KIKI]: { gone: false } } }),
        GL("", "침대에 누우려던 Kiki가 바퀴벌레를 발견한다!", { pop: { e: "🪳", at: KIKI }, set: { [KIKI]: { expr: "shock" } } }),
        GL(KIKI, "꺄아악!!! 바, 바퀴벌레!!!", { expr: "scared", act: "shake", sfx: "scream" }),
        GL("", "소스라치게 놀란 Kiki가 그만 울음을 터뜨린다.", { sfx: "sob", set: { [KIKI]: { expr: "cry" } } }),
        GL("", "그 모습을 보고 한바탕 웃음을 터뜨리는 Chloe와 Victoria.", { sfx: "laugh", set: { [CHLOE]: { act: "laugh", expr: "excited" }, [VIC]: { act: "laugh", expr: "excited" } } }),
        GL(CHLOE, "그거 가짜 바퀴벌레야! 겁쟁이~", { expr: "tongue", to: KIKI }),
        GL(VIC, "겁쟁이래요~ 겁쟁이래요~", { expr: "tongue", to: KIKI }),
        GL("", "소동을 듣고 고아원 원장이 달려온다.", { sfx: "door", set: { [DIR]: { gone: false }, [CHLOE]: { act: "" }, [VIC]: { act: "" } } }),
        GL(DIR, "빨리 불 끄고 자거라!", { expr: "angry", pose: "hips" }),
        GL("", "원장이 방의 불을 꺼 버린다.", { light: "off", sfx: "switch" })];
    // Scene 3 · 고아원 정원 — the garden project · peppers, mint · Jay, ill · Kiki helps him with his potatoes · and Chloe with her strawberries
    const S3 = [
        GL("", "고아원 정원. 원장이 Kiki, Dean, Chloe, Thomas, Victoria를 불러 모은다.", {}),
        GL(DIR, "오늘은 아주 중요한 프로젝트가 있단다. 그런데… Jay는 어디 있니?", { expr: "blank" }),
        GL(DEAN, "Jay는 아파서 쉬고 있어요.", { expr: "sad" }),
        GL(DIR, "드디어 우리 고아원에도 새로운 정원이 생겼단다!", { expr: "excited", pose: "both" }),
        GL(DIR, "각자 원하는 야채와 과일을 심어서, 그걸로 맛있는 걸 만들어 먹을 거예요.", { expr: "happy", pose: "point" }),
        GL(KIKI, "Dean, 너는 정원에 뭘 심을 거야?", { expr: "happy", to: DEAN }),
        GL(DEAN, "나는 매운 걸 좋아해서, 고추를 심을 거야.", { expr: "happy", hold: "seeds", set: { [DEAN]: { hold: "seeds" } } }),
        GL(KIKI, "나는 민트가 좋아. 스파게티에 민트를 넣어 먹을 거야!", { expr: "excited", hold: "seeds" }),
        GL("", "Kiki가 민트를 심을 준비를 한다.", { set: { [KIKI]: { hold: "seeds", act: "kneel" } } }),
        GL("", "그때, 아픈 몸을 이끌고 Jay가 정원을 찾아온다.", { sfx: "cough", set: { [JAY]: { gone: false, expr: "sad", hold: "seeds" } } }),
        GL(JAY, "콜록… 나는 감자를 심고 싶은데… 혹시 도와줄 친구 없을까?", { expr: "sad", sfx: "cough" }),
        GL(THOMAS, "우리도 바빠. 근데 넌 왜 맨날 아프냐?", { expr: "annoyed", to: JAY }),
        GL(CHLOE, "맞아, 하필 이럴 때 아프고 난리야.", { expr: "roll", to: JAY }),
        GL("", "그때, Kiki가 발 벗고 나선다.", { set: { [KIKI]: { act: "", expr: "happy" } } }),
        GL(KIKI, "내가 도와줄게! 감자 씨앗 이리 줘.", { expr: "happy", pose: "wave", to: JAY }),
        GL("", "Kiki가 Jay의 감자 씨앗을 받아 든다.", { set: { [JAY]: { hold: "" } } }),
        GL(JAY, "정말…? 고마워, Kiki…!", { expr: "love", to: KIKI }),
        GL("", "한편, 딸기를 심으려던 Chloe는 난감한 표정이다.", { set: { [CHLOE]: { hold: "tray", expr: "sweat" } } }),
        GL(CHLOE, "이 묘판을 어떻게 설치해야 할지 모르겠어…", { expr: "sweat" }),
        GL(KIKI, "내가 도와줄게! 이렇게 하면 돼.", { expr: "happy", pose: "point", to: CHLOE }),
        GL("", "Kiki가 묘판 설치를 도와주자, Chloe가 감격한다.", { sfx: "pop", set: { [CHLOE]: { hold: "", expr: "love" } } }),
        GL(CHLOE, "Kiki… 우리가 너한테 못되게 군 거, 정말 미안해.", { expr: "sad", to: KIKI }),
        GL(KIKI, "괜찮아, Chloe. 네 사과 받아 줄게!", { expr: "happy", to: CHLOE }),
        GL("", "이를 지켜보던 고아원 원장이 흐뭇하게 미소 짓는다.", { set: { [DIR]: { expr: "love" } } })];
    // Scene 4 · 고아원 정원 (며칠 뒤) — everything has grown · "it's all thanks to Kiki" · a round of applause
    const S4 = [
        GL("", "며칠이 지나고, 날이 밝았다.", {}),
        GL("", "원장이 아이들을 모두 정원으로 불러 모은다.", {}),
        GL(DIR, "자, 보렴! 우리가 심은 고추, 민트, 감자, 딸기, 오이가 이렇게 잘 자랐단다!", { expr: "excited", pose: "both" }),
        GL(CHLOE, "이게 다 Kiki 덕분이에요!", { expr: "excited", pose: "point", to: KIKI }),
        GL(DIR, "새로운 친구 Kiki 덕분에, 우리가 이 프로젝트를 무사히 마칠 수 있었어요.", { expr: "happy" }),
        GL(DIR, "다 같이 Kiki에게 박수!", { expr: "excited", pose: "both" }),
        GL("", "모두의 박수갈채를 받는 Kiki.", { sfx: "clap", set: { [KIKI]: { expr: "shy" }, [O1]: { act: "hop" }, [O2]: { act: "hop" } } }),
        GL(DEAN, "Kiki, 정말 잘했어!", { expr: "happy", pose: "wave", to: KIKI, set: { [O1]: { act: "" }, [O2]: { act: "" } } })];
    // Scene 5 · 식당 — the dinner from the garden · potato salad · spicy cucumbers · sweet strawberries · mint spaghetti · fade out
    const S5 = [
        GL("", "고아원 식당. 원장이 맛있는 음식을 한가득 차려 놓았다.", {}),
        GL(DIR, "모두 여러분들 덕분이란다. 음식이 아주 맛있게 잘 나왔어요! 마음껏 즐기렴.", { expr: "happy", pose: "both" }),
        GL(JAY, "내가 심은 감자로 만든 감자샐러드야! 진짜 맛있다!", { expr: "excited" }),
        GL(THOMAS, "오이무침이… 살짝 맵네?", { expr: "sweat" }),
        GL(DEAN, "내가 심은 고추가 좀 맵거든. 이것도 못 먹으면 남자가 아니지~", { expr: "tongue", to: THOMAS }),
        GL(VIC, "Chloe가 심은 딸기, 너무 달콤해!", { expr: "love", to: CHLOE }),
        GL(CHLOE, "이게 다 Kiki 덕분이야.", { expr: "happy", to: KIKI }),
        GL(CHLOE, "Kiki, 민트 넣은 스파게티 무지 맛있다! 정원 프로젝트 도와줘서 고마워.", { expr: "love", to: KIKI }),
        GL("", "모두가 즐겁게 음식을 즐기는 가운데, 화면이 천천히 흐려진다…", { add: "fadeout" })];
    const ALL9 = [O1, THOMAS, CHLOE, DIR, KIKI, DEAN, VIC, JAY, O2];
    return {
        id: "m_garden", builtin: true,
        en: "Garden", ko: "정원",
        brand: "ground", nation: "Ground Town", date: "2026-12-03", creator: "James", stock: { maps: 98, shops: 102, spread: true }, bodyCount: [],
        genres: ["드라마"], rating: "green", stars: 1, quality: 7, lgbtq: false,
        cast: [
            { ko: "씨앗개미", pid: P("씨앗개미"), role: KIKI, part: "lead" },
            { ko: "물질만능주의두리안", pid: P("물질만능주의두리안"), role: DEAN, part: "lead" },
            { ko: "빙그레철쭉", pid: P("빙그레철쭉"), role: CHLOE, part: "lead" },
            { ko: "언니야개미", pid: P("언니야개미"), role: DIR, part: "lead" },
            { ko: "지그재그사과", pid: P("지그재그사과"), role: THOMAS, part: "lead" },
            { ko: "구운감자", pid: P("구운감자"), role: JAY, part: "support" },
            { ko: "샐리구더기", pid: P("샐리구더기"), role: VIC, part: "support" },
            { ko: "깐마늘", pid: P("깐마늘"), role: O1, part: "extra" },
            { ko: "범블비", pid: P("범블비"), role: O2, part: "extra" }
        ],
        plot: "Earth Orphanage에 새로운 고아 친구 'Kiki'가 들어오게 된다. 그녀는 기존의 고아 친구들의 텃세에 힘들어하지만, 고아원에서 실시하는 특별한 프로젝트를 통해 그들과의 큰 우정을 키우게 된다.",
        tagline: "땅속마을 영화 사상 최대의 명작!!",
        music: "gardentitle",
        cover: {
            // 중간표지: no logo · 정원 big down the spine in old-style handwriting · Garden small in a classic serif under it · one still under that
            spine: { garden: true, sub: "none", still: { bg: "vegpatch", cls: "grown", who: [{ r: KIKI, expr: "happy", pose: "both", hold: "seeds" }] } },
            // 앞표지: the garden full of peppers, strawberries, cucumbers, potatoes · Kiki in the middle with the dinner · three on each side, smaller
            //   · the promo line on top · 정원 + Garden at the foot · a gold star badge: "Gamblers 시즌 4 우승자 '씨앗개미' 주연!!"
            front: { garden: { center: KIKI, left: [DEAN, CHLOE, THOMAS], right: [DIR, VIC, JAY], badge: ["Gamblers 시즌 4", "우승자", "'씨앗개미'", "주연!!"] } },
            // 뒷표지: 2 stills on top · 주연 · the plot · 제작년월일 · 2 stills at the foot (no logo, no titles, no promo)
            back: { garden: true, stills: [
                { bg: "orphanage", who: [{ r: DIR, expr: "happy", pose: "wave" }, { r: KIKI, expr: "shy" }, { r: THOMAS, expr: "smug", pose: "point" }] },
                { bg: "dorm", who: [{ r: KIKI, expr: "cry" }, { r: CHLOE, expr: "tongue" }, { r: VIC, expr: "excited" }] },
                { bg: "vegpatch", who: [{ r: KIKI, expr: "happy", pose: "point" }, { r: CHLOE, expr: "love", hold: "tray" }, { r: JAY, expr: "love" }] },
                { bg: "messhall", who: [{ r: DEAN, expr: "tongue" }, { r: KIKI, expr: "happy", hold: "plate" }, { r: CHLOE, expr: "love" }] }] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 10, style: "garden", music: "gardentitle", amb: ["birds", "wind"], koAt: 5000 },
            { k: "cast", sec: 10, only: [KIKI, DEAN, CHLOE, THOMAS], pairs: true },
            { k: "scene", n: 1, place: "고아원", music: "stop", sec: SEC(S1), bg: "orphanage", fx: "orphsign", amb: ["room"], who: [DEAN, CHLOE, DIR, KIKI, THOMAS, JAY],
                cast: { [DEAN]: { expr: "happy" }, [CHLOE]: { expr: "smug" }, [DIR]: { expr: "happy" }, [KIKI]: { expr: "shy" }, [THOMAS]: { expr: "smug" }, [JAY]: { expr: "happy" } }, lines: S1 },
            { k: "scene", n: 2, place: "여자 기숙사", music: "stop", sec: SEC(S2), bg: "dorm", amb: ["room", "crickets"], who: [CHLOE, VIC, KIKI, DIR],
                cast: { [CHLOE]: { expr: "evil" }, [VIC]: { expr: "smug" }, [KIKI]: { gone: true, expr: "happy" }, [DIR]: { gone: true, expr: "angry" } }, lines: S2 },
            { k: "scene", n: 3, place: "고아원 정원", music: "stop", sec: SEC(S3), bg: "vegpatch", fx: "plants", amb: ["birds", "wind"], who: [THOMAS, CHLOE, DIR, KIKI, DEAN, VIC, JAY],
                cast: { [THOMAS]: { expr: "blank" }, [CHLOE]: { expr: "smug" }, [DIR]: { expr: "happy" }, [KIKI]: { expr: "happy" }, [DEAN]: { expr: "happy" }, [VIC]: { expr: "blank" }, [JAY]: { gone: true } }, lines: S3 },
            { k: "scene", n: 4, place: "고아원 정원 · 며칠 뒤", music: "stop", sec: SEC(S4), bg: "vegpatch", cls: "grown", fx: "plants", amb: ["birds", "wind"], who: ALL9,
                cast: Object.fromEntries(ALL9.map(r => [r, { expr: "happy" }])), lines: S4 },
            { k: "scene", n: 5, place: "식당", music: "stop", sec: SEC(S5), bg: "messhall", fx: "feast", amb: ["room", "chatter"], who: ALL9,
                cast: { ...Object.fromEntries(ALL9.map(r => [r, { expr: "happy" }])), [KIKI]: { expr: "happy", hold: "plate" } }, lines: S5 },
            { k: "end", sec: 6, text: "The End", music: "gardentitle" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 사랑의 공식 (Geometric Love · Polycinema · Dylan)
//   how the Shape folk fall in love — a square man and a round woman meet on the street, and inside their minds the math signals,
//   the close-ups and the hormones do the rest · no dialogue at all: only the narration and the math signals (♡ = □ + ○)
//   title: { style: "geomatrix" } — a matrix of falling math symbols and numbers · the English title glows in, the Korean title under it
//   music: geotitle (the title · The End) · geostreet (scene 1, the first meeting) · geolove (scenes 2 · 3, slow and romantic)
//   sets: street (scenes 1 · 3) · mathmind (the brain and body drawn in math symbols) · fx geosig (sparks · "geo-spark" / "geo-sig")
//     · fx mathsig (signals between the two · "geo-hormone": the hormone molecules rise) · scene 2 has two close-ups (close: true)
//   subtitles: every line ≥ 1s + 1s per 5 characters (spaces not counted), never under 2s — each line carries its own sec (GE), the scene is their sum
//   cover: spine (the logo · 사랑의 공식 down the spine, big · Geometric Love small beside it · 1 still)
//     · front { geo } (the logo · the titles across · the math matrix with Man and Woman facing each other, a love current between them · 1 still · 주연 · 제작년월일)
//     · back { geo } (the logo · 4 stills · the plot · 제작년월일 · the promo line, softly glowing)
const geometricLove = () => {
    const P = n => findPid(n);
    const MAN = "Man", WOMAN = "Woman";
    // (a line's own sec only makes it stay longer — never shorter than the reading pace)
    const GE = (who, text, { sec = 0, ...meta } = {}) => [who, text, { ...meta, sec: Math.max(2, sec, Math.round((1 + text.replace(/\s+/g, "").length / 5) * 10) / 10) }];
    const SEC = lines => Math.ceil(lines.reduce((a, l) => a + l[2].sec, 0));
    // Scene 1 · 길거리 (낮) — walking · they meet · the first spark
    const S1 = [
        GE("", "Polynesia의 어느 맑은 날. 도형족 Man이 길을 걷고 있다.", { set: { [MAN]: { expr: "cool" } } }),
        GE("", "Man은 늘 그렇듯, 반듯한 걸음으로 직선을 그리며 걷는다.", {}),
        GE("", "맞은편에서, 도형족 Woman이 걸어온다.", { set: { [WOMAN]: { gone: false, expr: "happy" } } }),
        GE("", "두 사람의 눈이 마주치는 순간—", { sfx: "pop", set: { [MAN]: { expr: "shock" }, [WOMAN]: { expr: "shock" } } }),
        GE("", "⚡ 찌릿! 첫 만남부터 설레는 스파크가 터진다!", { sfx: "zap", flash: "white", add: "geo-spark", pop: { e: "⚡", at: MAN }, set: { [MAN]: { expr: "shy" }, [WOMAN]: { expr: "shy" } } }),
        GE("", "□ ⚡ ○", { sec: 3, pop: { e: "💗", at: WOMAN } }),
        GE("", "Man의 꼭짓점이 살짝 붉어지고, Woman의 곡선이 파르르 떨린다.", { set: { [MAN]: { expr: "sweat" }, [WOMAN]: { expr: "shy" } } }),
        GE("", "두 사람은 걸음을 멈춘 채, 한참 동안 서로를 바라본다.", { set: { [MAN]: { expr: "love" }, [WOMAN]: { expr: "love" } } })];
    // Scene 2 · 뇌와 신체를 형상화한 수학 기호 공간 — the signals · slowly drawn to each other
    const S2A = [
        GE("", "도형족의 뇌 안. 수학적인 시그널이 오고 가기 시작한다.", { sec: 6 }),
        GE("", "□ → ○   신호 발신", { sec: 4, sfx: "beam" }),
        GE("", "○ → □   신호 수신", { sec: 4, sfx: "beam" }),
        GE("", "□ ⇄ ○   주파수 동기화 중…", { sec: 4, sfx: "beam" }),
        GE("", "신호가 오갈 때마다, 두 사람 사이의 거리가 조금씩 줄어든다.", { sec: 6 }),
        GE("", "두 사람이 천천히, 아주 천천히 서로에게 이끌린다.", { sec: 7, set: { [MAN]: { act: "sway" }, [WOMAN]: { act: "sway" } } })];
    // · the close-up: Man — four straight sides, four right angles
    const S2B = [
        GE("", "Man의 반듯한 네 변, 흔들림 없는 네 개의 꼭짓점.", { sec: 6 }),
        GE("", "∠A = ∠B = ∠C = ∠D = 90°", { sec: 5 })];
    // · the close-up: Woman — the endless smooth curve
    const S2C = [
        GE("", "Woman의 끝없이 매끄러운 곡선. 시작도 끝도 없는 원.", { sec: 6 }),
        GE("", "x² + y² = r²   ·   π = 3.14159…", { sec: 5 })];
    // · the senses wake · the hormones react · they fall in love
    const S2D = [
        GE("", "감각이 깨어난다. 몸 안에서 화학적인 호르몬이 반응하기 시작한다.", { sec: 7, add: "geo-hormone", sfx: "spell" }),
        GE("", "도파민 C₈H₁₁NO₂ ↑   ·   옥시토신 ↑", { sec: 5 }),
        GE("", "□ + ○ = ♡", { sec: 5, sfx: "bell", pop: { e: "💞", at: WOMAN }, set: { [MAN]: { expr: "love" }, [WOMAN]: { expr: "love" } } }),
        GE("", "그렇게, 두 사람은 사랑에 빠진다.", { sec: 6 })];
    // Scene 3 · 길거리 (낮) — they accept it · a smile for each other · only the signals
    const S3 = [
        GE("", "다시 길거리. Man과 Woman은 자신의 설렘과 이끌림을 받아들인다.", { sec: 7 }),
        GE("", "그리고 서로를 향해 방긋 웃는다.", { sec: 5, add: "geo-sig", set: { [MAN]: { expr: "happy" }, [WOMAN]: { expr: "happy" } } }),
        GE("", "말 한마디 없이도, 두 사람은 서로의 언어를 완벽하게 이해한다.", { sec: 7 }),
        GE("", "□ ♡ ○", { sec: 4, sfx: "giggle", pop: { e: "💗", at: MAN } }),
        GE("", "∞", { sec: 5, set: { [MAN]: { act: "hop" }, [WOMAN]: { act: "hop" } } })];
    return {
        id: "m_geometric_love", builtin: true,
        en: "Geometric Love", ko: "사랑의 공식",
        brand: "poly", nation: "Polynesia", date: "824-03-13", creator: "Dylan", stock: { maps: 21, shops: 28, spread: true }, bodyCount: [],
        genres: ["로맨스", "드라마"], rating: "green", stars: 4, quality: 3, lgbtq: false,
        cast: [
            { ko: "S네모", pid: P("S네모"), role: MAN, part: "lead" },
            { ko: "기쁨동글이", pid: P("기쁨동글이"), role: WOMAN, part: "lead" }
        ],
        plot: "세간에 공개되지 않았던 도형족들의 사랑 방식. 이 영화는 도형족의 기호학적인 케미스트리가 어떤 식으로 사랑이라는 감정에 다다르는지를 보여준다.",
        tagline: "그동안 아무도 눈치 채지 못했던 도형족의 사랑 언어!",
        music: "geotitle",
        cover: {
            // 중간표지: the logo · 사랑의 공식 big down the spine · Geometric Love small beside it · one still (the two in the math space)
            spine: { sub: "side", bg: "linear-gradient(180deg, #020617, #0b2f3a 60%, #3b0a45)", koColor: "#f9a8d4", enColor: "#67e8f9",
                still: { bg: "mathmind", who: [{ r: MAN, expr: "love" }, { r: WOMAN, expr: "love" }] } },
            // 앞표지: the logo · 사랑의 공식 big across + Geometric Love small · the math matrix, Man and Woman facing each other,
            //   a love current flowing between them · 1 still · 주연 · 제작년월일 (no plot · no promo)
            front: { geo: { left: MAN, right: WOMAN, still: { bg: "street", who: [{ r: MAN, expr: "shy" }, { r: WOMAN, expr: "shy" }] } } },
            // 뒷표지: the logo · 4 stills · the plot · 제작년월일 · the promo line glowing softly (no titles · no cast)
            back: { geo: true, stills: [
                { bg: "street", who: [{ r: MAN, expr: "shock" }, { r: WOMAN, expr: "shock" }] },
                { bg: "mathmind", who: [{ r: MAN, expr: "cool" }] },
                { bg: "mathmind", who: [{ r: WOMAN, expr: "shy" }] },
                { bg: "street", who: [{ r: MAN, expr: "happy" }, { r: WOMAN, expr: "happy" }] }] }
        },
        script: [
            { k: "brand", sec: 4 },
            { k: "title", sec: 12, style: "geomatrix", music: "geotitle", koAt: 5500 },
            { k: "cast", sec: 8, parts: ["lead"] },
            { k: "scene", n: 1, place: "길거리 (낮)", music: "geostreet", sec: SEC(S1), bg: "street", fx: "geosig", amb: ["birds", "chatter"], who: [MAN, WOMAN],
                cast: { [MAN]: { expr: "cool" }, [WOMAN]: { expr: "happy", gone: true } }, lines: S1 },
            { k: "scene", n: 2, place: "뇌와 신체를 형상화한 수학 기호 공간", music: "geolove", sec: SEC(S2A), bg: "mathmind", fx: "mathsig", who: [MAN, WOMAN],
                cast: { [MAN]: { expr: "blank" }, [WOMAN]: { expr: "blank" } }, lines: S2A },
            { k: "scene", n: 2, place: "수학 기호 공간 · Man", sec: SEC(S2B), bg: "mathmind", fx: "mathsig", close: true, who: [MAN],
                cast: { [MAN]: { expr: "cool" } }, lines: S2B },
            { k: "scene", n: 2, place: "수학 기호 공간 · Woman", sec: SEC(S2C), bg: "mathmind", fx: "mathsig", close: true, who: [WOMAN],
                cast: { [WOMAN]: { expr: "shy" } }, lines: S2C },
            { k: "scene", n: 2, place: "수학 기호 공간", sec: SEC(S2D), bg: "mathmind", fx: "mathsig", who: [MAN, WOMAN],
                cast: { [MAN]: { expr: "shy", act: "sway" }, [WOMAN]: { expr: "shy", act: "sway" } }, lines: S2D },
            { k: "scene", n: 3, place: "길거리 (낮)", sec: SEC(S3), bg: "street", fx: "geosig", amb: ["birds"], who: [MAN, WOMAN],
                cast: { [MAN]: { expr: "love" }, [WOMAN]: { expr: "love" } }, lines: S3 },
            { k: "end", sec: 7, text: "The End", music: "geotitle" }
        ]
    };
};
// ---------------------------------------------------------------- ⭐ built-in movie: 유령들의사랑 (Ghost Love · James · Ghost Reels)
//   a plain ghost girl falls for the singer of the rock band Hotz — a 강시 — and her parents won't have it, until he sings for her
//   music (the admin's own songs): audio/movies/ghost_love_song1.mp3 (the title · the cast · The End and the credits)
//     · song3 (Scene 2: Hotz on stage) · song2 (Scene 4: the dates) · song4 (Scene 6: the pub, no words) · song5 (Scene 8: the song for Gina)
//     — each scene song plays once ("#x1") and the scene's lines are timed to it · synth "ghostclub" (the loud club before Hotz comes on)
//   title: { style: "ghostsky" } — a soft pink sky, clouds drifting · the English title in a lyrical script fades in and away, then the Korean title
//   cast: { stills } — on the same sky, one actor at a time: a still of them on one side (left · right in turn), the name and the role on the other
//   sets: clubout (클럽 밖 · 도시의 저녁) · clubhall (클럽 공연장, looking at the stage) · clubstage (the stage itself) · pub (술집)
//     · house · park · restaurant · cafe (the 투명주스 date)
//   fx: glclub (club beams · "lights-down": the club goes dark, the spotlight on the stage) · glstage (the drum kit · amps · spotlights)
//     · glmem (a thought cloud over Gina — "mem-on" · "mem-1" first meeting · "mem-2" the date · "mem-3" the parents say no) · glticket (the ticket, close-up)
//   cover: spine { ghost } (the logo · Ghost Love big down the spine in pink Gowun Batang · 유령들의사랑 small beside it, Nanum Gothic · a random still)
//     · front { ghost } (the admin's picture, 부야's legs taken off · the logo · the promo line in rainbow Dotum under "Ghost Love" · a still tilted 45° under 부야)
//     · back { ghost } (no logo · 3 stills down the left · the Korean title across on the right · 주연 부야 · 종이강시 · the plot · 제작년월일 · the promo line under it all)
const GL_SONG = n => `audio/movies/ghost_love_song${n}.mp3`;
const GL_FRONT = "images/movies/ghost_love_front.jpg";
const ghostLove = () => {
    const P = n => findPid(n);
    const GINA = "Gina", KEITH = "Keith", EVELYN = "Evelyn", MOM = "Gina's Mom", DAD = "Gina's Dad", SIMON = "Simon",
        GUITAR = "Guitarist", DRUM = "Drummer", G1 = "Groupie #1", G2 = "Groupie #2";
    // every line: 1 second + 1 second per 5 letters (spaces not counted), at least 2 seconds · a line's own sec only makes it longer
    const GL = (who, text, { sec = 0, ...meta } = {}) => [who, text, { ...meta, sec: Math.max(2, sec, Math.round((1 + text.replace(/\s+/g, "").length / 5) * 10) / 10) }];
    const SEC = lines => Math.ceil(lines.reduce((a, l) => a + l[2].sec, 0) * 10) / 10;
    const sc = (n, place, bg, who, cast, lines, o = {}) => ({ k: "scene", n, place, bg, who, cast, lines, sec: SEC(lines), ...o });
    const STAGE = { [GUITAR]: { expr: "cool", hold: "guitar", act: "sway" }, [KEITH]: { expr: "cool", hold: "mic" }, [DRUM]: { expr: "excited", hold: "sticks", act: "hop" } };

    // Scene 1 · 클럽 밖 — the city at dusk · Evelyn waits · Gina, late (no music)
    const S1 = [
        GL("", "도시의 저녁. 거리의 네온사인이 하나둘 켜지기 시작한다."),
        GL("", "클럽 앞. Evelyn이 누군가를 기다리며 서성이고 있다.", { set: { [EVELYN]: { act: "sway" } } }),
        GL(EVELYN, "Gina는 대체 언제 오는 거야…? 벌써 30분이나 지났잖아!", { expr: "annoyed", pose: "hips", set: { [EVELYN]: { act: "" } } }),
        GL(EVELYN, "공연 시작하면 앞자리는 다 뺏길 텐데… 진짜 못 말려!", { expr: "angry", pose: "shrug" }),
        GL("", "그때, 저 멀리서 Gina가 허겁지겁 날아온다.", { sfx: "whoosh", set: { [GINA]: { gone: false, act: "run", expr: "sweat" } } }),
        GL(GINA, "헉… 헉… Evelyn! 정말 미안해!", { expr: "sweat", pose: "both", set: { [GINA]: { act: "" } } }),
        GL(GINA, "길이 너무 막혀서… 유령 버스가 꼼짝을 안 하잖아.", { expr: "sweat", pose: "shrug" }),
        GL(EVELYN, "됐어, 됐어! 곧 공연 시작한단 말이야. 빨리 들어가자!", { expr: "excited", pose: "point", to: GINA }),
        GL(GINA, "응! 가자!", { expr: "happy", pose: "wave", set: { [GINA]: { act: "run" }, [EVELYN]: { act: "run" } } })];
    // Scene 2 · 클럽 공연장 — the loud club · the music stops · "Hotz!" · the lights go down, the spotlight on the stage
    const S2A = [
        GL("", "쿵쿵쿵— 시끄러운 클럽 음악이 귀를 때린다.", { sfx: "drum" }),
        GL(EVELYN, "와— 사람 진짜 많다! 오늘 분위기 장난 아닌데?", { expr: "excited", pose: "both" }),
        GL(GINA, "음악 소리가 너무 커서 하나도 안 들려!", { expr: "shock", pose: "wave" }),
        GL("", "그때, 클럽 음악이 뚝 멈춘다.", { music: "stop", sfx: "switch", set: { [GINA]: { act: "", expr: "blank" }, [EVELYN]: { act: "", expr: "blank" }, [G1]: { act: "" }, [G2]: { act: "" } } }),
        GL("", "📢 안내 방송: 오늘 밤의 주인공! 락밴드 'Hotz'를 소개합니다!", { sfx: "bell" }),
        GL("", "클럽 조명이 어두워지고, 스포트라이트가 무대를 환하게 밝힌다.", { add: "lights-down", sfx: "switch" }),
        GL(G1, "꺄아아아—! Hotz!!", { expr: "excited", pose: "both", act: "jump", sfx: "clap" }),
        GL(G2, "Keith!! 사랑해요!!", { expr: "love", pose: "both", act: "jump", sfx: "clap" })];
    // · on the stage — the theme song (song3, 53.5s) begins: from "♪" to the end of S2E the lines add up to the song
    const S2B = [
        GL("", "무대 위. 보컬리스트 Keith와 Hotz 멤버들이 공연을 준비하고 있다."),
        GL(KEITH, "Hotz입니다! 오늘 밤, 제대로 달려 봅시다!", { expr: "cool", pose: "point" }),
        GL("", "♪ 주제가가 흘러나온다!", { sec: 3, music: GL_SONG(3) + "#x1", sfx: "drum", add: "rocking" }),
        GL(KEITH, "♪ 안개 낀 이 밤, 너를 찾아 헤매네~", { sec: 6, expr: "excited", pose: "both", act: "dance" }),
        GL("", "열정적으로 노래하는 Keith.", { sec: 4, set: { [KEITH]: { act: "dance", expr: "excited" } } })];
    const S2C = [
        GL("", "그 순간, Gina와 Keith의 눈이 마주친다.", { sec: 5, set: { [GINA]: { expr: "shock" } } }),
        GL(GINA, "(두근두근…) 저 사람… 너무 멋있어…", { sec: 5, expr: "love", pose: "down" }),
        GL("", "Gina는 친구 Evelyn과 함께 신나게 몸을 흔든다.", { sec: 6, set: { [GINA]: { act: "dance", expr: "excited" }, [EVELYN]: { act: "dance", expr: "excited" } } }),
        GL("", "Groupie들도 질세라 몸을 흔든다.", { sec: 4, set: { [G1]: { act: "dance", expr: "excited" }, [G2]: { act: "dance", expr: "love" } } })];
    const S2D = [
        GL("", "Keith가 Gina를 향해 찡긋— 윙크를 날린다.", { sec: 6, sfx: "kiss", pop: { e: "😉", at: KEITH }, set: { [KEITH]: { expr: "wink", act: "" } } })];
    const S2E = [
        GL("", "Gina도 수줍게 윙크를 돌려준다.", { sec: 5, pop: { e: "💗", at: GINA }, set: { [GINA]: { expr: "wink", act: "" } } }),
        GL("", "흥겨운 락 사운드 속에서, 두 사람의 만감이 교차한다.", { sec: 11, add: "rocking", set: { [GINA]: { expr: "love", act: "sway" }, [EVELYN]: { act: "dance" } } })];
    // · after the song — the lights come back · Keith comes down to them · Evelyn teases Gina out of the club
    const S2F = [
        GL("", "노래가 끝나고, 환호성이 쏟아진다.", { sfx: "clap" }),
        GL(KEITH, "안녕하세요. 저는 락밴드 Hotz의 보컬, Keith예요.", { expr: "happy", pose: "wave", to: GINA }),
        GL(KEITH, "이쪽은 우리 기타리스트, 그리고 저쪽은 드러머예요.", { expr: "happy", pose: "point" }),
        GL(GUITAR, "반가워요~", { expr: "cool", pose: "wave" }),
        GL(DRUM, "안녕! 공연 재밌었어요?", { expr: "excited", pose: "wave" }),
        GL(GINA, "저, 저는 Gina예요. 그리고 여긴 제 친구 Evelyn이에요.", { expr: "shy", pose: "point" }),
        GL(EVELYN, "안녕하세요~ 공연 정말 최고였어요!", { expr: "happy", pose: "wave" }),
        GL(KEITH, "와 줘서 고마워요, Gina.", { expr: "love", to: GINA }),
        GL(EVELYN, "어머어머~ 둘이 눈에서 하트가 뿅뿅 나오던데? 핑크빛이야, 핑크빛!", { expr: "smug", pose: "point", pop: { e: "💗", at: GINA } }),
        GL(GINA, "아, 아니야! 놀리지 마!", { expr: "shy", pose: "both" }),
        GL("", "Evelyn은 Gina를 놀리면서 클럽을 빠져나온다.", { set: { [EVELYN]: { act: "run", expr: "tongue" }, [GINA]: { act: "run", expr: "shy" } } })];
    // Scene 3 · 하우스 — late home · the scolding · Keith calls: a date in the park tomorrow (no music)
    const S3 = [
        GL("", "늦은 밤, Gina가 살금살금 집으로 들어온다.", { set: { [GINA]: { gone: false, act: "sneak" } } }),
        GL(MOM, "Gina! 지금이 몇 시니? 어디를 그렇게 싸돌아다니다 온 거야?", { expr: "angry", pose: "hips", set: { [GINA]: { act: "", expr: "sweat" } } }),
        GL(DAD, "요즘 귀가 시간이 너무 늦구나.", { expr: "annoyed", pose: "hips" }),
        GL(GINA, "에이, 엄마~ 그냥 Evelyn 만나서 놀다 왔어.", { expr: "sweat", pose: "shrug" }),
        GL("", "따르릉— 그때 Gina의 전화가 울린다.", { sfx: "ring", set: { [GINA]: { hold: "phone", expr: "shock" } } }),
        GL(KEITH, "Gina? 나 Keith예요. 늦은 시간에 미안해요."),
        GL(KEITH, "내일… 공원에서 만날래요? 데이트 신청하는 거예요."),
        GL(GINA, "(소곤소곤) …좋아요. 내일 봐요.", { expr: "shy", hold: "phone" }),
        GL("", "뚝.", { hangup: true, set: { [GINA]: { hold: "", expr: "shy" } } }),
        GL(MOM, "누구니?", { expr: "shock", pose: "point" }),
        GL(GINA, "아, 아무도 아니야! 나 들어가서 잘게!", { expr: "sweat", pose: "both", set: { [GINA]: { act: "run" } } }),
        GL("", "Gina는 서둘러 방으로 들어간다.", { sfx: "door", set: { [GINA]: { gone: true } } }),
        GL(DAD, "…저 녀석, 애인이 생긴 거 아니야?", { expr: "annoyed", pose: "point", to: MOM }),
        GL(MOM, "글쎄요… 나도 모르겠어요.", { expr: "blank", pose: "shrug" })];
    // Scene 4 · 공원 — Keith waits · "you look so pretty" · the kiss — then song2 (45.1s) over the dates: the park → the restaurant → 투명주스
    const S4A = [
        GL("", "다음 날, 공원. Keith가 꽃을 들고 Gina를 기다리고 있다.", { set: { [KEITH]: { hold: "rose", act: "sway" } } }),
        GL("", "저 멀리서 예쁘게 꾸민 Gina가 다가온다.", { set: { [GINA]: { gone: false, expr: "shy" }, [KEITH]: { act: "" } } }),
        GL(KEITH, "와… Gina, 오늘 정말 예뻐요.", { expr: "love", hold: "rose", to: GINA }),
        GL(GINA, "정말요…? 고마워요.", { expr: "shy", pose: "down" }),
        GL("", "Keith가 Gina에게 살며시 입맞춤을 한다.", { sfx: "kiss", pop: { e: "💋", at: GINA }, set: { [KEITH]: { act: "kiss", expr: "love" }, [GINA]: { expr: "love" } } })];
    const S4B = [
        GL("", "♪ 공원을 나란히 걸으며 데이트를 즐기는 두 사람.", { sec: 8, music: GL_SONG(2) + "#x1", set: { [KEITH]: { act: "sway" }, [GINA]: { act: "sway" } } }),
        GL("", "함께 웃고, 장난치고, 떠들다 보니 시간 가는 줄 모른다.", { sec: 7, set: { [KEITH]: { act: "hop", expr: "excited" }, [GINA]: { act: "hop", expr: "excited" } } })];
    const S4C = [
        GL("", "식당에 마주 앉아, 맛있는 저녁을 먹는다.", { sec: 8 }),
        GL("", "Keith가 Gina의 입가에 묻은 소스를 닦아 준다.", { sec: 7, pop: { e: "💕", at: GINA }, set: { [GINA]: { expr: "shy" }, [KEITH]: { expr: "love" } } })];
    const S4D = [
        GL("", "마지막은, 고스트족이 제일 좋아하는 투명주스!", { sec: 7 }),
        GL("", "빨대 하나씩 꽂고, 서로 마주 보며 쪼옥— 행복한 하루가 저문다.", { sec: 8, pop: { e: "💞", at: KEITH }, set: { [KEITH]: { expr: "love" }, [GINA]: { expr: "love" } } })];
    // Scene 5 · 하우스 — Gina brings Keith home · Dad: "never!" · Mom leaves too · Keith walks out · Gina cries (no music)
    const S5 = [
        GL("", "며칠 후, Gina는 결심한 듯 Keith를 집으로 데려온다.", { set: { [GINA]: { gone: false }, [KEITH]: { gone: false } } }),
        GL(GINA, "엄마, 아빠. 소개할게요. 제 남자친구, Keith예요!", { expr: "excited", pose: "both" }),
        GL(KEITH, "안녕하세요, 처음 뵙겠습니다. Keith입니다.", { expr: "happy", pose: "wave", to: DAD }),
        GL(DAD, "…뭐? 남자친구? 자네… 강시족이잖아!", { expr: "shock", pose: "point", to: KEITH }),
        GL(DAD, "말도 안 돼! 고스트족과 강시족의 사랑은 절대 반대다!", { expr: "angry", pose: "both", act: "stomp" }),
        GL("", "아빠는 그대로 자리를 박차고 나가 버린다.", { sfx: "door", set: { [DAD]: { gone: true }, [GINA]: { expr: "shock" }, [KEITH]: { expr: "shock" } } }),
        GL(MOM, "어머, 어쩜 좋니… 아빠가 워낙 보수적이셔서…", { expr: "sweat", pose: "shrug" }),
        GL(MOM, "사실 나도… 당연히 고스트족 남자친구일 거라고 생각했단다.", { expr: "sad", pose: "down" }),
        GL("", "엄마도 어쩔 줄 몰라 하며 자리를 떠난다.", { set: { [MOM]: { gone: true } } }),
        GL(GINA, "흑… 흐흑…", { expr: "cry", sfx: "sob" }),
        GL(KEITH, "…내가 강시족인 게 그렇게 잘못인가요?", { expr: "angry", pose: "shrug" }),
        GL("", "화가 난 Keith가 문을 열고 나가 버린다.", { sfx: "door", set: { [KEITH]: { gone: true } } }),
        GL(GINA, "Keith! 가지 마! 제발…!", { expr: "cry", pose: "both", act: "shake" }),
        GL("", "하지만 Keith는 돌아오지 않는다.", { set: { [GINA]: { expr: "cry", act: "" } } })];
    // Scene 6 · 술집 — song4 (22.4s): the two drink without a word · then Simon's idea
    const S6 = [
        GL("", "♪ 늦은 밤, 어느 술집.", { sec: 5, music: GL_SONG(4) + "#x1" }),
        GL("", "Keith는 아무 말 없이 친구 Simon과 술잔을 기울인다.", { sec: 7 }),
        GL("", "Simon은 그저 가슴 아파하는 Keith를 바라볼 뿐이다.", { sec: 7, set: { [SIMON]: { expr: "sad" } } }),
        GL("", "……", { sec: 4 }),
        GL(SIMON, "Keith… 괜찮아?", { expr: "sad", to: KEITH }),
        GL(KEITH, "나도 모르겠어. 어떻게 해야 할지…", { expr: "sad", pose: "shrug" }),
        GL(KEITH, "Simon, 나… Gina를 정말 사랑하게 된 것 같아.", { expr: "cry" }),
        GL(SIMON, "흠… 나한테 좋은 생각이 있어.", { expr: "smug", pose: "point" }),
        GL(SIMON, "Gina의 가족들을 네 공연에 초대해. 무조건!", { expr: "excited", pose: "both", to: KEITH }),
        GL(KEITH, "공연에…? 그래, 한번 해 보자!", { expr: "excited", pose: "point" })];
    // Scene 7 · 하우스 — Gina alone · Evelyn brings the ticket (close-up: Keith's message) · Mom will talk to Dad (no music)
    const S7A = [
        GL("", "홀로 외로워하고 있는 Gina.", { set: { [GINA]: { expr: "sad" } } }),
        GL("", "띵동— 그때 Evelyn이 찾아온다.", { sfx: "bell", set: { [EVELYN]: { gone: false } } }),
        GL(EVELYN, "Gina! Keith가 이걸 꼭 전해 달라고 부탁했어.", { expr: "happy", pose: "point", hold: "ticket", to: GINA }),
        GL(GINA, "이건… 공연 티켓?", { expr: "shock", set: { [GINA]: { hold: "ticket" }, [EVELYN]: { hold: "" } } })];
    const S7B = [
        GL("", "티켓 뒷면에는 Keith의 메시지가 적혀 있다.", { sec: 4 }),
        GL("", "'Gina와 부모님께. 저의 공연에 꼭 와 주셨으면 좋겠습니다. — Keith'", { sec: 7 })];
    const S7C = [
        GL(EVELYN, "나도 같이 갈게. 부모님을 한번 설득해 봐!", { expr: "excited", pose: "point" }),
        GL("", "그때, 엄마가 다가와 티켓을 바라본다.", { set: { [MOM]: { gone: false, expr: "blank" } } }),
        GL(MOM, "아빠한테는 내가 한번 이야기해 볼게.", { expr: "happy", pose: "wave", to: GINA }),
        GL(MOM, "그러니 너무 상심하지 마렴, Gina.", { expr: "happy" }),
        GL(GINA, "엄마… 고마워요.", { expr: "cry", set: { [GINA]: { expr: "happy" } } })];
    // Scene 8 · 클럽 공연장 — the whole family comes · Keith's confession · song5 (82.2s): Gina's memories in a cloud over her head
    //   · the parents soften · "I love you" · they give their blessing · the kiss
    const S8A = [
        GL("", "공연 날 밤. Gina와 Evelyn이 다시 클럽을 찾는다."),
        GL("", "뒤이어 Gina의 엄마와 아빠도 못마땅한 표정으로 들어온다.", { set: { [MOM]: { gone: false, expr: "annoyed" }, [DAD]: { gone: false, expr: "annoyed" } } }),
        GL(GINA, "엄마, 아빠… 와 주셔서 고마워요.", { expr: "shy", to: DAD }),
        GL(DAD, "흥… 네 엄마가 하도 가자고 해서 온 거다.", { expr: "roll", pose: "hips" }),
        GL("", "그때— 스포트라이트가 무대를 비춘다.", { add: "lights-down", sfx: "switch" })];
    const S8B = [
        GL("", "락밴드 Hotz가 공연을 준비한다."),
        GL(KEITH, "노래를 부르기 전에… 꼭 전하고 싶은 말이 있어요.", { expr: "blank" }),
        GL(KEITH, "저는 첫눈에 반한 여자가 있습니다. 그런데 그녀는… 강시족이 아니에요.", { expr: "shy" })];
    const S8C = [
        GL("", "공연 전 갑작스러운 고백에, Gina와 Evelyn이 당황한다.", { set: { [GINA]: { expr: "shock" }, [EVELYN]: { expr: "sweat" }, [DAD]: { expr: "shock" } } })];
    const S8D = [
        GL(KEITH, "하지만 사랑이라면, 종족 따위는 상관없이 극복되어야 한다고 생각해요.", { expr: "cool", pose: "point" }),
        GL(KEITH, "이 노래를… 그녀에게 바칩니다.", { expr: "love" }),
        GL("", "♪", { sec: 3, music: GL_SONG(5) + "#x1", add: "rocking" }),
        GL(KEITH, "♪ 너와 나, 서로 다른 세상에 살아도~", { sec: 6, expr: "love", pose: "both", act: "sway" })];
    const S8E = [
        GL("", "노래가 흐르는 동안, Gina의 머릿속에 Keith와의 추억이 주마등처럼 스쳐 지나간다.", { sec: 9, add: "mem-on" }),
        GL("", "처음 만났던 클럽의 그 밤…", { sec: 9, add: "mem-1" }),
        GL("", "설레었던 공원 데이트…", { sec: 9, add: "mem-2", drop: "mem-1" }),
        GL("", "그리고… 부모님의 반대.", { sec: 9, add: "mem-3", drop: "mem-2" }),
        GL("", "Gina의 눈에서 눈물이 흐른다.", { sec: 7, drop: "mem-3 mem-on", set: { [GINA]: { expr: "cry" } } }),
        GL("", "Evelyn이 Gina의 어깨를 토닥이며 위로해 준다.", { sec: 7, set: { [EVELYN]: { expr: "sad", act: "hug" } } }),
        GL("", "엄마와 아빠도 Keith의 간절한 마음이 통했는지, Gina를 흐뭇하게 바라본다.", { sec: 9, set: { [MOM]: { expr: "happy" }, [DAD]: { expr: "happy" } } })];
    const S8F = [
        GL(KEITH, "♪ 사랑해, 이 노래가 끝나도~", { sec: 8, expr: "love", pose: "both" }),
        GL("", "마지막 기타 소리가 길게 울려 퍼진다.", { sec: 6, set: { [GUITAR]: { act: "dance" } } })];
    const S8G = [
        GL("", "노래가 끝나고, 클럽 안이 박수 소리로 가득 찬다.", { sfx: "clap" }),
        GL(KEITH, "Gina, 정말 사랑해요.", { expr: "love", pose: "both", to: GINA }),
        GL(DAD, "…허허. 내가 졌네. 자네의 진심이 느껴지는군.", { expr: "happy", pose: "shrug" }),
        GL(MOM, "우리도 너희 둘의 사랑을 응원할게!", { expr: "excited", pose: "both" }),
        GL(GINA, "엄마, 아빠…! 고마워요!", { expr: "excited", pose: "both" }),
        GL("", "Keith가 무대에서 내려와 Gina에게 다가간다.", { set: { [KEITH]: { gone: false, expr: "love" } } }),
        GL("", "그리고 두 사람은 뜨겁게 키스한다.", { sec: 5, sfx: "kiss", pop: { e: "💋", at: GINA }, add: "hearts-on", set: { [KEITH]: { act: "kiss", expr: "love" }, [GINA]: { expr: "love" }, [EVELYN]: { expr: "excited", act: "hop" } } })];
    // the four in the audience · Hotz on the stage
    const AUD = [GINA, EVELYN, MOM, DAD];
    return {
        id: "m_ghost_love", builtin: true,
        en: "Ghost Love", ko: "유령들의사랑",
        brand: "ghost", nation: "Foggy Nation", date: "963-11-07", creator: "James", stock: { maps: 25, shops: 25, spread: true }, bodyCount: [],
        genres: ["드라마", "뮤직"], rating: "bam", stars: 4, quality: 3, lgbtq: false,
        cast: [
            { ko: "부야", pid: P("부야"), role: GINA, part: "lead" },
            { ko: "종이강시", pid: P("종이강시"), role: KEITH, part: "lead" },
            { ko: "맨디고스트", pid: P("맨디고스트"), role: EVELYN, part: "lead" },
            { ko: "아줌마고스트", pid: P("아줌마고스트"), role: MOM, part: "support" },
            { ko: "니가뭔데고스트", pid: P("니가뭔데고스트"), role: DAD, part: "support" },
            { ko: "잔잔바리구름", pid: P("잔잔바리구름"), role: SIMON, part: "support" },
            { ko: "아메바인비져블", pid: P("아메바인비져블"), role: "Hotz Member", short: GUITAR, part: "support" },
            { ko: "복구름", pid: P("복구름"), role: "Hotz Member", short: DRUM, part: "support" },
            { ko: "미녀강시", pid: P("미녀강시"), role: G1, part: "extra" },
            { ko: "여자투명인간", pid: P("여자투명인간"), role: G2, part: "extra" }
        ],
        plot: "평범한 고스트족인 Gina는 우연히 친구와 함께 술집에서 공연을 하는 음악가 Keith를 보고 첫 눈에 반한다. 그녀는 Keith를 초대하고 부모님에게 소개하지만, Keith가 강시족이라는 이유로 그를 반대한다.\n실망한 Keith는 Gina를 그리워하고, Gina 또한 부모님의 반대를 무릅쓰고 사랑을 쟁취하기 위해 나서는데......",
        tagline: "헤어나올 수 없는 사랑의 멜로디가 당신의 심금을 울린다!",
        music: GL_SONG(1),
        cover: {
            // 중간표지: the logo · Ghost Love big down the spine (pink, Gowun Batang) · 유령들의사랑 small on its left (Nanum Gothic) · one still, picked at random
            spine: { ghost: true, bg: "linear-gradient(180deg, #1e1033, #3b1a4f 55%, #1e1033)", stillPool: [
                { bg: "clubstage", who: [{ r: KEITH, expr: "cool", hold: "mic", pose: "point" }] },
                { bg: "park", who: [{ r: KEITH, expr: "love" }, { r: GINA, expr: "shy" }] },
                { bg: "cafe", who: [{ r: GINA, expr: "love", hold: "juice" }, { r: KEITH, expr: "love", hold: "juice" }] },
                { bg: "clubout", who: [{ r: EVELYN, expr: "annoyed", pose: "hips" }, { r: GINA, expr: "sweat" }] },
                { bg: "house", who: [{ r: DAD, expr: "angry", pose: "point" }, { r: KEITH, expr: "shock" }] },
                { bg: "pub", who: [{ r: KEITH, expr: "sad", hold: "beer" }, { r: SIMON, expr: "sad" }] }] },
            // 앞표지: the admin's picture (부야's legs and feet taken off) · the logo · the promo line in rainbow Dotum under "Ghost Love"
            //   · a still tilted 45° under 부야 (no cast · no plot)
            front: { ghost: { src: GL_FRONT, promo: "핑/크/빛/로/맨/스...!", still: { bg: "park", who: [{ r: KEITH, expr: "love" }, { r: GINA, expr: "shy" }] } } },
            // 뒷표지: no logo · no English title · 3 stills down the left · 유령들의사랑 across on the right · 주연 (부야 · 종이강시) · the plot · 제작년월일
            //   · the promo line under the stills and the year
            back: { ghost: true, leads: [GINA, KEITH], stills: [
                { bg: "clubstage", who: [{ r: GUITAR, expr: "cool", hold: "guitar" }, { r: KEITH, expr: "excited", hold: "mic", pose: "both" }, { r: DRUM, expr: "excited", hold: "sticks" }] },
                { bg: "restaurant", who: [{ r: KEITH, expr: "love", hold: "plate" }, { r: GINA, expr: "shy" }] },
                { bg: "house", who: [{ r: GINA, expr: "cry" }, { r: DAD, expr: "angry", pose: "point" }, { r: MOM, expr: "sweat" }] }] }
        },
        script: [
            { k: "brand", sec: 5 },
            // 제목 + 배우: song1 (70.2s) — the title 16s and the cast 55s: the song ends as the last supporting actor goes
            { k: "title", sec: 16, style: "ghostsky", music: GL_SONG(1) + "#x1", koAt: 8000 },
            { k: "cast", sec: 55, parts: ["lead", "support"], sky: true, stills: {
                [GINA]: { bg: "park", expr: "happy", pose: "wave" }, [KEITH]: { bg: "clubstage", expr: "cool", hold: "mic", pose: "point" },
                [EVELYN]: { bg: "clubout", expr: "smug", pose: "hips" }, [MOM]: { bg: "house", expr: "happy", pose: "wave" },
                [DAD]: { bg: "house", expr: "annoyed", pose: "hips" }, [SIMON]: { bg: "pub", expr: "smug", hold: "beer" },
                [GUITAR]: { bg: "clubstage", expr: "cool", hold: "guitar" }, [DRUM]: { bg: "clubstage", expr: "excited", hold: "sticks" } } },
            sc(1, "클럽 밖 · 도시의 저녁", "clubout", [EVELYN, GINA], { [EVELYN]: { expr: "annoyed" }, [GINA]: { gone: true } }, S1, { music: "stop", amb: ["cars", "chatter"] }),
            sc(2, "클럽 공연장", "clubhall", [G1, GINA, EVELYN, G2], { [GINA]: { expr: "excited", act: "dance" }, [EVELYN]: { expr: "excited", act: "dance" }, [G1]: { expr: "excited", act: "dance" }, [G2]: { expr: "happy", act: "dance" } }, S2A,
                { music: "ghostclub", fx: "glclub", amb: ["chatter"] }),
            sc(2, "클럽 공연장 · 무대", "clubstage", [GUITAR, KEITH, DRUM], STAGE, S2B, { fx: "glstage", amb: ["crowd"] }),
            sc(2, "클럽 공연장", "clubhall", [G1, GINA, EVELYN, G2], { [GINA]: { expr: "excited" }, [EVELYN]: { expr: "excited", act: "dance" }, [G1]: { expr: "love", act: "jump" }, [G2]: { expr: "excited", act: "jump" } }, S2C,
                { fx: "glclub", cls: "lights-down rocking", amb: ["crowd"] }),
            sc(2, "클럽 공연장 · 무대", "clubstage", [GUITAR, KEITH, DRUM], { ...STAGE, [KEITH]: { expr: "excited", hold: "mic", act: "dance" } }, S2D, { fx: "glstage", cls: "rocking", amb: ["crowd"] }),
            sc(2, "클럽 공연장", "clubhall", [G1, GINA, EVELYN, G2], { [GINA]: { expr: "shy" }, [EVELYN]: { expr: "excited", act: "dance" }, [G1]: { expr: "excited", act: "dance" }, [G2]: { expr: "love", act: "dance" } }, S2E,
                { fx: "glclub", cls: "lights-down", amb: ["crowd"] }),
            sc(2, "클럽 공연장", "clubhall", [EVELYN, GINA, KEITH, GUITAR, DRUM], { [EVELYN]: { expr: "happy" }, [GINA]: { expr: "shy" }, [KEITH]: { expr: "happy", hold: "mic" }, [GUITAR]: { expr: "cool", hold: "guitar" }, [DRUM]: { expr: "happy", hold: "sticks" } }, S2F,
                { fx: "glclub", amb: ["chatter"] }),
            sc(3, "하우스", "house", [MOM, GINA, DAD], { [MOM]: { expr: "annoyed", pose: "hips" }, [DAD]: { expr: "annoyed" }, [GINA]: { gone: true } }, S3,
                { music: "stop", amb: ["room"], call: KEITH, callLate: true }),
            sc(4, "공원", "park", [KEITH, GINA], { [KEITH]: { expr: "happy" }, [GINA]: { gone: true } }, S4A, { amb: ["birds"] }),
            sc(4, "공원 데이트", "park", [KEITH, GINA], { [KEITH]: { expr: "happy" }, [GINA]: { expr: "happy" } }, S4B, { fx: "hearts", amb: ["birds"] }),
            sc(4, "식당 데이트", "restaurant", [KEITH, GINA], { [KEITH]: { expr: "happy", hold: "plate" }, [GINA]: { expr: "happy", hold: "plate" } }, S4C, { amb: ["room"] }),
            sc(4, "투명주스 데이트", "cafe", [KEITH, GINA], { [KEITH]: { expr: "happy", hold: "juice" }, [GINA]: { expr: "happy", hold: "juice" } }, S4D, { fx: "hearts", amb: ["room"] }),
            sc(5, "하우스", "house", [DAD, MOM, GINA, KEITH], { [DAD]: { expr: "blank" }, [MOM]: { expr: "happy" }, [GINA]: { gone: true, expr: "happy" }, [KEITH]: { gone: true, expr: "happy" } }, S5,
                { music: "stop", amb: ["room"] }),
            sc(6, "술집", "pub", [KEITH, SIMON], { [KEITH]: { expr: "sad", hold: "beer" }, [SIMON]: { expr: "blank", hold: "beer" } }, S6, { amb: ["room"] }),
            sc(7, "하우스", "house", [GINA, EVELYN, MOM], { [GINA]: { expr: "sad" }, [EVELYN]: { gone: true }, [MOM]: { gone: true } }, S7A, { music: "stop", amb: ["room"] }),
            sc(7, "하우스 · 공연 티켓", "house", [], {}, S7B, { fx: "glticket", amb: ["room"] }),
            sc(7, "하우스", "house", [GINA, EVELYN, MOM], { [GINA]: { expr: "shock", hold: "ticket" }, [EVELYN]: { expr: "happy" }, [MOM]: { gone: true } }, S7C, { amb: ["room"] }),
            sc(8, "클럽 공연장", "clubhall", AUD, { [GINA]: { expr: "blank" }, [EVELYN]: { expr: "happy" }, [MOM]: { gone: true }, [DAD]: { gone: true } }, S8A, { fx: "glclub", amb: ["chatter"] }),
            sc(8, "클럽 공연장 · 무대", "clubstage", [GUITAR, KEITH, DRUM], { ...STAGE, [GUITAR]: { expr: "cool", hold: "guitar" }, [DRUM]: { expr: "cool", hold: "sticks" } }, S8B, { fx: "glstage", amb: ["crowd"] }),
            sc(8, "클럽 공연장", "clubhall", AUD, { [GINA]: { expr: "blank" }, [EVELYN]: { expr: "happy" }, [MOM]: { expr: "annoyed" }, [DAD]: { expr: "annoyed" } }, S8C, { fx: "glclub", cls: "lights-down", amb: ["crowd"] }),
            sc(8, "클럽 공연장 · 무대", "clubstage", [GUITAR, KEITH, DRUM], { ...STAGE, [GUITAR]: { expr: "cool", hold: "guitar" }, [DRUM]: { expr: "cool", hold: "sticks" } }, S8D, { fx: "glstage", amb: ["crowd"] }),
            sc(8, "클럽 공연장", "clubhall", AUD, { [GINA]: { expr: "love" }, [EVELYN]: { expr: "happy", act: "sway" }, [MOM]: { expr: "blank" }, [DAD]: { expr: "annoyed" } }, S8E, { fx: "glmem", cls: "lights-down", amb: ["crowd"] }),
            sc(8, "클럽 공연장 · 무대", "clubstage", [GUITAR, KEITH, DRUM], { ...STAGE, [KEITH]: { expr: "love", hold: "mic", act: "sway" } }, S8F, { fx: "glstage", cls: "rocking", amb: ["crowd"] }),
            sc(8, "클럽 공연장", "clubhall", [EVELYN, GINA, KEITH, MOM, DAD], { [EVELYN]: { expr: "happy" }, [GINA]: { expr: "cry" }, [KEITH]: { gone: true, hold: "mic" }, [MOM]: { expr: "happy" }, [DAD]: { expr: "happy" } }, S8G,
                { fx: "glclub", amb: ["crowd"] }),
            // 엔딩: The End, then the cast — song1 plays on until the credits are over
            { k: "end", sec: 8, text: "The End", music: GL_SONG(1) + "#x1", style: "ghostsky" },
            { k: "credits", sec: 22, sky: true, step: 1.1 }   // step: one line every 1.1s (slow)
        ]
    };
};
export const builtinMovies = () => [fortuneSwindlers(), helloBaby(), hurryKidMe(), emptyDen(), moonchild(), moonchild2(), moonchild3(), moonchild4(), noSympathy(), modelAcademy(), killer(), moonchild5(), hotGuns(), homeSweetHome(), theBegging(), sarah(), whatsUpTed(), necroChip(), vaginoplasty(), cherryBukie(), airFleet42(), passionLovers(), apocalypse2001(), rolf(), garden(), geometricLove(), ghostLove()];
export const castOf = (m, role) => m.cast.find(c => c.role === role || c.short === role) || m.cast.find(c => c.aka === role) || null;   // aka: another name the same role goes by (a disguise)
export const titleText = m => `${m.ko}${m.en ? ` (${m.en})` : ""}`;
// does a movie fit a shop kind?
export function fitsShop(m, k) {
    if (k.genre && !m.genres.includes(k.genre)) return false;
    if (k.lgbtq && !m.lgbtq) return false;
    if (k.nation && m.nation !== k.nation) return false;
    return m.stars >= k.stars[0] && m.stars <= k.stars[1];
}
