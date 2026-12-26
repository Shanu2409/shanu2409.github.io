/* Shanukumar Singh, personal site. Motion layer: GSAP, ScrollTrigger and Lenis, vendored, no build step. */

(function () {
  "use strict";

  var root = document.documentElement;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;

  if (!gsap || !ScrollTrigger) {
    root.classList.remove("has-motion");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  window.__motionReady = true;

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = reduceQuery.matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var lenis = null;
  var vw = window.innerWidth;

  var cssVar = function (name) {
    return getComputedStyle(root).getPropertyValue(name).trim();
  };

  /* ------------------------------------------------------------- smooth scroll */

  function initLenis() {
    if (reduced || typeof window.Lenis !== "function") return;
    lenis = new window.Lenis({
      duration: 1.05,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      touchMultiplier: 1.7,
      wheelMultiplier: 0.95
    });
    lenis.on("scroll", ScrollTrigger.update);
    window.__lenis = lenis;
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70, duration: 1.1 });
    });
  }

  function lockScroll(on) {
    if (lenis) { if (on) { lenis.stop(); } else { lenis.start(); } }
    document.documentElement.classList.toggle("scroll-locked", on);
  }

  /* ---------------------------------------------------------- page transitions */

  var curtain = document.querySelector(".curtain");

  var curtainDone = false;

  function initTransitions() {
    if (!curtain) return;
    if (root.classList.contains("nav-in")) {
      gsap.set(curtain, { yPercent: 0, autoAlpha: 1 });
    } else {
      gsap.set(curtain, { yPercent: 100, autoAlpha: 0 });
      curtainDone = true;
    }

    var leaving = false;
    document.addEventListener("click", function (e) {
      if (leaving || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || a.target === "_blank" || a.hasAttribute("download")) return;
      if (/^(mailto:|tel:|https?:\/\/)/i.test(href) || href.charAt(0) === "#") return;
      if (!/\.html?$/.test(href.split("?")[0])) return;
      if (a.origin && a.origin !== location.origin) return;
      if (reduced) return;

      e.preventDefault();
      leaving = true;
      try { sessionStorage.setItem("nav", "1"); } catch (err) {}
      var label = curtain.querySelector(".curtain-label");
      if (label) label.textContent = (a.dataset.pageLabel || a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 26);
      gsap.to(curtain, {
        autoAlpha: 1, yPercent: 0, duration: 0.62, ease: "power4.inOut",
        onComplete: function () { location.href = a.href; }
      });
      gsap.fromTo(curtain.querySelectorAll(".curtain-mark, .curtain-label"),
        { yPercent: 40, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out", stagger: 0.06, delay: 0.18 });
    });

    window.addEventListener("pageshow", function (e) {
      if (e.persisted) {
        root.classList.remove("nav-in");
        gsap.set(curtain, { yPercent: 100, autoAlpha: 0 });
        leaving = false;
      }
    });
  }

  function curtainOut() {
    if (!curtain || curtainDone) return;
    curtainDone = true;
    root.classList.remove("nav-in");
    if (reduced) { gsap.set(curtain, { yPercent: -100, autoAlpha: 0 }); return; }
    gsap.set(curtain, { autoAlpha: 1, yPercent: 0 });
    gsap.to(curtain, { yPercent: -100, autoAlpha: 0, duration: 0.75, ease: "power4.inOut", delay: 0.05 });
  }

  /* -------------------------------------------------------------------- cursor */

  function initCursor() {
    if (!fine || reduced) return;
    var el = document.createElement("div");
    el.className = "cursor";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="cursor-ring"></span><span class="cursor-dot"></span><span class="cursor-label"></span>';
    document.body.appendChild(el);
    root.classList.add("has-cursor");

    var ring = el.querySelector(".cursor-ring");
    var dot = el.querySelector(".cursor-dot");
    var label = el.querySelector(".cursor-label");
    var toRing = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
    var toRingY = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });
    var toDot = gsap.quickTo(dot, "x", { duration: 0.09, ease: "power2.out" });
    var toDotY = gsap.quickTo(dot, "y", { duration: 0.09, ease: "power2.out" });
    var shown = false;

    document.addEventListener("pointermove", function (e) {
      if (!shown) { shown = true; gsap.to(el, { autoAlpha: 1, duration: 0.3 }); }
      toRing(e.clientX); toRingY(e.clientY);
      toDot(e.clientX); toDotY(e.clientY);
    }, { passive: true });

    document.addEventListener("pointerleave", function () {
      shown = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.2 });
    });

    var active = null;
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest ? e.target.closest("[data-cursor], a, button, .filter, .paper-card") : null;
      if (t === active) return;
      active = t;
      var text = t && t.dataset ? t.dataset.cursor : "";
      el.classList.toggle("is-link", !!t);
      el.classList.toggle("is-label", !!text);
      label.textContent = text || "";
    });

    document.addEventListener("pointerdown", function () { el.classList.add("is-down"); });
    document.addEventListener("pointerup", function () { el.classList.remove("is-down"); });
  }

  /* ------------------------------------------------------------------ magnetic */

  function initMagnetic() {
    if (!fine || reduced) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var toX = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
      var toY = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        toX((e.clientX - (r.left + r.width / 2)) * 0.3);
        toY((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener("pointerleave", function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
      });
    });
  }

  /* --------------------------------------------------------------- split text */

  function splitHeading(el) {
    if (!el || el.dataset.splitDone === "1") return [];
    var text = (el.dataset.splitText || el.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) return [];
    el.dataset.splitText = text;
    el.dataset.splitDone = "1";
    el.textContent = "";

    var words = text.split(" ");
    var spans = [];
    words.forEach(function (w, i) {
      var outer = document.createElement("span");
      outer.className = "w";
      var inner = document.createElement("span");
      inner.className = "wi";
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      spans.push(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });

    /* measure first, then group into lines, so wrapping never disturbs the measurement */
    var tops = spans.map(function (s) { return Math.round(s.offsetTop); });
    var lines = [];
    var currentTop = null;
    spans.forEach(function (s, i) {
      var gap = s.nextSibling; /* the whitespace that follows this word, captured before moving it */
      if (currentTop === null || Math.abs(tops[i] - currentTop) > 3) {
        var ln = document.createElement("span");
        ln.className = "ln";
        el.appendChild(ln);
        lines.push(ln);
        currentTop = tops[i];
      }
      var target = lines[lines.length - 1];
      target.appendChild(s);
      if (gap && gap.nodeType === 3) target.appendChild(gap);
    });

    return Array.prototype.slice.call(el.querySelectorAll(".wi"));
  }

  function unsplitHeading(el) {
    if (el.dataset.splitDone !== "1") return;
    el.textContent = el.dataset.splitText || "";
    el.dataset.splitDone = "0";
  }

  var splitTweens = [];

  function initSplit(scope, animate) {
    scope.querySelectorAll("[data-split]").forEach(function (el) {
      var words = splitHeading(el);
      if (!words.length) return;
      if (reduced || animate === false) { gsap.set(words, { clearProps: "transform,opacity" }); return; }
      splitTweens.push(gsap.from(words, {
        yPercent: 118,
        duration: 0.95,
        ease: "power4.out",
        stagger: 0.022,
        scrollTrigger: { trigger: el, start: "top 92%", once: true }
      }));
    });
  }

  /* ------------------------------------------------------------------- reveals */

  function initReveals(scope) {
    if (reduced) return;
    scope.querySelectorAll(".reveal").forEach(function (el) {
      if (el.closest(".shelf")) return;
      var delay = parseFloat(el.style.getPropertyValue("--d")) || 0;
      gsap.from(el, {
        y: 26,
        autoAlpha: 0,
        duration: 0.9,
        delay: delay / 1000,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 91%", once: true }
      });
    });
  }

  function initMixBars(scope) {
    var bars = scope.querySelectorAll(".mix-bar span");
    if (!bars.length || reduced) return;
    gsap.from(bars, {
      scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power3.out", stagger: 0.09,
      scrollTrigger: { trigger: bars[0], start: "top 92%", once: true }
    });
  }

  /* ------------------------------------------------------------------ counters */

  function initCounters(scope) {
    scope.querySelectorAll("[data-count]").forEach(function (el) {
      var target = Number(el.dataset.count) || 0;
      if (reduced) { el.textContent = target.toLocaleString("en-US"); return; }
      var obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: function () { el.textContent = Math.round(obj.v).toLocaleString("en-US"); },
        scrollTrigger: { trigger: el, start: "top 94%", once: true }
      });
    });
  }

  /* ------------------------------------------------------- horizontal shelf */

  var shelfState = { st: null, tween: null, distance: 0 };

  function initShelf() {
    var shelf = document.getElementById("shelf");
    var track = document.getElementById("paper-grid");
    var panel = document.querySelector(".shelf-panel");
    if (!shelf || !track || !panel) return;

    if (shelfState.st) { shelfState.st.kill(); shelfState.st = null; }
    if (shelfState.tween) { shelfState.tween.kill(); shelfState.tween = null; }
    gsap.set(track, { clearProps: "x" });
    shelf.classList.remove("is-horizontal");
    root.classList.remove("shelf-pinned");

    var wide = window.innerWidth >= 900;
    if (!wide || reduced) { updateShelfBar(0); return; }

    shelf.classList.add("is-horizontal");
    root.classList.add("shelf-pinned");

    var distance = function () { return Math.max(0, track.scrollWidth - shelf.clientWidth); };
    shelfState.distance = distance();

    shelfState.tween = gsap.to(track, {
      x: function () { return -distance(); },
      ease: "none",
      scrollTrigger: {
        trigger: panel,
        start: "top top",
        end: function () { return "+=" + Math.max(240, distance()); },
        pin: true,
        anticipatePin: 1,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: function (self) { updateShelfBar(self.progress); }
      }
    });
    shelfState.st = shelfState.tween.scrollTrigger;

    /* covers drift inside the moving track */
    track.querySelectorAll(".paper-card").forEach(function (card, i) {
      var ghost = card.querySelector(".ghost");
      var drift = i % 2 === 0 ? 90 : -70;
      if (ghost) {
        gsap.fromTo(ghost, { x: drift, rotate: drift > 0 ? 2 : -2 }, {
          x: -drift, rotate: drift > 0 ? -2 : 2, ease: "none",
          scrollTrigger: {
            trigger: card, containerAnimation: shelfState.tween,
            start: "left right", end: "right left", scrub: true
          }
        });
      }
      gsap.fromTo(card, { y: i % 2 === 0 ? 26 : -14 }, {
        y: i % 2 === 0 ? -22 : 18, ease: "none",
        scrollTrigger: {
          trigger: card, containerAnimation: shelfState.tween,
          start: "left right", end: "right left", scrub: true
        }
      });
    });
  }

  function updateShelfBar(p) {
    var bar = document.querySelector(".shelf-bar i");
    if (bar) bar.style.transform = "scaleX(" + Math.max(0.04, Math.min(1, p || 0)) + ")";
  }

  /* --------------------------------------------------------------- marquee */

  function initMarquee(scope) {
    var track = scope.querySelector(".marquee-track");
    if (!track || reduced) return;
    var tween = gsap.to(track, { xPercent: -50, duration: 44, ease: "none", repeat: -1 });
    var marquee = track.parentElement;
    marquee.addEventListener("pointerenter", function () { gsap.to(tween, { timeScale: 0.25, duration: 0.4 }); });
    marquee.addEventListener("pointerleave", function () { gsap.to(tween, { timeScale: 1, duration: 0.6 }); });
    ScrollTrigger.create({
      trigger: marquee,
      start: "top bottom",
      end: "bottom top",
      onUpdate: function (self) {
        var v = self.getVelocity() / 2200;
        gsap.to(tween, { timeScale: 1 + Math.min(2.2, Math.abs(v)), duration: 0.4, overwrite: true });
      }
    });
  }

  /* --------------------------------------------------------------- hero scene */

  function initHeroGL() {
    var canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    if (navigator.connection && navigator.connection.saveData) { canvas.remove(); return; }

    var gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power", premultipliedAlpha: false });
    if (!gl) { canvas.remove(); return; }

    var vert = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    var frag = [
      "precision mediump float;",
      "uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec3 uColor; uniform float uGain;",
      "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
      "float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);",
      "return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}",
      "float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.02;a*=0.5;}return v;}",
      "void main(){",
      "vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;",
      "float t=uTime*0.045;",
      "vec2 q=uv*1.35+uMouse*0.10;",
      "float n=fbm(q+vec2(t*1.1,-t*0.8));",
      "float m=fbm(q*2.3-vec2(t*0.9,t*0.6));",
      "float s=smoothstep(0.34,1.02,n*0.78+m*0.42);",
      "float vig=smoothstep(1.45,0.1,length(uv*vec2(0.78,1.06)));",
      "float a=s*vig*uGain;",
      "gl_FragColor=vec4(uColor*a,a);",
      "}"
    ].join("");

    var compile = function (type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    };
    var vs = compile(gl.VERTEX_SHADER, vert);
    var fs = compile(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) { canvas.remove(); return; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var uRes = gl.getUniformLocation(prog, "uRes");
    var uTime = gl.getUniformLocation(prog, "uTime");
    var uMouse = gl.getUniformLocation(prog, "uMouse");
    var uColor = gl.getUniformLocation(prog, "uColor");
    var uGain = gl.getUniformLocation(prog, "uGain");

    var mouse = { x: 0, y: 0 };
    var target = { x: 0, y: 0 };
    var rgb = [0.67, 0.27, 0.16];
    var running = true;
    var visible = true;
    var start = performance.now();

    var hexToRgb = function (hex) {
      var h = hex.replace("#", "");
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
    };

    var paint = function () {
      var accent = cssVar("--accent") || "#ac4429";
      rgb = hexToRgb(accent.indexOf("#") === 0 ? accent : "#ac4429");
      var dark = root.getAttribute("data-theme") === "dark";
      gl.uniform3f(uColor, rgb[0], rgb[1], rgb[2]);
      gl.uniform1f(uGain, dark ? 0.72 : 0.42);
    };

    var resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.35 : 1.6);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    };

    var frame = function (now) {
      if (!running) return;
      resize();
      mouse.x += (target.x - mouse.x) * 0.05;
      mouse.y += (target.y - mouse.y) * 0.05;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) requestAnimationFrame(frame);
    };

    paint();
    resize();
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, 12.0);
    gl.uniform2f(uMouse, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!reduced) requestAnimationFrame(frame);

    window.addEventListener("pointermove", function (e) {
      target.x = (e.clientX / window.innerWidth - 0.5) * 1.6;
      target.y = (0.5 - e.clientY / window.innerHeight) * 1.2;
    }, { passive: true });

    window.addEventListener("resize", function () { if (!reduced) return; resize(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          visible = en.isIntersecting;
          if (visible && !reduced && !running) { running = true; requestAnimationFrame(frame); }
          if (!visible) running = false;
        });
      }, { threshold: 0 }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { running = false; }
      else if (visible && !reduced && !running) { running = true; requestAnimationFrame(frame); }
    });

    var mo = new MutationObserver(paint);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-scheme"] });
  }

  /* ----------------------------------------------------------------- spotlight */

  function initSpotlight(scope) {
    if (!fine || reduced) return;
    scope.querySelectorAll(".card, .contact-item, .paper-card").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(2) + "%");
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(2) + "%");
      }, { passive: true });
    });
  }

  function initTilt(scope) {
    if (!fine || reduced) return;
    scope.querySelectorAll("[data-tilt]").forEach(function (el) {
      var rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
      var ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });
      gsap.set(el, { transformPerspective: 900, transformOrigin: "center" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        rx(((e.clientY - r.top) / r.height - 0.5) * -7);
        ry(((e.clientX - r.left) / r.width - 0.5) * 9);
      });
      el.addEventListener("pointerleave", function () {
        gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.7, ease: "power3.out" });
      });
    });
  }

  /* ------------------------------------------------------------ home entrance */

  function initHeroIntro(scope) {
    var hero = scope.querySelector(".hero");
    if (!hero || reduced) return;
    var lines = hero.querySelectorAll("h1 .line > span");
    var tl = gsap.timeline({ delay: 0.35, defaults: { ease: "power3.out" } });
    tl.fromTo(lines, { yPercent: 112 }, { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "power4.out" }, 0)
      .from(hero.querySelectorAll(".hero-top > *"), { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 0.1)
      .from([hero.querySelector(".hero-lead"), hero.querySelector(".hero-sub")], { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.5)
      .from(hero.querySelectorAll(".hero-actions > *"), { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.06 }, 0.66)
      .from(hero.querySelector(".scroll-hint"), { autoAlpha: 0, duration: 0.6 }, 0.9);

    gsap.to(hero.querySelector(".hero-canvas"), {
      yPercent: 12,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* ---------------------------------------------------------------- dialog */

  function initDialogMotion() {
    document.addEventListener("dialog:open", function (e) {
      var dlg = e.detail && e.detail.dialog;
      if (!dlg) return;
      lockScroll(true);
      if (reduced) return;
      gsap.from(dlg.querySelectorAll(".dialog-inner > *"), {
        y: 18, autoAlpha: 0, duration: 0.6, ease: "power3.out", stagger: 0.045, delay: 0.05
      });
    });
    document.addEventListener("close", function (e) {
      if (e.target && e.target.classList && e.target.classList.contains("paper-dialog")) lockScroll(false);
    }, true);
    document.addEventListener("click", function (e) {
      var dlg = document.querySelector(".paper-dialog[open]");
      if (dlg && e.target === dlg) lockScroll(false);
    });
  }

  /* ------------------------------------------------------------------ menu */

  function initMenuMotion() {
    var btn = document.querySelector(".menu-btn");
    var menu = document.querySelector(".mobile-menu");
    if (!btn || !menu) return;
    btn.addEventListener("click", function () {
      var open = document.body.classList.contains("menu-open");
      lockScroll(open);
      if (!open || reduced) return;
      gsap.from(menu.querySelectorAll("a"), { y: 24, autoAlpha: 0, duration: 0.5, ease: "power3.out", stagger: 0.05, delay: 0.12 });
    });
  }

  /* ------------------------------------------------------------------ copy */

  function initCopy(scope) {
    scope.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.dataset.copy;
        var done = function () {
          var label = btn.querySelector(".copy-text");
          if (!label) return;
          var old = label.textContent;
          label.textContent = "Copied";
          btn.classList.add("is-copied");
          setTimeout(function () { label.textContent = old; btn.classList.remove("is-copied"); }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (err) {}
          document.body.removeChild(ta);
          done();
        }
      });
    });
  }

  /* -------------------------------------------------------------------- build */

  function buildPage(detail) {
    var scope = document.getElementById("main") || document.body;
    var page = (detail && detail.page) || document.body.dataset.page;

    initHeroIntro(scope);
    initSplit(scope);
    initReveals(scope);
    initCounters(scope);
    initMixBars(scope);
    initShelf();
    initMarquee(scope);
    initSpotlight(scope);
    initTilt(scope);
    initMagnetic();
    initCopy(scope);
    if (page === "home") setTimeout(function () { initHeroGL(); }, 260);

    ScrollTrigger.refresh();
  }

  /* --------------------------------------------------------------- lifecycle */

  document.addEventListener("site:rendered", function (e) {
    buildPage(e.detail);
    curtainOut();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  });

  var refreshTimer;
  window.addEventListener("resize", function () {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      var delta = Math.abs(window.innerWidth - vw);
      vw = window.innerWidth;
      var wasWide = root.classList.contains("shelf-pinned");
      initShelf();
      if (delta > 90) {
        splitTweens.forEach(function (t) { t.kill(); });
        splitTweens = [];
        document.querySelectorAll("[data-split]").forEach(unsplitHeading);
        initSplit(document.getElementById("main") || document.body, false);
      }
      ScrollTrigger.refresh();
    }, 240);
  });

  document.addEventListener("shelf:filter", function () {
    setTimeout(function () { initShelf(); ScrollTrigger.refresh(); }, 60);
  });

  initTransitions();
  initLenis();
  initCursor();
  initDialogMotion();
  initMenuMotion();

  /* if the render never arrives, lift the curtain anyway */
  setTimeout(curtainOut, 1600);
})();
