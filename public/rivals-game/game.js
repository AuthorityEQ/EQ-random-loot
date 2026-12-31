'use strict';
const art={"fangs":"./fangs.webp","pivot":"./pivot.webp","turn":"./turn.webp","rake":"./rake.webp","hall":"./trophy-hall.webp","medals":"./awards.webp","emblems":"./emblems.webp","armor":"./plate-armor.webp","kings":"./plate-kings.webp","heads":"./heads.webp","pangaea":"./pangaea.webp","bog":"./bog.webp","0":"./0.webp","1":"./1.webp","counters":"./counters.png","arena":"./arena.webp","cinder":"./cinder.webp","face6":"./face6.webp","face8":"./face8.webp","foes":"./foes.webp","ice":"./ice.webp","icons":"./icons.webp","oak":"./oak.webp","pack":"./pack.webp","pack2":"./pack2.webp","ring":"./ring.webp","summit":"./summit.webp","tusk":"./tusk.webp"};

const cells=[[[20,79,200,172,1402,1122,[]],[273,77,226,171,1402,1122,[]],[522,67,258,184,1402,1122,[]],[798,61,282,188,1402,1122,[]],[1083,23,302,231,1402,1122,[]]],[[18,373,209,145,1402,1122,[]],[239,351,258,168,1402,1122,[[0,0],[258,0],[258,79],[251,80],[251,90],[258,91],[258,168],[0,168]]],[491,331,290,194,1402,1122,[[0,0],[290,0],[290,91],[278,92],[278,105],[290,106],[290,194],[0,194],[0,77],[6,76],[6,51],[0,50]]],[770,321,302,208,1402,1122,[[0,0],[302,0],[302,96],[285,97],[285,164],[302,165],[302,208],[0,208],[0,87],[11,86],[11,48],[0,47]]],[1056,297,335,233,1402,1122,[[0,0],[335,0],[335,233],[0,233],[0,106],[16,105],[16,64],[0,63]]]],[[18,652,187,137,1402,1122,[]],[238,631,223,158,1402,1122,[]],[481,602,268,193,1402,1122,[[0,0],[268,0],[268,116],[255,117],[255,138],[268,139],[268,193],[0,193]]],[737,584,302,219,1402,1122,[[0,0],[302,0],[302,134],[285,135],[285,158],[302,159],[302,219],[0,219],[0,117],[12,116],[12,34],[0,33]]],[1023,552,375,252,1402,1122,[[0,0],[375,0],[375,252],[0,252],[0,155],[16,154],[16,49],[0,48]]]],[[28,940,182,126,1402,1122,[]],[244,926,223,144,1402,1122,[]],[493,900,253,179,1402,1122,[]],[771,881,273,202,1402,1122,[]],[1057,850,326,239,1402,1122,[]]],[[33,119,158,110,1254,1254,[]],[240,97,186,129,1254,1254,[]],[454,73,234,153,1254,1254,[]],[697,44,262,182,1254,1254,[[0,0],[262,0],[262,106],[250,107],[250,135],[262,136],[262,182],[0,182]]],[948,16,306,210,1254,1254,[[0,0],[306,0],[306,210],[0,210],[0,131],[11,130],[11,70],[0,69]]]],[[45,391,136,88,1254,1254,[]],[248,352,160,129,1254,1254,[]],[466,321,204,162,1254,1254,[]],[704,291,224,197,1254,1254,[]],[949,251,280,239,1254,1254,[]]],[[23,616,164,113,1254,1254,[]],[220,599,200,131,1254,1254,[]],[438,578,235,163,1254,1254,[]],[679,548,260,192,1254,1254,[]],[935,514,315,244,1254,1254,[[0,0],[315,0],[315,244],[0,244],[0,113],[4,112],[4,100],[0,99]]]],[[24,848,156,89,1254,1254,[]],[223,840,199,96,1254,1254,[]],[432,832,244,105,1254,1254,[]],[681,809,263,129,1254,1254,[[0,0],[263,0],[263,79],[261,80],[261,88],[263,89],[263,129],[0,129]]],[943,767,307,171,1254,1254,[]]],[[35,1117,141,92,1254,1254,[]],[222,1096,180,113,1254,1254,[]],[427,1067,226,147,1254,1254,[]],[664,1025,262,191,1254,1254,[]],[927,960,319,264,1254,1254,[]]]];
// Keep the two original sheets for matches started before Prehistoric.
const classicCells=cells.slice(),newHeads=[8,3,9,10,11],wildCards=[beasts[3].slice(),beasts[8].slice()];
const newPlates={};
function atlasRow(id,key,W,H,boxes){
 newPlates[id]=boxes.map(([x,y,r,b,outline=[]])=>[x,y,r-x,b-y,W,H,outline,key])
}
atlasRow(8,'armor',1983,793,[[21,216,254,360],[304,149,600,359],[602,115,994,359],[1003,60,1431,359,[[0,0],[385,0],[428,145],[428,299],[0,299]]],[1406,0,1983,359,[[0,0],[577,0],[577,359],[60,359],[25,199],[0,150]]]]);
atlasRow(3,'armor',1983,793,[[20,593,226,751],[268,540,584,748],[586,500,963,770],[978,443,1433,779],[1435,362,1983,789]]);
atlasRow(9,'kings',1619,971,[[34,155,247,299],[252,111,534,300],[534,76,870,298],[870,52,1218,299,[[0,0],[348,0],[348,94],[328,94],[328,247],[0,247]]],[1197,4,1618,295,[[0,162],[26,114],[26,0],[421,0],[421,291],[0,291]]]]);
atlasRow(10,'kings',1619,971,[[38,401,237,554],[249,364,525,556],[523,345,855,556],[849,316,1203,559],[1204,291,1619,560]]);
atlasRow(11,'kings',1619,971,[[10,733,240,932,[[0,0],[230,0],[230,91],[205,91],[205,199],[0,199]]],[224,675,535,932,[[0,143],[28,122],[28,0],[311,0],[311,124],[259,194],[259,257],[0,257]]],[496,623,859,939,[[0,193],[46,171],[46,0],[363,0],[363,176],[307,230],[307,316],[0,316]]],[810,586,1209,940,[[0,241],[56,215],[56,0],[399,0],[399,211],[348,260],[348,354],[0,354]]],[1159,560,1617,941,[[0,257],[56,208],[56,0],[458,0],[458,381],[0,381]]]]);
const swampForms=[[0,199,834,607,1921,819,[],'bog'],[854,0,1067,819,1921,819,[],'bog']];
let classicArt=false;
function bodyCell(id,n){
 if(!classicArt&&id===3&&n>=3&&journalStyle('swamp'))return swampForms[n-3];
 return ((!classicArt&&newPlates[id])||classicCells[id])[n]
}
const $=id=>document.getElementById(id), world=$('world'),camp=$('camp'),arena=$('arena'),overlay=$('overlay'),hud=$('hud'),panel=$('panel'),shade=$('shade');
function fit(){world.style.setProperty('--zoom',Math.min(innerWidth/1440,innerHeight/810))}
onresize=fit;fit();
const images={};
for(let key in art){
 // Reuse one short URL for every copy of the same sprite sheet.
 const src=art[key];
 let img=new Image();images[key]=img;img.src=src;
 world.style.setProperty('--'+key,'url("'+src+'")')
}

function toast(text){$('notice').textContent=text;$('notice').className='show';clearTimeout(timeout);timeout=setTimeout(()=>$('notice').className='',2100)}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

const sym=(d,w=24)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const book=sym('M3 4Q7 2 12 5Q16 2 21 4V20Q16 18 12 21Q7 18 3 20ZM12 5V21');
const roll=sym('M4 9a8 8 0 0115-2l1 2m0-6v6h-6M20 15a8 8 0 01-15 2l-1-2m0 6v-6h6');
const swords=sym('M3 3L7 4 19 16 16 19 4 7ZM14 20L20 14M18 18L21 21M3 21L9 15M4 14L10 20M15 9L20 4M17 4L21 3 20 7',30);
function face(id,n=0,cl='portrait'){
 if(!classicArt&&newHeads.includes(id))return `<i class="face ${cl}" style="background-image:var(--heads);background-size:506% 506%;background-position:${.7+24.65*n}% ${.85+24.5*newHeads.indexOf(id)}%"></i>`;
 let alt=id===6||id===8,k=alt?'face'+id:Math.floor(id/4),x=alt?[0,1,4,7,11][n]%4:n,y=alt?Math.floor([0,1,4,7,11][n]/4):id%4;
 return `<i class="face ${cl}" style="background-image:var(--${k});background-size:${alt?'400% 300%':'500% 400%'};background-position:${100*x/(alt?3:4)}% ${100*y/(alt?2:3)}%"></i>`
}
const icon=(i,cl='')=>isRare(i)?rareIcon(i,cl):i>=16?counterIcon(i,cl):`<i class="icon ${cl}" style="background-image:var(--icons);background-size:400% 400%;background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`;
// Each sheet is mapped in 500 reference units. Clip adjacent tails at cell edges.
const xbounds=[
 [2,92,181,281,388,500],[2,82,176,278,376,500],[2,80,169,265,366,500],[3,80,170,269,375,500],
 [8,85,177,274,381,500],[9,85,174,274,374,500],[5,82,171,271,373,500],[5,82,171,270,376,500],[6,80,165,262,372,500]
],ybounds=[[3,87],[88,188],[189,290],[291,389],[0,92],[94,197],[199,299],[301,376],[377,493]];
function rect(id,n=0,foe=false){
 if(!foe){const [x,y,w,h,W,H,,sheet]=bodyCell(id,n);return [sheet||(id<4?'pack':'pack2'),x/W,y/H,w/W,h/H]} let xs=xbounds[id],ys=ybounds[id];
 if(foe){
  let row=Math.floor(id/4);xs=row===3?[0,125,250,371,500]:[0,125,250,375,500];n=id%4;ys=[[5,108],[109,230],[243,363],[371,496]][row];
 }
 let k=foe?'foes':id<4?'pack':'pack2',h=k==='pack'?400:500;
 return [k,xs[n]/500,ys[0]/h,(xs[n+1]-xs[n])/500,(ys[1]-ys[0])/h]
}
function sprite(id,n,width,foe=false,cl=''){
 const ratio=foe?1:bodyCell(id,n)[5]/bodyCell(id,n)[4];
 return sheetSprite(rect(id,n,foe),width,ratio,cl,foe?'':spriteClip(id,n))
}
function sheetSprite([k,x,y,w,h],width,ratio,cl='',clip=''){
 // A full-height cell (e.g. Swamp king Mythic) has no vertical offset.
 const pos=(start,size)=>size===1?0:100*start/(1-size);
 return `<i class="sprite ${cl}" style="${clip}width:${width}px;height:${width*h/w*ratio}px;background-image:var(--${k});background-size:${100/w}% ${100/h}%;background-position:${pos(x,w)}% ${pos(y,h)}%"></i>`
}
const newGameButton='<button class="pill dark" id="reset" onclick="resetPrompt()">New Game</button>';

function badges(h){
 const ids=elementsOf(h);
 return '<span class="elements">'+seq(Math.max(2,ids.length),i=>ids[i]===undefined?'<i class="socket" title="Free element slot"></i>':'<span title="'+cards[ids[i]][0]+'">'+icon(ids[i])+'</span>')+'</span>';
}

let panelReturn=null;
function closePanel(){if(panelReturn)panelReturn();else hide()}
function modal(html,canClose=true,back=null){
 stopPreview();
 panelReturn=back;
 shade.hidden=false;panel.innerHTML=(canClose?'<button class="pill round close" aria-label="Close" onclick="closePanel()">×</button>':'')+html;panel.scrollTop=0;
 world.querySelectorAll('#camp,#hud,#arena').forEach(e=>e.inert=true);
}
function hide(){stopPreview();bossForecast=null;panelReturn=null;shade.hidden=true;world.querySelectorAll('#camp,#hud,#arena').forEach(e=>e.inert=false)}
shade.onclick=e=>{if(e.target===shade&&panel.querySelector('.close'))closePanel()};

function statLine(a){return `<div class="small gold statLine">${a.hp} HP · ${Math.round(a.atk)} ATK · ${a.delay.toFixed(2)}s per hit</div>`}

function pickPreview(k){
 if(s.phase==='relic'){
  modal(`${icon(relics[k][2])}<h2>${relics[k][0]}</h2><p>${relics[k][1]}</p><button id="take" class="play" onclick="claimRelic(${k})">Take relic</button>`);return
 }
 let data=cards[k];
 modal(`${icon(k)}<h2>${data[0]}</h2><p>${skillOffer(k).text}</p>
 <div class="tag band">Pick a recipient to lock in this ${k<8?'element':isRare(k)?'rare mutation':k>=16?'counter':'mutation'}</div>
 <div class="row">${s.team.map((h,j)=>{
 let prev=packInfo(s,h),a=fits(h,k,s)?packInfo(s,h,k):prev;
 let bonus=packBonus(s.team.map((u,n)=>j===n?{...u,mods:[...u.mods,k]}:u));
 return `<button class="packCard" ${fits(h,k,s)?'':'disabled'} onclick="applyPick(${k},${j})">
 ${face(h.id,a.stage)}<h3>${a.name}</h3>${badges(h)}
 ${fits(h,k,s)?stackChange(k,prev.stacks[k]):""}<div class="changes">${[['HP',prev.hp,a.hp],['ATK',prev.atk,a.atk],['Per hit',prev.delay.toFixed(2)+'s',a.delay.toFixed(2)+'s']].map(([key,before,after])=>
 `<div><span>${key}</span><span>${before}</span>${before===after?'':'<span>→</span><b>'+after+'</b>'}</div>`).join('')}</div>
 <span style="color:${a.color}">${a.form} · ${stages[a.stage]}</span>
 <b class="gold small">${blocked(s,h,k)||(a.stage>prev.stage?'✦ Evolve now':a.stage===4?'Mythic upgrade':progressLabel(h.mods.length+1))}</b>
 ${a.active.filter(c=>!prev.active.includes(c)).map(c=>'<span class="small">'+c[2]+' · '+c[3]+'</span>').join('')}
 ${k===11&&fits(h,k,s)?'<span class="small" style="color:#e6baff">'+spiritLabel(a)+'</span>':isRare(k)?'<div class="rareHelp">'+rareHint(k,h)+'</div>':recipientNote(newPartners(k,j))}
 ${fits(h,k,s)&&bonus>packBonus(s.team)?'<span class="small">Pack bonus → +'+bonus+'%</span>':''}</button>`
 }).join('')}</div>
 <p class="tip">${isRare(k)?'Each rare is unique within your pack. Both rares can go on one animal.':k<8?'Two elements per animal · '+fusions.filter(f=>f[0]===k||f[1]===k).map(f=>cards[f[0]===k?f[1]:f[0]][0]+' → '+f[2]).join(' · '):'Max '+cap(k)+' per animal'+(k===8?' · A second copy increases the base hit to 126% ATK. The HP bonus keeps its cap.':'')}</p>${k===13?'<div class="linkTip">Only direct hits count. Shields, splash, poison and reflected hits do not trigger Briar Shell. Enemy defenses still apply.</div>':tipFor(k)}`)
 fieldHints(k);
 bindChoiceTips();
}
const playGlyph='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M4 2L16 9 4 16Z"/></svg>';
const pauseGlyph=sym('M8 5V19M16 5V19',20);

let preview=null;
function stopPreview(){
 if(!preview)return;
 preview.dispose?.();
 cancelAnimationFrame(preview.frame);sfx.fade('preview');
 preview=null;
}
function exampleField(day,label,note){
 return `<div class="exampleField" style="${arenaStyle(day)}">
 <canvas id="example" width="1440" height="528" role="img" aria-label="${label}"></canvas>
 <div class="cue" id="cue"></div>
 <div class="transport">
 <button id="slowDemo" aria-pressed="false" title="Half speed">½×</button>
 <button id="toggleDemo"></button>
 <button id="rewindDemo" title="Replay from start" aria-label="Replay from start">${sym('M3 10a9 9 0 119 11 9 9 0 01-7-3M3 4v6h6',20)}</button>
 </div>
 <div class="exampleNote">${note}</div>
 <div id="demoTime"></div>
 </div>`
}

function playDemo(scene,drawFrame,paused,rate){
 const g=$('example').getContext('2d');
 g.scale(1.5,1.5);

 const demo=preview={paused,frame:0,rate,elapsed:paused?scene.start+.05:0};
 const toggle=$('toggleDemo'),slow=$('slowDemo'),cue=$('cue'),bar=$('demoTime');
 let prev=performance.now();
 function draw(){
  const time=demo.elapsed%scene.duration;
  if(!demo.paused&&demo.previous!=null&&demo.elapsed<scene.duration)sfx.demo(scene,demo.previous<=time?demo.previous:-1,time);
  demo.previous=time;
  const status=drawFrame(g,scene,time);
  if(cue.textContent!==status)cue.textContent=status;
  bar.style.transform='scaleX('+time/scene.duration+')';
 }
 function tick(now){
  if(demo!==preview||demo.paused)return;
  demo.elapsed+=Math.max(0,Math.min(.1,(now-prev)/1000))*demo.rate;prev=now;
  draw();demo.frame=requestAnimationFrame(tick)
 }
 function setPaused(value){
  cancelAnimationFrame(demo.frame);
  demo.paused=value;if(value)sfx.fade('preview');
  toggle.title=value?'Play preview':'Pause preview';toggle.setAttribute('aria-label',toggle.title);
  toggle.innerHTML=value?playGlyph:pauseGlyph;
  prev=performance.now();draw();
  if(!value)demo.frame=requestAnimationFrame(tick)
 }
 toggle.onclick=()=>setPaused(!demo.paused);
 slow.setAttribute('aria-pressed',rate===.5);
 slow.onclick=()=>{demo.rate=demo.rate===1?.5:1;slow.setAttribute('aria-pressed',demo.rate===.5)};
 $('rewindDemo').onclick=()=>{demo.elapsed=0;sfx.fade('preview');setPaused(false)};
 setPaused(paused);
 // Redraw a paused preview if it was opened before its sprite sheet decoded.
 const loading=['foes','pack','pack2','armor','kings'].filter(k=>!images[k].complete);
 if(loading.length)Promise.allSettled(loading.map(k=>images[k].decode())).then(()=>{if(demo===preview)draw()});
 toggle.focus({preventScroll:true});
}


// Horizontal distances stay on the same scale for all 16 enemies. The outer
// marker is the edge of the target's hitbox, as in Fight.move().
const demoScale=1.82, groundY=227;

const unit=v=>clamp(v,0,1);
const mix=(x,y,t)=>x+(y-x)*t;
function oval(g,x,y,w,h,fill,stroke,lw=2){
 g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
}
function beam(g,x,y,X,Y,color,w){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.stroke();
}
function glow(g,x,y,r,c){
 const gradient=g.createRadialGradient(x,y,0,x,y,r);
 gradient.addColorStop(0,'#fffde6');gradient.addColorStop(.24,c);gradient.addColorStop(1,c+'00');
 oval(g,x,y,r,r,gradient);
}
function callout(g,text,x,y,tint,size=21){
 g.save();g.font='900 '+size+'px Trebuchet MS, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.strokeStyle='#201411';g.lineWidth=4;
 g.strokeText(text,x,y);g.fillStyle=tint;g.fillText(text,x,y);g.restore()
}
function paintUnit(g,u,foe,x,y,w,t,lean=0,hit=0,pose){
 const [k,sx,sy,sw,sh]=rect(u.id,u.stage,foe),img=images[k];
 if(!img.naturalWidth)return;
 const fly=foe?[2,7,15].includes(u.id):u.id===6;
 const h=Math.min(w*1.04,w*sh*img.height/(sw*img.width));
 const bounce=fly?19+7*Math.sin(t*6+u.id):2.5*Math.sin(t*4+u.id);
 const tint=foe?(u.ward?'#d990ff':'#ffa358'):'#86ffba';
 g.save();
 oval(g,x,y,w*.46,w*.105,'#0a160d89',tint,2.5);
 g.translate(x,y-bounce);g.rotate(lean);
 g.shadowColor=hit>0?'#fff5c0':'#211b0cd9';g.shadowBlur=hit>0?19:6;g.shadowOffsetY=3;
 if(pose)strikes.draw(g,u.id,u.stage,w,pose);
 else{
  if(!foe)clipAnimal(u,w,h,g);
  g.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,-w/2,-h,w,h);
 }
 g.restore()
}
function reachGuide(g,x,r,time,flash){
 const y=groundY,left=x-r;
 g.save();
 const tone=g.createLinearGradient(x,y,left,y);
 tone.addColorStop(0,'#ff550017');tone.addColorStop(.8,'#ff940059');tone.addColorStop(1,'#ffd6549c');
 const end=Math.min(41,r*.25);
 g.beginPath();g.roundRect(left,y-8,r,16,8);g.fillStyle=tone;g.fill();
 g.setLineDash([8,9]);g.lineDashOffset=time*20;
 beam(g,x,y,left,y,'#fff2bb',2);
 g.setLineDash([]);
 g.shadowColor='#ffab39';g.shadowBlur=9+flash*8;
 g.beginPath();g.moveTo(left+13,y-end);g.quadraticCurveTo(left-13,y,left+13,y+end);g.strokeStyle='#fff2b2';g.lineWidth=3;g.stroke();
 oval(g,left,y,4,4,'#fff5c6');
 g.restore()
}
function dimension(g,x,r,range){
 const y=281,l=x-r,c=x-r/2;
 g.save();
 g.setLineDash([4,4]);
 for(const k of [x,l])beam(g,k,groundY+13,k,y,'#fff0b4d9',2);
 g.setLineDash([]);
 beam(g,l,y,x,y,'#633816',5);beam(g,l,y,x,y,'#ffd879',2.5);
 for(const k of [x,l]){
  g.save();g.translate(k,y);g.rotate(Math.PI/4);g.fillStyle='#ffe49c';g.fillRect(-5,-5,10,10);g.restore()
 }
 const below=r<145,CY=below?y+16:y;
 g.beginPath();g.roundRect(c-57,CY-15,114,30,15);g.fillStyle='#251f17f5';g.fill();
 g.strokeStyle='#ffda83';g.lineWidth=1.5;g.stroke();
 g.font='bold 17px Trebuchet MS, sans-serif';g.fillStyle='#ffe59a';g.textAlign='center';g.textBaseline='middle';g.fillText('Range '+range,c,CY+1);
 g.restore()
}
function sparks(g,x,y,p,color,count=16){
 if(p<0||p>1)return;
 g.save();g.globalAlpha*=1-p;
 for(let i=0;i<count;i++){
  const angle=i*2.399,dist=(14+64*((i*73)%23)/23)*(1-(1-p)**3);
  const dx=dist*Math.cos(angle),dy=dist*Math.sin(angle);
  beam(g,x+dx*.64,y+dy*.64+p*p*22,x+dx,y+dy+p*p*22,i%2?color:'#fff4ba',2.7*(1-p)+.7)
 }
 glow(g,x,y,42-p*35,color);g.restore()
}
function bolt(g,x,y,X,Y,progress,color,id){
 if(progress<0||progress>1)return;
 const arc=id===9?79:id===5?49:id===15?31:10;
 const pt=t=>[mix(x,X,t),mix(y,Y,t)-Math.sin(t*Math.PI)*arc];
 g.save();g.lineCap='round';
 for(let i=16;i>0;i--){
  const f=1-i/17,t=Math.max(0,progress-.024*i);
  const [px,py]=pt(t),[qx,qy]=pt(Math.min(progress,t+.024));
  g.globalAlpha=f*.82;
  beam(g,px,py,qx,qy,color,(id===2?9:19)*f);
  if(i%2)oval(g,px,py+Math.sin(i*19+progress*29)*14,4*f,4*f,'#fff7ae');
  beam(g,px,py,qx,qy,'#ffffd4',f*5)
 }
 g.globalAlpha=1;
 const [px,py]=pt(progress);
 glow(g,px,py,id===2?17:29,color);
 if(id===2){
  g.beginPath();g.moveTo(px-18,py);g.lineTo(px+8,py-5);g.lineTo(px+8,py+5);g.fillStyle='#fff8c2';g.fill()
 }else oval(g,px,py,10,10,color,'#fff5ca');
 g.restore()
}
function swipe(g,x,y,t,color){
 if(t<0||t>.38)return;
 const p=t/.38;
 g.save();g.globalAlpha=Math.sin(p*Math.PI);
 g.lineCap='round';g.shadowColor=color;g.shadowBlur=13;
 for(let i=0;i<3;i++){
  const X=x+i*14;
  g.beginPath();g.moveTo(X+30,y-52);g.quadraticCurveTo(X-22,y-16,X-36,y+38);
  g.strokeStyle=color;g.lineWidth=8;g.stroke();g.strokeStyle='#fff3cf';g.lineWidth=3;g.stroke()
 }
 g.restore()
}
function meleeImpact(g,a,hit,x,y,tx,ty,t,color){
 if(t<0||t>.38)return;
 const p=t/.38;
 if(a.id===13){
  // Old Oak strikes up from the ground at its unusually long melee reach.
  g.save();g.globalAlpha=Math.sin(p*Math.PI);
  for(let i=0;i<8;i++){
   const X=mix(x,tx,i/7),h=Math.max(0,Math.sin((p-i*.048)*Math.PI))*(i*8+20);
   g.beginPath();g.moveTo(X-14,y);g.lineTo(X-15,y-h);g.lineTo(X+14,y);
   g.fillStyle='#854319';g.fill();g.strokeStyle='#ceff77';g.lineWidth=2;g.stroke()
  }
  g.restore()
 }else if(hit===1&&(a.id===0||a.id===11)){
  g.save();g.globalAlpha=Math.sin(p*Math.PI);
  for(let i=0;i<7;i++){
   const k=x+102-i*7-110*p;
   beam(g,k,ty+11*i-37,k+84,ty+11*i-37,i%2?'#fff9c5':'#ffa34c',2.8)
  }
  g.restore()
 }else if(a.id===6){
  g.save();g.globalAlpha=Math.sin(p*Math.PI);
  g.beginPath();g.moveTo(x+31,y-78);g.quadraticCurveTo(x-17,y-184,tx+18,ty);
  g.lineWidth=6;g.strokeStyle=color;g.stroke();g.lineWidth=2;g.strokeStyle='#ffffec';g.stroke();g.restore()
 }else swipe(g,tx+14,ty,t,color)
}

