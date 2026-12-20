'use strict';
// This excursion owns only transient state. It cannot change a campaign checkpoint.
const $=q=>document.querySelector(q),g=$('canvas').getContext('2d',{alpha:false});
const [choice,audioFlag,entry]=location.hash.slice(1).split(',');
let hero=Number(choice==='1'),sound=audioFlag==='1',audio,raf=0,mode='intro',last=0;
const {sin,cos,PI,min,max,abs}=Math,clamp=(v,l=0,h=1)=>max(l,min(h,v));
const ease=t=>clamp(t)**2*(3-2*clamp(t)),seed=i=>(sin(75*i+93)*1e4%1+1)%1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const art={},inputs=new Map(),held=k=>[...inputs.values()].includes(k);
const routes=[
 {name:'Le marché',speed:260,roofs:[[-400,540,335],[670,1060,335]],steps:'aba',height:280,span:920},
 {name:'Les arcades',speed:284,roofs:[[-400,455,335],[584,924,309],[1080,1440,335]],steps:'baab',height:345,span:1110},
 {name:'Le grand clocher',speed:303,roofs:[[-400,498,335],[658,965,315],[1135,1460,297],[1630,1940,335]],steps:'abbab',height:410,span:1290}
];
let s,total;
function stage(i){
 const route=routes[i],wall=route.roofs.at(-1)[1],top=335-route.height;
 const start=wall+315,end=start+route.span,finish=end+770;
 s={i,route,wall,top,start,end,finish,platforms:[...route.roofs,[wall, start+28,top],[end+325,finish+600,335]],
  x:70,y:335,v:route.speed,vy:0,cam:-175,cy:0,time:0,state:'run',safe:[70,335],
  step:0,transition:null,ledge:null,buffer:0,grip:0,spin:0,flipped:false,boost:0,
  notice:'',until:0,land:0,tries:0,claimed:new Set()};
}
function reset(){total={score:0,falls:0,saltos:0,lines:0,combo:0,best:0,time:0};stage(0)}
reset();
for(const [id,file] of Object.entries({sky:'valladolid-vista',run:'course-six-poses',air:'saut-profil',back:'saut-face-dos',bird:'chichen-personnages'})){
 const image=new Image();art[id]=image;image.onload=()=>paint();image.src=file+'.webp';
}
function music(){
 const song=$('#score');
 if(sound&&mode==='play'){
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}
  if(!window.mietteAudio?.ride(audio,0)){song.volume=.38;song.play().catch(()=>{});}
 }else {song.pause();window.mietteAudio?.ride(audio,-1)}
 $('#music').textContent=sound?'♪ Son':'Son off';
}
function tone(hz,len=.16){
 if(!audio||!sound)return;
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();
 o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*1.35,t+len);
 v.gain.setValueAtTime(.13,t);v.gain.exponentialRampToValueAtTime(.001,t+len);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(t+len);
}
function clear(){
 inputs.clear();s.buffer=s.grip=0;
 for(const k of ['a','b'])$('#'+k).classList.remove('down');
}
function show(next){
 cancelAnimationFrame(raf);clear();mode=next;last=0;nextDraw=0;music();
 const playing=mode==='play';
 $('#veil').hidden=playing;$('#pad').hidden=$('#pause').hidden=!playing;
 $('#leave').hidden=playing||!window.frameElement;
 $('#leave').textContent=entry==='win'&&mode==='win'?'Vers Zací':entry==='chapters'?'Carnet':entry==='menu'?'Accueil':'Retour';
 if(playing){paint();raf=requestAnimationFrame(frame);return}
 const won=mode==='win';
 $('#tag').textContent='VALLADOLID   /   '+total.score+' PTS';
 $('h1').innerHTML=won?'La place<br><em>de Zací</em>':'Une halte';
 $('#info').textContent=won?total.lines+' tyroliennes · '+total.saltos+' saltos · '+total.falls+' chutes. Meilleure série ×'+total.best+' en '+total.time.toFixed(1).replace('.',',')+' s.':'A ou Espace pour sauter et faire un salto. B ou E pour saisir. Sur le mur, vise la prise indiquée. Sur le câble, saute dans la zone dorée.';
 $('#go').textContent=won?'Rejouer':'Reprendre';
}
$('#go').onclick=()=>{document.activeElement?.blur();if(mode==='win')reset();show('play')};
$('#leave').onclick=()=>{sound=false;music();audio?.close();window.frameElement?.closest('dialog')?.close(mode==='win'?'cenote':'back')};
$('#leave').hidden=!window.frameElement;
$('#leave').textContent=entry==='menu'?'Accueil':entry==='chapters'?'Carnet':'Retour';
$('#music').onclick=()=>{sound=!sound;music()};
function pause(){if(mode==='play')show('pause')}
$('#pause').onclick=pause;window.onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
function note(t,d=.85){s.notice=t;s.until=s.time+d}
function award(id,value,title){
 if(s.claimed.has(id))return;
 s.claimed.add(id);total.best=max(total.best,++total.combo);
 const n=value*min(total.combo,5);total.score+=n;note(title+'   +'+n);tone(475+min(8,total.combo)*64);
}
function checkpoint(x,y){s.safe=[x,y]}
function fall(){
 total.falls++;total.combo=0;s.tries++;s.state='fall';s.vy=160;s.land=0;clear();tone(105,.35);
}
function recover(){
 [s.x,s.y]=s.safe;s.state='run';s.v=s.route.speed;s.vy=s.spin=0;s.flipped=false;
 s.cam=s.x-235;s.cy=s.y-335;s.transition=null;clear();note('Retour au fanion',.5);
}
function gripPoint(j){
 const n=s.route.steps.length;
 return [s.wall+(j===0?-14:j===n?60:s.route.steps[j-1]==='a'?128:33),335-(335-s.top)*j/n-(j===0?8:0)];
}
function climb(key){
 if(s.transition)return;
 if(s.route.steps[s.step]!==key){
  total.combo=0;tone(150);note('Vise la prise éclairée',.5);return;
 }
 s.transition={from:[s.x,s.y],to:gripPoint(s.step+1),t:0};tone(385+s.step*55);
}
function wire(x){
 const r=clamp((x-s.start)/(s.end-s.start));
 return s.top-87+(262-s.top)*r+33*sin(PI*r);
}
function detach(){
 const perfect=s.end-s.x<=172;
 s.state='air';s.v=perfect?409:350;s.vy=-409;s.flipped=false;s.spin=0;

 if(perfect)award('release',180,'Envol parfait');
 tone(450);
}
function press(id,k){
 if(mode!=='play'||inputs.has(id))return;
 inputs.set(id,k);$('#'+k).classList.add('down');
 if(s.state==='climb'){climb(k);return}
 if(s.state==='hang'&&k==='a'){s.state='vault';s.ledge.t=0;tone(490);return}
 if(k==='b'){s.grip=.32;return}
 if(s.state==='zip'){detach();return}
 if(s.state==='air'&&!s.flipped&&s.vy<100){
  s.flipped=true;s.spin=.5;tone(640);return;
 }
 s.buffer=.16;
}
function release(id){
 const k=inputs.get(id);inputs.delete(id);if(k&&!held(k))$('#'+k).classList.remove('down');
}
for(const k of ['a','b']){
 const b=$('#'+k);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,k)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId);
}
const keys={Space:'a',KeyA:'a',ArrowUp:'a',KeyB:'b',KeyE:'b',ArrowRight:'b'};
window.onkeydown=e=>{
 if(e.repeat)return;
 if(e.code==='Escape'){e.preventDefault();if(mode==='pause')$('#go').click();else pause();return}
 if(mode!=='play'){if(e.code==='Enter'&&e.target===document.body)$('#go').click();return}
 if(keys[e.code]){e.preventDefault();press(e.code,keys[e.code])}
};
window.onkeyup=e=>release(e.code);
function land(y,bounce){
 if(s.flipped&&s.spin<.09){
  const key='flip'+(bounce?'net':s.platforms.findIndex(([a,b])=>s.x>=a&&s.x<=b));
  if(!s.claimed.has(key)){total.saltos++;award(key,140,'Salto')}
 }
 s.y=y;s.spin=0;s.flipped=false;s.land=.18;
 if(bounce){
  s.v=346;s.vy=-629;s.state='air';award('net',125,'Rebond');tone(737);
 }else{
  s.vy=0;s.state='run';s.v=s.route.speed;
  const roof=s.platforms.find(([a,b,h])=>s.x>=a&&s.x<=b&&h===y);
  if(roof&&roof[0]>0&&roof[0]<s.wall&&roof[0]>s.safe[0])checkpoint(roof[0]+22,y);
 }
}
function step(dt){
 if(mode!=='play')return;
 total.time+=dt;s.time+=dt;
 for(const k of ['buffer','grip','spin','land'])s[k]=max(0,s[k]-dt);
 const old=s.y,prev=s.x;
 if(s.state==='fall'){
  s.vy+=1340*dt;s.y+=s.vy*dt;
  if(s.y-s.cy>650)recover();
  return;
 }
 if(s.state==='vault'){
  const l=s.ledge;l.t+=dt*2.35;const f=ease(l.t);
  s.x=l.x-18+58*f;s.y=l.y+63*(1-f)-36*sin(f*PI);
  if(l.t>=1){land(l.y,false);award('ledge'+l.x,80,'Rétablissement')}
 }else if(s.state==='hang'){
  s.y=s.ledge.y+63+sin(s.time*5)*2;
 }else if(s.state==='climb'){
  if(s.transition){
   const t=s.transition;t.t+=dt*3.1;
   const p=ease(t.t);s.x=t.from[0]+(t.to[0]-t.from[0])*p;
   s.y=t.from[1]+(t.to[1]-t.from[1])*p-23*sin(PI*p);
   if(t.t>=1){
    s.transition=null;s.step++;
    if(s.step===s.route.steps.length){
     s.state='run';checkpoint(s.x,s.y);s.v=s.route.speed;award('tower',200,'Sommet');
    }
   }
  }
 }else if(s.state==='zip'){
  s.v=min(590,s.v+185*dt);s.x+=s.v*dt;s.y=wire(s.x)+85;
  if(s.x>=s.end){s.state='air';s.v=331;s.vy=65;s.spin=0;s.flipped=false}
 }else{
  const roof=s.platforms.find(([a,b,h])=>s.x>=a&&s.x<=b&&s.y===h);
  if(s.state==='run'&&s.buffer&&roof&&s.x<s.wall-60){
   s.state='air';s.buffer=0;s.vy=-562;s.flipped=false;tone(374);
  }
  s.x+=dt*s.v;
  if(s.x>=s.wall-15&&prev<s.wall-15){
   s.x=s.wall-15;s.y=335;s.state='wall';s.v=0;
  }
  if(s.state==='wall'&&(held('b')||s.grip)){
   s.state='climb';s.step=0;s.grip=0;tone(415);
  }else if(s.state==='run'&&s.x>=s.start&&prev<s.start&&(held('b')||s.grip)){
   s.state='zip';s.v=305;s.grip=0;s.y=wire(s.x)+85;
   if(!s.claimed.has('cable')){total.lines++;award('cable',130,'Tyrolienne')}
  }else if(s.state==='run'&&(!roof||s.x>roof[1])){
   s.state='air';s.vy=0;
  }
  if(s.state==='air'){
   s.vy+=1320*dt;s.y+=s.vy*dt;
   if(s.vy>0){
    for(const [a,b,y] of s.platforms)if(old<=y&&s.y>=y&&s.x>=a&&s.x<=b){land(y,false);break}
    if(old<=377&&s.y>=377&&s.x>s.end+35&&s.x<s.end+348)land(377,true);
    // A short jump can still be caught by hand as the runner crosses the lip.
    if(s.state==='air'&&(held('b')||s.grip)){
     const ledge=s.route.roofs.find(([a,,y])=>s.x>=a-33&&s.x<a&&s.y>y&&s.y<y+91);
     if(ledge){
      s.ledge={x:ledge[0],y:ledge[2]};s.state='hang';s.spin=0;s.flipped=false;
      s.x=ledge[0]-18;s.y=ledge[2]+63;s.vy=0;tone(288);
     }
    }
    if(s.y>440)fall();
   }
  }
 }
 if(s.x>=s.finish){
  award('end',200,'Quartier franchi');
  if(s.i===2){show('win');return}
  stage(s.i+1);clear();return;
 }
 // Follow the climbs, but let the jumps play out against a stable skyline.
 const target=s.state==='climb'||s.state==='zip'?s.y-333:s.x>=s.wall&&s.x<s.start?s.top-335:0;
 s.cam+=(s.x-236-s.cam)*(1-Math.exp(-dt*10));
 s.cy+=(target-s.cy)*(1-Math.exp(-dt*6));
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(x,y,w,h,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fill()}
function line(x,y,a,b,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function poly(c,...pts){g.fillStyle=c;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fill()}
function pic(img,...v){if(img?.complete&&img.naturalWidth)g.drawImage(img,...v)}
function label(str,x,y,size,color='#ffeed6',align='center'){
 g.textAlign=align;g.fillStyle=color;g.font='800 '+size+'px system-ui';g.fillText(str,x,y);
}
function badge(x,y,str,active){
 oval(x,y,active?23:18,active?23:18,active?'#ffe9a7':'#361f39');
 oval(x,y,active?20:16,active?20:16,str==='a'?'#ffbf57':'#7deac3');
 label(str.toUpperCase(),x,y+7,20,'#251935');
}
function bunting(x,y,w,t){
 const p=u=>y+sin(PI*u)*36;
 for(let j=0;j<14;j++){
  const a=j/14,b=(j+1)/14,m=(a+b)*.5;
  line(x+a*w,p(a),x+b*w,p(b),2,'#633649');
  const v=sin(t*3+j)*5;
  poly(['#dd4566','#eb9d32','#177971','#f4e3a8'][j%4],[x+a*w,p(a)],[x+b*w-5,p(b)],[x+m*w+v,p(m)+31]);
 }
}
function flag(x,y){
 line(x,y,x,y-94,5,'#613a43');
 poly('#ec5760',[x,y-92],[x+56,y-81],[x+38,y-69],[x+57,y-57],[x,y-60]);
 oval(x+17,y-75,8,8,'#ffec93');
}
function roof(a,b,y,i){
 if(b<s.cam-10||a>s.cam+980)return;
 const w=b-a;
 const paint=['#d76740','#0d827c','#df9c44','#ad4952','#58708b'][(i+s.i)%5];
 rect(a,y,w,850,paint);rect(a+8,y+28,w-16,720,'#391e3944');
 for(let x=a+35;x<b-52;x+=95){
  if(x<s.cam-80||x>s.cam+960)continue;
  for(let j=0;j<3;j++){
   const h=y+112+j*154;
   oval(x+20,h,30,39,'#ffe0a6');rect(x-10,h,60,74,'#ffe0a6');
   oval(x+20,h,23,31,'#41233d');rect(x-3,h,46,68,'#48273a');
   rect(x+2,h-5,36,71,'#bd6350');rect(x+5,h,30,66,'#ffbe61');
   for(let l=0;l<4;l++)rect(x+6+l*9,h,3,66,'#632d3c');
   rect(x-17,h+70,74,7,'#ffc980');rect(x-13,h+77,68,6,'#562b44');
  }
 }
 if(i!==3)for(let x=a+76;x<b-40;x+=174){
  const z=y+172;
  rect(x-44,z,86,17,'#7e3834');
  for(let j=0;j<20;j++){
   const u=x-44+seed(j+21)*88;
   oval(u,z-7+sin(j)*8,9,7,j%2?'#09695b':'#49823d');
   if(j%3)oval(u,z-15+sin(j)*8,5,5,j%2?'#ff697d':'#ffd051');
  }
 }
 rect(a-7,y+16,w+14,12,'#713140');rect(a-10,y+6,w+20,11,'#ffca73');
 for(let x=a;x<b;x+=23){
  rect(x,y,min(22,b-x),10,'#b63c33');oval(x+9,y+3,10,6,'#eb7040');
  line(x,y+1,x+12,y+1,2,'#ffcb73');
 }
 if(a>0&&a<s.wall)flag(a+23,y);
 if(b<s.wall&&mode!=='intro'){
  rect(b-102,y-4,106,7,'#fff075');
  for(let j=0;j<3;j++){
   const x=b-86+j*28;
   line(x,y-37,x+11,y-26,5,'#fff3b7');line(x+11,y-26,x,y-15,5,'#fff3b7');
  }
 }
}
function tower(){
 const a=s.wall,y=s.top;
 if(a>s.cam+990||s.start<s.cam-70)return;
 roof(a,s.start+28,y,3);
 rect(a,y+19,190,335-y+10,'#ac5841');
 for(let i=0;i<9;i++){
  const z=y+24+i*49;rect(a+3,z,188,4,'#c87c50');rect(a+(i%2?54:120),z,4,50,'#c87c50');
 }
 for(let i=0;i<=s.route.steps.length;i++){
  const [u,v]=gripPoint(i);
  if(!i)continue;
  const active=s.step+1===i&&s.state==='climb';
  rect(u-26,v-2,54,10,active?'#fff5b0':'#fac780');
  rect(u-22,v+8,46,8,'#643449');
  if(i>s.step)badge(u,v-27,s.route.steps[i-1],active);
 }
 // Bell arch and ceramic cupola.
 const x=a+219;
 oval(x,y-169,68,72,'#e88648');oval(x,y-178,57,61,'#008779');
 rect(x-62,y-173,124,165,'#e79852');
 oval(x,y-109,41,46,'#442738');rect(x-41,y-109,82,91,'#442738');
 rect(x-70,y-177,140,12,'#ffda88');rect(x-74,y-164,148,5,'#8e443a');
 line(x,y-238,x,y-266,5,'#703341');line(x-13,y-256,x+13,y-256,4,'#703341');
 line(x,y-153,x,y-124,4,'#ffc275');oval(x,y-100,24,31,'#c5762e');
 rect(x-31,y-88,62,11,'#ffc75e');oval(x,y-73,7,7,'#fee291');
 flag(a+33,y);
}
function cable(){
 if(s.start>s.cam+1010||s.end<s.cam-80)return;
 for(const x of [s.start,s.end]){
  const y=wire(x);
  rect(x-9,y-22,18,110,'#593444');rect(x-5,y-20,6,109,'#d58b41');
  for(let i=0;i<3;i++)rect(x-12,y+6*i,24,4,'#f3c987');
 }
 for(let x=s.start;x<s.end;x+=16){
  const u=min(x+16,s.end);
  line(x,wire(x),u,wire(u),7,'#291d37');line(x,wire(x)-1,u,wire(u)-1,3,x>s.end-172?'#ffce42':'#e7b77d');
 }
 badge(s.start,wire(s.start)-31,'b',s.x<s.start);
 badge(s.end-114,wire(s.end-114)-36,'a',s.state==='zip');
 // A timber support ties the far end of the line to the market stalls.
 rect(s.end-9,wire(s.end)+74,18,360,'#643346');
 line(s.end,355,s.end+54,411,10,'#7c3d38');
 rect(s.end-14,wire(s.end)+81,28,8,'#ffc677');
 const a=s.end+33;
 for(let j=0;j<13;j++){
  rect(a+j*24,377,24,34,j%2?'#f65050':'#ffe6a9');
  oval(a+12+j*24,411,12,10,j%2?'#d9444a':'#ffeea8');
 }
 rect(a,374,312,6,'#fff0b5');
 for(const u of [a+6,a+298])rect(u,418,10,125,'#613347');
}
function drawHero(x,y,t,stageState){
 const onWire=stageState==='zip',wall=['wall','climb'].includes(stageState),air=stageState==='air'||stageState==='fall';
 g.save();g.translate(x,y);
 if(!onWire&&!air&&!wall)oval(0,0,37,8,'#47223379');
 if(onWire){
  oval(0,-85,11,11,'#341d39');oval(0,-85,6,6,'#ffc86a');
  line(-4,-79,-27,-57,5,'#532c36');line(6,-77,23,-60,5,'#532c36');
  line(-29,-56,26,-60,5,'#ffd267');
  g.rotate(.12+.1*sin(t*4));
  pic(art.back,112,hero*256,112,128,-63,-91,86,98);
 }else if(stageState==='hang'||stageState==='vault'){
  pic(art.back,112,hero*256,112,128,-41,-81,82,94);
 }else if(wall){
  const col=s.transition?1:0;
  pic(art.back,col*112,(hero*2+1)*128,112,128,-44,-96,84,96);
 }else if(air){
  const k=s.spin?2:s.vy<-170?1:s.vy>220?4:3;
  g.translate(0,-45);
  if(s.spin&&!reduced)g.rotate(2*PI*ease(1-s.spin/.50));
  pic(art.air,k*112,hero*128,112,128,-42,-51,84,96);
 }else{
  const k=Math.floor(t*13)%6;
  g.scale(1,1-.16*s.land/.18);
  pic(art.run,k*112,hero*128,112,128,-42,-94,84,96);
 }
 g.restore();
}
function scene(){
 const t=reduced?0:s.time;
 rect(0,0,960,540,'#ca845d');
 pic(art.sky,-40-s.x*.079,-42-s.cy*.11,1370,660);
 rect(0,0,960,540,['#f8aa3811','#103b7540','#a532524d'][s.i]);
 if(mode==='intro'){
  roof(0,965,424,1);bunting(402,105,562,t);
  drawHero(656,424,t,'run');pic(art.bird,0,0,152,160,745,220,112,118);return;
 }
 g.save();g.translate(-s.cam,-s.cy);
 for(let i=0;i<9;i++)bunting(i*585,170+(i%3)*53,588,t);
 s.platforms.forEach(([a,b,y],i)=>{if(a!==s.wall)roof(a,b,y,i)});
 tower();cable();flag(s.finish,335);
 if(!reduced&&['air','zip'].includes(s.state)){
  for(let j=0;j<16;j++){
   const p=(s.time*1.78+seed(j))%1;
   const x=s.x-p*164-21,y=s.y-38+(seed(j+16)-.5)*83;
   line(x,y,x+14*p,y,2,'#ffedab9e');
  }
 }
 drawHero(s.x,s.y,t,s.state);
 const birdX=s.x+173+14*sin(t*2),birdY=s.y-142+11*sin(t*4);
 pic(art.bird,(reduced?0:Math.floor(t*9)%2)*152,0,152,160,birdX,clamp(birdY,s.cy+102,s.cy+308),67,71);
 g.restore();
 if(s.i>0&&s.time<.38&&!reduced)rect(0,0,960,540,'rgba(61,28,48,'+(.82*(1-s.time/.38))+')');
}
function cue(){
 const d=s.end-s.x;
 if(s.state==='fall')return 'Raté ! Retour au fanion';
 if(s.state==='hang')return 'A  ·  Hisse-toi !';
 if(s.state==='vault')return 'Sur la corniche !';
 if(s.state==='air'&&s.vy>50&&s.x<s.wall&&s.route.roofs.some(([a])=>s.x<a&&a-s.x<154))return 'B  ·  Rattrapage';
 if(s.state==='climb')return s.transition?'Grimpe !':'Prise '+s.route.steps[s.step].toUpperCase()+'  ·  '+(s.step+1)+' / '+s.route.steps.length;
 if(s.state==='wall')return 'B  ·  Agrippe le mur';
 if(s.state==='zip')return d<172?'A  ·  Lâche !':d<495?'Saute dans la zone dorée':'Tyrolienne  ·  '+Math.round(s.v*.12)+' km/h';
 if(s.state==='air'&&!s.flipped&&s.vy<100)return 'A  ·  Salto';
 if(s.state==='run'){
  if(s.x>=s.wall&&s.x<s.start+20)return 'Maintiens B  ·  Tyrolienne';
  if(s.x<s.wall&&s.wall-s.x<193)return 'B  ·  Agrippe le mur';
  const roof=s.platforms.find(([a,b])=>s.x>=a&&s.x<=b);
  if(roof&&roof[1]<s.wall){
   const gap=roof[1]-s.x;
   if(gap<75)return 'A  ·  Saute !';
   if(gap<277)return 'Saute au bord du toit';
  }
 }
 return s.time<s.until?s.notice:'';
}
function paint(){
 scene();if(mode!=='play')return;
 rect(0,0,960,74,'#22192eea');rect(0,70,960,4,'#815454');rect(0,70,960*(s.i+s.x/s.finish)/3,4,'#ffcb63');
 label(s.route.name,27,32,24,'#ffefcb','left');
 label('VALLADOLID   '+(s.i+1)+' / 3',27,55,15,'#a0f4dc','left');
 label(total.score+' pts',353,34,25,'#ffcf6e');label('SÉRIE ×'+total.combo,353,56,15);
 label(total.lines+' / 3 câbles',562,32,18);label(total.saltos+(total.saltos===1?' salto':' saltos'),562,55,16,'#a0f4dc');
 const msg=cue();
 if(msg){
  g.font='800 22px system-ui';const w=g.measureText(msg).width+44;
  rect(480-w/2,85,w,40,'#251b34eb');label(msg,480,112,22,'#fff3bd');
 }
 for(const k of ['a','b']){
  const name=s.state==='hang'&&k==='a'?'Hisser':s.state==='climb'?'Prise':k==='b'?'Saisir':s.state==='zip'?'Lâcher':s.state==='air'?'Salto':'Saut';
  const title=k.toUpperCase()+' · '+name;
  if($('#'+k).textContent!==title)$('#'+k).textContent=title;
 }
}
let nextDraw=0;
function frame(time){
 if(sound&&s)window.mietteAudio?.intensity(s.state==='zip'?1:s.state==='air'?.77:s.state==='climb'?.24:.42+total.combo*.055);
 if(mode!=='play')return;
 const dt=last?min(.1,(time-last)/1000):0;last=time;
 const n=Math.ceil(dt*120);
 for(let j=0;j<n;j++)step(dt/n);
 if(time>=nextDraw-1){
   nextDraw=Math.max(nextDraw+1000/60,time+1000/60-1);
   paint();
  }if(mode==='play')raf=requestAnimationFrame(frame);
}
music();paint();
