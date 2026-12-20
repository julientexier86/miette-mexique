'use strict';
window.zaci=(()=>{
 const Z=54, WATER=1129, SWIM_Y=WATER-4;
 const swimAtlas=artAsset('nage-zaci.webp'),cheerAtlas=artAsset('joie-zaci.webp'),passageArt=artAsset('faille-zaci.webp'), SW=128, SH=82;
 const CHEER_TIME=.91;
 const PASSAGE={entry:857,returnX:817,door:134,start:198,stamp:817,water:400};
 const GLYPHS=[
  {id:'goutte',word:'Goutte',x:453,note:392,ink:'#a7eaff'},
  {id:'vague',word:'Vague',x:292,note:523,ink:'#8ff3d8'},
  {id:'spirale',word:'Tourbillon',x:644,note:659,ink:'#ffe3a3'},
 ];
 const VERSE='La goutte tombe, la vague grandit, le tourbillon l’emporte.';
 const STAMP_RISE=.96;
 const riddleScore=n=>Number.isInteger(n)?clip(n,0,GLYPHS.length):0;
 const L=[
  {id:'mouth',a:40,b:313,y:252},
  {id:'lantern1',a:366,b:572,y:286,lamp:0,lx:457},
  {id:'reflection1',a:421,b:704,y:436,gate:1},
  {id:'east',a:696,b:867,y:519},
  {id:'shelf',a:485,b:773,y:620},
  {id:'lantern2',a:219,b:555,y:745,lamp:1,lx:308},
  {id:'secret',a:777,b:880,y:691},
  {id:'reflection2',a:94,b:365,y:898,gate:2},
  {id:'balcony',a:463,b:709,y:906,gate:2},
  {id:'dock',a:120,b:297,y:1074},
  {id:'berth',a:531,b:881,y:1016,gate:2},
 ];
 const L1=L.find(v=>v.lamp===0),L2=L.find(v=>v.lamp===1),ALCOVE=L.find(v=>v.id==='secret'),MOUTH=L[0];
 const DOCK=L.find(v=>v.id==='dock'),BERTH=L.find(v=>v.id==='berth');
 const CHOICE=L.find(v=>v.id==='reflection2'),BALCONY=L.find(v=>v.id==='balcony');
 const LADDER_EXIT={x:690,reach:44,floor:BERTH,gate:3};
 const LADDERS=[{x:212,reach:68,floor:DOCK},LADDER_EXIT];
 const poolOpen=()=>z.lit===3;
 // A rightward current and a small returning eddy. Neither can overpower the directional controls.
 function poolDrift(x){
  if(!poolOpen())return 0;
  const fast=141*smooth((x-372)/104)*(1-smooth((x-659)/105));
  return fast-31*smooth((x-757)/45)*(1-smooth((x-822)/70));
 }
 const HOIST=172;
 const SAVE='miette-zaci-checkpoint-1';
 const mk=(saved=null)=>({
  x:saved?.lit?(saved.lit===3?L2.lx:L1.lx):129,
  y:saved?.lit?(saved.lit===3?L2.y:L1.y):MOUTH.y,
  floor:saved?.lit?(saved.lit===3?L2:L1):MOUTH,v:0,vx:0,ground:true,
  face:1,buff:0,coyote:.12,lit:saved?.lit??0,secret:!!saved?.secret,
  falls:0,route:saved?.route&3,branchSeen:false,storyUntil:0,drift:0,gate:.45,cy:0,furthest:252,fx:84,fy:252,n:'',until:0,t:0,wetStamp:!!saved?.wetStamp,riddle:saved?.wetStamp?GLYPHS.length:riddleScore(saved?.riddle),
  mark:-1,dwell:0,lastMark:-1,markPulse:null,revealAt:-1,pocket:false,pocketLock:-1,pocketFade:-1,stampGlow:-1,cheerAt:-1,guideX:0,guideDir:-1,guideOut:false,
  pulse:[-10,-10],drops:[],hud:'',gait:0,gaitF:1,land:0,paceF:0,jumpFX:makeJumpFX(),swimming:false,transfer:null
 });
 let z=mk(),lens=1, reflectionCanvas=null, reflectionContext=null, impact=null;
 const RWIDTH=154,RHEIGHT=144,RFLOOR=124, RBIRD=60;
 let rings=[],lastRing=[-9,-9,-9],lastNear=[false,false,false];
 const at=(x,y,d)=>[x+d*.49,y-z.cy-d*.36];
 function face(x,X,y,d,D,c){shape([at(x,y,d),at(X,y,d),at(X,y,D),at(x,y,D)],c)}
 function line(x,y,d,X,Y,D,c,w){ln(...at(x,y,d),...at(X,Y,D),c,w)}
 function active(){return L.filter(p=>!p.gate||(z.lit&p.gate)===p.gate)}
 function tell(s,sec=2.8){z.n=s;z.until=clock+sec}
 function load(){
  try{const item=JSON.parse(mietteSave.getItem(SAVE));if(item&&([1,3].includes(item.lit)||item.lit===0&&(item.wetStamp===true||riddleScore(item.riddle)>0))&&[0,1].includes(item.hero))return item}catch{}
  return null;
 }
 function save(){mietteAwards.zaci(z);try{if(z.lit||z.wetStamp||z.riddle)mietteSave.setItem(SAVE,JSON.stringify({lit:z.lit,hero,secret:z.secret,wetStamp:z.wetStamp,riddle:z.riddle,route:z.route}));}catch{}}
 function stopSave(){try{mietteSave.removeItem(SAVE)}catch{}}
 // Keep the duo below the upper buttons while descending. The pool keeps its framing.
 function view(y){return clip(y-264,0,660)}
 function posCheckpoint(delay=.65){
  const q=z.lit===3?L2:z.lit===1?L1:MOUTH;z.x=q.lx??129;z.y=q.y;z.floor=q;
  lens=1;impact=null;rings=[];lastRing=[-9,-9,-9];lastNear=[false,false,false];z.v=0;z.vx=0;z.ground=true;z.swimming=false;z.transfer=null;z.pocket=false;z.drift=0;z.storyUntil=0;$('#storyCue').hidden=true;z.guideOut=false;z.buff=0;z.coyote=.12;z.face=1;z.gate=delay;z.cy=view(z.y);
  z.fx=z.x-44;z.fy=z.y;z.drops=[];z.jumpFX=makeJumpFX();
 }
 function intro(resume=true){
  if(!campaignGate(1))return;
  level=1;
  const old=resume?load():null;
  if(old)hero=old.hero;
  z=mk(old);posCheckpoint(0);display('screen');hud(true);
  panel(old?'CÉNOTE ZACÍ · REPRISE':'CÉNOTE ZACÍ · NIVEAU 2','La lumière sous la ville',
   old?(old.lit?'Tu peux reprendre à la dernière lanterne allumée ou recommencer la descente.':'Tes découvertes sont gardées. Tu peux reprendre depuis l’entrée ou recommencer la descente.'):'Miette se réfugie dans le cénote avec le plan. Descends jusqu’à Inès. Pose-toi près des lanternes pour révéler les passages dans les reflets.',
   old?(old.lit?'Reprendre à la lanterne':'Reprendre à l’entrée'):'Descendre avec '+(hero?'Clara':'Camille'),()=>start(old),
   old?'Recommencer':'Descendre avec '+(hero?'Camille':'Clara'),()=>{if(!old)hero=1-hero;start(null)});
 }
 function start(saved=null){
  if(!campaignGate(1))return;
  level=1;z=mk(saved);if(!saved)stopSave();posCheckpoint(.46);
  tell(saved?(saved.lit?'Descente reprise à la dernière lanterne.':'Reprise à l’entrée. Tes découvertes sont gardées.'):'Vers la première lanterne, sur la droite.',3.1);
  display('play');hud(true);playTone(349,.24,'sine',.10);playTone(523,.29,'sine',.075,.13);
 }
 function grace(){z.gate=Math.max(z.gate,.33)}
 function pauseLevel(){
  save();display('pause');
  panel('CÉNOTE ZACÍ · PAUSE','Une petite halte','Déplace-toi à gauche ou à droite, sur les pierres comme dans l’eau. Après la deuxième lanterne, saute vers la passerelle ou laisse-toi glisser dans le bassin. Les bulles montrent le courant. Près d’une échelle, touche Sauter pour remonter. Le treuil du ponton de gauche te ramène en hauteur.',
   'Reprendre',()=>{display('play');grace()},'Revenir à l’accueil',menu);
 }
 function final(){
  mietteAwards.zaci(z);const discoveries=["zaci-grotte","zaci-courant","zaci-route-1","zaci-route-2"].filter(mietteAwards.found).length;mietteAwards.earn("1-2",discoveries===4?3:discoveries>=2?2:1);
  campaignFinish(1);stopSave();display('win');
  panel('CÉNOTE ZACÍ · DEUX LANTERNES ALLUMÉES','Inès change de camp',
   '« À Valladolid, je voulais vous devancer. Je croyais que la machine copiait les couleurs. Ici, j’ai vu qu’elle les volait. Je ne l’aide plus. » Miette lâche le plan et Clara le ramasse. Inès leur montre le chemin sur le papier : Chichén Itzá, à l’aube.\n\n'+(z.secret?'Cachet de la grotte retrouvé.':'Un cachet reste caché dans la grotte.')+'\n'+(z.wetStamp?'Cachet du courant retrouvé dans la faille.':'Un second cachet peut se trouver à la nage.')+'\n'+(z.route===3?'Les deux passages du bassin ont été trouvés.':z.route===2?'Passage emprunté : le courant et l’échelle cachée.':z.route===1?'Passage emprunté : la passerelle haute.':'')+'\n'+z.falls+' '+(z.falls===1?'éclaboussure':'éclaboussures')+'.',
   window.chichen?'Partir pour Chichén Itzá':'Rejouer le cénote',()=>window.chichen?window.chichen.intro():intro(false),'Retour à l’accueil',menu);
  [392,587,784].forEach((n,i)=>playTone(n,.31,'sine',.1,i*.12));
 }
 function recordRoute(bit){
  if(z.route&bit)return;
  z.route|=bit;save();
 }
 function branchLine(){
  if(z.storyUntil&&z.t>=z.storyUntil){z.storyUntil=0;$('#storyCue').hidden=true}
  if(z.branchSeen||!poolOpen()||!z.ground||z.floor!==CHOICE)return;
  z.branchSeen=true;z.storyUntil=z.t+4.4;
  $('#storySpeaker').textContent='Inès';
  $('#storyLine').textContent='Regarde les bulles. Elles ne vont pas toutes du même côté.';
  const el=$('#storyCue');el.dataset.speaker='inès';el.hidden=false;
 }
 function drops(x,y,color,n=12){
  if(motionOff)return;
  for(let i=0;i<n;i++)z.drops.push({x,y,vx:(rand(clock+i*23)-.5)*155,vy:-32-rand(clock+i+4)*125,t:.3+rand(i+9)*.27,c:color});
 }
 const checkpoint=()=>z.lit===3?L2:z.lit===1?L1:MOUTH;
 const unlocked=q=>!q.gate||(z.lit&q.gate)===q.gate;
 const nearLadder=()=>LADDERS.find(q=>unlocked(q)&&Math.abs(z.x-q.x)<=q.reach);
 const wet=(x,y)=>{z.falls++;z.swimming=true;z.ground=false;z.coyote=0;z.buff=0;z.fx=clip(x-z.face*43,22,882);z.fy=y;z.y=y;z.v=0;z.vx*=.39;z.land=0;z.jumpFX=makeJumpFX()};
 function startTransfer(kind,where,toX,duration){
  z.transfer={kind,floor:where,x0:z.x,y0:z.y,tx:toX,t:0,duration};
  z.guideOut=false;
  z.swimming=false;z.ground=false;z.v=0;z.vx=0;z.buff=0;z.coyote=0;
  if(kind==='climb')startJumpFX(z.jumpFX,0);
  playTone(kind==='climb'?395:241,.16,'triangle',.064);
 }
 function transferTick(dt){
  const q=z.transfer;q.t+=dt;
  const f=smooth(q.t/q.duration);
  z.x=lerp(q.x0,q.tx,f);z.y=lerp(q.y0,q.floor.y,f);
  z.fx=lerp(z.fx,z.x-z.face*46,Math.min(1,dt*7));
  z.fy=lerp(z.fy,z.y,Math.min(1,dt*9));
  z.cy=lerp(z.cy,view(z.y),Math.min(1,dt*5.7));
  if(q.kind==='climb')advanceJumpFX(z.jumpFX,dt);
  if(q.t<q.duration)return;
  if(q.kind==='hoist'){
   posCheckpoint(.22);tell(z.lit?'Te voilà de retour à la lanterne.':'Te voilà de retour à l’entrée.',2.6);return;
  }
  z.x=q.tx;z.y=q.floor.y;z.floor=q.floor;z.transfer=null;z.ground=true;z.coyote=.12;z.drift=0;
  if(q.floor===BERTH){recordRoute(2);drops(z.x,z.y-25,'#b3ffdb',11)}
  z.fx=z.x-z.face*40;z.fy=z.y;z.paceF=0;
  landJumpFX(z.jumpFX,233);z.land=.14;
  tell(q.floor===BERTH?'Raccourci trouvé ! Inès t’attend sur la droite.':'Ponton de secours · le treuil est juste à gauche.',2.6);
 }
 function changePassage(enter){
  z.pocket=enter;z.pocketLock=z.t+.53;z.pocketFade=z.t;z.drift=0;
  z.mark=-1;z.dwell=0;z.lastMark=-1;z.markPulse=null;
  z.x=enter?PASSAGE.start:PASSAGE.returnX;
  z.face=enter?1:-1;z.vx=z.face*45;z.fx=z.x-z.face*46;z.paceF=0;z.fy=SWIM_Y;z.buff=0;
  z.guideOut=!enter&&z.wetStamp;z.guideX=z.x-58;z.guideDir=-1;
  rings=[];lastRing=[-9,-9,-9];lastNear=[false,false,false];impact=null;
  if(enter){
   tell(z.wetStamp?'Miette t’attend sur le chemin du retour.':
    z.riddle===GLYPHS.length?'La faille est ouverte. Le cachet t’attend au fond.':
    'Fais une halte au-dessus de chaque reflet, dans l’ordre gravé.',3.4);
   playTone(348,.26,'sine',.085);playTone(523,.30,'sine',.068,.12);
  }else tell(z.guideOut?'Miette te montre l’échelle.':'De retour dans le bassin.',1.8);
 }
 function claimWaterStamp(){
  z.wetStamp=true;z.stampGlow=z.t;z.cheerAt=z.t;
  z.guideX=Math.min(856,z.x+56);z.guideDir=-1;save();
  tell('Cachet du courant trouvé ! Miette montre la sortie.',3.1);
  [523,659,784,1047].forEach((n,i)=>playTone(n,.25,'sine',.089,i*.070));
  playTone(1319,.24,'triangle',.050,.27);
 }
 const LISTEN=.34, HALO=57, COAST=19;
 const revealAge=()=>z.revealAt<0?Infinity:Math.max(0,z.t-z.revealAt);
 const stampAvailable=()=>z.riddle===GLYPHS.length&&(motionOff||revealAge()>=STAMP_RISE);
 const chorus=age=>!motionOff&&age<1.53?smooth(age/.16)*(1-smooth((age-.83)/.70)):0;
 const swimDirection=()=>Number(held.right)-Number(held.left);
 function activeReflection(){
  return z.wetStamp?null:GLYPHS[z.riddle];
 }
 function pocketHint(){
  if(z.wetStamp)return z.until>clock?z.n:'Suis Miette vers la gauche pour ressortir dans le bassin.';
  const q=activeReflection();
  if(!q)return stampAvailable()?'Les trois reflets sont allumés. Nage jusqu’au cachet à droite.':'Les trois reflets s’illuminent… le cachet remonte !';
  const dx=q.x-z.x;
  if(Math.abs(dx)<=HALO||(z.mark===z.riddle&&z.dwell>0)){
   if(swimDirection())return 'Tu es dans le cercle. Relâche la flèche ici.';
   return 'Reste ici… le cercle se remplit.';
  }
  if(z.markPulse&&z.t-z.markPulse.t<1.6){
   if(!z.markPulse.ok)return 'Ce n’est pas le bon reflet. Suis les lueurs vers le grand cercle.';
   return GLYPHS[z.markPulse.i].word+' réveillée · '+z.riddle+' / 3. Suis les lueurs.';
  }
  return (z.riddle+1)+' / 3 · Nage '+(dx<0?'à gauche':'à droite')+' vers le grand cercle '+q.word+'.';
 }
 function readWater(dx,dt){
  if(z.wetStamp||z.riddle>=GLYPHS.length)return;
  const current=GLYPHS[z.riddle];
  const distance=Math.abs(current.x-z.x);
  // Accept releasing anywhere in the drawn halo, including a little coast while slowing down.
  const inside=distance<=HALO||!dx&&z.mark===z.riddle&&z.dwell>0&&distance<=HALO+COAST;
  const i=inside?z.riddle:GLYPHS.findIndex(q=>Math.abs(q.x-z.x)<=29);
  if(i!==z.mark){z.mark=i;z.dwell=0;z.lastMark=-1}
  if(i<0||i===z.lastMark||i<z.riddle)return;
  if(dx||i!==z.riddle&&Math.abs(z.vx)>26){z.dwell=0;return}
  z.dwell+=dt;
  if(z.dwell<LISTEN)return;
  z.lastMark=i;z.dwell=0;
  const ok=i===z.riddle;
  z.markPulse={i,ok,t:z.t};
  if(!ok){
   tell('Ce n’est pas le bon reflet. Suis les lueurs vers le grand cercle.',1.8);
   playTone(211,.13,'sine',.065);return;
  }
  z.riddle++;save();
  playTone(GLYPHS[i].note,.29,'sine',.11);
  if(z.riddle===GLYPHS.length){
   z.revealAt=z.t;
   tell('Les trois reflets s’illuminent… le cachet remonte !',3.3);
   GLYPHS.forEach((g)=>playTone(g.note,.51,'sine',.054,.10));
   [784,988,1175].forEach((n,j)=>playTone(n,.39,'sine',.077,.45+j*.084));
   playTone(1319,.45,'sine',.06,.83);
  }else tell(GLYPHS[i].word+' réveillée · '+z.riddle+' / 3 reflets.',2.65);
 }
 const cheerAge=()=>z.cheerAt<0?Infinity:Math.max(0,z.t-z.cheerAt);
 const guideLadder=()=>z.lit===3?LADDERS[1]:LADDERS[0];
 function guideTick(dt){
  if(!(z.pocket&&z.wetStamp)&&!z.guideOut)return;
  const age=cheerAge(), near=118;
  if(z.pocket){
   const path=clip(z.x-near,PASSAGE.door-42,745);
   const shift=motionOff?1:smooth((age-.18)/.59);
   const target=shift===1?path:lerp(Math.min(856,PASSAGE.stamp+39),path,shift);
   z.guideX=lerp(z.guideX,target,1-Math.exp(-dt*(shift<1?8.8:5.6)));
   z.guideDir=-1;
  }else{
   const aim=guideLadder().x, sign=Math.sign(aim-z.x)||z.guideDir;
   const target=sign<0?Math.max(aim,z.x-124):Math.min(aim,z.x+124);
   if(Math.abs(aim-z.x)>29)z.guideDir=sign;
   z.guideX=lerp(z.guideX,target,1-Math.exp(-dt*5.9));
  }
 }
 function swimTick(dt){
  const dx=Number(held.right)-Number(held.left);
  const old=z.x;z.drift=z.pocket?0:poolDrift(z.x);z.vx=lerp(z.vx,dx*146+z.drift*(dx<0&&z.drift>0?.55:1),Math.min(1,dt*8.6));
  z.x=clip(z.x+z.vx*dt,z.pocket?98:22,z.pocket?851:882);z.y=SWIM_Y;
  if(Math.abs(z.vx)>19)z.face=Math.sign(z.vx);
  z.gait=stepPhase(z.gait,z.x-old);
  const f=z.fx;z.fx=lerp(z.fx,clip(z.x-z.face*46,z.pocket?100:25,z.pocket?850:883),Math.min(1,dt*4.9));z.fy=z.y;
  z.paceF=Math.abs(z.fx-f)/Math.max(dt,.001);z.gaitF=stepPhase(z.gaitF,z.fx-f);
  z.cy=lerp(z.cy,view(z.y),Math.min(1,dt*5.1));
  lens=motionOff?1:lerp(lens,1.08+(.10*(1-smooth(Math.abs(z.vx)/136))),1-Math.exp(-dt*5));
  guideTick(dt);
  if(z.pocket){
   readWater(dx,dt);
   if(!z.wetStamp&&Math.abs(z.x-PASSAGE.stamp)<25){
    if(stampAvailable())claimWaterStamp();
    else if(z.until<=clock)tell('Le cachet est scellé. Fais chanter les trois reflets.',2.9);
   }
   if(dx<0&&z.x<=PASSAGE.door&&z.t>=z.pocketLock){changePassage(false);return}
   z.buff=0;return;
  }
  if(dx>0&&z.x>=PASSAGE.entry&&z.t>=z.pocketLock){changePassage(true);return}
  if(z.buff>0){
   const q=nearLadder();z.buff=0;
   if(q){startTransfer('climb',q.floor,q.x,q===LADDER_EXIT?.34:.54);return}
   tell('Nage vers une échelle, puis touche Sauter.',1.8);
  }
 }
 function approachLens(dt){
  if(motionOff){lens=1;return}
  if(!z.ground)return;
  const room=Math.min(z.x-z.floor.a,z.floor.b-z.x);
  const pace=smooth((Math.abs(z.vx)-19)/196),edge=1-smooth((room-12)/46);
  const target=1.255-.255*Math.max(pace,edge*.90);
  lens=lerp(lens,target,1-Math.exp(-dt*(target<lens?8.2:4.2)));
 }
 function tick(dt){
  window.mietteAudio?.intensity?.(z.transfer?.82:z.swimming?.58:z.ground?.08:.36);
  z.t+=dt;approachLens(dt);branchLine();
  mietteSecrets.observe("1-2",dt,!z.swimming&&!z.transfer&&z.ground&&z.floor===ALCOVE&&Math.abs(z.x-859)<24,Math.abs(z.vx)<32);
  for(const d of z.drops){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=153*dt}
  z.drops=z.drops.filter(d=>d.t>0);
  if(z.gate>0){z.gate=Math.max(0,z.gate-dt);return;}
  if(z.transfer){transferTick(dt);return}
  if(z.swimming){swimTick(dt);return}
  if(z.ground&&z.floor===DOCK&&z.buff>0&&Math.abs(z.x-HOIST)<25){
   const q=checkpoint();startTransfer('hoist',q,q.lx??129,1.02);
   tell('Le treuil te ramène en hauteur.',1.25);return;
  }
  const dx=Number(held.right)-Number(held.left);
  const speed=z.ground&&z.floor===BALCONY?189:263;
  z.vx+=(dx*speed-z.vx)*Math.min(1,dt*(z.ground?17:11));if(Math.abs(z.vx)>25)z.face=Math.sign(z.vx);
  const wasX=z.x;z.x=clip(z.x+z.vx*dt,18,888);z.buff-=dt;
  z.land=Math.max(0,z.land-dt);advanceJumpFX(z.jumpFX,dt);
  if(z.ground)z.gait=stepPhase(z.gait,z.x-wasX);
  if(z.ground){
   if(z.x<z.floor.a-5||z.x>z.floor.b+5){z.ground=false;z.coyote=.13}
   else{z.y=z.floor.y;z.v=0;z.coyote=.13}
  }
  if(z.buff>0&&(z.ground||z.coyote>0)){
   z.v=-512;z.ground=false;z.coyote=0;z.buff=0;startJumpFX(z.jumpFX,Math.abs(z.vx));drops(z.x,z.y,'#b1d5b9',5);playTone(435,.12,'sine',.07);
  }
  const old=z.y;
  if(!z.ground){
   z.coyote-=dt;z.v=Math.min(840,z.v+(z.v<0&&!held.jump?2050:1270)*dt);z.y+=z.v*dt;
   if(z.v>=0){
    const landing=active().filter(l=>z.x>=l.a-5&&z.x<=l.b+5&&old<=l.y+1&&z.y>=l.y).sort((a,b)=>a.y-b.y)[0];
    if(landing){
     landJumpFX(z.jumpFX,z.v);z.y=landing.y;z.v=0;z.ground=true;z.floor=landing;z.land=.16;drops(z.x,z.y,landing.gate?'#aaf4de':'#89b6ab',4+Math.round(z.jumpFX.impact*6));
     if(landing===BALCONY){recordRoute(1);tell('Passerelle haute · continue vers Inès.',2.6);}
     if(landing.gate)playTone(604,.15,'sine',.048);
    }
   }
  }
  if(z.y>=WATER+12){
   const force=clip((z.v-270)/570,.26,1);
   const hit={x:z.x,dir:clip(z.vx/240,-1,1),t:z.t,force,seed:z.falls*73+Math.floor(z.x)};
   const pan=clip((at(z.x,WATER,Z)[0]-W*.5)/(W*.53),-.85,.85);
   wet(hit.x,SWIM_Y);impact=hit;
   tell(poolOpen()?'Plouf ! Laisse-toi porter vers l’échelle verte.':'Plouf ! Nage vers une échelle pour remonter.',2.4);
   window.mietteAudio?.splash?.(pan,force);
   return
  }
  if(z.ground&&z.floor.lamp!==undefined){
   const n=z.floor.lamp,k=1<<n;
   if(Math.abs(z.x-z.floor.lx)<34&&(z.lit&k)===0&&(n===0||z.lit===1)){
    z.lit|=k;z.pulse[n]=clock;save();drops(z.floor.lx,z.y-30,'#d9ffab',22);
    tell(n===0?'Première lanterne ! Un reflet apparaît sous le balcon.':'L’échelle verte apparaît ! Descends à gauche jusqu’au panneau.',3.4);
    [523,659,784].forEach((f,i)=>playTone(f,.27,'sine',.075,i*.085));
   }
  }
  if(!z.secret&&z.ground&&z.floor===ALCOVE&&Math.abs(z.x-826)<25){
   z.secret=true;save();drops(826,ALCOVE.y-40,'#ffdea4',14);tell('Cachet retrouvé dans la grotte ! Saute vers la gauche pour revenir.');playTone(820,.24,'triangle',.1)
  }
  if(poolOpen()&&z.ground&&z.floor===BERTH&&z.x>785){if(!z.route)recordRoute(1);final();return}
  if(z.ground&&z.floor!==DOCK)z.furthest=Math.max(z.furthest,z.y);
  z.cy+=(view(z.y+(z.ground?0:clip(z.v,0,500)*.15))-z.cy)*Math.min(1,dt*4.8);
  const xf=z.fx;z.fx+=(z.x-z.face*49-z.fx)*Math.min(1,dt*7);z.fy+=(z.y-z.fy)*Math.min(1,dt*6.8);
  z.paceF=Math.abs(z.fx-xf)/Math.max(dt,.001);if(z.ground)z.gaitF=stepPhase(z.gaitF,z.fx-xf);
  const ledge=active().filter(l=>z.fx>=l.a&&z.fx<=l.b&&l.y>=z.y-100&&l.y<=z.fy).sort((a,b)=>b.y-a.y)[0];
  if(ledge)z.fy=Math.min(z.fy,ledge.y);
 }
 function hud(force=false){
  const n=Number(Boolean(z.lit&1))+Number(Boolean(z.lit&2));
  const pct=mode==='win'?100:Math.round(clip((z.furthest-252)/764,0,1)*100);
  const ladder=nearLadder();
  const activeNote=z.pocket?pocketHint():
   z.transfer?.kind==='hoist'?'Le treuil te ramène en hauteur.':
   z.transfer?.kind==='climb'?'Camille et Clara remontent sur la passerelle.':
   z.swimming?(ladder?(ladder===LADDER_EXIT?'Échelle verte · touche Sauter maintenant !':'Échelle à portée · touche Sauter pour monter.'):
    z.guideOut?'Suis Miette jusqu’à l’échelle.':
    poolOpen()?(z.x>813?'Faille à droite · échelle verte à gauche.':z.x>745?'Tu as dépassé l’échelle · nage à gauche.':'Suis les bulles vers l’échelle verte.'):
    z.x>793?'Un courant passe sous les racines…':z.until>clock?z.n:'Nage vers l’échelle éclairée, à gauche.'):
   z.floor===DOCK?(Math.abs(z.x-HOIST)<25?'Treuil de retour · touche Sauter.':'Sur le ponton, va à gauche jusqu’au treuil.'):
   z.ground&&z.floor===CHOICE?'Saute vers la passerelle ou cours jusqu’au bord pour plonger.':
   z.ground&&z.floor===L2&&poolOpen()&&z.until<=clock?'Descends à gauche jusqu’au panneau.':
   z.until>clock?z.n:n===0?'Rejoins la lanterne à droite':n===1?'Repère le reflet, puis rejoins la lanterne plus bas':'Rejoins Inès, tout en bas à droite';
  const count=Number(z.secret)+Number(z.wetStamp);
  const atWater = Boolean(z.swimming || z.pocket || z.transfer || z.floor===DOCK);
  const key=[n,pct,activeNote,count,atWater].join('|');if(z.hud===key&&!force)return;z.hud=key;
  $('#mission').dataset.water=String(atWater);
  $('#progress').style.width=pct+'%';$('.meter').setAttribute('aria-valuenow',pct);
  $('#stampcount').textContent=n+' / 2 lanternes'+(count?' · '+count+' / 2 cachets':'');$('#leg').textContent='02';
  if($('#mission').textContent!==activeNote)$('#mission').textContent=activeNote;
 }
 function caveDepth(){
  const y=paintedWaterY();
  g.imageSmoothingEnabled=true;g.drawImage(caveArt,0,y,W,1310);
  const glaze=g.createLinearGradient(0,0,0,H);
  glaze.addColorStop(0,'#0e293526');glaze.addColorStop(.50,'#031d2121');glaze.addColorStop(1,'#132b3259');
  box(0,0,W,H,glaze);
  // Fine foreground roots anchor the scenic layer to world depth.
  for(let i=0;i<20;i++){
   const k=i*23,x=(i%2===0?36:849)+rand(k+5)*74,start=-z.cy*.88+rand(k+1)*1017-31;
   const len=26+rand(k+9)*96,end=start+len;
   if(start>H+20||end<-15)continue;
   const w=Math.sin(i*42)*7;
   ln(x,start,x+w,start+len*.41,'#4368448f',1.8);
   ln(x+w,start+len*.41,x+w*.44,end,'#55784b95',1.38);
   if(i%3===0)shape([[x+w,start+len*.35],[x+w-7,start+len*.48],[x+w-3,start+len*.59]],'#86a47177');
  }
  for(let i=0;i<42;i++){
   const speed=motionOff?0:clock*(30+rand(i+27)*88);
   const p=((rand(i*7+210)*1390+speed-z.cy*.91)%1390+1390)%1390-50;
   if(p<-10||p>H+8)continue;
   const x=18+rand(i*56+83)*(W-46);
   ln(x,p,x-.8,p+3+rand(i+911)*6,'#a5e5d888',i%3?.75:1.2);
  }
  waterSurface(y);
 }
 const paintedWaterY=()=>-z.cy*1.04-2;
 const surfaceLine=imageY=>imageY===null?WATER-z.cy-26:imageY+1018;
 function waterSurface(imageY){
  const painted=imageY!==null;
  // Match the shoreline of the painted pool. The collision water level is not a drawing boundary.
  const water=surfaceLine(imageY);
  if(water>H-1)return;
  const t=motionOff?0:clock,extent=H-water;
  const ground=g.createLinearGradient(0,water,0,H);
  ground.addColorStop(0,painted?'#2c8e8d00':'#2c8e8d');
  ground.addColorStop(.34,painted?'#1c697936':'#1c6979');
  ground.addColorStop(1,painted?'#0c3e5593':'#0c3e55');
  box(0,water,W,extent,ground);
  if(imageY!==null&&caveArt.naturalHeight>0){
   // Mirror the cave above the waterline in shallow, drifting bands.
   const imH=caveArt.naturalHeight,imW=caveArt.naturalWidth;
   g.save();g.beginPath();g.rect(0,water,W,extent);g.clip();
   for(let v=0;v<extent;v+=5){
    const shift=Math.sin(v*.34-t*2.35)*(.85+v*.046)+Math.sin(v*.12+t*1.6)*2.1;
    const srcY=clip((water-imageY-v*1.37-7)*imH/1310,0,imH-10);
    g.globalAlpha=.34*smooth(v/33)*(1-smooth(v/(extent+16))*.86);
    g.drawImage(caveArt,0,srcY,imW,Math.min(imH-srcY,6.6*imH/1310),-9+shift,water+v,W+18,5.55);
   }
   g.restore();
  }
  g.save();g.beginPath();g.rect(0,water,W,extent);g.clip();
  const rays=[[146,105,'#f1e7a5'],[641,94,'#e1f4bd'],[854,73,'#83e3e3']];
  if(z.lit&2)rays.push([343,32,'#d8ffac']);
  for(const [x,w,c] of rays){
   for(let i=0;i<14;i++){
    const v=4+(i+.17)*extent/14,k=rand(i*73+x),dx=Math.sin(t*1.55+i*1.9)*4;
    const u=x+(k-.5)*(w*.38+v*1.12)+dx, span=5+k*(15+v*.35);
    g.globalAlpha=(.16+k*.45)*smooth(v/21)*(1-v/(extent+24));
    shape([[u-span,water+v],[u+span*.57,water+v-.3],[u+span,water+v+1.25],[u-span*.6,water+v+1.55]],c);
   }
  }
  g.globalAlpha=1;
  for(let i=0;i<39;i++){
   const k=rand(i*93+6),x=((i*173+t*(5+i%4*3))%1060)-46;
   const y=water+5+rand(i*9+5)*extent*.96,len=12+k*75;
   ln(x,y,x+len,y+(i%3-1)*.65,i%4?'#87dcda59':'#bbffdc8a',i%3?.7:1.28);
  }
  if(!painted){
   const shore=g.createLinearGradient(0,water,0,water+9);
   shore.addColorStop(0,'#c7ffe687');shore.addColorStop(1,'#b5ffe800');
   box(0,water,W,9,shore);
  }
  g.restore();
 }
 function refractedRock(l){
  const strength=l.gate?1:clip((l.y-468)/549,.19,.82);
  const t=motionOff?0:clock;
  for(let i=0;i<Math.min(11,Math.floor((l.b-l.a)/14));i++){
   const k=rand(i*17+l.y),z0=21+rand(i*69+l.y)*110;
   const x=clip(l.a+9+rand(i*33+l.y)*(l.b-l.a-30)+Math.sin(t*1.7+i)*4,l.a+2,l.b-15);
   const v=Math.min(l.b-1,x+13+k*25),d=Math.min(142,z0+4+k*6);
   g.save();g.globalAlpha=strength*(.23+.46*k);
   line(x,l.y-.3,z0,v-3,l.y-.3,d,'#93f1db',.76+k*.64);
   line(v-3,l.y-.3,d,v,l.y-.3,d-5,'#c6ffe7',.88);
   g.restore();
  }
 }
 function cave(){
  if(hasArt(caveArt)){caveDepth();return}
  const deep=clip(z.cy/660,0,1), sky=g.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,blend('#355865','#0e3543',deep));sky.addColorStop(.52,blend('#244850','#164e5c',deep));
  sky.addColorStop(1,blend('#153747','#127278',deep));g.fillStyle=sky;g.fillRect(0,0,W,H);
  // A cutaway into the sinkhole. Polygon seams stay anchored as the camera descends.
  for(let i=0;i<42;i++){
   const h=i*39-z.cy*.65,x=75+rand(i+52)*73+Math.sin(i*.35)*34,q=779+rand(i+23)*99+Math.sin(i*.41)*21;
   if(h<-75||h>H+30)continue;
   const c=['#375a60','#315760','#294b56','#3b6266'][i%4];
   shape([[0,h-4],[x-8,h-12],[x+26,h+7],[x+10,h+25],[x+37,h+28],[x+20,h+41],[0,h+46]],c);
   shape([[0,h+7],[x+24,h+10],[x+7,h+25],[0,h+29]],'#73958830');
   shape([[q,h-10],[W,h-14],[W,h+41],[q-26,h+40],[q-2,h+30],[q-18,h+18]],c);
   shape([[q-12,h+19],[W,h+11],[W,h+18],[q-7,h+27]],'#12374655');
   for(let j=0;j<4;j++){const v=190+rand(i*30+j)*515;box(v,h+rand(j+i)*38,13+rand(i*17+j)*61,1,'#6992912e')}
  }
  for(const dir of [0,1])for(let i=0;i<38;i++){
   const h=i*35-z.cy*.89;const x=dir?W-(41+rand(i+421)*100):44+rand(i+319)*76;
   if(h<-80||h>H+42)continue;
   const c=['#243e4b','#223943','#2a4b51','#2a444e'][i%4];
   shape([[dir?W:0,h-5],[x,h],[x+(dir?-19:19),h+17],[x+(dir?-3:3),h+34],[dir?W:0,h+39]],c);
   if(i%3===0){const t=x+(dir?-16:16);shape([[t,h+12],[t+11,h+12],[t+5,h+45],[t+2,h+58]],'#1c424b')}
  }
  const open=58-z.cy*.82;
  if(open>-310){
   const light=g.createLinearGradient(0,open,0,open+420);
   light.addColorStop(0,'#def4ad65');light.addColorStop(1,'#a9ecc800');
   shape([[263,open-4],[334,open-4],[612,open+420],[417,open+420]],light);
   shape([[415,open-15],[445,open-15],[687,open+420],[554,open+420]],'#aadab722');
   shape([[67,open-39],[274,open-39],[329,open+11],[219,open+17],[185,open+41],[15,open+52]],'#30484e');
   shape([[445,open-32],[911,open-44],[914,open+55],[655,open+38],[497,open+16]],'#304b50');
   for(let i=0;i<14;i++){
    const x=126+i*52, y=open+8+rand(i+6)*36, end=y+27+rand(i+9)*96;
    if(x>276&&x<473)continue;
    shape([[x-4,y],[x+10,y-4],[x+7,y+24],[x+2,end],[x-2,y+26]],i%2?'#314b50':'#58746b');
   }
  }
  for(let i=0;i<43;i++){
   const l=41+rand(i+201)*81,x=73+rand(i+69)*808;
   const sy=((rand(i+130)*1308+clock*l-z.cy*.79)%1308+1308)%1308-70;
   if(sy>H+5)continue;
   const st=2+rand(i+329)*7;box(x,sy,1,st,'#bde6d37d');
  }
  waterSurface(null);
 }
 function shelf(l){
  const {a,b,y,gate}=l;const dep=143,front=6;const h=l.id==='berth'?26:18;
  if(y-z.cy>H+90||y-z.cy<-55)return;
  const wood=l===BALCONY;
  const glow=wood?'#f7d28d':gate?'#a1f9e4':l===DOCK?'#f1d39a':'#c1c4a0',top=wood?'#997b53':gate?'#438f8f':l===DOCK?'#937755':'#65796f';
  if(gate){
   const Q=at((a+b)*.5,y,65), mist=g.createRadialGradient(Q[0],Q[1],1,Q[0],Q[1],110);
   mist.addColorStop(0,'#8de6ca3b');mist.addColorStop(1,'#8de6ca00');dot(Q[0],Q[1],110,mist);
  }
  shape([at(a,y,front),at(b,y,front),at(b-11,y+h,front),at(a+16,y+h+3,front)],wood?'#765842':gate?'#236d79':'#3b555a');
  shape([at(b,y,front),at(b,y,dep),at(b-9,y+h,dep),at(b-11,y+h,front)],wood?'#514238':gate?'#428a85':'#344950');
  face(a,b,y,front,dep,top);
  if(!wood&&!gate&&l!==DOCK){
   const [u,v]=at(a+14,y+h,front),[r,w]=at(b-15,y+h,front);
   shape([[u,v-3],[r,w-3],[r-15,w+12],[u+31,v+32],[u+17,v+10]],'#23434a');
   scenery.vine(u+9,v-6,32+rand(a)*29,b);
  }
  if(wood){
   for(let x=a+10;x<b;x+=14){
    line(x,y,front,x,y,dep,'#614e48',1.25);
    line(x+3,y,front+4,x+3,y,dep-7,'#e9bd7a80',1.0);
   }
   for(const x of [a+7,(a+b)*.5,b-7])line(x,y-38,dep-8,x,y+18,dep-8,'#76584c',4.5);
   line(a+7,y-31,dep-8,b-7,y-31,dep-8,'#ddc18d',1.6);
   poolTag(...at((a+b)*.5,y-64,71),'PASSERELLE HAUTE',false);
   return;
  }
  const rows=6;
  for(let j=0;j<rows;j++){
   const d0=front+3+j*21,D=Math.min(dep,d0+21);
   for(let i=0;i<Math.ceil((b-a)/26);i++){
    const x=a+i*26,X=Math.min(b,x+26),k=rand(i*8+j*4+y*.53);
    const col=gate?(k>.58?'#91dad254':k<.27?'#1e6a8260':'#bde9cd22'):(k>.62?'#b7b99448':k<.26?'#3e5a5466':'#708b7577');
    shape([at(x,y,d0),at(X,y,d0),at(X,y,D),at(x,y,D)],col);
    if(k>.39)line(x+2,y,D,X,y,D,gate?'#bcffe052':'#d7cfa562',.91);
    if(k<.35)line(x,y,d0,x,y,D,'#263f4c66',1);
   }
  }
  refractedRock(l);
  face(a,b,y,front,front+4,glow);
  line(a+1,y+4,front+1,b-2,y+4,front+1,gate?'#d0fff051':'#95b8a453',1.35);
  for(let x=a+17;x<b-8;x+=28){
   const k=rand(x+y);line(x,y+5,front,x+3,y+10+k*4,front,gate?'#74d2c890':'#1c3e4caa',.9);
   if(k>.25)line(x+6,y+11,front,x+15,y+12,front,'#bbc7a458',.91);
  }
  if(gate){
   for(let i=0;i<9;i++){
    const x=a+((motionOff?0:clock*(19+i%3*9))+i*39)%(b-a-17);
    line(x,y,18+i*11,x+10+(i%3)*3,y,18+i*11,'#ccffddae',1.3);
   }
  }else if(l.id==='mouth'||l.id==='east'||l.id==='secret'||l.id==='berth'||l.id==='shelf'){
   const x=l.id==='mouth'?a+30:l.id==='shelf'?a+21:b-24,q=at(x,y,dep-15);
   sceneProp(l.id==='secret'?6:2,...q,l.id==='berth'?38:30,y,l.id==='mouth');
  }
 }
 function lantern(l){
  const {lx,y,lamp}=l, on=Boolean(z.lit&(1<<lamp)),t=clock-z.pulse[lamp], p=at(lx,y,Z+27);
  if(p[1]<-45||p[1]>H+30)return;
  if(on){
   const beam=g.createRadialGradient(p[0],p[1]-34,3,p[0],p[1]-34,91);
   beam.addColorStop(0,'#d0ffa678');beam.addColorStop(.53,'#a1f8a424');beam.addColorStop(1,'#a1f8a400');
   dot(p[0],p[1]-34,91,beam);
   dot(p[0],p[1]-32,29+(motionOff?0:Math.sin(clock*4))*2,'#b1ffa03c');dot(p[0],p[1]-32,51,'#aafba41a');if(t<.74)dot(p[0],p[1]-32,26+55*t,'#c7ffb44c')}
  box(p[0]-13,p[1]-4,26,4,'#254a51');box(p[0]-3,p[1]-28,6,26,'#2c4951');
  box(p[0]-12,p[1]-42,24,21,'#304d51');box(p[0]-10,p[1]-41,20,19,on?'#aeef9a':'#78988a');box(p[0]-8,p[1]-39,16,15,on?'#efffaf':'#516d66');
  box(p[0]-2,p[1]-38,4,13,on?'#fffbd5':'#b8aa7b');
  shape([[p[0]-13,p[1]-41],[p[0],p[1]-49],[p[0]+13,p[1]-41]],'#274758');
  if(!on&&(lamp===0||z.lit===1)){const a=motionOff?0:Math.sin(clock*5)*3;shape([[p[0]-8,p[1]-68+a],[p[0]+8,p[1]-68+a],[p[0],p[1]-59+a]],'#ffdd94')}
 }
 function helper(){
  const p=at(815,1016,Z+22);if(seriesCast(2,...p,.91,-1))return;
  g.save();g.translate(...p);
  shape([[-18,-9],[-14,-60],[-6,-70],[12,-64],[21,-16],[11,-4]],'#58649a');
  shape([[-16,-47],[16,-50],[9,-19],[-9,-17]],'#b77c9d');
  shape([[-12,-65],[8,-67],[17,-58],[15,-48],[-4,-43],[-10,-49]],'#d59b80');
  shape([[-14,-63],[-13,-72],[-2,-77],[14,-71],[17,-61],[4,-66],[-6,-63],[-9,-45],[-19,-48]],'#514053');
  box(7,-59,3,4,'#243047');box(10,-51,4,2,'#f9ddaf');
  box(-10,-13,9,13,'#6b6d89');box(3,-13,9,13,'#4e5e74');
  box(-9,-47,17,13,'#e1aa78');box(-7,-44,7,1,'#bf766d');box(-7,-40,9,1,'#bf766d');box(2,-45,4,4,'#8db4a0');
  g.restore();
 }
 function zaciMiette(){
  if(z.guideOut&&z.swimming){
   const t=motionOff?0:clock,x=z.guideX,y=998+Math.sin(t*5.4)*7;
   return {x,y,q:at(x,y,Z+24),face:z.guideDir,overPool:true,guiding:true};
  }
  // After guiding the descent, Miette circles the pool instead of disappearing at the last ledge.
  if(z.lit===3&&z.y>850){
   const t=motionOff?0:clock;
   const x=735+Math.sin(t*1.48)*65,y=959+Math.sin(t*2.35)*24;
   return {x,y,q:at(x,y,Z+24),face:Math.cos(t*1.48)<0?-1:1,overPool:true};
  }
  const tx=z.lit===0?509: z.lit===1?663:696;
  const ty=z.lit===0?236: z.lit===1?Math.min(710,z.y+115):Math.min(935,z.y+123);
  const x=tx+(motionOff?0:Math.sin(clock*3)*17),y=ty+(motionOff?0:Math.sin(clock*7)*9);
  return {x,y,q:at(x,y,Z+24),face:1,overPool:false};
 }
 function mirrorLayer(){
  if(reflectionContext)return reflectionContext;
  reflectionCanvas=document.createElement?.('canvas');
  if(!reflectionCanvas)return null;
  reflectionCanvas.width=RWIDTH;reflectionCanvas.height=RHEIGHT;
  return reflectionContext=reflectionCanvas.getContext('2d',{alpha:true});
 }
 function captureWaterSprite(draw,finish=null){
  const ctx=mirrorLayer();
  if(!ctx)return false;
  const from=g;
  ctx.clearRect(0,0,RWIDTH,RHEIGHT);
  ctx.save();g=ctx;
  try{
   draw();
   // Only the captured silhouette receives the pool tint, never the main scene.
   ctx.globalCompositeOperation='source-atop';
   if(finish)finish();else box(0,0,RWIDTH,RHEIGHT,'#51bfbd42');
  }finally{g=from;ctx.restore()}
  return true;
 }
 function projectedReflection(row,line,actorDepth,bird){
  const plane=line+42-(actorDepth-Z)*.31;
  return Math.max(line+17,plane+(plane-row)*(bird?.59:.54)+3);
 }
 function poolSprite(x,y,anchor,alpha,compress,amplitude){
  if(alpha<.025||y+12<0||y-18>H||x<-60||x>W+60)return;
  const t=motionOff?0:clock;
  g.save();g.translate(x,y);g.scale(1,-1);
  const min=anchor===RFLOOR?7:12,max=anchor===RFLOOR?129:104,chunk=renderTier===0?12:8,depth=anchor-min;
  for(let v=min;v<max;v+=chunk){
   const height=Math.min(chunk,max-v), gap=Math.max(0,anchor-v), fade=clip(gap/depth,0,1);
   const wobble=Math.sin(t*5+v*.31+x*.006)*amplitude*(.36+fade*.71)+
     Math.sin(t*2.4-v*.17)*amplitude*.38;
   const opacity=1-fade*.57;
   g.globalAlpha=alpha*opacity*(.90+.10*Math.cos(t*3+v*.62));
   g.drawImage(reflectionCanvas,0,v,RWIDTH,height,-RWIDTH*.50+wobble,(v-anchor)*compress,RWIDTH,height*compress+.29);
  }
  g.restore();
 }
 function noteRing(i,x,y,here,pace){
  if(motionOff||mode!=='play')return;
  const interval=i===2?.62:lerp(.54,.235,smooth((pace-51)/170));
  if(here&&(!lastNear[i]||pace>44&&clock-lastRing[i]>=interval)&&clock-lastRing[i]>.18){
   lastRing[i]=clock;rings.push({x,y:y+z.cy,t:clock,wing:i===2,power:i===2?.71:clip(pace/220,.34,1)});
  }
  lastNear[i]=here;
 }
 function drawRings(line){
  rings=rings.filter(r=>clock-r.t<.98);
  if(motionOff||!rings.length)return;
  for(const r of rings){
   const age=clock-r.t,k=age/.98,y=r.y-z.cy,x=r.x+(r.wing?age*9:age*4);
   if(y<line+2||y>H+17)continue;
   for(let j=0;j<2;j++){
    const t=k-j*.20;
    if(t<0)continue;
    const rx=3+(r.wing?38:29)*smooth(t);
    const ry=1+rx*.183;
    g.save();g.globalAlpha=Math.sin(Math.PI*clip(t,0,1))*.55*r.power;
    g.strokeStyle=j?'#83e3d8':'#caffea';g.lineWidth=j?.68:1.04;
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
   }
  }
 }
 function reflections(m){
  const line=surfaceLine(hasArt(caveArt)?paintedWaterY():null);
  if(line>H-25)return;
  g.save();g.beginPath();g.rect(0,line,W,H-line);g.clip();
  const people=[
   {x:z.fx,y:z.fy,d:Z+14,id:1-hero,pace:z.paceF,land:z.land*.75,gait:z.gaitF,size:.75},
   {x:z.x,y:z.y,d:Z,id:hero,pace:Math.abs(z.vx),land:z.land,gait:z.gait,size:.87}
  ];
  for(const [index,p] of (z.swimming?[]:people).entries()){
   const [x,y]=at(p.x,p.y,p.d),ry=projectedReflection(y,line,p.d,false);
   const near=smooth((p.y-815)/172), alpha=.54*near;
   noteRing(index,x,Math.max(line+16,ry-8),p.y>945&&ry<H+5,p.pace);
   if(ry<H+1&&alpha>.03&&captureWaterSprite(()=>{
    seriesActor(RWIDTH*.5,RFLOOR,0,p.id,z.face,p.pace,!z.ground,p.land,p.gait,p.size,z.jumpFX,-z.v,null,null,true);
   }))poolSprite(x,ry,RFLOOR,alpha,.59,2.1);
  }
  if(m&&mode==='play'){
   const [x,y]=m.q,ry=projectedReflection(y,line,Z+24,true);
   const near=smooth((m.y-803)/151);
   noteRing(2,x,Math.max(line+22,ry+4),m.overPool&&ry<H+3,75);
   if(near>.07&&ry<H+14&&captureWaterSprite(()=>{
    const f=motionOff?0:Math.floor(clock*9)%2;
    if(!seriesCast(f,RWIDTH*.5,RBIRD,.84,m.face))bird(RWIDTH*.5,RBIRD,0);
   }))poolSprite(x,ry,RBIRD,.50*near,.62,3.2);
  }else lastNear[2]=false;
  drawRings(line);g.restore();
 }
 function drawBird(m){
  if(m&&m.q[1]>-70&&m.q[1]<H+70){
   if(m.guiding)guideSparkles(m.q[0],m.q[1]+13,m.face,.83);
   seriesBird(m.x,m.y-z.cy,Z+24,.84,m.face);
   wingCue(...m.q,Math.hypot(m.x-z.x,m.y-z.y));
  }
 }
 function poolLight(actorX,amount){
  const t=motionOff?0:clock;
  const bounce=g.createLinearGradient(0,RFLOOR-119,0,RFLOOR);
  bounce.addColorStop(0,'#419caa00');bounce.addColorStop(.33,'#67d9c31a');
  bounce.addColorStop(.71,'#86f9de64');bounce.addColorStop(1,'#44e9dc8c');
  g.globalAlpha=amount*.53;box(0,0,RWIDTH,RHEIGHT,bounce);
  for(let i=0;i<4;i++){
   const pen=RFLOOR-11-i*21+Math.sin(t*2.7+i*2.2+actorX*.038)*(3.1+i*.58);
   const end=pen-10-Math.sin(i*1.72+t*1.9)*5;
   const band=g.createLinearGradient(0,pen-6,0,pen+17);
   band.addColorStop(0,'#93ffe700');band.addColorStop(.42,'#abffe0af');band.addColorStop(1,'#74f3dc00');
   g.globalAlpha=amount*(.59-i*.12)*(1+Math.sin(t*2+i*1.6)*.18);
   shape([[0,pen-3],[RWIDTH*.48,end+5],[RWIDTH,end+6],[RWIDTH,end+16],[RWIDTH*.53,end+14],[0,pen+8]],band);
  }
  g.globalAlpha=1;
 }
 function drawLitHero(x,y,d,id,pace,landing,gait,size,watch){
  const amount=smooth((y-592)/398);
  if(amount<.04||!mirrorLayer()){
   seriesActor(x,y-z.cy,d,id,z.face,pace,!z.ground,landing,gait,size,z.jumpFX,-z.v,null,watch);return;
  }
  const p=P(x,y-z.cy,d);
  gazeFor(id,z.ground&&pace<20&&landing<=.03&&z.jumpFX.land<=0,watch,...p,size);
  if(captureWaterSprite(
   ()=>seriesActor(RWIDTH*.5,RFLOOR,0,id,z.face,pace,!z.ground,landing,gait,size,z.jumpFX,-z.v,null,null,true),
   ()=>poolLight(x,amount)
  ))g.drawImage(reflectionCanvas,p[0]-RWIDTH*.5,p[1]-RFLOOR);
 }
 function splashMark(hit){
  if(!hit)return;
  const duration=z.t-hit.t;
  if(duration<0||duration>.80)return;
  const [x,y]=at(hit.x,WATER-5,Z),force=hit.force;
  g.save();
  for(let i=0;i<3;i++){
   const t=(duration-i*.069)/.69;
   if(t<0||t>=1)continue;
   const r=(9+(72+i*3)*smooth(t))*(.79+.27*force);
   g.globalAlpha=(1-t)*(.56-i*.093);
   g.strokeStyle=i===0?'#d9fff0':'#7ee2d8';g.lineWidth=i===0?1.6:1.04;
   g.beginPath();g.ellipse(x+hit.dir*(i*2+t*9),y+i*1.8,r,r*.23,0,0,Math.PI*2);g.stroke();
  }
  if(duration<.32){
   const t=duration/.32,arc=Math.sin(Math.PI*smooth(t));
   const width=12+t*34,height=21*arc*(.54+force*.55),base=y+1;
   g.globalAlpha=(1-t)*.77;
   shape([[x-width,base],[x-width*.76,base-height*.62],[x-width*.49,base-height],
    [x-width*.22,base-height*.36],[x+width*.02,base-height*.77],[x+width*.25,base-height*.35],
    [x+width*.52,base-height*.91],[x+width*.68,base-height*.53],[x+width,base],[x+3,base+6]],'#b2fff0');
   g.globalAlpha=(1-t)*.37;ln(x-width*.46,base-3,x+width*.52,base-2,'#f1fff0',2.2);
  }
  if(!motionOff)for(let i=0;i<23;i++){
   const k=rand(hit.seed+i*137),r=rand(hit.seed+i*349+5),life=.38+r*.33,t=duration-i%4*.014;
   if(t<0||t>=life)continue;
   const speed=(.72+force*.37), vx=(k-.50)*235+hit.dir*26;
   const dx=vx*t*speed,dy=-(62+r*168)*t*speed+255*t*t;
   if(dy>9)continue;
   const f=1-t/life,px=x+dx,py=y+dy,radius=(1.25+k*2.13)*(.70+f*.42);
   g.globalAlpha=f*.83;
   ln(px,py,px-vx*.023,py+3+f*2.8,i%4?'#b9fff0':'#edfff7',radius*.72);
   dot(px,py,radius,i%3?'#a1f7e6':'#e3ffef');
  }
  g.restore();
 }
 function poolTag(x,y,text,focus=false){
  if(y<-20||y>H-25)return;
  g.save();g.font='800 14px system-ui, sans-serif';g.textBaseline='middle';
  const w=g.measureText(text).width+18;
  box(x-w*.5,y,w,24,'#0c2731ed');
  box(x-w*.5,y,3,24,focus?'#aefbe1':'#ffd78b');
  g.fillStyle=focus?'#d3ffed':'#ffe6b4';g.textAlign='center';g.fillText(text,x+1,y+12);g.restore();
 }
 function ladders(){
  for(const q of LADDERS.filter(unlocked)){
   const top=q.floor.y-26,base=WATER+2,d=Z+3,wide=13,hit=z.swimming&&nearLadder()===q;
   const a=at(q.x,top,d);
   if(a[1]>H+35)continue;
   for(const off of [-wide,wide]){
    line(q.x+off,top,d,q.x+off+2,base,d,'#263b3d',5.5);
    line(q.x+off,top,d,q.x+off+2,base,d,'#d7ad6e',2.4);
   }
   for(let v=top+9;v<base-4;v+=11)line(q.x-wide,v,d-.70,q.x+wide+1,v,d-.70,'#e5c992',2.45);
   dot(a[0],a[1]-3,5,hit||q===LADDER_EXIT?'#caffea':'#ffe7a7');
   if(z.swimming)poolTag(a[0],a[1]-31,hit?'ÉCHELLE · SAUTER':q.floor===DOCK?'PONTON DE SECOURS':'ÉCHELLE VERTE',hit||q===LADDER_EXIT);
  }
  if(Math.abs(z.y-DOCK.y)>132&&z.transfer?.kind!=='hoist')return;
  const t=at(HOIST,DOCK.y,Z+28);
  ln(t[0]-4,t[1]-4,t[0]-4,-20,'#667e73c4',1.8);ln(t[0]+4,t[1]-4,t[0]+4,-20,'#b3b58a99',1.25);
  box(t[0]-16,t[1]-23,32,14,'#5b5149');box(t[0]-15,t[1]-23,30,3,'#e9bd7a');
  dot(t[0],t[1]-15,5,'#ffdea4');
  if(z.ground&&z.floor===DOCK)poolTag(t[0],t[1]-57,'TREUIL DE RETOUR',Math.abs(z.x-HOIST)<25);
 }
 function basinCurrentArt(){
  if(!poolOpen()||z.cy<410)return;
  const [x,y]=at(LADDER_EXIT.x,WATER,Z+15);
  const recent=z.t<.01?0:Math.max(0,1-(clock-z.pulse[1])/2.3);
  const gleam=g.createRadialGradient(x,y-34,3,x,y-34,105);
  gleam.addColorStop(0,'#baffbd9c');gleam.addColorStop(.38,'#6ce0ad43');gleam.addColorStop(1,'#6ce0ad00');
  dot(x,y-34,105,gleam);
  shape([[x-36,y+4],[x-33,y-46],[x-22,y-66],[x-4,y-75],[x+13,y-71],[x+32,y-53],[x+36,y+4]],'#153b40eb');
  g.beginPath();g.moveTo(x-32,y);g.lineTo(x-30,y-45);
  g.quadraticCurveTo(x,y-102,x+30,y-49);g.lineTo(x+33,y);
  g.strokeStyle='#9cecaf';g.lineWidth=2.1+recent*1.6;g.stroke();
  g.beginPath();g.ellipse(x,y-2,41,12,0,0,Math.PI*2);g.strokeStyle='#b5ffe697';g.lineWidth=1.5;g.stroke();
  if(recent>0&&!motionOff){
   const source=at(L2.lx,L2.y-27,Z+22);
   g.save();g.globalAlpha=recent*.37;
   shape([source,[x-59,y-10],[x+43,y+1]],'#ceffab');
   line(L2.lx,L2.y-27,Z+22,LADDER_EXIT.x,WATER-9,Z+15,'#ecffbf',1.5);
   g.restore();
  }
  for(const [a,b,dir,count,ink,alt] of [[387,698,1,18,'#b4ffed','#5fdbc6'],[881,740,-1,9,'#a9d8fc','#729acb']]){
   const sign=motionOff?0:clock*(dir>0?.51:.35);
   for(let i=0;i<count;i++){
    const u=((i*.174+sign)%1+1)%1;
    const px=lerp(a,b,u),d=Z+34+(i%3)*15;
    const [X,Y]=at(px,WATER+7+(i%4)*4-13*u,d);
    const rad=1.2+rand(i+411)*2.25;
    g.save();g.globalAlpha=.35+Math.sin(Math.PI*u)*.58;
    dot(X,Y,rad,ink);dot(X-dir*(6+i%3),Y+2,rad*.58,alt);g.restore();
   }
   for(let i=1;i<=3;i++){
    const u=i*.235,px=lerp(a,b,u),[X,Y]=at(px,WATER+6,Z+34);
    ln(X-dir*7,Y-4,X,Y,alt,2);ln(X,Y,X-dir*7,Y+4,ink,1.8);
   }
  }
  if(!z.swimming)poolTag(x-320,y-162,'RACCOURCI PAR L’EAU',true);
  if(z.ground&&z.floor===L2)poolTag(...at(L2.a+25,L2.y-113,Z+31),'← VERS LE BASSIN',true);
  if(z.ground&&z.floor===CHOICE){
   poolTag(...at(377,CHOICE.y-46,Z+18),'↓ PLONGER',true);
  }
 }
 function swimWake(px,py,phase,dir,quantity){
  if(motionOff)return;
  for(let i=0;i<3;i++){
   const k=((clock*(quantity>.26?1.95:.97)+phase*.17+i/3)%1+1)%1;
   const w=10+k*(14+quantity*27),r=2+k*(4+quantity*5);
   g.save();g.globalAlpha=(1-k)*(.22+quantity*.40);
   g.strokeStyle=i===0?'#d9fff0':'#91ded6';g.lineWidth=i===0?1.12:.85;
   g.beginPath();g.ellipse(px-dir*(5+k*(17+quantity*20)),py+2+k*3,w,r,0,0,Math.PI*2);g.stroke();g.restore();
  }
 }
 function swimmer(x,id,pace,gait,follow=false,plane=null){
  const [px,py]=plane===null?P(x,SWIM_Y-z.cy,Z+(follow?12:0)):[x,plane-(follow?5:0)];
  const moving=clip(pace/146,0,1), k=(id?.89:1)*(follow?.80:.91),frame=moving>.20?1+Math.floor(gait*2.7)%2:0;
  const settle=plane!==null&&z.mark===z.riddle&&!swimDirection()?clip(z.dwell/LISTEN,0,1):0;
  const cheer=plane!==null&&z.markPulse?.ok?smooth(1-(z.t-z.markPulse.t)/.46):0;
  const age=plane===null?Infinity:cheerAge()-(follow?.055:0);
  const happy=age>=0&&age<(motionOff?.57:CHEER_TIME)&&!(moving>.81&&age>.69);
  const lift=happy?(motionOff?0:Math.sin(Math.PI*smooth(age/CHEER_TIME))*14):0;
  const bob=motionOff?0:Math.sin(clock*(moving>.25?8.7:3.3)+(follow?1.2:0))*(1.15+moving*1.65)*(1-settle*.75)-cheer*4.5-lift;
  const cheerful=happy&&hasArt(cheerAtlas),atlas=cheerful?cheerAtlas:swimAtlas;
  const pose=cheerful?(age<.48?0:1):happy||cheer>.55?2:frame;
  const face=happy&&moving<.27?(Math.sign((follow?z.x:z.fx)-x)||z.face):z.face;
  swimWake(px,py,gait,z.face,moving);
  if(hasArt(atlas)){
   const w=SW*k,h=SH*k;
   // Show the head and stroke above the waterline, and a muted edge just below it.
   for(let i=0;i<2;i++){
    g.save();g.beginPath();g.rect(px-w, i===0?py-88:py,2*w,i===0?88:9);g.clip();
    if(i===1)g.globalAlpha=.35;
    g.translate(px,py+bob);g.scale(face,1);
    g.drawImage(atlas,pose*SW,id*SH,SW,SH,-w*.5,-h*.78,w,h);g.restore();
   }
  }else{
   g.save();g.beginPath();g.rect(px-60,py-78,120,78);g.clip();
   seriesActor(px,py+46+bob,0,id,z.face,pace,false,0,gait,k,null,0,null,null,true);
   g.restore();
  }
  ln(px-9,py+1,px+8,py+.5,'#b6f3dd7b',1.0);
  if(happy&&!motionOff){
   const u=age/CHEER_TIME,alpha=Math.sin(Math.PI*clip(u,0,1));
   g.save();g.globalAlpha=alpha*.92;
   for(let i=0;i<4;i++){
    const X=px+(i<2?-1:1)*(17+i%2*13+u*12),Y=py-62-i%2*12-u*7;
    const c=i%2?'#aaf4d6':'#fff0ab';
    ln(X-2,Y,X+2,Y,c,1.3);ln(X,Y-3,X,Y+3,c,1.25);
   }
   g.restore();
  }
 }
 function risingTray(q){
  if(q?.kind!=='hoist')return;
  const d=Z-15;
  face(z.x-62,z.x+32,z.y,d,d+84,'#9b7955');
  line(z.x-62,z.y+1,d,z.x+32,z.y+1,d,'#efd198',3.3);
  const p=at(z.x,z.y,d+84);
  ln(p[0]-25,p[1],p[0]-25,-14,'#c7bd92a9',1.3);
  ln(p[0]+17,p[1],p[0]+17,-14,'#c7bd92a9',1.3);
 }
 function waterDoor(){
  if(!z.swimming)return;
  const [x,y]=P(893,SWIM_Y-z.cy,Z);
  if(y<-20||y>H+55)return;
  const glow=g.createRadialGradient(x+4,y-15,2,x+4,y-15,46);
  glow.addColorStop(0,'#13828f81');glow.addColorStop(1,'#0c526300');
  dot(x+4,y-15,46,glow);
  // The rock lip overlaps the near bank, with a low opening at water level.
  shape([[x-53,y+5],[x-42,y-13],[x-34,y-39],[x-13,y-52],[x+15,y-47],
   [x+29,y-65],[x+43,y-61],[x+85,y-78],[W+24,y+12],[x+36,y+10]],'#364f4bd1');
  shape([[x-42,y-15],[x-34,y-39],[x-13,y-52],[x+13,y-48],[x+31,y-55],
   [x+44,y-48],[x+14,y-40],[x-13,y-39],[x-25,y-22]],'#70846bac');
  shape([[x-37,y+4],[x-27,y-20],[x-15,y-32],[x+3,y-39],[x+22,y-33],
   [x+41,y-35],[x+54,y-17],[x+49,y+7]],'#102c35ee');
  ln(x-35,y+2,x-26,y-19,'#739486a0',1.8);
  ln(x-25,y-20,x-12,y-32,'#8ca38498',1.7);
  ln(x-44,y-13,x-35,y-29,'#93a37a81',1.25);
  for(let i=0;i<5;i++){
   const k=i===0?0:Math.sin(i*3.1)*12;
   ln(x+4+i*8,y-42,x+8+i*8+k,y-11,'#284740',4.3);
   ln(x-41+i*18,y+8+(i%2)*2,x-25+i*18,y+8+(i%2)*2,'#9bffe6a1',i%3===0?1.5:.85);
  }
  if(z.x>793){
   const t=motionOff?0:clock*3.3;
   dot(x-24,y-14+Math.sin(t)*3,2.4,'#e1ffca');
   dot(x-15,y-20+Math.sin(t+1)*3,1.3,'#83fed8');
  }
 }
 function passageFade(){
  const t=z.t-z.pocketFade;
  if(z.pocketFade<0||t>=.26||motionOff)return;
  g.save();g.globalAlpha=.73*(1-smooth(t/.26));box(0,0,W,H,'#062029');g.restore();
 }
 function glyphIcon(id,x,y,scale,ink){
  g.save();g.translate(x,y);g.scale(scale,scale);
  g.strokeStyle=ink;g.lineWidth=2;g.lineJoin='round';g.lineCap='round';
  g.beginPath();
  if(id==='goutte'){
   g.moveTo(0,-10);g.bezierCurveTo(-3,-5,-7,-1,-7,3);g.bezierCurveTo(-7,12,7,12,7,3);g.bezierCurveTo(7,-1,3,-5,0,-10);
  }else if(id==='vague'){
   for(const a of [-4,3]){
    g.moveTo(-10,a+2);g.bezierCurveTo(-6,a-5,-3,a-5,0,a);
    g.bezierCurveTo(3,a+5,7,a+4,10,a-1);
   }
  }else{
   for(let j=0;j<=32;j++){
    const t=j/32,p=t*Math.PI*3.6,r=1+9*t;
    const a=Math.cos(p)*r,b=Math.sin(p)*r;if(!j)g.moveTo(a,b);else g.lineTo(a,b);
   }
  }
  g.stroke();g.restore();
 }
 function waveGlyphs(){
  if(z.wetStamp)return;
  const t=motionOff?0:clock,pulse=chorus(revealAge());
  for(const [i,q] of GLYPHS.entries()){
   const got=i<z.riddle, aim=z.mark===i&&!got, active=i===z.riddle;
   const y=PASSAGE.water+(active?11:23);
   const spread=53+pulse*32;
   const glow=g.createRadialGradient(q.x,y,2,q.x,y,spread);
   glow.addColorStop(0,q.ink+(pulse>.30?'bd':got?'60':aim?'53':'33'));glow.addColorStop(1,q.ink+'00');
   g.save();g.translate(q.x,y);g.scale(1,.36);g.translate(-q.x,-y);dot(q.x,y,spread,glow);g.restore();
   if(pulse>0){
    g.save();g.globalAlpha=pulse*.85;
    g.strokeStyle=q.ink;g.lineWidth=2.1;
    g.beginPath();g.ellipse(q.x,y,35+pulse*22,12.5+pulse*8,0,0,Math.PI*2);g.stroke();
    g.beginPath();g.ellipse(q.x,y,45+pulse*31,15+pulse*9,0,0,Math.PI*2);g.stroke();
    g.restore();
   }
   g.save();g.strokeStyle=got?q.ink:'#94d4cda9';g.lineWidth=got?1.9:1;
   if(!active){g.beginPath();g.ellipse(q.x,y,35,12.5,0,0,Math.PI*2);g.stroke()}
   if(z.markPulse?.i===i){
    const age=(z.t-z.markPulse.t)/.87;
    if(age<1){
     g.globalAlpha=(1-age)*.8;g.strokeStyle=z.markPulse.ok?q.ink:'#ffbf88';g.lineWidth=1.35;
     g.beginPath();g.ellipse(q.x,y,33+(motionOff?0:age*41),12+(motionOff?0:age*15),0,0,Math.PI*2);g.stroke();g.globalAlpha=1;
    }
   }
   g.restore();
   glyphIcon(q.id,q.x,y,.92+.43*pulse,got?'#f8ffde':q.ink);
   g.save();g.globalAlpha=.29;g.translate(q.x+Math.sin(t*2+i)*1.6,y+14);g.scale(1,-.38);
   glyphIcon(q.id,0,0,.91,q.ink);g.restore();
   if(aim&&!active){
    g.save();g.font='800 16px system-ui, sans-serif';g.textAlign='center';g.fillStyle='#ffecc2';
    g.fillText(q.word,q.x,y+38);g.restore();
   }
  }
 }
 function engravedOrder(){
  if(z.wetStamp||z.riddle===GLYPHS.length)return;
  const x=W*.5,y=215,w=509;
  g.save();g.font='750 15px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';
  box(x-w/2,y-2,w,72,'#0c252cdd');
  ln(x-w/2+1,y-2,x+w/2-1,y-2,'#83bdaf8f',1.25);
  ln(x-w/2+1,y+70,x+w/2-1,y+70,'#355a626e',1);
  g.fillStyle='#fff1ca';g.fillText(VERSE,x,y+14);
  for(const [i,q] of GLYPHS.entries()){
   const X=x+(i-1)*167;
   dot(X,y+47,14,i<z.riddle?'#32786c':'#244952');
   glyphIcon(q.id,X,y+47,.88,i<z.riddle?'#fff5ba':q.ink);
   if(i<GLYPHS.length-1){
    const u=X+73,Y=y+47;
    ln(u-11,Y,u+11,Y,'#b1d9cb',1.1);ln(u+7,Y-4,u+11,Y,'#b1d9cb',1.1);ln(u+7,Y+4,u+11,Y,'#b1d9cb',1.1);
   }
  }
  g.restore();
 }
 function currentGuide(){
  const q=activeReflection();
  if(!q)return;
  const x=q.x,y=PASSAGE.water+11,t=motionOff?0:clock;
  const dx=x-z.x,near=Math.abs(dx)<=HALO||z.mark===z.riddle&&z.dwell>0;
  const progress=near?clip(z.dwell/LISTEN,0,1):0;
  // The halo matches the actual interaction width and sits on the swimmers' waterline.
  const ray=g.createLinearGradient(x,y-70,x,y+11);
  ray.addColorStop(0,'#83ffe900');ray.addColorStop(.64,'#93ffe536');ray.addColorStop(1,'#bcffe842');
  shape([[x-12,y-67],[x+11,y-67],[x+HALO,y+2],[x-HALO,y+2]],ray);
  g.save();
  g.beginPath();g.ellipse(x,y,HALO,19,0,0,Math.PI*2);g.fillStyle=near?'#57e5b455':'#79ead834';g.fill();
  g.strokeStyle=near?'#d7ffe2':'#a0ffe9';g.lineWidth=near?3.2:2.1;g.stroke();
  g.beginPath();
  g.ellipse(x,y,HALO+6+(motionOff?0:Math.sin(t*5)*3),23,0,0,Math.PI*2);
  g.strokeStyle='#7adae17d';g.lineWidth=1.2;g.stroke();
  if(progress>0){
   g.beginPath();g.ellipse(x,y,HALO+1,19,0,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);
   g.strokeStyle='#fff0a5';g.lineWidth=4.2;g.stroke();
  }
  g.restore();
  if(!near){
   const sign=Math.sign(dx),length=Math.abs(dx);
   // Three little currents flow from the swimmer toward the active halo.
   for(let i=0;i<4;i++){
    const u=(t*1.55+i*.25)%1,head=z.x+sign*(25+u*Math.max(3,Math.min(length-64,168)));
    const Y=y+30+Math.sin(u*Math.PI)*8, a=.35+Math.sin(Math.PI*u)*.52;
    g.save();g.globalAlpha=a;g.strokeStyle='#dbffe6';g.lineWidth=1.95;g.lineCap='round';
    g.beginPath();g.moveTo(head-sign*7,Y-4);g.lineTo(head,Y);g.lineTo(head-sign*7,Y+4);g.stroke();g.restore();
   }
  }
  const bob=motionOff?0:Math.sin(t*4.4)*3;
  const label=near?(swimDirection()?'RELÂCHE LA FLÈCHE':'RESTE ICI'):
    (z.riddle+1)+' / 3  ·  '+q.word.toUpperCase();
  poolTag(x,y-89+bob,label,true);
  shape([[x-7,y-59+bob],[x+7,y-59+bob],[x,y-50+bob]],'#d6ffe8');
 }
 function stampArt(x,y,angle,size){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
  const p=[[-19,-10],[-13,-17],[13,-17],[19,-10],[19,10],[13,17],[-13,17],[-19,10]];
  g.save();g.translate(1,3);shape(p,'#614661');g.restore();
  shape(p,'#fff2bd');shape(p.map(([a,b])=>[a*.83,b*.77]),'#177c83');
  for(let i=0;i<3;i++){const Y=-6+i*6;
   ln(-11,Y,-4,Y-2,'#d7ffe9',1.45);ln(-4,Y-2,3,Y+1,'#a9efdc',1.45);ln(3,Y+1,11,Y-1,'#d5fff1',1.45);
  }
  g.restore();
 }
 function revealCurrent(){
  const age=revealAge(),light=chorus(age);
  if(!light||z.wetStamp)return;
  const x=PASSAGE.stamp,y=PASSAGE.water;
  // All three reflections peak at the same instant, then feed the same point on the surface.
  const flow=smooth((age-.13)/.45)*(1-smooth((age-.71)/.55));
  if(flow>0)for(const [i,q] of GLYPHS.entries()){
   const reach=smooth((age-.12)/.39),tail=clip(reach-.48,0,1);
   const p=(u)=>[lerp(q.x,x,u),lerp(y+23,y,u)+Math.sin(u*Math.PI)*39+
    Math.sin(u*19-age*14+i*1.3)*5*Math.sin(Math.PI*u)];
   g.save();g.globalAlpha=flow*.68;g.strokeStyle=q.ink;g.lineWidth=2.1;g.lineCap='round';
   g.beginPath();for(let j=0;j<=16;j++){const point=p(lerp(tail,reach,j/16));if(j)g.lineTo(...point);else g.moveTo(...point)}g.stroke();
   for(let j=0;j<4;j++){const a=p(lerp(tail,reach,(j+1)/4));dot(...a,1.3+j*.33,'#f4ffdf')}
   g.restore();
  }
  const impact=age-.43;
  if(impact>0&&impact<.78){
   const p=impact/.78;
   g.save();
   for(let j=0;j<3;j++){
    const u=p-j*.145;if(u<0||u>=1)continue;
    g.globalAlpha=(1-u)*.80;g.lineWidth=1.55;g.strokeStyle=j?'#97ecd8':'#fff0bb';
    g.beginPath();g.ellipse(x,y,9+u*77,2.4+u*15,0,0,Math.PI*2);g.stroke();
   }
   for(let j=0;j<14;j++){
    const a=rand(j*107+6),b=rand(j*259+308),u=impact-j%4*.019;
    if(u<0||u>.48)continue;
    const px=x+(a-.50)*151*u,py=y-(55+b*112)*u+204*u*u;
    if(py>y+8)continue;
    g.globalAlpha=(1-u/.48)*(.48+a*.4);dot(px,py,1.35+b*1.55,j%4?'#b4ffe5':'#fff2b5');
   }
   g.restore();
  }
 }
 function passageStamp(){
  const t=motionOff?0:clock;
  const x=PASSAGE.stamp,y=PASSAGE.water-70+(motionOff?0:Math.sin(t*2.8)*4);
  if(!z.wetStamp&&z.riddle<GLYPHS.length){
   // The stone frame shows the same three marks instead of pretending the reward is collectible.
   const glow=g.createRadialGradient(x,y,3,x,y,48);
   glow.addColorStop(0,'#83eddb46');glow.addColorStop(1,'#58babc00');dot(x,y,48,glow);
   shape([[x-22,y-14],[x-11,y-20],[x+11,y-20],[x+22,y-14],[x+22,y+15],[x+11,y+20],[x-11,y+20],[x-22,y+15]],'#203e47');
   ln(x-21,y+15,x+21,y+15,'#99bc9b91',1);
   for(const [i,q] of GLYPHS.entries())glyphIcon(q.id,x+(i-1)*13,y,.40,i<z.riddle?'#ffe9a8':'#699c95');
  }else if(!z.wetStamp){
   const age=revealAge(),rising=!motionOff&&age<STAMP_RISE;
   const u=rising?smooth((age-.17)/.79):1;
   const yr=rising?lerp(PASSAGE.water+45,y,u):y;
   const angle=-.07+Math.sin(t*1.6)*.06+(1-u)*.27;
   const size=.84+.16*u;
   const visible=!rising||age>.16;
   if(visible){
    const glow=g.createRadialGradient(x,yr,2,x,yr,58);
    glow.addColorStop(0,yr>PASSAGE.water?'#8cffde60':'#ffe7a76c');
    glow.addColorStop(.52,yr>PASSAGE.water?'#67dbc23a':'#ffd99131');
    glow.addColorStop(1,'#f4d18400');dot(x,yr,58,glow);
    g.save();g.beginPath();g.rect(0,0,W,PASSAGE.water);g.clip();
    stampArt(x,yr,angle,size);
    g.restore();
    if(yr+22>PASSAGE.water){
     g.save();g.beginPath();g.rect(0,PASSAGE.water,W,H-PASSAGE.water);g.clip();
     g.globalAlpha=.43;stampArt(x+Math.sin(age*20)*2.8,yr+2,angle,size);g.restore();
    }
   }
  }else if(z.stampGlow>=0&&z.t-z.stampGlow<.77&&!motionOff){
   const u=(z.t-z.stampGlow)/.77;
   g.save();g.globalAlpha=1-u;
   for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2,r=14+u*(32+i%4*7);
    dot(x+Math.cos(a)*r,y+Math.sin(a)*r*.77,2.6*(1-u)+.7,i%3?'#ffeead':'#9af2cf');
   }
   g.restore();
  }
 }
 function guideSparkles(x,y,face,size=1){
  const time=motionOff?0:clock;
  for(let i=0;i<6;i++){
   const k=(time*1.2+i*.166)%1,u=10+k*69;
   const X=x-face*u,Y=y+Math.sin(k*4.2)*9+i%2*4,r=(2.65-k*1.43)*size;
   g.save();g.globalAlpha=(1-k)*.73;
   shape([[X-r,Y],[X,Y-r*1.3],[X+r,Y],[X,Y+r*1.3]],i%2?'#ffda79':'#ddfff1');g.restore();
  }
 }
 function passageMiette(){
  if(!z.wetStamp||mode==='win')return;
  const age=cheerAge(),fade=motionOff?1:smooth((age-.06)/.32);
  if(fade<=.01)return;
  const t=motionOff?0:clock;
  const x=clip(z.guideX,PASSAGE.door-42,856),y=PASSAGE.water-99+Math.sin(t*5.3)*7-
   (motionOff?0:Math.sin(Math.PI*smooth(age/.88))*26);
  g.save();g.globalAlpha=fade;
  guideSparkles(x,y+12,-1);
  const frame=motionOff?1:Math.floor(clock*10)%2;
  if(!seriesCast(frame,x,y,.81,-1))bird(x,y,0);
  g.restore();
  wingCue(x,y,Math.hypot(x-z.x,(y-PASSAGE.water+38)*.7),age<.78);
 }
 function passagePaint(){
  const t=motionOff?0:clock;
  const line=PASSAGE.water-24;
  if(hasArt(passageArt)){
   g.imageSmoothingEnabled=true;g.drawImage(passageArt,0,0,W,H);
  }else{
   const air=g.createLinearGradient(0,0,0,H);
   air.addColorStop(0,'#192a38');air.addColorStop(.61,'#103645');air.addColorStop(1,'#13575e');
   box(0,0,W,H,air);
   for(let i=0;i<23;i++){
    const k=rand(i*89),x=i*47,y=20+k*172;
    shape([[x-42,0],[x+31,0],[x+62,y-8],[x+24,y+17],[x-14,y]],i%2?'#314746':'#3e504d');
   }
   shape([[0,94],[108,148],[169,225],[155,line],[0,line]],'#122a32');
  }
  const shade=g.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#101d2b37');shade.addColorStop(.42,'#08323d17');shade.addColorStop(.73,'#226b6732');shade.addColorStop(1,'#072c476b');
  box(0,0,W,H,shade);
  for(let i=0;i<31;i++){
   const k=rand(i*34),x=((i*137+(i%3+2)*t*2.6)%1040)-33,y=line+5+rand(i*83)*(H-line-8);
   ln(x,y,x+12+49*k,y+(k-.55),i%4?'#aaf4d85d':'#fae2ad73',.72+k*.53);
  }
  engravedOrder();currentGuide();waveGlyphs();revealCurrent();
  swimmer(z.fx,1-hero,z.paceF,z.gaitF,true,PASSAGE.water);
  swimmer(z.x,hero,Math.abs(z.vx),z.gait,false,PASSAGE.water);
  passageStamp();passageMiette();
  if(z.wetStamp)poolTag(133,line-79,'← SORTIE VERS LE BASSIN',true);
  else if(z.x<275)poolTag(133,line-77,'← BASSIN');
  sunMotes(false);passageFade();
 }
 function paint(){
  const pCam=cam;cam=0;
  if(z.pocket){passagePaint();cam=pCam;return}
  const foot=at(z.x,z.y,Z),px=clip(foot[0],110,850),py=clip(foot[1]+35,245,446);
  g.save();g.translate(px*(1-lens),py*(1-lens));g.scale(lens,lens);
  const m=zaciMiette(), watch=z.gate<=0?m?.q:null;
  cave();
  scenery.rays(381,-z.cy*.35,520,'#fff4bf3a');
  for(let i=0;i<8;i++){
   const x=(i%2?735:80)+rand(302+i)*130;
   const y=((i*173+scenery.time()*135)%680)-z.cy*.21;
   ln(x,y,x-1,y+9,'#a4f6ff93',1.6);
  }
  reflections(m);splashMark(impact);waterDoor();basinCurrentArt();
  active().sort((a,b)=>a.y-b.y).forEach(shelf);lantern(L1);lantern(L2);ladders();risingTray(z.transfer);
  if(!z.secret&&Math.abs(ALCOVE.y-z.cy-H*.5)<H*.65)postcard(826,ALCOVE.y-z.cy-46+Math.sin(clock*4)*3,Z,true);
  if(poolOpen()&&z.cy>410)helper();
  if(z.swimming){
   swimmer(z.fx,1-hero,z.paceF,z.gaitF,true);swimmer(z.x,hero,Math.abs(z.vx),z.gait);
  }else if(z.transfer?.kind==='hoist'){
   seriesActor(z.fx,z.y-z.cy,Z+14,1-hero,z.face,0,false,0,z.gaitF,.75);
   seriesActor(z.x,z.y-z.cy,Z,hero,z.face,0,false,0,z.gait,.87);
  }else{
   if(z.ground)shadow(z.x,z.y-z.cy,Z,25,.38);
   drawLitHero(z.fx,z.fy,Z+14,1-hero,z.paceF,z.land*.75,z.gaitF,.75,watch);
   drawLitHero(z.x,z.y,Z,hero,Math.abs(z.vx),z.land,z.gait,.87,watch);
  }
  if(mode!=='win')drawBird(m);
  for(const d of z.drops){const q=at(d.x,d.y,Z);box(...q,2+d.t*3,2+d.t*3,d.c)}
  mietteSecrets.paint("1-2",...at(859,ALCOVE.y-26,Z));sunMotes(false);g.restore();passageFade();cam=pCam;
 }
 $('#zaciEntry').onclick=()=>intro();
 return {intro,pause:pauseLevel,jump:()=>{z.buff=.17},grace,paint,tick,hud, snapshot:()=>({...z,lens})};
})();
