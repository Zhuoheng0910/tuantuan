// 🎄 团团窝 · 圣诞限定装饰
// 只在 12 月 1 日 – 1 月 6 日自动生效，其余时间什么都不做，节后不用改任何代码。
// 想调整日期：改下面的 START / END（月, 日）。
// 想彻底删掉：删除 christmas.js、christmas.css、christmas-music.js，以及 index.html 里引用 christmas.js 的那一行。
// 只想关掉背景音乐：删除下面「背景音乐」那一段。
(() => {
  const START = [12, 1];
  const END = [1, 6];

  const now = new Date();
  const md = (now.getMonth() + 1) * 100 + now.getDate();
  const s = START[0] * 100 + START[1];
  const e = END[0] * 100 + END[1];
  const active = s <= e ? md >= s && md <= e : md >= s || md <= e; // 支持跨年
  if (!active && !/[?&]christmas\b/.test(location.search)) return; // 网址加 ?christmas 可随时预览

  // 装饰样式
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'christmas.css';
  document.head.appendChild(link);

  // 背景音乐（左下角按钮可随时暂停）
  const music = document.createElement('script');
  music.src = 'christmas-music.js';
  document.head.appendChild(music);

  // 飘雪（系统开启「减少动态效果」时不显示）
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const snow = () => {
    const layer = document.createElement('div');
    layer.className = 'snow';
    layer.setAttribute('aria-hidden', 'true');
    const count = window.innerWidth < 560 ? 28 : 55;
    for (let i = 0; i < count; i++) {
      const f = document.createElement('i');
      const size = 3 + Math.random() * 5;
      f.style.cssText = [
        `left:${Math.random() * 100}%`,
        `width:${size}px`,
        `height:${size}px`,
        `opacity:${0.5 + Math.random() * 0.5}`,
        `animation-duration:${8 + Math.random() * 10}s`,
        `animation-delay:${-Math.random() * 18}s`,
        `--drift:${(Math.random() - 0.5) * 120}px`,
      ].join(';');
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
  };
  if (document.body) snow();
  else document.addEventListener('DOMContentLoaded', snow);
})();
