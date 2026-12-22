// Item indices are permanent save identifiers. Append new products at the end.
toys.push(
 ['彈力球',12,5,0,'和朋友輪流接球，練習合作。','<circle cx="25" cy="25" r="20" fill="#e86e50"/><path d="M11 11Q37 23 39 40M8 35Q35 31 36 8" fill="none" stroke="#fff2b0" stroke-width="5"/>'],
 ['口袋迷宮',22,3,2,'先想好路線，再把小鋼珠送到終點。','<rect x="4" y="4" width="42" height="42" rx="7" fill="#90d3bd"/><path d="M13 4V33H34V14H23V23" fill="none" stroke-width="4"/><circle cx="14" cy="40" r="4" fill="white"/>'],
 ['發條機器人',35,6,2,'轉動發條，看齒輪帶動機器人。','<path d="M25 4V14M6 31H44" stroke-width="5"/><rect x="12" y="24" width="26" height="19" rx="4" fill="#e59344"/><rect x="6" y="10" width="38" height="20" rx="6" fill="#81b9d9"/><path d="M16 17V23M34 17V23" stroke-width="5"/>']
)
const pens=[
 ['木頭鉛筆',4,0,1,'用鉛筆記下今天的開銷。','<path fill="#ffca54" d="M6 44L9 31 34 6 44 16 19 41Z"/><path d="M9 31L19 41M29 11L39 21M14 36L33 17"/>'],
 ['草莓橡皮擦',6,2,0,'擦掉算錯的地方，重新試一次。','<path fill="#ff9caa" d="M4 31L27 7 46 23 25 44H17Z"/><path fill="#fdf0ca" d="M12 23L21 13 40 29 31 38Z"/>'],
 ['透明直尺',8,1,1,'用尺畫出每週支出長條圖。','<g transform="rotate(-35 25 25)"><rect x="2" y="16" width="46" height="18" fill="#8ed8e5"/><path d="M9 16V24M15 16V21M21 16V24M27 16V21M33 16V24M39 16V21"/></g>'],
 ['方格筆記本',14,1,2,'把需要和想要的東西分兩欄寫下來。','<rect x="8" y="5" width="34" height="40" rx="4" fill="#8cc6a2"/><path d="M14 5V45M20 17H37M20 23H37M20 29H31"/>'],
 ['彩色鉛筆盒',24,5,1,'為存錢目標畫一張進度卡。','<path fill="#ffba47" d="M4 8H46V43H4Z"/><path d="M12 13V36M25 13V36M38 13V36" stroke-width="7" stroke="#268d78"/><path d="M25 13V36" stroke="#e96258" stroke-width="7"/>'],
 ['小小計算機',32,1,3,'按一按，檢查購物清單加總得對不對。','<rect x="7" y="3" width="36" height="44" rx="6" fill="#95bde3"/><path fill="#f5f2ca" d="M13 8H37V18H13Z"/><path stroke-width="5" stroke-dasharray="5 4" d="M14 25H37M14 32H37M14 39H37"/>']
]
const products=kind=>kind==='pens'?pens:toys
const art=pic=>'<svg class="itemArt" viewBox="0 0 50 50" stroke="#553829" stroke-width="2" aria-hidden="true">'+pic+'</svg>'
function usable(kind){
 const school=kind==='pens',key=school?'written':'played',verb=school?'使用':'玩'
 return (s[kind]||[]).map(k=>{
  const [name,,mood,learn,why,pic]=products(kind)[k],used=s[key]?.[k]===s.day
  return [art(pic)+verb+name,()=>{
   if(s[key]?.[k]===s.day)return
   s[key]??={};s[key][k]=s.day
   change(verb+name,0,mood,learn,0,why);feedback()
  },used?'今天已使用，明天可再用':'心情 '+moodEffect(mood)+'・知識 '+delta(learn)+'・使用後保留',used]
 })
}
function catalog(kind){
 const school=kind==='pens',title=school?places[penShop]:places[9]
 show(title,'<p>現金 '+s.cash+' 元。每款限買一件，按 B 從背包每天使用一次。不能轉賣。</p><small>'+(school?'文具增加一般知識。升級考需要的校園知識要靠上學和校內閱讀累積。':'先留下明天需要的錢，再挑玩具。')+'</small>',
 [...products(kind).map(([name,cost,mood,learn,,pic],k)=>{
  const owned=s[kind]?.includes(k)
  return [art(pic)+name+'・'+cost+' 元',()=>{
   if(s.cash<cost||s[kind]?.includes(k))return
   s[kind]??=[];s[kind].push(k)
   change('買'+name,-cost,0,0,0,'已放入背包，商品不計入淨資產。')
   show('帶回了'+name,'<p>現金剩 '+s.cash+' 元，按 B 使用。</p>'+balance(),[['打開背包',()=>tool(1)],['繼續逛',()=>catalog(kind)],['離開',closeBox]])
  },owned?'已經擁有':s.cash<cost?'現金不足，還差 '+(cost-s.cash)+' 元':'現金 −'+cost+' 元・買後剩 '+(s.cash-cost)+' 元<br>使用時'+[mood?'心情最多 +'+mood:'',learn?'知識 +'+learn:''].filter(Boolean).join('・'),owned||s.cash<cost]
 }),['打開背包',()=>tool(1)]])
}

