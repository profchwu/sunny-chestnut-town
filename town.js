// All map features use world pixels. Doors mark the foot of each building.
const W=3840,H=2560,spawn=[710,2050]
const gates=[[660,480],[2060,480],[1770,1320],[3340,2030],[530,1970],[2730,1320],[1030,1940],[1170,510],[2420,490],[1180,1110]]
const blocks=[
 [660,480,412,248,'school'],[2060,480,364,235,'bank'],[1770,1320,282,168,'fruit'],
 [3340,2030,280,162,'flower'],[530,1970,226,182,'home'],
 [250,490,172,150,'blue'],[1170,510,218,182,'books'],[1590,440,198,165,'home'],[2420,490,170,148,'ticker'],
 [310,1170,208,182,'rose'],[1180,1110,224,166,'toys'],[2220,1220,244,171,'grill'],
 [1030,1940,194,153,'diner'],[236,2220,162,142,'rose'],[1290,2370,224,186,'home'],
 [1820,2020,206,166,'blue'],[2290,2240,245,208,'casino'],[3330,520,238,190,'home'],
 [3600,1170,172,142,'blue'],[3080,2360,206,184,'rose'],[1090,837,214,162,'seven'],[1770,1770,226,160,'family'],[846,1070,205,166,'pens'],[1240,1820,214,180,'pets']]
const bridges=[600,1320,2180]
const lawns=[[75,760,500,900],[965,1400,1250,1580],[1440,800,1760,930],[1980,1570,2310,1700],
 [200,1540,443,1650],[820,2240,1030,2400],[3010,765,3490,902],[2950,1520,3240,1660],[3560,1860,3790,2060]]
