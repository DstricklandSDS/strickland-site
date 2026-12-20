/* Plays the clips, each with a pause button, while they are on screen. Visitors
   who ask for less motion get the still picture and can press play. */
(function () {
  "use strict";
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".clip").forEach(function (clip) {
    var video = clip.querySelector("video");
    var button = clip.querySelector("button");
    if (!video || !button) return;
    var stopped = still; // the visitor's choice, kept while they scroll
    var show = function () {
      button.textContent = video.paused ? "Play clip" : "Pause clip";
    };
    var play = function () {
      var started = video.play();
      if (started) started.catch(show);
    };
    button.addEventListener("click", function () {
      stopped = !video.paused;
      if (video.paused) play(); else video.pause();
    });
    video.addEventListener("play", show);
    video.addEventListener("pause", show);
    button.hidden = false;
    show();
    new IntersectionObserver(function (seen) {
      if (!seen[seen.length - 1].isIntersecting) video.pause();
      else if (!stopped) play();
    }, { threshold: 0.25 }).observe(video);
  });
})();
