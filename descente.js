'use strict';
// Isolated controls and audio. No campaign storage.
const [campaign,player=0,music]=location.hash.slice(1).split(',').map(v=>Number(v==='1'));
const companion=player?'Camille':'Clara';
const hoops=[-.42,.48,0];
const embeddedRide=!!window.frameElement;
const $=q=>document.querySelector(q),canvas=$('canvas'),g=canvas.getContext('2d',{alpha:false});
const art={};
for(const [id,file] of Object.entries({jungle:'coba-cover',peak:'nohoch-mul-vista',flora:'chichen-flore',riders:'turnarounds',bird:'chichen-personnages'})){
 const image=new Image();image.src=file+'.webp';art[id]=image;
}
const {sin,cos,abs,min,max,PI}=Math, clamp=(x,a,b)=>max(a,min(x,b));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const seed=i=>{const x=sin(i*79.754)*8241;return x-Math.floor(x)};
const finish=1320,gaps=[[320,351],[735,773],[1152,1195]];
const logs=[96,173,246,438,497,579,656,858,946,1003,1081,1266];
const cuts=[0,370,795,1210],areas=['La piste des ceibas','Les arches noyées','Le gouffre bleu','Nohoch Mul'];
const curve=z=>sin(z*.033-.7)*.78+.22*sin(z*.061);
const islands=z=>gaps.find(([a,b])=>z>=a&&z<b);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let s,mode='intro',sound=!!music,context,last=0;
const held=new Set(),pointers=new Map();
function reset(){
 s={z:0,x:0,dx:0,time:0,speed:19,ink:-100,mateX:.61,late:false,height:0,vy:0,glide:false,boost:0,
  rings:0,burst:0,landing:0,flow:0,toast:'',until:0,hits:0,combo:0,chain:0,feathers:0,cleared:0,buffer:0,impact:0,
  trail:Array.from({length:13},(_,i)=>[-.59,.52,-.47,.5,0,.62,-.52,.46,-.55,.55,-.56,.5,0][i])
    .flatMap((side,i)=>[0,1,2].map(j=>({x:side,z:32+i*100+j*9}))).filter(f=>!islands(f.z))};
}
reset();
function ping(hz,length=.16){
 if(!context||!sound)return;
 const t=context.currentTime,o=context.createOscillator(),a=context.createGain();
 o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*1.35,t+length);
 a.gain.setValueAtTime(.12,t);a.gain.exponentialRampToValueAtTime(.001,t+length);
 o.connect(a);a.connect(context.destination);o.start();o.stop(t+length);
}
function audio(){
 const track=$('#score');
 if(sound&&mode==='run'){
  try{context??=new (window.AudioContext||window.webkitAudioContext)();context.resume().catch(()=>{})}catch{}if(!window.mietteAudio?.ride(context,7)){track.volume=.4;track.play().catch(()=>{});}
 }else {track.pause();window.mietteAudio?.ride(context,-1)}
}
const leave=$('#leave');
leave.hidden=!embeddedRide;
leave.onclick=()=>{sound=false;audio();context?.close();window.frameElement.closest('dialog').close(campaign?'continue':'back')};
function exitLabel(){
 leave.textContent=campaign?'Nohoch Mul ›':'Carnet';
 leave.hidden=!embeddedRide||mode==='run';
}
exitLabel();
$('#music').textContent=sound?'Son on':'Son off';
$('#music').onclick=()=>{sound=!sound;$('#music').textContent=sound?'Son on':'Son off';audio()};
function clearInputs(){
 held.clear();pointers.clear();
 document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'));
}
let raf=0;
function show(next){
 cancelAnimationFrame(raf);
 mode=next;exitLabel();clearInputs();s.buffer=0;last=0;nextDraw=0;audio();
 $('.veil').hidden=next==='run';$('#pad').hidden=$('#pause').hidden=next!=='run';
 if(next==='run'){raf=requestAnimationFrame(frame);return}
 const paused=next==='pause',win=next==='win';
 $('#tag').textContent='COBÁ　/　'+Math.floor(s.z)+' M　·　'+s.time.toFixed(1).replace('.',',')+' S';
 $('h1').innerHTML=paused?'Pause':win?'La carte<br><em>est sauvée !</em>':'Rattrapé<br><em>par l’encre</em>';
 $('#info').textContent=paused?'Tourne avec les flèches. Maintiens Saut ou Espace au-dessus du vide. Vise le centre des anneaux.':s.rings+'/3 anneaux · '+s.feathers+' plumes · '+s.cleared+' gouffres franchis · '+s.hits+' chocs. '+(win?'Meilleure série de plumes ×'+s.chain+'.':'Trois plumes de suite déclenchent le turbo.');
 $('#go').textContent=paused?'Reprendre':'Refaire la descente';
}
function start(){document.activeElement?.blur();if(mode!=='pause')reset();show('run')}
$('#go').onclick=start;$('#pause').onclick=()=>show('pause');
function press(k){
 if(mode!=='run')return;
 if(k==='air'&&!held.has(k))s.buffer=.14;
 held.add(k);
}
for(const btn of document.querySelectorAll('[data-key]')){
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);pointers.set(e.pointerId,btn.dataset.key);press(btn.dataset.key);btn.classList.add('down')};
 btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=e=>{
  const k=pointers.get(e.pointerId);pointers.delete(e.pointerId);
  if(![...pointers.values()].includes(k)){held.delete(k);btn.classList.remove('down')}
 };
}
const keys={ArrowLeft:'left',ArrowRight:'right',KeyQ:'left',KeyD:'right',Space:'air',ArrowUp:'air'};
onkeydown=e=>{
 if(e.target instanceof HTMLButtonElement&&mode!=='run'&&['Space','Enter'].includes(e.code))return;
 if(keys[e.code]||['Escape','Enter'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='Escape'){if(mode==='run')show('pause');else if(mode==='pause')start();else if(embeddedRide)leave.click();return}
 if(mode!=='run'&&e.code==='Enter')start();else if(e.target instanceof HTMLButtonElement&&mode!=='run'&&['Space','Enter'].includes(e.code))return;
 if(keys[e.code])press(keys[e.code]);
};
onkeyup=e=>held.delete(keys[e.code]);
onblur=()=>{if(mode==='run')show('pause')};
document.onvisibilitychange=()=>{if(document.hidden)onblur()};
function notify(text,duration=.86){s.toast=text;s.until=s.time+duration}
function crash(fall){
 s.hits++;s.combo=0;s.boost=0;s.speed=fall?9:12;s.impact=.38;
 s.ink+=fall?45:9;ping(77,.4);notify(fall?companion+' te rattrape !':'Tronc ! Saute plus tôt');
}
function step(dt){
 if(mode!=='run')return;
 const prev=s.z,oldGap=islands(prev),steer=Number(held.has('right'))-Number(held.has('left'));
 s.time+=dt;s.ink+=(21.5+3*s.z/finish)*dt;
 s.mateX+=((.62*sin(s.z*.037+1.6))-s.mateX)*(1-Math.exp(-dt*5));
 for(const k of ['buffer','boost','impact','burst','landing'])s[k]=max(0,s[k]-dt);
 s.dx+=(steer*1.72-curve(s.z)*.73-s.dx)*(1-Math.exp(-dt*10));
 s.x=clamp(s.x+s.dx*dt,-1.05,1.05);
 const ground=s.height===0&&!oldGap;
 if(sound&&s.boost&&Math.floor(s.time*4)!==Math.floor((s.time-dt)*4))ping(Math.floor(4*s.time)%2?66:98,.09);
 const fast=ground&&curve(s.z)*s.x>.3&&abs(s.x)<.84;
 const target=ground&&abs(s.x)>.88?12:s.boost?32:fast?25:21;
 s.flow+=((s.boost?1:0)-s.flow)*(1-Math.exp(-dt*5));
 s.speed+=(target-s.speed)*(1-Math.exp(-dt*1.9));
 if(ground&&s.buffer){
  s.late=logs.some(z=>z>s.z&&z-s.z<s.speed*.38);
  s.vy=9;s.buffer=0;ping(330)
 }
 s.z=min(finish,s.z+s.speed*dt);
 const gap=islands(s.z);
 s.glide=held.has('air')&&s.vy<0&&s.height>.02;
 s.vy=max(s.glide?-1.08:-20,s.vy-dt*(s.glide?5:19));
 s.height=max(0,s.height+s.vy*dt);
 if(!s.height){s.vy=0;s.glide=false}
 for(const log of logs)if(prev<log&&s.z>=log){
  if(s.height<.56)crash(false);
  else{
   notify(s.late?'Saut rasant  ·  TURBO':'Franchi !');
   s.boost=max(s.boost,s.late?1.95:.68);ping(s.late?900:520);s.late=false
  }
 }
 // A warm updraft at the lip saves an early take-off if the map is open.
 if(gap&&!oldGap){
  if(held.has('air')){
   s.vy=max(s.vy,Math.sqrt(max(0,81-38*s.height)));s.glide=false;s.buffer=0;ping(415);
  }else if(s.height<.1){s.vy=5.8;ping(275)}
 }
 if(gap&&s.height===0&&!s.rescue){s.rescue=true;crash(true);s.vy=7}
 if(gap&&s.rescue)s.height=max(.4,s.height)
 if(gap){
  const mid=(gap[0]+gap[1])/2;
  if(prev<mid&&s.z>=mid&&s.height>.5&&!s.rescue&&abs(s.x-hoops[gaps.indexOf(gap)])<.36){
   s.rings++;s.burst=.85;s.boost=3.5;s.ink-=15;ping(990,.32);ping(660,.36);
  }
 }
 if(oldGap&&!gap){
  if(!s.rescue){s.cleared++;s.landing=.5;s.boost=max(s.boost,1.6);notify('Vol réussi  ·  TURBO',1.2);ping(840)}
  s.rescue=false;
 }
 for(const f of s.trail)if(prev<f.z&&s.z>=f.z){
  if(abs(s.x-f.x)<.29){
   f.taken=true;s.feathers++;s.combo++;s.chain=max(s.chain,s.combo);ping(540+75*(s.combo%4));
   if(s.combo%3===0){s.boost=max(s.boost,2.2);notify('Plumes ×'+s.combo+'  ·  TURBO',1.1)}
  }else s.combo=0;
 }
 if(s.ink>=s.z)show('lost');
 else if(s.z>=finish){show('win');ping(523,.5);ping(659,.65);ping(784,.8)}
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(points,c){g.fillStyle=c;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill()}
function line(x,y,a,b,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
function label(str,x,y,size,c='#fff6d8',align='center'){
 g.textAlign=align;g.font='800 '+size+'px system-ui';g.fillStyle=c;g.fillText(str,x,y)
}
function image(i,...args){if(i.complete&&i.naturalWidth)g.drawImage(i,...args)}
function project(x,d){
 const q=9/(9+d);
 const bend=curve(s.z+d*.38)*305*(1-q)**2*(1-Math.exp(-max(0,d)/38));
 return [480+bend+316*(x-s.x*.8)*q,153+278*q+q*14*(sin((s.z+d)/23)-sin(s.z/23)),q]
}
function ground(){
 const start=Math.floor(s.z/2)*2;
 const water=g.createLinearGradient(0,185,0,540);water.addColorStop(0,'#52d5bf');water.addColorStop(1,'#064359');rect(0,175,960,365,water);
 for(let i=0;i<60;i++){
  const y=188+seed(i)*350;
  rect(seed(i+295)*960+8*sin(i+s.time*3),y,seed(i+2)*61,1.8,'#bfffff75');
 }
 for(let z=start+144;z>=start-4;z-=2){
  const d=z-s.z;if(d< -5)continue;
  const [x,y,q]=project(0,d),[u,v,k]=project(0,d+2);
  const strip=(a,b,c)=>poly([[x+a*q,y+1],[x+b*q,y+1],[u+b*k,v],[u+a*k,v]],c);
  if(islands(z+1))continue;
  const bridge=z>370&&z<735;
  if(!bridge){rect(0,v,960,y-v+1,z%4?'#507143':'#547941');strip(-421,421,'#889845')}
  strip(-333,333,bridge?'#493134':'#975033');
  strip(-315,315,bridge?(z%4?'#ab7049':'#ba8658'):(z%4?'#d18b4e':'#d99356'));
  if(bridge){
   for(let j=0;j<7;j++){
    const a=seed(z*8+j)*490-270,base=y-(y-v)*seed(j+32);
    line(x+a*q,base,x+(a+20+seed(j+z)*65)*q,base,2*q,'#59322c65')
   }
   for(const a of [-255,255])oval(x+a*q,y-4*q,3*q,2*q,'#493739');
   line(x-316*q,y,x+316*q,y,3*q,'#64473a');
  }else{
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const a=side*(448+i*158+seed(z+i*35)*115);
     strip(a,a+side*58,i%2?'#b5ad5344':'#14372742');
    }
   }
   strip(-214,-119,'#f3bf784d');strip(119,214,'#f3bf784d');
   for(let j=0;j<6;j++){
    const a=seed(z*17+j)*570-285;
    strip(a,a+2+seed(z+j)*25,j%2?'#ffde9677':'#98533366');
   }
  }
  for(const a of [-1,1]){
   strip(a*295,a*310,'#ffec9f');
   if(bridge)strip(a*316,a*330,'#f5bb79');
  }
  if(gaps.some(([a])=>z>=a-12&&z<a)){
   strip(-303,303,'#b95227');
   for(const a of [-1,1])line(x+a*173*q,y,x,y-27*q,11*q,'#fff2b5');
  }
  if(z>=finish&&z<finish+6)for(let j=-10;j<10;j++)strip(j*31,(j+1)*31,(j+z/2)%2?'#152c32':'#fffad3');
 }
}
function forest(z,d){
 const bridge=z>370&&z<735;
 for(const side of [-1,1]){
  const [x,y,q]=project(side*(bridge?1.12:1.26+seed(z)*.42),d);
  if(bridge||islands(z)){
   if(!islands(z)){
    const [u,v,k]=project(side*1.12,d+5);
    line(x,y-58*q,u,v-58*k,5*q,'#f3cf83');
    line(x,y+18*q,x,y-77*q,16*q,'#5b3730');
    line(x,y-49*q,x,y-70*q,17*q,'#efc477');
   }
   if(z%30===0){
    const a=project(side*1.78,d);
    oval(a[0],y,140*q,19*q,'#cbfcd989');
    oval(a[0],y,118*q,15*q,'#143c40aa');
    image(art.flora,0,192,176,192,a[0]-124*q,y-265*q,248*q,270*q);
    image(art.flora,352,192,176,192,a[0]-94*q,y-183*q,188*q,180*q);
    if(bridge&&z%60===0){
     const u=project(0,d)[0];
     for(let j=0;j<6;j++){
      const left=u+(j*87)*side*q;
      const dip=(j+1)*(j+1)*1.5;
      line(left,y-(227+dip)*q,left+side*87*q,y-(227+dip+3*j)*q,3*q,'#66412e');
      poly([[left,y-(227+dip)*q],[left+side*68*q,y-(227+dip+j*3)*q],[left+side*38*q,y-(172+dip)*q]],['#db6645','#ffd063','#197a72'][j%3]);
     }
    }
   }
   continue;
  }
  const i=[0,7,1,7,4,0,7,1][Math.floor(seed(z*7+side)*8)];
  const h=(i===4?285:i===7?560:445)*(1+seed(z+side)*.46)*q;
  if(x+h*.5<0||x-h*.5>960)continue;
  oval(x,y,153*q,25*q,'#143c2f66');
  image(art.flora,i%4*176,i>=4?192:0,176,192,x-h*.46,y-h,h*.92,h);
  if(i===4)image(art.flora,352,192,176,192,x-h*.6,y-h*.51,h*.58,h*.55);
  const size=201*q;
  image(art.flora,seed(z*3+side)>.7?528:352,0,176,192,x-size*.5-side*35*q,y-size,size,size);
 }
}
function obstacle(z,d){
 const [x,y,q]=project(0,d);
 g.save();g.translate(x,y);g.scale(q,q);
 oval(0,0,320,18,'#38242366');
 line(-310,-25,310,-25,49,'#472d30');line(-310,-31,310,-31,32,'#995334');line(-310,-42,310,-42,7,'#ebac5e');
 for(const a of [-220,-110,0,110,220]){
  line(a-28,-17,a,-43,10,'#fff1c0');line(a,-43,a+28,-17,10,'#fff1c0')
 }
 g.restore()
}
function ribbon(x,y,q){
 g.save();g.translate(x,y);g.scale(q,q);
 oval(0,0,36,9,'#74433166');
 g.translate(0,-62+6*sin(6*s.time));g.rotate(.39);
 oval(0,0,34,49,'#ffee793b');
 poly([[-4,33],[-21,3],[-16,-25],[0,-40],[17,-26],[19,-5],[7,2],[17,0],[12,14],[-4,33]],'#884126');
 poly([[-3,25],[-15,0],[-11,-22],[0,-34],[13,-20],[14,-7],[2,4],[12,1]],'#ffdd4f');
 line(-6,37,2,-25,4,'#ffffc8');g.restore();
}
function rider(x,y,k,id,lean,pedal,glide){
 g.save();g.translate(x,y);g.scale(k,k);g.rotate(lean);
 g.lineCap='round';
 const c=id?'#ffbc47':'#79e5c4';
 oval(0,-23,10,26,'#1c1c2b');oval(0,-23,3,23,'#66616a');line(0,-28,0,-66,7,c);
 for(const a of [-1,1]){
  const knee=-40+a*pedal*9;
  line(a*9,-59,a*18,knee,14,'#273553');line(a*18,knee,a*19,knee+15,10,'#366591');
  line(a*20,knee+15,a*13,knee+15,7,'#fff4d8');
  line(a*8,-49,a*10,-19,3,c);
 }
 line(-33,-56,33,-56,5,'#272d30');
 image(art.riders,224,id*128,112,83,-64,-149,128,95);
 for(const d of [-1,1]){
  line(23*d,-76,29*d,-57,7,'#eb9b64');
  oval(29*d,-56,5,4,'#ffb67a')
 }
 rect(-6,-46,12,8,'#ff6348');
 if(glide){
  const flap=sin(s.time*6)*6;
  for(const a of [-1,1]){
   line(a*23,-72,a*138,-183+flap,2.4,'#f7d398');
   line(a*23,-72,a*40,-204,2.4,'#f6efe0');
   poly([[0,-218],[a*180,-169+flap],[a*60,-182],[0,-169]],'#f7df9a');
   poly([[0,-218],[a*60,-182],[0,-169]],'#c38e58');
   line(a*25,-204,a*132,-180+flap,5,'#b84d37');
   line(a*41,-200,a*73,-190,3,'#267467');
  }
 }
 g.restore()
}
// The bridge opens onto turquoise falls. The last stretch catches the sunset.
function panorama(){
 const mist=smooth((s.z-284)/75)*(1-smooth((s.z-747)/65));
 const dusk=smooth((s.z-760)/180);
 const haze=g.createLinearGradient(0,67,0,206);
 haze.addColorStop(0,dusk>.5?'#fe905533':'#ffeba500');
 haze.addColorStop(1,dusk>.5?'#ffbf74c4':mist>.5?'#94ffef99':'#ffe6a760');
 rect(0,67,960,139,haze);
 for(const side of [-1,1]){
  const shore=side===1?960:0;
  for(let i=0;i<13;i++){
   const h=32+seed(i+side)*79;
   const x=shore-side*(i*24-42+20*sin(s.z*.013));
   oval(x,185-h*.22,40,h*.38,'#204935');
   image(art.flora,528,192,176,192,x-h*.82,201-h*1.72,h*1.64,h*1.72);
   image(art.flora,352,192,176,192,x-45,135,90,77);
  }
  if(mist){
   g.save();g.globalAlpha=mist;
   const x=shore-side*(140+45*sin(s.z*.023));
   oval(x+side*54,117,84,21,'#385149');
   for(let j=0;j<26;j++){
    const u=x+side*j*4.5,top=111+6*seed(j);
    rect(u,top,5,215-top,j%4?'#75c4c6':'#c3eee8');
    oval(u,top,7,5,'#c7ffff');
    rect(u,top+((seed(j)*71+s.time*120)%72),4,18,'#ffffff8a');
    oval(u,207+sin(s.time*6+j)*6,19,10,'#e1fff984');
   }
   for(const a of [-1,1]){
    const edge=x+side*(52+a*74);
    image(art.flora,0,192,176,192,edge-60,73,120,133);
    image(art.flora,352,192,176,192,edge-58,136,116,82);
   }
   g.restore();
  }
 }
}
function gate(z,d){
 const [x,y,q]=project(0,d);
 g.save();g.translate(x,y);g.scale(q,q);
 const wet=z>370&&z<735;
 for(const a of [-1,1]){
  g.save();g.scale(a,1);
  for(let j=0;j<6;j++){
   const w=j===0||j===5?114:91;
   rect(381-w/2,-64*j-62,w,64,'#243838');
   rect(390-w/2,-64*j-60,w-12,56,wet?'#38706a':'#86684f');
   rect(390-w/2,-64*j-60,w-12,9,'#e3bf79');
   rect(363,-64*j-46,41,33,'#243e39');
   rect(374,-64*j-40,20,20,'#5b9982');
  }
  rect(230,-407,234,61,'#183b36');rect(257,-399,206,25,'#b38954');
  for(let i=0;i<7;i++){
   const u=245+i*31,h=28+seed(z+i)*89;
   line(u,-373,u+6*sin(i+s.time),-373+h,5,'#325936');
   oval(u,-368+h,10,19,'#769137');
  }
  g.restore();
 }
 rect(-335,-438,670,58,'#214840');rect(-335,-432,670,9,'#ebc577');
 for(let i=-6;i<=6;i++){
  const u=i*50;
  poly([[u-19,-402],[u,-419],[u+19,-402],[u,-386]],'#e4b75e')
 }
 oval(0,-401,54,54,'#113934');oval(0,-401,44,44,'#ffd678');oval(0,-401,33,33,'#158574');
 g.restore()
}
function hoop(side,d){
 const [x,y,q]=project(side,d);
 g.save();g.translate(x,y-137*q);g.scale(q,q);
 for(const [w,c] of [[34,'#ffd54844'],[14,'#dc7926'],[8,'#fff49b']]){
  g.beginPath();g.arc(0,0,112,0,2*PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6+(reduced?0:s.time);
  oval(112*cos(a),112*sin(a),6,6,'#fffde5')
 }
 g.restore()
}
function atmosphere(){
 const dusk=smooth((s.z-765)/125);
 g.save();
 if(dusk){
  g.globalAlpha=dusk*.26;rect(0,0,960,540,'#992546');g.globalAlpha=1;
 }
 const glow=g.createRadialGradient(710,99,3,710,99,410);
 glow.addColorStop(0,'#fffbc583');glow.addColorStop(1,'#ffb02b00');
 rect(280,0,680,510,glow);
 if(!reduced){
  for(let i=0;i<39;i++){
   const t=(seed(i)+s.z*.008)%1;
   const x=480+(i%2?1:-1)*(110+490*t)+sin(i+s.time)*24;
   const y=170+((seed(i+46)-.42)*570)*t;
   oval(x,y,3*t,2*t,dusk>.4?'#ffde74':'#ffef9a99')
  }
 }
 g.restore();
}
function effects(x,y){
 if(reduced)return;
 if(s.flow>.04){
  for(const a of [-1,1]){
   const w=17+15*s.flow;
   poly([[x+a*12,y-20],[x+a*w,y-17],[x+a*91-123*s.dx,y+197]],'#29ffda8a');
   line(x+a*17,y-18,x+a*80-100*s.dx,y+167,3,'#fffdb9b8');
  }
 }
 for(const v of [s.burst/.85,s.landing/.5])if(v){
  g.save();g.globalAlpha=v;
  for(let i=0;i<36;i++){
   const a=seed(i)*PI*2,r=35+220*(1-v)*seed(i+32);
   oval(x+cos(a)*r,y-40+sin(a)*r*.83,4,7,i%2?'#ffdd61':'#ffffe4')
  }
  g.restore()
 }
}

function render(){
 g.setTransform(1,0,0,1,0,0);
 rect(0,0,960,540,'#2d6360');
 if(mode==='intro'){
  image(art.jungle,0,0,960,540);return;
 }
 const shake=reduced?0:s.impact*12*sin(s.time*80);
 g.save();g.translate(480,270+shake);g.rotate(reduced?0:-.021*s.dx);const zoom=reduced?1.055:1.095-.044*s.flow+.027*s.landing*sin(12*s.landing)-.009*s.height;g.scale(zoom,zoom);g.translate(-480,-270);
 image(art.peak,-75+curve(s.z)*48,-74,1110,574);
 ground();
 panorama();
 const first=Math.floor(s.z/5)*5;
 for(let z=first+120;z>=first-5;z-=5){
  const d=z-s.z;
  if(d< -4)continue;
  forest(z,d);
  if(z%90===0&&z>0&&z<1290&&!islands(z)&&d>-2)gate(z,d);
  gaps.forEach(([a,b],i)=>{
   const mid=(a+b)/2;
   if(mid>=z&&mid<z+5&&mid>s.z)hoop(hoops[i],mid-s.z)
  });
  if(z===finish){
   const [x,y,q]=project(0,d);
   for(const a of [-1,1])rect(x+a*330*q-9*q,y-q*262,18*q,262*q,'#653732');
   rect(x-344*q,y-263*q,688*q,65*q,'#13544c');label('NOHOCH MUL',x,y-q*216,41*q);
  }
  for(const log of logs)if(log>=z&&log<z+5&&log>s.z-1)obstacle(log,log-s.z);
  for(const f of s.trail)if(f.z>=z&&f.z<z+5&&f.z>=s.z&&!f.taken)ribbon(...project(f.x,f.z-s.z));
 }
 atmosphere();
 const targetGap=gaps.find(([a,b])=>s.z<a+(b-a)*.5&&a-s.z<42);
 const m=targetGap?{x:hoops[gaps.indexOf(targetGap)]}:s.trail.find(f=>f.z>s.z+4);
 const bx=480+(m?m.x:0)*243+sin(s.time*2)*22;
 image(art.bird,(reduced?0:Math.floor(s.time*8)%2)*152,0,152,160,bx-38,126+8*sin(s.time*3),76,80);
 const [x,y]=project(0,0),jump=s.height*42;
 const mate=project(s.mateX,6+sin(s.time*1.6));
 const air=islands(s.z+6);
 const hop=logs.reduce((h,z)=>max(h,63*max(0,1-((s.z+6-z)/9)**2)),0);
 rider(mate[0],mate[1]-(air?65:hop),mate[2]*.86,1-player,-.13*curve(s.z),sin(s.z*1.16),air);
 oval(x,y,41,12,'#19263765');
 if(!s.height&&!reduced)for(let i=0;i<22;i++){
  const p=(s.z*.08+seed(i*13))%1;
  oval(x+(seed(i+28)-.5)*127*p-s.dx*p*28,y+p*88,2+p*7,2+p*4,s.boost?'#ffedacb8':'#fbe8b588')
 }
 effects(x,y-jump);
 rider(x,y-jump,1.17-.09*s.height,player,s.dx*.116+(!reduced&&s.glide?.12*sin(5*s.time):0),s.height?0:sin(s.z*1.12),s.glide);
 if(s.boost&&!reduced)for(let i=0;i<26;i++){
  const a=seed(i)*6.28,r=.68+.41*((s.time*1.82+seed(i+65))%1);
  line(480+cos(a)*r*620,188+sin(a)*r*420,480+cos(a)*(r+.18)*620,188+sin(a)*(r+.18)*420,2,'#fff2bb92')
 }
 g.restore();
 const lead=s.z-s.ink;
 const pressure=clamp(1-lead/140,0,1);
 for(let i=0;i<40;i++){
  const h=(16+pressure*100)*(.46+seed(i)*.45+.2*sin(i+4*s.time));
  oval(i*25,548,30,h,'#442047d9');
 }
 const area=cuts.filter(z=>z<=s.z).length-1;
 rect(0,0,960,78,'#0c1e28d9');rect(0,74,960,4,'#ce6387');rect(0,74,s.z/finish*960,4,'#ffe49e');
 label(areas[area],38,33,23,'#fff8df','left');
 label(Math.ceil(finish-s.z)+' m  ·  '+Math.round(s.speed*3.6)+' km/h',38,59,18,'#a8e7cb','left');
 label('ENCRE À '+Math.max(0,Math.round(lead))+' m',474,34,21,lead<65?'#ff937e':'#ffc4c6');
 label(s.feathers+' PLUMES  ·  ×'+s.combo,474,59,16,'#ffe496');
 for(let i=0;i<3;i++){
  const cx=619+i*28;
  oval(cx,39,11,11,i<s.rings?'#ffd36d':'#7c938d');
  oval(cx,39,7,7,'#102e32');
  if(i<s.rings)oval(cx,39,4,4,'#fff6b8');
 }
 const pit=gaps.find(([a,b])=>b>s.z&&a-s.z<1.6*s.speed);
 const launch=pit&&pit[0]-s.z<s.speed*.57;
 const obstacleNear=logs.find(z=>z>s.z&&z-s.z<1.38*s.speed);
 const msg=s.rescue?companion+' te rattrape !':s.burst?'Anneau !  +15 m':pit?(!launch?'Cénote devant':s.glide?'Plane !':'Maintiens le saut !'):obstacleNear&&!s.height?(obstacleNear-s.z<s.speed*.83?'SAUTE !':'Tronc devant'):s.until>s.time?s.toast:abs(s.x)>.88?'Reviens sur la piste':s.boost?'TURBO':null;
 if(msg){
  g.font='800 23px system-ui';const w=g.measureText(msg).width+44;
  rect(480-w/2,88,w,40,'#10252af2');label(msg,480,116,23,'#ffe79d')
 }
 const prompt=s.glide?'VOL':launch?'PLANER':'SAUT';
 if($('#jump').textContent!==prompt)$('#jump').textContent=prompt;
}
// Preserve smooth steering when Safari delivers coalesced frames.
let nextDraw=0;
function frame(now){
 if(sound&&s)window.mietteAudio?.intensity(s.boost?1:(s.speed-10)/26);
 const elapsed=last?min(.1,(now-last)/1000):0;last=now;
 if(mode==='run'){
  const n=Math.ceil(elapsed*120);
  for(let i=0;i<n;i++)step(elapsed/n);
  if(now>=nextDraw-1){
   nextDraw=Math.max(nextDraw+1000/60,now+1000/60-1);
   render()
  }
 }
 if(mode==='run')raf=requestAnimationFrame(frame);
}

art.jungle.onload=()=>{if(mode==='intro')render()};render();
