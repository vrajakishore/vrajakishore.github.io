const chapters = [...document.querySelectorAll('#experience article')];
const rail = document.querySelector('.rail');
const stops = [...rail.querySelectorAll('a:not(.scroll)')];
const next = document.querySelector('.scroll');
const art = document.querySelector('.art');
const canvas = art.querySelector('canvas');
const controls = document.querySelector('figcaption');
const button = controls.querySelector('button');
const caption = controls.querySelector('span');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-height: 500px) and (max-width: 600px)');
const shots = [
  {
    name: 'factory', focus: '66% 58%',
    pose(t, react) {
      const typing = (1 - ramp(1.1, 1.6, t)) * Math.sin(t * 17);
      const alert = ramp(.1, 1, t) - ramp(1.4, 2, t);
      studio.style.setProperty('--needle', `${-44 + 105 * ramp(.15, .95, t)}deg`);
      const point = path.getPointAtLength(ramp(.9, 2.2, t) * path.getTotalLength());
      comet.setAttribute('transform', `translate(${point.x} ${point.y})`);
      comet.setAttribute('opacity', ramp(.7, 1, t) - ramp(2.1, 2.6, t));
      return [4 - 14 * alert - 12 * react, typing * 2 - 20 * react];
    },
    captions: ['Simulated press · CP-003', '198.5°C exceeds the 180°C limit', 'Agents consult the plant manual', 'Work order awaits supervisor approval']
  }, {
    name: 'stream', focus: '44% 47%',
    pose(t, react) {
      const pull = 1 - ramp(2.3, 3.5, t);
      studio.style.setProperty('--lever', `${32 * pull}deg`);
      studio.style.setProperty('--reach', `${72 * pull}px`);
      return [10 * ramp(1, 5, t) - 14 * react, 4 * pull + 11 * react];
    },
    captions: ['An Oracle row changes', 'XStream captures the change', 'The connector publishes it', 'A new Kafka event']
  }, {
    name: 'search', focus: '57% 54%',
    pose(t, react, result) {
      const sweep = (1 - ramp(3.4, 4.5, t)) * Math.cos(3 * t);
      return [6 * sweep - 24 * result - 6 * react, 21 * sweep];
    },
    captions: ['A reader asks a question', '23ai searches the documents', 'The model uses a matching passage', 'Answer grounded in the text']
  }, {
    name: 'standby', focus: '50% 41%',
    pose(t, react) {
      const follow = ramp(1.2, 3.1, t) - ramp(4.2, 6.5, t);
      return [7 - 31 * follow + 8 * react, 15 * follow - 7 * react];
    },
    captions: ['The primary database changes', 'Data Guard ships redo', 'The standby applies the change', 'Standby updated']
  }, {
    name: 'events', focus: '54% 44%',
    pose(t, react, result) {
      studio.style.setProperty('--fields', 1 - ramp(.4, 3.8, t));
      studio.style.setProperty('--hop', `${-44 * react}px`);
      return [7 - 15 * result - 8 * react, 64 * (1 - ramp(3.3, 4.8, t)) - 24 * react];
    },
    captions: ['An organizer fills in the form', 'Date, venue and capacity', 'The form sends the details', 'Event request submitted for review']
  }
];
const duration = 9;
let chapter = -1;
let studio, path, comet, film;
let sets;
let elapsed = 0;
let paused = false;
let visible = false;
let loading = false;
let frame, previous;

function ramp(from, to, t) {
  const n = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return n * n * (3 - 2 * n);
}

function draw() {
  if (!studio) return;
  const t = elapsed;
  const shot = shots[chapter];
  const factory = chapter === 0;
  const inside = factory ? ramp(2.1, 2.7, t) - ramp(6.8, 7.4, t)
    : ramp(.45, 1, t) - ramp(6.45, 7, t);
  const result = ramp(6.35, 7, t);
  const react = Math.sin(Math.PI * ramp(6.95, 8.35, t));
  const [nod, hand] = shot.pose(t, react, result);
  const zoom = ramp(1.65, 2.8, t) - ramp(6.8, 7.8, t);
  studio.style.transform = factory ? `scale(${1 + zoom * 2})` : '';
  art.style.transform = factory ? '' : `scale(${1 + zoom * .08})`;
  studio.style.opacity = factory ? 1 - inside : 1;
  studio.style.setProperty('--input', 1 - result);
  studio.style.setProperty('--output', result);
  studio.style.setProperty('--nod', `${nod}deg`);
  studio.style.setProperty('--hand', `${hand}deg`);
  studio.style.setProperty('--eye', 1 + react * .5 - .94 * Math.exp(-((t - .6) ** 2) * 240));
  studio.style.setProperty('--brow', `${-10 * (react + ramp(.3, 1, t) - ramp(1.2, 2, t))}px`);
  studio.style.setProperty('--delight', result);
  studio.style.setProperty('--smile', .1 + result * .9 + react * .45);
  canvas.hidden = !inside;
  if (inside) {
    canvas.style.opacity = inside;
    film.render(chapter, factory ? (t - 2.1) / 5.3 : (t - .45) / 6.55);
  }
  const text = shot.captions[t < 2.4 ? 0 : t < 4.6 ? 1 : t < 6.9 ? 2 : 3];
  if (caption.textContent !== text) caption.textContent = text;
}

