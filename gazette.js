// Fictional market. The daily news changes quotes before the player acts.
const firms=['果園食品','晴風單車']
// Headline, explanation, price changes, special venue, discount or bonus
const editions=[
 ['開學日，餐廳送暖','新學期開始，兩家公司今天掛牌。餐廳推出歡迎新生的優惠。',0,0,0,2],
 ['果園豐收，果汁接到大訂單','果汁訂單增加，連日下雨卻讓單車租借生意變差。餐廳需要人手準備飲料。',4,-3,6,4],
 ['河岸單車節開跑','遊客租車看風景，果汁攤也多了客人。銀行忙著兌換零錢。',2,5,1,5],
 ['大雨打落水果','原料減少，果汁成本上升。雨天也讓騎車的人變少。書店辦室內故事會。',-6,-2,7,3],
 ['單車新品試騎','新車受歡迎，果園仍在修復果樹。主廚用在地食材推出特餐。',-2,4,0,3],
 ['零件延遲送達','新車出貨變慢，果園則恢復供貨。訂餐外送增加，主廚徵求幫手。',3,-5,6,6],
 ['週末市集人潮多','果醬禮盒熱賣，租車生意也回溫。攤商需要銀行協助清點現金。',5,2,1,4],
 ['果醬包裝要更換','果園暫停一批出貨，單車銷量持平。書店加開食品安全書展。',-5,0,7,5],
 ['新自行車道通車','騎車的人增加，沿線果汁攤也接到新訂單。餐廳慶祝通車。',2,6,0,4],
 ['單車召回檢修','修理要花錢，單車公司的成本增加。果園訂單不變。銀行協助處理退款。',0,-7,1,6],
 ['校外教學訂購餐盒','果園接到大量水果訂單，單車維修也快完成。餐廳正忙著裝餐盒。',4,2,6,5],
 ['果園運費上漲','運送水果變貴，單車店則接到學校的新訂單。書店舉辦交通主題週。',-3,4,7,4],
 ['午後雷雨，市集提前收攤','兩家公司都少了顧客。餐廳今天提供暖心餐點。',-4,-4,0,3],
 ['小鎮成果祭登場','遊客買伴手禮、租車逛街。銀行需要幫忙清點園遊券。最後一天請確認手上的資產。',3,3,1,5]
]
function edition(day=s.day){return editions[day-1]}
function quote(i,day=s.day){return editions.slice(0,day).reduce((p,row)=>p+row[i+2],[20,25][i])}
function shares(i){return s.stocks?.[i]||0}
function portfolio(){return shares(0)*quote(0)+shares(1)*quote(1)}
function mealPrice(price){return price-(edition()[4]===0?edition()[5]:0)}
function salary(i){return stores[i].pay+(edition()[4]===i?edition()[5]:0)}
function special(day=s.day){
 const [,,,,venue,amount]=edition(day)
 return venue===0?'栗香餐廳每份餐點折 '+amount+' 元':places[venue]+'完成工作加薪 '+amount+' 元'
}
function openingSummary(day){
 const line=s.log.find(a=>a.day===day&&a.movement)?.movement
 return line?'<br>開市時・'+line:''
}
function newsStrip(day=s.day){
 const row=edition(day)
 const title=flashEvents[day-1][0]
 const claimed=s.flashDay===day||s.log.some(a=>a.day===day&&a.label===title+'・活動獎金')
 const closed=day<s.day||['night','post','end'].includes(s.phase)
 const status=claimed?'已領取 5 元獎金':closed?'活動已結束，未領取獎金':'放學後到店挑戰，答對可賺 5 元'
 return '<div class="note"><small>晴栗日報・第 '+day+' 天</small><b>'+row[0]+'</b><p>'+row[1]+'</p><small>當日限定・'+special(day)+'<br>「'+title+'」・'+status+'。'+openingSummary(day)+'</small></div>'
}
function marketPanel(){
 return firms.map((name,i)=>{
  const prices=editions.slice(0,s.day).map((_,d)=>quote(i,d+1))
  const points=prices.map((p,k)=>[6+k*16,58-p*1.4])
  const end=points.at(-1)
  return '<section class="quote"><b>'+name+'　'+quote(i)+' 元</b><small>'+(s.day===1?'首日掛牌':'較昨日 '+delta(edition()[i+2])+' 元')+'・持有 '+shares(i)+' 股，市值 '+shares(i)*quote(i)+' 元</small><svg viewBox="0 0 222 62" role="img" aria-label="歷日價格 '+prices.join('、')+'"><path d="M5 15H217M5 30H217M5 45H217" stroke="#cfbf9c"/><polyline points="'+points.join(' ')+'" stroke="#26705e" stroke-width="3" fill="none"/><circle cx="'+end[0]+'" cy="'+end[1]+'" r="4" fill="#c75938"/></svg></section>'
 }).join('')
}
function newspaper(){
 const venue=edition()[4]||6
 show('晴栗日報',newsStrip()+marketPanel()+'<small>每日開市先更新股價。這是虛構情境，現實中同一則消息也可能有不同結果。</small>',
 [['前往'+places[venue],()=>go(venue),s.flashDay===s.day?'今天的活動獎金已領取':flashEvents[s.day-1][0]+'・限時獎金 5 元'],['前往星光股市',()=>go(8),'放學後可交易'],['到書店讀股票入門',()=>go(7)]])
}
function exchange(){
 const actions=[]
 firms.forEach((name,i)=>{
  for(const n of [1,-1]){
   const disabled=n===1?needs(4)||(s.cash<quote(i)?'現金不足':s.day===14?'最後一天停止買入':''):!shares(i)?'沒有持股':''
   actions.push([(n===1?'買入':'賣出')+'一股'+name,()=>trade(i,n),disabled||'現金 '+delta(-n*quote(i))+' 元，持股 '+delta(n)+' 股',!!disabled])
  }
 })
 show('星光股市',newsStrip()+marketPanel()+'<p>'+balance()+'</p><small>限用現金買進。股價可能下跌，賣出時才換回現金。第 14 天按收市價計入淨資產。本遊戲免手續費。</small>',actions)
}
function trade(i,n){
 if(!atShop(8)||s.phase!=='free'||![0,1].includes(i)||![1,-1].includes(n))return
 const p=quote(i)
 if((n===1&&(needs(4)||s.cash<p||s.day===14))||(n===-1&&!shares(i)))return
 s.stocks??=[0,0];s.stocks[i]+=n
 change((n===1?'買入':'賣出')+firms[i]+' 1 股（'+p+' 元）',-n*p,0,0,0,'交易時等值交換，股價變化才會影響持股價值。')
 exchange()
}
const books=[
 ['零用錢怎麼分','拿到 60 元，先留 20 元車費和 15 元午餐費，還有 25 元。想買 30 元的吊飾，就等下次再買。','試試看，想留 10 元應急，今天還能花多少？','25 − 10 ＝ 15 元。'],
 ['撲滿與銀行','把 40 元存進銀行，現金少 40 元，存款多 40 元，總額沒變。原來存的錢叫本金。銀行額外付給你的錢叫利息。','小鎮結息日每滿 20 元送 1 元，存 55 元會收到多少？','有兩組 20 元，收到 2 元。這是遊戲利率。'],
 ['借來的錢要還','借到 20 元，約好還 22 元。手上雖然多了錢，卻要負擔 2 元費用。記下還款日期，先保留必要開銷。','每天留下 5 元，四天夠還 22 元嗎？','四天只有 20 元，要再存 2 元。'],
 ['股票入門','買一股就擁有公司很小的一部分。用 20 元買一股，隔天只剩 15 元，即使還沒賣，持股的市值也已少了 5 元。股價也可能回升。','兩股各跌 3 元，市值少多少？','2 × 3 ＝ 6 元。不要拿明天一定需要的錢冒險。'],
 ['新聞和風險','下雨可能讓租單車的人變少，卻讓熱湯更好賣。兩家公司的股價不一定同方向變動，也可能一起跌。先分清楚已發生的事和別人的猜測。','昨天大漲，代表明天一定漲嗎？','不一定。觀察消息，先想想自己能承受多少損失。'],
 ['陌生訊息停看聽','有人說先付手續費就能領獎，還催你別告訴家人。先停下來，別匯款、別點連結，保留訊息並找信任的大人查證。','對方用好朋友的頭像，能直接相信嗎？','頭像可能被冒用。用平常的聯絡方式找朋友確認。']
]
function shelf(){
 show('小墨的知識書架','<p>免費閱讀，首次讀完每本知識 +1。可以重讀，不消耗體力。</p>',[...books.map(([name],i)=>[(s.read?.includes(i)?'已讀　':'翻開　')+name,()=>readBook(i)]),['回到書店',()=>activity(7)]])
}
function readBook(i){
 const [title,text,q,a]=books[i]
 show(title,'<p>'+text+'</p><details><summary>'+q+'</summary><p>'+a+'</p></details>',[['讀完，回書架',()=>{
 if(!s.read?.includes(i)){s.read??=[];s.read.push(i);change('讀完《'+title+'》',0,0,1,0,a)}
 shelf()
 },s.read?.includes(i)?'重讀完成':'知識 +1',false,true]])
}
// Once per day, a shopkeeper asks for help with that day's headline.
const flashEvents=[
 ['新生餐券','濃湯原價 6 元，今天折 2 元。帶 10 元能買幾份？','2 份','3 份','每份 4 元，兩份 8 元，三份就超過預算。'],
 ['榨汁大訂單','一瓶果汁要 3 顆水果，做 4 瓶需要幾顆？','7 顆','12 顆','3 × 4 ＝ 12。'],
 ['單車節換幣','客人用 50 元換 5 元硬幣，要給幾枚？','10 枚','5 枚','50 ÷ 5 ＝ 10。'],
 ['雨天故事會','只有 12 本書，來了 24 人。怎麼讓大家都能讀？','再借錢買 24 本','兩人合讀一本','共用手邊的書，12 本能讓 24 人一起讀。'],
 ['試騎餐盒','帶了 20 元，蛋包飯原價 14 元，今天折 3 元，剩多少？','9 元','6 元','20 −（14 − 3）＝ 9。'],
 ['外送排班','客人訂了三份各 14 元的蛋包飯，餐費多少？','32 元','42 元','14 × 3 ＝ 42。'],
 ['市集收銀','攤主交來 4 枚 10 元和 2 枚 5 元，共多少？','50 元','45 元','40 加 10 等於 50。'],
 ['標籤小偵探','要查果醬回收批號，哪個來源合適？','匿名轉傳','廠商正式公告','查明來源和批號，再請大人協助。'],
 ['騎士補給站','栗子定食原價 21 元，今天折 4 元。兩份多少？','34 元','38 元','每份 17 元，兩份 34 元。'],
 ['退款通知','有人自稱銀行，要你傳驗證碼辦退款。怎麼做？','照著做','掛斷，請大人查證','驗證碼不能告訴別人。'],
 ['校外教學餐盒','兩班各要 15 份，已裝好 22 份，還差幾份？','8 份','7 份','15 × 2 − 22 ＝ 8。'],
 ['交通書展','同一本書原價 30 元，甲店減 6 元，乙店賣 25 元。哪家較省？','乙店','甲店','甲店只要 24 元。'],
 ['雷雨備餐','為了不浪費賣不完的湯，明天備餐前先做什麼？','確認預訂份數','把材料全煮完','依照訂單備餐可以減少浪費。'],
 ['成果祭結帳','收到 80 元園遊券，材料費 35 元，還剩多少？','55 元','45 元','80 − 35 ＝ 45。']
]
function flash(i){
 if(s.phase!=='free'||i!==(edition()[4]||6)||!atShop(i)||s.flashDay===s.day)return
 const [title,q,a,b,why]=flashEvents[s.day-1]
 show(title,merchant(i)+'<p>'+q+'</p><small>只限今天，答對現金 +5 元・心情 '+moodEffect(1)+'，答錯不扣錢。可以重試。</small>',[a,b,'不知道'].map((label,j)=>[label,()=>{
  if(s.flashDay===s.day)return
  if(j!==(s.day-1)%2)return show('一起想想',why,[['再試一次',()=>flash(i)]])
  s.flashDay=s.day;change(title+'・活動獎金',5,1,0,0,why,5);feedback()
 }]))
}
