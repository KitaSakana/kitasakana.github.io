// 金峰山夜航 · 远岸的灯。All sound is synthesized after an explicit gesture.
function createTide() {
  let session = null, closed = false;
  const chords = [
    [57,64,69,73], [59,66,71,76], [61,64,69,76],
    [62,69,73,78], [64,69,76,81], [66,73,76,81]
  ];
  function connectSound(s) {
    const c = s.ctx, now = c.currentTime;
    function gain(value, output) {
      const g = c.createGain();
      g.gain.value = value;
      g.connect(output);
      return g;
    }
    function filter(type, frequency, output) {
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = frequency;
      f.Q.value = .48;
      f.connect(output);
      return f;
    }
    const master = s.master = gain(0, c.destination);
    master.gain.setTargetAtTime(.58, now, .23);
    const music = gain(1, filter('lowpass', 3100, master));
    // Two faint reflections sit behind the direct notes without feedback.
    for (const [lag, level] of [[.24,.16],[.51,.072]]) {
      const delay = c.createDelay(1);
      delay.delayTime.value = lag;
      music.connect(delay);
      delay.connect(gain(level, filter('lowpass',1500,master)));
    }
    function drift(param, rate, amount) {
      const wave = c.createOscillator();
      wave.frequency.value = rate;
      wave.connect(gain(amount,param));
      wave.start();
    }
    // A distant surf bed and a narrower, slower layer of air above it.
    const noise = c.createBuffer(1, c.sampleRate*5, c.sampleRate);
    const samples = noise.getChannelData(0);
    for(let i=0; i<samples.length; i++) samples[i] = Math.random()*2 - 1;
    for (const [low,high,rate,level,speed] of [[75,540,.108,.17,1],[340,1220,.071,.048,.81]]) {
      const swell = gain(level,master);
      const top = filter('lowpass',high,swell);
      const source = c.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = speed;
      source.connect(filter('highpass',low,top));
      drift(swell.gain,rate,level*.48);
      drift(swell.gain,rate*.61,level*.18);
      drift(top.frequency,rate*.96,high*.29);
      source.start(now,speed===1 ? 0 : 1.8);
    }

    function note(key,when,volume,length,pan=0,bell=false) {
      const hz = 440 * 2**((key-69)/12);
      const out = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      if (out.pan) out.pan.value = pan;
      out.connect(music);
      // Long fundamental with a short, slightly inharmonic metal attack.
      const modes = bell ? [[1,.86,1],[2.013,.19,.52],[2.76,.053,.35]]
                         : [[1,1,1],[2.001,.19,.48],[3.96,.075,.22]];
      for (const [ratio,level,decay] of modes) {
        const voice = c.createOscillator(), amp = gain(0,out);
        const end = when+length*decay;
        voice.frequency.value = hz*ratio;
        amp.gain.setValueAtTime(0,when);
        amp.gain.linearRampToValueAtTime(volume*level,when+(bell?.055:.016));
        amp.gain.exponentialRampToValueAtTime(.00001,end);
        amp.gain.linearRampToValueAtTime(0,end+.025);
        voice.connect(amp);
        voice.start(when);
        voice.stop(end+.04);
      }
    }
    s.note = note;
    const lamps = [[69,76],[73,71],[66,69],[64,73],[71,76],[69,64]];
    let step=0;
    function wind() {
      if (session!==s) return;
      if (c.state==='running' && !document.hidden) {
        const at = c.currentTime+.07;
        const [a,b] = lamps[step++ % lamps.length];
        const pan = Math.sin(step*1.8)*.46;
        note(a,at,.026,3.6,pan,true);
        note(b,at+.57+Math.random()*.68,.016,3.3,pan*.7,true);
      }
      s.timer = setTimeout(wind, 5100+Math.random()*4800);
    }
    s.timer = setTimeout(wind,1300);
  }

  function stop(s) {
    if (!s || s.stopping) return;
    s.stopping = true;
    if (session===s) session=null;
    clearTimeout(s.timer);
    const c=s.ctx;
    const dispose=()=> { if(c.state!=='closed') c.close().catch(()=>{}); };
    if (s.master && c.state==='running') {
      const t = c.currentTime;
      s.master.gain.cancelScheduledValues(t);
      s.master.gain.setTargetAtTime(0,t,.022);
      setTimeout(dispose,145);
    } else dispose();
  }

  async function toggle() {
    if (closed) return false;
    if (session) { stop(session); return false; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    let s;
    try {
      session = s = {ctx:new Audio()};
      await s.ctx.resume();
      if (session!==s || s.ctx.state!=='running') { stop(s); return false; }
      connectSound(s);
      return true;
    } catch { stop(s); return false; }
  }
  function chime(index) {
    const s=session;
    if (!s?.note || s.ctx.state!=='running') return;
    const at = s.ctx.currentTime+.015;
    if (index===6) {
      // As the lights of Nagasaki appear, resolve to a wide A major ninth.
      [45,52,61,64,71,76,81].forEach((key,i)=>{
        s.note(key,at+[0,.06,.18,.25,.44,.68,1.06][i],.074-i*.005,5.2-i*.22,(i-3)*.11);
      });
      s.note(73,at+1.62,.026,4.5,-.18,true);
    } else if (Number.isInteger(index) && chords[index]) {
      chords[index].forEach((key,i)=>s.note(key,at+[0,.094,.211,.36][i],
        .079-i*.009,2.35+i*.19,(i-1.5)*.15));
    }
  }
  function close() { closed=true; stop(session); }
  return { toggle, chime, close };
}
