// A two-screen panorama. All sprite artwork and the light maps are made once,
// in logical pixels. The caller owns scaling, the clock and the flight path.
function createHorizon(w, h) {
  const { round, floor, sqrt, min, max, sin, cos, PI } = Math;
  const clamp = x => max(0, min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  let seed = 845307;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = a => a[floor(rand() * a.length)];
  function layer(width, height) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  }
  function gradient(g, top, bottom, stops) {
    const paint = g.createLinearGradient(0, top, 0, bottom);
    for (const [t, colour] of stops) paint.addColorStop(t, colour);
    g.fillStyle = paint;
    g.fillRect(0, top, w, bottom - top);
  }
  function glow(g, x, y, radius, colour, scale = 1) {
    g.save();
    g.translate(x, y);
    g.scale(1, scale);
    const tint = g.createRadialGradient(0, 0, 0, 0, 0, radius);
    tint.addColorStop(0, colour);
    tint.addColorStop(1, colour.slice(0, 7) + '00');
    g.fillStyle = tint;
    g.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    g.restore();
  }
  function dot(g, x, y, colour, width = 1, height = 1) {
    g.fillStyle = colour;
    g.fillRect(round(x), round(y), round(width), round(height));
  }
  const sky = layer(w, 2*h);
  const shore = round(.502*h);
  const sun = round(w*.63);
  gradient(sky, 0, 2*h, [
    [0,'#070a23'], [.15,'#12154a'], [.32,'#242778'], [.45,'#342977'],
    [.54,'#18226a'], [.622,'#31399b'], [.67,'#5946b0'], [.702,'#b05ba2'],
    [.724,'#fc8e94'], [.746,'#ffb787'], [.762,'#ed76aa'], [1,'#292162']
  ]);
  glow(sky, .15*w, .59*h, .56*w, '#375de95c', .7);
  glow(sky, .74*w, .27*h, .42*w, '#6d42bf52', .68);
  glow(sky, sun, 1.46*h, .38*w, '#ffaf768a', .4);

  // Ribbons of translucent stardust at different depths.
  const pad = 18, veil = layer(w+2*pad, h);
  for (let x = -pad; x < w+pad; x++) {
    const u = x/w;
    const y = round(h*(.58 - u*.27 + .075*sin(u*6+.1) + .028*cos(u*11)));
    const ray = .9 + .1*sin(x*.65) + .16*rand();
    const high = round(h*ray*(.175+.085*cos(u*9)));
    const strength = .55 + .38*cos(u*7-1);
    const tint = veil.createLinearGradient(0, y-high, 0, y+high*.38);
    tint.addColorStop(0, '#6474ff00');
    tint.addColorStop(.52, '#627aff25');
    tint.addColorStop(.68, '#65e8ff45');
    tint.addColorStop(.724, '#7deef596');
    tint.addColorStop(.76, '#82daff46');
    tint.addColorStop(.88, '#8265fb27');
    tint.addColorStop(1, '#8265fb00');
    veil.globalAlpha = strength * (.71+.29*rand());
    veil.fillStyle = tint;
    veil.fillRect(x+pad, y-high, 1, round(high*1.38));
  }
  for (let i=0; i<round(w*.7); i++) {
    const u = rand();
    const x = u*w, y = h*(.08 + u*.83 + .045*sin(u*13) + (rand()+rand()-1)*.26);
    glow(sky,x,y,h*(.03+.16*rand()),pick(['#a064fd0e','#638aff0d','#ed6ede0b']),.68);
  }
  const stars = [];
  for (let i=0; i<w*h/245; i++) {
    const x=floor(rand()*w), y=floor(rand()*h*1.54);
    const alpha = (1-ease((y/h-1.06)/.48)) * (.18 + .75*rand()**3);
    if (rand()<.054) {
      stars.push([x,y,alpha,rand()*6]);
      glow(sky,x+.5,y+.5,3.5,'#94caff5a');
    }
    sky.globalAlpha=alpha;
    dot(sky,x,y,pick(['#ffe1e4','#daf7ff','#e9e8ff','#a7c2ff']));
    sky.globalAlpha=1;
  }

  // The projected ellipse of the rings and the sphere share a tilted axis.
  const r = round(min(.122*h, .111*w)), extent = Math.ceil(r*2.2);
  const planet = layer(2*extent+1, 2*extent+1);
  glow(planet,extent,extent,2.08*r,'#977aff6b');
  glow(planet,extent,extent,1.35*r,'#87c2ff9c');
  const rock = ['#302964','#423281','#5843a8','#7257c8','#8167de','#9684ee',
    '#b19af7','#c5b0f4','#e0bdf3','#ffd1df','#ffe2db','#ffefcd'];
  const ice = ['#8060d4','#ac88eb','#d8aeff','#f8bced','#ffe4e0'];
  const tilt = -.37, c=cos(tilt), s=sin(tilt);
  for (let j=-extent;j<=extent;j++) {
    for (let i=-extent;i<=extent;i++) {
      const x=i/r, y=j/r, u=c*x+s*y, v=c*y-s*x;
      const q = x*x + y*y;
      const ring = sqrt(u*u + v*v/.064);
      const px=extent+i, py=extent+j;
      if (q<=1) {
        const z=sqrt(1-q);
        const band = v+.155*z+.018*sin(8*u+v*14);
        const streak = sin(28*band)+.5*sin(47*band)+.43*sin(99*band);
        const light = -.5*x-.74*y+.38*z;
        const tone = 1.6+7.2*max(0,light)+.65*streak+.7*rand();
        const rim = z<.235 && light>-.08;
        let colour=rock[min(11,max(0,floor(tone)))];
        if (rim) colour=light>.43?'#ffece3':'#ccb6fc';
        if (light<-.15 && z<.25) colour='#6255b8';
        dot(planet,px,py,colour);
      }
      if ((q>1 || v>0) && ring>1.22 && ring<2.08) {
        if ((ring>1.74 && ring<1.82) || (ring>1.97 && ring<2.035)) continue;
        const edge = ring<1.31 || ring>1.93;
        const k=clamp(.54-.23*u+.18*sin(ring*39)+.15*rand()-(edge?.35:0));
        planet.globalAlpha = edge?.67:.93;
        dot(planet,px,py,ice[round(k*4)]);
        planet.globalAlpha=1;
      }
    }
  }

  // Distant peach clouds. Draw successive strips on the same pixel grid.
  for (let i=0; i<floor(w/9); i++) {
    const x=rand()*w, t=rand(), y=h*(1.15+.285*t);
    const size = (8+rand()*min(w*.13,72))*(.56+t*.48);
    const tint = t<.48 ? ['#965dce70','#e685d387'] : ['#af5bb497','#ffa8bcac'];
    for (let k=0;k<9;k++) {
      const fraction=rand(), dx=x+size*fraction;
      const dy=y-sin(fraction*PI)*size*.13*rand();
      dot(sky,dx,dy,tint[0],size*(.2+rand()*.45),1+size*.038);
      dot(sky,dx,dy+size*.04,tint[1],size*(.14+rand()*.3));
    }
  }
  // From the summit of Kinpo, looking over Ariake towards Nagasaki.
  // Four layers of headlands fall away to a narrow belt of coastal light.
  const bay=layer(w,h);
  const lights=[], glints=[];
  const warm=['#ffc366','#ff874b','#ffbf74','#ffe5a0','#ff765c','#ffd887'];
  for (let d=0;d<4;d++) {
    let noise=0;
    bay.fillStyle=['#85569a','#60499a','#39377d','#24275d'][d];
    for(let x=0;x<w;x++) {
      const u=x/w, offset=u-.645;
      noise=.91*noise+.92*(rand()-.5);
      const peak=(u0,span)=>Math.exp(-((u-u0)**2)/(span*span));
      const ridge=.064*peak(.625,.061)+.029*peak(.70,.048)+.054*peak(.23,.111);
      const hills=.014*sin(u*15+d*1.7)+.009*cos(u*37+d*1.8)+.004*cos(u*73+d);
      const profile=(.432+.019*d) - ridge*(1-d*.28) + hills - .09*offset*offset;
      const y=min(shore-1,round(profile*h+noise));
      bay.fillRect(x,y,1,shore-y);
    }
  }
  for(let i=0;i<12;i++) {
    const cx=w*(.06+.89*rand()), land=shore-1;
    const reach=(.032+.064*rand())*w;
    glow(bay,cx,land,reach,'#ff6c594c',.15);
    for(let k=0;k<reach*.8;k++) {
      const x=cx+reach*(rand()+rand()-1);
      const y=land-floor(rand()**2*h*.013);
      dot(bay,x,y,pick(warm),rand()>.87?2:1);
    }
  }
  // Long, dark stretches of open water separate the clusters of fishing boats.
  gradient(bay,shore,h,[[0,'#55458d'],[.105,'#353e88'],[.32,'#1b316d'],
    [.53,'#102454'],[.74,'#0f1a40'],[1,'#090e24']]);
  glow(bay,sun,shore,w*.25,'#ff986644',.24);
  for(let y=shore;y<round(h*.88);y++) {
    const f=(y-shore)/(.38*h);
    bay.globalAlpha=.8-.52*f;
    for(let k=0;k<w/12;k++) {
      const x=floor(rand()*w);
      const colour=pick(['#8980df59','#577ae074','#15266090','#86bcee41','#110d4b48']);
      dot(bay,x,y,colour,1+rand()*(2+f*11));
    }
  }
  bay.globalAlpha=1;
  function fishingLight(x,y,size) {
    const colour=pick(warm), phase=rand()*PI*2;
    const length=round((.009+.055*size)*h*(.5+rand()));
    glow(bay,x+.5,y+.5,3+size*6,colour+'8d',.84);
    glow(bay,x+.5,y+length*.25,2+size*3,colour+'38',1.8);
    if(size>.68) {
      dot(bay,x-3,y+1,'#131536',7);
      dot(bay,x-1,y-2,'#222554',1,3);
      dot(bay,x-2,y,colour,5);
      dot(bay,x+3,y,'#ff6f57');
    }
    dot(bay,x,y,size>.42?'#fff5c0':colour,size>.8?2:1);
    if(size>.38) lights.push([x,y,phase]);
    for(let j=2;j<length;j++) {
      const f=j/length;
      if(rand()<.14+f*.43) continue;
      const dx=x+round((rand()-.5)*(1+f*size*9));
      const wide=1+round(rand()*(1+size*2));
      bay.globalAlpha=(.95-.78*f)*(.5+rand()*.5);
      dot(bay,dx-floor(wide/2),y+j,j<5?'#ffdc87':colour,wide);
      if(size>.37 && rand()<.2) glints.push([dx,y+j,phase+j,colour]);
    }
    bay.globalAlpha=1;
  }
  // The most luminous fishing grounds are just right of the centre.
  const fleets=[[.19,.55,.078],[.37,.575,.076],[.51,.53,.068],[.60,.58,.074],
    [.695,.547,.073],[.78,.604,.039],[.48,.665,.058],[.66,.648,.069]];
  for(const [cx,cy,spread] of fleets) {
    const n=round(w*spread*(cy<.6?.61:.2));
    for(let i=0;i<n;i++) {
      const dx=(rand()+rand()-1)*spread;
      const y=h*(cy+.13*dx + (rand()+rand()-1)*.034);
      fishingLight(round(w*(cx+dx)),max(shore+3,round(y)),.08+rand()**2*.43);
    }
  }
  for(const [x,y,k] of [[.307,.63,.62],[.53,.614,.71],[.593,.69,.96],[.704,.615,.75],
    [.749,.68,.87],[.452,.73,.82],[.823,.565,.58]]) {
    fishingLight(round(x*w),round(h*y),k);
  }

  // Forested foothills frame the view. The layered ragged edge is drawn
  // last so the water and its broken reflections terminate at the shore.
  for(let d=0;d<3;d++) {
    let noise=0;
    const shade=['#151b42','#101432','#090e24'][d];
    for(let x=0;x<w;x++) {
      const u=x/w;
      noise=.88*noise+(rand()-.5)*2.2;
      const sides=.24*(1-u)**4+.26*u**6;
      const ridge=.793+.056*d+.016*sin(u*15+d*2)+.012*cos(u*26+d)-sides;
      const y=round(h*ridge+noise);
      dot(bay,x,y,shade,1,h-y);
      if(rand()<.3) dot(bay,x,y-rand()*4,shade,2,5);
    }
  }
  function pine(x,base,height,dir,colour) {
    const bend=height*.054;
    for(let i=0;i<height;i++) {
      const f=i/height, tip=x+dir*round(bend*(1-f)**2);
      const y=base-height+i, trunk=1+floor(3*f);
      dot(bay,tip-floor(trunk/2),y,colour,trunk);
      if(f>.88 || i%3!==0) continue;
      const spread=height*.15*f**.78*(.55+rand()*.65)+1;
      for(const sign of [-1,1]) {
        const width=spread*(.63+rand()*.65);
        for(let j=0;j<width;j++) {
          const dy=round(j*.38+sin(j*.25)*1.1);
          dot(bay,tip+sign*j,y+dy-floor(rand()*3),colour,1,3+floor(rand()*4));
        }
      }
    }
  }
  for(const dir of [1,-1]) {
    for(let i=0;i<18;i++) {
      const u=rand()*.265, x=round(w*(dir===1?u:1-u));
      pine(x,round(h*(.703+u*.64)),round(h*(.124+rand()*.16)*(1-u*3)),dir,'#101434');
    }
    for(const [u,base,size] of [[.11,.805,.28],[.04,.763,.42],[.18,.85,.19],[.01,.76,.32]]) {
      pine(round(w*(dir===1?u:1-u)),round(h*base),round(h*size*(dir===1?1:.87)),dir,'#090c23');
    }
  }
  gradient(bay,round(h*.78),h,[[0,'#06092000'],[1,'#040719d9']]);
  return function drawHorizon(ctx,seconds,ascent,motion=true) {
    const a=clamp(ascent), t=motion?seconds:0;
    const skyTop=round((1-a)*h), rise=round(a*h*1.12);
    ctx.save();
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sky.canvas,0,skyTop,w,h,0,0,w,h);
    if(a>.14) {
      ctx.globalAlpha=ease((a-.14)/.72)*(.9+.1*sin(.39*t));
      ctx.drawImage(veil.canvas,round(-pad+sin(.14*t)*14),round(-skyTop*.87));
      ctx.globalAlpha=ease((a-.2)/.47);
      ctx.drawImage(planet.canvas,round(.748*w)-extent,round(.252*h-skyTop*.85)-extent);
    }
    for(const [x,y,alpha,phase] of stars) {
      if(y<skyTop || y>=skyTop+h) continue;
      ctx.globalAlpha=(alpha+.12)*(.55+.43*sin(t*1.8+phase));
      dot(ctx,x,y-skyTop,'#fff8fb');
    }
    if(rise<h*.75) {
      ctx.globalAlpha=1;
      ctx.drawImage(bay.canvas,0,rise);
      if(motion && rise<h*.5) {
        for(const [x,y,phase] of lights) {
          ctx.globalAlpha=.55*max(0,sin(t*1.8+phase));
          dot(ctx,x,y+rise,'#f27937');
        }
        for(const [x,y,phase,colour] of glints) {
          ctx.globalAlpha=.68*max(0,cos(t*2.6+phase));
          dot(ctx,x+sin(t*1.55+phase),y+rise,colour,2);
        }
      }
    }
    ctx.restore();
  };
}
