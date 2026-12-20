'use strict';

window.puertoFinale = (() => {
 const jettyKey = 'miette-puerto-jetee-v1';
 const saleKey = 'miette-puerto-vente-v1';
 const jettyArt = artAsset('puerto-jetee.webp');
 const saleArt = artAsset('puerto-vente.webp');
 const cardArt = [artAsset('valladolid-vista.webp'),artAsset('nohoch-mul-vista.webp'),artAsset('tulum-quai-vista.webp')];
 const bridges = [[60,128],[226,311],[351,432]];
 const stick = $('#stick');
 const berths = [270, 347, 424];
 const signals = [
  { icon: '☾', label: 'Lune', ink: '#c4ceff' },
  { icon: '✳', label: 'Étoile', ink: '#ffd897' },
  { icon: '◇', label: 'Losange', ink: '#a6f1c8' }
 ];
 const crossings = [
  { x: 0, order: [0,1,2], signal: 2 },
  { x: 492, order: [1,2,0], signal: 1 },
  { x: 984, order: [2,0,1], signal: 0 }
 ];
 const lots = [
  { x: 346, lever: 635, label: 'Valladolid', ink: '#ec90a5', time: 23, window: 4.5 },
  { x: 770, lever: 223, label: 'Cobá', ink: '#b7e7aa', time: 23, window: 3.8 },
  { x: 535, lever: 792, label: 'Tulum', ink: '#94dfef', time: 23, window: 3.25 }
 ];
 const galleryY = 314;
 const boothY = 432;
 let s;
 let stage = 2;
 let pointer = null, joyX = 0, joyY = 0;

 function saved(key) {
  try { return mietteSave.getItem(key) === 'done'; } catch { return false; }
 }

 function save(key) {
  try { mietteSave.setItem(key,'done'); } catch {}
 }

 function unlocked(number) { if(window.mietteFree)return true;
  return window.mietteReef.unlocked() && (number === 2 ? window.mietteReef.completed() : saved(jettyKey));
 }

 function completed(number) { return saved(number === 2 ? jettyKey : saleKey); }

 function open(number,resume = false) {
  if ((number !== 2 && number !== 3) || !unlocked(number)) return;
  stage = number;
  level = 9;
  const saved = resume ? gameCheckpoint.resume('puerto-'+stage) : null;
  startState();
  display('screen');
  if (stage === 2) {
   panel('PUERTO MORELOS · NIVEAU 2 / 3','Les Guetteurs de la jetée',
    'La navette change de ponton pour brouiller les pistes. À chaque embranchement, approche-toi du poste des guetteurs et utilise B pour lire leur signal. Mémorise le symbole et rejoins le ponton qui le porte.\n\nJoystick pour courir. A pour sauter par-dessus les chariots. B pour lire le signal ou confirmer un ponton.',
    saved ? 'Reprendre au dernier poste' : 'Suivre la navette',()=>start(saved),'Retour au chapitre',back);
  } else {
   panel('PUERTO MORELOS · NIVEAU 3 / 3','La Vente des couleurs',
    'Trois cartes originales vont être vendues. Place Camille près de la vitrine annoncée. Passe à Clara avec A, puis utilise B devant la commande de la même couleur. Si Camille est en place, Clara retient la vitrine une seconde de plus. Reviens à Camille et récupère la carte avec B.\n\nLes cartes sauvées restent acquises si une vente t’échappe.',
    saved ? 'Reprendre la vente' : 'Entrer dans la salle des ventes',()=>start(saved),'Retour au chapitre',back);
  }
  hud();
 }

 function startState() {
  s = stage === 2 ? { x: 93, y: 347, vx: 0, vy: 0, face: 1, camera: 0, time: 0, section: 0,
   read: false, clueUntil: 0, boatAt: -10, jumpFX:makeJumpFX(), jumpAt: -2, mistakes: 0, grace: 0, note: '', until: 0 } :
   { x: [114,114], face: [1,1], active: 0, lot: 0, time: 0, due: lots[0].time, ready: false,
    openUntil: 0, stamped: [], retries: 0, note: '', until: 0 };
 }

 function start(saved = null) {
  startState();s.resumed=Boolean(saved);
  const index=saved?.index;
  if(stage===2&&Number.isInteger(index)&&index>0&&index<crossings.length){
   s.section=index;s.x=crossings[index].x+93;s.camera=Math.max(0,s.x-215);
  }
  if(stage===3&&Number.isInteger(index)&&index>0&&index<lots.length){
   s.lot=index;s.stamped=lots.slice(0,index).map(lot=>lot.label);resetLot(false);
  }
  display('play');
  hud();
 }

 function back() {
  if (window.mietteChapters) window.mietteChapters.open(5);
  else menu();
 }

 function pause() {
  display('pause');
  const help = stage === 2 ?
   'B au poste des guetteurs pour lire le signal. Repère le même symbole au bout d’une voie et confirme avec B. A permet de franchir les chariots.' :
   'Joystick pour se déplacer, A pour passer de Camille à Clara. B ouvre quelques secondes la vitrine depuis la commande correspondante ou récupère la carte dans la galerie. Au clavier, flèches, espace et E.';
  panel('PUERTO MORELOS · PAUSE','Une pause au port',help,
   'Reprendre',()=>{display('play');hud();},'Retour au chapitre',back);
 }

 function finish() {
  const faults=stage===2?s.mistakes:s.retries;mietteAwards.earn("5-"+stage,s.resumed?1:faults===0?3:faults<=2?2:1,s.resumed?null:s.time);
  save(stage === 2 ? jettyKey : saleKey);
  gameCheckpoint.clear('puerto-'+stage);
  display('win');
  if (stage === 2) {
   panel('PUERTO MORELOS · NIVEAU 2 TERMINÉ','La porte derrière la jetée',
    'Miette se pose au-dessus de la porte du hangar. À l’intérieur, une cloche annonce une vente. Inès reconnaît les cadres de son ancien maître.' +
    (s.mistakes ? '' : '\n\nTrois signaux suivis sans perdre la navette.'),
    'Entrer dans La Vente des couleurs',()=>open(3,true),'Retour au chapitre',back);
  } else {
   panel('PUERTO MORELOS · CHAPITRE V TERMINÉ','Les couleurs retrouvent le rivage',
    'Camille et Clara emportent les trois originaux. Au-dehors, le rose de Valladolid et le vert de Cobá retrouvent leur éclat sur les cartes. Inès retourne la dernière et reconnaît, dans la marge, un dessin de Miette et une île au large.',
    window.holbox?.unlocked(1) && window.mietteChapters ? 'Partir pour Holbox' : 'Retour au chapitre',
    window.holbox?.unlocked(1) && window.mietteChapters ? ()=>window.mietteChapters.open(6) : back,'Rejouer la vente',start);
   if(window.holbox?.unlocked(1)&&window.mietteChapters)window.mietteArrival?.reward(5,$('#primary'));
  }
  [392,494,659,784].forEach((note,i)=>playTone(note,.3,'triangle',.075,.1*i));
  hud();
 }

 function say(note, duration = 2.4) { s.note = note; s.until = s.time + duration; }

 function clear() {
  pointer = null;
  joyX = joyY = 0;
  stick.style.setProperty('--joy-x','0px');
  stick.style.setProperty('--joy-y','0px');
 }

 function steer(event) {
  const box = stick.getBoundingClientRect();
  const radius = box.width * .35;
  if (!radius) return;
  const x = (event.clientX - box.left - box.width / 2) / radius;
  const y = (event.clientY - box.top - box.height / 2) / radius;
  const length = Math.hypot(x,y);
  const amplitude = length ? clip((length - .1) / .9,0,1) / length : 0;
  joyX = x * amplitude;
  joyY = y * amplitude;
  stick.style.setProperty('--joy-x',Math.round(joyX * radius)+'px');
  stick.style.setProperty('--joy-y',Math.round(joyY * radius)+'px');
 }

 stick.addEventListener('pointerdown',event=>{
  if (level !== 9 || mode !== 'play' || pointer !== null) return;
  event.preventDefault();
  pointer = event.pointerId;
  stick.setPointerCapture?.(pointer);
  steer(event);
 });
 stick.addEventListener('pointermove',event=>{if(event.pointerId === pointer) steer(event);});
 for(const type of ['pointerup','pointercancel','lostpointercapture']) {
  stick.addEventListener(type,event=>{if(event.pointerId === pointer) clear();});
 }

 function height() {
  const progress = clip((s.time - s.jumpAt) / .72,0,1);
  return progress === 1 ? 0 : Math.sin(progress * Math.PI) * 55;
 }

 function jump() {
  if (stage === 3) {
   s.active = 1 - s.active;
   s.relayAt=s.time;
   say(s.active === 0 ? 'Camille · galerie des vitrines' : 'Clara · commandes des vitrines',1.25);
   return;
  }
  if (s.time - s.jumpAt < .82) return;
  startJumpFX(s.jumpFX,Math.hypot(s.vx,s.vy));
  s.jumpAt = s.time;
  playTone(235,.11,'sine',.055);
 }

 function nearPost(crossing) { return Math.abs(s.x - crossing.x - 112) < 56 && Math.abs(s.y - 347) < 62; }
 function nearBerth(crossing) {
  if (Math.abs(s.x - crossing.x - 385) > 61) return -1;
  return berths.findIndex(y=>Math.abs(s.y - y) < 33);
 }

 function returnToPost(crossing,note) {
  s.mistakes++;
  s.x = crossing.x + 96;
  s.y = 347;
  s.vx = s.vy = 0;
  s.grace = .95;
  say(note,2.7);
 }

 function jettyAct() {
  const crossing = crossings[s.section];
  if (!crossing || s.grace > 0) return;
  if (nearPost(crossing)) {
   s.read = true;
   s.clueUntil = s.time + 4.3;
   s.until = 0;
   playTone(590,.18,'sine',.05);
   return;
  }
  const berth = nearBerth(crossing);
  if (berth < 0) { say('Approche-toi du poste ou d’un ponton.'); return; }
  if (!s.read) { say('Lis d’abord le signal au poste des guetteurs.'); return; }
  if (crossing.order[berth] !== crossing.signal) {
   returnToPost(crossing,'La navette n’est pas là. Retour au dernier poste.');
   playTone(155,.2,'triangle',.062);
   return;
  }
  s.section++;
  if(s.section<crossings.length)gameCheckpoint.set('puerto-2',{index:s.section});
  s.boatAt = s.time;
  if (s.section === crossings.length) { finish(); return; }
  s.x = crossings[s.section].x + 93;
  s.y = 347;
  s.vx = s.vy = 0;
  s.read = false;
  say('La navette est passée par ici. Lis le signal suivant.');
  playTone(494+s.section*65,.23,'sine',.082);
 }

 function resetLot(hasMissed) {
  s.ready = false;
  s.due = lots[s.lot].time;
  s.openUntil = 0;s.together=false;s.bonusPaid=false;
  if (hasMissed) {
   s.retries++;
   say('Le lot est remis en vente. Les cartes sauvées restent acquises.',3.1);
  }
 }

 function saleAct() {
  const lot = lots[s.lot];
  if (!lot) return;
  const x = s.x[s.active];
  const target = s.active === 0 ? lot.x : lot.lever;
  if (Math.abs(x - target) > 46) {
   say(s.active === 0 ? 'Rejoins la vitrine « ' + lot.label + ' ».' : 'Rejoins la commande « ' + lot.label + ' ».');
   return;
  }
  if (s.active === 1) {
   if (s.openUntil > s.time) return;
   if (s.due < 1.15) { say('Laisse retomber le marteau pour réessayer.'); return; }
   s.ready = true;
   s.together=Math.abs(s.x[0]-lot.x)<=46;
   s.openUntil = s.time + lot.window + (s.together?1:0);
   if(s.together){
    if(!s.bonusPaid){s.due+=1;s.bonusPaid=true;}
    playTone(784,.32,'sine',.065,.13);
   }
   say('Vitrine ouverte. A pour passer à Camille, puis B devant la carte.',lot.window);
   playTone(525,.22,'triangle',.083);
   return;
  }
  if (s.openUntil <= s.time) { say('Vitrine fermée. Clara doit actionner la commande.'); return; }
  s.cheerUntil=s.time+.85;
  s.stamped.push(lot.label);
  s.lot++;
  if(s.lot<lots.length)gameCheckpoint.set('puerto-3',{index:s.lot});
  if (s.lot === lots.length) { finish(); return; }
  resetLot(false);
  say('Carte de ' + lot.label + ' sauvée. Nouveau lot annoncé.');
  playTone(660,.25,'sine',.085);
 }

 function cart(crossing) {
  return {x:crossing.x + 267 + Math.sin(s.time * 2 + crossing.x / 390) * 35,
   y:347 + Math.sin(s.time * 1.6 + crossing.x / 312) * 74};
 }

 function tick(dt) {
  s.time += dt;
  window.mietteAudio?.intensity?.(stage===3?(s.openUntil>s.time?.95:s.ready?.25+Math.max(0,10-s.due)/14:.06):
   height()>0?.84:s.read?.48:.1);
  const x = clip(joyX + Number(held.right) - Number(held.left),-1,1);
  if (stage === 3) {
   mietteSecrets.observe("5-3",dt,s.active===1&&Math.abs(s.x[1]-850)<23&&s.openUntil<=s.time,Math.abs(x)<.18);
   if (Math.abs(x) > .10) { s.ready = true; s.face[s.active] = Math.sign(x); }
   if (s.ready) {
    s.due -= dt;
    if (s.due <= 0) resetLot(true);
   }
   const before=s.x[s.active];
   s.x[s.active] = clip(before + x * 187 * dt,92,865);
   trackStride(s,s.active,dt,s.x[s.active]-before);
   return;
  }
  advanceJumpFX(s.jumpFX,dt);
  const age=s.time-s.jumpAt;
  if(age>=.72 && age-dt<.72)landJumpFX(s.jumpFX,55*Math.PI/.72);
  const crossing = crossings[s.section];
  if (!crossing) return;
  mietteSecrets.observe("5-2",dt,s.section===0&&Math.hypot(s.x-190,s.y-270)<30,Math.hypot(s.vx,s.vy)<35);
  const y = clip(joyY + Number(held.brake) - Number(Boolean(held.away)),-1,1);
  const scale = Math.max(1,Math.hypot(x,y));
  const ease = 1 - Math.exp(-dt * 11);
  s.grace = Math.max(0,s.grace - dt);
  s.vx = lerp(s.vx,x / scale * 178,ease);
  s.vy = lerp(s.vy,y / scale * 145,ease);
  if (Math.abs(x) > .16) s.face = Math.sign(x);
  const oldX=s.x,oldY=s.y;
  const nextX = clip(s.x + s.vx * dt,crossing.x + 73,crossing.x + 425);
  const nextY = clip(s.y + s.vy * dt,250,441);
  const onBridge = x => bridges.some(([left,right])=>x-crossing.x >= left && x-crossing.x <= right);
  if (onBridge(nextX) || berths.some(y=>Math.abs(s.y-y)<=23)) s.x=nextX;
  if (onBridge(s.x) || berths.some(y=>Math.abs(s.y-y)<=23 && Math.abs(nextY-y)<=23)) s.y=nextY;
  trackStride(s,hero,dt,s.x-oldX,s.y-oldY);
  const load = cart(crossing);
  if (s.grace === 0 && height() < 23 && Math.abs(s.x - load.x) < 23 && Math.abs(s.y - load.y) < 18) {
   returnToPost(crossing,'Chariot ! A pour sauter au-dessus du passage.');
   playTone(120,.18,'triangle',.065);
  }
  s.camera = lerp(s.camera,clip(s.x - 215,0,1010),1 - Math.exp(-dt*5.2));
 }

 function status(label,content,objective,near,urgent,progress) {
  hudText('#placeName', 'PUERTO MORELOS');
  const scenery = stage === 2 ? 'Les pontons de Puerto Morelos' : 'La salle des ventes de Puerto Morelos';
  const canvas = $('#scene');
  if (canvas.getAttribute?.('aria-label') !== scenery) canvas.setAttribute('aria-label',scenery);
  hudText('#leg', label);
  $('#progress').style.width = progress+'%';
  hudMeter(progress);
  hudFlag('#stamps','urgent',String(urgent));
  if ($('#stampcount').textContent !== content) $('#stampcount').textContent = content;
  hudFlag('#act','near',String(near));
  if ($('#mission').textContent !== objective) $('#mission').textContent = objective;
 }

 function hud() {
  const done = mode === 'win';
  if (stage === 2) {
   hudText('#jumpLabel', 'SAUTER');
   hudText('#actLabel', 'OBSERVER');
   const crossing = crossings[s.section];
   const signal = crossing ? signals[crossing.signal] : null;
   const near = crossing && (nearPost(crossing) || nearBerth(crossing) >= 0);
   let purpose = 'B au poste des guetteurs pour lire le signal';
   if (s.read && signal) purpose = s.time < s.clueUntil ? 'Signal de la navette · ' + signal.icon + ' ' + signal.label :
    'Choisis le ponton qui porte le signal des guetteurs';
   if (s.time < s.until) purpose = s.note;
   status('02 / 03',s.section+' / 3 PONTONS',done?'La navette a été suivie':purpose,Boolean(near),false,done?100:s.section*33);
   return;
  }
  const lot = lots[s.lot];
  const left = Math.max(0,s.openUntil - s.time);
  let purpose = done ? 'Trois cartes sauvées' : left > 0 ?
   (s.together?'Duo +1 s · ':'Vitrine ouverte · ')+Math.ceil(left)+' s pour récupérer « '+lot.label+' »' :
   s.active === 0 ? 'Place Camille devant la vitrine « '+lot.label+' »' :
    'Clara · B à la commande « '+lot.label+' »';
  if (s.time < s.until && left <= 0 && !done) purpose = s.note;
  const near = lot && Math.abs(s.x[s.active] - (s.active === 0 ? lot.x : lot.lever)) < 46;
  hudText('#jumpLabel', 'RELAIS');
  hudText('#actLabel', s.active === 0 ? 'SAISIR' : 'OUVRIR');
  status('03 / 03',s.stamped.length+' / 3 CARTES · '+(s.active===0?'CAMILLE':'CLARA')+(done?'':' · '+Math.ceil(s.due)+' s'),
   purpose,Boolean(near),!done&&s.due<7,done?100:s.stamped.length*33);
 }

 function ellipse(x,y,rx,ry,ink) {
  g.fillStyle=ink;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();
 }
 function caption(line,x,y,color = '#ffeac5') {
  g.font = '800 15px system-ui, sans-serif';
  g.textAlign = 'center';
  const w = g.measureText(line).width + 19;
  box(x-w/2,y-17,w,25,'#142d3ce9');
  g.fillStyle=color;
  g.fillText(line,x,y);
 }

 function paintJetty() {
  box(0,0,W,H,'#185c73');
  if(hasArt(jettyArt))g.drawImage(jettyArt,-s.camera*.131,0,W+140,H);
  scenery.flock(694-s.camera*.14,110,'#633548bf');
  for(let i=0;i<48;i++){
   const shift=s.camera*.38+(motionOff?0:s.time*13);
   const x=((rand(i+43)*1050-shift)%1050+1050)%1050-45;
   const y=255+rand(i+209)*275;
   ln(x,y,x+12+rand(i+17)*38,y,'#b3eddc5e',1.1);
  }
  for(const [i,crossing] of crossings.entries()){
   const x=crossing.x - s.camera;
   if(x<-520 || x>W+30)continue;
   const paint=['#48978b','#cc784d','#4878a1'][i];
   for(const [left,right] of bridges){
    box(x+left+7,247,right-left,215,'#13344566');
    for(const edge of [left+6,right-6]){
     box(x+edge-4,442,8,35,'#513639');
     ellipse(x+edge,476,14+4*Math.sin(scenery.time()*2+edge),3,'#c6ffe673');
    }
    box(x+left,238,right-left,212,'#634b40');
    for(let b=242;b<448;b+=12)box(x+left+3,b,right-left-6,9,rand(left+b)>.5?'#926c50':'#a47b57');
    for(const y of [240,440]){
     box(x+left,y,right-left,8,paint);
     for(const edge of [left+5,right-6]){
      ellipse(x+edge,y+3,6,6,'#4c3738');ellipse(x+edge,y,5,4,'#e2b474');
     }
    }
    box(x+left,239,3,211,'#443a3a');box(x+right-3,239,3,211,'#443a3a');
   }
   for(const [row,y] of berths.entries()){
    ellipse(x+430,y+31,38,10,'#183b519a');
    box(x+78,y-11,352,29,'#89674d');
    for(let b=80;b<425;b+=18)box(x+b,y-8,16,19,rand(b+i*3)>.5?'#b2855e':'#ac7f55');
    box(x+78,y+13,352,5,'#5d4840');
    for(let p=132;p<=430;p+=92){box(x+p,y-17,7,44,'#5d483e');box(x+p+2,y-14,2,39,'#b08965');}
    const signal=signals[crossing.order[row]];
    caption(signal.icon+' '+signal.label,x+485,y-12,signal.ink);
   }
   const y=303;
   box(x+78,y-25,66,34,'#634350');
   box(x+76,y-27,70,6,'#dd9b6b');
   const signal=i===s.section&&s.time<s.clueUntil?signals[crossing.signal]:null;
   // The signal remains in the HUD during a leap across the sign.
   const clearance=Math.max(Math.abs(s.x-crossing.x-111)-71,s.y-height()-239);
   if(clearance>0){
    g.save();g.globalAlpha=smooth(clearance/11);
    caption(signal?signal.icon+' '+signal.label:'POSTE '+(i+1),x+111,y-142,signal?.ink);
    g.restore();
   }
   const load=cart(crossing);
   const px=load.x-s.camera;
   ellipse(px,load.y+3,23,5,'#492d3c7a');
   box(px-19,load.y-24,38,21,'#402639');
   box(px-17,load.y-21,34,17,'#b74934');
   ln(px-10,load.y-19,px+10,load.y-6,'#ffcf78',3);
   ln(px+10,load.y-19,px-10,load.y-6,'#ffcf78',3);
   box(px-17,load.y-22,34,4,'#ffdd94');
   ellipse(px-11,load.y-4,5,5,'#332734');
   ellipse(px+11,load.y-4,5,5,'#332734');
  }
  const glimpse=clip((s.time-s.boatAt)/2.1,0,1);
  if(s.section>0&&glimpse<1){
   const x=(s.section-1)*492+370+glimpse*252-s.camera;
   const y=188;
   ellipse(x,y+9,57,8,'#d7f8db6b');
   shape([[x-37,y],[x+42,y-5],[x+25,y+9],[x-27,y+13]],'#543b43');
   box(x-18,y-19,40,18,'#c99770');box(x-19,y-22,43,5,'#ecd2a2');
   box(x+16,y-27,3,13,'#6d4d47');
   ln(x-64,y+12,x-36,y+8,'#e1f8d7b3',1.8);
  }
  const previous=cam;
  cam=s.camera;
  const h=height(),air=s.time-s.jumpAt<.72;
  const vertical=55*Math.PI/.72*Math.cos(Math.PI*(s.time-s.jumpAt)/.72);
  const view=Math.abs(s.vy)>Math.abs(s.vx)+20?(s.vy<0?'rear':'front'):'side';
  ellipse(s.x-s.camera,s.y+2,14-h*.08,4,air?'#28374666':'#28374696');
  if(!jumpPose(s.x-s.camera,s.y-h,hero,s.face,view,s.jumpFX,air,vertical,.66))
   walkingActor(s,s.x,s.y-h,hero,.66,true,air);
  cam=previous;if(s.section===0)mietteSecrets.paint("5-2",190-s.camera,246);
 }

 function paintSale() {
  box(0,0,W,H,'#332336');
  if(hasArt(saleArt))g.drawImage(saleArt,0,0,W,H);
  box(0,205,W,265,'#301d2d7a');
  for(const x of [79,886]){
   box(x-11,164,22,341,'#492d34');
   box(x-8,164,5,341,'#95603e');
   for(const y of [173,307,425])box(x-15,y,30,8,'#d59b5e');
  }
  for(const x of [173,411,681,824]){
   const y=157+14*Math.sin(x);
   const u=x+4*Math.sin(scenery.time()*1.7+x);
   ln(x,48,u,y,'#432832',2);
   ellipse(u,y,30,32,'#ffad4826');ellipse(u,y,14,19,'#984637');
   ellipse(u,y,10,14,'#ffd87b');
   for(const dx of [-5,5])ln(u+dx,y-13,u+dx,y+13,'#9b5235',1.8);
   box(u-12,y-16,24,4,'#492b32');box(u-10,y+13,20,4,'#492b32');
   ln(u,y+17,u,y+24,'#edac61',2);
   shape([[u-6,y+12],[u+6,y+12],[u+55,314],[u-55,314]],'#ffca7118');
  }
  for(const y of [galleryY,boothY]){
   box(72,y-50,822,53,'#392b38e8');
   box(73,y-8,820,11,'#84634d');
   for(let p=76;p<890;p+=29)box(p,y-7,26,4,'#af825c');
   for(let p=82;p<890;p+=102){box(p,y-8,12,25,'#674c40');box(p+3,y-7,3,22,'#ac795d');}
  }
  for(const [i,lot] of lots.entries()){
   const active=i===s.lot;
   const visited=i<s.lot;
   const open=active&&s.openUntil>s.time;
   if(active)ellipse(lot.x,galleryY-20,48,31,lot.ink+'52');
   if(open){
    const glow=g.createLinearGradient(0,galleryY-16,0,boothY-32);
    glow.addColorStop(0,lot.ink+'96');glow.addColorStop(1,lot.ink+'28');
    shape([[lot.x-8,galleryY-12],[lot.x+8,galleryY-12],[lot.lever+6,boothY-33],[lot.lever-6,boothY-33]],glow);
   }
   box(lot.x-22,galleryY-47,44,37,open?'#d9bd86':'#563d47');
   box(lot.x-17,galleryY-42,34,25,visited?'#262b37':lot.ink);
   if(!visited&&hasArt(cardArt[i]))g.drawImage(cardArt[i],lot.x-17,galleryY-42,34,25);
   if(!open&&!visited)for(let k=-15;k<20;k+=10)box(lot.x+k,galleryY-46,3,34,'#9b795f');
   caption((visited?'✓ ':'')+lot.label,lot.x,galleryY-91,active?lot.ink:'#d8c6b0');
   box(lot.lever-13,boothY-32,26,30,'#6c4a4b');
   ellipse(lot.lever,boothY-33,9,8,lot.ink);
   if(active)ellipse(lot.lever,boothY-32,25,11,lot.ink+'60');
   caption(lot.label,lot.lever,boothY-88,active?lot.ink:'#d8c6b0');
  }
  const previous=cam;
  cam=0;
  for(const [i,y] of [galleryY,boothY].entries()){
   const x=s.x[i];
   ellipse(x,y,15,4,i===s.active?'#ecf7b7ba':'#22192c92');
   const assisting=mode==="play"&&s.openUntil>s.time;
   const hurry=s.ready&&(s.due<4||assisting&&s.openUntil-s.time<1.25);
   relayActor(s,i,y,i,assisting,hurry);
   if(assisting&&i===1){
    const lot=lots[s.lot],ink=hurry?'#ff957c':lot.ink;
    box(x-29,y+6,58,5,'#132436');
    box(x-29,y+6,58*(s.openUntil-s.time)/(lot.window+(s.together?1:0)),5,ink);
   }
  }
  cam=previous;mietteSecrets.paint("5-3",850,boothY-27);
 }

 return {open,unlocked,completed,clear,pause,jump,tick,act:()=>stage===2?jettyAct():saleAct(),hud,
  paint:()=>stage===2?paintJetty():paintSale(),snapshot:()=>({stage,...s})};
})();
