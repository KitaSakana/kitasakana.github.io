// One transparent canvas is the mask. The holes show the actual page, so the
// transition needs neither a second DOM tree nor a screen capture.
const pageTransition = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active, origin;
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#/"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const rect = link.getBoundingClientRect();
    origin = { hash: link.hash, time: performance.now(),
      x: e.detail ? e.clientX : rect.left + rect.width/2,
      y: e.detail ? e.clientY : rect.top + rect.height/2 };
  }, true);

  function finish() { active?.finish(); }
  addEventListener('pagehide', finish);
  addEventListener('resize', finish);
  document.addEventListener('visibilitychange', finish);
  reduced.addEventListener('change', finish);

  function navigate(update) {
    // A rapid second navigation wins immediately. Never enqueue old routes.
    if (active) {
      active.cancel();
      update();
      return;
    }
    if (document.hidden || reduced.matches) return update();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return update();
    canvas.className = 'pixel-transition';
    canvas.setAttribute('aria-hidden','true');
    const scale = Math.max(1, Math.sqrt(innerWidth*innerHeight / 850000));
    const w = canvas.width = Math.ceil(innerWidth/scale);
    const h = canvas.height = Math.ceil(innerHeight/scale);
    const size = Math.max(22, Math.round(Math.sqrt(w*h/700)));
    const start = performance.now();
    const click = origin?.hash === location.hash && start-origin.time < 400;
    const cx = click ? origin.x/scale : w*0.5;
    const cy = click ? origin.y/scale : h*0.32;
    origin = null;
    const far = Math.hypot(Math.max(cx,w-cx), Math.max(cy,h-cy));
    const light = document.documentElement.classList.contains('light');
    const colors = light ? ['#997ae0','#c36eaa','#589ad2','#8267d7'] :
      ['#a88aff','#76cfea','#ff95c2','#725bcb','#cdc2ff'];
    const blocks = [];
    for (let y=0; y<h; y+=size) for (let x=0; x<w; x+=size) {
      const dx=x+size/2-cx, dy=y+size/2-cy;
      const distance = Math.hypot(dx, dy)/far;
      const angle = Math.atan2(dy,dx) + (Math.random()-.5)*2.7;
      const travel = size*(0.4+Math.random()*1.8);
      blocks.push({x,y,
        delay: distance*.44+Math.random()*.18,
        dx: Math.cos(angle)*travel, dy: Math.sin(angle)*travel,
        color: colors[Math.floor(Math.random()*colors.length)],
        weight: Math.random(), radius: size*(.06+Math.random()*.21)
      });
    }
    function paint(time) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = light ? '#eeeaff' : '#12102a';
      ctx.fillRect(0,0,w,h);
      for (const b of blocks) {
        // Stagger the outgoing squares from the click. On entry the closest
        // squares snap into alignment first, so the ripple keeps travelling.
        const phase = time<.46 ? time/.46 - b.delay : (1-time)/.54 - (.62-b.delay);
        const t = Math.min(1, Math.max(0,phase/.38));
        b.amount = t*t*(3-2*t);
        const inset = Math.round(size*b.amount/2);
        if (t < 1 && size>2*inset)
          ctx.clearRect(b.x+inset,b.y+inset,size-2*inset,size-2*inset);
      }
      // Independent fragments drift across cell boundaries, then home in.
      for (const b of blocks) {
        if (!b.amount) continue;
        const scatter = b.amount * Math.sin(Math.PI*time);
        const x = b.x + size/2 + b.dx*scatter;
        const y = b.y + size/2 + b.dy*scatter;
        const side = Math.ceil(b.radius*b.amount);
        ctx.fillStyle = b.color;
        ctx.globalAlpha = (.22+.72*b.weight)*b.amount;
        ctx.fillRect(Math.round(x-side/2), Math.round(y-side/2), side, side);
        if (b.weight>.69) {
          ctx.globalAlpha *= .58;
          ctx.fillRect(Math.round(x-b.dx*scatter*.3),Math.round(y-b.dy*scatter*.3),side*.48,side*.48);
        }
      }
    }
    let frame, swapped=false;
    function swap() {
      if (swapped) return;
      swapped=true;
      update();
    }
    function cancel() {
      cancelAnimationFrame(frame);
      canvas.remove();
      active=null;
    }
    function tick(now) {
      if(active!==current) return;
      const elapsed = Math.max(0, (now-start)/490);
      if (elapsed>=1) return current.finish();
      try {
        if (elapsed>=.46) swap();
        if(active!==current) return;
        paint(elapsed);
        frame=requestAnimationFrame(tick);
      } catch (error) {
        if(active===current) cancel();
        throw error;
      }
    }
    const current=active={cancel,finish(){cancel();swap()}};
    document.body.append(canvas);
    frame=requestAnimationFrame(tick);
  }
  return {navigate,finish};
})();

