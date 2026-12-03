// =====================================================================
// 📊 Ranking extras: 🐶 Pet Ranking gold is banked at season end · 🖼️ Frame Ranking is drawn again at season end
// 🎁 Ranking rewards: the boards are read once when the season's first turn starts; each player in a Top 10
//    gets the gold in a popup at the start of their own first turn (10위 5,000G … 1위 50,000G, per board).
// =====================================================================
import { h, fmt } from "../core/util.js";
import { Sound } from "../core/sound.js";
import { modal, confetti } from "../core/fx.js";
import { Store } from "../core/store.js";
import { S, log, name, seasonEndHooks } from "./season.js";
import { drawFrameBoard, rankRewardsSnapshot } from "../screens/ranking.js";
import { avatar, displayName } from "../ui/profile.js";

seasonEndHooks.push(s => {
    Store.boards ||= {};
    const pg = (Store.boards.petGold ||= {});
    // only the part not already written to the live ledger (boards.pet, game/season.js notePetHelp) — old saves
    for (const pid of s.roster || []) { const ph = s.ps?.[pid]?.petHelp; const g = (ph?.gold || 0) - (ph?.ledgered || 0); if (g > 0) pg[pid] = (pg[pid] || 0) + g; }
    if (s.ps) for (const pid of s.roster || []) if (s.ps[pid]?.petHelp) s.ps[pid].petHelp.banked = true;
    drawFrameBoard(s.number); // also saves "boards"
});

// round 1 only: the boards are read when the first turn of the season starts
export async function rankRewardAtTurn(pid) {
    const s = S();
    if (!s || s.round !== 1 || s.revival) return;
    if (!s.rankSnap) { s.rankSnap = await rankRewardsSnapshot(s.roster); s.rankPaid = {}; Store.saveSeason(true); }
    if (s.rankPaid?.[pid]) return;
    (s.rankPaid ||= {})[pid] = true;
    const list = s.rankSnap[pid] || [];
    if (!list.length) { Store.saveSeason(true); return; }
    const total = list.reduce((a, x) => a + x.gold, 0);
    s.ps[pid].money = (s.ps[pid].money || 0) + total;
    log(`🎁 ${name(pid)} 랭킹 보상 ${list.length}건 +${total.toLocaleString()}G`);
    Store.saveSeason(true);
    Sound.fanfare?.(); confetti(50, ["🏆", "💰", "🎁"]);
    const m = modal(h("div.rank-reward",
        avatar(pid, 90),
        h("h3", `🏆 ${displayName(Store.player(pid))}님, 랭킹 보상이 지급되었습니다!`),
        h("table.rr-table", h("tbody", list.map(x => h("tr", h("td", x.board), h("td", `${x.place}위`), h("td.rr-g", `+${fmt(x.gold)} G`))))),
        h("p.rr-total", `합계 +${fmt(total)} G`),
        h("div.row.center", h("button.btn.gold.big", { onclick: () => m.close() }, "확인"))), { title: "🎁 랭킹 보상", closable: false });
    await m.closed;
}
