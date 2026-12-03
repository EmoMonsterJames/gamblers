// =====================================================================
// 🐾 EmoMon corners inside a casino map:
//   🔍 EmoMon Capture (every map unless turned off) · 🏥 Monster Hospital · 🧪 Monster Lab
//   📖 EmoMon Dex (every map)
// =====================================================================
import * as RV from "../game/revival.js";
import { emoSlots } from "../game/extra.js";
import * as RENT from "../game/emoRent.js";
import { entryWheelEl, segLabel } from "./lifeCorners.js";
import { entryGauge } from "../ui/entryGauge.js";
import { h, fmt, sleep, put } from "../core/util.js";
import { Sound } from "../core/sound.js";
import { toast, confirmBox, modal, confetti, Activity } from "../core/fx.js";
import { Store } from "../core/store.js";
import * as G from "../game/season.js";
import { emoReady } from "../emomon/engine.js";
import { EMO, cat, loadCatalog, species, typesOfSpecies, emoItem, EMO_ITEMS, weaponPrice, traitPrice, captureConfig, captureSkin, shopStock, labStock, stockPrice, labRecipes, isOrb } from "../emomon/data.js";
import * as M from "../emomon/game.js";
import { monPic, typeChip, stars, itemIcon, partyPanel, monDetail, arena, arenaSide, dexView, weaponLine, natureTxt, traitTypes, traitInfo, weaponInfo } from "../emomon/ui.js";
import { E } from "../emomon/engine.js";
import { priceLabel, canPay, pay } from "./shop.js";
import { displayName } from "../ui/profile.js";
import * as FT from "../game/fortune.js";
import { tarotModal } from "./fortune.js";

// every EmoMon view waits for the EmoMonster scripts + the synced catalog
export async function emoBoot() {
    await emoReady();
    return await loadCatalog();
}
function lazy(build) {
    const box = h("div.emo-wrap", h("p.muted", "🐾 EmoMon 불러오는 중…"));
    emoBoot().then(c => { put(box, c ? build() : h("p.notice.warn", "EmoMon 데이터가 아직 없습니다. 관리자 → 🐾 EmoMon 관리에서 'EmoMonster에서 가져오기'를 먼저 해 주세요.")); })
        .catch(e => { console.error(e); put(box, h("p.notice.warn", "EmoMon을 불러오지 못했습니다: " + e.message)); });
    return box;
}
const pname = pid => displayName(Store.player(pid));
const haveTag = n => h("span.emo-have" + (n ? "" : ".zero"), `보유 ${n || 0}개`);
const buyLine = (ps, it, price, onBuy, blocked = false, have = null) => h("button.emo-buy", { disabled: blocked || !canPay(ps, price), onclick: onBuy },
    itemIcon(it, 34), h("div", h("b", it.name), it.note ? h("small", it.note) : null, have != null ? haveTag(have) : null), h("span.emo-price", priceLabel(price)));
// one purchase in the 🛒 Monster Shop / 🧪 LAB 상점: asks first, counts toward the season limit
async function buyFlow(pid, name, price, kind, give) {
    const ps = G.S().ps[pid];
    const left = kind === "lab" ? M.labBuysLeft(pid) : M.shopBuysLeft(pid);
    const max = kind === "lab" ? EMO.LAB_BUYS : EMO.SHOP_BUYS;
    const per = kind === "lab" ? "이번 시즌" : "이번 라운드";
    if (left <= 0) { toast(`${per} ${kind === "lab" ? "LAB 상점" : "Monster Shop"} 구매 횟수(${max}회)를 모두 썼습니다`, "warn", 3500); return false; }
    if (!canPay(ps, price)) { toast("골드 · 포인트가 부족합니다", "warn"); return false; }
    if (!(await confirmBox(`${name}을(를) ${priceLabel(price)}에 구매할까요?\n${per} 남은 구매: ${left}회 → ${left - 1}회`, "구매", "취소"))) return false;
    if (!canPay(ps, price) || (kind === "lab" ? M.labBuysLeft(pid) : M.shopBuysLeft(pid)) <= 0) return false;
    pay(ps, price); RV.purchase(pid, give); M.countBuy(pid, kind); // 🔄 패자부활전 purchases are revival inventory
    G.log(`${kind === "lab" ? "🧪" : "🛒"} ${pname(pid)} ${name} 구매 (${priceLabel(price)})`);
    Store.saveSeason(true);
    Sound.coin(); toast(`${name} 구매!`, "ok");
    return true;
}

// ---------------------------------------------------------------- shared: a fight shown in the arena
// skip: ⏭️ '배틀 바로 종료 후 결과 보기' (NPC battlers only — the result is already decided by the simulation)
export async function emoFight(pid, foe, { title, foeLabel, foeMon, skip = foe?.pid == null }) {
    const r = M.fight(pid, foe);
    // 💥 a lost battle leaves the player's monster at HP 0 (its status effects from the battle stay) — also when the fight ran out of time
    if (foe?.pid == null && !r.won && r.sim.winner === "B" && r.a.mon && r.a.mon.hp > 0) r.a.mon.hp = 0;
    const A = arenaSide(r.a.c, r.a.mon), B = arenaSide(r.b.c, foeMon || r.b.mon);
    await arena({ title, A, B, sim: r.sim, aLabel: pname(pid) + (r.a.bot ? " (Battlebot)" : ""), bLabel: foeLabel, skip });
    Store.saveSeason(true);
    return r;
}

