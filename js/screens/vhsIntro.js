// =====================================================================
// 🎬 영화사 오프닝 (the "brand" part of every film) — each studio has its own intro + sound.
//   HYHG Film · Black & White: the plain logo zoom (screens/vhs.js) · B-Movie Entertainment: the yeti (screens/vhs.js)
//   every other studio: INTROS below. brandIntro(b, logoFn) → { el, snd: [[sec, S => …]] } or null.
//   The length of the brand part is data/vhs.js BRAND_INTRO_SEC (applied to every film, built-in or made later).
//   S = { tone, drum, sfx, NOTE } — the film player's own synth (screens/vhs.js)
// =====================================================================
import { h } from "../core/util.js";
import { buildAvatar, toDataUri } from "../ui/avatarGen.js";

const logoBlock = (b, L, at, cls = "") => h("div.vi-logo" + cls, { style: { "--at": at + "s" } }, L(b, 110), h("b", b.name), h("small", "presents"));
const svg = (cls, markup) => { const el = h(cls); el.innerHTML = markup; return el; };
const range = n => Array.from({ length: n }, (_, i) => i);
const sty = o => ({ style: o });
// a few sparkles / particles placed round a point
const burst = (x, y, at, color, n = 14) => h("div.vi-burst", sty({ left: x + "%", top: y + "%", "--at": at + "s", "--c": color }),
    range(n).map(i => h("i", sty({ "--a": (i * 360 / n) + "deg", "--d": (60 + (i % 3) * 18) + "px" }))));

