// The black cat sits on the roof rail, separate from the article feed.
function mountCat(hero) {
  const actor = document.createElement('section');
  actor.className='night-cat';
  actor.setAttribute('aria-label','小夜的屋顶');
  actor.innerHTML=`
    <div class="launch-strip">
      <button class="launch" aria-label="和小夜一起出发，星海夜航">
        <svg viewBox="0 0 22 17" width="34" height="27" shape-rendering="crispEdges" aria-hidden="true">
          <path fill="#eb72aa" d="M0 13h4v-2h3V9h5v3H9v2H6v2H0zM2 8h4V7h3v1H6v1H2z"/>
          <path fill="#402551" d="M13 0h3v3h2v2h4v3h-2v2h-2v5h-3v-1h-1v-1h-2v1H9V9H7V7H5V4h6V2h2z"/>
          <path fill="#ffc056" d="M14 2h1v2h2v2h3v1h-2v2h-2v4h-1v-1h-3v-1h-1v1h-1V8H8V6h5V4h1z"/>
          <path fill="#fff9cf" d="M14 4h1v2h-1v1h-3v1H9V6h4V5h1z"/>
        </svg>星海夜航<span aria-hidden="true">▶</span>
      </button>
    </div>
    <button class="kitten" aria-label="和小夜玩，展开互动" aria-expanded="false" aria-controls="kitten-actions">
      <canvas width="108" height="62" aria-hidden="true"></canvas>
    </button>
    <div class="play-tray" id="kitten-actions" hidden>
      <div class="pet-status"><span role="status">喵？想玩什么？</span><button aria-label="收起互动">×</button></div>
      <div class="pet-row"><button>摸摸头</button><button>喂小鱼</button><button>逗猫棒</button></div>
      <div class="cat-love" role="img"></div>
    </div>`;
  hero.append(actor);
  const kitten=actor.querySelector('.kitten'), canvas=kitten.querySelector('canvas');
  const tray=actor.querySelector('.play-tray'), say=tray.querySelector('[role=status]'), hearts=tray.querySelector('.cat-love');
  const ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let score=Math.min(5,Math.max(0,Number(pref('yui:cat'))||0)), action='idle', start=0, aim=0, visible=true;
  let frame=0, last=-100, active=true, closeFlight;
  function love(){
    hearts.innerHTML=heart.repeat(5);
    [...hearts.children].forEach((el,i)=>el.classList.toggle('empty',i>=score));
    hearts.setAttribute('aria-label','亲密度 '+score+' / 5');
  }
  love();
  const phrases=[
    ['呼噜噜……再摸一下。','小夜蹭了蹭你的手。','耳朵也想被摸摸。'],
    ['咔嚓！尾巴都翘起来了。','鱼干收下了，喵。','偷偷藏起半条鱼。'],
    ['抓到啦！再来一次？','比天线还高！','差点就够到月亮了。']
  ];
  function draw(now) {
    if(!active || !ctx)return;
    const u=Math.min(1,Math.max(0,(now-start)/1450));
    if(u===1)action='idle';
    const t=reduced.matches?0:now/1000;
    ctx.clearRect(0,0,108,62);
    // Keep the shadow on the rail while the paws leave the ground.
    const lift=action==='play'?Math.sin(Math.PI*u):0;
    const inset=Math.round(5*lift);
    ctx.fillStyle='#28163d70';ctx.fillRect(37+inset,59,38-inset*2,2);
    ctx.fillStyle='#130e2fba';ctx.fillRect(41+inset,60,30-inset*2,1);
    if(!reduced.matches){
      for(let i=0;i<12;i++) {
        const a=(i*2.4+t*.65), k=(i/12+t*.32)%1;
        ctx.globalAlpha=(tray.hidden?.7:1)*Math.sin(Math.PI*k);
        ctx.fillStyle=['#fff3aa','#ffbce0','#a3f7ff'][i%3];
        ctx.fillRect(Math.round(58+Math.sin(a)*(22+i)),Math.round(59-56*k),i%4?1:2,i%4?1:2);
      }
      ctx.globalAlpha=1;
    }
    drawKitten(ctx,54,60,1,t,action,reduced.matches?.48:u,aim);
  }
  function loop(now) {
    frame=0;
    if(!active || !visible || document.hidden || closeFlight || reduced.matches)return;
    if(now-last>=(action==='idle'?50:30)){last=now;draw(now)}
    frame=requestAnimationFrame(loop);
  }
  function wake(){
    cancelAnimationFrame(frame);
    draw(performance.now());
    frame=requestAnimationFrame(loop);
  }
  function toggle(open) {
    tray.hidden=!open;
    kitten.setAttribute('aria-expanded',String(open));
    kitten.ariaLabel=open?'摸摸小夜':'和小夜玩，展开互动';
    if(open)say.textContent=score?'又见面了，来陪我吧。':'喵？想玩什么？';
  }
  function play(i) {
    start=performance.now();action=['pet','feed','play'][i];
    const lines=phrases[i].filter(x=>x!==say.textContent);
    say.textContent=score===4?'小夜记住你了！':lines[Math.floor(Math.random()*lines.length)];
    score=Math.min(score+1,5);pref('yui:cat',String(score)); love();wake();
  }
  kitten.onclick=()=>tray.hidden?toggle(true):play(0);
  tray.querySelector('.pet-status button').onclick=()=>{toggle(false);kitten.focus({preventScroll:true})};
  tray.querySelectorAll('.pet-row button').forEach((button,i)=>button.onclick=()=>play(i));
  function outside(e){if(!tray.hidden&&!actor.contains(e.target))toggle(false)}
  function escape(e){if(e.key==='Escape'&&!tray.hidden){toggle(false);kitten.focus({preventScroll:true})}}
  actor.querySelector('.launch').onclick=()=>{
    toggle(false);
    closeFlight=launchFlight(()=>{closeFlight=null;wake()});
  };
  function track(e){
    const center=actor.getBoundingClientRect?.().left ?? innerWidth*.54;
    aim=Math.max(-1,Math.min(1,(e.clientX-center)/Math.min(innerWidth*.22,160)));
  }
  function reset(){aim=0}
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;wake()});
  io.observe(kitten);
  hero.addEventListener('pointermove',track);
  hero.addEventListener('pointerleave',reset);
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
  wake();
  return ()=>{
    active=false;closeFlight?.();cancelAnimationFrame(frame);io.disconnect();
    hero.removeEventListener('pointermove',track);hero.removeEventListener('pointerleave',reset);
    document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);
    document.removeEventListener('visibilitychange',wake); reduced.removeEventListener('change',wake);
    actor.remove();
  };
}

