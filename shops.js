// A job is accepted in person. Payment and energy cost are posted together.
const stores={
 6:{who:'阿暖主廚',job:'午餐配菜員',pay:12,cost:1,color:'#c95438',line:'歡迎來吃飯！今天也缺一位小幫手，能幫我照訂單配餐嗎？'},
 1:{who:'櫃員阿哲',job:'零錢清點員',pay:16,cost:2,color:'#33738e',line:'存款、提領都可以找我。想練習點錢嗎？這裡有一張換零單。'},
 7:{who:'店長小墨',job:'書展採購員',pay:15,cost:2,color:'#33785f',line:'讀一本書，或幫我替班級書展挑兩本不同的書吧！'}
}
const menus=[['南瓜濃湯',6,1,2],['番茄蛋包飯',14,3,5],['栗子定食',21,5,8]]
const workplaceIds=[6,1,7]
function merchant(i){
 const m=stores[i]
 const hat=i===6?'<path fill="#fffaf0" d="M23 30V21Q8 8 27 6Q38 -6 48 7Q68 5 54 22V30Z"/>':i===7?'<path fill="#d9a946" d="M11 29Q7 5 47 8L65 21 55 28Z"/>':'<path fill="#523527" d="M16 33Q5 6 45 11Q66 11 59 35L45 23Z"/>'
 return `<div class="vendor" style="--accent:${m.color}"><svg viewBox="0 0 76 80" aria-hidden="true" stroke="#56382c" stroke-width="2.5" stroke-linejoin="round">
 <path fill="${m.color}" d="M8 80Q10 47 38 50Q67 47 68 80Z"/><path fill="#fff9df" d="M22 53L38 73 54 53Z"/>
 <rect x="14" y="15" width="47" height="46" rx="21" fill="#ffdaa4"/>${hat}
 <path d="M28 36v5m19-5v5m-15 7q6 6 12 0" fill="none" stroke-linecap="round" stroke-width="3"/>
 ${i===1?'<g fill="none"><circle cx="27" cy="39" r="8"/><circle cx="48" cy="39" r="8"/><path d="M35 39h5"/></g>':''}
 </svg><div><b>${m.who}</b><small>${m.line}</small></div></div>`
}
function jobDone(i){return s.shifts?.[i]===s.day}
function atShop(i){return distance([s.x,s.y],gates[i])<53}
const workLevel=i=>i===1?2:i===7?3:1
function jobStatus(i){
 if(needs(workLevel(i))&&s.shift?.shop!==i)return needs(workLevel(i))
 const m=stores[i]
 if(jobDone(i))return '今天已領薪'
 if(s.shift?.shop===i)return '工作中・繼續任務'
 return '薪水 +'+salary(i)+' 元・體力 −'+m.cost
}
function wages(day){
 // Before shop jobs were added, completed deliveries had no pay field.
 // Derive that amount for the report only. Cash already includes it.
 return s.log.reduce((sum,a)=>{
  if(day&&a.day!==day)return sum
  const legacy=a.pay==null&&/^完成.+的委託$/.test(a.label)&&/^現金 \+4・/.test(a.detail)
  return sum+(legacy?4:(a.pay??0))
 },0)
}
function income(){
 return '<div class="note">工作與活動收入　今日 '+wages(s.day)+' 元・累計 '+wages()+' 元</div>'
}
function board(){
 const tasks=workplaceIds.map(i=>[places[i]+'・'+stores[i].job,()=>go(i),jobStatus(i)+'　'+district(...gates[i])+'・點選帶路',false,s.shift?.shop===i])
 show('小鎮任務板',levelPanel()+'<button onclick="academy()">等級與升級考</button>'+challengeCard()+'<button onclick="analyst()" '+(needs(4)||s.phase!=='free'||s.analysisDay===s.day?'disabled':'')+'>行情分析員<small>'+(needs(4)||(s.analysisDay===s.day?'已完成':s.phase==='free'?'薪水 +8 元':'放學後開放'))+'</small></button>'+income()+'<p>放學後到店找店員接工作。每家每天一次，完成才扣體力、領薪水。</p>'+
 (s.shift?'<p>進行中　'+places[s.shift.shop]+'・'+stores[s.shift.shop].job+'</p>':'')+
 '<h3>居民委託</h3>'+(errands()||'<small>目前沒有送件。點下方的居民找工作。</small>')+'<h3>店家招募</h3>',
 [...tasks,...[0,2,5,7].map(n=>[residents[n][2]+'・'+residents[n][6],()=>go(gates.length+n),doneToday(n)?'今天已完成':s.jobs?.includes(n)?'已接下・見上方委託':'跑腿費 4 元・點選帶路',doneToday(n)||s.jobs?.includes(n)])])
}
function shopOffer(i,actions,offer){
 if(i===6){
  for(const [dish,base,energy,mood] of menus){
   const price=mealPrice(base)
   const full=s.energy===5&&s.mood===100
   offer('享用'+dish,'內用，立即恢復',-price,mood,0,energy,'餐費已付清。體力上限 5，心情上限 100。',()=>{},full?'體力和心情已滿':'')
  }
 }
 if(i===7){
  actions.push(['知識書架・免費閱讀',shelf,'六本理財小書，已讀 '+(s.read?.length||0)+' 本'])
  offer('購買記帳練習本','現場完成練習',-9,1,3,0,'把收入和支出分開記，月底才能看出錢花在哪裡。',()=>{},s.log.some(a=>a.day===s.day&&a.label==='購買記帳練習本')?'今天已練習':'')
 }
 const current=s.shift?.shop===i
 const work=[(current?'繼續工作':'找'+stores[i].who+'接任務')+'・'+stores[i].job,()=>jobIntro(i),jobStatus(i),jobDone(i),!jobDone(i)]
 if(i!==1)actions.unshift(work)
}
function jobIntro(i){
 if(needs(workLevel(i))&&s.shift?.shop!==i)return academy()
 const m=stores[i]
 if(s.phase!=='free'||!atShop(i)||jobDone(i))return board()
 if(s.shift&&s.shift.shop!==i)return show('手上還有工作','先完成或取消「'+stores[s.shift.shop].job+'」，再接另一份。',[['回到原店',()=>go(s.shift.shop)],['取消原工作',()=>cancelShift(i),'不扣體力，不領薪水']])
 if(s.shift)return work()
 const desc=i===1?'依照換零單湊出指定金額。練習用的錢不會從你的錢包扣除。':i===6?'依照顧客的訂單，選對餐點和份數。':'在預算內買兩本不同的書，讓剩下的錢最少。'
 show(m.job,merchant(i)+'<p>'+desc+'</p><div class="note">'+jobStatus(i)+'。答錯可以重試。進度保留到完成或取消，薪水按交件日計算。</div>',[
 ['接下工作',()=>{s.shift={shop:i,day:s.day,picks:[]};change('接下'+m.job,0,0,0,0,'到'+places[i]+'完成工作可賺 '+salary(i)+' 元，實際薪水按交件日計算。');work()},s.energy<m.cost?'體力不足，先到餐廳或使用背包食物':'完成後領薪水',s.energy<m.cost,true],
 ['回店裡',()=>activity(i)]])
}
function cancelShift(next){
 const i=s.shift.shop
 show('要放下這份工作嗎？',stores[i].job+'的進度會清除，不扣體力、不領薪水。',[['保留工作',()=>activity(next)],['確定取消',()=>{delete s.shift;change('取消'+stores[i].job);activity(next)}]])
}
function ticket({shop,day,picks}){
 const qty=k=>picks.filter(x=>x===k).length
 if(shop===6){
  const need=[1+day%2,1+(day%3===0?1:0),day%2===0?1:0]
  return {prompt:'客人要 '+menus.map(([name],k)=>need[k]?name+' × '+need[k]:'').filter(Boolean).join('、')+'。',labels:menus.map(a=>a[0]),max:need.reduce((a,b)=>a+b),ok:need.every((n,k)=>qty(k)===n),hint:'照著訂單核對餐點和份數，多放的也要拿掉。'}
 }
 if(shop===1){
  const goal=12+(day*7)%24,coins=[10,5,1],sum=picks.reduce((a,k)=>a+coins[k],0)
  return {prompt:'請換 '+goal+' 元零錢。盤子裡有 '+sum+' 元。',labels:coins.map(n=>n+' 元'),max:10,ok:sum===goal,hint:sum>goal?'金額太多，先拿回幾枚。':'還差 '+(goal-sum)+' 元。先放大面額，再用 1 元補足。'}
 }
 const prices=[7+day%4,11+day%3,16+day%5,21+day%2],limit=25+day%9
 const totals=prices.flatMap((p,k)=>prices.slice(k+1).map(q=>p+q))
 const best=Math.max(...totals.filter(n=>n<=limit)),sum=picks.reduce((a,k)=>a+prices[k],0)
 return {prompt:'預算 '+limit+' 元，選兩本不同的書，讓餘額最少。目前合計 '+sum+' 元。',labels:['昆蟲記','小鎮地圖集','海洋探險','星星故事'].map((n,k)=>n+' '+prices[k]+' 元'),max:2,ok:picks.length===2&&picks[0]!==picks[1]&&sum===best,hint:sum>limit?'超出預算了，換一本便宜的。':'比較兩兩搭配的總價，找出最接近預算又沒超過的組合。'}
}
function work(hint=''){
 const a=s.shift
 if(!a)return board()
 const i=a.shop,m=stores[i]
 if(!atShop(i)||s.phase!=='free'||jobDone(i))return board()
 const t=ticket(a),p=a.picks
 function update(){save();work()}
 const actions=t.labels.map((label,k)=>['＋ '+label+'　× '+p.filter(x=>x===k).length,()=>{p.push(k);update()},'',p.length>=t.max||(i===7&&p.includes(k))])
 const tired=s.energy<m.cost
 show(m.job+'・'+m.who,'<p>'+t.prompt+'</p><div class="note">'+(hint||'點選下方品項加入，按「交件」核對。')+'</div>',[
 ...actions,['拿回最後一項',()=>{p.pop();update()},'',!p.length],
 ['交件領 '+salary(i)+' 元',()=>{
  if(s.shift!==a||jobDone(i)||s.energy<m.cost)return
  if(!ticket(a).ok)return work(ticket(a).hint)
  s.shifts??={};s.shifts[i]=s.day;delete s.shift
  change(m.job+'領薪',salary(i),0,1,-m.cost,m.who+'說：「核對完成，謝謝你！」今天在這家店的工作完成了。',salary(i))
  feedback()
 },tired?'體力不足，先補充體力再回店裡':'完成後現金 +'+salary(i)+' 元・體力 −'+m.cost+'，知識 +1',tired,true],
 ['暫停，回店裡',()=>activity(i),'保留進度，隨時可回來'],['取消工作',()=>cancelShift(i)]])
}
const toys=[
 ['彩虹陀螺',8,3,0,'旋轉時，看見不同顏色混在一起。','<path fill="#ef8367" d="M23 5h4v10h-4zM5 24L25 46 45 24Z"/><ellipse cx="25" cy="22" rx="20" ry="8" fill="#ffe16e"/><ellipse cx="25" cy="22" rx="10" ry="4" fill="#53bdba"/>'],
 ['拼圖方塊',18,4,1,'先找角落，再按顏色拼出晴栗鎮。','<path fill="#5babc9" d="M4 24h20v20H4z"/><path fill="#e96447" d="M25 24h20v20H25z"/><path fill="#ffcc4b" d="M14 22L24 4 36 22Z"/>'],
 ['抱抱小熊',28,8,0,'抱著小熊休息，給自己一點放鬆時間。','<g fill="#efad58"><circle cx="11" cy="11" r="8"/><circle cx="39" cy="11" r="8"/><circle cx="25" cy="26" r="20"/></g><ellipse cx="25" cy="34" rx="10" ry="7" fill="#fff1cd"/><path d="M17 21v4m16-4v4m-10 6h4" stroke-width="4"/>'],
 ['木製小火車',42,7,2,'設計車站路線，算算每站上車的人數。','<path fill="#4aa684" d="M4 11h18v13h16v-9h5v21H4Z"/><path fill="#ffb63b" d="M3 6h21v6H3zM9 16h8v8H9Z"/><circle fill="#ee7551" cx="13" cy="37" r="7"/><circle fill="#ee7551" cx="36" cy="37" r="7"/>']
]
function playthings(){
 return (s.toys||[]).map(k=>{
  const [name,,mood,learn,why]=toys[k]
  const used=s.played?.[k]===s.day
  return ['玩'+name,()=>{
   if(s.played?.[k]===s.day)return
   s.played??={};s.played[k]=s.day
   change('玩'+name,0,mood,learn,0,why);feedback()
  },used?'今天玩過了，明天可以再玩':'心情 '+moodEffect(mood)+(learn?'・知識 +'+learn:'')+'，玩具會保留',used]
 })
}
function toyStore(){
 show('小熊玩具店','<p>現金 '+s.cash+' 元・每款只能買一個。買完可在背包每天玩一次，不能轉賣。</p><small>店長小提醒：先留下明天需要的錢，再挑喜歡的玩具。</small>',
 [...toys.map(([name,cost,mood,learn,,picture],k)=>{
 const owned=s.toys?.includes(k)
 return ['<svg viewBox="0 0 50 50" style="float:left;margin-right:.7em" stroke="#553829" stroke-width="2" aria-hidden="true">'+picture+'</svg>'+name+'・'+cost+' 元',()=>{
 if(s.cash<cost||s.toys?.includes(k))return
 s.toys??=[];s.toys.push(k)
 change('買'+name,-cost,0,0,0,'玩具已放進背包。買玩具是消費，不計入淨資產。')
 show('帶回了'+name,'<p>花了 '+cost+' 元，現金剩 '+s.cash+' 元。</p>'+balance(),[['打開背包',()=>tool(1)],['繼續逛',toyStore],['離開',closeBox]])
 },owned?'已經擁有':s.cash<cost?'現金不足':'現金 −'+cost+' 元・玩時心情最多 +'+mood+(learn?'・知識 +'+learn:'')+'，買後剩 '+(s.cash-cost)+' 元',owned||s.cash<cost]
 }),['打開背包',()=>tool(1)]])
}
