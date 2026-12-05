// ================================================================ 📼 VHS covers — 뒷표지 | 중간표지 (spine) | 앞표지
//   every 영화사 (brand) has its own look (theme class .vt-<brand>) and its own spine rules (data/vhs.js BRAND_STYLE):
//   which title is big, whether the 띠 band / a small still is shown. Front / back layouts: the movie's own cover order,
//   otherwise the brand's default. Players are drawn full-body (ui/figure.js) · covers are still pictures (no animation).
import { h } from "../core/util.js";
import * as D from "../data/vhs.js";
import { figure } from "../ui/figure.js";
import { S1_SVG, S2_SVG, SHAPE_SVG } from "../ui/filmArt.js";

const brandOf = m => D.BRAND_BY_ID[m.brand] || D.BRANDS[0];
const rateOf = m => D.RATING_BY_ID[m.rating] || D.RATINGS[0];
const leads = m => m.cast.filter(c => c.part === "lead");
const sups = m => m.cast.filter(c => c.part === "support");
const extras = m => m.cast.filter(c => c.part === "extra");
const castLine = (list, short = false) => list.map(c => short ? c.ko : `${c.ko} (${c.role})`).join(", ");
const norm = s => typeof s === "string" ? { r: s } : (s || {});
const spec = (c, o = {}) => ({ r: c.short || c.role, expr: "happy", ...o });
// 🎈 만화체 (font "toon"): every letter its own bright colour, tilted and bobbing a little its own way (a kids' poster)
const TOON = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#a855f7", "#ec4899"];
// 🤪 흔들 글씨 (font "wobble"): comic letters, each tilted, lifted and sized a little its own way, as if they were wobbling (one colour)
export const wobble = t => Array.from(String(t)).map((ch, i) => /\s/.test(ch) ? " " : h("i.wb", { style: { "--r": [-10, 7, -5, 11, -8, 4][i % 6] + "deg", "--y": [0, -5, 3, -3, 5, -2][i % 6] + "px", "--s": [1, 1.12, 0.92, 1.06, 0.96, 1.1][i % 6] } }, ch));
// 💾 the Necro Chip: a black microchip with gold pins and a red glowing core, a circuit pattern round it (the film's title · the front cover)
export const CHIP_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="ncGlow"><stop offset="0" stop-color="#ef4444" stop-opacity=".75"/><stop offset=".55" stop-color="#ef4444" stop-opacity=".18"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="ncBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f3f46"/><stop offset=".5" stop-color="#18181b"/><stop offset="1" stop-color="#09090b"/></linearGradient><radialGradient id="ncCore"><stop offset="0" stop-color="#fecaca"/><stop offset=".4" stop-color="#ef4444"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient></defs>` +
    `<circle cx="100" cy="100" r="98" fill="url(#ncGlow)"/>` +
    `<g fill="none" stroke="#d4a017" stroke-width="2" opacity=".55"><path d="M10 60H40L52 48M10 140H36L50 154M190 60H160L148 48M190 140H164L150 154M60 10V34M140 10V34M60 190V166M140 190V166"/><circle cx="52" cy="48" r="3"/><circle cx="50" cy="154" r="3"/><circle cx="148" cy="48" r="3"/><circle cx="150" cy="154" r="3"/></g>` +
    `<g stroke="#eab308" stroke-width="5" stroke-linecap="round">` + [62, 78, 94, 110, 126, 142].map(d => `<path d="M${d} 46V36M${d} 154V164M46 ${d}H36M154 ${d}H164"/>`).join("") + `</g>` +
    `<rect x="46" y="46" width="108" height="108" rx="8" fill="url(#ncBody)" stroke="#000" stroke-width="3"/><rect x="52" y="52" width="96" height="96" rx="5" fill="none" stroke="#52525b" stroke-width="1.5"/>` +
    `<rect x="78" y="78" width="44" height="44" rx="4" fill="url(#ncCore)" stroke="#fca5a5" stroke-width="2"/><path d="M84 92h32M84 100h32M84 108h32" stroke="#7f1d1d" stroke-width="1.5" opacity=".6"/>` +
    `<text x="100" y="140" text-anchor="middle" font-family="'Lilita One', sans-serif" font-size="11" letter-spacing="2" fill="#a1a1aa">NECRO-01</text><circle cx="60" cy="60" r="4" fill="#71717a"/></svg>`;
const toon = (t, k = 0) => Array.from(String(t)).map((ch, i) => /\s/.test(ch) ? " " : h("i.tn", { style: { "--c": TOON[(i + k) % TOON.length], "--r": [-8, 6, -4, 9, -6, 4][i % 6] + "deg", "--y": [0, -4, 3, -2, 4, -3][i % 6] + "px" } }, ch));

// ---------------------------------------------------------------- 🏷️ brand logo (뽀리: a star-tipped magic wand beside it)
const WAND = `<svg viewBox="0 0 24 40" xmlns="http://www.w3.org/2000/svg"><path d="M12 14L10 39" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/><path d="M12 1l3.2 6.6 7.2 1-5.2 5 1.3 7.2L12 17.4 5.5 20.8l1.3-7.2-5.2-5 7.2-1Z" fill="#fde047" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
export function brandLogo(b, size = 34) {
    // the letters always fit inside the shape: a star or a triangle leaves only its middle for them (the rest is cut away), so they are set smaller there
    //   · an emoji logo (Red Lips 💋 · Spookies 👻) is one picture, set bigger than letters
    const emoji = /\p{Extended_Pictographic}/u.test(b.logo), n = Array.from(b.logo).length;
    // how wide the letters are, in em (Lilita One: W · M · & wide, i · ! · · narrow, 한글 · 漢字 a full em)
    const wide = Array.from(b.logo).reduce((a, ch) => a + (/[WM&]/.test(ch) ? 0.9 : /[il!·.'1]/.test(ch) ? 0.36 : /[\x20-\x7e]/.test(ch) ? 0.66 : 1), 0);
    const inner = { star: 0.62, tri: 0.6 }[b.shape] || 1;
    const fs = emoji ? size * 0.52 : Math.min(size / (n > 3 ? 3.4 : 2.4), (size - 6) * 0.9 / Math.max(1, wide)) * inner;
    const logo = h("div.vb-logo.sh-" + (b.shape || "square") + (emoji ? ".emoji" : ""), { style: { "--bc": b.color, "--bi": b.ink, width: size + "px", height: size + "px", fontSize: Math.max(emoji ? 9 : 5, fs) + "px" }, title: b.name }, h("span", b.logo));
    if (b.id !== "ppori") return logo;
    const wand = h("i.vb-wand", { style: { width: size * 0.42 + "px", height: size + "px" } });
    wand.innerHTML = WAND;
    return h("div.vb-logo-wrap", logo, wand);
}
const ratingBand = m => { const r = rateOf(m); return h("div.vc-band", { style: { background: r.color, color: r.ink } }, `${r.name} · ${r.age === 0 ? "모든 연령 관람가" : D.AGE_ORDER[r.age] + " 이상 관람가"}`); };

// ---------------------------------------------------------------- 🎞️ a still: a scene with full-body players
//   s: { bg, props, cap, who: [{ r, expr, pose, hold }] } · o: { hgt (px), cap: show the caption }
export function still(m, s, { hgt = 60, cap = false, cls = "", narrow = false } = {}) {
    const who = (s?.who || []).map(norm).map(w => ({ w, c: D.castOf(m, w.r) })).filter(x => x.c).slice(0, 4);
    // narrow: a thin still (the side column) — the figures shrink so everyone still fits across
    const k = narrow ? (who.length > 2 ? 0.5 : who.length > 1 ? 0.72 : 1) : 1;
    const size = Math.round(hgt * k * (who.length > 3 ? 0.62 : who.length > 2 ? 0.86 : 0.94));
    return h("div.vstill.bg-" + (s?.bg || "street") + (cls ? "." + cls : "") + (who.length > 3 ? ".n4" : ""), { style: { height: hgt + "px" } },
        (s?.props || []).length ? h("span.vstill-prop", s.props[0]) : null,
        s?.fx === "steam" ? h("div.vstill-steam", Array.from({ length: 5 }, (_, i) => h("i", { style: { "--x": (8 + i * 21) + "%" } }))) : null,
        h("div.vstill-row", who.map(({ w, c }) => figure(c, { ...w, size, mosaic: !!s.mosaic }))),
        cap && s?.cap ? h("small.vstill-cap", s.cap) : null);
}
// the stills a cover uses: the cover's own (cover.back.stills) or the first scenes of the film
export function coverStills(m, n) {
    const own = (m.cover?.back?.stills || []).filter(s => s?.who?.length);
    if (own.length) return own.slice(0, n);
    return (m.script || []).filter(p => p.k === "scene" && (p.who || []).length).slice(0, n).map(sc => ({
        bg: sc.bg, props: (sc.props || []).slice(0, 1), cap: String(sc.lines?.[0]?.[1] || "").slice(0, 16),
        who: (sc.who || []).slice(0, 3).map(r => {
            const line = (sc.lines || []).find(l => D.castOf(m, l[0])?.role === r);
            const meta = { ...(sc.cast?.[r] || {}), ...(line?.[2] || {}) };
            return { r, expr: meta.expr || (line ? D.lineMood(line[1]) : "happy"), pose: meta.pose, hold: meta.hold };
        })
    }));
}

// ---------------------------------------------------------------- 중간표지 (spine)
// how wide a title is in "em" (Korean 1 · Latin / digits .6 · space .45) — the font is sized so the title fits in one line
const ems = t => Array.from(String(t || "")).reduce((a, ch) => a + (ch === " " ? 0.45 : /[\x21-\x7e]/.test(ch) ? 0.62 : 1), 0) || 1;
const fit = (len, room, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(room / len)));
export function spine(m, { onclick = null, small = false } = {}) {
    if (m.cover?.whole) return wholeSpine(m, m.cover.whole, small, onclick);
    const b = brandOf(m), S = D.brandStyle(b.id), r = rateOf(m);
    const SP = m.cover?.spine || {};
    // (a still the movie draws itself — SP.still as an object — shows even where the brand has none)
    const showStill = !small && ((S.still !== "none" && SP.still !== false) || !!SP.picStill || !!SP.orb || (!!SP.still && typeof SP.still === "object") || !!SP.stillPool), showBand = S.band && SP.band !== false;
    // room for the big title (px along the spine)
    // sub: the movie can put the English title "side" (small, sideways beside the Korean title) instead of the brand's way
    const artOnly = !!(SP.glyphs || SP.art || SP.picTitles || SP.titlePic || SP.goldTitle || SP.neonTitle || SP.rolf || SP.garden || SP.ghost);   // the title art alone on the spine: no English title
    const subMode = artOnly ? null : SP.sub || S.sub;
    // roomAdd: px more for the big title (a short picture still leaves room to spare)
    const room = small ? 104 : (SP.roomAdd || 0) + 300 - (SP.noLogo ? 14 : 52) - (showBand ? 18 : 0) - (showStill ? 64 : 0) - 40 - (subMode === "en" || subMode === "row" ? 22 : 0) - 18;
    // 구름 글씨 (font "cloud"): every letter puffed up and tilted a little its own way, so the title floats and sways
    const cloudy = t => Array.from(t).map((ch, i) => h("i.cl", { style: { "--r": [-9, 7, -4, 10, -7, 5][i % 6] + "deg", "--y": [0, -3, 2, -2, 3, -1][i % 6] + "px" } }, ch));
    const vKo = (t, fs, cls = "") => h("span.vs-v.vs-ko" + cls, { style: { fontSize: fs + "px" } }, SP.font === "cloud" && !cls ? cloudy(t) : SP.font === "toon" && !cls ? toon(t) : SP.font === "wobble" && !cls ? wobble(t) : t);
    const vEn = (t, fs, cls = "") => h("span.vs-v.vs-en-big" + cls, { style: { fontSize: fs + "px" } }, t);
    let title;
    // a movie can ask for its own spine: main "en" (the English title big) with sub "ko" (the Korean title small, sideways beside it)
    // picTitles: { src, size, en: box, ko: box } — the vertical titles cut out of the poster: the English title big, the Korean title small beside it
    if (SP.picTitles) {
        const T = SP.picTitles, room2 = room + 40;
        title = h("div.vs-title.t-pics", cropEl("i.vs-pict.en", T.src, T.en, { height: room2 + "px", aspectRatio: ratio(T.size, T.en) }),
            cropEl("i.vs-pict.ko", T.src, T.ko, { height: Math.round(room2 * (small ? 0.5 : 0.56)) + "px", aspectRatio: ratio(T.size, T.ko) }));
    } else if (SP.titlePic) {
        // titlePic: { src, size, box } — the movie's own vertical Korean title, cut out of its cover picture as one tall strip
        const T = SP.titlePic, room2 = room + (small ? 40 : 22);
        title = h("div.vs-title.t-pics", cropEl("i.vs-pict.ko1", T.src, T.box, { height: room2 + "px", aspectRatio: ratio(T.size, T.box) }));
    } else if (SP.neonTitle) {
        // neonTitle: "熱情男女" — the 漢字 title as a glowing red neon sign, one letter under another · the Korean title small beside it, one yellow dot a letter
        const chars = Array.from(SP.neonTitle), fs = Math.min(small ? 20 : 42, Math.floor((room + (small ? 0 : 20)) / chars.length / 1.08));
        title = h("div.vs-title.t-neonhj", h("div.vs-nhj", { style: { fontSize: fs + "px" } }, chars.map((ch, i) => h("i", { style: { "--d": (i * 0.7).toFixed(1) + "s" } }, ch))),
            h("div.vs-kdots", Array.from(m.ko).map(ch => h("i", ch))));
    } else if (SP.goldTitle) {
        // goldTitle: the Korean title in a moody, sultry gold lettering (brushed serif · gold gradient · a warm glow), one letter under another
        const n = Array.from(m.ko).length, room2 = room + (small ? 40 : 22), fs = Math.min(small ? 22 : 40, Math.floor(room2 / n / 1.02));
        title = h("div.vs-title.t-gold", h("span.vs-gold", { style: { fontSize: fs + "px" } }, Array.from(m.ko).map((ch, i) => h("i", { style: { "--r": [-3, 2, -2, 3, -1, 2][i % 6] + "deg" } }, ch))));
    } else if (SP.rolf) {
        // rolf: the English title big, one typewriter letter under another, blood running off each · the Korean title small beside it
        const L = Array.from(m.en.toUpperCase()), fs = Math.min(small ? 20 : 44, Math.floor((room + (small ? 30 : 50)) / L.length / 1.12));
        title = h("div.vs-title.t-rolf", h("span.vs-rf-en", { style: { fontSize: fs + "px" } }, L.map((ch, i) => h("i", ch, h("u", { style: { "--l": (28 + i * 23) % 70 + 15 + "%", "--h": [9, 15, 7, 12][i % 4] + "px" } })))),
            h("span.vs-v.vs-rf-ko", { style: { fontSize: (small ? 7 : 10) + "px" } }, m.ko));
    } else if (SP.garden) {
        // garden: the Korean title big down the spine in old handwriting · the English title small under it in a classic serif
        const n = Array.from(m.ko).length, fs = Math.min(small ? 24 : 46, Math.floor((room - (small ? 20 : 40)) / n / 1.05));
        title = h("div.vs-title.t-garden", h("span.vs-v.vs-gd-ko", { style: { fontSize: fs + "px" } }, m.ko), h("span.vs-v.vs-gd-en", { style: { fontSize: (small ? 8 : 12) + "px" } }, m.en));
    } else if (SP.ghost) {
        // ghost: the English title big down the spine, pink, in lyrical Gowun Batang · the Korean title small on its left in Nanum Gothic
        const enFs = Math.min(small ? 18 : 30, Math.floor((room + (small ? 20 : 30)) / ems(m.en)));
        title = h("div.vs-title.t-ghost", h("span.vs-v.vs-gl-ko", { style: { fontSize: (small ? 7 : 10) + "px" } }, m.ko), h("span.vs-v.vs-gl-en", { style: { fontSize: enFs + "px" } }, m.en));
    } else
    if ((SP.main || S.main) === "en" && !artOnly) {
        const enFs = fit(ems(m.en), room, 8, small ? 16 : 22);
        title = h("div.vs-title.t-en", vEn(m.en, enFs), subMode === "ko" ? vKo(m.ko, fit(ems(m.ko), room * 0.8, 7, small ? 9 : 11), ".sub") : null);
    } else if (SP.art) {
        // art: the movie's own tall title art (letters already stacked top to bottom, clear ground) filling the spine
        const room2 = room + (SP.moonHand && !small ? 0 : 40);
        title = h("div.vs-title.t-art", h("img", { src: SP.art, alt: m.ko, draggable: "false", style: { maxHeight: room2 + "px" } }));
    } else if (SP.glyphs) {
        // glyphs: the letters of the movie's own title art, cut out one by one and stacked down the spine
        const G = SP.glyphs, room2 = room + (SP.moonHand && !small ? 0 : 40), each = Math.floor(room2 / G.boxes.length);
        // bullets: [[x%, y%]] — bullet holes punched through the letters here and there
        title = h("div.vs-title.t-glyphs" + (SP.bullets ? ".shot" : ""), G.boxes.map(bx => cropEl("i.vs-glyph", G.src, bx, { height: each + "px", aspectRatio: ratio(G.size, bx) })),
            (SP.bullets || []).map(([x, y], i) => h("i.vs-bullet", { style: { left: x + "%", top: y + "%", "--r": (i * 67) % 360 + "deg", "--s": [1, 0.8, 1.1, 0.9, 1][i % 5] } })));
    } else if (SP.img) title = h("div.vs-title.t-img" + (SP.contain ? ".contain" : ""), h("img", { src: SP.img, alt: m.ko, draggable: "false", style: { maxHeight: room + "px" } }));   // the movie's own title art
    // koColor / enColor: the Korean title / the English title (sideways beside it) in the movie's own colours
    else title = h("div.vs-title.t-ko" + (SP.koColor ? ".kc" : "") + (SP.enColor ? ".ec" : ""), { style: { ...(SP.koColor ? { "--ko": SP.koColor } : {}), ...(SP.enColor ? { "--en": SP.enColor } : {}) } }, vKo(m.ko, fit(ems(m.ko), room, 9, small ? 16 : 24)), subMode === "side" && !small ? h("span.vs-v.vs-en-side", m.en) : null);
    const sub = subMode === "en" ? h("div.vs-sub.vs-en", SP.enFs && !small ? { style: { fontSize: SP.enFs + "px", fontWeight: 800 } } : null, SP.enText || m.en)   // enText: a shorter English title on the spine · enFs: its size
        : subMode === "row" ? h("div.vs-sub.vs-row", { style: { fontSize: fit(ems(m.ko), small ? 40 : 64, 5, 11) + "px" } }, m.ko) : null;
    // stillPool: a few stills — one picked at random each time the spine is drawn
    const stillSpec = (SP.stillPool ? SP.stillPool[Math.floor(Math.random() * SP.stillPool.length)] : null) || m.cover?.spine?.still || coverStills(m, 1)[0] || (leads(m)[0] ? { bg: "street", who: [spec(leads(m)[0])] } : null);
    return h("button.vhs-spine.vt-" + b.id + (small ? ".small" : "") + (m.bw ? ".bw" : "") + (SP.rolf ? ".sp-rolf" : "") + (SP.garden ? ".sp-garden" : "") + ".f-" + (m.cover?.spine?.font || "bold") + ".st-" + S.still,
        { style: { "--sc": b.color, "--si": b.ink, ...(SP.bg ? { background: SP.bg, color: "#f5f5f4" } : {}) }, title: D.titleText(m), ...(onclick ? { onclick } : {}) },
        // noLogo: no studio logo / name at the top of the spine
        SP.noLogo ? h("i.vs-top.none") : h("div.vs-top", brandLogo(b, small ? 22 : 30), small ? null : h("small", SP.brandName || b.name)),
        showBand ? h("div.vs-band", { style: { background: r.color, color: r.ink } }, small ? r.name.replace(/띠$/, "") : r.name) : null,
        // font "plain": the titles sit on a plain label (black, ordinary letters)
        SP.font === "plain" ? h("div.vs-label", title, sub) : [title, sub],
        // moonHand: instead of a still — the werewolf's hand (cut out of a cover picture) against a full moon
        SP.moonHand ? (small ? null : h("div.vs-moonhand", h("i.vs-moon"), cropEl("i.vs-hand", SP.moonHand.src, SP.moonHand.box)))
            // orb: { src, bg } — a round still: the movie's own cut-out picture (src, clear ground) over a set picture (bg)
            : SP.orb ? (small ? null : h("div.vs-still.pic", h("i.vs-orb", { style: { backgroundImage: `url("${SP.orb.src}"), url("${SP.orb.bg}")` } })))
            // picStill: { src, size, box } — the still is a part of the cover picture (e.g. its oval photo), as it is
            : showStill && SP.picStill ? h("div.vs-still.pic", cropEl("i.vs-picstill" + (SP.picStill.round ? ".round" : ""), SP.picStill.src, SP.picStill.box, { aspectRatio: ratio(SP.picStill.size, SP.picStill.box) }))
            : showStill && stillSpec ? h("div.vs-still", still(m, stillSpec, { hgt: 58 })) : null,
        // bandFoot: only the 띠 at the very foot of the spine (instead of the VHS mark)
        SP.bandFoot ? h("div.vs-band.foot", { style: { background: r.color, color: r.ink } }, small ? r.name.replace(/띠$/, "") : r.name)
            : h("div.vs-foot", h("div.vs-vhs", "VHS")));   // (no ★ on the covers)
}
// ✂️ a part of a picture: box [x0, y0, x1, y1] (0~1 of the picture) drawn over the whole element (CSS background · no image files to cut)
export const cropStyle = (src, [x0, y0, x1, y1]) => { const w = x1 - x0, hh = y1 - y0; return { backgroundImage: `url("${src}")`, backgroundSize: `${100 / w}% ${100 / hh}%`, backgroundPosition: `${w >= 1 ? 0 : x0 / (1 - w) * 100}% ${hh >= 1 ? 0 : y0 / (1 - hh) * 100}%`, backgroundRepeat: "no-repeat" }; };
const cropEl = (tag, src, box, extra = {}) => h(tag, { style: { ...cropStyle(src, box), ...extra } });
const ratio = (size, b) => `${((b[2] - b[0]) * size[0]).toFixed(1)} / ${((b[3] - b[1]) * size[1]).toFixed(1)}`;
// 📷 cover.whole: the whole box is one picture (뒷표지 | 중간표지 | 앞표지 side by side) — each side shows its own part
//   { src, back, spine, front: boxes · patch: [{ at: box on the spine, from: box of the picture }] — painted over (e.g. the ★ printed on it) }
function wholeSpine(m, W, small, onclick) {
    return h("button.vhs-spine.photo" + (small ? ".small" : ""), { style: cropStyle(W.src, W.spine), title: D.titleText(m), ...(onclick ? { onclick } : {}) },
        (W.patch || []).map(p => cropEl("i.vs-patch", W.src, p.from, { left: (p.at[0] * 100) + "%", top: (p.at[1] * 100) + "%", width: ((p.at[2] - p.at[0]) * 100) + "%", height: ((p.at[3] - p.at[1]) * 100) + "%" })));
}
// 🩹 cover.whole.fix: [{ at, from, text?, fs?, color?, x?, font? }] — all boxes in picture coordinates (0~1 of the whole picture)
//   paints a clean bit of the picture (from) over a printed mistake (at) · text: the corrected words written on it (fs: font size in picture px · x: left inset in px)
//   the text is an SVG so it scales with the cover at any size
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function fixes(W, side) {
    const [sx0, sy0, sx1, sy1] = side, sw = sx1 - sx0, sh = sy1 - sy0, [PW, PH] = W.size || [1000, 1000];
    return (W.fix || []).filter(f => f.at[0] >= sx0 - 1e-6 && f.at[2] <= sx1 + 1e-6).map(f => {
        const el = cropEl("i.vc-fix", W.src, f.from, { left: ((f.at[0] - sx0) / sw * 100) + "%", top: ((f.at[1] - sy0) / sh * 100) + "%", width: ((f.at[2] - f.at[0]) / sw * 100) + "%", height: ((f.at[3] - f.at[1]) / sh * 100) + "%" });
        if (f.text) {
            const w = (f.at[2] - f.at[0]) * PW, hh = (f.at[3] - f.at[1]) * PH, fs = f.fs || hh * 0.7;
            el.innerHTML = `<svg viewBox="0 0 ${w.toFixed(1)} ${hh.toFixed(1)}" preserveAspectRatio="none"><text x="${f.x ?? 4}" y="${(hh / 2).toFixed(1)}" dominant-baseline="central" font-size="${fs}" fill="${f.color || "#f5ede4"}" font-family="${f.font || "'Noto Sans KR', sans-serif"}" font-weight="${f.weight || 500}"${f.tw ? ` textLength="${f.tw}" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(f.text)}</text></svg>`;
        }
        return el;
    });
}

// ---------------------------------------------------------------- 앞표지 layouts
const F = (m, s, size, extra = {}) => { const w = norm(s), c = D.castOf(m, w.r); return c ? figure(c, { ...w, ...extra, size }) : null; };
const FRONT = {
    lineup: m => {
        const L = leads(m), Sp = sups(m), row = [...Sp.slice(0, 1), ...L, ...Sp.slice(1, 3)].slice(0, 5);
        return h("div.vf-art.va-lineup", h("div.va-row", row.map(c => F(m, spec(c, { expr: c.part === "lead" ? "excited" : "smug", pose: c.part === "lead" ? "wave" : "hips" }), c.part === "lead" ? 118 : 86))));
    },
    hero: m => h("div.vf-art.va-hero", leads(m)[0] ? F(m, spec(leads(m)[0], { expr: "cool", pose: "hips" }), 172) : null,
        h("div.va-minis", [...leads(m).slice(1), ...sups(m)].slice(0, 4).map(c => F(m, spec(c), 54)))),
    duo: m => { const [a, b] = [...leads(m), ...sups(m)]; return h("div.vf-art.va-duo", a ? F(m, spec(a, { expr: "love", pose: "point" }), 128) : null, h("i.va-mid"), b ? h("div.va-flip", F(m, spec(b, { expr: "shy", pose: "point" }), 128)) : null); },
    still: m => h("div.vf-art.va-still", coverStills(m, 1)[0] ? still(m, coverStills(m, 1)[0], { hgt: 176, cls: "full" }) : null),
    spotlight: m => h("div.vf-art.va-spot", h("div.va-back", [...sups(m), ...extras(m)].slice(0, 3).map(c => F(m, spec(c, { expr: "evil" }), 78, { upper: true }))),
        leads(m)[0] ? h("div.va-lit", F(m, spec(leads(m)[0], { expr: "scared", pose: "shrug" }), 140)) : null),
    stage: m => h("div.vf-art.va-stage", h("i.va-curtain.l"), h("i.va-curtain.r"), h("div.va-row", [...leads(m), ...sups(m)].slice(0, 4).map(c => F(m, spec(c, { expr: "excited", pose: "both" }), c.part === "lead" ? 96 : 74)))),
    pyramid: m => { const all = [...leads(m), ...sups(m), ...extras(m)]; return h("div.vf-art.va-pyr", h("div.va-row.t", all.slice(0, 1).map(c => F(m, spec(c, { expr: "excited", pose: "both" }), 84))), h("div.va-row.mid", all.slice(1, 3).map(c => F(m, spec(c, { pose: "wave" }), 70))), h("div.va-row.low", all.slice(3, 6).map(c => F(m, spec(c), 58)))); },
    frame: m => h("div.vf-art.va-frame", h("div.va-pic", leads(m)[0] ? F(m, spec(leads(m)[0], { expr: "blank" }), 124) : null), h("div.va-minis", sups(m).slice(0, 3).map(c => F(m, spec(c), 42, { upper: true })))),
    panels: m => h("div.vf-art.va-panels", [...leads(m), ...sups(m)].slice(0, 3).map((c, i) => h("div.va-panel.bg-" + ["street", "home", "office"][i], F(m, spec(c, { expr: ["shock", "dizzy", "tongue"][i], pose: ["shrug", "both", "point"][i] }), 92)))),
    split: m => { const a = leads(m)[0], b = sups(m)[0] || leads(m)[1]; return h("div.vf-art.va-split", h("div.va-half.a", a ? F(m, spec(a, { expr: "angry", pose: "point" }), 140) : null), h("div.va-half.b", b ? h("div.va-flip", F(m, spec(b, { expr: "evil", pose: "point" }), 140)) : null)); },
    // picture: the movie's own picture fills the front from the top (whole width) and melts into the background
    //   under it, where the Korean title sits a little over its foot (FR.picture: src · FR.picPos: background-position)
    picture: (m, FR) => h("div.vf-art.va-picture", h("i.va-pic", { style: { backgroundImage: `url("${FR.picture}")`, ...(FR.picPos ? { backgroundPosition: FR.picPos } : {}) } })),
    // 복덩이 사기단: the leads on a bed of money bundles · the others burst out of the money (face and chest only)
    "money-burst": (m, FR) => h("div.vf-art.va-money",
        h("div.va-burst", (FR.back || []).map(s => h("div.va-burster", F(m, s, 118, { upper: true }), h("i.va-pile")))),
        h("div.va-bed"),
        h("div.va-row.main", (FR.main || leads(m).map(c => spec(c, { expr: "excited", pose: "both", hold: "money" }))).map(s => F(m, s, 92)))),
    // 말하는 초콜릿: a big rocket flies into the campus with the lead sitting on it · small figures watch from the campus
    rocket: (m, FR) => {
        const rocket = h("i.va-rocket"); rocket.innerHTML = ROCKET;
        const rider = FR.main?.[0] || (leads(m)[0] && spec(leads(m)[0], { expr: "love", pose: "wave" }));
        return h("div.vf-art.va-rocket-art.bg-campus",
            h("div.va-watch", (FR.back || []).map(s => F(m, s, 62))),
            h("div.va-ride", h("div.va-rider", rider ? F(m, rider, 100) : null), rocket));
    },
    // 앙클베리: a concert hall — spotlights on the stage, every lead gathered in two rows, the audience's heads below
    concert: (m, FR) => {
        const L = FR.main || leads(m).map(c => spec(c, { expr: "excited", pose: "both" })), cut = Math.ceil(L.length / 2);
        return h("div.vf-art.va-concert", h("i.va-beam.a"), h("i.va-beam.b"), h("i.va-beam.c"),
            h("div.va-row.back", L.slice(0, cut).map(s => F(m, s, 54))),
            h("div.va-row.front", L.slice(cut).map(s => F(m, s, 62))),
            h("i.va-crowd"));
    },
    // 늑대인간의 밤: a dark night, a huge full moon — a red eye glares through it · a wolf's silhouette below
    moon: () => { const a = h("i.va-moonart"); a.innerHTML = MOON_EYE; return h("div.vf-art.va-moon", a); },
    // 문차일드2: a forest under the full moon — a huge wolf's hand with long claws bursts out through the middle of the cover
    clawmoon: () => { const a = h("i.va-moonart"); a.innerHTML = CLAW_MOON; return h("div.vf-art.va-moon.va-clawmoon", a); },
    // 늑대인간 (Moonchild 3): the forest under the full moon, a red-eyed werewolf glaring out of the middle · two small stills tilted on both sides (FR.stills)
    wolfglare: (m, FR) => { const a = h("i.va-moonart"); a.innerHTML = WOLF_GLARE;
        return h("div.vf-art.va-moon.va-glare", a, ...(FR.stills || []).slice(0, 2).map((s, i) => h("div.va-tilt" + (i ? ".r" : ".l"), still(m, s, { hgt: 46 })))); },
    // 뉴저지의 킬러: the lead with his gun in the middle (FR.main) · a still tilted 45° on each side (FR.stills) · a red glow, a crosshair behind
    gunman: (m, FR) => h("div.vf-art.va-gunman", h("i.va-cross"),
        ...(FR.stills || []).slice(0, 2).map((s, i) => h("div.va-gtilt" + (i ? ".r" : ".l"), still(m, s, { hgt: 48 }))),
        h("div.va-gun-hero", F(m, FR.main?.[0] || (leads(m)[0] && spec(leads(m)[0], { expr: "cool", pose: "point", hold: "gun" })), 140))),
    // 헛간: night, the barn's doors ajar on the dark · the leads in front, candles lit, trembling
    barn: (m, FR) => {
        const barn = h("i.va-barnhouse"); barn.innerHTML = BARN;
        return h("div.vf-art.va-barn", barn, h("i.va-dark"),
            h("div.va-row.main", (FR.main || leads(m).map(c => spec(c, { expr: "scared", hold: "candle" }))).map(s => F(m, s, 104))),
            h("i.va-glow"));
    }
};
const BARN = `<svg viewBox="0 0 230 190" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg"><circle cx="190" cy="28" r="14" fill="#e5e5e5"/><circle cx="196" cy="24" r="12" fill="#0a0a0a"/>` +
    `<path d="M0 150Q60 140 115 146T230 142V190H0Z" fill="#262626"/>` +
    `<path d="M40 160V78L115 30L190 78V160Z" fill="#3f3f46" stroke="#111" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M30 84L115 26L200 84" fill="none" stroke="#18181b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M48 90V160M60 88V160M72 80V160M158 80V160M170 88V160M182 90V160" stroke="#27272a" stroke-width="2"/>` +
    `<rect x="102" y="52" width="26" height="20" fill="#0a0a0a" stroke="#18181b" stroke-width="3"/>` +
    `<rect x="78" y="94" width="74" height="66" fill="#000"/>` +
    `<path d="M78 94H104V160H78Z" fill="#52525b" stroke="#111" stroke-width="2.5" transform="skewY(-6) translate(0 9)"/><path d="M80 104L102 150M102 104L80 150" stroke="#27272a" stroke-width="3" transform="skewY(-6) translate(0 9)"/>` +
    `<path d="M140 94H152V160H140Z" fill="#52525b" stroke="#111" stroke-width="2.5"/>` +
    `<path d="M20 160L26 126M14 136H34M180 160L186 132M174 142H196" stroke="#18181b" stroke-width="3"/></svg>`;
const MOON_EYE = `<svg viewBox="0 0 230 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><radialGradient id="mnG" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbeb"/><stop offset=".7" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></radialGradient>` +
    `<radialGradient id="mnH" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#fde68a" stop-opacity=".45"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="eyG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fca5a5"/><stop offset=".45" stop-color="#dc2626"/><stop offset="1" stop-color="#450a0a"/></radialGradient></defs>` +
    `<rect width="230" height="190" fill="#05030f"/>` + [[18, 20], [60, 12], [200, 18], [34, 60], [214, 70], [150, 10], [96, 26], [180, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff" opacity=".8"/>`).join("") +
    `<circle cx="115" cy="78" r="86" fill="url(#mnH)"/><circle cx="115" cy="78" r="64" fill="url(#mnG)"/>` +
    `<g fill="#d9770633"><circle cx="88" cy="60" r="9"/><circle cx="140" cy="104" r="12"/><circle cx="146" cy="52" r="6"/><circle cx="92" cy="110" r="5"/></g>` +
    // the eye tearing through the moon
    `<path d="M48 80Q115 26 182 80Q115 128 48 80Z" fill="#0a0000" stroke="#7f1d1d" stroke-width="3"/>` +
    `<path d="M58 80Q115 40 172 80Q115 118 58 80Z" fill="#fef3c7"/><circle cx="115" cy="80" r="27" fill="url(#eyG)" stroke="#450a0a" stroke-width="2"/>` +
    `<ellipse cx="115" cy="80" rx="5" ry="22" fill="#0a0000"/><circle cx="106" cy="70" r="4" fill="#fff" opacity=".85"/>` +
    `<path d="M58 80Q115 40 172 80" fill="none" stroke="#450a0a" stroke-width="4"/>` +
    `<g stroke="#7f1d1d" stroke-width="2" opacity=".8"><path d="M64 70L52 58M82 58L76 44M150 58L158 44M168 70L182 58"/></g>` +
    // a wolf's silhouette on the rocks, howling
    `<path d="M0 190V170Q40 160 70 166Q100 156 130 164Q170 154 230 166V190Z" fill="#000"/>` +
    `<path d="M86 166L92 148Q86 140 90 130L84 124L90 122L98 128Q104 122 110 120L106 104L114 112L118 100L120 114Q130 118 134 130Q150 136 156 150L162 166L150 166L146 156L140 166L128 166L124 156L104 158L100 166Z" fill="#000"/>` +
    `<path d="M106 104L102 92L112 100Z" fill="#000"/></svg>`;
// the full moon over a dark forest · the cover is torn open in the middle and a furry wolf's hand reaches out, long claws first
const CLAW_MOON = `<svg viewBox="0 0 230 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><radialGradient id="cmG" cx="42%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbeb"/><stop offset=".7" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></radialGradient>` +
    `<radialGradient id="cmH" cx="50%" cy="50%" r="50%"><stop offset=".5" stop-color="#fde68a" stop-opacity=".4"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cmT" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000"/><stop offset=".75" stop-color="#1a0303"/><stop offset="1" stop-color="#450a0a"/></radialGradient>` +
    `<linearGradient id="cmC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafaf9"/><stop offset="1" stop-color="#a8a29e"/></linearGradient></defs>` +
    `<rect width="230" height="190" fill="#04030c"/>` + [[16, 18], [58, 10], [204, 16], [30, 56], [216, 64], [148, 8], [92, 20], [186, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff" opacity=".8"/>`).join("") +
    `<circle cx="115" cy="58" r="66" fill="url(#cmH)"/><circle cx="115" cy="58" r="46" fill="url(#cmG)"/>` +
    `<g fill="#d9770633"><circle cx="96" cy="44" r="7"/><circle cx="134" cy="72" r="9"/><circle cx="138" cy="38" r="5"/></g>` +
    // pine trees on both sides
    `<g fill="#020617">` + [[6, 190, 30, 70], [28, 190, 24, 96], [196, 190, 30, 66], [218, 190, 26, 92], [52, 190, 18, 120], [176, 190, 18, 118]].map(([x, y, w, t]) =>
        `<path d="M${x} ${t}L${x + w / 2} ${y}H${x - w / 2}Z"/><path d="M${x} ${t + 18}L${x + w * 0.7} ${y - 20}H${x - w * 0.7}Z"/>`).join("") + `</g>` +
    `<path d="M0 190V168Q60 158 115 164T230 160V190Z" fill="#000"/>` +
    // the torn hole in the middle of the cover
    `<path d="M62 118L72 100L66 86L84 82L88 66L104 72L114 58L124 72L140 64L146 80L164 82L160 98L174 110L162 122L170 138L152 140L148 158L132 152L120 166L108 154L92 160L90 144L70 144L76 130Z" fill="url(#cmT)"/>` +
    // torn paper flaps around the hole
    `<path d="M62 118L72 100L66 86L84 82L88 66L104 72L114 58L124 72L140 64L146 80L164 82L160 98L174 110L162 122L170 138L152 140L148 158L132 152L120 166L108 154L92 160L90 144L70 144L76 130Z" fill="none" stroke="#e7e5e4" stroke-width="3" stroke-linejoin="round"/>` +
    `<g fill="#d6d3d1" stroke="#78716c" stroke-width=".8"><path d="M66 86L84 82L76 94Z"/><path d="M140 64L146 80L134 74Z"/><path d="M170 138L152 140L160 130Z"/><path d="M92 160L90 144L100 152Z"/></g>` +
    // the furry wrist coming out of the hole · the palm open · five thick fingers reaching out
    `<path d="M96 168L92 150L84 146L94 140L92 128L104 132Q114 124 128 132L140 126L138 140L148 144L138 150L136 168Z" fill="#3b2414" stroke="#0b0603" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<g fill="none" stroke-linecap="round"><g stroke="#0b0603" stroke-width="16">` +
    `<path d="M96 112L72 84"/><path d="M106 102L94 62"/><path d="M117 98L118 56"/><path d="M128 102L140 62"/><path d="M140 120L166 104"/></g>` +
    `<g stroke="#4a2c17" stroke-width="11"><path d="M96 112L72 84"/><path d="M106 102L94 62"/><path d="M117 98L118 56"/><path d="M128 102L140 62"/><path d="M140 120L166 104"/></g>` +
    `<g stroke="#6b4226" stroke-width="2"><path d="M80 98l6 -3M98 82l6 -1M115 78h6M132 80l6 1M154 116l3 5"/></g></g>` +
    `<ellipse cx="117" cy="120" rx="27" ry="24" fill="#4a2c17" stroke="#0b0603" stroke-width="2.6"/>` +
    `<ellipse cx="117" cy="124" rx="14" ry="11" fill="#7c4a2a"/><g fill="#7c4a2a"><circle cx="99" cy="108" r="4"/><circle cx="108" cy="100" r="4"/><circle cx="120" cy="98" r="4"/><circle cx="131" cy="101" r="4"/></g>` +
    // long claws, blood on the tips
    `<g fill="url(#cmC)" stroke="#1c0f06" stroke-width="1.4" stroke-linejoin="round">` +
    `<path d="M75 81L57 62L69 86Z"/><path d="M98 61L88 36L90 63Z"/><path d="M122 56L119 29L114 56Z"/><path d="M144 63L148 36L136 61Z"/><path d="M168 108L190 92L164 100Z"/></g>` +
    `<g fill="#b91c1c"><path d="M57 62l6 4l-3 3Z"/><path d="M88 36l3 7l-3 1Z"/><path d="M119 29l1.5 8l-3 -.5Z"/><path d="M148 36l-.8 8l-3 -1Z"/><path d="M190 92l-5 6l-2 -3Z"/><circle cx="62" cy="72" r="1.4"/><circle cx="146" cy="50" r="1.4"/></g></svg>`;
// the full moon behind a dark pine forest · a werewolf's head right in the middle, glaring with glowing red eyes
const PINES = (fill) => `<g fill="${fill}">` + [[6, 190, 30, 70], [28, 190, 24, 96], [196, 190, 30, 66], [218, 190, 26, 92], [52, 190, 18, 120], [176, 190, 18, 118]].map(([x, y, w, t]) =>
    `<path d="M${x} ${t}L${x + w / 2} ${y}H${x - w / 2}Z"/><path d="M${x} ${t + 18}L${x + w * 0.7} ${y - 20}H${x - w * 0.7}Z"/>`).join("") + `</g>`;
const WOLF_GLARE = `<svg viewBox="0 0 230 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><radialGradient id="wgM" cx="42%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbeb"/><stop offset=".7" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></radialGradient>` +
    `<radialGradient id="wgH" cx="50%" cy="50%" r="50%"><stop offset=".5" stop-color="#fde68a" stop-opacity=".4"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="wgE" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fecaca"/><stop offset=".35" stop-color="#ef4444"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>` +
    `<radialGradient id="wgG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ef4444" stop-opacity=".75"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="230" height="190" fill="#04030c"/>` + [[16, 18], [58, 10], [204, 16], [30, 56], [216, 64], [148, 8], [92, 20], [186, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff" opacity=".8"/>`).join("") +
    `<circle cx="115" cy="66" r="78" fill="url(#wgH)"/><circle cx="115" cy="66" r="56" fill="url(#wgM)"/>` +
    `<g fill="#d9770633"><circle cx="92" cy="46" r="7"/><circle cx="140" cy="40" r="5"/></g>` + PINES("#020617") +
    `<path d="M0 190V170Q60 160 115 166T230 162V190Z" fill="#000"/>` +
    // the werewolf's head: ears · shaggy cheeks · a heavy brow · glowing red eyes · the muzzle, bared fangs
    `<g stroke="#0b0603" stroke-width="2.6" stroke-linejoin="round">` +
    `<path d="M76 84L64 26L106 62Z" fill="#2b1a0e"/><path d="M154 84L166 26L124 62Z" fill="#2b1a0e"/>` +
    `<path d="M78 74L70 40L96 62ZM152 74L160 40L134 62Z" fill="#7f1d1d" stroke="none"/>` +
    `<path d="M115 52Q154 52 164 92L178 100L166 108L174 122L158 124L156 140L140 148Q128 176 115 178Q102 176 90 148L74 140L72 124L56 122L64 108L52 100L66 92Q76 52 115 52Z" fill="#3b2414"/>` +
    `<path d="M115 56Q128 70 122 92L115 100L108 92Q102 70 115 56Z" fill="#4a2c17" stroke="none"/>` +
    `<path d="M96 132Q115 120 134 132L132 160Q115 176 98 160Z" fill="#6b4226"/></g>` +
    `<path d="M78 98L108 108M152 98L122 108" stroke="#000" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="96" cy="112" r="16" fill="url(#wgG)"/><circle cx="134" cy="112" r="16" fill="url(#wgG)"/>` +
    `<path d="M84 112Q96 102 108 112Q96 120 84 112Z" fill="url(#wgE)" stroke="#450a0a" stroke-width="1.4"/><path d="M122 112Q134 102 146 112Q134 120 122 112Z" fill="url(#wgE)" stroke="#450a0a" stroke-width="1.4"/>` +
    `<ellipse cx="96" cy="112" rx="1.6" ry="5" fill="#000"/><ellipse cx="134" cy="112" rx="1.6" ry="5" fill="#000"/>` +
    `<ellipse cx="115" cy="133" rx="9" ry="6" fill="#0b0603"/><circle cx="112" cy="131" r="1.6" fill="#fff" opacity=".6"/>` +
    `<path d="M100 150Q115 160 130 150" fill="#450a0a" stroke="#0b0603" stroke-width="2"/>` +
    `<path d="M103 150l3 10l3 -9M121 151l3 9l3 -10" fill="#fafaf9" stroke="#1c0f06" stroke-width="1"/>` +
    `<path d="M106 160l0 5M124 160l0 6" stroke="#b91c1c" stroke-width="1.6" stroke-linecap="round"/></svg>`;
// 뒷표지 art: a big full moon · a long-clawed wolf's hand cast over it like a black shadow
const CLAW_SHADOW = `<svg viewBox="0 0 230 190" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><radialGradient id="csM" cx="42%" cy="40%" r="62%"><stop offset="0" stop-color="#fffbeb"/><stop offset=".65" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></radialGradient>` +
    `<radialGradient id="csH" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#fde68a" stop-opacity=".35"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="115" cy="95" r="94" fill="url(#csH)"/><circle cx="115" cy="95" r="78" fill="url(#csM)"/>` +
    `<g fill="#d9770630"><circle cx="86" cy="64" r="10"/><circle cx="150" cy="120" r="14"/><circle cx="150" cy="58" r="6"/><circle cx="84" cy="128" r="6"/></g>` +
    `<g fill="#0a0503" opacity=".93">` +
    // the wrist rising from below · the palm · five long fingers ending in long hooked claws
    `<path d="M92 190L96 150Q90 136 98 128L132 128Q142 138 136 152L140 190Z"/>` +
    `<ellipse cx="116" cy="124" rx="30" ry="24"/>` +
    `<g stroke="#0a0503" stroke-width="12" stroke-linecap="round" fill="none"><path d="M92 118L66 86"/><path d="M104 104L94 60"/><path d="M117 100L118 52"/><path d="M130 104L142 60"/><path d="M142 126L170 110"/></g>` +
    `<path d="M68 90Q50 72 40 50Q58 66 72 82Z"/><path d="M96 64Q88 38 92 14Q100 38 100 62Z"/><path d="M120 56Q122 30 132 8Q130 34 124 56Z"/><path d="M144 64Q154 40 170 22Q160 46 148 66Z"/><path d="M168 106Q186 92 206 90Q188 102 172 114Z"/>` +
    `<path d="M70 116l-8 -2l7 -4ZM160 140l8 2l-7 4ZM98 150l-6 4l2 -7Z"/></g>` +
    `<g fill="#7f1d1d"><circle cx="40" cy="50" r="1.6"/><circle cx="92" cy="14" r="1.6"/><circle cx="132" cy="8" r="1.6"/></g></svg>`;
const BACK_ART = { clawshadow: CLAW_SHADOW };
// 🏛️ 모델아카데미: the academy at night — a deep violet sky, a full moon, stars · a grand military-academy hall with a tower on each side,
//   columns and warm lit windows · lamp posts glowing on the forecourt (the middle is left dark: the cover picture sits there)
const ACADEMY_NIGHT = `<svg viewBox="0 0 230 284" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><linearGradient id="anS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1f"/><stop offset=".55" stop-color="#1b1440"/><stop offset="1" stop-color="#3a1f4d"/></linearGradient>` +
    `<radialGradient id="anM" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbeb"/><stop offset=".75" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></radialGradient>` +
    `<radialGradient id="anG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fde68a" stop-opacity=".5"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="anB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2547"/><stop offset="1" stop-color="#141026"/></linearGradient>` +
    `<radialGradient id="anL" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fcd34d" stop-opacity=".8"/><stop offset="1" stop-color="#fcd34d" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="230" height="284" fill="url(#anS)"/>` +
    [[8, 14], [30, 34], [18, 70], [44, 8], [196, 12], [214, 40], [204, 76], [184, 30], [10, 110], [222, 104], [36, 56], [192, 56]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.8 : 1.2}" fill="#fff" opacity="${i % 2 ? 0.6 : 0.9}"/>`).join("") +
    `<circle cx="26" cy="36" r="26" fill="url(#anG)"/><circle cx="26" cy="36" r="13" fill="url(#anM)"/><g fill="#f59e0b33"><circle cx="22" cy="32" r="3"/><circle cx="30" cy="41" r="2.4"/></g>` +
    // the two towers (pointed roofs, a flag on each) and the long hall between them
    `<g fill="url(#anB)" stroke="#0b0918" stroke-width="1.2">` +
    `<path d="M0 150H230V244H0Z"/>` +
    `<path d="M4 92H46V244H4Z"/><path d="M184 92H226V244H184Z"/>` +
    `<path d="M0 92L25 52L50 92Z" fill="#3b1d4a"/><path d="M180 92L205 52L230 92Z" fill="#3b1d4a"/>` +
    `<path d="M0 150L115 112L230 150Z" fill="#2e1a45"/></g>` +
    `<path d="M25 52V38M205 52V38" stroke="#d4a017" stroke-width="1.2"/><path d="M25 38h10l-3 3l3 3h-10ZM205 38h-10l3 3l-3 3h10Z" fill="#be123c"/>` +
    // gold trim · columns along the hall · lit windows (warm, a few dark)
    `<path d="M0 150H230M4 92H46M184 92H226" stroke="#d4a017" stroke-width="1.4" opacity=".8"/>` +
    `<g fill="#3f3866" stroke="#0b0918" stroke-width=".8">` + [52, 66, 80, 150, 164, 178].map(x => `<rect x="${x}" y="156" width="6" height="84"/>`).join("") + `</g>` +
    `<g>` + [[14, 104], [32, 104], [14, 128], [32, 128], [14, 160], [32, 160], [14, 190], [32, 190], [192, 104], [210, 104], [192, 128], [210, 128], [192, 160], [210, 160], [192, 190], [210, 190]]
        .map(([x, y], i) => `<rect x="${x - 4}" y="${y}" width="8" height="13" rx="4" fill="${[3, 9, 12].includes(i) ? "#1e1b3a" : "#fbbf24"}" opacity="${[3, 9, 12].includes(i) ? 1 : 0.85}"/>`).join("") + `</g>` +
    `<g fill="#fbbf24" opacity=".55">` + [59, 73, 157, 171].map(x => `<rect x="${x + 1}" y="170" width="4" height="22" rx="2"/>`).join("") + `</g>` +
    // the forecourt: stone steps, lamp posts glowing
    `<path d="M0 240H230V284H0Z" fill="#100c1f"/><path d="M0 240H230M0 248H230M0 256H230" stroke="#2a2547" stroke-width="1"/>` +
    [16, 214].map(x => `<circle cx="${x}" cy="214" r="16" fill="url(#anL)"/><path d="M${x} 214V252" stroke="#111" stroke-width="2.4"/><circle cx="${x}" cy="213" r="3.6" fill="#fde68a"/>`).join("") +
    `</svg>`;
const FRONT_SETS = { academy: ACADEMY_NIGHT };
const ROCKET = `<svg viewBox="0 0 220 110" xmlns="http://www.w3.org/2000/svg"><path d="M10 55Q-6 40 6 30L34 44Q20 55 34 66L6 80Q-6 70 10 55Z" fill="#f97316"/><path d="M0 55Q14 46 30 50V60Q14 64 0 55Z" fill="#fde047"/>` +
    `<path d="M30 34H150Q204 34 216 55Q204 76 150 76H30Z" fill="#f8fafc" stroke="#1e1b4b" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M150 34Q204 34 216 55Q204 76 150 76Q162 55 150 34Z" fill="#ec4899" stroke="#1e1b4b" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M60 34L40 8H76L96 34ZM60 76L40 102H76L96 76Z" fill="#ec4899" stroke="#1e1b4b" stroke-width="4" stroke-linejoin="round"/>` +
    `<circle cx="118" cy="55" r="11" fill="#7dd3fc" stroke="#1e1b4b" stroke-width="4"/><path d="M84 46h14M84 64h14" stroke="#ec4899" stroke-width="4" stroke-linecap="round"/></svg>`;
// 🔌 사라: cords tangled over a dark wall (behind the front and back covers)
const SR_WIRES = `<svg viewBox="0 0 230 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke-linecap="round" stroke-width="4">` +
    `<path d="M-10 40C60 10 80 110 140 70S220 20 240 60" stroke="#1f2937"/><path d="M-10 120C40 150 90 80 130 110S200 190 240 160" stroke="#3f1d1d"/>` +
    `<path d="M20 310C40 240 120 270 140 220S200 150 240 200" stroke="#27272a"/><path d="M180 -10C160 60 230 90 190 140S120 200 160 310" stroke="#422006"/>` +
    `<path d="M-10 230C50 200 70 260 110 240" stroke="#1e293b"/></g>` +
    `<g stroke="#fbbf24" stroke-width="1.4" stroke-linecap="round"><path d="M110 240l6 -5M110 240l7 3M110 240l2 7"/></g></svg>`;
// 사라 앞표지: electric bolts spreading out from the doll in the middle (a still picture — no animation)
const SR_BOLTS = ["M100 75L82 60L88 55L66 42L72 36L40 18L30 6", "M100 75L96 55L104 50L98 28L106 22L100 0", "M100 75L118 58L112 54L136 40L130 34L165 12L180 2",
    "M100 75L125 72L122 64L150 70L148 62L200 66", "M100 75L120 88L114 94L140 104L134 112L175 140", "M100 75L104 96L96 100L102 120L94 126L98 140",
    "M100 75L80 90L86 96L60 106L66 114L25 140", "M100 75L75 78L78 86L50 80L52 88L0 84",
    "M66 42L52 46L44 38", "M136 40L150 44L158 34", "M140 104L158 100L166 110", "M60 106L44 100L34 108", "M150 70L164 82", "M50 80L36 70"].map(d => `<path d="${d}"/>`).join("");
const SR_BURST = `<svg viewBox="0 0 200 140" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke-linejoin="round" stroke-linecap="round">` +
    `<g stroke="#0ea5e9" stroke-width="5" opacity=".35">${SR_BOLTS}</g><g stroke="#7dd3fc" stroke-width="2.6" opacity=".8">${SR_BOLTS}</g><g stroke="#fefce8" stroke-width="1">${SR_BOLTS}</g></g></svg>`;
export function front(m) {
    if (m.cover?.whole) return h("div.vhs-front.photo", { style: cropStyle(m.cover.whole.src, m.cover.whole.front) }, fixes(m.cover.whole, m.cover.whole.front));
    const b = brandOf(m), S = D.brandStyle(b.id), FR = m.cover?.front || {}, layout = FRONT[FR.layout] ? FR.layout : S.front;
    // FR.poster: { src, size, logo, cast, patch } — the whole poster (letterboxed, nothing cut off) · the studio logo top-left · the actors' names top-right (names only)
    //   patch: [{ at, from }] — boxes (0~1 of the poster): a clean bit of the poster (from) painted over something printed on it (at), with soft edges
    if (FR.poster) { const P = FR.poster; return h("div.vhs-front.l-poster", { style: { "--fb": FR.bg || "#140606" } },
        h("div.vf-poster", { style: { backgroundImage: `url("${P.src}")`, ...(P.size ? { aspectRatio: `${P.size[0]} / ${P.size[1]}` } : {}) } },
            //   (from left out: the same spot, blurred — filter: a CSS filter · grain: film grain over it, 0~1 · bg: the colour under the blur · fade: "left" / "right" = only that side fades into the poster)
            (P.patch || []).map(p => h("i.vf-patch" + (p.fade ? ".fade-" + p.fade : ""), { style: { ...(p.bg ? { background: p.bg } : {}), left: (p.at[0] * 100) + "%", top: (p.at[1] * 100) + "%", width: ((p.at[2] - p.at[0]) * 100) + "%", height: ((p.at[3] - p.at[1]) * 100) + "%" } },
                cropEl("i.vf-patch-in", P.src, p.from || p.at, p.filter ? { filter: p.filter } : {}), p.grain ? h("i.vf-grain", { style: { opacity: p.grain } }) : null))),
        P.logo !== false ? h("div.vf-plogo", brandLogo(b, 24)) : null,
        P.cast !== false ? h("div.vf-pcast", (P.names || m.cast.filter(c => c.part !== "extra").map(c => c.ko)).map(n => h("span", n))) : null,
        ratingBand(m)); }
    // FR.rolf: { left, right, imp } — 악마의 요정 롤프: a black night · the logo · the Korean title small and the English title big, both typewritten,
    //   the English one running with blood · Rolf in the middle casting a spell at his crystal ball · two girls on either side, wrapped in spirits
    //   · 제작년월일 (no still · no cast names · no plot · no promo)
    if (FR.rolf) { const R = FR.rolf;
        const date = String(m.date || "").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`);
        const ghosts = k => h("div.vf-rf-ghosts", [0, 1, 2, 3].map(i => h("i.vf-rf-ghost.g" + i, { style: { "--d": (i * 0.9) + "s" } })));
        return h("div.vhs-front.l-rolf",
            h("div.vf-rf-head", brandLogo(b, 24), h("small", b.name)),
            h("div.vf-rf-ko", m.ko),
            h("div.vf-rf-en", Array.from(m.en.toUpperCase()).map((ch, i) => h("i", ch, h("u", { style: { "--l": (30 + i * 19) % 60 + 20 + "%", "--h": [16, 9, 22, 12][i % 4] + "px", "--d": (i * 0.6) + "s" } })))),
            h("div.vf-rf-art", h("i.vf-rf-moon"),
                h("div.vf-rf-side.l", ghosts(), F(m, { r: R.left, expr: "scared", pose: "both" }, 76)),
                h("div.vf-rf-mid", h("i.vf-rf-spell"), F(m, { r: R.imp, expr: "evil", pose: "point" }, 96), h("i.vf-rf-orb")),
                h("div.vf-rf-side.r", ghosts(), F(m, { r: R.right, expr: "scared", pose: "both", gen: { glasses: -1 } }, 76))),
            h("div.vf-rf-date", date),
            ratingBand(m)); }
    // FR.garden: { center, left, right, badge } — 정원: the promo line on top (myeongjo) · the vegetable garden (peppers · strawberries · cucumbers · potatoes)
    //   · the center actor big, holding the dinner · three smaller on each side · the Korean title big + the English title small at the foot
    //   · a gold star badge clear of everyone (no logo)
    // FR.geo: { left, right, still } — 사랑의 공식: the logo · the Korean title big across + the English title small · the math matrix,
    //   the two leads facing each other with a love current running between them · 1 still · 주연 · 제작년월일 (no plot · no promo)
    // FR.ghost: { src, promo, still } — 유령들의사랑: the movie's own picture (its titles printed on it) filling the front · the logo top-left
    //   · the promo line under "Ghost Love", every letter its own rainbow colour (Dotum) · a still tilted 45° under 부야 (no cast · no plot)
    if (FR.ghost) { const G = FR.ghost, RB = ["#ff4d6d", "#ff9f1c", "#ffe14d", "#4ade80", "#38bdf8", "#818cf8", "#c084fc"];
        let k = 0;
        return h("div.vhs-front.l-ghost", { style: { backgroundImage: `url("${G.src}")` } },
            h("div.vf-gl-logo", brandLogo(b, 24), h("small", b.name)),
            h("p.vf-gl-promo", Array.from(G.promo || m.tagline || "").map(ch => /[/.!\s]/.test(ch) ? h("i.p", ch) : h("i", { style: { color: RB[k++ % RB.length] } }, ch))),
            G.still ? h("div.vf-gl-still", still(m, G.still, { hgt: 44 })) : null,
            ratingBand(m)); }
    if (FR.geo) { const G = FR.geo;
        const date = String(m.date || "").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`);
        const SY = ["∑", "π", "∞", "√", "∫", "≠", "θ", "♡", "□", "○", "1", "0", "x²", "∆"];
        return h("div.vhs-front.l-geo",
            h("div.vf-ge-head", brandLogo(b, 24), h("small", b.name)),
            h("div.vf-ge-titles", h("b", m.ko), h("small", m.en)),
            h("div.vf-ge-art",
                h("div.vf-ge-rain", Array.from({ length: 11 }, (_, i) => h("i", { style: { "--x": (i * 9.2 + 2) + "%" } }, Array.from({ length: 9 }, (_, k) => SY[(i * 5 + k * 3) % SY.length]).join("\n")))),
                h("div.vf-ge-pair", h("div.vf-ge-fig.l", F(m, { r: G.left, expr: "love", pose: "point" }, 74)),
                    h("i.vf-ge-current", h("i.z"), h("i.hrt", "💗")),
                    h("div.vf-ge-fig.r", F(m, { r: G.right, expr: "love", pose: "wave" }, 74)))),
            h("div.vf-ge-foot", G.still ? h("div.vf-ge-still", still(m, G.still, { hgt: 46 })) : null,
                h("dl.vb-info", h("dt", "주연"), h("dd", castLine(leads(m))), h("dt", "제작년월일"), h("dd", date))),
            ratingBand(m)); }
    if (FR.garden) { const G = FR.garden;
        const crop = (e, n) => [0, 1, 2, 3, 4, 5].slice(0, n).map(i => h("i", { style: { "--i": i } }, e));
        return h("div.vhs-front.l-garden",
            h("p.vf-gd-promo", m.tagline),
            h("div.vf-gd-art", h("i.vf-gd-sky"), h("i.vf-gd-sun"),
                h("div.vf-gd-beds", h("span.b0", crop("🌶️", 5)), h("span.b1", crop("🍓", 6)), h("span.b2", crop("🥒", 5)), h("span.b3", crop("🥔", 6))),
                h("div.vf-gd-cast",
                    h("div.vf-gd-side.l", G.left.map((r, i) => F(m, { r, expr: ["tongue", "love", "smug"][i % 3] }, 40))),
                    h("div.vf-gd-mid", F(m, { r: G.center, expr: "happy", pose: "both", hold: "plate" }, 84)),
                    h("div.vf-gd-side.r", G.right.map((r, i) => F(m, { r, expr: ["happy", "excited", "love"][i % 3] }, 40)))),
                G.badge ? h("div.vf-gd-badge", h("i.vf-gd-star"), h("span", G.badge.map(t => h("b", t)))) : null),
            h("div.vf-gd-titles", h("b", m.ko), h("small", m.en)),
            ratingBand(m)); }
    // FR.apoc: { src, bg } — 아포칼립스 2001: the movie's own picture (its titles printed on it) whole across the front, its edges melting
    //   into the ruined city (bg) above and below · no logo · no cast · no plot · no promo · only the 띠 at the foot
    if (FR.apoc) { const A = FR.apoc; return h("div.vhs-front.l-apoc", { style: { background: `url("${A.bg}") 50% 100% / cover no-repeat, #0b1a22` } },
        h("img.vf-ap-pic", { src: A.src, alt: m.ko, draggable: "false" }), ratingBand(m)); }
    // FR.photo: { src, size, box } — the front is a part of the movie's own picture, as it is (nothing cut off · the sides filled with FR.bg) · only the 띠 under it
    //   P.scene: a drawn set behind it (e.g. "academy": the Model Academy at night) and the picture's edges melt into it · P.blur: the picture itself, blurred, behind it
    // FR.stage: { scene, art, titles } — a drawn set (FRONT_SETS) · the movie's own cut-out picture (clear background) standing on it, bottom-aligned
    //   · titles: the Korean title (gold) + the English title (gold script) low in the middle, a little over the picture
    if (FR.stage) { const T = FR.stage, set = h("i.vf-photo-set"); set.innerHTML = FRONT_SETS[T.scene] || "";
        return h("div.vhs-front.l-stage", { style: { "--fb": FR.bg || "#111" } },
            h("div.vf-stage", set, h("img.vf-stage-art", { src: T.art, alt: "", draggable: "false" }),
                T.titles ? h("div.vf-stage-title", h("b.vs-gold", Array.from(m.ko).map((ch, i) => h("i", { style: { "--r": [-3, 2, -2, 3, -1, 2][i % 6] + "deg" } }, ch))), h("small", m.en)) : null),
            ratingBand(m)); }
    if (FR.photo) { const P = FR.photo, set = FRONT_SETS[P.scene];
        const back = set ? h("i.vf-photo-set") : P.blur ? cropEl("i.vf-photo-blur", P.src, P.box) : null;
        if (set) back.innerHTML = set;
        return h("div.vhs-front.l-photo", { style: { "--fb": FR.bg || "#111" } },
        h("div.vf-photo" + (set ? ".melt" : ""), back, cropEl("i.vf-photo-in", P.src, P.box, { aspectRatio: ratio(P.size, P.box) })), ratingBand(m)); }
    // FR.cutout: { src, box, title, en } — the movie's own picture fills the front · its foot (where its own title was) sinks into the dark
    //   · the title letters cut out of it (title: the Korean title, big · en: the English title, small) over it · the logo top-left (no cast)
    if (FR.cutout) { const C = FR.cutout; return h("div.vhs-front.l-cutout", { style: { "--fb": FR.bg || "#05080c" } },
        cropEl("div.vf-cut-art", C.src, C.box), h("div.vf-cut-logo", brandLogo(b, 28)),
        h("div.vf-cut-title", h("img.ko", { src: C.title, alt: m.ko, draggable: "false" }), C.en ? h("img.en", { src: C.en, alt: m.en, draggable: "false" }) : null),
        ratingBand(m)); }
    // FR.blast: { src, size, promo } — the movie's own picture (its title printed on it) under a strip of space at the top
    //   · the slogan (promo) across that strip in a tough metal letter · no logo · no cast
    if (FR.blast) { const B = FR.blast; return h("div.vhs-front.l-blast", { style: { "--fb": FR.bg || "#02040b" } },
        h("i.vf-blast-sky"), h("div.vf-blast-art", { style: { backgroundImage: `url("${B.src}")` } },
            // eyes: [x, y] in picture pixels — a pair of glowing red eyes there (placed with the same cover/bottom crop as the picture)
            B.eyes ? (() => { const [iw, ih] = B.size, W = `max(100cqw, ${100 * ih / iw}cqh * ${iw / ih})`, H = `max(${100 * ih / iw}cqw, 100cqh)`;
                return h("i.vf-blast-eyes", { style: { left: `calc(50% + (${B.eyes[0] / iw} - .5) * ${W})`, top: `calc(100cqh - ${H} + ${B.eyes[1] / ih} * ${H})`, "--u": `calc(${H} / 100)` } }, h("b"), h("b")); })() : null),
        h("div.vf-blast-promo", h("b", { "data-t": B.promo }, B.promo)), ratingBand(m)); }
    // FR.tear: { promo, hero, tilts } — the promo line across the very top (one line) · a big still (hero: e.g. the heroine alone in the park)
    //   · two more stills tilted 45° on both sides of it · the Korean title big, the English title small under it (no logo · no cast · no plot)
    if (FR.tear) { const T = FR.tear; return h("div.vhs-front.l-tear", { style: { "--fb": FR.bg || "#0f3d2e" } },
        h("div.vf-tear-promo", T.promo || m.tagline || ""),
        h("div.vf-tear-scene", still(m, T.hero, { hgt: 150, cls: "vf-tear-hero" }),
            (T.tilts || []).slice(0, 2).map((s, i) => h("div.vf-tear-tilt" + (i ? ".r" : ".l"), still(m, s, { hgt: 46 })))),
        h("div.vf-tear-title", h("b", m.ko), h("small", m.en)),
        ratingBand(m)); }
    // FR.sarah: { promoLines } — 사라: live cords tangled over a dark wall, sparks (no still) · the logo + 주연 · the Korean title big across, crackling with electricity
    //   · the English title small · the burnt doll in the middle, electric bolts spreading out (no plot) · 제작년월일 · the promo line in dripping blood letters
    if (FR.sarah) { const T = FR.sarah, w = h("i.vf-sr-wires"); w.innerHTML = SR_WIRES;
        const date = String(m.date || "").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`);
        let k = 0;
        const wave = t => Array.from(t).map(ch => /\s/.test(ch) ? " " : h("i", { style: { "--i": k++ } }, ch));
        return h("div.vhs-front.l-sarah", { style: { "--fb": FR.bg || "#07090f" } },
            w, h("i.vf-sr-spk.a"), h("i.vf-sr-spk.b"), h("i.vf-sr-spk.c"),
            h("div.vf-head", brandLogo(b, 28), h("small", `주연: ${castLine(leads(m), true)}`)),
            h("div.vf-sr-title", h("i.vf-sr-bolt.l"), h("b", { "data-t": m.ko }, m.ko), h("i.vf-sr-bolt.r"), h("small", m.en)),
            // the centre (no plot): the burnt, ghastly doll Sarah with electric bolts spreading out all round her
            (() => { const c = D.castOf(m, T.doll || "Sarah"), z = h("i.vf-sr-burst"); z.innerHTML = SR_BURST;
                return h("div.vf-sr-doll", z, h("i.vf-sr-glow"), c ? figure(c, { expr: "evil", pose: "down", doll: "burnt", size: 112 }) : null); })(),
            h("div.vf-sr-date", h("b", "제작년월일"), ` ${date}`),
            h("div.vf-sr-promo", (T.promoLines || [m.tagline]).map(l => h("span", wave(l))),
                [8, 21, 37, 52, 66, 79, 91].map((x, i) => h("i.vf-sr-drip", { style: { left: x + "%", "--h": [9, 14, 7, 12, 16, 8, 11][i] + "px", "--d": (i * 0.4) + "s" } }))),
            ratingBand(m)); }
    // FR.kidz: { still } — a playful kids'-poster front: confetti and balloons · the logo · the Korean title big across in bouncy cartoon letters
    //   (no English title) · 1 still · nothing else (no cast · no plot · no promo)
    // FR.necro: { promo, left, right } — 네크로 칩: the logo + 주연 · both titles big across (steel and gold) · the two leads back to back,
    //   guns drawn outwards (left faces left, right faces right) · the Necro Chip blown up between them · the promo line (no still · no plot)
    if (FR.necro) { const N = FR.necro, chip = h("i.vf-nc-chip"); chip.innerHTML = CHIP_SVG;
        return h("div.vhs-front.l-necro", { style: { "--fb": FR.bg || "#07080d" } },
            h("i.vf-nc-rays"),
            h("div.vf-head", brandLogo(b, 28), h("small", `주연: ${castLine(leads(m), true)}`)),
            h("div.vf-nc-title", h("b", m.ko), h("small", m.en)),
            h("div.vf-nc-art", chip,
                h("div.vf-nc-hero.l", F(m, N.left, 118)), h("div.vf-nc-hero.r", F(m, N.right, 118))),
            h("div.vf-nc-promo", N.promo || m.tagline || ""),
            ratingBand(m)); }
    // FR.vag: { promo, face } — 이쁜이 수술: the logo + 주연 · the Korean title big in comic wobbly letters · the English title small
    //   · Amy's face big, screaming, swirl icons scattered round it · 제작년월일 · the promo line (no still · no plot)
    if (FR.vag) { const V = FR.vag;
        const date = String(m.date || "").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`);
        const SW = [[8, 30, -20, 1.2], [80, 26, 30, 1], [16, 64, 50, 0.8], [84, 60, -40, 1.3], [46, 22, 10, 0.7], [30, 84, -60, 0.9], [70, 86, 70, 1.1], [92, 44, 15, 0.75], [4, 48, 80, 0.85]];
        return h("div.vhs-front.l-vag", { style: { "--fb": FR.bg || "#fde047" } },
            h("i.vf-vg-burst"),
            h("div.vf-head", brandLogo(b, 28), h("small", `주연: ${castLine(leads(m), true)}`)),
            h("div.vf-vg-title", h("b", wobble(m.ko)), h("small", m.en)),
            h("div.vf-vg-face", SW.map(([x, y, r, s]) => h("i.vf-vg-swirl", { style: { left: x + "%", top: y + "%", "--r": r + "deg", "--s": s } }, "🌀")),
                F(m, V.face || (leads(m)[0] && spec(leads(m)[0], { expr: "scared", pose: "both" })), 210, { upper: true })),
            h("div.vf-vg-promo", V.promo || m.tagline || ""),
            h("div.vf-vg-date", h("b", "제작년월일"), ` ${date}`),
            ratingBand(m)); }
    // FR.cherry: { src, size, box, promo } — 감자도둑과 찐빵도둑: the promo line across the very top (만화체) · the movie's photo (the city street)
    //   with the logo in its corner · the Korean title big across (hand-lettered · the picture's typo fixed) · the English title small under it (no cast · no plot)
    if (FR.cherry) { const C = FR.cherry;
        return h("div.vhs-front.l-cherry", { style: { "--fb": FR.bg || "#f7f3ea" } },
            h("div.vf-cb-promo", toon(C.promo || m.tagline || "")),
            h("div.vf-cb-photo", cropEl("i.vf-cb-pic", C.src, C.box), h("div.vf-cb-logo", brandLogo(b, 26))),
            h("div.vf-cb-title", h("b", m.ko), h("small", m.en)),
            ratingBand(m)); }
    // FR.passion: { src, size, art, hanja } — 열정남녀: the poster's picture, cut at the women's waist (the cream paper rises up to there)
    //   · the poster's brush-stroke 漢字 title · the Korean title big in yellow dots (the poster's typo fixed) · the 띠 (no logo · no English title · no cast)
    if (FR.passion) { const P = FR.passion;
        return h("div.vhs-front.l-passion", { style: { "--fb": FR.bg || "#fbf7e2" } },
            cropEl("div.vf-ps-pic", P.src, P.art, { aspectRatio: ratio(P.size, P.art) }),
            cropEl("div.vf-ps-hanja", P.src, P.hanja, { aspectRatio: ratio(P.size, P.hanja) }),
            h("div.vf-ps-dots", Array.from(m.ko).map(ch => h("i", ch))),
            ratingBand(m)); }
    // FR.jet: 42항공모함특수단 — a sky criss-crossed by contrails · S1 cutting across it (big) · S2s far off · the logo + 주연 (lead only)
    //   · the Korean title big across (bold gothic) · the English title small · 제작년월일 (no still · no plot · no promo)
    if (FR.jet) {
        const date = String(m.date || "").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`);
        const pic = (tag, svg) => { const e = h(tag); e.innerHTML = svg; return e; };
        return h("div.vhs-front.l-jet", { style: { "--fb": FR.bg || "#0b1a33" } },
            h("i.vf-jt-sky"), h("i.vf-jt-trail.a"), h("i.vf-jt-trail.b"), h("i.vf-jt-trail.c"),
            pic("i.vf-jt-far.a", S2_SVG), pic("i.vf-jt-far.b", S2_SVG),
            h("div.vf-head", brandLogo(b, 28), h("small", `주연: ${castLine(leads(m), true)}`)),
            h("div.vf-jt-title", h("b", m.ko), h("small", m.en)),
            h("div.vf-jt-art", h("i.vf-jt-mytrail"), pic("i.vf-jt-s1", S1_SVG)),
            h("div.vf-jt-date", h("b", "제작년월일"), ` ${date}`),
            ratingBand(m)); }
    if (FR.kidz) return h("div.vhs-front.l-kidz", { style: { "--fb": FR.bg || "#38bdf8" } },
        h("i.vk-confetti"), h("i.vk-balloons", "🎈🎈"), h("div.vk-logo", brandLogo(b, 30)),
        h("div.vk-title", toon(m.ko)),
        h("div.vk-still", still(m, FR.kidz.still, { hgt: 118 })),
        ratingBand(m));
    // FR.pic: the front is the movie's own picture — { src, size, art: the picture part, title: the title-letters part } (no logo · no cast)
    if (FR.pic) { const P = FR.pic; return h("div.vhs-front.l-pic", { style: { "--fb": FR.bg || "#05060d" } },
        cropEl("div.vf-pic", P.src, P.art), cropEl("div.vf-pic-title", P.src, P.title, { aspectRatio: ratio(P.size, P.title) }), ratingBand(m)); }
    return h("div.vhs-front.vt-" + b.id + ".l-" + layout + (m.bw ? ".bw" : ""), { style: { "--fb": FR.bg || b.color, "--bc": b.color, "--bi": b.ink } },
        // FR.noCast: no actor names on the front (just the logo)
        h("div.vf-head", brandLogo(b, 28), FR.noCast ? null : h("small", `주연: ${leads(m).length > 4 ? `${castLine(leads(m).slice(0, 3), true)} 외 ${leads(m).length - 3}명` : castLine(leads(m), true) || "-"}`)),
        FRONT[layout](m, FR),
        // FR.titleImg: the Korean title is the movie's own title art (big), the English title small under it
        FR.titleImg ? h("div.vf-title.t-img" + (FR.plainImg ? ".plain" : ""), h("img", { src: FR.titleImg, alt: m.ko, draggable: "false" }), h("small", FR.enText || m.en)) : h("div.vf-title.f-" + (m.cover?.spine?.font || "bold"), h("b",m.cover?.spine?.font === "cloud" ? Array.from(m.ko).map((ch, i) => h("i.cl", { style: { "--r": [-9, 7, -4, 10, -7, 5][i % 6] + "deg", "--y": [0, -3, 2, -2, 3, -1][i % 6] + "px" } }, ch)) : m.ko), h("small", m.en)),
        m.tagline ? h("div.vf-tag", `"${m.tagline}"`) : null,
        ratingBand(m));
}

// ---------------------------------------------------------------- 뒷표지 layouts
const BACK = {
    stills4: (m, L) => h("div.vb-stills.g4", L.map(s => still(m, s, { hgt: 56 }))),
    stills3: (m, L) => h("div.vb-stills.g3", L.map((s, i) => still(m, s, { hgt: i ? 50 : 66 }))),
    stills2: (m, L) => h("div.vb-stills.g2", L.map(s => still(m, s, { hgt: 58, cap: true }))),
    still1: (m, L) => h("div.vb-stills.g1", L.map(s => still(m, s, { hgt: 100, cap: true }))),
    strip3: (m, L) => h("div.vb-stills.g-strip", L.map(s => still(m, s, { hgt: 66 }))),
    filmstrip: (m, L) => h("div.vb-film", L.map(s => still(m, s, { hgt: 62 }))),
    polaroid: (m, L) => h("div.vb-polas", L.map((s, i) => h("div.vb-pola" + (i ? ".r" : ""), still(m, s, { hgt: 70 }), h("small", s.cap || "")))),
    // 3 stills stacked down the left side (the text runs down the right)
    side3: (m, L) => h("div.vb-stills.g-side", L.map(s => still(m, s, { hgt: 76, narrow: true }))),
    text: () => null
};
export function back(m) {
    if (m.cover?.whole) return h("div.vhs-back.photo", { style: cropStyle(m.cover.whole.src, m.cover.whole.back) }, fixes(m.cover.whole, m.cover.whole.back));
    const b = brandOf(m), S = D.brandStyle(b.id), BK = m.cover?.back || {}, layout = BACK[BK.layout] ? BK.layout : S.back;
    const L = coverStills(m, D.STILL_N[layout] ?? 4);
    const date = String(m.date || "").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`);
    // BK.pic: the movie's own picture on top · the plot · 제작년월일 · the logo (no title, no cast)
    if (BK.pic) return h("div.vhs-back.l-pic", { style: { "--fb": m.cover?.front?.bg || "#05060d", "--bc": b.color, "--bi": b.ink } },
        cropEl("div.vb-pic", BK.pic.src, BK.pic.box, { aspectRatio: ratio(BK.pic.size, BK.pic.box) }),
        h("p.vb-plot", m.plot), h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
        h("div.vb-foot", brandLogo(b, 26), h("b", b.name), ratingBand(m)));
    // BK.leads: only these roles are named as 주연 · BK.minimal: just 줄거리 · 주연 · 제작년월일 (+ the logo)
    const L0 = BK.leads ? BK.leads.map(r => D.castOf(m, r)).filter(Boolean) : leads(m);
    // BK.photo: { src, size, box } — a part of the movie's own picture as the still (e.g. its oval photo) · BK.rainbow: the promo line in rainbow colours
    //   · the plot · 주연 (BK.leads, names only) · 제작년월일 · the logo · BK.tilt: one more still, tilted 45° in the bottom-right corner
    if (BK.photo) {
        const P = BK.photo, RB = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#6366f1", "#a855f7"];
        let ci = 0;
        const promo = BK.rainbow ? h("p.vb-promo.rainbow", Array.from(BK.rainbow).map(ch => /\s/.test(ch) ? ch : h("i", { style: { color: RB[ci++ % RB.length] } }, ch))) : BK.promo ? h("p.vb-promo", BK.promo) : null;
        return h("div.vhs-back.l-photo", { style: { "--bc": b.color, "--bi": b.ink } },
            h("div.vb-photo", cropEl("i.vb-photo-in", P.src, P.box, { aspectRatio: ratio(P.size, P.box) })),
            promo,
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0, true) || "-"), h("dt", "제작년월일"), h("dd", date)),
            h("div.vb-foot", brandLogo(b, 26), h("b", b.name), ratingBand(m)),
            BK.tilt ? h("div.vb-tilt", still(m, BK.tilt, { hgt: 62 })) : null);
    }
    // BK.kidz: the kids'-poster back — the logo + the English title (small, across · no Korean title) · 2 stills (BK.stills), a little tilted
    //   · the plot · 주연 only · 제작년월일 (no promo)
    // BK.titled: { en: "big" | "small", font, promo, promoStyle } — the logo · the Korean title big across (+ the English title big or small)
    //   · the stills (BK.stills: 3 in a row · 4 in a 2 × 2 grid) · the plot · 제작년월일 · the promo line ("neon": a glowing neon sign) — no cast
    if (BK.titled) {
        const T = BK.titled, S0 = (BK.stills || L).slice(0, 4);
        return h("div.vhs-back.l-titled" + (T.font ? ".f-" + T.font : "") + (T.en === "big" ? ".en-big" : ""), { style: { "--fb": m.cover?.front?.bg || b.color, "--bc": b.color, "--bi": b.ink } },
            h("div.vb-tt-head", brandLogo(b, 26), h("div.vb-tt-title", h("b", T.font === "wobble" ? wobble(m.ko) : m.ko), h("small", m.en))),
            h("div.vb-tt-stills.n" + S0.length, S0.map(s => still(m, s, { hgt: S0.length > 3 ? 42 : 50, narrow: S0.length === 3 }))),
            h("p.vb-plot" + (String(m.plot || "").length > 140 ? ".long" : ""), m.plot),
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            T.promo ? h("p.vb-tt-promo" + (T.promoStyle ? "." + T.promoStyle : ""), T.promo) : null,
            h("div.vb-foot", brandLogo(b, 24), h("b", b.name), ratingBand(m)));
    }
    // BK.passion: 열정남녀 — a neon night (as on the poster) · the logo · the English title big across in a sultry script · 2 stills (BK.stills)
    //   · the plot · 제작년월일 · the promo line (m.tagline) at the foot · the 띠 (no Korean title · no cast)
    if (BK.passion) {
        return h("div.vhs-back.l-passion", { style: { "--bc": b.color, "--bi": b.ink } },
            h("div.vb-ps-head", brandLogo(b, 22), h("b", b.name)),
            h("div.vb-ps-en", m.en),
            h("div.vb-ps-stills", (BK.stills || L).slice(0, 2).map(s => still(m, s, { hgt: 50 }))),
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            m.tagline ? h("p.vb-ps-promo", m.tagline) : null,
            ratingBand(m));
    }
    // BK.jet: 42항공모함특수단 — the same contrail sky as the front · the logo · 2 stills (BK.stills) · the plot · 제작년월일 (no titles · no cast · no promo)
    if (BK.jet) {
        const pic = (tag, svg) => { const e = h(tag); e.innerHTML = svg; return e; };
        return h("div.vhs-back.l-jet", { style: { "--bc": b.color, "--bi": b.ink } },
            h("i.vf-jt-sky"), h("i.vf-jt-trail.a"), h("i.vf-jt-trail.c"), pic("i.vb-jt-foe", SHAPE_SVG),
            h("div.vb-jt-head", brandLogo(b, 26), h("b", b.name)),
            h("div.vb-jt-stills", (BK.stills || L).slice(0, 2).map(s => still(m, s, { hgt: 62 }))),
            h("p.vb-plot" + (String(m.plot || "").length > 140 ? ".long" : ""), m.plot),
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            ratingBand(m));
    }
    if (BK.kidz) return h("div.vhs-back.l-kidz", { style: { "--fb": m.cover?.front?.bg || "#38bdf8" } },
        h("i.vk-confetti"),
        h("div.vk-bhead", brandLogo(b, 26), h("small.vk-en", m.en)),
        h("div.vk-bstills", (BK.stills || []).slice(0, 2).map((s, i) => h("div.vk-bstill" + (i ? ".r" : ".l"), still(m, s, { hgt: 74 })))),
        h("p.vb-plot", m.plot),
        h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0) || "-"), h("dt", "제작년월일"), h("dd", date)),
        ratingBand(m));
    // BK.side: { title, en } — left: the title art (as on the front) · the plot · 주연 (BK.leads) · 제작년월일 / right: 3 stills (BK.stills)
    //   · under them: the promo line (m.tagline) in a horror style · the logo
    if (BK.side) {
        const T = BK.side;
        return h("div.vhs-back.l-side", { style: { "--bc": b.color, "--bi": b.ink } },
            h("div.vb-side-text", h("img.ko", { src: T.title, alt: m.ko, draggable: "false" }), T.en ? h("img.en", { src: T.en, alt: m.en, draggable: "false" }) : null,
                h("p.vb-plot", m.plot),
                h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0) || "-"), h("dt", "제작년월일"), h("dd", date))),
            h("div.vb-side-stills", (BK.stills || []).slice(0, 3).map(s => still(m, s, { hgt: 62 }))),
            m.tagline ? h("p.vb-promo.horror", m.tagline) : null,
            h("div.vb-foot", brandLogo(b, 26), h("b", b.name), ratingBand(m)));
    }
    // BK.sarah: { shout } — 사라: the logo · the Korean title big across (crackling) · the English title small · 1 still (BK.stills[0])
    //   · the shout line (electric, letter by letter) · the plot · 주연 · 조연 · 제작년월일 · the 띠
    if (BK.sarah) {
        const T = BK.sarah, w = h("i.vf-sr-wires"); w.innerHTML = SR_WIRES;
        return h("div.vhs-back.l-sarah", { style: { "--bc": b.color, "--bi": b.ink } }, w,
            h("div.vb-sr-head", brandLogo(b, 26), h("div.vb-sr-title", h("b", { "data-t": m.ko }, m.ko), h("small", m.en))),
            (BK.stills || []).length ? h("div.vb-sr-still", still(m, BK.stills[0], { hgt: 74 })) : null,
            T.shout ? h("p.vb-sr-shout", T.shout) : null,
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0) || "-"), sups(m).length ? [h("dt", "조연"), h("dd", castLine(sups(m)))] : null, h("dt", "제작년월일"), h("dd", date)),
            ratingBand(m));
    }
    // BK.classic: { promo } — a classic look in 명조: the Korean title big (softly glowing) · the English title (medium) · 4 stills in a row
    //   · the plot · 주연 · 제작년월일 · the promo line (명조 · softly glowing) · the logo
    if (BK.classic) {
        const K = BK.classic;
        return h("div.vhs-back.l-classic", { style: { "--bc": b.color, "--bi": b.ink } },
            h("div.vb-cl-title", h("b", m.ko), h("small", m.en)),
            h("div.vb-cl-stills", (BK.stills || L).slice(0, 4).map(s => still(m, s, { hgt: 46, narrow: true }))),
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0) || "-"), h("dt", "제작년월일"), h("dd", date)),
            K.promo ? h("p.vb-cl-promo", K.promo) : null,
            h("div.vb-foot", brandLogo(b, 24), h("b", b.name), ratingBand(m)));
    }
    // BK.family: { stars, line } — the logo · left: the plot, then 주연 · 조연, then 제작년월일 · right: 3 stills (BK.stills) one under another
    //   · at the foot: a row of ★ (stars) and the critics' line (no title · no promo line)
    if (BK.family) {
        const F = BK.family;
        return h("div.vhs-back.l-family", { style: { "--bc": b.color, "--bi": b.ink } },
            h("div.vb-fam-head", brandLogo(b, 26), h("b", b.name)),
            h("div.vb-fam-text", h("p.vb-plot", m.plot),
                h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0) || "-"), sups(m).length ? [h("dt", "조연"), h("dd", castLine(sups(m)))] : null),
                h("dl.vb-info", h("dt", "제작년월일"), h("dd", date))),
            h("div.vb-fam-stills", (BK.stills || []).slice(0, 3).map(s => still(m, s, { hgt: 58, narrow: true }))),
            h("div.vb-fam-foot", h("b.vb-fam-stars", "★".repeat(F.stars || 7)), F.line ? h("small", F.line) : null, ratingBand(m)));
    }
    // BK.jar: { src, size, box } — a picture cut out in the shape of a jar (the monster in it), tilted in the bottom-right corner
    //   · top: 3 stills down the left · beside them the plot, then 주연 (BK.star: a headline over the names) · 제작년월일
    //   · the promo line (m.tagline) in one line, left of the jar · the logo (no title)
    if (BK.jar) {
        const J = BK.jar;
        return h("div.vhs-back.l-jar", { style: { "--bc": b.color, "--bi": b.ink } },
            h("div.vb-jar-stills", (BK.stills || []).slice(0, 3).map(s => still(m, s, { hgt: 58, narrow: true }))),
            h("div.vb-jar-text", h("p.vb-plot", m.plot),
                h("div.vb-jar-cast", BK.star ? h("b.vb-star", BK.star) : null, h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0, true) || "-"), h("dt", "제작년월일"), h("dd", date)))),
            h("div.vb-jar", cropEl("i.vb-jar-in", J.src, J.box, { aspectRatio: ratio(J.size, J.box) })),
            // the promo line (two lines at most — BK.promoLines gives the break) with bullet holes shot above it
            m.tagline ? h("div.vb-jar-promo", [[12, -9], [40, -12], [68, -8]].map(([x, y], i) => h("i.vs-bullet", { style: { left: x + "%", top: y + "px", "--r": i * 77 + "deg", "--s": [0.9, 1.1, 0.8][i] } })),
                h("p.vb-promo", (BK.promoLines || [m.tagline]).map(t => h("span", t)))) : null,
            h("div.vb-foot", brandLogo(b, 26), h("b", b.name), ratingBand(m)));
    }
    // BK.rolf: 악마의 요정 롤프 — a black night · the logo · 4 stills · the plot · 제작년월일 (no titles · no cast · no promo)
    if (BK.rolf) {
        return h("div.vhs-back.l-rolf",
            h("div.vb-rf-head", brandLogo(b, 22), h("b", b.name)),
            h("div.vb-rf-stills", (BK.stills || L).slice(0, 4).map(s => still(m, s, { hgt: 62 }))),
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            ratingBand(m));
    }
    // BK.geo: 사랑의 공식 — the math matrix · the logo · 4 stills · the plot · 제작년월일 · the promo line glowing softly (no titles · no cast)
    if (BK.geo) {
        return h("div.vhs-back.l-geo",
            h("div.vb-ge-head", brandLogo(b, 22), h("b", b.name)),
            h("div.vb-ge-stills", (BK.stills || L).slice(0, 4).map(s => still(m, s, { hgt: 58 }))),
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            m.tagline ? h("p.vb-ge-promo", m.tagline) : null,
            ratingBand(m));
    }
    // BK.ghost: 유령들의사랑 — no logo · no English title · 3 stills down the left · on the right the Korean title across (one line),
    //   then 주연 (BK.leads) · the plot · 제작년월일 · under the stills and the year, the promo line across the whole back
    if (BK.ghost) {
        return h("div.vhs-back.l-ghost",
            h("div.vb-gl-stills", (BK.stills || L).slice(0, 3).map(s => still(m, s, { hgt: 52 }))),
            h("div.vb-gl-side", h("b.vb-gl-title", m.ko),
                h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0))),
                h("p.vb-plot", m.plot),
                h("dl.vb-info", h("dt", "제작년월일"), h("dd", date))),
            m.tagline ? h("p.vb-gl-promo", m.tagline) : null,
            ratingBand(m));
    }
    // BK.garden: 정원 — 2 stills on top · 주연 (lead only) · the plot · 제작년도 · 2 stills at the foot (no logo · no titles · no promo)
    if (BK.garden) {
        const S4 = (BK.stills || L).slice(0, 4);
        return h("div.vhs-back.l-garden",
            h("div.vb-gd-stills", S4.slice(0, 2).map(s => still(m, s, { hgt: 58 }))),
            h("div.vb-gd-mid",
                h("dl.vb-info", h("dt", "주연"), h("dd", castLine(L0)), h("dt", "제작년도"), h("dd", String(m.date || "").slice(0, 4).replace(/^0+/, "") + "년")),
                h("p.vb-plot", m.plot)),
            h("div.vb-gd-stills", S4.slice(2, 4).map(s => still(m, s, { hgt: 58 }))),
            ratingBand(m));
    }
    // BK.apoc: { bg, art, title, promo } — 아포칼립스 2001: the ruined city (bg) behind everything · the logo · the Korean title art big across
    //   · the movie's own cut-out picture (art) in the middle, a still tilted on each side (BK.stills) · the promo line under it · the plot · 제작년월일
    if (BK.apoc) {
        const A = BK.apoc, S2 = (BK.stills || L).slice(0, 2);
        return h("div.vhs-back.l-apoc", { style: { background: `linear-gradient(180deg, #050a0dcc, #050a0d33 40%, #050a0dd9 70%), url("${A.bg}") 50% 60% / cover no-repeat, #0b1a22` } },
            h("div.vb-ap-head", brandLogo(b, 24), h("img.vb-ap-title", { src: A.title, alt: m.ko, draggable: "false" })),
            h("div.vb-ap-mid", S2.map((s, i) => h("div.vb-ap-tilt" + (i ? ".r" : ".l"), still(m, s, { hgt: 50 }))), h("img.vb-ap-art", { src: A.art, alt: "", draggable: "false" })),
            h("p.vb-ap-promo", A.promo || m.tagline),
            h("p.vb-plot", m.plot),
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            h("div.vb-foot", ratingBand(m)));   // the 띠 only (no studio name above it)
    }
    // BK.art: only a picture · the promo line under it · 제작년월일 · the logo (no plot, no cast)
    if (BACK_ART[BK.art]) {
        const a = h("i.vb-art"); a.innerHTML = BACK_ART[BK.art];
        return h("div.vhs-back.vt-" + b.id + ".l-art" + (m.bw ? ".bw" : ""), { style: { "--fb": m.cover?.front?.bg || b.color, "--bc": b.color, "--bi": b.ink } },
            a, BK.promo ? h("p.vb-promo", BK.promo) : null,
            h("dl.vb-info", h("dt", "제작년월일"), h("dd", date)),
            h("div.vb-foot", brandLogo(b, 26), h("b", b.name), ratingBand(m)));
    }
    return h("div.vhs-back.vt-" + b.id + ".l-" + layout + (m.bw ? ".bw" : ""), { style: { "--fb": m.cover?.front?.bg || b.color, "--bc": b.color, "--bi": b.ink } },
        L.length ? BACK[layout](m, L) : null,
        h("div.vb-text",
            h("p.vb-plot", m.plot),
            h("dl.vb-info",
                // short: names only (a big cast that plays themselves)
                // noCast: no actors at all on the back
                BK.noCast ? null : [h("dt", "주연"), h("dd", castLine(L0, BK.short) || "-")],
                !BK.minimal && !BK.noCast && sups(m).length ? [h("dt", "조연"), h("dd", castLine(sups(m), BK.short))] : null,
                h("dt", BK.minimal ? "제작년월일" : "제작"), h("dd", BK.minimal ? date : `${m.nation} · ${date}`),
                BK.minimal ? null : [h("dt", "장르"), h("dd", m.genres.join(" · ")),
                    h("dt", "상영시간"), h("dd", D.filmLengthText(m))])),
        h("div.vb-foot", brandLogo(b, 26), h("b", b.name), ratingBand(m)),
        // BK.stamp: a red mark (e.g. "액션 대작") stamped a little tilted on an empty spot
        BK.stamp ? h("i.vb-stamp", BK.stamp) : null);
}
// 뒷표지 | 중간표지 | 앞표지
export const vhsBox = m => h("div.vhs-box", back(m), spine(m), front(m));
