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
 const state={title:'',style:{},finds:[],records:[],...snapshot};
 if(!Array.isArray(state.finds))state.finds=[];
 if(!Array.isArray(state.records))state.records=[];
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
 const before=journalFields.map(k=>journal[k].size);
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
 const earned=[];
 journalFields.forEach((k,j)=>{
  if(journal[k].size>before[j])for(const id of [...journal[k]].slice(before[j]))earned.push(k+':'+id)
 });
 journalRewards().forEach((r,i)=>{
  if(r[3]&&!rewards[i][3]){journal.unseen.push(i);earned.push('reward:'+i)}
 });
 if(earned.length&&completeGuide())earned.push('crown:0');
 const record=m.days.at(-1).wave===FINAL&&savePersonalBests(m,sides);
 if(earned.length||record){
  journal.finds.push(...earned);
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
function journalWear(i,refresh=true){
 const [key,name,,ready]=journalRewards()[i];
 if(!ready)return;
 if(key==='title')journal.title=journal.title===name?'':name;
 else journal.style[key]=!journalStyle(key);
 journalWrite();world.classList.toggle('gilded',journalStyle('gilded'));
 if(!home)header();
 if(refresh)journalOpen(3)
}
// Field guide. Build every recipe from the same definitions used in battle.
const fieldGlyphs={
 paw:'M7 13Q12 6 17 13C24 20 18 23 12 20C6 23 0 20 7 13ZM6 9a2 2 0 1 1-4 0a2 2 0 1 1 4 0M11 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M17 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M22 9a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 gem:'M2 9L7 3H17L22 9L12 21ZM2 9H22M12 21L8 9L12 3L16 9Z',
 crown:'M4 17L2 6L8 11L12 3L16 11L22 6L20 17ZM5 21H19',
 star:'M10 3Q10 12 2 13Q10 14 11 22Q12 14 20 13Q11 12 10 3ZM19 2V8M16 5H22',
 blades:'M2 2L7 3L19 15L15 19L3 7ZM14 20L20 14M17 17L22 22M2 22L9 15M4 14L10 20M15 7L19 3L22 2L21 7L18 10',
 cup:'M6 3H18V9Q18 15 12 16Q6 15 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
 pin:'M14 2L22 10L19 11L14 16L13 20L4 11L8 10L13 5ZM9 15L2 22',
 tick:'M4 12L10 18L20 6',
 lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10M12 14V17',
 arrow:'M9 5L16 12L9 19'
};
const fieldIcon=(key,w=22)=>sym(fieldGlyphs[key],w);
const emblem=(n,w)=>`<i class="emblem" aria-hidden="true" style="width:${w}px;background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%"></i>`;
const habitats=['ice','cinder','arena','fern','tusk','fern','summit','oak','pit','cinder','tusk','arena'];
const scenery=key=>`<i class="scenery ${key}" aria-hidden="true" style="background-image:var(--${['fern','pit'].includes(key)?'pangaea':key})"></i>`;
const fieldBar=(n,total)=>`<span class="fieldBar"><i style="width:${100*Math.min(n,total)/total}%"></i></span>`;
const fieldMeter=(glyph,label,n,total)=>`<div class="fieldMeter ${glyph}">${fieldIcon(glyph,26)}${label} <b>${n} / ${total}</b>${fieldBar(n,total)}</div>`;
let guideFilter=0,selectedReward=0,selectedRecipe='fusion:0';
function speciesMarks(i){
 return [['wins','crown','Win'],['mythics','gem','Mythic']].map(([key,glyph,label])=>{
  const earned=journal[key].has(i);
  return `<span class="mark ${glyph} ${earned?'earned':''}" aria-label="${label} ${earned?'earned':'missing'}">${fieldIcon(glyph,18)}${label}${earned?' ✓':''}</span>`
 }).join('')
}
function fieldAnimal([name,role],i){
 const win=journal.wins.has(i),mythic=journal.mythics.has(i);
 if(![true,!win,!mythic,win&&mythic][guideFilter])return '';
 const stage=mythic?4:2,[,,w,h]=bodyCell(i,stage);
 return `<button class="habitat ${win?'won':''} ${mythic?'mythic':''}" data-animal="${i}" onclick="journalAnimal(${i})">
   ${scenery(habitats[i])}<i class="artShade"></i>
   ${sprite(i,stage,Math.min([179,162,170,178,177,175,166,185,183,170,177,137][i],130*w/h))}
   <span class="speciesName">${name}</span><span class="speciesRole">${role}</span>
   <span class="fieldMarks">${speciesMarks(i)}</span></button>`
}
function fieldSpecies(){
 const tiles=beasts.map(fieldAnimal).join('');
 return `<div class="fieldTools">
  ${fieldMeter('crown','Species wins',journal.wins.size,beasts.length)}
  ${fieldMeter('gem','Mythic forms',journal.mythics.size,beasts.length)}
  <select aria-label="Filter species" onchange="guideFilter=Number(this.value);journalOpen(0)">
   ${['All species','Missing a win','Missing Mythic','Both earned'].map((t,i)=>`<option value="${i}" ${guideFilter===i?'selected':''}>${t}</option>`).join('')}
  </select></div>
  <div class="fieldZoo">${tiles||`<div class="fieldEmpty">${emblem(14,132)}${guideFilter===3?'Win and reach Mythic with the same species to see it here.':'You’ve completed this goal for every species!'}<button class="pill" onclick="guideFilter=0;journalOpen(0)">Show all species</button></div>`}</div>`
}
function fieldRecipes(){
 const entry=(field,i,name,groups,description)=>({field,i,name,groups,description,key:field+':'+i,done:journal[field].has(i)});
 return [
  ...fusions.map(([a,b,name,text],i)=>entry('fusion',i,name,[[a,b]],text)),
  ...synergies.map((link,i)=>entry('links',i,link.name,link.ids.map(k=>[k]),link.describe())),
  ...advancedLinks.map((link,i)=>entry('advanced',i,link.name,[fusions[link.fusion].slice(0,2),[synergies[i].ids[1-link.slot]]],link.describe())),
  ...journalPairs.map(([a,b,name],i)=>entry('pairs',i,name,[[a],[b]]))
 ]
}
const fieldTarget=key=>key&&fieldRecipes().find(r=>r.key===key);
function toggleFieldPin(key){
 const r=fieldTarget(key);
 if(!r)return;
 journal.pin=journal.pin===key?'':key;
 journalWrite();
 if(!home&&match.screen==='pick'&&camp.querySelector('.draftBoard')){
  camp.querySelectorAll('.matchesGoal').forEach(el=>{el.classList.remove('matchesGoal');el.querySelector('.draftPin')?.remove()});
  fieldHints()
 }
 if(r.field==='pairs')fieldChallenge(r.i);
 else chooseRecipe(r.key)
}
function fieldPin(r){
 const set=journal.pin===r.key;
 return `<button class="pill ${set?'dark':''} pinButton" aria-pressed="${set}" onclick="toggleFieldPin('${r.key}')" title="Highlight matching draft picks. Only one goal can be pinned at a time.">${fieldIcon('pin',21)}${set?'Unpin from draft':journal.pin?'Replace draft pin':'Pin to draft'}</button>`
}
function fieldStatus(r){
 return `<span class="fieldStatus ${r.done?'found':''}" data-pinned="${journal.pin===r.key}" aria-label="${r.done?'Discovered':'Undiscovered'}">${journal.pin===r.key?fieldIcon('pin',17):r.done?fieldIcon('tick',17):''}</span>`
}
function chooseRecipe(key){
 selectedRecipe=key;
 const rows=new Map(fieldRecipes().map(r=>[r.key,r]));
 panel.querySelectorAll('[data-recipe]').forEach(el=>{
  const r=rows.get(el.dataset.recipe);
  el.setAttribute('aria-pressed',r.key===key);
  const status=el.querySelector('.fieldStatus');
  if((status.dataset.pinned==='true')!==(r.key===journal.pin))status.outerHTML=fieldStatus(r)
 });
 panel.querySelector('.recipeShow').innerHTML=recipeDetail(rows.get(key));
 fieldFoot(1)
}
function recipeDetail(r){
 const {field,i,name,description,groups,done}=r,ids=groups.flat();
 const type=field==='fusion'?'Fusion':field==='links'?'Pack synergy':'Advanced synergy';
 const flavor=field==='fusion'?'On one animal':field==='links'?'On different animals':'Upgrades '+synergies[i].name;
 const bg=['cinder','ice','summit','fern','oak','pit','tusk','arena'][ids[0]]||'pit';
 return `<div class="recipeScene" style="--accent:${cards[ids[0]][3]}">
  ${scenery(bg)}<span class="fieldLabel">${type} · ${done?'Discovered':'Undiscovered'}</span>
  <div class="runeRing">${ids.map(k=>icon(k)).join('')}</div><h3>${name}</h3>
 </div><div class="recipeBuild">
  <b>${flavor}</b>
  ${groups.map((g,j)=>`<div>${groups.length>1?'<small>'+(j?'Teammate':'Animal 1')+'</small>':''}${g.map(k=>`<span style="color:${cards[k][3]}">${cards[k][0]}</span>`).join(' + ')}</div>`).join('')}
 </div><div class="recipeText">${description}</div>
 ${field!=='fusion'?`<small class="fieldCool">${synergies[i].cool}s cooldown</small>`:''}
 ${fieldPin(r)}`
}
function fieldDiscoveries(){
 const all=fieldRecipes();
 const list=(key,title)=>{
  const items=all.filter(r=>r.field===key);
  return `<section class="recipeList ${key}"><h3>${title}<small>${journal[key].size} / ${items.length}</small></h3>
   <div>${items.map(r=>{
    const selected=r.key===selectedRecipe;
    const label=r.field==='advanced'?advancedRecipe(r.i):r.groups.flat().map(k=>cards[k][0]).join(' + ');
    return `<button data-recipe="${r.key}" onclick="chooseRecipe('${r.key}')" aria-pressed="${selected}" class="${r.done?'found':''}">
    <span class="miniRunes">${r.groups.flat().map(k=>icon(k,'tiny')).join('')}</span>
    <span>${r.name}<small>${label}</small></span>${fieldStatus(r)}</button>`
   }).join('')}</div></section>`
 };
 return `<div class="fieldDiscoveries">${list('fusion','Fusions')}
  <div class="linkLists">${list('links','Pack synergies')}${list('advanced','Advanced synergies')}</div>
  <section class="fieldShow recipeShow" aria-live="polite">${recipeDetail(fieldTarget(selectedRecipe))}</section></div>`
}
const pairScenes=['cinder','pit','fern','ice','summit','oak'];
const pairAdvice=[
 'Put both on a fast attacker so every third landed hit also heals it.',
 'Give both to one animal. Gigantism raises the max HP that Last Roar uses for its shields.',
 'Give both to the same animal so its Regrowth heals also build a shield.',
 'Start with Spirit Pack or fuse Poison and Nature for Plague. Only summoners can take these mutations.',
 'Give Blood Rush to an animal with Shadow so its critical hits can trigger the speed boost.',
 'Use both on a hidden attacker. Let a teammate draw attention before the first hit.'
];
function fieldChallenges(){
 return `<div class="fieldTools">
  ${fieldMeter('blades','Challenges won',journal.pairs.size,journalPairs.length)}
  <span>Win a match with both mutations in your pack.</span>
  <button class="fieldShortcut" onclick="openReward(9)">${emblem(15,40)} Wild card title ${fieldIcon('arrow',17)}</button>
 </div><div class="fieldChallenges">${journalPairs.map(([a,b,name],i)=>{
  const r=fieldTarget('pairs:'+i),pinned=journal.pin===r.key;
  return `<button class="pairTile ${r.done?'found':''}" style="--accent:${cards[a][3]}" data-pair="${i}" onclick="fieldChallenge(${i})">
    ${scenery(pairScenes[i])}<i class="artShade"></i>
    <span class="fieldLabel">${pinned?fieldIcon('pin',17)+' Pinned':'Challenge 0'+(i+1)}</span>
    ${r.done?'<span class="pairDone">'+fieldIcon('tick',19)+' Won</span>':''}
    ${emblem(i,137)}<span class="pairTitle">${name}</span>
    <span class="pairNames">${icon(a,'tiny')}${cards[a][0]} <b>+</b> ${icon(b,'tiny')}${cards[b][0]}</span>
   </button>`
 }).join('')}</div>`
}
function fieldChallenge(i){
 const r=fieldTarget('pairs:'+i);
 const [a,b]=journalPairs[i];
 modal(`<div class="fieldQuest">
   <div class="questScene">${scenery(pairScenes[i])}${emblem(i,142)}
    <span class="fieldLabel">${r.done?'Challenge won':'Mutation challenge'}</span><h2>${r.name}</h2></div>
   <p>Win with both mutations in your pack. Pick one on Day 6 and one on Day 11, in either order. They can go on different animals.</p>
   <div class="questCards">${[a,b].map(k=>`<div style="--accent:${cards[k][3]}">${icon(k)}<span class="fieldLabel">${rareThemes[themeOf(k)]}</span><h3>${cards[k][0]}</h3>${cards[k][1]}</div>`).join('')}</div>
   <p><b class="gold">Pack tip</b>　${pairAdvice[i]}</p>
   <div class="row"><button class="pill dark" onclick="closePanel()">‹ Challenges</button>${fieldPin(r)}</div></div>`,true,()=>journalOpen(2))
}
function rewardProgress(i){
 const j=journal;
 return [[+!!j.wins.size,1],[+j.wins.has(3),1],[+!!j.mythics.size,1],[Math.min(j.fusion.size,3),3],[Math.min(j.wins.size,6),6],
 [j.fusion.size,13],[j.advanced.size,4],[j.wins.size,12],[j.mythics.size,12],[j.pairs.size,6]][i]
}
function fieldEquipped(key,name){
 return key==='title'?journal.title===name:journalStyle(key)
}
const styleLabels={swamp:'Devil Frog forms',dusk:'Battlefield tint',gilded:'Portrait frames',title:'Player title'};
function rewardArt(i,key,name){
 if(key==='swamp')return `${scenery('fern')}<div class="swampPreview">${swampForms.map(([x,y,w,h,W,H,,sheet],j)=>
   `<div>${sheetSprite([sheet,x/W,y/H,w/W,h/H],j?199:161,H/W)}${j?'Mythic':'Alpha'}</div>`).join('')}</div>`;
 if(key==='dusk')return scenery('arena')+scenery('arena')+'<div class="lightCompare"><span>Daylight</span><span>Dusk</span></div>';
 if(key==='gilded')return scenery('pit')+`<div class="gilded framePreview">${[1,9,3].map(id=>face(id,2)).join('')}</div>`;
 return `${scenery(['summit','','','','arena','fern','ice','cinder','pit','oak'][i])}
   <div class="titleDisplay">${emblem(i+6,153)}<div><b>You</b><span>${name}</span></div></div>`
}
function rewardDetail(i){
 const [key,name,note,ready]=journalRewards()[i],equipped=fieldEquipped(key,name);
 const [n,total]=rewardProgress(i);
 return `<div class="rewardScene ${key}">${rewardArt(i,key,name)}<span class="fieldLabel">${styleLabels[key]} · Preview</span></div>
   <h3>${name}</h3><div class="rewardNote">${note}</div>
   <div class="rewardMeter">${fieldBar(n,total)}${n} / ${total}</div>
   <button data-equip="${i}" class="pill ${equipped?'dark':''}" ${ready?'':'disabled'} onclick="journalWear(${i})">${ready?equipped?'Remove':'Equip':fieldIcon('lock',19)+' Locked'}</button>`
}
function selectReward(i){
 selectedReward=i;
 panel.querySelectorAll('[data-reward-id]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.rewardId===i));
 panel.querySelector('.rewardShow').innerHTML=rewardDetail(i)
}
function openReward(i){journalOpen(3);selectReward(i)}
function fieldRewards(){
 const rewards=journalRewards(),fresh=journal.unseen;
 if(fresh.length){
  selectedReward=rewards.findIndex((r,i)=>fresh.includes(i)&&r[3]);
  if(selectedReward<0)selectedReward=0;
  journal.unseen=[];journalWrite();
   document.querySelectorAll('#camp .newLoot').forEach(el=>el.remove())
 }
 return `<div class="fieldRewards"><div class="rewardShelf">
 <div class="fieldTools">${fieldMeter('cup','Unlocked',rewards.filter(r=>r[3]).length,rewards.length)}<span>Equip one title and up to three styles</span></div>
 <div class="rewardTiles">${rewards.map(([key,name,note,ready],i)=>{
  const equipped=fieldEquipped(key,name),[n,total]=rewardProgress(i);
  return `<button class="${ready?'found':''} ${equipped?'equipped':''}" aria-pressed="${i===selectedReward}" data-reward-id="${i}" onclick="selectReward(${i})">
   ${emblem(i+6,79)}
   <span class="rewardName"><b>${name}</b><small>${styleLabels[key]}</small></span>
   <span class="rewardState">${ready?equipped?fieldIcon('tick',20)+' Equipped':fresh.includes(i)?'New':'Unlocked':fieldIcon('lock',16)+' '+n+' / '+total}</span>
  </button>`
 }).join('')}</div></div><section class="fieldShow rewardShow" aria-live="polite">${rewardDetail(selectedReward)}</section></div>`
}
function openPinnedGoal(){
 const pinned=fieldTarget(journal.pin);
 if(pinned?.field==='pairs')return fieldChallenge(pinned.i);
 if(pinned)selectedRecipe=pinned.key;
 journalOpen(1)
}
function fieldFoot(tab){
 const pinned=fieldTarget(journal.pin);
 const hints=['Select a species to see all five forms and its ability.','Pin a recipe to highlight matching draft picks.','Choose a pair to see its effects and pin it to your draft.','Titles and styles only change how the game looks.'];
 panel.querySelector('.fieldFoot').innerHTML=`<div>${pinned?`<button onclick="openPinnedGoal()">${fieldIcon('pin',17)} Draft pin · ${pinned.name} ›</button>`:hints[tab]}</div>${tab===0?`<button id="strikePreview" onclick="attackShow()">${fieldIcon('blades',18)} Attack preview ›</button><button id="abilityPreview" onclick="abilityShow()">${fieldIcon('star',18)} Ability preview ›</button>`:''}<span>${journalLocal?'Saved on this device · Pass & play counts both packs · Practice excluded':'Storage unavailable · Progress lasts for this session'}</span>`
}
function journalOpen(tab=0){
 const keyboardNav=document.activeElement?.matches('.fieldHead button:focus-visible');
 const labels=['Species','Discoveries','Challenges','Rewards'];
 const body=[fieldSpecies,fieldDiscoveries,fieldChallenges,fieldRewards][tab]();
 modal(`<section class="fieldBook" aria-label="Prehistoric collection">
  <div class="fieldHead">${emblem(12,70)}<div><span class="fieldLabel">Prehistoric</span><h2>Field Guide</h2></div>
  <nav aria-label="Collection">${labels.map((label,i)=>`<button data-tab="${i}" aria-pressed="${i===tab}" onclick="journalOpen(${i})">${fieldIcon(['paw','star','blades','cup'][i],25)}${label}${i===3?journalBadge():''}</button>`).join('')}</nav>
  </div><div class="fieldBody">${body}</div><footer class="fieldFoot"></footer></section>`);
 fieldFoot(tab)
 if(keyboardNav)panel.querySelector('.fieldHead [aria-pressed=true]').focus({preventScroll:true})
}
// Local guidance only. Consider every valid assignment, including future
// companions. A second copy of the same element won't advance a recipe.
function fieldFit(r,team){
 if(r.field==='pairs')return r.groups.flat().filter(k=>team.some(h=>h.mods.includes(k))).length;
 const [first,second]=r.groups;
 const slots=team.slice();
 while(slots.length<3)slots.push({mods:[]});
 const score=(h,ids)=>{
  const elements=new Set([...h.mods,...ids].filter(k=>k<8));
  return elements.size>2?-Infinity:ids.filter(k=>h.mods.includes(k)).length
 };
 return Math.max(...slots.map((h,i)=>score(h,first)+(second?
  Math.max(...slots.map((u,j)=>i===j?-Infinity:score(u,second))):0)))
}
function fieldHints(offer){
 if(!journal.pin||home||match?.classic)return;
 const r=fieldTarget(journal.pin);
 if(!r)return;
 const starter=s.phase==='starterAbility';
 const team=starter?[...s.team,baby(s.pendingSpecies)]:s.team;
 const before=fieldFit(r,team);
 function useful(k,i){
  if(!fits(team[i],k,s))return false;
  const next=team.map((h,j)=>j===i?{...h,mods:[...h.mods,k]}:h);
  if(r.field==='pairs'&&r.i===3&&!team.some(h=>h.mods.includes(11)||[3,4].every(id=>h.mods.includes(id)))){
   return k===11||([3,4].includes(k)&&fieldFit(fieldTarget('fusion:7'),next)>fieldFit(fieldTarget('fusion:7'),team))
  }
  return fieldFit(r,next)>before
 }
 const matching=k=>team.some((_,i)=>(!starter||i===team.length-1)&&useful(k,i));
 const mark=el=>{
  el.classList.add('matchesGoal');
  const button=el.querySelector('.splitPreview')||el;
  button.insertAdjacentHTML('beforeend',`<span class="draftPin" title="Pinned · ${r.name}" aria-label="Pinned · ${r.name}">${fieldIcon('pin',19)}</span>`)
 };
 if(offer!==undefined){
  panel.querySelectorAll('.packCard').forEach((el,i)=>{if(useful(offer,i))mark(el)});
  return
 }
 camp.querySelectorAll('[data-reward],[data-ability],[data-theme]').forEach(el=>{
  const {theme,reward,ability}=el.dataset;
  if(theme!==undefined?s.options.some(k=>themeOf(k)===+theme&&matching(k)):matching(+(reward??ability)))mark(el.closest('.choice'))
 })
}
function journalAnimal(id){
 const a=info(baby(id));
 modal('<div class="journal speciesSheet"><div class="tag">Prehistoric · '+a.role+'</div><h2>'+a.name+'</h2><div class="fieldMarks">'+speciesMarks(id)+'</div>'+statLine(a)+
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
