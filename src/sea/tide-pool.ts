// Rocks, crab and anemone share the same viewport units as the existing beach.
export const tideArt = `
<g id="crab" pointer-events="none" fill="#d76c49" stroke="#934f40" stroke-width="1.6">
 <g id="crabLegs" fill="none" stroke-linecap="round"><path d="M-8 0l-7 2 -4 4m11 -3l-5 4 -2 3M8 0l7 2 4 4m-11 -3l5 4 2 3"/></g>
 <path d="M-8 -2l-7 -3q-7 -1 -5 -8l4 4 2 -5q5 5 0 8 M8 -2l7 -3q7 -1 5 -8l-4 4 -2 -5q-5 5 0 8"/>
 <ellipse rx="11" ry="7"/><g fill="#453e39" stroke="none"><circle cx="-5" cy="-7" r="2"/><circle cx="5" cy="-7" r="2"/></g>
</g>
<g id="crabRocks"></g>
<g id="anemone">
 <ellipse rx="36" ry="26" cy="-9" fill="transparent"/>
 <path d="M-31 6Q-23 -8 -8 -6Q10 -13 24 -4L32 7Q9 17 -24 12Z" fill="#879f94"/>
 <path d="M-13 3Q-17 -6 -13 -11L13 -11Q16 -3 13 4Q0 10 -13 3Z" fill="#cc857d"/>
 <g id="tentacles" fill="none" stroke-linecap="round"></g>
 <ellipse cy="-7" rx="12" ry="5" fill="#e7a593"/><ellipse cy="-7" rx="4" ry="2" fill="#b76e6c"/>
</g>`;

export const tideLogic = `
const hideouts=[[.20,.65],[.72,.62]];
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
let crabHome=0,flipped=-1,flipStart=0,flow=0,withdrawAt=-10,tideTouch=null;
function layoutTidePool(){
 hideouts.forEach(([px,py],i)=>pose(stones[i].root,w*px,h*py,size));
 pose(el('anemone'),w*.70,h*.91,size);
 tideTouch=null;
}
function startTideTouch(e){
 const stone=e.target.closest('[data-stone]');
 if(e.target.closest('#anemone')){withdrawAt=time;return true}
 if(!stone && (e.target.closest('#star,#fish,#shell,#seaLeaf,[data-baby],[data-weed],#foam') ||
     sand.isPointInFill(new DOMPoint(e.clientX,e.clientY))))return false;
 if(!stone)disturbSchool(e.clientX,e.clientY);
 tideTouch={id:e.pointerId,stone:stone?Number(stone.dataset.stone):-1,x:e.clientX,y:e.clientY};
 sea.setPointerCapture(e.pointerId);return true;
}
function moveTideTouch(e){
 if(tideTouch?.id!==e.pointerId)return false;
 const dx=e.clientX-tideTouch.x,dy=e.clientY-tideTouch.y;
 if(tideTouch.stone>=0){
   if(flipped<0 && Math.hypot(dx,dy)>9*size){flipped=tideTouch.stone;flipStart=time;tideTouch=null}
 }else if(Math.abs(dx)>4 && Math.abs(dx)>Math.abs(dy)*.8){
   flow=clamp(flow+dx/(75*size),-1,1);
   tideTouch.x=e.clientX;tideTouch.y=e.clientY;
 }
 return true;
}
function animateTidePool(dt){
 flow*=Math.exp(-dt*.65);
 const elapsed=time-flipStart, occupied=flipped===crabHome;
 const span=occupied?3.3:1.05;
 if(flipped>=0 && elapsed>=span){
   if(occupied)crabHome=1-crabHome;
   flipped=-1;
 }
 const lift=flipped<0?0:Math.min(1,elapsed/.27,(span-elapsed)/.4);
 stones.forEach(({lid},i)=>lid.setAttribute('transform','translate(0 '+(-20*(i===flipped?lift:0))+') rotate('+(-19*(i===flipped?lift:0))+')'));
 const t=flipped===crabHome?clamp((elapsed-.8)/1.9,0,1):0;
 const u=t*t*(3-2*t),a=hideouts[crabHome],b=hideouts[1-crabHome];
 pose(el('crab'),(a[0]+(b[0]-a[0])*u)*w,(a[1]+(b[1]-a[1])*u)*h+Math.sin(Math.PI*t)*15*size,size);
 el('crabLegs').setAttribute('transform','skewX('+(t>0&&t<1?Math.sin(time*30)*13:0)+')');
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
