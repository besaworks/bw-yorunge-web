(() => {
  const layer = document.getElementById('galaxy');
  const video = layer.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fallback;
  const timeout = setTimeout(remove, 90000);

  function showStill() {
    clearTimeout(fallback);
    video.pause();
    spin(0);
  }

  // The still galaxy takes over as the video ends and turns on at its pace.
  // The browser runs this by itself, also while the app keeps the page busy.
  function spin(seconds) {
    layer.style.setProperty('--wait', `${seconds}s`);
    layer.classList.add('spinning');
  }

  function remove() {
    clearTimeout(timeout);
    clearTimeout(fallback);
    window.removeEventListener('flutter-first-frame', finish);
    video.pause();
    layer.remove();
  }

  function finish() {
    if (reduced) return remove();
    // Fade the playing frame itself. Switching to the poster here skips ahead.
    clearTimeout(fallback);
    layer.style.opacity = '0';
    setTimeout(remove, 360);
  }

  window.addEventListener('flutter-first-frame', finish, { once: true });
  if (reduced) return;

  video.muted = true;
  video.addEventListener('playing', () => {
    clearTimeout(fallback);
    if (!layer.classList.contains('spinning')) {
      spin((video.duration - video.currentTime) / video.playbackRate);
    }
  }, { once: true });
  video.addEventListener('error', showStill, { once: true });
  fallback = setTimeout(showStill, 1500);
  video.src = 'andromeda.mp4';
  // Keep a steady rotation across engine startup.
  video.defaultPlaybackRate = 1.5;
  video.playbackRate = 1.5;
  video.play().catch(showStill);
})();
