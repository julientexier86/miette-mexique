'use strict';
// The soundscapes are made for this game and served locally with its offline cache.
window.mietteAudio=(()=>{
 const files={7:'son-coba.m4a',8:'son-bacalar.m4a',9:'son-recif.m4a',10:'son-holbox.m4a',0:'son-valladolid.m4a',1:'son-zaci.m4a',2:'son-chichen.m4a?v=27',4:'son-plouf.m4a',5:'son-galerie.m4a',6:'son-tulum.m4a'};
 const loopSeconds={7:24,8:24,9:24,10:24,0:18,1:19,2:20,5:18,6:16};
 let ac, master, scene=-1, enabled=false, ducked=false, live=null, loading=new Map(), readyAudio=[];
 // Music and environmental loops are mixed independently.
 const scores={0:'toits',1:'cenote',2:'jungle',5:'cenote',6:'cote',7:'jungle',8:'lagune',9:'cenote',10:'brume',11:'toits',12:'rapides'};
 for(const name of Object.values(scores))files[name]='musique-'+name+'.m4a';
 // A second drum track starts on the same downbeat as the regional theme.
 let tension=0;
 function intensity(value){
  const v=Math.max(0,Math.min(1,value));
  if(Math.abs(v-tension)<.03&&v!==0||v===tension)return;
  tension=v;
  if(music?.drums)glide(music.drums.gain.gain,ducked?0:v*.48,.24);
 }
 function percussion(name){
  const bpm={rapides:150,jungle:96,cote:108,brume:80}[name];
  if(!bpm)return null;
  const size=Math.round(ac.sampleRate*240/bpm),buffer=ac.createBuffer(1,size,ac.sampleRate),data=buffer.getChannelData(0);
  for(let j=0;j<16;j++){
   const start=Math.floor(j*size/16);
   for(let i=0;i<ac.sampleRate*.18;i++){
    const t=i/ac.sampleRate;
    const bass=j%4===0||j===11?.62*Math.sin(Math.PI*2*(108*t+1.6*(1-Math.exp(-t*40))))*Math.exp(-20*t):0;
    const wood=j%4===2?.32*Math.sin(2*Math.PI*340*t)*Math.exp(-36*t):0;
    data[(start+i)%size]+=bass+wood+(Math.random()-.5)*.16*Math.exp(-t*68);
   }
  }
  const source=ac.createBufferSource(),gain=ac.createGain();
  source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(master);
  gain.gain.value=ducked?0:tension*.48;
  source.onended=()=>{source.disconnect();gain.disconnect()};
  return {source,gain}
 }
 let music=null;
 function musicLevel(){return ducked?.14:scene===11?.44:scene===12?.64:.58}
 function score(index){
  const name=scores[index];
  if(music&&music.name===name){glide(music.gain.gain,musicLevel());return}
  if(music){fadeOut(music.drums);fadeOut(music);music=null}
  const buffer=readyAudio[name];
  if(!name||!buffer)return;
  const source=ac.createBufferSource(),gain=ac.createGain();
  source.buffer=buffer;source.loop=true;gain.gain.value=0;
  source.connect(gain);gain.connect(master);
  source.onended=()=>{source.disconnect();gain.disconnect()};
  const drums=percussion(name),when=ac.currentTime+.025;music={name,source,gain,drums};source.start(when);drums?.source.start(when);glide(gain.gain,musicLevel(),.10);
 }
 function status(){
  const button=document.querySelector('#mute');if(!button)return;
  const ok=enabled&&ac?.state==='running';
  const label=ok?'Couper le son':enabled?'Relancer le son':'Activer le son';
  button.textContent=ok?'♫ Son':enabled?'↻ Son':'Son off';
  button.setAttribute('aria-pressed',String(!!ok));button.setAttribute('aria-label',label);button.title=label;
 }
 function gesture(e){
  if(e.target?.closest?.('#mute')||document.hidden)return;
  if(enabled){
   // A closed context cannot resume. Recreate it inside a user gesture.
   if(!ac||ac.state==='closed')toggle(true);
   else if(ac.state!=='running')wake();
   return;
  }
  if(sound)toggle(true);
 }
 for(const evt of ['touchend','click','keydown','pointerup'])document.addEventListener(evt,gesture,{capture:true,passive:true});
 window.addEventListener('pageshow',wake);
 window.addEventListener('focus',wake);
 function effect(type){
  if(!enabled||ac?.state!=='running'||document.hidden)return;
  const [start,end,len,amp]={
   stroke:[620,2400,.24,.14],boost:[390,4100,.46,.115],rock:[1900,210,.32,.28],
   jump:[1200,260,.64,.12],land:[3200,510,.54,.27]
  }[type];
  const t=ac.currentTime,n=Math.ceil(ac.sampleRate*len);
  const buffer=ac.createBuffer(1,n,ac.sampleRate),samples=buffer.getChannelData(0);
  for(let i=0;i<n;i++)samples[i]=Math.random()*2-1;
  const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  source.buffer=buffer;filter.type='lowpass';filter.frequency.setValueAtTime(start,t);
  filter.frequency.exponentialRampToValueAtTime(end,t+len);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(amp,t+.027);
  gain.gain.exponentialRampToValueAtTime(.001,t+len);
  source.connect(filter);filter.connect(gain);gain.connect(master);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};source.start();
  if(type==='rock'||type==='land')tone(type==='rock'?235:310,.2,'triangle',.11);
  if(type==='jump')[392,494,587,784].forEach((f,i)=>tone(f,.28,'sine',.085,i*.065));
 }
 function bedLevel(index){return (index>=7?.74:index===6?.69:index===5?.77:[.84,.77,.71][index])*(ducked?.31:1)}
 function glide(param,value,tau=.10){
  const t=ac.currentTime;
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
  else {const v=param.value;param.cancelScheduledValues(t);param.setValueAtTime(v,t)}
  param.setTargetAtTime(value,t,tau);
 }
 function decode(buffer){
  return new Promise((resolve,reject)=>{
   const p=ac.decodeAudioData(buffer,resolve,reject);
   if(p?.then)p.then(resolve,reject);
  });
 }
 // Decode only audio for the current region, and the splash when entering Zací.
 function preload(index){
  if(!files[index]||readyAudio[index]||loading.has(index))return;
  const task=(async()=>{
   try{
    const r=await fetch('./'+files[index]);
    if(!r.ok)throw Error('Missing local audio');
    readyAudio[index]=await decode(await r.arrayBuffer());
    refresh();
   }catch{/* Play remains available with game tones and the visible wing cue. */}
   finally{loading.delete(index)}
  })();
  loading.set(index,task);
 }
 function preloadScene(){
  if(!enabled||!ac||document.hidden||scene<0)return;
  preload(scores[scene]);preload(scene===12?8:scene);if(scene===1)preload(4);
 }
 function fadeOut(voice){
  if(!voice)return;
  glide(voice.gain.gain,0,.12);
  voice.source.stop(ac.currentTime+.55);
 }
 function refresh(){
  status();if(!ac)return;
  const current=enabled&&!document.hidden&&scene>=0&&ac.state==='running'?scene:-1;
  score(current);const want=current===12?8:current;
  if(live?.scene===want)return;
  if(live){fadeOut(live);live=null}
  const buffer=readyAudio[want];
  if(!buffer)return;
  const source=ac.createBufferSource(), gain=ac.createGain();
  source.buffer=buffer;source.loop=true;
  source.loopEnd=Math.min(buffer.duration,loopSeconds[want]);
  gain.gain.value=0;
  source.connect(gain);gain.connect(master);
  source.onended=()=>{source.disconnect();gain.disconnect()};
  live={source,gain,scene:want};
  source.start();glide(gain.gain,bedLevel(want),.20);
 }
 function wake(){
  if(!enabled||!ac||document.hidden)return;
  if(ac.state==='closed'){status();return}
  preloadScene();
  if(ac.state==='running'){refresh();return}
  // Safari can reject a resume during an interruption. Keep the next gesture eligible.
  try{ac.resume().then(refresh).catch(status)}catch{status()}
 }
 function toggle(on){
  enabled=on;if(!on)rush(0);
  if(!on){if(master)glide(master.gain,0,.018);refresh();return Promise.resolve()}
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C){status();return Promise.resolve()}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}

  try{
   if(!ac||ac.state==="closed"){
    // Sources and gains belong to their original context. Decoded buffers are reusable.
    live=music=foam=null;
    ac=new C();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
    ac.onstatechange=()=>{
     if(ac.state!=='running')rush(0);
     refresh();
    };
   }
   status();glide(master.gain,.94,.025);
   if(ac.state!=='running'){
    const unlock=ac.createBufferSource();unlock.buffer=ac.createBuffer(1,1,ac.sampleRate);
    unlock.connect(master);unlock.onended=()=>unlock.disconnect();unlock.start();
   }
   // Resume is called directly within the press on the Son button, including Safari.
   const act=ac.state==='running'?Promise.resolve():ac.resume();
   preloadScene();return act.then(refresh).catch(()=>{});
  }catch{return Promise.resolve()}
 }
 let foam=null;
 function rush(speed,air=false){
  if(!speed||(scene!==8&&scene!==12)||!enabled||document.hidden||ac?.state!=='running'){
   if(foam){fadeOut(foam);foam=null}
   return
  }
  if(!foam){
   const buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   source.buffer=buffer;source.loop=true;filter.type='lowpass';gain.gain.value=0;
   source.connect(filter);filter.connect(gain);gain.connect(master);source.start();
   source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
   foam={source,filter,gain};
  }
  glide(foam.filter.frequency,air?330:390+speed*2050);
  glide(foam.gain.gain,air?.033:.022+.085*speed)
 }
 function setScene(index){intensity(0);rush(0);scene=index;refresh();wake()}
 function duck(on){
  if(ducked===on)return;ducked=on;
  if(music?.drums)glide(music.drums.gain.gain,on?0:tension*.48);
  if(music)glide(music.gain.gain,musicLevel());
  if(live)glide(live.gain.gain,bedLevel(live.scene),.18);
 }
 function tone(freq,len=.13,kind='triangle',vol=.12,delay=0){
  if(!enabled||ac?.state!=='running'||document.hidden)return;
  const t=ac.currentTime+delay, osc=ac.createOscillator(), gain=ac.createGain();
  osc.type=kind;osc.frequency.value=freq;
  gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.001,t+len);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+len);
  osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }
 function splash(pan,force){
  if(!enabled||scene!==1||document.hidden||ac?.state!=='running')return;
  if(!readyAudio[4]){tone(138,.16,'sine',.055);return}
  const source=ac.createBufferSource(), gain=ac.createGain(), stereo=ac.createStereoPanner?.();
  source.buffer=readyAudio[4];source.playbackRate.value=.99+(1-force)*.13;
  gain.gain.value=.59+force*.30;
  source.connect(gain);gain.connect(stereo||master);
  if(stereo){stereo.pan.value=pan;stereo.connect(master)}
  source.start();
  source.onended=()=>{source.disconnect();gain.disconnect();stereo?.disconnect()};
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){rush(0);refresh()}else wake()});
 let testRun=0;
 function diagnostic(){
  const report=document.querySelector('#audioReport'),test=++testRun;
  report.hidden=false;report.textContent='Écoute les trois notes, puis la musique…';
  sound=true;mietteSave.setItem('audio-preference','on');
  const stalled=setTimeout(()=>{
   if(test===testRun)report.textContent='Son suspendu. Touche à nouveau « Tester le son » dans Safari.';
  },3600);
  toggle(true).then(async()=>{
   if(test!==testRun)return;
   if(ac?.state!=='running'){
    clearTimeout(stalled);report.textContent='Audio indisponible. Relance le test dans Safari.';return
   }
   [392,494,587].forEach((f,i)=>tone(f,.36,'sine',.18,i*.23));
   const name=scores[scene];
   if(name)await loading.get(name);
   if(test!==testRun)return;
   clearTimeout(stalled);
   const started=ac.currentTime;
   setTimeout(()=>{
    if(test!==testRun||mode!=='chapters')return;
    if(!enabled){report.textContent='Son coupé.';return}
    const ok=ac.state==='running'&&ac.currentTime>started;
    report.textContent=!ok?'Lecture suspendue. Relance le test.':!music?'Tonalités lancées, musique indisponible. Vérifie la connexion et réessaie.':'Trois notes lancées et musique chargée. Rien entendu ? Vérifie le volume multimédia et la sortie Bluetooth.';
   },950);
  }).catch(()=>{clearTimeout(stalled);report.textContent='Lecture impossible. Touche « Tester le son » pour réessayer.'});
 }
 return {diagnostic,intensity,toggle,setScene,duck,tone,splash,rush,effect,running:()=>enabled&&ac?.state==="running"};
})();
