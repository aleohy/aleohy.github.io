// Mobile nav toggle
(function () {
  var toggle = document.querySelector(".nav-toggle");
  if (!toggle) return;
  var header = document.querySelector(".site-header");

  toggle.addEventListener("click", function () {
    var open = header.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && header.classList.contains("nav-open")) {
      header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });
})();

// Home: the puck nearest the cursor lights up its ring
(function () {
  var art = document.querySelector(".door-art");
  if (!art || !window.matchMedia("(hover: hover)").matches) return;

  var pucks = Array.prototype.slice.call(art.querySelectorAll(".puck"));
  var current = null;

  art.addEventListener("mousemove", function (e) {
    var nearest = null;
    var best = Infinity;
    pucks.forEach(function (p) {
      var r = p.getBoundingClientRect();
      var dx = r.left + r.width / 2 - e.clientX;
      var dy = r.top + r.height / 2 - e.clientY;
      var d = dx * dx + dy * dy;
      if (d < best) { best = d; nearest = p; }
    });
    if (nearest !== current) {
      if (current) current.classList.remove("is-near");
      if (nearest) nearest.classList.add("is-near");
      current = nearest;
    }
  });

  art.addEventListener("mouseleave", function () {
    if (current) current.classList.remove("is-near");
    current = null;
  });
})();

// Photography: masonry that reads left to right (photo 1, 2, 3 across the top row)
(function () {
  var grid = document.querySelector(".photo-grid");
  if (!grid) return;
  var shots = Array.prototype.slice.call(grid.querySelectorAll(".shot"));
  var lastCount = 0;

  function columnCount() {
    var w = grid.clientWidth;
    return w >= 880 ? 3 : w >= 560 ? 2 : 1;
  }

  function layout() {
    var count = columnCount();
    if (count === lastCount) return;
    lastCount = count;
    var cols = [];
    var heights = [];
    for (var i = 0; i < count; i++) {
      var col = document.createElement("div");
      col.className = "photo-col";
      cols.push(col);
      heights.push(0);
    }
    shots.forEach(function (shot) {
      // Put each photo in the shortest column so far; ties go left
      var target = 0;
      for (var c = 1; c < count; c++) if (heights[c] < heights[target] - 0.01) target = c;
      var img = shot.querySelector("img");
      var ratio = img && img.getAttribute("width") ? img.getAttribute("height") / img.getAttribute("width") : 1;
      heights[target] += ratio + 0.15; // 0.15 ≈ caption and gap
      cols[target].appendChild(shot);
    });
    grid.innerHTML = "";
    cols.forEach(function (col) { grid.appendChild(col); });
    grid.classList.add("is-masonry");
  }

  layout();
  window.addEventListener("resize", layout);
})();

// Home on phones: no hover, so the stick figure says hello once the drawing scrolls into view
(function () {
  var link = document.querySelector(".human-link");
  if (!link || window.matchMedia("(hover: hover)").matches) return;
  if (!("IntersectionObserver" in window)) { link.classList.add("is-greeting"); return; }
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        setTimeout(function () { link.classList.add("is-greeting"); }, 600);
        seen.disconnect();
      }
    });
  }, { threshold: 0.6 });
  seen.observe(link);
})();