// ================================================================ 🔍 CAPTURE
export function captureView(pid, loc, { turn, onChange = () => { }, onLeave = null } = {}) {
    if (!turn?.emoWild?.[loc.id]) FT.setWild(pid, null); // a fresh Capture corner: no wild monster on screen yet (a kept one comes back below)
    return lazy(() => {
        const ps = G.S().ps[pid];
        const cfg = captureConfig(loc);
        if (!cfg) return h("p.notice", "이 맵에는 Capture 코너가 없습니다.");
        const skin = captureSkin(loc);
        const wrap = h("div.emo-cap.skin-" + skin);
        turn.emoDoor ||= {};
        const pool = cfg.mons.map(species).filter(Boolean);
        const dex = M.dexOf(pid);
        const doorText = { fee: `🎟️ 입장료 ${fmt(EMO.CAPTURE_FEE)}G`, random: "🚪 랜덤 문 (60% 입장)", free: "🆓 무료 입장" }[cfg.door];
        const head = () => h("div.emo-cap-head",
            h("div", h("h3", `🔍 EmoMon Capture · ${loc.name}`), h("p.muted.small", cfg.themeText), h("div.emo-types", ...cfg.types.slice(0, 8).map(typeChip), cfg.types.length > 8 ? h("small", ` +${cfg.types.length - 8}`) : null)),
            h("div.emo-cap-meta", h("span.emo-door." + cfg.door, doorText), h("small", `몬스터 출현 ${cfg.chance}% · ${pool.length}종`), h("b", `이번 라운드 남은 Capture ${M.findsLeft(pid)} / ${EMO.CAPTURES_PER_ROUND}`)));
        const poolRow = () => h("div.emo-pool", ...pool.sort((a, b) => (a.rarity || 1) - (b.rarity || 1)).map(s => h("div.emo-pool-m" + (dex[s.id] ? "" : ".unseen"), { title: dex[s.id] ? s.name : "???" }, monPic(s, 40, { unseen: !dex[s.id] }), h("small", EMO.STARS(s.rarity)))));
        const stage = h("div.emo-cap-stage");
        const draw = () => {
            const st = turn.emoDoor[loc.id];
            const gateRoll = () => { if (turn.emoDoor[loc.id]) return turn.emoDoor[loc.id] === "in"; const ok = Math.random() < EMO.CAPTURE_RANDOM_OK; turn.emoDoor[loc.id] = ok ? "in" : "no"; if (!ok) G.noteRefuse(pid); Store.saveSeason(); return ok; };
            let gate = null;
            if (!st) gate = cfg.door === "free" ? (turn.emoDoor[loc.id] = "in", null)
                : h("div.emo-gate", h("div.emo-gate-door", "🚪"),
                    cfg.door === "fee" ? [h("p", `희귀한 몬스터가 많은 곳! 입장료 ${fmt(EMO.CAPTURE_FEE)}G (이번 턴 동안 유효)`),
                        h("button.btn.gold.big", { disabled: ps.money < EMO.CAPTURE_FEE, onclick: () => { ps.money -= EMO.CAPTURE_FEE; turn.emoDoor[loc.id] = "in"; Sound.coin(); Store.saveSeason(); onChange(); draw(); } }, `🎟️ ${fmt(EMO.CAPTURE_FEE)}G 내고 입장`)]
                        : [h("p", "입장계기판이 들여보낼지 정합니다 (60%). 거절되면 이번 턴에는 못 들어갑니다."),
                        loc.region === "survival" ? h("button.btn.gold.big", { onclick: () => { gateRoll(); draw(); } }, "🚪 문 두드리기")
                            : entryGauge({ chance: Math.round(EMO.CAPTURE_RANDOM_OK * 100), name: "EmoMon Capture", decide: gateRoll, onDone: () => { onChange(); draw(); } })]);
            else if (st === "no") gate = h("div.emo-gate.no", h("div.emo-gate-door", "🚫"), h("p", "입장이 거절되었습니다. 다음 턴에 다시 와 보세요."));
            if (gate) { put(wrap, head(), poolRow(), gate); return; }
            const left = M.findsLeft(pid);
            if (radarSel && M.bagN(pid, radarSel) <= 0) radarSel = null;
            const radars = EMO_ITEMS.filter(i => i.kind === "radar" && M.bagN(pid, i.id) > 0).map(i => emoItem(i.id));
            const R = radarSel ? emoItem(radarSel) : null;
            const busyOut = left <= 0 || turn.remaining <= 0;
            // 📡 the radar slot: put a radar in → Scan (instead of Find)
            const radarBox = h("div.emo-radar",
                h("button.emo-radar-slot" + (R ? ".on" : ""), { title: R ? "눌러서 레이더 빼기" : "아래에서 레이더를 골라 넣으세요", onclick: () => { radarSel = null; draw(); } },
                    R ? itemIcon(R, 46) : h("span.emo-radar-empty", "📡"), h("small", R ? R.name : "레이더 칸")),
                h("div.emo-radar-info",
                    h("b", "📡 Monster Radar"),
                    R ? h("small", R.boost >= 100 ? "Scan하면 이모몬스터 1마리가 무조건 등장합니다!" : `Scan 출현 확률 ${cfg.chance}% → ${Math.min(100, cfg.chance + R.boost)}% (+${R.boost}%)`)
                        : h("small.muted", radars.length ? "보유한 레이더를 눌러 칸에 넣으면 Scan을 쓸 수 있습니다" : "레이더가 없습니다 (🛒 Monster Shop에서 판매)"),
                    radars.length ? h("div.emo-radar-own", radars.map(it => h("button.emo-radar-pick" + (it.id === radarSel ? ".on" : ""), { title: it.note, onclick: () => { radarSel = it.id === radarSel ? null : it.id; draw(); } }, itemIcon(it, 24), h("small", `${it.name} ×${M.bagN(pid, it.id)}`)))) : null),
                h("button.btn.big.emo-scan-btn" + (R ? ".gold" : ".ghost"), { disabled: !R || busyOut, onclick: doScan }, "📡 Scan!"));
            put(wrap, head(), poolRow(),
                h("div.emo-cap-find",
                    h("button.btn.gold.huge.emo-find-btn", { disabled: busyOut, onclick: doFind }, left > 0 ? "🔍 Find!" : "이번 라운드 Capture를 모두 썼습니다 (다음 라운드에 3회 충전)"),
                    h("small.muted", "몬스터 · EmoMon Battler · 골드 · 아이템이 나올 수 있습니다")),
                radarBox,
                stage, h("p.muted.small", "🛒 볼 · 약 · 무기 · 특성 · 레이더는 🛒 Monster Shop 코너가 있는 맵에서 살 수 있습니다."));
        };
        let radarSel = null;
        // 📡 Scan: the radar sweeps, then a monster shows up — or the radar fails (nothing else)
        async function doScan(e) {
            const R = emoItem(radarSel);
            if (!R || M.bagN(pid, R.id) <= 0) return;
            if (!(await confirmBox(`${R.name}을(를) 사용해 Scan할까요?\n레이더 1개와 이번 라운드 Capture 1회를 사용합니다.`, "📡 Scan", "취소"))) return;
            const done = Activity.hold();
            wrap.querySelectorAll(".emo-cap-find button, .emo-radar button").forEach(b => b.disabled = true);
            const blips = Array.from({ length: 6 }, (_, i) => h("i.emo-scan-blip", { style: { "--x": (15 + Math.random() * 70) + "%", "--y": (15 + Math.random() * 70) + "%", "--d": (0.3 + i * 0.35) + "s" } }));
            put(stage, h("div.emo-scan", h("div.emo-scan-screen", h("div.emo-scan-ring.r1"), h("div.emo-scan-ring.r2"), h("div.emo-scan-ring.r3"), h("div.emo-scan-sweep"), ...blips), h("b.emo-scan-txt", `📡 ${R.name} 스캔 중…`)));
            for (let i = 0; i < 6; i++) { Sound.tick(); await sleep(420); }
            const r = M.find(pid, loc.id, { radar: R.id });
            radarSel = null;
            done();
            if (!r || r.kind === "noradar") { draw(); return; }
            onChange();
            if (r.kind === "monster") {
                Sound.bonus();
                toast(`📡 '${R.name}'를 통해서 이모몬스터가 출현했습니다!`, "ok", 3500);
                return encounter(r.mon, h("p.emo-radar-ok", `📡 '${R.name}'를 통해서 이모몬스터가 출현했습니다!`));
            }
            draw();
            Sound.miss();
            put(stage, h("div.emo-found.emo-radar-fail", itemIcon(R, 56), h("b", `${R.name}에 실패했습니다.`)));
        }
        async function doFind(e) {
            const done = Activity.hold();
            e.target.disabled = true;
            put(stage, h("div.emo-search", h("span", "🌿"), h("span", "🔍"), h("span", "🌿")));
            Sound.whoosh(); await sleep(1100);
            const r = M.find(pid, loc.id);
            done();
            if (!r) { draw(); return; }
            onChange();
            if (r.kind === "monster") return encounter(r.mon);
            if (r.kind === "battler") return battler(r.mon);
            draw();
            if (r.kind === "gold") { Sound.coin(); put(stage, h("div.emo-found", h("div.big", "💰"), h("b", `${fmt(r.gold)} G 발견!`))); }
            else if (r.kind === "item") { Sound.bonus(); put(stage, h("div.emo-found", itemIcon(r.item, 64), h("b", `${r.item.name} 획득!`))); }
            else { Sound.miss(); put(stage, h("div.emo-found", h("div.big", "🍃"), h("b", "아무것도 없었다…"))); }
        }
        // wild monster: throw balls / run
        const forget = () => { if (turn.emoWild) delete turn.emoWild[loc.id]; Store.saveSeason(); };
        function encounter(wild, lead = null) {
            (turn.emoWild ||= {})[loc.id] = wild; // 🐾 stays on screen when the player leaves the tab and comes back
            Store.saveSeason();
            draw();
            const s = species(wild.sid);
            const msg = h("p.emo-enc-msg", `야생의 ${s.name}이(가) 나타났다!`);
            const box = h("div.emo-enc", lead, h("div.emo-enc-mon", monPic(s, 150, { anim: true })),
                h("div.emo-enc-info", h("h3", h("span.emo-name"), " ", stars(s.rarity)), h("div.emo-letters"), h("div", ...typesOfSpecies(s).map(typeChip)), h("small.muted", `성격: ${wild.nature}`), msg, h("div.emo-balls"), h("div.row")));
            put(stage, box);
            Sound.boom();
            // 🔤 the name: letters the player holds a 알파벳권 / 카드 for are lit · '제출' (before the first ball) adds +2% each (≤ +30%)
            const letters = () => {
                const mt = M.letterMatch(pid, wild), used = wild.letterBoost > 0;
                put(box.querySelector(".emo-name"), ...mt.letters.map(x => h("span.emo-nl" + (!used && x.have ? ".have" : ""), x.ch)));
                const lb = box.querySelector(".emo-letters");
                if (used) put(lb, h("span.emo-letter-on", `🔤 알파벳권 / 카드 사용 — 포획 확률 +${wild.letterBoost}% 적용 중`));
                else if (!mt.n) put(lb);
                else if (wild.thrown) put(lb, h("small.muted", `🔤 알파벳권 / 카드 (${mt.boost}%) — 볼을 던진 뒤에는 제출할 수 없습니다`));
                else put(lb, h("button.btn.small.emo-letter-btn", { onclick: () => {
                    const r = M.useLetters(pid, wild);
                    if (!r.ok) return toast(r.why, "warn");
                    Sound.bonus(); toast(`🔤 ${r.used.join(" · ")} 제출! 모든 볼의 포획 확률 +${r.boost}%`, "ok", 3000);
                    balls(); onChange?.();
                } }, `🔤 알파벳권/카드를 사용해 확률 증가시키기 (${mt.boost}%)`), h("small.muted", ` · 해당 알파벳권/카드 모두 제출 · 볼을 던지기 전에만`));
            };
            const balls = () => {
                const own = EMO_ITEMS.filter(b => b.kind === "ball" && M.bagN(pid, b.id) > 0);
                letters();
                const full = M.mons(pid).length >= emoSlots(pid);
                put(box.querySelector(".emo-balls"), ...(own.length ? own.map(b => h("button.emo-ball", { onclick: () => throwIt(b) }, itemIcon(b, 30), h("b", b.name), h("small", `×${M.bagN(pid, b.id)} · ${M.catchChance(wild.sid, b.id, wild)}%`))) : [h("p.notice.warn.small", "볼이 없습니다! 🛒 Monster Shop 코너가 있는 맵에서 볼을 사세요.")]),
                    full ? h("p.notice.warn.small", `몬스터가 이미 ${emoSlots(pid)}마리입니다 — 잡으면 몬스터 Release 권으로 1마리를 놓아 주어야 데려올 수 있습니다.`) : null);
                // 🃏 the wild monster is on screen with balls in the bag → the tarot can be asked about it (game/fortune.js)
                FT.setWild(pid, wild, () => { const mine = EMO_ITEMS.filter(b => b.kind === "ball" && M.bagN(pid, b.id) > 0); return { balls: mine.reduce((a, b) => a + M.bagN(pid, b.id), 0), best: Math.max(0, ...mine.map(b => M.catchChance(wild.sid, b.id, wild))) }; });
                const ps = G.S().ps[pid];
                put(box.querySelector(".row"), h("button.btn.ghost", { onclick: () => { forget(); FT.setWild(pid, null); toast("🏃 도망쳤습니다", "info"); if (onLeave) onLeave(); else draw(); } }, "🏃 도망가기"),
                    ps?.items?.tarot_card > 0 && !FT.tarotUsed(pid) && own.length ? h("button.btn.ghost", { title: "이 이모몬스터를 잡을 수 있을지 타로카드로 물어봅니다", onclick: () => tarotModal(pid, onChange) }, "🃏 타로카드로 점치기") : null);
            };
            async function throwIt(b) {
                const done = Activity.hold();
                box.querySelectorAll("button").forEach(x => x.disabled = true);
                const r = M.throwBall(pid, wild, b.id);
                if (!r.ok) { done(); toast(r.why, "warn"); balls(); return; }
                msg.textContent = `${b.name}을(를) 던졌다! (${r.chance}%)`;
                const fly = h("div.emo-ball-fly", itemIcon(b, 40));
                box.append(fly); Sound.whoosh(); await sleep(700);
                box.querySelector(".emo-enc-mon").classList.add("shaking"); Sound.tick(); await sleep(450); Sound.tick(); await sleep(450); Sound.tick(); await sleep(450);
                fly.remove(); box.querySelector(".emo-enc-mon").classList.remove("shaking");
                done();
                if (r.caught) {
                    Sound.fanfare(); confetti(60);
                    msg.textContent = `🎉 ${s.name} 포획 성공!`;
                    forget(); FT.setWild(pid, null);
                    await keep(wild);
                    draw(); onChange();
                    return;
                }
                Sound.lose();
                if (Math.random() < 0.3) { forget(); FT.setWild(pid, null); msg.textContent = `💨 ${s.name}이(가) 도망쳤다…`; put(box.querySelector(".emo-balls"), ); put(box.querySelector(".row"), h("button.btn.gold", { onclick: () => { put(stage); draw(); } }, "확인")); return; }
                msg.textContent = `볼에서 빠져나왔다! 다시 던져 보세요.`;
                balls();
            }
            balls();
        }
        // a caught monster joins the party (full party → release one with a delete ticket, or let it go)
        async function keep(mon) {
            while (M.mons(pid).length >= emoSlots(pid)) {
                const choice = await new Promise(res => {
                    const pm = modal(h("div.emo-pick",
                        h("p", `몬스터는 최대 ${emoSlots(pid)}마리입니다. 몬스터 Release 권(보유 ${M.bagN(pid, "EMO_MON_DEL")}장)으로 1마리를 놓아 주거나, 새로 잡은 몬스터를 놓아 주세요.`),
                        ...M.mons(pid).map(m => h("button.emo-pick-mon", { disabled: M.bagN(pid, "EMO_MON_DEL") <= 0, onclick: () => { pm.close(); res(m.uid); } }, monPic(M.sp(m), 40), ` ${M.sp(m).name} 놓아 주기`)),
                        M.bagN(pid, "EMO_MON_DEL") <= 0 ? h("p.notice.warn.small", `몬스터 Release 권이 없습니다 (🛒 Monster Shop ${EMO.RELEASE_PTS}P)`) : null,
                        h("button.btn.ghost", { onclick: () => { pm.close(); res(null); } }, `새로 잡은 ${species(mon.sid).name}을(를) 놓아 주기`)), { title: "🐾 자리가 없습니다", closable: false, cls: "emo-modal" });
                });
                if (!choice) { toast("새 몬스터를 놓아 주었습니다", "info"); return false; }
                M.release(pid, choice);
            }
            M.addMon(pid, mon);
            RV.noteCatch(pid, M.typesOf(mon)); // 🔄 capture mission (caught monsters are kept after the revival)
            toast(`🐾 ${species(mon.sid).name}이(가) 동료가 되었습니다!`, "ok", 3000);
            return true;
        }
        // EmoMon Battler fight
        async function battler(foe) {
            draw();
            const s = species(foe.sid), me = M.fighterOf(pid);
            const go = await new Promise(res => {
                const pm = modal(h("div", h("div.emo-vs-pre",
                    h("div.center", me ? monPic(M.sp(me), 100, { anim: true }) : monPic(species(EMO.BOT_ID), 100), h("b", me ? M.sp(me).name : "EmoMon Battlebot"), h("small.muted", me ? "⚔ 내 배틀 몬스터" : "몬스터가 없어 Battlebot 출전 (명중 30%)")),
                    h("div.emo-vs", "VS"),
                    h("div.center", monPic(s, 100, { anim: true, flip: true }), h("b", s.name, " ", stars(s.rarity)), h("small.muted", `🧬 ${M.traitRows(foe)[0]?.name || "—"} · ⚔ ${M.weaponRows(foe).map(w => w.name).join(", ") || "기본 공격"}`))),
                    h("p.center.small", "이기면 1,000~10,000G 또는 1~10P · 지면 몬스터의 HP · 질병 · 상태이상이 그대로 남습니다"),
                    h("div.row.center", h("button.btn.gold.big", { onclick: () => { pm.close(); res(true); } }, "⚔ 배틀!"))), { title: `⚔ ${foe.trainer}이(가) 승부를 걸어왔다!`, closable: false, cls: "emo-modal" });
            });
            if (!go) return;
            const r = await emoFight(pid, { mon: foe }, { title: `⚔ ${foe.trainer}`, foeLabel: foe.trainer });
            G.noteBattler(pid, !!r.won);
            if (r.won) {
                const rw = M.battlerReward(pid);
                Store.saveSeason(true);
                Sound.cash(); confetti(50, ["🏆", "🪙", "✨"]);
                G.log(`⚔ ${pname(pid)} EmoMon Battler 승리 (${rw.gold ? fmt(rw.gold) + "G" : rw.pts + "P"})`);
                onChange();
                const ps2 = G.S().ps[pid];
                const pm = modal(h("div.emo-reward",
                    h("div.emo-reward-ico", "🏆"),
                    h("h3", `${foe.trainer}에게 승리!`),
                    h("div.emo-reward-amt", rw.gold ? `+${fmt(rw.gold)} G` : `+${rw.pts} P`),
                    h("p.muted", `배틀 승리 보상을 받았습니다 · 지금 보유 ${fmt(ps2.money)} G · ${ps2.points} P`),
                    h("div.row.center", h("button.btn.gold.big", { onclick: () => pm.close() }, "확인"))), { title: "⚔ 배틀 승리 보상", cls: "emo-modal" });
                await pm.closed;
            } else {
                toast(r.a.bot ? "💥 패배…" : `💥 패배… ${M.sp(r.a.mon)?.name}의 HP ${M.hpOf(r.a.mon)} — 병원이나 약으로 회복하세요`, "warn", 4000);
                G.log(`⚔ ${pname(pid)} EmoMon Battler에게 패배`);
            }
            onChange(); draw();
        }
        draw();
        if (turn.emoWild?.[loc.id]) encounter(turn.emoWild[loc.id], h("p.muted.small", "🐾 아까 만난 이모몬스터가 아직 기다리고 있습니다"));
        return wrap;
    });
}
function seededPick(key) {
    let x = 0; for (const c of key) x = (x * 31 + c.charCodeAt(0)) >>> 0;
    const r = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
    return (list, n) => { const a = [...list]; const out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
}

// ================================================================ 🏥 HOSPITAL
export function hospitalView(pid, { onChange = () => { } } = {}) {
    return lazy(() => {
        const ps = G.S().ps[pid];
        const wrap = h("div.emo-hosp");
        const draw = () => {
            const list = M.mons(pid), used = M.hospitalUsed(pid), left = M.hospitalLeft(pid);
            const hurt = list.filter(m => M.hpOf(m) < M.maxHp(m) || m.diseases?.length || M.weaponRows(m).some(w => M.ppLeft(m, w) < M.ppMax(w)));
            put(wrap,
                h("div.emo-hosp-head", h("div.big", "🏥"), h("div", h("h3", "Monster Hospital"), h("p.muted.small", `시즌당 ${M.HOSPITAL_PER_SEASON}번 (남은 횟수 ${left}) · ${fmt(EMO.HOSPITAL_FEE)}G · 모든 몬스터의 HP · 무기 PP를 가득 채우고 질병 · 상태이상을 모두 치료합니다`))),
                h("div.emo-hosp-list", list.length ? list.map(m => h("div.emo-hosp-m", monPic(M.sp(m), 56), h("b", M.sp(m).name), h("small", `❤ ${M.hpOf(m)} / ${M.maxHp(m)}`), ...(m.diseases || []).map(d => h("small.emo-dis", d)))) : h("p.muted", "몬스터가 없습니다")),
                h("div.row.center", h("button.btn.gold.big", { disabled: used || !list.length || ps.money < EMO.HOSPITAL_FEE, onclick: async () => {
                    if (!hurt.length && !(await confirmBox("다친 몬스터가 없습니다. 그래도 치료할까요?"))) return;
                    const r = M.hospital(pid);
                    if (!r.ok) return toast(r.why, "warn");
                    Sound.bonus(); wrap.classList.add("healing"); setTimeout(() => wrap.classList.remove("healing"), 1500);
                    toast("💚 모든 몬스터가 건강해졌습니다!", "ok"); onChange(); draw();
                } }, used ? "이번 시즌 이용 횟수를 모두 썼습니다" : `💚 전원 치료 (${fmt(EMO.HOSPITAL_FEE)}G)`)));
        };
        draw();
        return wrap;
    });
}

// ================================================================ 🧪 LAB
// ✨ evolution show: the monster flickers with "?" and smoke, the blurred new form shows through,
// faster and faster … then the evolved monster (to = null → the evolution failed)
export async function evolutionShow(from, to) {
    const pic = s => h("div.evs-face", monPic(s, 150));
    const a = pic(from), q = h("div.evs-face.q", h("b", "?")), b = to ? h("div.evs-face.blur", monPic(to, 150)) : h("div.evs-face.q", h("b", "?"));
    const stage = h("div.evs-stage", h("div.evs-smoke", ...Array.from({ length: 10 }, (_, i) => h("i", { style: { "--i": i } }, "💨"))), a, q, b);
    const text = h("div.evs-text", `${from?.name || "?"}의 몸에서 이상한 빛이 새어 나온다…`);
    const btn = h("button.btn.gold.big", { style: { visibility: "hidden" } }, "확인");
    const box = h("div.evs", h("div.evs-rays"), stage, text, h("div.row.center", btn));
    const mm = modal(box, { title: "🧪 진화 중…", closable: false, cls: "emo-modal evs-modal" });
    const faces = [a, q, b];
    const lines = ["무언가가 꿈틀거린다…", "연기가 피어오른다! 💨", "형태가 바뀌고 있다…!", "과연 어떤 모습이 될까…?", "빛이 점점 강해진다!!"];
    let gap = 520;
    for (let k = 0; k < 16; k++) {
        faces.forEach((f, i) => f.classList.toggle("on", i === k % 3));
        if (k % 3 === 0) text.textContent = lines[Math.floor(k / 3) % lines.length];
        k % 3 === 2 ? Sound.heartbeat() : Sound.tease();
        await sleep(gap);
        gap = Math.max(110, gap * 0.86);
    }
    box.classList.add("flash");
    Sound.boom();
    await sleep(500);
    faces.forEach(f => f.classList.remove("on"));
    if (to) {
        stage.replaceChildren(h("div.evs-face.on.final", monPic(to, 170, { anim: true })));
        text.replaceChildren(h("h3", `✨ ${from?.name} → ${to.name}!`), h("div", ...typesOfSpecies(to).map(typeChip)));
        mm.box.querySelector(".modal-title").firstChild.textContent = "✨ 진화 성공!";
        Sound.fanfare(); confetti(90, ["✨", "⭐", "🧬"]);
    } else {
        stage.replaceChildren(h("div.evs-face.on.fail", monPic(from, 150)), h("div.evs-smoke.done", ...Array.from({ length: 6 }, (_, i) => h("i", { style: { "--i": i } }, "💨"))));
        text.replaceChildren(h("h3", "💥 진화 실패…"), h("p.muted", "재료는 사라졌습니다"));
        mm.box.querySelector(".modal-title").firstChild.textContent = "💥 진화 실패";
        Sound.lose();
    }
    box.classList.remove("flash");
    btn.style.visibility = "visible";
    await new Promise(r => btn.onclick = r);
    mm.close();
}

export function labView(pid, { loc = null, onChange = () => { } } = {}) {
    return lazy(() => {
        const ps = G.S().ps[pid];
        const wrap = h("div.emo-lab");
        let tab = "evo", expMon = null;
        const draw = () => {
            const tabs = [["evo", "✨ 진화"], ["mix", "⚗️ 조합"], ["exp", "🔬 실험실"], ["shop", "🛒 LAB 상점"]];
            put(wrap, h("div.emo-lab-head", h("div.big", "🧪"), h("div", h("h3", "Monster Lab"), h("p.muted.small", `진화 아이템으로 몬스터를 진화시키고 (진화 비용 ${EMO.EVOLVE_PTS}P), 재료를 섞어 Breaker를 만들고, 🔬 실험실에서 몬스터를 바꿉니다`))),
                h("div.bk-tabs", tabs.map(([k, l]) => h("button.bk-tab" + (k === tab ? ".on" : ""), { onclick: () => { tab = k; draw(); } }, l))),
                tab === "evo" ? h("div", evoTab(), labSpecials()) : tab === "mix" ? mixTab() : tab === "exp" ? expTab() : shopTab());
        };
        const need = id => { const it = emoItem(id); return h("span.emo-need" + (M.bagN(pid, id) > 0 ? ".ok" : ""), itemIcon(it, 18), ` ${it?.name || id} (${M.bagN(pid, id)})`); };
        // 🔬 Gamblers special evolutions (#154 · #161 branch · #162 · #164 · fusions #200 / #217)
        function labSpecials() {
            const opts = M.labEvoOptions(pid);
            if (!opts.length) return null;
            return h("div.emo-lab-special", h("h4", "🔬 특수 진화 · 합체"), ...opts.map(labRow));
        }
        function labRow(o) {
            return h("div.emo-evo-row", h("div", h("b", o.r.text), h("div.small", o.r.item ? need(o.r.item) : h("span.emo-need.ok", "아이템 필요 없음"), o.missing.length ? h("small.muted", ` · 필요한 몬스터: ${o.missing.map(i => `#${i} ${species(i)?.name || ""}`).join(", ")}`) : null)),
                    h("button.btn.gold", { disabled: !o.ok, onclick: async () => {
                        if (!(await confirmBox(`${o.r.text}
${o.r.item ? `${emoItem(o.r.item)?.name || o.r.item} 1개가 사용됩니다. ` : ""}진행할까요?`, "진화", "취소"))) return;
                        const from = species(o.r.from ?? o.r.fuse?.[0]);
                        const r = M.labEvolve(pid, o.r.id);
                        if (!r.ok) return toast(r.why, "warn", 3500);
                        const done = Activity.hold();
                        await evolutionShow(from, r.failed ? null : (r.to?.id != null ? r.to : species(r.to)));
                        done();
                        onChange(); draw();
                    } }, o.r.fuse ? "🧬 합체!" : "🔬 진화!"));
        }
        function evoTab() {
            const list = M.mons(pid);
            if (!list.length) return h("p.muted", "몬스터가 없습니다");
            return h("div.emo-evo-list", ...list.map(m => {
                const opts = M.evoOptions(pid, m), dex = M.dexOf(pid);
                return h("div.emo-evo-m", h("div.emo-evo-from", monPic(M.sp(m), 64), h("b", M.sp(m).name)),
                    opts.length ? h("div.emo-evo-opts", ...opts.map(o => h("div.emo-evo-opt",
                        h("span.emo-arrow", "→"), dex[o.to.id] ? monPic(o.to, 54) : h("div.emo-q", "??"), h("b", dex[o.to.id] ? o.to.name : "??"),
                        evoNeeds(o),
                        o.special ? h("div", h("span.emo-special", "🔬 특수 진화"), h("small.muted", " 실험실에서만 진화합니다")) : h("button.btn.gold", { disabled: !o.ok, onclick: () => doEvolve(m, o) }, "✨ 진화!")))) : h("p.muted.small", M.evolvedMon(m) && !opts.length ? "최종 진화형입니다" : "진화하지 않는 몬스터입니다"));
            }));
        }
        // what an evolution needs, each ✅ / ❌
        const evoNeeds = o => h("div.emo-needs", ...o.need.map(need), ...o.missing.map(id => h("span.emo-need.bad", `❌ ${id} (게임에 없는 아이템)`)),
            o.gold ? h("span.emo-need" + (ps.money >= o.gold ? ".ok" : ""), `💰 ${fmt(o.gold)}G`) : null,
            h("span.emo-need" + (ps.points >= o.pts ? ".ok" : ""), `💎 ${o.pts}P`),
            o.e.required_weapon_id ? h("span.emo-need" + (o.wNeed ? ".ok" : ""), `⚔ ${cat().weapon[o.e.required_weapon_id]?.name || "무기"} 필요`) : null,
            h("small", `성공 ${o.chance}%`));
        async function doEvolve(m, o) {
            if (!(await confirmBox(`${M.sp(m).name}을(를) ${o.special ? "특수 " : ""}진화시킬까요?\n진화 아이템과 ${o.pts}P${o.gold ? `, ${fmt(o.gold)}G` : ""}가 사용됩니다 (성공 ${o.chance}%).`, "진화", "취소"))) return;
            const done = Activity.hold();
            const from = M.sp(m);
            const r = M.evolve(pid, m.uid, o.e.id, { special: o.special }); // decided first — the show can't lose anything
            if (!r.ok) { done(); return toast(r.why, "warn"); }
            await evolutionShow(from, r.failed ? null : r.to);
            done();
            onChange(); draw();
        }
        function mixTab() {
            const recipes = labRecipes();
            if (!recipes.length) return h("p.muted", "조합법이 없습니다");
            return h("div", h("p.muted.small", "속성 · 무기 · 특성 · Nature Breaker와 Banana Smoothie는 상점에서 팔지 않고 여기 조합으로만 얻습니다. 재료는 🛒 LAB 상점에서 삽니다."),
                h("div.emo-list", ...recipes.map(r => {
                    const out = emoItem(r.result_item_id);
                    return h("div.emo-row.mix", itemIcon(out, 34), h("div", h("b", out?.name || r.name), out?.note ? h("div.small.muted", out.note) : null,
                        h("div.emo-needs", ...(r.ingredients || []).map(x => h("span.emo-need" + (M.bagN(pid, x.id) >= (x.qty || 1) ? ".ok" : ""), itemIcon(emoItem(x.id), 18), ` ${emoItem(x.id)?.name || x.id} ${M.bagN(pid, x.id)}/${x.qty || 1}`)),
                            r.gold ? h("span.emo-need" + (ps.money >= r.gold ? ".ok" : ""), `💰 ${fmt(r.gold)}G`) : null,
                            r.pts ? h("span.emo-need" + (ps.points >= r.pts ? ".ok" : ""), `💎 ${fmt(r.pts)}P`) : null)),
                        h("button.btn.gold", { disabled: !M.canMix(pid, r), onclick: async () => {
                            if (!(await confirmBox(`${out?.name || r.name}을(를) 조합할까요?\n재료와 ${priceLabel({ gold: r.gold, pts: r.pts })}이(가) 사용됩니다.`, "조합", "취소"))) return;
                            const x = M.mix(pid, r); if (!x.ok) return toast(x.why, "warn"); Sound.bonus(); toast(`⚗️ ${out?.name || r.name} 완성!`, "ok"); onChange(); draw();
                        } }, "⚗️ 조합"));
                })));
        }
        // ---------------- 🔬 실험실: nature · weapon · type · trait · special evolution
        function expTab() {
            const list = M.mons(pid);
            if (!list.length) return h("p.muted", "몬스터가 없습니다");
            const m = list.find(x => x.uid === expMon) || list[0];
            expMon = m.uid;
            const s = M.sp(m);
            const X = EMO.EXP;
            const cost = k => h("div.emo-needs", X[k].item ? need(X[k].item) : null,
                X[k].gold ? h("span.emo-need" + (ps.money >= X[k].gold ? ".ok" : ""), `💰 ${fmt(X[k].gold)}G`) : null,
                X[k].pts ? h("span.emo-need" + (ps.points >= X[k].pts ? ".ok" : ""), `💎 ${fmt(X[k].pts)}P`) : null);
            const ready = k => M.expCheck(pid, k).ok;
            const done = (r, msg) => { if (!r.ok) { toast(r.why, "warn", 3500); return false; } Sound.fanfare(); confetti(40); toast(msg, "ok", 3500); onChange(); draw(); return true; };
            // nature
            const natureCard = h("div.emo-exp", h("h4", "🎭 성격 바꾸기"), h("p.small.muted", `지금 성격: ${natureTxt(m.nature)} → 다른 성격 하나로 랜덤 변경`), cost("nature"),
                h("button.btn.gold", { disabled: !ready("nature"), onclick: async () => {
                    if (!(await confirmBox(`${s.name}의 성격을 랜덤으로 바꿀까요?\nNature Breaker 1개와 ${fmt(X.nature.gold)}G가 사용됩니다.`, "바꾸기", "취소"))) return;
                    const r = M.changeNature(pid, m.uid); done(r, r.ok ? `🎭 성격 변경: ${r.from} → ${r.to}` : "");
                } }, "🎭 성격 바꾸기"));
            // weapon: owned weapons this monster can't learn
            const wOpts = Object.entries(M.emo(pid).wbag).filter(([, n]) => n > 0).map(([id]) => cat().weapon[id]).filter(w => w && !M.canLearn(m, w) && !m.weapons.includes(w.id));
            const wSel = h("select", wOpts.length ? wOpts.map(w => h("option", { value: w.id }, `${w.name} (${w.attribute})`)) : h("option", { value: "" }, "가방에 못 배우는 무기가 없습니다"));
            const weaponCard = h("div.emo-exp", h("h4", "⚔ 못 배우는 무기 가르치기"), h("p.small.muted", `가방(🛒 Monster Shop에서 산 무기) 속 무기 중 ${s.name}이(가) 원래 못 배우는 무기를 가르칩니다 (무기 ${m.weapons.length}/${EMO.MAX_WEAPONS})`), wSel, cost("weapon"),
                h("button.btn.gold", { disabled: !wOpts.length || !ready("weapon") || m.weapons.length >= EMO.MAX_WEAPONS, onclick: async () => {
                    const w = cat().weapon[wSel.value]; if (!w) return;
                    if (!(await confirmBox(`${s.name}에게 ${w.name}을(를) 가르칠까요?\n무기 Breaker 1개와 ${fmt(X.weapon.gold)}G가 사용됩니다.`, "가르치기", "취소"))) return;
                    done(M.learnWeapon(pid, m.uid, w.id, { breaker: true }), `⚔ ${w.name} 습득!`);
                } }, "⚔ 가르치기"));
            // type: change one / add one
            const cur = M.typesOf(m);
            const tNew = h("select", E.types.filter(t => !cur.includes(t)).map(t => h("option", { value: t }, t)));
            const tFrom = h("select", cur.map(t => h("option", { value: t }, t)));
            const typeAct = async (add) => {
                const txt = add ? `${tNew.value} 속성을 추가` : `${tFrom.value} → ${tNew.value}(으)로 변경`;
                if (!(await confirmBox(`${s.name}: ${txt}할까요?\n속성 Breaker 1개와 ${fmt(X.type.gold)}G가 사용됩니다.`, "진행", "취소"))) return;
                done(M.changeTypes(pid, m.uid, add ? { add: tNew.value } : { from: tFrom.value, to: tNew.value }), `🔷 속성: ${add ? "추가" : "변경"} 완료!`);
            };
            const typeCard = h("div.emo-exp", h("h4", "🔷 속성 바꾸기 / 배우기"), h("div", h("small.muted", "지금 속성: "), ...cur.map(typeChip), h("small.muted", ` (최대 ${EMO.MAX_TYPES}개)`)),
                h("div.row", h("span.small", "새 속성"), tNew), cost("type"),
                h("div.row", h("button.btn.gold", { disabled: !ready("type") || cur.length >= EMO.MAX_TYPES, onclick: () => typeAct(true) }, "➕ 속성 배우기"),
                    tFrom, h("button.btn.gold", { disabled: !ready("type"), onclick: () => typeAct(false) }, "🔁 이 속성을 바꾸기")));
            // trait: learn (any trait from the bag) / change one
            const tOpts = Object.entries(M.emo(pid).tbag).filter(([, n]) => n > 0).map(([id]) => cat().trait[id]).filter(t => t && !m.traits.includes(t.id));
            const trSel = h("select", tOpts.length ? tOpts.map(t => h("option", { value: t.id }, `${t.name} ${EMO.STARS(t.rarity)}`)) : h("option", { value: "" }, "가방에 특성이 없습니다"));
            const trOld = h("select", M.traitRows(m).map(t => h("option", { value: t.id }, t.name)));
            const traitAct = async (replace) => {
                const t = cat().trait[trSel.value]; if (!t) return;
                if (!(await confirmBox(`${s.name}: ${replace ? `${cat().trait[trOld.value]?.name} → ${t.name}(으)로 바꾸기` : `${t.name} 배우기`}\n특성 Breaker 1개와 ${fmt(X.trait.pts)}P가 사용됩니다.`, "진행", "취소"))) return;
                done(M.learnTrait(pid, m.uid, t.id, { replace: replace ? cat().trait[trOld.value]?.id : null, exp: true }), `🧬 ${t.name} 특성 습득!`);
            };
            const traitCard = h("div.emo-exp", h("h4", "🧬 특성 바꾸기 / 배우기"), h("p.small.muted", `지금 특성: ${M.traitRows(m).map(t => t.name).join(", ") || "없음"} (${m.traits.length}/${EMO.MAX_TRAITS}) · 못 배우는 특성도 가능`), trSel, cost("trait"),
                h("div.row", h("button.btn.gold", { disabled: !tOpts.length || !ready("trait") || m.traits.length >= EMO.MAX_TRAITS, onclick: () => traitAct(false) }, "➕ 특성 배우기"),
                    m.traits.length ? [trOld, h("button.btn.gold", { disabled: !tOpts.length || !ready("trait"), onclick: () => traitAct(true) }, "🔁 이 특성을 바꾸기")] : null));
            // special evolution
            const sp = M.evoOptions(pid, m).filter(o => o.special), dex = M.dexOf(pid);
            // 🧬 Gamblers Lab evolutions / fusions this monster takes part in (Elementy → Akasha, Prisma-Arch → ROYGBIV, Malmaggot → Beelzebaphomet)
            const labOpts = M.labEvoOptions(pid).filter(o => o.r.fuse ? o.r.fuse.includes(+m.sid) : o.r.from === +m.sid);
            const specialCard = h("div.emo-exp", h("h4", "🌟 몬스터 특수 진화"), h("p.small.muted", `특수한 몬스터는 이 코너에서만 진화합니다 (${fmt(X.special.pts)}P + 진화 조건)`),
                sp.length ? sp.map(o => h("div.emo-evo-opt", h("span.emo-arrow", "→"), dex[o.to.id] ? monPic(o.to, 48) : h("div.emo-q", "??"), h("b", dex[o.to.id] ? o.to.name : "??"), evoNeeds(o),
                    h("button.btn.gold", { disabled: !o.ok, onclick: () => doEvolve(m, o) }, "🌟 특수 진화!"))) : null,
                labOpts.map(labRow),
                !sp.length && !labOpts.length ? h("small.muted", `${s.name}은(는) 특수 진화가 없습니다`) : null);
            return h("div",
                h("p.muted.small", "🔬 실험실: 각 실험에는 ⚗️ 조합으로 만든 Breaker가 필요합니다. 실험할 몬스터를 고르세요."),
                h("div.emo-exp-mons", ...list.map(x => h("button.emo-exp-mon" + (x.uid === m.uid ? ".on" : ""), { onclick: () => { expMon = x.uid; draw(); } }, monPic(M.sp(x), 36), h("b", M.sp(x).name)))),
                h("div.emo-exp-grid", natureCard, weaponCard, typeCard, traitCard, specialCard));
        }
        // ---------------- 🛒 LAB 상점: this map's own stock, 3 purchases per season (all Labs together)
        function shopTab() {
            const st = labStock(loc?.id);
            const goods = st.items.map(emoItem).filter(Boolean);
            const left = M.labBuysLeft(pid);
            const priceOf = it => stockPrice(loc?.id, "lab", "i:" + it.id, { gold: it.gold || 0, pts: it.pts || 0 });
            const group = (title, list) => list.length ? [h("h4", title), h("div.emo-buy-grid", ...list.map(it => buyLine(ps, it, priceOf(it),
                () => buyFlow(pid, it.name, priceOf(it), "lab", () => M.giveItem(pid, it.id)).then(ok => { if (ok) { onChange(); draw(); } }), left <= 0, M.bagN(pid, it.id))))] : [];
            if (!goods.length) return h("p.muted", "이 Lab의 상점은 지금 파는 물건이 없습니다.");
            return h("div",
                h("div.row", h("span.emo-limit" + (left <= 0 ? ".out" : ""), `이번 시즌 남은 구매 ${left} / ${EMO.LAB_BUYS}회`), h("small.muted", " (모든 Lab 상점 합산 · Breaker와 Banana Smoothie는 ⚗️ 조합으로만)")),
                ...group("🔮 Orb (진화)", goods.filter(i => i.kind === "evo" && i.orb)),
                ...group("✨ 기타 진화 아이템", goods.filter(i => i.kind === "evo" && !i.orb)),
                ...group("🧱 재료", goods.filter(i => i.kind === "material")),
                ...group("🎒 기타", goods.filter(i => !["evo", "material"].includes(i.kind))));
        }
        draw();
        return wrap;
    });
}

// ================================================================ 📖 DEX tab + sidebar party
export const emoDexTab = pid => lazy(() => dexView(pid));
export function emoPartySide(pid, onChange) {
    return lazy(() => partyPanel(pid, { onChange }));
}
export { monDetail };

// ================================================================ ⚔ EmoMon battle mission (two players' battle monsters)
export function emoBattleStage(a, b, onDone, { title, sub }) {
    return lazy(() => {
        const card = pid => {
            const m = M.fighterOf(pid), s = m ? M.sp(m) : species(EMO.BOT_ID);
            return h("div.emo-bm-side", h("b.emo-bm-name", pname(pid)), monPic(s, 130, { anim: true, flip: pid === b }),
                h("div", h("b", m ? s.name : "EmoMon Battlebot"), " ", m ? stars(s.rarity) : null),
                m ? h("div", ...M.typesOf(m).map(typeChip)) : h("small.muted", "몬스터가 없어 Battlebot 출전 (명중 30%)"),
                m ? h("small", `❤ ${M.hpOf(m)} / ${M.maxHp(m)} · ⚔ ${m.weapons.length} · 🧬 ${m.traits.length}`) : null);
        };
        let busy = false;
        const btn = h("button.btn.gold.huge", { onclick: async () => {
            if (busy) return; busy = true; btn.disabled = true;
            const r = await emoFight(a, { pid: b }, { title, foeLabel: pname(b) });
            // everyone in the season saw both monsters
            for (const pid of G.S().roster) { if (r.a.mon) M.seen(pid, r.a.mon.sid, "pvp"); if (r.b.mon) M.seen(pid, r.b.mon.sid, "pvp"); }
            let winner = r.sim.winner === "A" ? a : r.sim.winner === "B" ? b : null;
            if (!winner) { winner = Math.random() < 0.5 ? a : b; toast("🤝 무승부 — 동전 던지기로 승자를 정합니다", "info", 3000); }
            onDone(winner, winner === a ? b : a);
        } }, "⚔ EmoMon 배틀 시작!");
        return h("div.emo-bm", h("h2", title), h("p.muted", sub), h("div.emo-bm-row", card(a), h("div.emo-vs", "VS"), card(b)), h("div.row.center", btn));
    });
}

// ================================================================ 🛒 MONSTER SHOP (its own corner on some maps)
export function monsterShopView(pid, loc, { onChange = () => { } } = {}) {
    return lazy(() => {
        const ps = G.S().ps[pid];
        const wrap = h("div.emo-mshop");
        const draw = () => {
            const st = shopStock(loc.id), left = M.shopBuysLeft(pid), out = left <= 0;
            const buy = (name, price, give) => buyFlow(pid, name, price, "shop", give).then(ok => { if (ok) { onChange(); draw(); } });
            // this shop's own price if the admin set one, else the admin's global price
            const group = (title, list) => list.length ? [h("h4", title), h("div.emo-buy-grid", ...list.map(it => { const price = stockPrice(loc.id, "shop", "i:" + it.id, { gold: it.gold || 0, pts: it.pts || 0 });
                return buyLine(ps, it, price, () => buy(it.name, price, () => M.giveItem(pid, it.id)), out, M.bagN(pid, it.id)); }))] : [];
            const ws = st.weapons.map(id => cat().weapon[String(id)]).filter(Boolean);
            const ts = st.traits.map(id => cat().trait[String(id)]).filter(Boolean);
            const gen = st.items.map(emoItem).filter(Boolean);
            const weaponPriceHere = w => stockPrice(loc.id, "shop", "w:" + w.id, weaponPrice(w));
            const traitPriceHere = t => stockPrice(loc.id, "shop", "t:" + t.id, traitPrice(t));
            put(wrap,
                h("div.emo-lab-head", h("div.big", "🛒"), h("div", h("h3", `Monster Shop · ${loc.name}`), h("p.muted.small", "볼 · 회복약 · Release 권과 이 상점만의 속성 볼 · 몬스터 무기 · 특성을 팝니다. 상점마다 파는 물건이 다릅니다."))),
                h("div.row", h("span.emo-limit" + (out ? ".out" : ""), `이번 라운드 남은 구매 ${left} / ${EMO.SHOP_BUYS}회`), h("small.muted", " (모든 Monster Shop 합산)")),
                group("⚪ 볼", gen.filter(i => i.kind === "ball" && !i.attr)),
                group("🔷 이 상점의 속성 볼 (해당 속성 몬스터 포획 45%)", [...st.balls.map(emoItem), ...gen.filter(i => i.attr)].filter(Boolean)),
                group("🧪 회복 · 치료", gen.filter(i => ["potion", "pp", "cure"].includes(i.kind))),
                group("🎫 티켓", gen.filter(i => i.kind === "delete")),
                group("📡 몬스터 레이더 (Capture에서 Scan)", gen.filter(i => i.kind === "radar")),
                group("✨ 기타", gen.filter(i => !["ball", "potion", "pp", "cure", "delete", "radar"].includes(i.kind))),
                ws.length || ts.length ? h("h4", "⚔ 몬스터 무기 · 🧬 특성") : null,
                h("div.emo-buy-grid",
                    ...ws.map(w => { const price = weaponPriceHere(w); return h("button.emo-buy", { disabled: out || !canPay(ps, price), onclick: () => buy(`⚔ ${w.name}`, price, () => M.giveWeapon(pid, w.id)) },
                        typeChip(w.attribute), h("div", ...weaponLine(w), " ", stars(w.rarity), haveTag(M.emo(pid).wbag?.[w.id])), h("span.emo-price", priceLabel(price))); }),
                    ...ts.map(t => { const price = traitPriceHere(t); return h("button.emo-buy", { disabled: out || !canPay(ps, price), onclick: () => buy(`🧬 ${t.name}`, price, () => M.giveTrait(pid, t.id)) },
                        h("span.big", "🧬"), h("div", h("b", t.name, " "), stars(t.rarity), h("small", E.traits.describe(t) || ""), haveTag(M.emo(pid).tbag?.[t.id])), h("span.emo-price", priceLabel(price))); })),
                h("p.muted.small", "산 무기 · 특성은 오른쪽 🐾 내 EmoMon에서 몬스터를 눌러 배웁니다. 못 배우는 무기 · 특성은 🧪 Monster Lab의 🔬 실험실에서 가르칠 수 있습니다."));
        };
        draw();
        return wrap;
    });
}

// ---------------------------------------------------------------- 🏷️ EmoMonster Rent Shop (game/emoRent.js)
export function rentShopView(pid, loc, { onChange = () => { } } = {}) {
    return lazy(() => {
        const ps = G.S().ps[pid];
        const wrap = h("div.emo-rent");
        let tierId = "normal", rounds = 1, payWith = "gold", busy = false;
        const head = () => h("div.emo-lab-head", h("div.big", "🏷️"), h("div", h("h3", `이모몬스터 Rent Shop · ${loc.name}`),
            h("p.muted.small", `${RENT.rentWheel() ? `🎡 입장 룰렛 (참가자 ${RENT.RENT_WHEEL_ALIVE}명 이하: 거절 50% · 무료 30% · 1,000G 10% · 3,000G 10%)` : "🎛️ 입장계기판 (60% 허용 · 40% 거절)"} · 시즌당 1회 · 1~${RENT.RENT_MAX_ROUNDS}라운드 대여 · 등급 안에서 몬스터는 랜덤 · 기간이 끝나면 자동 반납`)));
        const draw = () => {
            const door = RENT.doorOf(pid, loc.id);
            const mine = M.mons(pid).filter(m => m.rent);
            // 🚪 the door: 🎛️ 입장계기판 (60%) — or with 6 or fewer left, the 🎡 entry wheel (거절 50 · 무료 30 · 1,000G 10 · 3,000G 10)
            const wheelBox = (landed, ...rest) => { const wh = entryWheelEl(RENT.RENT_WHEEL, landed); return [wh, h("div.fc-door.fc-wheel-box", wh.el, h("small.muted.fc-odds", RENT.RENT_WHEEL.map(s => `${segLabel(s)} ${s.w}%`).join(" · ")), ...rest)]; };
            if (!door && RENT.rentWheel()) {
                const btn = h("button.btn.gold.big", "🎡 입장 룰렛 돌리기");
                const [wh, box] = wheelBox(null, btn);
                btn.onclick = async () => {
                    btn.disabled = true;
                    const d = RENT.rentDoor(pid, loc.id);
                    const done = Activity.hold();
                    try { Sound.tease?.(); await wh.spinTo(d.i); } finally { done(); }
                    d.ok ? (Sound.coin(), toast("🙆 무료 입장!", "ok")) : d.pay ? (Sound.tick(), toast(`💰 유료 입장 ${fmt(d.pay)}G`, "info")) : (Sound.lose(), toast("🙅 입장 거절! 다음 라운드에 다시 오세요", "warn"));
                    onChange(); draw();
                };
                return put(wrap, head(), box);
            }
            if (!door) return put(wrap, head(), entryGauge({ chance: Math.round(RENT.RENT_DOOR_OK * 100), name: "이모몬스터 Rent Shop", decide: () => RENT.rentDoor(pid, loc.id).ok, onDone: () => { onChange(); draw(); } }));
            if (door.pay) return put(wrap, head(), wheelBox(door.i, h("p", h("b", `💰 유료 입장 ${fmt(door.pay)}G`), " — 입장료를 내면 들어갈 수 있습니다"),
                h("div.row.center", h("button.btn.gold.big", { disabled: ps.money < door.pay, onclick: () => { const r = RENT.rentPayDoor(pid, loc.id); if (!r.ok) return toast(r.why, "warn"); Sound.coin(); onChange(); draw(); } }, `💰 ${fmt(door.pay)}G 내고 입장`),
                    h("button.btn.ghost", { onclick: () => { RENT.rentGiveUp(pid, loc.id); onChange(); draw(); } }, "포기하기")))[1]);
            if (!door.ok) return put(wrap, head(), door.wheel ? wheelBox(door.i)[1] : null, h("p.notice.warn", door.gaveUp ? "입장료를 내지 않고 돌아갔습니다 — 이번 라운드에는 들어갈 수 없습니다." : "🙅 이번 라운드에는 이 대여샵에 들어갈 수 없습니다 (입장 거절)."));
            const used = RENT.rentedThisSeason(pid);
            const spinFor = mine.find(m => m.rent.spin === "ready");
            const late = RENT.lateFee();
            const t = RENT.tierOf(tierId), pool = RENT.tierSpecies(t);
            const price = RENT.rentPrice(t, rounds, payWith);
            const full = M.mons(pid).length >= emoSlots(pid);
            put(wrap, head(),
                mine.length ? h("div.emo-rent-mine", h("h4", "🏷️ 대여중"), ...mine.map(m => h("div.emo-rent-row", monPic(M.sp(m), 40),
                    h("div", h("b", M.sp(m)?.name || "?"), h("small", ` ${RENT.tierOf(m.rent.tier)?.name || ""} · 라운드 ${m.rent.until}까지 (남은 ${RENT.roundsLeft(m)}라운드)`),
                        m.rent.spin && m.rent.spin !== "ready" ? h("small", m.rent.spin === "miss" ? " · 🎡 룰렛 꽝" : ` · 🎡 ${m.rent.spin} 포함`) : null),
                    m.rent.spin === "ready" ? h("button.btn.small.gold", { onclick: () => spin(m) }, "🎡 무기 룰렛 돌리기") : null))) : null,
                used ? h("p.notice", spinFor ? "🎡 무기 포함 룰렛 찬스가 남아 있습니다!" : "✅ 이번 시즌 대여를 이미 했습니다 (시즌당 1회).") : h("div",
                    late ? h("p.notice.warn.small", `⚠️ 참가자 ${RENT.RENT_LATE_ALIVE}명 이하 — 모든 대여에 라운드당 +${RENT.RENT_LATE_PTS}P 추가`) : null,
                    h("h4", "1️⃣ 등급 (몬스터는 등급 안에서 랜덤)"),
                    h("div.emo-rent-tiers", RENT.rentCfg().tiers.map(x => { const sps = RENT.tierSpecies(x);
                        return h("button.emo-rent-tier" + (x.id === tierId ? ".on" : ""), { disabled: !sps.length, onclick: () => { tierId = x.id; draw(); } },
                            h("b", `${x.emoji} ${x.name}`), h("small", `라운드당 ${fmt(x.gold)}G 또는 ${x.pts}P`),
                            h("div.emo-rent-pics", sps.map(s => h("span", { title: s.name }, monPic(s, 30)))),
                            h("small.muted", `${x.minRounds}라운드 이상 대여 시 🎡 무기 룰렛`)); })),
                    h("h4", "2️⃣ 대여 기간"),
                    h("div.emo-rent-rounds", Array.from({ length: RENT.RENT_MAX_ROUNDS }, (_, i) => i + 1).map(n => h("button.btn.small" + (n === rounds ? ".gold" : ".ghost"), { onclick: () => { rounds = n; draw(); } }, `${n}R`))),
                    h("h4", "3️⃣ 결제"),
                    h("div.emo-rent-rounds", [["gold", "💰 골드"], ["pts", "💎 포인트"]].map(([k, l]) => h("button.btn.small" + (k === payWith ? ".gold" : ".ghost"), { onclick: () => { payWith = k; draw(); } }, l))),
                    h("div.emo-rent-sum", h("span", `${t.emoji} ${t.name} · ${rounds}라운드 → `), h("b.emo-price", priceLabel(price)),
                        rounds >= t.minRounds ? h("small", " · 🎡 무기 룰렛 1회") : h("small.muted", ` · 룰렛은 ${t.minRounds}라운드 이상`)),
                    full ? h("p.notice.warn.small", "⚠️ 몬스터 슬롯이 꽉 찼습니다 — 빈 슬롯이 있어야 대여할 수 있습니다") : null,
                    h("button.btn.big.gold", { disabled: busy || full || !pool.length || !canPay(ps, price), onclick: () => doRent() }, "🏷️ 대여하기")));
        };
        async function doRent() {
            const t = RENT.tierOf(tierId), price = RENT.rentPrice(t, rounds, payWith);
            if (!(await confirmBox(`${t.emoji} ${t.name} 등급 이모몬스터를 ${rounds}라운드 대여할까요?\n\n대여료: ${priceLabel(price)}\n몬스터는 ${t.name} 등급 중 랜덤으로 정해집니다.\n시즌당 1회만 대여할 수 있습니다.`, "🏷️ 대여", "취소"))) return;
            busy = true;
            const r = RENT.rent(pid, tierId, rounds, payWith, loc.id);
            busy = false;
            if (!r.ok) { toast(r.why, "warn"); draw(); return; }
            Sound.fanfare(); confetti(40, ["🏷️", "🐾"]);
            toast(`🏷️ ${r.species.name} 대여 완료! (라운드 ${r.mon.rent.until}까지)`, "ok", 3500);
            onChange(); draw();
            if (r.spin) spin(r.mon);
        }
        // ⚔ a little weapon card: attribute · name · stars · power / accuracy / PP
        const wCard = (w, nm, attr, extra = "") => h("div.rent-seg.rent-wcard" + extra, { style: { "--tc": E.colors?.[w?.attribute || attr] || "#888" } },
            h("div.rent-wtop", typeChip(w?.attribute || attr), w ? stars(w.rarity || 1) : null),
            h("b.rent-wname", "⚔ ", w?.name || nm),
            w ? h("div.rent-wstats", h("span", `💥 ${w.power || 0}`), h("span", `🎯 ${w.accuracy ?? "-"}%`), h("span", `PP ${w.max_uses ?? E.cfg?.DEFAULT_WEAPON_USES ?? "-"}`)) : h("small.muted", "카탈로그에 없음"));
        async function spin(m) {
            const list = RENT.rentCfg().weapons;
            const miss = h("div.rent-seg.rent-wcard.rent-miss", h("div.rent-wtop", h("span", "💨")), h("b.rent-wname", "꽝"), h("small.muted", "40%"));
            const reel = h("div.rent-reel", miss, ...list.map(w => wCard(RENT.weaponByName(w[0]), w[0], w[1])));
            const msg = h("div.center.muted", "🎡 돌아가는 중…");
            const mm = modal(h("div.rent-spin", h("p.center", `${M.sp(m)?.name} 대여 — 무기 포함 룰렛 찬스! (무기 60% · 꽝 40%)`), reel, msg), { title: "🎡 무기 포함 룰렛 찬스", wide: true });
            const r = RENT.spinWeapon(pid, m.uid);
            if (!r.ok) { mm.close(); return toast(r.why, "warn"); }
            const cells = [...reel.children], n = cells.length;
            const steps = n * 3 + r.idx;
            for (let i = 0; i <= steps; i++) { cells.forEach((c, j) => c.classList.toggle("on", j === i % n)); Sound.tick?.(); await sleep(50 + i * 4); }
            if (r.idx && r.swapped) {
                Sound.fanfare(); confetti(30, ["🛡️", "✨"]);
                put(msg, h("p", h("b", `🎉 ${r.name} 당첨! `), h("span.warn", `하지만 ${M.sp(m)?.name}은(는) 해당 무기를 배울 수 없습니다.`)),
                    h("p", "대신에 모든 이모몬스터가 배울 수 있는 ", h("b", "Brace (Normal)"), "를 드립니다"),
                    h("div.rent-won", wCard(r.won, r.name, ""), h("span.rent-arrow", "➜"), wCard(r.weapon, "Brace", "Normal", ".on")));
            } else if (r.idx) {
                Sound.fanfare(); confetti(50, ["⚔️", "✨"]);
                put(msg, h("p", h("b", `🎉 ${r.name} 당첨! 대여한 몬스터에 무기가 포함됩니다`)), h("div.rent-won", wCard(r.weapon, r.name, "", ".on")),
                    r.weapon ? null : h("small.warn", " (EmoMon 카탈로그에 없는 무기라 실제로 배우지는 못했습니다)"));
            }
            else { Sound.lose(); put(msg, h("b", "꽝… 무기 없이 대여합니다")); }
            onChange(); draw();
        }
        draw();
        return wrap;
    });
}
