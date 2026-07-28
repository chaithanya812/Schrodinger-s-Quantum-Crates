/* ==========================================================================
   shell.js — store, nav, theme, progress, keyboard. Loaded on every page.
   Classic script (no modules) so file:// works. Globals: LM.
   ========================================================================== */
(function () {
  "use strict";

  var KEY = "ledgermind-learn";

  /* ---------------- persistence ---------------- */
  var defaults = {
    theme: "dark",
    done: {},        // { sectionId: true }
    cards: {},       // { cardId: "got" | "again" }
    quiz: null,      // { score, total, answers:{}, at }
    sandbox: {},     // { G1: true, ... }
    loop: {}         // { guardrails: true }
  };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaults));
      var o = JSON.parse(raw);
      for (var k in defaults) if (!(k in o)) o[k] = defaults[k];
      return o;
    } catch (e) {
      return JSON.parse(JSON.stringify(defaults));
    }
  }

  var state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var store = {
    get: function (k) { return state[k]; },
    set: function (k, v) { state[k] = v; save(); },
    sub: function (k, k2, v) {
      if (!state[k] || typeof state[k] !== "object") state[k] = {};
      state[k][k2] = v; save();
    },
    subGet: function (k, k2, dflt) {
      var o = state[k];
      if (!o || typeof o !== "object" || !(k2 in o)) return dflt;
      return o[k2];
    },
    reset: function () { state = JSON.parse(JSON.stringify(defaults)); save(); }
  };

  /* ---------------- section registry ---------------- */
  var SECTIONS = [
    { id: "start",      n: "1",  t: "Start Here",        f: "index.html" },
    { id: "modes",      n: "2",  t: "Two Modes",         f: "modes.html" },
    { id: "loop",       n: "3",  t: "The Agent Loop",    f: "loop.html",       star: true },
    { id: "guardrails", n: "4",  t: "The Guardrail Stack", f: "guardrails.html", star: true },
    { id: "breakit",    n: "5",  t: "Break It",          f: "breakit.html" },
    { id: "filemap",    n: "6",  t: "File Map",          f: "filemap.html" },
    { id: "bugs",       n: "7",  t: "The Bugs",          f: "bugs.html" },
    { id: "limits",     n: "8",  t: "Honest Limits",     f: "limits.html" },
    { id: "cos",        n: "9",  t: "How COS Works",     f: "cos.html",        star: true },
    { id: "compare",    n: "10", t: "COS Comparison",    f: "compare.html" },
    { id: "gap",        n: "11", t: "The Gap",           f: "gap.html",        star: true },
    { id: "cards",      n: "12", t: "Concept Cards",     f: "cards.html" },
    { id: "quiz",       n: "13", t: "Self-Test",         f: "quiz.html" }
  ];

  function sectionIndex(id) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].id === id) return i;
    return -1;
  }

  /* ---------------- theme ---------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var b = document.getElementById("theme-btn");
    if (b) {
      b.textContent = t === "dark" ? "☀ Light" : "☾ Dark";
      b.setAttribute("aria-label", "Switch to " + (t === "dark" ? "light" : "dark") + " theme");
    }
  }
  function toggleTheme() {
    var t = store.get("theme") === "dark" ? "light" : "dark";
    store.set("theme", t);
    applyTheme(t);
  }
  // apply immediately (before paint where possible)
  applyTheme(store.get("theme") || "dark");

  /* ---------------- chrome ---------------- */
  function buildChrome(currentId) {
    var done = store.get("done") || {};

    var bar = document.createElement("div");
    bar.id = "progress-bar";
    document.body.appendChild(bar);

    var burger = document.createElement("button");
    burger.className = "hamburger no-print";
    burger.setAttribute("aria-label", "Toggle navigation");
    burger.innerHTML = "&#9776;";
    document.body.appendChild(burger);

    var scrim = document.createElement("div");
    scrim.className = "scrim no-print";
    document.body.appendChild(scrim);

    var side = document.createElement("nav");
    side.className = "sidebar no-print";
    side.setAttribute("aria-label", "Workbook sections");

    var doneCount = 0;
    for (var i = 0; i < SECTIONS.length; i++) if (done[SECTIONS[i].id]) doneCount++;

    var links = "";
    for (var j = 0; j < SECTIONS.length; j++) {
      var s = SECTIONS[j];
      links +=
        '<a href="' + s.f + '" data-sec="' + s.id + '"' +
        (s.id === currentId ? ' class="current' + (done[s.id] ? " done" : "") + '" aria-current="page"'
                            : (done[s.id] ? ' class="done"' : "")) + ">" +
        '<span class="nav-num">' + s.n + "</span>" +
        '<span class="nav-txt">' + s.t + (s.star ? ' <span class="star" title="core">★</span>' : "") + "</span>" +
        '<span class="nav-check" aria-hidden="true">✓</span></a>';
    }

    side.innerHTML =
      '<div class="sidebar-head">' +
        '<p class="brand">Ledger<span>Mind</span> · Learn</p>' +
        '<p class="brand-sub"><span id="done-count">' + doneCount + "</span>/" + SECTIONS.length +
        " sections marked done</p>" +
      "</div>" +
      '<div class="nav">' +
        '<div class="nav-group-label">Your architecture</div>' + links +
      "</div>" +
      '<div class="sidebar-foot">' +
        '<button id="theme-btn" class="sm ghost" type="button"></button>' +
        '<a class="btn sm ghost" href="cram.html" style="text-decoration:none">⚡ Cram</a>' +
        '<button id="help-btn" class="sm ghost" type="button" aria-label="Keyboard shortcuts">?</button>' +
      "</div>";

    document.body.insertBefore(side, document.body.firstChild);

    burger.addEventListener("click", function () {
      side.classList.toggle("open");
      scrim.classList.toggle("open");
    });
    scrim.addEventListener("click", function () {
      side.classList.remove("open");
      scrim.classList.remove("open");
    });

    applyTheme(store.get("theme") || "dark");
    document.getElementById("theme-btn").addEventListener("click", toggleTheme);
    document.getElementById("help-btn").addEventListener("click", showHelp);

    /* progress bar */
    function onScroll() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- in-page heading spy ---------------- */
  function headingSpy() {
    var hs = document.querySelectorAll(".content-inner h2[id]");
    if (!hs.length || !("IntersectionObserver" in window)) return;
    var toc = document.getElementById("page-toc");
    if (!toc) return;
    var items = "";
    for (var i = 0; i < hs.length; i++) {
      items += '<a href="#' + hs[i].id + '" data-h="' + hs[i].id + '">' +
               (hs[i].textContent || "").replace(/^[\s★⭐]+/, "") + "</a>";
    }
    toc.innerHTML = items;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var links = toc.querySelectorAll("a");
        for (var k = 0; k < links.length; k++) {
          links[k].classList.toggle("current", links[k].getAttribute("data-h") === e.target.id);
        }
      });
    }, { rootMargin: "-70px 0px -70% 0px" });
    for (var j = 0; j < hs.length; j++) obs.observe(hs[j]);
  }

  /* ---------------- mark-done + page nav ---------------- */
  function buildFooter(currentId) {
    var inner = document.querySelector(".content-inner");
    if (!inner) return;
    var idx = sectionIndex(currentId);

    /* pages outside the 13 sections (Cram) get a way back, nothing else */
    if (idx === -1) {
      var back = document.createElement("div");
      back.className = "pagenav no-print";
      back.innerHTML = '<a href="index.html"><small>← Back to</small>Start Here</a>' +
                       '<a href="quiz.html" style="text-align:right"><small>Or test yourself</small>Self-Test</a>';
      inner.appendChild(back);
      return;
    }

    /* mark done */
    var md = document.createElement("div");
    md.className = "mark-done no-print";
    var isDone = !!(store.get("done") || {})[currentId];
    if (isDone) md.classList.add("done");
    md.innerHTML =
      '<span>' + (isDone ? "Marked as understood." : "Understood this section?") + "</span>" +
      '<button type="button" id="done-btn">' + (isDone ? "✓ Done — undo" : "Mark as done") + "</button>";
    inner.appendChild(md);
    md.querySelector("#done-btn").addEventListener("click", function () {
      var d = store.get("done") || {};
      d[currentId] = !d[currentId];
      store.set("done", d);
      md.classList.toggle("done", !!d[currentId]);
      md.querySelector("span").textContent = d[currentId] ? "Marked as understood." : "Understood this section?";
      this.textContent = d[currentId] ? "✓ Done — undo" : "Mark as done";
      var link = document.querySelector('.nav a[data-sec="' + currentId + '"]');
      if (link) link.classList.toggle("done", !!d[currentId]);
      var c = 0, dd = store.get("done") || {};
      for (var k in dd) if (dd[k]) c++;
      var el = document.getElementById("done-count");
      if (el) el.textContent = c;
    });

    /* prev / next */
    var pn = document.createElement("div");
    pn.className = "pagenav no-print";
    var prev = idx > 0 ? SECTIONS[idx - 1] : null;
    var next = idx >= 0 && idx < SECTIONS.length - 1 ? SECTIONS[idx + 1] : null;
    pn.innerHTML =
      (prev ? '<a href="' + prev.f + '"><small>← Previous</small>' + prev.t + "</a>" : '<span class="spacer"></span>') +
      (next ? '<a href="' + next.f + '" style="text-align:right"><small>Next →</small>' + next.t + "</a>" : '<span class="spacer"></span>');
    inner.appendChild(pn);
  }

  /* ---------------- shortcuts overlay ---------------- */
  function showHelp() {
    var ov = document.getElementById("help-overlay");
    if (ov) { ov.classList.add("open"); ov.querySelector("button").focus(); return; }
    ov = document.createElement("div");
    ov.id = "help-overlay";
    ov.className = "overlay no-print";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "Keyboard shortcuts");
    ov.innerHTML =
      '<div class="overlay-panel">' +
      '<h3 style="margin-top:0">Keyboard shortcuts</h3>' +
      '<dl class="kv">' +
      "<dt><kbd>j</kbd></dt><dd>Next section</dd>" +
      "<dt><kbd>k</kbd></dt><dd>Previous section</dd>" +
      "<dt><kbd>/</kbd></dt><dd>Focus the filter box on this page</dd>" +
      "<dt><kbd>Space</kbd></dt><dd>Flip flashcard (Concept Cards)</dd>" +
      "<dt><kbd>→</kbd></dt><dd>Step the loop simulator</dd>" +
      "<dt><kbd>t</kbd></dt><dd>Toggle theme</dd>" +
      "<dt><kbd>?</kbd></dt><dd>This panel</dd>" +
      "<dt><kbd>Esc</kbd></dt><dd>Close panels</dd>" +
      "</dl><button type='button' class='primary'>Close</button></div>";
    document.body.appendChild(ov);
    ov.querySelector("button").addEventListener("click", function () { ov.classList.remove("open"); });
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.classList.remove("open"); });
    ov.classList.add("open");
    ov.querySelector("button").focus();
  }

  function keyboard(currentId) {
    document.addEventListener("keydown", function (e) {
      var tag = (e.target.tagName || "").toLowerCase();
      var typing = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;

      if (e.key === "Escape") {
        var ov = document.getElementById("help-overlay");
        if (ov) ov.classList.remove("open");
        document.querySelector(".sidebar").classList.remove("open");
        document.querySelector(".scrim").classList.remove("open");
        if (typing) e.target.blur();
        return;
      }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "/") {
        var f = document.querySelector("[data-filter-input]");
        if (f) { e.preventDefault(); f.focus(); f.select(); }
        return;
      }
      if (e.key === "?") { e.preventDefault(); showHelp(); return; }
      if (e.key === "t") { toggleTheme(); return; }
      var idx = sectionIndex(currentId);
      if (e.key === "j" && idx > -1 && idx < SECTIONS.length - 1) {
        location.href = SECTIONS[idx + 1].f;
      } else if (e.key === "k" && idx > 0) {
        location.href = SECTIONS[idx - 1].f;
      }
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    var currentId = document.body.getAttribute("data-section") || "";
    buildChrome(currentId);
    buildFooter(currentId);
    headingSpy();
    keyboard(currentId);
    if (window.LMHighlight) window.LMHighlight.renderAll();
    document.dispatchEvent(new CustomEvent("lm:ready"));
  }

  window.LM = {
    store: store,
    sections: SECTIONS,
    boot: boot,
    toggleTheme: toggleTheme,
    /* tiny DOM helper */
    el: function (tag, cls, html) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      return e;
    },
    esc: function (s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    money: function (n) {
      return Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
