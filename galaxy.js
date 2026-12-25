// Keep the final galaxy available when autoplay is blocked or motion is reduced.
(() => {
  const layer = document.getElementById('galaxy');
  const video = layer.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fallback;
  const timeout = setTimeout(remove, 90000);

  function complete() {
    clearTimeout(fallback);
    layer.classList.add('complete');
    video.pause();
  }

  function remove() {
    clearTimeout(timeout);
    clearTimeout(fallback);
    window.removeEventListener('flutter-first-frame', finish);
    delete window.galaxyStage;
    video.pause();
    layer.remove();
  }

  function finish() {
    if (reduced) return remove();
    // Resolve even a fast cached launch to the full disk without waiting six seconds.
    complete();
    setTimeout(() => { layer.style.opacity = '0'; }, 240);
    setTimeout(remove, 580);
  }

  window.addEventListener('flutter-first-frame', finish, { once: true });
  if (reduced) return;

  // Ease through the inner arms on slow connections. Speed up as Flutter loads.
  window.galaxyStage = (stage) => {
    video.playbackRate = stage < 0.8 ? 1.2 : 1.8;
  };
  video.muted = true;
  video.addEventListener('playing', () => clearTimeout(fallback), { once: true });
  video.addEventListener('error', complete, { once: true });
  video.addEventListener('ended', complete, { once: true });
  fallback = setTimeout(complete, 1500);
  video.src = 'andromeda.mp4';
  video.playbackRate = 0.85;
  video.play().catch(complete);
})();
