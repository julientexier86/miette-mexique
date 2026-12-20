'use strict';
window.mietteFree=typeof location!=='undefined'&&/(?:^|[?&])libre=1(?:&|$)/.test(location.search);
const mietteSave=(()=>{
 // Keep trials in memory only. Do not even read the campaign on this route.
 if(window.mietteFree){
  const trial=new Map();
  return {getItem:k=>trial.get(k)??null,setItem:(k,v)=>trial.set(k,String(v)),removeItem:k=>trial.delete(k),snapshot:()=>Object.fromEntries(trial),sync(){}};
 }
 const session=new Map();
 const unsaved=new Set();
 function warning(show){
  const notice=document.querySelector('#saveNotice');
  if(notice)notice.hidden=!show;
 }
 // A restore can span many keys. Keep an undo record until every write has
 // succeeded so a closed tab cannot leave two campaigns mixed together.
 const undoKey='miette.restore.pending.v1';
 function campaignKeys(){
  const keys=[];
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(key?.startsWith('miette-'))keys.push(key);
  }
  return keys;
 }
 function replace(data){
  for(const key of campaignKeys())if(!Object.hasOwn(data,key))localStorage.removeItem(key);
  for(const [key,value] of Object.entries(data))localStorage.setItem(key,value);
 }
 function recoverImport(){
  const raw=localStorage.getItem(undoKey);
  if(raw===null)return;
  const previous=JSON.parse(raw);
  if(!previous||typeof previous!=='object'||Array.isArray(previous)||
    Object.entries(previous).some(([k,v])=>!k.startsWith('miette-')||typeof v!=='string'))throw Error('Invalid undo record');
  // Free the space occupied by new imports before restoring removed records.
  replace(previous);
  localStorage.removeItem(undoKey);
 }
 // Load the existing campaign, including chapters the player has not opened in this tab.
 try{
  recoverImport();
  for(const key of campaignKeys())session.set(key,localStorage.getItem(key));
 }catch{warning(true)}
 function persist(key){
  const value=session.get(key);
  if(value===null)localStorage.removeItem(key);
  else localStorage.setItem(key,value);
  unsaved.delete(key);
 }
 function write(key,value){
  session.set(key,value);
  try{persist(key)}
  catch{unsaved.add(key);warning(true)}
 }
 return {
  getItem(key){
   if(unsaved.has(key))return session.get(key);
   try{
    const value=localStorage.getItem(key);
    session.set(key,value);
    return value;
   }catch{warning(true);return session.get(key)??null}
  },
  setItem(key,value){write(key,String(value))},
  removeItem(key){write(key,null)},
  snapshot(){
   try{
    const keys=campaignKeys();
    for(const key of new Set([...session.keys(),...keys]))if(!unsaved.has(key))session.set(key,localStorage.getItem(key));
   }catch{warning(true)}
   return Object.fromEntries([...session].filter(([key,value])=>key.startsWith('miette-')&&value!==null));
  },
  restore(data){
   // Never replace a campaign whose last checkpoint is still pending.
   if(!this.sync())return false;
   try{
    const before=Object.fromEntries(campaignKeys().map(key=>[key,localStorage.getItem(key)]));
    localStorage.setItem(undoKey,JSON.stringify(before));
    replace(data);
    localStorage.removeItem(undoKey);
    return true;
   }catch{
    try{recoverImport()}catch{warning(true)}
    return false;
   }
  },
  sync(){
   try{
    recoverImport();
    for(const key of unsaved)persist(key);
    // A successful read also clears a previous read-only warning.
    localStorage.getItem('miette-chapter-one-v1');
    warning(false);return true;
   }catch{warning(true);return false}
  }
 };
})();
const gameCheckpoint={
 get(name){
  try{return JSON.parse(mietteSave.getItem('miette-reprise-v1-'+name))}
  catch{return null}
 },
 resume(name){
  const saved=this.get(name);
  if(saved!==null)this.restoreHero(name);
  return saved;
 },
 set(name,value){
  mietteSave.setItem('miette-reprise-v1-'+name,JSON.stringify(value));
  this.saveHero(name);
 },
 // Legacy missions and signals keep their own progress format.
 saveHero(name){mietteSave.setItem('miette-reprise-hero-v1-'+name,String(hero))},
 restoreHero(name){
  const character=mietteSave.getItem('miette-reprise-hero-v1-'+name);
  if(character==='0'||character==='1')hero=Number(character);
 },
 clear(name){mietteSave.removeItem('miette-reprise-v1-'+name);mietteSave.removeItem('miette-reprise-hero-v1-'+name)}
};

// The journal retains the best result and each discovery independently of a run.
const mietteAwards=(()=>{
 const key=id=>'miette-award-v1-'+id;
 const discoveryKey=id=>'miette-discovery-v1-'+id;
 function get(id){
  try{const item=JSON.parse(mietteSave.getItem(key(id)));return item&&Number.isInteger(item.medal)&&item.medal>=1&&item.medal<=3?item:{medal:0}}catch{return {medal:0}}
 }
 function earn(id,medal,value=null,metric='time'){
  const previous=get(id),next={...previous,medal:Math.max(previous.medal,medal)};
  if(Number.isFinite(value)&&value>=0&&(!Number.isFinite(previous.best)||previous.metric!==metric||(metric==='margin'?value>previous.best:value<previous.best))){next.best=value;next.metric=metric}
  if(JSON.stringify(previous)!==JSON.stringify(next))mietteSave.setItem(key(id),JSON.stringify(next));
 }
 function found(id){return mietteSave.getItem(discoveryKey(id))==='1'}
 function collect(id){if(!found(id))mietteSave.setItem(discoveryKey(id),'1')}
 function mask(prefix,value,count){for(let i=0;i<count;i++)if(value&(1<<i))collect(prefix+(i+1))}
 function zaci(state){if(state?.secret)collect('zaci-grotte');if(state?.wetStamp)collect('zaci-courant');mask('zaci-route-',Number(state?.route)||0,2)}
 function temple(state){if(state?.seen&4)collect('temple-carte');if(state?.seen&8)collect('temple-glyphes');if(state?.seen&16)collect('temple-echo');if(state?.dawnStamp)collect('temple-aube');if(state?.galleryStamp)collect('temple-galerie');if(state?.forestDone)collect('temple-jungle')}
 const templeIds=['carte','glyphes','echo','aube','galerie','jungle'];
 function templeMedal(){const count=templeIds.filter(id=>found('temple-'+id)).length;return count===6?3:count>=3?2:1}
 function cards(count=0){const old=Number(mietteSave.getItem('miette-cartes-v1'))||0;const next=Math.max(Math.min(6,Math.max(0,old)),Math.min(6,Math.max(0,count)));if(next>old)mietteSave.setItem('miette-cartes-v1',String(next));return next}
 function read(key){try{return JSON.parse(mietteSave.getItem(key))}catch{return null}}
 function migrate(){
  const roof=gameCheckpoint.get('toits');mask('anneau-',roof?.ringMask,8);mask('toit-cachet-',roof?.bit,3);
  zaci(read('miette-zaci-checkpoint-1'));temple(read('miette-chichen-missions-1'));
  mask('coba-repere-',gameCheckpoint.get('coba-pistes')?.mask,3);
  const time=Number(mietteSave.getItem('miette-best-500k-v49'));if(time>0)earn('1-1',1,time);
  const margin=Number(mietteSave.getItem('miette-bacalar-original-v1'));if(margin>0)earn('4-1',1,margin,'margin');
  if(mietteSave.getItem('miette-tulum-passe-sans-faute-v1')==='done')earn('3-2',3);
  if(read('miette-chichen-missions-1')?.done===true)earn('1-3',templeMedal());
  cards(mietteSave.getItem('miette-epilogue-v1')==='done'?6:Number(gameCheckpoint.get('epilogue'))||0);
 }
 return {get,earn,found,collect,mask,zaci,temple,templeMedal,cards,migrate};
})();
mietteAwards.migrate();
const $=s=>document.querySelector(s), canvas=$('#scene');
// Shared labels can also change outside the HUD (pause, chapter, retry).
// Compare with the live value so no invalidation cache is needed.
function hudText(selector,value){
 const node=$(selector),text=String(value);
 if(node.textContent!==text)node.textContent=text;
}
function hudFlag(selector,key,value){
 const data=$(selector).dataset,text=String(value);
 if(data[key]!==text)data[key]=text;
}
function hudMeter(value){
 const meter=$('.meter'),text=String(value);
 if(meter.getAttribute?.('aria-valuenow')!==text)meter.setAttribute('aria-valuenow',text);
}
let g=canvas.getContext('2d',{alpha:false});
const W=960,H=540, DEP=150, LANE=63;
// V77: logical coordinates and 120 Hz physics are unchanged at every render quality.
const renderProfiles=[
 {scale:2/3,fps:30,label:'Éco'}, {scale:5/6,fps:60,label:'Équilibré'}, {scale:1,fps:60,label:'HD'}
];
const renderChoices=['auto','hd','eco'];
const savedQuality=mietteSave.getItem('miette-qualite-v1');
let renderChoice=renderChoices.includes(savedQuality)?savedQuality:'auto';
let renderTier=renderChoice==='eco'?0:2, appliedTier=-1;
let renderStats={time:0,count:0,work:0,slow:0,good:0};
let debt=0;
let framePending=false, drawAt=-Infinity, hudAt=-Infinity, cinemaDelta=0;
function resetRenderStats(){renderStats={time:0,count:0,work:0,slow:0,good:0}}
function qualityLabel(){
 const button=$('#quality');if(!button)return;
 const name=renderChoice==='auto'?'Auto · '+renderProfiles[renderTier].label:renderProfiles[renderTier].label;
 button.textContent=name;button.title='Qualité graphique : '+name+' · toucher pour changer';
 button.setAttribute('aria-label',button.title);
}
function setRenderChoice(choice){
 if(!renderChoices.includes(choice))return;
 renderChoice=choice;renderTier=choice==='eco'?0:2;resetRenderStats();drawAt=-Infinity;
 mietteSave.setItem('miette-qualite-v1',choice);qualityLabel();queueFrame();
}
function applyRenderQuality(){
 if(appliedTier===renderTier)return;
 const scale=renderProfiles[renderTier].scale;
 canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 g.imageSmoothingEnabled=true;appliedTier=renderTier;
}
function sampleRender(dt,work){
 if(renderChoice!=='auto')return;
 const s=renderStats;s.time+=dt;s.count++;s.work+=work;if(dt>22)s.slow++;
 if(s.time<1800)return;
 const avg=s.work/s.count, slow=s.slow/s.count;
 if((avg>14||slow>.32)&&renderTier>0){renderTier--;s.good=0;qualityLabel()}
 else if(avg<7&&slow<.1&&renderTier<2){if(++s.good>=5){renderTier++;s.good=0;qualityLabel()}}
 else s.good=0;
 s.time=0;s.count=0;s.work=0;s.slow=0;
}
function queueFrame(){if(!framePending&&!document.hidden){framePending=true;requestAnimationFrame(frame)}}