// The tryout uses a scripted skirmish so even a one-time or chance effect
// is visible. The damage, heals and status changes run through Fight.
const innateNames=['Pack howl','Stealth & Finisher','Charge','Sticky tongue','Stomp','Constrict','Feather volley','Life steal','Spiked armor','Bone Crush','Pounce','Canopy'];
function setRosterArt(classic){
 if(classicArt===classic)return;
 classicArt=classic;
 beasts[3]=classic?['Giant Spider','Web caster',wildCards[0][2].replace('Tongue','Web'),...wildCards[0].slice(3)]:wildCards[0];
 beasts[8]=classic?['Snap Turtle',...wildCards[1].slice(1)]:wildCards[1];
 innateNames[3]=classic?'Web volley':'Sticky tongue';innateNames[8]=classic?'Shell guard':'Spiked armor';
 fusions[7][3]='Every third attack hatches a venomous '+(classic?'spiderling':'froglet')+'.'
}
function tryoutNote(id,mod){
 const tips=[
  'Flames spread out from the target.', 'Ice slows the main target.', 'Lightning arcs to two more enemies.',
  'Green numbers on the boar show poison ticks.', 'The wounded ally receives the heal.', 'The baby starts with extra HP and takes smaller hits.',
  'Hit 2 is a scripted crit. The violet glow grows with crit chance.', 'The gold bars show starting shields.', 'Watch for a second slash on even hits.',
  'The baby starts wounded to show the stronger heal.', 'Faster movement and attacks are included in the stats.', 'The four spirits use basic attacks only.',
  'Pink stars hit every visible enemy on each basic hit.', 'The Hornet takes damage when it attacks.', 'Second sting is lethal. Revive shown in slow motion.', 'The third strike echoes to both nearby enemies.'
 ];
 return 'Sample fight · '+tips[mod]+(id===6?' The first sting is a scripted dodge.':'')
}
function spiritLabel(a){
 const copy=spiritStats(a);
 return spiritPack.count+' spirits · '+Number(copy.hp.toFixed(2))+' HP · '+Number(copy.atk.toFixed(2))+' ATK each'
}
function join(i){
 if(match.screen!=='pick'||!Number.isInteger(i)||i<0||i>=s.options.length)return;
 if(s.phase==='recruit'){
  if(match.mode==='online')return net.action('species',s.options[i].id);
  if(chooseSpecies(s,s.options[i].id))render()
 }else if(s.phase==='starterAbility')lockIn([s.pendingSpecies,s.options[i]])
}
function rerollButton(label){
 const next=match.day+(match.day%2);
 const tip=next<FINAL?`+1 after Day ${next}`:'Final round';
 return `<button class="pill splitRoll" id="reroll" onclick="swap()" ${s.tokens?'':'disabled'}>${roll}<span>Reroll ${label} · ${s.tokens} left<small>${tip}</small></span></button>`
}
function recruitOffer(i){
 const skill=s.phase==='starterAbility',id=skill?s.pendingSpecies:s.options[i].id;
 const mod=skill?s.options[i]:null;
 return {id,mod,a:info({id,mods:skill?[mod]:[]},s.relics)}
}
// Day 1 has a single main animal per side. Show players when an innate
// needs more bodies without changing the offer or scoring their build.
function openerTip(id){
 if(classicArt)return '';
 const tip=({1:'No stealth solo',3:'Fragile solo',5:'Strong solo',6:'Fragile solo',8:'Strong solo',10:'No stealth solo'})[id];
 return tip?'<span class="openerTip">'+tip+'</span>':''
}
// The selected baby stays separate from the previous pack until lock-in.
function recruitRecipient(id){
 const [name,role,innate]=beasts[id];
 return `<aside class="recruitRecipient" aria-label="New companion">
  ${scenery(habitats[id])}
  <div class="tag">New companion</div>
  <div class="recruitMedallion">${face(id)}<span aria-hidden="true">${fieldIcon('tick',24)}</span></div>
  <h2>${name}</h2><div class="recruitRole">${role}</div>
  <div class="innate"><span>${innateNames[id]}</span>${innate}</div>
 </aside>`
}
function draftRecruit(){
 const d=match.day,skill=s.phase==='starterAbility',who=s.pendingSpecies;
 const title=skill?`Choose ${beasts[who][0]}’s first ability`:d===1?'Choose your starter':d===2?'Choose your second companion':'Complete your pack';
 const turn=match.mode==='local'?playerName(match.turn)+' · ':'';
 const choice=(_,i)=>{
  const {id,mod,a}=recruitOffer(i);
  const name=skill?cards[mod][0]:a.name,desc=skill?cards[mod][1]:a.text;
  const role=skill?(mod<8?'Element':'Mutation'):a.role;
  const visual=skill?icon(mod):face(id,0,'');
  const links=skill?newPartners(mod,s.team.length,id):[];
  return `<div class="frame choice pet splitCard">
   <button class="splitPreview" ${skill?`data-ability="${mod}"`:`data-baby="${i}"`} onclick="recruitPreview(${i})" aria-label="Preview ${name}">
    <div class="${skill?'artBox':'portraitBox'}">${visual}<span class="tag">${role}</span>${synergyTag(links)}${d===1&&!skill?openerTip(id):''}<span class="tryBaby">${playGlyph} Preview</span></div>
    <h2 ${skill?`style="color:${cards[mod][3]}"`:''}>${name}</h2>
    ${skill?`<div class="abilityText">${desc}</div><div class="projection">With ${name}</div>${statLine(a)}`:
      `${statLine(a)}<div class="innate"><span>${innateNames[id]}</span>${desc}</div>`}
   </button>
   <button class="pill takeDraft" data-choose="${i}" onclick="join(${i})" ${skill?`aria-label="Give ${name} to ${a.name}"`:''}>${skill?'Give to '+a.name:'Choose '+name} ›</button>
  </div>`
 };
 camp.innerHTML=`<div class="draftBoard petsDraft splitBoard ${skill?'skills':'species'} ${d===1?'first':''}">
  <div class="tag">${turn}Day ${d} · ${points(d)} at stake</div>
  <div class="splitTitle"><h1>${title}</h1></div>
  <div class="steps"><b class="${skill?'done':'current'}">${skill?'✓':'1'} &nbsp;Species</b><span></span><b class="${skill?'current':''}">2 &nbsp;First ability</b></div>
  <div class="hand">${skill?recruitRecipient(who):''}${s.options.map(choice).join('')}</div>
  <div class="row draftActions">
   <button class="pill dark" onclick="guide(1)">Fusions</button>
   ${rerollButton(skill?'abilities':'species')}
   <button class="pill dark" onclick="guide(2)">Synergies</button>
  </div>
  ${d===1?`<p class="hint">${skill?'Rerolling keeps your '+beasts[who][0]+'.':'Pick a species to reveal three abilities. Both steps use the same rerolls.'} &nbsp;·&nbsp; <button class="gold" onclick="rareGuide()">Rare mutations ›</button></p>`:
  '<div class="compare">'+roster(0)+roster(1)+'</div>'}</div>`
 if(skill)fieldHints()
}
function recruitPreview(i){
 if(match.screen!=='pick'||!['recruit','starterAbility'].includes(s.phase)||s.options[i]===undefined)return;
 const {id,mod,a}=recruitOffer(i),skill=mod!==null;
 const rate=preview?.rate??1,paused=preview?.paused??matchMedia('(prefers-reduced-motion: reduce)').matches;
 const options=s.options.map((_,j)=>{
  const {id,mod}=recruitOffer(j);
  return `<button data-try="${j}" aria-pressed="${i===j}" onclick="recruitPreview(${j})">${skill?icon(mod):face(id)}
   <span>${skill?cards[mod][0]:beasts[id][0]}<small style="color:${skill?cards[mod][3]:'#95e7d2'}">${skill?mod<8?'Element':'Mutation':beasts[id][1]}</small></span></button>`
 }).join('');
 const stats=[['HP',a.hp],['ATK',a.atk],['Per hit',a.delay.toFixed(2)+'s'],['Range',a.range],['Speed',Math.round(a.speed)]];
 const note=mod===11?spiritLabel(a):skill?tryoutNote(id,mod):'Base stats · '+(id===6?'The first sting is a scripted dodge.':'Choose this species to reveal three abilities.');
 const label=a.name+' demonstrating '+innateNames[id]+(skill?' and '+cards[mod][0]:'')+' against three enemies';
 modal(`<div class="attackPreview nursery">
 <div class="babyHead">
 <div><div class="tag">${a.role} · Baby</div><h2>${a.name}</h2></div>
 <div class="enemyStats">${stats.map(([label,n])=>'<span><b>'+n+'</b>'+label+'</span>').join('')}</div>
 <button class="pill dark" id="showStages" onclick="showStages(${i})">Evolutions</button>
 </div>
 ${exampleField(s.wave,label,note)}
 <div class="talents ${skill?'':'soloTalent'}">
 <section id="trait" style="--tone:#8df0cc">${face(id)}<div><div class="abilityLabel">Innate · ${innateNames[id]}</div>${beasts[id][2]}</div></section>
 ${skill?`<section id="gift" style="--tone:${cards[mod][3]}">${icon(mod)}<div><div class="abilityLabel">Ability · ${cards[mod][0]}</div>${cards[mod][1]}</div></section>`:''}
 </div>
 ${skill?synergyNote(newPartners(mod,s.team.length,id)):''}
 <div class="babyActions">${options}<button id="join" class="play" onclick="join(${i})">${skill?'Give to '+a.name:'Choose species'}</button></div>
 </div>`);
 const scene=tryoutScene(id,mod,a);
 playDemo(scene,drawTryout,paused,rate);
}

function tryoutScene(id,mod,base){
 // Local actors, local clock, no campaign state or random draws.
 const body=(unit,x,y,hp=unit.hp)=>({...unit,x,y,hp,max:hp,shield:0,hits:0,poison:[],frozen:0,slow:0});
 const hero=body({...base,ally:true,face:1,size:animalSize(base),owner:0},0,0);
 const power=hero.atk,range=hero.range*demoScale;
 const first=hero.range+monsters[0][6]*.24;
 const front=body(enemyInfo(encounterStats(1,0),0),first,0,Math.ceil(power*13));
 const shooter=body(enemyInfo(encounterStats(1,0),2),first+(id===4?55:62),-46,Math.ceil(power*7));
 const rear=body(enemyInfo(encounterStats(1,0),4),first+(id===4?63:71),22,Math.ceil(power*6));
 const foes=[front,shooter,rear];
 const mate=body({...info(baby(id===1?2:1)),ally:true,owner:0,size:75},-70,-44);
 const hasMate=[0,1,8,10,11].includes(id)||[4,7].includes(mod);
 const spirits=mod===11?Array.from({length:spiritPack.count},(_,j)=>
  body({...spiritCopy(hero),size:hero.size*spiritPack.size},-110+j%2*40,j<2?-38:30)):[];
 const friends=[hero,...(hasMate?[mate]:[]),...spirits];
 const units=[...foes,...friends];
 const f=Object.assign(Object.create(Fight.prototype),{
  t:0,trial:false,allies:friends,enemies:foes,r:[],ranks:relics.map(()=>0),guard:id===8?1-turtleShell.guard:1,
  stats:[{damage:0,kills:0,heal:0}],kills:0,emit(){}
 });
 if(id===1){front.max=power*30;front.hp=front.max*.45}
 if(id===7||mod===9)hero.hp=Math.ceil(hero.max*.36);
 if(mod===4)mate.hp=Math.ceil(mate.max*.18);
 if(mod===7)for(const u of friends)u.shield=u.max*.12;
 const hx=Math.min(371-range*.18,755-first*demoScale);
 const points=units.map((u,i)=>{
  const x=hx+u.x*demoScale;
  if(i<3)return {x,y:[groundY,149,267][i],w:[126,87,107][i]};
  if(u===hero)return {x,y:groundY,w:id===4||id===2?158:143};
  if(u.mini){
   const j=spirits.indexOf(u);
   if(hero.range>160)return {x:46+j*71,y:111,w:56};
   return {x:hx-239+j%2*74,y:j<2?192:267,w:60}
  }
  return {x:Math.max(62,x),y:spirits.length?116:136,w:87};
 });
 const visuals=[];
 f.onVisual=(key,a,b,r)=>{
  if(!abilityFX.life[key])return false;
  visuals.push({key,a:units.indexOf(a),b:units.indexOf(b),at:f.t+(key==='Phoenix'?.7:0),radius:r*demoScale});
  return true
 };
 const record=()=>units.map(u=>({hp:u.hp,shield:u.shield}));
 const initial=record(),events=[];
 const start=id===1?1.1:.75,flight=hero.range>160?.32:.15;
 const moves=[];
 let t=start;
 const hits=(id===0||id===2)?5:4;
 for(let h=1;h<=hits;h++){
  const at=t+flight;
  moves.push({at,h,kind:'strike'});
  if(mod===3)for(const gap of [1,2])moves.push({at:at+gap,h,kind:'poison'});
  if(spirits.length)moves.push({at:at+.23,h,kind:'spirits'});
  if(h===1||h===2||h===3&&id===6)moves.push({at:at+hero.delay*.49,h,kind:'return'});
  t+=hero.delay/(id===0&&h===4?1.35:1);
 }
 let showcaseDelay=0;
 for(const move of moves.sort((a,b)=>a.at-b.at)){
  const {h,kind}=move,at=move.at+showcaseDelay;
  f.t=at;
  const before=record(),revived=hero.revived;
  const target=foes.find(u=>u.hp>0);
  if(!target)continue;
  if(kind==='strike'){
   // Showcase a single Shadow critical on the second hit.
   if(id===3){
    move.webPath=[];
    f.emit=(type,from,to)=>{if(type==='web')move.webPath.push(points[units.indexOf(to)])}
   }
   f.attack(hero,target,mod===6&&h===2?0:.99)
  }else if(kind==='return'){
   if(shooter.hp<=0)continue;
   shooter.atk=mod===14&&h===2?hero.max*2:Math.max(7,Math.round(power*.55));
   f.strike(shooter,hero,h===1?0:3)
  }else if(kind==='spirits'){
   for(const spirit of spirits){
    const victim=foes.find(u=>u.hp>0);
    if(victim)f.attack(spirit,victim,.99)
   }
  }else if(kind==='poison'){
   f.hurt(hero,front,power*.5,'#bafa57')
  }
  const after=record();
  const evade=kind==='return'&&id===6&&h===1;
  const changes=(a,b)=>b.map((u,j)=>u.hp-a[j].hp);
  if(!revived&&hero.revived){
   // Fight resolves Phoenix immediately. Hold the lethal frame in the demo
   // so the HP lost and HP restored appear as two separate numbers.
   const down=after.slice();
   down[3]={...after[3],hp:0};
   events.push({...move,at,before,after:down,changes:changes(before,down),lethal:true});
   events.push({kind:'revive',at:at+.7,h,before:down,after,changes:changes(down,after),reborn:true});
   showcaseDelay+=1.65;
  }else{
   events.push({...move,at,before,after,changes:changes(before,after),evade,kill:before[0].hp>0&&!after[0].hp});
  }
 }
 const drawOrder=[...units.slice(4).map((_,i)=>i+4),1,0,2,3];
 return {hero,id,mod,visuals,events,initial,units,points,drawOrder,hx,range,start,flight,duration:events.at(-1).at+1.35}
}


