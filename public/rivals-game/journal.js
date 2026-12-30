'use strict';
// Store only local, cosmetic discoveries. Restoring a replay, joining a room
// again, or rendering its results twice cannot add another achievement.
const journalKey='wildpack.prehistoric.collection.v1';
const journalFields=['wins','mythics','fusion','links','advanced','pairs'];
const journalPairs=[
 [25,44,'Blood Moon rising'],[41,43,'Last of the giants'],[45,28,'Living fortress'],
 [35,46,'First and last'],[42,27,'Feeding time'],[38,40,'Blind spot']
];
function journalRead(){
 let snapshot={};
 try{snapshot=JSON.parse(localStorage.getItem(journalKey))||{}}catch{}
 const state={title:'',style:{},...snapshot};
 for(const k of journalFields)state[k]=new Set(Array.isArray(snapshot[k])?snapshot[k].filter(Number.isInteger):[]);
 if(!state.style||typeof state.style!=='object')state.style={};
 if(!Array.isArray(state.unseen))state.unseen=[];
 return state
}
let journal=journalRead(),journalLocal=true;
function journalWrite(){
 try{
  localStorage.setItem(journalKey,JSON.stringify(journal,(_,v)=>v instanceof Set?[...v]:v))
 }catch{journalLocal=false}
}
function journalRecord(m){
 if(m.practice||m.classic||!m.days.length)return;
 const sides=m.mode==='local'?[0,1]:[m.mode==='online'?m.turn:0];
 const before=journalFields.map(k=>journal[k].size).join('/');
 const rewards=journalRewards();
 for(const row of m.days)for(const side of sides){
  const team=row.teams[side];
  for(const h of team){
   if(stageOf(h.mods.length)===4)journal.mythics.add(h.id);
   fusions.forEach(([a,b],i)=>{if(h.mods.includes(a)&&h.mods.includes(b))journal.fusion.add(i)})
  }
  for(const l of packLinks(team)){
   journal.links.add(l.id);
   if(l.advanced)journal.advanced.add(l.id)
  }
  if(row.wave===FINAL&&row.score[side]>row.score[1-side]){
   team.forEach(h=>journal.wins.add(h.id));
   const mods=team.flatMap(h=>h.mods);
   journalPairs.forEach(([a,b],i)=>{if(mods.includes(a)&&mods.includes(b))journal.pairs.add(i)})
  }
 }
 if(before!==journalFields.map(k=>journal[k].size).join('/')){
  journalRewards().forEach((r,i)=>{if(r[3]&&!rewards[i][3])journal.unseen.push(i)});
  journalWrite()
 }
}
function journalRewards(){
 return [
  ['title','Pack leader','Win a match',journal.wins.size>0],
  ['swamp','Swamp king','Win with Devil Frog to unlock its alternate Alpha and Mythic forms',journal.wins.has(3)],
  ['dusk','Dusk skies','Reach Mythic with any species to unlock a sunset battlefield tint',journal.mythics.size>0],
  ['gilded','Amber portraits','Discover 3 fusions to unlock amber portrait frames',journal.fusion.size>=3],
  ['title','Trailblazer','Win with 6 species',journal.wins.size>=6],
  ['title','Alchemist','Discover all 13 fusions',journal.fusion.size===13],
  ['title','Pack sage','Discover all 4 advanced synergies',journal.advanced.size===4],
  ['title','Apex predator','Win with all 12 species',journal.wins.size===12],
  ['title','Mythmaker','Reach Mythic with all 12 species',journal.mythics.size===12],
  ['title','Wild card','Win with all six featured mutation pairs',journal.pairs.size===6]
 ]
}
function journalTitle(){
 return journalRewards().find(([k,v,,ready])=>k==='title'&&ready&&v===journal.title)?.[1]||'Your pack'
}
function journalStyle(k){return journal.style[k]===true}
function journalBadge(){
 return journal.unseen.length?'<span class="newLoot">'+journal.unseen.length+' new</span>':''
}
function rewardNotice(){
 const items=journalRewards().filter((r,i)=>r[3]&&journal.unseen.includes(i)).map(r=>r[1]);
 return items.length?'<button id="rewardNotice" onclick="journalOpen(3)">✦ Unlocked　'+items.slice(0,3).join(' · ')+(items.length>3?' +'+(items.length-3):'')+'　›</button>':''
}
function journalWear(i){
 const [key,name,,ready]=journalRewards()[i];
 if(!ready)return;
 if(key==='title')journal.title=journal.title===name?'':name;
 else journal.style[key]=!journalStyle(key);
 journalWrite();world.classList.toggle('gilded',journalStyle('gilded'));
 if(!home)header();
 journalOpen(3)
}
function journalOpen(tab=0){
 const j=journal,buttons=['Species','Discoveries','Challenges','Rewards'];
 const ok=done=>done?'✓':'○';
 const bar=(k,total)=>'<b>'+j[k].size+' / '+total+'</b>';
 const tiles=(arr,field,fn)=>'<div class="jTiles">'+arr.map((v,i)=>'<div class="'+(j[field].has(i)?'found':'')+'">'+ok(j[field].has(i))+' '+fn(v,i)+'</div>').join('')+'</div>';
 let body='';
 if(tab===0){
  body='<div class="jLegend"><span>Match wins by species '+bar('wins',12)+'</span><span>Mythic forms '+bar('mythics',12)+'</span></div><div class="jZoo">'+
  beasts.map(([name,role],i)=>'<button class="jAnimal" onclick="journalAnimal('+i+')" data-animal="'+i+'">'+face(i,2)+'<span><b>'+name+'</b><small>'+role+'</small><small class="jMarks">'+(j.wins.has(i)?'★ Win':'☆ Win')+'　'+(j.mythics.has(i)?'✦ Mythic':'◇ Mythic')+'</small></span></button>').join('')+
  '</div><p>Choose an animal to see all five forms and its innate ability.</p>'
 }else if(tab===1){
  body='<h3>Fusions · '+bar('fusion',13)+'</h3>'+tiles(fusions,'fusion',([a,b,name])=>name+'<small>'+cards[a][0]+' + '+cards[b][0]+'</small>')+
   '<h3>Pack synergies · '+bar('links',4)+'</h3>'+tiles(synergies,'links',d=>d.name+'<small>'+d.ids.map(k=>cards[k][0]).join(' + ')+'</small>')+
   '<h3>Advanced synergies · '+bar('advanced',4)+'</h3>'+tiles(advancedLinks,'advanced',(l,i)=>l.name+'<small>'+advancedRecipe(i)+'</small>')
 }else if(tab===2){
  body='<h3>Win a match with both mutations in your pack · '+bar('pairs',6)+'</h3><div class="jPairs">'+journalPairs.map(([a,b,name],i)=>
   '<div class="'+(j.pairs.has(i)?'found':'')+'">'+rareIcon(a,'tiny')+rareIcon(b,'tiny')+'<span>'+ok(j.pairs.has(i))+' '+name+'<small>'+cards[a][0]+' + '+cards[b][0]+'</small></span></div>').join('')+
   '</div><p>Pick one on Day 6 and the other on Day 11, in either order. They can go on different animals.</p>'
 }else{
  const fresh=journal.unseen;
  body='<div class="jRewards">'+journalRewards().map(([key,name,note,ready],i)=>{
   const using=key==='title'?journal.title===name:journalStyle(key);
   return '<button '+(!ready?'disabled':'')+' onclick="journalWear('+i+')" class="'+(ready?'found':'')+'"><span>'+name+(fresh.includes(i)?' <span class="newLoot">New</span>':'')+'<small>'+note+'</small></span><b>'+(ready?using?'Remove':'Equip':'Locked')+'</b></button>'
  }).join('')+'</div><p>Titles and styles are cosmetic and visible on this device.</p>';
  if(fresh.length){
   journal.unseen=[];journalWrite();
   document.querySelectorAll('#camp .newLoot,#rewardNotice').forEach(el=>el.remove())
  }
 }
 modal('<div class="journal"><div class="tag">Prehistoric · Field guide</div><h2>Collection</h2><nav>'+buttons.map((b,i)=>'<button aria-pressed="'+(tab===i)+'" onclick="journalOpen('+i+')">'+b+(i===3?journalBadge():'')+'</button>').join('')+'</nav>'+body+
 '<footer>'+(journalLocal?'Saved on this device · Pass & play counts both packs · Practice matches excluded':'Storage unavailable · Progress lasts for this session')+'</footer></div>')
}
function journalAnimal(id){
 const a=info(baby(id));
 modal('<div class="journal speciesSheet"><div class="tag">Prehistoric · '+a.role+'</div><h2>'+a.name+'</h2>'+statLine(a)+
  '<small>Base stats　·　Range '+a.range+'　·　Move speed '+a.speed+'</small><p><b>'+innateNames[id]+'</b>　'+a.text+'</p>'+stageRail(id,-1,true)+
  '<div class="row"><button class="pill dark" onclick="journalAnimal('+(id+11)%12+')">‹ '+beasts[(id+11)%12][0]+'</button><button class="pill" id="watchTrait" onclick="journalDemo('+id+')">Watch ability</button><button class="pill" id="compareForms" onclick="compareForms('+id+')">Compare growth</button><button class="pill dark" onclick="journalAnimal('+(id+1)%12+')">'+beasts[(id+1)%12][0]+' ›</button></div></div>',true,()=>journalOpen())
}
// Both animals stand on the same baseline, with a fixed camera. This uses
// the battle scale directly and never builds a pretend loadout or match.
function compareForms(origin){
 const ids=[origin,origin===9?3:9];
 let level=0,timer=null;
 const choices=side=>'<label class="specimen '+tone(side)+'"><span></span><select aria-label="'+(side?'Right':'Left')+' species">'+beasts.map(([name],id)=>
  '<option value="'+id+'" '+(ids[side]===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 modal(`<section class="growthShow">
  <div class="growthField">
   <div class="growthSign" aria-live="polite"></div>
   <div class="specimens"></div>
   <div class="growthNames">${choices(0)}${choices(1)}</div>
  </div>
  <div class="growthControls">
   <div class="steps">${stages.map((label,i)=>'<button data-stage="'+i+'" style="--glow:'+tierColors[i]+'"><b>'+label+'</b><small>'+(i?milestones[i]+' upgrades':'Recruit')+'</small></button>').join('')}</div>
   <button id="grow" class="play"></button>
  </div>
  <button class="backGrowth" onclick="closePanel()">‹ Back to field guide</button>
 </section>`,true,()=>journalAnimal(origin));
 const play=$('grow'),steps=panel.querySelectorAll('[data-stage]'),selectors=panel.querySelectorAll('.specimen select');
 const scene=panel.querySelector('.specimens');
 const label=()=>play.innerHTML=timer?pauseGlyph+' Pause':playGlyph+(level===4?' Replay':' Play');
 function pause(){clearTimeout(timer);timer=null;label()}
 function draw(n,animate=false){
  level=n;
  const changing=animate&&n>0;
  steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  panel.querySelector('.growthSign').innerHTML='<small>✦　Evolution　✦</small><h2 style="color:'+tierColors[n]+'">'+stages[n]+'</h2>';
  scene.innerHTML=ids.map((id,i)=>{
   const width=stageWidth(id,n)*1.18,old=changing?stageWidth(id,n-1)*1.18:0;
   return '<div class="lineup '+tone(i)+'"><div class="formUnit rank'+n+(changing?' transforming':'')+'" style="--body:'+width+'px;--glow:'+tierColors[n]+';--tint:'+tierColors[n]+'">'+evolutionArt(id,n,width,old)+'</div></div>'
  }).join('');
  selectors.forEach((select,i)=>{
   select.previousElementSibling.innerHTML=face(ids[i],n);
   for(const option of select.options)option.disabled=Number(option.value)===ids[1-i]
  });
  sfx.fade('preview');
  if(changing)sfx.evolution(n>=3,'preview');
  label()
 }
 function next(){
  if(level===4)return pause();
  timer=setTimeout(()=>{draw(level+1,true);next()},level===0?900:1800);
  label()
 }
 play.onclick=()=>{if(timer)return pause();if(level===4)draw(0);next()};
 steps.forEach((b,n)=>b.onclick=()=>{pause();draw(n,n!==level)});
 selectors.forEach((select,i)=>select.onchange=()=>{pause();ids[i]=Number(select.value);draw(level)});
 preview={dispose:pause};
 draw(0)
}
function journalDemo(id){
 const a=info(baby(id));
 const label=a.name+' · '+innateNames[id];
 modal('<div class="attackPreview nursery"><h2>'+label+'</h2>'+exampleField(1,label,'Base stats · Sample encounter')+
  '<p>'+a.text+'</p><button class="pill" onclick="journalAnimal('+id+')">Back to evolutions</button></div>',true,()=>journalAnimal(id));
 playDemo(tryoutScene(id,null,a),drawTryout,minimized(),1)
}
function podium(victor){
 if(victor<0)return '';
 return '<div class="winnersLine" aria-label="Champion pack">'+match.players[victor].team.map(h=>{
  const n=stageOf(h.mods.length);
  return sprite(h.id,n,(84+7*n)*growthScale(h.id,n))
 }).join('')+'</div>'
}
