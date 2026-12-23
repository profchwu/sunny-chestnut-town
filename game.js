const $=id=>document.getElementById(id), box=document.querySelector('dialog'), key='sunnyChestnut10'+(typeof location!=='undefined'&&new URLSearchParams(location.search).get('demo')==='1'?'-demo':'')

const fresh=()=>({days:[],day:1,cash:100,bank:0,mood:70,learn:0,energy:5,debt:0,units:0,bag:[],log:[],phase:'school',city:true,x:spawn[0],y:spawn[1],pre:[],post:[]})
let s=fresh(),saved=true
try{s=JSON.parse(localStorage.getItem(key))||s}catch{saved=false}
const price=()=>[20,16,22,19,14,18,23,20,15,12,17,24,18,21][s.day-1]
const total=()=>s.cash+savings()+s.units*price()+portfolio()+propertyValue()-s.debt
const delta=n=>n>0?'+'+n:String(n)
const balance=()=>`現金 ${s.cash} ＋ 活存 ${s.bank} ＋ 定存 ${lockedCash()} ＋ 花田 ${s.units*price()} ＋ 股票 ${portfolio()} ＋ 房產 ${propertyValue()} − 欠款 ${s.debt} ＝ 淨資產 ${total()} 元`
const icons=[
'<circle cx="16" cy="16" r="10" fill="#ffbf37"/><path d="M16 1v4m0 22v4M1 16h4m22 0h4M5 5l3 3m16 16 3 3M5 27l3-3M24 8l3-3"/>',
'<circle cx="16" cy="16" r="13" fill="#ffbd28"/><circle cx="16" cy="16" r="9" fill="#ffdf62"/><path d="M16 10v12m-4-9h8m-8 5h8"/>',
'<path fill="#ffaaa0" d="M5 12Q10 5 20 8l5-4v7l5 3v7l-5 1-3 6h-4v-3h-7v3H7l-2-6Q0 20 5 12Z"/><path d="M11 11h6m5 4v1"/>',
'<path fill="#f56859" d="M16 28C-13 9 11-3 16 10 22-3 45 9 16 28Z"/>',
'<path fill="#71c1e1" d="M2 6Q10 4 16 9Q22 4 30 6V26Q22 24 16 28Q10 24 2 26ZM16 9V28"/>',
'<path fill="#ffcf32" d="M19 1 5 19h9l-2 12 15-19h-9Z"/>',
'<path fill="#93c976" d="M2 7l9-4 10 4 9-4v22l-9 4-10-4-9 4ZM11 3v22M21 7v22"/><circle cx="16" cy="14" r="4" fill="#ff7252"/>',
'<path fill="#e49446" d="M11 7Q16-2 21 7Q28 8 28 18V28H4V18Q4 8 11 7Z"/><rect x="9" y="16" width="14" height="9" rx="2" fill="#ffd86c"/><path d="M13 11h6"/>',
'<rect x="5" y="4" width="22" height="25" rx="3" fill="#82bda4"/><path d="M10 4v25m4-18h9m-9 6h7"/>',
'<path d="M5 8h22M5 16h22M5 24h22" stroke-width="3"/>']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#65391e" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none">'+icons[i]+'</svg>'
function save(){
try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
}
function render(){
trackLedger()
$('paper').innerHTML='<small>晴栗日報 N・第 '+s.day+' 天</small>'+edition()[0]
save()
$('hud').innerHTML=`<button class="plate date" onclick="academy()" title="查看等級與升級考">${icon(0)}<div><small>晴栗鎮${key.endsWith('-demo')?'試玩':''} · ${s.phase==='school'?'早晨':'放學後'}</small>第 <b class="big">${s.day}</b> / 14 天 · Lv.${rank()}</div></button>
<div class="plate stats">${['現金','存款','心情','知識','體力'].map((t,i)=>`<div class="stat">${icon(i+1)}<div><small>${t}</small><b class="big">${[s.cash,savings(),s.mood,s.learn,s.energy+'/5'][i]}</b></div></div>`).join('')}</div>
<button onclick="menu()" aria-label="選單">${icon(9)}</button>`
$('spots').innerHTML=pins()
$('locals').innerHTML=npcPins()
renderBuddy()
camera()
$('task').innerHTML='<small>◆ 今日任務　·　淨資產 '+total()+' 元</small>'+(s.phase==='school'?'先去學校・找路人按 F 交談':'自由探索・靠近路人按 F')+(!saved?'（無法存檔）':'')
$('tools').innerHTML=['地圖 M','背包 B','手帳 J','任務 K'].map((t,i)=>`<button onclick="tool(${i})">${i===3?icon(1):icon(i+6)}${t}</button>`).join('')
}
// Format text nodes only. Preserve SVG paths, attributes and arithmetic in quiz questions.
function effects(html){
 return html.split(/(<[^>]+>)/g).map(part=>part.startsWith('<')?part:part.replace(/(?:跑腿費|完成可得|回收可得|交件領|限時獎金|答對可賺|已領取|加薪|工作可賺)\s*\d+ 元|\d+ 元跑腿費/g,v=>'<strong class="effect gain">'+v+'</strong>').replace(/(現金|知識|體力|心情|親密度|飼料|定存|存款|欠款|房產|薪水|持股|持有份數|淨資產|香腸|今日淨變化|比出發時|市值變化|較昨日)(最多)?\s*([+−-]\d+|0(?![\d/]))(\s*[元股根])?/g,
 (whole,stat,max,n)=>{const style=n==='0'?'flat':(n.startsWith('+')!==(stat==='欠款'))?'gain':'loss'
 return '<strong class="effect '+style+'">'+whole+'</strong>'
 })).join('')
}
let pending='',locked=false
let lastLedger
function trackLedger(){
 const current=[s.bank,s.debt,propertyValue(),s.units,shares(0)+shares(1),s.links||0,total(),lockedCash()]
 const tags=['存款','欠款','房產','持有份數','持股','香腸','淨資產','定存']
 const changes=lastLedger?current.map((v,i)=>v===lastLedger[i]?'':tags[i]+' '+delta(v-lastLedger[i])).filter(Boolean):[]
 lastLedger=current
 return changes
}
function hideInfo(){
 if(locked){
  document.querySelector('main').inert=true
  const resume=$('resume')
  resume.textContent=s.phase==='end'?'查看旅程結局':'返回日結'
  resume.hidden=false
  resume.onclick=()=>{
   resume.hidden=true
   document.querySelector('main').inert=false
   box.showModal()
  }
  box.close()
  resume.focus()
 }else box.close()
}
box.oncancel=e=>{if(locked){e.preventDefault();if(box.querySelector('.close'))hideInfo()}}
function show(title,body,actions=[],lock=false){
stopWalk();box.classList?.remove('wide');locked=lock
const notice=pending&&!body.includes(pending)?'<div class="notice" role="status">'+pending+'</div>':''
pending=''
box.innerHTML=(lock&&!title.includes('晚安晴栗鎮')&&!title.includes('旅程完成')?'':'<button class="close" aria-label="關閉視窗，返回" onclick="hideInfo()">關閉 ×</button>')+'<h2 id="title">'+title+'</h2>'+storeStrip(title)+effects(notice+body)
actions.forEach(([label,fn,hint='',disabled=false,go=false])=>{
let b=document.createElement('button');b.innerHTML=effects(label+(hint?'<small>'+hint+'</small>':''));b.disabled=disabled;b.onclick=fn;if(go)b.className='go';box.append(b)
})
if(!box.open)box.showModal()
box.querySelector('button:not(.close):enabled')?.focus();box.scrollTop=0
if(box.querySelectorAll){
 const links=title===places[1]?['存入','辦理定存','查看定存','零錢清點員','借 20','還清']:title===places[0]?['查看等級','圖書室閱讀']:[]
 const jump=document.createElement('div');jump.className='jump'
 const buttons=[...box.querySelectorAll('button')]
 for(const key of links){
  const target=buttons.find(b=>b.textContent.trim().startsWith(key))
  if(!target)continue
  const b=document.createElement('button');b.textContent='↓ '+(key==='存入'?'活存':key==='借 20'?'借款':key)
  b.onclick=()=>{target.focus({preventScroll:true});target.scrollIntoView({block:'center'})}
  jump.append(b)
 }
 if(jump.childElementCount)box.querySelector('h2').after(jump)
 const more=document.createElement('button');more.className='more';more.textContent='↓ 往下看更多'
 more.onclick=()=>box.scrollBy(0,box.clientHeight*.65)
 box.append(more)
 const update=()=>{more.hidden=box.scrollHeight-box.scrollTop-box.clientHeight<3}
 box.onscroll=window.onresize=update
 box.querySelectorAll('details').forEach(el=>el.ontoggle=update)
 requestAnimationFrame(update)
}
}
const closeBox=()=>box.close()
const moodEffect=n=>delta(clamp(s.mood+n,0,100)-s.mood)
const energyEffect=n=>delta(Math.min(5,s.energy+n)-s.energy)
const statusLine=()=> '心情 '+s.mood+'/100・體力 '+s.energy+'/5・知識 '+s.learn
function change(label,cash=0,mood=0,learn=0,energy=0,why='',pay=0){
let old=s.mood,e=s.energy
s.cash+=cash;s.mood=Math.min(100,Math.max(0,old+mood));s.learn+=learn;s.energy=clamp(e+energy,0,5)
const additional=trackLedger()
s.log.push({day:s.day,label,why,pay,detail:`現金 ${delta(cash)}・心情 ${delta(s.mood-old)}・知識 ${delta(learn)}・體力 ${delta(s.energy-e)}`+(additional.length?'・'+additional.join('・'):'')})
pending=s.log.at(-1).detail
render()
}
function feedback(){
let a=s.log.at(-1),ready=ranks[rank()+1]&&schoolPoints()>=ranks[rank()+1][1]
show(a.label,'<div class="notice" role="status">'+a.detail+'</div><p>'+a.why+'</p>'+balance()+'<br>'+statusLine(),[['繼續探索',closeBox,'',false,true],...(ready?[[`挑戰 Level ${rank()+1} 升級考`,academy,'校園知識已達標，答對 2 題就能升級']]:[])])
}
function eventDay(){
let [d,title,story,...options]=events[s.day-1]
show('第 '+s.day+' 天・'+title,'<small>上學完成，已領今日零用錢</small><small>今日快訊・'+special()+openingSummary(s.day)+'</small><p>'+story+'</p>',options.map(([label,c,m,k,why])=>[label,()=>{
s.phase='free';change(label,c,m,k,0,why);Object.assign(s.log.at(-1),{d,title});render();feedback()
},`現金 ${delta(c)} 元・心情 ${moodEffect(m)}・知識 ${delta(k)}`+(s.cash+c<0?'（現金不足）':''),s.cash+c<0]),true)
}
function visit(i){
stopWalk();[s.x,s.y]=gates[i];render()
if(deliver(i))return
if(s.phase==='school'){
if(i!==0)return show('先去上學','放學後就可以到「'+places[i]+'」活動。先去橡果學校吧！',[['走去學校',()=>go(0)]])
if(!s.pre.length){s.phase='pre';render();return test()}
s.phase='event';change('上學與零用錢',20,0,1,-1);return eventDay()
}
if(i===penShop)return catalog('pens')
if(i===petShop)return petStore()
if(i>=firstMart)return miniMart(i)
if(i>=firstBin)return searchBin(i)
if(i>=firstHome)return houseOffer(i)
if(i===10||i===11)return riskShop(i)
if(i===9)return toyStore()
if(i===8)return exchange()
if(i===4)return show('回家休息','<p>'+balance()+'</p>日結後不能再進行今天的活動。',[['結束今天・上床睡覺',settle,s.day===14?'進入後測與回顧':'睡一覺，明早體力全滿',false,true]])
activity(i)
}
function records(day){return s.log.filter(a=>a.day===day).map(a=>'<p>'+(a.title?a.title+' → ':'')+a.label+'<small>'+a.detail+'</small>'+a.why+'</p>').join('')}
function night(){
show('第 '+s.day+' 天・晚安晴栗鎮',bedtime()+'<div class="note">'+balance()+'<br>'+statusLine()+'<br>今日淨變化 '+delta(total()-(s.days.at(-2)?.value??100))+' 元（含花價和股價變化）</div>'+income()+newsStrip()+records(s.day)+(s.day===14?'<p>回看這兩週，哪一筆花費最值得？</p>':'<p>想一想，明天還會做一樣的選擇嗎？</p>')+(s.day===7?report():''),[[s.day===14?'開始後測':'睡到明天',()=>{
if(s.day===14){s.phase='post';render();return test()}
const oldFlowers=s.units*price(),oldStocks=portfolio()
s.day++;s.phase='school';s.energy=5
const flowers=s.units*price()-oldFlowers,stocks=portfolio()-oldStocks
const movement='花田市值變化 '+delta(flowers)+' 元・股票市值變化 '+delta(stocks)+' 元'
change('開市・'+edition()[0],0,0,0,0,special()+'。'+movement+'。')
s.log.at(-1).movement=movement
save()
pending='';box.close()
},s.day===14?'完成十題後看旅程回顧':'',false,true]],true)
}
function settle(){
s.phase='night'
if(s.day%7===0)change('銀行結息',demandYield(s.bank),0,0,0,'活存 '+s.bank+' 元 × 5%，捨去小數後領 '+demandYield(s.bank)+' 元利息。定存另計。')
releaseTerm()
s.days.push({value:total(),text:balance(),mood:s.mood,learn:s.learn,energy:s.energy})
render();night()
}
function activity(i){
let actions=[],intro=balance()+'<br>'+statusLine()
function offer(label,hint,c,m,k,e,why,fn=()=>{},blocked=''){
let error=blocked||(s.cash+c<0?'現金不足':s.energy+e<0?'體力不足':'')
actions.push([label,()=>{fn();change(label,c,m,k,e,why);feedback()},hint+'　'+[c?'現金 '+delta(c):'',m?'心情 '+moodEffect(m):'',k?'知識 '+delta(k):'',e?'體力 '+energyEffect(e):''].filter(Boolean).join('・')+(error?'（'+error+'）':''),!!error])
}
if(i===0)intro+=levelPanel()+'<button onclick="academy()">查看等級與升級考</button>'
if(i===0||i===5){
let label=i?'溪邊散步':'圖書室閱讀'
offer(label,'免費，每天一次',0,i?6:1,i?0:2,-1,i?'不用花錢也可以放鬆。':'讀書可以累積知識，也需要安排休息。',()=>{},s.log.some(a=>a.day===s.day&&a.label===label)?'今天已完成':'')
}
if(i===2){
intro+='。買完到背包使用。'
for(let [item,c] of Object.entries(items))offer('買'+item,items[item][1],-c[0],0,0,0,'已放入背包。物品不能換回現金，不計入淨資產。',()=>s.bag.push(item))
}
if(i===1){
intro+=ratePanel()+'<p>借款限一筆，每次借 20 元，含費用要還 22 元。第 14 天日結前可隨時還，結局未還會扣除欠款。</p><small>利息與借款都是遊戲示範。</small>'
for(let n of [10,50]){
offer('存入 '+n+' 元活存','存款 +'+n,-n,0,0,0,'錢換了位置，淨資產不變。',()=>s.bank+=n)
offer('提領 '+n+' 元活存','存款 −'+n,n,0,0,0,'領出自己的錢，淨資產不變。',()=>s.bank-=n,s.bank<n?'存款不足':'')
}
if(!s.debt)offer('借 20 元','欠款 +22，淨資產 −2',20,0,0,0,'多了 20 元現金，也要還 22 元。先留好還款的錢。',()=>s.debt=22,needs(3))
else offer('還清 22 元','欠款 −22',-22,0,0,0,'還款後欠款歸零，借款時已算入費用。',()=>s.debt=0)
offer('存入 20 元活存','存款 +20',-20,0,0,0,'下次結息時，這 20 元可多領 1 元利息。',()=>s.bank+=20)
offer('提領 20 元活存','存款 −20',20,0,0,0,'領出自己的錢，淨資產不變。',()=>s.bank-=20,s.bank<20?'存款不足':'')
}
if(i===3){
intro+='<p>持有 '+s.units+' 份，每份今天 '+price()+' 元。花價每天會漲或跌，可能虧錢。結局按最後一天價格計算。</p>每天限交易一次，遊戲價格為預設。'
let block=s.traded===s.day?'今天已交易':''
for(let n of [1,-1])offer(n===1?'買一份':'賣一份','持有份數 '+delta(n),-price()*n,0,0,-1,'今天以市價交易，成交當下淨資產不變。留意明天的花價。',()=>{s.units+=n;s.traded=s.day},(n>0?needs(3):'')||block||(n<0&&!s.units?'沒有花田':''))
}
if(stores[i]){
 shopOffer(i,actions,offer)
 intro=merchant(i)+'<small>'+intro+'</small>'
 if(i===1)intro+='<button onclick="jobIntro(1)" '+(jobDone(1)?'disabled':'')+'>零錢清點員・'+jobStatus(1)+'</button>'
 if((edition()[4]||6)===i){
 intro+='<p class="sale">今日限定・'+special()+'</p>'
 intro+='<button class="go" onclick="flash('+i+')" '+(s.flashDay===s.day?'disabled':'')+'>限時活動・'+flashEvents[s.day-1][0]+'<small>'+(s.flashDay===s.day?'已領取獎金':'幫店員解決今日問題，答對現金 +5 元')+'</small></button>'
}
}
show(places[i],intro,actions)
}
const items={'蘋果':[5,'使用後體力最多 +1'],'蜂蜜麵包':[12,'使用後體力最多 +3'],'花束':[15,'使用後心情最多 +8']}
function diary(){
return s.days.map((a,i)=>'<details><summary>第 '+(i+1)+' 天　淨資產 '+a.value+' 元</summary>'+a.text+'<p>心情 '+a.mood+'・知識 '+a.learn+'・體力 '+a.energy+'</p>'+records(i+1)+'</details>').join('')
}
function tool(i){
if(i===3)return board()
if(!i)return mapView()
if(i===1)return show('小栗的背包',(s.bag.length||s.feed||s.pens?.length||s.petList?.length||s.toys?.length||s.links||s.scraps?.length)?'體力最高 5，心情最高 100。':'背包空空的，放學後去文具店、玩具店或寵物店看看吧。',streetBag().concat(usable('toys'),usable('pens'),[...new Set(s.bag)].map(t=>['使用'+t+' × '+s.bag.filter(v=>v===t).length,()=>{s.bag.splice(s.bag.indexOf(t),1);change('使用'+t,0,t==='花束'?8:0,0,t==='蘋果'?1:t==='花束'?0:3,'用掉一件物品，超過上限的部分不累積。');feedback()},t==='花束'?'心情 '+moodEffect(8):'體力 '+energyEffect(t==='蘋果'?1:3),t==='花束'?s.mood===100:s.energy===5]),[['寵物與換裝 P',wardrobe,'餵食、陪玩、切換夥伴與主角配件']]))
show('理財手帳・第 '+s.day+' 天','<progress max="14" value="'+s.days.length+'"></progress> 已完成 '+s.days.length+' 天<div class="note">'+balance()+ownedList()+'</div>花田 '+s.units+' 份，今日每份 '+price()+' 元。'+income()+(s.shift?'<button onclick="go('+s.shift.shop+')">繼續工作・'+stores[s.shift.shop].job+'</button>':'')+errands()+'<h3>今天的紀錄</h3>'+(records(s.day)||'還沒開始活動。')+diary())
}
const disclaimer='<small>自編示範題，未經驗證，非正式量表。第 1 題依規劃書所錄 Jin 等人（2025）公開摘錄改寫，選項自編。DOI 10.1177/10497315251378023。第 8、9 題參考 Batty 等人（2015）問卷的利息與選擇取捨概念。第 2 至 10 題皆自編。只在本機記錄遊戲進度，不收集個資。</small>'
function test(){
const stage=s.phase,answers=s[stage],n=answers.length
let [d,q,options,right]=quiz[n]
show((stage==='pre'?'出發前測':'旅程後測')+'・'+(n+1)+' / '+quiz.length,'<p>'+q+'</p><details><summary>自編示範題・未經驗證｜查看來源</summary>'+disclaimer+'</details>',[...options,'不知道'].map((o,j)=>[o,()=>{
answers.push(j)
if(answers.length===quiz.length){
s.phase=stage==='pre'?'school':'end';render()
if(s.phase==='end')return ending()
box.close();visit(0)
}else{render();test()}
}]),true)
}
function report(){
let out='<h3>知識題</h3>'
for(let stage of ['pre','post']){
let arr=s[stage];if(!arr.length)continue
let ok=arr.filter((v,i)=>v===quiz[i][3]).length,unknown=arr.filter(v=>v===3).length
out+='<p>'+(stage==='pre'?'前測':'後測')+'　答對 '+ok+'・答錯 '+(arr.length-ok-unknown)+'・不知道 '+unknown+'</p>'
}
out+='<small>每題答對得一分。相同題目可能因熟悉而進步，不能據此推論成效。遊戲知識值和行為另列，不計入測驗。</small>'
dims.forEach((d,i)=>{
let list=s.log.filter(a=>a.d===i)
const actions=[/領薪$|・活動獎金$|^完成.+的委託$/,/^(存入|提領|開立定存) \d+ 元(活存)?$|^(提前解約|定存到期)$/,/^買(?!一份)|^享用/,/^(借 20 元|還清 22 元)$/,/^(賭場|賭香腸|防詐|受騙|買入一股|賣出一股|買一份|賣一份|買入.+ 股|賣出.+ 股)/]
const other=s.log.filter(a=>a.d==null&&(a.topic===i||actions[i].test(a.label))&&!(i===2&&/^買入/.test(a.label)))
out+='<div class="note"><b>'+d+'</b>'
for(let stage of ['pre','post']){
let arr=s[stage],qs=quiz.map((q,k)=>k).filter(k=>quiz[k][0]===i)
if(arr.length)out+='　'+(stage==='pre'?'前':'後')+' '+qs.filter(k=>arr[k]===quiz[k][3]).length+'/'+qs.length
}
out+='<p>校園選擇・'+list.length+' 次</p>'+list.map(a=>'<small>第 '+a.day+' 天・'+a.label+'。'+a.why+'</small>').join('')+(other.length?'<details><summary>自由活動・'+other.length+' 次</summary>'+other.map(a=>'<p>第 '+a.day+' 天・'+a.label+'<small>'+a.detail+'</small></p>').join('')+'</details>':'')+'<p>下次試試看：'+tips[i]+'</p></div>'
})
if(s.post.length===quiz.length)out+='<details><summary>逐題看解答</summary>'+quiz.map(([,q,o,r,w],i)=>'<p>'+q+'<small>前測 '+(o[s.pre[i]]||'不知道')+'／後測 '+(o[s.post[i]]||'不知道')+'</small>答案 '+o[r]+'。'+w+'</p>').join('')+'</details>'
return out+disclaimer
}
function ending(){
show('晴栗鎮・14 天旅程完成','<div class="note">'+balance()+ownedList()+'<br>比出發時 '+delta(total()-100)+' 元<br>'+statusLine()+'</div>'+levelPanel()+(s.debt?'還有欠款，已從淨資產扣除。':'目前沒有欠款。')+report()+'<h3>每日選擇與資產</h3>'+income()+marketPanel()+diary(),[['重新遊玩',restart]],true)
}
function restart(){
show('確定重新開始？','本機這一輪的選擇和測驗紀錄會被清除。',[['保留進度',()=>s.phase==='end'?ending():box.close()],['清除紀錄並重玩',()=>{s=fresh();render();box.close()}]],true)
}
function menu(){
show('晴栗鎮・小小理財家','<p>帶小栗度過 14 天。每天上學做決定，放學自由活動，回家看日結。第一次上學先做十題前測。</p><p>點空地走路，點地名自動前往。方向鍵或 WASD 自由移動，同時按兩個方向可斜走，到門口按 F 進入。沿途點居民或靠近按 F 對話，委託保存在手帳。右側按鈕切換遠近。學校南邊有彩筆文具店和小熊玩具店，住宅區有毛球寵物店。按 B 使用物品，P 餵食或換裝。地圖下方可找住宅和垃圾桶。紫色骰子屋和香腸攤提供虛擬風險體驗。被汽車或腳踏車撞到會扣體力 1、心情 5。按 L 查看等級與升級考，K 任務板每天都有可能賺錢或賠錢的理財任務。H 自動回家睡覺、K 接任務、N 看新聞、M 地圖、B 背包、J 手帳。用 Tab 和 Enter 選取，Esc 關閉一般視窗。</p><p>心情上限 100，體力每天補滿 5。知識記錄所有學習活動。只有上學與圖書室閱讀累積的校園知識能解鎖升級考。每次操作自動存檔。</p>'+disclaimer,[[saved?'已存於本機・繼續':'無法儲存・繼續',closeBox,'',false,true],['重新開始',restart]])
}
// Classroom rates are per game period. Only the demand account earns on days 7 and 14.
const lockedCash=()=>s.term?.amount||0
const savings=()=>s.bank+lockedCash()
const demandYield=amount=>Math.floor(amount/20)
const termYield=amount=>Math.floor(amount/10)
function ratePanel(){
 const end=s.term?.due||s.day+5
 return `<div class="rates">
 <section><b>活存　5%</b><small>每次結息・第 7、14 天日結<br>可隨時提領</small>${s.bank} 元<br>預計利息 ${demandYield(s.bank)} 元</section>
 <section><b>定存　10%</b><small>存滿 5 天・到期一次付息<br>提前解約無利息</small>${lockedCash()} 元<br>${s.term?'第 '+end+' 天領回 '+(lockedCash()+termYield(lockedCash()))+' 元':'50 元可賺 5 元'}</section>
 </div><small>遊戲示範利率，非年利率。活存不足 1 元的利息捨去。</small>
 <button onclick="interestClass()">利率小教室・試算利息</button>
 <button onclick="termDesk()">${s.term?'查看定存與解約':'辦理定存・5 天期'}<small>${s.term?'第 '+end+' 天日結到期':needs(2)||(end>14?'剩餘天數不足':'用現金存入，當天不計')}</small></button>`
}
function interestClass(sum=50){
 const interest=demandYield(sum),gain=termYield(sum)
 show('利率小教室','<p>存進去的錢叫「本金」。銀行多給你的錢叫「利息」。利率表示每 100 元本金，在約定的時間內能得到多少利息。</p><div class="note">利息 ＝ 本金 × 利率<br>本金加利息就是本利和。</div>'+
 '<p>試算本金 '+sum+' 元</p><p>活存每次結息 5%<br>'+sum+' × 5 ÷ 100 ＝ '+sum/20+' 元，取整數後領 '+interest+' 元。合計 '+(sum+interest)+' 元。</p>'+
 '<p>定存 5 天共 10%<br>'+sum+' × 10 ÷ 100 ＝ '+gain+' 元。到期共領 '+(sum+gain)+' 元。</p>'+
 '<small>以上只比較各結息一次。活存第 7、14 天按當晚餘額計算，利息另付現金。定存要等 5 天，若明天要付車錢，先留在現金或活存。遊戲利率不代表真實銀行利率。</small>',
 [...[20,50,100].map(n=>['試算 '+n+' 元',()=>interestClass(n),'不會扣錢',sum===n]),['回銀行',()=>activity(1)]])
}
function termDesk(){
 if(s.term){
  const {amount,due}=s.term
  return show('我的定存',ratePanelSummary(amount,due),[['保留到期',()=>activity(1)],['提前解約，取回本金',()=>{
   if(!s.term)return
   delete s.term;change('提前解約',amount,0,0,0,'本金全額退還，未到期不付利息。');feedback()
  },'現金 +'+amount+' 元・定存 −'+amount+' 元・放棄 '+termYield(amount)+' 元利息']])
 }
 const due=s.day+5
 show('五天期定存','<p>現金 '+s.cash+' 元・每次限一筆。存滿 5 天領 10% 利息，本金和利息一起回到現金。提前解約只退本金。</p>'+
 (due<=14?'第 '+due+' 天日結到期。':'旅程只到第 14 天，已無法新開定存。'),
 [...[20,50,100].map(amount=>{
  const reason=needs(2)||(due>14?'剩餘天數不足':s.cash<amount?'現金不足':'')
  return ['定存 '+amount+' 元',()=>{
   if(reason||s.term||s.cash<amount||s.phase!=='free'||!atShop(1))return
   s.term={amount,due};change('開立定存 '+amount+' 元',-amount,0,0,0,'第 '+due+' 天日結到期，利息 '+termYield(amount)+' 元。本金仍算在淨資產內。');feedback()
  },reason||'現金 −'+amount+' 元・定存 +'+amount+' 元・到期利息 '+termYield(amount)+' 元',!!reason]
 }),['回銀行',()=>activity(1)]])
}
function ratePanelSummary(amount,due){
 return '<div class="note">本金 '+amount+' 元・5 天利率 10%<br>第 '+due+' 天日結，本利合計 '+(amount+termYield(amount))+' 元。</div>'
}
function releaseTerm(){
 if(!s.term||s.term.due>s.day)return
 const principal=lockedCash(),interest=termYield(principal)
 delete s.term
 change('定存到期',principal+interest,0,0,0,'本金 '+principal+' 元轉回現金，另領利息 '+interest+' 元（5 天共 10%）。淨資產只增加利息。')
}

setupRoads()
render()
if(s.phase==='event')eventDay()
if(s.phase==='night')night()
if(['pre','post'].includes(s.phase))test()
if(s.phase==='end')ending()

