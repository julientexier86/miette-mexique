'use strict';

window.bacalar = (() => {
 const finishX = 2170;
 const relayX = 1130;
 const startY = 323;
 const startTime = 27;
 const relayTime = 15;
 const resultKey = 'miette-bacalar-original-v1';
 const backdrop = artAsset('bacalar-vista.webp');
 const stick = $('#stick');
 const crates = [
  { x: finishX, y: 242, seal: '✳', label: 'Soleil' },
  { x: finishX, y: 319, seal: '◇', label: 'Losange' },
  { x: finishX, y: 396, seal: '☾', label: 'Lune' }
 ];
 const original = crates[1];
 const shallows = [
  { x: 470, y: 315, rx: 105, ry: 37 },
  { x: 725, y: 235, rx: 72, ry: 28 },
  { x: 920, y: 352, rx: 97, ry: 36 },
  { x: 1330, y: 248, rx: 86, ry: 29 },
  { x: 1570, y: 390, rx: 109, ry: 32 },
  { x: 1840, y: 304, rx: 79, ry: 31 }
 ];
 // Each current can be used once. Keep the sheltered southern route open.
 const streams=[[387,235],[921,247],[1570,232]];
 const wakes = [
  { x: 735, y: 299, swing: 51, speed: 1.45, phase: 1.2 },
  { x: 1480, y: 313, swing: 71, speed: 1.65, phase: 2.8 },
  { x: 1740, y: 313, swing: 72, speed: 1.88, phase: .8 }
 ];
 let s = run();
 let pointer = null;
 let stickX = 0;
 let stickY = 0;

 function run(fromRelay = false) {
  const x = fromRelay ? relayX : 107;
  return { x, y: startY, vx: 0, vy: 0, face: 1, camera: Math.max(0, x - 265),
   time: 0, remaining: fromRelay ? relayTime : startTime, started: false, relay: fromRelay,
   fromRelay, streams:0, wakeBoost:0, surge: 0, cooldown: 0, impact: 0, slow: false, maxX: x, checked: [],
   message: '', messageUntil: 0, won: false };
 }

 function best() {
  try {
   const value = Number(mietteSave.getItem(resultKey));
   return Number.isFinite(value) && value > 0 && value <= startTime ? value : 0;
  } catch { return 0; }
 }

 function completed() {
  try { return Boolean(mietteSave.getItem(resultKey)); } catch { return false; }
 }

 function available() { if(window.mietteFree)return true;
  return campaignOpen(3) && Boolean(window.coba?.isComplete()) && Boolean(window.tulum?.isComplete()) && (window.chapterFinales?.proceeds(7) ?? true);
 }

 function refreshEntry() {
  const open = available();
  const entry = $('#bacalarEntry');
  entry.disabled = !open;
  entry.dataset.locked = String(!open);
  $('#bacalarStatus').textContent = open ? window.bacalarTrail?.completed(3) ? 'CHAPITRE TERMINÉ' : completed() ? 'ORIGINAL RETROUVÉ' : 'DISPONIBLE' : 'TERMINER TULUM';
 }

 // The sprint uses metres in depth and a normalized lateral position.
 const distance=1180,limit=44;
 const route=[-.48,.45,-.58,.12,.65,-.45,.42,-.57,.14,.63,-.44,-.15,.59,-.57,.36,.1,-.53,.39].map((x,i)=>({x,z:50+i*61,ramp:i===5||i===13}));
 const minimum=7;
 // Red launch steers through the same gates. Wide turns cost speed.
 const forks=new Set([2,7,12]);
 const twin=i=>-route[i].x;
 const drift=(i,t)=>-Math.sign(route[i].x)*.58+(i>=6&&i%2===0?.22:0)*Math.sin(t*(i>10?2.45:1.55)+i);
 function pilot(r,dt){
  const b=r.rival,i=b.next,a=route[i];
  const passing=Math.abs(b.z-r.z)<14&&Math.abs(b.x-r.x)<.36;
  const wide=i===4||i===11||i===15;
  let aim=a?(forks.has(i)&&r.x*a.x>=0?twin(i):a.x):.48;
  if(wide)aim=drift(i,r.t);
  if(passing&&(!a||a.z-b.z>19))aim=r.x>0?-.64:.64;
  const steer=clip((aim-b.x)*3.9,-1.34,1.34);
  b.x+=steer*dt;
  b.burst=Math.max(0,b.burst-dt);
  // Let the launch chase after a pass without teleporting it between gates.
  const chase=clip((r.z-b.z-9)/58,0,1)*7;
  const target=24+chase+9*smooth(b.z/900)+(b.burst>0?4:0)-Math.abs(steer)*2.1+(passing?2:0);
  b.v=lerp(b.v,target,1-Math.exp(-dt*3));
  b.z+=b.v*dt;
  if(a&&b.z>=a.z){
   if(Math.abs(b.x-a.x)<.34||forks.has(i)&&Math.abs(b.x-twin(i))<.34)b.burst=.95;
   else if(Math.abs(b.x-drift(i,r.t))<.32)b.v*=.39;
   b.next++
  }
 }
 function lost(r){
  window.mietteAudio?.rush?.(0);
  const missed=r.count<minimum&&r.next===18;
  display('screen');
  panel('BACALAR · '+r.count+' / 18 courants',missed?'Il manque '+(minimum-r.count)+' courant'+(minimum-r.count>1?'s':''):r.rival.z>=distance?'La vedette est arrivée la première':'La barge a quitté le quai',
   missed?'Traverse au moins sept portes pour charger la balise. Aux îlots, les deux passages comptent.':'Franchis au moins 7 portes et devance la vedette. A donne un élan, B ralentit pour préparer le virage. Les troncs dérivent.',
   'Retenter la course',raceStart,'Retour au carnet',()=>window.mietteChapters.open(4))
 }
 // Three stretches of cross-current. Steering into the flow with the brake
 // planted stores a short exit boost. All meters live in the current race.
 const rapids=[[125,272,1],[440,608,-1],[811,1004,1]];
 const currentAt=z=>{
  for(const [a,b,side] of rapids)if(z>=a&&z<b)return side*Math.sin(Math.PI*(z-a)/(b-a));
  return 0;
 };
 function streak(r,msg,seconds=1.1){r.call=msg;r.until=r.t+seconds}
 function dynamics(r,dt,dx,brake){
  const gap=r.rival.z-r.z;
  r.drafting=gap>1&&gap<39&&Math.abs(r.x-r.rival.x)<.31&&!r.air&&!brake;
  r.draft=r.slingshot?1:clip(r.draft+dt*(r.drafting?1.35:-.23),0,1);
  if(r.draft>=1&&!r.slingshot){
   r.slingshot=true;r.rest=0;playTone(659,.14,'sine',.065);
  }
  r.flow=currentAt(r.z);
  const carving=brake&&Math.abs(dx)>.45&&!r.air&&r.v>10;
  r.carve=carving?Math.min(.85,r.carve+dt):0;
  if(!brake&&r.primed&&!r.air){
   r.boost=Math.max(r.boost,1.42);r.drifts++;streak(r,'Virage parfait !');
   window.mietteAudio?.effect?.('boost');
  }
  r.primed=carving&&r.carve>=.22;
 }
 function raceStart(){
  s=run();s.race={rival:{x:.69,z:0,v:14,next:0,burst:0},z:0,x:0,v:0,dx:0,t:0,boost:0,rest:0,air:0,hit:0,count:0,next:0,land:0,flow:0,carve:0,draft:0,drafting:false,primed:false,slingshot:false,burst:0,passes:0,drifts:0,landings:0,until:0};
  display('play',12);window.mietteAudio?.setScene(12);hud();
 }
 function cascade(r,dt,dx){
  const f=r.drop;
  f.t+=dt;
  r.dx=lerp(r.dx,dx*1.35,1-Math.exp(-dt*9));
  r.x=clip(r.x+r.dx*dt,-1,1);
  if(f.t>=2.55&&!f.landed){
   f.impactX=480+r.x*308;f.landed=true;f.clean=Math.abs(r.x)<.39;
   r.boost=f.clean?2.1:0;r.v=f.clean?48:19;r.land=.58;
   window.mietteAudio?.effect?.('land');
   if(f.clean)playTone(784,.42,'sine',.09)
  }
  if(f.t>3.1){r.drop=null;r.rest=0}
 }
 function falls(r){
  const t=r.drop.t,p=Math.min(1,t/2.55),fall=p*p;
  const x=480+r.x*308,y=motionOff?310:201+185*fall;
  const pool=motionOff?372:694-310*fall;
  const curtain=g.createLinearGradient(0,0,0,540);
  curtain.addColorStop(0,'#defdf3');curtain.addColorStop(.33,'#53d4dc');curtain.addColorStop(1,'#1173a0');
  g.fillStyle=curtain;g.fillRect(0,0,W,H);
  for(let i=0;i<96;i++){
   const h=motionOff?i*31%720:(i*31+4600-2150*fall+180*t)%720;
   line(i*10,h-180,i*10-4,h,i%3?'#ffffff65':'#11689d50',2+i%8)
  }
  for(const side of [-1,1]){
   for(let j=0;j<8;j++){
    const v=(j*110+3520-(motionOff?0:fall*2210))%880-95;
    const u=480+side*(462+35*Math.sin(j*47));
    ellipse(u,v,84,108,j%2?'#203f45':'#335354');
    sceneProp(2,u,v,109,j,side>0)
   }
  }
  g.fillStyle='#007592';g.fillRect(0,pool,W,540);
  for(let i=0;i<54;i++)ellipse(i*19,pool+Math.sin(i*12)*8,31,16+i%11,'#ebffff87');
  for(let j=0;j<4;j++)ellipse(480,Math.min(pool+12,485),127-j*16,24-j*4,'#67ffca70');
  if(r.drop.landed&&!motionOff){
   const age=(t-2.55)/.55;
   g.save();g.globalAlpha=1-age;
   for(let j=0;j<3;j++){
    const radius=60+age*(152+j*48);
    g.beginPath();g.ellipse(r.drop.impactX,pool+31,radius,radius*.32,0,0,Math.PI*2);
    g.strokeStyle='#e7ffff';g.lineWidth=6-j;g.stroke();
   }
   g.restore();
  }
  g.save();g.translate(x,y);g.rotate(motionOff?0:r.dx*.13);g.scale(.73+.24*p,.73+.24*p);
  paddling.canoe(r,true);
  g.restore();
  if(r.drop.landed&&!motionOff){
   // Fan out from the impact point even if the player steers away.
   const age=t-2.55;
   g.save();g.globalAlpha=1-smooth((age-.28)/.27);
   for(let i=0;i<76;i++){
    const a=age-rand(i+18)*.095;
    if(a<0)continue;
    const h=a*(210+rand(i+113)*495)-930*a*a;
    if(h<0)continue;
    const dx=35+rand(i+201)*30+a*(93+rand(i+77)*388);
    const size=1.5+rand(i+32)*5;
    ellipse(r.drop.impactX+(i%2?dx:-dx),pool+31-h,size,size*1.52,'#d7ffffcf');
   }
   g.restore();
  }
 }
 function sprint(r,dt,dx,dy){
  if(!s.started&&Math.abs(dx)+Math.abs(dy)<.05)return;
  if(r.drop)return cascade(r,dt,dx);
  s.started=true;r.t+=dt;
  window.mietteAudio?.intensity?.(Math.min(1,r.z/1300+(r.boost?.24:0)+(r.t>38?.35:0)));
  for(const key of ['boost','rest','air','hit','land'])r[key]=Math.max(0,r[key]-dt);
  const brake=held.act||dy>.6;
  dynamics(r,dt,dx,brake);
  const behind=r.rival.z-r.z;
  const target=(14+18*smooth(r.z/870)+(r.boost?13:0)+(r.z>1020?9:0)+
   (r.drafting?3:0)+Math.abs(r.flow)*2.8+(r.burst>0?8:0))*(brake?.58:1);
  r.burst=Math.max(0,(r.burst||0)-dt);
  r.v=lerp(r.v,target,1-Math.exp(-dt*3.6));
  const slide=brake?0:r.flow*.28;
  r.dx=lerp(r.dx,dx*(brake?2.16:1.72)+slide,1-Math.exp(-dt*(brake?14:10)));
  r.x=clip(r.x+dt*r.dx,-1,1);
  r.z+=dt*r.v;
  pilot(r,dt);
  if(r.rival.z-r.z>4)r.chasing=true;
  if(r.chasing&&behind>0&&r.z>=r.rival.z){
   r.passes++;r.chasing=false;streak(r,'Vedette dépassée !');playTone(784,.26,'sine',.08)
  }
  if(r.rival.z>=distance||r.t>=limit)return lost(r);
  if(Math.floor(r.t*10)!==Math.floor((r.t-dt)*10))window.mietteAudio?.rush?.(r.v/48,r.air>0);
  if(r.air>0&&r.air<=dt){r.land=.44;window.mietteAudio?.effect?.("land");playTone(98,.32,'sine',.09)}
  const gate=route[r.next];
  if(gate&&r.z>=gate.z){
   r.next++;
   const i=r.next-1,split=forks.has(i);
   const alternate=split&&Math.abs(r.x-twin(i))<.34;
   if(Math.abs(r.x-gate.x)<.34||alternate){
    r.count++;r.boost=alternate?1.85:1.48;
    window.mietteAudio?.effect?.(gate.ramp?'jump':'boost');
    if(gate.ramp){r.air=1.23;r.braced=false;}
    playTone(440,.23,'sine',.055);playTone(gate.ramp?880:659,.26,'sine',.045,.085)
   }else if(split?Math.abs(r.x)<.23:Math.abs(r.x-drift(i,r.t))<.31){
    r.v*=.25;r.boost=0;r.hit=.66;window.mietteAudio?.effect?.("rock");playTone(89,.22,'sine',.08)
   }
  }
  if(r.next===18&&r.count<minimum)return lost(r);
  if(!r.fell&&r.z>=1105&&r.t<limit){
   r.fell=true;r.drop={t:0};r.air=0;
   window.mietteAudio?.rush?.(0);window.mietteAudio?.effect?.('jump');window.mietteAudio?.intensity?.(1);return
  }
  if(r.z>=distance){
   if(r.count<minimum)return lost(r);
   window.mietteAudio?.rush?.(0);
   [523,659,784,1046].forEach((f,i)=>playTone(f,.36,'sine',.105,.12*i));s.race=null;gameCheckpoint.set('barge','port');display('screen');
   panel('BACALAR · '+r.t.toFixed(1).replace('.',',')+' s · '+r.count+' / 18 courants','La vedette est derrière nous !',
    (hero?'Camille':'Clara')+' amarre le canoë. En kayak, vise les flèches bleues pour accélérer. Tu as 27 s. Arrête-toi devant le losange et appuie sur B.'+
    (r.drifts+r.landings+r.passes?'\n\nVirages turbo ×'+r.drifts+' · Réceptions ×'+r.landings+' · Dépassements ×'+r.passes:''),
    'Prendre le kayak',()=>start(false),'Refaire la course',raceStart);
  }
 }
 function raceHud(r){
  const pct=Math.min(100,Math.round(r.z/distance*100));
  $('#progress').style.width=pct+'%';$('.meter').setAttribute('aria-valuenow',String(pct));
  $('#stampcount').textContent=Math.min(7,r.count)+'/7 ◆ · '+Math.ceil(distance-r.z)+' m · '+Math.ceil(limit-r.t)+' s';
  $('#stamps').dataset.urgent=String(limit-r.t<7);
  $('#jumpLabel').textContent=r.air&&r.air<.55&&!r.braced?'POSE':r.slingshot?'TURBO':r.rest?r.rest.toFixed(1)+' s':'PAGAIE';
  $('#actLabel').textContent='FREIN';$('#act').dataset.near='false';
  if(r.drop){
   $('#mission').textContent=r.drop.landed?(r.drop.clean?'En plein centre ! Turbo final':'Dernière ligne droite !'):'Cascade ! Vise le centre du bassin';
   $('#stampcount').textContent='CHUTE LIBRE';return
  }
  $('#mission').textContent=raceHint(r);
 }
 function raceHint(r){
  const lead=Math.round(r.z-r.rival.z);
  if(!s.started)return 'A pour partir · vise 7 portes';
  if(r.z>1040&&!r.fell)return 'Cascade devant ! Centre le canoë';
  if(r.hit)return 'Choc ! A pour repartir';
  if(r.air&&!r.braced)return r.air<.55?'A maintenant !':'Prépare la réception';
  if(r.primed)return 'Relâche B pour repartir';
  if(r.t<r.until)return r.call;
  if(r.slingshot)return 'A · Turbo de sillage';
  if(r.drafting)return 'Aspiration · suis la vedette';
  if(forks.has(r.next))return 'Îlot · choisis un côté';
  if(Math.abs(r.flow)>.6)return 'Rapides · B + virage, puis relâche';
  return (lead>=0?'Avance ':'Retard ')+Math.abs(lead)+' m · '+(r.boost?'TURBO':'Vise les flèches');
 }
 function drawRapids(r,project){
  const t=motionOff?0:r.t;
  for(const [a,b,side] of rapids){
   if(b<r.z-4||a>r.z+130)continue;
   for(let z=b;z>=a;z-=4){
    const d=z-r.z;
    if(d< -3||d>126)continue;
    const strength=Math.abs(currentAt(z));
    const [x,y,k]=project(0,d),[,v]=project(0,d+4);
    g.save();g.globalAlpha=strength*.47;
    g.fillStyle=side>0?'#0068cb':'#0756a4';g.fillRect(0,v,960,y-v+1);
    g.restore();
    for(let i=0;i<9;i++){
     const lane=-1.24+((i*.32+side*t*.55+3+Math.sin(z+i)*.13)%2.56+2.56)%2.56;
     const [u,h]=project(lane,d);
     const w=(28+13*Math.sin(z+i))*k;
     if(u< -60||u>1020)continue;
     line(u,h,u+side*w,h-8*k,'#ddfff4b0',3*k);
     line(u+side*w,h-8*k,u+side*w*1.76,h,'#eafff6bc',4*k);
     if(i%3===0)ellipse(u+side*w,h-13*k,5*k,3*k,'#e3fffd');
    }
    if((b-z)%16===0){
     for(const edge of [-1,1]){
      const [u,h]=project(edge*.94,d);
      line(u-side*28*k,h-8*k,u+side*15*k,h-20*k,'#ffec93',8*k);
      line(u+side*15*k,h-20*k,u-side*28*k,h-32*k,'#ffec93',8*k);
     }
    }
   }
  }
 }
 function raceGauge(r){
  if(!s.started)return;
  g.save();
  const bar=r.air&&!r.braced?1-r.air/1.23:r.carve?Math.min(1,r.carve/.22):r.slingshot?1:r.draft;
  const caption=r.air&&!r.braced?'RÉCEPTION':r.carve?'VIRAGE':r.slingshot?'A · TURBO':r.draft>0?'SILLAGE':r.boost?'TURBO':'CANOË';
  g.fillStyle='#032735e0';g.fillRect(370,466,220,58);
  g.fillStyle='#33646e';g.fillRect(384,505,192,7);
  g.fillStyle=bar>=1||r.air&&bar>.55?'#ffe177':'#6dffdb';g.fillRect(384,505,192*(bar||Math.min(1,r.boost/2)),7);
  g.fillStyle='#fff5d5';g.textAlign='left';g.font='800 16px system-ui';g.fillText(caption,384,493);
  g.textAlign='right';g.fillText(Math.round(r.v*3.6)+' km/h',575,493);
  g.restore();
 }

 function racePaint(r){
  if(r.drop){falls(r);return}
  const calm=motionOff,speed=calm?0:Math.min(1,r.v/45),fly=calm?0:Math.sin(Math.PI*r.air/1.23);
  const horizon=159-22*speed-15*fly,near=386-21*speed,focal=13-5*speed;
  const bend=d=>Math.sin(r.z*.016+d*.016)*.78-Math.sin(r.z*.016)*.78;
  const project=(x,d)=>{
   const q=focal/(focal+d);
   return [480+((x-.79*r.x)*414+285*bend(d))*q,horizon+(near-horizon)*q,q]
  };
  g.save();
  if(hasArt(backdrop))g.drawImage(backdrop,-76-58*Math.sin(r.z*.012),0,1120,440);
  else{g.fillStyle='#ffcb95';g.fillRect(0,0,W,H)}
  const sea=g.createLinearGradient(0,horizon,0,H);
  sea.addColorStop(0,'#b3ffea');sea.addColorStop(.24,'#1adaca');sea.addColorStop(.68,'#008899');sea.addColorStop(1,'#064960');
  g.fillStyle=sea;g.fillRect(0,horizon,W,H);
  scenery.glitter(540-44*Math.sin(r.z*.012),horizon,143,204,'#fffed367');
  for(let i=0;i<145;i++){
   const d=(i*17.53-r.z%95+95)%95-3;
   const x=(i*1.618%2.54)-1.27;
   const [u,v,q]=project(x,d),[a,b]=project(x,d+.8+speed*2.7);
   line(u,v,a,b,i%5?'#cefff961':'#fff8cdba',.4+q*2)
  }
  drawRapids(r,project);
  // Layered banks move with the course. The foreground rushes past the camera.
  for(let i=36;i>=-2;i--){
   const d=i*4-r.z%4;
   if(d< -4)continue;
   for(const side of [-1,1]){
    const [x,y,k]=project(side*1.26,d),[X,Y]=project(side*1.26,d+4);
    const edge=side<0?-50:1010,n=i+Math.floor(r.z/4)+(side+1)*3;
    polygon([[edge,Y-2],[X,Y-2],[x,y+2],[edge,y+2]],'#164d43');
    line(x,y,X,Y,'#e1fbc8',Math.max(1,8*k));
    if(x< -250||x>1210)continue;
    const seed=Math.abs(Math.sin(n*37.18)),flip=side===1;
    // Group palms, shaded coves and broken limestone by their distance along the river.
    const bank=Math.floor(n/9)%3;
    if(bank===1){
     const h=(33+seed*84)*k;
     polygon([[x,y],[x+side*21*k,y-h],[x+side*142*k,y-h-23*k],[x+side*172*k,y]],'#576c60');
     polygon([[x,y],[x+side*21*k,y-h],[x+side*65*k,y-h-8*k],[x+side*46*k,y-2*k]],'#b2a57a');
     if(n%2===0)sceneProp(1,x+side*93*k,y-h,(125+seed*80)*k,n,flip);
    }else if(n%3!==1){
     sceneProp(bank===2?1:0,x+side*(85+seed*90)*k,y-6*k,(154+seed*208)*k,n,flip);
    }
    sceneProp(n%3?2:3,x+side*35*k,y+4*k,(64+seed*95)*k,n,flip);
    if(k>.21)ellipse(x,y+5*k,48*k,4*k,'#dafee68a');
   }
  }
  for(const z of [166,525,891]){
   const d=z-r.z;
   if(d< -2||d>126)continue;
   const [u,v,k]=project(0,d);
   g.save();g.translate(u,v);g.scale(k,k);
   for(const side of [-1,1]){
    for(let i=0;i<5;i++){
     const x=side*523;
     g.fillStyle=i%2?'#966345':'#ba8951';g.fillRect(x-48,-(i+1)*76,96,75);
     line(x-48,-i*76,x+48,-i*76,'#fed287',7);
     polygon([[x-25,-38-i*76],[x,-65-i*76],[x+25,-38-i*76],[x,-11-i*76]],'#1b705b')
    }
    sceneProp(2,side*517,-360,185,z,side>0)
   }
   for(let j=0;j<20;j++){
    const x=-520+j*52,y=-352+67*Math.sin(j*Math.PI/20),b=-352+67*Math.sin((j+1)*Math.PI/20);
    line(x,y,x+52,b,'#562d37',6);
    polygon([[x,y],[x+48,b],[x+24,y+46+(motionOff?0:Math.sin(r.t*5+j)*7)]],['#ff6947','#ffcf51','#17bda3','#fff6bd'][j%4])
   }
   g.restore();
  }
  if(!r.fell&&r.z>1000){
   const [u,v,q]=project(0,1105-r.z);
   for(let i=-16;i<=16;i++)ellipse(u+32*i*q,v+3*Math.sin(i),33*q,14*q,'#d7ffffb0')
  }
  const finish=r.fell?distance-r.z:200;
  if(finish<145){
   const [x,y,k]=project(0,finish);
   for(const j of [-1,1])line(x+j*420*k,y,x+j*420*k,y-300*k,'#af6034',11*k);
   for(let j=0;j<20;j++)for(let m=0;m<2;m++){
    g.fillStyle=(j+m)%2?'#fff':'#153447';g.fillRect(x+(j-10)*42*k,y+(-300+m*42)*k,42*k+1,42*k+1)
   }
  }
  for(let i=route.length-1;i>=r.next;i--){
   const a=route[i],d=a.z-r.z;if(d>145)continue;
   const [x,y,k]=project(a.x,d),[u,v]=project(a.x,d+9);
   const h=a.ramp?65*k:0;
   polygon([[x-142*k,y],[u-142*project(0,d+9)[2],v-h],[u+142*project(0,d+9)[2],v-h],[x+142*k,y]],a.ramp?'#f68c35':'#00e7b1b8');
   for(let m=0;m<3;m++){
    const f=.23+m*.26,c=lerp(x,u,f),b=lerp(y,v-h,f),w=86*k*(1-.5*f);
    line(c-w,b,c,b-22*k,'#fffee0',12*k);line(c,b-22*k,c+w,b,'#fffee0',12*k)
   }
   for(const j of [-1,1]){
    line(x+j*142*k,y,x+j*142*k,y-109*k,'#114b4b',6*k);
    ellipse(x+j*142*k,y-109*k,14*k,14*k,a.ramp?'#ffc03a':'#c6ff6a')
   }
   if(forks.has(i)){
    const [tx,ty,tk]=project(twin(i),d),[fx,fy,fk]=project(twin(i),d+9);
    polygon([[tx-140*tk,ty],[fx-140*fk,fy],[fx+140*fk,fy],[tx+140*tk,ty]],'#14dacc');
    for(const j of [-1,1]){
     line(tx+j*140*tk,ty,tx+j*140*tk,ty-109*tk,'#114b4b',6*tk);
     ellipse(tx+j*140*tk,ty-109*tk,14*tk,14*tk,'#ffec79');
     line(tx+82*j*tk,ty-8*tk,tx,ty-39*tk,'#fffada',15*tk)
    }
    const [ix,iy,ik]=project(0,d);
    ellipse(ix,iy,94*ik,22*ik,'#d7b97e');sceneProp(2,ix,iy,94*ik,i);
    continue
   }
   const [b,c,z]=project(drift(i,r.t),d);
   if(i>=6&&i%2===0){
    ellipse(b,c,142*z,21*z,'#a5fff0');
    line(b-121*z,c-30*z,b+121*z,c-12*z,'#753f26',35*z);
    line(b-117*z,c-39*z,b+121*z,c-21*z,'#bd8452',7*z);
    for(const j of [-1,1])line(b+j*82*z,c-40*z,b+j*82*z,c-4*z,'#ff5434',17*z);
    continue
   }
   ellipse(b,c,139*z,22*z,'#dcfff6');
   polygon([[b-128*z,c],[b-81*z,c-63*z],[b+18*z,c-90*z],[b+94*z,c-50*z],[b+126*z,c]],'#373e48');
   polygon([[b-81*z,c-63*z],[b+18*z,c-90*z],[b+51*z,c-38*z],[b-43*z,c-20*z]],'#85766b');
   line(b-25*z,c-65*z,b+25*z,c-19*z,'#ff5942',14*z);line(b+25*z,c-65*z,b-25*z,c-19*z,'#ff5942',14*z)
  }
  const delta=r.rival.z-r.z;
  if(delta>1&&delta<60){
   for(let j=12;j>0;j--){
    const d=delta-j*2.7;
    if(d<0)continue;
    for(const side of [-1,1]){
     const [a,b,k]=project(r.rival.x+side*(.10+j*.017),d);
     const [u,v]=project(r.rival.x+side*(.08+j*.017),d+2.7);
     line(a,b,u,v,r.drafting?'#fff39c':'#d7ffff92',k*9);
    }
   }
  }
  if(delta> -5&&delta<130){
   const [x,y,k]=project(r.rival.x,Math.max(-2,delta));
   g.save();g.translate(x,y);g.scale(k,k);
   polygon([[-46,0],[-142,100],[142,100],[46,0]],'#ffffff88');
   polygon([[-72,-41],[-54,0],[54,0],[72,-41],[0,-68]],'#b62623');
   line(-68,-34,68,-34,'#fff2bc',9);polygon([[-61,-43],[-42,-56],[42,-56],[61,-43]],'#7d1d23');
   ellipse(0,-64,21,21,'#332331');ellipse(0,-72,22,10,'#b52e25');
   for(const j of [-1,1]){ellipse(42*j,-17,9,6,'#ffe48e');line(45*j,0,85*j,78,'#e7ffffaa',7)}
   g.restore()
  }
  const x=480+r.x*87,y=near+10+(calm||fly?0:Math.abs(r.flow)*Math.sin(r.z*.79)*5);
  if(!calm&&r.land>0){
   const f=1-r.land/.58;
   for(let i=0;i<42;i++){
    const side=i%2?1:-1,dx=side*(60+f*(75+i*3));
    ellipse(x+dx,y+17-4*f*(1-f)*(56+rand(i)*98),3+rand(i)*4,5,'#ceffffce')
   }
  }
  ellipse(x,y,61+fly*12,32,'#062a415e');
  if(!fly&&s.started)for(let i=0;i<54;i++){
   const p=(r.z*.09+i*.381)%1,j=i%2?1:-1;
   const a=x+j*(36+p*(73+i%19*4)),b=y+p*139-39*Math.sin(p*3.14);
   line(a,b,a+j*(9+28*speed),b+21,'#e0ffffaf',2+i%5)
  }
  g.save();g.translate(x,y-99*fly);g.rotate(calm?0:r.dx*(r.carve?.113:.067)+.03*Math.sin(r.t*7));
  paddling.canoe(r,r.air>0);
  if(r.carve&&!calm){
   const side=Math.sign(r.dx);
   line(33*side,24,106*side,69,'#50363c',7);
   line(97*side,62,119*side,80,'#ffd56a',15);
   for(let j=0;j<20;j++){
    const q=(r.t*2+j*.371)%1;
    ellipse(side*(105+q*(32+j*5)),72-100*q*(1-q)+j*2,4,2,'#d7fff1cc');
   }
  }
  g.restore();
  if(r.boost&&!calm)for(let i=0;i<42;i++){
   const a=i*2.4,k=.64+.45*((i*.17+r.t*1.75)%1),u=Math.cos(a)*620,v=Math.sin(a)*372;
   line(480+k*u,238+k*v,480+(k+.25)*u,238+(k+.25)*v,'#fffdd96a',1+i%3)
  }
  raceGauge(r);
  if(r.hit||r.land){g.fillStyle=r.hit?'#fa491227':'#cbffff38';g.fillRect(0,0,W,H)}
  g.restore()
 }

 function intro(resume = false) {
  if (!campaignGate(3)) return;
  if (!available()) {
   menu();
   const notice = $('#campaignNotice');
   notice.hidden = false;
   notice.textContent = 'Retrouve la capitaine à Tulum pour accéder à Bacalar.';
   return;
  }
  level = 5;
  window.bacalarTrail?.leave();
  const saved=resume===true?gameCheckpoint.resume('barge'):null;
  const relay=saved===true;
  s=run(relay);display('screen');
  panel('BACALAR · NIVEAU 1 / 3','La Course à la barge',
   saved?'La vedette est distancée. Pagaie à droite vers le quai, ralentis devant le losange et appuie sur B.':
   'Bats la vedette rouge en 44 s et franchis au moins 7 portes. A pour pagayer, joystick pour tourner.\n\nSuis son sillage pour charger le turbo. Dans les rapides, tourne en tenant B puis relâche pour accélérer.',
   saved?(relay?'Reprendre à la balise':'Rejoindre le quai'):'Embarquer avec '+(hero?'Clara':'Camille'),saved?()=>start(relay):raceStart,
   saved?'Refaire la course':'Embarquer avec '+(hero?'Camille':'Clara'),()=>{if(!saved)hero=1-hero;raceStart()});
  hud();
 }

 function start(fromRelay = false) {
  s = run(fromRelay);
  display('play');
  hint(fromRelay ? 'Balise verte · le quai est à droite.' : 'Joystick pour pagayer · A pour donner un coup puissant.', 3.2);
  hud();
 }

 function pause() {
  if (window.bacalarTrail?.active()) return window.bacalarTrail.pause();
  display('pause');
  if(s.race)return panel('BACALAR · PAUSE','La course en canoë','A pour accélérer ou activer le turbo de sillage. Après un tremplin, retouche A juste avant de toucher l’eau. B freine et permet de serrer le virage. Passe 7 portes en 44 s et bats la vedette.','Reprendre',()=>{display('play',12);window.mietteAudio?.setScene(12);hud()},'Retour au carnet',()=>window.mietteChapters.open(4));
  panel('BACALAR · PAUSE', 'Une pause sur la lagune',
   'Joystick pour pagayer dans les deux axes. A donne un coup de pagaie puissant. B inspecte la caisse à portée quand le kayak ralentit.\n\nClavier · flèches, espace et E.',
   'Reprendre', () => { display('play'); hud(); }, 'Retour à l’accueil', menu);
 }

 function timeout() {
  s.remaining = 0;
  display('screen');
  panel('BACALAR · LA BARGE A LARGUÉ LES AMARRES', 'La caisse s’éloigne',
   s.relay ? 'Repars de la balise verte et retrouve la caisse au losange.' :
    'La balise verte te donne un point de reprise. Le chenal est plus rapide si tu évites les hauts-fonds.',
   s.relay ? 'Reprendre à la balise' : 'Repartir de la rive', () => start(s.relay),
   s.relay ? 'Repartir de la rive' : 'Retour à l’accueil', s.relay ? () => start() : menu);
  hud();
 }

 function win() {
  s.won = true;
  mietteAwards.earn("4-1",s.fromRelay?1:s.remaining>=8?3:s.remaining>=3?2:1,s.fromRelay?null:s.remaining,"margin");
  gameCheckpoint.clear('barge');
  const previous = best();
  const record = !s.fromRelay && s.remaining > previous;
  try {
   if (record) mietteSave.setItem(resultKey, Math.max(.01, s.remaining).toFixed(2));
   else if (!completed()) mietteSave.setItem(resultKey, 'relay');
  } catch {}
  refreshEntry();
  display('win');
  panel('BACALAR · ORIGINAL RETROUVÉ', 'La carte n’est pas à vendre',
   'Clara soulève la carte originale. Au dos, Inès reconnaît l’écriture de son maître. « Ce que la lagune a rendu, le fort le garde encore. »\n\n'
    + Math.ceil(s.remaining) + ' s de marge' + (s.fromRelay ? ' depuis la balise' : '') + (record ? ' · meilleure traversée' : '') + '.',
   'Refaire la course', raceStart, 'Retour à l’accueil', menu);
  if (window.bacalarTrail) {
   const next = $('#bacalarContinue');
   next.hidden = false;
   next.onclick = () => window.bacalarTrail.open(2,true);
  }
  hud();
  [523, 659, 784].forEach((note, i) => playTone(note, .3, 'triangle', .08, i * .12));
 }

 function hint(message, duration = 1.8) {
  s.message = message;
  s.messageUntil = s.time + duration;
 }

 function clear() {
  pointer = null;
  stickX = stickY = 0;
  stick.style.setProperty('--joy-x', '0px');
  stick.style.setProperty('--joy-y', '0px');
 }

 function steer(event) {
  const bounds = stick.getBoundingClientRect();
  const radius = bounds.width * .35;
  if (!radius) return;
  const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
  const y = (event.clientY - bounds.top - bounds.height / 2) / radius;
  const magnitude = Math.hypot(x, y);
  const amplitude = clip((magnitude - .12) / .88, 0, 1);
  stickX = magnitude ? x * amplitude / magnitude : 0;
  stickY = magnitude ? y * amplitude / magnitude : 0;
  stick.style.setProperty('--joy-x', Math.round(stickX * radius) + 'px');
  stick.style.setProperty('--joy-y', Math.round(stickY * radius) + 'px');
 }

 stick.addEventListener('pointerdown', event => {
  if (level !== 5 || mode !== 'play' || pointer !== null) return;
  event.preventDefault();
  pointer = event.pointerId;
  stick.setPointerCapture?.(pointer);
  steer(event);
 });
 stick.addEventListener('pointermove', event => { if (pointer === event.pointerId) steer(event); });
 for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  stick.addEventListener(event, e => { if (pointer === e.pointerId) clear(); });
 }

 function jump() {
  if (window.bacalarTrail?.active()) return window.bacalarTrail.jump();
  if(s.race?.drop)return;
  if(s.race){
   const r=s.race;s.started=true;
   if(r.air>0&&r.air<.55&&!r.braced){
    r.braced=true;r.landings++;r.boost=2.15;r.rest=0;streak(r,'Réception turbo !');playTone(880,.2,'sine',.08);return
   }
   if(r.slingshot&&!r.air){
    r.slingshot=false;r.draft=0;r.burst=2;r.boost=2;r.rest=2;
    streak(r,'Aspiration !');window.mietteAudio?.effect?.('boost');return
   }
   if(!s.race.rest){s.race.boost=1.1;s.race.rest=3;window.mietteAudio?.effect?.("stroke");playTone(196,.26,"sine",.07)}return}
  if (s.cooldown > 0 || s.x > finishX - 135) return;
  s.started = true;
  s.surge = .63;
  s.cooldown = 1.25;
  playTone(235, .20, 'sine', .055);
 }

 function nearbyCrate() {
  return crates.find(crate => Math.abs(crate.x - s.x) < 70 && Math.abs(crate.y - s.y) < 27);
 }

 function act() {
  if (window.bacalarTrail?.active()) return window.bacalarTrail.act();
  if(s.race)return;
  const crate = nearbyCrate();
  if (!crate) {
   hint('Approche-toi d’une caisse du quai.');
   return;
  }
  if (Math.hypot(s.vx, s.vy) > 61) {
   hint('Relâche le joystick pour ralentir, puis appuie sur B.');
   return;
  }
  if (crate === original) {
   win();
   return;
  }
  if (s.checked.includes(crate)) return;
  s.checked.push(crate);
  s.remaining -= 3;
  hint('Sceau ' + crate.label.toLowerCase() + ' · 3 s perdues. Cherche le losange.', 2.2);
  playTone(165, .20, 'triangle', .07);
  if (s.remaining <= 0) timeout();
 }

 function skiffY(wake) {
  return wake.y + Math.sin(s.time * wake.speed + wake.phase) * wake.swing;
 }

 function tick(dt) {
  const dx = clip(stickX + Number(held.right) - Number(held.left), -1, 1);
  const dy = clip(stickY + Number(held.brake) - Number(Boolean(held.away)), -1, 1);
  if (window.bacalarTrail?.active()) return window.bacalarTrail.tick(dt, dx, dy);
  if(s.race)return sprint(s.race,dt,dx,dy);
  const length = Math.max(1, Math.hypot(dx, dy));
  if (!s.started && Math.abs(dx) + Math.abs(dy) < .02) return;
  s.started = true;
  mietteSecrets.observe("4-1",dt,Math.hypot(s.x-335,s.y-416)<36,Math.hypot(s.vx,s.vy)<80);
  s.time += dt;
  s.remaining -= dt;
  s.surge = Math.max(0, s.surge - dt);
  s.cooldown = Math.max(0, s.cooldown - dt);
  s.impact = Math.max(0, s.impact - dt);
  s.slow = shallows.some(bank => Math.hypot((s.x - bank.x) / bank.rx, (s.y - bank.y) / bank.ry) < 1);
  const landing = s.x > finishX - 135;
  const base = landing ? 92 : s.slow ? 57 : s.y < 296 ? 159 : 131;
  s.wakeBoost=Math.max(0,s.wakeBoost-dt);
  const speed = base + (s.surge > 0 && !s.slow && !landing ? 105 : 0)+(s.wakeBoost&&!landing&&!s.slow?85:0);
  const thrust = s.surge > 0 && !landing && Math.abs(dx) + Math.abs(dy) < .12 ? s.face : dx / length;
  if (Math.abs(dx) > .15) s.face = Math.sign(dx);
  const ease = 1 - Math.exp(-dt * (landing ? 9 : 6));
  s.vx = lerp(s.vx, thrust * speed, ease);
  s.vy = lerp(s.vy, dy * Math.min(speed, 154) / length, ease);
  paddling.advance(s,dt,s.vx,s.vy);
  const oldX=s.x;
  s.x = clip(s.x + s.vx * dt, 80, finishX - 16);
  s.y = clip(s.y + s.vy * dt, 199, 426);

  streams.forEach(([x,y],i)=>{
   if(!(s.streams&(1<<i))&&oldX<x&&s.x>=x&&Math.abs(s.y-y)<34){
    s.streams|=1<<i;s.wakeBoost=1.34;s.cooldown=0;hint('Courant turquoise · pagaie prête !',1.25);
    window.mietteAudio?.effect?.('boost');playTone(740,.2,'sine',.08)
   }
  });
  if (s.impact === 0 && wakes.some(wake => Math.abs(s.x - wake.x) < 36 && Math.abs(s.y - skiffY(wake)) < 22)) {
   s.impact = 1.10;s.wakeBoost=0;
   s.surge = 0;
   s.remaining -= 2;
   s.vx = -125;
   s.vy = s.y > 310 ? 88 : -88;
   hint('Sillage ! 2 s perdues. Passe derrière la navette.', 2.1);
   playTone(105, .24, 'sine', .07);
  }

  if (!s.relay && s.x >= relayX) {
   s.relay = true;
   gameCheckpoint.set('barge',true);
   hint('Balise verte atteinte · point de reprise.', 1.9);
  }
  s.maxX = Math.max(s.x, s.maxX);
  s.camera = lerp(s.camera, clip(s.x - 280, 0, finishX - W + 140), 1 - Math.exp(-dt * 4.7));
  if (s.remaining <= 0) timeout();
 }

 function hud() {
  if (window.bacalarTrail?.active()) return window.bacalarTrail.hud();
  $('#placeName').textContent = 'BACALAR';
  $('#leg').textContent = '01 / 03';
  if(s.race)return raceHud(s.race);
  if(!s.started&&!s.fromRelay&&mode==='screen'&&s.x===107&&$('#panelTitle').textContent==='La Course à la barge'){ $('#stampcount').textContent='1 180 m · 44 s';return }
  const progress = s.won ? 100 : Math.min(98, Math.round(100 * s.maxX / finishX));
  $('#progress').style.width = progress + '%';
  $('.meter').setAttribute('aria-valuenow', String(progress));
  const timer = $('#stampcount');
  timer.textContent = (s.won ? 'ORIGINAL RETROUVÉ' : Math.ceil(s.remaining) + ' s · BARGE');
  $('#stamps').dataset.urgent = String(s.remaining <= 7 && !s.won);
  $('#jumpLabel').textContent = 'PAGAIE';
  $('#actLabel').textContent = 'FOUILLER';
  const crate = nearbyCrate();
  const ready = crate && Math.hypot(s.vx, s.vy) <= 61 && !s.checked.includes(crate);
  $('#act').dataset.near = String(Boolean(ready));
  let mission = 'Rejoins le quai · caisse au losange ◇';
  if (s.slow) mission = 'Haut-fond · quitte l’eau claire pour reprendre de la vitesse';
  if (s.x > finishX - 160) mission = crate ? ready ? 'B · Inspecte le sceau ' + crate.label.toLowerCase() :
   s.checked.includes(crate) ? 'Caisse inspectée · cherche le losange' : 'Relâche le joystick pour t’amarrer' : 'Aligne le kayak avec le sceau ◇';
  if (s.time < s.messageUntil) mission = s.message;
  if ($('#mission').textContent !== mission) $('#mission').textContent = mission;
 }

 function ellipse(x, y, rx, ry, ink) {
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
 }

 function line(x1, y1, x2, y2, ink, width = 1) {
  g.strokeStyle = ink;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
 }

 function polygon(points, ink) {
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.closePath();
  g.fill();
 }

 function label(text, x, y, ink = '#fff3cf') {
  g.font = '800 15px system-ui, sans-serif';
  g.textAlign = 'center';
  const width = g.measureText(text).width + 20;
  g.fillStyle = '#0c363ded';
  g.fillRect(x - width / 2, y - 18, width, 25);
  g.fillStyle = ink;
  g.fillText(text, x, y);
 }

 function lagoon() {
  const gradient = g.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, '#f4c38e');
  gradient.addColorStop(.28, '#42695f');
  gradient.addColorStop(.41, '#32ab9d');
  gradient.addColorStop(.67, '#086575');
  gradient.addColorStop(1, '#124356');
  g.fillStyle = gradient;
  g.fillRect(0, 0, W, H);
  if (hasArt(backdrop)) {
   const offset = (s.camera * .065) % 145;
   g.drawImage(backdrop, -offset, 0, W + 145, H);
  }
  const shade = g.createLinearGradient(0, 164, 0, H);
  shade.addColorStop(0, '#09335400');
  shade.addColorStop(.6, '#09335440');
  shade.addColorStop(1, '#0b2f48aa');
  g.fillStyle = shade;
  g.fillRect(0, 164, W, H - 164);
  for (let i = 0; i < 80; i++) {
   const y = 164 + rand(i + 154) * 370;
   const shift = s.camera * (.21 + y / 1120) + (motionOff ? 0 : s.time * (15 + i % 4));
   const x = ((rand(i + 71) * (W + 90) - shift) % (W + 90) + W + 90) % (W + 90) - 40;
   line(x, y, x + 7 + rand(i + 13) * 38, y, i % 3 ? '#c1f3db37' : '#f5e1a961', 1);
  }
 }

 function shoal(bank, i) {
  const x = bank.x - s.camera;
  if (x + bank.rx < 0 || x - bank.rx > W) return;
  ellipse(x, bank.y, bank.rx, bank.ry, '#84e6bb58');
  ellipse(x, bank.y, bank.rx * .82, bank.ry * .68, '#d3ecc160');
  for (let j = 0; j < 5; j++) {
   const px = x + (rand(i * 19 + j) - .5) * bank.rx * 1.32;
   const py = bank.y + (rand(i * 33 + j + 31) - .5) * bank.ry * .85;
   polygon([[px - 10, py + 4], [px - 4, py - 4], [px + 3, py - 6], [px + 9, py + 3]], '#365b585f');
   line(px - 13, py + 6, px + 13, py + 6, '#e8f4c69f');
  }
 }

 function buoy(x, y, green = false) {
  ellipse(x, y + 3, 18, 5, '#d4f5c990');
  ellipse(x, y - 3, 7, 7, green ? '#8df4ae' : '#ffd384');
  line(x, y - 8, x, y - 25, '#503b34', 2);
  polygon([[x, y - 25], [x + 13, y - 24], [x, y - 17]], green ? '#8df4ae' : '#ffd384');
 }

 function skiff(wake) {
  const x = wake.x - s.camera;
  if (x < -65 || x > W + 65) return;
  const y = skiffY(wake);
  const face = Math.cos(s.time * wake.speed + wake.phase) > 0 ? 1 : -1;
  for (let i = 1; i < 5; i++) {
   line(x - 15 - i * 4, y - face * (9 + i * 6), x + 16 + i * 4, y - face * (9 + i * 6), '#e6fbda89', 2);
  }
  ellipse(x, y + 3, 30, 11, '#0d3d4c83');
  polygon([[x - 26, y - 9], [x + 24, y - 13], [x + 19, y + 2], [x - 17, y + 4]], '#365458');
  line(x - 25, y - 9, x + 26, y - 12, '#ffc58f', 4);
  polygon([[x - 12, y - 10], [x - 9, y - 23], [x + 10, y - 23], [x + 18, y - 11]], '#e7d2ab');
 }

 function dock() {
  const x = finishX - s.camera;
  if (x > W + 85) return;
  polygon([[x + 37, 183], [x + 114, 148], [x + 162, 421], [x + 35, 456]], '#163b4399');
  polygon([[x + 22, 185], [x + 104, 151], [x + 155, 411], [x + 22, 439]], '#806450');
  for (let i = 0; i < 11; i++) {
   const y = 193 + 23 * i;
   line(x + 24, y, x + 114 + i * 3, y - 26, '#c6a378', 2);
  }
  const depart = clip((7 - s.remaining) / 7, 0, 1);
  const bargeX = x + 96 + depart * 110;
  polygon([[bargeX - 12, 171], [bargeX + 101, 156], [bargeX + 86, 190], [bargeX + 3, 200]], '#492f39');
  line(bargeX - 11, 171, bargeX + 104, 156, '#e2956e', 4);
  label('BARGE', bargeX + 39, 151);
  for (const crate of crates) {
   const y = crate.y;
   g.fillStyle = '#644330';
   g.fillRect(x + 2, y - 34, 41, 32);
   g.fillStyle = '#bb8758';
   g.fillRect(x + 4, y - 34, 34, 26);
   line(x + 4, y - 33, x + 39, y - 33, '#edc495', 2);
   const looked = s.checked.includes(crate);
   ellipse(x + 20, y - 20, 12, 12, looked ? '#76362f' : '#3a383d');
   g.font = '800 17px system-ui, sans-serif';
   g.fillStyle = '#ffebbf';
   g.textAlign = 'center';
   g.fillText(looked ? '×' : crate.seal, x + 20, y - 14);
   if (nearbyCrate() === crate) label('SCEAU · ' + crate.label.toUpperCase(), x - 58, y - 92);
  }
 }

 function paint() {
  if (window.bacalarTrail?.active()) return window.bacalarTrail.paint();
  if(s.race)return racePaint(s.race);
  lagoon();
  scenery.school(831-s.camera*.55,412,'#073a475e');
  shallows.forEach(shoal);
  if (s.camera < 415) {
   const x = 440 - s.camera;
   label('CHENAL RAPIDE', x, 164, '#fae5a5');
   label('RIVE ABRITÉE', x, 454, '#b8f4d6');
  }
  if (relayX - s.camera > -20 && relayX - s.camera < W + 20) {
   buoy(relayX - s.camera, 278, s.relay);
   label('BALISE DE REPRISE', relayX - s.camera, 163, s.relay ? '#b9f6c6' : '#fae5a5');
  }
  streams.forEach(([x,y],i)=>{
   const u=x-s.camera;
   if(u< -100||u>W+100||s.streams&(1<<i))return;
   ellipse(u,y,76,34,'#0a4358a8');ellipse(u,y,70,30,'#16d5d9bb');
   for(let j=-1;j<=1;j++){
    const a=u+j*28+(motionOff?0:Math.sin(s.time*6)*5);
    line(a-9,y-14,a+7,y,'#f9ffe5',6);line(a-9,y+14,a+7,y,'#f9ffe5',6)
   }
  });
  if(s.wakeBoost&&!motionOff)for(let j=0;j<30;j++){
   const k=(s.time*1.6+j*.37)%1,x=s.x-s.camera-s.face*(52+135*k),y=s.y+(j%2?1:-1)*(9+19*k);
   line(x,y,x-s.face*(10+j),y,'#adfffabb',1+j%4)
  }
  wakes.forEach(skiff);
  dock();
  paddling.kayak(s);mietteSecrets.paint("4-1",335-s.camera,416);
 }

 $('#bacalarEntry').onclick = intro;
 window.addEventListener('storage', refreshEntry);
 refreshEntry();
 if (query.get('chapitre') === '4') intro();

 return { intro, pause, clear, tick, hud, jump, act, paint, refreshEntry, available, completed, snapshot: () => ({ ...s }) };
})();
