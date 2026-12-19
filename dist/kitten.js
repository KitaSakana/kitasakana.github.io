// Small, layered pixel sprites. Both forms share one skeleton and one pair of eyes.
// Convert the hand-drawn contours into integer colour runs once, not on each frame.
const moonCatArt=(()=>{
  function layer(shapes){
    const rows=Array.from({length:49},()=>Array(48).fill(0));
    for(const [ink,...xy] of shapes){
      for(let j=0;j<rows.length;j++){
        const y=j+.5, cuts=[];
        for(let i=0,k=xy.length-2;i<xy.length;k=i,i+=2){
          const x0=xy[k], y0=xy[k+1], x1=xy[i], y1=xy[i+1];
          if((y0>y)!==(y1>y))cuts.push(Math.round(x0+(y-y0)*(x1-x0)/(y1-y0)));
        }
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length;i+=2)rows[j].fill(ink,cuts[i],cuts[i+1]);
      }
    }
    const runs=[];
    rows.forEach((row,j)=>{
      for(let i=0,end;i<row.length;i=end){
        end=i+1;while(row[end]===row[i])end++;
        if(row[i])runs.push([row[i],i,j,end-i]);
      }
    });
    return runs;
  }
  // Ink, undercoat, fur, light, rim, ear, reflected moonlight.
  const body=layer([
    [1,7,17,18,17,21,23,26,27,30,34,30,42,28,47,25,49,5,49,4,47,6,45,5,36,4,32,2,34,3,29,1,30,5,25],
    [3,8,18,17,18,20,24,25,28,29,35,28,44,24,48,18,48,15,45,14,35,10,34,6,37,5,30,3,32,5,27,3,28,7,24],
    [4,16,20,21,25,25,28,29,34,29,40,26,34,23,32,18,31,21,29],
    [5,17,20,24,26,28,31,29,35,25,30,22,28,20,28],
    [6,18,20,25,27,27,31,24,28,23,28],
    [4,8,20,5,27,9,25,5,31,3,33,5,27,2,29,5,25],
    [5,7,21,5,26,2,28,5,24],
    [2,8,21,12,22,9,28,11,26,10,32,14,29,13,26,17,29,17,25,21,32,17,31,15,42,17,47,7,48,6,35,8,37,7,32,5,34,7,28,5,30],
    [1,6,35,8,38,7,45,10,45,11,36,13,36,14,45,16,45,12,49,6,48],
    [3,7,35,10,37,10,46,9,48,5,48,6,46,8,46],
    [4,6,34,8,37,9,46,8,46,6,47],
    [3,12,33,15,30,16,37,15,45,17,46,16,48,11,48,11,46,13,45],
    [4,13,34,14,33,14,45,13,45],
    [1,17,45,16,41,17,35,20,32,24,32,27,36,22,44,26,47,17,48],
    [3,18,46,17,40,18,36,21,33,24,33,27,35,28,41,26,46,23,48,18,48,22,46],
    [4,18,37,21,33,24,33,27,35,26,36,22,35],
    [2,18,40,21,44,25,45,28,43,25,48,18,48,22,46],
    [4,5,48,6,46,9,46,10,48],[4,11,48,12,46,15,46,16,48],
    [5,5,47,6,46,8,46,7,47],[5,11,47,12,46,14,46,13,47]
  ]);
  const face=layer([
    [1,3,10,5,8,6,5,9,0,11,0,14,7,16,7,22,2,24,2,24,10,22,14,24,17,22,17,25,20,20,20,21,22,14,21,9,22,5,20,1,20,3,17,0,17,2,15,0,13,3,13],
    [3,4,10,6,8,7,5,10,1,13,8,16,8,23,3,23,10,21,13,22,16,20,16,23,19,18,18,20,21,14,20,10,21,5,19,3,19,5,16,2,16,4,15,2,14,4,14],
    [4,5,10,7,5,10,1,12,8,10,7,7,10],
    [7,7,8,10,2,10,7],
    [6,6,8,9,2,8,7],
    [4,15,10,22,4,22,10,20,13,20,9],
    [7,18,9,22,5,22,10,21,12,20,10],
    [5,14,9,18,6,22,4,19,7],
    [4,3,11,8,7,14,7,17,10,12,9,8,11,8,9],
    [5,3,11,7,8,11,7,8,9],
    [2,5,13,8,12,11,14,16,12,20,13,19,16,22,18,17,17,19,20,14,19,11,21,6,19,3,19,6,17,4,16],
    [3,9,14,12,12,17,12,14,15,12,17,15,18,9,19,6,18,8,16],
    [4,1,14,5,15,3,16],[5,1,19,6,17,4,19],
    [4,18,16,23,19,20,19],[5,20,17,24,19,22,19],
    [4,17,18,21,21,18,21],
    [1,4,12,9,13,9,16,6,16],[1,10,13,19,12,15,16,11,16]
  ]);
  const tail=layer([
    [1,21,48,25,41,29,38,32,32,32,27,30,23,27,22,25,24,25,20,28,16,33,14,39,15,44,19,46,24,44,23,46,29,44,28,44,33,42,37,43,37,37,43,30,47,26,49],
    [3,23,47,26,41,31,37,33,32,33,27,31,23,28,21,26,22,27,19,30,16,35,15,40,17,44,21,42,20,45,27,42,25,43,32,39,38,41,37,35,43,26,48],
    [4,23,47,30,39,35,30,36,26,33,22,29,20,26,22,27,18,31,15,36,15,41,17,44,21,39,19,42,25,39,23,41,29,40,34,39,30,37,36,31,42,26,47],
    [5,25,22,28,16,33,14,39,15,43,18,45,22,40,18,36,17,38,19,32,17,29,18],
    [6,26,21,28,16,33,14,38,15,32,16,29,17],
    [2,28,46,35,39,40,32,42,28,41,35,38,39,40,38,36,42],
    [5,32,41,36,33,37,29,38,33,36,37],
    [4,39,39,43,31,43,34],
    [6,40,16,44,19,45,22,42,19]
  ]);
  const moon=['000000','100c29','191432','251e47','41366d','8060bc','c3a1ff','d18fd6'];
  const spirit=['000000','100e43','171669','242393','4644ce','7974ff','9beaff','ea9cfc'];
  const aurora=['000000','5034ba','7137cf','9952ef','736aff','49baff','b9faff','ffd1ff'];
  const shades=target=>Array.from({length:33},(_,n)=>moon.map((v,i)=>{
    let s='#';
    for(let j=0;j<6;j+=2){
      const a=parseInt(v.slice(j,j+2),16),b=parseInt(target[i].slice(j,j+2),16);
      s+=Math.round(a+(b-a)*n/32).toString(16).padStart(2,'0');
    }
    return s;
  }));
  return {body,face,tail,coat:shades(spirit),plume:shades(aurora)};
})();

