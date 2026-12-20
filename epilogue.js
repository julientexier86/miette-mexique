'use strict';

window.mietteEpilogue = (() => {
 const photoTime=5.6;
 const key='miette-epilogue-v1';
 const cards=[
  {x:265,label:'Valladolid',ink:'#f3b1bc',art:artAsset('valladolid-vista.webp'),line:'Rose et ocre reviennent sur les toits. Clara reconnaît la rue où tout a commencé.'},
  {x:536,label:'Cobá',ink:'#b7e9bc',art:artAsset('nohoch-mul-vista.webp'),line:'La jungle reverdit. Inès déplie une carte neuve et y dessine des chemins que chacun pourra suivre.'},
  {x:802,label:'Tulum',ink:'#99e4f0',art:artAsset('tulum-quai-vista.webp'),line:'Les voiles retrouvent leurs couleurs. Le Collectionneur pose le coffre ouvert sur le sable. Les cartes peuvent enfin repartir.'},
  {x:1065,label:'Bacalar',ink:'#abf0dc',art:artAsset('bacalar-vista.webp'),line:'La lagune reprend ses dégradés. Inès efface les prix du registre et conserve les noms des lieux.'},
  {x:1330,label:'Puerto Morelos',ink:'#f8a994',art:artAsset('puerto-recif.webp'),line:'Le récif s’illumine. Les fanaux de la jetée guident désormais les bateaux vers le port.'},
  {x:1596,label:'Holbox',ink:'#ffe0a2',art:artAsset('holbox-brume.webp'),line:'Miette revient se poser près de Camille et Clara. La photo garde les couleurs de l’île et l’île garde les siennes.'}
 ];
 const shore=artAsset('holbox-brume.webp');
 const stick=$('#stick');
 let s,pointer=null,input=0;

 function available() { if(window.mietteFree)return true;return Boolean(window.holbox?.completed(3));}
 function completed(){return mietteSave.getItem(key)==='done';}
 function open(resume=true){
  if(!available())return;
  level=11;
  const saved=resume===false?null:gameCheckpoint.resume('epilogue');
  reset(Number.isInteger(saved)&&saved>=0&&saved<=cards.length?saved:0);
  display('screen');
  panel('HOLBOX · ÉPILOGUE','Le retour des couleurs',
   'Sur la plage, six cartes attendent Camille et Clara. Approche-toi de chaque carte et rends-lui ses couleurs avec B. Avec A, tu peux revoir la dernière carte restaurée.',
   s.view?'Reprendre la conclusion':s.count?'Reprendre la promenade':'Marcher sur la plage',
   ()=>{if(resume===false)gameCheckpoint.clear('epilogue');play();},'Retour au carnet',back);
  hud();
 }

 function reset(count=0){
  s={x:count?cards[count-1].x:84,vx:0,face:1,time:0,cam:0,count,reunion:0,view:count===cards.length?cards.at(-1):null};
  s.cam=clip(s.x-298,-112,840);
 }

 function play(){display('play');hud();}
 function back(){if(window.mietteChapters)window.mietteChapters.open(6);else menu();}

 function clear(){
  pointer=null;
  input=0;
  stick.style.setProperty('--joy-x','0px');
 }

 function steer(event){
  const bounds=stick.getBoundingClientRect();
  const r=bounds.width*.35;
  if(!r)return;
  const x=(event.clientX-bounds.left-bounds.width/2)/r;
  input=Math.sign(x)*clip((Math.abs(x)-.1)/.9,0,1);
  stick.style.setProperty('--joy-x',Math.round(input*r)+'px');
 }

 stick.addEventListener('pointerdown',event=>{
  if(level!==11||mode!=='play'||pointer!==null)return;
  event.preventDefault();
  pointer=event.pointerId;stick.setPointerCapture?.(pointer);steer(event);
 });
 stick.addEventListener('pointermove',event=>{if(event.pointerId===pointer)steer(event);});
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  stick.addEventListener(type,event=>{if(event.pointerId===pointer)clear();});
 }

 function pause(){
  display('pause');
  panel('HOLBOX · ÉPILOGUE','Une halte sur la plage','Joystick pour marcher, B pour rendre ses couleurs à une carte et A pour revoir la dernière.',
   'Reprendre',play,'Retour au carnet',back);
 }

 function finish(){
  mietteAwards.cards(cards.length);mietteSave.setItem(key,'done');gameCheckpoint.clear('epilogue');
  display('win');
  panel('LA POURSUITE DE MIETTE · FIN','Le voyage des couleurs',
   'De Valladolid à Holbox, les cartes retrouvent le chemin de ceux qui les ont dessinées. Inès garde son carnet de voyage. Camille et Clara gardent une place dans la barque pour Miette.',
   'Retour au carnet',back,'Rejouer l’épilogue',()=>{gameCheckpoint.clear('epilogue');reset();play();});
 }

 function act(){
  if(s.view){
   s.view=null;
   if(s.count===cards.length)finish();
   return;
  }
  const card=cards[s.count];
  if(!card||Math.abs(s.x-card.x)>57)return;
  s.count++;
  mietteAwards.cards(s.count);
  s.view=card;
  gameCheckpoint.set('epilogue',s.count);
  [392,523,659].forEach((note,i)=>playTone(note,.3,'sine',.075,.095*i));
  hud();
 }

 function jump(){
  if(s.view&&s.count===cards.length){s.reunion=0;return;}
  if(s.view){act();return;}
  if(s.count)s.view=cards[s.count-1];
 }

 function tick(dt){
  s.time+=dt;
  window.mietteAudio?.intensity?.(s.count/6+(s.view?.2:0));
  if(s.view){
   if(s.count===cards.length)s.reunion=Math.min(photoTime,s.reunion+dt);
   return;
  }
  const x=clip(input+Number(held.right)-Number(held.left),-1,1);
  if(Math.abs(x)>.16)s.face=Math.sign(x);
  s.vx=lerp(s.vx,x*169,1-Math.exp(-dt*11));
  const before=s.x;
  s.x=clip(s.x+s.vx*dt,65,1740);
  trackStride(s,hero,dt,s.x-before);
  s.cam=lerp(s.cam,clip(s.x-298,-112,840),1-Math.exp(-dt*4));
 }

 function hud(){
  hudText('#placeName', 'HOLBOX');
  hudText('#leg', 'ÉPILOGUE');
  const progress=Math.round(s.count/cards.length*100);
  $('#progress').style.width=progress+'%';hudMeter(progress);
  hudText('#stampcount', s.count+' / '+cards.length+' CARTES');
  hudFlag('#stamps','urgent','false');
  hudText('#actLabel', s.view?'SUITE':'RENDRE');
  hudText('#jumpLabel', s.view&&s.count<cards.length?'RETOUR':'REVOIR');
  const card=cards[s.count];
  const ready=Boolean(s.view||card&&Math.abs(s.x-card.x)<=57);
  hudFlag('#act','near',String(ready));
  const mission=s.view?s.view.line:card?(ready?'B · Rendre ses couleurs à '+card.label:'Prochaine carte · '+card.label):'Les couleurs sont revenues';
  if($('#mission').textContent!==mission)$('#mission').textContent=mission;
 }

 function label(text,x,y,color='#ffecc6'){
  g.font='800 16px system-ui, sans-serif';g.textAlign='center';
  const w=g.measureText(text).width+18;
  box(x-w/2,y-18,w,26,'#112b3af1');g.fillStyle=color;g.fillText(text,x,y);
 }

 function reunion(){
  const t=motionOff?photoTime:s.reunion;
  const flight=smooth(t/2.5),settle=smooth((t-4.45)/.72);
  // Two little hops along the basket rim, first to Camille, then to Clara.
  const hop=(start,length)=>clip((t-start)/length,0,1);
  const left=hop(2.65,.36),right=hop(3.55,.47),home=hop(4.52,.38);
  const lift=Math.sin(Math.PI*left)+Math.sin(Math.PI*right)+Math.sin(Math.PI*home);
  // Cross above Camille before descending into the space between the two girls.
  const x=lerp(235,480,smooth(t/1.72))-23*left+46*right-23*home;
  const y=lerp(237,371,smooth((t-1.44)/1.06))-12*Math.sin(Math.PI*flight)-19*lift;
  g.save();
  box(180,153,600,326,'#fff0c8');
  g.beginPath();g.rect(190,163,580,270);g.clip();
  if(hasArt(shore))g.drawImage(shore,190,145,580,326);
  const sand=g.createLinearGradient(0,350,0,433);
  sand.addColorStop(0,'#e7bc7800');sand.addColorStop(.58,'#ffd7a3d9');sand.addColorStop(1,'#a86d55');
  box(190,350,580,83,sand);
  for(const [i,ink] of ['#ffabc7','#baf4a5','#a0e9ff'].entries()){
   const u=320+160*i;
   for(let j=0;j<27;j++){
    const dx=Math.sin(j*7+t*3)*6+(rand(j+18)-.5)*j*2;
    const w=3+rand(j+5)*14;
    ln(u+dx-w,278+j*3,u+dx+w,278+j*3,ink+'64',1.6);
   }
  }
  for(const id of [0,1]){
   const face=id?-1:1,px=480-face*100;
   g.fillStyle='#45254765';g.beginPath();g.ellipse(px,409,44,7,0,0,7);g.fill();
   const hello=smooth((t-(id?3.31:2.35))/.45);
   const yaw=clip((x-px)/75,-1,1)*(1-settle);
   const focus={
    yaw,side:Math.abs(yaw)>.6,pitch:clip((y-292)/90,-1,1)*(1-settle),
    time:t,hand:face,arm:hello*(1-.68*settle),
    nod:face*.13*hello*(1-settle),mood:t<1.6?'surprise':t<5.12?'joy':'photo'
   };
   if(!gazeIdle(px,411,id,0,face,1.43,focus)){
    vectorActor(px,411,id,face,false,false,1.25);
   }
  }
  // Woven basket on the strand, with a solid rim for Miette's feet.
  shape([[441,375],[519,375],[508,409],[452,409]],'#79442f');
  for(let i=0;i<5;i++)box(445+i*2,380+i*6,70-i*4,3,i%2?'#d18a44':'#e5af62');
  box(439,372,82,7,'#ffcd79');
  if(hasArt(castArt)){
   g.save();g.translate(x,y);
   if(t<2.5){
    const size=.6+.4*flight;
    g.scale(size,size);
    g.rotate(Math.sin(flight*Math.PI)*.13);
    drawMiettePose(castArt,Math.floor(t*8)%2,88,93,-70,false);
   }else{
    // Keep the head, feet and tail from the flight pose. Fold the wing over the back.
    const greet=hop(3.01,.5),reply=hop(4.02,.46);
    g.scale(t<3.76?-.58:.58,.58);
    g.rotate(.20*(Math.sin(greet*Math.PI)+Math.sin(reply*Math.PI)));
    g.translate(-85,-120);
    g.save();g.beginPath();
    g.moveTo(0,89);g.lineTo(91,79);g.lineTo(97,55);g.lineTo(152,55);
    g.lineTo(152,120);g.lineTo(0,120);g.closePath();g.clip();
    g.drawImage(castArt,0,55,152,65,0,55,152,65);
    g.restore();
    shape([[98,83],[71,70],[25,96],[53,106],[81,101]],'#211d30');
    shape([[91,85],[71,76],[40,95],[68,96]],'#f7dfb3');
    ln(46,102,77,97,'#716886',4);
    dot(75,88,6,'#a56b44');dot(75,88,3.8,'#ffdf84');
    const song=Math.sin(greet*Math.PI)+Math.sin(reply*Math.PI);
    if(song>.01){
     g.globalAlpha=song;
     for(let i=0;i<3;i++)ln(148,68+i*8,158+song*7,58+i*17,'#ffedaa',3);
    }
   }
   g.restore();
  }else{
   const previous=cam;cam=0;bird(x,y-15,0,false);cam=previous;
  }
  g.restore();
  label('Holbox · Réunies',480,460,'#ffe0a2');
  label('B · Continuer',480,509);
 }

 function paint(){
  box(0,0,W,H,'#185870');
  if(hasArt(shore))g.drawImage(shore,-(s.cam+112)*.15,0,W+143,H);
  if(s.view){
   const image=s.view.art;
   box(0,0,W,H,'#1c344b60');
   if(s.count===cards.length)return reunion();
   box(228,161,504,314,'#fff0c8');
   if(hasArt(image))g.drawImage(image,250,169,460,264);
   label(s.view.label,480,456,s.view.ink);
   label('B · Continuer',480,509);
   return;
  }
  const sand=g.createLinearGradient(0,396,0,H);
  sand.addColorStop(0,'#e1bd9073');sand.addColorStop(1,'#62443f9e');
  box(0,396,W,H-396,sand);
  for(const [i,card] of cards.entries()){
   const x=card.x-s.cam;
   const lit=i<s.count;
   box(x-6,301,12,116,'#79614d');box(x-30,260,60,44,'#e2cb9a');
   if(lit&&hasArt(card.art))g.drawImage(card.art,x-26,264,52,34);
   else box(x-26,264,52,34,'#586373');
   label((lit?'✓ ':'')+card.label,x,242,card.ink);
  }
  const previous=cam;
  cam=s.cam;
  walkingActor(s,s.x,405,hero,.73,!s.view);
  cam=previous;
 }

 return {open,available,completed,clear,pause,jump,tick,act,hud,paint,snapshot:()=>({...s})};
})();
