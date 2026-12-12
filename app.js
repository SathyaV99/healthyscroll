(() => {
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const INTERESTS = [
    { key: "space", label: "Space", ico: I('<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/>') },
    { key: "animals", label: "Animals", ico: I('<circle cx="6" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="14" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5-2 3-4 3-4 0-4-3z"/>') },
    { key: "history", label: "History", ico: I('<path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2 10l10-6 10 6z"/>') },
    { key: "science", label: "Science", ico: I('<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>') },
    { key: "body", label: "Human body", ico: I('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/><path d="M7.5 12h2.5l1-2 2 4 1-2h2.5"/>') },
    { key: "psychology", label: "Psychology", ico: I('<path d="M9 21v-3.5A7 7 0 1 1 18 11l1.5 3H18v2.5a1.5 1.5 0 0 1-1.5 1.5H14v3"/><path d="M10 9.5a2 2 0 1 1 3 1.7V12"/>') },
    { key: "technology", label: "Technology", ico: I('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>') },
    { key: "geography", label: "Geography", ico: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>') },
    { key: "food", label: "Food", ico: I('<path d="M6 3v7a2 2 0 0 0 2 2v9M4 3v5M8 3v5M18 21V3c-2.2 1-3.5 4-3.5 8H18"/>') },
    { key: "art", label: "Art & architecture", ico: I('<path d="M3 21h18M4.5 21V10.5L12 5l7.5 5.5V21M9.5 21v-5.5h5V21"/>') },
  ];
  const LABEL = Object.fromEntries(INTERESTS.map((i) => [i.key, i.label]));
  const LS = { videos: "hs_seen_videos", facts: "hs_seen_facts", interests: "hs_interests", likes: "hs_likes", history: "hs_history" };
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

  function unseen() {
    const sv = load(LS.videos), sf = load(LS.facts);
    return ALL.filter((v) => !sv.has(v.id) && !sf.has(v.fact.id));
  }

  // ---------- navigation ----------
  const SCREEN = { feed: "feedScreen", topics: "topicsScreen", liked: "likedScreen", history: "historyScreen", app: "appScreen" };
  function go(t) {
    closePlayer();
    if (t === "feed" && !feedBuilt) {
      if (selected.size === 0) t = "topics";
      else buildFeed();
    }
    if (tab === "feed" && t !== "feed") pauseAll();
    tab = t;
    Object.entries(SCREEN).forEach(([k, id]) => ($(id).hidden = k !== t));
    document.querySelectorAll("#nav button").forEach((b) => (b.dataset.go === t ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    if (t === "topics") renderPicker();
    if (t === "liked") renderLiked();
    if (t === "history") renderHistory();
    if (t === "feed") { const s = slideEl(current); s && s.querySelector("iframe") && play(s); }
  }
  document.querySelectorAll("#nav button").forEach((b) => (b.onclick = () => go(b.dataset.go)));

  // ---------- topics ----------
  function renderPicker() {
    const avail = unseen();
    const present = INTERESTS.filter((i) => ALL.some((v) => v.interest === i.key));
    $("chips").innerHTML = present.map((i) => {
      const n = avail.filter((v) => v.interest === i.key).length;
      return `<button class="chip" data-k="${i.key}" aria-pressed="${selected.has(i.key)}"><span class="ico">${i.ico}</span><span class="lbl">${i.label}</span><span class="n">${n ? n + " new" : "All watched"}</span></button>`;
    }).join("");
    $("chips").querySelectorAll(".chip").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k;
      selected.has(k) ? selected.delete(k) : selected.add(k);
      b.setAttribute("aria-pressed", selected.has(k));
      updateFoot();
    }));
    updateFoot();
  }
  function updateFoot() {
    const total = $("chips").querySelectorAll(".chip").length;
    $("selCount").textContent = `${selected.size} selected`;
    $("startBtn").disabled = selected.size === 0;
    $("allBtn").textContent = selected.size === total ? "Clear" : "Select all";
  }
  $("allBtn").onclick = () => {
    const keys = [...$("chips").querySelectorAll(".chip")].map((b) => b.dataset.k);
    selected = selected.size === keys.length ? new Set() : new Set(keys);
    renderPicker();
  };

  // ---------- feed (never repeats: built only from unseen videos/facts) ----------
  function buildQueue() {
    const seenFacts = new Set(), seenVids = new Set();
    const pool = unseen().filter((v) => selected.has(v.interest));
    const by = {};
    pool.forEach((v) => (by[v.interest] ||= []).push(v));
    const lists = Object.values(by);
    const out = [];
    while (lists.some((l) => l.length)) for (const l of lists) if (l.length) {
      const v = l.shift();
      if (seenVids.has(v.id) || seenFacts.has(v.fact.id)) continue;
      seenVids.add(v.id); seenFacts.add(v.fact.id); out.push(v);
    }
    return out;
  }

  function embedSrc(v, autoplay, api = true) {
    const p = new URLSearchParams({ autoplay: autoplay ? 1 : 0, mute: 1, playsinline: 1, controls: 1, rel: 0, modestbranding: 1 });
    if (api) { p.set("enablejsapi", 1); p.set("origin", location.origin); p.set("loop", 1); p.set("playlist", v.embedId); }
    return `https://www.youtube.com/embed/${v.embedId}?${p}`;
  }
  const iframeHTML = (v, src) => `<iframe src="${src}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(v.title || LABEL[v.interest] + " video")}"></iframe>`;

  function infoHTML(v) {
    return `<div class="info">
        <div class="meta"><span class="tag">${esc(LABEL[v.interest] || v.interest)}</span><span class="creator">${esc(v.creator || "")}</span><a class="yt" href="${esc(v.url)}" target="_blank" rel="noopener">Open in YouTube</a></div>
        <p class="fact">${esc(v.fact.text)}</p>
        <div class="actions">
          <a class="src" href="${esc(v.fact.source_url)}" target="_blank" rel="noopener noreferrer">Source: ${esc(v.fact.source_name)}</a>
          ${likeBtn(v)}
        </div></div>`;
  }
  const slideHTML = (v, i) => `<div class="slide" data-i="${i}"><div class="player"><span class="ph">Loading…</span></div>${infoHTML(v)}</div>`;

  function buildFeed() {
    queue = buildQueue();
    current = -1;
    feedBuilt = true;
    const feed = $("feed");
    feed.innerHTML = queue.map(slideHTML).join("") + `<div class="slide done" data-i="${queue.length}">
        <div class="check">&#10003;</div><h2>You're caught up</h2>
        <p>That's every verified video for your topics. Go do something offline.</p>
        <button class="ghost" id="changeBtn">Pick more topics</button></div>`;
    $("changeBtn").onclick = () => go("topics");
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
    $("feed").querySelectorAll(".slide").forEach((s) => {
      const idx = +s.dataset.i;
      const pl = s.querySelector(".player");
      if (!pl) return;
      const keep = idx === i || idx === i + 1; // only current + next load
      const fr = pl.querySelector("iframe");
      if (!keep && fr) pl.innerHTML = '<span class="ph">Loading…</span>';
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
    sv.add(v.id); sf.add(v.fact.id);
    save(LS.videos, sv); save(LS.facts, sf);
    addHistory(v.id);
  }

  // ---------- player control via official YouTube iframe postMessage API ----------
  function send(s, action) {
    const fr = s && s.querySelector("iframe");
    if (!fr || !fr.contentWindow) return;
    const func = { play: "playVideo", pause: "pauseVideo", mute: "mute", unmute: "unMute" }[action];
    fr.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  }
  function play(s) { send(s, "play"); send(s, muted ? "mute" : "unmute"); }
  function pause(s) { send(s, "pause"); }
  function pauseAll() { $("feed").querySelectorAll(".slide").forEach((s) => s.querySelector("iframe") && pause(s)); }
  $("muteBtn").onclick = () => {
    muted = !muted;
    $("muteBtn").textContent = muted ? "Sound off" : "Sound on";
    $("muteBtn").setAttribute("aria-label", muted ? "Unmute" : "Mute");
    const s = slideEl(current);
    s && send(s, muted ? "mute" : "unmute");
  };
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
      <span class="thumb" style="background-image:url('https://i.ytimg.com/vi/${esc(v.embedId)}/mqdefault.jpg')"></span>
      <span class="item-body"><span class="tag">${esc(LABEL[v.interest] || v.interest)}</span><span class="fact">${esc(v.fact.text)}</span>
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

  // ---------- reset (App tab, triple-tap the title, or ?reset) ----------
  function clearAll() { Object.values(LS).forEach((k) => localStorage.removeItem(k)); }
  function reset() {
    if (!confirm("Reset everything? Clears seen videos, likes, history and topics.")) return;
    clearAll();
    selected = new Set(); queue = []; feedBuilt = false; current = -1;
    $("feed").innerHTML = "";
    go("topics");
  }
  $("resetBtn").onclick = reset;
  let taps = 0, tapT;
  $("brand").onclick = () => { taps++; clearTimeout(tapT); tapT = setTimeout(() => (taps = 0), 600); if (taps >= 3) { taps = 0; reset(); } };
  if (new URLSearchParams(location.search).has("reset")) { clearAll(); selected = new Set(); history.replaceState(null, "", location.pathname); }

  // ---------- PWA ----------
  let deferred;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; $("installBtn").hidden = false; });
  $("installBtn").onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $("installBtn").hidden = true; };
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

  fetch("videos.json", { cache: "no-cache" }).then((r) => r.json()).then((d) => {
    ALL = d.videos || [];
    BYID = Object.fromEntries(ALL.map((v) => [v.id, v]));
    go(selected.size ? "feed" : "topics");
  });
})();
