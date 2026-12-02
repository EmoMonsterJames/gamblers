// =====================================================================
// Round elimination as a claw machine + the champion celebration.
//
// clawElimination(cands, { title, onDone }):
//   > 3 candidates: their profile balls fill a claw machine; the claw pulls
//     out 3 (sometimes it drops a ball halfway and grabs another one).
//   then 1 of the 3 is saved at random, and the last 2 face a tense draw.
//   ≤ 3 candidates: no claw — straight to the save (3) / the final draw (2).
//   onDone(eliminatedPid) is called once the loser is shown.
// clawChampion(two, { onDone }): the final tie-break — the claw decides the champion (onDone(winner, otherFinalist)).
// winnerCelebration(s, { actions }):the roster lined up left / right, the
//   champion in the middle with blinking WINNER signs, balloons and fireworks.
// =====================================================================
import { h, sleep, shuffle } from "../core/util.js";
import { Sound } from "../core/sound.js";
import { confetti } from "../core/fx.js";
import { Store } from "../core/store.js";
import { avatar, displayName } from "./profile.js";

const nm = pid => displayName(Store.player(pid));
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const MOVE = 900;       // claw travel / rope time (ms)
const HEAD = 34;        // claw head height (px)
const HEAD_W = 54;
const SLIP_RATE = 0.35; // chance the claw drops its first ball