function updateButton() {
  const action = elapsed >= duration ? 'Replay' : paused ? 'Play' : 'Pause';
  button.dataset.state = action.toLowerCase();
  button.setAttribute('aria-label', `${action} animation`);
}

function tick(now) {
  frame = null;
  elapsed = Math.min(duration, elapsed + (now - previous) / 1000);
  previous = now;
  draw();
  if (elapsed < duration) frame = requestAnimationFrame(tick);
  else updateButton();
}

function playback() {
  cancelAnimationFrame(frame);
  frame = null;
  updateButton();
  if (!film || paused || elapsed === duration || !visible || document.hidden) return;
  previous = performance.now();
  frame = requestAnimationFrame(tick);
}

function select(index) {
  if (chapter !== index) {
    chapter = index;
    stops.forEach(link => link.removeAttribute('aria-current'));
    stops[index].setAttribute('aria-current', 'step');
    next.href = stops[index + 1]?.hash || '#projects';
    next.firstChild.textContent = index === stops.length - 1 ? 'Projects ' : 'Scroll back ';
  }
  if (!studio) return;
  sets.forEach((set, i) => set.classList.toggle('active', i === index));
  art.style.transformOrigin = shots[index].focus;
  elapsed = film && !paused && !reduced.matches && !compact.matches ? 0 : duration;
  draw();
  playback();
}

function onScroll() {
  const picture = art.closest('figure').getBoundingClientRect();
  const line = picture.left === 0 && !compact.matches
    ? (picture.bottom + rail.getBoundingClientRect().top) / 2
    : innerHeight * .45;
  const index = chapters.findLastIndex(article => article.getBoundingClientRect().top <= line);
  if (index !== chapter && index >= 0) select(index);
}

function fallback(error) {
  console.warn('Using the illustrated storyboard.', error);
  film = null;
  controls.hidden = true;
  select(chapter);
}

async function enableMotion() {
  if (!studio || reduced.matches || compact.matches) {
    controls.hidden = true;
    elapsed = duration;
    draw();
    playback();
    return;
  }
  if (!visible || loading) return;
  if (!film) {
    loading = true;
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (!gl) return;
      const { createFilm } = await import('./cutaway.js');
      film = createFilm(canvas, gl);
    } catch (error) {
      fallback(error);
      return;
    } finally {
      loading = false;
    }
  }
  if (reduced.matches || compact.matches) return;
  controls.hidden = false;
  select(chapter);
}

button.addEventListener('click', () => {
  if (elapsed === duration) {
    elapsed = 0;
    paused = false;
  } else {
    paused = !paused;
  }
  playback();
});
canvas.addEventListener('webglcontextlost', () => fallback('WebGL context lost'));
document.addEventListener('visibilitychange', playback);
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  onScroll();
  if (paused) draw();
});
reduced.addEventListener('change', enableMotion);
compact.addEventListener('change', enableMotion);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible && !film) enableMotion();
  else playback();
}).observe(art);
onScroll();

// Keep the original image in place until the poseable artwork is ready.
async function loadStudio() {
  const poster = art.querySelector('img');
  const response = await fetch(poster.src);
  if (!response.ok) throw new Error(`Studio image: ${response.status}`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  if (svg.querySelector('parsererror')) throw new Error('Invalid studio SVG');
  studio = svg.documentElement;
  studio.classList.add('studio');
  sets = shots.map(shot => studio.querySelector(`#${shot.name}-set`));
  path = studio.querySelector('#signal');
  comet = studio.querySelector('#comet');
  poster.replaceWith(studio);
  select(Math.max(chapter, 0));
  enableMotion();
}
loadStudio().catch(fallback);
