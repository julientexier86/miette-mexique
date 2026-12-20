'use strict';

window.mietteChapters = (() => {
 const journal = $('#chapterJournal');
 const buttons = [...document.querySelectorAll('[data-journal-chapter]')];
 const rows = [...document.querySelectorAll('[data-journal-level]')];
 const chapters = [
  {
   number: 'I', location: 'Yucatán', title: 'La poursuite de Miette',
   pitch: 'Une photo fait disparaître les couleurs de Valladolid. De la ville à la pyramide, Camille et Clara suivent la pie mécanique pour reprendre le plan du Collectionneur.',
   levels: [
    ['Les Toits de Valladolid', 'Course sur les tuiles', () => typeof selectRoofHero==='function' ? selectRoofHero(hero) : window.miettePrologue ? window.miettePrologue.select(hero) : start(hero), () => true, () => campaignOpen(1)],
    ['Le Cénote Zací', 'Exploration et énigme sous l’eau', () => window.zaci.intro(), () => campaignOpen(1), () => campaignOpen(2)],
    ['L’Aube de Chichén Itzá', 'Course contre la première lumière', () => window.chichen.intro(), () => campaignOpen(2), () => campaignOpen(3)]
   ]
  },
  {
   number: 'II', location: 'Cobá', title: 'La Carte impossible',
   pitch: 'À Cobá, la carte réécrit les chemins de la jungle. Inès connaît les raccourcis et les détours de son ancien maître.',
   levels: [
    ['Les Pistes de la jungle', 'Deux itinéraires à vélo', () => window.coba.intro(), () => campaignOpen(3), () => window.coba.clearingOpen()],
    ['La Clairière des bornes', 'Relier les chemins', () => window.coba.revisitClearing(), () => campaignOpen(3) && window.coba.clearingOpen(), () => window.coba.isComplete(), 'Terminer les Pistes'],
    ['Au pied de Nohoch Mul', 'Deux repères au-dessus de la canopée', () => window.chapterFinales.open(6), () => window.chapterFinales.unlocked(6), () => window.chapterFinales.completed(6)]
   ]
  },
  {
   number: 'III', location: 'Tulum', title: 'Le Signal absent',
   pitch: 'Le feu de la côte s’est éteint. Du ressac aux récifs, il faut rouvrir la passe avant que les bateaux n’arrivent sur les hauts-fonds.',
   levels: [
    ['La Crique du ressac', 'Corniches ou marches découvertes', () => window.tulum.intro(true), tulumOpen, () => window.tulum.passOpen()],
    ['La Passe des récifs', 'Trois signaux au rythme des vagues', () => window.tulum.revisitPass(), () => tulumOpen() && window.tulum.passOpen(), () => window.tulum.isComplete(), 'Atteindre la lanterne'],
    ['Le Quai des trois voiles', 'Une course de ponton en ponton', () => window.chapterFinales.open(7), () => window.chapterFinales.unlocked(7), () => window.chapterFinales.completed(7)]
   ]
  },
  {
   number: 'IV', location: 'Bacalar', title: 'Les Caisses de l’aube',
   pitch: 'La barge du Collectionneur emporte les cartes originales. Sa trace mène de la lagune aux archives de San Felipe.',
   levels: [
    ['La Course à la barge', 'Rapides en canoë et relais en kayak', () => window.bacalar.intro(), () => window.bacalarTrail.unlocked(1), () => window.bacalarTrail.completed(1)],
    ['Les Chenaux des sept couleurs', 'Lire les courants et la carte', () => window.bacalarTrail.open(2), () => window.bacalarTrail.unlocked(2), () => window.bacalarTrail.completed(2)],
    ['Les Archives du fort', 'Deux personnages et deux grilles', () => window.bacalarTrail.open(3), () => window.bacalarTrail.unlocked(3), () => window.bacalarTrail.completed(3)]
   ]
  },
  {
   number: 'V', location: 'Puerto Morelos', title: 'Le Récif des couleurs',
   pitch: 'Le registre de Bacalar donne une adresse au bord du récif. Sous l’eau, trois fanaux portent les traces d’une livraison du Collectionneur.',
   levels: [
    ['Les Fanaux sous l’eau', 'Suivre la manta et rallumer les trois fanaux', () => window.mietteReef.intro(), () => window.mietteReef.unlocked(), () => window.mietteReef.completed(), 'Terminer Bacalar'],
    ['Les Guetteurs de la jetée', 'Lire les fanions et suivre la navette',
     () => window.puertoFinale.open(2), () => window.puertoFinale.unlocked(2), () => window.puertoFinale.completed(2), 'Terminer les Fanaux'],
    ['La Vente des couleurs', 'Deux personnages et trois vitrines contre la montre',
     () => window.puertoFinale.open(3), () => window.puertoFinale.unlocked(3), () => window.puertoFinale.completed(3), 'Terminer les Guetteurs']
   ]
  },
  {
   number: 'VI', location: 'Holbox', title: 'L’Île aux dernières couleurs',
   pitch: 'Le dessin de Miette mène à une île dans la brume. La dernière lanterne attend que Camille, Clara et Inès lui rapportent ses couleurs.',
   levels: [
    ['La Passe des brumes', 'Sauter les vagues et éclairer les balises', () => window.holbox.open(1), () => window.holbox.unlocked(1), () => window.holbox.completed(1), 'Terminer Puerto Morelos'],
    ['Les Reflets de la mangrove', 'Glisser sur le plancton et retrouver deux éclats', () => window.holbox.open(2), () => window.holbox.unlocked(2), () => window.holbox.completed(2), 'Terminer la Passe'],
    ['Le Feu des couleurs', 'Ranimer trois couleurs dans la tour', () => window.holbox.open(3), () => window.holbox.unlocked(3), () => window.holbox.completed(3), 'Terminer la Mangrove']
   ]
  }
 ];
 const discoveries=[
  [...Array.from({length:8},(_,i)=>['anneau-'+(i+1),'Anneau doré '+(i+1)]),...Array.from({length:3},(_,i)=>['toit-cachet-'+(i+1),'Cachet des toits '+(i+1)]),['zaci-grotte','Cachet de la grotte'],['zaci-courant','Cachet du courant'],['zaci-route-1','Passerelle haute'],['zaci-route-2','Échelle du courant'],['temple-carte','Carte derrière le muret'],['temple-glyphes','Les trois glyphes'],['temple-echo','Les dalles d’écho'],['temple-aube','Cachet de l’aube'],['temple-galerie','Cachet de la galerie'],['temple-jungle','Balise de la jungle']],
  [['coba-repere-1','Repère des pistes 1'],['coba-repere-2','Repère des pistes 2'],['coba-repere-3','Repère des pistes 3']],[],[],[],[]
 ];
 for(const entry of mietteSecrets.catalog){const chapter=Number(entry.id.split("-")[1]);discoveries[chapter-1].push([entry.id,entry.name,entry.clue])}
 const targets=[
  ['8 anneaux, 2 chutes max.','Les 2 cachets et les 2 passages','Les 6 découvertes du temple'],
  ['Les 3 repères','Bornes en 1 min 30 depuis la clairière','Sans chute ni erreur'],
  ['Les 2 passages sans nager','Les 3 balises sans erreur','Sans chute ni mauvaise voile'],
  ['8 s de marge depuis la rive','Les 3 chenaux sans erreur','Sans donner l’alerte'],
  ['Sans retour à une cloche','Les 3 signaux sans erreur','Les 3 cartes sans vente manquée'],
  ['Les 3 balises sans récupération','Les 3 éclats de la mangrove','Les 3 couleurs en 30 s']
 ];
 const postcards=[['Valladolid','valladolid-vista.webp'],['Cobá','nohoch-mul-vista.webp'],['Tulum','tulum-quai-vista.webp'],['Bacalar','bacalar-vista.webp'],['Puerto Morelos','puerto-recif.webp'],['Holbox','holbox-brume.webp']];
 const medalNames=['','Bronze','Argent','Or'];
 function result(chapter,index){
  const saved=mietteAwards.get(chapter+'-'+(index+1));
  return {...saved,medal:chapters[chapter-1].levels[index][4]()?Math.max(1,saved.medal):0};
 }
 function recordText(record){
  if(!Number.isFinite(record.best))return '';
  if(record.metric==='margin')return ' · '+record.best.toFixed(1)+' s de marge';
  const seconds=Math.floor(record.best);return ' · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 }
 function feathers(){return chapters.map(chapter=>Boolean(chapter.levels[2][4]()))}
 function updateOverview(number){
  window.mietteArrival?.album?.(feathers());
  mietteAwards.migrate();
  let done=0,gold=0;
  for(let i=1;i<=chapters.length;i++)for(let j=0;j<3;j++){const r=result(i,j);if(r.medal)done++;if(r.medal===3)gold++}
  $('#mapCount').textContent=done+'/18';
  const all=discoveries.flat();const cards=mietteAwards.cards();
  $('#journalTotal').textContent=done+' / 18 niveaux';$('#journalProgress').style.width=(done/18*100)+'%';
  $('#journalGold').textContent=gold+' / 18';$('#journalSecrets').textContent=all.filter(([id])=>mietteAwards.found(id)).length+' / '+all.length;$('#journalCards').textContent=cards+' / 6';
  const chapter=discoveries[number-1],found=chapter.filter(([id])=>mietteAwards.found(id)).length;
  const souvenirs=mietteSecrets.catalog.filter(v=>v.id.startsWith('souvenir-'+number+'-'));
  const seals=Array.from({length:6},(_,i)=>mietteSecrets.catalog.filter(v=>v.id.startsWith('souvenir-'+(i+1)+'-')).every(v=>mietteAwards.found(v.id))).filter(Boolean).length;
  const collected=souvenirs.filter(v=>mietteAwards.found(v.id)).length;
  $('#journalSeal').textContent=(collected===3?'Sceau obtenu':'Souvenirs '+collected+' / 3')+' · '+seals+' / 6 sceaux';
  $('#journalSeal').dataset.earned=String(collected===3);
  $('#journalDiscoveries').hidden=chapter.length===0;$('#journalDiscoveryCount').textContent=found+' / '+chapter.length;
  $('#journalCardCount').textContent=cards+' / 6';
  const list=$('#journalDiscoveryList'),album=$('#journalCardAlbum');
  if(typeof document.createElement!=='function')return;
  list.replaceChildren(...chapter.map(([id,name,clue])=>{const li=document.createElement('li');const checked=mietteAwards.found(id);li.textContent=(checked?'✓  ':'○  ')+name;li.dataset.found=String(checked);if(clue&&!checked){const hint=document.createElement('small');hint.textContent=clue;li.append(hint)}return li}));
  album.replaceChildren(...postcards.map(([name,src],index)=>{
   const figure=document.createElement('figure');figure.dataset.restored=String(index<cards);
   const image=document.createElement('img');image.src='./'+src;image.alt='';image.loading='lazy';const caption=document.createElement('figcaption');caption.textContent=name+(index<cards?' · retrouvée':' · à rendre');figure.append(image,caption);return figure;
  }));
 }
 let selected = 1;

 function tulumOpen() { return campaignOpen(3) && window.coba.isComplete() && window.chapterFinales.proceeds(6); }

 const follow=[
  [()=>resumeRoof()||chapters[0].levels[0][2](),()=>window.zaci.intro(),()=>window.chichen.intro()],
  [()=>window.coba.intro(true),()=>window.coba.revisitClearing(true),()=>window.chapterFinales.open(6,true)],
  [()=>window.tulum.intro(true,true),()=>window.tulum.revisitPass(),()=>window.chapterFinales.open(7,true)],
  [()=>window.bacalar.intro(true),()=>window.bacalarTrail.open(2,true),()=>window.bacalarTrail.open(3,true)],
  [()=>window.mietteReef.intro(true),()=>window.puertoFinale.open(2,true),()=>window.puertoFinale.open(3,true)],
  [()=>window.holbox.open(1,true),()=>window.holbox.open(2,true),()=>window.holbox.open(3,true)]
 ];

 const checkpointNames=[['toits',null,null],['coba-pistes','coba-bornes','finale-6'],['tulum-crique',null,'finale-7'],['barge','bacalar-2','bacalar-3'],['recif','puerto-2','puerto-3'],['holbox-1','holbox-2','holbox-3']];
 function resumeAvailable(chapter,index){
  if(chapter===1&&index===0)return Boolean(savedRoof());
  if(chapter===1&&index===1)return Boolean(mietteSave.getItem('miette-zaci-checkpoint-1'));
  if(chapter===1&&index===2)return !campaignOpen(3)&&Boolean(mietteSave.getItem('miette-chichen-missions-1'));
  if(chapter===3&&index===1){const links=mietteSave.getItem('miette-tulum-passe-v1');return links==='1'||links==='2'}
  const name=checkpointNames[chapter-1][index];
  return name!==null&&gameCheckpoint.get(name)!==null;
 }
 // Store just the launch destination in this tab, never trial achievements.
 let lastTrial='';
 if(window.mietteFree){
  try{lastTrial=sessionStorage.getItem('trial-level')||''}catch{}
  if(!/^(?:[1-6]-[0-2]|final)$/.test(lastTrial))lastTrial='';
 }
 function remember(id){
  if(!window.mietteFree||id===lastTrial)return;
  lastTrial=id;
  try{sessionStorage.setItem('trial-level',id)}catch{}
 }
 function entered(id){
  if(!window.mietteFree)return;
  const fixed=['1-0','1-1','1-2',null,null,null,'2-2','3-2','5-0',null,null,'final'];
  if(fixed[id])return remember(fixed[id]);
  if(id===3)remember(window.coba.snapshot().revealed?'2-1':'2-0');
  if(id===4)remember(window.tulum.snapshot().chart?'3-1':'3-0');
  if(id===5)remember('4-'+(window.bacalarTrail.active()?window.bacalarTrail.snapshot().stage-1:0));
  if(id===9)remember('5-'+(window.puertoFinale.snapshot().stage-1));
  if(id===10)remember('6-'+(window.holbox.snapshot().stage-1));
 }
 function trialTarget(){
  if(!lastTrial)return {label:'Les 18 niveaux',run:()=>open(selected)};
  if(lastTrial==='final')return {label:'Le retour des couleurs',run:()=>window.mietteEpilogue.open(true)};
  const [chapter,index]=lastTrial.split('-').map(Number);
  const entry=chapters[chapter-1].levels[index];
  return {label:entry[0],run:resumeAvailable(chapter,index)?follow[chapter-1][index]:entry[2]};
 }
 function next(){
  if(window.mietteFree)return trialTarget();
  if(window.mietteEpilogue?.completed?.())return {label:'Carnet de Holbox',finished:true,run:()=>open(6)};
  if(window.mietteEpilogue?.available())return {label:'Épilogue · Le retour des couleurs',run:window.mietteEpilogue.open};
  for(let chapter=chapters.length-1;chapter>=0;chapter--){
   const levels=chapters[chapter].levels;
   const stage=levels.findIndex(entry=>entry[3]()&&!entry[4]());
   if(stage>=0)return {label:levels[stage][0],run:follow[chapter][stage]};
  }
  return {label:'Le carnet des chapitres',run:()=>open(selected)};
 }

 function refreshContinue(){
  const target=next();
  const heading=$('#continueHeading');
  if(heading)heading.textContent=window.mietteFree?(lastTrial?'Reprendre mon essai':'Choisir un niveau'):target.finished?'Aventure terminée':'Continuer l’aventure';
  $('#continueLevel').textContent=target.label;
 }
 refreshContinue();

 function open(number) {
  selected = number;
  const chapter = chapters[number - 1];
  display('chapters');
  journal.scrollTop=0;
  $('#audioReport').hidden=true;
  journal.dataset.chapter = String(number);
  $('#journalChapterNumber').textContent = 'CHAPITRE ' + chapter.number + ' · ' + chapter.location.toUpperCase();
  const title = $('#journalTitle');
  title.textContent = chapter.title;
  $('#journalPitch').textContent = chapter.pitch;
  const clips=[
   [['Zací',1],['Chichén Itzá',2]],
   [['La jungle',0],['Nohoch Mul',2]],
   [['La crique',0],['Les trois voiles',2]],
   [['Le canoë',0],['La barge',0]],
   [['Le récif',0]],[['La lanterne',0]]
  ][number-1];
  for(const [index,selector] of ['#arrivalReplay','#arrivalExtra'].entries()){
   const film=$(selector),clip=clips[index];
   if(!film||!window.mietteArrival)continue;
   film.hidden=!clip||(!window.mietteFree&&!chapter.levels[clip[1]][3]());
   if(film.hidden)continue;
   film.textContent='▶ '+clip[0];
   film.setAttribute('aria-label','Revoir la scène · '+clip[0]);
   film.onclick=()=>window.mietteArrival.replay(number,index===1);
  }
  updateOverview(number);
  for (const [i, button] of buttons.entries()) button.setAttribute('aria-pressed', String(i + 1 === number));
  const objectives=$('#objectives');
  objectives?.replaceChildren?.();
  for (const [i, row] of rows.entries()) {
   const [label, detail, action, available, complete, requirement] = chapter.levels[i];
   const unlocked = action && (window.mietteFree || available());
   row.querySelector('strong').textContent = label;
   row.querySelector('.journal-detail').textContent = detail;
   const achievement=row.querySelector('.journal-achievement'),record=result(number,i);
   achievement.textContent=(record.medal?medalNames[record.medal]+recordText(record)+' · ':'')+'Objectif or : '+targets[number-1][i];
   achievement.dataset.medal=String(record.medal);
   const souvenir=mietteSecrets.catalog[(number-1)*3+i];const found=mietteAwards.found(souvenir.id);
   achievement.textContent+=' · '+(found?'Souvenir trouvé':'Souvenir à découvrir');
   if(objectives?.append && document.createElement){
    const item=document.createElement('li');
    const heading=document.createElement('strong');
    heading.textContent=label+' · '+detail;
    item.append(heading,achievement.textContent);
    objectives.append(item);
   }
   const checkpoint=resumeAvailable(number,i);
   row.querySelector('.journal-status').textContent = !action ? 'À venir' : !unlocked ? (requirement || 'Verrouillé') : checkpoint ? 'Reprendre' : complete() ? 'Rejouer' : 'Jouer';
   row.dataset.medal=String(record.medal);
   row.onclick = unlocked ? checkpoint ? follow[number-1][i] : action : null;
   row.disabled = !unlocked;
  }
  const epilogue=$('#journalEpilogue');
  epilogue.hidden=number!==6||!window.mietteEpilogue?.available();
  epilogue.textContent=gameCheckpoint.get('epilogue')!==null?'Reprendre l’épilogue':window.mietteEpilogue?.completed?.()?'Rejouer l’épilogue':'Jouer l’épilogue';
  title.focus?.({ preventScroll: true });
 }

 $('#journalEpilogue').onclick=()=>window.mietteEpilogue.open(gameCheckpoint.get('epilogue')!==null||!window.mietteEpilogue.completed());
 function backupStatus(message){const notice=$('#backupStatus');notice.textContent=message;notice.hidden=false}
 $('#exportAdventure').onclick=()=>{
  const data=JSON.stringify({format:'miette-save-v1',created:new Date().toISOString(),data:mietteSave.snapshot()},null,2);
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='Miette-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);backupStatus('Sauvegarde préparée. Garde ce fichier dans Fichiers.');
 };
 $('#importAdventure').onclick=()=>$('#adventureFile').click();
 $('#adventureFile').onchange=async event=>{
  const file=event.target.files?.[0];event.target.value='';if(!file)return;
  let data;
  try{
   if(file.size>500000)throw Error('Fichier trop volumineux');
   const backup=JSON.parse(await file.text());data=backup.data;
   if(backup.format!=='miette-save-v1'||!data||Array.isArray(data)||typeof data!=='object'||!Object.keys(data).length||Object.keys(data).length>300||Object.entries(data).some(([key,value])=>!/^miette-[a-z0-9-]{1,100}$/.test(key)||typeof value!=='string'||value.length>100000))throw Error('Format inconnu');
   for(const [key,value] of Object.entries(data)){
    if(key==='miette-chapter-one-v1'&&!/^[0-7]$/.test(value))throw Error('Progression');
    if((key==='miette-personnage-v1'||key.startsWith('miette-reprise-hero-v1-'))&&!/^[01]$/.test(value))throw Error('Personnage');
    if(key.startsWith('miette-reprise-v1-')||key.startsWith('miette-award-v1-')||
       key==='miette-chichen-missions-1'||key==='miette-zaci-checkpoint-1'){
     if(JSON.parse(value)===null)throw Error('Sauvegarde vide');
    }
   }
  }catch{backupStatus('Ce fichier ne correspond pas à une sauvegarde Miette.');return}
  if(!window.confirm('Restaurer cette sauvegarde remplacera la progression actuelle sur cet appareil. As-tu gardé une copie de ta partie ?'))return;
  if(!mietteSave.restore(data)){
   backupStatus('Restauration impossible. Tes données de session sont toujours disponibles.');return;
  }
  location.reload();
 };
 if(window.mietteFree){
  $('#exportAdventure').hidden=$('#importAdventure').hidden=true;
  $('#chapterJournalEntry small')?.replaceChildren?.('Accès libre · 18 niveaux');
  $('#journalTotal').parentElement.querySelector('strong').textContent='Essai sans sauvegarde';
  $('#exitTrial').hidden=false;
 }
 $('#chapterJournalEntry').onclick = () => open(selected);
 $('#backMap').onclick=()=>{
  journal.scrollTop=0;
  buttons[selected-1].focus({preventScroll:true});
 };
 $('#logbook').onclick=()=>{
  const pages=$('.log-pages');
  pages.focus({preventScroll:true});
  pages.scrollIntoView({block:'start'});
 };
 $('#journalBack').onclick = () => { menu(); $('#chapterJournalEntry').focus?.(); };
 buttons.forEach((button, i) => { button.onclick = () => open(i + 1); });
 $('#cobaEntry').onclick = () => open(2);
 $('#tulumEntry').onclick = () => open(3);
 $('#bacalarEntry').onclick = () => open(4);
 window.addEventListener('keydown', event => { if (mode === 'chapters' && event.code === 'Escape') $('#journalBack').click(); });
 if (/^[1-6]$/.test(query.get('carnet') || '')) open(Number(query.get('carnet')));

 $('#audioCheck').onclick=()=>window.mietteAudio?.diagnostic?.();
 if(window.mietteFree&&query.get('chapitre')==='4')remember('4-0');
 if(window.mietteFree&&query.get('chapitre')==='5')remember('5-0');
 if(window.mietteFree&&query.get('chapitre')==='6')remember('6-0');
 return { feathers,entered,remember,open,refreshContinue,resumeAvailable,continueAdventure:()=>next().run() };
})();
