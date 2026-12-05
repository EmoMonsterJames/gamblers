// ================================================================ 📼 동행 · VHS Collection · 🎞️ 영화DB · 🎬 영화관 (screens)
//   covers: 뒷표지 | 중간표지 (spine — what you pull off the shelf) | 앞표지, drawn from the movie data + player pictures
//   the cinema plays a movie's script: brand → title → cast → story scenes (mumbled subtitles) → The End
import { h, fmt, sleep, put } from "../core/util.js";
import { Sound } from "../core/sound.js";
import { toast, confirmBox, modal, confetti, Activity } from "../core/fx.js";
import { Store } from "../core/store.js";
import * as G from "../game/season.js";
import * as V from "../game/vhs.js";
import * as D from "../data/vhs.js";
import { makeBattler } from "../emomon/game.js";
import { emoFight } from "./emoCorners.js";

import { spine, front, back, vhsBox, brandLogo, cropStyle, CHIP_SVG } from "./vhsCover.js";
import { figure, setFigure, WOLF_FULL } from "../ui/figure.js";
import { ambience, ambFor } from "./vhsAudio.js";
import { brandIntro } from "./vhsIntro.js";
import { entryGauge } from "../ui/entryGauge.js";
import { S1_SVG, S2_SVG, SHAPE_SVG, BUNDLE_SVG } from "../ui/filmArt.js";
export { spine, front, back, vhsBox, brandLogo };

const pimg = pid => (pid != null ? Store.player(pid)?.profile_image : "") || "";
const stars = n => "★".repeat(n) + "☆".repeat(Math.max(0, 7 - n));
const brandOf = m => D.BRAND_BY_ID[m.brand] || D.BRANDS[0];
const rateOf = m => D.RATING_BY_ID[m.rating] || D.RATINGS[0];
const roleCast = (m, role) => D.castOf(m, role);
// a small round profile picture (lists — not the covers / the film)
const face = (c, size) => h("div.vc-face", { style: { width: size + "px", height: size + "px" } }, c?.pid != null && pimg(c.pid) ? h("img", { src: pimg(c.pid), alt: c.ko, draggable: "false" }) : h("span.vc-noimg", "👤"));

// ---------------------------------------------------------------- 🔞 age gate (a VHS 띠 이용권)
async function ageGate(pid, m, where) {
    if (V.owns(pid, m.id)) return true; // 📼 a video the player bought: no VHS 띠 이용권 needed (cover + film)
    if (where === "shop" ? V.unlocked(pid, m) : V.ageOk(pid, m)) return true;
    const r = rateOf(m), have = V.passCount(pid, m);
    if (!have) { toast(`🔞 ${r.name} 비디오입니다 (${D.AGE_ORDER[r.age]}부터) — VHS ${r.name} 이용권이 필요합니다 (🏪 일반 상점)`, "warn", 4500); return false; }
    if (!(await confirmBox(`🔞 ${r.name} 등급 (${D.AGE_ORDER[r.age]}부터) 비디오입니다.\nVHS ${r.name} 이용권 1장을 사용할까요? (보유 ${have}장)`, "이용권 사용", "취소"))) return false;
    const u = V.usePass(pid, m, where);
    if (!u.ok) { toast(u.why, "warn"); return false; }
    return true;
}

// ---------------------------------------------------------------- 📼 동행 (the VHS map of this location)
export function donghaengView(pid, loc, { turn, onChange = () => { } } = {}) {
    const wrap = h("div.vhs-dh");
    const draw = () => {
        const map = V.vhsMap(loc.id), v = V.visitOf(pid);
        const here = v && v.loc === loc.id ? map.nodes[v.i] : null;
        if (v && v.status === "in" && here) return put(wrap, shopInside(here));
        const cols = Math.max(...map.nodes.map(n => n.step)) + 1, W = Math.max(560, 150 * cols), rowH = 104;
        const X = s => 40 + s * ((W - 80) / Math.max(1, cols - 1));
        const Y = r => 50 + r * rowH;
        const pos = n => [X(n.step), Y(n.road)];
        const H = Y(map.roads - 1) + 60;
        const lines = map.nodes.map(n => { const [x2, y2] = pos(n); const p = n.from >= 0 ? map.nodes[n.from] : null; const [x1, y1] = p ? pos(p) : [X(0), Y(0)]; return [x1, y1, x2, y2, n]; });
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.classList.add("vhs-map-svg");
        for (const [x1, y1, x2, y2, n] of lines) {
            const ln = document.createElementNS(svgNS, "path");
            ln.setAttribute("d", `M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`); ln.setAttribute("class", "vm-road");
            svg.append(ln);
            const tx = document.createElementNS(svgNS, "text");
            tx.setAttribute("x", (x1 + x2) / 2); tx.setAttribute("y", (y1 + y2) / 2 - 6); tx.setAttribute("class", "vm-sec"); tx.textContent = `${n.sec}초`;
            svg.append(tx);
        }
        const pin = h("div.vm-pin", h("img", { src: pimg(pid), alt: "" }), h("i", "📍"));
        const place = (x, y) => { pin.style.left = (x / W * 100) + "%"; pin.style.top = (y / H * 100) + "%"; };
        const start = h("div.vm-start", { style: { left: (X(0) / W * 100) + "%", top: (Y(0) / H * 100) + "%" } }, h("img", { src: pimg(pid), alt: "" }), h("small", "출발"));
        const nodes = map.nodes.map((n, i) => {
            const [x, y] = pos(n), k = D.SHOP_BY_ID[n.kind];
            return h("button.vm-node.k-" + n.kind + (here?.i === i ? ".here" : ""), { style: { left: (x / W * 100) + "%", top: (y / H * 100) + "%" }, disabled: !!v, title: `${D.shopRule(k)}\n${D.shopDoor(k)}`, onclick: () => go(i) },
                h("b", `${n.n}. ${n.name}`), h("small", `🕒 ${n.total}초`), h("small.vm-count" + (V.shelf(loc.id, i).length ? "" : ".zero"), `📼 ${V.shelf(loc.id, i).length}개${V.randomShop(loc.id, i) ? " · 🎲" : ""}`), h("i.vm-ico", k.gear ? { wings: "🪽", oxygen: "🤿", space_suit: "🧑‍🚀" }[k.gear] : k.fee || k.feePts ? "💰" : k.battle ? "⚔" : k.resident ? "🛂" : k.chance ? "🎲" : "📼"));
        });
        if (here) { const [x, y] = pos(here); place(x, y); } else place(X(0), Y(0));
        const board = h("div.vhs-map-scroll", h("div.vhs-map", { style: { aspectRatio: `${W} / ${H}`, minWidth: `${Math.min(W, 1200)}px` } }, svg, start, ...nodes, pin));
        const legend = h("div.vhs-legend", map.nodes.slice().sort((a, b) => a.n - b.n).map(n => { const k = D.SHOP_BY_ID[n.kind]; return h("div.vl-row", h("b", `${n.n}. ${n.name}`), h("small", `📼 비치 ${V.shelf(loc.id, n.i).length}개${V.randomShop(loc.id, n.i) ? " · 🎲 랜덤 선택 가게" : ""} · ${D.shopRule(k)} · ${D.shopDoor(k)} · 🕒 ${n.total}초`)); }));
        put(wrap,
            h("div.vhs-head", h("div.big", "📼"), h("div", h("h3", `동행 · ${loc.name}의 VHS 비디오 가게`), h("p.muted.small", "가게를 누르면 프로필 PIN이 그 가게로 이동합니다. 가는 길의 시간(초)만큼 플레이 시간이 줄어듭니다 · 라운드당 1곳만 선택해서 입장할 수 있습니다."))),
            v ? h("p.notice" + (v.status === "no" ? ".warn" : ""), v.status === "no" ? `🚫 이번 라운드에 ${map.nodes[v.i]?.name || "비디오 가게"} 입장에 실패했습니다. 다음 라운드에 다시 오세요.` : v.loc !== loc.id ? `이번 라운드에는 이미 ${V.locName(v.loc)}의 ${vhsMapName(v)}에 다녀왔습니다.` : "가게 앞입니다.") : null,
            v && v.status === "walk" && here ? doorBox(here) : null,
            board, h("details.vhs-legend-d", h("summary", `🗺️ 가게 목록 (${map.nodes.length})`), legend));
        async function go(i) {
            const n = map.nodes[i], k = D.SHOP_BY_ID[n.kind];
            if (!(await confirmBox(`${n.n}. ${n.name}(으)로 갈까요?\n가는 데 ${n.total}초가 걸리고 플레이 시간에서 차감됩니다.\n${D.shopRule(k)}\n🚪 ${D.shopDoor(k)}\n\n(라운드당 1곳만 선택할 수 있습니다)`, "🚶 출발", "취소"))) return;
            const r = V.goTo(pid, loc.id, i, turn);
            if (!r.ok) return toast(r.why, "warn");
            const done = Activity.hold();
            try {
                const path = V.pathTo(map, i);
                for (const p of path) { const [x, y] = pos(p); place(x, y); Sound.tick(); await sleep(650); }
            } finally { done(); }
            onChange(); draw();
        }
    };
    const vhsMapName = v => V.vhsMap(v.loc).nodes[v.i]?.name || "비디오 가게";
    function doorBox(n) {
        const k = D.SHOP_BY_ID[n.kind], ch = V.doorChance(pid);
        // 🎛️ a random door: the 입장계기판
        if (ch != null) return h("div.vhs-door.gauge", h("div.big", "🚪"), h("div", h("b", `${n.n}. ${n.name}`), h("small", D.shopRule(k)), h("small", `🚪 ${D.shopDoor(k)}`)),
            entryGauge({ chance: Math.round(ch * 100), name: n.name, decide: () => { const r = V.knock(pid); if (!r.ok) toast(r.why, "warn"); return !!(r.ok && r.in); }, onDone: () => { onChange(); draw(); } }));
        return h("div.vhs-door", h("div.big", "🚪"), h("div", h("b", `${n.n}. ${n.name}`), h("small", D.shopRule(k)), h("small", `🚪 ${D.shopDoor(k)}`)),
            h("button.btn.gold.big", { onclick: async e => {
                e.target.disabled = true;
                const r = V.knock(pid);
                if (!r.ok) { toast(r.why, "warn"); draw(); return; }
                if (r.battle) {
                    const foe = makeBattler();
                    const f = await emoFight(pid, { mon: foe }, { title: `⚔ Battle VHS — ${foe.trainer}`, foeLabel: foe.trainer });
                    V.settleBattle(pid, !!f.won);
                    f.won ? (Sound.fanfare(), toast("⚔ 승리! Battle VHS에 입장합니다", "ok")) : (Sound.lose(), toast("💥 패배… 입장하지 못했습니다 (이모몬스터 HP · 질병은 그대로)", "warn", 4000));
                } else { Sound.tease(); await sleep(700); r.in ? (Sound.win(), toast(`🚪 입장! ${r.why}`, "ok")) : (Sound.lose(), toast(`🚫 ${r.why}`, "warn")); }
                onChange(); draw();
            } }, k.battle ? "⚔ 배틀하고 입장" : "🚪 들어가기"));
    }
    function shopInside(n) {
        const k = D.SHOP_BY_ID[n.kind], list = V.shelf(loc.id, n.i);
        // 🎲 random-pick shop: the spines are turned around — '랜덤 고르기' pulls one, the player pays to look at it
        if (V.randomShop(loc.id, n.i)) {
            const seen = new Set([...(V.visitOf(pid)?.pulled || []), ...V.seenList(pid)]);
            // the spines stay visible — only the seen / owned ones can be pulled directly, the rest only through 🎲
            const backs = list.map(m => seen.has(m.id) || V.owns(pid, m.id) ? h("div.vhs-mystery-wrap.seen", spine(m, { onclick: () => pull(m) }), V.seenCover(pid, m.id) ? h("b.vhs-found", "Found") : null) : h("div.vhs-mystery-wrap", spine(m, { onclick: () => toast("🎲 이 가게는 직접 고를 수 없습니다 — 랜덤 고르기를 누르세요", "warn") })));
            const pickBtn = h("button.btn.gold.big", { disabled: !list.length, onclick: async () => {
                pickBtn.disabled = true;
                const done = Activity.hold();
                let at = 0;
                try {
                    at = Math.floor(Math.random() * list.length);
                    const steps = 14 + Math.floor(Math.random() * 6), total = steps + ((at - steps % list.length) + list.length) % list.length;
                    for (let s = 0; s <= total; s++) { backs.forEach(b => b.classList.remove("hot")); backs[s % list.length].classList.add("hot"); Sound.tick(); await sleep(55 + Math.max(0, s - total + 7) * 50); }
                    Sound.tease(); await sleep(500);
                } finally { done(); }
                const m = list[at];
                await pullRandom(m);
                pickBtn.disabled = false;
                draw();
            } }, "🎲 랜덤 고르기");
            return h("div.vhs-shop.k-" + n.kind,
                h("div.vhs-shop-sign", h("span", "📼"), h("b", n.name), h("small", D.shopRule(k))),
                h("p.notice", `🎲 이 가게는 비디오를 직접 고를 수 없습니다 — '랜덤 고르기'를 누르면 진열대의 중간 표지 중 하나가 랜덤으로 뽑힙니다 (표지는 보이지만 직접 고를 수는 없습니다). 꺼내서 확인하려면 표지 꺼내기 비용(과 필요하면 VHS 띠 이용권)을 내야 합니다. · 진열 ${list.length}개`),
                list.length ? h("div.vhs-shelf.vhs-mystery-shelf", backs) : h("p.notice", "오늘은 진열된 비디오가 없습니다 (0개)."),
                h("div.row.center", pickBtn),
                h("p.muted.small", `💰 보유 ${fmt(G.S().ps[pid].money)}G`));
        }
        return h("div.vhs-shop.k-" + n.kind,
            h("div.vhs-shop-sign", h("span", "📼"), h("b", n.name), h("small", D.shopRule(k))),
            h("p.muted.small", `진열대에서 비디오를 꺼내 보세요 (표지 꺼내기 ${fmt(D.COVER_FEE[0])}~${fmt(D.COVER_FEE[1])}G · 구입 ${fmt(D.BUY_PRICE[0])}~${fmt(D.BUY_PRICE[1])}G — 희귀도가 높을수록 · 작품성이 낮을수록 · 코미디/공포/성인 장르일수록 · 높은 등급일수록 비쌉니다). 연령에 맞지 않는 비디오는 표지를 보기 전에 VHS 띠 이용권이 필요합니다.`),
            list.length ? h("div.vhs-shelf", list.map(m => V.seenCover(pid, m.id) ? h("div.vhs-found-wrap", spine(m, { onclick: () => pull(m) }), h("b.vhs-found", "Found")) : spine(m, { onclick: () => pull(m) }))) : h("p.notice", "오늘은 진열된 비디오가 없습니다."),
            h("p.muted.small", `💰 보유 ${fmt(G.S().ps[pid].money)}G`));
    }
    // 🎲 the randomly drawn video: ask first (fee · rating only — no title), then 띠 이용권 + fee, then the cover
    async function pullRandom(m) {
        const paid = V.coverPaid(pid, m), fee = paid ? 0 : V.coverFee(m), r = D.RATING_BY_ID[m.rating];
        const needPass = !V.unlocked(pid, m);
        if (!(await confirmBox(`🎲 비디오 하나가 뽑혔습니다!\n선택된 비디오를 꺼내서 확인하시겠습니까?\n\n등급: ${D.ratingText(m.rating)}${needPass ? ` — VHS ${r?.name || ""} 이용권 1장 필요` : ""}\n표지 꺼내기 비용: ${paid ? "무료 (이미 꺼내 본 비디오)" : `${fmt(fee)}G`}\n💰 보유 ${fmt(G.S().ps[pid].money)}G`, paid ? "꺼내서 확인" : `💰 ${fmt(fee)}G 내고 꺼내기`, "그냥 두기"))) return;
        return pull(m, { asked: true });
    }
    async function pull(m, { asked = false } = {}) {
        // 🔞 first the age (or a 띠 이용권) · then the fee to pull the cover off the shelf
        if (!V.seenCover(pid, m.id) && !(await ageGate(pid, m, "shop"))) return;   // 🔎 Found: free to look at again
        if (asked && !V.coverPaid(pid, m)) {
            const r = V.payCover(pid, m);
            if (!r.ok) return toast(r.why, "warn");
            Sound.cash();
            onChange();
        } else if (!V.coverPaid(pid, m)) {
            const fee = V.coverFee(m);
            if (!(await confirmBox(`📼 ${m.ko} — 비디오 표지를 꺼내 볼까요?\n표지 꺼내기 비용 ${fmt(fee)}G (이번 방문 동안 다시 볼 때는 무료)\n💰 보유 ${fmt(G.S().ps[pid].money)}G`, `💰 ${fmt(fee)}G 내고 꺼내기`, "취소"))) return;
            const r = V.payCover(pid, m);
            if (!r.ok) return toast(r.why, "warn");
            Sound.cash();
            onChange();
        }
        Sound.click();
        const owned = V.owns(pid, m.id), price = V.priceOf(m);
        // 🏆 the cover: front first → '뒷표지 보기' → the back (only then does a NEW video count for 🏆 VHS 보상)
        const found = V.seenCover(pid, m.id);
        let side = "front", backSeen = false;
        const stage = h("div.vhs-flip");
        const note = h("p.vhs-rw-note" + (found ? ".found" : ""), found ? "🔎 Found — 이미 확인한 비디오입니다 (보상 카운트에는 다시 반영되지 않습니다)" : "🏆 뒷표지까지 확인하면 VHS 보상에 반영됩니다");
        const flip = h("button.btn.ghost", { onclick: () => {
            side = side === "front" ? "back" : "front"; Sound.whoosh(); stage.classList.remove("turn"); void stage.offsetWidth; stage.classList.add("turn"); showSide();
            if (side === "back" && !backSeen) {
                backSeen = true;
                const c = V.countCover(pid, m);
                if (c.ok) { Sound.coin?.(); put(note, `🏆 VHS 보상에 반영되었습니다! (${c.hit.length}개 항목 +1)`); note.classList.add("ok"); toast(`🏆 ${m.ko} — VHS 보상 ${c.hit.length}개 항목에 +1`, "ok", 2500); }
            }
        } });
        const showSide = () => { put(stage, side === "front" ? front(m) : back(m)); flip.textContent = side === "front" ? "🔄 뒷표지 보기" : "🔄 앞표지 보기"; };
        showSide();
        const pm = modal(h("div.vhs-pull", h("div.vhs-look", stage, h("div.row.center", flip), note),
            h("div.vhs-pull-info", h("b", D.titleText(m)), h("small", `${m.genres.join(" · ")} · 희귀도 ${stars(m.stars)} · ${D.ratingText(m.rating)}`),
                !owned && V.collectionFull(pid) ? h("small.vhs-full-note", `📚 VHS Collection이 가득 찼습니다 (${V.collectionMax(pid)}/${V.collectionMax(pid)}) — 📚 VHS Collection에서 슬롯을 늘리거나 (${fmt(V.SLOT_FEE)}G · 최대 ${V.COLLECTION_CAP}칸) 비디오 1개를 회수해야 살 수 있습니다`) : null,
                h("button.btn.gold.big", { disabled: owned || V.collectionFull(pid), onclick: async () => {
                    if (!(await confirmBox(`${m.ko}을(를) ${fmt(price)}G에 살까요?`, "구입", "취소"))) return;
                    const r = V.buy(pid, m);
                    if (!r.ok) return toast(r.why, "warn");
                    Sound.cash(); confetti(30, ["📼", "✨"]); toast(`📼 ${m.ko} — VHS Collection에 꽂았습니다!`, "ok", 3500);
                    pm.close(); onChange(); draw();
                } }, owned ? "✅ 이미 소장 중" : `🛒 ${fmt(price)}G에 구입`))), { title: `📼 ${n0()}`, wide: true, cls: "vhs-modal" });
        pm.closed.then(() => { if (!backSeen && !found) toast("⚠️ 뒷표지를 확인하지 않아 보상에 반영되지 않습니다", "warn", 3500); draw(); });
    }
    const n0 = () => { const v = V.visitOf(pid); return v ? V.vhsMap(v.loc).nodes[v.i]?.name : "VHS"; };
    draw();
    return wrap;
}

// ---------------------------------------------------------------- 📚 VHS Collection (a cabinet per player)
export function collectionView(pid, { onWatch = null, onChange = () => { } } = {}) {
    const wrap = h("div.vhs-col");
    let by = "genre";
    const draw = () => {
        const own = V.collection(pid);
    const slotBtn = () => V.collectionMax(pid) >= V.COLLECTION_CAP ? h("small.muted", `📚 최대 ${V.COLLECTION_CAP}칸`) : h("button.btn.small.gold", { onclick: async () => {
        if (!(await confirmBox(`📚 VHS Collection 슬롯을 1칸 늘릴까요?\n${fmt(V.SLOT_FEE)}G · 지금 ${V.collectionMax(pid)}칸 → ${V.collectionMax(pid) + 1}칸 (최대 ${V.COLLECTION_CAP}칸)`, `➕ ${fmt(V.SLOT_FEE)}G 지불`, "취소"))) return;
        const r = V.buySlot(pid);
        if (!r.ok) return toast(r.why, "warn");
        Sound.cash(); toast(`📚 VHS Collection ${r.max}칸!`, "ok"); onChange?.(); draw();
    } }, `➕ 슬롯 늘리기 (${fmt(V.SLOT_FEE)}G · ${V.collectionMax(pid)}/${V.COLLECTION_CAP}칸)`);
        const groups = {};
        for (const x of own) { const m = x.m; const key = by === "genre" ? m.genres[0] : `★${m.stars}`; (groups[key] ||= []).push(m); }
        const keys = Object.keys(groups).sort((a, b) => by === "genre" ? D.GENRES.indexOf(a) - D.GENRES.indexOf(b) : b.localeCompare(a));
        put(wrap,
            h("div.vhs-head", h("div.big", "📚"), h("div", h("h3", `VHS Collection (${own.length}/${V.collectionMax(pid)})`), h("p.muted.small", `소장 비디오 ${own.length}개 · 기본 ${V.COLLECTION_MAX}칸 · 슬롯마다 ${fmt(V.SLOT_FEE)}G로 최대 ${V.COLLECTION_CAP}칸까지 늘릴 수 있습니다 (가득 차면 슬롯을 늘리거나 1개를 회수) · 비디오를 눌러 꺼내면 앞표지 → 뒷표지 순서로 볼 수 있습니다 (시즌이 바뀌어도 계속 보관됩니다) · 🔁 비디오 회수하기: 희귀도가 높을수록 · 작품성이 낮을수록 많이 돌려받습니다 (${fmt(V.RECALL_PAY[0])}~${fmt(V.RECALL_PAY[1])}G)`))),
            Store.season?.ps?.[pid] && !Store.season.ps[pid].out ? h("div.row", slotBtn()) : null,
            h("div.bk-tabs", [["genre", "🎭 장르별"], ["stars", "⭐ 희귀도별"]].map(([k, l]) => h("button.bk-tab" + (k === by ? ".on" : ""), { onclick: () => { by = k; draw(); } }, l))),
            own.length ? h("div.vhs-cabinet", keys.map(k => h("div.vhs-cab-row", h("div.vhs-cab-label", by === "genre" ? `${D.GENRE_EMOJI[k] || ""} ${k}` : k), h("div.vhs-shelf", groups[k].sort((a, b) => b.stars - a.stars).map(m => spine(m, { onclick: () => look(m) }))))))
                : h("p.notice", "아직 비디오가 없습니다. 📼 동행 코너에서 비디오 가게를 찾아 보세요."));
    };
    async function look(m) {
        if (!(await ageGate(pid, m, "view"))) return;
        Sound.click();
        const stage = h("div.vhs-flip");
        let side = "front";
        const show = () => { put(stage, side === "front" ? front(m) : back(m)); btn.textContent = side === "front" ? "🔄 뒷표지 보기" : "🔄 앞표지 보기"; };
        const btn = h("button.btn.ghost", { onclick: () => { side = side === "front" ? "back" : "front"; Sound.whoosh(); stage.classList.remove("turn"); void stage.offsetWidth; stage.classList.add("turn"); show(); } });
        const back_ = V.recallPay(m);
        const recallBtn = h("button.btn.red", { onclick: async () => {
            pm.close(); // (the cover sits above a second popup — close it first so the confirm box is in front)
            if (!(await confirmBox(`🔁 ${m.ko} 비디오를 회수할까요?\nVHS Collection에서 빠지고 ${fmt(back_)}G를 돌려받습니다.\n(희귀도 ${stars(m.stars)} · 작품성 ${stars(m.quality)})`, `🔁 회수하고 ${fmt(back_)}G 받기`, "취소"))) return;
            const r = V.recall(pid, m.id);
            if (!r.ok) return toast(r.why, "warn");
            Sound.cash(); toast(`🔁 ${m.ko} 회수 → +${fmt(r.gold)}G${r.wallet ? " (👛 지갑에 보관)" : ""}`, "ok", 3500);
            onChange(); draw();
        } }, `🔁 비디오 회수하기 (+${fmt(back_)}G)`);
        const pm = modal(h("div.vhs-look", stage, h("div.row.center", btn, onWatch ? h("button.btn.gold", { onclick: () => { pm.close(); onWatch(m); } }, "🎬 영화관으로 (랜덤 상영)") : null, recallBtn)), { title: `📼 ${D.titleText(m)}`, cls: "vhs-modal" });
        show();
    }
    draw();
    return wrap;
}


