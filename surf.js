'use strict';
// Independent ride. The campaign supplies only the character, audio and return label.
const $=s=>document.querySelector(s),g=$('canvas').getContext('2d',{alpha:false});
const [hero=0,enabled,free]=location.hash.slice(1).split(',').map(x=>Number(x==='1'));
const {sin,cos,PI,abs,min,max}=Math, clamp=(n,a=0,b=1)=>max(a,min(n,b));
const smooth=x=>clamp(x)**2*(3-2*clamp(x)),rand=i=>(sin(75*i+93)*1e4%1+1)%1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const art={};
for(const [id,file] of Object.entries({shore:'tulum-vista',pose:'saut-profil',bird:'chichen-personnages'})){
 const img=new Image();art[id]=img;img.onload=()=>paint();img.src=file+'.webp';
}
const waves=[
 {name:'La crique',length:146,open:32,close:71,limit:.46,turn:1.16},
 {name:'Le récif',length:179,open:48,close:99,limit:.56,turn:1.28},
 {name:'La grande bleue',length:205,open:58,close:127,limit:.62,turn:1.41}
];
let raf=0;
let mode='intro',previous,now=0,last=0,sound=!!enabled,ctx,s,points=0,tubes=0,figures=0,falls=0,chain=0,best=0;
const inputs=new Map();
const held=k=>[...inputs.values()].includes(k);
const active=()=>mode==='wait'||mode==='surf';
function wave(i){
 s={i,w:waves[i],distance:0,speed:9,depth:.19,vy:0,clock:0,needle:0,air:0,angle:0,
  spray:0,shock:0,inside:0,miss:0,wiped:false,done:false,toast:'',until:0,buffer:0,power:false,grab:0,linked:false,turn:0};
}
wave(0);
function music(){
 const a=$('#score');
 if(sound&&active()){
  try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(()=>{})}catch{}
  if(!window.mietteAudio?.ride(ctx,6)){a.volume=.34;a.play().catch(()=>{});}
 }else {a.pause();window.mietteAudio?.ride(ctx,-1)}
 $('#music').textContent=sound?'♪ Son':'Son off';
}
function tone(hz,len=.19){
 if(!sound||!ctx)return;
 const t=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain();
 o.type='sine';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*1.35,t+len);
 v.gain.setValueAtTime(.105,t);v.gain.exponentialRampToValueAtTime(.001,t+len);
 o.connect(v);v.connect(ctx.destination);o.start();o.stop(t+len);
}
function clear(){
 inputs.clear();s.buffer=0;
 for(const b of ['dive','trick'])$('#'+b).classList.remove('down');
}
function show(next){
 cancelAnimationFrame(raf);clear();mode=next;last=0;nextDraw=0;music();
 $('#veil').hidden=active();$('#pad').hidden=$('#pause').hidden=!active();
 $('#leave').hidden=active()||!window.frameElement;
 if(active()){paint();raf=requestAnimationFrame(frame);return}
 const paused=mode==='pause',end=mode==='end';
 $('#tag').textContent='TULUM　 /　 '+points+' PTS';
 $('h1').innerHTML=paused?'Pause':end?'Retour à<br><em>la crique</em>':s.wiped?'Dans<br><em>l’écume</em>':'Vague<br><em>terminée</em>';
 $('#info').textContent=paused?'Maintiens Plonger (↓) sous le tube. Relâche pour remonter. Maintiens Figure (Espace) pour tourner et relâche quand la planche est à plat.':
  tubes+' tubes · '+figures+' figures · '+falls+' chutes · série ×'+best+'. '+(end?'Retente la session pour améliorer ton score.':s.wiped?'Sous la lèvre, garde la planche dans le creux.':'En vol, maintiens aussi Saisir pour attraper la planche et gagner des points.');
 $('#go').textContent=paused?'Reprendre':end?'Nouvelle session':'Vague suivante　›';
}
$('#leave').hidden=!window.frameElement;
$('#leave').textContent=free?'Carnet':'Retour à la crique';
$('#leave').onclick=()=>{sound=false;music();ctx?.close();window.frameElement?.closest('dialog')?.close()};
$('#music').onclick=()=>{sound=!sound;music()};
$('#go').onclick=()=>{
 document.activeElement?.blur();
 if(mode==='pause'){show(previous);return}
 if(mode==='between')wave(s.i+1);
 else{points=tubes=figures=falls=chain=best=0;wave(0)}
 show('wait');
};
function pause(){if(active()){previous=mode;show('pause')}}
$('#pause').onclick=pause;window.onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
function note(t,d=.91){s.toast=t;s.until=now+d}
function award(n,msg){
 best=max(best,++chain);const add=Math.round(n*min(4,chain)*(s.power?1.5:1));points+=add;
 note(msg+'  +'+add,1.12);tone(550+chain*55);
}
function crash(){
 s.shock=1;s.spray=1;s.air=s.angle=0;s.speed=7;s.depth=.8;s.vy=0;
 falls++;chain=0;tone(92,.38);note('À l’eau !  Reprends la pente',1.25);
}
function press(id,key){
 if(!active()||inputs.has(id))return;
 inputs.set(id,key);$('#'+key).classList.add('down');
 if(mode==='wait'&&key==='trick'){
  s.power=!s.power;s.clock=0;s.needle=0;
  note(s.power?'Houle forte  ·  départ plus précis':'Houle douce  ·  départ plus large',.58);
  return;
 }
 if(mode==='wait'&&key==='dive'){
  const delta=abs(s.needle-.66);
  if(delta>(s.power?.118:.185)){note(delta>.34?'Attends la zone verte':'Presque !  Réessaie',.66);tone(155);return}
  mode='surf';s.speed=(delta<.082?14:11)+(s.power?3:0);s.spray=.55;
  award(delta<.082?150:70,delta<.082?'Départ parfait':'En piste !');
 }else if(mode==='surf'&&key==='trick'&&!s.air)s.buffer=.42;
}
function release(id){
 const k=inputs.get(id);inputs.delete(id);
 if(k&&!held(k))$('#'+k).classList.remove('down');
}
for(const k of ['dive','trick']){
 const b=$('#'+k);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,k)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId);
}
const keys={ArrowDown:'dive',ArrowLeft:'dive',KeyS:'dive',Space:'trick',ArrowUp:'trick',ArrowRight:'trick'};
window.onkeydown=e=>{
 if(e.repeat)return;
 if(e.code==='Escape'){e.preventDefault();if(active())pause();else if(mode==='pause')$('#go').click();return}
 if(!active()){if(e.code==='Enter'&&e.target===document.body)$('#go').click();return}
 if(keys[e.code]){e.preventDefault();press(e.code,keys[e.code])}
};
window.onkeyup=e=>release(e.code);
function step(dt){
 if(!active())return;
 now+=dt;s.clock+=dt;
 if(mode==='wait'){
  s.needle=.5-.5*cos(s.clock*(2.18+s.i*.26+(s.power?.52:0)));return;
 }
 const w=s.w,down=held('dive'),dist=s.distance;
 s.spray=max(0,s.spray-dt*1.6);s.shock=max(0,s.shock-dt);
 s.buffer=max(0,s.buffer-dt);
 if(s.air){
  s.air+=dt;
  if(down&&s.air/s.flight>.18&&s.air/s.flight<.81)s.grab+=dt;
  if(held('trick'))s.angle+=dt*PI*2/(.84-.04*s.i);
  if(s.air>=s.flight){
   const turns=Math.round(s.angle/(2*PI));
   if(abs(s.angle-turns*2*PI)>.93)crash();
   else{
    s.air=s.angle=0;s.spray=1;s.vy=.95;s.depth=.22;s.turn=0;
    if(turns||s.grab>.22){
     figures++;const grab=s.grab>.22;
     const spin=turns===2?'720°':turns?'360°':'';
     award(400*turns+(grab?225:0),grab?'Grab '+spin:'Rotation '+spin);
    }
    else award(95,'Saut droit');
   }
  }
 }else{
  // Rail pressure changes the line on the face. Descending builds speed, climbing spends it.
  const goal=down?.81:.09;
  if(down&&s.depth>.72)s.linked=true;
  if(!down&&s.depth<.38&&s.linked){
   s.linked=false;s.turn=now;
   s.speed=min(19,s.speed+1.6);s.spray=.55;
  }
  s.vy+=((goal-s.depth)*19-s.vy*6.7)*dt;
  s.depth=clamp(s.depth+s.vy*dt);
  s.speed=clamp(s.speed+dt*(6.4*max(s.vy,0)-2.5*max(-s.vy,0)+.69-(down?.63:1.9)),6,19);
  if(s.buffer&&!s.shock&&s.depth<.32&&!down&&s.distance>w.close+2&&s.distance<w.length-5&&now-s.turn<2.8&&s.turn>0){
   s.grab=0;s.air=.001;s.flight=(s.power?.12:0)+w.turn+(s.speed-10)*.031;s.angle=0;s.spray=.85;s.buffer=0;tone(430);
  }
 }
 s.distance+=s.speed*dt;
 if(dist>=w.open&&dist<w.close&&!s.wiped){
  if(s.depth>w.limit+(s.power?.055:0)&&!s.shock){s.inside+=dt;points+=Math.floor(s.inside*10)-Math.floor((s.inside-dt)*10)}
  else s.miss+=dt;
  if(s.miss>.48){s.wiped=true;crash()}
 }
 if(!s.done&&s.distance>=w.close){
  s.done=true;
  if(!s.wiped){tubes++;award(250+Math.round(s.inside*25),'Tube réussi');s.until=now+.58}
 }
 if(s.distance>=w.length&&!s.air)show(s.i===2?'end':'between');
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(x,y,a,b,c,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,PI*2);g.fill()}
function gradient(a,b,c,d,...colors){
 const fill=g.createLinearGradient(a,b,c,d);
 colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill;
}
function stroke(path,c,w){g.lineWidth=w;g.strokeStyle=c;g.stroke(path)}
function fill(path,c){g.fillStyle=c;g.fill(path)}
function text(t,x,y,size,c='#fff6d8',align='center'){
 g.textAlign=align;g.fillStyle=c;g.font='800 '+size+'px system-ui';g.fillText(t,x,y);
}
function pic(a,...args){if(a?.complete&&a.naturalWidth)g.drawImage(a,...args)}
function sea(t){
 rect(0,0,960,540,'#277686');
 pic(art.shore,-22-s.distance*.72,0,1150,561);
 if(s.i===2){
  const sun=g.createRadialGradient(688,182,28,688,182,230);
  sun.addColorStop(0,'#ffecadae');sun.addColorStop(1,'#ff991700');
  rect(0,0,960,375,sun);oval(688,182,27,27,'#fff5b4');
  for(let i=0;i<30;i++)oval(688+sin(i+t)*36,223+i*4,rand(i)*56,1.3,'#ffedab9e');
 }
 if(s.i===1){
  for(let j=0;j<4;j++){
   const k=830-s.distance*1.1+j*64;
   oval(k,293,59,12,'#e1fffbbf');
   oval(k,282,42,18+j*4,'#224956',.18);
   oval(k+3,271-j*3,34,11,'#52696c',.18);
   oval(k,296,67,6,'#a1f7e8');spray(k+28,297,t,.41,18);
  }
 }
 rect(0,0,960,420,gradient(0,60,0,370,'#ffb96818','#ffd77a10','#29bbb982'));
 rect(0,292,960,260,gradient(0,292,0,530,'#7ddacf00','#28b7b9','#08517d'));
 for(let i=0;i<92;i++){
  const y=295+rand(i)*225,x=(rand(i+96)*1080+1080-((12+y*.2)*t)%1080)%1080;
  oval(x,y,3+rand(8+i)*26,1+rand(9+i),i%4?'#eaffd36b':'#087b967d');
 }
}
// The lip and the board share a moving contact point on the wave face.
function surface(x,y,t){
 const p=new Path2D();p.moveTo(-20,198);
 p.bezierCurveTo(120,147,x-177,y-42,x,y);
 p.bezierCurveTo(x+153,y+34,778,414+sin(t)*16,994,352);
 return p;
}
function spray(x,y,t,scale,n=43){
 for(let j=0;j<n;j++){
  const f=(t*(1.2+rand(j)*.8)+rand(j+87))%1;
  const r=(1-f)*rand(j+3)*5+.6;
  oval(x-scale*f*(60+rand(j)*168),y+scale*(68*f*f-135*f*rand(j+1)),r*1.6,r,j%2?'#eeffffce':'#a3fffba6',.4);
 }
}
function breaker(x,y,t,barrel){
 const p=surface(x,y,t);p.lineTo(990,560);p.lineTo(-20,560);p.closePath();
 fill(p,gradient(0,200,0,525,'#044568','#087384','#15b8bc','#055680','#032e53'));
 stroke(surface(x,y,t),'#9affec',6);
 g.save();g.clip(p);
 for(let i=0;i<35;i++){
  const offset=(i*17+t*42)%370;
  g.save();g.translate(-offset*.25,offset);
  stroke(surface(x,y,t),i%4?'#65f7e52d':'#dffff95e',i%3?2:6);
  g.restore();
 }
 for(let i=0;i<90;i++){
  const u=(rand(i)*1220+1220-t*172%1220)%1220;
  oval(u,280+rand(77+i)*281,rand(75+i)*67+3,rand(i+4)*3,'#ddfff520',sin(u*.007)*.19);
 }
 g.restore();
 const lipX=229+barrel*342,top=169-(51+s.i*7+(s.power?7:0))*barrel;
 const lip=new Path2D();
 lip.moveTo(-10,top+90);lip.bezierCurveTo(85,top+5,lipX-95,top-29,lipX,top+22);
 lip.bezierCurveTo(lipX+48,top+47,lipX+62,top+95,lipX+35,top+127);
 lip.bezierCurveTo(lipX+9,top+52,lipX-145,top+56,lipX-160,top+154);
 lip.bezierCurveTo(lipX-181,top+236,x-138,y+10,x+12,y+6);
 lip.quadraticCurveTo(180,495,-20,481);lip.closePath();
 g.save();g.globalAlpha=.12+.88*barrel;
 fill(lip,gradient(43,top,70,445,'#e3fff6','#3edcca','#029699','#05557d','#053153','#107d94'));
 g.save();g.clip(lip);
 for(let j=0;j<52;j++){
  const k=(j*14+t*48)%717;
  const a=new Path2D();a.moveTo(lipX+42-k,top-24);
  a.bezierCurveTo(lipX+35-k*1.2,top+58,lipX-326-k*.76,top+157,x-k*.85,484);
  stroke(a,j%4?'#91ffee45':'#04758d77',j%3?2:6);
 }
 g.restore();
 g.restore();
 const rim=new Path2D();rim.moveTo(-9,top+90);
 rim.bezierCurveTo(85,top+5,lipX-95,top-29,lipX,top+22);
 rim.bezierCurveTo(lipX+48,top+47,lipX+62,top+95,lipX+35,top+127);
 stroke(rim,'#9bfff1',18);stroke(rim,'#fffde6',7);
 for(let j=0;j<78;j++){
  const f=(rand(j)+t*.29)%1,u=lipX+54*f-28*f*f,v=top+18+116*f**1.45;
  oval(u+rand(j+8)*29,v-9*rand(j),rand(j+6)*15+2,rand(j+7)*11+3,j%3?'#e9fff7da':'#9af6e7bf');
 }
 spray(lipX,top+21,t,.86,39);
 if(barrel>.04){
  g.save();g.globalAlpha=barrel;
  const veil=new Path2D();veil.moveTo(lipX+34,top+102);
  veil.bezierCurveTo(lipX+73,top+189,lipX+44,y+6,lipX+199,418);
  veil.lineTo(lipX-19,417);veil.closePath();
  fill(veil,gradient(lipX-18,0,lipX+93,0,'#52ded93b','#65e8ddd7','#efffffc4'));
  for(let i=0;i<90;i++){
   const f=(t*1.4+rand(i+55))%1;
   oval(lipX+37+(rand(i)-.48)*f*105+51*f*f,top+105+f*193,3+f*6,7+f*17,'#e1fff797',-.27);
  }
  spray(lipX+128,413,t,1.35,76);g.restore();
 }
}
function surfer(x,y,tilt,air,t){
 g.save();g.translate(x,y);g.rotate(tilt);
 const board=new Path2D('M-84 -4 Q-54 1 36 -6 Q72 -10 88 -20 Q74 1 44 5 Q-54 17 -84 -4Z');
 fill(board,'#ffb341');stroke(board,'#633039',2.6);
 stroke(new Path2D('M-76 -3 Q-12 5 74 -12'),'#fff7da',4);
 fill(new Path2D('M-57 7 L-74 25 L-38 8Z'),'#df5840');
 const k=s.shock>.65?1:air?(held('dive')?0:s.angle>.18?2:4):s.depth>.52?4:s.vy>.38?0:3;
 g.translate(-7,-3);g.rotate(-.05+.048*sin(t*4));
 pic(art.pose,k*112,hero*128,112,128,-63,-135,121,138);
 g.restore();
}
function paint(){
 const t=reduced?0:now,w=s.w,d=s.distance;
 const barrel=mode==='intro'?.95:s.wiped?0:smooth((d-w.open+19)/18)*(1-smooth((d-w.close+5)/14));
 const x=mode==='intro'?675:409+35*sin(t*.78)+s.speed*2-55*barrel;
 const y=mode==='intro'?372:304+s.depth*107+sin(t*2)*6;
 const f=s.air?s.air/s.flight:0;
 sea(t);breaker(x,y,t,barrel);
 pic(art.bird,(reduced?0:Math.floor(t*8)%2)*152,0,152,160,737+sin(t)*65,147+sin(t*3)*12,75,79);
 if(!s.air) {
  oval(x,y+6,92,9,'#003c5385');
  spray(x-36,y-2,t,1+s.spray);
 }
 const drop=s.shock>.55?53*sin((1-s.shock)*7):0;
 surfer(x,y-(s.power?140:125)*4*f*(1-f)+drop,s.angle+.17*s.vy-.11-(s.air?.23*(1-f):0)+drop*.026,!!s.air,t);
 if(!s.air){
  oval(x-61,y+4,57,4,'#e6fff6ce');spray(x-68,y+4,t,.48,26);
  if(s.spray>0)spray(x+69,y,t,s.spray*1.6,92);
 }
 if(!active())return;
 rect(0,0,960,74,'#052434ed');
 text(w.name,33,32,23,'#fff3d4','left');text('VAGUE '+(s.i+1)+' / 3',33,57,16,'#9df4da','left');
 text(points+' pts',365,34,25,'#ffd978');text('SÉRIE ×'+chain,365,56,15,'#edffff');
 text(tubes+' tube'+(tubes===1?'':'s')+'  ·  '+figures+' figure'+(figures===1?'':'s'),568,33,18);
 text(Math.round(s.speed*3.6)+' km/h',568,56,16,'#a4f6db');
 rect(0,70,960,4,'#1c5162');rect(w.open/w.length*960,70,(w.close-w.open)/w.length*960,4,'#77f9e3');
 rect(0,70,d/w.length*960,4,'#ffce74');
 let msg='',color='#fff1ca',left='Plonger',right='Figure';
 if(mode==='wait'){
  msg='Appuie sur Ramer dans le vert';left='Ramer';right=s.power?'Houle douce':'Houle forte';
  rect(280,421,400,44,'#052432df');rect(301,438,358,10,'#718f97');
  const span=s.power?.118:.185;rect(301+358*(.66-span),434,716*span,18,'#44e3ad');
  text(s.power?'FORTE  × 1,5':'DOUCE',480,409,18);rect(297+358*s.needle,426,8,34,'#fff3cb');
 }else if(s.air){
  right='Tourner';left=s.grab>.22?'Grab ✓':'Saisir';
  const flat=cos(s.angle)>.6;
  msg=held('trick')?(s.angle>PI&&cos(s.angle+.58)>.48?'Relâche !':'Tourne…'):'Planche '+(flat?'à plat':'inclinée');
  color=flat?'#9bffe3':'#ffce7e';
  rect(334,446,292,15,'#062b3d');rect(443,446,74,15,'#59e8b3');
  rect(476+clamp(Math.atan2(sin(s.angle),cos(s.angle))/PI,-1,1)*139,440,8,27,'#fff2c7');
 }else if(!s.wiped&&d>=w.open-21&&d<w.close){
  left='Creuser';msg=d<w.open?'Tube  ·  Maintiens Creuser':s.depth>w.limit+(s.power?.055:0)?'Dans le tube  ·  Tiens !':'Plus bas !';
 }else if(d>=w.close&&d<w.length-5&&!s.shock){
  msg=held('dive')?'Relâche pour remonter':s.depth>.32?'Remonte…':!s.turn||now-s.turn>=2.8?'Plonge puis relâche':'Maintiens Figure pour tourner';
 }else if(d<w.open-21)msg='Plonge pour accélérer';
 if(s.until>now&&!s.air&&!(d>=w.open-13&&d<w.close&&!s.wiped))msg=s.toast;
 if(msg){
  g.font='800 22px system-ui';const width=g.measureText(msg).width+44;
  const top=s.air?386:88;rect(480-width/2,top,width,42,'#04263aec');text(msg,480,top+28,22,color);
 }
 for(const [id,title] of [['dive',left],['trick',right]]){
  const button=$('#'+id);if(button.textContent!==title)button.textContent=title;
 }
}
let nextDraw=0;
function frame(time){
 if(sound&&s)window.mietteAudio?.intensity(mode==='wait'?.05:s.air>0?1:s.distance>s.w.open&&s.distance<s.w.close?.83:.35);
 if(!active())return;
 const dt=last?min(.1,(time-last)/1000):0;last=time;
 const n=Math.ceil(dt*120);
 for(let i=0;i<n;i++)step(dt/n);
 if(time>=nextDraw-1){
   nextDraw=Math.max(nextDraw+1000/60,time+1000/60-1);
   paint();
  }
 if(active())raf=requestAnimationFrame(frame);
}

music();paint();
