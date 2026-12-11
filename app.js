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
  return `<article class="card">
    ${thumb(g, GAME_ICON[g.category] || '🎲', g.favorite ? '窝主推荐' : g.friendFavorite ? '窝主朋友推荐' : '')}
    <div class="body">
      <div class="title"><h4>${esc(g.name)}</h4></div>
      <p class="desc">${esc(g.description)}</p>
      <div class="meta">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    </div></article>`;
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
  const gameList = games.games || [];
  $('#kitchen-intro').textContent = kitchen.intro || '';
  $('#games-intro').textContent = games.intro || '';
  $('#kitchen-count').textContent = `${dishes.length} 道菜`;
  $('#games-count').textContent = `${gameList.length} 款桌游`;

  mount({ items: dishes, list: $('#kitchen-list'), chips: $('#kitchen-chips'), order: Object.keys(DISH_ICON), card: dishCard, empty: '菜单还在写，敬请期待。' });
  mount({ items: gameList, list: $('#games-list'), chips: $('#games-chips'), order: Object.keys(GAME_ICON), card: gameCard, empty: '桌游还在路上。' });
}

init().catch((err) => {
  console.error(err);
  $('#kitchen-list').innerHTML = '<p class="empty">内容加载失败，请刷新重试。</p>';
});
