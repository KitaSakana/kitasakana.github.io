(() => {
  const user = 'KitaSakana';
  const profile = 'https://github.com/' + user;
  const cacheKey = 'yui:github:v2';
  const state = { ...window.kitaGithubData };
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    if (saved?.days?.at(-1)?.[0] >= (state.days?.at(-1)?.[0] || '') && saved.dayFetch > (state.updated || 0)) {
      state.days = saved.days;
      state.dayFetch = saved.dayFetch;
    }
    if (saved?.repoFetch > (state.updated || 0)) {
      state.projects = saved.projects;
      state.repoFetch = saved.repoFetch;
    }
  } catch {}
  const pending = new Map();
  function refresh(key, url, transform) {
    if (typeof window.AbortSignal?.timeout !== 'function') return Promise.resolve(false);
    if (pending.has(key)) return pending.get(key);
    if (Date.now() - (state[key] || 0) < 30 * 60 * 1000) return Promise.resolve(false);
    const request = fetch(url, {signal: AbortSignal.timeout(9000), referrerPolicy: 'no-referrer'})
      .then(r => { if (!r.ok) throw Error('GitHub response ' + r.status); return r.json(); })
      .then(data => {
        transform(data);
        state[key] = Date.now();
        try { localStorage.setItem(cacheKey, JSON.stringify(state)); } catch {}
        return true;
      }).catch(() => false).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  }
  function updateDays(data) {
    const days = data.contributions.map(d => [d.date, d.count, d.level]);
    if (days.length < 360 || days.length > 378 ||
        days.some(([date,count,level]) => !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          !Number.isSafeInteger(count) || count < 0 || ![0,1,2,3,4].includes(level)) ||
        days.at(-1)[0] < (state.days?.at(-1)?.[0] || '')) throw Error('Incomplete calendar');
    if (JSON.stringify(days) !== JSON.stringify(state.days)) state.days = days;
  }
  function updateRepos(data) {
    const repos = data.filter(r => !r.fork).slice(0,6)
      .map(r => [r.name, r.description, r.language, r.stargazers_count, r.pushed_at]);
    if (JSON.stringify(repos) !== JSON.stringify(state.projects)) state.projects = repos;
  }
  function node(parent, tag, cls, value) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    parent.appendChild(el);
    return el;
  }
  function link(parent, cls, label, url) {
    const el = node(parent, 'a', cls, label);
    el.href = url;
    if (!url.startsWith('#')) {
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
    return el;
  }
  function chart(parent, compact) {
    parent.replaceChildren();
    if (!state.days?.length) {
      link(parent,'kg-more','在 GitHub 查看贡献记录',profile);
      return;
    }
    const days = state.days;
    const total = days.reduce((sum,d) => sum+d[1],0);
    const status = node(parent, 'div', 'kg-status');
    const defaultMessage = '近一年 ' + total.toLocaleString('zh-CN') + ' 次贡献';
    const label = node(status, 'span', '', defaultMessage);
    if (!compact) node(status,'span','kg-date',days[0][0]+' 至 '+days.at(-1)[0]);
    const scroller = node(parent,'div','kg-scroll');
    const box = node(scroller,'div','kg-box');
    // Start on the newest week without measuring the grid during navigation.
    scroller.dir = 'rtl';
    box.dir = 'ltr';
    const cols = Math.ceil((days.length+new Date(days[0][0]).getUTCDay())/7);
    box.style.setProperty('--kg-cols', cols);
    const months = compact ? null : node(box,'div','kg-months');
    const grid = node(box,'div','kg-days');
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label','GitHub 每日贡献，使用方向键查看日期');
    let selected = days.length - 1;
    function inspect(cell) {
      if (!cell?.dataset.info) return;
      label.textContent = cell.dataset.info;
    }
    days.forEach(([date,count,level], i) => {
      const cell = node(grid, 'span', 'kg-day kg-' + level);
      cell.dataset.info = date + ' · ' + count + ' 次贡献';
      cell.setAttribute('aria-label', cell.dataset.info);
      cell.setAttribute('role', 'img');
      cell.tabIndex = i === selected ? 0 : -1;
      if (!i) cell.style.gridRowStart = new Date(date).getUTCDay() + 1;
      if (months && date.endsWith('-01') && i < days.length - 16) {
        const m = node(months,'span','',Number(date.slice(5,7)) + '月');
        m.style.gridColumnStart = Math.floor((i + new Date(days[0][0]).getUTCDay())/7) + 1;
      }
    });
    grid.onpointerover = e => inspect(e.target);
    grid.onfocusin = e => {
      grid.children[selected].tabIndex = -1;
      selected = Array.prototype.indexOf.call(grid.children, e.target);
      e.target.tabIndex = 0;
      inspect(e.target);
    };
    grid.onpointerleave = grid.onfocusout = () => { label.textContent = defaultMessage; };
    grid.onkeydown = e => {
      const dir = {ArrowLeft:-7, ArrowRight:7, ArrowUp:-1, ArrowDown:1}[e.key];
      if (!dir) return;
      e.preventDefault();
      grid.children[selected + dir]?.focus();
    };
    const legend = node(parent,'div','kg-legend');
    node(legend,'span','kg-caption',compact ? '截至 ' + days.at(-1)[0] : '贡献强度');
    node(legend,'span','','少');
    for (let i=0;i<=4;i++) node(legend,'span','kg-day kg-'+i);
    node(legend,'span','','多');
    return grid.onpointerleave;
  }
  function projects(parent) {
    parent.replaceChildren();
    const head = node(parent,'div','kg-head');
    node(head,'h2','','近期更新');
    link(head,'kg-more','全部仓库', profile+'?tab=repositories');
    const list = node(parent,'div','kg-list');
    for (const [name,desc,lang,stars,pushed] of state.projects || []) {
      const repo = link(list,'kg-repo',null,profile + '/' + encodeURIComponent(name));
      node(repo,'strong','',name);
      if (desc) node(repo,'p','',desc);
      const meta = node(repo,'div','kg-meta');
      if (lang) node(meta,'span','',lang);
      if (stars) node(meta,'span','','★ ' + stars);
      if (pushed) node(meta,'span','',pushed.slice(0,10) + ' 更新');
    }
    if (!list.children.length) link(list,'kg-more','前往 GitHub 浏览项目',profile);
  }
  const views = new Map();
  function createView(compact) {
    const root = document.createElement('div');
    root.className = compact ? 'kg kg-mini' : 'kg kg-full';
    const panel = node(root,'section','kg-card');
    const row = node(panel,'div','kg-head');
    const title = node(row,'h2','kg-title');
    title.innerHTML = '<svg viewBox="0 0 20 19" width="21" height="20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 0C4.5 0 0 4.38 0 9.8a9.82 9.82 0 0 0 6.84 9.3c.5.09.68-.21.68-.47v-1.88c-2.78.59-3.36-1.16-3.36-1.16-.45-1.14-1.11-1.44-1.11-1.44-.91-.61.07-.6.07-.6 1 .07 1.53 1.01 1.53 1.01.9 1.5 2.34 1.07 2.91.82a2 2 0 0 1 .64-1.31c-2.22-.25-4.56-1.09-4.56-4.85 0-1.07.39-1.95 1.03-2.64-.1-.24-.45-1.25.1-2.6 0 0 .84-.26 2.75 1.01a9.9 9.9 0 0 1 5 0c1.91-1.27 2.75-1.01 2.75-1.01.55 1.35.2 2.36.1 2.6.64.69 1.03 1.57 1.03 2.64 0 3.77-2.34 4.6-4.57 4.84.36.31.68.9.68 1.82v2.75c0 .26.18.57.69.47A9.8 9.8 0 0 0 20 9.8C20 4.38 15.52 0 10 0Z"/></svg>GitHub';
    link(row,'kg-more',compact ? '查看项目' : '@' + user,compact ? '#/github' : profile);
    const graph = node(panel,'div','kg-graph');
    const recent = compact ? null : node(root,'section','kg-recent');
    let days = null, repos = null, resetLabel;
    function sync() {
      if (days !== state.days && !graph.contains(document.activeElement)) {
        resetLabel = chart(graph,compact);
        days = state.days;
      }
      if (recent && repos !== state.projects && !recent.contains(document.activeElement)) {
        projects(recent);
        repos = state.projects;
      }
    }
    return {root, sync, reset: () => resetLabel?.()};
  }
  window.renderGithub = function(element, compact = false) {
    if (!views.has(compact)) views.set(compact,createView(compact));
    const view = views.get(compact);
    view.sync();
    if (view.root.parentNode !== element) {
      view.reset();
      element.replaceChildren(view.root);
    }
    const redraw = changed => { if (changed && view.root.isConnected) view.sync(); };
    refresh('dayFetch','https://github-contributions-api.jogruber.de/v4/' + user + '?y=last',updateDays)
      .then(redraw);
    if (!compact) {
      refresh('repoFetch','https://api.github.com/users/' + user + '/repos?sort=pushed&per_page=100',updateRepos)
        .then(redraw);
    }
  };
})();
