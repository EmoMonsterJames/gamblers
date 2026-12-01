// ================================================================ 📼 VHS 가게 비치 관리 · 🔎 영화 출시 검색 (영화DB 옆 버튼)
//   • 비치 관리: a Creator (James · Dylan) types their code, then picks, for each kind of VHS shop, which of THEIR movies
//     it sells → Store.vhs.shopPick = { [shop kind id]: [movie ids] } (game/vhs.js shelf() always puts them on that shop's shelf)
//   • 출시 검색: movies the Creator ticked '영화 출시 검색 가능' (Store.vhs.release = { [movie id]: true }) can be searched by
//     title — only 영어 원제 · 한글 출시 제목 · 등급 · 영화사 are shown
import { h, put } from "../core/util.js";
import { Store } from "../core/store.js";
import * as D from "../data/vhs.js";
import { modal, toast } from "../core/fx.js";

const SESSION_KEY = "gamblers.creatorSession"; // shared with 🎞️ 영화DB: a code typed there counts here too (this tab's session)
const CREATORS = () => Object.keys({ ...D.CREATOR_CODES, ...(Store.vhs?.creatorCodes || {}) });
export const openedCreators = () => { try { return new Set(JSON.parse(sessionStorage.getItem(SESSION_KEY) || "[]")); } catch { return new Set(); } };
const saveOpened = set => { try { sessionStorage.setItem(SESSION_KEY, JSON.stringify([...set])); } catch { } };
const codeOf = who => D.creatorCode(who, Store.vhs?.creatorCodes);
const brandName = id => D.BRAND_BY_ID[id]?.name || id;
const vhsRoot = () => (Store.vhs ||= { own: {}, movies: [] });
// every movie, the stopped ones included (the Creator still manages them)
const everyMovie = () => [...D.builtinMovies(), ...(Store.vhs?.movies || []).filter(x => x && x.id)];

// 🔑 the Creator code popup → then()
export function askCreator(who, then) {
    const opened = openedCreators();
    if (opened.has(who)) return then();
    const code = codeOf(who);
    if (!code) return toast(`${who}의 Creator Code가 아직 정해지지 않았습니다`, "warn");
    const inp = h("input.input", { type: "password", inputmode: "numeric", autocomplete: "off", placeholder: "Creator Code", onkeydown: e => { if (e.key === "Enter") ok(); } });
    const pm = modal(h("div.mdb-code", h("p", "Creator: ", h("b", who)), inp,
        h("div.row.end", h("button.btn.ghost", { onclick: () => pm.close() }, "취소"), h("button.btn.gold", { onclick: () => ok() }, "확인"))), { title: "🔑 Creator 코드" });
    setTimeout(() => inp.focus(), 50);
    function ok() {
        if (inp.value.trim() !== code) { toast("Creator Code가 맞지 않습니다", "warn"); inp.select(); return; }
        opened.add(who); saveOpened(opened); pm.close(); then();
    }
}
const loginBar = onChange => {
    const opened = openedCreators();
    return h("div.vm-login", h("b", "🔑 Creator: "), CREATORS().map(who => opened.has(who)
        ? h("button.btn.small.ghost", { onclick: () => { opened.delete(who); saveOpened(opened); onChange(); } }, `🔓 ${who} (로그아웃)`)
        : h("button.btn.small.gold", { onclick: () => askCreator(who, onChange) }, `${who} 코드 입력`)));
};

// ---------------------------------------------------------------- 🎞️ 영화 출시 검색 가능 (the flag)
export const releaseOn = id => !!Store.vhs?.release?.[id];
export async function setRelease(id, on) {
    const v = vhsRoot();
    v.release = { ...(v.release || {}) };
    if (on) v.release[id] = true; else delete v.release[id];
    await Store.saveKey("vhs");
}
// the checkbox on a 영화DB card: only the movie's Creator (logged in) can change it
export function releaseBox(m, onChange = () => { }) {
    const who = D.creatorOf(m), can = openedCreators().has(who);
    const cb = h("input", { type: "checkbox", checked: releaseOn(m.id), disabled: !can, onchange: async e => {
        await setRelease(m.id, e.target.checked);
        toast(e.target.checked ? `🔎 '${m.en}' — 영화 출시 검색에 나옵니다` : `🔎 '${m.en}' — 영화 출시 검색에서 뺐습니다`, "ok", 2500);
        onChange();
    } });
    return h("label.vm-release", cb, " 영화 출시 검색 가능", can ? null : h("small.muted", ` (🔑 ${who} Creator 코드를 입력해야 바꿀 수 있습니다)`));
}

