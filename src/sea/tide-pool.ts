// Rocks, crab and anemone share the same viewport units as the existing beach.
export const tideArt = `
<defs><g id="crabShape" pointer-events="none" fill="#d76c49" stroke="#934f40" stroke-width="1.6">
 <g id="crabLegs" fill="none" stroke-linecap="round"><path d="M-8 0l-7 2 -4 4m11 -3l-5 4 -2 3M8 0l7 2 4 4m-11 -3l5 4 2 3"/></g>
 <path d="M-8 -2l-7 -3q-7 -1 -5 -8l4 4 2 -5q5 5 0 8 M8 -2l7 -3q7 -1 5 -8l-4 4 -2 -5q-5 5 0 8"/>
 <ellipse rx="11" ry="7"/><g fill="#453e39" stroke="none"><circle cx="-5" cy="-7" r="2"/><circle cx="5" cy="-7" r="2"/></g>
</g></defs>
<g id="crabs" pointer-events="none"></g>
<g id="crabRocks"></g>
<g id="anemone">
 <ellipse rx="36" ry="26" cy="-9" fill="transparent"/>
 <path d="M-31 6Q-23 -8 -8 -6Q10 -13 24 -4L32 7Q9 17 -24 12Z" fill="#879f94"/>
 <path d="M-13 3Q-17 -6 -13 -11L13 -11Q16 -3 13 4Q0 10 -13 3Z" fill="#cc857d"/>
 <g id="tentacles" fill="none" stroke-linecap="round"></g>
 <ellipse cy="-7" rx="12" ry="5" fill="#e7a593"/><ellipse cy="-7" rx="4" ry="2" fill="#b76e6c"/>
</g>`;

