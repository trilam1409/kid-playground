// All coordinates used for drawing and hit testing are in the scene's viewport.
export const discoveryArt = `
<defs>
 <g id="distantFish"><path d="M-9 0l-6 -4v8z M-10 0Q-3 -8 9 0Q-2 8 -10 0Z"/></g>
</defs>
<g id="school" fill="#448f99" opacity=".42" pointer-events="none"></g>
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
   const spread=splitX===null?0:Math.exp(-Math.pow((fx-splitX)/(58*size),2))*Math.max(0,1-(time-splitTime)/4);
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
}
`;
