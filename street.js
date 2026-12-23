// Street activities use the same ledger and save as school and stores.
const propertyValue=()=>(s.houses||[]).reduce((v,i)=>v+homes[i-firstHome][2],0)
const ownedList=()=>s.houses?.length?'<br>自有住宅・'+s.houses.map(i=>places[i]).join('、'):''
function streetDirectory(){
 return '<h3>住宅與垃圾桶</h3><div class="directory">'+places.slice(firstHome,firstMart).map((name,n)=>{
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
 show(places[i],binArt+'<p>要請清潔員打開驚喜箱嗎？每桶每天一次。現實中不要翻找垃圾。</p><small>一半機會拿到回收物，四分之一機會得到環保獎勵，其餘可能遇到異味或白忙一場。</small>',[
 ['請清潔員查看',()=>{
  s.checkedBins??={};s.checkedBins[i]=s.day
  const roll=Math.floor(Math.random()*8)
  if(roll<4){
   const item=Object.keys(recycling)[roll]
   s.scraps??=[];s.scraps.push(item)
   change('找到'+item,0,0,0,0,'已放入背包。按 B 回收可得 '+recycling[item]+' 元。')
  }else if(roll<6)change('分類小達人',5,3,0,0,'幫清潔員認出可回收的材料，領到環保獎勵。')
  else if(roll===6)change('一陣異味',0,-6,0,0,'你退後幾步，請清潔員處理。')
  else change('空空如也',0,0,0,-1,'跑了一趟，今天這裡已經清空了。')
  feedback()
 },used?'今天已查看，明天再來':'可能現金 +5 元、心情 '+moodEffect(3)+'，或心情 '+moodEffect(-6)+'、體力 '+delta(-Math.min(1,s.energy)),used],['先離開',closeBox,'不影響數值']])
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
 const tint=n%2?'#3b9d99':n===0?'#e65d37':'#ebb43d'
 const tire='<circle r="12" fill="#27242b"/><circle r="8" fill="#9ca9ad"/><circle r="4" fill="#f8dfae"/>'
 const wheel='<ellipse cx="3" cy="-3" rx="17" ry="18" fill="none" stroke-width="5"/><ellipse rx="17" ry="18" stroke="#423b39" fill="none" stroke-width="4"/><path stroke="#a89b81" stroke-width="1.5" d="M-16 0H16M0-17V17M-11-12L11 12M-11 12L11-12"/><circle r="3" fill="#ffbe48"/>'
 const drawings={
 car:`<ellipse cx="61" cy="58" rx="56" ry="13" fill="#42251355" stroke="none"/>
 <path fill="${tint}" d="M4 28L16 13 78 11 113 25V47L100 60H6Z"/>
 <path fill="#49262955" d="M100 37L113 25V47L100 60Z"/>
 <path fill="#fff8cb" d="M70 36L83 21 111 25 98 38Z"/>
 <path fill="#fff6ca" d="M14 29L29 5 68 5 82 22 69 36Z"/>
 <path fill="#7fb7ca" d="M19 30L29 11H46V33ZM51 11H62L74 35 51 33ZM65 10L72 7 87 22 77 34Z"/>
 <path d="M24 26L34 16M55 22L60 17" stroke="#d8f2ed"/>
 <path d="M9 41L91 45" stroke="#ffffff88"/><path d="M48 38V56M39 41H44" stroke-width="2"/>
 <path d="M99 50L113 38" stroke="#553931" stroke-width="5"/><path d="M99 39L103 36" stroke="#fff39e" stroke-width="6"/>
 <g transform="translate(25 57)">${tire}</g><g transform="translate(80 58)">${tire}</g>`,
 bike:`<ellipse cx="51" cy="89" rx="48" ry="10" fill="#41251b55" stroke="none"/>
 <g transform="translate(22 77)">${wheel}</g><g transform="translate(77 70)">${wheel}</g>
 <path d="M21 76L38 49 50 76H21L66 52 77 70 65 39H72" stroke="#a7422c" fill="none" stroke-width="5"/>
 <path d="M25 72L65 50" stroke="#ff9662" stroke-width="2"/>
 <path d="M40 43L59 48 52 62" stroke="#34475a" stroke-width="9" fill="none"/>
 <path d="M38 46L31 61 47 73" stroke="#4d403d" stroke-width="11" fill="none"/>
 <path fill="#167267" d="M26 46L38 23Q48 17 58 32L47 55Z"/><path d="M34 41L42 27 55 42 68 41" fill="none" stroke="#58bda0" stroke-width="8"/>
 <circle cx="53" cy="20" r="15" fill="#ffcb87"/><circle cx="62" cy="23" r="2"/>
 <path fill="#ec8638" d="M34 21Q32 0 55 1 69 1 73 14L46 21Z"/><path d="M40 13Q47 3 62 7" stroke="#ffe498" stroke-width="5" fill="none"/>
 <path fill="#e9b15e" d="M70 42L93 39 89 54 73 57Z"/><path fill="#8c5035" d="M70 42L78 36 93 39Z"/>`,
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

// Each counter offers a different set of goods, including a discounted combination.
const marts=[
 [['鮪魚飯糰',9,2,2],['熱豆漿',6,1,2],['關東煮',14,3,4],['飯糰＋熱豆漿',12,3,4]],
 [['地瓜',8,2,1],['鮮奶',7,1,2],['雙色霜淇淋',12,1,7],['地瓜＋鮮奶',13,3,3]]
]
function miniMart(i){
 const k=i-firstMart,goods=marts[k]
 show(places[i],'<div class="note">'+balance()+'<br>'+statusLine()+'</div><p>買了就吃。最後一項是組合價，比兩樣分開買少花 '+(goods[0][1]+goods[1][1]-goods[3][1])+' 元。只需要一樣時，單買比較省。</p><small>商品和價格為遊戲示範。</small>',goods.map(([name,cost,e,m])=>{
  const err=s.cash<cost?'現金不足':s.energy===5&&s.mood===100?'已經吃飽了':''
  return ['買'+name,()=>{change('買'+name,-cost,m,0,e,'在'+places[i]+'用餐。先想自己需要多少，再看優惠。');feedback()},'現金 −'+cost+' 元・體力 '+energyEffect(e)+'・心情 '+moodEffect(m)+(err?'（'+err+'）':''),!!err]
 }))
}
const shopStyles={
 [penShop]:['#196778','學用品與美術角','先買必需品，再選喜歡的款式','✏️ 📏'],
 [petShop]:['#94502c','毛球的家','記得留下明天的飼料費','🐾 🦴'],
 1:['#20577b','存提款櫃檯','存錢・借還款','🪙 🏦'],2:['#9a4627','果農直送','水果和麵包可帶回家','🍎 🥖'],3:['#426737','花田合作社','每份花價天天變','🌻 🌷'],
 6:['#a23d24','阿暖的熱食廚房','現點現做・內用','🍳 🥘'],7:['#216656','森林閱讀室','金融書架・採購實習','📚 📖'],8:['#483875','交易大廳','即時看盤・模擬交易','📊 📈'],9:['#8a4083','小熊收藏室','玩具可保留，明天還能玩','🧸 🧩'],
 10:['#493564','骰子桌','機率實驗・只用遊戲幣','🎲 🎲']
}
function storeStrip(title){
 const i=places.indexOf(title)
 if(i===11)return grillArt()
 const info=i===firstMart?['#006550','鮮食熱櫃','御飯糰・熱豆漿・關東煮','🍙 🍢']:i===firstMart+1?['#115c97','冰品與烤地瓜','雙色霜淇淋・鮮奶','🍦 🍠']:shopStyles[i]
 if(!info)return ''
 const [color,caption,note,pics]=info
 return '<div class="shopStrip" style="--brand:'+color+'"><svg viewBox="0 0 98 62" aria-hidden="true"><rect x="1" y="3" width="96" height="54" rx="10" fill="#fff3ce"/><text x="49" y="42" text-anchor="middle" font-size="33">'+pics+'</text></svg><div><b>'+caption+'</b><small>'+note+'</small></div></div>'
}
function grillArt(){
 const links=Array.from({length:6},(_,j)=>'<g transform="translate('+(61+j*31)+' '+(57+j%2*6)+') rotate(18)"><path d="M0 0V65" stroke="#eabf7c" stroke-width="4"/><rect x="-11" width="22" height="53" rx="11" fill="url(#roast)" stroke="#6c251c" stroke-width="2"/><path d="M-7 15L6 10M-7 26L7 21M-6 38L7 33" stroke="#712119" stroke-width="3"/><path d="M-5 6L-6 11M-6 30V33" stroke="#ffd18c" stroke-width="3"/></g>').join('')
 return `<svg class="grillArt" viewBox="0 0 420 160" aria-label="阿旺的炭烤香腸攤，有鐵網、烤腸、蒜頭與骰盅">
 <defs><linearGradient id="roast"><stop stop-color="#852316"/><stop offset=".32" stop-color="#fa9950"/><stop offset=".64" stop-color="#c43518"/><stop offset="1" stop-color="#671912"/></linearGradient><pattern id="mesh" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H10V10" stroke="#beb2a2" stroke-width="2"/></pattern></defs>
 <rect width="420" height="160" fill="#53332a"/><rect x="0" y="5" width="420" height="37" fill="#b9331d"/>
 <text x="210" y="32" text-anchor="middle" fill="#fff0ae" font-size="23" font-weight="900">阿 旺 炭 烤 香 腸　・　一 根 6 元</text>
 <path d="M0 49H420V160H0Z" fill="#a7693c"/><path d="M33 57H245L226 131H11Z" fill="#39292b" stroke="#e8dfc9" stroke-width="8"/>
 <path d="M39 68H226L209 121H24Z" fill="#a3381d"/><path d="M33 57H245L226 131H11Z" fill="url(#mesh)"/>${links}
 <g fill="#fff1ce"><ellipse cx="281" cy="88" rx="34" ry="24"/><ellipse cx="347" cy="115" rx="52" ry="30"/></g>
 <path d="M263 97Q247 77 272 74Q277 87 263 97M277 97Q266 83 287 72Q300 93 277 97M294 96Q287 85 304 81Q311 92 294 96" fill="#fffdfa" stroke="#c29c72" stroke-width="2"/>
 <path d="M326 48H374L385 95H317Z" fill="#67231c" stroke="#431610" stroke-width="4"/><ellipse cx="350" cy="48" rx="24" ry="6" fill="#bd5531"/>
 <rect x="324" y="100" width="39" height="35" rx="7" fill="white" stroke="#ae8b6a" stroke-width="2"/>
 ${[[333,109],[354,109],[344,117],[333,126],[354,126]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#c62f21"/>').join('')}
 </svg>`
}

// day, topic, revenue, alternative costs and explanation
const dailyJobs=[
 ['早餐代購',0,20,'同學付 20 元，請你送到學校。',['順路買 14 元飯糰',14],['改叫 25 元外送',25],'收款扣掉餐點和運費，才是你留下的錢。'],
 ['班級影印',0,24,'印 12 張講義，班費付你 24 元。',['每張 3 元',36],['每張 1 元',12],'每張便宜一點，印很多張就差很多。'],
 ['手作市集',2,30,'訂單只需要 3 條手環。',['買 3 份材料',21],['囤十份剩料不能退',40],'先看訂單數量，別為折扣囤貨。'],
 ['找零小幫手',0,10,'店主付 10 元。客人付 50 元買 30 元的書，多找的錢由你補。',['找 35 元',15],['找 20 元',0],'50 減 30 應找 20，多退的 15 元會超過工資。'],
 ['防詐海報',4,15,'學校付海報費 15 元，陌生人說先匯錢才給素材。',['用自己畫的圖',0],['匯給陌生人',35],'來路不明的付款要求要先查證。'],
 ['短期借用',3,16,'幫忙布置教室可收 16 元，需要一台投影機。',['租機含手續費',22],['向學校借用並歸還',0],'租借時要把手續費也算進去。'],
 ['存款任務',1,12,'整理一週存款紀錄可賺 12 元。',['使用免費明細',0],['訂購精裝報表',18],'費用會抵銷收入，先比較免費服務。'],
 ['便當預訂',2,36,'只有 3 人預付午餐，一份成本 10 元。',['備 5 份，剩下不能退',50],['照預訂做 3 份',30],'先確認需求，減少浪費。'],
 ['運動會飲水',0,28,'班費補助 28 元，要準備 6 瓶水。',['六瓶裝',22],['單買 6 瓶，每瓶 6 元',36],'用總價除以瓶數，比較每瓶成本。'],
 ['分期成本',3,32,'幫忙做模型可收 32 元，需要一組工具。',['分三次付 13 元，今天付清',39],['一次付清',25],'三筆小額合計 39 元，超過工作收入。'],
 ['花市訂單',4,40,'今天賣花可收 40 元，供應商提供兩種價格。',['使用預先約好的價格',31],['臨時按漲價後的價格進貨',48],'先約定成本，可以減少漲價帶來的風險。'],
 ['客服來電',4,18,'幫店家包貨賺 18 元，有人來電說要解除扣款。',['支付驗證費',38],['掛斷並找店長核對',0],'接到要求付款的電話，先找可信任的人查證。'],
 ['雨天送貨',0,26,'要交一份文件，今天有大雨。',['用現有防水袋搭公車',14],['叫專車送件',35],'別只看報酬，交通費也算成本。'],
 ['成果祭結算',1,50,'攤位收了 50 元，要留錢做下一次活動。',['場租 30 元再買 28 元裝飾',58],['只付場租 30 元',30],'把收入減去所有支出，剩下的錢才能存起來。']
]
function challengeCard(){
 const [title,,revenue]=dailyJobs[s.day-1]
 return '<button class="go" onclick="dailyChallenge()" '+(needs(2)||s.phase!=='free'||s.challengeDay===s.day?'disabled':'')+'>今日理財任務・'+title+'<small>'+(needs(2)|| (s.challengeDay===s.day?'已完成':s.phase==='free'?'收入 '+revenue+' 元，扣成本後可能賺或賠':'放學後開放'))+'</small></button>'
}
function dailyChallenge(){
 if(needs(2)||s.phase!=='free'||s.challengeDay===s.day)return
 const [name,topic,revenue,q,a,b,why]=dailyJobs[s.day-1]
 show(name,'<div class="note">現金 '+s.cash+' 元・'+dims[topic]+'</div><p>'+q+'</p>今天只做一次，先領報酬再付成本。',[a,b].map(([label,cost])=>{
  const net=revenue-cost
  return [label,()=>{
   s.challengeDay=s.day
   change('每日任務・'+name+'・'+label,net,0,1,0,'收入 '+revenue+' − 成本 '+cost+' ＝ '+net+' 元。'+why,Math.max(0,net))
   s.log.at(-1).topic=topic;save();feedback()
  },'成本 '+cost+' 元・現金 '+delta(net)+' 元・知識 +1'+(s.cash+net<0?'（現金不足）':''),s.cash+net<0]
 }))
}
const ranks=[
 null,['理財新手',0,'薄荷領巾、活存與提款、餐廳打工、每日新聞挑戰'],
 ['預算小管家',1,'每日理財任務、銀行零錢清點員、五天期定存、星星髮夾'],
 ['信用規劃師',4,'銀行借款、花田投資、書展採購員、探險眼鏡'],
 ['風險分析師',8,'股票買入、每日行情分析任務、金色皇冠']
]
const rank=()=>s.level||1
const schoolPoints=()=>s.log.reduce((sum,a)=>sum+(a.label==='上學與零用錢'?1:a.label==='圖書室閱讀'?2:0),0)
const needs=n=>rank()>=n?'':'需 Level '+n+'・到橡果學校升級'
const exams=[
 null,null,
 [['有 35 元，先留 15 元搭車，還能用多少？','20 元','35 元',0,'先扣掉必要支出。'],
 ['擺攤收 40 元，材料費 28 元，淨賺多少？','40 元','12 元',1,'收入減成本才是賺到的錢。'],
 ['存入銀行 10 元，沒有手續費，淨資產怎麼變？','增加 10 元','不變',1,'現金轉成存款，總額不變。']],
 [['借 30 元，費用 3 元，要還多少？','27 元','33 元',1,'本金和費用要一起還。'],
 ['花田買價 18 元，現在賣 14 元，結果是？','賠 4 元','賺 4 元',0,'賣價低於成本就會虧損。'],
 ['借款前先想什麼？','能否準時還清','如何一直借新錢',0,'先把還款列進預算。']],
 [['有人說股票一定會漲，可信嗎？','可信','不可信',1,'股價有漲有跌。'],
 ['每股跌 3 元，持有 2 股，市值變化是多少？','減少 6 元','減少 3 元',0,'價格差乘以股數。'],
 ['把明天的餐費全拿去買股票，可能怎樣？','一定有更多錢','可能不夠吃飯',1,'先留好生活費，再考慮風險。']]
]
function levelPanel(){
 const r=rank(),p=schoolPoints(),next=ranks[r+1]
 return '<div class="note"><b>Level '+r+'・'+ranks[r][0]+'</b><br>校園知識 '+p+' 點'+(next?'<progress max="'+next[1]+'" value="'+p+'"></progress>下一級需要 '+next[1]+' 點，升級考答對 2/3 題。':'・已達最高等級')+'<small>知識 '+s.learn+' 點，記錄你學了多少。升級考只看校園知識，每天上學 +1，圖書室閱讀 +2。兩種點數都不算進前後測。</small></div>'
}
function academy(){
 const p=schoolPoints(),next=ranks[rank()+1],actions=[]
 if(next)actions.push(['參加 Level '+(rank()+1)+' 升級考',()=>exam(0,[]),p<next[1]?'還差 '+(next[1]-p)+' 點校園知識':'免費，可重考，不計入前後測',p<next[1]])
 actions.push(['前往橡果學校',()=>go(0),'每天上學 +1 點，放學後圖書室閱讀 +2 點'])
 show('我的升級進度',growth()+levelPanel()+ranks.slice(1).map(([name,n,what],j)=>'<p><b>Level '+(j+1)+'・'+name+'</b>　'+(j<rank()?'已解鎖':n+' 點＋通過升級考')+'<br>'+what+'</p>').join('')+'<small>校園知識只計算上學與校內閱讀。升級考為自編練習，不影響前後測。原有持股與花田可賣出，還款不受等級限制。</small>',actions)
}
function exam(index,answers){
 const target=rank()+1,next=ranks[target]
 if(!next||schoolPoints()<next[1])return academy()
 const qs=exams[target]
 if(index===qs.length){
  const points=answers.filter((v,i)=>v===qs[i][3]).length,passed=points>=2
  if(passed){s.level=target;change('升級至 Level '+target,0,0,0,0,'已解鎖'+next[2]);pending=''}
  const why=qs.map(([q,a,b,k,note],i)=>'<p>'+(answers[i]===k?'✓ ':'再想想・')+q+'<br><b>'+[a,b][k]+'</b>　'+note+'</p>').join('')
  const links=target===2?['打開任務板',board]:target===3?['前往花田投資',()=>go(3)]:['前往星光股市',()=>go(8)]
  return show(passed?'升級成功！Level '+target+'・'+next[0]:'再試一次', '<b>答對 '+points+' / 3 題</b>'+(passed?growth()+'<div class="notice"><b>現在可以做什麼？</b><p>'+next[2]+'</p></div>':'<p>答對兩題即可升級，重考不扣錢。</p>')+levelPanel()+why,[passed?links:['重新挑戰',()=>exam(0,[])],['查看全部等級',academy]])
 }
 const [q,a,b]=qs[index]
 show('Level '+target+' 升級考・'+(index+1)+' / 3','<p>'+q+'</p><small>自編練習，答對 2 題即可升級。離開後從本次第一題重考。</small>',[a,b,'不知道'].map((label,i)=>[label,()=>exam(index+1,[...answers,i])]))
}
function analyst(){
 if(needs(4)||s.phase!=='free'||s.analysisDay===s.day)return
 const n=s.day%2,p=quote(n)
 show('行情分析員',marketPanel()+'<p>以今天的價格，兩股'+firms[n]+'值多少元？</p>答對現金 +8 元，答錯不扣錢，可重試。',(n?[p,p*2]:[p*2,p]).map(v=>[v+' 元',()=>{
  if(v!==2*p)return show('再算一次','兩股的價值是今天每股價格乘以 2。',[['再試一次',analyst]])
  s.analysisDay=s.day;change('行情分析員領薪',8,0,1,0,p+' × 2 ＝ '+v+' 元。',8);feedback()
 }]))
}
