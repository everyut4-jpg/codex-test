'use strict';
const find = selector => document.querySelector(selector);
const canvas = find('canvas');
const ctx = canvas.getContext('2d');
const motion = find('#motion');
const bars = Array.from({length: 60}, (_, i) => {
  const bar = document.createElement('b');
  bar.style.height = (20 + 70 * Math.sin(i * 1.37) ** 2 * Math.cos(i * .14) ** 2) + '%';
  find('.meter').append(bar);
  return bar;
});
let count = 0;
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let time = 0, last = 0, frame, pulse = -2;
let width, height;
const tau = Math.PI * 2;

// Sample the surface of a rippling torus, then tilt its projection.
function draw() {
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width * .305, height * .41);
  const age = time - pulse;
  ctx.save();
  ctx.translate(width * .53, height * .49);
  ctx.rotate(-.57);
  ctx.fillStyle = '#78ffe0';
  for (let n = 0; n < 240; n++) {
    const u = tau * n / 240 + time * .09;
    const wave = Math.sin(3 * u + time);
    const radius = 1 + .084 * wave + .18 * Math.exp(-5 * age);
    for (let j = 0; j < 64; j++) {
      const v = tau * j / 64 + 2 * u + time * .32;
      const tube = .38 + .066 * Math.cos(5 * u - time + 2 * v);
      const r = radius + tube * Math.cos(v);
      const x = r * Math.cos(u);
      const y = .61 * r * Math.sin(u) + .79 * tube * Math.sin(v) + .12 * wave;
      const bright = (.5 + .5 * Math.sin(v + u * 3)) ** 2;
      const size = Math.max(.8, scale * (.005 + .006 * bright));
      ctx.globalAlpha = .16 + .68 * bright;
      ctx.fillStyle = j % 8 === 0 ? '#ddfff9' : x > 0 ? '#53ffbd' : '#48dfe8';
      ctx.fillRect(x * scale, y * scale, size, size);
    }
  }
  if (age < 1) {
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#70ffdf';
    ctx.beginPath();
    ctx.arc(0, 0, scale * (.2 + age * 1.6), 0, tau);
    ctx.stroke();
  }
  ctx.restore();
}

function resizeCanvas() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}
resizeCanvas();
new ResizeObserver(resizeCanvas).observe(canvas);

function animate(now) {
  if (now - last >= 32) {
    time += Math.min(now - last, 65) / 1000;
    last = now;
    draw();
  }
  frame = requestAnimationFrame(animate);
}
function syncMotion() {
  motion.classList.toggle('paused', !running);
  motion.querySelector('span').textContent = running ? '暂停动画' : '播放动画';
  cancelAnimationFrame(frame);
  if (running) frame = requestAnimationFrame(animate);
}
motion.onclick = () => {
  running = !running;
  syncMotion();
};
syncMotion();

function update(value) {
  count = value;
  find('output').value = String(count).padStart(4, '0');
  const lit = count ? (count - 1) % bars.length + 1 : 0;
  bars.forEach((bar, i) => bar.classList.toggle('on', i < lit));
}
find('#hit').onclick = () => {
  update(count + 1);
  if (running) pulse = time;
};
find('#reset').onclick = () => {
  update(0);
  pulse = -2;
  draw();
};

