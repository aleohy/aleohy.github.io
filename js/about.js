// About: choose between "Scroll the story" and "Just the text", plus the story's chapter rail and next arrow
(function () {
  var root = document.documentElement;
  var views = document.querySelector(".about-views");
  if (!views) return;

  var chapters = Array.prototype.slice.call(views.querySelectorAll(".chapter"));
  var rail = document.querySelector(".story-rail ol");
  var next = document.querySelector(".story-next");
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fadeObserver = null;
  var current = 0;

  // ---- Choosing a view ----

  function markSwitch(view) {
    document.querySelectorAll(".view-switch [data-view-choice]").forEach(function (a) {
      if (a.getAttribute("data-view-choice") === view) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function show(view, fromUser) {
    root.setAttribute("data-about-view", view);
    markSwitch(view);
    if (view === "story") { watchFades(); setCurrent(currentFromScroll()); }
    if (!fromUser) return;
    try { history.replaceState(null, "", "about.html?view=" + view); } catch (e) {}
    window.scrollTo({ top: 0, behavior: "instant" });
    views.focus({ preventScroll: true });
    if (view === "story") setCurrent(0);
  }

  document.querySelectorAll("[data-view-choice]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      show(a.getAttribute("data-view-choice"), true);
    });
  });

  // ---- Story: fade chapters in as they arrive ----

  function watchFades() {
    if (!("IntersectionObserver" in window)) {
      chapters.forEach(function (c) { c.classList.add("is-in"); });
      return;
    }
    if (fadeObserver) return;
    fadeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); fadeObserver.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    chapters.forEach(function (c) { fadeObserver.observe(c); });
  }

  // ---- Story: chapter rail and next arrow ----

  function goTo(i) {
    var target = chapters[i];
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  var links = chapters.map(function (c, i) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#" + c.id;
    a.innerHTML = '<span class="rail-dot" aria-hidden="true"></span><span class="rail-title"></span>';
    a.querySelector(".rail-title").textContent = c.getAttribute("data-nav");
    a.addEventListener("click", function (e) { e.preventDefault(); goTo(i); });
    li.appendChild(a);
    if (rail) rail.appendChild(li);
    return a;
  });

  function setCurrent(i) {
    current = i;
    links.forEach(function (a, k) {
      if (k === i) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
      a.classList.toggle("is-past", k < i);
    });
    if (rail) rail.parentNode.style.setProperty("--progress", chapters.length > 1 ? i / (chapters.length - 1) : 0);
    if (next) {
      var last = i >= chapters.length - 1;
      next.classList.toggle("is-hidden", last);
      next.setAttribute("aria-hidden", last ? "true" : "false");
      next.tabIndex = last ? -1 : 0;
      if (!last) next.setAttribute("aria-label", "Next: " + chapters[i + 1].getAttribute("data-nav"));
    }
  }

  // The current chapter is the one crossing the middle of the screen
  function currentFromScroll() {
    var mid = window.innerHeight / 2, found = 0;
    chapters.forEach(function (c, i) { if (c.getBoundingClientRect().top <= mid) found = i; });
    return found;
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking || root.getAttribute("data-about-view") !== "story") return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var i = currentFromScroll();
      if (i !== current) setCurrent(i);
    });
  }, { passive: true });

  if (next) next.addEventListener("click", function () { goTo(Math.min(current + 1, chapters.length - 1)); });

  // ---- Start ----
  var start = root.getAttribute("data-about-view");
  if (start === "story" || start === "text") show(start, false);
})();
