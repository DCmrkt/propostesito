const examples = document.querySelector('.ed-press-examples');
const controls = document.querySelector('.ed-press-controls');
const previous = controls.querySelector('[data-gallery-prev]');
const next = controls.querySelector('[data-gallery-next]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncControls() {
  const end = examples.scrollWidth - examples.clientWidth;
  controls.hidden = end <= 2;
  previous.disabled = examples.scrollLeft <= 2;
  next.disabled = examples.scrollLeft >= end - 2;
}

function moveExample(direction) {
  const [first, second] = examples.children;
  const step = second.offsetLeft - first.offsetLeft;
  examples.scrollBy({ left: direction * step, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
}

previous.addEventListener('click', () => moveExample(-1));
next.addEventListener('click', () => moveExample(1));
examples.addEventListener('scroll', syncControls, { passive: true });
window.addEventListener('resize', syncControls);
syncControls();
