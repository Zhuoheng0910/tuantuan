// 团团窝 —— 页面内容全部来自 data/*.json，改数据即可，无需改这里。
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const imgPath = (p) => (p ? String(p).replace(/^\//, '') : '');
const load = async (name) => {
  const r = await fetch(`data/${name}.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`无法读取 ${name}.json`);
  return r.json();
};

const DISH_ICON = { 热菜: '🍳', 凉菜: '🥗', 汤羹: '🍲', 主食: '🍚', 甜品: '🍮', 饮品: '🍹' };
const GAME_ICON = { 策略: '🧠', 聚会: '🎉', 卡牌: '🃏', 合作: '🤝', 棋类: '♟️', 麻将扑克: '🀄' };
const SPICY = ['', '🌶️', '🌶️🌶️', '🌶️🌶️🌶️'];
const LEVEL = { 1: '简单上手', 2: '中等难度', 3: '烧脑' };
let GAMES = [];

function thumb(item, icon, badge) {
  const src = imgPath(item.image);
  return `<div class="thumb">${badge ? `<span class="badge">${esc(badge)}</span>` : ''}${
    src ? `<img src="${esc(src)}" alt="${esc(item.name)}" loading="lazy">` : icon
  }</div>`;
}

function dishCard(d) {
  const off = d.available === false;
  const badge = off ? '暂不供应' : d.signature ? '招牌' : '';
  const meta = d.chef ? `<div class="meta"><span>掌勺 · ${esc(d.chef)}</span></div>` : '';
  return `<article class="card${off ? ' off' : ''}">
    ${thumb(d, DISH_ICON[d.category] || '🍽️', badge)}
    <div class="body">
      <div class="title"><h4>${esc(d.name)}</h4><span>${SPICY[Number(d.spicy)] || ''}</span></div>
      <p class="desc">${esc(d.description)}</p>${meta}
    </div></article>`;
}

function gameCard(g) {
  const tags = [g.players, g.duration, LEVEL[Number(g.difficulty)]].filter(Boolean);
  const i = GAMES.indexOf(g);
  return `<article class="card game-card" data-g="${i}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="${esc(g.name)}：查看规则">
    ${thumb(g, GAME_ICON[g.category] || '🎲', g.favorite ? '窝主推荐' : g.friendFavorite ? '窝主朋友推荐' : '')}
    <div class="body">
      <div class="title"><h4>${esc(g.name)}</h4></div>
      ${g.alias ? `<p class="alias">${esc(g.alias)}</p>` : ''}
      <p class="desc">${esc(g.description)}</p>
      <div class="meta">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      <span class="more">查看规则${g.playUrl ? ' · 可线上玩' : ''} ›</span>
    </div></article>`;
}

// 规则文字：以「- 」开头的行是列表项，以「  · 」开头的行是上一项的子项，其余为普通段落
function ruleText(text) {
  let html = '';
  let inList = false;
  String(text || '').split('\n').forEach((raw) => {
    const sub = raw.match(/^\s+[·•]\s*(.*)$/);
    const li = raw.match(/^\s*-\s+(.*)$/);
    if (sub && inList) { html = html.replace(/<\/li>$/, `<span class="sub">${esc(sub[1])}</span></li>`); return; }
    if (li) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${esc(li[1])}</li>`; return; }
    if (inList) { html += '</ul>'; inList = false; }
    if (raw.trim()) html += `<p>${esc(raw.trim())}</p>`;
  });
  return inList ? `${html}</ul>` : html;
}

function openGame(g) {
  const dlg = $('#game-dialog');
  const tags = [g.category, g.players, g.duration, LEVEL[Number(g.difficulty)]].filter(Boolean);
  const src = imgPath(g.image);
  const rules = (g.rules || []).filter((r) => r && (r.title || r.text));
  const url = /^https?:\/\//.test(g.playUrl || '') ? g.playUrl : '';
  dlg.querySelector('.sheet-body').innerHTML = `
    <div class="sheet-cover">${src ? `<img class="bg" src="${esc(src)}" alt=""><img src="${esc(src)}" alt="${esc(g.name)}">` : `<span>${GAME_ICON[g.category] || '🎲'}</span>`}</div>
    <div class="sheet-content">
      <h2 id="game-dialog-title">${esc(g.name)}</h2>
      ${g.alias ? `<p class="alias">${esc(g.alias)}</p>` : ''}
      <div class="meta">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      ${g.description ? `<p class="lead">${esc(g.description)}</p>` : ''}
      ${url ? `<a class="play" href="${esc(url)}" target="_blank" rel="noopener">🎮 ${esc(g.playLabel || '线上开玩')} <span aria-hidden="true">↗</span></a>` : ''}
      ${rules.length
        ? `<div class="rules">${rules.map((r) => `<section><h3>${esc(r.title)}</h3>${ruleText(r.text)}</section>`).join('')}</div>`
        : '<p class="empty">详细规则还在整理中，来了我们现场教。</p>'}
    </div>`;
  dlg.querySelector('.sheet-body').scrollTop = 0;
  document.documentElement.classList.add('modal-open');
  dlg.showModal();
}

