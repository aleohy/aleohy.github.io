// About: choose between "Scroll the story" and "Just the text", remember it, and animate the story
(function () {
  var root = document.documentElement;
  var views = document.querySelector(".about-views");
  if (!views) return;

  var KEY = "about-view";
  var observer = null;

  function markSwitch(view) {
    document.querySelectorAll(".view-switch [data-view-choice]").forEach(function (a) {
      if (a.getAttribute("data-view-choice") === view) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function watchChapters() {
    var chapters = views.querySelectorAll(".chapter");
    if (!("IntersectionObserver" in window)) {
      chapters.forEach(function (c) { c.classList.add("is-in"); });
      return;
    }
    if (observer) return;
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); observer.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    chapters.forEach(function (c) { observer.observe(c); });
  }

  function show(view, fromUser) {
    root.setAttribute("data-about-view", view);
    markSwitch(view);
    if (view === "story") watchChapters();
    if (!fromUser) return;
    try { localStorage.setItem(KEY, view); } catch (e) {}
    try { history.replaceState(null, "", "about.html?view=" + view); } catch (e) {}
    window.scrollTo({ top: 0, behavior: "instant" });
    views.focus({ preventScroll: true });
  }

  document.querySelectorAll("[data-view-choice]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      show(a.getAttribute("data-view-choice"), true);
    });
  });

  var start = root.getAttribute("data-about-view");
  if (start === "story" || start === "text") show(start, false);
})();
