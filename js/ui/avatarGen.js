// =====================================================================
// Player image generator — pure functions, no DOM. buildAvatar(opts)
// returns a 256x256 SVG string drawn from the chosen options; the same
// options + seed always give the same picture ("다시 생성" = new seed).
// Humanoid races (torso + head, neck, arms/hands, legs): rabbit, bunny, bear,
// human, cloud, kalisto, devil, angel, invisible, jiangshi, other.
// 🐜 Ant is drawn like Dark Ant / Black Ant (a dark ant head with antennae on a body in clothes) · 🐰 Dungi like
// Jiggly Wobbly Dungi (a rabbit with long ears and 몽이주름 folds beside the mouth).
// Shape races (a body with arms/legs only, like Melon Donglee):
// smile, donglee, triangle, square, rectangle, trapezoid (+ ghost).
// Head parts are drawn in a head-local frame (head = ellipse 38x36 at
// 0,0) so hair / wigs / hats / glasses fit every body.
// =====================================================================
import * as AR from "./avatarRaces.js";
import { exprParts, swimNames, swimSpec, swimArm, swimTorso, furDefs, furWrap, woolEdge, nudeBits } from "./avatarExtra.js";
import { pinSvg, tatAt } from "./avatarWear.js";
import { costumeAt, costumeNames, costumeHat, costumeParts, NO_CLIP_HATS, BRANDS, brandSvg } from "./avatarCostume.js";
export { BRANDS };
export { EXPRESSIONS, SWIM_SEASON } from "./avatarExtra.js";
export { PINS, PIN_POS, TATTOOS, TAT_AREAS } from "./avatarWear.js";
export { EAR_SHAPES, EAR_SIZES, EAR_INNERS, JS_EARS, JS_FANGS, HALOS, ANGEL_WINGS, DEVIL_HORNS, DEVIL_TAILS, GOB_HORNS, GOB_TEETH, ANT_STYLES, WING_PATS } from "./avatarRaces.js";
const OUT = "#3a2a24";
const f1 = n => +(+n).toFixed(1);
let K = 1; // stroke scale for the current head frame
const sw = n => +(n * K).toFixed(2);

function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const isHex = c => /^#[0-9a-f]{6}$/i.test(c || "");
export function shade(hex, k) { // k < 0 darker, k > 0 lighter
    if (!isHex(hex)) return hex;
    const n = parseInt(hex.slice(1), 16);
    const ch = s => { let v = (n >> s) & 255; v = k < 0 ? v * (1 + k) : v + (255 - v) * k; return Math.round(v).toString(16).padStart(2, "0"); };
    return "#" + ch(16) + ch(8) + ch(0);
}
const lum = hex => { if (!isHex(hex)) return 0.6; const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ------------------------------------------------------------ option lists
// [id, label, body kind (h = humanoid, s = shape), default skin]
export const RACES = [
    ["rabbit", "토끼", "h", "#ffffff"], ["bunny", "버니", "h", "#ffe4ee"], ["bear", "곰돌이", "h", "#b98455"], ["human", "인간", "h", "#f6d3b0"], ["ant", "개미", "h", "#3e2c22"], ["dungi", "덩이", "h", "#7a4a2a"],
    ["smile", "스마일", "s", "#ffd83b"], ["cloud", "구름", "h", "#eaf6ff"], ["kalisto", "칼리스토", "h", "#5cc469"], ["devil", "데빌", "h", "#e2463f"],
    ["angel", "엔젤", "h", "#fff3d6"], ["ghost", "고스트", "s", "#f4f4ff"], ["invisible", "투명인간", "h", "#cfe9ff"], ["jiangshi", "강시", "h", "#b7d9c2"],
    ["donglee", "동글이", "s", "#a8e070"], ["triangle", "삼각형", "s", "#ff9f43"], ["square", "사각형 (정사각형)", "s", "#5fa8ff"], ["rectangle", "직사각형", "s", "#b388ff"],
    ["trapezoid", "사다리꼴", "s", "#4dd0b1"], ["rhombus", "마름모", "s", "#ffd84a"], ["other", "기타 (직접 입력)", "h", "#f6d3b0"],
    // 🧬 race categories (data/races.js): Human Form · Main Animal · Other Animal · Other Shape · Bug · Fruit · Veggie · Flower
    ["goblin", "도깨비", "h", "#5f8bff"], ["teddy", "테디", "h", "#c08a55"], ["rat", "쥐", "h", "#9aa3ad"], ["cat", "고양이", "h", "#ffb870"],
    ["dog", "개", "h", "#e0b07a"], ["bird", "새", "h", "#7ad7ff"], ["hippo", "하마", "h", "#b9a6c8"], ["lion", "사자", "h", "#e8b04a"], ["tiger", "호랑이", "h", "#f39a3a"],
    ["horse", "말", "h", "#a86b3c"], ["pig", "돼지", "h", "#ffb3c7"], ["dolphin", "돌고래", "h", "#7fa7c9"], ["panda", "판다", "h", "#ffffff"], ["kangaroo", "캥거루", "h", "#c98b5a"],
    ["fox", "여우", "h", "#f08a3c"], ["snake", "뱀", "h", "#6abf69"], ["giraffe", "기린", "h", "#f2c66d"], ["animal", "기타 동물 (직접 입력)", "h", "#c9a27a"],
    ["oval", "타원", "s", "#ff9ec4"], ["hexagon", "육각형", "s", "#7ad7ff"], ["pentagon", "오각형", "s", "#c49bff"], ["pacman", "팩맨", "s", "#ffd83b"], ["shape", "기타 도형 (직접 입력)", "s", "#9ad0a0"],
    ["bug", "곤충", "h", "#7cc24a"], ["flower", "꽃", "h", "#ff8fc7"], ["fruit", "과일", "s", "#ff6b6b"], ["veggie", "채소", "s", "#7cb342"], ["noimage", "No Image", "h", "#f6d3b0"]
];
const RACE = Object.fromEntries(RACES.map(r => [r[0], { id: r[0], ko: r[1], kind: r[2], skin: r[3] }]));
const ETH = { dungi: "dungi", "덩이": "dungi", rabbit: "rabbit", bunny: "bunny", bear: "bear", teddy: "teddy", rat: "rat", cat: "cat", goblin: "goblin", human: "human", ant: "ant", smile: "smile", cloud: "cloud", kalisto: "kalisto", devil: "devil", angel: "angel", ghost: "ghost", invisible: "invisible", jiangshi: "jiangshi", donglee: "donglee", triangle: "triangle", square: "square", rectangle: "rectangle", trapezoid: "trapezoid", trepezoid: "trapezoid", rhombus: "rhombus", diamond: "rhombus" };
// 👙 swimwear / lingerie: every race with a humanoid body — i.e. all but Smile · Ghost · Shape · Other Shape · Fruit · Veggie
// (those are drawn as "shape" bodies) — babies too
export const swimOk = id => RACE[id]?.kind === "h" && id !== "noimage";
// 👂 races whose ears can be taken off (귀 없음)
export const EAR_RACES = ["rabbit", "bunny", "bear", "teddy", "rat", "cat", "dungi", "kalisto", "human", "other", "devil", "angel", "jiangshi", "goblin", "dog", "hippo", "tiger", "horse", "pig", "panda", "kangaroo", "fox"];
// 🧑 Human Form races (data/races.js "Human Form": Human · Emo · Emobu · Angel · Devil · Goblin · Jiangshi · Invisible)
//   → 🧑‍🦲 대머리 can be picked · 👶 a Baby is drawn like 오동비네아가 / 총총비네아가 (big round head, dot eyes, rosy cheeks, one curl on top)
export const HUMAN_FORM = ["human", "other", "angel", "devil", "goblin", "jiangshi", "invisible"];
// 🔵 점 (mole · every race): type + where on the face (left / right = as seen in the picture)
export const MOLES = [["normal", "일반점"], ["big", "왕점"], ["ugly", "미운점 (털 한 가닥)"]];
export const MOLE_POS = [["eyeL", "왼쪽 눈밑"], ["eyeR", "오른쪽 눈밑"], ["lipTopL", "왼쪽 입술 위"], ["lipTopR", "오른쪽 입술 위"], ["lipBotL", "왼쪽 입술 밑"], ["lipBotR", "오른쪽 입술 밑"]];
export const raceFromEthnicity = e => ETH[String(e || "").trim().toLowerCase()] || "other";

export const HUMAN_TYPES = [["asian", "동양인"], ["western", "서양인"], ["black", "흑인 (피부색 자동)"]];
export const SKIN_COLORS = [["auto", "인종 기본"], ["#fde0cf", "밝은 살구"], ["#f6d3b0", "살구"], ["#e0ac69", "구릿빛"], ["#a86b3c", "갈색"], ["#5b3a26", "흑갈색"], ["#2b1b14", "검정"], ["#ffffff", "하양"], ["#ffc2d4", "분홍"], ["#e2463f", "빨강"], ["#ff9f43", "주황"], ["#ffd83b", "노랑"], ["#a8e070", "연두"], ["#5cc469", "초록"], ["#7ad7ff", "하늘"], ["#5f8bff", "파랑"], ["#b388ff", "보라"], ["#9aa3ad", "회색"], ["rainbow", "레인보우"]];
export const HAIR_COLORS = [["#1c1a1e", "검정"], ["#4a2e1f", "흑갈색"], ["#7a4a2a", "갈색"], ["#a8703c", "밝은 갈색"], ["#e9c46a", "금발"], ["#f1e9d2", "플래티넘"], ["#c0392b", "빨강"], ["#f08a3c", "주황"], ["#ff7ab8", "분홍"], ["#8e5cf0", "보라"], ["#3f7df0", "파랑"], ["#58d6b3", "민트"], ["#3fae5a", "초록"], ["#9aa3ad", "회색"], ["#ffffff", "흰색"], ["rainbow", "레인보우"]];
export const SEASONS = [["spring", "봄"], ["summer", "여름"], ["fall", "가을"], ["winter", "겨울"], ["special", "🎭 특수 복장"]];
export const HAIR_STYLES = {
    female: ["긴 생머리", "포니테일", "삐삐머리 (양갈래)", "곱슬머리 (히피펌)", "봅컷 (단발)", "히메컷", "똥머리 (번)", "스페이스 번", "웨이브 롱", "픽시 숏컷", "허쉬컷 (레이어드)", "양갈래 땋은 머리", "하프업 번", "사이드 포니테일", "태슬컷 중단발"],
    male: ["댄디컷", "투블럭", "가르마펌 (5:5)", "쉼표머리", "리젠트 (포마드)", "크루컷", "버즈컷 (반삭)", "울프컷", "히피 곱슬펌", "아프로", "모히칸", "장발", "맨번", "드레드", "스파이키 (샤기)"]
};
// [name, type, color 1, color 2, decoration]
const HAT_SPECS = {
    male: [
        ["야구모자 (네이비)", "cap", "#1f3a6b", "#ffffff"], ["스냅백 (블랙)", "snap", "#1c1a1e", "#e2463f"], ["비니 (그레이)", "beanie", "#8b929c", "#6d737c"], ["페도라 (브라운)", "fedora", "#7a4a2a", "#2b1b14"],
        ["버킷햇 (카키)", "bucket", "#7c8452", "#5c6338"], ["베레모 (블랙)", "beret", "#1c1a1e", "#1c1a1e"], ["실크햇 (탑햇)", "tophat", "#1c1a1e", "#c0392b"], ["카우보이 모자", "cowboy", "#b07a3e", "#5a3418"],
        ["밀짚모자", "boater", "#e8c878", "#2b1b14"], ["헌팅캡 (뉴스보이)", "newsboy", "#6b5a48", "#4a3d30"], ["볼캡 (레드)", "cap", "#d6332c", "#ffffff"], ["안전모", "hardhat", "#ffc928", "#d49a00"],
        ["요리사 모자", "chef", "#ffffff", "#e6e6e6"], ["파티 고깔", "cone", "#3f7df0", "#ffd83b", "pom"], ["왕관", "crown", "#f5c542", "#e2463f"], ["선바이저", "visor", "#ffffff", "#1f3a6b"],
        ["두건 (반다나)", "bandana", "#c0392b", "#ffffff"], ["산타 모자", "santa", "#d6332c", "#ffffff"], ["군밤 모자", "trapper", "#6b4a2f", "#e8d8c0"], ["중절모 (그레이 보울러)", "bowler", "#6d737c", "#1c1a1e"]
    ],
    female: [
        ["고급 보넷", "bonnet", "#f6c8d8", "#ffffff"], ["리본 버킷햇", "bucket", "#f3e3c8", "#ff7ab8", "bow"], ["챙 넓은 선햇", "sunhat", "#f0d9a0", "#c0392b"], ["클로슈", "cloche", "#7a3a5a", "#f6c8d8", "flower"],
        ["베레모 (레드)", "beret", "#c0392b", "#c0392b"], ["리본 머리띠", "band", "#ff7ab8", "#ff7ab8", "bow"], ["꽃 화관", "band", "#5cc469", "#ff9fc0", "flowers"], ["티아라", "tiara", "#dfe6f0", "#7ad7ff"],
        ["고양이 귀 머리띠", "band", "#1c1a1e", "#ff9fc0", "cat"], ["폼폼 비니", "beanie", "#ffb3cf", "#ffffff", "pom"], ["볼캡 (핑크)", "cap", "#ff9fc0", "#ffffff"], ["밀짚 리본 모자", "boater", "#e8c878", "#ff7ab8", "bow"],
        ["필박스 + 베일", "pillbox", "#1c1a1e", "#1c1a1e"], ["페도라 (아이보리)", "fedora", "#f3ead8", "#7a4a2a"], ["선바이저 (화이트)", "visor", "#ffffff", "#ff7ab8"], ["헤어 스카프", "bandana", "#58d6b3", "#ffffff"],
        ["산타 모자", "santa", "#d6332c", "#ffffff"], ["왕관 (로즈골드)", "crown", "#f0a8a0", "#ffffff"], ["토끼 귀 머리띠", "band", "#ffffff", "#ffc2d4", "bunny"], ["캉캉 모자 (보터)", "boater", "#ffffff", "#1f3a6b"]
    ]
};
export const HATS = { male: HAT_SPECS.male.map(h => h[0]), female: HAT_SPECS.female.map(h => h[0]) };
// [name, lens shape, half width, half height, frame colour, frame thickness, lens colour (sunglasses)]
const GLASS_SPECS = [
    ["동그란 금테", "round", 9, 9, "#c9a227", 1.6], ["동그란 뿔테", "round", 9.5, 9.5, "#1c1a1e", 3], ["스퀘어 블랙", "soft", 10, 8, "#1c1a1e", 2.6], ["직사각 은테", "rect", 10.5, 6, "#aab2bd", 1.6],
    ["오벌 로즈골드", "round", 10.5, 7, "#e0a090", 1.6], ["캣아이 레드", "cat", 9.5, 7, "#c0392b", 2.6], ["에비에이터 금테", "aviator", 10.5, 8.5, "#c9a227", 1.6], ["하금테 (브로우라인)", "half", 10, 7.5, "#1c1a1e", 1.6],
    ["무테", "rimless", 10, 7, "#8b929c", 0.9], ["육각 금테", "hex", 9.5, 9, "#c9a227", 1.6], ["오버사이즈 투명테", "soft", 12, 10.5, "#d8dee6", 2.6], ["작은 타원 (할머니 안경)", "round", 7, 4.5, "#8b6a3a", 1.6],
    ["하트 핑크", "heart", 9, 9, "#ff7ab8", 2.2], ["팔각 블랙", "octa", 9.5, 9, "#1c1a1e", 2], ["웰링턴 호피", "soft", 10.5, 8.5, "#8a5a2a", 3.2], ["반무테", "half", 10.5, 6.5, "#3f7df0", 1.4],
    ["투브릿지 실버", "aviator", 10, 8, "#aab2bd", 1.8, null, "double"], ["폴리곤 실버", "hex", 10.5, 7.5, "#aab2bd", 1.6], ["굵은 화이트", "soft", 10.5, 8.5, "#ffffff", 3.4], ["외알 안경 (모노클)", "mono", 9, 9, "#c9a227", 1.8]
];
const SUN_SPECS = [
    ["에비에이터 블랙", "aviator", 10.5, 8.5, "#c9a227", 1.6, "#1c1a1e"], ["웨이페어러", "soft", 10.5, 8, "#1c1a1e", 3, "#2a2a30"], ["캣아이 블랙", "cat", 10, 7, "#1c1a1e", 2.8, "#2a2a30"], ["라운드 레논", "round", 8.5, 8.5, "#c9a227", 1.6, "#5a3a1a"],
    ["미러 블루", "aviator", 10.5, 8.5, "#aab2bd", 1.6, "mirror-blue"], ["스포츠 고글", "shield", 0, 0, "#e2463f", 2.4, "mirror-fire"], ["오버사이즈 브라운", "soft", 12.5, 10.5, "#5a3418", 2.6, "#7a4a2a"], ["하트 레드", "heart", 9.5, 9.5, "#c0392b", 2.4, "#e2463f"],
    ["틴트 옐로", "round", 10, 8, "#c9a227", 1.6, "#ffd83b"], ["틴트 핑크", "soft", 10.5, 8, "#e0a090", 1.8, "#ff9fc0"], ["스퀘어 그라데이션", "rect", 11, 8, "#1c1a1e", 2.4, "grad"], ["클럽마스터", "half", 10.5, 7.5, "#1c1a1e", 1.6, "#2a2a30"],
    ["육각 미러", "hex", 10, 9.5, "#c9a227", 1.6, "mirror-fire"], ["버터플라이", "cat", 12, 9.5, "#7a3a5a", 2.6, "grad"], ["실드 원피스", "shield", 0, 0, "#1c1a1e", 2.4, "#1c1a1e"], ["스팀펑크 라운드", "round", 8.5, 8.5, "#8a5a2a", 3.4, "#3fae5a"],
    ["화이트 프레임", "soft", 10.5, 8.5, "#ffffff", 3.2, "#2a2a30"], ["네온 그린", "rect", 11, 6, "#58ff7a", 2.4, "#1c1a1e"], ["타이니 매트릭스", "round", 7, 3.6, "#1c1a1e", 1.6, "#1c1a1e"], ["별 모양", "star", 10, 10, "#ffd83b", 2, "#8e5cf0"]
];
export const GLASSES = GLASS_SPECS.map(g => g[0]);
export const SUNGLASSES = SUN_SPECS.map(g => g[0]);
// lip, shadow [colour, opacity], liner 0 none / 1 thin / 2 wing / 3 thick, blush [colour, opacity, dy], extras
const MAKEUP_SPECS = [
    ["내추럴 (순수 화장)", { lip: "#e8909a", blush: ["#ffb0b8", 0.4, 0] }],
    ["짙은 화장 (스모키)", { lip: "#8a1c2c", shadow: ["#2a2030", 0.75], liner: 3, lash: 1, blush: ["#c86a70", 0.35, 0] }],
    ["볼터치 (블러셔)", { lip: "#f08a94", blush: ["#ff7a90", 0.75, 0], big: 1 }],
    ["레드립 클래식", { lip: "#c8102e", liner: 1, lash: 1 }],
    ["코랄 과즙 메이크업", { lip: "#ff7a5a", shadow: ["#ffb08a", 0.5], blush: ["#ff9a7a", 0.6, -2] }],
    ["숙취 메이크업 (이가리)", { lip: "#e0607a", blush: ["#ff6a8a", 0.7, -8], big: 1 }],
    ["캣아이 라이너", { lip: "#d0505a", liner: 2, lash: 1 }],
    ["글리터 아이", { lip: "#f08aa8", shadow: ["#ffd0e8", 0.7], glitter: 1, lash: 1 }],
    ["누드톤 MLBB", { lip: "#b87868", shadow: ["#c8a088", 0.45], liner: 1 }],
    ["그라데이션 립", { lip: "#ffc0c8", lipIn: "#e0203a", blush: ["#ffb0b8", 0.35, 0] }],
    ["도화살 핑크", { lip: "#f06a90", shadow: ["#ff90b0", 0.6], under: ["#ff90b0", 0.5], blush: ["#ff90b0", 0.5, -3] }],
    ["Y2K 블루 섀도", { lip: "#f0a0b8", shadow: ["#5fa8ff", 0.75], glitter: 1, gloss: 1 }],
    ["고스 다크", { lip: "#2a1020", shadow: ["#1c1a1e", 0.8], liner: 3 }],
    ["주근깨 메이크업", { lip: "#e89080", freckles: 1, blush: ["#ffa890", 0.5, -2] }],
    ["글로시 물광", { lip: "#f07888", gloss: 1, glow: 1, blush: ["#ffc0c0", 0.4, 0] }]
];
export const MAKEUPS = MAKEUP_SPECS.map(m => m[0]);
// female: [name, earring, necklace, bracelet, metal]   male: [name, watch strap, watch face, necklace, metal]
const GOLD = "#e8b923", SILVER = "#c8d0d8", ROSE = "#f0a8a0", PEARL = "#fff6ea";
const ACC_SPECS = {
    female: [
        ["골드 링 귀걸이 세트", "hoop", "chain", "bangle", GOLD], ["진주 세트", "pearl", "pearl", "beads", PEARL], ["실버 드롭 세트", "drop", "pendant", "chain", SILVER], ["하트 로즈골드 세트", "heart", "heart", "bangle", ROSE],
        ["블랙 초커 세트", "stud", "choker", "bangle", "#1c1a1e"], ["별 골드 세트", "star", "pendant", "chain", GOLD], ["루비 세트", "drop", "pendant", "bangle", "#e0203a"], ["사파이어 세트", "stud", "pendant", "beads", "#3f7df0"],
        ["에메랄드 세트", "drop", "chain", "bangle", "#2fae6a"], ["롱 체인 귀걸이 세트", "long", "chain", "chain", SILVER], ["진주 초커 세트", "pearl", "choker", "beads", PEARL], ["큰 링 귀걸이 + 뱅글", "bighoop", "none", "bangle", GOLD],
        ["미니 스터드 + 실팔찌", "stud", "chain", "chain", ROSE], ["비즈 세트 (무지개)", "pearl", "pearl", "beads", "#ff7ab8"], ["자수정 세트", "drop", "heart", "beads", "#8e5cf0"], ["골드 롱 드롭 세트", "long", "pendant", "bangle", GOLD],
        ["실버 링 세트", "hoop", "choker", "bangle", SILVER], ["하트 스터드 + 진주 목걸이", "heart", "pearl", "chain", "#ff5a7a"], ["별 실버 세트", "star", "chain", "beads", SILVER], ["다이아 풀세트", "drop", "pendant", "chain", "#e8f6ff"]
    ],
    male: [
        ["가죽 시계 + 실버 체인", "#6b4a2f", "#ffffff", "chain", SILVER], ["메탈 시계 + 군번줄", SILVER, "#1f3a6b", "tag", SILVER], ["블랙 스포츠 시계", "#1c1a1e", "#58ff7a", "none", SILVER], ["골드 시계 + 골드 체인", GOLD, "#ffffff", "chain", GOLD],
        ["다이버 시계 + 가죽끈 목걸이", "#1f3a6b", "#1c1a1e", "cord", "#6b4a2f"], ["스마트워치", "#2a2a30", "#3f7df0", "none", SILVER], ["빈티지 시계 + 펜던트", "#8a5a2a", "#f3ead8", "pendant", GOLD], ["실버 시계 + 굵은 체인", SILVER, "#ffffff", "thick", SILVER],
        ["나토밴드 시계", "#5c6338", "#1c1a1e", "tag", SILVER], ["레드 스포츠 시계", "#d6332c", "#1c1a1e", "none", SILVER], ["로즈골드 시계 + 체인", ROSE, "#ffffff", "chain", ROSE], ["화이트 시계 + 비즈 목걸이", "#ffffff", "#ffffff", "bead", "#6b4a2f"],
        ["블랙 가죽 시계 + 군번줄", "#1c1a1e", "#ffffff", "tag", "#2a2a30"], ["골드 시계 + 굵은 골드 체인", GOLD, "#1c1a1e", "thick", GOLD], ["네이비 시계 + 상어이빨 목걸이", "#1f3a6b", "#ffffff", "tooth", "#f3ead8"], ["오렌지 시계", "#f08a3c", "#1c1a1e", "none", SILVER],
        ["티타늄 시계 + 실버 펜던트", "#8b929c", "#2a2a30", "pendant", SILVER], ["브라운 가죽 시계 + 가죽끈", "#8a5a2a", "#ffffff", "cord", "#3a2a24"], ["그린 시계 + 골드 체인", "#2f6a3a", "#2f6a3a", "chain", GOLD], ["올블랙 시계 + 블랙 체인", "#1c1a1e", "#1c1a1e", "chain", "#2a2a30"]
    ]
};
export const ACCS = { male: ACC_SPECS.male.map(a => a[0]), female: ACC_SPECS.female.map(a => a[0]) };

// ---- clothes: top/bottom sets, 20 per gender per season ("top.colour.bottom.colour")
const COL = {
    white: ["화이트", "#f7f7f5"], black: ["블랙", "#25232a"], gray: ["그레이", "#9aa0a8"], char: ["차콜", "#4a4d55"], navy: ["네이비", "#243a66"], blue: ["블루", "#3f7df0"],
    sky: ["스카이", "#9ed0f5"], denim: ["데님", "#5a82b8"], red: ["레드", "#d6332c"], wine: ["와인", "#7a2038"], pink: ["핑크", "#ff9fc0"], lav: ["라벤더", "#c8b0f0"],
    yellow: ["옐로", "#ffd84a"], orange: ["오렌지", "#f08a3c"], green: ["그린", "#3f9a5a"], mint: ["민트", "#8ee0c8"], khaki: ["카키", "#7c8452"], beige: ["베이지", "#dcc8a0"],
    cream: ["크림", "#f6ecd6"], brown: ["브라운", "#8a5a34"]
};
const TOP = {
    tee: { ko: "반팔 티", sl: 1, neck: "crew" }, stripe: { ko: "스트라이프 티", sl: 1, neck: "crew", pat: "stripe" }, long: { ko: "긴팔 티", sl: 2, neck: "crew" },
    shirt: { ko: "셔츠", sl: 2, neck: "collar", btn: 1 }, linen: { ko: "린넨 반팔 셔츠", sl: 1, neck: "collar", btn: 1 }, polo: { ko: "폴로 셔츠", sl: 1, neck: "collar" },
    hawaii: { ko: "하와이안 셔츠", sl: 1, neck: "collar", pat: "dots", btn: 1 }, tank: { ko: "민소매", sl: 0, neck: "crew" }, jersey: { ko: "저지 유니폼", sl: 1, neck: "v", pat: "number" },
    hood: { ko: "후드티", sl: 2, neck: "hood", pocket: 1 }, sweat: { ko: "맨투맨", sl: 2, neck: "crew", pat: "logo" }, knit: { ko: "니트", sl: 2, neck: "crew", pat: "rib" },
    turtle: { ko: "터틀넥", sl: 2, neck: "turtle" }, cardi: { ko: "가디건", sl: 2, open: 1, btn: 1 }, jacket: { ko: "자켓", sl: 2, open: 1, lapel: 1 }, bomber: { ko: "항공점퍼", sl: 2, open: 1, zip: 1 },
    coat: { ko: "롱코트", sl: 2, len: "coat", open: 1, lapel: 1, btn: 1 }, trench: { ko: "트렌치코트", sl: 2, len: "coat", open: 1, lapel: 1, belt: 1 },
    puffer: { ko: "숏패딩", sl: 2, pat: "quilt", zip: 1, neck: "turtle", puff: 1 }, longpuff: { ko: "롱패딩", sl: 2, len: "coat", pat: "quilt", zip: 1, neck: "turtle", puff: 1 },
    fleece: { ko: "플리스", sl: 2, zip: 1, neck: "turtle", puff: 1 }, vest: { ko: "니트 조끼", sl: 2, slc: 1, neck: "v" }, blouse: { ko: "블라우스", sl: 1, neck: "round" },
    crop: { ko: "크롭티", sl: 1, len: "crop", neck: "crew" }, dress: { ko: "원피스", sl: 1, len: "dress", neck: "crew" }, sundress: { ko: "끈 원피스", sl: 0, len: "dress", neck: "v" },
    knitdress: { ko: "니트 원피스", sl: 2, len: "dress", neck: "turtle", pat: "rib" }
};
const BOT = {
    shorts: { ko: "반바지", leg: 196, w: 17 }, pants: { ko: "면바지", leg: 224, w: 16 }, jeans: { ko: "청바지", leg: 224, w: 16, stitch: 1 }, wide: { ko: "와이드 팬츠", leg: 224, w: 21 },
    slacks: { ko: "슬랙스", leg: 224, w: 15, crease: 1 }, jogger: { ko: "조거 팬츠", leg: 221, w: 17, cuff: 1 }, legging: { ko: "레깅스", leg: 224, w: 13 },
    skirt: { ko: "미니스커트", sk: 192, f: 10 }, pleat: { ko: "플리츠 스커트", sk: 194, f: 14, pleat: 1 }, midi: { ko: "미디스커트", sk: 210, f: 15 }, longsk: { ko: "롱스커트", sk: 222, f: 17 }, none: { ko: "" }
};
const OUTFIT_SRC = {
    male: {
        spring: "tee.white.jeans.denim shirt.sky.slacks.beige hood.gray.jogger.black cardi.beige.pants.navy jacket.navy.pants.beige sweat.green.jeans.denim stripe.navy.pants.white polo.mint.slacks.gray long.white.wide.khaki bomber.khaki.jeans.black shirt.white.jeans.denim knit.cream.slacks.brown vest.navy.slacks.gray hood.yellow.shorts.black jacket.denim.pants.black sweat.pink.jeans.denim shirt.pink.pants.white long.black.jogger.gray trench.beige.slacks.black polo.white.pants.navy",
        summer: "tee.white.shorts.navy hawaii.red.shorts.beige tank.black.shorts.gray linen.white.shorts.khaki polo.navy.shorts.white jersey.red.shorts.black stripe.blue.shorts.white tee.yellow.shorts.denim hawaii.blue.shorts.white linen.sky.pants.beige tank.white.shorts.orange tee.mint.shorts.black jersey.blue.shorts.white tee.black.jeans.denim polo.pink.shorts.navy linen.beige.wide.white tee.orange.shorts.khaki hawaii.green.shorts.black tank.gray.jogger.black tee.sky.slacks.white",
        fall: "knit.brown.jeans.denim shirt.wine.slacks.black jacket.brown.pants.beige hood.khaki.jogger.black cardi.gray.slacks.char trench.beige.jeans.denim sweat.navy.pants.beige turtle.black.slacks.gray vest.brown.pants.khaki bomber.black.jeans.denim knit.orange.pants.brown shirt.khaki.jeans.black jacket.denim.pants.beige long.wine.jeans.black coat.khaki.slacks.black hood.wine.jeans.denim cardi.navy.pants.gray turtle.cream.slacks.brown sweat.gray.jogger.navy jacket.char.slacks.char",
        winter: "puffer.black.jeans.denim longpuff.navy.jogger.black coat.char.slacks.black turtle.white.slacks.gray fleece.cream.jeans.denim puffer.red.pants.black coat.beige.jeans.black knit.navy.slacks.gray hood.black.jogger.gray longpuff.white.jeans.denim puffer.khaki.pants.brown coat.navy.slacks.char fleece.gray.jogger.black turtle.wine.pants.black knit.green.jeans.denim puffer.orange.jogger.black coat.brown.pants.beige longpuff.black.slacks.black fleece.navy.pants.khaki puffer.sky.jeans.white"
    },
    female: {
        spring: "blouse.white.pleat.pink cardi.pink.skirt.white dress.yellow.none.white shirt.sky.jeans.denim knit.lav.midi.white crop.white.wide.beige jacket.beige.skirt.black hood.mint.legging.black trench.beige.pants.white stripe.navy.skirt.white dress.pink.none.white vest.yellow.pleat.navy blouse.lav.slacks.white long.white.longsk.green sweat.pink.jeans.denim cardi.cream.midi.brown jacket.denim.longsk.white shirt.white.pleat.gray crop.pink.jeans.denim knitdress.cream.none.white",
        summer: "sundress.white.none.white crop.white.shorts.denim tank.pink.skirt.white blouse.sky.shorts.white tee.yellow.skirt.denim sundress.red.none.white linen.white.wide.beige crop.black.skirt.black tank.white.longsk.blue hawaii.pink.shorts.white dress.sky.none.white tee.white.pleat.navy stripe.red.shorts.white sundress.yellow.none.white crop.mint.jeans.white blouse.white.midi.yellow tank.black.wide.black tee.pink.shorts.gray dress.green.none.white crop.lav.skirt.white",
        fall: "knit.cream.pleat.brown trench.beige.skirt.black cardi.brown.jeans.denim turtle.black.midi.khaki jacket.wine.slacks.black knitdress.brown.none.white shirt.white.longsk.wine hood.gray.legging.black vest.khaki.pleat.brown coat.khaki.jeans.denim blouse.cream.wide.brown sweat.orange.skirt.black knit.wine.jeans.black cardi.gray.midi.char jacket.char.pleat.gray turtle.cream.wide.beige dress.wine.none.white long.black.longsk.khaki bomber.khaki.skirt.black knit.pink.slacks.gray",
        winter: "coat.cream.skirt.black longpuff.white.legging.black puffer.pink.jeans.denim turtle.white.midi.gray knitdress.wine.none.white fleece.cream.legging.char coat.pink.pleat.gray puffer.black.wide.black knit.red.skirt.black longpuff.black.jeans.denim coat.char.longsk.black turtle.black.pleat.wine fleece.pink.jogger.gray puffer.lav.legging.black coat.brown.midi.cream knit.cream.jeans.denim longpuff.beige.slacks.black knitdress.gray.none.white puffer.white.skirt.pink coat.wine.slacks.black"
    }
};
const SHOES = { spring: "#f5f5f5", summer: "#c98b4a", fall: "#6b4a2f", winter: "#3a2f2a" };
function outfit(gender, season, i) {
    // 🎭 특수 복장: one costume = top + bottom together (+ its own hat · shoes · pieces — ui/avatarCostume.js)
    if (season === "special") {
        const c = costumeAt(gender === "female" ? "female" : "male", i);
        return { top: (typeof c.t === "string" ? TOP[c.t] : c.t) || TOP.tee, tc: c.tc, bot: BOT[c.b] || BOT.pants, bc: c.bc || c.tc, name: c.n, cost: c };
    }
    const list = (OUTFIT_SRC[gender] || OUTFIT_SRC.male)[season] || OUTFIT_SRC.male.spring;
    const rows = list.split(" ");
    const [t, tc, b, bc] = rows[Math.max(0, Math.min(rows.length - 1, i | 0))].split(".");
    return { top: TOP[t] || TOP.tee, tc: (COL[tc] || COL.white)[1], bot: BOT[b] || BOT.pants, bc: (COL[bc] || COL.navy)[1],
        name: `${(COL[tc] || COL.white)[0]} ${(TOP[t] || TOP.tee).ko}` + (b === "none" ? "" : ` + ${(COL[bc] || COL.navy)[0]} ${(BOT[b] || BOT.pants).ko}`) };
}
export const outfitNames = (gender, season) => season === "swim" ? swimNames(gender) : season === "special" ? costumeNames(gender === "female" ? "female" : "male") : ((OUTFIT_SRC[gender] || OUTFIT_SRC.male)[season] || "").split(" ").map((_, i) => outfit(gender, season, i).name);

export const DEFAULTS = {
    gender: "male", race: "human", raceText: "", human: "asian", skin: "auto", hair: "#1c1a1e", hairStyle: 0,
    wig: -1, wigColor: "#7a4a2a", hat: -1, glasses: -1, sun: -1, makeup: -1, mouthLines: false, eyeWrinkle: false, leprosy: false,
    acc: -1, season: "spring", outfit: 0, seed: 1,
    // extras (screen-space, humanoid pictures): logo text on the clothes · 🐿️ squirrel tail colour + 🤍 cheek fluff · 🦋 butterfly wing colour
    // 👕 brand = one of the 20 clothing logos on the top (−1 none) · noCostHat = a special costume without its own hat
    brand: -1, noCostHat: false,
    logo: "", tail: "", cheekFluff: false, wings: "", antennae: "", ribbon: "", eyeColor: "",
    // 🧬 race styles (ui/avatarRaces.js lists) — sub = the subcategory (bug / fruit / veggie / flower preset key)
    sub: "", jsEar: 0, jsFang: 0, halo: 0, angelWing: 0, horn: 0, devilTail: 0, gobHorn: 0, gobTeeth: 0,
    earShape: -1, earSize: 1, earIn: 0, antStyle: -1, wingPat: 0, curly: false,
    // 👶 baby (age group Baby): the whole figure drawn smaller · 🧔 human men: beard / mustache · 😊 Smile: 가닥털 (2~3 hair strands)
    baby: false, beard: -1, mustache: -1, beardColor: "", smileHair: -1, smileHairN: 3, smileHairColor: "#1c1a1e",
    // 😀 expression (20 · ui/avatarExtra.js EXPRESSIONS, −1 = random by seed) · 👙 season "swim" = swimwear / lingerie
    expr: -1,
    // 🏋️ 체형 (body type): "" 일반 · skinny 스키니 · chubby · fat 과체중 · muscle 근육질
    bt: "",
    // 💪 근육질 팔: big bulging arms (any race · on top of any 체형)
    armMuscle: false,
    // 👙 swimwear gender set by the profile (male / trans + Trans-Curious or Gay → women's · female + those → men's), "" = the picture's gender
    swimAs: "",
    // 👂 no ears at all (like 외계덩이) · 📌 hair pin (20, −1 none) + where on the head · 🖋️ tattoo (20, −1 none) + body area
    noEars: false, pin: -1, pinPos: "center", tattoo: -1, tatArea: "face",
    // 🧑‍🦲 대머리 (Human Form races: no hair / wig at all) · 🔵 점: "" none / normal / big / ugly + position (MOLE_POS)
    bald: false, mole: "", molePos: "eyeL"
};
// 🚫 No Image: a plain placeholder (still carries its options so the generator can reopen it)
export function noImageSvg(meta = "") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">${meta}<desc>noimage</desc><circle cx="128" cy="128" r="124" fill="#e9ecef"/><circle cx="128" cy="128" r="124" fill="none" stroke="#adb5bd" stroke-width="4" stroke-dasharray="10 8"/><g fill="none" stroke="#adb5bd" stroke-width="6" stroke-linejoin="round"><rect x="78" y="78" width="100" height="78" rx="10"/><path d="M84 148l30-30 22 22 14-14 24 24"/></g><circle cx="152" cy="102" r="9" fill="#adb5bd"/><text x="128" y="190" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="22" fill="#868e96">NO IMAGE</text></svg>`;
}
export const NO_IMAGE_URI = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(noImageSvg());
export const isNoImage = src => { const s = String(src || ""); return s.startsWith("data:image/svg+xml") && (s.includes("%3Cdesc%3Enoimage") || s.includes("<desc>noimage") || s.includes("%22race%22%3A%22noimage%22") || s.includes('"race":"noimage"')); };

