// All coordinates used for drawing and hit testing are in the scene's viewport.
export const discoveryArt = `
<defs>
 <clipPath id="excavation"><rect id="exposed" x="-40" y="-44" width="80" height="22"/></clipPath>
 <g id="distantFish"><path d="M-9 0l-6 -4v8z M-10 0Q-3 -8 9 0Q-2 8 -10 0Z"/></g>
</defs>
<g id="school" fill="#448f99" opacity=".42" pointer-events="none"></g>
<g id="snailShell" pointer-events="none"><g clip-path="url(#excavation)">
 <path d="M-28 5Q-33 -13 -18 -22Q-4 -33 11 -21Q22 -16 19 -4L32 7Q37 12 24 19Q9 25 -7 21Q-22 19 -28 5Z" fill="#d58b66" stroke="#a56955" stroke-width="2.4"/>
 <path d="M22 10Q4 23 -16 10Q-31 -2 -19 -15Q-8 -26 4 -16Q15 -6 4 2Q-5 9 -12 1Q-17 -7 -9 -11Q-3 -13 -1 -7" fill="none" stroke="#ffdab1" stroke-width="4" stroke-linecap="round"/>
 </g><path id="buriedEdge" d="M-27 0q14 -4 27 0t27 0" fill="none" stroke="#e5bd7d" stroke-width="3"/></g>
<g id="seaLeaf"><ellipse rx="27" ry="18" fill="transparent"/><path d="M-22 9Q-15 -17 1 -9Q12 -17 24 -12Q17 9 3 8Q-7 15 -22 9Z" fill="#80ac58" stroke="#577f4c" stroke-width="2"/><path d="M-24 12Q-8 4 17 -9" fill="none" stroke="#cada85" stroke-width="2"/></g>
<polyline id="walkTrail" fill="none" stroke="#b88952" opacity=".65" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 8" pointer-events="none"/>`;

export const discoveryLogic = `
const shoal=Array.from({length:7},()=>add(el('school'),'use',{href:'#distantFish'}));
let schoolPhase=.07, schoolX=0, splitX=null, splitTime=0;
let leafPhase=.25, leafSpin=0, babySide=0, crossing=-1, baby;
let exposed=0, lastRub=null, drawing=false, waypoints=[];
function setupDiscoveries(bg){
 baby=add(bg,'g',{'data-baby':''});
 add(baby,'ellipse',{rx:18,ry:10,fill:'#548fb8',stroke:'#396f92','stroke-width':1.5});
 add(baby,'path',{d:'M-16 0l-12 -8q-3 8 0 16z',fill:'#669fb9'});
 add(baby,'path',{d:'M-6 -6q7 -4 15 0',stroke:'#a3dbdc',fill:'none','stroke-width':2});
 add(baby,'circle',{cx:10,cy:-2,r:2,fill:'#244957'});
 pose(el('snailShell'),w*.29,h*.85,size);
 updateExcavation();
 clearTrail();
}
function updateExcavation(){
 const edge=-19+45*exposed;
 el('exposed').setAttribute('height',44+edge);
 el('buriedEdge').setAttribute('transform','translate(0 '+edge+')');
 el('buriedEdge').setAttribute('opacity',.8*(1-exposed));
}
function rubSand(px,py){
 if(lastRub && exposed<1 && Math.hypot((px-w*.29)/size,(py-h*.85)/size)<42){
   exposed=clamp(exposed+Math.min(12*size,Math.hypot(px-lastRub[0],py-lastRub[1]))/(180*size),0,1);
   updateExcavation();
 }
 lastRub=[px,py];
}
function clearTrail(){
 waypoints=[];drawing=false;el('walkTrail').setAttribute('points','');
}
function showTrail(){
 el('walkTrail').setAttribute('points',[[x,y],...waypoints].map(p=>p.join(',')).join(' '));
}
function extendTrail(px,py){
 const r=86*size,point=[clamp(px,r,w-r),clamp(py,Math.min(h-r,h*.51+r),h-r)];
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
 schoolPhase=(schoolPhase+dt*.045)%1.35;
 schoolX=(schoolPhase-.16)*(w+100*size);
 shoal.forEach((fish,i)=>{
   const fx=schoolX+(i%4-1)*21*size;
   const spread=splitX===null?0:Math.exp(-Math.pow((fx-splitX)/(58*size),2))*Math.max(0,1-(time-splitTime)/4);
   pose(fish,fx,h*.15+(Math.sin(time*1.6+i)*2+(i%2?1:-1)*(6+i%3+spread*19))*size,size*(.62+i%3*.08));
 });
 leafPhase=(1+leafPhase+dt*(.032+flow*.20))%1;
 leafSpin=Math.max(0,leafSpin-dt*1.35);
 const lx=-32*size+leafPhase*(w+64*size),ly=h*.41+Math.sin(leafPhase*tau*2)*9*size;
 el('seaLeaf').setAttribute('transform','translate('+lx+' '+ly+') rotate('+(Math.sin(time)*10+360*(1-leafSpin)**2)+') scale('+size+')');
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