// V78 — independent, optional field notes. None gates campaign progress.
const mietteSecrets=(()=>{
 const catalog=[
  ['1-1','Le soleil des tuiliers','Après la place aux fanions, cherche le motif doré sur le toit suivant. Freine en le traversant.',.48,'Freine'],
  ['1-2','La pierre turquoise','Arrête-toi sur la petite terrasse à l’extrême droite, près de la grotte.',1.1,'Reste immobile'],
  ['1-3','Le chant du ruisseau','Dans la jungle, quitte la galerie et explore le sentier sud avant la lanterne.',1.1,'Écoute'],
  ['2-1','Le détour des ceibas','Au chemin des racines, quitte la piste principale par le sous-bois à gauche.',1.1,'Arrête le vélo'],
  ['2-2','L’ombre du temple','Dans la clairière, remonte derrière les bornes, vers le nord-ouest.',1.1,'Observe'],
  ['2-3','Le balcon de la forêt','Sur la terrasse qui redescend après le premier repère, admire la canopée.',1.1,'Observe'],
  ['3-1','La falaise des oiseaux','Prends le chemin haut : après le ressac, saute sur le petit balcon isolé au-dessus du dernier promontoire.',1.1,'Observe'],
  ['3-2','Le haut-fond invisible','Au viseur de la lanterne, arrête le faisceau entre Large et Arche.',.9,'Stabilise le faisceau'],
  ['3-3','La vigie des voiles','Prends la passerelle surélevée avant le premier bateau.',.65,'Reste sur la passerelle'],
  ['4-1','Le miroir de la lagune','Avant la première zone de haut-fond, longe la rive au sud et ralentis.',.6,'Ralentis'],
  ['4-2','L’eau d’indigo','Dans le premier bassin, explore le coin inférieur, avant de choisir le chenal.',1,'Immobilise le kayak'],
  ['4-3','Le double renfoncement','Une fois les grilles ouvertes, réunis Clara et Camille dans les alcôves avant le registre.',.85,'Réunis les deux'],
  ['5-1','Le jardin de corail','Explore vers le fond, juste à droite de la première cloche d’air.',.85,'Ralentis'],
  ['5-2','La jetée oubliée','À la première bifurcation, rejoins le milieu du ponton supérieur avant de confirmer le signal.',.8,'Observe'],
  ['5-3','Le cachet du marchand','Dans la salle des ventes, cherche la marque à droite avec Clara, avant d’ouvrir une vitrine.',.7,'Observe avec Clara'],
  ['6-1','L’île fantôme','Dans la première passe, longe la bordure nord avant la balise Lune.',.85,'Ralentis'],
  ['6-2','Le refuge des palétuviers','Explore le côté inférieur du bassin entre les deux premiers reflets.',.85,'Ralentis'],
  ['6-3','Le prisme oublié','Dans la tour, vise le petit prisme entre les couleurs, volet fermé.',1,'Stabilise la visée']
 ].map(([id,name,clue,hold,action])=>({id:'souvenir-'+id,name,clue,hold,action}));
 const byId=new Map(catalog.map(v=>[v.id,v])),claimed=new Map();
 let active=null,progress=0,nearby=false,readyNow=false,hideTimer;
 const item=id=>byId.get('souvenir-'+id);
 function found(id){
  if(!claimed.has(id))claimed.set(id,mietteAwards.found(id));
  return claimed.get(id);
 }
 function reset(){active=null;progress=0;nearby=false;readyNow=false;const toast=$('#secretToast');if(toast)toast.hidden=true}
 function observe(id,dt,near,ready=true){
  if(mode!=='play')return;
  const v=item(id);if(!v||found(v.id))return;
  if(active!==v.id){active=v.id;progress=0}
  nearby=near;readyNow=ready;
  progress=near&&ready?Math.min(v.hold,progress+dt):0;
  if(progress<v.hold)return;
  mietteAwards.collect(v.id);claimed.set(v.id,true);
  const c=v.id.split('-')[1],set=catalog.filter(t=>t.id.startsWith('souvenir-'+c+'-'));
  const all=set.every(t=>found(t.id));
  const toast=$('#secretToast');
  if(toast){
   toast.textContent=(all?'Sceau du chapitre obtenu ! · ':'Souvenir découvert · ')+v.name;toast.hidden=false;
   if(typeof clearTimeout==="function")clearTimeout(hideTimer);hideTimer=setTimeout(()=>{toast.hidden=true},3500);
  }
  playTone(659,.22,'sine',.065);playTone(988,.28,'sine',.065,.13);
 }
 function paint(id,x,y){
  const v=item(id);if(mode!=='play'||!v||found(v.id)||!Number.isFinite(x+y)||x<12||x>W-12||y<75||y>H-25)return;
  const close=active===v.id&&nearby;
  g.save();
  const pulse=motionOff?0:Math.sin(clock*4)*2;
  g.strokeStyle='#ffde9a';g.lineWidth=1.5;g.fillStyle='#ffe3a2';
  g.beginPath();g.moveTo(x,y-8-pulse);g.lineTo(x+7,y);g.lineTo(x,y+8+pulse);g.lineTo(x-7,y);g.closePath();g.stroke();
  g.globalAlpha=.78;g.beginPath();g.arc(x,y,2.4,0,Math.PI*2);g.fill();g.globalAlpha=1;
  if(close){
   const label=readyNow?'Observe encore…':v.action;
   g.font='700 14px system-ui';g.textAlign='center';
   const wide=Math.max(102,g.measureText(label).width+18),xx=clip(x,wide/2+6,W-wide/2-6);
   box(xx-wide/2,y-35,wide,24,'#172a35eb');g.fillStyle='#ffe5af';g.fillText(label,xx,y-18);
   box(xx-wide/2,y-9,wide,3,'#574d40');box(xx-wide/2,y-9,wide*clip(progress/v.hold,0,1),3,'#ffde8a');
  }
  g.restore();
 }
 return {catalog,observe,paint,reset};
})();
const R=[
 [0,266,371,0],[344,542,344,1],[671,907,360,2],[968,1144,314,3],[1284,1501,345,0],
 [1591,1799,295,2],[1952,2204,333,1],[2302,2529,305,3],[2684,3025,338,0]
];
const A=[
 [542,606,356,3],[606,678,360,2],[1144,1283,334,1],[1799,1951,318,2],[2529,2683,321,0]
];
const CP=[{x:60,i:0},{x:731,i:2},{x:1338,i:4},{x:2020,i:6}];
const TERRACE=[644,755,267,2];
const perch={x:493,y:306,z:102};
const marketState=()=>({seen:false,depart:-1,choice:'',cut:-1,farthest:0});
const marks=[{x:718,y:TERRACE[2],secret:true},{x:1395,y:R[4][2]},{x:2194,y:R[6][2]}];
const rooms=['Les premiers toits','Au-dessus du marché','La place aux fanions','Les toits en terrasses'];
const extensions=[
 ['Les balcons',[[108,339,324,1],[124,374,297,2],[145,390,331,0],[130,409,318,3]]],
 ['La rue des arcades',[[144,408,337,2],[154,431,312,0],[166,448,291,1],[148,467,326,3]]],
 ['Le clocher',[[162,485,304,0],[177,493,281,1],[186,519,322,3],[170,539,300,2]]],
 ['Les corniches du marché',[[185,539,319,2],[202,553,304,1],[217,563,275,0],[195,671,329,3]]]
];
let nextRoof=R.at(-1)[1];
for(const [name,roofs] of extensions){
 const first=R.length;
 for(const [gap,width,height,tone] of roofs){
  const left=nextRoof+gap;R.push([left,left+width,height,tone]);nextRoof=left+width;
 }
 CP.push({x:R[first][0]+62,i:first});rooms.push(name);
 CP.push({x:R[first+2][0]+76,i:first+2});rooms.push(name);
}
const roofPrologueEnd=nextRoof;
const districts=[
 ['Les jardins suspendus',35800,'#729f8152', [0,2,2,0,3]],
 ['La rue des lanternes',36900,'#ad557253', [1,3,1,1,0]],
 ['Les ateliers des tuiliers',35100,'#c6755657', [0,0,3,0,1]],
 ['Le quartier des clochers',36400,'#7179995d', [3,0,3,2,3]],
 ['Les toits des orangers',35850,'#df9f5652', [2,0,2,3,0]],
 ['Les terrasses jumelles',37050,'#4c788a5c', [2,2,1,2,3]],
 ['Les hauts de Valladolid',37400,'#74578855', [1,2,1,3,0]],
 ['La descente vers Zací',36300,'#68899963', [2,3,1,2,0]]
];
const roofDistricts=[];
for(const [d,[name,length,sky,colors]] of districts.entries()){
 const first=R.length,start=nextRoof;
 // Each district alternates generous runways with groups of shorter terraces.
 const weights=[4.5,1.52,4.7,3.8,4.1,5.2,2.1,5.0,4.4,4.8];
 const gaps=weights.map((_,j)=>140+(j*43+d*37)%140);
 const total=weights.reduce((a,b)=>a+b),free=length-gaps.reduce((a,b)=>a+b);
 const heights=[332,298,315,285,308,335,316,291,326,301,282,312,328,296,319];
 for(let j=0;j<weights.length;j++){
  const k=(j+d*2)%weights.length,a=nextRoof+gaps[j];
  const b=j===weights.length-1?start+length:a+Math.floor(free*weights[k]/total);
  R.push([a,b,heights[(j+d)%heights.length],colors[(j*2+d)%colors.length],d+1]);
  nextRoof=b;
  if(j%3===0){CP.push({x:a+Math.min(260,Math.floor((b-a)*.30)),i:first+j});rooms.push(name);}
 }
 roofDistricts.push({name,sky,start,end:nextRoof,first,count:weights.length});
}
const roofHazards=R.map(()=>[]), roofRings=[];
function placeRoofHazard(i,x,kind){
 const half={spring:44,crates:30,rail:26,vent:30,banner:45}[kind];
 const height={spring:9,crates:39,rail:34,vent:51,banner:144}[kind];
 const item={i,x,y:R[i][2],kind,half,height};
 roofHazards[i].push(item);return item;
}
// Lay out combinations at sprint pace, leaving space to land and react between them.
const patterns=[
 ['crates','spring','rail','spring'],
 ['banner','vent','rail','spring'],
 ['rail','banner','spring','vent'],
 ['spring','rail','banner','crates']
];
for(const [d,q] of roofDistricts.entries()){
 let special=q.first;
 while(special<q.first+q.count-1&&R[special][1]-R[special][0]<3310)special++;
 const pad=placeRoofHazard(special,R[special][0]+1070,'spring');
 pad.ring=d;
 const offsets=[355,480,620,560,390,540,665,500], brakeRing=d===3||d===7;
 roofRings.push({x:pad.x+offsets[d],y:pad.y-(d===3?128:d===7?109:d>=2&&offsets[d]>=620?183:208),id:d,i:special});
 pad.brake=brakeRing;
 for(let j=0;j<q.count;j++){
  const i=q.first+j,[a,b]=R[i],w=b-a;
  const edge=w>=1660&&j!==q.count-1&&(2*j+d)%4!==2;
  const lip=b-285,pattern=patterns[(j+3*d)%patterns.length];
  let x=a+890+(71*j+53*d)%220;
  for(let n=0;x<b-880&&(!edge||x<lip-1275);n++,x+=1260+(j*73+n*53+d*61)%170){
   if(i===special&&Math.abs(x-pad.x)<1295)continue;
   let kind=pattern[n%pattern.length];
   if(kind==='spring'&&(x>b-1225||edge&&n===0))kind=j%2?'crates':'rail';
   placeRoofHazard(i,x,kind);
  }
  if(edge&&!(i===special&&lip-pad.x<1350))placeRoofHazard(i,lip,'spring');
  roofHazards[i].sort((a,b)=>a.x-b.x);
 }
}
placeRoofHazard(12,R[12][1]-100,'spring');
const ROOF_LIVES=10;
const finish=R.at(-1)[1]-172,ROOF_TARGET=500_000,ROOF_METERS=100_000;
const ROOF_START_SPEED=290,ROOF_MAX_SPEED=1450;
const roofNumber=new Intl.NumberFormat('fr-FR'),roofGoal=roofNumber.format(ROOF_TARGET);
const roofDistance=x=>clip((x-60)/(finish-60),0,1);
const roofTurbo=x=>clip((x-2300)/(finish-2300),0,1);
const roofDistrict=x=>roofDistricts.find(q=>x<q.end)||roofDistricts.at(-1);
const roofDistrictNumber=x=>x<roofPrologueEnd?0:roofDistricts.indexOf(roofDistrict(x))+1;
// Base distance is still worth 1 point per metre. The turbo bonus only counts new ground.
const roofScore=x=>Math.min(ROOF_TARGET,Math.floor(roofDistance(x)*ROOF_METERS+(ROOF_TARGET-ROOF_METERS)*roofTurbo(x)**1.56+1e-8));
const roofRamp=x=>{
 if(x<=roofPrologueEnd)return smooth((x-2300)/(roofPrologueEnd-2300));
 const q=roofDistrict(x),t=clip((x-q.start)/(q.end-q.start),0,1);
 return 1-.18*Math.sin(t*Math.PI)**2*(.64+.36*Math.cos(t*2*Math.PI+q.first)**2);
};
const rushStrength=v=>smooth((Math.abs(v)-335)/(ROOF_MAX_SPEED-335));
const rushZone=x=>roofRamp(x)>.72;
const roofTime=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
const palettes=[
 ['#df9b5b','#9e5547','#f7c37a','#ffdead','#643247'],
 ['#d3797c','#813f58','#efad97','#ffc8ae','#5e2c4c'],
 ['#65a99e','#3d6c75','#91c6ae','#c8ebc3','#2d4359'],
 ['#e9b46b','#ab744f','#f3c68a','#ffdda4','#7d4860']
];
const stripes=['#b94c55','#e39b5c','#d6bb86','#63a29b','#f2d29a','#cb6254'];
const clip=(v,a,b)=>Math.max(a,Math.min(v,b));
const rand=i=>{const x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clip(t,0,1);return t*t*(3-2*t)};
const VALLADOLID_REVEAL=1.30;
const blend=(a,b,t)=>'#'+[0,1,2].map(i=>Math.round(lerp(parseInt(a.slice(1+i*2,3+i*2),16),parseInt(b.slice(1+i*2,3+i*2),16),t)).toString(16).padStart(2,'0')).join('');
const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const shape=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const ln=(x,y,u,v,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
const now=()=>performance.now();
let level=0,hero=mietteSave.getItem('miette-personnage-v1')==='1'?1:0,mode='menu',auto=true,sound=mietteSave.getItem("audio-preference")!=="off",last=0,clock=0,cam=0,zoom=1;
let state,held={left:false,right:false,jump:false,brake:false}, keys=new Set(), pointers=new Map(), part=[];
let banner='', bannerUntil=0, motionOff=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastBump=0, prevMode='menu', frames=0, lastHUD='';
let nextWings=0,wingsUntil=0;
const newGaze=()=>({at:-1,rest:0,weight:0,yaw:0,pitch:0,side:false});
let mietteGaze=[newGaze(),newGaze()];
const actors=new Image();actors.src='./actors.webp';
let aReady=false;actors.onload=()=>{aReady=true};
if(actors.complete&&actors.naturalWidth)aReady=true;
function artAsset(file){const i=new Image();i.src='./'+file;return i}
const vistaArt=artAsset('valladolid-vista.webp'),caveArt=artAsset('zaci-vista.webp'),seriesArt=artAsset('toits-zaci-heroes.webp');
const strideArt=artAsset('course-six-poses.webp'),passArt=artAsset('course-appuis.webp'),frontRunArt=artAsset('chichen-movement.webp');
const idleArt=artAsset('turnarounds.webp'),decorArt=artAsset('chichen-flore.webp'),castArt=artAsset('chichen-personnages.webp');
const decorSizes=[[132,188],[171,153],[171,122],[171,113],[111,188],[171,84],[171,129],[171,166]];
const hasArt=i=>Boolean(i.complete&&i.naturalWidth);
function sceneProp(ix,x,y,h,seed=0,reverse=false){
 if(!hasArt(decorArt))return false;
 const [a,b]=decorSizes[ix],w=h*a/b;
 if(x+w*.6<-12||x-w*.6>W+12||y-h>H+18||y<-12)return true;
 const u=(ix%4)*176+Math.floor((176-a)/2),v=Math.floor(ix/4)*192+192-b;
 const wave=motionOff||ix===4||ix===5?0:Math.sin(clock*1.4+seed)*.024;
 g.save();g.translate(x,y);g.rotate(wave);if(reverse)g.scale(-1,1);
 g.imageSmoothingEnabled=true;g.drawImage(decorArt,u,v,a,b,-w*.5,-h,w,h);g.restore();return true;
}
// Phase is driven by actual metres on the ground, not by elapsed time or held input.
function stepPhase(phase,travel){return (phase+Math.abs(travel)/35)%2048}
function runningPose(px,py,id,face,view,phase,size){
 const stride=(phase%2+2)%2, key=Math.floor(stride*3)%6;
 const half=key<3?0:1, sub=key%3;
 let art,frame,mirror;
 if(view==='side'){
  if(!hasArt(strideArt))return false;
  art=strideArt;frame=key;mirror=face;
 }else{
  if(!hasArt(frontRunArt))return false;
  const front=view==='front',base=front?0:2;
  art=sub===2&&hasArt(passArt)?passArt:frontRunArt;
  frame=base+half;mirror=view==='rear'?face:1;
 }
 const scale=size*(id?.87:1), dip=motionOff?0:sub===1?.036:0;
 const sway=motionOff?0:Math.sin(stride*Math.PI)*.018;
 const w=111*scale*(1+dip*.30),h=119*scale*(1-dip);
 // All poses share a planted ground line. Compression affects the torso, not the planted foot.
 g.save();g.translate(px,py);g.scale(mirror,1);g.rotate(sway);
 g.imageSmoothingEnabled=true;g.drawImage(art,frame*112,id*128,112,128,-w*.5,-h,w,h);g.restore();return true;
}
const jumpSideArt=artAsset('saut-profil.webp'),jumpDepthArt=artAsset('saut-face-dos.webp');
const terrainArt=artAsset('appuis-terrain.webp'),TERRAIN_CELL=144;
// Render-only jump state. The collision step still takes off on the input frame.
const makeJumpFX=()=>({age:9,impact:0,land:0,total:.16,driven:false,wide:false});
function advanceJumpFX(fx,dt){fx.age+=dt;fx.land=Math.max(0,fx.land-dt)}
function startJumpFX(fx,pace){
 fx.age=0;fx.land=0;fx.driven=pace>115;fx.wide=false;
}
function landJumpFX(fx,incoming){
 // A long leap or a fast drop needs a wider brace; ordinary hops keep their old landing.
 fx.wide=incoming>=555||(incoming>=353&&fx.age>=.635&&fx.age<1.6);
 fx.age=9;fx.impact=clip(incoming/525,.18,1);
 fx.total=.116+fx.impact*.081+(fx.wide?.058:0);fx.land=fx.total;
}
function jumpKey(fx,air,vertical){
 if(!air)return fx.land>0?4:-1;
 if(fx.age<.041)return 0;
 if(fx.age<(fx.driven?.137:.114)&&vertical>90)return 1;
 return vertical> -107?2:3;
}
function jumpPose(px,py,id,face,view,fx,air,vertical,size){
 if(!fx)return false;
 const frame=jumpKey(fx,air,vertical);if(frame<0)return false;
 if(frame===4&&fx.wide&&fx.land>.040){
  const progress=1-fx.land/fx.total;
  const col=view==='side'?1:view==='front'?2:3;
  const flip=view==='side'||view==='rear'?face:1;
  const dip=motionOff?0:.065*(1-smooth(progress/.69))*fx.impact;
  const widen=motionOff?0:.025*(1-progress);
  if(terrainPose(px,py,id,col,flip,size,1+widen,1-dip))return true;
 }
 const depth=view!=='side'&&hasArt(jumpDepthArt),sheet=depth?jumpDepthArt:jumpSideArt;
 if(!hasArt(sheet))return false;
 const col=depth?(frame===4?3:frame===3?2:frame):frame;
 const row=depth?id*2+(view==='front'?0:1):id;
 const scale=size*(id?.87:1),mirror=depth?(view==='rear'?face:1):face;
 const t=frame===4?1-fx.land/fx.total:0;
 const regain=frame===4?Math.sin(t*Math.PI*.5)*.11:0;
 const squash=frame===4?(1-t)*fx.impact*.036:0;
 const tiptoe=depth&&frame===3?.055:0;
 const w=112*scale*(1+squash*.7),h=119*scale*(1+regain-squash+tiptoe);
 const launch=frame===0?Math.min(11,Math.max(0,vertical)*fx.age*.58):0;
 g.save();g.translate(px,py+launch*scale);g.scale(mirror,1);
 if(!motionOff)g.rotate(frame===1?-.036:frame===3?.026:0);
 g.imageSmoothingEnabled=true;g.drawImage(sheet,col*112,row*128,112,128,-w*.5,-h,w,h);g.restore();return true;
}
function terrainPose(px,py,id,col,flip,size,width=1,height=1){
 if(!hasArt(terrainArt))return false;
 const k=size*(id?.87:1),w=TERRAIN_CELL*k*width,h=119*k*height;
 g.save();g.translate(px,py);g.scale(flip,1);
 g.imageSmoothingEnabled=true;
 g.drawImage(terrainArt,col*TERRAIN_CELL,id*128,TERRAIN_CELL,128,-w*.5,-h,w,h);
 g.restore();return true;
}
const makeSkidFX=()=>({left:0,span:.24,dir:1,strength:0,tile:null});
function tileSkid(u,target,dt){
 const fx=u.skid;
 fx.left=Math.max(0,fx.left-dt);
 const tile=u.floor?.[0],along=Math.sign(u.vx),pace=Math.abs(u.vx);
 if(!u.grounded||u.floor?.[1]||!tile||u.buffer>0){
  fx.left=0;return;
 }
 if(fx.left>0||pace<157||pace-target*along<122||target*along>133)return;
 fx.tile=tile;fx.strength=smooth((pace-131)/147);
 fx.span=.19+.095*fx.strength;fx.left=fx.span;fx.dir=along;
}
function skidPose(px,py,id,size,fx){
 if(!fx||fx.left<=0)return false;
 const t=1-fx.left/fx.span;
 // The heel stays pinned to the same ground line as all the other poses.
 const soften=(1-t)*fx.strength*(motionOff?0:.058);
 return terrainPose(px,py,id,0,fx.dir,size,1+soften,1-soften*.38);
}
function tileScrape(u){
 const fx=u.skid,tile=fx.tile;
 if(motionOff||!u.grounded||!tile||tile!==u.floor[0]||fx.left<=0)return;
 const t=1-fx.left/fx.span,a=(1-t)*(.53+.33*fx.strength);
 g.save();g.globalAlpha=a;
 for(let i=0;i<3;i++){
  const start=clip(u.x-fx.dir*(9+i*3),tile[0],tile[1]);
  const end=clip(start-fx.dir*(10+25*fx.strength+i*4),tile[0],tile[1]);
  const z=LANE-9+i*8;
  ln(...P(start,u.y-.6,z),...P(end,u.y-.6,z-1),i===1?'#e4ad85':'#ffe6b3',i===1?2:1.35);
 }
 for(let i=0;i<5;i++){
  const x=u.x-fx.dir*(12+i*4+t*(13+i*5));
  if(x>=tile[0]&&x<=tile[1]){
   const [px,py]=P(x,u.y-t*(13+i*3),LANE+3+(i%3)*6);
   dot(px,py,(1.8+i%3*.65)*(1-t*.54),i%2?'#eabc8b':'#f9d5a5');
  }
 }
 g.restore();
}
// The collar anchors the detached head. Legs and shoulders keep the original idle frame.
const necks=[[[56,43],[55,43],[56,43]],[[56,44],[57,44],[56,44]]];
function gazeFor(id,resting,target,px,py,size){
 const a=mietteGaze[id],elapsed=a.at<0?1/60:clip(clock-a.at,0,.052);
 a.at=clock;
 if(!resting||mode!=='play'){
  a.rest=0;a.weight=0;a.yaw=0;a.pitch=0;a.side=false;return null;
 }
 a.rest+=elapsed;
 const h=119*size*(id?.87:1), eyes=py-h*.77;
 const dx=target?target[0]-px:0,dy=target?target[1]-eyes:0;
 const visible=target&&target[0]>-30&&target[0]<W+30&&target[1]>-16&&target[1]<H+20&&Math.hypot(dx,dy)<h*5.7;
 const ready=visible&&a.rest>.12;
 const f=1-Math.exp(-elapsed*(motionOff?22:13));
 a.weight=lerp(a.weight,ready?1:0,f);
 a.yaw=lerp(a.yaw,ready?clip(dx/Math.max(112,h*1.78),-1,1):0,f);
 a.pitch=lerp(a.pitch,ready?clip(Math.atan2(dy,Math.max(57,Math.abs(dx))),-.85,.85):0,f);
 // Hysteresis keeps feathers passing the centre from flipping a full head turn every frame.
 a.side=Math.abs(a.yaw)>(a.side?.31:.47);
 return a.weight>.10?a:null;
}
// Local coordinates in the 112 × 128 turnaround frames, before head rotation.
function expression(id,focus,t){
 const eyes=id?[52,64]:[53,62],y=id?24:28;
 const blink=!motionOff&&(t+.56+id*1.63)%(id?3.7:4.3)<.115;
 const smile=focus.mood==='joy'||focus.mood==='photo',surprise=focus.mood==='surprise';
 const skin=id?'#ffac72':'#f9a769',ink='#582938';
 if(blink||focus.mood==='joy'){
  for(const x of eyes){
   box(x-3.5,y-3,7,6,skin);
   const lift=smile?-1.4:1;
   ln(x-3,y,x,y+lift,ink,1.4);ln(x,y+lift,x+3,y,ink,1.4);
  }
 }
 if(!focus.mood)return;
 const m=id?33:35;
 const intent=focus.mood==='focus',worried=focus.mood==='worried',tired=focus.mood==='tired';
 if(intent||worried||surprise||tired){
  for(const [i,x] of eyes.entries()){
   const d=i?-1:1;
   const brow=y-(surprise?7:5);
   ln(x-3*d,brow,x+2.5*d,brow+(intent?2:-2),ink,1.5);
   if(tired)ln(x-2,y-1,x+2,y,ink,1.5);
  }
  if(!surprise){
   box(52,m-2,12,5,skin);
   if(tired)dot(58,m,1.9,ink);
   else{
    const curve=worried?-1.9:.65;
    ln(54,m,58,m+curve,ink,1.5);ln(58,m+curve,62,m,ink,1.5);
   }
   return;
  }
 }
 box(52,m-2,12,5,skin);
 if(surprise){
  dot(58,m,2.7,ink);box(57,m+1,2,1,'#ff8380');
 }else{
  const open=smile?3:1.2+1.6*Math.sin(13*t)**2;
  shape([[53,m-1],[63,m-1],[60,m+open],[56,m+open]],ink);
  box(55,m-1,6,1.2,'#fff2d6');
  if(smile)for(const x of [50,66])box(x-1.6,m-3,3.2,1.6,'#ed795d');
 }
}
// Rotate the upper arm and forearm separately, keeping the sleeve at the shoulder.
function greetingArm(id,amount,t,wave){
 const a=1.27-amount*(wave?1.04:id?.58:.32);
 const b=1.32-amount*(wave?2.54+.21*Math.sin(t*14):id?1.04:.67);
 const ex=67+15*Math.cos(a),ey=50+15*Math.sin(a);
 const hx=ex+16*Math.cos(b),hy=ey+16*Math.sin(b);
 g.lineCap='round';
 for(const [color,width] of [['#8f4637',8],['#ffac70',6]]){
  ln(67,50,ex,ey,color,width);ln(ex,ey,hx,hy,color,width);
 }
 ln(66,49,67+8*Math.cos(a),50+8*Math.sin(a),id?'#f8bc29':'#332d5c',10);
 dot(hx,hy,4.7,'#ad543c');dot(hx,hy-.7,4.1,'#ffb979');
 if(wave&&amount>.58){
  for(let i=0;i<3;i++)ln(hx-2+i*2,hy-2,hx-3+i*2.7,hy-6+i%2,'#ffb979',1.9);
  ln(hx-2,hy-2,hx-5,hy-3,'#ffb979',2.4);
 }else if(!wave){
  ln(hx,hy,hx+6,hy-1,'#ffb979',3);
  ln(hx+1,hy-1,hx+3,hy-4,'#ffb979',2.4);
 }
}
// The two wrists share one contact point in screen space. Solve each elbow
// in the local coordinates of its own sprite so the shorter arm stays bent.
function meetPalm(id,reach,tx,ty){
 const x=67,y=50,dx=lerp(5,tx-x,reach),dy=lerp(30,ty-y,reach);
 const d=clip(Math.hypot(dx,dy),2,30.99);
 const angle=Math.atan2(dy,dx),ux=Math.cos(angle),uy=Math.sin(angle);
 const a=(15*15-16*16+d*d)/(2*d),b=Math.sqrt(Math.max(0,225-a*a));
 const ex=x+a*ux-b*uy,ey=y+a*uy+b*ux,hx=x+d*ux,hy=y+d*uy;
 g.lineCap='round';
 for(const [color,width] of [['#8f4637',8],['#ffac70',6]]){
  ln(x,y,ex,ey,color,width);ln(ex,ey,hx,hy,color,width);
 }
 ln(x,y,lerp(x,ex,.55),lerp(y,ey,.55),id?'#f8bc29':'#332d5c',10);
 dot(hx,hy,4.7,'#ad543c');dot(hx,hy-.5,4,'#ffb979');
 if(reach>.5)for(let j=-1;j<=1;j++)ln(hx+j*2,hy-2,hx+j*2.35,hy-6+j*j,'#ffb979',1.8);
}

let celebrationTime=0,resultPose='';
function duoResult(pose){
 resultPose=pose;celebrationTime=0;
 const duet=$('#duoWin');
 if(duet)duet.hidden=!pose;
}
function celebrate(){
 const panel=$('#duoWin'),ctx=panel?.getContext?.('2d');
 if(!ctx||!hasArt(idleArt))return;
 const prev=g;g=ctx;
 try{

  const retry=resultPose==='retry',salute=!retry&&[1,4,8,10].includes(level);
  const t=motionOff?(retry?1.95:1.12):celebrationTime;
  const gold='#ffe395',accent=['#ff9bb5','#83edeb','#ffce8f','#b8ec86','#ffe195','#63eccb','#a5ef99','#ffcf81','#69e7fa','#ffab85','#acb9ff','#fed199'][level];
  g.clearRect(0,0,320,294);
  const sky=g.createRadialGradient(160,139,14,160,139,149);
  sky.addColorStop(0,accent+'65');sky.addColorStop(1,accent+'00');box(0,0,320,294,sky);
  const hit=retry||salute?0:smooth((t-.36)/.56)*(1-smooth((t-1.23)/.51));
  const pop=retry||salute?0:clip((t-.92)/.75,0,1);
  const handY=119-5*Math.sin(Math.PI*hit);
  for(let id=0;id<2;id++){
   const hand=id?-1:1,delay=t-id*.12;
   const lift=retry?0:Math.sin(Math.PI*clip((delay-.61)/.72,0,1))*(id?13:8);
   const x=160-hand*(60-hit*7),y=269-lift;
   g.save();g.translate(x,269);g.scale(1,.17);dot(0,0,42-lift*.7,'#10122399');g.restore();
   const respond=smooth((delay-.36-id*.28)/.32)*(1-smooth((delay-1.6)/.48));
   const tired=retry&&id===hero&&t<1.24;
   const mood=retry?(tired?'tired':t<1.24?'worried':'focus'):
    t<.36?'surprise':t<.84?'focus':t<1.78?'joy':'photo';
   gazeIdle(x,y,id,0,hand,1.88,{
    yaw:hand*(t<1.7?.54:.16),time:t,pitch:tired?.8:t<1.7?-.18:-.53,
    hand:salute?-hand:hand,arm:retry?(id===hero?0:respond):salute?respond:hit,
    wave:salute,palm:hit?[160-hand*3,handY]:null,mood,
    nod:hand*(tired?.19:retry?.12*respond:.11*Math.sin(hit*Math.PI)+.035*Math.sin(t*3))
   });
  }
  if(pop>0&&pop<1){
   g.save();g.globalAlpha=1-pop;
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,r=13+pop*(43+12*(j%3)),dx=Math.cos(a),dy=Math.sin(a);
    ln(160+dx*r,handY+dy*r,160+dx*(r+10),handY+dy*(r+10),j%2?gold:accent,3);
   }
   g.restore();
  }
  if(hasArt(castArt)){
   const fly=smooth(t/1.1);
   g.save();g.translate(54+106*fly,40+5*Math.sin(t*5));
   g.rotate(.16*Math.sin(t*4));drawMiettePose(castArt,Math.floor(t*7)%2,52,55,-27,false);g.restore();
  }
 }finally{g=prev}
}

