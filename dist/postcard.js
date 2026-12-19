// A keepsake of the visitor's six stars. Everything is drawn locally.
async function saveStarCard(points,aspect=1) {
  if (!Array.isArray(points) || points.length !== 6 ||
      !points.every(p => p && [p.x,p.y].every(v => Number.isFinite(v) && v >= 0 && v <= 1))) {
    throw new TypeError('需要六颗有效的星星。');
  }
  const stars = points.map(({x,y}) => [x*aspect,y]);
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit'
  }).format(new Date());
  const fonts = await document.fonts.load('36px Fusion','星海夜航 夜航纪念票 熊本 · 金峰山顶 海的对面，是长崎的渔火。 Yui’s Space kitasakana.github.io 0123456789');
  if (!fonts.length) throw new Error('像素字体未能加载。');

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  createHorizon(480,320)(ctx,3.25,1,true);

  const ice = '#aff5ff', ivory = '#fff7d9', rose = '#ffbbdc', violet = '#aaa6fa';
  const {round, max, min, abs} = Math;
  function box(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x),round(y),w,h);
  }
  function bloom(x,y,r,tint) {
    const glow = ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,tint+'85');
    glow.addColorStop(1,tint+'00');
    box(x-r,y-r,r*2,r*2,glow);
  }
  function star(x,y,r,tint) {
    bloom(x,y,3*r,tint);
    box(x-r+1,y,r*2-1,1,tint);
    box(x,y-r,1,r*2+1,tint);
    if (r>3) box(x-1,y-1,3,3,tint);
    box(x,y-1,1,3,'#fff');
    box(x-1,y,3,1,'#fff');
  }
  function line([x,y],[u,v],tint) {
    const steps = max(abs(u-x),abs(v-y),1);
    for (let i=0;i<=steps;i++) box(x+(u-x)*i/steps,y+(v-y)*i/steps,1,1,tint);
  }
  function label(value,x,y,size,color,align='left') {
    ctx.font = size+'px Fusion';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1c135e';
    ctx.fillText(value,x+1,y+2);
    ctx.fillStyle = color;
    ctx.fillText(value,x,y);
  }

  // Looking out over the Ariake Sea from the summit. The distant shoreline
  // is broken by warm pools of fishing lights and short reflected glints.
  const dusk = ctx.createLinearGradient(0,195,0,260);
  dusk.addColorStop(0,'#765ed200');
  dusk.addColorStop(.58,'#c57abb');
  dusk.addColorStop(.72,'#ffbf98');
  dusk.addColorStop(.73,'#60549d');
  dusk.addColorStop(1,'#191d4d');
  box(0,195,480,65,dusk);
  for (let x=0;x<480;x++) {
    const ridge = round(228+3*Math.sin(x/39)+2*Math.cos(x/13)+Math.sin(x/4));
    box(x,ridge,1,234-ridge,'#3e3672');
    const hill=round(257-36*(abs(x-240)/240)**4+2*Math.cos(x/12)+Math.sin(x/3));
    box(x,hill,1,264-hill,'#171638');
  }
  for(const [x,y] of [[53,233],[72,232],[96,234],[100,233],[126,234],[165,238],
      [193,234],[208,232],[217,233],[243,235],[268,238],[293,232],[299,232],
      [323,233],[344,234],[370,236],[396,232],[417,233]]) {
    bloom(x,y,5,'#ff9c59');
    box(x-1,y,2,1,ivory);
    for(let j=1;j<5;j++) box(x+Math.sin(x+j),y+2*j,1+(j%2),1,'#ffbc8680');
  }
  // Fit the original route in the negative space between the title and the cat.
  const xs = stars.map(p=>p[0]), ys = stars.map(p=>p[1]);
  const cx = (min(...xs)+max(...xs))/2, cy = (min(...ys)+max(...ys))/2;
  const factor = min(155/max(.08,max(...xs)-min(...xs)),48/max(.08,max(...ys)-min(...ys)));
  const path = stars.map(([x,y]) => [round(128+(x-cx)*factor),round(121+(y-cy)*factor)]);
  for (let i=1;i<path.length;i++) {
    line(path[i-1],path[i],'#ffe6bbbc');
  }
  path.forEach(([x,y],i)=>star(x,y,[4,3,4,3,4,6][i],i%2 ? ivory : rose));

  // A warm stardust trail connects the kitten to the cool light on the whale.
  for(let i=0;i<39;i++) {
    const t=i/38;
    const x=29+78*t, y=201+5*Math.sin(t*4)-t*5;
    box(x,y,2,1,'#ffe79088');
    if(i%3===0) box(x,y+6*Math.sin(i*1.57),1,1,ivory);
  }
  star(47,200,3,ivory);
  star(147,166,3,rose);
  star(173,191,2,ivory);
  star(439,144,3,ice);
  drawStarWhale(ctx,326,172,193,.25);
  drawKitten(ctx,115,190,1,2.25,'fly',0,0);

  // Oversized 12-pixel type in exact multiples of its source grid.
  label('Yui’s Space',31,36,18,rose);
  [...'星海夜航'].forEach((ch,i)=>label(ch,29+i*42,68,36,'#fff9f2'));
  box(0,259,480,61,'#171638');
  label('熊本 · 金峰山顶',30,274,18,ivory);
  label('海的对面，是长崎的渔火。',30,294,12,rose);
  label('夜航纪念票',282,275,12,rose);
  label(today.replaceAll('-','.'),450,275,12,ivory,'right');
  label('kitasakana.github.io',450,294,12,ice,'right');

  // Stepped foil corners and a perforated divider along the lower margin.
  for(let x=29;x<450;x+=5) box(x,259,2,1,'#cac2ff88');
  for(let y=264;y<305;y+=5) box(254,y,1,2,'#cac2ff88');
  for(const [x,sx] of [[10,1],[469,-1]]) {
    for(const [y,sy] of [[10,1],[309,-1]]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(sx,sy);
      box(0,3,1,130,'#bcb2ff83');
      box(3,0,212,1,'#bcb2ff83');
      box(1,1,2,2,ivory);
      box(3,0,11,1,rose);
      box(0,3,1,11,rose);
      box(5,5,1,7,violet);
      box(5,5,7,1,violet);
      box(8,8,2,2,ice);
      ctx.restore();
    }
  }
  for(const y of [10,309]) {
    for(const x of [229,251]) box(x,y,2,1,rose);
    star(240,y,3,ivory);
  }
  for(const x of [10,469]) star(x,160,3,ice);

  const output = document.createElement('canvas');
  output.width = 1440;
  output.height = 960;
  const final = output.getContext('2d');
  final.imageSmoothingEnabled = false;
  final.drawImage(canvas,0,0,1440,960);
  const blob = await new Promise((resolve,reject) => {
    output.toBlob(data => data ? resolve(data) : reject(new Error('无法生成 PNG 明信片。')), 'image/png');
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  try {
    link.href = url;
    link.download = 'Yui-熊本金峰山夜航纪念票-'+today+'.png';
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
}
