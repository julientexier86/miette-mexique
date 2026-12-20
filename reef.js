'use strict';

window.mietteReef = (() => {
 const key = 'miette-puerto-fanaux-v1';
 const art = artAsset('puerto-recif.webp');
 const swimmers = artAsset('nage-zaci.webp');
 const stick = $('#stick');
 const end = { x: 1667, y: 306 };
 const lamps = [
  { x: 455, y: 319, name: 'Corail', ink: '#ffac90', mark: '✳' },
  { x: 938, y: 384, name: 'Houle', ink: '#99ece9', mark: '≋' },
  { x: 1372, y: 249, name: 'Étoile', ink: '#ffe197', mark: '✦' }
 ];
 const air = [{ x: 162, y: 173 }, { x: 702, y: 226 }, { x: 1170, y: 355 }, { x: 1542, y: 172 }];
 const currents = [[474, 654, 55], [804, 1072, -69], [1248, 1510, 61]];
 // Optional route. Rings move slowly across the currents and are spent once per dive.
 const gates = [[272,228],[375,306],[592,284],[800,332],[1080,299],[1264,213]];
 function ring(i){
  const [x,y]=gates[i];
  return {x,y:y+(motionOff?0:16*Math.sin(i*2+s.time*1.7))};
 }
 function target(){
  return lamps.find(lamp=>!s.recovered.includes(lamp)) || end;
 }
 let pointer = null, joyX = 0, joyY = 0;
 let s;

 function unlocked() { if(window.mietteFree)return true; return Boolean(window.bacalarTrail?.unlocked(1) && window.bacalarTrail.completed(3)); }

 function completed() {
  try { return mietteSave.getItem(key) === 'done'; } catch { return false; }
 }

 function reset() {
  s = { x: air[0].x, y: air[0].y, vx: 0, vy: 0, face: 1, camera: 0, air: 17,
   guide:126, rings:[], roll:0, echo:null, combo:0, best:0, window:0,
   time: 0, rest: air[0], recovered: [], returns: 0, thrust: 0, cooldown: 0, note: '', until: 0 };
 }

 function intro(resume = false) {
  if (!unlocked()) return;
  level = 8;
  const saved = resume ? gameCheckpoint.resume('recif') : null;
  reset();
  display('screen');
  panel('PUERTO MORELOS · NIVEAU 1 / 3', 'Les Fanaux sous l’eau',
   'Une manta ouvre un chemin dans le récif. Rallume les trois fanaux du Collectionneur et rejoins la balise.\n\nNage au joystick. Traverse les anneaux dorés avec A pour faire une vrille et gagner de l’air. B lance le sonar ou active un fanal. Respire en surface ou dans les bulles.',
   saved ? 'Reprendre à la cloche' : 'Plonger vers le récif', () => start(saved), 'Retour au chapitre', back);
  hud();
 }

 function start(saved = null) {
  reset();s.resumed=Boolean(saved);
  if(saved&&Array.isArray(saved.recovered)){
   s.recovered=lamps.filter((_,i)=>saved.recovered.includes(i));
   s.rest=air[saved.bell]||air[0];
   s.x=s.rest.x;s.y=s.rest.y;s.camera=Math.max(0,s.x-315);
   s.returns=Number.isInteger(saved.returns)?Math.max(0,saved.returns):0;
  }
  display('play');hud();
 }
 function saveDive(){gameCheckpoint.set('recif',{recovered:s.recovered.map(lamp=>lamps.indexOf(lamp)),bell:air.indexOf(s.rest),returns:s.returns});}

 function back() {
  if (window.mietteChapters) window.mietteChapters.open(5);
  else menu();
 }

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
  const length = Math.hypot(x, y);
  const gain = length ? clip((length - .1) / .9, 0, 1) / length : 0;
  joyX = x * gain;
  joyY = y * gain;
  stick.style.setProperty('--joy-x', Math.round(joyX * radius) + 'px');
  stick.style.setProperty('--joy-y', Math.round(joyY * radius) + 'px');
 }

 stick.addEventListener('pointerdown', event => {
  if (level !== 8 || mode !== 'play' || pointer !== null) return;
  event.preventDefault();
  pointer = event.pointerId;
  stick.setPointerCapture?.(pointer);
  steer(event);
 });
 stick.addEventListener('pointermove', event => { if (pointer === event.pointerId) steer(event); });
 for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  stick.addEventListener(event, e => { if (pointer === e.pointerId) clear(); });
 }

 function pause() {
  display('pause');
  panel('PUERTO MORELOS · PAUSE', 'Une pause entre deux plongées',
   'Joystick pour nager. A dans un anneau pour une vrille. Enchaîne en moins de 4 s. B pour le sonar ou les fanaux. Les bulles argentées signalent une réserve d’air. Au clavier, flèches, espace et E.',
   'Reprendre', () => { display('play'); hud(); }, 'Retour au chapitre', back);
 }

 function near(point, radius) { return Math.hypot(point.x - s.x, point.y - s.y) <= radius; }

 function say(note) { s.note = note; s.until = s.time + 2.8; }

 function jump() {
  if (s.cooldown > 0) return;
  s.thrust = .65;
  s.cooldown = 1.8;
  playTone(235,.18,'sine',.055);
 }

 function finish() {
  mietteAwards.earn("5-1",s.returns===0?3:s.returns<=2?2:1,s.resumed?null:s.time);
  try { mietteSave.setItem(key, 'done'); } catch {}
  gameCheckpoint.clear('recif');
  display('win');
  panel('PUERTO MORELOS · NIVEAU 1 TERMINÉ', 'Un rendez-vous sur la jetée',
   'Les trois fanaux dessinent la même silhouette. Depuis le récif, Clara reconnaît la jetée. Miette s’envole avec une étiquette de livraison marquée d’un trait rouge.' +
    '\n\nVrilles · '+s.rings.length+' / 6   ·   Meilleure série · '+s.best+
    (s.best===6?'\nDanse de la manta parfaite !':''),
   window.puertoFinale ? 'Continuer vers Les Guetteurs' : 'Retour au chapitre',
   window.puertoFinale ? () => window.puertoFinale.open(2,true) : back, 'Rejouer la plongée', start);
  [392,523,659].forEach((note,i)=>playTone(note,.3,'triangle',.08,.1*i));
  hud();
 }

 function act() {
  const lamp = lamps.find(point => near(point,55));
  if (lamp) {
   if (s.recovered.includes(lamp)) { say('Le fanal ' + lamp.name.toLowerCase() + ' est allumé.'); return; }
   s.recovered.push(lamp);saveDive();
   playTone(380 + s.recovered.length * 112,.3,'sine',.09);
   say(s.recovered.length < lamps.length ? 'Fanal ' + lamp.name.toLowerCase() + ' rallumé.' : 'La balise de livraison est visible à l’est.');
   return;
  }
  if (near(end,68) && s.recovered.length === lamps.length) {
   finish();
   return;
  }
  if(s.echo && s.echo.age<.55)return;
  s.echo={x:s.x,y:s.y,age:0};
  const goal=target();
  say('Sonar · '+(goal.name||'Balise')+' à '+(goal.x>s.x?'droite':'gauche'));
  playTone(740,.45,'sine',.065);
  playTone(988,.28,'sine',.045,.18);
 }

 function flow() {
  const band = currents.find(([left,right]) => s.x > left && s.x < right);
  return band && s.y > 237 ? band[2] * (.76 + .24 * Math.sin(s.time * 2.25)) : 0;
 }

 function currentsChallenge(dt){
  const goal=target();
  const turn=goal.x<s.x-48||goal===end&&s.x>1580;
  s.guide=lerp(s.guide,turn?-126:126,1-Math.exp(-dt*4));
  if(s.echo && (s.echo.age+=dt)>2.6)s.echo=null;
  s.roll=Math.max(0,s.roll-dt);
  s.window=Math.max(0,s.window-dt);
  if(!s.window)s.combo=0;
  if(!s.thrust)return;
  for(let i=0;i<gates.length;i++){
   if(s.rings.includes(i)||!near(ring(i),33))continue;
   s.rings.push(i);
   s.roll=.48;
   s.cooldown=0;
   s.air=Math.min(17,s.air+2);
   s.best=Math.max(s.best,++s.combo);
   s.window=4;
   say('Vrille × '+s.combo+' · '+s.rings.length+' / 6 anneaux');
   const tone=330*Math.pow(2,(s.combo-1)/6);
   playTone(tone,.25,'sine',.08);
   playTone(tone*1.5,.3,'sine',.06,.1);
   break;
  }
 }

 function tick(dt) {
  s.time += dt;
  window.mietteAudio?.intensity?.(s.air<5?.98:s.roll?.86:s.combo?.36+s.combo*.085:s.thrust?.48:.1);
  mietteSecrets.observe("5-1",dt,Math.hypot(s.x-300,s.y-425)<40,Math.hypot(s.vx,s.vy)<45&&s.air>3);
  s.thrust = Math.max(0,s.thrust - dt);
  s.cooldown = Math.max(0,s.cooldown - dt);
  const dx = clip(joyX + Number(held.right) - Number(held.left), -1, 1);
  const dy = clip(joyY + Number(held.brake) - Number(Boolean(held.away)), -1, 1);
  const length = Math.max(1,Math.hypot(dx,dy));
  if (Math.abs(dx) > .16) s.face = Math.sign(dx);
  const power = s.thrust > 0 ? 240 : 145;
  const movement = 1 - Math.exp(-dt * 7);
  const drift = s.thrust > 0 ? 0 : flow();
  s.vx = lerp(s.vx, (Math.abs(dx) + Math.abs(dy) < .1 && s.thrust > 0 ? s.face : dx / length) * power, movement);
  s.vy = lerp(s.vy, dy * Math.min(power,174) / length + drift, movement);
  s.x = clip(s.x + s.vx * dt,79,1720);
  s.y = clip(s.y + s.vy * dt,155,451);
  currentsChallenge(dt);
  const bell = air.find(point => near(point,39));
  if (bell && bell!==s.rest) {s.rest=bell;saveDive();}
  if (bell || s.y < 172) s.air = Math.min(17,s.air + 9 * dt);
  else s.air -= dt;
  if (s.air <= 0) {
   s.returns++;
   s.thrust=s.cooldown=s.roll=s.window=s.combo=0;s.echo=null;
   s.x = s.rest.x; s.y = s.rest.y; s.vx = s.vy = 0; s.air = 17;saveDive();
   say('Retour à la dernière cloche. Les fanaux restent allumés.');
  }
  s.camera = lerp(s.camera,clip(s.x - 315,0,870),1 - Math.exp(-dt * 5));
 }

 function hud() {
  const progress = mode === 'win' ? 100 : s.recovered.length * 30;
  hudText('#placeName', 'PUERTO MORELOS');
  hudText('#leg', '01 / 03');
  $('#progress').style.width = progress + '%';
  hudMeter(progress);
  hudFlag('#stamps','urgent',String(s.air < 6));
  const status = s.recovered.length + ' / 3 FANAUX · AIR ' + Math.ceil(s.air) + ' s';
  if ($('#stampcount').textContent !== status) $('#stampcount').textContent = status;
  const ready=gates.some((_,i)=>!s.rings.includes(i)&&near(ring(i),65));
  hudText('#jumpLabel', s.cooldown>0?'…':ready?'VRILLE':'PALMER');
  const point = lamps.find(lamp => near(lamp,55) && !s.recovered.includes(lamp));
  const delivery = s.recovered.length === lamps.length;
  hudText('#actLabel', point?'ALLUMER':delivery&&near(end,68)?'SIGNALER':'SONAR');
  hudFlag('#act','near',String(Boolean(point || (delivery && near(end,68)))));
  let objective = 'À l’est · confirme la balise de livraison avec B';
  if(!delivery) objective=ready&&s.cooldown<=0?'A · vrille dans l’anneau':'B · sonar pour trouver les fanaux';
  if(s.time<s.until)objective=s.note;
  if (point) objective = 'B · fanal ' + point.name.toLowerCase();
  if (s.air < 6) objective = 'Air bas · remonte ou rejoins les bulles argentées';
  if(delivery&&near(end,68))objective='B · active la balise';
  if ($('#mission').textContent !== objective) $('#mission').textContent = objective;
 }

 function ellipse(x,y,rx,ry,color) {
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();
 }
 function caption(line,x,y,color = '#e5fff4') {
  g.font = '800 15px system-ui, sans-serif';
  g.textAlign = 'center';
  const w = g.measureText(line).width + 18;
  box(x-w/2,y-17,w,23,'#0b3145ec');
  g.fillStyle=color;
  g.fillText(line,x,y);
 }

 function mantaRoute(){
  const t=motionOff?0:s.time;
  const goal=target(),dir=s.guide<0?-1:1;
  // The guide cruises ahead, banking towards the next light.
  const x=s.x-s.camera+s.guide+14*Math.sin(t*2);
  const y=clip(lerp(s.y,goal.y,.52)-80+11*Math.sin(t*2.7),117,365);
  const flap=24*Math.sin(t*3.4);
  g.save();
  g.translate(x,y);
  g.scale(dir,.86);
  g.beginPath();g.moveTo(-14,0);
  g.bezierCurveTo(-40,0,-52,17,-83,9*Math.cos(t*3));
  g.strokeStyle='#092940';g.lineWidth=3;g.stroke();
  const skin=g.createLinearGradient(0,-38,0,38);
  skin.addColorStop(0,'#2ca6b7');skin.addColorStop(.55,'#092344');skin.addColorStop(1,'#297b97');
  g.beginPath();g.moveTo(32,-10);
  g.quadraticCurveTo(8,-13,-26,-46+flap);
  g.quadraticCurveTo(-13,-16,-25,0);
  g.quadraticCurveTo(-12,10,-33,45+flap);
  g.quadraticCurveTo(8,18,32,10);
  g.lineTo(41,15);g.lineTo(35,5);g.lineTo(35,-5);g.lineTo(41,-15);g.closePath();
  g.fillStyle=skin;g.fill();g.strokeStyle='#8de4e4';g.lineWidth=1.5;g.stroke();
  for(const side of [-1,1]){
   ellipse(26,side*7,2,2,'#ffd680');
   for(let j=0;j<5;j++)ellipse(14-j*6,side*(4+j*3)+flap*j/12,1.8,1.3,'#9bede9');
  }
  g.restore();

  for(let i=0;i<gates.length;i++){
   const p=ring(i),cx=p.x-s.camera,cy=p.y;
   if(cx<-64||cx>W+64||s.rings.includes(i))continue;
   const glow=g.createRadialGradient(cx,cy,6,cx,cy,48);
   glow.addColorStop(0,'#fee69400');glow.addColorStop(.6,'#ffc25144');glow.addColorStop(1,'#ffc25100');
   ellipse(cx,cy,48,48,glow);
   g.beginPath();g.ellipse(cx,cy,19,34,.19,0,7);
   g.lineWidth=6;g.strokeStyle='#663913bf';g.stroke();
   g.lineWidth=3.5;g.strokeStyle='#ffcf64';g.stroke();
   for(let j=0;j<8;j++){
    const a=t*2+j*Math.PI/4;
    ellipse(cx+19*Math.cos(a)-6*Math.sin(a),cy+34*Math.sin(a),2.3,2.3,'#ffffcd');
   }
  }
  const px=s.x-s.camera;
  if(s.roll||s.thrust){
   for(let j=0;j<19;j++){
    const a=j*2.4+t*8,d=14+j*3.7;
    ellipse(px-s.face*d,s.y+Math.sin(a)*(s.roll?31:12)-s.vy*d/310,2+j%3,1.8,s.roll?'#ffe487d9':'#baffffd9');
   }
  }
  if(s.echo){
   const {age,x:ox,y:oy}=s.echo;
   if(!motionOff&&age<1.4){
    g.beginPath();g.arc(ox-s.camera,oy,age*480,0,7);
    g.strokeStyle='rgba(151,255,248,'+(.78-age*.5)+')';g.lineWidth=3;g.stroke();
   }
   const dx=goal.x-s.x,dy=goal.y-s.y,d=Math.hypot(dx,dy);
   g.save();g.translate(px,s.y);g.rotate(Math.atan2(dy,dx));
   for(let k=60;k<d-35;k+=24){
    const u=k+(motionOff?0:(age*64)%24);
    ln(u-6,-5,u,0,'#bdffed',3);ln(u,0,u-6,5,'#bdffed',3);
   }
   g.restore();
  }
  if(s.window){
   box(397,455,166,5,'#083349');box(397,455,166*s.window/4,5,'#ffd576');
   caption('VRILLE × '+s.combo+'   ·   '+s.rings.length+'/6',480,444,'#ffe7a7');
  }
 }

 function paint() {
  box(0,0,W,H,'#0e5d77');
  if (hasArt(art)) g.drawImage(art,-s.camera * .144,0,W+130,H);
  const depth=g.createLinearGradient(0,150,0,H);
  depth.addColorStop(0,'#1b748022'); depth.addColorStop(1,'#092a4b99');
  box(0,150,W,H-150,depth);
  scenery.rays(380-s.camera*.14,0,490,'#a9fff238');
  scenery.school(518-s.camera*.43,212,'#0c405aa8');
  scenery.school(952-s.camera*.67,459,'#ffd68494');
  ln(0,162,W,162,'#d7f7da66',2);
  for (const [left,right,speed] of currents) {
   const x = left - s.camera;
   if (right - s.camera < 0 || x > W) continue;
   for (let i=0;i<17;i++) {
    const y = 247 + ((i * 43 + (motionOff ? 0 : s.time * speed)) % 201 + 201) % 201;
    const px=x+rand(i+left)*(right-left);
    ln(px,y,px+5,y+Math.sign(speed)*14,'#b4eeca94',1.4);
   }
  }
  mantaRoute();
  for(const bell of air) {
   const x=bell.x-s.camera;
   if(x<-60||x>W+60)continue;
   ellipse(x,bell.y+10,29,9,'#b0e8d786');
   ellipse(x,bell.y,26,18,'#c7fae23c');
   for(let i=0;i<7;i++){
    const offset=motionOff?i/7:(s.time*.55+i/7)%1;
    ellipse(x + (rand(i + bell.x) - .5) * 32,bell.y+4-offset*57,3+rand(i)*4,4,'#e1f7e1ad');
   }
   if(Math.abs(s.x-bell.x)>60||Math.abs(s.y-bell.y-54)>38)caption('AIR',x,bell.y+61);
  }
  for(const lamp of lamps) {
   const x=lamp.x-s.camera;
   if(x<-80||x>W+80)continue;
   const lit=s.recovered.includes(lamp);
   ellipse(x,lamp.y,lit?38:24,lit?32:22,lamp.ink+(lit?'56':'3d'));
   ellipse(x,lamp.y,20,17,lamp.ink);
   ellipse(x,lamp.y,17,14,lit?lamp.ink:'#112e43');
   if(!lit){
    const glow=motionOff?5:5+2*Math.sin(s.time*3);
    ellipse(x,lamp.y,glow,glow,lamp.ink);
    ln(x-12,lamp.y-16,x+12,lamp.y-16,'#fcecc3',2);
   }
   caption((lit ? '✓ ' : lamp.mark+' ') + lamp.name,x,lamp.y-75,lamp.ink);
  }
  if(s.recovered.length===lamps.length || end.x-s.camera<W) {
   const x=end.x-s.camera;
   const lit=s.recovered.length===lamps.length;
   ellipse(x,end.y,45,43,lit?'#aaf4b770':'#28475ca0');
   caption(lit?'B · BALISE':'BALISE · 3 FANAUX',x,end.y-75);
  }
  mietteSecrets.paint("5-1",300-s.camera,425);
  const x=s.x-s.camera;
  for(let i=0;i<4;i++)ellipse(x - s.face*(13+i*11),s.y-4-i*5,2.4+i*.5,2.4,'#baf2ecb1');
  const speed = Math.hypot(s.vx,s.vy);
  const tilt = motionOff ? 0 : clip(s.vy / 300,-.45,.45);
  g.save();
  g.translate(x,s.y);
  g.rotate(tilt*s.face);
  if(s.roll && !motionOff)g.rotate(s.face*Math.PI*2*(1-s.roll/.48));
  if (hasArt(swimmers)) {
   g.scale(s.face,1);
   const frame = speed < 24 || motionOff ? 0 : 1 + Math.floor(s.time * 6) % 2;
   g.drawImage(swimmers,frame*128,hero*82,128,82,-48,-40,96,62);
  } else {
   const previous=cam;
   cam=0;
   g.rotate(s.face*.9);
   actor(0,27,0,hero,s.face,false,true,.70);
   cam=previous;
  }
  g.restore();
 }

 if(window.mietteFree&&query.get('chapitre')==='5')intro();
 return { unlocked, completed, intro, clear, pause, jump, tick, act, hud, paint, snapshot: () => ({ ...s }) };
})();
