const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function openAt([x,y]){
 return x>=22&&x<=W-40&&y>=53&&y<=H-60&&!solids.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
}
function walkingStep([x,y],dx,dy,step,contact=null){
 const magnitude=Math.hypot(dx,dy)||1
 const count=Math.max(1,Math.ceil(step/3))
 dx*=step/magnitude/count;dy*=step/magnitude/count
 for(let i=0;i<count;i++){
  if(openAt([x+dx,y]))x+=dx
  else if(contact&&dx)contact.hit??=vehicleAt(x+dx,y)
  if(openAt([x,y+dy]))y+=dy
  else if(contact&&dy)contact.hit??=vehicleAt(x,y+dy)
  if(contact?.hit)break
 }
 return [x,y]
}
// Segment vs rectangle, including tangencies. Mouse paths never cross a wall.
function clearLine([x,y],[u,v],obstacles=solids){
 return !obstacles.some(([l,t,r,b])=>{
  if((x<l&&u<l)||(x>r&&u>r)||(y<t&&v<t)||(y>b&&v>b))return false
  let lo=0,hi=1
  for(const [p,d,min,max] of [[x,u-x,l,r],[y,v-y,t,b]]){
   if(!d){if(p<min||p>max)return false;continue}
   let a=(min-p)/d,c=(max-p)/d
   lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c))
  }
  return lo<=hi
 })
}
const getCorners=()=>solids.flatMap(([l,t,r,b])=>[[l-2,t-2],[r+2,t-2],[l-2,b+2],[r+2,b+2]]).filter(openAt)
let corners=getCorners()
function accessible([x,y]){
 const p=[clamp(x,22,W-40),clamp(y,53,H-60)]
 if(openAt(p))return p
 const candidates=solids.flatMap(([l,t,r,b])=>[[l-2,p[1]],[r+2,p[1]],[p[0],t-2],[p[0],b+2]])
 return [...corners,...candidates.filter(openAt)].sort((a,b)=>distance(p,a)-distance(p,b))[0]
}
// Fixed geometry is shared by all trips. Only the two endpoints change.
let visibility=corners.map(()=>[])
function visible(nodes,i,j){
 if(i<2||j<2)return clearLine(nodes[i],nodes[j])
 const a=i-2,b=j-2
 if(visibility[a][b]===undefined)visibility[a][b]=visibility[b][a]=clearLine(nodes[i],nodes[j])
 return visibility[a][b]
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
   if(score<cost[j]&&visible(nodes,i,j)){prev[j]=i;cost[j]=score}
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
 scale=Math.max(w/W,h/H,Math.max(w/1030,h/625)*zoom)
 ox=clamp(w/2-s.x*scale,w-W*scale,0)
 oy=clamp(h*.61-s.y*scale,h-H*scale,0)
 world.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+scale+')'
 kid.style.transform='translate3d('+s.x+'px,'+s.y+'px,0)'
 world.style.setProperty('--unit',1/scale)
 $('locator').style.cssText='left:'+s.x/38.4+'%;top:'+s.y/25.6+'%'
 followBuddy()
 const aim=s.phase==='school'?0:4
 const [gx,gy]=gates[aim],angle=Math.atan2(gy-s.y,gx-s.x)
 const arrow='→↘↓↙←↖↑↗'[(Math.round(angle*4/Math.PI)+8)%8]
 const zone=district(s.x,s.y)
 if($('district').textContent!==zone)$('district').textContent=zone
 const remaining=path.reduce((d,p,i)=>d+distance(i?path[i-1]:[s.x,s.y],p),0)
 const tip=destination>=0?'停止帶路 · '+names[destination]+' 約 '+Math.ceil(remaining/280)+' 秒':arrow+(aim?' 回家睡覺':' 帶我去學校')
 if($('guide').textContent!==tip)$('guide').textContent=tip
 let i=targets.findIndex(g=>distance(g,[s.x,s.y])<53)
 if(near!==i){
  near=i
  $('enter').hidden=i<0
  $('enter').textContent=i<0?'':'F　'+(i>=gates.length?'和'+names[i]+'交談':places[i])
 }
}
function stopWalk(){
 $('target').hidden=true
 keys.clear();path=[];destination=-1
 if(frame){cancelAnimationFrame(frame);frame=0;save();camera()}
 if($('kid').classList)$('kid').classList.remove('moving')
}
function startWalk(){
 if(frame)return
 moved=false
 then=performance.now()
 frame=requestAnimationFrame(tick)
}
function tick(time){
 let step=280*Math.min(path.length?Infinity:.2,Math.max(0,(time-then)/1000))
 then=time; moved=true
 let x=s.x,y=s.y
 if(path.length){
  // Use elapsed time, consuming every corner even on slow displays.
  while(path.length&&step>0){
   const target=path[0],d=distance([s.x,s.y],target)
   if(d<=step){[s.x,s.y]=path.shift();step-=d}
   else{s.x+=(target[0]-s.x)*step/d;s.y+=(target[1]-s.y)*step/d;break}
  }
 }else{
  let pressed=k=>Number([...keys].some(t=>directions[t]===k))
  const contact={}
  ;[s.x,s.y]=walkingStep([x,y],pressed('r')-pressed('l'),pressed('d')-pressed('u'),step,contact)
  if(contact.hit){trafficHit(contact.hit);if(box.open)return}
 }
 $('kid').classList.toggle('moving',x!==s.x||y!==s.y)
 if(x!==s.x)$('kid').style.setProperty('--face',s.x<x?-1:1)
 if(s.lastHit&&distance([s.x,s.y],s.lastHit.point)>=38)delete s.lastHit
 camera()
 if(keys.size||path.length){frame=requestAnimationFrame(tick);return}
 let i=destination
 stopWalk()
 if(i>=0)interact(i)
}
function walkTo(point,i=-1){
 stopWalk()
 if(streetsMoved){
  corners=getCorners();visibility=corners.map(()=>[]);streetsMoved=false
 }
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
 if(distance([s.x,s.y],targets[i])<53)interact(i)
 else walkTo(targets[i],i)
}
function mapView(){
 show('晴栗鎮・全鎮地圖','<small>紅點是你的位置。點地名或居民編號自動走過去，方向鍵可中斷。</small><div class="townPreview"><i style="left:'+s.x/38.4+'%;top:'+s.y/25.6+'%"></i></div><div class="atlas"><i style="left:'+s.x/38.4+'%;top:'+s.y/25.6+'%"></i>'+pins(true)+residents.map(([x,y,name],n)=>'<button class="dot" title="'+name+'" aria-label="'+name+'" style="left:'+x/38.4+'%;top:'+y/25.6+'%" onclick="go('+(gates.length+n)+')">'+(n+1)+'</button>').join('')+'</div><div class="directory">'+residents.map(([x,y,name],n)=>'<button onclick="go('+(gates.length+n)+')">'+(n+1)+' '+name+'<small>'+district(x,y)+'</small></button>').join('')+'</div>'+streetDirectory()+errands())
 box.classList.add('wide')
}
function pins(atlas=false){
 return places.map((p,i)=>i>=firstHome&&i<firstMart&&atlas?'':i>=firstBin&&i<firstMart?binPin(i):'<button class="'+(i===(s.phase==='school'?0:4)?'go':'')+'" style="left:'+gates[i][0]/38.4+'%;top:'+gates[i][1]/25.6+'%" onclick="go('+i+')" >'+p+(i>=firstHome&&i<firstBin?(s.houses?.includes(i)?'・自有':'・售 '+homes[i-firstHome][2]):'')+'</button>').join('')
}
function setupRoads(){
 if(s.city&&Number.isFinite(s.x)&&Number.isFinite(s.y)&&!openAt([s.x,s.y]))[s.x,s.y]=accessible([s.x,s.y])
 if(!s.city||!openAt([s.x,s.y])){s.city=true;[s.x,s.y]=spawn}
 if(typeof window==='undefined')return
 paintTown()
 startTraffic()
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
 $('enter').onclick=()=>{if(near>=0)interact(near)}
 $('zoom').onclick=()=>{
  zoom=zoom===1?.65:zoom===.65?1.35:1
  $('zoom').textContent=zoom===1?'標準':zoom===.65?'遠景':'近景'
  camera()
 }
 document.addEventListener('keydown',e=>{
  let k=e.key.toLowerCase()
  if(!$('resume').hidden)return
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(box.open){if(k==='m'&&box.classList.contains('wide')&&!e.repeat)box.close();return}
  if(Object.hasOwn(directions,k)){
   e.preventDefault()
   if(e.repeat)return
   $('target').hidden=true;path=[];destination=-1;keys.add(k);startWalk();return
  }
  if(e.repeat)return
  if(k==='h'&&s.phase==='free')return go(4)
  if(k==='p')return wardrobe()
  if(k==='l')return academy()
  if(k==='k')return board()
  if(k==='n')return newspaper()
  if(k==='f')return near>=0?interact(near):mapView()
  if(k==='escape')return menu()
  if(k.length===1&&'mbj'.includes(k))tool('mbj'.indexOf(k))
 })
}
