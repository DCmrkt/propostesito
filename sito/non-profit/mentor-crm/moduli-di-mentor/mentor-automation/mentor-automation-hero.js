// Keep the silent loop near the viewport and retain its position when paused.
(() => {
  const video = document.querySelector('.automation-hero-video');
  if (!video) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const webKit = /AppleWebKit/.test(navigator.userAgent) && !/(Chrome\/|Chromium\/|Edg\/)/.test(navigator.userAgent);
  video.autoplay = false;
  video.muted = true;
  if (webKit) {
    video.src = video.querySelector('source[type="video/mp4"]').src;
    video.load();
  }

  function syncPlayback() {
    const rect = video.getBoundingClientRect();
    const nearby = rect.bottom > -180 && rect.top < window.innerHeight + 180;
    if (reducedMotion.matches || document.hidden || !nearby) {
      video.pause();
    } else if (video.paused) {
      video.play().catch(() => {});
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(syncPlayback, { rootMargin: '180px 0px' }).observe(video);
  } else {
    window.addEventListener('scroll', syncPlayback, { passive: true });
    window.addEventListener('resize', syncPlayback);
  }

  reducedMotion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pageshow', syncPlayback);
  window.addEventListener('pagehide', () => video.pause());
  syncPlayback();
})();
