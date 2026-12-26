/* ---------- JavaScript ---------- */
const $ = id => document.getElementById(id);

// Mobile menu
$('menu').addEventListener('click', () => {
  const open = $('links').classList.toggle('open');
  $('menu').setAttribute('aria-expanded', open);
});
$('links').addEventListener('click', () => {
  $('links').classList.remove('open');
  $('menu').setAttribute('aria-expanded', false);
});

// Fatigue simulation
const canvas = $('wave'), ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let phase = 0;
function draw() {
  const f = $('fatigue').value / 100;
  const w = canvas.clientWidth, h = canvas.clientHeight, r = devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const amp = 30 + 55 * f, freq = 0.22 - 0.15 * f;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const t = x + phase;
    const y = h / 2 + amp * Math.sin(t * freq) * (0.75 + 0.25 * Math.sin(t * 0.031));
    x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = f < 0.6 ? '#5FC9C0' : '#FF5A36';
  ctx.stroke();
}
function update() {
  const f = +$('fatigue').value;
  $('level').textContent = f + '%';
  $('amp').textContent = f < 35 ? 'Lower' : f < 70 ? 'Rising' : 'High';
  $('freq').textContent = f < 35 ? 'Fast' : f < 70 ? 'Slowing' : 'Slow';
  $('status').textContent = f < 35 ? 'Fresh: form looks steady.' : f < 70 ? 'Getting tired: keep an eye on your technique.' : 'Warning: fatigue is high. Slow down or rest.';
  $('status').classList.toggle('warn', f >= 70);
  draw();
}
$('fatigue').addEventListener('input', update);
addEventListener('resize', draw);
update();
if (!still) (function loop() { phase += 1; draw(); requestAnimationFrame(loop); })();

// Garment switch
const gear = {
  top: { title: 'Compression top for the upper body', src: $('garment').src, text: 'Snap-on hub, 3 to 4 motion sensors and fabric muscle sensors for posture, shoulders and torso.' },
  shorts: { title: 'Compression shorts for the legs and hips', src: 'shorts.jpg', text: 'Snap-on hub, 3 motion sensors and fabric muscle sensors for quadriceps, hamstrings and glutes.' }
};
function show(name) {
  const g = gear[name];
  $('gearTitle').textContent = g.title;
  $('gearText').textContent = g.text;
  $('garment').src = g.src;
  $('garment').alt = 'Labelled sketch of the BioCoach ' + g.title.toLowerCase();
  document.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === name));
}
document.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => show(b.dataset.g)));
show('top');

// Fade sections in while scrolling
if (!still && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove('hidden'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('hidden'); seen.observe(el); }
  });
}