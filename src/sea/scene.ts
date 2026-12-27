import { tideArt, tideLogic } from './tide-pool';
import { discoveryArt, discoveryLogic } from './discoveries';
import cues from './cues.json';
import naturalCues from './natural-cues.json';
import interactionCues from './interaction-cues.json';

// Draw in viewport units so that touch coordinates and the visible shapes share one space.
export const scene = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>*{touch-action:none}html,body,svg{margin:0;width:100%;height:100%;overflow:hidden;background:#8dded4;user-select:none}svg{display:block}</style>
<svg xmlns="http://www.w3.org/2000/svg" id="sea">
<defs>
 <linearGradient id="water" x2=".3" y2="1"><stop stop-color="#36bec8"/><stop offset=".48" stop-color="#93e3d5"/><stop offset=".78" stop-color="#f4d995"/><stop offset="1" stop-color="#ffe5a6"/></linearGradient>
 <linearGradient id="sand" x2=".2" y2="1"><stop stop-color="#eed397"/><stop offset=".5" stop-color="#ffe6ae"/><stop offset="1" stop-color="#efc279"/></linearGradient>
 <linearGradient id="arm" x2="1" y2=".4"><stop stop-color="#ed813d"/><stop offset=".55" stop-color="#ffac52"/><stop offset="1" stop-color="#ef783b"/></linearGradient>
 <linearGradient id="glint"><stop stop-color="#fff9d9" stop-opacity="0"/><stop offset=".36" stop-color="#fff9d9"/><stop offset=".65" stop-color="#fff8d2"/><stop offset="1" stop-color="#fff9d9" stop-opacity="0"/></linearGradient>
 <clipPath id="sandClip"><path id="sandOutline"/></clipPath>
 <pattern id="grain" width="83" height="57" patternUnits="userSpaceOnUse"><g fill="#c6985f" opacity=".42"><ellipse cx="12" cy="16" rx="2" ry="1"/><circle cx="18" cy="13" r="1"/><ellipse cx="60" cy="42" rx="3" ry="1.2"/></g><path d="M28 33q7 -4 15 -2" fill="none" stroke="#fff4cc" stroke-width="2"/></pattern>
</defs>
<rect width="100%" height="100%" fill="url(#water)"/><g id="scenery"></g><g id="crabTracks" pointer-events="none"></g>${discoveryArt}${tideArt}<g id="ripples" pointer-events="none"></g>
<g id="star"><circle r="105" fill="transparent"/><g id="tipShadows" pointer-events="none"></g><g id="arms"></g><circle id="center" r="25" fill="#ffa14c"/><g id="freckles" pointer-events="none"></g></g>
<g id="fish"><g id="tail"><path d="M-13 -2 Q-41 -27 -36 -4 Q-40 22 -14 5Z" fill="#ffc445" stroke="#bb721e" stroke-width="2"/></g><path d="M-24 0 Q-15 -24 6 -19 Q23 -17 30 0 Q14 22 -7 18 Q-19 14 -24 0Z" fill="#ffac32" stroke="#c87a24" stroke-width="2"/><path d="M-7 0q-13 -8 -12 3q4 9 12 -3" fill="#ed8026"/><circle cx="17" cy="-4" r="3.4" fill="#39423a"/></g>
<g id="clownfish"><path id="clownTail" d="M-18 0L-36 -14Q-42 0 -36 14Z" fill="#ed7829" stroke="#a65125" stroke-width="2"/><path d="M-24 0Q-18 -21 4 -19Q23 -18 30 0Q20 19 2 19Q-18 20 -24 0Z" fill="#ff8a30" stroke="#a65125" stroke-width="2"/><path d="M-14 -17Q-8 0 -14 17M3 -18Q9 0 3 18" fill="none" stroke="#fff8e9" stroke-width="6"/><circle cx="19" cy="-4" r="3" fill="#273c3a"/></g>
<g id="bluefish"><path id="blueTail" d="M-18 0L-37 -14L-37 14Z" fill="#ffd645" stroke="#245a8d" stroke-width="2"/><path d="M-25 0Q-17 -21 3 -19Q24 -17 30 0Q23 18 3 19Q-18 20 -25 0Z" fill="#258ed4" stroke="#245a8d" stroke-width="2"/><path d="M-18 -10Q-3 -19 12 -11Q-3 -8 0 5Q-13 7 -18 -10Z" fill="#174b89"/><circle cx="19" cy="-4" r="3" fill="#273c3a"/></g>
<g id="shell"><path d="M0 0 Q-35 1 -43 23 Q-48 38 -32 39 Q-29 54 -14 49 Q-2 63 10 50 Q25 56 32 42 Q50 41 43 25 Q32 4 0 0Z" fill="#bc6268" stroke="#9c5760" stroke-width="3"/><path d="M0 1L-32 36 M0 1L-15 46 M0 1L1 50 M0 1L17 46 M0 1L32 37" fill="none" stroke="#a95560" stroke-width="3" pointer-events="none"/><circle id="pearl" cx="0" cy="18" r="11" fill="#fff6df" stroke="#dfc4b8" stroke-width="2"/><circle cx="-4" cy="14" r="3" fill="white" pointer-events="none"/><g id="lid"><path d="M0 0 Q-35 1 -43 23 Q-48 38 -32 39 Q-29 54 -14 49 Q-2 63 10 50 Q25 56 32 42 Q50 41 43 25 Q32 4 0 0Z" fill="#ffaba8" stroke="#b66570" stroke-width="3"/><path d="M0 1L-32 36 M0 1L-15 46 M0 1L1 50 M0 1L17 46 M0 1L32 37" fill="none" stroke="#f08892" stroke-width="3"/><g id="lidInside" visibility="hidden" pointer-events="none"><path d="M0 0 Q-35 1 -43 23 Q-48 38 -32 39 Q-29 54 -14 49 Q-2 63 10 50 Q25 56 32 42 Q50 41 43 25 Q32 4 0 0Z" fill="#bc6268" stroke="#9c5760" stroke-width="3"/><path d="M0 1L-32 36 M0 1L-15 46 M0 1L1 50 M0 1L17 46 M0 1L32 37" fill="none" stroke="#a95560" stroke-width="3"/></g></g></g>
<g id="foam"></g></svg><script>
const el=id=>document.getElementById(id), sea=el('sea'), tau=Math.PI*2;
function add(parent,tag,attrs){
 const n=document.createElementNS(sea.namespaceURI,tag);
 for(const key in attrs)n.setAttribute(key,attrs[key]);
 parent.appendChild(n);return n;
}
const pose=(n,x,y,s=1)=>n.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
let w,h,size,x,y,vx=0,vy=0,target=null,time=0,fishX=.62,direction=1,alarm=0,closed=0;
let fishY=.27, heading=0, escapeAngle=0, tailPhase=0;
const extraFish=[{id:'clownfish',x:.1,y:.20,dir:1,speed:26},{id:'bluefish',x:.9,y:.36,dir:-1,speed:23}];
const weedOpen=[0,0],weedBend=[0,0];
let weedTouch=null, shellOpen=0,shellHoldUntil=0,lastStarMark=0, meetingUntil=0, starAngle=0, pearlTouched=-10;
let lastInteraction=0,restAmount=0,lastSecret=-20,sandDistance=0,lastSandPoint=null,secretTried=false;
const sandGrains=[];
const bands=[], arms=[], bubbles=[], weeds=[], ripples=[];
let ventX,ventY,sand;
${discoveryLogic}
${tideLogic}
const cueData=${JSON.stringify(cues)}, naturalCueData=${JSON.stringify(naturalCues)}, interactionCueData=${JSON.stringify(interactionCues)};
let audioCtx, decoded={}, ambienceStarted=false;
const lastCue={}, activeCues=new Set();
function unlockAudio(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine)return;
 if(!audioCtx){
   audioCtx=new AudioEngine();
   for(const [name,data] of Object.entries({...cueData,...naturalCueData,...interactionCueData})){
     const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
     decoded[name]=audioCtx.decodeAudioData(bytes.buffer).catch(()=>null);
   }
 }
 if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
 if(!ambienceStarted){
   ambienceStarted=true;
   decoded.underwater.then(buffer=>{
     if(!buffer)return;
     const source=audioCtx.createBufferSource(), gain=audioCtx.createGain();
     source.buffer=buffer;source.loop=true;gain.gain.value=.30;
     source.connect(gain).connect(audioCtx.destination);source.start();
   }).catch(()=>{});
 }
}
sea.addEventListener('pointerdown',unlockAudio,true);
sea.addEventListener('pointerdown',()=>{lastInteraction=time},true);
sea.addEventListener('touchend',unlockAudio,true);
async function playCue(name,px){
 if(!audioCtx)return;
 const natural=name==='sand'||name==='star';
 const now=performance.now(), cooldown={sand:900,star:2400};
 if(natural && (activeCues.has(name)||now-(lastCue[name]||-Infinity)<cooldown[name]||activeCues.size>=2))return;
 if(natural){lastCue[name]=now;activeCues.add(name)}
 try{
   await audioCtx.resume();
   const source=audioCtx.createBufferSource(), pan=audioCtx.createStereoPanner(), gain=audioCtx.createGain();
   source.buffer=await decoded[name];if(!source.buffer){activeCues.delete(name);return}
   pan.pan.value=clamp(px/w*2-1,-1,1);gain.gain.value=(({sand:.18,stone:.40,star:.14,shell:1.2,bubble:.3,fish:.22,snail:.22,anemone:.22,weed:.25,leaf:.25})[name]??.45)*(name==='stone'?1.95:.7);
   source.connect(pan).connect(gain).connect(audioCtx.destination);
   source.onended=()=>{activeCues.delete(name);source.disconnect();pan.disconnect();gain.disconnect()};source.start();
 }catch{activeCues.delete(name)}
}
function touchSand(px,py,first){
 target=[px,py];
 if(!sand.isPointInFill(new DOMPoint(px,py)))return;
 if(first){sandDistance=0;lastSandPoint=[px,py];secretTried=false}
 else if(lastSandPoint){
   sandDistance+=Math.hypot(px-lastSandPoint[0],py-lastSandPoint[1]);lastSandPoint=[px,py];
   if(!secretTried && sandDistance>90*size && time-lastSecret>8){
     secretTried=true;
     if(Math.random()<.6){revealSandSecret(px,py);lastSecret=time}
   }
 }
 playCue('sand',px);
 if(!first && sandGrains.length<80 && (!sandGrains.length || time-sandGrains[sandGrains.length-1].start>.055)){
   for(let i=0;i<3;i++){
     const n=add(el('ripples'),'circle',{r:(.7+Math.random())*size,fill:'#bb965e',opacity:.7});
     sandGrains.push({n,x:px+(Math.random()-.5)*14*size,y:py,start:time,dx:(Math.random()-.5)*15*size,dy:(9+Math.random()*13)*size});
   }
 }
 const prev=ripples[ripples.length-1];
 if(!first && prev && (time-prev.start<.07 || Math.hypot(px-prev.x,py-prev.y)<10*size))return;
 const n=add(el('ripples'),'g',{fill:'none','stroke-linecap':'round'});
 add(n,'path',{d:'M-12 0 Q-6 6 2 4 M5 3 Q9 2 11 -1',stroke:'#bd8e55','stroke-width':2});
 add(n,'path',{d:'M-10 2 Q-5 6 0 5 M8 -4 l2 -1',stroke:'#fff5d1','stroke-width':2});
 pose(n,px,py,size);ripples.push({n,x:px,y:py,start:time});
}
function revealSandSecret(px,py){
 const mark=add(el('ripples'),'g',{'pointer-events':'none'});
 if(Math.random()<.5){
   add(mark,'path',{d:'M-13 5 Q-12 -5 -7 -6 Q-5 -12 0 -9 Q5 -12 7 -6 Q12 -5 13 5 Q0 9 -13 5Z',fill:'#f7dfc5',stroke:'#bf9874','stroke-width':1.4});
   add(mark,'path',{d:'M0 6 L-8 -4 M0 6 L0 -8 M0 6 L8 -4',fill:'none',stroke:'#d3ad8b','stroke-width':1});
 }else{
   add(mark,'path',{d:'M-12 2 Q-6 -5 0 1 Q6 -5 12 2 M-8 6 Q0 2 8 6',fill:'none',stroke:'#b99369','stroke-width':2,'stroke-linecap':'round'});
 }
 pose(mark,px,py,size);ripples.push({n:mark,x:px,y:py,start:time,duration:5,scale:1,secret:true});
}
for(let i=0;i<5;i++){
 const group=add(el('arms'),'g',{'data-arm':i,transform:'rotate('+i*72+')'});
 const path=add(group,'path',{d:'M-22 -13 Q-16 -34 -6 -75 Q0 -89 6 -74 Q16 -36 22 -13 Q0 4 -22 -13Z',fill:'#ff9b49',stroke:'#d07736','stroke-width':2});
 const dots=add(group,'g',{'pointer-events':'none'});
 for(let j=0;j<8;j++)add(dots,'circle',{cx:(j%2?1:-1)*(6-j*.55),cy:-25-j*6.6,r:3.6-j*.28,fill:'#ffe388'});
 const axis=add(el('tipShadows'),'g',{transform:'rotate('+i*72+')'});
 const shadow=add(axis,'ellipse',{rx:5,ry:10,cy:-70,fill:'#a16d40',opacity:0});
 arms.push({path,dots,shadow,lift:0});
}
for(let i=0;i<15;i++)add(el('freckles'),'circle',{cx:Math.cos(i*2.4)*Math.sqrt(i)*5,cy:Math.sin(i*2.4)*Math.sqrt(i)*5,r:2.7,fill:'#ffe38b'});
function resize(){
 const oldW=w,oldH=h;w=innerWidth;h=innerHeight;size=clamp(Math.min(w,h)/470,.58,1.45);
 x=oldW?x*w/oldW:w*.47;y=oldH?y*h/oldH:h*.65;
 const bg=el('scenery');bg.replaceChildren();
 for(let i=0;i<18;i++)add(bg,'path',{d:'M'+(i*w/14-w*.2)+' 0 l'+w*.11+' '+h*.26+' l'+(-w*.06)+' '+(-h*.26),fill:'#fffada',opacity:i%3===0?.13:.04});
 const beach='M0 '+h*.51+' Q'+w*.21+' '+h*.37+' '+w*.5+' '+h*.49+' T'+w+' '+h*.39+' V'+h+' H0Z';
 sand=add(bg,'path',{d:beach,fill:'url(#sand)'});add(bg,'path',{d:beach,fill:'url(#grain)'});
 el('sandOutline').setAttribute('d',beach);
 const light=add(bg,'g',{'clip-path':'url(#sandClip)','pointer-events':'none'});
 bands.length=0;
 [[.04,.57,.25],[.57,.53,.34],[.25,.76,.28],[.70,.70,.24],[.03,.91,.32],[.48,.93,.22]].forEach(([left,top,span])=>{
   const strip=add(light,'g',{transform:'translate('+w*left+' '+h*top+') scale('+w*span/100+' '+size+')'});
   bands.push(add(strip,'path',{d:'M0 3 Q24 -7 47 -1 T100 0 Q72 9 47 1 Q23 -4 0 3Z',fill:'url(#glint)'}));
 });
 setupDiscoveries(bg);layoutTidePool();
 weeds.length=0;
 for(let k=0;k<2;k++){
 const g=add(bg,'g',{'data-weed':k});g.setAttribute('transform','translate('+(k?w:w*.02)+' '+h*(k?.51:.73)+') scale('+(k?-size:size)+' '+size+')');
 const leaves=add(g,'g',{}), leafParts=[];weeds.push({leaves,leafParts});
 for(let i=0;i<7;i++)leafParts.push(add(leaves,'path',{d:'M0 0 Q'+(i*11-25)+' -30 '+(i*9-20)+' -56 t'+(i*4-12)+' '+(-25-i*6)+' Q'+(i*17-22)+' -60 '+(i*5)+' 0Z',fill:['#4ba77b','#69bb77','#308f79'][i%3]}));
 for(let i=0;i<4;i++)add(g,'ellipse',{cx:i*18-12,cy:3-i%2*6,rx:21-i,ry:13-i,fill:['#79a8a0','#97b5a1'][i%2]});
 }
 ventX=w*.02+90*size;ventY=h*.73+7*size;
 const vent=add(bg,'g',{});pose(vent,ventX,ventY,size);
 add(vent,'ellipse',{cx:0,cy:6,rx:32,ry:7,fill:'#bd9f72',opacity:.55});
 add(vent,'path',{d:'M-20 5 Q-8 -10 10 -3 L23 7Z',fill:'#354e4e'});
 add(vent,'path',{d:'M-35 4 Q-36 -6 -25 -14 Q-18 -19 -10 -15 L-3 -5 L-9 5 Q-23 9 -35 4Z',fill:'#799790'});
 add(vent,'path',{d:'M2 4 L7 -4 Q16 -12 23 -8 Q33 -5 34 5 Q23 11 6 8Z',fill:'#a0b2a2'});
 add(vent,'path',{d:'M-30 -5 Q-23 -16 -16 -14 M11 -4 Q18 -10 24 -6',fill:'none',stroke:'#bdcabc','stroke-width':2});
 pose(el('shell'),w*.85,h*.86,size);
}
resize();onresize=resize;
function bubble(split=false,bx=ventX,by=ventY-3*size){
 const r=(split?4:6+Math.random()*7)*size;
 const n=add(el('foam'),'g',{}),b={n,x:bx,y:by,r,drift:Math.random()*8-4,speed:(split?34:23)*size};
 add(n,'circle',{r,fill:'#a5efea','fill-opacity':.65,stroke:'#e2fff8','stroke-width':1.7});
 add(n,'circle',{cx:-r*.27,cy:-r*.34,r:r*.22,fill:'white'});
 add(n,'circle',{r:Math.max(r,16),fill:'transparent'});
 n.onpointerdown=e=>{e.stopPropagation();playCue('bubble',b.x);remove(b);if(!split)for(let j=-1;j<=1;j++)bubble(true,b.x+j*r*.65,b.y+Math.abs(j)*4)};
 bubbles.push(b);
}
function remove(b){b.n.remove();bubbles.splice(bubbles.indexOf(b),1)}
let pointer=null, wanderTarget=null, wanderUntil=0, nextWander=10;
sea.onpointerdown=e=>{
 lastInteraction=time;
 wanderTarget=null;nextWander=time+10+Math.random()*8;
 if(!e.isPrimary && !e.target.closest('[data-arm]'))return;
 const starHit=e.target.closest('#star');
 if(starHit){
   const arm=e.target.closest('[data-arm]');
   if(arm)arms[+arm.dataset.arm].lift=1;
   if(e.isPrimary){clearTrail();target=null;drawing=true;pointer=e.pointerId;sea.setPointerCapture(pointer)}
   return;
 }
 if(e.target.closest('#lobster')){startLobsterShelter(e.clientX);return}
 if(e.isPrimary){
   const fishNear=Math.hypot(e.clientX-fishX*w,e.clientY-fishY*h)<70*size;
   if(fishNear && !e.target.closest('#fish')){direction=e.clientX<fishX*w?1:-1;alarm=1}
   extraFish.forEach(f=>{if(Math.hypot(e.clientX-f.x*w,e.clientY-(f.renderY??f.y*h))<65*size){f.dir=e.clientX<f.x*w?1:-1;f.alarm=1}});
   if(startTideTouch(e))return;
 }
 if(e.target.closest('#pearl') && shellOpen>.55){
   if(time-pearlTouched>1){pearlTouched=time;bubble(false,w*.85,h*.86+18*size)}
   return;
 }
 const hit=e.target.closest('[data-arm],#fish,#clownfish,#bluefish,#shell,#snail,#center,[data-weed],[data-baby],#seaLeaf');
 if(hit?.id==='seaLeaf'){leafSpin=1;playCue('leaf',e.clientX);return}
 if(hit?.id==='snail'){if(time>=snailHideUntil)playCue('snail',e.clientX);snailHideUntil=time+3;return}
 if(hit?.hasAttribute('data-weed')||hit?.hasAttribute('data-baby')){
   if(hit.hasAttribute('data-weed')){playCue('weed',e.clientX);weedOpen[+hit.dataset.weed]=1;weedTouch={id:e.pointerId,side:+hit.dataset.weed,x:e.clientX};sea.setPointerCapture(e.pointerId)}
   if(crossing<0 && (hit.hasAttribute('data-baby') || +hit.dataset.weed===babySide))crossing=0;
   return;
 }
 if(hit?.id==='fish'){
   playCue('fish',e.clientX);
   const awayX=fishX*w-e.clientX, awayY=fishY*h-e.clientY;
   direction=awayX===0?direction:Math.sign(awayX);
   escapeAngle=Math.atan2(Math.abs(awayY)>3?awayY:12,direction*Math.max(10,Math.abs(awayX)));
   alarm=1;
 }
 else if(hit?.id==='clownfish'||hit?.id==='bluefish'){const f=extraFish.find(f=>f.id===hit.id);f.dir=e.clientX<f.x*w?1:-1;f.alarm=1;playCue('fish',e.clientX)}
 else if(hit?.id==='shell'){
   if(time>=shellHoldUntil){
     const colors=['#fff6df','#fff6df','#fff6df','#f9d9e8','#d8f2ed','#e5dcfa'];
     el('pearl').setAttribute('fill',colors[Math.floor(Math.random()*colors.length)]);
   }
   shellHoldUntil=time+5;playCue('shell',e.clientX)
 }
 else {if(disturbSchool(e.clientX,e.clientY))return;clearTrail();pointer=e.pointerId;sea.setPointerCapture(pointer);touchSand(e.clientX,e.clientY,true)}
};
sea.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')lastInteraction=time;if(weedTouch?.id===e.pointerId){weedBend[weedTouch.side]=clamp((e.clientX-weedTouch.x)/size,-30,30);return}if(moveTideTouch(e)||pointer!==e.pointerId)return;if(drawing)extendTrail(e.clientX,e.clientY);else touchSand(e.clientX,e.clientY,false)};
sea.onpointerup=sea.onpointercancel=e=>{if(weedTouch?.id===e.pointerId)weedTouch=null;if(tideTouch?.id===e.pointerId)tideTouch=null;if(e.pointerId===pointer){if(drawing && e.type==='pointercancel')clearTrail();drawing=false;pointer=null;target=null}};
let last=0,nextBubble=0,burstLeft=0;
function frame(now){
 const dt=Math.min(.04,(now-last)/1000);last=now;time+=dt;
 const r=86*size*.8,minY=Math.min(h-r,h*.51+r);
 animateTidePool(dt);updateSeaVisitors(dt);drift(dt);followTrail();
 const busy=pointer!==null || drawing || waypoints.length>0 || target!==null || weedTouch || tideTouch;
 if(busy)wanderTarget=null;
 if(wanderTarget && (time>=wanderUntil || Math.hypot(wanderTarget[0]-x,wanderTarget[1]-y)<5*size)){
   wanderTarget=null;nextWander=time+12+Math.random()*12;
 }
 if(!busy && !wanderTarget && time>=nextWander && time-lastInteraction>=10){
   const angle=Math.random()*tau,dist=(35+Math.random()*45)*size;
   wanderTarget=[clamp(x+Math.cos(angle)*dist,r,w-r),clamp(y+Math.sin(angle)*dist,minY,h-r)];
   wanderUntil=time+4+Math.random()*2;
 }
 const destination=target||wanderTarget;
 let dx=destination?clamp(destination[0],r,w-r)-x:0,dy=destination?clamp(destination[1],minY,h-r)-y:0;
 const distance=Math.hypot(dx,dy),gain=Math.min(target?2.2:.9,(target?135:24)*size/(distance||1)),ease=1-Math.exp(-dt*5);
 vx+=(dx*gain-vx)*ease;vy+=(dy*gain-vy)*ease;
 x=clamp(x+vx*dt,r,w-r);y=clamp(y+vy*dt,minY,h-r);
 const speed=Math.hypot(vx,vy),angleTarget=speed>2*size?clamp(vx/(speed||1)*12,-12,12):0;
 starAngle+=(angleTarget-starAngle)*(1-Math.exp(-dt*3));
 el('star').setAttribute('transform','translate('+x+' '+y+') rotate('+starAngle+') scale('+(size*.65)+')');
 if(Math.hypot(vx,vy)>10*size && time-lastStarMark>.18){
   playCue('star',x);
   const mark=add(el('ripples'),'path',{d:'M-9 0 Q-3 3 2 1 M4 1 Q7 1 9 -1',fill:'none',stroke:'#b98d5e','stroke-width':1.3});
   ripples.push({n:mark,x:x-vx*.14,y:y-vy*.14,start:time,duration:4,scale:1});lastStarMark=time;
 }
 const resting=time-lastInteraction>8 && pointer===null && !weedTouch && !tideTouch && !target && !wanderTarget && !drawing && Math.hypot(vx,vy)<2*size;
 restAmount+=(Number(resting)-restAmount)*(1-Math.exp(-dt*1.5));
 arms.forEach((a,i)=>{
 a.lift=Math.max(0,a.lift-dt*1.65);
 const lift=Math.sin(a.lift*Math.PI),bend=Math.sin(time*2+i*2)*Math.min(4,Math.hypot(vx,vy)*.07)+lift*8;
 const tip=-83+lift*12+restAmount*(1+Math.sin(time*1.2+i*.8))*2;
 const armTransform='skewX('+(-bend*.7).toFixed(3)+') scale(1 '+(-tip/83).toFixed(3)+')';
 a.path.setAttribute('transform',armTransform);
 a.shadow.setAttribute('cx',bend*.5+lift*2);
 a.shadow.setAttribute('ry',8+lift*7);
 a.shadow.setAttribute('opacity',lift*.38);
 a.dots.setAttribute('transform',armTransform);
 });
 alarm=Math.max(0,alarm-dt*.78);
 if(sharkActive && Math.hypot((fishX-sharkX)*w,(fishY-.23)*h)<180*size){direction=fishX<sharkX?-1:1;escapeAngle=fishY<.23?-1:1;alarm=1}
 if(fishX<-.10)direction=1;
 if(fishX>1.10)direction=-1;
 const cruiseY=clamp((.27-fishY)*5+Math.sin(time*.65)*.35,-.8,.8);
 const dyFish=cruiseY*(1-alarm)+Math.sin(escapeAngle)*alarm;
 fishX+=direction*(21+alarm*70)*size*dt/w;
 fishY=clamp(fishY+dyFish*25*size*dt/h,.12,.43);
 const tilt=clamp(dyFish*12,-18,18);
 el('fish').setAttribute('transform','translate('+fishX*w+' '+fishY*h+') scale('+(direction*size)+' '+size+') rotate('+tilt*direction+')');
 extraFish.forEach((f,i)=>{
   f.alarm=Math.max(0,(f.alarm||0)-dt*.78);
   if(sharkActive && Math.hypot((f.x-sharkX)*w,(f.y-.23)*h)<180*size){f.dir=f.x<sharkX?-1:1;f.alarm=1}
   const pause=.72+.28*Math.sin(time*.55+i);
   f.x+=f.dir*(f.speed*pause+f.alarm*70)*size*dt/w;
   if(f.x>1.1)f.dir=-1;
   if(f.x<-.1)f.dir=1;
   f.renderY=f.y*h+Math.sin(time*.43+i)*20*size;
   el(f.id).setAttribute('transform','translate('+(f.x*w)+' '+f.renderY+') scale('+(f.dir*size*.85)+' '+(size*.85)+')');
   f.tailPhase=(f.tailPhase||0)+dt*(7+f.alarm*12);
   el(i?'blueTail':'clownTail').setAttribute('transform','rotate('+(Math.sin(f.tailPhase)*(4+f.alarm*10))+' -18 0)');
 });
 tailPhase+=dt*(7+alarm*12);
 el('tail').setAttribute('transform','rotate('+Math.sin(tailPhase)*(6+alarm*15)+' -20 0)');
 bands.forEach((band,i)=>{
   const phase=time*.25+i*1.9;
   band.setAttribute('transform','translate('+Math.sin(phase)*9+' '+Math.cos(phase*.8)*4+')');
   band.setAttribute('opacity',.31+Math.sin(phase)*.09);
 });
 const shellTarget=time<shellHoldUntil?1:0;
 shellOpen+=(shellTarget-shellOpen)*(1-Math.exp(-dt*(shellTarget?1.1:7)));
 el('lid').setAttribute('transform','scale(1 '+(1-2*shellOpen)+')');
 el('lidInside').setAttribute('visibility',shellOpen>.5?'visible':'hidden');
 const pearlPulse=Math.max(0,1-(time-pearlTouched)/.9),pearlScale=1+pearlPulse*.15*Math.sin((time-pearlTouched)*12);
 el('pearl').setAttribute('transform','translate(0 18) scale('+pearlScale+') translate(0 -18)');
 el('pearl').setAttribute('stroke',pearlPulse>0?'#fffbea':'#dfc4b8');
 const current=.7+Math.sin(time*1.15)*.55+flow*3;
 weeds.forEach(({leaves,leafParts},i)=>{
   weedOpen[i]=Math.max(0,weedOpen[i]-dt*.65);
   const spread=Math.sin(Math.PI*weedOpen[i]);
   weedBend[i]*=Math.exp(-dt*1.8);
   const nearbyFlow=flow*flowInfluence(i?w:w*.02,h*(i?.51:.73));
   leaves.setAttribute('transform','skewX('+((i?1:-1)*((.7+Math.sin(time*.65)*.55)*7+weedBend[i]+nearbyFlow*24))+')');
   leafParts.forEach((leaf,j)=>leaf.setAttribute('transform','rotate('+((j-3)*spread*8+Math.sin(time*.55+j*.7)*2)+')'));
 });
 if(time>=nextBubble){
   if(!burstLeft)burstLeft=Math.random()<.5?2:3;
   bubble();burstLeft--;nextBubble=time+(burstLeft?.55+Math.random()*.18:2.6+Math.random());
 }
 for(let i=ripples.length-1;i>=0;i--){
   const p=ripples[i],age=(time-p.start)/(p.duration||.55);
   if(age>=1){p.n.remove();ripples.splice(i,1);continue}
   pose(p.n,p.x,p.y,size*(p.scale||(.65+age*.8)));p.n.setAttribute('opacity',p.secret?Math.min(1,age*6)*(1-age)*.8:(p.opacity??1)*(1-age));
 }
 for(let i=sandGrains.length-1;i>=0;i--){const g=sandGrains[i],age=(time-g.start)/1.8;if(age>=1){g.n.remove();sandGrains.splice(i,1);continue}g.n.setAttribute('transform','translate('+(g.x+g.dx*age)+' '+(g.y-g.dy*Math.sin(Math.PI*age))+')');g.n.setAttribute('opacity',.7*(1-age))}
 for(const b of bubbles.slice()){b.y-=b.speed*dt;b.x+=(current*11*size+b.drift+Math.sin(time*2+b.r)*2)*dt;pose(b.n,b.x,b.y);if(b.y < -20)remove(b)}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
</script>`;