// 👻 the ghost picture on the film frame · 🖐 a monster · 💃 a silhouette dancer · 🏆 trophy · 👄 lips · 🎞️ reel
const REEL = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#1f2937" stroke="#94a3b8" stroke-width="4"/>${range(6).map(i => { const a = i * Math.PI / 3; return `<circle cx="${50 + Math.cos(a) * 26}" cy="${50 + Math.sin(a) * 26}" r="11" fill="#0b1020"/>`; }).join("")}<circle cx="50" cy="50" r="8" fill="#94a3b8"/></svg>`;
const MONSTER = `<svg viewBox="0 0 220 200"><path d="M20 200 C10 120 40 40 110 30 C180 40 210 120 200 200Z" fill="#65a30d" stroke="#1a2e05" stroke-width="5"/>
<path d="M60 40 L70 10 L84 36 M150 36 L160 8 L168 40" fill="#a3e635" stroke="#1a2e05" stroke-width="4" stroke-linejoin="round"/>
<circle cx="80" cy="80" r="22" fill="#fff" stroke="#1a2e05" stroke-width="4"/><circle cx="140" cy="80" r="22" fill="#fff" stroke="#1a2e05" stroke-width="4"/>
<circle class="eye" cx="84" cy="84" r="9" fill="#111"/><circle class="eye" cx="144" cy="84" r="9" fill="#111"/>
<g class="jaw"><path d="M50 120 Q110 112 170 120 Q166 178 110 182 Q54 178 50 120Z" fill="#450a0a" stroke="#1a2e05" stroke-width="5"/>
<path d="M58 122 L68 140 L78 122 L88 140 L98 122 L108 140 L118 122 L128 140 L138 122 L148 140 L158 122 L162 122" fill="#fff" stroke="#1a2e05" stroke-width="2" stroke-linejoin="round"/>
<path d="M80 170 Q110 150 140 170" fill="#f43f5e"/></g></svg>`;
const HAND = `<svg viewBox="0 0 80 90"><path d="M20 90 L18 50 L6 22 Q4 14 12 16 L24 40 L22 8 Q22 0 30 2 L34 36 L40 4 Q42 -2 49 2 L46 38 L56 10 Q60 4 65 9 L56 46 L68 34 Q75 30 76 37 L58 66 L56 90Z" fill="#65a30d" stroke="#1a2e05" stroke-width="4" stroke-linejoin="round"/>
<path d="M12 16 l-6 -8 M30 2 l-2 -9 M49 2 l2 -9 M65 9 l6 -7" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/></svg>`;
const DANCER = `<svg viewBox="0 0 120 240"><g fill="#0a0006"><circle cx="60" cy="30" r="17"/><path d="M42 26 Q30 50 40 70 Q46 52 48 40Z"/><path d="M78 26 Q92 56 80 74 Q76 54 72 40Z"/>
<path d="M48 50 Q60 46 72 50 L78 92 Q84 112 74 126 L84 170 L70 236 L62 236 L66 170 L58 132 L54 170 L50 236 L42 236 L38 170 L46 126 Q36 112 42 92Z"/>
<path class="arm-r" d="M70 54 Q96 60 108 34 L112 38 Q100 70 72 66Z"/><path class="arm-l" d="M50 54 Q28 66 18 96 L13 93 Q22 60 48 46Z"/></g></svg>`;
const TROPHY = `<svg viewBox="0 0 120 160"><defs><linearGradient id="viGold" x1="0" x2="1"><stop offset="0" stop-color="#a16207"/><stop offset=".45" stop-color="#fde047"/><stop offset="1" stop-color="#ca8a04"/></linearGradient></defs>
<path d="M30 10 H90 V40 Q90 84 60 92 Q30 84 30 40Z" fill="url(#viGold)" stroke="#713f12" stroke-width="3"/><path d="M30 20 Q6 20 10 42 Q14 62 34 64 M90 20 Q114 20 110 42 Q106 62 86 64" fill="none" stroke="url(#viGold)" stroke-width="7"/>
<rect x="52" y="90" width="16" height="26" fill="url(#viGold)"/><rect x="34" y="114" width="52" height="12" rx="3" fill="url(#viGold)" stroke="#713f12" stroke-width="2"/>
<rect x="26" y="126" width="68" height="26" rx="4" fill="#1f2937" stroke="#713f12" stroke-width="3"/><text x="60" y="144" text-anchor="middle" font-size="11" fill="#fde047" font-family="Lilita One,sans-serif">AWARD</text>
<path d="M60 24 L65 36 L78 37 L68 45 L71 58 L60 51 L49 58 L52 45 L42 37 L55 36Z" fill="#fff8" /></svg>`;
const LIPS = `<svg viewBox="0 0 220 130"><g class="lip-top"><path d="M10 60 Q50 4 92 26 Q110 34 128 26 Q170 4 210 60 Q110 52 10 60Z" fill="#e11d48" stroke="#4c0519" stroke-width="5"/></g>
<path class="mouth" d="M24 62 Q110 70 196 62 Q110 100 24 62Z" fill="#3f0010"/><path class="teeth" d="M44 64 Q110 72 176 64 L170 74 Q110 82 50 74Z" fill="#fff"/>
<g class="lip-bot"><path d="M10 62 Q110 74 210 62 Q170 128 110 126 Q50 128 10 62Z" fill="#e11d48" stroke="#4c0519" stroke-width="5"/><path d="M60 92 Q110 108 150 90" stroke="#fda4af" stroke-width="6" fill="none" stroke-linecap="round"/></g></svg>`;
const KISS = `<svg viewBox="0 0 120 80"><path d="M6 36 Q30 2 58 18 Q62 20 66 18 Q92 2 114 36 Q90 32 60 40 Q30 32 6 36Z M8 42 Q60 50 112 42 Q92 78 60 76 Q28 78 8 42Z" fill="#dc2626" opacity=".92"/><path d="M20 40 Q60 46 100 40" stroke="#7f1d1d" stroke-width="2" fill="none"/></svg>`;
const SHAPES = { tri: `<svg viewBox="0 0 100 100"><path d="M50 6 L96 92 H4Z" fill="#f97316" stroke="#7c2d12" stroke-width="5" stroke-linejoin="round"/></svg>`,
    sq: `<svg viewBox="0 0 100 100"><rect x="8" y="8" width="84" height="84" rx="6" fill="#22c55e" stroke="#14532d" stroke-width="5"/></svg>`,
    ci: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#3b82f6" stroke="#1e3a8a" stroke-width="5"/></svg>` };

// the three MJ World faces: Kalisto · Dungi (몽이주름) · Teddy
let faces = null;
const mjFaces = () => faces ||= [
    ["Kalisto", { race: "kalisto", seed: 11, expr: 0 }], ["Dungi", { race: "dungi", seed: 7, eyeWrinkle: true, mouthLines: true, expr: 0 }], ["Teddy", { race: "teddy", seed: 5, expr: 0 }]
].map(([n, o]) => { try { return [n, toDataUri(buildAvatar(o))]; } catch { return [n, ""]; } });

// 👹 Spookies: the moments the jaws snap shut (seconds — the same numbers drive vhsIntro.css viSpJaw*) · the bites (x %, y % of the logo block · size px)
const SP_CHOMPS = [1.9, 2.6, 3.3, 4.0, 4.8];
const SP_BITES = [[84, 8, 118], [2, 48, 124], [58, 98, 128], [20, 2, 126]];
// a row of jagged fangs on a gum — drawn pointing down (the lower jaw is the same, flipped)
const SP_JAW = `<svg viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 0H400V58Q200 70 0 58Z" fill="#7f1d1d" stroke="#2a0505" stroke-width="4"/>
${range(10).map(i => { const x = i * 40, l = i % 3 === 1 ? 60 : 44; return `<path d="M${x + 3} 56 L${x + 20} ${56 + l} L${x + 37} 56Z" fill="#f8fafc" stroke="#2a0505" stroke-width="3" stroke-linejoin="round"/>`; }).join("")}
<path d="M0 56Q200 70 400 56" fill="none" stroke="#450a0a" stroke-width="6"/></svg>`;
const INTROS = {
    // 🎞️ the reel unspools, the film runs · stops on a ghost picture · ghosts float out round the logo
    ghost: (b, L) => ({
        el: h("div.vp-brand.vi.vi-ghost",
            svg("i.vi-reel", REEL), svg("i.vi-reel.r2", REEL),
            h("div.vi-strip", h("div.vi-strip-run", range(14).map(i => h("i.vi-frame", i % 3 === 1 ? "👻" : "")))),
            h("div.vi-gframe", h("span", "👻"), h("i.vi-scratch")),
            range(7).map(i => h("i.vi-gh", sty({ left: [8, 20, 78, 88, 32, 66, 50][i] + "%", "--at": (2.9 + i * 0.18) + "s", "--dx": [-20, 14, -10, 18, 8, -16, 0][i] + "px" }), "👻")),
            logoBlock(b, L, 3.4)),
        snd: [[0, S => { for (let i = 0; i < 26; i++) S.drum("h", i * 0.1); S.tone(110, 2.6, { type: "sawtooth", vol: 0.012 }); }],
            [2.7, S => { S.drum("k"); S.tone(220, 0.3, { type: "square", vol: 0.03, glide: -150 }); }],
            [3.0, S => { S.tone(440, 1.6, { type: "sine", vol: 0.05, glide: 220 }); S.tone(660, 1.8, { type: "sine", vol: 0.03, at: 0.4, glide: -260 }); }],
            [3.5, S => [0, 3, 7, 10].forEach((n, i) => S.tone(S.NOTE(n + 12), 1.4, { type: "triangle", vol: 0.03, at: i * 0.12 }))]]
    }),
    // 🌈 a rainbow is drawn · Kalisto · Dungi · Teddy faces pop up · the logo
    mj: (b, L) => ({
        el: h("div.vp-brand.vi.vi-mj",
            svg("i.vi-rainbow", `<svg viewBox="0 0 400 220">${["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#6366f1", "#a855f7"].map((c, i) => `<path pathLength="1" style="--i:${i}" d="M${30 + i * 14} 220 A${170 - i * 14} ${170 - i * 14} 0 0 1 ${370 - i * 14} 220" stroke="${c}" stroke-width="15" fill="none"/>`).join("")}</svg>`),
            h("div.vi-faces", mjFaces().map(([n, src], i) => h("div.vi-face", sty({ "--at": (1.9 + i * 0.5) + "s" }), src ? h("img", { src, alt: n }) : h("span", "🙂"), h("small", n)))),
            logoBlock(b, L, 3.9, ".low")),
        snd: [[0, S => [0, 2, 4, 5, 7, 9, 11].forEach((n, i) => S.tone(S.NOTE(n + 12), 0.5, { type: "triangle", vol: 0.04, at: i * 0.22 }))],
            ...[1.9, 2.4, 2.9].map((t, i) => [t, S => { S.sfx("pop"); S.tone(S.NOTE(19 + i * 3), 0.25, { type: "sine", vol: 0.05 }); }]),
            [3.9, S => [12, 16, 19, 24].forEach((n, i) => S.tone(S.NOTE(n), 1.2, { type: "sine", vol: 0.04, at: i * 0.05 }))]]
    }),
    // 🏘️ a big town fills the screen · zooms right out into a little round badge · the logo
    dung: (b, L) => ({
        el: h("div.vp-brand.vi.vi-dung",
            h("div.vi-town", h("i.vi-sun"), h("div.vi-houses", range(28).map(i => h("span", sty({ "--r": (i % 2 ? -2 : 2) + "deg" }), ["🏠", "🏡", "🏘️", "⛪", "🏪", "🌳", "🏫", "🏬", "🌲", "🏭"][(i * 7) % 10]))), h("i.vi-road")),
            logoBlock(b, L, 3.1)),
        snd: [[0.4, S => { S.tone(900, 2.4, { type: "sine", vol: 0.03, glide: -700 }); S.tone(450, 2.4, { type: "triangle", vol: 0.02, glide: -330 }); }],
            [2.8, S => S.sfx("pop")], [3.1, S => [0, 4, 7, 12].forEach((n, i) => S.tone(S.NOTE(n + 7), 1.0, { type: "triangle", vol: 0.04, at: i * 0.08 }))]]
    }),
    // 🐜 ants drag a light-up billboard "Ground Cinema" across, puffing and panting
    ground: (b, L) => ({
        el: h("div.vp-brand.vi.vi-ground",
            h("i.vi-dirt"),
            h("div.vi-haul",
                h("div.vi-board", h("div.vi-bulbs", range(18).map(() => h("i"))), h("b", "Ground Cinema")),
                h("div.vi-ants", range(7).map(i => h("span.vi-ant", sty({ "--d": (i * 0.07) + "s" }), "🐜", i % 2 ? h("i.vi-sweat", "💦") : null)))),
            logoBlock(b, L, 4.4, ".top")),
        snd: [...[0.2, 0.9, 1.6, 2.3, 3.0, 3.7].map(t => [t, S => { S.tone(95, 0.32, { type: "sawtooth", vol: 0.05, glide: -25 }); S.tone(130, 0.2, { type: "square", vol: 0.02, at: 0.08 }); S.drum("h", 0.05); S.drum("h", 0.2); }]),
            [4.1, S => S.tone(300, 0.5, { type: "triangle", vol: 0.04, glide: -180 })],
            [4.4, S => [0, 4, 7, 12, 16].forEach((n, i) => S.tone(S.NOTE(n + 3), 0.5, { type: "square", vol: 0.025, at: i * 0.1 }))]]
    }),
    // 🎆 the logo spins in · fireworks go off all round it
    emo: (b, L) => ({
        el: h("div.vp-brand.vi.vi-emo",
            [[18, 26, 1.4, "#f472b6"], [80, 22, 1.9, "#facc15"], [26, 72, 2.4, "#60a5fa"], [76, 70, 2.8, "#a78bfa"], [50, 14, 3.2, "#34d399"], [10, 48, 3.6, "#fb7185"], [90, 48, 3.9, "#fde047"]].map(([x, y, t, c]) => burst(x, y, t, c, 16)),
            h("div.vi-spin", logoBlock(b, L, 0.1))),
        snd: [[0.1, S => S.tone(300, 1.3, { type: "sawtooth", vol: 0.02, glide: 900 })],
            ...[1.4, 1.9, 2.4, 2.8, 3.2, 3.6, 3.9].map(t => [t - 0.35, S => { S.tone(500, 0.35, { type: "sine", vol: 0.02, glide: 1200 }); S.sfx("burst"); }])]
    }),
    // 🔺⬛⚪ a triangle, square and circle circle the logo · melt into one · the logo shifts between the three shapes
    poly: (b, L) => ({
        el: h("div.vp-brand.vi.vi-poly",
            h("div.vi-orbit", ["tri", "sq", "ci"].map((k, i) => svg("i.vi-shp.s" + i, SHAPES[k]))),
            h("i.vi-flash"),
            h("div.vi-morph", ["tri", "ci", "sq"].map((k, i) => svg("i.vi-mshape.m" + i, SHAPES[k])), h("div.vi-mlogo", L(b, 70))),
            h("div.vi-logo.below", sty({ "--at": "3.3s" }), h("b", b.name), h("small", "presents"))),
        snd: [[0, S => { for (let i = 0; i < 9; i++) S.tone(S.NOTE([0, 4, 7][i % 3] + 12), 0.25, { type: "triangle", vol: 0.04, at: i * 0.28 }); }],
            [2.7, S => { S.sfx("whoosh"); }], [3.0, S => [0, 4, 7, 11, 14].forEach(n => S.tone(S.NOTE(n + 5), 1.6, { type: "sine", vol: 0.03 }))],
            ...[3.6, 4.2, 4.8].map((t, i) => [t, S => S.tone(S.NOTE([12, 16, 19][i] + 12), 0.2, { type: "square", vol: 0.02 })])]
    }),
    // 👁️ an eyeball with 拙作 in it blinks · its fuse is lit · BOOM · the logo
    jolja: (b, L) => ({
        el: h("div.vp-brand.vi.vi-jolja",
            h("div.vi-bomb",
                h("i.vi-fuse", h("i.vi-spark")),
                h("div.vi-eye", h("div.vi-iris", h("b", "拙作")), h("i.vi-lid.top"), h("i.vi-lid.bot"))),
            h("i.vi-boomflash"), range(12).map(i => h("i.vi-debris", sty({ "--a": (i * 30) + "deg", "--d": (120 + (i % 4) * 40) + "px" }))),
            logoBlock(b, L, 3.5)),
        snd: [[0.6, S => S.tone(1200, 0.08, { type: "sine", vol: 0.04, glide: -600 })], [1.2, S => S.tone(1200, 0.08, { type: "sine", vol: 0.04, glide: -600 })],
            [1.7, S => S.sfx("hiss")], [3.2, S => S.sfx("boom")],
            [3.6, S => [0, 3, 7].forEach((n, i) => S.tone(S.NOTE(n), 0.9, { type: "sawtooth", vol: 0.025, at: i * 0.12 }))]]
    }),
    // 🪄 the wand from the logo draws a spell in the air · the logo is completed along its trail
    ppori: (b, L) => ({
        el: h("div.vp-brand.vi.vi-ppori",
            range(16).map(i => h("i.vi-twk", sty({ left: (6 + (i * 37) % 88) + "%", top: (8 + (i * 53) % 80) + "%", "--at": (i * 0.17) + "s" }), "✦")),
            h("div.vi-spell", L(b, 130)),
            h("div.vi-trail", range(14).map(i => h("i", sty({ "--at": (0.5 + i * 0.19) + "s", left: (50 + 34 * Math.cos(i * 0.9)) + "%", top: (44 + 26 * Math.sin(i * 1.3)) + "%" }), "✨"))),
            svg("i.vi-bigwand", `<svg viewBox="0 0 24 40"><path d="M12 14L10 39" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/><path d="M12 1l3 7.5 8 .5-6.2 5 2.2 7.8L12 17.3 5 21.8l2.2-7.8L1 9l8-.5z" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/></svg>`),
            h("div.vi-logo.below", sty({ "--at": "3.4s" }), h("b", b.name), h("small", "presents"))),
        snd: [...range(12).map(i => [0.5 + i * 0.24, S => S.tone(S.NOTE(12 + [0, 4, 7, 11, 12, 16, 19, 23][i % 8]), 0.35, { type: "sine", vol: 0.035 })]),
            [3.4, S => { [24, 28, 31, 36].forEach((n, i) => S.tone(S.NOTE(n), 1.4, { type: "sine", vol: 0.03, at: i * 0.06 })); }]]
    }),
    // 🚦 red · yellow · green flash back and forth · the logo
    samsaek: (b, L) => ({
        el: h("div.vp-brand.vi.vi-samsaek", h("i.vi-tri-bg"), h("i.vi-tri-bars", range(3).map(i => h("i", sty({ "--i": i })))), logoBlock(b, L, 0.5, ".pulse")),
        snd: [...range(12).map(i => [i * (0.18 + i * 0.012), S => S.tone([523, 659, 784][i % 3], 0.12, { type: "square", vol: 0.03 })]),
            [3.2, S => [0, 4, 7, 12].forEach(n => S.tone(S.NOTE(n + 3), 1.4, { type: "triangle", vol: 0.035 }))]]
    }),
    // 🚗 a car races past · a cloud of dust · it clears to leave the logo
    goodfilm: (b, L) => ({
        el: h("div.vp-brand.vi.vi-goodfilm", h("i.vi-hills"), h("i.vi-lane"),
            h("span.vi-car", "🚗"),
            range(12).map(i => h("i.vi-dust", sty({ left: (4 + i * 8) + "%", "--at": (0.35 + i * 0.13) + "s", "--s": (0.8 + (i % 3) * 0.35) }))),
            logoBlock(b, L, 2.4, ".dusty")),
        snd: [[0.1, S => S.sfx("engine")], [0.9, S => S.sfx("whoosh")], [1.4, S => { for (let i = 0; i < 10; i++) S.drum("h", i * 0.06); }],
            [2.5, S => [0, 4, 7, 12].forEach((n, i) => S.tone(S.NOTE(n + 5), 0.7, { type: "square", vol: 0.025, at: i * 0.09 }))], [3.3, S => S.sfx("horn")]]
    }),
    // 📖 an old book on a worn green (chroma-key) backdrop · its pages turn · the logo on the last spread
    myeongjak: (b, L) => ({
        el: h("div.vp-brand.vi.vi-myeongjak", h("i.vi-grunge"),
            h("div.vi-book",
                h("div.vi-spread", h("div.vi-pg.l", h("small", "名作"), h("i.vi-lines")), h("div.vi-pg.r", L(b, 74), h("b", b.name), h("small", "presents"))),
                range(3).map(i => h("div.vi-leaf", sty({ "--at": (1.1 + i * 0.6) + "s", "--z": 3 - i }), h("i.vi-lines"))),
                h("div.vi-cover", sty({ "--at": "0.5s" }), h("b", "名作"), h("small", "CINEMA")))),
        snd: [[0.5, S => S.sfx("door")], ...[1.1, 1.7, 2.3].map(t => [t, S => S.sfx("page")]),
            [3.0, S => [[0, 0], [4, 0.3], [7, 0.6], [12, 0.9]].forEach(([n, t]) => S.tone(S.NOTE(n), 1.6, { type: "triangle", vol: 0.035, at: t }))]]
    }),
    // 🎬 a slate comes in · the clapper snaps shut once · the logo
    moviescreen: (b, L) => ({
        el: h("div.vp-brand.vi.vi-slate",
            h("div.vi-clap", h("div.vi-stick"), h("div.vi-board2", h("b", "MOVIE SCREEN"), h("div.vi-rows", h("span", "SCENE 1"), h("span", "TAKE 1"), h("span", "ROLL A")))),
            logoBlock(b, L, 2.4)),
        snd: [[0.3, S => S.sfx("whoosh")], [1.55, S => { S.drum("s"); S.drum("k"); S.tone(2600, 0.05, { type: "square", vol: 0.05 }); }],
            [2.4, S => [0, 7, 12].forEach((n, i) => S.tone(S.NOTE(n + 2), 0.9, { type: "sawtooth", vol: 0.02, at: i * 0.1 }))]]
    }),
    // 🔫 a chrome plate gets riddled with bullet holes · shatters · the logo underneath
    action123: (b, L) => {
        const HOLES = [[22, 30], [70, 24], [44, 60], [80, 66], [30, 78], [58, 36], [14, 56], [88, 40]];
        return {
            el: h("div.vp-brand.vi.vi-action",
                logoBlock(b, L, 2.85),
                h("div.vi-plate", range(4).map(i => h("i.vi-shard", sty({ "--i": i })))),
                HOLES.map(([x, y], i) => h("i.vi-hole", sty({ left: x + "%", top: y + "%", "--at": (0.3 + i * 0.3) + "s" })))),
            snd: [...HOLES.map((_, i) => [0.3 + i * 0.3, S => S.sfx("shot")]), [2.8, S => { S.sfx("burst"); for (let i = 0; i < 8; i++) S.tone(3000 + Math.random() * 2000, 0.12, { type: "square", vol: 0.012, at: i * 0.04 }); }],
                [3.1, S => [0, 3, 7, 10].forEach((n, i) => S.tone(S.NOTE(n - 5), 0.6, { type: "sawtooth", vol: 0.03, at: i * 0.08 }))]]
        };
    },
    // 🎁 the ribbon on a red gift box comes undone · the lid pops · the logo springs out
    kidz: (b, L) => ({
        el: h("div.vp-brand.vi.vi-kidz",
            range(18).map(i => h("i.vi-confetti", sty({ left: (4 + i * 5.3) + "%", "--c": ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#f472b6"][i % 6], "--at": (2.2 + (i % 6) * 0.06) + "s", "--r": (i * 47) + "deg" }))),
            h("div.vi-box", h("div.vi-boxbody", h("i.vi-band.v")), h("div.vi-boxlid", h("i.vi-band.v")), h("i.vi-band.h"), h("div.vi-bow", h("i.l"), h("i.r"), h("i.k"))),
            h("div.vi-jack", logoBlock(b, L, 2.0, ".spring"))),
        snd: [[0.8, S => S.tone(700, 0.6, { type: "sawtooth", vol: 0.015, glide: -400 })], [1.5, S => S.sfx("whoosh")],
            [2.0, S => { S.sfx("pop"); S.tone(200, 0.6, { type: "sine", vol: 0.07, glide: 600 }); S.tone(800, 0.5, { type: "sine", vol: 0.04, at: 0.3, glide: -400 }); }],
            [2.3, S => [12, 16, 19, 24, 28].forEach((n, i) => S.tone(S.NOTE(n), 0.3, { type: "square", vol: 0.025, at: i * 0.09 }))]]
    }),
    // 💃 a red, steamy backdrop · a silhouette dancer sways, blows kisses and hearts · the logo
    adultfilms: (b, L) => ({
        el: h("div.vp-brand.vi.vi-adult", h("i.vi-spot"),
            svg("i.vi-dancer", DANCER),
            [[1.3, "💋"], [1.8, "❤️"], [2.3, "💋"], [2.7, "💕"], [3.1, "❤️"]].map(([t, e], i) => h("i.vi-fly", sty({ "--at": t + "s", "--dx": [-140, 120, -90, 150, -40][i] + "px", "--dy": [-120, -90, -160, -140, -180][i] + "px" }), e)),
            logoBlock(b, L, 3.6, ".right")),
        snd: [[0, S => { [[7, 0], [10, 0.5], [12, 0.9], [10, 1.6], [7, 2.0], [5, 2.5], [7, 3.0]].forEach(([n, t]) => S.tone(S.NOTE(n), 0.55, { type: "sawtooth", vol: 0.018, at: t, glide: -6 })); [0, 0.9, 1.8, 2.7].forEach(t => S.drum("h", t + 0.45)); }],
            [1.3, S => S.sfx("kiss")], [2.3, S => S.sfx("kiss")], [3.6, S => [0, 3, 7, 10].forEach(n => S.tone(S.NOTE(n + 3), 1.4, { type: "sine", vol: 0.03 }))]]
    }),
    // 📺 a TV full of static · a kiss mark lands on the screen · the logo
    redlips: (b, L) => ({
        el: h("div.vp-brand.vi.vi-redlips",
            h("div.vi-tv", h("div.vi-tvscreen", h("i.vi-static"), h("i.vi-roll"), svg("i.vi-kiss", KISS), logoBlock(b, L, 2.9)), h("i.vi-knob"), h("i.vi-knob.k2"))),
        snd: [[0, S => S.sfx("hiss")], [1.1, S => S.sfx("hiss")], [2.2, S => { S.sfx("tvoff"); S.sfx("kiss"); }],
            [2.9, S => [0, 4, 7, 11].forEach((n, i) => S.tone(S.NOTE(n + 5), 1.2, { type: "sine", vol: 0.035, at: i * 0.07 }))]]
    }),
    // 🌧️ a rainy night · a shooting star falls · a dazzling glare · the logo
    cinematheque: (b, L) => ({
        el: h("div.vp-brand.vi.vi-cq", h("i.vi-city"), h("i.vi-rain"), h("i.vi-rain.r2"),
            h("i.vi-star"), h("i.vi-glare"), logoBlock(b, L, 2.8, ".glow")),
        snd: [[0, S => { for (let i = 0; i < 40; i++) S.drum("h", i * 0.06 + Math.random() * 0.04); }],
            [1.5, S => S.tone(2400, 0.9, { type: "sine", vol: 0.03, glide: -1600 })],
            [2.4, S => { [24, 28, 31, 35, 38].forEach((n, i) => S.tone(S.NOTE(n), 1.8, { type: "sine", vol: 0.025, at: i * 0.04 })); }]]
    }),
    // 👄 huge lips laugh and spit out the letters of the name one by one, wobbling
    crazy: (b, L) => {
        const letters = Array.from(b.name);
        return {
            el: h("div.vp-brand.vi.vi-crazy",
                svg("i.vi-lips", LIPS),
                h("div.vi-spat", letters.map((ch, i) => h("i.vi-letter", sty({ "--at": (0.9 + i * 0.22) + "s", "--n": i - letters.length / 2, "--r": [-14, 10, -6, 16, -10, 8][i % 6] + "deg" }), ch === " " ? " " : ch))),
                h("div.vi-logo.corner", sty({ "--at": (1.2 + letters.length * 0.22) + "s" }), L(b, 64), h("small", "presents"))),
            snd: [[0.2, S => S.sfx("laugh")], ...letters.map((ch, i) => [0.9 + i * 0.22, S => { if (ch !== " ") { S.tone(500 + i * 40, 0.08, { type: "square", vol: 0.04, glide: -300 }); S.drum("h"); } }])]
        };
    },
    // 🏆 an award trophy rises · logos circle it · spread out · the logo
    dodo: (b, L) => ({
        el: h("div.vp-brand.vi.vi-dodo", h("i.vi-rays"),
            svg("i.vi-trophy", TROPHY),
            h("div.vi-ring", range(8).map(i => h("div.vi-ringlogo", sty({ "--a": (i * 45) + "deg" }), L(b, 34)))),
            logoBlock(b, L, 3.5, ".low")),
        snd: [[0.2, S => [[0, 0], [0, 0.18], [0, 0.36], [5, 0.6], [9, 1.0], [12, 1.4]].forEach(([n, t]) => S.tone(S.NOTE(n), 0.35, { type: "square", vol: 0.03, at: t }))],
            [3.0, S => S.sfx("whoosh")], [3.5, S => { [12, 16, 19, 24].forEach(n => S.tone(S.NOTE(n), 1.4, { type: "square", vol: 0.018 })); S.sfx("clap"); }]]
    }),
    // 🔴🟢🔵 the logo first · then the letters cycle through every colour
    rgb: (b, L) => ({
        el: h("div.vp-brand.vi.vi-rgb", h("i.vi-scan"),
            h("div.vi-logo", sty({ "--at": "0.2s" }), L(b, 110), h("b.vi-rgbname", Array.from(b.name).map((ch, i) => h("i", sty({ "--i": i }), ch === " " ? " " : ch))), h("small", "presents"))),
        snd: [[0.2, S => [[0, 0], [7, 0.25], [12, 0.5]].forEach(([n, t]) => S.tone(S.NOTE(n + 12), 0.3, { type: "square", vol: 0.03, at: t }))],
            [1.2, S => { for (let i = 0; i < 16; i++) S.tone(S.NOTE(12 + [0, 4, 7, 11][i % 4] + Math.floor(i / 4) * 2), 0.18, { type: "triangle", vol: 0.025, at: i * 0.15 }); }]]
    }),
    // 👹 the logo comes out in the middle · a monster's huge teeth spring out round it (the logo sits inside the open mouth)
    //   · every time the jaws snap shut a bite is gone from the logo (SP_CHOMPS) · the last bite takes what is left · the jaws sink away
    spookies: (b, L) => ({
        el: h("div.vp-brand.vi.vi-spookies", h("i.vi-fog"), h("i.vi-sp-mouth"),
            h("div.vi-logo.vi-sp-prey", sty({ "--at": "0.2s", "--gone": SP_CHOMPS.at(-1) + 0.04 + "s" }), L(b, 110), h("b", b.name), h("small", "presents"),
                SP_BITES.map(([x, y, s], i) => h("i.vi-sp-bite", sty({ left: x + "%", top: y + "%", width: s + "px", height: s + "px", "--at": SP_CHOMPS[i] + 0.04 + "s", "--rot": i * 47 + "deg" })))),
            svg("i.vi-sp-jaw.up", SP_JAW), svg("i.vi-sp-jaw.dn", SP_JAW),
            SP_CHOMPS.flatMap((t, k) => range(4).map(i => h("i.vi-crumb", sty({ "--at": t + 0.05 + "s", "--dx": [-70, 40, -20, 80][(i + k) % 4] + "px" }))))),
        snd: [[0.9, S => S.sfx("growl")],
            ...SP_CHOMPS.map((t, i) => [t - 0.03, S => { S.drum("k"); S.tone(170 - i * 12, 0.14, { type: "square", vol: 0.06, glide: -90 }); S.tone(60, 0.1, { type: "sawtooth", vol: 0.05, at: 0.02 }); }]),
            [SP_CHOMPS.at(-1) + 0.3, S => { S.tone(90, 0.6, { type: "sawtooth", vol: 0.06, glide: 40 }); }]]
    })
};

export function brandIntro(b, logoFn) {
    const f = INTROS[b?.id];
    return f ? f(b, logoFn) : null;
}
