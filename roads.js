// World coordinates match the 1536 × 1024 illustration.
const lanes=[264,769,1238], rows=[285,520,781]
const gates=[[533,285],[1025,285],[517,520],[1054,520],[520,781],[1428,520]]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const nearest=(list,v)=>list.reduce((a,b)=>Math.abs(a-v)<Math.abs(b-v)?a:b)
function street([x,y]){
 x=clamp(x,24,1512);y=clamp(y,52,999)
 let u=nearest(lanes,x),v=nearest(rows,y)
 return Math.abs(x-u)<Math.abs(y-v)?[u,y]:[x,v]
}
// Intersections and the two endpoints form a small weighted road graph.
function route(start,end){
 let points=[start,...lanes.flatMap(x=>rows.map(y=>[x,y])),end]
 let cost=points.map(()=>Infinity),prev=[],done=new Set()
 cost[0]=0
 for(let n=0;n<points.length;n++){
  let i=-1
  cost.forEach((c,j)=>{if(!done.has(j)&&(i<0||c<cost[i]))i=j})
  done.add(i)
  let [x,y]=points[i]
  points.forEach(([u,v],j)=>{
   if(!(x===u&&lanes.includes(x)||y===v&&rows.includes(y)))return
   let d=cost[i]+Math.abs(x-u)+Math.abs(y-v)
   if(d<cost[j]){cost[j]=d;prev[j]=i}
  })
 }
 let path=[]
 for(let i=points.length-1;i>0;i=prev[i])path.unshift(points[i])
 return path
}
function walkingStep([x,y],dx,dy,step){
 const u=nearest(lanes,x),v=nearest(rows,y)
 // Allow a turn just before or after an intersection. Approach the centre first.
 if(dx&&dy){
  if(y!==v)dx=0
  else if(x!==u)dy=0
  else if(lastAxis==='x')dx=0
  else dy=0
 }
 if(dx&&y!==v){
  if(Math.abs(y-v)>32)return [x,y]
  return [x,y+clamp(v-y,-step,step)]
 }
 if(dy&&x!==u){
  if(Math.abs(x-u)>32)return [x,y]
  return [x+clamp(u-x,-step,step),y]
 }
 if(dx)lastAxis='x'
 if(dy)lastAxis='y'
 return [clamp(x+dx*step,24,1512),clamp(y+dy*step,52,999)]
}
const keys=new Set(),directions={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'}
let lastAxis='y',path=[],destination=-1,frame=0,then=0,scale=1,ox=0,oy=0,zoom=1,near=-1
function camera(){
 const view=$('town'),world=$('world'),kid=$('kid')
 if(!view.clientWidth)return
 let w=view.clientWidth,h=view.clientHeight
 scale=Math.max(w/1536,h/1024,Math.min(Math.max(w/900,h/640),h/555)*zoom)
 ox=clamp(w/2-s.x*scale,w-1536*scale,0)
 oy=clamp(h*.71-s.y*scale,h-1024*scale,0)
 world.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+scale+')'
 kid.style.transform='translate3d('+s.x+'px,'+s.y+'px,0)'
 world.style.setProperty('--unit',1/scale)
 let i=gates.findIndex(g=>distance(g,[s.x,s.y])<43)
 if(near!==i){
  near=i
  $('enter').hidden=i<0
  $('enter').textContent=i<0?'':'F　'+places[i]
 }
}
function stopWalk(){
 keys.clear();path=[];destination=-1
 if(frame){cancelAnimationFrame(frame);frame=0;save()}
 if($('kid').classList)$('kid').classList.remove('moving')
}
function startWalk(){
 if(frame)return
 then=performance.now()
 frame=requestAnimationFrame(tick)
}
function tick(time){
 let step=185*Math.min(.04,Math.max(0,(time-then)/1000))
 then=time
 let x=s.x,y=s.y
 if(path.length){
  let target=path[0],d=distance([x,y],target)
  if(d<=step){[s.x,s.y]=path.shift()}
  else{s.x+=Math.sign(target[0]-x)*step;s.y+=Math.sign(target[1]-y)*step}
 }else{
  let pressed=k=>Number([...keys].some(t=>directions[t]===k))
  ;[s.x,s.y]=walkingStep([x,y],pressed('r')-pressed('l'),pressed('d')-pressed('u'),step)
 }
 $('kid').classList.toggle('moving',x!==s.x||y!==s.y)
 if(x!==s.x)$('kid').style.setProperty('--face',s.x<x?-1:1)
 camera()
 if(keys.size||path.length){frame=requestAnimationFrame(tick);return}
 let i=destination
 stopWalk()
 if(i>=0)visit(i)
}
function walkTo(point,i=-1){
 stopWalk()
 path=route([s.x,s.y],street(point));destination=i
 startWalk()
}
function go(i){
 if(box.open)box.close()
 if(distance([s.x,s.y],gates[i])<43)visit(i)
 else walkTo(gates[i],i)
}
function mapView(){
 show('晴栗鎮・全鎮地圖','<small>紅點是你的位置。選擇地點，自動沿街走到門口。</small><div class="atlas"><i style="left:'+s.x/15.36+'%;top:'+s.y/10.24+'%"></i>'+pins()+'</div>')
 box.classList.add('wide')
}
function pins(){
 return places.map((p,i)=>'<button class="'+(i===(s.phase==='school'?0:4)?'go':'')+'" style="left:'+gates[i][0]/15.36+'%;top:'+gates[i][1]/10.24+'%" onclick="go('+i+')">'+p+'</button>').join('')
}
function setupRoads(){
 if(!s.streets){s.streets=true;s.x=769;s.y=520}
 if(typeof window==='undefined')return
 window.addEventListener('resize',camera)
 window.addEventListener('blur',stopWalk)
 window.addEventListener('pagehide',stopWalk)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWalk()})
 document.addEventListener('keyup',e=>{
  keys.delete(e.key.toLowerCase())
  if(Object.hasOwn(directions,e.key.toLowerCase())&&!keys.size&&!path.length)stopWalk()
 })
 $('town').addEventListener('click',e=>{
  if(e.target.closest('button'))return
  let rect=$('town').getBoundingClientRect()
  walkTo([(e.clientX-rect.left-ox)/scale,(e.clientY-rect.top-oy)/scale])
 })
 $('enter').onclick=()=>{if(near>=0)visit(near)}
 $('zoom').onclick=()=>{
  zoom=zoom===1?.65:zoom===.65?1.35:1
  $('zoom').textContent=zoom===1?'標準':zoom===.65?'遠景':'近景'
  camera()
 }
 document.addEventListener('keydown',e=>{
  let k=e.key.toLowerCase()
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(box.open){if(k==='m'&&box.classList.contains('wide')&&!e.repeat)box.close();return}
  if(Object.hasOwn(directions,k)){
   e.preventDefault()
   if(e.repeat)return
   path=[];destination=-1;keys.add(k);startWalk();return
  }
  if(e.repeat)return
  if(k==='f')return near>=0?visit(near):mapView()
  if(k==='escape')return menu()
  if(k.length===1&&'mbj'.includes(k))tool('mbj'.indexOf(k))
 })
}