// ------------------------------------------------------------ hair / wigs (head-local)
const CAP = "M-39 -2C-44 -46 44 -46 39 -2C32 -20 16 -27 0 -27C-16 -27 -32 -20 -39 -2Z";
const FRINGE = "M-39 0C-44 -46 44 -46 39 0L36 -10Q0 -3 -36 -10Z";
const SIDE = "M-39 0C-44 -46 44 -46 39 -4C34 -18 22 -26 8 -26C-4 -12 -24 -8 -39 0Z";
const PART = "M0 -39C-34 -42 -46 -18 -40 4C-36 -12 -22 -24 0 -29C22 -24 36 -12 40 4C46 -18 34 -42 0 -39Z";
const SPIKES = "M-38 -6L-41 -30L-29 -24L-25 -45L-12 -32L-2 -51L8 -32L22 -47L26 -26L41 -33L38 -6C30 -22 16 -27 0 -27C-16 -27 -30 -22 -38 -6Z";
const longBack = L => `M-41 -12C-50 20 -48 ${L} -40 ${L}H40C48 ${L} 50 20 41 -12C38 -42 -38 -42 -41 -12Z`;
const jagBack = L => `M-41 -12C-50 16 -48 ${L - 8} -44 ${L}L-34 ${L - 8}L-24 ${L}L-12 ${L - 8}L0 ${L}L12 ${L - 8}L24 ${L}L34 ${L - 8}L44 ${L}C48 ${L - 8} 50 16 41 -12C38 -42 -38 -42 -41 -12Z`;
const tailD = (x, y, len, s) => `M${x} ${y}C${x + s * 26} ${y - 4} ${x + s * 30} ${f1(y + len * 0.6)} ${x + s * 14} ${y + len}C${x + s * 12} ${f1(y + len * 0.5)} ${x + s * 6} ${f1(y + len * 0.25)} ${x - s * 4} ${y + 12}Z`;

