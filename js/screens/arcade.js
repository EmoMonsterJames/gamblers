// =====================================================================
// 🕹️ ARCADE — Survival Land side-scroller (패자부활전 only).
// The player's profile picture runs to the 🏰 boss castle, then fights the
// boss: one of 🎰 slot machine · 🐙 king octopus · ☀️ evil sun · 👻 giant ghost (2:00 clock). ← → move · ↓ crouch / swim down / drop / enter a door ·
// ↑ jump (swim up under water) · SPACE throws an arcade orb (5 to start, max 20).
//   · one random stage per arrival: 🌊 Sea (상) · 🏜️ Desert (중) · 🏘️ Village (중) · 👻 Haunted House (상)
//   · ~2:30 long, 3:00 limit · 2 tries per turn (a pit / time out uses one)
//   · touching a monster HP −10, a shot HP −5 (the player's real revival HP)
//   · 🎰 slot + 🃏 casino doors in every stage (+ 🏪 shop or 🔍 capture): ↓ at a door
//     pauses the arcade and the turn clock and opens that corner (found corners stay open)
//   · ❤ hearts +10 HP · 🔮 orbs refill the weapon
//   · ⏰ time out HP −50 (warned before the start) · 🏆 boss clear → 🎫 미션완료권 (onWin)
// arcadeView(pid, t, { hurt, heal, onCorner, onDead, onWin, onChange }) → { el, pause, resume, stop }
// =====================================================================
import { h, sleep } from "../core/util.js";
import { Sound, tone, noise, midi, bgmVoice, bgmNoise, kick } from "../core/sound.js";
import { confetti } from "../core/fx.js";
import { Store } from "../core/store.js";

export const ARCADE_STAGES = {
    sea:     { name: "바다 아케이드", emoji: "🌊", diff: "상", len: 9300, water: true, sky: ["#0c4a6e", "#082f49", "#020617"] },
    desert:  { name: "사막 아케이드", emoji: "🏜️", diff: "중", len: 12700, oasis: true, sky: ["#fde68a", "#f59e0b", "#b45309"] },
    village: { name: "빌리지 아케이드", emoji: "🏘️", diff: "중", len: 12700, sky: ["#7dd3fc", "#bae6fd", "#e0f2fe"] },
    haunted: { name: "유령의집 아케이드", emoji: "👻", diff: "상", len: 12300, sky: ["#1e1b4b", "#2e1065", "#0a0118"] }
};
export const ARCADE_TRIES = 2, ARCADE_LIMIT = 180, ORB_START = 5, ORB_MAX = 20;
// ⏰ a stage not finished within the 3:00 limit costs HP −50 ·
// 🏆 the boss cleared = a 🎫 미션완료권 (usable in the revival)
export const ARCADE_TIMEOUT_HP = 50;
// 🎲 the arcade game is drawn by itself this many seconds after the arcade opens
export const ARCADE_AUTO_PICK = 5;
// ▶ …then START presses itself after a 3-second count
export const ARCADE_AUTO_START = 3;
export const CORNER_KINDS = { slot: { emoji: "🎰", label: "SLOT", tab: "arc:slot" }, casino: { emoji: "🃏", label: "CASINO", tab: "arc:casino" }, shop: { emoji: "🏪", label: "SHOP", tab: "shop:general" }, capture: { emoji: "🔍", label: "CAPTURE", tab: "emo:capture" } };
export const ARCADE_KEYS = "← → 이동 · ↓ 엎드리기 / 아래로 헤엄 / 발판 내려가기 / 문 들어가기 · ↑ 점프 · ↑↑ 2단 점프 (물속: 위로 헤엄) · SPACE 구슬 발사";

