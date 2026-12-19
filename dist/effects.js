(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#ff79b6', '#fff09a', '#67fff5', '#c3abff', '#fff4ff'];
  const sprites = [
    ['0110110','1111111','1111111','0111110','0011100','0001000'],
    ['0001000','0011100','1111111','0111110','0011100','0110110','0100010'],
    ['11','11']
  ];
  const live = new Set();
  const springs = new WeakMap();
  function release(control) {
    if (!control?.animate || reduced.matches) return;
    springs.get(control)?.cancel();
    const spring = control.animate([
      {scale:'.94', translate:'0 2px'},
      {scale:'1.055', translate:'0 -2px', offset:.39},
      {scale:'.985', translate:'0 1px', offset:.7},
      {scale:'1', translate:'0 0'}
    ], { duration:285, easing:'ease-out' });
    springs.set(control, spring);
  }

  function burst(x, y, host) {
    if (reduced.matches || !host.isConnected) return;
    if (live.size >= 5) live.values().next().value();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'yui-burst';
    canvas.width = 160;
    canvas.height = 128;
    canvas.setAttribute('aria-hidden','true');
    // Dialogs have their own stacking layer. Anchor inside the active dialog.
    if (host !== document.body) {
      const rect = host.getBoundingClientRect();
      x -= rect.left + host.clientLeft;
      y -= rect.top + host.clientTop;
      canvas.classList.add('yui-burst-local');
    }
    canvas.style.left = Math.round(x - 80) + 'px';
    canvas.style.top = Math.round(y - 90) + 'px';
    host.appendChild(canvas);
    const bits = Array.from({length:9}, (_, n) => ({
      type: Math.min(n, 2),
      color: colors[n<2 ? n : Math.floor(Math.random()*colors.length)],
      dx: (n%2 ? 1 : -1) * (n<2 ? 11+Math.random()*19 : 22+Math.random()*43),
      lift: n<2 ? 51+Math.random()*10 : 14+Math.random()*33,
      life: n<2 ? 590 : 350+Math.random()*180
    }));
    let frame;
    const remove = () => {
      live.delete(remove);
      cancelAnimationFrame(frame);
      canvas.remove();
    };
    live.add(remove);
    const start = performance.now();
    function paint(now) {
      if (!canvas.isConnected || reduced.matches || now-start>=590) return remove();
      ctx.clearRect(0,0,160,128);
      for (const item of bits) {
        const t = Math.max(0, (now-start)/item.life);
        if (t>=1) continue;
        const x = Math.round(80+item.dx*(1-(1-t)**2));
        const y = Math.round(90-item.lift*(3*t-2.35*t*t));
        const pixels = sprites[item.type];
        ctx.globalAlpha = Math.min(1, (1-t)*3.2);
        for (const shadow of [true,false]) {
          ctx.fillStyle = shadow ? '#391962' : item.color;
          pixels.forEach((row,j) => {
            for (let i=0;i<row.length;i++) if(row[i]==='1') {
              ctx.fillRect(x+2*i-row.length, y+2*j-pixels.length+(shadow?2:0),2,2);
            }
          });
        }
      }
      frame=requestAnimationFrame(paint);
    }
    paint(start);
  }

  // Native clicks include taps, Enter and Space and exclude cancelled scroll gestures.
  document.addEventListener('click', event => {
    if (reduced.matches || !(event.target instanceof Element)) return;
    const target = event.target;
    if (target.closest('input,textarea,select,[contenteditable=true],:disabled')) return;
    const control = target.closest('button,a[href],summary,[role=button]');
    let x = event.clientX, y = event.clientY;
    if (event.detail===0) {
      if (!control) return;
      const rect = control.getBoundingClientRect();
      x = rect.left + rect.width/2;
      y = rect.top + rect.height/2;
    }
    release(target.closest('button,nav a,a.chip,[role=button]'));
    burst(x,y,target.closest('dialog[open]') || document.body);
  }, {capture:true,passive:true});
  const clear = () => { for(const remove of live) remove(); };
  window.addEventListener('pagehide',clear);
  reduced.addEventListener('change', clear);
})();