// safe: the mission winners (not candidates) — shown on their own next to the machine
// pool: everyone passed → every live player's ball goes in the machine and the claw pulls out the
// candidates (the round's 3 lowest earners), so the pick still plays out on screen
// onPicked(three): stop after the claw pulls out 3 (the caller runs its own save / final — 🗳️ vote)
// shielded: players taken off by a 🛡️ 최종후보선택제외권 — listed under the mission successes as "제외권 사용"
// onDone(loser, { final: the last two (or one), picked: the three the claw pulled, rescued: the one saved of those three })
export function clawElimination(cands, { onDone = () => { }, onPicked = null, safe = [], pool = null, shielded = [] } = {}) {
    const many = pool ? pool.length > cands.length : cands.length > 3;
    const inMachine = pool || cands;
    const B = inMachine.length > 12 ? 50 : 60; // ball size
    const status = h("p.claw-status");
    const tray = h("div.claw-tray");
    const btn = h("button.btn.red.huge");
    const wrap = h("div.claw-wrap");
    const card = pid => h("div.claw-card", { "data-id": pid }, avatar(pid, 92, { effect: false }), h("small", nm(pid)), h("i.claw-tag"));
    // the mission successes, and below them (apart) the players a 🛡️ 제외권 took off the candidate list
    const safePanel = safe.length || shielded.length ? h("div.claw-side",
        safe.length ? h("div.claw-safe", h("h4", `✅ 미션 성공 ${safe.length}명 — 탈락 걱정 없음`), h("div.claw-safe-list", safe.map(pid => h("div.claw-safe-p", avatar(pid, 46, { effect: false }), h("small", nm(pid)))))) : null,
        shielded.length ? h("div.claw-safe.claw-shield", h("h4", `🛡️ '제외권' 사용 ${shielded.length}명`), h("small.claw-shield-note", "미션 실패 · 최종후보선택제외권으로 탈락후보에서 제외"),
            h("div.claw-safe-list", shielded.map(pid => h("div.claw-safe-p", avatar(pid, 46, { effect: false }), h("small", nm(pid)), h("i.claw-shield-tag", "🛡️ 제외권 사용"))))) : null) : null;
    let picked3 = null, rescued = null;
    let machine = null, claw = null, rope = null, head = null;
    const balls = new Map();

    if (many) {
        rope = h("div.claw-rope");
        head = h("div.claw-head", h("i.claw-l"), h("i.claw-r"));
        claw = h("div.claw", rope, head);
        machine = h("div.claw-machine", { style: { "--b": B + "px" } },
            h("div.claw-rail"), h("div.claw-chute", h("span", "OUT")), claw);
        // the pile: bottom-up rows across the right ~78% of the glass
        const per = Math.max(3, Math.floor(400 / (B + 4)));
        shuffle(inMachine).forEach((pid, i) => {
            const row = Math.floor(i / per), col = i % per;
            const ball = h("div.claw-ball", { "data-id": pid }, avatar(pid, B - 8, { effect: false, frame: false }));
            const f = Math.min(1, 0.22 + (col + (row % 2) * 0.5) / (per + 0.5) * 0.78 + (Math.random() * 0.02 - 0.01));
            ball.style.left = `calc(${(f * 100).toFixed(2)}% - ${(f * B).toFixed(1)}px)`;
            ball.style.top = `${380 - B - 6 - row * (B * 0.82) - Math.random() * 4}px`;
            ball.style.setProperty("--h", (pid * 47) % 360);
            balls.set(pid, ball);
            machine.append(ball);
        });
        status.textContent = pool ? `모두 미션 성공! ${pool.length}명의 프로필 공이 들어 있습니다. 집게가 탈락 후보 ${cands.length}명을 뽑습니다!` : `탈락 후보 ${cands.length}명의 프로필 공이 들어 있습니다. 집게가 3개를 뽑습니다!`;
        btn.textContent = `🕹️ 집게 시작 — ${Math.min(3, cands.length)}명 뽑기`;
        btn.onclick = runClaw;
        wrap.append(h("div.claw-stage", machine, safePanel), h("h4.claw-tray-title", "🎯 뽑힌 공"), tray, status, h("div.row.center", btn));
    } else {
        cands.forEach(pid => tray.append(card(pid)));
        wrap.append(h("div.claw-stage", tray, safePanel), status, h("div.row.center", btn));
        setupNext(cands);
    }

    function setupNext(three) {
        if (three.length === 3) {
            status.textContent = "3명 중 1명은 탈락 후보에서 구제됩니다…";
            btn.textContent = "🛟 1명 구제하기";
            btn.disabled = false;
            btn.onclick = () => saveOne(three);
        } else if (three.length === 2) toFinal(three);
        else {
            status.textContent = "탈락 후보가 1명뿐입니다.";
            btn.textContent = "💀 탈락 확정";
            btn.disabled = false;
            btn.onclick = async () => { btn.disabled = true; const c = tray.querySelector(".claw-card"); c.classList.add("dead"); c.querySelector(".claw-tag").textContent = "✕"; Sound.boom(); await sleep(1600); onDone(three[0], { final: [three[0]], picked: [three[0]], rescued: null }); };
        }
    }

    // ---------------------------------------------------------------- the claw
    // the claw's `left` is its centre (CSS: margin-left −HEAD_W/2)
    const mRect = () => machine.getBoundingClientRect();
    const clawX = () => claw.offsetLeft + HEAD_W / 2;
    function moveClaw(x) { claw.style.left = x + "px"; return sleep(MOVE + 50); }
    function ropeTo(len) { rope.style.height = Math.max(10, len) + "px"; head.style.top = Math.max(10, len) + "px"; return sleep(MOVE + 50); }
    function attach(ball) {
        ball.style.transition = "none";
        const top = ball.offsetTop, left = ball.offsetLeft;
        const hx = claw.offsetLeft, hy = head.offsetTop;
        head.append(ball);
        ball.style.left = (left - hx) + "px";
        ball.style.top = (top - hy) + "px";
        void ball.offsetWidth;
        ball.style.transition = `left .3s, top .3s`;
        ball.style.left = (HEAD_W / 2 - B / 2) + "px";
        ball.style.top = (HEAD - B * 0.45) + "px";
    }
    function detach(ball) {
        const m = mRect(), r = ball.getBoundingClientRect();
        ball.style.transition = "none";
        machine.append(ball);
        ball.style.left = (r.left - m.left - machine.clientLeft) + "px"; ball.style.top = (r.top - m.top - machine.clientTop) + "px";
        void ball.offsetWidth;
    }
    async function grab(pid, slip) {
        const ball = balls.get(pid);
        const bx = ball.offsetLeft + B / 2, by = ball.offsetTop;
        await moveClaw(bx);
        claw.classList.add("open"); Sound.whoosh();
        await ropeTo(by + B / 2 - HEAD);
        claw.classList.remove("open"); Sound.click();
        await sleep(300);
        attach(ball);
        ball.classList.add("held");
        await ropeTo(14);
        if (slip) {
            // heading for the chute… and it slips
            claw.style.left = (clawX() - machine.clientWidth * 0.22) + "px";
            await sleep(MOVE * 0.45);
            claw.classList.add("open");
            detach(ball);
            ball.classList.remove("held");
            status.textContent = `앗! ${nm(pid)}의 공을 놓쳤다!`;
            Sound.miss();
            const W = machine.clientWidth, H = machine.clientHeight;
            const drop = H - B - 6 - Math.random() * B * 0.6;
            ball.style.transition = "top .55s cubic-bezier(.5,0,1,1), left .55s";
            ball.style.left = Math.min(W - B, Math.max(W * 0.24, ball.offsetLeft + (Math.random() * 60 - 30))) + "px";
            ball.style.top = drop + "px";
            await sleep(600);
            ball.classList.add("bounce"); setTimeout(() => ball.classList.remove("bounce"), 500);
            Sound.hit();
            await sleep(MOVE * 0.6);
            claw.classList.remove("open");
            return false;
        }
        await moveClaw(machine.clientWidth * 0.1);
        claw.classList.add("open"); Sound.whoosh();
        detach(ball);
        ball.classList.remove("held");
        ball.style.transition = "top .45s cubic-bezier(.5,0,1,1)";
        ball.style.top = (machine.clientHeight + 10) + "px";
        await sleep(500);
        Sound.boom();
        ball.remove(); balls.delete(pid);
        const c = card(pid); c.classList.add("pop");
        tray.append(c);
        await sleep(400);
        claw.classList.remove("open");
        return true;
    }
    // each picked ball may slip out of the claw up to 3 times (random) — the claw goes back for the
    // very same ball and finally drops it in OUT. Other balls it fumbles can still be picked later.
    const SLIP_MAX = 3;
    async function runClaw() {
        btn.disabled = true;
        const picks = shuffle(cands).slice(0, 3);
        const slips = new Map(); // pid → times dropped
        for (let i = 0; i < picks.length; i++) {
            const pid = picks[i];
            status.textContent = `🕹️ ${i + 1}번째 공을 노리는 중…`;
            // 0~3 drops of this very ball (0: 50% · 1: 25% · 2: 15% · 3: 10%)
            const r = Math.random(), n = Math.min(SLIP_MAX - (slips.get(pid) || 0), r < 0.5 ? 0 : r < 0.75 ? 1 : r < 0.9 ? 2 : 3);
            for (let k = 0; k < n; k++) {
                await grab(pid, true);
                slips.set(pid, (slips.get(pid) || 0) + 1);
                status.textContent = k + 1 < n ? `🕹️ ${nm(pid)}의 공을 또 노린다… (${k + 1}번 놓침)` : `🕹️ 떨어뜨린 ${nm(pid)}의 공을 다시 집는다…!`;
                await sleep(500);
            }
            // sometimes it fumbles some other ball first (that ball stays in and can still come out later)
            const others = [...balls.keys()].filter(x => x !== pid && (slips.get(x) || 0) < SLIP_MAX);
            if (!n && others.length && Math.random() < SLIP_RATE) {
                const o = others[Math.floor(Math.random() * others.length)];
                await grab(o, true); slips.set(o, (slips.get(o) || 0) + 1);
                status.textContent = "🕹️ 다시 한 번…!";
            }
            await grab(pid, false);
            status.textContent = slips.get(pid) ? `🎯 ${slips.get(pid)}번 떨어뜨렸던 ${nm(pid)}의 공이 결국 OUT!` : `🎯 ${nm(pid)}의 공이 나왔다!`;
            await sleep(900);
        }
        await moveClaw(machine.clientWidth * 0.55);
        if (onPicked) return onPicked(picks);
        setupNext(picks);
    }

    // ---------------------------------------------------------------- 3 → 2 → 1
    const cardOf = pid => tray.querySelector(`.claw-card[data-id="${pid}"]`);
    async function hop(list, target, { laps = 3, tense = false } = {}) {
        const ti = list.indexOf(target);
        const total = list.length * laps + ti + 1;
        let gap = tense ? 90 : 60;
        for (let k = 0; k < total; k++) {
            list.forEach(p => cardOf(p).classList.remove("hot"));
            cardOf(list[k % list.length]).classList.add("hot");
            total - k < 7 ? Sound.heartbeat() : Sound.tick();
            await sleep(gap);
            gap = total - k < 9 ? gap * (tense ? 1.45 : 1.3) : gap * 1.04;
        }
        list.forEach(p => cardOf(p).classList.remove("hot"));
    }
    async function saveOne(three) {
        btn.disabled = true;
        const saved = three[Math.floor(Math.random() * 3)];
        picked3 = [...three]; rescued = saved;
        status.textContent = "누가 살아남을까…? 🥁";
        wrap.classList.add("tense");
        await hop(three, saved);
        wrap.classList.remove("tense");
        const c = cardOf(saved);
        c.classList.add("saved"); c.querySelector(".claw-tag").textContent = "🛟 SAFE";
        Sound.bonus(); confetti(30, ["🛟", "✨"]);
        status.textContent = `🛟 ${nm(saved)} 구제! 탈락 후보에서 제외됩니다`;
        await sleep(1600);
        toFinal(three.filter(p => p !== saved));
    }
    function toFinal(two) {
        tray.classList.add("final");
        status.textContent = `최후의 2명: ${two.map(nm).join(" vs ")} — 이 중 1명이 탈락합니다`;
        btn.textContent = "💀 최종 탈락자 결정";
        btn.disabled = false;
        btn.onclick = () => finalDraw(two);
    }
    async function finalDraw(two) {
        btn.disabled = true;
        const loser = two[Math.floor(Math.random() * 2)];
        status.textContent = "두근… 두근…";
        wrap.classList.add("tense");
        await hop(two, loser, { laps: 5, tense: true });
        // one last tease: the light jumps to the other side and comes back
        const other = two.find(p => p !== loser);
        cardOf(other).classList.add("hot"); Sound.heartbeat(); await sleep(700);
        cardOf(other).classList.remove("hot"); cardOf(loser).classList.add("hot"); Sound.heartbeat(); await sleep(900);
        cardOf(loser).classList.remove("hot");
        wrap.classList.remove("tense");
        const c = cardOf(loser);
        c.classList.add("dead"); c.querySelector(".claw-tag").textContent = "✕";
        const s = cardOf(other); s.classList.add("saved"); s.querySelector(".claw-tag").textContent = "생존!";
        Sound.boom();
        status.textContent = `💀 ${nm(loser)} 탈락…`;
        await sleep(2000);
        onDone(loser, { final: [...two], picked: picked3 || [...two], rescued });
    }
    return wrap;
}

