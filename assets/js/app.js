const PHOTOS = [
  {
    file: 'DSCF3866.jpg',
    title: 'Крок назустріч',
    alt: 'Чоловік у темному піджаку йде парковою алеєю, тримаючи окуляри в руці',
    wide: false,
    exif: ['75 mm', 'f/1.2', '1/1000 s', 'ISO 200'],
  },
  {
    file: 'DSCF3869.jpg',
    title: 'Погляд',
    alt: 'Портрет чоловіка з бородою в темному піджаку та зеленій футболці',
    wide: false,
    exif: ['75 mm', 'f/1.2', '1/1000 s', 'ISO 250'],
  },
  {
    file: 'DSCF3978.jpg',
    title: 'Спокій',
    alt: 'Чоловік стоїть на алеї, за спиною — розмиті дерева вечірнього парку',
    wide: true,
    exif: ['75 mm', 'f/1.2', '1/1000 s', 'ISO 250'],
  },
  {
    file: 'DSCF4189.jpg',
    title: 'Жест',
    alt: 'Чоловік знімає темний піджак, тримаючи його перед собою',
    wide: false,
    exif: ['75 mm', 'f/1.2', '1/500 s', 'ISO 500'],
  },
  {
    file: 'DSCF3964.jpg',
    title: 'Рух',
    alt: 'Чоловік у зеленій футболці йде дорогою назустріч камері',
    wide: false,
    exif: ['75 mm', 'f/1.2', '1/1000 s', 'ISO 200'],
  },
];

const pad = (n) => String(n).padStart(2, '0');
const full = (p) => `photos/full/${p.file}`;
const thumb = (p) => `photos/thumb/${p.file}`;

/* ---------- build gallery ---------- */

const gallery = document.getElementById('gallery');

gallery.innerHTML = PHOTOS.map((p, i) => `
  <figure class="shot${p.wide ? ' shot--wide' : ''}">
    <button class="shot__frame" data-index="${i}" aria-label="Відкрити «${p.title}» на весь екран">
      <img src="${thumb(p)}" alt="${p.alt}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
    </button>
    <figcaption class="shot__cap">
      <span class="shot__name">${p.title}</span>
      <span class="shot__num">${pad(i + 1)} / ${pad(PHOTOS.length)}</span>
    </figcaption>
  </figure>
`).join('');

/* ---------- reveal on scroll ---------- */

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal, .shot').forEach((el) => io.observe(el));

/* ---------- nav hide on scroll down ---------- */

const nav = document.getElementById('nav');
let lastY = window.scrollY;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  nav.classList.toggle('is-hidden', y > lastY && y > 400);
  lastY = y;
}, { passive: true });

/* ---------- lightbox ---------- */

const lb = document.getElementById('lb');
const lbImg = document.getElementById('lbImg');
const lbCount = document.getElementById('lbCount');
const lbTitle = document.getElementById('lbTitle');
const lbExif = document.getElementById('lbExif');
let current = 0;
let lastFocused = null;

function render(i) {
  const p = PHOTOS[i];
  lbImg.classList.add('is-swapping');

  const next = new Image();
  next.src = full(p);
  next.decode().catch(() => {}).then(() => {
    lbImg.src = next.src;
    lbImg.alt = p.alt;
    lbImg.classList.remove('is-swapping');
  });

  lbCount.textContent = `${pad(i + 1)} / ${pad(PHOTOS.length)}`;
  lbTitle.textContent = p.title;
  lbExif.innerHTML = p.exif.map((v) => `<span>${v}</span>`).join('');

  // warm the neighbours so arrow-key browsing feels instant
  [i + 1, i - 1].forEach((n) => {
    const p2 = PHOTOS[(n + PHOTOS.length) % PHOTOS.length];
    new Image().src = full(p2);
  });
}

function open(i) {
  current = i;
  lastFocused = document.activeElement;
  lb.hidden = false;
  document.body.classList.add('is-locked');
  requestAnimationFrame(() => lb.classList.add('is-open'));
  render(i);
  document.getElementById('lbClose').focus();
}

function close() {
  lb.classList.remove('is-open');
  document.body.classList.remove('is-locked');
  setTimeout(() => { lb.hidden = true; }, 450);
  if (lastFocused) lastFocused.focus();
}

const go = (step) => {
  current = (current + step + PHOTOS.length) % PHOTOS.length;
  render(current);
};

gallery.querySelectorAll('.shot__frame').forEach((btn) => {
  btn.addEventListener('click', () => open(Number(btn.dataset.index)));
});

document.getElementById('lbClose').addEventListener('click', close);
document.getElementById('lbPrev').addEventListener('click', () => go(-1));
document.getElementById('lbNext').addEventListener('click', () => go(1));

lb.addEventListener('click', (e) => {
  if (e.target === lb || e.target.classList.contains('lb__stage')) close();
});

document.addEventListener('keydown', (e) => {
  if (lb.hidden) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});

/* swipe on touch */
let touchX = null;

lb.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });

lb.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 55) go(dx < 0 ? 1 : -1);
  touchX = null;
}, { passive: true });