export const tideLogic = `
const hideouts=[[.16,.65],[.34,.60],[.53,.72],[.72,.62],[.88,.70]];
const crabs=Array.from({length:2},()=>add(el('crabs'),'use',{href:'#crabShape'}));
const shuffledHomes=()=>[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,2);
const stones=hideouts.map((_,i)=>{
 const root=add(el('crabRocks'),'g',{'data-stone':i});
 add(root,'ellipse',{rx:38,ry:22,fill:'transparent'});
 add(root,'ellipse',{cy:6,rx:31,ry:7,fill:'#bd9e70',opacity:.48});
 const lid=add(root,'g',{});
 add(lid,'path',{d:'M-35 2Q-29 -13 -12 -14Q4 -20 22 -11Q33 -7 36 2Q24 11 -4 10Q-30 11 -35 2Z',fill:i?'#92a5a1':'#98ab9e',stroke:'#768c81','stroke-width':1.6});
 add(lid,'path',{d:'M-24 -4Q-11 -15 5 -12M9 -12l5 1',stroke:'#c7d2bd',fill:'none','stroke-width':2.4,'stroke-linecap':'round'});
 return {root,lid};
});
const feelers=Array.from({length:13},(_,i)=>add(el('tentacles'),'path',{
 stroke:['#c17494','#df91ad','#eeafbc'][i%3],'stroke-width':4.5
}));
let crabHomes=shuffledHomes(),flow=0,flowX=-10000,flowY=-10000,withdrawAt=-10,tideTouch=null;
const openStones=new Map(),crabJourneys=new Map();
function flowInfluence(px,py){return Math.max(0,1-Math.hypot(px-flowX,py-flowY)/(240*size))}
const crabRoam=crabs.map((_,i)=>({next:8+i*7+Math.random()*6,start:0,active:false,returning:false,offset:0,sign:i?1:-1,near:false,pauseUntil:0}));
function layoutTidePool(){
 hideouts.forEach(([px,py],i)=>pose(stones[i].root,w*px,h*py,size));
 pose(el('anemone'),w*.23,h*.75,size);
 tideTouch=null;
}
function startTideTouch(e){
 crabRoam.forEach((roam,i)=>{
   if(roam.active && Math.hypot(e.clientX-roam.x,e.clientY-roam.y)<60*size){roam.returning=true;roam.returnAt=time;roam.returnOffset=roam.offset}
 });
 let stone=e.target.closest('[data-stone]');
 if(!stone){
   const index=hideouts.findIndex(([px,py])=>Math.abs(e.clientX-w*px)<56*size && e.clientY>h*py-32*size && e.clientY<h*py+65*size);
   if(index>=0)stone=stones[index].root;
 }
 if(e.target.closest('#anemone')){playCue('anemone',e.clientX);withdrawAt=time;return true}
 if(!stone && (e.target.closest('#star,#fish,#clownfish,#bluefish,#shell,#seaLeaf,[data-baby],[data-weed],#foam') ||
     sand.isPointInFill(new DOMPoint(e.clientX,e.clientY))))return false;
 if(!stone)disturbSchool(e.clientX,e.clientY);
 tideTouch={id:e.pointerId,stone:stone?Number(stone.dataset.stone):-1,x:e.clientX,y:e.clientY};
 sea.setPointerCapture(e.pointerId);return true;
}
function moveTideTouch(e){
 if(tideTouch?.id!==e.pointerId)return false;
 const dx=e.clientX-tideTouch.x,dy=e.clientY-tideTouch.y;
 if(tideTouch.stone>=0){
   if(!openStones.has(tideTouch.stone) && dy < -9*size && Math.abs(dy)>Math.abs(dx)*.6){
     const stoneIndex=tideTouch.stone;
     const index=crabHomes.findIndex((home,i)=>home===stoneIndex && !crabJourneys.has(i));
     const lobsterInside=lobsterShelter===hideouts[stoneIndex] && lobsterHiddenUntil && !lobsterEmerging;
     openStones.set(stoneIndex,{start:time,span:index>=0 || lobsterInside?3.3:1.05});
     if(lobsterInside)lobsterEmerging=true;
     playCue('stone',e.clientX);tideTouch=null;
     if(index>=0){
       crabRoam[index].active=false;
       const reserved=Array.from(crabJourneys.values(),journey=>journey.to);
       const available=hideouts.map((_,i)=>i).filter(i=>!crabHomes.includes(i) && !reserved.includes(i) && !openStones.has(i));
       const to=available.length?available[Math.floor(Math.random()*available.length)]:stoneIndex;
       crabJourneys.set(index,{from:stoneIndex,to,start:time});
     }
   }
 }else if(Math.abs(dx)>4 && Math.abs(dx)>Math.abs(dy)*.8){
   flow=clamp(flow+dx/(75*size),-1,1);
   flowX=e.clientX;flowY=e.clientY;
   tideTouch.x=e.clientX;tideTouch.y=e.clientY;
 }
 return true;
}
function animateTidePool(dt){
 flow*=Math.exp(-dt*.65);
 for(const [index,stone] of openStones){
   if(time-stone.start>=stone.span)openStones.delete(index);
 }
 for(const [index,journey] of crabJourneys){
   if(time-journey.start>=3.3){crabHomes[index]=journey.to;crabJourneys.delete(index)}
 }
 stones.forEach(({lid},i)=>{
   const stone=openStones.get(i),elapsed=stone?time-stone.start:0;
   const lift=stone?Math.max(0,Math.min(1,elapsed/.27,(stone.span-elapsed)/.4)):0;
   lid.setAttribute('transform','translate(0 '+(-20*lift)+') rotate('+(-19*lift)+')');
 });
 crabs.forEach((crab,i)=>{
   let [px,py]=hideouts[crabHomes[i]];
   let step=0;
   const roam=crabRoam[i];
   const near=roam.active && Math.hypot(x-roam.x,y-roam.y)<85*size;
   if(near && !roam.near && time>=meetingUntil){meetingUntil=time+1.2;roam.pauseUntil=meetingUntil}
   roam.near=near;
   if(roam.active && time<roam.pauseUntil){roam.start+=dt;if(roam.returning)roam.returnAt+=dt}
   const journey=crabJourneys.get(i);
   if(!roam.active && !journey && !openStones.has(crabHomes[i]) && time>=roam.next){roam.active=true;roam.returning=false;roam.start=time;roam.sign=Math.sign(x-hideouts[crabHomes[i]][0]*w)||1}
   if(roam.active && !journey){
     const age=time-roam.start;
     if(roam.returning)roam.offset=roam.returnOffset*(1-clamp((time-roam.returnAt)/.65,0,1));
     else {
       const peek=clamp(age/2,0,1),returning=clamp((age-4)/4,0,1);
       roam.offset=(peek*peek*(3-2*peek))*(1-returning*returning*(3-2*returning))*48*roam.sign;
     }
     if((roam.returning && time-roam.returnAt>=.65)||age>=8){roam.active=false;roam.offset=0;roam.next=time+12+Math.random()*15}
     step=Math.abs(roam.offset)*.65;
     px+=roam.offset*size/w;
   }
   if(journey){
     const t=clamp((time-journey.start-.65)/2.15,0,1), progress=t*t*(3-2*t);
     const destination=hideouts[journey.to];
     px+=(destination[0]-px)*progress;
     py+=(destination[1]-py)*progress;
     step=Math.sin(Math.PI*t)*30*size;
   }
   roam.x=px*w;roam.y=py*h+step;
   if((roam.active || journey) && Number.isFinite(roam.trailX) && Math.hypot(roam.x-roam.trailX,roam.y-roam.trailY)>18*size && sand.isPointInFill(new DOMPoint(roam.x,roam.y))){
     const mark=add(el('crabTracks'),'path',{d:'M-5 -3 l-2 -2 M-5 3 l-2 2 M5 -3 l2 -2 M5 3 l2 2',fill:'none',stroke:'#ad895d','stroke-width':1.3,'stroke-linecap':'round','pointer-events':'none'});
     ripples.push({n:mark,x:roam.x,y:roam.y,start:time,duration:7,scale:1,opacity:.4});
     roam.trailX=roam.x;roam.trailY=roam.y;
   }else if(!Number.isFinite(roam.trailX) || (!roam.active && !journey)){roam.trailX=roam.x;roam.trailY=roam.y}
   pose(crab,roam.x,roam.y,size);
 });
 const age=time-withdrawAt;
 feelers.forEach((arm,i)=>{
   const f=i/12, reach=clamp((age-.35-f*.7)/1.15,0,1);
   const contraction=Math.min(1,age/.15)*(1-reach),length=1-contraction*.86;
   const base=(f-.5)*21,tip=base+(f-.5)*30*length;
   const high=-8-(14+Math.sin(f*Math.PI)*14)*length;
   const wave=Math.sin(time*1.6+i*.75)*3*length;
   arm.setAttribute('d','M'+base+' -6 Q'+(base+wave)+' '+(high+5)+' '+(tip+wave)+' '+high);
 });
}
`;
