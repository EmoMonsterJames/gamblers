// =====================================================================
// 🎛️ 입장계기판 — every corner on a normal map whose door works by a chance (not the 🎡 wheels, not Survival Land /
// special maps): a dial cut into 입장 (green, the chance) and 거절 (red). The needle keeps swinging over the odds;
// pressing 📡 입장 shows a "communicating" animation, then the needle settles and the dial says 입장 / 거절.
// Only after 입장 does the corner open (the caller's onDone).
//   entryGauge({ chance: 0~100, name, decide: () => bool (rolls + saves) | Promise<bool>, onDone: ok => …, label })
// =====================================================================
import { h, sleep } from "../core/util.js";
import { Sound } from "../core/sound.js";

const ARC = 180; // the dial: −90° (left) … +90° (right) · green on the left
export function entryGauge({ chance = 60, name = "", decide, onDone = () => { }, label = "📡 입장", note = "" } = {}) {
    chance = Math.max(0, Math.min(100, Math.round(chance)));
    const okDeg = ARC * chance / 100;
    const face = h("div.eg-face", { style: { "--ok": okDeg + "deg" } },
        h("i.eg-zone"),
        h("span.eg-lbl.ok", `입장 ${chance}%`), h("span.eg-lbl.no", `거절 ${100 - chance}%`),
        Array.from({ length: 11 }, (_, i) => h("i.eg-tick", { style: { "--a": (-90 + i * 18) + "deg" } })),
        h("i.eg-needle.idle"), h("i.eg-hub"));
    const needle = face.querySelector(".eg-needle");
    const screen = h("div.eg-screen", h("b", "READY"), h("small", "입장 버튼을 누르세요"));
    const leds = h("div.eg-leds", [0, 1, 2, 3, 4].map(() => h("i")));
    const btn = h("button.btn.gold.big.eg-btn", label);
    const el = h("div.entry-gauge",
        h("div.eg-title", h("b", "🎛️ 입장계기판"), name ? h("small", ` · ${name}`) : null),
        h("div.eg-body", h("div.eg-dial", face, screen), h("div.eg-side", h("div.eg-antenna", h("i.eg-wave"), h("i.eg-wave.w2"), h("i.eg-wave.w3"), "📡"), leds, btn)),
        note ? h("small.muted.eg-note", note) : null);
    btn.onclick = async () => {
        btn.disabled = true;
        el.classList.add("comm");
        put(screen, "통신 중", "입장 서버에 연결하는 중…");
        const beeps = setInterval(() => { try { Sound.tick(); } catch { } }, 160);
        const ok = !!(await decide());
        await sleep(1100);
        put(screen, "심사 중", "입장 여부를 받는 중…");
        await sleep(700);
        clearInterval(beeps);
        el.classList.remove("comm");
        // the needle settles in the zone of the result
        const lo = ok ? 0 : okDeg, hi = ok ? okDeg : ARC, pad = Math.min(6, (hi - lo) / 4);
        const at = -90 + lo + pad + Math.random() * Math.max(0, hi - lo - pad * 2);
        needle.style.transform = getComputedStyle(needle).transform; // freeze where it swung to, then settle from there
        needle.classList.remove("idle");
        void needle.offsetWidth;
        needle.style.transform = `rotate(${at}deg)`;
        await sleep(650);
        el.classList.add(ok ? "ok" : "no");
        put(screen, ok ? "입장" : "거절", ok ? "문이 열립니다" : "이번에는 들어갈 수 없습니다");
        try { ok ? Sound.chime() : Sound.lose(); } catch { }
        await sleep(ok ? 900 : 1100);
        onDone(ok);
    };
    function put(scr, big, small) { scr.replaceChildren(h("b", big), h("small", small)); }
    return el;
}
// the finished dial (already decided this round) — shown above a refusal
export function entryGaugeDone(chance, ok, name = "") {
    const el = entryGauge({ chance, name });
    el.classList.add(ok ? "ok" : "no", "done");
    const n = el.querySelector(".eg-needle"), okDeg = ARC * chance / 100;
    n.classList.remove("idle");
    n.style.transform = `rotate(${ok ? -90 + okDeg / 2 : -90 + okDeg + (ARC - okDeg) / 2}deg)`;
    el.querySelector(".eg-screen").replaceChildren(h("b", ok ? "입장" : "거절"), h("small", "이번 라운드 결과"));
    el.querySelector(".eg-btn").remove();
    return el;
}
