'use strict';

window.chapterFinales = (() => {
 const data = {
  6: { place: 'COBÁ', title: 'Au pied de Nohoch Mul', cover: artAsset('nohoch-mul-vista.webp'),
   key: 'miette-coba-finale-v1', oldKey: 'miette-coba-prototype-1', oldValue: 'done' },
  7: { place: 'TULUM', title: 'Le Quai des trois voiles', cover: artAsset('tulum-quai-vista.webp'),
   key: 'miette-tulum-finale-v1', oldKey: 'miette-tulum-passe-v1', oldValue: '3' }
 };
 const cob = [
  [0, 237, 433], [275, 457, 396], [510, 718, 356], [776, 953, 303],
  [1015, 1205, 343], [1255, 1400, 296], [1456, 1640, 251], [1690, 1960, 206]
 ];
 const docks = [
  [0, 366, 409], [423, 612, 390], [674, 1019, 374], [1083, 1330, 402],
  [1385, 1562, 376], [1633, 1950, 352], [491, 588, 320], [640, 790, 282],
  [912, 1024, 308], [1134, 1264, 326], [1510, 1580, 299]
 ];
 const posts = [
  { x: 644, y: 356, hint: 'Miette se pose devant la pierre fendue. Le bon repère se divise en deux.', names: ['Roche ronde', 'Pierre fendue', 'Colonne'], glyphs: ['●', '◈', '▮'], answer: 1 },
  { x: 1568, y: 251, hint: 'Inès montre le reflet du soleil. Cherche l’eau au pied du temple.', names: ['Bassin', 'Escalier', 'Canopée'], glyphs: ['≋', '▟', '♣'], answer: 0 }
 ];
 const sails = [
  { x: 883, y: 374, icon: '☾', name: 'Lune', shade: '#9ab9ff', phase: 1.5 },
  { x: 1212, y: 402, icon: '✳', name: 'Soleil', shade: '#ffcb79', phase: 3.2 },
  { x: 1777, y: 352, icon: '◇', name: 'Losange', shade: '#efa4a2', phase: .7 }
 ];
 const checkpoints = { 6: [[77, 433], [544, 356], [1295, 296]], 7: [[77, 409], [711, 374], [1419, 376]] };
 const viewfinderStops = [219, 480, 741];
 const duration = 33;
 let run = 0;
 let s;
 let pointer = null;
 let stickX = 0;
 const stick = $('#stick');

 function read(key) { try { return mietteSave.getItem(key); } catch { return null; } }
 function write(key, value) { try { mietteSave.setItem(key, value); } catch {} }
 // Earlier chapters ended at the preceding level. Honor saves from that campaign.
 for (const chapter of Object.values(data)) {
  if (!read(chapter.key) && read(chapter.oldKey) === chapter.oldValue) write(chapter.key, 'legacy');
 }
 function ready(id) {
  if (!read(data[id].key)) write(data[id].key, 'ready');
 }
 function completed(id) { return read(data[id].key) === 'done'; }
 function proceeds(id) { return completed(id) || read(data[id].key) === 'legacy'; }
 function unlocked(id) { if(window.mietteFree)return true;
  return campaignOpen(3) && (id === 6 ? window.coba?.isComplete() :
   proceeds(6) && window.tulum?.isComplete());
 }

 function clear() {
  pointer = null;
  stickX = 0;
  stick.style.setProperty('--joy-x', '0px');
 }

 function steer(event) {
  const box = stick.getBoundingClientRect();
  const radius = box.width * .35;
  if (!radius) return;
  const x = (event.clientX - box.left - box.width / 2) / radius;
  stickX = Math.sign(x) * clip((Math.abs(x) - .1) / .9, 0, 1);
  stick.style.setProperty('--joy-x', Math.round(stickX * radius) + 'px');
 }

 stick.addEventListener('pointerdown', event => {
  if (!(level in data) || mode !== 'play' || pointer !== null) return;
  event.preventDefault();
  pointer = event.pointerId;
  stick.setPointerCapture?.(pointer);
  steer(event);
 });
 stick.addEventListener('pointermove', event => { if (pointer === event.pointerId) steer(event); });
 for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  stick.addEventListener(event, e => { if (e.pointerId === pointer) clear(); });
 }

 // Leave room for the thumb at spawn without moving any collision geometry.
 const cameraFor = x => clip(x - 315, -112, 1070);
 function reset(id, target = sails[(run++) % sails.length]) {
  const [x, y] = checkpoints[id][0];
  s = { jumpFX:makeJumpFX(), x, y, target, maxX: x, vx: 0, vy: 0, face: 1, ground: true, camera: cameraFor(x), time: 0,
   notes: 0, aim: null, bearing: 480, checkpoint: 0, timeLeft: duration, started: false,
   falls: 0, errors: 0, grace: 0, edge: 0, pendingJump: 0, message: '', until: 0, reveal: null };
 }

 function open(id,resume = false) {
  if (!unlocked(id)) return;
  level = id;
  const saved = resume ? gameCheckpoint.resume('finale-'+id) : null;
  reset(id);
  display('screen');
  panel(data[id].place + ' · NIVEAU 3 / 3', data[id].title, id === 6 ?
   'Au-dessus de la forêt, la brume se lève sur Nohoch Mul. Depuis les terrasses au pied du temple, aligne la carte avec deux repères. Ils révéleront la route de Tulum.\n\nJoystick pour avancer et viser, A pour sauter ou baisser la carte, B pour observer et valider.' :
   'Inès reconnaît le fanion de la capitaine · ' + s.target.icon + ' ' + s.target.name.toLowerCase() +
   '. Traverse les pontons, repère la bonne voile et parle-lui avec B quand la passerelle se pose.\n\nLe départ est dans 33 secondes à partir du premier pas. Sur les pontons, A permet de sauter et de passer au-dessus des chariots.',
   saved ? 'Reprendre au dernier repère' : id === 6 ? 'Rejoindre les terrasses' : 'Courir sur les pontons', () => start(saved), 'Retour au chapitre', back);
  hud();
 }

 function start(saved = null) {
  const sail = level===7 && saved ? sails.find(item=>item.name===saved.sail) : null;
  reset(level,sail||s.target);
  if(saved&&Number.isInteger(saved.post)&&checkpoints[level][saved.post]){
   s.resumed=true;s.checkpoint=saved.post;[s.x,s.y]=checkpoints[level][saved.post];s.camera=cameraFor(s.x);
   if(level===6)s.notes=Number(saved.notes)&3;
   else if(saved.post>0)s.timeLeft=21;
  }
  display('play');
  hud();
 }

 function back() {
  if (window.mietteChapters) window.mietteChapters.open(level === 6 ? 2 : 3);
  else menu();
 }

 function say(message, seconds = 2.5) {
  s.message = message;
  s.until = s.time + seconds;
 }

 function pause() {
  s.pendingJump = 0;
  display('pause');
  panel(data[level].place + ' · PAUSE', 'Une pause sur le chemin',
   level === 6 ? 'A pour sauter ou baisser la carte. B près d’un repère, puis joystick pour aligner le viseur et B pour confirmer.' :
    'A pour franchir les trous et les chariots. B devant le bon fanion au moment où la passerelle touche le quai. Une chute coûte 2 s et une mauvaise voile 3 s.',
   'Reprendre', () => { display('play'); hud(); }, 'Retour au chapitre', back);
 }

 function finish() {
  const pyramid = level === 6;
  const faults=s.falls+s.errors;
  mietteAwards.earn(pyramid?"2-3":"3-3",s.resumed?1:faults===0?3:faults<=2?2:1,s.resumed?null:pyramid?s.time:s.timeLeft,pyramid?"time":"margin");
  write(data[level].key, 'done');
  gameCheckpoint.clear('finale-'+level);
  display('win');
  panel(data[level].place + ' · CHAPITRE TERMINÉ', pyramid ? 'La route qui mène à la mer' : 'Le reçu des « Originaux »',
   pyramid ? 'Les deux repères se superposent. La route sort de la jungle et rejoint une lanterne sur la côte. Inès replie la carte. « À Tulum, ce signal devrait déjà être allumé. »' :
    'La capitaine déplie un reçu signé par le Collectionneur. Des caisses marquées « Originaux » sont parties vers Bacalar.' +
    '\n\n' + Math.ceil(s.timeLeft) + ' s de marge' + (s.falls === 0 && s.errors === 0 ? ' · traversée sans faute' : '') + '.',
   pyramid ? 'Continuer vers Tulum' : 'Continuer vers Bacalar',
   () => pyramid ? window.tulum.intro(false,true) : window.bacalar.intro(true), 'Retour au chapitre', back);
  window.mietteArrival?.reward(pyramid?2:3,$('#primary'));
  window.tulum?.refreshEntry();
  window.bacalar?.refreshEntry();
  hud();
  [392, 523, 659].forEach((note, i) => playTone(note, .3, 'triangle', .08, .11 * i));
 }

 function fail() {
  s.timeLeft = 0;
  display('screen');duoResult('retry');
  panel('TULUM · DÉPART MANQUÉ', 'La capitaine largue les amarres',
   'Réessaie en repérant le fanion en avance. La passerelle remonte après chaque accostage, puis le bateau revient.' ,
   'Repartir du quai', start, 'Retour au chapitre', back);
  hud();
 }

 function jump() {
  if (s.aim !== null) {
   s.aim = null;
   return;
  }
  // The same impulse applies on the edge and on the landing frame.
  if (!s.ground && !s.edge) {
   if (s.vy > 0) s.pendingJump = .12;
   return;
  }
  s.edge = s.pendingJump = 0;
  s.ground = false;
  startJumpFX(s.jumpFX,Math.abs(s.vx));
  s.vy = -425;
  if (level === 7) s.started = true;
  playTone(235, .09, 'sine', .035);
 }

 function near(points, range) { return points.find(point => Math.abs(s.x - point.x) < range && Math.abs(s.y - point.y) < 33); }

 // The upper walkway ends above the Soleil berth. Walking off its right
 // edge lands on the lower dock, while jumping overshoots the captain.
 function aboveBerth() {
  return s.ground && Math.abs(s.x - s.target.x) < 85 && s.target.y - s.y > 33;
 }
 const descend = 'Marche vers la droite sans sauter pour descendre sur le ponton.';

 function berth(sail) {
  const phase = ((s.time + sail.phase) % 6.8) / 6.8;
  return { docked: phase >= .22 && phase < .77, offset: 75 * (1 - smooth(phase / .22) + smooth((phase - .77) / .23)) };
 }

 function act() {
  if (s.grace > 0) return;
  if (level === 6) {
   if (s.aim) {
    if (Math.abs(s.bearing - viewfinderStops[s.aim.answer]) > 65) {
     say('La carte ne se superpose pas. Regarde le symbole du repère.');
     playTone(155, .17, 'triangle', .052);
     return;
    }
    s.foundAt=s.time;
    s.notes |= 1 << posts.indexOf(s.aim);
    savePoint();
    s.aim = null;
    say(s.notes === 3 ? 'Les deux repères donnent la route de Tulum.' : 'Premier repère tracé sur la carte.');
    playTone(587, .3, 'sine', .10);
    return;
   }
   const post = near(posts, 58);
   if (post) {
    s.aim = post;
    s.bearing = 480;
    s.until = 0;
   } else if (s.x > 1790 && s.y < 240) {
    if (s.notes === 3) finish();
    else say('Il manque un repère. Reviens vers une borne dorée.');
   } else say('Approche-toi d’une borne dorée pour orienter la carte.');
   return;
  }
  const boat = near(sails, 85);
  if (!boat) {
   if (aboveBerth()) s.until = 0;
   else say('Avance jusqu’à la passerelle du bon bateau.');
   return;
  }
  if (boat !== s.target) {
   s.timeLeft -= 3;
   s.errors++;
   s.grace = .7;
   if (s.timeLeft <= 0) fail();
   else say('Mauvais fanion · 3 s perdues.');
   return;
  }
  if (berth(boat).docked) finish();
  else say('Attends que la passerelle touche les planches.');
 }

 function recover(message) {
  [s.x, s.y] = checkpoints[level][s.checkpoint];
  s.jumpFX=makeJumpFX();
  s.vx = s.vy = 0;
  s.ground = true;
  s.edge = s.pendingJump = 0;
  s.falls++;
  s.grace = 1.15;
  if (level === 7) s.timeLeft -= 2;
  say(message);
 }

 function savePoint(){gameCheckpoint.set('finale-'+level,{post:s.checkpoint,notes:s.notes,sail:level===7?s.target.name:null});}

 function cart(time, x) { return x + Math.sin(time * 1.85 + x / 340) * 55; }
 function tick(dt) {
  s.time += dt;
  const pyramid=level===6,pos=pyramid?[1110,343]:[548,320];
  mietteSecrets.observe(pyramid?"2-3":"3-3",dt,!s.aim&&s.ground&&Math.abs(s.x-pos[0])<32&&Math.abs(s.y-pos[1])<8,Math.abs(s.vx)<45);
  window.mietteAudio?.intensity?.(pyramid?(s.aim?.18:Math.abs(s.vx)/295):.32+Math.max(0,16-s.timeLeft)/22+(s.ground?0:.23));
  s.grace = Math.max(0, s.grace - dt);
  const direction = clip(stickX + Number(held.right) - Number(held.left), -1, 1);
  if (s.aim) {
   s.bearing = clip(s.bearing + direction * 360 * dt, 162, 798);
   return;
  }
  if (level === 7 && Math.abs(direction) > .1) s.started = true;
  if (level === 7 && s.started) s.timeLeft -= dt;
  if (Math.abs(direction) > .12) s.face = Math.sign(direction);
  s.vx = lerp(s.vx, direction * (level === 6 ? 220 : 233), 1 - Math.exp(-dt * 13));
  advanceJumpFX(s.jumpFX,dt);
  const oldX=s.x,wasGrounded=s.ground;
  s.x = clip(s.x + s.vx * dt, 55, 1900);
  trackStride(s,hero,dt,s.x-oldX);
  const previous = s.y;
  s.vy = Math.min(780, s.vy + dt * 790);
  s.y += s.vy * dt;
  s.ground = false;
  const platforms = level === 6 ? cob : docks;
  for (const [left, right, y] of platforms) {
   if (s.vy < 0 || s.x < left || s.x > right || previous > y + .001 || s.y < y) continue;
   if(!wasGrounded)landJumpFX(s.jumpFX,s.vy);
   s.y = y;
   s.vy = 0;
   s.ground = true;
   break;
  }
  s.edge = s.ground ? 0 : wasGrounded ? .09 : Math.max(0, s.edge - dt);
  s.pendingJump = Math.max(0, s.pendingJump - dt);
  if (s.ground) checkpoints[level].forEach(([x, y], i) => {
   if (i > s.checkpoint && Math.abs(s.x-x) <= 23 && s.y === y) {s.checkpoint=i;savePoint();}
  });
  if (s.ground && s.pendingJump) jump();
  const driftwood = level === 7 && [[768, 374], [1482, 376]].some(([x, y]) =>
   s.grace <= 0 && Math.abs(s.y - y) < 26 && Math.abs(s.x - cart(s.time, x)) < 22
  );
  if (s.y > 493) recover(level === 6 ? 'Retour à la dernière terrasse. Tes repères restent tracés.' : 'Plouf ! Retour à la balise · 2 s perdues.');
  else if (driftwood) recover('Chariot ! Saute par-dessus ou prends la passerelle haute. · 2 s perdues.');
  if (level === 7 && s.timeLeft <= 0) { fail(); return; }
  s.maxX = Math.max(s.maxX, s.x);
  s.camera = lerp(s.camera, cameraFor(s.x), 1 - Math.exp(-dt * 5));
  if (level === 6 && s.x > 265 && s.reveal === null) s.reveal = s.time;
 }

 function hud() {
  const pyramid = level === 6;
  const target = pyramid ? near(posts, 58) : near(sails, 85);
  const progress = mode === 'win' ? 100 : Math.min(98, Math.floor(100 * s.maxX / 1900));
  hudText('#placeName', data[level].place);
  hudText('#leg', '03 / 03');
  $('#progress').style.width = progress + '%';
  hudMeter(progress);
  hudFlag('#stamps','urgent',String(!pyramid && s.timeLeft < 9 && mode === 'play'));
  hudText('#stampcount', pyramid ? Number(Boolean(s.notes & 1)) + Number(Boolean(s.notes & 2)) + ' / 2 REPÈRES' :
   s.target.icon + ' ' + s.target.name.toUpperCase() + ' · ' + Math.ceil(s.timeLeft) + ' s');
  hudText('#jumpLabel', s.aim ? 'RETOUR' : 'SAUTER');
  hudText('#actLabel', !pyramid ? 'PARLER' : s.aim ? 'VALIDER' : 'OBSERVER');
  const ready = pyramid ? s.aim || target || (s.x > 1790 && s.y < 240) :
   target === s.target && berth(target).docked;
  hudFlag('#act','near',Boolean(ready && s.grace <= 0));
  let instruction = !pyramid ? 'Rejoins la voile au fanion ' + s.target.icon + ' ' + s.target.name.toLowerCase() :
   s.notes === 3 ? 'Rejoins le belvédère et confirme la route avec B' : 'Observe les deux bornes dorées avec B';
  if (!pyramid && aboveBerth()) instruction = descend;
  if (!pyramid && target === s.target) instruction = berth(target).docked ? 'Passerelle posée · B pour parler' : 'Bonne voile · attends la passerelle';
  if (s.aim) instruction = s.aim.hint;
  const text = s.time < s.until && (pyramid || !ready || s.grace > 0) ? s.message : instruction;
  if ($('#mission').textContent !== text) $('#mission').textContent = text;
 }

 function rect(x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
 function polygon(points, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(...points[0]); points.slice(1).forEach(point => g.lineTo(...point));
  g.closePath(); g.fill();
 }
 function ellipse(x, y, rx, ry, ink) {
  g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
 }
 function text(content, x, y, ink = '#fff0c8', size = 15) {
  g.font = '800 ' + size + 'px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillStyle = ink; g.fillText(content, x, y);
 }
 function plaque(content, x, y, ink = '#fff0c8') {
  g.font = '800 15px system-ui, sans-serif';
  const w = g.measureText(content).width + 19;
  rect(x - w / 2, y - 18, w, 26, '#122a35ef');
  text(content, x, y, ink);
 }

 function background(pyramid, focused) {
  const art = data[level].cover;
  rect(0, 0, W, H, pyramid ? '#23544d' : '#276e83');
  const parallax = focused ? 38 : ((s.camera + 112) / 1182) * 148;
  if (hasArt(art)) g.drawImage(art, -parallax, 0, W + 148, H);
  if(!focused){
   if(pyramid)scenery.flock(715-parallax,104,'#263f42ca');
   else scenery.glitter(485-parallax,274,153,220,'#ffd9a563');
  }
  if (pyramid && !focused) {
   const mist = g.createLinearGradient(0, 130, 0, H);
   const clear = s.reveal === null ? 0 : smooth((s.time - s.reveal) / (motionOff ? .2 : 3.2));
   mist.addColorStop(0, '#c2efd400'); mist.addColorStop(.52, 'rgba(177,217,197,' + (.67 * (1 - clear)) + ')');
   mist.addColorStop(1, '#11332978');
   g.fillStyle = mist; g.fillRect(0, 130, W, H - 130);
  }
  if (!pyramid) {
   for (let i = 0; i < 53; i++) {
    const x = ((rand(i + 184) * 1070 - s.camera * .28 + (motionOff ? 0 : s.time * 14)) % 1070 + 1070) % 1070 - 52;
    const y = 287 + rand(i + 63) * 248;
    rect(x, y, 14 + rand(i + 26) * 58, 1.25, i % 3 ? '#c1f3db57' : '#ffba835b');
   }
  }
 }

 function ledges(pyramid) {
  const terrain = pyramid ? cob : docks;
  for (const [l, r, y] of terrain) {
   const left = l - s.camera, right = r - s.camera;
   if (right < -50 || left > W + 50) continue;
   if (pyramid) {
    const width = right - left;
    const base = Math.min(H + 9, y + 230);
    const support = g.createLinearGradient(0, y + 18, 0, base);
    support.addColorStop(0, '#4e594d');
    support.addColorStop(.64, '#4a685aa2');
    support.addColorStop(1, '#5d887b00');
    polygon([[left + 5, y + 12], [right - 6, y + 12], [right - width * .19, y + 73],
     [right - width * .28, base], [left + width * .28, base], [left + width * .21, y + 86]], support);
    polygon([[left + 9, y + 13], [left + width * .39, y + 17], [left + width * .46, y + 115],
     [left + width * .29, y + 165], [left + width * .23, y + 77]], '#2c4b424b');
   }
   rect(left, y, right - left, pyramid ? 39 : 20, pyramid ? '#48524d' : '#684e41');
   rect(left, y - 4, right - left, 6, pyramid ? '#c5c6a6' : '#e1ae77');
   if(pyramid){
    scenery.vine(left+17,y+25,52+rand(l)*40,l);
    scenery.vine(right-20,y+28,28+rand(r)*26,r);
   }
   if(!pyramid){
    // Rope around the end posts and a broken reflection below the dock.
    for(const edge of [left+5,right-6]){
     rect(edge-4,y-11,8,35,'#513636');
     for(let i=0;i<3;i++)rect(edge-5,y-7+i*4,10,2,'#f1c783');
    }
    for(let i=0;i<5;i++){
     const drift=motionOff?0:Math.sin(s.time*2+i)*6;
     rect(left+drift+4*i,480+i*5,Math.max(3,right-left-8*i),2,'#503a4752');
    }
   }
   for (let x = left + 6; x < right - 5; x += 16) {
    const texture = rand(x + s.camera + y);
    const w = Math.min(13, right - x);
    rect(x, y + 5, w, 5 + texture * 5, pyramid ? '#646e5d' : '#9d7357');
    if (pyramid) {
     rect(x + 2, y + 19, w, 9 + texture * 7, '#5e665b');
     if (texture > .78) ellipse(x, y - 2, 13, 4, '#647f44');
    } else if (Math.round((x - left - 6) / 16) % 5 === 0) {
     const water = 455 + rand(x + s.camera) * 23;
     const piling = g.createLinearGradient(0, y, 0, water + 19);
     piling.addColorStop(0, '#645049');
     piling.addColorStop(.81, '#644d46');
     piling.addColorStop(1, '#574b4a07');
     const phase=(scenery.time()*.64+rand(l+x+s.camera))%1;
     ellipse(x+4,water,16+phase*18,3+phase*4,'#c2efd035');
     ellipse(x+4,water,14,3,'#c2efd069');
     rect(x, y - 8, 8, water - y + 16, piling);
     rect(x + 2, y - 7, 2, (water - y) * .85, '#ad8463');
    }
   }
  }
 }

 function boat(sail) {
  const x = sail.x - s.camera;
  if (x < -140 || x > W + 140) return;
  const state = berth(sail);
  const y = sail.y - 7 - state.offset;
  ellipse(x + 15, y + 29, 66, 15, '#1b415d8d');
  polygon([[x - 51, y], [x + 68, y - 9], [x + 43, y + 18], [x - 32, y + 22]], '#593d45');
  rect(x - 44, y - 3, 101, 5, '#d4a675');
  rect(x + 4, y - 112, 4, 109, '#886750');
  polygon([[x + 4, y - 107], [x - 51, y - 13], [x + 4, y - 19]], '#f3e5bf');
  polygon([[x + 12, y - 97], [x + 51, y - 23], [x + 12, y - 19]], '#e6c6a6');
  polygon([[x + 8, y - 118], [x + 50, y - 111], [x + 8, y - 91]], sail.shade);
  text(sail.icon, x + 23, y - 103, '#263049', 14);
  plaque(sail.icon + ' ' + sail.name, x, y - 165, sail.shade);
  if (state.docked) {
   polygon([[x + 24, y + 1], [x + 50, y + 1], [x + 44, sail.y + 11], [x + 18, sail.y + 11]], '#f0ce99');
  }
 }

 function viewfinder() {
  background(true, true);
  rect(0, 155, W, 362, '#122732b4');
  plaque('Choisis le symbole · B pour valider', 480, 205, '#ffe4a9');
  for (const [i, x] of viewfinderStops.entries()) {
   const active = Math.abs(s.bearing - x) < 65;
   rect(x - 94, 253, 188, 118, active ? '#e5c785' : '#547767');
   rect(x - 91, 256, 182, 112, '#163338');
   text(s.aim.glyphs[i], x, 319, '#fff0be', 40);
   text(s.aim.names[i], x, 348);
  }
  text('⌃', s.bearing, 400, '#fed790', 32);
 }

 function paint() {
  const pyramid = level === 6;
  if (s.aim) return viewfinder();
  background(pyramid, false);
  if (!pyramid) sails.forEach(boat);
  ledges(pyramid);
  if (pyramid) {
   for (const [i, post] of posts.entries()) {
    const x = post.x - s.camera;
    rect(x - 8, post.y - 33, 16, 33, '#687a66');
    ellipse(x, post.y - 32, 13, 8, '#d4b768');
    plaque(s.notes & 1 << i ? 'REPÈRE TRACÉ' : 'B · REPÈRE', x, post.y - 99);
   }
   plaque('B · BELVÉDÈRE', 1850 - s.camera, 170);
  } else {
   for (const [x, y] of [[768, 374], [1482, 376]]) {
    const px = cart(s.time, x) - s.camera;
    rect(px - 19, y - 26, 38, 17, '#ac6849');
    rect(px - 18, y - 25, 35, 3, '#e1a571');
    ellipse(px - 12, y - 6, 5, 5, '#292637');
    ellipse(px + 12, y - 6, 5, 5, '#292637');
   }
  }
  const prior = cam;
  cam = s.camera;
  const cheer=clip((s.time-(s.foundAt??-5))/1.32,0,1);
  const loop=motionOff?0:Math.sin(cheer*Math.PI);
  if (pyramid && hasArt(castArt)) {
   g.save();
   g.translate(clip(s.x+82,166,1890)-s.camera-68*loop,Math.max(125,s.y-92)-34*loop);
   g.scale(cheer<.6||s.grace>0?-1:1,1);
   g.rotate(loop*.24);
   drawMiettePose(castArt, motionOff ? 0 : Math.floor(s.time * 8) % 2, 49, 50, -32, false);
   g.restore();
  }
  const reacts=s.ground&&Math.abs(s.vx)<20&&(s.grace>0||cheer<1);
  const pose=reacts&&gazeIdle(s.x-s.camera,s.y,hero,0,1,.72,{
   yaw:.42,pitch:s.grace>0?.5:-.68,time:s.time,mood:s.grace>0?'worried':'joy',
   hand:1,arm:s.grace>0?0:loop,wave:true
  });
  if(!pose&&!jumpPose(s.x-s.camera,s.y,hero,s.face,'side',s.jumpFX,!s.ground,-s.vy,.72))
   walkingActor(s,s.x,s.y,hero,.72,true,!s.ground);
  cam = prior;
  const pos=pyramid?[1110,343]:[548,320];mietteSecrets.paint(pyramid?"2-3":"3-3",pos[0]-s.camera,pos[1]-27);
 }

 return { ready, completed, proceeds, unlocked, open, clear, pause, jump, tick, act, hud, paint,
  snapshot: () => ({ ...s, berth: s ? berth(s.target) : null }) };
})();
