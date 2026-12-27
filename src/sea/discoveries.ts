// All coordinates used for drawing and hit testing are in the scene's viewport.
export const discoveryArt = `
<defs>
 <g id="distantFish"><path d="M-9 0l-6 -4v8z M-10 0Q-3 -8 9 0Q-2 8 -10 0Z"/></g>
</defs>
<g id="school" fill="#448f99" opacity=".42" pointer-events="none"></g>
<g id="hammerhead" visibility="hidden" pointer-events="none"><path d="M-52 -5 L-92 -25 Q-80 -8 -77 0 Q-80 8 -92 25 L-52 5 Q-35 14 -10 14 L-16 30 Q0 26 15 12 Q32 9 43 5 L46 19 Q48 23 56 23 L58 18 L55 4 L57 0 L55 -4 L58 -18 L56 -23 Q48 -23 46 -19 L43 -5 Q32 -9 15 -12 Q0 -26 -16 -30 L-10 -14 Q-35 -14 -52 -5Z" fill="#789a9a" stroke="#486d70" stroke-width="2" stroke-linejoin="round"/><path d="M-45 0 Q-12 5 32 0" fill="none" stroke="#a7bdb6" stroke-width="2" opacity=".65"/><circle cx="52" cy="-19" r="2" fill="#263f43"/><circle cx="52" cy="19" r="2" fill="#263f43"/></g>
<g id="lobster"><ellipse rx="50" ry="27" fill="transparent"/><g id="lobsterLegs" fill="none" stroke="#a9543e" stroke-width="2" stroke-linecap="round"><path d="M-13 6l-8 12m16 -10l-4 13m12 -13l4 13m5 -13l9 11"/></g><path d="M-24 0 Q-35 -8 -40 -3 L-46 -12 L-48 1 L-42 11 Q-32 13 -24 5Z" fill="#b95f48" stroke="#994a39" stroke-width="2"/><path d="M14 5 Q25 15 32 13 M17 2 Q29 8 37 5" fill="none" stroke="#a9543e" stroke-width="3"/><path d="M30 13 Q34 7 39 9 L36 13 L42 13 Q40 19 34 18Z M35 4 Q40 -2 45 0 L42 4 L48 4 Q46 10 40 9Z" fill="#ca7455" stroke="#994a39" stroke-width="1.5"/><ellipse rx="25" ry="12" fill="#ca7455" stroke="#994a39" stroke-width="2"/><path d="M-15 -9Q-11 0 -15 9 M-6 -11Q-2 0 -6 11 M3 -11Q7 0 3 11" fill="none" stroke="#e2a080" stroke-width="1.5"/><path d="M18 -7 Q31 -19 40 -20 M18 -4 Q33 -11 46 -10" fill="none" stroke="#a9543e" stroke-width="1.5"/><circle cx="17" cy="-5" r="2" fill="#3c3832"/></g>
<g id="snail"><ellipse rx="29" ry="20" fill="transparent"/><g id="snailBody"><path d="M-20 4 Q-17 -3 4 -2 Q14 -7 17 -15 Q20 -19 22 -14 L22 1 Q29 7 24 9 L-20 9Z" fill="#bba476" stroke="#8d7656" stroke-width="2"/><path d="M17 -13l-2 -6 M21 -13l3 -6" stroke="#8d7656" stroke-width="2" stroke-linecap="round"/></g><path d="M-19 7 Q-29 -5 -19 -17 Q-8 -26 3 -17 Q12 -9 7 6Z" fill="#d58b66" stroke="#a56955" stroke-width="2"/><path d="M2 1 Q-8 7 -16 -1 Q-21 -8 -14 -13 Q-7 -17 -3 -10 Q0 -6 -5 -3 Q-10 -2 -10 -7" fill="none" stroke="#ffdab1" stroke-width="3"/></g>
<g id="seaLeaf"><ellipse rx="27" ry="18" fill="transparent"/><path d="M-22 9Q-15 -17 1 -9Q12 -17 24 -12Q17 9 3 8Q-7 15 -22 9Z" fill="#80ac58" stroke="#577f4c" stroke-width="2"/><path d="M-24 12Q-8 4 17 -9" fill="none" stroke="#cada85" stroke-width="2"/></g>
<polyline id="walkTrail" fill="none" stroke="#b88952" opacity=".65" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 8" pointer-events="none"/>`;

