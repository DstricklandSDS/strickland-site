/* Plays the clip at the top of the home page, with a pause button. Visitors
   who ask for less motion get the still picture and can press play. */
(function () {
  "use strict";
  var video = document.querySelector(".clip video");
  var button = document.querySelector(".clip button");
  if (!video || !button) return;
  var show = function () {
    button.textContent = video.paused ? "Play clip" : "Pause clip";
  };
  var play = function () {
    var started = video.play();
    if (started) started.catch(show);
  };
  button.addEventListener("click", function () {
    if (video.paused) play(); else video.pause();
  });
  video.addEventListener("play", show);
  video.addEventListener("pause", show);
  button.hidden = false;
  show();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play();
})();