const companions=[['奶茶小貓',24,'#f3a556'],['可可小狗',32,'#bf7849'],['雪球兔兔',28,'#ffefdf'],['柚子狐狸',36,'#f9a263'],['冰糖企鵝',30,'#91b8cc'],['翡翠小龍',42,'#94dc89']]
const petGear=['不戴配件','紅領巾','藍蝴蝶結','金色皇冠']
const hats=['原來的造型','薄荷領巾','星星髮夾','探險眼鏡','金色皇冠']
const crown='<path fill="#ffd24b" d="M10 16L7 4 18 10 25 1 32 10 43 4 40 16Z"/><circle cx="25" cy="11" r="3" fill="#ed7051"/>'
const gearArt=['','<path fill="#de5746" d="M10 32Q25 39 40 32L27 45Z"/>','<path fill="#52b5ed" d="M12 2L24 8 38 2V16L24 10 12 16Z"/><circle cx="25" cy="9" r="4" fill="#ffe697"/>',crown]
const hatArt=['','<path fill="#74eac5" d="M8 10Q25 18 42 10L39 19 28 22 41 37 32 40 20 23 10 20Z"/>','<path fill="#ffda4a" d="M25 3L31 17 47 19 35 30 38 46 25 38 11 46 14 30 3 19 19 17Z"/>','<g fill="#c0f3ff55" stroke-width="3"><circle cx="13" cy="25" r="10"/><circle cx="37" cy="25" r="10"/><path d="M23 24H27"/></g>',crown]
const buddy=()=>s.petList?.find(p=>p.id===s.follow)
const petRank=p=>p.xp>=5?3:p.xp>=2?2:1
const families=[
 ['小奶貓','虎斑貓','晨星飛貓','#ffad39','#ffdf77','#fff0a5'],
 ['小幼犬','斑點犬','烈焰守護犬','#c48852','#d97649','#ff9662'],
 ['小毛球','長耳兔','月光仙兔','#fff2e4','#f3c7ff','#eaa3ff'],
 ['小赤狐','白尾狐','夕霞靈狐','#f77c2d','#f55f31','#ffb965'],
 ['企鵝寶寶','藍背企鵝','冰晶皇企鵝','#417eac','#4785d4','#87e5ff'],
 ['小綠龍','翡翠幼龍','翠翼神龍','#58c592','#37bcad','#80ffcc']
]
function petPicture(id,gear=0,level=1){
 const f=families[id],baby=level===1,adult=level===3,fur=baby?companions[id][2]:f[level+1]
 const reflect=x=>x+'<g transform="translate(50 0) scale(-1 1)">'+x+'</g>'
 const ears=[
 '<path d="M8 22L6 5Q13 6 20 14"/><path fill="#faaca0" stroke="none" d="M10 16L9 10 15 14Z"/>',
 '<path d="M15 14Q0 9 2 28Q5 39 14 27Z" fill="#78452f"/>',
 '<ellipse cx="16" cy="10" rx="6" ry="'+(baby?9:15)+'"/><ellipse cx="16" cy="8" rx="2.5" ry="'+(baby?5:10)+'" stroke="none" fill="#ff9fb3"/>',
 '<path d="M10 22L2 2Q18 6 21 16"/><path d="M10 15L6 7 16 13Z" fill="#593637"/>',
 '<path d="M14 15Q15 8 25 7L28 14Z"/>',
 '<path fill="#ffce63" d="M9 21Q2 10 11 1L18 16Z"/><path d="M10 21L1 15 6 26Z"/>'
 ][id]
 const wings=adult?reflect('<path stroke="#845127" fill="'+f[5]+'" d="'+(id===5?'M17 38Q8 9-9 9L-5 24-10 30Q1 28 7 42Z':id===4?'M14 41L-8 33 1 29-6 18 4 21 6 10 17 29Z':'M17 40Q-6 44-5 33L1 32Q-9 29-8 16Q1 22 10 21Z')+'"/><path d="M9 34L0 27" stroke="#fffcea"/>'):''
 const tail=!baby&&[0,1,3,5].includes(id)?'<path d="M16 44Q-1 43 1 24Q10 25 17 39Z"/><path fill="#fff6da" d="M3 34L1 24 9 29Z"/>':''
 const mask=[
  '<path d="M18 13L21 17M25 12V17M32 13L29 17" stroke="#96502b" stroke-width="3"/>',
  '<ellipse cx="16" cy="23" rx="8" ry="9" fill="#874427" stroke="none"/>',
  '<path d="M19 12L24 17 31 12" fill="#ffb0ca" stroke="none"/>',
  '<path fill="#fff4d8" stroke="none" d="M8 23L25 29 42 23Q38 41 25 37Q10 37 8 23"/>',
  '<path fill="#fff" stroke="none" d="M9 24Q13 11 25 20Q36 10 41 24Q42 36 25 36T9 24"/>',
  '<path fill="#fce472" d="M17 12L25 1 33 12Z"/>'
 ][id]
 const scale=baby?.78:level===2?.94:1.04
 const eyes=reflect('<ellipse cx="16" cy="24" rx="2.6" ry="3.6" fill="#3e2c2b" stroke="none"/><circle cx="15.5" cy="22.7" r="1" fill="white" stroke="none"/>')
 return '<g transform="translate(25 47) scale('+scale+') translate(-25 -47)" stroke-linejoin="round"><ellipse cx="25" cy="46" rx="21" ry="3" stroke="none" fill="#593b3055"/>'+wings+'<g fill="'+fur+'">'+tail+'<rect x="12" y="27" width="26" height="19" rx="7"/>'+reflect('<ellipse cx="16" cy="44" rx="6" ry="3.5" fill="'+(id===4?'#ffbd36':'#fff4dd')+'"/>')+'<rect x="7" y="11" width="36" height="25" rx="12"/>'+reflect(ears)+'</g>'+(!baby||id>=3?mask:'')+eyes+'<ellipse cx="25" cy="30" rx="7" ry="4" fill="#fff6de" stroke="none"/>'+(id===4?'<path fill="#ffbb24" d="M19 28H31L25 33Z"/>':'<path d="M23 28H27L25 30Z"/>')+petBadge(level)+gearArt[gear]+'</g>'
}
function petAlbum(){
 show('六種夥伴・成長圖鑑','每天餵食、陪玩各可增加 1 點親密度。2 點升到 Lv.2，5 點升到 Lv.3。所有夥伴分別成長。'+companions.map(([name,cost],id)=>{
  const p=s.petList?.find(x=>x.id===id)
  return '<h3>'+name+'・'+cost+' 元</h3>'+growth(p||{id,xp:-1})
 }).join(''),[['回寵物店',petStore]])
}
function petStore(){
 const choices=companions.map(([name,price],id)=>{
  const own=s.petList?.some(p=>p.id===id)
  return [art(petPicture(id))+name+'・'+price+' 元',()=>{
   if(s.cash<price||s.petList?.some(p=>p.id===id))return
   s.petList??=[];s.petList.push({id,xp:0,gear:0});s.follow=id
   change('買'+name,-price,0,0,0,'牠會跟著你。');wardrobe()
  },own?'已擁有':s.cash<price?'現金不足':'現金 −'+price+' 元・剩 '+(s.cash-price)+' 元，立即跟隨',own||s.cash<price]
 })
 for(const [q,c] of [[1,4],[3,10]])choices.push(['買飼料 '+q+' 份',()=>{
  if(s.cash<c)return
  s.feed=(s.feed||0)+q;change('買飼料 '+q+' 份',-c,0,0,0,'按 P 餵食。');petStore()
 },'現金 −'+c+' 元・剩 '+Math.max(0,s.cash-c)+' 元'+(s.cash<c?'（現金不足）':''),s.cash<c])
 show(places[petShop],'<button class="go" onclick="petAlbum()">查看六種夥伴・三階段成長圖鑑</button><p>現金 '+s.cash+' 元・飼料 '+(s.feed||0)+' 份</p>每種限一隻，不可轉賣。飼料單份 4 元，三份 10 元。先想想日後照顧的費用。',[...choices,['寵物與換裝 P',wardrobe]])
}
function care(p,meal){
 const key=meal?'meal':'play'
 if(p!==buddy()||p[key]===s.day||(meal&&!s.feed))return
 const before=petRank(p)
 p[key]=s.day
 if(meal)s.feed--
 p.xp++
 const now=petRank(p)
 change((meal?'餵食':'陪玩')+companions[p.id][0],0,meal?2:3,0,0,'親密度 +1。'+(now>before?'升至 Lv.'+now+'，解鎖'+petGear[now]+'！':'每天餵食、陪玩各一次。'))
 wardrobe(now>before?'升級成功！Lv.'+now+'・'+families[p.id][now-1]+'・新配件 '+petGear[now]:'親密度 +1')
}
function wardrobe(message=''){
 const p=buddy(),r=p&&petRank(p)
 let body='<div class="note">小栗 Lv.'+rank()+'・'+hats[s.hat||0]+'　飼料 '+(s.feed||0)+' 份</div>'
 const actions=[]
 if(p){
  body+='<div class="petCard">'+art(petPicture(p.id,p.gear,petRank(p)))+'<b>'+companions[p.id][0]+' Lv.'+r+'・'+families[p.id][r-1]+'</b><br>親密度 '+p.xp+(r===3?'・最高等級':' / '+(r===1?2:5)+'・下級解鎖'+petGear[r+1])+'</div>'
  body+=growth(p)
  if(typeof message==='string'&&message)body+='<div class="notice">'+message+'</div>'
  actions.push(['餵食',()=>care(p,true),p.meal===s.day?'今天餵過了':!s.feed?'請到毛球寵物店買飼料':'飼料 −1・親密度 +1・心情 '+moodEffect(2),p.meal===s.day||!s.feed],
   ['陪牠玩',()=>care(p,false),p.play===s.day?'今天玩過了':'親密度 +1・心情 '+moodEffect(3),p.play===s.day],
   ['寵物換裝・'+petGear[p.gear],()=>dress(p),'按親密度等級免費解鎖'])
 }
 actions.push(['主角換裝・'+hats[s.hat||0],()=>dress(null),'通過校園升級考可解鎖更多配件'])
 for(const animal of s.petList||[])actions.push([art(petPicture(animal.id,animal.gear,petRank(animal)))+companions[animal.id][0]+' Lv.'+petRank(animal),()=>{
  s.follow=animal===p?null:animal.id;render();wardrobe()
 },animal===p?'跟隨中・點此留在家裡':'帶牠一起出門'])
 actions.push(['前往毛球寵物店',()=>go(petShop),'放學後可買寵物和飼料'])
 show('寵物與換裝',body,actions)
}
function dress(p){
 const level=p?petRank(p):rank()
 show(p?'寵物換裝':'主角換裝',growth(p)+'免費配件・目前 Lv.'+level,(p?petGear:hats).map((name,i)=>[art(p?petPicture(p.id,i,petRank(p)):hatArt[i])+name,()=>{
  if(i>level)return
  if(p)p.gear=i;else s.hat=i
  render();wardrobe()
 },i>level?'Lv.'+i+' 解鎖':i===(p?p.gear:s.hat||0)?'已穿戴':'穿戴',i>level]))
}
let trail=[],lastBuddy
function renderBuddy(){
 const p=buddy()
 if(lastBuddy!==p?.id){trail=[];lastBuddy=p?.id}
 $('outfit').innerHTML=uniform(rank())
 $('buddy').className=p?'stage'+petRank(p):''
 $('buddy').innerHTML=p?art(petPicture(p.id,p.gear,petRank(p))):''
 $('hat').innerHTML=s.hat?'<span class="hat'+s.hat+'">'+art(hatArt[s.hat])+'</span>':''
}
function followBuddy(){
 if(!buddy())return
 const here=[s.x,s.y],last=trail.at(-1)
 if(last&&distance(here,last)>140)trail=[]
 if(!trail.length){
  const start=[[48,6],[-48,6],[0,44],[0,-44]].map(([x,y])=>[s.x+x,s.y+y]).find(p=>openAt(p)&&clearLine(here,p))
  trail.push(start||here,here)
 }else if(distance(last,here)>1)trail.push(here)
 let left=buddy()&&petRank(buddy())===3?59:49,pos=here
 for(let j=trail.length-2;j>=0;j--){
  const a=trail[j],b=trail[j+1],d=distance(a,b)
  if(d>=left){
   pos=[b[0]+(a[0]-b[0])*left/d,b[1]+(a[1]-b[1])*left/d]
   trail.splice(0,j);break
  }
  left-=d;pos=a
 }
 $('buddy').style.transform='translate3d('+pos[0]+'px,'+pos[1]+'px,0)'
}
const suits=['','薄荷綠上衣','藍色斜背包','橘紅冒險披風','金邊星光斗篷']
function uniform(level){
 if(level===1)return ''
 const color=['','','#338ce4','#df542b','#703fb8'][level]
 const cape=level<3?'':'<path d="M30 74Q11 85 0 109L31 104 50 90 68 104 100 109Q86 81 70 74Z" fill="'+color+'" stroke="'+(level===4?'#ffcf45':'#723027')+'" stroke-width="5"/>'
 return '<svg class="uniform" viewBox="0 0 100 130" stroke="#482a26" stroke-width="3" stroke-linejoin="round">'+cape+
 '<path d="M30 73L16 86 26 92 33 87 31 100H70L67 87 75 92 84 86 70 73Q50 87 30 73Z" fill="'+color+'"/>'+
 (level===2?'<path d="M32 73L63 96" stroke="#ffdf8c" stroke-width="6"/><rect x="49" y="85" width="26" height="18" rx="5" fill="#f4ad46"/>':'<path d="M28 74Q50 86 72 74L50 95Z" fill="#ffdc65"/>')+
 (level===4?'<path fill="#fff087" d="M50 72L55 81 67 82 58 90 60 101 50 96 40 101 42 90 33 82 45 81Z"/><g class="spark" fill="#ffcf33" stroke="#fff7b0"><path d="M3 19L7 31 16 35 7 39 3 51-1 39-10 35-1 31Z M95 46L99 56 108 60 99 64 95 74 91 64 82 60 91 56Z"/></g>':'')+'</svg>'
}
function growth(p=null){
 const r=p?(p.xp<0?0:petRank(p)):rank(),labels=p?['',...families[p.id].slice(0,3)]:suits
 return '<div class="growth">'+labels.slice(1).map((label,j)=>{
  const level=j+1
  const icon=p?art(petPicture(p.id,0,level)):'<span class="model"><img alt="" src="kid.svg">'+uniform(level)+'</span>'
  return '<div class="'+(r===level?'current':'')+'">'+icon+'<small>Lv.'+level+(r===level?' ✓':'')+'<br>'+label+'</small></div>'
 }).join('')+'</div>'
}
function petBadge(level){
 if(level===1)return ''
 return '<path d="M13 34Q25 39 37 34L37 39Q25 43 13 39Z" fill="'+(level===2?'#119c9a':'#9550dc')+'"/>'+(level===2?'<circle cx="25" cy="40" r="4" fill="#ffdc50"/>':'<path d="M25 32L28 37 34 37 30 41 31 47 25 44 19 47 20 41 16 37 22 37Z" fill="#ffdb35"/>')
}
