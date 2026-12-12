(() => {
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const GROUPS = [
    { key: "learn", label: "Learn", sub: "How the world works" },
    { key: "fix", label: "Fix & build", sub: "Repairs, makes and restorations" },
    { key: "everyday", label: "Everyday", sub: "Food, home and daily skills" },
    { key: "relax", label: "Relax", sub: "Sounds and satisfying visuals" },
  ];
  const INTERESTS = [
    { key: "space", group: "learn", label: "Space", ico: I('<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/>') },
    { key: "animals", group: "learn", label: "Animals", ico: I('<circle cx="6" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="14" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5-2 3-4 3-4 0-4-3z"/>') },
    { key: "history", group: "learn", label: "History", ico: I('<path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2 10l10-6 10 6z"/>') },
    { key: "science", group: "learn", label: "Science", ico: I('<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>') },
    { key: "body", group: "learn", label: "Human body", ico: I('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/><path d="M7.5 12h2.5l1-2 2 4 1-2h2.5"/>') },
    { key: "psychology", group: "learn", label: "Psychology", ico: I('<path d="M9 21v-3.5A7 7 0 1 1 18 11l1.5 3H18v2.5a1.5 1.5 0 0 1-1.5 1.5H14v3"/><path d="M10 9.5a2 2 0 1 1 3 1.7V12"/>') },
    { key: "technology", group: "learn", label: "Technology", ico: I('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>') },
    { key: "geography", group: "learn", label: "Geography", ico: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>') },
    { key: "art", group: "learn", label: "Art & architecture", ico: I('<path d="M3 21h18M4.5 21V10.5L12 5l7.5 5.5V21M9.5 21v-5.5h5V21"/>') },
    { key: "mechanic", group: "fix", label: "Mechanic", ico: I('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>') },
    { key: "homerepair", group: "fix", label: "Home repair", ico: I('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>') },
    { key: "techfix", group: "fix", label: "Tech fixes", ico: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>') },
    { key: "diy", group: "fix", label: "DIY & crafts", ico: I('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>') },
    { key: "restoration", group: "fix", label: "Restoration", ico: I('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>') },
    { key: "food", group: "everyday", label: "Cooking & food", ico: I('<path d="M6 3v7a2 2 0 0 0 2 2v9M4 3v5M8 3v5M18 21V3c-2.2 1-3.5 4-3.5 8H18"/>') },
    { key: "cleaning", group: "everyday", label: "Cleaning", ico: I('<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>') },
    { key: "lifehacks", group: "everyday", label: "Life hacks", ico: I('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>') },
    { key: "dailyskills", group: "everyday", label: "Daily skills", ico: I('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>') },
    { key: "gardening", group: "everyday", label: "Gardening", ico: I('<path d="M12 21V11"/><path d="M12 11C12 6 8 4 4 4c0 4 2 8 8 7zM12 13c0-4 3-6 8-6 0 4-3 7-8 6z"/>') },
    { key: "asmr", group: "relax", label: "ASMR", ico: I('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>') },
    { key: "satisfying", group: "relax", label: "Oddly satisfying", ico: I('<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>') },
  ];
  const LABEL = Object.fromEntries(INTERESTS.map((i) => [i.key, i.label]));
  const TPL = {
    learn: "Learn breakdown", fix: "Fix & build breakdown", everyday: "Everyday breakdown", hack: "Life hack breakdown", relax: "Relax breakdown",
  };
  const LS = { videos: "hs_seen_videos", facts: "hs_seen_facts", interests: "hs_interests", likes: "hs_likes", history: "hs_history", topics: "hs_topics", uid: "hs_uid", checks: "hs_checks" };
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/></svg>';
  const CLOCK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

  const $ = (id) => document.getElementById(id);
  const loadArr = (k) => { try { const a = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(a) ? a : []; } catch { return []; } };
  const saveArr = (k, a) => localStorage.setItem(k, JSON.stringify(a));
  const load = (k) => new Set(loadArr(k));
  const save = (k, set) => saveArr(k, [...set]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let ALL = [], BYID = {};
  let selected = new Set(loadArr(LS.interests));
  let queue = [], current = -1, feedBuilt = false, muted = true, tab = null;

  // ---------- likes & history (separate from seen state) ----------
  const likes = () => loadArr(LS.likes).filter((x) => x && BYID[x.id]);
  const isLiked = (id) => loadArr(LS.likes).some((x) => x && x.id === id);
  function toggleLike(id) {
    const a = loadArr(LS.likes).filter((x) => x && x.id !== id);
    const on = !isLiked(id);
    if (on) a.unshift({ id, t: Date.now() });
    saveArr(LS.likes, a);
    return on;
  }
  function addHistory(id) {
    const a = loadArr(LS.history).filter((x) => x && x.id !== id);
    a.unshift({ id, t: Date.now() });
    saveArr(LS.history, a.slice(0, 500));
  }
  function likeBtn(v) {
    const on = isLiked(v.id);
    return `<button class="like" data-id="${esc(v.id)}" aria-pressed="${on}" aria-label="Like">${HEART}<span>${on ? "Liked" : "Like"}</span></button>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".like");
    if (!b) return;
    const on = toggleLike(b.dataset.id);
    document.querySelectorAll(`.like[data-id="${CSS.escape(b.dataset.id)}"]`).forEach((x) => {
      x.setAttribute("aria-pressed", on);
      x.querySelector("span").textContent = on ? "Liked" : "Like";
    });
    if (tab === "liked" && $("playerScreen").hidden) renderLiked();
  });

  const headline = (v) => (v.fact ? v.fact.text : v.summary || v.title || "");
  function unseen() {
    const sv = load(LS.videos), sf = load(LS.facts);
    return ALL.filter((v) => !sv.has(v.id) && !(v.fact && sf.has(v.fact.id)));
  }

  // ---------- navigation ----------
  const SCREEN = { feed: "feedScreen", topics: "topicsScreen", liked: "likedScreen", history: "historyScreen", settings: "settingsScreen", explore: "exploreScreen", mytopics: "mytopicsScreen", factcheck: "factScreen" };
  function go(t) {
    closeDetail(false);
    closePlayer();
    closeExFeed();
    if (t === "feed" && !feedBuilt) {
      if (selected.size === 0) t = "topics";
      else buildFeed();
    }
    if (tab === "feed" && t !== "feed") pauseAll();
    tab = t;
    Object.entries(SCREEN).forEach(([k, id]) => ($(id).hidden = k !== t));
    const navKey = ["liked", "history", "mytopics"].includes(t) ? "liked" : t === "topics" ? "feed" : t;
    document.querySelectorAll("#nav button").forEach((b) => (b.dataset.go === navKey ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    document.querySelectorAll("[data-seg]").forEach((b) => b.setAttribute("aria-selected", b.dataset.seg === t));
    if (t === "topics") renderPicker();
    if (t === "liked") renderLiked();
    if (t === "history") renderHistory();
    if (t === "explore") renderExplore();
    if (t === "mytopics") renderTopics();
    if (t === "factcheck") renderFactCheck();
    if (t === "feed") { const s = slideEl(current); s && s.querySelector("iframe") && play(s); }
    if (installPending && !videoOnScreen()) { installPending = false; setTimeout(() => installSheet(false), 400); }
  }
  document.querySelectorAll("#nav button").forEach((b) => (b.onclick = () => go(b.dataset.go)));
  document.querySelectorAll("[data-seg]").forEach((b) => (b.onclick = () => go(b.dataset.seg)));

  const MOBILE = matchMedia("(max-width:899px)");
  const isField = (el) => el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !["button", "checkbox", "radio"].includes(el.type)));
  document.addEventListener("focusin", (e) => { if (MOBILE.matches && isField(e.target)) document.body.classList.add("kb"); });
  document.addEventListener("focusout", () => setTimeout(() => { if (!isField(document.activeElement)) document.body.classList.remove("kb"); }, 50));

  // ---------- topics (grouped) ----------
  const present = () => INTERESTS.filter((i) => ALL.some((v) => v.interest === i.key));
  function renderPicker() {
    const avail = unseen();
    const cats = present();
    $("chips").innerHTML = GROUPS.map((g) => {
      const items = cats.filter((i) => i.group === g.key);
      if (!items.length) return "";
      const all = items.every((i) => selected.has(i.key));
      return `<section class="gblock"><div class="ghead"><div><h3>${g.label}</h3><p>${g.sub}</p></div>
        <button class="link-btn" data-g="${g.key}">${all ? "Clear" : "Select all"}</button></div>
        <div class="topics">${items.map((i) => {
          const n = avail.filter((v) => v.interest === i.key).length;
          return `<button class="chip" data-k="${i.key}" aria-pressed="${selected.has(i.key)}"><span class="ico">${i.ico}</span><span class="lbl">${i.label}</span><span class="n">${n ? n + " new" : "All watched"}</span></button>`;
        }).join("")}</div></section>`;
    }).join("");
    $("chips").querySelectorAll(".chip").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k;
      selected.has(k) ? selected.delete(k) : selected.add(k);
      renderPicker();
    }));
    $("chips").querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => {
      const keys = cats.filter((i) => i.group === b.dataset.g).map((i) => i.key);
      const all = keys.every((k) => selected.has(k));
      keys.forEach((k) => (all ? selected.delete(k) : selected.add(k)));
      renderPicker();
    }));
    renderCustom();
    updateFoot();
  }
  const CT = "t:";
  const customVids = (t) => t.videos.filter((v) => v.status !== "removed");
  function renderCustom() {
    const sv = load(LS.videos), sf = load(LS.facts);
    const a = topics();
    $("ccTopics").innerHTML = a.length ? `<p class="muted small">Your topics · tap to mix them in</p><div class="topics">${a.map((t) => {
      const n = customVids(t).filter((v) => !sv.has(v.id) && !(v.fact && sf.has(v.fact.id))).length;
      return `<button class="chip custom" data-t="${esc(t.key)}" aria-pressed="${selected.has(CT + t.key)}"><span class="lbl">${esc(t.title)}</span><span class="n">${n ? n + " new" : "All watched"}</span></button>`;
    }).join("")}</div>` : "";
    $("ccTopics").querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => {
      const k = CT + b.dataset.t;
      selected.has(k) ? selected.delete(k) : selected.add(k);
      renderPicker();
    }));
    renderCCSuggest();
  }
  function renderCCSuggest() {
    const have = new Set(topics().map((t) => t.key));
    const list = suggestions($("ccInput").value).filter((x) => !have.has(topicKey(x.t))).slice(0, 6);
    $("ccSuggest").innerHTML = list.map((x) => `<button type="button" class="sug" data-t="${esc(x.t)}">${esc(x.t)}${x.hint ? `<small>${esc(x.hint)}</small>` : ""}</button>`).join("");
    $("ccSuggest").querySelectorAll(".sug").forEach((b) => (b.onclick = () => addCustom(b.dataset.t)));
  }
  function ccStatus(html) { $("ccStatus").hidden = !html; $("ccStatus").innerHTML = html || ""; }
  function addCustom(q) {
    q = String(q || "").trim();
    if (q.length < 2) return;
    $("ccInput").value = "";
    const have = topics().find((t) => t.key === topicKey(q) || topicKey(t.original || "") === topicKey(q));
    if (have) { selected.add(CT + have.key); ccStatus(`<p>Added <b>${esc(have.title)}</b> from your saved topics.</p>`); renderPicker(); return; }
    search(q, { picker: true });
  }
  $("ccInput").addEventListener("input", renderCCSuggest);
  $("ccForm").onsubmit = (e) => { e.preventDefault(); $("ccInput").blur(); addCustom($("ccInput").value); };
  function updateFoot() {
    const total = present().length;
    const builtIn = [...selected].filter((k) => !k.startsWith(CT)).length;
    $("selCount").textContent = `${selected.size} selected`;
    $("startBtn").disabled = selected.size === 0;
    $("allBtn").textContent = builtIn === total ? "Clear all" : "Select all";
  }
  $("allBtn").onclick = () => {
    const keys = present().map((i) => i.key);
    const custom = [...selected].filter((k) => k.startsWith(CT));
    const all = keys.every((k) => selected.has(k));
    selected = new Set(all ? custom : [...custom, ...keys]);
    renderPicker();
  };
  $("surpriseBtn").onclick = () => { selected = new Set([...[...selected].filter((k) => k.startsWith(CT)), ...present().map((i) => i.key)]); startFeed(); };

  // ---------- feed (never repeats: built only from unseen videos/facts) ----------
  function buildQueue() {
    const seenFacts = new Set(), seenVids = new Set();
    const by = {};
    unseen().filter((v) => selected.has(v.interest)).forEach((v) => (by[v.interest] ||= []).push(v));
    const sv = load(LS.videos), sf = load(LS.facts);
    topics().filter((t) => selected.has(CT + t.key)).forEach((t) => {
      registerVideos(t.videos);
      customVids(t).filter((v) => !sv.has(v.id) && !(v.fact && sf.has(v.fact.id))).forEach((v) => (by[CT + t.key] ||= []).push(v));
    });
    const out = [];
    let last = null;
    for (;;) {
      const keys = Object.keys(by).filter((k) => by[k].length);
      if (!keys.length) break;
      let cand = keys.filter((k) => k !== last);
      if (!cand.length) cand = keys;
      const max = Math.max(...cand.map((k) => by[k].length));
      const top = cand.filter((k) => by[k].length === max);
      const k = top[Math.floor(Math.random() * top.length)];
      const v = by[k].shift();
      if (seenVids.has(v.id) || (v.fact && seenFacts.has(v.fact.id))) continue;
      seenVids.add(v.id); if (v.fact) seenFacts.add(v.fact.id);
      out.push(v); last = k;
    }
    return out;
  }


  function embedSrc(v, autoplay, loop = true) {
    if (v.platform === "tiktok") return `https://www.tiktok.com/player/v1/${encodeURIComponent(v.embedId)}?${new URLSearchParams({ autoplay: autoplay ? 1 : 0, loop: loop ? 1 : 0, controls: 1, progress_bar: 1, play_button: 1, volume_control: 1, fullscreen_button: 1, music_info: 0, description: 0, rel: 0, native_context_menu: 0, closed_caption: 1 })}`;
    if (v.platform === "instagram") return `https://www.instagram.com/reel/${encodeURIComponent(v.embedId)}/embed/`;
    const p = new URLSearchParams({ autoplay: autoplay ? 1 : 0, mute: 1, playsinline: 1, controls: 1, rel: 0, modestbranding: 1, enablejsapi: 1, origin: location.origin });
    if (loop) { p.set("loop", 1); p.set("playlist", v.embedId); }
    return `https://www.youtube.com/embed/${v.embedId}?${p}`;
  }
  const PLATN = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram" };
  const thumbAttr = (v) => (!v.platform || v.platform === "youtube" ? `style="background-image:url('https://i.ytimg.com/vi/${esc(v.embedId)}/mqdefault.jpg')"` : `data-plat="${esc(PLATN[v.platform] || "")}"`);
  const iframeHTML = (v, src) => `<iframe src="${src}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(v.title || LABEL[v.interest] + " video")}"></iframe>`;

  function infoHTML(v) {
    return `<div class="info">
        <div class="meta"><span class="tag">${esc(LABEL[v.interest] || v.interest)}</span><span class="creator">${esc(v.creator || "")}</span><a class="yt" href="${esc(v.url)}" target="_blank" rel="noopener">Open in ${PLATN[v.platform] || "YouTube"}</a></div>
        <p class="fact">${esc(headline(v))}</p>
        ${v.fact ? `<a class="src" href="${esc(v.fact.source_url)}" target="_blank" rel="noopener noreferrer">Source: ${esc(v.fact.source_name)}</a>` : ""}
        <div class="actions">${scoreBtn(v)}${likeBtn(v)}</div>
        ${v.status === "checking" ? `<button class="bd-btn loading" disabled><span class="spin sm"></span>Video breakdown is loading…</button>` : bdOf(v) || (v.url && API) ? `<button class="bd-btn" data-bd="${esc(v.id)}">Video breakdown</button>` : ""}
      </div>`;
  }
  function scoreBtn(v) {
    if (v.status === "checking") return `<span class="score pending">Checking…</span>`;
    if (v.status === "unchecked") return `<span class="score none">Not fact-checked</span>`;
    const sc = v.score;
    if (!sc) return "<span></span>";
    if (!sc.claims || !sc.claims.length) return `<button class="score none" data-score="${esc(v.id)}">No factual claims</button>`;
    return `<button class="score ${sc.value >= 90 ? "hi" : "mid"}" data-score="${esc(v.id)}">Source score ${sc.value}%</button>`;
  }
  const PH = `<div class="ph" role="status"><div class="ph-spin"></div><span>Loading video</span></div>`;
  const HINT = `<button class="swipe-hint" data-next aria-label="Next video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14l5-5 5 5"/><path d="M7 19l5-5 5 5" opacity=".45"/></svg><span class="m">Swipe up for next</span><span class="d">Scroll for next</span></button>`;
  const withHint = (html) => html.replace(/<\/div>\s*$/, HINT + "</div>");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-next]");
    const n = b && b.closest(".slide") && b.closest(".slide").nextElementSibling;
    if (n) n.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  const slideHTML = (v, i) => `<div class="slide" data-i="${i}"><div class="player">${PH}</div>${withHint(infoHTML(v))}</div>`;

  function buildFeed() {
    queue = buildQueue();
    current = -1;
    feedBuilt = true;
    const feed = $("feed");
    feed.innerHTML = queue.map(slideHTML).join("") + `<div class="slide done" data-i="${queue.length}">
        <div class="check">&#10003;</div><h2>You're caught up</h2>
        <p>That's every verified video for your topics. Go do something offline.</p>
        <button class="primary" id="againBtn">Watch again</button>
        <button class="ghost" id="changeBtn">Pick more topics</button></div>`;
    $("changeBtn").onclick = () => go("topics");
    $("againBtn").onclick = askWatchAgain;
    feed.scrollTop = 0;
    $("muteBtn").hidden = queue.length === 0;
    observe();
    requestAnimationFrame(() => setCurrent(0));
  }
  function startFeed() {
    saveArr(LS.interests, [...selected]);
    feedBuilt = false;
    go("feed");
  }

  let io;
  function observe() {
    io && io.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) setCurrent(+e.target.dataset.i); });
    }, { root: $("feed"), threshold: [0.6] });
    $("feed").querySelectorAll(".slide").forEach((s) => io.observe(s));
  }
  const slideEl = (i) => $("feed").querySelector(`.slide[data-i="${i}"]`);

  function setCurrent(i) {
    if (i === current || tab !== "feed") return;
    current = i;
    { const bd = slideEl(i) && slideEl(i).querySelector("[data-bd]"); queueBD(bd && BYID[bd.dataset.bd]); }
    $("feed").querySelectorAll(".slide").forEach((s) => {
      const idx = +s.dataset.i;
      const pl = s.querySelector(".player");
      if (!pl) return;
      const keep = idx === i || idx === i + 1; // only current + next load
      const fr = pl.querySelector("iframe");
      if (!keep && fr) pl.innerHTML = PH;
      if (keep && !fr) {
        const v = queue[idx];
        pl.innerHTML = iframeHTML(v, embedSrc(v, idx === i));
        pl.querySelector("iframe").addEventListener("load", () => { if (+s.dataset.i === current && tab === "feed") play(s); });
      } else if (keep) {
        idx === i ? play(s) : pause(s);
      }
    });
    $("muteBtn").hidden = i >= queue.length;
    if (i < queue.length) markSeen(queue[i]);
  }

  function markSeen(v) {
    const sv = load(LS.videos), sf = load(LS.facts);
    sv.add(v.id); if (v.fact) sf.add(v.fact.id);
    save(LS.videos, sv); save(LS.facts, sf);
    addHistory(v.id);
  }

  // ---------- player control via official YouTube iframe postMessage API ----------
  function send(s, action) {
    const fr = s && s.querySelector("iframe");
    if (!fr || !fr.contentWindow) return;
    if (fr.src.includes("tiktok.com/player")) { fr.contentWindow.postMessage({ "x-tiktok-player": true, type: { play: "play", pause: "pause", mute: "mute", unmute: "unMute" }[action] }, "*"); return; }
    if (!fr.src.includes("youtube.com")) return;
    const func = { play: "playVideo", pause: "pauseVideo", mute: "mute", unmute: "unMute" }[action];
    fr.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  }
  function play(s) { send(s, "play"); send(s, muted ? "mute" : "unmute"); }
  function pause(s) { send(s, "pause"); }
  function pauseAll() { $("feed").querySelectorAll(".slide").forEach((s) => s.querySelector("iframe") && pause(s)); }
  function toggleMute() {
    muted = !muted;
    ["muteBtn", "exMute"].forEach((id) => { $(id).textContent = muted ? "Sound off" : "Sound on"; $(id).setAttribute("aria-label", muted ? "Unmute" : "Mute"); });
    const s = !$("exFeedScreen").hidden ? exSlide(exCur) : slideEl(current);
    s && send(s, muted ? "mute" : "unmute");
  }
  $("muteBtn").onclick = toggleMute;
  $("exMute").onclick = toggleMute;
  $("backBtn").onclick = () => go("topics");
  $("startBtn").onclick = startFeed;

  // ---------- Liked / History lists with replay ----------
  function ago(t) {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    const d = Math.floor(s / 86400);
    return d === 1 ? "yesterday" : `${d} days ago`;
  }
  function itemHTML(x) {
    const v = BYID[x.id];
    return `<button class="item" data-play="${esc(v.id)}">
      <span class="thumb" ${thumbAttr(v)}></span>
      <span class="item-body"><span class="tag">${esc(LABEL[v.interest] || v.interest)}</span><span class="fact">${esc(headline(v))}</span>
      <span class="item-sub">${esc(v.creator || "")} · ${ago(x.t)}</span></span></button>`;
  }
  function emptyHTML(icon, title, text) {
    return `<div class="empty"><div class="eico">${icon}</div><h3>${title}</h3><p>${text}</p><button class="ghost" data-goto="feed">Start scrolling</button></div>`;
  }
  function bindList(el) {
    el.querySelectorAll("[data-play]").forEach((b) => (b.onclick = () => openPlayer(b.dataset.play)));
    el.querySelectorAll("[data-goto]").forEach((b) => (b.onclick = () => go(b.dataset.goto)));
  }
  function renderLiked() {
    const a = likes();
    $("likedCount").textContent = a.length ? `${a.length} saved · newest first` : "";
    $("likedList").innerHTML = a.length ? a.map(itemHTML).join("") : emptyHTML(HEART, "No likes yet", "Tap Like under any video and it will be saved here to rewatch.");
    bindList($("likedList"));
  }
  function renderHistory() {
    const a = loadArr(LS.history).filter((x) => x && BYID[x.id]).sort((p, q) => q.t - p.t);
    $("historyCount").textContent = a.length ? `${a.length} watched · newest first` : "";
    if (!a.length) { $("historyList").innerHTML = emptyHTML(CLOCK, "Nothing watched yet", "Videos you watch show up here, newest first, so you can replay them."); bindList($("historyList")); return; }
    const today = new Date().toDateString();
    let html = "", last = "";
    a.forEach((x) => {
      const g = new Date(x.t).toDateString() === today ? "Today" : "Earlier";
      if (g !== last) { html += `<div class="group">${g}</div>`; last = g; }
      html += itemHTML(x);
    });
    $("historyList").innerHTML = html;
    bindList($("historyList"));
  }

  function openPlayer(id) {
    const v = BYID[id];
    if (!v) return;
    pauseAll();
    $("playerTitle").textContent = tab === "liked" ? "Liked" : "History";
    $("playerSlide").innerHTML = `<div class="player">${iframeHTML(v, embedSrc(v, true, false))}</div>${infoHTML(v)}`;
    $("playerScreen").hidden = false;
    addHistory(id);
  }
  function closePlayer() {
    if ($("playerScreen").hidden) return;
    $("playerSlide").innerHTML = "";
    $("playerScreen").hidden = true;
    if (tab === "liked") renderLiked();
    if (tab === "history") renderHistory();
  }
  $("closePlayer").onclick = closePlayer;

  // ---------- breakdown & source score (separate screen; pauses the video, returns to the same place) ----------
  let detailCtx = null;
  const STATUS = { supported: "Supported", partly: "Partly supported", unsupported: "Unsupported", contradicted: "Contradicted", unchecked: "Not checked" };
  const srcLink = (x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)}</a>`;
  function itemLI(x) {
    if (typeof x === "string") return `<li>${esc(x)}</li>`;
    return `<li>${esc(x.text)}${x.src ? ` <span class="from">From source: ${srcLink(x.src)}</span>` : ""}</li>`;
  }
  function bdOf(v) {
    if (v.breakdown) return v.breakdown;
    if (!v.fact || !v.fact.text) return null;
    const src = v.fact.source_url ? [{ text: v.fact.source_name || "Source", src: { name: v.fact.source_name || "Source", url: v.fact.source_url } }] : [];
    return { template: "learn", sections: [
      { title: "The fact", text: v.fact.text },
      { title: "Why it happens", text: "Not shown in video" },
      { title: "Key terms", text: "Not shown in video" },
      { title: "Sources", items: src.length ? src : ["Not shown in video"] }] };
  }
  const NS = "Not shown in video";
  function actualOf(claims) {
    if (!claims || !claims.length) return { text: "Nothing to check here: the video makes no factual claims." };
    const bad = claims.filter((c) => c.status !== "supported");
    if (!bad.length) return { same: true, text: "Same as the video ✓" };
    if (claims.every((c) => c.status === "unchecked")) return { text: "Not checked yet." };
    return { text: bad.length === claims.length ? "Sources don't back this up:" : "Mostly the same as the video, except:", items: bad.map((c) => `${STATUS[c.status] || c.status}: ${c.text}${c.note ? " (" + c.note + ")" : ""}`) };
  }
  function qaOf(v) {
    if (v.qa) return v.qa;
    const b = v.breakdown, sec = (t) => b && b.sections.find((x) => x.title.toLowerCase().startsWith(t));
    const first = (x) => { if (!x) return NS; if (x.text) return x.text; const i = (x.items || [])[0]; return i ? (typeof i === "string" ? i : i.text) : NS; };
    return { what: first(sec("key term") || sec("goal") || sec("the trick") || sec("the problem")), when: NS, why: first(sec("why")), how: first(sec("steps") || sec("how to")), says: (v.fact && v.fact.text) || v.summary || v.title || NS };
  }
  const ic = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = {
    what: ic('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'),
    when: ic('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    why: ic('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'),
    how: ic('<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'),
    says: ic('<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8z"/>'),
    true: ic('<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'),
  };
  function qaHTML(v) {
    const q = qaOf(v), act = actualOf((v.score || {}).claims), web = v.web || (v.ai && v.ai.web) || null;
    const SRC = {}; ((web && web.sources) || []).forEach((x) => (SRC[x.n] = x));
    const cite = (a) => a.cites.filter((n) => SRC[n]).map((n) => `<a class="cite" href="${esc(SRC[n].url)}" target="_blank" rel="noopener noreferrer" title="${esc(SRC[n].name)}">${n}</a>`).join("");
    const webLine = (k) => { const a = web && web.answers && web.answers[k]; return a ? `<p class="qa-web"><span class="qa-web-lbl">From the web</span>${esc(a.text)} ${cite(a)}</p>` : ""; };
    const key = { "What is it?": "what", "When?": "when", "Why?": "why", "How?": "how" };
    const row = (ico, k, val) => `<div class="qa-row${val === NS ? " ns" : ""}"><span class="qa-ico">${ico}</span><div><h4>${k}</h4><p>${esc(val || NS)}</p>${key[k] ? webLine(key[k]) : ""}</div></div>`;
    const webMore = web ? ((web.details || []).length ? `<h3 class="qa-title">More from the web</h3><ul class="qa-details">${web.details.map((d) => `<li>${esc(d.text)} ${cite(d)}</li>`).join("")}</ul>` : "") +
      (web.sources.length ? `<h3 class="qa-title">Sources</h3><ol class="qa-srcs">${web.sources.map((x) => `<li value="${x.n}"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)}</a> <span class="muted small">${esc(new URL(x.url).hostname.replace(/^www\./, ""))}</span></li>`).join("")}</ol>` : "") : "";
    return `<section class="qa"><h3 class="qa-title">Quick answers</h3>
      ${row(IC.what, "What is it?", q.what)}${row(IC.when, "When?", q.when)}${row(IC.why, "Why?", q.why)}${row(IC.how, "How?", q.how)}
      <div class="qa-pair">${row(IC.says, "What the video says", q.says)}
      <div class="qa-row actual${act.same ? " same" : ""}"><span class="qa-ico">${IC.true}</span><div><h4>What's actually true</h4><p>${esc(act.text)}</p>${act.items ? `<ul>${act.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div></div></div>
      ${webMore}
    </section>`;
  }
  function breakdownHTML(v) {
    const b = bdOf(v);
    return `<div class="d-head"><span class="tag">${esc(TPL[b.template] || "Breakdown")}</span><h2>${esc(v.title || "")}</h2><p class="muted small">${esc(v.creator || "")} · ${esc(LABEL[v.interest] || "")}</p></div>` +
      (b.template !== "relax" ? qaHTML(v) + `<h3 class="qa-more">More detail</h3>` : "") +
      b.sections.map((sec) => `<section class="d-sec"><h3>${esc(sec.title)}</h3>` +
        (sec.text ? `<p>${esc(sec.text)}</p>` : "") +
        (sec.items && sec.items.length ? (sec.ordered ? `<ol>${sec.items.map(itemLI).join("")}</ol>` : `<ul>${sec.items.map(itemLI).join("")}</ul>`) : "") +
        `</section>`).join("") +
      (v.url && !v.ai ? `<button class="bd-btn" data-fcv="${esc(v.id)}">Check this video against web sources</button>` : "") +
      `<p class="d-note">Built from the video's transcript and on-screen text. "Not shown in video" means the video doesn't say. Items marked "From source" were added from the linked source.</p>`;
  }
  function scoreHTML(v) {
    const sc = v.score || {};
    const claims = sc.claims || [];
    const howto = `<section class="d-sec how"><h3>How the score works</h3><ul>
      <li><b>Supported</b>: 2+ independent reliable sources, or 1 primary source.</li>
      <li><b>Partly supported</b>: 1 secondary source, or true with caveats.</li>
      <li><b>Unsupported</b>: no reliable source found.</li>
      <li><b>Contradicted</b>: a reliable source says otherwise.</li></ul>
      <p>Score = (Supported + 0.5 × Partly supported) ÷ all claims × 100. Wikipedia, social posts and the video itself don't count. Videos with a contradicted claim or a score under 75% are removed.</p></section>`;
    if (!claims.length) return `<div class="d-head"><span class="tag">Source score</span><h2>No factual claims</h2><p class="muted small">This video is for relaxing and makes no factual claims, so it has no score.${sc.checked ? " Checked " + esc(sc.checked) + "." : ""}</p></div>${howto}`;
    const n = (st) => claims.filter((c) => c.status === st).length;
    return `<div class="d-head"><span class="tag">Source score</span><div class="big ${sc.value >= 90 ? "hi" : "mid"}">${sc.value}%</div>
        <p class="muted small">${claims.length} claim${claims.length > 1 ? "s" : ""} · ${n("supported")} supported · ${n("partly")} partly supported · ${n("unsupported")} unsupported · Checked ${esc(sc.checked || "")}</p></div>
      <section class="d-sec"><h3>Claims in this video</h3>${claims.map((c) => `<div class="claim"><span class="pill ${c.status}">${STATUS[c.status] || c.status}</span><p>${esc(c.text)}</p>${c.note ? `<p class="muted small">${esc(c.note)}</p>` : ""}<div class="links">${(c.sources || []).map(srcLink).join("")}</div></div>`).join("")}</section>${howto}`;
  }
  function activeSlide() { return !$("playerScreen").hidden ? $("playerSlide") : !$("exFeedScreen").hidden ? exSlide(exCur) : slideEl(current); }
  const BD_LS = "hs_bd";
  const bdCache = () => { try { return JSON.parse(localStorage.getItem(BD_LS)) || {}; } catch { return {}; } };
  const withAI = (v, d) => ({ ...v, qa: d.qa || v.qa, score: v.score || d.score, ai: d });
  let bdToken = 0;
  function aiExtra(v) {
    const cl = ((v.ai && v.ai.score) || {}).claims || [];
    return cl.length ? `<section class="d-sec"><h3>Every claim, checked on the web</h3>${cl.map(claimHTML).join("")}</section>` : "";
  }
  function showBD(v, note) {
    $("detailBody").innerHTML = (note ? `<p class="bd-note">${esc(note)}</p>` : "") + breakdownHTML(v) + aiExtra(v);
    $("detailBody").scrollTop = 0;
  }
  const bdBusy = new Set(), bdWant = new Set();
  const needsBD = (v) => v && v.url && API && !(v.ai || v.web) && !bdCache()[v.id] && v.status !== "checking";
  let bdQ;
  function queueBD(v) {
    clearTimeout(bdQ);
    if (needsBD(v)) bdQ = setTimeout(() => prepBD(v, true), 800);
  }
  async function prepBD(v, auto) {
    if (!auto) bdWant.add(v.id);
    if (bdBusy.has(v.id)) return;
    bdBusy.add(v.id);
    const sel = `[data-bd="${CSS.escape(v.id)}"]`;
    const setBtn = (html, busy) => document.querySelectorAll(sel).forEach((b) => { b.disabled = busy; b.classList.toggle("loading", busy); b.innerHTML = html; });
    const steps = ["Reading the video…", "Writing simple answers…", "Checking web sources…", "Almost ready…"];
    let i = 0;
    setBtn(`<span class="spin sm"></span>Breakdown loading…`, true);
    const tm = setInterval(() => setBtn(`<span class="spin sm"></span>${steps[Math.min(i++, steps.length - 1)]}`, true), 5000);
    let note = "";
    try {
      if (!(await wake(() => {}))) throw new Error("the server isn't responding");
      const r = await fetch(API + "/factcheck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: v.url, uid: uid(), purpose: "bd" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.verdict) throw new Error(d.message || d.error || "it failed");
      const keep = { qa: d.qa, score: d.score, summary: d.summary, web: d.web };
      const c = bdCache(); c[v.id] = keep; localStorage.setItem(BD_LS, JSON.stringify(c));
    } catch (e) { note = `Couldn't add web sources right now (${e.message}). Showing what we have.`; }
    finally { clearInterval(tm); bdBusy.delete(v.id); }
    const want = bdWant.delete(v.id);
    if (note && !bdOf(v)) { document.querySelectorAll(sel).forEach((b) => { b.disabled = true; b.classList.remove("loading"); b.textContent = "Breakdown unavailable"; }); return; }
    setBtn("Video breakdown", false);
    const s = activeSlide();
    const here = s && s.offsetParent !== null && s.querySelector(sel) && $("detailScreen").hidden;
    if (want && here) openDetail("bd", v.id, note);
  }
  function openDetail(kind, id, note) {
    const v = BYID[id];
    if (!v) return;
    const cached = kind === "bd" && bdCache()[v.id];
    if (kind === "bd" && !cached && !note && v.url && API && !(v.ai || v.web)) return prepBD(v);
    detailCtx = activeSlide();
    detailCtx && pause(detailCtx);
    $("detailTitle").textContent = kind === "bd" ? "Video breakdown" : "Source score";
    $("detailScreen").hidden = false;
    if (kind !== "bd") { $("detailBody").innerHTML = scoreHTML(v); $("detailBody").scrollTop = 0; return; }
    if (cached) return showBD(withAI(v, cached));
    if (!bdOf(v)) { $("detailBody").innerHTML = `<div class="bd-loading"><h3>Breakdown unavailable</h3><p class="muted">${esc(note || "Try again in a minute.")}</p></div>`; return; }
    showBD(v, note);
  }
  $("detailBody").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fcv]");
    if (!b) return;
    const v = BYID[b.dataset.fcv];
    if (!v) return;
    closeDetail(false);
    go("factcheck");
    runFactCheck(v.url);
  });
  function closeDetail(resume = true) {
    if ($("detailScreen").hidden) return;
    bdToken++;
    $("detailScreen").hidden = true;
    $("detailBody").innerHTML = "";
    if (resume && detailCtx) play(detailCtx);
    detailCtx = null;
  }
  $("closeDetail").onclick = () => closeDetail(true);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-bd],[data-score]");
    if (!b) return;
    b.dataset.bd ? openDetail("bd", b.dataset.bd) : openDetail("score", b.dataset.score);
  });

  // ---------- settings: watch again / factory reset with in-app confirmation ----------
  function ask(title, text, okLabel, danger) {
    return new Promise((res) => {
      $("modalTitle").textContent = title;
      $("modalText").textContent = text;
      $("modalOk").textContent = okLabel;
      $("modalOk").className = danger ? "danger" : "primary";
      $("modal").hidden = false;
      const done = (v) => { $("modal").hidden = true; $("modalOk").onclick = $("modalCancel").onclick = null; res(v); };
      $("modalOk").onclick = () => done(true);
      $("modalCancel").onclick = () => done(false);
    });
  }
  function clearAll() { Object.values(LS).forEach((k) => localStorage.removeItem(k)); }
  function watchAgain() {
    localStorage.removeItem(LS.videos); localStorage.removeItem(LS.facts);
    queue = []; feedBuilt = false; current = -1;
    $("feed").innerHTML = "";
    go(selected.size ? "feed" : "topics");
  }
  async function askWatchAgain() {
    if (await ask("Watch again?", "Clears seen videos and facts so the feed shows them again. Your likes and history stay.", "Watch again")) watchAgain();
  }
  async function factoryReset() {
    if (!(await ask("Factory reset?", "Clears seen videos, history, likes, topics and My Topics, then returns to the start.", "Reset everything", true))) return;
    clearAll();
    selected = new Set(); queue = []; feedBuilt = false; current = -1;
    $("feed").innerHTML = "";
    go("topics");
  }
  $("watchAgainBtn").onclick = askWatchAgain;
  $("resetBtn").onclick = factoryReset;
  let taps = 0, tapT;
  $("brand").onclick = () => { taps++; clearTimeout(tapT); tapT = setTimeout(() => (taps = 0), 600); if (taps >= 3) { taps = 0; factoryReset(); } };
  if (new URLSearchParams(location.search).has("reset")) { clearAll(); selected = new Set(); history.replaceState(null, "", location.pathname); }

  // ---------- Explore any topic (backend optional: curated feed and saved topics work without it) ----------
  const API = String(window.HS_API_URL || "").replace(/\/$/, "");
  const SIMPLER = {
    thermodynamics: "how heat works", "quantum physics": "how tiny particles behave", "quantum mechanics": "how tiny particles behave",
    photosynthesis: "how plants make food", astrophysics: "how stars work", cosmology: "how the universe began", meteorology: "how weather works",
    neuroscience: "how the brain works", genetics: "how DNA works", aerodynamics: "how planes fly", "plate tectonics": "how continents move",
    entomology: "insects", paleontology: "dinosaurs and fossils", volcanology: "volcanoes", oceanography: "the ocean", mycology: "mushrooms",
    botany: "how plants grow", archaeology: "ancient discoveries", etymology: "where words come from", ornithology: "birds",
    electromagnetism: "how magnets work", "fluid dynamics": "how water flows", horology: "how watches work", metallurgy: "how metal is made",
    "circadian rhythm": "sleep and body clocks", economics: "how money works", geology: "rocks and the earth", microbiology: "germs and microbes",
    "organic chemistry": "how molecules work", "string theory": "physics of the universe", hydroponics: "growing plants in water",
    "marine biology": "ocean animals", anthropology: "how humans lived", linguistics: "how languages work", glaciology: "glaciers and ice",
  };
  const POPULAR = ["how heat works", "black holes", "octopus", "ancient Rome", "volcanoes", "sleep", "bread baking", "bike repair", "houseplants", "origami", "coral reefs", "how planes fly"];
  const uid = () => {
    let u = localStorage.getItem(LS.uid);
    if (!u) { u = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); localStorage.setItem(LS.uid, u); }
    return u;
  };
  const topics = () => loadArr(LS.topics).filter((t) => t && t.key && Array.isArray(t.videos));
  const saveTopics = (a) => saveArr(LS.topics, a);
  const topicKey = (s) => String(s).trim().toLowerCase();
  const registerVideos = (vs) => vs.forEach((v) => (BYID[v.id] = v));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function lev(a, b) {
    const d = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
    return d[b.length];
  }
  function suggestions(text) {
    const s = text.trim().toLowerCase();
    if (!s) return POPULAR.slice(0, 8).map((t) => ({ t, hint: "" }));
    const out = [];
    for (const [k, v] of Object.entries(SIMPLER)) {
      if (k.includes(s) || (s.length > 4 && k[0] === s[0] && (lev(s, k.slice(0, s.length)) <= 1 || lev(s, k) <= 2))) out.push({ t: v, hint: `simpler for "${k}"` });
    }
    POPULAR.forEach((t) => t.toLowerCase().includes(s) && !out.some((o) => o.t === t) && out.push({ t, hint: "" }));
    return out.slice(0, 6);
  }
  function renderSuggest() {
    const list = suggestions($("exInput").value);
    $("exSuggest").innerHTML = list.map((x) => `<button type="button" class="sug" data-t="${esc(x.t)}">${esc(x.t)}${x.hint ? `<small>${esc(x.hint)}</small>` : ""}</button>`).join("");
    $("exSuggest").querySelectorAll(".sug").forEach((b) => (b.onclick = () => { $("exInput").value = b.dataset.t; search(b.dataset.t); }));
  }
  $("exInput").addEventListener("input", renderSuggest);
  $("exForm").onsubmit = (e) => { e.preventDefault(); $("exInput").blur(); search($("exInput").value); };

  const OK_NOTE = " Your feed and saved topics still work.";
  function status(html) { $("exStatus").hidden = !html; $("exStatus").innerHTML = html || ""; }
  const broaderHTML = (b) => (b && b.length ? `<p class="muted small">Few results. Try a broader topic:</p><div class="suggest">${b.map((t) => `<button type="button" class="sug" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : "");
  function bindSug(el) { el.querySelectorAll(".sug").forEach((b) => (b.onclick = () => { closeExFeed(); go("explore"); $("exInput").value = b.dataset.t; search(b.dataset.t); })); }

  async function wake(say = status) {
    const ping = (ms) => Promise.race([fetch(API + "/health", { cache: "no-store" }).then((r) => r.ok), wait(ms).then(() => false)]).catch(() => false);
    if (await ping(4000)) return true;
    say(`<div class="spin"></div><p><b>Server is waking up…</b> The first search after a quiet spell can take up to a minute.</p>`);
    const end = Date.now() + 90000;
    while (Date.now() < end) { if (await ping(10000)) return true; await wait(3000); }
    return false;
  }
  function excludeIds() {
    const s = new Set(ALL.map((v) => v.embedId));
    load(LS.videos).forEach((id) => s.add(String(id).split(":").pop()));
    topics().forEach((t) => t.videos.forEach((v) => s.add(v.embedId)));
    return [...s].slice(-2000);
  }
  function upsertTopic(key, query, videos) {
    const a = topics();
    let t = a.find((x) => x.key === key);
    if (!t) { t = { key, title: query.simple, original: query.original, t: Date.now(), videos: [] }; a.unshift(t); }
    videos.forEach((v) => t.videos.some((x) => x.id === v.id) || t.videos.push(v));
    t.t = Date.now();
    saveTopics([t, ...a.filter((x) => x !== t)]);
    registerVideos(videos);
    return t;
  }

  let busy = false;
  async function search(q, opts = {}) {
    q = String(q || "").trim();
    const say = opts.picker ? ccStatus : status;
    if (q.length < 2 || busy) return;
    if (!API) { say(`<p>Explore isn't connected yet.${OK_NOTE}</p>`); return; }
    busy = true; $("exGo").disabled = $("ccGo").disabled = true;
    say(`<div class="spin"></div><p>Searching for: <b>${esc(q)}</b></p>`);
    try {
      if (!(await wake(say))) throw new Error("The Explore server isn't responding right now.");
      say(`<div class="spin"></div><p>Searching for: <b>${esc(q)}</b></p>`);
      const r = await fetch(API + "/explore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, uid: uid(), exclude: excludeIds(), more: !!opts.more, exact: !!opts.exact }) });
      const d = await r.json().catch(() => ({}));
      if (d.blocked) { say(`<p>${esc(d.message)}</p>`); return; }
      if (!r.ok) { say(`<p>${esc(d.message || d.error || "Search failed.")}${OK_NOTE}</p>`); return; }
      const query = d.query;
      const changed = query.simple.toLowerCase() !== query.original.toLowerCase();
      const head = `<p>Searching for: <b>${esc(query.simple)}</b>${changed ? ` <span class="muted">· you typed "${esc(query.original)}"</span> <button type="button" class="link-btn" id="exExact">Use my words</button>` : ""}</p>`;
      if (!d.videos.length) { say(head + `<p>No new videos found for this topic.</p>` + broaderHTML(d.broader)); if (opts.picker) $("ccStatus").querySelectorAll(".sug").forEach((b) => (b.onclick = () => addCustom(b.dataset.t))); else bindStatus(query); return; }
      const key = opts.topicKey || topicKey(query.simple);
      upsertTopic(key, query, d.videos);
      say(head + `<p class="muted small ex-count">${d.videos.length} video${d.videos.length > 1 ? "s" : ""}${d.done ? "" : " · checking facts one by one"}${d.cached ? " · saved search" : ""}${d.library ? " · from the shared library" : ""}${d.remaining != null ? ` · ${d.remaining} ${opts.more ? "load-more" : "new topic"}${d.remaining === 1 ? "" : "s"} left today` : ""}${d.message ? ` · ${esc(d.message)}` : ""}</p>`);
      if (opts.picker) {
        selected.add(CT + key); saveArr(LS.interests, [...selected]); renderPicker();
        say(`<p>Added <b>${esc(query.simple)}</b>: ${d.videos.length} video${d.videos.length > 1 ? "s" : ""}${d.done ? "" : ", checking facts one by one"}. It's mixed into your feed.</p>`);
      } else {
        bindStatus(query);
        openTopic(key, d.videos.map((v) => v.id), d.broader);
      }
      if (!d.done && d.jobId) poll(d.jobId, key, d.broader);
      else if (d.videos.length < 3) fewResults(d.broader);
    } catch (e) {
      say(`<p>${esc(e.message || "Search failed.")}${OK_NOTE}</p>`);
    } finally { busy = false; $("exGo").disabled = $("ccGo").disabled = false; renderTopics(); if (tab === "topics") renderCustom(); }
  }
  function bindStatus(query) {
    const b = $("exExact");
    if (b) b.onclick = () => { closeExFeed(); search(query.original, { exact: true }); };
    bindSug($("exStatus"));
  }
  function fewResults(broader) {
    const el = $("exBroader");
    if (el) { el.innerHTML = broaderHTML(broader); bindSug(el); }
  }
  async function poll(jobId, key, broader) {
    for (let i = 0; i < 150; i++) {
      await wait(3000);
      let d;
      try { const r = await fetch(`${API}/explore/${jobId}`, { cache: "no-store" }); if (!r.ok) break; d = await r.json(); } catch { continue; }
      applyUpdate(key, d.videos, d.done);
      if (d.done) {
        const t = topics().find((x) => x.key === key), n = t ? t.videos.length : 0;
        const el = $("exStatus").querySelector(".ex-count");
        if (el) el.textContent = n ? `Done: ${n} video${n === 1 ? "" : "s"} passed the source check. Saved to My Topics.` : "None of the videos passed the source check.";
        if (n < 3) { fewResults(broader); if ($("exStatus").querySelector(".ex-count") && !$("exStatus").querySelector(".sug")) { $("exStatus").insertAdjacentHTML("beforeend", broaderHTML(broader)); bindSug($("exStatus")); } }
        return;
      }
    }
    applyUpdate(key, null, true);
  }
  function applyUpdate(key, list, done) {
    const a = topics();
    const t = a.find((x) => x.key === key);
    if (!t) return;
    const byId = Object.fromEntries((list || []).map((v) => [v.id, v]));
    const removed = [];
    t.videos = t.videos.flatMap((v) => {
      if (v.status !== "checking") return [v];
      if (!list) return [{ ...v, status: "unchecked" }];
      if (byId[v.id]) return [byId[v.id]];
      removed.push(v.id); // hidden by the server: contradicted claim, score under 75, off-topic or unsafe
      return [];
    });
    saveTopics(done && !t.videos.length ? a.filter((x) => x !== t) : a);
    registerVideos(t.videos);
    if (exTopic === key && !$("exFeedScreen").hidden) {
      t.videos.forEach((v) => { const s = exSlide(v.id); const info = s && s.querySelector(".info"); if (info) info.outerHTML = withHint(infoHTML(v)); });
      removed.forEach((id) => {
        const s = exSlide(id);
        if (!s) return;
        if (id === exCur) s.querySelector(".info").innerHTML = `<p class="fact">Removed: this video didn't pass the source check.</p>`;
        else { exIO && exIO.unobserve(s); s.remove(); }
      });
    }
    if (tab === "explore" || tab === "mytopics") renderTopics();
    if (tab === "topics") renderCustom();
  }

  let exQueue = [], exCur = null, exTopic = null, exIO;
  const exSlide = (id) => $("exFeed").querySelector(`.slide[data-id="${CSS.escape(id)}"]`);
  function openTopic(key, ids, broader) {
    const t = topics().find((x) => x.key === key);
    if (!t) return;
    registerVideos(t.videos);
    pauseAll();
    exTopic = key;
    exQueue = (ids || t.videos.map((v) => v.id)).filter((id) => BYID[id]);
    $("exTitle").textContent = t.title;
    $("exFeed").innerHTML = exQueue.map((id) => `<div class="slide" data-id="${esc(id)}"><div class="player">${PH}</div>${withHint(infoHTML(BYID[id]))}</div>`).join("") +
      `<div class="slide done" data-id="__end"><div class="check">&#10003;</div><h2>That's all for "${esc(t.title)}"</h2>
        <p>Saved to My Topics on this device, so you can rewatch it without searching again.</p>
        <button class="primary" id="exMore">Load 8 more</button><div id="exBroader" class="center-col"></div></div>`;
    $("exMore").onclick = () => findMore(key);
    $("exFeedScreen").hidden = false;
    $("exFeed").scrollTop = 0;
    exCur = null;
    exIO && exIO.disconnect();
    exIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) exSet(e.target.dataset.id); }), { root: $("exFeed"), threshold: [0.6] });
    $("exFeed").querySelectorAll(".slide").forEach((s) => exIO.observe(s));
    requestAnimationFrame(() => exSet(exQueue[0] || "__end"));
  }
  function exSet(id) {
    if (id === exCur || $("exFeedScreen").hidden) return;
    exCur = id;
    queueBD(BYID[id]);
    const slides = [...$("exFeed").querySelectorAll(".slide")];
    const i = slides.findIndex((s) => s.dataset.id === id);
    slides.forEach((s, idx) => {
      const pl = s.querySelector(".player");
      if (!pl) return;
      const keep = idx === i || idx === i + 1; // only current + next load
      const fr = pl.querySelector("iframe");
      if (!keep && fr) pl.innerHTML = PH;
      if (keep && !fr) {
        const v = BYID[s.dataset.id];
        pl.innerHTML = iframeHTML(v, embedSrc(v, idx === i));
        pl.querySelector("iframe").addEventListener("load", () => { if (exCur === s.dataset.id && !$("exFeedScreen").hidden) play(s); });
      } else if (keep) idx === i ? play(s) : pause(s);
    });
    $("exMute").hidden = id === "__end";
    if (BYID[id]) markSeen(BYID[id]);
  }
  function closeExFeed() {
    if ($("exFeedScreen").hidden) return;
    $("exFeed").querySelectorAll(".slide").forEach((s) => s.querySelector("iframe") && pause(s));
    exIO && exIO.disconnect();
    $("exFeed").innerHTML = "";
    $("exFeedScreen").hidden = true;
    exCur = null;
    if (tab === "explore" || tab === "mytopics") renderTopics();
  }
  $("exBack").onclick = () => { const back = tab === "mytopics" ? "mytopics" : "explore"; closeExFeed(); go(back); };
  function findMore(key) {
    const t = topics().find((x) => x.key === key);
    if (!t) return;
    closeExFeed();
    go("explore");
    search(t.title, { more: true, exact: true, topicKey: key });
  }
  function renderTopics() {
    const a = topics().filter((t) => t.videos.length);
    const html = a.length ? a.map((t) => {
      const v = t.videos[0], n = t.videos.length, checking = t.videos.some((x) => x.status === "checking");
      return `<div class="topic-card"><button class="topic-open" data-open="${esc(t.key)}">
          <span class="thumb" ${thumbAttr(v)}></span>
          <span class="item-body"><span class="fact">${esc(t.title)}</span>
          <span class="item-sub">${n} video${n === 1 ? "" : "s"} · ${ago(t.t)}${checking ? " · checking…" : ""}</span>
          ${t.original && t.original.toLowerCase() !== t.title.toLowerCase() ? `<span class="item-sub">You searched "${esc(t.original)}"</span>` : ""}</span></button>
        <div class="topic-actions"><button class="ghost sm" data-more="${esc(t.key)}">Load more</button><button class="ghost sm warn" data-del="${esc(t.key)}">Delete</button></div></div>`;
    }).join("") : `<p class="muted small">Topics you explore are saved here on this device. Rewatch them any time without searching again.</p>`;
    document.querySelectorAll(".my-topics").forEach((box) => { box.innerHTML = html; bindTopics(box); });
  }
  function bindTopics(box) {
    box.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => openTopic(b.dataset.open)));
    box.querySelectorAll("[data-more]").forEach((b) => (b.onclick = () => findMore(b.dataset.more)));
    box.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
      const t = topics().find((x) => x.key === b.dataset.del);
      if (!t || !(await ask("Delete topic?", `Removes "${t.title}" and its saved videos from this device.`, "Delete", true))) return;
      saveTopics(topics().filter((x) => x.key !== t.key));
      renderTopics();
    }));
  }
  function renderExplore() {
    renderSuggest();
    renderTopics();
    if (!API && $("exStatus").hidden) status(`<p>Explore isn't connected yet.${OK_NOTE}</p>`);
  }

  // ---------- Fact check a pasted or shared link ----------
  const PLAT = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram" };
  const checks = () => loadArr(LS.checks).filter((c) => c && c.id && c.verdict);
  function fcStatus(html) { $("fcStatus").hidden = !html; $("fcStatus").innerHTML = html || ""; }
  function fcEmbed(r) {
    const src = r.platform === "youtube" ? embedSrc({ embedId: r.id }, false, false)
      : r.platform === "tiktok" ? embedSrc({ platform: "tiktok", embedId: r.id }, false, false)
      : `https://www.instagram.com/reel/${encodeURIComponent(r.id)}/embed/`;
    return `<iframe src="${esc(src)}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(r.title || PLAT[r.platform] + " video")}"></iframe>`;
  }
  const claimHTML = (c) => `<div class="claim"><span class="pill ${c.status}">${STATUS[c.status] || c.status}</span><p>${esc(c.text)}</p>${c.note ? `<p class="muted small">${esc(c.note)}</p>` : ""}<div class="links">${(c.sources || []).map(srcLink).join("")}</div></div>`;
  function fcHTML(r) {
    const sc = r.score || {}, claims = sc.claims || [];
    const n = (st) => claims.filter((c) => c.status === st).length;
    return `<article class="fc-card">
      <div class="fc-head">
        <div class="meta"><span class="tag">${PLAT[r.platform] || ""}</span><span class="creator">${esc(r.creator || "")}</span><a class="yt" href="${esc(r.url)}" target="_blank" rel="noopener">Open original</a></div>
        <div class="verdict ${esc(r.verdict.tone)}"><span class="v-label">${esc(r.verdict.label)}</span>${sc.value != null ? `<span class="v-score">Source score ${sc.value}%</span>` : ""}</div>
        ${r.summary ? `<p class="fc-sum">${esc(r.summary)}</p>` : ""}
        ${r.note ? `<p class="muted small">${esc(r.note)}</p>` : ""}
      </div>
      <div class="fc-player ${esc(r.platform)}">${fcEmbed(r)}</div>
      ${r.platform !== "youtube" ? `<p class="fc-open muted small">Video not playing? <a href="${esc(r.url)}" target="_blank" rel="noopener">Open on ${PLAT[r.platform] || "the app"}</a></p>` : ""}
      <div class="fc-body">
        ${claims.length ? `<section class="d-sec"><h3>Every claim, checked against web sources</h3><p class="muted small">${claims.length} claim${claims.length > 1 ? "s" : ""} · ${n("supported")} supported · ${n("partly")} partly · ${n("unsupported")} unsupported · ${n("contradicted")} contradicted · Checked ${esc(sc.checked || "")}${r.basis === "caption" ? " · from the caption (no speech found)" : ""}</p>${claims.map(claimHTML).join("")}</section>`
          : r.basis === "none" ? `<section class="d-sec"><h3>Can't be fact-checked</h3><p class="muted">This video has no speech we could transcribe, so there's nothing to check. We only check what a video actually says.</p></section>`
          : `<section class="d-sec"><h3>No checkable claims found</h3><p class="muted">We couldn't find factual claims in what this video says${r.verdict.tone === "none" ? ", or the web check didn't finish" : ""}.</p></section>`}
        ${claims.length || r.web || r.qa ? qaHTML(r) : ""}
        <button class="ghost wide" data-recheck="${esc(r.url || r.src || "")}">Check again</button>
        <section class="d-sec how"><h3>How this works</h3><ul>
          <li><b>Supported</b>: 2+ independent reliable sources, or 1 primary source.</li>
          <li><b>Partly supported</b>: 1 secondary source, or true with caveats.</li>
          <li><b>Unsupported</b>: no reliable source found. That doesn't mean it's false.</li>
          <li><b>Contradicted</b>: a reliable source says otherwise.</li></ul>
          <p>Score = (Supported + 0.5 × Partly supported) ÷ all claims × 100. Sources come from a live web search. Wikipedia, social posts and the video itself don't count. Automated checks can miss context, so open the sources.</p></section>
      </div></article>`;
  }
  function showCheck(r) {
    fcStatus("");
    $("fcResult").innerHTML = fcHTML(r);
    $("fcResult").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function renderChecks() {
    const a = checks();
    $("fcRecent").innerHTML = a.length ? a.map((r, i) => `<button class="item fc-recent" data-fc="${i}">
        <span class="thumb ${r.platform === "youtube" ? "" : "plat"}" ${r.platform === "youtube" ? `style="background-image:url('https://i.ytimg.com/vi/${esc(r.id)}/mqdefault.jpg')"` : ""}>${r.platform === "youtube" ? "" : esc(PLAT[r.platform] || "")}</span>
        <span class="item-body"><span class="verdict mini ${esc(r.verdict.tone)}"><span class="v-label">${esc(r.verdict.label)}</span>${r.score && r.score.value != null ? `<span class="v-score">${r.score.value}%</span>` : ""}</span>
        <span class="fact">${esc(r.title || r.summary || "Untitled video")}</span><span class="item-sub">${esc(PLAT[r.platform] || "")} · ${esc(r.creator || "")} · ${ago(r.t)}</span></span></button>`).join("")
      : `<p class="muted small">Videos you check are saved here on this device.</p>`;
    $("fcRecent").querySelectorAll("[data-fc]").forEach((b) => (b.onclick = () => showCheck(checks()[+b.dataset.fc])));
  }
  let fcBusy = false;
  async function runFactCheck(input, force) {
    let url = String(input || "").trim();
    const m = url.match(/https?:\/\/\S+/);
    if (m) url = m[0];
    if (!/^https?:\/\//i.test(url)) { fcStatus(`<p>Paste a full link that starts with https://</p>`); return; }
    if (!/(youtube\.com|youtu\.be|tiktok\.com|instagram\.com)/i.test(url)) { fcStatus(`<p>Only YouTube, TikTok and Instagram links work for now.</p>`); return; }
    $("fcInput").value = url;
    const prior = !force && checks().find((c) => c.src === url && c.verdict && c.verdict.tone !== "none" && ((c.score || {}).claims || []).length);
    if (prior) { showCheck(prior); return; }
    if (!API) { fcStatus(`<p>Fact check isn't connected yet.${OK_NOTE}</p>`); return; }
    if (fcBusy) return;
    fcBusy = true; $("fcGo").disabled = true;
    $("fcResult").innerHTML = "";
    const stage = (t) => fcStatus(`<div class="spin"></div><p>${t}</p>`);
    let timers = [];
    try {
      stage("Opening the video…");
      if (!(await wake(fcStatus))) throw new Error("The fact-check server isn't responding right now.");
      stage("Opening the video…");
      timers = [setTimeout(() => stage("Reading what it says…"), 4000), setTimeout(() => stage("Listing every claim…"), 9000), setTimeout(() => stage("Checking each claim against the web… <span class=\"muted\">about 30 seconds</span>"), 15000)];
      const r = await fetch(API + "/factcheck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, uid: uid() }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.verdict) { fcStatus(`<p>${esc(d.message || d.error || "Fact check failed.")}</p>`); return; }
      const rec = { ...d, src: d.uncached ? "" : url, t: Date.now() };
      delete rec.remaining; delete rec.cached; delete rec.uncached;
      saveArr(LS.checks, [rec, ...checks().filter((c) => !(c.platform === d.platform && c.id === d.id))].slice(0, 30));
      showCheck(rec);
      renderChecks();
    } catch (e) {
      fcStatus(`<p>${esc(e.message || "Fact check failed.")}${OK_NOTE}</p>`);
    } finally { timers.forEach(clearTimeout); fcBusy = false; $("fcGo").disabled = false; }
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-recheck]"); if (b && b.dataset.recheck) runFactCheck(b.dataset.recheck, true); });
  $("fcForm").onsubmit = (e) => { e.preventDefault(); $("fcInput").blur(); runFactCheck($("fcInput").value); };
  $("fcPaste").onclick = async () => {
    try { const t = await navigator.clipboard.readText(); if (t) { $("fcInput").value = t; runFactCheck(t); } }
    catch { $("fcInput").focus(); fcStatus(`<p>Long-press the box and choose Paste.</p>`); }
  };
  function renderFactCheck() { renderChecks(); }
  function handleShare() {
    const sp = new URLSearchParams(location.search);
    const shared = [sp.get("share_url"), sp.get("share_text"), sp.get("share_title"), sp.get("check")].filter(Boolean).join(" ");
    if (!shared) return;
    history.replaceState(null, "", location.pathname);
    go("factcheck");
    runFactCheck(shared);
  }

  // ---------- PWA ----------
  let deferred;
  const UA = navigator.userAgent;
  const IOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const PHONE = IOS || /Android|Mobi/i.test(UA);
  const STANDALONE = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const LATER = "hs_install_later";
  let installPending = false;
  const videoOnScreen = () => tab === "feed" || !$("playerScreen").hidden || !$("exFeedScreen").hidden;
  function installSheet(force) {
    if (STANDALONE || (!force && (!PHONE || sessionStorage.getItem(LATER)))) return;
    if (!force && videoOnScreen()) { installPending = true; return; }
    const steps = $("installSteps"), go = $("installGo");
    if (deferred) {
      $("installText").textContent = "Install it like an app: full screen, one tap from your home screen, and your saved topics work offline.";
      steps.innerHTML = ""; go.textContent = "Install app";
    } else if (IOS) {
      const safari = !/CriOS|FxiOS|EdgiOS|GSA|Instagram|FBAN|FBAV/i.test(UA);
      $("installText").textContent = safari ? "Add it to your Home Screen in 3 taps:" : "Open this page in Safari first, then:";
      steps.innerHTML = `<li>Tap <b>Share</b> <span class="i-share" aria-hidden="true">⬆︎</span> in the toolbar</li><li>Scroll and tap <b>Add to Home Screen</b></li><li>Tap <b>Add</b></li>`;
      go.textContent = "Got it";
    } else {
      $("installText").textContent = "Add it to your home screen:";
      steps.innerHTML = `<li>Tap the browser menu <b>⋮</b></li><li>Tap <b>Install app</b> or <b>Add to Home screen</b></li>`;
      go.textContent = "Got it";
    }
    $("installSheet").hidden = false;
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferred = e; $("installBtn").hidden = false;
    if (!$("installSheet").hidden) installSheet(true);
  });
  $("installBtn").onclick = async () => { if (!deferred) return installSheet(true); deferred.prompt(); await deferred.userChoice; deferred = null; $("installBtn").hidden = true; };
  $("installGo").onclick = async () => {
    $("installSheet").hidden = true;
    if (deferred) { deferred.prompt(); const c = await deferred.userChoice; deferred = null; if (c.outcome !== "accepted") localStorage.setItem(LATER, Date.now()); }
    else localStorage.setItem(LATER, Date.now());
  };
  $("installLater").onclick = () => { $("installSheet").hidden = true; sessionStorage.setItem(LATER, 1); };
  if (PHONE && !STANDALONE) $("installBtn").hidden = false;
  setTimeout(() => installSheet(/[?&]install\b/.test(location.search)), 1500);
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

  fetch("videos.json", { cache: "no-cache" }).then((r) => r.json()).then((d) => {
    ALL = d.videos || [];
    BYID = Object.fromEntries(ALL.map((v) => [v.id, v]));
    const saved = topics();
    saved.forEach((t) => t.videos.forEach((v) => v.status === "checking" && (v.status = "unchecked"))); // check was interrupted
    saveTopics(saved);
    saved.forEach((t) => registerVideos(t.videos));
    go(selected.size ? "feed" : "topics");
    handleShare();
  });
})();

