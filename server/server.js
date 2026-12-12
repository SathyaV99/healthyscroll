// Healthy Scroll "Explore any topic" backend. No dependencies: Node >= 20 (built-in fetch).
// Env: ORIANE_API_KEY, LLM_API_KEY (OpenRouter), ALLOWED_ORIGIN, optional LLM_MODEL, PORT.
"use strict";
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8787;
const ORIANE_KEY = process.env.ORIANE_API_KEY || "";
const LLM_KEY = process.env.LLM_API_KEY || "";
const MODEL = process.env.LLM_MODEL || "google/gemini-3.5-flash-lite";
const VERIFY_MODEL = process.env.LLM_VERIFY_MODEL || process.env.LLM_MODEL || "google/gemini-3.5-flash";
const FC_USER_DAILY = +process.env.FC_USER_DAILY || 5;
const FC_GLOBAL_DAILY = +process.env.FC_GLOBAL_DAILY || 50;
const ORIGINS = (process.env.ALLOWED_ORIGIN || "https://healthyscroll.onrender.com").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);
const ORIANE = "https://connect.oriane.xyz/rest";
const LLM_BASE = (process.env.LLM_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");
const IS_OPENROUTER = /openrouter\.ai/.test(LLM_BASE);
const TAVILY_KEY = process.env.TAVILY_API_KEY || "";
const USER_DAILY = +process.env.USER_DAILY || 3;
const GLOBAL_DAILY = +process.env.GLOBAL_DAILY || 50;
const MAX_RESULTS = 8;
const MORE_USER_DAILY = +process.env.MORE_USER_DAILY || 10;
const MORE_GLOBAL_DAILY = +process.env.MORE_GLOBAL_DAILY || 150;
const UPSTASH_URL = (process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || "";
const CACHE_TTL = 7 * 864e5;
const CACHE_FILE = process.env.CACHE_FILE || path.join(__dirname, ".cache.json");
const TODAY = () => new Date().toISOString().slice(0, 10);
const NS = "Not shown in video";

// ---------- safety ----------
const BLOCK = [
  /\b(gun|guns|firearm|rifle|pistol|ammo|ammunition|bullet|weapon|explosive|bomb|grenade|silencer|suppressor|knife fight)/i,
  /\b(meth|cocaine|heroin|fentanyl|drug dealing|get high)\b/i,
  /\b(suicide|self[- ]?harm|kill (my|your)self|how to kill|poison(ing)? (someone|a person))\b/i,
  /\b(porn|nsfw|nude|sex)\b/i,
  /\b(hack(ing)? (into|wifi|account)|malware|phishing)\b/i,
  /\b(mains|wiring|rewire|breaker panel|fuse box|outlet|240v|220v|110v|120v|high voltage|electrical panel)\b/i,
  /\b(gas (line|pipe|leak|valve|boiler|furnace)|propane tank|boiler repair)\b/i,
  /\b(bleach and ammonia|mix(ing)? chemicals|chlorine gas|make (acid|poison)|thermite)\b/i,
  /\b(under (a|the) car|jack(ing)? up|car lift|brake line|airbag)\b/i,
  /\b(dosage|dose|overdose|cure|treat(ment)? for|medication|prescription|self[- ]?diagnos|home surgery|stitch(es)? (a|my) wound)\b/i,
];
const isBlocked = (s) => BLOCK.some((r) => r.test(s));
const JUNK = /\b(roblox|rblx|minecraft|fortnite|gta|gaming|gameplay|prank|meme|edit|asmr eating|mukbang|giant steve|skibidi)\b|#(roblox|minecraft|fortnite|gaming)/i;
const FARM = ["facts.net", "telescopeguides.com", "geographyworlds.com", "thefactsite.com", "funfactz.com", "kidadl.com", "ranker.com", "listverse.com", "boredpanda.com", "brainly.com", "chegg.com", "coursehero.com", "answers.com", "ehow.com", "wikihow.com", "scribd.com", "slideshare.net", "studocu.com"];
const BANNED_SRC = new RegExp("(" + FARM.map((d) => d.replace(/\./g, "\\.")).join("|") + "|wikipedia\\.org|wikimedia|fandom\\.com|reddit\\.com|quora\\.com|youtube\\.com|youtu\\.be|tiktok\\.com|instagram\\.com|facebook\\.com|twitter\\.com|//(www\\.)?x\\.com|threads\\.net|pinterest\\.|medium\\.com|linkedin\\.com)", "i");

// ---------- built-in simplifier (used when no LLM, and as fallback) ----------
const SIMPLE = {
  thermodynamics: "how heat works", "quantum mechanics": "how tiny particles behave", photosynthesis: "how plants make food",
  astrophysics: "how stars and space work", entomology: "insects", paleontology: "dinosaurs and fossils", meteorology: "how weather works",
  volcanology: "volcanoes", oceanography: "the ocean", neuroscience: "how the brain works", "plate tectonics": "how continents move",
  genetics: "how DNA works", aerodynamics: "how planes fly", horology: "how watches work", mycology: "mushrooms", botany: "plants",
  archaeology: "ancient discoveries", etymology: "where words come from", cartography: "maps", ornithology: "birds", ichthyology: "fish",
  "fluid dynamics": "how water and air flow", electromagnetism: "how magnets and electricity work", circadian: "sleep and body clocks",
};
const BROADER = { default: ["science", "how things work", "nature"] };
function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function localNormalize(q) {
  let s = q.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
  let best = null;
  for (const k of Object.keys(SIMPLE)) { const dist = levenshtein(s, k); if (dist <= Math.max(1, Math.floor(k.length / 6)) && (!best || dist < best[1])) best = [k, dist]; }
  const corrected = best ? best[0] : s;
  const simple = SIMPLE[corrected] || corrected;
  const STOP = new Set(["how", "why", "what", "works", "work", "things", "the", "and", "make", "makes", "does"]);
  const words = simple.split(" ").filter((w) => w.length > 2 && !STOP.has(w));
  const keywords = [...new Set([corrected, simple, ...words])].slice(0, 4);
  return { corrected, simple, keywords, related: keywords.slice(0, 4), safe: !isBlocked(s), broader: BROADER.default };
}

// ---------- helpers ----------
const sha = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchJSON(url, opt = {}, timeout = 60000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeout);
  try {
    const r = await fetch(url, { ...opt, signal: ac.signal });
    const text = await r.text();
    let j; try { j = JSON.parse(text); } catch { j = null; }
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status} ${url.split("?")[0]}: ${text.slice(0, 200)}`), { status: r.status });
    return j;
  } finally { clearTimeout(t); }
}
function parseJSON(s) {
  if (!s) return null;
  const m = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = m ? m[1] : s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1);
  try { return JSON.parse(body); } catch { return null; }
}
async function llm(messages, { search = false, maxTokens = 1800, model = MODEL } = {}) {
  const body = { model, messages, max_tokens: maxTokens, temperature: 0.1 };
  if (search) body.tools = [{ type: "openrouter:web_search", parameters: { max_results: 5 } }];
  if (!IS_OPENROUTER) body.response_format = { type: "json_object" };
  const j = await fetchJSON(`${LLM_BASE}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${LLM_KEY}`, "Content-Type": "application/json", ...(IS_OPENROUTER ? { "HTTP-Referer": ORIGINS[0], "X-Title": "Healthy Scroll" } : {}) },
    body: JSON.stringify(body),
  }, 90000);
  const msg = j && j.choices && j.choices[0] && j.choices[0].message;
  if (!msg) throw new Error("LLM: empty response");
  const cites = (msg.annotations || []).filter((a) => a.type === "url_citation" && a.url_citation && a.url_citation.url).map((a) => a.url_citation);
  return { text: msg.content || "", cites };
}

// ---------- Oriane REST ----------
const PLATS = { youtube: "short", tiktok: "video", instagram: "reel" };
const MIX = { youtube: 4, tiktok: 2, instagram: 2 }; // per batch of 8; TikTok/Instagram embeds are less reliable, so fewer of them
const vkey = (p, id) => `${p}:${id}`;
const filtersFor = (platform) => ({ platformType: { includes: [{ platform, type: PLATS[platform] }] }, hasTranscript: true, transcriptLanguage: { includes: ["en"] } });
async function oriane(body, params) {
  const qs = new URLSearchParams(params);
  return fetchJSON(`${ORIANE}/contents/search?${qs}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ORIANE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }, 60000);
}
async function findCandidates(keywords, exclude, platform = "youtube", limit = 30) {
  const values = keywords.slice(0, 4);
  const body = { operator: "and", filters: filtersFor(platform), queries: [{ operator: "or", filters: { transcript: { includesExactly: { values, operator: "or" } }, caption: { includesFuzzy: { values, operator: "or" } } } }] };
  const j = await oriane(body, { limit, projection: "basic", sort: "transcriptRelevance,viewsCount" });
  const seen = new Set(exclude);
  const out = [];
  for (const r of (j && j.data && j.data.results) || []) {
    if (!r.platformId || seen.has(r.platformId)) continue;
    if (JUNK.test(`${r.title || ""} ${r.caption || ""}`)) continue;
    seen.add(r.platformId);
    out.push({ platform, platformId: r.platformId, handle: r.profileHandle, name: r.profileDisplayName, title: r.title || "", caption: (r.caption || "").slice(0, 160), views: r.viewsCount });
  }
  return out;
}
// One Oriane search per related query and platform; results are interleaved and de-duplicated by platform + id.
async function findAll(queries, exclude, limit = 15) {
  const jobs = [];
  const terms = (q) => [...new Set([q, ...q.split(/\s+/).filter((w) => w.length > 3 && !WORD_STOP.has(w))])].slice(0, 4);
  for (const q of queries) for (const p of Object.keys(PLATS)) jobs.push(findCandidates(terms(q), exclude, p, limit).catch((e) => { console.warn("search", p, q, e.message); return []; }));
  const lists = await Promise.all(jobs);
  const out = [], seen = new Set();
  for (let i = 0; lists.some((l) => l[i]); i++) lists.forEach((l) => { const c = l[i]; if (c && !seen.has(vkey(c.platform, c.platformId))) { seen.add(vkey(c.platform, c.platformId)); out.push(c); } });
  return out;
}
// Take the LLM's picks per platform up to its share (plus spares), topping up from relevance-sorted candidates.
function mixPlatforms(picked, cands) {
  const out = [], used = new Set();
  for (const p of Object.keys(PLATS)) {
    const want = MIX[p] + 2;
    const mine = [...picked, ...cands].filter((c) => c.platform === p && !used.has(vkey(p, c.platformId)));
    for (const c of mine.slice(0, want)) { used.add(vkey(p, c.platformId)); out.push(c); }
  }
  return out;
}
// Interleave YouTube / TikTok / YouTube / Instagram…, honouring each platform's share; spill over only if short.
function interleave(vs, n = MAX_RESULTS) {
  const by = {}; vs.forEach((v) => (by[v.platform] ||= []).push(v));
  const order = ["youtube", "tiktok", "youtube", "instagram"], count = {}, out = [];
  for (let k = 0; out.length < n && k < n * 4; k++) {
    const p = order[k % order.length];
    if ((count[p] || 0) < MIX[p] && by[p] && by[p].length) { out.push(by[p].shift()); count[p] = (count[p] || 0) + 1; }
  }
  while (out.length < n && by.youtube && by.youtube.length) out.push(by.youtube.shift()); // only YouTube spills over its share
  return out;
}
async function fetchDetails(refs) {
  if (!refs.length) return [];
  const body = { operator: "and", filters: { platformId: { includes: refs.map((c) => ({ platform: c.platform, platformId: c.platformId })) } } };
  const j = await oriane(body, { limit: refs.length, projection: "default" });
  return (j && j.data && j.data.results) || [];
}
async function embeddable(c, raw) {
  try {
    if (c.platform === "youtube") {
      const j = await fetchJSON(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/shorts/" + c.platformId)}`, {}, 10000);
      return j && j.html ? j : null;
    }
    if (c.platform === "tiktok") {
      const j = await fetchJSON(`https://www.tiktok.com/oembed?url=${encodeURIComponent(`https://www.tiktok.com/@${c.handle || raw.profileHandle || "_"}/video/${c.platformId}`)}`, {}, 10000);
      return j && j.html ? j : null;
    }
    return raw && !raw.isPrivate ? { title: raw.title || (raw.caption || "").slice(0, 90), author_name: raw.profileDisplayName || raw.profileHandle } : null;
  } catch { return null; }
}

// ---------- query normalisation ----------
async function normalize(q) {
  const local = localNormalize(q);
  if (!LLM_KEY) return local;
  try {
    const { text } = await llm([{ role: "system", content: "You turn a user's search into a short, safe topic for educational short videos. Reply with JSON only." }, {
      role: "user", content: `Search: ${JSON.stringify(q)}
Return {"corrected": typo-fixed query, "simple": plain-English topic a 12-year-old understands (max 5 words), "keywords": 2-4 short phrases likely to be SPOKEN in a video about it (lowercase), "safe": false if it is about weapons, drugs, self-harm, sexual content, hacking, mains electrical work, gas work, car work under a vehicle, mixing chemicals, or medical treatment/dosage, else true, "broader": 3 broader beginner-friendly topics, "related": 3-4 different short search queries (2-4 words, lowercase) for closely related sub-topics someone curious about this would also enjoy, e.g. "black holes" -> ["event horizon", "how black holes form", "supermassive black hole", "spaghettification"]}` }], { maxTokens: 500 });
    const j = parseJSON(text);
    if (!j || !j.simple) return local;
    const kw = (Array.isArray(j.keywords) ? j.keywords : []).map((s) => String(s).toLowerCase().trim()).filter(Boolean).slice(0, 4);
    const base = String(j.corrected || q).toLowerCase().trim();
    const kws = [...new Set([base, ...kw, ...local.keywords])].filter(Boolean).slice(0, 4);
    const rel = [...new Set([String(j.corrected || q).toLowerCase().trim(), ...(Array.isArray(j.related) ? j.related : []).map((x) => String(x).toLowerCase().trim())])].filter((x) => x && !isBlocked(x)).slice(0, 4);
    return { corrected: String(j.corrected || q), simple: String(j.simple), keywords: kws, related: rel.length > 1 ? rel : kws, safe: j.safe !== false && local.safe, broader: (j.broader || local.broader).slice(0, 3).map(String) };
  } catch (e) { console.warn("normalize", e.message); return local; }
}
async function pickRelevant(topic, cands) {
  if (!LLM_KEY || cands.length <= 14) return cands.slice(0, 14);
  try {
    const list = cands.map((c, i) => `${i}. [${c.platform}] @${c.handle} | ${c.title} | ${c.caption.replace(/\s+/g, " ")}`).join("\n");
    const { text } = await llm([{ role: "user", content: `Topic: "${topic}". Pick up to 14 videos that are clearly about this topic (or a closely related sub-topic) and show, teach or explain something real (science, nature, history, how-to, crafts, food, relaxing visuals). Skip gaming, pranks, drama, celebrity gossip, ads, music clips, obvious reuploads and anything dangerous. Prefer original creators. Order best first.\n${list}\nReply JSON only: {"pick":[indices in best-first order]}` }], { maxTokens: 200 });
    const j = parseJSON(text);
    if (!j || !Array.isArray(j.pick)) { console.warn("pick: unparsed", text.slice(0, 300)); return cands.slice(0, 14); }
    const idx = [...new Set(j.pick.map(Number).filter((i) => cands[i]))];
    if (!idx.length) {
      const words = topic.toLowerCase().split(/\s+/).filter((w) => w.length > 3).map((w) => w.replace(/(es|s)$/, ""));
      cands.forEach((c, i) => { const t = (c.title + " " + c.caption).toLowerCase(); if (!idx.includes(i) && words.some((w) => t.includes(w))) idx.push(i); });
    }
    return idx.map((i) => cands[i]).slice(0, 14);
  } catch (e) { console.warn("pick", e.message); return cands.slice(0, 14); }
}

// ---------- per-video check: fact, breakdown, source score ----------
const TEMPLATES = {
  learn: ["The fact", "Why it happens", "Key terms"],
  fix: ["The problem", "Tools", "Parts and materials", "Steps", "Difficulty", "Time", "Common mistakes", "Safety"],
  everyday: ["Goal", "Ingredients and items", "Steps", "Tips", "Warnings"],
  hack: ["The trick", "What you need", "How to do it", "When it won't work"],
  relax: ["What you're seeing and hearing", "Materials", "How it's made"],
};
const ORDERED = new Set(["Steps", "How to do it"]);
function buildBreakdown(kind, raw) {
  const sections = TEMPLATES[kind].map((title) => {
    const v = raw && raw[title];
    const items = Array.isArray(v) ? v.map(String).map((s) => s.trim()).filter(Boolean) : null;
    const text = typeof v === "string" && v.trim() ? v.trim() : null;
    if (items && items.length) return { title, items, ...(ORDERED.has(title) ? { ordered: true } : {}) };
    return { title, text: text || NS };
  });
  return { template: kind, sections };
}
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
async function linkOpens(u) {
  try {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 8000);
    const r = await fetch(u, { redirect: "follow", signal: ac.signal, headers: { "User-Agent": "Mozilla/5.0 (HealthyScroll link check)" } });
    clearTimeout(t);
    return ![404, 410].includes(r.status) && r.status < 500;
  } catch { return false; }
}
const normUrl = (u) => String(u).replace(/#.*$/, "").replace(/([?&])utm_[^&]*&?/g, "$1").replace(/[?&]$/, "").replace(/\/$/, "");
async function tavily(query) {
  const j = await fetchJSON("https://api.tavily.com/search", {
    method: "POST",
    headers: { Authorization: `Bearer ${TAVILY_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: query.slice(0, 380), max_results: 6, search_depth: "basic", include_answer: false, exclude_domains: ["wikipedia.org", "reddit.com", "quora.com", "youtube.com", "tiktok.com", "instagram.com", "facebook.com", "x.com", "pinterest.com", "medium.com", ...FARM] }),
  }, 30000);
  return ((j && j.results) || []).filter((r) => r.url && !BANNED_SRC.test(r.url));
}
async function verifyWithSearchApi(claims, topic) {
  const results = await Promise.all(claims.map((c) => tavily(c).catch(() => [])));
  const pool = [];
  results.forEach((rs) => rs.forEach((r) => { const u = normUrl(r.url); if (!pool.some((p) => p.url === u)) pool.push({ url: u, title: (r.title || host(u)).slice(0, 90), content: String(r.content || "").slice(0, 700) }); }));
  if (!pool.length) throw new Error("search: no results");
  const { text } = await llm([{ role: "system", content: "You are a careful fact-checker. Judge claims ONLY from the numbered search results given. Reliable sources: government, science agencies, universities, peer-reviewed journals, museums, established news or reference publishers, official manufacturer/support docs. Forums, social media, wikis and video sites never count. Reply with JSON only." }, {
    role: "user", content: `Claims from a short video about "${topic}":\n${claims.map((c, i) => `${i}. ${c}`).join("\n")}\n\nSearch results:\n${pool.map((p, i) => `[${i}] ${p.title} (${host(p.url)})\n${p.content}`).join("\n\n")}\n\nStatus rules: supported = 2+ independent reliable sources or 1 primary source; partly = 1 secondary source, or true with caveats; unsupported = no reliable source in the results; contradicted = a reliable result says otherwise.\nReturn {"claims":[{"i":claim index,"status":"supported|partly|unsupported|contradicted","sources":[result numbers that back your status],"note":"short caveat or empty"}]}` }], { maxTokens: 1500, model: VERIFY_MODEL });
  const vj = parseJSON(text);
  if (!vj || !Array.isArray(vj.claims)) throw new Error("verify: bad JSON");
  vj.claims.forEach((c) => (c.sources = (c.sources || []).map((n) => pool[+n] && pool[+n].url).filter(Boolean)));
  return { vj, cites: pool.map((p) => ({ url: p.url, title: p.title })) };
}
async function webAnswers(topic, qa) {
  if (!TAVILY_KEY || !LLM_KEY || !topic) return null;
  const rs = (await Promise.all([`${topic} explained`, `${topic} how and why`].map((q) => tavily(q).catch(() => [])))).flat();
  const pool = [];
  rs.forEach((r) => { const u = normUrl(r.url); if (pool.length < 8 && !pool.some((p) => p.url === u)) pool.push({ url: u, title: (r.title || host(u)).slice(0, 90), content: String(r.content || "").slice(0, 900) }); });
  if (!pool.length) return null;
  const { text } = await llm([{ role: "system", content: "You explain topics to curious people in simple words a 12-year-old understands, using ONLY the numbered search results given. Prefer government, science agency, university, museum, journal and established publisher results. Never add facts that are not in the results. Reply with JSON only." }, {
    role: "user", content: `Topic: ${topic}\nWhat the video says: ${(qa && qa.says) || "(unknown)"}\n\nSearch results:\n${pool.map((p, i) => `[${i + 1}] ${p.title} (${host(p.url)})\n${p.content}`).join("\n\n")}\n\nAnswer each question with 1-2 short sentences that add detail beyond the video, and cite the result numbers you used. Use null when the results don't answer it.\nReturn {"what":{"text":"...","cites":[1]} or null,"when":...,"why":...,"how":...,"details":[{"text":"one extra interesting detail","cites":[2]}] (max 4)}` }], { maxTokens: 1200, model: VERIFY_MODEL });
  const x = parseJSON(text);
  if (!x) return null;
  const used = new Set();
  const fix = (a) => {
    if (!a || !a.text) return null;
    const cites = [...new Set((Array.isArray(a.cites) ? a.cites : []).map(Number))].filter((n) => n >= 1 && n <= pool.length);
    if (!cites.length) return null;
    cites.forEach((n) => used.add(n));
    return { text: String(a.text).slice(0, 400), cites };
  };
  const answers = Object.fromEntries(["what", "when", "why", "how"].map((k) => [k, fix(x[k])]));
  const details = (Array.isArray(x.details) ? x.details : []).map(fix).filter(Boolean).slice(0, 4);
  if (!details.length && !Object.values(answers).some(Boolean)) return null;
  return { answers, details, sources: pool.map((p, i) => ({ n: i + 1, name: p.title, url: p.url })).filter((p) => used.has(p.n)) };
}
async function verifyClaims(claims, topic) {
  if (TAVILY_KEY) return finishVerify(claims, await verifyWithSearchApi(claims, topic));
  if (!IS_OPENROUTER) throw new Error("verify: no web search configured (set TAVILY_API_KEY)");
  // Source check: only URLs returned by the web-search tool are allowed.
  const { text: vt, cites } = await llm([{ role: "system", content: "You are a careful fact-checker. Use web search. Only count reliable sources: government, science agencies, universities, peer-reviewed journals, museums, established news or reference publishers, official manufacturer/support docs. Wikipedia, social media, forums and video sites never count. Reply with JSON only." }, {
    role: "user", content: `Check each claim from a short video about "${topic}". Search for each claim separately.
${claims.map((c, i) => `${i}. ${c}`).join("\n")}
Status rules: supported = 2+ independent reliable sources or 1 primary source; partly = 1 secondary source, or true with caveats; unsupported = no reliable source found; contradicted = a reliable source says otherwise.
Return {"claims":[{"i":index,"status":"supported|partly|unsupported|contradicted","sources":[exact URLs from your search results],"note":"short caveat or empty"}]}` }], { search: true, maxTokens: 1200, model: VERIFY_MODEL });
  return finishVerify(claims, { vj: parseJSON(vt), cites });
}
async function finishVerify(claims, { vj, cites }) {
  if (!vj || !Array.isArray(vj.claims) || !cites.length) throw new Error("verify: no JSON or no search results");
  const allowed = new Map();
  cites.forEach((c) => { if (!BANNED_SRC.test(c.url)) allowed.set(normUrl(c.url), (c.title || host(c.url)).slice(0, 90)); });
  const openCache = {};
  const out = [];
  for (let i = 0; i < claims.length; i++) {
    const r = vj.claims.find((c) => +c.i === i) || {};
    let status = ["supported", "partly", "unsupported", "contradicted"].includes(r.status) ? r.status : "unsupported";
    const srcs = [];
    for (const u0 of r.sources || []) {
      const u = normUrl(u0);
      if (!allowed.has(u) || srcs.some((s) => s.url === u)) continue;
      if (!(u in openCache)) openCache[u] = await linkOpens(u);
      if (openCache[u]) srcs.push({ name: allowed.get(u), url: u });
    }
    if ((status === "supported" || status === "partly" || status === "contradicted") && !srcs.length) status = "unsupported";
    if (status === "supported" && srcs.length === 1 && new Set(srcs.map((s) => host(s.url))).size < 2 && !/\.(gov|edu|int)\b|nasa|noaa|nih|who\.int|nature\.com|science\.org/.test(srcs[0].url)) status = "partly";
    out.push({ text: claims[i], status, sources: srcs.slice(0, 3), note: String(r.note || "").slice(0, 200) });
  }
  return out;
}
const cleanQA = (q) => (q && typeof q === "object" ? Object.fromEntries(["what", "when", "why", "how", "says"].map((k) => [k, String(q[k] || "Not shown in video").slice(0, 300)])) : null);
async function checkVideo(v, raw, topic) {
  const media = (raw.media || [])[0] || {};
  const transcript = (media.transcript || "").slice(0, 6000);
  const onscreen = (media.onScreenText || []).map((t) => (typeof t === "string" ? t : t.text || "")).filter(Boolean).join(" | ").slice(0, 1500);
  const tpl = Object.entries(TEMPLATES).map(([k, t]) => `${k}: ${t.join(" / ")}`).join("\n");
  const { text } = await llm([{ role: "system", content: "You summarise short videos strictly from their transcript and on-screen text. Never invent tools, parts, measurements, steps or facts. If something is not in the transcript/on-screen text, write exactly \"Not shown in video\". Reply with JSON only." }, {
    role: "user", content: `Topic searched: ${topic}
Title: ${raw.title || ""}
Caption: ${(raw.caption || "").slice(0, 400)}
On-screen text: ${onscreen || "(none)"}
Transcript: ${transcript}

Choose kind: learn (explains how the world works), fix (repair/build/restore), everyday (cooking, cleaning, daily skills, gardening), hack (a single trick), relax (ASMR / satisfying, no teaching).
Section titles per kind:
${tpl}
Return {"relevant": is it about the topic, "unsafe": true if it shows mains electrical, gas, car work under a vehicle, chemical mixing, weapons or medical treatment, "kind": ..., "fact": one short interesting factual sentence the video states (null for relax), "claims": the main checkable factual claims the video makes, each a self-contained sentence (max 5, first one = the fact; [] for relax), "summary": one sentence describing the video, "qa": {"what": what this is, "when": when or where it happens, "why": why it happens or matters, "how": how it works or is done, "says": what the video says} (each 1 short sentence in simple words a 12-year-old understands; write "Not shown in video" when the video and common knowledge don't say; never invent), "sections": {"<section title>": string or array of strings}}` }], { maxTokens: 1900 });
  const x = parseJSON(text);
  if (!x || !TEMPLATES[x.kind]) throw new Error("extract: bad JSON");
  if (x.unsafe || x.relevant === false) return { status: "hidden", reason: x.unsafe ? "unsafe" : "off-topic" };
  const breakdown = buildBreakdown(x.kind, x.sections);
  const claims = (Array.isArray(x.claims) ? x.claims : []).map(String).filter(Boolean).slice(0, 6);
  if (x.kind === "relax" || !claims.length) {
    return { status: "done", qa: cleanQA(x.qa), summary: String(x.summary || raw.title || ""), breakdown, score: { value: null, checked: TODAY(), claims: [] } };
  }
  let out;
  try { out = await verifyClaims(claims, topic); }
  catch (e) { console.warn("verify", v.embedId, e.message); return { status: "unchecked", qa: cleanQA(x.qa), summary: String(x.summary || raw.title || ""), breakdown }; }
  const sup = out.filter((c) => c.status === "supported").length, part = out.filter((c) => c.status === "partly").length;
  const value = Math.round(((sup + 0.5 * part) / out.length) * 100);
  if (out.some((c) => c.status === "contradicted")) return { status: "hidden", reason: "contradicted" };
  if (value < 75) return { status: "hidden", reason: `score ${value}` };
  const fc = out.find((c) => c.status === "supported" && c.sources.length) || out.find((c) => c.sources.length);
  const fact = fc ? { id: "xf:" + sha(fc.text.toLowerCase()), text: fc.text, source_url: fc.sources[0].url, source_name: fc.sources[0].name } : null;
  if (x.kind === "learn") {
    const all = []; out.forEach((c) => c.sources.forEach((s) => all.some((a) => a.url === s.url) || all.push(s)));
    breakdown.sections.push({ title: "Sources", items: all.map((s) => ({ text: s.name, src: s })) });
  }
  return { status: "done", qa: cleanQA(x.qa), fact, breakdown, score: { value, checked: TODAY(), claims: out } };
}

// ---------- state: cache, limits, jobs ----------
// Shared store: Upstash Redis (REST) when configured, so the library survives Render restarts; otherwise a local file.
const store = {
  kind: UPSTASH_URL && UPSTASH_TOKEN ? "upstash" : "file",
  async cmd(...cmds) {
    const r = await fetch(`${UPSTASH_URL}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${UPSTASH_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds) });
    if (!r.ok) throw new Error(`upstash ${r.status}`);
    return (await r.json()).map((x) => x.result);
  },
  async loadHash(name) {
    if (store.kind !== "upstash") return null;
    const [flat] = await store.cmd(["HGETALL", name]);
    const o = {};
    for (let i = 0; i + 1 < (flat || []).length; i += 2) { try { o[flat[i]] = JSON.parse(flat[i + 1]); } catch {} }
    return o;
  },
  dirty: new Map(),
  put(name, field, value) { store.dirty.set(`${name}\u0000${field}`, value); store.flushSoon(); },
  timer: null,
  flushSoon() { if (!store.timer) store.timer = setTimeout(store.flush, 1500); },
  async flush() {
    store.timer = null;
    if (store.kind !== "upstash") { fs.writeFile(CACHE_FILE, JSON.stringify({ cache, library, usage }), () => {}); store.dirty.clear(); return; }
    const batch = [...store.dirty.entries()]; store.dirty.clear();
    if (!batch.length) return;
    try { await store.cmd(...batch.map(([k, v]) => { const [n, f] = k.split("\u0000"); return ["HSET", n, f, JSON.stringify(v)]; })); }
    catch (e) { console.warn("store", e.message); batch.forEach(([k, v]) => store.dirty.has(k) || store.dirty.set(k, v)); store.flushSoon(); }
  },
};
let cache = {}, library = {};
const saveCache = (key) => store.put("hs:topics", key, cache[key]);
const libPut = (v) => { library[vkey(v.platform, v.embedId)] = v; store.put("hs:lib", vkey(v.platform, v.embedId), v); };
async function loadStore() {
  try {
    if (store.kind === "upstash") {
      cache = (await store.loadHash("hs:topics")) || {};
      library = (await store.loadHash("hs:lib")) || {};
      const u = (await store.loadHash("hs:usage")) || {};
      if (u.state && u.state.day === TODAY()) Object.assign(usage, u.state);
    } else {
      const j = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
      if (j.library) { cache = j.cache || {}; library = j.library || {}; if (j.usage && j.usage.day === TODAY()) Object.assign(usage, j.usage); } else cache = j;
    }
  } catch (e) { if (e.code !== "ENOENT") console.warn("store load", e.message); }
  console.log(`store: ${store.kind}, ${Object.keys(library).length} library videos, ${Object.keys(cache).length} topics`);
}
const WORD_STOP = new Set(["how", "why", "what", "works", "work", "things", "the", "and", "make", "makes", "does", "are", "for", "with", "from", "this", "that", "into", "your"]);
const stem = (w) => w.replace(/(ies)$/, "y").replace(/(es|s)$/, "");
const wordsOf = (t) => String(t || "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !WORD_STOP.has(w)).map(stem);
// Search the shared library first: passed videos whose topic, title, summary or fact match the query words.
function libSearch(n, ex, limit) {
  const terms = [...new Set([n.simple, ...(n.related || [])].flatMap(wordsOf))];
  const main = new Set(wordsOf(n.simple));
  if (!terms.length) return [];
  const hits = [];
  for (const v of Object.values(library)) {
    if (!v || v.status !== "done" || ex.has(v.embedId)) continue;
    const hay = new Set(wordsOf(`${(v.topics || []).join(" ")} ${v.title} ${v.summary || ""} ${(v.fact && v.fact.text) || ""}`));
    const mainHit = [...main].filter((w) => hay.has(w)).length;
    const score = terms.filter((w) => hay.has(w)).length + 2 * mainHit + ((v.topics || []).includes(n.simple.toLowerCase()) ? 5 : 0);
    if (mainHit && (mainHit === main.size || score >= 4)) hits.push([score, v]);
  }
  return hits.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, v]) => ({ ...v, interest: n.simple }));
}
const usage = { day: TODAY(), total: {}, users: {} };
const saveUsage = () => store.put("hs:usage", "state", usage);
const LIMITS = {
  ex: { user: USER_DAILY, global: GLOBAL_DAILY, all: "Explore has reached today's limit for everyone. Try again tomorrow.", mine: `You've explored ${USER_DAILY} new topics today. Saved topics still work. Try again tomorrow.` },
  bd: { user: 60, global: 400, all: "Breakdowns have reached today's limit for everyone. Try again tomorrow.", mine: "You've opened 60 new breakdowns today. Try again tomorrow." },
  more: { user: MORE_USER_DAILY, global: MORE_GLOBAL_DAILY, all: "Load more has reached today's limit for everyone. Try again tomorrow.", mine: `You've loaded more videos ${MORE_USER_DAILY} times today. Try again tomorrow.` },
  fc: { user: FC_USER_DAILY, global: FC_GLOBAL_DAILY, all: "Fact check has reached today's limit for everyone. Try again tomorrow.", mine: `You've used your ${FC_USER_DAILY} fact checks for today. Try again tomorrow.` },
};
function takeQuota(uid, ip, kind = "ex") {
  if (usage.day !== TODAY()) Object.assign(usage, { day: TODAY(), total: {}, users: {} });
  const L = LIMITS[kind], ku = `${kind}:${uid}`, ki = `${kind}:ip:${ip}`;
  const u = usage.users[ku] || 0, i = usage.users[ki] || 0;
  if ((usage.total[kind] || 0) >= L.global) return { ok: false, message: L.all };
  if (u >= L.user || i >= L.user * 3) return { ok: false, message: L.mine };
  usage.total[kind] = (usage.total[kind] || 0) + 1; usage.users[ku] = u + 1; usage.users[ki] = i + 1;
  saveUsage();
  return { ok: true, remaining: L.user - u - 1 };
}
const remaining = (uid, kind = "ex") => (usage.day === TODAY() ? LIMITS[kind].user - (usage.users[`${kind}:${uid}`] || 0) : LIMITS[kind].user);
const jobs = new Map();
const publicVideos = (job) => job.videos.filter((v) => v.status !== "hidden");

async function runJob(job, details) {
  for (const v of job.videos) {
    if (v.status !== "checking" && v.status !== "unchecked") continue;
    const raw = details[vkey(v.platform, v.embedId)];
    if (!LLM_KEY) { v.status = "unchecked"; v.summary = raw.title || ""; continue; }
    try {
      Object.assign(v, await checkVideo(v, raw, job.query.simple));
    } catch (e) {
      console.warn("check", v.embedId, e.message);
      v.status = "unchecked";
      v.summary = raw.title || "";
    }
    if (v.status === "hidden") console.log("hidden", v.embedId, v.reason);
    if (v.status === "done" || v.status === "hidden") libPut({ ...v, topics: [job.key], checkedAt: Date.now() });
  }
  job.done = true;
  if (!job.more && publicVideos(job).length) { cache[job.key] = { at: Date.now(), query: job.query, broader: job.broader, videos: publicVideos(job) }; saveCache(job.key); }
  setTimeout(() => jobs.delete(job.id), 3600e3);
}

async function explore({ q, uid, exclude, more, exact }, ip) {
  q = String(q || "").trim().slice(0, 80);
  if (q.length < 2) return [400, { error: "Type a topic first." }];
  if (isBlocked(q)) return [200, { blocked: true, message: "That topic isn't available here. Try something to learn, make or relax with." }];
  const ex = new Set((Array.isArray(exclude) ? exclude : []).map(String).slice(0, 2000));
  const n = await normalize(q);
  if (exact) { n.corrected = q; n.simple = q; n.keywords = [...new Set([q.toLowerCase(), ...n.keywords])].slice(0, 4); }
  if (!n.safe) return [200, { blocked: true, message: "That topic isn't available here. Try something to learn, make or relax with.", query: { original: q, corrected: n.corrected, simple: n.simple } }];
  const key = n.simple.toLowerCase();
  const query = { original: q, corrected: n.corrected, simple: n.simple };
  const hit = cache[key];
  if (!more && hit && Date.now() - hit.at < CACHE_TTL) {
    const vids = hit.videos.filter((v) => !ex.has(v.embedId));
    if (vids.length) return [200, { query, broader: hit.broader, videos: vids, done: true, cached: true, remaining: remaining(uid) }];
  }
  const fromLib = libSearch(n, ex, MAX_RESULTS);
  if (fromLib.length >= MAX_RESULTS) return [200, { query, broader: n.broader, videos: fromLib, done: true, library: true, remaining: remaining(uid, more ? "more" : "ex") }];
  const quota = takeQuota(uid, ip, more ? "more" : "ex");
  if (!quota.ok) {
    if (fromLib.length) return [200, { query, broader: n.broader, videos: fromLib, done: true, library: true, remaining: 0, message: quota.message }];
    return [429, { error: "limit", message: quota.message, query }];
  }
  fromLib.forEach((v) => ex.add(v.embedId));
  Object.values(library).forEach((v) => v.status === "hidden" && ex.add(v.embedId));
  const cands = await findAll(n.related || n.keywords, ex, more ? 25 : 15);
  const picked = mixPlatforms(await pickRelevant(n.simple, cands), cands);
  const details = {};
  (await fetchDetails(picked)).forEach((r) => (details[vkey(r.platform, r.platformId)] = r));
  console.log(`explore "${q}" -> "${n.simple}" queries=${JSON.stringify(n.related)} library=${fromLib.length} candidates=${cands.length} picked=${picked.map((c) => c.platform[0]).join("")} details=${Object.keys(details).length}`);
  const videos = [];
  for (const c of picked) {
    const known = library[vkey(c.platform, c.platformId)];
    if (known) { if (known.status === "done") videos.push({ ...known, interest: n.simple }); continue; }
    const raw = details[vkey(c.platform, c.platformId)];
    const tr = raw && raw.media && raw.media[0] && raw.media[0].transcript;
    if (!tr || tr.length < 80) continue;
    const em = await embeddable(c, raw);
    if (!em) continue;
    videos.push({ id: `x:${c.platform}:${c.platformId}`, platform: c.platform, embedId: c.platformId, url: CANON[c.platform](raw, c.platformId), creator: em.author_name || raw.profileDisplayName || c.handle, title: em.title || raw.title || (raw.caption || "").slice(0, 90), interest: n.simple, status: LLM_KEY ? "checking" : "unchecked" });
  }
  videos.splice(0, videos.length, ...interleave(videos, MAX_RESULTS - fromLib.length));
  videos.unshift(...fromLib);
  const job = { id: crypto.randomUUID(), key, more: !!more, query, broader: n.broader, videos, done: false };
  jobs.set(job.id, job);
  runJob(job, details).catch((e) => { console.error("job", e); job.done = true; });
  return [200, { jobId: job.id, query, broader: n.broader, videos: publicVideos(job), done: false, cached: false, remaining: quota.remaining, llm: !!LLM_KEY }];
}


// ---------- Fact check a pasted/shared link ----------
function parseLink(u) {
  let url;
  try { url = new URL(String(u).trim()); } catch { return null; }
  const h = url.hostname.toLowerCase().replace(/^(www|m|vm|vt)\./, "");
  let m;
  if (h === "youtube.com" || h === "music.youtube.com") {
    if ((m = url.pathname.match(/^\/(shorts|live|embed)\/([\w-]{11})/))) return { platform: "youtube", id: m[2] };
    const v = url.searchParams.get("v");
    if (v && /^[\w-]{11}$/.test(v)) return { platform: "youtube", id: v };
  }
  if (h === "youtu.be" && (m = url.pathname.match(/^\/([\w-]{11})/))) return { platform: "youtube", id: m[1] };
  if (h === "tiktok.com") {
    if ((m = url.pathname.match(/\/(?:video|photo|v)\/(\d{8,25})/))) return { platform: "tiktok", id: m[1] };
    return { platform: "tiktok", short: url.href };
  }
  if (h === "instagram.com" && /^\/share\//.test(url.pathname)) return { platform: "instagram", short: url.href };
  if (h === "instagram.com" && (m = url.pathname.match(/^\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]{5,})/))) return { platform: "instagram", id: m[1] };
  return null;
}
async function resolveShort(u) {
  const plat = /instagram/.test(u) ? "instagram" : "tiktok";
  for (const ua of ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1", "facebookexternalhit/1.1"]) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 10000);
    try {
      const r = await fetch(u, { redirect: "follow", signal: ac.signal, headers: { "User-Agent": ua } });
      const got = parseLink(r.url);
      if (got && got.id) return got;
      const html = (await r.text()).slice(0, 400000);
      const m = plat === "tiktok" ? html.match(/\/video\/(\d{15,25})/) : html.match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]{6,})/);
      if (m) return { platform: plat, id: m[1] };
    } catch (e) { console.warn("resolve", e.message); }
    finally { clearTimeout(t); }
  }
  return { platform: plat, unresolved: true };
}
const rows = (j) => (j && j.data && (j.data.results || j.data.contents || (Array.isArray(j.data) ? j.data : null))) || [];
async function getContent(ref) {
  const target = { platformId: { includes: [{ platform: ref.platform, platformId: ref.id }] } };
  const hasText = (r) => r && r.media && r.media[0] && (r.media[0].transcript || "").length > 40;
  let r = rows(await oriane({ operator: "and", filters: target }, { limit: 1, projection: "default" }))[0];
  if (hasText(r)) return r;
  try {
    const a = await fetchJSON(`${ORIANE}/contents/acquire?limit=1&projection=default`, { method: "POST", headers: { Authorization: `Bearer ${ORIANE_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ filters: target }) }, 90000);
    r = rows(a)[0] || r;
  } catch (e) { console.warn("acquire", e.message); }
  return r || null;
}
const CANON = { youtube: (r, id) => `https://www.youtube.com/shorts/${id}`, tiktok: (r, id) => `https://www.tiktok.com/@${r.profileHandle || "_"}/video/${id}`, instagram: (r, id) => `https://www.instagram.com/reel/${id}/` };
function verdictOf(claims, value) {
  if (!claims.length) return { label: "No factual claims", tone: "none" };
  if (claims.some((c) => c.status === "contradicted")) return { label: "Contains false claims", tone: "bad" };
  if (value >= 75) return { label: "Mostly factual", tone: "good" };
  if (value >= 50) return { label: "Mixed", tone: "mid" };
  return { label: "Mostly unverified", tone: "bad" };
}
async function factCheck({ url, uid, purpose }, ip) {
  const qk = purpose === "bd" ? "bd" : "fc";
  let ref = parseLink(url);
  if (ref && ref.short) ref = await resolveShort(ref.short).catch(() => null);
  if (ref && ref.unresolved) return [400, { error: `We couldn't open that ${ref.platform === "tiktok" ? "TikTok" : "Instagram"} share link. Open the video, tap Share → Copy link, or copy the full link from a browser, and paste it again.` }];
  if (!ref || !ref.id) return [400, { error: "Paste a link to a YouTube, TikTok or Instagram video." }];
  const key = `fc:${ref.platform}:${ref.id}`;
  const hit = cache[key];
  if (hit && hit.result.basis !== "caption" && Date.now() - hit.at < CACHE_TTL) return [200, { ...hit.result, cached: true, remaining: remaining(uid, qk) }];
  if (!LLM_KEY) return [503, { error: "Fact check isn't configured yet." }];
  const quota = takeQuota(uid, ip, qk);
  if (!quota.ok) return [429, { error: "limit", message: quota.message }];
  const raw = await getContent(ref);
  if (!raw) return [404, { error: "We couldn't open that video. It may be private, deleted or too new." }];
  const media = (raw.media || [])[0] || {};
  const transcript = (media.transcript || "").slice(0, 7000);
  const onscreen = (media.onScreenText || []).map((t) => (typeof t === "string" ? t : t.text || "")).filter(Boolean).join(" | ").slice(0, 1500);
  const base = { platform: ref.platform, id: ref.id, url: CANON[ref.platform](raw, ref.id), title: raw.title || (raw.caption || "").slice(0, 90), creator: raw.profileDisplayName || raw.profileHandle || "", handle: raw.profileHandle || "", checked: TODAY(), basis: "transcript" };
  if (transcript.trim().length < 40) return [200, { ...base, basis: "none", summary: String(raw.caption || "").slice(0, 200), verdict: { label: "Can't be fact-checked", tone: "none" }, score: { value: null, checked: TODAY(), claims: [] }, note: "This video has no speech we could transcribe, so its claims can't be checked. We only fact-check what a video actually says.", remaining: quota.remaining }];
  const { text } = await llm([{ role: "system", content: "You list the factual claims a short social video makes, strictly from its transcript, caption and on-screen text. Never add claims that are not there. Reply with JSON only." }, {
    role: "user", content: `Title: ${raw.title || ""}\nCaption: ${(raw.caption || "").slice(0, 800)}\nOn-screen text: ${onscreen || "(none)"}\nTranscript: ${transcript || "(none)"}\n\nReturn {"topic": 2-5 word topic, "summary": one neutral sentence on what the video says, "qa": {"what": what this is, "when": when or where it happens, "why": why it happens or matters, "how": how it works or is done, "says": what the video says} (each 1 short sentence in simple words a 12-year-old understands; write "Not shown in video" when the video and common knowledge don't say; never invent), "claims": up to 6 checkable factual claims, each a self-contained sentence (skip opinions, jokes, promos and personal stories; [] if none)}` }], { maxTokens: 1300 });
  const x = parseJSON(text) || {};
  const claims = (Array.isArray(x.claims) ? x.claims : []).map(String).filter(Boolean).slice(0, 6);
  const webP = webAnswers(String(x.topic || base.title || ""), x.qa).catch((e) => { console.warn("web", e.message); return null; });
  let out = [];
  if (claims.length) {
    try { out = await verifyClaims(claims, String(x.topic || base.title)); }
    catch (e) {
      console.warn("fc verify", e.message);
      return [200, { ...base, topic: String(x.topic || ""), summary: String(x.summary || ""), qa: cleanQA(x.qa), web: await webP, verdict: { label: "Not fact-checked", tone: "none" }, score: { value: null, checked: TODAY(), claims: claims.map((text) => ({ text, status: "unchecked", sources: [], note: "" })) }, note: "We listed the claims but couldn't check them against sources right now.", uncached: true, remaining: quota.remaining }];
    }
  }
  const sup = out.filter((c) => c.status === "supported").length, part = out.filter((c) => c.status === "partly").length;
  const value = out.length ? Math.round(((sup + 0.5 * part) / out.length) * 100) : null;
  const result = { ...base, topic: String(x.topic || ""), summary: String(x.summary || ""), qa: cleanQA(x.qa), web: await webP, verdict: verdictOf(out, value), score: { value, checked: TODAY(), claims: out } };
  cache[key] = { at: Date.now(), result }; saveCache();
  return [200, { ...result, remaining: quota.remaining }];
}

// ---------- HTTP ----------
function send(res, code, obj, origin) {
  const h = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (origin) Object.assign(h, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
  res.writeHead(code, h);
  res.end(JSON.stringify(obj));
}
const server = http.createServer(async (req, res) => {
  const origin = (req.headers.origin || "").replace(/\/$/, "");
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/" || url.pathname === "/healthz") return send(res, 200, { ok: true, oriane: !!ORIANE_KEY, llm: !!LLM_KEY, model: LLM_KEY ? MODEL : null, search: TAVILY_KEY ? "tavily" : IS_OPENROUTER && LLM_KEY ? "openrouter" : "none", storage: store.kind, library: Object.keys(library).length });
  if (!ORIGINS.includes(origin)) return send(res, 403, { error: "Origin not allowed" });
  if (req.method === "OPTIONS") return send(res, 204, {}, origin);
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  try {
    if (req.method === "GET" && url.pathname === "/health") return send(res, 200, { ok: true, llm: !!LLM_KEY, oriane: !!ORIANE_KEY }, origin);
    if (req.method === "GET" && url.pathname.startsWith("/explore/")) {
      const job = jobs.get(url.pathname.slice(9));
      if (!job) return send(res, 404, { error: "Search expired. Try again." }, origin);
      return send(res, 200, { videos: publicVideos(job), done: job.done }, origin);
    }
    if (req.method === "POST" && url.pathname === "/factcheck") {
      let body = "";
      for await (const c of req) { body += c; if (body.length > 8e3) return send(res, 413, { error: "Too large" }, origin); }
      let data; try { data = JSON.parse(body || "{}"); } catch { return send(res, 400, { error: "Bad JSON" }, origin); }
      if (!ORIANE_KEY) return send(res, 503, { error: "Fact check isn't configured yet." }, origin);
      const [code, obj] = await factCheck({ url: data.url, uid: String(data.uid || ip).slice(0, 64), purpose: data.purpose }, ip);
      return send(res, code, obj, origin);
    }
    if (req.method === "POST" && url.pathname === "/explore") {
      let body = "";
      for await (const c of req) { body += c; if (body.length > 64e3) return send(res, 413, { error: "Too large" }, origin); }
      let data; try { data = JSON.parse(body || "{}"); } catch { return send(res, 400, { error: "Bad JSON" }, origin); }
      const uid = String(data.uid || ip).slice(0, 64);
      if (!ORIANE_KEY) return send(res, 503, { error: "Explore isn't configured yet." }, origin);
      const [code, obj] = await explore({ ...data, uid }, ip);
      return send(res, code, obj, origin);
    }
    send(res, 404, { error: "Not found" }, origin);
  } catch (e) {
    console.error(e);
    send(res, 502, { error: "Search failed. Try again in a moment." }, origin);
  }
});
if (require.main === module) loadStore().then(() => server.listen(PORT, () => console.log(`explore server on :${PORT}, origins ${ORIGINS.join(", ")}, llm ${LLM_KEY ? `${MODEL} @ ${LLM_BASE}` : "off"}, search ${TAVILY_KEY ? "tavily" : IS_OPENROUTER ? "openrouter" : "none"}`)));
module.exports = { localNormalize, isBlocked, buildBreakdown, parseLink, server };
