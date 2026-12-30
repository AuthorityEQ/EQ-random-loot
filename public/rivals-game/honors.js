'use strict';
// Presentation only. Scores come from completed daily reports, never from
// re-simulating a fight or sampling the draft's random number generator.
const honors=[
 ['MVP','impact','Damage dealt + HP restored + damage prevented.'],
 ['The Immovable','blocked','Damage prevented by shields, armor and other defenses.'],
 ['Serial Killer','kills','Enemies defeated, including summons.'],
 ['Miracle Worker','healed','HP restored, excluding excess healing.'],
 ['Now You See Me','flank damage','Damage to enemies focused on another companion.'],
 ['Little Legend','baby damage','Damage dealt while still in the Baby stage.'],
 ['Oppenheimer','biggest hit','Most HP removed from one enemy in a single hit.'],
 ['How Are You Alive?','close calls','Duels survived with less than 5% HP.']
];
function honorsBoard(m,sides=[0,1]){
 if(m.days.length!==FINAL||m.days.some(d=>!d.reports?.every(p=>p.report&&p.stats)))return [];
 const contenders=sides.flatMap(side=>m.days.at(-1).teams[side].map((h,index)=>{
  const values=honors.map(()=>0);
  for(const day of m.days){
   const p=day.reports[side],r=p.report[index],s=p.stats[index];
   if(!r||!s)continue;
   const damage=sumStat(r.damage),guard=sumStat(r.guard||{}),heal=sumStat(r.heal);
   values[0]+=damage+guard+heal;values[1]+=guard;values[2]+=s.kills;values[3]+=heal;
   // Missing instrumentation in earlier days makes the full-match award
   // unavailable. Don't mistake an unmeasured stat for a zero.
   values[4]+=s.flankDamage??NaN;
   if(r.stage===0)values[5]+=damage;
   values[6]=Math.max(values[6],s.biggestHit??NaN);
   values[7]+=Number(p.narrowEscapes?.[index])
  }
  return {id:h.id,stage:stageOf(h.mods.length),side,values:values.map(Math.round)}
 }));
 return honors.map((_,i)=>{
  const value=Math.max(...contenders.map(h=>h.values[i]));
  return {value,winners:value>0?contenders.filter(h=>h.values[i]===value):[]}
 })
}
function savePersonalBests(m,sides){
 let changed=false;
 honorsBoard(m,sides).forEach(({winners,value},i)=>{
  if(winners.length&&value>(journal.records[i]?.value||0)){
   const {id,stage}=winners[0];
   journal.records[i]={id,stage,value};changed=true
  }
 });
 return changed
}
function bestRecord(i){
 const r=journal.records[i];
 return r&&Number.isInteger(r.id)&&beasts[r.id]&&Number.isInteger(r.stage)&&stages[r.stage]&&Number.isFinite(r.value)&&r.value>0?r:null
}
const medal=(i,size)=>`<i class="medal" aria-hidden="true" style="width:${size}px;background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`;
const goalCounts=()=>[beasts,beasts,fusions,synergies,advancedLinks,journalPairs].map(list=>list.length);
const completeGuide=()=>goalCounts().every((n,i)=>journal[journalFields[i]].size===n);

