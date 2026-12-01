/* ==========================================================================
   Larp Client — website script
   Edit LARP_CONFIG to change the version, download link and Discord invite.
   ========================================================================== */
const LARP_CONFIG = {
  version: "2.0.0",
  // Direct link to the Windows installer. Leave "" to show the button as "coming soon".
  downloadUrl: "https://github.com/LarpClient/larp-client/releases/latest/download/LarpClientSetup.exe",
  installerSize: "9.9 MB",
  discordUrl: "https://discord.gg/yNV2xf3McF",
};

(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- config ---------------- */
  $$("[data-version]").forEach((el) => (el.textContent = LARP_CONFIG.version));
  $$("[data-size]").forEach((el) => (el.textContent = LARP_CONFIG.installerSize));
  $$('[data-link="discord"]').forEach((a) => (a.href = LARP_CONFIG.discordUrl));
  const dl = $("#downloadBtn");
  if (dl) {
    if (LARP_CONFIG.downloadUrl) {
      dl.href = LARP_CONFIG.downloadUrl;
    } else {
      dl.removeAttribute("href");
      dl.setAttribute("aria-disabled", "true");
      $("#downloadNote").textContent = "The download link will be available soon — follow Discord for the release.";
    }
  }
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------- pixel art ---------------- */
  const charSVG = () => `
    <svg class="s-char" viewBox="0 0 16 32" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="4" y="0" width="8" height="8" fill="#f6f6f6"/>
      <rect x="4" y="8" width="8" height="12" fill="#fafafa"/>
      <rect x="0" y="8" width="4" height="12" fill="#eeeeee"/>
      <rect x="12" y="8" width="4" height="12" fill="#d9d9d9"/>
      <rect x="4" y="20" width="4" height="12" fill="#f2f2f2"/>
      <rect x="8" y="20" width="4" height="12" fill="#e2e2e2"/>
      <rect x="4.6" y=".6" width="6.8" height="6.8" fill="none" stroke="#111" stroke-width=".7"/>
      <rect x="6" y="2.6" width="1" height="1.2" fill="#111"/><rect x="9" y="2.6" width="1" height="1.2" fill="#111"/>
      <rect x="6.4" y="5.2" width="3.2" height=".7" fill="#111"/>
      <rect x="7.6" y="8" width=".8" height="12" fill="#111"/>
      <rect x="1.6" y="9.6" width="12.8" height=".8" fill="#111"/>
      <rect x="1.6" y="9.6" width=".8" height="9" fill="#111"/><rect x="13.6" y="9.6" width=".8" height="9" fill="#111"/>
      <rect x="5.6" y="19.6" width="4.8" height=".8" fill="#111"/>
      <rect x="5.6" y="19.6" width=".8" height="11" fill="#111"/><rect x="9.6" y="19.6" width=".8" height="11" fill="#111"/>
      <rect x="4.6" y="30.2" width="1.8" height=".8" fill="#111"/><rect x="9.6" y="30.2" width="1.8" height=".8" fill="#111"/>
    </svg>`;

  const headSVG = (skin, hair, eye = "#222", cls = "") => `
    <svg class="${cls}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="8" height="8" fill="${skin}"/><rect width="8" height="2" fill="${hair}"/>
      <rect y="2" width="1" height="2" fill="${hair}"/><rect x="7" y="2" width="1" height="2" fill="${hair}"/>
      <rect x="1" y="4" width="2" height="1" fill="#fff"/><rect x="2" y="4" width="1" height="1" fill="${eye}"/>
      <rect x="5" y="4" width="2" height="1" fill="#fff"/><rect x="5" y="4" width="1" height="1" fill="${eye}"/>
      <rect x="3" y="6" width="2" height="1" fill="rgba(0,0,0,.35)"/>
    </svg>`;

  const stickHead = (cls = "") => `
    <svg class="${cls}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="8" height="8" fill="#f6f6f6"/><rect x=".5" y=".5" width="7" height="7" fill="none" stroke="#111"/>
      <rect x="2" y="2.5" width="1" height="1.2" fill="#111"/><rect x="5" y="2.5" width="1" height="1.2" fill="#111"/>
      <rect x="2.5" y="5" width="3" height=".8" fill="#111"/>
    </svg>`;

  const grass = (cls = "m-grass") => `
    <svg class="${cls}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="8" height="8" fill="#6a4c33"/><rect x="1" y="4" width="1" height="1" fill="#7d5a3e"/><rect x="5" y="6" width="1" height="1" fill="#533a27"/><rect x="3" y="5" width="1" height="1" fill="#533a27"/><rect x="6" y="4" width="1" height="1" fill="#7d5a3e"/>
      <rect width="8" height="2" fill="#5f9440"/><rect y="2" width="1" height="1" fill="#5f9440"/><rect x="3" y="2" width="2" height="1" fill="#5f9440"/><rect x="7" y="2" width="1" height="1" fill="#5f9440"/><rect x="2" width="1" height="1" fill="#74ab52"/><rect x="6" y="1" width="1" height="1" fill="#74ab52"/>
    </svg>`;

  /* ---------------- launcher mockup ---------------- */
  const NAV = [["start", "Start"], ["instances", "Instancje"], ["mods", "Mody"], ["servers", "Serwery"], ["accounts", "Konta"], ["skins", "Skiny"], ["settings", "Ustawienia"], ["console", "Konsola"]];
  const STATUS = {
    start: ["Gotowy do gry", 0],
    instances: ["5 instancji · 1 wybrana", 0],
    mods: ["Instalowanie: Sodium 0.6", 64],
    skins: ["Skin zapisany", 100],
    settings: ["Ustawienia zapisane", 100],
  };

  const views = {
    start: () => `
      <div class="v-start">
        <div class="s-hero">
          <div class="s-hello">Witaj ponownie,</div>
          <div class="s-name">Gracz</div>
          <div class="s-big">Larp<em>Client</em></div>
          <div class="s-stats">
            <div><small>Instancje</small><b>5</b></div>
            <div><small>Czas gry</small><b>12h</b></div>
            <div><small>Ostatnio</small><b>dziś</b></div>
          </div>
          ${charSVG()}
        </div>
        <div class="s-servers m-panel">
          <div class="m-h"><span>Serwery</span><small>3</small></div>
          <div class="s-srv"><i></i>Hypixel<span>online</span></div>
          <div class="s-srv"><i></i>2b2t<span>online</span></div>
          <div class="s-srv"><i></i>Mój serwer<span>online</span></div>
        </div>
        <div class="s-news">
          <div class="m-sub">Nowości <small>Larp Client</small></div>
          <div class="s-cards">
            <div class="s-card"><small>UPDATE</small><b>Larp Client 2.0</b></div>
            <div class="s-card"><small>FEATURE</small><b>Własne menu w grze</b></div>
            <div class="s-card"><small>MODS</small><b>Fabric i Forge</b></div>
            <div class="s-card"><small>TIP</small><b>Skróty klawiszowe</b></div>
          </div>
        </div>
      </div>`,
    instances: () => `
      <div class="v-inst">
        <div class="v-head"><h4>Instancje<small>5</small></h4><span class="m-btn">+ Nowa</span></div>
        <div class="i-grid">
          ${[["Larp PvP", "1.8.9", "Vanilla", "", true], ["Survival", "1.21.1", "Fabric", "fab"], ["Modpack", "1.20.1", "Forge", "frg"], ["Hardcore", "1.21.4", "Vanilla", ""], ["Creative", "1.20.1", "Fabric", "fab"], ["Snapshot", "1.21.5", "Vanilla", ""]]
            .map(([n, v, l, c, s]) => `<div class="i-card${s ? " sel" : ""}">${grass()}<div><b>${n}</b><small>${v}</small><span class="tag ${c}">${l}</span></div></div>`).join("")}
        </div>
      </div>`,
    mods: () => `
      <div class="v-mods">
        <div class="v-head"><h4>Mody<small>Survival · Fabric 1.21.1</small></h4><span class="m-btn ghost">Zainstalowane (12)</span></div>
        <div class="m-search">Szukaj w Modrinth…<b>Ctrl K</b></div>
        <div class="mod-list">
          ${[["S", "Sodium", "Nowoczesny silnik renderowania", "done"], ["I", "Iris Shaders", "Shadery kompatybilne z OptiFine", ""], ["L", "Lithium", "Optymalizacja logiki gry", "done"], ["M", "Mod Menu", "Lista modów w menu gry", ""]]
            .map(([i, n, d, s]) => `<div class="mod"><i><span>${i}</span></i><div><b>${n}</b><small>${d}</small></div><span class="m-btn ${s}">${s ? "✓ Zainstalowany" : "Instaluj"}</span></div>`).join("")}
        </div>
      </div>`,
    skins: () => `
      <div class="v-skins">
        <div class="v-head"><h4>Skiny</h4><span class="m-btn">Wgraj skin</span></div>
        <div class="k-wrap">
          <div class="k-stage">${charSVG()}</div>
          <div class="k-side">
            <div class="k-seg"><span class="on">Classic</span><span>Slim</span></div>
            <div class="k-grid">
              <div class="on">${stickHead()}</div>
              ${[["#c99b7a", "#3b2a1e"], ["#e8c4a6", "#d9b44a"], ["#8d5a3c", "#151515"], ["#f1d2bc", "#a0402a"], ["#d6d6d6", "#555"], ["#b98463", "#2a2a2a"], ["#efe0d2", "#eeeeee"], ["#a87452", "#6b4a2b"], ["#ddb796", "#1f2a44"]]
                .map(([s, h]) => `<div>${headSVG(s, h)}</div>`).join("")}
            </div>
          </div>
        </div>
      </div>`,
    settings: () => `
      <div class="v-set">
        <div class="v-head"><h4>Ustawienia</h4><span class="m-btn ghost">Przywróć domyślne</span></div>
        <div class="set-grid">
          <div class="set"><h5>Pamięć RAM <small>4096 MB</small></h5><div class="range"><i></i></div><div class="range-l"><span>1 GB</span><span>8 GB</span></div></div>
          <div class="set"><h5>Java</h5><div class="java-row"><b>Automatycznie</b><small>✓ Adoptium 21</small></div><div class="java-row"><b>Rozdzielczość</b><small style="color:#cfd3dc">1920 × 1080</small></div></div>
          <div class="set" style="grid-column:1/3">
            <div class="tgl">Własne menu w grze<i class="on"></i></div>
            <div class="tgl">Automatyczne aktualizacje<i class="on"></i></div>
            <div class="tgl">Zamknij launcher po uruchomieniu gry<i></i></div>
            <div class="tgl">Pokaż konsolę przy starcie<i></i></div>
          </div>
        </div>
      </div>`,
  };

  function mockHTML(active) {
    return `
    <div class="mock" data-view="${active}">
      <div class="m-title m-panel">
        <svg class="m-logo"><use href="#mark"/></svg>
        <span><b>Larp</b> Client</span><span class="m-sep">|</span><span>⚡ 1.8.9</span><span class="m-sep">|</span><span>Gracz</span><span class="m-sep">|</span><span class="m-ok">Gotowy</span>
        <span class="m-win"><span>—</span><span>☐</span><span>✕</span></span>
      </div>
      <div class="m-body">
        <aside class="m-side m-panel">
          <div class="m-side-h"><span>Menu</span><span>8</span></div>
          <div class="m-nav">${NAV.map(([k, n], i) => `<span data-nav="${k}" class="${k === active ? "on" : ""}">${n}<i>[${i + 1}]</i></span>`).join("")}</div>
          <div class="m-user">${stickHead("m-head")}<div><b>Gracz</b><small>Microsoft</small></div></div>
          <div class="m-ver">v${LARP_CONFIG.version}</div>
        </aside>
        <div class="m-views">
          ${Object.keys(views).map((k) => `<div class="m-view${k === active ? " on" : ""}" data-v="${k}">${views[k]()}</div>`).join("")}
        </div>
        <div class="m-bar m-panel">
          <div class="m-inst">${grass()}<div><b>Larp PvP</b><small>1.8.9 · Vanilla</small><small>Custom Menu</small></div></div>
          <div class="m-status"><span class="m-status-t">${STATUS[active][0]}</span><div class="m-track"><i style="width:${STATUS[active][1]}%"></i></div></div>
          <div class="m-play"><span>GRAJ</span></div>
        </div>
      </div>
    </div>`;
  }

  function setView(host, view) {
    const m = host.querySelector(".mock");
    if (!m || m.dataset.view === view) return;
    m.dataset.view = view;
    $$(".m-view", m).forEach((v) => v.classList.toggle("on", v.dataset.v === view));
    $$("[data-nav]", m).forEach((n) => n.classList.toggle("on", n.dataset.nav === view));
    const [t, w] = STATUS[view];
    $(".m-status-t", m).textContent = t;
    $(".m-track i", m).style.width = w + "%";
  }

  $$("[data-mockup]").forEach((host) => {
    host.innerHTML = mockHTML(host.dataset.mockup);
    host.setAttribute("aria-hidden", "true");
  });

  /* ---------------- nav ---------------- */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const menu = $("#mobileMenu");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setMenu(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
  addEventListener("resize", () => { if (innerWidth > 860 && !menu.hidden) setMenu(false); });

  const navMap = { home: "home", showcase: "home", tour: "features", features: "features", screenshots: "screenshots", download: "download", faq: "download" };
  const navLinks = $$("#navLinks a[href^='#']");
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = navMap[en.target.id];
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(navMap).forEach((id) => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* ---------------- reveal on scroll ---------------- */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
  $$(".reveal").forEach((el) => revObs.observe(el));

  /* ---------------- count up ---------------- */
  const cntObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      cntObs.unobserve(en.target);
      const el = en.target, to = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
      if (reduced) return;
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const p = clamp((t - t0) / dur);
        el.textContent = (to * ease(p)).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => cntObs.observe(el));

  /* ---------------- statement words ---------------- */
  const words = $("[data-words]");
  let wordEls = [];
  if (words) {
    const gold = /^(Rust|core,)$/;
    words.innerHTML = words.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w${gold.test(w) ? " gold" : ""}">${w}</span>`).join(" ");
    wordEls = $$(".w", words);
    if (reduced) wordEls.forEach((w) => w.classList.add("on"));
  }

  /* ---------------- story ---------------- */
  const storyHost = $("#storyMock");
  const chapters = $$(".chapter");
  const steps = $$(".story__steps li");
  const storyObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const idx = chapters.indexOf(en.target);
      chapters.forEach((c, i) => c.classList.toggle("is-active", i === idx));
      steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      setView(storyHost, en.target.dataset.view);
    });
  }, { rootMargin: "-48% 0px -48% 0px" });
  chapters.forEach((c) => storyObs.observe(c));
  const storyBar = $("#storyBar");
  const chaptersWrap = $(".story__chapters");

  /* ---------------- scroll-driven loop ---------------- */
  const showcase = $("#showcase");
  const device = $("#showcaseDevice");
  const head = $(".showcase__head");
  const parallax = $$("[data-parallax]");
  let ticking = false;

  function onScroll() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    nav.classList.toggle("is-scrolled", y > 20);

    // showcase: device rises, flattens and scales
    if (showcase && !reduced) {
      const r = showcase.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const e = ease(clamp(p / 0.7));
      const natural = device.offsetWidth * 720 / 1180;
      const navH = 72;
      const maxS = Math.min(1, (vh - navH - 48) / natural);
      // final position: device centred in the space below the navbar
      const targetTop = navH + (vh - navH - natural * maxS) / 2;
      const dyEnd = targetTop - device.parentElement.offsetTop;
      device.style.setProperty("--ds", (0.74 + (maxS - 0.74) * e).toFixed(4));
      device.style.setProperty("--drx", (30 * (1 - e)).toFixed(2) + "deg");
      device.style.setProperty("--dy", (90 * (1 - e) + dyEnd * e).toFixed(1) + "px");
      device.style.setProperty("--dglow", (0.06 + 0.16 * e).toFixed(3));
      head.style.setProperty("--head-o", (1 - clamp((e - 0.35) / 0.4)).toFixed(3));
      head.style.setProperty("--head-y", (-40 * e).toFixed(1) + "px");
    }

    // statement words
    if (wordEls.length && !reduced) {
      const r = words.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3));
      const n = Math.round(p * wordEls.length);
      wordEls.forEach((w, i) => w.classList.toggle("on", i < n));
    }

    // story progress
    if (chaptersWrap) {
      const r = chaptersWrap.getBoundingClientRect();
      const p = clamp((vh * 0.5 - r.top) / r.height);
      storyBar.style.setProperty("--p", p.toFixed(4));
    }

    // parallax
    if (!reduced) {
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax);
        el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
      });
    }
  }
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", requestTick, { passive: true });
  addEventListener("resize", requestTick);
  onScroll();

  /* ---------------- hero tilt ---------------- */
  const tilt = $("#heroTilt");
  const visual = $(".hero__visual");
  if (tilt && !reduced && matchMedia("(hover: hover)").matches) {
    visual.addEventListener("pointermove", (e) => {
      const r = visual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transition = "transform .25s ease-out";
      tilt.style.transform = `rotateY(${(-14 + x * 16).toFixed(2)}deg) rotateX(${(8 - y * 12).toFixed(2)}deg) rotateZ(1deg)`;
      tilt.style.setProperty("--mx", ((x + 0.5) * 100).toFixed(1) + "%");
      tilt.style.setProperty("--my", ((y + 0.5) * 100).toFixed(1) + "%");
    });
    visual.addEventListener("pointerleave", () => { tilt.style.transition = ""; tilt.style.transform = ""; });
  }

  /* ---------------- card spotlight ---------------- */
  $$(".card").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  /* ---------------- particles ---------------- */
  const canvas = $("#particles");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1, parts = [], running = true, mouse = { x: -999, y: -999 };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(110, Math.round((W * H) / 14000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        s: Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1.4,
        vy: -(0.08 + Math.random() * 0.3), vx: (Math.random() - 0.5) * 0.1,
        a: 0.15 + Math.random() * 0.55, t: Math.random() * Math.PI * 2,
        gold: Math.random() < 0.07,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.t += 0.02; p.x += p.vx; p.y += p.vy;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (14000 - d2) / 14000 * 0.9; p.x += dx / 60 * f; p.y += dy / 60 * f; }
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        const a = p.a * (0.6 + 0.4 * Math.sin(p.t));
        ctx.fillStyle = p.gold ? `rgba(207,174,106,${a})` : `rgba(255,255,255,${a})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
    };
    const loop = () => { if (!running) return; draw(); requestAnimationFrame(loop); };
    resize();
    addEventListener("resize", resize);
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
    if (reduced) {
      draw();
    } else {
      // only animate while the hero is on screen
      new IntersectionObserver(([en]) => {
        const was = running;
        running = en.isIntersecting;
        if (running && !was) loop();
      }).observe(hero);
      loop();
    }
  }

  /* ---------------- carousel ---------------- */
  const track = $("#carouselTrack");
  if (track) {
    const slides = $$(".slide", track);
    const dotsWrap = $("#carouselDots");
    const carousel = $("#carousel");
    let idx = 0, timer = null, hovering = false, visible = false;

    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", `Screenshot ${i + 1}`);
      b.addEventListener("click", () => { go(i); restart(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$("button", dotsWrap);

    const offsetFor = (i) => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 28;
      return i * (slides[0].offsetWidth + gap);
    };
    function go(i, animate = true) {
      idx = (i + slides.length) % slides.length;
      track.style.transition = animate ? "" : "none";
      track.style.transform = `translate3d(${-offsetFor(idx)}px,0,0)`;
      slides.forEach((s, k) => { s.classList.toggle("is-active", k === idx); s.setAttribute("aria-hidden", String(k !== idx)); });
      dots.forEach((d, k) => d.setAttribute("aria-selected", String(k === idx)));
    }
    const next = () => go(idx + 1), prev = () => go(idx - 1);
    function restart() {
      clearInterval(timer);
      if (!reduced) timer = setInterval(() => { if (visible && !hovering && !document.hidden) next(); }, 6000);
    }
    $("#shotNext").addEventListener("click", () => { next(); restart(); });
    $("#shotPrev").addEventListener("click", () => { prev(); restart(); });
    slides.forEach((s, k) => s.addEventListener("click", () => { if (k !== idx && !moved) { go(k); restart(); } }));
    carousel.addEventListener("pointerenter", () => (hovering = true));
    carousel.addEventListener("pointerleave", () => (hovering = false));
    new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.3 }).observe(carousel);
    addEventListener("keydown", (e) => {
      if (!visible || /input|textarea/i.test(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight") { next(); restart(); }
      if (e.key === "ArrowLeft") { prev(); restart(); }
    });

    // drag / swipe
    let startX = 0, dx = 0, dragging = false, moved = false;
    carousel.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; moved = false; startX = e.clientX; dx = 0;
    });
    addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 6 && !moved) { moved = true; carousel.classList.add("is-drag"); track.style.transition = "none"; }
      if (moved) track.style.transform = `translate3d(${-offsetFor(idx) + dx}px,0,0)`;
    });
    addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false; carousel.classList.remove("is-drag");
      if (moved) {
        if (dx < -60) next(); else if (dx > 60) prev(); else go(idx);
        restart();
        setTimeout(() => (moved = false), 0);
      }
    });
    carousel.addEventListener("dragstart", (e) => e.preventDefault());
    addEventListener("resize", () => go(idx, false));
    go(0, false);
    restart();
  }

  /* ---------------- FAQ smooth accordion ---------------- */
  $$(".qa").forEach((d) => {
    const sum = $("summary", d), body = $(".qa__body", d);
    let anim = null;
    sum.addEventListener("click", (e) => {
      if (reduced) return;
      e.preventDefault();
      if (anim) anim.cancel();
      if (d.open) {
        const h = body.offsetHeight;
        anim = body.animate({ height: [h + "px", "0px"], opacity: [1, 0] }, { duration: 380, easing: "cubic-bezier(.4,0,.2,1)" });
        anim.onfinish = () => { d.open = false; anim = null; };
      } else {
        d.open = true;
        const h = body.offsetHeight;
        anim = body.animate({ height: ["0px", h + "px"], opacity: [0, 1] }, { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" });
        anim.onfinish = () => (anim = null);
      }
    });
  });
})();