function hairParts(gender, idx, col) {
    const c = col === "rainbow" ? "url(#rbh)" : col;
    const cd = col === "rainbow" ? OUT : shade(col, lum(col) < 0.25 ? 0.38 : -0.38);
    const st = `stroke="${cd}" stroke-width="${sw(2.2)}" stroke-linejoin="round"`;
    const p = (d, extra = "") => `<path d="${d}" fill="${c}" ${st} ${extra}/>`;
    const ci = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st}/>`;
    const curls = (R0, r, a0, a1, n, oy = -4) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return ci(f1(R0 * Math.cos(a)), f1(oy + R0 * Math.sin(a)), r); }).join("");
    const tie = (x, y, tc = "#ff5a7a") => `<circle cx="${x}" cy="${y}" r="4" fill="${tc}" stroke="${OUT}" stroke-width="${sw(1.2)}"/>`;
    const both = fn => fn(-1) + fn(1);
    const F = [
        () => [p(longBack(72)), p(PART)],
        () => [p(tailD(18, -36, 62, 1)), p(SIDE) + tie(24, -34)],
        () => [both(s => p(tailD(s * 34, -14, 50, s))), p(FRINGE) + both(s => tie(s * 38, -10))],
        () => [curls(46, 13, 150, 390, 13) + ci(0, -8, 44), curls(34, 10, 195, 345, 7, -6)],
        () => [p("M-42 -12C-52 8 -50 28 -32 28H32C50 28 52 8 42 -12C38 -42 -38 -42 -42 -12Z"), p(FRINGE)],
        () => [p(longBack(74)), p(FRINGE) + both(s => p(`M${s * 41} -8H${s * 30}V15H${s * 41}Z`))],
        () => [ci(0, -47, 14), p(CAP)],
        () => [both(s => ci(s * 27, -40, 12)), p(SIDE)],
        () => [p(longBack(62)) + both(s => [10, 26, 42, 58].map(y => ci(s * 46, y, 8)).join("")), p(PART)],
        () => ["", p(SIDE) + both(s => p(`M${s * 39} -2L${s * 43} 13L${s * 33} 3Z`))],
        () => [p(jagBack(52)), p(SIDE)],
        () => [both(s => [2, 13, 24, 35, 46, 57].map((y, i) => `<ellipse cx="${s * (41 + (i % 2) * 2)}" cy="${y}" rx="7.5" ry="7" fill="${c}" ${st}/>`).join("") + tie(s * 42, 65)), p(PART)],
        () => [p(longBack(58)) + ci(0, -47, 11), p(CAP)],
        () => [p(tailD(36, -12, 58, 1)), p(SIDE) + tie(40, -8)],
        () => [p("M-42 -12C-50 14 -48 38 -44 38H44C48 38 50 14 42 -12C38 -42 -38 -42 -42 -12Z"), p(FRINGE)]
    ];
    const M = [
        () => ["", p(FRINGE)],
        () => ["", p(CAP, 'fill-opacity=".45"') + p("M-31 -20C-36 -52 36 -52 31 -20C16 -30 -16 -30 -31 -20Z")],
        () => ["", p(PART)],
        () => ["", p(SIDE) + `<path d="M-4 -15Q-15 -7 -7 0" fill="none" stroke="${c}" stroke-width="${sw(5)}" stroke-linecap="round"/>`],
        () => ["", p(CAP) + `<ellipse cx="5" cy="-38" rx="27" ry="13" fill="${c}" ${st}/>`],
        () => ["", p("M-37 -8C-40 -42 40 -42 37 -8C28 -24 14 -29 0 -29C-14 -29 -28 -24 -37 -8Z")],
        () => ["", p(CAP, 'fill-opacity=".5" stroke-dasharray="1 3"')],
        () => [p("M-38 -10C-46 10 -44 24 -40 32L-32 22L-24 32L-14 24L0 32L14 24L24 32L32 22L40 32C44 24 46 10 38 -10Z"), p(SPIKES)],
        () => ["", curls(36, 10, 185, 355, 8, -6) + curls(22, 9, 200, 340, 4, -22)],
        () => [ci(0, -12, 54), curls(40, 12, 180, 360, 9, -6)],
        () => ["", p(CAP, 'fill-opacity=".3"') + p("M-9 -22C-13 -66 13 -66 9 -22Z")],
        () => [p(longBack(44)), p(PART)],
        () => [ci(0, -48, 10), p(CAP)],
        () => [[-40, -30, -18, 18, 30, 40].map(x => `<path d="M${x} -14V${34 + Math.abs(x) % 9}" stroke="${c}" stroke-width="${sw(7)}" stroke-linecap="round" fill="none"/>`).join(""), p(CAP) + [-22, -8, 8, 22].map(x => `<path d="M${x} -38V-27" stroke="${cd}" stroke-width="${sw(1.4)}"/>`).join("")],
        () => ["", p(SPIKES)]
    ];
    const list = gender === "female" ? F : M;
    const [back, front] = list[Math.max(0, Math.min(14, idx | 0))]();
    return { back, front };
}

// ------------------------------------------------------------ hats (head-local)
function hatParts(spec) {
    const [, type, c1, c2, deco] = spec;
    const st = `stroke="${OUT}" stroke-width="${sw(2.4)}" stroke-linejoin="round"`;
    const p = (d, fill = c1, extra = "") => `<path d="${d}" fill="${fill}" ${st} ${extra}/>`;
    const dome = (h, w = 36) => `M${-w} -22C${-w} ${f1(-22 - h * 1.35)} ${w} ${f1(-22 - h * 1.35)} ${w} -22Z`;
    const brim = (W, ry = 7) => `<ellipse cx="0" cy="-22" rx="${W}" ry="${ry}" fill="${c1}" ${st}/>`;
    const band = `<path d="M-27 -31Q0 -27 27 -31V-24Q0 -20 -27 -24Z" fill="${c2}" ${st}/>`;
    const capBrim = `M8 -25Q50 -31 63 -17Q40 -12 10 -18Z`;
    const arc = (col, w = 5) => `<path d="M-38 -8C-37 -46 37 -46 38 -8" fill="none" stroke="${OUT}" stroke-width="${sw(w + 2.4)}" stroke-linecap="round"/><path d="M-38 -8C-37 -46 37 -46 38 -8" fill="none" stroke="${col}" stroke-width="${sw(w)}" stroke-linecap="round"/>`;
    let back = "", front = "", top = -52;
    switch (type) {
        case "cap": front = p(dome(27)) + p(capBrim, shade(c1, -0.2)) + `<circle cx="0" cy="-58" r="3" fill="${c2}" ${st}/><path d="M-10 -40h8v8h-8Z" fill="${c2}" opacity=".9"/>`; top = -58; break;
        case "snap": front = p("M-36 -22C-36 -52 -22 -56 0 -56C22 -56 36 -52 36 -22Z") + p("M6 -27H64V-19H6Z", c2) + `<rect x="-12" y="-46" width="16" height="10" rx="2" fill="${c2}"/>`; top = -56; break;
        case "beanie": front = p(dome(31, 37)) + `<rect x="-39" y="-31" width="78" height="13" rx="6" fill="${c2}" ${st}/>` + [-24, -12, 0, 12, 24].map(x => `<path d="M${x} -30v11" stroke="${OUT}" stroke-width="${sw(1)}" opacity=".5"/>`).join(""); top = -62; break;
        case "fedora": front = brim(54) + p("M-28 -24L-25 -50Q-12 -58 0 -51Q12 -58 25 -50L28 -24Q0 -18 -28 -24Z") + band; top = -54; break;
        case "bowler": front = brim(48, 6) + p(dome(25, 28)) + band; top = -54; break;
        case "tophat": front = brim(46, 6) + p("M-24 -24V-66Q0 -70 24 -66V-24Q0 -19 -24 -24Z") + band; top = -66; break;
        case "cowboy": front = p("M-64 -24Q-56 -8 0 -16Q56 -8 64 -24Q56 -34 0 -24Q-56 -34 -64 -24Z") + p("M-26 -22C-30 -58 -8 -52 0 -46C8 -52 30 -58 26 -22Q0 -16 -26 -22Z") + band; top = -54; break;
        case "boater": front = brim(52, 6) + p("M-28 -24V-41Q0 -45 28 -41V-24Q0 -19 -28 -24Z") + `<path d="M-28 -33Q0 -29 28 -33V-25Q0 -20 -28 -25Z" fill="${c2}" ${st}/>`; top = -42; break;
        case "sunhat": front = `<ellipse cx="0" cy="-20" rx="70" ry="11" fill="${c1}" ${st}/>` + p(dome(22, 30)) + band; top = -50; break;
        case "cloche": front = p("M-41 -4C-46 -62 46 -62 41 -4Q0 -20 -41 -4Z") + `<path d="M-38 -22Q0 -34 38 -22" fill="none" stroke="${c2}" stroke-width="${sw(5)}"/>`; top = -48; break;
        case "bucket": front = p("M-27 -46Q0 -52 27 -46L44 -12Q0 -24 -44 -12Z") + `<path d="M-31 -34Q0 -40 31 -34" fill="none" stroke="${c2}" stroke-width="${sw(4)}"/>`; top = -48; break;
        case "beret": front = `<ellipse cx="-4" cy="-36" rx="39" ry="15" fill="${c1}" ${st} transform="rotate(-10 -4 -36)"/><path d="M-2 -51v-7" stroke="${OUT}" stroke-width="${sw(3)}" stroke-linecap="round"/>`; top = -50; break;
        case "newsboy": front = p("M-37 -22C-42 -50 36 -54 41 -27Q20 -21 -37 -22Z") + p("M14 -27Q46 -27 54 -18Q34 -15 14 -20Z", c2) + `<circle cx="0" cy="-46" r="2.6" fill="${c2}"/>`; top = -50; break;
        case "hardhat": front = p(dome(27)) + p("M-43 -25H43V-18H-43Z") + p("M-5 -58H5V-24H-5Z", c2); top = -58; break;
        case "chef": front = `<circle cx="-18" cy="-50" r="15" fill="${c1}" ${st}/><circle cx="18" cy="-50" r="15" fill="${c1}" ${st}/><circle cx="0" cy="-57" r="17" fill="${c1}" ${st}/><rect x="-28" y="-40" width="56" height="18" rx="3" fill="${c1}" ${st}/><path d="M-28 -30h56" stroke="${c2}" stroke-width="${sw(1.5)}"/>`; top = -74; break;
        case "cone": front = p("M-20 -22L0 -74L20 -22Q0 -17 -20 -22Z") + `<path d="M-14 -38L11 -46M-8 -54L5 -58" stroke="${c2}" stroke-width="${sw(4)}"/>`; top = -74; break;
        case "crown": front = p("M-29 -22L-33 -52L-16 -38L0 -57L16 -38L33 -52L29 -22Q0 -17 -29 -22Z") + [[-33, -52], [0, -57], [33, -52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c2}" ${st}/>`).join("") + `<circle cx="0" cy="-31" r="4" fill="${c2}" ${st}/>`; top = -57; break;
        case "tiara": front = p("M-28 -22Q0 -42 28 -22Q0 -31 -28 -22Z") + p("M0 -50L6 -36L-6 -36Z", c2) + [[-15, -33], [15, -33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c2}" ${st}/>`).join(""); top = -50; break;
        case "visor": front = arc(c1, 6) + p(capBrim, c1) + `<path d="M12 -23Q40 -27 55 -18" fill="none" stroke="${c2}" stroke-width="${sw(1.6)}"/>`; top = -40; break;
        case "bandana": front = p("M-39 -6C-44 -48 44 -48 39 -6Q0 -24 -39 -6Z") + p("M37 -12L54 -22L51 -3Z") + [[-20, -28], [0, -34], [20, -28], [-10, -20], [10, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c2}"/>`).join(""); top = -40; break;
        case "santa": front = p("M-34 -24C-30 -58 12 -66 44 -34C32 -42 24 -36 34 -24Z") + `<rect x="-39" y="-31" width="78" height="12" rx="6" fill="${c2}" ${st}/><circle cx="45" cy="-33" r="8" fill="${c2}" ${st}/>`; top = -60; break;
        case "trapper": front = p(dome(27)) + p("M-41 -24V10Q-33 15 -30 4V-24Z", c2) + p("M41 -24V10Q33 15 30 4V-24Z", c2) + `<rect x="-39" y="-33" width="78" height="13" rx="6" fill="${c2}" ${st}/>`; top = -58; break;
        case "pillbox": front = `<rect x="-6" y="-52" width="34" height="17" rx="5" fill="${c1}" ${st} transform="rotate(8 10 -44)"/>` + `<path d="M-30 -34Q0 -26 34 -36L30 2Q0 8 -26 2Z" fill="${c2}" fill-opacity=".14" stroke="${c2}" stroke-width="${sw(0.8)}" stroke-dasharray="2 3"/>`; top = -54; break;
        case "bonnet":
            back = `<circle cx="0" cy="-8" r="53" fill="${c1}" ${st}/>` + Array.from({ length: 13 }, (_, i) => { const a = (150 + i * 20) * Math.PI / 180; return `<circle cx="${f1(53 * Math.cos(a))}" cy="${f1(-8 + 53 * Math.sin(a))}" r="7" fill="${c2}" ${st}/>`; }).join("");
            front = p("M-43 10C-54 -64 54 -64 43 10L35 6C41 -45 -41 -45 -35 6Z", c2) + `<path d="M-37 8Q-20 40 0 40Q20 40 37 8" fill="none" stroke="${c1}" stroke-width="${sw(3)}"/>` + p("M0 40L-13 33V48Z") + p("M0 40L13 33V48Z") + `<circle cx="0" cy="40" r="3.4" fill="${c2}" ${st}/>`; top = -52; break;
        case "band":
            front = arc(c1);
            if (deco === "cat") front = [-1, 1].map(s => p(`M${s * 30} -30L${s * 26} -56L${s * 10} -40Z`) + `<path d="M${s * 26} -36L${s * 24} -49L${s * 16} -41Z" fill="${c2}"/>`).join("") + front;
            if (deco === "bunny") back = [-1, 1].map(s => p(`M${s * 20} -34C${s * 34} -84 ${s * 4} -90 ${s * 8} -36Z`) + `<path d="M${s * 18} -40C${s * 26} -74 ${s * 9} -78 ${s * 11} -42Z" fill="${c2}"/>`).join("");
            if (deco === "flowers") front += [[-30, -27], [-16, -37], [0, -41], [16, -37], [30, -27]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${i % 2 ? "#ffffff" : c2}" ${st}/><circle cx="${x}" cy="${y}" r="2.2" fill="#ffd83b"/>`).join("");
            top = -40; break;
        default: { const r = costumeHat(type, c1, c2, deco, { p, st, sw }); back = r.back; front = r.front; top = r.top; } // 🎭 special costume hats
    }
    if (deco === "pom") front += `<circle cx="0" cy="${top - 4}" r="8" fill="${c2}" ${st}/>`;
    if (deco === "bow") front += p("M22 -34L8 -44V-24Z", c2) + p("M22 -34L36 -44V-24Z", c2) + `<circle cx="22" cy="-34" r="4" fill="${c2}" ${st}/>`;
    if (deco === "flower") front += `<circle cx="26" cy="-28" r="7" fill="${c2}" ${st}/><circle cx="26" cy="-28" r="2.4" fill="#ffd83b"/>`;
    return { back, front };
}

// ------------------------------------------------------------ glasses / sunglasses (head-local)
function lensPath(shape, w, h) {
    const poly = (n, rot = 0) => "M" + Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * Math.PI / n; return `${f1(w * Math.cos(a))} ${f1(h * Math.sin(a))}`; }).join("L") + "Z";
    switch (shape) {
        case "rect": return `M${-w} ${-h}H${w}V${h}H${-w}Z`;
        case "soft": case "half": return `M${-w + 3} ${-h}H${w - 3}Q${w} ${-h} ${w} ${-h + 3}V${h - 4}Q${w} ${h} ${w - 4} ${h}H${-w + 4}Q${-w} ${h} ${-w} ${h - 4}V${-h + 3}Q${-w} ${-h} ${-w + 3} ${-h}Z`;
        case "cat": return `M${-w} ${f1(-h * 0.5)}L${f1(w * 1.3)} ${f1(-h * 1.25)}Q${w} ${h} 0 ${h}Q${-w} ${h} ${-w} ${f1(-h * 0.5)}Z`;
        case "aviator": return `M${-w} ${-h}H${w}Q${f1(w * 1.1)} ${h} 0 ${f1(h * 1.15)}Q${f1(-w * 1.05)} ${f1(h * 0.7)} ${-w} ${-h}Z`;
        case "hex": return poly(6);
        case "octa": return poly(8, Math.PI / 8);
        case "heart": return `M0 ${h}C${f1(-w * 1.7)} ${f1(-h * 0.2)} ${f1(-w * 0.6)} ${f1(-h * 1.6)} 0 ${f1(-h * 0.45)}C${f1(w * 0.6)} ${f1(-h * 1.6)} ${f1(w * 1.7)} ${f1(-h * 0.2)} 0 ${h}Z`;
        case "star": return "M" + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.45 : 1; return `${f1(w * r * Math.cos(a))} ${f1(h * r * Math.sin(a))}`; }).join("L") + "Z";
        default: return `M${-w} 0A${w} ${h} 0 1 0 ${w} 0A${w} ${h} 0 1 0 ${-w} 0Z`;
    }
}
function eyewear(spec, sun) {
    const [, shape, w, h, frame, th, lens, extra] = spec;
    const fillOf = l => !sun ? "#ffffff" : l === "grad" ? "url(#sg)" : l === "mirror-blue" ? "url(#smb)" : l === "mirror-fire" ? "url(#smf)" : l;
    const op = sun ? (isHex(lens) && lum(lens) > 0.5 ? 0.6 : 0.9) : 0.2;
    const edge = `stroke="${frame}" stroke-width="${sw(th)}" stroke-linejoin="round"`;
    const dark = `stroke="${OUT}" stroke-width="${sw(th + 1.4)}" stroke-linejoin="round"`;
    if (shape === "shield") {
        const d = "M-31 -11H31Q33 6 16 8Q5 8 0 2Q-5 8 -16 8Q-33 6 -31 -11Z";
        return `<path d="${d}" fill="none" ${dark}/><path d="${d}" fill="${fillOf(lens)}" fill-opacity="${op}" ${edge}/><path d="M-31 -8L-39 -6M31 -8L39 -6" stroke="${frame}" stroke-width="${sw(2.4)}" stroke-linecap="round"/>`;
    }
    const d = lensPath(shape, w, h);
    const one = s => `<g transform="translate(${s * 15} -2)${s < 0 ? " scale(-1 1)" : ""}">` +
        (shape === "rimless" ? `<path d="${d}" fill="${fillOf(lens)}" fill-opacity="${op}" stroke="${frame}" stroke-width="${sw(th)}"/>`
            : `<path d="${d}" fill="none" ${dark}/><path d="${d}" fill="${fillOf(lens)}" fill-opacity="${op}" ${edge}/>`) +
        (shape === "half" ? `<path d="M${-w - 1} ${-h}H${w + 1}" stroke="${frame}" stroke-width="${sw(th + 2.6)}" stroke-linecap="round"/>` : "") +
        (sun ? `<path d="M${f1(-w * 0.5)} ${f1(-h * 0.5)}L${f1(-w * 0.1)} ${f1(-h * 0.5)}" stroke="#fff" stroke-width="${sw(1.4)}" opacity=".6" stroke-linecap="round"/>` : "") + `</g>`;
    if (shape === "mono") return one(1) + `<path d="M${15 + w} 0Q34 20 30 40" fill="none" stroke="${frame}" stroke-width="${sw(1)}" stroke-dasharray="2 2"/>`;
    const bx = f1(15 - w);
    return one(-1) + one(1) +
        `<path d="M${-bx} -4Q0 -8 ${bx} -4" fill="none" stroke="${frame}" stroke-width="${sw(Math.max(1.4, th))}"/>` +
        (extra === "double" ? `<path d="M${-bx} -9H${bx}" stroke="${frame}" stroke-width="${sw(1.4)}"/>` : "") +
        `<path d="M${-15 - w} -4L-38 -6M${15 + w} -4L38 -6" stroke="${frame}" stroke-width="${sw(Math.max(1.4, th))}" stroke-linecap="round"/>`;
}

