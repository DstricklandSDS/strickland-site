/* iPhone or iPad: one choice changes every demo on the page. Nothing is saved. */
(function () {
  "use strict";
  var root = document.documentElement;
  var groups = document.querySelectorAll(".views");
  if (!groups.length) return;
  var small = window.matchMedia("(max-width: 46rem)");
  var mark = function () {
    var view = root.dataset.view || (small.matches ? "iphone" : "ipad");
    groups.forEach(function (group) {
      group.querySelectorAll("button").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.view === view));
      });
    });
    document.dispatchEvent(new Event("viewchange"));
  };
  groups.forEach(function (group) {
    group.hidden = false;
    group.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      // Demos above this one can change height, so keep the switch where it was.
      var before = group.getBoundingClientRect().top;
      root.dataset.view = button.dataset.view;
      mark();
      window.scrollBy({ top: group.getBoundingClientRect().top - before, behavior: "instant" });
    });
  });
  small.addEventListener("change", mark);
  mark();
})();

/* Plays the clip at the top of the home page, with a pause button. Visitors
   who ask for less motion get the still picture and can press play. */
(function () {
  "use strict";
  var clips = Array.prototype.slice.call(document.querySelectorAll(".clip video"));
  var button = document.querySelector(".clip > button");
  if (!clips.length || !button) return;
  var wanted = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var shown = function () {
    return clips.filter(function (clip) { return clip.offsetParent; })[0] || clips[0];
  };
  var label = function () {
    button.textContent = shown().paused ? "Play clip" : "Pause clip";
  };
  var update = function () {
    clips.forEach(function (clip) { if (clip !== shown() || !wanted) clip.pause(); });
    if (wanted) {
      var started = shown().play();
      if (started) started.catch(label);
    }
    label();
  };
  button.addEventListener("click", function () { wanted = shown().paused; update(); });
  document.addEventListener("viewchange", update);
  clips.forEach(function (clip) {
    clip.addEventListener("play", label);
    clip.addEventListener("pause", label);
  });
  button.hidden = false;
  update();
})();
