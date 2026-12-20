'use strict';
// Each tableau is drawn independently of the 120 Hz game clock.
window.mietteArrival=(()=>{
 const scenes={
  1:['Cénote Zací','zaci-vista','Clara','Là, sous l’eau… le plan de Miette !','#80f4ec',293.66,1],
  2:['Chichén Itzá','chichen-aube','Le Collectionneur','Un dernier éclair, et cette aube est à moi.','#ffd48b',174.61,2],
  3:['Cobá','coba-cover','Inès','Il a changé la carte. Suivez les racines !','#e2f893',196,7],
  4:['Tulum','tulum-vista','Camille','Trois voiles à l’horizon… et le feu est éteint !','#fff1ac',261.63,6],
  5:['Bacalar','bacalar-vista','Au ponton','Je garde le canoë. Prends le kayak et file vers la caisse au losange !','#84ffe2',220,8],
  6:['Nohoch Mul','nohoch-mul-vista','Clara','Camille… regarde au-dessus des arbres !','#ffe791',196,7],
  7:['Le Quai des trois voiles','tulum-quai-vista','Camille','La lune, le soleil, le losange… Clara, les voiles portent les signes de la carte !','#ffe099',293.66,6],
  12:['La course en canoë','bacalar-vista','Clara','La vedette nous rattrape ! Vise les flèches, on va prendre le courant.','#92fff2',329.63,12],
  8:['Puerto Morelos','puerto-recif','Inès','Je reconnais ces fanaux. Je les ai cachés pour lui.','#7feafe',146.83,9],
  10:['Holbox','holbox-brume','Inès','Cette fois, je rallume la lanterne avec vous.','#ffd7ae',164.81,10]
 };
 const box=document.querySelector('#arrival'),stage=box.querySelector('canvas'),ctx=stage.getContext('2d'),skip=box.querySelector('button');
 const seen=new Set(),locked=[];
 let current=null;
 // One feather per completed chapter. The journal derives ownership from the
 // final level, including adventures finished before the album existed.
 const passages=[
  ['Yucatán','chichen-aube','Aube','#ff9ebc','Cobá','coba-cover','Clara','La plume a laissé un trait rose sur la carte. Il file entre les arbres !',293.66],
  ['Cobá','nohoch-mul-vista','Canopée','#ace881','Tulum','tulum-vista','Camille','Tu entends ? Derrière les singes, il y a le bruit des vagues.',329.63],
  ['Tulum','tulum-quai-vista','Écume','#ffda7c','Bacalar','bacalar-vista','Clara','Le reçu est trempé… mais on lit encore le nom de la lagune.',392],
  ['Bacalar','bacalar-fort','Lagune','#65f1d8','Puerto Morelos','puerto-recif','Inès','Quelqu’un a souligné cette adresse trois fois… Cherchons sous la jetée.',440],
  ['Puerto Morelos','puerto-jetee','Corail','#ff9371','Holbox','holbox-brume','Camille','Ce petit point sur l’île… Clara, c’est le phare du dessin !',493.88],
  ['Holbox','holbox-phare','Clair de lune','#b9baff','Épilogue','holbox-brume','Clara','Camille, pose les cartes sur le sable. Regarde qui revient…',587.33]
 ];
 const roman=['I','II','III','IV','V','VI'];
 function feather(c,ink,x,y,scale,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  const fill=c.createLinearGradient(-38,0,38,0);
  fill.addColorStop(0,'#183959');fill.addColorStop(.4,ink);fill.addColorStop(.55,'#fff4cd');fill.addColorStop(.6,ink);fill.addColorStop(1,'#25507c');
  c.beginPath();c.moveTo(0,77);
  c.quadraticCurveTo(-31,57,-36,25);c.lineTo(-14,38);c.lineTo(-37,16);
  c.quadraticCurveTo(-41,-5,-34,-29);c.lineTo(-13,-12);c.lineTo(-31,-39);
  c.quadraticCurveTo(-23,-78,9,-104);c.quadraticCurveTo(41,-57,34,-23);
  c.lineTo(13,-3);c.lineTo(34,-14);c.quadraticCurveTo(35,21,24,37);
  c.lineTo(7,48);c.lineTo(20,46);c.quadraticCurveTo(13,69,0,77);
  c.fillStyle=fill;c.fill();c.strokeStyle='#ffe3a2';c.lineWidth=1.6;c.stroke();
  c.save();c.clip();c.lineWidth=1.1;c.strokeStyle='#141b455c';
  for(let i=-65;i<82;i+=8){
   c.beginPath();c.moveTo(-41,i-35);c.lineTo(1,i);c.lineTo(42,i-38);c.stroke();
  }
  c.restore();
  c.beginPath();c.moveTo(3,105);c.quadraticCurveTo(-6,11,8,-91);
  c.lineWidth=3.4;c.strokeStyle='#fff0c1';c.stroke();c.restore();
 }

 // Each destination takes over the frame in a different way.
 function crossing(c,n,t,travel){
  c.save();
  c.globalAlpha*=travel;
  if(n===1){
   for(let j=0;j<16;j++){
    const a=1.6*t+j*4.2;
    c.save();c.translate((117*j+74*t)%1040-36,(j*97+t*107+21*Math.sin(a))%620-35);
    c.rotate(a);c.fillStyle=j%2?'#bce681ab':'#67b672ae';
    c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(0,-10,14,0);c.quadraticCurveTo(0,10,-14,0);c.fill();c.restore();
   }
  }else if(n===2){
   for(let i=0;i<5;i++){
    const x=470+i*58+55*t,y=220+Math.abs(2-i)*13-23*t;
    const h=7*Math.cos(t*5-i);
    c.strokeStyle='#fff4d8c4';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y-h);
    c.quadraticCurveTo(x-5,y-3,x,y);c.quadraticCurveTo(x+6,y-4,x+12,y-h);c.stroke();
   }
  }else if(n===3){
   c.fillStyle='#ffdc8caa';
   for(let j=0;j<60;j++){
    const y=214+j*3,x=665+Math.sin(j*23+t*3)*(16+j);
    c.fillRect(x,y,3+19*(1+Math.cos(t*5+j*4)),1.6);
   }
  }else if(n===4){
   c.strokeStyle='#cfffffe3';c.lineWidth=1.6;
   for(let j=0;j<44;j++){
    const x=550+(j*87)%403+20*Math.sin(t*2+j),y=545-(j*119+t*(65+j%6*16))%575;
    c.beginPath();c.arc(x,y,1.5+j%6,0,7);c.stroke();
   }
  }else if(n===5){
   for(let j=0;j<9;j++){
    c.fillStyle='#ffdfc521';c.beginPath();
    c.ellipse((j*202+t*51)%1400-200,248+j*7,203,12,0,0,7);c.fill();
   }
  }else{
   const beach=c.createLinearGradient(0,352,0,520);
   beach.addColorStop(0,'#c3845b');beach.addColorStop(1,'#291c36');
   c.fillStyle=beach;c.beginPath();c.moveTo(0,350);c.quadraticCurveTo(420,369,960,459);
   c.lineTo(960,515);c.lineTo(0,515);c.fill();
   for(let i=0;i<2;i++){
    const x=160+112*i,y=382+12*i;
    c.fillStyle='#371e3866';c.beginPath();c.ellipse(x,y,42,8,0,0,7);c.fill();
    const focus={yaw:1,side:true,pitch:-.5,time:t,hand:1,arm:smooth((t-2.7)/.5),wave:true,mood:'photo'};
    if(gazeIdle(x,y,i,0,1,1.56,focus)===false)vectorActor(x,y,i,1,false,false,1.56);
   }
  }
  c.restore();
 }

 function passageFrame(film,time){
  const n=film.chapter,[from,,name,ink,to]=passages[n-1];
  const t=motionOff?3.7:time,travel=smooth((t-1.6)/1.8);
  const fade=smooth(t/.35)*(1-smooth((t-4.93)/.47));
  const c=ctx;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  c.fillStyle='#061322';c.fillRect(0,0,W,H);c.save();
  function vista(pic,pan,opacity){
   if(!hasArt(pic))return;
   const k=Math.max(W/pic.naturalWidth,H/pic.naturalHeight)*1.17;
   const w=pic.naturalWidth*k,h=pic.naturalHeight*k;
   c.globalAlpha=opacity*fade;c.drawImage(pic,(W-w)*pan,(H-h)*.5,w,h);
  }
  vista(film.pic,.14+t*.12,1);
  vista(film.destination,.16+travel*.6,travel);
  c.globalAlpha=fade;
  const shade=c.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#061322bf');shade.addColorStop(.45,'#0b173840');shade.addColorStop(1,'#020d1cf5');
  c.fillStyle=shade;c.fillRect(0,0,W,H);
  crossing(c,n,t,travel);
  c.fillStyle='#07101c';c.fillRect(0,0,W,24);c.fillRect(0,H-24,W,24);
  // Cobá already has Miette in its artwork. Dive below the surface at the reef.
  const vanish=n===1||n===4;
  const u=vanish?smooth((t-.46)/1.61):smooth((t-.8)/3.7);
  const bird=vanish?fade*(1-smooth((t-1.6)/.42)):fade;
  function trail(v){
   if(n===4)return [70+608*v,170+358*v*v];
   if(n===6)return [70+505*v,180-88*Math.sin(v*Math.PI)+119*v*v];
   return [70+812*v,275-95*Math.sin(1.3+v*5.7)-115*v];
  }
  const [x,y]=trail(u);
  for(let i=0;i<60;i++){
   const v=u-i*.006;
   if(v<0)break;
   const [px,py]=trail(v);
   c.globalAlpha=bird*(1-i/60);
   c.fillStyle=i%4?ink:'#ffefbb';
   c.beginPath();c.arc(px,py+Math.sin(i*9+t*3)*i*.25,1+i%3,0,7);c.fill();
  }
  c.globalAlpha=fade;
  if(bird&&hasArt(castArt)){
   c.save();c.globalAlpha=bird;c.translate(x,y);if(n===6&&u>.65)c.scale(-1,1);c.rotate(-.16*Math.cos(u*6));
   drawMiettePose(castArt,Math.floor(t*8)%2,86,90,-43,false);c.restore();
  }
  const reveal=smooth(t/.74),cx=478+travel*(n===1?-354:302),cy=251+travel*52;
  const size=(.6+.4*reveal)*(1-.55*travel);
  c.save();c.translate(cx,cy);c.scale(size,size);
  c.fillStyle='#091c33dc';c.strokeStyle='#ffdc96';c.lineWidth=2;
  c.beginPath();c.arc(0,0,122,0,7);c.fill();c.stroke();
  c.beginPath();c.arc(0,0,113,0,7);c.strokeStyle=ink;c.stroke();
  for(let j=0;j<24;j++){
   c.rotate(Math.PI/12);c.fillStyle=j%3?ink:'#ffdf9a';c.fillRect(-1,-111,2,j%3?4:9);
  }
  if(n===6&&film.complete){
   for(let j=0;j<6;j++){
    const a=(j-2.5)*.49;
    feather(c,passages[j][3],Math.sin(a)*53,48-Math.cos(a)*63,.57,a);
   }
  }else feather(c,ink,0,0,.96,.53+Math.sin(t*2)*.12+(1-reveal)*1.6);
  c.restore();
  c.textAlign='center';c.shadowColor='#031324';c.shadowBlur=9;
  c.globalAlpha=fade*(1-smooth((t-1.62)/.54));
  c.fillStyle='#fff6df';c.font='bold 22px system-ui';c.fillText('CHAPITRE '+roman[n-1]+'   ·   '+from.toUpperCase(),480,92);
  c.fillStyle=ink;c.font='bold 46px Georgia,serif';c.fillText('Plume « '+name+' »',480,435);
  c.globalAlpha=fade*smooth((t-2.14)/.65);
  c.textAlign='left';c.fillStyle=ink;c.font='bold 21px system-ui';
  c.fillText(n===6?'LES RETROUVAILLES':'CHAPITRE '+roman[n],64,113);
  c.fillStyle='#fff8e6';c.font='bold 62px Georgia,serif';c.fillText(to,60,182);
  c.restore();
  box.querySelector('.arrival-caption').style.opacity=fade*smooth((t-1.88)/.48);
 }
 function reward(n,button){
  const [, ,name]=passages[n-1];
  const label=document.querySelector(n===1?'#cinemaLine':'#panelLabel');
  label.textContent+='  ·  Plume « '+name+' »';
  const action=button.onclick;
  button.onclick=()=>{
   if(current)return;
   if(motionOff){action();return}
   show(null,false,n,action);
  };
 }
 function album(earned){
  const shelf=document.querySelector('#feathers');
  if(!shelf||!document.createElement)return;
  const count=earned.filter(Boolean).length;
  document.querySelector('#featherCount').textContent=count+' / 6';
  document.querySelector('#featherHint').textContent=count?'Touche une plume pour revoir le voyage.':'Termine un chapitre pour gagner sa plume.';
  shelf.replaceChildren(...passages.map(([from,,name,ink,to],i)=>{
   const b=document.createElement('button'),pic=document.createElement('canvas'),text=document.createElement('span');
   b.type='button';b.disabled=!earned[i];pic.width=130;pic.height=114;
   pic.setAttribute('aria-hidden','true');
   feather(pic.getContext('2d'),ink,65,57,.56,.63);
   text.textContent=earned[i]?name:roman[i];b.append(pic,text);
   b.setAttribute('aria-label',earned[i]?'Plume « '+name+' » · Revoir le passage de '+from+' vers '+to:from+' · À débloquer');
   b.onclick=()=>{if(!current&&earned[i])show(null,true,i+1)};
   return b;
  }));
 }

 function stop(continueTrip=true){
  if(!current)return;
  const old=current;current=null;cancelAnimationFrame(old.frame);
  box.hidden=true;
  for(const node of locked.splice(0))node.inert=false;
  if(old.replay){window.mietteAudio?.setScene(11);old.origin?.focus?.({preventScroll:true})}
  else if(old.after){if(continueTrip)old.after()}
  else {clear();last=0;debt=0;queueFrame()}
 }
 function show(id,replay,chapter=0,after=null){
  const route=passages[chapter-1];
  const [place,file,who,line,color,freq,sound]=route?
   [route[0],route[1],route[6],route[7],route[3],route[8],11]:scenes[id];
  const pic=artAsset(file+'.webp');
  const film=current={id,pic,replay,chapter,after,origin:document.activeElement,t:0,stamp:null,frame:0,notes:0};
  if(route){
   film.destination=artAsset(route[5]+'.webp');
   film.complete=chapter===6&&window.mietteChapters?.feathers().every(Boolean);
  }
  skip.textContent=replay?'Fermer ×':'Passer ›';
  box.style.setProperty('--glow',color);
  box.querySelector('strong').textContent=id===5?(hero?'Camille':'Clara'):who;box.querySelector('span').textContent=line;
  for(const node of box.parentElement.children)if(node!==box&&!node.inert){node.inert=true;locked.push(node)}
  box.hidden=false;skip.focus({preventScroll:true});
  if(replay)window.mietteAudio?.setScene(sound);
  function step(now){
   if(current!==film)return;
   film.frame=requestAnimationFrame(step);
   if(document.hidden){film.stamp=null;return}
   if(film.stamp!==null&&now-film.stamp<31)return;
   film.t+=film.stamp===null?0:(now-film.stamp)/1000;film.stamp=now;
   const t=film.t;
   if(t>=(route?5.4:4.65)){stop();return}
   if(route&&film.notes<4&&t>=[.1,.56,1.16,2.4][film.notes]){
    const ratio=[1,1.25,1.5,2][film.notes++];
    window.mietteAudio?.tone(freq*ratio,1.1,'sine',.055);
   }else if(!route&&film.notes<3&&t>=[.05,.48,1.08][film.notes]){
    const ratio=(who==='Le Collectionneur'?[2,1.5,1]:[1,1.5,2])[film.notes++];
    window.mietteAudio?.tone(freq*ratio,1.42,'sine',.051);
   }
   const previous=g;
   try{g=ctx;if(route)passageFrame(film,t);else draw(id,pic,place,color,t,who)}
   catch(error){console.warn('Scène interrompue',error);stop()}
   finally{g=previous}
  }
  step(performance.now());
 }
 function draw(id,pic,place,color,time,who){
  const t=motionOff?2.7:time,p=smooth(t/4.6),water=id===8||id===1;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  g.fillStyle='#101d2d';g.fillRect(0,0,W,H);
  if(hasArt(pic)){
   const k=Math.max(W/pic.naturalWidth,H/pic.naturalHeight)*(1.02+.22*(1-p));
   const w=pic.naturalWidth*k,h=pic.naturalHeight*k;
   g.drawImage(pic,(W-w)*(.27+.27*p),(H-h)*(id===6?.95-.68*p:.38+.18*p),w,h);
  }
  const shade=g.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#061322b8');shade.addColorStop(.4,'#06132205');shade.addColorStop(1,'#061322ea');
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  if(id===10||id===4){
   g.save();g.translate(675,213);g.rotate(-.43+.75*Math.sin(t*.95));
   const beam=g.createLinearGradient(0,0,-580,0);beam.addColorStop(0,'#fff8c882');beam.addColorStop(1,'#fff8c800');
   g.fillStyle=beam;g.beginPath();g.moveTo(0,0);g.lineTo(-580,-71);g.lineTo(-580,71);g.fill();g.restore();
  }
  if(id===7){
   for(let i=0;i<3;i++){
    const reveal=smooth((t-.35-i*.54)/.65);
    g.save();g.globalAlpha=reveal;
    g.translate(430+i*178-26*p,327+6*Math.sin(t*2+i)+42*(1-reveal));
    g.rotate(.05*Math.sin(t*2+i));
    g.fillStyle='#182f41';g.fillRect(-3,-145,6,150);
    g.beginPath();g.moveTo(-44,-6);g.lineTo(91,-6);g.lineTo(65,10);g.lineTo(-27,10);g.fill();
    g.fillStyle=['#9ab9ff','#ffcb79','#efa4a2'][i];
    g.beginPath();g.moveTo(4,-140);g.quadraticCurveTo(49+8*Math.sin(t*4+i),-107,81,-19);g.lineTo(4,-19);g.fill();
    g.fillStyle='#192e43';g.font='bold 34px system-ui';g.fillText(['☾','✳','◇'][i],10,-43);g.restore();
   }
  }
  if(id===12){
   g.save();
   const surface=g.createLinearGradient(0,218,0,540);
   surface.addColorStop(0,'#00626900');surface.addColorStop(.42,'#087a85ed');surface.addColorStop(1,'#062643');
   g.fillStyle=surface;g.fillRect(0,218,W,322);
   for(let i=0;i<62;i++){
    const z=((i*.618+t*.25+t*t*.08)%1)**2,dx=((i*373)%1200)-600;
    g.globalAlpha=z*.84;g.strokeStyle=i%3?'#bdfff8':'#fff3af';g.lineWidth=1+3*z;
    g.beginPath();g.moveTo(480+dx*z,235+315*z);g.lineTo(480+dx*z*1.17,235+370*z);g.stroke();
   }
   g.restore();
  }
  for(let i=0;i<36;i++){
   const x=(i*173+t*(water?9:30)+12*Math.sin(i+t))%990,y=508-((i*83+t*(15+i%7*6))%500);
   g.globalAlpha=.4+.27*Math.sin(i+t*2);g.strokeStyle=g.fillStyle=color;
   g.beginPath();g.arc(x,y,(water?2:.8)*(1+i%4),0,Math.PI*2);water?g.stroke():g.fill()
  }
  g.globalAlpha=1;
  const villain=who==='Le Collectionneur',ines=who==='Inès';
  // A cutaway to the speaker, followed by the children looking into the landscape.
  const enter=smooth((t-.35)/.78);
  g.save();g.translate(0,12*(1-enter));g.globalAlpha=enter;
  if(id===5)paddling.transfer(t);
  if(id!==8&&id!==12&&id!==5){
   const ledge=g.createLinearGradient(0,395,0,532);
   ledge.addColorStop(0,'#1b2b35');ledge.addColorStop(1,'#08101b');
   g.fillStyle=ledge;g.beginPath();g.moveTo(0,415);
   for(let j=0;j<=32;j++)g.lineTo(j*30,416+Math.sin(j*1.6)*5+Math.cos(j*.8)*4);
   g.lineTo(W,H);g.lineTo(0,H);g.fill();
   for(const x of (id===3?[233]:villain?[714]:ines?[148,287,755]:[148,287])){
    g.fillStyle='#06101ca8';g.beginPath();g.ellipse(x,426,52,9,0,0,7);g.fill();
   }
  }
  if(ines&&id!==8)window.mietteInes?.draw(id===3?165+68*smooth(t/1.65):755-68*smooth(t/1.65),427,1.92,id===3?1:-1,{t,look:Math.sin(t*1.6),pace:1-smooth(t/1.65),phase:t*1.36,shadow:true});
  if(villain)seriesCast(3,714,428+Math.sin(t*3)*1.6,2.1,-1);
  if(id!==8&&id!==3&&id!==12&&id!==5&&!villain){
   for(const i of [0,1]){
    const speaker=who===(i?'Clara':'Camille');
    const look=smooth((t-.7-i*.14)/.35)*(1-smooth((t-1.56)/.38));
    const turn=smooth((t-1.91-i*.24)/.62);
    const yaw=turn+(i?-1:1)*look;
    const call=speaker?smooth((t-.83)/.3)*(1-smooth((t-2.1)/.4)):0;
    const nod=speaker?0:.13*Math.sin((t-1.25)*9)*look;
    const drawn=gazeIdle(148+i*139,426,i,0,1,1.74,{
     yaw,side:turn>.58||look>.78,pitch:-.62*turn,time:t,nod,
     hand:i?-1:1,arm:call,wave:true,mood:speaker?'speaking':id===4?'surprise':'photo'
    });
    if(drawn===false)vectorActor(148+i*139,426,i,yaw<0?-1:1,false,false,i?1.8:2);
   }
  }
  if(id===8){
   if(hasArt(swim))for(let i=0;i<2;i++){
    const pose=1+Math.floor(t*5+i)%2;
    g.drawImage(swim,pose*128,i*82,128,82,95+t*67-i*94,210+i*88+9*Math.sin(t*3+i),154,99)
   }
   }else if(!villain&&id!==3&&id!==5&&hasArt(castArt)){
   g.save();const pause=smooth((t-.85)/.46)*(1-smooth((t-1.9)/.45));
   g.translate(348+104*t-65*pause,(id===7?178:244)-75*Math.sin(t*.65)+6*Math.sin(t*7));
   g.scale(pause>.5?-1:1,1);g.rotate(-.16*pause);
   drawMiettePose(castArt,Math.floor(t*7)%2,72,75,-39,false);g.restore();
  }
  g.restore();
  g.globalAlpha=smooth((t-.52)/.32)*(1-smooth((t-4.05)/.22));g.textAlign='left';g.fillStyle=color;g.font='bold 16px system-ui';g.fillText('M E X I Q U E',53,77);
  g.fillStyle='#fff9e9';g.font='bold 52px Georgia, serif';g.shadowColor='#061321';g.shadowBlur=9;g.fillText(place,50,134);g.shadowBlur=0;g.globalAlpha=1;
  g.fillStyle='#07101c';const bar=motionOff?18:18+116*(1-smooth(t/.65))+252*smooth((t-4.25)/.4);
  g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);
  box.querySelector('.arrival-caption').style.opacity=motionOff?1:smooth((time-.42)/.38)*(1-smooth((time-4.15)/.33));
 }
 const swim=new Image();swim.src='./nage-zaci.webp';
 skip.onclick=()=>stop();
 document.addEventListener('keydown',e=>{
  if(!current)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(!e.repeat&&['Escape','Space','Enter'].includes(e.code))stop()
 },true);
 return {reward,album,get active(){return !!current},replay(n,second=false){
   const id=[[1,2],[3,6],[4,7],[12,5],[8],[10]][n-1]?.[Number(second)];
   if(id&&!current)show(id,true)
  },
 change(next,prev,id){
  stop(false);
  if(next!=='play'||prev==='pause'||!scenes[id]||seen.has(id)||motionOff)return;
  seen.add(id);show(id,false)
 }};
})();