// Vary the setting on each visit. A chosen mascot stays on the left.
let lobbyVisit=Math.floor(Date.now()/1000)%60;
function livingLobby(){
 const visit=lobbyVisit++,scenes=['summit','ice','arena','cinder','oak'];
 const place=scenes[visit%scenes.length],favorite=journal.favorite;
 const left=Number.isInteger(favorite)&&beasts[favorite]?favorite:visit%beasts.length;
 const right=(left+1+Math.floor(fleck(visit+305)*(beasts.length-1)))%beasts.length;
 const visitor=(right+1)%beasts.length;
 function resident(id,side){
  const [,,w,h]=bodyCell(id,4);
  return `<div class="roar ${side}">${sprite(id,4,Math.min(436,326*w/h))}</div>`
 }
 return `<div aria-hidden="true" class="wildScene ${place}">${scenery(place)}${motes(place)}
  ${resident(left,'jade')}${resident(right,'coral')}
  <div class="hatchling">${sprite(visitor===left?(visitor+1)%beasts.length:visitor,0,76)}</div>
 </div>`
}
function motes(theme){
 if(minimized())return '';
 return `<div aria-hidden="true" class="motes ${theme}">${seq(24,i=>`<i style="left:${fleck(i+21)*100}%;--drift:${Math.round(fleck(i+19)*172-86)}px;animation-delay:-${fleck(i+179)*14}s;animation-duration:${6+fleck(i+80)*9}s"></i>`)}</div>`
}
function favoriteAnimal(id){
 journal.favorite=journal.favorite===id?null:id;
 journalWrite();
 if(home){lobby();net?.decorateLobby()}
 trophyRoom(0,id)
}
function displayAnimal(id,stage,width=348,height=268,cl=''){
 const [,,w,h]=bodyCell(id,stage);
 return `<div class="exhibitAnimal ${cl}">${sprite(id,stage,Math.min(width,height*w/h))}</div>`
}
function hallScene(label,art,title,note,actions='',extra=''){
 return `<div class="hallScene">${motes('gold')}
  <div class="fieldLabel">${label}</div>
  <div class="exhibit">${art}</div>
  <div class="plaque"><h2>${title}</h2><div>${note}</div>${actions}</div>${extra}
 </div>`
}
function hallFrame(title,links,scene,shelf,footer){
 modal(`<section class="honorHall">
  <div class="fieldHead">${medal(8,65)}<div><span class="fieldLabel">Prehistoric</span><h2>${title}</h2></div>${links}</div>
  <div class="hallMain">${scene}<div class="hallShelf">${shelf}</div></div>
  <footer class="fieldFoot">${footer}</footer></section>`)
}
function hallTile(i,art,label,note,selected,action,dim=false){
 return `<button class="hallTile ${dim?'dim':''}" data-entry="${i}" aria-pressed="${i===selected}" onclick="${action}">
  ${art}<span>${label}<small>${note}</small></span></button>`
}
function mvpHighlight(){
 const top=honorsBoard(match)[0];
 if(!top?.winners.length)return 'Share your ghost to challenge a friend to all 15 days.';
 const [h]=top.winners;
 const label=top.winners.length===1?'MVP · '+beasts[h.id][0]+' ('+playerName(h.side)+')':'Shared MVP · '+top.winners.length+' companions';
 return `<button class="mvpLink" onclick="matchAwards()">${fieldIcon('crown',17)} ${label} · ${fmtStat(top.value)} impact ›</button>`
}
function matchAwards(selected=0){
 const board=honorsBoard(match);
 if(!board.length)return;
 const {value,winners}=board[selected], [label,metric,rule]=honors[selected];
 const owner=h=>`<b class="${tone(h.side)}">${playerName(h.side)} · ${beasts[h.id][0]}</b>`;
 const art=winners.length?winners.map(h=>displayAnimal(h.id,selected===5?0:h.stage,Math.min(354,450/winners.length),258)).join(''):medal(selected,188);
 const scene=hallScene(winners.length>1?'Shared award':winners.length?'Match leader':'Not awarded',art,label,
  winners.length?`<div class="laureates ${winners.length>2?'many':''}">${winners.map(owner).join('')}</div><strong>${fmtStat(value)} ${metric}</strong>`:Number.isFinite(value)?'No qualifying performance this match.':'This match predates this stat.',
  `<small>${rule}</small>`,winners.length?medal(selected,winners.length>1?87:106):'');
 const tiles=board.map(({winners,value},i)=>{
  const holder=winners.length>1?winners.length+' tied':winners.length?beasts[winners[0].id][0]:'';
  return hallTile(i,medal(i,78),honors[i][0],holder?holder+' · '+fmtStat(value):'Not awarded',selected,'matchAwards('+i+')',!winners.length)
 }).join('');
 hallFrame('Match awards',`<div class="hallScore">${playerName(0)} <strong>${match.score.join(' – ')}</strong> ${playerName(1)}</div>`,scene,
  `<h3>Across all 15 days</h3><div class="hallGrid awardsGrid">${tiles}</div>`,
  '<button onclick="hide()">‹ Back to results</button><span>Both packs compete for each award. '+(match.practice?'Practice matches don’t count toward records.':'Your personal bests are in the trophy room.')+'</span>')
}
function trophyRoom(tab=0,selected){
 const pages=['Statues','Emblems','Cosmetics','Records'],rewards=journalRewards();
 const total=journalFields.reduce((n,k)=>n+journal[k].size,0);
 const goals=goalCounts(),max=goals.reduce((a,b)=>a+b,0);
 const entries=[
  ()=>beasts.map(([name],i)=>[name,journal.mythics.has(i),face(i,4)]),
  ()=>journalPairs.map(([a,b,name],i)=>[name,journal.pairs.has(i),emblem(i,78)]),
  ()=>rewards.map(([,name,,ready],i)=>[name,ready,emblem(i+6,68)]),
  ()=>honors.map(([name],i)=>[name,!!bestRecord(i),medal(i,72)]),
  ()=>[['Prehistoric champion',completeGuide(),medal(8,82)]]
 ][tab]();
 const i=selected??Math.max(0,entries.findIndex(r=>r[1]));
 const [name,earned]=entries[i];
 let art,note,action='',extra='',label=earned?'Earned':'Locked';
 if(tab===0){
  label=earned?'Mythic · Gold statue':'Mythic · Stone statue';
  art=displayAnimal(i,4,363,265,earned?'goldFigure':'stoneFigure');
  note=earned?'Mythic form reached':'Reach Mythic with '+name+' to reveal the gold statue.';
  action=`<button class="pill" id="favorite" aria-pressed="${journal.favorite===i}" onclick="favoriteAnimal(${i})">${fieldIcon('star')} ${journal.favorite===i?'On main menu · Remove':'Feature on main menu'}</button>`
 }else if(tab===1){
  art=emblem(i,230);
  note=journalPairs[i].slice(0,2).map(k=>cards[k][0]).join(' + ');
  action=`<button class="pill" onclick="fieldChallenge(${i})">View challenge ›</button>`
 }else if(tab===2){
  art=emblem(i+6,222);note=rewards[i][2];
  if(earned&&fieldEquipped(rewards[i][0],name))label='Equipped';
  action=`<button class="pill" onclick="openReward(${i})">Preview ${earned?'& equip':'reward'} ›</button>`
 }else if(tab===3){
  const r=bestRecord(i);
  label=r?'Personal best · '+beasts[r.id][0]:'Personal best';
  art=r?displayAnimal(r.id,i===5?0:r.stage):medal(i,218);
  if(r)extra=medal(i,113);
  note=(r?'<strong>'+fmtStat(r.value)+' '+honors[i][1]+'</strong>':'No record yet')+'<small>'+honors[i][2]+'</small>'
 }else{
  label=earned?'Collection complete':'Expansion trophy · Locked';
  art=earned?medal(8,262):'<div class="unearnedCup">'+medal(8,262)+'</div>';
  note=earned?'Every Prehistoric goal complete.':'Win with every species, reach every Mythic form and complete all discoveries and challenges.';
  action='<button class="pill" onclick="journalOpen()">Open Field Guide ›</button>'
 }
 const title=['Mythic statues','Mutation challenges','Titles & styles','Single-match records','Field Guide progress'][tab];
 const scene=hallScene(label,art,name,note,action,extra);
 const tiles=entries.map(([n,ok,img],j)=>{
  const state=tab===3&&ok?fmtStat(bestRecord(j).value):tab===0?(ok?'Gold':'Stone'):ok?'Earned':'Locked';
  return hallTile(j,img,n,state,i,'trophyRoom('+tab+','+j+')',!ok)
 }).join('');
 const progress=journalFields.map((field,k)=>{
  const names=['Species wins','Mythic forms','Fusions','Pack synergies','Advanced synergies','Challenges'];
  return `<button onclick="journalOpen(${[0,0,1,1,1,2][k]})">${fieldMeter(['crown','gem','star','paw','star','blades'][k],names[k],journal[field].size,goals[k])}</button>`
 }).join('');
 const links=`<nav aria-label="Trophy room">${pages.map((p,j)=>`<button aria-pressed="${tab===j}" data-hall="${j}" onclick="trophyRoom(${j})">${p}</button>`).join('')}</nav>`;
 hallFrame('Trophy room',links,scene,`<h3>${title}<small>${tab===4?total+' / '+max:entries.filter(e=>e[1]).length+' / '+entries.length}</small></h3>
  <div class="hallGrid shelf${tab}">${tab===4?progress:tiles}</div>`,
  `<button onclick="trophyRoom(4)" class="cupLink">${medal(8,40)} Prehistoric cup · ${total} / ${max} ${fieldBar(total,max)} ›</button>
   ${findLink()}<span>${journalLocal?'Saved on this device':'Session only'} · Practice excluded</span>`)
}

