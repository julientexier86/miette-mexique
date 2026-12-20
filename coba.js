'use strict';
window.coba=(()=>{
 // The old landmarks are spaced across a much larger forest, not scaled as sprites.
 const M=([x,z])=>[x*1.78,z*2.08];
 const HUB=M([700,975]),START=M([700,1160]),FORK=M([700,535]),LOOP=M([787,366]),TURN=M([868,263]);
 const PASS=M([705,319]),REVEAL=M([607,-368]),EXIT=M([607,-551]),PEAK={x:1005,z:-1740,w:737,d:560,h:503};
 const STORE='miette-coba-prototype-1', CLEARING='miette-coba-clairiere-v1',VISTA_GATE=new Set(['escape','vista','clearing']);
 const dials=[
  {p:M([520,-509]),name:'Racine',mark:'≋',ink:'#ffbf85',angles:[-.32,-1.69,2.50],target:1,landmark:'la lisière à gauche'},
  {p:M([696,-520]),name:'Eau',mark:'≈',ink:'#9de7de',angles:[1.36,-1.1,2.70],target:0,landmark:'la gorge à droite'},
  {p:M([607,-639]),name:'Pierre',mark:'◇',ink:'#f5e1a8',angles:[1.54,2.89,-.27],target:2,landmark:'la piste de pierre vers la pyramide'}
 ];
 const dialStart=[0,1,1];
 const aligned=(dial,i)=>s.dialTurns[i]===dial.target;
 const connected=()=>dials.filter(aligned).length;
 const solved=()=>s.solvedAt!==null;
 const trails=[
  {id:'south',w:64,line:[[700,1240],[700,1160],[618,1078],[700,975]]},
  {id:'roots',w:49,line:[[700,975],[516,926],[428,846],[303,785],[296,663],[372,570],[536,573],[700,535]]},
  {id:'lake',w:63,line:[[700,975],[877,939],[1008,823],[1037,700],[975,614],[859,563],[700,535]]},
  {id:'stone',w:52,line:[[700,975],[694,822],[656,738],[716,651],[700,535]]},
  {id:'loop',w:51,line:[[700,535],[732,440],[787,366],[868,263],[800,191],[671,205],[592,283],[593,418],[700,535]]},
  {id:'grove',w:43,line:[[428,846],[333,919],[209,886],[157,760],[187,637],[296,663]]},
  {id:'ceiba',w:37,line:[[157,760],[102,715],[100,648],[153,595],[187,637]]},
  {id:'bank',w:48,line:[[877,939],[977,952],[1111,888],[1168,781],[1130,708],[1037,700]]},
  {id:'hollow',w:41,line:[[536,573],[440,493],[392,374],[461,325],[593,418]]},
  {id:'escape',w:47,line:[[787,366],[705,319],[666,245],[681,175],[690,123],[554,101],[451,12],[464,-107],[531,-191],[655,-220],[699,-315],[607,-368]]},
  {id:'vista',w:84,line:[[607,-368],[607,-430],[607,-491],[607,-551],[607,-590]]},
  {id:'vista',w:58,line:[[607,-430],[544,-470],[521,-524],[555,-564],[607,-551]]},
  {id:'clearing',w:77,line:[[520,-509],[558,-509],[607,-551],[660,-555],[696,-520]]},
  {id:'clearing',w:73,line:[[555,-564],[570,-607],[607,-639],[648,-603],[660,-555]]},
  {id:'clearing',w:78,line:[[607,-551],[607,-590],[607,-639]]}
 ].map(o=>({...o,line:o.line.map(M)}));
 const beacons=[
  {p:[296,663],name:'Les racines',mark:'≋',ink:'#ffbf85',clue:'Un sentier plus sombre part du côté où la pierre est fendue.'},
  {p:[1037,700],name:'La lagune',mark:'≈',ink:'#9de7de',clue:'Dans la boucle, les oiseaux quittent la chaussée et plongent à gauche.'},
  {p:[656,738],name:'Les pierres',mark:'◇',ink:'#f5e1a8',clue:'Le petit chemin est fait de calcaire clair, pas de terre sombre.'}
 ].map(v=>({...v,p:M(v.p)}));
 const roots=[[429,846,.95],[306,784,1.05],[370,570,-.05],[216,875,1],[453,480,.3],[674,-247,.75]]
  .map(([x,z,a])=>[...M([x,z]),a]), signs=[
  [[662,1005],'RACINES',-1,'#ffb57d'],[[772,996],'LAGUNE',1,'#94dfce'],
  [[660,935],'PIERRES',0,'#f1dfab'],[[652,514],'CHAUSSÉE NORD',0,'#f5d6a0']
 ].map(([p,...v])=>[M(p),...v]);
 const flora=new Image();flora.src='./chichen-flore.webp';
 const turns=new Image();turns.src='./turnarounds.webp';
 const cast=new Image();cast.src='./chichen-personnages.webp';
 const ready=a=>a.complete&&a.naturalWidth;
 const cut=[[132,188,89],[171,153,81],[171,122,89],[171,113,87],[111,188,87],[171,84,119],[171,129,88],[171,166,89]];
 const count=m=>(m&1)+((m>>1)&1)+((m>>2)&1);
 const R=n=>Math.sin(n*127.1+311.7)*43758.5453-Math.floor(Math.sin(n*127.1+311.7)*43758.5453);
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const fit=(x,a,b)=>Math.min(b,Math.max(a,x));
 const open=()=>count(s.mask)>=2;
 const pathSegments=trails.map(o=>({...o,segs:o.line.slice(1).map(([x,z],i)=>{
  const [a,b]=o.line[i],dx=x-a,dz=z-b;return [a,b,dx,dz,dx*dx+dz*dz];
 })}));
 function track(x,z,all=false,skipEscape=false){
  let nearest={d:Infinity};
  for(const trail of pathSegments){
   if(VISTA_GATE.has(trail.id)&&(skipEscape||(!all&&!open())))continue;
   for(const [a,b,dx,dz,n] of trail.segs){
    const t=fit(((x-a)*dx+(z-b)*dz)/n,0,1),u=a+dx*t,v=b+dz*t,d=Math.hypot(x-u,z-v);
    if(d-trail.w*.24<nearest.d-(nearest.w||0)*.24)nearest={d,u,v,w:trail.w,id:trail.id};
   }
  }
  return nearest;
 }
 const views={south:['BORD DE LAGUNE','Le carnet d’Inès'],roots:['SENTIER DES RACINES','Prends de l’élan et saute les racines (A)'],lake:['RIVE DE LA LAGUNE','Suis les reflets jusqu’au repère'],stone:['CHEMIN DES PIERRES','Repère la pile de calcaire clair'],loop:['CHAUSSÉE NORD','Si le décor se répète, change de chemin'],escape:['SOUS LA CANOPÉE','Suis le chemin de calcaire'],ceiba:['CEIBAS','Un détour discret sous les grands arbres'],grove:['SOUS-BOIS','Un détour dans la jungle rejoint la piste des racines'],bank:['RIVE','Suis la rive, la piste rejoint le repère'],hollow:['VALLON','Retrouve la grande chaussée'],vista:['BELVÉDÈRE','Retrouve Inès plus loin sur le belvédère']};
 const ferns=[],trees=[],specks=[],reeds=[],soils=[];
 const lagoon=(x,z)=>{const a=(x-2310)/550,b=(z-1560)/560;return a*a+b*b<1&&x>2095};
 const plaza=(x,z)=>z<EXIT[1]+425&&z>EXIT[1]-370&&Math.abs(x-EXIT[0])<385;
 for(let i=0;i<680;i++){
  const x=-130+R(i*17+.8)*2840,z=-1850+R(i*17+2.7)*4530;
  if(track(x,z,true).d>41&&!lagoon(x,z))soils.push([x,z,22+R(i+3)*56,13+R(i+6)*29,i%3]);
 }
 for(let i=0;i<2950;i++){
  const x=-110+R(i*3+.7)*2740,z=-1830+R(i*3+1.3)*4480,q=track(x,z,true),r=R(i*3+2.6);
  if(lagoon(x,z))continue;
  if(q.d>q.w*.47+15&&q.d<218&&!plaza(x,z))ferns.push([x,z,[2,3,5,6][i%4],17+r*43]);
  const visualGap=z<-1120&&x>720&&x<1390;
  if(q.d>q.w*.54+49&&r>.49&&!plaza(x,z)&&!visualGap&&!trees.some(v=>dist([x,z],v)<109))trees.push([x,z,(x>1770||z>1550?[0,1,0,7]:[7,1,7,0])[i%4],118+r*104+R(i+44)*66]);
  if(q.d<q.w*.55||r>.64)specks.push([x,z,r,i%6]);
 }
 // Dark trunks on the last bend, then empty air at the lookout.
 for(const [x,z,id,h] of [[543,-341,7,284],[662,-348,7,302],[738,-359,1,253],[512,-417,7,251],[713,-451,7,266],[449,-539,1,218],[790,-509,7,246]]){const p=M([x,z]);if(!plaza(...p))trees.push([...p,id,h]);}
 for(let i=0;i<56;i++){
  const z=1075+i*19,x=2154-82*Math.sin(i/55*Math.PI)+R(i+173)*45;
  reeds.push([x,z,[2,6,3][i%3],18+R(i+79)*23]);
 }
 // Loose spatial buckets keep scenery cost bounded even though the traversable forest is larger.
 function grid(items){
  const pool=new Map();
  for(const a of items){
   const key=Math.floor(a[0]/360)+','+Math.floor(a[1]/360);
   if(!pool.has(key))pool.set(key,[]);
   pool.get(key).push(a);
  }
  return (x,z,visit)=>{
   for(let j=Math.floor((z-1530)/360);j<=Math.floor((z+570)/360);j++)
    for(let i=Math.floor((x-1290)/360);i<=Math.floor((x+1540)/360);i++)
     for(const a of pool.get(i+','+j)||[])visit(a);
  };
 }
 const treesNear=grid(trees),leavesNear=grid([...ferns,...reeds]),soilNear=grid(soils),specksNear=grid(specks);
 const recollect=()=>{try{return mietteSave.getItem(STORE)==='done'}catch{return false}};
 function fresh(){
  return {x:START[0],z:START[1],cx:START[0],cz:START[1]-105,fx:START[0]+36,fz:START[1]+46,vx:0,vz:0,y:0,vy:0,face:2,flip:1,
   timer:0,pace:0,beat:0,mask:0,loops:0,entered:false,turned:false,found:false,revealed:false,revealAt:-100,briefed:false,dialTurns:dialStart.slice(),dialAt:[-9,-9,-9],solvedAt:null,completed:false,won:false,jar:0,story:null,queue:[],
   stamp:null,flash:0,rootLock:0,nearText:'',hint:'',hintEnd:0,seen:{},checkpoint:START};
 }
 let s=fresh(),stickId=null,jx=0,jz=0,lens=1,vistaFrame=0;
 const stick=$('#stick');
 function clear(){
  const old=stickId;stickId=null;jx=jz=0;
  if(old!==null&&stick?.hasPointerCapture?.(old))stick.releasePointerCapture(old);
  stick?.style.setProperty('--joy-x','0px');stick?.style.setProperty('--joy-y','0px');
 }
 function pad(e){
  const q=stick.getBoundingClientRect(),r=q.width*.36;if(!r)return;
  const x=(e.clientX-q.left-q.width/2)/r,z=(e.clientY-q.top-q.height/2)/r,m=Math.hypot(x,z),a=fit((m-.12)/.88,0,1)/Math.max(m,.001);
  jx=x*a;jz=z*a;stick.style.setProperty('--joy-x',Math.round(jx*r)+'px');stick.style.setProperty('--joy-y',Math.round(jz*r)+'px');
 }
 stick?.addEventListener('pointerdown',e=>{if(level!==3||mode!=='play'||stickId!==null)return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture?.(stickId);pad(e)});
 stick?.addEventListener('pointermove',e=>{if(e.pointerId===stickId)pad(e)});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stick?.addEventListener(event,e=>{if(e.pointerId===stickId)clear()});
 function restoreAt(point){
  [s.x,s.z]=point;s.cx=s.x;s.cz=s.z-110;s.fx=s.x+28;s.fz=s.z+38;s.checkpoint=[s.x,s.z];
 }
 function intro(resume=false){
  if(!campaignGate(3))return;
  const saved=resume===true?gameCheckpoint.resume('coba-pistes'):null;
  if(saved&&Number.isInteger(saved.beacon)&&beacons[saved.beacon]&&[0,1].includes(saved.hero)){
   level=3;hero=saved.hero;s=fresh();lens=1;vistaFrame=0;s.mask=Number(saved.mask)&7;
   restoreAt(beacons[saved.beacon].p);display('play');
   tell('Reprise au dernier repère observé.',3);hud();return;
  }
  level=3;s=fresh();lens=1;vistaFrame=0;display('coba-home');hud();
  const season=recollect()?'REJOUER AVEC':'PARTIR AVEC';
  for(const id of ['#cobaCamille','#cobaClara']){
   const label=$(id+' small');if(label)label.textContent=season;
  }
  $('#cobaTitle')?.focus?.({preventScroll:true});
 }
 function start(){
  if(!campaignGate(3))return;
  level=3;s=fresh();lens=1;vistaFrame=0;display('play');
  story('intro','Inès','Ces pistes, c’est moi qui les ai tracées. Mais les croix, c’est lui. Et elles se déplacent.');
  tell('Choisis une piste. Retrouve deux repères sur trois.',6);
  hud();
 }
 function clearingOpen(){
  if(s.revealed||s.completed)return true;
  try{return mietteSave.getItem(CLEARING)==='done'||recollect()}catch{return recollect()}
 }
 function revisitClearing(resume=false){
  if(!campaignGate(3)||(!window.mietteFree&&!clearingOpen()))return;
  level=3;s=fresh();lens=1;vistaFrame=0;
  restoreAt(M([607,-491]));
  s.mask=3;s.found=true;s.revealed=true;s.revealAt=-10;
  const saved=resume?gameCheckpoint.resume('coba-bornes'):null;
  if(Array.isArray(saved)&&saved.length===dials.length&&saved.every((turn,i)=>Number.isInteger(turn)&&turn>=0&&turn<dials[i].angles.length)){
   s.dialTurns=saved;s.resumedClearing=true;
   if(connected()===dials.length)s.solvedAt=0;
  }
  s.seen.nohoch=true;
  display('play');
  briefClearing();
  tell('B · Oriente les trois bornes vers les traces au sol.',5.3);
  hud();
 }
 function story(key,speaker,text){
  if(s.seen[key])return;s.seen[key]=true;s.queue.push({speaker,text});
 }
 function tell(v,t=3.3){s.hint=v;s.hintEnd=s.timer+t}
 function updateStory(){
  const cue=$('#storyCue');
  if(s.story&&s.timer>=s.story.until){s.story=null;cue.hidden=true}
  if(!s.story&&s.queue.length){
   s.story=s.queue.shift();s.story.until=s.timer+fit(2.2+s.story.text.length*.030,3.8,5.25);
   $('#storySpeaker').textContent=s.story.speaker;$('#storyLine').textContent=s.story.text;cue.dataset.speaker=s.story.speaker.toLowerCase();cue.hidden=false;
  }else if(s.story)cue.hidden=false;
 }
 function current(){
  const here=[s.x,s.z];
  for(let i=0;i<beacons.length;i++)if(!(s.mask&(1<<i))&&dist(here,beacons[i].p)<64)return {id:'mark',i,name:'OBSERVER'};
  if(dist(here,START)<63)return {id:'ines',name:'PARLER'};
  if(dist(here,FORK)<62&&!s.found)return {id:'fork',name:'CARNET'};
  if(s.revealed&&dist(here,EXIT)<68)return {id:solved()?'end':'anchor',name:solved()?'CARTE':'PARLER'};
  if(s.revealed&&!solved()){
   const i=dials.findIndex(dial=>dist(here,dial.p)<64);
   if(i>=0)return {id:'dial',i,name:'TOURNER'};
  }
  return null;
 }
 function act(){
  const q=current();if(!q||s.won)return;
  if(q.id==='ines'){tell('Racines à gauche, lagune à droite ou passage des pierres au milieu.',4);return}
  if(q.id==='fork'){
   if(!open())tell('Il te manque '+(2-count(s.mask))+' '+(count(s.mask)?'repère':'repères')+'. Tu peux encore prendre une autre piste.',4.2);
   else tell(s.loops?'Cherche le côté fendu de la pierre, puis suis les oiseaux.':'Les fragments montrent une sortie près de la pierre fendue.',4.1);
   return;
  }
  if(q.id==='mark'){
   const v=beacons[q.i];s.mask|=1<<q.i;mietteAwards.collect("coba-repere-"+(q.i+1));s.stamp={i:q.i,at:s.timer};s.checkpoint=v.p;gameCheckpoint.set('coba-pistes',{beacon:q.i,mask:s.mask,hero});
   tell(v.clue,4.7);playTone([392,494,587][q.i],.32,'sine',.10);playTone(784,.42,'triangle',.055,.15);
   if(count(s.mask)===2)story('enough','Clara','On peut recoller les deux morceaux. La prochaine bifurcation n’est pas sur la grande chaussée.');
   return;
  }
  if(q.id==='anchor'){
   briefClearing();
   tell('Suis les traces gravées au sol. Avec B, tourne la flèche de chaque borne vers sa trace.',4.5);
   return;
  }
  if(q.id==='dial'){
   briefClearing();
   turnDial(q.i);
   return;
  }
  if(q.id==='end')finishChapter();
 }
 function briefClearing(){
  if(s.briefed)return;
  s.briefed=true;
  story('anchor','Inès','Je tiens le passage ouvert. À vous de tourner les bornes vers les traces au sol.');
 }
 function turnDial(i){
  const dial=dials[i];
  s.dialTurns[i]=(s.dialTurns[i]+1)%dial.angles.length;
  s.dialAt[i]=s.timer;
  gameCheckpoint.set('coba-bornes',s.dialTurns);
  if(aligned(dial,i)){
   const n=[392,494,587][i];
   playTone(n,.28,'sine',.086);
   playTone(n*1.5,.34,'triangle',.050,.12);
   tell(dial.name+' · piste reliée.',2.0);
  }else{
   playTone(202,.14,'triangle',.055);
   tell(dial.name+' · la trace mène vers '+dial.landmark+'.',2.4);
  }
  if(connected()===dials.length){
   s.solvedAt=s.timer;
   story('clearing-release','Inès','Les trois chemins tiennent ! Revenez voir ce qui est apparu sur la carte.');
   tell('La clairière est reconnectée. Retrouve Inès.',4.7);
   [262,392,523,659,784].forEach((n,i)=>playTone(n,.58,'sine',.09,i*.14));
  }
  hud();
 }
 // The ride never owns a campaign checkpoint. The finale is already unlocked.
 function descent(campaign=false){
  const dialog=document.createElement('dialog'),frame=document.createElement('iframe');
  dialog.id='raceDialog';
  frame.title='La Déchirure de Cobá';
  frame.src='./descente.html?v=96#'+[+campaign,hero,+sound].join(',');
  dialog.append(frame);document.body.append(dialog);
  window.mietteAudio?.setScene(-1);
  dialog.onclose=()=>{
   dialog.remove();
   window.mietteAudio?.setScene(11);
   if(campaign&&dialog.returnValue==='continue')window.chapterFinales.open(6,true);
  };
  dialog.showModal();
  frame.onload=()=>frame.focus();
 }
 const trial=$('#raceCoba');
 if(trial)trial.onclick=()=>descent();
 function finishChapter(){
  s.won=true;
  s.completed=true;
  const elapsed=Math.max(0,s.timer-Math.max(0,s.revealAt));mietteAwards.earn("2-2",s.resumedClearing?1:elapsed<=90?3:elapsed<=180?2:1,s.resumedClearing?null:elapsed);
  window.chapterFinales?.ready(6);
  gameCheckpoint.clear('coba-bornes');
  try{mietteSave.setItem(STORE,'done')}catch{}
  display('win');
  const finale=window.chapterFinales;
  panel(finale?'COBÁ · NIVEAU 2 / 3 TERMINÉ':'COBÁ · CHAPITRE II TERMINÉ',finale?'La piste de Nohoch Mul':'Un signal pour Tulum',
   finale?'L’encre dévore la piste ! Suis Miette à vélo et déplie la carte en plein vol. Inès t’attend au pied du temple.':'Inès peut enfin lâcher le levier. Les trois chemins restent en place. Elle retourne la carte du Collectionneur. Au dos, une petite lanterne tourne au bord de la mer.\n\n« À Tulum, ce signal devrait déjà être allumé », dit-elle.',
   finale?'Dévaler la jungle à vélo':'Revoir la clairière',finale?()=>descent(true):()=>{s.won=false;display('play');hud()},'Retour à l’accueil',menu);
  if(finale){
   const next=$('#chapterFinaleNext');
   next.textContent='Continuer vers Nohoch Mul';next.hidden=false;next.onclick=()=>finale.open(6,true);
   window.tulum?.refreshEntry();
  }else if(window.tulum){
   const next=$('#tulumNext');
   next.hidden=false;
   next.onclick=()=>window.tulum.intro(false,true);
  }
  [392,494,659,784].forEach((n,i)=>playTone(n,.38,'sine',.08,i*.115));
  hud();
 }
 function jump(){if(s.y<=.01&&s.vy<=0){s.vy=211;playTone(253,.12,'sine',.04)}}
 function pause(){
  display('pause');panel('COBÁ · PAUSE','Une halte sous la canopée',
   'Deux repères suffisent pour ouvrir la piste nord. Relis leur indice près de la bifurcation avec B. Un choc ralentit le vélo sans te faire perdre tes découvertes.',
   'Reprendre',()=>{display('play');hud()},'Retour à l’accueil',menu);
 }
 function tick(dt){
  s.timer+=dt;updateStory();
  const memory=s.revealed?M([570,-607]):M([100,648]);
  mietteSecrets.observe(s.revealed?"2-2":"2-1",dt,dist([s.x,s.z],memory)<48,Math.hypot(s.vx,s.vz)<32);
  const mx=jx+Number(held.right)-Number(held.left),mz=jz+Number(held.brake)-Number(held.away||false),raw=Math.hypot(mx,mz),n=Math.max(1,raw);
  const old=[s.x,s.z],q=track(...old),acc=1-Math.exp(-dt*(raw>.14?4.7:8.1));
  const downhill=s.found&&!s.revealed&&q.id==='escape'&&s.z<610&&s.z> -495;
  const grade=downhill?Math.min(1,(610-s.z)/180,(s.z+495)/145):0;
  s.slope=(s.slope||0)+(grade-(s.slope||0))*(1-Math.exp(-dt*5));
  window.mietteAudio?.intensity?.(s.revealed?Math.min(1,connected()*.33):s.slope*Math.min(1,(s.pace||0)/375));
  s.rootLock=Math.max(0,s.rootLock-dt);const speed=(q.id==='stone'?263:q.id==='lake'?289:298)*(s.rootLock>.30?.28:1)*(1+.85*s.slope*Math.min(1,raw));
  s.vx+=(mx/n*speed-s.vx)*acc;s.vz+=(mz/n*speed-s.vz)*acc;
  if(s.y>0||s.vy>0){s.y=Math.max(0,s.y+s.vy*dt);s.vy-=620*dt;if(s.y===0&&s.vy<0)s.vy=0}
  const nx=s.x+s.vx*dt,nz=s.z+s.vz*dt,next=track(nx,nz);
  const edge=next.w*.58+13;
  if(next.d<=edge||next.d<q.d){s.x=nx;s.z=nz}
  else{
   const a=fit(edge/next.d,0,1);s.x=next.u+(nx-next.u)*a;s.z=next.v+(nz-next.v)*a;
   if(raw>.35&&q.id==='loop'&&dist([s.x,s.z],LOOP)<150&&!open()&&!s.seen.need){story('need','Camille','Sur la carte, il manque des morceaux. On devrait regarder les repères des pistes.')}
  }
  for(const [x,z] of roots)if(s.rootLock===0&&s.y<12&&dist([s.x,s.z],[x,z])<24&&dist(old,[x,z])>=24&&raw>.3){
   s.rootLock=.77;s.vx*=.20;s.vz*=.2;s.jar=s.timer+.30;playTone(105,.14,'triangle',.072);tell('Racines ! Un peu d’élan, puis A.',2.3);break;
  }
  const pace=Math.hypot(s.vx,s.vz);s.pace=pace;s.beat+=dt*pace*.046;
  if(pace>30){s.face=Math.abs(s.vx)>Math.abs(s.vz)*.95?1:s.vz<0?2:0;if(Math.abs(s.vx)>18)s.flip=Math.sign(s.vx)}
  if(s.z<M([0,465])[1]&&next.id==='loop')s.entered=true;
  if(s.entered&&dist([s.x,s.z],TURN)<90)s.turned=true;
  if(s.entered&&s.turned&&dist([s.x,s.z],FORK)<52){
   s.loops++;s.entered=false;s.turned=false;s.flash=s.timer+.75;
   story('loop','Camille','On est revenus à la même pierre. Cette fois, regardons de quel côté Miette s’envole.');
   tell(open()?'Même embranchement. À la pierre fendue, quitte la grande chaussée.':'Même embranchement. Il manque encore des repères.',4.6);
  }
  if(open()&&dist([s.x,s.z],PASS)<44&&!s.found){
   s.found=true;s.flash=s.timer+.95;story('found','Inès','Vous l’avez trouvé. Cette branche n’était pas sur mon plan !');
   playTone(523,.5,'sine',.10);playTone(784,.5,'triangle',.075,.20);
  }
  const view=s.found?fit((REVEAL[1]+50-s.z)/186,0,1)*fit((223-Math.abs(s.x-REVEAL[0]))/115,0,1):0;
  if(view>.22&&!s.revealed){
   s.revealed=true;s.revealAt=s.timer;window.mietteChapters?.remember?.('2-1');
   mietteAwards.mask("coba-repere-",s.mask,3);mietteAwards.earn("2-1",[1,2,3].every(i=>mietteAwards.found("coba-repere-"+i))?3:2);
   gameCheckpoint.clear('coba-pistes');
   try{mietteSave.setItem(CLEARING,'done')}catch{}
   playTone(131,.85,'sine',.075);playTone(196,1.1,'sine',.055,.27);playTone(392,1.4,'sine',.042,.66);
  }
  if(s.revealed&&s.timer-s.revealAt>1.8)story('nohoch','Clara','On roulait depuis tout ce temps… et elle était là, derrière les arbres.');
  if(s.revealed&&dist([s.x,s.z],EXIT)<114)briefClearing();
  const e=1-Math.exp(-dt*3.9),blend=motionOff?view:1-Math.exp(-dt*2.30);
  vistaFrame=motionOff?view:vistaFrame+(view-vistaFrame)*blend;
  const tx=s.x-30-s.vx*.12+(PEAK.x-s.x)*vistaFrame*.42,tz=s.z-110+s.vz*.12-vistaFrame*43;
  s.cx+=(tx-s.cx)*e;s.cz+=(tz-s.cz)*e;
  if(dist([s.x,s.z],[s.fx,s.fz])>53){
   const f=Math.min(1,dt*4.5);s.fx+=(s.x+28-s.vx*.09-s.fx)*f;s.fz+=(s.z+38-s.vz*.09-s.fz)*f;
  }
  const target=(motionOff?1:1.04-fit(pace/300,0,1)*.14-.125*s.slope)*(1-vistaFrame*.33);
  lens+=(target-lens)*(1-Math.exp(-dt*2.9));
 }
 function hud(){
  const q=current(),p=count(s.mask),id=track(s.x,s.z).id,view=views[id]||views.south;
  $('#placeName').textContent='COBÁ';$('#leg').textContent=s.revealed?'02 / 03':'01 / 03';
  let value=p>=2?65:p*24;
  let status=p+' / 3 repères';
  let objective=p>=2?(id==='loop'?view[1]:'Deux repères trouvés · rejoins la chaussée nord'):view[1];
  if(s.found){
   value=79;
   status='Passage retrouvé · '+p+' / 3';
   objective='Suis la piste au-delà de la forêt';
  }
  if(s.revealed){
   const links=connected();
   value=s.completed?100:85+links*4;
   status=links+' / 3 pistes reliées';
   objective=solved()?'Retrouve Inès pour lire la carte':s.briefed?'Oriente les bornes vers les traces au sol':'Retrouve Inès dans la clairière';
  }
  if(s.slope>.24)objective='Descente · relâche le joystick pour ralentir';
  if(q?.id==='mark')objective='B · Observe le repère';
  if(q?.id==='anchor')objective='B · Parle à Inès';
  if(q?.id==='dial')objective='B · Tourne la borne '+dials[q.i].name.toLowerCase();
  if(q?.id==='end')objective='B · Lis la carte avec Inès';
  if(q?.id==='fork')objective='B · Consulte le carnet';
  $('#progress').style.width=value+'%';
  $('.meter').setAttribute('aria-valuenow',String(value));
  $('#stampcount').textContent=status;
  const m=s.timer<s.hintEnd?s.hint:objective;
  if($('#mission').textContent!==m)$('#mission').textContent=m;
  $('#act').dataset.near=String(!!q);$('#actLabel').textContent=q?.name||'AGIR';$('#jumpLabel').textContent='SAUTER';
 }
 const py=360;
 function P(x,z,h=0){
  const dz=z-s.cz;
  const k=(dz<0?1/(1-dz*.00165):1/(1-Math.min(dz,430)*.00082))*lens;
  return [W/2+(x-s.cx+dz*.13)*k,py+(dz*.46-h)*k+vistaFrame*24+(motionOff?0:(s.slope||0)*Math.min(65,Math.max(-18,-dz*.145))*k),k];
 }
 const proj=(x,z,h=0)=>P(x,z,h).slice(0,2);
 function polygon(coords,ink){shape(coords.map(v=>proj(...v)),ink)}
 function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,Math.PI*2);g.fill()}
 function tile(a,b,w,d,h,ink){polygon([[a,b,h],[a+w,b,h],[a+w,b+d,h],[a,b+d,h]],ink)}
 function trail(o,bright=false){
  for(let i=1;i<o.line.length;i++){
   const [x,z]=o.line[i-1],[u,v]=o.line[i],l=Math.hypot(u-x,v-z),nx=(v-z)/l*o.w*.5,nz=(x-u)/l*o.w*.5;
   const q=proj(x,z),r=proj(u,v);
   if(Math.min(q[1],r[1])>H+75||Math.max(q[1],r[1])<52||Math.min(q[0],r[0])>W+140||Math.max(q[0],r[0])< -140)continue;
   const p=[[x+nx,z+nz,.6],[u+nx,v+nz,.6],[u-nx,v-nz,.6],[x-nx,z-nz,.6]];
   const palette=o.id==='stone'||o.id==='loop'||bright?['#a59c7b','#b4aa8a','#c5b99a']:['#747453','#858260','#988a64'];
   polygon(p,palette[i%3]);ln(...proj(...p[0]),...proj(...p[1]),bright?'#f7e0a9':'#c6b284b6',bright?2.45:1.55);
   ln(...proj(...p[2]),...proj(...p[3]),'#384f416d',1.8);
   const steps=Math.ceil(l/19);
   for(let j=1;j<steps;j++){
    const t=j/steps,R0=R(i*83+j*33+o.w),f=.95-R0*.30;
    const a=x+t*(u-x),b=z+t*(v-z),[px,py,k]=P(a,b);
    if(px<-95||px>W+95||py<106||py>H+30)continue;
    if(k>.38&&R0>.57){
     oval(px,py,o.w*.29*k,5*k,'#ffeda72e');
     for(const side of [-1,1]){
      const [u,v]=P(a+side*nx*.78,b+side*nz*.78);
      oval(u,v,6*k,2.4*k,'#5d553b88');
     }
    }
    ln(...proj(a-nx*f,b-nz*f,1),...proj(a+nx*(.34+R0*.48),b+nz*(.34+R0*.48),1),R0>.51?'#e7d5a77c':'#615d4968',.8*k);
   }
   if(i<o.line.length-1){const [a,b,k]=P(u,v,.6);oval(a,b,o.w*.43*k,o.w*.18*k,palette[i%3])}
  }
 }
 function tree(x,z,id,h,fade=1){
  const [u,v,k]=P(x,z),[aw,ah,root]=cut[id],t=h*k,w=t*aw/ah,ox=Math.floor((176-aw)/2);
  if(u-w>W+30||u+w< -30||v-t>H+30||v<117)return;
  g.save();g.globalAlpha*=fade;
  if(h>92){
   g.save();g.translate(u,v+1);g.scale(1,.27);
   const soil=g.createRadialGradient(0,0,w*.04,0,0,w*.27);
   soil.addColorStop(0,'#1c362cae');soil.addColorStop(.58,'#29473566');soil.addColorStop(1,'#29473500');
   dot(0,0,w*.27,soil);g.restore();
  }else oval(u,v,w*.20,t*.048,'#1d3b2e51');
  if(ready(flora)){
   g.translate(u,v+1);if(R(x+z)>.55)g.scale(-1,1);
   g.drawImage(flora,id%4*176+ox,Math.floor(id/4)*192+192-ah,aw,ah,-(root-ox)*t/ah,-t,w,t);
  }else{ln(u,v,u,v-t*.74,'#625442',Math.max(3,k*8));oval(u,v-t*.76,w*.42,t*.23,'#40634a')}
  g.restore();
  if(h>90&&fade>.6){
   for(let i=0;i<4;i++){const a=u+(i-1.6)*w*.08,b=v+1+i%2;ln(a,b,a+(i<2?-1:1)*3*k,b-(2+i%3)*k,'#a5a56891',1.25*k)}
  }
 }
 function stone(x,z,w,d,h,tone){
  const u=[x,z],a=[x+w,z],b=[x+w,z+d],c=[x,z+d];
  const wall=tone||['#a4a287','#7d8171','#546559'];
  polygon([[...u,h],[...a,h],[...b,h],[...c,h]],wall[0]);
  polygon([[...a,0],[...b,0],[...b,h],[...a,h]],wall[2]);
  polygon([[...b,0],[...c,0],[...c,h],[...b,h]],wall[1]);
  for(let j=7;j<h;j+=8){
   ln(...proj(x,z+d,j),...proj(x+w,z+d,j),'#31483a4d',1.1);
   for(let p=10+((j%3)*3);p<w-9;p+=12)ln(...proj(x+p,z+d,j),...proj(x+p,z+d,Math.max(0,j-8)),'#344e424f',.82);
  }
  ln(...proj(x,z+d,h),...proj(x+w,z+d,h),'#d0c49b',1.5);
 }
 function ruins(){
  for(const [x,z,w,d,h] of [[470,206,92,55,24],[461,207,52,31,42],[543,198,62,54,30],[350,554,60,46,16]]){
   const [u,v]=P(...M([x,z]));
   if(v>115&&v<H+40&&u>-135&&u<W+100)stone(...M([x,z]),w,d,h);
  }
 }
 // A fixed monument beyond the opening. The dominant silhouette is limestone, not a reskinned Castillo.
 function monument(){
  if(!s.found||vistaFrame<.018)return;
  const {x,z,w,d,h}=PEAK;
  g.save();g.globalAlpha=Math.min(1,vistaFrame*4.2);
  const sand=['#c8c0a3','#b2b299','#a49f84','#b7b094','#c5b99c','#aaa891'];
  const moss=['#596e59','#677863','#7d8569','#8b8e73'];
  // Broad irregular terraces taper into a steep central staircase.
  for(let i=0;i<9;i++){
   const h0=i===0?0:36+(i-1)*52,h1=i===0?36:36+i*52;
   const a=x-w/2+i*31,b=x+w/2-i*31,c=z-d/2+i*22,e=z+d/2-i*24;
   polygon([[a,c,h1],[b,c,h1],[b,e,h1],[a,e,h1]],sand[(i+2)%6]);
   polygon([[b,c,h0],[b,e,h0],[b,e,h1],[b,c,h1]],i%2?'#7b8d7e':'#758879');
   polygon([[a,e,h0],[b,e,h0],[b,e,h1],[a,e,h1]],sand[i%6]);
   ln(...proj(a,e,h1),...proj(b,e,h1),'#dfd5adc8',1.45);
   for(let j=1;j<3;j++){
    const y=h0+(h1-h0)*j/3;
    ln(...proj(a,e,y),...proj(b,e,y),'#6b736855',.84);
    for(let u=a+17+j*11;u<b-19;u+=33){
     const shade=R(u+j+i*31);
     ln(...proj(u,e,y),...proj(u,e,y+14),'#777a6468',.8);
     if(shade>.69)polygon([[u,e+1,y],[Math.min(b,u+19),e+1,y+1],[Math.min(b,u+23),e+1,y+12],[u+4,e+1,y+8]],moss[(u|0)&3]+'a4');
     if(shade>.94&&Math.abs(u-x)>72){
      const a=proj(u,e+2,y+5),b=proj(u-4,e+3,y-11),c=proj(u+3,e+4,y-22);
      ln(...a,...b,'#657850a3',1.9);ln(...b,...c,'#5c754ab6',1.1);
     }
    }
   }
  }
  // Trees recolonising the lower terraces frame the stairway.
  for(const side of [-1,1])for(let i=0;i<5;i++){
   const tier=i%3;
   const a=x+side*(w*.5-48-i*35),b=z+d*.5-tier*24;
   const [u,v,k]=P(a,b,36+tier*52);
   if(u<-50||u>W+50||v<0||v>H)continue;
   const height=25+R(38+i+side)*36;
   ln(u,v,u+side*7*k,v-height*k,'#594e3c',4*k);
   for(let j=0;j<5;j++){
    const dx=(j-2)*11+Math.sin(scenery.time()+i)*2;
    oval(u+(dx+side*7)*k,v-(height+10-6*Math.abs(j-2))*k,15*k,12*k,
     ['#465d41','#667b40','#909648','#829048','#526c45'][j]);
   }
  }
  const stair=114;
  for(let i=0;i<33;i++){
   const y=(i+1)*13.8,e=z+d*.54-i*7.0,a=x-stair*.5+i*.47,b=x+stair*.5-i*.45;
   polygon([[a,e,y-13.8],[b,e,y-13.8],[b,e,y],[a,e,y]],i%4===0?'#abac96':'#898c77');
   polygon([[a,e,y],[b,e,y],[b,e-7,y],[a,e-7,y]],i%4===0?'#d8caa5':'#b9b497');
   if(i%3===0)ln(...proj(a,e,y),...proj(b,e,y),'#ece0baaa',1.13);
  }
  const capZ=z+37,capW=103,capD=68,capH=h;
  polygon([[x-capW/2,capZ,452],[x+capW/2,capZ,452],[x+capW/2,capZ,capH],[x-capW/2,capZ,capH]],'#c3b9a0');
  polygon([[x+capW/2,capZ,452],[x+capW/2,capZ-capD,452],[x+capW/2,capZ-capD,capH],[x+capW/2,capZ,capH]],'#758a7b');
  polygon([[x-capW/2,capZ,capH],[x+capW/2,capZ,capH],[x+capW/2,capZ-capD,capH],[x-capW/2,capZ-capD,capH]],'#d5d0b1');
  polygon([[x-17,capZ+1,453],[x+18,capZ+1,453],[x+18,capZ+1,482],[x-17,capZ+1,482]],'#4d6357');
  g.restore();
 }
 function morningBreath(){
  if(vistaFrame<.05)return;
  g.save();g.globalAlpha=Math.min(1,vistaFrame*2);
  const x=732-(s.cx-1030)*.24;
  const halo=g.createRadialGradient(x,56,1,x,56,300);
  halo.addColorStop(0,'#fff0c490');halo.addColorStop(.33,'#fbedbd3e');halo.addColorStop(1,'#e1e9be00');
  box(0,0,W,318,halo);
  const light=g.createLinearGradient(0,55,0,320);
  light.addColorStop(0,'#fff1c347');light.addColorStop(.49,'#fff0c333');light.addColorStop(1,'#fff1cc00');
  for(const [a,w,b] of [[-33,22,-195],[9,16,-138],[47,30,-100]]){
   const f=motionOff?0:Math.sin(s.timer*.35+a)*6;
   shape([[x+a,46],[x+a+w,46],[x+b+w*2+f,326],[x+b-w+f,326]],light);
  }
  g.restore();
 }
 function stela(x,z,split=false){
  const [u,v,k]=P(x,z);
  oval(u,v,17*k,5*k,'#213b3286');
  stone(x-12,z-10,23,17,split?28:38);
  if(split){ln(u-7*k,v-28*k,u+1*k,v-19*k,'#344a41',2.2*k);ln(u+1*k,v-19*k,u-2*k,v-12*k,'#344a41',1.9*k)}
  else{
   for(let i=0;i<3;i++){const y=v-(28-i*6)*k;ln(u-5*k,y,u+4*k,y,'#555f4f',1.4*k)}
  }
 }
 function labelAt(u,v,msg,ink='#fff2ca',big=false){
  g.font=(big?'800 16px':'700 14px')+' system-ui,sans-serif';g.textAlign='center';
  const width=g.measureText(msg).width+18;box(u-width*.5,v-16,width,23,'#152e2bf0');g.fillStyle=ink;g.fillText(msg,u,v);
 }
 function signage(v){
  const [[x,z],msg,side,ink]=v,[u,w,k]=P(x,z);
  if(dist([x,z],[s.x,s.z])>228)return;
  ln(u,w,u,w-31*k,'#48382e',2.6);labelAt(u+side*24,w-31*k,(side<0?'‹  ':'')+msg+(side>0?'  ›':''),ink);
 }
 // The Collector’s map briefly prints over the real road, centering the clue on the pavement.
 function printTrace(){
  if(!s.loops||s.found)return;
  const age=s.timer-(s.flash-.75),time=motionOff?1:fit(age/1.26,0,1);
  if(time>.99)return;
  g.save();g.globalAlpha=(1-time)*.65;
  const wash=g.createLinearGradient(0,164,0,457);wash.addColorStop(0,'#e3e1b300');wash.addColorStop(.55,'#e3e1b3');wash.addColorStop(1,'#e3e1b300');
  const line=pathSegments.find(q=>q.id==='loop').line;
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],w=26,n=Math.max(1,Math.hypot(u-x,v-z)),dx=(v-z)*w/n,dz=(x-u)*w/n;
   polygon([[x+dx,z+dz,1.8],[u+dx,v+dz,1.8],[u-dx,v-dz,1.8],[x-dx,z-dz,1.8]],wash);
   if(i%2!==0){
    const t=fit(time*(1+i*.11),0,1),[a,b,k]=P(x+(u-x)*t,z+(v-z)*t,2);
    ln(a-6*k,b-3*k,a+6*k,b+3*k,'#794340',1.8);ln(a-6*k,b+3*k,a+6*k,b-3*k,'#794340',1.8);
   }
  }
  g.restore();
 }
 function root(x,z,theta){
  const [u,v,k]=P(x,z);if(u<-80||u>W+80||v<130||v>H+30)return;
  oval(u,v,29*k,9*k,'#28382f75');
  g.save();g.translate(u,v);g.rotate(theta*.33);g.scale(k,k);
  g.lineCap='round';ln(-28,3,26,-1,'#4e4333',8);ln(-27,1,24,-3,'#ac875b',3);
  ln(-15,2,-23,8,'#68523b',3);ln(12,-2,21,-8,'#806341',3);g.restore();
 }
 function beacon(v,i){
  const [x,z]=v.p,[u,w,k]=P(x,z);if(u<-100||u>W+100||w<111||w>H+95)return;
  const got=Boolean(s.mask&(1<<i)),d=dist(v.p,[s.x,s.z]),a=1+(motionOff?0:Math.sin(s.timer*3+i)*.12);
  stela(x,z);
  oval(u,w,23*k*a,8*k*a,got?'#90b8a55e':v.ink+'70');
  if(!got&&d<220){
   oval(u,w-52*k,10*k,10*k,v.ink);g.font='800 '+Math.max(11,14*k)+'px system-ui';g.fillStyle='#15372e';g.textAlign='center';g.fillText(v.mark,u,w-48*k);
  }
  if(d<80)labelAt(u,w-92*k,got?'REPÈRE NOTÉ':'B · '+v.name,v.ink,true);
 }
 function bike(x,z,id,h,main){
  const [u,v,k]=P(x,z,h),p=P(x,z),moving=s.pace>24,face=s.face,side=face===1?s.flip:1,beat=s.beat+(main?0:1.55);
  const sp=main?.98:.81,bob=motionOff?0:Math.sin(beat)*Math.min(1.7,s.pace/150),sz=k*sp;
  const paint=id?'#eba658':'#8bd3b2',pedal=moving?Math.sin(beat)*5:0,wheel=moving?beat:0;
  oval(p[0],p[1]+3,24*sz,6*sz,'#18332881');
  g.save();g.translate(u,v+bob);g.scale(sz*side,sz);
  if(face===1){
   for(const a of [-20,20]){
    oval(a,-9,10,11,'#172a30');oval(a,-9,7.6,8.6,'#a1a99a');oval(a,-9,5.9,6.8,'#465d54');
    for(let i=0;i<3;i++){const t=wheel+i*Math.PI/3;ln(a+Math.cos(t)*6,-9+Math.sin(t)*7,a-Math.cos(t)*6,-9-Math.sin(t)*7,'#b3bbae',.8)}
   }
   ln(-20,-9,-8,-24,paint,3.8);ln(-8,-24,5,-11,paint,3.3);ln(-20,-9,5,-11,paint,3.1);
   ln(-8,-24,13,-23,paint,3.2);ln(5,-11,13,-23,paint,3.1);ln(20,-9,13,-23,'#b3ac92',2.45);
   ln(13,-23,10,-29,'#b7b19c',2.3);ln(8,-29,16,-30,'#302f2a',3);ln(-12,-25,-6,-25,'#253630',3);
   ln(-8,-33,1+pedal*.6,-24,'#1b3852',7);ln(1+pedal*.6,-24,3+pedal*.4,-13+pedal*.6,'#355d78',5);
   ln(2+pedal*.4,-13+pedal*.6,9+pedal*.4,-13+pedal*.6,'#c7c7b1',3);
  }else{
   const rear=face===2;
   oval(0,-7,4.4,11,'#18292e');oval(0,-7,1.3,9,'#757e72');oval(0,-20,3.3,9,'#182b30');
   ln(0,-8,0,-28,paint,4);ln(-12,-26,12,-26,'#545d59',2.2);
   ln(-7,-31,-10,-20+pedal,'#2c5069',6);ln(7,-31,10,-20-pedal,'#375c73',6);
   ln(-10,-20+pedal,-9,-12+pedal,'#23425b',5);ln(10,-20-pedal,9,-12-pedal,'#23425b',5);
   ln(-12,-11+pedal,-7,-13+pedal,'#c7c7b1',3);ln(7,-13-pedal,12,-11-pedal,'#c7c7b1',3);
   if(rear)oval(0,-14,2.4,3.5,'#dc8b66');
  }
  g.save();g.translate(face===1?2:0,-24);g.rotate(face===1?.14:0);
  if(ready(turns))g.drawImage(turns,face*112,id*128,112,83,-31,-46,62,47);
  else{oval(0,-30,10,12,'#d7ad79');box(-7,-20,14,20,id?'#e5af53':'#376673')}
  g.restore();
  if(face===1){ln(4,-42,8,-35,'#9b674d',4);ln(8,-35,13,-30,'#d6a177',3.3)}
  g.restore();
 }
 function birdAt(){
  const u=s.timer;
  const q=[s.x,s.z];
  let p=dist(q,LOOP)<172&&open()?PASS:dist(q,FORK)<158?M([746,450]):[s.x+49,s.z-59];
  if(s.found){
   const line=pathSegments.find(t=>t.id==='escape').line;
   const current=track(...q),k=line.findIndex(v=>dist(v,q)<100);
   p=dist(q,REVEAL)<200||s.z<REVEAL[1]?[s.x+45,s.z-130]:k>=0?[line[Math.min(k+1,line.length-1)][0],line[Math.min(k+1,line.length-1)][1]+35]:[current.u+31,s.z-91];
  }
  const [x,z,k]=P(p[0]+(motionOff?0:Math.sin(u*2.05)*11),p[1],54+(motionOff?0:Math.cos(u*2.3)*6));
  if(!ready(cast)){oval(x,z,9*k,7*k,'#dad8b9');return}
  g.save();g.translate(x,z);g.scale(k*.5,k*.5);drawMiettePose(cast,motionOff?0:Math.floor(u*8)%2,72,78,-39,false);g.restore();
 }
 function water(){
  if(s.z<800||s.x<975)return;
  const shore=[[2156,1044],[2298,823],[2950,592],[3170,2342],[2483,2292],[2224,1939],[2136,1696],[2105,1425]];
  polygon(shore.map(v=>[...v,0]),'#678d79');
  polygon(shore.map(([x,z],i)=>[x+(i===2||i===3?0:23),z,1]),'#4c8f89');
  polygon([[2281,1100,1],[2700,900,1],[3118,1380,1],[3048,2155,1],[2255,1918,1],[2195,1532,1]],'#4e9a98');
  for(let j=0;j<93;j++){
   const x=2195+R(j*11)*650,z=1010+R(j*11+8)*1150,r=R(j*11+3);
   const a=x+(motionOff?0:Math.sin(s.timer*.85+j)*3);
   const p=P(a,z,1);if(p[0]<-64||p[0]>W+50||p[1]>H+20||p[1]<122)continue;
   ln(p[0],p[1],p[0]+(6+r*40)*p[2],p[1]-1,r>.57?'#cdf2c993':'#9ddfc585',p[2]*1.3);
  }
 }
 function drawSky(){
  const sky=g.createLinearGradient(0,0,0,170);
  sky.addColorStop(0,'#8aaba0');sky.addColorStop(.60,'#d0cc9e');sky.addColorStop(1,'#b3c2a0');
  box(0,0,W,H,sky);
  for(let k=0;k<3;k++){
   let ridge=[[0,205]];
   for(let x=-32;x<=W+32;x+=16){const d=x+s.cx*(.06+k*.04);ridge.push([x,93+k*15+Math.sin(d*.022+k)*11+Math.sin(d*.062)*5])}
   ridge.push([W,205]);shape(ridge,['#819c86','#6f917a','#597e69'][k]);
  }
  const earth=g.createLinearGradient(0,119,0,H);
  earth.addColorStop(0,'#638571');earth.addColorStop(.42,'#50745b');earth.addColorStop(1,'#45634c');
  box(0,125,W,H-125,earth);
  if(vistaFrame>.06){
   // Valleys of canopy, in layers, with an opening cut through the foreground grove.
   const greens=['#8ba69a','#79968a','#5d796c','#4f705e','#456b56','#3c5e4d'];
   for(let row=0;row<greens.length;row++){
    const span=20+row*4,base=116+row*28+vistaFrame*22,shift=s.cx*(.043+row*.026);
    const line=[[-30,base+64]];
    for(let i=-2;i<=W/span+2;i++){
     const x=i*span,n=R(i+row*178+Math.floor(shift/span)),u=x-shift%span;
     line.push([u,base+Math.sin((u+shift)*.009+row)*14-n*(18+row*4)]);
    }
    line.push([W+60,base+57]);shape(line,greens[row]);
    for(let i=-2;i<=W/span+2;i++){
     const u=i*span-shift%span,n=R(i+row*178+Math.floor(shift/span)),y=base+Math.sin((u+shift)*.009+row)*14-n*(18+row*4);
     oval(u,y+4,span*.72,9+row*2,greens[row]);
    }
   }
  }
 }
 function dialEnd(dial,angle,length){
  return [dial.p[0]+Math.sin(angle)*length,dial.p[1]-Math.cos(angle)*length];
 }
 function clearingFloor(){
  if(!s.revealed||dist([s.x,s.z],EXIT)>570)return;
  const [x,z]=EXIT;
  const heart=Array.from({length:12},(_,i)=>{
   const a=i/12*Math.PI*2;
   return [x+Math.cos(a)*210,z+Math.sin(a)*210,.9];
  });
  polygon(heart,'#858976');
  // Concentric stone and grass borders around the three dials.
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12;
   const point=(angle,r)=>[x+Math.cos(angle)*r,z+Math.sin(angle)*r,1.4];
   polygon([point(a,212),point(a+.25,212),point(a+.25,225),point(a,225)],i%3?'#798558':'#b4ac80');
   if(i%3===0){
    const [u,v,k]=P(...point(a,228));
    for(let j=-2;j<=2;j++){
     const tip=u+k*(j*8+3*Math.sin(scenery.time()*2+i));
     shape([[u-4*k,v],[tip,v-k*(24-3*Math.abs(j))],[u+4*k,v]],j%2?'#427a50':'#80a654');
    }
   }
  }
  for(let i=0;i<42;i++){
   const angle=i*2.39996,r=180*Math.sqrt((i+.5)/42);
   const a=x+Math.cos(angle)*r,b=z+Math.sin(angle)*r,w=12+R(i+77)*12;
   polygon([[a,b,1.1],[a+w,b-2,1.1],[a+w*.92,b+7,1.1],[a+2,b+9,1.1]],i%2?'#a29d7e':'#727f68');
  }
  for(let i=0;i<36;i++){
   const a=(i/36)*Math.PI*2;
   const near=[x+Math.cos(a)*199,z+Math.sin(a)*199,1.3];
   const far=[x+Math.cos(a+.12)*199,z+Math.sin(a+.12)*199,1.3];
   ln(...proj(...near),...proj(...far),'#b6ad86a4',2.4);
  }
  dials.forEach((dial,i)=>{
   const angle=dial.angles[dial.target];
   const from=dialEnd(dial,angle,23);
   const to=dialEnd(dial,angle,100);
   const on=aligned(dial,i);
   for(let j=0;j<7;j++){
    const a=26+j*11;
    const p=dialEnd(dial,angle,a),q=dialEnd(dial,angle,a+6);
    ln(...proj(...p,1.7),...proj(...q,1.7),'#f8eab9cc',3.3);
   }
   if(on){
    ln(...proj(...from,1.9),...proj(...to,1.9),dial.ink+'68',13);
    ln(...proj(...from,2.1),...proj(...to,2.1),dial.ink,3.8);
   }
   if(solved()){
    const age=s.timer-s.solvedAt;
    const progress=motionOff?1:fit((age-.12*i)/1.2,0,1);
    const bolt=to.map((c,j)=>c+(EXIT[j]-c)*progress);
    ln(...proj(...to,2.2),...proj(...bolt,2.2),dial.ink+'64',12);
    ln(...proj(...to,2.8),...proj(...bolt,2.8),'#fff0c8',3);
   }
  });
  if(solved()){
   const [u,v,k]=P(x,z,2);
   const wave=motionOff?1:1+Math.sin(s.timer*2.8)*.16;
   oval(u,v,48*k*wave,15*k*wave,'#f9d687a0');
  }
 }
 function glyph(u,v,dial,size){
  g.font='800 '+Math.max(14,size)+'px system-ui';
  g.textAlign='center';
  g.fillStyle='#192e26';
  g.fillText(dial.mark,u,v);
 }
 function drawDial(dial,i){
  const [x,z]=dial.p,[u,v,k]=P(x,z);
  if(u<-75||u>W+75||v<110||v>H+55)return;
  const on=aligned(dial,i);
  const angle=dial.angles[s.dialTurns[i]];
  const base=dialEnd(dial,angle,19),tip=dialEnd(dial,angle,58);
  const left=[tip[0]-Math.sin(angle+.53)*16,tip[1]+Math.cos(angle+.53)*16];
  const right=[tip[0]-Math.sin(angle-.53)*16,tip[1]+Math.cos(angle-.53)*16];
  const ink=on?dial.ink:'#fff2d6';
  ln(...proj(...base,10),...proj(...tip,10),'#263b30',8);
  ln(...proj(...base,10),...proj(...tip,10),ink,4);
  polygon([[...tip,10],[...left,10],[...right,10]],ink);
  stone(x-17,z-14,34,26,34);
  oval(u,v-41*k,Math.max(8,12*k),Math.max(8,12*k),dial.ink);
  glyph(u,v-37*k,dial,16*k);
  const [a,b]=dialEnd(dial,dial.angles[dial.target],106);
  const [tx,ty,scale]=P(a,b,2);
  oval(tx,ty,15*scale,8*scale,dial.ink);
  glyph(tx,ty+4*scale,dial,14*scale);
  if(on){
   const t=motionOff?1:fit((s.timer-s.dialAt[i])/.72,0,1);
   g.save();
   g.strokeStyle=dial.ink;
   g.lineWidth=2;
   g.globalAlpha=1-t;
   g.beginPath();
   g.ellipse(u,v,19*k+38*t*k,8*k+17*t*k,0,0,Math.PI*2);
   g.stroke();g.restore();
  }
  if(dist([s.x,s.z],dial.p)<83&&!solved())labelAt(u,v-91*k,on?'PISTE RELIÉE':'B · '+dial.name.toUpperCase(),dial.ink,true);
 }
 function paint(){
  drawSky();
  scenery.rays(290-s.cx*.04,-25,375,'#fff6b833');
  soilNear(s.cx,s.cz,([x,z,w,d,i])=>{
   const [u,v,k]=P(x,z);if(u+w*k<0||u-w*k>W||v<141||v-d*k>H)return;
   oval(u,v,w*k,d*k*.46,['#77865c3b','#3358482e','#9a946036'][i]);
  });
  water();
  for(const v of trails)if(!VISTA_GATE.has(v.id)||s.mask>0)trail(v,VISTA_GATE.has(v.id)&&s.found);
  printTrace();
  specksNear(s.cx,s.cz,([x,z,r,shade])=>{
   const [u,w,k]=P(x,z,.9);if(u<-12||u>W+12||w<125||w>H+8)return;
   if(r>.59)oval(u,w,2+k*r*3,.83+k*r,shade>2?'#bdb28c75':'#254a3b8c');else if(shade<3)ln(u,w,u-2*k,w-3*k,'#a2ac756e',.9);
  });
  if(s.z<1550)ruins();
  monument();morningBreath();clearingFloor();
  if(!s.revealed){
   const t=scenery.time();
   for(let i=0;i<(renderTier?13:6);i++){
    const u=((i*193-s.cx*.27+t*12)%1050+1050)%1050-45;
    const v=(i*79+t*22)%420+82;
    const w=6*Math.sin(i+t*3);
    shape([[u-w,v-3],[u+2,v-3],[u+w,v+4],[u,v+2]],'#fbe285aa');
   }
  }
  for(const [x,z,t] of roots)root(x,z,t);
  leavesNear(s.cx,s.cz,([x,z,id,h])=>tree(x,z,id,h));
  const [u,v]=P(s.x,s.z,s.y),sort=[];
  const clearingVisible=s.revealed&&dist([s.x,s.z],EXIT)<290;
  const markers=clearingVisible?[EXIT,...dials.map(dial=>dial.p)].map(p=>[p[1],...P(...p,27)]):[];

  treesNear(s.cx,s.cz,([x,z,id,h])=>{
   const [px,base,k]=P(x,z),tw=h*k;
   if(px+tw<0||px-tw>W||base<117||base-tw>H+20)return;
   const blocked=z>s.z+5&&v>base-tw&&v<base+4&&Math.abs(u-px)<tw*.39;
   const hidesMarker=markers.some(([depth,x,y])=>z>depth&&Math.abs(x-px)<tw*.36&&y>base-tw&&y<base);
   if(blocked||hidesMarker)return;
   const mist=.53+fit((z-s.z+1250)/650,0,1)*.47;
   sort.push([z,()=>tree(x,z,id,h,mist)]);
  });
  for(let i=0;i<beacons.length;i++)sort.push([beacons[i].p[1],()=>beacon(beacons[i],i)]);
  sort.push([LOOP[1],()=>stela(...LOOP,true)],[FORK[1],()=>{
   const p=[FORK[0]-37,FORK[1]+13],q=P(...p);
   if(q[1]>116&&q[1]<H+56&&q[0]>-85&&q[0]<W+85){
    stone(p[0]-23,p[1]-13,45,24,12);stela(...p);
    ln(q[0]-8,q[1]-26*q[2],q[0]+7,q[1]-26*q[2],'#a46b43',2.2);
   }
  }]);
  if(s.revealed&&dist([s.x,s.z],EXIT)<570){
   dials.forEach((dial,i)=>sort.push([dial.p[1],()=>drawDial(dial,i)]));
   sort.push([EXIT[1],()=>{
    stela(...EXIT);
    const [x,z,k]=P(...EXIT,24);
    ln(x-6*k,z+14*k,x+7*k,z-14*k,'#594e30',5*k);
    oval(x+7*k,z-14*k,4*k,4*k,'#edc56b');
    if(dist([s.x,s.z],EXIT)<125){
     const [a,b]=P(...EXIT,71);
     labelAt(a,b,solved()?'B · LIRE LA CARTE':'INÈS · B','#fbd0ae',true);
    }
   }]);
  }
  for(const p of s.revealed?[EXIT]:s.found?[]:[START])sort.push([p[1],()=>{
   if(!ready(cast))return;
   const [x,z,k]=P(p[0]-21,p[1]-12),w=61*k,h=76*k;
   g.drawImage(cast,304,0,152,160,x-w/2,z-h,w,h);
  }]);
  sort.push([s.fz,()=>bike(s.fx,s.fz,1-hero,0,false)],[s.z,()=>bike(s.x,s.z,hero,s.y,true)]);
  sort.sort((a,b)=>a[0]-b[0]);for(const [,f] of sort)f();birdAt();
  for(const v of signs)signage(v);
  if(!s.revealed&&s.found){
   const tunnel=g.createLinearGradient(0,56,0,H);
   tunnel.addColorStop(0,'#133b3655');tunnel.addColorStop(.71,'#1a453d28');tunnel.addColorStop(1,'#132f2a13');
   box(0,0,W,H,tunnel);
  }
  if(s.z<1070){
   const mist=g.createLinearGradient(0,80,0,295);
   mist.addColorStop(0,'#bed2c500');mist.addColorStop(.46,'#bad0c047');mist.addColorStop(1,'#bad0c000');
   box(0,80,W,215,mist);
  }
  if(s.revealed){
   const [x,z,k]=P(...EXIT);
   if(z>129&&z<H+30&&!solved())oval(x,z,46*k,13*k,'#eddda649');
   const age=s.timer-s.revealAt,a=Math.min(1,Math.max(0,(age-1.10)/.75),Math.max(0,(6.4-age)/.72));
   if(a>0){
    g.save();g.globalAlpha=a;g.textAlign='center';g.fillStyle='#ffedc5';
    g.font='800 16px system-ui';g.shadowBlur=6;g.shadowColor='#182f29';
    g.fillText('NOHOCH MUL',W/2,38);
    g.font='600 11px system-ui';g.fillText('AU-DELÀ DE LA CANOPÉE',W/2,55);g.restore();
   }
  }
  const memory=s.revealed?M([570,-607]):M([100,648]);
  mietteSecrets.paint(s.revealed?"2-2":"2-1",...P(...memory,30));
  if(!motionOff&&s.slope>.12&&s.pace>320){
   g.save();g.globalAlpha=s.slope*Math.min(1,(s.pace-320)/170);
   for(let j=0;j<27;j++){
    const a=j*2.4,f=.58+((s.timer*1.6+j*.37)%1)*.6,dx=610*Math.cos(a),dy=335*Math.sin(a);
    ln(480+dx*f,238+dy*f,480+dx*(f+.14),238+dy*(f+.14),'#ffe79972',2)
   }
   g.restore()
  }
  if(s.flash>s.timer&&!motionOff)box(0,0,W,H,s.found?'#f7efa52a':'#d7e8d725');
  if(s.stamp&&s.timer-s.stamp.at<.85){
   const age=s.timer-s.stamp.at,b=beacons[s.stamp.i],[x,z,k]=P(...b.p);
   g.save();g.globalAlpha=1-age/.85;
   g.beginPath();g.strokeStyle=b.ink;g.lineWidth=2;g.ellipse(x,z,(18+age*62)*k,(5+age*18)*k,0,0,Math.PI*2);g.stroke();g.restore();
  }
 }
 $('#cobaEntry').onclick=intro;
 $('#cobaBack').onclick=()=>{menu();$('#cobaEntry')?.focus?.()};
 $('#cobaCamille').onclick=()=>{hero=0;start()};
 $('#cobaClara').onclick=()=>{hero=1;start()};
 if(query.get('chapitre')==='2')intro();
 return {intro,paint,tick,hud,clear,start,pause,jump,act,clearingOpen,revisitClearing,isComplete:()=>s.completed||recollect(),snapshot:()=>({...s,vistaFrame,joy:[jx,jz]})};
})();
