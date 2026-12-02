// =====================================================================
// 🎞️ 명작 예고편 감상 (💪 돈벌기 corner — replaced 🎧 음악 감상, 2026-12)
//   Every film with 희귀도 ★1~2 and 작품성 ★6~7 gets a short trailer (10~20 s), built from its own scenes:
//   promo card → shot → promo card → shot → shot → the English title + "예고편" (never the Korean release title).
//   The corner's list is capped at TRAILER_MAX films: the first 100 that qualify (catalog order) stay —
//   films added after the list is full are never added.
//   TRAILER_COPY: each film's own promo lines + which scenes to cut (scene numbers in script order) · a genre default otherwise.
// =====================================================================
import { allMovies } from "./vhs.js";

export const TRAILER_MAX = 100;
export const isMasterpiece = m => m && m.stars >= 1 && m.stars <= 2 && m.quality >= 6 && m.quality <= 7 && m.en;
export const trailerMovies = () => allMovies().filter(isMasterpiece).slice(0, TRAILER_MAX);

// tone: the look of the cards (css .vp-tcard.t-*) · lines: 2 promo cards · end: a small line under the title · scenes: which scenes to show (0-based, scenes only)
export const TRAILER_COPY = {
    m_fortune_swindlers: { tone: "comedy", lines: ["사고뭉치 두 친구가", "범죄 한복판에 떨어졌다!"], end: "배꼽 주의! 올해 최고의 대소동" },
    m_hurry_kid_me: { tone: "musical", lines: ["노래 하나로 모인 사람들", "함께라서 더 아름다운 하모니"], end: "온 가족이 함께 보는 감동의 무대" },
    m_empty_den: { tone: "horror", lines: ["경고한다", "절대 그 헛간에 들어가지 마라"], end: "올 여름, 당신의 문을 두드린다" },
    m_no_sympathy: { tone: "thriller", lines: ["다정한 미소 뒤에", "끔찍한 진실이 숨어 있었다"], end: "아무도 믿지 마라" },
    m_killer: { tone: "action", lines: ["은퇴한 전설이 돌아왔다", "단 한 번의 마지막 사냥"], end: "전직 킬러의 제대로 된 한 판!" },
    m_home_sweet_home: { tone: "drama", lines: ["버려진 소녀의 긴 여정", "그 끝에서 만난 진짜 가족"], end: "올 겨울, 가장 따뜻한 이야기" }
};
const GENRE_COPY = {
    "코미디": { tone: "comedy", lines: ["웃음이 멈추지 않는다", "역대급 소동이 시작된다!"], end: "배꼽 주의!" },
    "공포": { tone: "horror", lines: ["불을 끄지 마라", "그것이 지켜보고 있다"], end: "혼자 보지 마십시오" },
    "스릴러": { tone: "thriller", lines: ["모든 것이 의심스럽다", "진실은 단 하나"], end: "끝까지 숨을 죽여라" },
    "액션": { tone: "action", lines: ["멈출 수 없는 질주", "마지막 승부가 시작된다"], end: "올해 가장 뜨거운 액션" },
    "뮤지컬": { tone: "musical", lines: ["노래가 시작되면", "모든 것이 달라진다"], end: "감동의 무대" },
    "드라마": { tone: "drama", lines: ["잊을 수 없는 이야기", "당신의 마음을 울린다"], end: "올해 최고의 감동" },
    "로맨스": { tone: "drama", lines: ["운명처럼 다가온 사랑", "다시 한 번, 설레다"], end: "올해 가장 아름다운 사랑" }
};
export const trailerCopy = m => TRAILER_COPY[m.id] || GENRE_COPY[m.genres?.find(g => GENRE_COPY[g])] || GENRE_COPY["드라마"];

// a scene the trailer can use: people on screen and nobody undressed
const clean = sc => sc.k === "scene" && (sc.who || []).length && !(sc.nude || []).length && !(sc.fullNude || []).length && !sc.cls && !/"nude":(true|"full")/.test(JSON.stringify(sc));
const SHOT = 3.5, CARD = 2, TITLE = 3.5;
// the film's own data turned into a trailer script → a movie object playMovie() can run (with { noBodyCount: true })
export function trailerOf(m) {
    const copy = trailerCopy(m);
    const scenes = (m.script || []).filter(clean);
    const pickIdx = copy.scenes || (n => n <= 3 ? [...Array(n).keys()] : [Math.floor(n * 0.15), Math.floor(n * 0.5), Math.floor(n * 0.8)])(scenes.length);
    const shots = pickIdx.map(i => scenes[i]).filter(Boolean).map(sc => ({
        ...sc, sec: SHOT, music: undefined, noPlace: true, // (a trailer shot: no "Scene N · place" label)
        lines: (sc.lines || []).filter(l => l[1]).slice(0, 2)
    }));
    const firstMusic = (m.script || []).find(p => p.k === "title")?.music || m.music;
    const [s1, s2, s3] = shots;
    const script = [
        { k: "tcard", sec: CARD, text: copy.lines[0], tone: copy.tone, music: firstMusic },
        s1, { k: "tcard", sec: CARD, text: copy.lines[1], tone: copy.tone }, s2, s3,
        { k: "ttitle", sec: TITLE, tone: copy.tone, sub: copy.end, sfx: "sting" }
    ].filter(Boolean);
    return { ...m, script };
}
