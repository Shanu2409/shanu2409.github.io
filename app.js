/* Shanukumar Singh, personal site. Everything on the page comes from content.json. */

(function () {
  "use strict";

  var PAGES = [
    { id: "about", label: "About", href: "about.html", n: "01" },
    { id: "experience", label: "Experience", href: "experience.html", n: "02" },
    { id: "projects", label: "Projects", href: "projects.html", n: "03" },
    { id: "publications", label: "Papers", href: "publications.html", n: "04" },
    { id: "skills", label: "Skills", href: "skills.html", n: "05" },
    { id: "contact", label: "Contact", href: "contact.html", n: "06" }
  ];

  var SCHEMES = [
    { id: "paper", label: "Paper", dot: "#ac4429" },
    { id: "ink", label: "Ink", dot: "#2b45c8" },
    { id: "moss", label: "Moss", dot: "#2e6a39" },
    { id: "bloom", label: "Bloom", dot: "#9d2b5c" }
  ];

  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  var num = function (n) { return Number(n).toLocaleString("en-US"); };

  /* ------------------------------------------------------------- theming */

  var store = {
    get: function (k, fallback) {
      try { return localStorage.getItem(k) || fallback; } catch (e) { return fallback; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, v); } catch (e) {}
    }
  };

  function initTheme() {
    var root = document.documentElement;
    var scheme = store.get("scheme", "paper");
    var theme = store.get("theme", window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.setAttribute("data-scheme", scheme);
    root.setAttribute("data-theme", theme);
  }

  function paintSchemeDots(scope) {
    var current = document.documentElement.getAttribute("data-scheme");
    scope.querySelectorAll(".palette-dot").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.scheme === current));
    });
  }

  function buildControls() {
    var dots = SCHEMES.map(function (s) {
      return '<button class="palette-dot" type="button" data-magnetic data-scheme="' + s.id +
        '" style="--dot:' + s.dot + '" aria-label="Colour scheme: ' + esc(s.label) + '" aria-pressed="false"></button>';
    }).join("");

    var toggle =
      '<button class="theme-toggle" type="button" data-magnetic aria-label="Switch theme">' +
        '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5"/></svg>' +
        '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"/></svg>' +
      "</button>";

    return { dots: '<div class="palettes" role="group" aria-label="Colour scheme">' + dots + "</div>", toggle: toggle };
  }

  function wireControls() {
    document.querySelectorAll(".palette-dot").forEach(function (b) {
      b.addEventListener("click", function () {
        document.documentElement.setAttribute("data-scheme", b.dataset.scheme);
        store.set("scheme", b.dataset.scheme);
        document.querySelectorAll(".palettes").forEach(paintSchemeDots);
      });
    });
    document.querySelectorAll(".theme-toggle").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        store.set("theme", next);
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", next === "dark" ? "#0e0f0e" : "#f8f5ef");
      });
    });
    document.querySelectorAll(".palettes").forEach(paintSchemeDots);
  }

  /* ------------------------------------------------------------- chrome */

  function renderChrome(data) {
    var page = document.body.dataset.page || "home";
    var c = buildControls();

    var nav = PAGES.map(function (p) {
      var current = p.id === page ? ' aria-current="page"' : "";
      return '<a href="' + p.href + '"' + current + ">" + esc(p.label) + "</a>";
    }).join("");

    var header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML =
      '<div class="header-inner">' +
        '<a class="brand" href="index.html" aria-label="' + esc(data.site.name) + ', home">' +
          '<span class="mark">SS</span><span class="name">' + esc(data.site.name) + "</span>" +
        "</a>" +
        '<nav class="nav" aria-label="Sections">' + nav + "</nav>" +
        '<div class="controls">' + c.dots + c.toggle +
          '<button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false"><span></span></button>' +
        "</div>" +
      "</div>";

    var menu = document.createElement("div");
    menu.className = "mobile-menu";
    menu.innerHTML =
      PAGES.map(function (p) {
        return '<a href="' + p.href + '">' + esc(p.label) + "<span>" + p.n + "</span></a>";
      }).join("") +
      '<div class="menu-foot">' +
        data.site.links.map(function (l) {
          return '<a href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
        }).join("") +
      "</div>" +
      '<div class="menu-palettes"><span class="palette-label">Scheme</span>' + c.dots + "</div>";

    var progress = document.createElement("div");
    progress.className = "progress";
    progress.setAttribute("aria-hidden", "true");

    document.body.insertBefore(progress, document.body.firstChild);
    document.body.insertBefore(header, progress.nextSibling);
    document.body.insertBefore(menu, header.nextSibling);

    var btn = header.querySelector(".menu-btn");
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });

    wireControls();
  }

  function renderFooter(data) {
    var f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML =
      '<div class="wrap footer-inner">' +
        "<div>" +
          '<p class="fname">' + esc(data.site.name) + "</p>" +
          '<div class="footer-links">' +
            data.site.links.map(function (l) {
              return '<a href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
            }).join("") +
            '<a href="mailto:' + esc(data.site.email) + '">Email</a>' +
          "</div>" +
        "</div>" +
        '<p class="fmeta">' + esc(data.site.location) + "<br>Last updated " + esc(data.site.updated) + "</p>" +
      "</div>";
    document.body.appendChild(f);
  }

  /* ---------------------------------------------------------- components */

  function statBlock(s) {
    return '<div class="stat">' +
      '<p class="num tnum"><span data-count="' + s.value + '">0</span><span class="suffix">' + esc(s.suffix) + "</span></p>" +
      '<p class="label">' + esc(s.label) + "</p>" +
      '<p class="note">' + esc(s.note) + "</p>" +
    "</div>";
  }

  function workCard(p, delay) {
    return '<article class="card reveal" style="--d:' + delay + 'ms">' +
      "<h3>" + esc(p.title) + "</h3>" +
      '<p class="mono muted" style="margin-top:6px">' + esc(p.stack.join(" · ")) + "</p>" +
      "<p>" + esc(p.text) + "</p>" +
      (p.facts ? '<ul class="facts">' + p.facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
    "</article>";
  }

  function repoCard(p, delay) {
    return '<article class="card reveal" style="--d:' + delay + 'ms">' +
      '<div class="top"><h3>' + esc(p.title) + "</h3></div>" +
      '<p class="mono muted" style="margin-top:0">' + esc(p.stack.join(" · ")) + "</p>" +
      "<p>" + esc(p.text) + "</p>" +
      '<a class="card-link" href="' + p.url + '" target="_blank" rel="noopener">View repository <span aria-hidden="true">→</span></a>' +
    "</article>";
  }

  function paperCard(p, delay) {
    return '<button class="paper-card reveal" type="button" data-paper="' + p.id + '" data-cursor="Open" data-tilt style="--d:' + delay + 'ms">' +
      '<span class="ghost" aria-hidden="true">' + esc(p.index) + "</span>" +
      '<span class="pc-top"><span class="pc-venue">' + esc(p.venue) + '</span><span class="pc-date">' + esc(p.details) + "</span></span>" +
      "<h3>" + esc(p.title) + "</h3>" +
      '<span class="pc-foot"><span class="pc-authors">' +
        (p.firstAuthor ? '<span class="fa">First author</span>' : "") +
        esc(p.authors.join(", ")) +
      "</span></span>" +
    "</button>";
  }

  function pageHead(n, eyebrow, title, lead) {
    return '<section class="section page-head"><div class="wrap">' +
      '<p class="eyebrow accent">' + esc(n) + " / " + esc(eyebrow) + "</p>" +
      '<h1 class="display display-l" data-split style="margin-top:14px;max-width:18ch">' + esc(title) + "</h1>" +
      (lead ? '<p class="lead muted" style="margin-top:20px">' + esc(lead) + "</p>" : "") +
    "</div></section>";
  }

  /* ---------------------------------------------------------------- pages */

  function renderHome(d) {
    var statHtml = d.stats.map(statBlock).join("");

    return '<section class="hero">' +
        '<canvas class="hero-canvas" id="hero-canvas" aria-hidden="true"></canvas>' +
        '<div class="wrap">' +
        '<div class="hero-top">' +
          '<p class="eyebrow">' + esc(d.hero.eyebrow) + "</p>" +
          '<span class="hero-status"><span class="dot"></span>' + esc(d.experience[0].title) + " at " + esc(d.experience[0].org) + "</span>" +
        "</div>" +
        '<h1 class="display display-xl">' +
          '<span class="line"><span>Shanukumar</span></span>' +
          '<span class="line"><span>Singh</span></span>' +
        "</h1>" +
        '<p class="hero-lead">' + esc(d.hero.lead) + "</p>" +
        '<p class="hero-sub">' + esc(d.hero.sub) + "</p>" +
        '<div class="hero-actions">' +
          '<a class="btn btn-primary" data-magnetic href="projects.html">See the work <span class="arr" aria-hidden="true">→</span></a>' +
          '<a class="btn" data-magnetic href="publications.html">Read the papers <span class="arr" aria-hidden="true">→</span></a>' +
          '<ul class="hero-links">' +
            '<li><a href="mailto:' + esc(d.site.email) + '">Email</a></li>' +
            d.site.links.slice(0, 3).map(function (l) {
              return '<li><a href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.label) + "</a></li>";
            }).join("") +
          "</ul>" +
        "</div>" +
        '<span class="scroll-hint"><span class="bar"></span>Scroll</span>' +
      "</div></section>" +

      '<div class="stats">' + statHtml + "</div>" +

      '<section class="section"><div class="wrap">' +
        '<div class="section-head">' +
          "<h2 data-split>Selected work</h2>" +
          '<a class="mono link" href="projects.html">All projects</a>' +
        "</div>" +
        '<div class="grid grid-3">' + d.projects.work.map(function (p, i) { return workCard(p, i * 70); }).join("") + "</div>" +
      "</div></section>" +

      '<section class="section"><div class="wrap">' +
        '<div class="section-head">' +
          "<h2 data-split>Six papers from 2024</h2>" +
          '<a class="mono link" href="publications.html">All papers</a>' +
        "</div>" +
        '<p class="body muted reveal" style="margin-top:-10px">' + esc(d.publications.summary) + "</p>" +
        '<div class="paper-grid" style="margin-top:32px">' +
          d.publications.items.slice(0, 3).map(function (p, i) { return paperCard(p, i * 70); }).join("") +
        "</div>" +
      "</div></section>" +

      '<section class="section"><div class="wrap">' +
        '<div class="grid grid-2" style="align-items:start">' +
          '<div class="reveal"><p class="eyebrow">About</p>' +
            '<h2 class="display display-m" data-split style="margin-top:14px">' + esc(d.about.intro) + "</h2>" +
            '<p class="body muted" style="margin-top:18px">' + esc(d.about.paragraphs[1]) + "</p>" +
            '<a class="btn" style="margin-top:24px" href="about.html">More about me <span class="arr" aria-hidden="true">→</span></a>' +
          "</div>" +
          '<div class="reveal" style="--d:120ms">' +
            '<div class="card"><div class="top"><p class="eyebrow">' + esc(d.about.now.label) + '</p><span class="mono muted">' + esc(d.site.updated) + "</span></div>" +
            '<ul class="facts">' + d.about.now.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>" +
          "</div>" +
        "</div>" +
      "</div></section>";
  }

  function renderAbout(d) {
    return pageHead("01", "About", "Software engineer, four years in", "") +
      '<section class="section" style="border-top:0;padding-top:0"><div class="wrap">' +
        '<div class="grid grid-2" style="align-items:start">' +
          '<div class="reveal">' +
            '<p class="body" style="font-size:clamp(1.1rem,1.7vw,1.3rem);max-width:34ch">' + esc(d.about.intro) + "</p>" +
            d.about.paragraphs.map(function (p) { return '<p class="body muted" style="margin-top:18px">' + esc(p) + "</p>"; }).join("") +
          "</div>" +
          '<div class="reveal" style="--d:100ms">' +
            '<div class="card">' +
              '<p class="eyebrow">' + esc(d.about.now.label) + "</p>" +
              '<ul class="facts" style="margin-top:14px">' + d.about.now.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
            "</div>" +
            '<div class="card" style="margin-top:16px">' +
              '<p class="eyebrow">Details</p>' +
              '<ul class="facts" style="margin-top:14px">' +
                d.about.facts.map(function (f) { return "<li><span class=\"muted\">" + esc(f.label) + "</span> " + esc(f.value) + "</li>"; }).join("") +
              "</ul>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div></section>" +

      '<section class="section"><div class="wrap">' +
        '<div class="section-head"><h2 data-split>Education</h2><a class="mono link" href="experience.html">Experience</a></div>' +
        d.education.map(function (e) {
          return '<div class="card reveal" style="max-width:640px">' +
            '<div class="top"><h3>' + esc(e.degree) + '</h3><span class="mono muted">' + esc(e.dates) + "</span></div>" +
            '<p class="muted" style="margin-top:4px">' + esc(e.school) + "</p>" +
            '<p class="mono" style="margin-top:10px">' + esc(e.detail) + "</p>" +
          "</div>";
        }).join("") +
        '<p class="body muted reveal" style="margin-top:24px">' + esc(d.certifications) + "</p>" +
      "</div></section>";
  }

  function renderExperience(d) {
    var roles = d.experience.map(function (r, i) {
      return '<article class="role reveal">' +
        '<div class="role-meta">' +
          '<p class="idx" aria-hidden="true">0' + (i + 1) + "</p>" +
          '<p class="dates">' + esc(r.dates) + "</p>" +
          '<p class="loc">' + esc(r.location) + "</p>" +
        "</div>" +
        "<div>" +
          "<h3>" + esc(r.title) + "</h3>" +
          '<p class="org">' + esc(r.org) + "</p>" +
          '<ul>' + r.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
          '<div class="chips">' + r.stack.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("") + "</div>" +
        "</div>" +
      "</article>";
    }).join("");

    return pageHead("02", "Experience", "Five companies, one internship", "Every role since 2023, in the order it happened.") +
      '<section class="section" style="border-top:0;padding-top:0"><div class="wrap">' + roles + "</div></section>";
  }

  function renderProjects(d) {
    return pageHead("03", "Projects", "Things I built and shipped", "Work I did at a company, then the repositories anyone can read.") +
      '<section class="section" style="border-top:0;padding-top:0"><div class="wrap">' +
        '<div class="section-head"><h2 data-split>At work</h2><span class="mono muted">Shipped to real users</span></div>' +
        '<div class="grid grid-3">' + d.projects.work.map(function (p, i) { return workCard(p, i * 70); }).join("") + "</div>" +
      "</div></section>" +
      '<section class="section"><div class="wrap">' +
        '<div class="section-head"><h2 data-split>Open source</h2><a class="mono link" href="' + d.site.links[1].url + '" target="_blank" rel="noopener">All repositories</a></div>' +
        '<div class="grid grid-2">' + d.projects.openSource.map(function (p, i) { return repoCard(p, i * 70); }).join("") + "</div>" +
      "</div></section>";
  }

  function renderPublications(d) {
    var items = d.publications.items;
    var tags = ["All"].concat(items.reduce(function (acc, p) {
      p.tags.forEach(function (t) { if (acc.indexOf(t) < 0) acc.push(t); });
      return acc;
    }, []));

    var filters = tags.map(function (t, i) {
      return '<button class="filter" type="button" data-filter="' + esc(t) + '" aria-pressed="' + (i === 0) + '">' + esc(t) + "</button>";
    }).join("");

    var metrics = d.publications.metrics.map(function (m) {
      return '<div class="stat"><p class="num tnum"><span data-count="' + m.value + '">0</span></p><p class="label">' + esc(m.label) + "</p></div>";
    }).join("");

    var list = items.map(function (p) {
      return "<li><button type=\"button\" data-paper=\"" + p.id + "\">" +
        '<span class="n">' + esc(p.index) + "</span>" +
        '<span class="t">' + esc(p.title) + "</span>" +
        '<span class="v">' + esc(p.venue) + "</span>" +
        '<span class="y">' + esc(p.details) + "</span>" +
      "</button></li>";
    }).join("");

    return pageHead("04", "Papers", "Six papers, all 2024, every one verifiable",
        "Applied machine learning, security and data studies, published with DOI records while I was finishing my degree.") +
      '<section class="section" style="border-top:0;padding-top:0"><div class="wrap">' +
        '<div class="stats" style="border-radius:0">' + metrics + "</div>" +
        '<p class="body muted" style="margin-top:26px">' + esc(d.publications.summary) + "</p>" +
      "</div></section>" +

      '<section class="section shelf-section" id="shelf-section">' +
        '<div class="shelf-panel">' +
          '<div class="wrap">' +
            '<div class="section-head"><h2 data-split>The shelf</h2><span class="mono muted">Open any cover</span></div>' +
            '<div class="filters">' + filters + "</div>" +
          "</div>" +
          '<div class="shelf" id="shelf"><div class="shelf-track" id="paper-grid">' +
            items.map(function (p, i) { return paperCard(p, i * 60); }).join("") +
          "</div></div>" +
          '<div class="wrap shelf-foot">' +
            '<span class="mono muted shelf-hint">Scroll to move through the shelf</span>' +
            '<span class="shelf-bar" aria-hidden="true"><i></i></span>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section"><div class="wrap">' +
        '<div class="section-head"><h2 data-split>Every paper</h2><span class="mono muted">All six, with venue and date</span></div>' +
        '<ul class="paper-list reveal">' + list + "</ul>" +
      "</div></section>" +
      '<dialog class="paper-dialog" id="paper-dialog" aria-labelledby="dlg-title"></dialog>';
  }

  function renderSkills(d) {
    var marqueeItems = d.skills.reduce(function (acc, g) { return acc.concat(g.items); }, []).slice(0, 18);
    var track = marqueeItems.concat(marqueeItems).map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("");

    var groups = d.skills.map(function (g, i) {
      return '<div class="skill-group reveal" style="--d:' + (i * 60) + 'ms">' +
        "<h3>" + esc(g.group) + "</h3>" +
        "<ul>" + g.items.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
      "</div>";
    }).join("");

    var solvedTotal = d.leetcode.solved;
    var mix = d.leetcode.breakdown.map(function (b) {
      var share = (b.solved / solvedTotal * 100).toFixed(1);
      return '<span style="--w:' + share + '%"></span>';
    }).join("");
    var legend = d.leetcode.breakdown.map(function (b) {
      return '<li><span class="k">' + esc(b.level) + '</span><span class="v">' + num(b.solved) + " of " + num(b.total) + "</span></li>";
    }).join("");

    var awards = d.awards.map(function (a) {
      return '<li><span class="d">' + esc(a.date) + '</span><span><span class="t">' + esc(a.title) + '</span><span class="s">' + esc(a.detail) + "</span></span></li>";
    }).join("");

    return pageHead("05", "Skills", "What I work with", "The tools I reach for, and the fundamentals I keep sharp with.") +
      '<div class="marquee" aria-hidden="true"><div class="marquee-track">' + track + "</div></div>" +

      '<section class="section"><div class="wrap"><div class="skill-groups">' + groups + "</div></div></section>" +

      '<section class="section"><div class="wrap">' +
        '<div class="section-head"><h2 data-split>Problem solving</h2><a class="mono link" href="' + d.leetcode.url + '" target="_blank" rel="noopener">LeetCode profile</a></div>' +
        '<div class="leet">' +
          '<div class="reveal">' +
            '<p class="leet-big tnum"><span data-count="' + d.leetcode.solved + '">0</span><span class="of">of ' + num(d.leetcode.total) + "</span></p>" +
            '<p class="body muted" style="margin-top:6px">problems solved of ' + num(d.leetcode.total) + ", with a " + esc(d.leetcode.acceptance) + " acceptance rate and " + d.leetcode.badges + " badges.</p>" +
            '<p class="mono muted" style="margin-top:14px">' + esc(d.leetcode.languages) + ". Longest streak " + d.leetcode.streak + " days. Global rank " + num(d.leetcode.ranking) + ".</p>" +
            '<p class="mono muted" style="margin-top:10px">' + esc(d.leetcode.note) + "</p>" +
          "</div>" +
          '<div class="reveal" style="--d:120ms"><div class="mix-bar">' + mix + "</div>" +
            '<ul class="mix-legend">' + legend + "</ul>" +
            '<div style="margin-top:26px"><h3 class="mono muted" style="letter-spacing:.16em;text-transform:uppercase;font-size:11px">Competitions</h3>' +
            '<ul class="awards" style="margin-top:10px">' + awards + "</ul></div>" +
          "</div>" +
        "</div>" +
      "</div></section>";
  }

  function renderContact(d) {
    var items = [
      { k: "Email", v: d.site.email, url: "mailto:" + d.site.email },
      { k: "Phone", v: d.site.phone, url: "tel:" + d.site.phone.replace(/[^+\d]/g, "") }
    ].concat(d.site.links.map(function (l) { return { k: l.label, v: l.handle, url: l.url }; }));

    return '<section class="contact-hero"><div class="wrap">' +
        '<p class="eyebrow accent">06 / Contact</p>' +
        '<h1 class="display display-xl" style="margin-top:16px">' + esc(d.contact.heading) + "</h1>" +
        '<p class="body muted" style="margin-top:20px">' + esc(d.contact.note) + "</p>" +
        '<div class="contact-actions">' +
          '<a class="contact-mail link" href="mailto:' + esc(d.site.email) + '">' + esc(d.site.email) + "</a>" +
          '<button class="btn copy-btn" type="button" data-magnetic data-copy="' + esc(d.site.email) + '">' +
            '<span class="copy-text">Copy email</span>' +
          "</button>" +
        "</div>" +
      "</div></section>" +
      '<section class="section" style="border-top:0;padding-top:0"><div class="wrap">' +
        '<div class="contact-grid">' +
          items.map(function (i) {
            return '<a class="contact-item" href="' + esc(i.url) + '"' + (i.url.indexOf("http") === 0 ? ' target="_blank" rel="noopener"' : "") + ">" +
              '<span class="k">' + esc(i.k) + '</span><span class="v">' + esc(i.v) + "</span></a>";
          }).join("") +
        "</div>" +
      "</div></section>";
  }

  var RENDER = {
    home: renderHome,
    about: renderAbout,
    experience: renderExperience,
    projects: renderProjects,
    publications: renderPublications,
    skills: renderSkills,
    contact: renderContact
  };

  /* --------------------------------------------------------------- motion */

  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var run = function (el) {
      var target = Number(el.dataset.count);
      if (reduce) { el.textContent = num(target); return; }
      var start = performance.now();
      var dur = 1300;
      var tick = function (now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = num(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initScrollChrome() {
    var header = document.querySelector(".site-header");
    var progress = document.querySelector(".progress");
    var onScroll = function () {
      var y = window.scrollY || 0;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (progress) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.setProperty("--p", h > 0 ? Math.min(1, y / h).toFixed(4) : 0);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  /* ------------------------------------------------------------ dialogue */

  function initPaperDialog(data) {
    var dlg = document.getElementById("paper-dialog");
    if (!dlg) return;

    var open = function (id) {
      var p = data.publications.items.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      dlg.innerHTML =
        '<div class="dialog-inner">' +
          '<div class="dialog-top">' +
            '<p class="eyebrow accent">' + esc(p.venue) + " · " + esc(p.details) + "</p>" +
            '<button class="dialog-close" type="button" aria-label="Close">✕</button>' +
          "</div>" +
          '<h3 id="dlg-title">' + esc(p.title) + "</h3>" +
          '<p class="authors">' + esc(p.authors.join(", ")) + (p.firstAuthor ? ' <span class="badge">First author</span>' : "") + "</p>" +
          '<div class="meta"><span><b>Journal</b> ' + esc(p.venueFull) + "</span><span><b>Published</b> " + esc(p.details) + "</span><span><b>Field</b> " + esc(p.tags.join(", ")) + "</span></div>" +
          '<p class="abstract">' + esc(p.abstract) + "</p>" +
          '<div class="dialog-links">' +
            '<a class="btn btn-primary" href="' + p.link.url + '" target="_blank" rel="noopener">Read the paper <span class="arr" aria-hidden="true">→</span></a>' +
            '<a class="btn" href="https://www.researchgate.net/profile/Shanukumar-Singh" target="_blank" rel="noopener">ResearchGate</a>' +
          "</div>" +
        "</div>";
      dlg.querySelector(".dialog-close").addEventListener("click", function () { dlg.close(); });
      dlg.showModal();
      document.dispatchEvent(new CustomEvent("dialog:open", { detail: { dialog: dlg } }));
    };

    document.querySelectorAll("[data-paper]").forEach(function (el) {
      el.addEventListener("click", function () { open(el.dataset.paper); });
    });

    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });

    var filters = document.querySelectorAll(".filter");
    var cards = Array.prototype.slice.call(document.querySelectorAll("#paper-grid .paper-card"));
    filters.forEach(function (f) {
      f.addEventListener("click", function () {
        filters.forEach(function (x) { x.setAttribute("aria-pressed", String(x === f)); });
        var tag = f.dataset.filter;
        cards.forEach(function (c) {
          var p = data.publications.items.filter(function (x) { return x.id === c.dataset.paper; })[0];
          var show = tag === "All" || p.tags.indexOf(tag) >= 0;
          c.style.display = show ? "" : "none";
        });
        document.dispatchEvent(new CustomEvent("shelf:filter"));
      });
    });
  }

  /* ----------------------------------------------------------------- boot */

  function boot(data) {
    initTheme();
    renderChrome(data);
    renderFooter(data);

    var main = document.getElementById("main");
    var page = document.body.dataset.page || "home";
    main.innerHTML = (RENDER[page] || renderHome)(data);
    document.title = page === "home"
      ? data.site.name + ", " + data.site.role
      : (PAGES.filter(function (p) { return p.id === page; })[0] || { label: "" }).label + " · " + data.site.name;

    initScrollChrome();
    var hasMotion = document.documentElement.classList.contains("has-motion");
    if (hasMotion && !window.gsap) {
      document.documentElement.classList.remove("has-motion");
      hasMotion = false;
    }
    if (!hasMotion) {
      initReveal();
      initCounters();
    }
    initPaperDialog(data);

    document.documentElement.classList.add("is-ready");
    document.dispatchEvent(new CustomEvent("site:rendered", { detail: { page: page, data: data } }));

    window.setTimeout(function () {
      if (document.documentElement.classList.contains("has-motion") && !window.__motionReady) {
        document.documentElement.classList.remove("has-motion");
        initReveal();
        initCounters();
      }
    }, 2500);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    fetch("content.json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("content.json " + r.status);
        return r.json();
      })
      .then(boot)
      .catch(function (err) {
        var main = document.getElementById("main");
        if (main) {
          main.innerHTML = '<div class="wrap" style="padding:80px 0"><p class="eyebrow accent">Content failed to load</p>' +
            '<h1 class="display display-l" style="margin-top:12px">Shanukumar Singh</h1>' +
            '<p class="body muted" style="margin-top:16px">The page reads its content from content.json, which did not load. ' +
            'Email <a class="link" href="mailto:shanusingh2409@gmail.com">shanusingh2409@gmail.com</a>.</p></div>';
        }
        console.error(err);
      });
  });
})();