function gazeIdle(px,py,id,body=0,face=1,size=1,focus=null){
 if(!focus||!hasArt(idleArt))return false;
 const k=size*(id?.87:1),w=111*k,h=119*k,wx=w/112,hy=h/128;
 const t=motionOff?0:(focus.time??clock);
 const arm=body===0&&focus.arm>0?focus.arm:0;
 const [nx,ny]=necks[id][body],row=id*128, flipBody=body===1?face:1;
 const sy=ny-1, pinX=(nx-56)*wx*flipBody,pinY=(ny-128)*hy;
 const side=focus.side, sign=focus.yaw<0?-1:1;
 const head=side?1:body===2?2:0,[hx,hn]=necks[id][head];
 const turn=clip(Math.abs(focus.yaw),0,1);
 const tilt=motionOff?0:focus.pitch*(side?sign*.23:focus.yaw*.18);
 const profile=side?sign:1;
 g.save();g.translate(px,py);g.imageSmoothingEnabled=true;
 // Anchor both feet while the shoulders rise. Offset the two breathing cycles.
 if(!motionOff){const breath=Math.sin(clock*2.9+id*1.7);g.scale(1-.003*breath,1+.009*breath);g.rotate(.009*Math.sin(clock*1.7+id))}
 g.save();g.scale(flipBody,1);
 if(arm){
  // Remove only the original arm, leaving the jacket and both legs intact.
  g.beginPath();g.rect(-w/2,-h,w,h);
  const dir=focus.hand||1;
  for(const [i,[x,y]] of [[67,45],[93,45],[93,86],[72,86],[69,69],[66,63],[65,56]].entries()){
   const u=(x-56)*dir*wx,v=(y-128)*hy;
   if(i)g.lineTo(u,v);else g.moveTo(u,v);
  }
  g.closePath();g.clip('evenodd');
 }
 g.drawImage(idleArt,body*112,row+sy,112,128-sy,-w*.5,(sy-128)*hy,w,(128-sy)*hy);
 g.restore();
 if(arm){
  g.save();g.scale(wx*(focus.hand||1),hy);g.translate(-56,-128);
  if(focus.palm)meetPalm(id,arm,56+(focus.palm[0]-px)*(focus.hand||1)/wx,128+(focus.palm[1]-py)/hy);
  else greetingArm(id,arm,t,focus.wave);
  g.restore();
 }
 g.translate(pinX,pinY);g.rotate(tilt+(motionOff?0:focus.nod||0));
 g.scale(profile*(side?.94+turn*.06:1-turn*.16),1-(side?.022:.035)*Math.abs(focus.pitch));
 g.drawImage(idleArt,head*112,row,112,hn+1,-hx*wx,-hn*hy,w,(hn+1)*hy);
 if(head===0){g.scale(wx,hy);g.translate(-hx,-hn);expression(id,focus,t)}
 g.restore();return true;
}
// Seated poses use the existing heads and articulated arms. Coordinates are
// local to a seat, independent of the camera and of the collision geometry.
const paddling=(()=>{
 const frame='#412935',skin='#ffae70',wood='#ffda91',water='#d3ffff';
 const shirts=['#32355e','#ffbd27'],vests=['#2dafa3','#f57042'];
 function stroke(x,y,u,v,width,color){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function oval(x,y,w,h,color){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=color;g.fill();
 }
 function head(id,back,x,y,k,tilt){
  const art=back?idleArt:actors;
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(k,k);
  if(hasArt(art)){
   const h=id?45:43;
   g.drawImage(art,back?248:25,id*128,62,h,-31,-h,62,h);
  }else{
   dot(0,-18,18,'#733822');
   if(!back)dot(7,-14,11,skin);
  }
  g.restore();
 }
 function blade(x,y,angle,k,wet){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
  shape([[0,-3],[9,-8],[30,-7],[34,0],[30,7],[9,8],[0,3]],frame);
  shape([[1,-2],[10,-6],[29,-5],[32,0],[29,5],[10,6],[1,2]],wet?'#e87434':'#ff963f');
  stroke(5,0,27,0,2,'#ffd978');
  stroke(21,-4,21,4,3,'#fff3c9');
  g.restore();
 }
 function ripple(x,y,k){
  oval(x,y,15*k,3*k,'#afffffa8');
  oval(x,y,11*k,1.8*k,'#246677');
  dot(x+10*k,y-5*k,1.8*k,water);dot(x-6*k,y-8*k,1.3*k,water);
 }
 function crew(id,side,y,k,phase,power,brace){
  const reach=Math.cos(phase)*power,pull=Math.sin(phase)*power;
  const lean=reach*4+brace*3,wet=pull>.1&&!brace;
  g.save();g.translate(0,y);g.scale(side*k,k);
  // Both grips lie on the shaft. Its inboard end passes in front of the chest.
  const top=-20-lean,angle=.34+pull*.29+brace*.21;
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const x=6+reach*3,h=-37+lean;
  const handX=x+36*dx,handY=h+36*dy;
  const tipX=x+79*dx,tipY=h+79*dy;
  const shoulder=top-8;
  stroke(-14,shoulder,-28,shoulder+9,11,frame);
  stroke(-14,shoulder,-28,shoulder+9,8,shirts[id]);
  stroke(-28,shoulder+9,x,h,7,skin);
  stroke(x-4*dx,h-4*dy,tipX,tipY,7,frame);
  stroke(x-4*dx,h-4*dy,tipX,tipY,4.5,wood);
  blade(tipX,tipY,angle,1,wet);
  if(wet)ripple(tipX+23*dx,tipY+23*dy,1);
  oval(0,0,22,6,'#361e28aa');
  stroke(-15,-4,15,-4,11,'#23243d');
  // Shirt, life vest, webbing and reflective patches.
  const torso=lean*.55+pull*3;
  g.save();g.translate(0,-3);g.rotate(torso*.023);
  stroke(-16,shoulder+4,16,shoulder+4,15,shirts[id]);
  shape([[-18,0],[-20,shoulder+3],[-13,shoulder-4],[13,shoulder-4],[20,shoulder+3],[18,0]],frame);
  shape([[-16,-2],[-17,shoulder+4],[-11,shoulder-2],[11,shoulder-2],[17,shoulder+4],[16,-2]],vests[id]);
  stroke(-14,-5,14,-5,5,'#202a40');
  stroke(0,-10,0,shoulder+5,2,'#38274166');
  for(const a of [-1,1])stroke(11*a,shoulder+5,11*a,shoulder+11,4,'#fff4bd');
  head(id,true,0,shoulder+4,id?.82:.87,-torso*.012);
  g.restore();
  const elbowX=25+reach*5,elbowY=shoulder+16+pull*3;
  for(const [w,color] of [[11,frame],[8,skin]]){
   stroke(17,shoulder+5,elbowX,elbowY,w,color);
   stroke(elbowX,elbowY,handX,handY,w,color);
  }
  stroke(16,shoulder+4,(17+elbowX)/2,shoulder+10,12,shirts[id]);
  dot(handX,handY,5,skin);dot(handX-1,handY-2,2,'#ffdb98');
  g.restore();
 }
 function canoe(r,brace,occupied=true){
  g.save();g.lineCap='round';
  const power=motionOff||brace?0:Math.min(1,r.v/14);
  const phase=r.t*3.1+r.z*.15;
  shape([[0,-122],[-36,-74],[-57,-10],[-45,53],[0,94],[45,53],[57,-10],[36,-74]],'#522732');
  shape([[0,-117],[-34,-72],[-54,-9],[-42,49],[0,85],[42,49],[54,-9],[34,-72]],'#d9562d');
  shape([[0,-117],[-34,-72],[-54,-9],[-40,42],[0,73],[40,42],[54,-9],[34,-72]],'#ffbc38');
  shape([[0,-101],[-28,-67],[-44,-9],[-33,36],[0,59],[33,36],[44,-9],[28,-67]],'#71342b');
  shape([[0,-87],[-22,-62],[-37,-9],[-25,32],[0,51],[25,32],[37,-9],[22,-62]],'#a24b2c');
  for(const side of [-1,1]){
   stroke(31*side,-70,50*side,-10,3,'#ffe690');
   stroke(50*side,-10,38*side,37,3,'#ffe690');
   stroke(14*side,-56,19*side,30,3,'#753528');
  }
  for(const [y,w] of [[-45,34],[28,38]]){
   stroke(-w,y+3,w,y+3,10,'#482533');stroke(-w,y,w,y,7,'#e4984e');stroke(-w,y-2,w,y-2,2,wood);
  }
  crew(1-hero,1,-45,.83,phase,power,brace);
  if(occupied)crew(hero,-1,28,1,phase+.22,power,brace);
  shape([[-19,55],[0,66],[19,55],[0,77]],'#fbe5a0');
  g.restore();
 }
 // Advance the stroke by distance so a boost never jumps to a new phase.
 function advance(s,dt,vx,vy){
  if(Math.abs(vx)>10)s.paddleFace=Math.sign(vx);
  if(motionOff)return;
  const speed=Math.hypot(vx,vy);
  const previous=s.paddlePhase||0;
  s.paddlePhase=previous+dt*Math.min(11,speed*.05);
  // One contact per half-stroke. Store it in lagoon coordinates, not on the hull.
  const rings=s.strokeRings??=[];
  while(rings.length&&s.time-rings[0].t>.8)rings.shift();
  const half=Math.floor((s.paddlePhase-.96)/Math.PI);
  if(speed>35&&half>Math.floor((previous-.96)/Math.PI)){
   const side=half%2?-1:1;
   rings.push({x:s.x+(s.face||s.paddleFace||1)*(4+side*30),y:s.y+8,t:s.time,power:Math.min(1,speed/150)});
  }
  s.paddlePower=lerp(s.paddlePower||0,Math.min(1,speed/95),Math.min(1,dt*10));
 }
 function kayak(s,occupied=true){
  const x=s.x-s.camera,y=s.y;
  const power=motionOff?0:s.paddlePower||0,phase=s.paddlePhase||0;
  if(!motionOff)for(const ring of s.strokeRings||[]){
   const age=clip((s.time-ring.t)/.8,0,1),u=ring.x-s.camera;
   g.save();g.globalAlpha=(1-age)*ring.power;
   g.beginPath();g.ellipse(u,ring.y,7+age*38,2+age*10,0,0,Math.PI*2);
   g.strokeStyle=water;g.lineWidth=1.8;g.stroke();
   if(age<.36)for(let i=-1;i<=1;i++)
    dot(u+age*55*i,ring.y-age*(89-i*i*21)+225*age*age,2-age*3,water);
   g.restore();
  }
  const reach=power*Math.cos(phase),pull=power*Math.sin(phase);
  g.save();g.translate(x,y);g.scale(s.face||s.paddleFace||1,1);g.lineCap='round';
  oval(0,7,43,8,'#0a263e88');
  if(power>.15)for(const a of [-1,1])stroke(-19,7+a*3,-41-22*power,9+a*8,1.6,'#deffffad');
  g.rotate(.028*pull);
  shape([[-46,0],[-24,-10],[16,-12],[47,-6],[29,7],[-26,12]],frame);
  shape([[-44,0],[-23,-9],[16,-11],[44,-5],[28,5],[-25,10]],hero?'#ffbf43':'#fa7547');
  shape([[-39,0],[-18,-7],[17,-10],[40,-5],[22,-1],[-19,3]],hero?'#ffdf84':'#ffad6e');
  oval(-2,-4,17,6,'#502f38');
  for(const i of [19,26])stroke(i,-8,i+4,-3,1.5,'#673231');
  if(!occupied){g.restore();return;}
  const lean=reach*3;
  const ax=4+lean,ay=-14+2*power,angle=.19*(1-power)+pull*.70;
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const handX=ax+12*dx,handY=ay+12*dy;
  blade(ax-26*dx,ay-26*dy,angle+Math.PI,.48,pull<-.5);
  if(pull<-.65)ripple(ax-36*dx,ay-36*dy,.52);
  stroke(ax-27*dx,ay-27*dy,ax,ay,3,wood);
  stroke(lean,-21,handX,handY,5,skin);
  stroke(-4,-6,lean-4,-20,16,frame);
  stroke(-4,-6,lean-4,-20,13,vests[hero]);
  stroke(-10,-9,2,-9,3,'#1c2b43');
  stroke(lean,-19,lean,-15,2,'#fff4bd');
  head(hero,false,lean-4,-22,.55,.06*reach);
  shape([[-26,1],[9,-3],[26,-4],[17,3],[-18,6]],hero?'#ee9137':'#ce4931');
  stroke(-26,1,21,-4,2,'#ffe2a1');
  const gripX=ax-10*dx,gripY=ay-10*dy;
  stroke(gripX,gripY,ax+26*dx,ay+26*dy,4.6,frame);
  stroke(gripX,gripY,ax+26*dx,ay+26*dy,2.7,wood);
  blade(ax+25*dx,ay+25*dy,angle,.51,pull>.5);
  if(pull>.65)ripple(ax+34*dx,ay+34*dy,.58);
  const elbow=-13+lean;
  stroke(lean-7,-19,elbow,-12,7,shirts[hero]);
  stroke(elbow,-12,gripX,gripY,4.5,skin);
  dot(gripX,gripY,3,skin);dot(handX,handY,2.8,skin);
  g.restore();
 }
 // The cutaway uses its own clock and poses, never the timed kayak state.
 function transfer(time){
  const t=motionOff?3.5:time,arrive=smooth(t/1.1),leave=smooth((t-2.95)/1.52);
  const canoeX=235,boatY=329+(1-arrive)*175;
  const bob=motionOff?0:Math.sin(t*4)*2;
  g.save();
  // Sunlit jetty, with reflected pilings below the planks.
  for(let i=0;i<5;i++){
   const x=332+i*47;
   oval(x,379,21,5,'#c7fff780');
   stroke(x,319,x,379,13,'#523838');stroke(x-3,322,x-3,369,3,'#ac7652');
   stroke(x-7,352,x+7,352,3,wood);
  }
  shape([[310,324],[338,278],[536,278],[552,324]],'#653d37');
  for(let i=0;i<12;i++){
   const x=311+i*20,u=339+i*16.4;
   shape([[x,322],[u,280],[u+15,280],[x+18,322]],i%3?'#d1905c':'#ba7449');
   stroke(x+3,319,u+3,282,1,'#ffde87');
   dot(x+10,316,1.8,frame);
  }
  stroke(311,326,550,326,8,'#703f32');
  stroke(311,323,550,323,2,'#ffcd87');
  stroke(265,boatY-43,332,305,3,wood);
  oval(canoeX,boatY+15,75,92,'#083d5357');
  g.save();g.translate(canoeX,boatY+bob);canoe({t,z:0,v:12*(1-arrive)},false,t<1.12);g.restore();

  const kx=614+237*leave,ky=341+bob-48*leave;
  if(!motionOff&&t>=2.95){
   const age=t-2.95;
   for(let j=0;j<34;j++){
    const f=(j*.237+age*1.6)%1;
    const u=kx-58-f*(53+101*leave),v=ky+17+(j%2?1:-1)*f*31;
    stroke(u,v,u-10-f*13,v+2,1+j%4,'#a2fff5c9');
    if(age<.64){
     const q=age/.64;
     oval(614+(j%2?1:-1)*(26+q*(32+j*2)),350-4*q*(1-q)*(18+j),2,3,'#e3fffb');
    }
   }
  }
  g.save();g.translate(kx,ky);g.rotate(motionOff?0:.095*Math.sin((t-2.95)*14)*(t>=2.95?1-leave:0));g.scale(1.63,1.63);
  kayak({x:0,y:0,camera:0,paddlePower:Math.min(1,leave*6),paddlePhase:t*8},t>=2.95);
  g.restore();
  if(t>=1.12&&t<2.95){
   const out=smooth((t-1.12)/.51),walk=clip((t-1.63)/.87,0,1),into=smooth((t-2.5)/.45);
   const x=lerp(canoeX,342,out)+171*walk+95*into;
   const y=lerp(356,306,out)+30*into-34*Math.sin(Math.PI*(out+into));
   const air=t<1.63||t>=2.5;
   oval(x,air?337:309,22,5,'#34223466');
   if(air){
    const p=t<1.63?out:into;
    const fx={age:p*.5,driven:true};
    if(!jumpPose(x,y,hero,1,'side',fx,true,330-660*p,.93))
     vectorActor(x,y,hero,1,false,true,.93);
   }else if(!runningPose(x,y,hero,1,'side',walk*3.4,.93))
    vectorActor(x,y,hero,1,true,false,.93);
  }
  g.restore();
 }
 return {advance,kayak,canoe,transfer};
})();
function seriesActor(x,y,z,id,face,pace,air,landing,phase,size=1,fx=null,vertical=0,skid=null,watch=null,mirrorPass=false){
 const p=P(x,y,z),run=pace>24;
 const rest=!air&&pace<20&&landing<=.03&&!(fx?.land>0)&&!(skid?.left>0);
 const focus=mirrorPass?(rest&&mietteGaze[id].weight>.10?mietteGaze[id]:null):
  gazeFor(id,rest,watch,...p,size);
 if(jumpPose(...p,id,face,'side',fx,air,vertical,size))return;
 if(!air&&skidPose(...p,id,size,skid))return;
 if(level===0&&rest&&state.gate>0&&state.falls>0&&mode==='play'){
  const lead=id===hero;
  if(gazeIdle(...p,id,0,face,size,{yaw:lead?-.5:.5,pitch:lead?.45:0,
   mood:state.gate<.3?'focus':lead?'tired':'worried',hand:1,arm:lead?0:.85,
   nod:lead?.13*state.gate:0}))return;
 }
 if(gazeIdle(...p,id,0,face,size,focus||(rest?{yaw:0,pitch:0}:null)))return;
 if(run&&!air&&landing<=.03&&runningPose(...p,id,face,'side',phase,size))return;
 if(!hasArt(seriesArt)||!hasArt(idleArt)){actor(x,y,z,id,face,run,air,size);return}
 const k=size*(id?.87:1), s0=Math.sin(phase*Math.PI),stride=run&&!air?s0:0;
 const poseIndex=air?2:landing>.03?3:run?Math.floor(phase)%2:-1;
 const art=poseIndex<0?idleArt:seriesArt,f=poseIndex<0?0:poseIndex;
 const breath=motionOff?0:Math.sin(clock*3.1+id*.82)*.65;
 const crouch=poseIndex===3?Math.min(.18,landing*.82):0;
 const w=111*k*(1+crouch*.18),h=119*k*(1-crouch);
 g.save();g.translate(p[0],p[1]-Math.abs(stride)*2.1*k+breath);
 if(poseIndex>=0)g.scale(face,1);
 g.rotate(motionOff?0:stride*.031+(air?.046*face:0));
 g.imageSmoothingEnabled=true;g.drawImage(art,f*112,id*128,112,128,-w*.5,-h,w,h);g.restore();
}
// The map is baked into the two flight poses. Mask only its silhouette after Zací.
const miettePlanMasks=[
 [[0,113],[69,113],[72,118],[81,120],[88,125],[94,124],[98,119],[105,122],[117,122],[152,116],[152,160],[0,160]],
 [[82,91],[88,95],[95,95],[102,92],[113,88],[119,92],[122,99],[121,114],[121,133],[74,130],[65,126],[71,115],[75,106],[80,99]]
];
function drawMiettePose(art,frame,w,h,top,withMap=true){
 const x=-w*.5;
 if(!withMap){
  g.save();g.beginPath();g.rect(x,top,w,h);
  miettePlanMasks[frame].forEach(([u,v],i)=>{const a=x+w*u/152,b=top+h*v/160;if(i)g.lineTo(a,b);else g.moveTo(a,b)});
  g.closePath();g.clip('evenodd');
 }
 g.drawImage(art,frame*152,0,152,160,x,top,w,h);
 if(!withMap)g.restore();
}
function seriesCast(frame,x,y,k=1,dir=1){
 if(frame===2&&window.mietteInes?.draw(x,y,k,dir))return true;
 if(!hasArt(castArt))return false;
 const birdPose=frame<2,w=(birdPose?84:103)*k,h=(birdPose?88:109)*k;
 g.save();g.translate(x,y);g.scale(dir,1);
 g.rotate(motionOff?0:Math.sin(clock*(birdPose?5:3)+frame)*(birdPose?.031:.007));
 g.imageSmoothingEnabled=true;g.drawImage(castArt,frame*152,0,152,160,-w*.5,birdPose?-h*.52:-h,w,h);
 g.restore();return true;
}
function seriesBird(x,y,z,k=1,dir=1){
 const p=P(x,y,z);
 if(!seriesCast(motionOff?0:Math.floor(clock*9)%2,...p,k,dir))bird(x,y,z);
}
function sunMotes(warm=true){
 if(motionOff)return;
 for(let i=0;i<(renderTier===0?8:17);i++){
  const px=((i*181+clock*(8+i%4)*1.3)%1000)-20,py=(i*111+clock*(3+i%3)+Math.sin(clock+i)*9)%(H+20)-10;
  dot(px,py,.68+i%3*.45,warm?'#ffdead8f':'#a6efdb80');
 }
}
const gamepads=[...document.querySelectorAll('[data-key]')];
const roofFloors=R.map((p,i)=>[p,false,i]),awningFloors=A.map((p,i)=>[p,true,i]),terraceFloor=[TERRACE,false,-1];
const checkByRoof=new Map(CP.map((p,i)=>[p.i,i]));
const create=()=>({x:60,recordX:60,score:0,paceMark:0,stumble:0,clipped:0,bounces:0,ringMask:0,ringCount:0,padAir:false,hazardContact:null,hazardAt:-10,y:R[0][2],v:0,vx:0,grounded:true,floor:[R[0],false,0],buffer:0,coyote:0,cp:0,stamp:0,bit:0,falls:0,time:0,active:0,gate:true, fX:18,fY:R[0][2],face:1,bird:215,bY:194,aw:A.map(()=>-1),upper:false,low:false,cutUntil:0,drop:0,gait:0,gaitF:1,land:0,paceF:0,jumpFX:makeJumpFX(),sighting:0,market:marketState(),skid:makeSkidFX()});
state=create();
function P(x,y,z){return [x-cam+z*.51,y-z*.40]}
function quad(a,b,y,z,Z,c){shape([P(a,y,z),P(b,y,z),P(b,y,Z),P(a,y,Z)],c)}
function shadow(x,y,z,w=31,a=.38){
 const p=P(x,y+.9,z);g.save();g.translate(...p);g.scale(1,.32);dot(0,0,w,'rgba(49,25,48,'+a+')');g.restore()
}
// The sunset comes from above left. Cast shadows stay on the physical roof plane.
function roofCast(r,x,z,length,spread,alpha){
 const [a,b,y]=r,tip=clip(z-length*.58,2,DEP);
 const px=(v,q)=>P(clip(v,a,b),y-.32,clip(q,0,DEP));
 shape([px(x-spread*.48,z+3),px(x+spread*.63,z+6),
        px(x+length+spread*.8,tip+6),px(x+length+spread*.53,tip-3),
        px(x+length*.61-spread*.18,tip+length*.13)],
        'rgba(77,34,72,'+alpha+')');
}
function roofSun(r){
 const [a,b,y]=r,[x,Y]=P(a,y,DEP);
 const light=g.createLinearGradient(x,Y,x+Math.min(255,b-a)+55,y+32);
 light.addColorStop(0,'#ffe09960');
 light.addColorStop(.55,'#ffb96d22');
 light.addColorStop(1,'#79406152');
 quad(a,b,y,0,DEP,light);

}
function lowSun(){
 const x=506-clip(cam/2130,0,1)*513;
 const wash=g.createLinearGradient(x-105,193,x+410,456);
 wash.addColorStop(0,'#ffe69a30');
 wash.addColorStop(.36,'#ffbe7522');
 wash.addColorStop(.73,'#ffd57d00');
 wash.addColorStop(1,'#63385c17');
 box(0,0,W,H,wash);
}
function districtGrade(){
 const x=cam+360;
 if(x<roofPrologueEnd)return;
 const q=roofDistrict(x),i=roofDistricts.indexOf(q),t=smooth((x-q.start)/1400);
 const grade=g.createLinearGradient(0,0,0,H);
 grade.addColorStop(0,blend(i?roofDistricts[i-1].sky.slice(0,7):'#a890c0',q.sky.slice(0,7),t)+'50');
 grade.addColorStop(.71,'#ffffff00');
 box(0,0,W,H,grade);
}
function bg(){
 if(hasArt(vistaArt)){
  const span=1615, travel=clip(cam/2130,0,1), px=-37-travel*(span-W-65);
  g.imageSmoothingEnabled=true;g.drawImage(vistaArt,px,-14,span,H+28);
  const frost=g.createLinearGradient(0,H*.48,0,H);
  frost.addColorStop(0,'#ffd7a800');frost.addColorStop(1,'#3b2c483e');
  box(0,H*.48,W,H*.52,frost);
  districtGrade();
  const cityDepth=smooth((cam-2750)/820);
  if(cityDepth>.007){
   g.save();g.globalAlpha=cityDepth*.71;
   const shift=cam*.37, i=Math.floor((shift-125)/1420);
   for(let j=i;j<=i+1;j++)cathedral(j*1420+700-shift,353,.73);
   town();g.restore();
  }
  return;
 }
 const s=g.createLinearGradient(0,0,0,H);
 s.addColorStop(0,'#614777');s.addColorStop(.31,'#af5c8e');s.addColorStop(.57,'#ed8e81');s.addColorStop(.81,'#ffd3a0');s.addColorStop(1,'#e8ad83');g.fillStyle=s;g.fillRect(0,0,W,H);
 const sx=784-cam*.083,sy=175;
 dot(sx,sy,97,'#ffb07833');dot(sx,sy,78,'#ffc47155');dot(sx,sy,65,'#ffe29b');
 for(let i=0;i<9;i++){let d=i*6-7,j=Math.sqrt(65*65-d*d);box(sx-j,sy+d,j*2,2+i*.2,'#eeaa7353')}
 for(let i=0;i<18;i++){
  const x=((i*173-cam*.16)%1250+1250)%1250-100,y=31+rand(i+91)*201,w=60+rand(i+874)*115;
  for(let j=0;j<5;j++){const f=[.56,.86,1,.76,.53][j];box(x+(1-f)*w/2,y+j*4,w*f,4,j<2?'#f8aa9b90':'#c5749b8c')}
  box(x+19,y+23,w*.51,2,'#ef979884')
 }
 ridge(.17,315,38,'#88768f','#a8819b',2);
 ridge(.26,363,47,'#796887','#907790',12);
 cathedral(650-cam*.25,340,1);
 cathedral(1452-cam*.27,352,.83);
 ridge(.36,388,37,'#655f76','#816778',41);
 town();
}
function ridge(sp,y,h,c,l,key){
 const shift=cam*sp,left=Math.floor(shift/27);
 for(let i=left-2;i<left+41;i++){
  let a=i*27-shift,b=y-rand(i+key)*h;
  shape([[a-13,y+15],[a-9,b+14],[a-3,b+12],[a-2,b+6],[a+6,b+1],[a+17,b+1],[a+20,b+8],[a+26,b+9],[a+33,y+15],[a+33,H],[a-13,H]],c)
  if(i%2===0)box(a,b+10,18,3,l)
 }
}
function cathedral(x,y,s){
 if(x<-190||x>W+180)return;
 g.save();g.translate(x,y);g.scale(s,s);
 const f='#ad858a',d='#816c88',hi='#cfa09b';
 box(-64,-84,128,112,f);shape([[-38,-84],[0,-108],[38,-84]],hi);
 box(-9,-70,18,30,d);dot(0,-71,9,d);box(-16,-23,32,49,d);
 for(const a of [-76,50]){
  box(a,-162,30,190,f);box(a+23,-159,9,180,d);box(a-3,-166,36,6,hi);
  box(a+4,-194,22,28,f);shape([[a+4,-194],[a+11,-205],[a+20,-205],[a+26,-194]],hi);
  box(a+14,-224,3,18,hi);box(a+9,-219,13,3,hi);
  box(a+10,-191,10,19,d);box(a+5,-149,18,4,hi);box(a+9,-132,11,26,d);dot(a+14,-133,5,d)
 }
 g.restore()
}
function palm(x,y,s,c,hi){
 g.save();g.translate(x,y);g.scale(s,s);
 shape([[-7,0],[-4,-27],[7,-58],[12,-80],[20,-75],[15,-52],[9,-19],[6,0]],c);
 for(let j=0;j<6;j++)ln(-2+j*2,-j*12,6+j*2,-j*12-1,hi,2);
 for(const [a,b,d] of [[-48,-72,-23],[-36,-98,-21],[-8,-116,-17],[34,-111,-14],[73,-86,-14],[64,-61,-19],[39,-48,-16]]){
  shape([[16,-77],[(a+16)*.51,b+d],[a,b],[a*.7+5,b+5],[18,-72]],c);
  ln(16,-76,(a+16)*.48,b+d*.55,hi,1.8);
 }
 g.restore();
}
function town(){
 const shift=cam*.54, start=Math.floor(shift/93);
 for(let i=start-1;i<start+13;i++){
  const x=i*93-shift,y=352+rand(i+89)*47, w=92;
  const c=['#be8d89','#ab8196','#9b879e','#d1a285','#9ba0a3'][((i%5)+5)%5];
  box(x,y,w,180,c);box(x,y,w,3,'#e3b697');box(x,y+7,w,4,'#a07e8a');
  for(let j=13;j<80;j+=23){box(x+j,y+24,12,24,'#766478');box(x+j,y+24,12,3,'#c4a393');box(x+j+4,y+29,1,16,'#a58c95');box(x+j-2,y+50,16,2,'#d0a291')}
  if(i%4===0)palm(x+61,y+17,.73,'#69757c','#878881')
 }
}
// Background details use the render clock only. Keep the same world anchors
// across frames and do not consume the random stream of the simulation.
const scenery=(()=>{
 const time=()=>motionOff?0:clock;
 function flock(offset,y,ink){
  const t=time();
  for(let i=0;i<(renderTier?5:3);i++){
   const x=((offset+24*t-i*25)%1160+1160)%1160-90;
   const v=y+Math.abs(i-2)*9+5*Math.sin(t*.8+i);
   const wing=5*Math.sin(6*t+i*2)-2;
   ln(x-9,v+wing,x,v,ink,2);
   ln(x,v,x+8,v+wing*.8,ink,2);
  }
 }
 function vine(x,y,length,seed){
  const sway=4*Math.sin(time()*1.7+seed);
  let u=x,v=y;
  for(let i=1;i<=5;i++){
   const a=x+sway*i/5+2*Math.sin(i+seed),b=y+length*i/5;
   ln(u,v,a,b,'#224e41',2);
   const d=i%2?1:-1;
   shape([[a,b-5],[a+d*8,b-4],[a+d*11,b+6],[a+d*3,b+3]],i%2?'#80a455':'#498058');
   u=a;v=b;
  }
 }
 function glitter(x,y,width,height,ink){
  const t=time();
  for(let i=0;i<(renderTier?28:12);i++){
   const h=rand(i+132),u=x+(rand(i+73)-.5)*width*(.3+h)+Math.sin(i+t*1.6)*7;
   const w=(3+h*15)*(1+.74*Math.sin(i*18+t*2.7));
   box(u-w,y+h*height,2*w,1+h*1.5,ink);
  }
 }
 function school(offset,y,ink){
  const t=time();
  for(let i=0;i<(renderTier?8:4);i++){
   const x=((offset+t*36-117*rand(i+11))%1240+1240)%1240-100;
   const h=y+27*Math.sin(i*23)+8*Math.sin(t*1.7+i);
   const tail=x-16-3*Math.cos(t*9+i);
   shape([[x-10,h],[x,h-5],[x+11,h],[x,h+5]],ink);
   shape([[x-8,h],[tail,h-5],[tail,h+5]],ink);
   dot(x+5,h-1,1,'#ffecb6ab');
  }
 }
 function rays(x,y,length,color){
  const t=time();
  for(let i=0;i<(renderTier?5:3);i++){
   const u=x+i*78,base=u-length*.37+Math.sin(t*.55+i)*18;
   const light=g.createLinearGradient(0,y,0,y+length);
   light.addColorStop(0,color);light.addColorStop(1,'#fffada00');
   shape([[u,y],[u+12+i*2,y],[base+54,y+length],[base-20,y+length]],light);
  }
 }
 return {time,flock,vine,glitter,school,rays};
})();
function frontWindow(x,y,c,b,seed){
 const deep=['#563e55','#48394f','#4b3b50'][seed%3];
 // Arched frame, plaster highlights, inner shutters and a wrought-iron balcony.
 shape([[x-4,y+50],[x-4,y+6],[x+2,y-2],[x+13,y-8],[x+27,y-6],[x+34,y+5],[x+34,y+50]],b);
 shape([[x+2,y+48],[x+2,y+8],[x+6,y+2],[x+15,y-2],[x+24,y+1],[x+28,y+9],[x+28,y+48]],deep);
 if(seed%4===1){
  const ripple=Math.sin(scenery.time()*2+seed)*3;
  box(x+8,y+7,14,32,'#ffbc74');
  shape([[x+7,y+6],[x+15,y+6],[x+11+ripple,y+32],[x+5,y+36]],'#ffe0a2');
  shape([[x+17,y+6],[x+24,y+6],[x+24,y+34],[x+19+ripple,y+30]],'#ffda96');
 }
 box(x+3,y+10,7,30,c);box(x+20,y+10,7,30,c);
 for(let j=0;j<7;j++){
  box(x+4,y+12+j*4,5,1,'#ffc99778');box(x+20,y+12+j*4,5,1,'#ffc99771');
 }
 box(x+12,y+11,1.3,36,'#c69783');box(x+18,y+11,1.1,36,'#94707a');box(x+12,y+19,7,1,'#c39381');
 box(x-6,y+44,44,3,'#493747');box(x-5,y+49,42,3,b);
 for(let j=0;j<5;j++)box(x+j*7,y+39,1.2,12,'#423342');
 if(seed%3===0){box(x-2,y+45,35,6,'#83414f');for(let i=0;i<6;i++){dot(x+1+i*6,y+42-(i%2)*2,4,'#567949');if(i%2===0)dot(x+2+i*6,y+39,3,'#ff836e')}}
}
// Recessed arcades alternate with shuttered windows. Keep the cornice clear.
function arcade(x,y,trim,seed){
 const awnings=['#a03f54','#236e76','#bd6337'];
 const cloth=awnings[seed%3];
 box(x-3,y+1,60,103,'#542c423d');
 box(x-3,y,60,4,trim);
 g.beginPath();g.moveTo(x,y+94);g.lineTo(x,y+36);
 g.arc(x+26,y+36,26,Math.PI,2*Math.PI);g.lineTo(x+52,y+94);
 g.fillStyle='#452e42';g.fill();
 g.lineWidth=4;g.strokeStyle=trim;g.stroke();
 box(x+5,y+47,42,45,'#68404b');
 for(let i=0;i<6;i++)box(x+7+i*7,y+49,5,39,i%2?'#864b46':'#995748');
 for(const u of [x-5,x+47]){box(u,y+34,10,5,trim);box(u,y+86,10,8,trim)}
 dot(x+26,y+26,6,'#ffb35e');dot(x+26,y+26,3,'#ffebae');
 if(seed%2){
  for(let i=0;i<6;i++){
   const u=x+9*i;
   const hem=j=>y+51+2*Math.sin(scenery.time()*3+seed+j*.6);
   shape([[u,y+39],[u+9,y+39],[u+5,hem(i+1)],[u-4,hem(i)]],i%2?cloth:'#f4cc91');
   dot(u+.5,hem(i+.5),4.5,i%2?cloth:'#f4cc91');
  }
 }
}
function roof(r,i){
 const [a,b,y,n]=r,[wall,dark,roof,lit,shade]=palettes[n];
 if(b-cam<-170||a-cam>W+180)return;
 const x=a-cam,w=b-a;
 const visA=Math.max(0,-x-220),visB=Math.min(w,W+240-x);
 const from=step=>Math.max(0,Math.floor(visA/step)-1)*step;
 const fac=g.createLinearGradient(x,y,x+w,H+3);
 fac.addColorStop(0,lit);fac.addColorStop(.24,wall);fac.addColorStop(1,dark);
 shape([P(b,y,0),P(b,y,DEP),P(b,H+60,DEP),P(b,H+60,0)],dark);
 box(x,y,w,Math.max(1,H-y+60),fac);
 box(x,y+3,w,10,'#753b4d7a');box(x,y+3,w,4,lit);box(x,y+14,w,2,'#6742537a');
 for(let line=0;line<9;line++){
  const Y=y+21+line*15;
  if(Y>H+6)continue;
  for(let block=from(29)/29;block<Math.ceil(visB/29);block++){
   const k=i*91+line*7+block,X=x+block*29+(line%2)*8,y0=Y+rand(k+5)*3;
   if(X>x+w-7)continue;
   if((block+line)%3===0)box(X,y0,12+rand(k)*8,1.4,'#7c45583d');
   if(rand(k+12)>.62)box(X+4,y0-7,1+rand(k+9)*9,1,'#ffdfaa68');
  }
 }
 const portico=i%5===1||i%5===4;
 const spacing=portico?69:57;
 for(let j=17+from(spacing);j<visB&&j+(portico?57:35)<w;j+=spacing){
  const seed=i+Math.floor(j/spacing);
  const u=x+j;
  if(portico)arcade(u,y+27,lit,seed);
  else if(w>360&&seed%6===2&&j+57<w)arcade(u-8,y+27,lit,seed+1);
  else{
   frontWindow(u,y+35,dark,lit,seed);
   if(w>360&&seed%6===5)scenery.vine(u+22,y+82,56,seed);
  }
  if(w>360&&seed%6===0){
   box(u-14,y+16,7,190,dark);box(u-14,y+16,2,190,lit);
   box(u-18,y+20,15,7,lit);box(u-18,y+28,15,3,dark);
  }
 }
 quad(a,b,y,0,DEP,roof);
 for(let z=8;z<DEP;z+=12)for(let j=from(24);j<visB;j+=24){
  const aa=a+j,bb=Math.min(aa+24,b),seed=rand(i*99+j/24+z*13),t=z+12;
  if(seed>.72||seed<.24)quad(aa,bb,y,z,t,seed>.72?'#ffe6b053':'#823f5239');
  ln(...P(aa,y,t),...P(bb,y,t),'#89514d65',.86);
  ln(...P(aa,y,z),...P(aa,y,t),'#87515358',.85);
  if(seed>.52)ln(...P(aa+2,y,z+1),...P(Math.min(aa+8,bb),y,z+1),'#ffe5ae88',.78);
 }
 roofSun(r);
 const castX=i%2===0?b-32:a+33;
 roofCast(r,castX,DEP-26,i%3===1?101:46,i%3===1?15:10,.30);
 quad(a,b,y,0,4,lit);
 ln(...P(a+1,y,1),...P(b-2,y,1),'#fff1c78f',1.25);
 const h=12;
 shape([P(a,y,DEP-12),P(b,y,DEP-12),P(b,y-h,DEP-12),P(a,y-h,DEP-12)],wall);
 quad(a,b,y-h,DEP-12,DEP,lit);
 ln(...P(a,y-h+5,DEP-12),...P(b,y-h+5,DEP-12),shade,1);
 for(let j=11+from(25);j<visB&&j<w-8;j+=25)ln(...P(a+j,y-h+1,DEP-12),...P(a+j,y-h+11,DEP-12),'#9162756b',.84);
 const plant=P(i%2===0?b-32:a+33,y-1,DEP-26);
 if(i%3===1){
  if(!sceneProp(0,...plant,124,i,i%2===0))palm(...plant,.76,'#487561','#70a875');
 }else{
  shape([[plant[0]-13,plant[1]-21],[plant[0]+13,plant[1]-21],[plant[0]+9,plant[1]],[plant[0]-9,plant[1]]],'#a85d55');
  box(plant[0]-15,plant[1]-22,30,4,'#e3a081');
  if(!sceneProp(i%3===2?2:3,plant[0],plant[1]-15,28,i))dot(plant[0],plant[1]-27,10,'#73965c');
 }
}
function sag(d,t){return Math.sin(d*Math.PI)*t}
function awning(r,i){
 const [a,b,y,n]=r;
 if(b-cam<-170||a-cam>W+180)return;
 const age=i<2?0:state.aw[i],broken=age>.56,fall=broken?((age-.56)**2)*630:0;
 if(fall>H)return;
 const s=6+Math.max(0,age)*13;
 for(let j=0;j<12;j++){
  const d=j/12,e=(j+1)/12, x=lerp(a,b,d),X=lerp(a,b,e),v=y+sag(d,s)+fall,u=y+sag(e,s)+fall;
  shape([P(x,v,20),P(X,u,20),P(X,u+5,137),P(x,v+5,137)],stripes[(j+n)%stripes.length]);
  shape([P(x,v,20),P(X,u,20),P(X,u+9,16),P(x,v+9,16)],j%3===0?'#ab5359':'#e48c65');
  ln(...P(x,v+4,25),...P(x,v+7,130),'#5f36577a',1);
  ln(...P(x+1,v+2,29),...P(X-1,u+2,29),'#ffdfba8a',1.25);
  for(let k=42;k<128;k+=21)ln(...P(x+1,v+3,k),...P(X-1,u+3,k+1),'#ffffc137',.84);
 }
 if(!broken){ln(...P(a,y+4,21),...P(a,y+9,138),'#65334b',3);ln(...P(b,y+4,21),...P(b,y+9,138),'#65334b',3)}
}
function pennants(a,b,base){
 for(let j=0;j<12;j++){
  const t=j/12,k=(j+1)/12, x=lerp(a,b,t),z=lerp(a,b,k),y=base+sag(t,28),Y=base+sag(k,28);
  ln(...P(x,y,136),...P(z,Y,136),'#6b4452',1.8);
  shape([P(x+3,y,136),P(z-2,Y,136),P(x+9,y+13,135)],stripes[j%6])
 }
}
function post(ind){
 const c=CP[ind], y=R[c.i][2],p=P(c.x,y,DEP-36), m=ind<=state.cp;
 shadow(c.x,y,DEP-36,10,.37);ln(p[0],p[1],p[0],p[1]-48,'#713c50',3);dot(p[0],p[1]-50,3,'#ffeea0');
 shape([[p[0]+1,p[1]-49],[p[0]+29,p[1]-45],[p[0]+20,p[1]-38],[p[0]+26,p[1]-33],[p[0]+1,p[1]-38]],m?'#70c9a8':'#f9c978');
}
function postcard(x,y,z,kind=0){
 const p=P(x,y,z), c=kind?'#fff5b4':'#ffcd75';
 g.save();g.translate(...p);g.rotate(-.16+Math.sin(clock*5)*.11);dot(0,0,21,'#ffd07536');box(-12,-9,24,17,'#7b415b');box(-11,-9,22,15,'#fff0ce');
 for(let i=0;i<6;i++)box(-10+i*3,-8,2,1,i%2?'#bd5f76':'#68a8a2');
 box(3,-6,5,5,'#e28666');box(-8,-3,6,1,c);box(-8,0,8,1,'#be9d8b');box(2,2,6,1,'#be9d8b');g.restore()
}
function bird(x,y,z,withMap=true){
 const p=P(x,y,z), f=motionOff?3:Math.sin(clock*19)*15;
 g.save();g.translate(...p);g.scale(1.09,1.09);
 shape([[-9,-5],[-19,-19+f],[-34,-25+f],[-27,-10+f],[-37,-12+f],[-24,2],[-9,9]],'#29253b');
 shape([[-13,-4],[-22,-15+f],[-30,-20+f],[-25,-8+f],[-15,5]],'#dae0ca');
 shape([[-23,4],[-39,3],[-32,7],[-42,12],[-20,13],[-9,10]],'#33283e');
 shape([[-21,3],[-11,-6],[5,-7],[12,-12],[21,-8],[22,-2],[14,5],[2,11],[-16,10]],'#2a273c');
 shape([[-15,6],[-8,2],[7,1],[14,4],[2,10],[-12,10]],'#ffe0bb');
 shape([[17,-7],[30,-5],[21,0]],'#f7b564');dot(15,-7,4,'#df9b49');dot(16,-7,2,'#fff2a3');
 ln(-1,7,0,15,'#f5bc67',2);ln(4,8,7,14,'#f5bc67',2);
 if(withMap){shape([[-7,15],[11,12],[13,24],[-6,27]],'#eed2a1');ln(-4,18,7,16,'#a65965',1);dot(8,21,2,'#5d9c97')}
 g.restore()
}
function vectorActor(px,py,id,face,run,jump,size){
 const Hc=id?'#88604a':'#503947',body=id?'#f8c84f':'#373e66';
 g.save();g.translate(px,py);g.scale(face*size,size);
 const f=jump?6:run?Math.sin(clock*21+id)*12:0;
 shape([[-12,-36],[12,-36],[8+f,-6],[4+f,0],[-4+f,-2],[-5+f,-23],[-8-f,-1],[-15-f,-1]],'#4e6689');
 box(-16-f,-4,12,4,'#fff1c8');box(f,-4,14,4,'#e9ba8a');
 shape([[-16,-59],[7,-64],[17,-53],[12,-38],[-13,-35]],body);
 if(!id)box(-15,-41,28,6,'#73ada7');
 shape([[7,-57],[14,-58],[22,-46],[27,-51],[32,-45],[21,-37],[13,-43]],'#e4a77d');
 shape([[-14,-89],[6,-92],[19,-83],[18,-62],[8,-56],[-10,-60]],Hc);
 shape([[-7,-81],[11,-82],[17,-76],[21,-71],[17,-68],[16,-62],[5,-58],[-5,-64]],'#efb589');
 if(id){shape([[-14,-89],[-5,-89],[-8,-61],[-4,-54],[-16,-54],[-18,-71]],Hc);ln(-13,-80,-14,-56,'#ac7758',2)}
 else{for(const [x,y,r] of [[-12,-85,7],[-7,-93,8],[4,-94,8],[12,-92,7],[16,-85,6],[1,-86,7]]){dot(x,y,r,Hc);dot(x-2,y-2,r*.46,'#825548')}}
 box(12,-77,3,4,'#352844');box(11,-64,6,2,'#fff0cc');g.restore();
}
// Small side-view characters share the six running poses with the rooftops.
// Measure actual travel after clipping so feet stop at a barrier, even with a held key.
function trackStride(s,id,dt,dx,dy=0){
 const steps=s.steps??=[];
 const step=steps[id]??={face:1,phase:0};
 if(Math.abs(dx)>dt*10)step.face=Math.sign(dx);
 const distance=Math.hypot(dx,dy);
 step.moving=distance>dt*22;
 if(step.moving)step.phase=stepPhase(step.phase,distance);
}
// A moving teammate keeps the running pose. At rest the two lanes exchange
// a signal, then the helper points at the other player until the assist ends.
function relayActor(s,i,y,id,help=false,urgent=false){
 const age=s.time-(s.relayAt??-10),active=i===s.active;
 const resting=!active||!s.steps?.[id]?.moving;
 const hand=s.x[1-i]<s.x[i]?-1:1;
 if(resting&&(help||urgent||s.time<(s.cheerUntil||0))){
  const joy=s.time<(s.cheerUntil||0);
  const mood=joy?'joy':urgent?'worried':'focus';
  if(gazeIdle(...P(s.x[i],y,0),id,0,hand,.69,{
   yaw:hand*.5,pitch:i?-.56:.55,arm:active&&!joy?0:1,hand,wave:joy||urgent,
   mood,time:s.time,nod:motionOff?0:.065*Math.sin(s.time*(urgent?11:5))
  }))return;
 }
 if(!motionOff&&age<1.25&&resting){
  const beat=age-(active?.32:0);
  const cue=smooth(beat/.22)*(1-smooth((beat-.5)/.35));

  if(cue>0&&gazeIdle(...P(s.x[i],y,0),id,0,hand,.69,{
   yaw:hand*.45,pitch:i?-.65:.65,arm:cue,hand,wave:true,nod:.11*cue*hand,mood:'joy'
  }))return;
 }
 if(!active&&gazeIdle(...P(s.x[i],y,0),id,0,hand,.69,{
  yaw:.76*hand,side:Math.abs(s.x[1-i]-s.x[i])>70,pitch:i?-.85:.85,time:s.time
 }))return;
 walkingActor(s,s.x[i],y,id,.69,active);
}
function walkingActor(s,x,y,id,size,active=true,air=false){
 const step=s.steps?.[id],face=step?.face||1;
 const moving=active&&step?.moving;
 if(moving&&!air&&runningPose(...P(x,y,0),id,face,'side',step.phase,size))return;
 actor(x,y,0,id,face,moving,air,size);
}
function actor(x,y,z,id,face,run,jump,size=1){
 const p=P(x,y,z), f=jump?1:run?1+Math.floor(clock*9)%2:0, bounce=run&&!jump?Math.sin(clock*18)*1.8:0;
 if(!aReady){vectorActor(...p,id,face,run,jump,size*.92);return}
 const scale=size*(id?.87:1),w=111*scale,h=119*scale;
 g.save();g.translate(p[0],p[1]+bounce);g.scale(face,1);g.imageSmoothingEnabled=false;
 g.drawImage(actors,f*112,id*128,112,128,-w*.5,-h,w,h);g.restore()
}
function burst(x,y,c,n=13){if(motionOff)return;for(let i=0;i<n;i++)part.push({x,y,vx:(rand(clock+i*13)-.5)*144,vy:-32-rand(clock+i+4)*116,life:.36+rand(i+91)*.18,c})}
function terrace(){
 const [a,b,y]=TERRACE,d=128,z=29;
 if(b-cam<-165||a-cam>W+165)return;
 const at=(x,Y,q)=>P(x,Y,q);
 // Thin projecting deck and supports behind the running lane.
 for(const x of [a+27,b-14]){shape([at(x,y+9,105),at(x+10,y+9,105),at(x+10,360,105),at(x,360,105)],'#84495e');ln(...at(x+2,y+11,105),...at(x+2,350,105),'#b77674',2)}
 shape([at(a,y,z),at(b,y,z),at(b,y+22,z),at(a,y+22,z)],'#974d66');
 shape([at(b,y,z),at(b,y,d),at(b,y+22,d),at(b,y+22,z)],'#693f60');
 quad(a,b,y,z,d,'#9cc7aa');
 for(let q=z+8;q<d;q+=10){ln(...at(a,y,q),...at(b,y,q),'#549a90',1);
  for(let x=a+10+(q%3)*5;x<b;x+=18)ln(...at(x,y,q),...at(x,y,Math.min(d,q+8)),'#6e9c90',1)}
 quad(a,b,y,z,z+4,'#ffe7a7');
 ln(...at(a,y+5,z),...at(b,y+5,z),'#e7ae84',3);
 for(let x=a+8;x<b-5;x+=21){ln(...at(x,y,d),...at(x,y-17,d),'#624456',3)}
 ln(...at(a+8,y-17,d),...at(b-15,y-17,d),'#f4cd9d',3);
 const [x0,y0]=at(a+16,y,d-10);
 box(x0-8,y0-7,16,7,'#c17d75');dot(x0,y0-11,6,'#578460');dot(x0-5,y0-13,3,'#ec77a3');dot(x0+4,y0-17,3,'#f195aa');
}
function marketTag(x,y,label,sub,c,tipX,tipY){
 g.save();g.font='800 16px system-ui, sans-serif';g.textBaseline='middle';
 const a=g.measureText(label).width;
 g.font='650 13px system-ui, sans-serif';
 const w=Math.max(a,g.measureText(sub).width)+19;
 ln(tipX,tipY,x+12,y+43,c,1.4);dot(tipX,tipY,3.8,c);
 box(x,y,w,43,'#322336f2'); box(x,y,3,43,c);
 g.fillStyle=c;g.font='800 16px system-ui, sans-serif';g.fillText(label,x+9,y+13);
 g.fillStyle='#fff0d3';g.font='650 13px system-ui, sans-serif';g.fillText(sub,x+9,y+31);g.restore();
}
function marketPerch(){
 const {x,y,z}=perch;
 const base=R[1][2], top=y+2;
 roofCast(R[1],x,z,33,14,.32);
 shape([P(x-13,base,z-6),P(x+12,base,z-6),P(x+12,top,z-6),P(x-13,top,z-6)],'#bd6a62');
 shape([P(x+12,base,z-6),P(x+12,base,z+13),P(x+12,top,z+13),P(x+12,top,z-6)],'#874653');
 for(let h=top+7;h<base-4;h+=7)ln(...P(x-12,h,z-6),...P(x+12,h,z-6),'#edaa8ba4',1);
 quad(x-16,x+15,top-2,z-9,z+16,'#ffd191');
 quad(x-9,x+9,top-2,z-2,z+9,'#744351');
}
function marketSigns(u){
 const m=u.market;
 if(u.x<232||u.x>763||u.cp>0||m.choice)return;
 // On-world signs are anchored to their actual landings, not to the touch HUD.
 marketTag(...P(653,189,LANE),'Terrasse','Saut long · coupe la route','#b0e8c8',...P(674,267,LANE));
 marketTag(...P(570,409,LANE),'Auvents','Continue · suis Miette','#ffd183',...P(587,356,LANE));
 for(const [x,y,z] of [[514,343,LANE],[524,343,LANE],[533,343,LANE]]){
  ln(...P(x-6,y,z+6),...P(x,y,z),'#a2efca',1.8);
  ln(...P(x,y,z),...P(x-6,y,z-6),'#a2efca',1.8);
 }
}
function drawPerchedMiette(blendIn){
 const {x,y,z}=perch,[px,py]=P(x,y,z),turn=state.x<432?-1:1;
 g.save();g.globalAlpha=blendIn;g.translate(px,py);
 // The folded wing, brass hinge and envelope distinguish the lookout pose from flying.
 const wing=g.createLinearGradient(-13,-31,10,-10);
 wing.addColorStop(0,'#8e6354');wing.addColorStop(.39,'#4e4256');wing.addColorStop(1,'#291f38');
 const breast=g.createLinearGradient(-9,-25,12,-10);
 breast.addColorStop(0,'#fff2cd');breast.addColorStop(1,'#ba9b92');
 shape([[-10,-19],[-31,-11],[-25,-8],[-29,-4],[-7,-13]],'#3b2b42');
 ln(-6,-5,-9,-.5,'#ffc471',1.7);ln(4,-5,9,-.5,'#ffc471',1.7);
 shape([[-16,-19],[-7,-29],[9,-26],[17,-16],[11,-8],[-7,-7]],'#36273c');
 shape([[-16,-17],[-2,-21],[11,-18],[8,-13],[-5,-11]],breast);
 shape([[-15,-23],[-7,-29],[9,-25],[2,-16],[-10,-17]],wing);
 ln(-14,-22,-8,-24,'#ad8670',1);ln(-13,-20,-7,-22,'#7f687b',.85);
 dot(-3,-25,4.4,'#e1a555');dot(-3,-25,1.8,'#764b40');
 g.save();g.scale(turn,1);
 const tilt=motionOff?0:.24*Math.sin(clock*4)*smooth(1-Math.abs(state.x-x)/210);
 g.translate(7,-24);g.rotate(tilt);g.translate(-7,24);
 dot(10,-29,9,wing);
 shape([[16,-33],[26,-30],[17,-27]],'#ffca75');
 dot(13,-32,2.4,'#ffe9a4');dot(13.6,-32,1,'#36283b');
 ln(15,-25,13,-13,'#dc9c53',1.2);
 shape([[7,-20],[21,-16],[18,-6],[4,-9]],'#fff0d1');
 ln(7,-20,12,-13,'#b67a79',1);ln(12,-13,21,-16,'#b67a79',1);
 g.restore();g.restore();
}
function rooftopMiette(u){
 const m=u.market;
 if(m.seen&&m.depart<0&&u.x>228&&u.x<456&&u.cp===0&&smooth((u.x-273)/57)>=.50)
  return P(perch.x,perch.y-23,perch.z);
 return P(u.bird,u.bY,LANE+17);
}
function drawMarketBird(u){
 const m=u.market;
 if(m.seen&&m.depart<0&&u.x>228&&u.x<456&&u.cp===0){
  const approach=smooth((u.x-273)/57);
  if(approach<.99){
   g.save();g.globalAlpha=1-approach;
   seriesBird(u.bird,u.bY,LANE+17,.91);g.restore();
  }
  drawPerchedMiette(approach);
  if(u.grounded&&u.x>343){
   const [x,y]=P(u.x,u.y,LANE);
   g.save();g.globalAlpha=approach;
   ln(x+12,y-(hero?108:121),x+18,y-(hero?119:132),'#fff4c9',2.2);
   ln(x+19,y-(hero?104:117),x+28,y-(hero?110:123),'#ffcf80',1.8);
   g.restore();
  }
 }else{
  const startled=!motionOff&&u.stumble>0;
  const flutter=startled?Math.sin(u.stumble/.65*Math.PI):0;
  seriesBird(u.bird-20*flutter,u.bY-35*flutter,LANE+17,.91,startled||m.cut>=0&&u.time-m.cut<.29?-1:1);
  const [x,y]=P(u.bird,u.bY,LANE+17);
  wingCue(x,y,Math.hypot(u.bird-u.x,(u.bY-u.y)*.65),m.depart>=0&&u.time-m.depart<.30||m.cut>=0&&u.time-m.cut<.30);
 }
}
function marketBird(u,dt){
 const m=u.market;
 if(u.cp===0||m.seen){
  m.farthest=Math.max(m.farthest,u.x);
  if(!m.seen&&u.x>283&&u.x<550){
   m.seen=true;
   playTone(1047,.07,'triangle',.065);playTone(784,.09,'sine',.075,.075);
  }
  if(m.seen&&m.depart<0&&u.x>=438){
   m.depart=u.time;nextWings=clock;
  }
 }
 if(m.depart>=0&&m.farthest<910){
  const zOffset=(perch.z-(LANE+17)),px=perch.x+zOffset*.51,py=perch.y-zOffset*.40-13;
  const launch=smooth((u.time-m.depart)/.29);
  const target=clip(m.farthest+101,627,970);
  let bx=lerp(px,target,launch),by=lerp(py,309,launch)-Math.sin(launch*Math.PI)*21;
  by=lerp(by,226,smooth((m.farthest-711)/174));
  if(m.cut>=0){
   const t=clip((u.time-m.cut)/.89,0,1),bank=smooth(t);
   bx=lerp(m.cutX,Math.min(finish+13,u.x+109),bank)-Math.sin(t*Math.PI)*41;
   by=lerp(m.cutY,u.y-93,bank)-Math.sin(t*Math.PI)*29;
  }
  const k=u.time-m.depart<=dt*1.1?1:Math.min(1,dt*22);
  u.bird=lerp(u.bird,bx,k);u.bY=lerp(u.bY,by,k);return;
 }
 u.bird=lerp(u.bird,Math.min(finish+13,u.x+(clock<u.cutUntil?108:225)),Math.min(1,dt*4.2));
 const far=roofAt(u.bird);
 u.bY=lerp(u.bY,u.x>finish-195?303:(far?.[2]??341)-125+Math.sin(clock*5)*13,Math.min(1,dt*4));
}
function sightingPose(){
 const t=VALLADOLID_REVEAL-state.sighting;
 const focus=smooth((t-.10)/.30)*(1-smooth((t-.94)/.34));
 const take=smooth((t-.51)/.79);
 return {focus,anchor:lerp(163,294,take),x:lerp(173,state.bird,take),y:lerp(267,state.bY,take)-Math.sin(take*Math.PI)*22,
         frame:t<.51?1:Math.floor(t*13)%2};
}
function drawClaraSighting(s){
 const [x,y]=P(state.x,state.y,LANE),focus=s.focus;
 if(!hasArt(idleArt)){
  seriesActor(state.x,state.y,LANE,1,1,0,false,0,0,.97);
  return;
 }
 const side=(VALLADOLID_REVEAL-state.sighting)>.19;
 g.save();g.translate(x,y);
 g.rotate(motionOff?0:.094*focus);
 g.shadowColor='#ffd591a8';g.shadowBlur=6;g.shadowOffsetX=-2;g.shadowOffsetY=-2;
 g.imageSmoothingEnabled=true;
 g.drawImage(idleArt,side?112:0,128,112,128,-47,-101,94,101);
 g.restore();
 if(focus>.12){
  g.save();g.globalAlpha=focus;
  ln(x+20,y-106,x+25,y-119,'#fff0bb',2.4);
  ln(x+28,y-102,x+36,y-110,'#ffd487',2);
  g.restore();
 }
}
function drawMietteSighting(s){
 const p=P(s.x,s.y,LANE+17);
 g.save();g.shadowColor='#ffda91a0';g.shadowBlur=7;g.shadowOffsetX=-2;
 if(!seriesCast(s.frame,...p,.91))bird(s.x,s.y,LANE+17);
 g.restore();
 if(state.sighting<VALLADOLID_REVEAL-.53)wingCue(...p,Math.hypot(s.x-state.x,(s.y-state.y)*.65),true);
}
function updateRoofCamera(u,dt){
 // Once airborne, leave the framing alone until the next roof is reached.
 const pace=smooth((Math.abs(u.vx)-18)/227);
 const edge=u.floor?.[0]?.[1]??Infinity;
 const rush=rushStrength(u.vx);
 const notice=Math.max(104,Math.abs(u.vx)*.26);
 const crossing=edge>=finish?0:smooth((notice-(edge-u.x))/notice);
 const close=1-.29*Math.max(pace,crossing*.77)-.105*rush;
 if(u.grounded&&!motionOff)zoom=lerp(zoom,1.30*close,1-Math.exp(-dt*(pace>.36?7:4.7)));
 else if(motionOff)zoom=1;
 const lead=(auto?210:262)-83*rush;
 const aim=u.x-lead-(u.face<0?92*pace:0);
 cam=lerp(cam,clip(aim,-120,finish-145),1-Math.exp(-dt*(5.4+10*rush)));
}
function sprintLandmarks(){
 for(let i=Math.max(8,roofLowerBound(cam-140));i<R.length&&R[i][0]<=cam+W+160;i++){
  const [a,b,y]=R[i];
  if(b<cam-140||a>cam+W+160)continue;
  if(i<R.length-1){
   const start=Math.max(109,.17*lerp(ROOF_START_SPEED,ROOF_MAX_SPEED,roofRamp(b)));
   for(let j=0;j<4;j++){
    const x=b-start+j*(start-24)/3;
    shape([P(x,y-1,LANE-16),P(x+11,y-1,LANE),P(x,y-1,LANE+16),P(x+6,y-1,LANE+16),P(x+17,y-1,LANE),P(x+6,y-1,LANE-16)],j===3?'#fff3b7':'#f3c883bb');
   }
  }
  if(R[i][4]){
   const district=R[i][4],span=district%2===0?468:526;
   const first=Math.max(0,Math.floor((cam-90-a)/span));
   for(let j=first;a+j*span+440<b&&a+j*span<cam+W+120;j++){
    const u=a+j*span+208,base=P(u,y,DEP-15);
    if([1,5,8].includes(district)){
     if(!sceneProp((j+district)%3===0?0:1,...base,76+j%2*34,i+j,j%2===0))palm(...base,.65,'#527668','#ab9b68');
    }else if(district===2||district===6){
     const left=P(u,y-61,DEP-13),right=P(u+161,y-61,DEP-13);
     for(const p of [left,right])ln(p[0],p[1]+63,p[0],p[1],'#7c4453',3);
     ln(...left,...right,'#774758',1.8);
     for(let k=1;k<=5;k++){
      const x=lerp(left[0],right[0],k/6),Y=left[1]+k%2*3;
      dot(x,Y+6,10,'#ffc07538');box(x-3,Y+1,6,9,k%2?'#f8aa66':'#ffd78d');
     }
    }else{
     const [x,Y]=base,h=district===4?115:56+j%3*15;
     box(x-11,Y-h+12,23,h-12,'#ab756c');
     shape([[x-17,Y-h+13],[x,Y-h-5],[x+17,Y-h+13]],'#894b60');
     box(x-4,Y-h+20,7,13,'#6d465a');
     if(district===4){ln(x,Y-h-17,x,Y-h-2,'#763f52',2);ln(x-5,Y-h-12,x+5,Y-h-12,'#763f52',2)}
    }
   }
  }
  if(i>=9){
   for(const off of [75,270]){
    const x=a+off,h=i%3===0?78:45;
    const k=P(x,y,DEP-9),m=P(x+33,y,DEP-9);
    box(k[0]+2,k[1]-h,m[0]-k[0],h,'#974d57');
    box(k[0]-3,k[1]-h,m[0]-k[0]+10,6,'#faada1');
    box(m[0]-6,k[1]-h+7,8,h-7,'#533649');
   }
   pennants(a+38,Math.min(a+213,b-24),y-90);
  }
 }
 if(Math.abs(finish-cam-W/2)<W*.78){
  const y=R.at(-1)[2],a=P(finish-28,y,DEP-10),b=P(finish+38,y,DEP-10);
  for(const p of [a,b]){ln(p[0],p[1],p[0],p[1]-134,'#6d394c',4);dot(p[0],p[1]-137,4,'#ffe6a0')}
  box(a[0]-14,a[1]-130,b[0]-a[0]+28,33,'#632d4d');
  box(a[0]-14,a[1]-132,b[0]-a[0]+28,3,'#ffd28c');
  g.save();g.textAlign='center';g.fillStyle='#ffebb9';g.font='900 13px system-ui';g.fillText(roofGoal, (a[0]+b[0])/2,a[1]-108);g.restore();
 }
}
function drawRoofHazards(){
 for(let i=roofLowerBound(cam-150);i<roofHazards.length&&R[i][0]<=cam+W+180;i++){
  const r=R[i];if(r[1]<cam-150||r[0]>cam+W+180)continue;
  for(const h of roofHazards[i]){
   if(h.x<cam-150||h.x>cam+W+180)continue;
   const {x,y,half,height,kind}=h,a=x-half,b=x+half,z=LANE-26,Z=LANE+26;
   if(kind==='spring'){
    const pop=state.hazardContact===h?Math.max(0,1-(clock-state.hazardAt)/.32):0;
    const raised=y-9+Math.sin(pop*Math.PI)*7;
    quad(a-6,b+6,y-.6,z-4,Z+4,'#35274991');
    const q=(u,v)=>P(u,raised,v);
    for(const u of [a+6,b-6])for(const v of [z+4,Z-5]){
     const p=P(u,y-1,v),t=q(u,v);ln(p[0],p[1],t[0],t[1], '#53496f',4);
    }
    shape([q(a,z),q(b,z),q(b,Z),q(a,Z)],'#3b3460');
    const gold=h.ring!==undefined&&!(state.ringMask&(1<<h.ring));
    g.save();g.shadowColor=gold?'#ffd27a':'#9ef8ed';g.shadowBlur=motionOff||renderTier===0?0:8;
    quad(a+4,b-4,raised-.5,z+4,Z-4,gold?'#eeb853':'#57d6cb');g.restore();
    for(const shift of [-18,8]){
     const mid=x+shift;
     shape([q(mid-7,LANE-9),q(mid+5,LANE),q(mid-7,LANE+9),q(mid,LANE+9),q(mid+12,LANE),q(mid,LANE-9)],'#fff3bd');
    }
    ln(...q(a,Z),...q(b,Z),'#e7fcce',2.4);
    continue;
   }
   if(kind==='banner'){
    for(const v of [z-20,Z+22]){
     const p=P(x,y,v),t=P(x,y-height-9,v);
     ln(...p,...t,'#64426a',5);dot(...t,4,'#fee0a0');
    }
    const p=P(a,y-height,z-3),q=P(b,y-height,z-3),r=P(b,y-108,Z+5),t=P(a,y-108,Z+5);
    shape([p,q,r,t],'#77548d');ln(...p,...q,'#ffe9b7',3);ln(...t,...r,'#eac2e1',2);
    for(const k of [.31,.65]){
     const x0=lerp(t[0],r[0],k),y0=t[1]-13;
     ln(x0-4,y0-4,x0,y0+2,'#fff3c9',2.4);ln(x0,y0+2,x0+4,y0-4,'#fff3c9',2.4);
    }
    continue;
   }
   const colors=kind==='rail'?['#ea775c','#72364b','#ffcf80']:kind==='vent'?['#dd7860','#71394c','#efac7b']:['#e3a464','#875047','#ffda91'];
   const top=y-height;
   quad(a-5,b+8,y-.5,z-5,Z+7,'#5b354d66');
   if(kind==='rail'){
    for(const u of [a+4,b-4])for(const v of [z+3,Z-3])ln(...P(u,y,v),...P(u,top-5,v),'#6b3b50',4);
    shape([P(a,top,z),P(b,top,z),P(b,top+15,z),P(a,top+15,z)],colors[0]);
    shape([P(a,top,Z),P(b,top,Z),P(b,top+15,Z),P(a,top+15,Z)],colors[0]);
    for(let n=0;n<3;n++)ln(...P(a+8+n*15,top,Z),...P(a+3+n*15,top+14,Z),colors[2],4);
    quad(a,b,top,z,Z,'#f3a474');
   }else{
    shape([P(b,y,z),P(b,y,Z),P(b,top,Z),P(b,top,z)],colors[1]);
    shape([P(a,y,z),P(b,y,z),P(b,top,z),P(a,top,z)],colors[0]);
    quad(a,b,top,z,Z,colors[2]);
    for(const k of [.32,.66])ln(...P(a,y-height*k,z),...P(b,y-height*k,z),colors[1],1.9);
    if(kind==='crates'){
     for(const u of [a+9,b-7])ln(...P(u,y-1,z),...P(u,top+1,z),'#ffe0a2',2);
    }else{
     quad(a-4,b+4,top-4,z-4,Z+4,'#f0a275');
     quad(a+5,b-5,top-4,z+5,Z-5,'#673c53');
    }
   }
  }
 }
}
function drawRoofRings(){
 for(const p of roofRings){
  if((state.ringMask&(1<<p.id))||p.x<cam-100||p.x>cam+W+130)continue;
  const [x,y]=P(p.x,p.y,LANE);
  const s=motionOff?1:.87+.13*Math.cos(clock*3+p.id);
  g.save();g.translate(x,y);g.scale(s,1);
  dot(0,0,35,'#ffd68038');g.beginPath();g.arc(0,0,22,0,Math.PI*2);
  g.strokeStyle='#9f5860';g.lineWidth=7;g.stroke();
  g.strokeStyle='#ffd770';g.lineWidth=4;g.stroke();
  dot(-9,-16,3,'#fff3ac');g.restore();
 }
}
function collectRoofRings(u,prevX){
 if(!u.padAir)return;
 for(const p of roofRings){
  if((u.ringMask&(1<<p.id))||Math.max(u.x,prevX)<p.x-75||Math.min(u.x,prevX)>p.x+75||Math.abs(u.y-41-p.y)>42)continue;
  u.ringMask|=1<<p.id;u.ringCount++;mietteAwards.collect("anneau-"+(p.id+1));
  burst(p.x,p.y,'#ffe09a',16);hint('Anneau doré · '+u.ringCount+' / '+roofRings.length,1.7);
  playTone(698,.12,'sine',.075);playTone(1046,.20,'sine',.066,.10);
 }
}
function nextRoofHazard(u){
 const row=u.floor[1]?null:roofHazards[u.floor[2]];
 if(!row)return null;
 const dir=u.face;
 let best=null,dist=Infinity;
 for(const h of row){
  const dx=(h.x-u.x)*dir;
  if(dx>=-h.half&&dx<dist&&dx<Math.max(140,Math.abs(u.vx)*.43)){best=h;dist=dx;}
 }
 return best;
}
function doRoofHazard(u,prevX){
 const row=u.floor[1]?null:roofHazards[u.floor[2]];
 if(u.hazardContact&&Math.abs(u.x-u.hazardContact.x)>u.hazardContact.half+22)u.hazardContact=null;
 if(!row)return;
 const left=Math.min(prevX,u.x),right=Math.max(prevX,u.x);
 for(const h of row){
  if(h===u.hazardContact||right<h.x-h.half-9||left>h.x+h.half+9)continue;
  if(h.kind==='spring'){
   if(!u.grounded&&(u.v<0||u.y<h.y-8||u.y>h.y+3))continue;
   u.hazardContact=h;u.hazardAt=clock;u.bounces++;u.padAir=true;u.v=-730;
   u.y=h.y-2;u.grounded=false;u.coyote=0;u.buffer=0;u.stumble=0;
   startJumpFX(u.jumpFX,Math.abs(u.vx));burst(u.x,h.y-8,'#99efe2',12);
   hint(h.brake?(auto?'Anneau bas · freine en l’air !':'Anneau bas · relâche la direction !'):'Trampoline !',1.25);playTone(367,.13,'sine',.065);playTone(587,.18,'sine',.052,.085);
  }else if(h.kind==='banner'?u.y<h.y-29&&u.y>h.y-235:(u.y>=h.y-h.height+3&&u.y<=h.y+8)){
   u.hazardContact=h;u.hazardAt=clock;u.clipped++;u.stumble=.65;u.vx*=.39;
   burst(u.x,h.y-h.height*.48,'#ffc091',11);hint(h.kind==='banner'?'Sous la banderole, reste au sol !':'Oups ! Saute par-dessus le prochain obstacle.',1.4);
   playTone(156,.13,'sine',.074);
  }
 }
}
function sprintForeground(u){
 const power=rushStrength(u.vx);
 if(motionOff||power<=.015||mode!=='play')return;
 g.save();
 // Different parallax rates make close roof edges outrun the depth of the city.
 for(let layer=0;layer<2;layer++){
  const stride=layer?280:183,slide=cam*(layer?2.36:1.67),first=Math.floor(slide/stride);
  for(let i=first-1;i<first+Math.ceil(W/stride)+2;i++){
   const x=i*stride-slide,t=rand(i+717+layer*151),y=H-(layer?18:39)-t*(layer?35:44);
   g.globalAlpha=power*(layer?.67:.43);
   shape([[x-70,H],[x-17,y+14],[x+13,y-8],[x+49,y+7],[x+108,H]],layer?'#362545':'#55324e');
   ln(x-17,y+14,x+13,y-8,layer?'#fabe90':'#da887b',layer?3.5:2);
   ln(x+13,y-8,x+49,y+7,'#efaa8d',2);
  }
 }
 // Project air streaks outward from the vanishing point, away from the playable lane.
 const vanX=u.face<0?175:790,vanY=267;
 for(let i=0;i<64;i++){
  const r=rand(i+887),v=rand(i+189),top=i<34;
  const x=((i*173-cam*(1.15+1.75*v))%1310+1310)%1310-175;
  const y=top?14+119*r:H-10-88*r;
  const span=(.07+v*.45)*power, dx=(x-vanX)*span,dy=(y-vanY)*span*.55;
  g.globalAlpha=power*(.23+.46*v);
  const c=i%5===0?'#99ece9':top?'#fff1c8':'#ffd2ac';
  shape([[x,y],[x+dx,y+dy],[x+dx*.42,y+dy*.42+1+2*v]],c);
 }
 g.restore();
}
function paint(){
 bg();
 const shot=state.sighting>0?sightingPose():null;
 const watch=mode==='play'&&!shot&&state.gate<=0?rooftopMiette(state):null;
 g.save();g.translate((shot?.anchor??294)*(1-zoom),308*(1-zoom));g.scale(zoom,zoom);
 for(let i=0;i<5;i++)pennants(248+i*598,395+i*598,263+(i%2)*19);
 for(let i=roofLowerBound(cam-170);i<R.length&&R[i][0]<=cam+W+180;i++)roof(R[i],i);A.forEach(awning);terrace();sprintLandmarks();drawRoofHazards();drawRoofRings();
 if(cam<perch.x+140&&cam>perch.x-W-140)marketPerch();
 CP.forEach((v,i)=>{if(i>0&&v.x>cam-150&&v.x<cam+W+150)post(i)});
 marks.forEach(({x,y},i)=>{if(!(state.bit&(1<<i)))postcard(x,y-49+Math.sin(clock*4+i)*4,LANE,true)});
 const under=track().filter(e=>state.x>=e[0][0]&&state.x<=e[0][1]&&state.y<=e[0][2]+5).sort((a,b)=>a[0][2]-b[0][2])[0];
 if(under){
  const gap=Math.max(0,under[0][2]-state.y);
  if(!under[1])roofCast(under[0],state.x+gap*.21,LANE,49+gap*.19,15,clip(.30-gap*.002,.07,.30));
  shadow(state.x,under[0][2],LANE,23,clip(.36-gap*.002,.08,.36));
 }
 const followerRoof=[TERRACE,...R].find(r=>state.fX>r[0]&&state.fX<r[1]&&state.fY<=r[2]+3);
 tileScrape(state);
 if(followerRoof&&state.fY<=followerRoof[2]+3)shadow(state.fX,followerRoof[2],LANE+18,18,.29);
 const followSkid=state.skid.left>.043&&state.skid.left<state.skid.span-.038&&followerRoof&&
  Math.abs(state.fY-followerRoof[2])<11&&state.paceF>63?state.skid:null;
 seriesActor(state.fX,state.fY,LANE+18,1-hero,state.face,state.paceF,!state.grounded,state.land*.75,state.gaitF,.81,state.jumpFX,-state.v,followSkid,watch);
 if(shot){drawClaraSighting(shot);drawMietteSighting(shot)}
 else{
  seriesActor(state.x,state.y,LANE,hero,state.face,Math.abs(state.vx),!state.grounded,state.land,state.gait,.97,state.jumpFX,-state.v,state.skid.tile===state.floor[0]?state.skid:null,watch);
  if(mode!=='win')drawMarketBird(state);
 }
 for(const p of part){const k=P(p.x,p.y,LANE);box(k[0],k[1],3+p.life*4,2+p.life*3,p.c)}
 marketSigns(state);
 mietteSecrets.paint("1-1",...P(1700,R[5][2]-24,LANE));
 g.restore();lowSun();sunMotes();sprintForeground(state);
}
function roofLowerBound(x){
 let a=0,b=R.length;
 while(a<b){const m=(a+b)>>1;if(R[m][1]<x)a=m+1;else b=m;}
 return a;
}
function roofAt(x){
 const r=R[roofLowerBound(x)];
 return r&&x>r[0]&&x<r[1]?r:undefined;
}
function track(x=state.x,margin=48){
 if(x<3100)return roofFloors.slice(0,12).concat(awningFloors.filter(e=>state.aw[e[2]]<=.56),[terraceFloor]);
 let a=0,b=R.length;
 while(a<b){const m=(a+b)>>1;if(R[m][1]<x-margin)a=m+1;else b=m;}
 const result=[];
 for(let i=a;i<R.length&&R[i][0]<=x+margin;i++)result.push(roofFloors[i]);
 return result;
}
function hint(t,s=2.3){banner=t;bannerUntil=clock+s}
function playTone(...args){window.mietteAudio?.tone(...args)}
function soundButton(){
 const audio=window.mietteAudio;if(!audio)return;
 sound=!audio.running();
 mietteSave.setItem('audio-preference',sound?'on':'off');
 audio.toggle(sound).then(()=>{if(sound){playTone(523,.27,'sine',.105);playTone(784,.34,'sine',.08,.12)}});
}
// Silent glint shared by the three levels.
function wingCue(x,y,distance,accent=false){
 if(mode!=='play'||y< -40||y>H+40)return;
 const near=clip(1-distance/(level===2?610:480),0,1);
 if(near<=.04)return;
 if(clock>=nextWings){
  nextWings=clock+lerp(2.42,.97,near);wingsUntil=clock+(accent?.33:.24);
 }
 const alpha=clip((wingsUntil-clock)/(accent?.33:.24),0,1);
 if(alpha>0&&x>8&&x<W-11&&y>20){
  g.save();g.globalAlpha=motionOff?.60:alpha*.82;
  ln(x+18,y-13,x+23,y-20,'#fff2bb',1.45);
  ln(x+23,y-10,x+31,y-13,'#ffcb71',1.4);
  g.restore();
 }
}
function useRoofLife(){
 state.falls++;
 const left=ROOF_LIVES-state.falls;
 if(left>0){
  recover();saveRoofCheckpoint();
  hint(left===1?'Dernière vie · reprends au fanion !':'−1 vie · retour au dernier fanion',2.4);
  playTone(132,.19,'triangle',.13);
  return;
 }
 gameCheckpoint.clear('toits');
 display('screen');duoResult('retry');update(true);
 panel('VALLADOLID · 0 VIE','Plus de vies !',
  'Tu as utilisé tes dix vies. Repars du premier toit avec un score à zéro et dix nouvelles vies.',
  'Repartir de zéro',()=>start(hero),'Retour à l’accueil',menu);
 playTone(117,.24,'sine',.10);playTone(87,.35,'sine',.08,.14);
}
function recover(){
 const c=CP[state.cp];state.x=c.x;state.y=R[c.i][2];state.floor=[R[c.i],false,c.i];state.v=0;state.vx=0;state.grounded=true;
 state.aw=A.map(()=>-1);state.coyote=0;state.buffer=0;state.fX=c.x-46;state.fY=state.y;state.paceF=0;state.land=0;state.drop=0;state.face=1;state.jumpFX=makeJumpFX();state.skid=makeSkidFX();state.stumble=0;state.padAir=false;state.hazardContact=null;
 if(state.cp===0){state.market=marketState();state.upper=false;state.low=false;state.cutUntil=0}
 state.bird=Math.min(finish+12,c.x+185);state.bY=state.y-132;state.sighting=0;state.gate=.75;cam=state.x-198;zoom=motionOff?1:1.04;hint('Retour au fanion · on repart !',2.1);
}
function tick(dt){
 clock+=dt;
 if(mode!=='play')return;
 if(level===1)return window.zaci.tick(dt);
 if(level===2)return window.chichen.tick(dt);
 if(level===3)return window.coba.tick(dt);
 if(level===4)return window.tulum.tick(dt);
 if(level===5)return window.bacalar.tick(dt);
 if(level===11)return window.mietteEpilogue.tick(dt);
 if(level===10)return window.holbox.tick(dt);
 if(level===9)return window.puertoFinale.tick(dt);
 if(level===8)return window.mietteReef.tick(dt);
 if(level>=6)return window.chapterFinales.tick(dt);
 if(state.gate>0){
  state.gate=Math.max(0,state.gate-dt);
  if(state.sighting>0){
   state.sighting=Math.max(0,Math.min(state.gate,state.sighting-dt));
   const t=1-state.sighting/VALLADOLID_REVEAL;
   zoom=motionOff?1:lerp(1.47,auto?1.06:1.30,smooth((t-.35)/.65));
   // Reframe toward the next roof while the bird takes off.
   cam=lerp(-88,-115,smooth((t-.32)/.68));
  }
  return;
 }
 state.time+=dt;
 const u=state;
 mietteSecrets.observe('1-1',dt,Math.abs(u.x-1700)<62&&u.grounded&&u.floor[0]===R[5],held.brake||Math.abs(u.vx)<135);
 for(let i=2;i<A.length;i++){
  if(u.aw[i]>=0){u.aw[i]+=dt;
   if(u.aw[i]>1.8&&(u.x<A[i][0]-80||u.x>A[i][1]+80))u.aw[i]=-1}
 }
 for(const p of part){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=175*dt;p.life-=dt}
 part=part.filter(p=>p.life>0);
 const boost=u.upper&&u.x>=TERRACE[0]&&u.x<850?45:0;
 const ramp=roofRamp(u.x),top=lerp(ROOF_START_SPEED,ROOF_MAX_SPEED,ramp);
 let speed=auto?(held.brake?92+160*ramp:top+boost):0;
 if(held.left)speed=-235-65*ramp;
 if(held.right)speed=top+boost;
 if(!auto&&held.left&&held.right)speed=0;
 u.stumble=Math.max(0,u.stumble-dt);if(u.stumble>0)speed*=lerp(1,.48,smooth(u.stumble/.65));
 tileSkid(u,speed,dt);
 const response=held.brake&&auto?18+10*ramp:u.grounded?15+4*ramp:7;
 u.vx+=(speed-u.vx)*Math.min(1,response*dt);
 if(Math.abs(u.vx)>25)u.face=Math.sign(u.vx);
 window.mietteAudio?.intensity?.(Math.abs(u.vx)/430+(u.grounded?0:.19));
 const prevX=u.x;u.x=clip(u.x+u.vx*dt,16,finish+60);
 const ps=track();
 u.land=Math.max(0,u.land-dt);advanceJumpFX(u.jumpFX,dt);if(u.grounded)u.gait=stepPhase(u.gait,u.x-prevX);
 let before=u.y;
 if(u.grounded){
  const [r,isA,num]=u.floor;
  if(u.x<r[0]-4||u.x>r[1]+4||(isA&&u.aw[num]>.56)){
   const next=ps.find(([p])=>p!==r&&u.x>=p[0]&&u.x<=p[1]&&p[2]>=r[2]-2&&p[2]<=r[2]+13);
   if(next){u.floor=next;u.y=next[0][2];u.v=0;u.coyote=.114;}
   else{u.grounded=false;u.coyote=.114}
  }
  else {u.y=r[2];u.v=0;u.coyote=.114}
 }
 u.buffer-=dt;
 if(u.buffer>0&&(u.grounded||u.coyote>0)){
  const drive=clip((Math.abs(u.vx)-120)/170,0,1);
  u.v=-(454+84*drive);u.grounded=false;u.coyote=0;u.buffer=0;startJumpFX(u.jumpFX,Math.abs(u.vx));
  burst(u.x,u.y,drive>.86?'#fff4c4':'#eec6a8',drive>.86?10:5);playTone(391+44*drive,.11,'sine',.09);
 }
 if(!u.grounded){
  // At turbo pace the jump plays quicker to preserve the landing window on the next roof.
  const airDt=dt*(1+.69*clip((Math.abs(u.vx)-435)/(ROOF_MAX_SPEED-435),0,1));
  u.coyote-=dt;u.v+=((u.v<0&&!held.jump&&!u.padAir)?2040:1320)*airDt;u.y+=u.v*airDt;
  if(u.v>=0){const landing=ps.filter(([r])=>u.x>=r[0]-4&&u.x<=r[1]+4&&before<=r[2]+2&&u.y>=r[2]).sort((a,b)=>a[0][2]-b[0][2])[0];
   if(landing){const [r,isA,num]=landing;landJumpFX(u.jumpFX,u.v);u.y=r[2];u.v=0;u.grounded=true;u.padAir=false;u.floor=landing;u.land=.15;burst(u.x,u.y,isA?'#f8e0b0':'#eec6a8',5+Math.round(u.jumpFX.impact*6));
    if(isA&&num>=2&&u.aw[num]<0){u.aw[num]=0;hint('L’auvent cède · saute !',1.8);playTone(190,.16,'triangle',.11)}}
  }
 }
 doRoofHazard(u,prevX);collectRoofRings(u,prevX);
 if(u.grounded&&u.floor[1]){
  const n=u.floor[2];
  if(n<2){
   u.low=true;
   if(!u.market.choice){u.market.choice='low';hint('Auvents du marché · reste dans le sillage de Miette !',2.2)}
  }else if(u.aw[n]<0){u.aw[n]=0;hint('L’auvent cède · saute !',1.8)}
 }
 if(u.y>H+65){useRoofLife();return}
 const cp=u.grounded&&!u.floor[1]?checkByRoof.get(u.floor[2]):null;
 if(cp>u.cp&&u.x>=CP[cp].x-24){
  u.cp=cp;saveRoofCheckpoint();hint('Fanion atteint · '+rooms[cp],2);playTone(585,.16,'sine');playTone(784,.18,'sine',.10,.08);
 }
 if(u.grounded&&u.floor[2]===-1&&!u.upper){
  u.upper=true;u.cutUntil=clock+2.7;
  const m=u.market;
  m.choice='upper';m.cut=u.time;m.cutX=u.bird;m.cutY=u.bY;nextWings=clock;
  hint('Bien joué ! Miette a dû dévier · récupère le cachet doré',2.6);
  burst(u.x,u.y-40,'#bceec8',12);
  playTone(784,.11,'triangle',.095);playTone(1047,.15,'sine',.09,.10);
 }
 marks.forEach(({x,y,secret},i)=>{if(!(u.bit&(1<<i))&&Math.abs(u.x-x)<23&&Math.abs(u.y-28-(y-49))<44&&(!secret||u.floor?.[2]===-1||u.y<y+14)){
  u.bit|=1<<i;u.stamp++;mietteAwards.collect("toit-cachet-"+(i+1));burst(x,y-49,'#ffec9e');playTone(740,.18);playTone(990,.21,'sine',.09,.065);
  if(secret)hint('Cachet secret trouvé · raccourci de la terrasse !',2.5);
 }});
 if(u.x>u.recordX){
  u.recordX=u.x;u.score=roofScore(u.recordX);
  const mark=Math.min(3,Math.floor(4*u.score/ROOF_TARGET));
  if(mark>u.paceMark){
   u.paceMark=mark;hint(roofNumber.format(mark*ROOF_TARGET/4)+' pts · '+(mark>=2?'Hypervitesse !':'Bonus turbo !'),2.3);
   playTone(440+mark*110,.11,'triangle',.08);playTone(660+mark*120,.15,'sine',.075,.08);
  }
 }
 if(u.score===ROOF_TARGET&&u.x>=finish&&u.floor[2]===R.length-1&&u.grounded){complete();return}
 const foff=u.face===1?-49:48,prevF=u.fX;u.fX+=(u.x+foff-u.fX)*Math.min(1,dt*10);u.fY+=(u.y-u.fY)*Math.min(1,dt*8);
 u.paceF=Math.abs(u.fX-prevF)/Math.max(dt,.001);if(u.grounded)u.gaitF=stepPhase(u.gaitF,u.fX-prevF);
 const followRoof=roofAt(u.fX);if(followRoof&&u.fY>followRoof[2])u.fY=followRoof[2];
 updateRoofCamera(u,dt);
 marketBird(u,dt);
}
function update(force=false){
 if(level===1)return window.zaci.hud(force);
 if(level===2)return window.chichen.hud(force);
 if(level===3)return window.coba.hud(force);
 if(level===4)return window.tulum.hud(force);
 if(level===5)return window.bacalar.hud(force);
 if(level===11)return window.mietteEpilogue.hud();
 if(level===10)return window.holbox.hud();
 if(level===9)return window.puertoFinale.hud();
 if(level===8)return window.mietteReef.hud();
 if(level>=6)return window.chapterFinales.hud();
 const u=state,pr=Math.floor(100*roofDistance(u.recordX)),turbo=rushZone(u.x),time=roofTime(u.time),district=roofDistrictNumber(u.x),lives=Math.max(0,ROOF_LIVES-u.falls);
 const branch=u.x>284&&u.x<667&&!u.market.choice;
 const danger=u.grounded?nextRoofHazard(u):null;
 const nearEdge=u.grounded&&u.floor[0][1]<finish&&u.floor[0][1]-u.x<Math.max(67,u.vx*.28)&&u.floor[0]!==TERRACE&&!branch;
 const label=(u.sighting>0?'Clara — Là, Miette !':u.gate>0?'Prêt ?':branch?
  (u.market.depart<0?(hero?'Clara':'Camille')+' — Miette s’est posée sur la cheminée !':'Auvents : continue · Terrasse : maintiens Sauter au bord'):
  danger?(danger.kind==='spring'?(danger.ring===undefined?'Trampoline · rebond automatique':danger.brake?'Tremplin doré · anneau bas':'Tremplin doré · vise l’anneau !'):danger.kind==='banner'?'Banderole basse · reste au sol !':'Obstacle · saute !'):nearEdge?'A · Saute !':bannerUntil>clock?banner:u.x<400?'100 m = 100 pts':district?'Secteur '+district+'/'+districts.length+' · '+roofDistrict(u.x).name:turbo?'HYPERVITESSE · fonce !':auto?'Poursuis Miette · saute au bord':'Direction + saut · poursuis Miette');
 const s=[u.cp,u.score,pr,label,turbo,time,district,lives,u.ringCount].join('|');if(s===lastHUD&&!force)return;lastHUD=s;
 $('#progress').style.width=pr+'%';$('.meter').setAttribute('aria-valuenow',pr);
 $('#stamps').dataset.turbo=String(turbo);
 $('#stampcount').textContent=roofNumber.format(u.score)+' / '+roofGoal+' pts';$('#leg').textContent=time;
 const ringsNode=$('#roofRingCount'),ringsText=u.ringCount+' / '+roofRings.length+' anneaux';
 if(ringsNode.textContent!==ringsText)ringsNode.textContent=ringsText;
 const livesNode=$('#roofLifeCount'),livesText=lives+' / '+ROOF_LIVES+' '+(lives===1?'vie':'vies');
 if(livesNode.textContent!==livesText){livesNode.textContent=livesText;$('#roofLives').dataset.low=String(lives<=2);}

 if($('#mission').textContent!==label)$('#mission').textContent=label;
}
function clear(){
 for(const k in held)held[k]=false;
 keys.clear();pointers.clear();for(const b of gamepads){delete b.dataset.held}
 window.chichen?.clear();window.coba?.clear();window.tulum?.clear();window.bacalar?.clear();window.chapterFinales?.clear();window.mietteReef?.clear();window.puertoFinale?.clear();window.holbox?.clear();window.mietteEpilogue?.clear();
}
function display(m,arrivalId=level){
 if(m==='play'&&window.mietteFree)window.mietteChapters?.entered?.(level);
 window.mietteArrival?.change(m,mode,arrivalId);
 if(m==='play'&&mietteSave.getItem('miette-personnage-v1')!==String(hero))mietteSave.setItem('miette-personnage-v1',String(hero));
 mode=m;mietteSecrets.reset();last=0;debt=0;cinemaDelta=0;drawAt=-Infinity;hudAt=-Infinity;resetRenderStats();queueFrame();const quality=$('#quality');if(quality)quality.hidden=m==='play'||m==='prologue';nextWings=clock+.33;wingsUntil=0;mietteGaze=[newGaze(),newGaze()];
 const region=arrivalId===12?12:[0,1,2,7,6,8,7,6,9,6,10,13][level];
 const sceneMusic=m==='pause'||m==='prologue'?-1:['play','screen','win'].includes(m)?region:11;
 window.mietteAudio?.setScene(sceneMusic);clear();$('#menu').hidden=m!=='menu';const journal=$('#chapterJournal');if(journal)journal.hidden=m!=='chapters';const cover=$('#cobaHome');if(cover)cover.hidden=m!=='coba-home';$('#modal').hidden=!['pause','win','screen'].includes(m);
 $('#storyCue').hidden=true;const nextChapter=$('#cobaNext');if(nextChapter)nextChapter.hidden=true;const tulumNext=$('#tulumNext');if(tulumNext)tulumNext.hidden=true;const bacalarNext=$('#bacalarNext');if(bacalarNext)bacalarNext.hidden=true;const bacalarContinue=$('#bacalarContinue');if(bacalarContinue)bacalarContinue.hidden=true;const finaleNext=$('#chapterFinaleNext');if(finaleNext)finaleNext.hidden=true;const reefNext=$('#reefNext');if(reefNext)reefNext.hidden=true;
 $('#templeGuide').hidden=true;$('#templeFinal').hidden=true;
 const parkourWin=$('#parkourWin');if(parkourWin)parkourWin.hidden=true;
 const surfButton=$('#surfTulum');if(surfButton)surfButton.hidden=true;
 const roofBack=$('#roofChoiceBack');if(roofBack)roofBack.hidden=true;
 $('#prologue').hidden=m!=='prologue';$('#app').dataset.prologue=String(m==='prologue');
 if(m!=='screen'||level!==2){$('#cinemaCue').hidden=true;$('#app').dataset.ending='false';}
 $('#pause').hidden=m!=='play';$('#touch').hidden=m!=='play';$('#runinfo').hidden=m==='menu'||m==='coba-home'||m==='chapters';$('#mission').hidden=m!=='play';
 $('#stamps').hidden=m==='menu'||m==='coba-home'||m==='chapters';
 $('#roofLives').hidden=level!==0||m==='menu'||m==='prologue'||m==='chapters';
 $('#roofRings').hidden=$('#roofLives').hidden;
 $('.meter').setAttribute('aria-label',level===0?'Distance parcourue sur les toits':'Progression');
 if($('#placeName'))$('#placeName').textContent=['VALLADOLID','CÉNOTE ZACÍ','CHICHÉN ITZÁ','COBÁ','TULUM','BACALAR','COBÁ','TULUM','PUERTO MORELOS','PUERTO MORELOS','HOLBOX','HOLBOX'][level];
 $('#auto').hidden=level!==0||!auto;$('#manual').hidden=level>=2||(level===0&&auto);
 if($('#analog'))$('#analog').hidden=level<2;
 if($('#act'))$('#act').hidden=level<2;
 if($('#camera'))$('#camera').hidden=level!==2||m!=='play';
 $('#app').dataset.level=level;
 duoResult(m==='win'?'win':'');
 if(m!=='prologue')$('#scene').setAttribute('aria-label',['Les toits de Valladolid','Le cénote Zací','Le parvis de Chichén Itzá','Les pistes de Cobá','La crique de Tulum','La lagune de Bacalar','Les terrasses de Nohoch Mul','Les pontons de Tulum','Le récif de Puerto Morelos','Le port de Puerto Morelos','La lagune et la tour de Holbox','Les cartes rendues à Holbox'][level]);
 if($('#chichenMap'))$('#chichenMap').hidden=level!==2||m!=='play';
 if(level!==2){
  delete $('#app').dataset.aim;
  $('#actLabel').textContent='AGIR';$('#jumpLabel').textContent='SAUTER';
 }

 $('#rotate').hidden=m!=='play'||!matchMedia('(orientation: portrait)').matches;
}
function saveRoofCheckpoint(){
 if(state.cp<1||state.falls>=ROOF_LIVES)return;
 const {cp,recordX,ringMask,ringCount,stamp,bit,falls,time,active,upper,low}=state;
 gameCheckpoint.set('toits',{cp,recordX,ringMask,ringCount,stamp,bit,falls,time,active,upper,low,hero,auto});
}
function savedRoof(){
 const saved=gameCheckpoint.get('toits');
 if(!saved||!Number.isInteger(saved.cp)||saved.cp<1||saved.cp>=CP.length||
  ![0,1].includes(saved.hero)||!Number.isInteger(saved.falls)||saved.falls<0||saved.falls>=ROOF_LIVES||
  ![saved.recordX,saved.time,saved.active,saved.bit,saved.stamp,saved.ringMask,saved.ringCount].every(Number.isFinite))return null;
 return saved;
}
function resumeRoof(){
 const saved=savedRoof();
 if(!saved)return false;
 level=0;hero=saved.hero;auto=saved.auto!==false;state=create();part=[];
 for(const field of ['cp','recordX','time','active','bit','stamp','ringMask','ringCount','falls'])state[field]=saved[field];
 state.upper=Boolean(saved.upper);state.low=Boolean(saved.low);
 state.score=roofScore(state.recordX);state.paceMark=Math.min(3,Math.floor(4*state.score/ROOF_TARGET));
 recover();display('play');hint('Reprise au dernier fanion · '+rooms[state.cp],2.7);update(true);
 return true;
}
function selectRoofHero(h){
 const saved=savedRoof();
 const launch=()=>window.miettePrologue?window.miettePrologue.select(h):start(h);
 if(!saved){launch();return;}
 const fromJournal=mode==='chapters';
 level=0;display('screen');
 panel('VALLADOLID · COURSE EN COURS','Reprendre ou recommencer ?',
  (saved.hero?'Clara':'Camille')+' est au fanion « '+rooms[saved.cp]+' ». Reprendre conserve ce fanion et le score. Recommencer relance la course avec '+(h?'Clara':'Camille')+' et remet les compteurs à zéro.',
  'Reprendre au fanion',resumeRoof,'Recommencer la course',launch);
 const back=$('#roofChoiceBack');
 if(back){
  back.hidden=false;
  back.onclick=()=>fromJournal&&window.mietteChapters?window.mietteChapters.open(1):menu();
 }
 $('#primary').focus?.();
}
function start(h){
 gameCheckpoint.clear('toits');
 const notice=$('#campaignNotice');if(notice)notice.hidden=true;
 level=0;hero=h;state=create();cam=h===1?-88:-100;zoom=motionOff?1:h===1?1.47:1.10;part=[];
 state.gate=VALLADOLID_REVEAL;state.sighting=h===1?VALLADOLID_REVEAL:0;
 hint(auto?'Course automatique · maintiens le saut pour aller plus loin':'◀ ▶ pour courir · maintiens le saut pour aller plus loin',3.8);
 display('play');update(true);playTone(392,.19);playTone(523,.22,'triangle',.12,.10);
}
function panel(label,title,text,first,action,second,action2){
 $('#panelLabel').textContent=label;$('#panelTitle').textContent=title;$('#panelText').textContent=text;
 // A browser click carries a PointerEvent. Start functions accept an optional
 // checkpoint, so only explicit closures may supply that argument.
 $('#primary').textContent=first;$('#primary').onclick=()=>action();
 $('#secondary').textContent=second;$('#secondary').hidden=!second;$('#secondary').onclick=action2?()=>action2():null;
}
const CAMPAIGN_KEY='miette-chapter-one-v1';
const campaignSteps=[
 ['zaciEntry','zaciStatus','Termine la course de Valladolid pour ouvrir le cénote Zací.'],
 ['chichenEntry','chichenStatus','Atteins la sortie du cénote Zací pour ouvrir Chichén Itzá.'],
 ['cobaEntry','cobaStatus','Remporte la finale face au Collectionneur à Chichén Itzá pour ouvrir le chapitre 2.']
];
function loadCampaign(){
 let mask=0;
 try{
  const saved=mietteSave.getItem(CAMPAIGN_KEY);
  if(saved!==null&&/^[0-7]$/.test(saved))mask=Number(saved);
  // Earlier builds stored a time only on a successful rooftop finish.
  const roof=Number(mietteSave.getItem('miette-best-500k-v49'));
  if(Number.isFinite(roof)&&roof>0)mask|=1;
  // This is a true victory flag, independent of the optional discoveries.
  const temple=JSON.parse(mietteSave.getItem('miette-chichen-missions-1'));
  if(temple?.done===true)mask|=4;
 }catch{}
 return mask;
}
let campaignMask=loadCampaign();
function campaignOpen(next){
 const required=(1<<next)-1;
 return (campaignMask&required)===required;
}
function campaignRefresh(){
 const next=campaignSteps.findIndex((_,i)=>!campaignOpen(i+1));
 campaignSteps.forEach(([id,caption],i)=>{
  const button=$('#'+id),status=$('#'+caption),open=window.mietteFree||campaignOpen(i+1);
  if(!button||!status)return;
  button.disabled=!open;button.dataset.locked=String(!open);
  status.textContent=open?(i===2?'CHAPITRE 2 OUVERT':campaignOpen(i+2)?'TERMINÉ · REJOUER':'DISPONIBLE'):'VERROUILLÉ';
 });
 const label=$('#campaignProgress'),roof=$('#roofStatus');
 if(label)label.textContent=(next<0?3:next)+' / 3 étapes terminées';
 if(roof)roof.textContent=campaignOpen(1)?'TERMINÉ · REJOUER':'POINT DE DÉPART';
 window.tulum?.refreshEntry();
 window.bacalar?.refreshEntry();
}
function campaignGate(next){
 if(window.mietteFree||campaignOpen(next))return true;
 menu();
 const notice=$('#campaignNotice');
 if(notice){
  notice.textContent=campaignSteps.find((_,i)=>!campaignOpen(i+1))?.[2]||'Termine d’abord le chapitre 1.';
  notice.hidden=false;
 }
 return false;
}
function campaignFinish(stage){
 if(!campaignOpen(stage))return;
 campaignMask|=1<<stage;
 try{mietteSave.setItem(CAMPAIGN_KEY,String(campaignMask));}catch{}
 campaignRefresh();
}
function menu(){level=0;display('menu');campaignRefresh();window.mietteChapters?.refreshContinue()}

function pause(){
 if(mode!=='play')return;
 if(level===1)return window.zaci.pause();
 if(level===2)return window.chichen.pause();
 if(level===3)return window.coba.pause();
 if(level===4)return window.tulum.pause();
 if(level===5)return window.bacalar.pause();
 if(level===11)return window.mietteEpilogue.pause();
 if(level===10)return window.holbox.pause();
 if(level===9)return window.puertoFinale.pause();
 if(level===8)return window.mietteReef.pause();
 if(level>=6)return window.chapterFinales.pause();
 saveRoofCheckpoint();display('pause');
 panel('VALLADOLID · PAUSE','Une petite halte','Traverse les huit quartiers et franchis l’arrivée avec '+roofGoal+' points. Saute par-dessus les obstacles et cours sous les banderoles. Les tremplins dorés te permettent d’attraper les anneaux. Ils sont facultatifs. Chaque chute te coûte une vie. Il te reste '+Math.max(0,ROOF_LIVES-state.falls)+' sur 10. Tant qu’il t’en reste, tu reprends au dernier fanion. À zéro vie, tu recommences le parcours avec zéro point.','Reprendre',()=>{display('play');state.gate=Math.max(state.gate,.42)},'Changer de personnage',menu);
}
// Side route. It never calls start(), which would clear the campaign flag.
function openParkour(){
 const shell=document.createElement('dialog'),frame=document.createElement('iframe');
 shell.id='raceDialog';
 frame.title='Valladolid · Le vol des clochers';
 frame.src='./parkour.html?v=100#'+[+hero,+sound,mode].join(',');
 shell.append(frame);document.body.append(shell);
 window.mietteAudio?.setScene(-1);
 shell.onclose=()=>{
  shell.remove();window.mietteAudio?.setScene(11);
  if(shell.returnValue==='cenote'&&mode==='win'&&level===0)window.zaci?.intro();
 };
 frame.onload=()=>frame.focus();
 shell.showModal();
}
for(const id of ['#parkourHome','#parkourFree','#parkourWin']){
 const entry=$(id);if(entry)entry.onclick=openParkour;
}
function complete(){
 mietteAwards.mask("anneau-",state.ringMask,8);mietteAwards.mask("toit-cachet-",state.bit,3);
 mietteAwards.earn("1-1",state.ringCount===8&&state.falls<=2?3:state.ringCount>=4&&state.falls<=5?2:1,state.time);
 gameCheckpoint.clear('toits');campaignFinish(0);
 display('win');update(true);
 const entry=$('#parkourWin');if(entry)entry.hidden=false;
 try{const t=mietteSave.getItem('miette-best-500k-v49');if(!t||Number(t)>state.time)mietteSave.setItem('miette-best-500k-v49',String(state.time));}catch{}
 const duration=roofTime(state.time);
 panel('VALLADOLID · '+roofGoal+' POINTS','Miette plonge vers Zací !',(hero?'Clara':'Camille')+' rattrape Miette au-dessus de la place, mais la pie plonge dans le cénote Zací avec le plan. Vite, il faut la suivre !\n'+roofNumber.format(state.score)+' pts · '+state.stamp+' / 3 cachets · '+state.ringCount+' / '+roofRings.length+' anneaux · '+duration+' de course · '+state.bounces+' rebonds · '+state.falls+' '+(state.falls===1?'chute':'chutes')+(state.upper?'\nTerrasse · tu as coupé la route de Miette.':state.low?'\nAuvents du marché · tu as suivi Miette.':''),window.zaci?'Suivre Miette au cénote':'Rejouer',()=>window.zaci?window.zaci.intro():start(hero),'Retour à l’accueil',menu);
 [523,659,784,1046].forEach((n,i)=>playTone(n,.23,'triangle',.10,i*.11));
}
function sync(k){
 const down=[...keys].some(c=>bindings[c]===k&&!(level>=2&&awayKeys.includes(c)))||[...pointers.values()].includes(k);
 if(down&&!held[k]&&k==='jump'&&mode==='play'){if(level===1)window.zaci.jump();else if(level===2)window.chichen.jump();else if(level===3)window.coba.jump();else if(level===4)window.tulum.jump();else if(level===5)window.bacalar.jump();else if(level===11)window.mietteEpilogue.jump();else if(level===10)window.holbox.jump();else if(level===9)window.puertoFinale.jump();else if(level===8)window.mietteReef.jump();else if(level>=6)window.chapterFinales.jump();else state.buffer=.165;}
 if(k==='act'&&down&&!held[k]&&mode==='play'){if(level===2)window.chichen.act();else if(level===3)window.coba.act();else if(level===4)window.tulum.act();else if(level===5)window.bacalar.act();else if(level===11)window.mietteEpilogue.act();else if(level===10)window.holbox.act();else if(level===9)window.puertoFinale.act();else if(level===8)window.mietteReef.act();else if(level>=6)window.chapterFinales.act()}
 held[k]=down;
 for(const b of gamepads)if(b.dataset.key===k)b.dataset.held=String(down);
}
const awayKeys=['ArrowUp','KeyW','KeyZ'];
const bindings={ArrowLeft:'left',KeyQ:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',KeyZ:'jump',Space:'jump',ArrowDown:'brake',ShiftLeft:'brake',ShiftRight:'brake',KeyE:'act',Enter:'act'};
for(const b of gamepads){
 b.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();b.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,b.dataset.key);sync(b.dataset.key)});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>{if(pointers.has(e.pointerId)){pointers.delete(e.pointerId);sync(b.dataset.key)}});
 b.addEventListener('click',e=>{if(e.detail!==0||mode!=='play')return;const k=b.dataset.key;
  pointers.set('click-'+k,k);sync(k);setTimeout(()=>{pointers.delete('click-'+k);sync(k)},k==='jump'?215:300)});
}
document.addEventListener('keydown',e=>{
 if(window.mietteArrival?.active)return;
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(mode==='screen'&&e.code==='Escape'&&$('#roofChoiceBack')?.hidden===false){$('#roofChoiceBack').click();return}
 if(mode==='coba-home'&&e.code==='Escape'){menu();$('#cobaEntry')?.focus?.();return}
 if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){if(mode==='play')pause();else if(mode==='pause')$('#primary').click();return}
 if(e.code==='KeyR'&&mode==='play'&&level===2&&!e.repeat){window.chichen.recenter();return}
 if(level>=2&&mode==='play'&&awayKeys.includes(e.code)){e.preventDefault();keys.add(e.code);held.away=true;return;}
 const k=bindings[e.code];if(!k||mode!=='play')return;
 e.preventDefault();keys.add(e.code);sync(k)
});
document.addEventListener('keyup',e=>{if(bindings[e.code]){keys.delete(e.code);if(level>=2&&awayKeys.includes(e.code))held.away=awayKeys.some(k=>keys.has(k));else sync(bindings[e.code])}});
$('#mode').onclick=()=>{
 auto=!auto;$('#mode').textContent=(auto?'Course automatique':'Commandes manuelles')+' · changer';$('#mode').setAttribute('aria-pressed',String(!auto));
};
for(const b of document.querySelectorAll('[data-hero]'))b.onclick=()=>selectRoofHero(Number(b.dataset.hero));
const continueButton=$('#continueAdventure');
if(continueButton)continueButton.onclick=()=>{
 if(window.mietteChapters?.continueAdventure)return window.mietteChapters.continueAdventure();
 if(resumeRoof())return;
 if(window.miettePrologue)return window.miettePrologue.select(hero);
 start(hero);
};
qualityLabel();$('#quality').onclick=()=>setRenderChoice(renderChoices[(renderChoices.indexOf(renderChoice)+1)%renderChoices.length]);
$('#mute').textContent=sound?'♪ Son':'Son off';
window.mietteAudio?.setScene(11);
$('#mute').onclick=soundButton;$('#pause').onclick=pause;
function standalone(){return Boolean(navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)}
function fullState(){const f=standalone()||Boolean(document.fullscreenElement||document.webkitFullscreenElement);$('#full').setAttribute('aria-pressed',String(f));$('#full').setAttribute('aria-label',f?'Réglages plein écran':'Plein écran')}
function fullscreenHelp(){
 prevMode=mode;display('screen');
 panel('AFFICHAGE','Plein écran sur iPhone','Dans Safari, touche Partager, puis Sur l’écran d’accueil et active « Ouvrir comme app web ». Relance Miette depuis son icône pour jouer sans les barres de Safari.\n\nTourne ensuite l’iPhone en paysage pour voir toute la poursuite.','Revenir au jeu',()=>{display(prevMode);if(prevMode==='play'){if(level===1)window.zaci.grace();else if(level===2)window.chichen.grace();else if(level===0)state.gate=Math.max(state.gate,.42)}},'',null);
}
$('#full').onclick=async()=>{
 if(mode==='screen'||mode==='win'||mode==='prologue')return;
 if(document.fullscreenElement){await document.exitFullscreen?.();return}
 if(standalone()){hint('Plein écran · tourne l’iPhone en paysage');return}
 if($('#app').requestFullscreen&&(document.fullscreenEnabled!==false)){
  try{await $('#app').requestFullscreen();fullState();return}catch{}
 }
 fullscreenHelp();
};
document.addEventListener('fullscreenchange',fullState);window.addEventListener('resize',()=>{fullState();$('#rotate').hidden=mode!=='play'||!matchMedia('(orientation: portrait)').matches});
window.addEventListener('pagehide',()=>mietteSave.sync());
window.addEventListener('blur',()=>{clear()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(mode==='play')pause();last=0;debt=0;cinemaDelta=0}else{mietteSave.sync();last=0;drawAt=-Infinity;queueFrame()}});
const query=new URLSearchParams(location.search);
if(query.has('manual'))$('#mode').click();
function prepareOffline(){
 const report=$('#offlineReport'),retry=$('#offlineRetry'),sw=navigator.serviceWorker;
 if(!report||!retry)return;
 function show(text,again=false){report.textContent=text;retry.hidden=!again}
 if(!sw||!window.isSecureContext){show('Le mode hors ligne nécessite une adresse HTTPS ou localhost.');return}
 const build=document.querySelector('meta[name="miette-build"]').content;
 let generation=0,timer;
 const fail=reason=>show('Installation hors ligne interrompue · '+reason,true);
 function verify(repair=false){
  const worker=sw.controller,id=++generation;
  clearTimeout(timer);
  if(!worker){show('Ferme et rouvre le jeu pour activer le mode hors ligne.',true);return}
  const channel=new MessageChannel();
  timer=setTimeout(()=>{
   channel.port1.close();
   if(id===generation)fail('Vérifie la connexion puis réessaie.');
  },repair?90000:12000);
  channel.port1.onmessage=({data})=>{
   channel.port1.close();
   if(id!==generation)return;
   clearTimeout(timer);
   if(data.build!==build){show('Mise à jour prête. Ferme et rouvre le jeu.');return}
   if(data.assetError){fail(data.assetError);return}
   if(data.complete)show('V'+build+' · Jeu et sons disponibles hors ligne · '+data.total+'/'+data.total);
   else fail('Fichiers manquants · '+data.missing.length+' · '+data.missing[0]);
  };
  worker.postMessage(repair?'offline-repair':'offline-status',[channel.port2]);
 }
 async function install(){
  const id=++generation;
  clearTimeout(timer);
  show('Préparation du jeu hors ligne…');
  try{
   const reg=await sw.register('./sw.js',{updateViaCache:'none'});
   if(id!==generation)return;
   const pending=reg.installing||reg.waiting;
   if(!pending){verify();return}
   pending.addEventListener('statechange',()=>{
    if(id!==generation)return;
    if(pending.state==='redundant')fail('Vérifie la connexion ou l’espace disponible.');
    if(pending.state==='activated')verify();
   });
  }catch(error){if(id===generation)sw.controller?verify():fail(error.message)}
 }
 retry.onclick=()=>{
  if(!sw.controller){install();return}
  show('Vérification et réparation du téléchargement…');
  verify(true);
 };
 sw.addEventListener('message',({data})=>{
  if(data?.build!==build)return;
  if(data.assetError){generation++;clearTimeout(timer);fail(data.assetError)}
  else if(data.total)show('Téléchargement · '+data.downloaded+'/'+data.total+' · Garde le jeu ouvert.');
 });
 sw.addEventListener('controllerchange',()=>verify());
 window.addEventListener('online',install);
 window.addEventListener('pageshow',e=>{if(e.persisted)install()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)install()});
 install();
}

