/* =========================================================
   House of YK — interactions & animation
   ========================================================= */
(function () {
  const { products, CATS, art, esc } = window.KA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const inr = (n) => "₹" + n.toLocaleString("en-IN");
  const SHIP = { standard: { label: "Standard (7–10 days)", fee: 0 }, express: { label: "Express (3–5 days)", fee: 249 }, occasion: { label: "On a chosen date", fee: 399 } };

  /* ---------- split hero title into letters ---------- */
  let ci = 0;
  $$("[data-split]").forEach((el) => {
    const txt = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", txt);
    txt.split(" ").forEach((word, wi) => {
      if (wi) { const sp = document.createElement("span"); sp.className = "sp"; el.appendChild(sp); }
      const wd = document.createElement("span");
      wd.className = "wd"; wd.setAttribute("aria-hidden", "true");
      [...word].forEach((ch) => {
        const s = document.createElement("span");
        s.className = "ch"; s.textContent = ch; s.style.setProperty("--cd", 0.35 + ci++ * 0.045 + "s");
        wd.appendChild(s);
      });
      el.appendChild(wd);
    });
  });

  /* ---------- preloader ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!location.hash) window.scrollTo(0, 0);
  const pre = $("#preloader");
  const start = performance.now();
  function finishLoad() {
    const wait = Math.max(0, (reduce ? 300 : 2300) - (performance.now() - start));
    setTimeout(() => {
      pre.classList.add("is-done");
      setTimeout(() => { document.body.classList.remove("is-loading"); document.body.classList.add("is-ready"); if (lenis) lenis.start(); }, reduce ? 0 : 450);
      setTimeout(() => pre.classList.add("is-gone"), 1500);
    }, wait);
  }
  if (document.readyState === "complete") finishLoad(); else addEventListener("load", finishLoad);
  setTimeout(finishLoad, 6000); // safety if fonts hang

  /* ---------- dust / candle motes ---------- */
  (function dust() {
    if (reduce) return;
    const cv = $("#dust"), ctx = cv.getContext("2d");
    let W, H, dpr, parts = [];
    const N = innerWidth < 600 ? 28 : 60;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; }
    size(); addEventListener("resize", size);
    for (let i = 0; i < N; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + 0.4) * dpr, vx: (Math.random() - 0.5) * 0.15, vy: -(Math.random() * 0.25 + 0.05), a: Math.random() * Math.PI * 2 });
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.a += 0.01; p.x += p.vx + Math.sin(p.a) * 0.15; p.y += p.vy * dpr;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        const g = 0.35 + Math.sin(p.a * 2) * 0.25;
        ctx.beginPath(); ctx.fillStyle = `rgba(176,141,87,${g})`; ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      requestAnimationFrame(tick);
    })();
  })();

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    const cur = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
    (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", (e) => {
      const v = !!e.target.closest(".card,.cat");
      cur.classList.toggle("is-view", v);
      cur.classList.toggle("is-hover", !v && !!e.target.closest("a,button,label,input,select,textarea,.floater,.seam__btn,.stat,.tl-item,.step"));
    });
  }

  /* ---------- smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    if (document.body.classList.contains("is-loading")) lenis.stop();
  }
  const lockScroll = (on) => { document.body.classList.toggle("no-scroll", on); if (lenis) on ? lenis.stop() : lenis.start(); };
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -40, duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute("data-goto")) return;
    const id = a.getAttribute("href");
    e.preventDefault();
    if (id.length < 2 || id === "#top") { lenis ? lenis.scrollTo(0, { duration: 1.8 }) : scrollTo({ top: 0, behavior: "smooth" }); return; }
    scrollToEl(document.querySelector(id));
  });

  /* ---------- header ---------- */
  const header = $("#header");
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > 400 && y > lastY && !$("#mmenu").classList.contains("is-open"));
    lastY = y;
  }, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = $("#burger"), mmenu = $("#mmenu");
  const toggleMenu = (open) => {
    open = open ?? !mmenu.classList.contains("is-open");
    mmenu.classList.toggle("is-open", open); burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open); lockScroll(open);
  };
  burger.addEventListener("click", () => toggleMenu());
  $$("#mmenu a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  const observe = (el) => io.observe(el);
  $$(".reveal,.reveal-mask,.step,.tl-item,.seam").forEach(observe);

  /* ---------- word-by-word intro ---------- */
  const rw = $(".reveal-words");
  (function wrapWords(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w.trim()) frag.appendChild(document.createTextNode(w));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = w; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) { n.classList.add("w"); }
    });
  })(rw);
  const words = $$(".w", rw);

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const b = e.target, to = parseFloat(b.dataset.count), dec = +b.dataset.decimal || 0, t0 = performance.now(), dur = reduce ? 1 : 2000;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - k, 4));
      b.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN") + (k === 1 && to > 1000 ? "+" : "");
      if (k < 1) requestAnimationFrame(step);
    })(t0);
    cio.unobserve(b);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((b) => cio.observe(b));

  /* ---------- floating craft objects ---------- */
  const OBJ = {
    button: (c) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><circle cx="50" cy="50" r="44" fill="url(#none)" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="3"/><g fill="#000" fill-opacity=".35"><circle cx="40" cy="40" r="6"/><circle cx="60" cy="40" r="6"/><circle cx="40" cy="60" r="6"/><circle cx="60" cy="60" r="6"/></g><path d="M40 40 L60 60 M60 40 L40 60" stroke="#f3e9d7" stroke-width="4" stroke-linecap="round"/><path d="M22 34 C 28 22, 40 16, 52 16" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    spool: (c) => `<svg viewBox="0 0 100 130"><rect x="20" y="14" width="60" height="12" rx="3" fill="#8a5a2f"/><rect x="26" y="26" width="48" height="74" fill="${c}"/><g stroke="#000" stroke-opacity=".22" stroke-width="2">${[34,44,54,64,74,84,94].map((y) => `<path d="M26 ${y} L74 ${y - 4}"/>`).join("")}</g><rect x="26" y="26" width="12" height="74" fill="#fff" fill-opacity=".18"/><rect x="20" y="100" width="60" height="12" rx="3" fill="#6b4422"/><path d="M74 70 C 96 74, 98 104, 82 118 S 60 128, 66 112" fill="none" stroke="${c}" stroke-width="2.4"/></svg>`,
    thimble: () => `<svg viewBox="0 0 100 110"><path d="M22 96 C 20 50, 30 18, 50 18 S 80 50, 78 96 Z" fill="#c9cbcd"/><path d="M22 96 C 20 50, 30 18, 50 18 S 80 50, 78 96 Z" fill="none" stroke="#7c7e80" stroke-width="2"/><g fill="#7c7e80">${[[42,34],[52,30],[60,36],[36,46],[46,44],[56,44],[66,48],[32,58],[42,56],[52,56],[62,58],[70,62],[34,70],[44,68],[54,68],[64,70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join("")}</g><rect x="18" y="88" width="64" height="12" rx="5" fill="#b08d57"/><path d="M34 30 C 30 44, 28 60, 29 80" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    scissors: () => `<svg viewBox="0 0 120 120"><g fill="none" stroke="#b08d57" stroke-width="6" stroke-linecap="round"><circle cx="30" cy="88" r="14"/><circle cx="56" cy="98" r="14"/></g><path d="M40 78 L104 14 L98 30 L52 84 Z" fill="#c9cbcd" stroke="#7c7e80" stroke-width="1.5"/><path d="M64 90 L110 22 L108 40 L70 94 Z" fill="#dfe0e1" stroke="#7c7e80" stroke-width="1.5"/><circle cx="58" cy="76" r="5" fill="#8a6a3a"/><path d="M18 76 c -8 -10 -2 -22 8 -20" fill="none" stroke="#b08d57" stroke-width="3"/></svg>`,
    needle: () => `<svg viewBox="0 0 160 100"><path d="M10 88 L140 12" stroke="#a9abad" stroke-width="4" stroke-linecap="round"/><path d="M10 88 L140 12" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/><ellipse cx="132" cy="17" rx="5" ry="1.6" transform="rotate(-30 132 17)" fill="#2a1d16"/><path d="M132 17 C 150 30, 150 60, 120 66 S 60 60, 50 90 S 70 100, 90 92" fill="none" stroke="#8e2b2b" stroke-width="2.2" stroke-dasharray="6 3"/></svg>`,
    sprig: () => `<svg viewBox="0 0 120 120"><path d="M20 110 C 40 80, 50 60, 90 20" fill="none" stroke="#5f7d45" stroke-width="3" stroke-dasharray="7 3"/>${[[38, 84, -30], [50, 66, 60], [62, 52, -40], [74, 38, 50]].map(([x, y, r]) => `<path d="M0 0 C 8 -10, 20 -10, 26 0 C 20 6, 8 6, 0 0Z" fill="#87a06a" transform="translate(${x} ${y}) rotate(${r})"/>`).join("")}<g transform="translate(92 18)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-9" rx="6" ry="10" fill="#b0566f" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#e3b04b"/></g></svg>`,
    cushion: () => `<svg viewBox="0 0 120 120"><path d="M50 30 L46 6 M64 32 L74 8 M40 40 L22 18 M76 40 L98 24" stroke="#9a9c9e" stroke-width="2.4"/><circle cx="46" cy="6" r="4" fill="#e3b04b"/><circle cx="74" cy="8" r="4" fill="#2f3e6b"/><circle cx="22" cy="18" r="4" fill="#5f7d45"/><circle cx="98" cy="24" r="4" fill="#b0566f"/><ellipse cx="60" cy="72" rx="50" ry="40" fill="#8e2b2b"/>${[-30, -12, 6, 24].map((x) => `<path d="M${60 + x} 34 C ${60 + x * 1.4} 60, ${60 + x * 1.4} 90, ${60 + x} 110" fill="none" stroke="#6e1a17" stroke-width="2"/>`).join("")}<ellipse cx="44" cy="56" rx="14" ry="8" fill="#fff" fill-opacity=".18"/><path d="M60 26 l4 -8 h-8 z" fill="#5f7d45"/></svg>`,
    hoopMini: () => `<svg viewBox="0 0 120 130"><rect x="52" y="0" width="16" height="12" rx="3" fill="#8a5a2f"/><circle cx="60" cy="68" r="52" fill="#f7efdf"/><g stroke="#8e2b2b" stroke-width="2.6" stroke-linecap="round">${[[44, 52], [56, 52], [68, 52], [76, 52], [38, 62], [50, 62], [62, 62], [74, 62], [44, 72], [56, 72], [68, 72], [50, 82], [62, 82], [56, 92]].map(([x, y]) => `<path d="M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}"/>`).join("")}</g><circle cx="60" cy="68" r="54" fill="none" stroke="#a87444" stroke-width="8"/></svg>`,
  };
  const FLOAT = {
    ".intro": [{ k: "button", c: "#8e2b2b", l: 6, y: 6, s: 70, r: -10, sp: 0.12 }, { k: "spool", c: "#5f7d45", rt: 7, y: 8, s: 84, sp: 0.22 }, { k: "needle", l: 8, y: 66, s: 140, r: 10, sp: -0.08, nm: 1 }, { k: "thimble", rt: 11, y: 70, s: 62, sp: 0.18, nm: 1 }],
    ".story": [{ k: "scissors", rt: 6, y: 2, s: 110, r: -18, sp: 0.18 }, { k: "button", c: "#b08d57", l: 6, y: 4, s: 56, sp: 0.26 }, { k: "sprig", l: 2, y: 90, s: 110, sp: 0.12, nm: 1 }],
    ".collections": [{ k: "cushion", l: 7, y: 6, s: 92, sp: 0.18 }, { k: "spool", c: "#2f3e6b", rt: 9, y: 4, s: 70, hang: 1 }, { k: "button", c: "#5f7d45", rt: 3, y: 88, s: 50, sp: 0.22, nm: 1 }],
    ".shop": [{ k: "spool", c: "#8e2b2b", l: 8, y: 3, s: 74, hang: 1, t: 3.6 }, { k: "spool", c: "#b08d57", l: 14, y: 1, s: 56, hang: 1, t: 4.6, dl: -1.2, nm: 1 }, { k: "hoopMini", rt: 8, y: 4, s: 100, r: 10, sp: 0.16 }, { k: "button", c: "#b0566f", rt: 0.5, y: 96, s: 54, sp: 0.2, nm: 1 }],
    ".bespoke": [{ k: "button", c: "#b08d57", rt: 3, y: 4, s: 60, sp: 0.18 }, { k: "needle", l: 2, y: 88, s: 130, r: -20, sp: 0.1, nm: 1 }],
    ".process": [{ k: "scissors", l: 6, y: 6, s: 100, r: 28, sp: 0.18 }, { k: "button", c: "#2f3e6b", rt: 8, y: 8, s: 58, sp: 0.24 }, { k: "sprig", rt: 4, y: 76, s: 100, r: 90, sp: 0.1, nm: 1 }],
    ".testi": [{ k: "needle", l: 6, y: 18, s: 150, r: -12, sp: 0.14 }, { k: "cushion", rt: 8, y: 50, s: 90, sp: 0.18 }, { k: "button", c: "#8e2b2b", l: 14, y: 72, s: 44, sp: 0.28, nm: 1 }],
    ".final": [{ k: "spool", c: "#b0566f", l: 5, y: 18, s: 78, sp: 0.18 }, { k: "hoopMini", rt: 5, y: 26, s: 108, r: -8, sp: 0.14 }, { k: "thimble", rt: 15, y: 74, s: 50, sp: 0.26, nm: 1 }],
  };
  const floaters = [];
  Object.entries(FLOAT).forEach(([sel, list]) => {
    const sec = $(sel); if (!sec) return;
    list.forEach((f, i) => {
      const el = document.createElement("div");
      el.className = "floater" + (f.hang ? " hang" : "") + (f.nm ? " nm" : "");
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = `${f.l != null ? `left:${f.l}%` : `right:${f.rt}%`};top:${f.y}%;--s:${f.s};--r:${f.r || 0}deg;--t:${f.t || 6 + (i % 3) * 1.5}s;--dl:${f.dl ?? -i * 1.3}s`;
      el.innerHTML = `<span class="floater__in">${OBJ[f.k](f.c)}</span>`;
      el.addEventListener("click", () => { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); });
      sec.prepend(el);
      floaters.push({ el, sec, sp: f.sp || 0 });
    });
  });

  /* ---------- tape measure ---------- */
  const tape = $("#tape");
  let tapeHalf = 1;
  if (tape) {
    let h = "";
    for (let i = 1; i <= 90; i++) { h += `<div class="tape__cm"><span>${i}</span></div>`; if (i % 30 === 0) h += `<div class="tape__cm brand"><span>House of YK ✦ measured twice, stitched once</span></div>`; }
    tape.innerHTML = h + h;
    tapeHalf = tape.scrollWidth / 2;
    addEventListener("resize", () => (tapeHalf = tape.scrollWidth / 2));
  }

  /* ---------- hero needle pulls the thread ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const heroNeedle = (() => {
    const path = $("#threadPath"), nd = $("#heroNeedle");
    if (!path || !nd) return () => {};
    const L = path.getTotalLength();
    path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
    const place = (l) => {
      const a = path.getPointAtLength(Math.max(0, l - 2)), b = path.getPointAtLength(l);
      nd.setAttribute("transform", `translate(${b.x} ${b.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`);
    };
    if (reduce) { path.style.strokeDashoffset = 0; place(L); nd.setAttribute("opacity", 1); return () => {}; }
    let t0 = null, done = false;
    return (t) => {
      if (done || !document.body.classList.contains("is-ready")) return;
      if (t0 === null) t0 = t;
      const k = clamp((t - t0 - 2000) / 3600);
      if (k <= 0) return;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const l = L * e;
      path.style.strokeDashoffset = L - l;
      place(Math.max(2, l));
      nd.setAttribute("opacity", Math.min(1, k * 10));
      if (k >= 1) done = true;
    };
  })();

  /* ---------- the sewing machine (scroll-driven) ---------- */
  const machine = (() => {
    const sec = $("#machine");
    if (!sec) return { read: () => null, write() {} };
    const svg = $("#machineSvg"), wheel = $("#mWheel"), needle = $("#mNeedle"), lever = $("#mLever"), thread = $("#mThread"),
      fabric = $("#mFabric"), sew = $("#sewRect"), glint = $("#mGlint"), count = $("#stitchCount"), prog = $("#mProg"), stages = $$(".mstage", sec);
    const N = 64, TRAVEL = 2300, LEN = TRAVEL / N, CY = 676;
    // build the embroidery pattern (fabric coordinates; needle sits at x=700)
    const PAL = ["#8e2b2b", "#b0566f", "#c4793b", "#2f3e6b", "#e3b04b"];
    const yAt = (x, a) => CY + 13 * Math.sin((x - a) / 52);
    const flw = (x, y, c, r = 11) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((d) => `<ellipse cy="${-r * 0.75}" rx="${r * 0.42}" ry="${r * 0.75}" fill="${c}" transform="rotate(${d})"/>`).join("")}<circle r="${r * 0.32}" fill="#e3b04b"/></g>`;
    const lf = (x, y, up) => `<path d="M0 0 C 7 -9, 18 -9, 24 0 C 18 5, 7 5, 0 0Z" fill="${up ? "#5f7d45" : "#87a06a"}" transform="translate(${x} ${y}) rotate(${up ? -55 : 55})"/>`;
    const vine = (a, b) => {
      let d = `M${a} ${yAt(a, a)}`; for (let x = a; x <= b; x += 8) d += ` L${x} ${yAt(x, a).toFixed(1)}`;
      let o = `<path d="${d}" fill="none" stroke="#4f6b3a" stroke-width="3" stroke-dasharray="10 4" stroke-linecap="round"/>`;
      for (let x = a + 30, i = 0; x < b - 10; x += 46, i++) o += lf(x, yAt(x, a), i % 2);
      for (let x = a + 110, i = 0; x < b - 30; x += 165, i++) o += flw(x, yAt(x, a), PAL[i % PAL.length]);
      return o;
    };
    let pat = `<path d="M730 645 H${700 + TRAVEL + 40}" stroke="#8e2b2b" stroke-width="1.8" stroke-dasharray="8 6"/><path d="M730 707 H${700 + TRAVEL + 40}" stroke="#b08d57" stroke-width="1.8" stroke-dasharray="8 6"/>`;
    pat += vine(730, 1400);
    pat += `<path d="M1430 676 c -8 -12 -26 -6 -18 8 l 18 16 l 18 -16 c 8 -14 -10 -20 -18 -8z" fill="#8e2b2b" transform="translate(0 -14) scale(1)"/>`;
    pat += `<text x="1660" y="696" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="58" fill="#8e2b2b">House of YK</text>`;
    pat += `<path d="M1890 676 c -8 -12 -26 -6 -18 8 l 18 16 l 18 -16 c 8 -14 -10 -20 -18 -8z" fill="#8e2b2b" transform="translate(0 -14)"/>`;
    pat += vine(1930, 700 + TRAVEL + 40);
    $("#mPattern").innerHTML = pat;
    $("#mSketch").innerHTML = pat;
    const setVB = () => svg.setAttribute("viewBox", innerWidth < 900 ? "380 170 840 580" : "0 40 1400 760");
    setVB(); addEventListener("resize", setVB);
    let cur = 0, lastStage = -1, lastCount = -1;
    const smooth = (x) => x * x * (3 - 2 * x);
    function write(p) {
      if (p === null) return;
      cur += (p - cur) * (reduce ? 1 : 0.12);
      if (Math.abs(p - cur) < 0.00002) cur = p;
      const turns = cur * N, k = Math.floor(turns), frac = turns - k, th = turns * Math.PI * 2;
      const d = (1 - Math.cos(th)) / 2;                       // 0 = up, 1 = down
      const off = Math.min(TRAVEL, (k + smooth(clamp((frac - 0.62) / 0.38))) * LEN);
      const ly = -Math.sin(th + 0.9) * 20, dy = d * 42;
      wheel.setAttribute("transform", `rotate(${(turns * 360) % 360} 1205 330)`);
      needle.setAttribute("transform", `translate(0 ${dy.toFixed(2)})`);
      lever.setAttribute("transform", `translate(0 ${ly.toFixed(2)})`);
      fabric.setAttribute("transform", `translate(${(-off).toFixed(2)} 0)`);
      sew.setAttribute("width", 2700 + off);
      glint.setAttribute("opacity", d > 0.8 ? ((d - 0.8) / 0.2).toFixed(2) : 0);
      thread.setAttribute("points", `886,206 790,238 738,256 724,${(296.5 + ly).toFixed(1)} 708,346 688,364 690,540 697,${(588 + dy).toFixed(1)} 700,${(602 + dy).toFixed(1)}`);
      prog.style.transform = `scaleX(${cur.toFixed(4)})`;
      const c = Math.round(cur * 1840);
      if (c !== lastCount) { count.textContent = c.toLocaleString("en-IN"); lastCount = c; }
      const st = Math.min(stages.length - 1, Math.floor(cur * stages.length * 0.999));
      if (st !== lastStage) { stages.forEach((s, i) => s.classList.toggle("is-on", i === st)); lastStage = st; }
    }
    write(0);
    return {
      read(vh) { const b = sec.getBoundingClientRect(); if (b.bottom < -100 || b.top > vh + 100) return null; return clamp(-b.top / (b.height - vh)); },
      write,
    };
  })();

  /* ---------- one animation loop for everything ---------- */
  const tl = $(".timeline"), tlSvg = $(".timeline__thread"), hoop = $(".hero__hoop");
  let mX = 0, mY = 0, pX = 0, pY = 0, lastLit = -1;
  if (fine) addEventListener("mousemove", (e) => { mX = e.clientX / innerWidth - 0.5; mY = e.clientY / innerHeight - 0.5; }, { passive: true });
  if (reduce) { words.forEach((w) => w.classList.add("on")); tlSvg.style.clipPath = "none"; }
  function frame(t) {
    if (lenis) lenis.raf(t);
    const vh = innerHeight, sy = scrollY;
    // ---- reads ----
    const r = tl.getBoundingClientRect(), rr = rw.getBoundingClientRect();
    const mp = machine.read(vh);
    const fl = reduce ? [] : floaters.map((f) => f.sec.getBoundingClientRect());
    // ---- writes ----
    if (!reduce && hoop && sy < vh * 1.3) {
      pX += (mX - pX) * 0.06; pY += (mY - pY) * 0.06;
      const y = Math.min(sy, vh);
      hoop.style.transform = `translate3d(${(pX * -24).toFixed(2)}px,${(y * 0.12 + pY * -24).toFixed(2)}px,0) rotate(${(y * 0.01 + pX * 3).toFixed(3)}deg)`;
    }
    if (!reduce) {
      tlSvg.style.clipPath = `inset(0 0 ${((1 - clamp((vh * 0.7 - r.top) / r.height)) * 100).toFixed(2)}% 0)`;
      const lit = Math.floor(clamp((vh * 0.85 - rr.top) / (rr.height + vh * 0.35)) * words.length * 1.05);
      if (lit !== lastLit) { words.forEach((w, i) => w.classList.toggle("on", i < lit)); lastLit = lit; }
      floaters.forEach((f, i) => {
        const b = fl[i]; if (!f.sp || b.bottom < -200 || b.top > vh + 200) return;
        f.el.style.transform = `translate3d(0,${((b.top + b.height / 2 - vh / 2) * -f.sp).toFixed(1)}px,0)`;
      });
      if (tape) tape.style.transform = `translate3d(${(-(sy * 0.45) % tapeHalf).toFixed(1)}px,0,0)`;
    }
    machine.write(mp);
    heroNeedle(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- magnetic buttons ---------- */
  function magnet(el) {
    if (!fine || reduce) return;
    el.addEventListener("mousemove", (e) => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.25}px, ${(e.clientY - b.top - b.height / 2) * 0.35}px)`; });
    el.addEventListener("mouseleave", () => (el.style.transform = ""));
  }
  $$(".magnetic").forEach(magnet);

  /* ---------- categories ---------- */
  const catArt = { embroidery: ["hoopFloral", "rosewood"], decor: ["mirror", "ochre"], gifting: ["giftBox", "rosewood"], custom: ["namesHoop", "sage"] };
  $("#cats").innerHTML = Object.entries(CATS).map(([k, c], i) => `
    <article class="cat reveal" style="--d:${i * 0.12}s" data-goto="${k}" tabindex="0" role="link" aria-label="${c.name}">
      <div class="cat__art">${art(catArt[k][0], catArt[k][1], i + 2)}</div>
      <div class="cat__body"><span class="cat__num">0${i + 1} — ${products.filter((p) => p.cat === k).length} pieces</span><h3>${c.name}</h3><p>${c.blurb}</p><span class="cat__go">Discover <i></i></span></div>
    </article>`).join("");
  $$(".cat").forEach(observe);
  $$(".cat").forEach((c) => c.addEventListener("keydown", (e) => { if (e.key === "Enter") c.click(); }));

  /* ---------- shop grid ---------- */
  const grid = $("#grid"), more = $("#loadMore");
  const PAGE = innerWidth < 600 ? 8 : 12;
  let filter = "all", shown = PAGE;
  function renderGrid(animate = true) {
    const list = products.filter((p) => filter === "all" || p.cat === filter);
    const slice = list.slice(0, shown);
    grid.innerHTML = slice.map((p, i) => `
      <article class="card" data-id="${p.id}" style="transition-delay:${(i % PAGE) * 0.06}s">
        <div class="card__img">${p.badge ? `<span class="card__badge">${p.badge}</span>` : ""}${art(p.kind, p.pal, p.bg, p.params)}
          <button class="card__add" data-quick="${p.id}">${p.custom ? "Personalise" : "Quick add"}</button></div>
        <div class="card__meta"><div><h3 class="card__name">${p.name}</h3><span class="card__cat">${CATS[p.cat].name}${p.custom ? " · Customisable" : ""}</span></div><span class="card__price">${inr(p.price)}</span></div>
      </article>`).join("");
    more.parentElement.hidden = shown >= list.length;
    $$(".card", grid).forEach((c) => { animate ? observe(c) : c.classList.add("in"); tilt(c); });
  }
  function tilt(card) {
    if (!fine || reduce) return;
    const img = $(".card__img", card);
    card.addEventListener("mousemove", (e) => { const b = img.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; img.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
    card.addEventListener("mouseleave", () => (img.style.transform = ""));
  }
  function setFilter(f) {
    filter = f; shown = PAGE;
    $$(".chip").forEach((c) => c.classList.toggle("is-active", c.dataset.filter === f));
    grid.style.opacity = 0;
    setTimeout(() => { renderGrid(); grid.style.opacity = 1; }, 250);
  }
  grid.style.transition = "opacity .25s";
  $$(".chip").forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
  more.addEventListener("click", () => { shown += PAGE; renderGrid(); });
  renderGrid();

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".card"); if (!card) return;
    const p = products.find((x) => x.id === card.dataset.id);
    if (e.target.closest("[data-quick]") && !p.custom) { addToCart(p, { qty: 1, ship: "standard" }); return; }
    openProduct(p);
  });

  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]"); if (!g) return;
    e.preventDefault(); setFilter(g.dataset.goto);
    scrollToEl($("#shop"));
  });

  /* ---------- live bespoke preview ---------- */
  const liveA = $("#liveA"), liveB = $("#liveB"), liveD = $("#liveDate"), liveArt = $("#liveArt");
  const fmtDate = (v) => { if (!v) return ""; const [y, m, d] = v.split("-"); return `${d} · ${m} · ${y}`; };
  function renderLive() { liveArt.innerHTML = art("namesHoop", "rosewood", 3, { a: liveA.value || "Name", b: liveB.value || "Name", date: fmtDate(liveD.value) }); }
  [liveA, liveB, liveD].forEach((i) => i.addEventListener("input", renderLive));
  renderLive();

  /* ---------- modal helpers ---------- */
  let lastFocus;
  function openModal(m) { lastFocus = document.activeElement; m.classList.add("is-open"); m.setAttribute("aria-hidden", "false"); lockScroll(true); setTimeout(() => $(".modal__x", m)?.focus(), 50); }
  function closeModal(m) { m.classList.remove("is-open"); m.setAttribute("aria-hidden", "true"); if (!$(".modal.is-open,.drawer.is-open")) lockScroll(false); lastFocus?.focus?.(); }
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(m); }));
  addEventListener("keydown", (e) => { if (e.key !== "Escape") return; $$(".modal.is-open").forEach(closeModal); closeDrawer(); if (mmenu.classList.contains("is-open")) toggleMenu(false); });

  /* ---------- product modal ---------- */
  const pModal = $("#pModal"), pmForm = $("#pmForm");
  let current;
  const today = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  const minOcc = new Date(today.getTime() + 5 * 864e5);
  pmForm.deliverOn.min = iso(minOcc);

  function openProduct(p) {
    current = p;
    $("#pmArt").innerHTML = art(p.kind, p.pal, p.bg, p.params);
    $("#pmCat").textContent = CATS[p.cat].name + (p.badge ? " · " + p.badge : "");
    $("#pmTitle").textContent = p.name;
    $("#pmPrice").textContent = inr(p.price);
    $("#pmDesc").textContent = p.desc;
    pmForm.reset(); pmForm.qty.value = 1;
    $("#pmCustom").hidden = !p.custom;
    $("#occasionField").hidden = true;
    updateTotal();
    openModal(pModal);
  }
  function updateTotal() {
    if (!current) return;
    const q = +pmForm.qty.value, ship = pmForm.ship.value;
    $("#pmTotal").textContent = inr(current.price * q + SHIP[ship].fee);
  }
  pmForm.addEventListener("change", (e) => {
    if (e.target.name === "ship") { const occ = e.target.value === "occasion"; $("#occasionField").hidden = !occ; pmForm.deliverOn.required = occ; }
    updateTotal();
  });
  // live-update the hoop when personalising a names product
  pmForm.addEventListener("input", (e) => {
    if (!current || current.kind !== "namesHoop" || !["n1", "n2", "date"].includes(e.target.name)) return;
    const d = current.params || {};
    $("#pmArt").innerHTML = art(current.kind, current.pal, current.bg, { a: pmForm.n1.value || d.a, b: pmForm.n2.value || d.b, date: fmtDate(pmForm.date.value) || d.date });
  });
  $$("[data-q]", pmForm).forEach((b) => b.addEventListener("click", () => { pmForm.qty.value = Math.max(1, Math.min(10, +pmForm.qty.value + +b.dataset.q)); updateTotal(); }));
  pmForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = pmForm;
    const opts = { qty: +f.qty.value, ship: f.ship.value, deliverOn: f.deliverOn.value };
    if (current.custom) Object.assign(opts, { n1: f.n1.value.trim(), n2: f.n2.value.trim(), date: f.date.value, thread: f.thread.value });
    addToCart(current, opts);
    closeModal(pModal);
  });

  /* ---------- cart ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("yk-cart") || "[]"); } catch { cart = []; }
  const save = () => { try { localStorage.setItem("yk-cart", JSON.stringify(cart)); } catch {} };
  const lineTotal = (l) => l.price * l.qty + SHIP[l.ship].fee;
  const subtotal = () => cart.reduce((s, l) => s + lineTotal(l), 0);

  function addToCart(p, opts) {
    cart.push({ key: Date.now() + Math.random(), id: p.id, name: p.name, price: p.price, ...opts });
    save(); renderCart();
    const cc = $("#cartCount"); cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
    toast(`${p.name} added to your basket`);
  }
  function optText(l) {
    const parts = [];
    if (l.n1 || l.n2) parts.push(`Names: ${[l.n1, l.n2].filter(Boolean).join(" & ")}`);
    if (l.date) parts.push(`Date: ${fmtDate(l.date)}`);
    if (l.thread) parts.push(`Thread: ${l.thread}`);
    parts.push(SHIP[l.ship].label + (l.deliverOn ? ` — ${fmtDate(l.deliverOn)}` : ""));
    if (l.qty > 1) parts.push(`Qty ${l.qty}`);
    return parts.map(esc).join("<br>");
  }
  function renderCart() {
    const n = cart.reduce((s, l) => s + l.qty, 0), cc = $("#cartCount");
    cc.textContent = n; cc.classList.toggle("has", n > 0);
    $("#cartItems").innerHTML = cart.length
      ? cart.map((l) => { const p = products.find((x) => x.id === l.id); return `
        <div class="ci"><div class="ci__img">${art(p.kind, p.pal, p.bg, p.kind === "namesHoop" && (l.n1 || l.n2) ? { a: l.n1 || "—", b: l.n2 || "—", date: fmtDate(l.date) } : p.params)}</div>
          <div><h4>${esc(l.name)}</h4><div class="ci__opts">${optText(l)}</div><button class="ci__rm" data-rm="${l.key}">Remove</button></div>
          <div class="ci__price">${inr(lineTotal(l))}</div></div>`; }).join("")
      : `<div class="empty"><span class="script">empty, for now</span>Your basket is waiting for something beautiful.</div>`;
    $("#cartSub").textContent = inr(subtotal());
    $("#toCheckout").disabled = !cart.length;
    $("#toCheckout").style.opacity = cart.length ? 1 : 0.5;
  }
  $("#cartItems").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (!b) return; cart = cart.filter((l) => String(l.key) !== b.dataset.rm); save(); renderCart(); });
  renderCart();

  const drawer = $("#drawer");
  function openDrawer() { lastFocus = document.activeElement; drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); lockScroll(true); }
  function closeDrawer() { if (!drawer.classList.contains("is-open")) return; drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); if (!$(".modal.is-open")) lockScroll(false); }
  $("#cartBtn").addEventListener("click", openDrawer);
  drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close-drawer]")) closeDrawer(); });

  /* ---------- checkout ---------- */
  const co = $("#coModal"), steps = $$(".co__steps span");
  function goStep(i) {
    $$(".co__pane", co).forEach((p, k) => p.classList.toggle("is-on", k === i));
    steps.forEach((s, k) => s.classList.toggle("is-on", k <= i));
    $(".modal__panel", co).scrollTop = 0;
  }
  function summary() {
    const ship = cart.reduce((s, l) => s + SHIP[l.ship].fee, 0), items = subtotal() - ship;
    return `<div><span>Items (${cart.reduce((s, l) => s + l.qty, 0)})</span><span>${inr(items)}</span></div>
      <div><span>Delivery</span><span>${ship ? inr(ship) : "Free"}</span></div>
      <div><span>Gift wrap & wax seal</span><span>Included</span></div>
      <div class="tot"><span>Total</span><b>${inr(subtotal())}</b></div>`;
  }
  $("#toCheckout").addEventListener("click", () => {
    if (!cart.length) return;
    closeDrawer();
    $("#coSummary1").innerHTML = summary(); $("#coSummary2").innerHTML = summary();
    $("#payBtn span").innerHTML = $("#coPay").pm.value === "cod" ? "Place order" : `Pay <b>${inr(subtotal())}</b>`;
    goStep(0); openModal(co);
  });
  $("#coDetails").addEventListener("submit", (e) => { e.preventDefault(); goStep(1); });
  $("#coBack").addEventListener("click", () => goStep(0));
  $("#coPay").addEventListener("change", (e) => {
    if (e.target.name !== "pm") return;
    $$(".paybox", co).forEach((b) => (b.hidden = b.dataset.pm !== e.target.value));
    $("#payBtn span").innerHTML = e.target.value === "cod" ? "Place order" : `Pay <b>${inr(subtotal())}</b>`;
  });
  $("#cardNum").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim(); });
  $("#coPay").addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = $("#payBtn"); btn.classList.add("is-busy"); btn.disabled = true;
    setTimeout(() => {
      btn.classList.remove("is-busy"); btn.disabled = false;
      $("#orderId").textContent = "#YK-" + Math.floor(100000 + Math.random() * 900000);
      cart = []; save(); renderCart();
      $("#coDone").innerHTML = $("#coDone").innerHTML; // restart seal animation
      goStep(2);
    }, 1800);
  });

  /* ---------- testimonials ---------- */
  const quotes = $$("#testi blockquote"), dots = $$("#testiDots button");
  let qi = 0, qTimer;
  function showQ(i) { qi = i; quotes.forEach((q, k) => q.classList.toggle("is-active", k === i)); dots.forEach((d, k) => d.classList.toggle("is-active", k === i)); }
  const autoQ = () => { clearInterval(qTimer); qTimer = setInterval(() => showQ((qi + 1) % quotes.length), 6000); };
  dots.forEach((d, i) => d.addEventListener("click", () => { showQ(i); autoQ(); }));
  autoQ();

  /* ---------- newsletter ---------- */
  $("#newsForm")?.addEventListener("submit", (e) => { e.preventDefault(); e.currentTarget.classList.add("done"); });

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }
})();
