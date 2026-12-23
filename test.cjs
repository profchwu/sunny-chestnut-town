const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const memory={}
function boot(){
function element(){return {style:{},set innerHTML(v){this.html=v;this.buttons=[]},append(b){this.buttons.push(b)},showModal(){this.open=true},close(){this.open=false},querySelector(){}}}
const modal=element(),ctx=vm.createContext({document:{getElementById:element,querySelector:()=>modal,createElement:element,addEventListener(){}},localStorage:{setItem:(k,v)=>memory[k]=v,getItem:k=>memory[k]},assert})
const run=code=>vm.runInContext(code,ctx)
run(['data.js','town.js','neighbors.js','street.js','roads.js','shops.js','collection.js','gazette.js','game.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n'))
return {run,click(i){let b=modal.buttons[i];assert.ok(b&&!b.disabled,modal.html);b.onclick()},modal}
}
let a=boot()
a.run('visit(0)');for(let n=0;n<10;n++){a=boot();a.click(3)}
a=boot();a.click(0);a.run('visit(1)');a.click(0);a.run('assert.equal(total(),110);visit(2)');a.click(0);a.run('assert.equal(total(),105);visit(4)');a.click(0);a=boot();a.click(0);a.run("assert.equal(s.day,2);assert.equal(s.energy,5)")
console.log('PASS day 1')
{
 const saved={...memory}
 let first=boot()
 first.run('s=fresh();visit(0)')
 for(let n=0;n<10;n++){
  assert.match(first.modal.html,/<details>.*未經驗證.*10497315251378023.*<\/details>/)
  first.click(3)
 }
 first.click(0)
 first.run('visit(1)');first.click(0)
 first.run('assert.equal(s.bank,10);assert.equal(total(),110);academy()')
 for(const answer of [0,0,1,1])first.click(answer)
 first.run('visit(1);jobIntro(1)')
 for(const i of [0,0,1,2,2,2,2,4])first.click(i)
 first.run('assert.ok(s.cash>100);assert.ok(jobDone(1))')

 const check='[s.day,s.cash,s.bank,total(),s.energy,s.learn,schoolPoints(),rank(),s.pre.length,jobDone(1)].join(",")'
 const before=first.run(check)
 first=boot()
 assert.equal(first.run(check),before)
 first.run('assert.equal(rank(),2);assert.equal(s.day,1)')
 console.log('PASS day 1 deposit, job, exam and reload',before)
 Object.assign(memory,saved)
}
a.run('visit(0)');a.click(0);a.run('s.level=4;visit(1)');a.click(4);a.run('assert.equal(s.debt,22);assert.equal(total(),123);visit(1)');a.click(4)
a.run('assert.equal(total(),123);assert.equal(s.debt,0);visit(1)');a.click(1);a.run('assert.equal(s.bank,0);assert.equal(s.cash,123);visit(1)');a.click(2)
a.run('tool(1)');a.click(0);a.run('assert.equal(s.bag.length,0)');a.run('visit(3)');a.click(0);a.run('assert.equal(total(),123);visit(3)');assert.ok(a.modal.buttons[0].disabled)
a.run('visit(4)');a.click(0);a.click(0);a.run('assert.equal(total(),129);visit(0)');a.click(0);a.run('visit(3)');a.click(1);a.run('assert.equal(total(),149);assert.equal(s.units,0)')
console.log('PASS debt, bank, inventory, trading and revaluation')
for(let day=3;day<=14;day++){
if(day>3){a.run('visit(0)');a=boot();a.click(day===11?3:day===6?1:0)}
a.run('visit(4)');a.click(0);a=boot()
a.run('assert.equal(s.days.length,s.day);assert.equal(s.phase,"night")')
a.click(0)
}
for(let i of [1,0,2,1,0,2,2,0,1,2]){a=boot();a.click(i)}
a=boot()
a.run(`assert.equal(s.phase,"end");assert.equal(s.log.filter(x=>x.title).length,14);assert.equal(total(),100+280-10-5-2+6-15+4);assert.equal(s.bank,50);assert.equal(s.log.filter(x=>x.label==="銀行結息").length,2)`)
assert.match(a.modal.html,/不知道 10/);assert.match(a.modal.html,/答對 10/);assert.match(a.modal.html,/旅程完成/)
console.log('PASS 14 days, interest, pre/post, ending reload')
a.click(0);a.click(1);a=boot();a.run('assert.equal(total(),100);assert.equal(s.log.length,0)')
for(let i=0;i<14;i++){
for(let j=0;j<a.run('events['+i+'].length-3');j++){
a.run('s=fresh();s.day='+(i+1)+';s.phase="event";eventDay()');a.click(j);a.run("assert.equal(s.phase,'free');assert.ok(s.log[0].why);assert.ok(Number.isFinite(total()))")
}
a.run('s.cash=0;eventDay()');assert.ok(a.modal.buttons.some(b=>!b.disabled))
}
console.log('PASS reset, all 44 event choices, zero cash')
a.run(`
for(let start of [...targets,spawn]){
 assert.ok(openAt(start),String(start))
 for(let end of targets){
  let steps=route(start,end),from=start
  for(let to of steps){
   assert.ok(openAt(to)&&clearLine(from,to),String([from,to]))
   from=to
  }
  assert.equal(distance(from,end),0)
 }
}
assert.equal(route([710,2050],[920,2150]).length,1)
let p=walkingStep([780,700],1,1,148)
assert.ok(Math.abs(distance([780,700],p)-148)<1e-8)
assert.equal(walkingStep([660,462],0,-1,50)[1],462)
assert.ok(walkingStep([660,462],1,-1,50)[0]>690)
assert.ok(walkingStep([2610,400],1,0,60)[0]<2620)
for(const y of bridges)assert.ok(walkingStep([2610,y],1,0,240)[0]>2840)
let oldCash=s.cash;delete s.city;s.x=50;s.y=62;setupRoads()
assert.equal(s.cash,oldCash);assert.equal(s.x,spawn[0])
let clock=0
globalThis.performance={now:()=>clock}
globalThis.requestAnimationFrame=()=>1
globalThis.cancelAnimationFrame=()=>{}
globalThis.document.getElementById=()=>({classList:{toggle(){},remove(){}},style:{setProperty(){}}})
for(let fps of [5,10,30,60,120]){
 s.x=769;s.y=900;keys.add('d');startWalk()
 for(let j=0;j<fps;j++){clock+=1000/fps;tick(clock)}
 assert.ok(Math.abs(s.x-1049)<.001)
 stopWalk()
}
for(let i=0;i<gates.length;i++){
 walkTo(gates[i])
 for(let j=0;j<3000&&frame;j++){clock+=16;tick(clock)}
 assert.equal(frame,0);assert.equal(distance([s.x,s.y],gates[i]),0)
}
`)
console.log('PASS all pairs of routes, diagonal, sliding, bridge, walls, migration, 5/10/30/60/120fps, arrival')
a.run("s=fresh();meet(0)");a.click(0);a=boot()
a.run("assert.ok(s.jobs.includes(0));s.day++;visit(0);assert.equal(s.cash,104);assert.equal(s.jobs.length,0);assert.equal(deliver(0),false);meet(0)")
assert.equal(a.modal.buttons.length,0)
a.run("meet(1)");a.click(0);a=boot();a.run("assert.equal(s.learn,1);meet(1)");assert.equal(a.modal.buttons.length,0)
for(let n=2;n<10;n++){
 a.run('meet('+n+')');a.click(0)
 a.run('if(s.jobs.length){assert.ok(deliver(residents['+n+'][5]))};assert.ok(doneToday('+n+'))')
}
console.log('PASS 10 residents, overnight delivery, saved progress, no duplicate reward')
for(const [i,j] of [[4,0],[0,1],[1,2],[2,3],[3,4]]){
 console.log(a.run('(()=>{let prev=gates['+i+'],sum=0;for(let point of route(prev,gates['+j+'])){sum+=distance(prev,point);prev=point}return places['+i+']+" → "+places['+j+']+" "+(sum/280).toFixed(1)+"s"})()'))
}
a.run(`
s=fresh();s.phase='free'
let clock=0
globalThis.performance={now:()=>clock}
globalThis.requestAnimationFrame=()=>1
globalThis.cancelAnimationFrame=()=>{}
globalThis.document.getElementById=()=>({classList:{toggle(){},remove(){}},style:{setProperty(){}}})

for(let i of [gates.length,0,1,2,3,4,6,7,8,9]){
 const begin=clock
 go(i)
 for(let j=0;j<3000&&frame;j++){clock+=1000/60;tick(clock)}
 assert.equal(frame,0)
 assert.ok(distance([s.x,s.y],targets[i])<54)
 assert.ok(clock>begin);assert.ok(box.open)
 box.close()
}
`)
console.log("PASS simulated guided walks and automatic arrival")
a.run(`
for(let interval of [16,250,1000]){
 s=fresh()
 walkTo(gates[3])
 const length=path.reduce((d,p,i)=>d+distance(i?path[i-1]:spawn,p),0)
 const start=clock
 while(frame&&clock-start<60000){clock+=interval;tick(clock);assert.ok(openAt([s.x,s.y]))}
 assert.equal(distance([s.x,s.y],gates[3]),0)
 assert.ok(Math.abs(clock-start-length/280*1000)<=interval+1)
}
`)
console.log('PASS timed navigation across the river at 16, 250 and 1000 ms per frame')
a=boot()
a.run("s=fresh();s.level=4;s.phase='free';visit(6)")
a.click(0);a.click(0);a.click(0);a=boot()
a.run("assert.equal(s.shift.picks.length,1);jobIntro(6)")
a.click(4);a.run('assert.equal(s.cash,100);assert.equal(s.energy,5)')
a.click(0);a.click(1);a.click(4)
a.run("assert.equal(s.cash,112);assert.equal(s.energy,4);assert.equal(wages(),12);assert.ok(jobDone(6));visit(6)")
assert.ok(a.modal.buttons[0].disabled)
a.click(1);a.run("assert.equal(s.cash,108);assert.equal(s.energy,5);visit(7)")
a.click(1)
for(let k=0;k<6;k++){a.click(k);a.click(0)}
a.click(0);a.click(0);a=boot()
a.run("assert.equal(s.learn,7);assert.equal(s.read.length,6);assert.equal(s.cash,108)")
console.log('PASS restaurant discount, pay once, resume order, six readings')
for(let day=1;day<=14;day++){
 a.run(`s=fresh();s.level=4;s.day=${day};s.phase='free';visit(edition()[4]||6);flash(edition()[4]||6)`)
 a.click(2);a.click(0);a.click((day-1)%2)
 a.run("flash(edition()[4]||6);assert.equal(s.cash,105);assert.equal(wages(),5)")
 for(let i of [6,7,1]){
  a.run(`s.energy=5;visit(${i});jobIntro(${i})`);a.click(0)
  const solve=a.run(`(()=>{
   const j=s.shift
   let solve=p=>{
    if(ticket({...j,picks:p}).ok)return p
    if(p.length===ticket(j).max)return null
    for(let k=p.at(-1)||0;k<ticket(j).labels.length;k++){
     let answer=solve([...p,k]);if(answer)return answer
    }
   }
   return solve([])
  })()`)
  assert.ok(solve)
  for(let pick of solve)a.click(pick)
  a.click(a.run("ticket(s.shift).labels.length+1"))
  a.run(`assert.ok(jobDone(${i}));assert.equal(s.energy,5-stores[${i}].cost)`)
 }
 a.run("assert.equal(wages(),48+(edition()[4]?edition()[5]:0));assert.equal(s.cash,100+wages())")
}
console.log('PASS 14 news events, no duplicate bonuses, all 42 work orders and pay rates')
a.run("s=fresh();s.level=4;s.phase='free';visit(8)")
a.click(0);a.click(2);a=boot()
a.run("assert.equal(s.cash,55);assert.equal(total(),100);assert.equal(portfolio(),45);settle()")
a.click(0)
a.run("assert.equal(total(),101);assert.equal(portfolio(),46);s.phase='free';visit(8)")
a.click(1);a.run("assert.equal(s.cash,79);assert.equal(total(),101);trade(0,-1);assert.equal(s.cash,79);s.day=14;visit(8)")
assert.ok(a.modal.buttons[0].disabled)
a.run("assert.equal(total(),79+quote(1));let finalValue=total();settle();assert.equal(s.days.at(-1).value,finalValue);ending()")
assert.match(a.modal.html,/晴風單車/)
console.log('PASS equity trades, valuation, overnight news, overselling and final balance')
a.run(`
s=fresh()
s.cash=237;s.day=4;s.stocks=[1,1]
s.log=[
 {day:1,label:'完成小葵的委託',detail:'現金 +4・心情 +2・知識 0・體力 0'},
 {day:1,label:'銀行結息',detail:'現金 +4・心情 0・知識 0・體力 0'},
 {day:1,label:'與小葵交談',detail:'現金 0・心情 0・知識 0・體力 0'},
 {day:1,pay:32},{day:2,pay:21},{day:3,pay:26},{day:4,pay:18},
 {day:4,pay:5,label:'雨天故事會・活動獎金'}]
s.flashDay=4
assert.equal(wages(1),36);assert.equal(wages(4),23);assert.equal(wages(),106)
assert.equal(total(),282);assert.equal(s.cash,237)
assert.match(newsStrip(),/已領取 5 元獎金/);assert.doesNotMatch(newsStrip(),/答對可賺/)
save()
`)
a=boot()
a.run(`
assert.equal(wages(),106);assert.equal(total(),282)
s.day=5;s.phase='school';assert.match(newsStrip(),/到店挑戰/)
s.phase='night';assert.match(newsStrip(),/活動已結束/)
s.flashDay=5;assert.match(newsStrip(4),/已領取 5 元獎金/)
s.log.push({day:5,label:'完成小葵的委託',detail:'現金 +4・心情 +2',pay:4})
assert.equal(wages(),110)
`)
console.log('PASS legacy delivery earnings, no duplicate cash, pending/claimed/expired news')
a.run("s=fresh();s.phase='free';visit(9)")
a.click(1);a=boot();a.run('assert.equal(total(),82);tool(1)');a.click(0)
a.run("assert.equal(s.learn,1);assert.equal(s.mood,74);tool(1)");assert.ok(a.modal.buttons[0].disabled)
a.run("s.day++;tool(1)");a.click(0);a.run("assert.equal(s.learn,2);visit(9)");assert.ok(a.modal.buttons[1].disabled)
a.run("s.cash=0;visit(9)");assert.ok(a.modal.buttons.slice(0,4).every(b=>b.disabled))
a.run("s.level=4;s.cash=100;visit(1)");a.click(0);a.run('visit(1)');a.click(4);a.run('visit(8)');a.click(0)
a.run("for(let label of ['存入 10 元','借 20 元','買入果園食品','買拼圖方塊'])assert.ok(report().includes(label))")
console.log('PASS toy purchase, ownership, next-day reuse and activity feedback')
a.run(`
s=fresh();Object.assign(s,{day:14,cash:336,bank:50,units:1,stocks:[1,1],debt:22,mood:99,energy:4,learn:43})
assert.equal(moodEffect(7),'+1');assert.equal(energyEffect(3),'+1')
s.mood=100;assert.equal(moodEffect(4),'0')
assert.equal(total(),438);settle();assert.equal(total(),440)
assert.equal(s.cash,338);assert.equal(s.days[0].energy,4)
`)
assert.match(a.modal.html,/心情 100\/100・體力 4\/5/)
console.log('PASS capped effects and final holdings with debt and interest')
a.run(`
s=fresh();s.phase='free';visit(12)
`)
a.click(0);a=boot()
a.run("assert.equal(s.cash,10);assert.equal(propertyValue(),90);assert.equal(total(),100);visit(12)")
a.click(0);a.run("assert.equal(s.mood,76);Math.random=()=>.1;visit(firstBin)")
a.click(0);a=boot();a.run("assert.equal(s.scraps.length,1);visit(firstBin)")
assert.ok(a.modal.buttons[0].disabled)
a.run("tool(1)");a.click(0);a.run("assert.ok(s.cash>10&&s.cash<=13);assert.equal(s.scraps.length,0)")
for(const win of [0,1]){
 a.run("s=fresh();s.phase='free';Math.random=()=>"+win+"*.99;visit(10)")
 a.click(1);a.run("assert.equal(s.cash,"+(win?105:95)+");visit(10)")
 assert.ok(a.modal.buttons[1].disabled)
 a.run('visit(11)');a.click(0);a.run('visit(11)');a.click(2)
 a.run("assert.equal(s.links,"+(win?2:0)+");visit(11)")
 assert.ok(a.modal.buttons[2].disabled)
}
a.run("s=fresh();s.phase='free';meet(10)");a.click(1);a=boot()
a.run("assert.equal(s.cash,40);assert.equal(s.energy,3);assert.equal(s.mood,50);meet(11)")
assert.ok(a.modal.buttons[1].disabled);a.click(0)
a.run("assert.equal(s.cash,40);assert.equal(s.learn,1);assert.match(report(),/受騙/);s.day++;s.cash=100;meet(11)")
a.click(1);a.run("assert.equal(s.cash,10);assert.equal(s.mood,20);assert.equal(s.energy,0);assert.match(bedtime(),/躺進被窩/)")
a.run(`
assert.ok(blocks.every(([x,y])=>gates.some(g=>g[0]===x&&g[1]===y)))
for(const a of actors)assert.ok(!openAt([a.x,a.y]))
for(const [x,y] of bins)assert.ok(!openAt([x,y]))
s.x=120;s.y=1900
const begin=actors.map(a=>[a.x,a.y])
for(let f=0;f<50;f++)for(const a of actors)advance(a,.035)
actors.forEach((a,i)=>assert.ok(distance([a.x,a.y],begin[i])>0,String(i)))
for(const point of targets)assert.ok(openAt(point),String(point))
`)
console.log('PASS home equity, recycling, dice outcomes, scams, moving traffic, collisions and bed scene')
a.run("s=fresh();s.phase='free';render();meet(10)")
assert.match(a.modal.buttons[1].html,/effect loss.*現金 −60/)
a.click(1);assert.match(a.modal.html,/effect loss.*心情 -20/);assert.match(a.modal.html,/體力 -2/)
a.run("visit(1)");a.click(0);assert.match(a.modal.html,/effect gain.*存款 \+10/)
console.log('PASS large signed effects in previews and immediate results')
a.run(`
s=fresh();s.phase='free';box.close()
const car=actors.find(a=>a.kind==='car'),bike=actors.find(a=>a.kind==='bike')
car.dir=1;s.x=car.x+car.w+1;s.y=car.y
advance(car,.04)
assert.equal(s.energy,4);assert.equal(s.mood,65);assert.equal(s.cash,100)
assert.match(s.log.at(-1).detail,/心情 -5.*體力 -1/)
box.close();trafficHit(car);assert.equal(s.energy,4)
s.x=bike.x-bike.w-3;s.y=bike.y
const contact={};walkingStep([s.x,s.y],1,0,10,contact)
assert.equal(contact.hit,bike);trafficHit(contact.hit)
assert.equal(s.energy,3);assert.equal(s.mood,60)
box.close();s.energy=0;s.mood=2;s.x=car.x;trafficHit(car)
assert.equal(s.energy,0);assert.equal(s.mood,0)
box.close();s.mood=70;trafficHit(actors.find(a=>a.kind==='pet'));assert.equal(s.mood,70)
`)
console.log('PASS car and bicycle impacts in both directions, contact guard, stat floors and harmless pets')
for(let i=0;i<2;i++){
 a.run("s=fresh();s.phase='free';s.energy=2;visit(firstMart+"+i+")")
 a.click(3);a.run("assert.equal(s.energy,5);assert.equal(s.cash,"+(88-i)+")")
}
for(let day=1;day<=14;day++){
 const results=[]
 for(let j=0;j<2;j++){
  a.run("s=fresh();s.level=4;s.phase='free';s.day="+day+";render();dailyChallenge()")
  a.click(j);results.push(a.run("assert.equal(s.challengeDay,s.day);assert.match(challengeCard(),/已完成/);s.cash"))
 }
 assert.ok(Math.min(...results)<100&&Math.max(...results)>100)
}
for(let [roll,key,value] of [[.55,'cash',105],[.8,'mood',64],[.99,'energy',4]]){
 a.run("s=fresh();s.phase='free';Math.random=()=>"+roll+";visit(firstBin)");a.click(0)
 a.run("assert.equal(s."+key+","+value+")")
}
a.run("board()");assert.ok(a.modal.buttons.some(b=>b.html.includes('effect gain')&&b.html.includes('跑腿費')))
console.log('PASS both convenience stores, 28 daily profit/loss decisions, surprise rewards and penalties, large fees')
a.run("s=fresh();s.phase='free';s.learn=99;academy()");assert.ok(a.modal.buttons[0].disabled)
a.run("visit(1)");assert.ok(a.modal.buttons[4].disabled)
a.run("visit(3)");assert.ok(a.modal.buttons[0].disabled)
a.run("visit(8);trade(0,1);assert.equal(portfolio(),0);assert.equal(rank(),1);change('上學與零用錢',0,0,1);academy()")
a.click(0);a.click(2);a.click(2);a.click(2)
a.run("assert.equal(rank(),1)");a.click(0);a.click(0);a.click(1);a.click(2)
assert.match(a.modal.html,/升級成功.*每日理財任務/)
a=boot();a.run("assert.equal(rank(),2);assert.equal(s.post.length,0);academy()")
assert.ok(a.modal.buttons[0].disabled)
for(let target=3;target<=4;target++){
 a.run("while(schoolPoints()<ranks["+target+"][1])change('圖書室閱讀',0,0,2);academy()")
 a.click(0)
 for(let j=0;j<3;j++)a.click(a.run('exams['+target+']['+j+'][3]'))
 a.run('assert.equal(rank(),'+target+')')
 assert.match(a.modal.html,/現在可以做什麼/)
}
a=boot();a.run("assert.equal(rank(),4);analyst()");a.click(1)
a.run("assert.equal(s.cash,108);visit(8)");a.click(0);a.run("assert.ok(portfolio()>0)")
console.log('PASS gates, school points, 1/4/8 thresholds, retries, 2/3 pass, level unlocks and persistence')
a.run(`
assert.match(effects('欠款 +22'),/effect loss/)
for(const sign of ['-','−'])assert.match(effects('欠款 '+sign+'22'),/effect gain/)
assert.match(effects('現金 +20'),/effect gain/)
s=fresh();s.day=2;s.cash=77;s.units=1;s.debt=22;s.level=3;render();settle()
`)
a.click(0);a=boot();a.run(`
assert.equal(total(),77)
assert.match(newsStrip(),/花田市值變化 [＋+]6 元/)
s.units=0;assert.match(newsStrip(),/花田市值變化 [＋+]6 元/)
s=fresh();s.day=4;s.level=4;s.cash=80;s.stocks=[1,1];render();assert.equal(total(),125);settle()
`)
a.click(0);a=boot();a.run(`
assert.equal(total(),127);assert.equal(rank(),4)
assert.match(newsStrip(),/股票市值變化 [＋+]2 元/)
assert.match(s.log.at(-1).detail,/淨資產 [＋+]2/)
`)
console.log('PASS debt colors and saved opening revaluation by asset before and after trades')
a.run("s=fresh();s.phase='free';visit(penShop)");a.click(0);a=boot()
a.run("assert.equal(s.cash,96);tool(1)");a.click(0)
a.run("assert.equal(s.learn,1);assert.equal(schoolPoints(),0);tool(1)");assert.ok(a.modal.buttons[0].disabled)
a.run("s.day++;tool(1)");a.click(0);a.run("assert.equal(s.learn,2);visit(9)");a.click(6);a.run("assert.equal(s.cash,61);visit(petShop)");a.click(0)
a.run("assert.equal(buddy().id,0);assert.equal(s.cash,37);visit(petShop)");a.click(7)
a.run("assert.equal(s.feed,3);assert.equal(s.cash,27);wardrobe()");a.click(0);a.click(1)
a.run("assert.equal(buddy().xp,2);assert.equal(petRank(buddy()),2);dress(buddy())")
assert.ok(a.modal.buttons[3].disabled);a.click(2)
a.run("dress(null)");assert.ok(a.modal.buttons[4].disabled);a.click(1);a=boot()
a.run("assert.equal(s.hat,1);assert.equal(buddy().gear,2);assert.equal(s.feed,2);care(buddy(),true);assert.equal(s.feed,2);s.day++;care(buddy(),true);care(buddy(),false);s.day++;care(buddy(),true);assert.equal(petRank(buddy()),3);s.x=805;s.y=740;followBuddy();s.x+=70;followBuddy();assert.ok(trail.length>1)")
console.log('PASS stationery, toy extension, pet care, gear, daily limits, follow and save')
a.run("s=fresh();s.day=2;s.phase='free';visit(1);termDesk()");assert.ok(a.modal.buttons[0].disabled)
a.run("s.level=2;termDesk()");a.click(1);a=boot()
a.run("assert.equal(total(),100);assert.equal(s.cash,50);assert.equal(s.term.due,7);termDesk()");a.click(1)
a.run("assert.equal(s.cash,100);assert.equal(savings(),0);termDesk()");a.click(1)
a.run("visit(1)");a.click(2)
a.run("assert.equal(savings(),100);assert.equal(total(),100);s.day=7;settle()");a=boot()
a.run("assert.equal(s.cash,57);assert.equal(s.bank,50);assert.equal(total(),107);releaseTerm();assert.equal(total(),107);s.phase='free';s.day=10;termDesk()")
assert.ok(a.modal.buttons.slice(0,3).every(b=>b.disabled))
a.run("interestClass(50)");assert.match(a.modal.html,/合計 52 元/);assert.match(a.modal.html,/共領 55 元/)
console.log('PASS demand and term deposits, maturity, cancellation, rate lesson and late cutoff')
a.run(`
assert.equal(new Set([1,2,3,4].map(uniform)).size,4)
assert.equal(new Set([1,2,3].map(l=>petPicture(0,0,l))).size,3)
s=fresh();s.phase='free';s.level=4;s.day=5;s.cash=45;render();visit(1)
`)
a.click(5);a.run("assert.equal(s.bank,20);visit(1);termDesk()");a.click(0)
a.run("assert.equal(total(),45);assert.equal(s.cash,5);assert.equal(s.term.due,10)")
for(let day=5;day<=10;day++){
 a.run("s.day="+day+";s.phase='free';render();settle()");a=boot()
 assert.equal(a.run('s.cash'),day===10?28:day>=7?6:5)
 assert.equal(a.run('total()'),day===10?48:day>=7?46:45)
 assert.equal(a.run('lockedCash()'),day===10?0:20)
}
a.run("assert.equal(s.log.filter(row=>row.label==='定存到期').length,1);assert.equal(s.bank,20)")
console.log('PASS visible level changes, day 5 deposits, day 7 interest and day 10 maturity with reloads')
a.run(`
assert.equal(companions.length,6)
assert.equal(new Set(companions.flatMap((_,id)=>[1,2,3].map(l=>petPicture(id,0,l)))).size,18)
s=fresh();s.phase='free';s.cash=500;render();visit(petShop)
`)
for(let id=0;id<6;id++){a.click(id);a.run("assert.equal(buddy().id,"+id+");care(buddy(),false);visit(petShop)")}
a=boot();a.run("assert.equal(s.petList.length,6);assert.ok(s.petList.every(p=>p.xp===1));petAlbum()")
assert.match(a.modal.html,/翠翼神龍/)
console.log('PASS all six pet purchases, 18 stages, independent care and album')

