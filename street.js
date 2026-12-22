// Street activities use the same ledger and save as school and stores.
const propertyValue=()=>(s.houses||[]).reduce((v,i)=>v+homes[i-firstHome][2],0)
const ownedList=()=>s.houses?.length?'<br>自有住宅・'+s.houses.map(i=>places[i]).join('、'):''
function streetDirectory(){
 return '<h3>住宅與垃圾桶</h3><div class="directory">'+places.slice(firstHome).map((name,n)=>{
  const i=n+firstHome
  const tag=i>=firstBin?(s.checkedBins?.[i]===s.day?'已查看':'查看'):s.houses?.includes(i)?'自有':homes[n][2]+' 元'
  return '<button onclick="go('+i+')">'+name+'<small>'+district(...gates[i])+'・'+tag+'</small></button>'
 }).join('')+'</div>'
}
function houseOffer(i){
 const cost=homes[i-firstHome][2],owned=s.houses?.includes(i),used=s.restDay===s.day
 const intro='<div class="note">'+balance()+'<br>'+statusLine()+'</div>'
 if(owned)return show(places[i]+'・自有住宅',intro+'<p>房產價值 '+cost+' 元。所有住宅合計每天能休息一次。</p>',[
 ['在這裡休息',()=>{s.restDay=s.day;change('在'+places[i]+'休息',0,6,0,2,'適時休息可以恢復精神。');feedback()},used?'今天休息過了':'免費・心情 '+moodEffect(6)+'・體力 '+energyEffect(2),used||(s.energy===5&&s.mood===100)]])
 show(places[i]+'・出售中',intro+'<p>售價 '+cost+' 元。購屋後按原價計入房產，不能轉售。每天可在一處住宅免費休息，最多回復 2 點體力和 6 點心情。</p>',[
 ['購買'+places[i],()=>{s.houses??=[];s.houses.push(i);change('購買'+places[i],-cost,0,0,0,'房產增加 '+cost+' 元，淨資產不變。現金變少了，要留夠日常開銷。');feedback()},s.cash<cost?'現金還差 '+(cost-s.cash)+' 元':'現金 −'+cost+' 元・房產 +'+cost+' 元・買後剩 '+(s.cash-cost)+' 元',s.cash<cost],['再考慮',closeBox]])
}
const binArt='<svg class="streetArt" viewBox="0 0 60 68" stroke="#493524" stroke-width="3" stroke-linejoin="round"><ellipse cx="31" cy="62" rx="25" ry="4" fill="#54392144" stroke="none"/><path fill="#258779" d="M8 16H52L47 60H13Z"/><path fill="#6ec5a1" d="M9 16H41L38 59H14Z"/><path fill="#f9c546" d="M4 11H56V19H4ZM20 10V4H39V10Z"/><path stroke="#fff6cc" fill="none" d="M17 41L25 27L34 42H22M21 36L17 42L14 36M29 29L25 26L22 32"/></svg>'
function binPin(i){
 const [x,y]=bins[i-firstBin]
 return '<button class="bin" style="left:'+x+'px;top:'+y+'px" onclick="go('+i+')"><span>'+places[i]+(s.checkedBins?.[i]===s.day?' ✓':'')+'</span>'+binArt+'</button>'
}
const recycling={'紙盒':1,'寶特瓶':2,'鋁罐':3,'舊報紙':1}
function searchBin(i){
 const used=s.checkedBins?.[i]===s.day
 show(places[i],binArt+'<p>鎮上的清潔員會幫你找出可回收物。現實生活請勿伸手翻垃圾桶。</p>',[
 ['請清潔員查看',()=>{
  s.checkedBins??={};s.checkedBins[i]=s.day
  const item=Object.keys(recycling)[Math.floor(Math.random()*4)]
  s.scraps??=[];s.scraps.push(item)
  change('找到'+item,0,0,0,0,'已放入背包。按 B 回收可得 '+recycling[item]+' 元。');feedback()
 },used?'今天已查看，明天再來':'隨機一件・免費・每天一次',used]])
}
function streetBag(){
 const actions=[]
 if(s.links)actions.push(['吃烤香腸 × '+s.links,()=>{
  s.links--;change('吃烤香腸',0,3,0,1,'吃掉一根香腸。');feedback()
 },'心情 '+moodEffect(3)+'・體力 '+energyEffect(1),s.energy===5&&s.mood===100])
 if(s.scraps?.length){
  const amount=s.scraps.reduce((v,k)=>v+recycling[k],0)
  actions.push(['回收全部・'+s.scraps.length+' 件',()=>{s.scraps=[];change('交給回收站',amount,0,0,0,'分類後的材料可以再利用。');feedback()},s.scraps.join('、')+'・現金 +'+amount+' 元'])
 }
 return actions
}
function riskShop(i){
 const food=i===11,used=s.rounds?.[i]===s.day,actions=[]
 const unit=food?'1 根香腸':'5 元',short=food?!s.links:s.cash<5
 if(food)actions.push(['買一根烤香腸',()=>{s.links=(s.links||0)+1;change('買烤香腸',-6,0,0,0,'已放入背包。可直接吃，或拿一根和攤主比骰子。');feedback()},s.cash<6?'現金不足':'現金 −6 元・吃掉最多恢復體力 1、心情 3',s.cash<6])
 actions.push(['不下注，保留'+unit,closeBox,'沒有損失'],[food?'賭香腸・押一根':'押 5 元擲骰子',()=>{
  const die=Math.floor(Math.random()*6)+1,win=die>=5
  s.rounds??={};s.rounds[i]=s.day
  if(food)s.links+=win?1:-1
  change((food?'賭香腸':'賭場')+'・擲出 '+die+' 點，'+(win?'淨贏':'失去')+unit,food?0:win?5:-5,0,0,0,(food?'剩下 '+s.links+' 根香腸。':'')+'六面中只有兩面能贏。上次輸了，下一次也不會更容易贏。');feedback()
 },used?'今天已體驗':short?'沒有足夠的'+(food?'香腸':'現金'):(food?'香腸 +1 根 或 香腸 −1 根':'現金 +5 元 或 現金 −5 元'),used||short])
 show(places[i],'<div class="note">現金 '+s.cash+' 元・香腸 '+(s.links||0)+' 根</div><p>擲一顆公平骰子。5、6 點淨贏 '+unit+'（1/3），1 到 4 點失去 '+unit+'（2/3）。輸的機會較大。</p><small>只用遊戲資源，每天限一次，無法儲值或兌現。</small>',actions)
}
function stranger(n){
 const [,,name,,ask,cost]=residents[n]
 if(s.phase!=='free'||doneToday(n))return show(name,'現在沒有邀約。')
 const loss=n===10?20:30,fatigue=Math.min(s.energy,n===10?2:3)
 const why='這是詐騙。先停止付款，保留對話，找信任的大人一起查證。'
 show(name,'<div class="note">現金 '+s.cash+' 元・'+statusLine()+'</div><p>「'+ask+'」</p>',[
 ['拒絕付款，找大人查證',()=>{recordVisit(n);change('防詐・拒絕'+name,0,0,1,0,why);feedback()},'現金不變・知識 +1'],
 ['交給對方 '+cost+' 元',()=>{recordVisit(n);change('受騙・'+name,-cost,-loss,0,-fatigue,why);feedback()},'現金 −'+cost+' 元・心情 '+moodEffect(-loss)+'・體力 '+delta(-fatigue)+(s.cash<cost?'（現金不足）':''),s.cash<cost]])
}
// [kind, starting x, road y, left limit, right limit, pixels per second]
const lanes=[
 ['car',940,600,560,1860,140],['bike',2310,600,1980,3500,96],
 ['bike',950,1320,220,1560,90],['car',2200,1320,1900,2580,145],
 ['car',1510,2180,1140,2150,150],['bike',800,2180,710,860,75],
 ['bike',3040,2180,2450,3370,90],['pet',370,1320,210,530,33],
 ['pet',450,2180,400,530,43],['pet',3300,1320,2950,3630,52]
]
let streetsMoved=false
const walkers=patrols.map(([x,y,min,max],n)=>({kind:'npc',n,x,y,min,max,speed:28+n%4*5,w:40,h:25}))
const actors=[...walkers,...lanes.map(([kind,x,y,min,max,speed],n)=>({kind,n,x,y,min,max,speed,w:{car:69,bike:55,pet:36}[kind],h:kind==='pet'?17:26}))]
function bounds(a,x,y){return [x-a.w,y-a.h-8,x+a.w,y+a.h]}
actors.forEach((a,i)=>{
 a.dir=i%2?1:-1;a.rect=bounds(a,a.x,a.y);solids.push(a.rect)
})
function trafficHit(a){
 if(!a||!['car','bike'].includes(a.kind)||!['school','free'].includes(s.phase)||box.open)return
 // The same contact cannot drain stats each frame or on a save reload.
 if(s.lastHit?.day===s.day&&distance([s.x,s.y],s.lastHit.point)<38)return
 s.lastHit={day:s.day,point:[s.x,s.y]}
 stopWalk()
 change('被'+(a.kind==='car'?'汽車':'腳踏車')+'撞到',0,-5,0,-1,'先停下來，確認自己是否受傷，再找大人幫忙。過馬路前先停、看、聽。')
 feedback()
}
function vehicleAt(x,y){
 return actors.find(({kind,rect:[l,t,r,b]})=>(kind==='car'||kind==='bike')&&x>=l&&x<=r&&y>=t&&y<=b)
}
function advance(a,dt){
 const npc=a.kind==='npc',id=gates.length+a.n
 if(npc&&(destination===id||distance([s.x,s.y],targets[id])<68))return false
 let v=(npc?a.y:a.x)+a.speed*dt*a.dir
 if(v<a.min||v>a.max){a.dir*=-1;return false}
 const x=npc?a.x:v,y=npc?v:a.y,r=bounds(a,x,y)
 const inside=([u,w])=>u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3]
 if(inside([s.x,s.y])){
  a.dir*=-1
  if(!path.length)trafficHit(a)
  return false
 }
 if(targets.some((p,i)=>(!npc||i!==id)&&inside(p))||actors.some(b=>b!==a&&Math.abs(b.x-x)<a.w+b.w-22&&Math.abs(b.y-y)<a.h+b.h-11)||
 path.some((p,i)=>!clearLine(i?path[i-1]:[s.x,s.y],p,[r]))){
  a.dir*=-1;return false
 }
 a.x=x;a.y=y;a.rect.splice(0,4,...r);streetsMoved=true
 if(npc){
  residents[a.n][1]=y;targets[id]=[x,y+31]
 }
 return true
}
function vehicle([kind,x,y],n){
 const rim='<circle r="12" fill="#514342"/><circle r="6" fill="#f9de9d"/>'
 const drawings={
 car:'<path fill="'+(n%2?'#59acb4':'#ed7350')+'" d="M6 53V29L21 25 35 7H72L92 30 111 36V57H6Z"/><path fill="#c2ebef" d="M26 28L39 12H53V28ZM59 12H70L84 28H59Z"/><rect x="99" y="38" width="12" height="8" rx="3" fill="#ffe58e"/><g transform="translate(26 56)">'+rim+'</g><g transform="translate(88 56)">'+rim+'</g>',
 bike:'<g fill="none"><circle cx="21" cy="76" r="17"/><circle cx="78" cy="76" r="17"/><path stroke="#ad482d" stroke-width="5" d="M21 76L36 51 49 76H21L66 54 78 76 63 43H71"/></g><path d="M47 39L37 52 57 58 52 74" fill="none" stroke-width="9"/><path d="M39 48L49 27 56 39 68 43" stroke="#337972" stroke-width="12"/><circle cx="54" cy="18" r="14" fill="#ffd6a1"/><path fill="#ffd358" d="M37 18Q47 -9 72 11L74 16Z"/><circle cx="61" cy="21" r="1"/>',
 pet:'<path d="M22 38Q-2 35 8 14" fill="none" stroke-width="7"/><path fill="'+(n%2?'#f7c477':'#fff1d5')+'" d="M18 53V32Q20 23 43 28L44 6 55 15 68 7 70 31Q69 40 54 39V54H46V43H29V54Z"/><path d="M51 22V25M63 22V25M56 29L59 30"/>'
 }
 return '<svg id="ride'+n+'" aria-label="'+({car:'汽車',bike:'腳踏車',pet:'小貓'})[kind]+'" class="'+kind+'" viewBox="0 0 '+({car:'118 74',bike:'100 100',pet:'76 60'})[kind]+'" style="left:'+x+'px;top:'+y+'px" stroke="#493029" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+drawings[kind]+'</svg>'
}
function startTraffic(){
 $('traffic').innerHTML=lanes.map(vehicle).join('')
 let last=performance.now()
 function update(now){
  requestAnimationFrame(update)
  const dt=Math.min(.06,(now-last)/1000)
  if(dt<.025)return
  last=now
  if(document.hidden||box.open||!$('resume').hidden)return
  for(const a of actors){
   if(box.open)break
   const npc=a.kind==='npc',el=$((npc?'walker':'ride')+a.n)
   const moved=advance(a,dt)
   el.classList.toggle(npc?'walking':'roaming',moved)
   if(npc)el.style.top=a.y+'px'
   else{el.style.left=a.x+'px';el.style.scale=a.dir+' 1'}
  }
 }
 requestAnimationFrame(update)
}
function bedtime(){
 return `<svg class="sleep" role="img" aria-label="小栗躺進被窩，慢慢睡著" viewBox="0 0 440 145">
 <rect width="440" height="145" rx="16" fill="#484367"/>
 <path d="M0 110H440V145H0Z" fill="#8f5850"/>
 <g stroke="#4c302b" stroke-width="4" stroke-linejoin="round">
 <rect x="324" y="12" width="95" height="74" rx="8" fill="#252e57" stroke="#d99b64"/>
 <path fill="#ffe09b" stroke="none" d="M353 24a18 18 0 1 0 15 26 21 21 0 0 1-15-26"/>
 <path stroke="#ffd591" d="M386 33h10m-5-5v10m-47 27h6m-3-3v6m39 5h8m-4-4v8"/>
 <rect x="84" y="45" width="24" height="90" rx="8" fill="#d2824c"/>
 <rect x="102" y="76" width="228" height="42" rx="13" fill="#fff0c5"/>
 <rect x="104" y="62" width="80" height="32" rx="12" fill="#f5bd85"/>
 <g class="doze"><g transform="translate(148 68) rotate(-90)">
 <path d="M-25 20H25V94H-25Z" fill="#289589"/>
 <rect x="-33" y="-34" width="66" height="62" rx="25" fill="#ffdaab"/>
 <path d="M-31 6Q-50-40 0-39T32 7L22-14 5-7 8-16-27-6Z" fill="#6e3727"/>
 <path d="M-22 4q6 6 12 0M10 4q6 6 12 0M-4 17q4 3 8 0" fill="none" stroke-width="3"/>
 </g></g>
 <g class="quilt"><path fill="#468b93" d="M175 115V61Q244 45 318 77L331 115Z"/>
 <path d="M202 85H299M246 61V112" stroke="#85cabb" stroke-width="6"/>
 <path fill="#f6ca73" d="M174 57H196V115H174Z"/></g>
 <path d="M88 106H333V124H88ZM314 69H339V134H314Z" fill="#ce7948"/>
 <path d="M19 96H74V134H19ZM46 97V65" fill="#bd7043"/>
 <path d="M22 71L32 39H60L70 71Z" fill="#ffda80"/>
 </g><text class="dream" x="186" y="43" font-size="21" fill="#fff3bc">Z z z</text></svg>`
}
