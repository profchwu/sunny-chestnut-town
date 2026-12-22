const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const memory={}
function boot(){
function element(){return {style:{},set innerHTML(v){this.html=v;this.buttons=[]},append(b){this.buttons.push(b)},showModal(){this.open=true},close(){this.open=false},querySelector(){}}}
const modal=element(),ctx=vm.createContext({document:{getElementById:element,querySelector:()=>modal,createElement:element,addEventListener(){}},localStorage:{setItem:(k,v)=>memory[k]=v,getItem:k=>memory[k]},assert})
const run=code=>vm.runInContext(code,ctx)
run(['data.js','town.js','neighbors.js','roads.js','game.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n'))
return {run,click(i){let b=modal.buttons[i];assert.ok(b&&!b.disabled,modal.html);b.onclick()},modal}
}
let a=boot()
a.run('visit(0)');for(let n=0;n<10;n++){a=boot();a.click(3)}
a=boot();a.click(0);a.run('visit(1)');a.click(0);a.run('assert.equal(total(),110);visit(2)');a.click(0);a.run('assert.equal(total(),105);visit(4)');a.click(0);a=boot();a.click(0);a.run("assert.equal(s.day,2);assert.equal(s.energy,5)")
console.log('PASS day 1')
a.run('visit(0)');a.click(0);a.run('visit(1)');a.click(4);a.run('assert.equal(s.debt,22);assert.equal(total(),123);visit(1)');a.click(4)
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
let p=walkingStep(spawn,1,1,148)
assert.ok(Math.abs(distance(spawn,p)-148)<1e-8)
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
 s.x=769;s.y=520;keys.add('d');startWalk()
 for(let j=0;j<fps;j++){clock+=1000/fps;tick(clock)}
 assert.ok(Math.abs(s.x-917)<.001)
 stopWalk()
}
for(let i=0;i<gates.length;i++){
 walkTo(gates[i])
 for(let j=0;j<3000&&frame;j++){clock+=16;tick(clock)}
 assert.equal(frame,0);assert.equal(distance([s.x,s.y],gates[i]),0)
}
`)
console.log('PASS 272 routes, diagonal, sliding, bridge, walls, migration, 5/10/30/60/120fps, arrival')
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
 console.log(a.run('(()=>{let prev=gates['+i+'],sum=0;for(let point of route(prev,gates['+j+'])){sum+=distance(prev,point);prev=point}return places['+i+']+" → "+places['+j+']+" "+(sum/148).toFixed(1)+"s"})()'))
}
a.run(`
s=fresh();s.phase='free'
let clock=0
globalThis.performance={now:()=>clock}
globalThis.requestAnimationFrame=()=>1
globalThis.cancelAnimationFrame=()=>{}
globalThis.document.getElementById=()=>({classList:{toggle(){},remove(){}},style:{setProperty(){}}})

for(let i of [6,0,1,2,3,4]){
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
 assert.ok(Math.abs(clock-start-length/148*1000)<=interval+1)
}
`)
console.log('PASS timed navigation across the river at 16, 250 and 1000 ms per frame')

