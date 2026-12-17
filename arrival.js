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
 function stop(){
  if(!current)return;
  const old=current;current=null;cancelAnimationFrame(old.frame);
  box.hidden=true;
  for(const node of locked.splice(0))node.inert=false;
  if(old.replay){window.mietteAudio?.setScene(11);old.origin?.focus?.({preventScroll:true})}
  else {clear();last=0;debt=0;queueFrame()}
 }
 function show(id,replay){
  const [place,file,who,line,color,freq,sound]=scenes[id];
  const pic=artAsset(file+'.webp');
  const film=current={id,pic,replay,origin:document.activeElement,t:0,stamp:null,frame:0,notes:0};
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
   if(t>=4.65){stop();return}
   if(film.notes<3&&t>=[.05,.48,1.08][film.notes]){
    const ratio=(who==='Le Collectionneur'?[2,1.5,1]:[1,1.5,2])[film.notes++];
    window.mietteAudio?.tone(freq*ratio,1.42,'sine',.051);
   }
   const previous=g;
   try{g=ctx;draw(id,pic,place,color,t,who)}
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
 skip.onclick=stop;
 document.addEventListener('keydown',e=>{
  if(!current)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(!e.repeat&&['Escape','Space','Enter'].includes(e.code))stop()
 },true);
 return {get active(){return !!current},replay(n,second=false){
   const id=[[1,2],[3,6],[4,7],[12,5],[8],[10]][n-1]?.[Number(second)];
   if(id&&!current)show(id,true)
  },
 change(next,prev,id){
  stop();
  if(next!=='play'||prev==='pause'||!scenes[id]||seen.has(id)||motionOff)return;
  seen.add(id);show(id,false)
 }};
})();
