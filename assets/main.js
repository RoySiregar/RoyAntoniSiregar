(function () {
  var root = document.documentElement;

  // Theme toggle (persisted; initial theme set by inline head script)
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

  // Active nav link
  var file = (location.pathname.split("/").pop() || "index.html");
  if (file.indexOf("note-") === 0) file = "notes.html";
  document.querySelectorAll(".nav a[href]").forEach(function (a) {
    if (a.getAttribute("href") === file) a.classList.add("active");
  });

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Gentle reveal on scroll (skipped when reduced motion)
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

  // Reading time (fills any [data-readtime])
  var prose = document.querySelector(".prose");
  var rt = document.querySelector("[data-readtime]");
  if (prose && rt) {
    var words = prose.textContent.trim().split(/\s+/).filter(Boolean).length;
    var mins = Math.max(1, Math.round(words / 200));
    rt.textContent = mins + " min read";
  }

  // Auto table of contents from h2/h3 in .prose
  var toc = document.querySelector("[data-toc]");
  if (toc && prose) {
    var heads = prose.querySelectorAll("h2, h3");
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
