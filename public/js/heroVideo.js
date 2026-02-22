// Slow down the hero video a bit so the loop feels less "fast".
// Works with autoplay+muted videos.

(function () {
  function setRate() {
    const v = document.querySelector('.hero-video');
    if (!v) return;
    // Slightly slower than normal speed
    v.playbackRate = 0.85;
  }

  document.addEventListener('DOMContentLoaded', () => {
    setRate();
    const v = document.querySelector('.hero-video');
    if (v) v.addEventListener('loadedmetadata', setRate);
  });
})();