function tryoutStatus(scene,event){
 if(!event)return ['Getting into range',''];
 const {id,mod}=scene,{h,kind}=event;
 const trait=({0:h===4?'Pack howl':null,1:'Finisher',2:h%4===1?'Charge':null,3:innateNames[3],4:h%3===0?'Stomp':null,5:h%3===0?'Constrict':null,6:'Feather volley',7:'Life steal',9:h%3===1?'Bone Crush':null,10:h===1?'Pounce':null,11:h%3===1?'Canopy':null})[id];
 const proc=([true,true,true,true,true,true,h===2,false,h%2===0,true,true,true,true,false,false,h%3===0])[mod];
 return ['Hit '+h+(trait?' · '+trait:''),proc?cards[mod][0]:'',!!trait,proc]
}
function chain(g,a,b,t,color){
 g.save();g.globalAlpha*=Math.sin(Math.PI*t);
 g.shadowColor=color;g.shadowBlur=11;
 for(let i=0;i<10;i++){
  const point=j=>[mix(a.x,b.x,j/10)+(j%10?Math.sin(j*21+Math.floor(t*9))*13:0),mix(a.y-a.w*.45,b.y-b.w*.45,j/10)];
  beam(g,...point(i),...point(i+1),color,7);
  beam(g,...point(i),...point(i+1),'#ffffdf',2.5)
 }
 g.restore()
}
function waveFX(g,p,r,v,color){
 if(v<0||v>=1)return;
 g.save();g.globalAlpha*=(1-v)**.7;
 const size=r*(1-(1-v)**3);
 oval(g,p.x,p.y,size,size*.41,color+'33',color,4);
 oval(g,p.x,p.y,size*.88,size*.36,null,'#fff2bc',2.2);
 g.restore()
}
function showStatus(g,p,text,color){
 callout(g,text,p.x,p.y-p.w*.26,color,17)
}
// The showcase and battlefield trace the same web path, one thinner strand per hop.
const webHopTime=.09;
const webDelay=(event,point)=>Math.max(0,event?.webPath?.indexOf(point)??0)*webHopTime;
function webThread(g,x,y,X,Y,age,hop){
 const t=age-hop*webHopTime;
 if(t<0||t>=.37)return;
 const progress=unit(t/webHopTime),width=[3,2.1,1.25][hop];
 g.save();
 g.globalAlpha*=1-unit((t-.13)/.24);
 g.lineCap='round';g.shadowColor='#af9eff';g.shadowBlur=7;
 const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;
 if(!classicArt){
  const tipX=x+dx*progress,tipY=y+dy*progress;
  g.shadowColor='#ae1c4a';
  for(const [tint,r] of [['#820d30',3.6],['#ff7089',2.5],['#ffd0c1',.8]]){
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+tipX)/2,(y+tipY)/2+23*(1-progress*.8),tipX,tipY);
   g.strokeStyle=tint;g.lineWidth=r*width;g.stroke()
  }
  oval(g,tipX,tipY,width*3,width*2.4,'#ff8298','#8b133c',2);
  g.restore();return
 }
 for(let j=-1;j<=1;j++){
  let px=x,py=y;
  for(let i=1;i<=9;i++){
   const u=progress*i/9,bend=Math.sin(u*Math.PI)*width*3*j;
   const nx=x+dx*u-bend*dy/len,ny=y+dy*u+bend*dx/len;
   beam(g,px,py,nx,ny,j?'#ded3ff':'#fff',j?width*.45:width);
   px=nx;py=ny
  }
 }
 glow(g,x+dx*progress,y+dy*progress,4+width*2,'#c6b2ff');
 g.restore()
}
function webFX(g,p){
 if(!classicArt){waveFX(g,p,p.w*.38,.55,'#ff92b7');return}
 g.save();g.strokeStyle='#f2edff';g.lineWidth=1.6;g.globalAlpha*=.85;
 g.translate(p.x,p.y-p.w*.4);
 for(let j=0;j<7;j++){
  g.rotate(Math.PI*2/7);beam(g,0,0,p.w*.34,0,'#f4f0ff',1.5);
  for(const r of [p.w*.16,p.w*.29]){
   g.beginPath();g.moveTo(r,0);g.quadraticCurveTo(r*.52,r*.24,r*.62349,r*.78183);g.stroke()
  }
 }
 g.restore()
}
function counterFX(g,scene,e,t){
 const {id,mod,points}=scene;
 const a=points[3],b=points[1],p=t-e.at;
 if(p<0){
  bolt(g,b.x,b.y-43,a.x,a.y-62,1+p/.27,'#ffca66',2);return
 }
 const reflected=id===8||mod===13;
 if(e.evade){showStatus(g,a,'Evade','#b0f7ff');return}
 if(reflected&&e.changes[1]<0){
  if(mod!==13||minimized())bolt(g,a.x,a.y-48,b.x,b.y-35,p/.28,'#a9eb64',2);
  showStatus(g,b,'Reflected','#c6ff92');
  if(mod===13&&minimized())waveFX(g,a,97,p/.4,'#a9eb64')
 }
 if(e.before[3].shield>e.after[3].shield)showStatus(g,a,'Shield','#ffe68a');
 else if(!e.lethal&&(mod===5||id===8))showStatus(g,a,'Guard','#ffd79a');
 sparks(g,a.x+32,a.y-54,p/.32,'#ffad6b',9)
}
function strikeFX(g,scene,e,t){
 const {id,mod,points,flight}=scene;
 const [b,high,low,a]=points,p=t-e.at,h=e.h;
 const color=cards[mod]?.[3]||'#ffe8a5',on=unit((p+flight)/flight);
 if(id===3){
  let from=a;
  for(const [hop,to] of e.webPath.entries()){
   const age=p<0?webHopTime*on:p+webHopTime;
   if(!hop&&!classicArt&&!minimized()){
    const reach=p<0?unit(1+p/.13):1-unit((p-.036)/.18);
    g.save();g.globalAlpha*=abilityFX.opacity/100;
    strikes.tongue(g,a.x+a.w*.36,a.y-a.w*.467,to.x,to.y-to.w*.4,reach);
    g.restore()
   }else webThread(g,from.x,from.y-from.w*.4,to.x,to.y-to.w*.4,age,hop);
   if(p>=hop*webHopTime&&p<hop*webHopTime+.32)webFX(g,to);
   from=to
  }
 }
 if(p<0){
  if(id===3)return;
  if(id===6){
   if(!classicArt&&!minimized()){
    g.save();g.globalAlpha*=abilityFX.opacity/100;
    for(const [dest,fan] of [[b,0],[high,-1],[low,1]])strikes.feather(g,a.x+32,a.y-56,dest.x,dest.y-43,unit(1+p/.18),fan);
    g.restore()
   }else for(const dest of [b,high,low])bolt(g,a.x+43,a.y-65,dest.x,dest.y-43,on,'#82edff',2)
  }else if(!strikes.artReady(id))swipe(g,b.x-24,b.y-50,p+flight,color);
  return
 }
 if(id!==3&&id!==6&&!strikes.artReady(id))swipe(g,b.x-24,b.y-50,p+flight,color);
 if(id===0&&h===4){
  for(const q of points.slice(3))waveFX(g,q,136,p/.87,'#93e9ff');
  showStatus(g,a,'Rally +35%','#a6f6ff')
 }
 if(id===2&&h%4===1)waveFX(g,b,137*demoScale,p/.7,'#ffce50');
 if(minimized()&&id===4&&h%3===0)waveFX(g,a,173*demoScale,p/.69,'#ffdb76');
 if(id===9&&h%3===1){waveFX(g,b,70,p/.5,'#ff8240');showStatus(g,b,'Cracked','#ffba80')}
 if(id===10&&h===1)showStatus(g,b,'Pounce','#9eeaff');
 if(id===11&&h%3===1)for(const q of points.slice(3,5))if(e.after[points.indexOf(q)].shield>e.before[points.indexOf(q)].shield)waveFX(g,q,86,p/.6,'#74ffbb');
 if(minimized()&&id===5&&h%3===0){
  for(let i=0;i<3;i++)oval(g,b.x,b.y-26-i*12,37+6*Math.sin(p*9),9,null,'#78ffb3',3)
 }
 if(minimized()&&mod===0)waveFX(g,b,105*demoScale,p/.6,'#ff7d26');
 if(mod===2&&p<.58){
  chain(g,b,low,unit(p/.51),'#ffde46');
  if(p>.07)chain(g,low,high,unit((p-.07)/.51),'#ffde46')
 }
 if(minimized()&&mod===8&&h%2===0)swipe(g,b.x+8,b.y-53,p-.14,'#cad7ff');
 if(mod===12&&p<.4)for(const [i,q] of points.slice(0,3).entries()){
  if(e.before[i].hp>0)drawStarPulse(g,q.x,q.y-40,p/.4);
 }
 if(mod===15&&h%3===0)for(const q of [low,high])bolt(g,a.x+40,a.y-45,q.x,q.y-39,p/.28,color,2);
 if(mod===6&&h===2)sparks(g,b.x,b.y-55,p/.6,'#c97aff',25);
 if(minimized()&&mod===10)for(let i=0;i<4;i++)beam(g,a.x-85,a.y-37-i*13,a.x-42,a.y-37-i*13,'#8aeaff',2);
 for(let j=0;j<3;j++){
  const q=points[j];
  const sinceHit=p-webDelay(e,q);
  if(sinceHit<0)continue;
  if(e.changes[j]<0)sparks(g,q.x-12,q.y-44,sinceHit/.35,color,j?8:14);
  if(e.after[j].hp<=0)continue;
  if(id===4&&h%3===0&&p<mammothStomp.stun)showStatus(g,q,'Stunned','#ffe29d');
  else if(id===5&&h%3===0&&!j)showStatus(g,q,'Bound','#95ffc5');
  else if(mod===1&&!j)showStatus(g,q,'Chilled','#98e7ff');
  else if(mod===6&&h===2&&!j)showStatus(g,q,'Critical hit','#eac3ff');
  else if(id===3&&e.webPath.includes(q))showStatus(g,q,'Slowed','#efe6ff');
  else if(id===1&&!j)showStatus(g,q,'2× hit','#ffdd96')
 }
 for(let j=3;j<points.length;j++)if(e.changes[j]>0&&(minimized()||mod!==4&&mod!==9)){
  const dest=points[j];
  const f=unit(p/.38);
  if(f<1)glow(g,mix(b.x,dest.x,f),mix(b.y,dest.y,f)-54-45*Math.sin(f*Math.PI),20,'#73ff90');
  waveFX(g,dest,79,p/.57,'#76ff93')
 }
}
function drawTryout(g,scene,t){
 const {hero,id,mod,events,initial,units,points,hx,range,start,flight,duration}=scene;
 const latest=events.findLast(e=>e.at<=t);
 const health=latest?.after||initial;
 const cast=events.findLast(e=>e.kind==='strike'&&e.at<=t+flight);
 const reaction=events.findLast(e=>(e.kind==='return'||e.kind==='revive')&&e.at<=t);
 const elapsed=cast?t-cast.at:99,react=reaction?t-reaction.at:99;
 const [title,gift,innateOn,giftOn]=tryoutStatus(scene,cast);
 let label=title+(gift?' · '+gift:'');
 const stealth=(id===1||id===10)&&t<start+flight;
 if(stealth)label='Stealth · No damage until the first bite';
 const down=!!reaction?.lethal,reborn=reaction?.reborn&&react<1.02;
 if(down)label='Lethal hit · 0 HP';
 else if(reborn)label='Phoenix · Reborn at 40% HP';
 else if(react>=0&&react<.48){
  if(reaction.evade)label='Evaded · 25% chance';
  else if(mod===13||id===8)label='Counterattack · Reflected damage';
  else if(mod===5)label='Earth · Reduced damage'
 }
 const passive=[5,7,10,11].includes(mod);
 $('trait')?.classList.toggle('lit',stealth||id===8||!!innateOn&&elapsed<.75||!!reaction?.evade&&react<.6);
 $('gift')?.classList.toggle('lit',passive||!!giftOn&&elapsed<.68||react<.7&&mod===13||!!reborn);
 const entry=clamp((start-t)*(stealth?115:hero.speed)*demoScale,0,Math.min(hx-78,145));
 const motion=down?null:strikes.demo(id,t,events);
 const jump=strikes.artReady(id)?0:Math.sin(unit((elapsed+flight)/(flight+.24))*Math.PI);
 g.clearRect(0,0,960,352);g.save();
 g.globalAlpha=Math.min(1,(duration-t)*5,t*5+.2);
 const anchor=hx-entry;
 beam(g,anchor,groundY,anchor+range,groundY,'#fff3ad',2);
 oval(g,anchor+range,groundY,6,6,'#ffdf7f');
 if(down||reborn){
  const a=points[3],cy=a.y-70;
  const fire=down?unit((react-.18)/.26):1-unit(react/.55);
  if(fire>0){
   g.save();g.globalAlpha*=fire;
   glow(g,a.x,cy,108,'#ff9d24');
   const icon=images.icons,r=34*fire;
   if(icon.naturalWidth){
    oval(g,a.x,cy,r,r,null,'#ffe6a4',4);g.clip();
    g.drawImage(icon,icon.width/2,icon.height*.75,icon.width/4,icon.height/4,a.x-r,cy-r,r*2,r*2);
   }
   g.restore()
  }
  if(reborn){
   waveFX(g,a,137,react/.9,'#ff9f49');
   sparks(g,a.x,a.y-42,react/.68,'#ffd95a',28);
  }
 }
 if(mod===7||mod===5&&minimized())for(let j=3;j<points.length;j++){
  if(mod===7&&!health[j].shield)continue;
  const q=points[j],x=j===3?anchor:q.x;
  oval(g,x,q.y-q.w*.41,q.w*.57,q.w*.57,mod===7?'#ffd75839':'#cf853628',cards[mod][3],3)
 }
 abilityFX.draft(g,scene,t,true);
 for(const j of scene.drawOrder){
  const q=points[j];if(!q)continue;
  const u=units[j],v=latest&&t<latest.at+webDelay(latest,q)?latest.before[j]:health[j];
  const hurt=events.findLast(e=>e.changes[j]<0&&e.at+webDelay(e,q)<=t);
  const age=hurt?t-hurt.at-webDelay(hurt,q):100;
  const flash=unit(1-age/.22),knock=flash*12;
  const fall=!v.hp?unit(age/.4):0;
  if(fall>=1)continue;
  let x=q.x+(j===3?-entry+jump*(id===2?46:hero.range>160?9:23)-knock:knock);
  if(j===3&&motion&&id!==3&&id!==6){
   // Bridge the gap to the front foe without moving the range marker.
   const gap=points[0].x-q.x-q.w*(id===9?.68:.74)-points[0].w*.29;
   const u=unit(1-Math.abs(motion.t)/(id===1?.12:.19));
   x+=clamp(gap,0,62)*u*u*(3-2*u)
  }
  let y=q.y-(j===3?jump*11+Math.abs(Math.sin(16*t))*(entry>0?7:0):0);
  if(j===3&&reaction?.evade)y-=Math.sin(unit(react/.4)*Math.PI)*31;
  if(j===3&&reborn)y-=Math.sin(unit(react/.66)*Math.PI)*20;
  g.save();g.globalAlpha*=(1-fall)*(u.ghost?.57:1);
  if(j===3&&reborn)g.globalAlpha*=unit(react/.22);
  if(j===3&&stealth)g.globalAlpha*=.5;
  if(j===3&&mod===6)drawShadowAura(g,x,y,q.w,q.w*.9,shadowPercent(1,t),t,minimized());
  paintUnit(g,u,j<3,x,y,q.w,t,j===3?jump*.1-fall*.65:flash*.12+fall*.9,flash,j===3&&motion);
  if(v.hp>0){
   const w=q.w*.56;
   g.fillStyle='#102324';g.fillRect(x-w/2-2,y+6,w+4,9);
   const fill=j===3&&reborn?unit(react/.3):1;
   g.fillStyle=j>=3?'#7bffa8':'#ff805d';g.fillRect(x-w/2,y+8,w*v.hp/u.max*fill,5);
   if(v.shield){g.fillStyle='#ffe17b';g.fillRect(x-w/2,y+5,w*Math.min(1,v.shield/(u.max*.12)),3)}
  }
  g.restore()
 }
 abilityFX.draft(g,scene,t,false);
 if(stealth){
  oval(g,anchor,groundY,76,19,'#88ebff20','#a8f4ff',2);
  callout(g,'Stealth',anchor,groundY-124,'#a8f4ff',18)
 }else if(id===1&&t<start+flight+.45)waveFX(g,points[3],95,(t-start-flight)/.45,'#85edff');
 if(down){
  const a=points[3],w=a.w*.56;
  g.fillStyle='#102324';g.fillRect(a.x-w/2-2,a.y+6,w+4,9);
  g.fillStyle='#522622';g.fillRect(a.x-w/2,a.y+8,w,5);
  callout(g,'0 HP',a.x,a.y-15,'#ffc1a9',20);
 }
 for(const e of events){
  const age=t-e.at;
  if(age<-.36||age>1.12)continue;
  if(e.kind==='strike'&&age>=-flight&&age<Math.min(.76,hero.delay))strikeFX(g,scene,e,t);
  if(e.kind==='return'&&age>=-.27&&age<.52)counterFX(g,scene,e,t);
  if(e.kind==='spirits'&&age<0&&age>=-.22){
   const target=points[e.before.findIndex(v=>v.hp>0)];
   for(let j=4;j<units.length;j++)if(units[j].mini){
    const q=points[j];
    bolt(g,q.x,q.y-24,target.x,target.y-51,1+age/.22,'#c583ff',2)
   }
  }
  if(e.kind==='poison'&&age>=0&&age<.4)sparks(g,points[0].x,groundY-45,age/.4,'#b7f541',9);
  if(age<0||age>.62+(e.webPath?2*webHopTime:0))continue;
  for(let j=0;j<points.length;j++){
   const d=e.changes[j],q=points[j];
   const sinceHit=age-webDelay(e,q);
   if(!d||sinceHit<0||sinceHit>.62||events.some(l=>l.at>e.at&&l.at+webDelay(l,q)<=t&&l.changes[j]!==0&&l.kind===e.kind))continue;
   const side=e.kind==='return'||e.reborn?-1:e.kind==='spirits'||e.kind==='poison'?1:0;
   const x=clamp(q.x+side*46+(j===2?20:0),32,925);
   const y=Math.max(j===1?76:j===2?187:70,q.y-q.w*.82-11-20*unit(sinceHit/.43)+side*17);
   const tint=d>0?'#8aff9c':e.kind==='poison'?'#c4ff6d':e.kind==='spirits'?'#e6baff':'#ffe8a5';
   callout(g,(d>0?'+':'−')+Math.max(1,Math.round(Math.abs(d))),x,y,tint,side?19:26)
  }
 }
 dimension(g,anchor+range,range,hero.range);
 g.restore();return label+(mod===6?" · "+shadowPercent(1,t)+"% crit":"")
}

// Keep the prospective recruit's species without committing a pick.
function newPartners(k,j=s.team.length,babyId){
 const h=s.team[j];
 if(h&&(!fits(h,k,s)||h.mods.includes(k)))return [];
 const team=s.team.slice();
 team[j]={id:h?.id??babyId,mods:[...(h?.mods||[]),k]};
 const old=packLinks(s.team);
 return packLinks(team).filter(l=>!old.some(o=>o.id===l.id&&o.from===l.from&&o.to===l.to&&o.advanced===l.advanced))
  .map(l=>({...l,names:linkNames(team,l),partner:beasts[team[l.from===j?l.to:l.from].id][0]}))
}
function linkTitle({id,advanced}){
 return advanced?'✦✦ '+advancedLinks[id].name:'✦ '+synergies[id].name
}
function describeLink(l,names=l.names){
 return (l.advanced?advancedLinks:synergies)[l.id].describe(names)
}
function partnerOptions(k){return s.team.map((_,j)=>newPartners(k,j))}
function synergyTag(links){
 const l=links.find(l=>l.advanced)||links[0];
 if(!l)return '';
 const title=[...new Set(links.map(p=>linkTitle(p)+' · '+p.names.from+' + '+p.names.to))].join(' / ');
 return '<span class="synergyTag'+(l.advanced?' enhanced':'')+'" title="'+title+'" style="--tint:'+synergies[l.id].color+'">'+linkTitle(l)+'</span>'
}
function synergyNote(links){
 return links.map(l=>{
  const def=synergies[l.id];
  return '<span class="synergyNote" style="--tint:'+def.color+'"><b>'+linkTitle(l)+' · '+def.cool+'s cooldown</b>'+describeLink(l)+'</span>'
 }).join('')
}
function recipientNote(links){
 return links.map(l=>'<span class="synergyNote" style="--tint:'+synergies[l.id].color+'"><b>'+linkTitle(l)+'</b>with '+l.partner+'</span>').join('')
}
// Do not assign an unchosen upgrade to the first eligible animal.
function commonNames(names){
 const same=key=>names.every(n=>n[key]===names[0][key])?names[0]?.[key]:undefined;
 return {from:same('from'),to:same('to'),third:same('third')}
}
function tipFor(k){
 if(k===18)return '<div class="linkTip">The first slow lands. The next is blocked and clears the slow. Stuns, binds, freezes, Poison and Wound each follow their own count.</div>';
 const options=partnerOptions(k),all=options.flat();
 if(!all.length){
  const def=synergies.find(l=>l.ids.includes(k));
  if(!def)return '';
  const pairs=packLinks(s.team).filter(l=>synergies[l.id]===def);
  if(pairs.length){
   const effects=pairs.map(l=>def.describe(linkNames(s.team,l)));
   return '<div class="linkTip" style="color:'+def.color+'"><b>✦ '+def.name+' · Active</b> '+effects.join(' ')+'</div>'
  }
  const buddy=cards[def.ids.find(id=>id!==k)][0];
  const holders=s.team.filter(h=>h.mods.includes(k)).map(h=>beasts[h.id][0]);
  const hint=holders.length?'Pair '+holders.join(' or ')+' with a teammate who has '+buddy:'Pair with '+buddy+' on another animal';
  return '<div class="linkTip" style="color:'+def.color+'">✦ '+def.name+' · '+hint+'</div>'
 }
 function line(l,names){
  const def=synergies[l.id];
  return '<div style="color:'+def.color+'"><b>'+linkTitle(l)+' · '+def.cool+'s cooldown</b> &nbsp; '+describeLink(l,names)+'</div>'
 }
 const kinds=all.filter((l,i)=>all.findIndex(o=>o.id===l.id&&o.advanced===l.advanced)===i);
 const summary=kinds.map(l=>line(l,commonNames(all.filter(o=>o.id===l.id&&o.advanced===l.advanced).map(o=>o.names)))).join('');
 // Reserve the tallest message so switching names never moves the buttons.
 return '<div class="linkTip choiceTips"><div data-tip="default">'+summary+'</div>'+
  options.map((links,i)=>{
   if(!fits(s.team[i],k,s))return '';
   const text=links.length?links.map(l=>line(l,l.names)).join(''):
    'Giving '+cards[k][0]+' to '+beasts[s.team[i].id][0]+' won’t unlock a new synergy.';
   return '<div data-tip="'+i+'" aria-hidden="true">'+text+'</div>'
  }).join('')+'</div>'
}
function bindChoiceTips(){
 const tips=Array.from(panel.querySelectorAll('[data-tip]'));
 if(!tips.length)return;
 const show=i=>{
  const current=tips.find(t=>t.dataset.tip===String(i))||tips[0];
  tips.forEach(t=>t.setAttribute('aria-hidden',String(t!==current)))
 };
 panel.querySelectorAll('.packCard').forEach((card,i)=>{
  card.onmouseenter=card.onfocus=()=>show(i);
  card.onmouseleave=card.onblur=()=>show(-1);
  const text=panel.querySelector('[data-tip="'+i+'"]');
  if(text)card.setAttribute('aria-description',text.textContent)
 })
}
function linkGuide(){
 const active=packLinks(s.team);
 return '<div class="synergyIntro">Pair skills on <b>two living animals</b>. Each synergy shares one cooldown. Mini spirits and hatchlings can’t trigger it.</div>'+
 '<div class="dual synergyGrid">'+synergies.map((_,id)=>guidePair(id,active.filter(l=>l.id===id))).join('')+'</div>'
}
function guidePair(id,pairs,selected=0){
 const team=s.team,def=synergies[id],extra=advancedLinks[id],[p,q]=def.ids;
 const pair=pairs[selected],slot=extra.slot?'to':'from';
 const holders=def.ids.map(k=>team.flatMap((h,i)=>h.mods.includes(k)?[i]:[]));
 const partial={from:holders[0].length===1?holders[0][0]:undefined,to:holders[1].length===1?holders[1][0]:undefined};
 const sameAnimal=!pair&&partial.from!=null&&partial.from===partial.to;
 const roles=pair||(sameAnimal?{}:partial);
 const names=linkNames(team,roles),name=i=>beasts[team[i].id][0];
 const [x,y,fusion]=fusions[extra.fusion],needed=cards[def.ids[1-extra.slot]][0];
 const owner=team[roles[slot]],add=[x,y].find(k=>!owner?.mods.includes(k));
 let hint=cards[x][0]+' + '+cards[y][0]+' on one animal · '+needed+' on another';
 if(owner&&add==null)hint=names[slot]+' has '+fusion+' · '+needed+' on '+(names[extra.slot?'from':'to']||'a teammate');
 else if(owner&&fits(owner,add,s))hint='Give '+cards[add][0]+' to '+names[slot]+' for '+fusion;
 const blocked=owner&&add!=null&&!fits(owner,add,s);
 if(blocked)hint=names[slot]+' already has two elements. '+fusion+' needs '+cards[x][0]+' + '+cards[y][0]+'.';
 const advancedNames=blocked?{...names,[slot]:undefined,third:undefined}:names;
 const pairName=l=>name(l.from)+' + '+name(l.to);
 let status='No matching skills yet';
 if(pair){
  status=(pair.advanced?'✦ Advanced':'✦ Active')+' · '+pairName(pair);
  if(pairs.length>1)status='<select aria-label="'+def.name+' partners" onchange="changeGuidePair(this,'+id+')">'+pairs.map((l,i)=>'<option '+(selected===i?'selected':'')+'>'+(l.advanced?'Advanced':'Active')+' · '+pairName(l)+'</option>').join('')+'</select>'
 }else if(sameAnimal)status='Both skills are on '+name(partial.from)+'. Give one to a teammate.';
 else if(holders.some(h=>h.length)){
  const have=holders[0].length?0:1;
  status=holders[have].map(name).join(' or ')+' needs a teammate with '+cards[def.ids[1-have]][0]
 }
 return '<section class="combo synergyItem '+(pair?'lit':'')+(pair?.advanced?' enhanced':'')+'" style="--tint:'+def.color+'">'+
  '<div class="synergyTitle"><strong>'+def.name+'</strong><span>'+def.cool+'s cooldown</span></div>'+
  '<div class="synergySkills">'+icon(p,'tiny')+cards[p][0]+'<b>+</b>'+icon(q,'tiny')+cards[q][0]+'</div>'+
  '<div>'+def.describe(names)+'</div><div class="fusionLink"><b>✦✦ '+extra.name+' <small>'+advancedRecipe(id)+'</small></b><small>'+hint+'</small>'+extra.describe(advancedNames)+'</div><div class="synergyState">'+status+'</div></section>'
}
function changeGuidePair(select,id){
 const item=select.closest('.synergyItem'),parent=item.parentElement;
 item.outerHTML=guidePair(id,packLinks(s.team).filter(l=>l.id===id),select.selectedIndex);
 parent.children[id].querySelector('select').focus({preventScroll:true})
}
function inspectLink(team,l){
 const names=linkNames(team,l),def=synergies[l.id],extra=advancedLinks[l.id];
 return '<p><b class="gold">'+def.name+'</b> · '+def.describe(names)+(l.advanced?' <b class="gold">'+extra.name+'</b> · '+extra.describe(names):'')+'</p>'
}
// Use historical teams, including for the other seat. Older reports stored
// totals only, so only claim roles that agree across their eligible pairs.
function reportLinkText(id,advanced,records,member){
 const def=(advanced?advancedLinks:synergies)[id],descriptions=new Set();
 for(const r of records){
  const stats=r.synergies?.[id];
  if(!r.team||!(advanced?stats?.advancedUses:stats?.uses))continue;
  let pairs=(stats.pairs||packLinks(r.team).filter(l=>l.id===id)).filter(l=>!advanced||l.advanced);
  // Sanctuary's protection is attributed to the shielded animal.
  if(member>=0&&(advanced||id!==2))pairs=pairs.filter(l=>(advanced&&id===1?l.from:l.to)===member);
  const names=pairs.map(l=>linkNames(r.team,l));
  if(!names.length)continue;
  if(stats.pairs)names.forEach(n=>descriptions.add(def.describe(n)));
  else descriptions.add(def.describe(commonNames(names)))
 }
 return [...descriptions].join(' ')||def.describe()
}

// A short tether identifies the partners. Hit effects never draw from combat RNG.
function drawSynergy(e,r,labels){
 const {actor:a,partner:p,id,target:t}=e,def=synergies[id],c=def.color,still=landscape.still;
 const label=e.advanced?'✦✦ '+advancedLinks[id].name:'✦ '+def.name;
 const x=a.x,y=a.y-a.size*.54,X=p.x,Y=p.y-p.size*.54;
 const u=still?.5:Math.min(1,r*1.55),v=Math.sin(Math.PI*u),tau=Math.PI*2;
 const [tx,ty]=id<2?[e.x,e.y]:[t.x,t.y-t.size*.47];
 ctx.save();ctx.globalAlpha=Math.min(1,(1-r)*3.4);
 if(u<1){
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  ctx.shadowColor=c;ctx.shadowBlur=12;
  const mx=(x+X)/2,my=Math.min(y,Y)-48;
  ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(mx,my,x,y);
  ctx.strokeStyle=c+'be';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#ffffee';ctx.lineWidth=1.6;ctx.stroke();
  const at=(s,q,b)=>s*(1-u)**2+2*q*u*(1-u)+b*u*u;
  ellipse(at(X,mx,x),at(Y,my,y),6,6,'#fffbe3');
  for(const h of [p,a]){
   ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(h.x,h.y,h.size*.55,13+v*5,0,0,tau);ctx.stroke();
  }
  ctx.shadowBlur=6;
  if(id===0){
   for(let i=0;i<11;i++){
    ctx.save();ctx.translate(tx,ty);ctx.scale(1,.8);ctx.rotate(tau*i/11);
    const d=(25+u*93)*(1-i%3*.1);
    ctx.fillStyle=i%2?'#eaffff':c;ctx.beginPath();ctx.moveTo(d+22*v,0);ctx.lineTo(d,6*v);ctx.lineTo(d-17*v,0);ctx.lineTo(d,-5*v);ctx.fill();ctx.restore();
   }
  }else if(id===1){
   ctx.shadowColor='#ff632a';
   for(let i=0;i<3;i++){
    const phi=i*tau/3+u*3,rad=28+u*88;
    ctx.beginPath();ctx.ellipse(tx,ty,rad,rad*.61,-.18,phi-1.54,phi);
    ctx.lineWidth=11*v;ctx.strokeStyle='#ff6122';ctx.stroke();ctx.lineWidth=4*v;ctx.strokeStyle='#ffe48a';ctx.stroke();
    for(let j=0;j<5;j++){
     const h=phi-j*.22;ellipse(tx+Math.cos(h)*rad,ty+Math.sin(h)*rad*.64-28*u,3*v,6*v,j%2?c:'#fffac0')
    }
   }
  }else if(id===2){
   const radius=t.size*.52+8*v;
   ctx.beginPath();
   for(let i=0;i<6;i++)ctx.lineTo(tx+Math.sin(i*tau/6)*radius,ty+Math.cos(i*tau/6)*radius);
   ctx.closePath();ctx.fillStyle=c+'2c';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=c;ctx.stroke();
   for(let i=-1;i<=1;i++)line(tx+i*28,ty+22-76*u,tx+i*28,ty+54-76*u,'#fffad7',3);
  }else{
   for(const h of (e.advanced?fight.sides[a.side].heroes.filter(h=>h.hp>0):[p,a]))for(let i=0;i<3;i++){
    const hx=h.x+(i-1)*h.size*.35,hy=h.y-h.size*(.3+.64*u)-15*(i%2);
    line(hx-8*v,hy,hx+8*v,hy,c,5);line(hx,hy-8*v,hx,hy+8*v,'#ffdfec',5)
   }
  }
  ctx.restore()
 }

 // Keep partner names legible at all camera zoom levels.
 const names=beasts[p.id][0]+' + '+beasts[a.id][0];
 const view=ctx.getTransform();
 ctx.resetTransform();
 ctx.font='900 19px Trebuchet MS, sans-serif';
 const titleWidth=ctx.measureText(label).width;
 ctx.font='bold 15px Trebuchet MS, sans-serif';
 const width=Math.max(titleWidth,ctx.measureText(names).width)+28;
 const lx=clamp(view.a*x+view.e,width/2+14,1426-width/2);
 const anchor=clamp(view.d*(y-a.size*.64)+view.f-14-18*u,178,641);
 let ly=anchor;
 for(let n=1;n<=18&&labels.some(q=>Math.abs(q.x-lx)<(q.width+width)/2+6&&Math.abs(q.y-ly)<54);n++){
  ly=clamp(anchor+(n%2?1:-1)*Math.ceil(n/2)*55,178,641)
 }
 labels.push({x:lx,y:ly,width});
 ctx.beginPath();ctx.roundRect(lx-width/2,ly-24,width,48,14);ctx.fillStyle='#051c26f5';ctx.fill();
 ctx.strokeStyle=e.advanced?'#ffda77':c;ctx.lineWidth=2;ctx.stroke();
 ctx.textAlign='center';ctx.fillStyle='#fff4df';ctx.fillText(names,lx,ly+16);
 ctx.font='900 19px Trebuchet MS, sans-serif';ctx.fillStyle=c;ctx.fillText(label,lx,ly-3);
 ctx.restore()
}