// ---- 🎵 chiptune BGM: one loop per stage + the boss fight (plays only while the arcade is running)
// lead / bass: 8th notes ("." rest, "-" hold the note before, "|" bar line) · drums: 16ths (k kick · s snare · h hat)
const NOTE = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
const seq = s => s.replace(/\|/g, " ").trim().split(/\s+/).map(x => { if (x === ".") return 0; if (x === "-") return -1; const m = /^([A-G]#?)(\d)$/.exec(x); return m ? 12 * (+m[2] + 1) + NOTE[m[1]] : 0; });
// parts: 4-bar sections { lead, bass, drums? } (32 eighths each) · form: the order they play in, e.g. "A B A C D B"
// → a long loop (~45–75 s) instead of one short phrase repeating
export function chipSong(name, { bpm, parts, form, drums: baseDrums, leadType = "square", leadVol = 0.045, bassType = "triangle", bassVol = 0.1, extra }) {
    const order = form.split(/\s+/);
    const Ld = seq(order.map(p => parts[p].lead).join(" ")), B = seq(order.map(p => parts[p].bass).join(" "));
    const drums = order.map(p => (parts[p].drums || baseDrums).repeat(4)).join("");
    return {
        name, bpm, steps: Ld.length * 2,
        play(a, out, step, t, len) {
            const e = step >> 1;
            if (!(step & 1)) {
                const n = Ld[e];
                if (n > 0) { let d = 1; while (Ld[(e + d) % Ld.length] === -1 && d < 8) d++; bgmVoice(a, out, t, { freq: midi(n), type: leadType, dur: len * 2 * d * 0.92, vol: leadVol, cut: 3400, cutEnd: 1400, attack: 0.004 }); }
                const b = B[e % B.length];
                if (b > 0) bgmVoice(a, out, t, { freq: midi(b), type: bassType, dur: len * 1.8, vol: bassVol, cut: 1000, cutEnd: 300, attack: 0.004 });
            }
            const dr = drums[step % drums.length];
            if (dr === "k") kick(a, out, t, 0.3);
            else if (dr === "s") bgmNoise(a, out, t, { dur: 0.1, vol: 0.06, hp: 1800 });
            else if (dr === "h") bgmNoise(a, out, t, { dur: 0.03, vol: 0.022, hp: 7500 });
            extra?.(a, out, step, t, len);
        }
    };
}
export const ARCADE_BGM = {
    // 🌊 bouncy D-major sea shanty with bubble blips
    sea: chipSong("arcade_sea", {
        bpm: 132, leadType: "triangle", leadVol: 0.07, drums: "k.h.s.h.k.k.s.h.", form: "A B A C D B C A",
        parts: {
            A: { lead: "D5 F#5 A5 - F#5 A5 B5 A5 | G5 - E5 - F#5 - D5 - | E5 F#5 G5 - B5 A5 G5 F#5 | E5 - A4 - D5 - - .",
                 bass: "D3 . A2 . D3 . A2 . | G2 . D3 . G2 . D3 . | E2 . B2 . E2 . B2 . | A2 . E3 . A2 . C#3 ." },
            B: { lead: "B4 D5 F#5 - E5 D5 C#5 - | D5 - B4 - A4 - F#4 - | G4 B4 D5 - G5 F#5 E5 D5 | C#5 - E5 - A5 - - .",
                 bass: "B2 . F#3 . B2 . F#3 . | G2 . D3 . G2 . D3 . | E2 . B2 . E2 . B2 . | A2 . E3 . A2 . A2 ." },
            C: { lead: "A5 . A5 B5 A5 F#5 D5 . | G5 . G5 A5 G5 E5 C#5 . | F#5 . F#5 G5 F#5 D5 B4 . | C#5 D5 E5 F#5 G5 A5 B5 C#6",
                 bass: "D3 D3 A2 A2 D3 D3 A2 A2 | E3 E3 A2 A2 E3 E3 A2 A2 | B2 B2 F#2 F#2 B2 B2 F#2 F#2 | A2 A2 A2 A2 A2 A2 C#3 C#3", drums: "k.hhs.h.k.hhs.hs" },
            D: { lead: "D6 - - - A5 - - - | B5 - - - F#5 - - - | G5 - - - D5 - - - | E5 - - - A4 - - -",
                 bass: "D3 - . . F#2 - . . | B2 - . . F#2 - . . | G2 - . . D3 - . . | A2 - . . A2 - . .", drums: "k.......h......." }
        },
        extra: (a, o, s, t) => { if (s % 16 === 14) bgmVoice(a, o, t, { freq: 900 + Math.random() * 500, type: "sine", dur: 0.08, vol: 0.025, cut: 5000, cutEnd: 3000, attack: 0.002 }); }
    }),
    // 🏜️ E phrygian-dominant caravan groove
    desert: chipSong("arcade_desert", {
        bpm: 116, leadVol: 0.04, drums: "k..k..s.k.k...s.", form: "A B A C D A B C",
        parts: {
            A: { lead: "E5 F5 G#5 - F5 E5 F5 - | E5 - D5 C5 B4 - . . | A4 B4 C5 - B4 C5 D5 - | E5 F5 E5 D5 E5 - - .",
                 bass: "E2 . E2 B2 E2 . E2 B2 | E2 . E2 B2 F2 . F2 C3 | A2 . A2 E3 D2 . D2 A2 | E2 . E2 B2 E2 . F2 ." },
            B: { lead: "B4 C5 B4 A4 G#4 - A4 B4 | C5 - B4 A4 G#4 - F4 E4 | F4 G#4 A4 B4 C5 D5 C5 B4 | A4 G#4 F4 - E4 - - .",
                 bass: "A2 . A2 E3 A2 . A2 E3 | E2 . E2 B2 E2 . E2 B2 | F2 . F2 C3 F2 . F2 C3 | E2 . E2 B2 E2 . E2 ." },
            C: { lead: "E6 - D6 C6 B5 - C6 B5 | A5 - G#5 - F5 E5 F5 - | G#5 A5 B5 - A5 G#5 F5 - | E5 - - - E5 F5 G#5 B5",
                 bass: "E2 . B2 . E2 . B2 . | D2 . A2 . D2 . A2 . | C2 . G2 . F2 . C3 . | E2 . B2 . E2 . E2 ." },
            D: { lead: "E5 . . . . . . . | F5 . . . . . . . | G#5 . . . . . . . | B5 - A5 - G#5 - F5 -",
                 bass: "E2 . E2 . E2 . E2 . | F2 . F2 . F2 . F2 . | E2 . E2 . E2 . E2 . | E2 . F2 . G#2 . A2 .", drums: "k.kk.ks.k.k.kss." }
        },
        extra: (a, o, s, t) => { if (s % 4 === 2) bgmVoice(a, o, t, { freq: 1150, type: "sine", dur: 0.05, vol: 0.03, cut: 6000, cutEnd: 3000, attack: 0.001 }); }
    }),
    // 🏘️ cheerful C-major village march (oom-pah bass)
    village: chipSong("arcade_village", {
        bpm: 144, drums: "k.h.s.h.k.h.s.h.", form: "A B A C D B A D",
        parts: {
            A: { lead: "C5 E5 G5 E5 C6 - G5 - | A5 G5 F5 E5 D5 - . . | F5 A5 C6 A5 G5 - E5 - | D5 E5 F5 D5 C5 - - .",
                 bass: "C3 G3 C3 G3 C3 G3 C3 G3 | F2 C3 F2 C3 G2 D3 G2 D3 | F2 C3 F2 C3 C3 G3 C3 G3 | G2 D3 G2 D3 C3 G3 C3 ." },
            B: { lead: "E5 - D5 C5 D5 - G4 - | E5 - D5 C5 D5 - - . | F5 - E5 D5 E5 - C5 - | D5 E5 D5 B4 C5 - - .",
                 bass: "C3 G3 C3 G3 G2 D3 G2 D3 | C3 G3 C3 G3 G2 D3 G2 D3 | F2 C3 F2 C3 C3 G3 C3 G3 | G2 D3 G2 D3 C3 G3 C3 ." },
            C: { lead: "A4 C5 E5 - A5 - E5 - | G4 B4 D5 - G5 - D5 - | F4 A4 C5 - F5 - C5 - | E5 - G#4 - B4 - E5 -",
                 bass: "A2 E3 A2 E3 A2 E3 A2 E3 | G2 D3 G2 D3 G2 D3 G2 D3 | F2 C3 F2 C3 F2 C3 F2 C3 | E2 B2 E2 B2 E2 B2 E2 B2", drums: "k...s...k.k.s..." },
            D: { lead: "C6 B5 A5 G5 A5 G5 F5 E5 | F5 E5 D5 C5 D5 - G5 - | C6 B5 A5 G5 A5 G5 F5 E5 | D5 G5 B5 D6 C6 - - .",
                 bass: "C3 G3 C3 G3 C3 G3 C3 G3 | F2 C3 F2 C3 G2 D3 G2 D3 | F2 C3 F2 C3 C3 G3 C3 G3 | G2 D3 G2 D3 C3 G3 C3 .", drums: "k.hhs.h.k.hhs.ss" }
        }
    }),
    // 👻 slow A-minor creep with a low drone
    haunted: chipSong("arcade_haunted", {
        bpm: 104, leadType: "triangle", leadVol: 0.075, bassType: "sine", bassVol: 0.12, drums: "k.......s.......", form: "A B C A D B C D",
        parts: {
            A: { lead: "A4 . C5 . E5 - D#5 - | E5 . F5 E5 D5 - - . | C5 . E5 . A5 - G#5 - | F5 E5 D5 C5 B4 - G#4 .",
                 bass: "A2 - . . A2 - . . | D3 - . . D3 - . . | F2 - . . F2 - . . | E2 - . . E2 - G#2 ." },
            B: { lead: "E5 - - . F5 - E5 . | D#5 - E5 - . . . . | C5 - - . D5 - C5 . | B4 - G#4 - . . . .",
                 bass: "A2 - . . A2 - . . | B2 - . . B2 - . . | A2 - . . A2 - . . | E2 - . . E2 - . ." },
            C: { lead: "A4 A#4 B4 C5 C#5 D5 D#5 E5 | . . . . E5 - . . | F5 E5 D#5 D5 C#5 C5 B4 A#4 | A4 - - - . . . .",
                 bass: "A2 . A2 . A2 . A2 . | E2 - . . E2 - . . | D2 . D2 . D2 . D2 . | A2 - . . . . . .", drums: "k...h...s...h..." },
            D: { lead: "A5 . . . E5 . . . | F5 . . . C5 . . . | D5 . . . A4 . . . | G#4 . . . B4 . E5 .",
                 bass: "A2 - - - . . . . | F2 - - - . . . . | D2 - - - . . . . | E2 - - - . . . .", drums: "................" }
        },
        extra: (a, o, s, t, len) => { if (s % 32 === 0) bgmVoice(a, o, t, { freq: midi(33), type: "sawtooth", dur: len * 30, vol: 0.03, cut: 420, cutEnd: 200, attack: 0.4 }); }
    }),
    // 🏰 fast E-minor boss battle
    boss: chipSong("arcade_boss", {
        bpm: 168, leadVol: 0.045, bassType: "sawtooth", bassVol: 0.06, drums: "k.h.s.hkk.h.s.h.", form: "A A B C A B C B",
        parts: {
            A: { lead: "E5 . E5 G5 . E5 B5 A5 | G5 . F#5 . E5 . D5 . | E5 . E5 G5 . E5 C6 B5 | A5 G5 F#5 D5 E5 - - .",
                 bass: "E2 E3 E2 E3 E2 E3 E2 E3 | C2 C3 C2 C3 D2 D3 D2 D3 | E2 E3 E2 E3 E2 E3 E2 E3 | C2 C3 D2 D3 E2 E3 E2 E3" },
            B: { lead: "B5 . A5 . G5 . F#5 . | G5 . A5 . B5 . E5 . | C6 . B5 . A5 . G5 . | F#5 G5 A5 B5 F#5 - - .",
                 bass: "E2 E3 E2 E3 E2 E3 E2 E3 | G2 G3 G2 G3 G2 G3 G2 G3 | A2 A3 A2 A3 A2 A3 A2 A3 | B2 B3 B2 B3 B2 B3 B2 B3" },
            C: { lead: "E6 . D6 . B5 . G5 . | A5 . B5 . G5 . E5 . | D6 . C6 . A5 . F#5 . | G5 . A5 . B5 - B5 .",
                 bass: "C2 C3 C2 C3 C2 C3 C2 C3 | D2 D3 D2 D3 D2 D3 D2 D3 | B1 B2 B1 B2 B1 B2 B1 B2 | E2 E3 E2 E3 B1 B2 B1 B2", drums: "kkh.s.hkkkh.s.ss" }
        }
    })
};
const ARCADE_BGM_NAMES = new Set(Object.values(ARCADE_BGM).map(s => s.name));
const ARCADE_BGM_VOL = 0.4;

const W = 960, H = 480, GY = 416;
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
// 🔮 orb · ❤ heart · 🦸 superman (40% rarer than a heart: 4 s of no HP loss and no orb used, rainbow picture)
const itemKind = () => { const r = Math.random() * 1.03; return r < 0.5 ? "orb" : r < 0.83 ? "heart" : "super"; };
export const SUPER_SEC = 4, BOSS_LIMIT = 120;
// 🏰 the 4 bosses (one drawn at random at the castle) · HP 100 each
const BOSSES = {
    slot: { name: "거대한 슬롯머신", eul: "을", emoji: "🎰", plats: [{ x: 360, y: 280, w: 240 }], sky: ["#3b0764", "#1e1b4b", "#0a0118"], ground: ["#444", "#111", "#888"],
        rule: "밟거나 구슬로 공격! 💵 돈다발을 잡으면 개당 +100G (내 원래 골드로!) · 🪙 코인은 밟거나 구슬로 없애지 않으면 계속 튕겨 다닙니다 · 🔥 불 코인은 3초 뒤 불덩이로 떨어집니다 (닿으면 HP −3) · 🌀 보스가 회전하며 방 안을 빠르게 튕겨 다니기도 합니다!",
        make: () => ({ x: 720, y: GY - 150, w: 120, h: 150, vx: 0, vy: 0, ground: true, reel: [0, 0, 0], next: 1.2 }) },
    octo: { name: "왕문어", eul: "를", emoji: "🐙", plats: [{ x: 110, y: 340, w: 150 }, { x: 405, y: 262, w: 150 }, { x: 700, y: 340, w: 150 }], sky: ["#0e7490", "#0c4a6e", "#020617"], ground: ["#a16207", "#422006", "#fbbf24"],
        rule: "물속이라 몸이 둔합니다 — 헤엄치며 구슬로만 공격 (밟기 X)! 🫧 물방울에 맞으면 3초 동안 갇혀 둥둥 떠다니고, 그때 문어나 다리에 맞으면 물방울이 터지며 HP −5 · 🌀 문어 스핀 · 🦑 다리 1~8개가 사방으로 쭉! · 가끔 반짝이는 🐙 구운 아기문어를 던져 줍니다 (먹으면 식량 +3 · HP +5, 3초 뒤 사라짐) · 발판 3개",
        make: () => ({ x: 620, y: 150, w: 140, h: 130, vx: 0, vy: 0, legs: [] }) },
    sun: { name: "햇님", eul: "을", emoji: "☀️", plats: [{ x: 190, y: 300, w: 170 }, { x: 600, y: 300, w: 170 }], sky: ["#fde68a", "#f59e0b", "#b45309"], ground: ["#f59e0b", "#92400e", "#fde68a"],
        rule: "사막 하늘의 나쁜 햇님! 밟을 수 없고, 햇님이 아래로 내려왔을 때 구슬로 공격하세요 · 🔥 좌우로 빠르게 다니며 불덩이 1~3개 (바닥에서 2초 동안 타요, HP −5) · ⬇️ 천천히 내려와 입에서 불덩이 발사 (HP −5) · 🌀 지그재그 회전 (+ 불덩이) · 발판 2개",
        make: () => ({ x: 400, y: 30, w: 130, h: 130, dir: 1 }) },
    ghost: { name: "거대한 유령", eul: "을", emoji: "👻", plats: [{ x: 170, y: 290, w: 180 }, { x: 610, y: 290, w: 180 }], sky: ["#1e1b4b", "#18181b", "#020617"], ground: ["#3f3f46", "#09090b", "#7c3aed"],
        rule: "어두운 성 — 가끔 불이 꺼져 2초 동안 앞이 안 보입니다! 구슬로만 공격 (밟기 X) · 👻 사라졌다가 내 옆에 갑자기 나타나요 (HP −5) · 👻👻 분신 (자신 포함 최대 4마리, 3~6초 뒤 사라짐 — 분신은 맞혀도 소용없음) · 👁️ 눈알 던지기 (HP −2) · 발판 2개",
        make: () => ({ x: 640, y: 150, w: 130, h: 130, clones: [], fade: 0 }) }
};

// emoji sprites drawn once into small canvases
const SPR = new Map();
function spr(e, size, { dark = false, flip = false } = {}) {
    const k = `${e}|${size}|${dark}|${flip}`;
    if (SPR.has(k)) return SPR.get(k);
    const c = document.createElement("canvas"); c.width = c.height = Math.ceil(size * 1.25);
    const x = c.getContext("2d");
    x.font = `${size}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    x.textAlign = "center"; x.textBaseline = "middle";
    if (flip) { x.translate(c.width, 0); x.scale(-1, 1); }
    if (dark) x.filter = "brightness(0.25) saturate(0)";
    x.fillText(e, c.width / 2, c.height / 2 + size * 0.06);
    SPR.set(k, c);
    return c;
}
const drawE = (g, e, x, y, size, o = {}) => { const c = spr(e, size, o); g.drawImage(c, x - c.width / 2, y - c.height / 2); };

// ---------------------------------------------------------------- monsters
// stomp: can be jumped on · gun: an orb kills it · hp: orb hits needed · inv: cannot be killed
const MON = {
    crow:   { e: "🐦", dark: true, w: 34, h: 30, stomp: true, gun: true, fly: true },
    worm:   { e: "🐛", w: 36, h: 26, stomp: true, gun: true, speed: 40 },
    flower: { e: "🌺", w: 38, h: 40, stomp: false, gun: true, still: true },
    fish:   { e: "🐟", w: 34, h: 26, stomp: false, gun: true, swim: true },
    squid:  { e: "🦑", w: 36, h: 38, stomp: false, gun: true, swim: true },
    clam:   { e: "🦪", w: 38, h: 30, stomp: false, gun: true, still: true },
    shark:  { e: "🦈", w: 96, h: 54, stomp: false, gun: false, inv: true, swim: true, big: 70 },
    star:   { e: "⭐", w: 32, h: 32, stomp: false, gun: true, still: true },
    puffer: { e: "🐡", w: 38, h: 36, stomp: false, gun: true, swim: true },
    coco:   { e: "🥥", w: 34, h: 34, stomp: true, gun: true, speed: 55 },
    scorp:  { e: "🦂", w: 40, h: 30, stomp: false, gun: true, speed: 30 },
    sphinx: { e: "🦁", w: 48, h: 46, stomp: false, gun: true, speed: 35, crown: true },
    dog:    { e: "🐕", w: 44, h: 34, stomp: true, gun: true, speed: 70 },
    car:    { e: "🚗", w: 62, h: 38, stomp: true, gun: true, still: true },
    cloud:  { e: "☁️", w: 70, h: 44, inv: true, fly: true },
    ghost:  { e: "👻", w: 38, h: 40, stomp: true, gun: true, fly: true },
    eye:    { e: "👁️", w: 34, h: 34, stomp: true, gun: true, speed: 60 },
    dragon: { e: "🐉", w: 78, h: 64, stomp: true, gun: true, hp: 3, speed: 40, big: 64 }
};
const POOLS = {
    sea: ["fish", "fish", "squid", "clam", "shark", "star", "puffer"],
    desert: ["coco", "scorp", "sphinx", "coco", "crow", "worm", "flower"],
    village: ["dog", "car", "dog", "car", "crow", "worm", "flower"],
    haunted: ["ghost", "eye", "dragon", "ghost", "eye", "crow", "worm", "flower"]
};

// ---------------------------------------------------------------- the level
function buildLevel(kind) {
    const S = ARCADE_STAGES[kind], L = S.len, hard = S.diff === "상";
    const ground = [], plats = [], blocks = [], mons = [], items = [], doors = [], water = [];
    // ground with pits (no pits under the sea)
    let x = 0;
    while (x < L) {
        const seg = x < 700 || S.water ? L : rint(520, 980);
        ground.push({ x0: x, x1: Math.min(L, x + seg) });
        x += seg;
        if (x < L - 900 && !S.water) x += rint(hard ? 110 : 90, hard ? 170 : 140);
    }
    if (S.water) water.push({ x0: -200, x1: L + 400, top: 40 });
    // 🌴 desert oasis: a pool to swim through (with fish and squid)
    if (S.oasis) {
        const ox = Math.round(L * 0.52);
        water.push({ x0: ox, x1: ox + 760, top: 250 });
        mons.push(mk("fish", ox + 200, 330), mk("squid", ox + 520, 300), mk("fish", ox + 650, 360));
    }
    // floating platforms + ❓ slot blocks
    for (let px = 520; px < L - 700; px += rint(380, 620)) {
        const y = rint(250, 320), w = rint(3, 5) * 32;
        plats.push({ x: px, y, w, h: 18 });
        if (Math.random() < 0.55) blocks.push({ x: px + w / 2 - 16, y: y - 120, w: 32, h: 32, used: false, item: itemKind() });
    }
    // corner doors: 🎰 SLOT and 🃏 CASINO in every stage (random order) + one of 🏪 🔍, far apart
    const kinds = [...["slot", "casino"].sort(() => Math.random() - 0.5), pick(["shop", "capture"])].sort(() => Math.random() - 0.5);
    kinds.forEach((k, i) => doors.push({ kind: k, x: Math.round(L * (0.22 + i * 0.26)), y: GY - 92, w: 80, h: 92 }));
    // monsters
    const pool = POOLS[kind];
    const gap = hard ? 300 : 380;
    for (let mx = 900; mx < L - 600; mx += rint(gap * 0.7, gap * 1.3)) {
        if (doors.some(d => Math.abs(d.x - mx) < 120)) continue;
        const k = pick(pool), M = MON[k];
        const y = M.fly ? rint(120, 220) : M.swim ? rint(120, 360) : GY - M.h;
        if (!M.fly && !M.swim && !onGround(ground, mx + M.w / 2)) continue;
        if (!S.water && M.swim) continue;
        mons.push(mk(k, mx, y));
    }
    // pickups
    for (let ix = 800; ix < L - 500; ix += rint(700, 1100)) items.push({ kind: itemKind(), x: ix, y: rint(200, 330), w: 28, h: 28 });
    return { kind, S, L, ground, plats, blocks, mons, items, doors, water, castle: { x: L - 320, y: GY - 200, w: 220, h: 200 } };
}
function mk(k, x, y) {
    const M = MON[k];
    return { k, M, x, y, w: M.w, h: M.h, vx: (M.speed || 0) * (Math.random() < 0.5 ? -1 : 1), vy: 0, hp: M.hp || 1, t: rnd(0, 2), home: y, dead: false, cool: rnd(1, 3), dir: -1, state: "idle" };
}
const onGround = (ground, x) => ground.some(g => x >= g.x0 && x <= g.x1);

// ---------------------------------------------------------------- the view
export function arcadeView(pid, t, opts) {
    // stage: null until the arcade game roulette has picked one (pickStage)
    const A = (t.arcade ||= { stage: null, tries: 0, castle: false, boss: false, found: [] });
    let S = A.stage ? ARCADE_STAGES[A.stage] : null;
    const canvas = h("canvas.arc-canvas", { width: W, height: H, tabindex: 0 });
    const g = canvas.getContext("2d");
    const hud = h("div.arc-hud");
    const panel = h("div.arc-panel");
    const topName = h("b"), topDiff = h("span.arc-diff");
    const drawTop = () => { topName.textContent = S ? `${S.emoji} ${S.name}` : "🕹️ 아케이드 게임 뽑기"; topDiff.textContent = S ? `난이도 ${S.diff}` : "랜덤 선택"; };
    drawTop();
    const el = h("div.arc-root.game-screen", h("div.arc-top", topName, topDiff, h("span", `기회 ${Math.max(0, ARCADE_TRIES - A.tries)} / ${ARCADE_TRIES}`)), h("div.arc-stage", canvas, panel), hud, h("p.arc-keys", "🎮 ", ARCADE_KEYS));
    const face = new Image(); face.crossOrigin = "anonymous"; face.src = Store.player(pid)?.profile_image || "";
    const keys = {};
    let lv = null, P = null, shots = [], foeShots = [], coins = [], cash = [], fires = [], fx = [], cam = 0, time = 0, raf = 0, last = 0, running = false, mode = "menu", boss = null, stopped = false, bossTimers = null, bossTime = 0, dark = 0;
    const setBusy = b => el.classList.toggle("busy", b);

    // ---- input
    const KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", " ": "f", Spacebar: "f", a: "l", d: "r", w: "u", s: "d" };
    const down = e => {
        const k = KEYMAP[e.key];
        if (!k || !running) return;
        e.preventDefault();
        if (!keys[k]) { keys[k] = true; if (k === "u") jumpKey(); if (k === "f") shoot(); if (k === "d") door(); }
    };
    const up = e => { const k = KEYMAP[e.key]; if (k) keys[k] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    // ---- panels
    function showPanel(...kids) { panel.replaceChildren(...kids); panel.classList.add("on"); }
    function hidePanel() { panel.classList.remove("on"); panel.replaceChildren(); }
    // ↑ on the ground: jump · ↑ again in the air: a second, higher jump (once until landing) · under water: swim up
    function jumpKey() {
        if (!P || P.water || P.stun > 0) { if (P) P.jumpQ = 0.12; return; }
        if (P.ground) { P.jumpQ = 0.12; return; }
        if (P.dbl) return;
        P.dbl = true; P.jumpQ = 0; P.ground = false;
        P.vy = -760;
        tone(660, 0.07, "square", 0.03, 0, 420); tone(990, 0.1, "triangle", 0.03, 0.05, 300);
        fx.push({ txt: "⬆⬆", x: P.x + 2, y: P.y + P.h + 8, t: 0.6, c: "#fde047" });
    }
    // 🎲 every arcade game is shown, then the roulette lands on one at random
    // lobby: show every arcade game first; the player presses 🎲 to draw one, then ▶ START on the drawn game
    function pickStage() {
        mode = "menu"; setBusy(false);
        const ids = Object.keys(ARCADE_STAGES);
        const cards = ids.map(id => { const x = ARCADE_STAGES[id]; return h("div.arc-pick", { "data-id": id }, h("div.arc-pick-ico", x.emoji), h("b", x.name), h("small", `난이도 ${x.diff}`)); });
        const msg = h("p.arc-pick-msg", `🎲 ${ARCADE_AUTO_PICK}초 뒤에 위 4종 중 하나가 자동으로 뽑힙니다.`);
        // no button: a 5-second countdown, then the roulette runs by itself
        const btn = h("div.arc-auto", h("b.arc-auto-n", String(ARCADE_AUTO_PICK)), h("small", "초 뒤 자동 뽑기"));
        let left = ARCADE_AUTO_PICK;
        const cd = setInterval(() => {
            if (stopped || mode !== "menu" || A.stage) { clearInterval(cd); return; }
            if (!document.body.contains(btn)) return; // the arcade tab is not on screen: wait
            left--;
            btn.querySelector(".arc-auto-n").textContent = String(Math.max(0, left));
            tone(left > 0 ? 660 : 990, 0.06, "square", 0.025);
            if (left <= 0) { clearInterval(cd); btn.replaceChildren(h("b", "🎲 뽑는 중…")); rollStage(ids, cards, msg); }
        }, 1000);
        showPanel(h("div.arc-card.arc-pick-card", h("h3", "🕹️ 아케이드 게임"), h("small", `길이 약 2분 30초 · 제한 시간 3분 · 남은 기회 ${ARCADE_TRIES - A.tries}번`),
            h("div.arc-pick-grid", cards), msg,
            h("p.small", "괴물과 부딪히면 HP −10 · 탄환 HP −5 · 밟거나 구슬로 처치! 스테이지마다 🎰 SLOT · 🃏 CASINO 코너 문은 꼭 있고, 🏪 · 🔍 중 1개가 더 있어요. 🦸 슈퍼맨을 먹으면 4초 동안 무적! 문 앞에서 ⬇️ — 이용하는 동안 시간이 멈춥니다."),
            h("div.arc-warn", h("b", "⚠️ 경고: 스테이지 제한 시간 3분"), h("span", `시간 안에 🏰 보스성에 들어가지 못하면 ❤ HP −${ARCADE_TIMEOUT_HP} (+ 기회 1번 소모 · HP가 바닥나면 사망)`)),
            h("p.small.arc-rule", "🏆 보스 클리어 보상: 🎫 미션완료권 (패자부활 미션 통과)"),
            btn));
    }
    async function rollStage(ids, cards, msg) {
        mode = "pick"; setBusy(true);
        msg.textContent = "🎲 아케이드 게임을 랜덤으로 뽑습니다…";
        const win = pick(ids);
        // ~3 laps, slowing down, ending on the drawn game
        const steps = ids.length * 3 + ids.indexOf(win) + 1;
        for (let i = 0; i < steps; i++) {
            if (stopped) return;
            cards.forEach((c, j) => c.classList.toggle("on", j === i % ids.length));
            tone(700 + (i % ids.length) * 90, 0.05, "square", 0.025);
            await sleep(70 + Math.pow(i / steps, 2.4) * 420);
        }
        if (stopped) return;
        A.stage = win; S = ARCADE_STAGES[win];
        Store.saveSeason(true); opts.onChange?.();
        cards.forEach(c => c.classList.toggle("win", c.dataset.id === win));
        msg.replaceChildren("👉 ", h("b", `${S.emoji} ${S.name}`), ` 당첨! (난이도 ${S.diff})`);
        Sound.bonus();
        drawTop(); draw0();
        await sleep(1500);
        if (!stopped) { menu(); autoStart(); }
    }
    function menu() {
        if (!A.stage) return pickStage();
        mode = "menu"; setBusy(false);
        if (A.boss) return showPanel(h("div.arc-card.win", h("div.arc-big", A.bossTimeout ? "⏱" : "🏆"), h("h3", "ARCADE CLEAR!"), h("p", A.bossTimeout ? "2분 동안 보스를 버텨 승리했습니다! (🎫 미션완료권 없음 — 패자부활 미션을 성공해야 생존)" : "보스를 무찔렀습니다! 보상 🎫 미션완료권을 받았습니다 (🎒 인벤토리에서 사용).")));
        if (A.tries >= ARCADE_TRIES) return showPanel(h("div.arc-card.lose", h("div.arc-big", "💀"), h("h3", "GAME OVER"), h("p", "아케이드 기회 2번을 모두 썼습니다.")));
        showPanel(h("div.arc-card",
            h("div.arc-big", S.emoji), h("h3", A.castle ? "🏰 보스와의 대결" : S.name), h("small", `난이도 ${S.diff} · 길이 약 2분 30초 · 제한 시간 3분 · 남은 기회 ${ARCADE_TRIES - A.tries}번`),
            h("div.arc-keys-box", h("b", "조종키"), h("div", "⬅️ ➡️ 이동"), h("div", "⬆️ 점프 · ⬆️⬆️ 공중에서 한 번 더 누르면 더 높이 2단 점프", S.water ? " (물속에서는 위로 헤엄 · 동작이 느려집니다)" : ""), h("div", "⬇️ 엎드리기 · 아래로 · 🚪 코너 문 들어가기"), h("div", `␣ SPACE 구슬 발사 (기본 ${ORB_START}개 · 최대 ${ORB_MAX}개 · 보스 HP −10)`)),
            h("p.small", "괴물과 부딪히면 HP −10 · 탄환 HP −5 · 밟거나 구슬로 처치! 스테이지마다 🎰 SLOT · 🃏 CASINO 코너 문은 꼭 있고, 🏪 · 🔍 중 1개가 더 있어요. 🦸 슈퍼맨을 먹으면 4초 동안 무적! 문 앞에서 ⬇️ — 이용하는 동안 시간이 멈춥니다."),
            h("div.arc-warn", h("b", "⚠️ 경고: 스테이지 제한 시간 3분"), h("span", `시간 안에 🏰 보스성에 들어가지 못하면 ❤ HP −${ARCADE_TIMEOUT_HP} (+ 기회 1번 소모 · HP가 바닥나면 사망)`)),
            h("p.small.arc-rule", "🏆 보스 클리어 보상: 🎫 미션완료권 (패자부활 미션 통과)"),
            h("button.btn.gold.big.arc-start", { onclick: () => A.castle ? (A.bossKind ? bossMenu() : castleIn()) : startStage() }, A.castle ? "⚔️ 보스전 시작" : "▶ START")));
    }
    // ▶ after the automatic draw: a 3-second count, then START is pressed by itself
    function autoStart() {
        let left = ARCADE_AUTO_START;
        const tick = () => {
            if (stopped || mode !== "menu") return;
            const btn = panel.querySelector(".arc-start");
            if (!btn) return;
            if (!document.body.contains(btn)) { setTimeout(tick, 500); return; } // the arcade tab is not on screen: wait
            if (left <= 0) { btn.textContent = "▶ START!"; tone(1320, 0.12, "square", 0.04); btn.click(); return; }
            btn.textContent = `▶ START — ${left}`;
            btn.classList.remove("arc-count"); void btn.offsetWidth; btn.classList.add("arc-count");
            tone(780, 0.07, "square", 0.03);
            left--;
            setTimeout(tick, 1000);
        };
        tick();
    }

    // ---- stage
    function newPlayer(x, y) { return { x, y, w: 34, h: 40, vx: 0, vy: 0, face: 1, ground: false, inv: 0, crouch: false, jumpQ: 0, swim: 0, stun: 0, orbs: ORB_START, cool: 0, water: false }; }
    function startStage() {
        lv = buildLevel(A.stage);
        P = newPlayer(80, GY - 60);
        shots = []; foeShots = []; fx = []; cam = 0; time = ARCADE_LIMIT; mode = "stage";
        hidePanel(); go();
        Sound.bonus();
        canvas.focus();
    }
    // 🎵 the stage's own BGM (boss track in the boss fight) while running; silent in menus / pauses / corners
    function music(on) {
        if (on) { const s = mode === "boss" ? ARCADE_BGM.boss : ARCADE_BGM[A.stage]; if (s && Sound.bgmPlaying !== s.name) Sound.bgm(s, ARCADE_BGM_VOL); }
        else if (ARCADE_BGM_NAMES.has(Sound.bgmPlaying)) Sound.bgmStop();
    }
    function go() { running = true; setBusy(true); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); music(true); }
    function halt() { running = false; cancelAnimationFrame(raf); for (const k in keys) keys[k] = false; music(false); }

    function fail(why, timeout = false) {
        halt(); setBusy(false);
        A.tries++; Store.saveSeason(true); opts.onChange?.();
        Sound.lose();
        el.querySelector(".arc-top span:last-child").textContent = `기회 ${Math.max(0, ARCADE_TRIES - A.tries)} / ${ARCADE_TRIES}`;
        // ⏰ the stage not finished in time: HP −50 on top of the lost try
        if (timeout) {
            const r = opts.hurt(ARCADE_TIMEOUT_HP);
            if (r?.dead) { showPanel(h("div.arc-card.lose", h("div.arc-big", "☠️"), h("h3", "⏰ 시간 초과 — HP −" + ARCADE_TIMEOUT_HP), h("p", "HP가 바닥나 사망했습니다."))); setTimeout(() => opts.onDead?.(), 1200); return; }
        }
        showPanel(h("div.arc-card.lose", h("div.arc-big", "💥"), h("h3", why), h("p", timeout ? `❤ HP −${ARCADE_TIMEOUT_HP} · ` : "", A.tries >= ARCADE_TRIES ? "아케이드 기회를 모두 썼습니다." : `기회가 1번 소모되었습니다. 남은 기회 ${ARCADE_TRIES - A.tries}번`),
            A.tries < ARCADE_TRIES ? h("button.btn.gold.big", { onclick: startStage }, "🔁 다시 도전") : null));
    }
    function hurt(n) {
        if (P.inv > 0 || mode === "menu") return;
        if (P.super > 0) { fx.push({ txt: "🦸 무적!", x: P.x, y: P.y - 10, t: 0.5, c: "#fde047" }); P.inv = 0.4; return; }
        P.inv = 1.2;
        Sound.hit();
        fx.push({ txt: `❤ −${n}`, x: P.x, y: P.y - 10, t: 0.9, c: "#ff4d6d" });
        const r = opts.hurt(n);
        if (r?.dead) { halt(); setBusy(false); showPanel(h("div.arc-card.lose", h("div.arc-big", "☠️"), h("h3", "HP가 바닥났습니다…"), h("p", "패자부활전에서 사망했습니다."))); setTimeout(() => opts.onDead?.(), 1200); }
    }
    function shoot() {
        if (P.cool > 0 || mode === "menu" || P.trap > 0) return;
        if (P.orbs <= 0 && !(P.super > 0)) { tone(200, 0.08, "square", 0.03); fx.push({ txt: "구슬 없음!", x: P.x, y: P.y - 20, t: 0.8, c: "#fbbf24" }); return; }
        if (!(P.super > 0)) P.orbs--;   // 🦸 superman: orbs are not used up
        P.cool = 0.28;
        shots.push({ x: P.x + P.w / 2 + P.face * 18, y: P.y + 16, vx: P.face * 620, vy: 0, r: 9, life: 1.2 });
        tone(880, 0.06, "sine", 0.04, 0, 300);
    }
    // ↓ at a corner door: pause everything and open the corner
    function door() {
        if (mode !== "stage") return;
        const d = lv.doors.find(q => hit(P, { x: q.x + 10, y: q.y, w: q.w - 20, h: q.h }));
        if (!d) return;
        if (!A.found.includes(d.kind)) { A.found.push(d.kind); Store.saveSeason(); }
        halt(); setBusy(false);
        mode = "corner";
        Sound.coin();
        showPanel(h("div.arc-card", h("div.arc-big", CORNER_KINDS[d.kind].emoji), h("h3", `${CORNER_KINDS[d.kind].label} 코너 발견!`), h("p", "코너를 이용하는 동안 아케이드와 턴 시간이 멈춥니다. 다 쓰고 🕹️ ARCADE 탭으로 돌아오세요."),
            h("button.btn.gold.big", { onclick: resume }, "▶ 아케이드 계속하기")));
        opts.onCorner?.(d.kind);
    }

    // ---- update
    function loop(now) {
        if (stopped) return;
        if (!document.body.contains(canvas)) { pause(); return; }
        const dt = Math.min(0.033, (now - last) / 1000); last = now;
        if (running) { update(dt); draw(); }
        if (running) raf = requestAnimationFrame(loop);
    }
    const inWater = (x, y) => lv.water.some(w => x > w.x0 && x < w.x1 && y > w.top);
    function update(dt) {
        if (mode === "stage") { time -= dt; if (time <= 0) return fail("⏰ 시간 초과!", true); }
        if (mode === "boss") { bossTime -= dt; if (bossTime <= 0) return bossTimeUp(); }
        P.inv = Math.max(0, P.inv - dt); P.cool = Math.max(0, P.cool - dt); P.jumpQ = Math.max(0, P.jumpQ - dt); P.stun = Math.max(0, P.stun - dt);
        if (P.ground || P.water) P.dbl = false; // the 2nd jump comes back on landing
        P.water = inWater(P.x + P.w / 2, P.y + P.h / 2);
        const slow = P.water ? 0.55 : 1, maxV = (P.water ? 150 : 250), acc = P.water ? 700 : 1900;
        const ctl = P.stun <= 0 && !(P.trap > 0);
        if (ctl && keys.l) { P.vx = Math.max(-maxV, P.vx - acc * dt); P.face = -1; }
        else if (ctl && keys.r) { P.vx = Math.min(maxV, P.vx + acc * dt); P.face = 1; }
        else P.vx *= Math.pow(P.water ? 0.2 : 0.0008, dt);
        P.crouch = ctl && keys.d && P.ground && !P.water;
        if (P.crouch) P.vx *= Math.pow(0.05, dt);
        if (P.water) {
            P.vy += 420 * dt;
            if (ctl && keys.d) P.vy += 500 * dt;
            if (ctl && keys.u && P.swim <= 0) { P.vy = -280 * slow - 60; P.swim = 0.28; tone(420, 0.05, "sine", 0.02, 0, 120); }
            P.swim = Math.max(0, P.swim - dt);
            P.vy = Math.max(-320, Math.min(150, P.vy));
        } else {
            P.vy += 1900 * dt;
            if (ctl && P.jumpQ > 0 && P.ground) { P.vy = -650; P.ground = false; P.jumpQ = 0; tone(520, 0.08, "square", 0.03, 0, 320); }
            if (!keys.u && P.vy < -250 && !P.dbl) P.vy += 2600 * dt; // short hop (not after the 2nd jump)
            P.vy = Math.min(900, P.vy);
        }
        // 🫧 trapped in the octopus's bubble: no control, floats one random way for 3 s (bouncing off the walls)
        if (P.trap > 0) {
            P.trap -= dt; P.vx = P.trapV[0]; P.vy = P.trapV[1];
            if (P.x <= 2 || P.x + P.w >= W - 2) P.trapV[0] = -P.trapV[0];
            if (P.y <= 40 || P.y + P.h >= GY - 2) P.trapV[1] = -P.trapV[1];
            if (P.trap <= 0) { P.trap = 0; fx.push({ txt: "🫧 탈출!", x: P.x, y: P.y - 10, t: 0.7, c: "#bae6fd" }); }
        } else if (mode === "boss" && boss?.kind === "octo" && P.water) {
            // 🐙 deep water: sluggish and a little clumsy
            P.vx += (Math.random() - 0.5) * 520 * dt; P.vy += (Math.random() - 0.5) * 380 * dt;
        }
        P.super = Math.max(0, (P.super || 0) - dt);
        // move + collide
        const prevBottom = P.y + P.h, prevTop = P.y, prevX = P.x;
        P.x += P.vx * dt; P.y += P.vy * dt;
        P.x = Math.max(0, Math.min(lv.L - P.w, P.x));
        P.ground = false;
        if (P.y < 20 && P.water) { P.y = 20; P.vy = Math.max(0, P.vy); }
        if (P.y + P.h >= GY && prevBottom <= GY + 12 && onGround(lv.ground, P.x + P.w / 2)) { P.y = GY - P.h; P.vy = 0; P.ground = true; }
        // platforms are solid: land on top, bump your head from below, blocked at the sides
        // (no jumping up through them) · ↓ on top drops down through that one platform only
        if (P.dropPl && (P.y > P.dropPl.y + P.dropPl.h || P.x + P.w <= P.dropPl.x || P.x >= P.dropPl.x + P.dropPl.w)) P.dropPl = null;
        for (const pl of lv.plats) {
            if (pl === P.dropPl) continue;
            if (!(P.x + P.w > pl.x && P.x < pl.x + pl.w)) continue;
            const overlapY = P.y + P.h > pl.y && P.y < pl.y + pl.h;
            if (P.vy >= 0 && prevBottom <= pl.y + 4 && P.y + P.h >= pl.y) {
                if (keys.d && !P.water) { P.dropPl = pl; continue; } // drop through
                P.y = pl.y - P.h; P.vy = 0; P.ground = true;
            } else if (overlapY && prevTop >= pl.y + pl.h - 6) { P.y = pl.y + pl.h; if (P.vy < 0) P.vy = 60; }
            else if (overlapY) { P.x = prevX + P.w / 2 < pl.x + pl.w / 2 ? pl.x - P.w : pl.x + pl.w; P.vx = 0; }
        }
        for (const b of lv.blocks) {
            if (P.vy < 0 && hit(P, b) && P.y > b.y + b.h - 18) { P.vy = 120; if (!b.used) { b.used = true; lv.items.push({ kind: b.item, x: b.x + 2, y: b.y - 34, w: 28, h: 28, pop: 0.3 }); Sound.coin(); } }
            else if (P.vy >= 0 && prevBottom <= b.y + 4 && P.y + P.h >= b.y && P.x + P.w > b.x && P.x < b.x + b.w) { P.y = b.y - P.h; P.vy = 0; P.ground = true; }
        }
        if (P.y > H + 60) return fail("🕳️ 구덩이에 빠졌습니다!");
        // camera
        cam = Math.max(0, Math.min(lv.L - W, P.x - W * 0.38));
        // items
        for (const it of lv.items) {
            if (it.got) continue;
            // ⏳ boss-room pickups come and go
            if (it.ttl != null) { it.ttl -= dt; if (it.ttl <= 0) { it.got = true; continue; } }
            if (it.fall) { it.y = Math.min(GY - it.h, it.y + it.fall * dt); }
            if (hit(P, it)) {
                it.got = true;
                if (it.kind === "orb") { const n = Math.min(ORB_MAX - P.orbs, rint(1, 2)); P.orbs += n; fx.push({ txt: n ? `🔮 +${n}` : "🔮 MAX", x: it.x, y: it.y, t: 0.9, c: "#c4b5fd" }); Sound.coin(); }
                else if (it.kind === "super") { P.super = SUPER_SEC; Sound.bonus(); fx.push({ txt: "🦸 SUPER! 4초 무적", x: it.x - 30, y: it.y, t: 1.2, c: "#fde047" }); tone(523, 0.1, "square", 0.04); tone(784, 0.1, "square", 0.04, 0.1); tone(1047, 0.18, "square", 0.04, 0.2); }
                else if (it.kind === "octo") { const f = opts.food?.(3) || 0, n = opts.heal(5); Sound.coin(); fx.push({ txt: `🐙 냠! 식량 +${f} · ❤ +${n}`, x: it.x - 30, y: it.y, t: 1.3, c: "#fdba74" }); }
                else { const n = opts.heal(10); fx.push({ txt: n ? `❤ +${n}` : "❤ MAX", x: it.x, y: it.y, t: 0.9, c: "#fb7185" }); Sound.coin(); }
            }
        }
        lv.items = lv.items.filter(it => !it.got || mode !== "boss");
        // my orbs
        for (const s of shots) { s.x += s.vx * dt; s.life -= dt; }
        shots = shots.filter(s => s.life > 0 && s.x > cam - 50 && s.x < cam + W + 50);
        // monsters
        for (const m of lv.mons) if (!m.dead && Math.abs(m.x - P.x) < 1100) monster(m, dt);
        lv.mons = lv.mons.filter(m => !m.dead || m.fade > 0);
        for (const m of lv.mons) if (m.dead) m.fade -= dt;
        if (mode === "stage" && A.stage === "village") clouds(dt);
        // enemy shots
        for (const s of foeShots) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.grav || 0) * dt; s.life -= dt; if (hit(P, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })) { s.life = 0; if (s.bubble) trapIn(); else hurt(s.dmg ?? 5); } }
        foeShots = foeShots.filter(s => s.life > 0 && s.y < H + 40);
        if (mode === "boss") bossUpdate(dt);
        for (const f of fx) { f.t -= dt; f.y -= 40 * dt; }
        fx = fx.filter(f => f.t > 0);
        // 🏰 castle door = the stage is cleared
        if (mode === "stage" && lv.castle && P.x + P.w > lv.castle.x + 90 && P.x < lv.castle.x + 130 && P.y + P.h > GY - 70) castleIn();
    }
    // one monster's behaviour
    function monster(m, dt) {
        const M = m.M, px = P.x + P.w / 2, py = P.y + P.h / 2, mx = m.x + m.w / 2, my = m.y + m.h / 2;
        m.t += dt; m.cool -= dt;
        switch (m.k) {
            case "crow": // hovers, then dives at the player and climbs back
                if (m.state === "idle") { m.y = m.home + Math.sin(m.t * 2) * 10; m.x += Math.sin(m.t) * 30 * dt; if (Math.abs(px - mx) < 260 && m.cool <= 0) { m.state = "dive"; m.vx = (px - mx) * 1.2; m.vy = 420; } }
                else if (m.state === "dive") { m.x += m.vx * dt; m.y += m.vy * dt; if (m.y > Math.min(GY - m.h, py)) { m.state = "up"; } }
                else { m.y -= 260 * dt; if (m.y <= m.home) { m.state = "idle"; m.cool = rnd(1.5, 3); } }
                break;
            case "worm": case "coco": case "scorp": case "sphinx": case "eye": case "dog": {
                let sp = M.speed;
                if (m.k === "eye") { m.vx = Math.sign(px - mx) * sp * 1.4; }
                if (m.k === "dog") { if (m.cool <= 0) { m.fast = Math.random() < 0.4; m.cool = rnd(1, 2.5); } m.vx = Math.sign(px - mx || 1) * (m.fast ? 210 : 60); }
                const nx = m.x + m.vx * dt;
                if (!onGround(lv.ground, nx + (m.vx > 0 ? m.w : 0))) m.vx = -m.vx; else m.x = nx;
                if (m.k === "coco" && m.cool <= 0 && Math.abs(px - mx) < 520) { m.cool = rnd(2, 3.2); foeShots.push({ e: "🥥", x: mx, y: m.y, vx: Math.sign(px - mx) * rnd(160, 240), vy: -380, grav: 900, r: 9, life: 3, size: 18 }); }
                if (m.k === "sphinx" && m.cool <= 0 && Math.abs(px - mx) < 480 && Math.abs(py - my) < 90) { m.cool = rnd(2, 3); foeShots.push({ beam: true, x: mx + Math.sign(px - mx) * 20, y: m.y + 12, vx: Math.sign(px - mx) * 520, vy: 0, r: 7, life: 0.45 }); tone(1200, 0.1, "sawtooth", 0.02, 0, -600); }
                break;
            }
            case "flower": // spits seeds at the player
                if (m.cool <= 0 && Math.abs(px - mx) < 560) { m.cool = rnd(2, 3); foeShots.push({ e: "🌰", x: mx, y: m.y + 6, vx: (px - mx) * 0.9, vy: -360, grav: 900, r: 8, life: 3, size: 16 }); }
                break;
            case "car": // parked; it charges once it sees the player
                if (m.state === "idle" && Math.abs(px - mx) < 420 && Math.abs(py - my) < 120) { m.state = "go"; m.vx = Math.sign(px - mx) * 380; tone(160, 0.3, "sawtooth", 0.04, 0, 200); }
                if (m.state === "go") { const nx = m.x + m.vx * dt; if (!onGround(lv.ground, nx + (m.vx > 0 ? m.w : 0)) || Math.abs(nx - m.home2) > 900) m.vx = 0; else m.x = nx; }
                m.home2 ??= m.x;
                break;
            case "ghost":
                m.x += (Math.sign(px - mx) * 50 + Math.cos(m.t * 1.7) * 90) * dt;
                m.y = m.home + Math.sin(m.t * 2.2) * 60;
                break;
            case "dragon": {
                m.home2 ??= m.x;
                if (m.state === "fly") { m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 500 * dt; if (m.y >= GY - m.h) { m.y = GY - m.h; m.state = "idle"; Sound.hit(); } }
                else {
                    m.x += Math.sign(px - mx) * 30 * dt;
                    if (m.cool <= 0 && Math.abs(px - mx) < 600) {
                        m.cool = rnd(1.8, 3);
                        if (Math.random() < 0.3) { m.state = "fly"; m.vy = -620; m.vx = (px - mx) * 0.9; }
                        else foeShots.push({ e: "🔥", x: mx + Math.sign(px - mx) * 30, y: m.y + 18, vx: Math.sign(px - mx) * 360, vy: 0, r: 11, life: 2.2, size: 24 });
                    }
                }
                break;
            }
            case "fish": // fast, random directions, does not chase
                if (m.cool <= 0) { const a = rnd(0, Math.PI * 2); m.vx = Math.cos(a) * 220; m.vy = Math.sin(a) * 120; m.cool = rnd(0.8, 1.6); }
                swimMove(m, dt);
                break;
            case "squid": { // slow, follows the player
                const d = Math.hypot(px - mx, py - my) || 1;
                m.vx = (px - mx) / d * 70; m.vy = (py - my) / d * 60 + Math.sin(m.t * 3) * 30;
                swimMove(m, dt);
                break;
            }
            case "puffer":
                if (m.state !== "go" || m.cool2 <= 0) { const a = rnd(0, Math.PI * 2); m.vx = Math.cos(a) * 50; m.vy = Math.sin(a) * 40; m.cool2 = rnd(1.5, 3); m.state = "go"; }
                m.cool2 -= dt; swimMove(m, dt);
                if (m.cool <= 0 && Math.abs(px - mx) < 520) { m.cool = rnd(2.2, 3.4); const d = Math.hypot(px - mx, py - my) || 1; foeShots.push({ ball: true, x: mx, y: my, vx: (px - mx) / d * 230, vy: (py - my) / d * 230, r: 9, life: 3 }); }
                break;
            case "clam": // pearl cannon straight up
                m.y = GY - m.h;
                if (m.cool <= 0 && Math.abs(px - mx) < 420) { m.cool = rnd(1.6, 2.6); foeShots.push({ pearl: true, x: mx, y: m.y, vx: rnd(-30, 30), vy: -420, r: 8, life: 1.6 }); tone(700, 0.05, "sine", 0.03); }
                break;
            case "shark": { // big, wanders, then dashes in ANY direction (up · down · diagonal · sideways), sometimes a 3-dash frenzy
                const sharkDash = (ang, spd, dur) => { m.state = "dash"; m.vx = Math.cos(ang) * spd; m.vy = Math.sin(ang) * spd; m.dash = dur; noise(0.3, 0.05); };
                if (m.state === "dash") {
                    m.x += m.vx * dt; m.y += m.vy * dt; m.dash -= dt;
                    if (m.y <= 60 || m.y >= GY - m.h) m.vy = -m.vy; // bounce off the surface / sea floor
                    if (m.dash <= 0) {
                        if (m.frenzy > 0) { m.frenzy--; sharkDash(rnd(0, Math.PI * 2), 480, 0.55); } // next dash: a random way
                        else { m.state = "idle"; m.vx = m.vy = 0; m.home = m.y; m.t = 0; m.cool = rnd(2.2, 3.6); }
                    }
                } else {
                    m.x += Math.sin(m.t * 0.7) * 60 * dt; m.y = m.home + Math.sin(m.t) * 50;
                    if (m.cool <= 0 && Math.hypot(px - mx, py - my) < 560) {
                        if (Math.random() < 0.3) { m.frenzy = 2; sharkDash(rnd(0, Math.PI * 2), 480, 0.55); tone(160, 0.25, "sawtooth", 0.04, 0, -60); } // 🦈 frenzy: 3 dashes, all around
                        else sharkDash(Math.atan2(py - my, px - mx) + rnd(-0.6, 0.6), 520, 1.0); // at the player, from any angle
                    }
                }
                m.y = Math.max(60, Math.min(GY - m.h, m.y));
                break;
            }
            case "star": // lies on the floor, then flies at the player like a throwing star
                if (m.state === "idle") { m.y = GY - m.h; if (Math.abs(px - mx) < 340) { m.state = "fly"; const d = Math.hypot(px - mx, py - my) || 1; m.vx = (px - mx) / d * 420; m.vy = (py - my) / d * 420; } }
                else { m.x += m.vx * dt; m.y += m.vy * dt; m.spin = (m.spin || 0) + dt * 14; if (m.y > H + 50 || m.y < -50 || Math.abs(m.x - P.x) > 1000) m.dead = true, m.fade = 0; }
                break;
        }
        // contact: stomp from above or get hurt
        if (hit(P, m)) {
            const fromAbove = P.vy > 60 && P.y + P.h - m.y < Math.min(26, m.h * 0.6) && !P.water;
            if (fromAbove && M.stomp) { P.vy = -480; damage(m, 1, true); }
            else hurt(10);
        }
        // my orbs
        for (const s of shots) if (s.life > 0 && hit({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, m)) {
            s.life = 0;
            if (M.gun && !M.inv) damage(m, 1, false);
            else { fx.push({ txt: "무적!", x: m.x, y: m.y - 10, t: 0.7, c: "#e5e7eb" }); tone(300, 0.05, "square", 0.03); }
        }
    }
    function swimMove(m, dt) { m.x += m.vx * dt; m.y += m.vy * dt; if (m.y < 50 || m.y > GY - m.h) { m.vy = -m.vy; m.y = Math.max(50, Math.min(GY - m.h, m.y)); } }
    function damage(m, n, stomp) {
        m.hp -= n;
        Sound.hit();
        if (m.hp <= 0) { m.dead = true; m.fade = 0.4; fx.push({ txt: stomp ? "STOMP!" : "💥", x: m.x, y: m.y - 8, t: 0.8, c: "#fde047" }); }
        else fx.push({ txt: `${m.hp}`, x: m.x, y: m.y - 8, t: 0.6, c: "#fde047" });
    }
    // ☁️ village clouds: appear at the top, drop water one by one, then go away (can't be killed)
    let cloudT = 4;
    function clouds(dt) {
        cloudT -= dt;
        if (cloudT <= 0) { cloudT = rnd(5, 9); lv.mons.push({ ...mk("cloud", P.x + rnd(-150, 300), 30), life: rnd(6, 8), vx: rnd(-60, 60) }); }
        for (const m of lv.mons) if (m.k === "cloud" && !m.dead) {
            m.life -= dt; m.y = 30; m.x += (Math.sign(P.x - m.x) * 50 + m.vx) * dt * 0.6;
            if ((m.drop = (m.drop ?? 1) - dt) <= 0) { m.drop = rnd(0.9, 1.5); foeShots.push({ e: "💧", x: m.x + m.w / 2, y: m.y + m.h, vx: 0, vy: 160, grav: 500, r: 8, life: 3, size: 18 }); }
            if (m.life <= 0) { m.dead = true; m.fade = 0.5; }
        }
    }

    // ---- 🎰 the boss: a giant slot machine
    function slotUpdate(dt) {
        const B = boss;
        B.reel = B.reel.map((r, i) => r + dt * (6 + i * 2));
        // 🌀 spin attack: now and then the boss spins round and round (random direction / speed)
        // and ricochets fast all over the boss room — walls, floor and ceiling
        bossTimers.spin -= dt;
        if (B.spin <= 0 && bossTimers.spin <= 0 && B.ground) {
            B.spin = rnd(3.2, 4.6); B.spinDir = Math.random() < 0.5 ? -1 : 1; B.spinRate = rnd(9, 16);
            const a = rnd(-2.6, -0.5), sp = rnd(620, 820);
            B.vx = Math.cos(a) * sp * (Math.random() < 0.5 ? -1 : 1); B.vy = Math.sin(a) * sp; B.ground = false;
            Sound.boom(); fx.push({ txt: "🌀 회전 공격!", x: B.x, y: B.y - 16, t: 1.2, c: "#f472b6" });
        }
        if (B.spin > 0) {
            B.spin -= dt;
            B.ang += B.spinDir * B.spinRate * dt;
            if (Math.random() < dt * 1.2) { B.spinDir = -B.spinDir; B.spinRate = rnd(8, 18); } // turns the other way at random
            B.x += B.vx * dt; B.y += B.vy * dt;
            if (B.x < 0) { B.x = 0; B.vx = Math.abs(B.vx); tone(220, 0.06, "square", 0.04); }
            if (B.x + B.w > W) { B.x = W - B.w; B.vx = -Math.abs(B.vx); tone(220, 0.06, "square", 0.04); }
            if (B.y < 10) { B.y = 10; B.vy = Math.abs(B.vy); tone(260, 0.06, "square", 0.04); }
            if (B.y + B.h > GY) { B.y = GY - B.h; B.vy = -Math.abs(B.vy); Sound.hit(); }
            if (B.spin <= 0) { B.spin = 0; B.ang = 0; B.vx *= 0.3; B.vy = 0; bossTimers.spin = rnd(7, 11); B.next = rnd(0.8, 1.6); }
        } else {
            // crazy jumps all over the room
            B.next -= dt;
            if (B.ground && B.next <= 0) { B.vy = -rnd(620, 980); B.vx = (rnd(60, W - 60 - B.w) - B.x) * rnd(0.9, 1.4); B.ground = false; B.next = rnd(0.6, 1.8); tone(140, 0.2, "square", 0.05, 0, 120); }
            B.vy += 1500 * dt; B.x += B.vx * dt; B.y += B.vy * dt;
            if (B.x < 0) { B.x = 0; B.vx = Math.abs(B.vx); } if (B.x + B.w > W) { B.x = W - B.w; B.vx = -Math.abs(B.vx); }
            if (B.y + B.h >= GY) { B.y = GY - B.h; B.vy = 0; B.vx *= 0.2; if (!B.ground) { Sound.hit(); fx.push({ txt: "💥", x: B.x + B.w / 2, y: GY - 10, t: 0.4, c: "#fff" }); } B.ground = true; }
        }
        // throws a coin now and then — coins bounce around until stomped / shot
        bossTimers.coin -= dt;
        if (bossTimers.coin <= 0) { bossTimers.coin = rnd(2.2, 3.6); const cx = B.x + B.w / 2, cy = B.y + 30, d = Math.hypot(P.x - cx, P.y - cy) || 1; coins.push({ x: cx, y: cy, vx: (P.x - cx) / d * 340, vy: (P.y - cy) / d * 340 - 120, r: 13, fire: Math.random() < 0.4, age: 0 }); Sound.coin(); }
        for (const c of coins) {
            c.age = (c.age || 0) + dt;
            // 🔥 a fire coin bounces for 3 s, then turns into a fireball that drops onto the floor / a platform
            if (c.fire && c.age >= 3) { c.dead = true; fires.push({ x: c.x, y: c.y, vy: 60, r: 15, land: null }); tone(180, 0.3, "sawtooth", 0.04, 0, -80); noise(0.25, 0.05); continue; }
            c.vy += 600 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
            if (c.x < c.r) { c.x = c.r; c.vx = Math.abs(c.vx); } if (c.x > W - c.r) { c.x = W - c.r; c.vx = -Math.abs(c.vx); }
            if (c.y > GY - c.r) { c.y = GY - c.r; c.vy = -Math.max(380, Math.abs(c.vy) * 0.95); } if (c.y < c.r) { c.y = c.r; c.vy = Math.abs(c.vy); }
            const box = { x: c.x - c.r, y: c.y - c.r, w: c.r * 2, h: c.r * 2 };
            if (hit(P, box)) { if (P.vy > 60 && P.y + P.h - box.y < 18) { c.dead = true; P.vy = -420; Sound.coin(); } else hurt(5); }
            for (const s of shots) if (s.life > 0 && hit({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, box)) { s.life = 0; c.dead = true; Sound.coin(); }
        }
        coins = coins.filter(c => !c.dead);
        // 💵 money bundles rain from the top: a hit = frozen for 3 s
        bossTimers.cash -= dt;
        if (bossTimers.cash <= 0) { bossTimers.cash = rnd(4.5, 7); for (let i = 0; i < rint(3, 5); i++) cash.push({ x: rnd(30, W - 60), y: -rnd(20, 200), vy: rnd(160, 260), w: 40, h: 24 }); tone(1000, 0.2, "triangle", 0.03); }
        // 💵 a bundle caught = +100G into the player's OWN gold (not the revival gold)
        for (const c of cash) { c.y += c.vy * dt; if (hit(P, c)) { c.dead = true; const gg = opts.gold?.(100) ?? 0; Sound.coin(); fx.push({ txt: gg ? `💰 +${gg}G (내 골드)` : "💵", x: P.x, y: P.y - 20, t: 1.2, c: "#fde047" }); } if (c.y > GY) c.dead = true; }
        cash = cash.filter(c => !c.dead);
        // 🔥 fireballs: fall onto the floor or the middle platform, burn there for 2 s, then go out · touch = HP −3
        for (const f of fires) {
            if (f.land == null) {
                f.vy = Math.min(700, f.vy + 1300 * dt); const ny = f.y + f.vy * dt;
                const pl = lv.plats.find(p => f.x > p.x && f.x < p.x + p.w && f.y + f.r <= p.y + 2 && ny + f.r >= p.y);
                if (pl) { f.y = pl.y - f.r; f.land = 2; Sound.hit(); }
                else if (ny + f.r >= GY) { f.y = GY - f.r; f.land = 2; Sound.hit(); }
                else f.y = ny;
            } else { f.land -= dt; if (f.land <= 0) f.dead = true; }
            f.t = (f.t || 0) + dt;
            if (!f.dead && !f.hitDone && hit(P, { x: f.x - f.r, y: f.y - f.r, w: f.r * 2, h: f.r * 2 })) { f.hitDone = true; fireHurt(3); }
        }
        fires = fires.filter(f => !f.dead);
        // stomp / orbs hurt the boss · touching it hurts the player
        if (hit(P, B)) {
            if (P.vy > 60 && P.y + P.h - B.y < 30 && !(B.spin > 0)) { P.vy = -560; bossHit(10, "STOMP!"); }
            else hurt(10);
        }
        for (const s of shots) if (s.life > 0 && hit({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, B)) { s.life = 0; bossHit(10, "−10"); }
    }
    // 🔥 a fireball burns once per fireball (even while blinking)
    function fireHurt(n) {
        if (P.super > 0) return;   // 🦸
        Sound.hit();
        fx.push({ txt: `🔥 ❤ −${n}`, x: P.x, y: P.y - 10, t: 0.9, c: "#fb923c" });
        const r = opts.hurt(n);
        if (r?.dead) { halt(); setBusy(false); showPanel(h("div.arc-card.lose", h("div.arc-big", "☠️"), h("h3", "HP가 바닥났습니다…"), h("p", "불덩이에 타서 사망했습니다."))); setTimeout(() => opts.onDead?.(), 1200); }
    }
    function bossHit(n, txt) {
        if (boss.inv > 0) return;
        boss.inv = 0.35; boss.hp = Math.max(0, boss.hp - n);
        Sound.hit(); fx.push({ txt, x: boss.x + boss.w / 2, y: boss.y - 10, t: 0.8, c: "#fde047" });
        if (boss.hp <= 0) bossDown();
    }

    // ================================================================ 🏰 the boss castle: one of 4 bosses at random (HP 100 each · 2:00 clock)
    function castleIn() {
        halt(); setBusy(false);
        A.castle = true; if (!A.bossKind) A.bossKind = pick(Object.keys(BOSSES)); Store.saveSeason(true); opts.onChange?.();
        Sound.fanfare(); confetti(60, ["🏰", "✨", "🪙"]);
        bossIntro();
    }
    // 🎲 the boss roulette, then its rules
    async function bossIntro() {
        const ids = Object.keys(BOSSES), cards = ids.map(id => h("div.arc-pick", { "data-id": id }, h("div.arc-pick-ico", BOSSES[id].emoji), h("b", BOSSES[id].name), h("small", "HP 100")));
        const msg = h("p.arc-pick-msg", "🎲 보스를 랜덤으로 뽑습니다…");
        showPanel(h("div.arc-card.arc-pick-card", h("h3", "🏰 아케이드 성공! 보스성 입장"), h("div.arc-pick-grid", cards), msg));
        const win = A.bossKind, steps = ids.length * 3 + ids.indexOf(win) + 1;
        for (let i = 0; i < steps; i++) {
            if (stopped) return;
            cards.forEach((c, j) => c.classList.toggle("on", j === i % ids.length));
            tone(600 + (i % ids.length) * 90, 0.05, "square", 0.025);
            await sleep(70 + Math.pow(i / steps, 2.4) * 420);
        }
        cards.forEach(c => c.classList.toggle("win", c.dataset.id === win));
        Sound.bonus(); await sleep(900);
        if (stopped) return;
        bossMenu();
    }
    function bossMenu() {
        const K = BOSSES[A.bossKind || "slot"];
        showPanel(h("div.arc-card.win", h("div.arc-big", K.emoji), h("h3", `보스: ${K.name} (HP 100)`), h("p", K.rule),
            h("div.arc-warn", h("b", `⏱ 보스전 제한 시간 ${BOSS_LIMIT / 60}분`), h("span", "2분 안에 보스를 쓰러뜨리면 🎫 미션완료권! 2분이 지나도 보스전은 승리로 끝나지만 미션완료권은 없습니다 — 그때는 패자부활 미션을 성공해야 생존, 실패하면 탈락입니다.")),
            h("p.small", "보스 방에서는 날씨가 적용되지 않습니다 · ❤ 🔮 🦸 아이템이 자주 생겼다가 사라집니다"),
            h("button.btn.gold.big", { onclick: startBoss }, "⚔️ 보스전 시작")));
    }
    function startBoss() {
        if (!A.bossKind) { A.bossKind = pick(Object.keys(BOSSES)); Store.saveSeason(true); }
        const kind = A.bossKind, K = BOSSES[kind];
        lv = { kind: "boss", S, L: W, ground: [{ x0: 0, x1: W }], plats: K.plats.map(p => ({ ...p, h: 18 })), blocks: [], mons: [], items: [], doors: [], water: kind === "octo" ? [{ x0: -200, x1: W + 400, top: 40 }] : [], castle: null };
        P = { ...newPlayer(80, GY - 60), orbs: Math.max(P?.orbs ?? ORB_START, ORB_START) };
        boss = { kind, ...K.make(), hp: 100, inv: 0, ang: 0, spin: 0, t: 0 };
        bossTimers = { coin: 2.5, cash: 5, item: 1.2, spin: rnd(6, 9), atk: 1.5, dark: rnd(5, 8) };
        shots = []; foeShots = []; coins = []; cash = []; fires = []; fx = []; cam = 0; mode = "boss"; bossTime = BOSS_LIMIT; dark = 0;
        el.classList.add("boss-room");
        hidePanel(); go();
        Sound.boom();
        canvas.focus();
    }
    function bossUpdate(dt) {
        boss.inv = Math.max(0, boss.inv - dt); boss.t += dt;
        // ❤ 🔮 🦸 pickups: plenty, each one gone again after a few seconds
        bossTimers.item -= dt;
        if (bossTimers.item <= 0) {
            bossTimers.item = rnd(1.6, 3);
            for (let i = 0; i < rint(1, 2); i++) lv.items.push({ kind: itemKind(), x: rnd(40, W - 70), y: rnd(150, GY - 60), w: 28, h: 28, ttl: rnd(5, 7) });
        }
        if (boss.kind === "slot") slotUpdate(dt);
        else if (boss.kind === "octo") octoUpdate(dt);
        else if (boss.kind === "sun") sunUpdate(dt);
        else ghostUpdate(dt);
    }
    // an orb that reaches a box (the new bosses: weapons only — no stomping)
    function shotsAt(box, onHit) { for (const s of shots) if (s.life > 0 && hit({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, box)) { s.life = 0; onHit(s); } }
    // ⏱ 2:00 over: the boss fight ends as a win — but no 🎫 (the revival mission decides)
    function bossTimeUp() {
        halt(); setBusy(false); el.classList.remove("boss-room");
        A.boss = true; A.bossTimeout = true; Store.saveSeason(true); opts.onChange?.();
        Sound.fanfare(); confetti(80, ["⏱", "🏆", "✨"]);
        showPanel(h("div.arc-card.win", h("div.arc-big", "⏱"), h("h3", "2분 종료 — 보스전 승리!"), h("p", `${BOSSES[boss.kind].name}${BOSSES[boss.kind].eul} 2분 안에 쓰러뜨리지는 못했지만 끝까지 버텨 승리로 끝났습니다. 아케이드 게임 완료.`),
            h("p", h("b", "⚠️ 🎫 미션완료권은 없습니다"), " — 패자부활 미션에 성공하면 생존할 수 있고, 미션에 실패하면 탈락입니다.")));
        opts.onTimeWin?.();
    }
    async function bossDown() {
        halt(); setBusy(false); el.classList.remove("boss-room");
        A.boss = true; A.bossTimeout = false; Store.saveSeason(true);
        Sound.jackpot(); confetti(160, ["🪙", "💰", BOSSES[boss.kind].emoji, "🏆"]);
        draw();
        await sleep(400);
        showPanel(h("div.arc-card.win", h("div.arc-big", "🏆"), h("h3", "BOSS CLEAR!"), h("p", `${BOSSES[boss.kind].name}${BOSSES[boss.kind].eul} 무찔렀습니다! 아케이드 게임 완료.`), h("p", h("b", "🎁 보상: 🎫 미션완료권 1장"), " — 🎒 인벤토리에서 사용하면 패자부활 미션이 통과됩니다.")));
        opts.onWin?.();
    }
    // 🫧 caught in a bubble
    function trapIn() {
        if (P.super > 0 || P.trap > 0) return;
        const a = rnd(0, Math.PI * 2);
        P.trap = 3; P.trapV = [Math.cos(a) * 90, Math.sin(a) * 70];
        tone(500, 0.2, "sine", 0.04, 0, 300); fx.push({ txt: "🫧 갇혔다!", x: P.x, y: P.y - 12, t: 1, c: "#bae6fd" });
    }
    // the octopus / its legs touch the player: a bubble pops (HP −5) · otherwise the usual hurt
    function octoTouch(n) {
        if (P.trap > 0) { P.trap = 0; P.inv = 0; noise(0.15, 0.05); fx.push({ txt: "🫧 펑!", x: P.x, y: P.y - 12, t: 0.8, c: "#bae6fd" }); hurt(5); }
        else hurt(n);
    }

    // ---------------------------------------------------------------- 🐙 왕문어
    function octoUpdate(dt) {
        const B = boss, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
        // legs: grow → hold → shrink
        for (const L of B.legs) {
            L.t += dt;
            L.len = L.t < 0.45 ? L.max * (L.t / 0.45) : L.t < 1.1 ? L.max : L.max * Math.max(0, 1 - (L.t - 1.1) / 0.4);
        }
        B.legs = B.legs.filter(L => L.t < 1.5);
        if (B.spin > 0) {   // 🌀 the octopus spin: fast, all over the water
            B.spin -= dt; B.ang += 14 * dt * B.spinDir;
            if (Math.random() < dt * 1.5) { const a = rnd(0, Math.PI * 2); B.vx = Math.cos(a) * 520; B.vy = Math.sin(a) * 420; }
            if (B.spin <= 0) { B.spin = 0; B.ang = 0; B.vx *= 0.2; B.vy *= 0.2; }
        } else {
            // lazy drift towards a random spot
            if (!B.goal || Math.hypot(B.goal[0] - B.x, B.goal[1] - B.y) < 20) B.goal = [rnd(40, W - B.w - 40), rnd(50, GY - B.h - 40)];
            B.vx += (Math.sign(B.goal[0] - B.x) * 120 - B.vx) * dt; B.vy += (Math.sign(B.goal[1] - B.y) * 80 - B.vy) * dt;
            bossTimers.atk -= dt;
            if (bossTimers.atk <= 0 && !B.legs.length) {
                bossTimers.atk = rnd(1.4, 2.6);
                const r = Math.random();
                if (r < 0.38) {   // 1) 2~5 bubbles every which way
                    for (let i = 0, n = rint(2, 5); i < n; i++) { const a = rnd(0, Math.PI * 2), sp = rnd(130, 210); foeShots.push({ bubble: true, x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 16, life: 4.5, bounce: true }); }
                    tone(400, 0.15, "sine", 0.04, 0, 500);
                } else if (r < 0.66) { B.spin = rnd(2.5, 3.5); B.spinDir = Math.random() < 0.5 ? -1 : 1; fx.push({ txt: "🌀 문어 스핀!", x: B.x, y: B.y - 14, t: 1.1, c: "#f0abfc" }); Sound.boom(); }
                else {             // 3) 1~8 of the 8 legs shoot out
                    const idx = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5).slice(0, rint(1, 8));
                    for (const i of idx) B.legs.push({ a: i * Math.PI / 4 + rnd(-0.3, 0.3), max: rnd(200, 330), t: 0, len: 0 });
                    noise(0.25, 0.04); fx.push({ txt: `🦑 다리 공격 ×${idx.length}`, x: B.x, y: B.y - 14, t: 1.1, c: "#f0abfc" });
                }
                // 🐙 20%: a grilled baby octopus tossed to the player (food +3 · HP +5) — gone after 3 s
                if (Math.random() < 0.2) { lv.items.push({ kind: "octo", x: cx - 14, y: cy, w: 28, h: 28, ttl: 3, fall: 60 }); fx.push({ txt: "🐙 구운 아기문어!", x: cx - 40, y: cy - 20, t: 1, c: "#fde047" }); }
            }
        }
        B.x += B.vx * dt; B.y += B.vy * dt;
        if (B.x < 0) { B.x = 0; B.vx = Math.abs(B.vx); } if (B.x + B.w > W) { B.x = W - B.w; B.vx = -Math.abs(B.vx); }
        if (B.y < 44) { B.y = 44; B.vy = Math.abs(B.vy); } if (B.y + B.h > GY) { B.y = GY - B.h; B.vy = -Math.abs(B.vy); }
        // bubbles bounce around the room
        for (const s of foeShots) if (s.bounce) { if (s.x < s.r || s.x > W - s.r) s.vx = -s.vx; if (s.y < 44 || s.y > GY - s.r) s.vy = -s.vy; }
        // contact: body −10 · legs −5 (a trapped player's bubble pops: −5)
        const body = { x: B.x + 14, y: B.y + 10, w: B.w - 28, h: B.h - 20 };
        if (hit(P, body)) octoTouch(10);
        const px = P.x + P.w / 2, py = P.y + P.h / 2, ncx = B.x + B.w / 2, ncy = B.y + B.h / 2;
        for (const L of B.legs) {
            if (L.len < 30) continue;
            const ex = ncx + Math.cos(L.a) * L.len, ey = ncy + Math.sin(L.a) * L.len;
            const tt = Math.max(0, Math.min(1, ((px - ncx) * (ex - ncx) + (py - ncy) * (ey - ncy)) / (L.len * L.len)));
            if (Math.hypot(px - (ncx + (ex - ncx) * tt), py - (ncy + (ey - ncy) * tt)) < 24) { octoTouch(5); break; }
        }
        shotsAt(body, () => bossHit(10, "−10"));
    }
    // ---------------------------------------------------------------- ☀️ 햇님
    function sunUpdate(dt) {
        const B = boss, cx = B.x + B.w / 2, cy = B.y + B.h / 2, TOP = 30, LOW = GY - B.h + 4; // LOW: the sun's round body sits right on the ground (where the player stands) — going down and spinning
        const drop = n => { for (let i = 0; i < n; i++) fires.push({ x: Math.max(20, Math.min(W - 20, cx + rnd(-70, 70))), y: cy + 30, vy: rnd(40, 120), r: 15, land: null, dmg: 5 }); tone(200, 0.2, "sawtooth", 0.03, 0, -80); };
        B.st ??= "patrol"; B.stT = (B.stT ?? 3) - dt;
        if (B.st === "patrol") {          // 1) fast left / right at the top, dropping fireballs
            B.y += (TOP - B.y) * Math.min(1, dt * 4);
            B.x += B.dir * 330 * dt; if (B.x < 10) { B.x = 10; B.dir = 1; } if (B.x + B.w > W - 10) { B.x = W - 10 - B.w; B.dir = -1; }
            B.dropT = (B.dropT ?? 0.8) - dt; if (B.dropT <= 0) { B.dropT = rnd(0.9, 1.5); drop(rint(1, 3)); }
        } else if (B.st === "down") {     // 2) slowly down, wait, a fireball from the mouth, then quickly up — the chance to hit it
            if (B.phase === 0) { B.y += 90 * dt; if (B.y >= LOW) { B.y = LOW; B.phase = 1; B.wait = 1.6; } }
            else if (B.phase === 1) { B.wait -= dt; if (!B.spat && B.wait < 1) { B.spat = true; const d = Math.hypot(P.x - cx, P.y - cy) || 1; foeShots.push({ e: "🔥", x: cx, y: cy + 20, vx: (P.x - cx) / d * 320, vy: (P.y - cy) / d * 320, r: 12, life: 3, size: 26, dmg: 5 }); tone(160, 0.25, "sawtooth", 0.04); } if (B.wait <= 0) B.phase = 2; }
            else { B.y -= 520 * dt; if (B.y <= TOP) { B.y = TOP; B.phase = 3; B.stT = 0; } }
        } else {                          // 3) zigzag spin up and down (4: + fireballs)
            B.ang += 12 * dt;
            if (!B.goal || Math.hypot(B.goal[0] - B.x, B.goal[1] - B.y) < 30) { B.zigLow = !B.zigLow; B.goal = [rnd(10, W - B.w - 10), B.zigLow ? LOW : rnd(TOP, LOW - 140)]; } // every other turn of the spin it hits the ground
            const d = Math.hypot(B.goal[0] - B.x, B.goal[1] - B.y) || 1;
            B.x += (B.goal[0] - B.x) / d * 560 * dt; B.y += (B.goal[1] - B.y) / d * 560 * dt;
            if (B.st === "zigfire") { B.dropT = (B.dropT ?? 0.6) - dt; if (B.dropT <= 0) { B.dropT = rnd(0.8, 1.3); drop(rint(1, 3)); } }
        }
        if (B.stT <= 0 && !(B.st === "down" && B.phase < 3)) {
            B.ang = 0; B.goal = null; B.spat = false; B.phase = 0;
            B.st = pick(["patrol", "down", "down", "zig", "zigfire"]);
            B.stT = B.st === "patrol" ? rnd(2.5, 4) : B.st === "down" ? 99 : rnd(2.5, 3.5);
            if (B.st === "zig" || B.st === "zigfire") fx.push({ txt: "🌀 햇님 회전!", x: B.x, y: B.y + B.h + 16, t: 1, c: "#fde047" });
        }
        // fireballs land and burn 2 s (HP −5 each)
        for (const fb of fires) {
            if (fb.land == null) {
                fb.vy = Math.min(600, fb.vy + 900 * dt); const ny = fb.y + fb.vy * dt;
                const pl = lv.plats.find(p => fb.x > p.x && fb.x < p.x + p.w && fb.y + fb.r <= p.y + 2 && ny + fb.r >= p.y);
                if (pl) { fb.y = pl.y - fb.r; fb.land = 2; } else if (ny + fb.r >= GY) { fb.y = GY - fb.r; fb.land = 2; } else fb.y = ny;
            } else { fb.land -= dt; if (fb.land <= 0) fb.dead = true; }
            fb.t = (fb.t || 0) + dt;
            if (!fb.dead && !fb.hitDone && hit(P, { x: fb.x - fb.r, y: fb.y - fb.r, w: fb.r * 2, h: fb.r * 2 })) { fb.hitDone = true; fireHurt(fb.dmg || 5); }
        }
        fires = fires.filter(fb => !fb.dead);
        const body = { x: B.x + 10, y: B.y + 10, w: B.w - 20, h: B.h - 20 };
        if (hit(P, body)) hurt(10);
        // only when it comes down can the orbs reach it
        shotsAt(body, () => { if (B.y > 120) bossHit(10, "−10"); else { fx.push({ txt: "너무 높아요!", x: B.x + 20, y: B.y + B.h + 10, t: 0.6, c: "#fde68a" }); tone(300, 0.05, "square", 0.03); } });
    }
    // ---------------------------------------------------------------- 👻 거대한 유령
    function ghostUpdate(dt) {
        const B = boss;
        // 🌑 the lights go out now and then (dark for 2 s, then bright again)
        bossTimers.dark -= dt;
        if (bossTimers.dark <= 0) { bossTimers.dark = rnd(6, 10); dark = 2; noise(0.3, 0.03); }
        dark = Math.max(0, dark - dt);
        // clones wander at their own speed and vanish after 3~6 s
        for (const c of B.clones) {
            c.life -= dt; c.x += c.vx * dt; c.y += c.vy * dt;
            if (c.x < 0 || c.x + c.w > W) c.vx = -c.vx; if (c.y < 30 || c.y + c.h > GY) c.vy = -c.vy;
        }
        B.clones = B.clones.filter(c => c.life > 0);
        const all = [B, ...B.clones];
        if (B.fade > 0) {                  // 1) vanished… then pops up right by the player
            B.fade -= dt;
            if (B.fade <= 0) { B.fade = 0; B.x = Math.max(0, Math.min(W - B.w, P.x + pick([-1, 1]) * rnd(90, 150) - B.w / 2)); B.y = Math.max(30, Math.min(GY - B.h, P.y - B.h / 2 + rnd(-40, 40))); tone(900, 0.2, "sine", 0.04, 0, -500); fx.push({ txt: "👻 여기다!", x: B.x, y: B.y - 8, t: 0.8, c: "#e9d5ff" }); }
        } else {
            B.x += (Math.sign(P.x - B.x) * 40 + Math.cos(B.t * 1.3) * 80) * dt; B.y = Math.max(30, Math.min(GY - B.h, B.y + Math.sin(B.t * 1.9) * 60 * dt));
            B.x = Math.max(0, Math.min(W - B.w, B.x));
            bossTimers.atk -= dt;
            if (bossTimers.atk <= 0) {
                bossTimers.atk = rnd(1.5, 2.6);
                const r = Math.random();
                if (r < 0.33) { B.fade = 1; fx.push({ txt: "👻 사라졌다…", x: B.x, y: B.y - 10, t: 1, c: "#e9d5ff" }); }
                else if (r < 0.62 && all.length < 4) {   // 2) clones: at most 4 ghosts in all (itself + 3)
                    for (let i = 0, n = 4 - all.length; i < n; i++) { const sp = pick([60, 90, 200, 260]), a = rnd(0, Math.PI * 2); B.clones.push({ x: B.x + rnd(-60, 60), y: B.y + rnd(-40, 40), w: B.w, h: B.h, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(3, 6) }); }
                    fx.push({ txt: "👻👻 분신술!", x: B.x, y: B.y - 10, t: 1.1, c: "#e9d5ff" }); tone(700, 0.3, "triangle", 0.03, 0, -300);
                } else {                                   // 3) every ghost throws an eyeball at the player (HP −2)
                    for (const gh of all) { const gx = gh.x + gh.w / 2, gy = gh.y + gh.h / 3, d = Math.hypot(P.x - gx, P.y - gy) || 1; foeShots.push({ e: "👁️", x: gx, y: gy, vx: (P.x - gx) / d * 300, vy: (P.y - gy) / d * 300, r: 11, life: 3, size: 22, dmg: 2 }); }
                    tone(500, 0.1, "square", 0.03);
                }
            }
        }
        for (const gh of all) if (!(gh === B && B.fade > 0) && hit(P, { x: gh.x + 16, y: gh.y + 14, w: gh.w - 32, h: gh.h - 24 })) { hurt(5); break; }
        // orbs: the real one takes damage · a clone is just smoke
        for (const c of B.clones) shotsAt(c, () => { fx.push({ txt: "가짜!", x: c.x + 20, y: c.y - 6, t: 0.6, c: "#d8b4fe" }); tone(260, 0.05, "square", 0.03); });
        if (!(B.fade > 0)) shotsAt({ x: B.x + 10, y: B.y + 10, w: B.w - 20, h: B.h - 20 }, () => bossHit(10, "−10"));
    }

    // ---------------------------------------------------------------- boss drawings
    function drawBoss() {
        if (boss.kind === "slot") return drawSlot();
        const B = boss;
        if (B.kind === "octo") {
            const cx = B.x + B.w / 2, cy = B.y + B.h / 2;
            for (const L of B.legs) {   // the legs: thick purple tentacles with suckers
                const ex = cx + Math.cos(L.a) * L.len, ey = cy + Math.sin(L.a) * L.len;
                g.strokeStyle = "#a21caf"; g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(L.a + 0.4) * L.len * 0.5, cy + Math.sin(L.a + 0.4) * L.len * 0.5, ex, ey); g.stroke();
                g.fillStyle = "#f5d0fe"; for (let k = 0.3; k < 1; k += 0.2) { g.beginPath(); g.arc(cx + (ex - cx) * k, cy + (ey - cy) * k, 4, 0, 7); g.fill(); }
            }
            g.lineCap = "butt"; g.lineWidth = 2;
            g.save(); if (B.inv > 0 && Math.floor(B.inv * 20) % 2) g.globalAlpha = 0.5;
            g.translate(cx, cy); if (B.ang) g.rotate(B.ang); drawE(g, "🐙", 0, 0, 150); drawE(g, "😠", 0, -10, 30); g.restore();
        } else if (B.kind === "sun") {
            const cx = B.x + B.w / 2, cy = B.y + B.h / 2, rot = B.ang + B.t * 0.6;
            g.save(); if (B.inv > 0 && Math.floor(B.inv * 20) % 2) g.globalAlpha = 0.5;
            g.translate(cx, cy);
            g.save(); g.rotate(rot); g.shadowColor = "#f97316"; g.shadowBlur = 30; g.fillStyle = "#f59e0b";
            for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-12, -B.w / 2 + 6); g.lineTo(0, -B.w / 2 - 26); g.lineTo(12, -B.w / 2 + 6); g.fill(); }
            g.restore();
            if (B.ang) g.rotate(B.ang);
            const grd = g.createRadialGradient(0, 0, 10, 0, 0, B.w / 2); grd.addColorStop(0, "#fef08a"); grd.addColorStop(1, "#f59e0b");
            g.shadowColor = "#f97316"; g.shadowBlur = 24; g.fillStyle = grd; g.beginPath(); g.arc(0, 0, B.w / 2 - 4, 0, 7); g.fill(); g.shadowBlur = 0;
            // a bad face: angry brows, mean eyes, a frown
            g.fillStyle = "#7c2d12"; g.lineWidth = 5; g.strokeStyle = "#7c2d12";
            g.beginPath(); g.moveTo(-34, -26); g.lineTo(-10, -14); g.stroke(); g.beginPath(); g.moveTo(34, -26); g.lineTo(10, -14); g.stroke();
            g.beginPath(); g.arc(-20, -4, 7, 0, 7); g.fill(); g.beginPath(); g.arc(20, -4, 7, 0, 7); g.fill();
            g.beginPath(); g.arc(0, 34, 18, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
            g.restore(); g.lineWidth = 2;
        } else {
            const ghost = (x, y, w, alpha) => { g.globalAlpha = alpha; drawE(g, "👻", x + w / 2, y + w / 2, w); g.globalAlpha = 1; };
            for (const c of B.clones) ghost(c.x, c.y, c.w, c.life < 0.6 ? c.life / 0.6 * 0.85 : 0.85);
            const a = B.fade > 0 ? Math.max(0, B.fade - 0.2) : B.inv > 0 && Math.floor(B.inv * 20) % 2 ? 0.45 : 0.9;
            ghost(B.x, B.y, B.w, a);
        }
        for (const fb of fires) { const fl = 1 + Math.sin((fb.t || 0) * 18) * 0.12, fade = fb.land != null ? Math.min(1, fb.land / 0.5) : 1; g.globalAlpha = fade; g.shadowColor = "#f97316"; g.shadowBlur = 18; drawE(g, "🔥", fb.x, fb.y - 4, fb.r * 2.4 * fl); g.shadowBlur = 0; g.globalAlpha = 1; }
    }
    // 🌑 the ghost room's black-out: only a small circle round the player can be seen
    function drawDark() {
        if (!(mode === "boss" && boss?.kind === "ghost" && dark > 0)) return;
        const a = Math.min(1, dark * 3, (2 - dark) * 6 + 0.2) * 0.95;
        const px = P.x + P.w / 2 - cam, py = P.y + P.h / 2;
        const rg = g.createRadialGradient(px, py, 30, px, py, 120);
        rg.addColorStop(0, `rgba(0,0,0,${a * 0.3})`); rg.addColorStop(1, `rgba(0,0,0,${a})`);
        g.fillStyle = rg; g.fillRect(0, 0, W, H);
    }

    // ---- draw
    function draw() {
        const sky = g.createLinearGradient(0, 0, 0, H);
        const cols = mode === "boss" ? BOSSES[boss.kind].sky : S.sky;
        sky.addColorStop(0, cols[0]); sky.addColorStop(0.6, cols[1]); sky.addColorStop(1, cols[2]);
        g.fillStyle = sky; g.fillRect(0, 0, W, H);
        backdrop();
        g.save(); g.translate(-Math.round(cam), 0);
        // water zones
        for (const w of lv.water) { g.fillStyle = "rgba(14,165,233,.28)"; g.fillRect(w.x0, w.top, w.x1 - w.x0, H - w.top); if (w.top > 60) { g.fillStyle = "rgba(186,230,253,.6)"; for (let x = w.x0; x < w.x1; x += 40) g.fillRect(x + ((time * 30) % 40), w.top - 2, 22, 4); } }
        // ground
        for (const gr of lv.ground) {
            const grd = g.createLinearGradient(0, GY, 0, H);
            grd.addColorStop(0, groundCol()[0]); grd.addColorStop(1, groundCol()[1]);
            g.fillStyle = grd; g.fillRect(gr.x0, GY, gr.x1 - gr.x0, H - GY);
            g.fillStyle = groundCol()[2]; g.fillRect(gr.x0, GY, gr.x1 - gr.x0, 6);
        }
        // neon start sign
        if (mode === "stage") { g.font = "bold 26px 'Lilita One', sans-serif"; g.fillStyle = "#facc15"; g.shadowColor = "#f472b6"; g.shadowBlur = 14; g.fillText("GAMBLERS ARCADE", 40, 120); g.shadowBlur = 0; }
        // platforms (neon casino tiles)
        for (const p of lv.plats) { g.fillStyle = "#4c1d95"; g.fillRect(p.x, p.y, p.w, p.h); g.shadowColor = "#f472b6"; g.shadowBlur = 10; g.strokeStyle = "#f9a8d4"; g.lineWidth = 3; g.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2); g.shadowBlur = 0; g.lineWidth = 2; g.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2); g.fillStyle = "#facc15"; for (let x = p.x + 8; x < p.x + p.w - 4; x += 16) g.fillRect(x, p.y + 7, 4, 4); }
        for (const b of lv.blocks) { g.fillStyle = b.used ? "#57534e" : "#f59e0b"; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = "#78350f"; g.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2); if (!b.used) { g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText("🎰", b.x + 16, b.y + 23); g.textAlign = "left"; } }
        // corner doors
        for (const d of lv.doors) {
            const K = CORNER_KINDS[d.kind], found = A.found.includes(d.kind);
            g.fillStyle = "#111827"; g.fillRect(d.x, d.y, d.w, d.h);
            g.strokeStyle = found ? "#4ade80" : "#facc15"; g.lineWidth = 3; g.strokeRect(d.x, d.y, d.w, d.h);
            g.fillStyle = "#7c2d12"; g.fillRect(d.x + 24, d.y + 46, 32, 46);
            drawE(g, K.emoji, d.x + d.w / 2, d.y + 24, 26);
            g.fillStyle = "#facc15"; g.font = "bold 12px sans-serif"; g.textAlign = "center"; g.fillText(K.label, d.x + d.w / 2, d.y - 6);
            if (hit(P, { x: d.x + 10, y: d.y, w: d.w - 20, h: d.h })) { g.fillStyle = "#fff"; g.fillText("⬇️ 들어가기", d.x + d.w / 2, d.y - 22); }
            g.textAlign = "left";
        }
        // castle
        if (lv.castle) { const c = lv.castle; drawE(g, "🏰", c.x + c.w / 2, c.y + c.h / 2 + 10, 190); g.fillStyle = "#facc15"; g.font = "bold 16px sans-serif"; g.textAlign = "center"; g.fillText("BOSS", c.x + c.w / 2, c.y - 4); g.textAlign = "left"; }
        // items
        for (const it of lv.items) if (!it.got) {
            if (it.ttl != null && it.ttl < 1.5 && Math.floor(it.ttl * 8) % 2) continue;   // about to vanish: blinks
            const bob = Math.sin(performance.now() / 250 + it.x) * 4, cx = it.x + 14, cy = it.y + 14 + bob;
            if (it.kind === "super") { g.save(); g.shadowColor = `hsl(${(performance.now() / 4) % 360},100%,60%)`; g.shadowBlur = 22; drawE(g, "🦸", cx, cy, 28); g.restore(); }
            else if (it.kind === "octo") { g.save(); g.shadowColor = "#fde047"; g.shadowBlur = 18 + Math.sin(performance.now() / 120) * 8; g.fillStyle = "rgba(253,224,71,.35)"; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill(); drawE(g, "🐙", cx, cy, 26); g.restore(); drawE(g, "✨", cx + 14, cy - 14, 14); }
            else drawE(g, it.kind === "orb" ? "🔮" : "❤️", cx, cy, 24);
        }
        // monsters
        for (const m of lv.mons) {
            g.globalAlpha = m.dead ? Math.max(0, m.fade / 0.4) : 1;
            const flip = m.k === "fish" || m.k === "shark" || m.k === "dog" || m.k === "car" || m.k === "dragon" ? (m.vx > 0 || (m.k === "car" && P.x > m.x)) : false;
            const sz = m.M.big || Math.max(m.w, m.h);
            if (m.k === "star" && m.state === "fly") { g.save(); g.translate(m.x + m.w / 2, m.y + m.h / 2); g.rotate(m.spin || 0); drawE(g, "⭐", 0, 0, sz); g.restore(); }
            else if (m.k === "shark" && m.state === "dash" && !m.dead) { // nose points where it dashes
                const tilt = Math.atan2(m.vy, Math.abs(m.vx) || 1) * (m.vx > 0 ? 1 : -1);
                g.save(); g.translate(m.x + m.w / 2, m.y + m.h / 2); g.rotate(Math.max(-1.2, Math.min(1.2, tilt))); drawE(g, m.M.e, 0, 0, sz, { flip }); g.restore();
            }
            else drawE(g, m.M.e, m.x + m.w / 2, m.y + m.h / 2, sz, { dark: !!m.M.dark, flip });
            if (m.M.crown) drawE(g, "👑", m.x + m.w / 2, m.y - 4, 20);
            if (m.k === "dragon" && !m.dead) { g.fillStyle = "#ef4444"; g.fillRect(m.x, m.y - 8, m.w * (m.hp / 3), 4); }
            g.globalAlpha = 1;
        }
        // shots
        for (const s of foeShots) {
            if (s.e) drawE(g, s.e, s.x, s.y, s.size || 18);
            else if (s.beam) { g.strokeStyle = "#f43f5e"; g.lineWidth = 5; g.beginPath(); g.moveTo(s.x - 18, s.y); g.lineTo(s.x + 18, s.y); g.stroke(); }
            else { g.fillStyle = s.pearl ? "#f8fafc" : "#111"; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); g.strokeStyle = s.pearl ? "#cbd5e1" : "#444"; g.stroke(); }
        }
        for (const s of shots) { g.fillStyle = "#c4b5fd"; g.shadowColor = "#a78bfa"; g.shadowBlur = 12; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); g.shadowBlur = 0; }
        // boss room
        if (mode === "boss") drawBoss();
        // the player: the profile picture
        drawPlayer();
        for (const f of fx) { g.globalAlpha = Math.min(1, f.t * 2); g.fillStyle = f.c; g.font = "bold 18px sans-serif"; g.fillText(f.txt, f.x, f.y); g.globalAlpha = 1; }
        g.restore();
        drawDark();
        drawHud();
    }
    function groundCol() { if (mode === "boss" && boss) return BOSSES[boss.kind].ground; return { sea: ["#a16207", "#422006", "#fbbf24"], desert: ["#f59e0b", "#92400e", "#fde68a"], village: ["#16a34a", "#14532d", "#86efac"], haunted: ["#3f3f46", "#09090b", "#7c3aed"] }[A.stage] || ["#444", "#111", "#888"]; }
    function backdrop() {
        const k = mode === "boss" ? (boss?.kind === "slot" ? "boss" : "b_" + boss?.kind) : A.stage, par = -cam * 0.25;
        g.save();
        if (k === "sea") { for (let i = 0; i < 18; i++) drawE(g, "🫧", ((i * 157 + par) % (W + 60) + W + 60) % (W + 60), (H - ((performance.now() / 20 + i * 90) % H)), 14); for (let i = 0; i < 10; i++) drawE(g, "🌿", ((i * 211 + par * 2) % (W + 80) + W + 80) % (W + 80), GY - 18, 40); }
        if (k === "desert") { drawE(g, "☀️", 820, 70, 70); for (let i = 0; i < 6; i++) drawE(g, "🔺", ((i * 260 + par) % (W + 200) + W + 200) % (W + 200), GY - 50, 110); for (let i = 0; i < 5; i++) drawE(g, "🌵", ((i * 333 + par * 2) % (W + 100) + W + 100) % (W + 100), GY - 26, 46); }
        if (k === "village") { drawE(g, "🌤️", 150, 70, 60); for (let i = 0; i < 8; i++) drawE(g, i % 2 ? "🏠" : "🏡", ((i * 190 + par * 1.5) % (W + 160) + W + 160) % (W + 160), GY - 40, 84); }
        if (k === "haunted") { drawE(g, "🌕", 820, 80, 80); for (let i = 0; i < 6; i++) drawE(g, "🦇", ((i * 170 + par + performance.now() / 15) % (W + 60) + W + 60) % (W + 60), 60 + (i % 3) * 40, 22); for (let i = 0; i < 6; i++) drawE(g, i % 2 ? "🏚️" : "🪦", ((i * 240 + par * 1.5) % (W + 160) + W + 160) % (W + 160), GY - 34, 70); }
        if (k === "boss") { g.fillStyle = "rgba(250,204,21,.12)"; for (let x = 0; x < W; x += 48) g.fillRect(x, 0, 24, H); g.font = "bold 40px 'Lilita One', sans-serif"; g.fillStyle = "rgba(250,204,21,.35)"; g.textAlign = "center"; g.fillText("JACKPOT BOSS", W / 2, 70); g.textAlign = "left"; }
        if (k === "b_octo") { g.fillStyle = "rgba(14,165,233,.22)"; g.fillRect(0, 40, W, H); for (let i = 0; i < 26; i++) drawE(g, "🫧", (i * 97) % W, H - ((performance.now() / 18 + i * 70) % H), 10 + (i % 3) * 5); for (let i = 0; i < 9; i++) drawE(g, i % 3 ? "🌿" : "🪸", 40 + i * 110, GY - 20 + Math.sin(performance.now() / 600 + i) * 3, 44); g.fillStyle = "rgba(186,230,253,.55)"; for (let x = 0; x < W; x += 40) g.fillRect(x + ((performance.now() / 30) % 40), 38, 22, 4); g.font = "bold 36px 'Lilita One', sans-serif"; g.fillStyle = "rgba(240,171,252,.35)"; g.textAlign = "center"; g.fillText("KING OCTOPUS", W / 2, 90); g.textAlign = "left"; }
        if (k === "b_sun") { for (let i = 0; i < 5; i++) drawE(g, "🔺", 80 + i * 200, GY - 60, 130); for (let i = 0; i < 6; i++) drawE(g, "🌵", 30 + i * 170, GY - 26, 46); g.fillStyle = "rgba(255,255,255,.08)"; for (let y = 0; y < GY; y += 18) g.fillRect(0, y + Math.sin(performance.now() / 300 + y) * 3, W, 3); g.font = "bold 36px 'Lilita One', sans-serif"; g.fillStyle = "rgba(180,83,9,.35)"; g.textAlign = "center"; g.fillText("EVIL SUN", W / 2, GY - 150); g.textAlign = "left"; }
        if (k === "b_ghost") { g.fillStyle = "rgba(63,63,70,.35)"; for (let y = 0; y < GY; y += 28) for (let x = (y / 28) % 2 ? 0 : -30; x < W; x += 60) g.fillRect(x + 2, y + 2, 56, 24); for (let i = 0; i < 4; i++) { const wx = 90 + i * 240; g.fillStyle = "#111827"; g.fillRect(wx, 80, 70, 110); g.fillStyle = "rgba(250,204,21,.25)"; g.beginPath(); g.arc(wx + 35, 80, 35, Math.PI, 0); g.fill(); } drawE(g, "🌕", 820, 70, 60); for (let i = 0; i < 5; i++) drawE(g, "🕯️", 60 + i * 210, GY - 20, 30); for (let i = 0; i < 5; i++) drawE(g, "🦇", ((i * 190 + performance.now() / 12) % (W + 60)), 50 + (i % 3) * 30, 20); }
        g.restore();
    }
    function drawPlayer() {
        const blink = P.inv > 0 && !(P.super > 0) && Math.floor(P.inv * 12) % 2;
        if (blink) return;
        const ch = P.crouch ? 28 : P.h, y = P.y + (P.h - ch);
        g.save();
        const sup = P.super > 0, hue = (performance.now() / 3) % 360;   // 🦸 superman: a flashing rainbow picture
        if (sup) { g.shadowColor = `hsl(${hue},100%,60%)`; g.shadowBlur = 26; }
        g.beginPath(); g.ellipse(P.x + P.w / 2, y + ch / 2, P.w / 2 + (sup ? 6 : 3), ch / 2 + (sup ? 6 : 3), 0, 0, 7);
        if (sup) { const rg = g.createConicGradient ? g.createConicGradient(hue / 57, P.x + P.w / 2, y + ch / 2) : null; if (rg) { for (let i = 0; i <= 6; i++) rg.addColorStop(i / 6, `hsl(${i * 60},100%,60%)`); g.fillStyle = rg; } else g.fillStyle = `hsl(${hue},100%,60%)`; } else g.fillStyle = "#facc15";
        g.fill(); g.shadowBlur = 0;
        g.beginPath(); g.ellipse(P.x + P.w / 2, y + ch / 2, P.w / 2, ch / 2, 0, 0, 7); g.clip();
        if (face.complete && face.naturalWidth) g.drawImage(face, P.x - 2, y - 2, P.w + 4, ch + 4); else { g.fillStyle = "#64748b"; g.fillRect(P.x, y, P.w, ch); }
        g.restore();
        // facing arrow + stun stars
        g.fillStyle = "#facc15"; g.beginPath(); const fx0 = P.x + P.w / 2 + P.face * (P.w / 2 + 8); g.moveTo(fx0 + P.face * 7, y + ch / 2); g.lineTo(fx0, y + ch / 2 - 6); g.lineTo(fx0, y + ch / 2 + 6); g.fill();
        if (P.stun > 0) drawE(g, "💫", P.x + P.w / 2, y - 12, 22);
        if (sup) { g.globalAlpha = 0.25 + 0.25 * Math.sin(performance.now() / 60); g.fillStyle = `hsl(${(hue + 180) % 360},100%,70%)`; g.beginPath(); g.ellipse(P.x + P.w / 2, y + ch / 2, P.w / 2, ch / 2, 0, 0, 7); g.fill(); g.globalAlpha = 1; drawE(g, "🦸", P.x + P.w / 2, y - 14, 18); }
        if (P.trap > 0) { g.save(); g.strokeStyle = "rgba(186,230,253,.95)"; g.fillStyle = "rgba(125,211,252,.28)"; g.lineWidth = 3; g.beginPath(); g.arc(P.x + P.w / 2, P.y + P.h / 2, 34 + Math.sin(performance.now() / 150) * 2, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(P.x + P.w / 2 - 12, P.y + P.h / 2 - 14, 6, 0, 7); g.fill(); g.restore(); }
    }
    function drawSlot() {
        const B = boss;
        g.save();
        if (B.inv > 0 && Math.floor(B.inv * 20) % 2) g.globalAlpha = 0.5;
        if (B.ang) { g.translate(B.x + B.w / 2, B.y + B.h / 2); g.rotate(B.ang); g.translate(-(B.x + B.w / 2), -(B.y + B.h / 2)); }
        // cabinet
        const grd = g.createLinearGradient(B.x, B.y, B.x + B.w, B.y);
        grd.addColorStop(0, "#b91c1c"); grd.addColorStop(0.5, "#ef4444"); grd.addColorStop(1, "#7f1d1d");
        g.fillStyle = grd; g.fillRect(B.x, B.y + 20, B.w, B.h - 20);
        g.fillStyle = "#facc15"; g.fillRect(B.x + 10, B.y, B.w - 20, 26);
        g.fillStyle = "#111"; g.font = "bold 14px sans-serif"; g.textAlign = "center"; g.fillText("BOSS 777", B.x + B.w / 2, B.y + 18);
        // spinning reels
        const R = ["🍒", "7️⃣", "💎", "🔔", "🍋", "⭐"];
        g.fillStyle = "#f8fafc"; g.fillRect(B.x + 12, B.y + 40, B.w - 24, 48);
        for (let i = 0; i < 3; i++) drawE(g, R[Math.floor(B.reel[i]) % R.length], B.x + 30 + i * 30, B.y + 64, 24);
        // angry eyes + coin slot + lever
        drawE(g, "😠", B.x + B.w / 2, B.y + 112, 34);
        g.fillStyle = "#facc15"; g.fillRect(B.x + B.w - 4, B.y + 50, 8, 40); g.beginPath(); g.arc(B.x + B.w, B.y + 46, 9, 0, 7); g.fill();
        g.textAlign = "left"; g.globalAlpha = 1;
        g.restore();
        for (const c of coins) {
            drawE(g, "🪙", c.x, c.y, c.r * 2.1);
            if (c.fire) { // 🔥 drawn on the coin · flickers just before it turns into a fireball
                const warn = c.age > 2 && Math.floor(c.age * 10) % 2;
                drawE(g, "🔥", c.x, c.y - 1, c.r * (warn ? 1.6 : 1.2));
            }
        }
        for (const f of fires) {
            const fl = 1 + Math.sin((f.t || 0) * 18) * 0.12, fade = f.land != null ? Math.min(1, f.land / 0.5) : 1;
            g.globalAlpha = fade; g.shadowColor = "#f97316"; g.shadowBlur = 18;
            drawE(g, "🔥", f.x, f.y - 4, f.r * 2.4 * fl);
            g.shadowBlur = 0; g.globalAlpha = 1;
        }
        for (const c of cash) drawE(g, "💵", c.x + c.w / 2, c.y + c.h / 2, 30);
    }
    function drawHud() {
        const hp = Math.max(0, Math.round(opts.hp()));
        g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(8, 8, 330, 34);
        g.font = "bold 16px sans-serif"; g.fillStyle = "#fb7185"; g.fillText(`❤ ${hp}`, 18, 31);
        g.fillStyle = "#c4b5fd"; g.fillText(`🔮 ${P.orbs}/${ORB_MAX}`, 90, 31);
        if (mode === "stage") { g.fillStyle = time <= 20 ? "#f87171" : "#fde047"; g.fillText(`⏱ ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`, 190, 31); }
        if (mode === "stage") { const p = Math.min(1, P.x / (lv.L - 320)); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(W - 268, 12, 260, 14); g.fillStyle = "#facc15"; g.fillRect(W - 266, 14, 256 * p, 10); drawE(g, "🏰", W - 8, 18, 18); }
        if (mode === "boss") {
            const K = BOSSES[boss.kind];
            g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(W - 320, 10, 310, 22); g.fillStyle = "#ef4444"; g.fillRect(W - 316, 14, 302 * (boss.hp / 100), 14); g.fillStyle = "#fff"; g.font = "bold 13px sans-serif"; g.fillText(`${K.emoji} ${K.name} HP ${boss.hp}/100`, W - 300, 26);
            g.font = "bold 16px sans-serif"; g.fillStyle = bossTime <= 20 ? "#f87171" : "#fde047"; g.fillText(`⏱ ${Math.floor(bossTime / 60)}:${String(Math.floor(bossTime % 60)).padStart(2, "0")}`, 190, 31);
        }
        if (P.super > 0) { g.font = "bold 18px sans-serif"; g.fillStyle = `hsl(${(performance.now() / 3) % 360},100%,65%)`; g.textAlign = "center"; g.fillText(`🦸 SUPER ${P.super.toFixed(1)}초`, W / 2, 30); g.textAlign = "left"; }
        if (P.trap > 0) { g.font = "bold 16px sans-serif"; g.fillStyle = "#bae6fd"; g.textAlign = "center"; g.fillText(`🫧 물방울에 갇힘 ${P.trap.toFixed(1)}초`, W / 2, 56); g.textAlign = "left"; }
    }

    function pause() { if (!running) return; halt(); setBusy(false); if (mode === "stage" || mode === "boss") { const was = mode; showPanel(h("div.arc-card", h("h3", "⏸ 일시정지"), h("button.btn.gold.big", { onclick: () => { mode = was; resume(); } }, "▶ 계속하기"))); mode = was === "stage" ? "pausedStage" : "pausedBoss"; } }
    function resume() {
        if (stopped) return;
        if (mode === "corner" || mode === "pausedStage") mode = "stage";
        if (mode === "pausedBoss") mode = "boss";
        if (mode !== "stage" && mode !== "boss") return;
        hidePanel(); opts.onResume?.(); go(); canvas.focus();
    }
    function stop() { stopped = true; halt(); setBusy(false); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); }
    menu();
    draw0();
    function draw0() {
        if (!A.stage) { g.fillStyle = "#0b0420"; g.fillRect(0, 0, W, H); g.font = "120px sans-serif"; g.textAlign = "center"; g.fillText("🕹️", W / 2, H / 2 + 40); g.textAlign = "left"; return; }
        lv = buildLevel(A.stage); P = newPlayer(80, GY - 40); draw();
    }
    // test hook (admin map test / debugging): warp along the stage, jump to the boss
    el.arcDebug = { get P() { return P; }, get lv() { return lv; }, get boss() { return boss; }, get coins() { return coins; }, get fires() { return fires; }, get foeShots() { return foeShots; }, get dark() { return dark; }, setDark: s => { dark = s; }, warp: x => { if (P) { P.x = x; P.y = GY - 120; } }, toBoss: (k) => { A.castle = true; if (k) A.bossKind = k; startBoss(); }, setBossTime: s => { bossTime = s; }, giveSuper: () => { P.super = SUPER_SEC; }, setTime: s => { time = s; }, killBoss: () => { if (boss) bossHit(999, "TEST"); } };
    return { el, pause, resume, stop, get mode() { return mode; } };
}
