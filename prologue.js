'use strict';
// The same actors and sound controls as the playable chapter, with timed,
// noninteractive shots. No game state is changed until the player starts.
window.miettePrologue=(()=>{
 const key='miette-prologue-v1-seen', voiceKey='miette-prologue-voice-v1';
 const duration=18, movieEnd=29.35, rhythm=[0,2.38,4.20,9.42,11.22,14.18,15.82];
 const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;
 const aube=artAsset('chichen-aube.webp');
 let run=null, remembered=false;
 const beats=[
  [0,'Camille','Le mur est gris sur la photo !'],
  [5.35,'Clara','Regarde, le vrai mur aussi !'],
  [8.10,'Le Collectionneur','Je vole les couleurs. À l’aube, la dernière photo de la pyramide…'],
  [20.08,'Camille','Miette a volé notre plan !'],
  [21.72,'Inès','Je suis son apprentie. Ce plan est pour lui !'],
  [24,'Clara','La grille ! Par les toits !'],
  [25.37,'Camille','Reprenons le plan. Sans lui, pas de pyramide !']
 ];
 // Prefer a dedicated voice; use a different delivery if the device has a smaller cast.
 const castVoices={
  Camille:{key:'camille',names:['pierre','lucien','jerome','remi','remy','thomas','nicolas','adrien','antoine'],rate:1.10,pitch:1.17},
  Clara:{key:'clara',names:['eloise','lea','emma','cerise','denise','julie','amelie'],rate:1.10,pitch:1.20},
  Inès:{key:'ines',names:['ines','audrey','aude','vivienne','celeste','chloe','virginie','aurelie','marie','brigette','sylvie'],rate:1.07,pitch:1.00},
  'Le Collectionneur':{key:'collectionneur',names:['claude','daniel','arnaud','alain','henri','yves','paul','gilles','maurice'],rate:.99,pitch:.81}
 };
 const sameRegister={Camille:'Le Collectionneur',Clara:'Inès','Inès':'Clara','Le Collectionneur':'Camille'};
 const reducedCast={
  Camille:{pitch:1.19,rate:1.12},Clara:{pitch:1.25,rate:1.14},
  'Inès':{pitch:.98,rate:1.06},'Le Collectionneur':{pitch:.75,rate:1.02}
 };
 const normalizeVoice=value=>(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const naturalVoice=v=>/premium|enhanced|ameliore|natural|siri|neural|multilingual/.test(normalizeVoice((v.name||'')+' '+(v.voiceURI||'')));
 function getVoices(){try{return (synth?.getVoices?.()||[]).filter(v=>/^fr(?:-|_|$)/i.test(v.lang))}catch{return []}}
 function roleVoice(profile,list){
  const ranked=list.map(v=>{
   const title=' '+normalizeVoice((v.name||'')+' '+(v.voiceURI||'')).replace(/[^a-z0-9]+/g,' ')+' ';
   const rank=profile.names.findIndex(n=>title.includes(' '+n+' ')||title.includes(' '+n+'neural ')||title.includes(' '+n+'multilingualneural '));
   return {v,rank,score:(naturalVoice(v)?100:0)+(/^fr[-_]FR/i.test(v.lang)?8:0)+(v.localService?3:0)-rank};
  }).filter(a=>a.rank>=0);
  return ranked.sort((a,b)=>b.score-a.score)[0]?.v;
 }
 function chooseVoice(speaker,list){
  const companion=sameRegister[speaker],own=roleVoice(castVoices[speaker],list);
  if(own)return {voice:own,substitute:false};
  const match=roleVoice(castVoices[companion],list);
  const generic=list.find(v=>v.default)||list.find(v=>naturalVoice(v)&&v.localService)||list[0];
  return {voice:match||generic,substitute:true};
 }
 const canSpeak=()=>Boolean(synth&&Utterance);
 getVoices();
 function heard(){try{return remembered||mietteSave.getItem(key)==='1'}catch{return remembered}}
 function prefersVoice(){try{return mietteSave.getItem(voiceKey)!=='0'}catch{return true}}
 function voiceStatus(s=''){
  const el=$('#prologueVoiceStatus');el.textContent=s;el.hidden=!s;
 }
 function voiceButton(){
  const b=$('#prologueVoice');
  b.disabled=!canSpeak();b.setAttribute('aria-pressed',String(Boolean(run.voice&&!b.disabled)));
  b.textContent=b.disabled?'Sous-titres seuls':run.voice?'Voix activées':'Voix coupées';
 }
 function stopVoice(){
  if(!run?.utterance)return;
  run.utterance=null;
  try{synth.cancel()}catch{}
  window.mietteAudio?.duck?.(false);
 }
 function say(index){
  if(!run||!canSpeak()||!run.voice||run.paused||document.hidden)return;
  stopVoice();
  const [,speaker,text]=beats[index],session=run;
  const {voice,substitute}=chooseVoice(speaker,getVoices());
  const end=rhythm[index+1]??duration;
  function speak(selected,delivery,canRetry){
   if(run!==session||end-run.time<.90)return;
   const utterance=new Utterance(text);
   if(selected)utterance.voice=selected;
   utterance.lang=selected?.lang||'fr-FR';
   utterance.rate=delivery.rate;utterance.pitch=delivery.pitch;utterance.volume=1;
   session.utterance=utterance;voiceStatus();
   const valid=()=>run===session&&session.utterance===utterance;
   const finish=()=>{
    if(!valid())return;session.utterance=null;window.mietteAudio?.duck?.(false);
   };
   const failed=()=>{
    if(!valid())return;
    finish();
    if(canRetry&&end-session.time>=.90)speak(null,reducedCast[speaker],false);
    else voiceStatus('Voix indisponible · sous-titres seuls');
   };
   utterance.onstart=()=>{if(valid())window.mietteAudio?.duck?.(true)};
   utterance.onend=finish;utterance.onerror=failed;
   try{if(synth.paused)synth.resume();synth.speak(utterance)}catch{failed()}
  }
  speak(voice,substitute?reducedCast[speaker]:castVoices[speaker],Boolean(voice));
 }
 function enter(h,replay){
  level=0;run={time:0,last:-1,h,replay,ready:false,paused:false,voice:prefersVoice(),utterance:null,fx:0};display('prologue');
  $('#prologueSkip').textContent=replay?'Fermer le prologue':'Passer l’intro';
  $('#prologuePause').textContent='Pause';$('#prologuePause').disabled=false;
  $('#prologueProgress').style.transform='scaleX(0)';
  voiceButton();voiceStatus(run.voice&&!canSpeak()?'Voix indisponible · sous-titres seuls':'');
  $('#scene').setAttribute('aria-label','Prologue du chapitre 1, Les couleurs volées');
  window.mietteAudio?.setScene(0);
  caption();paint(0);
 }
 function leave(){
  if(!run)return;
  const {h,replay}=run;stopVoice();run=null;
  $('#scene').setAttribute('aria-label','Les toits de Valladolid');
  if(replay){menu();return}
  remembered=true;try{mietteSave.setItem(key,'1')}catch{}
  start(h);
 }
 function select(h){if(heard())start(h);else enter(h,false)}
 $('#prologueReplay').onclick=()=>enter(hero,true);
 $('#prologueSkip').onclick=leave;
 $('#prologueVoice').onclick=()=>{
  if(!run||!canSpeak()||run.ready)return;
  run.voice=!run.voice;try{mietteSave.setItem(voiceKey,run.voice?'1':'0')}catch{}
  voiceButton();voiceStatus();
  if(run.voice)say(Math.max(0,run.last));else stopVoice();
 };
 $('#prologuePause').onclick=()=>{
  if(!run||run.ready)return;
  run.paused=!run.paused;
  $('#prologuePause').textContent=run.paused?'Reprendre':'Pause';
  if(run.paused)stopVoice();else if(run.voice)say(Math.max(0,run.last));
 };
 document.addEventListener('visibilitychange',()=>{
  if(!run||mode!=='prologue'||run.ready)return;
  if(document.hidden&& !run.paused){run.paused=true;$('#prologuePause').textContent='Reprendre';stopVoice()}
 });
 document.addEventListener('keydown',e=>{if(e.code==='Escape'&&mode==='prologue'){e.preventDefault();leave()}});
 function caption(){
  const t=run.time;
  let i=beats.length-1;while(i>0&&t<rhythm[i])i--;
  if(i===run.last)return;
  run.last=i;
  const beat=beats[i];
  $('#prologueSpeaker').textContent=beat[1];$('#prologueLine').textContent=beat[2];$('#prologue').dataset.speaker=castVoices[beat[1]].key;
  if(run.voice)say(i);
  if(i===0){playTone(659,.10,'triangle',.056,.54);playTone(392,.18,'sine',.037,.61)}
  if(i===1)[330,248,166].forEach((v,j)=>playTone(v,.38,'sine',.058,j*.12));
  if(i===2)playTone(117,.82,'triangle',.049);
 }
 function frame(dt){
  if(!run)return;
  // The cut never waits for a device voice. If a voice overruns, the next shot still starts on time.
  if(!document.hidden&&!run.paused&&!run.ready)run.time=Math.min(duration,run.time+dt);
  caption();
  const index=Math.max(0,run.last),end=rhythm[index+1]??duration;
  const movieTime=lerp(beats[index][0],beats[index+1]?.[0]??movieEnd,clip((run.time-rhythm[index])/(end-rhythm[index]),0,1));
  if(!run.paused&&!document.hidden){
   if(movieTime>19.90&&!(run.fx&1)){run.fx|=1;playTone(784,.14,'triangle',.072)}
   if(movieTime>23.33&&!(run.fx&2)){run.fx|=2;playTone(520,.15,'triangle',.068);playTone(165,.32,'triangle',.11,.26);playTone(94,.44,'triangle',.085,.27)}
  }
  paint(movieTime);
  $('#prologueProgress').style.transform='scaleX('+run.time/duration+')';
  if(!run.ready&&run.time>=duration){
   if(!run.replay){leave();return}
   stopVoice();run.ready=true;$('#prologuePause').disabled=true;$('#prologueVoice').disabled=true;$('#prologueSkip').textContent='Revenir à l’accueil';
  }
 }
 function grade(a,b,t){return blend(a,b,clip(t,0,1))}
 function gradient(x,y,u,v,stops){
  const k=g.createLinearGradient(x,y,u,v);for(const [a,b] of stops)k.addColorStop(a,b);return k;
 }
 function oval(x,y,rx,ry,c){g.save();g.translate(x,y);g.scale(rx,ry);dot(0,0,1,c);g.restore()}
 function frameText(text,x,y,font,ink,align='left'){
  g.save();g.textAlign=align;g.textBaseline='middle';g.font=font;g.fillStyle=ink;g.fillText(text,x,y);g.restore();
 }
 function dust(t,n=23,max=H){
  for(let i=0;i<n;i++){
   const k=i*91+26,a=rand(k),b=rand(k+5),x=(W*a+(motionOff?0:t*(1+b*4)))%W,y=(b*max+(motionOff?0:Math.sin(t*.8+i)*9));
   dot(x,y,.5+(i%3)*.51,i%4?'#ffe5ac77':'#fdb991ac');
  }
 }
 function vignette(){
  box(0,0,W,H,gradient(0,0,0,H,[[0,'#1c172b35'],[.52,'#26172a00'],[1,'#291c3b64']]));
  const bg=gradient(0,0,W,0,[[0,'#261d3190'],[.19,'#2d1f3a00'],[.82,'#261d3100'],[1,'#271b398c']]);
  box(0,0,W,H,bg);
 }
 function char(id,x,y,k,pose=0,face=1,t=0){
  oval(x,y-2,27*k,5.6*k,'#4433476d');
  if(hasArt(idleArt)){
   const sc=k*(id?.87:1),sw=112,sh=128;
   g.save();g.translate(x,y);g.scale(face,1);g.rotate(motionOff?0:Math.sin(t*2.35+id)*.012);
   g.drawImage(idleArt,pose*sw,id*sh,sw,sh,-55*sc,-119*sc,110*sc,119*sc);g.restore();
  }else{
   shape([[x-18*k,y-2],[x-19*k,y-54*k],[x+19*k,y-54*k],[x+17*k,y-2]],id?'#eabb50':'#367f77');
   dot(x,y-70*k,17*k,'#ecc099');dot(x,y-84*k,15*k,'#5e3d40');
  }
 }
 function camera(x,y,k,r=0,dark=false){
  g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);
  shape([[-22,12],[-22,-10],[-16,-16],[-7,-16],[-3,-21],[13,-20],[17,-14],[24,-13],[24,12]],'#463449');
  shape([[-22,-10],[-16,-16],[-7,-16],[17,-14],[24,-13],[19,-8]],'#aa817e');
  box(-20,-8,40,17,dark?'#6c596b':'#544253');box(-17,-9,10,5,'#bb9e81');
  dot(4,0,12,'#312539');dot(4,0,9,'#b49788');dot(4,0,6,'#465263');dot(1,-2,2.4,'#e1ead2');
  g.restore();
 }
 function palm(x,y,k,shade,dir=1){
  g.save();g.translate(x,y);g.scale(k*dir,k);
  shape([[-6,0],[-3,-59],[4,-116],[10,-158],[16,-158],[13,-113],[10,-62],[8,0]],shade);
  for(let i=0;i<8;i++){
   const a=i/7,dx=(a-.51)*199,dy=-153+Math.abs(a-.49)*71;
   shape([[11,-153],[dx*.30,-174+Math.abs(a-.5)*16],[dx*.75,-165+Math.abs(a-.5)*32],[dx,dy],[dx*.63,dy-8],[dx*.62,dy+5],[dx*.53,dy-8],[dx*.36,dy-11],[11,-148]],shade);
  }
  g.restore();
 }
 function architecture(x,y,w,h,body,shade,trim,door=false){
  box(x,y,w,h,body);
  shape([[x,y],[x+w,y],[x+w+26,y-25],[x+26,y-25]],grade(body,'#ffe1ac',.26));
  shape([[x+w,y],[x+w+26,y-25],[x+w+26,y+h-16],[x+w,y+h]],shade);
  box(x,y+h-25,w,25,shade);box(x,y+21,w,8,trim);box(x,y+32,w,2,shade);
  const a=x+w*.50;
  if(door){
   box(a-31,y+h-139,62,132,trim);box(a-25,y+h-131,50,123,shade);
   box(a-20,y+h-121,40,114,'#49324a');ln(a,y+h-120,a,y+h-12,'#967666',1.45);
  }else{
   box(a-28,y+58,56,81,trim);box(a-23,y+63,46,71,'#614a62');
   for(let i=0;i<4;i++)ln(a-20+i*13,y+64,a-20+i*13,y+131,shade,2);
  }
 }
 function sidewalk(){
  box(0,413,W,H-413,gradient(0,410,0,H,[[0,'#aa7e7b'],[.37,'#856579'],[1,'#5d485f']]));
  for(let i=0;i<7;i++){
   const y=417+i*i*3;if(y>H)break;
   ln(0,y,W,y,'#523d58a8',1);
   for(let j=0;j<20;j++){const x=j*56+(i%2)*18;
    ln(x,y,x+(x-480)*.026,y+(i+1)*5,'#b78d873d',1.1);}
  }
 }
 function facade(x,y,w,h,gray=0){
  const m=c=>grade(c,'#77747a',gray*.96);
  box(x,y,w,h,gradient(x,y,x+w,y+h,[[0,m('#f5b5a7')],[.52,m('#db858f')],[1,m('#bb6878')]]));
  shape([[x+w,y],[x+w+28,y-28],[x+w+28,y+h-16],[x+w,y+h]],m('#9e5e75'));
  box(x-6,y+14,w+11,8,m('#fbc7a2'));box(x-4,y+29,w+8,4,m('#9d5773'));
  box(x,y+h-28,w,28,m('#ae6277'));box(x,y+h-31,w,4,m('#ec9a93'));
  for(let i=0;i<6;i++)ln(x,y+48+i*26,x+w,y+48+i*26,m('#e5a89e')+'44',.9);
  for(let i=0;i<95;i++){
   const u=rand(i*89+7)*w,v=rand(i*31+21)*h;
   if(i%3)box(x+u,y+v,1.3+rand(i*7)*4,1.0,m('#ffe3b4')+'34');
   else ln(x+u,y+v,x+u+7,y+v+.85,m('#7e4f6b')+'34',.86);
  }
  for(const s of [.19,.76]){
   const u=x+w*s,v=y+h*.43,win=w*.119,hi=h*.32;
   box(u-win*.55,v-hi*.42,win*1.1,hi,m('#f2c99e'));
   box(u-win*.46,v-hi*.34,win*.92,hi*.80,m('#af6f76'));
   box(u-win*.37,v-hi*.27,win*.74,hi*.67,m('#5d4b68'));
   box(u-win*.31,v-hi*.20,win*.62,hi*.28,m('#d8ad92'));
   for(let j=0;j<5;j++)ln(u-win*.33+win*j*.164,v-hi*.2,u-win*.33+win*j*.164,v+hi*.33,m('#584658'),1.85);
   box(u-win*.61,v+hi*.55,win*1.22,5,m('#f8c393'));
   box(u-win*.34,v+hi*.57,win*.68,9,m('#695677'));
   for(let j=0;j<8;j++){
    const f=j/7,z=u-win*.29+f*win*.58;
    shape([[z,v+hi*.57],[z+4,v+hi*.19],[z+10,v+hi*.26],[z+9,v+hi*.56]],m(j%2?'#91a36c':'#6e966f'));
    if(j%2)dot(z+6,v+hi*.24,3.2,m('#ffe3ae'));
   }
  }
  const u=x+w*.47,top=y+h*.29,end=y+h-7;
  shape([[u-53,end],[u-53,top+36],[u-47,top+16],[u-29,top+1],[u,top-5],[u+29,top+1],[u+47,top+16],[u+53,top+36],[u+53,end]],m('#ffe0af'));
  shape([[u-44,end],[u-44,top+36],[u-37,top+19],[u-22,top+8],[u,top+5],[u+22,top+8],[u+38,top+18],[u+44,top+36],[u+44,end]],m('#664961'));
  box(u-35,top+48,70,end-top-48,m('#785267'));box(u-32,top+51,29,end-top-55,m('#9e7080'));
  ln(u,top+49,u,end,m('#e2b194'),1.26);dot(u+12,top+h*.39,2.55,m('#efd79f'));
  for(let j=0;j<5;j++)ln(u-31,top+61+j*12,u-5,top+61+j*12,m('#f0b68a')+'59',.9);
  box(u-56,end-3,112,7,m('#c69381'));
 }
 function streetBack(t,flair=0){
  box(0,0,W,H,gradient(0,0,0,H,[[0,'#705584'],[.32,'#d98799'],[.70,'#f3ba9b'],[1,'#604966']]));
  if(hasArt(vistaArt)){g.save();g.globalAlpha=.63;g.drawImage(vistaArt,0,-8,W,392);g.restore()}
  else oval(790,121,64,64,'#ffd3a37b');
  const a=flair*.78,c=v=>grade(v,'#777583',a);
  architecture(-29,175,234,240,c('#7fa69e'),c('#4e7482'),c('#c6c6a9'),true);
  architecture(752,205,233,212,c('#d39b69'),c('#a77367'),c('#ead49d'),true);
  sidewalk();
  for(let i=0;i<13;i++){
   const t=i/12,x=17+t*932,y=143+Math.sin(Math.PI*t)*35+i*2.8;
   if(i)ln(17+(i-1)/12*932,143+Math.sin(Math.PI*(i-1)/12)*35+(i-1)*2.8,x,y,'#5d415984',1.1);
   const w=10+rand(i*65+3)*11;
   shape([[x,y],[x+w,y+1],[x+w*.43,y+13+rand(i*5)*5]],['#eb9079','#87bd9b','#fae096','#ae8db0'][i%4]);
  }
 }
 function framedPhoto(t,amount){
  const f=smooth((t-2.12)/.74)*(1-smooth((t-6.47)/.84));if(f<=.001)return;
  const x=lerp(782,735,f),y=lerp(340,222,f),k=.88+.16*f;
  g.save();g.globalAlpha*=f;g.translate(x,y);g.scale(k,k);g.rotate(-.048);
  shape([[-167,-87],[149,-87],[172,-67],[172,83],[154,96],[-158,96],[-174,83],[-174,-69]],'#261c33ec');
  shape([[-166,-79],[149,-79],[163,-64],[163,75],[151,87],[-156,87],[-165,77]],'#5c4a60');
  box(-144,-65,252,131,'#1b2435');box(-139,-60,242,121,'#584c63');
  g.save();g.beginPath();g.rect(-136,-57,236,116);g.clip();
  g.translate(-125,-48);g.scale(.49,.47);facade(0,0,435,227,1);
  // Only the wall in the viewfinder is grey, Clara still wears her yellow shirt.
  char(1,273,228,1.02,0,1,0);g.restore();
  for(const [u,v] of [[-126,-47],[89,-47],[-126,49],[89,49]]){
   const d=u>0?-1:1,e=v>0?-1:1;ln(u,v,u+d*11,v,'#fff6d8',1.28);ln(u,v,u,v+e*7,'#fff6d8',1.28);
  }
  dot(135,-16,11,'#44394d');dot(135,-16,6,'#ab8390');box(127,10,14,25,'#4e4257');
  frameText('VUE DE L’APPAREIL',-130,76,'800 9px ui-monospace, monospace','#ffe9b6');
  g.restore();
 }
 function street(t){
  streetBack(t,smooth((t-6.46)/1.52));
  const x=215,y=143,w=530,h=273,fade=smooth((t-5.45)/1.44);
  facade(x,y,w,h,0);
  if(fade>0){
   const cutoff=x+(w+42)*fade;
   g.save();g.beginPath();g.rect(x-7,y-31,Math.max(1,cutoff-x+7),h+40);g.clip();facade(x,y,w,h,1);g.restore();
   if(fade<.997){
    const glow=gradient(cutoff-22,0,cutoff+23,0,[[0,'#fcd39c00'],[.50,'#ffd5a9a8'],[1,'#ffb09900']]);
    box(cutoff-22,y+6,45,h-13,glow);
   }
  }
  for(const [j,u,v,k] of [[0,187,438,71],[1,782,450,69],[6,112,452,61],[2,899,469,45]])sceneProp(j,u,v,k,u);
  const raise=smooth((t-1.11)/.66)*(1-smooth((t-6.46)/.67));
  const k=1.34+.05*smooth(t/7.9);
  char(1,517,420,k,0,1,t);
  char(0,327,437,k,1,1,t);
  const hand=[353+raise*13,381-raise*37],cx=hand[0]+5,cy=hand[1]-3;
  if(raise>.12){
   ln(344,381,hand[0]-7,hand[1]+8,'#a96352',8.5);
   ln(344,379,hand[0]-6,hand[1]+7,'#e5ad87',5.9);
   dot(hand[0]-5,hand[1]+5,3.8,'#e1ac88');
  }
  camera(cx,cy,.57,-raise*.14);
  if(!motionOff&&t>1.92&&t<2.22){
   const a=(1-smooth((t-1.92)/.30))*.58;dot(377,335,15*a+4,'#fff2c7a8');
  }
  framedPhoto(t,fade);
  if(t>5.33&&!motionOff){
   g.save();g.globalAlpha=fade*(1-smooth((t-7.5)/.4));
   for(let i=0;i<21;i++){
    const r=rand(i*57+12),b=rand(i*181+20),k=clip((t-5.40-r*.74)/1.93,0,1);
    if(k){
     const x=lerp(238+r*464,925,k),y=lerp(189+b*174,176+b*57,k)-86*Math.sin(k*Math.PI);
     dot(x,y,1+r*2.2,['#ffb4a0','#dfa8c2','#f4dd8a'][i%3]);
    }
   }
   g.restore();
  }
  if(t<1.6){
   g.save();g.globalAlpha=1-smooth((t-.85)/.72);
   frameText('Les couleurs volées',480,74,'italic 41px Georgia, serif','#fff0ce','center');g.restore();
  }
 }
 function stampCard(w,h,color,title){
  box(-w*.5+4,-h*.5+5,w,h,'#261c33a5');box(-w*.5,-h*.5,w,h,'#ffedc5');
  box(-w*.46,-h*.43,w*.92,h*.72,color);
  if(title)frameText(title,-w*.44,h*.4,'800 '+Math.max(7,w*.082)+'px ui-monospace, monospace','#765970');
 }
 function projector(t){
  const x=630,y=326,k=1.38;
  g.save();g.translate(x,y);g.scale(k,k);
  box(-58,5,116,15,'#654457');box(-47,5,94,5,'#c38f75');
  shape([[-58,3],[-59,-63],[-37,-82],[35,-79],[59,-65],[58,4]],'#554251');
  shape([[-59,-63],[-37,-82],[35,-79],[59,-65],[44,-49],[-55,-52]],'#9a736f');
  shape([[-55,-50],[44,-51],[58,-64],[56,-5],[-55,2]],'#745164');
  box(-45,-43,86,36,'#332840');
  dot(15,-26,24,'#2c2338');dot(15,-26,20,'#b3937e');dot(15,-26,16,'#4b4d69');
  const pulse=motionOff?.8:.55+.36*Math.sin(t*4.2)**2;
  dot(15,-26,10,'#ffc990a0');dot(14,-28,5,'#ffe8b6');
  for(let i=0;i<4;i++){box(-37,-31+i*5,10,2,'#94737a');dot(48,-45+i*9,2.1,'#ffe2a3')}
  const p=smooth((t-10.0)/1.36),draw=gradient(0,0,0,72,[[0,'#a85e75'],[.49,'#ed9a92'],[1,'#efca98']]);
  if(p>.01){
   g.save();g.translate(-12,10+30*p);g.rotate(.15);g.scale(1,p);stampCard(48,43,draw,'01');
   g.save();g.beginPath();g.rect(-22,-18,44,31);g.clip();g.translate(-20,-14);g.scale(.098,.118);facade(0,0,411,222,1-p);g.restore();g.restore();
  }
  g.save();g.globalAlpha=pulse*.46;
  const a=gradient(18,0,146,0,[[0,'#ffd495dd'],[1,'#f3a4b200']]);
  shape([[23,-29],[148,-65],[145,-1],[23,-21]],a);g.restore();
  g.restore();
 }
 function collector(t){
  box(0,0,W,H,gradient(0,0,0,H,[[0,'#60405e'],[.44,'#764c6b'],[1,'#382b47']]));
  if(hasArt(vistaArt)){g.save();g.globalAlpha=.42;g.filter='saturate(.32)';g.drawImage(vistaArt,0,0,W,395);g.restore()}
  sidewalk();
  const x=269,y=120,w=532;
  shape([[x-29,y+26],[x+3,y],[x+w,y],[x+w+27,y+26]],'#ae746d');
  box(x,y+26,w,245,'#54405b');
  box(x+10,y+34,w-20,227,'#392b49');
  for(let i=0;i<17;i++){
   const a=x-17+i*33;
   shape([[a,y+16],[a+32,y+16],[a+35,y+49],[a+2,y+49]],i%2?'#d18d79':'#f1bd86');
   oval(a+18,y+47,16,6,i%2?'#d18d79':'#f1bd86');
  }
  for(const a of [x+3,x+w-9]){
   box(a,y+48,11,245,'#9b7972');ln(a+3,y+49,a+3,y+287,'#d0a683',1.45);
  }
  for(let j=0;j<3;j++){
   const v=y+97+j*46;
   box(x+38,v+24,w-72,6,'#83636b');
   for(let i=0;i<10;i++){
    const f=x+60+i*43;
    g.save();g.translate(f,v+11);g.rotate((rand(i+j*8)-.5)*.24);
    stampCard(27,32,['#826771','#6a7c7f','#c18777','#8da681'][(i+j*2)%4]);g.restore();
   }
  }
  const spot=gradient(0,208,0,468,[[0,'#ffc07718'],[.6,'#ffb7785c'],[1,'#ffc98300']]);
  shape([[480,204],[684,204],[803,469],[371,469]],spot);
  box(475,333,295,65,'#8e624f');box(473,332,305,10,'#d2a27b');
  for(let i=0;i<7;i++)ln(486,350+i*6,752,349+i*6,'#e1ab8059',1);
  if(!seriesCast(3,405,399,1.83,1))char(0,405,399,1.35,1,1,t);
  projector(t);
  if(!motionOff){
   const q=smooth((t-8.8)/.68)*(1-smooth((t-13.8)/.62));
   for(let i=0;i<26;i++){
    const a=rand(i*29+10),c=rand(i*79+50),progress=((t*.69+i*.114)%1+1)%1;
    dot(lerp(906+a*85,650,progress),lerp(185+c*120,292,progress)-Math.sin(progress*Math.PI)*29,(1+a*2.1)*q,['#ffda9d','#f69a9e','#bdcd9c'][i%3]);
   }
  }
  for(const [j,u,v,k] of [[6,252,432,41],[3,797,429,50],[2,189,439,60]])sceneProp(j,u,v,k,u);
 }
 function planPyramid(t){
  box(0,0,W,H,gradient(0,30,0,H,[[0,'#39304b'],[.43,'#775473'],[1,'#231d38']]));
  oval(491,244,354,222,'#d59b8541');
  g.save();g.translate(480,240);g.rotate(-.030+.035*smooth((t-14.68)/1.2));
  stampCard(505,276,'#b29187');
  g.save();g.beginPath();g.rect(-230,-118,461,190);g.clip();
  if(hasArt(aube))g.drawImage(aube,-231,-121,463,215);
  shape([[-234,79],[-137,43],[85,32],[245,64],[245,90],[-234,90]],'#6b866c');
  for(let i=0;i<8;i++){
   const w=119-i*12,y=73-i*15;
   shape([[-w+17,y],[w+17,y],[w+3,y-16],[-w+31,y-16]],i%2?'#d9b795':'#ecd3a9');
   ln(-w+31,y-16,w+3,y-16,'#ffecbe',1.6);
  }
  box(-2,-66,40,18,'#ecd3a9');box(7,-66,10,13,'#8e747a');
  shape([[-6,73],[41,73],[24,-38],[14,-38]],'#f7dfb4');
  for(let i=0;i<15;i++){const y=65-i*7,q=i/15;ln(lerp(-4,14,q),y,lerp(40,25,q),y,'#ad8d7b',1.08)}
  const drain=smooth((t-16.27)/1.62);
  if(drain>.01){
   g.save();g.globalCompositeOperation='color';
   const x=lerp(-234,224,drain),shade=gradient(x-83,0,x+24,0,[[0,'#77737cef'],[1,'#77737c00']]);
   box(-231,-119,463,198,shade);g.restore();
  }
  g.restore();
  frameText('CHICHÉN ITZÁ',-224,107,'800 18px ui-monospace, monospace','#69576c');
  frameText('DEMAIN · À L’AUBE',226,109,'800 12px ui-monospace, monospace','#8c5063','right');
  g.save();g.translate(114,-83);g.rotate(.10);g.globalAlpha=smooth((t-15.44)/.57);
  box(-111,-14,222,29,'#442736dc');frameText('DERNIÈRE PHOTO',0,1,'800 15px ui-monospace, monospace','#ffdc9c','center');g.restore();
  g.restore();
 }
 function routeCard(x,y,k=1,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
  stampCard(51,35,'#c7bd92');
  g.beginPath();g.rect(-22,-14,44,22);g.clip();
  shape([[-22,4],[-20,-1],[-13,-2],[-8,-10],[-3,-7],[5,-7],[10,-12],[21,-10],[22,6],[-22,6]],'#a2ab76');
  for(let i=0;i<5;i++){
   const x=-16+i*7,y=4-(i%2)*3;
   ln(x,y,x+7,y-3,'#ac615e',1.45);
  }
  shape([[7,2],[13,-6],[19,2]],'#60495c');
  box(11,-1,4,3,'#ffd57f');g.restore();
 }
 function workingBird(t,x,y,k,carrying=true,face=1){
  const w=86*k,h=90*k,phase=motionOff?0:Math.floor(t*13)%2;
  g.save();g.translate(x,y);g.scale(face,1);g.rotate(motionOff?0:.029*Math.sin(t*9));
  if(hasArt(castArt)){
   g.save();g.translate(-w*.5,-h*.52);g.scale(w/152,h/160);
   // Remove the atlas's prop; the map is an independent object with a visible pickup.
   g.beginPath();g.moveTo(0,0);g.lineTo(152,0);g.lineTo(152,97);
   g.lineTo(102,95);g.lineTo(88,92);g.lineTo(70,98);g.lineTo(61,101);
   g.lineTo(52,142);g.lineTo(0,142);g.closePath();g.clip();
   g.drawImage(castArt,phase*152,0,152,160,0,0,152,160);g.restore();
  }else{
   shape([[-34*k,-9*k],[0,-19*k],[36*k,-8*k],[22*k,3*k],[-29*k,9*k]],'#373043');
   dot(16*k,-10*k,4*k,'#ffe2a2');
  }
  if(carrying){
   routeCard(6*k,23*k,.73*k,.21);
   for(const z of [-3,1,6])ln(z*k,10*k,(z+2)*k,14*k,'#e1ba7d',1.45*k);
  }
  g.restore();
 }
 function streetGate(drop){
  const x=753,y=218,w=106,h=191;
  box(x-12,y-11,w+24,h+12,'#666271');
  box(x,y,w,h,'#332840');
  box(x+6,y+5,w-12,h-5,'#4b4358');
  for(let i=0;i<6;i++)ln(x+5,y+30+i*28,x+w-5,y+30+i*28,'#8073846e',1);
  shape([[x,y+h],[x+38,y+142],[x+w-31,y+142],[x+w,y+h]],'#8f7378');
  for(let q=0;q<5;q++)ln(x+6+q*7,y+h-q*9,x+w-6-q*7,y+h-q*9,'#b092847a',1.1);
  box(x-7,y+16,7,h-14,'#bd9b86');box(x+w,y+16,7,h-14,'#b39382');
  g.save();g.beginPath();g.rect(x,y,w,h+1);g.clip();
  const top=y-177+drop*177;
  for(let i=0;i<8;i++){
   const u=x+6+i*13;
   box(u,top,5,183,'#715367');box(u+1,top,1.3,178,'#dab089');
   shape([[u-1,top+179],[u+7,top+179],[u+3,top+187]],'#bc8a7a');
  }
  for(const d of [38,116,169]){box(x,top+d,w,6,'#a0827d');ln(x,top+d+1,x+w,top+d+1,'#e1ba91',1.0)}
  g.restore();
  box(x-16,y-13,w+31,17,'#967685');ln(x-16,y-10,x+w+15,y-10,'#b99b87',1.55);
 }
 function trap(t){
  streetBack(t,.82);
  facade(171,201,556,217,.78);
  architecture(713,157,191,256,'#949382','#617a7b','#c4bc9e',true);
  const reach=smooth((t-18.60)/1.31),taken=t>=19.91,escape=smooth((t-19.91)/2.82),pull=smooth((t-22.69)/.64),open=smooth((t-23.30)/.51);
  const pathOut=smooth((t-23.63)/1.63),x=taken?lerp(498,698,escape)+pull*10+pathOut*192:lerp(280,498,reach);
  const y=taken?lerp(296,260,escape)-45*Math.sin(Math.PI*escape)+14*pull-128*pathOut:lerp(239,296,reach);
  streetGate(open);
  for(let i=0;i<4;i++){
   const u=535+i*30,v=410-i*13;
   shape([[u-17,v],[u+110,v],[u+83,v+12],[u-22,v+12]],'#ac8b80');
   ln(u-17,v,u+110,v,'#efd2a7',1.6);
  }
  char(0,378,424,1.04,1,1,t);char(1,317,432,1.09,1,1,t);
  box(468,329,75,56,'#8c6561');box(463,325,85,9,'#b38b73');
  for(const u of [474,532])ln(u,335,u,382,'#634958',2);
  if(!taken){
   oval(503,323,38,10,'#f3d79263');routeCard(503,320,.94,-.23);
  }
  // The grip and the line to the gate stay visible throughout the shot.
  const spring=smooth((t-23.59)/.35),tug=pull*(1-spring);
  const hx=696+tug*17,hy=276+tug*29;
  const slack=13*(1-tug);
  g.beginPath();g.moveTo(804,205);g.lineTo(778,178);
  g.quadraticCurveTo(754,235+slack,hx,hy);g.lineWidth=2.8;g.strokeStyle=tug>.06?'#f2c385':'#bc9c87';g.stroke();
  dot(778,178,5.2,'#825665');dot(778,178,2.1,'#d7ad8a');
  box(hx-7,hy-3,13,7,'#a65362');ln(hx-6,hy-2,hx+4,hy-2,'#ffb090',1.1);
  if(pull>.02&&open<.99){
   g.save();g.globalAlpha=Math.sin(Math.PI*clip(pull*.62+.14,0,1));
   for(let i=0;i<8;i++){const a=i*Math.PI/4,r=13+open*18;dot(hx+Math.cos(a)*r,hy+Math.sin(a)*r,1.6,'#ffde9a')}
   g.restore();
  }
  if(open>.38){
   const f=(t-23.55)*1.5;
   if(!motionOff&&f>0&&f<1){
    g.save();g.globalAlpha=1-f;
    for(let i=0;i<13;i++)dot(763+i*7+(i%2?1:-1)*15*f,409-f*(9+rand(i*89)*25),1.2+rand(i*34)*3,'#efd2b4a1');
    g.restore();
   }
   if(t>24.02)frameText('RUE BARRÉE',806,433,'800 12px ui-monospace, monospace','#ffe9bd','center');
  }
  workingBird(t,x,y,1.37,taken);
  if(t>19.65&&t<21.55){
   const px=taken?clip(x,403,652):503,py=taken?y-54:265;
   g.save();g.globalAlpha=Math.min(smooth((t-19.65)/.25),1-smooth((t-21.28)/.27));
   box(px-119,py-19,238,37,'#253744ec');
   frameText('PLAN DE CHICHÉN ITZÁ',px,py-6,'800 11px ui-monospace, monospace','#fff0ba','center');
   frameText('PASSAGE AVANT L’AUBE',px,py+8,'800 9px ui-monospace, monospace','#acdcd0','center');g.restore();
  }
  const pace=q=>q<22.14?.39*smooth((q-20.34)/1.8):
   q<22.91?.39+.035*smooth((q-22.14)/.77):.425+.575*smooth((q-22.91)/1.97);
  const go=motionOff?.56:pace(t),u=lerp(531,711,go),ground=x=>414-smooth((x-521)/121)*42,v=ground(u);
  const speed=motionOff?0:clip((pace(t+.02)-pace(t-.02))*49,0,1.0);
  const look=-smooth((t-21.61)/.51)*(1-smooth((t-22.77)/.58));
  if(t>21.68){
   g.save();g.globalAlpha=smooth((t-21.68)/.31);
   if(!window.mietteInes?.draw(u,v,1.26-go*.12,1,{ground,look,t,pace:speed,phase:(u-531)/41,shadow:true}))seriesCast(2,u,v,1.26-go*.12,1);
   g.restore();
   if(t<23.51){
    g.save();g.globalAlpha=smooth((t-21.71)/.22)*(1-smooth((t-23.19)/.32));
    const tag=clip(u-42,165,804),top=v-142;
    box(tag-104,top-12,208,34,'#3b2b46ee');
    frameText('INÈS',tag,top-1,'800 12px ui-monospace, monospace','#ffdb95','center');
    frameText('RIVALE · APPRENTIE DU COLLECTIONNEUR',tag,top+12,'800 8px ui-monospace, monospace','#fff1d2','center');g.restore();
   }
  }
  sceneProp(3,108,436,61,81);sceneProp(2,909,447,42,31);
 }
 function rooftops(t){
  box(0,0,W,H,gradient(0,0,0,H,[[0,'#765083'],[.46,'#e9ad9e'],[1,'#604864']]));
  if(hasArt(vistaArt))g.drawImage(vistaArt,0,4,W,390);
  shape([[0,371],[299,335],[469,384],[396,473],[0,509]],'#a2666d');
  shape([[371,396],[708,333],[960,392],[960,540],[448,540]],'#b37d77');
  shape([[0,428],[323,384],[469,382],[395,477],[0,526]],'#bc7b76');
  for(let i=0;i<8;i++){
   const y=388+i*15,v=i*3;
   ln(v,y+29,359+v,y-15,'#6f4a61',1.22);
   for(let j=0;j<10;j++){const x=j*37+i%2*16;ln(x,y+29-x*.119,x+3,y+37-x*.119,'#f0aa8c91',1);}
  }
  const z=motionOff?.57:smooth((t-25.49)/3.75),u=lerp(614,865,z),v=lerp(272,218,z);
  palm(50,447,1.41,'#453751b2',1);palm(925,449,1.33,'#493753ae',-1);
  const ix=lerp(746,867,z),roof=x=>344+(x-746)*.1736;
  g.save();g.globalAlpha=.83;
  if(!window.mietteInes?.draw(ix,roof(ix),.87,1,{ground:roof,t,pace:motionOff?0:.53+.31*Math.sin(Math.PI*z),phase:(ix-746)/27.7,shadow:true}))seriesCast(2,ix,roof(ix),.87,1);
  g.restore();
  char(0,278,428,1.28,1,1,t);char(1,368,418,1.29,1,1,t);
  workingBird(t,u,v,1.15,true);
  g.save();g.globalAlpha=.92*smooth((t-25.61)/.68);
  box(306,70,348,33,'#2c233dea');frameText('AVANT L’AUBE · RÉCUPÉRER LE PLAN',480,87,'800 13px ui-monospace, monospace','#ffe2a6','center');g.restore();
  const trail=21+(motionOff?0:t*13%21);
  for(let i=0;i<5;i++){
   const x=u-i*39-trail,y=v+i*i*.74;
   dot(x,y,2.0-i*.22,'#ffda9fcf');
  }
 }
 function paint(t){
  if(t<8.05)street(t);
  else if(t<14.93)collector(t);
  else if(t<18.56)planPyramid(t);
  else if(t<25.34)trap(t);
  else rooftops(t);
  dust(t,23,414);vignette();
  if(!motionOff){
   const cuts=[8.05,14.93,18.56,25.34],edge=cuts.find(k=>Math.abs(k-t)<.15);
   if(edge!==undefined){g.save();g.globalAlpha=.57*(1-smooth(Math.abs(edge-t)/.15));box(0,0,W,H,'#21172f');g.restore()}
  }
  box(0,0,W,22,'#1b1729');box(0,H-22,W,22,'#1b1729');
  frameText('CHAPITRE 1   /   LES COULEURS VOLÉES',W/2,11,'800 9px ui-monospace, monospace','#f9d79c','center');
 }
 return {select,frame};
})();
