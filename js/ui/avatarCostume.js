// =====================================================================
// 🎭 특수 복장 (special costumes: the top + bottom in one, 27 per gender) and
// 👕 옷 로고 (20 clothing logos printed on the top) for the player image generator (ui/avatarGen.js).
// Body coordinates = the humanoid figure in avatarGen: neck at (128,117), shoulders 99~157 at y 120,
// the top ends at yb (174 · coat 204 · dress 208 · crop 152). Head-local = the head frame (head ≈ ellipse rx 38 ry 36,
// eyes y −2, nose y 8, mouth y 17, a hat's brim line y −22).
// =====================================================================
const O = "#3a2a24";
const st = (w = 2.4, c = O) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function shade(hex, k) {
    const n = parseInt(String(hex).slice(1), 16); if (Number.isNaN(n)) return hex;
    const t = k < 0 ? 0 : 255, p = Math.abs(k), m = v => Math.round((t - v) * p + v);
    return "#" + ((1 << 24) | (m(n >> 16) << 16) | (m((n >> 8) & 255) << 8) | m(n & 255)).toString(16).slice(1);
}
const GOLD = "#e8c34a", SILVER = "#c8ced6";

// ---------------------------------------------------------------- torso pieces (drawn clipped to the top)
const camo = cols => [[100, 128, 10, 6, 20], [124, 124, 9, 5, -10], [150, 132, 11, 6, 30], [108, 150, 12, 6, -20], [138, 148, 10, 7, 10], [158, 160, 8, 6, -30], [96, 168, 10, 5, 15], [122, 170, 11, 6, -15], [148, 182, 10, 6, 20], [104, 190, 9, 5, 0], [132, 198, 10, 5, 30]]
    .map(([x, y, rx, ry, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="${cols[i % cols.length]}"/>`).join("");
const belt = (y, col = "#1c1a1e", bk = GOLD) => `<path d="M80 ${y}H176" stroke="${col}" stroke-width="8"/><rect x="122" y="${y - 6}" width="12" height="12" rx="2" fill="none" stroke="${bk}" stroke-width="2.6"/>`;
const band = (y, col, h = 7) => `<rect x="80" y="${y}" width="96" height="${h}" fill="${col}"/>`;
const reflect = y => band(y, "#e8f040", 7) + band(y + 2.6, "#d6dce2", 1.8);
const vest = (col, inner = 0) => `<path d="M80 110L${117 - inner} 116L${120 - inner} 214H80Z" fill="${col}" ${st(2)}/><path d="M176 110L${139 + inner} 116L${136 + inner} 214H176Z" fill="${col}" ${st(2)}/>`;
const shield = (x, y, c = GOLD) => `<path d="M${x} ${y - 8}l7 2v7q0 6 -7 9q-7 -3 -7 -9v-7Z" fill="${c}" ${st(1.4)}/><circle cx="${x}" cy="${y + 1}" r="2.2" fill="${shade(c, -0.45)}"/>`;
const wings = (x, y, c = GOLD) => `<path d="M${x} ${y}q-9 -6 -17 -2q8 1 12 5ZM${x} ${y}q9 -6 17 -2q-8 1 -12 5Z" fill="${c}" ${st(0.8)}/><circle cx="${x}" cy="${y + 1}" r="2.4" fill="${c}" ${st(0.8)}/>`;
const pocket = (x, y, c) => `<path d="M${x - 8} ${y}h16v12h-16Z" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M${x - 8} ${y}h16l-2 4h-12Z" fill="${c}" opacity=".5"/>`;
const btnCol = (x, ys, c) => ys.map(y => `<circle cx="${x}" cy="${y}" r="2.4" fill="${c}" ${st(0.8)}/>`).join("");
const dots = (pts, cols, r = 3.6) => pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cols[i % cols.length]}"/>`).join("");
const DOTS = [[102, 128], [120, 132], [140, 126], [156, 134], [110, 146], [132, 148], [150, 152], [98, 162], [120, 164], [142, 168], [160, 172], [108, 182], [130, 186], [152, 192], [116, 200], [140, 204]];
const plaid = (c1, c2) => [96, 108, 120, 136, 148, 160].map(x => `<path d="M${x} 110V214" stroke="${c1}" stroke-width="3" opacity=".55"/>`).join("") +
    [126, 140, 154, 168, 182, 196].map(y => `<path d="M80 ${y}H176" stroke="${c1}" stroke-width="3" opacity=".55"/>`).join("") +
    [102, 128, 154].map(x => `<path d="M${x} 110V214" stroke="${c2}" stroke-width="1" opacity=".7"/>`).join("");
const stars = (pts, c = GOLD) => pts.map(([x, y, r = 4]) => `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} .1 -${r * 0.55} ${r * 0.45} .2 ${r * 0.75} -${r * 0.65} -${r * 0.4} -${r * 0.65} ${r * 0.4} .2 -${r * 0.75} -${r * 0.55} -${r * 0.45} ${r * 0.7} -.1Z" fill="${c}"/>`).join("");
const patch = (x, y, w, h, bg, fg, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${bg}" ${st(0.8)}/><text x="${x + w / 2}" y="${y + h - 2}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${h - 3}" fill="${fg}">${t}</text>`;
const fur = (y, h = 10) => `<rect x="80" y="${y}" width="96" height="${h}" fill="#fbfbf8"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${86 + i * 11}" cy="${y + h / 2}" r="${h / 2 + 0.6}" fill="#fbfbf8"/>`).join("");
const rags = `<rect x="104" y="134" width="14" height="12" fill="#6b7a8a" ${st(1.2)} transform="rotate(-8 111 140)"/><path d="M105 136h12M105 144h12" stroke="${O}" stroke-width=".8" stroke-dasharray="1.6 1.6" transform="rotate(-8 111 140)"/>` +
    `<rect x="140" y="156" width="13" height="11" fill="#a0603a" ${st(1.2)} transform="rotate(10 146 161)"/><path d="M140 158l13 7M140 166l13 -7" stroke="${O}" stroke-width=".8" transform="rotate(10 146 161)"/>` +
    `<path d="M146 128l4 3 -2 4 5 2 -4 4 -5 -3 -2 -5Z" fill="#2a1e16"/><path d="M114 164l3 2 -1 4 4 1 -3 4 -5 -2Z" fill="#2a1e16"/>` +
    `<ellipse cx="126" cy="150" rx="7" ry="4.5" fill="#5a4026" opacity=".45"/><ellipse cx="100" cy="166" rx="5" ry="3.5" fill="#4a5a26" opacity=".4"/><ellipse cx="150" cy="140" rx="4" ry="3" fill="#5a4026" opacity=".4"/>` +
    `<path d="M80 170l8 6 6 -6 8 7 7 -6 8 6 8 -7 7 6 8 -6 8 7 7 -6 8 6 9 -5V214H80Z" fill="#00000030"/>`;
// 🪰 stink lines + flies around a dirty outfit
const stink = [[86, 112], [170, 112], [74, 136], [182, 136]].map(([x, y]) => `<path d="M${x} ${y}q-5 -5 0 -10q5 -5 0 -10" fill="none" stroke="#6f9a2a" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`).join("") +
    [[92, 98], [166, 150], [176, 100]].map(([x, y]) => `<ellipse cx="${x - 2}" cy="${y - 3}" rx="2.6" ry="1.6" fill="#e6f2ff" stroke="#556" stroke-width=".6"/><ellipse cx="${x + 2}" cy="${y - 3}" rx="2.6" ry="1.6" fill="#e6f2ff" stroke="#556" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="2.2" fill="#1c1a1e"/>`).join("");
const ruff = cols => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.05 + i * 0.1125), x = 128 + Math.cos(a) * 30, y = 118 + Math.sin(a) * 10; return `<ellipse cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" rx="9" ry="6.5" fill="#ffffff" stroke="${cols[i % cols.length]}" stroke-width="2.4"/>`; }).join("");
const tie = (c, y = 119) => `<path d="M125 ${y}h6l-1 5h-4Z" fill="${c}" ${st(1)}/><path d="M126 ${y + 5}h4l3 24l-5 6l-5 -6Z" fill="${c}" ${st(1.2)}/>`;
const sash = c => `<path d="M100 118L108 116L162 168L152 174Z" fill="${c}" ${st(1.4)}/>`;
const steth = `<path d="M114 118Q100 142 116 156M142 118Q156 142 140 156" fill="none" stroke="#3a3f4a" stroke-width="2.6" stroke-linecap="round"/><path d="M116 156Q128 164 140 156" fill="none" stroke="#3a3f4a" stroke-width="2.6"/><path d="M128 161V170" stroke="#3a3f4a" stroke-width="2.6"/><circle cx="128" cy="173" r="5" fill="${SILVER}" ${st(1.6)}/>`;
const ninjaWrap = (c, b) => `<path d="M112 116L142 168M144 116L128 140" stroke="${shade(c, 0.25)}" stroke-width="2.4"/>` + belt(163, b, b);
const armorPlates = (c) => `<path d="M128 118V176" stroke="${shade(c, -0.3)}" stroke-width="2.4"/>` + [134, 148, 162].map(y => `<path d="M80 ${y}Q128 ${y + 6} 176 ${y}" fill="none" stroke="${shade(c, -0.35)}" stroke-width="2"/>`).join("") +
    [[104, 128], [152, 128], [100, 156], [156, 156]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${shade(c, -0.45)}"/>`).join("") + `<path d="M110 124Q128 120 146 124" fill="none" stroke="#ffffff" stroke-width="3" opacity=".5"/>`;
const pauldrons = c => [100, 156].map(x => `<ellipse cx="${x}" cy="123" rx="13" ry="8.5" fill="${c}" ${st(2.4)}/><path d="M${x - 9} 125q9 5 18 0" fill="none" stroke="${shade(c, -0.35)}" stroke-width="1.6"/>`).join("");
const tutu = c => `<path d="M80 166Q128 154 176 166L190 180Q128 194 66 180Z" fill="${c}" ${st(2.4)}/><path d="M76 174Q128 186 180 174M84 168Q128 178 172 168" fill="none" stroke="${shade(c, 0.4)}" stroke-width="2"/>`;
const coins = (y, n = 9) => Array.from({ length: n }, (_, i) => `<circle cx="${96 + i * (64 / (n - 1))}" cy="${y + (i % 2) * 3}" r="2.8" fill="${GOLD}" ${st(0.7)}/>`).join("");
const leaves = (c) => [[104, 132, 20], [150, 140, -30], [118, 160, 40], [144, 176, -20], [104, 188, 10], [130, 196, -40]].map(([x, y, r]) => `<path d="M${x - 7} ${y}Q${x} ${y - 7} ${x + 7} ${y}Q${x} ${y + 7} ${x - 7} ${y}Z" fill="${c}" transform="rotate(${r} ${x} ${y})"/><path d="M${x - 6} ${y}H${x + 6}" stroke="${shade(c, -0.35)}" stroke-width=".8" transform="rotate(${r} ${x} ${y})"/>`).join("");

// ---------------------------------------------------------------- back pieces (behind the body)
const cape = c => `<path d="M100 120Q72 170 66 250H190Q184 170 156 120Z" fill="${c}" ${st(3)}/><path d="M100 120Q84 170 82 248M156 120Q172 170 174 248" fill="none" stroke="${shade(c, -0.3)}" stroke-width="2"/>`;
const quiver = `<g transform="rotate(-24 160 118)"><rect x="152" y="96" width="16" height="44" rx="4" fill="#8a5a34" ${st(2.4)}/>` +
    [154, 160, 166].map(x => `<path d="M${x} 96V78" stroke="#6b4a2f" stroke-width="2"/><path d="M${x - 3} 78L${x} 70L${x + 3} 78Z" fill="#c8ced6" ${st(1)}/><path d="M${x - 3} 92l3 -4 3 4" fill="#e2463f"/>`).join("") + `</g>`;
const fairyWings = [-1, 1].map(s => `<path d="M${128 + s * 18} 132C${128 + s * 70} 80 ${128 + s * 92} 120 ${128 + s * 52} 150C${128 + s * 82} 160 ${128 + s * 70} 200 ${128 + s * 20} 158Z" fill="#cfefff" fill-opacity=".75" stroke="#7ab8e0" stroke-width="2.4" stroke-linejoin="round"/>`).join("");
const jetpack = `<rect x="98" y="118" width="60" height="58" rx="10" fill="#d6dce2" ${st(3)}/>`;

// ---------------------------------------------------------------- the costumes
// t: a TOP key in avatarGen or a top spec · b: a BOT key · shoe colour · boot: boots · hat: [name, type, c1, c2, deco] (only when no hat is chosen)
// d: (ctx) => ({ torso, over, back }) — ctx: { yb, tc, waist }
const POLICE = { t: { sl: 2, neck: "collar", btn: 1 }, tc: "#243a66", shoe: "#1c1a1e", hat: ["", "peaked", "#243a66", "#1c1a1e", "badge"],
    d: c => ({ torso: shield(108, 138) + pocket(146, 132, "#16284a"), over: belt(166, "#1c1a1e", SILVER).replace("M80", "M96").replace("H176", "H160") + `<path d="M100 122l10 -3M156 122l-10 -3" stroke="${GOLD}" stroke-width="3"/>` }) };
const FIRE = { t: { sl: 2, neck: "collar", zip: 1 }, tc: "#c9a24a", shoe: "#1c1a1e", boot: 1, hat: ["", "firehelm", "#d6332c", GOLD],
    d: () => ({ torso: reflect(146) + reflect(164) + `<path d="M80 128H176" stroke="#e8f040" stroke-width="5"/>` }) };
const DOCTOR = { t: { sl: 2, len: "coat", open: 1, lapel: 1, btn: 1, pocket: 1 }, tc: "#fbfbf8", shoe: "#2a2a30",
    d: () => ({ torso: `<path d="M118 114H138L134 210H122Z" fill="#7fb8d8"/><path d="M120 116L128 128L136 116" fill="none" stroke="#5a90b0" stroke-width="2"/>` + `<path d="M150 132v10" stroke="#1f3a6b" stroke-width="2.4"/><rect x="104" y="134" width="12" height="7" rx="1" fill="#ffffff" ${st(0.8)}/>`, over: steth }) };
const PILOT = { t: { sl: 2, open: 1, lapel: 1, btn: 1 }, tc: "#1f2c4f", shoe: "#1c1a1e", hat: ["", "peaked", "#1f2c4f", GOLD, "wings"],
    d: () => ({ torso: wings(108, 136), over: tie("#1c1a1e") + `<path d="M100 122l11 -3M156 122l-11 -3" stroke="${GOLD}" stroke-width="3"/>` }) };
const ASTRO = { t: { sl: 2, neck: "turtle", puff: 1 }, tc: "#eef0f2", b: "wide", bc: "#e2e6ea", shoe: "#9aa3ad", boot: 1, hat: ["", "astro", "#cfe8ff", "#e9eef2"],
    d: () => ({ torso: `<rect x="114" y="132" width="28" height="18" rx="3" fill="#8b929c" ${st(1.6)}/>` + dots([[120, 138], [128, 138], [136, 138]], ["#e2463f", "#ffd83b", "#3fae5a"], 2.4) + `<rect x="119" y="143" width="18" height="3" fill="#3f7df0"/>` +
        `<rect x="100" y="126" width="11" height="7" fill="#ffffff" ${st(0.8)}/><rect x="100" y="126" width="4.5" height="3.5" fill="#3f4df0"/><path d="M104.5 128h6.5M100 131h11" stroke="#e2463f" stroke-width="1"/><path d="M80 160H176" stroke="#c8ced6" stroke-width="3"/>`, back: jetpack }) };
const TKD = { t: { sl: 2, neck: "v" }, tc: "#fbfbf8", b: "wide", bc: "#fbfbf8", shoe: "", bare: 1,
    d: () => ({ torso: `<path d="M114 116L144 164" stroke="#1c1a1e" stroke-width="5"/><path d="M142 116L130 138" stroke="#1c1a1e" stroke-width="5"/>` + `<path d="M80 165H176" stroke="#1c1a1e" stroke-width="8"/>`,
        over: `<path d="M134 165q-6 4 -4 16M138 165q6 4 6 16" fill="none" stroke="#1c1a1e" stroke-width="5" stroke-linecap="round"/><rect x="130" y="161" width="9" height="8" rx="2" fill="#1c1a1e"/>` }) };
const BEGGAR = { t: { sl: 2, neck: "crew" }, tc: "#8a7350", shoe: "#4a3a2a",
    d: () => ({ torso: rags, over: stink }) };
const NINJA = (accent) => ({ t: { sl: 2, neck: "v" }, tc: "#1c1d26", b: "jogger", bc: "#1c1d26", shoe: "#1c1d26", hat: ["", "ninja", "#1c1d26", accent],
    d: c => ({ torso: ninjaWrap(c.tc, accent) }) });
const CLOWN = { t: { sl: 2, neck: "crew", puff: 1 }, tc: "#ffd84a", b: "wide", bc: "#3f7df0", shoe: "#e2463f", hat: ["", "clown", "#3fae5a", "#e2463f"],
    d: () => ({ torso: dots(DOTS, ["#e2463f", "#3f7df0", "#3fae5a"], 4) + dots([[128, 136], [128, 152], [128, 168]], ["#ffffff"], 4.6), over: ruff(["#e2463f", "#3f7df0", "#3fae5a"]) }) };
const CYBER = { t: { sl: 2, open: 1, lapel: 1, zip: 1 }, tc: "#1a1a22", b: "slacks", bc: "#22222c", shoe: "#1c1a1e", boot: 1, hat: ["", "cyber", "#1a1a22", "#2ef2ff"],
    d: () => ({ torso: `<path d="M118 114H138L136 210H120Z" fill="#2b1d3a"/><path d="M96 128H108V150H100M160 134H150V156H156M122 140H134L130 150" fill="none" stroke="#2ef2ff" stroke-width="2"/><path d="M98 160H112M144 120V128H156" fill="none" stroke="#ff3fd1" stroke-width="2"/>` + dots([[100, 150], [156, 156], [112, 160]], ["#2ef2ff", "#ff3fd1"], 2),
        over: `<path d="M114 117Q128 124 142 117" fill="none" stroke="#2ef2ff" stroke-width="2.4"/>` }) };
const ARMOR = { t: { sl: 2, neck: "crew" }, tc: "#b8c0c8", shoe: "#8b929c", boot: 1, hat: ["", "knight", "#b8c0c8", "#d6332c"],
    d: c => ({ torso: armorPlates(c.tc), over: pauldrons("#c8d0d8") }) };

const COSTUMES = {
    male: [
        { n: "군복", t: { sl: 2, neck: "collar", btn: 1 }, tc: "#6b7a45", b: "pants", bc: "#5c6a3c", shoe: "#2a2622", boot: 1, hat: ["", "patrol", "#5c6a3c", "#3e4426"],
            d: () => ({ torso: camo(["#4a5530", "#8a7a4a", "#2f3a22"]) + pocket(108, 130, "#3e4426") + pocket(148, 130, "#3e4426") }) },
        { n: "요리사", t: { sl: 2, neck: "collar" }, tc: "#fbfbf8", b: "pants", bc: "#3a3a40", shoe: "#1c1a1e", hat: ["", "chef", "#ffffff", "#e6e6e6"],
            d: () => ({ torso: btnCol(118, [134, 148, 162], "#ffffff") + btnCol(138, [134, 148, 162], "#ffffff") + `<path d="M150 122Q140 140 146 172" fill="none" stroke="#d8d8d4" stroke-width="2"/>`, over: `<path d="M118 116L138 116L128 128Z" fill="#d6332c" ${st(1.4)}/>` }) },
        { n: "정장", t: { sl: 2, open: 1, lapel: 1, btn: 1 }, tc: "#25232a", b: "slacks", bc: "#25232a", shoe: "#1c1a1e",
            d: () => ({ torso: `<path d="M148 130l8 -2v5h-8Z" fill="#ffffff"/>`, over: tie("#b02a3a") }) },
        { n: "중세 갑옷", ...ARMOR, b: "pants", bc: "#9aa3ad" },
        { n: "로봇 복장", t: { sl: 2, neck: "crew" }, tc: "#aab4c0", b: "pants", bc: "#8b929c", shoe: "#6d737c", boot: 1, hat: ["", "robot", "#aab4c0", "#e2463f"],
            d: () => ({ torso: `<rect x="112" y="130" width="32" height="24" rx="3" fill="#2a2f3a" ${st(1.6)}/>` + dots([[119, 137], [128, 137], [137, 137]], ["#e2463f", "#ffd83b", "#3fae5a"], 2.6) + `<path d="M117 147h22" stroke="#2ef2ff" stroke-width="2.4" stroke-dasharray="3 2"/>` +
                [[100, 126], [156, 126], [98, 166], [158, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#6d737c" ${st(0.8)}/>`).join("") + `<path d="M80 160H176" stroke="#8b929c" stroke-width="3"/>` }) },
        { n: "하얀 태권도 도복 (검은띠)", ...TKD },
        { n: "산타 복장", t: { sl: 2, neck: "crew", puff: 1 }, tc: "#d6332c", b: "pants", bc: "#d6332c", shoe: "#1c1a1e", boot: 1, hat: ["", "santa", "#d6332c", "#ffffff"],
            d: c => ({ torso: `<rect x="122" y="110" width="12" height="110" fill="#fbfbf8"/>` + fur(c.yb - 9, 9) + belt(160) }) },
        { n: "경찰 제복", ...POLICE, b: "slacks", bc: "#1c2a4a" },
        { n: "소방관 복장", ...FIRE, b: "pants", bc: "#c9a24a" },
        { n: "의사 가운", ...DOCTOR, b: "slacks", bc: "#4a4d55" },
        { n: "파일럿 유니폼", ...PILOT, b: "slacks", bc: "#1f2c4f" },
        { n: "우주복", ...ASTRO },
        { n: "해적 복장", t: { sl: 2, neck: "v" }, tc: "#f6ecd6", b: "pants", bc: "#3a2a24", shoe: "#2a1e16", boot: 1, hat: ["", "pirate", "#1c1a1e", GOLD],
            d: () => ({ torso: vest("#2a1e16", 4) + `<path d="M80 158H176V170H80Z" fill="#c0392b"/><path d="M146 166l6 18M150 166l10 14" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>` }) },
        { n: "닌자 복장", ...NINJA("#8b929c") },
        { n: "카우보이 복장", t: { sl: 2, neck: "collar", btn: 1 }, tc: "#c0392b", b: "jeans", bc: "#5a82b8", shoe: "#6b4a2f", boot: 1, hat: ["", "cowboy", "#b07a3e", "#5a3418"],
            d: () => ({ torso: plaid("#7a1e18", "#f6ecd6") + vest("#8a5a34", 2) + `<path d="M150 140l2.4 5 5.4.5-4 3.6 1.2 5.4-5-3-5 3 1.2-5.4-4-3.6 5.4-.5Z" fill="${GOLD}" ${st(0.8)}/>`, over: `<path d="M116 116L140 116L128 132Z" fill="#d6332c" ${st(1.4)}/>` + dots([[124, 120], [132, 120], [128, 126]], ["#ffffff"], 1.2) }) },
        { n: "마법사 로브", t: { sl: 2, len: "coat", neck: "v" }, tc: "#4b2a8a", b: "pants", bc: "#2e1a55", shoe: "#2e1a55", hat: ["", "wizard", "#4b2a8a", GOLD],
            d: () => ({ torso: stars([[104, 134, 4], [150, 144, 5], [112, 170, 3.4], [146, 186, 4], [100, 196, 3]]) + `<path d="M128 134V210" stroke="${GOLD}" stroke-width="3"/><circle cx="150" cy="166" r="5" fill="${GOLD}"/><circle cx="152" cy="164" r="4.4" fill="#4b2a8a"/>` + `<path d="M84 164Q128 172 172 164" fill="none" stroke="${GOLD}" stroke-width="3"/>` }) },
        { n: "왕자 의상", t: { sl: 2, neck: "collar" }, tc: "#2c4fa0", b: "slacks", bc: "#fbfbf8", shoe: "#1c1a1e", boot: 1, hat: ["", "crown", "#f5c542", "#e2463f"],
            d: () => ({ torso: btnCol(120, [132, 144, 156], GOLD) + btnCol(136, [132, 144, 156], GOLD) + sash("#d6332c") + `<path d="M80 166H176" stroke="${GOLD}" stroke-width="4"/>`, over: [100, 156].map(x => `<ellipse cx="${x}" cy="121" rx="11" ry="5" fill="${GOLD}" ${st(1.6)}/><path d="M${x - 9} 124v6M${x - 4} 125v7M${x + 1} 125v7M${x + 6} 124v6" stroke="${GOLD}" stroke-width="1.6"/>`).join(""), back: cape("#b02a3a") }) },
        { n: "사이버펑크", ...CYBER },
        { n: "야구 선수 유니폼", t: { sl: 1, neck: "v", btn: 1 }, tc: "#fbfbf8", b: "pants", bc: "#fbfbf8", shoe: "#1c1a1e", hat: ["", "cap", "#1f3a6b", "#ffffff"],
            d: () => ({ torso: [100, 110, 120, 136, 146, 156].map(x => `<path d="M${x} 110V214" stroke="#1f3a6b" stroke-width="1.1" opacity=".55"/>`).join("") + `<text x="142" y="148" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#1f3a6b" stroke="#ffffff" stroke-width=".6">23</text>` + `<path d="M80 166H176" stroke="#1c1a1e" stroke-width="6"/>` }) },
        { n: "축구 선수 유니폼", t: { sl: 1, neck: "v" }, tc: "#d6332c", b: "shorts", bc: "#fbfbf8", shoe: "#1c1a1e",
            d: () => ({ torso: `<path d="M92 112V214M164 112V214" stroke="#ffffff" stroke-width="5"/><text x="128" y="160" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="22" fill="#ffffff">10</text>` }) },
        { n: "과학자 복장", t: { sl: 2, len: "coat", open: 1, lapel: 1, btn: 1 }, tc: "#fbfbf8", b: "slacks", bc: "#4a4d55", shoe: "#6b4a2f", hat: ["", "goggles", "#3a3f4a", "#bfe8ff"],
            d: () => ({ torso: `<path d="M118 114H138L134 210H122Z" fill="#3f9a5a"/>` + pocket(148, 138, "#c8c8c4") + `<path d="M144 132v9M148 131v10M152 133v8" stroke-width="2" stroke="#3f7df0"/><path d="M148 131v10" stroke="#e2463f" stroke-width="2"/>` + `<rect x="103" y="134" width="12" height="15" rx="1.5" fill="#ffffff" ${st(0.8)}/><rect x="105" y="136" width="8" height="5" fill="#9ed0f5"/>` }) },
        { n: "바이커 가죽 재킷", t: { sl: 2, open: 1, lapel: 1, zip: 1 }, tc: "#1c1a1e", b: "jeans", bc: "#3a4a6a", shoe: "#1c1a1e", boot: 1,
            d: () => ({ torso: `<path d="M104 140L120 132M136 160L152 152" stroke="#c8ced6" stroke-width="2.4" stroke-dasharray="2 1.4"/>` + dots([[110, 124], [114, 130], [146, 124], [142, 130]], [SILVER], 1.6) + `<path d="M80 166H176" stroke="#2a2a30" stroke-width="7"/><rect x="100" y="162" width="8" height="8" fill="none" stroke="${SILVER}" stroke-width="2"/>` }) },
        { n: "탐험가 복장", t: { sl: 2, neck: "collar", btn: 1 }, tc: "#c8b078", b: "pants", bc: "#8a7350", shoe: "#6b4a2f", boot: 1, hat: ["", "pith", "#d8c48a", "#6b4a2f"],
            d: () => ({ torso: pocket(110, 132, "#8a7350") + pocket(146, 132, "#8a7350") + `<path d="M98 116L162 178" stroke="#6b4a2f" stroke-width="6"/>` + belt(166, "#6b4a2f", "#c8ced6") }) },
        { n: "건설 현장 작업복", t: { sl: 2, neck: "collar" }, tc: "#3b5f9a", b: "jeans", bc: "#5a82b8", shoe: "#8a5a34", boot: 1, hat: ["", "hardhat", "#ffd23b", "#e8b923"],
            d: () => ({ torso: vest("#ff8a1e", 3) + `<path d="M80 146H117M139 146H176M80 162H118M138 162H176" stroke="#e8f0f4" stroke-width="5"/>` }) },
        { n: "레이싱 드라이버 슈트", t: { sl: 2, neck: "turtle", zip: 1 }, tc: "#d6332c", b: "pants", bc: "#d6332c", shoe: "#1c1a1e",
            d: () => ({ torso: `<path d="M92 112V214M164 112V214" stroke="#ffffff" stroke-width="4"/>` + patch(102, 128, 18, 8, "#ffffff", "#1c1a1e", "GP") + patch(136, 130, 20, 8, "#ffd83b", "#d6332c", "V12") + patch(104, 148, 16, 7, "#1c1a1e", "#ffffff", "OIL") + patch(138, 150, 18, 7, "#3f7df0", "#ffffff", "RX") + `<path d="M80 166H176" stroke="#1c1a1e" stroke-width="5"/>` }) },
        { n: "거지 복장 (꾀죄죄하고 냄새나는 더러운 옷)", ...BEGGAR, b: "pants", bc: "#6b5a40" },
        { n: "삐에로 복장", ...CLOWN }
    ],
    female: [
        { n: "한복", t: { sl: 2, len: "dress", neck: "v" }, tc: "#ffd84a", b: "none", bc: "#ffffff", shoe: "#ffffff",
            d: () => ({ torso: `<path d="M70 144Q128 152 186 144V230H70Z" fill="#e8506a"/><path d="M70 144Q128 152 186 144" fill="none" stroke="${O}" stroke-width="2.4"/>` + [154, 164].map(y => `<path d="M90 ${y + 20}L84 222M110 ${y + 6}L108 224M146 ${y + 6}L148 224M166 ${y + 20}L172 222" stroke="#c03a52" stroke-width="1.4"/>`).join(""),
                over: `<path d="M118 116L128 135L138 116" fill="none" stroke="#ffffff" stroke-width="3.4"/><path d="M128 135L112 118" stroke="#8a2a4a" stroke-width="2"/>` +
                    `<path d="M136 138q-10 -6 -10 2q0 6 10 0Z" fill="#c0392b" ${st(1.2)}/><path d="M136 138q10 -6 10 2q0 6 -10 0Z" fill="#c0392b" ${st(1.2)}/><path d="M135 140L130 170M137 140L140 168" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>` }) },
        { n: "웨딩드레스", t: { sl: 0, len: "dress", neck: "v" }, tc: "#fbfbf8", b: "none", bc: "#ffffff", shoe: "#ffffff", hat: ["", "veil", "#ffffff", "#e9eef2"],
            d: () => ({ torso: Array.from({ length: 8 }, (_, i) => `<circle cx="${100 + i * 8}" cy="${136 + (i % 2) * 2}" r="4" fill="none" stroke="#e2dcd4" stroke-width="1.4"/>`).join("") + `<path d="M84 158H172" stroke="#f0e2c8" stroke-width="5"/>` + stars([[110, 176, 3], [146, 188, 3], [122, 198, 2.6], [158, 170, 2.4]], "#e8d8b0") }) },
        { n: "간호사 복장", t: { sl: 1, len: "dress", neck: "collar", btn: 1 }, tc: "#fbfbf8", b: "none", bc: "#ffffff", shoe: "#ffffff", hat: ["", "nurse", "#ffffff", "#e2463f"],
            d: () => ({ torso: `<path d="M106 128h4v4h4v4h-4v4h-4v-4h-4v-4h4Z" fill="#e2463f"/>` + pocket(146, 150, "#d8d8d4") + `<path d="M84 160H172" stroke="#e2463f" stroke-width="2.4"/>` }) },
        { n: "발레리나 의상", t: { sl: 0, neck: "v" }, tc: "#ffb3cf", b: "legging", bc: "#ffd6e4", shoe: "#ffb3cf",
            d: () => ({ torso: `<path d="M98 124Q128 136 158 124" fill="none" stroke="#ffffff" stroke-width="2" opacity=".7"/>` + stars([[128, 142, 3]], "#ffffff"), over: tutu("#ffc6dc") }) },
        { n: "치어리더 복장", t: { sl: 0, neck: "v" }, tc: "#d6332c", b: "pleat", bc: "#ffffff", shoe: "#ffffff", hat: ["", "band", "#ffffff", "#d6332c", "bow"],
            d: () => ({ torso: `<path d="M84 140L128 162L172 140" fill="none" stroke="#ffffff" stroke-width="6"/><path d="M84 150L128 172L172 150" fill="none" stroke="#1f3a6b" stroke-width="3"/><text x="128" y="152" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="13" fill="#ffffff">G</text>` }) },
        { n: "마녀 의상", t: { sl: 2, len: "dress", neck: "v" }, tc: "#1c1a1e", b: "none", bc: "#1c1a1e", shoe: "#1c1a1e", boot: 1, hat: ["", "witch", "#1c1a1e", "#8a4fd0"],
            d: () => ({ torso: `<path d="M110 140H146L142 168H114Z" fill="#6a2fa0"/><path d="M116 144l24 6M116 150l24 -6M116 152l24 6M116 158l24 -6M116 160l24 6M116 166l24 -6" stroke="#e8c34a" stroke-width="1.2"/>` + stars([[100, 186, 3.4], [158, 194, 3]], "#8a4fd0") }) },
        { n: "공주 드레스", t: { sl: 1, len: "dress", neck: "round", puff: 1 }, tc: "#ff9fc0", b: "none", bc: "#ffffff", shoe: "#ffd6e4", hat: ["", "tiara", "#f5c542", "#ff4f9a"],
            d: () => ({ torso: `<path d="M98 124Q128 134 158 124" fill="none" stroke="${GOLD}" stroke-width="3"/><path d="M114 134L128 160L142 134" fill="none" stroke="${GOLD}" stroke-width="2"/>` + dots([[128, 140], [118, 132], [138, 132]], ["#7ad7ff", "#ffffff"], 2.4) +
                Array.from({ length: 6 }, (_, i) => `<path d="M${90 + i * 16} 176Q${98 + i * 16} 186 ${106 + i * 16} 176" fill="none" stroke="#ffffff" stroke-width="2.4"/>`).join("") + `<path d="M84 160H172" stroke="${GOLD}" stroke-width="3"/>` }) },
        { n: "산타걸 복장", t: { sl: 0, len: "dress", neck: "crew" }, tc: "#d6332c", b: "none", bc: "#ffffff", shoe: "#1c1a1e", boot: 1, hat: ["", "santa", "#d6332c", "#ffffff"],
            d: c => ({ torso: fur(114, 10) + fur(c.yb - 10, 10) + belt(156) }) },
        { n: "승무원 유니폼", t: { sl: 2, neck: "collar", btn: 1 }, tc: "#243a66", b: "midi", bc: "#243a66", shoe: "#1c1a1e", hat: ["", "attendant", "#243a66", GOLD],
            d: () => ({ torso: wings(108, 136) + `<path d="M84 164H172" stroke="#1c2a4a" stroke-width="5"/>`, over: `<path d="M116 118L140 118L136 128L128 124L120 128Z" fill="#d6332c" ${st(1.2)}/><path d="M128 124L122 140M128 124L134 138" stroke="#d6332c" stroke-width="5" stroke-linecap="round"/><path d="M122 120h12" stroke="#ffffff" stroke-width="1.4"/>` }) },
        { n: "경찰 제복", ...POLICE, b: "midi", bc: "#1c2a4a" },
        { n: "소방관 복장", ...FIRE, b: "pants", bc: "#c9a24a" },
        { n: "여의사 가운", ...DOCTOR, b: "skirt", bc: "#4a4d55" },
        { n: "파일럿 유니폼", ...PILOT, b: "skirt", bc: "#1f2c4f" },
        { n: "우주복", ...ASTRO },
        { n: "궁수 복장", t: { sl: 2, neck: "v" }, tc: "#3f7a3a", b: "legging", bc: "#6b4a2f", shoe: "#6b4a2f", boot: 1, hat: ["", "robin", "#3f7a3a", "#d6332c"],
            d: () => ({ torso: `<path d="M150 116L102 172" stroke="#6b4a2f" stroke-width="6"/>` + belt(166, "#6b4a2f", GOLD) + `<path d="M80 172L90 182L100 172L110 182L120 172L130 182L140 172L150 182L160 172L170 182L176 176V214H80Z" fill="#2f5a2a"/>`, back: quiver }) },
        { n: "엘프 의상", t: { sl: 2, len: "dress", neck: "v" }, tc: "#6fbf73", b: "none", bc: "#ffffff", shoe: "#6b4a2f", boot: 1, hat: ["", "leaf", GOLD, "#3f9a5a"],
            d: () => ({ torso: leaves("#3f9a5a") + `<path d="M84 158Q128 166 172 158" fill="none" stroke="${GOLD}" stroke-width="3"/>` + `<path d="M84 196L96 210L108 196L120 210L132 196L144 210L156 196L168 210L180 196V230H76Z" fill="#3f9a5a"/>` }) },
        { n: "요정 드레스", t: { sl: 0, len: "dress", neck: "v" }, tc: "#a8e0ff", b: "none", bc: "#ffffff", shoe: "#ffd6e4", hat: ["", "band", "#5cc469", "#ff9fc0", "flowers"],
            d: () => ({ torso: Array.from({ length: 7 }, (_, i) => `<path d="M${80 + i * 16} 214Q${88 + i * 16} 186 ${96 + i * 16} 214Z" fill="#ffd6f0" ${st(1.2, "#7ab8e0")}/>`).join("") + stars([[106, 140, 3], [150, 150, 3.4], [124, 170, 2.6], [144, 186, 2.6]], "#ffffff") + `<path d="M84 158Q128 166 172 158" fill="none" stroke="#ff9fc0" stroke-width="3"/>`, back: fairyWings }) },
        { n: "무희(벨리댄서) 의상", t: { sl: 0, len: "crop", neck: "v" }, tc: "#e8b923", b: "longsk", bc: "#9b59d0", shoe: "#e8b923", hat: ["", "facevel", "#c79cf0", GOLD],
            d: () => ({ torso: coins(146, 10) + `<path d="M104 128Q114 140 124 128M132 128Q142 140 152 128" fill="none" stroke="#b8860b" stroke-width="1.6"/>`, over: `<path d="M94 166Q128 176 162 166" fill="none" stroke="${GOLD}" stroke-width="4"/>` + coins(172, 11) }) },
        { n: "태권도 도복 (검은띠)", ...TKD },
        { n: "펜싱 선수 복장", t: { sl: 2, neck: "turtle" }, tc: "#fbfbf8", b: "pants", bc: "#fbfbf8", shoe: "#ffffff",
            d: () => ({ torso: `<path d="M140 118L112 172" stroke="#c8c8c4" stroke-width="2.4" stroke-dasharray="2 2"/><path d="M80 162H176" stroke="#e2e2de" stroke-width="3"/>` + `<rect x="100" y="128" width="12" height="8" fill="#ffffff" ${st(0.8)}/><rect x="100" y="128" width="12" height="2.7" fill="#3f7df0"/><rect x="100" y="133.3" width="12" height="2.7" fill="#e2463f"/>` }) },
        { n: "거지 복장 (꾀죄죄하고 냄새나는 더러운 옷)", ...BEGGAR, b: "longsk", bc: "#6b5a40" },
        { n: "닌자걸 복장", ...NINJA("#e2463f") },
        { n: "마법소녀 의상", t: { sl: 1, neck: "collar", puff: 1 }, tc: "#fbfbf8", b: "pleat", bc: "#ff7ab8", shoe: "#ff7ab8", boot: 1, hat: ["", "startiara", GOLD, "#ff4f9a"],
            d: () => ({ torso: `<path d="M98 120L118 120L128 140L138 120L158 120L160 134L128 146L96 134Z" fill="#ff7ab8" ${st(1.4)}/><path d="M100 126L126 140M156 126L130 140" stroke="#ffffff" stroke-width="1.6"/>`,
                over: `<path d="M128 146q-18 -12 -18 2q0 12 18 -2Z" fill="#ff4f9a" ${st(1.4)}/><path d="M128 146q18 -12 18 2q0 12 -18 -2Z" fill="#ff4f9a" ${st(1.4)}/><path d="M128 151c-6 -6 -2 -11 0 -7c2 -4 6 1 0 7Z" fill="${GOLD}" ${st(1.2)}/>` }) },
        { n: "중세 여기사 갑옷", ...ARMOR, b: "pleat", bc: "#9aa3ad" },
        { n: "삐에로 복장", ...CLOWN },
        { n: "레이싱 모델 슈트", t: { sl: 0, neck: "crew" }, tc: "#fbfbf8", b: "skirt", bc: "#d6332c", shoe: "#d6332c", boot: 1, hat: ["", "visor", "#ffffff", "#d6332c"],
            d: () => ({ torso: `<path d="M80 150L176 120V132L80 162Z" fill="#d6332c"/>` + patch(102, 126, 18, 8, "#1c1a1e", "#ffffff", "GP") + patch(138, 150, 20, 8, "#ffd83b", "#d6332c", "V12") }) },
        { n: "사이버펑크", ...CYBER, b: "legging", bc: "#22222c" }
    ]
};
export { COSTUMES };
export const costumeNames = g => (COSTUMES[g] || COSTUMES.male).map(c => c.n);
export const costumeAt = (g, i) => { const L = COSTUMES[g] || COSTUMES.male; return L[Math.max(0, Math.min(L.length - 1, i | 0))]; };

// ---------------------------------------------------------------- costume hats (head-local) · used by hatParts for the new types
// these sit on top of the hair without cutting it off
export const NO_CLIP_HATS = ["robot", "veil", "leaf", "clown", "goggles", "cyber", "facevel", "startiara", "attendant", "nurse", "astro"];
export function costumeHat(type, c1, c2, deco, H) {
    const { p, st: s, sw } = H;
    let back = "", front = "", top = -52;
    const peak = (crown, bandC, visor = "#111") => p("M-46 -40Q0 -60 46 -40L36 -24H-36Z", crown) + `<rect x="-36" y="-32" width="72" height="9" fill="${bandC}" ${s}/>` + p("M-37 -23Q0 -9 37 -23Q30 -14 0 -12Q-30 -14 -37 -23Z", visor);
    switch (type) {
        case "patrol": front = p("M-36 -20L-32 -50H32L36 -20Z") + p("M-38 -22Q0 -8 38 -22Q30 -12 0 -10Q-30 -12 -38 -22Z", c2) + `<ellipse cx="-14" cy="-38" rx="7" ry="4" fill="${c2}" opacity=".7"/><ellipse cx="14" cy="-30" rx="8" ry="4" fill="#8a7a4a" opacity=".7"/><ellipse cx="6" cy="-44" rx="6" ry="3" fill="#2f3a22" opacity=".7"/>`; top = -50; break;
        case "peaked":
            front = peak(c1, c2) + (deco === "wings"
                ? `<path d="M0 -42q-10 -6 -18 -1q9 1 13 5ZM0 -42q10 -6 18 -1q-9 1 -13 5Z" fill="${GOLD}"/><circle cx="0" cy="-41" r="3.4" fill="${GOLD}" ${s}/>`
                : `<path d="M0 -50l6 2v6q0 5 -6 8q-6 -3 -6 -8v-6Z" fill="${GOLD}" ${s}/>`); top = -56; break;
        case "firehelm": back = `<ellipse cx="0" cy="-16" rx="54" ry="11" fill="${c1}" ${s}/>`; front = p("M-37 -18C-40 -62 40 -62 37 -18Z") + `<path d="M0 -58V-20" stroke="${shade(c1, -0.3)}" stroke-width="${sw(3)}"/>` + p("M-11 -50H11V-30Q0 -24 -11 -30Z", c2) + `<text x="0" y="-35" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${sw(11)}" fill="${c1}">1</text>`; top = -60; break;
        case "astro": front = `<circle cx="0" cy="0" r="56" fill="${c1}" fill-opacity=".2" stroke="${c2}" stroke-width="${sw(7)}"/><circle cx="0" cy="0" r="59.5" fill="none" stroke="${O}" stroke-width="${sw(2)}"/><circle cx="0" cy="0" r="52.5" fill="none" stroke="${O}" stroke-width="${sw(1.4)}" opacity=".5"/><path d="M-38 -30Q-30 -44 -14 -48" fill="none" stroke="#ffffff" stroke-width="${sw(5)}" stroke-linecap="round" opacity=".8"/>`; top = -60; break;
        case "pirate": front = p("M-54 -24Q-44 -62 0 -56Q44 -62 54 -24Q30 -36 0 -30Q-30 -36 -54 -24Z") + `<path d="M-50 -27Q-30 -38 0 -32Q30 -38 50 -27" fill="none" stroke="${c2}" stroke-width="${sw(2.4)}"/>` + `<circle cx="0" cy="-45" r="6" fill="#ffffff"/><path d="M-8 -36l16 6M8 -36l-16 6" stroke="#ffffff" stroke-width="${sw(2.4)}" stroke-linecap="round"/><circle cx="-2.2" cy="-46" r="1.5" fill="${c1}"/><circle cx="2.2" cy="-46" r="1.5" fill="${c1}"/>`; top = -58; break;
        case "ninja": back = `<circle cx="0" cy="-4" r="45" fill="${c1}" ${s}/>`;
            front = p("M-42 -8C-48 -58 48 -58 42 -8Q0 -16 -42 -8Z") + `<path d="M-42 -12Q0 -20 42 -12" fill="none" stroke="${c2}" stroke-width="${sw(5)}"/><path d="M40 -14L60 -6L54 0L62 8L40 -2Z" fill="${c2}" ${s}/>` + p("M-40 6Q0 14 40 6L36 26Q20 42 0 42Q-20 42 -36 26Z"); top = -46; break;
        case "wizard": case "witch": {
            const cone = type === "wizard" ? "M-30 -24L4 -94L30 -24Q0 -18 -30 -24Z" : "M-28 -24L-2 -78Q10 -92 28 -86Q10 -80 8 -70L28 -24Q0 -18 -28 -24Z";
            front = `<ellipse cx="0" cy="-22" rx="56" ry="10" fill="${c1}" ${s}/>` + p(cone) + `<path d="M-28 -30Q0 -24 28 -30V-24Q0 -18 -28 -24Z" fill="${c2}" ${s}/>` +
                (type === "wizard" ? stars([[-8, -54, 5], [10, -40, 4], [2, -72, 3.4]], c2) : `<rect x="-6" y="-31" width="12" height="9" fill="none" stroke="${GOLD}" stroke-width="${sw(2.4)}"/>`); top = -90; break; }
        case "knight": front = `<path d="M-44 30C-52 -64 52 -64 44 30H31V-4Q0 -12 -31 -4V30Z" fill="${c1}" ${s}/><path d="M-31 -4Q0 -12 31 -4V-14Q0 -22 -31 -14Z" fill="${shade(c1, -0.2)}" ${s}/>` +
            [-22, -11, 0, 11, 22].map(x => `<path d="M${x} -19v4" stroke="${O}" stroke-width="${sw(1.6)}"/>`).join("") + `<path d="M0 -54V-28" stroke="${shade(c1, -0.3)}" stroke-width="${sw(2.4)}"/><path d="M0 -52C-6 -78 22 -86 30 -70C20 -74 10 -66 4 -50Z" fill="${c2}" ${s}/>`; top = -80; break;
        case "robot": front = `<path d="M0 -36V-58" stroke="#6d737c" stroke-width="${sw(3)}"/><circle cx="0" cy="-60" r="5" fill="${c2}" ${s}/>` + [-1, 1].map(k => `<rect x="${k > 0 ? 36 : -44}" y="-10" width="8" height="20" rx="2" fill="${c1}" ${s}/>`).join(""); top = -64; break;
        case "pith": front = `<ellipse cx="0" cy="-22" rx="52" ry="9" fill="${c1}" ${s}/>` + p("M-32 -24C-32 -64 32 -64 32 -24Q0 -18 -32 -24Z") + `<path d="M-31 -30Q0 -24 31 -30V-24Q0 -18 -31 -24Z" fill="${c2}" ${s}/>`; top = -58; break;
        case "nurse": front = p("M-24 -30L-20 -52H20L24 -30Q0 -24 -24 -30Z", c1) + `<path d="M-2 -48h4v4h4v4h-4v4h-4v-4h-4v-4h4Z" fill="${c2}"/>`; top = -52; break;
        case "veil": back = `<path d="M-38 -30C-72 0 -76 80 -86 150H86C76 80 72 0 38 -30Z" fill="${c1}" fill-opacity=".55" stroke="${c2}" stroke-width="${sw(1.6)}"/>`;
            front = p("M-26 -26Q0 -44 26 -26Q0 -34 -26 -26Z", SILVER) + `<path d="M0 -48L5 -36H-5Z" fill="#bfe8ff" ${s}/><circle cx="-14" cy="-34" r="2.6" fill="#ffffff" ${s}/><circle cx="14" cy="-34" r="2.6" fill="#ffffff" ${s}/>`; top = -48; break;
        case "robin": front = p("M-40 -20Q-34 -58 10 -54Q36 -50 54 -30Q20 -34 -40 -20Z") + `<path d="M-38 -24Q0 -32 46 -30" fill="none" stroke="${shade(c1, -0.3)}" stroke-width="${sw(3)}"/><path d="M-20 -32C-34 -62 -10 -78 -6 -70C-8 -58 -14 -44 -16 -32Z" fill="${c2}" ${s}/>`; top = -64; break;
        case "leaf": front = `<path d="M-38 -8C-37 -46 37 -46 38 -8" fill="none" stroke="${c1}" stroke-width="${sw(3)}"/>` + [[-34, -22, -50], [-22, -34, -30], [0, -40, 0], [22, -34, 30], [34, -22, 50]].map(([x, y, r]) => `<path d="M${x - 7} ${y}Q${x} ${y - 7} ${x + 7} ${y}Q${x} ${y + 7} ${x - 7} ${y}Z" fill="${c2}" ${s} transform="rotate(${r} ${x} ${y})"/>`).join("") + `<circle cx="0" cy="-36" r="3.4" fill="#7ad7ff" ${s}/>`; top = -44; break;
        case "clown": front = `<g transform="rotate(16 12 -40)">${p("M-6 -30L12 -72L30 -30Q12 -26 -6 -30Z")}<circle cx="12" cy="-74" r="6" fill="${c2}" ${s}/>` + dots([[8, -42], [16, -52], [14, -36]], ["#ffd83b", "#ffffff"], 2.4) + `</g><circle cx="0" cy="8" r="7.5" fill="${c2}" ${s}/><circle cx="-2.4" cy="5.6" r="2" fill="#ffffff" opacity=".8"/>`; top = -78; break;
        case "goggles": front = `<path d="M-40 -26Q0 -34 40 -26" fill="none" stroke="${c1}" stroke-width="${sw(5)}"/>` + [-13, 13].map(x => `<circle cx="${x}" cy="-29" r="10" fill="${c2}" stroke="${c1}" stroke-width="${sw(3.4)}"/><path d="M${x - 5} -33l4 -3" stroke="#ffffff" stroke-width="${sw(2)}" stroke-linecap="round"/>`).join(""); top = -40; break;
        case "cyber": front = `<path d="M-43 -13H43L39 8Q0 14 -39 8Z" fill="${c1}" fill-opacity=".88" stroke="${c2}" stroke-width="${sw(2.4)}"/><path d="M-34 -3H34" stroke="${c2}" stroke-width="${sw(2.4)}" opacity=".9"/><path d="M-30 4H-12M12 4H30" stroke="#ff3fd1" stroke-width="${sw(1.6)}"/>`; top = -40; break;
        case "facevel": front = `<path d="M-34 5Q0 12 34 5L28 34Q0 48 -28 34Z" fill="${c1}" fill-opacity=".5" stroke="${c2}" stroke-width="${sw(1.4)}"/>` + Array.from({ length: 7 }, (_, i) => `<circle cx="${-24 + i * 8}" cy="${8 + (i % 2)}" r="${sw(2)}" fill="${c2}"/>`).join("") +
            `<path d="M-38 -16Q0 -30 38 -16" fill="none" stroke="${c2}" stroke-width="${sw(2.4)}"/>` + Array.from({ length: 7 }, (_, i) => `<circle cx="${-27 + i * 9}" cy="${-17 - Math.round(Math.sin(i / 6 * Math.PI) * 7)}" r="${sw(2.4)}" fill="${c2}" stroke="${O}" stroke-width="${sw(0.6)}"/>`).join(""); top = -40; break;
        case "startiara": front = p("M-28 -22Q0 -42 28 -22Q0 -31 -28 -22Z", c1) + stars([[0, -44, 9]], c2) + `<path d="M0 -53l2.7 6.3 6.8.1-5.3 4.3 1.8 6.6-6 -3.7-6 3.7 1.8-6.6-5.3-4.3 6.8-.1Z" fill="none" stroke="${O}" stroke-width="${sw(1.2)}"/>`; top = -54; break;
        case "attendant": front = `<g transform="rotate(-10 6 -44)"><rect x="-14" y="-52" width="38" height="17" rx="5" fill="${c1}" ${s}/><rect x="-14" y="-41" width="38" height="4" fill="${c2}"/></g>`; top = -54; break;
    }
    return { back, front, top };
}

// ---------------------------------------------------------------- the costume's own pieces on the body
export function costumeParts(cost, ctx) {
    if (!cost?.d) return { torso: "", over: "", back: "" };
    const r = cost.d(ctx) || {};
    return { torso: r.torso || "", over: r.over || "", back: r.back || "" };
}

// ---------------------------------------------------------------- 👕 clothing logos (20)
export const BRANDS = [
    "황금빛 LUX", "갈색 Erickson", "파란색 Polo", "검은색 Polo", "분홍색 Polo", "금색 GAMBLERS", "HYHG (빨강·노랑·초록·주황)", "작은 황금빛 LUX (옷 전체)",
    "검은색 ANTZ (개미 얼굴)", "SMILEY (노란 스마일)", "레인보우 POLYS (네모·세모·동그라미)", "덩덩 (눈 없는 몽이주름 토끼)", "빨간색 Erickson", "흰색 Erickson", "레인보우 LUX",
    "금색 VOX", "분홍색 VOX", "보라색 VOX", "작은 금색 VOX (옷 전체)", "똥똥 (똥 아이콘)"
];
const RB = `<linearGradient id="lgoRb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3b3b"/><stop offset=".2" stop-color="#ff9a1e"/><stop offset=".4" stop-color="#ffd81e"/><stop offset=".6" stop-color="#3fc65a"/><stop offset=".8" stop-color="#3f7df0"/><stop offset="1" stop-color="#9b4fe0"/></linearGradient>`;
const txt = (t, { x = 0, y = 5, size = 13, fill = "#000", font = "Arial Black,Arial,sans-serif", weight = 900, italic = false, ls = 0, stroke = "", sw = 0.6 } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-weight="${weight}"${italic ? ` font-style="italic"` : ""} font-size="${size}"${ls ? ` letter-spacing="${ls}"` : ""} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" paint-order="stroke"` : ""}>${t}</text>`;
const SERIF = "Georgia,'Times New Roman',serif";
const lux = fill => txt("LUX", { size: 15, fill, font: SERIF, weight: 700, ls: 2, stroke: "#5a400a", sw: 0.7 });
const erick = (fill, stroke = "") => txt("Erickson", { size: 10.5, fill, font: SERIF, weight: 700, italic: true, stroke, sw: 0.9 });
const polo = fill => `<path d="M-21 -6L-15 4M-15 4l2.6 -1" stroke="${fill}" stroke-width="1.6" stroke-linecap="round"/><circle cx="-21" cy="5" r="1.8" fill="${fill}"/>` + txt("Polo", { x: 5, y: 5, size: 13, fill, font: SERIF, weight: 700, italic: true });
const vox = fill => txt("VOX", { size: 14, fill, ls: 1.5, stroke: "#2a1a1e", sw: 0.5 });
const BRAND_MARKS = [
    () => lux("#d4af37"),
    () => erick("#8a5a34"),
    () => polo("#2f62d0"),
    () => polo("#1c1a1e"),
    () => polo("#ff5fa2"),
    () => txt("GAMBLERS", { size: 8.4, fill: "#d4af37", ls: 0.4, stroke: "#5a400a", sw: 0.5 }),
    () => `<text x="0" y="5" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" stroke="#2a1a1e" stroke-width=".5" paint-order="stroke"><tspan fill="#e2312b">H</tspan><tspan fill="#ffc81e">Y</tspan><tspan fill="#2f9e44">H</tspan><tspan fill="#f08a1c">G</tspan></text>`,
    () => lux("#d4af37"),
    () => `<g transform="translate(-25 0)"><path d="M-2 -5C-4 -11 -8 -12 -10 -10M2 -5C4 -11 8 -12 10 -10" fill="none" stroke="#1c1a1e" stroke-width="1.3" stroke-linecap="round"/><circle cx="-10" cy="-10" r="1.4" fill="#1c1a1e"/><circle cx="10" cy="-10" r="1.4" fill="#1c1a1e"/><ellipse cx="0" cy="0" rx="6.4" ry="6" fill="#1c1a1e"/><circle cx="-2.4" cy="-1" r="1.4" fill="#ffffff"/><circle cx="2.4" cy="-1" r="1.4" fill="#ffffff"/></g>` + txt("ANTZ", { x: 8, size: 12, fill: "#1c1a1e" }),
    () => `<g transform="translate(-21 0)"><circle r="6.6" fill="#ffd83b" stroke="#1c1a1e" stroke-width="1.2"/><circle cx="-2.2" cy="-1.6" r="1" fill="#1c1a1e"/><circle cx="2.2" cy="-1.6" r="1" fill="#1c1a1e"/><path d="M-3.4 1.4Q0 5 3.4 1.4" fill="none" stroke="#1c1a1e" stroke-width="1" stroke-linecap="round"/></g>` + txt("SMILEY", { x: 6, y: 4, size: 9.5, fill: "#ffd83b", stroke: "#1c1a1e", sw: 1.3 }),
    () => RB + `<g transform="translate(-27 0)" opacity=".85"><rect x="-6.4" y="-4.6" width="7.6" height="7.6" fill="#3f7df0"/><path d="M-2 -6.4L3.6 3.4H-7.6Z" fill="#ff3b3b"/><circle cx="1.6" cy="1.2" r="4" fill="#ffd81e"/></g>` + txt("POLYS", { x: 8, size: 11.5, fill: "url(#lgoRb)", stroke: "#2a1a1e", sw: 0.5 }),
    () => `<g transform="translate(-17 1)"><ellipse cx="-3" cy="-9" rx="2.4" ry="5.4" fill="#ffd83b" stroke="#3a2a24" stroke-width=".9" transform="rotate(-10 -3 -9)"/><ellipse cx="3" cy="-9" rx="2.4" ry="5.4" fill="#ffd83b" stroke="#3a2a24" stroke-width=".9" transform="rotate(10 3 -9)"/><ellipse cx="0" cy="0" rx="7.4" ry="6.6" fill="#ffd83b" stroke="#3a2a24" stroke-width="1.1"/><path d="M-3.2 1.6q-1.2 1.8 0 3.6M3.2 1.6q1.2 1.8 0 3.6M-1.6 3.4h3.2" fill="none" stroke="#3a2a24" stroke-width=".9" stroke-linecap="round"/></g>` +
        txt("덩덩", { x: 7, size: 12.5, fill: "#f0b400", font: "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif", stroke: "#3a2a24", sw: 1 }),
    () => erick("#d6332c"),
    () => erick("#ffffff", "#2a1a1e"),
    () => RB + txt("LUX", { size: 15, fill: "url(#lgoRb)", font: SERIF, weight: 700, ls: 2, stroke: "#2a1a1e", sw: 0.5 }),
    () => vox("#d4af37"),
    () => vox("#ff6fae"),
    () => vox("#8a4fd0"),
    () => vox("#d4af37"),
    () => `<g transform="translate(-17 1)"><path d="M-7 5Q-9 1 -5 0Q-7 -4 -2 -5Q-3 -9 1 -10Q1 -7 4 -5Q8 -4 6 0Q10 1 7 5Z" fill="#8a5a2a" stroke="#4a2e14" stroke-width="1"/><circle cx="-2" cy="1" r=".9" fill="#ffffff"/><circle cx="2" cy="1" r=".9" fill="#ffffff"/></g>` +
        txt("똥똥", { x: 7, size: 12.5, fill: "#7a4a22", font: "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif", stroke: "#f6ecd6", sw: 1 })
];
// the all-over logos (8 · 19): a small repeated mark over the whole top
const ALLOVER = { 7: ["LUX", "#d4af37", SERIF, 700], 18: ["VOX", "#d4af37", "Arial Black,Arial,sans-serif", 900] };
// 👕 the logo on the top (body coordinates · drawn clipped to the top: clip id "tc"):
// on the chest — or the left chest when the top is open in front · v-necks a little lower
export function brandSvg(i, { open = false, neck = "", yb = 174 } = {}) {
    i |= 0;
    if (i < 0 || i >= BRAND_MARKS.length) return "";
    const all = ALLOVER[i];
    if (all) {
        const [t, c, f, w] = all;
        return `<defs><pattern id="lgoAll${i}" width="24" height="16" patternUnits="userSpaceOnUse"><text x="6" y="7" text-anchor="middle" font-family="${f}" font-weight="${w}" font-size="6" fill="${c}">${t}</text><text x="18" y="15" text-anchor="middle" font-family="${f}" font-weight="${w}" font-size="6" fill="${c}">${t}</text></pattern></defs>` +
            `<g clip-path="url(#tc)"><rect x="78" y="108" width="100" height="${Math.max(60, yb - 100)}" fill="url(#lgoAll${i})"/></g>`;
    }
    const [x, y, k] = open ? [108, 136, 0.5] : [128, neck === "v" ? 151 : 145, 0.9];
    return `<g clip-path="url(#tc)"><g transform="translate(${x} ${y}) scale(${k})">${BRAND_MARKS[i]()}</g></g>`;
}