// ---------------------------------------------------------------- 📼 VHS 가게 비치 관리 page
export function adminVhsShopsPage() {
    if (Store.cloud && !Store.user) return h("div.page", h("h2.page-title", "📼 VHS 가게 비치 관리"), h("p.notice", "관리자 로그인이 필요합니다 (⚙️ 관리자 페이지)."));
    const body = h("div.vm-body");
    let kind = null, q = "";
    const picks = k => Store.vhs?.shopPick?.[k] || [];
    async function toggle(k, id, on) {
        const v = vhsRoot();
        v.shopPick = { ...(v.shopPick || {}) };
        const cur = new Set(v.shopPick[k] || []);
        on ? cur.add(id) : cur.delete(id);
        if (cur.size) v.shopPick[k] = [...cur]; else delete v.shopPick[k];
        await Store.saveKey("vhs");
    }
    function draw() {
        const opened = openedCreators();
        if (!opened.size) { put(body, loginBar(draw), h("p.notice", "🔑 James 또는 Dylan의 Creator 코드를 입력하면 그 Creator의 영화를 VHS 가게에 비치할 수 있습니다.")); return; }
        const mine = everyMovie().filter(m => opened.has(D.creatorOf(m)));
        const byId = Object.fromEntries(everyMovie().map(m => [m.id, m]));
        const kinds = h("div.vm-kinds", D.SHOP_KINDS.map(k => h("button.vm-kind" + (kind === k.id ? ".on" : ""), { onclick: () => { kind = kind === k.id ? null : k.id; draw(); } },
            h("b", k.name), h("small", D.shopRule(k)), h("span.vm-kind-n" + (picks(k.id).length ? "" : ".zero"), `지정 ${picks(k.id).length}편`))));
        let detail = null;
        if (kind) {
            const K = D.SHOP_BY_ID[kind], set = new Set(picks(kind));
            const s = q.trim().toLowerCase();
            const list = mine.filter(m => !s || m.en.toLowerCase().includes(s) || String(m.ko || "").toLowerCase().includes(s));
            const others = [...set].filter(id => byId[id] && !opened.has(D.creatorOf(byId[id])));
            const inp = h("input.input", { value: q, placeholder: "영화 제목 검색 (영어 원제 · 한글 출시 제목)", oninput: e => { q = e.target.value; draw(); setTimeout(() => { const n = body.querySelector(".vm-q"); n?.focus(); n?.setSelectionRange(q.length, q.length); }, 0); } });
            inp.classList.add("vm-q");
            detail = h("div.vm-detail",
                h("h3", `📼 ${K.name}`, h("small.muted", ` · ${D.shopRule(K)} · 🚪 ${D.shopDoor(K)}`)),
                h("p.muted.small", "체크한 비디오는 모든 맵의 이 종류 가게 진열대에 항상 놓입니다 (장르 · 국가 · 희귀도 규칙과 상관없이). 체크하지 않은 영화는 원래 규칙대로 비치됩니다."),
                others.length ? h("p.notice", `다른 Creator가 지정한 비디오 ${others.length}편도 이 가게에 있습니다 (그 Creator만 바꿀 수 있습니다)`) : null,
                inp,
                h("div.vm-movies", list.length ? list.map(m => h("label.vm-movie" + (set.has(m.id) ? ".on" : ""),
                    h("input", { type: "checkbox", checked: set.has(m.id), onchange: async e => { await toggle(kind, m.id, e.target.checked); toast(`${e.target.checked ? "📼 비치" : "🗑️ 비치 해제"}: ${m.en} → ${K.name}`, "ok", 2000); draw(); } }),
                    h("b", m.en), h("span", m.ko), h("small.muted", `${D.ratingText(m.rating)} · ${brandName(m.brand)} · ${D.creatorOf(m)}${m.off ? " · 판매 중지" : ""}${D.fitsShop(m, K) ? "" : " · ⚠️ 가게 규칙 밖"}`))) : h("p.muted", "영화가 없습니다.")));
        }
        put(body, loginBar(draw), h("p.muted.small", `🔓 ${[...opened].join(" · ")} — 내 영화 ${mine.length}편. 가게 종류를 누르면 비치할 비디오를 고를 수 있습니다.`), kinds, detail);
    }
    draw();
    return h("div.page.admin-mdb.admin-vm",
        h("h2.page-title", "📼 VHS 가게 비치 관리"),
        h("p.row", h("a.btn.ghost.small", { href: "#/admin" }, "← 관리자 페이지"), h("a.btn.ghost.small", { href: "#/admin-moviedb" }, "🎞️ 영화DB"), h("a.btn.ghost.small", { href: "#/movie-release" }, "🔎 영화 출시 검색")),
        body);
}

