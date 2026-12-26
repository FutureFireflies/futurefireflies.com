const menu = document.querySelector('#toggle');
const links = document.querySelector('#links');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
const viewer = document.querySelector('#viewer');
const video = document.querySelector('main video');
const large = viewer.querySelector('#large');
const title = viewer.querySelector('#media-title');
const controls = viewer.querySelector('.gallery-controls');
const shots = [...document.querySelectorAll('.shot')];
let current = 0;
function showShot(n) {
  current = (n + shots.length) % shots.length;
  const shot = shots[current];
  large.src = shot.querySelector('img').src;
  large.alt = shot.querySelector('img').alt;
  title.textContent = shot.dataset.caption;
  document.querySelector('#counter').textContent = (current+1) + ' / ' + shots.length;
}
shots.forEach((link, i) => link.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  showShot(i);
  viewer.showModal();
}));
viewer.addEventListener('click', e => {
  if (e.target === viewer || e.target.closest('.close')) viewer.close();
});
controls.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => showShot(current + Number(btn.dataset.step))));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
  if (viewer.open) {
    if (e.key === 'ArrowLeft') showShot(current-1);
    if (e.key === 'ArrowRight') showShot(current+1);
  }
});

// Keep the inline trailer quiet when the reader leaves the page or opens a screenshot.
if (video) {
  let resume = true;
  let inView = false;
  function updateTrailer() {
    const visible = inView && !document.hidden && !viewer.open;
    if (!visible && !video.paused) {
      resume = true;
      video.pause();
    } else if (visible && resume && video.paused) {
      video.play().catch(() => {}); // Browser preferences can still require a tap.
    }
  }
  video.addEventListener('pause', () => {
    if (inView && !document.hidden && !viewer.open && video.offsetWidth) resume = false;
  });
  video.addEventListener('play', () => {
    resume = true;
    if (document.hidden || viewer.open || !video.offsetWidth) video.pause();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateTrailer();
  }).observe(video);
  document.addEventListener('visibilitychange', updateTrailer);
  viewer.addEventListener('close', updateTrailer);
  viewer.addEventListener('toggle', updateTrailer);
}
