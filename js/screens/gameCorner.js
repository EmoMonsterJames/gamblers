// =====================================================================
// 🎮 GAME corner — screen + engine.
//   Lobby: 🗺️ the 6 zones → 🎲 a zone is drawn → the zone's boss select (final boss in the middle,
//   the 6 bosses around it, beaten ones crossed out ❌) → 🎲 one boss is drawn (the cursor runs round the
//   portraits and stops) → ▶ START.
//   Play (full-screen, the turn clock is stopped the whole time — no weather, no NPC attacks):
//   ~1:30 side-scroller with one 🛍️ Game Shop door in the middle → 🏰 boss room (2:30 limit).
//   ⚡ 번개 에너지 100 · 🔫 기본 무기 20발 · every hit −5 · bosses ⚡100 (shot −5 · upgraded −10).
// gameCornerView(pid, t, { hold, onChange }) → element      (hold(): stops the turn clock → release fn)
// =====================================================================
import { h, sleep, fmt } from "../core/util.js";
import { Sound, tone, noise } from "../core/sound.js";
import { confetti, toast, confirmBox } from "../core/fx.js";
import { Store } from "../core/store.js";
import * as GC from "../game/gameCorner.js";
import { GC_ZONES, GC_ZONE_BY_ID, GC_BOSS_BY_ID, GC_MON, GC_SUMMON, GC_ALL_MONS, GC_ENERGY, GC_AMMO, GC_HIT, GC_SHOT_DMG, GC_SHOT_DMG_UP, GC_STAGE_LEN, GC_BOSS_SEC, GC_REWARD, GC_KEYS, GC_SHOP, GC_ZONE_ITEM } from "../data/gameZones.js";
import { chipSong, ARCADE_BGM } from "./arcade.js";

const W = 960, H = 480, GY = 416;
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const MON = k => GC_MON[k] || GC_SUMMON[k];

// ---------------------------------------------------------------- 🎵 music
const GC_STAGE_BGM = chipSong("gc_stage", {
    bpm: 150, leadVol: 0.05, drums: "k.h.s.h.k.hks.h.", form: "A B A C B C",
    parts: {
        A: { lead: "E5 . G5 . A5 . B5 A5 | G5 . E5 . D5 . E5 . | E5 . G5 . A5 . D6 B5 | A5 G5 E5 D5 E5 - - .",
             bass: "E2 E3 E2 E3 E2 E3 E2 E3 | C2 C3 C2 C3 D2 D3 D2 D3 | E2 E3 E2 E3 E2 E3 E2 E3 | C2 C3 D2 D3 E2 E3 E2 E3" },
        B: { lead: "B5 . B5 . A5 G5 A5 . | G5 . G5 . F#5 E5 F#5 . | E5 . E5 . D5 E5 G5 . | A5 - B5 - E5 - - .",
             bass: "G2 G3 G2 G3 G2 G3 G2 G3 | D2 D3 D2 D3 D2 D3 D2 D3 | C2 C3 C2 C3 C2 C3 C2 C3 | B1 B2 B1 B2 E2 E3 E2 E3" },
        C: { lead: "E6 . D6 . B5 . A5 . | G5 . A5 . B5 . D6 . | E6 . D6 . B5 . G5 . | A5 . G5 . E5 - - .",
             bass: "A2 A3 A2 A3 A2 A3 A2 A3 | G2 G3 G2 G3 G2 G3 G2 G3 | F2 F3 F2 F3 F2 F3 F2 F3 | B1 B2 B1 B2 E2 E3 E2 E3", drums: "kkh.s.hkk.h.s.ss" }
    }
});
const GC_BGM_NAMES = new Set([GC_STAGE_BGM.name, ARCADE_BGM.boss.name]);

// ---------------------------------------------------------------- emoji sprites
const TINT = { ice: "hue-rotate(170deg) saturate(1.6) brightness(1.2)", red: "hue-rotate(-25deg) saturate(2.2)", stone: "grayscale(1) brightness(.85)", glass: "opacity(.65) saturate(.5) brightness(1.3)",
    gold: "sepia(1) saturate(5) brightness(1.1)", dark: "brightness(.35) saturate(.6)", cyan: "hue-rotate(150deg) saturate(1.8)", ghost: "opacity(.55) grayscale(.6) brightness(1.4)", petrify: "grayscale(1) brightness(1.1)" };
