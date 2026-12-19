(() => {
  // 阅读 GitHub 上的「友链申请」后，核对对方的网站，再把认可的站点写在下方。
  // 每行一条 { name: '站名', url: 'https://域名/', description: '一句话介绍', avatar: 'https://头像地址' },
  // avatar 可省略。删除对应行即可下架。未审核的申请不会出现在页面上。
  const approved = [
  ];

  function webUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
    } catch {}
    return '';
  }

  function friendCard(friend) {
    const href = webUrl(friend.url);
    if (!href || !friend.name) return null;
    const card = document.createElement('a');
    card.className = 'fl-card fl-friend';
    card.href = href;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    const badge = document.createElement('span');
    badge.className = 'fl-badge';
    badge.textContent = Array.from(friend.name)[0];
    const avatar = webUrl(friend.avatar);
    if (avatar) {
      const img = new Image();
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => badge.replaceChildren(img);
      img.src = avatar;
    }
    const label = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = friend.name;
    const desc = document.createElement('p');
    desc.textContent = friend.description || new URL(href).hostname;
    label.append(name, desc);
    card.append(badge, label);
    return card;
  }

  window.renderFriends = (element) => {
    const repo = window.BLOG_REPO || 'KitaSakana/kitasakana.github.io';
    const home = webUrl(window.BLOG_URL) ||
      (location.protocol === 'https:' && !['localhost','127.0.0.1','[::1]'].includes(location.hostname)
        ? new URL('./', location.href).href : 'https://kitasakana.github.io/');
    const details = [
      ['站名', "Yui’s Space"],
      ['网址', home],
      ['头像', new URL('art/avatar.png', home).href],
      ['简介', '写代码，画点像素，记录日常的奇思妙想。']
    ];
    const page = document.createElement('section');
    page.className = 'fl-page';
    page.innerHTML = `
      <h1><svg viewBox="0 0 24 16" width="36" height="24" aria-hidden="true" shape-rendering="crispEdges">
        <path fill="#ab91ff" d="M2 3h10v2H4v6h5v2H2v-2H0V5h2z"/>
        <path fill="#ff91b8" d="M12 3h10v2h2v6h-2v2H12v-2h8V5h-8z"/>
        <path fill="currentColor" d="M7 7h10v2H7z"/></svg>友情链接</h1>
      <div class="fl-list"></div>
      <div class="fl-columns">
        <section class="fl-card fl-site">
          <h2>本站信息</h2>
          <div class="fl-identity"><img src="art/avatar.png?v=2" alt="Yui" width="80" height="80">
            <div><strong>Yui’s Space</strong><p>写代码，画点像素，记录日常的奇思妙想。</p></div>
          </div>
          <dl></dl>
          <button class="fl-btn fl-copy" type="button">复制本站信息</button>
          <div class="fl-status" aria-live="polite"></div>
        </section>
        <section class="fl-card">
          <h2>交换友链</h2>
          <p>欢迎独立博客来串门！先在你的网站放上本站链接，再填写下面的信息。</p>
          <form>
            <label>站点名称<input name="sitename" required maxlength="45" placeholder="你的博客叫什么？"></label>
            <label>网站地址<input name="siteurl" required type="url" maxlength="240" placeholder="https://example.com"></label>
            <label>一句话介绍<input name="summary" required maxlength="90" placeholder="你喜欢写些什么？"></label>
            <label>头像地址（选填）<input name="avatar" type="url" maxlength="240" placeholder="https://example.com/avatar.png"></label>
            <p class="fl-note">申请内容会预填到 GitHub。登录后确认并公开提交 Issue，站长审核通过后会在这里展示。请勿填写私人信息。</p>
            <button class="fl-btn" type="submit">去 GitHub 申请友链</button>
          </form>
        </section>
      </div>`;
    element.replaceChildren(page);
    const find = selector => page.querySelector(selector);
    find('.fl-list').append(...approved.map(friendCard).filter(Boolean));
    const dl = find('dl');
    for (const [key, value] of details) {
      if (key === '站名' || key === '简介') continue;
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = key;
      dd.textContent = value;
      dl.append(dt, dd);
    }
    const copyText = details.map(([k,v]) => k + '：' + v).join('\n');
    const status = find('.fl-status');
    find('.fl-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(copyText);
        status.textContent = '已复制站名、网址、头像和简介。';
      } catch {
        const area = document.createElement('textarea');
        area.value = copyText;
        area.readOnly = true;
        area.rows = 5;
        area.setAttribute('aria-label', '本站信息');
        status.replaceChildren('浏览器未允许复制，请手动复制以下内容。', area);
        area.select();
      }
    };
    const form = find('form');
    form.oninput = event => event.target.setCustomValidity('');
    form.onsubmit = event => {
      event.preventDefault();
      const fields = [...form.querySelectorAll('input')];
      const values = [];
      for (const field of fields) {
        const raw = field.value.trim();
        const value = field.type === 'url' ? webUrl(raw) : raw;
        if (!value && (field.required || raw)) {
          field.setCustomValidity(field.type === 'url' ? '请填写有效的 HTTPS 网址。' : '请填写内容。');
          field.reportValidity();
          return;
        }
        values.push(value.replaceAll('`', '｀'));
      }
      const [name, url, description, avatar] = values;
      const issue = new URL('https://github.com/' + repo + '/issues/new');
      issue.searchParams.set('title', '友链申请 · ' + name);
      issue.searchParams.set('body', ['站名：' + name, '网址：' + url, '简介：' + description,
        '头像：' + (avatar || '无')].map(line => '    ' + line).join('\n'));
      window.open(issue.href, '_blank', 'noopener,noreferrer');
    };
  };
})();
