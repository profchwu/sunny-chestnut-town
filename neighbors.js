const places=['橡果學校','晴栗銀行','果香商店','花田投資','小栗的家','溪畔小橋','栗香餐廳','森林書店','星光股市','小熊玩具店']
// A resident can offer one activity per day. Errands persist overnight.
const residents=[
 [822,1988,'小葵','#d8515c','我做了張書籤，你去上學時可以幫我交給老師嗎？',0,'送書籤到橡果學校','老師收到了書籤，送你 4 元跑腿費。'],
 [610,1530,'阿澤','#356eb1','我帶了 50 元，早餐花 18 元，還要留 20 元坐車。最多能買多少元的點心？',['12 元','32 元','不知道'],0,'50 減 18 再減 20，剩下 12 元。'],
 [760,830,'林老師','#7751a1','有一張存款練習單要交給銀行，你能順路送去嗎？',1,'送練習單到晴栗銀行','銀行收到了練習單，給你 4 元跑腿費。'],
 [1490,650,'阿禾','#198674','陌生訊息說先繳費才能領獎，我該怎麼辦？',['先匯一點錢','請大人一起查證','不知道'],1,'先別付款或點連結，找可信任的大人查證。'],
 [2180,770,'美玉姐','#c86236','我想用 20 元買一份花田，明天一定能賺錢嗎？',['一定賺','也可能虧錢','不知道'],1,'價格會上漲也會下跌，要先想能承受多少損失。'],
 [1390,1260,'小安','#49834a','我的水果盒忘在這裡了，可以請你交到果香商店嗎？',2,'歸還水果盒到果香商店','老闆收回可重複使用的盒子，付你 4 元跑腿費。'],
 [1970,1380,'夏奶奶','#b24f81','一袋 3 顆蘋果 24 元，另一袋 5 顆 35 元。哪一袋平均每顆比較便宜？',['3 顆裝','5 顆裝','不知道'],1,'24 ÷ 3 是 8，35 ÷ 5 是 7。買之前也要想能否吃完。'],
 [2500,1280,'郵差阿松','#366392','這封訂單要送到河對岸，你願意幫我送去嗎？',3,'送訂單到花田投資','花農收到訂單，給你 4 元跑腿費。'],
 [3080,1810,'小苗','#e28732','朋友借了 30 元，約好加 3 元費用，他一共要還多少？',['33 元','27 元','不知道'],0,'本金和費用要一起算，借錢前先看清楚總額。'],
 [1300,2090,'小岳','#427f8d','我想存 60 元買畫本，每週能存 15 元。要存幾週？',['3 週','4 週','不知道'],1,'15 × 4 ＝ 60，拆成小目標就能逐週追蹤。']
]
const homes=[[5,'海風小屋',90],[7,'楓葉小築',140],[9,'玫瑰小屋',120],[13,'莓果小屋',80],[14,'松果別院',155],[15,'藍天小屋',130],[17,'晨光農舍',180],[18,'晴川小屋',100],[19,'晚霞農舍',150]]
const bins=[[490,660],[944,1540],[1520,1910],[2310,840],[3110,1440],[600,2180]]
const firstHome=12,firstBin=firstHome+homes.length
for(const [id,name] of [[16,'星夜賭場'],[11,'阿旺香腸攤'],...homes]){
 gates.push(blocks[id].slice(0,2));places.push(name)
}
bins.forEach(([x,y],n)=>{
 gates.push([x,y+38]);places.push('垃圾桶 '+(n+1))
 solids.push([x-38,y-35,x+38,y+26])
})
const firstMart=gates.length
for(let [type,name] of [['seven','7-ELEVEN'],['family','全家便利商店'],['pens','彩筆文具店'],['pets','毛球寵物店']]){
 gates.push(blocks.find(b=>b[4]===type).slice(0,2));places.push(name)
}
const penShop=places.indexOf('彩筆文具店'),petShop=places.indexOf('毛球寵物店')
residents.push([880,1210,'抽獎大使','#973953','恭喜中獎！先給我 60 元手續費，馬上領大獎。',60],[1860,880,'假冒客服','#5e447d','你的帳戶快被鎖了！現在交 90 元驗證費，不要告訴別人。',90])
// Each walking resident has a short stretch of pavement.
const patrols=[[660,1960,1940,2090],[660,1530,1420,1670],[660,830,740,960],[1400,730,665,860],[2060,790,700,960],[1400,1200,1020,1240],[2060,1500,1480,1530],[2500,1170,1020,1220],[3080,1810,1740,1940],[1400,2040,1880,2090],[660,1190,1060,1230],[2060,1110,1030,1200]]
patrols.forEach(([x,y],i)=>{residents[i][0]=x;residents[i][1]=y})
const targets=[...gates,...residents.map(([x,y])=>[x,y+31])]
const names=[...places,...residents.map(r=>r[2])]
const doneToday=n=>s.visits?.[n]===s.day
function recordVisit(n){s.visits??={};s.visits[n]=s.day}
function errands(){
 return (s.jobs||[]).map(n=>'<button onclick="go('+residents[n][5]+')">'+residents[n][2]+'・'+residents[n][6]+'<small>點選帶路，完成可得 4 元</small></button>').join('')
}
function meet(n){
 stopWalk()
 const [, ,who,,ask,options,answer,why]=residents[n]
 const talking='與'+who+'交談'
 if(n>=10)return stranger(n)
 if(s.jobs?.includes(n))return show(who,'謝謝你！請幫我'+answer+'。',[['帶我去',()=>go(options)]])
 if(doneToday(n))return show(who,'今天謝謝你！明天再來聊聊。')
 if(typeof options==='number'){
  return show(who,'<p>'+ask+'</p><div class="note">'+answer+'。不限當天，走到目的地會自動交件。</div>',[
   ['接下委託',()=>{s.jobs??=[];s.jobs.push(n);change(talking,0,0,0,0,'接下委託：'+answer);show('已接下委託',errands(),[['自己走走',closeBox]])},'免費，完成後現金 +4 元、心情最多 +2'],
   ['下次再說',closeBox]])
 }
 show(who,'<p>'+ask+'</p><small>免費練習，答對知識 +1。每天一次，不計入前後測。</small>',options.map((o,i)=>[o,()=>{
  recordVisit(n);change(talking+'・'+o,0,0,Number(i===answer),0,(i===answer?'答對了！':'一起看看。')+why);feedback()
 }]))
}
function deliver(i){
 const n=s.jobs?.find(k=>residents[k][5]===i)
 if(n===undefined)return false
 s.jobs=s.jobs.filter(k=>k!==n);recordVisit(n)
 change('完成'+residents[n][2]+'的委託',4,2,0,0,residents[n][7],4)
 show('委託完成',residents[n][7]+'<p>'+s.log.at(-1).detail+'</p>',[['繼續前往'+places[i],()=>{box.close();visit(i)}],['留在街上',closeBox]])
 return true
}
function interact(i){if(i>=gates.length)meet(i-gates.length);else visit(i)}
function portrait(n){
 const color=residents[n][3],hair=['#743d26','#3e2926','#48405d','#a05c31','#bab7af'][n%5]
 return `<svg viewBox="0 0 48 60" aria-hidden="true" stroke="#4a302c" stroke-width="1.6">
 <ellipse cx="24" cy="56" rx="18" ry="3" fill="#59442655" stroke="none"/>
 <path fill="#573e32" d="M13 46v10h8l3-8 3 8h8V46Z"/>
 <path fill="${color}" d="M16 31L5 44l6 3 4-5-2 8h22l-2-8 4 5 6-3-11-13Z"/>
 <path fill="white" d="M17 33l7 8 7-8"/>
 <rect x="5" y="4" width="38" height="33" rx="15" fill="${hair}"/>
 <rect x="8" y="10" width="32" height="26" rx="12" fill="#ffdaa2"/>
 <path fill="${hair}" d="M6 21Q5 3 24 4T42 21L30 13l-7 5 1-5Z"/>
 <path d="M17 22v4m14-4v4" stroke-width="3" stroke-linecap="round"/>
 <path d="M21 29q3 3 6 0" fill="none"/>
 ${n%3===0?'<circle cx="36" cy="11" r="5" fill="'+color+'"/>':n%3===1?'<path d="M5 15Q8 -9 40 8l3 7H4" fill="'+color+'"/>':'<g fill="none"><circle cx="17" cy="24" r="6"/><circle cx="31" cy="24" r="6"/></g>'}</svg>`
}
function npcPins(){
 return residents.map(([x,y,name],n)=>'<button id="walker'+n+'" class="npc" style="left:'+x+'px;top:'+y+'px" onclick="go('+(gates.length+n)+')"><span>'+(doneToday(n)?'✓ ':s.jobs?.includes(n)?'✉ ':'… ')+name+'</span>'+portrait(n)+'</button>').join('')
}