const domains=[
 {art:'pangaea',place:'Tar Pit Valley',elder:'The Dust Eclipse',hue:'#ffb13c',shadow:'#9e310c',moniker:'The Sultan of Squeal'},
 {art:'pangaea',place:'Fern Hollow',elder:'The Blighted Hollow',hue:'#94f679',shadow:'#115f4b',moniker:'The Undertimber'},
 {art:'ice',place:'Mammoth Pass',elder:'The Endless Winter',hue:'#99ecff',shadow:'#154390',moniker:'The Abominable Showman'},
 {art:'cinder',place:'The Last Eruption',elder:'The Last Eruption',hue:'#ff7949',shadow:'#ab1525',moniker:'The Scalyweight Champion'}
];
const regionIndex=day=>day>=15?3:day>=11?2:day>=6?0:1;
const region=day=>domains[regionIndex(day)];
const regionName=day=>day>20?region(day).elder:region(day).place;
const minimized=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const fleck=n=>{const v=Math.sin(n*78.233+3.476)*43758.5453;return v-Math.floor(v)};
const ease=t=>1-(1-unit(t))**3;
function arenaStyle(day){
 const d=region(day),index=regionIndex(day);
 const ground=d.art;
 const filter=day>20?['hue-rotate(-24deg) saturate(1.12) brightness(.74)','hue-rotate(72deg) saturate(1.3)','hue-rotate(25deg) saturate(1.45) brightness(.77)','hue-rotate(-12deg) saturate(1.52) contrast(1.13)'][index]:
  day%5===0?'none':day%5===4?'brightness(.94) saturate(1.12)':'brightness(1.05) saturate(.94)';
 return (ground==='arena'?'':'--arena:var(--'+ground+');')+'--land-y:'+(index===0?'bottom':'top')+';--land-size:'+(ground==='pangaea'?'100% 200%':'cover')+';--season:'+filter+(journalStyle('dusk')?' hue-rotate(-32deg) saturate(1.32) brightness(.82)':'')+';--accent:'+d.hue+';--shade:'+d.shadow
}

function drift(g,t,index,amount,storm=0){
 const n=Math.round(amount);
 g.save();
 for(let i=0;i<n;i++){
  const u=fleck(i+10),v=fleck(i+145),r=fleck(i+912);
  const f=(v+t*(index===2?.1+u*.16+storm*.4:.03+.084*u))%1;
  const x=(r*1580+1760+Math.cos(i*4.76+t*.93)*34+t*(index===2?78+storm*223:index===0?87:21))%1580-70;
  const y=(index===2?f:1-f)*851-24;
  g.globalAlpha=(.27+.68*u)*Math.sin(Math.PI*f);
  if(index===2){
   if(storm)beam(g,x,y,x-11*storm,y-20*storm,'#f8ffff',1.75);
   oval(g,x,y,1.1+2*r,1.1+2*r,'#f1ffff')
  }else if(index===1){
   const tint=i%4?'#a7ff66':'#dd93ff';
   if(i%4===0)glow(g,x,y,9,tint);
   oval(g,x,y,1.3+u*2.2,1.3+u*2.2,tint)
  }else if(index===3){
   beam(g,x,y,x-3,y+5+u*6,'#ff8d39',1.4+v*2);
   oval(g,x,y,1.6,1.6,'#ffeeb2')
  }else{
   g.save();g.translate(x,y);g.rotate(i+2*t);
   oval(g,0,0,3+r*4,.8+u*1.6,i%2?'#ffdc80':'#e78729');g.restore()
  }
 }
 g.restore()
}

const skins=new Map();const ctx=$('field').getContext('2d');
const resultHoldSeconds=2.4;
let effects=[],last=0,acc=0,resultAge=null;

function controls(){
 $('speed').innerHTML=`<button onclick="pause(!paused)" id="pause" aria-label="${paused?'Resume':'Pause'}">${paused?'▶':'Ⅱ'}</button>`+[1,2,4].map(i=>`<button data-speed="${i}" class="${speed===i?'selected':''}" onclick="setSpeed(${i})">${i}×</button>`).join('')
}
function pause(v){paused=v;if(v)sfx.fade('battle');sfx.environment();controls()}
function setSpeed(i){speed=i;pause(false)}
function eventFX(k,a,b,c,crit,hop=0){
 if(k==='link'){
  effects.push({k,id:c.id,advanced:c.advanced,partner:a,actor:b,target:c.target,x:c.target.x,y:c.target.y-c.target.size*.4,age:0,len:1.14});
  return;
 }
 if(a.boss)onFieldEvent(k,a);
 if(effects.length>400)effects.shift();
 let text=k==='call'||k==='text',down=k==='down',len=k==='star'?.4:text?(k==='call'?1.1:.72):down?.45:k==='ring'?.36:k==='web'?.55:.24;
 let x=a.x,y=a.y-a.size*.39;
 if(!classicArt&&!landscape.still&&a.ally&&!hop){
  const face=Math.sign(b?.x-a.x)||a.face;
  if(k==='web'&&a.id===3){x+=face*.36*a.size;y-=.077*a.size}
  if(k==='shot'&&a.id===6&&c!=='#73ffe9'){x+=face*.2*a.size;y-=25}
 }
 if(text&&k!=='call'&&!crit&&this.enemies.length>22&&!a.ally&&effects.filter(e=>e.k==='text').length>18)return;
 effects.push({k,x,y,endX:b?.x,endY:b?.y-b?.size*.38,x2:rnd(40)-20,age:0,len,b,c,crit,hop,actor:down?a:null,foe:!a.ally,source:a.id,boss:a.boss,seed:Math.random()*6});
 if(!hop)sfx.combat(k,a,b,c,crit);
}

