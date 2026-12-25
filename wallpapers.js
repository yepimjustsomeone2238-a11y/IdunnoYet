export const WALLPAPERS = [
  { id: 'sakura-live', name: '🌸 Живая сакура', bg: 'linear-gradient(135deg, #ffdde1, #ee9ca7)', anim: 'sakura' },
  { id: 'forest-live', name: '🌲 Живой лес', bg: 'linear-gradient(180deg, #0b1d26, #1b4332)', anim: 'trees' },
  { id: 'meadow-live', name: '🌿 Луг и трава', bg: 'linear-gradient(180deg, #89f7fe, #66a6ff)', anim: 'grass' },
  { id: 'night-sakura', name: '🌌 Ночная сакура', bg: 'linear-gradient(135deg, #1a103c, #4a154b)', anim: 'sakura' },
  { id: 'grad-sunset', name: '✨ Закат Токио', bg: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)', flow: true },
  { id: 'grad-aurora', name: '🌌 Северное сияние', bg: 'linear-gradient(-45deg, #00c9ff, #92fe9d, #6a11cb, #2575fc)', flow: true },
  { id: 'grad-ocean', name: '🌊 Глубокий океан', bg: 'linear-gradient(-45deg, #1a2980, #26d0ce, #2b5876, #4e4376)', flow: true },
  { id: 'grad-lavender', name: '💜 Лаванда', bg: 'linear-gradient(-45deg, #c471f5, #fa71cd, #a18cd1, #fbc2eb)', flow: true },
  { id: 'grad-peach', name: '🍑 Персиковый шёлк', bg: 'linear-gradient(-45deg, #ff9a9e, #fecfef, #f6d365, #fda085)', flow: true },
  { id: 'grad-cyber', name: '⚡ Неоновый импульс', bg: 'linear-gradient(-45deg, #ff0844, #ffb199, #4facfe, #00f2fe)', flow: true },
  { id: 'classic-garden', name: '💬 Классический сад', bg: 'linear-gradient(135deg, #d4e8c4, #9ac791, #c5e1a5)' },
  { id: 'classic-day', name: '☀️ Дневной свет', bg: 'linear-gradient(135deg, #74ebd5, #9face6)' },
  { id: 'classic-night', name: '🌙 Ночной режим', bg: 'linear-gradient(135deg, #17212b, #242f3d)' },
  { id: 'classic-amoled', name: '🖤 Глубокий чёрный', bg: '#000000' },
  { id: 'classic-mint', name: '🍃 Мятный бриз', bg: 'linear-gradient(135deg, #a8edea, #fed6e3)' },
  { id: 'solid-white', name: '⬜ Чистый белый', bg: '#f4f4f5' },
  { id: 'solid-cream', name: '🟨 Тёплый крем', bg: '#fdf6e3' },
  { id: 'solid-pink', name: '🩷 Нежно-розовый', bg: '#fce4ec' },
  { id: 'solid-gray', name: '🩶 Графитовый', bg: '#2c2f33' },
  { id: 'solid-sky', name: '🩵 Небесный', bg: '#e1f5fe' }
];

let animFrame = null;

export function applyWallpaper(id) {
  const wp = WALLPAPERS.find(w => w.id === id) || WALLPAPERS[0];
  localStorage.setItem('chat-wp', wp.id);
  document.body.style.background = wp.bg;
  document.body.classList.toggle('bg-flow', !!wp.flow);

  let canvas = document.getElementById('live-bg-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'live-bg-canvas';
    document.body.prepend(canvas);
  }
  if (animFrame) cancelAnimationFrame(animFrame);
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!wp.anim) return;

  const items = Array.from({ length: 38 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    s: 4 + Math.random() * 6, sp: 0.7 + Math.random() * 1.4, ang: Math.random() * Math.PI * 2
  }));

  function loop(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (wp.anim === 'sakura') {
      items.forEach(p => {
        p.y += p.sp; p.x += Math.sin(t * 0.001 + p.ang) * 0.8;
        if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
        ctx.fillStyle = 'rgba(255, 183, 197, 0.85)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s, p.s * 0.6, p.ang + t * 0.002, 0, Math.PI * 2); ctx.fill();
      });
    } else if (wp.anim === 'grass') {
      ctx.fillStyle = '#2d6a4f';
      ctx.fillRect(0, canvas.height - 45, canvas.width, 45);
      for (let x = 0; x < canvas.width; x += 14) {
        const sway = Math.sin(t * 0.0025 + x * 0.03) * 14;
        ctx.strokeStyle = x % 28 === 0 ? '#40916c' : '#52b788';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, canvas.height - 35);
        ctx.quadraticCurveTo(x + sway * 0.5, canvas.height - 85, x + sway, canvas.height - 130);
        ctx.stroke();
      }
    } else if (wp.anim === 'trees') {
      for (let i = 0; i < 9; i++) {
        const tx = (canvas.width / 8) * i;
        const sway = Math.sin(t * 0.0015 + i) * 10;
        ctx.fillStyle = '#081c15';
        ctx.beginPath(); ctx.moveTo(tx - 45, canvas.height);
        ctx.lineTo(tx + sway, canvas.height - 260); ctx.lineTo(tx + 45, canvas.height); ctx.fill();
      }
      items.forEach(f => {
        f.y -= f.sp * 0.4; if (f.y < 0) f.y = canvas.height;
        ctx.fillStyle = 'rgba(216, 243, 220, 0.75)';
        ctx.beginPath(); ctx.arc(f.x + Math.sin(t * 0.002 + f.ang) * 15, f.y, 2.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    animFrame = requestAnimationFrame(loop);
  }
  animFrame = requestAnimationFrame(loop);
}
