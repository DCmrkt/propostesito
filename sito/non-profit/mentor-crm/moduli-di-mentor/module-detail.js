(() => {
  const video = document.querySelector('[data-module-hero]');
  const section = document.querySelector('[data-module-feature-tabs]');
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

  if (!section) return;

  const tablist = section.querySelector('.hvd-feature-nav');
  const stage = section.querySelector('[data-feature-panels]');
  const tabs = [...tablist.querySelectorAll('a')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (panels.some(panel => !panel || !stage.contains(panel))) return;
  const clips = panels.map(panel => panel.querySelector('[data-feature-motion]'));
  const controls = panels.map(panel => panel.querySelector('[data-feature-replay]'));
  let selected = -1;
  let inView = !('IntersectionObserver' in window);
  let pendingPlayback = null;

  function play(clip, restart = false) {
    if (!clip) return;
    if (!clip.hasAttribute('src')) clip.src = clip.dataset.src;
    else if (restart || clip.ended) clip.currentTime = 0;
    clip.play().catch(() => {});
  }

  function playPending() {
    if (!inView || document.hidden || !pendingPlayback || mediaQuery.matches) return;
    const restart = pendingPlayback === 'start';
    pendingPlayback = null;
    play(clips[selected], restart);
  }

  function suspendPlayback() {
    const clip = clips[selected];
    if (!clip || clip.paused) return;
    clip.pause();
    if (!mediaQuery.matches) pendingPlayback = 'resume';
  }

  function select(index, updateUrl = false) {
    if (selected === index) return;
    clips[selected]?.pause();
    selected = index;
    pendingPlayback = 'start';
    for (const [position, tab] of tabs.entries()) {
      const active = position === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      panels[position].setAttribute('aria-hidden', String(!active));
      panels[position].inert = !active;
    }
    if (updateUrl) window.history.replaceState(window.history.state, '', tabs[index].hash);
    playPending();
  }

  function indexFromHash() {
    const index = tabs.findIndex(tab => tab.hash === window.location.hash);
    return index < 0 ? 0 : index;
  }

  tablist.setAttribute('role', 'tablist');
  for (const [index, tab] of tabs.entries()) {
    const panel = panels[index];
    tab.id = `${panel.id}-tab`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index, true);
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === ' ') next = index;
      else return;
      event.preventDefault();
      select(next, true);
      tabs[next].focus();
    });

    const clip = clips[index];
    const control = controls[index];
    if (!clip || !control) continue;
    control.hidden = false;
    control.addEventListener('click', () => {
      pendingPlayback = null;
      if (clip.paused) play(clip);
      else clip.pause();
    });
    const syncControl = () => {
      control.textContent = clip.ended ? 'Rivedi animazione' :
        clip.paused ? 'Riproduci animazione' : 'Metti in pausa';
    };
    for (const event of ['play', 'pause', 'ended']) clip.addEventListener(event, syncControl);
  }

  stage.setAttribute('data-tabs-ready', '');
  select(indexFromHash());
  window.addEventListener('hashchange', () => {
    if (tabs.some(tab => tab.hash === window.location.hash)) select(indexFromHash());
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) playPending();
      else suspendPlayback();
    }, { threshold: .12 }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspendPlayback();
    else playPending();
  });
  window.addEventListener('pagehide', suspendPlayback);
  window.addEventListener('pageshow', playPending);
  mediaQuery.addEventListener('change', () => {
    if (mediaQuery.matches) clips[selected]?.pause();
    else playPending();
  });
})();