// Rasterise at native resolution before resizing: fractional fillRect calls
// leave translucent seams across the fur, most visible over the ocean.
let flightSprite;
function drawKitten(ctx, x, y, scale, seconds, action='idle', u=0, aim=0, awakening=action==='fly'?1:0) {
  if(action==='fly' && scale!==1){
    if(!flightSprite){
      const tile=document.createElement('canvas');
      tile.width=72;tile.height=80;
      flightSprite=tile.getContext('2d');
    }
    flightSprite.clearRect(0,0,72,80);
    paintMoonCat(flightSprite,42,56,seconds,action,u,aim,awakening);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(flightSprite.canvas,Math.round(x-42*scale),Math.round(y-56*scale),
      Math.round(72*scale),Math.round(80*scale));
    ctx.restore();
    return;
  }
  paintMoonCat(ctx,x,y,seconds,action,u,aim,awakening);
}

// All coordinates are measured from the point between the front paws.
function paintMoonCat(ctx,x,y,seconds,action,u,aim,awakening) {
  const t=seconds, sin=Math.sin, round=Math.round;
  u=Math.max(0,Math.min(1,u));
  aim=Math.max(-1,Math.min(1,aim));
  const pet=action==='pet', feed=action==='feed', play=action==='play', fly=action==='fly';
  const pulse=sin(Math.PI*u), leap=play?Math.max(0,sin((u-.13)*Math.PI*1.43)):0;
  const breath=round(.57*sin(t*2.6));
  const edge='#100d29', fur='#211d3b', shade='#302a51', blue='#514889', rim='#9892ff';
  const rose='#ff8eb5', red='#e02a51', wine='#841d4d', light='#fffdda';
  function box(c,a,b,w=1,h=1) {
    ctx.fillStyle=c;
    ctx.fillRect(round(a),round(b),w,h);
  }
  const palette={
    '#':edge,k:fur,s:shade,b:blue,v:rim,l:'#d9cfff',p:rose,m:'#ab537e',
    o:'#e48033',g:'#ffbc36',y:'#ffe879',w:light,r:red,h:'#ff7186',d:wine,
    a:'#61bded',i:'#a6f7ff',f:'#fff4fc',c:'#ffcadf'
  };
  function sprite(a,b,rows) {
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;) {
        let end=i+1;
        while(row[end]===row[i])end++;
        if(row[i]!=='.')box(palette[row[i]],a+i,b+j,end-i);
        i=end;
      }
    });
  }
  function star(a,b,c=light) {
    box(c,a-2,b,5);box(c,a,b-2,1,5);
    box('#fff',a,b);
  }
  ctx.save();
  try {
    ctx.translate(round(x),round(y));
    ctx.imageSmoothingEnabled=false;
    if (fly) {
      // Layered scan lines give the five-point star a faceted, stepped edge.
      const points=[[0,-16],[5,-5],[18,-4],[9,4],[12,16],[0,10],[-12,16],[-9,4],[-18,-4],[-5,-5]];
      const facets=(k,color)=>{
        for(let j=-16;j<=16;j++) {
          const xs=[];
          points.forEach(([ax,ay],i)=>{
            const [bx,by]=points[(i+1)%points.length];
            const yy=(j+.1)/k;
            if((ay>yy)!==(by>yy))xs.push(round((ax+(yy-ay)*(bx-ax)/(by-ay))*k));
          });
          xs.sort((a,b)=>a-b);
          for(let i=0;i<xs.length;i+=2)box(color,xs[i],j+4,1+xs[i+1]-xs[i]);
        }
      };
      ctx.save();
      ctx.globalAlpha*=.26;
      box('#ffbb40',-32,2,54,6);box('#ffe775',-23,-2,39,13);
      ctx.restore();
      box('#ffae36',-29,3,38,3);box('#fffcb4',-33,3,29);
      box('#ffe985',-25,8,15);box('#fff7bb',-26,0,12);
      facets(1,'#ff9440');facets(.91,'#fff8a9');facets(.78,'#ffcd3c');facets(.59,'#ffe979');
      box(light,-14,1,7);box(light,8,1,6);box('#fff8bc',-4,4,9,2);
      for(let i=0;i<5;i++){
        const q=(t*1.6+i*.23)%1;
        const sx=15-q*49, sy=7+(i%2?-1:1)*(3+(i%3)*3);
        if(i%2===0 && q<.75)star(sx,sy);else box('#fff594',sx,sy,2,2);
      }
    }
    // The travel postcard uses the completed spirit by default. During takeoff
    // the change moves from the tip of the tail through the coat to the eyes.
    const {plume,coat,body,face,tail}=moonCatArt;
    const fade=v=>Math.max(0,Math.min(1,v));
    const magic=fade(awakening), shine=fade(magic*1.6-.45);
    const colors=coat[round(shine*32)], tailColors=plume[round(fade(magic*1.65)*32)];
    const wag=sin(t*1.95)*1.8+sin(t*3.9)*.5+leap*3;
    const tip=round(wag);
    const look=round(fly?-aim:aim);
    const hx=look+(pet?round(sin(u*10)*pulse):0);
    const nod=pet?pulse*2:feed?pulse*(3+1.8*sin(u*27)):0;
    const hy=breath+round(nod);
    ctx.save();
    if(fly)ctx.scale(-1,1);
    ctx.translate(-13-round(8*leap),-49-round(7*leap));
    for(const [c,a,b,w] of tail){
      const q=(48-b)/34;
      box(tailColors[c],a+wag*q*q,b,w);
    }
    if(magic>0){
      ctx.save();
      ctx.globalAlpha*=fade(magic*2);
      star(35+tip,21,'#fff4bf');star(36+round(tip*.3),33,'#ffe3ff');
      box('#effcff',39+tip,25,2,2);box('#f8caff',33+tip,18);
      for(let i=0;i<4;i++){
        const v=(t*.44+i/4)%1;
        const a=38+tip+sin(i*7+v*4)*5,b=18-v*14;
        ctx.globalAlpha=fade(magic*2)*Math.sin(v*Math.PI);
        if(i%2)star(a,b,'#ffe8a2');else box('#e8faff',a,b,2,2);
      }
      ctx.restore();
    }
    for(const [c,a,b,w] of body)box(colors[c],a,b,w);
    box(colors[1],7,47,1,1);box(colors[1],13,47);
    if(shine){
      ctx.save();ctx.globalAlpha*=shine;
      box('#698aff',7,25,5,3);box('#698aff',8,23,3,7);
      box('#56e8ff',6,26,7);box('#56e8ff',9,22,1,9);
      star(9,26,'#ceffff');star(19,29,'#ffe4a9');
      box('#bed7ff',15,25,2,1);box('#bbbdff',20,36,2,2);
      box('#e7faff',24,38);box('#f5daff',18,32);box('#fffbcd',25,31);
      ctx.restore();
    }
    if(leap>.08){
      const pawX=7-round(12*leap),pawY=35-round(11*leap);
      for(let j=0;j<10;j++){
        const a=7+(pawX-7)*j/9,b=35+(pawY-35)*j/9;
        box(colors[1],a-3,b-2,6,6);box(colors[3],a-2,b-1,5,4);
      }
      box(colors[5],pawX-3,pawY-1,4,2);box('#ffb5cf',pawX-2,pawY,2);
    }
    ctx.translate(hx,hy);
    const twitch=t%5.6>5.35?1:0;
    for(const [c,a,b,w] of face)box(colors[c],a,b+(b<7&&a<12?twitch:0),w);
    const happy=(pet&&u>.08&&u<.93)||(feed&&u>.43&&u<.94);
    const closed=happy||t%4.8>4.63;
    const iris=shine>.65?'#ead5ff':'#92d6ff';
    if(closed){
      box(iris,5,14,3);box(iris,11,14,5);
      if(happy){box(iris,6,13,2);box(iris,12,13,3)}
    }else{
      box(iris,5,13,3);box(iris,6,14,2);
      box(iris,11,13,6);box(iris,12,14,4);
      box(colors[4],6+Math.min(look,0),13,1,2);
      box(colors[4],13+look,13,1,2);
      box('#fff',11,13);box('#fff',15,13,2);box('#eefaff',5,13);
    }
    box('#090922',8,16,2);box('#cf94b9',8,16);
    // A tiny silver hoop and a four-point drop, also visible when airborne.
    const swing=round(.63*sin(t*3)+.6*aim);
    box(colors[1],21,11,4,4);
    box('#eee6ff',21,11,1,3);box('#fff8ff',24,11,1,3);box('#d6bffe',22,14,2);
    box('#ccadff',22+swing,15,1,3);
    star(22+swing,18,'#fff6db');
    if(shine>.5)box('#eafaff',12,10);
    ctx.restore();
    if(pet&&pulse>.05){
      const hand=hx-7+round(4*sin(u*12)), handY=hy-5-round(7*(1-pulse))-47;
      sprite(hand,handY,['....bbbbl..','...#lllll#.','..#ffffff#.', '.#ffffffff#',
        '#fffcfcfcf#','#ffcfcfcfc#','#ccfcfcfcc#','.##c#c#c##.','...#####...']);
    }
    if(feed&&u<.73){
      const q=Math.min(1,u*1.65);
      sprite(round(-42+q*27),round(-10-q*20-sin(q*Math.PI)*9),
        ['.......aa....','a....aiiiia..','ia..aiwiiiia.','iiiiiiiiikiia','ia..aiiwwwwa.','a....aaaiia..','.......aa....']);
    }
    if((pet||feed)&&u>.18&&u<.96){
      const n=(u-.18)/.78;
      sprite(hx+13+round(4*sin(n*4)),hy-44-round(11*n),['.hh.hh.','hwphpph','hppppph','.hppph.','..hph..','...h...']);
    }
    if(play&&u>.01&&u<.99){
      const a=round(-36+8*leap),b=round(-26-11*leap+3*sin(u*11));
      for(let i=-48;i<a;i++){
        const z=b-12+round((a-i)*.58);
        box('#ac7595',i,z,1,2);box('#ffcf83',i,z);
      }
      box('#fff6d7',a,b-12,1,11);
      sprite(a-4,b-3,['...yy....','..hhphh..','.hpfppph.','hpfppppph','hpppppprh','.hpppprh.','..hrrrh..','...hhh...']);
      if(leap>.72)star(a+5,b+6);
    }
  } finally {ctx.restore()}
}
