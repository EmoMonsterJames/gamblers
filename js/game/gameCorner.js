// =====================================================================
// 🎮 GAME corner — rules. Screen + engine: screens/gameCorner.js · data: data/gameZones.js
//   · 1 boss challenge per round (a win or a loss uses it)
//   · the zone is drawn at random from the zones not cleared yet, then one of its 6 bosses not beaten yet;
//     with all 6 beaten the zone's final boss is the one
//   · rewards: boss 30,000G · final boss 50,000G · zone clear +100,000G + that zone's item (GC_ZONE_ITEM) · all 6 zones +1,000,000G + 100P
//   · clears are kept for good (Store.gamecorner, settings key "gamecorner") — a new season keeps them
//   · the play time never counts on the turn clock (the screen stops it) · no weather · no NPC attacks
// =====================================================================
import { Store } from "../core/store.js";
import { S, log, name } from "./season.js";
import { GC_ZONES, GC_ZONE_BY_ID, GC_BOSS_BY_ID, GC_REWARD, GC_ZONE_ITEM } from "../data/gameZones.js";
import * as M from "../emomon/game.js";
import { weaponByName } from "./emoRent.js";

const ps_ = pid => S()?.ps?.[pid];
const gcStore = () => (Store.gamecorner ||= {});
export const clearsOf = pid => gcStore().clear?.[pid] || {};
export const beaten = (pid, bossId) => !!clearsOf(pid)[bossId];
export const normalsOf = z => z.bosses.filter(b => !b.final);
export const finalOf = z => z.bosses.find(b => b.final);
export const zoneCleared = (pid, zid) => !!gcStore().zones?.[pid]?.[zid];
export const zoneBeatenN = (pid, z) => normalsOf(z).filter(b => beaten(pid, b.id)).length;
export const finalOpen = (pid, z) => zoneBeatenN(pid, z) >= normalsOf(z).length;
export const allCleared = pid => GC_ZONES.every(z => zoneCleared(pid, z.id));

// this round's challenge: { round, zone, boss, used, result }
export function roundState(pid) {
    const ps = ps_(pid), s = S();
    if (!ps) return null;
    if (!ps.gc || ps.gc.round !== s.round) ps.gc = { round: s.round, zone: null, boss: null, used: false };
    return ps.gc;
}
export const canChallenge = pid => { const r = roundState(pid); return !!r && !r.used && !allCleared(pid); };
export const openZones = pid => GC_ZONES.filter(z => !zoneCleared(pid, z.id));
// the boss a zone gives: one of the 6 not beaten · all 6 beaten → the final boss
export function bossChoices(pid, z) {
    const left = normalsOf(z).filter(b => !beaten(pid, b.id));
    return left.length ? left : [finalOf(z)];
}
export function setDraw(pid, zone, boss) {
    const r = roundState(pid);
    if (!r) return;
    if (zone !== undefined) r.zone = zone;
    if (boss !== undefined) r.boss = boss;
    Store.saveSeason(true);
}
export function startChallenge(pid) {
    const r = roundState(pid);
    if (!r || r.used) return false;
    r.used = true;
    log(`🎮 ${name(pid)} GAME 도전: ${GC_ZONE_BY_ID[r.zone]?.name} · ${GC_BOSS_BY_ID[r.boss]?.name}`);
    Store.saveSeason(true);
    return true;
}
// 🛍️ Game Shop / 🪙 coins: the player's real gold
export function pay(pid, price) {
    const ps = ps_(pid);
    if (!ps || (ps.money || 0) < price) return false;
    ps.money -= price;
    Store.saveSeason(true);
    return true;
}
export function addGold(pid, g) {
    const ps = ps_(pid);
    if (!ps) return 0;
    ps.money = (ps.money || 0) + g;
    Store.saveSeason();
    return g;
}
// 🏆 a boss beaten → rewards (paid in gold at once) · [{ label, gold }]
export function win(pid, bossId) {
    const ps = ps_(pid), B = GC_BOSS_BY_ID[bossId], z = GC_ZONE_BY_ID[B?.zone];
    if (!ps || !B) return [];
    const g = gcStore(), season = S()?.number || 0, out = [];
    ((g.clear ||= {})[pid] ||= {})[bossId] = season;
    out.push({ label: `${B.final ? "👑 Final Boss" : "⚔️ Boss"} ${B.name} 처치`, gold: B.final ? GC_REWARD.final : GC_REWARD.boss });
    if (B.final && !zoneCleared(pid, z.id)) {
        ((g.zones ||= {})[pid] ||= {})[z.id] = season;
        out.push({ label: `${z.emoji} ${z.name} 클리어!`, gold: GC_REWARD.zone });
        const it = GC_ZONE_ITEM[z.id];
        if (it && giveZoneItem(pid, it)) out.push({ label: `🎁 ${z.name} 클리어 보상`, gold: 0, text: it.label });
        if (allCleared(pid) && !g.all?.[pid]) { (g.all ||= {})[pid] = season; ps.points = (ps.points || 0) + GC_REWARD.allPts; out.push({ label: "🌟 6개 Zone 모두 클리어!", gold: GC_REWARD.all, text: `+${GC_REWARD.all.toLocaleString()} G · +${GC_REWARD.allPts} P` }); }
    }
    const total = out.reduce((a, x) => a + x.gold, 0);
    ps.money = (ps.money || 0) + total;
    const r = roundState(pid); if (r) r.result = "win";
    log(`🏆 ${name(pid)} GAME ${B.name} 처치 → +${total.toLocaleString()}G${out.length > 1 ? ` (${out.slice(1).map(x => x.label).join(" · ")})` : ""}`);
    Store.saveSeason(true);
    Store.saveKey("gamecorner");
    return out;
}
export function lose(pid, why = "") {
    const r = roundState(pid); if (r) r.result = "lose";
    const B = GC_BOSS_BY_ID[r?.boss];
    log(`💥 ${name(pid)} GAME ${B?.name || ""} 도전 실패${why ? ` (${why})` : ""}`);
    Store.saveSeason(true);
}
// 🎁 a zone's clear item → the player's bag (true when given)
function giveZoneItem(pid, it) {
    const ps = ps_(pid);
    if (!ps) return false;
    if (it.kind === "item") { (ps.items ||= {})[it.id] = (ps.items[it.id] || 0) + 1; return true; }
    if (it.kind === "emo") { M.giveItem(pid, it.id, 1); return true; }
    if (it.kind === "weapon") { const w = weaponByName(it.name); if (!w) return false; M.giveWeapon(pid, w.id, 1); return true; }
    return false;
}
