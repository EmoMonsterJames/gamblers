// 🚪 A corner with a random door (Monster Gotcha · 커뮤니티): the player presses 입장하기,
// the bouncer decides (approved / refused, once per round), and only then the corner opens.
//   doorGate({ name, emoji, chance, state, roll, refusedText, inside })
//     state() → null (not tried this round) | true | false · roll() → true | false (decides + saves)
//     inside() → the corner itself, built once the player is let in
import { h, sleep, put } from "../core/util.js";
import { Sound } from "../core/sound.js";
import { confetti } from "../core/fx.js";
import { entryGauge } from "./entryGauge.js";

export function doorGate({ name, emoji = "🚪", chance = 60, state, roll, refusedText = "", inside }) {
    const wrap = h("div.door-gate");
    const refused = () => h("div.entry-check.no", h("div.bouncer", "🙅"), h("h2", `${name} 입장 거절!`),
        h("p", `이번 라운드에는 ${name} 문이 열리지 않았습니다 (입장 확률 ${chance}%). 다음 라운드에 다시 오세요.`), refusedText ? h("small.muted", refusedText) : null);
    const show = () => {
        const st = state();
        if (st === true) return put(wrap, inside());
        if (st === false) return put(wrap, refused());
        // 🎛️ 입장계기판: 📡 입장 → communicating → 입장 / 거절 (ui/entryGauge.js) — the corner opens only on 입장
        const gauge = entryGauge({ chance, name, decide: () => roll(), onDone: ok => { if (ok) confetti(18, ["✨", "🎉"]); show(); } });
        put(wrap, h("div.entry-check", h("div.bouncer", emoji), h("h2", name), h("p", `입장계기판이 입장을 심사합니다 — 입장 ${chance}% · 거절 ${100 - chance}% (라운드마다 1번)`), gauge));
    };
    show();
    return wrap;
}