export const discoveryLogic = `
const shoal=Array.from({length:7},()=>add(el('school'),'use',{href:'#distantFish'}));
let schoolPhase=.07, schoolX=0, splitX=null, splitTime=0;
let leafPhase=.25, leafSpin=0, babySide=0, crossing=-1, baby;
let drawing=false, waypoints=[];
let snailX=.30,snailDirection=1,snailHideUntil=0,snailTrailAt=0,snailTrailPoint=null,snailRetraction=0;
let snailMeetingUntil=0,snailWasNear=false;
let lobsterX=.55,lobsterY=.91,lobsterDirection=1,lobsterAlarm=0,lobsterShelter=null,lobsterHiddenUntil=0,lobsterEmerging=false,lastLobsterShelter=null;
let sharkX=-1,sharkDirection=1,sharkActive=false,nextShark=20+Math.random()*15;
function startLobsterShelter(touchX){
 lobsterHiddenUntil=0;lobsterEmerging=false;lobsterAlarm=1;
 if(Math.random()<.6){lobsterShelter=null;lobsterDirection=touchX<lobsterX*w?1:-1;return}
 let options=hideouts.filter((p,i)=>!openStones.has(i) && p!==lastLobsterShelter);
 if(!options.length)options=hideouts.filter((_,i)=>!openStones.has(i));
 if(!options.length){lobsterShelter=null;lobsterDirection=touchX<lobsterX*w?1:-1;return}
 options.sort((a,b)=>Math.hypot((a[0]-lobsterX)*w,(a[1]-lobsterY)*h)-Math.hypot((b[0]-lobsterX)*w,(b[1]-lobsterY)*h));
 lobsterShelter=options[Math.floor(Math.random()*Math.min(3,options.length))];lastLobsterShelter=lobsterShelter;
 lobsterDirection=lobsterShelter[0]<lobsterX?-1:1;lobsterAlarm=1;lobsterHiddenUntil=0;lobsterEmerging=false;
}
function updateSeaVisitors(dt){
 if(lobsterShelter && !lobsterEmerging){
   const dx=(lobsterShelter[0]-lobsterX)*w,dy=(lobsterShelter[1]-lobsterY)*h,dist=Math.hypot(dx,dy);
   if(dist>2*size){const travel=Math.min(dist,85*size*dt);lobsterX+=dx/dist*travel/w;lobsterY+=dy/dist*travel/h}
   else if(!lobsterHiddenUntil)lobsterHiddenUntil=time+3;
   else if(time>=lobsterHiddenUntil)lobsterEmerging=true;
 }else if(lobsterEmerging){
   lobsterY=Math.min(.91,lobsterY+38*size*dt/h);
   if(lobsterY>=.91){lobsterShelter=null;lobsterEmerging=false;lobsterHiddenUntil=0;lobsterAlarm=0}
 }else{
   lobsterAlarm=Math.max(0,lobsterAlarm-dt*.65);
   lobsterX+=lobsterDirection*(5+lobsterAlarm*45)*size*dt/w;
   if(lobsterY<.91)lobsterY=Math.min(.91,lobsterY+20*size*dt/h);
 }
 if(lobsterX>.91){lobsterX=.91;lobsterDirection=-1}else if(lobsterX<.09){lobsterX=.09;lobsterDirection=1}
 el('lobster').setAttribute('transform','translate('+(lobsterX*w)+' '+(h*lobsterY)+') scale('+(lobsterDirection*size*.7)+' '+(size*.7)+')');
 el('lobster').setAttribute('visibility',lobsterHiddenUntil && !lobsterEmerging?'hidden':'visible');
 el('lobsterLegs').setAttribute('transform','skewX('+(Math.sin(time*(3+lobsterAlarm*8))*8)+')');
 if(!sharkActive && time>=nextShark){sharkActive=true;sharkDirection=Math.random()<.5?1:-1;sharkX=sharkDirection===1?-.2:1.2;el('hammerhead').setAttribute('visibility','visible')}
 if(sharkActive){
   sharkX+=sharkDirection*35*size*dt/w;
   el('hammerhead').setAttribute('transform','translate('+(sharkX*w)+' '+(h*.23)+') scale('+(sharkDirection*size*1.15)+' '+(size*1.15)+')');
   if(sharkX>1.25 || sharkX<-.25){sharkActive=false;nextShark=time+35+Math.random()*25;el('hammerhead').setAttribute('visibility','hidden')}
 }
}
function setupDiscoveries(bg){
 baby=add(bg,'g',{'data-baby':''});
 add(baby,'ellipse',{rx:18,ry:10,fill:'#548fb8',stroke:'#396f92','stroke-width':1.5});
 add(baby,'path',{d:'M-16 0l-12 -8q-3 8 0 16z',fill:'#669fb9'});
 add(baby,'path',{d:'M-6 -6q7 -4 15 0',stroke:'#a3dbdc',fill:'none','stroke-width':2});
 add(baby,'circle',{cx:10,cy:-2,r:2,fill:'#244957'});
 pose(el('snail'),w*snailX,h*.83,size);
 snailTrailPoint=null;
 clearTrail();
}
function clearTrail(){
 waypoints=[];drawing=false;el('walkTrail').setAttribute('points','');
}
function showTrail(){
 el('walkTrail').setAttribute('points',[[x,y],...waypoints].map(p=>p.join(',')).join(' '));
}
function extendTrail(px,py){
 const r=86*size*.8,point=[clamp(px,r,w-r),clamp(py,Math.min(h-r,h*.51+r),h-r)];
 const prev=waypoints.at(-1)||[x,y];
 if(waypoints.length<512 && Math.hypot(point[0]-prev[0],point[1]-prev[1])>=5*size){
   waypoints.push(point);showTrail();
 }
}
function followTrail(){
 if(drawing || !waypoints.length)return;
 while(waypoints.length && Math.hypot(waypoints[0][0]-x,waypoints[0][1]-y)<5*size){
   const [px,py]=waypoints.shift();
   const mark=add(el('ripples'),'g',{});
   add(mark,'ellipse',{rx:2.5,ry:1.5,fill:'#bb905e'});
   ripples.push({n:mark,x:px,y:py,start:time});
 }
 target=waypoints[0]||null;
 if(target)showTrail();else clearTrail();
}
function disturbSchool(px,py){
 if(Math.abs(py-h*.15)<h*.105 && px>schoolX-95*size && px<schoolX+135*size){
   splitX=px;splitTime=time;return true;
 }
}
function drift(dt){
 const hidden=time<snailHideUntil;
 const snailNear=Math.hypot(x-w*snailX,y-h*.83)<90*size;
 if(snailNear && !snailWasNear && !hidden && time>=meetingUntil){meetingUntil=time+1.2;snailMeetingUntil=meetingUntil}
 snailWasNear=snailNear;
 if(!hidden && time>=snailMeetingUntil)snailX=clamp(snailX+snailDirection*dt*2.5*size/w,.22,.43);
 if(snailX>=.43)snailDirection=-1;
 if(snailX<=.22)snailDirection=1;
 el('snail').setAttribute('transform','translate('+(w*snailX)+' '+(h*.83)+') scale('+(size*snailDirection)+' '+size+')');
 snailRetraction+=(Number(hidden)-snailRetraction)*(1-Math.exp(-dt*3));
 el('snailBody').setAttribute('transform','translate('+(-10*snailRetraction)+' '+(3*snailRetraction)+') scale('+(1-.65*snailRetraction)+' '+(1-.35*snailRetraction)+')');
 if(!hidden && time>=snailMeetingUntil && time>=snailTrailAt){
   const point=[w*snailX,h*.83+9*size];
   if(snailTrailPoint && Math.abs(point[0]-snailTrailPoint[0])>.1*size){
     const length=(point[0]-snailTrailPoint[0])/size;
     const mark=add(el('ripples'),'g',{'pointer-events':'none','stroke-linecap':'round'});
     add(mark,'path',{d:'M0 0 L'+length+' 0',fill:'none',stroke:'#a78357','stroke-width':3});
     add(mark,'path',{d:'M0 -1 L'+length+' -1',fill:'none',stroke:'#fbe4b2','stroke-width':.8});
     ripples.push({n:mark,x:snailTrailPoint[0],y:point[1],start:time,duration:18,scale:1,opacity:.55});
   }
   snailTrailPoint=point;snailTrailAt=time+.6;
 }else if(hidden || time<snailMeetingUntil)snailTrailPoint=null;
 schoolPhase=(schoolPhase+dt*.045)%1.35;
 schoolX=(schoolPhase-.16)*(w+100*size);
 shoal.forEach((fish,i)=>{
   const fx=schoolX+(i%4-1)*21*size;
   const touchSpread=splitX===null?0:Math.exp(-Math.pow((fx-splitX)/(58*size),2))*Math.max(0,1-(time-splitTime)/4);
   const sharkSpread=sharkActive?Math.exp(-Math.pow((fx-sharkX*w)/(130*size),2)):0;
   const spread=Math.max(touchSpread,sharkSpread*2);
   pose(fish,fx,h*.15+(Math.sin(time*1.6+i)*2+(i%2?1:-1)*(6+i%3+spread*19))*size,size*(.62+i%3*.08));
 });
 const leafX=-32*size+leafPhase*(w+64*size),leafY=h*.41+Math.sin(leafPhase*tau*2)*9*size;
 const leafFlow=flow*flowInfluence(leafX,leafY);
 leafPhase=(1+leafPhase+dt*(.032+leafFlow*.10))%1;
 leafSpin=Math.max(0,leafSpin-dt*1.35);
 const lx=-32*size+leafPhase*(w+64*size),ly=h*.41+Math.sin(leafPhase*tau*2)*9*size;
 el('seaLeaf').setAttribute('transform','translate('+lx+' '+ly+') rotate('+(Math.sin(time)*10+leafFlow*18+360*(1-leafSpin)**2)+') scale('+size+')');
 if(crossing>=0){
   crossing=Math.min(1,crossing+dt/5);
   if(crossing===1){babySide=1-babySide;crossing=-1}
 }
 const t=Math.max(0,crossing),u=t*t*(3-2*t),startY=babySide?.51:.73,endY=babySide?.73:.51;
 const peek=(12+9*Math.cos(time*1.35))*size;
 const left=w*.02+peek,right=w-peek;
 const bx=babySide?right+(left-right)*u:left+(right-left)*u;
 const by=(startY+(endY-startY)*u)*h-(30+Math.sin(Math.PI*t)*44+Math.sin(t*tau)*13)*size;
 baby.setAttribute('transform','translate('+bx+' '+by+') scale('+(babySide?-size:size)+' '+size+')');
 baby.setAttribute('opacity',sharkActive && Math.hypot(bx-sharkX*w,by-h*.23)<160*size?'.12':'1');
}
`;