// ------------------------------------------------------------------ 🏁 final tie-break claw
// The 2 finalists split the final 1 : 1, so the claw picks the champion: the ball it
// drops into the WIN chute wins. Built for suspense — the claw hovers between the two
// balls, a countdown, failed grabs that slip, a wobbling carry and a heartbeat that speeds up.
// opts (패자부활전 reuses it with any number of balls): chute label, intro text, the winner tag / line
export function clawChampion(two, { onDone = () => { }, chute = "WIN", intro = null, winTag = "👑 CHAMPION", winLine = null, cutTo2 = false } = {}) {
    const N = two.length;
    const B = N <= 2 ? 104 : N <= 4 ? 84 : N <= 6 ? 68 : 54;
    const winner = two[Math.floor(Math.random() * N)], loser = pick1(two.filter(p => p !== winner));
    const status = h("p.claw-status", intro || "두 결승 진출자의 공이 들어 있습니다. 집게가 WIN 구멍에 떨어뜨리는 공의 주인이 시즌 우승자!");
    const btn = h("button.btn.gold.huge", "🕹️ 운명의 집게 작동");
    const cutting = cutTo2 && N > 2, chuteLbl = h("span", cutting ? "OUT" : chute);
    const count = h("div.clawf-count");
    const rope = h("div.claw-rope"), head = h("div.claw-head", h("i.claw-l"), h("i.claw-r"));
    const claw = h("div.claw", rope, head);
    const machine = h("div.claw-machine.clawf", { style: { "--b": B + "px" } }, h("div.claw-rail"), h("div.claw-chute", chuteLbl), claw, count);
    const balls = new Map();
    const per = Math.min(N, 5);
    two.forEach((pid, i) => {
        const ball = h("div.claw-ball", { "data-id": pid }, avatar(pid, B - 10, { effect: false, frame: false }));
        const row = Math.floor(i / per), col = i % per;
        const x = N === 2 ? (i ? 76 : 44) : 34 + col * (58 / Math.max(1, per - 1)) + (row % 2) * 4;
        ball.style.left = `calc(${x}% - ${B / 2}px)`;
        ball.style.top = `${380 - B - 6 - row * B * 0.92}px`;
        ball.style.setProperty("--h", (pid * 47) % 360);
        balls.set(pid, ball); machine.append(ball);
    });
    const tags = new Map(two.map(pid => [pid, h("div.clawf-name", avatar(pid, 64, { effect: false }), h("b", nm(pid)), h("i.claw-tag"))]));
    const wrap = h("div.claw-wrap.claw-final", machine, h("div.clawf-names", [...tags.values()]), status, h("div.row.center", btn));
    const alive = () => document.body.contains(wrap);

    // heartbeat that speeds up as the moment gets closer
    let beat = 1100, beating = false;
    const heart = async () => { beating = true; while (beating && alive()) { Sound.heartbeat(); await sleep(beat); } };
    const W = () => machine.clientWidth;
    const ballX = pid => balls.get(pid).offsetLeft + B / 2;
    const light = pid => tags.forEach((el, p) => el.classList.toggle("hot", p === pid));
    function moveClaw(x, ms = MOVE) { claw.style.transitionDuration = ms + "ms"; claw.style.left = x + "px"; return sleep(ms + 50); }
    function ropeTo(len) { rope.style.height = Math.max(10, len) + "px"; head.style.top = Math.max(10, len) + "px"; return sleep(MOVE + 50); }
    function attach(ball) {
        ball.style.transition = "none";
        const top = ball.offsetTop, left = ball.offsetLeft, hx = claw.offsetLeft, hy = head.offsetTop;
        head.append(ball);
        ball.style.left = (left - hx) + "px"; ball.style.top = (top - hy) + "px";
        void ball.offsetWidth;
        ball.style.transition = "left .3s, top .3s";
        ball.style.left = (HEAD_W / 2 - B / 2) + "px"; ball.style.top = (HEAD - B * 0.4) + "px";
    }
    function detach(ball) {
        const m = machine.getBoundingClientRect(), r = ball.getBoundingClientRect();
        ball.style.transition = "none";
        machine.append(ball);
        ball.style.left = (r.left - m.left - machine.clientLeft) + "px"; ball.style.top = (r.top - m.top - machine.clientTop) + "px";
        void ball.offsetWidth;
    }
    async function lift(pid) {
        const ball = balls.get(pid);
        await moveClaw(ballX(pid), 1100);
        status.textContent = `⬇️ ${nm(pid)}의 공으로 내려갑니다…`;
        claw.classList.add("open"); Sound.whoosh();
        await ropeTo(ball.offsetTop + B / 2 - HEAD);
        claw.classList.remove("open"); Sound.click();
        await sleep(700);
        attach(ball); ball.classList.add("held");
        status.textContent = `⬆️ ${nm(pid)}의 공을 잡았다…!`;
        await ropeTo(14);
        return ball;
    }
    async function slip(pid) {
        const ball = balls.get(pid);
        ball.classList.add("wobble"); status.textContent = "흔들… 흔들…";
        await moveClaw(claw.offsetLeft + HEAD_W / 2 - W() * 0.12, 1300);
        claw.classList.add("open");
        detach(ball); ball.classList.remove("held", "wobble");
        Sound.miss(); machine.classList.add("shake"); setTimeout(() => machine.classList.remove("shake"), 500);
        status.textContent = `앗!!! ${nm(pid)}의 공이 떨어졌다!!!`;
        ball.style.transition = "top .55s cubic-bezier(.5,0,1,1), left .55s";
        ball.style.left = Math.min(W() - B, Math.max(W() * 0.32, ball.offsetLeft + (Math.random() * 50 - 25))) + "px";
        ball.style.top = (380 - B - 6) + "px";
        await sleep(600);
        ball.classList.add("bounce"); setTimeout(() => ball.classList.remove("bounce"), 500); Sound.hit();
        await sleep(900);
        claw.classList.remove("open");
    }
    async function countdown() {
        for (const n of ["3", "2", "1"]) {
            count.textContent = n; count.classList.remove("go"); void count.offsetWidth; count.classList.add("go");
            Sound.tick(); await sleep(900);
        }
        count.textContent = "";
    }

    // ✂️ cutTo2 (패자부활전, 3+ survivors): the claw pulls the balls OUT one at a time (one press each, with teasing) until 2 are left
    let fin = cutting ? [winner, loser] : two;
    const outs = [];   // pulled out, in order (first out = lowest)
    const cutOrder = cutting ? shuffle(two.filter(p => p !== winner && p !== loser)) : [];
    const left = () => two.filter(p => !outs.includes(p));
    function settle() {   // the rest roll down to fill the gap
        const L = left(), n = L.length, pr = Math.min(n, 5);
        L.forEach((pid, i) => {
            const ball = balls.get(pid), row = Math.floor(i / pr), col = i % pr;
            const x = n === 2 ? (i ? 76 : 44) : 34 + col * (58 / Math.max(1, pr - 1)) + (row % 2) * 4;
            ball.style.transition = "left .6s ease, top .6s cubic-bezier(.5,0,.6,1.4)";
            ball.style.left = `calc(${x}% - ${B / 2}px)`; ball.style.top = `${380 - B - 6 - row * B * 0.92}px`;
        });
        return sleep(700);
    }
    async function cutOne() {
        btn.disabled = true; btn.textContent = "🕹️ 집게 작동 중…";
        wrap.classList.add("tense"); if (!beating) heart();
        const victim = cutOrder[outs.length], L = left();
        // 1) the claw wanders over a few balls…
        status.textContent = "집게가 누구를 뺄지 고민합니다… 👀";
        const hovers = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < hovers; i++) {
            const pid = i === hovers - 1 ? victim : pick1(L);
            await moveClaw(ballX(pid), 500 + i * 200);
            light(pid); Sound.tick();
            status.textContent = `👀 ${nm(pid)}…?`;
            await sleep(300 + i * 120);
        }
        // 2) sometimes it grabs someone else first — and drops them (phew!)
        if (Math.random() < 0.4 && L.length > 2) {
            const decoy = pick1(L.filter(p => p !== victim));
            light(decoy); await lift(decoy); await slip(decoy);
            status.textContent = `😮‍💨 ${nm(decoy)} 휴… 살았다!`; await sleep(900);
            light(victim); await moveClaw(ballX(victim), 1200);
        }
        // 3) the real grab → wobbling carry → OUT
        const ball = await lift(victim);
        ball.classList.add("wobble"); status.textContent = `흔들… 흔들… ${nm(victim)}…!`;
        await moveClaw(W() * 0.3, 1500);
        if (Math.random() < 0.3) { status.textContent = "버틸까…?!"; Sound.heartbeat(); await sleep(900); }
        await moveClaw(W() * 0.1, 1100);
        claw.classList.add("open"); Sound.whoosh();
        detach(ball); ball.classList.remove("held", "wobble");
        ball.style.transition = "top .5s cubic-bezier(.5,0,1,1)";
        ball.style.top = (machine.clientHeight + 10) + "px";
        await sleep(520);
        ball.remove(); balls.delete(victim); outs.push(victim);
        Sound.boom(); machine.classList.add("shake"); setTimeout(() => machine.classList.remove("shake"), 500);
        light(null);
        const t = tags.get(victim); t.classList.add("lose"); t.querySelector(".claw-tag").textContent = "✕ OUT";
        status.textContent = `💀 ${nm(victim)} OUT! — 남은 공 ${left().length}개`;
        claw.classList.remove("open");
        await settle();
        beating = false; wrap.classList.remove("tense");
        if (left().length > 2) { btn.textContent = `🕹️ 집게 작동 — 1명 빼기 (남은 ${left().length}명)`; btn.disabled = false; return; }
        // 4) the last 2 → the final draw for the chute
        chuteLbl.textContent = chute;
        status.textContent = `최후의 2명: ${fin.map(nm).join(" vs ")} — 집게가 ${chute} 구멍에 떨어뜨리는 공의 주인은 단 1명!`;
        btn.textContent = "🕹️ 운명의 집게 작동 (최종 2명)"; btn.disabled = false;
        btn.onclick = finalRun;
    }
    async function finalRun() {
        btn.disabled = true; btn.textContent = "🕹️ 집게 작동 중…";
        wrap.classList.add("tense"); heart();
        // 1) the claw hesitates between the two balls, slower each time
        status.textContent = "집게가 고민하고 있습니다… 👀";
        const hovers = 5 + Math.floor(Math.random() * 2);
        let first = fin[Math.floor(Math.random() * fin.length)];
        for (let i = 0; i < hovers; i++) {
            const pid = fin.length === 2 ? ((hovers - 1 - i) % 2 === 0 ? first : fin.find(p => p !== first)) : i === hovers - 1 ? first : pick1(fin);
            await moveClaw(ballX(pid), 600 + i * 260);
            light(pid); Sound.tick();
            status.textContent = `👀 ${nm(pid)} 쪽으로…?`;
            await sleep(350 + i * 120);
        }
        // 2) countdown before the drop
        beat = 800;
        await countdown();
        // 3) failed grabs (always when it goes for the loser first, sometimes even on the winner)
        const tries = first !== winner ? [first] : Math.random() < 0.5 ? [winner] : [];
        if (tries.length && Math.random() < 0.45) tries.push(tries[0] !== winner ? winner : loser);
        for (const pid of tries) {
            light(pid); await lift(pid); await slip(pid);
            beat = Math.max(420, beat - 150);
            status.textContent = "🕹️ 다시 한 번…!"; await sleep(900);
            const next = tries[tries.indexOf(pid) + 1] || winner;
            light(next); await moveClaw(ballX(next), 1500);
        }
        // 4) the winning grab and a wobbly, painfully slow carry to the chute
        beat = 380;
        light(winner);
        const ball = await lift(winner);
        ball.classList.add("wobble"); status.textContent = "흔들… 흔들… 버텨라…!!";
        await moveClaw(W() * 0.3, 2200);
        await sleep(1300);
        status.textContent = "조금만 더…!!!";
        await moveClaw(W() * 0.1, 1600);
        claw.classList.add("open"); Sound.whoosh();
        detach(ball); ball.classList.remove("held", "wobble");
        ball.style.transition = "top .5s cubic-bezier(.5,0,1,1)";
        ball.style.top = (machine.clientHeight + 10) + "px";
        await sleep(520);
        beating = false;
        Sound.boom(); machine.classList.add("flash");
        wrap.classList.remove("tense");
        tags.get(winner).classList.add("win"); tags.get(winner).querySelector(".claw-tag").textContent = winTag;
        for (const p of fin) if (p !== winner) tags.get(p).classList.add("lose");
        light(null);
        status.textContent = winLine ? winLine(nm(winner)) : `👑 ${nm(winner)} 시즌 우승!!!`;
        Sound.fanfare(); confetti(160, ["👑", "🎉", "✨", "🪙"]);
        await sleep(3000);
        onDone(winner, loser, outs); // loser: the other ball left in the final (패자부활전 2위)
    }
    // (set after finalRun is defined — a 2-ball claw (the final's 1 : 1 tie-break) starts straight with it)
    if (cutting) { btn.textContent = `🕹️ 집게 작동 — 1명 빼기 (남은 ${N}명)`; btn.onclick = cutOne; }
    else btn.onclick = finalRun;
    return wrap;
}