// An inbox of first discoveries keeps ceremonies optional, even during a rematch.
function validFind(key){
 if(typeof key!=='string')return false;
 const [field,id]=key.split(':'),i=Number(id);
 if(key!==field+':'+i||!Number.isInteger(i)||i<0)return false;
 if(field==='reward')return !!journalRewards()[i]?.[3];
 if(field==='crown')return i===0&&completeGuide();
 if(!journalFields.includes(field)||!journal[field].has(i))return false;
 return field==='wins'||field==='mythics'?!!beasts[i]:!!fieldTarget(key)
}
function pendingFinds(){
 return journal.finds.filter(validFind).reverse()
}
function findBadge(){
 const n=pendingFinds().length;
 return n?`<span class="findCount">${n}</span>`:''
}
function findLink(){
 const n=pendingFinds().length;
 return n?`<button id="seeFinds" onclick="celebrateFinds(true)">${fieldIcon('star')} ${n} new · View unlocks ›</button>`:''
}
function findIcon(key,w){
 const [field,id]=key.split(':'),i=Number(id);
 if(field==='reward')return emblem(i+6,w);
 if(field==='pairs')return emblem(i,w);
 if(field==='crown')return medal(8,w);
 if(field==='wins'||field==='mythics')return face(i,field==='wins'?2:4);
 const r=fieldTarget(key);
 return '<div class="miniRunes">'+r.groups.flat().map(k=>icon(k,'tiny')).join('')+'</div>'
}
function findInfo(key){
 const [field,id]=key.split(':'),i=Number(id);
 if(field==='crown')return ['Collection complete','Prehistoric cup','You completed every goal in the Prehistoric Field Guide.',medal(8,248)];
 if(field==='reward'){
  const [kind,name]=journalRewards()[i];
  const note={title:'Equip this title to display it with your name in solo matches.',swamp:'Your Devil Frog can now wear new Alpha and Mythic forms.',dusk:'Give your battlefield a warm sunset glow.',gilded:'Give your pack’s portraits an amber frame.'};
  return [styleLabels[kind]+' unlocked',name,note[kind],emblem(i+6,232)]
 }
 if(field==='wins'||field==='mythics'){
  const mythic=field==='mythics';
  return [mythic?'Mythic form reached':'First match win',beasts[i][0],mythic?'Your statue has turned to gold in the trophy room.':'A new victory crown in your Field Guide.',displayAnimal(i,mythic?4:2)]
 }
 const r=fieldTarget(key);
 const names=r.groups.flat().map(k=>cards[k][0]);
 if(field==='pairs')return ['Challenge won',r.name,names.join(' + '),emblem(i,224)];
 const title={fusion:'Fusion discovered',links:'Pack synergy discovered',advanced:'Advanced synergy discovered'}[field];
 return [title,r.name,names.join(' + '),`<div class="converge">${r.groups.flat().map(k=>icon(k)).join('')}</div>`]
}
function findNotice(final){
 const keys=pendingFinds();
 if(!keys.length)return '';
 const [label,name]=findInfo(keys[0]);
 return `<button class="unlockBanner ${final?'grand':''}" onclick="celebrateFinds()" id="unlockBanner">
  ${findIcon(keys[0],48)}<span>${label} · <b>${name}</b></span>${keys.length>1?' +'+(keys.length-1):''}
  <strong>View unlocks ›</strong></button>`
}
function celebrateFinds(fromHall=false){
 const keys=pendingFinds();
 if(!keys.length)return;
 const viewed=new Set();
 function finish(all=false){
  const remove=all?new Set(keys):viewed;
  journal.finds=journal.finds.filter(k=>!remove.has(k));
  journal.unseen=journal.unseen.filter(i=>!remove.has('reward:'+i));
  journalWrite();
  const badge=camp.querySelector('.findCount');
  if(badge)badge.outerHTML=findBadge();
  const banner=$('unlockBanner');
  if(banner)banner.outerHTML=findNotice(match?.day===FINAL);
  if(fromHall)trophyRoom();else hide()
 }
 function showAt(n){
  const key=keys[n], [kind,name,note,art]=findInfo(key),i=Number(key.split(':')[1]);
  viewed.add(key);
  const reward=key.startsWith('reward:')?journalRewards()[i]:null;
  const rail=keys.map((k,j)=>`<button class="findTile" title="${findInfo(k)[1]}" aria-label="${findInfo(k)[1]}" aria-pressed="${j===n}" data-find="${j}">${findIcon(k,50)}</button>`).join('');
  const actions=`<div class="row">${reward?'<button class="pill dark" id="wearNew"></button>':''}<button class="pill" id="nextFind">${viewed.size===keys.length?'Done':'Next unlock ›'}</button></div>`;
  modal(`<div class="ceremony">
   ${hallScene(kind,art,name,note,actions)}
   <div class="findRail">${rail}</div>
   <div class="ceremonyFoot"><span>New in your collection · ${viewed.size} / ${keys.length} seen</span>${keys.length>1?'<button id="skipFinds">Skip all ›</button>':''}</div>
  </div>`,true,()=>finish());
  panel.querySelectorAll('[data-find]').forEach(el=>el.onclick=()=>showAt(+el.dataset.find));
  const active=panel.querySelector('.findTile[aria-pressed=true]');
  active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.clientWidth/2+active.offsetWidth/2;
  if(reward){
   const label=()=>$('wearNew').textContent=fieldEquipped(reward[0],reward[1])?'Remove':'Equip';
   label();$('wearNew').onclick=()=>{journalWear(i,false);label()}
  }
  if($('skipFinds'))$('skipFinds').onclick=()=>finish(true);
  $('nextFind').onclick=()=>{
   const next=keys.findIndex(k=>!viewed.has(k));
   if(next<0)finish();else showAt(next)
  };
  sfx.ui(reward?'join':'relic')
 }
 showAt(0)
}