// animated background: drifting glyph rain + slow grid, in the logo's red
(() => {
  const c = document.getElementById("bgfx");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = c.getContext("2d"), G = "01アイウカキクサシスタチツナニハヒフマミムヤユラリルワ<>/{}[]#ΔΣλπ≡", FS = 15;
  let W, H, drops, last = 0, t = 0;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0); x.font = `600 ${FS}px ui-monospace, Menlo, monospace`;
    drops = Array.from({ length: Math.ceil(W / (FS * 1.9)) }, (_, i) => ({ col: i, y: Math.random() * H * 1.4, v: 0.35 + Math.random() * 0.9, a: 0.08 + Math.random() * 0.22, len: 6 + (Math.random() * 12 | 0), seed: Math.random() * 1e4 | 0 }));
  }
  size(); addEventListener("resize", size);
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || now - last < 50) return;
    last = now; t++;
    x.clearRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,60,80,.035)"; x.lineWidth = 1; x.beginPath();
    const off = (t * 0.4) % 56;
    for (let gx = 0; gx < W; gx += 56) { x.moveTo(gx + 0.5, 0); x.lineTo(gx + 0.5, H); }
    for (let gy = off - 56; gy < H; gy += 56) { x.moveTo(0, gy + 0.5); x.lineTo(W, gy + 0.5); }
    x.stroke();
    const band = ((t * 1.2) % (H + 300)) - 150, g = x.createLinearGradient(0, band - 120, 0, band + 120);
    g.addColorStop(0, "rgba(255,45,70,0)"); g.addColorStop(0.5, "rgba(255,45,70,.045)"); g.addColorStop(1, "rgba(255,45,70,0)");
    x.fillStyle = g; x.fillRect(0, band - 120, W, 240);
    for (const d of drops) {
      d.y += d.v * 2.2;
      if (d.y - d.len * FS > H) { d.y = -Math.random() * H * 0.5; d.v = 0.35 + Math.random() * 0.9; }
      const px = d.col * FS * 1.9 + 4;
      for (let k = 0; k < d.len; k++) {
        const py = d.y - k * FS, cell = Math.floor(py / FS);
        if (py < -FS || py > H + FS) continue;
        const flick = k === 0 && Math.random() < 0.3 ? (Math.random() * G.length) | 0 : 0;
        const ch = G[(d.seed + cell * 7 + flick) % G.length];
        const al = d.a * (1 - k / d.len);
        x.fillStyle = k === 0 ? `rgba(255,190,190,${Math.min(al * 2.2, 0.5)})` : `rgba(255,55,75,${al})`;
        x.fillText(ch, px, py);
      }
    }
  }
  requestAnimationFrame(frame);
})();