function ellipse(x,y,w,h,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
}
function line(x,y,X,Y,c,width=2){
 ctx.lineWidth=width;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
}
function lettering(label,x,y,c,size){
 ctx.font='900 '+size+'px Trebuchet MS, sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#221616';ctx.lineJoin='round';ctx.fillStyle=c;ctx.textAlign='center';ctx.strokeText(label,x,y);ctx.fillText(label,x,y)
}
function drawAnimal(a,dead=0){
 let [k,sx,sy,sw,sh]=rect(a.id,a.stage,!a.ally),img=images[k];if(!img?.naturalWidth)return;
 let w=a.size,h=Math.min(w*1.04,w*sh*img.height/(sw*img.width)),x=a.x,y=a.y,fly=a.ally?a.id===6:a.id===2||a.id===7||a.id===15;
 let beat=Math.sin(a.move*17+a.seed),bop=fly?25+8*Math.sin(fight.t*6+a.seed):a.moving?Math.abs(beat)*7:2*Math.sin(fight.t*4+a.seed);
 const motion=!dead&&a.motion;
 let jump=dead||motion?0:Math.sin(Math.max(0,a.jump)/.3*Math.PI),direction=a.face;
 if(!dead){
  if(a.ally&&a.stacks?.[6]&&!a.stealth){
   const pct=shadowPercent(a.stacks[6],fight.t,fight.sides[a.side].legacyShadow);
   drawShadowAura(ctx,x+direction*jump*10,y-bop-14*jump,w,Math.max(h,w*.72),pct,fight.t,landscape.still)
  }
  ellipse(x,y,w*.42,w*.107,'#1820046b');
  if(a.ally){
   let color=a.side?'#ff775d':'#50ffdc';
   ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y,w*.47,w*.135,0,0,Math.PI*2);ctx.stroke();
   if(a.stage>0&&!summoned(a))drawRank(a,x,y,w,h); if(a.element!=null){
    for(let i=0;i<7;i++){
     let angle=fight.t*3+i*2.4,r=(fight.t*.94+i/7)%1;
     ellipse(x+Math.sin(angle)*w*.49,y-r*h,3*(1-r),4*(1-r),i%2?color:'#fff4cb')
    }
   }
  }
 }
 ctx.save();
 ctx.translate(x+direction*(jump*10+dead*52),y-bop-14*jump-(dead?Math.sin(dead*Math.PI)*58:0));
 ctx.scale(direction*(a.ally?1:-1),1);
 ctx.rotate((a.moving&&!motion?beat*.046:0)+jump*.095+dead*1.5);
 ctx.globalAlpha=(a.spiritUntil?.53:a.stealth?.49:a.ghost?.67:1)*(1-dead);
 if(a.stealth){
  ctx.shadowColor='#56edff';ctx.shadowBlur=19;
 }else if(a.ally||a.frozen>0||a.ward||a.boss){
  ctx.shadowBlur=a.ally?8+a.stage*6:7;ctx.shadowColor=a.spiritUntil?'#ff9ed4':a.frozen>0?'cyan':a.ward?'#ad51ff':a.ghost?'#bf93ff':a.color||'#ff5311';
 }
 if(motion)strikes.draw(ctx,a.id,a.stage,w,motion,a.element!=null?a.color:null);
 else if(a.ally&&(a.element!=null||bodyCell(a.id,a.stage)[6].length)){
  // Cut out the silhouette first so the glow can extend past the atlas crop.
  const key=k+'-'+a.id+'-'+a.stage+'-'+a.element;
  if(!skins.has(key)){
   const skin=document.createElement('canvas');skin.width=Math.round(sw*img.width);skin.height=Math.round(sh*img.height);
   const g=skin.getContext('2d');
   g.save();g.translate(skin.width/2,skin.height);clipAnimal(a,skin.width,skin.height,g);
   g.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,-skin.width/2,-skin.height,skin.width,skin.height);
   g.restore();
   if(a.element!=null){
    g.globalCompositeOperation='source-atop';
    const glow=g.createLinearGradient(0,0,skin.width*.6,skin.height);
    glow.addColorStop(0,a.color+'bc');glow.addColorStop(.6,a.color+'32');glow.addColorStop(1,a.color+'87');
    g.fillStyle=glow;g.fillRect(0,0,skin.width,skin.height)
   }
   if(skins.size>=24)skins.delete(skins.keys().next().value);
   skins.set(key,skin)
  }
  ctx.drawImage(skins.get(key),-w*.5,-h,w,h);
 }else ctx.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,-w*.5,-h,w,h);
 ctx.restore();
 if(dead)return;
 let top=y-bop-h-7-jump*12;
 if(a.spiritUntil>fight.t){
  lettering('Afterlife · '+(a.spiritUntil-fight.t).toFixed(1)+'s',x,top-3,'#ffb3cd',17);return
 }
 if(a.undyingUntil>fight.t)lettering('Undying · '+(a.undyingUntil-fight.t).toFixed(1)+'s',x,top-23,'#ffcd6c',18);
 if(a.stealth){
  ctx.save();ctx.setLineDash([5,6]);ctx.lineDashOffset=-fight.t*22;
  ctx.beginPath();ctx.ellipse(x,y,w*.54,w*.17,0,0,Math.PI*2);
  ctx.strokeStyle='#7ceeff';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
  lettering('Stealth',x,top-15,'#aff9ff',17);ctx.restore()
 }
 const protectedNow=a.sanctuary>0&&fight.t<a.sanctuaryUntil;
 if(protectedNow||a.shield>0||a.frozen>0||a.ward){
  let col=protectedNow?'#ffdf80':a.ward?'#e5c4ff':'#a8f4ff';ctx.strokeStyle=col;ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(x,y-bop-h*.45,w*.52,0,Math.PI*2);ctx.fillStyle=col+'22';ctx.fill();ctx.stroke()
 }
 if(a.flash>0){
  ctx.save();ctx.globalAlpha=a.flash*5*abilityFX.opacity/100;ellipse(x,y-bop-h*.48,w*.19,w*.19,'#fffde6');ctx.restore()
 }
 if(a.boss)return;
 if(!a.ally&&!a.boss&&(a.hp===a.max||fight.enemies.length>20&&a.flash<-.25&&a.hp>a.max*.25))return;
 let bw=a.ally?w*.68:w*.49,bh=a.ally||a.boss?8:5;
 return {a,x,top,bw,bh}
}
function healthBar({a,x,top,bw,bh}){
 if(a.woundUntil>fight.t)ellipse(x,top-11,5,6,"#fa4964");
 ctx.fillStyle='#1c1011';ctx.fillRect(x-bw/2-2,top-2,bw+4,bh+4);
 ctx.fillStyle=a.side?'#ff765a':'#41ffd0';ctx.fillRect(x-bw/2,top,bw*a.hp/a.max,bh);
 if(a.shield>0){ctx.fillStyle='#8aefff';ctx.fillRect(x-bw/2,top-3,bw*Math.min(a.shield/a.max,1),3)}
 if(a.ally&&!a.stealth&&!a.spawned&&!a.ghost&&a.stage>0){
  for(let i=0;i<a.stage;i++)ellipse(x+9*(i-(a.stage-1)/2),top-8,3,3,'#ffdb72')
 }
}
// Place the newest numbers near the source bar, with room above for older
// numbers to rise. Keep a lane once chosen so simultaneous hits don't swap.
function battleLabels(bars){
 const blocked=bars.map(({x,top,bw})=>({x,y:top,w:bw/2+4,h:10}));
 const labels=effects.filter(e=>e.k==='text'||e.k==='call'&&!e.boss);
 for(const e of labels){
  const r=e.age/e.len,size=e.k==='call'?24:e.crit?29:18;
  const text=e.crit?'Crit! '+e.b:e.b;
  ctx.font='900 '+size+'px Trebuchet MS, sans-serif';
  const w=ctx.measureText(text).width*.5+3,h=size*.51+2;
  let y=e.y-38-52*r-h;
  const x=e.x+e.x2;
  let lift=e.lane||0;
  for(let i=0;i<6;i++){
   const other=blocked.find(p=>Math.abs(p.x-x)<w+p.w&&Math.abs(p.y-(y-lift))<h+p.h);
   if(!other)break;
   lift=y-other.y+h+other.h+2
  }
  e.lane=Math.min(122,lift);
  y-=e.lane;
  blocked.push({x,y,w,h});
  ctx.save();ctx.globalAlpha=1-r*r;lettering(text,x,y+h*.64,e.c,size);ctx.restore()
 }
}
function renderFX(e){
 let {k,x,y,endX:X,endY:Y,b,c,crit,actor,age,len,seed}=e,r=age/len;
 if(k==='down'){if(!e.boss||landscape.still)drawAnimal(actor,r);return}
 ctx.save();ctx.globalAlpha=(1-r*r)*abilityFX.opacity/100;
 if(k==='star'){drawStarPulse(ctx,x,y,r)}else if(k==='ring'){
  let rad=c*(.22+.78*r);
  ctx.lineWidth=6*(1-r);ctx.strokeStyle=b;
  ctx.beginPath();ctx.ellipse(x,y,rad,rad*.61,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=b+'30';ctx.fill();
  for(let i=0;i<11;i++)ellipse(x+Math.cos(seed+i*2.4)*rad,y+Math.sin(seed+i*2.4)*rad*.61,4,4,'#fff8d4')
 }else if(k==='web'){
  if(!e.hop&&!classicArt&&!landscape.still&&!e.foe&&e.source===3){
   strikes.tongue(ctx,x,y,X,Y,age<webHopTime?age/webHopTime:1-unit((age-.13)/.17))
  }else webThread(ctx,x,y,X,Y,age,e.hop)
 }else if(k==='bolt'){
  ctx.shadowColor=c;ctx.shadowBlur=9;
  let px=x,py=y;
  for(let i=1;i<=9;i++){
   let t=i/9,nx=x+(X-x)*t,ny=y+(Y-y)*t+(i===9?0:Math.sin(i*8+seed)*16);
   line(px,py,nx,ny,c,8);
   line(px,py,nx,ny,'#fff',2.6);px=nx;py=ny;
  }
 }else if(k==='shot'){
  const tone=e.foe?({2:'#ffc44d',5:'#d571ff',9:'#b9ed51',15:'#ff642d'})[e.source]||c:c;
  if(!landscape.still&&!classicArt&&!e.foe&&e.source===6&&c!=='#73ffe9'){
   strikes.feather(ctx,x,y,X,Y,Math.min(1,r*1.35),c==='#77efff'?Math.sign(Y-y):0)
  }else if(!landscape.still&&fight.enemies.length<24)bolt(ctx,x,y,X,Y,Math.min(1,r*1.35),tone,e.foe?e.source:2);
  else{let t=Math.min(r*1.55,1),dx=X-x,dy=Y-y;
   line(x+dx*(t-.21),y+dy*(t-.21),x+dx*t,y+dy*t,tone,5);ellipse(x+dx*t,y+dy*t,7,7,'#fff7d8')}
 }else if(k==='hit'){
  for(let i=0;i<7;i++){
   let d=seed+i*2.4,u=Math.sin(d),v=Math.cos(d),l=10+32*r;
   line(X+u*l,Y+v*l,X+u*(l+14),Y+v*(l+14),i%2?c:'#fff4cd',3)
  }
 }
 ctx.restore();
}

// Numbers here describe the ability's own effect. Fusions and innate
// effects keep their separate credit and are named when they change a total.
const skillPct=n=>Number(n.toFixed(2))+'%';
const skillValue=(k,n)=>{
 const m=stackScale(n),rate=x=>skillPct(x*m);
 switch(k){
 case 0:return [rate(18),'splash damage'];
 case 1:return [rate(22),'extra direct damage'];
 case 2:return [rate(35),'damage per arc'];
 case 3:return [rate(100),'poison over 2s'];
 case 4:return [rate(30),'ATK healed'];
 case 5:return [rate(28),'extra HP',skillPct(100*(1-Math.pow(.92,m))),'damage resistance'];
 case 6:return [shadowPercent(n)+'%','starting crit chance',shadowCaps[n]+'%','maximum crit chance'];
 case 7:return [rate(12),'starting shield'];
 case 8:return [rate(90),'ATK on extra hit'];
 case 9:return [rate(30),'ATK healed',rate(60),'below half HP'];
 case 10:return [rate(32),'attack speed',rate(25),'move speed'];
 case 12:return [rate(100*burstRate),'ATK per enemy'];
 case 13:return [rate(100*briarRate),'direct HP loss returned'];
 case 15:return [rate(75),'ATK per echo'];
 default:return []
 }
};
function skillText(k,n=1){
 const [v,,b]=skillValue(k,n);
 switch(k){
 case 0:return 'Splash '+v+' damage around each hit.';
 case 1:return 'Chill targets and deal '+v+' extra direct damage.';
 case 2:return 'Arc to two more foes for '+v+' damage each.';
 case 3:return 'Deal '+v+' extra damage as poison over 2s.';
 case 4:return 'Heal the weakest ally for '+v+' of ATK on hit.';
 case 5:return 'Gain '+v+' HP and '+b+' damage resistance.';
 case 6:return shadowText(n);
 case 7:return 'All allies start with a shield worth '+v+' of their HP.';
 case 8:return 'Every other hit adds '+v+' ATK + 3% of enemy max HP (HP bonus capped at 60% ATK).';
 case 9:return 'Direct hits heal '+v+' of ATK, or '+b+' below half HP.';
 case 10:return 'Attack '+v+' faster and move '+b+' faster.';
 case 12:return 'Each basic hit deals an extra '+v+' ATK to every visible enemy.';
 case 13:return 'Return '+v+' of HP lost to direct hits to the attacker.';
 case 15:return 'Every third hit deals '+v+' ATK to two other foes or the lone target.';
 default:return cards[k][1]
 }
}
function skillDetail(k,a){
 if(k===11)return spiritLabel(a);
 const count=a.stacks[k]||1,m=a.m[k];
 if(k===12)return 'Includes the original target and summons. Extra hits and kills do not trigger another pulse.';
 if(k===13&&a.id===8)return 'With '+a.name+'’s armor, '+skillPct(100*(turtleShell.reflection+briarRate*m))+' total before the attacker’s defenses.';
 if(k===13)return 'Excludes shields, splash, poison and reflections. Enemy defenses still apply.';
 if(k===3&&a.has(8))return 'Nightshade doubles this to '+skillPct(200*m)+'.';
 if(k===4&&a.has(10))return 'Bloom doubles this to '+skillPct(60*m)+'.';
 if(k===7&&a.has(10))return 'Bloom doubles this to '+skillPct(24*m)+' before the 75% pack cap.';
 if(k===7)return 'The combined shield caps at 75% of each ally’s HP.';
 if(k===8&&count>1)return 'Only the ATK portion increases.';
 return ''
}
function skillInspect(k,a){
 const note=skillDetail(k,a);
 return skillText(k,a.stacks[k])+(note?'<div class="skillDetail">'+note+'</div>':'')
}
function stackChange(k,n){
 const from=skillValue(k,n),to=skillValue(k,n+1);
 if(n<1||!to.length)return '';
 let line='';
 for(let j=0;j<to.length;j+=2)
  line+='<span><small>'+to[j+1]+'</small><b>'+from[j]+' → '+to[j]+'</b></span>';
 return '<div class="abilityDelta">'+line+'</div>'
}
function skillOffer(k){
 const choices=s.team.filter(h=>fits(h,k,s)).map(h=>rank(h.mods,k));
 const stacked=choices.filter(n=>n>0);
 if(!stacked.length)return {text:skillText(k),label:''};
 const n=stacked[0],from=skillValue(k,n),to=skillValue(k,n+1);
 const same=choices.every(v=>v===n),oneLevel=stacked.every(v=>v===n);
 const label=oneLevel&&from.length===2?(same?'Upgrade':'Stack')+' · '+from[0]+' → '+to[0]:'View upgrades by animal';
 return {text:skillText(k,same?n+1:1),label}
}

// A single growth scale for the draft, pack inspection and the reveal.
// Separate a few overlapping tails and horns on the original shared sheets.
function spriteClip(id,n){
 const [,,W,H,,,points]=bodyCell(id,n);
 return points.length?'clip-path:polygon('+points.map(([x,y])=>(100*x/W)+'% '+(100*y/H)+'%').join(',')+');':''
}
function clipAnimal(a,w,h,g=ctx){
 const [,,W,H,,,points]=bodyCell(a.id,a.stage);
 if(!points.length)return;
 g.beginPath();
 for(const [x,y] of points)g.lineTo((x/W-.5)*w,(y/H-1)*h);
 g.closePath();g.clip()
}
const tierColors=['#c9f6e8','#87f2b9','#89dbff','#efafff','#ffe17d'];
// Only the artwork grows at different rates. All species reach the same
// reference width by Alpha. Never pass these dimensions into Duel.
const hatchlingScale=[.90,.80,1.08,.62,1.08,.90,.80,1,1.03,1.06,.91,1.08];
function growthScale(id,n){
 if(classicArt)return [2,4].includes(id)?1.08:1;
 return 1+(hatchlingScale[id]-1)*[1,.72,.46,0,0][n]
}
const stageWidth=(id,n)=>[105,156,204,250,298][n]*growthScale(id,n);
function evolutionArt(id,n,width,previousWidth){
 const before=previousWidth?sprite(id,n-1,previousWidth,false,'beforeForm'):'';
 const impact=previousWidth&&n>=3?'<i class="impactRing" aria-hidden="true"></i><i class="impactDust" aria-hidden="true"></i>':'';
 return '<div class="evoArt">'+before+sprite(id,n,width,false,'afterForm')+impact+'</div>'
}
function stageRail(id,at=-1,large=false){
 return '<div class="tier stages">'+seq(5,n=>'<div style="--glow:'+tierColors[n]+'" class="'+(n===at?'current':'')+'">'+sprite(id,n,(large?[113,152,188,221,266]:[76,105,135,156,183])[n]*growthScale(id,n))+'<span>'+stages[n]+'</span><small>'+(n===0?'Recruit':milestones[n]+' upgrades')+'</small></div>')+'</div>'
}
function showStages(i){
 const {id,mod}=recruitOffer(i);
 modal('<div class="tag">Evolution path</div><h2>'+beasts[id][0]+'</h2>'+stageRail(id,0)+
 '<p>The first skill counts. Evolve at 3, 5, 7 and 9 skills. Each stage adds health, attack and range.</p>'+
 '<div class="row"><button class="pill dark" onclick="recruitPreview('+i+')">← Attack preview</button><button class="pill" onclick="join('+i+')">'+(mod===null?'Choose species':'Give '+cards[mod][0]+' to '+beasts[id][0])+'</button></div>',true,()=>recruitPreview(i))
}
function progressLabel(n){
 const level=stageOf(n);
 if(level===4)return 'Mythic · '+n+' skills';
 return stages[level+1]+' at '+milestones[level+1]+' · '+n+' / '+milestones[level+1]
}
function dots(h){
 return '<div class="gold small">'+progressLabel(h.mods.length)+'</div>'
}
function counterGuide(){
 return '<p>Counter cards answer the opposing pack you saw yesterday. They can appear on upgrade days, with a guaranteed offer on Day 10 if a matching counter is available. One copy of each per animal. They use no element slots.</p>'+
 '<div class="dual counterGuide">'+counterCards.map(([name,desc,,color],i)=>'<div class="combo">'+icon(counterIds[i])+'<div><b style="color:'+color+'">'+name+'</b><small>Against '+counterLabels[i].toLowerCase()+'</small>'+desc+'</div></div>').join('')+'</div>'
}
function combatNotes(records,index){
 const rows=records.flatMap(r=>index===-1?r.stats:[r.stats[index]]).filter(Boolean);
 const total=k=>rows.reduce((v,r)=>v+(r[k]||0),0);
 const values=[['denied','healing denied',17],['stripped','shield removed',21],['resisted',total('resisted')===1?'debuff resisted':'debuffs resisted',18]].filter(([k])=>total(k)>0);
 return values.length?'<div class="counterStats">'+values.map(([k,text,i])=>'<span>'+icon(i,'tiny')+cards[i][0]+' · '+fmtStat(total(k))+' '+text+'</span>').join('')+'</div>':''
}
function parade(i,team){
 const turn=match.locked[i][0];
 const actors=team.map(h=>info(h));
 const widths=actors.map(a=>{
  const [,,w,h]=bodyCell(a.id,a.stage);
  return Math.min(236*w/h,[125,169,212,251,298][a.stage]*growthScale(a.id,a.stage)*(team.length===1?1.75:team.length===2?1.13:1))
 });
 const scale=Math.min(1,594/widths.reduce((sum,v)=>sum+v,0));
 return '<div class="lineup '+tone(i)+' pets'+team.length+'">'+team.map((h,j)=>{
  const a=actors[j],level=a.stage,growing=turn===j&&!isRecruitDay(match.day)&&evolves(h.mods.length);
  const w=Math.round(widths[j]*scale),accent=tierColors[level];
  const old=growing?Math.round(w*stageWidth(h.id,level-1)/stageWidth(h.id,level)):0;
  return '<button style="--scale:'+Math.max(118,w)+'px;--body:'+w+'px;--glow:'+accent+';--tint:'+a.color+'" class="formUnit rank'+level+(growing?' transforming':'')+'" onclick="inspectAnimal('+i+','+j+')" title="'+a.name+' · '+a.form+'">'+
   evolutionArt(h.id,level,w,old)+
   '<span>'+a.name+'<small>'+(growing?'✦ ':'')+stages[level]+'</small></span></button>'
 }).join('')+'</div>'
}
function selection(i){
 const [j,k]=match.locked[i],p=match.players[i],newPet=isRecruitDay(match.day);
 const h=p.team[newPet?p.team.length-1:j],a=info(h),fresh=a.active.find(f=>f.slice(0,2).includes(k)&&h.mods.filter(n=>n===k).length===1);
 const changed=!newPet&&evolves(h.mods.length);
 const note=[changed?stages[a.stage-1]+' → '+stages[a.stage]:'',fresh?'Fusion · '+fresh[2]:''].filter(Boolean).join('  ✦  ')||(newPet?'Joins the pack':isRare(k)?rareThemes[themeOf(k)]:k>=16?'Counter · '+counterLabels[counterIds.indexOf(k)]:'Upgrade');
 const why=i===1&&match.mode==='ai'&&p.reason?'<div class="reason">Day '+(match.day-1)+' · '+p.reason+'</div>':'';
 const n=a.stacks[k],count=n>1?' ×'+n:'';
 return '<div class="picked '+tone(i)+(changed?' evolved':'')+'">'+icon(k)+'<span><small>'+note+'</small><b>'+a.name+' + '+cards[k][0]+count+'</b><em>'+skillText(k,n)+'</em>'+why+'</span></div>'
}
function counterIcon(k,cl){
 if(k===thickHideId)return '<i class="icon counterIcon rune '+cl+'" style="--glow:'+cards[k][3]+'">'+sym('M12 2L21 6V11Q20 18 12 22Q4 18 3 11V6ZM7 8L12 6L17 8M7 12L12 10L17 12M9 16L12 14L15 16',40)+'</i>';
 const i=counterIds.indexOf(k);
 return '<i class="icon counterIcon '+cl+'" style="background-image:var(--counters);background-size:300% 200%;background-position:'+(i%3)*50+'% '+Math.floor(i/3)*100+'%"></i>'
}

const net=createRoomClient();
let practiceReturn=null;
const fileKey='wildshift-rivals-v1',ghostKey=fileKey+'-ghost';
let s=pack(),match=null,home=true,show=null,bossForecast=null,paused=false,sound=true,speed=1,timeout,ac,fight=null,landscape=null;
try{
 const saved=JSON.parse(localStorage.getItem(fileKey));
 if(saved?.players?.length===2&&saved.day<=FINAL&&saved.day>0){match=upgradeMatch(saved);home=false}
}catch{}
function saveMatch(){
 if(match.mode==='online'||match.practice)return;
 try{
  localStorage.setItem(fileKey,JSON.stringify(match));
  if(match.days.length===FINAL)localStorage.setItem(ghostKey,ghostCode(match.days))
 }catch{toast('Storage unavailable. Keep this tab open to finish.')}
}
const playerName=i=>match.mode==='online'?(i===match.turn?'You':'Friend'):i===0?(match.mode==='local'?'Player 1':'You'):match.mode==='local'?'Player 2':match.mode==='ai'?rivals[match.ai][0]:'Ghost';
const points=d=>stake(d)+(stake(d)===1?' point':' points');
const tone=i=>i?'coral':'jade';
const seal=sym('M12 3L21 6V12Q20 18 12 22Q4 18 3 12V6ZM8 11L11 14L16 9',32);
const volumeIcon=()=>sym('M3 9H7L12 4V20L7 15H3Z '+(sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M22 9L16 15'));
function header(){
 const music=`<button class="pill dark round" id="audio" onclick="audioSettings()" title="Sound settings · M" aria-label="Sound settings">${volumeIcon()}</button>`;
 const help=`<button class="pill dark round" id="help" onclick="guide()" title="How to play" aria-label="How to play">${book}</button>`;
 if(home){hud.innerHTML='<div class="row">'+help+music+'</div><div></div>';return}
 const day=replayDay?.wave??match.day;
 const score=replayDay?(match.days[day-2]?.score??[0,0]):match.score;
 const series=seq(FINAL,j=>{
  const r=replayDay&&j+1>=day?null:match.days[j],d=j+1;
  return `<i title="Day ${d} · ${points(d)}${rareDay(d)?' · Rare pick':''}" class="${r?r.winner<0?'tie':tone(r.winner):d===day?'active':''} ${d===5||d===10||d===15?'gem':rareDay(d)?'rareMark':''}"></i>`
 });
 const teamSide=i=>`<div class="teamScore ${tone(i)}"><span>${playerName(i)}<small>${match.mode==='online'?(i===match.turn?'Your pack':'Online'):match.mode==='local'?'Local':i===0?journalTitle():match.mode==='ai'?'AI rival':'Saved run'}</small></span><b>${score[i]}</b></div>`;
 hud.innerHTML=`<div class="row">${fight?'':help}${music}${!fight&&match.days.length?'<button class="pill dark reportButton" onclick="openReport('+match.turn+')">'+reportGlyph+' Reports</button>':''}</div>
 <div class="score frame">${teamSide(0)}<div class="roundDay"><strong>Day ${day} <small>/ 15</small></strong><div class="gems">${series}</div></div>${teamSide(1)}</div>
 <div class="row">${fight?'<button id="skip" class="pill dark" onclick="finishFast()">Skip battle ›</button>':'<button class="pill dark" id="newMatch" onclick="menu()">'+(match.practice?'Exit practice':'Match menu')+'</button>'}</div>`
}
function render(){
 hide();arena.hidden=true;camp.hidden=false;overlay.innerHTML='';
 setRosterArt(!home&&!!match?.classic);
 if(!home)journalRecord(match);
 world.classList.toggle('gilded',journalStyle('gilded'));
 camp.style.cssText=home?'':arenaStyle(match.day);
 s=home?pack():match.players[match.turn];header();sfx.environment();
 camp.className=home?'lobby':match.screen;
 if(home){lobby();net?.decorateLobby();return}
 if(match.mode==='online'&&net.draw())return;
 saveMatch();
 if(match.screen==='pass')return pass();
 if(match.screen==='pick')return draftDay();
 if(match.screen==='versus')return versus();
 recap()
}
function lobby(){
 const resume=match&&match.days.length<FINAL;
 camp.innerHTML=`<div class="heroWrap">${livingLobby()}
 <div class="brand"><div class="wings">WILDPACK</div><h1>Rivals</h1><span class="epoch">Prehistoric</span><p>Twelve species · Fifteen days · One crown</p>
 <div class="homeGuide row"><button class="pill journalOpen" id="collection" aria-label="Field guide and collection" onclick="journalOpen()">${book} Field Guide</button>
 <button class="pill journalOpen" id="trophyRoom" onclick="trophyRoom()">${fieldIcon('cup')} Trophy room${findBadge()}</button></div></div>
 <div class="lobbyBox">${resume?'<button class="play resume" onclick="home=false;render()">Resume Day '+match.day+' · '+match.score.join(' – ')+'</button>':''}
 <div class="modes">
 <button class="frame mode" id="ai" onclick="chooseAI()">${face(4,2)}<span><b>Play vs AI</b><small>Choose one of six rivals</small></span><strong>›</strong></button>
 <button class="frame mode" id="local" onclick="begin('local')">${face(1,3)}<span><b>Pass &amp; play</b><small>Two players · One device</small></span><strong>›</strong></button>
 <button class="frame mode" id="ghost" onclick="ghostMenu()">${face(3,3)}<span><b>Ghost duel</b><small>Face a saved rival pack</small></span><strong>›</strong></button>
 </div>
 <div class="lobbyNote">${resume?'Your match is saved on this device.':match?'<button class="pill dark" onclick="home=false;render()">Last match · '+match.score.join(' – ')+' &nbsp; ›</button>':'<button class="pill dark" onclick="rareGuide()">View all '+rareIds.length+' rare mutations ›</button>'}</div></div></div>`
}
function menu(){
 if(match?.mode==='online')return net.leave();
 if(match?.practice){match=practiceReturn;practiceReturn=null}
 home=true;render()
}
function chooseAI(){
 modal(`<div class="tag">Solo match</div><h2>Choose your rival</h2><p>Pick your species, then its first ability. Your rival picks in secret.</p><div class="rivals">${rivals.map(([name,desc,id],i)=>`<button class="rival" data-ai="${i}" onclick="begin('ai',${i})">${face(id,2)}<span><h3>${name}</h3><small>${desc}</small></span></button>`).join('')}</div><button class="play" onclick="begin('ai',rnd(6))">Random rival</button>`)
}
function begin(mode,ai=4,ghost=null){
 const start=()=>{match=makeMatch(mode,ai,ghost,trialFormat);home=false;render()};
 if(!match||match.days.length===FINAL)return start();
 modal(`<div class="tag">Day ${match.day} · ${match.score.join(' – ')}</div><h2>Replace this match?</h2><p>Starting on Day 1 will replace your saved match. Your collection stays unlocked.</p><div class="row"><button class="pill" onclick="hide()">Cancel</button><button class="pill dark" id="replace">New match</button></div>`);
 $('replace').onclick=start
}
function ghostMenu(){
 let recent='';try{recent=localStorage.getItem(ghostKey)||''}catch{}
 modal(`<div class="tag">Ghost duel</div><h2>Challenge a saved pack</h2><p>Paste a friend’s code to fight their actual picks from Days 1–15. Finish a match to make your own code.</p>
 <input id="code" aria-label="Challenge code" maxlength="90" spellcheck="false" placeholder="RARE3-…" autocomplete="off">
 <div id="feedback" role="status"></div><div class="row">${recent?'<button id="lastGhost" class="pill dark">Use my last run</button>':''}<button class="play" id="useCode">Play ghost</button></div>`);
 if(recent)$('lastGhost').onclick=()=>{$('code').value=recent;$('feedback').textContent='Your last completed pack is ready.'};
 $('useCode').onclick=()=>{try{begin('ghost',0,parseGhost($('code').value))}catch{$('feedback').textContent='That code is incomplete or invalid. Check all 15 days.'}};
 $('code').onkeydown=e=>{if(e.key==='Enter')$('useCode').click()};$('code').focus()
}
function share(side=match.mode==='online'?match.turn:0){
 modal(`<div class="tag">Ghost duel</div><h2>Share ${match.mode==='local'?'Player '+(side+1)+'’s':'your'} pack</h2><p>Send this code to a friend with Wildpack Rivals. They can choose <b>Ghost duel</b> to play against your 15 daily builds.</p>
 <input id="code" aria-label="Your challenge code" readonly value="${ghostCode(match.days,side)}"><div id="feedback" role="status"></div>
 <div class="row">${match.mode==='local'?'<button class="pill dark" onclick="share('+(1-side)+')">Switch player</button>':''}<button class="play" id="copy">Copy code</button></div>`);
 $('code').select();$('copy').onclick=async()=>{
  $('code').select();
  try{await navigator.clipboard.writeText($('code').value);$('feedback').textContent='Copied!'}
  catch{$('feedback').textContent=document.execCommand('copy')?'Copied!':'Press Ctrl+C to copy the selected code.'}
 }
}
function pass(){
 camp.innerHTML=`<div class="handoff frame"><div class="tag">Day ${match.day} · Private pick</div><h1>Pass to ${playerName(match.turn)}</h1><p>${match.turn?'Player 1 has locked in. Their pick stays hidden until you choose.':'Player 2 should look away while you choose.'}</p><button class="play" id="ready" onclick="match.screen='pick';render()">I’m ready</button></div>`
}
function guide(tab=0){
 const headings=['Rules','Fusions','Synergies','Counters'];
 const rules=()=>`<div class="rulesText"><h3>Win the most points in 15 days</h3>
 <div class="stakes">${['Days 1–4','Days 5–9','Days 10–14','Day 15'].map((d,i)=>'<div>'+d+'<b>'+points([1,5,10,15][i])+'</b></div>').join('')}</div>
 <p>On Days 1, 2 and 5, choose one of three species. That choice is final. Pick one of three abilities for your new companion. This counts as your daily upgrade. On Days 6 and 11, take a rare mutation. Each rare can be picked once per pack. On other days, give one skill to one animal.</p><p>Start with two rerolls and earn one after every two battles, win or lose. Rerolls replace only the current choices. Unused rerolls carry over. Rare mutations can’t be rerolled.</p>
 <p>Inspect the last battle’s packs before you pick. Both sides heal fully each day, win or lose. Animals evolve at 3, 5, 7 and 9 skills, counting their first one. Each stage all three reach grants 10% pack HP and attack. Two elements per animal, plus mutations and counters.</p>
 <p>The last pack standing wins. After 45 seconds, the pack with the higher fraction of original companion HP wins. A draw awards no points. A tied match shares the crown.</p>
 <p>Space pauses. Use 1, 2 or 4 for speed and M for sound. After each fight, choose any completed day on the results screen to see its stats or replay the duel.</p></div>`;
 const fusion=()=>'<div class="dual">'+fusions.map(([a,b,n,t])=>'<div class="combo"><div class="row">'+icon(a,'tiny')+icon(b,'tiny')+'<b>'+n+'</b> '+cards[a][0]+' + '+cards[b][0]+'</div>'+t+'</div>').join('')+'</div>';
 const pages=[rules,fusion,linkGuide,counterGuide];
 // Keep a single frame while browsing. Reopen with a fresh snapshot of this player's pack.
 modal(`<h2>Wildpack Rivals</h2><div class="row guideTabs">${headings.map(h=>'<button class="pill dark">'+h+'</button>').join('')}</div><div class="guidePages"></div>`);
 const tabs=panel.querySelectorAll('.guideTabs button'),host=panel.querySelector('.guidePages');
 const viewed=[];
 let current=-1;
 function select(i){
  if(current===i)return;
  if(current!==-1)viewed[current].hidden=true;
  if(!viewed[i]){
   const page=document.createElement('div');
   page.className='guidePage';
   page.innerHTML=pages[i]();
   host.appendChild(page);viewed[i]=page
  }
  current=i;viewed[i].hidden=false;
  tabs.forEach((b,k)=>{b.classList.toggle('dark',k!==i);b.setAttribute('aria-pressed',String(k===i))})
 }
 tabs.forEach((b,i)=>b.onclick=()=>select(i));
 if(!classicArt&&!home&&match.screen==='pick'){
  panel.querySelector('.guideTabs').insertAdjacentHTML('beforeend','<button class="pill dark" onclick="openPinnedGoal()">Field Guide ›</button>')
 }
 select(tab)
}
function inspectAnimal(side,index){
 const p=match.players[side],h=p.team[index],a=packInfo(p,h);
 const together=packLinks(p.team).filter(l=>l.from===index||l.to===index);
 modal(`<div class="tag">${playerName(side)} · ${stages[a.stage]} · ${a.role}</div><h2 style="color:${a.color}">${a.form} ${a.name}</h2>
 <div class="row">${face(h.id,a.stage)}<div>${statLine(a)}<p>Range ${a.range} · Speed ${Math.round(a.speed)} · Pack bonus +${packBonus(p.team)}%</p>${badges(h)}${dots(h)}</div></div>
 <p>${a.text}</p>${stageRail(h.id,a.stage)}
 <div class="dual">${a.stacks.map((n,i)=>n?`<div class="combo"><div class="row">${icon(i,'tiny')}<b>${cards[i][0]} ×${n}</b></div>${skillInspect(i,a)}</div>`:'').join('')}</div>
 ${a.active.map(f=>'<p><b class="gold">'+f[2]+'</b> · '+f[3]+'</p>').join('')}
 ${together.map(l=>inspectLink(p.team,l)).join('')}
 <button class="pill band" onclick="hide()">Close</button>`)
}
function roster(i){
 const p=match.players[i];
 const pet=(h,j)=>{
  const a=packInfo(p,h);
  return `<button class="miniPet" onclick="inspectAnimal(${i},${j})">${face(h.id,a.stage)}<span>${a.name}<small style="color:${a.color}">${stages[a.stage]} · ${h.mods.length}</small><small class="petForm">${a.form}</small></span></button>`
 };
 return `<div class="rosterBar ${tone(i)}"><div class="row spread"><b>${playerName(i)}</b><small>${match.screen==='pick'?'Day '+(match.day-1)+' build':'Pack bonus +'+packBonus(p.team)+'%'}</small></div><div class="pets">${p.team.map(pet).join('')}</div></div>`
}
function draftDay(){
 if(s.rareFormat)return rareDraft();
 const d=match.day;
 if(isRecruitDay(d))return draftRecruit();
 const title='Choose an upgrade';
 const turn=match.mode==='local'?playerName(match.turn)+' · ':'';
 const skillCard=k=>{
  const [name]=cards[k],{text:desc,label}=skillOffer(k),combines=s.team.some(h=>fits(h,k,s)&&!h.mods.includes(k)&&fusions.some(([a,b])=>a===k&&h.mods.includes(b)||b===k&&h.mods.includes(a)));
  return `<button class="frame choice prize" data-reward="${k}" onclick="pickPreview(${k})"><div class="artBox">${icon(k)}<span class="tag">${k<8?'Element':k>=16?'Counter':'Mutation'}</span>${synergyTag(partnerOptions(k).flat())}</div><h2>${name}</h2><div class="itemText">${desc}</div><div class="extra">${k>=16?'Counters '+counterLabels[counterIds.indexOf(k)].toLowerCase():combines?'✦ Fusion available':label||'Choose a recipient'}</div></button>`
 };
 camp.innerHTML=`<div class="draftBoard">
 <div class="tag">${turn}Day ${d} · ${points(d)} at stake</div><h1>${title}</h1>
 <div class="hand">${s.options.map(skillCard).join('')}</div>
 <div class="row draftActions"><button class="pill dark" onclick="guide(1)">Fusions</button>
 ${rerollButton('upgrades')}
 <button class="pill dark" onclick="guide(2)">Synergies</button><button class="pill dark" onclick="guide(3)">Counters</button></div>
 <div class="compare">${roster(0)}${roster(1)}</div></div>`
 fieldHints()
}
function swap(){if(match.mode==='online')return net.action('roll');if(match.screen==='pick'&&reroll(s)){sfx.ui('shuffle');render()}}

function applyPick(k,j){if(s.phase==='upgrade')lockIn([j,k])}
function lockIn(choice){
 if(match.mode==='online')return net.action('pick',choice);
 const before=isRecruitDay(match.day)?0:s.team[choice[0]].mods.length;
 if(!commit(match,choice))return;
 sfx.ui(!before?'join':'upgrade');render()
}
function versus(){
 camp.style.cssText=arenaStyle(match.day);
 const p=match.players;
 camp.innerHTML=`<div class="versusMeta"><div class="tag">Both picks locked</div><h1>Day ${match.day} · ${points(match.day)}</h1></div>
 <div class="armies">${parade(0,p[0].team)}<div class="clash">VS</div>${parade(1,p[1].team)}</div>
 <div class="reveal">${selection(0)}<button class="play" id="battle" onclick="startBattle()">${swords} Battle</button>${selection(1)}</div>
 <div class="compare">${roster(0)}${roster(1)}</div>`
 const changed=camp.querySelector('.transforming');
 if(changed)sfx.evolution(!!camp.querySelector('.impactRing'))
}
function passDay(){
 if(match.mode==='online')return net.action('next');
 if(match.day===FINAL)return;
 advanceMatch(match);render()
}
function recap(){
 const final=match.day===FINAL,last=match.days.length-1;
 const champion=match.score[0]===match.score[1]?-1:match.score[0]>match.score[1]?0:1;
 const totals=last>0&&match.days.every(d=>d.reports.every(r=>r.report));
 const options=match.days.map((d,j)=>'<option value="'+j+'">Day '+d.wave+' · '+(d.winner<0?'Draw':playerName(d.winner)+' +'+stake(d.wave))+'</option>').reverse().join('');
 const picker=totals?'<label class="scoreView">Battle history<select id="scoreView" aria-label="Results to show"><option value="-1">Match totals · '+(last+1)+' days</option>'+options+'</select></label>':'';
 const next=match.day+1;
 const hint=final?(totals&&!match.classic?mvpHighlight():'Share your ghost to challenge a friend to all 15 days.'):
  (match.day%2===0?'<b class="gold">+1 reroll each</b>　·　':'')+'Both packs heal fully. Tomorrow’s duel is worth '+points(next)+'.';
 const celebrate=final?champion:match.days[last].winner;
 camp.innerHTML=`<div class="outcome ${final?'champion':''}">${picker}<div id="verdict"></div>
 <div class="twoSides"></div>
 <div class="row endBtns"><button class="pill dark" id="replayDay"></button>
 ${match.classic?'':'<button class="pill dark" onclick="journalOpen()">Collection ›</button>'}
 ${final&&totals&&!match.classic?'<button class="pill honorsButton" id="awards" onclick="matchAwards()">'+fieldIcon('cup')+' Awards</button>':''}
 ${final?'<button class="play" id="share" onclick="share()">Share ghost</button><button class="pill" onclick="menu()">New match</button>':
 '<button class="play" id="next" onclick="passDay()">Day '+next+' · '+(isRecruitDay(next)?'Recruit':rareDay(next)?'Rare mutation':'Upgrade')+' ›</button>'}</div>
 <p class="hint">${hint}</p>${match.classic||match.practice?'':findNotice(final)}</div>
 ${celebrate<0||minimized()?'':seq(final?65:24,i=>'<i class="paper" style="left:'+fleck(i)*100+'%;background:'+['#ffe285','#fff5e3','#ff7653','#68ffd8'][i%4]+';animation-delay:-'+fleck(80+i)*4+'s"></i>')}`;
 function paint(pos){
  const total=pos<0,d=match.days[total?last:pos],full=total&&final;
  const victor=full?champion:total?-1:d.winner;
  const won=victor===match.turn&&match.mode!=='local';
  const headline=total&&!full?'Match so far':victor<0?(full?'Shared crown':'Draw'):won?(full?'You won the match!':'Victory!'):playerName(victor)+(full?' wins the match!':' wins!');
  const msg=total?(full?'Final score':'Score')+' · '+match.score.join(' – '):'Day '+d.wave+' · '+d.time.toFixed(1)+'s'+(d.timeout?' · Time limit':'');
  const wins=side=>match.days.filter(r=>r.winner===side).length;
  const subtitle=total?'Duels won　'+wins(0)+' – '+wins(1):d.winner<0?'No points awarded':playerName(d.winner)+' +'+points(d.wave);
  $('verdict').innerHTML=(full?podium(victor):'')+'<div class="tag">'+msg+'</div><h1 class="'+(headline.length>19?'longTitle':'')+'">'+headline+'</h1><div class="award">'+subtitle+'</div>';
  const sideTable=i=>{
   const team=d.teams[i],rows=total?match.days.map(day=>({...day.reports[i],time:day.time})):[];
   const stats=total?team.map((h,j)=>({...sumReports(rows,j),id:h.id})):d.reports[i].report;
   const values=team.map((_,j)=>total?{damage:sumStat(stats[j].damage),heal:sumStat(stats[j].heal),kills:stats[j].kills}:d.reports[i].stats[j]);
   const best=Math.max(1,...values.map(t=>t.damage));
   const list=team.map((h,j)=>{
    const a=info(h),stat=values[j];
    return `<button class="resultRow" onclick="openReport(${i},${j},${pos})"><span>${face(a.id,a.stage)}<span>${a.name}<small style="color:${a.color}">${a.form}</small></span></span><span>${fmtStat(stat.damage)}<i style="width:${100*stat.damage/best}%"></i></span><span>${fmtStat(stat.heal)}</span><span>${total?stat.kills:d.reports[i].hp[j]}</span></button>`
   }).join('');
   return `<div class="frame resultsSide ${tone(i)}"><div class="row spread"><h3>${playerName(i)}</h3><button class="pill dark" onclick="openReport(${i},-1,${pos})">${reportGlyph} Ability details</button></div>
   <div class="resultRow tag"><span>Companion</span><span>Damage</span><span>Healed</span><span>${total?'Kills':'HP left'}</span></div>${list}${damageLeaders(stats)}</div>`
  };
  camp.querySelector('.twoSides').innerHTML=sideTable(0)+sideTable(1);
  $('replayDay').innerHTML=playGlyph+' Replay'+(totals?' Day '+d.wave:'');
  $('replayDay').onclick=()=>startBattle(true,d)
 }
 const position=totals&&final?-1:last;
 if(totals){
  $('scoreView').value=String(position);
  $('scoreView').onchange=e=>paint(Number(e.target.value))
 }
 paint(position)
}
// Use the report's pack-wide damage buckets and reconcile rounding before
// filtering. The numbers match the report even when two animals share a skill.
function topSkills(members){
 const sums={};
 for(const m of members||[])for(const [name,amount] of Object.entries(m.damage))addCredit(sums,name,amount);
 return reportRows(sums).filter(r=>r.name!=='Basic attack'&&r.value>0).slice(0,3)
}
function damageLeaders(members,spotlight=false){
 const top=topSkills(members);
 if(!top.length)return spotlight?'':'<div class="noSkill">No skill damage this round</div>';
 const tiles=top.map(({name,display,value})=>{
  const owners=members.filter(m=>m.damage[name]>0).map(m=>beasts[m.id][0]);
  const {art,color}=sourceLabel(name);
  const label=display?fmtStat(display):'&lt;1';
  return `<div class="leaderItem" style="--ink:${color};--fill:${100*value/top[0].value}%">
   <div class="skillArt">${art}</div><div class="leaderWords"><b>${safeReport(name)}</b>
   ${spotlight?'<small>'+owners.join(' · ')+'</small>':''}</div>
   <strong>${label}${spotlight?'<small>DMG</small>':''}</strong></div>`
 }).join('');
 return `<section class="leaders${spotlight?' damagePodium':''}" aria-label="Top skills by damage">
  <div class="leaderLabel">${spotlight?'Your pack · ':''}Top skill damage${spotlight?' this round':''}</div>
  <div class="leaderList">${tiles}</div></section>`
}

// One embedded bank keeps the offline game portable. All timing below uses the audio
// clock, so an accelerated battle never changes a recording's pitch or duration.
const mixKey=fileKey+'-audio',levels={master:79,battle:85,hits:42,scenes:82,ui:71,ambience:56,music:64};
try{
 const prefs=JSON.parse(localStorage.getItem(mixKey));
 if(prefs){
  for(const k of Object.keys(levels))if(Number.isFinite(prefs[k]))levels[k]=clamp(prefs[k],0,100);
  // Respect the former combined combat setting, including zero.
  if(!Number.isFinite(prefs.hits))levels.hits=Math.round(levels.battle*42/85);
  sound=prefs.on!==false
 }
}catch{}
const sfx=(()=>{
 const cues={"thump": [0.07, 0.48], "hide": [0.62, 0.419], "punch": [1.109, 0.465], "claw": [1.644, 0.35], "slash": [2.064, 0.39], "rake": [2.524, 0.31], "wood": [2.904, 0.403], "bark": [3.377, 0.401], "bite": [3.848, 0.41], "snap": [4.328, 0.5], "knock": [4.898, 0.282], "arrow": [5.25, 0.477], "shield": [5.797, 0.44], "bash": [6.307, 0.729], "boom": [7.106, 2.864], "stomp": [10.04, 0.604], "flick": [10.714, 0.198], "flight": [10.982, 0.355], "cut": [11.407, 0.25], "zap": [11.727, 0.733], "spark": [12.53, 0.287], "crack": [12.887, 0.813], "title": [13.77, 3.149], "rise": [16.989, 0.759], "slam": [17.818, 1.922], "flame": [19.81, 2.63], "flare": [22.51, 0.635], "shatter": [23.215, 2.427], "ice": [25.712, 0.435], "tinkle": [26.217, 1.011], "crunch": [27.298, 0.465], "sparkle": [27.833, 0.596], "spray": [28.499, 0.633], "web": [29.202, 0.383], "acid": [29.655, 0.441], "poison": [30.166, 0.731], "gale": [30.967, 2.84], "gush": [33.877, 0.657], "click": [34.604, 0.171], "tick": [34.845, 0.192], "tap": [35.107, 0.224], "shuffle": [35.401, 1.538], "draw": [37.009, 0.351], "coins": [37.43, 1.03], "shine": [38.53, 3.41], "glint": [42.01, 0.97], "treasure": [43.05, 3.265], "grunt": [46.385, 0.69], "boar": [47.145, 1.538], "roots": [48.753, 3.143], "tiger": [51.966, 3.371], "dragon": [55.407, 3.028], "wolf": [58.505, 3.349], "crowd": [61.924, 4.018], "bell": [66.012, 2.508], "cheer": [68.59, 6.925], "win": [75.585, 5.261], "rush": [80.916, 2.488], "hooves": [83.474, 3.38], "stream": [86.974, 4.28], "hiss": [91.424, 5.312], "embers": [96.856, 1.6], "forest": [98.576, 15.391], "air": [114.137, 5.85], "duel": [120.157, 24.0], "pursuit": [144.327, 24.0]};
 let bank,main,compressor,ready,bgDay,seed=503132,ducksUntil=0;
 const buses={},active=new Set(),gates=new Map(),recent={};
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const between=(a,b)=>a+(b-a)*rand();
 const choose=(arr,key=arr[0])=>{
  let i=Math.floor(rand()*arr.length);
  if(i===recent[key])i=(i+1)%arr.length;
  recent[key]=i;return arr[i]
 };
 function load(){
  if(!window.OfflineAudioContext||!window.AudioContext)return;
  const decoder=new OfflineAudioContext(2,1,44100);
  ready=fetch('./bank.mp3').then(r=>r.arrayBuffer()).then(bytes=>decoder.decodeAudioData(bytes)).then(w=>{bank=w;if(main)environment()}).catch(()=>{});
 }
 function smooth(param,to,duration=.04){
  const t=ac.currentTime;
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
  else{const now=param.value;param.cancelScheduledValues(t);param.setValueAtTime(now,t)}
  param.linearRampToValueAtTime(to,t+duration)
 }
 function volume(save=false){
  if(main){
   smooth(main.gain,sound&&!document.hidden?levels.master/100:0,.035);
   for(const key in buses)smooth(buses[key].gain,(levels[key]/100)**1.35)
  }
  if(save)try{localStorage.setItem(mixKey,JSON.stringify({...levels,on:sound}))}catch{}
 }
 function unlock(context){
  if(!window.AudioContext)return;
  if(!main){
   try{
    ac=context||new AudioContext({latencyHint:'interactive'});
    main=ac.createGain();main.gain.value=0;
    compressor=ac.createDynamicsCompressor();
    compressor.threshold.value=-11;
    compressor.knee.value=8;compressor.ratio.value=5;compressor.attack.value=.003;compressor.release.value=.17;
    main.connect(compressor).connect(ac.destination);
    for(const category of ['battle','scenes','ambience','ui','music']){
     const node=buses[category]=ac.createGain();node.gain.value=0;node.connect(main)
    }
    // Tame the hard treble edges of repeated contacts independently of skill cues.
    const hits=buses.hits=ac.createGain(),tone=ac.createBiquadFilter();
    hits.gain.value=0;tone.type='highshelf';tone.frequency.value=2750;tone.gain.value=-3;
    hits.connect(tone).connect(main);
    volume();environment()
   }catch{return}
  }
  if(ac?.state==='suspended'&&ac.resume)ac.resume().catch(()=>{})
 }
 function available(){return main&&bank&&sound&&!document.hidden}
 function fade(group,sec=.06){
  if(!main)return;
  for(const v of active){
   if((group!==v.group&&group!=='all')||v.ending)continue;
   v.ending=true;
   if(v.start>=ac.currentTime){v.src.stop();continue}
   smooth(v.node.gain,0,sec);v.src.stop(ac.currentTime+sec+.01)
  }
 }
 function sample(name,vol,rate=1,pan=0,wait=0,group='battle',bus=group,loop=false){
  if(!bank||!main||(!loop&&!available())||!cues[name])return;
  const t=ac.currentTime+wait,[offset,full]=cues[name];
  const impact=bus==='hits';
  const length=full/rate;
  const span=impact?Math.min(length,group==='preview'?.255:.213):group==='check'?Math.min(length,.95):length;
  const src=ac.createBufferSource(),node=ac.createGain();
  src.buffer=bank;src.playbackRate.value=rate;
  src.connect(node);
  if(pan&&ac.createStereoPanner){
   const lr=ac.createStereoPanner();lr.pan.value=clamp(pan,-.75,.75);node.connect(lr).connect(buses[bus])
  }else node.connect(buses[bus]);
  const item={group,src,node,start:t,ending:false};
  active.add(item);src.onended=()=>{active.delete(item);src.disconnect();node.disconnect()};
  node.gain.setValueAtTime(0,t);
  node.gain.linearRampToValueAtTime(vol,t+(group==='score'?.23:loop?.77:.002));
  if(loop){src.loop=true;src.loopStart=offset;src.loopEnd=offset+full;src.start(t,offset+(group==='score'?(4*((replayDay?.wave??s.wave)%6)+(landscape?.age||0))%full:0))}
  else{
   const end=t+span;
   const release=impact?.09:group==='check'?.36:.015;
   node.gain.setValueAtTime(vol,end-Math.min(span*.65,release));
   node.gain.linearRampToValueAtTime(0,end);
   src.start(t,offset);src.stop(end)
  }
 }
 function environment(){
  if(!bank||!main)return;
  const day=replayDay?.wave??s.wave,zone=regionIndex(day);
  const style=show?'show':fight&&!paused?'action':'rest';
  const key=zone+style+(home?'menu':'');
  if(key===bgDay)return;
  fade('bed',.52);fade('score',.21);bgDay=key;
  if(fight&&!fight.done&&!show&&!paused)sample(isBossDay(day)?'duel':'pursuit',.456,1,0,0,'score','music',true);
  if(show)return;
  const bed=(n,v,r)=>sample(n,v*(fight&&!paused?.8:1),r,0,0,'bed','ambience',true);
  if(zone===0){bed('air',.14,.78);bed('hiss',.058,.65)}
  if(home)sample('pursuit',.16,.82,0,0,'score','music',true);
  if(zone===1){bed('stream',.123,.88);bed('forest',.094,.74)}
  if(zone===2){bed('air',.18,.8);bed('hiss',.052,.74)}
  if(zone===3){bed('hiss',.134,.57);bed('air',.111,.53)}
 }
 function allow(name,gap){
  const t=ac.currentTime;
  if((gates.get(name)??-1)>t)return false;
  gates.set(name,t+gap);return true
 }
 function ui(name){
  if(!available())return;
  const play=(cue,v,r=1,d=0)=>sample(cue,v,r,0,d,'ui');
  if(name==='click')play(choose(['tap','click','tick']),.24,between(.88,1.09));
  if(name==='card'){play('draw',.19,between(.93,1.08));play('tap',.15,.83)}
  if(name==='shuffle'){play('shuffle',.25,1.23);play('flight',.15,.89)}
  if(name==='join'){play('treasure',.31,1.08);play('glint',.086,1.14,.125)}
  if(name==='upgrade'){play('coins',.2,1.08);play('click',.16,.86)}
  if(name==='relic'){play('coins',.184,.79);play('shine',.112,1.14,.243)}
  if(name==='path')play('knock',.19,[1.46,1.12,.87][s.risk]);
 }
 function evolution(heavy,group='ui'){
  if(!available())return;
  const cue=(name,gain,pitch,delay)=>sample(name,gain,pitch,0,delay,group,'scenes');
  cue('rise',.23,1.4,0);
  cue('glint',.15,1.14,.43);
  if(heavy)cue('stomp',.32,.78,minimized()?.12:.78)
 }
 function check(category){
  fade('check',.08);
  if(category==='music')sample('pursuit',.45,1,0,0,'check','music');
  else if(category==='scenes')sample('crowd',.251,1,0,0,'check','scenes');
  else if(category==='hits')sample('bite',.25,1,0,0,'check','hits');
  else if(category==='battle')sample('shatter',.276,1,0,0,'check','battle');
  else if(category!=='ambience')ui('click')
 }
 function arrive(boss){
  gates.clear();ducksUntil=0;
  fade('preview');fade('ui',.14);
  environment();
  if(!available())return;
  sample('flight',.127,.88);
  sample('rush',boss?.131:.109,1.21,0,.09)
 }
 function scene(type,day){
  fade('report');fade('battle',.14);fade('ui',.11);fade('preview');fade('scene',.13);environment();
  const play=(cue,v,r=1,d=0,p=0)=>sample(cue,v,r,p,d,'scene','scenes');
  if(type==='intro'){
   const i=regionIndex(day);
   play('crowd',.276,1);
   play('title',.484,1,.053);
   play(['boar','roots','tiger','dragon'][i],[.41,.48,.41,.307][i],(day>20?.857:.96)*[1,1.1,1,.98][i],[.99,.682,.76,.84][i],.198);
   if(i===1)play('bite',.23,.68,1.05,.226);
   play('bell',.227,1,2.81,-.114);
  }else{
   const finale=day===DAYS;
   sample('win',.65,1,0,.028,'scene','music');
   play('cheer',.199,1,.14);
   play('glint',.037,1.09,1.07);
   for(let i=0;i<(finale?7:4);i++){
    const at=.34+i*.72+between(-.063,.074);
    play('stomp',.091,between(1.07,1.56),at,i%2?.54:-.54);
    play('spray',.042,between(.79,1.16),at+.06,i%2?.57:-.57)
   }
   if(finale)play('shine',.089,1.042,3.18)
  }
 }
 function endScene(){
  fade('scene',.19);environment();
  if(fight&&!fight.done)arrive(true)
 }
 function result(win,parade){
  fade('score',.45);
  if(!available())return;
  if(!win){
   fade('battle',.16);
   sample('gush',.34,.61,0,.02,'report','scenes');
   sample('wood',.266,.55,0,.195,'report','scenes');
  }else if((replayDay?.wave??match.day)===FINAL){
   sample('win',.45,1,0,0,'report','music');sample('cheer',.11,1,.15,0,'report','scenes')
  }else if(!parade){
   sample('treasure',.313,1,0,.26,'report','scenes');
   sample('glint',.082,.95,0,.525,'report','scenes')
  }
 }

 function signature(id,preview=false){
  if(!available())return;
  const blast=(n,v,r=1,d=0,p=0)=>sample(n,v*(preview?.46:.522),r,p,d,preview?'preview':'battle','battle');
  ducksUntil=ac.currentTime+.84;
  switch(id){
   case 12:blast('boom',.68,.926);blast('bite',.368,.75);blast('hooves',.382,1.55,.05);break;
   case 13:blast('roots',.49,1.53);blast('crunch',.38,.89);blast('poison',.281,1.17,.183,-.36);blast('acid',.138,.92,.36,.37);break;
   case 14:blast('shatter',.571,.99);blast('gale',.32,1.23);blast('tinkle',.213,.87,.28,.34);break;
   case 15:blast('flame',.503,1.11);blast('gush',.373,.918);blast('embers',.328,1.23,.23,-.18);break;
  }
 }
 function warning(){
  if(available()&&allow('warning',1.06)){
   const duration=landscape.boss?.cool||.81;
   ducksUntil=ac.currentTime+duration/speed;
   sample('rise',.314,clamp(.91*speed/duration,.74,2.24));
   sample('tinkle',.055,.78,-.18)
  }
 }
 function strike(a,h,x,scale=1,preview=false){
  const space=clamp((x-720)/1200,-.54,.54);
  // Make the contact one sound. Keep accents tight to its onset.
  const voice=(name,gain,rate=1,delay=0)=>sample(name,gain*scale,rate*between(.95,1.05),space,delay,preview?'preview':'battle','hits');
  const sp=a.id,claw=()=>choose(['rake','slash','claw']),blow=()=>choose(['thump','hide','punch']),hard=()=>choose(['bite','wood','bark']);
  if(!a.ally){
   if(a.boss){
    const hit=['bash','wood','ice','flare'][sp-12];
    voice(hit,.33,h%2?.945:.809);
    voice(blow(),.136,.91,.008);
   }else if(sp===2||sp===7)voice('flick',.182,1.06);
   else if(sp===5||sp===9)voice(choose(['spark','flick']),.155,1.13);
   else if(sp===4)voice('shield',.158,1.09);
   else if(sp===3||sp===10)voice(claw(),.185,1.31);
   else if(sp===0||sp===11||sp===8)voice(h===1?hard():blow(),.242,.88);
   else voice(choose(['hide','bark','cut']),.15,1.257);
   return
  }
  if(sp===9)voice(hard(),.27,.73);
  else if(sp===10)voice(claw(),.22,.9);
  else if(sp===0||sp===7)voice(h%3?hard():blow(),.259,sp===0?1.22:.93);
  else if(sp===1)voice(claw(),.239,1.42);
  else if(sp===3)voice(choose(['cut','flick','draw']),.201,1.22);
  else if(sp===5)voice(h%3?'cut':'gush',.218,1.16);
  else if(sp===6)voice(choose(['flight','cut','flick']),.219,1.32);
  else if(sp===8)voice(choose(['bash','bark','bite']),.232,1.15);
  else if(sp===2&&h%4===1||sp===4&&h%3===0){voice('stomp',.374,.98);voice('bark',.15,.91,.008)}
  else voice(blow(),.29,sp===2?1:.91);
  const m=a.m||[];
  if(!preview&&!allow('element',speed===1?.465:.66))return;
  const options=[];
  if(m[0])options.push(['flare',.193,1.54]);
  if(m[1])options.push(['ice',.184,1.48]);
  if(m[2])options.push([h%2?'zap':'spark',.154,h%2?1.165:1.39]);
  if(m[3])options.push(['spray',.126,1.36]);
  if(m[4]&&h%3===1)options.push(['glint',.087,1.29]);
  if(m[6]&&h%3===2)options.push(['gush',.187,1.45]);
  if(m[8]&&h%2===0)options.push([claw(),.184,1.423]);
  if(m[15]&&h%3===0)options.push(['flight',.18,.83]);
  if(options.length){
   const [name,v,r]=options[(h-1)%options.length];voice(name,v*.64,r,.016)
  }
 }
 function combat(k,a,b,c,crit){
  if(!available())return;
  const rest=ac.currentTime<ducksUntil,level=(rest?.33:1)*(speed===1?1:speed===2?.871:.738);
  const pan=clamp((a.x-720)/1200,-.54,.54);
  if(a.boss&&k==='call'){signature(a.id);return}
  if(k==='down'){
   if(a.boss){
    ducksUntil=ac.currentTime+.82;
    sample('slam',.261,.89);sample(['bash','roots','shatter','flame'][a.id-12],.177,1.25,pan);
   }else if(a.ally&&!a.ghost&&!a.spawned){
    sample('gush',.143,.94,pan)
   }else if(allow('out',.442))sample('hide',.101*level,between(.94,1.14),pan,0,'battle','hits');
   return
  }
  if(k==='call'&&a.ally){
   if(b==='Reborn'){sample('rise',.27,1.59,pan);sample('shine',.177,1.46,pan,.35)}
   if(b==='Pack howl'&&allow('wolf',6.1))sample('wolf',.253,1.085,pan);
   if(b==='Hatch'&&allow('hatch',1.1))sample('spray',.068*level,1.31,pan);
  }
  if(k==='star'&&allow('star',.693)){
   sample('tinkle',.035*level,1.4,pan)
  }
  if(k==='text'&&crit&&allow('crit',.68))sample('crack',.126*level,1.28,pan,0,'battle','hits');
  if(!['web','shot','hit'].includes(k)||a.ghost||a.spawned)return;
  if(a.boss){if(a.hits%3&&allow('contact',.112))strike(a,a.hits,b.x,level);return}
  const hero=a.ally,gate=hero?'pack':'foe';
  if(hero&&!allow('actor'+a.owner,.295+speed*.039))return;
  if(!allow(gate,between(.132,.197)*(hero?1:1.71)*(speed===4?1.37:1)))return;
  if(!allow('contact',speed===1?.077:.113))return;
  strike(a,a.hits,b.x,level)
 }
 function demo(scene,before,t){
  if(!available())return;
  const at=n=>before<n&&t>=n;
  if(scene.hero){
   for(const e of scene.events){
    if(!at(e.at))continue;
    if(e.kind==='strike'){
     strike(scene.hero,e.h,670,.765,true);
     if(scene.id===0&&e.h===4)sample('wolf',.166,1.23,0,0,'preview','battle')
    }
    const accent=(n,v,r=1)=>sample(n,v,r,0,0,'preview','battle');
    if(e.reborn)accent('shine',.167,1.6);
    if(e.kind==='strike'&&scene.mod===12)accent('tinkle',.038,1.4);
    if(e.kind==='return')sample(e.evade?'flight':scene.id===8?'shield':'flick',.117,1,0,0,'preview','hits')
   }
  }else{
   if(scene.a.boss&&at(scene.start+scene.interval+scene.flight+.31)){
    sample('rise',.205,.82,0,0,'preview','battle')
   }
   for(let i=0;i<3;i++)if(at(scene.start+i*scene.interval+scene.flight)){
    if(scene.a.boss&&i===2)signature(scene.a.id,true);
    else strike(scene.a,i+1,790,scene.a.boss?.86:1.05,true)
   }
  }
 }
 load();
 return {check,get ready(){return ready},get loaded(){return !!bank},volume,unlock,fade,environment,ui,evolution,arrive,scene,endScene,result,combat,warning,demo}
})();

function muteGame(){
 sound=!sound;sfx.volume(true);header();
 if($('muteGame'))$('muteGame').textContent=sound?'Mute sound':'Unmute sound';
 else toast(sound?'Sound on':'Sound off')
}
function audioSettings(){
 const resume=fight&&!paused&&!fight.done;
 if(resume)pause(true);
 const labels={master:'Master volume',hits:'Hits & strikes',battle:'Abilities & warnings',scenes:'Crowds & stage effects',music:'Music & fanfare',ui:'Cards & rewards',ambience:'Environment'};
 modal('<div class="soundDesk"><div class="tag">Wildpack Rivals</div><h2>Sound settings</h2>'+
 Object.keys(labels).map(key=>'<label for="mix-'+key+'"><span>'+labels[key]+'</span><input type="range" min="0" max="100" data-track="'+key+'" id="mix-'+key+'" value="'+levels[key]+'"><output>'+levels[key]+'%</output></label>').join('')+
 '<div class="row"><button class="pill dark" id="muteGame">'+(sound?'Mute sound':'Unmute sound')+'</button><button class="play" id="mixDone">Done</button></div><div class="small muted">Press M at any time to toggle sound</div></div>',true,()=>{
  sfx.fade('check');hide();if(resume&&fight&&!fight.done)pause(false);$('audio')?.focus({preventScroll:true})
 });
 $('muteGame').onclick=muteGame;$('mixDone').onclick=closePanel;
 for(const el of panel.querySelectorAll('[data-track]')){
  el.oninput=()=>{levels[el.dataset.track]=+el.value;el.nextElementSibling.textContent=el.value+'%';sfx.volume()};
  el.onchange=()=>{sfx.volume(true);sfx.check(el.dataset.track)}
 }
 $('mix-master').focus({preventScroll:true})
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){for(const group of ['battle','report','scene','preview','ui'])sfx.fade(group,.035)}
 sfx.volume()
});
function firstMenuGesture(e){
 return !ac&&e.target.closest?.('#help,#audio,#ai,.draftActions button')
}
document.addEventListener('pointerdown',e=>{if(!firstMenuGesture(e))sfx.unlock()},true);
document.addEventListener('keydown',e=>{
 sfx.unlock();
 if(!e.target.matches('input,textarea')&&e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();muteGame()}
},true);
document.addEventListener('click',e=>{
 if(firstMenuGesture(e)){
  requestAnimationFrame(()=>setTimeout(()=>{
   if(!ac&&!document.hidden){sfx.unlock();sfx.ui('click')}
  },0));
  return
 }
 sfx.unlock();
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;
 if(btn.matches('#battle,#join,#take,#reroll,#muteGame,#watchIntro,#celebrate,[data-risk],[onclick^="applyPick"]'))return;
 sfx.ui(btn.matches('.choice,.packCard,[data-baby]')?'card':'click')
},true);

// Reports read snapshots, never the current draft. Earlier builds did not save
// individual effects, so only battles with complete attribution enter the totals.
const reportGlyph=sym('M3 3v18h18M7 16v-5m5 5V5m5 11V8',23);
const reportKinds={damage:'Damage',heal:'Healing',guard:'Prevented'};
const reportArt={
 damage:'M4 3l4 1 11 12-3 3L4 7zM13 19l6-6M18 18l3 3',
 heal:'M8 3h8v5h5v8h-5v5H8v-5H3V8h5z',
 guard:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM8 12l3 3 5-6'
};
const sourceArt={
 Purity:18,'Spirit Twin':11,
 'Basic attack':8,Finisher:8,Charge:5,'Web volley':3,Stomp:5,Constrict:3,'Feather volley':10,
 'Life steal':9,'Shell reflection':13,'Pack guard':5,Shields:7,Charms:14,Evade:10
};
const reportHints={
 Purity:'Poison damage blocked by the previous version of this counter.',
 'Basic attack':'Direct damage before hit bonuses. Attack stats already include evolution and pack bonuses.',
 'Blood in the Water':'Base damage from free attacks. Uses include dodged strikes. Critical damage and other bonuses appear separately.',
 Finisher:'Velociraptor’s extra damage against a target at half health or lower.',
 Charge:'Area damage from Triceratops charging into the group.',
 'Web volley':'Each bounce deals 45% then 25% damage within 260 range of the preceding target.',
 'Bone Crush':'Bonus damage from direct attacks against a target cracked by T. rex. Credited to the animal that landed the attack.',
 Pounce:'Smilodon’s first hit on each rival deals an extra 90% of ATK.',
 Canopy:'Brachiosaurus shields the teammate with the lowest health percentage, including itself.',
 Stomp:`Every third attack, Mammoth deals ${Math.round(100*mammothStomp.power)}% ATK to nearby foes and stuns them for ${mammothStomp.stun}s.`,
 Constrict:'Bonus damage from Titanoboa’s third hit.',
 'Feather volley':'Pterodactyl’s feather damage to secondary targets.',
 'Life steal':'Health recovered by Ancient Croc from direct bites.',
 'Shell reflection':'Health lost by the attacker to the defender’s innate armor.',
 'Pack guard':'Damage the pack’s armored defender prevented for this animal.',
 Shields:'Damage absorbed by starting shields, including Light, Sunstone and retry shields.',
 Charms:'Flat damage reductions from the pack’s permanent charms.',
 Evade:'Direct hit damage dodged by Pterodactyl before armor and shields.',
 'Spirit Pack':'Basic attack damage from the four mini spirits. Uses count the spirits summoned.',
 'Thick Hide':'Ranged basic damage blocked before shields, including bouncing shots and feather hits.',
 'Spirit Twin':'All damage dealt by the twin, including effects it triggers. Uses count twins called.',
 Plague:'Damage from hatched summons, including bounces and poison. Uses count hatches.',
 Shadow:'Bonus damage on critical primary hits. A critical hit deals 3× damage.',
 'Storm Glass':'Its share of bonus damage on critical primary hits, based on the chance it supplied.',
 Ice:'Extra damage on the primary hit from Ice. Slowing enemies adds no separate damage.',
 Fire:'Damage to every target in the splash, including the original target if it survived the direct hit.',
 Lightning:'Damage from the first two arcs of a lightning chain. Additional arcs count toward Phantom.',
 Poison:'Damage dealt as poison ticks. Uses count applications, even when a target dies before a tick.',
 Nightshade:'The extra poison tick damage and executions from this fusion.',
 Starburst:'Each basic hit sends one pulse through every visible enemy. Hits count enemies damaged by the pulse.',
 Phantom:'Damage from extra arcs beyond the first two bolts of a critical lightning chain.',
 'Falling Star':'Bonus damage on every fifth primary hit.',
 'Double Claw':'Damage dealt by the second swing, including its bonus against high-health targets.',
 Nature:'Healing the weakest ally. Additional healing from Bloom is listed separately.',
 Bloom:'The extra healing added to Nature by this fusion.',
 Glacier:'Additional incoming damage reduction from Glacier after pack protection and Earth.',
 Earth:'Damage stopped by Earth’s resistance before Glacier and shields.'
};
const innateArt={'Bone Crush':9,Pounce:10,Canopy:11,Finisher:1,Charge:2,'Web volley':3,Stomp:4,Constrict:5,'Feather volley':6,'Life steal':7,'Shell reflection':8,'Pack guard':8,Evade:6};
function sourceLabel(key,records=[],member=-1){
 const advanced=advancedLinks.findIndex(l=>l.name===key);
 if(advanced>=0){
  const link=synergies[advanced];
  return {art:'<span class="paired">'+link.ids.map(k=>icon(k,'tiny')).join('')+'</span>',color:link.color,
   hint:'Advanced '+link.name+' · '+advancedRecipe(advanced)+'. '+reportLinkText(advanced,true,records,member)}
 }
 const def=synergies.find(l=>l.name===key);
 if(def)return {art:'<span class="paired">'+def.ids.map(k=>icon(k,'tiny')).join('')+'</span>',color:def.color,
  hint:'Pack synergy · '+def.ids.map(k=>cards[k][0]).join(' + ')+'. '+reportLinkText(synergies.indexOf(def),false,records,member)+' Shared cooldown of '+def.cool+'s.'};
 const card=cards.findIndex(c=>c[0]===key),fusion=fusions.find(f=>f[2]===key),relic=relics.find(r=>r[0]===key);
 const id=card>=0?card:fusion?fusion[0]:relic?relic[2]:sourceArt[key]??7;
 const art=key==='Basic attack'?'<i class="baseMark">'+sym(reportArt.damage,23)+'</i>':Object.hasOwn(innateArt,key)?face(innateArt[key],2,'reportFace'):fusion?'<span class="paired">'+icon(fusion[0],'tiny')+icon(fusion[1],'tiny')+'</span>':icon(id,'tiny');
 const color=key==='Basic attack'?'#f8d685':cards[id][3];
 const hint=reportHints[key]||fusion?.[3]||relic?.[1]||cards[card]?.[1]||'';
 return {art,color,hint}
}
const fmtStat=n=>Math.round(n).toLocaleString('en-US');
const sumStat=map=>Object.values(map).reduce((v,n)=>v+n,0);
function sumReports(records,index){
 const all={damage:{},heal:{},guard:{},hits:{},uses:{},waste:{},attacks:0,crits:0,kills:0,taken:0,time:0,revives:0};
 for(const r of records){
  if(index>=0&&!r.report[index])continue;
  all.time+=r.time;
  r.report.forEach((a,i)=>{
   if(index>=0&&i!==index)return;
   for(const k of ['damage','heal','guard','hits','uses','waste'])for(const [key,v] of Object.entries(a[k]))addCredit(all[k],key,v);
   for(const k of ['attacks','crits','taken','revives'])all[k]+=a[k];
   all.kills+=r.stats[i].kills
  })
 }
 return all
}
// Reconcile rounded whole numbers with the displayed total, even for many small ticks.
function reportRows(map,target=Math.round(sumStat(map))){
 const entries=Object.entries(map).map(([name,value])=>({name,value,display:Math.floor(value)}));
 let left=target-entries.reduce((a,x)=>a+x.display,0);
 for(const row of entries.sort((a,b)=>(b.value-b.display)-(a.value-a.display))){
  if(left--<=0)break;row.display++
 }
 return entries.sort((a,b)=>b.value-a.value)
}
const safeReport=v=>String(!classicArt&&v==='Web volley'?'Sticky tongue':!classicArt&&v==='Shell reflection'?'Spiked armor':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function openReport(side=0,member=-1,position=match.days.length-1){
 let kind='damage',example=false,origin=false;
 const lastFocus=document.activeElement;
 modal('<div id="reports"></div>',true,()=>{hide();lastFocus?.focus({preventScroll:true})});
 function choose(){
 const history=match.days.map(d=>({...d.reports[side],team:d.teams?.[side],wave:d.wave,time:d.time,win:d.winner===side,draw:d.winner<0}));
 const attempts=history.map((r,i)=>history.slice(0,i).filter(e=>e.wave===r.wave).length+1);
 function paint(){
  const run=position<0;
  const records=run?history:[history[position]],r=records.at(-1);
  if(member>=r.report.length)member=-1;
  const totals=sumReports(records,-1),members=r.report.map((_,i)=>sumReports(records,i)),a=member<0?totals:members[member];
  const teamTotal=sumStat(totals[kind]),amount=sumStat(a[kind]);
  const entries=reportRows(a[kind]);
  const excess=Object.fromEntries(reportRows(a.waste).map(e=>[e.name,e.display]));
  const leaders=entries[0]?.value||1;
  const pct=v=>amount?100*v/amount:0;
  const gear=kind==='damage'?['Uses','Hits','Damage']:kind==='heal'?['Excess','Healed']:['Prevented'];
  const caption=run?records.length+' duels':(r.draw?'Draw':r.win?'Victory':'Defeat')+' · '+r.time.toFixed(1)+'s';
  const scene=run?'summit':r.wave<11?'arena':region(r.wave).art;
  const groups=history.length<2?'':'<option value="-1" '+(run?'selected':'')+'>Match totals · '+history.length+'</option>';
  const chooser=history.map((item,i)=>'<option value="'+i+'" '+(position===i?'selected':'')+'>Day '+item.wave+(attempts[i]>1?' · Try '+attempts[i]:'')+' · '+(item.draw?'Draw':item.win?'Victory':'Defeat')+'</option>').reverse().join('');
  const metric=(title,value)=>'<div><strong>'+value+'</strong><span>'+title+'</span></div>';
  const stats=kind==='damage'?metric('Damage / sec',(amount/Math.max(.01,a.time)).toFixed(1))+metric('Attacks',fmtStat(a.attacks))+metric('Critical hits',fmtStat(a.crits))+metric('Kills',fmtStat(a.kills)):
   kind==='heal'?metric('Restored',fmtStat(amount))+metric('Overheal',fmtStat(sumStat(a.waste)))+metric('Healing / sec',(amount/Math.max(.01,a.time)).toFixed(1))+metric('Revives',fmtStat(a.revives)):
   metric('HP lost',fmtStat(a.taken))+metric('Resisted',fmtStat(amount-(a.guard.Shields||0)-(a.guard.Sanctuary||0)-(a.guard.Evade||0)))+metric('Shielded',fmtStat((a.guard.Shields||0)+(a.guard.Sanctuary||0)))+metric('Dodged',fmtStat(a.guard.Evade||0));
  const hint=kind==='damage'?'Only HP removed counts. Boosts share credit on direct hits. Speed and other passive bonuses are included in the results.':kind==='heal'?'Excess is healing lost at full HP. Phoenix revives are counted separately.':'Prevention is credited to the protected animal. Dodges use the incoming hit before armor.';
  const roster=r.report.map((animal,i)=>{
   const subtotal=sumStat(members[i][kind]);
   return '<button class="reportPet" data-member="'+i+'" aria-pressed="'+(i===member)+'">'+face(animal.id,animal.stage)+'<span><b>'+beasts[animal.id][0]+'</b><small>'+safeReport(animal.form)+' · '+stages[animal.stage]+'</small><span class="memberGauge"><i style="width:'+(teamTotal?subtotal/teamTotal*100:0)+'%"></i></span></span><strong>'+fmtStat(subtotal)+'</strong></button>'
  }).join('');
  const tabs=Object.entries(reportKinds).map(([k,label])=>'<button data-kind="'+k+'" aria-pressed="'+(kind===k)+'">'+sym(reportArt[k],29)+'<span><small>'+label+'</small><b>'+fmtStat(sumStat(a[k]))+'</b></span></button>').join('');
  const rows=entries.map(({name,value,display})=>{
   const {art,color,hint}=sourceLabel(name,records,member);
   const share=pct(value),percent=share&&share<1?'&lt;1':share>99&&share<99.99?'&gt;99':Math.round(share);
   const byPet=member<0&&members.length>1?reportRows(members.map(p=>p[kind][name]||0),display).filter(e=>e.value>0).map(e=>
    '<span>'+beasts[r.report[e.name].id][0]+' <b>'+fmtStat(e.display)+'</b></span>'
   ).join(''):'';
   const note=byPet?'<div class="contributions">'+byPet+'</div>':'';
   const defId=synergies.findIndex(l=>l.name===name);
   let activations=defId<0?'':' Pack activations in these fights · '+records.reduce((n,r)=>n+(r.synergies?.[defId]?.uses||0),0)+'.';
   if(defId>=0){
    const count=records.reduce((n,r)=>n+(r.synergies?.[defId]?.advancedUses||0),0);
    if(count)activations+=' '+advancedLinks[defId].name+' · '+count+(defId===0?' activations, '+records.reduce((n,r)=>n+(r.synergies?.[0]?.advancedAmount||0),0)+' freezes.':' activations.');
   }
   const more=kind==='damage'?' Uses count triggers. Hits count targets damaged, including repeat hits.':kind==='heal'?' Excess healing does not count toward the restored total.':'';
   const nums=kind==='damage'?'<span>'+fmtStat(a.uses[name]||0)+'</span><span>'+fmtStat(a.hits[name]||0)+'</span>':kind==='heal'?'<span>'+fmtStat(excess[name]||0)+'</span>':'';
   return '<details class="abilityLine" style="--ink:'+color+'"><summary class="statGrid"><span class="abilityName">'+art+'<b>'+safeReport(name)+'</b></span><span class="measure"><i style="width:'+(value/leaders*100)+'%"></i></span>'+nums+'<strong>'+fmtStat(display)+'</strong><span class="portion">'+percent+'%</span></summary><div class="sourceHelp">'+safeReport(hint+activations+more)+note+'</div></details>'
  }).join('');
  const empty=kind==='heal'?'No healing was triggered.':'No damage was prevented.';
  $('reports').innerHTML=`<div class="reportTop">
   <div><div class="tag">${example?'Simulated run · ':''}${caption}</div><h2>${run?playerName(side)+' · Match':'Day '+r.wave+' · '+playerName(side)}</h2></div>
   <select aria-label="Select battle" id="battlePicker">${groups}${chooser}</select>
  </div>
  <div class="reportMain">
   <aside class="reportTeam">
    <button aria-pressed="${member===-1}" data-member="-1" class="allTeam" style="--scene:var(--${scene})">
     <span class="reportSprites">${r.report.map(animal=>sprite(animal.id,animal.stage,r.report.length===1?123:r.report.length===2?115:100)).join('')}</span>
     <span>Whole pack <b>${fmtStat(teamTotal)}</b></span>
    </button>
    ${roster}
   </aside>
   <div class="reportData">
    <div class="reportTabs">${tabs}</div>
    <div class="detailStatsRow">${stats}</div>
    <div class="sourceTable table-${kind}">
     <div class="statGrid statTitles tag"><b>Sources · ${entries.length}</b><span class="listPaging">${entries.length>5?'<button id="priorRows" aria-label="Scroll to previous sources">↑</button><button id="moreRows" aria-label="Scroll to more sources">↓</button>':''}</span>${gear.map(g=>'<span>'+g+'</span>').join('')}<span>Share</span></div>
     <div class="sourceScroll" tabindex="0">${rows||'<div class="reportEmpty">'+empty+'</div>'}</div>
    </div>
    <div class="statHint">${combatNotes(records,member)||hint}</div>
   </div>
  </div>
  <div class="row spread reportFoot"><div class="row"><button id="swapReport" class="pill dark">View ${side?"left":"right"} pack</button><span class="muted">Select a source for details.</span></div><button class="pill" id="backReport">${'Close report'}</button></div>`;
  $('swapReport').onclick=()=>{side=1-side;member=-1;choose()};if(example){
   $('backReport').textContent=run?'Day 35':'Run totals';
   $('backReport').onclick=()=>{position=run?34:-1;member=-1;paint()}
  }else $('backReport').onclick=closePanel;
  $('battlePicker').onchange=e=>{position=Number(e.target.value);paint();$('battlePicker').focus({preventScroll:true})};
  for(const btn of panel.querySelectorAll('[data-kind],[data-member]'))btn.onclick=()=>{
   const {kind:k,member:i}=btn.dataset;
   if(k)kind=k;else member=Number(i);
   paint();panel.querySelector(k?'[data-kind="'+k+'"]':'[data-member="'+i+'"]').focus({preventScroll:true})
  };
  if($('moreRows')){
   const scroller=panel.querySelector('.sourceScroll');
   const scroll=by=>scroller.scrollBy({top:by*270,behavior:minimized()?'instant':'smooth'});
   $('priorRows').onclick=()=>scroll(-1);$('moreRows').onclick=()=>scroll(1)
  }
  for(const row of panel.querySelectorAll('.abilityLine'))row.ontoggle=()=>{
   if(row.open)row.scrollIntoView({block:'nearest',inline:'nearest'})
  }
 }
 paint();if(!example)$('backReport').focus({preventScroll:true})
}

choose();
}
// A replay is a read-only snapshot. Match, room readiness and collection
// remain on the latest day even when viewing a much earlier duel.
let replayDay=null;
// Keep neighboring silhouettes and health bars readable in a scrum. Offsets live
// outside the simulation so presentation speed cannot change attacks or replays.
const offsets=new WeakMap();
// Follow the chosen opponent, including evades. Never use a secondary bolt
// or an incidental splash victim as the direction of a basic attack.
const aim=new WeakMap();
function trackAim(a,b,attacking){
 let state=aim.get(a);
 if(!state){state={};aim.set(a,state)}
 state.target=b;
 strikes.aimAt(state,a,attacking,fight.t);
 if(attacking)state.strike=b
}
// Bigger forms are purely presentation. Collision, aiming and melee distance
// continue to use the simulation's size even under extreme camera zoom.
function displaySize(a){
 if(summoned(a))return a.size;
 const scale=a.m[gigantismId]?1+giantSize:1;
 return stageWidth(a.id,a.stage)*scale
}
// Shared by battle and the baby tryout. No combat RNG or wall clock is used.
function drawShadowAura(g,x,y,w,h,pct,seconds,still){
 const charge=pct/shadowCaps[3],clock=still?0:seconds;
 const rise=.46+.55*charge,spread=.59+.19*charge;
 const pulse=still?1:.97+.03*Math.sin(4*clock);
 g.save();
 g.translate(x,y);g.scale(w,h);
 const alpha=g.globalAlpha;
 // A soft core behind the silhouette gives way to two curling violet plumes.
 g.save();g.translate(0,-.4);g.scale(spread,rise*.77);
 const halo=g.createRadialGradient(0,0,.1,0,0,1);
 halo.addColorStop(0,'#f4c2ff');halo.addColorStop(.53,'#b54aff');
 halo.addColorStop(.77,'#7025ff94');halo.addColorStop(1,'#5300da00');
 g.fillStyle=halo;g.globalAlpha=alpha*(.42+.54*charge)*pulse;
 g.fillRect(-1,-1,2,2);g.restore();
 const veil=g.createLinearGradient(0,.05,0,-rise);
 veil.addColorStop(0,'#41069000');veil.addColorStop(.21,'#7620f3');
 veil.addColorStop(.66,'#b970ff');veil.addColorStop(1,'#f4ddff38');
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const k=clock*2.9+side*1.7,sway=.055*Math.sin(k);
  const tip=rise*(.94+.06*Math.cos(k)),edge=spread+sway;
  g.globalAlpha=alpha*(.36+.5*charge);g.fillStyle=veil;
  g.beginPath();g.moveTo(.08,0);
  g.bezierCurveTo(edge*.99,-.03,edge,-tip*.28,edge*.83,-tip*.66);
  g.quadraticCurveTo(edge*.8,-tip*.52,edge*.68,-tip*.48);
  g.bezierCurveTo(edge*.81,-tip*.72,.35,-tip*.82,.37+sway,-tip);
  g.bezierCurveTo(.19,-tip*.7,.59,-tip*.56,.08,0);g.fill();
  g.globalAlpha=alpha*(.4+.55*charge);g.strokeStyle='#eecbff';
  g.lineWidth=.012;g.beginPath();g.moveTo(.23,-.05);
  g.bezierCurveTo(edge*.9,-.13,edge*.93,-tip*.32,edge*.81,-tip*.51);g.stroke();
  for(let i=0;i<2+Math.floor(5*charge);i++){
   const t=(clock*.67+i*.382+side*.12+1)%1;
   const dx=.4+(.12+.1*charge)*Math.sin(i*2.6+t*4+side);
   const dy=-.08-t*rise,sz=(.014+.012*charge)*Math.sin(Math.PI*t);
   g.fillStyle=i%2?'#fff2ff':'#da89ff';g.beginPath();
   g.moveTo(dx,dy-sz*2);g.lineTo(dx+sz,dy);g.lineTo(dx,dy+sz*2);
   g.lineTo(dx-sz,dy);g.closePath();g.fill()
  }
  g.restore()
 }
 g.restore()
}
function drawRank(a,x,y,w,h){
 const tint=a.element!=null?a.color:tierColors[a.stage];
 ctx.save();
 ctx.translate(x,y);ctx.scale(1,.32);
 ctx.lineWidth=3.5;ctx.strokeStyle=tint;
 ctx.shadowColor=tint;ctx.shadowBlur=8;
 const n=4+a.stage*2,phase=landscape.still?0:fight.t*.32*(a.side?-1:1);
 for(let i=0;i<n;i++){
  const angle=i*2*Math.PI/n+phase;
  ctx.beginPath();ctx.arc(0,0,w*.51,angle,angle+Math.PI/n);ctx.stroke();
  if(a.stage>1){
   ctx.save();ctx.rotate(angle);ctx.translate(w*.51,0);ctx.rotate(.78);
   ctx.fillStyle=tierColors[a.stage];ctx.fillRect(-5,-5,10,10);ctx.restore()
  }
 }
 ctx.restore();
 if(a.stage>=3&&!landscape.still){
  for(let i=0;i<10;i++){
   const t=(fight.t*.6+i*.43)%1;
   const px=x+w*(.41+.06*Math.sin(i+t*5))*(i%2?1:-1);
   line(px,y-t*h*.85,px,y-t*h*.85-13*(1-t),tint,2)
  }
 }
}
function screenAnimal(a){
 const delta=offsets.get(a);
 return a?.ally?{...a,x:a.x+(delta?.x||0),y:a.y+(delta?.y||0),size:displaySize(a),face:delta?.face??a.face,moving:a.moving&&a.frozen<=0}:a
}
function spaceSprites(units,elapsed){
 const bodies=units.map(a=>({a,x:a.x,y:a.y-displaySize(a)*.41,r:displaySize(a)*.50}));
 for(let pass=0;pass<9;pass++)for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
  const u=bodies[i],v=bodies[j],dy=u.y-v.y,dx=u.x-v.x;
  const d=Math.hypot(dx,dy),min=u.r+v.r;
  if(d>=min)continue;
  const push=(min-d)*.42;
  // Foes facing each other need more horizontal room to lunge.
  const ax=u.a.side!==v.a.side&&Math.abs(dx)<28?(u.a.side?1:-1):dx/Math.max(.01,d);
  const ay=dy/Math.max(.01,d);
  u.x+=ax*push;v.x-=ax*push;u.y+=ay*push;v.y-=ay*push;
 }
 const f=1-Math.exp(-elapsed*speed*15);
 for(const {a,x,y} of bodies){
  const o=offsets.get(a)||{x:0,y:0};
  const extent=displaySize(a),maxDx=Math.max(80,extent*.8);
  o.x+=(clamp(x-a.x,-maxDx,maxDx)-o.x)*f;
  o.y+=(clamp(y+extent*.41-a.y,-105,105)-o.y)*f;
  offsets.set(a,o);
 }
 // The visual spacing pass can swap the apparent order of two combatants.
 // Resolve facing only after every visible position is final for this frame.
 return units.map(a=>{
  const state=aim.get(a),o=offsets.get(a);
  const target=a.jump>0?state?.strike:state?.target;
  if(target){
   const dx=target.x+(offsets.get(target)?.x||0)-(a.x+o.x);
   if(dx&&(a.jump>0||Math.abs(dx)>7||!o.face))o.face=Math.sign(dx)
  }
  const body=screenAnimal(a);
  if(!landscape.still&&a.ally)body.motion=strikes.battle(a,state,fight.t+(resultAge||0),fight.done);
  return body
 })
}
function drawControl(a){
 const ice=a.control==='Frozen',tone=ice?'#93efff':a.control==='Bound'?'#9dffcb':'#ffdd83';
 const label=a.control||'Stunned';
 const w=label==='Stunned'?105:92;
 ctx.save();
 ctx.translate(a.x,a.y-Math.min(a.size*.18,34));
 ctx.fillStyle='#031b29ed';ctx.strokeStyle=tone;ctx.lineWidth=1.6;
 ctx.beginPath();ctx.roundRect(-w/2,-14,w,28,12);ctx.fill();ctx.stroke();
 ctx.font='bold 16px "Trebuchet MS", sans-serif';ctx.textAlign='center';
 ctx.fillStyle=tone;ctx.fillText(label,ice?9:0,5);
 if(ice){
  ctx.translate(-29,0);
  ctx.beginPath();
  for(let i=0;i<6;i++){
   ctx.moveTo(0,0);ctx.lineTo(0,-9);
   ctx.moveTo(-3,-6);ctx.lineTo(0,-4);ctx.lineTo(3,-6);
   ctx.rotate(Math.PI/3)
  }
  ctx.stroke()
 }
 ctx.restore()
}
// Small simultaneous flashes keep the main hit and health bars visible.
function drawStarPulse(g,x,y,t){
 if(t<0||t>=1)return;
 g.save();g.translate(x,y);g.globalAlpha*=1-t*t;
 g.shadowColor='#eb46d3';g.shadowBlur=8;
 const still=landscape?.still??minimized();
 const radius=still?17:14+19*Math.sin(Math.PI*Math.pow(t,.62));
 const flare=(r,color)=>{
  g.beginPath();
  for(let i=0;i<16;i++){
   const angle=i*Math.PI/8,scale=r*(i%2?.24:i%4?.55:1);
   g.lineTo(Math.cos(angle)*scale,Math.sin(angle)*scale)
  }
  g.closePath();g.fillStyle=color;g.fill()
 };
 if(!still)g.rotate(t*.52);
 flare(radius,'#ff67cf');flare(radius*.65,'#fff3fb');
 if(!still)for(let i=0;i<6;i++){
  const theta=i*Math.PI/3+.3;
  g.save();g.translate(Math.cos(theta)*(16+t*38),Math.sin(theta)*(16+t*38));
  flare(6*(1-t),'#ffbde5');g.restore()
 }
 g.restore()
}
const shieldFlashes=new WeakMap();
function battleEvent(k,a,b,c,crit,hop){
 // Multiple damage packets can land on one shield on the same frame.
 if(k==='ring'&&b==='#82eaff'&&c===31){
  if(this.t-shieldFlashes.get(a)<.23)return;
  shieldFlashes.set(a,this.t)
 }
 if(k==='link')c={...c,target:screenAnimal(c.target)};
 eventFX.call(this,k,screenAnimal(a),screenAnimal(b),c,crit,hop)
}
function startBattle(replay=false,snapshot=match.days.at(-1)){
 if(fight||match.screen!==(replay?'recap':'versus'))return;
 replayDay=replay?snapshot:null;hide();camp.hidden=true;arena.hidden=false;
 clearTimeout(timeout);$('notice').className='';
 const day=replayDay?.wave??match.day;
 effects=[];paused=false;acc=0;resultAge=null;last=performance.now();
 // Replays and reconnects must use the same rules that scored the saved round.
 const record=replayDay??(match.mode==='online'?net.outcome():null);
 fight=new Duel(record?.teams??match.players.map(p=>p.team),day,record?.seed??match.seed,battleEvent,true,
   !!record&&!record.shadowRamp,!!record&&!record.splitDraft,!!record&&!record.blizzardCooldown,
   record?(record.webSlow??.7):undefined,!!record&&!record.spiritPack,!!record&&!record.shedSkin,
   !!record&&!record.turtleRebalanced,!!record&&!record.rareRebalanced,!!record&&!record.packRareBuffs,
   !!record&&!record.bouncingWebs,!!record&&!record.predatorRebalanced,!!record&&!record.readyAttacks,
   !!record&&!record.singleHitPlasma,!!record&&!record.stealthImmunity);
 for(const side of fight.sides){side.onAim=trackAim;side.onVisual=abilityFX.cue}
 arena.style.cssText=arenaStyle(day);
 landscape={day,still:minimized(),age:0,index:regionIndex(day),theme:region(day),cx:720,cy:407,zoom:1};
 header();
 const group=i=>`<div class="vitals ${tone(i)}">${fight.sides[i].heroes.map((h,j)=>`<div class="vital">${face(h.id,h.stage)}<span>${h.name}<small id="hp${i}${j}"></small><span class="life"><i id="life${i}${j}"></i></span></span>${h.stacks[6]?`<b id="crit${i}${j}" class="shadowRate"></b>`:''}${h.m[hiveMindId]?`<b id="hive${i}${j}" class="shadowRate hiveRate" title="Hive Mind · Attack speed"></b>`:''}</div>`).join('')}</div>`;
 overlay.innerHTML=`<div class="timer" id="duelTime"></div><div class="bottomBar">${group(0)}<div class="speed" id="speed"></div>${group(1)}</div><div class="combatStart">${replay?'Replay':'Fight!'}<small class="arenaPlace">${region(day).place}</small></div>`;
 controls();sfx.arrive(false);requestAnimationFrame(frame)
}
function finishFast(){
 if(!fight||fight.done)return;
 for(const p of fight.sides){p.emit=()=>{};p.onVisual=null}
 while(!fight.done)fight.tick();
 effects=[];paused=false
}
function showBattleResult(){
 resultAge=0;
 const {winner,timeout}=replayDay??(match.mode==='online'?net.outcome():fight);
 const day=landscape.day;
 const tie=winner<0,final=day===FINAL&&!replayDay;
 const score=replayDay?.score??match.score.map((n,i)=>n+(i===winner?stake(day):0));
 const victor=final?(score[0]===score[1]?-1:Number(score[1]>score[0])):winner;
 const won=victor>=0&&(victor===match.turn||match.mode==='local');
 const title=victor<0?(final?'Shared crown':'Draw'):victor===match.turn&&match.mode!=='local'?(final?'You won the match!':'You win!'):playerName(victor)+(final?' wins the match!':' wins!');
 const detail=[replayDay?'Replay':'','Day '+day,timeout?'Time limit':'',tie?'No points awarded':(final?playerName(winner)+' ':'')+'+'+points(day),final?'Final score '+score.join(' – '):''].filter(Boolean).join(' · ');
 $('duelTime').hidden=true;
 overlay.querySelector('.combatStart').remove();
 $('skip').hidden=true;
 $('speed').innerHTML='<button id="viewStats" class="selected">View stats ›</button>';
 $('viewStats').onclick=()=>{resultAge=resultHoldSeconds};
 overlay.insertAdjacentHTML('beforeend',`<div class="fieldResult ${victor<0?'tie':tone(victor)}" role="status"><strong>${title}</strong><span>${detail}</span></div>`);
 // Preview the awarded point(s) without changing the match or counting a replay twice.
 if(!tie)hud.querySelectorAll('.teamScore b')[winner].textContent=score[winner];
 const gem=hud.querySelectorAll('.gems i')[day-1];
 gem.classList.remove('active');gem.classList.add(tie?'tie':tone(winner));
 if(victor>=0)overlay.querySelectorAll('.vitals')[victor].classList.add('winningPack');
 sfx.result(won,false)
}
// Frame both packs. The camera moves only the artwork, never attack distances or targeting.
function camera(elapsed,units){
 const c=landscape;
 if(units.length&&!fight.done&&!paused){
  const left=Math.min(...units.map(u=>u.x-u.size*.67));
  const right=Math.max(...units.map(u=>u.x+u.size*.67));
  const top=Math.min(...units.map(u=>u.y-u.size*1.05-(u.id===6?68:43)));
  const low=Math.max(...units.map(u=>u.y+u.size*.18));
  const cap=c.day===1?2.1:c.day<5?1.57:1.33;
  const z=clamp(Math.min(1300/(right-left),528/(low-top)),.58,cap);
  const blend=c.still||fight.frames<=3?1:1-Math.exp(-elapsed*(z<c.zoom?10:speed>1?5:3));
  c.zoom+=(z-c.zoom)*blend;
  c.cx+=((left+right)/2-c.cx)*blend;
  c.cy+=((top+low)/2-c.cy)*blend;
  arena.style.setProperty('--lens',Math.max(1,1+(c.zoom-1)*.26));
 }
 ctx.translate(720,419);ctx.scale(c.zoom,c.zoom);ctx.translate(-c.cx,-c.cy)
}
function frame(now){
 if(!fight)return;
 const elapsed=clamp((now-last)/1000,0,.09);last=now;
 if(!paused){
  landscape.age+=elapsed;
  if(!fight.done){
   acc+=elapsed*speed;
   while(acc>=dt&&!fight.done){acc-=dt;fight.tick()}
  }
  // Let the last hit, damage numbers and fallen animals fade without advancing combat.
  for(const e of effects)e.age+=elapsed*(fight.done?1:Math.sqrt(speed));
  effects=effects.filter(e=>e.age<e.len)
 }
 ctx.clearRect(0,0,1440,810);
 if(!landscape.still)drift(ctx,landscape.age,landscape.index,36);
 const units=spaceSprites([...fight.allies,...fight.enemies],paused?0:elapsed).sort((a,b)=>a.y-b.y);
 ctx.save();camera(elapsed,units);
 for(const zone of fight.burns){
  ctx.save();ctx.shadowColor='#ff5a11';ctx.shadowBlur=12;
  ellipse(zone.x,zone.y,115,72,'#ed4a0959');ctx.restore()
 }
 abilityFX.battle(ctx,true);
 const bars=[];
 for(const a of units){
  if(fight.done){
   // Relax the surviving pose using display time, leaving the combat state alone.
   const t=resultAge||0;
   a.flash-=t;a.jump=Math.max(0,a.jump-t);a.moving=false
  }
  const bar=drawAnimal(a);
  if(bar)bars.push(bar)
 }
 abilityFX.battle(ctx,false);
 for(const e of effects)if(!['text','call','link','ability'].includes(e.k))renderFX(e);
 for(const bar of bars)healthBar(bar);
 battleLabels(bars);
 const labels=[];
 for(const e of effects)if(e.k==='link')drawSynergy(e,e.age/e.len,labels);
 if(!fight.done)for(const a of units)if(a.frozen>0&&a.hp>0)drawControl(a);
 ctx.restore();
 for(const [i,p] of fight.sides.entries())for(const [j,u] of p.heroes.entries()){
  const id=''+i+j,label=Math.ceil(u.hp)+' / '+u.max;
  if(u.stacks[6]){
   const badge=$('crit'+id);
   if(u.hp<=0)badge.hidden=true;
   else{
    const n=shadowPercent(u.stacks[6],fight.t,p.legacyShadow),text=skillPct(n)+' crit';
    if(badge.textContent!==text){
     badge.textContent=text;
     badge.classList.toggle('full',n===shadowCaps[u.stacks[6]])
    }
   }
  }
  if(u.m[hiveMindId]){
   const badge=$('hive'+id),text='Hive +'+skillPct(100*hiveMindBonus(p.allies));
   badge.hidden=u.hp<=0;
   if(badge.textContent!==text)badge.textContent=text
  }
  if($('hp'+id).textContent!==label){
   $('hp'+id).textContent=label;$('life'+id).style.width=100*u.hp/u.max+'%';
   $('hp'+id).closest('.vital').style.opacity=u.hp>0?1:.5
  }
 }
 if(!fight.done)$('duelTime').textContent=(replayDay?'Replay · ':'')+points(landscape.day)+' · '+Math.ceil(45-fight.t)+'s';
 if(paused)lettering('PAUSED',720,388,'#fff1ae',52);
 if(fight.done){
  if(resultAge===null)showBattleResult();
  else if(!document.hidden&&shade.hidden)resultAge+=elapsed;
  if(resultAge>=resultHoldSeconds){
   const watched=replayDay;
   if(!watched){
    if(match.mode==='online')net.finish();else settle(match,fight)
   }
   fight=null;replayDay=null;paused=false;render();
   if(watched&&$('scoreView')){
    $('scoreView').value=String(watched.wave-1);
    $('scoreView').dispatchEvent(new Event('change'))
   }
   return
  }
 }
 requestAnimationFrame(frame)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!shade.hidden&&panel.querySelector('.close')){closePanel();return}
 if(!shade.hidden||!fight||fight.done)return;
 if(e.code==='Space'){e.preventDefault();pause(!paused)}
 if(['1','2','4'].includes(e.key))setSpeed(+e.key)
});


