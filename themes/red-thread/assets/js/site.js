/* The Red Thread: site behaviour, no dependencies.
 * - colour scheme toggle (the system setting until the reader picks one; saved in localStorage)
 * - post outline: highlights the current section, marks earlier ones read, grows the thread
 * - Copy buttons on code blocks
 * - click-to-load YouTube players
 * - blog filters by type, and full-text search (Pagefind)
 */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "theme";
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  var current = function () { return root.dataset.theme || (dark.matches ? "dark" : "light"); };

  function ready(fn) {
    if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    // ---- colour scheme
    var toggles = document.querySelectorAll("[data-theme-toggle]");
    var sync = function () {
      var t = current();
      toggles.forEach(function (b) {
        var l = b.querySelector("[data-theme-label]");
        var h = b.querySelector("[data-theme-hint]");
        if (l) l.textContent = l.dataset[t];
        if (h) h.textContent = " " + h.dataset[t];
      });
    };
    toggles.forEach(function (b) {
      b.addEventListener("click", function () {
        var next = current() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try { localStorage.setItem(KEY, next); } catch (e) { /* private mode */ }
        sync();
      });
    });
    if (dark.addEventListener) dark.addEventListener("change", sync);
    sync();

    // ---- keep sticky things below the sticky nav, whatever its height
    var head = document.querySelector("[data-sticky-head]");
    var setTop = function () { if (head) root.style.setProperty("--top-h", head.offsetHeight + "px"); };
    setTop();
    window.addEventListener("resize", setTop);

    // ---- outline
    var navs = document.querySelectorAll("[data-outline]");
    if (navs.length) {
      var ids = [];
      navs[0].querySelectorAll("a[href^='#']").forEach(function (a) { ids.push(decodeURIComponent(a.getAttribute("href").slice(1))); });
      var heads = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
      var labels = document.querySelectorAll("[data-outline-current]");
      var counts = document.querySelectorAll("[data-outline-count]");
      var bars = document.querySelectorAll("[data-outline-progress]");
      var body = document.querySelector(".prose");
      var shown = -2;
      var set = function (idx) {
        if (idx === shown) return;
        shown = idx;
        navs.forEach(function (nav) {
          nav.querySelectorAll("a[href^='#']").forEach(function (a, i) {
            a.classList.toggle("is-read", i < idx);
            a.classList.toggle("is-current", i === idx);
            if (i === idx) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
          });
        });
        var name = idx > -1 ? (heads[idx].dataset.title || heads[idx].textContent) : "Introduction";
        labels.forEach(function (l) { l.textContent = name; });
        counts.forEach(function (c) { c.textContent = Math.max(idx + 1, 0) + "/" + heads.length; });
      };
      var ticking = false;
      var onScroll = function () {
        ticking = false;
        var y = (head ? head.offsetHeight : 0) + 80, idx = -1;
        for (var i = 0; i < heads.length; i++) {
          if (heads[i].getBoundingClientRect().top - y <= 0) idx = i; else break;
        }
        // at the very end of the page, the last section counts as reached even if its heading can't scroll that far
        if (heads.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 &&
            heads[heads.length - 1].getBoundingClientRect().top < window.innerHeight) idx = heads.length - 1;
        set(idx);
        if (body && bars.length) {
          var r = body.getBoundingClientRect();
          var p = Math.min(1, Math.max(0, (y - r.top) / Math.max(1, r.height - window.innerHeight + y)));
          bars.forEach(function (b) { b.style.setProperty("--p", p.toFixed(4)); });
        }
      };
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
      }, { passive: true });
      window.addEventListener("resize", onScroll);
      onScroll();
      // the compact box closes after a jump
      document.querySelectorAll("details[data-outline-box] a").forEach(function (a) {
        a.addEventListener("click", function () { a.closest("details").open = false; });
      });
    }

    // ---- copy buttons
    document.querySelectorAll("figure.code .copy").forEach(function (b) {
      if (!navigator.clipboard) return;
      b.hidden = false;
      var label = b.innerHTML;
      b.addEventListener("click", function () {
        var code = b.closest("figure").querySelector("pre code") || b.closest("figure").querySelector("pre");
        navigator.clipboard.writeText(code.innerText.replace(/\n$/, "")).then(function () {
          b.textContent = "Copied";
          setTimeout(function () { b.innerHTML = label; }, 1600);
        }, function () {
          b.textContent = "Copy failed";
          setTimeout(function () { b.innerHTML = label; }, 1600);
        });
      });
    });

    // ---- YouTube: swap the thumbnail link for the player on click
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-yt]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      var f = document.createElement("iframe");
      var start = a.dataset.ytStart ? "&start=" + encodeURIComponent(a.dataset.ytStart) : "";
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(a.dataset.yt) + "?autoplay=1&rel=0" + start;
      f.title = a.dataset.ytTitle || "YouTube video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      a.replaceWith(f);
      f.focus();
    });

    // ---- blog filters
    var items = document.querySelectorAll(".rows [data-kind]");
    var active = "all";
    var applyFilter = function () {
      var n = 0;
      items.forEach(function (it) {
        var ok = active === "all" || it.dataset.kind === active;
        it.hidden = !ok;
        if (ok) n++;
      });
      document.querySelectorAll("[data-group]").forEach(function (g) {
        g.hidden = !g.querySelector("[data-kind]:not([hidden])");
      });
      document.querySelectorAll("[data-shown]").forEach(function (s) { s.textContent = n; });
      document.querySelectorAll("[data-no-match]").forEach(function (m) { m.hidden = n > 0; });
    };
    document.querySelectorAll("[data-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        active = b.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        applyFilter();
        if (search.run) search.run();
      });
    });

    // ---- search (Pagefind index at /pagefind/, built after hugo in the deploy workflow)
    var search = {};
    var form = document.querySelector("[data-search]");
    if (form) {
      var input = form.querySelector("[data-search-input]");
      var out = form.querySelector("[data-search-results]");
      var pf = null, seq = 0, timer = 0;
      var kindLabel = { post: "Writing", video: "Video", live: "Livestream", talk: "Talk", short: "Short" };
      var esc = function (s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; };
      var load = function () {
        if (!pf) pf = import("/pagefind/pagefind.js");
        return pf;
      };
      search.run = function () {
        var q = input.value.trim();
        var mine = ++seq;
        if (!q) { out.innerHTML = ""; return; }
        load().then(function (p) {
          var opts = {};
          if (active !== "all" && kindLabel[active]) opts.filters = { kind: active === "talk" ? { any: ["Talk", "Podcast"] } : kindLabel[active] };
          return p.search(q, opts);
        }).then(function (res) {
          if (mine !== seq || !res) return;
          var top = res.results.slice(0, 12);
          return Promise.all(top.map(function (r) { return r.data(); })).then(function (rows) {
            if (mine !== seq) return;
            var html = '<p class="find-msg">' + res.results.length + (res.results.length === 1 ? " result" : " results") +
              (res.results.length > rows.length ? ", the best " + rows.length + " below" : "") + ".</p>";
            if (rows.length) {
              html += "<ol>" + rows.map(function (d) {
                return '<li><a href="' + esc(d.url) + '">' + esc((d.meta && d.meta.title) || d.url) + "</a><p>" + d.excerpt + "</p></li>";
              }).join("") + "</ol>";
            }
            out.innerHTML = html;
          });
        }).catch(function (err) {
          if (window.console) console.warn("search:", err);
          if (mine === seq) out.innerHTML = '<p class="find-msg">Search isn’t available in this copy of the site (the index is built when the site is published).</p>';
        });
      };
      input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(search.run, 150); });
      form.addEventListener("submit", function (e) { e.preventDefault(); search.run(); });
      var q0 = new URLSearchParams(location.search).get("q");
      if (q0) { input.value = q0; search.run(); }
      if (location.hash === "#search") input.focus({ preventScroll: false });
    }
  });
})();
