'use strict';

window.holbox = (() => {
 const titles = ['La Passe des brumes','Les Reflets de la mangrove','Le Feu des couleurs'];
 const arts = ['holbox-brume.webp','holbox-mangrove.webp','holbox-phare.webp'].map(artAsset);
 const keys = ['brume','mangrove','feu'].map(name=>'miette-holbox-'+name+'-v1');
 const buoys = [
  {x:431,y:268,label:'Lune',icon:'☾',ink:'#c8d8ff',phase:.6},
  {x:858,y:382,label:'Étoile',icon:'✦',ink:'#ffe3a2',phase:2.7},
  {x:1303,y:297,label:'Soleil',icon:'☀',ink:'#ffa693',phase:4.1}
 ];
 const mirrors = [
  {x:489,y:390,label:'Racines',icon:'≋',ink:'#a7e8ba'},
  {x:904,y:256,label:'Canopée',icon:'◇',ink:'#f4d296'},
  {x:1241,y:392,label:'Reflet',icon:'✦',ink:'#aee7fa'}
 ];
 const blocks = [
  {x:344,y:369,rx:72,ry:27},{x:637,y:256,rx:89,ry:30},
  {x:785,y:392,rx:62,ry:27},{x:1044,y:344,rx:103,ry:35},{x:1363,y:260,rx:80,ry:28}
 ];
 const stars = [
  {x:330,y:172,label:'Rose de Valladolid',ink:'#ffabc7',hold:.58},
  {x:638,y:213,label:'Vert de Cobá',ink:'#baf4a5',hold:.86},
  {x:509,y:334,label:'Bleu du large',ink:'#a0e9ff',hold:1.04}
 ];
 const dock = {x:1658,y:332};
 const launch = {x:92,y:325};
 const stick = $('#stick');
 let stage = 1, s, pointer = null, joyX = 0, joyY = 0;

 function completed(number) {
  try { return mietteSave.getItem(keys[number-1]) === 'done'; } catch { return false; }
 }

 function unlocked(number) { if(window.mietteFree)return true;
  return window.puertoFinale?.unlocked(3) && window.puertoFinale.completed(3) &&
   (number === 1 || completed(number-1));
 }

 function open(number,resume = false) {
  if (number < 1 || number > 3 || !unlocked(number)) return;
  stage = number;
  level = 10;
  const saved=resume?gameCheckpoint.resume('holbox-'+stage):null;
  reset();
  display('screen');
  const story = [
   'Miette a reconnu Holbox sur le dessin. Dans la brume, sa silhouette apparaît au-dessus des balises. Suis-les dans l’ordre et utilise B quand chaque symbole réapparaît. A donne un coup de pagaie puissant.',
   'La lentille de la tour est brisée. Deux éclats suffisent à la réparer. Cherche les reflets dans la mangrove, contourne les racines et ralentis avant de récupérer un éclat avec B. Les courants changent entre les passages.',
   'Le Collectionneur attend dans la tour. Inès remet les éclats dans la lanterne et lui tend les cartes. Avec le joystick, vise chaque couleur dans l’ordre annoncé. A ouvre le volet un instant. Garde la visée sur la couleur et appuie sur B quand elle est stable.'
  ];
  panel('HOLBOX · NIVEAU '+stage+' / 3',titles[stage-1],story[stage-1],
   saved?'Reprendre': ['Embarquer','Entrer dans la mangrove','Allumer la lanterne'][stage-1],()=>start(saved),'Retour au chapitre',back);
  hud();
 }

 function reset() {
  s = {x:stage===3?480:launch.x,y:stage===3?260:launch.y,vx:0,vy:0,face:1,camera:0,time:0,
   marks:[],rest:launch,recoveries:0,turbo:0,cooldown:0,contact:0,exposed:0,hold:0,note:'',until:0};
 }

 function start(saved = null) {
  reset();s.resumed=Boolean(saved);
  if(saved&&Array.isArray(saved.marks)){
   const points=[buoys,mirrors,stars][stage-1];
   s.marks=saved.marks.map(label=>points.find(point=>point.label===label)).filter(Boolean);
   if(stage!==3){
    s.rest=s.marks.at(-1)||launch;s.x=s.rest.x;s.y=s.rest.y;s.camera=Math.max(0,s.x-277);
   }
  }
  display('play');hud();
 }

 function back() {
  if (window.mietteChapters) window.mietteChapters.open(6);
  else menu();
 }

 function clear() {
  pointer=null;
  joyX=joyY=0;
  stick.style.setProperty('--joy-x','0px');
  stick.style.setProperty('--joy-y','0px');
 }

 function steer(event) {
  const box=stick.getBoundingClientRect();
  const radius=box.width*.35;
  if (!radius) return;
  const x=(event.clientX-box.left-box.width/2)/radius;
  const y=(event.clientY-box.top-box.height/2)/radius;
  const length=Math.hypot(x,y);
  const amplitude=length?clip((length-.1)/.9,0,1)/length:0;
  joyX=x*amplitude;joyY=y*amplitude;
  stick.style.setProperty('--joy-x',Math.round(joyX*radius)+'px');
  stick.style.setProperty('--joy-y',Math.round(joyY*radius)+'px');
 }

 stick.addEventListener('pointerdown',event=>{
  if(level!==10||mode!=='play'||pointer!==null)return;
  event.preventDefault();pointer=event.pointerId;stick.setPointerCapture?.(pointer);steer(event);
 });
 stick.addEventListener('pointermove',event=>{if(event.pointerId===pointer)steer(event);});
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  stick.addEventListener(type,event=>{if(event.pointerId===pointer)clear();});
 }

 function pause() {
  display('pause');
  const help = s.finale!=null ? 'Les trois couleurs sont sauvées. B pour continuer, A pour revoir les faisceaux.' : stage===3 ? 'Joystick pour viser, A pour ouvrir le volet et B pour fixer une couleur quand la jauge est pleine.' :
   'Joystick pour pagayer, A pour accélérer et B près d’une balise, d’un éclat ou du débarcadère. Au clavier, flèches, espace et E.';
  panel('HOLBOX · PAUSE','Une halte sur l’île',help,
   'Reprendre',()=>{display('play');hud();},'Retour au chapitre',back);
 }

 function finish() {
  const tier=stage===2&&s.marks.length===3?3:stage===3?s.time<=30?3:s.time<=60?2:1:s.recoveries===0&&stage===1?3:s.recoveries<=2?2:1;
  mietteAwards.earn("6-"+stage,s.resumed&&stage!==2?1:tier,s.resumed?null:s.time);
  try { mietteSave.setItem(keys[stage-1],'done'); } catch {}
  gameCheckpoint.clear('holbox-'+stage);
  // Commit the result before the skippable scene. Its clock never counts towards the medal.
  if(stage===3){
   s.finale=0;s.until=0;
   hud();
   return;
  }
  showResult();
 }

 function showResult(){
  display('win');
  const endings = [
   'Les trois balises dessinent une passe entre les bancs de sable. Miette tourne au-dessus de l’entrée de la mangrove et lâche un éclat de verre dans la barque.',
   'Inès rapproche les éclats. Ils décomposent la lumière en trois couleurs. « Je sais où va cette lentille. Suivez-moi à la tour. »',
   'Le Collectionneur regarde les trois faisceaux balayer la baie. Il ouvre son dernier coffre et rend les cartes qu’il gardait encore. Sur la plage, Camille et Clara reconnaissent un battement d’ailes. Miette les a retrouvées.'
  ];
  panel(stage===3?'HOLBOX · CHAPITRE VI TERMINÉ':'HOLBOX · NIVEAU TERMINÉ',
   ['L’île réapparaît','La lentille retrouvée','Les couleurs rentrent à la maison'][stage-1],endings[stage-1],
   stage===3?(window.mietteEpilogue?'Jouer l’épilogue':'Retour au carnet'):['Entrer dans la mangrove','Monter à la tour'][stage-1],
   stage===3?(window.mietteEpilogue?.open||back):()=>open(stage+1,true),
   stage===3?'Rejouer le Feu des couleurs':'Retour au chapitre',stage===3?start:back);
  [392,494,659,784].forEach((note,i)=>playTone(note,.33,'triangle',.072,.11*i));
  hud();
 }

 function say(note,duration=2.6){s.note=note;s.until=s.time+duration;}
 function near(point,radius){return Math.hypot(s.x-point.x,s.y-point.y)<=radius;}
 function fog(point){return (s.time+point.phase)%6.2>3.1;}
 function activeStar(){return stars[s.marks.length];}
 function mark(point){
  s.marks.push(point);
  if(stage===2||s.marks.length<3||stage===1)gameCheckpoint.set('holbox-'+stage,{marks:s.marks.map(mark=>mark.label)});
  playTone(450+s.marks.length*103,.24,'sine',.085);
 }

 function act() {
  if(s.finale!=null){showResult();return;}
  if(stage===3){
   const star=activeStar();
   if(!star)return;
   if(s.exposed<=s.time){say('Ouvre le volet avec A avant de fixer la couleur.');return;}
   if(s.hold<star.hold){say('Stabilise le halo sur la bonne couleur.');return;}
   mark(star);
   s.exposed=s.hold=0;
   if(s.marks.length===stars.length)finish();else say(star.label+' libéré.');
   return;
  }
  if(near(dock,61)){
   const count=stage===1?3:2;
   if(s.marks.length>=count)finish();else say(stage===1?'Il reste des balises à confirmer.':'Deux éclats sont nécessaires à la lanterne.');
   return;
  }
  const point=stage===1?buoys[s.marks.length]:mirrors.find(mirror=>near(mirror,52)&&!s.marks.includes(mirror));
  if(!point||!near(point,52)){say(stage===1?'Approche-toi de la prochaine balise.':'Approche-toi d’un reflet encore visible.');return;}
  if(stage===1&&fog(point)){say('Attends que le symbole de la balise réapparaisse.');return;}
  if(stage===2&&Math.hypot(s.vx,s.vy)>79){say('Relâche le joystick pour récupérer l’éclat.');return;}
  mark(point);
  s.rest=point;
  say(stage===1?'Balise '+point.label.toLowerCase()+' confirmée.':'Éclat « '+point.label+' » récupéré.');
 }

 function jump(){
  if(s.finale!=null){s.finale=0;return;}
  if(stage===3){
   if(s.exposed>s.time)return;
   s.exposed=s.time+3.4;s.hold=0;
   playTone(278,.18,'triangle',.056);
   return;
  }
  if(s.cooldown>0)return;
  s.turbo=.68;s.cooldown=1.5;
  playTone(208,.16,'sine',.052);
 }

 function tick(dt){
  if(s.finale!=null){
   s.finale+=dt;
   if(s.finale>=(motionOff?2.5:5.8))showResult();
   return;
  }
  s.time+=dt;
  window.mietteAudio?.intensity?.(Math.min(1,s.marks.length*.24+(s.turbo>0?.36:0)+(s.contact>0?.28:0)));
  const x=clip(joyX+Number(held.right)-Number(held.left),-1,1);
  const y=clip(joyY+Number(held.brake)-Number(Boolean(held.away)),-1,1);
  const length=Math.max(1,Math.hypot(x,y));
  if(stage===3){
   mietteSecrets.observe("6-3",dt,Math.hypot(s.x-480,s.y-215)<28&&s.exposed<=s.time,Math.hypot(x,y)<.18);
   s.x=clip(s.x+x*254/length*dt,240,725);
   s.y=clip(s.y+y*234/length*dt,128,386);
   const target=activeStar();
   if(!target)return;
   s.hold=s.exposed>s.time&&near(target,33)&&Math.hypot(x,y)<.22 ?
    Math.min(target.hold,s.hold+dt):Math.max(0,s.hold-dt*4);
   return;
  }
  const pos=stage===1?[310,240]:[720,438];
  mietteSecrets.observe("6-"+stage,dt,Math.hypot(s.x-pos[0],s.y-pos[1])<35,Math.hypot(s.vx,s.vy)<45);
  s.turbo=Math.max(0,s.turbo-dt);s.cooldown=Math.max(0,s.cooldown-dt);s.contact=Math.max(0,s.contact-dt);
  const next=buoys[s.marks.length];
  const limit=stage===1&&next?next.x+155:1740;
  const speed=s.turbo>0?228:151;
  const current=stage===2&&s.x>300&&s.y>230?Math.sin(s.x/195+s.time*1.1)*34:0;
  const mul=1-Math.exp(-dt*7);
  const thrust=s.turbo>0&&Math.abs(x)+Math.abs(y)<.12?s.face:x/length;
  if(Math.abs(x)>.15)s.face=Math.sign(x);
  s.vx=lerp(s.vx,thrust*speed,mul);s.vy=lerp(s.vy,y*156/length+current,mul);
  paddling.advance(s,dt,s.vx,s.vy);
  s.x=clip(s.x+s.vx*dt,78,limit);s.y=clip(s.y+s.vy*dt,224,448);
  const inBank=blocks.some(b=>Math.hypot((s.x-b.x)/b.rx,(s.y-b.y)/b.ry)<.86);
  if(inBank&&s.contact<=0){
   s.contact=1.4;s.recoveries++;s.turbo=0;s.vx=s.vy=0;
   if(stage===2){s.x=s.rest.x;s.y=s.rest.y;say('Racines. Retour au dernier abri, éclats conservés.');}
   else {s.x=Math.max(78,s.x-52);say('Haut-fond. Contourne les bancs clairs.');}
  }
  if(stage===2){
   s.wake??=[];
   while(s.wake.length&&s.time-s.wake[0].t>1.65)s.wake.shift();
   const pace=Math.hypot(s.vx,s.vy);
   if(!motionOff&&pace>12&&s.time-(s.lastGlow||0)>.045){
    s.lastGlow=s.time;s.wake.push({x:s.x,y:s.y+6,t:s.time,nx:-s.vy/pace,ny:s.vx/pace,power:Math.min(1,pace/210)})
   }
  }
  s.camera=lerp(s.camera,clip(s.x-277,0,870),1-Math.exp(-dt*5.2));
 }

 function hud(){
  const target=stage===3?activeStar():stage===1?buoys[s.marks.length]:null;
  const total=stage===2?2:3;
  const progress=(mode==='win'||s.finale!=null)?100:Math.min(96,s.marks.length*100/total);
  const open=stage===3&&s.exposed>s.time;
  $('#placeName').textContent='HOLBOX';
  $('#leg').textContent='0'+stage+' / 03';
  $('#progress').style.width=progress+'%';
  $('.meter').setAttribute('aria-valuenow',String(Math.round(progress)));
  $('#stamps').dataset.urgent='false';
  const unit=['BALISES','ÉCLATS','COULEURS'][stage-1];
  const count=Math.min(s.marks.length,total)+' / '+total+' '+unit;
  if($('#stampcount').textContent!==count)$('#stampcount').textContent=count;
  if(s.finale!=null){
   $('#jumpLabel').textContent='REVOIR';
   $('#actLabel').textContent='SUITE';
   $('#act').dataset.near='true';
   const line='Les trois couleurs illuminent la baie.';
   if($('#mission').textContent!==line)$('#mission').textContent=line;
   return;
  }
  $('#jumpLabel').textContent=stage===3?'VOLET':'PAGAIE';
  $('#actLabel').textContent=stage===3?'FIXER':stage===1?'CONFIRMER':'PRENDRE';
  const ready=stage===3?open&&target&&s.hold>=target.hold:stage===1?
   target?near(target,52)&&!fog(target):near(dock,61):
   mirrors.some(p=>near(p,52)&&!s.marks.includes(p))||near(dock,61);
  $('#act').dataset.near=String(Boolean(ready));
  let mission = stage===3 ? (target ? target.label+' · '+(ready?'B pour fixer':open?'stabilise le halo':'A pour ouvrir le volet') : 'Les couleurs sont revenues') :
   stage===1 ? (target?'Prochaine balise · '+target.icon+' '+target.label:'Rejoins le débarcadère') :
    s.marks.length>=2?'Rejoins le débarcadère ou explore le dernier reflet':'Cherche deux reflets entre les racines';
  if(s.time<s.until)mission=s.note;
  if($('#mission').textContent!==mission)$('#mission').textContent=mission;
 }

 function ellipse(x,y,rx,ry,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();
 }
 function caption(line,x,y,color='#ffeac5'){
  g.font='800 16px system-ui, sans-serif';g.textAlign='center';
  const w=g.measureText(line).width+18;
  box(x-w/2,y-18,w,26,'#112b3af1');
  g.fillStyle=color;g.fillText(line,x,y);
 }

 function backdrop(){
  box(0,0,W,H,'#185870');
  const art=arts[stage-1];
  if(hasArt(art))g.drawImage(art,-s.camera*.145,0,stage===3?W:W+130,H);
 }
 function paintWater(){
  backdrop();
  if(stage===2){
   box(0,0,W,H,'#031039a6');
   g.save();g.globalCompositeOperation='lighter';
   for(let i=0;i<118;i++){
    const x=(rand(i+208)*1870-s.camera),y=219+rand(i+19)*290;
    if(x<0||x>W)continue;
    const glow=motionOff?.7:.58+.37*Math.sin(i+s.time*2);
    ellipse(x,y,glow*3,glow*1.5,'#2baaeeb8')
   }
   for(const p of s.wake||[]){
    const age=(s.time-p.t)/1.65,u=p.x-s.camera;
    g.globalAlpha=p.power*(1-age);
    for(const dir of [-1,1]){
     const spread=dir*(6+age*23),x=u+p.nx*spread,v=p.y+p.ny*spread;
     ellipse(x,v,15-9*age,8-age*5,'#0488d444');
     ellipse(x,v,9-age*6,4-age*3,'#10efd377');
     ellipse(x+7*Math.cos(p.t*74),v+6*Math.sin(p.t*48),2.2,1.6,'#adfff7')
    }
   }
   g.globalAlpha=1;
   ellipse(s.x-s.camera,s.y+8,59,19,'#00aacc6b');g.restore()
  }
  for(let i=0;i<56;i++){
   const shift=s.camera*.34+(motionOff?0:s.time*14);
   const x=((rand(i+63)*1050-shift)%1050+1050)%1050-46;
   const y=213+rand(i+145)*311;
   ln(x,y,x+12+rand(i+21)*44,y,'#b7eddb60',1.25);
  }
  for(const [i,b] of blocks.entries()){
   const x=b.x-s.camera;
   if(x<-100||x>W+100)continue;
   ellipse(x,b.y,b.rx,b.ry,stage===1?'#def1b97a':'#294f46d0');
   if(stage===1){
    g.strokeStyle='#fff6cdad';g.lineWidth=2;g.stroke();
    // A solid sand crest inside the original shallow-water contour.
    const sand=[];
    for(let j=0;j<20;j++){
     const a=j*Math.PI/10,r=.62+.17*rand(i*20+j);
     sand.push([x+b.rx*r*Math.cos(a),b.y+b.ry*r*Math.sin(a)]);
    }
    shape(sand,'#edc589cc');
    for(let j=0;j<6;j++){
     const wave=Math.sin(scenery.time()*2+j);
     const u=x+b.rx*(j-2.5)*.24;
     const v=b.y+b.ry*(.82-.06*(j-2.5)**2)+wave*2;
     ln(u-8,v,u+7,v+wave,'#fffadae6',2);
     ellipse(u,b.y+rand(j+i)*8-5,3,1.5,'#a57043aa');
    }
   }
   if(stage===2)for(let j=0;j<7;j++){
    const root=x+(rand(i*21+j)-.5)*b.rx*1.53;
    const top=b.y-b.ry*(.5+.4*rand(j+i));
    const a=clip(root-9,x-b.rx*.8,x+b.rx*.8);
    const reach=clip(a+19,x-b.rx,x+b.rx);
    ln(a,top,reach,b.y+9,'#a35538',6);
    ln(a,top,Math.max(x-b.rx,a-12),b.y+9,'#ffbf74',4);
    const wind=Math.sin(scenery.time()*2+j)*3;
    ellipse(a+wind,top,9,5,j%2?'#649557':'#498067');
    ln(a,top,a+wind+6,top-3,'#c9db82',1.8);
   }
  }
  if(stage===1){
   const next=buoys[s.marks.length];
   if(next&&fog(next)){
    const x=next.x-s.camera;
    for(let i=0;i<6;i++){
     const drift=motionOff?0:Math.sin(s.time*.66+i)*28;
     ellipse(x+drift+(i-3)*20,next.y-15+i*8,84-i*5,12,'#c7e4ea26');
    }
   }else if(next&&hasArt(castArt)){
    const px=next.x-s.camera;
    const bob=motionOff?0:Math.sin(s.time*3)*6;
    g.save();g.translate(px,next.y-137+bob);
    drawMiettePose(castArt,motionOff?0:Math.floor(s.time*8)%2,48,54,-32,false);
    g.restore();
   }
  }
  for(const point of stage===1?buoys:mirrors){
   const x=point.x-s.camera;
   if(x<-90||x>W+90)continue;
   const lit=s.marks.includes(point);
   const covered=stage===1&&fog(point)&&!lit;
   ellipse(x,point.y+6,30,7,point.ink+'57');
   ellipse(x,point.y,lit?20:14,lit?16:11,covered?'#658286':point.ink);
   caption(lit?'✓ '+point.label:covered?'BRUME':point.icon+' '+point.label,x,point.y-83,point.ink);
  }
  const dx=dock.x-s.camera;
  box(dx-2,dock.y-28,88,40,'#8b674c');
  for(let i=0;i<5;i++)ln(dx,dock.y-24+i*7,dx+85,dock.y-24+i*7,'#c7a67a',2);
  caption('B · DÉBARCADÈRE',dx,dock.y-142);
  const pos=stage===1?[310,240]:[720,438];mietteSecrets.paint("6-"+stage,pos[0]-s.camera,pos[1]);
  paddling.kayak(s);
 }

 // The prism feeds the lantern, then the three rays fan out over the bay.
 function paintFinale(){
  const t=motionOff?4.6:s.finale;
  const rise=smooth((t-.55)/1.15),sweep=smooth((t-1.6)/2.75);
  const x=lerp(780,885,rise),y=lerp(407,162,rise);
  g.save();
  g.globalCompositeOperation='lighter';
  function glow(u,v,r,ink){
   const halo=g.createRadialGradient(u,v,0,u,v,r);
   halo.addColorStop(0,ink+'bb');halo.addColorStop(1,ink+'00');
   ellipse(u,v,r,r,halo);
  }
  for(const [i,star] of stars.entries()){
   const ink=star.ink;
   const a=smooth((t-1.5-i*.17)/2.6);
   const u=lerp(star.x,130+203*i,a)-148*Math.sin(a*Math.PI);
   const v=lerp(star.y,383+29*i,a);
   const d=Math.hypot(u-x,v-y),nx=(v-y)/d,ny=(x-u)/d;
   const light=g.createLinearGradient(x,y,u,v);
   light.addColorStop(0,ink+'aa');light.addColorStop(.75,ink+'45');light.addColorStop(1,ink+'08');
   const w=30+12*a;
   shape([[x,y],[u+nx*w,v+ny*w],[u-nx*w,v-ny*w]],light);
   ln(x,y,u,v,ink+'95',2);
   glow(u,v,39,ink);
   ellipse(u,v,7,7,ink);
   if(a>.5){
    g.save();g.globalAlpha=(a-.5)*1.6;
    for(let j=0;j<20;j++){
     const drift=Math.sin(t*3+j*11+i)*9;
     ellipse(u+drift+(rand(j+61)-.5)*j*4,v+j*2.7,5+rand(j)*23,1.3,ink+'aa');
    }
    g.restore();
   }
  }
  glow(x,y,55+40*Math.sin(rise*Math.PI)+sweep*18,'#ffdea4');
  ellipse(x,y,10,10,'#fff6b8');
  g.restore();
 }

 function paintTower(){
  backdrop();
  scenery.glitter(352,372,110,82,'#a8fff194');
  const radius=motionOff?26:26+5*Math.sin(s.time*2);
  ellipse(885,162,radius,radius,'#ffc7712b');
  if(s.finale!=null)return paintFinale();
  const target=activeStar();
  const lamp={x:780,y:407};
  // A brass shutter on a wooden tripod, below the lighthouse.
  const {x,y}=lamp;
  ellipse(x,y+64,44,8,'#1c1e328c');
  for(const d of [0,-1,1]){
   const end=x+d*30,base=y+(d?64:53);
   ln(x,y+16,end,base,'#3a2731',10);
   ln(x-2,y+16,end-2,base,'#bb835a',4);
   ln(end,base-3,end,base+2,'#eeb966',6);
  }
  box(x-24,y+12,48,6,'#4c3234');
  box(x-21,y+12,42,3,'#e6ae62');
  ellipse(x,y,18,18,'#4b3540');
  ellipse(x,y,15,15,'#c38f51');
  ellipse(x,y,12,12,'#273946');
  for(const d of [-1,1]){
   const gap=s.exposed>s.time?13:5;
   shape([[x+d*gap,y-11],[x+d*(gap+11),y-16],[x+d*(gap+11),y+14],[x+d*gap,y+10]],'#76513d');
   ln(x+d*gap,y-11,x+d*gap,y+10,'#f8c473',2);
  }
  ellipse(lamp.x,lamp.y,28,21,s.exposed>s.time||!target?'#ffcf747e':'#ffce7542');
  ellipse(lamp.x,lamp.y,7,6,'#ffe5a0');
  for(const star of stars){
   const saved=s.marks.includes(star);
   if(saved)shape([[lamp.x,lamp.y],[star.x-45,star.y-32],[star.x+44,star.y+34]],star.ink+'48');
   ellipse(star.x,star.y,saved?39:28,saved?32:22,star.ink+(saved?'80':'37'));
   ellipse(star.x,star.y,7,7,star.ink);
  }
  if(s.exposed>s.time){
   shape([[lamp.x,lamp.y],[s.x-16,s.y-17],[s.x+15,s.y+19]],'#fff0a35f');
   const left=clip((s.exposed-s.time)/3.4,0,1);
   box(400,467,160,6,'#223b50');box(400,467,160*left,6,'#ffdea3');
   caption('VOLET OUVERT',480,456);
   if(target){
    box(s.x-38,s.y+24,76,5,'#183646');
    box(s.x-38,s.y+24,76*s.hold/target.hold,5,target.ink);
   }
  }else if(target)caption('A · OUVRIR LE VOLET',480,456);
  // The beam stays behind every name, including the next target.
  for(const star of stars){
   caption((s.marks.includes(star)?'✓ ':'')+star.label,star.x,star.y-37,star.ink);
  }
  mietteSecrets.paint("6-3",480,215);
  if(target){
   ln(s.x-17,s.y,s.x+17,s.y,'#fff2d6',2);
   ln(s.x,s.y-17,s.x,s.y+17,'#fff2d6',2);
  }
 }

 return {open,unlocked,completed,clear,pause,jump,tick,act,hud,
  paint:()=>stage===3?paintTower():paintWater(),snapshot:()=>({stage,...s})};
})();
