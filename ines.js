'use strict';
// Inès uses the original sprite, with separately animated head, book, legs
// and boots. Feet lock during stance and the camera-independent rig also idles.
window.mietteInes=(()=>{
 const parts={
  head:[[39,-1],[112,-1],[112,52],[86,55],[66,53],[51,48],[38,39]],
  body:[[39,42],[57,42],[67,52],[85,51],[91,47],[114,47],[114,93],[89,97],[59,95],[37,83]],
  legs:[[35,85],[115,85],[115,160],[35,160]]
 };
 const boots=[
  {hip:[66,90],knee:[64,114],ankle:[55,140],
   thigh:[[55,86],[78,87],[75,109],[71,119],[48,120],[52,104]],
   shin:[[53,108],[75,111],[69,132],[65,143],[47,144],[44,128]],
   shoe:[[48,134],[69,135],[69,159],[42,160],[40,149]]},
  {hip:[83,90],knee:[85,115],ankle:[86,140],
   thigh:[[70,87],[98,87],[98,120],[74,119],[72,108]],
   shin:[[73,110],[96,110],[96,136],[92,146],[74,143],[71,128]],
   shoe:[[74,135],[93,136],[104,146],[104,159],[70,160],[70,146]]}
 ];
 function patch(p){
  g.save();g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
  g.drawImage(castArt,304,0,152,160,0,0,152,160);g.restore();
 }
 function hinge(part,oldA,oldB,newA,newB){
  const u=Math.atan2(oldB[1]-oldA[1],oldB[0]-oldA[0]);
  const v=Math.atan2(newB[1]-newA[1],newB[0]-newA[0]);
  const stretch=Math.hypot(newB[0]-newA[0],newB[1]-newA[1])/(Math.hypot(oldB[0]-oldA[0],oldB[1]-oldA[1])||1);
  g.save();g.translate(...newA);g.rotate(v);g.scale(stretch,1);g.rotate(-u);g.translate(-oldA[0],-oldA[1]);patch(part);g.restore();
 }
 function bend(a,b,l1,l2){
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.max(2,Math.hypot(dx,dy));
  const d=clip(length,Math.abs(l1-l2)+.05,l1+l2-.05),nx=dx/length,ny=dy/length;
  const n=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-n*n));
  return [a[0]+nx*n+ny*h,a[1]+ny*n-nx*h];
 }
 function draw(x,y,k=1,face=1,opt={}){
  if(!hasArt(castArt))return false;
  const sc=109*k/160,t=opt.t??clock,movement=motionOff?0:clip(opt.pace||0,0,1.14);
  const phase=opt.phase??0,look=motionOff?0:clip(opt.look||0,-1,1);
  const bob=motionOff?0:movement*(Math.cos(phase*Math.PI*4)*1.06-.18)+Math.sin(t*2.7)*.55;
  const sway=motionOff?0:movement*Math.cos(phase*Math.PI*2)*.027;
  const strength=clip(movement,0,1);
  const ground=opt.ground||null;
  if(opt.shadow){g.save();g.translate(x,y-1);g.scale(1,.24);dot(0,0,24*k,'#30263c6a');g.restore()}
  g.save();g.translate(x,y);g.scale(face*sc,sc);g.translate(-76,-160);
  if(movement>.015){
   for(const [i,s] of boots.entries()){
    const step=((phase+(i===0?.12:.62))%1+1)%1;
    const planted=step<.62,swing=planted?0:(step-.62)/.38;
    const dx=movement*(planted?lerp(17,-15,step/.62):lerp(-15,17,smooth(swing)));
    const lift=movement*Math.sin(Math.PI*swing)*12;
    const a=[s.hip[0]+Math.abs(movement)*1.35,s.hip[1]+bob-2*strength];
    const landing=ground?(ground(x+face*(s.ankle[0]+dx-76)*sc)-y)/sc:0;
    const ankle=[s.ankle[0]+dx,s.ankle[1]-lift+landing-2.7*strength];
    const length1=Math.hypot(s.knee[0]-s.hip[0],s.knee[1]-s.hip[1]);
    const length2=Math.hypot(s.ankle[0]-s.knee[0],s.ankle[1]-s.knee[1]);
    const knee=bend(a,ankle,length1+1.4,length2+1.4);
    hinge(s.thigh,s.hip,s.knee,a,knee);
    hinge(s.shin,s.knee,s.ankle,knee,ankle);
    g.save();g.translate(...ankle);g.rotate(planted?0:-.14*Math.sin(Math.PI*swing));g.translate(-s.ankle[0],-s.ankle[1]);patch(s.shoe);g.restore();
   }
  }else patch(parts.legs);
  const lean=movement*.105+sway-look*.014,breath=motionOff?0:Math.sin(t*2.35)*.7;
  g.save();g.translate(76,89+bob);g.rotate(lean);g.translate(-76,-89);
  g.save();g.translate(0,breath);patch(parts.body);g.restore();
  const nod=opt.speaking&&!motionOff?.10*Math.sin(10*t)*smooth((t-.8)/.5)*(1-smooth((t-2.45)/.62)):0;
  g.save();g.translate(77,47+breath);g.rotate(nod-lean*.48+look*.17+(motionOff?0:Math.sin(t*2.12)*.015));
  g.translate(-77,-47);patch(parts.head);g.restore();g.restore();
  g.restore();return true;
 }
 return {draw};
})();
