const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const memory={}
function boot(){
function element(){return {style:{},set innerHTML(v){this.html=v;this.buttons=[]},append(b){this.buttons.push(b)},showModal(){this.open=true},close(){this.open=false},querySelector(){}}}
const modal=element(),ctx=vm.createContext({document:{getElementById:element,querySelector:()=>modal,createElement:element,addEventListener(){}},localStorage:{setItem:(k,v)=>memory[k]=v,getItem:k=>memory[k]},assert})
const run=code=>vm.runInContext(code,ctx)
run(['data.js','roads.js','game.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n'))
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
for(let start of [...gates,[745,483],[600,640],[1495,497],[1110,830]]){
 assert.ok(openAt(start))
 for(let end of gates){
  let steps=route(start,end),from=start
  for(let to of steps){
   assert.ok(openAt(to)&&clearLine(from,to))
   from=to
  }
  assert.equal(distance(from,end),0)
 }
}
assert.equal(route([745,483],[630,630]).length,1)
assert.deepEqual(walkingStep([745,483],1,0,3),[748,483])
assert.deepEqual(walkingStep([748,483],0,-1,3),[748,480])
let p=walkingStep([745,483],1,1,148)
assert.ok(Math.abs(distance([745,483],p)-148)<1e-8)
assert.equal(walkingStep([340,291],0,-1,50)[1],291)
assert.ok(walkingStep([340,291],1,-1,50)[0]>370)
assert.ok(walkingStep([1370,400],1,0,60)[0]<1380)
assert.ok(walkingStep([1370,496],1,0,120)[0]>1470)
let oldCash=s.cash;delete s.meadow;s.x=50;s.y=62;setupRoads()
assert.equal(s.cash,oldCash);assert.equal(s.x,745)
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
 for(let j=0;j<800&&frame;j++){clock+=16;tick(clock)}
 assert.equal(frame,0);assert.equal(distance([s.x,s.y],gates[i]),0)
}
`)
console.log('PASS 60 routes, diagonal, sliding, bridge, walls, migration, 5/10/30/60/120fps, arrival')

