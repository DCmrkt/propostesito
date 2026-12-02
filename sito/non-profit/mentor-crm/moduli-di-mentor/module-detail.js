(() => {
  const video = document.querySelector('[data-module-hero]');
  const section = document.querySelector('.module-detail-page #come-funziona');
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (video) {
    const mp4 = video.querySelector('source[type="video/mp4"]');
    const webKitOnly = /AppleWebKit/.test(navigator.userAgent) &&
      !/(Chrome\/|Chromium\/|Edg\/)/.test(navigator.userAgent);
    if (webKitOnly && mp4) {
      video.src = mp4.src;
      video.setAttribute('data-opaque-video', '');
    }

    video.autoplay = false;
    const isNearViewport = () => {
      const { top, bottom } = video.getBoundingClientRect();
      return bottom > -120 && top < window.innerHeight + 120;
    };
    let nearViewport = isNearViewport();
    function syncPlayback() {
      if (nearViewport && !mediaQuery.matches && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        nearViewport = entry.isIntersecting;
        syncPlayback();
      }, { rootMargin: '120px' });
      observer.observe(video);
    } else {
      const checkVisibility = () => {
        nearViewport = isNearViewport();
        syncPlayback();
      };
      window.addEventListener('scroll', checkVisibility, { passive: true });
      window.addEventListener('resize', checkVisibility);
    }
    video.addEventListener('play', () => {
      if (!nearViewport || mediaQuery.matches || document.hidden) video.pause();
    });
    window.addEventListener('pagehide', () => video.pause());
    window.addEventListener('pageshow', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    mediaQuery.addEventListener('change', syncPlayback);
    syncPlayback();
  }

  if (section) {
    const links = [...section.querySelectorAll('.hvd-feature-nav a')];
    function selectArtwork() {
      for (const link of links) {
        const row = document.getElementById(link.hash.slice(1));
        row?.querySelector('.module-feature-shot')?.toggleAttribute(
          'data-active', link.hasAttribute('aria-current')
        );
      }
    }
    const observer = new MutationObserver(selectArtwork);
    for (const link of links) {
      observer.observe(link, { attributes: true, attributeFilter: ['aria-current'] });
    }
    selectArtwork();
  }
})();