const formatLabel={four:'Four cards',open:'Choose a theme',lottery:'Mystery draw',fixed:'Shared theme'}
const formatCopy={
 four:'Both players see one card per core theme. All four change on Day 11.',
 open:'Choose a theme. Spirit Pack or Plague unlocks the Summoning theme.',
 lottery:'Choose a theme and draw a random mutation from it. Then choose its recipient.',
 fixed:'Both players share one theme. Choose a mutation on Day 6 and a different one from that theme on Day 11.'
}
let trialFormat='open'
try{const v=localStorage.getItem(fileKey+'-format');if(formats.includes(v))trialFormat=v}catch{}
const runePaths=[
 'M12 4C6 4 3 7 4 13L7 15V19H17V15L20 13C21 7 18 4 12 4ZM8 10L10 12H8ZM16 10L14 12H16ZM10 17V19M14 17V19',
 'M5 21V10A7 7 0 0 1 19 10V21L15 18 12 21 9 18ZM9 10V12M15 10V12',
 'M12 5V19M12 10L7 6M12 10L17 6M3 9L7 13H17L21 9M5 16L12 21 19 16M10 4L12 2 14 4',
 'M12 5A7 7 0 1 1 11.99 5M12 2V8M12 16V22M2 12H8M16 12H22M11 12L12 11 13 12 12 13Z',
 'M12 2L14 9 21 12 14 14 12 22 10 14 3 12 10 9ZM4 4L6 6M18 6L20 4M4 20L6 18M18 18L20 20',
 'M12 2C10 6 5 11 5 15A7 7 0 0 0 19 15C19 11 14 6 12 2ZM3 14H9L11 10 13 17 15 14H21',
 'M12 3L20 6V11Q20 17 12 21Q4 17 4 11V6ZM9 11H15M12 8V14',
 'M12 18L5 11C1 6 8 2 12 7C16 2 23 6 19 11ZM3 15V21M6 18H1M21 15V21M18 18H23',
 'M2 12H7L10 4 14 20 17 12H22M5 7L7 5M17 19L19 17',
 'M3 6L10 12 3 18M10 6L17 12 10 18M17 6L22 12 17 18',
 'M12 2C17 7 14 9 18 10L20 7Q23 19 12 22Q1 19 5 9L8 12Q12 10 12 2ZM12 14Q7 20 12 21Q17 20 12 14Z',
 'M12 17C9 13 3 7 2 12S7 19 12 12 22 7 22 12 17 18 12 12M12 4V7M6 3L8 6M18 3L16 6',
 'M12 2L14 9 21 12 14 15 12 22 10 15 3 12 10 9ZM4 4L6 6M18 6L20 4M4 20L6 18M18 18L20 20M12 10L13 12 12 14 11 12Z',
 'M12 10C8 10 4 16 5 19Q6 22 12 20Q18 22 19 19C20 16 16 10 12 10ZM12 13V17M10 15H14M3 8Q1 8 2 11T5 11Q6 8 3 8ZM21 8Q23 8 22 11T19 11Q18 8 21 8ZM8 3Q6 3 7 6T10 6Q11 3 8 3ZM16 3Q18 3 17 6T14 6Q13 3 16 3Z',
 'M12 2L17 5V11L12 14L7 11V5ZM7 11L2 14V20L7 23L12 20V14M17 11L22 14V20L17 23L12 20M12 7V9M7 16V18M17 16V18',
 'M12 2C6 5 4 10 3 16L7 14L8 19L12 22L16 19L17 14L21 16C20 10 18 5 12 2ZM6 10L12 7L18 10M8 12L10 13M16 12L14 13',
 'M4 19C0 16 2 11 6 11Q4 7 8 6Q9 1 14 4Q19 3 19 9C25 10 22 18 18 17Q17 23 11 20Q6 23 4 19ZM6 14C9 8 17 10 15 14Q13 17 11 14',
 'M2 12Q7 5 13 8M22 12Q13 22 2 12M15 11A3 3 0 1 1 10 10M19 2L18 5M22 6L20 7M5 19L2 22M2 19L5 22',
 'M2 8V2H8M16 2H22V8M22 16V22H16M8 22H2V16M2 2L6 6M22 2L18 6M2 22L6 18M22 22L18 18M12 17L7 12C4 8 10 6 12 10C14 6 20 8 17 12Z',
 'M12 2C10 6 7 8 7 11A5 5 0 0 0 17 11C17 8 14 6 12 2ZM10 11Q10 13 12 13M2 16Q5 19 8 16M16 16Q19 19 22 16M2 20Q5 23 9 20Q12 23 15 20Q19 23 22 20',
 'M12 4L19 7V12Q19 18 12 22Q5 18 5 12V7ZM12 8V16M9 11L12 14L15 11M3 3L5 5M21 3L19 5',
 'M17 3A10 10 0 1 0 21 16Q7 18 17 3ZM17 6Q11 14 17 14Q23 14 17 6Z',
 'M12 21V12M12 17Q2 16 3 8Q12 8 12 17M12 13Q12 3 21 3Q21 12 12 13M6 21H18',
 'M3 4Q12 7 21 4L18 12L14 20L13 8H10L8 20L4 11ZM8 3L9 5M16 3L15 5'
]
function rareIcon(k,cl=''){
 return `<i class="icon rune ${cl}" style="--glow:${cards[k][3]}">${sym(runePaths[rareIds.indexOf(k)],40)}</i>`
}
function trialMenu(){
 modal(`<div class="tag">Rare mutations · Days 6 and 11</div><h2>Choose a draft format</h2><p>Applies to new AI and pass &amp; play matches. ${net.action?'Private rooms always let you choose a theme.':'Ghost duels use the original draft format.'}</p><div class="formatChoices">${formats.map(f=>`<button class="formatOption ${trialFormat===f?'current':''}" data-format="${f}" onclick="setTrial('${f}')"><b>${formatLabel[f]} ${trialFormat===f?'✦':''}</b><span>${formatCopy[f]}</span></button>`).join('')}</div><button class="pill dark" onclick="rareGuide(true)">View all ${rareIds.length} mutations</button> <button class="pill" id="trySix" onclick="trySix()">Practice Day 6 ›</button>`)
}
function setTrial(f){
 trialFormat=f
 try{localStorage.setItem(fileKey+'-format',f)}catch{}
 render()
}
function rareGuide(back=false){
 modal(`<div class="tag">Rare mutations · Days 6 and 11</div><h2>Rare mutations</h2><p>Pick one rare each time. Both can go on the same animal. Each rare is unique to your pack.</p><div class="rareGuide">${rareThemes.map((theme,i)=>`<section style="--glow:${rareColors[i]}"><h3>${theme}</h3>${inTheme(i).map(k=>`<div>${rareIcon(k,'tiny')}<div><b>${cards[k][0]}</b> ${cards[k][1]}</div></div>`).join('')}</section>`).join('')}</div><p>Summoning requires Spirit Pack or Plague (Poison + Nature) in the Choose a theme format. Overflow, Blood Moon and Blood Rush need Shadow or Precision on the same animal.</p><button class="pill dark" onclick="closePanel()">${back?'Back to formats':'Close'}</button>`,true,back?trialMenu:null)
}
function trySix(){
 const jump=()=>{
  practiceReturn=match;
  match=makeMatch('ai',4,null,trialFormat);match.practice=true;
  while(match.day<6){
   const a=pickAI(match.players[0],match.players[1].team,rnd(5),match.days.at(-1),0)
   if(!commit(match,a))throw Error('Could not complete trial day')
   const f=new Duel(match.players.map(p=>p.team),match.day,match.seed)
   while(!f.done)f.tick()
   settle(match,f);advanceMatch(match)
  }
  home=false;render()
 }
 modal(`<div class="tag">${formatLabel[trialFormat]} · Play vs Strategist</div><h2>Practice from Day 6?</h2><p>The first five days play out automatically. Take over at the first rare pick and play through Day 15.</p><p>${formatCopy[trialFormat]}</p><p>Practice ends when you leave. Your saved match and collection stay untouched.</p><button id="startSix" class="play">Play from Day 6</button>`)
 $('startSix').onclick=jump
}
function readyNames(i){
 const eligibility=rareSources(s.team)[i]
 const list=s.team.filter((_,j)=>eligibility[j]).map(h=>beasts[h.id][0])
 return list.length===s.team.length?'All three animals':list.join(' & ')
}
function rareHint(k,h){
 if(k===lastRoarId)return h?'Shield each ally for '+Math.round(.25*packInfo(s,h,k).hp):'Triggers after Phoenix'
 if(k===redFangId)return h?(rareSources(s.team)[1][s.team.indexOf(h)]?'Heal '+Math.round(.10*packInfo(s,h,k).hp)+' HP per crit':'Needs Shadow or Precision'):'Requires Shadow or Precision'
 if(k===regrowthId)return h?'Heal '+Math.round(.05*packInfo(s,h,k).hp)+' HP per pulse':'Up to 40% max HP'
 if(k===firstFangId)return h?'Each first hit adds '+Number((.6*packInfo(s,h,k).atk).toFixed(1))+' damage':'For '+readyNames(4)
 if(k===bloodWaterId)return h?'Free hit for '+packInfo(s,h,k).atk+' base ATK · Triggers on-hit effects':'Up to 3 free attacks per battle'
 if(k===gigantismId)return h?'Grow to '+packInfo(s,h,k).hp+' HP':'Same reach and spacing'
 if(k===ambushId){
  if(!h)return 'Breaks stealth on attack'
  const bonus=Number((packInfo(s,h,k).atk*ambushRate).toFixed(1))
  return '+'+bonus+' per opening hit'+([1,10].includes(h.id)?' · One stealth only':'')
 }
 if(k===smokeBombId)return h?'Heal up to '+Number((packInfo(s,h,k).hp*smokeHeal).toFixed(1))+' HP':'Cleanse before healing'
 if(k===distractedId){
  if(!h)return 'Strong alongside a frontliner'
  return 'If the enemy targets '+s.team.filter(u=>u!==h).map(u=>beasts[u.id][0]).join(' or ')
 }
 if(k===24&&h){
  const a=packInfo(s,h,k),grant=fraction=>'+'+Number((a.atk*fraction).toFixed(1))+' ATK';
  return a.stage>=2?grant(.3)+' at half HP · '+grant(.4)+' on death':grant(.7)+' on death'
 }
 if(k===hiveMindId){
  const spirits=s.team.filter(u=>u.mods.includes(11)).length*spiritPack.count;
  const bonus=skillPct(100*hiveMindRate*Math.min(spirits,hiveMindCap))
  return h?(spirits?'Starts at +'+bonus+' attack speed':'Builds as summons hatch'):'Any animal · Up to '+hiveMindCap+' summons'
 }
 if(k===mendingPawsId){
  if(!h)return 'For '+readyNames(themeOf(k))
  if(!fits(h,k,s))return ''
  return 'Heals the weakest pack member, including '+beasts[h.id][0]
 }
 if(k===lastGiftId){
  if(!h)return 'For '+readyNames(themeOf(k))
  if(!fits(h,k,s))return ''
  const a=packInfo(s,h,k),damage=hp=>Number((hp*lastGiftRate).toFixed(1))
  return [a.m[11]&&damage(spiritStats(a).hp)+' damage per spirit',a.has(7)&&damage(a.hp*spiderlingHP)+' damage per hatchling'].filter(Boolean).join(' · ')
 }
 if(k===25)return 'Provides its own crits'
 if(k>=26&&k<=30){
  const g=themeOf(k),crit=g===1,missing=crit?'Needs Shadow or Precision':'Regrowth can start this build'
  if(h)return rareSources(s.team)[g][s.team.indexOf(h)]?(crit?'Crit source ready':'Can receive healing'):missing
  const names=readyNames(g)
  return names?(crit?'Crit':'Healing')+' · '+names:missing
 }
 return ['+180% ATK as last survivor','Can force a draw','Surviving allies only','No Shadow required','','','','','','Scales with missing HP','Below 60% HP','Before Phoenix'][k-22]
}
function rareCard(k){
 const [name,desc,,color]=cards[k]
 return `<button class="frame choice rareCard" style="--glow:${color}" data-reward="${k}" onclick="pickPreview(${k})"><div class="rareScene"><span>${rareThemes[themeOf(k)]}</span>${rareIcon(k)}</div><h2>${name}</h2><div class="rareDesc">${desc}</div><small>${rareHint(k)}</small></button>`
}
function groupCard(i,random){
 const pool=s.options.filter(k=>themeOf(k)===i)
 if(!pool.length)return ''
 const summoning=summoningIds.includes(pool[0])
 if(pool.length===1&&summoning)return rareCard(pool[0])
 const names=readyNames(i)
 const note=summoning?'Summoners · '+names:i===themeOf(ambushId)?'Stealth and targeting':i===1?(names?'Crit · '+names:random?'Only Precision works today':'Precision can start this build'):i===2?(names?'Healing · '+names:'Regrowth can start this build'):'Works with any pack'
 return `<button class="frame choice rareCard groupCard" data-theme="${i}" style="--glow:${rareColors[i]}" onclick="chooseGroup(${i})"><h2>${rareThemes[i]}</h2>${pool.map(k=>`<div>${rareIcon(k,'tiny')}<b>${cards[k][0]}</b></div>`).join('')}<span class="readiness">${note}</span><small>${random?'Draw 1 of '+pool.length:'View '+pool.length+' mutations'} ›</small></button>`
}
function chooseGroup(i){
 if(s.rareFormat==='lottery'){
  const options=s.options.filter(k=>themeOf(k)===i)
  modal(`<div class="tag">Mystery draw · Choose your theme</div><h2>${rareThemes[i]}</h2><p>You’ll get one random mutation from this list. The draw is final. You choose the animal afterward.</p><div class="drawList">${options.map(k=>`<div>${rareIcon(k,'tiny')} <span><b>${cards[k][0]}</b> ${cards[k][1]}</span></div>`).join('')}</div><button class="play" id="confirmDraw">Draw one mutation</button>`)
  $('confirmDraw').onclick=()=>{revealRare(s,i);render();pickPreview(s.options[0])}
 }else rareDraft(i)
}
function rareDraft(group=null){
 const d=match.day,random=s.rareFormat==='lottery',groups=group===null&&(s.rareFormat==='open'||(random&&s.options.length>1))
 const title=groups?'Choose a theme':group!==null?rareThemes[group]:random?'Your rare mutation':'Choose a rare mutation'
 const pool=group===null?s.options:s.options.filter(k=>themeOf(k)===group)
 const sub=groups?(random?'Draw one random card from your chosen theme':s.options.some(k=>summoningIds.includes(k))?'Explore any theme before you lock in':'Summoning unlocks with Spirit Pack or the Plague fusion'):random?'Choose the recipient of your draw':s.rareFormat==='four'?'Same four cards for both packs':s.rareFormat==='fixed'?'Shared theme · '+rareThemes[match.plan.theme]:'Select a card to choose its recipient'
 camp.innerHTML=`<div class="draftBoard rareBoard"><div class="tag">${match.mode==='local'?playerName(match.turn)+' · ':''}Day ${d} · ${points(d)} at stake · Rare ${d===6?'1':'2'} of 2</div><h1>${title}</h1><div class="rareSub">${sub} · ${s.tokens} reroll${s.tokens===1?'':'s'} saved</div>
 <div class="hand">${groups?rareThemes.map((_,i)=>groupCard(i,random)).join(''):pool.map(rareCard).join('')}</div>
 <div class="row draftActions">${group===null?'':'<button class="pill" onclick="rareDraft()">‹ Themes</button>'}<button class="pill dark" onclick="rareGuide()">All mutations</button><button class="pill dark" onclick="guide(2)">Synergies</button></div>
 <div class="compare">${roster(0)}${roster(1)}</div></div>`
 fieldHints()
}


render();net.boot();