prepareOffline();
fullState();campaignRefresh();
window.addEventListener('storage',e=>{if(e.key===CAMPAIGN_KEY){campaignMask|=loadCampaign();campaignRefresh()}});
function frame(ts){
 framePending=false;
 if(document.hidden){last=0;debt=0;return}
 // Cover/menu/journal are DOM-only. No canvas animation or simulation while browsing them.
 if(['menu','coba-home','chapters'].includes(mode)){last=0;debt=0;return}
 if(window.mietteArrival?.active){last=0;debt=0;return}
 const started=now();
 const elapsed=last?Math.max(0,ts-last):0;
 const dt=clip(elapsed/1000,0,.052);last=ts;
 if(resultPose)celebrationTime+=dt;
 const initialMode=mode;
 if(mode==='play'||mode==='screen'||mode==='prologue'){
  debt+=dt;
  while(debt>1/120){tick(1/120);debt-=1/120;if(mode!==initialMode){debt=0;break}}
 }
 if(mode==='screen'&&level===2)window.chichen.cinema(dt);
 if(mode==='prologue')cinemaDelta+=dt;
 const fps=mode==='pause'||mode==='win'?15:renderProfiles[renderTier].fps;
 const interval=1000/fps;
 if(ts>=drawAt-1){
  drawAt=Number.isFinite(drawAt)?Math.max(drawAt+interval,ts-1):ts+interval;
  if(!['menu','coba-home','chapters'].includes(mode)){
   applyRenderQuality();
   if(mode==='prologue'){window.miettePrologue.frame(cinemaDelta);cinemaDelta=0}
   else{
    if(level===1)window.zaci.paint();else if(level===2)window.chichen.paint();else if(level===3)window.coba.paint();else if(level===4)window.tulum.paint();else if(level===5)window.bacalar.paint();else if(level===11)window.mietteEpilogue.paint();else if(level===10)window.holbox.paint();else if(level===9)window.puertoFinale.paint();else if(level===8)window.mietteReef.paint();else if(level>=6)window.chapterFinales.paint();else paint();
    if(resultPose)celebrate();
    if(ts>=hudAt){hudAt=ts+100;update()}
   }
  }
 }
 if(mode==='play'&&elapsed>0)sampleRender(elapsed,now()-started);
 if(!['menu','coba-home','chapters','pause'].includes(mode))queueFrame();
}
queueFrame();
