const $ = selector=>document.querySelector(selector);
const main=$('main'), modal=$('#search-box'), input=$('#query');
const escapeHTML = text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tags=[...new Set(posts.flatMap(p=>p.tags))], cats=[...new Set(posts.map(p=>p.category))];
const routes=[['','home','首页'],['archive','archive','归档'],['tags','tags','标签'],['friends','link','友链'],['about','about','关于']];

$('nav').innerHTML=routes.map(([key,i,name])=>'<a href="#/'+key+'">'+icon(i)+name+'</a>').join('');
$('#logo').innerHTML=lettering('Yui');
$('#title').innerHTML=lettering("Yui’s Space");
$('.hearts').innerHTML=heart.repeat(3);
$('footer span').innerHTML=heart;
$('#search').innerHTML=$('.searchbox span').innerHTML=icon('search');
$('#close').innerHTML=icon('close');
function pref(key,val){
  try { if(val===undefined)return localStorage.getItem(key);localStorage.setItem(key,val) } catch {}
}
function theme(light) {
  document.documentElement.classList.toggle('light',light);
  $('#theme').innerHTML=icon(light?'moon':'sun');
  $('#theme').title=light?'切换至深色':'切换至浅色';
}
theme(pref('theme')==='light');
$('#theme').onclick=()=>{
  const light=!document.documentElement.classList.contains('light');
  pref('theme',light?'light':'dark');
  change(()=>theme(light));
};
function change(fn){
  pageTransition.finish();
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(fn);
  else fn();
}
function inline(s){
  return escapeHTML(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" rel="noreferrer" target="_blank">$1</a>');
}
function markdown(source){
  return source.split('```').map((part,i)=>{
    if(i%2){
      const [lang,...lines]=part.split('\n');
      return '<div class="code"><div>'+escapeHTML(lang)+'<button class="copy">复制代码</button></div><pre><code>'+escapeHTML(lines.join('\n').trimEnd())+'</code></pre></div>';
    }
    return part.split('\n').map(raw=>{
      const s=raw.trim();
      if(!s)return '';
      const image=s.match(/^!\[([^\]]*)\]\(((?:https:\/\/|art\/)[^\s)]+)\)$/);
      if(image)return '<img loading="lazy" alt="'+escapeHTML(image[1])+'" src="'+escapeHTML(image[2])+'">';
      const el=s.startsWith('## ')?'h2':s.startsWith('### ')?'h3':s.startsWith('> ')?'blockquote':'p';
      return '<'+el+'>'+inline(s.replace(/^(#{2,3}|>) /,''))+'</'+el+'>';
    }).join('');
  }).join('');
}
const postURL=p=>'#/post/'+p.slug;
const tagLink=t=>'<a class="chip c'+(tags.indexOf(t)%4)+'" href="#/tags/'+encodeURIComponent(t)+'"># '+escapeHTML(t)+'</a>';
const meta=p=>'<div class="meta">'+icon('date')+'<time>'+p.date+'</time>'+icon('clock')+p.minutes+' 分钟阅读</div>';
function card(p){
  return '<article class="post panel"><a tabindex="-1" aria-hidden="true" href="'+postURL(p)+'" class="cover"><div class="shot pic'+p.cover+'"></div></a><div class="desc">'+
  meta(p)+'<h3><a href="'+postURL(p)+'">'+escapeHTML(p.title)+'</a></h3><p>'+escapeHTML(p.summary)+'</p><div class="chips">'+p.tags.map(tagLink).join('')+'</div></div></article>';
}
function author(){
  return '<section class="profile panel"><div class="windowbar"><span>Yui.exe</span><button id="fold" aria-label="折叠个人资料" aria-expanded="true">−</button></div><a href="#/about" class="avatar" aria-label="关于 Yui"></a><h2>Yui '+heart+'</h2><a class="handle" href="https://github.com/KitaSakana" target="_blank" rel="noopener">@KitaSakana</a><p>写代码，也收集夜晚的风。</p><div class="numbers">'+
  [['archive',posts.length,'文章'],['categories',cats.length,'分类'],['tags',tags.length,'标签']].map(([key,n,title])=>'<a href="#/'+key+'"><b>'+n+'</b>'+title+'</a>').join('')+'</div></section>';
}
function aside(){
  return '<aside>'+author()+'<div id="activity"></div><div class="panel tagbox"><h3>'+icon('tags')+'文章标签</h3><div class="chips">'+tags.map(tagLink).join('')+'</div></div></aside>';
}
function row(p){return '<a class="row" href="'+postURL(p)+'"><time>'+p.date+'</time><strong>'+escapeHTML(p.title)+'</strong></a>'}
let grid=pref('layout')==='grid', unmountCat;
function layout(){
  $('#feed').classList.toggle('grid',grid);
  $('#list').setAttribute('aria-pressed',String(!grid));$('#grid').setAttribute('aria-pressed',String(grid));
}
function render(){
  unmountCat?.();
  unmountCat=null;
  const [,key='',value='']=location.hash.split('/');
  let name='';
  try{name=decodeURIComponent(value)}catch{}
  document.body.classList.toggle('inner',!!key);
  $('nav').querySelectorAll('a').forEach((a,i)=>{
    if(routes[i][0]===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  let html='', title=routes.find(([k])=>k===key)?.[2]||'',sidebar=true;
  if(!key){
    html='<div class="section-title"><h2>'+book+'最新文章</h2><div class="toggle"><button id="list" aria-label="列表视图">'+icon('list')+'</button><button id="grid" aria-label="网格视图">'+icon('grid')+'</button></div></div><div id="feed">'+posts.map(card).join('')+'</div>';
  } else if(key==='archive'){
    let last='';
    html='<h1>文章归档</h1><div class="panel paper">'+posts.map(p=>{
      const month=p.date.slice(0,7),sub=month!==last?'<h2>'+month.replace('-',' 年 ')+' 月</h2>':'';
      last=month;return sub+row(p);
    }).join('')+'</div>';
  } else if(key==='tags'||key==='categories'){
    const isTag=key==='tags', options=isTag?tags:cats;
    title=isTag?'文章标签':'文章分类';
    const found=posts.filter(p=>!name||(isTag?p.tags.includes(name):p.category===name));
    html='<h1>'+title+'</h1><div class="panel paper"><div class="chips">'+['',...options].map(t=>'<a class="chip '+(t===name?'chosen':'')+'" href="#/'+key+'/'+encodeURIComponent(t)+'">'+escapeHTML(t||'全部')+'</a>').join('')+'</div><p>'+found.length+' 篇文章</p>'+found.map(row).join('')+'</div>';
  } else if(key==='post'&&posts.some(p=>p.slug===name)){
    const p=posts.find(p=>p.slug===name);title=p.title;
    html='<article class="panel paper reading"><a href="#/categories/'+encodeURIComponent(p.category)+'">'+escapeHTML(p.category)+'</a><h1>'+escapeHTML(title)+'</h1>'+meta(p)+markdown(p.body)+'<div class="chips">'+p.tags.map(tagLink).join('')+'</div></article><div class="end"><a href="#/">回到首页</a><a href="#/archive">浏览归档</a></div>';
  } else if(key==='friends'){
    sidebar=false;html='<div id="friends"></div>';
  } else if(key==='about'||key==='github'){
    title='关于 Yui';sidebar=false;
    html='<section class="panel about"><div class="avatar"></div><div><h1>你好，我是 Yui</h1><p>这里放着我的技术笔记、像素画实验，还有一些不定期更新的生活随笔。</p><a href="https://github.com/KitaSakana" target="_blank" rel="noopener">GitHub · @KitaSakana</a></div></section><div id="full-github"></div>';
  } else html='<h1>没找到这个页面</h1><a href="#/">回到首页</a>';
  document.title=(key?title+' · ':'')+"Yui’s Space";
  main.innerHTML='<div class="'+(sidebar?'columns':'single')+'"><section class="primary">'+html+'</section>'+(sidebar?aside():'')+'</div>';
  if(!key){
    layout();
    unmountCat=mountCat($('#hero'));
    for(const mode of ['list','grid'])$('#'+mode).onclick=()=>{grid=mode==='grid';pref('layout',mode);change(layout)};
  }
  if($('#fold'))$('#fold').onclick=()=>{
    const closed=$('.profile').classList.toggle('folded');
    $('#fold').setAttribute('aria-expanded',String(!closed));$('#fold').textContent=closed?'+':'−';
    $('#fold').ariaLabel=closed?'展开个人资料':'折叠个人资料';
  };
  if($('#friends'))window.renderFriends($('#friends'));
  if($('#activity'))window.renderGithub($('#activity'),true);
  if($('#full-github'))window.renderGithub($('#full-github'));
}
window.onhashchange=()=>{
  modal.close();
  pageTransition.navigate(()=>{render();scrollTo(0,0);main.focus({preventScroll:true})});
};
main.addEventListener('click',async event=>{
  if(event.target.matches('button.copy')){
    const b=event.target;
    try{await navigator.clipboard.writeText(b.parentNode.nextElementSibling.textContent);b.textContent='已复制'}catch{b.textContent='请手动复制'}
    setTimeout(()=>b.textContent='复制代码',1500);
  }
});
function search(){
  const terms=input.value.toLowerCase().trim().split(/\s+/);
  const result=posts.filter(p=>terms.every(t=>[p.title,p.body,p.tags.join(' '),p.category,p.summary].join(' ').toLowerCase().includes(t)));
  $('#hits').innerHTML=result.map(row).join('')||'<p>没有匹配的文章，换个关键词试试。</p>';
}
$('#search').onclick=()=>{pageTransition.finish();input.value='';search();modal.showModal();input.focus()};
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()};
input.oninput=search;
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!document.querySelector('dialog[open]')&&!e.target.matches('input, textarea')&&!e.target.isContentEditable){e.preventDefault();$('#search').click()}
  if(e.key==='Enter'&&e.target===input)$('#hits a')?.click();
});
render();
