// A tiny animated rooftop scene, drawn at a fixed pixel resolution.
function mountCat(aside, feed) {
  const widget=document.createElement('section');
  widget.className='rooftop panel';
  widget.setAttribute('aria-label','屋顶上的小夜');
  widget.innerHTML=`<div class="windowbar"><span>屋顶上的小夜</span><div class="cat-love" role="img"></div></div>
    <button class="cat-scene" aria-label="摸摸屋顶的小黑猫"><canvas width="144" height="72" aria-hidden="true"></canvas></button>
    <p class="cat-say" role="status"></p>
    <div class="cat-actions"><button>摸摸头</button><button>喂小鱼</button><button>逗猫棒</button></div>`;
  const scene=widget.querySelector('.cat-scene'), canvas=scene.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const small=matchMedia('(max-width:920px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function place(){
    if(small.matches && feed.firstElementChild) feed.firstElementChild.after(widget);
    else aside.querySelector('.profile').after(widget);
  }
  place();
  small.addEventListener('change',place);
  const words=widget.querySelector('.cat-say'), meter=widget.querySelector('.cat-love');
  let score=Math.min(5,Math.max(0,Number(pref('yui:cat'))||0));
  function hearts(){
    meter.innerHTML=heart.repeat(5);
    [...meter.children].forEach((el,i)=>el.classList.toggle('empty',i>=score));
    meter.ariaLabel='亲密度 '+score+' / 5';
    meter.title=meter.ariaLabel;
  }
  hearts();
  words.textContent=score?'又见面了，给你留了个位置。':'喵？来屋顶陪我玩一会儿吧。';
  const sky=document.createElement('canvas');
  sky.width=144; sky.height=72;
  const bg=sky.getContext('2d');
  let seed=231;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function rect(g,color,x,y,w,h){
    g.fillStyle=color;
    g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  const block=(...args)=>rect(ctx,...args);
  const back=(...args)=>rect(bg,...args);
  ['#232358','#313278','#464597','#6051ad','#825cb7','#ad6bb7','#db81b0','#ff9e9e'].forEach((c,i)=>back(c,0,i*6,144,6));
  for(let i=0;i<53;i++)back('#ffeaff',rand()*143,rand()*27,1,1);
  for(let i=0;i<14;i++)back('#f4aad177',rand()*144,25+rand()*14,3+Math.floor(rand()*22),1);
  for(let y=-6;y<=6;y++){
    const r=Math.round(Math.sqrt(38-y*y));
    back('#ffe3b8',119-r,15+y,2*r,1);
    if(y<5)back(y<-3?'#313278':y<3?'#464597':'#6051ad',122-r,15+y,2*r,1);
  }
  for(let layer=0;layer<2;layer++){
    for(let x=0;x<144;){
      const width=6+Math.floor(rand()*11),y=32+Math.floor(rand()*16)+layer*8;
      const ink=layer?'#252154':'#51407e';
      back(ink,x,y,width,64-y);
      if(rand()>.6)back(ink,x+3,y-6,1,6);
      for(let u=x+2;u<x+width-1;u+=4)for(let v=y+2;v<61;v+=4){
        if(rand()>.56)back(rand()>.5?'#ffc699':'#a09af2',u,v,2,1);
      }
      x+=width;
    }
  }
  back('#1a173d',12,6,2,58);back('#1a173d',7,10,12,2);
  for(let x=0;x<144;x++){
    back('#28234e',x,10+(x-13)*(85-x)/180,1,1);
    back('#28234e',x,12+(x-13)*(98-x)/160,1,1);
  }
  back('#e1adf8',0,60,144,1);back('#7561ae',0,61,144,3);
  back('#34295f',0,64,144,2);back('#201b41',0,66,144,6);
  for(let x=2;x<144;x+=24)back('#51407e',x,66,1,6);
  const ink='#16132e', coat='#282044', rim='#846ab4', pink='#ff96ba';
  function sprite(x,y,rows,palette){
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(palette[v])block(palette[v],x+i,y+j,1,1)}));
  }
  const head=[
    '.##...............##.',
    '.#s#.............#s#.',
    '.#ps#...........#sp#.',
    '.#pp#rrrrrrrrrrr#pp#.',
    '.#pssssssssssssssss#.',
    '.#sssssssssssssssss#.',
    'rsssssssssssssssssss#',
    '#sssssssssssssssssss#',
    '#sssssssssssssssssss#',
    '#sssssssssssssssssss#',
    '#sssssssssssssssssss#',
    '#sssssssssssssssssss#',
    '.#sssssssssssssssss#.',
    '..##sssssssssssss##..',
    '....#############....'
  ];
  let action=-1, started=0, aim=0, nextFrame, visible=true;
  function draw(now){
    ctx.drawImage(sky,0,0);
    const still=reduced.matches, time=still?0:now/1000;
    const u=still?.5:Math.min(1,Math.max(0,(now-started)/1450));
    const move=action<0?0:Math.sin(u*Math.PI);
    const jump=action===2?Math.max(0,Math.sin((u-.18)*Math.PI*1.6)):0;
    const x=72+Math.round(jump*15);
    const y=61-Math.round(jump*13);
    block('#362656',58,61,29,2);
    for(let i=0;i<20;i++){
      block(i===19?rim:ink,x-i-5,y-4-(i>9?(i-9)**2*.12:0)+Math.sin(i*.28+time*3)*i*.14,4,4);
    }
    block(ink,x-8,y-14,16,14);block(coat,x-6,y-12,12,10);
    block(ink,x-9,y-4,18,4);block('#c1abec',x-7,y-2,5,2);block('#c1abec',x+2,y-2,5,2);
    block('#d56493',x-7,y-12,14,2);block('#ffda8e',x-1,y-11,3,3);
    if(jump>.3){block(coat,x+6,y-12,7,4);block('#cfb9ed',x+12,y-13,3,4)}
    const hy=y-25+Math.round(Math.sin(time*2)*.55+(action===0?move*3:action===1?move*4:0));
    const hx=x+(action===1?-2:action===2?2:aim);
    sprite(hx-10,hy,head,{'#':ink,s:coat,p:pink,r:rim});
    const happy=action===0 || action===1&&u>.45;
    for(const side of [-1,1]){
      const eye=hx+side*5;
      if(happy || time%4.2>4.04){
        block('#ffdb96',eye-1,hy+8,3,1);block('#ffdb96',eye,hy+7,1,1);
      }else{
        block('#ffdf94',eye-1,hy+7,3,4);block(ink,eye+aim,hy+7,1,3);
        block('#fff7e4',eye-1,hy+7,1,1);
      }
      block('#eb8daf',eye+side-1,hy+11,3,1);
    }
    block('#ffd0de',hx-1,hy+10,3,1);block('#ffd0de',hx,hy+11,1,1);
    if(action===1 && u<.74){
      sprite(34+Math.min(1,u*1.9)*27,45-Math.sin(u*5)*8,['.....bb..','b..bbbbbb','bbbbbb#bb','b..bbbbbb','.....bb..'],{b:'#99eef8','#':ink});
    }
    if(action===2){
      const tx=105+Math.sin(u*7)*11,ty=24+Math.cos(u*6)*5;
      for(let i=0;i<42;i++)block('#e1bcff',tx+i,ty-11+i*.48,1,2);
      block('#fff7cf',tx,ty-11,1,12);block(pink,tx-3,ty,7,5);block('#ffcbdb',tx-2,ty+1,2,2);
    }
    if(happy)sprite(hx-4,hy-10-Math.round(move*3),['.pp..pp.','pppppppp','pppppppp','.pppppp.','..pppp..','...pp...'],{p:pink});
    if(action===0)block('#ffc4d5',hx-6+Math.sin(u*15)*3,hy+1,10,2);
  }
  const lines=[
    ['呼噜噜……再摸一下。','小夜轻轻蹭了蹭你的手。','耳朵也想被摸摸。'],
    ['咔嚓！尾巴都翘起来了。','鱼干收下了，喵。','小夜悄悄藏起了半条鱼。'],
    ['抓到啦！再来一次？','这次跳得比天线还高！','差一点就够到月亮了。']
  ];
  let timer;
  function loop(){
    clearTimeout(nextFrame);
    draw(performance.now());
    if(visible && !reduced.matches)nextFrame=setTimeout(loop,action<0?120:40);
  }
  function play(type){
    action=type;
    started=performance.now();
    const old=score;
    score=Math.min(5,score+1);
    pref('yui:cat',String(score));hearts();
    const options=lines[type].filter(s=>s!==words.textContent);
    words.textContent=old===4?'小夜认得你了，今晚一起看星星吧。':options[Math.floor(Math.random()*options.length)];
    clearTimeout(timer);
    timer=setTimeout(()=>{action=-1;loop()},1450);
    loop();
  }
  scene.onclick=()=>play(0);
  scene.onpointermove=e=>{const b=scene.getBoundingClientRect();aim=Math.round((e.clientX-b.left)/b.width*2-1)};
  scene.onpointerleave=()=>{aim=0};
  widget.querySelectorAll('.cat-actions button').forEach((button,i)=>button.onclick=()=>play(i));
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;loop()});
  observer.observe(scene);
  reduced.addEventListener('change',loop);
  loop();
  return ()=>{
    clearTimeout(timer);clearTimeout(nextFrame);observer.disconnect();
    small.removeEventListener('change',place);reduced.removeEventListener('change',loop);
  };
}

