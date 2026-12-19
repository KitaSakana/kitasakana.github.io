// All coordinates are measured from the point between the front paws.
function drawKitten(ctx, x, y, scale, seconds, action='idle', u=0, aim=0) {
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
    ctx.scale(scale,scale);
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
    ctx.translate(round(10*leap),-round(10*leap));
    // Tapered tail, dark outline and lavender rim drawn in separate passes.
    const tail=[];
    for(let i=0;i<=36;i++){
      const q=i/36;
      const a=-8-23*sin(q*1.78)+q*q*3*sin(t*2.5+q*3);
      const b=-5+1.4*sin(q*5)-q**3*(fly?5:10)-q*q*3*sin(t*2.65+q*3);
      tail.push([round(a),round(b)]);
    }
    for(const [a,b] of tail)box(edge,a-3,b-3,7,7);
    for(const [a,b] of tail)box(blue,a-2,b-2,5,5);
    for(const [a,b] of tail)box(fur,a-2,b-1,4,4);
    const [tx,ty]=tail[36];
    box(rim,tx-1,ty-3,3);box(blue,tx-2,ty-2,4);box(shade,tx-1,ty-1,3,2);
    // The two silk ribbons have different wavelengths.
    for(let i=0;i<=(fly?28:19);i++) {
      const wave=round(sin(i*.31-t*(fly?7:4))*(1+i*.08));
      const a=-8-i, b=-14+wave-round(i*(fly?.31:.13))+breath;
      if(i<15) {box(wine,a,b+3,1,4);box(red,a,b+3,1,2)}
      const len=i>(fly?24:15)?3:5;
      box(edge,a,b-1,1,len+2);box(wine,a,b,1,len);box(red,a,b,1,len-1);
      if(i%12<8)box('#ff6570',a,b);
    }
    // Seated body and paws.
    box(edge,-9,-16,19,14);box(edge,-11,-9,23,8);box(edge,-12,-7,25,5);
    box(fur,-8,-14,17,12);box(shade,-10,-8,21,6);box(fur,-8,-8,17,6);
    box(blue,-11,-7,1,4);box(blue,11,-7,1,4);
    for(const side of [-1,1]){
      const px=side*5, rise=side===1?round(leap*14):round(leap*5);
      const offset=side===1?round(leap*11):0;
      if(rise>0)for(let j=0;j<=offset;j++){
        const b=-7-round(j*.65);
        box(edge,px+j-2,b-3,6,7);box(shade,px+j-1,b-2,4,5);
      }
      const a=px+offset, b=-rise;
      box(edge,a-3,b-5,7,5);box(fur,a-2,b-6,5,4);
      box(blue,a-2,b-3,5,2);box('#b6abec',a-2,b-2,5);
      box(shade,a,b-2);box(shade,a+2,b-2);
      if(rise>6){box(rose,a-1,b-4,3,2);box(rose,a-2,b-5);box(rose,a+2,b-5)}
    }
    // Scarf and bell, with a tiny swinging reflection.
    const sy=-15+breath;
    box(edge,-11,sy,23,6);box(wine,-10,sy,21,5);box(red,-10,sy,21,3);
    box('#ff6b75',-9,sy+2,8);box('#ff8584',6,sy+2,4);
    sprite(-12,sy,['.ddd.','dhhrd','drrrd','.rdd.']);
    sprite(-2+round(sin(t*3)*.65),sy+3,['..o..','.ogo.','oyygo','owggo','ogogo','.ooo.']);
    // Wide, rounded face. Offset the gaze and the silhouette independently.
    const look=play?1:feed?-1:round(aim);
    const nod=pet?3*pulse:feed?pulse*(2.4+1.4*sin(u*30)):0;
    const hy=-36+breath+round(nod);
    const hx=round(look+ (pet?sin(u*13)*pulse:feed?-pulse:0));
    ctx.save();
    ctx.translate(hx,hy);
    for(const side of [-1,1]){
      ctx.save();
      ctx.scale(side,1);
      const twitch=t%5.3>5.08 && side===-1 ? 1 : 0;
      sprite(5,twitch+(pet?round(pulse):0),[
        '.......##.','......#vb#','.....#vbk#','....#bkbk#','...#bkmpk#',
        '..#bkmppk#','.#bkmpppb#','#bkmpppmb#','#kkmmmmkb#','#kkkkkkkb#'
      ]);
      ctx.restore();
    }
    // Half-widths by row from the crown to the chin.
    const widths=[5,8,10,11,13,14,14,15,15,15,15,15,14,14,13,11,9,6];
    widths.forEach((r,j)=>{
      const b=j+5;
      box(edge,-r,b,r*2+1);
      if(j===0)return;
      box(j<5?shade:fur,-r+1,b,r*2-1);
      if(j<15) {
        box(j<9?blue:shade,-r+1,b);
        box(j<11?rim:blue,r-1,b);
      }
      if(j<4)box(j<2?rim:blue,2,b,Math.max(1,r-3));
      if(j>=14)box(shade,-r+2,b,r*2-3);
    });
    box(shade,-14,9,4,2);box(shade,11,9,3,2);
    box(blue,-7,6,6);box(rim,3,5,4);
    box(blue,-2,7,2,2);box(blue,2,7,2);box(shade,0,9,2);
    const happy=(pet && u>.08 && u<.93)||(feed && u>.52 && u<.94);
    const blink=t%4.6;
    for(const s of [-1,1]) {
      const e=s*7;
      if(happy || blink>4.43) {
        box('#ffda87',e-3,15,2);box('#ffda87',e+2,15,2);
        box('#ffe4a5',e-2,happy?14:15,5);
      } else {
        sprite(e-3,11,['.#####.','#ogggo#','ogyygyo','gyyygyg','gyyyyyg','oyyyyyo','.gyyyg.','..ooo..']);
        box(edge,e-1+look,12,3,5);box(edge,e+look,17);
        box('#fff',e-2+look,12,2,2);box(light,e+2,16);
        box('#ffe18c',e-1,10,3);
      }
      box('#c05a8c',e+s*3-2,18,4);box(rose,e+s*3-1,18,2);
      box('#ac99e1',s<0?-18:13,16,6);box('#8176bd',s<0?-17:13,19,5);
      box('#ccc0ff',s<0?-15:14,18,2);
    }
    box('#ffd0d4',-1,16,3);box(rose,0,17);
    box('#d7b5e4',-2,18,2);box('#d7b5e4',1,18,2);
    if(happy||play&&leap>.6){box('#8a315c',-1,19,3,2);box(rose,0,20)}
    ctx.restore();
    if(pet && pulse>.05){
      const hand=hx-5+round(4*sin(u*12)), handY=hy-3-round(10*(1-pulse));
      sprite(hand,handY,['....bbbbl..','...#lllll#.','..#ffffff#.', '.#ffffffff#',
        '#fffcfcfcf#','#ffcfcfcfc#','#ccfcfcfcc#','.##c#c#c##.','...#####...']);
    }
    if(feed && u<.73){
      const q=Math.min(1,u*1.65);
      const fx=round(-42+q*29),fy=round(-13-sin(q*2.6)*7);
      sprite(fx,fy,['.......aa....','a....aiiiia..','ia..aiwiiiia.','iiiiiiiiikiia','ia..aiiwwwwa.','a....aaaiia..','.......aa....']);
    }
    if((pet||feed)&&u>.18&&u<.96) {
      const n=(u-.18)/.78;
      sprite(hx+14+round(4*sin(n*4)),hy-3-round(9*n),['.hh.hh.','hwphpph','hppppph','.hppph.','..hph..','...h...']);
    }
    if(play && u>.01 && u<.99){
      const a=round(33-12*leap),b=round(-17-7*leap+2*sin(u*11));
      for(let i=0;i<45-a;i++){
        box('#ac7595',a+i,b-13+round(i*.43),1,2);
        box('#ffcf83',a+i,b-13+round(i*.43));
      }
      box('#fff6d7',a,b-12,1,11);
      sprite(a-4,b-3,['...yy....','..hhphh..','.hpfppph.','hpfppppph','hpppppprh','.hpppprh.','..hrrrh..','...hhh...']);
      if(leap>.72)star(a+5,b+6);
    }
  } finally {ctx.restore()}
}