// ---------------------------------------------------------------- 🔎 영화 출시 검색 page (English title · Korean title · rating · studio only)
//   matches the 영어 원제 or the 한글 출시 제목 — upper / lower case, spaces and punctuation don't matter ("the begging" · "TheBegging" · "begging" all find The Begging)
const squash = s => String(s || "").toLowerCase().normalize("NFC").replace(/[\s\p{P}\p{S}]+/gu, "");
export const releaseHits = q => { const s = squash(q); return s ? everyMovie().filter(m => releaseOn(m.id) && (squash(m.en).includes(s) || squash(m.ko).includes(s))) : []; };
// the search box + results (the same in 영화DB → 영화 출시 검색 and on the play screen next to 📚 VHS Collection · 🏆 VHS 보상)
export function releaseSearch() {
    const out = h("div.vm-rel-out");
    const inp = h("input.input", { placeholder: "영어 원제 또는 한글 제목 (예: Sarah · 사라)", onkeydown: e => { if (e.key === "Enter") run(); } });
    function run() {
        if (!squash(inp.value)) { put(out, h("p.muted.small", "검색어를 입력하고 검색을 누르세요.")); return; }
        const hit = releaseHits(inp.value);
        put(out, !hit.length ? h("p.notice", "검색 결과가 없습니다.") : h("table.vm-rel", h("thead", h("tr", h("th", "영어 원제"), h("th", "한글 출시 제목"), h("th", "등급"), h("th", "영화사"))),
            h("tbody", hit.map(m => h("tr", h("td", m.en), h("td", m.ko), h("td", D.RATING_BY_ID[m.rating]?.name || m.rating), h("td", brandName(m.brand)))))));
    }
    put(out, h("p.muted.small", "검색어를 입력하고 검색을 누르세요."));
    return h("div.vm-rel-search", h("div.row.vm-rel-bar", inp, h("button.btn.gold", { onclick: run }, "🔎 검색")), out);
}
export function movieReleasePage() {
    return h("div.page.admin-mdb.vm-release-page",
        h("h2.page-title", "🔎 영화 출시 검색"),
        h("p.row", h("a.btn.ghost.small", { href: "#/admin-moviedb" }, "🎞️ 영화DB"), h("a.btn.ghost.small", { href: "#/admin" }, "← 관리자 페이지")),
        releaseSearch());
}
// 🔎 the play screen's corner (📼 동행 group, next to 📚 VHS Collection · 🏆 VHS 보상)
export const releaseSearchView = () => h("div.vhs-find",
    h("div.vhs-head", h("div.big", "🔎"), h("div", h("h3", "영화출시 검색"), h("p.muted.small", "출시된 영화를 영어 원제 또는 한글 제목으로 찾아봅니다 (영어 원제 · 한글 출시 제목 · 등급 · 영화사)"))),
    releaseSearch());