// ------------------------------------------------------------------ champion celebration
export function winnerCelebration(s, { actions = [] } = {}) {
    const win = s.winnerId;
    const others = s.roster.filter(p => p !== win).sort((a, b) => (s.ps[a].rank || 99) - (s.ps[b].rank || 99));
    const person = (pid, i) => h("div.cel-p", { style: { "--i": i } }, avatar(pid, 50, { effect: false }), h("small", `${s.ps[pid].rank || "-"}위`), h("b", nm(pid)));
    // ranks 2, 4, 6 … on the left (closest to the champion first), 3, 5, 7 … on the right
    const left = h("div.cel-side.left", others.filter((_, i) => i % 2 === 0).map((p, i) => person(p, i)));
    const right = h("div.cel-side.right", others.filter((_, i) => i % 2 === 1).map((p, i) => person(p, i)));
    const words = h("div.cel-words", Array.from({ length: 8 }, (_, i) => h("span", { style: { "--a": `${i * 45}deg`, "--i": i } }, "Winner")));
    const center = h("div.cel-center", words, h("div.cel-crown", "👑"), avatar(win, 190), h("div.cel-name", nm(win)));
    const sky = h("div.cel-sky");
    const acts = h("div.cel-actions", actions);
    const stage = h("div.cel-stage", sky,
        h("h2.cel-title", `SEASON ${s.number} CHAMPION`),
        h("div.cel-line", left, center, right),
        s.finalRes?.claw ? h("div.cel-how", "🤝 결승 1 : 1 접전 끝에 🕹️ 집게 결정전 승리!")
            : s.finalRes?.emo && s.finalRes.emo === s.finalRes.weapon ? h("div.cel-how", "🐾 EmoMon 배틀 · ⚔️ 무기 대결 2 : 0 완승!") : null,
        h("p.cel-sub", `${s.roster.length}명의 갬블러 중 최후의 1인 · 명예의 전당 등극!`),
        acts);
    // balloons + fireworks while the page is open
    const alive = () => document.body.contains(stage);
    let started = false;
    const balloon = () => {
        const b = h("span.cel-balloon", { style: { left: Math.random() * 96 + "%", "--h": Math.floor(Math.random() * 360) + "deg", "--t": (6 + Math.random() * 4).toFixed(1) + "s", "--dx": (Math.random() * 80 - 40) + "px" } }, "🎈");
        sky.append(b); setTimeout(() => b.remove(), 11000);
    };
    const firework = () => {
        const f = h("div.cel-fw", { style: { left: 8 + Math.random() * 84 + "%", top: 5 + Math.random() * 45 + "%", "--c": `hsl(${Math.floor(Math.random() * 360)} 95% 62%)` } },
            Array.from({ length: 14 }, (_, i) => h("i", { style: { "--a": `${i * (360 / 14)}deg` } })));
        sky.append(f); setTimeout(() => f.remove(), 1500);
    };
    const tick = setInterval(() => {
        if (!alive()) { if (started) clearInterval(tick); return; }
        started = true;
        balloon();
        if (Math.random() < 0.55) firework();
    }, 420);
    setTimeout(() => { for (let i = 0; i < 12; i++) setTimeout(balloon, i * 90); for (let i = 0; i < 4; i++) setTimeout(firework, 200 + i * 250); Sound.fanfare(); confetti(160, ["👑", "🎉", "🎈", "✨", "🪙"]); }, 150);
    setTimeout(() => acts.classList.add("show"), 4000);
    return stage;
}