// ------------------------------------------------------------ bodies
const ARM_H = { L: "M101 125Q80 140 82 170", R: "M155 125Q176 140 174 170", RW: "M155 125Q184 122 190 94" };
// 💪 근육질 팔: one smooth outlined silhouette along an arm path ("M x y Q cx cy x y" or "M x y L x y")
// — a big biceps bump on the outer side, a pinched elbow, a thick forearm on the inner side, a tapered wrist.
// Drawn as ONE closed shape so there are no seams; a couple of short crease lines like a cartoon flex.
function muscleArm(d, { h0, fill, stroke, sw = 3.5, crease = stroke, big = 1, sh = 0, pad = 0, cutPx = 0 }) {
    const n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (n.length < 4) return "";
    const q = n.length >= 6 ? n.slice(0, 6) : [n[0], n[1], (n[0] + n[2]) / 2, (n[1] + n[3]) / 2, n[2], n[3]];
    const [x0, y0, cx, cy, x1, y1] = q;
    const P = t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
    // offsets go along ONE direction (across the shoulder→wrist chord), so a bent arm never folds into spikes
    const cl = Math.hypot(x1 - x0, y1 - y0) || 1, nrm = () => [-(y1 - y0) / cl, (x1 - x0) / cl];
    // which side faces away from the body (x = 128)? the biceps bulges that way
    const [mx, my] = P(0.4), [nx] = nrm(0.4); const out = Math.abs(mx + nx * 5 - 128) > Math.abs(mx - 128) ? 1 : -1;
    const g = (t, c, s) => Math.exp(-(((t - c) / s) ** 2));
    const B = (h0 * 1.6 + 4) * big, F = (h0 * 1.0 + 3) * big;
    const taper = t => t > 0.8 ? 1 - (t - 0.8) * 1.4 : 1;
    // sh: the first part of the arm is hidden (shape bodies) — fit the whole muscle profile into the visible rest
    const U = t => Math.max(0, (t - sh) / (1 - sh));
    const hOut = t => (pad + h0 + B * g(U(t), 0.38, 0.21) + F * 0.45 * g(U(t), 0.76, 0.17)) * taper(t);
    const hIn = t => (pad + h0 + B * 0.3 * g(U(t), 0.36, 0.21) + F * 0.9 * g(U(t), 0.72, 0.18)) * taper(t);
    // cutPx: only the first cutPx along the arm (a 👕 sleeve that hugs the muscle), ending in a straight cuff
    let alen = 0; for (let i = 1; i <= 20; i++) { const [a, b] = P((i - 1) / 20), [c, e] = P(i / 20); alen += Math.hypot(c - a, e - b); }
    const cut = cutPx ? Math.min(1, cutPx / alen) : 1;
    const N = 32, A = [], Z = [];
    for (let i = 0; i <= N; i++) {
        const t = cut * i / N, [px, py] = P(t), [ux, uy] = nrm(t);
        A.push([px + ux * out * hOut(t), py + uy * out * hOut(t)]);
        Z.push([px - ux * out * hIn(t), py - uy * out * hIn(t)]);
    }
    // smooth outline: quadratic segments through the midpoints of the sampled points
    const smooth = pts => { let s = ""; for (let i = 1; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; s += `Q${f1(ax)} ${f1(ay)} ${f1((ax + bx) / 2)} ${f1((ay + by) / 2)}`; } return s; };
    const [ex, ey] = P(1), dx = (x1 - x0) / cl, dy = (y1 - y0) / cl, r = h0 * taper(1);
    const back = Z.slice().reverse();
    const path = `M${f1(A[0][0])} ${f1(A[0][1])}L${f1((A[0][0] + A[1][0]) / 2)} ${f1((A[0][1] + A[1][1]) / 2)}${smooth(A)}L${f1(A[N][0])} ${f1(A[N][1])}`
        + (cut < 1 ? `L${f1(back[0][0])} ${f1(back[0][1])}` : `Q${f1(ex + dx * r * 1.3)} ${f1(ey + dy * r * 1.3)} ${f1(back[0][0])} ${f1(back[0][1])}`) // straight cuff · round wrist end
        + `L${f1((back[0][0] + back[1][0]) / 2)} ${f1((back[0][1] + back[1][1]) / 2)}${smooth(back)}L${f1(back[N][0])} ${f1(back[N][1])}Z`;
    // crease lines: under the biceps, and the elbow fold
    const ln = (t0, t1, side, k0, k1) => {
        const pt = (t, k) => { const [px, py] = P(t), [ux, uy] = nrm(t), h = side > 0 ? hOut(t) : hIn(t); return [px + ux * out * side * h * k, py + uy * out * side * h * k]; };
        const [a0, a1] = pt(t0, k0), [b0, b1] = pt((t0 + t1) / 2, (k0 + k1) / 2 + 0.18), [c0, c1] = pt(t1, k1);
        return `M${f1(a0)} ${f1(a1)}Q${f1(b0)} ${f1(b1)} ${f1(c0)} ${f1(c1)}`;
    };
    const lines = `<path d="${ln(sh + (1 - sh) * 0.26, sh + (1 - sh) * 0.5, 1, 0.1, 0.45)}" fill="none" stroke="${crease}" stroke-width="${f1(sw * 0.6)}" stroke-linecap="round" opacity=".7"/>`;
    return `<path d="${path}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>` + (cut < 1 ? "" : lines);
}
// 🙋 humanoid arm poses: [arm path, hand centre] for the left / right arm
const POSES = {
    down: { L: [ARM_H.L, [82, 174]], R: [ARM_H.R, [174, 174]] },
    wave: { L: [ARM_H.L, [82, 174]], R: [ARM_H.RW, [191, 89]] },
    both: { L: ["M101 125Q72 122 66 94", [65, 89]], R: [ARM_H.RW, [191, 89]] },
    point: { L: [ARM_H.L, [82, 174]], R: ["M155 125Q178 132 200 124", [202, 123]] },
    hips: { L: ["M101 125Q74 140 98 162", [99, 165]], R: ["M155 125Q182 140 158 162", [157, 165]] },
    shrug: { L: ["M101 125Q80 136 70 116", [68, 112]], R: ["M155 125Q176 136 186 116", [188, 112]] }
};
// 🔫 something held in the right hand (VHS films / covers)
export function holdProp(kind, [x, y]) {
    // 🔮 orb: a crystal ball on a little stand, glowing purple (악마의 요정 롤프) · 🃏 cards · 🍺 beer · 🍝 plate (spaghetti with mint)
    //   · 🌱 seeds (a seed packet) · 🪴 tray (a seedling tray)
    // 🎸 guitar: an electric guitar slung across the body (the strumming hand on it, the neck up across the chest) · 🥁 sticks: two drumsticks
    //   · 🥤 juice: a clear glass of 투명주스 with a straw · 🎫 ticket: a pink concert ticket (유령들의사랑)
    if (kind === "guitar") return `<g transform="translate(${x - 8} ${y + 2}) rotate(-28)"><rect x="-70" y="-3" width="56" height="6" rx="1.5" fill="#7c3a12" stroke="#2a1a1e" stroke-width="1.8"/><path d="M-80 -6H-68V6H-80Z" fill="#1f2937" stroke="#2a1a1e" stroke-width="1.6"/><path d="M-22 -14Q-10 -20 2 -12Q14 -16 20 -4Q24 10 10 15Q-2 20 -14 14Q-26 8 -22 -14Z" fill="#f97316" stroke="#2a1a1e" stroke-width="2.2" stroke-linejoin="round"/><path d="M-12 -8Q0 -12 8 -4Q12 6 2 9Q-8 11 -12 4Z" fill="#fff7ed" stroke="#2a1a1e" stroke-width="1.4"/><rect x="-6" y="-5" width="3" height="10" fill="#9ca3af"/><path d="M-68 -1.2H4M-68 1.2H4" stroke="#e5e7eb" stroke-width=".7"/></g>`;
    if (kind === "sticks") return `<g transform="translate(${x} ${y})"><path d="M-2 4L-20 -22M4 4L10 -26" stroke="#d6a35c" stroke-width="3.2" stroke-linecap="round"/><circle cx="-20" cy="-22" r="2.4" fill="#f5deb3"/><circle cx="10" cy="-26" r="2.4" fill="#f5deb3"/></g>`;
    if (kind === "juice") return `<g transform="translate(${x} ${y - 8})"><path d="M-8 -12H8L6 12H-6Z" fill="#e0f2fe" fill-opacity=".55" stroke="#2a1a1e" stroke-width="1.8" stroke-linejoin="round"/><path d="M-7 -4H7L6 12H-6Z" fill="#ffffff" fill-opacity=".8"/><path d="M2 -12L7 -24" stroke="#ec4899" stroke-width="2.2" stroke-linecap="round"/><circle cx="-3" cy="2" r="1.4" fill="#bae6fd"/><circle cx="2" cy="7" r="1" fill="#bae6fd"/></g>`;
    if (kind === "ticket") return `<g transform="translate(${x} ${y - 6}) rotate(-10)"><path d="M-16 -9H16V-3A3 3 0 0 0 16 3V9H-16V3A3 3 0 0 0 -16 -3Z" fill="#fbcfe8" stroke="#9d174d" stroke-width="1.8"/><path d="M6 -9V9" stroke="#9d174d" stroke-width="1" stroke-dasharray="2 2"/><text x="-5" y="2.5" font-size="6" font-weight="700" text-anchor="middle" fill="#9d174d">HOTZ</text></g>`;
    if (kind === "orb") return `<g transform="translate(${x} ${y - 14})"><circle r="17" fill="#a78bfa" opacity=".35"/><circle r="13" fill="#7c3aed" stroke="#2e1065" stroke-width="2.4"/><circle r="8" fill="#c4b5fd" opacity=".7"/><circle cx="-4" cy="-5" r="3.4" fill="#fff" opacity=".9"/><path d="M-9 12H9L6 18H-6Z" fill="#78350f" stroke="#2a1a1e" stroke-width="2" stroke-linejoin="round"/></g>`;
    if (kind === "cards") return `<g transform="translate(${x} ${y - 6})">${[-24, -8, 8, 24].map((r, i) => `<g transform="rotate(${r})"><rect x="-6" y="-18" width="12" height="17" rx="1.6" fill="#fff" stroke="#111" stroke-width="1.6"/><text x="0" y="-6" text-anchor="middle" font-size="8" font-weight="700" fill="${i % 2 ? "#dc2626" : "#111"}">${"♠♥♣♦"[i]}</text></g>`).join("")}</g>`;
    if (kind === "beer") return `<g transform="translate(${x} ${y - 10})"><path d="M-7 -12H7L6 12H-6Z" fill="#f59e0b" stroke="#2a1a1e" stroke-width="2" stroke-linejoin="round"/><path d="M-8 -15Q-4 -19 0 -15Q4 -19 8 -15V-11H-8Z" fill="#fff" stroke="#2a1a1e" stroke-width="1.6"/><path d="M7 -6Q13 -6 13 0Q13 6 6 6" fill="none" stroke="#2a1a1e" stroke-width="2.2"/></g>`;
    if (kind === "plate") return `<g transform="translate(${x} ${y - 6})"><ellipse rx="22" ry="8" fill="#f8fafc" stroke="#2a1a1e" stroke-width="2.2"/><path d="M-14 -2Q-12 -14 0 -15Q12 -14 14 -2Z" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/><path d="M-10 -6q4 -5 8 0t8 0M-8 -10q4 -4 8 0t7 0" fill="none" stroke="#d97706" stroke-width="1.4"/><circle cx="-4" cy="-9" r="2.6" fill="#dc2626"/><path d="M5 -14q4 -6 9 -3q-4 4 -9 3Z" fill="#22c55e" stroke="#15803d" stroke-width="1"/><path d="M1 -13q-2 -7 3 -9q1 5 -3 9Z" fill="#4ade80" stroke="#15803d" stroke-width="1"/></g>`;
    if (kind === "seeds") return `<g transform="translate(${x} ${y - 6}) rotate(-8)"><rect x="-9" y="-14" width="18" height="24" rx="2" fill="#fef3c7" stroke="#2a1a1e" stroke-width="2"/><circle cx="0" cy="-4" r="5" fill="#86efac" stroke="#15803d" stroke-width="1.4"/><path d="M-6 5h12" stroke="#a16207" stroke-width="2"/></g>`;
    if (kind === "tray") return `<g transform="translate(${x} ${y - 4})"><rect x="-22" y="-4" width="44" height="12" rx="2" fill="#78350f" stroke="#2a1a1e" stroke-width="2"/>${[-14, -4, 6, 16].map(cx => `<path d="M${cx} -4v-7" stroke="#15803d" stroke-width="2"/><path d="M${cx} -9q-6 -4 -6 1q4 2 6 -1Zm0 0q6 -4 6 1q-4 2 -6 -1Z" fill="#4ade80" stroke="#15803d" stroke-width="1"/>`).join("")}</g>`;
    if (kind === "gun") return `<g transform="translate(${x} ${y})"><path d="M-4 -12H24V-4H6L4 8H-6L-4 -4Z" fill="#2b2b30" stroke="#111" stroke-width="2" stroke-linejoin="round"/><rect x="18" y="-15" width="4" height="3" fill="#2b2b30"/><circle cx="0" cy="0" r="7" fill="none"/></g>`;
    if (kind === "money") return `<g transform="translate(${x} ${y}) rotate(-12)"><rect x="-14" y="-10" width="28" height="15" rx="2" fill="#7bc96f" stroke="#2f6b2a" stroke-width="2"/><rect x="-3" y="-10" width="6" height="15" fill="#f1e3a0" stroke="#2f6b2a" stroke-width="1.2"/><circle cx="-8" cy="-2.5" r="2.5" fill="none" stroke="#2f6b2a" stroke-width="1.2"/></g>`;
    if (kind === "phone") return `<g transform="translate(${x} ${y - 4})"><rect x="-6" y="-11" width="12" height="20" rx="2.5" fill="#222" stroke="#111" stroke-width="1.6"/><rect x="-4" y="-8" width="8" height="13" fill="#7ad7ff"/></g>`;
    if (kind === "sock") return `<g transform="translate(${x} ${y - 6})"><path d="M-5 -14H5V2Q14 4 13 10Q11 15 2 12L-5 8Z" fill="#fff" stroke="#3a2a24" stroke-width="2" stroke-linejoin="round"/><path d="M-5 -10H5M-5 -6H5" stroke="#e2463f" stroke-width="2"/></g>`;
    if (kind === "bag") return `<g transform="translate(${x} ${y + 10})"><path d="M-8 -12Q0 -20 8 -12" fill="none" stroke="#3a2a24" stroke-width="3"/><rect x="-16" y="-12" width="32" height="22" rx="4" fill="#6b4a2f" stroke="#3a2a24" stroke-width="2"/><text x="0" y="5" text-anchor="middle" font-size="12" font-weight="900" fill="#ffd84a" font-family="Arial">$</text></g>`;
    if (kind === "bikini") return `<g transform="translate(${x} ${y - 4})"><path d="M-14 -8L-2 -4M14 -8L2 -4" stroke="#2a1a1e" stroke-width="1.6"/><path d="M-1 -4Q-3 -14 -11 -14Q-16 -10 -15 -3Q-8 1 -1 -4ZM1 -4Q3 -14 11 -14Q16 -10 15 -3Q8 1 1 -4Z" fill="#ec4899" stroke="#2a1a1e" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-9" cy="-8" r="1.5" fill="#fde047"/><circle cx="9" cy="-8" r="1.5" fill="#fde047"/><path d="M-10 4H10L5 12Q0 15 -5 12Z" fill="#ec4899" stroke="#2a1a1e" stroke-width="1.6" stroke-linejoin="round"/></g>`;
    if (kind === "book") return `<g transform="translate(${x} ${y}) rotate(-8)"><rect x="-10" y="-14" width="20" height="24" rx="2" fill="#2563eb" stroke="#1e1b4b" stroke-width="2"/><path d="M-6 -14V10" stroke="#93c5fd" stroke-width="2"/></g>`;
    if (kind === "radio") return `<g transform="translate(${x} ${y})"><path d="M-6 -12L8 -22" stroke="#333" stroke-width="2"/><rect x="-16" y="-12" width="32" height="20" rx="4" fill="#f97316" stroke="#7c2d12" stroke-width="2"/><circle cx="-7" cy="-2" r="5.5" fill="#fde68a" stroke="#7c2d12" stroke-width="1.6"/><path d="M3 -6h9M3 -2h9M3 2h9" stroke="#7c2d12" stroke-width="1.6"/></g>`;
    if (kind === "rose") return `<g transform="translate(${x} ${y})"><path d="M0 0L-4 18" stroke="#15803d" stroke-width="2.4"/><circle cx="0" cy="-4" r="6" fill="#e11d48" stroke="#881337" stroke-width="1.6"/></g>`;
    if (kind === "candle") return `<g transform="translate(${x} ${y})"><circle cx="0" cy="-30" r="16" fill="#fde68a" opacity=".35"/><path d="M-9 6H9" stroke="#78716c" stroke-width="4" stroke-linecap="round"/><rect x="-5" y="-16" width="10" height="22" rx="2" fill="#fafaf9" stroke="#57534e" stroke-width="1.8"/><path d="M0 -16V-20" stroke="#292524" stroke-width="1.6"/><path d="M0 -34Q6 -26 3 -21Q0 -18 -3 -21Q-6 -26 0 -34Z" fill="#fb923c" stroke="#c2410c" stroke-width="1.2"/><path d="M0 -29Q2 -24 0 -21Q-2 -24 0 -29Z" fill="#fef08a"/></g>`;
    if (kind === "mic") return `<g transform="translate(${x} ${y})"><rect x="-2.5" y="-4" width="5" height="16" rx="2" fill="#333"/><circle cx="0" cy="-8" r="6" fill="#bbb" stroke="#333" stroke-width="1.6"/></g>`;
    // ✝️ a wooden crucifix held up · 📰 a folded newspaper
    if (kind === "cross") return `<g transform="translate(${x} ${y - 8})"><circle cx="0" cy="-10" r="18" fill="#fef9c3" opacity=".35"/><path d="M-3 -28H3V-18H12V-12H3V12H-3V-12H-12V-18H-3Z" fill="#a16207" stroke="#422006" stroke-width="2" stroke-linejoin="round"/></g>`;
    if (kind === "paper") return `<g transform="translate(${x} ${y}) rotate(-8)"><rect x="-15" y="-14" width="30" height="24" rx="1.5" fill="#f5f5f4" stroke="#44403c" stroke-width="2"/><path d="M-11 -9H11" stroke="#111" stroke-width="3"/><path d="M-11 -3H-1M-11 1H-1M-11 5H-1" stroke="#78716c" stroke-width="1.4"/><rect x="2" y="-4" width="9" height="10" fill="#a8a29e"/></g>`;
    // 🔪 a tribal knife (blade up) · 🏹 a bow with an arrow nocked · 🐷 a roasted pig's head on a stick · 🦴 a bone necklace
    if (kind === "knife") return `<g transform="translate(${x} ${y}) rotate(-20)"><rect x="-3.5" y="-2" width="7" height="14" rx="2" fill="#78350f" stroke="#2a1608" stroke-width="1.6"/><path d="M-5 -2H5" stroke="#2a1608" stroke-width="3"/><path d="M-4 -3L0 -32L4 -3Z" fill="#e7e5e4" stroke="#44403c" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -26V-6" stroke="#a8a29e" stroke-width="1"/></g>`;
    if (kind === "bow") return `<g transform="translate(${x} ${y})"><path d="M-4 -30Q18 0 -4 30" fill="none" stroke="#78350f" stroke-width="4" stroke-linecap="round"/><path d="M-4 -30L-4 30" stroke="#f5f5f4" stroke-width="1.2"/><path d="M-26 0H22" stroke="#a16207" stroke-width="2.4"/><path d="M22 0l-7 -4v8Z" fill="#57534e"/><path d="M-26 0l-5 -4M-26 0l-5 4M-22 0l-5 -4M-22 0l-5 4" stroke="#dc2626" stroke-width="1.6"/></g>`;
    if (kind === "pighead") return `<g transform="translate(${x} ${y})"><path d="M0 8V30" stroke="#78350f" stroke-width="3"/><ellipse cx="0" cy="-4" rx="17" ry="14" fill="#b45309" stroke="#431407" stroke-width="2"/><path d="M-14 -14L-18 -26L-6 -17ZM14 -14L18 -26L6 -17Z" fill="#92400e" stroke="#431407" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="0" cy="2" rx="8" ry="6" fill="#c2410c" stroke="#431407" stroke-width="1.6"/><circle cx="-3" cy="2" r="1.5" fill="#431407"/><circle cx="3" cy="2" r="1.5" fill="#431407"/><path d="M-9 -9l4 2M9 -9l-4 2" stroke="#1c0a02" stroke-width="2" stroke-linecap="round"/><path d="M-10 -12q2 -3 5 0M5 -12q2 -3 5 0" stroke="#fde68a" stroke-width="1" fill="none" opacity=".7"/></g>`;
    // 💾 the Necro Chip (a black microchip, gold pins, a red glowing core) · ➰ a leather whip (handle + a coiled lash) · 🚬 a lit cigarette
    if (kind === "chip") return `<g transform="translate(${x} ${y - 6}) rotate(-10)"><circle cx="0" cy="0" r="17" fill="#ef4444" opacity=".25"/><g stroke="#d4a017" stroke-width="2.2">${[-8, -3, 2, 7].map(d => `<path d="M${d} -15V-11M${d} 11V15M-15 ${d}H-11M11 ${d}H15"/>`).join("")}</g><rect x="-11" y="-11" width="22" height="22" rx="2.5" fill="#18181b" stroke="#000" stroke-width="1.6"/><rect x="-5" y="-5" width="10" height="10" fill="#dc2626" stroke="#fca5a5" stroke-width="1"/><path d="M-9 -9h4M5 9h4" stroke="#52525b" stroke-width="1.4"/></g>`;
    if (kind === "whip") return `<g transform="translate(${x} ${y})"><rect x="-3.5" y="-4" width="7" height="18" rx="3" fill="#1c1917" stroke="#000" stroke-width="1.6" transform="rotate(-25)"/><path d="M4 -8Q26 -34 40 -16Q50 -2 34 6Q22 12 30 24Q36 32 48 28" fill="none" stroke="#292524" stroke-width="3.2" stroke-linecap="round"/><path d="M48 28l5 -3" stroke="#57534e" stroke-width="2" stroke-linecap="round"/></g>`;
    if (kind === "cig") return `<g transform="translate(${x} ${y}) rotate(-18)"><rect x="-2" y="-3" width="20" height="5" rx="1.5" fill="#f5f5f4" stroke="#57534e" stroke-width="1.2"/><rect x="-2" y="-3" width="6" height="5" fill="#d97706"/><circle cx="18.5" cy="-0.5" r="2.2" fill="#ef4444"/><path d="M20 -5Q16 -12 22 -16Q27 -20 22 -27" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></g>`;
    if (kind === "necklace") return `<g transform="translate(${x} ${y})"><path d="M-14 -16Q0 14 14 -16" fill="none" stroke="#78350f" stroke-width="1.6"/>${[-10, -5, 0, 5, 10].map((dx, i) => `<g transform="translate(${dx} ${[-4, 3, 5, 3, -4][i]}) rotate(${dx * 6})"><rect x="-1.4" y="-1" width="2.8" height="8" fill="#f5f5f4" stroke="#57534e" stroke-width=".9"/><circle cx="-1.4" cy="7" r="1.6" fill="#f5f5f4" stroke="#57534e" stroke-width=".7"/><circle cx="1.4" cy="7" r="1.6" fill="#f5f5f4" stroke="#57534e" stroke-width=".7"/></g>`).join("")}</g>`;
    return "";
}
// skY / hip: where a skirt starts on the body and the body's half width there · waist: share of the body height the bottoms cover
// legX: where the two legs leave the body (default 108 / 148)
function shapeBody(id) {
    const circle = { d: "M52 124a76 76 0 1 0 152 0a76 76 0 1 0-152 0Z", ax: [54, 202], ay: 130, legY: 196, top: 48, bot: 200, ff: [128, 124, 2], hf: [128, 124, 2], skY: 178, hip: 53 };
    return {
        smile: circle, donglee: circle,
        ant: { d: "M68 126a60 72 0 1 0 120 0a60 72 0 1 0-120 0Z", ax: [70, 186], ay: 134, legY: 194, top: 54, bot: 198, ff: [128, 120, 1.58], hf: [128, 112, 1.6], skY: 176, hip: 43 },
        square: { d: "M56 64q0-12 12-12h120q12 0 12 12v120q0 12-12 12H68q-12 0-12-12Z", ax: [57, 199], ay: 134, legY: 196, top: 52, bot: 196, ff: [128, 120, 1.9], hf: [128, 120, 1.9], skY: 174, hip: 72 },
        rectangle: { d: "M34 90q0-12 12-12h164q12 0 12 12v84q0 12-12 12H46q-12 0-12-12Z", ax: [35, 221], ay: 136, legY: 186, top: 78, bot: 186, ff: [128, 132, 1.45], hf: [128, 132, 1.45], skY: 166, hip: 94, waist: 0.34 },
        triangle: { d: "M128 38Q134 38 138 46L214 184Q220 196 206 196H50Q36 196 42 184L118 46Q122 38 128 38Z", ax: [68, 188], ay: 150, legY: 196, top: 38, bot: 196, ff: [128, 148, 1.12], hf: [128, 78, 0.9], skY: 174, hip: 74 },
        trapezoid: { d: "M92 54H164Q174 54 178 64L216 182Q220 196 206 196H50Q36 196 40 182L78 64Q82 54 92 54Z", ax: [58, 198], ay: 140, legY: 196, top: 54, bot: 196, ff: [128, 130, 1.35], hf: [128, 100, 1.25], skY: 174, hip: 80 },
        rhombus: { d: "M128 36Q134 36 139 41L211 117Q218 124 211 131L139 205Q134 210 128 210Q122 210 117 205L45 131Q38 124 45 117L117 41Q122 36 128 36Z", ax: [52, 204], ay: 128, legY: 204, legX: [116, 140], top: 36, bot: 210, ff: [128, 114, 1.35], hf: [128, 96, 1.2], skY: 150, hip: 58, waist: 0.4 },
        ghost: { d: "M70 150C70 54 186 54 186 150V212Q171 198 157 212Q142 226 128 212Q114 226 99 212Q85 198 70 212Z", ax: [72, 184], ay: 150, legY: 0, top: 78, bot: 214, ff: [128, 126, 1.45], hf: [128, 130, 1.45] },
        // ⬡ Other Shape
        oval: AR.PRODUCE_BODY.oval, shape: AR.PRODUCE_BODY.oval,
        hexagon: { d: "M128 40Q132 40 136 42L196 78Q200 81 200 86V162Q200 167 196 170L136 206Q132 208 128 208Q124 208 120 206L60 170Q56 167 56 162V86Q56 81 60 78L120 42Q124 40 128 40Z", ax: [57, 199], ay: 136, legY: 196, top: 40, bot: 208, ff: [128, 118, 1.7], hf: [128, 104, 1.65], skY: 176, hip: 62 },
        pentagon: { d: "M128 38Q132 38 136 41L206 94Q211 98 209 104L182 194Q180 200 174 200H82Q76 200 74 194L47 104Q45 98 50 94L120 41Q124 38 128 38Z", ax: [54, 202], ay: 132, legY: 198, top: 38, bot: 200, ff: [128, 124, 1.7], hf: [128, 102, 1.6], skY: 178, hip: 62 },
        // 🟡 Pacman: a round body with the mouth wedge open to the right · one eye
        pacman: { d: "M128 124L192 84A76 76 0 1 0 192 164Z", ax: [74, 182], ay: 172, legY: 196, top: 48, bot: 200, ff: [112, 116, 1.6], hf: [112, 104, 1.6], skY: 178, hip: 53, pac: true }
    }[id];
}

