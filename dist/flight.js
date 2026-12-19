// No score or countdown: each of the six lights opens a page of the blog.
function launchFlight(onReturn) {
  const view=document.createElement('dialog');
  view.id='flight';
  view.setAttribute('aria-label','从金峰山出发的星海夜航');
  view.innerHTML=`
    <canvas tabindex="0" aria-label="星海夜航，移动鼠标、触碰星星或使用方向键飞行。按空格自动飞向下一颗星。"></canvas>
    <div class="sky-hud">
      <div class="flight-log"><h2>星海夜航</h2><span></span></div>
      <div class="sky-controls"><button class="sea-sound" aria-pressed="false">♫ 开启海声</button><button class="land">返回博客</button></div>
    </div>
    <div class="sky-guide"><strong>熊本 · 金峰山顶</strong><p>海的对面，是长崎的渔火。</p>
    <small>触碰金色星星，和小夜一起升空</small></div>
    <div class="atlas"></div>
    <div class="voyage-end" hidden><p>每颗星都藏着一篇文章，点亮它读一读</p>
    <a class="story-link"></a><button class="save-card">保存夜航明信片</button><button class="replay">再次起飞</button></div>
    <div class="sky-status" role="status"></div>`;
  document.body.append(view);
  const get=s=>view.querySelector(s);
  const canvas=get('canvas'),ctx=canvas.getContext('2d');
  const log=get('.flight-log span'),guide=get('.sky-guide'),end=get('.voyage-end'),atlas=get('.atlas');
  const status=get('.sky-status'), sound=get('.sea-sound'), tide=createTide();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const events=new AbortController();
  const listen=(obj,key,fn)=>obj.addEventListener(key,fn,{signal:events.signal});
  let w,h,k,background,raf,resizeTimer,closed=false;
  const keys=new Set();
  const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  const ease=t=>t*t*(3-2*t);
  const tan=Math.PI*2;
  const lights=[ [.65,.55],[.32,.43],[.48,.27],[.77,.38],[.56,.62],[.22,.31] ];
  const tracks=Array.from({length:175},()=>({a:Math.random()*tan,z:Math.random(),speed:.12+Math.random()*.21}));
  const points=[], fragments=[],trail=[];
  const dust=['#99faff','#c3abff','#8dc6ff','#fcf3ff'];
  let count,elapsed,lastTime,age,ascent,finishAt,rx,px,py,dx,dy,assisted;
  let comet, star;
  function size(){
    const scale=Math.min(700/innerWidth,470/innerHeight,1/1.55);
    const width=Math.max(1,Math.round(innerWidth*scale)), height=Math.max(1,Math.round(innerHeight*scale));
    if(w===width && h===height)return;
    canvas.width=w=width;canvas.height=h=height;
    // Leave room for ear tips above the highest light and the tail at the left edge.
    k=Math.min(1.28,Math.max(.7,Math.min(w,h)/340),w/280,h/280);
    ctx.imageSmoothingEnabled=false;
    background=createHorizon(w,h);
  }
  function target(){
    const [x,y]=lights[count];
    // Keep the first light above the boats. Later stars vary on every trip.
    star=count?{x:x+(Math.random()-.5)*.105,y:y+(Math.random()-.5)*.08}:{x,y};
    if(innerHeight<430)star.y=clamp(star.y,.27,.6);
    age=0;assisted=false;
  }
  function restart(){
    elapsed=count=age=ascent=finishAt=0;
    points.length=fragments.length=trail.length=0;
    status.textContent='';
    px=dx=.29;py=dy=innerHeight<430?.61:.71;rx=0;comet=0;
    get('.save-card').textContent='保存夜航明信片';
    guide.hidden=false;end.hidden=true;atlas.replaceChildren();
    log.textContent='★ 0 / 6';
    get('.sky-guide strong').textContent='熊本 · 金峰山顶';
    get('.sky-guide p').textContent='海的对面，是长崎的渔火。';
    get('.sky-guide small').textContent=matchMedia('(pointer:coarse)').matches?'轻触金色星星，和小夜一起升空':'移动鼠标追星，或按空格自动飞向下一颗';
    target();
    canvas.focus({preventScroll:true});
  }
  function choose(i){
    const post=posts[i%posts.length];
    get('.story-link').textContent=post.title;
    get('.story-link').href=postURL(post);
    [...atlas.children].forEach((node,j)=>node.setAttribute('aria-pressed',String(i===j)));
  }
  function finale(){
    guide.hidden=true;end.hidden=false;
    tide.chime(6);
    if(!posts.length){
      get('.story-link').hidden=true;
      status.textContent=get('.voyage-end p').textContent='星鲸出现了，保存这片夜空吧。';
      return;
    }
    status.textContent='已点亮六颗星，星鲸出现了。选择一颗星阅读，或保存夜航明信片。';
    points.forEach(({x,y},i)=>{
      const node=document.createElement('button');
      node.className='star-node';node.textContent='★';
      node.style.left=x*100+'%';node.style.top=y*100+'%';
      node.ariaLabel='选择星星 '+(i+1)+'，'+posts[i%posts.length].title;
      node.onclick=event=>{
        choose(i);
        if(event.detail===0)get('.story-link').focus({preventScroll:true});
      };
      atlas.append(node);
    });
    choose(0);
  }
  function collect(){
    tide.chime(count);
    for(let i=0;!reduced.matches&&i<24+3*count;i++){
      const angle=Math.random()*tan, speed=25+105*Math.random();
      fragments.push({x:star.x,y:star.y,age:0,dx:speed*Math.cos(angle),dy:speed*Math.sin(angle),
        color:i%5?dust[i%4]:'#ffe79a'});
    }
    points.push(star);
    count++;
    log.textContent='★ '+count+' / 6';
    status.textContent='收集到第 '+count+' 颗星';
    const lines=['','有明海 · 离岸','渔火在身后渐远','越过云层','群星近在咫尺','再追一颗星','听，星鲸的回声'];
    get('.sky-guide strong').textContent=lines[count];
    get('.sky-guide p').textContent='';
    get('.sky-guide small').textContent=count<6?'集齐六颗星，唤醒星鲸':'金峰山的夜空，留给你作纪念。';
    comet=1;
    if(count===6){finishAt=elapsed;star=null;keys.clear()}
    else target();
  }
  function flyTo(x,y){
    if(finishAt)return;
    dx=clamp(x,Math.max(.1,40*k/w),Math.min(.9,1-28*k/w));
    dy=clamp(y,Math.max(.18,56*k/h),.78);assisted=false;
  }
  function steer(e){
    if(e.pointerType==='touch' && e.type==='pointermove' && !e.buttons)return;
    flyTo(e.clientX/innerWidth,e.clientY/innerHeight);
    if(e.type==='pointerdown')canvas.focus({preventScroll:true});
  }
  listen(canvas,'pointermove',steer);
  listen(canvas,'pointerdown',steer);
  listen(view,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||finishAt)return;
    if(e.code==='Space'&&e.target===canvas){
      e.preventDefault();if(!e.repeat)assisted=true;
    }
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
      e.preventDefault();keys.add(e.code);assisted=false;
    }
  });
  listen(window,'keyup',e=>keys.delete(e.code));
  listen(window,'blur',()=>keys.clear());
  listen(window,'resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(size,120)});
  listen(window,'hashchange',close);
  listen(window,'pagehide',close);
  function update(dt){
    elapsed+=dt;age+=dt;comet=Math.max(0,comet-dt*1.1);
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    const right=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
    const up=down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
    if(right||up)flyTo(dx+right*dt*.54,dy+up*dt*.65);
    if(finishAt){
      dx=.25;dy=.68;
      if(elapsed-finishAt>1.7 && end.hidden)finale();
    }else if(assisted){dx=star.x;dy=star.y}
    const friction=1-Math.exp(-dt*(assisted?4.5:10));
    px+=(dx-px)*friction;py+=(dy-py)*friction;
    rx=clamp((dx-px)*8,-1,1);
    if(star&&age>.32&&Math.hypot((px-star.x)*w,(py-star.y)*h)<Math.max(16,Math.min(w,h)*.064))collect();
    const dest=count/6;
    ascent+=(dest-ascent)*(reduced.matches?1:1-Math.exp(-dt*2.1));
    for(const f of fragments)f.age+=dt;
    while(fragments.length&&fragments[0].age>1)fragments.shift();
    if(!reduced.matches)trail.unshift({x:px,y:py,t:elapsed});
    while(trail.length>1 && elapsed-trail.at(-1).t>.36)trail.pop();
  }
  function gold(x,y,r,t){
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    const halo=ctx.createRadialGradient(0,0,0,0,0,r*3.7);
    halo.addColorStop(0,'#ffcc5790');halo.addColorStop(1,'#ffbf2800');
    ctx.fillStyle=halo;ctx.fillRect(-4*r,-4*r,8*r,8*r);
    for(let n=0;n<14;n++){
      const angle=n*tan/14+t*.65;
      ctx.fillStyle=n%2?'#fff8cd':'#ffd38c';
      const dist=r*(1.9+.12*Math.sin(t*3));
      ctx.fillRect(Math.round(Math.cos(angle)*dist),Math.round(Math.sin(angle)*dist),2,2);
    }
    const glyph=['.....x.....','....xyx....','....xyx....','xxxxyyyxxxx','xyywwyyyyyx','.xyyyyyyyx.','..xyyyyyx..','..xyyyyyx..','.xyyyxyyyx.','.xyxx.xxyx.','.xx.....xx.'];
    const k=r/5.5;
    glyph.forEach((row,j)=>{for(let i=0;i<row.length;i++){
      if(row[i]==='.')continue;
      ctx.fillStyle=row[i]==='x'?'#ff963e':row[i]==='y'?'#ffdf5f':'#fffde6';
      ctx.fillRect(Math.floor((i-5)*k),Math.floor((j-5)*k),Math.ceil(k),Math.ceil(k));
    }});
    ctx.restore();
  }
  // Helical wisps gather behind the silhouette, then settle to a loose wake.
  function stardust(x,y,t,awakening){
    if(reduced.matches||!awakening)return;
    const bloom=4*awakening*(1-awakening);
    const strength=Math.max(bloom,comet*.7);
    const radius=k*(36+strength*13);
    const halo=ctx.createRadialGradient(x,y-21*k,0,x,y-21*k,radius);
    halo.addColorStop(0,'#9feeff');halo.addColorStop(.59,'#8d8cff99');halo.addColorStop(1,'#794fff00');
    ctx.globalAlpha=awakening*.32+strength*.43;
    ctx.fillStyle=halo;
    ctx.fillRect(x-radius,y-21*k-radius,2*radius,2*radius);
    for(let i=0;i<34;i++){
      const q=(t*.67+i*.618)%1;
      const phase=q*tan+i*2.4;
      const a=Math.round(x+Math.sin(phase)*(23+8*Math.sin(i*4)+bloom*7)*k);
      const b=Math.round(y+(12-q*70)*k);
      const density=clamp(8+count*1.5+strength*23-i);
      if(!density)continue;
      ctx.globalAlpha=density*Math.sin(q*Math.PI)*clamp(awakening+.65*bloom);
      ctx.fillStyle=dust[i%4];
      if(i%5===0&&q>.25&&q<.7){
        ctx.fillRect(a-2,b,5,1);ctx.fillRect(a,b-2,1,5);
      }else ctx.fillRect(a,b,1+i%2,1+i%2);
    }
    ctx.globalAlpha=1;
  }
  function night(t){
    background(ctx,t,ascent,!reduced.matches);
    if(!reduced.matches){
      ctx.save();
      ctx.lineWidth=1;
      for(const s of tracks){
        const z=(s.z+s.speed*(t+count*.75-comet*.75))%1;
        const l=z*z, vx=Math.cos(s.a)*w*.76, vy=Math.sin(s.a)*h*.76;
        const x=w*.5+l*vx, y=h*.49+l*vy;
        ctx.globalAlpha=l*(.32+.68*comet);
        ctx.strokeStyle=s.a>3?'#8ef5ff':'#ffd4ed';
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(x+vx*l*(.008+.14*comet),y+vy*l*(.008+.14*comet));ctx.stroke();
      }
      ctx.restore();
    }
    if(finishAt){
      const p=reduced.matches?1:ease(clamp((elapsed-finishAt)/2.1));
      const width=Math.min(w*.66,h*.92);
      drawStarWhale(ctx,(-.48+p*.97)*w+Math.sin(t*.35)*w*.055,h*.415+Math.sin(t*.7)*h*.025,width,t);
    }
    ctx.save();
    ctx.lineWidth=1;
    ctx.strokeStyle='#ffe3a3a0';
    ctx.setLineDash([2,3]);
    ctx.beginPath();
    points.forEach(({x,y},i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));
    ctx.stroke();
    for(const p of points){
      ctx.fillStyle='#ffeba6';ctx.fillRect(p.x*w-2,p.y*h,5,1);ctx.fillRect(p.x*w,p.y*h-2,1,5);
    }
    ctx.restore();
    const awakening=reduced.matches?1:ease(clamp((elapsed-.6)/1.8));
    if(star)gold(star.x*w,star.y*h,clamp(Math.min(w,h)*.043,9,17)*(.98+Math.sin(t*4)*.07),t);
    if(!reduced.matches)for(const f of fragments){
      const age=f.age;
      ctx.globalAlpha=(1-age)**2;ctx.fillStyle=age<.16?'#fffad4':f.color;
      const side=age<.3?3:2;
      ctx.fillRect(Math.round(f.x*w+f.dx*age),Math.round(f.y*h+f.dy*age+28*age*age),side,side);
    }
    ctx.globalAlpha=1;
    // Clamp only the sprite after a resize, not the pointer or collision target.
    const x=clamp(px*w,40*k,w-28*k),y=clamp(py*h,56*k,h-21*k);
    for(let i=trail.length-1;!reduced.matches&&i>0;i--){
      const b=trail[i],q=(elapsed-b.t)/.36;
      ctx.globalAlpha=.72*(1-q);
      ctx.fillStyle=awakening>q?dust[i%4]:i%3?'#ffbb4e':'#ffefb5';
      ctx.fillRect(Math.round(b.x*w-(5-q*4)*k),Math.round(b.y*h+q*32*k),Math.ceil((10-q*8)*k),Math.ceil(6*k));
    }
    ctx.globalAlpha=1;
    stardust(x,y,t,awakening);
    drawKitten(ctx,x,y-4*k+1.5*k*Math.sin(t*3),k,t,'fly',0,rx,awakening);
  }
  function tick(now){
    if(closed)return;
    const dt=Math.min(.05,(now-lastTime)/1000);
    if(dt>=1/63){
      lastTime=now;update(dt);night(reduced.matches?0:elapsed);
    }
    raf=requestAnimationFrame(tick);
  }
  function close(){
    if(closed)return;
    closed=true;events.abort();clearTimeout(resizeTimer);cancelAnimationFrame(raf);
    tide.close();view.close();view.remove();onReturn();
  }
  view.oncancel=e=>{e.preventDefault();close()};
  get('.land').onclick=close;
  get('.replay').onclick=restart;
  sound.onclick=async()=>{
    try{
      const enabled=await tide.toggle();
      sound.setAttribute('aria-pressed',String(enabled));
      sound.textContent=enabled?'♫ 关闭海声':'♫ 开启海声';
    }catch{sound.textContent='声音不可用'}
    canvas.focus({preventScroll:true});
  };
  get('.save-card').onclick=async e=>{
    const button=e.currentTarget;
    button.disabled=true;
    try{await saveStarCard(points.slice(),w/h);button.textContent='已生成明信片'}
    catch{button.textContent='重试保存'}
    finally{button.disabled=false}
  };
  document.querySelector('#music[aria-pressed="true"]')?.click();
  size();view.showModal();restart();
  lastTime=performance.now();night(0);raf=requestAnimationFrame(tick);
  return close;
}

