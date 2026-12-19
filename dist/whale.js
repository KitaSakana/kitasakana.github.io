// A hand-plotted 144-pixel celestial humpback. One transparent sprite per swim phase.
(() => {
  const W = 196, H = 100, ox = 39, oy = 47, frames = new Array(64);
  const tau = Math.PI * 2;
  const palette = [
    '00000000', '181546', '2d246c', '443595', '5b55bf', '477ade', '48b2ff',
    '62e6ff', 'bcfbff', 'fffcea', 'ffc4ea', 'ac91ff', '7771e9', '1f286f',
    '293995', '3956bc', '7eafff', 'dfeaff', 'ffdea1', 'ffeef8',
    '3266ec38', '45dfff70', '7adfff35', 'ceffffa6', 'ffe2ff96', '8f87ff90'
  ].map(hex => {
    const c = hex.match(/../g).map(s => parseInt(s,16));
    return new Uint32Array(Uint8Array.from([c[0], c[1], c[2], c[3] ?? 255]).buffer)[0];
  });

  // Width profiles for the spine, ventral folds and the long pectorals.
  function contour(points) {
    const values = new Int16Array(144);
    for (let i=1; i<points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      const [xa,ya] = points[i-2] || points[i-1], [xb,yb] = points[i+1] || points[i];
      const m0 = (y1-ya)*(x1-x0)/(x1-xa), m1 = (yb-y0)*(x1-x0)/(xb-x0);
      for (let x=x0; x<=x1; x++) {
        const t=(x-x0)/(x1-x0);
        values[x]=Math.round(y0+(y1-y0)*t*t*(3-2*t)+t*(1-t)*(m0*(1-t)-m1*t));
      }
    }
    return values;
  }
  const back = contour([[20,2],[29,1],[44,-3],[62,-11],[82,-18],[100,-21],[116,-21],[129,-19],[138,-15],[142,-11],[143,-8]]);
  const belly = contour([[20,6],[32,8],[46,11],[64,16],[84,20],[100,20],[116,17],[129,12],[139,5],[143,-4]]);
  const lip = contour([[20,5],[39,6],[58,10],[80,10],[98,8],[114,5],[127,1],[138,-3],[143,-6]]);
  const flukeTop = contour([[0,-17],[7,-16],[14,-13],[20,-8],[23,-2],[26,2],[29,3]]);
  const flukeInner = contour([[0,-17],[4,-10],[9,-5],[15,0],[17,4],[23,5],[29,4]]);
  const flukeLow = contour([[1,20],[8,20],[16,17],[22,12],[26,6],[29,4]]);
  const flukeFork = contour([[1,20],[10,11],[14,8],[17,4],[29,4]]);
  const finHigh = contour([[45,34],[55,29],[66,22],[73,16],[80,10],[86,7],[92,7],[95,10]]);
  const finLow = contour([[45,34],[53,35],[65,33],[77,28],[87,21],[94,14],[95,10]]);
  const dorsal = contour([[43,-2],[49,-6],[50,-11],[52,-12],[58,-11],[66,-10]]);
  const stars = [[31,3],[43,2],[54,-4],[65,0],[75,-6],[86,-3],[93,-12],[104,-8],[111,-12]];
  const noise = n => ((n * 1664525 + 1013904223) >>> 8) % 997 / 997;
  function frame(phase) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const pen = canvas.getContext('2d'), image = pen.createImageData(W,H);
    const pixels = new Uint32Array(image.data.buffer);
    const map = new Uint8Array(W*H);
    const dy = new Int8Array(144);
    const finBeat = Math.sin(phase+1.6);
    const spread = .9 + .14*Math.cos(phase-1.1);
    for (let x=0;x<144;x++) {
      const f=(144-x)/144;
      dy[x]=Math.round(1.8*Math.sin(phase)+f*f*15*Math.sin(phase-f*3.6));
    }
    function at(x,y) { return (oy+y+(dy[x]||0))*W+ox+x; }
    function dot(x,y,c) { map[at(x,y)] = c; }
    function stripe(x,top,bottom,c) {
      const end=at(x,bottom);
      for(let p=at(x,top);p<=end;p+=W) map[p]=c;
    }
    function gleam(x,y,r,c) {
      dot(x,y,c);
      for (let n=1;n<=r;n++) {
        dot(x,y-n,c); dot(x,y+n,c);
        if (n<r || r===1) { dot(x-n,y,c); dot(x+n,y,c); }
      }
    }
    // Far flipper, dorsal fin and two independently flexing lobes of the tail.
    for (let x=74;x<107;x++) {
      const u=(x-74)/33, y=Math.round(32-20*u-5*finBeat*(1-u));
      stripe(x,y-Math.round(8*Math.sin(Math.PI*u)),y,3);
      dot(x,y,11);
    }
    for(let x=43;x<=66;x++) {
      stripe(x,dorsal[x],back[x]+1,14);
      dot(x,dorsal[x],7);
      if(x<53) dot(x,dorsal[x]+1,5);
    }
    for(let x=0;x<=29;x++) {
      const bend = y=>4+Math.round((y-4)*spread);
      const a=bend(flukeTop[x]), b=bend(flukeInner[x]);
      stripe(x,a,b,14); dot(x,a,8); dot(x,b,11);
      if(b-a>3) stripe(x,a+1,a+2,6);
      if(b-a>6) dot(x,a+3,5);
      if(x<1) continue;
      const c=bend(flukeFork[x]), d=bend(flukeLow[x]);
      stripe(x,c,d,3); dot(x,c,6); dot(x,d,8);
      if(d-c>3) stripe(x,d-2,d-1,12);
      if(d-c>5) stripe(x,c+1,c+2,15);
    }
    // Layered light on the back and fine, curving throat grooves.
    for(let x=20;x<144;x++) {
      const a=back[x], b=belly[x], m=lip[x], h=m-a;
      stripe(x,a,b,13);
      const band = Math.min(m-1, a+Math.round(h*(.46+.09*Math.sin(x*.14))));
      stripe(x,a,band,14);
      stripe(x,a,a+Math.round(h*.21),15);
      const shine=Math.min(m-1,a+Math.round(h*(.08+.05*Math.cos(x*.25))));
      stripe(x,a,shine,5);
      if (h>6) dot(x,a+1,6);
      dot(x,a,(x%23<14 || x>117)?8:7);
      if (x<47 || x>62) {
        if(h>=8 && x%9<6) dot(x,a+2,7);
      }
      if (x>45) {
        stripe(x,m,b,x<75?12:16);
        if (x>75) stripe(x,m,m+Math.round((b-m)*.45),17);
        if (x>92) stripe(x,m,m+Math.round((b-m)*.23),8);
        if (b-m>4) stripe(x,b-2,b-1,x<102?11:12);
        for (let i=1;i<=3;i++) {
          const ridge=m+Math.round((b-m)*(i*.225+.07*Math.sin(.08*x+i)));
          if(ridge>m && ridge<b-1 && x>59+i*7) dot(x,ridge,i===1?16:12);
        }
      }
      if(x>=113) dot(x,m,1);
      if(x>=122) dot(x,m+1,9);
      dot(x,b,x<103?10:8);
    }
    // Pinpricks of light, followed by the constellation on its flank.
    for (let i=1;i<=94;i++) {
      const x=34+Math.floor(noise(i*27)*103);
      const y=back[x]+3+Math.floor(noise(i*41)*(lip[x]-back[x]-5));
      dot(x,y,[5,6,11,12,15,16][i%6]);
    }
    for (let i=1;i<stars.length;i++) {
      const [x,y]=stars[i-1], [u,v]=stars[i];
      for (let n=1;n<u-x;n++) dot(x+n,y+Math.round((v-y)*n/(u-x)),5);
    }
    stars.forEach(([x,y],i)=>{
      const bright=Math.cos(phase*2+i*1.4)>.45;
      gleam(x,y,bright?2:i%3===0?1:0,bright?9:8);
      dot(x,y,i%2?18:9);
    });
    // Head, eye, eyebrow and luminous freckles.
    for(let x=113;x<=125;x++) dot(x,Math.round(-6+.06*(x-119)**2),15);
    for(let x=116;x<=121;x++) {
      stripe(x,x===116||x===121?-2:-3,x===116||x===121?0:1,1);
      if(x>=117 && x<=120) dot(x,2,6);
    }
    dot(117,-2,9); dot(118,-2,9); dot(117,-1,9);
    dot(120,0,6); dot(119,1,7);
    for(const [x,y] of [[126,-6],[129,-5],[132,-8],[133,-7],[127,-11],[120,-14],[106,2],[37,1]]) dot(x,y,8);
    gleam(102,-14,2,9);
    // Near flipper trails behind the shoulder. Its root stays attached.
    for(let x=45;x<=95;x++) {
      const f=(95-x)/50, lift=Math.round(f*f*9*finBeat);
      const a=finHigh[x]+lift, b=finLow[x]+lift;
      stripe(x,a,b,14);
      stripe(x,a,a+Math.round((b-a)*.32),15);
      if(x<86) dot(x,a,6);
      if(x<75) dot(x,a+1,5);
      if(x<94) dot(x,b,1);
      if(x<92) dot(x,b-1,8);
      if(x<83 && b-a>4) dot(x,b-2,11);
      if([57,63,70,72,78,83].includes(x)) dot(x,a+3,8);
    }
    // Pixel-thin indigo keyline and a translucent cyan rim. No canvas filters.
    for (let i=W*2; i<map.length-W*2; i++) {
      if(map[i]) pixels[i]=palette[map[i]];
      else if(map[i-1]||map[i+1]||map[i-W]||map[i+W]) pixels[i]=palette[1];
      else if(map[i-2]||map[i+2]||map[i-2*W]||map[i+2*W]) pixels[i]=palette[21];
      else if(map[i-1-W]||map[i+1-W]||map[i-1+W]||map[i+1+W]) pixels[i]=palette[22];
    }
    // Sparse wake of cold stardust. Its whole path stays inside the sprite.
    for(let n=1;n<=52;n++){
      const u=(noise(n*71)+phase/tau)%1;
      const x=ox+Math.floor(105-139*u);
      const y=oy+Math.round((noise(n*91)-.5)*(48+30*u)+5*Math.sin(phase+n));
      const j=y*W+x;
      if(pixels[j]) continue;
      const flash=Math.sin(n+phase*2);
      pixels[j]=palette[u>.86 || u<.1?22:flash>.4?23:n%2?25:24];
      if(n%4===0 && flash>.7 && u<.86 && u>.12){
        pixels[j]=palette[n%3?9:10];
        for(const offset of [-1,1,-W,W]) if(!pixels[j+offset])pixels[j+offset]=palette[23];
      }
    }
    pen.putImageData(image,0,0);
    return canvas;
  }
  window.drawStarWhale = (ctx,x,y,width,seconds=0) => {
    if (!(width>0)) return;
    const tick=((Math.floor(seconds*16)%64)+64)%64;
    const sprite=frames[tick] ??= frame(tick*tau/64);
    const scale=width/144;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,Math.round(x-(ox+72)*scale),Math.round(y-oy*scale),Math.round(W*scale),Math.round(H*scale));
    ctx.restore();
  };
})();
