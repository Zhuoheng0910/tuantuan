// 🎄 团团窝 · 圣诞背景音乐
// 由 christmas.js 在圣诞期间（12/1–1/6）自动加载，按顺序循环播放 music/ 文件夹里的歌。
// 换歌：把 mp3 放进 music/，再改下面的 PLAYLIST（file 是文件名，title 是按钮上显示的名字）。
// 打开网页时先尝试直接播放；浏览器拦截（大多数情况下会拦）时，改为访客第一次点击 / 触摸页面时开始播放。左下角按钮随时暂停 / 继续。
// 暂停只对当前页面有效，刷新或重新打开后会照常播放。
(() => {
  const PLAYLIST = [
    { file: 'atlasaudio-christmas-music-646303.mp3', title: 'Christmas Music' },
    { file: 'cinematic-soul-christmas-holiday-633525.mp3', title: 'Christmas Holiday' },
    { file: 'mickeyscat-christmas-magic-bells-background-music-no-copyright-642671.mp3', title: 'Christmas Magic Bells' },
    { file: 'the_mountain-christmas-background-649200.mp3', title: 'Christmas Background' },
  ];
  const VOLUME = 0.3;

  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = VOLUME;
  let song = 0, playing = false, started = false, btn;

  const load = (i) => {
    song = (i + PLAYLIST.length) % PLAYLIST.length;
    audio.src = `music/${encodeURIComponent(PLAYLIST[song].file)}`;
  };
  load(0);

  // 一首播完自动下一首，最后一首后回到第一首
  audio.addEventListener('ended', () => { load(song + 1); if (playing) audio.play().catch(() => {}); updateUI(); });
  // 某首加载失败就跳过
  audio.addEventListener('error', () => { if (playing) { load(song + 1); audio.play().catch(() => {}); updateUI(); } });

  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
  const ICON_BARS = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';

  function updateUI() {
    if (!btn) return;
    btn.classList.toggle('playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute('aria-label', playing ? `暂停圣诞音乐（正在播放 ${PLAYLIST[song].title}）` : '播放圣诞音乐');
    btn.title = playing ? '点击暂停' : '点击播放圣诞音乐';
    btn.querySelector('.music-icon').innerHTML = playing ? ICON_BARS : ICON_PLAY;
    btn.querySelector('.music-state').textContent = playing ? '正在播放 · 点击暂停' : started ? '已暂停 · 点击继续' : '圣诞音乐 · 点击播放';
    btn.querySelector('.music-title').textContent = PLAYLIST[song].title;
  }

  function start() {
    playing = true;
    updateUI();
    audio.play().then(() => { started = true; updateUI(); }).catch(() => {
      // 浏览器拦截了自动播放（或手机上只是滑动了一下）：恢复按钮状态，等下一次点击
      playing = false;
      updateUI();
      arm();
    });
  }
  function pause() {
    playing = false;
    audio.pause();
    updateUI();
  }

  // 第一次点击 / 触摸页面任意位置时开始播放
  const EVENTS = ['pointerup', 'touchend', 'keydown'];
  function kick(ev) {
    if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return; // Tab 等按键不触发
    EVENTS.forEach((t) => window.removeEventListener(t, kick, true));
    btn.classList.remove('hint');
    if (!btn.contains(ev.target) && !playing) start();
  }
  function arm() {
    btn.classList.add('hint');
    EVENTS.forEach((t) => window.addEventListener(t, kick, true));
  }

  function mount() {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'music-btn';
    btn.innerHTML = '<span class="music-icon"></span><span class="music-text"><b class="music-state"></b><small class="music-title"></small></span>';
    btn.addEventListener('click', () => {
      if (playing) pause();
      else start();
    });
    document.body.appendChild(btn);
    updateUI();

    // 清掉旧版本留下的「已暂停」记录
    try { localStorage.removeItem('tuantuan-music'); } catch (_) { /* 隐私模式 */ }

    // 先试着直接播放；被浏览器拦下来时 start() 会自动改为等待第一次点击
    audio.preload = 'auto';
    start();

    // 切到后台 / 锁屏时自动停，回来后继续
    document.addEventListener('visibilitychange', () => {
      if (!playing) return;
      if (document.hidden) audio.pause(); else audio.play().catch(() => {});
    });
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
