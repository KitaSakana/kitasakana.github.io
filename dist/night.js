(()=>{
 const player=document.querySelector('#music');
 const sky=document.querySelector('#hero');
 for(let n=0;n<24;n++){
   const star=document.createElement('em');star.ariaHidden='true';
   star.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*45+'%;animation-delay:-'+Math.random()*6+'s';
   sky.append(star);
 }
 const bars=player.querySelector('b');
 for(let h of [5,10,16,9,13,6,11,4]){
   const bar=document.createElement('i');
   bar.style.height=h+'px';
   bar.style.animationDelay=-Math.random()+'s';
   bars.append(bar);
 }
 let ctx, timer, beat=0, playing=false;
 const melody=[76,0,79,81,0,79,76,74,72,0,74,76,0,72,0,0,71,0,74,79,0,76,74,71,69,0,72,76,0,74,0,0];
 function sound(note,duration,volume,wave){
   const osc=ctx.createOscillator(),env=ctx.createGain(), t=ctx.currentTime;
   osc.type=wave;
   osc.frequency.value=440*2**((note-69)/12);
   env.gain.setValueAtTime(0,t);
   env.gain.linearRampToValueAtTime(volume,t+0.04);
   env.gain.exponentialRampToValueAtTime(.0001,t+duration);
   osc.connect(env).connect(ctx.destination);osc.start();osc.stop(t+duration);
 }
 function tick(){
   const key=melody[beat], low=[48,53,55,45][beat>>3];
   if(key)sound(key,1.15,.065,'triangle');
   if(beat%2===0)sound(low+[0,7,16,7][beat%8/2],1.65,.045,'sine');
   beat=(beat+1)%melody.length;
 }
 function label(){
   player.setAttribute('aria-pressed',playing);
   player.title=player.ariaLabel=(playing?'暂停':'播放')+'《海风与晚霞》';
 }
 label();
 window.addEventListener('hashchange',()=>{
   if(playing && location.hash.slice(2))player.click();
 });
 player.onclick=async()=>{
    ctx??=new AudioContext();
    if(!playing){await ctx.resume();tick();timer=setInterval(tick,310)}
    else{clearInterval(timer);await ctx.suspend()}
    playing=!playing;label();
 };
})();
