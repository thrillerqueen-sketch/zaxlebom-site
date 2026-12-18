(function () {
  'use strict';

  var images = document.querySelectorAll('.career-photo img');
  if (!images.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var frameQueued = false;

  function updateScales() {
    frameQueued = false;
    var viewportHeight = window.innerHeight;
    for (var i = 0; i < images.length; i++) {
      var frame = images[i].parentElement.getBoundingClientRect();
      var progress = (viewportHeight - frame.top) / (viewportHeight + frame.height);
      progress = Math.max(0, Math.min(1, progress));
      var scale = reduceMotion.matches ? 1 : 1 + .05 * Math.sin(Math.PI * progress);
      images[i].style.setProperty('--career-scroll-scale', scale.toFixed(3));
    }
  }

  function scheduleUpdate() {
    if (frameQueued) return;
    frameQueued = true;
    window.requestAnimationFrame(updateScales);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', scheduleUpdate);
  else if (reduceMotion.addListener) reduceMotion.addListener(scheduleUpdate);
  scheduleUpdate();
})();
