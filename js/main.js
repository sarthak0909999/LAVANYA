/* main.js — Concept 01 interaction layer, vanilla, no dependencies */
/* Guard: everything degrades gracefully; JS-off keeps the page fully readable. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var doc = document;

  /* ---------- Header state: solid after scroll, solid over light sections ---------- */
  var header = doc.querySelector("[data-header]");
  var hero = doc.querySelector(".hero");

  function headerState() {
    if (!header) return;
    var past = window.scrollY > hero.offsetHeight * 0.82 || hero.offsetHeight === 0;
    header.classList.toggle("is-scrolled", past);
    header.classList.toggle("is-solid", past);
    document.body.classList.toggle("has-solid-header", past);
  }
  if (header && hero) {
    window.addEventListener("scroll", headerState, { passive: true });
    window.addEventListener("resize", headerState);
    headerState();
  }

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  var revealEls = doc.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Chapter rail: active section + scroll progress ---------- */
  var railLinks = doc.querySelectorAll("[data-rail-link]");
  var railProgress = doc.querySelector("[data-rail-progress]");
  var sectionEls = doc.querySelectorAll(
    "#top, #atelier, #collections, #arrivals, #campaign, #about, #visit"
  );

  function setActive(id) {
    railLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-rail-link") === id);
    });
  }

  if ("IntersectionObserver" in window) {
    var railIO = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (e) { return e.isIntersecting; });
      if (visible.length) {
        visible.sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        setActive(visible[0].target.id);
      }
    }, { threshold: [0.3, 0.6] });
    sectionEls.forEach(function (sec) { railIO.observe(sec); });
  }

  var rafPending = false;
  function progressUpdate() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(function () {
      rafPending = false;
      if (!railProgress) return;
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      railProgress.style.setProperty("--progress", p.toFixed(4));
    });
  }
  window.addEventListener("scroll", progressUpdate, { passive: true });
  window.addEventListener("resize", progressUpdate);
  progressUpdate();

  /* ---------- Mobile nav ---------- */
  var navToggle = doc.querySelector("[data-nav-toggle]");
  var mobileNav = doc.querySelector("[data-mobile-nav]");

  function closeMobileNav() {
    if (!navToggle || !mobileNav) return;
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeMobileNav();
      } else {
        mobileNav.hidden = false;
        navToggle.setAttribute("aria-expanded", "true");
        navToggle.setAttribute("aria-label", "Close menu");
      }
    });
    mobileNav.querySelectorAll("[data-nav-close]").forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileNav();
    });
  }

  /* ---------- Search panel: filters the on-page index (real, client-side) ---------- */
  var searchOpen = doc.querySelector("[data-search-open]");
  var searchPanel = doc.querySelector("[data-search-panel]");
  var searchInput = doc.querySelector("[data-search-input]");
  var searchResults = doc.querySelector("[data-search-results]");
  var searchStatus = doc.querySelector("[data-search-status]");
  var lastFocus = null;

  /* The index is built from the page itself — nothing fabricated */
  var index = [
    { title: "Lehengas", kind: "Collection", terms: "bridal wedding lehenga", href: "#collections" },
    { title: "Concept Sarees", kind: "Collection", terms: "saree drape handloom", href: "#collections" },
    { title: "Column Skirts", kind: "Collection", terms: "column skirt seam", href: "#collections" },
    { title: "Co-ord Sets", kind: "Collection", terms: "co-ord set occasionwear travel", href: "#collections" },
    { title: "Gowns & Anarkalis", kind: "Collection", terms: "gown anarkali evening", href: "#collections" },
    { title: "Sherwanis", kind: "Collection", terms: "sherwani men ceremony", href: "#collections" },
    { title: "New Arrivals — The Index", kind: "Section", terms: "new arrivals styles volume i", href: "#arrivals" },
    { title: "The Atelier", kind: "Section", terms: "atelier philosophy brand", href: "#atelier" },
    { title: "Veiled in Ivory — Campaign", kind: "Campaign", terms: "campaign volume editorial film", href: "#campaign" },
    { title: "About the House", kind: "Section", terms: "about history house slow method", href: "#about" },
    { title: "Visit & Appointments", kind: "Section", terms: "visit contact store appointment booking address", href: "#visit" }
  ];

  function openSearch() {
    if (!searchPanel || !searchOpen) return;
    lastFocus = doc.activeElement;
    searchPanel.hidden = false;
    searchOpen.setAttribute("aria-expanded", "true");
    window.setTimeout(function () { searchInput && searchInput.focus(); }, 30);
  }
  function closeSearch() {
    if (!searchPanel || !searchOpen) return;
    searchPanel.hidden = true;
    searchOpen.setAttribute("aria-expanded", "false");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function renderResults(q) {
    if (!searchResults) return;
    var query = q.trim().toLowerCase();
    searchResults.innerHTML = "";
    if (!query) {
      if (searchStatus) searchStatus.textContent = "Type to search the atelier index.";
      return;
    }
    var hits = index.filter(function (item) {
      return (item.title + " " + item.kind + " " + item.terms).toLowerCase().indexOf(query) !== -1;
    });
    if (searchStatus) {
      searchStatus.textContent = hits.length
        ? hits.length + (hits.length === 1 ? " result" : " results")
        : "No matches in the demo index — try “lehenga”, “saree”, “visit”.";
    }
    hits.forEach(function (item) {
      var li = doc.createElement("li");
      var a = doc.createElement("a");
      a.href = item.href;
      var t = doc.createElement("span");
      t.textContent = item.title;
      var k = doc.createElement("span");
      k.className = "search-results__kind";
      k.textContent = item.kind;
      a.appendChild(t); a.appendChild(k);
      a.addEventListener("click", closeSearch);
      li.appendChild(a);
      searchResults.appendChild(li);
    });
  }

  if (searchOpen && searchPanel) {
    searchOpen.addEventListener("click", openSearch);
    doc.querySelectorAll("[data-search-close]").forEach(function (el) {
      el.addEventListener("click", closeSearch);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !searchPanel.hidden) closeSearch();
    });
    var searchForm = doc.querySelector("[data-search-form]");
    if (searchForm && searchInput) {
      searchInput.addEventListener("input", function () { renderResults(searchInput.value); });
      searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        renderResults(searchInput.value);
      });
    }
  }

  /* ---------- Enquiry links: preselect the category in the appointment form ---------- */
  var categorySelect = doc.getElementById("ap-category");
  doc.querySelectorAll("[data-enquire]").forEach(function (link) {
    link.addEventListener("click", function () {
      var value = link.getAttribute("data-enquire");
      if (!categorySelect) return;
      var match = Array.prototype.find.call(categorySelect.options, function (opt) {
        return opt.value === value || opt.text === value;
      });
      categorySelect.value = match ? match.value : value;
    });
  });

  /* ---------- Form validation helpers (shared by both forms) ---------- */
  function setError(input, message) {
    var field = input.closest(".field");
    var errorEl = doc.querySelector('[data-error-for="' + input.id + '"]');
    if (field) field.classList.toggle("has-error", Boolean(message));
    if (errorEl) errorEl.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateField(input) {
    var value = input.value.trim();
    if (input.hasAttribute("required") && !value) {
      setError(input, "Required — we cannot hold a slot without this.");
      return false;
    }
    if (input.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(input, "Please enter a valid email address.");
      return false;
    }
    setError(input, "");
    return true;
  }

  /* ---------- Appointment form: validate, then draft a real email ---------- */
  var appointmentForm = doc.querySelector("[data-appointment-form]");
  var appointmentStatus = doc.querySelector("[data-form-status]");

  if (appointmentForm) {
    var fields = appointmentForm.querySelectorAll("input, select, textarea");
    fields.forEach(function (input) {
      input.addEventListener("blur", function () { validateField(input); });
      input.addEventListener("input", function () {
        if (input.closest(".field").classList.contains("has-error")) validateField(input);
      });
    });

    appointmentForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      fields.forEach(function (input) {
        if (!validateField(input)) valid = false;
      });
      if (!valid) {
        if (appointmentStatus) {
          appointmentStatus.textContent = "Please correct the highlighted fields above.";
        }
        var firstError = appointmentForm.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstError) firstError.focus();
        return;
      }

      var data = new FormData(appointmentForm);
      var body =
        "Appointment request via the Lavanya demo site%0D%0A%0D%0A" +
        "Name: " + encodeURIComponent(data.get("name") || "") + "%0D%0A" +
        "Email: " + encodeURIComponent(data.get("email") || "") + "%0D%0A" +
        "Phone: " + encodeURIComponent(data.get("phone") || "—") + "%0D%0A" +
        "Preferred date: " + encodeURIComponent(data.get("date") || "flexible") + "%0D%0A" +
        "Category: " + encodeURIComponent(data.get("category") || "—") + "%0D%0A%0D%0A" +
        "Occasion:%0D%0A" + encodeURIComponent(data.get("message") || "");

      if (appointmentStatus) {
        appointmentStatus.textContent =
          "Validated. Your email client should now open with the request drafted — this demo has no server, so nothing is stored until a backend is connected.";
      }
      window.location.href =
        "mailto:hello@lavanya.example?subject=" +
        encodeURIComponent("Appointment request — Lavanya demo") +
        "&body=" + body;
    });
  }

  /* ---------- Newsletter: validate, honest demo state ---------- */
  var newsForm = doc.querySelector("[data-news-form]");
  var newsStatus = doc.querySelector("[data-news-status]");
  var newsEmail = doc.getElementById("news-email");

  if (newsForm && newsEmail) {
    newsEmail.addEventListener("blur", function () { validateField(newsEmail); });
    newsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateField(newsEmail)) {
        if (newsStatus) newsStatus.textContent = "Please enter a valid email address.";
        return;
      }
      if (newsStatus) {
        newsStatus.textContent =
          "Demo build — no list is connected yet. This address will be wired to Mailchimp or the backend at launch.";
      }
      newsForm.reset();
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = doc.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Brand logo ----------
     When the logo PNG file arrives it is wired in the markup directly
     (assets/img/logo.png), replacing the text wordmark — see README. No probe
     runs here on purpose: a missing-file fetch would log a console 404. */

  /* ---------- Hero slideshow: crossfade engine over 13 extracted frames ----------
   Cut from assets/video/hero.mp4 (the campaign film) — every browser plays it,
   no autoplay policy involved. Reduced motion = first frame only, no drift. */
  var slideshow = doc.querySelector("[data-slideshow]");
  var heroFrames = [
    "assets/img/hero-frames/frame-0.webp",
    "assets/img/hero-frames/frame-22.webp",
    "assets/img/hero-frames/frame-44.webp",
    "assets/img/hero-frames/frame-66.webp",
    "assets/img/hero-frames/frame-88.webp",
    "assets/img/hero-frames/frame-110.webp",
    "assets/img/hero-frames/frame-132.webp",
    "assets/img/hero-frames/frame-154.webp",
    "assets/img/hero-frames/frame-176.webp",
    "assets/img/hero-frames/frame-198.webp",
    "assets/img/hero-frames/frame-220.webp",
    "assets/img/hero-frames/frame-242.webp",
    "assets/img/hero-frames/frame-264.webp"
  ];
  var slideshowReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (slideshow && !slideshowReduce) {
    var layers = [];
    var current = 0;
    var advanceTimer = null;

    heroFrames.forEach(function (src, i) {
      var layer = doc.createElement("div");
      layer.className = "hero-slides__layer";
      layer.style.backgroundImage = "url('" + src + "')";
      slideshow.appendChild(layer);
      layers.push(layer);
    });

    /* Preload the next frame before showing it — never a blank flash */
    function preload(i, cb) {
      var img = new Image();
      img.onload = cb;
      img.onerror = cb;
      img.src = heroFrames[i];
    }

    function show(i) {
      layers.forEach(function (l, idx) { l.classList.toggle("is-active", idx === i); });
      current = i;
    }

    function advance() {
      var next = (current + 1) % layers.length;
      preload(next, function () {
        show(next);
        advanceTimer = window.setTimeout(advance, 2800);
      });
    }

    /* Kick off once the second frame is ready; first frame is the base img */
    preload(1, function () {
      show(1);
      advanceTimer = window.setTimeout(advance, 2800);
    });

    /* Pause the cycle when the tab is hidden (saves cycles, no jank) */
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        if (advanceTimer) { window.clearTimeout(advanceTimer); advanceTimer = null; }
      } else if (!advanceTimer) {
        advance();
      }
    });
  }
})();