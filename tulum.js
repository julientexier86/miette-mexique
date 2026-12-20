'use strict';

window.tulum = (() => {
 const platforms = [
  { x: -40, end: 555, y: 380, type: 'shore' },
  { x: 265, end: 431, y: 321, type: 'high' },
  { x: 413, end: 580, y: 268, type: 'high' },
  { x: 558, end: 715, y: 219, type: 'high' },
  { x: 777, end: 931, y: 242, type: 'high' },
  { x: 991, end: 1120, y: 225, type: 'high' },
  { x: 1171, end: 1329, y: 264, type: 'high' },
  { x: 1295, end: 1481, y: 298, type: 'high' },
  { x: 523, end: 639, y: 422, type: 'low' },
  { x: 615, end: 756, y: 451, type: 'low' },
  { x: 738, end: 862, y: 461, type: 'low' },
  { x: 844, end: 974, y: 454, type: 'low' },
  { x: 958, end: 1074, y: 440, type: 'low' },
  { x: 1055, end: 1235, y: 400, type: 'shore' },
  { x: 1048, end: 1123, y: 421, type: 'shore' },
  { x: 1205, end: 1371, y: 373, type: 'shore' },
  { x: 1342, end: 1535, y: 344, type: 'shore' },
  { x: 1507, end: 1905, y: 318, type: 'shore' },
  { x: 1396, end: 1458, y: 228, type: 'high' }
 ];
 const seaStart = 565;
 const seaEnd = 1070;
 const lampX = 1740;
 const endX = 1850;
 const backdrop = artAsset('tulum-vista.webp');
 const stick = $('#stick');
 const firstSignalKey = 'miette-tulum-premier-signal';
 const passageKey = 'miette-tulum-passe-v1';
 const cleanPassageKey = 'miette-tulum-passe-sans-faute-v1';
 const anchor = { x: 846, y: 430 };
 const lights = [
  { x: 259, y: 233, name: 'Large', glyph: '◉', ink: '#ffe4a0', tolerance: 24, hold: .40, period: 0 },
  { x: 493, y: 306, name: 'Arche', glyph: '∩', ink: '#aae9d4', tolerance: 19, hold: .65, period: 5.2, offset: .78, open: .49 },
  { x: 692, y: 362, name: 'Anse', glyph: '◇', ink: '#f5cb91', tolerance: 16, hold: .88, period: 6.1, offset: 2.4, open: .35 }
 ];
 const shoal = { x: 370, y: 313 };
 const aimPoints = [{ x: 132, y: 234 }, lights[0], shoal, lights[1], lights[2], { x: 754, y: 383 }];
 const boatRoute = [[108, 192], ...lights.map(({ x, y }) => [x, y + 23]), [804, 409]];
 const sailTime = 6.6;
 let s = fresh();
 let stickId = null;
 let stickX = 0;

 function fresh() {
  return {
   jumpFX:makeJumpFX(),breaks:new Map(),x: 114, y: 380, camera: 0, vx: 0, vy: 0, face: 1, ground: platforms[0], buffer: 0,
   time: 0, farthest: 114, safe: [114, 380], swim: false, grip: null,
   upper: false, lower: false, swam: false, done: false,
   chart: false, aimX: 142, links: 0, lastLinkAt: -10, convoyAt: null,
   heldAim: 0, retryAt: 0, mistakes: 0, resumed: false,
   hint: '', hintUntil: 0
  };
 }

 function available() { if(window.mietteFree)return true;
  return campaignOpen(3) && Boolean(window.coba?.isComplete()) && (window.chapterFinales?.proceeds(6) ?? true);
 }

 function refreshEntry() {
  const button = $('#tulumEntry');
  const status = $('#tulumStatus');
  if (!button || !status) return;
  const open = available();
  button.disabled = !open;
  button.dataset.locked = String(!open);
  let done = s.done;
  let clean = false;
  try {
   done ||= mietteSave.getItem(passageKey) === '3';
   clean = mietteSave.getItem(cleanPassageKey) === 'done';
  } catch {}
  status.textContent = open ? clean ? 'PASSE SANS FAUTE' : done ? 'PASSE OUVERTE' : 'CHAPITRE OUVERT' : window.coba?.isComplete() ? 'TERMINER NOHOCH MUL' : 'TERMINER COBÁ';
 }

 // Surf is an independent excursion. Return to this exact panel, even on a saved run.
 function surf(){
  const shell=document.createElement('dialog'),frame=document.createElement('iframe');
  shell.id='raceDialog';
  frame.title='La vague de Miette';
  frame.src='./surf.html?v=100#'+[+hero,+sound,+(mode==='chapters')].join(',');
  shell.append(frame);document.body.append(shell);
  window.mietteAudio?.setScene(-1);
  shell.onclose=()=>{shell.remove();window.mietteAudio?.setScene(11)};
  frame.onload=()=>frame.focus();
  shell.showModal();
 }
 for(const id of ['#surfTulum','#surfFree']){
  const button=$(id);if(button)button.onclick=surf;
 }
 function intro(preferCove = false,resumeCove = false) {
  if (!campaignGate(3)) return;
  if (!available()) {
   menu();
   const notice = $('#campaignNotice');
   notice.textContent = window.coba?.isComplete() ? 'Termine Au pied de Nohoch Mul pour ouvrir Tulum.' : 'Résous la clairière des bornes à Cobá pour ouvrir Tulum.';
   notice.hidden = false;
   return;
  }
  level = 4;
  s = fresh();
  display('screen');
  const saved = preferCove === true ? null : readPassage();
  const surfOption=$('#surfTulum');if(surfOption)surfOption.hidden=false;
  const shore = resumeCove ? gameCheckpoint.resume('tulum-crique') : null;
  const character = hero ? 'Clara' : 'Camille';
  const other = hero ? 'Camille' : 'Clara';
  panel(preferCove === true ? 'TULUM · NIVEAU 1 / 3' : 'CHAPITRE III · LE SIGNAL ABSENT', preferCove === true ? 'La Crique du ressac' : 'Tulum — Le Signal absent',
   'Le feu de la côte s’est éteint. Traverse la crique, puis allume les balises depuis la lanterne pour que les bateaux trouvent la passe.',
   saved !== null ? (saved === lights.length ? 'Revoir le passage des bateaux' : 'Reprendre à la lanterne') : shore ? 'Reprendre sur la rive' : 'Partir avec ' + character,
   saved !== null ? () => startAtLamp(saved) : () => start(shore),
   saved !== null ? 'Repartir de la crique' : 'Partir avec ' + other,
   saved !== null ? start : () => { hero = 1 - hero; start(shore); });
  hud();
 }

 function revisitPass() {
  if (!window.mietteFree && (!available() || (readPassage() === null && !s.chart))) return;
  level = 4;
  const saved = readPassage() ?? s?.links ?? 0;
  s = fresh();
  display('screen');
  panel('TULUM · NIVEAU 2 / 3', 'La Passe des récifs',
   'Stabilise la lanterne et allume les balises dans l’ordre avant que les bateaux n’avancent sur les récifs.',
   saved === lights.length ? 'Rejouer les trois balises' : 'Reprendre la visée',
   () => startAtLamp(saved === lights.length ? 0 : saved),
   saved === lights.length ? 'Revoir le passage des bateaux' : '', () => startAtLamp(saved));
  hud();
 }

 function start(shore = null) {
  s = fresh();
  if (shore===true) {
   s.resumed=true;
   s.x=1135;s.y=400;s.ground=platforms.find(p=>p.y===400&&s.x>=p.x&&s.x<=p.end);
   s.safe=[s.x,s.y];s.camera=s.x-300;s.farthest=s.x;
  }
  display('play');
  hint('Rejoins le promontoire pour observer la crique.', 4);
  hud();
 }

 function readPassage() {
  try {
   const value = mietteSave.getItem(passageKey);
   if (/^[0-3]$/.test(value ?? '')) return Number(value);
   if (mietteSave.getItem(firstSignalKey) === 'done') return 0;
  } catch {}
  return null;
 }

 function savePassage() {
  try {
   const previous = readPassage() ?? 0;
   if (s.links < previous) return;
   mietteSave.setItem(passageKey, String(s.links));
   if (s.links < lights.length) gameCheckpoint.saveHero('tulum-passe');
  } catch {}
 }

 function startAtLamp(links) {
  if (readPassage() === links && links < lights.length) gameCheckpoint.restoreHero('tulum-passe');
  s = fresh();
  s.x = lampX;
  s.y = 318;
  s.ground = platforms.at(-1);
  s.camera = 1115;
  s.farthest = lampX;
  s.links = links;
  s.resumed = true;
  display('play');
  openChart();
  hud();
 }

 function pause() {
  display('pause');
  panel('TULUM · PAUSE', 'Une halte sur la côte',
   s.chart ? 'Stabilise le faisceau jusqu’à ce que la barre soit pleine. Près des récifs, attends que l’écume se retire pour confirmer avec B ou E. A ou espace pour revenir sur la falaise.' :
    'Joystick pour avancer, A pour sauter ou remonter à une prise, B pour observer ou allumer. Au clavier, flèches gauche et droite, espace et E.',
   'Reprendre', () => { display('play'); hud(); }, 'Retour à l’accueil', menu);
 }

 function finish() {
  s.done = true;
  mietteAwards.earn("3-2",s.passagePartial?1:s.mistakes===0?3:s.mistakes<=2?2:1,s.passagePartial?null:Math.max(0,s.time-(s.passageStart||0)));
  savePassage();
  const clean = !s.resumed && !s.swam && s.mistakes === 0;
  if (clean) {
   try { mietteSave.setItem(cleanPassageKey, 'done'); } catch {}
  }
  refreshEntry();
  display('win');
  const finale = window.chapterFinales;
  const result = finale ? 'Les trois bateaux franchissent le récif. Inès file vers les pontons pour retrouver la capitaine et le reçu du Collectionneur.' : 'Les trois bateaux franchissent le récif. En accostant, la capitaine remet à Inès un reçu du Collectionneur. Des caisses marquées « Originaux » sont parties vers Bacalar.';
  let score = '';
  if (clean) score = '\n\nPasse sans faute · les pieds secs et aucun signal manqué.';
  else if (!s.resumed) score = '\n\n' + s.mistakes + (s.mistakes === 1 ? ' signal manqué' : ' signaux manqués') + '.';
  panel(finale ? 'TULUM · NIVEAU 2 / 3 TERMINÉ' : 'TULUM · CHAPITRE III TERMINÉ', 'La passe est ouverte',
   result + score,
   'Revoir le passage', () => {
    display('play');
    s.convoyAt = s.time;
    hud();
   }, 'Retour à l’accueil', menu);
  if (finale) {
   const next = $('#chapterFinaleNext');
   next.textContent = 'Continuer vers les trois voiles';
   next.hidden = false;
   next.onclick = () => finale.open(7,true);
   return;
  }
  const next = $('#bacalarNext');
  if (next && window.bacalar) {
   next.hidden = false;
   next.onclick = window.bacalar.intro;
   window.bacalar.refreshEntry();
  }
 }

 function hint(text, seconds = 3.5) {
  s.hint = text;
  s.hintUntil = s.time + seconds;
 }

 function clear() {
  const pointer = stickId;
  stickId = null;
  stickX = 0;
  if (pointer !== null && stick?.hasPointerCapture?.(pointer)) stick.releasePointerCapture(pointer);
  stick?.style.setProperty('--joy-x', '0px');
  stick?.style.setProperty('--joy-y', '0px');
 }

 function steer(event) {
  const geometry = stick.getBoundingClientRect();
  const radius = geometry.width * .36;
  if (!radius) return;
  const dx = (event.clientX - geometry.left - geometry.width / 2) / radius;
  stickX = Math.sign(dx) * clip((Math.abs(dx) - .12) / .88, 0, 1);
  stick.style.setProperty('--joy-x', Math.round(stickX * radius) + 'px');
 }

 stick?.addEventListener('pointerdown', event => {
  if (level !== 4 || mode !== 'play' || stickId !== null) return;
  event.preventDefault();
  stickId = event.pointerId;
  stick.setPointerCapture?.(stickId);
  steer(event);
 });
 stick?.addEventListener('pointermove', event => {
  if (event.pointerId === stickId) steer(event);
 });
 for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  stick?.addEventListener(event, e => { if (e.pointerId === stickId) clear(); });
 }

 function tide() {
  const phase = ((s.time + 1.6) % 12) / 12;
  const depth = phase < .45 ? smooth(phase / .45) : 1 - smooth((phase - .73) / .27);
  return { y: lerp(423, 495, depth), phase, depth };
 }

 function tideLabel(water) {
  if (water.phase >= .83 || water.depth < .33 && water.phase < .2) return 'VAGUE HAUTE';
  if (water.phase < .40) return 'LA MER SE RETIRE';
  if (water.phase < .73) return 'MARCHES À DÉCOUVERT';
  return 'LA VAGUE REMONTE';
 }

 function atLamp() {
  return Boolean(s.ground && Math.abs(s.x - lampX) < 70 && s.y < 340);
 }

 function openChart() {
  window.mietteChapters?.remember?.('3-1');
  if(!s.chart&&!s.resumed)mietteAwards.earn("3-1",!s.swam&&s.upper&&s.lower?3:!s.swam?2:1,s.time);
  s.chart = true;
  if(s.passageStart===undefined){s.passageStart=s.time;s.passagePartial=s.links>0;}
  gameCheckpoint.clear('tulum-crique');
  s.heldAim = 0;
  s.vx = 0;
  s.buffer = 0;
  if (s.links === lights.length) {
   s.convoyAt = s.time;
  } else {
   savePassage();
   hint('Du large vers l’anse, maintiens le faisceau sur chaque balise. Attends que l’écume se retire.', 5.2);
   playTone(261, .5, 'sine', .075);
  }
 }

 function sweepX() {
  const sway = motionOff ? 0 : (2.5 + 2.8 * s.links) * Math.sin(s.time * 2.6);
  return clip(s.aimX + sway, aimPoints[0].x, aimPoints.at(-1).x);
 }

 function aimedLight() {
  const x = sweepX();
  return lights.findIndex(light => Math.abs(light.x - x) <= light.tolerance);
 }

 function waterWindow(light) {
  if (!light.period) return { calm: true, phase: 0 };
  const phase = ((s.time + light.offset) % light.period) / light.period;
  return { calm: phase < light.open, phase };
 }

 function rejectSignal(message) {
  s.mistakes++;
  s.retryAt = s.time + .82;
  hint(message, 2.6);
  playTone(155, .18, 'triangle', .054);
 }

 function confirmLight() {
  if (s.convoyAt !== null || s.time < s.retryAt) return;
  const hit = aimedLight();
  const target = lights[s.links];
  if (hit < 0) {
   rejectSignal(Math.abs(sweepX() - shoal.x) <= 25 ?
    'L’écume signale un haut-fond. Vise une balise.' : 'Le faisceau passe à côté. Recentre-le sur la balise.');
   return;
  }
  if (hit < s.links) {
   hint('Cette balise est déjà allumée.');
   return;
  }
  if (hit > s.links) {
   rejectSignal('Le bateau doit d’abord rejoindre la balise ' + target.name.toLowerCase() + '.');
   return;
  }
  if (s.heldAim < target.hold) {
   rejectSignal('Le faisceau bouge encore. Garde la balise dans la lumière jusqu’à ce que la barre soit pleine.');
   return;
  }
  if (!waterWindow(target).calm) {
   rejectSignal('L’écume masque la balise. Garde la visée et attends « Eau calme ».');
   return;
  }
  s.links++;
  if (s.links === lights.length) window.chapterFinales?.ready(7);
  s.heldAim = 0;
  s.lastLinkAt = s.time;
  savePassage();
  playTone([392, 523, 659][hit], .45, 'sine', .10);
  playTone([587, 784, 988][hit], .43, 'triangle', .05, .14);
  if (s.links === lights.length) {
   s.convoyAt = s.time;
   hint('La route est éclairée. Les bateaux s’engagent !', 3.2);
  } else {
   hint('La balise répond. Prochain repère · ' + lights[s.links].name, 2.5);
  }
 }

 function act() {
  if (s.chart) confirmLight();
  else if (atLamp()) openChart();
  else if (s.x < 560 && !s.swim) hint('La mer découvre les marches, puis les recouvre. Les corniches restent praticables.', 5);
 }

 function jump() {
  if (s.chart) {
   if (s.convoyAt === null || s.done) {
    s.chart = false;window.mietteChapters?.remember?.('3-0');
    s.convoyAt = null;
    s.hintUntil = 0;
   }
   return;
  }
  s.buffer = .14;
 }

 function enterWater(y) {
  s.splash={x:s.x,t:s.time};
  s.swim = true;
  s.swam = true;
  s.ground = null;
  s.vy = 0;
  s.y = y + 12;
  s.buffer = 0;
  playTone(140, .22, 'sine', .07);
  hint('Nage vers une prise dans la roche, puis touche A.', 3.7);
 }

 function swimStep(dt, direction, water) {
  const drift = s.x < (seaStart + seaEnd) / 2 ? -27 : 27;
  s.x = clip(s.x + (direction * 157 + drift) * dt, 574, 1060);
  s.y = water.y + 13;
  s.grip = s.x < 631 ? 'left' : s.x > 1020 ? 'right' : null;
  if (!s.grip || s.buffer <= 0) return;
  const left = s.grip === 'left';
  s.x = left ? 532 : 1100;
  s.ground = platforms[left ? 0 : 13];
  s.y = s.ground.y;
  landJumpFX(s.jumpFX,250);
  s.swim = false;
  s.grip = null;
  s.buffer = 0;
  s.vx = 0;
  hint('De retour sur la roche.', 1.8);
 }

 function availableRock(p){return !s.breaks.has(p)||s.time<s.breaks.get(p)}
 function crumble(){
  const p=s.ground;
  if(p?.type==='high'&&p.x>=558&&p.x<=1171&&!s.breaks.has(p)){
   s.breaks.set(p,s.time+2.8);playTone(172,.16,'triangle',.053)
  }
  for(const [slab,deadline] of s.breaks){
   if(s.time>=deadline&&s.time-deadline<1/120)window.mietteAudio?.effect?.('rock');
   if(s.time>deadline+5)s.breaks.delete(slab)
  }
  if(p&&!availableRock(p)){s.ground=null;s.vy=30}
  window.mietteAudio?.intensity?.(p&&s.breaks.has(p)?1-(s.breaks.get(p)-s.time)*.21:s.swim?.45:0)
 }
 function moveOnRock(dt, direction, water) {
  s.vx = lerp(s.vx, direction * 252, Math.min(1, dt * (s.ground ? 13 : 7)));
  if (Math.abs(s.vx) > 18) s.face = Math.sign(s.vx);
  s.x = clip(s.x + s.vx * dt, 20, endX);
  if (s.ground && s.buffer > 0) {
   startJumpFX(s.jumpFX,Math.abs(s.vx));
   s.vy = -431;
   s.ground = null;
   s.buffer = 0;
   playTone(285, .11, 'sine', .037);
  }
  if (s.ground && (s.x < s.ground.x || s.x > s.ground.end)) {
   const step = platforms.find(p => availableRock(p) && s.x >= p.x && s.x <= p.end && Math.abs(p.y - s.y) <= 30);
   s.ground = step || null;
   if (step) s.y = step.y;
  }
  if (s.ground) {
   const step = platforms.find(p => p.type === 'low' && s.ground.type === 'low' && s.x >= p.x && s.x <= p.end && p.y < s.y && s.y - p.y <= 18);
   if (step) { s.ground = step; s.y = step.y; }
  } else {
   const from = s.y;
   s.vy += 1010 * dt;
   s.y += s.vy * dt;
   if (s.vy >= 0) {
    const floor = platforms.filter(p => availableRock(p) && s.x >= p.x && s.x <= p.end && from <= p.y + 1 && s.y >= p.y)
     .sort((a, b) => a.y - b.y)[0];
    if (floor) {
     landJumpFX(s.jumpFX,s.vy);
     s.ground = floor;
     s.y = floor.y;
     s.vy = 0;
    }
   }
  }
  if (s.x > seaStart - 12 && s.x < seaEnd + 8 && s.y > water.y + 3) {
   enterWater(water.y);
   return;
  }
  if (s.ground?.type === 'high' && s.x > 775) s.upper = true;
  if (s.ground?.type === 'low' && s.x > 735) s.lower = true;
  if (s.ground && (s.x < 540 || s.x > seaEnd + 25) && s.ground.type === 'shore') {
   if(s.safe[0]<=seaEnd+25&&s.x>seaEnd+25)gameCheckpoint.set('tulum-crique',true);
   s.safe = [s.x, s.y];
  }
  if (s.y > H + 80) {
   [s.x, s.y] = s.safe;
   s.vx = 0;
   s.vy = 0;
   s.ground = platforms.find(p => p.y === s.y && s.x >= p.x && s.x <= p.end);
  }
 }

 function tick(dt) {
  s.time += dt;
  const direction = clip(stickX + Number(held.right) - Number(held.left), -1, 1);
  if (s.chart) {
   window.mietteAudio?.intensity?.(s.convoyAt!==null?.95:s.links*.25);
   if (s.convoyAt === null) {
    mietteSecrets.observe("3-2",dt,Math.abs(s.aimX-shoal.x)<16,Math.abs(direction)<.20);
    s.aimX = clip(s.aimX + direction * 225 * dt, aimPoints[0].x, aimPoints.at(-1).x);
    const target = lights[s.links];
    const steady = Math.abs(direction) < .24 && aimedLight() === s.links;
    s.heldAim = steady ? Math.min(target.hold, s.heldAim + dt) : Math.max(0, s.heldAim - dt * 4);
   } else if (!s.done && s.time - s.convoyAt >= sailTime) finish();
   return;
  }
  mietteSecrets.observe("3-1",dt,!!s.ground&&!s.swim&&Math.abs(s.x-1427)<28&&Math.abs(s.y-228)<8,Math.abs(s.vx)<35);
  const water = tide();
  advanceJumpFX(s.jumpFX,dt);
  crumble();
  if (s.swim) swimStep(dt, direction, water);
  else moveOnRock(dt, direction, water);
  s.buffer = Math.max(0, s.buffer - dt);
  s.farthest = Math.max(s.x, s.farthest);
  s.camera = lerp(s.camera, clip(s.x - 315, 0, 1115), Math.min(1, dt * 4.2));

 }

 function hud() {
  hudText('#placeName', 'TULUM');
  hudText('#leg', s.chart ? '02 / 03' : '01 / 03');
  const progress = s.done ? 100 : 70 * Math.min(1, s.farthest / lampX) + 9 * s.links;
  $('#progress').style.width = progress + '%';
  hudMeter(String(Math.round(progress)));
  hudText('#stampcount', s.chart || s.links > 0 ? s.links + ' / 3 BALISES' : s.x < 1165 ? tideLabel(tide()) : 'LANTERNE');
  const lamp = atLamp();
  const aiming = s.chart && s.convoyAt === null;
  $('#touch').hidden = mode !== 'play' || (s.convoyAt !== null && !s.done);
  const observing = s.x < 557 && !s.swim && !s.upper;
  hudText('#actLabel', s.chart ? 'VALIDER' : lamp ? 'VISER' : 'OBSERVER');
  const target = lights[s.links];
  const ready = aiming && aimedLight() === s.links && s.heldAim >= target.hold &&
   waterWindow(target).calm && s.time >= s.retryAt;
  hudFlag('#act','near',String(ready || (!s.chart && (lamp || observing))));
  hudText('#jumpLabel', s.chart ? 'RETOUR' : s.swim && s.grip ? 'REMONTER' : 'SAUTER');
  let text = 'Rejoins la lanterne à droite';
  if (s.x < 557) text = 'Corniches en haut · marches du ressac en bas';
  if (s.swim) text = s.grip ? 'Prise dans la roche · A pour remonter' : 'Nage vers l’une des deux rives';
  if (lamp) text = 'B · Oriente le faisceau de la lanterne';
  if (aiming) {
   text = 'Vise la balise ' + target.name.toLowerCase() + ' avec le joystick';
   if (aimedLight() === s.links) {
    if (s.heldAim < target.hold) text = 'Garde le faisceau stable';
    else if (!waterWindow(target).calm) text = 'Écume · attends le retrait de la vague';
    else text = 'Eau calme · B pour envoyer le signal';
   }
  }
  if (s.convoyAt !== null) text = s.done ? 'La passe est ouverte' : 'Les bateaux franchissent les récifs';
  if (s.time < s.hintUntil && !s.grip && (s.chart || !lamp) &&
   (!aiming || aimedLight() !== s.links || (s.mistakes > 0 && s.time < s.retryAt + .65))) text = s.hint;
  if(!s.chart&&s.breaks.has(s.ground))text='La corniche cède ! Saute vers la droite';
  const mission = $('#mission');
  if (mission.textContent !== text) mission.textContent = text;
 }

 function ell(x, y, wide, high, color) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, wide, high, 0, 0, Math.PI * 2);
  g.fill();
 }

 function skyAndSea() {
  const gradient = g.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, '#293b5f');
  gradient.addColorStop(.38, '#c49798');
  gradient.addColorStop(.55, '#4d8e9f');
  gradient.addColorStop(1, '#075162');
  box(0, 0, W, H, gradient);
  if (hasArt(backdrop)) g.drawImage(backdrop, -s.camera * .173, 0, 1160, 493);
  scenery.flock(356-s.camera*.13,104,'#3f364fc9');
  const veil = g.createLinearGradient(0, 254, 0, H);
  veil.addColorStop(0, '#1b5b6200');
  veil.addColorStop(.55, '#1b6f7770');
  veil.addColorStop(1, '#064754fb');
  box(0, 254, W, H - 254, veil);
  for (let i = 0; i < 51; i++) {
   const y = 266 + rand(i * 19) * 167;
   const movement = motionOff ? 0 : s.time * (4 + i % 4);
   const x = ((rand(i * 23) * (W + 80) + movement - s.camera * .29) % (W + 80) + W + 80) % (W + 80) - 25;
   ln(x, y, x + 7 + rand(i * 13 + 19) * 30, y, i % 3 ? '#a9e3ce60' : '#f2d9a971', 1.2);
  }
 }

 function cliffs() {
  const groups = [
   [255, 428, 329, 73], [427, 647, 272, 92], [778, 925, 251, 67],
   [987, 1126, 233, 81], [1171, 1345, 270, 83], [1335, 1510, 301, 79]
  ];
  for (const [left, right, y, depth] of groups) {
   const a = left - s.camera, b = right - s.camera, w = b - a;
   if (b < -55 || a > W + 70) continue;
   const face=[[a+9,y+3],[b-3,y],[b+14,y+depth*.45],[b+5,y+depth*.76],
    [b+26,y+depth],[b+12,y+depth*1.3],[b+22,y+depth*1.6],[b-w*.08,518],
    [a+w*.47,548],[a+w*.26,521],[a-9,y+depth*1.6],[a-3,y+depth*1.2],
    [a-26,y+depth],[a-14,y+depth*.8],[a-18,y+depth*.58]];
   const shade=g.createLinearGradient(0,y,0,510);
   shade.addColorStop(0,'#2c5358');shade.addColorStop(.52,'#728578');shade.addColorStop(1,'#18565d');
   shape(face,shade);
   shape([[a + 19, y + 8], [a + w * .61, y + 11], [a + w * .50, y + depth],
    [a + w * .39, 499], [a + w * .15, y + depth * 1.12]], '#76918c');
   g.save();g.beginPath();face.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();g.clip();
   for(let j=0;j<7;j++){
    const top=y+rand(left+j)*38,u=a+j*w/7;
    const run=w/7,base=top+depth*(.64+rand(left+j+9));
    shape([[u,top],[u+run,top-5],[u+run-6,base-13],[u+2,base]],
     j%2?'#253f4761':'#ecd6994a');
    ln(u,top+7,u+2,base,'#193d4f75',2);
   }
   for(let j=0;j<15;j++){
    const v=y+depth+j*15;
    const u=a+rand(left+j)*w;
    ln(a-32,v,b+31,v-9,j%2?'#203f5063':'#e6d79857',2+rand(j)*4);
    ln(u,v-6,u-8,v+8,'#2f42456b',2);
   }
   g.restore();
   for (let i = 0; i < 9; i++) {
    const x = a + w * (.12 + i * .089), z = y + 23 + rand(left + i) * 41;
    const run = 10 + rand(i + left * 4) * 28;
    ln(x, z, x + run, z + 1, i % 3 ? '#adba9d5a' : '#406f746e', 2);
    ln(x + run, z + 1, x + run - 3, z + 9, '#36596057');
   }
  }
 }

 function scrub(x, y, size) {
  const u = x - s.camera;
  if (u < -65 || u > W + 65) return;
  for (let i = 0; i < 7; i++) {
   const fan = (i - 3) / 3;
   const h = size * (.65 + rand(x + i) * .40);
   shape([[u + fan * 3, y], [u + fan * h * .72, y - h * .58], [u + fan * h, y - h],
    [u + fan * h * .36, y - h * .57]], i % 3 === 1 ? '#b1aa73' : '#55776b');
  }
 }

 function rock(platform) {
  const left = platform.x - s.camera, right = platform.end - s.camera, y = platform.y;
  if (right < -55 || left > W + 70) return;
  const low = platform.type === 'low';
  const high = platform.type === 'high';
  const deep = high ? 35 + (right - left) * .15 : H - y + 32;
  const width = right - left;
  const ledge = [[left, y], [right, y], [right - 16, y + deep - 14], [right - 38, y + deep],
   [left + width * .43, y + deep - 8], [left + 17, y + deep - 15], [left + 8, y + deep * .38]];
  // Broken outcrops behind the collision edge, with darker undercuts.
  if(!high){
   const spur=12+rand(platform.x)*13;
   shape([[left+7,y+11],[left-spur*.5,y+42],[left+5,y+56],[left-7,y+78],
    [left+19,y+deep],[right-8,y+deep],[right+spur,y+72],[right-5,y+31]],'#4e6565');
   shape([[left+7,y+11],[left-spur*.5,y+42],[left+16,y+34]],'#ae9c80');
  }
  shape(ledge, low ? '#747f70' : '#888278');
  shape([[left, y], [left + 34, y - 19], [right + 18, y - 19], [right, y]], low ? '#bcbba0' : '#ded4b6');
  shape([[right, y], [right + 18, y - 19], [right + 5, y + deep * .52], [right - 35, y + deep - 1]], '#606b68');
  const step = low ? 15 : 21;
  for (let i = 0; i < width / step - 1; i++) {
   const seed = platform.x + 19 * i;
   const x = left + 10 + i * step;
   const dx = 10 + rand(seed) * 9;
   const h = Math.min(deep * .62, 7 + rand(seed + 12) * deep * .38);
   shape([[x, y + 3], [x + dx, y + 2], [x + dx - 4, y + h], [x + 2, y + h + 4]],
    i % 3 ? '#a59e87' : '#747c6d');
   if (!low && i % 5 === 1) {
    shape([[x, y - 5], [x + 11, y - 10], [x + dx + 3, y - 7], [x + dx - 4, y]],
     '#70846a');
   }
  }
  if(high){
   const u=platform.x+width*(.32+.52*rand(platform.x));
   scrub(u,y-7,10+rand(platform.x+2)*14);
   scenery.vine(u-s.camera+4,y+2,25+rand(platform.x+5)*24,platform.x);
  }
  // Horizontal limestone beds follow each ledge and stay below the playable lip.
  g.save();g.beginPath();ledge.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();g.clip();
  const strata=g.createLinearGradient(0,y,0,y+deep);
  strata.addColorStop(0,'#5e3c2d94');strata.addColorStop(.24,'#edc28a4d');strata.addColorStop(1,'#224e61ca');
  box(left,y,width,deep,strata);
  for(let i=0;i<deep/12;i++){
   const h=y+11+i*12;
   for(let j=0;j<width/38;j++){
    const seed=platform.x+53*i+7*j,u=left+j*38+rand(seed)*12;
    const v=h+rand(seed+1)*6;
    ln(u,v,u+27,v-3,rand(seed+2)>.5?'#ffe9b558':'#3b373852',1+rand(seed+3)*2);
    if(rand(seed+4)>.66)ln(u+16,v-1,u+11,v+10,'#3449427d',1.8);
   }
  }
  g.restore();
  if (!high) {
   for (let row = 1; row < 5; row++) {
    const z = y + row * deep / 5;
    const inset = row * 4;
    ln(left + 13 + inset, z + 6, right - 12 - inset, z, row % 2 ? '#c1b59d56' : '#515e5962', 2.5);
   }
  }
  ln(left + 3, y, right - 4, y, low ? '#ede5b1' : '#fff1cb', 2.7);
 }

 function waterFront(y) {
  const start = seaStart - s.camera;
  const end = seaEnd - s.camera;
  if (start > W + 30 || end < -30) return;
  const gradient = g.createLinearGradient(0, y, 0, Math.max(y + 1, H));
  gradient.addColorStop(0, '#8ee2cb78');
  gradient.addColorStop(.40, '#1c8b93c4');
  gradient.addColorStop(1, '#075260ed');
  box(start - 2, y, end - start + 5, H - y, gradient);
  g.beginPath();
  for (let x = start; x <= end; x += 8) {
   const foam = Math.sin((x + s.camera) * .038 + (motionOff ? 0 : s.time * 2.4)) * 3;
   if (x === start) g.moveTo(x, y + foam);
   else g.lineTo(x, y + foam);
  }
  g.strokeStyle = '#e0ffeb';
  g.lineWidth = 2.6;
  g.stroke();
  for (let i = 0; i < 18; i++) {
   const x = lerp(start, end - 31, rand(i + 510));
   const offset = (s.time * (motionOff ? 0 : 7.4) + i * 19) % 43;
   ln(x, y + offset, x + 8 + rand(i + 712) * 17, y + offset, '#d6fbe284', 1);
  }
 }

 function sign(x, y, label, ink = '#ffe4ae', pointer = true) {
  const u = x - s.camera;
  if (u < -150 || u > W + 150) return;
  g.font = '750 15px system-ui, sans-serif';
  const w = g.measureText(label).width + 20;
  if (pointer) ln(u, y + 4, u, y + 27, '#907354', 3);
  box(u - w / 2, y - 13, w, 24, '#19313bee');
  ln(u - w / 2, y + 11, u + w / 2, y + 11, ink, 1);
  g.textAlign = 'center';
  g.fillStyle = ink;
  g.fillText(label, u, y + 3);
 }

 function ladder(x, y) {
  const u = x - s.camera;
  ln(u - 8, y - 4, u - 8, y + 65, '#593e32', 5);
  ln(u + 8, y - 4, u + 8, y + 65, '#593e32', 5);
  for (let i = 0; i < 7; i++) ln(u - 9, y + i * 9, u + 9, y + i * 9, '#e1be84', 2.4);
 }

 function sceneActor(x, y, id, airborne, run = false, size = .66) {
  const original = cam;
  cam = s.camera;
  const watching=!airborne&&!run&&gazeIdle(x-s.camera,y,id,0,s.face,size,{
   yaw:.44,pitch:s.swim?-.3:-.7,time:s.time,
   mood:s.swim?(s.grip?'focus':'tired'):atLamp()?'joy':'focus',
   arm:s.swim&&s.grip?.94:0,hand:s.face,wave:true
  });
  if(!watching&&(s.swim||!jumpPose(x-s.camera,y,id,s.face,'side',s.jumpFX,airborne,-s.vy,size)))
   actor(x, y, 0, id, s.face, run, airborne, size);
  cam = original;
 }

 function miette() {
  if (!hasArt(castArt)) return;
  const x = clip(s.x + 107, 248, lampX + 40) - s.camera;
  const y = Math.max(125, Math.min(295, s.y - 85)) + (motionOff ? 0 : 7 * Math.sin(s.time * 3));
  g.save();
  const guide=s.swim||s.ground&&Math.abs(s.vx)<28;
  g.translate(x, y+(guide&&!motionOff?6*Math.sin(s.time*6):0));
  if(guide)g.scale(-1,1);
  if(s.swim&&!motionOff)g.rotate(-.27);
  drawMiettePose(castArt, motionOff ? 0 : Math.floor(s.time * 8) % 2, 54, 59, -35, false);
  g.restore();
 }

 function drawBoat(x, y, size, lit) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  ln(-34, 3, 10, 5, '#a7ecd087', 1.6);
  ln(-45, 10, -6, 8, '#b8e3cf6c', 1.1);
  shape([[-20, 0], [20, 0], [11, 8], [-11, 8]], '#213b42');
  ln(-19, 0, 18, 0, '#ab7b55', 2);
  const billow=Math.sin(scenery.time()*2+x*.01)*2;
  shape([[-1,-24],[11+billow,-14],[14,-3],[-1,-3]],'#fff0bb');
  ln(-1,-24,14,-3,'#cc8154',2);
  shape([[-4, -18], [-12, -3], [-4, -3]], '#b6b99b');
  ln(0, 1, 0, -26, '#775f48', 1.6);
  if (lit) {
   ell(12, -4, 10, 9, '#ffe4a384');
   dot(12, -4, 3.5, '#fff3ba');
  }
  g.restore();
 }

 function drawLantern(x, y, lit) {
  if (lit) ell(x, y + 4, 32, 24, '#ffe5a24a');
  box(x - 17, y + 23, 34, 69, '#a08d71');
  box(x - 13, y + 39, 23, 51, '#cab58d');
  box(x - 24, y + 19, 48, 10, '#ead5a9');
  box(x - 21, y - 5, 42, 24, lit ? '#f9c86a' : '#374751');
  box(x - 15, y - 1, 30, 15, lit ? '#fff2a1' : '#5b696a');
  box(x - 2, y - 5, 4, 25, '#53433d');
  shape([[x - 27, y - 5], [x, y - 23], [x + 27, y - 5]], '#925f55');
  ln(x - 11, y + 47, x + 13, y + 47, '#daca9e');
 }

 function reef(x, y, w, h, kind = 'rock') {
  ell(x, y + 4, w * .81, 11, '#8cd7bd57');
  shape([[x - w, y], [x - w * .71, y - h * .53], [x - w * .39, y - h],
   [x + w * .24, y - h * .87], [x + w * .59, y - h * .53], [x + w, y]], '#26444a');
  shape([[x - w * .71, y - h * .53], [x - w * .39, y - h], [x + w * .24, y - h * .87],
   [x + w * .07, y - h * .39], [x - w * .36, y - h * .47]], '#688780');
  if (kind === 'arch') {
   shape([[x - 24, y], [x - 21, y - 16], [x - 11, y - 25], [x + 11, y - 25],
    [x + 22, y - 14], [x + 25, y]], '#1a5363');
   ln(x - 18, y + 1, x + 20, y, '#addccab0', 2);
  }
  for (let i = 0; i < 10; i++) {
   const dx = (rand(x * 13 + i) - .5) * w * 1.8;
   const dy = 1 + rand(x * 19 + i) * 13;
   ln(x + dx, y + dy, x + dx + 8 + rand(i + x) * 12, y + dy, '#cfefcd8c', 1.3);
  }
 }

 function beamTarget(x) {
  for (let i = 1; i < aimPoints.length; i++) {
   const [a, b] = [aimPoints[i - 1], aimPoints[i]];
   if (x <= b.x) return lerp(a.y, b.y, (x - a.x) / (b.x - a.x));
  }
  return aimPoints.at(-1).y;
 }

 function drawBeam(x, y) {
  const gradient = g.createLinearGradient(anchor.x, anchor.y, x, y);
  gradient.addColorStop(0, '#fff5c3cc');
  gradient.addColorStop(.55, '#fceed078');
  gradient.addColorStop(1, '#ffe9a915');
  shape([[anchor.x, anchor.y + 2], [x - 14, y - 25], [x - 31, y + 24]], gradient);
  ln(anchor.x, anchor.y + 2, x, y, '#fff5c64c', 2);
 }

 function drawSurf(light) {
  if (!light.period) return;
  const water = waterWindow(light);
  if (water.calm) {
   ell(light.x, light.y + 13, 30, 5, '#a2f4d24c');
   return;
  }
  const swell = (water.phase - light.open) / (1 - light.open);
  const reach = 20 + 28 * Math.sin(Math.PI * swell);
  const y = light.y + 21 - 20 * swell;
  ell(light.x, y + 5, reach, 9, '#b5e9d55f');
  for (let i = 0; i < 10; i++) {
   const x = light.x + (rand(i + 61) - .5) * reach * 2;
   const shift = (rand(i + 37) - .5) * 12;
   ln(x, y + shift, x + 5 + rand(i + 2) * 10, y + shift - 1, '#e3fae5c4', 1.8);
  }
 }

 function drawSignalStatus(light) {
  const filled = s.heldAim / light.hold;
  const calm = waterWindow(light).calm;
  const y = light.y - 60;
  const status = filled < 1 ? 'STABILISE' : calm ? 'EAU CALME · B' : 'ÉCUME · ATTENDS';
  box(light.x - 76, y - 28, 152, 28, '#132d38f4');
  box(light.x - 55, y - 6, 110, 3, '#92b8ac4c');
  if (filled > 0) box(light.x - 55, y - 6, filled * 110, 3, calm ? '#bdeec2' : '#f5c27e');
  g.font = '800 13px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#fff2d6';
  g.fillText(status, light.x, y - 11);
 }

 function showLight(light, i, hit) {
  const on = i < s.links;
  if (!on) drawSurf(light);
  if (on || hit) {
   const pulse = on && i === s.links - 1 && !motionOff ? 12 * (1 - smooth((s.time - s.lastLinkAt) / .55)) : 0;
   ell(light.x, light.y, 26 + pulse, 19 + pulse, on ? '#ffeda069' : '#f8f2bf28');
   ell(light.x, light.y + 13, 14 + pulse, 4, on ? light.ink+'a0' : '#fff3bb41');
  }
  ln(light.x, light.y + 11, light.x, light.y - 7, '#c6b296', 3);
  dot(light.x, light.y - 9, on ? 6 : 4.5, on ? light.ink : '#b1c8b7');
  g.font = '800 16px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = on ? '#ffefb5' : '#d8efe0';
  if (s.convoyAt === null) g.fillText(light.glyph, light.x, light.y - 25);
  if (s.convoyAt === null && hit) {
   ell(light.x, light.y, 12, 12, '#fff5d75b');
   box(light.x - 56, light.y - 59, 112, 23, '#17353be8');
   g.font = '750 15px system-ui, sans-serif';
   g.fillStyle = '#fff1c8';
   g.fillText(light.name.toUpperCase(), light.x, light.y - 43);
   if (i === s.links) drawSignalStatus(light);
  }
 }

 function drawConvoy() {
  const age = s.time - s.convoyAt;
  for (let i = 2; i >= 0; i--) {
   const progress = clip((age - i * .73) / 5.05, 0, 1);
   const p = progress * (boatRoute.length - 1);
   const leg = Math.min(boatRoute.length - 2, Math.floor(p));
   const a = boatRoute[leg], b = boatRoute[leg + 1];
   const offset = (1 - progress) * i * 18;
   drawBoat(lerp(a[0], b[0], p - leg) - offset, lerp(a[1], b[1], p - leg) + i * 9, .65 + progress * .38, true);
  }
 }

 function paintChart() {
  skyAndSea();
  const dark = g.createLinearGradient(0, 0, 0, H);
  dark.addColorStop(0, '#152a4a40');
  dark.addColorStop(.4, '#082c4770');
  dark.addColorStop(1, '#07242dd8');
  box(0, 0, W, H, dark);
  scenery.glitter(304,244,145,192,'#ffc79447');
  reef(306, 281, 37, 29);
  reef(shoal.x + 7, shoal.y + 8, 41, 28);
  reef(477, 344, 53, 47, 'arch');
  reef(564, 347, 20, 18);
  reef(652, 396, 51, 35);
  reef(737, 327, 29, 22);
  shape([[778, 516], [807, 459], [844, 500], [874, 469], [916, 476], [W, 448], [W, H], [741, H]], '#3d6c68');
  shape([[816, 519], [790, 528], [823, 488], [875, 484], [923, 502], [W, 490], [W, H], [782, H]], '#8c8d75');
  const end = s.convoyAt === null ? sweepX() : lights.at(-1).x;
  drawBeam(end, beamTarget(end));
  drawLantern(anchor.x, anchor.y - 4, true);
  if (s.links > 0) {
   for (let i = 0; i < s.links; i++) {
    const [x, y] = boatRoute[i], [u, v] = boatRoute[i + 1];
    ln(x, y, u, v, '#ffe9af28', 12);
    ln(x, y, u, v, '#ffe9afba', 2.3);
   }
   if (s.convoyAt !== null) {
    const [x, y] = boatRoute.at(-2), [u, v] = boatRoute.at(-1);
    ln(x, y, u, v, '#ffe9af28', 12);
    ln(x, y, u, v, '#ffe9afba', 2.3);
   }
  }
  const hit = aimedLight();
  lights.forEach((light, i) => showLight(light, i, hit === i));
  if(s.convoyAt===null)mietteSecrets.paint("3-2",shoal.x,shoal.y-18);
  if (s.convoyAt !== null) drawConvoy();
  else for (let i = 2; i >= 0; i--) drawBoat(108 - i * 18, 190 + i * 15, .66, i === 0);
 }

 function paint() {
  if (s.chart) { paintChart(); return; }
  skyAndSea();
  const water = tide();
  cliffs();
  for(const p of platforms){
   const t=s.time-(s.breaks.get(p)??Infinity),x=p.x-s.camera;
   if(t<0){
    rock(p);
    if(t> -3){
     for(let j=0;j<4;j++){
      const u=x+17+j*31,v=p.y-12;
      ln(u,v,u-9,v+18,'#603727',3);ln(u-9,v+18,u+4,v+34,'#603727',3)
     }
     ln(x,p.y,p.end-s.camera,p.y,t>-.8?'#fb5944':'#ffc263',4)
    }
   }else if(t<.88&&!motionOff){
    for(let j=0;j<8;j++){
     const u=x+j*18+(j-3)*14*t,v=p.y+540*t*t+j%3*13;
     if(v<water.y)shape([[u,v],[u+18,v-7],[u+23,v+19],[u+4,v+25]],j%2?'#aba18b':'#dfceac');
     else ell(u,water.y,17,5,'#dcfffdbb')
    }
   }
  }
  for (const [x,y,size] of [[74,380,27],[186,378,21],[293,319,17],[461,267,19],[607,217,23],
   [897,241,25],[1030,224,19],[1247,262,23],[1417,297,24],[1568,317,23],[1835,318,33]]) if(!platforms.some(p=>!availableRock(p)&&x>=p.x&&x<=p.end&&Math.abs(y-p.y)<15))scrub(x,y,size);
  ladder(589, 407);
  ladder(1048, 427);
  waterFront(water.y);
  if(!motionOff){
   const age=s.splash?s.time-s.splash.t:1;
   if(age<.65){
    const x=s.splash.x-s.camera;
    g.save();g.globalAlpha=1-age/.65;
    for(let i=0;i<20;i++){
     const v=age*(90+rand(i+9)*180)-420*age*age;
     if(v>0)ell(x+(i%2?-1:1)*(9+age*(25+rand(i)*140)),water.y-v,2+i%3,4,'#d7ffec');
    }
    g.restore();
   }
   if(s.swim)for(let i=0;i<3;i++){
    const f=(s.time*1.72+i/3)%1;
    g.save();g.globalAlpha=.78*(1-f);
    g.beginPath();g.ellipse(s.x-s.camera-f*s.face*20,water.y+7,15+f*49,4+f*7,0,0,Math.PI*2);
    g.strokeStyle='#cbffed';g.lineWidth=2;g.stroke();g.restore();
   }
  }
  if (s.x < 720) {
   sign(300, 204, 'CORNICHES · A', '#ffe3a3');
   sign(516, 239, 'MARCHES DU RESSAC', '#b8f5de');
  }
  if (s.x >= 1256) drawLantern(lampX - s.camera, 223, s.links > 0);
  if (s.swim) {
   ell(s.x - s.camera, s.y + 1, 20, 4, '#e1fff19d');
   g.save();
   g.beginPath();
   g.rect(0, 0, W, water.y + 7);
   g.clip();
   sceneActor(s.x, s.y + 44, hero, false);
   g.restore();
   if (s.grip) sign(s.x, water.y - 63, 'A · REMONTER', '#d2fbca', false);
  } else {
   if (s.ground) ell(s.x - s.camera, s.y, 13, 3.5, '#18303a69');
   sceneActor(s.x, s.y, hero, !s.ground, Math.abs(s.vx) > 28);
  }
  miette();
  mietteSecrets.paint("3-1",1427-s.camera,201);
  if (atLamp()) sign(lampX, 155, 'B · VISER', '#ffe5a7', false);
 }

 $('#tulumEntry').onclick = intro;
 window.addEventListener('storage', refreshEntry);
 refreshEntry();
 if (query.get('chapitre') === '3') intro();

 return { intro, revisitPass, pause, clear, tick, hud, jump, act, paint, refreshEntry, passOpen: () => readPassage() !== null || s.chart, isComplete: () => readPassage() === lights.length, snapshot: () => ({ ...s, water: tide(), calm: lights[s.links] ? waterWindow(lights[s.links]).calm : true }) };
})();
