(function () {
  var root = document.documentElement;

  // ---------- Theme toggle ----------
  var toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(root.getAttribute("data-theme") === "dark"));
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      toggle.setAttribute("aria-pressed", String(next === "dark"));
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // ---------- Reading time (language-aware) ----------
  var firstProse = document.querySelector(".prose");
  var readMins = 1;
  if (firstProse) {
    var words = firstProse.textContent.trim().split(/\s+/).filter(Boolean).length;
    readMins = Math.max(1, Math.round(words / 200));
  }
  function setReadTime(lang) {
    var rt = document.querySelector("[data-readtime]");
    if (rt) rt.textContent = readMins + (lang === "id" ? " menit baca" : " min read");
  }

  // ---------- Language switch (auto-detect set by inline head script) ----------
  function applyLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);

    var tEn = root.getAttribute("data-title-en");
    var tId = root.getAttribute("data-title-id");
    if (lang === "id" && tId) document.title = tId;
    else if (tEn) document.title = tEn;

    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
    setReadTime(lang);
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { applyLang(b.getAttribute("data-set-lang")); });
  });
  applyLang(root.getAttribute("data-lang") || "en");

  // ---------- Active nav ----------
  var file = location.pathname.split("/").pop() || "index.html";
  if (file.indexOf("note-") === 0) file = "notes.html";
  document.querySelectorAll(".nav a[href]").forEach(function (a) {
    if (a.getAttribute("href") === file) a.classList.add("active");
  });

  // ---------- Footer year ----------
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // ---------- Reveal on scroll ----------
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var els = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  // ---------- Table of contents (uses the English prose as reference) ----------
  var toc = document.querySelector("[data-toc]");
  if (toc && firstProse) {
    var heads = firstProse.querySelectorAll("h2, h3");
    if (heads.length) {
      var ol = document.createElement("ol");
      heads.forEach(function (h, i) {
        if (!h.id) h.id = "section-" + (i + 1);
        var li = document.createElement("li");
        if (h.tagName === "H3") li.style.marginLeft = "1em";
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        ol.appendChild(li);
      });
      var label = document.createElement("p");
      label.textContent = "On this page";
      toc.appendChild(label);
      toc.appendChild(ol);
      toc.hidden = false;
    }
  }
})();