const lamps=[[670,1870],[365,1880],[820,1830],[945,2170],[1160,2000],[780,1460],[360,660],[1600,1440],[2020,1440],[2400,670],[2970,664],[3500,2120]]
const solids=[
 ...lamps.map(([x,y])=>[x-21,y-24,x+92,y+13]),
 ...[2860,3370,3550].flatMap(x=>[170,1720,2350].filter(y=>x!==2860||y!==2350).map(y=>[x-14,y-14,x+167,y+98])),
 ...blocks.map(([x,y,w,h])=>[x-w/2-5,y-h+24,x+w/2+5,y-19]),
 ...lawns,
 [2620,0,2840,539],[2620,661,2840,1259],[2620,1381,2840,2119],[2620,2241,2840,H],
 [1400,1510,1530,1635],[3220,1090,3340,1200]
]
function district(x,y){
 if(x>2840)return '花田農村'
 if(x>=2620)return '星光河岸'
 if(x<1330)return y<1220?'橡果學園':'栗子住宅區'
 return y<860?'金穗金融街':'向陽市集'
}
function paintTown(){
 const c=$('land').getContext('2d')
 let seed=87
 function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const choose=a=>a[rand(a.length)]
 const ink='#563c32',cream='#fff1bf',jade='#2b7663'
 function rect(x,y,w,h,color,r=0,stroke=''){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  if(stroke){c.lineWidth=3;c.strokeStyle=stroke;c.stroke()}
 }
 function oval(x,y,a,b,color,stroke=''){
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()
  if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
 }
 function line(x,y,X,Y,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function flower(x,y,color){
  oval(x,y+4,7,3,'#629942')
  for(let i=0;i<4;i++)oval(x+3*Math.cos(i*1.57),y+3*Math.sin(i*1.57),3,3,color)
  oval(x,y,2,2,'#ffc748')
 }
 function tree(x,y,type=0){
  const [dark,mid,light]=[['#337455','#509952','#92c453'],['#a95658','#e98474','#ffb48c'],['#8e632a','#dc9038','#ffcf5a'],['#2a725e','#389768','#70c57b']][type]
  oval(x+10,y,34,11,'#43532944');rect(x-7,y-32,14,34,'#9b6135',3,ink)
  oval(x,y-43,35,34,dark,'#355b3c')
  for(let i=-1;i<=1;i++)oval(x+i*17,y-46+(i?0:-17),20,23,mid)
  oval(x-7,y-68,17,13,light);oval(x-20,y-52,13,10,light)
  for(let i=0;i<10;i++)oval(x+rand(43)-22,y-38-rand(31),4,2,i%2?light:dark)
 }
 function bed(x,y,w){
  rect(x,y,w,22,'#87482a',5,ink);rect(x+3,y+4,w-6,6,'#c68149')
  for(let a=6;a<w;a+=10)flower(x+a,y-2-rand(8),choose(['#fff7ce','#ff8791','#f55649','#ffd859']))
 }
 function house([x,y,w,h,type]){
  const left=x-w/2,top=y-h,bottom=y-22,eave=top+h*.49
  const roof=({pens:'#3d98aa',pets:'#d77b48',casino:'#5f4991',grill:'#bc4333',toys:'#a663ad',diner:'#bd492c',books:'#2b8270',ticker:'#665692',bank:'#487ea3',blue:'#458798',rose:'#ba5267',flower:'#42885c',school:'#c34837'})[type]||'#d86033'
  const stall=['flower','fruit','grill'].includes(type)
  rect(left+6,top+36,w+12,h-45,'#49341e36',14)
  rect(left+10,top+30,w-20,h-52,stall?'#9d6237':cream,5,ink)
  rect(left+10,bottom-15,w-20,15,'#bc8a62',2,ink)
  for(let X of [left+13,left+w-25,x-37,x+25])rect(X,eave,12,bottom-eave,'#8b5334',0,ink)
  rect(x-24,bottom-63,48,63,'#754123',6,ink);rect(x-18,bottom-57,36,54,'#bd6935',4)
  rect(x-12,bottom-50,24,19,'#ffcf67',2,ink);oval(x+11,bottom-19,3,3,'#ffd55f')
  for(let i=0;i<2;i++)rect(x-33-i*5,bottom+i*7,66+i*10,8,'#f8d19b',2,ink)
  for(let sign of [-1,1]){
   const count=w>270?2:1
   for(let j=0;j<count;j++){
    const X=x+sign*(36+(j+.5)*(w/2-52)/count)
    if(!stall){
     rect(X-20,eave+12,40,42,'#8b5032',4,ink)
     rect(X-16,eave+16,32,32,'#ffcb62',3)
     rect(X-15,eave+17,29,13,'#fff3a1')
     line(X,eave+14,X,eave+51,ink,3);line(X-17,eave+32,X+17,eave+32,ink,3)
    }
    if(w>186)bed(X-25,bottom-18,50)
   }
  }
  rect(left-6,top,w+12,eave-top+5,roof,8,ink)
  if(stall){
   for(let i=0;i<12;i++){
    let X=left-6+i*(w+12)/12
    rect(X,top,(w+12)/12,eave-top+9,i%2?cream:roof,6)
    oval(X+(w+12)/24,eave+5,(w+12)/24,8,i%2?'#edd49e':roof)
   }
   rect(left+12,bottom-26,w-24,29,'#c47b40',4,ink)
   if(type==='grill'){
    rect(x-86,bottom-51,172,25,'#43302c',5,ink)
    for(let j=-72;j<=72;j+=24){
     rect(x+j-3,bottom-50,5,39,cream,2)
     rect(x+j-8,bottom-54,16,30,'#da5930',8,ink)
     line(x+j-4,bottom-42,x+j+4,bottom-47,cream,2)
    }
   }else for(let i=0;i<25;i++){
    let X=left+20+i*(w-40)/24,Y=bottom-30-rand(9)
    if(type==='flower')flower(X,Y,choose(['#ff8a9b','#fff8b0','#ffb34a']))
    else oval(X,Y,7,7,['#ed5743','#ffb938','#99c348'][Math.floor(i/9)],ink)
   }
  }else{
   for(let Y=top+10;Y<eave;Y+=14){
    line(left-3,Y,left+w+3,Y,'#52282760',3)
    line(left-3,Y+2,left+w+3,Y+2,'#ffffd248')
    for(let X=left+((Y-top)%28)+2;X<left+w;X+=28)line(X,Y,X,Y-10,'#52282744')
   }
   rect(left-9,eave-5,w+18,10,'#8b4a32',4,ink)
   rect(left-6,top-4,w+12,12,roof,5,ink)
   if(type==='school'||type==='bank'){
    rect(x-46,top-18,92,eave-top+20,cream,7,ink)
    rect(x-56,top-26,112,16,roof,5,ink)
    oval(x,top+34,31,31,type==='bank'?'#ffbd42':'#fff8d5',ink)
    if(type==='school'){
     line(x,top+34,x,top+13,ink,4);line(x,top+34,x+15,top+40,ink,4)
     line(x,top-27,x,top-82,ink,5);rect(x+2,top-81,44,24,roof,3,ink)
    }else{c.fillStyle=ink;c.font='bold 40px sans-serif';c.fillText('$',x-12,top+47)}
   }else{rect(left+29,top-20,24,41,'#b97953',2,ink);rect(left+24,top-23,34,10,cream,2,ink)}
  }
 }
 rect(0,0,W,H,'#b4d879')
 for(let i=0;i<3700;i++)oval(rand(W),rand(H),rand(62)+7,rand(28)+6,choose(['#d8eb862e','#72b7592a','#f8f5a02d']))
 for(let i=0;i<24000;i++){
  let x=rand(W),y=rand(H)
  line(x-3,y-3,x,y,'#7ab455',1.6);line(x,y,x+2,y-5,'#78ae51',1.6)
  if(i%17===0)flower(x,y,choose(['#fff7c4','#ffda50','#fff6d7','#ff9c82']))
 }
 function road(x,y,w,h){
  rect(x-7,y-7,w+14,h+14,'#c69e60',15)
  rect(x-4,y-4,w+8,h+8,'#fff0b3',12)
  rect(x,y,w,h,'#edd19a',9)
  for(let Y=y;Y<y+h-12;Y+=18)for(let X=x+((Y-y)%36);X<x+w-33;X+=36)
   rect(X,Y,34,15,choose(['#f7dcaa','#f3d89f','#f2d89f','#e7c68d']),5)
 }
 for(let x of [660,1400,2060,2500,3080])road(x-56,75,112,2400)
 for(let y of bridges)road(65,y-60,W-130,120)
 for(let [x,y,w,h,t] of blocks){
  let Y=bridges.reduce((a,b)=>Math.abs(y-a)<Math.abs(y-b)?a:b)
  road(x-36,Math.min(y,Y)-13,72,Math.abs(Y-y)+26)
 }
 road(120,1960,1220,120);road(1450,1235,1010,210)
 for(let x of [660,1400,2060,2500,3080])for(let y of bridges){
  oval(x,y,70,56,'#ddb777');oval(x,y,65,51,'#ffe5ae');oval(x,y,56,43,'#efce91')
  for(let j=0;j<8;j++)oval(x+Math.cos(j*.785)*34,y+Math.sin(j*.785)*26,6,5,'#fff0bc')
 }
 rect(2614,0,232,H,'#a97c43');rect(2621,0,218,H,'#80dfcf');rect(2630,0,200,H,'#51baca')
 for(let i=0;i<950;i++)rect(2631+rand(170),rand(H),7+rand(24),3,choose(['#aae8d8','#369ab3','#79d9d3']),2)
 for(let y of bridges){
  for(let x=2600;x<2860;x+=20)rect(x,y-60,20,120,'#d99853',2,'#915733')
  for(let Y of [y-61,y+61]){
   rect(2595,Y-5,270,10,'#ae673c',3,ink)
   for(let x=2600;x<=2860;x+=52)rect(x-7,Y-16,14,24,'#ffc170',3,ink)
  }
 }
 for(let [x,y,r,b] of lawns){
  rect(x,y,r-x,b-y,'#6eac54',25)
  for(let Y=y+26;Y<=b;Y+=43)for(let X=x+28;X<r-15;X+=53)tree(X,Y,x>2800?3:y<1000?1:rand(3))
 }
 for(let x=10;x<W;x+=52)if(x<2600||x>2850){tree(x,55,rand(4));tree(x,H+15,rand(4))}
 for(let y=120;y<H;y+=52){tree(5,y,rand(4));tree(W-5,y,rand(4))}
 for(let [x,y] of [[1465,1570],[3280,1145]]){
  oval(x,y,74,61,'#9a805d',ink);oval(x,y-5,71,56,'#ffecbe',ink);oval(x,y-6,62,47,'#57bcc3')
  oval(x,y-6,37,19,'#b3f8e9');rect(x-10,y-64,20,60,cream,4,ink);oval(x,y-63,33,13,cream,ink);oval(x,y-68,24,8,'#5dbac9')
 }
 for(let x of [2860,3370,3550])for(let y of [170,1720,2350]){
  if(x===2860&&y===2350)continue
  for(let j=0;j<5;j++){
   rect(x,y+j*18,154,14,'#c99057',5)
   for(let k=0;k<10;k++)flower(x+k*15+5,y+j*18+3,['#ff7262','#fff8ca','#ffc144'][j%3])
  }
 }
 for(let h of blocks){
  house(h)
  const [x,y,w,hgt,type]=h,Y=y-hgt+18
  if(type==='seven'||type==='family'){
   const seven=type==='seven',left=x-w/2,top=y-hgt
   const tint=seven?'#087c5a':'#166dbe'
   rect(left-7,top-2,w+14,73,'#fffbdd',8,ink)
   rect(left-7,top+7,w+14,10,seven?'#f28d21':'#36ae63')
   rect(left-7,top+49,w+14,12,tint)
   if(seven)rect(left-7,top+20,w+14,5,'#ce4424')
   c.save();c.textAlign='center';c.font='900 21px sans-serif';c.fillStyle=tint
   c.fillText(seven?'7-ELEVEN':'全家便利商店',x,top+45);c.restore()
   for(let dir of [-1,1]){
    let X=x+dir*68
    rect(X-30,y-81,60,53,'#83c9c5',3,ink)
    for(let row of [0,1]){
     for(let j=0;j<5;j++)rect(X-25+10*j,y-73+row*20,8,14,['#ffe393','#e86b49','#f9f4d6','#6fab8a','#ffae59'][(j+row)%5],2)
     rect(X-27,y-59+row*20,54,3,cream)
    }
    line(X-26,y-39,X-4,y-77,'#ffffff77',5)
   }
   rect(x-26,y-86,52,64,'#295057',3,ink)
   for(let j of [-23,2])rect(x+j,y-82,21,56,'#b9ebe2',2)
  }
  if(type==='grill'){
   c.save()
   rect(x-w/2+8,y-113,w-16,41,'#a42d1e',5,ink)
   c.textAlign='center';c.font='bold 21px sans-serif';c.fillStyle='#ffe492'
   c.fillText('炭 火 現 烤',x,y-84)
   for(let side of [-1,1]){
    const X=x+side*98
    oval(X,y-63,16,24,'#dc4b24',ink)
    for(let m=-1;m<=1;m++)line(X-13,y-63+m*9,X+13,y-63+m*9,'#ffb146',3)
    oval(X,y-16,13,13,'#452d23',ink);oval(X,y-16,6,6,'#b99e81')
   }
   rect(x-87,y-76,174,49,'#4a3130',4,ink)
   for(let j=-78;j<=78;j+=9)line(x+j,y-73,x+j,y-31,'#c58e6d',2)
   for(let j=-66;j<=66;j+=22){
    const X=x+j
    line(X,y-65,X,y-20,'#ffd486',4)
    rect(X-9,y-73,18,39,'#9c2c13',9,ink)
    rect(X-6,y-70,8,30,'#ee6c39',4)
    for(let k=0;k<3;k++)line(X-5,y-60+k*9,X+5,y-65+k*9,'#72241a',2)
   }
   c.restore()
  }
  if(type==='casino'){
   rect(x-26,Y-16,52,52,cream,9,ink)
   for(let [u,v] of [[0,0],[-14,-14],[14,14],[14,-14],[-14,14]])oval(x+u,Y+10+v,5,5,'#bc383f')
  }
  if(type==='pens'||type==='pets'){
   for(let k=0;k<10;k++)rect(x-w/2+k*w/10,Y+48,w/10,19,k%2?cream:(type==='pens'?'#42a5ab':'#f19b59'),6,ink)
   rect(x-42,Y-28,84,60,cream,15,ink)
   if(type==='pens'){
    for(let j=0;j<3;j++){
     const X=x-17+j*17
     rect(X-6,Y-11,12,33,['#e5624a','#ffc844','#53ad88'][j],2,ink)
     line(X-5,Y-11,X,Y-21,ink,3);line(X+5,Y-11,X,Y-21,ink,3)
    }
   }else{
    oval(x,Y+11,17,12,'#a55437')
    for(let j of [-22,-8,8,22])oval(x+j,Y-13+Math.abs(j)*.36,6,8,'#a55437')
   }
  }
  if(type==='toys'){
   for(let k=0;k<10;k++)rect(x-w/2+k*w/10,Y+44,w/10,18,k%2?'#ffd249':'#fff1ce',6,ink)
   for(let X of [x-23,x+23])oval(X,Y-15,12,12,'#d68844',ink)
   oval(x,Y,28,24,'#f2b564',ink)
   for(let X of [x-11,x+11])oval(X,Y-3,3,4,ink)
   oval(x,Y+8,12,8,cream);oval(x,Y+5,5,4,ink)
  }
  if(type==='diner'){
   for(let j=0;j<10;j++)rect(x-w/2+j*w/10,Y+36,w/10,24,j%2?cream:'#db4c34',5,ink)
   oval(x,Y,34,16,cream,ink);oval(x,Y,24,11,'#f8b44b')
   for(let j=-12;j<=12;j+=12)line(x+j,Y-12,x+j+4,Y-29,cream,4)
  }
  if(type==='books'){
   for(let j=-1;j<2;j+=2)rect(x+j*18-18,Y-18,36,36,cream,5,ink)
   for(let k=0;k<3;k++)for(let j of [-32,6])line(x+j,Y-8+k*8,x+j+25,Y-8+k*8,'#986b44')
  }
  if(type==='ticker'){
   rect(x-42,Y-10,84,39,'#253c4a',5,ink)
   for(let j=0;j<6;j++){let high=[8,18,12,23,14,28][j];rect(x-34+j*12,Y+22-high,8,high,j%2?'#ffd55e':'#9ddfb8')}
  }
 }
 for(let [x,y] of lamps){
  rect(x-3,y-63,6,65,ink);rect(x-10,y-72,20,24,'#ffdf77',4,ink);rect(x-14,y-76,28,6,jade,2,ink)
  bed(x+18,y-14,58)
 }
 const thumb=document.createElement('canvas')
 thumb.width=960;thumb.height=640
 thumb.getContext('2d').drawImage(c.canvas,0,0,960,640)
 document.documentElement.style.setProperty('--map','url('+thumb.toDataURL()+')')
}