const SPR = new Map();
function spr(e, size, { flip = false, tint = null } = {}) {
    const k = `${e}|${size}|${flip}|${tint}`;
    if (SPR.has(k)) return SPR.get(k);
    const c = document.createElement("canvas"); c.width = c.height = Math.ceil(size * 1.3);
    const x = c.getContext("2d");
    x.font = `${size}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    x.textAlign = "center"; x.textBaseline = "middle";
    if (flip) { x.translate(c.width, 0); x.scale(-1, 1); }
    if (tint && TINT[tint]) x.filter = TINT[tint];
    x.fillText(e, c.width / 2, c.height / 2 + size * 0.06);
    if (SPR.size > 900) SPR.clear();
    SPR.set(k, c);
    return c;
}
const drawE = (g, e, x, y, size, o = {}) => { const c = spr(e, Math.round(size), o); g.drawImage(c, x - c.width / 2, y - c.height / 2); };

// ================================================================ the lobby (inside the corner tab)
export function gameCornerView(pid, t, { hold, onChange } = {}) {
    const wrap = h("div.gc-root");
    let rolling = false;
    const draw = () => {
        const r = GC.roundState(pid);
        if (!r) { wrap.replaceChildren(h("p.notice", "시즌 참가자만 이용할 수 있습니다.")); return; }
        const zone = r.zone ? GC_ZONE_BY_ID[r.zone] : null, boss = r.boss ? GC_BOSS_BY_ID[r.boss] : null;
        const head = h("div.gc-head",
            h("div.gc-logo", "🎮 GAME"),
            h("div.gc-rules",
                h("b", "보스를 쓰러뜨리고 골드를 받으세요!"),
                h("small", `라운드당 보스 1명 도전 · ⚡ 번개 에너지 ${GC_ENERGY} · 🔫 기본 무기 ${GC_AMMO}발 · 맞으면 ⚡−${GC_HIT} · 보스도 ⚡${GC_ENERGY} (무기 1발 −${GC_SHOT_DMG})`),
                h("small", `🏆 보스 ${fmt(GC_REWARD.boss)}G · 👑 Final Boss ${fmt(GC_REWARD.final)}G · 🗺️ Zone 클리어 +${fmt(GC_REWARD.zone)}G + 아이템 · 🌟 6개 Zone 모두 +${fmt(GC_REWARD.all)}G + ${GC_REWARD.allPts}P`),
                h("small.muted", "약 1분 30초 스테이지 (중간에 🛍️ Game Shop 1번) → 🏰 보스성 (2분 30초 안에 처치) · 플레이 시간은 시즌 플레이 시간에 들어가지 않으며 날씨 · NPC 공격도 없습니다 · 처치 기록은 시즌이 끝나도 남습니다")));
        const zonesEl = h("div.gc-world", GC_ZONES.map(z => {
            const n = GC.zoneBeatenN(pid, z), done = GC.zoneCleared(pid, z.id);
            return h("div.gc-zone" + (done ? ".done" : "") + (r.zone === z.id ? ".pick" : ""), { "data-z": z.id, style: { "--zc": z.color } },
                h("div.gc-zone-ico", z.emoji), h("b", z.name),
                h("small", done ? "✅ CLEAR" : `${n} / 6 · ${GC.finalOpen(pid, z) ? "👑 Final 도전 가능" : "👑 🔒"}`),
                h("div.gc-zone-dots", z.bosses.filter(b => !b.final).map(b => h("i" + (GC.beaten(pid, b.id) ? ".x" : ""), b.e))),
                GC_ZONE_ITEM[z.id] ? h("small.gc-zone-gift", `🎁 ${GC_ZONE_ITEM[z.id].label}`) : null);
        }));
        let main;
        if (GC.allCleared(pid)) main = h("div.gc-card.win", h("div.gc-big", "🌟"), h("h3", "ALL ZONES CLEAR!"), h("p", "모든 Zone의 보스를 처치했습니다."));
        else if (r.used) main = h("div.gc-card" + (r.result === "win" ? ".win" : ".lose"), h("div.gc-big", r.result === "win" ? "🏆" : "💥"),
            h("h3", r.result === "win" ? `${boss?.name || ""} 처치!` : r.result === "lose" ? `${boss?.name || ""} 도전 실패` : "이번 라운드에 도전했습니다"),
            h("p", "GAME 코너는 라운드당 1번만 도전할 수 있습니다. 다음 라운드에 다시 오세요!"));
        else if (!zone) main = h("div.gc-card", h("h3", "🗺️ 지역 선택"), h("p", "버튼을 누르면 아직 클리어하지 않은 지역 중 하나가 랜덤으로 선택됩니다."),
            h("button.btn.gold.big", { onclick: rollZone }, "🎲 지역 뽑기"));
        else main = selectScreen(zone, boss);
        wrap.replaceChildren(head, zonesEl, main);
    };
    // 🎲 zones: the highlight runs over the zone cards and stops on one
    async function rollZone() {
        if (rolling) return; rolling = true;
        const open = GC.openZones(pid), win = pick(open);
        const cards = [...wrap.querySelectorAll(".gc-zone")];
        const ids = GC_ZONES.map(z => z.id);
        const steps = ids.length * 3 + ids.indexOf(win.id) + 1;
        for (let i = 0; i < steps; i++) {
            cards.forEach((c, j) => c.classList.toggle("on", j === i % ids.length));
            tone(600 + (i % ids.length) * 80, 0.05, "square", 0.025);
            await sleep(60 + Math.pow(i / steps, 2.4) * 380);
        }
        GC.setDraw(pid, win.id, null);
        Sound.bonus(); rolling = false; onChange?.(); draw();
    }
    // 👾 the zone's boss select: 3 × 3, the final boss in the middle
    function selectScreen(z, boss) {
        const normals = GC.normalsOf(z), fin = GC.finalOf(z);
        const slots = [normals[0], normals[1], normals[2], "name", fin, "emblem", normals[3], normals[4], normals[5]];
        const cells = slots.map(b => {
            if (b === "name") return h("div.gc-cell.gc-zname", h("b", z.name));
            if (b === "emblem") return h("div.gc-cell.gc-zname", h("div.gc-big", z.emoji));
            const beat = GC.beaten(pid, b.id), locked = b.final && !GC.finalOpen(pid, z);
            return h("div.gc-cell" + (b.final ? ".final" : "") + (beat ? ".beat" : "") + (locked ? ".locked" : "") + (boss?.id === b.id ? ".win" : ""), { "data-b": b.id, style: { "--bc": b.color } },
                h("div.gc-face", h("span.gc-e", b.e), b.acc ? h("span.gc-acc", b.acc) : null, beat ? h("span.gc-x", "❌") : null, locked ? h("span.gc-lock", "🔒") : null),
                h("b", b.name), b.final ? h("small", "FINAL BOSS") : null);
        });
        const grid = h("div.gc-select", { style: { "--zc": z.color } }, cells);
        const ctl = boss
            ? h("div.gc-ready", h("p", "👉 ", h("b", `${boss.e} ${boss.name}`), boss.final ? " — 👑 FINAL BOSS!" : " 당첨!"),
                h("p.small.muted", `🛍️ Game Shop: ${GC_SHOP.map(s => `${s.emoji} ${s.name} ${fmt(s.price)}G`).join(" · ")}`),
                h("p.small", "🎮 ", GC_KEYS),
                h("button.btn.gold.huge", { onclick: () => start(boss) }, "▶ START"))
            : h("div.gc-ready", h("p", GC.finalOpen(pid, z) ? "6명의 보스를 모두 처치했습니다 — 👑 Final Boss에게 도전합니다!" : "처치하지 않은 보스 중 한 명이 랜덤으로 선택됩니다."),
                h("button.btn.gold.big", { onclick: () => rollBoss(z, grid) }, "🎲 보스 뽑기"));
        return h("div.gc-card.gc-sel-card", grid, ctl);
    }
    async function rollBoss(z, grid) {
        if (rolling) return; rolling = true;
        const choices = GC.bossChoices(pid, z), win = pick(choices);
        const order = [0, 1, 2, 5, 8, 7, 6, 3, 4];   // round the frame (the middle last)
        const cells = [...grid.querySelectorAll(".gc-cell")];
        const runCells = order.map(i => cells[i]).filter(c => c.dataset.b && choices.some(b => b.id === c.dataset.b));
        const target = runCells.findIndex(c => c.dataset.b === win.id);
        const steps = runCells.length * 3 + target + 1;
        for (let i = 0; i < steps; i++) {
            cells.forEach(c => c.classList.remove("on"));
            runCells[i % runCells.length]?.classList.add("on");
            tone(880, 0.04, "square", 0.03);
            await sleep(55 + Math.pow(i / steps, 2.6) * 420);
        }
        GC.setDraw(pid, undefined, win.id);
        Sound.fanfare(); rolling = false; onChange?.(); draw();
    }
    async function start(boss) {
        if (!GC.canChallenge(pid)) return toast("이번 라운드에는 이미 도전했습니다", "warn");
        if (t && t.remaining <= 0) return toast("시간이 종료되었습니다", "warn");
        GC.startChallenge(pid);
        onChange?.(); draw();
        const release = hold?.();
        try { await playGame(pid, boss.id, { onChange }); } finally { release?.(); onChange?.(); draw(); }
    }
    draw();
    return wrap;
}

// ================================================================ the game (full screen)
function playGame(pid, bossId, { onChange }) {
    return new Promise(resolve => {
        const B0 = GC_BOSS_BY_ID[bossId];
        const ST = B0.stage, AR = B0.arena;
        const canvas = h("canvas.gc-canvas", { width: W, height: H, tabindex: 0 });
        const g = canvas.getContext("2d");
        const hudL = h("div.gc-hud-l"), hudR = h("div.gc-hud-r"), hudC = h("div.gc-hud-c");
        const panel = h("div.gc-panel");
        const quitBtn = h("button.btn.small.ghost.gc-quit", { onclick: async () => { if (await confirmBox("도전을 포기할까요? (이번 라운드 도전이 사용됩니다)", "포기", "계속")) lose("포기"); } }, "🏳️ 포기");
        const overlay = h("div.gc-overlay", h("div.gc-frame",
            h("div.gc-bar", hudL, hudC, hudR, quitBtn),
            h("div.gc-stagebox", canvas, panel),
            h("p.gc-keys", "🎮 ", GC_KEYS)));
        document.body.append(overlay);
        const face = new Image(); face.crossOrigin = "anonymous"; face.src = Store.player(pid)?.profile_image || "";
        const keys = {};
        // ---- state
        let mode = "stage", raf = 0, last = 0, running = false, ended = false;
        let lv = null, P = null, shots = [], foes = [], fx = [], parts = [], hazards = [], cam = 0, clock = 0, shake = 0;
        let screenFx = null, B = null, bossTime = GC_BOSS_SEC, clones = [], decoys = [];
        const gear = { upgrade: false, flippers: false, skis: false, wings: false };
        const stats = { kills: 0 };

        // ---- input
        const KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", " ": "f", Spacebar: "f", a: "l", d: "r", w: "u", s: "d" };
        const down = e => {
            const k = KEYMAP[e.key];
            if (!k) return;
            e.preventDefault();
            if (!running) return;
            if (!keys[k]) { keys[k] = true; if (k === "u") jumpKey(); if (k === "f") shoot(); if (k === "d") door(); }
        };
        const up = e => { const k = KEYMAP[e.key]; if (k) { keys[k] = false; e.preventDefault(); } };
        window.addEventListener("keydown", down);
        window.addEventListener("keyup", up);

        const showPanel = (...kids) => { panel.replaceChildren(...kids); panel.classList.add("on"); };
        const hidePanel = () => { panel.classList.remove("on"); panel.replaceChildren(); };
        const music = on => {
            if (on) { const s = mode === "boss" ? ARCADE_BGM.boss : GC_STAGE_BGM; if (Sound.bgmPlaying !== s.name) Sound.bgm(s, 0.4); }
            else if (GC_BGM_NAMES.has(Sound.bgmPlaying)) Sound.bgmStop();
        };
        function go() { running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); music(true); canvas.focus(); }
        function halt() { running = false; cancelAnimationFrame(raf); for (const k in keys) keys[k] = false; music(false); }
        function finish() {
            ended = true; halt();
            window.removeEventListener("keydown", down); window.removeEventListener("keyup", up);
            overlay.remove();
            resolve();
        }

        // ================================================================ the stage
        function newPlayer(x, y) {
            return { x, y, w: 34, h: 40, vx: 0, vy: 0, face: 1, ground: false, inv: 0, crouch: false, jumpQ: 0, swim: 0, energy: GC_ENERGY, ammo: GC_AMMO, cool: 0,
                water: false, dbl: false, stun: 0, frozen: 0, trap: 0, trapV: [0, 0], slow: 0, poison: 0, poisonT: 0, invert: 0, stone: 0, safe: { x, y } };
        }
        const isCloud = () => mode === "boss" ? !!AR.cloud : !!ST.cloud;
        function buildStage() {
            const L = GC_STAGE_LEN, ground = [], plats = [], mons = [], items = [], water = [], webs = [];
            if (ST.cloud) {
                let x = 0;
                while (x < L) { const seg = x === 0 ? 760 : rint(430, 760); ground.push({ x0: x, x1: Math.min(L, x + seg) }); x += seg + (x + seg < L - 600 ? rint(110, 160) : 0); }
            } else ground.push({ x0: 0, x1: L });
            if (ST.water === "all") water.push({ x0: -200, x1: L + 400, top: 40 });
            if (ST.water === "mid") { const ox = Math.round(L * 0.3); water.push({ x0: ox, x1: ox + 1000, top: 250, sludge: !!ST.sludge }); }
            for (let px = 560; px < L - 700; px += rint(380, 620)) {
                const y = rint(250, 320), w = rint(3, 5) * 32;
                plats.push({ x: px, y, w, h: 18 });
                if (ST.scaffold && Math.random() < 0.5) plats.push({ x: px + 60, y: y - 110, w: 120, h: 14, scaffold: true });
            }
            // the shop door (halfway) and the castle stand on solid ground
            const shopX = Math.round(L * 0.5);
            const ensure = x => { if (!ground.some(gd => x >= gd.x0 - 10 && x + 120 <= gd.x1)) ground.push({ x0: x - 80, x1: x + 220 }); };
            ensure(shopX); ensure(L - 360);
            ground.sort((a, b) => a.x0 - b.x0);
            const pool = ST.mons === "ALL" ? GC_ALL_MONS : ST.mons;
            const onGround = x => ground.some(gd => x >= gd.x0 && x <= gd.x1);
            const swimmers = pool.filter(k => ["swim", "fastswim"].includes(MON(k)?.b));
            const landPool = pool.filter(k => !swimmers.includes(k) || ST.water === "all");
            for (let mx = 820; mx < L - 600; mx += rint(250, 380)) {
                if (Math.abs(mx - shopX) < 200) continue;
                const k = pick(landPool.length ? landPool : pool), M = MON(k);
                if (!M) continue;
                const inW = water.find(wt => mx > wt.x0 && mx < wt.x1);
                if (["swim", "fastswim"].includes(M.b) && !inW) continue;
                const air = M.fly || ["fly", "dive", "chase", "float", "drop", "moon", "push"].includes(M.b);
                let y = air ? rint(110, 230) : GY - 40;
                if (M.b === "fall") y = -80;
                if (M.high || M.para) { const pl = plats.find(p => p.scaffold && Math.abs(p.x - mx) < 400) || plats.find(p => Math.abs(p.x - mx) < 400); if (pl) { y = pl.y - 40; mons.push(mkMon(k, pl.x + pl.w / 2 - 18, y)); continue; } }
                if (!air && !["fall"].includes(M.b) && !onGround(mx + 20)) continue;
                if (ST.water === "all" && !air && M.b !== "fall") y = GY - 40;
                mons.push(mkMon(k, mx, y));
            }
            for (const wt of water) if (wt.x1 - wt.x0 < 3000) for (let i = 0; i < 3; i++) { const k = swimmers.length ? pick(swimmers) : "fish"; mons.push(mkMon(k, rint(wt.x0 + 120, wt.x1 - 120), rint(wt.top + 40, GY - 50))); }
            for (let ix = 700; ix < L - 500; ix += rint(2670, 4000)) items.push(mkItem(Math.random() < 0.6 ? "ammo" : "energy", ix, rint(200, 320)));
            return { L, ground, plats, mons, items, water, webs, shop: { x: shopX, y: GY - 96, w: 110, h: 96, used: false }, castle: { x: L - 330, y: GY - 210, w: 230, h: 210 },
                deco: Array.from({ length: Math.ceil(L / 260) + 4 }, (_, i) => ({ e: pick(ST.deco), x: i * 260 + rnd(0, 120), y: rnd(70, 300), s: rnd(40, 90) })) };
        }
        function mkMon(k, x, y, ttl = null) {
            const M = MON(k) || { e: "👾", b: "walk", sp: 50 };
            const sz = M.size || 38;
            return { k, M, x, y, w: sz - 4, h: sz - 4, sz, vx: (M.sp || 0) * (Math.random() < 0.5 ? -1 : 1), vy: 0, home: y, hx: x, t: rnd(0, 2), cool: rnd(0.8, 2.5), state: "idle", dead: false, ttl, face: -1,
                hidden: M.b === "ambush" || M.b === "fall", ext: 0 };
        }
        const mkItem = (kind, x, y, o = {}) => ({ kind, x, y, w: 26, h: 26, vy: 0, ...o });

        function startStage() {
            mode = "stage";
            lv = buildStage();
            P = newPlayer(80, GY - 60);
            shots = []; foes = []; fx = []; hazards = []; cam = 0; clock = 0;
            hidePanel(); go();
            Sound.bonus();
            banner(`${GC_ZONE_BY_ID[B0.zone].emoji} ${B0.name} STAGE`, "#fde047");
        }
        function banner(txt, c = "#fff") { fx.push({ txt, x: W / 2, y: 120, t: 2, c, big: true, screen: true }); }

        // ================================================================ player actions
        function jumpKey() {
            if (!P || P.trap > 0 || P.frozen > 0 || P.stone > 0) return;
            if (P.water) { P.jumpQ = 0.12; return; }
            if (P.ground) { P.jumpQ = 0.12; return; }
            if (P.dbl) return;
            P.dbl = true; P.jumpQ = 0; P.vy = -740;
            tone(660, 0.07, "square", 0.03, 0, 420);
        }
        function shoot() {
            if (!P || P.cool > 0 || P.trap > 0 || P.stone > 0 || mode === "intro") return;
            if (P.ammo <= 0) { tone(200, 0.08, "square", 0.03); fx.push({ txt: "무기 없음!", x: P.x, y: P.y - 20, t: 0.8, c: "#fbbf24" }); return; }
            P.ammo--; P.cool = 0.24;
            shots.push({ x: P.x + P.w / 2 + P.face * 18, y: P.y + 16, vx: P.face * 640, r: gear.upgrade ? 11 : 8, life: 1.3 });
            tone(gear.upgrade ? 1180 : 880, 0.06, "sine", 0.04, 0, 300);
        }
        function door() {
            if (mode !== "stage" || lv.shop.used) return;
            if (!hit(P, { x: lv.shop.x + 10, y: lv.shop.y, w: lv.shop.w - 20, h: lv.shop.h })) return;
            lv.shop.used = true;
            halt(); mode = "shop"; Sound.coin();
            shopPanel();
        }
        function shopPanel() {
            const money = () => Math.round(Store.season?.ps?.[pid]?.money || 0);
            const rows = h("div.gc-shop-list");
            const drawRows = () => rows.replaceChildren(...GC_SHOP.map(it => {
                const owned = it.id === "energy" ? P.energy >= GC_ENERGY : gear[it.id];
                return h("div.gc-shop-row", h("span.gc-shop-ico", it.emoji), h("div", h("b", it.name), h("small", it.desc)),
                    h("button.btn.small.gold", { disabled: owned || money() < it.price, onclick: () => {
                        if (!GC.pay(pid, it.price)) return toast("골드가 부족합니다", "warn");
                        if (it.id === "energy") P.energy = GC_ENERGY; else gear[it.id] = true;
                        Sound.cash(); toast(`${it.emoji} ${it.name} 구입!`, "ok"); onChange?.(); drawRows(); hud(true);
                        moneyEl.textContent = `💰 ${fmt(money())} G`;
                    } }, owned ? "✔ 적용됨" : `${fmt(it.price)}G`));
            }));
            const moneyEl = h("b.gc-shop-money", `💰 ${fmt(money())} G`);
            drawRows();
            showPanel(h("div.gc-card.gc-shop", h("div.gc-big", "🛍️"), h("h3", "GAME SHOP"), h("small", "이번 플레이에서만 쓰는 아이템 · 내 골드로 구입 · 스테이지에 한 번만 나옵니다"), moneyEl, rows,
                h("button.btn.gold.big", { onclick: () => { hidePanel(); mode = "stage"; go(); } }, "▶ 계속하기")));
        }

        // ================================================================ damage
        function hurt(n = GC_HIT, why = "") {
            if (!P || P.inv > 0 || ended || mode === "intro" || mode === "end") return;
            P.inv = 1.0;
            P.energy = Math.max(0, P.energy - n);
            Sound.hit?.();
            fx.push({ txt: `⚡ −${n}`, x: P.x, y: P.y - 10, t: 0.9, c: "#fde047" });
            if (P.energy <= 0) lose(why || "번개 에너지 소진");
        }
        function drain(n, label) {
            if (ended || mode === "end") return;
            P.energy = Math.max(0, P.energy - n);
            fx.push({ txt: `${label} −${n}`, x: P.x, y: P.y - 18, t: 0.8, c: "#a3e635" });
            if (P.energy <= 0) lose("독");
        }
        function killNow(why) { if (ended || mode === "end") return; P.energy = 0; Sound.boom?.(); lose(why); }
        function fallOut() {
            if (gear.wings) {
                gear.wings = false;
                P.x = P.safe.x; P.y = P.safe.y - 60; P.vx = 0; P.vy = -300; P.inv = 1.5;
                fx.push({ txt: "🪽 날개 덕분에 다시 올라왔다!", x: P.x - 60, y: P.y - 20, t: 1.6, c: "#e0f2fe" });
                Sound.bonus(); return;
            }
            killNow("구름 아래로 추락");
        }
        function boom(x, y, r = 80) {
            fx.push({ e: "💥", x, y, t: 0.5, size: r * 1.2 });
            noise?.(0.25, 0.08);
            if (P && dist(x, y, P.x + P.w / 2, P.y + P.h / 2) < r) hurt(GC_HIT, "폭발");
        }

        // ================================================================ loop
        function loop(now) {
            if (ended) return;
            const dt = Math.min(0.033, (now - last) / 1000); last = now;
            if (running) { update(dt); render(); hud(); }
            if (running) raf = requestAnimationFrame(loop);
        }
        const waterAt = (x, y) => lv.water.find(wt => x > wt.x0 && x < wt.x1 && y > wt.top);
        const groundAt = x => mode === "boss" ? !AR.cloud : lv.ground.some(gd => x >= gd.x0 && x <= gd.x1);

        function update(dt) {
            clock += dt;
            if (mode === "boss") { bossTime -= dt; if (bossTime <= 0) return lose("⏰ 시간 초과 (2분 30초)"); }
            const L = mode === "boss" ? W : lv.L;
            // ---- timers
            for (const k of ["inv", "cool", "jumpQ", "stun", "frozen", "slow", "invert", "stone"]) P[k] = Math.max(0, P[k] - dt);
            if (P.poison > 0) { P.poison -= dt; P.poisonT -= dt; if (P.poisonT <= 0) { P.poisonT = 1; drain(1, "☠️ 독"); } }
            if (screenFx) { screenFx.t -= dt; if (screenFx.t <= 0) screenFx = null; }
            shake = Math.max(0, shake - dt);
            if (P.ground || P.water) P.dbl = false;
            // ---- movement
            const wt = waterAt(P.x + P.w / 2, P.y + P.h / 2);
            P.water = !!wt;
            const swimSlow = P.water && !gear.flippers;
            const ice = (mode === "boss" ? AR.ice : ST.ice) && !gear.skis;
            const ctl = P.stun <= 0 && P.frozen <= 0 && P.trap <= 0 && P.stone <= 0;
            const L_ = P.invert > 0 ? keys.r : keys.l, R_ = P.invert > 0 ? keys.l : keys.r;
            const slowF = P.slow > 0 ? 0.45 : 1;
            const maxV = (swimSlow ? 140 : 255) * slowF, acc = ice ? 650 : swimSlow ? 700 : 1900;
            if (ctl && L_) { P.vx = Math.max(-maxV, P.vx - acc * dt); P.face = -1; }
            else if (ctl && R_) { P.vx = Math.min(maxV, P.vx + acc * dt); P.face = 1; }
            else P.vx *= Math.pow(ice ? 0.45 : P.water ? 0.2 : 0.0008, dt);
            if (Math.abs(P.vx) > maxV * 1.8 && !P.pushT) P.vx *= Math.pow(0.1, dt);
            P.crouch = ctl && keys.d && P.ground && !P.water;
            if (P.crouch) P.vx *= Math.pow(0.05, dt);
            const grav = ST.lowgrav && mode === "stage" ? 1250 : 1900;
            if (P.water) {
                P.vy += (swimSlow ? 420 : 520) * dt;
                if (ctl && keys.d) P.vy += 500 * dt;
                if (ctl && (keys.u || P.jumpQ > 0) && P.swim <= 0) { P.vy = swimSlow ? -330 : -440; P.swim = 0.26; P.jumpQ = 0; tone(420, 0.05, "sine", 0.02, 0, 120); }
                P.swim = Math.max(0, P.swim - dt);
                P.vy = clamp(P.vy, -360, swimSlow ? 150 : 260);
            } else {
                P.vy += grav * dt;
                if (ctl && P.jumpQ > 0 && P.ground) { P.vy = -660; P.ground = false; P.jumpQ = 0; tone(520, 0.08, "square", 0.03, 0, 320); }
                if (!keys.u && P.vy < -250 && !P.dbl) P.vy += 2600 * dt;
                P.vy = Math.min(900, P.vy);
            }
            if (P.trap > 0) {
                P.trap -= dt; P.vx = P.trapV[0]; P.vy = P.trapV[1];
                const minX = mode === "boss" ? 2 : cam + 2, maxX = mode === "boss" ? W - 2 : cam + W - 2;
                if (P.x <= minX || P.x + P.w >= maxX) P.trapV[0] = -P.trapV[0];
                if (P.y <= 40 || P.y + P.h >= GY - 2) P.trapV[1] = -P.trapV[1];
                if (P.trap <= 0) fx.push({ txt: "🫧 탈출!", x: P.x, y: P.y - 10, t: 0.7, c: "#bae6fd" });
            }
            if (P.frozen > 0 || P.stone > 0) { P.vx = 0; if (!P.water) P.vy = Math.max(P.vy, 0); }
            const prevBottom = P.y + P.h, prevTop = P.y, prevX = P.x;
            P.x += P.vx * dt; P.y += P.vy * dt;
            P.x = clamp(P.x, 0, L - P.w);
            P.ground = false;
            if (P.y < 20) { P.y = 20; P.vy = Math.max(0, P.vy); }
            if (P.y + P.h >= GY && prevBottom <= GY + 14 && groundAt(P.x + P.w / 2)) { P.y = GY - P.h; P.vy = 0; P.ground = true; }
            // platforms (stage: lv.plats · boss: the arena's + temporary blocks)
            const plats = mode === "boss" ? [...(AR.plats || []).map(p => ({ ...p, h: 18 })), ...hazards.filter(z => z.solid)] : lv.plats;
            if (P.dropPl && (P.y > P.dropPl.y + P.dropPl.h || P.x + P.w <= P.dropPl.x || P.x >= P.dropPl.x + P.dropPl.w)) P.dropPl = null;
            for (const pl of plats) {
                if (pl === P.dropPl || (P.dropPl && pl.x === P.dropPl.x && pl.y === P.dropPl.y)) continue;
                if (!(P.x + P.w > pl.x && P.x < pl.x + pl.w)) continue;
                const ph = pl.h || 18, overlapY = P.y + P.h > pl.y && P.y < pl.y + ph;
                if (P.vy >= 0 && prevBottom <= pl.y + 4 && P.y + P.h >= pl.y) {
                    if (keys.d && !P.water && !pl.solid) { P.dropPl = pl; continue; }
                    P.y = pl.y - P.h; P.vy = 0; P.ground = true;
                } else if (overlapY && prevTop >= pl.y + ph - 6) { P.y = pl.y + ph; if (P.vy < 0) P.vy = 60; }
                else if (overlapY && pl.solid) { P.x = prevX + P.w / 2 < pl.x + pl.w / 2 ? pl.x - P.w : pl.x + pl.w; P.vx = 0; }
            }
            if (P.ground && !P.water) P.safe = { x: P.x, y: P.y };
            if (P.y > H + 40) { if (isCloud()) return fallOut(); P.y = GY - P.h; P.vy = 0; }
            // webs (spider): 2 s slow
            if (mode === "stage") for (const wb of lv.webs) if (P.ground && hit(P, wb)) { if (P.slow <= 0) fx.push({ txt: "🕸️ 느려짐!", x: P.x, y: P.y - 12, t: 0.8, c: "#e5e7eb" }); P.slow = 2; }
            cam = mode === "boss" ? 0 : clamp(P.x - W * 0.38, 0, lv.L - W);
            // ---- items
            const items = mode === "boss" ? bossItems : lv.items;
            for (const it of items) {
                if (it.got) continue;
                if (it.ttl != null) { it.ttl -= dt; if (it.ttl <= 0) { it.got = true; continue; } }
                if (it.vy || it.fall) { it.vy = (it.vy || 0) + 900 * dt; it.y += it.vy * dt; if (it.vx) it.x += it.vx * dt; if (it.y >= GY - it.h && groundAt(it.x + it.w / 2)) { it.y = GY - it.h; it.vy = 0; it.vx = 0; it.fall = false; } }
                if (!hit(P, it)) continue;
                it.got = true;
                if (it.kind === "ammo") { const n = Math.min(GC_AMMO - P.ammo, 5); P.ammo += n; fx.push({ txt: n ? `🔋 +${n}` : "🔋 MAX", x: it.x, y: it.y, t: 0.9, c: "#7dd3fc" }); Sound.coin(); }
                else if (it.kind === "energy") { const n = Math.min(GC_ENERGY - P.energy, 10); P.energy += n; fx.push({ txt: n ? `⚡ +${n}` : "⚡ MAX", x: it.x, y: it.y, t: 0.9, c: "#fde047" }); Sound.coin(); }
                else if (it.kind === "coin") { GC.addGold(pid, 100); onChange?.(); fx.push({ txt: "💰 +100G", x: it.x, y: it.y, t: 1, c: "#fbbf24" }); Sound.coin(); }
                else if (it.kind === "fakecoin") { if (Math.random() < 0.5) { GC.addGold(pid, 100); onChange?.(); fx.push({ txt: "💰 +100G (진짜!)", x: it.x, y: it.y, t: 1, c: "#fbbf24" }); Sound.coin(); } else { P.inv = 0; boom(it.x + 13, it.y + 13, 70); fx.push({ txt: "💸 가짜 돈!", x: it.x, y: it.y - 20, t: 1, c: "#f87171" }); } }
                else if (it.kind === "fake") { P.inv = 0; boom(it.x + 13, it.y + 13, 80); fx.push({ txt: "🎭 가짜 아이템!", x: it.x, y: it.y - 20, t: 1, c: "#f87171" }); }
            }
            // ---- my shots
            for (const s of shots) { s.x += s.vx * dt; s.life -= dt; }
            const camL = mode === "boss" ? 0 : cam;
            shots = shots.filter(s => s.life > 0 && s.x > camL - 40 && s.x < camL + W + 40);
            // ---- monsters
            const mons = mode === "boss" ? bossMons : lv.mons;
            for (const m of mons) if (!m.dead && (mode === "boss" || Math.abs(m.x - P.x) < 1100)) monster(m, dt);
            for (const m of mons) if (m.dead) m.fade = (m.fade ?? 0.4) - dt;
            if (mode === "boss") bossMons = bossMons.filter(m => !m.dead || m.fade > 0); else lv.mons = lv.mons.filter(m => !m.dead || m.fade > 0);
            if (mode === "stage") { for (const wb of lv.webs) wb.ttl -= dt; lv.webs = lv.webs.filter(wb => wb.ttl > 0); }
            // ---- enemy shots
            foesUpdate(dt);
            // ---- hazards (boss weapons that stay a while)
            hazardsUpdate(dt);
            if (mode === "boss") { bossUpdate(dt); clonesUpdate(dt); }
            // ---- fx / particles
            for (const f of fx) { f.t -= dt; if (!f.e && !f.screen) f.y -= 40 * dt; }
            fx = fx.filter(f => f.t > 0);
            weather(dt);
            // ---- the castle door
            if (mode === "stage" && P.x + P.w > lv.castle.x + 95 && (P.y + P.h > GY - 80 || P.x > lv.castle.x + 140)) toBoss();
        }

        // ---------------------------------------------------------------- monsters
        function monster(m, dt) {
            const M = m.M, px = P.x + P.w / 2, py = P.y + P.h / 2, mx = m.x + m.w / 2, my = m.y + m.h / 2, dx = px - mx, adx = Math.abs(dx);
            m.t += dt; m.cool -= dt;
            if (m.ttl != null) { m.ttl -= dt; if (m.ttl <= 0) { m.dead = true; m.fade = 0.4; fx.push({ e: "💨", x: mx, y: my, t: 0.4, size: 30 }); return; } }
            const sp = M.sp || 60;
            const floorY = () => GY - m.h;
            const fallTo = () => { m.vy += 1500 * dt; m.y += m.vy * dt; const gy = floorY(); if (m.y >= gy && (mode === "boss" ? !AR.cloud : true)) { m.y = gy; m.vy = 0; m.onG = true; } else m.onG = false; if (m.y > H + 80) m.dead = true; };
            const range = m.range ||= rint(140, 260);
            switch (M.b) {
                case "walk": case "run": {
                    if (m.vx === 0) m.vx = sp;
                    m.x += m.vx * dt;
                    if (m.x < m.hx - range || m.x > m.hx + range || (mode === "boss" && (m.x < 0 || m.x > W - m.w))) { m.vx = -m.vx; m.x += m.vx * dt * 2; }
                    if (M.b === "run" && adx < 300 && m.cool <= 0) { m.vx = Math.sign(dx) * sp; m.cool = 1.5; }
                    if (!M.fly && !(mode === "stage" && ST.water === "all")) fallTo();
                    if (M.walker && m.cool <= 0 && adx < 480) { m.cool = rnd(1.8, 2.8); throwAt(m, M.proj || "🪨"); }
                    break;
                }
                case "hop":
                    fallTo();
                    if (m.onG && m.cool <= 0) { m.vy = -rnd(520, 700); m.vx = Math.sign(dx || 1) * rnd(80, 160); m.cool = rnd(0.9, 1.6); m.onG = false; }
                    if (!m.onG) m.x += m.vx * dt;
                    break;
                case "fly":
                    m.x += Math.sin(m.t * 0.8) * 60 * dt + Math.sign(dx) * 20 * dt; m.y = m.home + Math.sin(m.t * 2.2) * 22;
                    break;
                case "dive":
                    if (m.state === "idle") { m.y = m.home + Math.sin(m.t * 2) * 10; m.x += Math.sin(m.t) * 30 * dt; if (adx < 260 && m.cool <= 0) { m.state = "dive"; m.vx = dx * 1.3; m.vy = 430; } }
                    else if (m.state === "dive") { m.x += m.vx * dt; m.y += m.vy * dt; if (m.y > Math.min(GY - m.h, py)) m.state = "up"; }
                    else { m.y -= 260 * dt; if (m.y <= m.home) { m.state = "idle"; m.cool = rnd(1.5, 3); } }
                    break;
                case "chase":
                    if (adx < 520) { const d = Math.max(1, dist(px, py, mx, my)); m.x += (px - mx) / d * sp * dt; m.y += (py - my) / d * sp * dt; }
                    else m.y = m.home + Math.sin(m.t * 2) * 12;
                    break;
                case "charge":
                    fallTo();
                    if (m.state === "idle") { m.x += Math.sin(m.t) * 15 * dt; if (adx < 340 && m.cool <= 0) { m.state = "warn"; m.st = 0.4; m.dir = Math.sign(dx) || 1; } }
                    else if (m.state === "warn") { m.st -= dt; if (m.st <= 0) { m.state = "go"; m.st = 1.1; } }
                    else { m.x += m.dir * sp * dt; m.st -= dt; if (m.st <= 0 || (mode === "boss" && (m.x < 0 || m.x > W - m.w))) { m.state = "idle"; m.cool = rnd(1.4, 2.4); m.x = clamp(m.x, mode === "boss" ? 0 : -1e9, mode === "boss" ? W - m.w : 1e9); } }
                    break;
                case "throw":
                    if (!M.fly && !M.high && !M.para) fallTo();
                    if (M.para) { m.y = m.home + Math.sin(m.t * 1.5) * 18; m.x += Math.sin(m.t * 0.7) * 20 * dt; }
                    if (m.cool <= 0 && adx < 520) { m.cool = rnd(1.6, 2.6); throwAt(m, M.proj || "🪨", M.flat); }
                    break;
                case "shoot":
                    if (M.fly) m.y = m.home + Math.sin(m.t * 2) * 16; else fallTo();
                    if (m.cool <= 0 && adx < 560) { m.cool = rnd(1.8, 2.8); const d = Math.max(1, dist(px, py, mx, my)); const s = M.proj === "laser" ? 520 : 360;
                        foes.push(mkFoe(M.proj === "laser" ? "laser" : M.proj, mx, my, (px - mx) / d * s, (py - my) / d * s)); tone(1200, 0.05, "square", 0.02); }
                    break;
                case "fall":
                    if (m.hidden) { if (adx < 170 && m.cool <= 0) { m.hidden = false; m.y = mode === "boss" ? -30 : 10; m.x = M.e === "☄️" ? px - 140 * Math.sign(dx || 1) : m.x; m.vx = M.e === "☄️" ? Math.sign(dx || 1) * 140 : 0; m.vy = 80; if (M.tip) m.shakeT = 0.5; } }
                    else { if (m.shakeT > 0) { m.shakeT -= dt; m.x += Math.sin(m.t * 60) * 1.5; break; } m.vy += 1400 * dt; m.y += m.vy * dt; m.x += (m.vx || 0) * dt; if (m.y > GY - m.h) { m.dead = true; m.fade = 0.3; fx.push({ e: "💥", x: mx, y: GY - 10, t: 0.3, size: 34 }); } }
                    break;
                case "roll":
                    if (M.wobble && m.state === "idle") { m.x += Math.sin(m.t * 18) * 1.2; if (adx < 360 && m.cool <= 0) { m.state = "go"; m.vx = Math.sign(dx) * sp; } }
                    else { if (m.vx === 0) m.vx = -sp; m.x += m.vx * dt; m.rot = (m.rot || 0) + m.vx * dt / 20; if (m.x < m.hx - range * 1.6 || m.x > m.hx + range * 1.6 || (mode === "boss" && (m.x < 0 || m.x > W - m.w))) m.vx = -m.vx; }
                    fallTo();
                    break;
                case "ambush":
                    if (m.hidden) { if (adx < 200 && m.cool <= 0) { m.hidden = false; m.x = px - m.w / 2; m.y = GY; m.vy = -720; m.st = 0; } }
                    else { m.vy += 1400 * dt; m.y += m.vy * dt; if (m.y >= GY && m.vy > 0) { m.hidden = true; m.y = GY; m.cool = rnd(1.2, 2.2); } }
                    break;
                case "mine":
                    if (M.fly) m.y = m.home + Math.sin(m.t * 1.5) * 10; else fallTo();
                    if (dist(px, py, mx, my) < 46) { m.dead = true; m.fade = 0.1; boom(mx, my, 110); }
                    break;
                case "web":
                    fallTo();
                    if (m.vx === 0) m.vx = sp;
                    m.x += m.vx * dt; if (m.x < m.hx - range || m.x > m.hx + range) m.vx = -m.vx;
                    if (m.cool <= 0 && mode === "stage") { m.cool = rnd(1.6, 2.6); lv.webs.push({ x: m.x, y: GY - 10, w: 54, h: 12, ttl: 7 }); }
                    break;
                case "swim": case "fastswim": {
                    const s2 = M.b === "fastswim" ? 210 : 80;
                    if (M.b === "fastswim" && adx < 420) { m.vx = Math.sign(dx) * s2; m.y += Math.sign(py - my) * 70 * dt; }
                    else { if (m.vx === 0) m.vx = s2; if (m.x < m.hx - range || m.x > m.hx + range) m.vx = -m.vx; }
                    m.x += m.vx * dt; m.y += Math.sin(m.t * 2) * 20 * dt;
                    const wt = mode === "boss" ? bossWater() : lv.water.find(q => m.x > q.x0 - 200 && m.x < q.x1 + 200);
                    if (wt) m.y = clamp(m.y, wt.top + 6, GY - m.h);
                    else if (mode === "boss") { m.dead = true; m.fade = 0.3; }
                    break;
                }
                case "float":
                    m.vx = m.vx || rnd(-1, 1) * sp; m.vy = m.vy || rnd(-1, 1) * sp * 0.6;
                    if (Math.random() < dt * 0.5) { m.vx = rnd(-1, 1) * sp; m.vy = rnd(-1, 1) * sp * 0.6; }
                    m.x += m.vx * dt; m.y += m.vy * dt;
                    if (m.y < 60 || m.y > GY - m.h - 10) m.vy = -m.vy;
                    if (Math.abs(m.x - m.hx) > range * 1.5) m.vx = Math.sign(m.hx - m.x) * Math.abs(m.vx);
                    if (mode === "boss") m.x = clamp(m.x, 0, W - m.w);
                    m.y = clamp(m.y, 50, GY - m.h);
                    break;
                case "gift":
                    fallTo();
                    if (dist(px, py, mx, my) < 70 && !m.open) openGift(m);
                    break;
                case "moon":
                    if (m.state === "idle") { m.x += clamp(dx, -1, 1) * 140 * dt; m.y = m.home + Math.sin(m.t * 2) * 8; if (adx < 30 && m.cool <= 0) { m.state = "down"; } }
                    else if (m.state === "down") { m.y += 620 * dt; if (m.y > py - 10) m.state = "up"; }
                    else { m.y -= 300 * dt; if (m.y <= m.home) { m.state = "idle"; m.cool = rnd(1.5, 2.5); } }
                    break;
                case "push":
                    m.y = m.home + Math.sin(m.t * 2) * 14;
                    if (m.cool <= 0 && adx < 330) { m.cool = rnd(2, 3); P.vx += Math.sign(dx || 1) * 520; P.pushT = 0.4; fx.push({ txt: "🌬️ 휘이잉~", x: mx, y: my - 30, t: 0.8, c: "#e0f2fe" }); m.blow = 0.6; }
                    m.blow = Math.max(0, (m.blow || 0) - dt);
                    break;
                case "stretch":
                    fallTo();
                    if (m.ext <= 0 && m.cool <= 0 && adx < 230) { m.ext = 0.01; m.dir = Math.sign(dx) || 1; }
                    if (m.ext > 0) { m.ext += dt; if (m.ext > 0.8) { m.ext = 0; m.cool = rnd(1.2, 2); } }
                    break;
                case "drop":
                    m.x += Math.sin(m.t * 0.6) * 70 * dt + clamp(dx, -1, 1) * 30 * dt; m.y = m.home + Math.sin(m.t * 2) * 10;
                    if (m.cool <= 0 && adx < 60) { m.cool = rnd(1, 1.8); foes.push(mkFoe(M.proj || "💧", mx, my + 20, 0, 160, { grav: 700 })); }
                    break;
                case "statue":
                    if (M.breaks && adx < 160 && !m.broke) { m.broke = true; m.dead = true; m.fade = 0.3; fx.push({ e: "💥", x: mx, y: my, t: 0.4, size: 40 }); lv.mons.push(mkMon(M.breaks, m.x, GY - 40)); }
                    break;
            }
            if (P.pushT) P.pushT = Math.max(0, P.pushT - dt) || 0;
            if (m.dead || m.hidden) return;
            // the stretch reach (snake / vine / tentacle) hurts too
            const body = { x: m.x, y: m.y, w: m.w, h: m.h };
            if (M.b === "stretch" && m.ext > 0) { const reach = Math.sin(Math.min(1, m.ext / 0.4) * Math.PI / 2) * 170; if (m.dir > 0) body.w += reach; else { body.x -= reach; body.w += reach; } }
            // my shots kill it
            for (const s of shots) if (s.life > 0 && hit({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, { x: m.x, y: m.y, w: m.w, h: m.h })) { s.life = 0; killMon(m); return; }
            // stomped from above
            if (P.vy > 60 && P.y + P.h - P.vy * dt <= m.y + 10 && hit(P, { x: m.x, y: m.y, w: m.w, h: m.h })) { killMon(m); P.vy = -460; P.dbl = false; tone(700, 0.06, "square", 0.03); return; }
            if (hit(P, body)) { if (M.b === "gift" && m.open) return; hurt(GC_HIT, M.e); }
        }
        function killMon(m) {
            if (m.dead) return;
            m.dead = true; m.fade = 0.4; stats.kills++;
            fx.push({ e: "✨", x: m.x + m.w / 2, y: m.y + m.h / 2, t: 0.4, size: 30 });
            tone(330, 0.07, "square", 0.03, 0, 120);
            if (m.M.b === "mine") boom(m.x + m.w / 2, m.y + m.h / 2, 60);
            if (m.M.b === "gift" && !m.open) openGift(m);
            const r = Math.random(), list = mode === "boss" ? bossItems : lv.items;
            if (r < 0.096) list.push(mkItem("ammo", m.x + 4, m.y, { vy: -200, ttl: mode === "boss" ? 8 : null })); // 70% fewer drops
            else if (r < 0.132) list.push(mkItem("energy", m.x + 4, m.y, { vy: -200, ttl: mode === "boss" ? 8 : null }));
        }
        function openGift(m) {
            m.open = true; m.dead = true; m.fade = 0.3;
            const r = Math.random(), list = mode === "boss" ? bossItems : lv.items;
            if (r < 0.105) { list.push(mkItem("ammo", m.x, m.y - 10, { vy: -260, ttl: mode === "boss" ? 8 : null })); fx.push({ txt: "🎁 무기!", x: m.x, y: m.y - 20, t: 1, c: "#7dd3fc" }); }
            else if (r < 0.195) { list.push(mkItem("energy", m.x, m.y - 10, { vy: -260, ttl: mode === "boss" ? 8 : null })); fx.push({ txt: "🎁 에너지!", x: m.x, y: m.y - 20, t: 1, c: "#fde047" }); }
            else if (r < 0.65) fx.push({ txt: "🎁 빈 상자…", x: m.x, y: m.y - 20, t: 1, c: "#cbd5e1" }); // 70% fewer gift pickups (attack odds unchanged)
            else { fx.push({ txt: "🎁 꽝! 공격!", x: m.x, y: m.y - 20, t: 1, c: "#f87171" }); boom(m.x + m.w / 2, m.y + m.h / 2, 100); }
        }
        function throwAt(m, e, flat = false) {
            const px = P.x + P.w / 2, py = P.y + P.h / 2, mx = m.x + m.w / 2, my = m.y + m.h / 2;
            if (flat) { const d = Math.max(1, dist(px, py, mx, my)); foes.push(mkFoe(e, mx, my, (px - mx) / d * 380, (py - my) / d * 380)); return; }
            const tt = 0.9, vx = (px - mx) / tt, vy = (py - my) / tt - 0.5 * 900 * tt;
            foes.push(mkFoe(e, mx, my, vx, vy, { grav: 900 }));
        }

        // ---------------------------------------------------------------- enemy shots
        function mkFoe(e, x, y, vx, vy, o = {}) { return { e, x, y, vx, vy, r: o.size ? o.size / 2.4 : e === "laser" ? 7 : 12, life: o.ttl ?? 5, ...o }; }
        function foesUpdate(dt) {
            const px = P.x + P.w / 2, py = P.y + P.h / 2;
            for (const s of foes) {
                s.t = (s.t || 0) + dt;
                if (s.homing) { const d = Math.max(1, dist(px, py, s.x, s.y)), sp = s.sp || 220; s.vx += ((px - s.x) / d * sp - s.vx) * dt * 1.8; s.vy += ((py - s.y) / d * sp - s.vy) * dt * 1.8; }
                if (s.float) { const d = Math.max(1, dist(px, py, s.x, s.y)); s.vx += (px - s.x) / d * 40 * dt; s.vy += ((py - s.y) / d * 40 - 10) * dt; }
                if (s.sway) s.vx = Math.sin(s.t * 3 + s.ph) * 90;
                if (s.grav) s.vy += s.grav * dt;
                s.x += s.vx * dt; s.y += s.vy * dt;
                if (s.grow) s.r = Math.min(34, s.r + 8 * dt);
                if (s.roll) { s.y = (mode === "boss" && AR.cloud ? s.y : GY - s.r); s.rot = (s.rot || 0) + s.vx * dt / Math.max(8, s.r); }
                const minX = mode === "boss" ? 0 : cam - 200, maxX = mode === "boss" ? W : cam + W + 200;
                if (s.bounce) {
                    if (s.x - s.r < minX || s.x + s.r > maxX) { s.vx = -s.vx; s.x = clamp(s.x, minX + s.r, maxX - s.r); }
                    if (s.y - s.r < 30 || s.y + s.r > GY) { s.vy = -s.vy; s.y = clamp(s.y, 30 + s.r, GY - s.r); }
                } else if (s.roll && (s.x < minX - 20 || s.x > maxX + 20)) s.life = 0;
                if (!s.persist) s.life -= dt;
                // landing (bombs / mutant liquid / gold)
                if (!s.bounce && !s.roll && s.y + s.r >= GY && s.vy > 0 && (mode === "boss" ? !AR.cloud : true)) {
                    if (s.boom) { s.life = 0; boom(s.x, s.y, 90); continue; }
                    if (s.spawn) { s.life = 0; bossMons.push(mkMon(s.spawn, s.x - 18, GY - 40, s.spawnTtl || 3)); fx.push({ e: "💦", x: s.x, y: GY - 10, t: 0.4, size: 36 }); continue; }
                    if (s.grav && !s.float) { s.life = 0; continue; }
                }
                if (s.y > H + 60 || s.y < -200) s.life = 0;
                // my shots can break the ones that stay (saw blades, balloons, balls, hands …)
                if (s.shootable) for (const q of shots) if (q.life > 0 && dist(q.x, q.y, s.x, s.y) < s.r + q.r + 4) { q.life = 0; s.hp = (s.hp || 1) - 1; if (s.hp <= 0) { s.life = 0; fx.push({ e: "💥", x: s.x, y: s.y, t: 0.3, size: 34 }); if (s.boom) boom(s.x, s.y, 60); } break; }
                if (s.life <= 0) continue;
                if (s.warmup && s.t < s.warmup) continue;
                if (dist(px, py, s.x, s.y) < s.r + 16) {
                    if (s.boom) { s.life = 0; boom(s.x, s.y, 90); continue; }
                    if (!s.persist && !s.keep) s.life = 0;
                    if (s.master) { trapPlayer(3, true); continue; }
                    if (s.trap) { trapPlayer(s.trap); continue; }
                    if (s.freeze && P.inv <= 0) { P.frozen = s.freeze; fx.push({ txt: "🧊 빙결!", x: P.x, y: P.y - 20, t: 1, c: "#bae6fd" }); }
                    if (s.poison && P.inv <= 0) { P.poison = s.poison; P.poisonT = 1; fx.push({ txt: "☠️ 독에 걸렸다!", x: P.x, y: P.y - 20, t: 1.2, c: "#a3e635" }); }
                    hurt(GC_HIT, s.e);
                }
            }
            foes = foes.filter(s => s.life > 0);
        }
        function trapPlayer(sec, master = false) {
            if (P.trap > 0 || P.inv > 0) return;
            P.trap = sec; P.trapV = [rnd(-1, 1) * 120, -rnd(60, 120)];
            fx.push({ txt: master ? "🟣 마스터볼에 갇혔다!" : "🫧 갇혔다!", x: P.x, y: P.y - 20, t: 1.2, c: "#e9d5ff" });
            tone(300, 0.2, "sine", 0.05, 0, 600);
            if (master) setTimeout(() => { if (!ended && P.trap > 0) killNow("마스터볼에 갇힘"); }, 600);
        }

        // ================================================================ the boss room
        let sludgeNow = false, bossMons = [], bossItems = [], waterLv = AR.water || 0, waterTarget = AR.water || 0, lavaT = 0, lavaWarn = 0, ammoDrop = 4;
        const bossWater = () => waterLv > 0.01 ? { x0: 0, x1: W, top: GY - waterLv * (GY - 40), sludge: sludgeNow } : null;
        function toBoss() {
            halt();
            mode = "intro";
            foes = []; shots = []; hazards = []; bossMons = []; bossItems = [];
            const keepE = P.energy, keepA = P.ammo;
            const start = AR.cloud ? AR.plats[0] : null;
            P = newPlayer(start ? start.x + 30 : 80, start ? start.y - 60 : GY - 60);
            P.energy = keepE; P.ammo = Math.max(keepA, 10);
            const sz = B0.final ? 128 : 110;
            B = { x: 700, y: AR.cloud ? AR.plats[3].y - sz : GY - sz, w: sz * 0.8, h: sz * 0.8, sz, vx: 0, vy: 0, hp: GC_ENERGY, face: -1, act: null, cool: 1.8, inv: 0, ground: false,
                e: B0.e, acc: B0.acc, weapons: B0.weapons, formI: -1, forms: B0.forms || null, flyer: !!(B0.flyer || AR.cloud), swimmer: !!(B0.swimmer || AR.water >= 1), rooted: !!B0.rooted, attacks: 0, speedMul: 1 };
            if (AR.dolls) dolls = [80, 250, 720, 880].map(x => ({ x, y: GY - 46, hx: x, e: pick(["🪆", "🎎", "🧸", "🤡"]), act: 0 }));
            if (AR.mirrors) mirrors = [120, 330, 630, 840].map(x => ({ x, y: 70, broken: 0 }));
            if (AR.mons) for (let i = 0; i < 3; i++) bossMons.push(mkMon(AR.mons, rint(100, 800), rint(Math.round(GY - waterLv * (GY - 40)) + 30, GY - 50)));
            bossTime = GC_BOSS_SEC;
            lv = { water: bossWater() ? [bossWater()] : [], L: W, ground: [], plats: [], mons: [], items: [], webs: [] };
            intro();
        }
        let dolls = [], mirrors = [];
        async function intro() {
            hidePanel();
            const nameEl = h("div.gc-intro-name", "");
            const bar = h("div.gc-intro-bar", h("i"));
            showPanel(h("div.gc-intro", { style: { "--bc": B0.color } }, h("div.gc-intro-face", h("span", B0.e), B0.acc ? h("span.gc-acc", B0.acc) : null), nameEl, bar,
                h("small", `${GC_ZONE_BY_ID[B0.zone].emoji} ${GC_ZONE_BY_ID[B0.zone].name}${B0.final ? " · 👑 FINAL BOSS" : ""} · 제한 시간 2분 30초`)));
            Sound.bgmStop?.();
            const full = B0.name.toUpperCase();
            for (let i = 1; i <= full.length; i++) { if (ended) return; nameEl.textContent = full.slice(0, i); tone(900, 0.04, "square", 0.03); await sleep(70); }
            for (let i = 0; i <= 20; i++) { if (ended) return; bar.firstChild.style.width = `${i * 5}%`; tone(400 + i * 30, 0.03, "square", 0.02); await sleep(45); }
            await sleep(400);
            if (ended) return;
            showPanel(h("div.gc-intro", h("div.gc-ready-txt", "READY")));
            await sleep(900);
            if (ended) return;
            hidePanel(); mode = "boss"; go();
        }

        // ---------------------------------------------------------------- the boss AI
        const bc = () => ({ x: B.x + B.w / 2, y: B.y + B.h / 2 });
        function curWeapons() {
            if (B.dragon) return B.dragon.weapons;
            if (B.forms && B.formI >= 0) return B.forms[B.formI].weapons;
            return B.weapons;
        }
        function bossUpdate(dt) {
            if (B.dead) return;
            B.inv = Math.max(0, B.inv - dt);
            B.shield = Math.max(0, (B.shield || 0) - dt);
            const pc = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
            // 💧 water level (flood)
            waterLv += (waterTarget - waterLv) * Math.min(1, dt * 1.5);
            lv = { water: bossWater() ? [bossWater()] : [], L: W, ground: [], plats: [], mons: [], items: [], webs: [] };
            // 🔥 lava floor
            if (lavaWarn > 0) { lavaWarn -= dt; if (lavaWarn <= 0) lavaT = lavaT || 0; }
            if (lavaT > 0) { lavaT -= dt; if (P.ground && P.y + P.h >= GY - 2 && !P.water) hurt(GC_HIT, "용암"); }
            // 🔋 ammo keeps coming in the boss room
            ammoDrop -= dt;
            // 🎁 every 5–8 s an ammo (weapon) / energy pickup pops up at a random spot in reach (sometimes both) · it floats there for 10 s
            if (ammoDrop <= 0) {
                ammoDrop = rnd(16.7, 26.7); // 70% fewer than the old 5–8 s
                const kinds = Math.random() < 0.3 ? ["ammo", "energy"] : [Math.random() < 0.5 ? "ammo" : "energy"];
                for (const k of kinds) { const x = rint(40, W - 70), y = rint(GY - 230, GY - 50); bossItems.push(mkItem(k, x, y, { ttl: 10 })); fx.push({ e: "✨", x: x + 13, y: y + 13, t: 0.5, size: 40 }); }
            }
            bossItems = bossItems.filter(it => !it.got);
            // 🐉 Imaginus Rex: the giant dimension dragon
            if (B0.dragon && !B.dragon && B.hp <= B0.dragon.at) { B.dragon = B0.dragon; B.act = null; B.e = B0.dragon.e; B.acc = null; B.sz = 150; B.w = B.h = 120; B.flyer = true; B.cool = 1; banner(`🐉 ${B0.dragon.name}로 변신!`, "#22d3ee"); shake = 1; Sound.boom?.(); }
            // 😈 Freakshow Prime: the last fusion form at low energy
            if (B.forms && B.hp <= 25 && !(B.formI >= 0 && B.forms[B.formI].final)) { B.formI = B.forms.findIndex(f => f.final); B.e = B.forms[B.formI].e; B.acc = null; B.act = null; B.cool = 1; banner(`😈 ${B.forms[B.formI].name}!`, "#f43f5e"); shake = 1; }
            // ---- the current action
            if (B.act) {
                B.act.t += dt;
                const fn = ACTIONS[B.act.w.a] || ACTIONS.shot;
                const done = fn.update ? fn.update(B.act, dt) : B.act.t > 0.6;
                if (done) { fn.end?.(B.act); B.act = null; B.cool = rnd(0.7, 1.4) / B.speedMul; }
            } else {
                idle(dt, pc);
                B.cool -= dt;
                if (B.cool <= 0) {
                    let wpn;
                    if (B.forms && !(B.formI >= 0 && B.forms[B.formI].final) && (B.formI < 0 || B.attacks % 3 === 2)) wpn = { a: "form", name: "변신!" };
                    else wpn = pick(curWeapons());
                    startAct(wpn);
                }
            }
            // physics
            bossPhysics(dt);
            // touching the boss
            if (!B.hidden && !B.ghostT && hit(P, { x: B.x + 8, y: B.y + 8, w: B.w - 16, h: B.h - 16 })) hurt(GC_HIT, B0.name);
            // my shots → the boss / decoys / walls
            const dmg = gear.upgrade ? GC_SHOT_DMG_UP : GC_SHOT_DMG;
            for (const s of shots) {
                if (s.life <= 0) continue;
                const sb = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
                const wall = hazards.find(z => z.blocks && hit(sb, z));
                if (wall) { s.life = 0; fx.push({ txt: "막힘", x: s.x, y: s.y - 10, t: 0.4, c: "#cbd5e1" }); continue; }
                const dc = decoys.find(d => hit(sb, d));
                if (dc) { s.life = 0; fx.push({ txt: "MISS (가짜!)", x: s.x, y: s.y - 10, t: 0.6, c: "#cbd5e1" }); continue; }
                const cl = clones.find(c => hit(sb, c));
                if (cl) { s.life = 0; cl.hp--; if (cl.hp <= 0) cl.t = 0; continue; }
                if (B.hidden) continue;
                if (!hit(sb, { x: B.x, y: B.y, w: B.w, h: B.h })) continue;
                s.life = 0;
                if (B.shield > 0 || B.box) { fx.push({ txt: B.box ? "📦 막힘!" : "🛡️ 막힘!", x: s.x, y: s.y - 10, t: 0.5, c: "#e5e7eb" }); tone(1500, 0.04, "square", 0.02); continue; }
                B.hp = Math.max(0, B.hp - dmg); B.inv = 0.12;
                fx.push({ txt: `−${dmg}`, x: s.x, y: s.y - 10, t: 0.6, c: "#f87171" });
                tone(260, 0.06, "square", 0.04, 0, 140);
                if (B.hp <= 0) return bossDown();
            }
        }
        function idle(dt, pc) {
            const c = bc();
            if (B.rooted) { B.vx = 0; return; }
            if (B.flyer || B.swimmer) {
                const ty = B.swimmer ? clamp(pc.y - B.h / 2, 60, GY - B.h) : 90 + Math.sin(clock * 1.3) * 40;
                const tx = clamp(pc.x + (c.x > pc.x ? 240 : -240) - B.w / 2, 10, W - B.w - 10);
                B.vx = (tx - B.x) * 1.4; B.vy = (ty - B.y) * 1.6;
            } else {
                const want = c.x > pc.x ? pc.x + 260 : pc.x - 260;
                B.vx = clamp((want - c.x) * 1.5, -170, 170) * B.speedMul;
                if (B.ground && Math.random() < dt * 0.4) { B.vy = -620; B.ground = false; }
            }
            B.face = pc.x < c.x ? -1 : 1;
        }
        function bossPhysics(dt) {
            const free = B.flyer || B.swimmer || B.noGrav;
            if (!free) B.vy += 1900 * dt;
            B.x += B.vx * dt; B.y += B.vy * dt;
            B.x = clamp(B.x, 0, W - B.w);
            if (B.y < 20) { B.y = 20; if (B.vy < 0) B.vy = 0; }
            B.ground = false;
            if (!free) {
                const floor = AR.cloud ? null : GY;
                let landed = false;
                for (const pl of AR.cloud ? AR.plats : []) if (B.vy >= 0 && B.x + B.w > pl.x && B.x < pl.x + pl.w && B.y + B.h >= pl.y && B.y + B.h <= pl.y + 30) { B.y = pl.y - B.h; B.vy = 0; landed = true; }
                if (floor != null && B.y + B.h >= floor) { B.y = floor - B.h; B.vy = 0; landed = true; }
                if (!landed && AR.cloud && B.y > GY - B.h) { B.y = GY - B.h; B.vy = 0; landed = true; } // bosses never fall off
                B.ground = landed;
            } else B.y = clamp(B.y, 20, GY - B.h);
        }
        function startAct(w) {
            B.attacks++;
            const fn = ACTIONS[w.a] || ACTIONS.shot;
            B.act = { w, t: 0, n: 0 };
            if (w.name) fx.push({ txt: w.name, x: clamp(B.x + B.w / 2 - 40, 20, W - 160), y: B.y - 16, t: 1.3, c: "#fef08a", label: true });
            fn.start?.(B.act);
        }
        // fire helpers
        function aimShot(w, i = 0, n = 1) {
            const c = bc(), px = P.x + P.w / 2, py = P.y + P.h / 2;
            let ang = Math.atan2(py - c.y, px - c.x);
            if (n > 1) ang += ((i / (n - 1)) - 0.5) * (w.spread || 0.3) * 2;
            if (w.back) ang += Math.PI;
            const sp = (w.sp || 320) * B.speedMul, o = { size: w.size, bounce: w.bounce, persist: w.persist, trap: w.trap, freeze: w.freeze, poison: w.poison, boom: w.boom, master: w.master, spawn: w.spawn, spawnTtl: w.spawnTtl, spin: w.spin, grow: w.grow };
            if (w.persist || w.boom || w.float || w.ball) o.shootable = true;
            if (w.e === "laser") return foes.push(mkFoe("laser", c.x, c.y, Math.cos(ang) * sp, Math.sin(ang) * sp));
            if (w.roll || w.ground) return foes.push(mkFoe(w.e, c.x, GY - 20, Math.sign(px - c.x || 1) * sp, 0, { ...o, roll: true, ttl: 6 }));
            if (w.grav) { const tt = 0.9, dx = px - c.x + rnd(-60, 60); return foes.push(mkFoe(w.e, c.x, c.y, dx / tt, (py - c.y) / tt - 0.5 * 900 * tt, { ...o, grav: 900 })); }
            if (w.float) return foes.push(mkFoe(w.e, c.x, c.y, Math.cos(ang) * 120, Math.sin(ang) * 120, { ...o, float: true, ttl: 6 }));
            foes.push(mkFoe(w.e, c.x, c.y, Math.cos(ang) * sp, Math.sin(ang) * sp, { ...o, ttl: w.ttl ?? (w.persist ? 99 : 4) }));
        }
        const pX = () => P.x + P.w / 2;
        const addHaz = z => { hazards.push({ t: 0, ...z }); return z; };
        // ---------------------------------------------------------------- weapon actions
        const ACTIONS = {
            dash: {
                start: a => { a.dir = Math.sign(pX() - bc().x) || 1; a.phase = "warn"; a.left = a.w.n || 1; B.vx = 0; },
                update: (a, dt) => {
                    if (a.phase === "warn") { B.vx = 0; if (a.t > 0.4) { a.phase = "go"; a.t0 = a.t; a.dir = Math.sign(pX() - bc().x) || 1; B.vx = a.dir * a.w.sp * B.speedMul; B.vy = 0; if (a.w.aim && (B.flyer || B.swimmer)) { const d = Math.max(1, dist(pX(), P.y, bc().x, bc().y)); B.vx = (pX() - bc().x) / d * a.w.sp; B.vy = (P.y - bc().y) / d * a.w.sp; } tone(180, 0.15, "sawtooth", 0.04, 0, 400); } return false; }
                    if (!(B.flyer || B.swimmer)) B.vy = Math.min(B.vy, 0);
                    if (a.w.e && Math.random() < dt * 20) fx.push({ e: a.w.e, x: bc().x - a.dir * 30, y: bc().y, t: 0.25, size: 30 });
                    if (B.x <= 1 || B.x >= W - B.w - 1 || a.t - a.t0 > 2) { B.vx = 0; B.vy = 0; a.left--; if (a.left <= 0) return true; a.phase = "warn"; a.t = 0; }
                    return false;
                }
            },
            crossdash: {
                start: a => { a.phase = "up"; B.noGrav = true; },
                update: (a, dt) => {
                    if (a.phase === "up") { B.vx = 0; B.vy = (clamp(P.y - 20, 60, GY - B.h) - B.y) * 4; if (a.t > 0.6) { a.phase = "go"; a.dir = B.x > W / 2 ? -1 : 1; B.vx = a.dir * a.w.sp; B.vy = 0; tone(150, 0.3, "sawtooth", 0.05, 0, 900); } return false; }
                    fx.push({ e: "💨", x: bc().x - a.dir * 50, y: bc().y, t: 0.2, size: 26 });
                    return (a.dir > 0 && B.x >= W - B.w - 2) || (a.dir < 0 && B.x <= 2) || a.t > 3;
                },
                end: () => { B.noGrav = false; B.vx = 0; }
            },
            jump: {
                start: a => { a.left = a.w.n || 3; a.air = false; B.noGrav = false; if (B.flyer) { a.wasFly = true; B.flyer = false; } },
                update: (a) => {
                    if (B.ground && !a.air) { if (a.left <= 0) return true; a.left--; a.air = true; B.vy = a.w.fast ? -900 : -760; B.vx = clamp(pX() - bc().x, -1, 1) * (a.w.fast ? 520 : 300); B.ground = false; tone(300, 0.08, "square", 0.03, 0, 500); }
                    else if (a.air && B.ground) { a.air = false; B.vx = 0; shake = 0.2; }
                    return a.t > 6;
                },
                end: a => { if (a.wasFly) B.flyer = true; B.vx = 0; }
            },
            shot: {
                update: a => { const n = a.w.n || 1; while (a.n < n && a.t > 0.25 + a.n * (a.w.spread ? 0.05 : 0.28)) { aimShot(a.w, a.n, a.w.spread ? n : 1); a.n++; tone(700, 0.05, "square", 0.025); } return a.t > 0.5 + n * 0.3; }
            },
            radial: {
                update: a => { if (a.n === 0 && a.t > 0.35) { a.n = 1; const c = bc(), n = a.w.n || 8; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; foes.push(mkFoe(a.w.e, c.x, c.y, Math.cos(an) * a.w.sp, Math.sin(an) * a.w.sp, { ttl: 3 })); } noise?.(0.15, 0.05); } return a.t > 1; }
            },
            rain: {
                start: a => { a.xs = Array.from({ length: a.w.n || 6 }, (_, i) => i === 0 ? pX() : rint(40, W - 40)); a.done = 0; },
                update: a => {
                    const warn = a.w.warn ?? 0;
                    if (a.n === 0) { a.n = 1; if (warn) a.xs.forEach(x => addHaz({ kind: "mark", x, dur: warn, color: a.w.bolt ? "#fde047" : "#f87171" })); }
                    if (!a.done && a.t > warn) {
                        a.done = 1;
                        a.xs.forEach((x, i) => {
                            if (a.w.bolt) addHaz({ kind: "bolt", x, dur: 0.35, hurt: true });
                            else foes.push(mkFoe(a.w.e, x + (a.w.sway ? rnd(-30, 30) : 0), -20 - i * (a.w.sway ? 60 : 30), 0, a.w.sp || 380, { size: a.w.size, sway: a.w.sway, ph: rnd(0, 6), ttl: 4 }));
                        });
                        if (a.w.bolt) { noise?.(0.3, 0.1); shake = 0.3; }
                    }
                    return a.t > warn + 1;
                }
            },
            homing: { update: a => { const n = a.w.n || 2; while (a.n < n && a.t > 0.3 + a.n * 0.35) { const c = bc(); foes.push(mkFoe(a.w.e, c.x, c.y, rnd(-150, 150), -200, { homing: true, sp: a.w.sp, ttl: 4.5, shootable: true })); a.n++; tone(500, 0.08, "sawtooth", 0.03, 0, 300); } return a.t > 0.5 + n * 0.4; } },
            summon: {
                update: a => {
                    if (a.n === 0 && a.t > 0.4) {
                        a.n = 1;
                        for (let i = 0; i < (a.w.n || 2); i++) {
                            const k = Array.isArray(a.w.m) ? pick(a.w.m) : a.w.m, M = MON(k);
                            const air = M?.fly || ["fly", "dive", "chase", "float", "drop", "moon", "push"].includes(M?.b);
                            const swim = ["swim", "fastswim"].includes(M?.b);
                            const x = clamp(bc().x + rnd(-260, 260), 20, W - 60);
                            const y = air ? rint(80, 220) : swim ? rint(Math.round(GY - waterLv * (GY - 40)) + 20, GY - 50) : GY - (M?.size || 40);
                            const m = mkMon(k, x, y, a.w.ttl || 3);
                            if (M?.b === "fall") { m.hidden = false; m.y = -20; m.vy = 60; }
                            if (M?.b === "ambush") m.cool = 0.2;
                            bossMons.push(m);
                            fx.push({ e: "✨", x: x + 18, y: y + 18, t: 0.5, size: 40 });
                        }
                        tone(520, 0.12, "triangle", 0.04, 0, 900);
                    }
                    return a.t > 0.9;
                }
            },
            teleport: {
                start: a => { a.left = a.w.n || 1; a.phase = "out"; },
                update: a => {
                    if (a.phase === "out") { B.hidden = true; B.vx = 0; B.vy = 0; if (a.t > 0.45) { B.x = clamp(pX() + pick([-1, 1]) * rnd(150, 260) - B.w / 2, 0, W - B.w); B.y = B.flyer || B.swimmer ? clamp(P.y - 40, 40, GY - B.h) : (AR.cloud ? pick(AR.plats).y - B.h : GY - B.h); a.phase = "in"; a.t = 0; tone(1400, 0.1, "sine", 0.03, 0, 300); } return false; }
                    B.hidden = false;
                    if (a.t > 0.5) { a.left--; if (a.left <= 0) return true; a.phase = "out"; a.t = 0; aimShot({ e: "✨", sp: 360 }); }
                    return false;
                },
                end: () => { B.hidden = false; }
            },
            fly: {
                start: a => { a.phase = "up"; B.noGrav = true; a.wasFly = B.flyer; B.flyer = false; },
                update: a => {
                    if (a.phase === "up") { B.vx = (pX() - bc().x) * 1.5; B.vy = (40 - B.y) * 3; if (a.t > 1.1) { a.phase = "down"; B.vx = 0; B.vy = 820; tone(200, 0.25, "sawtooth", 0.05, 0, 900); } return false; }
                    if (B.y >= GY - B.h - 2 || (AR.cloud && a.t > 1.8)) { shake = 0.3; if (!a.landed) { a.landed = true; foes.push(mkFoe("💨", bc().x - 30, GY - 16, -260, 0, { roll: true, ttl: 1.2 }), mkFoe("💨", bc().x + 30, GY - 16, 260, 0, { roll: true, ttl: 1.2 })); } }
                    return a.t > 2.1;
                },
                end: a => { B.noGrav = false; B.flyer = a.wasFly; }
            },
            burrow: {
                start: a => { a.phase = "down"; B.vx = 0; },
                update: a => {
                    if (a.phase === "down") { B.hidden = true; if (a.t > 0.3 && !a.marked) { a.marked = true; a.tx = pX(); addHaz({ kind: "mark", x: a.tx, dur: 0.9, color: "#a16207" }); } if (a.t > 1.2) { a.phase = "up"; B.hidden = false; B.x = clamp(a.tx - B.w / 2, 0, W - B.w); B.y = a.w.from === "below" ? H : GY - 10; B.vy = a.w.stay ? -300 : -1100; B.noGrav = !!a.w.from; shake = 0.4; noise?.(0.2, 0.08); } return false; }
                    if (a.w.from === "below") { B.vy = -900; if (B.y < 140) { B.noGrav = false; return true; } return false; }
                    if (a.w.stay) { B.y = Math.max(GY - B.h, B.y); if (B.y <= GY - B.h + 1) { B.y = GY - B.h; return true; } }
                    return a.t > 0.9;
                },
                end: () => { B.hidden = false; B.noGrav = false; }
            },
            bounce: {
                start: a => { a.wasFly = B.flyer; B.flyer = false; B.noGrav = true; B.ball = true; const an = rnd(-2.6, -0.5); B.vx = Math.cos(an) * a.w.sp; B.vy = a.w.ground ? 0 : Math.sin(an) * a.w.sp; },
                update: (a, dt) => {
                    if (B.x <= 0 || B.x >= W - B.w - 0.5) { B.vx = -B.vx; tone(400, 0.03, "square", 0.02); }
                    if (!a.w.ground && (B.y <= 21 || B.y >= GY - B.h - 0.5)) { B.vy = -B.vy; tone(400, 0.03, "square", 0.02); }
                    if (a.w.ground) B.y = GY - B.h;
                    B.spin = (B.spin || 0) + dt * 14 * Math.sign(B.vx || 1);
                    return a.t > (a.w.dur || 3);
                },
                end: a => { B.ball = false; B.noGrav = false; B.flyer = a.wasFly; B.spin = 0; B.vx = 0; B.vy = 0; }
            },
            invert: { start: a => { P.invert = a.w.dur || 4; screenFx = { k: "glitch", t: 1 }; fx.push({ txt: "🔁 조작 반전!", x: P.x - 20, y: P.y - 24, t: 1.4, c: "#4ade80" }); }, update: a => a.t > 0.8 },
            screen: { start: a => { screenFx = { k: a.w.k, t: a.w.dur || 3, max: a.w.dur || 3 }; if (a.w.k === "snowstorm") for (let i = 0; i < 3; i++) foes.push(mkFoe("❄️", rint(40, W - 40), -20, rnd(-60, 60), 300, { ttl: 3 })); }, update: a => a.t > 0.7 },
            vortex: {
                start: a => { a.v = addHaz({ kind: "vortex", e: a.w.e, x: clamp(pX() + rnd(-200, 200), 120, W - 120), y: a.w.kill ? rnd(180, 300) : GY - 60, dur: a.w.dur || 3, pull: a.w.pull || 180, kill: a.w.kill }); },
                update: a => a.t > (a.w.dur || 3) * 0.6
            },
            wind: {
                start: a => { a.dir = Math.sign(pX() - bc().x) || 1; a.froze = false; },
                update: (a, dt) => {
                    P.vx += a.dir * a.w.force * dt * 3; P.pushT = 0.3;
                    if (Math.random() < dt * 30) fx.push({ txt: "〰️", x: bc().x + a.dir * rnd(40, 500), y: rnd(GY - 250, GY - 20), t: 0.4, c: "#e0f2fe" });
                    if (a.w.freeze && !a.froze && Math.abs(pX() - bc().x) < 420 && P.inv <= 0) { a.froze = true; P.frozen = a.w.freeze; hurt(GC_HIT, "얼음바람"); fx.push({ txt: "🧊 꽁꽁!", x: P.x, y: P.y - 20, t: 1, c: "#bae6fd" }); }
                    return a.t > (a.w.dur || 2);
                }
            },
            beam: {
                start: a => {
                    const c = bc(), n = a.w.n || 1;
                    a.lines = [];
                    if (a.w.dir === "v") { for (let i = 0; i < n; i++) a.lines.push({ x1: i === 0 ? pX() : rint(40, W - 40), y1: 0, x2: null, y2: GY }); a.lines.forEach(l => l.x2 = l.x1); }
                    else if (a.w.dir === "h") { const y = clamp(P.y + P.h / 2, 60, GY - 10); for (let i = 0; i < n; i++) { const yy = i === 0 ? y : clamp(y + (i % 2 ? -90 : 90), 50, GY - 10); a.lines.push({ x1: c.x, y1: yy, x2: c.x > pX() ? 0 : W, y2: yy }); } }
                    else { const base = Math.atan2(P.y + P.h / 2 - c.y, pX() - c.x); for (let i = 0; i < n; i++) { const an = n > 1 ? base + (i / (n - 1) - 0.5) * 1.4 : base; a.lines.push({ x1: c.x, y1: c.y, x2: c.x + Math.cos(an) * 1400, y2: c.y + Math.sin(an) * 1400 }); } }
                    a.lines.forEach((l, i) => addHaz({ kind: "beam", ...l, warn: 0.6, dur: 1.1, color: a.w.rainbow ? `hsl(${i * 60},100%,60%)` : a.w.color || "#f43f5e", stone: a.w.stone, dragon: a.w.dragon }));
                    tone(1800, 0.5, "sine", 0.02, 0, 300);
                },
                update: a => a.t > 1.2
            },
            tnt: { start: a => { for (let i = 0; i < (a.w.n || 2); i++) addHaz({ kind: "tnt", e: a.w.e || "🧨", x: clamp(pX() + (i ? rnd(-220, 220) : 0), 30, W - 30), dur: 1.6, rocks: B0.id === "sawblader" }); }, update: a => a.t > 0.6 },
            lava: { start: a => { addHaz({ kind: "lavawarn", dur: 0.7 }); lavaWarn = 0.7; setTimeout(() => { if (!ended) { lavaT = a.w.dur || 2; addHaz({ kind: "lava", dur: a.w.dur || 2 }); } }, 700); }, update: a => a.t > 0.9 },
            flood: {
                start: a => { waterTarget = Math.max(waterLv, a.w.level || 0.5); sludgeNow = !!a.w.sludge; fx.push({ txt: a.w.sludge ? "🚰 파이프가 뚫렸다! 구정물이 쏟아진다!" : "🌊 홍수다!", x: W / 2 - 160, y: 110, t: 2, c: "#7dd3fc" }); a.until = a.w.dur || 4;
                    if (a.w.mons) setTimeout(() => { if (!ended) for (let i = 0; i < 2; i++) bossMons.push(mkMon(a.w.mons, rint(100, 800), GY - 70, (a.w.dur || 4) - 1)); }, 900);
                    setTimeout(() => { if (!ended) { waterTarget = AR.water || 0; sludgeNow = false; } }, (a.w.dur || 4) * 1000 + 1000); },
                update: a => a.t > 1.2
            },
            clone: { start: a => { clones.push({ x: P.x + 200 * (P.x < W / 2 ? 1 : -1), y: P.y, w: 34, h: 40, vx: 0, vy: 0, t: a.w.dur || 6, cool: 1, hp: 2 }); fx.push({ txt: "🪞 내가 복제됐다!", x: P.x - 30, y: P.y - 26, t: 1.4, c: "#f0abfc" }); }, update: a => a.t > 0.8 },
            decoy: { start: a => { decoys = Array.from({ length: a.w.n || 2 }, () => ({ x: rint(40, W - B.w - 40), y: B.flyer ? rint(60, 220) : GY - B.h, w: B.w, h: B.h, t: a.w.dur || 4, vx: rnd(-120, 120) })); B.x = rint(40, W - B.w - 40); fx.push({ e: "💨", x: bc().x, y: bc().y, t: 0.5, size: 80 }); }, update: a => a.t > 0.8 },
            wall: { start: a => { const x = clamp((pX() + bc().x) / 2, 120, W - 140); addHaz({ kind: "wall", e: a.w.e, x: x - 22, y: GY - 260, w: 44, h: 260, dur: a.w.dur || 3, blocks: true, solid: true }); }, update: a => a.t > 0.6 },
            pillar: { start: a => { for (let i = 0; i < (a.w.n || 3); i++) { const x = i === 0 ? pX() : rint(60, W - 60); addHaz({ kind: "mark", x, dur: 0.6, color: "#f97316" }); addHaz({ kind: "pillar", e: a.w.e, color: a.w.color, x: x - 26, w: 52, h: 230, delay: 0.6, dur: (a.w.dur || 3) + 0.6 }); } }, update: a => a.t > 1 },
            coins: { start: a => { const c = bc(); for (let i = 0; i < (a.w.n || 5); i++) bossItems.push(mkItem(a.w.fake ? "fakecoin" : "coin", c.x, c.y, { vx: rnd(-260, 260), vy: -rnd(300, 520), ttl: 7, fall: true })); tone(1300, 0.08, "square", 0.03); }, update: a => a.t > 0.8 },
            lasers: { start: a => { [GY - 30, GY - 150, GY - 270].forEach((y, i) => addHaz({ kind: "hline", y: y - (i % 2 ? 0 : 10), warn: 0.8, dur: (a.w.dur || 5) + 0.8, blink: i === 1 })); fx.push({ txt: "🔴 레이저 장치 ON", x: W / 2 - 80, y: 90, t: 1.5, c: "#f87171" }); }, update: a => a.t > 1 },
            quake: { start: a => { shake = 1.4; noise?.(0.6, 0.12); if (P.ground) { P.stun = 0.8; fx.push({ txt: "💫 지진!", x: P.x, y: P.y - 20, t: 1, c: "#fde68a" }); } for (let i = 0; i < (a.w.n || 6); i++) foes.push(mkFoe("🪨", rint(30, W - 30), -20 - i * 40, 0, 360, { ttl: 4 })); }, update: a => a.t > 1.4 },
            shield: { start: a => { B.shield = a.w.dur || 3; fx.push({ txt: "🛡️ 원소 보호막!", x: bc().x - 60, y: B.y - 30, t: 1.2, c: "#c4b5fd" }); }, update: a => a.t > 0.6 },
            box: { start: a => { B.box = true; a.wasE = B.e; B.e = "📦"; B.vx = 360 * (Math.sign(pX() - bc().x) || 1); }, update: a => { B.vx = Math.sign(B.vx || 1) * 360; if (B.x <= 0.5 || B.x >= W - B.w - 0.5) B.vx = -B.vx; return a.t > (a.w.dur || 4); }, end: a => { B.box = false; B.e = a.wasE; B.vx = 0; } },
            gift: { start: a => { for (let i = 0; i < (a.w.n || 2); i++) bossMons.push(mkMon("giftbox", clamp(bc().x + rnd(-300, 300), 20, W - 60), 60, 10)); }, update: a => a.t > 0.6 },
            copyshot: { update: a => { while (a.n < (a.w.n || 4) && a.t > 0.25 + a.n * 0.3) { aimShot({ e: "🔵", sp: 640, size: gear.upgrade ? 26 : 20 }); a.n++; tone(gear.upgrade ? 1180 : 880, 0.06, "sine", 0.04, 0, 300); } return a.t > 1.6; } },
            blades: { start: a => { fx.push({ txt: "🔪 눈이 칼로 변했다!", x: W / 2 - 120, y: 100, t: 1.6, c: "#e5e7eb" }); a.until = a.w.dur || 2; }, update: (a, dt) => { if (Math.random() < dt * 9) foes.push(mkFoe("🔪", rint(20, W - 20), -20, rnd(-40, 40), rnd(300, 420), { ttl: 3 })); return a.t > a.until; } },
            form: { start: () => { const n = B.forms.filter(f => !f.final).length; B.formI = (B.formI + 1) % n; B.e = B.forms[B.formI].e; B.acc = null; banner(`🎪 ${B.forms[B.formI].name}!`, "#fda4af"); fx.push({ e: "💨", x: bc().x, y: bc().y, t: 0.6, size: 110 }); tone(300, 0.3, "sawtooth", 0.05, 0, 900); }, update: a => a.t > 0.8 },
            mimic: { start: a => { const all = GC_ZONES.flatMap(z => z.bosses.filter(b => b.id !== B0.id).flatMap(b => (b.weapons || []).filter(x => !["form", "mimic", "shuffle", "dolls", "mirrorbreak"].includes(x.a)).map(x => ({ ...x, from: b.name })))); a.inner = pick(all); fx.push({ txt: `🌀 복제: ${a.inner.from} — ${a.inner.name}`, x: clamp(bc().x - 120, 10, W - 300), y: B.y - 40, t: 1.6, c: "#67e8f9", label: true }); a.innerAct = { w: a.inner, t: 0, n: 0 }; (ACTIONS[a.inner.a] || ACTIONS.shot).start?.(a.innerAct); },
                update: (a, dt) => { a.innerAct.t += dt; return (ACTIONS[a.inner.a] || ACTIONS.shot).update?.(a.innerAct, dt) ?? a.innerAct.t > 0.6; }, end: a => (ACTIONS[a.inner.a] || ACTIONS.shot).end?.(a.innerAct) },
            shuffle: { start: () => { B.speedMul = Math.min(1.6, B.speedMul + 0.2); B.weapons = [...B.weapons].sort(() => Math.random() - 0.5); fx.push({ txt: `🎲 패턴 변경! 속도 ×${B.speedMul.toFixed(1)}`, x: bc().x - 80, y: B.y - 30, t: 1.4, c: "#67e8f9" }); }, update: a => a.t > 0.6 },
            wallcrawl: {
                start: a => { B.noGrav = true; a.seg = 0; a.wasFly = B.flyer; B.flyer = false; },
                update: (a, dt) => {
                    const sp = 520;   // floor → right wall → ceiling → left wall
                    const pts = [[W - B.w, GY - B.h], [W - B.w, 24], [0, 24], [0, GY - B.h]], tgt = pts[a.seg % 4];
                    const d = dist(B.x, B.y, tgt[0], tgt[1]);
                    if (d < 12) { a.seg++; if (a.seg % 2 === 0) aimShot({ e: "🟢", sp: 380, poison: 5 }); }
                    else { B.vx = (tgt[0] - B.x) / d * sp; B.vy = (tgt[1] - B.y) / d * sp; }
                    return a.t > (a.w.dur || 3) && B.y >= GY - B.h - 20;
                },
                end: a => { B.noGrav = false; B.flyer = a.wasFly; B.vx = 0; B.vy = 0; }
            },
            batform: {
                start: a => { a.wasE = B.e; B.e = "🦇"; B.noGrav = true; a.wasFly = B.flyer; B.flyer = false; banner("🦇 대형 박쥐로 변신!", "#fca5a5"); },
                update: (a, dt) => { B.vx = Math.cos(a.t * 2.2) * 420; B.vy = Math.sin(a.t * 3.1) * 260 + (120 - B.y); if (Math.random() < dt * 3) foes.push(mkFoe("🩸", bc().x, bc().y + 30, 0, 200, { grav: 600 })); return a.t > (a.w.dur || 4); },
                end: a => { B.e = a.wasE; B.noGrav = false; B.flyer = a.wasFly; fx.push({ e: "💨", x: bc().x, y: bc().y, t: 0.5, size: 90 }); }
            },
            mirrorbreak: {
                start: a => { fx.push({ txt: "🎶 라~라라~♪", x: bc().x - 50, y: B.y - 30, t: 1.5, c: "#f0abfc" }); a.m = pick(mirrors.filter(m => !m.broken) .length ? mirrors.filter(m => !m.broken) : mirrors); },
                update: a => { if (a.n === 0 && a.t > 0.9) { a.n = 1; a.m.broken = (a.w.dur || 4) + 0.5; shake = 0.3; noise?.(0.3, 0.1); const k = pick(["shadowman", "glassbat", "mirrorspirit", "dancedoll"]); const m = mkMon(k, a.m.x, a.m.y + 40, a.w.dur || 4); m.fromMirror = a.m; bossMons.push(m); } return a.t > 1.3; }
            },
            dolls: { start: () => { dolls.forEach(d => { d.act = 2.5; }); fx.push({ txt: "🪆 인형들아, 움직여라!", x: W / 2 - 100, y: 100, t: 1.5, c: "#fca5a5" }); }, update: a => a.t > 1 },
            snakes: { start: a => { const c = bc(), base = Math.atan2(P.y + P.h / 2 - c.y, pX() - c.x), n = a.w.n || 4; for (let i = 0; i < n; i++) { const an = base + (i / (n - 1) - 0.5) * 0.7; addHaz({ kind: "snake", x1: c.x, y1: B.y + 20, an, len: 0, max: 560, warn: 0.35, dur: 1.4 }); } tone(200, 0.3, "sawtooth", 0.04, 0, 500); }, update: a => a.t > 1.5 },
            tongue: { start: a => { const c = bc(); a.h = addHaz({ kind: "tongue", x1: c.x, y1: c.y + 10, dir: Math.sign(pX() - c.x) || 1, len: 0, max: 460, dur: 1, warn: 0.25 }); }, update: a => a.t > 1.1 },
            hammer: { start: a => { a.phase = 0; B.vy = -700; B.vx = clamp(pX() - bc().x, -1, 1) * 260; B.ground = false; a.wasFly = B.flyer; B.flyer = false; }, update: a => { if (a.t > 0.25 && B.ground && !a.phase) { a.phase = 1; shake = 0.4; noise?.(0.3, 0.1); fx.push({ e: "🔨", x: bc().x + B.face * 50, y: GY - 30, t: 0.5, size: 70 }); [-1, 1].forEach(d => foes.push(mkFoe("💥", bc().x, GY - 18, d * 380, 0, { roll: true, ttl: 1.6 }))); } return a.t > 1.6; }, end: a => { B.flyer = a.wasFly; B.vx = 0; } },
            clownball: { start: () => foes.push(mkFoe("🔴", bc().x, bc().y, 300 * (Math.random() < 0.5 ? -1 : 1), -260, { bounce: true, persist: true, shootable: true, size: 40, face: "🤡" })), update: a => a.t > 0.6 },
            bunnyballoon: { start: () => foes.push(mkFoe("🎈", bc().x, bc().y, 260 * (Math.random() < 0.5 ? -1 : 1), -240, { bounce: true, persist: true, shootable: true, size: 44, face: "🐰" })), update: a => a.t > 0.6 },
            spring: { start: () => foes.push(mkFoe("🌀", bc().x, bc().y, 320 * (Math.random() < 0.5 ? -1 : 1), -300, { bounce: true, persist: true, shootable: true, size: 38 })), update: a => a.t > 0.6 },
            hand: { start: () => foes.push(mkFoe("🖐️", bc().x, bc().y, 0, 0, { homing: true, sp: 150, persist: true, shootable: true, size: 40, keep: true })), update: a => a.t > 0.6 },
            egg: { start: a => { for (let i = 0; i < (a.w.n || 2); i++) addHaz({ kind: "egg", x: clamp(bc().x + rnd(-200, 200), 30, W - 30), y: AR.cloud ? pick(AR.plats).y - 30 : GY - 30, dur: 2 }); }, update: a => a.t > 0.6 },
            sleigh: {
                start: a => { a.wasE = B.e; B.e = "🛷"; B.noGrav = true; a.seg = 0; a.wasFly = B.flyer; B.flyer = false; },
                update: (a) => {
                    const pts = [[W - B.w, GY - B.h], [W - B.w, 30], [0, 30], [0, GY - B.h]];
                    if (a.t < (a.w.dur || 3)) { const tgt = pts[a.seg % 4], d = dist(B.x, B.y, tgt[0], tgt[1]); if (d < 14) a.seg++; else { B.vx = (tgt[0] - B.x) / d * 720; B.vy = (tgt[1] - B.y) / d * 720; } return false; }
                    if (!a.dash) { a.dash = true; const d = Math.max(1, dist(pX(), P.y, bc().x, bc().y)); B.vx = (pX() - bc().x) / d * 800; B.vy = (P.y - bc().y) / d * 800; }
                    return a.t > (a.w.dur || 3) + 0.9;
                },
                end: a => { B.e = a.wasE; B.noGrav = false; B.flyer = a.wasFly; B.vx = 0; B.vy = 0; }
            },
            hoops: { start: a => { for (let i = 0; i < 3; i++) addHaz({ kind: "hoop", x: rint(120, W - 120), y: rint(140, GY - 70), vx: rnd(-160, 160), dur: a.w.dur || 4 }); }, update: a => a.t > 0.8 },
            fakeitem: { start: () => { for (let i = 0; i < 3; i++) bossItems.push(mkItem("fake", rint(60, W - 80), 80, { fall: true, vy: 0, ttl: 8, look: pick(["⚪", "🔤", "🎫", "💊"]) })); fx.push({ txt: "🎁 아이템…?", x: W / 2 - 50, y: 110, t: 1.3, c: "#fde68a" }); }, update: a => a.t > 0.6 },
            elements: { start: () => { ["💧", "🔥", "⚡", "🪨", "🧊"].forEach((e, i) => { const m = mkMon("firespirit2", 120 + i * 170, rint(120, 260), 2); m.M = { e, b: "chase", sp: 150 }; bossMons.push(m); }); }, update: a => a.t > 0.8 },
            field: { start: a => { addHaz({ kind: "field", dur: a.w.dur || 3 }); tone(80, 1, "sawtooth", 0.03, 0, 1000); }, update: a => a.t > (a.w.dur || 3) * 0.7 },
            root: { start: a => { for (let i = 0; i < (a.w.n || 2); i++) addHaz({ kind: "root", x1: bc().x, y: GY - 14 - i * 26, dir: Math.sign(pX() - bc().x) || 1, len: 0, max: 720, warn: 0.5 + i * 0.3, dur: 1.4 + i * 0.3 }); }, update: a => a.t > 1.6 },
            wave: { start: a => { a.dir = bc().x > W / 2 ? -1 : 1; addHaz({ kind: "wave", x: a.dir > 0 ? -120 : W + 20, dir: a.dir, dur: 3.2 }); fx.push({ txt: "🌊 거대 파도!", x: W / 2 - 60, y: 100, t: 1.3, c: "#7dd3fc" }); }, update: a => a.t > 1 },
            terrain: { start: a => { for (let i = 0; i < 3; i++) addHaz({ kind: "block", x: rint(80, W - 160), y: rint(200, 330), w: rint(2, 4) * 32, h: 30, dur: a.w.dur || 4, solid: true, blocks: true }); fx.push({ txt: "🔲 지형 생성!", x: W / 2 - 50, y: 100, t: 1.2, c: "#bae6fd" }); }, update: a => a.t > 0.6 },
            invisible: { start: a => { B.ghostT = a.w.dur || 4; }, update: a => { B.ghostT = Math.max(0, (a.w.dur || 4) - a.t); return a.t > (a.w.dur || 4); }, end: () => { B.ghostT = 0; } }
        };
        ACTIONS.spin = ACTIONS.bounce;   // 🌀 spinning charge: the ball bounce round the room

        // ---------------------------------------------------------------- hazards (marks, beams, pillars, vortex …)
        function hazardsUpdate(dt) {
            const pc = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
            for (const z of hazards) {
                z.t += dt;
                const live = z.t >= (z.warn || 0) && z.t >= (z.delay || 0);
                switch (z.kind) {
                    case "bolt": if (live && Math.abs(pc.x - z.x) < 26) hurt(GC_HIT, "번개"); break;
                    case "beam": if (live && segDist(pc.x, pc.y, z.x1, z.y1, z.x2, z.y2) < 20) { if (z.stone && P.inv <= 0) { P.stone = 1.5; fx.push({ txt: "🗿 석화!", x: P.x, y: P.y - 20, t: 1, c: "#d4d4d4" }); } hurt(GC_HIT, "레이저"); } break;
                    case "hline": if (live && (!z.blink || Math.floor(z.t * 2) % 2 === 0) && Math.abs(pc.y - z.y) < 22) hurt(GC_HIT, "레이저"); break;
                    case "pillar": if (live) { z.y = GY - Math.min(1, (z.t - z.delay) * 5) * z.h; if (hit(P, { x: z.x, y: z.y, w: z.w, h: GY - z.y })) hurt(GC_HIT, "기둥"); } break;
                    case "vortex": {
                        const d = Math.max(1, dist(pc.x, pc.y, z.x, z.y));
                        P.vx += (z.x - pc.x) / d * z.pull * dt * 6; P.vy += (z.y - pc.y) / d * z.pull * dt * (z.kill ? 6 : 1.5); P.pushT = 0.2;
                        if (z.kill && d < 34) killNow("블랙홀에 빨려 들어감"); else if (!z.kill && d < 46) hurt(GC_HIT, "회오리");
                        break;
                    }
                    case "tnt": if (z.t > z.dur - 0.05 && !z.blown) { z.blown = true; boom(z.x, GY - 20, 100); shake = 0.4; if (z.rocks) for (let i = 0; i < 3; i++) foes.push(mkFoe("🪨", rint(40, W - 40), -20 - i * 40, 0, 380, { ttl: 4 })); } break;
                    case "wall": case "block": if (hit(P, z) && z.kind === "wall") hurt(GC_HIT, "벽"); break;
                    case "snake": case "tongue": case "root": {
                        if (!live) break;
                        const k = Math.min(1, (z.t - (z.warn || 0)) / 0.35), back = z.t > z.dur - 0.3 ? Math.max(0, (z.dur - z.t) / 0.3) : 1;
                        z.len = z.max * k * back;
                        let x2, y2;
                        if (z.kind === "snake") { x2 = z.x1 + Math.cos(z.an) * z.len; y2 = z.y1 + Math.sin(z.an) * z.len; }
                        else { x2 = z.x1 + z.dir * z.len; y2 = z.kind === "root" ? z.y : z.y1; }
                        z.x2 = x2; z.y2 = y2;
                        if (segDist(pc.x, pc.y, z.x1, z.kind === "root" ? z.y : z.y1, x2, y2) < 20) hurt(GC_HIT, z.kind === "snake" ? "뱀" : z.kind === "root" ? "뿌리" : "혀");
                        break;
                    }
                    case "hoop": z.x += z.vx * dt; if (z.x < 40 || z.x > W - 40) z.vx = -z.vx; if (dist(pc.x, pc.y, z.x, z.y) < 44 && dist(pc.x, pc.y, z.x, z.y) > 18) hurt(GC_HIT, "불고리"); break;
                    case "egg": if (z.t > z.dur && !z.hatched) { z.hatched = true; const m = mkMon("crow", z.x - 18, z.y - 40, 6); bossMons.push(m); fx.push({ e: "🐣", x: z.x, y: z.y, t: 0.5, size: 36 }); } break;
                    case "field": if (dist(pc.x, pc.y, B.x + B.w / 2, B.y + B.h / 2) < 170) hurt(GC_HIT, "전기장"); break;
                    case "wave": z.x += z.dir * 360 * dt; if (hit(P, { x: z.x, y: GY - 150, w: 100, h: 150 })) { hurt(GC_HIT, "파도"); P.vx += z.dir * 300; } break;
                }
            }
            hazards = hazards.filter(z => z.t < (z.dur || 1) && !(z.kind === "egg" && z.hatched));
            // dolls (Marionette Lord): moved toward the player when controlled
            for (const d of dolls) {
                if (d.act > 0) { d.act -= dt; d.x += Math.sign(pc.x - d.x) * 260 * dt; if (Math.abs(pc.x - d.x) < 30 && Math.abs(pc.y - d.y) < 50) hurt(GC_HIT, "인형"); }
                else d.x += (d.hx - d.x) * Math.min(1, dt * 2);
            }
            for (const m of mirrors) m.broken = Math.max(0, m.broken - dt);
            for (const d of decoys) { d.t -= dt; d.x += d.vx * dt; if (d.x < 0 || d.x > W - d.w) d.vx = -d.vx; if (hit(P, { x: d.x + 8, y: d.y + 8, w: d.w - 16, h: d.h - 16 })) hurt(GC_HIT, "분신"); }
            decoys = decoys.filter(d => d.t > 0);
        }
        function segDist(px, py, x1, y1, x2, y2) {
            const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
            const k = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
            return dist(px, py, x1 + k * dx, y1 + k * dy);
        }
        // the copied player (Prisma · Mirror Diva): follows the player and throws the basic weapon
        function clonesUpdate(dt) {
            for (const c of clones) {
                c.t -= dt; c.cool -= dt;
                const dx = P.x - c.x;
                c.vx = clamp(dx, -1, 1) * 170; c.x += c.vx * dt;
                c.vy += 1900 * dt; c.y += c.vy * dt;
                const floorY = GY - c.h;
                if (!AR.cloud && c.y >= floorY) { c.y = floorY; c.vy = 0; if (Math.random() < dt * 0.8) c.vy = -620; }
                if (AR.cloud) for (const pl of AR.plats) if (c.vy >= 0 && c.x + c.w > pl.x && c.x < pl.x + pl.w && c.y + c.h >= pl.y && c.y + c.h <= pl.y + 24) { c.y = pl.y - c.h; c.vy = 0; }
                if (c.y > GY) { c.y = 60; c.vy = 0; }
                if (c.cool <= 0) { c.cool = rnd(0.9, 1.5); foes.push(mkFoe("🔵", c.x + 17, c.y + 16, Math.sign(dx || 1) * 460, 0, { ttl: 2 })); }
                if (hit(P, c)) hurt(GC_HIT, "복제");
            }
            clones = clones.filter(c => c.t > 0);
        }

        // ================================================================ end
        function bossDown() {
            if (ended || mode === "end") return;
            B.dead = true; mode = "end";
            for (let i = 0; i < 10; i++) setTimeout(() => { fx.push({ e: "💥", x: B.x + rnd(0, B.w), y: B.y + rnd(0, B.h), t: 0.6, size: 60 }); noise?.(0.2, 0.08); }, i * 120);
            setTimeout(() => {
                if (ended) return;
                halt();
                const rewards = GC.win(pid, bossId);
                const total = rewards.reduce((a, x) => a + x.gold, 0);
                onChange?.();
                Sound.fanfare(); confetti(80, ["🏆", "💰", "⭐", B0.e]);
                showPanel(h("div.gc-card.win", h("div.gc-big", "🏆"), h("h3", `${B0.name} 처치!`),
                    h("table.gc-rw", h("tbody", rewards.map(r => h("tr", h("td", r.label), h("td", r.text || `+${fmt(r.gold)} G`))))),
                    h("p.gc-total", `합계 +${fmt(total)} G`),
                    h("button.btn.gold.big", { onclick: finish }, "확인")));
            }, 1500);
        }
        function lose(why) {
            if (ended || mode === "end") return;
            mode = "end";
            halt();
            GC.lose(pid, why);
            Sound.lose();
            showPanel(h("div.gc-card.lose", h("div.gc-big", "💥"), h("h3", "GAME OVER"), h("p", why), h("p.small.muted", "이번 라운드의 GAME 도전이 끝났습니다. 다음 라운드에 다시 도전하세요!"),
                h("button.btn.gold.big", { onclick: finish }, "확인")));
        }

        // ================================================================ weather / particles
        function weather(dt) {
            const kind = mode === "boss" ? AR.fx : ST.fx;
            if (!kind) { parts = []; return; }
            if (parts.length < 70) parts.push({ x: rnd(0, W), y: kind === "embers" ? H : -10, v: rnd(40, 140), s: rnd(1, 3), ph: rnd(0, 6) });
            for (const p of parts) {
                if (kind === "snow") { p.y += p.v * 0.6 * dt; p.x += Math.sin(clock + p.ph) * 20 * dt; }
                else if (kind === "rain") { p.y += p.v * 5 * dt; p.x -= 60 * dt; }
                else if (kind === "embers") { p.y -= p.v * dt; p.x += Math.sin(clock * 2 + p.ph) * 30 * dt; }
                else if (kind === "leaves") { p.y += p.v * 0.5 * dt; p.x += Math.sin(clock + p.ph) * 50 * dt; }
                else p.y += 0;
            }
            parts = parts.filter(p => p.y < H + 10 && p.y > -20);
            if (kind === "stars" || kind === "glitch") parts.forEach(p => { p.y = p.y < 0 ? rnd(0, H - 120) : p.y; });
        }

        // ================================================================ draw
        function render() {
            g.save();
            if (shake > 0) g.translate(rnd(-6, 6) * shake, rnd(-6, 6) * shake);
            const inArena = !lv?.deco, bg = inArena ? AR.bg || ST.bg : ST.bg;
            const grd = g.createLinearGradient(0, 0, 0, H);
            grd.addColorStop(0, bg[0]); grd.addColorStop(0.6, bg[1]); grd.addColorStop(1, bg[2]);
            g.fillStyle = grd; g.fillRect(-10, -10, W + 20, H + 20);
            // parallax decor
            g.globalAlpha = 0.28;
            if (inArena) { ST.deco.forEach((e, i) => drawE(g, e, 100 + i * 230, 130 + (i % 2) * 90, 90)); }
            else for (const d of lv.deco) { const x = d.x - cam * 0.35; if (x > -80 && x < W + 80) drawE(g, d.e, x, d.y, d.s); }
            g.globalAlpha = 1;
            if ((inArena ? AR.wire : ST.wire)) { g.strokeStyle = "rgba(56,189,248,.25)"; g.lineWidth = 1; for (let x = -((cam * 0.5) % 48); x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
            const kind = inArena ? AR.fx : ST.fx;
            for (const p of parts) {
                if (kind === "snow") { g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(p.x, p.y, p.s + 1, 0, 7); g.fill(); }
                else if (kind === "rain") { g.strokeStyle = "rgba(186,230,253,.6)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 4, p.y + 14); g.stroke(); }
                else if (kind === "embers") { g.fillStyle = "rgba(251,146,60,.8)"; g.fillRect(p.x, p.y, p.s + 1, p.s + 1); }
                else if (kind === "leaves") drawE(g, "🍂", p.x, p.y, 14);
                else if (kind === "stars") { g.fillStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(clock * 3 + p.ph)})`; g.fillRect(p.x, p.y, p.s, p.s); }
                else if (kind === "glitch" && Math.random() < 0.02) { g.fillStyle = pick(["rgba(34,211,238,.35)", "rgba(244,63,94,.3)", "rgba(74,222,128,.3)"]); g.fillRect(0, p.y, W, rnd(2, 8)); }
            }
            if (inArena) drawArena(); else drawStage();
            // fx
            for (const f of fx) {
                if (f.e) { g.globalAlpha = Math.min(1, f.t * 2); drawE(g, f.e, f.x - (f.screen || inArena ? 0 : cam), f.y, f.size || 30); g.globalAlpha = 1; continue; }
                g.font = f.big ? "900 34px 'Black Han Sans','Noto Sans KR',sans-serif" : f.label ? "900 17px 'Noto Sans KR',sans-serif" : "bold 16px 'Noto Sans KR',sans-serif";
                g.textAlign = f.big ? "center" : "left";
                g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,.75)";
                const x = f.screen || inArena ? f.x : f.x - cam;
                g.globalAlpha = Math.min(1, f.t * 1.6);
                g.strokeText(f.txt, x, f.y); g.fillStyle = f.c || "#fff"; g.fillText(f.txt, x, f.y);
                g.globalAlpha = 1; g.textAlign = "left";
            }
            g.restore();
            // screen effects
            canvas.style.filter = "";
            if (screenFx) {
                const k = screenFx.k;
                if (k === "blur" || k === "dust") canvas.style.filter = `blur(${k === "dust" ? 5 : 6}px) sepia(${k === "dust" ? 0.8 : 0.3})`;
                else if (k === "smoke") { g.fillStyle = "rgba(203,213,225,.82)"; g.fillRect(0, 0, W, H); }
                else if (k === "snowstorm") { g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { g.fillStyle = "#fff"; g.fillRect(rnd(0, W), rnd(0, H), 3, 3); } }
                else if (k === "flash" || k === "dark") { if (Math.floor(clock * 6) % 2) { g.fillStyle = "rgba(0,0,0,.92)"; g.fillRect(0, 0, W, H); } }
                else if (k === "glitch") { for (let i = 0; i < 6; i++) { const y = rnd(0, H), hh = rnd(6, 30); try { g.drawImage(canvas, 0, y, W, hh, rnd(-40, 40), y, W, hh); } catch { } } g.fillStyle = `rgba(${pick(["34,211,238", "244,63,94", "74,222,128"])},.18)`; g.fillRect(0, 0, W, H); }
                else if (k === "warp") canvas.style.filter = `hue-rotate(${(clock * 200) % 360}deg) contrast(1.3)`;
                else if (k === "fairy") { g.fillStyle = "rgba(251,207,232,.45)"; g.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) drawE(g, pick(["💖", "✨", "🌈", "🦄"]), rnd(0, W), rnd(0, H), 26); canvas.style.filter = "saturate(1.6) blur(1.5px)"; }
            }
            if (P.invert > 0) canvas.style.filter += " invert(.15)";
        }
        function drawGround(x0, x1, cloud, gr) {
            if (cloud) {
                g.fillStyle = "#fff";
                for (let x = x0; x < x1; x += 44) { g.beginPath(); g.arc(x + 22, GY + 10, 30, 0, 7); g.fill(); }
                g.fillRect(x0, GY + 10, x1 - x0, 40);
                g.fillStyle = "rgba(148,163,184,.35)"; g.fillRect(x0, GY + 36, x1 - x0, 10);
                return;
            }
            g.fillStyle = gr[1]; g.fillRect(x0, GY, x1 - x0, H - GY);
            g.fillStyle = gr[0]; g.fillRect(x0, GY, x1 - x0, 10);
        }
        function drawPlat(p, cloud) {
            if (cloud || p.cloud) { g.fillStyle = "#fff"; for (let x = p.x; x < p.x + p.w; x += 30) { g.beginPath(); g.arc(x + 15, p.y + 8, 16, 0, 7); g.fill(); } return; }
            if (p.scaffold) { g.fillStyle = "#f59e0b"; g.fillRect(p.x, p.y, p.w, p.h || 14); g.strokeStyle = "#78350f"; g.lineWidth = 3; g.beginPath(); g.moveTo(p.x + 10, p.y + 14); g.lineTo(p.x + 10, GY); g.moveTo(p.x + p.w - 10, p.y + 14); g.lineTo(p.x + p.w - 10, GY); g.stroke(); return; }
            const gr = (!lv?.deco ? AR.gr : ST.gr) || ["#64748b", "#334155"];
            g.fillStyle = gr[1]; g.fillRect(p.x, p.y, p.w, p.h || 18);
            g.fillStyle = gr[0]; g.fillRect(p.x, p.y, p.w, 5);
            if (p.lotus) drawE(g, "🪷", p.x + p.w / 2, p.y - 4, 26);
        }
        function drawWater(wt, x0, x1) {
            g.fillStyle = wt.sludge ? "rgba(120,83,32,.55)" : "rgba(56,189,248,.32)";
            g.fillRect(x0, wt.top, x1 - x0, GY - wt.top + 20);
            g.strokeStyle = wt.sludge ? "rgba(161,98,7,.8)" : "rgba(224,242,254,.7)"; g.lineWidth = 2;
            g.beginPath(); for (let x = x0; x < x1; x += 20) g.lineTo(x, wt.top + Math.sin(x / 30 + clock * 3) * 3); g.stroke();
        }
        function drawStage() {
            g.save(); g.translate(-cam, 0);
            for (const gd of lv.ground) if (gd.x1 > cam - 50 && gd.x0 < cam + W + 50) drawGround(gd.x0, gd.x1, ST.cloud, ST.gr);
            for (const p of lv.plats) if (p.x + p.w > cam - 50 && p.x < cam + W + 50) drawPlat(p, ST.cloud);
            for (const wb of lv.webs) { g.globalAlpha = Math.min(1, wb.ttl); drawE(g, "🕸️", wb.x + 27, wb.y + 2, 30); g.globalAlpha = 1; }
            // 🛍️ shop door
            const s = lv.shop;
            g.fillStyle = s.used ? "#475569" : "#7c3aed"; g.fillRect(s.x, s.y, s.w, s.h);
            g.fillStyle = "#facc15"; g.fillRect(s.x - 8, s.y - 22, s.w + 16, 24);
            g.fillStyle = "#111"; g.font = "900 13px sans-serif"; g.textAlign = "center"; g.fillText("GAME SHOP", s.x + s.w / 2, s.y - 6);
            drawE(g, "🛍️", s.x + s.w / 2, s.y + 40, 40);
            if (!s.used && Math.abs(P.x - s.x - 40) < 70) { g.fillStyle = "#fff"; g.font = "bold 13px 'Noto Sans KR',sans-serif"; g.fillText("↓ 들어가기", s.x + s.w / 2, s.y - 30); }
            g.textAlign = "left";
            // 🏰 castle
            drawE(g, "🏰", lv.castle.x + lv.castle.w / 2, lv.castle.y + 100, 200);
            g.fillStyle = "#fff"; g.font = "900 14px sans-serif"; g.textAlign = "center"; g.fillText(`${B0.e} BOSS`, lv.castle.x + lv.castle.w / 2, lv.castle.y - 6); g.textAlign = "left";
            for (const it of lv.items) if (!it.got) drawItem(it);
            for (const m of lv.mons) drawMon(m);
            for (const wt of lv.water) drawWater(wt, Math.max(wt.x0, cam - 20), Math.min(wt.x1, cam + W + 20));
            drawFoes(); drawShots(); drawPlayer(P);
            g.restore();
        }
        function drawArena() {
            if (!AR.cloud) drawGround(0, W, false, AR.gr || ST.gr || ["#64748b", "#334155"]);
            else { g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, GY + 20, W, H); }
            // mirrors / dolls / pipes
            for (const m of mirrors) { g.fillStyle = m.broken > 0 ? "#1f2937" : "rgba(226,232,240,.5)"; g.strokeStyle = "#f0abfc"; g.lineWidth = 4; g.fillRect(m.x - 50, m.y, 100, 150); g.strokeRect(m.x - 50, m.y, 100, 150); if (m.broken > 0) drawE(g, "💔", m.x, m.y + 75, 40); }
            if (AR.pipes) for (const x of [60, 420, 820]) { g.fillStyle = "#57534e"; g.fillRect(x, 30, 70, 50); g.fillStyle = "#292524"; g.beginPath(); g.arc(x + 35, 80, 28, 0, Math.PI); g.fill(); }
            for (const p of AR.plats || []) drawPlat({ ...p, lotus: AR.lotus }, AR.cloud);
            for (const z of hazards) drawHaz(z);
            for (const d of dolls) drawE(g, d.e, d.x, d.y + 20, 44, { tint: d.act > 0 ? "red" : null });
            for (const it of bossItems) if (!it.got) drawItem(it);
            for (const m of bossMons) drawMon(m);
            for (const d of decoys) drawBossSprite({ ...B, x: d.x, y: d.y }, true);
            for (const c of clones) drawPlayer(c, true);
            if (B && !B.dead) drawBossSprite(B);
            else if (B?.dead) { g.globalAlpha = 0.4; drawBossSprite(B); g.globalAlpha = 1; }
            const wt = bossWater(); if (wt) drawWater(wt, 0, W);
            if (lavaT > 0) { g.fillStyle = `rgba(249,115,22,${0.65 + 0.2 * Math.sin(clock * 10)})`; g.fillRect(0, GY - 6, W, H - GY + 6); }
            drawFoes(); drawShots(); drawPlayer(P);
        }
        function drawHaz(z) {
            const live = z.t >= (z.warn || 0) && z.t >= (z.delay || 0);
            switch (z.kind) {
                case "mark": g.fillStyle = z.color; g.globalAlpha = 0.5 + 0.4 * Math.sin(z.t * 20); g.fillRect(z.x - 24, GY - 6, 48, 6); drawE(g, "⚠️", z.x, GY - 22, 20); g.globalAlpha = 1; break;
                case "bolt": g.strokeStyle = "#fde047"; g.lineWidth = 8; g.shadowColor = "#fde047"; g.shadowBlur = 20; g.beginPath(); let y = 0, x = z.x; g.moveTo(x, 0); while (y < GY) { y += 40; x = z.x + rnd(-14, 14); g.lineTo(x, y); } g.stroke(); g.shadowBlur = 0; break;
                case "beam": {
                    g.strokeStyle = z.color; g.lineCap = "round";
                    if (!live) { g.globalAlpha = 0.45; g.lineWidth = 2; g.setLineDash([8, 8]); } else { g.lineWidth = 16 + Math.sin(z.t * 40) * 4; g.shadowColor = z.color; g.shadowBlur = 18; }
                    g.beginPath(); g.moveTo(z.x1, z.y1); g.lineTo(z.x2, z.y2); g.stroke();
                    g.setLineDash([]); g.globalAlpha = 1; g.shadowBlur = 0;
                    if (live && z.dragon) { const k = Math.min(1, (z.t - z.warn) * 2); drawE(g, "🐉", z.x1 + (z.x2 - z.x1) * k, z.y1 + (z.y2 - z.y1) * k, 60); }
                    break;
                }
                case "hline": if (live ? (!z.blink || Math.floor(z.t * 2) % 2 === 0) : true) { g.strokeStyle = live ? "#ef4444" : "rgba(239,68,68,.35)"; g.lineWidth = live ? 6 : 2; g.beginPath(); g.moveTo(0, z.y); g.lineTo(W, z.y); g.stroke(); } break;
                case "pillar": if (live) { g.fillStyle = z.color || "#f97316"; g.fillRect(z.x, z.y, z.w, GY - z.y); drawE(g, z.e, z.x + z.w / 2, z.y + 16, 34); } break;
                case "vortex": { const r = z.kill ? 46 : 40; g.save(); g.translate(z.x, z.y); g.rotate(z.t * 8); drawE(g, z.e || "🌀", 0, 0, r * 2); g.restore(); g.strokeStyle = z.kill ? "rgba(168,85,247,.4)" : "rgba(226,232,240,.35)"; g.lineWidth = 2; for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(z.x, z.y, r + i * 26 - (z.t * 30) % 26, 0, 7); g.stroke(); } break; }
                case "tnt": drawE(g, z.e, z.x, GY - 18, 34); g.fillStyle = "#fff"; g.font = "bold 13px sans-serif"; g.fillText(Math.max(0, z.dur - z.t).toFixed(1), z.x - 10, GY - 42); break;
                case "wall": g.fillStyle = "rgba(186,230,253,.75)"; g.fillRect(z.x, z.y, z.w, z.h); for (let y = z.y; y < z.y + z.h; y += 40) drawE(g, z.e || "🧊", z.x + z.w / 2, y + 20, 30); break;
                case "block": g.fillStyle = "rgba(148,163,184,.85)"; g.fillRect(z.x, z.y, z.w, z.h); g.strokeStyle = "#38bdf8"; g.strokeRect(z.x, z.y, z.w, z.h); break;
                case "snake": case "tongue": case "root": {
                    if (!live) { g.globalAlpha = 0.4; g.strokeStyle = "#fca5a5"; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(z.x1, z.kind === "root" ? z.y : z.y1); g.lineTo(z.kind === "snake" ? z.x1 + Math.cos(z.an) * z.max : z.x1 + z.dir * z.max, z.kind === "snake" ? z.y1 + Math.sin(z.an) * z.max : z.kind === "root" ? z.y : z.y1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; break; }
                    const y1 = z.kind === "root" ? z.y : z.y1;
                    g.strokeStyle = z.kind === "tongue" ? "#f472b6" : z.kind === "root" ? "#78350f" : "#16a34a"; g.lineWidth = z.kind === "root" ? 14 : 10; g.lineCap = "round";
                    g.beginPath(); g.moveTo(z.x1, y1); g.lineTo(z.x2 ?? z.x1, z.y2 ?? y1); g.stroke();
                    if (z.kind === "snake") drawE(g, "🐍", z.x2 ?? z.x1, z.y2 ?? y1, 30);
                    break;
                }
                case "hoop": g.strokeStyle = "#f97316"; g.lineWidth = 8; g.shadowColor = "#f97316"; g.shadowBlur = 16; g.beginPath(); g.arc(z.x, z.y, 36, 0, 7); g.stroke(); g.shadowBlur = 0; break;
                case "egg": g.save(); g.translate(z.x, z.y); g.rotate(Math.sin(z.t * 18) * 0.3); drawE(g, "🥚", 0, 0, 34); g.restore(); break;
                case "field": g.strokeStyle = `rgba(250,204,21,${0.5 + 0.4 * Math.sin(z.t * 30)})`; g.lineWidth = 4; g.beginPath(); g.arc(B.x + B.w / 2, B.y + B.h / 2, 170, 0, 7); g.stroke(); break;
                case "wave": g.fillStyle = "rgba(56,189,248,.75)"; g.fillRect(z.x, GY - 150, 100, 150); drawE(g, "🌊", z.x + 50, GY - 170, 70); break;
                case "lavawarn": g.fillStyle = `rgba(249,115,22,${0.2 + 0.2 * Math.sin(z.t * 30)})`; g.fillRect(0, GY - 4, W, 8); break;
            }
        }
        function drawItem(it) {
            const e = it.kind === "ammo" ? "🔋" : it.kind === "energy" ? "⚡" : it.kind === "fake" ? it.look || "⚪" : "🪙";
            drawE(g, e, it.x + it.w / 2, it.y + it.h / 2 + Math.sin(clock * 4 + it.x) * 2, it.kind === "energy" ? 28 : 26);
        }
        function drawMon(m) {
            if (m.hidden) { if (m.M.b === "ambush") { g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(m.x + m.w / 2, GY + 2, 22, 5, 0, 0, 7); g.fill(); } return; }
            if (m.dead) { g.globalAlpha = Math.max(0, m.fade * 2); }
            if (m.ttl != null && m.ttl < 1) g.globalAlpha = 0.4 + 0.4 * Math.sin(m.ttl * 30);
            const M = m.M, cx = m.x + m.w / 2, cy = m.y + m.h / 2;
            const flip = (m.vx || 0) > 0 || (M.b === "throw" && P.x > m.x);
            if (M.b === "stretch" && m.ext > 0) { const reach = Math.sin(Math.min(1, m.ext / 0.4) * Math.PI / 2) * 170; for (let i = 1; i <= 5; i++) drawE(g, M.e, cx + m.dir * reach * i / 5, cy, m.sz * 0.7, { tint: M.tint }); }
            if (m.rot) { g.save(); g.translate(cx, cy); g.rotate(m.rot); drawE(g, M.e, 0, 0, m.sz, { tint: M.tint }); g.restore(); }
            else drawE(g, M.e, cx, cy, m.sz, { flip: !flip, tint: M.ghostly ? "ghost" : M.dark ? "dark" : M.tint });
            if (M.para) drawE(g, "🪂", cx, cy - 34, 30);
            if (M.b === "push" && m.blow > 0) drawE(g, "💨", cx + Math.sign(P.x - m.x) * 40, cy, 30);
            if (M.b === "mine") { g.fillStyle = "#ef4444"; g.globalAlpha = 0.3 + 0.3 * Math.sin(clock * 10); g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill(); }
            g.globalAlpha = 1;
        }
        function drawFoes() {
            for (const s of foes) {
                if (s.e === "laser") { g.strokeStyle = "#f43f5e"; g.lineWidth = 5; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04); g.stroke(); continue; }
                if (s.e === "•") { g.fillStyle = "#facc15"; g.beginPath(); g.arc(s.x, s.y, 5, 0, 7); g.fill(); continue; }
                const sz = Math.max(18, s.r * 2.4);
                if (s.spin || s.rot) { g.save(); g.translate(s.x, s.y); g.rotate(s.rot || clock * 14); drawE(g, s.e, 0, 0, sz); g.restore(); }
                else drawE(g, s.e, s.x, s.y, sz);
                if (s.face) drawE(g, s.face, s.x, s.y, sz * 0.55);
                if (s.e === "🔵") { g.fillStyle = "rgba(96,165,250,.35)"; g.beginPath(); g.arc(s.x, s.y, s.r + 4, 0, 7); g.fill(); }
            }
        }
        function drawShots() {
            for (const s of shots) {
                const gr = g.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
                gr.addColorStop(0, "#fff"); gr.addColorStop(0.5, gear.upgrade ? "#fde047" : "#7dd3fc"); gr.addColorStop(1, gear.upgrade ? "rgba(234,88,12,.4)" : "rgba(37,99,235,.4)");
                g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill();
            }
        }
        function drawPlayer(p, clone = false) {
            if (!p) return;
            if (!clone && p.inv > 0 && Math.floor(p.inv * 12) % 2) return;
            const ch = p.crouch ? 28 : p.h, y = p.y + (p.h - ch);
            g.save();
            if (clone) { g.globalAlpha = 0.75; g.filter = "hue-rotate(160deg) saturate(1.6)"; }
            if (!clone && (p.stone > 0 || p.frozen > 0)) g.filter = p.stone > 0 ? "grayscale(1)" : "hue-rotate(180deg) brightness(1.3)";
            g.beginPath(); g.ellipse(p.x + p.w / 2, y + ch / 2, p.w / 2 + 3, ch / 2 + 3, 0, 0, 7); g.fillStyle = clone ? "#f0abfc" : gear.upgrade ? "#facc15" : "#fff"; g.fill();
            g.beginPath(); g.ellipse(p.x + p.w / 2, y + ch / 2, p.w / 2, ch / 2, 0, 0, 7); g.clip();
            if (face.complete && face.naturalWidth) g.drawImage(face, p.x - 2, y - 2, p.w + 4, ch + 4); else { g.fillStyle = "#64748b"; g.fillRect(p.x, y, p.w, ch); }
            g.restore();
            if (clone) return;
            g.fillStyle = "#facc15"; g.beginPath(); const fx0 = p.x + p.w / 2 + p.face * (p.w / 2 + 8); g.moveTo(fx0 + p.face * 7, y + ch / 2); g.lineTo(fx0, y + ch / 2 - 6); g.lineTo(fx0, y + ch / 2 + 6); g.fill();
            if (p.stun > 0) drawE(g, "💫", p.x + p.w / 2, y - 12, 22);
            if (p.frozen > 0) drawE(g, "🧊", p.x + p.w / 2, y + ch / 2, 46);
            if (p.poison > 0) drawE(g, "☠️", p.x + p.w + 6, y - 6, 16);
            if (p.slow > 0) drawE(g, "🕸️", p.x + p.w / 2, y + ch - 4, 20);
            if (p.invert > 0) drawE(g, "🔁", p.x - 8, y - 6, 16);
            if (p.trap > 0) { g.strokeStyle = "rgba(186,230,253,.95)"; g.fillStyle = "rgba(125,211,252,.28)"; g.lineWidth = 3; g.beginPath(); g.arc(p.x + p.w / 2, p.y + p.h / 2, 34, 0, 7); g.fill(); g.stroke(); }
            if (gear.wings) drawE(g, "🪽", p.x - 6, y + 10, 20);
        }
        function drawBossSprite(b, fake = false) {
            const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            g.save();
            if (!fake && b.hidden) { g.restore(); return; }
            if (!fake && b.ghostT > 0) g.globalAlpha = 0.12 + 0.08 * Math.sin(clock * 12);
            else if (fake) g.globalAlpha = 0.85;
            if (!fake && b.inv > 0) g.filter = "brightness(2)";
            if (b.spin) { g.translate(cx, cy); g.rotate(b.spin); g.translate(-cx, -cy); }
            if (b.shield > 0) { g.strokeStyle = `hsl(${(clock * 200) % 360},90%,65%)`; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, b.sz * 0.62, 0, 7); g.stroke(); ["🔥", "💧", "⚡", "❄️"].forEach((e, i) => drawE(g, e, cx + Math.cos(clock * 3 + i * 1.57) * b.sz * 0.62, cy + Math.sin(clock * 3 + i * 1.57) * b.sz * 0.62, 22)); }
            g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(cx, GY + 2, b.w * 0.45, 7, 0, 0, 7); g.fill();
            drawE(g, b.ball ? "⚫" : b.e, cx, cy, b.sz, { flip: b.face > 0 });
            if (b.ball) drawE(g, B0.e, cx, cy, b.sz * 0.5);
            if (b.acc && !b.ball && !b.box) drawE(g, b.acc, cx + (b.face > 0 ? 34 : -34), cy - b.sz * 0.32, b.sz * 0.42);
            g.restore();
        }

        // ================================================================ HUD
        let hudT = 0;
        function hud(force = false) {
            if (!force && performance.now() - hudT < 90) return;
            hudT = performance.now();
            const pe = Math.max(0, P?.energy ?? GC_ENERGY);
            const st = [P?.poison > 0 ? "☠️ 독 (−1/초)" : null, P?.frozen > 0 ? "🧊 빙결" : null, P?.stone > 0 ? "🗿 석화" : null, P?.trap > 0 ? "🫧 갇힘" : null, P?.slow > 0 ? "🕸️ 느려짐" : null, P?.invert > 0 ? "🔁 조작 반전" : null].filter(Boolean);
            hudL.replaceChildren(
                h("div.gc-meter", h("span", "⚡"), h("div.gc-gauge.me", h("i", { style: { width: `${pe}%` } })), h("b", String(Math.round(pe)))),
                h("div.gc-ammo", `🔫 ${P?.ammo ?? GC_AMMO} / ${GC_AMMO}`, gear.upgrade ? " · ⬆️ −10" : ""),
                h("div.gc-gear", [gear.flippers ? "🦆" : null, gear.skis ? "🎿" : null, gear.wings ? "🪽" : null].filter(Boolean).join(" ")),
                st.length ? h("div.gc-status", st.join(" · ")) : null);
            hudC.replaceChildren(h("b", mode === "boss" || mode === "end" ? `🏰 ${B0.name}` : `${GC_ZONE_BY_ID[B0.zone].emoji} ${B0.name} STAGE`),
                mode === "boss" ? h("span.gc-time" + (bossTime < 20 ? ".low" : ""), `⏱ ${Math.floor(bossTime / 60)}:${String(Math.floor(bossTime % 60)).padStart(2, "0")}`) :
                mode === "stage" && lv ? h("span.gc-prog", h("i", { style: { width: `${Math.min(100, P.x / (lv.L - 300) * 100)}%` } })) : null);
            hudR.replaceChildren(B && (mode === "boss" || mode === "end") ? h("div.gc-meter.boss", h("b", String(Math.round(B.hp))), h("div.gc-gauge.bs", h("i", { style: { width: `${B.hp}%` } })), h("span", B.e)) : h("span.muted", "🏰 보스성까지 달려라!"));
        }

        // ================================================================ go
        showPanel(h("div.gc-card", h("div.gc-big", B0.e), h("h3", `${B0.name}`), h("small", `${GC_ZONE_BY_ID[B0.zone].emoji} ${GC_ZONE_BY_ID[B0.zone].name}${B0.final ? " · 👑 FINAL BOSS" : ""}`),
            h("div.gc-keys-box", h("b", "조종키"), h("div", "⬅️ ➡️ 이동 · ⬆️ 점프 (⬆️⬆️ 2단 점프)"), h("div", "⬇️ 엎드리기 · 발판 내려가기 · 🛍️ 문 들어가기"), h("div", `SPACE 기본 무기 (${GC_AMMO}발 · 🔋로 보충)`)),
            h("p.small", `괴물 · 괴물의 무기 · 보스 · 보스의 무기에 맞으면 ⚡ −${GC_HIT} · 괴물은 무기 1발이나 밟으면 처치 · 🔋 무기 +5 · ⚡ 에너지 +10`),
            ST.cloud || AR.cloud ? h("p.small.warn", "☁️ 구름 아래로 떨어지면 번개 에너지가 모두 사라집니다! (🪽 날개 1회 구조)") : null,
            ST.water || AR.water ? h("p.small", "🌊 물속에서는 느리게 헤엄칩니다 (🦆 오리발이면 평소처럼)") : null,
            ST.ice || AR.ice ? h("p.small", "🧊 얼음 바닥에서 미끄러집니다 (🎿 스키부츠면 평소처럼)") : null,
            h("button.btn.gold.big", { onclick: startStage }, "▶ START")));
        hud(true);
    });
}