// ---------------------------------------------------------------- 🏆 VHS 보상 (next to VHS Collection)
export function rewardView(pid, { onChange = () => { } } = {}) {
    const wrap = h("div.vhs-rw");
    let open = "genre";
    const draw = () => {
        const c = V.rewardCounts(pid), groups = V.rewardGroups(), G0 = V.REWARD_GOAL;
        const ready = groups.reduce((a, g) => a + g.subs.filter(s => (c[s.key] || 0) >= G0).length, 0);
        put(wrap,
            h("div.vhs-head", h("div.big", "🏆"), h("div", h("h3", "VHS 보상"), h("p.muted.small",
                `VHS SHOP에서 처음 보는 비디오의 표지를 앞 · 뒤 모두 확인하면, 그 비디오가 속한 항목마다 1씩 올라갑니다 · 확인한 비디오 ${V.seenList(pid).length}개 · 이미 확인한 비디오(Found)는 다시 세지 않습니다 · ${G0}/${G0}을 채우면 보상받기 (${fmt(V.REWARD_GOLD[0])}~${fmt(V.REWARD_GOLD[1])}G) → 0/${G0}부터 다시`))),
            ready ? h("p.notice.ok", `🎁 받을 수 있는 보상 ${ready}개!`) : null,
            h("div.bk-tabs.vhs-rw-tabs", groups.map(g => { const n = g.subs.filter(s => (c[s.key] || 0) >= G0).length;
                return h("button.bk-tab" + (g.id === open ? ".on" : ""), { onclick: () => { open = g.id; draw(); } }, g.name, n ? h("b.vhs-rw-dot", n) : null); })),
            (g => h("div.vhs-rw-grid", g.subs.map(s => {
                const n = Math.min(G0, c[s.key] || 0), full = n >= G0;
                return h("div.vhs-rw-card" + (full ? ".full" : ""),
                    h("b", s.name), h("div.vhs-rw-bar", h("i", { style: { width: (n / G0 * 100) + "%" } })), h("small", `${n}/${G0}`),
                    full ? h("button.btn.gold.small", { onclick: async e => {
                        e.target.disabled = true;
                        const r = V.claimReward(pid, s.key);
                        if (!r.ok) { toast(r.why, "warn"); e.target.disabled = false; return; }
                        Sound.cash(); confetti(40, ["💰", "📼", "✨"]);
                        toast(`🏆 ${g.name.replace(/^\S+\s/, "")} · ${s.name} 보상 ${fmt(r.gold)}G${r.wallet ? " (👛 지갑에 보관)" : ""}!`, "ok", 4000);
                        onChange(); draw();
                    } }, "🎁 보상받기") : null);
            })))(groups.find(g => g.id === open)));
    };
    draw();
    return wrap;
}
export const dbCard = m => h("div.vhs-db-card",
    h("h4", m.ko, h("small", ` ${m.en}`)),
    h("dl",
        h("dt", "희귀도"), h("dd.st", stars(m.stars)),
        h("dt", "장르"), h("dd", m.genres.join(" · ") + (m.lgbtq ? " · 🏳️‍🌈 LGBTQ" : "")),
        h("dt", "작품성"), h("dd.st", stars(m.quality)),
        h("dt", "영화 원제"), h("dd", m.en),
        h("dt", "한글 출시명"), h("dd", m.ko),
        h("dt", "제작년월일"), h("dd", m.date.replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${+y}년 ${+mo}월 ${+d}일`)),
        h("dt", "제작국가"), h("dd", m.nation),
        h("dt", "비디오브랜드"), h("dd", brandOf(m).name),
        h("dt", "등급"), h("dd", D.ratingText(m.rating)),
        h("dt", "총 상영길이"), h("dd", `⏱️ ${D.filmLengthText(m)}`),
        h("dt", "출연 배우"), h("dd", h("ul", m.cast.map(c => h("li", h("b.mdb-part-tag.p-" + c.part, V.PART_KO[c.part]), ` · ${c.ko} — ${c.role}${c.nude ? " (Nudity)" : c.sexy ? " (Sexy)" : ""}`)))),
        h("dt", "Body Count"), h("dd", (d => d.length ? `💀 총 ${d.length}명 — ${d.map(c => `${c.ko} (${c.role})`).join(", ")}` : "0명")(D.bodyCountOf(m))),
        h("dt", "줄거리"), h("dd", m.plot)));

// ---------------------------------------------------------------- 🎬 영화관 (under 💰 Money)
export function cinemaView(pid, { turn = null, onChange = () => { } } = {}) {
    const wrap = h("div.vhs-cinema");
    let sel = null, spinning = false;
    // 🎲 the film is drawn at random from the player's VHS Collection (the spines light up one by one, then one stays in)
    async function pickRandom() {
        const own = V.collection(pid).map(x => x.m);
        if (!own.length || spinning) return;
        if (!(await confirmBox(`🎲 내 VHS ${own.length}개 중 1개를 랜덤으로 골라 재생할까요?\n(고른 뒤에는 취소할 수 없습니다)\n이번 시즌 남은 상영 ${V.cinemaLeft(pid)}회 → ${V.cinemaLeft(pid) - 1}회`, "🎲 랜덤 재생", "취소"))) return;
        spinning = true;
        const done = Activity.hold();
        try {
            const pick = own[Math.floor(Math.random() * own.length)];
            const steps = own.length === 1 ? 1 : 10 + Math.floor(Math.random() * 6);
            let at = Math.floor(Math.random() * own.length);
            for (let i = 0; i < steps; i++) {
                at = i === steps - 1 ? own.indexOf(pick) : (at + 1) % own.length;
                sel = own[at].id; draw(); Sound.tick(); await sleep(90 + i * 18);
            }
            sel = pick.id; draw(); Sound.tease?.();
            await sleep(500);
        } finally { done(); spinning = false; }
        const m = own.find(x => x.id === sel);
        if (m) await play(m);
    }
    const draw = () => {
        const own = V.collection(pid).map(x => x.m), left = V.cinemaLeft(pid), wait = V.cinemaWait(pid);
        const m = own.find(x => x.id === sel) || null;
        const can = own.length && left > 0 && !wait && !spinning;
        put(wrap,
            h("div.vhs-head", h("div.big", "🎬"), h("div", h("h3", "영화관"), h("p.muted.small", `내 VHS를 넣어 재생합니다 (시즌당 최대 ${V.CINEMA_PER_SEASON}회 · ${V.CINEMA_EVERY}라운드마다 1회 · 남은 상영 ${left}회${wait ? ` · 다음 감상은 ${(G.S()?.round || 0) + wait}라운드부터` : ""}). 감상하는 동안 플레이 시간은 멈춥니다. 끝나면 관람 보상 ${fmt(V.VIEWER_PAY[0])}~${fmt(V.VIEWER_PAY[1])}G (희귀도가 높을수록 · 작품성이 낮을수록 큼) + 출연 배우들도 보상을 받습니다 (🔞 Nudity +${fmt(V.ROLE_BONUS.nude)}G · 💋 Sexy +${fmt(V.ROLE_BONUS.sexy)}G · 💀 Body Count +${fmt(V.ROLE_BONUS.body)}G 추가). 재생 중 ⏸ 일시정지를 눌러도 플레이 시간에는 영향이 없습니다.`))),
            h("p.notice", "🎲 영화는 직접 고를 수 없습니다 — 내 VHS Collection의 비디오 중 1개가 랜덤으로 선택되어 상영됩니다."),
            h("div.vhs-player-deck", h("div.vhs-slot" + (m ? ".in" : ""), m ? spine(m, { small: true }) : h("span", own.length ? "🎲 랜덤 비디오" : "📼 비디오가 없습니다")),
                h("button.btn.gold.big", { disabled: !can, onclick: pickRandom }, !own.length ? "VHS가 1개 이상 있어야 합니다" : left <= 0 ? "이번 시즌 상영을 모두 썼습니다" : wait > 0 ? `⏳ ${wait}라운드 뒤에 감상 가능` : spinning ? "🎲 고르는 중…" : "🎲 랜덤 재생")),
            own.length ? h("div.vhs-shelf.vhs-cine-shelf", own.map(x => h("div.vhs-cine-pick" + (x.id === sel ? ".on" : ""), spine(x)))) : h("p.notice", "VHS Collection에 비디오가 없습니다. 📼 동행 코너에서 비디오를 1개 이상 사야 감상할 수 있습니다."));
    };
    async function play(m) {
        if (!(await ageGate(pid, m, "view"))) return;
        toast(`🎬 ${m.ko} 상영! (${D.filmLengthText(m)} · 관람 보상 ${fmt(V.viewerPay(m))}G)`, "ok", 2500);
        const r = V.cinemaPay(pid, m);
        if (!r.ok) return toast(r.why, "warn");
        const was = turn?.running;
        if (turn) turn.running = false;
        const done = Activity.hold();
        try { await playMovie(m); } finally { done(); if (turn) turn.running = was; }
        Sound.cash(); confetti(50, ["🎬", "🪙", "✨"]);
        const pm = modal(h("div.vhs-pay", h("div.big", "🎬"), h("h3", `${m.ko} 상영 종료`), h("div.vhs-pay-amt", `+${fmt(r.viewer)} G`), h("p.muted", "관람 보상"),
            h("div.vhs-pay-list", r.actors.map(a => {
                const extra = [a.bonus?.nude ? `🔞 Nudity +${fmt(a.bonus.nude)}` : "", a.bonus?.sexy ? `💋 Sexy +${fmt(a.bonus.sexy)}` : "", a.bonus?.body ? `💀 Body Count +${fmt(a.bonus.body)}` : ""].filter(Boolean);
                return h("div.vhs-pay-row", face(a, 34), h("b", a.ko), h("small", `${V.PART_KO[a.part]} · ${a.role}`, extra.length ? h("i.vhs-pay-bonus", ` (출연료 ${fmt(a.base)} · ${extra.join(" · ")})`) : null),
                    h("span", a.here ? `+${fmt(a.pay)}G` : a.wallet ? `+${fmt(a.pay)}G 👛 (시즌 참가 때 합류)` : "-", r.intim?.[a.pid] && +a.pid !== +pid ? h("small.vhs-pay-intim", ` 💞 친밀도 +${r.intim[a.pid]}`) : null));
            })),
            h("button.btn.gold.big", { onclick: () => pm.close() }, "확인")), { title: "🎬 영화관 보상", cls: "vhs-modal" });
        await pm.closed;
        onChange(); draw();
    }
    draw();
    return wrap;
}

// ---------------------------------------------------------------- 🎵 little sound engine: background music + mumbled lines
let ac = null;
const actx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended" && !filmPaused) ac.resume(); return ac; } catch { return null; } };
function tone(f, dur, { type = "square", vol = 0.04, at = 0, glide = 0 } = {}) {
    if (Sound.muted) return;
    const a = actx(); if (!a) return;
    const t0 = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (glide) o.frequency.linearRampToValueAtTime(f + glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
// "웅얼웅얼" — a syllable blip per two characters, pitched by the speaker
export function mumble(text, seed = 0) {
    const n = Math.min(16, Math.max(3, Math.ceil(String(text).length / 2)));
    const base = 150 + (seed % 7) * 25;
    for (let i = 0; i < n; i++) tone(base + Math.random() * 90, 0.08 + Math.random() * 0.05, { type: "triangle", vol: 0.085, at: i * 0.13, glide: (Math.random() - 0.5) * 80 });
}
// 🔉 a song file (audio/movies/…) is laid in quietly and stays at one level the whole time, so the mumbling is heard over it
const MUSIC_VOL = 0.2;
// scene sets → the place name shown at the top of a scene
export const BG_KO = { street: "거리", bank: "은행", hideout: "아지트", taxi: "택시 안", home: "집", forest: "숲", space: "우주", castle: "성", beach: "해변", night: "밤거리", stage: "무대", office: "사무실", campus: "대학교", room: "방", shower: "샤워실", ballroom: "무도회장",
    practice: "연습실", hallway: "복도", seats: "객석", country: "시골길", darkroad: "어두운 시골길", barnout: "헛간 앞", barn: "헛간", police: "경찰조사실",
    woods: "밤의 숲속", house: "하우스", school: "학교", classroom: "교실", moonhouse: "보름달 뜬 집 밖", church: "성당", funeral: "장례식장", funeralout: "장례식장 밖",
    agency: "탐정사무소", bedroom: "침실", camp: "숲속 파티", lake: "숲속 호숫가", hospital: "병원",
    jungle: "정글", junglenight: "정글 · 밤", village: "Nuka 부족 마을", hut: "부족의 집",
    tvshow: "TV 쇼", busstop: "만남의 장소", bus: "버스 안", road: "밤길", castleout: "고성 앞", dining: "고성 1층 · 만찬장", castleroom: "고성", bath: "고성 · 샤워실", castletop: "고성 꼭대기",
    park: "공원", cafe: "까페", livingroom: "거실", basement: "지하실", yacht: "고급 요트", labfront: "DNA 연구센터 · 리셉션", dnalab: "DNA 연구실",
    planet: "미지의 행성", planetfar: "행성 반대편", shipdeck: "우주선", gym: "우주선 헬스장", cabin: "우주선 객실", shiplab: "우주선 연구소", cockpit: "우주선 조종석", planetred: "붉은 행성",
    restaurant: "식당", alley: "길거리 구석", library: "도서관", bookstore: "서점",
    cottage: "허름한 전원 주택", garden: "전원 주택의 정원", bathroom: "전원 주택의 화장실",
    lab: "극비 연구소", range: "사격장", govoffice: "정부청사", vault: "비밀 창고", shabby: "허름한 집", resort: "리조트",
    surgery: "수술실", devoffice: "회사 사무실", smoking: "흡연라운지", therapy: "상담실", clinic: "병원 상담실",
    realty: "부동산", apartment: "아파트 객실", aptout: "아파트 복도",
    tower: "공군 기지 사령탑", jetpit: "조종실", airsky: "하늘", snowpeak: "설산 꼭대기", briefing: "작전 회의실", airdeck: "이착륙 데크",
    ruins: "폐허된 도시", emptybld: "빈 건물", bldin: "건물 안", audition: "오디션 장소 · Melrose Ruins", bldback: "건물 뒤쪽", bldout: "건물 외곽", bldfront: "건물 앞쪽",
    secrets: "The Secrets 클럽",
    lot: "공터 (밤)", waterway: "공원 수변길 (밤)", porsche: "포르셰 안 (밤)", housefront: "Alex의 집 앞",
    orphanage: "고아원", dorm: "여자 기숙사", vegpatch: "고아원 정원", messhall: "식당",
    mathmind: "뇌와 신체를 형상화한 수학 기호 공간",
    clubout: "클럽 밖 · 도시의 저녁", clubhall: "클럽 공연장", clubstage: "클럽 공연장 · 무대", pub: "술집" };
// 🏎️ 악마의 요정 롤프 · the red Porsche, side view (rear on the left): low and round, two seats, a lit headlamp
// 💞 사랑의 공식 · the math symbols and numbers raining down in the title matrix
// 🥁 유령들의사랑: Hotz's drum kit (bass drum with the band's name · two toms · a snare · two cymbals on stands)
const DRUMKIT_SVG = `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg"><g stroke="#1f2937" stroke-width="2.4" stroke-linejoin="round">
<path d="M30 40V122M170 34V122M22 122H40M162 122H178M60 96V124M140 96V124" stroke="#9ca3af" fill="none"/>
<ellipse cx="30" cy="38" rx="26" ry="5" fill="#facc15"/><ellipse cx="170" cy="32" rx="28" ry="5" fill="#facc15"/>
<circle cx="100" cy="88" r="36" fill="#dc2626"/><circle cx="100" cy="88" r="28" fill="#f8fafc"/><text x="100" y="94" text-anchor="middle" font-size="17" font-weight="900" fill="#dc2626" stroke="none" font-family="Lilita One, Arial Black, sans-serif">HOTZ</text>
<rect x="56" y="42" width="34" height="22" rx="4" fill="#dc2626"/><ellipse cx="73" cy="42" rx="17" ry="5" fill="#f8fafc"/>
<rect x="110" y="42" width="34" height="22" rx="4" fill="#dc2626"/><ellipse cx="127" cy="42" rx="17" ry="5" fill="#f8fafc"/>
<rect x="40" y="76" width="30" height="16" rx="3" fill="#e5e7eb"/><ellipse cx="55" cy="76" rx="15" ry="4" fill="#f8fafc"/></g></svg>`;
// 👻 유령들의사랑: the soft pink sky of the title, the cast and The End — a glow low down, clouds drifting across at different speeds
const glSky = () => [h("i.gls-glow"), ...Array.from({ length: 7 }, (_, i) => h("i.gls-cloud", { style: { "--y": [10, 24, 62, 78, 42, 16, 70][i] + "%", "--w": [170, 120, 200, 130, 100, 80, 150][i] + "px", "--t": (22 + (i % 3) * 7) + "s", "--d": (-i * 4.3).toFixed(1) + "s", "--o": [0.9, 0.7, 0.8, 0.6, 0.75, 0.65, 0.7][i] } }))];
const GEO_SYMS = ["∑", "π", "∞", "√", "∫", "≠", "±", "÷", "×", "=", "≈", "∆", "θ", "λ", "□", "○", "△", "♡", "0", "1", "2", "3", "5", "7", "9", "x²", "%", "∠"];
const PORSCHE_SVG = `<svg viewBox="0 0 420 150" xmlns="http://www.w3.org/2000/svg">
<path d="M18 112Q14 84 54 74Q96 60 140 44Q190 26 250 30Q300 34 336 58Q376 64 400 82Q410 96 404 114Z" fill="#dc2626" stroke="#450a0a" stroke-width="4" stroke-linejoin="round"/>
<path d="M150 50Q196 34 246 36Q284 40 312 60H156Z" fill="#0f172a" stroke="#450a0a" stroke-width="3"/><path d="M228 37V60" stroke="#450a0a" stroke-width="4"/>
<path d="M60 84Q200 74 396 92" stroke="#fca5a5" stroke-width="3" fill="none" opacity=".7"/><path d="M226 66V104" stroke="#7f1d1d" stroke-width="2"/>
<circle cx="96" cy="114" r="26" fill="#111" stroke="#020617" stroke-width="4"/><circle cx="96" cy="114" r="11" fill="#9ca3af"/>
<circle cx="330" cy="114" r="26" fill="#111" stroke="#020617" stroke-width="4"/><circle cx="330" cy="114" r="11" fill="#9ca3af"/>
<ellipse cx="392" cy="86" rx="9" ry="6" fill="#fef9c3"/><path d="M400 86L470 70V104Z" fill="#fef9c3" opacity=".25"/><rect x="22" y="88" width="12" height="7" rx="2" fill="#fb923c"/>
<text x="272" y="100" font-size="11" font-weight="900" fill="#fee2e2" font-family="sans-serif">PORSCHE</text></svg>`;
// 🔌 사라 · live electric cords tangled over a basement wall: a fuse box, a cracked socket, frayed copper ends
const WIRES_SVG = `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<rect x="300" y="18" width="62" height="78" rx="4" fill="#3f3f46" stroke="#18181b" stroke-width="3"/><path d="M308 30h46M308 44h46M308 58h46" stroke="#18181b" stroke-width="3"/><circle cx="331" cy="80" r="6" fill="#facc15" opacity=".8"/>
<rect x="40" y="120" width="34" height="44" rx="4" fill="#d6d3d1" stroke="#18181b" stroke-width="3"/><path d="M50 134v8M64 134v8M50 150v8M64 150v8" stroke="#18181b" stroke-width="3"/><path d="M44 124l22 36" stroke="#1c1917" stroke-width="2"/>
<g fill="none" stroke-linecap="round" stroke-width="6">
<path d="M330 96C320 150 240 60 200 120S100 70 74 140" stroke="#111"/><path d="M340 96C350 170 260 190 220 150S120 200 60 210" stroke="#7f1d1d"/>
<path d="M0 40C80 20 120 110 180 80S280 10 310 40" stroke="#1c1917"/><path d="M0 90C60 120 90 40 150 60S230 150 300 120 380 170 400 150" stroke="#a16207"/>
<path d="M20 200C60 150 140 190 170 150S210 60 260 90 360 200 400 190" stroke="#27272a"/><path d="M120 0C110 60 160 90 140 130S80 160 110 220" stroke="#450a0a"/></g>
<g stroke="#f59e0b" stroke-width="2" stroke-linecap="round"><path d="M74 140l-8 -6M74 140l-9 3M74 140l-4 8"/><path d="M110 220l-6 -7M110 220l4 -8"/><path d="M400 150l-8 -2M400 150l-6 6"/></g></svg>`;
// 🚀 핫건즈 · the spaceship (side view, flying right) · 👾 the little one-eyed green monster · 🌳 the strange alien tree · 🧪 the sample tube marked 'Steel'
const SHIP_SVG = `<svg viewBox="0 0 240 92" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hgHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6bec8"/><stop offset=".5" stop-color="#55606e"/><stop offset="1" stop-color="#1f2937"/></linearGradient><radialGradient id="hgJet"><stop offset="0" stop-color="#e0f2fe"/><stop offset=".45" stop-color="#38bdf8"/><stop offset="1" stop-color="#0ea5e900"/></radialGradient></defs>
<ellipse class="jet" cx="20" cy="47" rx="26" ry="15" fill="url(#hgJet)"/><path d="M60 27L104 8h34l-18 20Z" fill="#3b4452" stroke="#0f172a" stroke-width="2"/><path d="M60 67l44 19h32l-18-20Z" fill="#3b4452" stroke="#0f172a" stroke-width="2"/>
<path d="M28 34L170 25q46 4 66 22-20 18-66 22L28 61Z" fill="url(#hgHull)" stroke="#0f172a" stroke-width="2.4"/><path d="M168 31q36 4 54 15h-52Z" fill="#7dd3fc" stroke="#0c4a6e" stroke-width="2"/>
<path d="M40 54h126" stroke="#1f2937" stroke-width="1.6"/><g fill="#fde68a"><circle cx="78" cy="45" r="2.6"/><circle cx="94" cy="45" r="2.6"/><circle cx="110" cy="45" r="2.6"/><circle cx="126" cy="45" r="2.6"/><circle cx="142" cy="45" r="2.6"/></g><rect x="22" y="37" width="10" height="21" rx="3" fill="#0f172a"/></svg>`;
// 🦶 B-Movie Entertainment's yeti: a big white furry bigfoot, red eyes, fangs · both fists raised (they slam down: .arm)
const YETI_SVG = `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><g stroke="#64748b" stroke-width="3" stroke-linejoin="round">
<g class="arm l"><path d="M56 118L22 70 10 42l14-10 18 22 28 46Z" fill="#e2e8f0"/><circle cx="17" cy="35" r="16" fill="#cbd5e1"/></g>
<g class="arm r"><path d="M144 118l34-48 12-28-14-10-18 22-28 46Z" fill="#e2e8f0"/><circle cx="183" cy="35" r="16" fill="#cbd5e1"/></g>
<path d="M40 220c-6-70 10-116 30-132-4-28 10-54 30-56 20 2 34 28 30 56 20 16 36 62 30 132Z" fill="#f8fafc"/>
<path d="M58 132q12 10 0 24M142 132q-12 10 0 24M84 120q6 12 0 22M116 120q-6 12 0 22M70 180q8 8 0 18M130 180q-8 8 0 18" stroke="#cbd5e1" fill="none"/>
<path d="M76 68q24-22 48 0 3 30-24 36-27-6-24-36Z" fill="#94a3b8"/><path d="M80 66l15 7M120 66l-15 7" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round"/>
<circle cx="90" cy="79" r="4.2" fill="#dc2626" stroke="none"/><circle cx="110" cy="79" r="4.2" fill="#dc2626" stroke="none"/>
<path d="M86 90q14 14 28 0Z" fill="#450a0a"/><path d="M89 91l3 6 3-5M111 91l-3 6-3-5" fill="#fff" stroke="none"/></g></svg>`;
const CRITTER_SVG =`<svg viewBox="0 0 100 92" xmlns="http://www.w3.org/2000/svg"><g stroke-linecap="round"><path d="M20 66q-12 6-16 18M28 74q-6 6-6 14M72 74q6 6 6 14M80 66q12 6 16 18" stroke="#1c1917" stroke-width="4" fill="none"/>
<ellipse cx="50" cy="54" rx="34" ry="28" fill="#a3c418" stroke="#3f5208" stroke-width="3"/><path d="M24 44q4-10 12-14M76 44q-4-10-12-14" stroke="#65800f" stroke-width="3" fill="none"/>
<circle cx="50" cy="42" r="13" fill="#fef9c3" stroke="#3f5208" stroke-width="2.5"/><circle cx="50" cy="42" r="6.5" fill="#65a30d"/><circle cx="50" cy="42" r="3" fill="#111"/><path d="M34 31q16-9 32 0" stroke="#3f5208" stroke-width="4.5" fill="none"/>
<path d="M30 61q20 22 40 0Z" fill="#7f1d1d" stroke="#3f5208" stroke-width="2.5"/><path d="M32 62l4 7 4-6 4 8 4-8 4 8 4-8 4 7 4-6 3 4" fill="#fefce8" stroke="#a16207" stroke-width="1"/></g></svg>`;
const ALIEN_TREE_SVG = `<svg viewBox="0 0 160 260" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke-linecap="round"><path d="M72 260c2-60-12-90 2-130 8-26-8-46 6-70" stroke="#2e1065" stroke-width="22"/>
<path d="M76 120C50 100 30 104 14 80M78 90c26-14 42-10 68-36M80 62C70 36 84 20 96 8M74 150c26-10 48 0 66-18M70 190c-20-8-40 0-56-14" stroke="#4c1d95" stroke-width="9"/></g>
<g class="pods" fill="#a3e635"><circle cx="14" cy="80" r="7"/><circle cx="146" cy="54" r="7"/><circle cx="96" cy="8" r="6"/><circle cx="140" cy="132" r="6"/><circle cx="14" cy="176" r="6"/></g></svg>`;
const TUBE_SVG = `<svg viewBox="0 0 120 300" xmlns="http://www.w3.org/2000/svg"><rect x="33" y="8" width="54" height="26" rx="5" fill="#475569" stroke="#1e293b" stroke-width="3"/><path d="M40 34h40v214a20 20 0 0 1-40 0Z" fill="#e0f2fe40" stroke="#cbd5e1" stroke-width="3"/>
<path d="M42 120h36v128a18 18 0 0 1-36 0Z" fill="#7f1d1d"/><path d="M42 120q18 8 36 0" stroke="#b91c1c" stroke-width="3" fill="none"/><path d="M48 44v196" stroke="#ffffff70" stroke-width="4" stroke-linecap="round"/>
<g class="label"><rect x="30" y="150" width="60" height="42" rx="3" fill="#fefce8" stroke="#a8a29e" stroke-width="2" transform="rotate(-4 60 171)"/><text x="60" y="179" text-anchor="middle" transform="rotate(-4 60 171)" font-family="'Permanent Marker','Comic Sans MS',cursive" font-size="21" font-weight="700" fill="#111">Steel</text></g></svg>`;
// 💪 문차일드 5 · the arm close-up (fx "arm"): a forearm across the screen, the hand open at the right
//   .vp-hair — long dark fur along it (shows with "hairy") · .vp-nail — three nails grown into claws (show with "nails")
const ARM_SVG = (() => {
    const SK = "#fde3cf", LN = "#3b2a22";
    const hairs = Array.from({ length: 64 }, (_, i) => {
        const x = 40 + i * 7.6 + (i % 3) * 2, top = i % 2 === 0;
        const y = top ? 206 + (i % 5) * 4 : 262 - (i % 4) * 4, len = 16 + (i * 7) % 14, lean = 10 + (i % 4) * 3;
        return `<path class="vp-hair" style="--d:${(i % 9) * 0.07}s" d="M${x} ${y}q${lean / 2} ${top ? -len / 2 : len / 2} ${lean} ${top ? -len : len}"/>`;
    }).join("");
    const fingers = [[612, 186, -16], [640, 196, -6], [662, 214, 6], [672, 240, 18]];
    const nail = ([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><path class="vp-nail" d="M${x - 6} ${y - 34}Q${x} ${y - 70} ${x + 4} ${y - 78}Q${x + 6} ${y - 56} ${x + 7} ${y - 34}Z"/></g>`;
    return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
        `<path d="M-20 214Q300 196 560 208L600 200Q640 196 676 226Q700 252 688 276Q664 300 600 286L560 280Q300 290 -20 282Z" fill="${SK}" stroke="${LN}" stroke-width="5" stroke-linejoin="round"/>` +
        fingers.map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 9}" y="${y - 40}" width="18" height="48" rx="9" fill="${SK}" stroke="${LN}" stroke-width="4"/><path d="M${x - 6} ${y - 34}Q${x} ${y - 42} ${x + 6} ${y - 34}" fill="#fff6ee" stroke="${LN}" stroke-width="2"/></g>`).join("") +
        `<path d="M600 252Q632 300 600 320" fill="none" stroke="${LN}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M180 244Q300 238 420 246M260 260Q360 256 470 262" fill="none" stroke="#e8b89a" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
        `<g fill="none" stroke="#2b1a10" stroke-width="3" stroke-linecap="round">${hairs}</g>` +
        `<g fill="#f5f5f4" stroke="#1c0f06" stroke-width="2" stroke-linejoin="round">${[fingers[0], fingers[1], fingers[3]].map(nail).join("")}</g></svg>`;
})();
const NOTE = n => 220 * Math.pow(2, n / 12);
// 🥁 a short noise hit (snare / hi-hat) and a kick
let noiseBuf = null;
function drum(kind, at = 0) {
    if (Sound.muted) return;
    const a = actx(); if (!a) return;
    const t0 = a.currentTime + at;
    if (kind === "k") { // kick
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(40, t0 + 0.14);
        g.gain.setValueAtTime(0.12, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.18); return;
    }
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 0.3, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = kind === "h" ? "highpass" : "bandpass"; f.frequency.value = kind === "h" ? 7000 : 1800;
    const len = kind === "h" ? 0.04 : 0.12, vol = kind === "h" ? 0.03 : 0.06;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0); s.stop(t0 + len + 0.02);
}
// 🎼 background tunes — each mood has its own melody, bass line, tempo, sound and drums (one step = an 8th note)
//   mel: semitones from A3 (null = rest) · bass: one note per bar half · drums: a 8-step pattern (k kick · s snare · h hi-hat)
const _ = null;
const STYLES = {
    comic:   { ko: "🤡 우스꽝스러운", bpm: 168, wave: "square", mel: [12, _, 16, _, 19, 16, 12, _, 14, _, 17, 14, 11, _, 7, _], bass: [0, 7, 5, 7], drums: "k_s_k_s_" },
    market:  { ko: "🧦 신나는 장터", bpm: 150, wave: "square", mel: [19, 19, 16, 19, 21, _, 19, _, 16, 16, 14, 16, 12, _, _, _], bass: [0, 5, 7, 0], drums: "khshkhsh" },
    chase:   { ko: "🏃 추격전", bpm: 200, wave: "sawtooth", mel: [12, 13, 12, 13, 15, 13, 12, 10, 12, 13, 12, 13, 17, 15, 13, 12], bass: [0, 0, 1, 0], drums: "kskskkss", vol: 0.016 },
    lounge:  { ko: "🍸 라운지 재즈", bpm: 96, wave: "sine", mel: [16, _, 19, 23, _, 21, 19, _, 14, _, 17, 21, _, 19, 16, _], bass: [0, 5, 2, 7], drums: "h_hhh_hh", swing: true },
    mystery: { ko: "🔍 미스터리", bpm: 110, wave: "triangle", mel: [12, _, 15, _, 18, _, 17, _, 12, _, 15, _, 20, _, 19, _], bass: [0, 0, 3, 6], drums: "k___h___" },
    club:    { ko: "🍾 클럽", bpm: 124, wave: "sawtooth", mel: [_, 12, _, 12, _, 15, _, 12, _, 17, _, 15, _, 12, _, 10], bass: [0, 0, 3, 5], drums: "khskkhsh", vol: 0.014 },
    noir:    { ko: "🕶️ 갱스터 느와르", bpm: 80, wave: "triangle", mel: [7, _, _, 8, 7, _, 3, _, 5, _, _, 3, 2, _, _, _], bass: [0, 0, 8, 7], drums: "k_h_s_h_", low: true },
    happy:   { ko: "😊 밝은", bpm: 132, wave: "square", mel: [12, 16, 19, 16, 21, 19, 16, 12, 14, 17, 21, 17, 19, _, _, _], bass: [0, 5, 7, 5], drums: "k_s_k_s_" },
    victory: { ko: "🎉 승리의 팡파르", bpm: 140, wave: "square", mel: [12, 12, 12, 16, _, 12, 16, 19, _, _, 24, _, 19, _, 24, _], bass: [0, 0, 5, 7], drums: "kkshkksh" },
    road:    { ko: "🚕 드라이브", bpm: 120, wave: "triangle", mel: [16, 19, 21, 19, 16, 14, 12, _, 14, 16, 19, 16, 14, 12, 9, _], bass: [0, 9, 5, 7], drums: "k_hsk_hs" },
    campus:  { ko: "🏫 캠퍼스", bpm: 126, wave: "triangle", mel: [12, _, 14, 16, _, 19, _, 16, 17, _, 16, 14, _, 12, _, _], bass: [0, 5, 9, 7], drums: "k_h_s_h_" },
    lullaby: { ko: "💤 자장가", bpm: 70, wave: "sine", mel: [19, _, 16, _, 14, _, 16, _, 12, _, _, _, 14, _, 16, _], bass: [0, 5, 0, 7] },
    romance: { ko: "💗 로맨스", bpm: 76, wave: "sine", mel: [16, _, 19, _, 23, _, 21, 19, 18, _, 19, _, 16, _, _, _], bass: [0, 9, 5, 7], drums: "____s___" },
    sexy:    { ko: "💋 섹시 색소폰", bpm: 84, wave: "sawtooth", mel: [12, _, 15, 17, _, 15, 12, _, 10, _, 12, _, _, _, _, _], bass: [0, 0, 5, 3], drums: "k__hs__h", swing: true, vol: 0.013 },
    bubbly:  { ko: "🫧 보글보글", bpm: 112, wave: "sine", mel: [24, 28, 31, 28, 26, 29, 33, 29, 24, 28, 31, 36, _, 31, _, _], bass: [0, 5, 0, 7], drums: "h_h_h_hh" },
    bitchy:  { ko: "💅 새침한", bpm: 104, wave: "square", mel: [15, _, 14, 15, _, 12, _, _, 15, _, 17, 15, 14, _, _, _], bass: [0, 0, 3, 3], drums: "k_s__ks_" },
    march:   { ko: "📢 안내 방송", bpm: 116, wave: "square", mel: [12, _, 12, 12, 16, _, 19, _, 17, _, 16, _, 14, _, 12, _], bass: [0, 7, 0, 7], drums: "k_s_k_ss" },
    sneaky:  { ko: "🤫 살금살금", bpm: 100, wave: "triangle", mel: [0, _, 2, _, 3, _, 5, _, 6, _, 5, _, 3, _, _, _], bass: [0, _, 0, _], drums: "h___h___", low: true },
    action:  { ko: "💥 액션", bpm: 150, wave: "sawtooth", mel: [12, 12, 15, 12, 17, 12, 15, 12, 19, 17, 15, 17, 12, _, 10, _], bass: [0, 0, 3, 5], drums: "kskskkss", vol: 0.015 },
    horror:  { ko: "👻 공포", bpm: 60, wave: "sine", mel: [0, _, _, 1, _, _, 6, _, _, _, 7, _, 6, _, 1, _], bass: [0, 1, 0, 6], low: true },
    tense:   { ko: "🔪 긴장", bpm: 96, wave: "triangle", mel: [12, 13, 12, 13, 12, 13, 12, 13, 15, 16, 15, 16, 15, 16, 15, 16], bass: [0, 0, 1, 0], drums: "k___k_k_" },
    smooth:  { ko: "🎷 부드러운", bpm: 84, wave: "sine", mel: [16, _, 19, _, 23, _, 26, _, 23, _, 19, _, 21, _, _, _], bass: [0, 5, 7, 4], drums: "h_h_s_h_", swing: true },
    sad:     { ko: "😢 슬픈", bpm: 70, wave: "triangle", mel: [12, _, 15, _, 19, _, 17, 15, 14, _, 12, _, 10, _, _, _], bass: [0, 8, 3, 7] },
    space:   { ko: "🛸 우주", bpm: 100, wave: "sine", mel: [24, _, 31, _, 26, _, 33, _, 24, _, 29, _, 31, _, _, _], bass: [0, 7, 2, 9] },
    fantasy: { ko: "🧚 판타지", bpm: 110, wave: "triangle", mel: [12, 16, 18, 21, 23, 21, 18, 16, 14, 18, 21, 25, 23, _, _, _], bass: [0, 4, 9, 7] },
    // 앙클베리: the bouncy 'Hurry Kid Me' chorus tune
    hurrykid: { ko: "🎤 Hurry Kid Me 합창", bpm: 152, wave: "square", mel: [12, 12, 16, 19, 21, 19, 16, _, 17, 17, 21, 24, 23, 21, 19, _, 12, 16, 19, 24, 21, 19, 16, 14, 12, 14, 16, 12, 19, _, 24, _], bass: [0, 5, 7, 0, 5, 7, 0, 7], drums: "khshkhsh" },
    // 헛간: a slow, out-of-tune music box · a lone heartbeat
    musicbox: { ko: "🎠 오르골 (으스스)", bpm: 76, wave: "sine", mel: [24, _, 31, _, 30, _, 24, _, 27, _, 26, _, 23, _, _, _], bass: [0, _, 6, _], low: true },
    heartbeat: { ko: "💓 심장 소리", bpm: 70, wave: "sine", mel: [_, _, _, _, _, _, 1, _, _, _, _, _, _, _, 0, _], bass: [0, _, _, _], drums: "kk______", low: true },
    // 늑대인간의 밤: a cosy morning · a church organ · a funeral dirge · the full-moon dread
    morning: { ko: "🌅 화목한 아침", bpm: 118, wave: "triangle", mel: [12, 16, 19, 16, 17, 21, 19, _, 14, 17, 21, 17, 16, _, 12, _], bass: [0, 5, 7, 0], drums: "k_h_k_h_" },
    organ: { ko: "⛪ 성당 오르간", bpm: 64, wave: "sine", mel: [12, _, 15, _, 19, _, 17, _, 15, _, 14, _, 12, _, _, _], bass: [0, 5, 3, 7], low: true },
    funeral: { ko: "⚱️ 장송곡", bpm: 54, wave: "sine", mel: [7, _, 7, 7, 10, _, 8, 8, 7, _, 7, 6, 7, _, _, _], bass: [0, 0, 5, 7], drums: "k_______", low: true },
    fullmoon: { ko: "🌕 보름달의 공포", bpm: 84, wave: "triangle", mel: [12, _, 13, _, 12, _, 18, _, 17, _, 13, _, 12, _, 11, _], bass: [0, 1, 6, 1], drums: "k__kk___", low: true },
    // 저주받은고성: a slow, low castle organ in a minor key — the bells toll
    castle: { ko: "🏰 저주받은 고성", bpm: 58, wave: "sine", mel: [12, _, 15, _, 19, _, 18, _, 15, _, 14, _, 11, _, _, _, 12, _, 15, _, 20, _, 19, _, 15, _, 13, _, 12, _, _, _], bass: [0, 0, 8, 7, 0, 0, 5, 7], drums: "k_______", low: true },
    // 동정없는 세상: a calm city night that never feels safe — a slow minor arpeggio with a creeping half-step, a soft pulse (title) · the same tune settling into the major at the end
    nosympathy: { ko: "🌃 동정없는 도시 (잔잔한 스릴러)", bpm: 78, wave: "triangle", mel: [12, 15, 19, 15, 12, 15, 20, 15, 11, 14, 19, 14, 11, 14, 18, _, 12, 15, 19, 24, 22, 19, 20, _, 19, _, 17, 15, 14, _, _, _], bass: [0, 0, 8, 8, 7, 7, 6, 7], drums: "k___h_k_", low: true },
    // 뉴저지의 킬러: a driving car-chase riff (minor, fast, pounding drums) · a laid-back yacht tune (swinging, sunny)
    chase: { ko: "🚓 추격전", bpm: 152, wave: "square", mel: [12, _, 12, 15, _, 12, 17, _, 15, _, 12, _, 10, 11, 12, _, 12, _, 12, 15, _, 19, 18, _, 17, _, 15, _, 13, _, 12, _], bass: [0, 0, 3, 5, 0, 0, 8, 7], drums: "kshkkshs", vol: 0.02 },
    yacht: { ko: "🛥️ 여유로운 요트", bpm: 92, wave: "sine", mel: [16, _, 19, 21, _, 23, _, 21, 19, _, 16, _, 14, _, _, _, 16, _, 19, 21, _, 26, _, 23, 21, _, 19, _, 21, _, _, _], bass: [0, 9, 5, 7, 0, 9, 2, 7], drums: "h_h_s_h_", swing: true },
    // 문차일드 5: an ancient curse — a slow, low tolling line with a creeping half-step and a tritone, the deep bass dragging under it
    legend: { ko: "📜 고대의 저주 (문차일드 5)", bpm: 56, wave: "triangle", mel: [12, _, _, 13, 12, _, 6, _, 7, _, _, _, 8, 7, 6, _, 12, _, 15, _, 13, _, 12, _, 18, _, 17, _, 12, _, _, _], bass: [0, 0, 1, 1, 6, 6, 1, 0], drums: "k_______", low: true },
    nosympathyend: { ko: "🌅 동정없는 세상 (엔딩)", bpm: 70, wave: "sine", mel: [12, 15, 19, _, 17, 15, 14, _, 15, 19, 24, _, 22, _, 19, _, 20, _, 19, 17, 15, _, 14, _, 16, _, 19, _, 24, _, _, _], bass: [0, 8, 5, 7, 0, 8, 7, 0], drums: "h___h___" },
    // 🏠 행복한 가정: a slow lonely piano-like lullaby in a minor key (the title) · the same tune, warmer, for the reunion and the end
    hsh:     { ko: "🏠 행복한 가정", bpm: 62, wave: "triangle", mel: [12, _, 15, 17, 19, _, 17, 15, 14, _, _, 12, 10, _, 12, _, 15, _, 14, 12, 10, _, 8, _, 7, _, _, _, _, _, _, _], bass: [0, 8, 5, 7], vol: 0.8 },
    hshend:  { ko: "🏠 행복한 가정 (엔딩)", bpm: 64, wave: "sine", mel: [7, 12, 15, _, 14, 12, 10, _, 12, 15, 19, _, 17, _, 15, _, 14, _, 12, 10, 12, _, 15, _, 19, _, 17, 15, 12, _, _, _], bass: [0, 8, 3, 7, 5, 8, 7, 0], drums: "____h___" },
    // 🥣 앵 (The Begging): a lonely minor waltz (the title) · the street: sad, then warm when Jack comes · the library: soft and steady · the bookshop: bright · the end: bittersweet
    begtitle:  { ko: "🥣 앵 (타이틀)", bpm: 58, wave: "triangle", mel: [9, _, 12, 10, 9, _, 7, _, 5, _, _, 4, 5, _, _, _, 9, _, 12, 14, 12, _, 10, 9, 7, _, _, _, _, _, _, _], bass: [0, 5, 7, 0], vol: 0.8 },
    // 🎈 타드의대소동 (What's Up, Ted?): a bouncy circus-like title tune · 3am tiptoeing · the prank romp · Sandy's room · the wild party · the finale chaos
    tedtitle:  { ko: "🎈 타드의대소동 (타이틀)", bpm: 160, wave: "square", mel: [12, _, 16, 19, 24, _, 19, 16, 17, _, 21, 24, 26, _, 24, _, 12, _, 16, 19, 24, 26, 28, _, 26, 24, 21, 19, 24, _, _, _], bass: [0, 7, 5, 7, 0, 7, 2, 7], drums: "k_skk_s_" },
    tedtiptoe: { ko: "🤭 타드의대소동 (새벽 3시)", bpm: 96, wave: "triangle", mel: [12, _, 14, _, 15, _, 17, _, 19, _, _, 17, 15, _, _, _, 12, _, 15, _, 19, _, 22, _, 20, _, 19, _, 17, _, _, _], bass: [0, _, 5, _, 7, _, 0, _], drums: "h___h_h_", low: true },
    tedprank:  { ko: "🤪 타드의대소동 (장난)", bpm: 184, wave: "square", mel: [19, 17, 16, 14, 12, _, 24, _, 19, 17, 16, 14, 12, _, 7, _, 12, 14, 16, 17, 19, 21, 23, 24, _, 19, _, 24, _, 12, _, _], bass: [0, 5, 7, 0, 0, 5, 7, 7], drums: "kskskkss" },
    tedmirror: { ko: "🪞 타드의대소동 (거울 앞)", bpm: 108, wave: "sine", mel: [16, _, 19, 21, _, 19, 16, _, 14, _, 17, 19, _, 17, 14, _], bass: [0, 9, 5, 7], drums: "k_h_s_h_", swing: true },
    tedparty:  { ko: "🍾 타드의대소동 (광란의 파티)", bpm: 138, wave: "sawtooth", mel: [12, 12, 15, _, 17, _, 15, 12, 19, _, 17, 15, 12, _, 10, _, 12, 12, 15, _, 17, 19, 22, _, 24, _, 22, 19, 17, _, 15, _], bass: [0, 0, 3, 5, 0, 0, 8, 7], drums: "khskkhsh", vol: 0.014 },
    tedchaos:  { ko: "💥 타드의대소동 (대소동)", bpm: 200, wave: "square", mel: [12, 13, 12, 13, 24, _, 12, 13, 12, 13, 22, _, 19, 18, 17, 16, 12, 13, 12, 13, 24, _, 27, _, 26, 24, 22, 19, 12, _, _, _], bass: [0, 1, 0, 6, 0, 1, 5, 7], drums: "kskskkss", vol: 0.016 },
    begstreet: { ko: "🥣 앵 (길거리)", bpm: 66, wave: "sine", mel: [12, _, 10, 9, 7, _, 9, _, 5, _, 7, _, 9, _, _, _, 12, 14, 15, _, 14, 12, 10, _, 12, _, _, _, _, _, _, _], bass: [0, 8, 5, 7], drums: "h_______" },
    beglib:    { ko: "📚 앵 (도서관)", bpm: 84, wave: "triangle", mel: [12, 16, 19, 16, 17, _, 14, _, 12, 16, 19, 24, 23, _, 19, _, 17, 21, 24, 21, 19, _, 16, _, 14, 17, 16, 14, 12, _, _, _], bass: [0, 5, 7, 0, 9, 5, 7, 0], drums: "h___h___" },
    begstore:  { ko: "📕 앵 (서점)", bpm: 100, wave: "triangle", mel: [12, 16, 19, 24, _, 23, 21, 19, 17, _, 21, _, 19, _, _, _, 16, 19, 24, 28, _, 26, 24, 23, 24, _, _, _, 19, _, 24, _], bass: [0, 5, 7, 0], drums: "k_h_s_h_" },
    begend:    { ko: "🥣 앵 (엔딩)", bpm: 60, wave: "sine", mel: [12, _, 16, _, 19, _, 17, 16, 14, _, 12, _, 11, _, 12, _, _, _, _, _], bass: [0, 5, 7, 0], vol: 0.8 },
    // 핫건즈: a driving space-action riff (low, minor, a tritone stab, pounding drums) · a slinky, swinging sax jazz for the gym
    hotguns: { ko: "🔫 핫건즈 (우주 액션 호러)", bpm: 138, wave: "sawtooth", mel: [12, _, 12, 15, _, 12, 18, _, 17, _, 15, _, 12, _, 11, _, 12, _, 12, 15, _, 19, 18, _, 17, _, 15, 13, 12, _, _, _], bass: [0, 0, 6, 5, 0, 0, 1, 0], drums: "k_sk_ks_", vol: 0.016 },
    // 🧸 사라 (Sarah): an out-of-tune music box over a low electric hum, a tritone that never resolves (the title · the end)
    //   · the old house: a homely tune with one wrong, sour note · the shower: a creeping half-step ostinato, a heartbeat kick
    //   · the basement: slow, low, dragging · the spark: a frantic minor stab · the killings: a pounding electric chase
    sarah:       { ko: "🧸 사라 (오르골 + 전기 웅웅)", bpm: 62, wave: "sine", mel: [24, _, 30, _, 29, _, 24, _, 27, _, 25, _, 18, _, _, _, 24, _, 31, 30, _, 25, 24, _, 19, _, 18, _, 12, _, _, _], bass: [0, 6, 1, 6, 0, 6, 1, 0], drums: "k_______", low: true },
    sarahhome:   { ko: "🏡 사라 (낡은 시골집)", bpm: 92, wave: "triangle", mel: [12, _, 16, 19, _, 16, 18, _, 17, _, 14, _, 12, _, _, _, 12, _, 16, 19, _, 21, 20, _, 19, _, 15, _, 12, _, _, _], bass: [0, 5, 7, 6, 0, 5, 1, 0], drums: "h___h___" },
    sarahshower: { ko: "🚿 사라 (샤워실 서스펜스)", bpm: 92, wave: "triangle", mel: [12, 13, 12, 13, 12, 13, 12, 13, 12, 13, 12, 13, 18, _, 17, _, 12, 13, 12, 13, 12, 13, 12, 13, 19, 18, 17, 16, 15, 14, 13, _], bass: [0, 0, 1, 1], drums: "k___k___", low: true },
    sarahcellar: { ko: "🕯️ 사라 (지하실)", bpm: 54, wave: "triangle", mel: [0, _, _, 1, _, _, 0, _, 6, _, _, _, 5, _, 1, _, 0, _, 3, _, 1, _, 0, _, 7, _, 6, _, _, _, _, _], bass: [0, 1, 0, 6], drums: "k_______", low: true },
    sarahzap:    { ko: "⚡ 사라 (스파크)", bpm: 168, wave: "sawtooth", mel: [12, 24, 13, 25, 12, 24, 18, 30, 17, 29, 12, 24, 13, 25, 6, 18], bass: [0, 0, 1, 6], drums: "kskskkss", vol: 0.016 },
    // 💾 네크로 칩 (Necro Chip): a cool surf-guitar spy riff in a minor key (the title · the getaway) · a cold, ticking lab · the range: a march of shots
    //   · the office: a sly walking bass · the gunfights: a pounding chase · the resort: a slinky lounge · the end: the spy riff slowing to a stop
    necro:       { ko: "💾 네크로 칩 (스파이 액션)", bpm: 132, wave: "sawtooth", mel: [0, _, 3, _, 7, _, 10, 8, 7, _, 3, _, 5, 6, 7, _, 12, _, 10, _, 8, _, 7, _, 3, _, 5, _, 2, _, 0, _], bass: [0, 0, 5, 5, 8, 8, 7, 7], drums: "k_hsk_hs", vol: 0.015 },
    necrolab:    { ko: "🧪 네크로 칩 (극비 연구소)", bpm: 96, wave: "triangle", mel: [24, _, 27, _, 24, _, 30, _, 29, _, 24, _, 27, _, 26, _], bass: [0, _, 6, _], drums: "h_h_h_h_", low: true },
    necrorange:  { ko: "🎯 네크로 칩 (사격장)", bpm: 112, wave: "square", mel: [12, _, _, 12, 15, _, 12, _, 10, _, _, 10, 12, _, _, _], bass: [0, 0, 3, 5], drums: "k_s_kks_" },
    necrooffice: { ko: "🏛️ 네크로 칩 (정부청사의 음모)", bpm: 88, wave: "triangle", mel: [7, _, 8, _, 7, _, 3, _, 5, _, 7, _, 2, _, _, _, 7, _, 8, _, 10, _, 8, _, 7, _, 5, _, 3, _, _, _], bass: [0, 5, 3, 7], drums: "k_h_s_h_", swing: true },
    necrofight:  { ko: "🔫 네크로 칩 (총격전)", bpm: 168, wave: "sawtooth", mel: [12, 12, 15, 12, 18, 17, 15, 12, 12, 12, 15, 12, 19, 18, 17, 15], bass: [0, 0, 3, 6], drums: "kskskkss", vol: 0.016 },
    necroresort: { ko: "🍹 네크로 칩 (리조트 라운지)", bpm: 90, wave: "sine", mel: [16, _, 19, 21, _, 19, 23, _, 21, _, 19, _, 16, _, _, _, 14, _, 17, 19, _, 17, 21, _, 19, _, 17, _, 14, _, _, _], bass: [0, 9, 5, 7, 2, 9, 7, 0], drums: "k_hs_h_h", swing: true, vol: 0.013 },
    necroend:    { ko: "🌅 네크로 칩 (엔딩)", bpm: 100, wave: "sawtooth", mel: [0, _, 3, _, 7, _, 10, _, 12, _, _, _, 15, _, 12, _, 7, _, 10, _, 12, _, _, _, _, _, _, _, _, _, _, _], bass: [0, 5, 8, 0], drums: "k___s___", vol: 0.014 },
    // 💗 이쁜이 수술 (Vaginoplasty): a bouncy, honking comedy tune (the title) · a deflated, droopy bedroom waltz · the office: a plain, plodding tune
    //   · the therapist: a smooth, sultry groove · the argument: a bickering back-and-forth · the clinics: a sterile little ditty
    //   · the escape: a frantic comic gallop · the dominatrix: a slinky, heavy, swaggering strut
    vagtitle:    { ko: "💗 이쁜이 수술 (타이틀)", bpm: 150, wave: "square", mel: [12, _, 16, 12, 19, _, 16, _, 17, 16, 14, 12, 14, _, 7, _, 12, _, 16, 12, 19, _, 21, _, 19, 17, 16, 14, 12, _, _, _], bass: [0, 7, 5, 7, 0, 7, 5, 0], drums: "k_s_khs_" },
    vagflop:     { ko: "😮‍💨 이쁜이 수술 (시들한 밤)", bpm: 66, wave: "triangle", mel: [12, _, 11, _, 10, _, 9, _, 8, _, _, _, 7, _, _, _], bass: [0, 8, 5, 7], drums: "k_______" },
    vagoffice:   { ko: "💻 이쁜이 수술 (회사)", bpm: 110, wave: "triangle", mel: [12, _, 12, 14, 16, _, 14, _, 12, _, 9, _, 7, _, _, _], bass: [0, 5, 7, 0], drums: "k_h_k_h_" },
    vagtherapy:  { ko: "🛋️ 이쁜이 수술 (상담실)", bpm: 84, wave: "sine", mel: [15, _, 19, _, 22, 20, 19, _, 17, _, 15, _, 12, _, _, _], bass: [0, 5, 3, 7], drums: "k__hs__h", swing: true, vol: 0.013 },
    vagdebate:   { ko: "🗯️ 이쁜이 수술 (티격태격)", bpm: 140, wave: "square", mel: [12, 19, 12, 19, 13, 18, 13, 18, 12, 19, 14, 17, 12, _, 7, _], bass: [0, 1, 0, 6], drums: "kskssksk" },
    vagclinic:   { ko: "🩺 이쁜이 수술 (병원 상담실)", bpm: 104, wave: "sine", mel: [24, _, 28, _, 31, _, 28, _, 26, _, 29, _, 24, _, _, _], bass: [0, 5, 7, 0], drums: "h___h___" },
    vagpanic:    { ko: "🏃‍♀️ 이쁜이 수술 (도망쳐!!!)", bpm: 196, wave: "square", mel: [24, 23, 24, 23, 24, 19, 16, 12, 24, 23, 24, 23, 26, 24, 21, 19], bass: [0, 0, 7, 7], drums: "kskskkss", vol: 0.016 },
    vagdom:      { ko: "🖤 이쁜이 수술 (가죽 채찍)", bpm: 92, wave: "sawtooth", mel: [12, _, _, 15, _, 12, 17, _, 15, _, 12, _, 10, _, 12, _], bass: [0, 0, 3, 5], drums: "k_skk_s_", vol: 0.014 },
    sarahkill:   { ko: "🔌 사라 (전기 살인)", bpm: 150, wave: "sawtooth", mel: [12, _, 12, 13, _, 12, 18, _, 17, _, 13, _, 12, _, 11, _, 12, _, 12, 13, _, 19, 18, _, 17, _, 13, 12, 11, _, 6, _], bass: [0, 0, 6, 5, 0, 0, 1, 0], drums: "k_sk_ks_", vol: 0.016 },
    // 🔔 열정남녀 (Night Of The Bells): a slow, smoky minor swing (the title) · a tender love theme (the wedding bed) · a languid, steamy groove (the shower)
    //   · a pulsing club beat (The Secrets) · a low, sexy strut (the three of them · The End)
    bellstitle:  { ko: "🔔 열정남녀 (타이틀)", bpm: 76, wave: "triangle", mel: [9, _, 12, _, 16, 15, 12, _, 11, _, _, _, 9, _, _, _, 12, _, 16, _, 19, 17, 16, _, 14, _, 12, _, 11, _, _, _], bass: [0, 0, 5, 5, 3, 3, 7, 7], drums: "k___h_s_", swing: true, vol: 0.013 },
    bellslove:   { ko: "💞 열정남녀 (신혼방)", bpm: 72, wave: "sine", mel: [16, _, 19, _, 24, _, 23, 21, 19, _, 16, _, 17, _, _, _], bass: [0, 5, 7, 5], drums: "k_______", vol: 0.012 },
    bellsshower: { ko: "🚿 열정남녀 (샤워실)", bpm: 68, wave: "triangle", mel: [12, _, _, 15, _, 17, _, 15, 12, _, 10, _, 12, _, _, _], bass: [0, 0, 3, 5], drums: "k__h__h_", swing: true, vol: 0.012 },
    bellsclub:   { ko: "🪩 열정남녀 (The Secrets)", bpm: 124, wave: "sawtooth", mel: [12, 12, _, 15, _, 12, 17, _, 15, _, 12, _, 10, _, 12, _], bass: [0, 0, 3, 5], drums: "khshkhsh", vol: 0.013 },
    bellsnight:  { ko: "🔥 열정남녀 (그날 밤)", bpm: 88, wave: "sawtooth", mel: [12, _, 15, _, _, 17, 15, _, 12, _, _, 10, 12, _, _, _], bass: [0, 0, 3, 3, 5, 5, 3, 3], drums: "k__sk_s_", swing: true, vol: 0.013 },
    // 🥔 감자도둑과 찐빵도둑: a bouncy, honking slapstick tune (the title · The End)
    cbtitle:   { ko: "🥔 감자도둑과 찐빵도둑 (타이틀)", bpm: 158, wave: "square", mel: [12, _, 12, 16, 19, _, 16, _, 21, 19, 16, 12, 14, _, 7, _, 12, _, 12, 16, 19, _, 24, _, 23, 21, 19, 16, 12, _, _, _], bass: [0, 7, 5, 7, 0, 7, 5, 0], drums: "k_skk_s_" },
    // ✈️ 42항공모함특수단: a driving, heroic minor theme (the title) · the base on alert · the cockpit's pulse · the dogfight
    //   · a heavy, grieving war room · the last flight (soaring, bright) · the end march
    airtitle:  { ko: "✈️ 42항공모함특수단 (타이틀)", bpm: 128, wave: "sawtooth", mel: [12, _, 12, 19, _, 17, 15, _, 14, _, 15, _, 17, _, _, _, 12, _, 12, 19, _, 22, 20, _, 19, _, 17, 15, 14, _, 12, _], bass: [0, 0, 8, 7, 0, 0, 5, 7], drums: "k_sk_kks", vol: 0.015 },
    airbase:   { ko: "📡 42항공모함특수단 (사령탑 비상)", bpm: 112, wave: "square", mel: [12, _, 12, _, 15, _, 12, _, 17, _, 15, _, 14, _, _, _], bass: [0, 0, 3, 5], drums: "k_s_kks_", vol: 0.018 },
    airpit:    { ko: "🛫 42항공모함특수단 (조종실)", bpm: 136, wave: "triangle", mel: [12, 15, 19, 15, 12, 15, 19, 22, 20, _, 19, _, 15, _, _, _], bass: [0, 0, 8, 7], drums: "k_hsk_hs" },
    airfight:  { ko: "💥 42항공모함특수단 (공중전)", bpm: 170, wave: "sawtooth", mel: [12, 12, 15, 12, 18, 17, 15, 12, 19, 18, 17, 15, 12, _, 11, _], bass: [0, 0, 6, 5], drums: "kskskkss", vol: 0.016 },
    airgrim:   { ko: "🌫️ 42항공모함특수단 (침통한 작전실)", bpm: 64, wave: "triangle", mel: [12, _, _, 11, 12, _, 8, _, 7, _, _, _, 5, _, 7, _], bass: [0, 8, 5, 7], drums: "k_______", low: true },
    airsoar:   { ko: "☁️ 42항공모함특수단 (마지막 비행)", bpm: 104, wave: "sine", mel: [12, 16, 19, _, 24, _, 23, 21, 19, _, 16, _, 17, _, 19, _, 21, _, 24, _, 26, _, 24, _, 23, _, 19, _, 24, _, _, _], bass: [0, 5, 9, 7, 5, 0, 7, 0], drums: "k_h_s_h_" },
    airend:    { ko: "🎖️ 42항공모함특수단 (엔딩)", bpm: 96, wave: "square", mel: [12, _, 16, _, 19, _, 24, _, 23, _, 19, _, 21, _, _, _, 19, _, 17, _, 16, _, 14, _, 12, _, _, _, _, _, _, _], bass: [0, 9, 5, 7, 0, 5, 7, 0], drums: "k___s___", vol: 0.018 },
    // ☢️ 아포칼립스 2001: the ruined city (a slow, low, dragging minor line, a heartbeat kick) · the title (a heavy, driving action-horror riff)
    //   · the romance in the ruins (a slow, warm, swaying tune) · the dread after the scream on the radio (a creeping half-step ostinato)
    apocruins: { ko: "☢️ 아포칼립스 2001 (폐허된 도시)", bpm: 62, wave: "triangle", mel: [12, _, _, 11, 12, _, 6, _, 7, _, _, 8, 7, _, 3, _, 12, _, 15, _, 13, _, 12, _, 18, _, 17, _, 11, _, _, _], bass: [0, 0, 1, 1, 6, 6, 1, 0], drums: "k___k___", low: true },
    apoctitle: { ko: "💥 아포칼립스 2001 (타이틀)", bpm: 144, wave: "sawtooth", mel: [12, _, 12, 15, _, 12, 18, _, 17, _, 15, _, 13, _, 12, _, 12, _, 12, 15, _, 19, 18, _, 17, _, 15, 13, 11, _, 12, _], bass: [0, 0, 6, 5, 0, 0, 1, 0], drums: "kskskkss", vol: 0.017 },
    apocromance: { ko: "💞 아포칼립스 2001 (폐허 속 로맨스)", bpm: 72, wave: "sine", mel: [16, _, 19, _, 23, _, 21, 19, 18, _, 16, _, 14, _, _, _, 16, _, 19, 21, 23, _, 26, _, 24, _, 23, 21, 19, _, _, _], bass: [0, 9, 5, 7, 0, 9, 2, 7], drums: "____s___", swing: true },
    apocdread: { ko: "🩸 아포칼립스 2001 (불길한 예감)", bpm: 104, wave: "triangle", mel: [12, 13, 12, 13, 12, 13, 12, 13, 18, _, 17, _, 13, _, 12, _], bass: [0, 0, 1, 1], drums: "k___k_k_", low: true },
    // 😈 악마의 요정 롤프: the title (a slow, creaking music-box waltz in minor) · the empty lot (an impish little skipping tune)
    //   · the Porsche by the water (a low, sleazy, creeping line) · the party (a loud garage-rock riff) · the bedroom (a soft, swaying love tune)
    //   · Zuki's wish (a twinkling, wicked magic tune) · Zuki swelling up (a frantic rising chromatic run) · the basement (a crooked carnival tune)
    //   · the quiet house after the party (a hollow, uneasy hum) · dawn — Rolf strolls away (the music-box tune, slower and falling)
    rolftitle: { ko: "😈 악마의 요정 롤프 (타이틀)", bpm: 70, wave: "triangle", mel: [24, _, 23, _, 24, _, 20, _, 21, _, _, _, 17, _, 16, _, 24, _, 23, _, 24, _, 27, _, 26, _, _, _, 20, _, _, _], bass: [0, 0, 8, 7, 0, 0, 5, 7], drums: "k_______", low: true },
    rolfwake: { ko: "🕳️ 악마의 요정 롤프 (공터)", bpm: 112, wave: "square", mel: [12, _, 15, _, 14, 12, _, 11, 12, _, _, 18, 17, _, 15, _], bass: [0, 1, 0, 6], drums: "k__hk_h_", vol: 0.013 },
    rolfcar: { ko: "🏎️ 악마의 요정 롤프 (수변길의 포르셰)", bpm: 84, wave: "sawtooth", mel: [12, _, _, 13, 12, _, _, _, 15, _, 13, _, 12, _, _, _], bass: [0, 0, 1, 0], drums: "k___s___", low: true, vol: 0.012 },
    rolfrock: { ko: "🎸 악마의 요정 롤프 (파티 락)", bpm: 138, wave: "sawtooth", mel: [12, 12, 15, 12, 17, _, 15, 12, 10, 10, 12, _, 15, _, 12, _], bass: [0, 0, 3, 5], drums: "kshskshs", vol: 0.016 },
    rolflove: { ko: "💞 악마의 요정 롤프 (침실)", bpm: 76, wave: "sine", mel: [16, _, 19, _, 21, _, 19, 16, 14, _, 16, _, 12, _, _, _], bass: [0, 5, 3, 7], drums: "____s___", swing: true },
    rolfwish: { ko: "🔮 악마의 요정 롤프 (요녀의 소원)", bpm: 96, wave: "triangle", mel: [24, _, 22, _, 19, _, 22, 24, 27, _, 24, _, 22, _, _, _], bass: [0, 3, 5, 6], drums: "h_h_h_hh" },
    rolfswell: { ko: "🎈 악마의 요정 롤프 (부풀어 오르는 Zuki)", bpm: 168, wave: "sawtooth", mel: [12, 13, 14, 15, 16, 17, 18, 19, 20, 19, 18, 17, 16, 15, 14, 13], bass: [0, 1, 2, 3], drums: "kskskkss", vol: 0.015 },
    rolfcards: { ko: "🃏 악마의 요정 롤프 (지하실 카드)", bpm: 120, wave: "square", mel: [19, _, 18, 19, _, 24, _, 23, 22, _, 21, 22, _, 15, _, _], bass: [0, 7, 0, 7], drums: "k_h_k_h_", vol: 0.013 },
    rolfquiet: { ko: "🕯️ 악마의 요정 롤프 (조용해진 집)", bpm: 58, wave: "sine", mel: [12, _, _, _, 11, _, _, _, 12, _, _, _, 6, _, _, _], bass: [0, 0, 1, 1], drums: "________", low: true },
    rolfdawn: { ko: "🌄 악마의 요정 롤프 (동 트기 직전)", bpm: 62, wave: "triangle", mel: [24, _, 20, _, 23, _, 19, _, 22, _, 18, _, 21, _, _, _, 20, _, 17, _, 19, _, 15, _, 12, _, _, _, _, _, _, _], bass: [0, 8, 7, 6, 5, 1, 0, 0], drums: "k_______", low: true },
    // 🦋 정원: the title — a warm, gentle garden tune (butterflies)
    gardentitle: { ko: "🦋 정원 (타이틀)", bpm: 92, wave: "sine", mel: [16, _, 19, _, 23, _, 21, 19, 16, _, 14, _, 12, _, _, _, 14, _, 16, _, 19, _, 21, _, 19, _, _, _, _, _, _, _], bass: [0, 5, 7, 0, 0, 5, 2, 7], drums: "h___h___", swing: true },
    // 💞 사랑의 공식: the title (a twinkling, mysterious digital arpeggio — the math matrix) · the street (a light, bouncy, heart-skipping tune)
    //   · the math space and the smile (a slow, dreamy, romantic line)
    geotitle: { ko: "💞 사랑의 공식 (타이틀)", bpm: 100, wave: "triangle", mel: [12, _, 19, _, 24, _, 19, _, 15, _, 19, _, 22, _, 19, _, 12, _, 19, _, 24, _, 27, _, 26, _, 24, _, 19, _, _, _], bass: [0, 0, 8, 8, 3, 3, 10, 7], drums: "k__hk_h_", vol: 0.013 },
    geostreet: { ko: "🚶 사랑의 공식 (길거리의 첫 만남)", bpm: 116, wave: "triangle", mel: [12, _, 16, 19, _, 16, 21, _, 19, _, 16, _, 14, _, _, _, 12, _, 16, 19, _, 21, 24, _, 23, _, 21, 19, 16, _, _, _], bass: [0, 5, 7, 0, 0, 5, 7, 7], drums: "k_h_s_h_" },
    geolove: { ko: "💗 사랑의 공식 (이끌림)", bpm: 66, wave: "sine", mel: [16, _, _, 19, _, 23, _, 21, 19, _, _, _, 16, _, _, _, 14, _, _, 17, _, 21, _, 19, 16, _, _, _, 12, _, _, _], bass: [0, 9, 5, 7, 0, 9, 2, 7], drums: "____s___", swing: true, vol: 0.012 },
    // ---- 유령들의사랑: the loud club before Hotz comes on (Scene 2 · Scene 8 before the stage lights up)
    ghostclub: { ko: "🪩 유령들의사랑 (시끄러운 클럽)", bpm: 128, wave: "sawtooth", mel: [12, 12, _, 24, _, 12, 22, _, 12, 12, _, 19, _, 17, 15, _, 12, 12, _, 24, _, 12, 27, _, 26, _, 24, 22, 19, _, 17, _], bass: [0, 0, 0, 0, 5, 5, 3, 7], drums: "khshkhsh", vol: 0.03 },
    spacejazz: { ko: "🎷 섹시 스페이스 재즈", bpm: 86, wave: "sawtooth", mel: [16, _, 19, _, 22, 21, 19, _, 17, _, 15, _, 12, _, _, _, 16, _, 19, 22, _, 24, 22, _, 21, _, 19, 17, 16, _, _, _], bass: [0, 5, 10, 3, 0, 5, 7, 7], drums: "k_hs_h_h", swing: true, vol: 0.012 },
};
// 🔊 one-shot sound effects a line can ask for (meta.sfx)
function sfx(kind) {
    if (Sound.muted) return;
    if (kind === "scream") { for (let i = 0; i < 3; i++) tone(1300 - i * 60, 0.9, { type: "sawtooth", vol: 0.035, at: i * 0.04, glide: -700 }); drum("s"); }
    else if (kind === "sting") { [0, 1, 6, 11].forEach(n => tone(NOTE(n - 12), 1.1, { type: "sawtooth", vol: 0.022 })); drum("k"); drum("s", 0.02); }
    else if (kind === "ring") { for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) tone(i % 2 ? 1180 : 1420, 0.05, { type: "square", vol: 0.025, at: r * 0.9 + i * 0.05 }); }
    else if (kind === "clap") { for (let i = 0; i < 26; i++) drum(i % 3 ? "s" : "h", i * 0.07 + Math.random() * 0.04); }
    else if (kind === "cough") { [0, 0.28, 0.5].forEach(t => { drum("s", t); tone(180, 0.12, { type: "sawtooth", vol: 0.03, at: t, glide: -60 }); }); }
    else if (kind === "sob") { for (let i = 0; i < 4; i++) tone(520 - i * 20, 0.28, { type: "triangle", vol: 0.04, at: i * 0.42, glide: -140 }); }
    else if (kind === "laugh") { for (let i = 0; i < 9; i++) tone(880 + (i % 2) * 120, 0.12, { type: "triangle", vol: 0.05, at: i * 0.16, glide: -90 }); tone(NOTE(-11), 1.8, { type: "sine", vol: 0.05 }); }
    // 🐺 a wolf's howl: rises, holds, falls away (two voices, a little apart)
    else if (kind === "howl") { tone(330, 0.9, { type: "sine", vol: 0.07, glide: 260 }); tone(590, 1.8, { type: "sine", vol: 0.07, at: 0.85, glide: -40 }); tone(550, 1.2, { type: "sine", vol: 0.06, at: 2.6, glide: -300 }); tone(220, 2.6, { type: "triangle", vol: 0.025, at: 0.3, glide: 160 }); }
    else if (kind === "growl") { for (let i = 0; i < 10; i++) tone(70 + Math.random() * 30, 0.14, { type: "sawtooth", vol: 0.04, at: i * 0.1 }); }
    else if (kind === "slash") { [0, 0.12, 0.24].forEach(t => { tone(2400, 0.12, { type: "sawtooth", vol: 0.03, at: t, glide: -1800 }); drum("h", t); }); }
    else if (kind === "shot") { drum("k"); drum("s"); drum("s", 0.01); tone(90, 0.4, { type: "sawtooth", vol: 0.06, glide: -50 }); }
    // 🌊 something dragged under the water: a deep gulp + a spray of noise
    else if (kind === "splash") { tone(160, 0.5, { type: "sine", vol: 0.08, glide: -110 }); for (let i = 0; i < 8; i++) drum(i % 2 ? "h" : "s", i * 0.05 + Math.random() * 0.03); }
    else if (kind === "drum") { [0, 0.28, 0.56, 0.7, 0.98, 1.26, 1.4].forEach((t, i) => drum(i % 3 === 2 ? "s" : "k", t)); } // 🥁 tribal drums
    // ⛈️ thunder: a crack, then a long low rumble · 🎶 a music box · 🏎️ an engine roar · 📺 a TV switching off · 📯 a bus horn
    else if (kind === "thunder") { drum("s"); drum("k"); for (let i = 0; i < 14; i++) tone(48 + Math.random() * 30, 0.4, { type: "sawtooth", vol: 0.045 * (1 - i / 16), at: 0.05 + i * 0.12 }); }
    else if (kind === "musicbox") { [24, 31, 30, 24, 27, 26, 23].forEach((n, i) => tone(NOTE(n), 0.7, { type: "sine", vol: 0.05, at: i * 0.32 })); }
    else if (kind === "engine") { tone(60, 1.6, { type: "sawtooth", vol: 0.05, glide: 140 }); tone(90, 1.6, { type: "square", vol: 0.02, glide: 200 }); }
    else if (kind === "tvoff") { tone(2400, 0.25, { type: "sine", vol: 0.04, glide: -2200 }); drum("h"); }
    else if (kind === "horn") { tone(NOTE(-5), 0.5, { type: "square", vol: 0.04 }); tone(NOTE(-1), 0.5, { type: "square", vol: 0.03 }); }
    else if (kind === "bell") { [0, 1.4].forEach(t => { tone(NOTE(-5), 2.2, { type: "sine", vol: 0.06, at: t }); tone(NOTE(7), 1.6, { type: "sine", vol: 0.025, at: t }); }); }
    // 👊 a punch (a dull thud) · 📱 a phone flung away (a whoosh, then a crack)
    else if (kind === "punch") { drum("k"); tone(110, 0.18, { type: "sine", vol: 0.08, glide: -60 }); }
    else if (kind === "throw") { tone(900, 0.3, { type: "sine", vol: 0.03, glide: -700 }); drum("s", 0.32); drum("h", 0.34); }
    // 💋 '쪽!' a kiss (a quick wet pop) · 🚪 heavy doors swinging · 💡 a light switch
    else if (kind === "kiss") { tone(1700, 0.06, { type: "sine", vol: 0.09, glide: 900 }); tone(600, 0.09, { type: "sine", vol: 0.06, at: 0.05, glide: -300 }); drum("h", 0.04); }
    else if (kind === "door") { for (let i = 0; i < 6; i++) tone(140 + i * 18, 0.22, { type: "sawtooth", vol: 0.02, at: i * 0.2, glide: 40 }); drum("k", 1.3); }
    else if (kind === "switch") { drum("h"); tone(2600, 0.03, { type: "square", vol: 0.03 }); }
    // 💨 something sliding in fast · 🔫 a burst of gunfire (a machine-gun spray)
    else if (kind === "whoosh") { tone(300, 0.45, { type: "sawtooth", vol: 0.02, glide: 900 }); drum("h", 0.05); drum("h", 0.2); }
    // 📜 a page of an old book turned over (a dry rustle)
    else if (kind === "page") { for (let i = 0; i < 5; i++) drum("h", i * 0.035); tone(1600, 0.22, { type: "triangle", vol: 0.012, glide: -900 }); }
    else if (kind === "pop") { drum("s"); drum("h", 0.01); tone(1500, 0.07, { type: "square", vol: 0.035, glide: -1100 }); }   // 🎈 a balloon popping
    else if (kind === "burst") { for (let i = 0; i < 7; i++) { drum("k", i * 0.09); drum("s", i * 0.09); tone(110, 0.08, { type: "sawtooth", vol: 0.04, at: i * 0.09, glide: -60 }); } }
    // 🚨 the ship's SOS alarm (two-tone beeps) · 💥 an explosion (a deep boom, a rumble falling away) · ☣️ gas hissing out · ✨ a light beam from the ship
    else if (kind === "alarm") { for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 880, 0.22, { type: "square", vol: 0.03, at: i * 0.26 }); }
    else if (kind === "boom") { drum("k"); drum("s"); drum("k", 0.05); tone(70, 1.6, { type: "sawtooth", vol: 0.08, glide: -45 }); for (let i = 0; i < 12; i++) tone(40 + Math.random() * 40, 0.3, { type: "sawtooth", vol: 0.05 * (1 - i / 13), at: 0.1 + i * 0.11 }); }
    else if (kind === "hiss") { for (let i = 0; i < 16; i++) drum("h", i * 0.09); tone(5200, 1.4, { type: "sawtooth", vol: 0.006, glide: -800 }); }
    // ⚡ an electric spark: a crackle of noise, a high buzz falling away, a low mains hum · 🚨 police sirens (two wailing up and down, a little apart)
    // 🐝 a swarm of bees (a buzzing cloud) · 🔮 a spell (a rising sparkle) · 💨 a poof of smoke · 😈 Rolf's high little giggle · 🕳️ digging up out of the earth · 💥 a body hitting the ground
    else if (kind === "buzz") { for (let i = 0; i < 6; i++) tone(180 + i * 23, 1.6, { type: "sawtooth", vol: 0.012, at: i * 0.05, glide: (i % 2 ? 30 : -30) }); }
    else if (kind === "spell") { for (let i = 0; i < 10; i++) tone(NOTE(12 + [0, 3, 7, 10, 12, 15, 19, 22, 24, 27][i]), 0.25, { type: "triangle", vol: 0.035, at: i * 0.07 }); tone(NOTE(-12), 1.4, { type: "sine", vol: 0.05 }); }
    else if (kind === "poof") { for (let i = 0; i < 14; i++) drum(i % 2 ? "h" : "s", i * 0.02); tone(400, 0.5, { type: "sine", vol: 0.05, glide: -350 }); }
    else if (kind === "giggle") { for (let i = 0; i < 7; i++) tone(1250 + (i % 2) * 160, 0.09, { type: "square", vol: 0.02, at: i * 0.12, glide: 120 }); }
    else if (kind === "dig") { for (let i = 0; i < 8; i++) { drum("s", i * 0.09); tone(90 + Math.random() * 40, 0.1, { type: "square", vol: 0.03, at: i * 0.09 }); } drum("k", 0.75); }
    else if (kind === "thud") { drum("k"); tone(70, 0.4, { type: "sine", vol: 0.09, glide: -40 }); drum("s", 0.04); }
    else if (kind === "zap") { for (let i = 0; i < 12; i++) drum(i % 3 ? "h" : "s", i * 0.03 + Math.random() * 0.02); tone(3200, 0.4, { type: "sawtooth", vol: 0.03, glide: -2600 }); tone(60, 0.9, { type: "square", vol: 0.04 }); tone(120, 0.9, { type: "sawtooth", vol: 0.02, at: 0.05 }); }
    else if (kind === "siren") { for (let r = 0; r < 3; r++) { tone(620, 0.7, { type: "sine", vol: 0.04, at: r * 1.4, glide: 380 }); tone(1000, 0.7, { type: "sine", vol: 0.04, at: r * 1.4 + 0.7, glide: -380 }); tone(700, 0.55, { type: "triangle", vol: 0.02, at: r * 1.4 + 0.35, glide: 300 }); } }
    // ➰ a whip crack (a fast whoosh, then a sharp snap) · 🎺 a sad "wah wah wah wahhh" (falling, droopy notes)
    else if (kind === "whip") { tone(500, 0.18, { type: "sawtooth", vol: 0.02, glide: 1600 }); drum("s", 0.18); drum("h", 0.18); tone(3000, 0.05, { type: "square", vol: 0.04, at: 0.18 }); }
    else if (kind === "wahwah") { [[-2, 0], [-3, 0.45], [-4, 0.9]].forEach(([n, t]) => tone(NOTE(n), 0.42, { type: "sawtooth", vol: 0.03, at: t })); tone(NOTE(-5), 1.4, { type: "sawtooth", vol: 0.03, at: 1.35, glide: -14 }); }
    else if (kind === "beam") { tone(NOTE(24), 1.2, { type: "sine", vol: 0.04, glide: 400 }); tone(NOTE(31), 1.2, { type: "sine", vol: 0.03, at: 0.1, glide: 300 }); }
}
export const MUSIC_STYLES = Object.entries(STYLES).map(([k, s]) => [k, s.ko]);
// ⏸ the film is paused: the synth tunes stop stepping and the music files pause until it plays again
let filmPaused = false;
const filmAudios = new Set();
function setFilmPaused(on) {
    filmPaused = on;
    for (const a of filmAudios) { if (on) a.pause(); else a.play().catch(() => { }); }
    // the film's own synth sounds + ambience stand still
    try { if (ac) on ? ac.suspend() : ac.resume(); } catch { }
}
function music(style) {
    const S = STYLES[style] || STYLES.comic;
    const step8 = 60 / S.bpm / 2;
    let i = 0, alive = true;
    const step = () => {
        if (!alive || filmPaused) return;
        const at = S.swing && i % 2 ? step8 * 0.33 : 0;
        // bass: a long note at the start of each bar half (4 steps)
        if (i % 4 === 0) { const b = S.bass[Math.floor(i / 4) % S.bass.length]; if (b != null) tone(NOTE(b - (S.low ? 24 : 12)), step8 * 3.6, { type: S.low ? "sine" : "triangle", vol: 0.05 }); }
        const n = S.mel[i % S.mel.length];
        if (n != null) tone(NOTE(n), step8 * (S.wave === "sine" ? 1.8 : 0.9), { type: S.wave, vol: S.vol || (S.wave === "sine" ? 0.04 : 0.022), at });
        const d = S.drums?.[i % 8];
        if (d && d !== "_") drum(d, at);
        i++;
    };
    step();
    const id = setInterval(step, step8 * 1000);
    return () => { alive = false; clearInterval(id); };
}
// a movie's own music file (audio/movies/…) — loops until the next music starts · "…mp3#x2": plays that many times, then silence · a synth tune if it can't play
function musicFile(url, fallback) {
    if (Sound.muted) return () => { };
    const [, src, times] = url.match(/^(.*?)(?:#x(\d+))?$/), a = new Audio(src);
    let left = +times || 0, stopSynth = null, alive = true; // left 0 = loop forever
    a.loop = !left; a.volume = MUSIC_VOL;
    if (left) a.addEventListener("ended", () => { if (--left > 0 && alive) { a.currentTime = 0; a.play().catch(() => { }); } else filmAudios.delete(a); });
    filmAudios.add(a);
    if (!filmPaused) a.play().catch(() => { if (alive) { filmAudios.delete(a); stopSynth = music(fallback); } });
    return () => { alive = false; filmAudios.delete(a); a.pause(); a.src = ""; stopSynth?.(); };
}
// what a part asks for: a file ("audio/…"), a synth style, "stop", or nothing (keep what's playing)
const startMusic = (want, m) => /\.(mp3|ogg|m4a|wav)(#x\d+)?$/i.test(want) ? musicFile(want, m.music) : want === "stop" ? () => { } : music(want || m.music);

// ✈️ an element holding one of the film's pictures (ui/filmArt.js)
const svgEl = (tag, svg) => { const e = h(tag); e.innerHTML = svg; return e; };
// ✈️ a dogfight in the sky: our jet (left) · the Polynesian shape carrier (right) · missiles · explosions — the lines add the moves as classes
//   "shoot-a" our missile (it misses) · "shoot-b" theirs · "hit-a" ours is hit, falls · "dodge-a" a steep climb · "behind" we get on their tail
//   · "shoot-a2" two missiles into their back · "hit-b" they blow up and fall
const airFight = (ally, kind) => h("div.vp-fx.airfx." + kind,
    h("i.af-cloud.a"), h("i.af-cloud.b"), h("i.af-cloud.c"),
    h("i.af-ally", svgEl("i.af-bob", ally), h("i.af-smoke")), h("i.af-foe", svgEl("i.af-bob", SHAPE_SVG), h("i.af-smoke")),
    h("i.af-mis.a"), h("i.af-mis.b"), h("i.af-mis.a2"), h("i.af-mis.a3"), h("i.af-boom.a"), h("i.af-boom.b"));
// ---------------------------------------------------------------- 🎞️ the film
// opts: { title: the theater's heading, noBodyCount: true (🎞️ 명작 예고편 — a trailer is no film) }
export function playMovie(m, opts = {}) {
    m = D.paceScript(m); // 📖 every subtitle stays up long enough to read (also films played from outside the catalog — previews · trailers)
    return new Promise(resolve => {
        const screen = h("div.vhs-screen" + (m.bw ? ".bw" : ""));
        const bar = h("div.vhs-progress", h("i"));
        let skip = false, paused = false, stopMusic = () => { };
        // 🎬 the film has the room: every game sound (BGM · weather · map loops · music corner) pauses until it ends
        Sound.hold(true);
        // 🌧️ scene ambience
        const amb = ambience(actx);
        const setAmb = kinds => amb.set(Sound.muted ? [] : kinds);
        // ⏸ Pause: the film (scenes · lines · music · animations) stops where it is — the play time was already stopped for the film
        const pauseBtn = h("button.btn.ghost.small.vp-pause-btn", { onclick: () => setPause(!paused) }, "⏸ 일시정지");
        function setPause(on) {
            paused = on;
            setFilmPaused(on);
            screen.classList.toggle("paused", on);
            pauseBtn.textContent = on ? "▶ 재생" : "⏸ 일시정지";
            // (no PAUSE sign over the picture — the ▶ 재생 button brings it back)
        }
        const pm = modal(h("div.vhs-theater", screen, bar, h("div.row.center", pauseBtn, h("button.btn.ghost.small", { onclick: () => { const bi = parts.length - 1; if (deaths.length && curPi < bi) jump = starts[bi]; else skip = true; setPause(false); } }, "⏭ 끝까지 건너뛰기"))), { title: opts.title || `🎬 ${D.titleText(m)}`, closable: false, wide: true, cls: "vhs-modal.theater" });
        // 💀 Body Count roll after The End (a few seconds more)
        const deaths = opts.noBodyCount ? [] : D.bodyCountInfo(m);
        const bcSec = opts.noBodyCount ? 0 : D.bodyCountSeconds(m);
        const total = D.scriptSeconds(m) + bcSec;
        let elapsed = 0;
        // ⏩ the play bar can be clicked / dragged: jump = the second to go to (the running part stops, the film goes on from there)
        let jump = null, curPi = 0;
        const parts = [...(m.script || []).map(p => p.k === "brand" ? { ...p, sec: D.partSec(m, p) } : p), ...(deaths.length ? [{ k: "bodycount", sec: bcSec }] : [])];
        const starts = parts.reduce((a, p, i) => (a.push(i ? a[i - 1] + (parts[i - 1].sec || 0) : 0), a), []);
        const clock = h("small.vp-clock");
        pauseBtn.parentNode.prepend(clock);
        const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
        const showBar = () => { bar.firstChild.style.width = Math.min(100, elapsed / total * 100) + "%"; clock.textContent = `${fmtT(elapsed)} / ${fmtT(total)}`; };
        const seekAt = e => { const r = bar.getBoundingClientRect(); const t = Math.max(0, Math.min(total - 0.1, (e.clientX - r.left) / r.width * total)); elapsed = t; showBar(); return t; };
        bar.classList.add("seek");
        bar.title = "눌러서 / 끌어서 원하는 곳으로 이동";
        bar.addEventListener("pointerdown", e => {
            bar.setPointerCapture(e.pointerId); seekAt(e); bar.classList.add("drag");
            const mv = ev => seekAt(ev);
            const up = ev => { bar.removeEventListener("pointermove", mv); bar.removeEventListener("pointerup", up); bar.classList.remove("drag"); jump = seekAt(ev); };
            bar.addEventListener("pointermove", mv); bar.addEventListener("pointerup", up);
        });
        const wait = async sec => { for (let t = 0; t < sec * 10 && !skip && jump === null; t++) { await sleep(100); while (paused && !skip && jump === null) await sleep(100); if (jump !== null || bar.classList.contains("drag")) continue; elapsed += 0.1; showBar(); } };
        // 🎵 what's playing — after a jump, the music the film would have at that point is put back on
        let curMusic;
        const playM = want => { curMusic = want; stopMusic(); stopMusic = startMusic(want, m); };
        const partMusic = p => p.k === "title" ? (p.music || m.music) : p.music;
        const musicUpTo = pi => { let w; for (let i = 0; i < pi; i++) { const p = parts[i]; if (partMusic(p)) w = partMusic(p); for (const l of p.lines || []) if (l[2]?.music) w = l[2].music; } return w; };
        const b = brandOf(m);
        // 🎬 the studio opening is laid out on a fixed 860×484 stage, scaled down (or up) to the screen — nothing in it (logo · name · "presents") is ever cut off
        const fitBrand = el => { const box = h("div.vp-brand-fit", el); box.style.setProperty("--vik", Math.min((screen.clientWidth || 860) / 860, (screen.clientHeight || 484) / 484)); return box; };
        (async () => {
            try {
                let pi = 0, from = 0;
                while (pi < parts.length && !skip) {
                    const part = parts[pi]; curPi = pi;
                    elapsed = starts[pi] + from; showBar();
                    await playPart(part, from);
                    if (jump !== null && !skip) {
                        const t = jump; jump = null;
                        pi = Math.max(0, starts.findLastIndex(s => s <= t)); from = t - starts[pi];
                        const want = musicUpTo(pi);
                        if (want !== curMusic) { if (want && want !== "stop") playM(want); else { curMusic = want; stopMusic(); } }
                        continue;
                    }
                    pi++; from = 0;
                }
            } finally { stopMusic(); amb.stop(); setFilmPaused(false); Sound.hold(false); pm.close(); resolve(); }
        })();
        async function playPart(part, from) {
                {
                    if (part.k !== "scene") setAmb(part.k === "title" && part.amb ? part.amb : []); // titles · cast · The End: just the music (a title may name its own sounds: amb, e.g. ["water"])
                    if (part.k === "brand") {
                        // 🦶 B-Movie Entertainment: a huge glacier hill · a yeti (bigfoot) rises up behind it · pounds it — 쿵! — and the logo slams in
                        if (b.id === "bmovie") {
                            const yeti = h("i.vp-yeti"); yeti.innerHTML = YETI_SVG;
                            const el = h("div.vp-brand.yeti", h("i.vp-glacier.back"), yeti, h("i.vp-glacier"), h("i.vp-snowfall"), h("div.vp-yeti-logo", brandLogo(b, 84), h("b", b.name), h("small", "presents")));
                            put(screen, fitBrand(el));
                            if (from < 0.3) setTimeout(() => { if (el.isConnected && !filmPaused) sfx("growl"); }, (0.3 - from) * 1000);
                            if (from < 1.3) setTimeout(() => { if (el.isConnected && !filmPaused) sfx("boom"); }, (1.3 - from) * 1000);
                        } else if (brandIntro(b, brandLogo)) {
                            // 🎬 the studio's own opening (screens/vhsIntro.js) · a jump into the middle of it starts the animations from there
                            const intro = brandIntro(b, brandLogo);
                            put(screen, fitBrand(intro.el));
                            if (from > 0) for (const an of intro.el.getAnimations({ subtree: true })) an.currentTime = (an.currentTime || 0) + from * 1000;
                            for (const [t, play] of intro.snd) if (t >= from) setTimeout(() => { if (intro.el.isConnected && !filmPaused) play({ tone, drum, sfx, NOTE }); }, (t - from) * 1000);
                        } else {
                            put(screen, fitBrand(h("div.vp-brand", brandLogo(b, 120), h("b", b.name), h("small", "presents"))));
                            tone(NOTE(12), 0.4, { type: "sine", vol: 0.06 }); tone(NOTE(19), 0.6, { type: "sine", vol: 0.05, at: 0.35 });
                        }
                    } else if (part.k === "balloons") {
                        // 🎈 "balloons": a colourful balloon screen · a man (part.peek) pops the balloon bunches one by one —
                        //   under them: the Korean title, the English title, then the cast (part.parts · lead → support) one card at a time
                        playM(part.music || m.music);
                        const list = m.cast.filter(c => (part.parts || ["lead", "support"]).includes(c.part));
                        const steps = [{ cls: "ko", t: m.ko }, { cls: "en", t: m.en }, ...list.map(c => ({ cls: "cast", t: c.ko, s: c.role, p: c.part }))];
                        const gap = (part.sec - 1.4) / steps.length;
                        const COL = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6", "#facc15"];
                        const bunch = i => h("div.vp-bl-bunch", [0, 1, 2, 3, 4].map(j => h("i.vp-bl", { style: { "--c": COL[(i * 3 + j) % COL.length], "--x": [6, 28, 50, 72, 94][j] + "%", "--y": [10, -8, 4, -12, 8][j] + "px", "--r": [-8, 5, -3, 7, -5][j] + "deg" } })));
                        const cards = steps.map((s, i) => h("div.vp-bl-card.c-" + s.cls,
                            s.cls === "cast" ? [h("small", s.p === "lead" ? "주연" : "조연"), h("b", s.t), h("span", s.s)] : h("b", s.t), bunch(i)));
                        const H = screen.clientHeight || 450, pc = roleCast(m, part.peek);
                        const manFig = pc ? figure(pc, { ...(pc.look || {}), expr: "evil", pose: "point", size: Math.round(Math.min(250, H * 0.5)) }) : null;
                        const man = manFig ? h("div.vp-bl-man", manFig, h("i.vp-bl-pin", "📌")) : null;
                        const sky = h("div.vp-bl-sky", Array.from({ length: 14 }, (_, i) => h("i.vp-bl.float", { style: { "--c": COL[i % COL.length], "--x": ((i * 37) % 96 + 2) + "%", "--d": (-i * 1.3) + "s", "--t": (7 + (i % 4) * 1.5) + "s", "--s": [1, 0.7, 0.85, 1.15][i % 4] } })));
                        const el = h("div.vp-title.s-balloons", sky, h("div.vp-bl-head", cards[0], cards[1]), h("div.vp-bl-stage", cards.slice(2)), man);
                        put(screen, el);
                        // a little clock of its own that stands still while the film is paused
                        const evs = [];
                        steps.forEach((s, i) => {
                            const t0 = 0.5 + i * gap;
                            evs.push([t0, () => cards[i].classList.add("in")]);
                            evs.push([t0 + gap * 0.5, () => { cards[i].classList.add("pop"); if (man) { man.classList.remove("jab"); void man.offsetWidth; man.classList.add("jab"); } }, true]);
                            if (s.cls === "cast" && i < steps.length - 1) evs.push([t0 + gap * 0.98, () => cards[i].classList.add("out")]);
                        });
                        let t = from;
                        for (const [at, fn] of evs) if (at <= t) fn();
                        const timer = setInterval(() => {
                            if (!el.isConnected) return clearInterval(timer);
                            if (filmPaused) return;
                            const t1 = t + 0.1;
                            for (const [at, fn, pop] of evs) if (at > t && at <= t1) { fn(); if (pop) sfx("pop"); }
                            t = t1;
                        }, 100);
                    } else if (part.k === "title") {
                        playM(part.music || m.music);
                        // koImg: the Korean title is a picture (the movie's own title art)
                        //   koPic: { src, box, size } — the title letters cut out of a bigger picture (the cover art)
                        const ko = part.koPic ? h("div.vp-ko.pic.f-" + (part.style || "bold"), h("i.vp-ko-pic", { style: { ...cropStyle(part.koPic.src, part.koPic.box), aspectRatio: `${(part.koPic.box[2] - part.koPic.box[0]) * part.koPic.size[0]} / ${(part.koPic.box[3] - part.koPic.box[1]) * part.koPic.size[1]}` } }))
                            : h("div.vp-ko.f-" + (part.font || part.style || "bold") + (part.koImg ? ".img" : ""), part.koImg ? h("img", { src: part.koImg, alt: m.ko, draggable: "false" }) : m.ko);
                        // 🚀 "rockets": rockets fly over a pink screen, lip prints are stamped on it, then the Korean title comes in
                        const deco = part.style === "rockets" ? [
                            ...Array.from({ length: 7 }, (_, i) => h("i.vp-rk", { style: { "--y": (8 + i * 13) + "%", "--d": (i * 0.55) + "s", "--t": (2.4 + (i % 3) * 0.7) + "s", "--s": (i % 2 ? 1 : -1) } }, "🚀")),
                            ...Array.from({ length: 9 }, (_, i) => h("i.vp-lip", { style: { "--x": [12, 80, 30, 66, 88, 8, 50, 22, 74][i] + "%", "--y": [18, 14, 70, 76, 48, 46, 88, 34, 30][i] + "%", "--d": (0.8 + i * 0.45) + "s", "--r": [-20, 15, 30, -10, 25, -30, 5, 18, -24][i] + "deg" } }, "💋"))]
                            // 🎵 "fade": music notes float up a bright screen · the English title lights up, then dims
                            : part.style === "fade" ? Array.from({ length: 12 }, (_, i) => h("i.vp-note", { style: { "--x": (4 + i * 8) + "%", "--d": (i % 5) * 0.6 + "s", "--t": (3 + (i % 3)) + "s" } }, ["🎵", "🎶", "♪", "♫"][i % 4]))
                            // 🔥 "fire": a dark screen lit by a flickering fire · a heap of skulls shows faintly for a moment
                            : part.style === "fire" ? [h("div.vp-skulls", Array.from({ length: 4 }, (_, r) => h("div", "💀".repeat(5 + r * 2)))), h("i.vp-flame")]
                            // 🌕 "moon": a dark forest under a huge full moon — the camera looks up at it, the titles glow in its light
                            : part.style === "moon" ? [h("i.vp-moon"), h("i.vp-trees"), h("i.vp-clouds")]
                            // 🩸 "blood": a black screen, blood runs down from the top over the English title
                            : part.style === "blood" ? [h("div.vp-blood", Array.from({ length: 14 }, (_, i) => h("i", { style: { "--x": (i * 7.3 + 1) + "%", "--w": (8 + (i * 37) % 22) + "px", "--h": (30 + (i * 53) % 55) + "%", "--d": ((i * 0.37) % 1.6).toFixed(2) + "s" } })))]
                            // 🌴 "jungle": a plane flies over the jungle · through its window someone (part.peek) looks down · the English title, then the Korean title art spins in
                            : part.style === "jungle" ? [h("div.vp-canopy"), h("i.vp-plane", "✈️"),
                                part.peek && roleCast(m, part.peek) ? h("div.vp-porthole", h("div.vp-porthole-in", figure(roleCast(m, part.peek), { ...(roleCast(m, part.peek).look || {}), expr: "blank", pose: "down", upper: true, size: 420 }))) : null]
                            // ⛈️ "storm": a night of thunder and lightning · the full moon rises behind a castle on a hill · the English title, then the Korean title art slowly appears
                            : part.style === "storm" ? [h("i.vp-sky"), h("i.vp-moonrise"), h("i.vp-castle-sil"), h("i.vp-bolt.a"), h("i.vp-bolt.b"), h("i.vp-lightning")]
                            // 🌃 "neon": the camera pans along a city at night, stops at a flickering neon sign with the English title · the sign comes forward and becomes the title · then the Korean title
                            : part.style === "neon" ? [h("i.vp-city"), h("i.vp-city.near"), h("i.vp-streetglow"), h("div.vp-neon", part.neon || m.en)]
                            // 🚀 "space": deep space, stars drifting · a spaceship flies past · claws tear the screen · the English title, then (once it is gone) the Korean title
                            : part.style === "space" ? [h("i.vp-nebula"), h("i.vp-stars"), h("i.vp-stars.far"), (() => { const s = h("i.vp-ship.pass"); s.innerHTML = SHIP_SVG; return s; })()]
                            // ☁️ "sky": a pale sky, clouds drifting by · the English title, then the Korean title — then both fade away like fog
                            // 🎞️ "beg": black and white, plain titles · a beggar (part.peek) on the street slowly fades in behind them
                            : part.style === "beg" ? [h("div.vp-beg.bg-street", roleCast(m, part.peek) ? h("div.vp-beg-fig", figure(roleCast(m, part.peek), { ...(roleCast(m, part.peek).look || {}), expr: "sad", pose: "both", size: Math.round(Math.min(300, (screen.clientHeight || 450) * 0.6)) })) : null, h("i.vp-beg-bowl", "🥣"))]
                            // ⚡ "spark": a dark basement, live cords tangled over the wall spitting sparks · the burnt doll (part.peek) lying in them,
                            //   the camera slowly closing in on it · a crackling flash now and then · electric titles
                            : part.style === "spark" ? (() => { const w = h("i.vp-wires.t"); w.innerHTML = WIRES_SVG; const c = roleCast(m, part.peek);
                                return [w, ...[0, 1, 2, 3, 4, 5].map(i => h("i.vp-spk", { style: { "--x": [18, 42, 66, 84, 30, 58][i] + "%", "--y": [24, 14, 30, 20, 56, 62][i] + "%", "--d": (i * 0.55) + "s" } })),
                                    c ? h("div.vp-spark-doll", figure(c, { ...(c.look || {}), expr: "blank", pose: "down", size: Math.round(Math.min(320, (screen.clientHeight || 450) * 0.62)) })) : null, h("i.vp-zapflash")]; })()
                            // 🥔 "bundle": a bulging 보따리 flung in, it lands, bursts — potatoes and buns fly out · the English title shakes in · the Korean title under it
                            : part.style === "bundle" ? [h("i.vp-cb-rays"), svgEl("i.vp-cb-bundle", BUNDLE_SVG), h("i.vp-cb-flash"),
                                ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = 30 + (i % 3) * 9;
                                    return h("i.vp-cb-piece", { style: { "--x": (Math.cos(a) * r).toFixed(1) + "vw", "--y": (Math.sin(a) * r * 0.7 - 6).toFixed(1) + "vh", "--r": (i * 97 % 720 - 360) + "deg", "--d": (1.55 + (i % 4) * 0.03).toFixed(2) + "s" } }, i % 2 ? "🥟" : "🥔"); })]
                            // ✈️ "jets": a stormy dusk sky · fighter jets streak across, contrails crossing · the titles rise from below
                            : part.style === "jets" ? [h("i.vp-js-sky"), h("i.vp-js-cloud.a"), h("i.vp-js-cloud.b"),
                                ...[[16, 0.2, 3.2, 1], [34, 1.4, 2.6, 0.7], [62, 2.6, 3.6, 1.2], [24, 4.4, 2.8, 0.85], [48, 6.4, 3, 0.95]].map(([y, d, t, sz], i) =>
                                    h("i.vp-js-jet" + (i % 2 ? ".rev" : ""), { style: { "--y": y + "%", "--d": d + "s", "--t": t + "s", "--s": sz } }, h("i.vp-js-trail"), svgEl("i.vp-js-plane", i === 2 ? S1_SVG : S2_SVG)))]
                            // ☢️ "apocalypse": the ruined city at night · an explosion lights it up · the English title · the Korean title flies in like a planet and settles under it
                            : part.style === "apocalypse" ? [h("i.vp-ap-city"), h("i.vp-ap-glow"), h("i.vp-ap-boom"), h("i.vp-ap-smoke"),
                                ...Array.from({ length: 14 }, (_, i) => h("i.vp-ap-ember", { style: { "--x": ((i * 37) % 96 + 2) + "%", "--d": (0.9 + (i % 7) * 0.45).toFixed(2) + "s", "--t": (2.6 + (i % 4) * 0.8).toFixed(1) + "s" } }))]
                            // 🚿 "curtain": a bathroom, the shower running behind a drawn curtain — the English title shows through it as a dark silhouette
                            //   · the curtain is pulled open: the English title · then the Korean title slowly comes in and fades away again
                            : part.style === "curtain" ? [h("i.vp-sc-steam"), h("i.vp-sc-rail"),
                                ...Array.from({ length: 16 }, (_, i) => h("i.vp-sc-drop", { style: { "--x": (6 + i * 5.8) + "%", "--d": ((i * 0.37) % 1.1).toFixed(2) + "s", "--t": (0.7 + (i % 4) * 0.12).toFixed(2) + "s" } })),
                                h("i.vp-sc-curtain.l"), h("i.vp-sc-curtain.r")]
                            : part.style === "rolf" ? [h("i.rf-sky"), h("i.rf-moon"), h("i.rf-tree"), h("i.rf-grass"),
                                ...Array.from({ length: 7 }, (_, i) => h("i.rf-mark", { style: { "--x": [8, 78, 20, 64, 40, 88, 30][i] + "%", "--y": [14, 10, 62, 70, 18, 52, 80][i] + "%", "--r": [-30, 20, 50, -10, 75, -45, 15][i] + "deg", "--d": (1 + i * 0.42).toFixed(2) + "s", "--s": [1, .8, 1.2, .9, .7, 1.1, .8][i] } }))]
                            // 🦋 "garden": a sunny garden · butterflies flutter across · the English title in grey (monotone), the Korean title under it
                            : part.style === "garden" ? [h("i.gd-sky"), h("i.gd-sun"), h("i.gd-hedge"), h("i.gd-flowers"),
                                ...Array.from({ length: 7 }, (_, i) => h("i.gd-fly", { style: { "--y": [18, 30, 62, 44, 72, 24, 54][i] + "%", "--d": (-i * 1.7) + "s", "--t": (8 + (i % 3) * 2.5) + "s", "--h": (i * 47) + "deg" } }, "🦋"))]
                            // 💞 "geomatrix": a matrix of math symbols and numbers raining down · a soft glow · the English title glows in, the Korean title under it
                            : part.style === "geomatrix" ? [h("i.gm-glow"), ...Array.from({ length: 18 }, (_, i) => h("i.gm-col", { style: { "--x": (i * 5.6 + 1) + "%", "--d": (-((i * 0.73) % 4)).toFixed(2) + "s", "--t": (4 + (i % 5) * 0.9).toFixed(1) + "s", "--c": i % 3 === 1 ? "#f9a8d4" : "#5eead4" } },
                                Array.from({ length: 14 }, (_, k) => GEO_SYMS[(i * 7 + k * 3) % GEO_SYMS.length]).join("\n")))]
                            // 👻 "ghostsky": a soft pink evening sky, clouds drifting slowly · the English title (lyrical script) fades in and away, then the Korean title
                            : part.style === "ghostsky" ? glSky()
                            : part.style === "sky" ? [...Array.from({ length: 6 }, (_, i) => h("i.vp-cloud", { style: { "--y": [8, 22, 64, 78, 40, 12][i] + "%", "--w": [150, 110, 180, 120, 90, 70][i] + "px", "--t": (14 + (i % 3) * 5) + "s", "--d": (-i * 3.1) + "s" } })), h("i.vp-skyfog")] : [];
                        // ✍️ "lipscript": a white screen — the English title is written out in cursive, '쪽!' a lip print at its end, then the Korean title slowly
                        const en = part.style === "lipscript" ? h("div.vp-en.vp-script", h("span.vp-ink", m.en), h("i.vp-kissmark", "💋")) : h("div.vp-en", part.enLines ? part.enLines.map(t => h("span.vp-en-line", t)) : m.en);   // enLines: the English title on separate lines
                        // 🔫 "bullets": a black screen — bullet holes punched in one by one (a shot each) · the English title · the Korean title slides in from the side
                        if (part.style === "bullets") {
                            const HOLES = [[14, 22, 0.3], [78, 16, 0.6], [30, 70, 0.9], [62, 78, 1.2], [88, 56, 1.5], [8, 50, 1.8], [50, 12, 2.1]];
                            deco.push(...HOLES.map(([x, y, t]) => h("i.vp-hole", { style: { "--x": x + "%", "--y": y + "%", "--d": t + "s" } })));
                            for (const [, , t] of HOLES) if (t >= from) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("shot"); }, (t - from) * 1000);
                        }
                        // 🔫 "barrel" (네크로 칩): white dots slide across a black screen · the last one opens into a rifled gun barrel that tracks
                        //   the hitman (part.peek, a black silhouette) as he walks · he turns and fires — 탕! — red runs down the screen
                        //   · the Necro Chip spins in, glowing · the English title, then the Korean title in steel and gold
                        if (part.style === "barrel") {
                            const pc = roleCast(m, part.peek), H = screen.clientHeight || 450;
                            const chip = h("i.vp-chip"); chip.innerHTML = CHIP_SVG;
                            deco.push(h("div.vp-dots", h("i"), h("i"), h("i"), h("i")),
                                h("div.vp-barrel", h("i.vp-rifling"), pc ? h("div.vp-barrel-man", figure(pc, { ...(pc.look || {}), expr: "cool", pose: "point", hold: "gun", size: Math.round(Math.min(220, H * 0.46)) })) : null),
                                h("i.vp-redrun"), chip);
                            if (from < 0.4) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("whoosh"); }, (0.4 - from) * 1000);
                            if (from < 4.3) setTimeout(() => { if (en.isConnected && !filmPaused) { sfx("shot"); sfx("burst"); } }, (4.3 - from) * 1000);
                            if (from < 6.2) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("beam"); }, (6.2 - from) * 1000);
                        }
                        // 🏥 "clinic" (이쁜이 수술): a bright hospital, an operating lamp overhead · Amy (part.peek) on the operating table,
                        //   the camera slowly closing in on her scared face while the comic titles bounce in
                        if (part.style === "clinic") {
                            const pc = roleCast(m, part.peek), H = screen.clientHeight || 450;
                            deco.push(h("div.vp-clinic.bg-surgery", h("i.vp-oplamp"), h("i.vp-optable"),
                                pc ? h("div.vp-clinic-fig", figure(pc, { ...(pc.look || {}), expr: "scared", pose: "both", size: Math.round(Math.min(300, H * 0.62)) })) : null,
                                h("i.vp-sweat", "💦")));
                        }
                        // the curtain rings rattle as it is pulled open (the CSS opens it at 3.6s)
                        if (part.style === "curtain" && from < 3.6) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("whoosh"); }, (3.6 - from) * 1000);
                        if (part.style === "lipscript" && from < 4.6) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("kiss"); }, (4.6 - from) * 1000);
                        // 📜 "book": an ancient book bound in cracked leather, a skull on its cover · the cover opens, the pages turn (a rustle each)
                        //   · on a blank page the English title bleeds out in red ink, running down · then the Korean title fades in over it and away
                        if (part.style === "book") {
                            en.classList.add("vp-ink-title");
                            en.append(...Array.from({ length: 9 }, (_, i) => h("i.vp-ink-drip", { style: { "--x": (6 + i * 11) + "%", "--h": (10 + (i * 37) % 26) + "px", "--d": (5.6 + (i % 5) * 0.25).toFixed(2) + "s" } })));
                            deco.push(h("i.vp-tome-fog"), h("div.vp-tome",
                                h("div.vp-tome-page.l", h("i.vp-tome-scrawl")), h("div.vp-tome-page.r", en),
                                ...[0, 1, 2].map(i => h("i.vp-tome-leaf", { style: { "--d": (2.7 + i * 0.6) + "s" } })),
                                h("div.vp-tome-cover", h("i.vp-tome-skull"), h("i.vp-tome-back"))));
                            for (const t of [1.6, 2.7, 3.3, 3.9].filter(t => t >= from)) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("page"); }, (t - from) * 1000);
                        }
                        // 😈 "rolf": a gloomy night, crickets · red smears and scratches appear one by one · the English title drips blood
                        if (part.style === "rolf") {
                            en.append(...Array.from({ length: 7 }, (_, i) => h("i.rf-drip", { style: { "--x": (8 + i * 13) + "%", "--h": (12 + (i * 29) % 30) + "px", "--d": (4.4 + (i % 4) * 0.3).toFixed(2) + "s" } })));
                            for (const t of [1, 2.3, 3.5].filter(t => t >= from)) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("slash"); }, (t - from) * 1000);
                            if (from < 4) setTimeout(() => { if (en.isConnected && !filmPaused) sfx("sting"); }, (4 - from) * 1000);
                        }
                        const titleEl = h("div.vp-title.s-" + (part.style || "bold"), ...deco, part.style === "book" ? null : en, ko);
                        put(screen, titleEl);
                        if (part.style === "bundle") {
                            if (from < 0.3) setTimeout(() => { if (titleEl.isConnected && !filmPaused) sfx("whoosh"); }, (0.3 - from) * 1000);
                            if (from < 1.55) setTimeout(() => { if (titleEl.isConnected && !filmPaused) { sfx("pop"); sfx("boom"); } }, (1.55 - from) * 1000);
                        }
                        if (part.style === "apocalypse") {
                            if (from < 0.7) setTimeout(() => { if (titleEl.isConnected && !filmPaused) { sfx("boom"); sfx("thunder"); } }, (0.7 - from) * 1000);
                            const land = (part.koAt ?? 4000) / 1000 + 1.7;
                            if (from < land) setTimeout(() => { if (titleEl.isConnected && !filmPaused) sfx("boom"); }, (land - from) * 1000);
                        }
                        if (part.style === "jets") for (const t of [0.3, 1.5, 2.7, 4.5, 6.5].filter(t => t >= from && t < part.sec)) setTimeout(() => { if (titleEl.isConnected && !filmPaused) sfx("whoosh"); }, (t - from) * 1000);
                        if (part.style === "space") {
                            if (from < 0.8) setTimeout(() => { if (titleEl.isConnected && !filmPaused) sfx("whoosh"); }, (0.8 - from) * 1000);
                            if (from < 3.4) setTimeout(() => { if (titleEl.isConnected && !filmPaused) { sfx("slash"); sfx("growl"); titleEl.append(h("div.vp-claw", h("i"), h("i"), h("i"), h("i"))); } }, (3.4 - from) * 1000);
                        }
                        // the thunder claps with each lightning flash (only while the title is on screen)
                        // ⚡ spark: a crackle with each flash (the CSS flashes at the same seconds)
                        if (part.style === "spark") for (const t of [1.2, 4.4, 7.8, 10.6].filter(t => t >= from && t < part.sec)) setTimeout(() => { if (titleEl.isConnected && !filmPaused) sfx("zap"); }, (t - from) * 1000);
                        if (part.style === "storm") for (const t of [0.5, 3.2, 6.6, 10.4].filter(t => t >= from && t < part.sec)) setTimeout(() => { if (titleEl.isConnected && !filmPaused) sfx("thunder"); }, (t - from) * 1000);
                        // koClaw: a wolf's claw tears across the screen as the Korean title comes in
                        setTimeout(() => {
                            ko.classList.add("show"); titleEl.classList.add("ko-in"); if (part.koSfx) sfx(part.koSfx);
                            if (part.koClaw) { const c = h("div.vp-claw", h("i"), h("i"), h("i"), h("i")); titleEl.append(c); }
                        }, part.koAt ?? Math.min(2500, part.sec * 400));
                    } else if (part.k === "cast") {
                        // only: just these roles (in this order) · bg: the cast cards over a set (e.g. "jungle")
                        const list = part.only ? part.only.map(r => roleCast(m, r)).filter(Boolean) : m.cast.filter(c => (part.parts || ["lead", "support"]).includes(c.part));
                        // 🏛️ gate: the doors of an academy (its name on the sign) open · the cast comes out two by two (pairs) · the doors close
                        if (part.gate) {
                            const inner = h("div.vp-gate-in");
                            const gate = h("div.vp-cast.vp-gate", h("div.vp-gate-sign", part.gate), h("div.vp-gate-arch", inner, h("i.vp-gate-door.l"), h("i.vp-gate-door.r")), h("i.vp-gate-step"));
                            put(screen, gate);
                            const groups = []; for (let i = 0; i < list.length; i += part.pairs ? 2 : 1) groups.push(list.slice(i, i + (part.pairs ? 2 : 1)));
                            const OPEN = 1.8, CLOSE = 2, each = Math.max(1, (part.sec - OPEN - CLOSE) / Math.max(1, groups.length));
                            const big = Math.round(Math.min(190, screen.clientHeight * 0.44));
                            if (from < OPEN) { sfx("door"); await sleep(60); gate.classList.add("open"); await wait(OPEN - from); } else gate.classList.add("open", "fast");
                            for (const g of groups.slice(Math.max(0, Math.floor((from - OPEN) / each)))) {
                                if (skip || jump !== null) return;
                                put(inner, ...g.map(c => h("div.vp-cast-card", figure(c, { ...(c.look || {}), doll: null, expr: "happy", pose: "wave", size: big }), h("b", c.ko), h("small", `as ${c.role}`), h("i", V.PART_KO[c.part]))));
                                Sound.click(); await wait(each);
                            }
                            if (skip || jump !== null) return;
                            put(inner); gate.classList.remove("open", "fast"); sfx("door");
                            await wait(Math.min(CLOSE, part.sec - Math.max(from, OPEN + each * groups.length)));
                            return;
                        }
                        // 🎞️ stills ({ role or short: { bg, expr, pose, hold, act } }): on the pink sky (sky: true), one actor at a time, slowly —
                        //   a still of them on their set on one side (left, then right, in turn), the actor's name and the role on the other
                        if (part.stills) {
                            const slot = h("div.gl-slot"), box = h("div.vp-cast.gl-cast", part.sky ? glSky() : null, slot);
                            put(screen, box);
                            const each = part.sec / Math.max(1, list.length), H = screen.clientHeight || 450;
                            const card = (c, i) => { const st = part.stills[c.short] || part.stills[c.role] || {};
                                return h("div.gl-card" + (i % 2 ? ".r" : ""), { style: { "--t": each + "s" } },
                                    h("div.gl-shot.vp-scene.bg-" + (st.bg || "street"), h("div.vp-deco"), h("div.gl-fig", figure(c, { ...(c.look || {}), doll: null, expr: "happy", pose: "down", ...st, size: Math.round(H * 0.5) }))),
                                    h("div.gl-name", h("i", V.PART_KO[c.part]), h("b", c.ko), h("small", c.short ? `${c.role} · ${c.short}` : c.role))); };
                            for (const [i, c] of list.entries()) { if (i < Math.floor(from / each)) continue; if (skip || jump !== null) break; put(slot, card(c, i)); await wait(each - (i === Math.floor(from / each) ? from % each : 0)); }
                            return;
                        }
                        const box = h("div.vp-cast" + (part.bg ? ".on-" + part.bg : ""));
                        put(screen, box);
                        // pairs: two cast cards side by side at a time
                        if (part.pairs) {
                            const groups = []; for (let i = 0; i < list.length; i += 2) groups.push(list.slice(i, i + 2));
                            const ge = part.sec / Math.max(1, groups.length), gbig = Math.round(Math.min(200, screen.clientHeight * 0.46));
                            box.classList.add("pairs");
                            for (const g of groups.slice(Math.floor(from / ge))) { if (skip || jump !== null) break; put(box, ...g.map(c => h("div.vp-cast-card", figure(c, { ...(c.look || {}), doll: null, expr: "happy", pose: "wave", size: gbig }), h("b", c.ko), h("small", `as ${c.role}`), h("i", V.PART_KO[c.part])))); Sound.click(); await wait(ge); }
                            return;
                        }
                        const each = part.sec / Math.max(1, list.length);
                        const big = Math.round(Math.min(220, screen.clientHeight * 0.52));
                        for (const c of list.slice(Math.floor(from / each))) { if (skip || jump !== null) break; put(box, h("div.vp-cast-card", figure(c, { ...(c.look || {}), doll: null, expr: "happy", pose: "wave", size: big }), h("b", c.ko), h("small", `as ${c.role}`), h("i", V.PART_KO[c.part]))); Sound.click(); await wait(each); }
                        return;
                    } else if (part.k === "scene") {
                        await scene(part, from);
                        return;
                    } else if (part.k === "end") {
                        if (part.music) playM(part.music);
                        // fade: a set (e.g. "street") on screen first, slowly fading out before The End comes up
                        // style "bloodink": red ink bleeds over the screen · The End and the cast roll up over it together
                        put(screen, h("div.vp-end" + (part.fade ? ".faded" : "") + (part.style ? ".s-" + part.style : ""), part.style === "bloodink" ? [h("i.bi-ink"), ...Array.from({ length: 9 }, (_, i) => h("i.bi-run", { style: { "--x": (4 + i * 11.5) + "%", "--d": (i % 4) * 0.4 + "s", "--h": (40 + (i * 23) % 45) + "%" } }))] : part.style === "ghostsky" ? glSky() : null,
                            part.fade ? h("i.vp-end-set.vp-scene.bg-" + part.fade, h("div.vp-deco")) : null,
                            part.style === "bloodink" ? h("div.bi-roll", { style: { "--t": part.sec + "s" } }, h("b", part.text || "The End"), h("div.vp-credits", m.cast.map(c => h("div", `${c.role} ····· ${c.ko}`)), h("div", brandOf(m).name)))
                                : [h("b", part.text || "The End"), part.credits ? h("div.vp-credits", m.cast.map(c => h("div", `${c.role} ····· ${c.ko}`)), h("div", brandOf(m).name)) : null]));
                        tone(NOTE(12), 0.5, { type: "sine", vol: 0.05 }); tone(NOTE(7), 0.5, { type: "sine", vol: 0.05, at: 0.4 }); tone(NOTE(0), 0.9, { type: "sine", vol: 0.05, at: 0.8 });
                    } else if (part.k === "credits") {
                        // 📜 the cast as a list (after The End): a heading per part (주연 · 조연 · 엑스트라), then "role ····· actor", one line after another
                        let i = 0;
                        const groups = (part.parts || ["lead", "support", "extra"]).map(p => [p, m.cast.filter(c => c.part === p)]).filter(([, l]) => l.length);
                        put(screen, h("div.vp-end.vp-castlist" + (part.sky ? ".gl-sky" : ""), part.sky ? glSky() : null, h("b", "CAST"), h("div.vp-cl-list", groups.map(([p, l]) => [
                            h("div.vp-cl-head", { style: { "--d": (0.5 + i++ * (part.step || 0.35)) + "s" } }, V.PART_KO[p] || p),
                            l.map(c => h("div.vp-cl-row", { style: { "--d": (0.5 + i++ * (part.step || 0.35)) + "s" } }, h("span.vp-cl-role", c.role), h("span.vp-bc-dots", " ······· "), h("b", c.ko)))]))));
                    } else if (part.k === "tcard") {
                        // 🎞️ trailer: a promo line on a dark card (the music keeps going)
                        if (part.music) playM(part.music);
                        put(screen, h("div.vp-tcard.t-" + (part.tone || "drama"), h("b", part.text), part.sub ? h("small", part.sub) : null));
                        sfx(part.sfx || "whoosh");
                    } else if (part.k === "ttitle") {
                        // 🎞️ trailer: the English title + "예고편" (never the Korean release title) · the studio
                        if (part.music) playM(part.music);
                        put(screen, h("div.vp-ttitle.t-" + (part.tone || "drama"), brandLogo(brandOf(m), Math.round(Math.min(54, (screen.clientWidth || 860) * 0.063))), h("b", `'${m.en}'`), h("span", "예고편"), part.sub ? h("small", part.sub) : null));
                        tone(NOTE(7), 0.4, { type: "sine", vol: 0.06 }); tone(NOTE(12), 0.9, { type: "sine", vol: 0.06, at: 0.3 });
                    } else if (part.k === "bodycount") {
                        // 💀 after The End and the credits: the Body Count, in the order they died
                        //   each row: [shot] · the scene (one line) · the role (one line) with the actor under it (one line) · how they died (any length)
                        //   more than D.BC_PAGE deaths: page after page, "이어서 계속" at the foot of every page but the last (D.bodyCountPages)
                        const shots = deaths.some(d => d.shot), pages = D.bodyCountPages(deaths.length);
                        let at = 0;
                        for (let pi = 0; pi < pages.length; pi++) {
                            const [i0, n] = pages[pi], sec = D.bodyCountPageSec(n);
                            if (from >= at + sec && pi < pages.length - 1) { at += sec; continue; }
                            const rows = deaths.slice(i0, i0 + n);
                            put(screen, h("div.vp-end.vp-bodycount", h("b", "💀 Body Count"), h("div.vp-bc-total", `Body Count: 총 ${deaths.length}명`),
                                h("div.vp-bc-list" + (shots ? ".shots" : ""), rows.map((d, i) => h("div.vp-bc-row", { style: { "--d": (pi ? 0.3 : 0.6) + i * 0.9 + "s" } },
                                    // 📸 shot: a little screenshot of the victim, as they were found (on their set, dead)
                                    shots ? (d.shot ? h("span.vp-bc-shot.bg-" + (d.shot.bg || "street"), figure(d.c, { ...(d.c.look || {}), expr: d.shot.expr || "dizzy", act: "dead", upper: true, size: 46 })) : h("span")) : null,
                                    h("span.vp-bc-scene", d.scene ? `'${d.scene}',` : ""),
                                    h("span.vp-bc-who", h("b", d.c.role), h("small", `(${d.c.ko})`)),
                                    h("span.vp-bc-dots", "......."),
                                    h("span.vp-bc-how", d.how || "사망.", d.off ? h("i.vp-bc-off", " (Off Screen)") : null)))),
                                pi < pages.length - 1 ? h("div.vp-bc-more", "▼ 이어서 계속") : null));
                            if (pi === 0 || from <= at) sfx(pi ? "whoosh" : "sting");
                            await wait(Math.min(sec, at + sec - from));
                            from = Math.max(from, at + sec); at += sec;
                            if (skip || jump !== null) break;
                        }
                        return;
                    }
                    await wait(part.sec - from);
                }
        }
        async function scene(sc, from = 0) {
            const people = (sc.who || []).map(r => roleCast(m, r)).filter(Boolean);
            const nude = new Set(sc.nude || []), fullNude = new Set(sc.fullNude || []);   // fullNude: nothing on at all
            // how each actor starts the scene (scene.cast) · topless when the scene says so (a dancer's chest bounces)
            const base = people.map(c => { const o = { expr: "happy", pose: "down", ...(c.look || {}), ...(sc.cast?.[c.role] || sc.cast?.[c.short] || (c.aka && sc.cast?.[c.aka]) || {}) }; if (fullNude.has(c.role) || fullNude.has(c.short)) o.nude = "full"; else if (nude.has(c.role) || nude.has(c.short)) o.nude = true; if (o.nude) o.jiggle = o.act === "dance" || o.act === "sway"; return o; });
            const W = screen.clientWidth || 800, H = screen.clientHeight || 450;
            // a crowd (more than 7 on screen) stands in two rows, the back row a little higher
            const rows = people.length > 7 ? 2 : 1, perRow = Math.ceil(people.length / rows);
            //   (a grid of half-figure columns: the front row is shifted half a figure, so everyone in the back row still shows)
            const COL = 0.36;
            // 🔍 close: a close-up — one face and chest fills the screen
            if (sc.close) base.forEach(o => { o.upper = true; });
            const size = Math.round(sc.close ? H * 1.6 : rows > 1 ? Math.min(H * 0.42, (W * 0.96) / ((perRow * 2 + 1) * COL)) : Math.min(H * 0.62, (W * (0.94 - 0.03 * Math.max(0, people.length - 1))) / Math.max(1, people.length)));   // (the 3% gaps between actors count too)
            const figs = people.map((c, i) => figure(c, { ...base[i], size }));
            // the name tag: look.tag when set · the aka when the scene calls the actor by it (a disguise) · else the short name / role
            const whoKey = (sc.who || []).filter(r => roleCast(m, r));
            const tagOf = i => base[i].tag || (people[i].aka && whoKey[i] === people[i].aka ? people[i].aka : people[i].short || people[i].role);
            const actors = people.map((c, i) => h("div.vp-actor", { style: { "--i": i } }, figs[i], h("small", tagOf(i))));
            if (rows > 1) actors.forEach((a, i) => {
                const r = i < perRow ? 0 : 1, j = r ? i - perRow : i, start = r ? 2 + (perRow - (people.length - perRow)) : 1;
                Object.assign(a.style, { gridRow: String(r + 1), gridColumn: `${start + j * 2} / span 2`, marginTop: r ? `-${Math.round(size * 0.5)}px` : "0" });
            });
            // extras around the actors: a framed photo on a table · someone on the phone (a bubble) · a role holding another's head
            const photoC = sc.photo ? D.castOf(m, sc.photo.r) : null;
            const photo = photoC ? h("div.vp-photo", h("div.vp-frame", figure(photoC, { expr: sc.photo.expr || "happy", size: Math.round(H * 0.22), upper: true })), h("i.vp-table")) : null;
            const callC = sc.call ? D.castOf(m, sc.call) : null;
            const callFig = callC ? figure(callC, { ...(callC.look || {}), expr: "happy", hold: "phone", pose: "wave", upper: true, size: Math.round(H * 0.42) }) : null;
            const call = callC ? h("div.vp-call" + (sc.callLate ? ".off" : ""), h("div.vp-call-in", callFig), h("small", `📞 ${callC.short || callC.role}`)) : null;
            // held: { r, expr, nude, baby } — "baby": a baby cradled in the arms (not swinging by the hand)
            const putHeld = (k, o) => {
                actors[k].querySelector(".vp-held")?.remove();
                const hc = o ? D.castOf(m, o.r) : null;
                if (hc) actors[k].append(h("div.vp-held" + (o.baby ? ".baby" : ""), figure(hc, { ...(hc.look || {}), expr: o.expr || "dizzy", nude: !!o.nude, swaddle: !!o.baby, size: Math.round(size * (o.baby ? 0.62 : 0.62)), upper: !o.baby })));
            };
            for (const [r, o] of Object.entries(sc.held || {})) {
                const k = people.findIndex(c => c.role === r || c.short === r);
                if (k >= 0) putHeld(k, o);
            }
            const pose = (i, o) => setFigure(figs[i], people[i], { ...o, size, jiggle: (o.nude || o.outfit === "bikini") && (o.act === "dance" || o.act === "sway") });
            const sub = h("div.vp-sub");
            const idxOf = r => people.findIndex(c => c.role === r || c.short === r || c.aka === r || c.role.startsWith(r + ","));
            // a scene's music: a file, a synth style or "stop" (nothing = the music keeps going)
            if (sc.music) playM(sc.music);
            // 🌧️ the scene's background sounds (rain · wind · birds · traffic · audience …) — scene.amb names them, else the set decides
            setAmb(ambFor(sc));
            const rain = (n, emo) => h("div.vp-fx", ...Array.from({ length: n }, (_, i) => h("i", { style: { "--x": (i * 6.7 % 100) + "%", "--d": (i % 6) * 0.35 + "s" } }, Array.isArray(emo) ? emo[i % emo.length] : emo)));
            const FX = {
                money: () => rain(16, "💸"), sparkle: () => rain(16, "✨"), music: () => rain(16, "🎵"), hearts: () => rain(14, ["💗", "💕", "💓"]),
                rock: () => h("div.vp-fx.rock", rain(12, ["🎸", "🎵", "🤘"]), h("i.vp-beam.a"), h("i.vp-beam.b")),
                fog: () => h("div.vp-fog", h("i.l"), h("i.r"), h("b.c")),                       // curtains open and the fog clears
                steam: () => h("div.vp-steam", Array.from({ length: 9 }, (_, i) => h("i", { style: { "--x": (i * 11.5 + 3) + "%", "--d": (i % 4) * 0.7 + "s" } }))),
                disco: () => h("div.vp-fx.disco", h("i.vp-ball", "🪩"), h("i.vp-spot.a"), h("i.vp-spot.b"), h("i.vp-spot.c")),
                spot: () => h("div.vp-fx", h("i.vp-spot.a"), h("i.vp-spot.b"), h("i.vp-spot.c"), rain(10, ["🎵", "🎶"])),
                clap: () => rain(16, ["👏", "🎉", "👏", "✨"]),
                mist: () => h("div.vp-mist", h("i"), h("i"), h("i")),                          // low fog crawling along the ground
                candle: () => h("i.vp-candle"),                                                   // the dark, but for a candle's light
                moon: () => h("div.vp-fx.moon", h("i.vp-bigmoon"), h("i.vp-mist-band")),         // 🌕 a huge full moon over the set
                shadow: () => h("div.vp-fx.shadow", h("i.vp-bigmoon.small"), h("i.vp-shadow")),  // 👤 a shadow slides past behind someone
                wake: () => h("i.vp-wake"),                                                       // 👁️ waking up: blurred, blinking, then clear
                camp: () => h("div.vp-fx.camp", h("i.vp-fire"), h("i.vp-bike.a"), h("i.vp-bike.b")), // 🔥 a campfire · motorbikes parked in the dark
                bonfire: () => h("div.vp-fx.camp", h("i.vp-fire"), h("i.vp-tent.a"), h("i.vp-tent.b")),  // ⛺ a campfire between two tents
                // 🐷 the tribe's ritual: a pig's head on a stake in the middle of a ring of fires
                ritual: () => h("div.vp-fx.camp.ritual", h("i.vp-fire.r1"), h("i.vp-fire.r2"), h("i.vp-fire.r3"), h("i.vp-fire.r4"), h("i.vp-pig", "🐷")),
                // ---- 저주받은고성
                bus: () => h("div.vp-fx.busfx", h("i.vp-bus")),                                    // 🚌 the tour bus parked by the stop
                busaway: () => h("div.vp-fx.busaway", h("i.vp-road"), h("i.vp-busback", h("b"), h("b"))),   // 🚌 the bus drives off — seen from behind, getting small
                busarrive: () => h("div.vp-fx.busarrive", h("i.vp-bus")),                          // 🚌 the bus pulls up in front of the castle
                sportscar: () => h("div.vp-fx.carfx", h("i.vp-car")),                              // 🏎️ (comes in when the scene adds "car-in")
                storm: () => h("div.vp-fx.storm", h("i.vp-lightning")),                            // ⛈️ lightning flashes now and then
                curtain: () => h("div.vp-fx.curtain", h("i.vp-curtain", h("i.vp-cshadow"))),       // 🚿 a shower curtain (a shadow on it: "sh-man" · "sh-wolf" · torn: "torn")
                doorpeek: () => h("div.vp-fx.doorpeek", h("i.vp-door.l"), h("i.vp-door.r"), h("i.vp-gap", h("i.vp-reye"), h("i.vp-reye"), h("i.vp-claws"))),   // 🚪 a red eye and claws in the door gap
                lens: () => h("div.vp-fx.lens", h("i.vp-vf"), h("b.vp-rec", "● REC"), h("small.vp-batt", "▮▮▮▯"), h("i.vp-blood-lens")),   // 🎥 through the camera
                gallery: () => h("div.vp-fx.gallery", h("i.vp-torch.a"), h("i.vp-torch.b")),      // 🕯️ torches on the stone walls
                // ---- 모델아카데미
                dreamy: () => h("div.vp-fx.dreamy", h("i.vp-haze"), rain(12, ["✨", "💜", "🫧"])),    // 💜 a soft purple haze, sparkles drifting
                solo: () => h("div.vp-fx.solo", h("i.vp-solo-beam")),                             // 🔦 one spotlight in the dark (add "both-lit": it widens over two)
                // ---- 문차일드 5: 💪 an arm close-up — add "hairy": long fur grows over it · "nails": the nails sharpen into claws
                arm: () => { const a = h("div.vp-fx.armfx"); a.innerHTML = ARM_SVG; return a; },
                // ---- 핫건즈
                ship: () => { const s = h("i.vp-ship"); s.innerHTML = SHIP_SVG; return h("div.vp-fx.shipfx", h("i.vp-ship-beam"), s); },   // 🚀 lands ("ship-land") · flies off ("ship-off")
                bug: () => { const b = h("i.vp-bug"); b.innerHTML = CRITTER_SVG; return h("div.vp-fx.bugfx", b, h("i.vp-splat")); },       // 🐛 a little bug ("bug-on") grows its teeth ("bug-big") · shot ("bug-dead")
                tree: () => { const t = h("i.vp-atree"); t.innerHTML = ALIEN_TREE_SVG; return h("div.vp-fx.treefx", t); },                // 🌳 the strange lone tree (its pods glow: "tree-glow")
                jar: () => h("div.vp-fx.jarfx", h("i.vp-jar"), ...Array.from({ length: 6 }, (_, i) => h("i.vp-bub", { style: { "--x": (30 + i * 8) + "%", "--d": (i * 0.5) + "s" } }))),   // 🫙 the monster in the jar (close-up · "jar-hit")
                critter: () => { const c = h("i.vp-crit"); c.innerHTML = CRITTER_SVG; return h("div.vp-fx.critfx", c, h("i.vp-gas"), h("b.vp-sealed", "☣ SEALED ☣")); },   // 👾 "crit-on" · "crit-held" · "crit-fly" · "gas-on" · "sealed"
                cabin: () => h("div.vp-fx.cabinfx", h("i.vp-mirror"), h("i.vp-bed"), h("i.vp-cdoor", h("i.vp-cdoor-light", h("i.vp-wolfshade")))),   // 🚪 "door-open" · "door-shadow"
                redeyes: () => h("div.vp-fx.redeyes", h("i.vp-reye2"), h("i.vp-reye2"), h("i.vp-fur")),                                 // 👁️ two red eyes in the dark ("eyes-on")
                wreck: () => { const s = h("i.vp-ship.crashed"); s.innerHTML = SHIP_SVG; return h("div.vp-fx.wreckfx", s, h("i.vp-smoke"), h("i.vp-fireball"), h("i.vp-sosring")); },   // 💥 "warn" · "boom"
                // ---- 앵 (The Begging): 📖 the book's last page held up ("page-on") · 📕 the new book on the shelf ("book-on")
                bookpage: () => h("div.vp-fx.pagefx", h("div.vp-page", h("small", "— The Begging —"), h("b", "I beg you to write something."))),
                newbook: () => h("div.vp-fx.newbookfx", h("div.vp-newbook", h("i.vp-nb-tag", "NEW"), h("b", "My Begging Story"), h("small", "Maria"))),
                // ---- 사라 (Sarah): 🔌 tangled live wires on the wall ("zap": a big spark) · 🚰 the sink ("water-on" · "zap")
                //      · 🚗 the old car in the garden ("plug-in": a cord run to it · "car-boom": it blows up and burns) · 🚨 police lights ("lights-on")
                wires: () => { const w = h("i.vp-wires"); w.innerHTML = WIRES_SVG; return h("div.vp-fx.wiresfx", w, ...[0, 1, 2, 3, 4].map(i => h("i.vp-spk", { style: { "--x": [22, 48, 70, 36, 84][i] + "%", "--y": [30, 22, 34, 46, 18][i] + "%", "--d": (i * 0.7) + "s" } })), h("i.vp-zapflash")); },
                sink: () => h("div.vp-fx.sinkfx", h("i.vp-mirror2"), h("i.vp-sink", h("i.vp-tap"), h("i.vp-stream")), h("i.vp-zapflash")),
                car: () => h("div.vp-fx.carfx2", h("i.vp-oldcar", h("i.vp-carwin")), h("i.vp-cord"), h("i.vp-carfire"), h("i.vp-zapflash")),
                sirens: () => h("div.vp-fx.sirenfx", h("i.vp-siren.r"), h("i.vp-siren.b")),
                sample: () => { const t = h("i.vp-tube"); t.innerHTML = TUBE_SVG; return h("div.vp-fx.samplefx", t); },                  // 🧪 the sample in Kel's hand (close-up · "label")
                // ---- 감자도둑과 찐빵도둑: 💩 the office turns into a sea of 물똥 ("poo-on")
                poosea: () => h("div.vp-fx.poofx", h("i.poo-sea", h("i.poo-wave")), ...Array.from({ length: 7 }, (_, i) => h("i.poo-blob", { style: { "--x": (6 + i * 14) + "%", "--d": (i * 0.23).toFixed(2) + "s" } }, "💩"))),
                // ---- 42항공모함특수단: ✈️ dogfights (S2 · S1 against the shape carrier) · 💥 the crash on the snowy peak · ☁️ S1 cruising, a contrail behind
                //      · 🛫 S1 lifting off the deck ("lift") · 🛬 S1 landing on the deck ("land")
                fight2: () => airFight(S2_SVG, "f2"),
                fight1: () => airFight(S1_SVG, "f1"),
                crash: () => h("div.vp-fx.crashfx", svgEl("i.cr-jet", S2_SVG), h("i.cr-boom"), h("i.cr-fire"), h("i.cr-smoke.a"), h("i.cr-smoke.b"), h("i.cr-smoke.c")),
                cruise: () => h("div.vp-fx.cruisefx", h("i.cz-cloud.a"), h("i.cz-cloud.b"), h("i.cz-cloud.c"), h("i.cz-trail"), svgEl("i.cz-jet", S1_SVG)),
                liftoff: () => h("div.vp-fx.deckfx.lift-fx", h("i.dk-dust"), svgEl("i.dk-jet", S1_SVG)),
                landing: () => h("div.vp-fx.deckfx.land-fx", svgEl("i.dk-jet", S1_SVG), h("i.dk-dust")),
                // ---- 아포칼립스 2001
                // 🐺 the werewolf pack — w1~w3 come in from the left ("pk-l"), w4~w6 from the right ("pk-r") · "pk-dart": a shadow darts past
                //   · "pk-attack": they lunge in · "pk-dead1": w1 falls (an arrow) · "pk-fire": a flamethrower's blast sweeps over them
                //   · "pk-lead": the red-eyed leader rises behind (the others' eyes are yellow) · "pk-burnlead" · "pk-blast": the grenade — the leader falls
                //   · "pk-flee": the pack runs away
                pack: () => { const w = (k, lead) => { const e = h("i.pk-w." + k); e.innerHTML = lead ? WOLF_FULL : WOLF_FULL.replaceAll("#ef4444", "#facc15"); return e; };
                    return h("div.vp-fx.packfx", h("i.pk-dart"), w("w2"), w("w5"), w("lead", true), w("w1"), w("w3"), w("w4"), w("w6"), h("i.pk-fire"), h("i.pk-lfire"), h("i.pk-boom"), h("i.pk-arrow")); },
                // 📜 the POWELL poster on the wall (the leader's photo on it · sc.posterPic) — "poster-close": close-up
                poster: () => { const pc = sc.posterPic ? D.castOf(m, sc.posterPic) : null;
                    return h("div.vp-fx.posterfx", h("div.vp-poster", h("b.vp-pst-head", "POWELL"), h("span.vp-pst-sub", "지원 부대 모집"),
                        h("div.vp-pst-pic", pc && pimg(pc.pid) ? h("img", { src: pimg(pc.pid), alt: "", draggable: "false" }) : h("span", "🪖")),
                        h("i.vp-pst-call", "인류를 지킬 용사를 찾습니다!"), h("small.vp-pst-where", "오디션 장소: Melrose Ruins, 11450"))); },
                // 🍾 the empty bottle on a crate (close-up) — "arrow-in": the arrow flies · "bottle-hit": it shatters
                bottle: () => h("div.vp-fx.bottlefx", h("i.bt-crate"), h("i.bt-bottle"), h("i.bt-shards", ...Array.from({ length: 8 }, (_, i) => h("i", { style: { "--a": (i * 45) + "deg" } }))), h("i.bt-arrow")),
                // 🚙 the troopers' jeep — "jeep-in": it drives up · "jeep-off": it drives away
                jeep: () => h("div.vp-fx.jeepfx", h("i.jp-car", h("b", "POWELL"), h("i.jp-light"))),
                // ---- 악마의 요정 롤프
                // 🕳️ a mound of earth in the empty lot — "burrow-up": it bursts open (clods fly) and the imp comes up out of it
                burrow: () => h("div.vp-fx.burrowfx", h("i.bw-hole"), h("i.bw-mound"), ...Array.from({ length: 9 }, (_, i) => h("i.bw-clod", { style: { "--a": (-150 + i * 15) + "deg", "--d": (i % 3) * 0.06 + "s" } }))),
                // 🏎️ the red Porsche parked by the water (side view) · "car-gone": it is left empty, door open
                porsche: () => h("div.vp-fx.porschefx", svgEl("i.ps-car", PORSCHE_SVG)),
                // 🛣️ driving at night (inside the Porsche): street lights stream past the windscreen
                drive: () => h("div.vp-fx.drivefx", h("i.dv-dash"), ...Array.from({ length: 6 }, (_, i) => h("i.dv-lamp", { style: { "--d": (i * 0.45) + "s" } }))),
                // 🐝 "bees-on": a swarm pours in over the one on the right and clouds her face
                bees: () => h("div.vp-fx.beesfx", ...Array.from({ length: 22 }, (_, i) => h("i.be-bee", { style: { "--x": ((i * 37) % 100) + "%", "--y": ((i * 53) % 90) + "%", "--d": (i % 7) * 0.13 + "s", "--o": (i % 5) * 9 - 18 + "px" } }, "🐝"))),
                // 🪞 a tall mirror on the wall · "poof": a puff of pink smoke fills the room for a moment
                mirror: () => h("div.vp-fx.mirrorfx", h("i.mr-glass", h("i.mr-shine")), h("i.mr-poof", ...Array.from({ length: 7 }, (_, i) => h("i", { style: { "--x": (i * 15 + 4) + "%", "--d": (i % 3) * 0.08 + "s" } })))),
                // 🃏 a beer table in the basement, a hand of cards laid out · "cards-fly": they whirl up and fly at the one on the left
                cardtable: () => h("div.vp-fx.cardfx", h("i.ct-table", h("i.ct-beer", "🍺"), h("i.ct-beer.b", "🍺")), ...["♠", "♥", "♣", "♦", "♥"].map((t, i) => h("i.ct-card" + ("♥♦".includes(t) ? ".red" : ""), { style: { "--i": i, "--r": (i * 23 - 40) + "deg" } }, t))),
                // 👻 the spirit — "spirit-in": pale wisps swirl down into the one in the middle
                spirit: () => h("div.vp-fx.spiritfx", ...Array.from({ length: 4 }, (_, i) => h("i.sp-wisp", { style: { "--d": (i * 0.35) + "s", "--x": (18 + i * 20) + "%" } })), h("i.sp-face")),
                // 🌄 the sky going pale behind the house just before dawn
                dawn: () => h("div.vp-fx.dawnfx", h("i.dw-glow"), h("i.dw-house")),
                // ---- 정원
                // 🏠 the Earth Orphanage sign over the hall, the children's drawings on the wall
                orphsign: () => h("div.vp-fx.orphfx", h("b.or-sign", "🌍 Earth Orphanage"), h("i.or-draw.a", "🌈"), h("i.or-draw.b", "🌻"), h("i.or-draw.c", "🏡")),
                // 🌱 the garden beds — sprouts at first · "grown": peppers, mint, potatoes, strawberries and cucumbers, ripe and full
                plants: () => h("div.vp-fx.plantsfx", [["🌶️", "고추"], ["🌿", "민트"], ["🥔", "감자"], ["🍓", "딸기"], ["🥒", "오이"]].map(([e, t], i) => h("div.pl-bed", { style: { "--i": i } },
                    h("i.pl-sprout", "🌱"), h("i.pl-crop", e + e), h("i.pl-crop.b", e), h("small.pl-tag", t)))),
                // 🍽️ the long dinner table with what they grew: potato salad, cucumber, strawberries, mint spaghetti
                // ---- 사랑의 공식
                // ⚡ the street: "geo-spark" — a burst of sparks between the two · "geo-sig": math signs and hearts float up between them
                geosig: () => h("div.vp-fx.geosigfx", h("i.gs-spark", "⚡"), ...["♡", "□", "+", "○", "=", "♡", "∞", "💗"].map((t, i) => h("i.gs-float", { style: { "--x": (36 + (i % 4) * 9) + "%", "--d": (i * 0.45).toFixed(2) + "s" } }, t))),
                // 🧠 the math space: a brain drawn in formulas · signals pulsing between the two · "geo-hormone": the hormone molecules rise and glow
                mathsig: () => h("div.vp-fx.mathfx", h("i.gm-brain"),
                    ...["∑", "π", "∞", "√2", "∫", "≠", "θ", "∆", "x²", "λ", "±", "e", "90°", "r²"].map((t, i) => h("i.gm-sym", { style: { "--x": ((i * 29) % 92 + 3) + "%", "--y": ((i * 41) % 80 + 6) + "%", "--d": (i * 0.6).toFixed(1) + "s" } }, t)),
                    ...[0, 1, 2, 3].map(i => h("i.gm-pulse" + (i % 2 ? ".back" : ""), { style: { "--y": (40 + i * 6) + "%", "--d": (i * 0.8).toFixed(1) + "s" } })),
                    ...["C₈H₁₁NO₂", "⬡", "OH", "⬡", "NH₂", "♡"].map((t, i) => h("i.gm-mol", { style: { "--x": (14 + i * 14) + "%", "--d": (i * 0.5).toFixed(1) + "s" } }, t))),
                // ---- 유령들의사랑
                // 🪩 the club: coloured beams sweeping, a mirror ball · "lights-down": the room goes dark and a spotlight falls on the stage at the back
                //   · "rocking": the beams pulse to the band · "hearts-on": hearts float up (the kiss)
                glclub: () => h("div.vp-fx.glclubfx", h("i.gc-ball", "🪩"), ...["#f472b6", "#a78bfa", "#38bdf8", "#facc15"].map((c, i) => h("i.gc-beam", { style: { "--c": c, "--x": (14 + i * 24) + "%", "--d": (-i * 0.9) + "s" } })),
                    h("i.gc-spot"), ...Array.from({ length: 8 }, (_, i) => h("i.gc-heart", { style: { "--x": (8 + i * 12) + "%", "--d": (i * 0.4).toFixed(1) + "s" } }, i % 2 ? "💗" : "💕"))),
                // 🥁 the stage: the drum kit behind the drummer · two amps · a spotlight on each of the band
                glstage: () => { const kit = h("i.gst-kit"); kit.innerHTML = DRUMKIT_SVG;
                    return h("div.vp-fx.glstagefx", h("i.gst-banner", "HOTZ"), h("i.gst-spot.a"), h("i.gst-spot.b"), h("i.gst-spot.c"), kit, h("i.gst-amp.l"), h("i.gst-amp.r"), h("i.gst-note.a", "♪"), h("i.gst-note.b", "♫")); },
                // 💭 Gina's memories in a thought cloud over her head: "mem-on" the cloud · "mem-1" the first night at the club · "mem-2" the date in the park · "mem-3" her parents say no
                glmem: () => { const fz = H * 0.2, f = (r, o) => { const c = roleCast(m, r); return c ? figure(c, { ...(c.look || {}), ...o, size: Math.round(fz) }) : null; };
                    const mem = (k, bg, figs) => h("div.gmm-pic.m" + k + ".bg-" + bg, h("div.gmm-row", figs));
                    return h("div.vp-fx.glmemfx", h("i.gmm-dot.a"), h("i.gmm-dot.b"), h("div.gmm-cloud",
                        mem(1, "clubstage", [f("Keith", { expr: "wink", hold: "mic", pose: "point" }), f("Gina", { expr: "love" })]),
                        mem(2, "park", [f("Keith", { expr: "love", act: "kiss" }), f("Gina", { expr: "shy" })]),
                        mem(3, "house", [f("Gina's Dad", { expr: "angry", pose: "point" }), f("Gina", { expr: "cry" }), f("Gina's Mom", { expr: "sweat" })]))); },
                // 🎫 the concert ticket, close-up: Keith's message on it
                glticket: () => h("div.vp-fx.glticketfx", h("div.gtk-ticket", h("div.gtk-main", h("small", "HOTZ LIVE CONCERT · SPECIAL NIGHT"), h("b", "Hotz Live"),
                    h("p", "Gina와 부모님께,", h("br"), "저의 공연에 꼭 와 주셨으면 좋겠습니다."), h("i", "— Keith ♥")), h("div.gtk-stub", h("b", "ADMIT"), h("span", "3")))),
                feast: () => h("div.vp-fx.feastfx", h("i.fs-table", ["🥗", "🥒", "🍓", "🍝", "🌶️", "🍞", "🥛", "🍝"].map((e, i) => h("i.fs-dish", { style: { "--i": i } }, e)))),
            };
            // pop: { e: emoji, at: role, fly } — something turns up by an actor (a snake behind someone · an arrow flying in)
            const popAt = p => {
                const k = idxOf(p.at); if (k < 0) return;
                const el = h("i.vp-pop" + (p.fly ? ".fly" : "") + (p.cls ? "." + p.cls : ""), p.e);
                actors[k].append(el);
                if (!p.stay) setTimeout(() => el.remove(), p.fly ? 1400 : 3200);
            };
            // 🩸 claw marks torn across the screen (a line can ask for them: meta.claw)
            const clawMarks = () => { const c = h("div.vp-claw", h("i"), h("i"), h("i"), h("i")); sceneEl.append(c); setTimeout(() => c.remove(), 1800); };
            const fx = FX[sc.fx]?.() || null;
            const sceneEl = h("div.vp-scene.bg-" + (sc.bg || "street") + (sc.fx ? ".fx-" + sc.fx : "") + (sc.fx === "chase" ? ".chase" : "") + (sc.dark ? ".dark" : "") + (sc.close ? ".close" : "") + (sc.footage ? ".footage" : ""), h("div.vp-deco"), (sc.props || []).length ? h("div.vp-props", sc.props.map(p => h("span", p))) : null, photo, fx, h("div.vp-actors" + (rows > 1 ? ".crowd" : ""), { style: rows > 1 ? { gridTemplateColumns: `repeat(${perRow * 2 + 1}, ${Math.round(size * COL)}px)` } : {} }, actors), h("i.vp-shade"), call, sub);
            // 🎬 the scene number and place, at the top
            const no = sc.n ?? ((m.script || []).filter(p => p.k === "scene").indexOf(sc) + 1 || 1);
            // label: a heading of its own instead of "Scene n" (e.g. "엔딩")
            if (!sc.noPlace) sceneEl.append(h("div.vp-place", h("b", sc.label || `Scene ${no}`), sc.place || BG_KO[sc.bg || "street"] || ""));
            // 📺 tv: the scene is a TV programme (a set frame · the show's logo · LIVE) · cls: extra looks for the set from the start
            if (sc.tv) { sceneEl.classList.add("tv"); sceneEl.append(h("div.vp-tv", h("b.vp-tv-logo", sc.tv), h("i.vp-tv-live", "● LIVE"))); }
            for (const c of String(sc.cls || "").split(/\s+/).filter(Boolean)) sceneEl.classList.add(c);
            // 🏆 win: a big profile card with "WIN" stamped on it (meta.win = a role · "" takes it away)
            const winBox = h("div.vp-win-wrap");
            sceneEl.append(winBox);
            const showWin = r => {
                const c = r ? D.castOf(m, r) : null;
                put(winBox, c ? h("div.vp-win", h("div.vp-win-pic", pimg(c.pid) ? h("img", { src: pimg(c.pid), alt: c.ko, draggable: "false" }) : h("span", "👤")), h("b", c.short || c.role), h("small", c.ko), h("i.vp-win-stamp", "WIN")) : null);
            };
            // 🎓 cert: a certificate held up on screen (meta.cert = { r, skill } · null takes it away)
            const certBox = h("div.vp-cert-wrap");
            sceneEl.append(certBox);
            const showCert = o => {
                const c = o?.r ? D.castOf(m, o.r) : null;
                // the actor's profile picture on the certificate · only the role's name (not the actor's real name)
                put(certBox, c ? h("div.vp-cert", h("small", m.en), h("b.vp-cert-h", "수 료 증"),
                    h("div.vp-cert-pic", pimg(c.pid) ? h("img", { src: pimg(c.pid), alt: c.short || c.role, draggable: "false" }) : h("span", "👤")),
                    h("div.vp-cert-name", `${c.short || c.role}`),
                    h("div.vp-cert-skill", h("i", "특기"), o.skill || "-"), h("p", "위 사람은 모델 아카데미의 모든 과정을 훌륭히 마쳤기에 이 수료증을 드립니다."),
                    h("i.vp-cert-seal", "💋"), h("small.vp-cert-by", `${brandOf(m).name} · Model Academy`)) : null);
            };
            // 🪪 profile: an audition profile card (meta.profile = { r, skill, stamp: "합격" stamped on it } · null takes it away)
            const profBox = h("div.vp-prof-wrap");
            sceneEl.append(profBox);
            const showProf = o => {
                const c = o?.r ? D.castOf(m, o.r) : null;
                put(profBox, c ? h("div.vp-prof" + (o.close ? ".close" : ""), h("div.vp-prof-head", h("b", "POWELL"), h("small", "AUDITION PROFILE")),
                    h("div.vp-prof-pic", pimg(c.pid) ? h("img", { src: pimg(c.pid), alt: c.short || c.role, draggable: "false" }) : h("span", "👤")),
                    h("div.vp-prof-name", c.short || c.role), h("div.vp-prof-skill", h("i", "특기"), o.skill || "없음"),
                    o.stamp ? h("i.vp-prof-stamp", o.stamp) : null) : null);
            };
            // add / drop: change the set's looks at a line ("car-in" · "sh-wolf" · "torn" · "bloody" · "tv-off" …)
            const restyle = meta => { for (const c of String(meta.add || "").split(/\s+/).filter(Boolean)) sceneEl.classList.add(c); for (const c of String(meta.drop || "").split(/\s+/).filter(Boolean)) sceneEl.classList.remove(c); };
            put(screen, sceneEl);
            const lines = sc.lines || [];
            if (!lines.length) return wait(sc.sec - from);
            // how long each line stays: meta.sec when the line asks for it, the rest of the scene shared by the others
            const fixed = lines.reduce((a, l) => a + (l[2]?.sec || 0), 0), free = lines.filter(l => !l[2]?.sec).length;
            // (the free time is shared by reading length — a long line stays longer than a short one · D.readSec)
            const wsum = lines.reduce((a, l) => a + (l[2]?.sec ? 0 : D.readSec(l[1], m.pace)), 0) || 1;
            const durs = lines.map(l => l[2]?.sec || Math.max(0.5, (sc.sec - fixed) * D.readSec(l[1], m.pace) / wsum));
            // ⏩ started part-way (the play bar was moved): the lines before are only applied (looks · lights · music), not shown
            let li = 0, acc = 0;
            while (li < lines.length - 1 && acc + durs[li] <= from) { acc += durs[li]; li++; }
            for (const [, , meta = {}] of lines.slice(0, li)) {
                restyle(meta); if (meta.win !== undefined) showWin(meta.win); if (meta.cert !== undefined) showCert(meta.cert); if (meta.profile !== undefined) showProf(meta.profile);
                if (call && [].concat(meta.sfx || []).includes("ring")) call.classList.remove("off"); if (call && meta.hangup) call.classList.add("off");
                if (meta.light) { sceneEl.classList.toggle("dark", meta.light === "off"); sceneEl.classList.toggle("black", meta.light === "black"); }
                if (meta.music) playM(meta.music);
                for (const [r, o] of Object.entries(meta.set || {})) { const k = idxOf(r); if (k >= 0) { base[k] = { ...base[k], ...o }; if (o.nude !== undefined || o.outfit !== undefined) base[k].nude = (o.nude ?? base[k].nude) || false; if (o.held !== undefined) putHeld(k, o.held); } }
                if (meta.pop && [].concat(meta.pop).some(p => p.stay)) [].concat(meta.pop).filter(p => p.stay).forEach(popAt);
            }
            for (const [who, text, meta = {}] of lines.slice(li)) {
                if (skip || jump !== null) return;
                const per = durs[li++];
                const ci = idxOf(who);
                // 💡 the lights · 🎵 music change at this line · set: how other actors look from now on ({ role: { expr, act, outfit … } })
                if (meta.light) { sceneEl.classList.toggle("dark", meta.light === "off"); sceneEl.classList.toggle("black", meta.light === "black"); }
                if (meta.music) playM(meta.music);
                if (meta.amb !== undefined) setAmb(ambFor({ amb: meta.amb })); // 🌧️ the weather / noise changes at this line
                // ⚡ a flash of light · a sound effect (scream, sting, phone ring, applause, ghost laugh …)
                if (meta.flash) { const fl = h("i.vp-flash" + (meta.flash === "red" ? ".red" : "")); sceneEl.append(fl); setTimeout(() => fl.remove(), 600); }
                if (meta.claw) clawMarks();
                if (meta.cert !== undefined) showCert(meta.cert);
                if (meta.profile !== undefined) { showProf(meta.profile); if (meta.profile?.stamp) setTimeout(() => sfx("punch"), 300); }
                restyle(meta);
                if (meta.win !== undefined) { showWin(meta.win); if (meta.win) Sound.click(); }
                if (meta.sfx) [].concat(meta.sfx).forEach(sfx);
                if (meta.pop) [].concat(meta.pop).forEach(popAt);
                // the one on the phone talks in the bubble
                const onCall = callC && who && D.castOf(m, who) === callC;
                call?.classList.toggle("talk", !!onCall);
                // callLate: the phone bubble only turns up when the phone rings (sfx "ring") · hangup: it goes away
                if (call && [].concat(meta.sfx || []).includes("ring")) call.classList.remove("off"); if (call && meta.hangup) call.classList.add("off");
                if (onCall) setFigure(callFig, callC, { ...(callC.look || {}), hold: "phone", pose: "wave", expr: D.lineMood(text), ...meta, upper: true, act: "", size: Math.round(H * 0.42) });
                for (const [r, o] of Object.entries(meta.set || {})) { const k = idxOf(r); if (k >= 0) { base[k] = { ...base[k], ...o }; if (o.nude !== undefined || o.outfit !== undefined) base[k].nude = (o.nude ?? base[k].nude) || false; if (o.held !== undefined) putHeld(k, o.held); } }
                // to: the actor this line is aimed at — a slap / kiss / push leans that way
                const ti = meta.to ? idxOf(meta.to) : -1;
                actors.forEach((a, i) => { a.classList.toggle("talk", i === ci); a.style.setProperty("--dir", i === ci && ti >= 0 ? Math.sign(ti - ci) || 1 : i < (people.length - 1) / 2 ? 1 : -1); });
                // the speaker: the line's face / hands / feet (or what the words suggest) · the others go back to how they are
                const { light, music: _m, set, to, claw: _c, flash: _f, sfx: _s, amb: _a, pop: _p, sec: _sec, add: _ad, drop: _dr, win: _w, hangup: _h, cert: _ce, profile: _pf, ...look } = meta;
                people.forEach((_, i) => pose(i, i === ci ? { ...base[i], expr: D.lineMood(text), act: D.lineAct(text), ...look } : base[i]));
                // anon: the name tag under the actor is hidden (the monster nobody knows yet)
                actors.forEach((a, i) => { a.classList.toggle("gone", !!base[i].gone); a.classList.toggle("hid", !!base[i].hid); a.classList.toggle("anon", !!base[i].anon); const t = a.querySelector(":scope > small"); if (t && t.textContent !== tagOf(i)) t.textContent = tagOf(i); });
                put(sub, who ? h("b", `${who}: `) : null, who ? text : h("i.vp-narr", text));
                if (who && !/^[♪…!?.\s]+$/.test(text)) mumble(text, (ci < 0 ? people.length : ci) + 3);
                await wait(per);
            }
        }
    });
}