// humanoid zoom: scale k around the point (128, cy) → about y 12..189 of the full figure is shown (head + torso)
const UPPER = { k: 1.4, cy: 100 };
// 🐑 곱슬 fur (Main Animal / Other Animal): the smooth outline becomes a ring of curls
export const FUR_RACES = ["rabbit", "bunny", "bear", "teddy", "rat", "cat", "dog", "bird", "hippo", "lion", "tiger", "horse", "pig", "dolphin", "panda", "kangaroo", "fox", "snake", "giraffe", "animal"];
function curlyOval(rx, ry, n = 20, amp = 0.17) {
    const pt = (a, k) => `${f1(rx * k * Math.cos(a))} ${f1(ry * k * Math.sin(a))}`;
    let d = `M${pt(0, 1)}`;
    for (let i = 0; i < n; i++) {
        const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2;
        d += `C${pt(a0 + (a1 - a0) * 0.05, 1 + amp * 1.25)} ${pt(a1 - (a1 - a0) * 0.05, 1 + amp * 1.25)} ${pt(a1, 1)}`;
    }
    return d + "Z";
}
function furCurls(rx, ry, col) {
    return [[-0.55, -0.62, 0], [0.1, -0.78, 1], [0.6, -0.55, 0], [-0.78, 0.15, 1], [0.8, 0.2, 0], [-0.4, 0.72, 0], [0.45, 0.7, 1]]
        .map(([x, y, f]) => { const cx = f1(rx * x), cy = f1(ry * y), s = f ? -1 : 1; return `<path d="M${cx} ${cy}c${s * 3} -4 ${s * 8} -1 ${s * 6} 3c${s * -1.5} 3 ${s * -5} 2 ${s * -4} -1" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`; }).join("");
}
// ------------------------------------------------------------ build
// 🧔 human men: beard (턱수염) and mustache (콧수염) — drawn in the face frame (head = ellipse rx 38 ry 36, mouth y 17)
export const BEARDS = ["까슬한 수염 (짧게)", "덥수룩 턱수염", "염소수염", "구레나룻 턱선 수염", "산타 긴 수염", "뾰족 수염"];
export const MUSTACHES = ["기본 콧수염", "팔자 콧수염 (말린 끝)", "칫솔 콧수염", "두꺼운 바다코끼리 콧수염", "가는 연필 콧수염", "말굽 콧수염"];
function beardSvg(i, col) {
    const d = shade(col, -0.25), st = `fill="${col}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"`;
    switch (i) {
        case 0: { // stubble dots
            const pts = [];
            for (let y = 14; y <= 34; y += 4) for (let x = -30; x <= 30; x += 4) {
                const inFace = (x * x) / (37 * 37) + (y * y) / (35 * 35) < 1, nearMouth = Math.abs(x) < 9 && y < 22 && y > 13;
                if (inFace && !nearMouth && (y > 18 || Math.abs(x) > 18)) pts.push(`<circle cx="${x + ((y / 4) % 2 ? 2 : 0)}" cy="${y}" r=".9"/>`);
            }
            return `<g fill="${col}" opacity=".7">${pts.join("")}</g>`;
        }
        case 1: return `<path d="M-37 4Q-38 30 -20 42Q0 54 20 42Q38 30 37 4Q32 22 18 24Q8 21 0 23Q-8 21 -18 24Q-32 22 -37 4Z" ${st}/><path d="M-9 20Q0 18 9 20Q6 27 0 28Q-6 27 -9 20Z" fill="${shade(col, 0.15)}"/>`;
        case 2: return `<path d="M-8 23Q0 21 8 23Q8 34 0 42Q-8 34 -8 23Z" ${st}/>`;
        case 3: return `<path d="M-37 -2Q-38 30 -16 40Q0 46 16 40Q38 30 37 -2L33 0Q32 26 14 34Q0 38 -14 34Q-32 26 -33 0Z" ${st}/>`;
        case 4: return `<path d="M-36 6Q-40 40 -22 60Q-8 74 0 76Q8 74 22 60Q40 40 36 6Q30 24 16 25Q8 22 0 24Q-8 22 -16 25Q-30 24 -36 6Z" ${st}/><path d="M-12 40Q-8 54 -12 64M0 38V70M12 40Q8 54 12 64" fill="none" stroke="${d}" stroke-width="1.3" opacity=".6"/>`;
        case 5: return `<path d="M-30 14Q-26 30 -12 36Q-4 42 0 54Q4 42 12 36Q26 30 30 14Q22 26 10 24Q0 28 -10 24Q-22 26 -30 14Z" ${st}/>`;
    }
    return "";
}
function mustacheSvg(i, col) {
    const d = shade(col, -0.25), st = `fill="${col}" stroke="${d}" stroke-width="1.4" stroke-linejoin="round"`;
    switch (i) {
        case 0: return `<path d="M-13 15Q-7 8 0 11Q7 8 13 15Q6 14 0 15Q-6 14 -13 15Z" ${st}/>`;
        case 1: return `<path d="M0 11Q-8 7 -15 12Q-20 15 -23 11Q-25 7 -21 6Q-23 10 -19 11Q-13 9 0 14Q13 9 19 11Q23 10 21 6Q25 7 23 11Q20 15 15 12Q8 7 0 11Z" ${st}/>`;
        case 2: return `<rect x="-6" y="9" width="12" height="6" rx="1.5" ${st}/>`;
        case 3: return `<path d="M-17 20Q-18 9 -6 8Q0 10 6 8Q18 9 17 20Q12 16 6 17Q0 15 -6 17Q-12 16 -17 20Z" ${st}/>`;
        case 4: return `<path d="M-12 13Q0 10 12 13" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
        case 5: return `<path d="M-14 13Q0 7 14 13L14 30Q12 31 11 30L10 16Q0 13 -10 16L-11 30Q-12 31 -14 30Z" ${st}/>`;
    }
    return "";
}
// 😊 Smile race: 가닥털 — 2~3 hair strands sticking up from the top of the head (hair frame, top of the circle at y −38)
export const SMILE_HAIRS = ["곧은 털", "곱슬 털", "물결 털", "지그재그 털", "스프링 털", "하트 끝 털", "동그라미 끝 털"];
function smileHairSvg(style, n, col) {
    const w = sw(3.6);
    const P = ["M0 0L0 -22", "M0 0C0 -10 0 -16 4 -20C8 -24 2 -28 -2 -24", "M0 0Q-5 -6 0 -11Q5 -16 0 -22", "M0 0L-3 -5L3 -10L-3 -15L3 -20L0 -23",
        "M0 0C-6 -3 -6 -8 0 -8C6 -8 6 -13 0 -13C-6 -13 -6 -18 0 -18C6 -18 4 -24 0 -24", "M0 0L0 -20", "M0 0L0 -20"][style] || "M0 0L0 -22";
    const tip = style === 5 ? `<path d="M0 -20c-5 -3 -4 -8 0 -6c4 -2 5 3 0 6Z" fill="${col}"/>` : style === 6 ? `<circle cx="0" cy="-22" r="3" fill="${col}"/>` : "";
    const spots = n === 2 ? [[-6, -14], [6, 14]] : [[-11, -22], [0, 0], [11, 22]];
    return spots.map(([x, a]) => `<g transform="translate(${x} -34) rotate(${a})"><path d="${P}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>${tip}</g>`).join("");
}

export function buildAvatar(opts = {}) {
    const o = { ...DEFAULTS, ...opts };
    if (o.race === "noimage") return noImageSvg(`<desc>gen:${esc(JSON.stringify(o))}</desc>`);
    const R = rng((o.seed | 0) * 7919 + 13);
    const race = RACE[o.race] || RACE.other;
    const female = o.gender === "female";
    const human = race.id === "human", inv = race.id === "invisible";
    const humanoid = race.kind === "h";
    const hform = HUMAN_FORM.includes(race.id), babyHF = !!o.baby && hform; // 👶 Human Form baby: the 오동비네아가 look
    // 🧬 presets picked by the subcategory (data/races.js): bug · flower · fruit · veggie
    const bugP = race.id === "bug" ? AR.BUGS[o.sub] || AR.BUGS._ : null;
    const flowerP = race.id === "flower" ? AR.FLOWERS[o.sub] || AR.FLOWERS._ : null;
    const prodP = race.id === "fruit" ? AR.FRUITS[o.sub] || AR.FRUITS._ : race.id === "veggie" ? AR.VEGGIES[o.sub] || AR.VEGGIES._ : null;
    const typedLabel = (["animal", "shape", "other"].includes(race.id) || (bugP && !AR.BUGS[o.sub]) || (flowerP && !AR.FLOWERS[o.sub]) || (prodP && !(AR.FRUITS[o.sub] || AR.VEGGIES[o.sub]))) && (o.raceText || o.sub);
    const presetSkin = (bugP || prodP)?.skin || flowerP?.petal;
    let skin = o.skin;
    if (human && o.human === "black") skin = "#4a2c1c";
    else if (!skin || skin === "auto") skin = human ? (o.human === "western" ? "#fde0cf" : "#f6d3b0") : presetSkin || race.skin;
    const rainbow = skin === "rainbow";
    const skinG = rainbow ? "url(#rb)" : skin, skinL = rainbow ? "url(#rbh)" : skin;
    const dark = !rainbow && lum(skin) < 0.36;
    // 👻 Invisible: the see-through body takes the chosen skin colour (default: light blue)
    const invC = !rainbow && isHex(o.skin) ? o.skin : "#9fd0f5", invS = invC === "#9fd0f5" ? "#5b9fd0" : shade(invC, lum(invC) < 0.3 ? 0.35 : -0.4);
    const ink = dark ? "#fbefe6" : "#2a1a1e";
    const line = dark ? shade(skin, 0.45) : OUT; // outline that stays visible on dark skin
    // 🖋️ tattoo: one design (20) on one area — "full" = face + neck/upper body + both arms
    const tatI = o.tattoo >= 0 ? o.tattoo | 0 : -1, tatInk = dark ? "#efe6ff" : "#1f3350";
    const tatOn = a => tatI >= 0 && (o.tatArea === a || (o.tatArea === "full" && a !== "eye"));
    // 🖋️ arm · neck+upper body · whole body: the design repeats all over the area (a tiled pattern painted on the skin there)
    const tatId = "tat" + tatI, tatFill = `url(#${tatId})`;
    const tatDef = tatI >= 0 ? `<pattern id="${tatId}" width="20" height="20" patternUnits="userSpaceOnUse">${tatAt(tatI, tatInk, 5, 5, 0.38)}${tatAt(tatI, tatInk, 15, 15, 0.38, 18)}</pattern>` : "";
    const tatStroke = (d, w) => `<path d="${d}" fill="none" stroke="${tatFill}" stroke-width="${w}" stroke-linecap="round"/>`;
    const vary = { bg: Math.floor(R() * 8), eye: Math.floor(R() * 4), mood: Math.floor(R() * 4), pose: Math.floor(R() * 3), blush: R() < 0.55, eyeCol: ["#3a2a1e", "#3f7df0", "#3fae5a", "#6b4a2f", "#7a5af0"][Math.floor(R() * 5)], tilt: R() };
    // 👙 swimwear / lingerie: every humanoid race, never a baby (shape races get a summer outfit)
    // 🎬 topless (VHS films only — a grown-up woman's figure): the regular bottoms stay, the top is bare skin
    // 🎬 nudeFull (VHS films only — grown-ups): nothing on at all, bare feet · drawn cute (ui/avatarExtra.js nudeBits)
    const nudeFull = !!o.nudeFull && humanoid && !o.baby;
    const topless = (!!o.topless || nudeFull) && humanoid && female && !o.baby;
    // 🎬 a grown-up man "topless" (VHS films): bare-chested, his own trousers still on
    const manBare = !!o.topless && !nudeFull && humanoid && !female && !o.baby;
    const swimG = o.swimAs === "female" || o.swimAs === "male" ? o.swimAs : female ? "female" : "male";
    const manBody = { muscle: "muscle", fat: "fat", chubby: "belly", skinny: "slim" }[o.bt] || "normal";
    const swim = topless ? ["", "topless", "#000", "#000", o.jiggle ? "jiggle" : ""]
        : nudeFull || manBare ? ["", manBody, "#000", "#000", "nude"]
        : o.season === "swim" && swimOk(race.id) ? swimSpec(swimG, o.outfit) : null;
    const fit = nudeFull ? { ...outfit(female ? "female" : "male", o.season === "swim" ? "summer" : o.season, o.outfit), top: { ko: "", sl: 0 }, bot: BOT.none }
        : topless ? { ...outfit("female", o.season === "swim" ? "summer" : o.season, o.outfit), top: { ko: "", sl: 0 } }
        : manBare ? { ...outfit("male", o.season === "swim" ? "summer" : o.season, o.outfit), top: { ko: "", sl: 0 } }
        : swim ? { top: { ko: "", sl: 0 }, tc: swim[2], bot: BOT.none, bc: swim[2] } : outfit(female ? "female" : "male", o.season === "swim" ? "summer" : o.season, o.outfit);
    const season = o.season === "swim" ? "summer" : o.season;
    // 🐑 curly fur: soft wavy edges + curl texture on the ears, face and body
    const fur = !!o.curly && FUR_RACES.includes(race.id) && humanoid && !rainbow;
    const out = [];
    const S = (w = 4, col = OUT) => `stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const BG = ["#fdeedd", "#e6f4ff", "#eafbe6", "#fff3c9", "#f6e6ff", "#ffe6ee", "#e6fbf6", "#f0f0f4"][vary.bg];
    out.push(`<defs><linearGradient id="rb" gradientUnits="userSpaceOnUse" x1="40" y1="40" x2="216" y2="216">${rbStops()}</linearGradient><linearGradient id="rbh" gradientUnits="userSpaceOnUse" x1="-42" y1="-42" x2="42" y2="42">${rbStops()}</linearGradient>` +
        `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a1e"/><stop offset="1" stop-color="#c88a5a"/></linearGradient><linearGradient id="smb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ad7ff"/><stop offset="1" stop-color="#3f4df0"/></linearGradient><linearGradient id="smf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd83b"/><stop offset="1" stop-color="#e2463f"/></linearGradient>` +
        AR.EAR_DEFS + (fur ? furDefs(skin) : "") + tatDef + `<clipPath id="cc"><circle cx="128" cy="128" r="124"/></clipPath></defs>`);
    // 🧍 full: the whole figure, head to feet, on a clear background (VHS covers / films) — no circle, no zoom
    out.push(o.full ? `<g>` : `<circle cx="128" cy="128" r="124" fill="${BG}"/><g clip-path="url(#cc)">`);
    // 👶 Baby: the whole figure a little smaller (shrunk toward the bottom centre, so it still stands in the frame)
    if (o.baby && !babyHF) out.push(`<g transform="translate(128 250) scale(.78) translate(-128 -250)">`);
    // 🧑 humanoid races: a profile picture — the face and the upper body only (zoomed in on the head and torso)
    // 🦋 butterfly / moth: the wings of the preset (colour + pattern can be changed)
    const bfly = bugP && (bugP.wings === "butterfly" || bugP.wings === "moth");
    out.push(extrasBack(bfly ? { ...o, wings: isHex(o.wings) ? o.wings : bugP.wingCol, moth: bugP.wings === "moth" } : o)); // 🦋 wings · 🐿️ tail behind everything
    if (humanoid) out.push(o.full ? `<g>` : `<g transform="translate(128 128) scale(${UPPER.k}) translate(-128 -${UPPER.cy})">`);
    // 🙋 arm pose: o.pose (down · wave · both · point · hips · shrug) or the seed's own
    const pose = POSES[o.pose] ? o.pose : vary.pose === 1 ? "wave" : "down";

    const body = humanoid ? null : prodP ? AR.PRODUCE_BODY[prodP.shape] || AR.PRODUCE_BODY.round : shapeBody(race.id);
    const headY = race.id === "giraffe" ? 58 : 74; // 🦒 long neck: the head sits higher
    // 👶 Human Form baby: a big round head sitting low on a little body (no shrinking — the head fills the picture)
    const hfr = babyHF ? [128, 98, 1.12] : [128, headY, 1];
    const ff = humanoid ? hfr : body.ff, hf = humanoid ? hfr : body.hf;
    // 🏋️ body type: [body width, face width, arm, leg] (shape races: the whole figure is widened / narrowed)
    const BT = { skinny: [.68, .87, 6, 8], chubby: [1.18, 1.1, 13, 14], fat: [1.42, 1.22, 15, 16], muscle: [1.26, 1.02, 16, 15] }[o.bt] || null;
    const FX = humanoid && BT ? BT[1] : 1;
    if (!humanoid && BT) out.push(`<g transform="translate(128 0) scale(${{ skinny: .74, chubby: 1.12, fat: 1.28, muscle: 1.14 }[o.bt]} 1) translate(-128 0)">`);
    const grp = (fr, inner) => inner ? `<g transform="translate(${fr[0]} ${fr[1]}) scale(${+(fr[2] * FX).toFixed(3)} ${fr[2]})">${inner}</g>` : "";

    // ---- head gear pieces (computed first; drawn in layers)
    K = 1 / hf[2];
    // 🧑‍🦲 대머리: no hair at all · 👶 Human Form baby: one curl on top (a chosen wig still goes on a non-human baby)
    const bald = !!o.bald && hform;
    const hairIdx = bald ? -1 : babyHF ? (human ? -1 : o.wig) : human ? o.hairStyle : o.wig;
    const hairCol = human ? o.hair : o.wigColor;
    const hp = hairIdx >= 0 ? hairParts(female ? "female" : "male", hairIdx, hairCol) : { back: "", front: "" };
    if (bald && !inv) hp.front += `<ellipse cx="-13" cy="-25" rx="11" ry="4.5" fill="#fff" opacity=".38" transform="rotate(-20 -13 -25)"/>`; // a shiny scalp
    if (babyHF && !bald && hairIdx < 0) hp.front += `<path d="M1 -35C-2 -50 11 -56 14 -47C16 -40 7 -39 7 -45" fill="none" stroke="${isHex(hairCol) ? hairCol : "#7a4a22"}" stroke-width="${sw(3.4)}" stroke-linecap="round"/>`;
    // 👻 Invisible: the face / neck / body are see-through, so the back hair is cut away where it would show through them
    if (inv && hp.back) hp.back = `<mask id="ivm" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="500"><rect x="-200" y="-200" width="400" height="500" fill="#fff"/><ellipse rx="38.5" ry="36.5" fill="#000"/><rect x="-9" y="26" width="18" height="24" fill="#000"/><rect x="-31" y="42" width="62" height="160" fill="#000"/></mask><g mask="url(#ivm)">${hp.back}</g>`;
    // 🎭 a special costume brings its own hat when no hat is chosen (unless "특수 복장 모자 빼기")
    const cost = !swim && humanoid ? fit.cost : null;
    const hatSpec = o.hat >= 0 ? HAT_SPECS[female ? "female" : "male"][o.hat] : cost?.hat && !o.noCostHat ? cost.hat : null;
    const ht = hatSpec ? hatParts(hatSpec) : { back: "", front: "" };
    // a hat squashes the big hair on top of the head
    if (hatSpec && !["band", "tiara", "visor", "pillbox", ...NO_CLIP_HATS].includes(hatSpec[1])) hp.front = hp.front && `<g clip-path="url(#hc)">${hp.front}</g>`;
    let headExtraBack = "", headExtraFront = "";
    const stH = () => `stroke="${line}" stroke-width="${sw(3.6)}" stroke-linejoin="round"`;
    if (race.id === "rabbit") headExtraBack = [-1, 1].map(s => `<path d="M${s * 24} -28C${s * 38} -66 ${s * 4} -70 ${s * 8} -32Z" fill="${skinL}" ${stH()}/><path d="M${s * 21} -36C${s * 29} -58 ${s * 10} -61 ${s * 12} -38Z" fill="#ffb3c7"/>`).join("");
    // 🐰 Bunny: long lop ears hanging down beside the cheeks, a little heart inside each
    if (race.id === "bunny") headExtraBack = [-1, 1].map(s => `<path d="M${s * 18} -30C${s * 46} -48 ${s * 60} -6 ${s * 52} 34C${s * 48} 46 ${s * 34} 44 ${s * 34} 30C${s * 38} 4 ${s * 32} -14 ${s * 14} -22Z" fill="${skinL}" ${stH()}/><path d="M${s * 24} -26C${s * 44} -36 ${s * 52} -4 ${s * 47} 28C${s * 45} 36 ${s * 39} 36 ${s * 39} 28C${s * 42} 6 ${s * 38} -10 ${s * 24} -20Z" fill="#ffb3c7"/><path d="M${s * 44} 6c0 -3 -4.5 -3 -4.5 0c0 2.5 3 4 4.5 6c1.5 -2 4.5 -3.5 4.5 -6c0 -3 -4.5 -3 -4.5 0Z" fill="#ff4f9a"/>`).join("");
    if (race.id === "bear") headExtraBack = [-1, 1].map(s => `<circle cx="${s * 28}" cy="-28" r="13" fill="${skinL}" ${stH()}/><circle cx="${s * 28}" cy="-28" r="6.5" fill="${rainbow ? "#fff" : shade(skin, 0.4)}"/>`).join("");
    if (race.id === "kalisto") headExtraBack = [-1, 1].map(s => `<path d="M${s * 34} -8L${s * 78} -26C${s * 70} -6 ${s * 54} 10 ${s * 33} 15Z" fill="${skinL}" ${stH()}/><path d="M${s * 38} -3L${s * 64} -14C${s * 58} -2 ${s * 49} 6 ${s * 37} 10Z" fill="${rainbow ? "#fff" : shade(skin, -0.18)}" opacity=".8"/>`).join("");
    if (race.id === "human" || race.id === "other" || race.id === "devil" || race.id === "angel") headExtraBack = [-1, 1].map(s => `<circle cx="${s * 37}" cy="2" r="6.5" fill="${skinL}" ${stH()}/>`).join("");
    // 🧟 jiangshi: 12 ear styles · 👹 goblin: pointed ears + one horn · 😈 devil horns · 😇 halo (12 styles each)
    if (race.id === "jiangshi") headExtraBack = AR.jsEars(o.jsEar | 0, skinL, line, sw);
    if (race.id === "goblin") { headExtraBack = [-1, 1].map(s => `<path d="M${s * 34} -6L${s * 52} -18L${s * 38} 10Z" fill="${skinL}" ${stH()}/>`).join(""); headExtraFront = AR.gobHorn(o.gobHorn | 0, sw); }
    if (race.id === "devil") headExtraFront = AR.devilHorns(o.horn | 0, sw);
    if (race.id === "angel") headExtraFront = AR.halo(o.halo | 0, sw);
    // 🐜 ant (like Dark Ant / Black Ant): long curved antennae with a ball at the tip (or one of 15 antenna styles)
    if (race.id === "ant") headExtraBack = o.antStyle > 0 ? AR.antennae(o.antStyle, line, skinL, sw) : [-1, 1].map(s => `<path d="M${s * 13} -31C${s * 20} -58 ${s * 36} -68 ${s * 46} -58" fill="none" stroke="${line}" stroke-width="${sw(4.5)}" stroke-linecap="round"/><circle cx="${s * 47}" cy="-57" r="5.5" fill="${skinL}" stroke="${line}" stroke-width="${sw(3)}"/>`).join("");
    // 🐰 dungi (like Jiggly Wobbly Dungi): long upright rabbit ears with a pink inside
    if (race.id === "dungi") headExtraBack = [-1, 1].map(s => `<g transform="rotate(${s * 10} ${s * 17} -30)"><ellipse cx="${s * 17}" cy="-54" rx="10" ry="26" fill="${skinL}" ${stH()}/><ellipse cx="${s * 17}" cy="-51" rx="4.6" ry="19" fill="#ffb8cf"/></g>`).join("");
    // 🐰 main animals: ear shape (15) · size (4) · inner pattern (14) — rabbit / bunny / bear keep their old ears until one is changed
    const legacyEar = ["rabbit", "bunny", "bear", "dungi"].includes(race.id) && !(o.earShape >= 0) && (o.earSize ?? 1) === 1 && !(o.earIn > 0);
    if (AR.EAR_DEFAULT[race.id] != null && !legacyEar) headExtraBack = AR.animalEars(o.earShape >= 0 ? o.earShape : AR.EAR_DEFAULT[race.id], o.earSize ?? 1, o.earIn | 0, skinL, line, sw, rainbow ? "#ffffff" : skin);
    // 👂 귀 없음: the head is drawn without any ears (horns / halos in front stay)
    if (o.noEars && EAR_RACES.includes(race.id)) headExtraBack = "";
    // 🐾 other animals: ears / mane / fins behind the head + muzzle / beak / markings on the face
    let animalFace = "";
    if (["dog", "bird", "hippo", "lion", "tiger", "horse", "pig", "dolphin", "panda", "kangaroo", "fox", "snake", "giraffe", "animal", "teddy", "rat", "cat"].includes(race.id)) {
        const [b, f] = AR.animalHead(race.id, rainbow ? "#c9a27a" : skin, skinL, line, sw, rainbow);
        headExtraBack += o.noEars && EAR_RACES.includes(race.id) ? "" : b; animalFace = f;
    }
    // 🐛 bugs: antennae by preset (or the chosen style) · 🌸 flowers: petals around the face
    if (bugP) { const as = o.antStyle >= 0 ? o.antStyle : bugP.ant; headExtraBack = as >= 0 ? AR.antennae(as, bugP.antCol || line, skinL, sw) : ""; }
    if (flowerP) { headExtraBack = AR.flowerHead(flowerP, rainbow ? flowerP.petal : skin, line, sw); headExtraFront = AR.flowerFront(flowerP, sw); }
    // 😊 Smile: 가닥털 (behind the head, so each strand grows out of the top)
    if (race.id === "smile" && o.smileHair >= 0) headExtraBack += smileHairSvg(o.smileHair | 0, +o.smileHairN === 2 ? 2 : 3, isHex(o.smileHairColor) ? o.smileHairColor : "#1c1a1e");

    // ---- back layer
    if (race.id === "angel") out.push(AR.angelWings(o.angelWing | 0, S));
    if (race.id === "devil") out.push(`<g transform="translate(-12 -22)">${AR.devilTail(o.devilTail | 0, S, rainbow ? "#e2463f" : shade(skin, -0.2))}</g>`);
    if (bugP?.wings && !bfly) { // 🪰 clear wings behind the shoulders
        const W = { dragon: [[44, 114, 48, 9, -16], [44, 132, 44, 8, 10]], fly: [[34, 104, 30, 15, -38]], mosquito: [[42, 110, 38, 7, -26]] }[bugP.wings] || [];
        out.push([-1, 1].map(s => `<g transform="translate(128 0) scale(${s} 1)">${W.map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="#e3f4ff" fill-opacity=".7" stroke="#5b9fd0" stroke-width="2"/><path d="M${x - rx + 8} ${y}H${x + rx - 8}" transform="rotate(${a} ${x} ${y})" stroke="#9fc7e0" stroke-width="1.4"/>`).join("")}</g>`).join(""));
    }
    if (bugP?.tail === "stinger") { // 🦂 a segmented tail curling over the shoulder
        const d = "M150 172C196 182 222 150 212 110C206 88 188 84 182 96";
        out.push(`<path d="${d}" fill="none" ${S(14)}/><path d="${d}" fill="none" stroke="${skinG}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OUT}" stroke-width="9" stroke-dasharray="1.5 11" opacity=".7"/><path d="M182 96L170 88L176 104Z" fill="#3a2a24" ${S(2)}/>`);
    }
    // 🎭 costume pieces: a cape · quiver · fairy wings · jetpack behind the body
    const cp = cost ? costumeParts(cost, { yb: fit.top.len === "coat" ? 204 : fit.top.len === "dress" ? 208 : fit.top.len === "crop" ? 152 : 174, tc: fit.tc, bc: fit.bc }) : null;
    if (cp?.back) out.push(cp.back);
    if (humanoid && fit.top.neck === "hood") out.push(`<path d="M92 126C80 82 176 82 164 126Z" fill="${shade(fit.tc, -0.12)}" ${S()}/>`);
    out.push(grp(hf, ht.back + hp.back + (fur ? furWrap(headExtraBack, skinL) : headExtraBack)));

    let wrist = [82, 165], neckAt = null;
    if (humanoid) {
        const limbC = flowerP ? "#5aa64a" : skinG; // 🌸 a flower's body is its green stem
        const limb0 = (d, w) => inv ? `<path d="${d}" fill="none" stroke="${invC}" stroke-width="${w}" stroke-linecap="round" opacity=".3"/><path d="${d}" fill="none" stroke="${invS}" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>`
            : `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${limbC}" stroke-width="${w}" stroke-linecap="round"/>`;
        const blob0 = (shape) => inv ? shape.replace("FILL", `fill="${invC}" fill-opacity=".22" stroke="${invS}" stroke-width="1.6" stroke-dasharray="4 4"`) : shape.replace("FILL", `fill="${limbC}" ${S(3.5, line)}`);
        // 🐑 curly fur: arms, legs, neck and hands get the wavy edge + curl texture too
        const limb = (d, w) => fur ? `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w + 9}" stroke-dasharray="0 6.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${limbC}" stroke-width="${w + 5}" stroke-dasharray="0 6.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${limbC}" stroke-width="${w + 2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#fzp)" stroke-width="${w + 2}" stroke-linecap="round"/>` : limb0(d, w);
        const blob = shape => fur ? woolEdge(shape.replace("FILL", "WOOL"), limbC, line, 3, 6) : blob0(shape);
        const armW = swim ? swimArm(swim) + (BT ? BT[2] - 10 : 0) : BT ? BT[2] : 10;
        const T = fit.top, B = fit.bot, tc = fit.tc, bc = fit.bc, tcd = shade(tc, lum(tc) < 0.25 ? 0.3 : -0.25), bcd = shade(bc, lum(bc) < 0.25 ? 0.3 : -0.25);
        const PZ = POSES[pose];
        const dR = PZ.R[0], dL = PZ.L[0];
        const handR = PZ.R[1], handL = PZ.L[1];
        wrist = [handL[0], handL[1] - 9];
        // legs + shoes
        if (BT && !inv) out.push(`<g transform="translate(128 0) scale(${BT[0]} 1) translate(-128 0)">`);
        out.push(limb("M116 176L114 226", BT ? BT[3] : 12) + limb("M140 176L142 226", BT ? BT[3] : 12));
        if (tatOn("full")) out.push(tatStroke("M116 176L114 226", BT ? BT[3] : 12) + tatStroke("M140 176L142 226", BT ? BT[3] : 12)); // 🖋️ 전신: the legs too
        const shoe = cost?.shoe || SHOES[season] || SHOES.spring;
        out.push(nudeFull || cost?.bare ?`<ellipse cx="111" cy="232" rx="11" ry="6" fill="${skinG}" ${S(3, line)}/><ellipse cx="145" cy="232" rx="11" ry="6" fill="${skinG}" ${S(3, line)}/>` // 🦶 bare feet
            : season === "winter" || cost?.boot ? `<path d="M104 214h18v16q8 2 8 8h-28Z" fill="${shoe}" ${S(3)}/><path d="M134 214h18l2 24h-28q0-6 8-8Z" fill="${shoe}" ${S(3)}/>`
            : season === "summer" ? `<ellipse cx="110" cy="234" rx="13" ry="5.5" fill="${shoe}" ${S(3)}/><ellipse cx="146" cy="234" rx="13" ry="5.5" fill="${shoe}" ${S(3)}/><path d="M104 231l10 -6M152 231l-10 -6" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`
                : `<ellipse cx="109" cy="233" rx="14" ry="7.5" fill="${shoe}" ${S(3)}/><ellipse cx="147" cy="233" rx="14" ry="7.5" fill="${shoe}" ${S(3)}/>`);
        // bottom
        if (B.leg) {
            const leg = (d) => `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${B.w + 5}" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${bc}" stroke-width="${B.w}" stroke-linecap="butt"/>`;
            const fx = B.w > 19 ? 4 : 0;
            out.push(leg(`M116 172L${114 - fx} ${B.leg}`) + leg(`M140 172L${142 + fx} ${B.leg}`) + `<path d="M96 164H160L161 186Q128 192 95 186Z" fill="${bc}" ${S(3.5)}/>` +
                (B.stitch ? `<path d="M128 170V186M103 172q6 8 12 2" fill="none" stroke="${bcd}" stroke-width="1.6"/>` : "") +
                (B.crease ? `<path d="M115 190V222M141 190V222" stroke="${bcd}" stroke-width="1.4"/>` : "") +
                (B.cuff ? `<path d="M105 ${B.leg - 2}h18M133 ${B.leg - 2}h18" stroke="${bcd}" stroke-width="5" stroke-linecap="round"/>` : ""));
        } else if (B.sk) {
            out.push(`<path d="M97 164H159L${159 + B.f} ${B.sk}Q128 ${B.sk + 7} ${97 - B.f} ${B.sk}Z" fill="${bc}" ${S(3.5)}/>` +
                (B.pleat ? [-22, -11, 0, 11, 22].map(x => `<path d="M${128 + x * 0.7} 170L${128 + x * 1.5} ${B.sk + 2}" stroke="${bcd}" stroke-width="1.6"/>`).join("") : ""));
        }
        // 🕷️ extra arm pairs (spider 3 · centipede 2) · 🦗 mantis scythes — behind the main arms
        const mx = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${256 - +x} ${y}`);
        if (typeof bugP?.arms === "number") for (let i = 0; i < bugP.arms; i++) {
            const y = 136 + i * 13, ex = 66 - i * 7, ey = y + 26 + i * 4, d = `M100 ${y}Q${76 - i * 5} ${y + 4} ${ex} ${ey}`;
            out.push(limb(d, 8) + limb(mx(d), 8) + blob(`<circle cx="${ex}" cy="${ey + 2}" r="6" FILL/>`) + blob(`<circle cx="${256 - ex}" cy="${ey + 2}" r="6" FILL/>`));
        }
        if (bugP?.arms === "scythe") { const d = "M102 132Q78 118 90 92"; out.push(limb(d, 8) + limb(mx(d), 8) + [d, mx(d)].map((_, i) => { const x = i ? 166 : 90; return `<path d="M${x} 92L${x + (i ? -14 : 14)} 104L${x + (i ? -4 : 4)} 82Z" fill="${skinG}" ${S(3, line)}/>`; }).join("")); }
        // 🐦 bird: feathered wings in place of the arms and hands
        if (race.id === "bird") {
            const wing = "M104 122C74 126 56 156 60 190L72 180L74 194L86 182L90 194L96 178Q102 158 110 136Z";
            out.push([wing, mx(wing)].map(d => `<path d="${d}" fill="${skinG}" ${S(3.5, line)}/>`).join("") + [-1, 1].map(s => `<path d="M${128 + s * 30} 140Q${128 + s * 46} 156 ${128 + s * 56} 176M${128 + s * 26} 154Q${128 + s * 38} 168 ${128 + s * 44} 184" fill="none" stroke="${rainbow ? OUT : shade(skin, -0.25)}" stroke-width="2" stroke-linecap="round"/>`).join(""));
        } else out.push(limb(dL, armW) + limb(dR, armW));
        // 💪 근육질 팔 (any race, any 체형): one smooth bulging silhouette over each arm
        if (o.armMuscle && race.id !== "bird" && !inv) out.push([dL, dR].map(d => muscleArm(d, { h0: armW / 2 + 1.5, fill: limbC, stroke: line, crease: isHex(skin) ? shade(skin, -0.3) : line })).join(""));
        if (tatOn("arm") && race.id !== "bird") out.push(tatStroke(dL, armW) + tatStroke(dR, armW)); // 🖋️ both arms covered, shoulder to wrist (the sleeves go on top)
        const slc = T.slc ? "#f7f7f5" : tc;
        // 👕 with 근육질 팔 the sleeve hugs the muscle (same silhouette, a bit looser, cut off at the sleeve length)
        const sleeve = (d) => T.sl && o.armMuscle && !inv ? muscleArm(d, { h0: armW / 2 + 1.5, pad: T.puff ? 4 : 2, fill: slc, stroke: OUT, sw: 3.2, cutPx: T.sl === 1 ? 20 : 46 }) : T.sl ? `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${(T.puff ? 22 : 19) + Math.max(0, armW - 10)}" stroke-dasharray="${T.sl === 1 ? 19 : 45} 400"/><path d="${d}" fill="none" stroke="${slc}" stroke-width="${(T.puff ? 17 : 14) + Math.max(0, armW - 10)}" stroke-dasharray="${T.sl === 1 ? 18 : 44} 400"/>` : "";
        if (race.id !== "bird") out.push(sleeve(dL) + sleeve(dR));
        // neck + torso (🦒 giraffe: a long spotted neck)
        if (race.id === "giraffe") out.push(blob(`<rect x="117" y="${headY + 22}" width="22" height="${122 - headY - 22}" rx="6" FILL/>`) + [[123, headY + 34], [133, headY + 46], [122, headY + 56]].map(([x, y]) => `<path d="M${x} ${y}m-4 0l4 -4l4 4l-4 4Z" fill="#c07a2a"/>`).join(""));
        else out.push(blob(`<rect x="120" y="102" width="16" height="20" rx="5" FILL/>`));
        if (tatOn("upper")) out.push(race.id === "giraffe" ? `<rect x="117" y="${headY + 22}" width="22" height="${122 - headY - 22}" rx="6" fill="${tatFill}"/>` : `<rect x="120" y="102" width="16" height="20" rx="5" fill="${tatFill}"/>`); // 🖋️ the whole neck
        const tors = T.len === "crop" ? "M99 120Q128 113 157 120L158 150Q128 156 98 150Z" : T.len === "coat" ? "M99 120Q128 113 157 120L165 202Q128 209 91 202Z"
            : T.len === "dress" ? "M99 120Q128 113 157 120L158 160L177 206Q128 215 79 206L98 160Z" : "M99 120Q128 113 157 120L161 172Q128 178 95 172Z";
        if (T.len === "crop") out.push(blob(`<path d="M99 140H157L160 168H96Z" FILL/>`));
        const yb = T.len === "coat" ? 204 : T.len === "dress" ? 208 : T.len === "crop" ? 152 : 174;
        let deco = "";
        if (T.pat === "stripe") deco += Array.from({ length: 7 }, (_, i) => `<path d="M90 ${124 + i * 8}H166" stroke="#f7f7f5" stroke-width="3.4"/>`).join("");
        if (T.pat === "dots") deco += Array.from({ length: 18 }, (_, i) => `<circle cx="${102 + (i % 5) * 13 + (Math.floor(i / 5) % 2) * 6}" cy="${126 + Math.floor(i / 5) * 13}" r="3" fill="${i % 2 ? "#fff6c0" : "#ffffff"}" opacity=".85"/>`).join("");
        if (T.pat === "quilt") deco += Array.from({ length: Math.ceil((yb - 126) / 13) }, (_, i) => `<path d="M88 ${132 + i * 13}Q128 ${137 + i * 13} 168 ${132 + i * 13}" fill="none" stroke="${tcd}" stroke-width="2.2"/>`).join("");
        if (T.pat === "rib") deco += Array.from({ length: 9 }, (_, i) => `<path d="M${100 + i * 7} ${yb - 9}V${yb + 4}" stroke="${tcd}" stroke-width="1.6"/>`).join("");
        if (T.pat === "logo" && !(o.brand >= 0)) deco += `<path d="M128 138l3 6.4 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7-5.2-4.800 7-.8Z" fill="#fff" opacity=".9"/>`;
        if (T.pat === "number") deco += `<text x="128" y="158" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="24" fill="#fff">7</text>`;
        if (T.open) deco += `<path d="M120 116H136L139 ${yb + 6}H117Z" fill="#f7f7f5"/><path d="M120 116L117 ${yb + 4}M136 116L139 ${yb + 4}" stroke="${OUT}" stroke-width="2.4"/>`;
        if (T.lapel) deco += `<path d="M120 117L108 124L118 146Z" fill="${shade(tc, -0.1)}" ${S(2)}/><path d="M136 117L148 124L138 146Z" fill="${shade(tc, -0.1)}" ${S(2)}/>`;
        if (T.zip) deco += `<path d="M128 122V${yb + 2}" stroke="${T.open ? "#8b929c" : tcd}" stroke-width="2.4" stroke-dasharray="2 2"/>`;
        if (T.btn) deco += Array.from({ length: T.len === "coat" ? 4 : 3 }, (_, i) => `<circle cx="${T.open ? 146 : 128}" cy="${136 + i * 14}" r="2.3" fill="${lum(tc) > 0.6 ? "#6b4a2f" : "#f7f7f5"}"/>`).join("");
        if (T.pocket) deco += `<path d="M112 152H144L140 167H116Z" fill="none" stroke="${tcd}" stroke-width="2.4" stroke-linejoin="round"/>`;
        if (T.belt) deco += `<path d="M92 164H164" stroke="${tcd}" stroke-width="7"/><rect x="123" y="159" width="10" height="10" rx="2" fill="none" stroke="#e8b923" stroke-width="2.4"/>`;
        if (cp) deco += cp.torso; // 🎭 costume details on the top (camo · badges · stripes · patches …)
        if (swim) out.push(swimTorso(topless || (!nudeFull && swimG === "female"), swim, inv ? `${invC}" fill-opacity=".22" stroke-dasharray="4 4` : skinG, skin, inv ? invS : line, fur, tatOn("upper") ? tatFill : "")); // 👙 bare skin + swimsuit / lingerie / trunks
        // 🎬 full nudity: bare hips joining the legs, then the little drawing
        if (nudeFull) out.push(`<path d="M99 166Q128 174 157 166L158 184Q128 194 98 184Z" fill="${skinG}"/><path d="M99 166L98 184Q128 194 158 184L157 166" fill="none" stroke="${line}" stroke-width="3.5" stroke-linejoin="round"/>` +
            nudeBits(!female, 128, 178, skinG, line, human && isHex(o.hair) ? o.hair : "#3a2a24"));
        // the regular top only when there's no swimsuit / bare skin (this used to be the `else` of `if (swim)` —
        // keep it that way, or swimwear gets painted over with the season's clothes)
        if (!swim) out.push(`<clipPath id="tc"><path d="${tors}"/></clipPath><path d="${tors}" fill="${tc}" ${S()}/><g clip-path="url(#tc)">${deco}</g><path d="${tors}" fill="none" ${S()}/>`);
        // neck line
        const nk = T.open ? "" : T.neck;
        if (nk === "crew") out.push(`<path d="M116 117Q128 127 140 117" fill="none" stroke="${tcd}" stroke-width="3.4" stroke-linecap="round"/>`);
        if (nk === "v") out.push(blob(`<path d="M118 116L128 135L138 116Z" FILL/>`) + (T.slc ? `<path d="M118 116L128 135L138 116" fill="none" stroke="#f7f7f5" stroke-width="3"/>` : ""));
        if (nk === "collar") out.push(`<path d="M128 126L116 114L112 128L122 133Z" fill="${shade(tc, 0.25)}" ${S(2.4)}/><path d="M128 126L140 114L144 128L134 133Z" fill="${shade(tc, 0.25)}" ${S(2.4)}/>`);
        if (nk === "turtle") out.push(`<rect x="116" y="105" width="24" height="15" rx="5" fill="${tc}" ${S(3)}/>`);
        if (nk === "hood") out.push(`<path d="M114 117Q128 130 142 117" fill="none" stroke="${tcd}" stroke-width="3.4"/><path d="M122 124V142M134 124V142" stroke="#f7f7f5" stroke-width="2.2" stroke-linecap="round"/>`);
        if (nk === "round") out.push(`<circle cx="119" cy="120" r="7.5" fill="#ffffff" ${S(2.4)}/><circle cx="137" cy="120" r="7.5" fill="#ffffff" ${S(2.4)}/><path d="M128 124L120 132H136Z" fill="${shade(tc, -0.25)}" ${S(2)}/>`);
        if (T.sl === 0 && !swim) out.push(`<path d="M104 121L109 132M152 121L147 132" stroke="${tcd}" stroke-width="2"/>`);
        // 👕 clothing logo on the top (20) · 🎭 costume pieces over the top (belts · ties · collars · tutu …)
        if (!swim && o.brand >= 0) out.push(brandSvg(o.brand, { open: !!T.open, neck: T.neck, yb }));
        if (cp?.over) out.push(cp.over);
        // 🖋️ upper body: the whole bare torso is covered (in clothes only the neck shows · in swimwear the chest, belly and shoulders)
        // hands
        if (race.id === "bird") wrist = [66, 184];
        else out.push(blob(`<circle cx="${handL[0]}" cy="${handL[1]}" r="7.5" FILL/>`) + blob(`<circle cx="${handR[0]}" cy="${handR[1]}" r="7.5" FILL/>`) + (tatOn("full") ? [handL, handR].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${tatFill}"/>`).join("") : "") + holdProp(o.hold, handR));
        // 🦂 scorpion: pincers on both hands
        if (bugP?.arms === "claws") out.push([[82, 174], handR].map(([x, y]) => `<path d="M${x - 2} ${y + 4}C${x - 16} ${y - 2} ${x - 12} ${y - 20} ${x} ${y - 18}L${x - 2} ${y - 10}C${x - 6} ${y - 10} ${x - 6} ${y - 2} ${x} ${y}ZM${x + 2} ${y + 4}C${x + 16} ${y - 2} ${x + 12} ${y - 20} ${x + 2} ${y - 18}L${x + 3} ${y - 10}C${x + 7} ${y - 8} ${x + 6} ${y - 2} ${x + 1} ${y}Z" fill="${skinG}" ${S(3, line)}/>`).join(""));
        if (o.leprosy) out.push(spots(R, [[82, 174, 5], [handR[0], handR[1], 5], [114, 208, 5], [142, 212, 5]], 1));
        // 🏋️ body type: belly / muscles drawn on the torso, then the whole body squeezed or widened around the centre line
        if (BT && !inv) {
            const sk = rainbow ? OUT : shade(skin, -0.3), on = swim ? sk : tcd;
            if (o.bt === "fat" || o.bt === "chubby") {
                const big = o.bt === "fat";
                out.push(`<path d="M${big ? 100 : 106} ${big ? 150 : 156}Q128 ${big ? 186 : 176} ${big ? 156 : 150} ${big ? 150 : 156}" fill="none" stroke="${on}" stroke-width="2.4" stroke-linecap="round"/>` +
                    (big ? `<path d="M99 134Q106 140 102 146M157 134Q150 140 154 146" fill="none" stroke="${on}" stroke-width="2" stroke-linecap="round"/><circle cx="128" cy="166" r="1.8" fill="${on}"/>` : ""));
            }
            if (o.bt === "muscle") out.push(`<path d="M106 136Q117 144 127 136M129 136Q139 144 150 136M128 128V164" fill="none" stroke="${on}" stroke-width="2.2" stroke-linecap="round"/>` +
                [148, 156].map(y => `<path d="M118 ${y}H126M130 ${y}H138" stroke="${on}" stroke-width="2" stroke-linecap="round"/>`).join("") +
                `<path d="M89 140q-6 8 -2 16M167 140q6 8 2 16" fill="none" stroke="${rainbow ? OUT : shade(skin, -0.28)}" stroke-width="2" stroke-linecap="round"/>`);
            if (o.bt === "skinny") out.push(`<path d="M114 128q14 4 28 0M116 136q12 3 24 0" fill="none" stroke="${on}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`);
            out.push("</g>");
            wrist = [f1(128 + (wrist[0] - 128) * BT[0]), wrist[1]];
        }
        neckAt = T.neck === "turtle" && !T.open ? null : [128, 118];
    } else {
        // ---- shape body: the body is the head; arms / legs are stuck on
        const lc = rainbow ? "url(#rb)" : shade(skin, lum(skin) < 0.3 ? 0.3 : -0.38);
        const [xL, xR] = body.ax, ay = body.ay;
        // arms by pose (mirrored for the left): up · out · forward · down
        const SA = {
            up: (x, s) => [`M${x - s * 4} ${ay}Q${x + s * 24} ${ay - 14} ${x + s * 16} ${ay - 44}`, [x + s * 16, ay - 46]],
            out: (x, s) => [`M${x - s * 4} ${ay}Q${x + s * 20} ${ay - 4} ${x + s * 34} ${ay - 16}`, [x + s * 36, ay - 18]],
            fwd: (x, s) => [`M${x - s * 4} ${ay}Q${x + s * 22} ${ay + 4} ${x + s * 38} ${ay - 2}`, [x + s * 40, ay - 2]],
            hip: (x, s) => [`M${x - s * 4} ${ay}Q${x + s * 26} ${ay + 10} ${x + s * 4} ${ay + 34}`, [x + s * 4, ay + 36]],
            down: (x, s) => [`M${x - s * 4} ${ay}Q${x + s * 22} ${ay + 12} ${x + s * 18} ${ay + 40}`, [x + s * 18, ay + 42]]
        };
        const [aL, aR] = { wave: ["down", "up"], both: ["up", "up"], point: ["down", "fwd"], hips: ["hip", "hip"], shrug: ["out", "out"] }[pose] || ["down", "down"];
        const [dL, hL] = SA[aL](xL, -1), [dR, hR] = SA[aR](xR, 1);
        const T = fit.top;
        const arm = d => (o.armMuscle ? muscleArm(d, { h0: 3.5, fill: lc, stroke: rainbow ? OUT : shade(skin, lum(skin) < 0.3 ? -0.15 : -0.6), sw: 2.6, big: 1.6, sh: 0.3 }) : `<path d="${d}" fill="none" stroke="${lc}" stroke-width="9" stroke-linecap="round"/>`) + (tatOn("arm") ? tatStroke(d, 9) : "") + (T.sl && o.armMuscle ? muscleArm(d, { h0: 3.5, pad: 2, fill: T.slc ? "#f7f7f5" : fit.tc, stroke: OUT, sw: 2.6, big: 1.6, sh: 0.3, cutPx: T.sl === 1 ? 24 : 38 }) : T.sl ? `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="16" stroke-dasharray="${T.sl === 1 ? 17 : 36} 400"/><path d="${d}" fill="none" stroke="${T.slc ? "#f7f7f5" : fit.tc}" stroke-width="12" stroke-dasharray="${T.sl === 1 ? 16 : 35} 400"/>` : "");
        // bottoms (like Melon Donglee): the lower part of the body is the pants / skirt, and
        // 👖 pants come out under the body as two trouser legs · 👗 a skirt / dress flares out past the bottom.
        // (👻 Ghost has no legs: just the band, as before)
        const B = fit.bot, bandC = B.ko ? fit.bc : fit.tc, bd = shade(bandC, lum(bandC) < 0.25 ? 0.3 : -0.3);
        const skirt = !B.leg, edge = S(5, rainbow ? OUT : shade(skin, lum(skin) < 0.3 ? 0.35 : -0.45));
        const [lx1, lx2] = body.legX || [108, 148], lt = body.legY - 6;
        const legAt = (x0, s, y) => f1(x0 + s * 5 * (y - lt) / (238 - lt)); // the legs lean out 5px down to the feet
        if (body.legY) {
            // 👠 Ms. Pacman wears high heels
            const heel = (x, s) => `<path d="M${x - s * 2} 232Q${x + s * 14} 230 ${x + s * 18} 242H${x + s * 4}Q${x} 238 ${x - s * 3} 240Z" fill="#e2463f" ${S(2.6)}/><path d="M${x - s * 2} 238L${x - s * 4} 248" stroke="#e2463f" stroke-width="3.4" stroke-linecap="round"/><path d="M${x - s * 2} 238L${x - s * 4} 248" fill="none" ${S(1)} opacity=".6"/>`;
            out.push(`<path d="M${lx1} ${lt}L${lx1 - 5} 238M${lx2} ${lt}L${lx2 + 5} 238" fill="none" stroke="${lc}" stroke-width="9" stroke-linecap="round"/>` + (body.pac && female ? heel(lx1 - 5, -1) + heel(lx2 + 5, 1)
                : `<ellipse cx="${lx1 - 9}" cy="241" rx="14" ry="6.5" fill="${fit.cost?.shoe || SHOES[season] || lc}" ${S(3)}/><ellipse cx="${lx2 + 9}" cy="241" rx="14" ry="6.5" fill="${fit.cost?.shoe || SHOES[season] || lc}" ${S(3)}/>`));
            if (!skirt) {
                const end = B.leg <= 200 ? body.legY + 18 : 233, w = (B.w || 16) / 2 + 5, fl = (B.w || 16) > 19 ? 4 : 0, top = body.bot - 16;
                const tube = (x0, s) => { const a = legAt(x0, s, top), b = legAt(x0, s, end); return `<path d="M${f1(a - w)} ${top}L${f1(b - w - fl)} ${end}H${f1(b + w + fl)}L${f1(a + w)} ${top}Z" fill="${bandC}" ${S(3.5)}/>` +
                    `<path d="M${f1(b - w - fl + 2)} ${end - 4}H${f1(b + w + fl - 2)}" stroke="${bd}" stroke-width="${B.cuff ? 5 : 1.8}" stroke-linecap="round"/>` + (B.crease ? `<path d="M${a} ${top + 8}L${b} ${end - 6}" stroke="${bd}" stroke-width="1.3"/>` : ""); };
                out.push(tube(lx1, -1) + tube(lx2, 1));
            }
        }
        const pc = rainbow ? "#ff6b6b" : skin;
        if (prodP) out.push(AR.produceBack(prodP.pat, pc, body, S)); // 🍈 durian spikes
        out.push(arm(dL) + arm(dR));
        out.push(`<path d="${body.d}" fill="${skinG}" ${edge}/>`);
        if (tatOn("upper")) out.push(`<path d="${body.d}" fill="${tatFill}" opacity=".6"/>`); // 🖋️ a shape body: the whole body is covered (the face is drawn on top)
        // 🍉 fruit / veggie skin pattern (stripes · seeds · net · kernels …)
        if (prodP) out.push(`<clipPath id="fc"><path d="${body.d}"/></clipPath><g clip-path="url(#fc)">${AR.producePattern(prodP.pat, pc, body)}</g>`);
        const y0 = body.bot - (body.bot - body.top) * (body.waist || (skirt ? 0.3 : 0.26));
        out.push(`<clipPath id="bc"><path d="${body.d}"/></clipPath><g clip-path="url(#bc)"><path d="M0 ${f1(y0)}Q128 ${f1(y0 + 16)} 256 ${f1(y0)}V256H0Z" fill="${bandC}" ${S(4)}/>` +
            (body.legY ? `<path d="M0 ${f1(y0 + 5)}Q128 ${f1(y0 + 21)} 256 ${f1(y0 + 5)}" fill="none" stroke="${bd}" stroke-width="2.2" opacity=".7"/>` : "") +
            (!skirt ? `<path d="M128 ${f1(y0 + 14)}V256" stroke="${bd}" stroke-width="3"/>` + (B.stitch && body.legY ? `<path d="M${128 - 26} ${f1(y0 + 20)}q8 10 18 4M${128 + 26} ${f1(y0 + 20)}q-8 10 -18 4" fill="none" stroke="${bd}" stroke-width="1.6"/>` : "")
                : [-48, -24, 0, 24, 48].map(x => `<path d="M${128 + x} ${f1(y0 + 12)}V256" stroke="${shade(bandC, -0.2)}" stroke-width="1.8"/>`).join("")) + `</g><path d="${body.d}" fill="none" ${edge}/>`);
        if (skirt && body.legY) {
            const yT = body.skY, hip = body.hip, fl = B.f || 12, hem = body.bot + (B.sk ? Math.max(10, Math.round((B.sk - 186) * 0.75) + 10) : 18);
            const nf = B.pleat ? 7 : 4, folds = Array.from({ length: nf }, (_, i) => { const u = (i + 1) / (nf + 1) * 2 - 1; return `<path d="M${f1(128 + u * hip)} ${yT + 4}L${f1(128 + u * (hip + fl))} ${hem}" stroke="${shade(bandC, -0.22)}" stroke-width="${B.pleat ? 1.8 : 1.4}"/>`; }).join("");
            out.push(`<path d="M${128 - hip} ${yT}Q128 ${yT + 7} ${128 + hip} ${yT}L${128 + hip + fl} ${hem}Q128 ${hem + 9} ${128 - hip - fl} ${hem}Z" fill="${bandC}" ${S(4)}/>` + folds);
        }
        if (prodP) out.push(AR.produceTop(prodP.top, body, S)); // 🍃 stem · leaves · crown · mushroom cap
        out.push(`<circle cx="${hL[0]}" cy="${hL[1]}" r="8.5" fill="${skinG}" ${S(3)}/><circle cx="${hR[0]}" cy="${hR[1]}" r="8.5" fill="${skinG}" ${S(3)}/>` + holdProp(o.hold, hR));
        wrist = [hL[0] - 1, hL[1] - 11];
    }

    // ---- accessories on the body
    const acc = o.acc >= 0 ? ACC_SPECS[female ? "female" : "male"][o.acc] : null;
    if (acc) {
        const [wx, wy] = wrist;
        if (female) {
            const m = acc[4];
            if (acc[3] === "bangle") out.push(`<ellipse cx="${wx}" cy="${wy}" rx="8" ry="3.4" fill="none" stroke="${OUT}" stroke-width="5"/><ellipse cx="${wx}" cy="${wy}" rx="8" ry="3.4" fill="none" stroke="${m}" stroke-width="3"/>`);
            if (acc[3] === "beads") out.push([-7, -3.5, 0, 3.5, 7].map((x, i) => `<circle cx="${wx + x}" cy="${f1(wy + Math.abs(x) * -0.15 + 1)}" r="2.6" fill="${acc[0].includes("무지개") ? ["#ff5a7a", "#ffd83b", "#5cc469", "#3f7df0", "#8e5cf0"][i] : m}" stroke="${OUT}" stroke-width="1"/>`).join(""));
            if (acc[3] === "chain") out.push(`<ellipse cx="${wx}" cy="${wy}" rx="8" ry="3" fill="none" stroke="${m}" stroke-width="2.4" stroke-dasharray="2.5 1.5"/><circle cx="${wx}" cy="${wy + 4}" r="2" fill="${m}" stroke="${OUT}" stroke-width=".8"/>`);
        } else {
            out.push(`<rect x="${wx - 8}" y="${wy - 4}" width="16" height="8" rx="2" fill="${acc[1]}" stroke="${OUT}" stroke-width="2"/><circle cx="${wx}" cy="${wy}" r="6" fill="${acc[2]}" stroke="${OUT}" stroke-width="2"/><path d="M${wx} ${wy}v-3.5M${wx} ${wy}h2.6" stroke="${lum(acc[2]) > 0.5 ? OUT : "#fff"}" stroke-width="1.2" stroke-linecap="round"/>`);
        }
        const nt = female ? acc[2] : acc[3], m = acc[4];
        if (nt !== "none" && neckAt) { // full-body pictures (shapes · fruit · veggie) wear no necklace
            const neck = [];
            const fr = humanoid ? null : ff;
            const P = humanoid ? { a: "M115 113Q128 132 141 113", cx: 128, cy: 124, ch: "M116 109Q128 116 140 109", k: 1 } : { a: "M-22 27Q0 43 22 27", cx: 0, cy: 36, ch: "M-22 26Q0 34 22 26", k: 1 / ff[2] };
            const w = n => f1(n * P.k);
            if (nt === "chain" || nt === "cord" || nt === "pendant" || nt === "heart" || nt === "tag" || nt === "tooth" || nt === "thick") neck.push(`<path d="${P.a}" fill="none" stroke="${nt === "cord" ? m : OUT}" stroke-width="${w(nt === "thick" ? 5.5 : 3)}" stroke-linecap="round"/>` + (nt === "cord" ? "" : `<path d="${P.a}" fill="none" stroke="${m}" stroke-width="${w(nt === "thick" ? 3.6 : 1.6)}" stroke-linecap="round"${nt === "thick" ? ' stroke-dasharray="3 1.6"' : ""}/>`));
            if (nt === "pearl" || nt === "bead") neck.push([-11, -7.5, -3.8, 0, 3.8, 7.5, 11].map(x => `<circle cx="${f1(P.cx + x * P.k * (humanoid ? 1 : 1.9))}" cy="${f1(P.cy - Math.abs(x) * 0.62 * P.k * (humanoid ? 1 : 1.3))}" r="${w(2.7)}" fill="${nt === "bead" ? m : PEARL}" stroke="${OUT}" stroke-width="${w(0.9)}"/>`).join(""));
            if (nt === "choker") neck.push(`<path d="${P.ch}" fill="none" stroke="${m}" stroke-width="${w(4.5)}" stroke-linecap="round"/><circle cx="${P.cx}" cy="${f1(P.cy - (humanoid ? 11 : 6 * P.k))}" r="${w(2)}" fill="${lum(m) < 0.3 ? "#e8b923" : "#ffffff"}"/>`);
            if (nt === "pendant" || nt === "cord") neck.push(`<path d="M${P.cx} ${f1(P.cy - 3 * P.k)}l${w(4)} ${w(5)}l${w(-4)} ${w(5)}l${w(-4)} ${w(-5)}Z" fill="${female ? m : "#e8f6ff"}" stroke="${OUT}" stroke-width="${w(1.2)}"/>`);
            if (nt === "heart") neck.push(`<path d="M${P.cx} ${f1(P.cy + 7 * P.k)}c${w(-9)} ${w(-6)} ${w(-4)} ${w(-12)} 0 ${w(-7)}c${w(4)} ${w(-5)} ${w(9)} ${w(1)} 0 ${w(7)}Z" fill="${m}" stroke="${OUT}" stroke-width="${w(1.2)}"/>`);
            if (nt === "tag") neck.push(`<rect x="${f1(P.cx - 4 * P.k)}" y="${f1(P.cy - 2 * P.k)}" width="${w(8)}" height="${w(12)}" rx="${w(2)}" fill="${m}" stroke="${OUT}" stroke-width="${w(1.2)}"/>`);
            if (nt === "tooth") neck.push(`<path d="M${f1(P.cx - 3.5 * P.k)} ${f1(P.cy - 2 * P.k)}h${w(7)}l${w(-3.5)} ${w(11)}Z" fill="${m}" stroke="${OUT}" stroke-width="${w(1.2)}"/>`);
            out.push(fr ? grp(fr, neck.join("")) : neck.join(""));
        }
    }

    // ---- head + face
    K = 1 / ff[2];
    const face = [];
    if (humanoid) {
        const hs = inv ? `fill="${invC}" fill-opacity=".18" stroke="${invS}" stroke-width="2" stroke-dasharray="5 4"` : `fill="${skinL}" stroke="${line}" stroke-width="4" stroke-linejoin="round"`;
        if (race.id === "cloud") {
            const cs = [[-22, -16, 21], [0, -22, 23], [22, -16, 21], [-30, 8, 17], [30, 8, 17], [0, 12, 30], [-16, 22, 16], [16, 22, 16]];
            face.push(cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skinL}" stroke="${line}" stroke-width="8"/>`).join("") + cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skinL}"/>`).join(""));
        } else if (bugP?.head === "tri") face.push(`<path d="M0 38L-44 -24Q-44 -38 -28 -36H28Q44 -38 44 -24Z" ${hs}/>`); // 🦗 mantis: a triangle head
        else if (fur) face.push(woolEdge(`<ellipse cx="0" cy="0" rx="38" ry="36" WOOL/>`, skinL, line)); // 🐑 곱슬 fur: soft curly edge + curls all over
        else if (o.curly && FUR_RACES.includes(race.id)) face.push(`<path d="${curlyOval(38, 36)}" ${hs}/>` + furCurls(30, 28, line)); // (rainbow skin: the old curl ring)
        else face.push(`<ellipse cx="0" cy="0" rx="38" ry="36" ${flowerP ? `fill="${flowerP.center}" stroke="${OUT}" stroke-width="4"` : hs}/>`); // 🌸 the flower centre is the face
        face.push(animalFace);
        // 🐛 bug marks: body rings · fuzz · stink-bug shield · ladybug spots · stripes · mosquito proboscis · spider fangs
        const bm = bugP?.marks, bd = rainbow ? OUT : shade(skin, lum(skin) < 0.3 ? 0.35 : -0.35);
        if (bm === "rings") face.push([-24, -12, 22, 30].map(y => `<path d="M-36 ${y}Q0 ${y + 6} 36 ${y}" fill="none" stroke="${bd}" stroke-width="2.2" opacity=".7"/>`).join(""));
        if (bm === "fuzz") face.push(Array.from({ length: 22 }, (_, i) => { const a = i * Math.PI / 11; return `<path d="M${f1(37 * Math.cos(a))} ${f1(35 * Math.sin(a))}l${f1(7 * Math.cos(a))} ${f1(7 * Math.sin(a))}" stroke="${bd}" stroke-width="2.2" stroke-linecap="round"/>`; }).join("") + [[-20, -20], [22, -18], [-26, 18], [26, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ffd83b" stroke="${OUT}" stroke-width="1"/>`).join(""));
        if (bm === "shield") face.push(`<path d="M-22 -32H22L15 -12L0 -4L-15 -12Z" fill="${shade(skin, -0.2)}" stroke="${OUT}" stroke-width="2"/>`);
        if (bm === "spots") face.push([[-22, -20, 5], [20, -22, 6], [-28, 10, 4], [28, 8, 4.5], [0, -28, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c1a1e"/>`).join(""));
        if (bm === "stripe") face.push(`<path d="M-38 -8Q0 -18 38 -8" fill="none" stroke="${bd}" stroke-width="4" opacity=".6"/>`);
        if (bm === "proboscis") face.push(`<path d="M0 12L0 40" stroke="#2a1a1e" stroke-width="2.6" stroke-linecap="round"/>`);
        if (bm === "chelicerae") face.push(`<path d="M-7 14l2 12l4 -10ZM7 14l-2 12l-4 -10Z" fill="#8a1c1c" stroke="${line}" stroke-width="1.2"/>`);
        // 🚫 Rabbit · Bunny · Bear · Teddy: no nose in the middle of the face (bear / teddy keep the light muzzle)
        if (race.id === "bear") face.push(`<ellipse cx="0" cy="13" rx="14" ry="10" fill="${rainbow ? "#fff" : shade(skin, 0.45)}"/>`);
        if (race.id === "rabbit" || race.id === "bunny") face.push(`<path d="M-30 8L-20 10M-30 15L-20 13M30 8L20 10M30 15L20 13" stroke="${ink}" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>`);
        if (human || race.id === "other" || race.id === "jiangshi") face.push(`<path d="M-1 4Q3 9 -1 10" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`);
        if (race.id === "jiangshi") face.push([-1, 1].map(s => `<ellipse cx="${s * 15}" cy="0" rx="10" ry="9" fill="#5a4a6a" opacity=".28"/>`).join(""));
        // 🐜 the shiny ant head · 🐰 dungi 몽이주름 (the folds beside the mouth)
        if (race.id === "ant") face.push(`<ellipse cx="-15" cy="-18" rx="12" ry="5" fill="#ffffff" opacity=".2" transform="rotate(-22 -15 -18)"/>`);
        if (race.id === "dungi") face.push(`<path d="M-12 9Q-18 17 -12 25M12 9Q18 17 12 25" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>`);
    }
    const fo = inv ? ' opacity=".6"' : "";
    const mk = o.makeup >= 0 && MAKEUP_SPECS[o.makeup] ? MAKEUP_SPECS[o.makeup][1] : null;
    const ey = -2;
    let eyeStyle = isHex(o.eyeColor) ? 2 : dark && vary.eye < 2 ? 2 : vary.eye; // a set eye colour always uses the iris eye
    if (race.id === "smile" && eyeStyle === 2 && !isHex(o.eyeColor)) eyeStyle = 1;
    if (babyHF && !isHex(o.eyeColor)) eyeStyle = 1; // 👶 big shiny dot eyes
    const feat = [];
    // makeup under the eyes
    if (mk?.shadow) feat.push([-1, 1].map(s => `<ellipse cx="${s * 15}" cy="${ey - 5}" rx="9.5" ry="6" fill="${mk.shadow[0]}" opacity="${mk.shadow[1]}"/>`).join(""));
    if (mk?.under) feat.push([-1, 1].map(s => `<ellipse cx="${s * 15}" cy="${ey + 6}" rx="8" ry="3.4" fill="${mk.under[0]}" opacity="${mk.under[1]}"/>`).join(""));
    const blushSpec = mk?.blush || (vary.blush || babyHF ? ["#ff9aa0", 0.45, 0] : null);
    if (blushSpec) feat.push([-1, 1].map(s => `<ellipse cx="${s * 23}" cy="${11 + blushSpec[2]}" rx="${mk?.big ? 9.5 : 7}" ry="${mk?.big ? 6 : 4.2}" fill="${blushSpec[0]}" opacity="${blushSpec[1]}"/>`).join(""));
    if (mk?.glow) feat.push(`<ellipse cx="0" cy="-20" rx="12" ry="4" fill="#fff" opacity=".4"/><ellipse cx="-22" cy="4" rx="5" ry="2.4" fill="#fff" opacity=".45"/><ellipse cx="22" cy="4" rx="5" ry="2.4" fill="#fff" opacity=".45"/>`);
    if (mk?.freckles) feat.push([[-24, 8], [-19, 11], [-15, 7], [-21, 5], [24, 8], [19, 11], [15, 7], [21, 5], [-3, 9], [3, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#a86b3c" opacity=".8"/>`).join(""));
    // 🧔 beard / mustache: every race, any gender — the beard sits under the mouth (the mouth is drawn on top of it)
    const hairBase = human ? o.hair : o.wig >= 0 ? o.wigColor : "";
    const beardCol = isHex(o.beardColor) ? o.beardColor : isHex(hairBase) ? hairBase : "#1c1a1e";
    if (o.beard >= 0) feat.push(beardSvg(o.beard | 0, beardCol));
    // eyes (🪰 compound eyes replace them · 🟡 Pacman has one · 🐼 panda / 🕷️ spider eyes stay readable)
    const compound = bugP?.eyes === "compound";
    if (race.id === "panda") eyeStyle = 2;
    if (compound) feat.push([-1, 1].map(s => `<ellipse cx="${s * 19}" cy="-6" rx="14" ry="15" fill="${bugP.eyeCol}" stroke="${OUT}" stroke-width="2"/>` + [-6, 0, 6].map(dy => `<path d="M${s * 19 - 12} ${-6 + dy}H${s * 19 + 12}" stroke="#ffffff" stroke-width=".8" opacity=".35"/>`).join("") + `<ellipse cx="${s * 19 + 4}" cy="-12" rx="4" ry="3" fill="#fff" opacity=".7"/>`).join(""));
    if (bugP?.eyes === "multi") feat.push([[-20, -14], [-8, -17], [8, -17], [20, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#c1121f" stroke="${ink}" stroke-width=".8"/>`).join(""));
    // 😀 a chosen expression (20) replaces the eyes / brows / mouth it changes
    const XP = o.expr >= 0 ? exprParts(o.expr | 0, { ink, dark, skin: skinL, my: race.id === "bear" ? 15 : 17, female, eyeXs: body?.pac ? [4] : [-15, 15] }) : null;
    for (const s of compound ? [] : body?.pac ? [1] : [-1, 1]) {
        const x = body?.pac ? 4 : s * 15;
        const xEye = XP?.eyes ? XP.eyes(x, s) : null;
        if (xEye) { feat.push(xEye, XP.brows(x, s)); continue; }
        if (eyeStyle === 0) feat.push(`<circle cx="${x}" cy="${ey}" r="4.8" fill="${ink}"/><circle cx="${x + 1.6}" cy="${ey - 1.8}" r="1.5" fill="${dark ? "#2a1a1e" : "#fff"}"/>`);
        if (eyeStyle === 1) feat.push(`<ellipse cx="${x}" cy="${ey}" rx="6" ry="7.6" fill="${dark ? "#fff" : "#1a1a22"}" stroke="${ink}" stroke-width="1"/>` + (dark ? `<circle cx="${x}" cy="${ey + 1}" r="4" fill="#1a1a22"/>` : "") + `<circle cx="${x + 2}" cy="${ey - 2.6}" r="2.2" fill="#fff"/><circle cx="${x - 2}" cy="${ey + 2.6}" r="1.2" fill="#fff"/>`);
        if (eyeStyle === 2) feat.push(`<ellipse cx="${x}" cy="${ey}" rx="7" ry="5.6" fill="#fff" stroke="#2a1a1e" stroke-width="1.6"/><circle cx="${x}" cy="${ey}" r="3.9" fill="${isHex(o.eyeColor) ? o.eyeColor : human && o.human === "western" ? "#3f7df0" : vary.eyeCol}"/><circle cx="${x}" cy="${ey}" r="1.9" fill="#1a1a22"/><circle cx="${x + 1.5}" cy="${ey - 1.5}" r="1.1" fill="#fff"/>`);
        if (eyeStyle === 3) feat.push(`<path d="M${x - 6} ${ey + 1}Q${x} ${ey - 7} ${x + 6} ${ey + 1}" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`);
        if (XP?.lid) feat.push(XP.lid(x, s)); // 😏 half-closed lids
        const top = eyeStyle === 1 ? ey - 7 : eyeStyle === 3 ? ey - 3 : ey - 5;
        if (mk?.liner) feat.push(`<path d="M${x - 7} ${top + 2}Q${x} ${top - 2.5} ${x + 7} ${top + 2}${mk.liner === 2 ? `L${x + s * 12} ${top - 3}` : ""}" fill="none" stroke="#1a1a22" stroke-width="${mk.liner === 3 ? 3 : 1.8}" stroke-linecap="round"/>`);
        if (female || mk?.lash) feat.push(`<path d="M${x + s * 6} ${top + 2}l${s * 4} -3M${x + s * 4} ${top}l${s * 2.6} -3.4" stroke="${dark ? ink : "#1a1a22"}" stroke-width="1.5" stroke-linecap="round"/>`);
        if (mk?.glitter) feat.push([[s * 10, -8], [s * 3, -10], [s * 7, 6]].map(([dx, dy]) => `<path d="M${x + dx} ${ey + dy - 2}l.9 1.6 1.6 .9-1.600 .9-.9 1.6-.9-1.600-1.600-.9 1.600-.9Z" fill="#fff"/>`).join(""));
        if (XP) feat.push(XP.brows(x, s));
        else feat.push(`<path d="M${x - 6} ${-14 - (s < 0 ? vary.tilt : 1 - vary.tilt) * 1.5}Q${x} ${-17.5} ${x + 6} ${-14 - (s > 0 ? vary.tilt : 1 - vary.tilt) * 1.5}" fill="none" stroke="${ink}" stroke-width="${female ? 1.7 : 2.8}" stroke-linecap="round" opacity=".85"/>`);
        if (o.eyeWrinkle) feat.push(`<path d="M${x - 7} ${ey + 8}Q${x} ${ey + 11.5} ${x + 7} ${ey + 8}M${x - 5} ${ey + 11.5}Q${x} ${ey + 14} ${x + 5} ${ey + 11.5}M${x + s * 9} ${ey - 3}l${s * 4.5} -2M${x + s * 9.5} ${ey}l${s * 5} 0M${x + s * 9} ${ey + 3}l${s * 4.5} 2" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>`);
    }
    // mouth
    const my = race.id === "bear" ? 15 : 17;
    const big = race.id === "smile" ? 1.5 : 1;
    const noMouth = race.id === "bird" || !!body?.pac || bugP?.marks === "proboscis"; // beak · pacman mouth · mosquito proboscis
    if (noMouth) { /* no drawn mouth */ } else if (XP) {
        feat.push(XP.mouth + (o.mouthLines ? `<path d="M-11 ${my - 9}Q-17.5 ${my} -11 ${my + 9}M11 ${my - 9}Q17.5 ${my} 11 ${my + 9}" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>` : ""));
    } else if (o.mouthLines) {
        const m = vary.mood < 2 ? `M-5 ${my}Q0 ${my + 2.5} 5 ${my}` : vary.mood === 2 ? `M-5 ${my}H5` : `M-5 ${my + 1.5}Q0 ${my - 1.5} 5 ${my + 1.5}`;
        feat.push(`<path d="${m}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/><path d="M-11 ${my - 9}Q-17.500 ${my} -11 ${my + 9}M11 ${my - 9}Q17.5 ${my} 11 ${my + 9}" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`);
    } else if (vary.mood === 1) feat.push(`<path d="M${-10 * big} ${my - 4}Q0 ${my + 12 * big} ${10 * big} ${my - 4}Z" fill="#a8323a" stroke="${dark ? "#fbefe6" : "#2a1a1e"}" stroke-width="2" stroke-linejoin="round"/><path d="M-5 ${my + 2.5 * big}Q0 ${my + 6 * big} 5 ${my + 2.5 * big}" fill="#ff8a9a"/>`);
    else feat.push(`<path d="${vary.mood === 0 ? `M${-9 * big} ${my - 3}Q0 ${my + 6 * big} ${9 * big} ${my - 3}` : vary.mood === 2 ? `M-6 ${my}Q0 ${my + 2} 6 ${my}` : `M-7 ${my}Q2 ${my + 4} 9 ${my - 4}`}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`);
    if (noMouth || XP) { /* no lips (an expression keeps its own mouth) */ } else if (mk?.lip && !o.mouthLines) {
        const ly = vary.mood === 1 ? my - 4 : my - 1;
        feat.push(`<path d="M-8 ${ly}Q-4 ${ly - 4} 0 ${ly - 2}Q4 ${ly - 4} 8 ${ly}Q0 ${ly + (vary.mood === 1 ? 2 : 7)} -8 ${ly}Z" fill="${mk.lip}" stroke="${shade(mk.lip, -0.3)}" stroke-width=".8"/>` +
            (mk.lipIn ? `<ellipse cx="0" cy="${ly + 1}" rx="4" ry="2" fill="${mk.lipIn}"/>` : "") + (mk.gloss ? `<path d="M-3 ${ly + 1.5}h4" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>` : ""));
    } else if (mk?.lip) feat.push(`<path d="M-5 ${my}Q0 ${my + 3} 5 ${my}" fill="none" stroke="${mk.lip}" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`);
    if (race.id === "jiangshi") feat.push(AR.fangs(o.jsFang | 0, my));
    if (race.id === "goblin") feat.push(AR.gobTeeth(o.gobTeeth | 0, my));
    if (o.mustache >= 0) feat.push(mustacheSvg(o.mustache | 0, beardCol));
    if (XP?.extra) feat.push(XP.extra); // 💧 tears · sweat · 💢 · zz · ✨ …
    // 🖋️ face tattoos: beside the left eye on the temple / cheek · a small one under the right eye
    if (tatOn("face")) feat.push(tatAt(tatI, tatInk, -27, 9, 0.5, -10));
    if (tatOn("eye")) feat.push(tatAt(tatI, tatInk, 17, 11, 0.34));
    if (o.leprosy) feat.push(spots(R, [[-20, -18, 8], [14, -24, 7], [24, 2, 7], [-26, 6, 6], [-8, 24, 6], [12, 22, 7], [2, -6, 5], [-30, -6, 4], [30, -14, 4]], K));
    // 🔵 점: 일반점 · 왕점 (bigger) · 미운점 (one wiry hair poking out of it)
    if (["normal", "big", "ugly"].includes(o.mole)) {
        const [mx, mY] = { eyeL: [-16, 9], eyeR: [16, 9], lipTopL: [-12, my - 9], lipTopR: [12, my - 9], lipBotL: [-10, my + 8], lipBotR: [10, my + 8] }[o.molePos] || [-16, 9];
        const mc = dark ? "#140a06" : "#3b2216", r = o.mole === "big" ? 3.3 : o.mole === "ugly" ? 2.4 : 1.6, s = mx < 0 ? -1 : 1;
        feat.push(`<circle cx="${mx}" cy="${mY}" r="${r}" fill="${mc}"/>` + (o.mole === "big" ? `<circle cx="${mx - 1}" cy="${mY - 1.1}" r=".8" fill="#fff" opacity=".25"/>` : "") +
            (o.mole === "ugly" ? `<path d="M${mx} ${mY - 1}C${mx + s * 2} ${mY - 5} ${mx - s * 1.5} ${mY - 7} ${mx + s * 1.5} ${mY - 10.5}C${mx + s * 3.5} ${mY - 13} ${mx + s * 1} ${mY - 15} ${mx + s * 4.5} ${mY - 17}" fill="none" stroke="#1a1010" stroke-width="1.05" stroke-linecap="round"/>` : ""));
    }
    face.push(`<g${fo}>${feat.join("")}</g>`);
    // 🏋️ body type on the face: puffy cheeks + double chin (chubby / fat) · hollow cheeks (skinny) · square jaw (muscle)
    if (humanoid && BT && !inv && race.id !== "cloud") {
        const fs = rainbow ? OUT : shade(skin, -0.22);
        if (o.bt === "chubby" || o.bt === "fat") face.push(`<ellipse cx="-25" cy="15" rx="9" ry="6" fill="#ff8a8a" opacity=".22"/><ellipse cx="25" cy="15" rx="9" ry="6" fill="#ff8a8a" opacity=".22"/>` +
            `<path d="M-15 ${o.bt === "fat" ? 37 : 36}Q0 ${o.bt === "fat" ? 47 : 42} 15 ${o.bt === "fat" ? 37 : 36}" fill="none" stroke="${fs}" stroke-width="2.4" stroke-linecap="round"/>` +
            (o.bt === "fat" ? `<path d="M-33 20q4 10 12 14M33 20q-4 10 -12 14" fill="none" stroke="${fs}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>` : ""));
        if (o.bt === "skinny") face.push(`<path d="M-27 4Q-23 16 -17 22M27 4Q23 16 17 22" fill="none" stroke="${fs}" stroke-width="2" stroke-linecap="round" opacity=".75"/><path d="M-22 -2q6 3 11 0M11 -2q6 3 11 0" fill="none" stroke="${fs}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`);
        if (o.bt === "muscle") face.push(`<path d="M-30 18L-20 32M30 18L20 32" fill="none" stroke="${fs}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`);
    }
    out.push(grp(ff, face.join("")));
    K = 1 / hf[2];
    out.push(grp(hf, (hatSpec ? `<clipPath id="hc"><path d="M-80 -19H80V80H-80Z"/></clipPath>` : "") + hp.front));
    K = 1 / ff[2];
    // earrings + eyewear in the face frame
    const gear = [];
    if (acc && female) {
        const m = acc[4], t = acc[1];
        for (const s of [-1, 1]) {
            const x = s * (humanoid ? 39 : 36), y = humanoid ? 9 : 8;
            const st = `stroke="${OUT}" stroke-width="${sw(1.1)}"`;
            if (t === "stud") gear.push(`<circle cx="${x}" cy="${y}" r="${sw(3)}" fill="${m}" ${st}/>`);
            if (t === "pearl") gear.push(`<circle cx="${x}" cy="${y + sw(2)}" r="${sw(3.8)}" fill="${m === PEARL ? PEARL : m}" ${st}/>`);
            if (t === "hoop" || t === "bighoop") gear.push(`<circle cx="${x}" cy="${y + sw(t === "hoop" ? 5 : 8)}" r="${sw(t === "hoop" ? 5 : 8)}" fill="none" stroke="${OUT}" stroke-width="${sw(3.2)}"/><circle cx="${x}" cy="${y + sw(t === "hoop" ? 5 : 8)}" r="${sw(t === "hoop" ? 5 : 8)}" fill="none" stroke="${m}" stroke-width="${sw(1.8)}"/>`);
            if (t === "drop") gear.push(`<path d="M${x} ${y}v${sw(4)}" stroke="${m}" stroke-width="${sw(1.4)}"/><path d="M${x} ${y + sw(4)}q${sw(-4.5)} ${sw(7)} 0 ${sw(9)}q${sw(4.5)} ${sw(-2)} 0 ${sw(-9)}Z" fill="${m}" ${st}/>`);
            if (t === "long") gear.push(`<path d="M${x} ${y}v${sw(16)}" stroke="${m}" stroke-width="${sw(1.8)}" stroke-dasharray="${sw(2.4)} ${sw(1.4)}"/><circle cx="${x}" cy="${y + sw(17)}" r="${sw(2.6)}" fill="${m}" ${st}/>`);
            if (t === "heart") gear.push(`<path d="M${x} ${y + sw(8)}c${sw(-8)} ${sw(-5)} ${sw(-3.5)} ${sw(-10)} 0 ${sw(-6)}c${sw(3.5)} ${sw(-4)} ${sw(8)} ${sw(1)} 0 ${sw(6)}Z" fill="${m}" ${st}/>`);
            if (t === "star") gear.push(`<g transform="translate(${x} ${y + sw(4)}) scale(${sw(0.55)})">` + `<path d="${lensPath("star", 9, 9)}" fill="${m}" stroke="${OUT}" stroke-width="2"/></g>`);
        }
    }
    const both = o.glasses >= 0 && o.sun >= 0; // both chosen: the sunglasses sit pushed up on the head
    if (o.glasses >= 0 && GLASS_SPECS[o.glasses]) gear.push(eyewear(GLASS_SPECS[o.glasses], false));
    if (o.sun >= 0 && SUN_SPECS[o.sun]) gear.push(both ? `<g transform="translate(0 -24)">${eyewear(SUN_SPECS[o.sun], true)}</g>` : eyewear(SUN_SPECS[o.sun], true));
    out.push(grp(ff, gear.join("")));
    K = 1 / hf[2];
    out.push(grp(hf, ht.front + headExtraFront + (o.pin >= 0 ? pinSvg(o.pin | 0, o.pinPos) : ""))); // 📌 hair pin on top of the hair / hat
    // 🎀 Ms. Pacman: a big bow on the head and a beauty mark
    if (body?.pac && female) out.push(`<g transform="translate(118 50) scale(1.3)"><path d="M0 0L-24 -14L-24 14Z M0 0L24 -14L24 14Z" fill="#ff4f7a" ${S(3)}/><circle r="6" fill="#cc3f61" ${S(3)}/></g><circle cx="148" cy="138" r="3" fill="#2a1a1e"/>`);
    K = 1;
    if (humanoid || BT) out.push("</g>");
    out.push(extrasFront(o)); // LUX logo on the clothes · cheek fluff
    if (o.baby && !babyHF) out.push("</g>");
    if (typedLabel && !o.full) out.push(`<text x="128" y="250" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="9" fill="#00000055">${esc(String(typedLabel).slice(0, 20))}</text>`);
    out.push("</g>");
    const meta = `<desc>gen:${esc(JSON.stringify(o))}</desc>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">${meta}${out.join("")}</svg>`;
}
function rbStops() { return ["#ff7b7b", "#ffc56b", "#fff07a", "#8ef08e", "#7ac8ff", "#c49bff"].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join(""); }
// ---- extras drawn in picture space (256×256), around a humanoid picture
// 🦋 big butterfly wings behind the body · 🐿️ a big bushy squirrel tail behind the right shoulder
function extrasBack(o) {
    let s = "";
    if (isHex(o.wings)) {
        const c = o.wings, l = shade(c, 0.3), d = shade(c, -0.75), v = shade(c, -0.45);
        // 🦋 wing pattern (14 · ui/avatarRaces.js WING_PATS) · moth wings are rounder
        s += [-1, 1].map(k => `<g transform="translate(128 150) scale(${k} 1)">` + AR.mothWrap(`<path d="M6 -8C30 -84 104 -110 120 -62C132 -26 92 4 40 8Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><path d="M8 6C52 8 98 26 92 66C86 100 40 96 14 40Z" fill="${shade(c, 0.12)}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>` + AR.wingDeco(o.wingPat | 0, c, o.moth), o.moth) + `</g>`).join("");
    }
    if (isHex(o.antennae)) { // 🦋 long antennae with a soft curl at the tip
        const c = o.antennae;
        s += [-1, 1].map(k => `<g transform="translate(128 0) scale(${k} 1)"><path d="M12 66C14 48 24 32 40 24C52 18 64 22 64 31C64 40 53 42 49 36C46 31 50 27 55 29" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join("");
    }
    if (isHex(o.tail)) {
        const c = o.tail, T = "M158 236C196 238 226 214 228 176C230 146 214 130 220 104C226 78 246 66 238 42C230 20 196 16 180 34C168 48 174 70 190 72C182 92 168 118 172 150C175 176 168 206 158 236Z";
        s += `<g transform="translate(-16 14)"><path d="${T}" fill="none" stroke="${OUT}" stroke-width="20" stroke-dasharray="1 9" stroke-linecap="round"/><path d="${T}" fill="${c}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="${T}" fill="none" stroke="${c}" stroke-width="13" stroke-dasharray="1 9" stroke-linecap="round"/>` +
            `<path d="M186 214C206 196 212 172 206 150C200 128 200 108 214 88C222 74 226 58 216 44" fill="none" stroke="${shade(c, 0.45)}" stroke-width="12" stroke-linecap="round"/><path d="M180 228l10 -6M206 190l12 -4M200 140l12 2M212 100l12 -2M224 60l10 4" stroke="${shade(c, -0.25)}" stroke-width="3" stroke-linecap="round"/></g>`;
    }
    return s;
}
// LUX-style logo patch on the clothes · 🤍 white fluff on both cheeks
function extrasFront(o) {
    let s = "";
    if (o.logo) s += `<g transform="translate(128 206) scale(1.05)"><rect x="-23" y="-13" width="46" height="24" rx="5" fill="#111" stroke="#d4af37" stroke-width="2"/><text x="0" y="6" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="17" letter-spacing="2" fill="#d4af37">${esc(String(o.logo).slice(0, 5))}</text></g>`;
    if (isHex(o.ribbon)) { // 🎀 a ribbon tied on the right antenna
        const c = o.ribbon, d = shade(c, -0.45);
        s += `<g transform="translate(149 42) rotate(-28)"><path d="M0 0L-6 16L-1 13L1 18Z M0 0L7 15L2 13L1 18Z" fill="${shade(c, -0.15)}" stroke="${d}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 0C-16 -14 -22 4 -4 4Z M0 0C16 -14 22 4 4 4Z" fill="${c}" stroke="${d}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="1.5" r="3.6" fill="${shade(c, 0.25)}" stroke="${d}" stroke-width="1.5"/></g>`;
    }
    if (o.cheekFluff) s += [-1, 1].map(k => { const x = 128 + k * 47, y = 112; return `<g fill="#ffffff" stroke="#d9d4cf" stroke-width="1.2">${[[0, 0, 7], [k * 6, -6, 5.5], [k * 7, 6, 6], [k * 12, 0, 5], [k * 2, 9, 5]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}"/>`).join("")}<path d="M${x + k * 13} ${y - 3}l${k * 6} -2M${x + k * 14} ${y + 3}l${k * 6} 2" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></g>`; }).join("");
    return s;
}

// leprosy: sores and pale numb patches on the skin
function spots(R, list, k) {
    return list.map(([x, y, r], i) => {
        const rx = f1(r * (0.7 + R() * 0.6)), ry = f1(r * (0.55 + R() * 0.5)), a = Math.round(R() * 180);
        const dx = f1(x + (R() - 0.5) * 4), dy = f1(y + (R() - 0.5) * 4);
        return i % 3 === 2
            ? `<ellipse cx="${dx}" cy="${dy}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${dx} ${dy})" fill="#f6e9df" opacity=".8" stroke="#c9a898" stroke-width="${f1(0.8 * k)}"/>`
            : `<ellipse cx="${dx}" cy="${dy}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${dx} ${dy})" fill="#b9756a" opacity=".8" stroke="#7a3a34" stroke-width="${f1(1 * k)}"/><ellipse cx="${dx}" cy="${dy}" rx="${f1(rx * 0.45)}" ry="${f1(ry * 0.45)}" fill="#8a3f3a" opacity=".7"/>`;
    }).join("");
}

export const toDataUri = svg => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
// options stored inside a generated image (so it can be edited again)
export function parseGen(src) {
    try {
        if (!String(src || "").startsWith("data:image/svg+xml")) return null;
        const svg = decodeURIComponent(src.slice(src.indexOf(",") + 1));
        const m = svg.match(/<desc>gen:([\s\S]*?)<\/desc>/);
        if (!m) return null;
        const json = m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
        return { ...DEFAULTS, ...JSON.parse(json) };
    } catch { return null; }
}
