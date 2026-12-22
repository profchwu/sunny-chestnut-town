// Coordinates are the character's feet in the 1536 × 1024 painted world.
const gates=[[341,310],[1131,310],[210,603],[1196,596],[411,931],[1428,496]]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Solid footprints include a small margin for the player's feet.
const solids=[
 [172,103,505,290],[983,84,1282,290],
 [86,419,322,582],[1084,420,1303,575],[247,685,572,909],
 [1380,0,1470,471],[1380,524,1470,819],[1348,805,1470,1024],
 [0,0,117,154],[0,736,82,1024],[0,906,160,1024],
 [1260,0,1381,95],[1460,0,1536,339],[1455,585,1536,1024]
]
function openAt([x,y]){
 return x>=22&&x<=1514&&y>=53&&y<=1000&&!solids.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
}
function walkingStep([x,y],dx,dy,step){
 const magnitude=Math.hypot(dx,dy)||1
 const count=Math.max(1,Math.ceil(step/3))
 dx*=step/magnitude/count;dy*=step/magnitude/count
 for(let i=0;i<count;i++){
  if(openAt([x+dx,y]))x+=dx
  if(openAt([x,y+dy]))y+=dy
 }
 return [x,y]
}
// Segment vs rectangle, including tangencies. Mouse paths never cross a wall.
function clearLine([x,y],[u,v]){
 return !solids.some(([l,t,r,b])=>{
  let lo=0,hi=1
  for(const [p,d,min,max] of [[x,u-x,l,r],[y,v-y,t,b]]){
   if(!d){if(p<min||p>max)return false;continue}
   let a=(min-p)/d,c=(max-p)/d
   lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c))
  }
  return lo<=hi
 })
}
const corners=solids.flatMap(([l,t,r,b])=>[[l-2,t-2],[r+2,t-2],[l-2,b+2],[r+2,b+2]]).filter(openAt)
function accessible([x,y]){
 const p=[clamp(x,22,1514),clamp(y,53,1000)]
 if(openAt(p))return p
 const candidates=solids.flatMap(([l,t,r,b])=>[[l-2,p[1]],[r+2,p[1]],[p[0],t-2],[p[0],b+2]])
 return [...corners,...candidates.filter(openAt)].sort((a,b)=>distance(p,a)-distance(p,b))[0]
}
function route(start,end){
 if(clearLine(start,end))return [end]
 const nodes=[start,end,...corners],cost=nodes.map(()=>Infinity),prev=[],seen=new Set()
 cost[0]=0
 while(true){
  let i=-1
  cost.forEach((v,j)=>{if(!seen.has(j)&&v<Infinity&&(i<0||v<cost[i]))i=j})
  if(i===-1)return []
  if(i===1)break
  seen.add(i)
  nodes.forEach((q,j)=>{
   if(seen.has(j))return
   const score=cost[i]+distance(nodes[i],q)
   if(score<cost[j]&&clearLine(nodes[i],q)){prev[j]=i;cost[j]=score}
  })
 }
 const result=[]
 for(let i=1;i!==0;i=prev[i])result.unshift(nodes[i])
 return result
}
const keys=new Set(),directions={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'}
let moved=false,path=[],destination=-1,frame=0,then=0,scale=1,ox=0,oy=0,zoom=1,near=-1
function camera(){
 const view=$('town'),world=$('world'),kid=$('kid')
 if(!view.clientWidth)return
 let w=view.clientWidth,h=view.clientHeight
 scale=Math.max(w/1536,h/1024,Math.max(w/860,h/540)*zoom)
 ox=clamp(w/2-s.x*scale,w-1536*scale,0)
 oy=clamp(h*.56-s.y*scale,h-1024*scale,0)
 world.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+scale+')'
 kid.style.transform='translate3d('+s.x+'px,'+s.y+'px,0)'
 world.style.setProperty('--unit',1/scale)
 $('locator').style.cssText='left:'+s.x/15.36+'%;top:'+s.y/10.24+'%'
 let i=gates.findIndex(g=>distance(g,[s.x,s.y])<43)
 if(near!==i){
  near=i
  $('enter').hidden=i<0
  $('enter').textContent=i<0?'':'F　'+places[i]
 }
}
function stopWalk(){
 $('target').hidden=true
 keys.clear();path=[];destination=-1
 if(frame){cancelAnimationFrame(frame);frame=0;save()}
 if($('kid').classList)$('kid').classList.remove('moving')
}
function startWalk(){
 if(frame)return
 moved=false
 then=performance.now()
 frame=requestAnimationFrame(tick)
}
function tick(time){
 let step=148*Math.min(.04,Math.max(0,(time-then)/1000))
 then=time; moved=true
 let x=s.x,y=s.y
 if(path.length){
  let target=path[0],d=distance([x,y],target)
  if(d<=step){[s.x,s.y]=path.shift()}
  else{s.x+=(target[0]-x)*step/d;s.y+=(target[1]-y)*step/d}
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
 const target=accessible(point)
 path=route([s.x,s.y],target)
 if(!path.length)return
 destination=i
 $('target').style.cssText='left:'+target[0]+'px;top:'+target[1]+'px'
 $('target').hidden=false
 startWalk()
}
function go(i){
 if(box.open)box.close()
 if(distance([s.x,s.y],gates[i])<43)visit(i)
 else walkTo(gates[i],i)
}
function mapView(){
 show('晴栗鎮・全鎮地圖','<small>紅點是你的位置。選擇地點，自動走到門口。</small><div class="atlas"><i style="left:'+s.x/15.36+'%;top:'+s.y/10.24+'%"></i>'+pins()+'</div>')
 box.classList.add('wide')
}
function pins(){
 return places.map((p,i)=>'<button class="'+(i===(s.phase==='school'?0:4)?'go':'')+'" style="left:'+gates[i][0]/15.36+'%;top:'+gates[i][1]/10.24+'%" onclick="go('+i+')">'+p+'</button>').join('')
}
function setupRoads(){
 if(!s.meadow||!openAt([s.x,s.y])){s.meadow=true;s.x=745;s.y=483}
 if(typeof window==='undefined')return
 window.addEventListener('resize',camera)
 window.addEventListener('blur',stopWalk)
 window.addEventListener('pagehide',stopWalk)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWalk()})
 document.addEventListener('keyup',e=>{
  if(!moved&&frame&&keys.has(e.key.toLowerCase())){
   cancelAnimationFrame(frame)
   tick(then+16)
  }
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
   $('target').hidden=true;path=[];destination=-1;keys.add(k);startWalk();return
  }
  if(e.repeat)return
  if(k==='f')return near>=0?visit(near):mapView()
  if(k==='escape')return menu()
  if(k.length===1&&'mbj'.includes(k))tool('mbj'.indexOf(k))
 })
}
