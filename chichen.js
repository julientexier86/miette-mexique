'use strict';
window.chichen=(()=>{
 const BASE_YAW=.46,REAR_YAW=2.22,PP=1.09,VH=.95,DH=.34,FOCUS=275;
 let CX=Math.cos(BASE_YAW),SX=Math.sin(BASE_YAW);
 // The monument has its own scale; the surrounding routes and characters don't.
 const monumentX=x=>618+(x-618)*1.375,monumentZ=z=>130+(z-130)*1.225,monumentH=h=>h*2.26;
 const MIRROR={x:618,z:322,h:55},TARGET={x:monumentX(621),z:monumentZ(50),h:monumentH(152)},LOCK_RADIUS=22;
 const turns=new Image();turns.src='./turnarounds.webp';
 const walking=new Image();walking.src='./chichen-movement.webp';
 const flora=new Image();flora.src='./chichen-flore.webp';
 const cast=new Image();cast.src='./chichen-personnages.webp';
 const horizonArt=artAsset('chichen-aube.webp'),yardArt=artAsset('chichen-parvis.webp');
 const bounds={a:-782,b:1520,c:-742,d:835};
 const plazaWest=-98;
 const ARENA={a:1035,b:1501,c:-696,d:-443};
 const ENTRY={id:'finale',x:1108,z:-453,h:0,name:'Suivre Miette',r:59};
 const REPLAY={id:'replay',x:1108,z:-453,h:0,name:'Revoir la finale',r:54};
 const COLLECTOR={x:1262,z:-652};
 const FILM=[
  {id:'relay',idx:0,x:1211,z:-492,h:0,name:'Armer le relais ouest',r:38},
  {id:'relay',idx:1,x:1316,z:-563,h:0,name:'Armer le relais nord',r:38},
 ];
 const MACHINE={id:'machine',x:1411,z:-654,h:77,name:'Ouvrir la chambre noire',r:44};
 const POST={a:1320,b:1470,c:-682,d:-608,h:77,kind:'deck'};
 const STAIRS=Array.from({length:6},(_,i)=>({a:1391,b:1444,c:-518-(i+1)*15,d:-518-i*15,h:(i+1)*11,kind:'step'}));
 const MARK_R=42, FLASH_DELAY=1.22;
 const insideArena=(x,z)=>x>ARENA.a+8&&x<ARENA.b-7&&z<ARENA.d+11&&z>ARENA.c+3;
 const PYR={a:monumentX(465),b:monumentX(771),c:monumentZ(-127),d:130}, ALL=31;
 const DIALS=[
  {id:'dawnDial',idx:0,x:632,z:568,h:0,r:68,name:'Pierre du sud',want:0,ink:'#ffd98c'},
  {id:'dawnDial',idx:1,x:388,z:41,h:0,r:68,name:'Pierre de l’ouest',want:1,ink:'#ffb796'},
  {id:'dawnDial',idx:2,x:652,z:-489,h:0,r:68,name:'Pierre du nord',want:2,ink:'#b7f4ce'}
 ];
 const DAWN={id:'dawnStamp',x:818,z:501,h:0,r:60,name:'Prendre le cachet de l’aube'};
 const GATE={id:'sunGate',x:705,z:169,h:0,r:46,name:'Passage secret'};
 const VAULT={a:369,b:1100,c:-421,d:704}, EXIT={id:'sunExit',x:620,z:666,h:0,r:50,name:'Retour à la pyramide'};
 const WILD_EXIT={id:'wildExit',x:1041,z:-351,h:0,r:49,name:'Sortie vers la jungle'};
 const WILD_ENTRY={id:'wildEntry',x:146,z:-498,h:0,r:48,name:'Raccourci vers la galerie'};
 const WILD_FORK={id:'wildFork',x:49,z:-452,h:0,r:59,name:'Écouter Miette'};
 const WILD_LIGHTS=[
  {id:'wildLight',idx:0,x:-356,z:-626,h:0,r:53,name:'Lanterne de la Canopée',ink:'#ffce82'},
  {id:'wildLight',idx:1,x:-380,z:-277,h:0,r:53,name:'Lanterne du Ruisseau',ink:'#a8f4dc'}
 ];
 const WILD_LOOK={id:'wildLook',x:-641,z:-445,h:0,r:59,name:'Balise de Miette'};
 const BOARD={id:'missionBoard',x:489,z:611,h:0,r:54,name:'Carnet de la pyramide'};
 const FOREST_TRAILS=[
  [[164,-459],[49,-452],[-53,-515],[-133,-603],[-250,-668],[-356,-626],[-456,-617],[-570,-555],[-641,-445]],
  [[49,-452],[-57,-372],[-143,-314],[-254,-304],[-380,-277],[-494,-301],[-596,-359],[-641,-445]]
 ];
 const BACK_TRAIL=[[49,-452],[133,-379],[208,-303],[298,-224],[390,-157],[393,72],[367,204],[319,383],[340,477],[416,555],[489,611]];
 const branch=[
  [796,965,-332,-239],
  [941,1085,-387,-249]
 ];
 const branchMarks=[[773,-269],[823,-277],[866,-284],[908,-287],[952,-287],[989,-296],[1027,-318],[1041,-351]];
 const ALTAR={id:'sunAltar',x:620,z:-294,h:0,r:63,name:'Observer la fresque'};
 const GLYPH_CLUE=[
  {id:'vaultRune',idx:0,x:757,z:79,h:0,r:49,name:'Plume',color:'#f9cb94',note:392},
  {id:'vaultRune',idx:1,x:574,z:326,h:0,r:47,name:'Eau',color:'#93eedb',note:523},
  {id:'vaultRune',idx:2,x:514,z:-207,h:0,r:48,name:'Soleil',color:'#ffe18d',note:659}
 ];
 const GALLERY_STAMP={id:'galleryStamp',x:760,z:-311,h:0,r:48,name:'Cachet de la Galerie'};
 const clueText='Plume → Eau → Soleil';
 const CARDINAL=[[0,-1],[1,0],[0,1],[-1,0]];
 const DIAL_START=[3,3,1];
 const glyphOrder=['jaguar','soleil','eau'];
 const glyphNames={jaguar:'Jaguar',soleil:'Soleil',eau:'Eau'};
 const echoSlabs=[
  {a:519,b:580,c:-352,d:-292,h:0,kind:'echo',note:0},
  {a:622,b:679,c:-410,d:-354,h:24,kind:'echo',note:1},
  {a:729,b:791,c:-350,d:-293,h:38,kind:'echo',note:2},
 ];
 const MISSION_MARKS=[[514,342,1],[618,322,2],[817,306,4],[252,-13,8],[661,-341,16]];
 const KEY='miette-chichen-missions-1';
 const pyramidHit=(x,z)=>x>PYR.a-5&&x<PYR.b+5&&z>PYR.c-5&&z<PYR.d+5;
 const plazaMap=$('#chichenMap'),mctx=plazaMap?.getContext?.('2d');
 const deck={a:359,b:664,c:265,d:461,h:55,kind:'deck'};
 const steps=Array.from({length:5},(_,i)=>({a:454,b:566,c:461+i*17,d:478+i*17,h:55-11*i,kind:'step'}));
 const low={a:694,b:830,c:344,d:373,h:27,kind:'wall'};
 const rampart={a:124,b:267,c:290,d:347,h:29,kind:'ruin'};
 const small={a:776,b:876,c:211,d:281,h:20,kind:'ruin'};
 const galleryWalls=[
  {a:113,b:354,c:-133,d:-112,h:67,kind:'gallery'},
  {a:114,b:136,c:-108,d:-14,h:49,kind:'gallery'},
  {a:329,b:351,c:-113,d:-28,h:56,kind:'gallery'},
  {a:115,b:174,c:53,d:74,h:35,kind:'gallery'},
  {a:285,b:347,c:53,d:74,h:35,kind:'gallery'},
 ];
 const eastWalls=[
  {a:928,b:952,c:-207,d:162,h:34,kind:'wall'},
  {a:1120,b:1153,c:-275,d:-54,h:44,kind:'wall'},
  {a:1120,b:1153,c:38,d:216,h:29,kind:'wall'},
 ];
 const walkables=[deck,...steps,low,rampart,small,...galleryWalls,...eastWalls,...echoSlabs,POST];
 const contacts=[
  {id:'ines',x:514,z:342,h:55,name:'Parler à Inès',r:59},
  {id:'reflet',...MIRROR,name:'Orienter le réflecteur',r:69},
  {id:'cachet',x:817,z:306,h:0,name:'Prendre la carte',r:55},
  {id:'stele',x:245,z:35,h:0,name:'Lire la stèle',r:49},
  {id:'glyph',glyph:'eau',x:170,z:-56,h:0,name:'Activer le glyphe Eau',r:34},
  {id:'glyph',glyph:'jaguar',x:242,z:-64,h:0,name:'Activer le glyphe Jaguar',r:36},
  {id:'glyph',glyph:'soleil',x:306,z:-52,h:0,name:'Activer le glyphe Soleil',r:34},
  ...echoSlabs.map(v=>({id:'echo',note:v.note,x:(v.a+v.b)/2,h:v.h,z:(v.c+v.d)/2,name:'Faire sonner la dalle',r:33})),
 ];
 const PAL={
  deck:['#e8c38e','#b0816e','#92666a','#d7af80'],
  step:['#f3d09a','#b78e76','#9b6b6d','#d5a77f'],
  wall:['#d8bd90','#97776b','#85616b','#bfa686'],
  ruin:['#c9b091','#9a826f','#87726d','#b99b80'],
  far:['#cbaf95','#a78b86','#867181','#d5b39a'],
  litStone:['#e4be89','#bd9279','#9b6b72','#efcf9a'],
  litRose:['#e8bb91','#c0877e','#a87179','#f0c797'],
  litMoss:['#dbbe91','#ad9a79','#8c8d74','#e5cd9f'],
  gallery:['#b8a484','#8c806f','#776d6a','#dbc8a3'],
  echo:['#8bb2a0','#648c88','#57777a','#ced3ac']
 };
 function load(){
  try{const n=JSON.parse(mietteSave.getItem(KEY));if(n&&Number.isInteger(n.seen))return {seen:n.seen&ALL,relays:Number(n.relays)&3,done:n.done===true,
   dial:DIAL_START.map((v,i)=>Number.isInteger(n.dial?.[i])?n.dial[i]&3:v),dawnStamp:n.dawnStamp===true,sunRelief:n.sunRelief===true,
   galleryStep:n.sunRelief===true?clip(Number.isInteger(n.galleryStep)?n.galleryStep:0,0,3):0,galleryStamp:n.sunRelief===true&&n.galleryStamp===true,
   wildRoute:n.galleryStamp===true&&n.wildRoute===true,forestStarted:n.forestStarted===true,
   forestLights:Number(n.forestLights)&3,forestDone:n.forestDone===true,boardVisited:n.boardVisited===true,help:n.missionGuide!==false,
   glyph:n.seen&8?3:clip(Number(n.glyphStep)||0,0,2)|0,echo:n.seen&16?7:Number(n.echoMask)&7};}catch{}
  return {seen:0,relays:0,done:false,dial:DIAL_START.slice(),dawnStamp:false,sunRelief:false,galleryStep:0,galleryStamp:false,wildRoute:false,forestStarted:false,forestLights:0,forestDone:false,boardVisited:false,help:true,glyph:0,echo:0};
 }
 function persist(){mietteAwards.temple(s);if(s.done)mietteAwards.earn("1-3",mietteAwards.templeMedal());try{mietteSave.setItem(KEY,JSON.stringify({seen:s.seen,relays:s.relays,done:s.done,dial:s.dial,dawnStamp:s.dawnStamp,sunRelief:s.sunRelief,galleryStep:s.galleryStep,galleryStamp:s.galleryStamp,wildRoute:s.wildRoute,
  forestStarted:s.forestStarted,forestLights:s.forestLights,forestDone:s.forestDone,boardVisited:s.boardVisited,missionGuide:s.help,glyphStep:s.glyph,echoMask:s.echo}));
  if(!s.done)gameCheckpoint.saveHero('chichen');
 }catch{}}
 const make=({seen,relays,done,dial,dawnStamp,sunRelief,galleryStep,galleryStamp,wildRoute,forestStarted,forestLights,forestDone,boardVisited,help,glyph,echo}=load())=>({x:461,z:724,y:0,vx:0,vz:0,vy:0,face:1,floor:0,ground:true,coyote:.12,buffer:0,gate:.25,
  dial,dawnStamp,turns:[null,null,null],hintBird:{x:549,z:644,face:1},dawnGlow:-1,lightShow:null,doorReveal:-1,sunRelief,galleryStep,galleryStamp,wildRoute,vault:null,visitedVault:false,portalFade:-10,wildArrival:-10,
  forestStarted,forestLights,forestDone,boardVisited,help,finalGuide:false,forestSpark:-10,storySeen:new Set(),storyQueue:[],story:null,steleSeen:glyph>0,glyph,glyphPulse:null,echo,echoAt:[-9,-9,-9],guideNav:null,film:null,
  cx:600,cz:585,fx:413,fz:730,fy:0,scale:1,seen,notice:'',until:0,hud:'',t:0,viewAngle:.48,followAngle:.48,introFade:0,cameraYaw:BASE_YAW,inputYaw:null,gait:0,followGait:2.1,landing:0,jumpFX:makeJumpFX(),dust:[],followPace:0,aim:false,ax:-92,ay:59,relays,done,duel:false,shot:null,flash:null});
 let s=make(),stickId=null,joyX=0,joyZ=0,lastPaint=[],lens=1,clearView=[],focusLabel=null,viewDrop=0,worldBleed=0;
 const stick=$('#stick');
 const tell=(text,t=3)=>{s.notice=text;s.until=clock+t};
 function cameraYaw(yaw){s.cameraYaw=yaw;CX=Math.cos(yaw);SX=Math.sin(yaw);}
 function rearWeight(){
  if(s.aim||s.duel||s.vault||inForest())return 0;
  return smooth((PYR.c+15-s.z)/128)*(1-smooth((Math.abs(s.x-618)-268)/222));
 }
 function followYaw(dt){
  const target=lerp(BASE_YAW,REAR_YAW,rearWeight());
  const yaw=motionOff?target:lerp(s.cameraYaw,target,1-Math.exp(-dt*5.2));
  if(yaw!==s.cameraYaw)cameraYaw(yaw);
 }
 function rearCamera(r){return [s.x-SX*70*r,s.z-CX*70*r];}
 function storyCue(key,speaker,text){
  if(s.storySeen.has(key))return;
  s.storySeen.add(key);
  s.storyQueue.push({speaker,text});
 }
 function updateStory(){
  const el=$('#storyCue');
  if(mode!=='play'||s.aim){el.hidden=true;return}
  if(s.story&&s.t>=s.story.until){s.story=null;el.hidden=true}
  if(!s.story&&s.storyQueue.length){
   const note=s.storyQueue.shift();
   s.story={...note,until:s.t+clip(2.1+note.text.length*.031,3.8,6.45)};
   $('#storySpeaker').textContent=note.speaker;$('#storyLine').textContent=note.text;
   el.dataset.speaker=note.speaker.toLowerCase();
  }
  if(el.hidden===Boolean(s.story))el.hidden=!s.story;
 }
 function storyLocations(){
  if(s.vault||s.duel)return;
  if(!(s.seen&8)&&gapTo(contacts[3])<137)storyCue('glyph-arrival','Clara','Miette s’arrête devant la stèle. Regarde, les trois dessins sont reliés !');
  if(!(s.seen&16)&&s.z< -199&&s.z>-480&&s.x>453&&s.x<868)
   storyCue('echo-arrival','Camille','Les pierres ne sonnent pas pareil. Et si on les faisait toutes résonner ?');
  if((s.seen&2)&&!s.done&&gapTo(ENTRY)<175)
   storyCue('finale-arrival','Inès','Voilà sa chambre noire. Attention, il va essayer de vous prendre dans son flash !');
  if(s.forestDone&&gapTo(BOARD)<130)
   storyCue('return','Clara','On a retrouvé le chemin ! Voyons ce que Miette voulait nous montrer autour de la pyramide.');
 }
 function intro(){
  if(!campaignGate(2))return;
  level=2;s=make();
  if(!s.done&&mietteSave.getItem(KEY))gameCheckpoint.restoreHero('chichen');
  cameraYaw(BASE_YAW);lens=1;display('screen');hud(true);
  panel('CHICHÉN ITZÁ · EXPLORATION LIBRE','Les chemins de l’aube',
   (s.done?'La finale est terminée. Tu peux la revoir au nord-est ou continuer les découvertes du Carnet.':
    s.seen&2?'La finale est ouverte au nord-est. Touche Carnet pour la rejoindre ou poursuivre les découvertes.':
    'Commence par le réflecteur de la terrasse sud. Il ouvre la finale au nord-est. Touche Carnet pour choisir la suite.')+
    '\n\nSur ordinateur : flèches, espace pour sauter, E pour agir.',
   'Explorer avec '+(hero?'Clara':'Camille'),start,
   'Explorer avec '+(hero?'Camille':'Clara'),()=>{hero=1-hero;start()});
 }
 function start(){
  if(!campaignGate(2))return;
  level=2;s=make();cameraYaw(BASE_YAW);lens=1;s.introFade=motionOff?0:1;tell(s.forestDone&&!s.boardVisited?'De retour sur le parvis : ouvre le carnet avec B pour voir ce qu’il reste à faire.':openedGate()&&!s.wildRoute?
   (s.galleryStamp?'Une sortie vers la jungle t’attend dans la galerie. Suis Miette.':'Suis Miette : le passage au pied de la pyramide est ouvert.'):
   s.help&&nextPlaza()?nextPlaza().tip:'Explore à ton rythme. Retrouve les missions dans le carnet.',3.1);
  display('play');hud(true);playTone(392,.22,'sine',.075);
  if(!s.seen&&!s.done)storyCue('arrival','Clara','Miette nous ramène à la pyramide… Camille, regarde comme ses couleurs ont pâli.');
 }
 function resume(){display('play');if(s.vault)window.mietteAudio?.setScene(5);grace();hud(true)}
 function pauseLevel(){
  display('pause');
  panel('CHICHÉN ITZÁ · PAUSE','Une petite halte','À gauche, le joystick dose ta vitesse. À droite, A pour sauter et B pour agir près d’Inès ou d’un objet. Près du miroir, B passe en mode visée. Déplace la lumière au joystick et valide avec B. Le bouton ◎ recentre la caméra.',
   'Reprendre',resume,'Retour à l’accueil',menu);
 }
 function grace(){s.gate=Math.max(s.gate,.27)}
 function recenter(){
  const q=parvisFrame(),r=rearWeight();s.introFade=0;cameraYaw(lerp(BASE_YAW,REAR_YAW,r));
  const [x,z]=rearCamera(r);
  s.cx=lerp(s.x+140*q,x,r);s.cz=s.vault?s.z-106:lerp(clip(s.z-65-43*q,bounds.c-55,bounds.d-100),z,r);
  tell('Caméra recentrée',1.25);
 }
 function clear(){
  const id=stickId;stickId=null;
  if(id!==null&&stick?.hasPointerCapture?.(id))stick.releasePointerCapture(id);
  joyX=0;joyZ=0;s.inputYaw=null;
  if(stick){stick.style.setProperty('--joy-x','0px');stick.style.setProperty('--joy-y','0px');}
 }
 function aim(e){
  const q=stick.getBoundingClientRect(),r=q.width*.36;
  if(!r)return;
  const x=(e.clientX-q.left-q.width/2)/r,z=(e.clientY-q.top-q.height/2)/r,m=Math.hypot(x,z);
  const a=clip((m-.12)/.88,0,1)/Math.max(m,.001);
  joyX=x*a;joyZ=z*a;
  stick.style.setProperty('--joy-x',Math.round(joyX*r)+'px');stick.style.setProperty('--joy-y',Math.round(joyZ*r)+'px');
 }
 stick.addEventListener('pointerdown',e=>{
  if(mode!=='play'||level!==2||stickId!==null)return;
  e.preventDefault();stickId=e.pointerId;stick.setPointerCapture?.(stickId);aim(e);
 });
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)aim(e)});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(k,e=>{if(e.pointerId===stickId)clear()});
 function topAt(x,z){
  let h=0;
  for(const a of terrain())if(x>=a.a&&x<=a.b&&z>=a.c&&z<=a.d)h=Math.max(h,a.h);
  return h;
 }
 const linkedTerrain=[...walkables,...STAIRS];
 const terrain=()=>s.relays===3?linkedTerrain:walkables;
 function finaleContacts(){
  if(!(s.seen&2))return [];
  if(s.done)return [REPLAY];
  if(!s.duel)return [ENTRY];
  if(s.relays===3)return [MACHINE];
  return FILM.filter(q=>!(s.relays&(1<<q.idx)));
 }
 const alignedDial=q=>s.dial[q.idx]===q.want;
 const dawnCount=()=>DIALS.filter(alignedDial).length;
 const dawnTarget=()=>s.dawnStamp||s.aim||s.duel?null:DIALS.find(q=>!alignedDial(q))||DAWN;
 const openedGate=()=>!!(s.seen&2)||dawnCount()===3;
 const gapTo=q=>Math.hypot(s.x-q.x,s.z-q.z);
 const gateProgress=()=>!openedGate()?0:s.doorReveal<0||motionOff?1:smooth((s.t-s.doorReveal-1.42)/.76);
 const galleryAge=()=>s.vault?.celebrateAt>=0?s.t-s.vault.celebrateAt:Infinity;
 const hatchProgress=()=>!s.galleryStamp?0:motionOff?1:smooth((galleryAge()-1.04)/.86);
 function vaultContact(){
  if(s.y>25)return null;
  if(hatchProgress()>.8&&gapTo(WILD_EXIT)<WILD_EXIT.r)return WILD_EXIT;
  if(gapTo(EXIT)<EXIT.r)return EXIT;
  if(gapTo(ALTAR)<ALTAR.r)return ALTAR;
  if(s.galleryStep===3&&!s.galleryStamp&&gapTo(GALLERY_STAMP)<GALLERY_STAMP.r)return GALLERY_STAMP;
  if(s.sunRelief)return GLYPH_CLUE.find(q=>gapTo(q)<q.r)||null;
  return null;
 }
 function vaultWalk(x,z){
  if(z>VAULT.d||z<VAULT.c)return false;
  if(hatchProgress()>.82&&branch.some(([a,b,c,d])=>x>a+4&&x<b-4&&z>c+6&&z<d-6))return true;
  if(z<-376)return false;
  const width=z>433?129:z>196?71:z>-44?210:z>-143?118:204;
  return Math.abs(x-620)<width;
 }
 function warp(x,z,view){
  clear();cameraYaw(BASE_YAW);Object.assign(s,{x,z,y:0,fx:x-27,fz:z+21,fy:0,vx:0,vz:0,vy:0,ground:true,floor:0,buffer:0,coyote:.12,
   cx:x,cz:z-105,viewAngle:view,followAngle:view,land:0,landing:0,dust:[],portalFade:s.t,gate:.17,jumpFX:makeJumpFX()});
  lens=1;
 }
 function enterVault(fromWild=false){
  s.vault={birdX:fromWild?935:614,birdZ:fromWild?-288:468,face:1,reveal:-10,runePulse:null,cacheAt:-10,celebrateAt:-1};s.visitedVault=true;
  if(fromWild){warp(982,-297,-1.36);s.fx=997;s.fz=-305}
  else warp(620,590,2.77);
  window.mietteAudio?.setScene(5);
  tell(fromWild?'Le raccourci de la jungle ramène à la galerie.':s.galleryStamp?'Le cachet a ouvert une seconde sortie. Suis Miette vers la jungle.':
   s.galleryStep===3?'Le panneau est ouvert. Suis Miette jusqu’au cachet.':
   s.sunRelief?'Retrouve les motifs de la fresque. '+clueText+'.':'La galerie du Soleil · suis Miette et ses lanternes.',3.5);
  [311,415,622].forEach((v,i)=>playTone(v,.43,'sine',.07,i*.115));hud(true);
 }
 function leaveVault(toWild=false){
  s.vault=null;
  if(toWild){
   s.wildRoute=true;warp(179,-443,.69);s.wildArrival=s.t;persist();
   [415,523,784].forEach((v,i)=>playTone(v,.50,'sine',.065,i*.15));
  }else warp(GATE.x,GATE.z+67,.34);
  window.mietteAudio?.setScene(2);
  tell(toWild?s.forestDone?'Clairière des fougères · le raccourci reste ouvert dans les deux sens.':'Clairière des fougères · retrouve Miette à la bifurcation.':
   'De retour au pied de la pyramide. Le passage reste ouvert.',4.0);hud(true);
 }
 function near(){
  if(s.vault)return vaultContact();
  const forest=s.wildRoute?[WILD_ENTRY,WILD_FORK,...(s.forestStarted?WILD_LIGHTS:[]),...(s.forestLights===3?[WILD_LOOK]:[])]:[];
  return [...contacts,...finaleContacts(),...(!s.duel?[...DIALS,BOARD,...forest]:[]),...(!s.duel&&!s.dawnStamp&&dawnCount()===3?[DAWN]:[]),...(!s.duel&&gateProgress()>.75?[GATE]:[])].map(c=>[c,gapTo(c)])
   .filter(([c,d])=>d<=c.r&&Math.abs(s.y-c.h)<18&&(c.id!=='cachet'||!(s.seen&4))&&(c.id!=='echo'||!(s.echo&(1<<c.note)))&&(c.id!=='glyph'||!(s.seen&8)))
   .sort((a,b)=>a[1]-b[1])[0]?.[0];
 }
 function forestAction(q){
  if(q===WILD_FORK){
   s.forestStarted=true;persist();
   tell(s.forestDone?'Les deux sentiers restent ouverts. Suis les bornes du parvis pour rentrer.':
    'Miette : allume une lanterne sur chaque sentier avec B. Choisis l’ordre que tu veux !',5.5);
   playTone(466,.24,'sine',.083);
  }else if(q===WILD_LOOK){
   if(!s.forestDone){
    s.forestDone=true;s.forestSpark=s.t;s.boardVisited=false;persist();solarChord(true);
   }
   tell('La balise brille ! Suis Miette et les bornes dorées jusqu’au carnet du parvis.',5);
  }else{
   const bit=1<<q.idx;
   if(!(s.forestLights&bit)){s.forestLights|=bit;s.forestSpark=s.t;persist();playTone(q.idx?622:494,.43,'sine',.10)}
   tell(s.forestLights===3?'Les deux lanternes brillent. Retrouve Miette à la balise, là où les sentiers se rejoignent.':
    q.name+' allumée · 1 / 2. Explore l’autre sentier.',4.5);
  }
  hud(true);
 }
 const missionRows=[
  [1,'Inès','Terrasse sud'],[2,'Réflecteur','Terrasse sud'],[4,'Carte derrière le muret','Sud-est'],
  [8,'Trois glyphes','Galerie ouest'],[16,'Trois dalles d’écho','Jardin nord']
 ];
 const finaleTask=()=>({q:ENTRY,short:'La finale',tip:'Nord-est · retrouve Miette, puis touche B pour entrer.'});
 function nextPlaza(ignoreFinal=false){
  if(!ignoreFinal&&s.finalGuide&&(s.seen&2)&&!s.done)return finaleTask();
  const row=missionRows.find(r=>!(s.seen&r[0]));
  if(!row)return s.done?null:finaleTask();
  switch(row[0]){
   case 1:return {q:contacts[0],short:'Parler à Inès',tip:'Terrasse sud · monte les marches et parle à Inès avec B.'};
   case 2:return {q:contacts[1],short:'Orienter le réflecteur',tip:'Viens près du miroir et touche B pour viser.'};
   case 4:return {q:contacts[2],short:'Chercher la carte',tip:'Sud-est · contourne le muret et prends la carte avec B.'};
   case 8:return !s.steleSeen?{q:contacts[3],short:'Lire la stèle',tip:'Galerie ouest · lis la stèle avec B.'}:
    {q:contacts.find(q=>q.id==='glyph'&&q.glyph===glyphOrder[s.glyph]),short:'Activer les glyphes',tip:'Galerie ouest · '+s.glyph+' / 3 · suis l’ordre gravé.'};
   case 16:return {q:contacts.find(q=>q.id==='echo'&&!(s.echo&(1<<q.note))),short:'Faire sonner les dalles',tip:'Jardin nord · saute avec A sur les dalles hautes, puis touche B.'};
  }
 }
 function openBoard(remote=false){
  if(!remote&&s.forestDone&&!s.boardVisited){s.boardVisited=true;persist()}
  const next=nextPlaza(true),n=missionRows.filter(([bit])=>s.seen&bit).length;
  const lines=missionRows.map(([bit,name,area])=>(s.seen&bit?'✓ ':'○ ')+name+' · '+area);
  const finale=s.done?'✓ Finale terminée · à revoir au nord-est.':s.seen&2?'Finale disponible au nord-est. Les autres découvertes sont facultatives.':'Le réflecteur de la terrasse sud ouvre le passage vers la finale.';
  display('screen');
  panel('CHICHÉN ITZÁ · '+n+' / 5 DÉCOUVERTES','Ton carnet du parvis',
   finale+'\n\n'+lines.join('\n')+(next?'\n\n'+next.tip:''),
   next?'Suivre Miette':'Continuer',()=>{s.help=Boolean(next);s.finalGuide=false;persist();resume();if(next)tell(next.tip,3.8)},
   'Explorer librement',()=>{s.help=false;s.finalGuide=false;persist();resume()});
  const direct=$('#templeFinal');
  direct.hidden=s.done||!(s.seen&2);
  direct.onclick=()=>{s.help=true;s.finalGuide=true;persist();resume();tell(finaleTask().tip,3.8)};
  hud(true);
 }
 function found(bit,msg){
  const first=!(s.seen&bit);s.seen|=bit;persist();
  if(first){
   if(bit===2)storyCue('mirror','Inès','À Zací, j’ai compris. Il ne copiait pas les couleurs, il les volait pour ses cartes. Votre lumière lui échappe.');
   if(bit===4)storyCue('postcard','Camille','Elle était là, derrière le muret… Même le ciel a perdu ses couleurs sur cette carte.');
   if(bit===8)storyCue('glyph-win','Clara','Le jaguar, le soleil et l’eau ! Les trois lumières se répondent maintenant.');
   if(bit===16)storyCue('echo-win','Camille','Écoute, Clara… séparées, trois petites notes. Ensemble, on dirait que la pierre chante.');
  }
  const next=s.help?nextPlaza():null;
  tell(msg,next?2.45:3.8);
 }
 const aligned=()=>Math.hypot(s.ax,s.ay)<=LOCK_RADIUS;
 function beam(){
  const target=screen(TARGET.x,TARGET.z,TARGET.h);
  return {target,point:[target[0]+s.ax,target[1]+s.ay]};
 }
 function exitAim(){
  s.aim=false;
  tell('Tu peux revenir près du réflecteur pour viser de nouveau.',2.5);
  hud(true);
 }
 function turnDawn(q){
  if(alignedDial(q)){tell(q.name+' déjà alignée. Suis Miette vers la suivante.',2.3);return}
  const wasOpen=openedGate(),a=s.dial[q.idx];s.dial[q.idx]=(a+1)&3;s.turns[q.idx]={from:a,t:s.t};
  persist();
  if(!alignedDial(q)){
   tell('B tourne l’aiguille. Aligne-la sur le repère doré vers la pyramide.',2.4);
   playTone(265+q.idx*58,.14,'triangle',.075);return;
  }
  const n=dawnCount();playTone([392,523,659][q.idx],.30,'sine',.10);
  if(n===3){
   s.dawnGlow=s.t;
   s.lightShow={kind:'dawn',t:s.t};
   if(!wasOpen)s.doorReveal=s.t;
   tell(wasOpen?'La lumière monte ! Retrouve le cachet de l’aube.':'La lumière monte… et ouvre un passage au pied de la pyramide !',5.3);
   solarChord(true);
  }else tell(q.name+' alignée · '+n+' / 3. Miette indique la suite.',3.0);
 }
 function act(){
  if(s.gate>0)return;
  if(s.vault){
   const q=vaultContact();
   if(q===EXIT){leaveVault();return}
   if(q===WILD_EXIT){leaveVault(true);return}
   if(q===ALTAR){
    if(!s.sunRelief){s.sunRelief=true;persist()}
    s.vault.reveal=s.t;
    GLYPH_CLUE.forEach((v,i)=>playTone(v.note,.35,'sine',.084,.24+i*.84));
    tell('La fresque montre un ordre : '+clueText+'. Retrouve ces trois motifs dans la galerie.',5.2);hud(true);return;
   }
   if(q===GALLERY_STAMP){
    s.galleryStamp=true;s.vault.cacheAt=s.t;s.vault.celebrateAt=s.t;persist();solarChord(true);
    [392,494,587,784].forEach((v,i)=>playTone(v,.54,'sine',.055,.66+i*.16));
    tell('Le cachet réveille toute la galerie. Suis Miette vers la lumière !',5);hud(true);return;
   }
   if(q?.id==='vaultRune'){
    if(q.idx<s.galleryStep)tell(q.name+' déjà allumé.',2.0);
    else if(q.idx!==s.galleryStep){
     s.vault.runePulse={idx:q.idx,t:s.t,ok:false};playTone(196,.18,'triangle',.065);
     tell('Pas encore le bon motif. Garde l’ordre de la fresque : '+clueText+'.',3.3);
    }else{
     s.galleryStep++;s.vault.runePulse={idx:q.idx,t:s.t,ok:true};persist();
     playTone(q.note,.44,'sine',.096);
     if(s.galleryStep===3){s.vault.cacheAt=s.t;solarChord(true);tell('Un panneau coulisse près de la fresque. Suis Miette vers le cachet !',5.0)}
     else tell(q.name+' s’illumine · '+s.galleryStep+' / 3. '+clueText+'.',3.4);
    }
    hud(true);return;
   }
   tell(s.galleryStamp?'Miette montre une sortie vers la jungle, à droite de la fresque.':s.galleryStep===3?'Suis Miette jusqu’au panneau ouvert, près de la fresque.':s.sunRelief?'Ordre de la fresque : '+clueText+'.':'Suis Miette vers la fresque.',2.8);return;
  }
  if(s.aim){
   if(!aligned()){tell('Amène le point lumineux dans le cercle, puis touche B.',2.2);hud(true);return}
   const wasOpen=openedGate();if(!wasOpen)s.doorReveal=s.t;
   s.aim=false;s.ax=0;s.ay=0;s.lightShow={kind:'mirror',t:s.t};
   found(2,wasOpen?'La pyramide s’illumine ! En surface, la piste continue au nord-est.':'La pyramide s’illumine… une dalle s’ouvre à son pied !');
   solarChord(false);
   hud(true);return;
  }
  const q=near();
  if(!q){tell('Approche-toi d’Inès ou d’un objet pour agir.',1.8);return}
  if(q===GATE){enterVault();return}
  if(q===WILD_ENTRY){enterVault(true);return}
  if(q===BOARD){openBoard();return}
  if(q===WILD_FORK||q===WILD_LOOK||q.id==='wildLight'){forestAction(q);return}
  if(q.id==='dawnDial'){turnDawn(q);hud(true);return}
  if(q.id==='dawnStamp'){
   s.dawnStamp=true;persist();
   tell('Cachet de l’aube trouvé ! Les trois chemins restent ouverts.',4.1);
   [523,659,784,1047].forEach((v,i)=>playTone(v,.28,'sine',.085,i*.095));
   hud(true);return;
  }
  if(q.id==='finale'){enterFinale();return}
  if(q===REPLAY){chapterEnd();return}
  if(q.id==='relay'){
   if(s.shot){tell('Écarte-toi du cercle avant le flash !',1.8);return}
   s.shot={idx:q.idx,x:q.x,z:q.z,at:s.t+FLASH_DELAY};
   tell('Écarte-toi du cercle avant le flash !',2.2);playTone(332,.14,'triangle',.08);
   return;
  }
  if(q.id==='machine'){chapterEnd();return}
  if(q.id==='ines'){
   found(1,'Inès t’a indiqué le réflecteur.');display('screen');
   panel('CHICHÉN ITZÁ · INÈS','Un éclat sur la terrasse',
    '« Je croyais que les cartes du Collectionneur copiaient les couleurs. À Zací, j’ai vu qu’il les arrachait au paysage. On va lui reprendre la lumière. »\n\nApproche-toi du miroir turquoise. Touche B, amène le faisceau dans le cercle avec le joystick, puis valide avec B.',
    'Continuer à explorer',resume,'Retour à l’accueil',menu);
   hud(true);
  }else if(q.id==='reflet'){
   s.aim=true;cameraYaw(BASE_YAW);s.inputYaw=null;s.ax=-92;s.ay=59;s.vx=0;s.vz=0;s.buffer=0;
   tell('Joystick : déplacer le point lumineux. B : valider. A : revenir.',3);
   playTone(516,.17,'sine',.08);
  }else if(q.id==='cachet'){
   found(4,'Carte retrouvée derrière le muret !');
   playTone(722,.21,'triangle',.1);
  }else if(q.id==='stele'){
   s.steleSeen=true;
   display('screen');
   panel('GALERIE OUEST','La stèle aux trois glyphes','Cherche les trois pierres dans la galerie. Touche B devant chacune. La stèle donne l’ordre : Jaguar, Soleil, Eau.',
     'Revenir à la galerie',resume,'Retour à l’accueil',menu);
  }else if(q.id==='glyph'){
   s.steleSeen=true;
   if(q.glyph===glyphOrder[s.glyph]){
    s.glyph++;s.glyphPulse={name:q.glyph,t:s.t};playTone([392,523,659][s.glyph-1],.26,'triangle',.09);
    if(s.glyph===3)found(8,'Les trois glyphes brillent : la galerie est résolue.');
    else {persist();tell(glyphNames[q.glyph]+' activé · '+s.glyph+' / 3 glyphes. Regarde la piste lumineuse.')}
   }else{
    s.glyph=q.glyph===glyphOrder[0]?1:0;
    s.glyphPulse={name:q.glyph,t:s.t,bad:true};persist();
    tell('La lumière s’éteint. Regarde la frise de la stèle pour reprendre dans l’ordre.',3);
    playTone(215,.20,'sine',.085);
   }
  }else if(q.id==='echo'){
   s.echo|=1<<q.note;s.echoAt[q.note]=s.t;playTone([349,523,698][q.note],.45,'sine',.11);
   const count=Number(Boolean(s.echo&1))+Number(Boolean(s.echo&2))+Number(Boolean(s.echo&4));
   if(s.echo===7)found(16,'Les trois dalles résonnent ensemble !');
   else {persist();tell(count+' / 3 dalles. Tu peux les faire sonner dans l’ordre que tu veux.')}
  }
  hud(true);
 }
 function solarChord(dawn){
  playTone(dawn?130.81:146.83,1.18,'sine',.11,.12);
  const notes=dawn?[392,523,659,784,1047]:[349,440,523,698,880];
  notes.forEach((v,i)=>playTone(v,.37+i*.065,i===0?'triangle':'sine',.077,.21+i*.16));
  playTone(dawn?1568:1397,.76,'sine',.078,1.16);
 }
 function enterFinale(){
  display('screen');
  panel('LE COLLECTIONNEUR · FINALE','Un dernier cliché',
   'Miette t’a guidé jusqu’à la chambre noire. Arme un relais avec B, puis sors du cercle avant le flash. Le cliché doit toucher le relais, pas toi. Répète l’astuce sur le second pour faire apparaître l’escalier.',
   s.relays===3?'Monter à la chambre noire':'Entrer dans la cour',()=>{s.duel=true;resume();tell(s.relays===3?'L’escalier est prêt, rejoins la chambre noire.':'Va près d’un relais et touche B.',3.1);
    storyCue('collector-duel','Le Collectionneur','Une dernière photo. Je garderai les couleurs de ce matin pour moi.');},
   'Revenir sur la place',resume);
 }
 function chapterEnd(){
  if(!s.done){s.done=true;s.duel=false;s.shot=null;s.flash=null;persist()}
  campaignFinish(2);
  s.film={time:motionOff?8.7:0,mark:-1,reduced:motionOff};
  display('screen');$('#app').dataset.ending='true';
  const count=[1,2,4,8,16].filter(k=>s.seen&k).length;
  panel('CHICHÉN ITZÁ · NIVEAU TERMINÉ','Les couleurs sont revenues !',
   'Chapitre 1 terminé. Le chemin de Cobá est ouvert.\n'+count+' / 5 découvertes libres. Tu peux retourner les chercher sans rejouer la finale.',
   'Passer la scène',()=>{s.film=null;resume()},'Retour à l’accueil',()=>{s.film=null;menu()});
  cinema(0);hud(true);
 }
 function cinema(dt){
  if(!s.film||mode!=='screen')return;
  const f=s.film;
  f.time=Math.min(11.5,f.time+(document.hidden?0:dt));
  const t=f.time;
  const part=t<2.66?0:t<5.96?1:t<7.74?2:t<8.48?3:4;
  if(f.mark===part)return;
  f.mark=part;
  const lines=[
   ['Clara','Camille, tourne l’appareil vers la pyramide. Maintenant !'],
   ['Camille','Regarde… les cartes rendent leurs couleurs à la pierre, puis à toute la jungle.'],
   ['Inès','Miette m’a rapporté une carte vierge. Cette fois, c’est nous qui écrivons la suite.'],
   ['Inès','Un mot suffit.'],
   ['Inès','Cobá. Voilà notre prochaine étape.']
  ];
  $('#cinemaSpeaker').textContent=lines[part][0];$('#cinemaLine').textContent=lines[part][1];$('#cinemaCue').hidden=false;
  if(part===0){playTone(110,.85,'triangle',.064);playTone(294,.53,'sine',.10,1.19);playTone(440,.62,'triangle',.068,1.86)}
  if(part===1){[262,392,523,659,784,1047].forEach((v,i)=>playTone(v,.67,'sine',.075,i*.16))}
  if(part===2){playTone(392,.58,'sine',.060);playTone(523,.85,'sine',.060,.24)}
  if(part===4){$('#primary').textContent='Continuer à explorer';const next=$('#cobaNext');if(next&&campaignOpen(3)){next.hidden=false;next.onclick=()=>{s.film=null;window.coba.intro(true)};window.mietteArrival?.reward(1,next)};playTone(659,.7,'sine',.065);playTone(1047,.82,'sine',.052,.18)}
 }
 function finaleTick(){
  if(!s.shot||s.t<s.shot.at)return;
  const q=s.shot;s.shot=null;
  const ok=Math.hypot(s.x-q.x,s.z-q.z)>MARK_R+6;
  s.flash={...q,until:s.t+.37,ok};
  playTone(ok?680:164,.22,'triangle',.11);
  if(ok){
   s.relays|=1<<q.idx;persist();
   tell(s.relays===3?'Escalier de lumière ouvert !':'Un relais chargé · trouve le second.',3.5);
   playTone(924,.26,'sine',.09,.10);
  }else{
   s.x=ENTRY.x;s.z=ENTRY.z-23;s.y=0;s.floor=0;s.ground=true;s.vx=0;s.vz=0;s.vy=0;s.buffer=0;s.gate=.42;s.jumpFX=makeJumpFX();
   tell('Pris en photo ! Fais un pas hors du cercle avant le prochain flash.',3.6);
  }
  hud(true);
 }
 function approachLens(dt){
  if(motionOff||s.aim){lens=1;return}
  if(!s.ground||s.shot)return;
  const pace=smooth((Math.hypot(s.vx,s.vz)-16)/169);
  if(s.vault){lens=lerp(lens,1+(1-pace)*.125,1-Math.exp(-dt*5.2));return}
  const distance=Math.hypot(Math.max(PYR.a-s.x,0,s.x-PYR.b),Math.max(PYR.c-s.z,0,s.z-PYR.d));
  const approach=1-smooth((distance-21)/205);
  const parvis=smooth((s.z-315)/120)*(1-smooth((s.z-632)/79))*(1-smooth((Math.abs(s.x-625)-110)/273));
  const landmark=Math.max(approach*.77,parvis);
  const target=lerp(lerp(1+(1-pace)*.17,.92+.09*pace,landmark),.91,rearWeight());
  lens=lerp(lens,target,1-Math.exp(-dt*(target<lens?8:4.1)));
 }
 function parvisFrame(){
  if(s.vault||s.duel||inForest())return 0;
  return smooth((s.z-162)/234)*(1-smooth((Math.abs(s.x-529)-112)/305));
 }
 function tick(dt){
  window.mietteAudio?.intensity?.(s.duel?.74+.08*s.relays:s.vault?.46:s.aim?.53:.1);
  followYaw(dt);approachLens(dt);
  s.t+=dt;
  storyLocations();updateStory();
  if(s.gate>0){s.gate=Math.max(0,s.gate-dt);return;}
  let x=joyX+Number(held.right)-Number(held.left);
  let z=joyZ+Number(held.brake)-Number(held.away||false);
  mietteSecrets.observe("1-3",dt,!!s.wildRoute&&!s.vault&&!s.aim&&Math.hypot(s.x+254,s.z+304)<38,Math.hypot(s.vx,s.vz)<32);
  const input=Math.hypot(x,z),l=Math.max(1,input);x/=l;z/=l;
  if(s.introFade>0)s.introFade=Math.max(0,s.introFade-dt*(input>.14?3.9:.46));
  if(s.aim){s.introFade=0;
   s.ax=clip(s.ax+x*155*dt,-154,154);s.ay=clip(s.ay+z*145*dt,-101,108);
   return;
  }
  // Keep the orientation of a held gesture while the camera turns, then rebind on a new gesture.
  if(input<.055)s.inputYaw=null;
  else if(s.inputYaw===null)s.inputYaw=s.cameraYaw;
  const control=s.inputYaw??s.cameraYaw,c=Math.cos(control),sin=Math.sin(control);
  const inside=s.vault,v=inside?205:224,tx=(x*c+z*sin)*v,tz=(-x*sin+z*c)*v;
  const zone=inside?VAULT:bounds, walk=inside?vaultWalk:(x,z)=>!pyramidHit(x,z);
  const groundHeight=inside?()=>0:topAt;
  const f=Math.min(1,dt*(s.ground?17:8));
  s.vx+=(tx-s.vx)*f;s.vz+=(tz-s.vz)*f;
  const sw=s.vx*CX-s.vz*SX,sd=s.vx*SX+s.vz*CX;
  if(Math.abs(sw)>19)s.face=Math.sign(sw);
  if(Math.hypot(sw,sd)>22){
   const desired=Math.atan2(sw,sd),delta=Math.atan2(Math.sin(desired-s.viewAngle),Math.cos(desired-s.viewAngle));
   s.viewAngle+=delta*Math.min(1,dt*13);
  }
  const groundedBefore=s.ground;
  s.landing=Math.max(0,s.landing-dt*4.8);advanceJumpFX(s.jumpFX,dt);
  const pace=Math.hypot(s.vx,s.vz);
  for(const p of s.dust){p.t-=dt;p.x+=p.dx*dt;p.z+=p.dz*dt;p.h+=p.dy*dt}
  s.dust=s.dust.filter(p=>p.t>0);
  const px=s.x,pz=s.z;
  const forestEdge=!inside&&s.wildRoute&&s.z< -173;
  const nx=clip(s.x+s.vx*dt,inside?zone.a:forestEdge?bounds.a:plazaWest,zone.b);
  const nz=clip(s.z+s.vz*dt,zone.c,!inside&&s.x<plazaWest?-174:zone.d);
  const canStep=s.ground?12.1:0.3;
  if(walk(nx,s.z)&&groundHeight(nx,s.z)<=s.y+canStep)s.x=nx;else s.vx=0;
  if(walk(s.x,nz)&&groundHeight(s.x,nz)<=s.y+canStep)s.z=nz;else s.vz=0;
  if(groundedBefore){
   const before=Math.floor(s.gait);
   s.gait=stepPhase(s.gait,Math.hypot(s.x-px,s.z-pz));
   if(Math.floor(s.gait)!==before&&pace>101)stepDust(s.x,s.z,s.y,2);
  }
  const height=groundHeight(s.x,s.z);
  if(s.ground){
   if(height>=s.y-12.1){s.y=height;s.floor=height;s.coyote=.12}
   else{s.ground=false;s.coyote=.12}
  }
  s.buffer-=dt;
  if(s.buffer>0&&(s.ground||s.coyote>0)){
   s.buffer=0;s.coyote=0;s.vy=411;s.ground=false;startJumpFX(s.jumpFX,pace);playTone(439,.10,'sine',.071);
  }
  if(!s.ground){
   const old=s.y;s.vy-=(s.vy>0&&!held.jump?1740:1110)*dt;s.y+=s.vy*dt;s.coyote-=dt;
   if(s.vy<=0&&old>=height-.4&&s.y<=height){landJumpFX(s.jumpFX,-s.vy);s.y=height;s.floor=height;s.vy=0;s.ground=true;}
  }
  if(!Number.isFinite(s.y)||s.y<0){s.y=height;s.floor=height;s.ground=true;s.vy=0}
  if(s.ground&&!groundedBefore){s.landing=1;stepDust(s.x,s.z,s.y,4+Math.round(s.jumpFX.impact*6))}
  const compose=parvisFrame(),rear=smooth((s.cameraYaw-BASE_YAW)/(REAR_YAW-BASE_YAW));
  const [rearX,rearZ]=rearCamera(1);
  const cameraX=inside?lerp(s.x,s.x>821?970:620,.28)+s.vx*.10:lerp(clip(s.x+s.vx*.14+140*compose,(forestEdge?bounds.a:plazaWest)+145,bounds.b-145),rearX+s.vx*.09,rear);
  const cameraZ=inside?s.z-130+s.vz*.12:lerp(clip(s.z-65-43*compose+s.vz*.13,bounds.c+42,bounds.d-139),rearZ+s.vz*.09,rear);
  s.cx+=(cameraX-s.cx)*Math.min(1,dt*4.4);s.cz+=(cameraZ-s.cz)*Math.min(1,dt*4.4);
  const fx=s.x-(36*CX*s.face)+20*SX,fz=s.z+(36*SX*s.face)+20*CX;
  const follow=Math.min(1,dt*5.2),X=lerp(s.fx,fx,follow),Z=lerp(s.fz,fz,follow);
  const dx=X-s.fx,dz=Z-s.fz,len=Math.hypot(dx,dz);
  s.followPace=len/Math.max(dt,.001);
  if(len>dt*11){
   const dest=Math.atan2(dx*CX-dz*SX,dx*SX+dz*CX);
   const delta=Math.atan2(Math.sin(dest-s.followAngle),Math.cos(dest-s.followAngle));
   s.followAngle+=delta*Math.min(1,dt*9);s.followGait=stepPhase(s.followGait,len);
  }else if(pace<12)s.followAngle+=Math.atan2(Math.sin(s.viewAngle-s.followAngle),Math.cos(s.viewAngle-s.followAngle))*dt*4;
  if(walk(X,s.fz))s.fx=X;
  if(walk(s.fx,Z))s.fz=Z;
  if(Math.hypot(s.x-s.fx,s.z-s.fz)>120){s.fx=s.x;s.fz=s.z+4}
  if(inside){
   const reward=s.galleryStep===3&&!s.galleryStamp;
   let z=reward?Math.max(GALLERY_STAMP.z,s.z-135):Math.max(-275,s.z-137);
   let x=reward&&s.z<-148?GALLERY_STAMP.x-18:620;
   if(s.galleryStamp&&s.z> -177){z=Math.max(-275,s.z-133)}
   else if(s.galleryStamp){
    if(hatchProgress()<.73){x=836;z=-280}
    else if(s.x<810&&s.z<-320){x=800;z=-279}
    else if(s.x<945){x=Math.min(982,s.x+131);z=-283}
    else{x=WILD_EXIT.x;z=WILD_EXIT.z-5;}
   }
   x+=motionOff?0:Math.sin(clock*1.35)*7;
   const face=(x-inside.birdX)*CX-(z-inside.birdZ)*SX;
   if(Math.abs(face)>3)inside.face=Math.sign(face);
   const rate=1-Math.exp(-dt*4.2);inside.birdX=lerp(inside.birdX,x,rate);inside.birdZ=lerp(inside.birdZ,z,rate);
  }else{finaleTick();updateGuide(dt)}
  const fy=groundHeight(s.fx,s.fz)+(s.ground?0:Math.min(34,(s.y-s.floor)*.55));
  s.fy+=(fy-s.fy)*Math.min(1,dt*8.6);
 }
 function hud(force=false){
  const card=$('#templeGuide'),objective=$('#templeObjective'),book=$('#templeBook');
  card.hidden=mode!=='play'||s.aim;
  book.hidden=s.aim||s.duel||!!s.vault;
  if(s.vault){
   const short=s.galleryStamp?'Sortie vers la jungle':s.galleryStep===3?'Prendre le cachet':s.sunRelief?'Activer les trois motifs':'La fresque du Soleil';
   if(objective.textContent!==short)objective.textContent=short;
   const q=vaultContact(),m=q===WILD_EXIT?'B · Déboucher dans la jungle':s.until>clock?s.notice:q===EXIT?'B · Revenir au pied de la pyramide':
    q===ALTAR?(s.sunRelief?'B · Rejouer la fresque · '+clueText:'B · Réveiller la fresque du Soleil'):
    q===GALLERY_STAMP?'B · Prendre le cachet caché':q?.id==='vaultRune'?q.name+(q.idx<s.galleryStep?' · déjà allumé':' · B pour activer')+' · '+clueText:
    s.galleryStamp?'Suis les lueurs de Miette vers la sortie dans la jungle.':s.galleryStep===3?'Suis Miette vers le panneau ouvert près de la fresque.':
    s.sunRelief?'Cherche les trois motifs · '+clueText:'Suis le halo doré de Miette jusqu’à la fresque';
   const key=[m,q?.id,q?.idx,s.galleryStep,s.galleryStamp].join('|');
   if(s.hud===key&&!force)return;s.hud=key;
   $('#placeName').textContent='GALERIE DU SOLEIL';$('#leg').textContent='03';
   $('#stampcount').textContent=s.galleryStamp?'Cachet de la Galerie ✓':s.sunRelief?s.galleryStep+' / 3 motifs':'Passage secret';
   $('#act').dataset.near=String(Boolean(q));$('#actLabel').textContent=q===WILD_EXIT?'JUNGLE':q===EXIT?'SORTIR':q===ALTAR?'FRESQUE':q===GALLERY_STAMP?'CACHET':q?.id==='vaultRune'?'ACTIVER':'AGIR';
   $('#jumpLabel').textContent='SAUTER';$('#mission').textContent=m;return;
  }
  const n=[1,2,4,8,16].filter(k=>s.seen&k).length;
  const q=near(), ok=s.aim&&aligned();
  const arena=s.duel;
  const charged=Number(Boolean(s.relays&1))+Number(Boolean(s.relays&2));
  const next=dawnTarget();
  const clearing=inForest(),task=forestTarget(),rally=s.forestDone&&!s.boardVisited;
  const nextTask=s.help?nextPlaza():null;
  const short=arena?(s.relays===3?'La chambre noire':'Charger les relais'):rally?'Retour au parvis':clearing?(task?.name||'Sentiers de la jungle'):
   nextTask?.short||'Exploration libre';
  if(objective.textContent!==short)objective.textContent=short;
  const prompt=q===BOARD?'Carnet du parvis · B pour voir les missions restantes':
    q===WILD_FORK?'Miette · B pour écouter':q===WILD_LOOK?'Balise des deux sentiers · B':
    q?.id==='wildLight'?q.name+((s.forestLights&(1<<q.idx))?' ✓':' · B pour allumer'):
    q===WILD_ENTRY?'Raccourci · B pour retourner dans la galerie':q===GATE?'Passage secret · B pour entrer':
    q?.id==='echo'?echoToneName[q.note]+' · B pour faire sonner la dalle':
    q?.id==='glyph'?glyphNames[q.glyph]+' · B pour activer le glyphe':
    q?.id==='dawnDial'?(alignedDial(q)?q.name+' alignée':q.name+' · B pour tourner vers le repère doré'):
    q?.id==='dawnStamp'?'Cachet de l’aube · B pour ramasser':q?q.name+' · bouton B':
    rally?'Retour au parvis sud · suis les bornes dorées jusqu’au carnet.':
    clearing?(task===WILD_FORK?'Suis Miette jusqu’à la bifurcation.':task===WILD_LOOK?'Les sentiers se rejoignent à la balise de Miette.':
     task?'Canopée au nord · Ruisseau au sud. Allume les deux lanternes dans l’ordre que tu veux.':'Sentiers de la Canopée et du Ruisseau · exploration libre.'):
    nextTask?nextTask.tip:
    guidingDawn()===GATE?'Suis Miette vers le passage secret au pied de la pyramide.':
    next&&!arena?(next===DAWN?'Suis Miette vers le cachet de l’aube.':'Pierres du soleil · '+dawnCount()+' / 3 · suis Miette'):'';
  const m=s.aim?(ok?'Dans le cercle ! Touche B pour valider.':'Déplace la lumière au joystick · A pour revenir')
               :s.shot?'Quitte le cercle avant le flash !':arena?(s.until>clock?s.notice:q?.id==='relay'?'B · Arme ce relais, puis sors du cercle':s.relays===3?'Monte l’escalier de lumière et ouvre la chambre avec B':'Approche un relais, puis touche B pour l’armer'):s.until>clock?s.notice:prompt?prompt:(s.seen&2)&&!s.done&&s.x>956&&s.z<-302?'Finale au nord-est · suis les pavés et Miette':s.z<-247?'Nord · les dalles d’écho':s.x<398&&s.z<140?'Ouest · la galerie des glyphes':s.x>907&&s.z<210?'Est · l’allée des colonnes':'Exploration libre · consulte le petit plan';
  const k=[q?.id,q?.glyph,q?.note,q?.idx,n,m,s.aim,ok,arena,charged,s.done,s.dawnStamp,dawnCount(),clearing,s.cameraYaw>1.65].join('|');if(s.hud===k&&!force)return;s.hud=k;
  $('#progress').style.width=(n*100/5)+'%';$('.meter').setAttribute('aria-valuenow',Math.round(n*100/5));
  $('#placeName').textContent=clearing?(s.x< -114?'SENTIERS DE LA JUNGLE':'CLAIRIÈRE DES FOUGÈRES'):s.cameraYaw>1.65?'JARDIN NORD':'CHICHÉN ITZÁ';
  $('#leg').textContent='03';$('#stampcount').textContent=clearing?(s.forestDone?'Balise de Miette ✓':Number(!!(s.forestLights&1))+Number(!!(s.forestLights&2))+' / 2 lanternes'):
   s.done?'Niveau terminé · '+n+' / 5 découvertes':arena?charged+' / 2 relais':n+' / 5 découvertes'+(s.dawnStamp?' · cachet de l’aube ✓':'');
  $('#app').dataset.aim=String(s.aim);if(plazaMap)plazaMap.hidden=s.aim||mode!=='play';
  $('#act').dataset.near=String(s.aim?ok:Boolean(q));
  $('#actLabel').textContent=s.aim?'VALIDER':q===BOARD?'CARNET':q?.id==='wildLight'?'ALLUMER':q===WILD_FORK?'MIETTE':q===WILD_LOOK?'BALISE':
   q===GATE||q===WILD_ENTRY?'ENTRER':q?.id==='reflet'?'VISER':q?.id==='dawnDial'&&!alignedDial(q)?'TOURNER':'AGIR';
  $('#jumpLabel').textContent=s.aim?'RETOUR':'SAUTER';
  if($('#mission').textContent!==m)$('#mission').textContent=m;
 }
 function scaleAt(x,z){
  const d=(x-s.cx)*SX+(z-s.cz)*CX;
  return 745/clip(745-d*.72,437,1890);
 }
 function screen(x,z,y=0){
  const u=x-s.cx,v=z-s.cz,dx=u*CX-v*SX,dz=u*SX+v*CX,k=scaleAt(x,z);
  return [W/2+dx*PP*k,FOCUS+viewDrop+(dz*DH-y*VH)*k];
 }
 function stepDust(x,z,h,n){
  if(motionOff)return;
  for(let i=0;i<n;i++){
   const k=clock*71+i*13,q=rand(k);
   s.dust.push({x:x-7+q*14,z:z-4+rand(k+5)*9,h:h+1,dx:(q-.5)*68,dz:(rand(k+9)-.5)*39,dy:12+rand(k+3)*17,t:.18+rand(k+1)*.20,r:1+q*2.7});
  }
 }
 const dist=(x,z)=>x*SX+z*CX;
 function poly(p,c){shape(p.map(([x,z,y])=>screen(x,z,y)),c)}
 function flat(a,b,c,d,h,color){poly([[a,c,h],[b,c,h],[b,d,h],[a,d,h]],color)}
 function edge(x,z,y,X,Z,Y,color,w){ln(...screen(x,z,y),...screen(X,Z,Y),color,w)}
 const patches=Array.from({length:315},(_,i)=>({
  x:bounds.a+rand(i+16)*(bounds.b-bounds.a),z:bounds.c+rand(i+810)*(bounds.d-bounds.c+140),w:5+rand(i+181)*25,h:3+rand(i+39)*9,n:i%5
 }));
 const shrubs=[
  [115,581,1.3],[180,695,1.7],[275,148,1.17],[331,199,1.05],[722,152,1.5],[913,229,1.4],[903,492,1.2],[848,629,1.25],[104,397,1.11],[309,491,.66],[656,564,.82],[912,731,1.13],[-31,-328,1.9],[68,-439,1.2],[366,-415,1.4],[895,-424,1.6],[1117,-440,1.5],[1215,-298,1.5],[1253,-44,2.1],[1210,351,1.41],[1263,674,1.55],[-17,461,1.5],[95,-211,1.16],
 ];
 const temple=Array.from({length:9},(_,i)=>({
  a:monumentX(465+i*14),b:monumentX(771-i*14),c:monumentZ(-127+i*11),d:monumentZ(130-i*10),h:monumentH(17+i*15),kind:'far'
 }));
 temple.push({a:monumentX(589),b:monumentX(646),c:monumentZ(-42),d:monumentZ(26),h:monumentH(181),kind:'far'});
 function monumentHeadroom(y=81,max=170){
  const t=temple.at(-1),x=(t.a+t.b)*.5;
  const p=screen(x,t.c,t.h)[1]-viewDrop;
  return clip(y-p,0,max);
 }
 const sandstone=['#c49b78','#b68d72','#d0a17b','#bb9176','#d9af86','#c19a7d'];
 const sunstone=['#efc497','#e4b98e','#e7ba8d','#f2cea1','#deb78f','#dcb087'];
 const shaded=['#92727c','#a37d7c','#a8847e','#b18983','#9c787b','#b69284'];
 const grasses=['#617647','#7e8847','#9c9b57','#a5a461','#b2a46a','#948e51'];
 // One fixed dawn light. Project each tier to the ground and fill the overlapping
 // polygons as a single silhouette rather than stacking translucent rectangles.
 const SUN_X=-1.24,SUN_Z=.72;
 function shadowHull(o,spread=0){
  const {a,b,c,d,h}=o;
  const corners=[[a,c],[b,c],[b,d],[a,d]];
  const points=[...corners,...corners.map(([x,z])=>[x+h*(SUN_X+spread),z+h*(SUN_Z-spread*.38)])]
   .sort((q,p)=>q[0]-p[0]||q[1]-p[1]);
  const turn=(q,p,r)=>(p[0]-q[0])*(r[1]-q[1])-(p[1]-q[1])*(r[0]-q[0]);
  const half=list=>{const out=[];for(const p of list){while(out.length>1&&turn(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p)}return out.slice(0,-1)};
  return [...half(points),...half(points.slice().reverse())];
 }
 const templeShade=[
  {paths:temple.map(q=>shadowHull(q,-.108)),color:'#55435730'},
  {paths:temple.map(q=>shadowHull(q,.015)),color:'#4a3e542c'},
  {paths:temple.map(q=>shadowHull(q,.078)),color:'#43394f32'},
 ];
 const masonryShade=[deck,low,rampart,small,...galleryWalls,...eastWalls].map(q=>shadowHull(q));
 function shadowFill(polys,color){
  g.beginPath();
  for(const p of polys){
   p.forEach(([x,z],i)=>{const a=screen(x,z);if(i===0)g.moveTo(...a);else g.lineTo(...a)});
   g.closePath();
  }
  g.fillStyle=color;g.fill();
 }
 function dawnShadows(){
  shadowFill(masonryShade,'#5345533c');
  for(const layer of templeShade)shadowFill(layer.paths,layer.color);
  // A soft violet base anchors the first step; the floor texture stays visible.
  shadowFill([shadowHull({a:PYR.a-5,b:PYR.b+6,c:PYR.c-3,d:PYR.d+6,h:11})],'#4c354447');
 }
 function stone(a,b,c,d,h,y,kind,queued=true){
  if(h-y<.1)return;
  const col=PAL[kind],q=(depth,run)=>queued?lastPaint.push({depth,run}):run();
  const corners=[a,b].flatMap(x=>[c,d].flatMap(z=>[screen(x,z,y),screen(x,z,h)]));
  if(corners.every(v=>v[0]<-65)||corners.every(v=>v[0]>W+65)||corners.every(v=>v[1]<-60)||corners.every(v=>v[1]>H+72))return;
  const templeLike=kind==='far'||kind.startsWith('lit');
  const faceZ=CX>=0?d:c,faceX=SX>=0?b:a;
  const course=(base0,base1,front,cset)=>{
   const rows=Math.max(1,Math.round((h-y)/11)),dy=(h-y)/rows;
   const patch=(u,v)=>front?[u,faceZ,v]:[faceX,u,v];
   for(let j=0;j<rows;j++){
    const shift=(j%2)*14,yy=y+j*dy,top=yy+dy;
    for(let i=-1;i<Math.ceil((base1-base0)/29)+1;i++){
     const x=Math.max(base0,base0+i*29+shift),X=Math.min(base1,base0+(i+1)*29+shift);
     if(X-x<.6)continue;
     const tone=cset[(i+17+j*3+Math.floor(a+c))%6<0?((i+17+j*3+Math.floor(a+c))%6+6)%6:(i+17+j*3+Math.floor(a+c))%6];
     poly([patch(x,yy),patch(X,yy),patch(X,top),patch(x,top)],kind==='echo'?col[1]:tone);
     const v0=screen(...patch(x,top-.25)),v1=screen(...patch(X,top-.25));
     ln(...v0,...v1,front?'#fff0bd76':'#dec1a041',.84);
     ln(...v0,...screen(...patch(x,yy)),'#65515b52',.8);
     if((i+j)%3===0)ln(...screen(...patch(x+3,yy+3)),...screen(...patch(Math.min(x+11,X),yy+4)),'#66525935',.9);
    }
   }
  };
  q(dist((a+b)/2,faceZ)-.6,()=>course(a,b,true,templeLike&&CX>=0?sunstone:sandstone));
  q(dist(faceX,(c+d)/2)-.45,()=>course(c,d,false,shaded));
  const tile=templeLike?48:kind==='deck'?33:44;
  for(let x=a;x<b;x+=tile)for(let z=c;z<d;z+=tile){
   const X=Math.min(x+tile,b),Z=Math.min(z+tile,d);
   q(dist((x+X)/2,(z+Z)/2)-1,()=>{
    const seed=rand(x*.86+z*.91+h*.4);
    const color=kind==='echo'?col[0]:templeLike?(kind==='far'?sunstone[Math.floor(seed*6)]:col[0]):seed>.75?'#f0ca98':seed<.18?'#dbac85':col[0];
    flat(x,X,z,Z,h,color);
    edge(x,Z,h,X,Z,h,'#7f5c5b61',.92);edge(X,z,h,X,Z,h,'#805e5d52',.9);
    if(seed>.38)edge(x+4,z+4,h,Math.min(x+15,X),Math.min(z+7,Z),h,'#a8836c85',.75);
   });
  }
  q(dist((a+b)/2,faceZ)+.04,()=>{
   const z=faceZ+(CX>=0?.08:-.08);
   if(templeLike)poly([[a,z,h-.9],[b,z,h-.9],[b,z,h-3.5],[a,z,h-3.5]],'#5b37454b');
   edge(a,faceZ,h,b,faceZ,h,templeLike?'#fff1c0c5':'#fff0baae',1.45);
  });
 }
 function leafTuft(x,z,ss){
  const p=screen(x,z);
  g.save();g.translate(...p);g.scale(ss,ss);
  shape([[-18,2],[-12,-7],[-2,-8],[11,-6],[18,1],[9,6],[-8,6]],'#5b5e6566');
  for(const [a,b,c] of [[-21,-16,'#3f7b69'],[-16,-32,'#548c75'],[-3,-39,'#71a583'],[11,-35,'#408173'],[25,-21,'#5e987a'],[19,-7,'#458776']]){
   shape([[0,1],[a*.7,b*.52],[a,b],[a*.69,b*.72],[a*.56,b*.51]],c);
  }
  g.restore()
 }
 const routes=[
  [[-32,952],[-12,819],[192,734],[470,693],[515,592],[510,479],[514,362],[603,247],[749,202],[849,162],[928,78],[943,-104],[970,-260],[1108,-447]],
  [[477,695],[312,568],[320,368],[358,210],[352,113],[247,52]],
  [[842,169],[843,-85],[830,-244],[744,-343],[655,-371],[550,-338]],
 ];
 function sky(){
  const pad=worldBleed;
  if(hasArt(horizonArt)){
   const shift=clip((s.cx-645)*.11,-95,95),depth=clip((s.cz-150)*.016,-16,16);
   box(-pad,-pad,W+2*pad,H+2*pad,'#4c655b');
   g.imageSmoothingEnabled=true;g.drawImage(horizonArt,-126-shift-pad,-82-depth-pad,W+252+2*pad,285+pad);
   const p=570-shift,y=81-depth,r=g.createRadialGradient(p,y,8,p,y,236);
   r.addColorStop(0,'#ffd9a383');r.addColorStop(.4,'#ffc09131');r.addColorStop(1,'#ffd7a800');
   box(-pad,-pad,W+2*pad,220+pad,r);
   return;
  }
  const G=g.createLinearGradient(0,0,0,260);
  G.addColorStop(0,'#705584');G.addColorStop(.31,'#af6f94');G.addColorStop(.68,'#ed9190');G.addColorStop(1,'#ffcc9b');
  g.fillStyle=G;g.fillRect(-pad,-pad,W+2*pad,H+2*pad);
  const sx=543-(s.cx-500)*.16,sy=78-(s.cz-550)*.016;
  dot(sx,sy,62,'#ffc28f20');dot(sx,sy,49,'#ffc99033');dot(sx,sy,39,'#ffe5a7');
  for(let i=0;i<16;i++){
   const x=((i*143-s.cx*.18)%1170+1170)%1170-82,y=19+rand(i+61)*158,w=24+rand(i+81)*73;
   shape([[x,y+8],[x+w*.15,y+2],[x+w*.47,y],[x+w*.70,y+3],[x+w,y+8],[x+w*.63,y+11]],i%2?'#e98e9a80':'#f9b293aa');
   box(x+w*.16,y+12,w*.48,1,'#ffd3ab77');
  }
  for(let layer=0;layer<3;layer++){
   const y=147+layer*11+(s.cz-590)*.012,c=['#927580','#777776','#627365'][layer];
   const p=[[0,244]];
   for(let i=0;i<=52;i++){
    const x=i*21-30,k=Math.floor((x+s.cx*(.08+layer*.05))/21);
    p.push([x,y-rand(k*5+layer*39)*31+Math.sin(k*.45)*9]);
   }
   p.push([W,244]);shape(p,c);
  }
 }
 function strip(route,width,colors=['#cca27e','#c69b75','#cb9f78','#d1ab83'],rim='#f1c49686'){
  const normals=route.map(([x,z],i)=>{
   const [a,b]=route[Math.max(0,i-1)], [A,B]=route[Math.min(route.length-1,i+1)],dx=A-a,dz=B-b,m=Math.hypot(dx,dz)||1;
   return [dz/m,-dx/m];
  });
  for(let j=0;j<route.length-1;j++){
   const [x,z]=route[j],[X,Z]=route[j+1],n=normals[j],N=normals[j+1];
   const steps=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/26));
   const point=(t,offset)=>[lerp(x,X,t)+lerp(n[0],N[0],t)*offset,lerp(z,Z,t)+lerp(n[1],N[1],t)*offset,0];
   for(let i=0;i<steps;i++){
    const q=i/steps,t=(i+1)/steps,w=width*(.83+rand(Math.floor(q*23+j*7))*.27),v=width*(.83+rand(Math.floor(t*23+j*7))*.27);
    const k=screen(lerp(x,X,(q+t)/2),lerp(z,Z,(q+t)/2));if(k[0]<-135||k[0]>W+135||k[1]<104||k[1]>H+95)continue;
    poly([point(q,-w),point(q,w),point(t,v),point(t,-v)],colors[(j+i)%4]);
    if(i%2===0){edge(...point(q,-w*.84),...point(t,-v*.84),rim,1.08);edge(...point(q,w*.84),...point(t,v*.84),rim,.87)}
    if(i%3!==0){
     edge(...point(q,-w*.82),...point(q,w*.82),'#715a5660',.85);
     edge(...point(t,(i%2?.28:-.24)*v),...point(q,(i%2?.28:-.24)*w),'#80625142',.66);
    }
   }
  }
 }
 const meadow=Array.from({length:505},(_,i)=>[
  -135+rand(i*19+3)*1745,-675+rand(i*23+4)*1695,rand(i*31+9),rand(i*77+10)
 ]);
 function grassDetail(){
  for(const [x,z,r,u] of meadow){
   const q=screen(x,z),k=scaleAt(x,z);
   if(q[0]<-9||q[0]>W+9||q[1]<157||q[1]>H+9)continue;
   if(z>432&&x>411&&x<573||z>515&&x>118&&x<389||insideArena(x,z)||z<-251&&z>-455&&x>454&&x<850)continue;
   const h=(1+r*4.4)*k;
   ln(q[0],q[1],q[0]+(u-.45)*5*k,q[1]-h,u>.56?'#ddd18b75':'#59644477',1.0);
   if(r>.57)ln(q[0]+1.6*k,q[1],q[0]+3.4*k,q[1]-h*.63,'#7b734968',.84);
  }
 }
 function dawnPools(){
  // Soft pools of reflected sun, anchored in world space so the grass moves with the camera.
  for(const [x,z,r,t] of [[455,667,212,.34],[761,390,183,.27],[773,-210,164,.29],[1227,-535,176,.25]]){
   const [u,v]=screen(x,z),k=scaleAt(x,z),d=r*k;
   if(u+d<-20||u-d>W+20||v+d*.34<105||v-d*.34>H+20)continue;
   g.save();g.translate(u,v);g.rotate(-.16);g.scale(1,.34);
   const sheen=g.createRadialGradient(0,0,9,0,0,d);
   sheen.addColorStop(0,'#ffe19683');sheen.addColorStop(.52,'#f4c77849');sheen.addColorStop(1,'#ffd3a400');
   g.globalAlpha*=t;dot(0,0,d,sheen);g.restore();
  }
 }
 const groundRidge=x=>118+Math.sin(x*.008-s.cx*.0024)*13+Math.sin(x*.032+s.cz*.003)*3;
 function groundHorizon(x){
  const u=Math.floor(x/24)*24;
  return lerp(groundRidge(u),groundRidge(u+24),(x-u)/24);
 }
 function field(){
  sky();
  scenery.flock(291-s.cx*.08,75,'#532f47c4');
  scenery.rays(470,-25,248,'#ffce8b3d');
  const grass=g.createLinearGradient(0,108,0,H);
  grass.addColorStop(0,'#3f6358');grass.addColorStop(.30,'#587556');grass.addColorStop(.72,'#788c57');grass.addColorStop(1,'#899255');
  const span=Math.ceil(worldBleed/24),left=-24*span,right=W+24*span,base=H+worldBleed;
  const slope=[[left,base]];
  for(let i=-span;i<=W/24+span;i++){
   const k=i*24;slope.push([k,groundRidge(k)]);
  }
  slope.push([right,base]);shape(slope,grass);
  g.save();g.beginPath();slope.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();
  // Mosaic of short grass, worn limestone and packed earth in world space.
  for(const t of patches){
   const q=screen(t.x,t.z);
   if(q[0]<-53||q[0]>W+53||q[1]<104||q[1]>H+33)continue;
   poly([[t.x,t.z,0],[t.x+t.w,t.z-2,0],[t.x+t.w*1.25,t.z+t.h,0],[t.x+t.w*.18,t.z+t.h*1.30,0]],grasses[t.n]);
   if(t.n<2)edge(t.x,t.z,0,t.x+5,t.z+8,1,'#e1d69670',.72);
  }
  dawnPools();
  grassDetail();
  jungleBedding();
  for(let i=0;i<routes.length;i++)strip(routes[i],i?29:48);
  for(const trail of districtTrails)strip(trail.points,trail.width,trail.colors,trail.rim);
  if(s.wildRoute){
   jungleStream();
   strip(FOREST_TRAILS[0],26,['#bf9d6d','#ad8b58','#caa875','#b49663'],'#f4d29aa3');
   strip(FOREST_TRAILS[1],27,['#79a392','#6c9988','#83afa0','#71988f'],'#bff8d8a0');
   strip([[174,-494],...BACK_TRAIL.slice(1)],19,['#8c9060','#9e9b65','#a9a674','#949666'],'#bed79d8f');
   if(s.forestDone)strip(BACK_TRAIL,20,['#a89a68','#b4a271','#c3ae77','#ad9b67'],'#f7dda6a1');
   flat(112,177,-493,-480,.23,'#b5b28a');
  }
  for(const [a,b,c,d,base] of [[108,350,-121,62,'#a89979'],[494,807,-439,-282,'#9b9f70'],[954,1128,-354,244,'#ab9a70'],[ARENA.a,ARENA.b,ARENA.c,ARENA.d,s.done?'#d9b78c':'#a48b79']]){
   const corners=[screen(a,c),screen(b,c),screen(a,d),screen(b,d)];
   if(corners.every(q=>q[0]<-40)||corners.every(q=>q[0]>W+40)||corners.every(q=>q[1]>H+40))continue;
   flat(a,b,c,d,0,base);
   for(let x=a+4;x<b-17;x+=41)for(let z=c+4;z<d-19;z+=39){
    const R=rand(x+z*.61),u=Math.min(x+37,b-4),v=Math.min(z+35,d-4);
    flat(x,u,z,v,0,R>.7?'#d0b38b':R>.32?'#bda583':'#af9678');
    if(R>.51)edge(x,z+3,0,u-4,z+3,0,'#e6c39971',1.0);
   }
  }
  if(s.seen&2)for(let z=-435;z<-275;z+=25)flat(1085,1133,z,z+15,0,'#f3d09f');
  for(const [x,z] of [[326,501],[661,479],[918,195],[390,234],[847,-153],[1163,-464]]){
   const K=scaleAt(x,z);if(K<.43)continue;
   for(let j=0;j<6;j++){
    const a=x+(j-2.5)*8,d=z+rand(j+x)*28;
    edge(a,d,0,a+3,d-1,2+rand(j+z)*4,'#627248a8',1.5*K);
   }
  }
  courtMosaics();
  if(s.seen&2){
   // Slim mosaic borders frame the arena; the targeting circle remains a separate warning.
   for(const z of [-676,-463]){
    flat(1054,1483,z,z+7,.21,'#b49585');
    for(let x=1064;x<1480;x+=27){
     flat(x,x+8,z+1,z+5,.24,s.done?'#87c39c':'#d7b889');
    }
   }
   for(const q of FILM){
    const charged=!!(s.relays&(1<<q.idx));
    if(s.duel||charged)ring(q.x,q.z,.8,23,charged?'#a1ebbd42':'#efb77538',charged?'#c5f8c7a6':'#f3d9a782');
   }
  }
  dawnShadows();
  for(const q of DIALS)if(alignedDial(q)){
   const [dx,dz]=CARDINAL[q.want];
   const tx=q.x+dx*q.reachIn,tz=q.z+dz*q.reachIn;
   const wx=dz*10,wz=-dx*10;
   poly([[q.x+wx,q.z+wz,1],[tx+wx,tz+wz,1],[tx-wx,tz-wz,1],[q.x-wx,q.z-wz,1]],'#fbe89942');
   edge(q.x,q.z,2,tx,tz,2,'#ffecafaf',1.38);
  }
  g.restore();
  jungleAir();
 }
 const districtTrails=[
  {points:[[585,742],[626,625],[632,568],[684,488],[735,435],[813,505]],width:30,
   colors:['#e4c698','#d8b484','#edc99a','#d3ac83'],rim:'#fff4cdb0'},
  {points:[[405,516],[322,406],[370,240],[395,112],[388,41],[395,-154],[415,-275]],width:26,
   colors:['#c69279','#b9826c','#d6a180','#c18b71'],rim:'#ffe0ad9c'},
  {points:[[415,-275],[437,-369],[488,-460],[652,-489],[805,-451],[866,-310]],width:29,
   colors:['#acb088','#9ea47f','#bdba93','#a7aa82'],rim:'#e4ebbaa5'},
  {points:[[866,-310],[887,-117],[908,88],[884,228],[875,383],[813,505]],width:30,
   colors:['#d8b786','#c9a677','#e3c18c','#cdb18a'],rim:'#ffdf9ead'}
 ];
 const courts=[
  [589,692,533,603,'#c89e71','#f2d89b'],
  [356,429,4,91,'#b67e69','#efbf97'],
  [597,708,-524,-454,'#838b78','#d7ecc5'],
  [776,854,463,538,'#bd946e','#fbdea3']
 ];
 function courtMosaics(){
  for(const [a,b,c,d,base,line] of courts){
   const f=[screen(a,c),screen(b,d),screen(a,d),screen(b,c)];
   if(f.every(v=>v[0]<-70)||f.every(v=>v[0]>W+70)||f.every(v=>v[1]<104)||f.every(v=>v[1]>H+40))continue;
   flat(a,b,c,d,.17,base);flat(a+5,b-5,c+5,d-5,.20,base+'dd');
   for(let x=a+7;x<b-5;x+=13)for(let z=c+7;z<d-5;z+=13){
    const metric=Math.abs(x-(a+b)/2)/((b-a)*.49)+Math.abs(z-(c+d)/2)/((d-c)*.49);
    if(Math.abs(metric-.63)<.18||x===a+7||z===c+7)
     flat(x,Math.min(x+8,b-4),z,Math.min(z+8,d-4),.26,line+'b8');
   }
  }
 }
 const SOLAR_TOP={x:monumentX(620),z:monumentZ(29),h:monumentH(164)};
 function solarPhase(){
  const active=s.lightShow,age=active?s.t-active.t:Infinity;
  return age<4.2?{age,kind:active.kind,peak:(1-smooth((age-2.85)/1.35))}:null;
 }
 function tierGlow(o,i,show){
  if(!show)return;
  const {age,peak,kind}=show,isPortal=i===temple.length-1;
  const starts=kind==='dawn'?.57:.17;
  const alpha=peak*(motionOff?.72:smooth((age-starts-i*.104)/.30));
  if(alpha<.015)return;
  const {a,b,c,d,h}=o;
  lastPaint.push({depth:dist((a+b)/2,d)+.04,run:()=>{
   g.save();g.globalAlpha*=alpha;
   poly([[a,d+.17,h],[b,d+.17,h],[b,d+.17,h-9],[a,d+.17,h-9]],kind==='dawn'?'#ffcd777e':'#ffeba686');
   edge(a,d+.3,h,b,d+.3,h,'#ffc056aa',7.0);
   edge(a,d+.5,h,b,d+.5,h,'#fff2bb',2.45);
   if(isPortal)poly([[608,137],[629,137],[629,170],[608,170]].map(([x,y])=>[monumentX(x),d+.95,monumentH(y)]),'#ffd477db');
   g.restore();
  }});
  lastPaint.push({depth:dist(b,(c+d)/2)+.04,run:()=>{
   g.save();g.globalAlpha*=alpha;
   poly([[b+.15,c,h],[b+.15,d,h],[b+.15,d,h-8],[b+.15,c,h-8]],'#ffca7769');
   edge(b+.35,c,h,b+.35,d,h,'#ffd582',2.3);g.restore();
  }});
 }
 function rearMasonry(){
  const top=temple.at(-1),south=monumentX(596),north=monumentX(639),facing=top.c-.7;
  lastPaint.push({depth:dist(618,facing)+.3,run:()=>{
   const h=monumentH(149),H=monumentH(170);
   poly([[south+5,facing,h],[north-5,facing,h],[north-5,facing,H],[south+5,facing,H]],'#806b70');
   edge(south+5,facing,H,north-5,facing,H,'#d7c8a9',2.1);
  }});
  for(let i=0;i<34;i++){
   const t=i/33,z=monumentZ(-147+t*95),next=z+3.8,h=monumentH(1+t*136.4);
   lastPaint.push({depth:dist(618,z)+.20,run:()=>{
    flat(south,north,z,next,h,i%3?'#cfaf8e':'#c3a389');
    poly([[south,z,h-6],[north,z,h-6],[north,z,h],[south,z,h]],'#966f70');
    edge(south,z,h,north,z,h,'#efd3a7',1.13);
   }});
  }
  for(const [i,t] of temple.entries()){
   if(i===temple.length-1)continue;
   lastPaint.push({depth:dist((t.a+t.b)/2,t.c)+.06,run:()=>edge(t.a,t.c-.12,t.h-3,t.b,t.c-.12,t.h-3,i%3?'#cfb397':'#8baa9f',1.85)});
  }
 }
 function renderTemple(show){
  temple.forEach((v,i)=>stone(v.a,v.b,v.c,v.d,v.h,i?temple[i-1].h:0,s.done?['litStone','litRose','litStone','litMoss'][i%4]:v.kind));
  if(CX<0){rearMasonry();return}
  if(s.done){
   for(let i=1;i<temple.length-1;i+=2){
    const t=temple[i];lastPaint.push({depth:dist((t.a+t.b)/2,t.d)+.19,run:()=>edge(t.a,t.d,t.h-.75,t.b,t.d,t.h-.75,['#d38b91','#9fbca0','#e8b979'][i%3],2.65)});
   }
  }
  temple.forEach((v,i)=>{
   if(i===temple.length-1)return;
   lastPaint.push({depth:dist((v.a+v.b)/2,v.d)+.105,run:()=>{
    const y=v.h-3;
    const c=s.done?'#83c8ad':'#82a094';
    edge(v.a+1,v.d+.35,y,v.b-1,v.d+.35,y,i%3===0?c:'#f9d49a',i%3===0?2.55:1.75);
    if(i===0||i===3||i===6){
     for(let x=v.a+13;x<v.b-10;x+=24){
      poly([[x-4,v.d+.41,y-4],[x,v.d+.41,y-1],[x+5,v.d+.41,y-4],[x,v.d+.41,y-7]],i%2?'#b68b65':'#718f85');
     }
    }
   }});
  });
  const T=temple[temple.length-1];
  lastPaint.push({depth:dist(TARGET.x,T.d)+.3,run:()=>{
   const portal=(coords,z,c)=>poly(coords.map(([x,h])=>[monumentX(x),z,monumentH(h)]),c);
   portal([[604,137],[633,137],[633,174],[604,174]],T.d+.3,'#815f67');
   portal([[608,137],[629,137],[629,170],[608,170]],T.d+.8,'#4f4356');
   edge(monumentX(604),T.d+1,monumentH(174),monumentX(633),T.d+1,monumentH(174),'#ffdea4',2.4);
   const [u,v]=screen(monumentX(618),T.d+1.6,monumentH(177));
   dot(u,v,6.8,'#6e5362');dot(u,v,4.0,s.done?'#b4e5ac':'#f6cb80');
  }});
  const stairA=monumentX(595),stairB=monumentX(640);
  for(let i=0;i<34;i++){
   const t=i/33,z=monumentZ(154-t*96.4),h=monumentH(1+t*136.4),z1=monumentZ(150.7-t*96.4);
   lastPaint.push({depth:dist(stairB,z)+.18,run:()=>{
    flat(stairA,stairB,z1,z,h,i%3?'#e6be93':'#d7ad87');
    poly([[stairA,z,h-6],[stairB,z,h-6],[stairB,z,h],[stairA,z,h]],'#b78679');
    edge(stairA-1,z,h,stairB,z,h,'#f8d5a5',1.12);
    edge(stairA-1,z,h+2,stairA,z1,h+3,'#c79880',3.3);
    edge(stairB+1,z,h+2,stairB,z1,h+3,'#d7ac8e',3.3);
    if(show){
     const a=show.peak*(motionOff?.8:smooth((show.age-(show.kind==='dawn'?.67:.25)-t*.95)/.23));
     if(a>.01){g.save();g.globalAlpha*=a;flat(stairA,stairB,z1,z,h+.25,'#ffc673ac');edge(stairA,z,h+.4,stairB,z,h+.4,'#fff2bc',2.2);g.restore()}
    }
   }});
  }
  const landing=monumentH(137.4),front=monumentZ(58);
  lastPaint.push({depth:dist(618,front)+.15,run:()=>{
   flat(stairA,stairB,monumentZ(26),front,landing,'#e6be93');
   edge(stairA,front,landing,stairB,front,landing,'#ffdea4',1.45);
  }});
  temple.forEach((v,i)=>tierGlow(v,i,show));
 }
 function shadowAt(x,z,y,r=17){
  const p=screen(x,z,y+1),k=scaleAt(x,z);
  g.save();
  if(y>1){
   const tile=terrain().find(q=>q.h===y&&x>=q.a&&x<=q.b&&z>=q.c&&z<=q.d);
   if(tile){
    const points=[[tile.a,tile.c],[tile.b,tile.c],[tile.b,tile.d],[tile.a,tile.d]];
    g.beginPath();points.forEach(([a,b],i)=>{const q=screen(a,b,y+1);if(i)g.lineTo(...q);else g.moveTo(...q)});g.closePath();g.clip();
   }
  }
  const tail=screen(x+SUN_X*r*1.57,z+SUN_Z*r*1.57,y+1);
  const bearing=Math.atan2(tail[1]-p[1],tail[0]-p[0]),length=Math.hypot(tail[0]-p[0],tail[1]-p[1]);
  g.save();g.translate((p[0]+tail[0])*.5,(p[1]+tail[1])*.5);g.rotate(bearing);
  g.scale(1,.32);dot(0,0,length*.68+5*k,'#503b5459');g.restore();
  g.translate(...p);g.scale(k,.31*k);dot(0,0,r*.83,'#3f2a4082');
  g.restore();
 }
 function character(x,z,y,id,face,run,jump,size,echo=0,watch=null){
  const [u,v]=screen(x,z,y),k=scaleAt(x,z);
  const a=echo?s.followAngle:s.viewAngle, a0=Math.atan2(Math.sin(a),Math.cos(a)),n=Math.abs(a0);
  const pose=n<.60?0:n<1.90?1:n<2.66?3:2;
  const dir=Math.abs(Math.sin(a))>.16?Math.sign(Math.sin(a)):face;
  const view=['front','side','back','rear'][pose];
  const pace=echo?s.followPace:Math.hypot(s.vx,s.vz);
  const focus=gazeFor(id,!jump&&!s.aim&&pace<20&&s.landing<=.12&&s.jumpFX.land<=0,watch,u,v,size*k);
  if(jumpPose(u,v,id,dir,view,s.jumpFX,jump,s.vy,size*k))return;
  if(gazeIdle(u,v,id,pose===0?0:pose===2?2:1,dir,size*k,focus))return;
  if(run&&!jump&&s.landing<.24&&runningPose(u,v,id,dir,view,echo?s.followGait:s.gait,size*k))return;
  const gait=echo?s.followGait:s.gait,stride=run&&!jump?Math.sin(gait*Math.PI):0;
  const scale=size*(id?.87:1)*k;
  const breathe=motionOff?0:Math.sin((clock+echo)*3.2)*.75;
  const squash=echo?0:s.landing*.077;
  const hasWalk=walking.complete&&walking.naturalWidth;
  const hasTurn=turns.complete&&turns.naturalWidth;
  if(pose===1||!hasTurn){
   const cam0=cam;cam=0;actor(u,v,0,id,dir,run,jump,size*k);cam=cam0;return;
  }
  let sheet=turns,frame=pose===0?0:pose===2?2:1,flip=dir;
  if(hasWalk&&(run||jump)){
   sheet=walking;frame=(pose===0?0:2)+(Math.floor(gait)%2);
   flip=pose===3?dir:1;
  }
  const vw=111*scale*(1+squash*.23),vh=119*scale*(1+.020*Math.abs(stride)-.007*breathe-squash);
  g.save();g.translate(u,v-(Math.abs(stride)*2.7+breathe)*k);g.scale(flip,1);
  g.rotate(motionOff?0:stride*.039+(jump?.07:0));g.imageSmoothingEnabled=true;
  g.drawImage(sheet,frame*112,id*128,112,128,-vw*.5,-vh,vw,vh);g.restore();
 }
 function drawCast(frame,x,z,h=0,zoom=1,face=1){
  if(!cast.complete||!cast.naturalWidth)return false;
  const [u,v]=screen(x,z,h),k=scaleAt(x,z),air=frame<2;
  const ww=(air?84:103)*zoom*k,hh=(air?88:109)*zoom*k;
  g.save();g.translate(u,v+(motionOff?0:Math.sin(clock*(air?7.4:3.0)+frame)*k*(air?1.5:.65)));
  g.scale(face,1);g.rotate(motionOff?0:Math.sin(clock*(air?4.7:2.7)+frame)*(air?.036:.008));
  g.imageSmoothingEnabled=true;
  if(air)drawMiettePose(cast,frame,ww,hh,-hh*.51,false);
  else g.drawImage(cast,152*frame,0,152,160,-ww*.5,-hh,ww,hh);
  g.restore();return true;
 }
 function plazaBird(x,z,h,face=1){
  wingCue(...screen(x,z,h),Math.hypot(x-s.x,z-s.z,(h-s.y)*.45));
  if(drawCast(motionOff?0:Math.floor(clock*9)%2,x,z,h,.85,face))return;
  const p=screen(x,z,h),old=cam;cam=0;bird(...p,0,false);cam=old;
 }
 function drawInes(){
  const q=contacts[0],p=screen(q.x,q.z,q.h);
  shadowAt(q.x,q.z,q.h,15);
  const look=Math.hypot(s.x-q.x,s.z-q.z)<85?Math.sign(screen(s.x,s.z,s.y)[0]-p[0])*.37:.07;
  if(window.mietteInes?.draw(...p,.79,1,{look})||drawCast(2,q.x,q.z,q.h,.79))return;
  g.save();g.translate(...p);
  shape([[-15,-4],[-14,-42],[-11,-57],[-2,-65],[13,-60],[17,-40],[13,0],[4,0],[2,-16],[-1,-1]],'#4e536f');
  shape([[-16,-42],[5,-48],[17,-39],[13,-17],[-12,-18]],'#bf7e8d');
  shape([[-11,-62],[8,-65],[16,-57],[14,-46],[2,-42],[-8,-47]],'#e4ac8b');
  shape([[-15,-63],[-10,-70],[0,-73],[13,-68],[16,-60],[6,-62],[-4,-61],[-8,-47],[-16,-49]],'#4b3b58');
  box(6,-56,3,4,'#342b45');box(7,-48,5,1.8,'#fff0d4');box(-6,-38,16,12,'#efca96');box(-3,-34,7,1,'#b57673');
  g.restore()
 }
 function lightObject(){
  const q=contacts[1],p=screen(q.x,q.z,q.h);
  const on=!!(s.seen&2)||s.aim;
  box(p[0]-3,p[1]-34,6,34,'#705a71');
  dot(p[0],p[1]-37,20,on?'#fae09d77':'#a7d6bf66');
  dot(p[0],p[1]-37,15,on?'#f8eabf':'#a7d6bf');dot(p[0],p[1]-37,11,on?'#fffbd1':'#368e88');
  box(p[0]-5,p[1]-43,10,3,'#e6f4ce');
 }
 function drawBeam(){
  if(!(s.seen&2)&&!s.aim)return;
  const [x,y]=screen(MIRROR.x,MIRROR.z,MIRROR.h),{target,point}=beam(),t=s.aim?point:target;
  const inRange=!s.aim||aligned(), col=inRange?'#f9fac0':'#ffce87';
  const mag=Math.hypot(t[0]-x,t[1]-(y-36))||1, nx=-(t[1]-y+36)/mag,nz=(t[0]-x)/mag;
  shape([[x-3,y-36],[t[0]+15*nx,t[1]+15*nz],[t[0]-15*nx,t[1]-15*nz],[x+3,y-36]],inRange?'#fff3a777':'#ffda8a66');
  ln(x,y-36,t[0],t[1],inRange?'#fffbd3ed':'#ffdf9de0',2.4);
  dot(...t,15,inRange?'#faffbf48':'#ffcc7d55');dot(...t,5,col);
  if(!s.aim)return;
  const [u,v]=target;
  g.save();g.beginPath();g.arc(u,v,LOCK_RADIUS,0,Math.PI*2);g.strokeStyle=inRange?'#e7ffb2':'#fff1c8';g.lineWidth=2.2;g.stroke();g.restore();
  ln(u-28,v,u-17,v,col,1.8);ln(u+17,v,u+28,v,col,1.8);ln(u,v-27,u,v-16,col,1.8);ln(u,v+16,u,v+27,col,1.8);
  label(u,Math.max(14,v-42),inRange?'B · VALIDER':'CIBLE','#382642e8');
 }
 function luminousLine(a,b,color,width,strength){
  if(strength<.01)return;
  g.save();g.globalAlpha*=strength;
  ln(...a,...b,color+'21',width*4.5);
  ln(...a,...b,color+'80',width*1.9);
  ln(...a,...b,'#fff5ce',width*.65);
  g.restore();
 }
 function skyCrown(p,age,alpha,dawn){
  const [u,v]=p;
  if(alpha<.015||v>H+170||u<-160||u>W+160)return;
  const halo=g.createLinearGradient(0,v-69,0,v+65);
  halo.addColorStop(0,'#ffb84c00');halo.addColorStop(.52,'#ffc47187');halo.addColorStop(1,'#ffb85b00');
  g.save();g.globalAlpha*=alpha;
  dot(u,v,68,halo);dot(u,v,29,'#ffe9a950');dot(u,v,15,'#fff3b798');dot(u,v,7,'#fff6d8');
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,length=i%2?25:47,dx=Math.cos(a),dy=Math.sin(a);
   shape([[u+dx*4-dy*2.7,v+dy*4+dx*2.7],[u+dx*length,v+dy*length],[u+dx*4+dy*2.7,v+dy*4-dx*2.7]],'#ffefbbdc');
  }
  if(!motionOff)for(let i=0;i<32;i++){
   const t=clip((age-(dawn?1.31:.68)-(i%5)*.064)/1.87,0,1);
   if(t<=0||t>=1)continue;
   const a=rand(i*37+72)*Math.PI*2,r=(14+rand(i*93+4)*125)*t;
   const x=u+Math.cos(a)*r,y=v+Math.sin(a)*r*.63-19*t+35*t*t;
   g.globalAlpha=alpha*Math.sin(Math.PI*t)*.96;
   shape([[x-3,y],[x,y-2.8],[x+3,y],[x,y+2.8]],i%4?'#ffe9b2':'#fff9e0');
  }
  g.restore();
 }
 function solarEffects(show){
  for(const q of DIALS){
   const turn=s.turns[q.idx],age=turn?s.t-turn.t:Infinity;
   const gather=show?.kind==='dawn';
   if(!alignedDial(q)||(!gather&&age>1.1)||s.aim)continue;
   const [dx,dz]=CARDINAL[q.want];
   const a=screen(q.x,q.z,20),b=screen(q.x+dx*q.reachIn,q.z+dz*q.reachIn,8);
   const progress=motionOff?1:smooth((gather?show.age:age)/.64);
   const c=[lerp(a[0],b[0],progress),lerp(a[1],b[1],progress)];
   const opacity=gather?show.peak*(1-smooth((show.age-1.6)/1.1)):(1-smooth((age-.52)/.58));
   luminousLine(a,c,q.ink,2.7,opacity);
   if(opacity>.025){g.save();g.globalAlpha*=opacity;dot(...c,7,'#ffd68883');dot(...c,2.6,'#fff7c0');g.restore()}
  }
  if(!show||s.aim)return;
  const {age,kind,peak}=show,dawn=kind==='dawn';
  const target=screen(SOLAR_TOP.x,SOLAR_TOP.z,SOLAR_TOP.h);
  const foot=screen(619,96,7);
  const fire=smooth((age-(dawn?1.38:.49))/.49)*peak;
  if(dawn){
   const climb=motionOff?1:smooth((age-.65)/.88);
   luminousLine(foot,[lerp(foot[0],target[0],climb),lerp(foot[1],target[1],climb)],'#ffd47a',5.0,peak*(1-smooth((age-1.48)/1.0))*climb);
  }else{
   const [u,v]=screen(MIRROR.x,MIRROR.z,MIRROR.h);
   luminousLine([u,v-36],screen(TARGET.x,TARGET.z,TARGET.h),'#ffee91',6.9,peak*(1-smooth((age-.83)/1.56)));
  }
  skyCrown(target,age,motionOff?peak*.78:fire,dawn);
  if(age>1.16){
   const entry=screen(GATE.x,137,24),k=motionOff?1:smooth((age-1.16)/.69);
   luminousLine(target,[lerp(target[0],entry[0],k),lerp(target[1],entry[1],k)],'#ffbe69',3.6,k*peak*(1-smooth((age-2.1)/1.1)));
  }
  if(!motionOff){
   const t=clip((age-(dawn?1.48:.58))/1.61,0,1);
   if(t>0&&t<1){
    g.save();g.globalAlpha*=Math.sin(Math.PI*t)*.60;
    ring(618,29,2,63+t*230,null,'#ffe2a184');
    ring(618,29,3,68+t*230,null,'#fff5bd62');g.restore();
   }
  }
 }
 function label(x,y,t,col='#3a2f46df'){
  g.save();g.font='800 13px ui-monospace, monospace';g.textAlign='center';g.textBaseline='middle';
  const w=g.measureText(t).width+14;
  box(x-w/2,y-9,w,18,col);g.fillStyle='#ffebbc';g.fillText(t,x,y);g.restore();
 }
 function cardObject(){
  if(s.seen&4)return;
  const q=contacts[2],p=screen(q.x,q.z,19+(motionOff?0:Math.sin(clock*4)*4));
  const cam0=cam;cam=0;postcard(...p,0,true);cam=cam0;
 }
 function marker(q,kind){
  const n=near(), close=n?.id===q.id&&(q.id==='glyph'?q.glyph===n.glyph:q.id!=='echo'||q.note===n.note);
  const a=screen(q.x,q.z,q.h);
  if(a[0]<-70||a[0]>W+70||a[1]<-15||a[1]>H+40)return;
  g.save();g.translate(...a);
  if(kind==='glyph'||kind==='stele'){
   const f=kind==='stele'?1.16:1, on=kind==='glyph'&&glyphOrder.indexOf(q.glyph)<s.glyph;
   shape([[-14,0],[-13,-34*f],[4,-42*f],[17,-34*f],[15,0]],'#776976');
   shape([[-15,-4],[-14,-36*f],[3,-43*f],[13,-36*f],[13,-4]],on?'#aac48f':'#9e8d79');
   if(kind==='stele'){
    for(let i=0;i<4;i++)ln(-9,-32+i*5,7-i%2*4,-32+i*5,'#f1dfab',1.65);
   }else if(q.glyph==='soleil'){dot(0,-24,5.5,on?'#fff5b4':'#f2c87e');for(let i=0;i<8;i++){const t=i*Math.PI/4;ln(Math.cos(t)*8,-24+Math.sin(t)*8,Math.cos(t)*10,-24+Math.sin(t)*10,'#f6d29a',1.15)}}
   else if(q.glyph==='eau'){for(let i=0;i<3;i++){for(let j=0;j<4;j++)ln(-9+j*4,-27+i*5+j%2*2,-5+j*4,-27+i*5+(j+1)%2*2,'#b8e4d6',1.4)}}
   else{shape([[-9,-22],[-7,-31],[-3,-27],[4,-27],[8,-31],[9,-22],[5,-16],[-6,-16]],'#f5cd9b');dot(-5,-23,1.3,'#493a49');dot(5,-23,1.3,'#493a49');dot(0,-19,1.5,'#493a49')}
  }else if(kind==='echo'){
   const on=!!(s.echo&(1<<q.note));
   g.save();g.scale(1,.49);
   dot(0,0,20,on?'#cff2a3':'#536e79');
   dot(0,0,15,on?'#98bf89':'#739b9c');
   dot(0,0,8,on?'#eef8c6':'#b2d8ca');g.restore();
   if(on)box(-1,-18,2,12,'#d7f0ab88');
  }
  g.restore();
  if(kind==='glyph'||kind==='echo')return; // dedicated, consistent puzzle signage
  if(close||!focusLabel&&Math.hypot(s.x-q.x,s.z-q.z)<126){
   const cap=kind==='glyph'?glyphNames[q.glyph].toUpperCase():kind==='stele'?'STÈLE':'DALLE '+(q.note+1);
   if(kind!=='echo'||!(s.echo&(1<<q.note)))label(a[0],a[1]-(kind==='echo'?22:53),close?'B · '+cap:cap);
  }
 }
 const glyphInkColor={jaguar:'#f1ba8d',soleil:'#ffe0a2',eau:'#9fe9d7'};
 function oldGlyph(name,x,y,k,ink){
  g.save();g.translate(x,y);g.scale(k,k);
  if(name==='soleil'){
   glyphInk(2,0,0,.92,ink);
  }else if(name==='eau'){
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)ln(-10+i*5,-6+j*5+(i%2)*2,-5+i*5,-6+j*5+((i+1)%2)*2,ink,1.8);
  }else{
   shape([[-10,-2],[-9,-10],[-5,-9],[-3,-6],[3,-6],[6,-10],[9,-10],[11,-1],[9,5],[5,9],[-5,9],[-9,6]],ink);
   dot(-5,-1,1.55,'#463342');dot(5,-1,1.55,'#463342');dot(0,3,1.75,'#463342');
   ln(-2,6,2,6,'#463342',.8);
  }
  g.restore();
 }
 function glyphFrieze(){
  const q=contacts[3];
  if(gapTo(q)>181)return;
  const k=scaleAt(q.x,q.z),p=screen(q.x,q.z,131),x=clip(p[0],143,W-143),y=Math.max(79,p[1]);
  if(p[0]<-49||p[0]>W+49||p[1]>H+14)return;
  g.save();g.translate(x,y);g.scale(clip(k,.87,1.07),clip(k,.87,1.07));
  shape([[-114,-27],[114,-27],[125,-16],[125,26],[114,34],[-114,34],[-125,26],[-125,-16]],'#453245f3');
  ln(-108,-22,108,-22,'#ffcb8e',1.25);ln(-108,29,108,29,'#c48166',1.14);
  for(const [i,name] of glyphOrder.entries()){
   const x=(i-1)*76,lit=i<s.glyph,now=i===s.glyph;
   const ink=glyphInkColor[name];
   if(now){vaultHalo(x,0,21,ink+'91',ink+'00');dot(x,0,15,'#744d59')}
   else dot(x,0,15,lit?'#6a7865':'#3e3a4b');
   oldGlyph(name,x,0,.91,lit?'#fff3c6':ink);
   g.save();g.textAlign='center';g.fillStyle='#ffedd2';g.font='800 9px ui-monospace, monospace';
   g.fillText((lit?'✓':i+1)+' '+glyphNames[name].toUpperCase(),x,22);g.restore();
   if(i<2)shape([[x+29,-3],[x+38,-3],[x+38,-7],[x+44,0],[x+38,7],[x+38,3],[x+29,3]],'#ebbd88');
  }
  g.restore();
 }
 function echoInlay(q){
  const p=screen(q.x,q.z,q.h+3),k=scaleAt(q.x,q.z),on=!!(s.echo&(1<<q.note));
  if(p[0]<-72||p[0]>W+72||p[1]<-28||p[1]>H+37)return;
  const r=q.note+1,ink=echoColor[q.note];
  ring(q.x,q.z,q.h+.5,24,on?ink+'53':'#305c6380',on?ink:'#d8ebba9e');
  g.save();g.translate(...p);g.scale(k,k);
  for(let i=0;i<r;i++){const x=(i-(r-1)/2)*5;ln(x,-4,x,4,ink,2.1)}
  if(on)vaultHalo(0,-2,21,ink+'6a',ink+'00');
  g.restore();
  const age=s.t-s.echoAt[q.note];
  const wave=motionOff?0:age<1.10?1-smooth(age/1.10):0;
  if(wave>0){
   g.save();g.globalAlpha*=wave;
   for(let i=0;i<3;i++){
    const r=22+age*43+i*7;ring(q.x,q.z,q.h+3+age*14,r,null,ink);
   }
   for(let i=0;i<7;i++){
    const x=p[0]+Math.cos(i*2.83)*(11+age*22),y=p[1]-17-age*36-i%3*7;
    dot(x,y,1.3+i%2,ink);
   }
   g.restore();
  }
  if(q.h>0&&!on){
   const [x,z]=echoPad(q),near=gapTo(q)<140;
   ring(x,z,1.3,near?16:13,'#576d5d55',ink+'9c');
   const [u,v]=screen(x,z,4),dest=screen(q.x,q.z,q.h+2);
   if(near){
    const rise=motionOff?1:.73+.27*Math.sin(clock*4.2+q.note);
    g.save();g.globalAlpha*=rise;
    for(let i=1;i<=5;i++){
     const t=i/6;dot(lerp(u,dest[0],t),lerp(v,dest[1],t)-31*Math.sin(t*Math.PI),i===5?2.8:1.75,ink);
    }
    g.restore();
   }
  }
 }
 function plazaPuzzleClues(contact,goal){
  if(s.aim||s.duel)return;
  const glyphs=contacts.filter(q=>q.id==='glyph');
  for(const q of glyphs){
   if(gapTo(q)>158)continue;
   const k=scaleAt(q.x,q.z),[u,v]=screen(q.x,q.z,35),i=glyphOrder.indexOf(q.glyph),ink=glyphInkColor[q.glyph];
   const active=i<s.glyph,showNext=i===s.glyph&&s.steleSeen;
   vaultHalo(u,v-1,24*k,ink+(showNext?'a0':'41'),ink+'00');
   dot(u,v,13*k,'#443347');oldGlyph(q.glyph,u,v,.89*k,active?'#fff7c0':ink);
   if(showNext||active||q===contact){
    const age=s.glyphPulse?.name===q.glyph?s.t-s.glyphPulse.t:8;
    ring(q.x,q.z,1,showNext?29:22,active?ink+'35':null,age<.8&&s.glyphPulse.bad?'#ffa28f':ink);
   }
   if(q===contact)label(u,v-22,'B · '+glyphNames[q.glyph].toUpperCase());
  }
  glyphFrieze();
  const echoes=contacts.filter(q=>q.id==='echo');
  for(const q of echoes){
   if(gapTo(q)>161)continue;
   const pending=!(s.echo&(1<<q.note)),[u,v]=screen(q.x,q.z,q.h+32);
   if(u<74||u>W-74||v<70||v>H-25)continue;
   if(q===contact)label(u,v,'B · '+echoToneName[q.note],'#203d49ef');
   else if(pending&&(q===goal||Math.hypot(s.x-echoPad(q)[0],s.z-echoPad(q)[1])<35)&&s.y<q.h-4&&gapTo(q)<99){
    const pad=screen(...echoPad(q),-3);
    label(pad[0],Math.min(pad[1]+13,H-26),'A · SAUTE SUR LA DALLE','#274450ef');
   }
  }
  const q=echoes[1];
  if(s.z< -221&&s.z>-480&&Math.abs(s.x-q.x)<229){
   const p=screen(651,-357,104),x=clip(p[0],103,W-103),y=Math.max(74,p[1]);
   if(p[1]<H-60&&p[0]>30&&p[0]<W-30){
    box(x-68,y-13,136,26,'#1b3b48e9');
    for(let i=0;i<3;i++){
     const on=!!(s.echo&(1<<i)),u=x-43+i*43;
     dot(u,y,8,on?echoColor[i]:'#355864');
     for(let j=0;j<=i;j++)ln(u+(j-i/2)*3,y-3,u+(j-i/2)*3,y+3,on?'#2f535c':echoColor[i],1.3);
    }
    ln(x-64,y+12,x+64,y+12,'#b4d7bb',1.05);
   }
  }
 }
 function hiding(x,z,y){
  const slab=(lo,hi,p,dir)=>{
   if(Math.abs(dir)<.00001)return p>=lo&&p<=hi?[-Infinity,Infinity]:[Infinity,-Infinity];
   const a=(lo-p)/dir,b=(hi-p)/dir;
   return [Math.min(a,b),Math.max(a,b)];
  };
  for(const t of temple){
   const X=slab(t.a,t.b,x,SX),Z=slab(t.c,t.d,z,CX);
   const lo=Math.max(0,X[0],Z[0]),hi=Math.min(X[1],Z[1]);
   if(hi>lo&&lo>0&&y+19+lo*DH/VH<t.h)return true;
  }
  return false;
 }
 function map(){
  if(!mctx||mode!=='play'||s.aim)return;
  const u=plazaMap.width,v=plazaMap.height, edge=7, boxw=u-2*edge,boxh=v-2*edge;
  const left=s.wildRoute?bounds.a:plazaWest;
  const X=x=>edge+(x-left)/(bounds.b-left)*boxw,Z=z=>edge+(z-bounds.c)/(bounds.d-bounds.c)*boxh;
  const tile=(a,b,c,d,col)=>{mctx.fillStyle=col;mctx.fillRect(X(a),Z(c),X(b)-X(a),Z(d)-Z(c));};
  mctx.fillStyle='#3d344b';mctx.fillRect(0,0,u,v);tile(left,bounds.b,bounds.c,bounds.d,'#6f8674');
  tile(28,388,-173,154,'#887571');tile(452,850,-455,-251,'#789c89');tile(947,1130,-367,285,'#bca77e');
  for(const route of routes){
   mctx.beginPath();route.forEach(([x,z],i)=>i?mctx.lineTo(X(x),Z(z)):mctx.moveTo(X(x),Z(z)));
   mctx.lineWidth=2;mctx.strokeStyle='#e7c99495';mctx.stroke();
  }
  tile(ARENA.a,ARENA.b,ARENA.c,ARENA.d,'#9b7890');
  tile(PYR.a,PYR.b,PYR.c,PYR.d,s.done?'#c08888':'#695769');tile(PYR.a+32,PYR.b-32,PYR.c+29,PYR.d-29,'#88717c');
  tile(PYR.a+73,PYR.b-73,PYR.c+63,PYR.d-63,'#aa8e8d');tile(deck.a,deck.b,deck.c,deck.d,'#917669');
  const ball=(x,y,r,col)=>{mctx.fillStyle=col;mctx.beginPath();mctx.arc(x,y,r,0,Math.PI*2);mctx.fill();};
  if(s.vault){
   const xmax=s.galleryStamp?VAULT.b:869;
   const x=a=>edge+(a-VAULT.a)/(xmax-VAULT.a)*boxw,z=a=>edge+(a-VAULT.c)/(VAULT.d-VAULT.c)*boxh;
   mctx.fillStyle='#182a36';mctx.fillRect(0,0,u,v);
   for(const [a,b,c,d] of [[416,824,-376,-143],[502,738,-143,-44],[410,830,-44,196],[549,691,196,433],[491,749,433,704]]){
    mctx.fillStyle='#527b7a';mctx.fillRect(x(a),z(c),x(b)-x(a),z(d)-z(c));
   }
   ball(x(ALTAR.x),z(ALTAR.z),3.7,s.sunRelief?'#c3efc4':'#ffce87');ball(x(EXIT.x),z(EXIT.z),3.3,'#ffb777');
   if(s.sunRelief)for(const q of GLYPH_CLUE)ball(x(q.x),z(q.z),2.6,q.idx<s.galleryStep?q.color:'#9cae9c');
   if(s.galleryStep===3&&!s.galleryStamp)ball(x(GALLERY_STAMP.x),z(GALLERY_STAMP.z),3.4,'#ffe196');
   if(hatchProgress()>.3){
    mctx.fillStyle='#84976d';for(const [a,b,c,d] of branch)mctx.fillRect(x(a),z(c),x(b)-x(a),z(d)-z(c));
    ball(x(WILD_EXIT.x),z(WILD_EXIT.z),3.8,'#deffad');
   }
   ball(x(s.x),z(s.z),3.4,'#ffffe4');return;
  }
  for(const [x,z,b] of MISSION_MARKS){ball(X(x),Z(z),3.7,'#5b4657');ball(X(x),Z(z),2.4,s.seen&b?'#bbe8c8':'#e6b28a');}
  const next=dawnTarget();
  for(const q of (s.dawnStamp?[]:dawnCount()===3?[DAWN]:DIALS)){
   const x=X(q.x),y=Z(q.z),r=next===q?5.4:3.7;
   mctx.fillStyle=next===q?'#fffbd9':q!==DAWN&&alignedDial(q)?'#add6af':'#584759';
   mctx.beginPath();mctx.moveTo(x,y-r);mctx.lineTo(x+r*.86,y);mctx.lineTo(x,y+r);mctx.lineTo(x-r*.86,y);mctx.closePath();mctx.fill();
   if(next===q)ball(x,y,1.9,'#83613c');
  }
  if(s.seen&2){
   const q=s.duel||s.done?MACHINE:ENTRY;
   ball(X(q.x),Z(q.z),4.3,'#493149');ball(X(q.x),Z(q.z),3,s.done?'#b8f3bf':'#f9d5a5');
   if(s.duel&&s.relays!==3)for(const d of FILM){ball(X(d.x),Z(d.z),2.5,s.relays&(1<<d.idx)?'#b8f3bf':'#fff0ae')}
  }
  if(gateProgress()>.75){
   const x=X(GATE.x),y=Z(GATE.z);mctx.fillStyle='#372f43';mctx.fillRect(x-4,y-4,8,7);
   mctx.fillStyle=s.sunRelief?'#b8efcd':'#ffc580';mctx.fillRect(x-2,y-2,4,4);
  }
  if(s.wildRoute){
   tile(bounds.a,83,bounds.c,-173,'#547564');
   const mini=(line,col)=>{
    mctx.beginPath();line.forEach(([a,b],i)=>i?mctx.lineTo(X(a),Z(b)):mctx.moveTo(X(a),Z(b)));
    mctx.strokeStyle=col;mctx.lineWidth=1.6;mctx.stroke();
   };
   mini(FOREST_TRAILS[0],'#f4cb85');mini(FOREST_TRAILS[1],'#a2e8d1');
   if(s.forestDone&&!s.boardVisited)mini(BACK_TRAIL,'#fff0ab');
   WILD_LIGHTS.forEach(q=>ball(X(q.x),Z(q.z),2.6,s.forestLights&(1<<q.idx)?q.ink:'#2b4d48'));
   ball(X(WILD_ENTRY.x),Z(WILD_ENTRY.z),3.3,'#ddf0a3');
  }
  mctx.fillStyle='#48354c';mctx.fillRect(X(BOARD.x)-3.4,Z(BOARD.z)-3.2,6.8,6.4);
  mctx.fillStyle='#fff0bb';mctx.fillRect(X(BOARD.x)-1.9,Z(BOARD.z)-1.7,3.8,3.4);
  const target=guidingDawn();
  if(target&&(s.help||s.forestDone&&!s.boardVisited||target===WILD_LOOK||target===WILD_FORK)){
   const x=X(target.x),y=Z(target.z);
   mctx.beginPath();mctx.arc(x,y,6.5,0,Math.PI*2);mctx.lineWidth=2.2;mctx.strokeStyle='#fff4c2';mctx.stroke();ball(x,y,2.4,'#ffdb85');
  }
  ball(X(s.x),Z(s.z),5.0,'#2d2539');ball(X(s.x),Z(s.z),3.35,'#fff6d8');
  mctx.fillStyle='#fff4c9';mctx.font='800 10px sans-serif';mctx.fillText('N',u-15,13);
 }
 function ring(x,z,y,r,col,line=null){
  const polyPoints=Array.from({length:24},(_,i)=>[x+Math.cos(i*Math.PI/12)*r,z+Math.sin(i*Math.PI/12)*r,y]);
  if(col)poly(polyPoints,col);
  if(line){g.save();g.beginPath();polyPoints.forEach((v,i)=>{const a=screen(...v);if(!i)g.moveTo(...a);else g.lineTo(...a)});g.closePath();g.strokeStyle=line;g.lineWidth=2;g.stroke();g.restore();}
 }
 function renderFinale(){
  for(const q of FILM){
   lastPaint.push({depth:dist(q.x,q.z)+1,run:()=>{
    const on=!!(s.relays&(1<<q.idx));
    ring(q.x,q.z,1,25,on?'#d9efb2':'#83647b',on?'#fbf3b7':'#ead3b0');
    ring(q.x,q.z,2,15,on?'#8fbd98':'#b18c9a',on?'#fcf1c7':'#d6b3ab');
    ring(q.x,q.z,3,7,on?'#fff5b1':'#ffce87');
   }});
  }
  for(const [x,z] of [[1045,-452],[1172,-458],[1481,-449],[1052,-677]]){
   lastPaint.push({depth:dist(x,z),run:()=>{const p=screen(x,z);
    box(p[0]-7,p[1]-29,14,29,'#7b6775');box(p[0]-10,p[1]-35,20,7,'#dbc2a1');
    box(p[0]-3,p[1]-42,6,9,s.seen&2?'#ffde86':'#a39591');
   }});
  }
  lastPaint.push({depth:dist(MACHINE.x,MACHINE.z)+3,run:()=>{
   const p=screen(MACHINE.x,MACHINE.z,MACHINE.h);
   g.save();g.translate(...p);
   shape([[-32,0],[-34,-42],[-24,-61],[12,-66],[29,-54],[29,0]],s.done?'#8f6c7d':'#4a3e57');
   shape([[-32,-40],[13,-51],[29,-44],[29,-3],[-32,1]],s.done?'#ab7b82':'#60506b');
   box(-23,-53,43,9,'#b48484');box(-17,-34,33,22,s.done?'#f4cf97':'#2e2b43');
   box(-10,-29,21,5,s.done?'#fbdeb1':'#dcab7b');dot(2,-48,5,s.done?'#fff6bb':'#f1cb85');
   if(s.done){postSilhouette(-20,-24,-.26);postSilhouette(18,-45,.22);}
   g.restore();
  }});
  if(s.duel&&!s.done){
   const x=1262,z=-652;
   lastPaint.push({depth:dist(x,z)+3,run:()=>{
    if(drawCast(3,x,z,0,.98))return;
    const p=screen(x,z);
    g.save();g.translate(...p);
    shape([[-17,0],[-12,-35],[-13,-58],[-4,-65],[13,-61],[17,-41],[12,0]],'#593d61');
    shape([[-19,-41],[-13,-55],[12,-55],[21,-43],[14,-33],[-16,-34]],'#865877');
    box(-8,-57,16,15,'#bf947f');box(-13,-64,27,6,'#51334e');box(-7,-72,17,9,'#51334e');
    box(5,-44,23,15,'#362d47');dot(25,-37,5,'#edd19d');g.restore();
   }});
  }
 }
 function postSilhouette(x,y,a){
  g.save();g.translate(x,y);g.rotate(a);box(-5,-4,20,12,'#fff0c1');box(7,-2,5,4,'#bc7a88');box(-2,1,6,1,'#aa8c91');g.restore();
 }
 function duelLight(){
  const q=s.shot;
  if(!q||!s.duel)return;
  const t=clip(1-(q.at-s.t)/FLASH_DELAY,0,1),p=screen(COLLECTOR.x,COLLECTOR.z,48),b=screen(q.x,q.z,4);
  const dx=b[0]-p[0],dy=b[1]-p[1],d=Math.hypot(dx,dy)||1,w=10+t*11,ox=-dy*w/d,oy=dx*w/d;
  shape([p,[b[0]+ox,b[1]+oy],[b[0]-ox,b[1]-oy]],'#ffd49032');
  ln(...p,...b,'#ffdea478',1.45+t*1.25);
  vaultHalo(...p,18+16*t,'#ffd2899e','#ffc65c00');
  const r=28-9*t;
  for(const a of [-1,1])for(const c of [-1,1]){
   ln(b[0]+a*r,b[1]+c*r*.63,b[0]+a*(r-8),b[1]+c*r*.63,'#fff3b7',1.6);
   ln(b[0]+a*r,b[1]+c*r*.63,b[0]+a*r,b[1]+c*(r*.63-5),'#fff3b7',1.6);
  }
 }
 function finaleLabels(){
  if(!(s.seen&2)||s.aim)return;
  const nearQ=near(), inY=q=>Math.hypot(s.x-q.x,s.z-q.z)<425;
  if(!s.duel&&!s.done&&inY(ENTRY))label(...screen(ENTRY.x,ENTRY.z,91),nearQ?.id==='finale'?'B · SUIVRE MIETTE':'MIETTE · FINALE','#4b364fea');
  if(s.done&&inY(ENTRY)&&gapTo(ENTRY)<175)label(...screen(ENTRY.x,ENTRY.z,77),nearQ===REPLAY?'B · REVOIR LA FINALE':'FINALE · À REVOIR','#4b364fea');
  if(s.duel&&s.relays!==3){
   FILM.forEach(q=>{if(!(s.relays&(1<<q.idx))&&inY(q))label(...screen(q.x,q.z,86),nearQ?.idx===q.idx?'B · ARMER':'RELAIS');});
  }
  if(s.duel&&s.relays===3&&inY(MACHINE))label(...screen(MACHINE.x,MACHINE.z,MACHINE.h+87),nearQ?.id==='machine'?'B · OUVRIR':'CHAMBRE NOIRE');
  const q=s.shot;
  if(q){
   duelLight();
   const time=clip(1-(q.at-s.t)/FLASH_DELAY,0,1);
   ring(q.x,q.z,6,MARK_R,'#f08b9258','#ffe2ad');
   ring(q.x,q.z,6,Math.max(4,MARK_R*(1-time)),'#efb1a34a','#ffe2b0');
   label(...screen(q.x,q.z,52),'SORS DU CERCLE','#694052ec');
  }
  const f=s.flash;
  if(f&&s.t<f.until){
   ring(f.x,f.z,6,MARK_R+9,'#fff6bf93',f.ok?'#deffd4':'#fff4c2');
   label(...screen(f.x,f.z,42),f.ok?'RELAIS CHARGÉ':'CLIC !','#694052ec');
  }
 }
 function projectionShot(x,z,fn){
  const a=s.cx,b=s.cz,yaw=s.cameraYaw;
  g.save();s.cx=x;s.cz=z;cameraYaw(BASE_YAW);
  try{fn()}finally{s.cx=a;s.cz=b;cameraYaw(yaw);g.restore()}
 }
 function filmPaper(x,y,r,twist,ink){
  g.save();g.translate(x,y);g.rotate(twist);g.scale(r,r);
  shape([[-14,-8],[13,-9],[16,8],[-12,10]],'#fff0d1');
  shape([[-11,-6],[10,-7],[12,5],[-10,7]],ink);
  ln(-7,4,8,-2,'#fff0c994',.9);
  box(6,-6,5,4,'#ffe9b7');g.restore();
 }
 function filmProjector(u,v,k,age){
  const swivel=smooth((age-.72)/1.01),glow=smooth((age-1.22)/.48);
  g.save();g.translate(u,v);g.scale(k,k);
  shape([[-42,12],[43,12],[48,25],[-48,25]],'#3b2c47');
  box(-25,7,48,13,'#755b60');box(-18,10,37,3,'#b38978');
  g.translate(0,-29);g.rotate(-.16+swivel*.47);
  shape([[-47,36],[-48,-17],[-31,-36],[31,-33],[48,-14],[46,35]],'#574653');
  shape([[-49,-17],[-30,-33],[31,-30],[46,-17],[36,-9],[-45,-7]],'#a4786a');
  shape([[-45,-8],[38,-14],[46,28],[-45,33]],'#775768');
  box(-36,-7,68,33,'#2d273b');
  for(let i=0;i<5;i++){ln(-29,-1+i*5,-17,-1+i*5,'#c29c80',1.1);dot(30,-3+i*5,1.3,'#b4aa84')}
  dot(16,6,26,'#302638');dot(16,6,22,'#bb9475');dot(16,6,18,'#533f50');dot(16,6,14,'#916374');
  if(glow>.02){g.save();g.globalAlpha*=glow;vaultHalo(16,6,51,'#ffd792b5','#ffd79200');dot(16,6,11,'#ffeab0');dot(16,6,6,'#fff8df');g.restore()}
  box(-26,38,53,4,'#c39674');g.restore();
 }
 function filmDuel(age){
  const pan=smooth(age/2.5);
  projectionShot(lerp(1338,1405,pan),lerp(-532,-536,pan),()=>{
   const skyInk=g.createLinearGradient(0,0,0,H);
   skyInk.addColorStop(0,'#26233a');skyInk.addColorStop(.52,'#534457');skyInk.addColorStop(1,'#36283e');
   box(0,0,W,H,skyInk);
   if(hasArt(horizonArt)){
    g.save();g.globalAlpha=.72;g.filter='saturate(.31) brightness(.77)';
    g.drawImage(horizonArt,-32,-86,W+64,290);g.restore();
   }
   const ground=g.createLinearGradient(0,190,0,H);
   ground.addColorStop(0,'#69647000');ground.addColorStop(.34,'#5a5663');ground.addColorStop(1,'#4d414d');
   box(0,190,W,H-190,ground);
   g.save();g.translate(480,309);g.scale(1.11,1.11);g.translate(-480,-243);
   flat(884,1696,-725,-348,0,'#5e5560');
   for(let x=902;x<1693;x+=37)for(let z=-705;z<-350;z+=35){
    const r=rand(x+z*2.7);flat(x+2,x+34,z+2,z+32,.4,r>.54?'#877267':'#72616a');
    edge(x+5,z+3,.6,x+32,z+3,.6,'#c0a08a69',.9);
   }
   lastPaint=[];
   for(const item of [POST,...STAIRS])stone(item.a,item.b,item.c,item.d,item.h,item.kind==='step'?item.h-11:0,'gallery');
   for(const [x,z,id,h] of [[1164,-714,7,174],[1225,-707,1,149],[1579,-668,1,156],[1662,-495,7,203],[1135,-405,6,101],[1228,-606,2,37],[1464,-698,6,44]])
    lastPaint.push({depth:dist(x,z),run:()=>decorative(x,z,id,h,false,true)});
   lastPaint.push({depth:dist(1306,-644),run:()=>drawCast(3,1306,-644,0,1.25,-1)});
   const [u,v]=screen(MACHINE.x,MACHINE.z,77),scale=scaleAt(MACHINE.x,MACHINE.z);
   lastPaint.push({depth:dist(MACHINE.x,MACHINE.z)+2,run:()=>filmProjector(u,v,scale*1.13,age)});
   const turn=smooth((age-.36)/1.22),face=s.viewAngle,follow=s.followAngle;
   s.viewAngle=-1.24;s.followAngle=1.94;
   const x0=1383+turn*10,z0=-628-turn*9,x1=1451-turn*11,z1=-627-turn*9;
   for(const [x,z,id,a] of [[x0,z0,hero,0],[x1,z1,1-hero,.18]]){
    lastPaint.push({depth:dist(x,z)+3,run:()=>{
     shadowAt(x,z,77,18);character(x,z,77,id,1,false,false,1.11,a,[u,v-32]);
    }});
   }
   lastPaint.sort((a,b)=>a.depth-b.depth).forEach(item=>item.run());
   s.viewAngle=face;s.followAngle=follow;
   const flare=smooth((age-1.18)/.77);
   if(flare>0){
    const k=scale*flare,tail=[u-308*k,v-152*k];
    luminousLine([u,v-27],tail,'#f9d692',6,flare*.66);
    for(let i=0;i<22;i++){
     const a=rand(46+i*31),b=rand(85+i*47),t=clip((age-1.31-a*.76)*(.85+b*.74),0,1);
     if(t>0&&t<1)filmPaper(u+lerp(-130,159,a)*t-145*t*t,v-27-t*(40+147*b)+56*t*t,scale*(.46+a*.39),t*(2.5+a*3.4),['#a8b792','#ba8f85','#e1b583'][i%3]);
    }
   }
   g.restore();
   const shade=g.createLinearGradient(0,H-119,0,H);
   shade.addColorStop(0,'#20192e00');shade.addColorStop(1,'#20192eaf');box(0,H-119,W,119,shade);
  });
 }
 function filmPyramid(age){
  const bloom=smooth(age/2.48),push=smooth(age/3.3);
  projectionShot(lerp(655,635,push),lerp(506,424,push),()=>{
   const oldDrop=viewDrop,oldBleed=worldBleed;viewDrop=monumentHeadroom(115,210);worldBleed=72;
   const g0=g.createLinearGradient(0,0,0,H);
   g0.addColorStop(0,'#e4a181');g0.addColorStop(1,'#64596a');
   box(0,0,W,H,g0);
   g.save();g.translate(480,250);g.scale(.90+push*.10,.90+push*.10);g.translate(-480,-250);
   field();lastPaint=[];renderTemple({age:age+.16,kind:'dawn',peak:.75*(1-smooth((age-2.45)/1.0))});
   for(const {x,z,id:i,h,layer,wild} of landscape){
    if(wild||layer!=='flora')continue;
    const near=dist(x,z)>dist(620,367);
    lastPaint.push({depth:dist(x,z),run:()=>{
     if(near){g.save();g.globalAlpha*=.79;decorative(x,z,i,h,false);g.restore()}
     else decorative(x,z,i,h,false)
    }});
   }
   for(const [x,z,i,h] of sectorProps.filter(([x,z,id])=>x<850&&z>-540&&[2,5,6,7].includes(id))){
    lastPaint.push({depth:dist(x,z),run:()=>parvisProp(x,z,i,h)});
   }
   for(const {a,b,c,d,h,kind} of [deck,...steps,low,small,...galleryWalls])stone(a,b,c,d,h,kind==='step'?h-11:0,kind);
   lastPaint.sort((a,b)=>a.depth-b.depth).forEach(q=>q.run());
   // A travelling desaturation veil reveals the scenery progressively.
   const x=lerp(-240,1120,bloom),veil=g.createLinearGradient(x-105,0,x+174,0);
   veil.addColorStop(0,'#85758c00');veil.addColorStop(.55,'#8b7b92bd');veil.addColorStop(1,'#87778ee8');
   if(bloom<.999){
    g.save();g.globalCompositeOperation='color';box(0,0,W,H,veil);g.restore();
    g.save();g.globalAlpha=.26*(1-bloom);box(0,0,W,H,'#312a51');g.restore();
   }
   const p=screen(SOLAR_TOP.x,SOLAR_TOP.z,SOLAR_TOP.h);
   skyCrown(p,age,.84*Math.sin(Math.PI*clip(age/3.6,.01,.99)),true);
   const colors=['#ffc27fa0','#d299b1bc','#9addb7b4','#b9ceffc4'];
   for(let i=0;i<4;i++){
    const a=clip((age-.18-i*.14)/2.28,0,1),span=86+a*(353+i*31),y=p[1]+77+i*29;
    if(a<=0||a>=1)continue;
    g.save();g.globalAlpha=.83*Math.sin(Math.PI*a);
    g.beginPath();g.moveTo(p[0]-span,y+42);
    g.bezierCurveTo(p[0]-span*.43,y-127*a,p[0]+span*.39,y-128*a,p[0]+span,y+17);
    g.lineWidth=3.8-i*.52;g.strokeStyle=colors[i];g.stroke();g.restore();
   }
   for(let i=0;i<34;i++){
    const r=rand(i*19+2),q=rand(i*37+91),a=clip((age-r*.76)/2.1,0,1);
    if(a<=0||a>=1)continue;
    const x=p[0]+(r-.49)*790*a,y=p[1]+q*72+q*149*a-106*Math.sin(Math.PI*a);
    g.save();g.globalAlpha*=Math.sin(a*Math.PI);
    filmPaper(x,y,.37+q*.50,a*(3*r-1.5),colors[i%4]);g.restore();
   }
   g.restore();viewDrop=oldDrop;worldBleed=oldBleed;
  });
 }
 function paperLetter(spread,visible){
  g.save();
  g.beginPath();g.rect(-218,-25,Math.max(1,spread),115);g.clip();
  g.fillStyle='#452e49';g.font='italic 76px Georgia, serif';g.textAlign='left';g.textBaseline='middle';
  g.fillText('Cobá',-210,34);
  g.beginPath();g.moveTo(-210,72);g.bezierCurveTo(-166,79,-90,74,-32,65);g.lineWidth=2.2;g.strokeStyle='#694050';g.stroke();
  g.restore();
  if(visible>0&&visible<.98){
   const x=-216+spread;
   dot(x,35+Math.sin(visible*18)*15,2.1,'#793e52');
  }
 }
 function mailPicture(){
  const p=g.createLinearGradient(0,-133,0,133);
  p.addColorStop(0,'#76698e');p.addColorStop(.42,'#e1a58d');p.addColorStop(1,'#506c63');
  box(-246,-130,492,260,p);
  if(hasArt(horizonArt))g.drawImage(horizonArt,-246,-131,492,265);
  shape([[-246,98],[-91,46],[55,52],[246,82],[246,131],[-246,131]],'#476e5f');
  for(let i=0;i<7;i++){
   const w=112-i*13,y=86-i*16;
   shape([[-w+35,y],[w+35,y],[w+18,y-16],[-w+50,y-16]],i%2?'#d9b795':'#ecd3a9');
   ln(-w+50,y-16,w+18,y-16,'#ffecbe',1.8);
  }
  box(11,-47,53,22,'#eccdad');box(21,-47,14,18,'#8e747a');
  shape([[15,86],[65,86],[45,-26],[35,-26]],'#f7dfb4');
  for(let i=0;i<15;i++){
   const y=81-i*7,t=i/15;
   ln(lerp(17,35,t),y,lerp(65,46,t),y,'#ad8d7b',1.07);
  }
  g.save();g.textAlign='left';g.fillStyle='#fff5cf';g.font='italic 36px Georgia, serif';
  g.fillText('Chichén Itzá',-222,-77);
  g.font='800 10px ui-monospace, monospace';g.fillText('YUCATÁN · MEXIQUE',-219,-57);g.restore();
 }
 function filmPostcard(time){
  const f=s.film,enter=f.reduced?1:smooth((time-5.87)/.54);
  const flip=f.reduced?1:smooth((time-6.64)/.85),back=flip>.50;
  const sx=Math.max(.025,Math.abs(Math.cos(flip*Math.PI)));
  const ink=f.reduced?1:smooth((time-7.40)/1.08);
  const sky=g.createLinearGradient(0,0,W,H);
  sky.addColorStop(0,'#2d273b');sky.addColorStop(.64,'#473643');sky.addColorStop(1,'#203c40');
  box(0,0,W,H,sky);
  vaultHalo(480,230,260,'#bf99665e','#af875100');
  for(let i=0;i<23;i++){
   const r=rand(i*59+12),q=rand(i*199+4),k=f.reduced?0:time*3.1;
   const x=W*r+Math.sin(k+i)*6,y=H*(.14+.72*q)-(time-6)*((i%3)*1.6);
   dot(x,y,1+r*1.52,i%3?'#ffc4838f':'#a9d8b099');
  }
  if(!f.reduced&&hasArt(cast)){
   const flight=clip((time-5.94)/.76,0,1);
   if(flight>0&&flight<1){
    const a=92+flight*618,b=194-111*Math.sin(flight*Math.PI*.68);
    g.save();g.globalAlpha*=Math.sin(Math.PI*flight)**.56;
    filmPaper(a+18,b+35,.77,-.27+flight*.29,'#cea587');
    g.drawImage(cast,Math.floor(time*13)%2*152,0,152,160,a-64,b-59,128,119);g.restore();
   }
  }
  g.save();g.globalAlpha*=enter;g.translate(480,246+(1-enter)*44);g.rotate(-.08*(1-flip)-.018);
  g.scale(sx*(.96+.04*enter),.96+.04*enter);
  shape([[-263,-140],[260,-140],[273,148],[-252,148]],'#150e209c');
  const ivory=g.createLinearGradient(0,-145,0,145);ivory.addColorStop(0,'#fff0c8');ivory.addColorStop(1,'#e4be8e');
  box(-258,-142,516,284,ivory);
  if(!back){
   mailPicture();
  }else{
   const sep='#b5997b';
   ln(-237,-119,237,-119,'#b38376',1.25);
   ln(-237,119,237,119,'#b38376',1.25);
   ln(22,-96,22,101,'#b0907c82',1.3);
   g.save();g.font='800 12px ui-monospace, monospace';g.textAlign='left';g.fillStyle='#896474';
   g.fillText('CARTE POSTALE',-219,-84);g.fillStyle='#a4766a';
   g.font='800 9px ui-monospace, monospace';g.fillText('LA POURSUITE DE MIETTE',-219,106);g.restore();
   for(let j=0;j<4;j++)ln(53,38+j*15,225,38+j*15,sep+'b8',1.03);
   const a=sealShape(172,-96,65,58);
   shape(a,'#9b777b');box(178,-90,53,46,'#b3978c');
   shape([[182,-53],[207,-82],[228,-53]],'#645e73');
   shape([[195,-54],[207,-68],[219,-54]],'#f1c894');
   dot(220,-78,4,'#ffe7a9');
   g.save();g.translate(169,-60);g.rotate(-.24);g.globalAlpha=.5;
   g.beginPath();g.arc(0,0,23,0,Math.PI*2);g.strokeStyle='#845967';g.lineWidth=1.45;g.stroke();
   ln(-31,-7,-13,-7,'#845967',1.45);ln(-34,3,-17,3,'#845967',1.45);ln(-32,13,-15,13,'#845967',1.45);g.restore();
   paperLetter(ink*202,ink);
   g.save();g.globalAlpha*=smooth((ink-.65)/.35);g.font='italic 19px Georgia,serif';g.fillStyle='#805b63';
   g.fillText('Inès',181,106);g.restore();
  }
  g.restore();
 }
 function sealShape(x,y,w,h){
  const p=[];for(let i=0;i<11;i++)p.push([x+i*w/10,y-(i%2)*2]);
  for(let i=0;i<9;i++)p.push([x+w+i%2*2,y+i*h/8]);
  for(let i=0;i<11;i++)p.push([x+w-i*w/10,y+h+i%2*2]);
  for(let i=0;i<9;i++)p.push([x-i%2*2,y+h-i*h/8]);
  return p;
 }
 function paintCinema(){
  const t=s.film.time;
  if(t<2.66)filmDuel(t);else if(t<5.96)filmPyramid(t-2.66);else filmPostcard(t);
  const transition=t<2.66?2.66:(t<5.96?5.96:0);
  if(transition&&!motionOff&&transition-t<.18){
   g.save();g.globalAlpha=.68*smooth(1-(transition-t)/.18);box(0,0,W,H,'#261e33');g.restore();
  }
  const bar=22;
  box(0,0,W,bar,'#181626');box(0,H-bar,W,bar,'#181626');
  g.save();g.textAlign='center';g.fillStyle='#ffdaa2';g.font='800 9px ui-monospace, monospace';
  g.fillText(t<5.96?'CHICHÉN ITZÁ   /   LA CHAMBRE NOIRE':'CHICHÉN ITZÁ   /   LA CARTE D’INÈS',W/2,14);
  g.restore();
 }
 const greenerySize=[[132,188],[171,153],[171,122],[171,113],[111,188],[171,84],[171,129],[171,166]];
 // Feet measured in each atlas cell. The tree and its shadow share the same world anchor.
 const floraFoot=[89,81,89,87,87,119,88,89],parvisFoot=[89,26,87,88,79,69,71,90];
 const treeSpecies=id=>id===0||id===1||id===7;
 const yardTree=id=>id===3||id===4;
 const floraPlan=[
  [278,736,3,44],[230,766,5,21],[391,831,2,43],[296,845,6,59],[710,870,3,53],[239,808,7,203],[752,820,2,43],[800,818,0,196],
  [203,594,0,173],[714,594,2,33],[763,566,5,26],[561,586,3,26],[621,544,6,40],
  [277,416,3,38],[287,389,5,25],[317,453,2,29],[264,334,6,30],[704,458,3,34],
  [904,398,1,153],[927,455,2,36],[807,404,2,28],[643,477,6,25],
  [361,158,6,27],[399,192,0,171],[340,228,2,33],[282,192,3,29],[44,88,7,198],
  [108,-83,2,25],[365,-111,5,27],[92,-161,3,39],[58,-222,1,161],[400,-252,7,165],
  [884,96,0,176],[900,-83,2,36],[931,-163,6,37],[876,-201,1,158],[748,-200,3,37],
  [600,-216,5,27],[545,-250,2,33],[459,-277,6,45],[853,-372,5,31],[451,-388,0,157],
  [408,-447,3,48],[777,-455,7,163],[971,-381,2,42],[1040,-415,6,40],
  [1221,127,7,207],[1237,343,1,177],[1138,308,3,40],[1174,345,5,29],[1173,54,2,34],
  [1154,-363,1,150],[1254,-412,6,41],[1473,-422,1,186],[1197,-469,3,35],
  [1068,-655,2,26],[1420,-698,7,176],[1481,-631,0,165],[1489,-523,2,32],
  [58,491,1,179],[88,669,6,58],[175,451,2,38],[210,202,7,185],
 ];
 // The forest thickens outside the walks. Its crowns share the world's
 // depth order, while paths, collisions and all existing missions stay put.
 const groveBands=[
  {from:[-175,-653],to:[-101,780],n:12,spread:73},
  {from:[149,-730],to:[1425,-755],n:13,spread:56},
  {from:[1493,-737],to:[1520,694],n:13,spread:69},
  {from:[-135,844],to:[327,842],n:6,spread:50},
  {from:[817,835],to:[1495,836],n:8,spread:57},
  {from:[800,703],to:[1310,724],n:7,spread:61},
  {from:[-26,-391],to:[325,-506],n:5,spread:73}
 ];
 const jungleEdge=groveBands.flatMap(({from,to,n,spread},j)=>Array.from({length:n},(_,i)=>{
  const k=173*j+i*31+91,t=(i+rand(k)*.8)/n;
  return [lerp(from[0],to[0],t)+(rand(k+5)-.5)*spread,lerp(from[1],to[1],t)+(rand(k+13)-.5)*spread,[7,1,0,1][Math.floor(rand(k+9)*4)],140+rand(k+15)*117];
 }));
 const understory=[
  [88,550,157,120],[260,741,115,91],[975,583,145,86],
  [128,191,130,114],[113,-250,130,185],[306,-381,148,136],
  [521,-581,166,83],[862,-528,158,76],[1052,-382,95,54],
  [1166,426,110,93],[1274,148,81,173],[1256,-273,111,97]
 ];
 const forestFloor=understory.flatMap(([x,z,a,b],j)=>Array.from({length:6},(_,i)=>{
  const k=j*71+i*11,r=rand(k+811),theta=i*Math.PI/3+r;
  return [x+Math.cos(theta)*a*(.21+r*.34),z+Math.sin(theta)*b*(.24+r*.28),[2,3,6,2,6,3][i],24+rand(k+3)*34];
 }));
 const litter=[...understory,[475,800,400,81],[816,752,152,91]].flatMap(([x,z,a,b],j)=>
  Array.from({length:16},(_,i)=>{
   const k=j*691+i*31+21;return [x+(rand(k)-.5)*a,z+(rand(k+3)-.5)*b,rand(k+5),rand(k+9)];
  }));
 function jungleBedding(){
  for(const [x,z,rw,rd] of understory){
   const [u,v]=screen(x,z),k=scaleAt(x,z),w=rw*k,h=rd*k*.39;
   if(u+w<-22||u-w>W+22||v+h<101||v-h>H+30)continue;
   g.save();g.translate(u,v);g.scale(w,h);
   const fog=g.createLinearGradient(0,-1,0,1);
   fog.addColorStop(0,'#1c493d00');fog.addColorStop(.48,'#244c3c75');fog.addColorStop(1,'#25503a00');
   dot(0,0,1,fog);g.restore();
  }
  for(const [x,z,r,a] of litter){
   const [u,v]=screen(x,z),k=scaleAt(x,z);
   if(u<-8||u>W+8||v<110||v>H+12)continue;
   if(r<.61){
    const h=(3+r*5)*k,w=(3+a*5)*k;
    shape([[u-w,v+1],[u-w*.66,v-h*.7],[u,v],[u+w*.61,v-h],[u+w*.40,v+1]],a>.5?'#b0a96cb2':'#4b784f90');
   }else{
    const h=(1+r)*k,w=(3+a*4)*k,d=(a-.5)*3*k;
    shape([[u-w,v+d],[u-w*.44,v-h],[u+w,v-d],[u+w*.34,v+h]],a>.55?'#c3a16f85':'#5a704b80');
   }
  }
 }
 function jungleAir(){
  const t=motionOff?0:clock;
  const shift=clip((s.cx-645)*.08,-79,79);
  const mist=g.createLinearGradient(0,78,0,228);
  mist.addColorStop(0,'#bde3bc00');mist.addColorStop(.29,'#bfdcbc26');
  mist.addColorStop(.55,'#a7c7a651');mist.addColorStop(1,'#98c2a000');
  box(-worldBleed,78,W+2*worldBleed,150,mist);
  // Soft shafts behind the masonry, not a filter over the player or UI.
  const shafts=g.createLinearGradient(0,24,0,332);
  shafts.addColorStop(0,'#fff0bb17');shafts.addColorStop(.35,'#f8e5a436');shafts.addColorStop(1,'#ffecb100');
  for(let i=0;i<4;i++){
   const x=492+i*97-shift+Math.sin(t*.56+i)*5;
   shape([[x,-12],[x+13+i*3,-12],[x-75+i*17,329],[x-161+i*13,329]],shafts);
  }
 }
 function jungleLife(){
  if(motionOff||s.aim)return;
  for(let i=0;i<understory.length;i++){
   const [x,z]=understory[i],d=Math.hypot(s.x-x,s.z-z);
   if(d>440||d<38)continue;
   for(let j=0;j<3;j++){
    const t=clock*(j===0?1.2:.49)+i*2.7+j*3,p=screen(x+Math.cos(t)*29,z+Math.sin(t*.81)*22,16+i%3*8+Math.sin(t*1.3)*10+j*5);
    if(p[0]<10||p[0]>W-10||p[1]<86||p[1]>H+3||clearView.some(q=>Math.abs(p[0]-q.x)<q.pad+12&&p[1]>q.top-12&&p[1]<q.bottom))continue;
    if(j){
     dot(...p,.8+j*.25,j===2?'#b9ebbd82':'#d6eccea8');
    }else{
     const w=2+Math.abs(Math.sin(t*13))*5,[u,v]=p,c=i%2?'#81d6e5':'#e9ad90';
     shape([[u,v+2],[u-w,v-2],[u-w*.66,v-4],[u,v-1],[u+w*.66,v-4],[u+w,v-2]],c);
     ln(u,v-1,u,v+3,'#30495a',.74);
    }
   }
  }
 }
 function foregroundOpacity(x,z,p,w,h,tree=false){
  if(h<40)return 1;
  const depth=dist(x,z);
  let alpha=1;
  for(const a of clearView){
   if(depth<=a.depth+1||p[1]-h>a.bottom||p[1]<a.top)continue;
   const overlap=w*.45+a.pad-Math.abs(p[0]-a.x);
   if(overlap<=0)continue;
   if(!tree)return inForest()?.12:.32;
   alpha=Math.min(alpha,1-smooth(overlap/Math.min(34,w*.25)));
  }
  return alpha;
 }
 function parvisCrown(x,z,h){
  if(h>110&&x>744&&x<907&&z<-392&&z>-522)return h*.62;
  if(h<119||x<778||x>1190||z<360||z>828)return h;
  const edge=smooth((x-778)/94)*(1-smooth((x-1095)/95));
  return h*(1-.38*edge);
 }
 function rootContact(x,z,p,r,tree){
  const k=scaleAt(x,z);
  if(tree){
   g.save();g.translate(...p);g.scale(k,k*.325);
   const soil=g.createRadialGradient(0,0,r*.18,0,0,r*1.72);
   soil.addColorStop(0,'#383d2dbe');soil.addColorStop(.51,'#44503c82');soil.addColorStop(1,'#44503c00');
   dot(0,0,r*1.72,soil);g.restore();
   shadowAt(x,z,0,r);
  }else{
   g.save();g.translate(...p);g.scale(k,k*.26);dot(0,0,r,'#33452f49');g.restore();
  }
 }
 function rootFringe(x,z,p,r){
  const k=scaleAt(x,z);
  for(let i=0;i<5;i++){
   const j=rand(x*2+z+i*37),side=i%2?1:-1;
   const u=p[0]+side*r*k*(.36+j*.62),v=p[1]+(2+i%3)*k;
   if(i<2)ln(u,v,u+side*4*k,v-5*k,'#7f8e50dc',1.45*k);
   else shape([[u-3*k,v],[u,v-2.8*k],[u+4*k,v-.7*k],[u+2*k,v+1.6*k]],j>.46?'#a6a16cbe':'#435940cb');
  }
 }
 function decorative(x,z,id,h,shade=true){
  if(!inForest())h=parvisCrown(x,z,h);
  const k=scaleAt(x,z),p=screen(x,z),[aw,ah]=greenerySize[id],t=h*k,w=aw/ah*t;
  if(p[0]+w*.7<-worldBleed-10||p[0]-w*.7>W+worldBleed+10||p[1]-t>H+worldBleed+13||p[1]<groundHorizon(p[0]))return;
  if(!flora.complete||!flora.naturalWidth){
   if(id!==4&&id!==5)leafTuft(x,z,Math.max(.7,h/63)*k);
   return;
  }
  const tree=treeSpecies(id),left=Math.floor((176-aw)/2),foot=(floraFoot[id]-left)*w/aw;
  const alpha=foregroundOpacity(x,z,p,w,t,tree)*smooth((p[1]-groundHorizon(p[0]))/9);
  if(alpha<.015)return;
  const radius=tree?(id===0?14:21)*h/172:Math.min(16,h*.29);
  g.save();g.globalAlpha*=alpha;
  if(tree||shade)rootContact(x,z,p,radius,tree);
  g.save();
  g.translate(...p);
  const sway=motionOff||id===4||id===5?0:Math.sin(clock*(id===7?1.18:1.75)+x*.018+z*.035)*(tree?.009:.017);
  g.rotate(sway);
  if((Math.floor(x/61+z/47)&1)!==0)g.scale(-1,1);
  const sx=(id%4)*176+left,sy=Math.floor(id/4)*192+192-ah;
  g.imageSmoothingEnabled=true;g.drawImage(flora,sx,sy,aw,ah,-foot,-t+1,w,t);
  g.restore();
  if(tree)rootFringe(x,z,p,radius);
  g.restore();
 }
 function petals(){
  if(motionOff)return;
  for(let i=0;i<16;i++){
   const x=(i*173.7+clock*(8+i%4)*.83)%W,y=(i*101.3+Math.sin(clock*.83+i)*10+clock*2.7)%H;
   if(y<90||y>510)continue;
   dot(x,y,.75+i%3*.45,i%2?'#ffe5aca3':'#f6c59991');
  }
 }
 // Navigation stays on the decorated loop, with no change to the actual collision map.
 const guideLoop=[[632,568],[421,540],[326,481],[325,414],[334,264],[398,222],[388,41],[399,-189],[459,-391],[652,-489],[873,-375],[896,-150],[908,118],[793,176],[898,190],[904,308],[861,373],[818,501]];
 const inForest=()=>s.wildRoute&&s.z< -172&&(s.x<125||gapTo(WILD_ENTRY)<187);
 function forestTarget(){
  if(!s.wildRoute||!inForest()||s.forestDone)return null;
  if(!s.forestStarted)return WILD_FORK;
  if(s.forestLights===3)return WILD_LOOK;
  if(!s.forestLights&&gapTo(WILD_FORK)<79)return null;
  return WILD_LIGHTS.filter(q=>!(s.forestLights&(1<<q.idx))).sort((a,b)=>gapTo(a)-gapTo(b))[0];
 }
 function trailSteer(points,q){
  const nearest=(x,z)=>points.reduce((best,p,i)=>{
   const a=points[best];return Math.hypot(x-p[0],z-p[1])<Math.hypot(x-a[0],z-a[1])?i:best
  },0);
  const i=nearest(s.x,s.z),j=nearest(q.x,q.z),p=points[i];
  if(i===j)return [q.x,q.z];
  return Math.hypot(s.x-p[0],s.z-p[1])<83?points[i+Math.sign(j-i)]:p;
 }
 const echoColor=['#9ce7cb','#a9dcf9','#f9d496'];
 const echoToneName=['GRAVE','MÉDIUM','AIGUË'];
 const echoPad=q=>[q.x,q.z+(q.note===2?54:51)];
 function missionAnchor(q){
  if(q===contacts[0]||q===contacts[1]){
   if(s.y>=43&&s.x<673&&s.z<=466)return [q.x,q.z];
   if(Math.abs(s.x-510)<45&&s.z>411&&s.z<600)return [510,421];
   return [510,569];
  }
  if(q.id==='echo'&&q.h>0&&s.y<q.h-4){
   const pad=echoPad(q);
   if(Math.hypot(s.x-pad[0],s.z-pad[1])>25)return pad;
  }
  return [q.x,q.z];
 }
 function canGuideWalk(ax,az,bx,bz,startH=topAt(ax,az)){
  const count=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/8));
  let last=startH;
  for(let i=1;i<=count;i++){
   const x=lerp(ax,bx,i/count),z=lerp(az,bz,i/count),h=topAt(x,z);
   if(pyramidHit(x,z)||h>last+12.1)return false;
   last=h;
  }
  return true;
 }
 // Find a short route around actual collision geometry. Stair rises are allowed,
 // but high dalles use a separate take-off marker, never a path through their wall.
 function plazaNavigation(goal){
  const [gx,gz]=goal;
  if(Math.hypot(s.x-gx,s.z-gz)<275&&canGuideWalk(s.x,s.z,gx,gz,s.y))return goal;
  const code=(a,b)=>a*127+b+65;
  const U=28,si=Math.round(s.x/U),sj=Math.round(s.z/U),gi=Math.round(gx/U),gj=Math.round(gz/U);
  const key=[si,sj,gx,gz,Math.round(s.floor/11),s.relays].join(',');
  if(s.guideNav?.key===key)return s.guideNav.point;
  const goalNode=code(gi,gj),start=code(si,sj),open=[{i:si,j:sj,cost:0,total:0}];
  const seen=new Map([[start,0]]),parents=new Map(),heur=(i,j)=>Math.hypot(gi-i,gj-j);
  let best={i:si,j:sj};const offsets=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(let loops=0;open.length&&loops<1150;loops++){
   let min=0;for(let i=1;i<open.length;i++)if(open[i].total<open[min].total)min=i;
   const node=open.splice(min,1)[0],{i,j,cost}=node,k=code(i,j);
   if(cost!==seen.get(k))continue;
   const px=k===start?s.x:i*U,pz=k===start?s.z:j*U,py=k===start?s.y:topAt(px,pz);
   if(heur(i,j)<heur(best.i,best.j))best=node;
   if(k===goalNode||Math.hypot(gx-px,gz-pz)<42&&canGuideWalk(px,pz,gx,gz,py)){best=node;break}
   for(const [di,dj] of offsets){
    const I=i+di,J=j+dj,X=I*U,Z=J*U,C=code(I,J),step=cost+(di&&dj?1.42:1);
    if(X<plazaWest-26||X>bounds.b||Z<bounds.c||Z>bounds.d||
     (seen.has(C)&&seen.get(C)<=step)||!canGuideWalk(px,pz,X,Z,py))continue;
    seen.set(C,step);parents.set(C,node);open.push({i:I,j:J,cost:step,total:step+heur(I,J)});
   }
  }
  const chain=[];let node=best;
  for(let i=0;i<95&&node&&code(node.i,node.j)!==start;i++){
   chain.unshift([node.i*U,node.j*U]);node=parents.get(code(node.i,node.j));
  }
  let point=chain[0]||goal;
  for(const p of chain){
   if(Math.hypot(p[0]-s.x,p[1]-s.z)>140||!canGuideWalk(s.x,s.z,p[0],p[1],s.y))break;
   point=p;
  }
  s.guideNav={key,point};return point;
 }
 function steering(q){
  if(q===BOARD&&s.forestDone&&!s.boardVisited&&gapTo(BOARD)>130){
   if(s.x< -44)return trailSteer(s.z< -460?FOREST_TRAILS[0]:FOREST_TRAILS[1],WILD_FORK);
   return trailSteer(BACK_TRAIL,BOARD);
  }
  if(q===WILD_LOOK||q.id==='wildLight'){
   const path=q===WILD_LOOK?FOREST_TRAILS[s.z< -456?0:1]:FOREST_TRAILS[q.idx];
   return gapTo(q)<134?[q.x,q.z]:trailSteer(path,q);
  }
  if(q===WILD_FORK)return [q.x,q.z];
  if(s.help&&nextPlaza()?.q===q){
   const dest=missionAnchor(q);
   if(q.id==='echo'&&q.h>0&&dest[0]===q.x&&dest[1]===q.z&&s.y<q.h-4)return dest;
   return plazaNavigation(dest);
  }
  const distance=Math.hypot(s.x-q.x,s.z-q.z);
  if(distance<280){
   const steps=Math.max(1,Math.ceil(distance/12));
   let clear=true;
   for(let i=1;i<steps;i++){
    const x=lerp(s.x,q.x,i/steps),z=lerp(s.z,q.z,i/steps);
    if(pyramidHit(x,z)||topAt(x,z)>Math.max(s.y,q.h)+.2){clear=false;break}
   }
   if(clear)return [q.x,q.z];
  }
  const nearest=(x,z)=>guideLoop.reduce((best,p,i)=>{
   const a=guideLoop[best];return Math.hypot(x-p[0],z-p[1])<Math.hypot(x-a[0],z-a[1])?i:best
  },0);
  const a=nearest(s.x,s.z),b=nearest(q.x,q.z),n=guideLoop.length;
  if(a===b)return [q.x,q.z];
  const dir=(b-a+n)%n<=(a-b+n)%n?1:-1;
  const [x,z]=guideLoop[a],d=Math.hypot(x-s.x,z-s.z);
  return guideLoop[d<117?(a+dir+n)%n:a];
 }
 function guidingDawn(){
  if(s.aim||s.duel)return null;
  if(s.forestDone&&!s.boardVisited)return BOARD;
  if(inForest())return forestTarget();
  if(s.help)return nextPlaza()?.q||null;
  if(openedGate()&&!s.visitedVault&&!s.wildRoute)return GATE;
  if((s.seen&2)&&!s.done&&Math.hypot(s.x-ENTRY.x,s.z-ENTRY.z)<330)return null;
  return dawnTarget();
 }
 function updateGuide(dt){
  const q=guidingDawn();if(!q)return;
  const [x,z]=steering(q),dx=x-s.x,dz=z-s.z,len=Math.hypot(dx,dz)||1;
  const n=Math.min(1,(s.help&&!inForest()?128:159)/len),aimX=s.x+dx*n,aimZ=s.z+dz*n;
  const b=s.hintBird, vx=aimX-b.x,vz=aimZ-b.z;
  if(Math.hypot(vx,vz)>25&&Math.abs(vx*CX-vz*SX)>12)b.face=Math.sign(vx*CX-vz*SX);
  const f=1-Math.exp(-dt*5.25);
  b.x=lerp(b.x,aimX,f);b.z=lerp(b.z,aimZ,f);
  if(Math.hypot(s.x-b.x,s.z-b.z)>245){b.x=aimX;b.z=aimZ}
 }
 function plazaMiette(){
  const target=guidingDawn();
  if(target){
   const b=s.hintBird,k=motionOff?0:Math.sin(clock*4.2)*7;
   const h=inForest()?59:s.help&&nextPlaza()?.q===target?Math.max(58,topAt(b.x,b.z)+46):93;
   return [b.x,b.z,h+k,b.face];
  }
  if(inForest())return [WILD_FORK.x+15,WILD_FORK.z-12,54+(motionOff?0:Math.sin(clock*4.1)*5),1];
  if((s.seen&2)&&!s.duel&&!s.done)
   return [ENTRY.x,ENTRY.z,46+(motionOff?0:Math.sin(clock*6)*4),1];
  if(s.seen&2)return null;
  const p=motionOff?0:clock*.78;
  return [715+Math.sin(p)*100,333+Math.cos(p)*69,127+Math.sin(p*2)*8,Math.cos(p)<0?-1:1];
 }
 function dialPointer(q,step,h,span,wide,ink){
  const a=step*Math.PI*.5,dx=Math.sin(a),dz=-Math.cos(a),nx=-dz,nz=dx;
  const pos=(u,w)=>[q.x+dx*u+nx*w,q.z+dz*u+nz*w,h];
  poly([pos(-span*.50,-wide*.36),pos(span*.43,-wide*.36),pos(span*.43,-wide),
   pos(span,0),pos(span*.43,wide),pos(span*.43,wide*.36),pos(-span*.50,wide*.36)],ink);
 }
 function dawnDial(q){
  const a=screen(q.x,q.z);
  if(a[0]<-83||a[0]>W+83||a[1]<106||a[1]>H+56)return;
  const on=alignedDial(q),now=s.turns[q.idx],focus=guidingDawn()===q;
  const move=now&&!motionOff?smooth((s.t-now.t)/.26):1;
  const yaw=move<1?now.from+move:s.dial[q.idx];
  ring(q.x,q.z,.6,44,focus?'#dcad776e':'#56465660',focus?'#ffebae':'#c6af8a');
  ring(q.x,q.z,11,34,'#7d6567');
  ring(q.x,q.z,16,29,on?'#449289':'#574e58',on?'#c5f6c6':'#f1c38f');
  ring(q.x,q.z,17,18,on?'#63a895':'#655260');
  const [dx,dz]=CARDINAL[q.want];
  const x=q.x+dx*37,z=q.z+dz*37;
  ring(x,z,17,7.8,'#fadb98','#fff1c1');
  dialPointer(q,q.want,17.1,29,6,'#e5b46984');
  dialPointer(q,yaw,19,23,4.6,on?'#f0ffd4':'#eafff5');
  if(on)ring(q.x,q.z,2,46,null,'#abdfbd91');
  const pulse=now&&on?smooth(1-(s.t-now.t)/.79):0;
  if(pulse>0&&!motionOff){g.save();g.globalAlpha=pulse;ring(q.x,q.z,2,37+(1-pulse)*39,null,'#d7ffe3');g.restore()}
 }
 function dawnLabels(){
  if(s.aim||s.duel)return;
  const next=guidingDawn(),q=focusLabel||next;
  if(q!==GATE&&q!==DAWN&&!DIALS.includes(q))return;
  if(!q||Math.hypot(s.x-q.x,s.z-q.z)>(focusLabel?100:195))return;
  const [u,v]=screen(q.x,q.z,q===GATE?91:60);
  if(u<74||u>W-74||v<87||v>H-42)return;
  const close=focusLabel===q;
  if(q===GATE&&gateProgress()<.75)return;
  label(u,v,q===GATE?(close?'B · ENTRER':'PASSAGE SECRET'):q===DAWN?(close?'B · CACHET DE L’AUBE':'CACHET DE L’AUBE'):
   alignedDial(q)?'PIERRE ALIGNÉE ✓':close?'B · TOURNER':q.name.toUpperCase(),'#2d3742ee');
 }
 function dawnReward(){
  if(s.dawnStamp||dawnCount()<3)return;
  const lift=motionOff||s.dawnGlow<0?1:smooth((s.t-s.dawnGlow-1.18)/.83);
  const p=screen(DAWN.x,DAWN.z,6+27*lift+(motionOff?0:Math.sin(clock*3.4)*4*lift));
  ring(DAWN.x,DAWN.z,3,31,'#fee8ae60','#ffe9b2');
  dot(...p,26,'#ffeba73f');
  const burst=s.dawnGlow>=0?lift*smooth(1-(s.t-s.dawnGlow-1.18)/1.55):0;
  if(burst>0&&!motionOff){g.save();g.globalAlpha=burst;ring(DAWN.x,DAWN.z,3,36+(1-burst)*39,null,'#fff2b5');g.restore()}
  g.save();g.globalAlpha*=lift;
  const saved=cam;cam=0;postcard(...p,0,true);cam=saved;
  g.restore();
 }
 function feathers(){
  const q=guidingDawn();if(!q)return;
  const [x,z]=steering(q),dx=x-s.x,dz=z-s.z,length=Math.hypot(dx,dz);
  if(length<43)return;
  const t=motionOff?0:clock,dirX=dx/length,dirZ=dz/length;
  for(let i=0;i<6;i++){
   const k=(i/6+t*.36)%1,along=23+Math.min(length-29,155)*k;
   const wx=s.x+dirX*along,wz=s.z+dirZ*along;
   const p=screen(wx,wz,topAt(wx,wz)+4),f=screen(wx+dirX*9,wz+dirZ*9,topAt(wx,wz)+4);
   if(p[0]<8||p[0]>W-8||p[1]<130||p[1]>H-16||hiding(wx,wz,6))continue;
   g.save();g.translate(...p);g.rotate(Math.atan2(f[1]-p[1],f[0]-p[0]));
   g.globalAlpha=.52+Math.sin(k*Math.PI)*.41;
   const r=3+2.7*(1-k);
   shape([[-r,-r],[0,0],[-r,r],[-r*.29,r],[r*.85,0],[-r*.29,-r]],'#5a473e');
   shape([[-r,-r*.68],[0,0],[-r,r*.68],[-r*.38,r*.68],[r*.63,0],[-r*.38,-r*.68]],'#ffe098');g.restore();
  }
 }
 function guideBeacon(q){
  if(!q||s.aim||s.duel||s.vault||gapTo(q)>275||hiding(q.x,q.z,q.h||0))return;
  const [u,v]=screen(q.x,q.z,(q.h||0)+4);
  if(u<32||u>W-32||v<127||v>H-25)return;
  const k=scaleAt(q.x,q.z),w=23*k;
  // A low marker, not another floating label. The nearby B prompt stays authoritative.
  ring(q.x,q.z,(q.h||0)+2,21,'#ffd58026','#f9d69f9c');
  for(const a of [-1,1]){
   ln(u+a*w,v-2,u+a*(w-6),v-5,'#fff0c1',1.8);
   ln(u+a*(w-6),v-5,u+a*(w-1),v-9,'#fff0c1',1.8);
  }
 }
 const sectorProps=[
  [246,731,4,189],[323,697,6,49],[410,657,2,34],[339,565,5,45],[966,692,3,175],[970,585,4,166],[797,590,7,34],[897,515,5,43],[313,621,1,96],
  [253,228,4,179],[205,147,2,44],[97,161,7,59],[82,61,1,123],[64,-111,5,44],[274,-228,4,181],[345,-241,2,54],[245,-316,3,175],[277,-395,7,64],
  [387,-507,4,196],[463,-546,2,46],[532,-567,7,56],[775,-545,4,185],[823,-523,7,62],[813,-413,2,43],[589,-579,6,67],[727,-565,5,40],
  [976,370,0,85],[1074,315,6,62],[1181,211,0,87],[1182,101,0,86],[1181,-8,0,89],[1188,-108,0,85],[1226,-218,1,133],[1232,-333,4,194],[1206,-384,5,49],[947,-385,2,48],[1003,3,7,33],
  [581,141,6,45],[662,141,6,45],[80,497,4,170],[43,562,3,169],[218,510,7,62],[945,680,3,202],[989,563,5,50],[1099,489,4,191]
 ];
 const gardenGroups=[
  [171,629,106,38,7],[832,677,90,33,8],[245,254,89,24,7],[85,-181,114,42,7],[399,-508,84,38,7],[792,-521,98,39,7],[1202,111,85,40,9],[1163,308,94,34,8],[966,554,87,46,8]
 ];
 const lowGarden=gardenGroups.flatMap(([x,z,a,b,n],j)=>Array.from({length:n},(_,i)=>{
  const k=j*71+i;return [x+(rand(k*321+1)-.5)*a,z+(rand(k*107+6)-.5)*b,[3,2,6,5][(i+j)%4],21+rand(k*87+21)*31];
 }));
 function parvisProp(x,z,id,h){
  h=parvisCrown(x,z,h);
  const p=screen(x,z),k=scaleAt(x,z),d=h*k;
  if(p[0]<-worldBleed-d*.8||p[0]>W+worldBleed+d*.8||p[1]<groundHorizon(p[0])||p[1]-d>H+worldBleed+25)return;
  if(!hasArt(yardArt)){decorative(x,z,[4,4,6,0,7,3,4,2][id],h);return}
  const cellW=176,cellH=192,native=[174, 108, 82, 163, 167, 112, 152, 108][id],w=cellW*d/native,height=cellH*d/native;
  const tree=yardTree(id),alpha=foregroundOpacity(x,z,p,w,d,tree)*smooth((p[1]-groundHorizon(p[0]))/9);
  if(alpha<.015)return;
  const radius=tree?(id===3?17:24)*h/172:Math.min(19,h*.21);
  g.save();g.globalAlpha*=alpha;
  if(tree||id===0||id===6)rootContact(x,z,p,radius,tree);
  if(id===1)shadowAt(x+7,z+5,0,18);
  g.save();g.translate(...p);
  if(!motionOff&&(tree||id===5||id===7))g.rotate(Math.sin(clock*1.4+x*.022)*(tree?.008:.013));
  g.imageSmoothingEnabled=true;g.drawImage(yardArt,(id%4)*cellW,Math.floor(id/4)*cellH,cellW,cellH,-parvisFoot[id]*w/cellW,-height+1,w,height);
  g.restore();
  if(tree)rootFringe(x,z,p,radius);
  g.restore();
 }
 const signposts=[
  [470,657,'TERRASSE SUD', '#c4ae80'],[360,173,'GALERIE OUEST','#cd8d7b'],
  [503,-422,'DALLES NORD','#9fc0a1'],[947,190,'COLONNADE EST','#e2b870']
 ];
 function districtSign(q){
  const [x,z,name,ink]=q,[u,v]=screen(x,z);
  if(u<-60||u>W+60||v<110||v>H+55||Math.hypot(s.x-x,s.z-z)>236)return;
  ln(u,v,u,v-30,'#675061',2.6);dot(u,v-32,3.8,ink);
  if(!focusLabel&&!clearView.some(q=>Math.abs(u-q.x)<q.pad+53&&v-42>q.top&&v-42<q.bottom))label(u,v-42,name,'#30353fef');
 }
 function doorway(){
  const p=gateProgress(),x=GATE.x,z=136,face=(points,c)=>poly(points.map(([a,h])=>[x+a,z,h]),c);
  const arch=[[-31,0],[-31,28],[-22,28],[-22,43],[-12,43],[-12,51],[12,51],[12,43],[22,43],[22,28],[31,28],[31,0]];
  if(p>.01){
   flat(x-34,x+34,z,202,.29,'#896952');flat(x-29,x+29,z+2,199,.35,'#c89e6d');
   for(let j=0;j<4;j++)edge(x-29,z+8+j*14,.52,x+29,z+8+j*14,.52,'#7f5d5a',1.25);
  }
  face([[-41,0],[-41,34],[-32,34],[-32,50],[-18,50],[-18,60],[18,60],[18,50],[32,50],[32,34],[41,34],[41,0]],'#a7785d');
  face(arch,p>0?'#142d37':'#ac8169');
  if(p>0){
   g.save();g.globalAlpha=p;
   face([[-26,0],[-26,25],[-15,25],[-15,41],[15,41],[15,25],[26,25],[26,0]],'#193e43');
   for(let j=0;j<4;j++){const h=2+j*4,w=25-j*4;face([[-w,h],[w,h],[w,h+1.5],[-w,h+1.5]],'#6dad8a');}
   edge(x-31,z,1,x-31,z,25,'#ffc980',2.45);edge(x+31,z,1,x+31,z,25,'#ffd991',2.45);
   edge(x-12,z,51,x+12,z,51,'#ffeeb1',3);
   const a=screen(x,z,24);dot(...a,20,'#90f1c830');g.restore();
  }
  if(p<1){
   g.save();g.beginPath();arch.forEach(([a,h],i)=>{const v=screen(x+a,z,h);i?g.lineTo(...v):g.moveTo(...v)});g.closePath();g.clip();
   face(arch.map(([a,h])=>[a,h+p*59]),'#d5ac84');
   const h=p*59;face([[-31,h],[-31,h+2],[31,h+2],[31,h]],'#ffda9d');
   const u=screen(x,z,23+h);
   shape([[u[0],u[1]-10],[u[0]+10,u[1]],[u[0],u[1]+10],[u[0]-10,u[1]]],'#9c705f');
   dot(...u,4,p>0?'#ffde98':'#bc9572');g.restore();
  }
 }
 const vaultFloors=[
  [486,754,431,716],[545,695,194,431],[405,835,-45,194],[499,741,-146,-45],[411,829,-401,-146]
 ];
 const vaultLamps=[
  [511,607],[725,540],[555,429],[685,341],[555,258],[685,195],
  [436,147],[806,118],[470,5],[775,-18],[515,-92],[723,-125],[455,-220],[780,-257],[523,-339],[720,-339]
 ];
 const vaultColumns=[[475,635],[762,609],[514,440],[724,417],[517,208],[721,201],[417,131],[822,90],
  [464,-52],[775,-63],[485,-166],[751,-164],[425,-342],[816,-342],[548,-359],[691,-359]];
 const vaultVerdure=[[481,625,27],[752,618,25],[524,460,28],[720,423,25],[533,234,32],[704,208,29],
  [437,191,35],[800,146,34],[439,14,30],[806,-4,36],[492,-104,27],[756,-147,34],
  [458,-178,44],[786,-236,42],[458,-341,35],[804,-337,32],[598,-381,19]];
 const branchLamps=[[843,-318],[888,-260],[931,-318],[971,-258],[1003,-330],[1064,-343]];
 const vaultColor=['#23424a','#2e5054','#365c5d','#426766','#305456','#4d726a'];
 const underCues=Array.from({length:31},(_,i)=>[-290+i*29,rand(i*19+631)]);
 const veinRows=Array.from({length:96},(_,i)=>[rand(i*194+8),rand(i*111+17),rand(i*717+58)]);
 function galleryLight(x,z){
  if(!s.galleryStamp)return 0;
  if(motionOff)return .68;
  const age=galleryAge(),delay=Math.hypot((x-GALLERY_STAMP.x)*1.12,z-GALLERY_STAMP.z)*.00265;
  const t=age-delay;
  return smooth(t/.43)*(.53+.47*(1-smooth((t-1.42)/2)));
 }
 const cavernBanks=[
  [[206,-490],[918,-480],[921,-386],[1043,-240],[1006,-93],[1055,98],[1025,285],[1110,407],[1055,560],[1040,794],[218,840],[193,693],[262,568],[216,407],[259,239],[191,63],[232,-113],[168,-278]],
  [[248,-483],[885,-461],[904,-323],[972,-242],[979,-108],[1001,92],[961,214],[1024,393],[1001,621],[985,749],[267,781],[257,641],[288,526],[280,347],[296,188],[252,47],[279,-113],[216,-292]]
 ];
 const crags=Array.from({length:27},(_,i)=>{
  const side=i%2,k=464+i*37,z=-477+Math.floor(i/2)*94+rand(k+5)*32;
  return [side?970+rand(k)*73:245+rand(k)*95,z,29+rand(k+6)*67,34+rand(k+18)*76,23+rand(k+2)*122,k];
 });
 function vaultRocks(){
  cavernBanks.forEach((s,i)=>poly(s.map(([x,z])=>[x,z,-24+i*2]),i?'#133e4a':'#263f4a'));
  for(const [x,z,r,d,h,k] of crags){
   const [u,v]=screen(x,z,-23);
   if(u<-160||u>W+160||v<-58||v-h>H+70)continue;
   const f=[x-r,z+d*.33,-21],a=[x-r*.71,z-d*.46,h*.36],b=[x-r*.40,z-d*.15,h*.84],
    c=[x+r*.17,z+d*.04,h],e=[x+r*.65,z+d*.27,h*.67],j=[x+r,z+d*.55,-21],f2=[x-r*.13,z+d*.68,-18],
    peak=[x+r*.21,z+d*.41,h*.32];
   poly([f,a,b,c,e,j,f2],'#274550');poly([a,b,c,peak,f2,f],'#365660');
   poly([c,e,j,peak],'#1b3846');poly([f,f2,peak,a],'#365e62');
   poly([b,c,peak,[x-r*.31,z+d*.07,h*.50]],'#487271');
   edge(...b,...c,'#8daf9c70',1.62);edge(...a,...peak,'#79aaa15c',1.02);
   for(let q=0;q<4;q++){
    const rr=rand(k+q*7),dx=(rr-.5)*r*.9,dy=h*(.12+rand(k+q*12)*.38);
    edge(x+dx,z+d*.47,dy,x+dx+r*.22,z+d*.61,dy-5,rr>.5?'#b8c39551':'#6da9a063',1.32);
   }
  }
  // Thin outer water seams connect the pools so the masonry reads as solid.
  for(let i=0;i<36;i++){
   const k=i*111+64,t=motionOff?0:clock,side=i%2,x=(side?849:333)+rand(k)*63,z=-358+rand(k+8)*1075;
   edge(x,z,-17,x+11+rand(k+9)*29,z+4+Math.sin(t+i)*4,-17,i%3?'#5ea4a94b':'#9dd9bc67',1.15);
  }
 }
 function vaultTiles(a,b,c,d,ink){
  flat(a,b,c,d,0,'#1b333b');
  for(let z=c+2;z<d-2;z+=35){
   for(let x=a+2;x<b-2;x+=41){
    const [u,v]=screen(x,z);if(u<-80||u>W+80||v<-50||v>H+55)continue;
    const q=rand(x*2.7+z*13.9),X=Math.min(x+38,b-2),Z=Math.min(z+32,d-2);
    flat(x,X,z,Z,.11,vaultColor[Math.floor(q*6)]);
    if(q>.40)edge(x,z+3,.3,X-2,z+3,.3,q>.72?'#84a4988c':'#96c3a45e',.86);
    if(q<.35)edge(x+4,z+6,.3,x+12,z+11,.3,'#254247aa',.68);
    if(q>.77){
     const dx=6+q*7;
     edge(x+dx,z+12,.28,x+dx+5,z+15,.28,'#a4b8928c',.85);
     edge(x+dx+5,z+15,.28,x+dx+4,z+24,.28,'#1b4f53',.76);
     flat(x+3,x+8,z+22,z+28,.3,'#6b8c7682');
    }
    if(s.galleryStamp&&q>.48){
     const a=galleryLight(x,z);
     if(a>.015){
      g.save();g.globalAlpha*=a;
      flat(x+2,X-1,z+5,Z-2,.34,q>.81?'#eac98451':'#e4be6634');
      edge(x+3,z+4,.41,X-3,z+4,.41,q>.76?'#ffe9a2c2':'#dfbe727b',1.25);
      g.restore();
     }
    }
   }
  }
  for(const x of [a+5,b-5]){
   edge(x,c,.4,x,d,.4,ink,2.7);
   for(let z=c+16;z<d-10;z+=34)poly([[x-4,z,.5],[x,z-5,.5],[x+4,z,.5],[x,z+5,.5]],'#b1cc9a9c');
  }
 }
 function vaultWater(a,b,c,d){
  const y=-18;
  flat(a,b,c,d,y,'#103844');
  const t=motionOff?0:clock;
  for(const [u,v,k] of veinRows){
   const z=lerp(c+8,d-16,v)+Math.sin(t*.63+u*24)*4;
   const width=7+k*33,x=lerp(a+4,b-width-5,u);
   const p=screen(x,z,y);
   if(p[0]<-45||p[0]>W+40||p[1]<-30||p[1]>H+20)continue;
   const light=s.galleryStamp?galleryLight(x,z):0;
   edge(x,z,y+.2,x+width,z+k*9,y+.2,light>.34&&k>.56?'#f7d1928a':k>.64?'#8addc451':k>.31?'#55b6ae57':'#327c8969',k>.65?1.42:.75);
  }
  for(let i=0;i<5;i++){
   const x=lerp(a+12,b-12,rand(i*37+c)),z=lerp(c+12,d-12,rand(i*73+b));
   const p=(t*.37+i*.21)%1;
   g.save();g.globalAlpha*=.55*(1-p);ring(x,z,y+.4,3+p*19,null,'#97dfcfcc');g.restore();
  }
 }
 function vaultPillar(x,z){
  const p=screen(x,z),k=scaleAt(x,z),h=92;
  if(p[0]<-90||p[0]>W+90||p[1]-h*k>H+36||p[1]<-50)return;
  const cover=[screen(s.x,s.z,s.y),screen(s.fx,s.fz,s.fy)].some(([u,v])=>v<p[1]&&v>p[1]-107*k&&Math.abs(u-p[0])<35*k);
  g.save();g.globalAlpha*=cover?.28:1;
  const a=x-17,b=x+17,c=z-14,d=z+14;
  poly([[a,d,0],[b,d,0],[b,d,h],[a,d,h]],'#436269');
  poly([[b,c,0],[b,d,0],[b,d,h],[b,c,h]],'#24424e');
  flat(a-3,b+3,c-3,d+3,h,'#719087');
  for(let j=7;j<h;j+=11){
   edge(a,d,j,b,d,j,'#203c48',1.14);edge(b,c,j,b,d,j,'#163846',1.02);
   if(j%3)edge(a+2,d,j+.9,b-2,d,j+.9,'#76988c87',1.02);
  }
  for(const j of [7,75,87]){
   poly([[a-3,d+1,j],[b+3,d+1,j],[b+3,d+1,j+6],[a-3,d+1,j+6]],'#787e68');
   edge(a-3,d+1,j+6,b+3,d+1,j+6,'#a4a17a',1.23);
  }
  const [u,v]=screen(x,d+.6,51),r=5*k;
  shape([[u-r,v],[u,v-r*1.35],[u+r,v],[u,v+r*1.35]],'#acb88f');
  const warm=galleryLight(x,z);
  if(warm>.01){
   g.save();g.globalAlpha*=warm;
   poly([[a,d+.3,12],[b,d+.3,12],[b,d+.3,h-6],[a,d+.3,h-6]],'#fbc45c49');
   edge(a,d+.4,75,b,d+.4,75,'#ffe9ae',1.55);
   edge(a,d+.4,87,b,d+.4,87,'#ffecb3',1.64);
   vaultHalo(u,v,r*3.6,'#ffd77da8','#ffd77d00');dot(u,v,r*.63,'#fff2b7');
   g.restore();
  }
  g.restore();
 }
 function vaultHalo(u,v,r,mid,transparent){
  const radial=g.createRadialGradient?.(u,v,0,u,v,r);
  const grad=radial||g.createLinearGradient(0,v-r,0,v+r);
  if(radial){
   grad.addColorStop(0,mid);grad.addColorStop(.9,transparent);grad.addColorStop(1,transparent);
  }else{grad.addColorStop(0,transparent);grad.addColorStop(.52,mid);grad.addColorStop(1,transparent)}
  dot(u,v,r,grad);
 }
 function glyphInk(idx,x,y,k,ink){
  g.save();g.translate(x,y);g.scale(k,k);
  if(idx===0){
   shape([[-10,11],[-8,-1],[-3,-7],[5,-11],[11,-12],[10,-5],[6,2],[2,5],[-4,7]],ink);
   ln(-12,13,6,-7,'#253c43',1.45);
   for(let j=0;j<3;j++)ln(-5+j*3,5-j*4,-5+j*4,1-j*4,'#253c43',1.22);
   ln(-13,13,-8,8,ink,1.9);
  }else if(idx===1){
   shape([[0,-12],[5,-5],[9,0],[10,5],[7,10],[0,13],[-7,10],[-10,5],[-9,0],[-5,-5]],ink);
   ln(-5,5,-2,8,'#315760',1.65);ln(-2,8,3,7,'#315760',1.65);
  }else{
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4,d=Math.cos(a),e=Math.sin(a);
    shape([[d*7-e*2,e*7+d*2],[d*13,e*13],[d*7+e*2,e*7-d*2]],ink);
   }
   dot(0,0,6.1,ink);dot(0,0,3.8,'#30434a');
  }
  g.restore();
 }
 function runeStone(q){
  const [u,v]=screen(q.x,q.z,33),k=scaleAt(q.x,q.z);
  if(u<-70||u>W+70||v<-45||v>H+55)return;
  const lit=q.idx<s.galleryStep,known=s.sunRelief,p=s.vault.runePulse;
  const age=p?.idx===q.idx?s.t-p.t:8,flash=age<.9?(1-smooth(age/.9)):0;
  const ink=flash&&!p.ok?'#ffa28f':lit||known?q.color:'#a2ac93';
  ring(q.x,q.z,1,29,lit?q.color+'3d':'#31575a7e',lit?q.color:'#84a895a0');
  if(flash>0&&!motionOff){
   g.save();g.globalAlpha*=flash;ring(q.x,q.z,2,31+(1-flash)*37,null,ink);g.restore();
  }
  g.save();g.translate(u,v);g.scale(k,k);
  shape([[-23,13],[-23,-13],[-15,-23],[15,-23],[23,-13],[23,13],[15,26],[-15,26]],'#375c61');
  shape([[-23,13],[23,13],[15,26],[-15,26]],'#294d57');
  shape([[-16,-12],[-10,-18],[10,-18],[16,-12],[16,8],[10,16],[-10,16],[-16,8]],'#203e48');
  ln(-15,-15,-9,-18,ink,1.45);ln(12,13,16,8,ink,1.45);
  if(lit||flash>0)vaultHalo(0,0,26,ink+'91',ink+'00');
  glyphInk(q.idx,0,-1,.87,ink);
  g.restore();
 }
 function clueRibbon(u,v,k,age){
  const active=motionOff?-1:Math.floor((age%4.36)/.84);
  const local=(age%4.36)-active*.84;
  g.save();g.translate(u,v);g.scale(k,k);
  shape([[-126,22],[-126,-20],[-114,-31],[114,-31],[126,-20],[126,22],[113,30],[-113,30]],'#101e2aeF');
  ln(-109,-27,109,-27,'#c7a375',1.2);ln(-109,26,109,26,'#72948c',1.1);
  for(const q of GLYPH_CLUE){
   const x=(q.idx-1)*78,lit=q.idx<s.galleryStep;
   const pulse=active===q.idx?.65+.35*Math.sin(Math.PI*local/.84):0;
   const ink=q.color;
   if(pulse>0){g.save();g.globalAlpha*=pulse;vaultHalo(x,-7,34,ink+'b0',ink+'00');g.restore()}
   dot(x,-7,16,lit?ink+'80':'#39575b');
   glyphInk(q.idx,x,-7,.89,lit?'#fff5cd':ink);
   g.font='800 10px ui-monospace, monospace';g.textAlign='center';g.fillStyle=lit?'#fff4c4':'#d7e2ca';
   g.fillText((q.idx+1)+' · '+q.name.toUpperCase(),x,17);
   if(q.idx<2)shape([[x+29,-9],[x+38,-9],[x+38,-13],[x+45,-7],[x+38,-1],[x+38,-5],[x+29,-5]],'#b9aa89');
  }
  g.restore();
 }
 function cacheNiche(){
  const q=GALLERY_STAMP,[u,v]=screen(q.x,q.z-25,35),k=scaleAt(q.x,q.z-25);
  if(u<-73||u>W+73||v<-90||v>H+60)return;
  const age=s.t-s.vault.cacheAt;
  const open=s.galleryStep===3?(s.vault.cacheAt<0||motionOff||s.galleryStamp?1:smooth(age/.78)):0;
  g.save();g.translate(u,v);g.scale(k,k);
  shape([[-41,35],[-41,-8],[-34,-8],[-34,-24],[-20,-24],[-20,-37],[20,-37],[20,-24],[34,-24],[34,-8],[41,-8],[41,35]],'#647c75');
  shape([[-31,35],[-31,-8],[-21,-22],[21,-22],[31,-8],[31,35]],'#142a32');
  if(open>0){
   g.save();g.globalAlpha*=open;vaultHalo(0,8,54,'#ffc177ae','#ffc17700');g.restore();
  }
  if(open<1){
   const w=30*(1-open);
   box(-30,-18,w,52,'#43666a');box(30-w,-18,w,52,'#45666a');
   ln(-30,-17,-30+w,-17,'#90a28d',1.9);ln(30-w,-17,30,-17,'#90a28d',1.9);
   if(open<.15)glyphInk(2,0,3,.75,'#9b9d76');
  }
  for(const d of [-1,1]){
   for(let i=0;i<5;i++){
    const a=d*(34-i*3),b=24-i*12;
    shape([[a-2,b],[a,b-3],[a+2,b],[a,b+3]],'#c5bd89');
   }
  }
  ln(-34,28,34,28,'#aab094',1.1);g.restore();
  if(open>.01&&!s.galleryStamp){
   const p=screen(q.x,q.z,23+open*18+(motionOff?0:Math.sin(clock*4.1)*4));
   ring(q.x,q.z,1,27,'#ffdb8144','#e5c074');
   g.save();g.globalAlpha*=open;vaultHalo(...p,37,'#ffdc819c','#ffdc8100');
   const old=cam;cam=0;postcard(...p,0,true);cam=old;g.restore();
  }
  if(s.galleryStamp&&s.vault.cacheAt>=0&&age<1.38&&!motionOff){
   const p=screen(q.x,q.z,42);
   g.save();g.globalAlpha*=1-smooth(age/1.38);
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=14+age*(34+i%3*13);
    dot(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r*.64-age*19,1.8+i%3*.45,i%2?'#ffde98':'#b4ebcf');
   }
   g.restore();
  }
 }
 function vaultLamp(x,z){
  const [u,v]=screen(x,z,27),k=scaleAt(x,z);
  if(u<-62||u>W+62||v<-56||v>H+48)return;
  const near=clip(1-Math.hypot(s.x-x,s.z-z)/415,0,1);
  const w=(motionOff?1:1+Math.sin(clock*4.2+x*.031+z*.025)*.071)*k;
  const f=screen(x,z,0);
  ring(x,z,1,18,'#c08c4b35','#dbad704e');
  ln(u,v+6,f[0],f[1],'#394b4a',6*k);
  shape([[u-7*k,v-4],[u+7*k,v-4],[u+5*k,v+5],[u-5*k,v+5]],'#9a8056');
  g.save();g.globalAlpha=.58+.42*near;
  vaultHalo(u,v-8*k,36*w,'#ffc16966','#ffc16900');
  const radiant=galleryLight(x,z);
  if(radiant>.02){
   g.save();g.globalAlpha*=radiant;
   vaultHalo(u,v-4*k,76*k,'#ffe38b9e','#ffc16900');
   vaultHalo(...f,46*k,'#f1cb7f76','#f3c77a00');
   ln(u-4*k,v-4*k,u+4*k,v-4*k,'#fff1c8',2*k);g.restore();
  }
  shape([[u-4*w,v-2],[u-4*w,v-8*w],[u+1*w,v-15*w],[u+5*w,v-7*w],[u+3*w,v-2]],'#ffca75');
  dot(u,v-5*w,2.45*w,'#fff4be');g.restore();
 }
 function vaultWall(){
  const z=-391;
  poly([[396,z,0],[843,z,0],[843,z,143],[396,z,143]],'#294852');
  for(let j=0;j<8;j++){
   const y=5+j*18;
   for(let x=401;x<844;x+=40){
    const l=x-(j%2)*14,a=Math.max(397,l),b=Math.min(842,l+37),v=y+14;
    if(b<=a)continue;
    poly([[a,z,y],[b,z,y],[b,z,v],[a,z,v]],['#45676e','#355861','#36555d','#46676a'][Math.floor(rand(y*83+x)*4)]);
    edge(a,z,v,b,z,v,'#a6beaa66',1.04);
   }
  }
  for(const x of [408,479,761,829])vaultPillar(x,z+6);
  for(const [x,side] of [[506,-1],[734,1]]){
   const [u,v]=screen(x,z+2,83),k=scaleAt(x,z);
   g.save();g.translate(u,v);g.scale(k*side,k);
   shape([[-25,-42],[25,-42],[25,32],[17,39],[-17,39],[-25,32]],'#233e49');
   shape([[-21,-38],[21,-38],[21,29],[15,34],[-15,34],[-21,29]],'#547269');
   for(let j=0;j<4;j++)ln(-19,-24+j*15,19,-24+j*15,'#2c5155',1.0);
   shape([[-13,14],[-9,-1],[-6,-11],[6,-12],[14,-6],[13,1],[7,4],[12,7],[7,14],[3,12],[2,22],[-13,22]],'#a69369');
   box(5,-4,4,2,'#263f45');ln(-14,28,14,28,'#b1aa7f',1.14);
   for(let j=0;j<6;j++)dot(-15+j*6,-31,1.35,'#c7af78');
   g.restore();
  }
  for(const x of [449,790]){
   const [u,v]=screen(x,z+2,71);
   const k=scaleAt(x,z);
   shape([[u-12*k,v+12*k],[u-12*k,v-11*k],[u,v-24*k],[u+12*k,v-11*k],[u+12*k,v+12*k]],'#203e47');
   vaultHalo(u,v,35*k,'#7bead25e','#7bead200');dot(u,v,4*k,'#a4ffe2');
  }
 }
 function relief(){
  const x=620,z=-384,h=88,k=scaleAt(x,z),[u,v]=screen(x,z,h);
  if(u<-140||u>W+140||v<-155||v>H+110)return;
  const on=s.sunRelief,t=motionOff?0:clock,age=s.vault.reveal<0?t:s.t-s.vault.reveal;
  const bloom=on?(s.vault.reveal<0?1:smooth(age/.56)):0;
  const active=motionOff||s.galleryStamp?-1:Math.floor((age%4.36)/.84),spin=motionOff||!on?0:t*.18+.46*smooth(age/.75);
  vaultHalo(u,v,112*k,bloom?'#f8ce8279':'#5fcbc255',bloom?'#efbb7f00':'#5fcbc200');
  g.save();g.translate(u,v);g.scale(k,k);g.transform(1,.17,-.03,1,0,0);
  dot(0,0,61,'#183943');dot(0,0,56,'#ac8c63');dot(0,0,51,'#547773');
  dot(0,0,44,'#1f4950');dot(0,0,39,on?'#927848':'#315e61');
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10+spin,dx=Math.cos(a),dy=Math.sin(a);
   const col=on?i%2?'#ffcd79':'#f6df9a':i%2?'#93a782':'#b0a477';
   shape([[46*dx-2*dy,46*dy+2*dx],[51*dx,51*dy],[46*dx+2*dy,46*dy-2*dx],[42*dx,42*dy]],col);
   if(i%2===0)shape([[25*dx-4*dy,25*dy+4*dx],[35*dx,35*dy],[25*dx+4*dy,25*dy-4*dx]],col);
  }
  if(on&&active>=0&&active<3){
   const glyph=GLYPH_CLUE[active],light=smooth((age%4.36-active*.84)/.24);
   dot(0,0,22,'#345256');dot(0,0,20,'#203d49');
   g.save();g.globalAlpha*=.48+.52*light;glyphInk(active,0,0,1.24,glyph.color);g.restore();
  }else{
   dot(0,0,21,on?'#ffd583':'#93ad82');dot(0,0,15,on?'#fff0bb':'#afbd95');
   shape([[-12,5],[-5,1],[0,2],[5,1],[12,5],[5,7],[0,6],[-5,7]],on?'#996847':'#52665a');
   box(-10,-5,6,2.6,on?'#aa7650':'#52665a');box(4,-5,6,2.6,on?'#aa7650':'#52665a');
  }
  g.restore();
  if(bloom&&!motionOff)for(let i=0;i<17;i++){
   const a=i*Math.PI*2/17+t*.18,r=(67+(i%4)*8+Math.sin(t+i)*4)*k;
   dot(u+Math.cos(a)*r,v+Math.sin(a)*r,1.2+(i%3)*.51,i%2?'#ffe5a7':'#9ee3c9');
  }
  if(on&&(!s.galleryStamp||s.vault.reveal>=0&&age<4.2&&galleryAge()>4.2)&&gapTo(ALTAR)<228){
   const a=screen(x,z,173);
   clueRibbon(clip(a[0],145,815),Math.max(58,a[1]),clip(k,.74,1.13),age);
  }
 }
 function portalShade(){
  if(motionOff)return;
  const a=(1-smooth((s.t-s.portalFade)/.66))*.84;
  if(a>.01){g.save();g.globalAlpha=a;box(0,0,W,H,'#151c25');g.restore()}
 }
 function hatchArch(){
  const z=-383,x=WILD_EXIT.x,k=scaleAt(x,z),[u,v]=screen(x,z,48);
  if(u<-172||u>W+172||v<-170||v>H+170)return;
  const face=(p,c)=>poly(p.map(([a,h])=>[x+a,z,h]),c);
  const arch=[[-36,0],[-36,52],[-30,52],[-30,65],[-20,65],[-20,75],[20,75],[20,65],[30,65],[30,52],[36,52],[36,0]];
  face([[-48,0],[-48,56],[-40,56],[-40,71],[-28,71],[-28,84],[28,84],[28,71],[40,71],[40,56],[48,56],[48,0]],'#50665c');
  face(arch,'#203c44');
  const open=hatchProgress();
  if(open>0){
   g.save();g.globalAlpha*=open;
   face(arch,'#c7e698');face([[-36,0],[-36,25],[-25,44],[-18,48],[-10,28],[12,47],[23,31],[36,33],[36,0]],'#72a777');
   face([[-36,0],[-36,18],[-18,26],[-11,14],[1,26],[19,20],[31,8],[36,16],[36,0]],'#4e8d70');
   const target=screen(x,z+103,0),left=screen(x-29,z,56),right=screen(x+29,z,56);
   const shaft=g.createLinearGradient(0,v,0,Math.max(v+12,target[1]+35));
   shaft.addColorStop(0,'#e1ffc37d');shaft.addColorStop(1,'#e8ffbe00');
   shape([left,right,[target[0]+53,target[1]+38],[target[0]-54,target[1]+17]],shaft);
   vaultHalo(u,v,85*k,'#d7f6a991','#c5f8aa00');
   for(const d of [-1,1]){
    edge(x+d*43,z,4,x+d*43,z,54,'#bfd6a0',2);
    edge(x+d*37,z,54,x+d*37,z,67,'#d5e0a7',1.8);
   }
   g.restore();
   for(const [a,b,height] of [[991,-372,28],[1084,-368,35],[1071,-328,23]])leafTuft(a,b,scaleAt(a,b)*height/39);
  }
 }
 function hatchBanks(){
  poly([[813,-421,-22],[1057,-450,-22],[1167,-425,-22],[1221,-352,-22],[1229,-235,-22],[1134,-199,-22],[866,-188,-22]],'#244449');
  for(let i=0;i<11;i++){
   const x=i<7?871+i*48:1131+(i-7)*24,z=i<7?-430+(i%3)*16:-405+(i-7)*50,h=44+rand(i*19+82)*125,r=24+rand(i*45+110)*37;
   const p=[x-r,z+14,-21],a=[x-r*.45,z-4,h*.58],b=[x+r*.05,z+6,h],c=[x+r*.72,z+21,h*.69],d=[x+r,z+34,-21];
   poly([p,a,b,c,d],'#254958');
   poly([p,a,b,[x+r*.10,z+34,h*.16]],'#3a6267');
   poly([b,c,d,[x+r*.10,z+34,h*.16]],'#234550');
   edge(...a,...b,'#97a9946c',1.0);
  }
 }
 function branchThreshold(){
  const x=828,z=-283,open=hatchProgress();
  const frame=(p,ink)=>poly(p.map(([d,h])=>[x,z+d,h]),ink);
  frame([[-52,0],[-52,91],[-40,91],[-40,100],[40,100],[40,91],[52,91],[52,0],[39,0],[39,65],[30,82],[-30,82],[-39,65],[-39,0]],'#576f65');
  const h=open*84;
  if(open<1){g.save();frame([[-37,h],[-37,82],[37,82],[37,h]],'#778575');
   for(let i=0;i<4;i++){const y=h+(82-h)*i/4;edge(x,z-37,y,x,z+37,y,'#b7b28a',1.78)}
   g.restore();
  }
  edge(x+.21,z-46,3,x+.21,z-46,78,'#b9ca82',2.4);
  edge(x+.21,z+46,3,x+.21,z+46,78,'#b9ca82',2.4);
 }
 function galleryChase(){
  if(!s.galleryStamp)return;
  const t=galleryAge();
  if(t<3.6&&!motionOff){
   for(let i=0;i<39;i++){
    const r=rand(i*49+2),q=rand(i*133+11),z=lerp(-330,639,r),x=620+(q-.5)*(z>=196&&z<433?122:273);
    const n=clip((t-r*2.35-q*.22)/1.07,0,1);
    if(n===0||n===1)continue;
    const p=screen(x,z,9+n*(20+q*31));
    if(p[0]<-10||p[0]>W+10||p[1]<7||p[1]>H+10)continue;
    const w=2+q*2;
    g.save();g.globalAlpha=.88*Math.sin(Math.PI*n);
    shape([[p[0]-w,p[1]],[p[0],p[1]-w],[p[0]+w,p[1]],[p[0],p[1]+w]],i%4?'#ffe49e':'#d7f4b1');g.restore();
   }
  }
  if(hatchProgress()>.42){
   for(const [i,[x,z]] of branchMarks.entries()){
    const p=screen(x,z,1.3),r=3+(motionOff?0:Math.sin(clock*4.4-i*.64)*1.1);
    shape([[p[0]-r*1.75,p[1]],[p[0],p[1]-r],[p[0]+r*1.75,p[1]],[p[0],p[1]+r]],'#e8f7a7');
   }
  }
 }
 function paintVault(){
  const fog=g.createLinearGradient(0,0,0,H);
  fog.addColorStop(0,s.galleryStamp?'#191f2a':'#111d29');
  fog.addColorStop(.44,s.galleryStamp?'#314844':'#183943');fog.addColorStop(1,'#10252d');
  box(0,0,W,H,fog);
  const [u,v]=screen(s.x,s.z,s.y),age=galleryAge();
  const reveal=motionOff?0:smooth(age/.56)*(1-smooth((age-2.02)/1.28));
  const k=lerp(lens,1,reveal*.91);
  g.save();g.translate(clip(u,162,798)*(1-k),clip(v,190,420)*(1-k));g.scale(k,k);
  vaultRocks();
  if(hatchProgress()>.02)hatchBanks();
  vaultWater(360,544,189,439);vaultWater(696,880,189,439);
  vaultWater(354,499,-158,-38);vaultWater(741,886,-158,-38);
  for(const [a,b,c,d] of vaultFloors)vaultTiles(a,b,c,d,'#9cc19d68');
  if(hatchProgress()>.02){
   vaultWater(828,1084,-413,-387);vaultWater(835,1096,-237,-182);
   for(const [a,b,c,d] of branch)vaultTiles(a,b,c,d,'#d7e4a2a3');
   hatchArch();
  }
  for(const z of [-17,39,95,151,-318,-272,-219,-176,562,615]){
   const r=z>=-17&&z<=151?41:26;
   poly([[620-r,z,.5],[620,z-r*.45,.5],[620+r,z,.5],[620,z+r*.45,.5]],'#78ad9871');
   poly([[620-r*.56,z,.6],[620,z-r*.28,.6],[620+r*.56,z,.6],[620,z+r*.28,.6]],'#d2c68b80');
  }
  vaultWall();relief();
  const el=screen(EXIT.x,EXIT.z,12);
  ring(EXIT.x,EXIT.z,2,34,'#c58d5b45','#efc17a');
  vaultHalo(...el,40,'#ffc87960','#ffc87900');
  ring(ALTAR.x,ALTAR.z,.8,49,s.sunRelief?'#e7cb774d':'#7cead839',s.sunRelief?'#e8c981':'#9abcb3');
  for(const [z,r] of underCues){
   const delta=s.z-z,p=screen(620+(r-.5)*16,z,2.0);
   if(s.galleryStamp&&z<-211)continue;
   if(delta<15||delta>233||p[0]<3||p[0]>W-3||p[1]<25)continue;
   const rr=2.15+(motionOff?0:Math.sin(clock*4.2-z*.037)*.95);
   shape([[p[0]-rr*1.65,p[1]],[p[0],p[1]-rr],[p[0]+rr*1.65,p[1]],[p[0],p[1]+rr]],'#ffdd85');
  }
  galleryChase();
  const b=s.vault,h=46+(motionOff?0:Math.sin(clock*4.4)*6);
  const watch=screen(b.birdX,b.birdZ,h),onGround=Math.hypot(s.vx,s.vz)<25,jobs=[];
  const q=(x,z,run)=>jobs.push({d:dist(x,z),run});
  for(const [x,z,height] of vaultVerdure)q(x,z,()=>{
   const p=screen(x,z),k=scaleAt(x,z);
   if(p[0]>-37&&p[0]<W+37&&p[1]>-17&&p[1]<H+34){
    g.save();g.globalAlpha=.73;
    leafTuft(x,z,k*height/39);
    for(let i=0;i<4;i++){const a=rand(x*i+z),b=rand(z*i+x);
     dot(p[0]+(a-.5)*height*k,p[1]-b*height*k,1.3+b,'#a8e6bf');}
    g.restore();
   }
  });
  q(GALLERY_STAMP.x,GALLERY_STAMP.z-24,cacheNiche);
  q(828,-283,branchThreshold);
  for(const rune of GLYPH_CLUE)q(rune.x,rune.z,()=>runeStone(rune));
  q(s.x,s.z,()=>{shadowAt(s.x,s.z,0,15);character(s.x,s.z,s.y,hero,s.face,!onGround,!s.ground,.9,0,watch)});
  q(s.fx,s.fz,()=>{shadowAt(s.fx,s.fz,0,13);character(s.fx,s.fz,s.fy,1-hero,s.face,s.followPace>25,!s.ground,.76,.17,watch)});
  for(const [x,z] of vaultColumns)q(x,z,()=>vaultPillar(x,z));
  for(const [x,z] of vaultLamps)q(x,z,()=>vaultLamp(x,z));
  if(hatchProgress()>.08)for(const [x,z] of branchLamps)q(x,z,()=>vaultLamp(x,z));
  q(b.birdX,b.birdZ,()=>{
   const p=screen(b.birdX,b.birdZ,.5);
   ring(b.birdX,b.birdZ,.8,34,'#ecd98435','#edc98786');
   vaultHalo(...p,49,'#ffd77b63','#ffc78100');
   vaultHalo(...watch,42,'#ffe9a681','#ffe09b00');plazaBird(b.birdX,b.birdZ,h,b.face);
  });
  jobs.sort((a,b)=>a.d-b.d).forEach(o=>o.run());
  for(const p of s.dust){const q=screen(p.x,p.z,p.h);dot(...q,p.r*clip(p.t*4,0,1),'#b2d8af76')}
  const contact=vaultContact();
  if(contact===EXIT)label(...screen(EXIT.x,EXIT.z,39),'B · SORTIR','#20353cf1');
  if(contact===WILD_EXIT){
   const p=screen(WILD_EXIT.x,WILD_EXIT.z+28,7);
   label(p[0],Math.min(p[1]+13,H-27),'B · SORTIR DANS LA JUNGLE','#254638f2');
  }else if(hatchProgress()>.75&&gapTo(WILD_EXIT)<178){
   const p=screen(WILD_EXIT.x,WILD_EXIT.z-31,97);
   if(p[0]>108&&p[0]<W-108&&p[1]>50)label(...p,'CLAIRIÈRE','#254638ef');
  }
  if(contact===ALTAR){
   const [x,y]=screen(ALTAR.x,ALTAR.z+45,0);
   label(x,Math.min(y+14,H-26),s.sunRelief?'B · REJOUER L’INDICE':'B · RÉVEILLER LA FRESQUE','#20353cf1');
  }
  if(contact?.id==='vaultRune'||contact===GALLERY_STAMP){
   const [x,y]=screen(contact.x,contact.z+22,0);
   label(x,Math.min(y+19,H-26),contact===GALLERY_STAMP?'B · PRENDRE LE CACHET':contact.idx<s.galleryStep?contact.name.toUpperCase()+' ✓':'B · '+contact.name.toUpperCase(),'#20353cf1');
  }
  g.restore();portalShade();map();
 }
 const wildPlants=[
  [42,-528,7,217],[57,-467,1,155],[53,-420,2,68],[80,-459,6,56],[88,-529,0,175],
  [130,-564,1,166],[188,-559,7,215],[210,-503,0,183],[229,-477,2,53],
  [237,-416,2,49],[258,-454,1,179],[96,-393,7,202],[111,-391,6,62],
  [125,-376,3,49],[144,-361,2,42],[251,-342,6,46],[272,-365,5,45],[317,-287,2,37]
 ];
 const jungleClusters=[
  [-94,-602,155,72,8],[-208,-715,162,28,8],[-333,-708,143,36,8],[-432,-676,116,43,8],[-559,-627,134,44,8],[-697,-561,96,98,8],
  [-737,-451,35,147,7],[-681,-347,96,99,9],[-567,-246,92,76,8],[-401,-205,106,38,9],[-245,-214,114,42,8],[-98,-231,144,43,8],
  [-265,-501,94,105,6],[-448,-473,122,114,8],[-118,-420,93,76,8],[-17,-580,82,96,7]
 ];
 const forestProps=jungleClusters.flatMap(([x,z,a,b,n],j)=>Array.from({length:n},(_,i)=>{
   const k=j*157+i*41+73,p=rand(k+3),d=rand(k+14);
   const tall=i%4===0;
   return [x+(p-.5)*a,z+(d-.5)*b,tall?[0,1,7][Math.floor(rand(k+8)*3)]:[2,3,6,5][i%4],tall?145+rand(k+6)*105:26+rand(k+19)*43];
 })).filter(([x,z,id,h])=>{
  if(h<90)return true;
  return !FOREST_TRAILS.some(line=>line.slice(1).some(([b,d],i)=>{
   const [a,c]=line[i],dx=b-a,dz=d-c;
   const t=clip(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz),0,1);
   return Math.hypot(x-a-dx*t,z-c-dz*t)<53;
  }));
 });
 // Plant the jungle in groves. Ground cover edges the paths, tall crowns frame clearings.
 const landscape=(()=>{
  const plants=[],crowns=[],cover=[];
  const circuits=[...routes,...districtTrails.map(q=>q.points),BACK_TRAIL,...FOREST_TRAILS];
  const lanes=circuits.flatMap(line=>line.slice(1).map(([b,d],i)=>{
   const [a,c]=line[i],dx=b-a,dz=d-c;
   return [a,c,dx,dz,dx*dx+dz*dz];
  }));
  const landmarks=[...contacts,...DIALS,BOARD,DAWN,GATE,ENTRY,WILD_FORK,WILD_ENTRY,...WILD_LIGHTS,WILD_LOOK];
  const masonry=[PYR,...walkables,...STAIRS];
  function add(row,layer,shade=true,wild=false){
   let [x,z,id,h]=row;
   const tree=layer==='stone'?yardTree(id):layer==='flora'&&treeSpecies(id),solid=layer==='stone'&&id<=1;
   if(!solid){
    const verge=tree?(x<0?51:65):13,pad=tree?27:4;
    if(masonry.some(q=>x>q.a-pad&&x<q.b+pad&&z>q.c-pad&&z<q.d+pad))return;
    if(landmarks.some(q=>Math.hypot(x-q.x,z-q.z)<(tree?Math.max(q.r+20,63):21)))return;
    if(lanes.some(([a,c,dx,dz,l2])=>{
     const t=clip(((x-a)*dx+(z-c)*dz)/l2,0,1);
     return Math.hypot(x-a-dx*t,z-c-dz*t)<verge;
    }))return;
   }
   if(tree){
    if(crowns.some(q=>Math.hypot(x-q.x,z-q.z)<(x<-60?89:123)))return;
    if(x>434&&x<858&&z>-507&&z<-211)return; // rear echo court
    if(x>814&&x<1010&&z>-589&&z<-301)return; // reveal the court from the turning camera
    h=Math.min(h,x>300&&x<1020&&z>-590&&z<800?154:210);
    crowns.push({x,z});
   }else if(!solid){
    if(cover.some(q=>Math.hypot(x-q.x,z-q.z)<22))return;
    cover.push({x,z});
   }
   plants.push({x,z,id,h,layer,shade,wild,tree});
  }
  // These two trees bracket the northern clearing without standing between the dalles.
  for(const q of [[354,-465,0,155],[1064,-598,7,158],[786,-648,1,153],[532,-646,7,155]])add(q,'flora');
  for(const q of floraPlan)add(q,'flora');
  for(const q of sectorProps)add(q,'stone');
  for(const q of jungleEdge)add(q,'flora',false);
  for(const q of wildPlants)add(q,'flora',true,true);
  for(const q of forestProps)add(q,'flora',false,true);
  for(const q of shrubs)add([q[0],q[1],0,q[2]],'tuft',false);
  for(const q of lowGarden)add(q,'flora',false);
  for(const q of forestFloor)add(q,'flora',false);
  for(let i=0;i<10;i++)add([1000+i%2*87,172-Math.floor(i/2)*94,4,39+i%3*15],'flora');
  return plants;
 })();
 const creekPoints=[[-730,-303],[-685,-297],[-613,-261],[-521,-240],[-433,-231],[-334,-220],[-251,-228],[-141,-203],[-73,-192]];
 function jungleStream(){
  strip(creekPoints,30,['#285e61','#2b6965','#3a7b71','#30736d'],'#6c9b82bb');
  for(let j=0;j<creekPoints.length-1;j++){
   const [x,z]=creekPoints[j],[X,Z]=creekPoints[j+1];
   for(let i=0;i<6;i++){
    const seed=j*131+i*21+50,t=rand(seed),r=rand(seed+7),y=lerp(z,Z,t)+(r-.5)*49;
    const u=lerp(x,X,t)+(motionOff?0:Math.sin(clock*1.12+seed)*4.1);
    const p=screen(u,y,1);
    if(p[0]<-24||p[0]>W+24||p[1]<101||p[1]>H+13)continue;
    edge(u,y,.4,u+9+r*15,y+2,.4,i%3?'#a0e3c16e':'#d5ecca96',r>.55?1.32:.8);
   }
  }
 }
 function trailPost(x,z,text,col,long=false){
  const [u,v]=screen(x,z),k=scaleAt(x,z);
  if(u<-80||u>W+80||v<87||v>H+55)return;
  const h=(long?59:45)*k;
  ln(u,v,u,v-h,'#654c47',5*k);dot(u,v-h+4*k,5.4*k,col);
  if(Math.hypot(s.x-x,s.z-z)<(long?267:197)){
   const y=v-h-11;
   if(!clearView.some(q=>Math.abs(u-q.x)<q.pad+33&&y>q.top&&y<q.bottom))label(u,y,text,'#2d473eef');
  }
 }
 function boardProp(){
  const [u,v]=screen(BOARD.x,BOARD.z),k=scaleAt(BOARD.x,BOARD.z);
  if(u<-103||u>W+103||v<86||v>H+65)return;
  const show=gapTo(BOARD)<232;
  shadowAt(BOARD.x,BOARD.z,0,20);
  g.save();g.translate(u,v);g.scale(k,k);
  for(const x of [-23,21]){
   box(x,-64,5,65,'#755744');box(x+1,-62,1.3,61,'#b28362');
  }
  shape([[-37,-31],[-37,-66],[1,-73],[37,-65],[37,-31]],'#4d3e48');
  shape([[-33,-35],[-33,-62],[1,-68],[33,-61],[33,-35]],'#a98367');
  shape([[-27,-38],[-27,-60],[-4,-61],[5,-58],[24,-60],[25,-39],[5,-37],[-5,-40]],'#f5dd9e');
  ln(-3,-59,-3,-41,'#8e7358',1.14);
  for(let j=0;j<4;j++){ln(-22,-55+j*4,-9,-55+j*4,'#a99166',1.04);ln(4,-55+j*4,20,-55+j*4,'#a99166',1.04);}
  g.restore();
  if(show&&near()!==BOARD&&guidingDawn()!==BOARD)label(u,v-82*k,'CARNET DU PARVIS','#4b3b48f4');
 }
 function woodsBeacon(q){
  const [u,v]=screen(q.x,q.z),k=scaleAt(q.x,q.z);
  if(u<-88||u>W+88||v<84||v>H+54)return;
  const lookout=q===WILD_LOOK,on=lookout?s.forestDone:!!(s.forestLights&(1<<q.idx));
  const ink=lookout?'#ffe9a7':q.ink;
  const h=(lookout?52:39)*k,p=screen(q.x,q.z,0);
  ring(q.x,q.z,1,lookout?43:32,on?ink+'4f':'#729b7a56',on?ink:'#d9af766e');
  flat(q.x-20,q.x+20,q.z-13,q.z+13,5,'#737862');
  g.save();g.translate(u,v);g.scale(k,k);
  box(-4,-(lookout?51:38),8,41,'#6d5149');
  shape([[-16,-(lookout?57:45)],[-11,-(lookout?66:54)],[11,-(lookout?66:54)],[16,-(lookout?57:45)],[11,-(lookout?43:31)],[-11,-(lookout?43:31)]],'#425950');
  dot(0,-(lookout?54:42),7.8,on?ink:'#7d9d89');
  if(on){dot(0,-(lookout?54:42),4.4,'#fff5cd');vaultHalo(0,-(lookout?54:42),38,ink+'97',ink+'00')}
  g.restore();
  if(on&&!motionOff&&s.t-s.forestSpark<1.38){
   const a=s.t-s.forestSpark;
   g.save();g.globalAlpha*=1-smooth(a/1.38);
   for(let i=0;i<12;i++){
    const th=i*Math.PI/6,r=8+a*(24+i%3*13);
    dot(p[0]+Math.cos(th)*r,v-h+Math.sin(th)*r*.60-a*14,2.1,ink);
   }
   g.restore();
  }
 }
 function forestLabels(q,goal){
  if(s.aim||s.duel)return;
  const target=q===BOARD||q===WILD_LOOK||q===WILD_FORK||q?.id==='wildLight'?q:goal;
  if(!target||gapTo(target)>(target===BOARD?190:216))return;
  const text=target===BOARD?(q===BOARD?'B · OUVRIR LE CARNET':'CARNET DU PARVIS'):
   target===WILD_FORK?(q===WILD_FORK?'B · ÉCOUTER MIETTE':'MIETTE · BIFURCATION'):
   target===WILD_LOOK?(q===WILD_LOOK?'B · BALISE':'BALISE DE MIETTE'):
   target.id==='wildLight'?(q===target?'B · ':'')+(target.idx?'RUISSEAU':'CANOPÉE'):
   s.help&&q===target?'B · '+target.name.toUpperCase():s.help?'OBJECTIF · '+target.name.toUpperCase():'';
  if(!text)return;
  const [u,v]=screen(target.x,target.z,(target.h||0)+(target===BOARD?88:target===WILD_FORK?102:target.id==='wildLight'?102:73));
  if(u<103||u>W-103||v<74||v>H-25)return;
  label(u,v,text,'#2a423cf4');
 }
 function jungleMouth(){
  const x=WILD_ENTRY.x,z=-526,[u,v]=screen(x,z,37),k=scaleAt(x,z);
  if(u<-105||u>W+105||v<-100||v>H+110)return;
  const face=(p,c)=>poly(p.map(([a,h])=>[x+a,z,h]),c);
  const outer=[[-45,0],[-45,38],[-36,38],[-36,54],[-24,54],[-24,69],[24,69],[24,54],[36,54],[36,38],[45,38],[45,0]];
  face(outer,'#72846a');
  face([[-32,0],[-32,36],[-23,36],[-23,52],[23,52],[23,36],[32,36],[32,0]],'#1b403e');
  face([[-25,0],[-25,32],[-15,47],[15,47],[25,32],[25,0]],'#183139');
  for(let i=0;i<4;i++){const w=24-i*4,h=2+i*4;face([[-w,h],[w,h],[w,h+1.6],[-w,h+1.6]],'#99b58e')}
  for(const d of [-1,1]){
   for(let i=0;i<6;i++)edge(x+d*(i>3?31:42),z+.4,i*10,x+d*(i>3?23:33),z+.4,i*10,'#adb794a0',1.45);
   for(let i=0;i<8;i++){
    const r=rand(i*84+d+211),a=x+d*(31+r*12),y=29+r*36;
    const p=screen(a,z+.5,y),f=1.8*k;
    shape([[p[0]-f,p[1]],[p[0]+f,p[1]-f],[p[0]+f*2,p[1]-f*.8],[p[0]+f,p[1]+f]],r>.5?'#5ea66e':'#aec886');
   }
  }
  edge(x-22,z+.3,69,x+22,z+.3,69,'#d8dda6',2.2);
  vaultHalo(u,v,33*k,'#aad8a145','#9dda9300');
 }
 function clearingLight(){
  const age=s.t-s.wildArrival;
  if(motionOff||age>=2.6)return;
  const a=screen(WILD_ENTRY.x,-514,77),floor=screen(WILD_ENTRY.x+45,-414,0);
  const rate=1-smooth(age/2.6);
  const grad=g.createLinearGradient(0,a[1],0,Math.max(a[1]+12,floor[1]+76));
  grad.addColorStop(0,'#ddf69b7a');grad.addColorStop(1,'#f1e8a000');
  g.save();g.globalAlpha*=rate;
  shape([[a[0]-38,a[1]-24],[a[0]-14,a[1]-24],[floor[0]+65,floor[1]+71],[floor[0]+20,floor[1]+60]],grad);
  g.restore();
 }
 function paint(){
  if(s.film&&mode==='screen'){paintCinema();return}
  if(s.vault){paintVault();return}
  const show=s.aim?null:solarPhase(),cx=s.cx,cz=s.cz,oldDrop=viewDrop,oldBleed=worldBleed;
  const pace=smooth((Math.hypot(s.vx,s.vz)-18)/145),parvis=parvisFrame();
  const shot=show&&!motionOff?smooth((show.age-.06)/.55)*(1-smooth((show.age-2.26)/1.4))*(1-pace):0;
  // Establishing view at the entrance. Input blends immediately back into the regular follow camera.
  const entrance=motionOff||s.aim?0:smooth(s.introFade)*parvis;
  if(entrance>.001){s.cx=lerp(cx,665,entrance*.85);s.cz=lerp(cz,538,entrance*.86)}
  if(shot>.005){s.cx=lerp(s.cx,625,shot*.84);s.cz=lerp(s.cz,385,shot*.84)}
  const rear=smooth((s.cameraYaw-1.42)/.76);
  const frame=Math.max(entrance,shot,parvis*(1-pace*.76),rear*.79);
  const top=temple.at(-1),summit=screen((top.a+top.b)*.5,top.c,top.h);
  const foot=screen(s.x,s.z,s.y),base=screen(618,130,0);
  const px=clip(foot[0],176,784),py=clip(foot[1]+24,256,413);
  const visibleHeight=Math.max(60,Math.max(foot[1]+20,base[1])-summit[1]);
  // Fit the summit and the playable foreground together, rather than panning the player off-screen.
  const fit=clip(350/visibleHeight,.62,1);
  let k=lerp(lens,Math.min(lens,fit),frame);
  if(s.aim)k=clip(344/visibleHeight,.67,.91);
  const projectedY=y=>py+(y-py)*k;
  const room=Math.max(0,(482-projectedY(foot[1]))/k);
  const destination=s.aim?108:83;
  const tilt=(destination-projectedY(summit[1]))/k;
  const follow=parvis*(.32+.68*(1-pace));
  viewDrop=clip(tilt,0,Math.min(190,room))*(s.aim?1:Math.max(shot,entrance,follow,rear*.87));
  worldBleed=k<1?Math.ceil((1/k-1)*Math.max(px,W-px,py,H-py))+4:0;
  g.save();g.translate(px*(1-k),py*(1-k));g.scale(k,k);
  const activeContact=near(),goal=guidingDawn(),m=plazaMiette();
  focusLabel=activeContact?.id==='dawnDial'||activeContact?.id==='dawnStamp'||activeContact===GATE?activeContact:null;
  clearView=[];
  const keep=(x,z,h,top,bottom,pad)=>{
   const p=screen(x,z,h);
   clearView.push({x:p[0],top:p[1]+top,bottom:p[1]+bottom,pad,depth:dist(x,z)});
  };
  keep(s.x,s.z,s.y,-84,6,21);keep(s.fx,s.fz,s.fy,-66,6,16);
  if(frame>.38||shot>.23||s.aim){
   const t=temple.at(-1),x=(t.a+t.b)*.5;
   keep(x,t.d,t.h-9,-30,54,24);
  }
  const visibleGoal=focusLabel||goal;
  if(visibleGoal&&Math.hypot(s.x-visibleGoal.x,s.z-visibleGoal.z)<330)keep(visibleGoal.x,visibleGoal.z,0,-66,12,30);
  if(m&&goal)keep(m[0],m[1],m[2],-24,24,20);
  if(show)keep(SOLAR_TOP.x,SOLAR_TOP.z,SOLAR_TOP.h,-54,116,76);
  field();feathers();lastPaint=[];renderTemple(show);
  lastPaint.push({depth:dist(BOARD.x,BOARD.z),run:boardProp});
  if(s.wildRoute){
   lastPaint.push({depth:dist(WILD_ENTRY.x,-526)+1,run:jungleMouth});
   for(const q of [...WILD_LIGHTS,WILD_LOOK])lastPaint.push({depth:dist(q.x,q.z),run:()=>woodsBeacon(q)});
   const posts=[[-49,-531,'CANOPÉE · NORD','#f4c17e'],[-39,-383,'RUISSEAU · SUD','#94e3d3']];
   if(s.forestDone)posts.push([130,-378,'PARVIS SUD','#ffe7a2'],[310,-215,'PARVIS SUD','#ffe7a2'],[399,41,'PARVIS SUD','#ffe7a2'],[318,386,'PARVIS SUD','#ffe7a2']);
   for(const [x,z,text,col] of posts)lastPaint.push({depth:dist(x,z)+3,run:()=>trailPost(x,z,text,col,true)});
  }
  lastPaint.push({depth:dist(GATE.x,136)+2,run:doorway});
  for(const q of DIALS)lastPaint.push({depth:dist(q.x,q.z)+1,run:()=>dawnDial(q)});
  if(dawnCount()===3&&!s.dawnStamp)lastPaint.push({depth:dist(DAWN.x,DAWN.z)+1,run:dawnReward});
  for(const q of signposts)lastPaint.push({depth:dist(q[0],q[1])+2,run:()=>districtSign(q)});
  for(const {x,z,id,h,shade,layer,wild} of landscape){
   if(wild&&!s.wildRoute)continue;
   if(layer==='tuft'){
    const [u,v]=screen(x,z);
    if(u>-65&&u<W+65&&v>=groundHorizon(u)&&v<H+82)lastPaint.push({depth:dist(x,z),run:()=>leafTuft(x,z,h)});
   }else lastPaint.push({depth:dist(x,z),run:()=>layer==='stone'?parvisProp(x,z,id,h):decorative(x,z,id,h,shade)});
  }
  for(const a of terrain())stone(a.a,a.b,a.c,a.d,a.h,a.kind==='step'?a.h-11:0,STAIRS.includes(a)?'echo':a.kind);
  renderFinale();
  const watch=m&&s.gate<=0?screen(m[0],m[1],m[2]):null;
  if(m)lastPaint.push({depth:dist(m[0],m[1])+1,run:()=>plazaBird(...m)});
  const run=Math.hypot(s.vx,s.vz)>25;
  lastPaint.push({depth:dist(s.fx,s.fz)+1.4,run:()=>character(s.fx,s.fz,s.fy,1-hero,s.face,s.followPace>25,!s.ground,.72,.17,watch)});
  lastPaint.push({depth:dist(s.x,s.z)+1.8,run:()=>{
   shadowAt(s.x,s.z,topAt(s.x,s.z),17);character(s.x,s.z,s.y,hero,s.face,run,!s.ground,.88,0,watch);
  }});
  lastPaint.push({depth:dist(contacts[0].x,contacts[0].z)+2,run:drawInes});
  lastPaint.push({depth:dist(contacts[1].x,contacts[1].z)+2,run:lightObject});
  lastPaint.push({depth:dist(contacts[2].x,contacts[2].z)+2,run:cardObject});
  for(const q of contacts)if(['echo','stele','glyph'].includes(q.id))lastPaint.push({depth:dist(q.x,q.z)+2,run:()=>{if(q.id==='echo')echoInlay(q);else marker(q,q.id)}});
  lastPaint.sort((a,b)=>a.depth-b.depth).forEach(v=>v.run());
  if(hiding(s.x,s.z,s.y)){
   g.save();g.globalAlpha=.76;character(s.x,s.z,s.y,hero,s.face,run,!s.ground,.88,0,watch);g.restore();
   const q=screen(s.x,s.z,s.y+94);label(...q,hero?'CLARA':'CAMILLE','#4d3e56ea');
  }
  for(const p of s.dust){const q=screen(p.x,p.z,p.h);dot(...q,p.r*clip(p.t*4,0,1)*scaleAt(p.x,p.z),'#efd5a774')}
  guideBeacon(goal);petals();jungleLife();if(s.wildRoute)clearingLight();
  drawBeam();solarEffects(show);
  finaleLabels();dawnLabels();
  plazaPuzzleClues(activeContact,goal);
  if(!['glyph','echo','stele'].includes(activeContact?.id)&&!['glyph','echo','stele'].includes(goal?.id))forestLabels(activeContact,goal);
  if(!s.aim&&!focusLabel){
   const q=near(), m=screen(MIRROR.x,MIRROR.z,MIRROR.h+67), n=contacts[0];
   if(q?.id==='reflet'||(!(s.seen&2)&&Math.hypot(s.x-MIRROR.x,s.z-MIRROR.z)<175))label(...m,q?.id==='reflet'?'B · VISER':'RÉFLECTEUR');
   if(q?.id==='ines'||(!(s.seen&1)&&Math.hypot(s.x-n.x,s.z-n.z)<160))label(...screen(n.x,n.z,n.h+92),q?.id==='ines'?'B · PARLER':'INÈS');
  }
  if(!s.aim&&s.wildRoute&&gapTo(WILD_ENTRY)<149){
   const p=screen(WILD_ENTRY.x,-520,83);
   label(...p,activeContact===WILD_ENTRY?'B · GALERIE':'RACCOURCI DE LA JUNGLE','#334939eb');
  }
  if(s.wildRoute&&!s.aim)mietteSecrets.paint("1-3",...screen(-254,-304,26));
  g.restore();portalShade();s.cx=cx;s.cz=cz;viewDrop=oldDrop;worldBleed=oldBleed;map();
 }
 $('#chichenEntry').onclick=intro;
 $('#templeBook').onclick=()=>{if(mode==='play'&&level===2&&!s.aim&&!s.duel&&!s.vault)openBoard(true)};
 $('#camera').onclick=recenter;
 return {intro,paint,tick,hud,clear,recenter,pause:pauseLevel,grace,act,cinema,jump:()=>{if(s.aim)exitAim();else s.buffer=.162},snapshot:()=>({...s,joyX,joyZ,lens}),screen};
})();
