'use strict';

window.bacalarTrail = (() => {
 const channelsKey = 'miette-bacalar-chenaux-v1';
 const fortKey = 'miette-bacalar-fort-v1';
 const fortArt = artAsset('bacalar-fort.webp');
 const waterArt = artAsset('bacalar-vista.webp');
 const channelRows = [214, 310, 406];
 const markings = [
  { icon: '◇', text: 'Jade', ink: '#77e5ba' },
  { icon: '≋', text: 'Turquoise', ink: '#5cdded' },
  { icon: '✦', text: 'Indigo', ink: '#9eafff' }
 ];
 const locks = [
  { x: 540, order: [0, 1, 2], answer: 0, push: 29 },
  { x: 1030, order: [0, 1, 2], answer: 2, push: -44 },
  { x: 1520, order: [2, 1, 0], answer: 1, push: 62 }
 ];
 const covers = [112, 262, 467, 640, 788];
 const rows = [312, 430];
 let stage = 1;
 let s;

 function saved(key) {
  try { return mietteSave.getItem(key) === 'done'; } catch { return false; }
 }

 function save(key) {
  try { mietteSave.setItem(key, 'done'); } catch {}
 }

 function unlocked(number) { if(window.mietteFree)return true;
  return window.bacalar.available() &&
   (number === 1 || (number === 2 && window.bacalar.completed()) || (number === 3 && saved(channelsKey)));
 }

 function completed(number) {
  return number === 1 ? window.bacalar.completed() : saved(number === 2 ? channelsKey : fortKey);
 }

 function leave() { stage = 1; }

 function open(number,resume = false) {
  if (!unlocked(number)) return;
  stage = number;
  level = 5;
  const saved = resume ? gameCheckpoint.resume('bacalar-'+stage) : null;
  reset();
  display('screen');
  if (stage === 2) {
   panel('BACALAR · NIVEAU 2 / 3', 'Les Chenaux des sept couleurs',
    'La carte sauvée de la barge montre trois passages dans cet ordre. ◇ Jade, ✦ Indigo, ≋ Turquoise. Approche-toi de la bonne ouverture et confirme avec B.\n\nLes courants te déportent. Avec A, un coup de pagaie appuyé annule la dérive un instant. Les passages validés restent acquis.',
    saved ? 'Reprendre les chenaux' : 'Suivre la carte', () => start(saved), 'Retour au chapitre', back);
  } else {
   panel('BACALAR · NIVEAU 3 / 3', 'Les Archives du fort',
    'Le registre du Collectionneur est à l’autre bout du fort. Clara prend la galerie haute et Camille passe au niveau de la cour. Chacun doit ouvrir la grille de l’autre.\n\nB actionne un levier. Passe le relais avec A depuis ce levier pour couper la lanterne de l’autre pendant 4 s. Une fois par levier. A fonctionne aussi dans les alcôves.',
    saved ? 'Reprendre les Archives' : 'Entrer dans le fort', () => start(saved), 'Retour au chapitre', back);
  }
  hud();
 }

 function back() {
  if (window.mietteChapters) window.mietteChapters.open(4);
  else menu();
 }

 function reset() {
  s = stage === 2 ? { x: 125, y: 310, camera: 0, time: 0, pass: 0, brace: 0, wait: 0, slips: 0, note: '', until: 0 } :
   { x: [112, 112], shelter: [112, 112], active: 0, switches: [false, false], time: 0,
    coverUntil:0, coverUsed:[false,false], safeUntil: 0, alerts: 0, note: '', until: 0 };
 }

 function start(saved = null) {
  reset();s.resumed=Boolean(saved);
  if (stage === 2 && Number.isInteger(saved?.pass) && saved.pass > 0 && saved.pass < locks.length) {
   s.pass=saved.pass;s.x=locks[s.pass-1].x+105;s.camera=Math.max(0,s.x-280);
  }
  if (stage === 3 && Array.isArray(saved?.switches) && saved.switches.length===2) {
   s.switches=saved.switches.map(Boolean);
   if(s.switches[0])s.x[0]=s.shelter[0]=262;
   if(s.switches[1])s.x[1]=s.shelter[1]=467;
  }
  display('play');
  hud();
 }

 function pause() {
  display('pause');
  const help = stage === 2 ? 'Joystick pour pagayer. A pour contrer le courant. B pour prendre un passage. La carte montre ◇ Jade, ✦ Indigo, ≋ Turquoise.' :
   'Joystick pour avancer. A pour changer de personnage. B pour les leviers et le registre. Les alcôves sombres abritent des lanternes.';
  panel('BACALAR · PAUSE', 'Une halte à Bacalar', help, 'Reprendre', () => { display('play'); hud(); }, 'Retour au chapitre', back);
 }

 function say(note, duration = 2.4) {
  s.note = note;
  s.until = s.time + duration;
 }

 function finish() {
  const faults=stage===2?s.slips:s.alerts;mietteAwards.earn("4-"+stage,s.resumed?1:faults===0?3:faults<=2?2:1,s.resumed?null:s.time);
  save(stage === 2 ? channelsKey : fortKey);
  gameCheckpoint.clear('bacalar-'+stage);
  display('win');
  if (stage === 2) {
   panel('BACALAR · NIVEAU 2 TERMINÉ', 'Une entrée sous le fort',
    'Le dernier chenal débouche au pied du bastion. À travers les barreaux, Inès distingue un registre ouvert sous une lampe.' +
    (s.slips === 0 ? '\n\nTrois passages réussis du premier coup.' : ''),
    'Entrer dans les Archives du fort', () => open(3,true), 'Retour au chapitre', back);
  } else {
   panel('BACALAR · CHAPITRE IV TERMINÉ', 'Le registre des couleurs',
    'Camille et Clara ouvrent le registre ensemble. Chaque carte volée y porte le nom de son prochain acheteur. Sur la dernière page, Inès lit une adresse entourée de rouge. « Puerto Morelos. La prochaine livraison est déjà en route. »' +
    (s.alerts === 0 ? '\n\nTraversée du fort sans donner l’alerte.' : ''),
    'Retour au chapitre', back, 'Rejouer les Archives', start);
   if (window.mietteReef?.unlocked() && window.mietteChapters) {
    const next = $('#reefNext');
    next.hidden = false;
    next.onclick = () => window.mietteChapters.open(5);
    window.mietteArrival?.reward(4,next);
   }
  }
  window.bacalar.refreshEntry();
  [392, 523, 659].forEach((note, i) => playTone(note, .3, 'triangle', .08, .1 * i));
 }

 function channelNearby() {
  if (s.pass === locks.length || Math.abs(locks[s.pass].x - s.x) > 85) return -1;
  return channelRows.findIndex(y => Math.abs(y - s.y) <= 33);
 }

 function act() {
  if (stage === 2) {
   if (s.wait > s.time) return;
   const lane = channelNearby();
   if (lane < 0) { say('Aligne le kayak avec une ouverture.'); return; }
   const gate = locks[s.pass];
   if (lane !== gate.answer) {
    s.slips++;
    s.x = gate.x - 213;
    s.y = 310;
    s.wait = s.time + .7;
    say('Le courant te ramène dans le bassin. Relis la carte.');
    return;
   }
   s.pass++;
   if(s.pass<locks.length)gameCheckpoint.set('bacalar-2',{pass:s.pass});
   s.x = gate.x + 105;
   say('Passage franchi.');
   playTone(440 + s.pass * 110, .26, 'sine', .09);
   if (s.pass === locks.length) finish();
   return;
  }
  const i = s.active;
  const x = s.x[i];
  const lever = i === 0 ? 262 : 467;
  if (Math.abs(x - lever) < 44 && !s.switches[i]) {
   s.switches[i] = true;
   gameCheckpoint.set('bacalar-3',{switches:s.switches});
   say(i === 0 ? 'Clara ouvre la grille de Camille. A pour le rejoindre.' : 'Camille ouvre la grille de Clara. Il faut atteindre le registre ensemble.');
   playTone(415, .25, 'triangle', .08);
  } else if (x > 846 && s.x[1 - i] > 846) finish();
  else if (x > 846) say('Le registre est là. A pour ramener le second personnage.');
  else say('Approche-toi du levier ou du registre.');
 }

 function jump() {
  if (stage === 2) {
   if (s.brace <= s.time && s.wait <= s.time) s.brace = s.time + 1.45;
   return;
  }
  if (!sheltered(s.x[s.active]) && s.x[s.active] <= 846) {
   say('Rejoins une alcôve sombre pour passer le relais.');
   return;
  }
  const i=s.active;
  const help=s.switches[i]&&!s.coverUsed[i]&&Math.abs(s.x[i]-(i?467:262))<34;
  s.coverUntil=0;
  if(help){
   s.coverUsed[i]=true;s.coverUntil=s.time+4;
   playTone(659,.22,'sine',.065);playTone(880,.29,'sine',.05,.11);
  }
  s.active = 1 - s.active;
  s.relayAt=s.time;
  say(s.active === 0 ? 'Clara · galerie haute' : 'Camille · cour basse', 1);
 }

 function sheltered(x) { return covers.some(cover => Math.abs(x - cover) < 34); }

 function beam(i) {
  const phase = s.time * (i === 0 ? 1.7 : 1.53) + i * 1.8;
  return 579 + Math.sin(phase) * 235;
 }

 function tick(dt, x, y) {
  s.time += dt;
  window.mietteAudio?.intensity?.(stage===2?(s.brace>s.time?.8:.16+s.pass*.14):
   s.time<s.coverUntil?.31:sheltered(s.x[s.active])?.09:1-Math.min(.76,Math.abs(beam(s.active)-s.x[s.active])/200));
  if (stage === 2) {
   const gate = locks[s.pass];
   if (!gate) return;
   mietteSecrets.observe("4-2",dt,s.pass===0&&Math.hypot(s.x-175,s.y-417)<29,Math.hypot(x,y)<.2);
   if (s.wait > s.time) return;
   const inCurrent = s.x > gate.x - 320;
   const braced = s.brace > s.time;
   const power = braced ? 174 : 133;
   const drift = inCurrent && !braced ? gate.push * (.71 + .29 * Math.sin(s.time * 2.1)) : 0;
   const length = Math.max(1, Math.hypot(x, y));
   const previous = s.pass === 0 ? 80 : locks[s.pass - 1].x + 77;
   paddling.advance(s,dt,x*power/length,y*power/length);
   s.x = clip(s.x + x * power / length * dt, previous, gate.x - 34);
   s.y = clip(s.y + (y * power / length + drift) * dt, 182, 431);
   s.camera = lerp(s.camera, clip(s.x - 280, 0, 1030), 1 - Math.exp(-dt * 4.7));
   return;
  }
  mietteSecrets.observe("4-3",dt,s.switches.every(Boolean)&&s.x.every(v=>Math.abs(v-640)<19),Math.abs(x)<.16);
  const i = s.active;
  const otherGate = i === 0 ? 565 : 338;
  const before=s.x[i];
  s.x[i] = clip(s.x[i] + x * 149 * dt, 83, s.switches[1 - i] ? 882 : otherGate - 15);
  const position = s.x[i];
  trackStride(s,1-i,dt,position-before);
  const alcove = covers.find(cover => Math.abs(position - cover) < 21);
  if (alcove) s.shelter[i] = alcove;
  if (s.time >= s.coverUntil && s.time >= s.safeUntil && position > 312 && position < 838 && !sheltered(position) && Math.abs(beam(i) - position) < 34) {
   s.alerts++;
   s.x[i] = s.shelter[i];
   s.safeUntil = s.time + 1.3;
   say('Repéré ! Retour à la dernière alcôve.');
   playTone(128, .22, 'triangle', .07);
  }
 }

 function hud() {
  const channel = stage === 2;
  const done = mode === 'win';
  hudText('#placeName', 'BACALAR');
  hudText('#leg', channel ? '02 / 03' : '03 / 03');
  const progress = done ? 100 : channel ? s.pass * 33 : Math.min(98, Math.floor((s.x[0] + s.x[1] - 224) / 15.4));
  $('#progress').style.width = progress + '%';
  hudMeter(String(progress));
  hudFlag('#stamps','urgent','false');
  hudText('#stampcount', channel ? s.pass + ' / 3 CHENAUX' : (s.active === 0 ? 'CLARA' : 'CAMILLE') + ' · ' + s.switches.filter(Boolean).length + ' / 2 GRILLES');
  hudText('#jumpLabel', channel ? 'PAGAIE' : 'RELAIS');
  hudText('#actLabel', channel ? 'PASSER' : 'AGIR');
  const clue = ['◇ Jade', '✦ Indigo', '≋ Turquoise'][s.pass];
  const action = channel ? channelNearby() >= 0 :
   Math.abs(s.x[s.active] - (s.active === 0 ? 262 : 467)) < 44 || s.x[s.active] > 846;
  hudFlag('#act','near',String(action));
  const objective = channel ? (clue ? 'Carte · prochain passage ' + clue : 'Entrée du fort découverte') :
   s.switches.every(Boolean) ? 'Amène Camille et Clara au registre, à droite' :
    s.switches[s.active] ? 'A dans une alcôve sombre pour passer le relais' : 'B au levier pour ouvrir la grille de l’autre';
  const covering=!channel&&s.time<s.coverUntil;
  hudText('#mission', covering?(s.active?'Clara':'Camille')+' coupe la lanterne · '+Math.ceil(s.coverUntil-s.time)+' s':s.time<s.until?s.note:objective);
 }

 function rect(x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
 }

 function light(x, y, rx, ry, color) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fill();
 }

 function text(line, x, y, color = '#ffedca', size = 17) {
  g.fillStyle = color;
  g.font = '800 ' + size + 'px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(line, x, y);
 }

 function plate(art, fallback) {
  rect(0, 0, W, H, fallback);
  if (hasArt(art)) g.drawImage(art, 0, 0, W, H);
 }

 function paddler() {
  const x = s.x - s.camera;
  paddling.kayak(s);
  if (s.brace > s.time) light(x, s.y + 6, 51, 2, '#c7ffdb');
 }

 function paintWater() {
  plate(waterArt, '#18596a');
  rect(0, 144, W, H - 144, '#12355864');
  scenery.glitter(552-s.camera*.1,147,180,285,'#ffe0a057');
  for (const [i, gate] of locks.entries()) {
   const x = gate.x - s.camera;
   if (x < -105 || x > W + 105) continue;
   // Reeds divide the three open channels, never the navigation lanes.
   for(const y of [162,262,358,458]){
    light(x+49,y+7,49,11,'#134d53a3');
    light(x+49,y,39,9,'#516848');
    const wind=4*Math.sin(scenery.time()*2+x+s.camera+y);
    for(let k=0;k<8;k++){
     const a=x+18+9*k,b=y-8-16*rand(k+i*19+y);
     shape([[a-4,y],[a+wind+k-4,b],[a+3,y]],k%2?'#aac36e':'#679651');
    }
    rect(x+18+wind,y+13,61,1.5,'#c7ffe594');
   }
   for (const [j, y] of channelRows.entries()) {
    const mark = markings[gate.order[j]];
    light(x, y + 6, 78, 35, mark.ink + '45');
    // Keep the passage itself clear, with the sign on its far bank.
    if (i < s.pass) continue;
    const signX = x + 129;
    rect(signX - 56, y - 20, 112, 30, '#102f3c');
    text(mark.icon + ' ' + mark.text, signX, y + 1, mark.ink, 16);
    if (i !== s.pass) continue;
    for (let k = 0; k < 4; k++) {
     const pulse = motionOff ? .5 : (s.time * .86 + k * .25) % 1;
     const py = y + (pulse - .5) * 46 * Math.sign(gate.push);
     text(gate.push > 0 ? '⌄' : '⌃', x - 118 + 10 * k, py, '#c9ffe3ac', 17);
    }
   }
  }
  paddler();if(s.pass===0)mietteSecrets.paint("4-2",175-s.camera,417);
 }

 function paintFort() {
  plate(fortArt, '#19273c');
  // A continuous curtain wall with crenellated bastions and embrasures.
  const wall=g.createLinearGradient(0,160,0,H);
  wall.addColorStop(0,'#805e54');wall.addColorStop(.58,'#443440');wall.addColorStop(1,'#181e32');
  rect(52,192,857,348,wall);
  for(let i=0;i<16;i++){
   const x=52+54*i;
   rect(x,173,32,21,'#795953');rect(x,171,32,4,'#e1ac79');
   rect(x+9,194,41,12,'#482b393b');
   rect(x+18,316,5,50,'#22193069');
  }
  rect(52,190,857,5,'#c19067');
  for(let i=0;i<4;i++){
   for(let x=58+(i%2)*30;x<874;x+=63){
    rect(x,437+i*23,60,21,rand(x+i)>.5?'#66505a80':'#86635754');
   }
  }
  for(const x of [18,874]){
   rect(x,151,68,389,wall);rect(x,151,12,389,'#f4b07536');
   for(let j=0;j<3;j++)rect(x+j*25,130,18,24,'#976e57');
   for(let j=0;j<10;j++)rect(x,154+j*36,68,2,'#271d314d');
   for(const y of [150,247,362,475]){
    rect(x-5,y,78,6,'#cb9a76');rect(x-3,y+6,74,6,'#3f2d3d');
    rect(x+28,y+26,11,30,'#221e31');
    light(x+33,y+47,13+2*Math.sin(scenery.time()*4+y),16,'#ffb55224');
    rect(x+31,y+46,5,8,'#ffc177');
   }
  }
  for(const x of [122,750]){
   const wave=5*Math.sin(scenery.time()*2+x);
   ln(x,174,x,118,'#523c3e',3);
   shape([[x,120],[x+22,125+wave],[x+46,121+wave],[x+36,133+wave],[x+46,142+wave],[x+19,144+wave],[x,139]],'#a23e47');
   dot(x+13,132+wave*.5,4,'#ffd680');
  }
  rows.forEach((y, i) => {
   rect(71, y - 59, 825, 63, '#292937');
   rect(71, y - 9, 825, 12, '#a08a6b');
   rect(71, y - 61, 825, 4, '#a69273');
   for (let course = 0; course < 3; course++) {
    for (let x = 72; x < 874; x += 38) {
     const tone = rand(x + course * 29 + i);
     const stone = tone < .32 ? '#716878' : tone < .61 ? '#645c69' : '#7b6f73';
     const stagger = course % 2 * 17;
     rect(x + stagger, y - 55 + course * 15, Math.min(36, 895 - x - stagger), 13, stone);
    }
   }
   const lantern = beam(i);
   const covered=s.time<s.coverUntil;
   const dark=covered&&i===s.active;
   if(!dark){
   g.beginPath();
   g.moveTo(lantern - 7, y - 70);
   g.lineTo(lantern - 60, y - 7);
   g.lineTo(lantern + 60, y - 7);
   g.lineTo(lantern + 7, y - 70);
   g.closePath();
   g.fillStyle = '#ffdb8d54';
   g.fill();
   light(lantern, y - 7, 42, 13, '#ffcb7290');
   }
   rect(lantern - 7, y - 75, 14, 9, '#402e36');
   rect(lantern - 4, y - 72, 8, 6, dark?'#344255':'#fff3b7');
   if(dark){
    rect(lantern-26,y-77,52,4,'#10203a');
    rect(lantern-26,y-77,52*(s.coverUntil-s.time)/4,4,'#73ffe0');
   }
   covers.forEach(x => {
    g.beginPath();
    g.moveTo(x - 34, y - 3);
    g.lineTo(x - 34, y - 32);
    g.quadraticCurveTo(x - 26, y - 55, x, y - 57);
    g.quadraticCurveTo(x + 26, y - 55, x + 34, y - 32);
    g.lineTo(x + 34, y - 3);
    g.closePath();
    g.fillStyle = '#19263a';
    g.fill();
    g.strokeStyle = '#b29882';
    g.lineWidth = 2;
    g.stroke();
   });
   const barrier = i === 0 ? 565 : 338;
   if (!s.switches[1 - i]) {
    for (let t = -12; t <= 12; t += 6) rect(barrier + t, y - 58, 4, 57, '#ffcf93');
   }
   const lever = i === 0 ? 262 : 467;
   rect(lever - 5, y - 24, 10, 21, '#9d755b');
   light(lever + (s.switches[i] ? 7 : -7), y - 32, 4, 4, s.switches[i] ? '#aef1bd' : '#ffda99');
   rect(851, y - 16, 29, 13, '#815c48');
   rect(854, y - 23, 23, 7, '#ecdb9d');
   rect(865, y - 23, 1, 7, '#88664d');
   rect(lever-85,y-105,170,26,'#101d30ed');
   rect(807,y-105,111,26,'#101d30ed');
   text(s.switches[i] ? 'GRILLE OUVERTE' : 'B · LEVIER', lever, y - 86, s.switches[i] ? '#aef1bd' : '#ffda99', 16);
   text('REGISTRE', 862, y - 86, '#ffe1a3', 16);
   if (i === s.active) light(s.x[i], y, 22, 5, '#d7e8b5a8');
   const previous = cam;
   cam = 0;
   const danger=!covered&&s.x[s.active]>312&&s.x[s.active]<838&&!sheltered(s.x[s.active])&&Math.abs(beam(s.active)-s.x[s.active])<92;
   relayActor(s,i,y,1-i,covered,danger||s.safeUntil>s.time);
   if(i!==s.active&&(covered||danger)){
    const c=covered?'#8affdd':'#ffb285';
    light(s.x[i]+24,y-58,10,10,'#0d213af0');
    text(covered?'✓':'!',s.x[i]+24,y-53,c,14);
   }
   cam = previous;
   if(s.switches.every(Boolean))mietteSecrets.paint("4-3",640,y-27);
  });
 }

 return { active: () => stage > 1, leave, open, unlocked, completed, pause, jump, act, tick, hud,
  paint: () => stage === 2 ? paintWater() : paintFort(), snapshot: () => ({ stage, ...s }) };
})();