function setupGameDialog() {
  const dlg = $('#game-dialog');
  dlg.addEventListener('close', () => document.documentElement.classList.remove('modal-open'));
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('.sheet-close')) dlg.close(); // 点遮罩或关闭按钮
  });
  const list = $('#games-list');
  const pick = (e) => {
    const c = e.target.closest('.game-card');
    if (c && GAMES[c.dataset.g]) openGame(GAMES[c.dataset.g]);
  };
  list.addEventListener('click', pick);
  list.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('game-card')) { e.preventDefault(); pick(e); }
  });
}

// 通用：分类筛选 + 分组展示
function mount({ items, list, chips, order, card, empty }) {
  const cats = [...new Set(items.map((i) => i.category || '其他'))].sort(
    (a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)
  );
  let current = '全部';
  const draw = () => {
    chips.innerHTML = ['全部', ...cats]
      .map((c) => {
        const n = c === '全部' ? items.length : items.filter((i) => (i.category || '其他') === c).length;
        return `<button class="chip${c === current ? ' on' : ''}" data-c="${esc(c)}">${esc(c)}<small>${n}</small></button>`;
      })
      .join('');
    const shown = current === '全部' ? cats : [current];
    list.innerHTML = items.length
      ? shown
          .map((c) => {
            const group = items.filter((i) => (i.category || '其他') === c);
            return `<div class="group"><h3>${esc(c)}</h3><div class="grid">${group.map(card).join('')}</div></div>`;
          })
          .join('')
      : `<p class="empty">${empty}</p>`;
  };
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (b) { current = b.dataset.c; draw(); }
  });
  draw();
}

async function init() {
  const [site, kitchen, games] = await Promise.all([load('site'), load('kitchen'), load('games')]);

  document.querySelectorAll('[data-site]').forEach((el) => { el.textContent = site[el.dataset.site] || ''; });
  if (site.name) document.title = site.name;
  if (site.notice) { $('#notice').hidden = false; $('#notice b').textContent = site.notice; }
  const members = (site.members || []).filter((m) => m && m.name);
  if (members.length) {
    $('#members').hidden = false;
    $('#member-list').innerHTML = members
      .map((m) => {
        const src = imgPath(m.photo);
        const face = src ? `<img src="${esc(src)}" alt="${esc(m.name)}" loading="lazy">` : esc(m.emoji || m.name.slice(0, 1));
        return `<div class="member"><div class="avatar">${face}</div><div>
          <div class="member-name"><strong>${esc(m.name)}</strong>${m.role ? `<span>${esc(m.role)}</span>` : ''}</div>
          ${m.bio ? `<p>${esc(m.bio)}</p>` : ''}</div></div>`;
      })
      .join('');
  }
  if (site.comingSoon) { $('#soon').hidden = false; $('#soon em').textContent = site.comingSoon; }

  const dishes = kitchen.dishes || [];
  const gameList = (GAMES = games.games || []);
  $('#kitchen-intro').textContent = kitchen.intro || '';
  $('#games-intro').textContent = games.intro || '';
  $('#kitchen-count').textContent = `${dishes.length} 道菜`;
  $('#games-count').textContent = `${gameList.length} 款桌游`;

  mount({ items: dishes, list: $('#kitchen-list'), chips: $('#kitchen-chips'), order: Object.keys(DISH_ICON), card: dishCard, empty: '菜单还在写，敬请期待。' });
  setupGameDialog();
  mount({ items: gameList, list: $('#games-list'), chips: $('#games-chips'), order: Object.keys(GAME_ICON), card: gameCard, empty: '桌游还在路上。' });
}

init().catch((err) => {
  console.error(err);
  $('#kitchen-list').innerHTML = '<p class="empty">内容加载失败，请刷新重试。</p>';
});
