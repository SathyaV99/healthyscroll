(() => {
  const INTERESTS = [
    { key: "space", label: "Space", ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/></svg>' },
    { key: "animals", label: "Animals", ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="14" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5-2 3-4 3-4 0-4-3z"/></svg>' },
    { key: "history", label: "History", ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2 10l10-6 10 6z"/></svg>' },
    { key: "science", label: "Science", ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/></svg>' },
  ];
  const LS = { videos: "hs_seen_videos", facts: "hs_seen_facts", interests: "hs_interests" };
  const $ = (id) => document.getElementById(id);
  const load = (k) => { try { return new Set(JSON.parse(localStorage.getItem(k) || "[]")); } catch { return new Set(); } };
  const save = (k, set) => localStorage.setItem(k, JSON.stringify([...set]));

  let ALL = [];
  let selected = new Set(JSON.parse(localStorage.getItem(LS.interests) || "[]"));
  let queue = [];
  let current = -1;
  let muted = true;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function unseen() {
    const sv = load(LS.videos), sf = load(LS.facts);
    return ALL.filter((v) => !sv.has(v.id) && !sf.has(v.fact.id));
  }

  // ---------- picker ----------
  function renderPicker() {
    const avail = unseen();
    $("chips").innerHTML = INTERESTS.map((i) => {
      const n = avail.filter((v) => v.interest === i.key).length;
      return `<button class="chip" data-k="${i.key}" aria-pressed="${selected.has(i.key)}"><span class="ico">${i.ico}</span>${i.label}<span class="n">${n}</span></button>`;
    }).join("");
    $("chips").querySelectorAll(".chip").forEach((b) => b.onclick = () => {
      const k = b.dataset.k;
      selected.has(k) ? selected.delete(k) : selected.add(k);
      b.setAttribute("aria-pressed", selected.has(k));
      updateFoot();
    });
    updateFoot();
  }
  function updateFoot() {
    $("selCount").textContent = `${selected.size} selected`;
    $("startBtn").disabled = selected.size === 0;
  }
  function showPicker() {
    pauseAll();
    $("feedScreen").hidden = true;
    $("picker").hidden = false;
    renderPicker();
  }

  // ---------- feed ----------
  function buildQueue() {
    const seenFacts = new Set();
    const seenVids = new Set();
    const pool = unseen().filter((v) => selected.has(v.interest));
    // round-robin across interests so the feed mixes topics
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

  function embedSrc(v, autoplay) {
    if (v.platform === "youtube") {
      const p = new URLSearchParams({ autoplay: autoplay ? 1 : 0, mute: 1, playsinline: 1, controls: 0, rel: 0, loop: 1, playlist: v.embedId, modestbranding: 1, enablejsapi: 1, origin: location.origin });
      return `https://www.youtube-nocookie.com/embed/${v.embedId}?${p}`;
    }
    if (v.platform === "tiktok") {
      const p = new URLSearchParams({ autoplay: autoplay ? 1 : 0, loop: 1, controls: 0, music_info: 0, description: 0, rel: 0, native_context_menu: 0, closed_caption: 0 });
      return `https://www.tiktok.com/player/v1/${v.embedId}?${p}`;
    }
    if (v.platform === "instagram") return `https://www.instagram.com/reel/${v.embedId}/embed/`;
    return "";
  }

  function slideHTML(v, i) {
    return `<div class="slide" data-i="${i}">
      <div class="player"><span class="ph">Loading…</span></div>
      <div class="tap"></div><div class="paused-ind">&#10074;&#10074;</div>
      <div class="overlay">
        <span class="tag">${esc(v.interest)}</span>
        <div class="creator">${esc(v.creator || "")}</div>
        <div class="fact-label">Fact</div>
        <p class="fact">${esc(v.fact.text)}</p>
        <a class="src" href="${esc(v.fact.source_url)}" target="_blank" rel="noopener noreferrer">Source: ${esc(v.fact.source_name)}</a>
      </div></div>`;
  }

  function startFeed() {
    localStorage.setItem(LS.interests, JSON.stringify([...selected]));
    queue = buildQueue();
    current = -1;
    const feed = $("feed");
    feed.innerHTML = queue.map(slideHTML).join("") + `<div class="slide done" data-i="${queue.length}">
        <div class="check">&#10003;</div><h2>You're caught up</h2>
        <p>That's every verified video for your interests. Go do something offline.</p>
        <button class="ghost" id="changeBtn">Change interests</button></div>`;
    $("changeBtn").onclick = showPicker;
    feed.querySelectorAll(".slide .tap").forEach((t) => t.onclick = () => togglePause(t.parentElement));
    feed.scrollTop = 0;
    $("picker").hidden = true;
    $("feedScreen").hidden = false;
    $("muteBtn").hidden = queue.length === 0;
    observe();
    setCurrent(0);
  }

  let io;
  function observe() {
    io && io.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) setCurrent(+e.target.dataset.i); });
    }, { root: $("feed"), threshold: [0.6] });
    $("feed").querySelectorAll(".slide").forEach((s) => io.observe(s));
  }

  function slideEl(i) { return $("feed").querySelector(`.slide[data-i="${i}"]`); }

  function setCurrent(i) {
    if (i === current) return;
    current = i;
    // only current + next have iframes
    $("feed").querySelectorAll(".slide").forEach((s) => {
      const idx = +s.dataset.i;
      const pl = s.querySelector(".player");
      if (!pl) return;
      const keep = idx === i || idx === i + 1;
      const fr = pl.querySelector("iframe");
      if (!keep && fr) { pl.innerHTML = '<span class="ph">Loading…</span>'; s.classList.remove("paused"); }
      if (keep && !fr) {
        const v = queue[idx];
        pl.innerHTML = `<iframe src="${embedSrc(v, idx === i)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(v.title || v.interest + " video")}"></iframe>`;
        pl.querySelector("iframe").addEventListener("load", () => { if (+s.dataset.i === current) play(s); });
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
  }

  // ---------- player control via official postMessage APIs ----------
  function send(s, action) {
    const fr = s && s.querySelector("iframe");
    if (!fr || !fr.contentWindow) return;
    const v = queue[+s.dataset.i];
    if (v.platform === "youtube") {
      const func = { play: "playVideo", pause: "pauseVideo", mute: "mute", unmute: "unMute" }[action];
      fr.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
    } else if (v.platform === "tiktok") {
      fr.contentWindow.postMessage({ type: action, value: undefined, "x-tiktok-player": true }, "*");
    }
  }
  function play(s) { s.classList.remove("paused"); send(s, "play"); send(s, muted ? "mute" : "unmute"); }
  function pause(s) { send(s, "pause"); }
  function pauseAll() { $("feed").querySelectorAll(".slide").forEach((s) => s.querySelector("iframe") && pause(s)); }
  function togglePause(s) {
    if (s.classList.toggle("paused")) send(s, "pause"); else play(s);
  }
  $("muteBtn").onclick = () => {
    muted = !muted;
    $("muteBtn").textContent = muted ? "Sound off" : "Sound on";
    const s = slideEl(current);
    s && send(s, muted ? "mute" : "unmute");
  };

  // ---------- hidden reset (invisible bottom-right corner, or triple-tap the title) ----------
  function reset() {
    if (!confirm("Reset demo? Clears seen videos, facts and interests.")) return;
    Object.values(LS).forEach((k) => localStorage.removeItem(k));
    selected = new Set();
    showPicker();
  }
  $("resetBtn").onclick = reset;
  let taps = 0, tapT;
  $("brand").onclick = () => { taps++; clearTimeout(tapT); tapT = setTimeout(() => (taps = 0), 600); if (taps >= 3) { taps = 0; reset(); } };
  if (new URLSearchParams(location.search).has("reset")) { Object.values(LS).forEach((k) => localStorage.removeItem(k)); history.replaceState(null, "", location.pathname); }

  $("startBtn").onclick = startFeed;
  $("backBtn").onclick = showPicker;

  fetch("videos.json", { cache: "no-cache" }).then((r) => r.json()).then((d) => { ALL = d.videos || []; showPicker(); });
})();
