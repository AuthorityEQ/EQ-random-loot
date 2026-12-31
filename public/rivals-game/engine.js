'use strict';
// Rivals-specific progression and single-copy counters. The original IDs 0–15
// remain stable for existing saved games and challenge codes.
const milestones=[1,3,5,7,9], stageOf=n=>Math.min(4,Math.max(0,Math.floor((n-1)/2)));
const evolves=n=>stageOf(n)>stageOf(n-1);
const stackScale=n=>[0,1,1.4,1.65][n]??1.65;
// Use raw Shadow copies and completed combat seconds, independent of playback speed.
const shadowStarts=[0,10,16,22],shadowCaps=[0,50,60,70],shadowStep=2;
function shadowPercent(copies,seconds=0,legacy=false){
 if(!copies)return 0;
 if(legacy)return 22*stackScale(copies);
 return Math.min(shadowCaps[copies],shadowStarts[copies]+shadowStep*Math.floor(seconds))
}
function shadowText(copies){
 return shadowPercent(copies)+'% crit chance, +'+shadowStep+'% per second up to '+shadowCaps[copies]+'%. Crits deal 3× damage.'
}
const thornsRate=.30,briarRate=.40;
const burstRate=.15,hunterShot=.40,hunterBonus=.30;
// Damage immunity ends with stealth. Archived rounds allowed splash through it.
const stealthImmune=(pack,target)=>target.stealth&&!pack.legacyStealth;
// One pulse per connected basic attack. The tryout and the duel use the same
// attack path. Damage from a pulse cannot start another pulse.
function starburst(pack,a){
 const amount=a.atk*burstRate*a.m[12],color=cards[12][3];
 pack.log?.use(a,'Starburst');
 for(const foe of pack.enemies)if(foe.hp>0&&!stealthImmune(pack,foe)){
  pack.emit('star',foe,a,color);
  pack.hurt(a,foe,amount,color,false,true,0,false,'Starburst')
 }
}
// Append new counter IDs after the original rares so saved teams and challenge codes stay valid.
const thickHideId=34,thickHideRate=.35;
const counterIds=[16,17,18,19,20,21,thickHideId];
const counterCards=[
 ['Thorns','Each direct hit you take returns '+(100*thornsRate)+'% of your ATK to the attacker.',0,'#bcf77e'],
 ['Wound','Direct hits cut the target’s healing by 55% for 3s.',0,'#ff8688'],
 ['Shed Skin','Resist every second application of each debuff and clear that effect, including all Poison stacks.',0,'#94fffc'],
 ['Executioner','Direct hits add 4% of the target’s max HP, up to 75% of your ATK.',0,'#ffb652'],
 ['Hunter','Deal '+(100*hunterBonus)+'% more direct damage to ranged foes. Hitting a melee foe fires a '+(100*hunterShot)+'% ATK shot at the nearest visible ranged foe.',0,'#ffd16c'],
 ['Dispel','Strip shields on direct hits. Deal double direct damage to summons.',0,'#ddb0ff'],
 ['Thick Hide',`Take ${thickHideRate*100}% less damage from ranged basic attacks, including bounces and feathers.`,0,'#ffbf76']
];
const counterLabels=['Fast attackers','Healing','Control, Poison & Wound','High HP','Ranged attackers','Shields & summons','Ranged attacks'];
// Historic replays used card 18 for Purity.
const controlTime=(u,n)=>u.legacyPurity&&u.m?.[18]?n*.45:n;
// Both players draw from the same rules. Never read the hidden current-day pick.
function counterPool(s){
 const foe=s.scout||[],has=(...ks)=>foe.some(h=>h.mods.some(k=>ks.includes(k))),ids=(...ns)=>foe.some(h=>ns.includes(h.id));
 return [ids(0,1,5,6,10)||has(10,11),ids(7)||has(4,9,44,45)||foe.some(h=>info(h).has(5)||info(h).has(11)),
  ids(3,4,5)||has(1,3,17),ids(2,4,7,8,9,11)||has(5)||foe.some(h=>info(h).hp>=230),
  ids(3,6),ids(11)||has(7,11,43)||foe.some(h=>info(h).has(7)),ids(3,6)]
  .flatMap((ok,i)=>ok&&eligible(s,counterIds[i])?[counterIds[i]]:[])
}
function addCounterOption(s,old){
 const available=counterPool(s).filter(k=>!old.includes(k));
 if(!available.length)return;
 if(s.wave!==6&&s.wave!==10&&Math.random()>=.50)return;
 // Preserve an offered fusion wherever possible.
 const plain=s.options.filter(k=>!s.team.some(h=>fits(h,k,s)&&!h.mods.includes(k)&&fusions.some(([a,b])=>
  a===k&&h.mods.includes(b)||b===k&&h.mods.includes(a))));
 const ix=plain.length?s.options.indexOf(pick(plain)):rnd(s.options.length);
 s.options[ix]=pick(available)
}
// Only the previous completed round can contribute evidence. Retain the reason
// with the score so the post-lock reveal can explain an actual selected move.
function readBattle(last,side){
 const out={};
 if(!last?.reports)return out;
 const ours=last.reports[side],foes=last.reports[1-side],team=last.teams[1-side];
 const total=(r,key)=>r.stats.reduce((v,x)=>v+(x[key]||0),0);
 const note=(ks,value,text,owner=-1)=>{
  for(const k of ks)if(!out[k]||out[k].value<value)out[k]={value,text,owner}
 };
 const dmg=total(foes,'damage'),healing=total(foes,'heal'),blocked=total(foes,'shielded');
 const cc=total(ours,'controlled'),venom=total(ours,'poisonTaken'),summons=total(foes,'summons');
 const round=Math.round;
 const pressure=ours.stats.map((u,i)=>({i,n:u.directHits||0})).sort((a,b)=>b.n-a.n)[0];
 if(pressure.n>=4){
  const label=beasts[last.teams[side][pressure.i].id][0]+' took '+pressure.n+' hits';
  note([16],Math.min(5,pressure.n*.65),label,pressure.i);
  note([13,5,1],1.5,label,pressure.i)
 }
 const fallen=ours.stats.findIndex(u=>u.fellAt!=null&&u.fellAt<=5);
 if(fallen!==-1)note([5,14,7,9],3.5,beasts[last.teams[side][fallen].id][0]+' fell in '+ours.stats[fallen].fellAt.toFixed(1)+'s',fallen);
 if(healing>=15){
  const label='Your pack healed '+round(healing)+' HP';
  note([17],Math.min(6,2+10*healing/Math.max(1,total(ours,'damage'))),label);
  note([8,6],1.2,label)
 }
 if(cc>=.65||venom>=10){
  const owner=ours.stats.map((x,i)=>({i,impact:(x.controlled||0)*22+(x.poisonTaken||0)})).sort((a,b)=>b.impact-a.impact)[0].i;
  note([18],Math.min(6,2+cc*.7+venom*.04),venom>cc*22?'Poison dealt '+round(venom)+' damage':'My pack was slowed or stunned for '+cc.toFixed(1)+'s',owner)
 }
 if(summons||blocked>5){
  const label=summons?'You called '+summons+(summons===1?' summon':' summons'):'Your shields absorbed '+round(blocked);
  note([21],Math.min(5,2+summons+blocked/32),label);
  if(summons)note([0,2,15],1.6,label)
 }
 team.forEach((h,i)=>{
  const share=foes.stats[i].damage/Math.max(1,dmg),a=packInfo(stateFor(team,last.wave),h);
  if(firesShot(a)&&share>=.32){
   const label=a.name+' dealt '+round(share*100)+'% of your damage';
   note([20,thickHideId],Math.min(6,2+5*share),label);note([7,14],1.5,label)
  }
  if(foes.hp[i]>0&&a.hp>=210){
   const label=a.name+' had '+foes.hp[i]+' HP left';
   note([19],Math.min(5,2+foes.hp[i]/60),label);note([3,8,6],1.6,label)
  }
 });
 return out
}

'use strict';
// The same fixed-step simulation drives both the game and the balance tests.
const mammothStomp={power:.60,stun:.6};
const webSlow=.3;
const webReach=260,webDamage=[.45,.25],adrenalineRate=.5;
const turtleShell={reflection:.35,guard:.10};
const previousShell={reflection:.45,guard:.12};
const spiritPack={count:4,hp:.25,atk:.05,size:.42};
const spiderlingHP=.22;
function spiritStats(hero){
 // Keep fractions in combat. Rounding each small hit disproportionately buffs low-ATK packs.
 return {hp:(hero.max??hero.hp)*spiritPack.hp,atk:hero.atk*spiritPack.atk}
}
function spiritCopy(hero){
 // Keep the owner's art and physical stats, but no skills, fusions or innate triggers.
 return {...hero,...spiritStats(hero),mini:true,ghost:true,element:undefined,color:'#c583ff',
  m:hero.m.map(()=>0),stacks:hero.stacks.map(()=>0),active:[],has:()=>false}
}
const innateId=a=>a.mini?-1:a.id;
const beasts=[
 ['Dire Wolf','Pack leader','Every fourth bite boosts the pack’s attack and movement speed by 35% for 2s.',160,16,.84,65,152],
 ['Velociraptor','Assassin','With allies, starts hidden and immune to damage until its first bite. Double damage to foes at half HP or less.',130,13,.59,60,198],
 ['Triceratops','Vanguard','Charges on hits 1, 5, 9 and so on, dealing 75% ATK in an area.',202,19,1.23,78,126],
 ['Devil Frog','Marsh hunter',`Tongue bounces twice within ${webReach} range per hop. Damage 100% → 45% → 25%. Slow ${webSlow}s → 0.15s → 0.075s.`,98,11,.93,345,114],
 ['Mammoth','Guardian',`Draws melee foes. Every third hit deals ${Math.round(100*mammothStomp.power)}% ATK nearby and stuns for ${mammothStomp.stun}s.`,238,15,1.39,85,104],
 ['Titanoboa','Constrictor','Every third hit deals 2.4× damage and binds for 1s.',135,17,.91,115,134],
 ['Pterodactyl','Sky hunter','Flings feathers at two extra foes for 50% damage. Evades one in four hits.',100,11,.94,298,182],
 ['Ancient Croc','Bruiser','Prefers foes with high HP. Heals for 20% of direct bite damage.',182,22,1.21,72,128],
 ['Ankylosaurus','Defender',`Reflects ${turtleShell.reflection*100}% of HP lost to direct hits and reduces damage to the pack by ${turtleShell.guard*100}%.`,212,15,1.17,76,91],
 ['T. rex','Armor breaker','First bite and every third bite after it crack the target for 2.5s. Your pack’s direct hits deal 20% more damage to it.',196,27,1.58,87,110],
 ['Smilodon','Ambusher','With allies, starts hidden and immune to damage until it attacks. Hunts ranged foes. First hit per foe adds 90% ATK.',145,15,.85,67,178],
 ['Brachiosaurus','Protector','First hit and every third hit after it shield the weakest pack member for 8% of Brachiosaurus’s max HP.',230,15,1.38,135,98]
];
const stages=['Baby','Juvenile','Adult','Alpha','Mythic'];
// Shared drafts encode an index into each of the four core themes.
const sharedThemes=['Death & Sacrifice','Critical Strikes','Healing & Regeneration','Berserker'];
const rareThemes=[...sharedThemes,'Summoning','Predator'];
const rareColors=['#ff8a92','#deabff','#74efc5','#ffc674','#7deaff','#ff9ec9'];
const lastGiftId=35,lastGiftRate=.25,lastGiftRange=230;
const mendingPawsId=36,mendingPawsRate=.02;
const hiveMindId=37,hiveMindRate=.12,hiveMindCap=5;
const ambushId=38,smokeBombId=39,distractedId=40;
const ambushRate=.5,rushRate=.70,smokeHeal=.25,distractedRate=.60;
const gigantismId=41,giantHealth=.40,giantSize=.25;
const bloodWaterId=42;
const lastRoarId=43,redFangId=44,regrowthId=45,firstFangId=46;
const summoningIds=[lastGiftId,mendingPawsId,hiveMindId,firstFangId];
const canSummon=h=>h.mods.includes(11)||(h.mods.includes(3)&&h.mods.includes(4));
function hiveMindBonus(allies){
 let count=0;
 for(const u of allies){
  if(u.hp<=0||(!u.mini&&!u.spawned))continue;
  count++;
  if(count===hiveMindCap)break;
 }
 return count*hiveMindRate
}
const rareCards=[
 ['Cannibalize','Gain 60% of starting ATK when one teammate falls and another 120% when the second falls.'],
 ['Afterlife','Keep attacking as an untargetable ghost for 3s after death.'],
 ['Inheritance','Give allies 70% of starting ATK on death. From Adult, give 30% at half HP and 40% on death instead.'],
 ['Precision','Every third landed attack is a guaranteed 3× critical hit.'],
 ['Overflow','Critical hits splash 75% damage to other enemies within 230 range.'],
 ['Blood Rush',`Critical hits grant +${100*rushRate}% attack speed for 3s.`],
 ['Overheal','Shield for 100% of incoming healing. First heal adds 20% max HP to the shield.'],
 ['Contagious Recovery','Share 150% of incoming healing with each teammate. Recover half the excess that doesn’t become shields.'],
 ['Adrenaline',`Restoring HP grants +${adrenalineRate*100}% ATK for 3s. Further heals refresh the timer.`],
 ['Desperation','Gain 3% attack speed per 4% of missing HP.'],
 ['Enrage','Deal 80% more damage while below 60% HP.'],
 ['Undying','Once per fight, survive lethal damage at 1 HP and stay alive for 2s.'],
 ['Last Gift',`When this animal’s summons die, each deals ${100*lastGiftRate}% of its own max HP to all enemies within ${lastGiftRange} range.`],
 ['Mending Paws',`Each summon’s basic hit heals the ally with the lowest HP percentage for ${100*mendingPawsRate}% of that ally’s max HP.`],
 ['Hive Mind',`Gain ${hiveMindRate*100}% attack speed per living allied summon, up to ${hiveMindCap*hiveMindRate*100}%.`],
 ['Ambush','Start hidden and take no damage in stealth. Your first hit stuns for 1s. Your first 3 hits each add 50% of starting ATK.'],
 ['Smoke Bomb',`Once per fight at half HP or less, clear debuffs and restore ${100*smokeHeal}% of max HP.`],
 ['Distracted',`Deal ${100*distractedRate}% more damage to enemies targeting another teammate.`],
 ['Gigantism',`Gain ${100*giantHealth}% max HP and grow ${100*giantSize}% larger without taking up extra space in combat.`],
 ['Blood in the Water','When a foe drops below half HP, dash into range for a free basic attack. Once per foe. Excludes summons.'],
 ['Last Roar','On death, shield each surviving teammate for 25% of this animal’s max HP.'],
 ['Blood Moon','Each critical hit heals this animal for 10% of its max HP.'],
 ['Regrowth','Below 60% HP, heal 5% of max HP every second. Up to 8 heals per battle.'],
 ['First Fang','Each of your summons deals an extra 60% of your starting ATK on its first landed hit.']
];
// Card and icon IDs stay stable even when a theme gains a fourth option.
const rareGroups=[[22,23,24,lastRoarId],[25,26,27,redFangId],[28,29,30,regrowthId],[31,32,33,gigantismId],summoningIds,[ambushId,smokeBombId,distractedId,bloodWaterId]];
const rareIds=rareGroups.flat().sort((a,b)=>a-b);
const isRare=k=>rareIds.includes(k);
const rareDay=d=>d===6||d===11;
const themeOf=k=>rareGroups.findIndex(group=>group.includes(k));
const inTheme=i=>rareGroups[i]?.slice()??[];
const cards=[
 ['Fire','Splash 18% damage around each hit.',4,'#ff783c'],
 ['Ice','Chill targets and deal 22% extra damage.',4,'#75daff'],
 ['Lightning','Arc to two more foes for 35% damage.',5,'#ffe15a'],
 ['Poison','Stack 100% extra damage over 2 seconds.',4,'#b7f541'],
 ['Nature','Heal the weakest ally for 30% of attack on hit.',4,'#67f691'],
 ['Earth','Gain 28% health and 8% damage resistance.',4,'#ffb267'],
 ['Shadow',shadowText(1),4,'#d58eff'],
 ['Light','Grant all allies a 12% starting shield.',4,'#ffdf86'],
 ['Double Claw','Every other attack adds 90% ATK + 3% of the foe’s max HP (bonus capped at 60% ATK).',4,'#b8c8ff'],
 ['Bloodlust','Direct hits heal 30% ATK, doubled below half HP.',5,'#ff6c81'],
 ['Gale','Attack 32% faster and move 25% faster.',4,'#59caff'],
 ['Spirit Pack',`Summon ${spiritPack.count} mini copies with ${spiritPack.hp*100}% of your max HP and ${spiritPack.atk*100}% of your ATK each. Basic attacks only.`,7,'#c583ff'],
 ['Starburst','Each basic hit deals an extra '+(100*burstRate)+'% ATK to every visible enemy.',5,'#ff7bdd'],
 ['Briar Shell','Return '+(100*briarRate)+'% of HP lost to direct hits to the attacker.',4,'#a9e95d'],
 ['Phoenix','Revive once per battle with 40% health.',6,'#ff9543'],
 ['Echo','Every third attack hits two more foes for 75% ATK, or the lone target.',5,'#73ffe9']
];
counterIds.forEach((k,i)=>{cards[k]=counterCards[i]});
rareIds.forEach((k,i)=>{cards[k]=[...rareCards[i],0,rareColors[themeOf(k)]]});
const blizzardCooldown=1.5;
const fusions=[
 [0,2,'Plasma','Lightning arcs deal 20% splash damage, at most once per enemy per attack.'],
 [0,3,'Combustion','Striking poisoned foes causes a blast for 130% ATK.'],
 [0,5,'Magma','Every third hit erupts around you for 130% ATK.'],
 [1,2,'Blizzard',`Chained lightning freezes up to two enemies for 0.6s. Each target can freeze once every ${blizzardCooldown}s.`],
 [1,5,'Glacier','Chill nearby attackers and absorb 18% more damage.'],
 [1,7,'Aurora','Every third hit restores 5% of the whole pack’s health.'],
 [2,6,'Phantom','Critical strikes call three extra bolts.'],
 [3,4,'Plague','Every third attack hatches a venomous froglet.'],
 [3,6,'Nightshade','Double poison damage and execute lesser foes below 15% health.'],
 [4,5,'Ancient','Regenerate 2% of maximum health every second.'],
 [4,7,'Bloom','Double Nature healing and start with a second shield.'],
 [6,7,'Eclipse','Critical strikes heal the entire pack for 12% of attack.'],
 [0,1,'Steam','Every third hit scalds nearby foes for 90% attack damage.']
];
const relics=[
 ['Predator’s Eye','All attacks gain 8% power.',8],
 ['War Drum','Your pack attacks 9% faster.',10],
 ['Wild Heart','All allies gain 12% health.',9],
 ['Falling Star','Every fifth hit deals 60% extra damage.',12],
 ['Soul Seed','Kills heal their attacker for 1.5% of max health.',4],
 ['Sunstone','Begin each fight with a shield worth 10% of max health.',7],
 ['River Mist','Enemies take 12% longer to recover from chills and stuns.',1],
 ['Thorn Crown','Reflect 15% of incoming damage.',13],
 ['Night Fang','Gain 5% life steal on direct attacks.',6],
 ['Storm Glass','Gain a 7% chance to deal triple damage.',2],
 ['Second Wind','Recover one lost heart immediately.',14]
];
const rank=(list,i)=>list.filter(k=>k===i).length;
const risks=['Easy','Medium','Hard'],DAYS=15;
const isBossDay=day=>day%5===0;
// Permanent first-clear rewards. Each unique effect is applied once to every ally.
const bossCharms=[
 {id:'root',day:5,name:'Root Grip',icon:4,effect:'Boar and Ram charges deal 2 less damage. Ram knockback drops from 60 to 48.',foes:[0,11]},
 {id:'thaw',day:10,name:'Thawstone',icon:1,effect:'Slows and freezes wear off 10% sooner. Whiteout lasts 1.8s instead of 2s.',foes:[6,9,14]},
 {id:'ember',day:15,name:'Ember Scale',icon:0,effect:'Each fire hit deals 10 less damage. Cinderwing’s shot and Dragonfire count separately.',foes:[15]},
 {id:'quake',day:20,name:'Quake Shell',icon:5,effect:'Each ally takes 5 less damage from Stampede, Whiteout and Dragonfire.',foes:[12,14,15]},
 {id:'spore',day:25,name:'Spore Veil',icon:3,effect:'Sporecap shots deal 2 less damage, including shots from Old Oak’s summons.',foes:[5,13]},
 {id:'frost',day:30,name:'Frost Pelt',icon:15,effect:'Each frost hit deals 8 less damage. Covers Frostfang’s claws and Whiteout.',foes:[14]},
 {id:'blood',day:35,name:'Bloodstone',icon:9,effect:'Bats and enemies with Leech recover 10% less health from life steal.',foes:[7]},
 {id:'wind',day:40,name:'Wind Guard',icon:10,effect:'Each enemy projectile deals 1 less damage. Stacks with fire and spore resistance.',foes:[2,5,9,13,15]}
];
const charmsThrough=day=>bossCharms.filter(c=>c.day<=day).map(c=>c.id);
const charmSet=ids=>Object.fromEntries((ids||[]).map(id=>[id,true]));
const statusDuration=(charms,seconds)=>charms?.thaw?seconds*.9:seconds;
const ramPush=charms=>charms?.root?48:60;
const stolenHealth=(charms,power)=>power*.65*(charms?.blood?.9:1);
// A boss's third attack can deal both a direct hit and a separate pack-wide hit.
function charmReduction(charms,attacker,special=false,hit=attacker.hits){
 if(!charms)return 0;
 const id=attacker.id;
 let saved=id===15&&charms.ember?10:id===14&&charms.frost?8:0;
 if(special)return saved+(charms.quake?5:0);
 if(charms.wind&&firesShot(attacker))saved++;
 if(charms.spore&&id===5)saved+=2;
 if(charms.root&&hit===1&&(id===0||id===11))saved+=2;
 return saved
}
const afterCharms=(amount,cut)=>amount>1?Math.max(1,amount-cut):amount;
const isRecruitDay=day=>day===1||day===2||day===5;
// Use the same encounter and progress reward for every pack, even on legacy saves.
const encounterRisk=(day,choice)=>isBossDay(day)?1:choice;
const trailPoints=[2,3,4];
const trailLength=15;
const trailMarks={
 5:{label:'Reroll',reward:'Reroll token'},
 9:{label:'Upgrade',reward:'Extra upgrade',choice:'bonus'},
 15:{label:'Relic',reward:'Trail relic',choice:'relic'}
};
const victoryPoints=(day,risk)=>trailPoints[encounterRisk(day,risk)];
function trailRewards(progress,amount){
 const prizes=[];
 for(let i=0;i<amount;i++){
  const mark=trailMarks[(progress+i)%trailLength+1];
  if(mark)prizes.push(mark);
 }
 return prizes;
}
function updateTrailSave(s){
 // Preserve completed cycles and claimed milestones when loading a 10-point trail.
 if(!s.trailLength){
  s.progress=Math.round(s.progress*trailLength/10);
  s.trailLength=trailLength;
 }
 return s;
}
const monsters=[
 // name, hp, hit, seconds per attack, reach, speed, draw size, behavior
 ['Boar',26,5,1.3,51,111,86,'Charges on first hit'],
 ['Rat',13,3,.98,39,148,57,'Hunts in swarms'],
 ['Hornet',14,4,1.3,192,155,60,'Ranged stings'],
 ['Fox',22,5,.92,46,182,75,'Hunts the weakest'],
 ['Scarab',41,5,1.55,47,86,76,'Armored front line'],
 ['Sporecap',22,6,1.65,270,75,76,'Ranged spores'],
 ['Scorpion',31,7,1.42,90,112,82,'Slows attacks'],
 ['Bat',14,4,1.04,45,194,63,'Steals life'],
 ['Bear',61,11,1.6,72,101,110,'Heavy blows'],
 ['Toad',32,7,1.6,235,89,90,'Spits sticky bile'],
 ['Panther',35,7,.93,55,181,94,'Hunts the weakest'],
 ['Ram',43,8,1.43,58,151,94,'Knockback charge'],
 ['Tusk King',285,18,1.4,91,115,188,'Shockwave every third hit'],
 ['Old Oak',365,19,1.45,148,82,191,'Summons sporecaps'],
 ['Frostfang',412,23,1.42,94,124,194,'Blizzards slow the pack'],
 ['Cinderwing',540,25,1.39,225,116,218,'Breathes fire across the pack']
];
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function baby(id){return {id,mods:[]}}
function packBonus(team){
 return team.length===3?Math.min(4,...team.map(h=>stageOf(h.mods.length)))*10:0;
}
function packInfo(s,h,next){
 let after=next===undefined?h:{...h,mods:[...h.mods,next]};
 return info(after,s.relics,packBonus(s.team.map(u=>u===h?after:u)));
}
function info(h,relic=[],bonus=0){
 let [name,role,text,hp,atk,delay,range,speed]=beasts[h.id],m=Array(cards.length).fill(0),n=h.mods.length,stage=stageOf(n);
 h.mods.forEach(i=>m[i]++);
 let stacks=m.slice();
 for(let i=0;i<m.length;i++)m[i]=stackScale(m[i]);
 let active=fusions.filter(([a,b])=>m[a]&&m[b]),has=i=>active.includes(fusions[i]);
 let element=h.mods.filter(i=>i<8).sort((a,b)=>m[a]-m[b]).pop();
 const affinity=([a,b])=>stacks[a]+stacks[b]+((a===element||b===element) ? .2 : 0);
 active.sort((x,y)=>affinity(x)-affinity(y));
 let form=active.at(-1)?.[2]||cards[element]?.[0]||'Wild';
 let growth=(1+.061*Math.min(n,15))*(1+.18*stage)*(1+bonus/100);
 const baseHP=Math.round(hp*growth*(1+.28*m[5])*(1+.12*rank(relic,2)));
 return {id:h.id,name,role,text,stage,m,stacks,element,active,has,form,color:cards[element]?.[3]||'#ffd979',
 hp:m[gigantismId]?Math.round(baseHP*(1+giantHealth)):baseHP,atk:Math.round(atk*growth*(1+.08*rank(relic,0))),
 delay:delay/(1+.32*m[10]+.09*rank(relic,1)),range:range+stage*6,speed:speed*(1+.25*m[10])};
}
function cap(i){return i>=16?1:i<8?3:[2,2,3,1,2,2,1,2][i-8]}
const elementsOf=h=>[...new Set(h.mods.filter(k=>k<8))];
function blocked(s,h,i){
 if(!h)return 'Recruit a baby';
 if(i===hiveMindId){
  if(!(s?.team??[h]).some(canSummon))return 'Your pack needs Spirit Pack or Plague';
 }else if(summoningIds.includes(i)&&!canSummon(h))return 'Needs Spirit Pack or Plague';
 if(h.mods.filter(k=>k===i).length>=cap(i))return 'Max stacks';
 if(i<8&&!h.mods.includes(i)&&elementsOf(h).length>=2)return 'Both elements chosen';
 return '';
}
function fits(h,i,s){return !blocked(s,h,i)}
function eligible(s,i){return s.team.some(h=>fits(h,i,s))}


// Encounters use a threat budget. Small units cost less, so a swarm can outnumber a herd.
const patrols=[
 ['Underfoot',1,0],['Sting Patrol',4,2],['Foxfire',3,1],['Blood Moon',7,3],
 ['Spore Garden',5,4],['The Stampede',0,11],['Pincer Pass',6,2],['Honey Heist',8,2],
 ['Bog Chorus',9,1],['Black Tide',1,7,2],['Horn Ridge',11,6],['Ironwood',4,8,9],
 ['Silent Claws',10,3],['Night Flight',7,10],['Moss Guard',8,5],['Briar Run',0,6,5],
 ['Thorn Hollow',6,3,9],['Last Stand',11,8,2],['Shadow Hunt',10,5,4],['Wild Charge',0,3,11]
];
const budgets=[0,2.5,4.3,5,6,3,8,9,10,11,5,12,13,14,15,6,16,17,18,18,8,19,20,21,22,10,23,24,25,26,11,27,29,31,32,13,33,35,37,39,16];
const costs=[1,.58,.78,1.07,1.12,.95,1.34,.69,2.18,1.32,1.58,1.52];
const openings=[
 [['First Tracks',1,3],['Tusk Trail',0,2],['Red Tails',3,2,1,3]],
 [['Underfoot',1,5,0,1],['Sting Patrol',2,4,4,2],['Foxfire',3,5,1,6]],
 [['Woodland Rush',0,4,1,2],['Spore Garden',4,4,5,3],['Night Flight',7,7,3,4]],
 [['Briar Run',4,3,0,3],['Pincer Pass',6,4,2,4],['Honey Heist',8,4,2,6]]
];
function route(w,d){
 d=encounterRisk(w,d);
 if(w<=4){
  const [name,...list]=openings[w-1][d];
  return {name,groups:Array.from({length:list.length/2},(_,i)=>list.slice(2*i,2*i+2))};
 }
 const boss=isBossDay(w)?12+(w/5-1)%4:null;
 const [title,...ids]=patrols[(w*7+d*5+Math.floor(w/5)*3)%patrols.length];
 let share=ids.length===2?[.55,.45]:[.4,.32,.28];
 const groups=ids.map((id,i)=>[id,Math.max(1,Math.round(budgets[w]*[1,1.26,1.57][d]*share[i]/costs[id]))]);
 // Keep the Day 33 bear line but reduce the number of ranged attackers behind it.
 if(w===33&&d===1)for(const group of groups)if(group[0]===5)group[1]=15;
 if(boss!==null)groups.unshift([boss,1]);
 return {name:boss===null?title:(w>20?'Elder ':'')+monsters[boss][0],groups};
}
const counts=(w,d)=>route(w,d).groups;
const trialName=w=>['Ward · Each enemy blocks one hit','Frenzy · Enemies act 28% faster','Leech · Enemies steal health on hit'][w%3];
// The first animal enables a synergy and the second triggers it.
// A recipe shares one cooldown across the whole pack, regardless of duplicates.
// The first animal supplies the setup. The second animal triggers the effect.
// Unknown slots stay skill-based until the player chooses a recipient.
const synergies=[
 {name:'Shatter',ids:[1,2],color:'#8eeaff',cool:2,
  describe:({from,to}={})=>'When '+(to||'an animal with Lightning')+' hits a foe chilled by '+(from||'a teammate with Ice')+', shards hit up to 3 nearby foes for 50% of the attacker’s ATK.'},
 {name:'Wildfire',ids:[0,10],color:'#ffa45a',cool:3,
  describe:({from,to}={})=>'When '+(to||'an animal with Gale')+' lands a hit, up to 3 nearby foes take 35% of '+(from||'its Fire partner')+'’s ATK.'},
 {name:'Sanctuary',ids:[7,4],color:'#ffdf80',cool:3,
  describe:({from,to}={})=>'When '+(to||'an animal with Nature')+' heals, '+(from||'its Light partner')+' shields the target for 3s. The shield absorbs 35% of '+(to||'the healer')+'’s ATK, capped at 6% of the target’s max HP.'},
 {name:'Feeding Frenzy',ids:[9,6],color:'#ff91b5',cool:2.5,
  describe:({from,to}={})=>'When '+(to||'an animal with Shadow')+' lands a critical hit, it and '+(from||'its Bloodlust partner')+' each recover 4% of their own max HP.'}
];
// The fusion belongs to slot 0 (setup) or slot 1 (trigger).
const advancedLinks=[
 {name:'Deep Freeze',fusion:4,slot:0,
  describe:({from,to}={})=>'With Glacier on '+(from||'the Ice partner')+', '+(to?to+'’s ':'')+'Shatter freezes foes for 0.45s.'},
 {name:'Burning Ground',fusion:2,slot:0,
  describe:({from,to}={})=>'When '+(to||'the Gale partner')+' triggers Wildfire, the ground burns for 1s. Two pulses each hit up to 3 foes for 12% of '+(from||'the Magma partner')+'’s ATK.'},
 {name:'Healing Pulse',fusion:10,slot:1,
  describe:({from,to}={})=>'If an enemy breaks '+(from?from+'’s ':'the ')+'Sanctuary shield, '+(to||'the animal with Bloom')+' heals each living pack member for 2% of their max HP.'},
 {name:'Pack Feast',fusion:11,slot:1,
  describe:({from,to,third}={})=>'When '+(to||'the animal with Eclipse')+' triggers Feeding Frenzy with '+(from||'its Bloodlust partner')+', '+(third||'the third animal')+' also recovers 4% of its max HP.'}
];
function linkNames(team,{from,to}){
 const name=i=>beasts[team[i]?.id]?.[0];
 return {from:name(from),to:name(to),third:from!=null&&to!=null?name(team.findIndex((_,i)=>i!==from&&i!==to)):undefined}
}


function advancedRecipe(id){
 const {fusion,slot}=advancedLinks[id];
 return fusions[fusion][2]+' + '+cards[synergies[id].ids[1-slot]][0]
}
function packLinks(team,mask=15){
 const links=[];
 if(team.length<2||!mask)return links;
 synergies.forEach(({ids:[p,q]},id)=>{
  if(mask & (1<<id))team.forEach((h,from)=>{
   if(h.mods.includes(p))team.forEach((k,to)=>{
    if(from===to||!k.mods.includes(q))return;
    const {fusion,slot}=advancedLinks[id],owner=slot?k:h;
    const advanced=fusions[fusion].slice(0,2).every(x=>owner.mods.includes(x));
    links.push({id,from,to,advanced});
   })
  })
 });
 // Prefer the fused partners if multiple animals can activate a recipe.
 return links.sort((a,b)=>Number(b.advanced)-Number(a.advanced));
}
function draw(pool,n=3){
 const options=pool.slice(),result=[];
 while(options.length&&result.length<n)result.push(...options.splice(rnd(options.length),1));
 return result;
}
const allCards=cards.slice(0,16).map((_,i)=>i);
function dealTrail(s,repeat=false){
 const old=repeat?s.options||[]:[];
 if(s.phase==='recruit'){
  let pool=beasts.map((_,i)=>i).filter(id=>(!s.classic||id<9)&&!s.team.some(h=>h.id===id));
  if(repeat)pool=pool.filter(id=>!old.some(o=>o.id===id));
  const ids=draw(pool);
  if(s.duel){
   s.options=ids.map(id=>({id}));
   return;
  }
  const mods=draw(allCards.filter(k=>!old.some(o=>o.mod===k)));
  s.options=ids.map((id,i)=>({id,mod:mods[i]}));
 }else if(s.phase==='starterAbility'){
  s.options=draw(allCards.filter(k=>!old.includes(k)));
 }else if(s.phase==='upgrade'){
  let pool=allCards.filter(i=>eligible(s,i)),fresh=pool.filter(i=>!old.includes(i));
  if(fresh.length>=3)pool=fresh;
  const links=pool.filter(i=>i<8&&s.team.some(h=>fits(h,i,s)&&!h.mods.includes(i)&&fusions.some(([a,b])=>a===i&&h.mods.includes(b)||b===i&&h.mods.includes(a))));
  s.options=draw(pool);
  if(links.length&&rnd(2)&&!s.options.some(i=>links.includes(i)))s.options[rnd(s.options.length)]=pick(links);
  if(s.duel)addCounterOption(s,old);
 }else if(s.phase==='relic'){
  let pool=relics.map((_,i)=>i).filter(i=>i===10?s.lives<3:rank(s.relics,i)<3);
  let fresh=pool.filter(i=>!old.includes(i));
  s.options=draw(fresh.length>=3?fresh:pool);
 }else s.options=[];
}
function fresh(){
 const s={wave:1,lives:3,team:[],tokens:2,progress:0,trailLength,risk:0,record:[],queue:[],phase:'recruit',relics:[],charms:[],losses:0};
 dealTrail(s);return s;
}
function reroll(s){
 if(s.duel&&rareDay(s.wave))return false;
 if(!s.tokens||!['recruit','starterAbility','upgrade','relic'].includes(s.phase))return false;
 if(s.phase==='upgrade'&&allCards.filter(i=>eligible(s,i)).length<=3)return false;
 s.tokens--;dealTrail(s,true);return true;
}
function nextStep(s){
 let event=s.queue.shift()||'advance';
 if(event==='advance'){
  s.wave++;s.risk=encounterRisk(s.wave,0);s.losses=0;
  event=isRecruitDay(s.wave)?'recruit':'path';
 }
 s.reason=event;
 s.phase=event==='bonus'?'upgrade':event==='boss'?'relic':event;
 dealTrail(s);
 if(s.phase==='upgrade'&&!s.options.length){s.tokens++;nextStep(s)}
}
function recruit(s,index){
 if(s.phase!=='recruit'||!s.options[index]||s.team.length>=3)return false;
 const {id,mod}=s.options[index];s.team.push({id,mods:[mod]});
 s.phase='path';s.options=[];return true;
}
function upgrade(s,id,j){
 if(s.phase!=='upgrade'||!s.options.includes(id)||!fits(s.team[j],id,s))return false;
 s.team[j].mods.push(id);nextStep(s);return true;
}
function takeRelic(s,i){
 if(s.phase!=='relic'||!s.options.includes(i))return false;
 if(i===10)s.lives=Math.min(3,s.lives+1);else s.relics.push(i);
 nextStep(s);return true;
}
function resolve(s,b){
 if(s.phase!=='path'||!b.done)return;
 s.risk=encounterRisk(s.wave,s.risk);
 const earned=b.win?victoryPoints(s.wave,s.risk):0,prizes=[];
 if(!b.win){s.lives--;s.losses++;s.queue=['path']}
 else{
  // A new companion brings the day's upgrade. Do not also offer a normal draft.
  s.queue=isRecruitDay(s.wave+1)?[]:['upgrade'];
  for(const mark of trailRewards(s.progress,earned)){
   if(mark.choice)s.queue.push(mark.choice);else s.tokens++;
   prizes.push(mark.reward);
  }
  s.progress+=earned;
  if(isBossDay(s.wave)){s.queue.push('boss');prizes.push('Boss relic')}
 }
 const record={wave:s.wave,risk:s.risk,earned,win:b.win,time:b.t,stats:b.stats,kills:b.kills,prizes};
 if(b.log){
  record.report=b.log.members;
  if(b.links?.length)record.synergies=b.linkStats.map((v,i)=>b.links.some(l=>l.id===i)?v:null);
 }
 if(b.charmBlocked)record.charmBlocked=b.charmBlocked;
 if(b.win&&isBossDay(s.wave)){
  const c=bossCharms.find(c=>c.day===s.wave);
  if(c&&!s.charms?.includes(c.id)){
   s.charms=[...(s.charms||[]),c.id];
   record.unlocked=c.name
  }
 }
 s.record.push(record);
 s.phase='result';
}
const ended=s=>!s.lives||s.wave===DAYS&&s.phase==='result'&&s.record.at(-1)?.win;
function advance(s){
 if(s.phase==='result'&&!ended(s)){
  if(!s.record.at(-1).win)s.risk=encounterRisk(s.wave,0);
  nextStep(s);
 }
}

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// The field guide and combat use the same reach, tempo and boss triggers.
const attackReach=(a,b)=>a.range+b.size*.24;
const firesShot=a=>a.range>=150;
const enemyPace=encounter=>encounter.trial&&encounter.w%3===1?1.28:1;
const bossMoves=[
 {name:'Stampede',power:.65},
 {name:'Sporecall',summon:5},
 {name:'Whiteout',power:.65,slow:2},
 {name:'Dragonfire',power:1.2}
];
const bossMove=(a,hit)=>a.boss&&hit%3===0?bossMoves[a.id-12]:null;
const strikePower=(a,hit)=>a.atk*(a.id===0&&hit===1?1.65:1);
const drainsLife=(a,encounter)=>a.id===7||encounter.trial&&encounter.w%3===2;
function best(list,score){
 let val=Infinity,out=null;
 for(const x of list)if(x.hp>0){let k=score(x);if(k<val){out=x;val=k}}
 return out;
}
const dt=1/30;
const animalSize=a=>[82,100,121,143,168][a.stage]*(a.id===2||a.id===4?1.14:1);
// Forecasts need the same scaled enemy stats without spawning a random battle.
function encounterStats(w,risk){
 const t=w/40,lateHard=risk===2?clamp((w-30)/10,0,1):0;
 const scale=(1-.12*lateHard)*(1.1+3*t+16*t*t+15*t*t*t)*[1,1.18,1.32][risk];
 const force=(1-.15*lateHard)*(1.12+3.2*t+5*t*t+5*t*t*t)*[1,1.24,1.44][risk];
 return {w,risk,trial:w>=8&&risk===2,scale,force}
}
function enemyInfo({w,risk,trial,scale,force},id){
 const [name,hp,atk,delay,range,speed,size]=monsters[id];
 return {id,name,ward:trial&&w%3===0?1:0,hp:Math.round(hp*scale*(id>=12?(.68+w*.015)*(1+.12*risk):1)),atk:atk*force,delay,range,speed,size,ally:false,boss:id>=12}
}
// Read-only combat accounting. Fractions are kept until the view rounds its columns.
function reportMember(h){
 const f=info(h);
 const log={id:h.id,stage:f.stage,form:f.form,damage:{'Basic attack':0},hits:{},uses:{},heal:{},waste:{},guard:{},taken:0,attacks:0,crits:0,revives:0};
 for(const id of [0,1,2,3,6,8,11,12,13,15,16,19,20,21,lastGiftId,ambushId,distractedId,bloodWaterId])if(f.m[id])log.damage[cards[id][0]]=0;
 for(const id of [0,1,2,6,7,8,12])if(f.has(id))log.damage[fusions[id][2]]=0;
 const innate=['','Finisher','Charge','Web volley','Stomp','Constrict','Feather volley','','Shell reflection','Bone Crush','Pounce',''][h.id];
 if(innate)log.damage[innate]=0;
 return log
}
function addCredit(map,key,amount){map[key]=(map[key]||0)+amount}
function summoned(a){return a.spawned?'Plague':a.mini?'Spirit Pack':a.ghost?'Spirit Twin':null}
class BattleLog{
 constructor(s){this.members=s.team.map(reportMember)}
 use(a,key){
  if(!summoned(a)||key==='Last Gift')addCredit(this.members[a.owner].uses,key,1)
 }
 damage(a,amount,source){
  const row=this.members[a.owner],key=source==='Last Gift'||source==='First Fang'?source:summoned(a)||source;
  const book=(id,n)=>{
   if(n<=0)return;
   addCredit(row.damage,id,n);addCredit(row.hits,id,1)
  };
  if(typeof key==='string')book(key,amount);
  else{
   const total=key.reduce((n,v)=>n+v[1],0);
   if(total>0)for(const [id,w] of key)if(w>0)book(id,amount*w/total)
  }
 }
 healing(a,source,n,actual){
  if(n<=0)return;
  const row=this.members[a.owner];
  const add=(id,part)=>{
   if(part<=0)return;
   addCredit(row.heal,id,actual*part);
   addCredit(row.waste,id,(n-actual)*part)
  };
  if(typeof source==='string')add(source,1);
  else for(const [id,v] of source)add(id,v/n)
 }
 block(a,key,amount){
  if(amount>0)addCredit(this.members[a.owner].guard,key,amount)
 }
 // Only the primary hit is shared among its multipliers. Follow-up attacks
 // receive their own actual damage, even when their power scales with the hit.
 direct(a,crit,fifth,finish,ranks,shadow,precision,freeStrike){
  const m=a.m,parts=[[freeStrike?cards[bloodWaterId][0]:'Basic attack',1]];
  let power=1;
  const bonus=(key,increment)=>{
   if(increment>0){parts.push([key,increment]);power+=increment;this.use(a,key)}
  };
  if(!summoned(a)){
   const log=this.members[a.owner];log.attacks++;
   if(crit)log.crits++;
   if(!freeStrike)this.use(a,'Basic attack');
  }
  bonus('Ice',.22*m[1]);
  if(precision)bonus('Precision',power*2);
  else if(crit){
   const glass=.07*ranks[9],extra=power*2;
   bonus('Shadow',extra*shadow/(shadow+glass));
   bonus('Storm Glass',extra*glass/(shadow+glass))
  }
  if(fifth)bonus('Falling Star',power*.6*ranks[3]);
  if(finish)bonus('Finisher',power);
  if(innateId(a)===5&&a.hits%3===0)bonus('Constrict',power*1.4);
  return parts
 }
}
class Fight{
 constructor(s,emit=()=>{},detailed=true,linkMask=15){
  if(detailed)this.log=new BattleLog(s);
  Object.assign(this,encounterStats(s.wave,encounterRisk(s.wave,s.risk)));
  this.emit=emit;this.r=s.relics;this.ranks=relics.map((_,i)=>rank(this.r,i));this.t=0;this.kills=0;this.stats=s.team.map(()=>({damage:0,heal:0,kills:0}));this.allies=[];this.enemies=[];
  let shield=this.ranks[5]*.1;
  s.team.forEach((h,i)=>{
   let f=packInfo(s,h);shield+=.12*f.m[7]*(f.has(10)?2:1);
   let y=s.team.length===1?455:s.team.length===2?355+i*205:[448,272,613][i];
   let a=this.spawn({...f,ally:true,owner:i,x:f.range>200?111:220,y,size:animalSize(f)});
   if(f.m[11]&&s.legacyTwin){
    this.log?.use(a,'Spirit Twin');
    this.spawn({...f,x:90,y:y-56,size:a.size*.72,hp:Math.round(f.hp*(s.legacyDraft?.16:.5)),
     atk:Math.round(f.atk*.22),ally:true,owner:i,ghost:true})
   }else if(f.m[11]){
    for(let j=0;j<spiritPack.count;j++){
     this.log?.use(a,'Spirit Pack');
     this.spawn({...spiritCopy(f),x:85+(j%2)*51,y:y+(j<2?-42:42),size:a.size*spiritPack.size,ally:true,owner:i})
    }
   }
  });
  this.guard=s.team.some(h=>h.id===8)?1-turtleShell.guard:1;
  this.allies.forEach(a=>{a.shield=a.hp*(Math.min(.75,shield)+s.losses*.3);a.atk*=1+.12*s.losses});
  this.heroes=this.allies.filter(a=>!summoned(a));
  // Opening stealth is granted once. A Raptor with Ambush still reveals on its first attack.
  for(const h of this.heroes)if(h.id===1||h.id===10||h.m[ambushId])h.stealth=true;
  this.revealLastAllies();
  this.links=packLinks(s.team,linkMask);
  this.linkReady=synergies.map(()=>0);
  this.linkStats=synergies.map(()=>({uses:0,amount:0,advancedUses:0,advancedAmount:0}));
  this.burns=[];
  this.shatter=this.links.some(l=>l.id===0);
  this.charms=charmSet(s.charms);
  this.charmBlocked=0;
  if(s.duel)return;
  let ids=counts(this.w,this.risk).flatMap(([id,n])=>Array(n).fill(id)),rows=clamp(Math.ceil(Math.sqrt(ids.length*1.25)),3,10);
  ids.forEach((id,i)=>{
   let col=Math.floor(i/rows),line=i%rows,len=Math.min(rows,ids.length-col*rows);
   this.enemy(id,965+col*69+(line%2)*48+rnd(25),430+(line-(len-1)/2)*Math.min(137,480/rows)+rnd(19));
  });
 }
 partner(id,a,target){
  if(!this.links?.length||summoned(a)||a.hp<=0||this.linkReady[id]>this.t+1e-8)return;
  for(const l of this.links)if(l.id===id&&l.to===a.owner){
   const other=this.heroes[l.from];
   if(other.hp<=0)continue;
   if(id===0&&!(target.chills?.[l.from]>this.t))continue;
   if(id===3&&a.hp>=a.max&&other.hp>=other.max&&!(l.advanced&&this.heroes.some(u=>u.hp>0&&u.hp<u.max)))continue;
   return l;
  }
 }
 activate(id,a,p,target,advanced){
  const def=synergies[id],stat=this.linkStats[id];
  stat.uses++;
  // Keep distinct pairs for reports when several teammates know the same skill.
  const pairs=stat.pairs??=[];
  if(!pairs.some(l=>l.from===p.owner&&l.to===a.owner&&l.advanced===advanced))
   pairs.push({from:p.owner,to:a.owner,advanced});
  this.linkReady[id]=this.t+def.cool;
  this.log?.use(a,def.name);
  this.emit('link',p,a,{id,target,advanced});
  return stat;
 }
 surge(id,a,b){
  const link=this.partner(id,a,b);
  if(!link)return;
  const p=this.heroes[link.from],advanced=link.advanced;
  const radius=id===0?125:145;
  const group=this.enemies.filter(e=>e.hp>0&&distance(e,b)<=radius)
   .sort((x,y)=>distance(x,b)-distance(y,b)).slice(0,3);
  if(!group.length)return;
  const stat=this.activate(id,a,p,b,advanced),def=synergies[id],n=id===0?a.atk*.50:p.atk*.35;
  for(const e of group)stat.amount+=this.hurt(a,e,n,def.color,false,true,0,false,def.name);
  if(!advanced)return;
  stat.advancedUses++;
  if(id===0){
   for(const e of group)if(e.hp>0){
    const duration=controlTime(e,.45*(e.boss?.25:1));
    if(e.frozen<duration&&!this.resists(e,'Frozen')){
     e.frozen=duration;e.control='Frozen';stat.advancedAmount++;
     this.emit('ring',e,'#a8f4ff',e.size*.57);
    }
   }
  }else{
   this.log?.use(p,advancedLinks[1].name);
   this.burns.push({x:b.x,y:b.y,source:p,next:this.t+.5,remaining:2});
  }
 }
 burnTick(){
  for(const zone of this.burns)if(this.t+1e-8>=zone.next){
   zone.next+=.5;zone.remaining--;
   const p=zone.source;
   const targets=this.enemies.filter(e=>e.hp>0&&distance(e,zone)<=115)
    .sort((x,y)=>distance(x,zone)-distance(y,zone)).slice(0,3);
   for(const e of targets)this.linkStats[1].advancedAmount+=this.hurt(p,e,.12*p.atk,'#ff9543',false,true,0,false,advancedLinks[1].name);
  }
  this.burns=this.burns.filter(z=>z.remaining);
 }
 protect(a,b){
  const link=this.partner(2,a);
  if(!link||!b||b.hp<=0)return;
  this.activate(2,a,this.heroes[link.from],b,link.advanced);
  b.sanctuary=Math.min(a.atk*.35,b.max*.06);
  b.sanctuaryUntil=this.t+3;
  b.pulse=link.advanced?link:null;
 }
 sharedHeal(id,a,group,fraction){
  const stat=this.linkStats[id],name=advancedLinks[id].name;
  stat.advancedUses++;
  this.log?.use(a,name);
  for(const u of group)if(u.hp>0){
   const before=u.hp;
   this.heal(a,u,u.max*fraction,name);
   stat.advancedAmount+=u.hp-before;
   this.emit('ring',u,id===2?'#ffe897':'#ff96b7',u.size*.58)
  }
 }
 shieldBreak(b,link){
  const a=this.heroes[link.to],p=this.heroes[link.from];
  if(a.hp<=0||p.hp<=0)return;
  this.emit('call',b,advancedLinks[2].name,'#ffe897');
  this.sharedHeal(2,a,this.heroes,.02)
 }
 frenzy(a){
  const link=this.partner(3,a);
  if(!link)return;
  const p=this.heroes[link.from],third=this.heroes.find(u=>u!==p&&u!==a&&u.hp>0);
  const extra=!!(link.advanced&&third);
  const stat=this.activate(3,a,p,a,extra);
  for(const u of [a,p]){
   const before=u.hp;
   this.heal(a,u,u.max*.04,synergies[3].name);
   stat.amount+=u.hp-before;
  }
  if(extra)this.sharedHeal(3,a,[third],.04);
 }
 revealLastAllies(){
  if(!this.heroes.some(h=>h.hp>0&&!h.stealth)){
   for(const h of this.heroes)h.stealth=false
  }
 }
 spawn(f){
  let u={...f,max:f.hp,originY:f.y,shield:0,cool:.18,slow:0,frozen:0,poison:[],hits:0,flash:0,jump:0,move:0,knock:0,face:f.ally?1:-1,seed:Math.random()*7};
  (f.ally?this.allies:this.enemies).push(u);return u;
 }
 enemy(id,x,y){
  return this.spawn({x,y,...enemyInfo(this,id)});
 }
 heal(a,b,n,source='Healing'){
  if(!b||b.hp<=0)return;
  if(a.ally&&this.log)this.log.healing(a,source,n,Math.min(n,Math.max(0,b.max-b.hp)));
  if(b.hp>=b.max)return;
  let v=Math.min(n,b.max-b.hp);b.hp+=v;
  if(a.ally)this.stats[a.owner].heal+=v;
  if(source==='Nature'||Array.isArray(source)&&source[0]?.[0]==='Nature')this.onVisual?.('Nature',a,b);
  if(v>=3)this.emit('text',b,'+'+Math.round(v),'#91ff90');
 }
 hurt(a,b,n,c='#ffed97',crit=false,quiet=false,depth=0,special=false,source='Basic attack'){
  if(!b||b.hp<=0||n<=0||stealthImmune(this,b))return 0;
  let pulse=null;
  if(!b.ally&&b.ward){b.ward=0;this.emit('ring',b,'#e3afff',40);return 0}
  if(b.ally){
   if(this.log){
    const guarded=n*this.guard,armored=guarded*Math.pow(.92,b.m[5]);
    this.log.block(b,'Pack guard',n-guarded);
    this.log.block(b,'Earth',guarded-armored);
    if(b.has(4))this.log.block(b,'Glacier',armored*.18);
   }
   n*=this.guard*Math.pow(.92,b.m[5])*(b.has(4)?.82:1);
   const reduced=afterCharms(n,charmReduction(this.charms,a,special));
   if(n>reduced){this.charmBlocked+=n-reduced;this.log?.block(b,'Charms',n-reduced)}
   n=reduced;
   let v=Math.min(b.shield,n);this.log?.block(b,'Shields',v);b.shield-=v;n-=v;
   if(n>0&&b.sanctuary>0&&this.t<b.sanctuaryUntil){
    const absorbed=Math.min(n,b.sanctuary);
    this.log?.block(b,synergies[2].name,absorbed);
    this.linkStats[2].amount+=absorbed;b.sanctuary-=absorbed;n-=absorbed;
    if(!b.sanctuary&&b.pulse){pulse=b.pulse;b.pulse=null}
   }
   if(!n){this.emit('ring',b,'#82eaff',31);if(pulse)this.shieldBreak(b,pulse);return 0}
  }
  let dealt=Math.min(b.hp,n);b.hp-=dealt;
  if(a.ally){this.stats[a.owner].damage+=dealt;this.log?.damage(a,dealt,source)}
  if(b.ally&&this.log)this.log.members[b.owner].taken+=dealt;
  b.flash=.115;
  if(!quiet||crit)this.emit('text',b,Math.max(1,Math.round(n))+(crit?'!':''),c,crit);
  if(b.hp<=.00001){
   b.hp=0;
   if(b.ally&&b.m[14]&&!b.ghost&&!b.spawned&&!b.revived){
    b.hp=b.max*Math.min(1,.4*b.m[14]);b.revived=true;if(this.log)this.log.members[b.owner].revives++;this.onVisual?.('Phoenix',b,b);this.emit('call',b,'Reborn','#ffd165');if(pulse)this.shieldBreak(b,pulse);return dealt;
   }
   if(b.ally&&!summoned(b)&&this.heroes){
    this.revealLastAllies();
   }
   this.emit('down',b);
   if(a.ally){
    this.kills++;this.stats[a.owner].kills++;
    if(this.ranks[4])this.heal(a,a,.015*this.ranks[4]*a.max,'Soul Seed');

   }
  }
  if(pulse)this.shieldBreak(b,pulse);
  return dealt;
 }
 // Each victim alternates separately for each debuff, across all attackers.
 // Count applications and refreshes, never damage ticks or cooldown skips.
 resists(u,effect){
  if(!u.m?.[18]||u.legacyPurity)return false;
  const ready=u.shedReady??={};
  ready[effect]=!ready[effect];
  if(ready[effect])return false;
  if(effect==='Slow'){u.slow=0;u.chills=[]}
  else if(effect==='Poison')u.poison.length=0;
  else if(effect==='Wound'){u.woundUntil=0;u.woundBy=null}
  else if(u.control===effect){u.frozen=0;u.control=null}
  const pack=u.side===this.side?this:this.other;
  pack.stats[u.owner].resisted++;
  pack.log?.use(u,'Shed Skin');
  if(!(u.shedCueUntil>this.t)){
   u.shedCueUntil=this.t+.7;
   this.emit('ring',u,cards[18][3],u.size*.65);
   this.emit('call',u,'Shed Skin',cards[18][3])
  }
  return true
 }
 blast(a,p,r,d,c,stun=0,depth=0,source='Splash',hitTargets){
  this.log?.use(a,source);
  if(!this.onVisual?.(source,a,p,r))this.emit('ring',p,c,r);
  for(let b of this.enemies)if(b.hp>0&&distance(p,b)<r){
   if(hitTargets?.has(b))continue;
   hitTargets?.add(b);
   const duration=controlTime(b,stun*(b.boss?.25:1));
   if(duration>0&&duration>b.frozen&&!this.resists(b,'Stunned')){b.frozen=duration;b.control='Stunned'}
   this.hurt(a,b,d,c,false,true,depth,false,source)
  }
 }
 bounceWeb(a,primary,others,power,duration){
  let from=primary;
  this.emit('web',a,primary,'#fff1ae');
  for(let hop=0;hop<webDamage.length;hop++){
   const next=best(others,u=>u===from?Infinity:distance(from,u));
   if(!next||distance(from,next)>webReach)break;
   if(!hop)this.log?.use(a,'Web volley');
   this.emit('web',from,next,'#f2e2ff',false,hop+1);
   duration*=.5;
   if(!this.resists(next,'Slow'))next.slow=Math.max(next.slow,controlTime(next,duration));
   this.hurt(a,next,power*webDamage[hop],'#affaff',false,false,0,false,'Web volley');
   from=next
  }
 }
 attack(a,b,roll=Math.random(),freeStrike=false){
  if(b.stealth&&!this.legacyVolley)return;
  let m=a.m,sp=innateId(a);
  if(a.stealth){a.stealth=false;this.emit('ring',a,'#85edff',70)}
  a.hits++;a.jump=.29;
  if(m[10])this.onVisual?.('Gale',a,b);
  const shadow=shadowPercent(a.stacks[6],this.t,this.legacyShadow)/100;
  const natural=roll<Math.min(.8,shadow+.07*this.ranks[9]);
  const precision=!natural&&m[25]&&a.landed%3===0;
  let crit=!!(natural||precision),fifth=this.r.includes(3)&&a.hits%5===0;
  let power=a.atk*(1+.22*m[1])*(crit?3:1)*(fifth?1+.6*this.ranks[3]:1);

  const direct=this.log?.direct(a,crit,fifth,sp===1&&b.hp<=b.max*.5,this.ranks,shadow,precision,freeStrike);
  if(sp===0&&a.hits%4===0){this.rally=this.t+2;this.emit('call',a,'Pack howl','#acebff')}
  if(sp===1&&b.hp<=b.max*.5)power*=2;
  if(sp===9&&a.hits%3===1){
   b.crackUntil=this.t+2.5;
   this.emit('call',b,'Cracked','#ffb377');this.emit('ring',b,'#ff8048',66);
   this.log?.use(a,'Bone Crush')
  }
  const crush=b.crackUntil>this.t?power*.2:0;
  if(crush)direct?.push(['Bone Crush',crush/a.atk]);
  let pounce=0;
  if(sp===10&&!(a.pounced??=new WeakSet()).has(b)){
   a.pounced.add(b);pounce=a.atk*.9;
   direct?.push(['Pounce',.9]);this.log?.use(a,'Pounce');
   this.emit('call',a,'Pounce','#9deaff');this.emit('ring',b,'#91e4ff',53)
  }
  if(sp===11&&a.hits%3===1){
   const ward=best(this.heroes||this.allies,u=>summoned(u)?Infinity:u.hp/u.max);
   if(ward){
    ward.shield+=.08*a.max;this.log?.use(a,'Canopy');
    this.emit('call',ward,'Canopy','#b0f8cf');this.emit('ring',ward,'#64ffd3',78)
   }
  }
  if(a.active.length&&a.hits===1&&!a.ghost)this.emit('call',a,a.form,a.color);
  if(sp===2&&a.hits%4===1){this.blast(a,b,137,.75*a.atk,'#ffcb53',0,0,'Charge');a.x=clamp(a.x+a.face*24,55,1360)}
  if(sp===4&&a.hits%3===0)this.blast(a,a,173,mammothStomp.power*a.atk,'#ffe7a5',mammothStomp.stun,0,'Stomp');
  if(sp===5&&a.hits%3===0){
   if(!this.resists(b,'Bound')){b.frozen=controlTime(b,b.boss?.38:1);b.control='Bound';if(!this.onVisual?.('Constrict',a,b))this.emit('ring',b,'#52efa3',55)}
   power*=2.4
  }
  // Plague spiderlings have their own web duration. Mini spirits never fire volleys.
  const slowSeconds=a.spawned ? .7 : (this.webSlow??webSlow);
  const slowed=(m[1]||sp===3)&&!this.resists(b,'Slow');
  if(slowed&&m[1]){b.slow=controlTime(b,1.4);this.onVisual?.('Ice',a,b)}
  else if(slowed)b.slow=Math.max(b.slow,controlTime(b,slowSeconds));
  // Directed follow-ups require a visible target. Splash checks immunity at impact.
  const nearby=this.enemies.filter(e=>e!==b&&e.hp>0).sort((x,y)=>distance(b,x)-distance(b,y));
  const others=this.legacyVolley?nearby:nearby.filter(e=>!e.stealth);
  if(sp===3&&!this.legacyVolley){
   this.bounceWeb(a,b,others,power,slowSeconds)
  }else if(sp===3||sp===6){
   const volley=sp===3?'Web volley':'Feather volley';
   if(others.length)this.log?.use(a,volley);
   for(let e of others.slice(0,2)){
    this.emit(sp===3?'web':'shot',a,e,sp===3?'#f2e2ff':'#77efff');
    if(sp===3&&!this.resists(e,'Slow'))e.slow=Math.max(e.slow,controlTime(e,slowSeconds));
    this.hurt(a,e,power*(sp===3?.45:.5),'#affaff',false,false,0,false,volley);
   }
  }
  if(a.has(1)&&b.poison.length)this.blast(a,b,115,1.3*a.atk,'#ff9651',0,0,'Combustion');
  if(m[3]&&!this.resists(b,'Poison')){
   this.log?.use(a,'Poison');
   b.poison.push({a,t:2,tick:1,d:.50*power*m[3]*(a.has(8)?2:1)});
   this.onVisual?.('Poison',a,b)
  }
  if(sp!==3||this.legacyVolley)this.emit(sp===3?'web':a.range>160?'shot':'hit',a,b,a.color);
  // Flat damage on landed basic attacks only. Misses, extra projectiles and crits don't amplify it.
  const opening=m[ambushId]&&a.landed<=3?a.initialAtk*ambushRate:0;
  if(opening&&direct)direct.push(['Ambush',opening/a.atk]);
  let dmg=this.hurt(a,b,power+opening+crush+pounce,crit?'#ffcf40':'#fff1ae',crit||fifth,false,0,false,direct);
  if(opening){
   if(a.landed===1){
    this.rareCue(a,ambushId);
    if(b.hp>0&&!this.resists(b,'Stunned')&&b.frozen<1){
     b.frozen=1;b.control='Stunned'
    }
   }else this.log?.use(a,'Ambush')
  }
  if(crit&&m[26]){
   this.log?.use(a,'Overflow');
   for(const u of nearby)if(u.hp>0&&distance(u,b)<=230)this.hurt(a,u,power*0.75,'#e1a1ff',false,true,0,false,'Overflow');
   this.emit('ring',b,'#d987ff',230)
  }
  if(crit&&m[27]){a.rushUntil=this.t+3;this.rareCue(a,27)}
  if(crit&&m[redFangId]&&a.hp>0){
   this.rareCue(a,redFangId);this.heal(a,a,.1*a.max,cards[redFangId][0])
  }
  if(dmg>0&&this.links?.length&&!summoned(a)){
   if(this.shatter){
    if(m[1]&&slowed)(b.chills??=[])[a.owner]=this.t+controlTime(b,1.4)*(1+.12*this.ranks[6]);
    if(m[2])this.surge(0,a,b);
   }
   if(m[10])this.surge(1,a,b);
   if(crit&&m[6])this.frenzy(a);
  }
  if(a.has(8)&&!b.boss&&b.hp<b.max*.15){
   if(b.hp>0)this.log?.use(a,'Nightshade');
   this.hurt(a,b,b.hp,'#c28fff',false,false,0,false,'Nightshade')
  }
  if(m[12])starburst(this,a);
  if(m[0])this.blast(a,b,105,power*.18*m[0],'#ff7228',0,0,'Fire');
  if(m[2]){
   // Share hits only across this attack's arc explosions. A shielded hit counts too.
   const plasma=a.has(0),plasmaHits=plasma&&!this.legacyPlasma?new Set():undefined;
   let last=b,link=0;
   for(let e of others.filter(e=>e.hp>0).slice(0,2+(a.has(6)&&crit?3:0))){
    const bolt=link++<2?'Lightning':'Phantom';
    if(link===1||link===3)this.log?.use(a,bolt);
    // All Blizzard casters share a timer on each victim. A blocked freeze
    // neither restarts that timer nor prevents the chain from doing damage.
    const freeze=a.has(3)&&(this.legacyBlizzard||this.t+1e-8>=(e.blizzardReadyAt??0));
    this.emit('bolt',last,e,freeze?'#88eaff':'#ffe548');
    if(freeze){
     const duration=controlTime(e,e.boss?.15:.6);
    if((this.legacyBlizzard||e.frozen<duration)&&!this.resists(e,'Frozen')){e.frozen=duration;e.control='Frozen';this.onVisual?.('Blizzard',last,e)}
     e.blizzardReadyAt=this.t+blizzardCooldown
    }
    const arc=this.hurt(a,e,power*.35*m[2],'#fff28a',false,false,0,false,bolt);last=e;
    if(arc>0&&this.shatter)this.surge(0,a,e);
    if(plasma)this.blast(a,e,104,power*.20,'#ff8b39',0,0,'Plasma',plasmaHits);
   }
  }
  if(m[8]&&a.hits%2===0){
   const second=b.hp>0?b:others.find(e=>e.hp>0&&distance(a,e)<=a.range+e.size*.24);
   if(second){
    // Only the base hit scales with stacks. The max-HP portion has a fixed ceiling.
    const bonus=Math.min(.03*second.max,.60*a.atk);
    this.log?.use(a,'Double Claw');
    if(!this.onVisual?.('Double Claw',a,second))this.emit('hit',a,second,'#b8c8ff');
    this.hurt(a,second,.90*a.atk*m[8]+bonus,'#b8c8ff',false,false,0,false,'Double Claw');
   }
  }
  if(m[15]&&a.hits%3===0){
   const targets=others.filter(e=>e.hp>0).slice(0,2);
   if(!targets.length&&b.hp>0)targets.push(b);
   if(targets.length)this.log?.use(a,'Echo');
   for(const e of targets){this.emit('shot',a,e,'#73ffe9');this.hurt(a,e,a.atk*.75*m[15],'#73ffe9',false,false,0,false,'Echo')}
  }
  if(m[4]){
   let weak=best(this.allies,u=>u.hp/u.max+(u.spawned||u.ghost?.4:0));
   const amount=a.atk*.30*m[4];
   this.heal(a,weak,amount*(a.has(10)?2:1),this.log&&a.has(10)?[['Nature',amount],['Bloom',amount]]:'Nature');
   if(this.links?.length)this.protect(a,weak);
  }
  const drain=dmg>0?a.atk*.30*m[9]*(a.hp<a.max*.5?2:1):0;
  const beforeDrain=a.hp+a.shield;
  this.heal(a,a,dmg*((sp===7?.2:0)+.05*this.ranks[8])+drain,
   this.log&&[['Life steal',sp===7?dmg*.2:0],['Night Fang',dmg*.05*this.ranks[8]],['Bloodlust',drain]]);
  if(drain>0&&a.hp+a.shield>beforeDrain)this.onVisual?.('Bloodlust',b,a);
  if(a.has(11)&&crit){
   this.onVisual?.('Eclipse',a,a);
   for(let u of this.allies)this.heal(a,u,.12*a.atk,'Eclipse')
  }
  if(a.hits%3===0){
   if(a.has(12))this.blast(a,b,145,a.atk*.9,'#c0f6ff',0,0,'Steam');
   if(a.has(2))this.blast(a,a,205,a.atk*1.3,'#ff8830',0,0,'Magma');
   if(a.has(5))for(let u of this.allies)this.heal(a,u,.05*u.max,'Aurora');
   if(a.has(7)&&!a.ghost&&this.allies.filter(u=>u.spawned&&u.hp>0).length<8){
    this.log?.use(a,'Plague');
    let f=info({id:3,mods:[3]});const hatchling=this.spawn({...f,atk:a.atk*.32,hp:a.max*spiderlingHP,owner:a.owner,spawned:true,size:47,ally:true,x:a.x+20,y:a.y+42});
    this.onVisual?.('Plague',a,hatchling);
    this.emit('call',a,'Hatch','#a1ff62');
   }
  }
 }
 strike(a,b,evadeRoll){
  if(b.stealth&&!this.legacyVolley)return;
  a.hits++;a.jump=.26;
  if(innateId(b)===6&&(evadeRoll??rnd(4))===0){this.log?.block(b,'Evade',strikePower(a,a.hits));this.emit('text',b,'Evade','#b1eeff');return}
  let n=strikePower(a,a.hits);
  this.emit(firesShot(a)?'shot':'hit',a,b,'#ff9572');
  if(b.has(4))a.slow=1.5;
  if(a.id===9||a.id===6)b.slow=statusDuration(this.charms,1.5);
  if(a.id===11&&a.hits===1)b.x=clamp(b.x-ramPush(this.charms),65,1370);
  if(drainsLife(a,this))this.heal(a,a,stolenHealth(this.charms,n));
  let dmg=this.hurt(a,b,n,'#ff947c');
  const special=bossMove(a,a.hits);
  if(special){
   this.emit('call',a,special.name,'#ffbe87');
   if(special.summon!=null){
    this.enemy(special.summon,a.x+60,a.y-78);this.enemy(special.summon,a.x+60,a.y+78)
   }else for(let u of this.allies)if(u.hp>0){
    this.emit('ring',u,a.id===14?'#69d9ff':'#ff642e',83);
    if(special.slow)u.slow=statusDuration(this.charms,special.slow);
    this.hurt(a,u,a.atk*special.power,'#ff9c64',false,false,0,true);
   }
  }
  const shell=innateId(b)===8?turtleShell.reflection:0;
  const reflected=this.log&&dmg>0?[
   ['Briar Shell',b.m[13]*briarRate],['Thorn Crown',.15*this.ranks[7]],['Shell reflection',shell]
  ]:null;
  if(reflected)for(const [name,w] of reflected)if(w>0&&a.hp>0)this.log.use(b,name);
  this.hurt(b,a,dmg*(b.m[13]*briarRate+.15*this.ranks[7]+shell),'#b4ff8a',false,true,0,false,reflected);
  if(b.m[5])this.onVisual?.('Earth',b,a);
  if(dmg>0&&b.m[13])this.onVisual?.('Briar Shell',b,a);
 }
 move(a,foes,friends){
  a.flash-=dt;a.jump-=dt;let recovery=a.ally?dt:dt/(1+.12*this.ranks[6]);
  a.frozen-=a.ally?dt/statusDuration(this.charms,1):recovery;
  a.slow-=recovery;
  let pace=(a.ally?1:enemyPace(this))*(a.slow>0?.62:1)*(a.ally&&this.rally>this.t?1.35:1);
  if(a.ally&&a.has(9))this.heal(a,a,a.max*.02*dt,'Ancient');
  if(a.poison.length){
   for(let p of a.poison){p.tick-=dt;if(p.tick<=0){p.tick+=1;p.t--;if(this.log&&p.a.has(8))this.log.use(p.a,'Nightshade');
    this.hurt(p.a,a,p.d,'#bafa57',false,false,0,false,this.log&&p.a.has(8)?[['Poison',1],['Nightshade',1]]:'Poison')}}
   a.poison=a.poison.filter(x=>x.t>0);
  }
  if(a.hp<=0||a.frozen>0)return;
  a.cool-=dt*pace;
  let chase=a.ally?innateId(a)===1:a.id===3||a.id===10;
  let b=best(foes,u=>u.stealth?Infinity:distance(a,u)+(chase?350*u.hp/u.max:a.ally&&innateId(a)===7?-Math.min(245,u.hp*.6):!a.ally&&innateId(u)===4&&a.range<130?-168:0));
  if(!b)return;
  let d=distance(a,b),reach=attackReach(a,b),step=(a.stealth?Math.min(a.speed,115):a.speed)*dt*pace;
  a.face=b.x<a.x?-1:1;a.moving=d>reach;
  if(a.moving){
   a.x+=step*(b.x-a.x)/d;a.y+=step*(b.y-a.y)/d;a.move+=dt*pace;
  }else if(a.cool<=0){
   a.cool=a.delay;
   if(a.ally)this.attack(a,b);else this.strike(a,b);
  }
  for(let u of friends)if(a!==u&&u.hp>0){
   let dx=a.x-u.x,dy=a.y-u.y,space=.39*(a.size+u.size),dist=Math.sqrt(dx*dx+dy*dy*2.25);
   if(dist<space&&dist>.01){let f=Math.min(2,(space-dist)*.065)/dist;a.x+=dx*f;a.y+=dy*f*1.65}
  }
  a.x=clamp(a.x,53,a.ally?1360:2700);a.y=clamp(a.y,199,695);
 }
 tick(){
  if(this.done)return;
  this.t+=dt;
  if(this.burns.length)this.burnTick();
  for(let a of this.allies)if(a.hp>0)this.move(a,this.enemies,this.allies);
  for(let a of this.enemies)if(a.hp>0)this.move(a,this.allies,this.enemies);
  this.enemies=this.enemies.filter(x=>x.hp>0);
  this.allies=this.allies.filter(x=>x.hp>0);
  if(!this.enemies.length||!this.allies.length||this.t>75){this.done=true;this.win=!this.enemies.length}
 }
}

// Each side owns a normal ability engine, its own stats, and its own BattleLog.
// The shared clock runs once per tick. Drawing or skipping effects never consumes combat rolls.
const FINAL=15, stake=d=>d===15?5:d>=10?3:d>=5?2:1;
const copyTeam=t=>t.map(h=>({id:h.id,mods:[...h.mods]}));
const duelRoll=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function stateFor(team,day){return {wave:day,team,relics:[],charms:[],losses:0,risk:0,duel:true}}
const rivalReach=(a,b)=>a.range+b.size*.24/1.23;
class RivalPack extends Fight{
 constructor(team,day,side,roll,emit,detailed,legacyDraft=false,legacyTwin=legacyDraft){
  super({...stateFor(team,day),legacyDraft,legacyTwin},emit,detailed);
  this.legacyTwin=legacyTwin;
  this.legacyDraft=legacyDraft;
  this.side=side;this.roll=roll;
  this.focus=new WeakMap();
  this.nudges=new WeakMap();
  this.hunter=this.heroes.find(h=>h.m[bloodWaterId]);
  for(const u of this.stats)Object.assign(u,{directHits:0,controlled:0,poisonTaken:0,shielded:0,biggestHit:0,flankDamage:0,
   stripped:0,denied:0,summons:0,resisted:0});
  for(const u of this.allies)if(summoned(u))this.stats[u.owner].summons++;
  for(const u of this.allies){
   u.side=side;u.x=side?1440-u.x:u.x;u.face=side?-1:1;
   u.size*=1.23;
   u.y=420+(u.y-448)*.92;
  }
 }
 spawn(f){
  const a=super.spawn(f);
  a.initialAtk=a.atk;a.bonusAtk=0;a.landed=0;
  if(summoned(a))a.m=a.m.map((n,k)=>isRare(k)?0:n);
  if(f.spawned){
   this.stats[a.owner].summons++;
   a.side=this.side;
   if(this.side){a.x-=40;a.face=-1}
  }
  return a
 }
 rareCue(h,k){
  this.log?.use(h,cards[k][0]);
  this.emit('call',h,cards[k][0],cards[k][3])
 }
 refreshPower(h){
  const boost=this.legacyVolley?.7:adrenalineRate;
  h.atk=h.initialAtk+h.bonusAtk+(h.adrenalineUntil>this.t?boost*h.initialAtk:0)
 }
 inherit(h,owner,fraction){
  h.bonusAtk+=owner.initialAtk*fraction;
  this.rareCue(h,24)
 }
 mourn(b){
  if(b.m[lastRoarId])this.rareCue(b,lastRoarId);
  for(const h of this.heroes)if(h!==b&&h.hp>0){
   if(b.m[lastRoarId]){h.shield+=b.max*.25;this.emit('ring',h,cards[lastRoarId][3],78)}
   if(h.m[22]){
    const last=!this.legacyRares&&this.heroes.length===3&&!this.heroes.some(u=>u!==h&&u.hp>0);
    h.bonusAtk+=h.initialAtk*(last?1.2:.6);
    this.rareCue(h,22)
   }
   if(b.m[24])this.inherit(h,b,b.inheritanceAdvanced?.4:.7);
   this.refreshPower(h)
  }
  if(b.m[23]){
   b.spiritUntil=this.t+3;b.frozen=0;b.poison=[];b.stealth=false;
   this.rareCue(b,23)
  }
 }
 heal(a,b,n,source,shared=false){
  if(!(n>0)||!b||b.hp<=0)return;
  const before=b.hp;
  if(b?.hp>0&&b.woundUntil>this.t&&n>0){
   const missing=b.max-b.hp;
   this.other.stats[b.woundBy].denied+=Math.min(missing,n)-Math.min(missing,n*.45);
   if(Array.isArray(source))source=source.map(([key,value])=>[key,value*.45]);
   n*=.45
  }
  // Only unused healing after Wound can return. Overheal already turns it into shields.
  const unused=shared&&!b.m[28]?Math.max(0,n-(b.max-before)):0;
  super.heal(a,b,n,source)
  const got=b.hp-before;
  if(b.m[28]){
   b.shield+=n;
   if(!b.overhealTriggered){
    b.overhealTriggered=true;b.shield+=b.max*0.2;this.rareCue(b,28)
   }
  }
  if(got>0&&b.m[30]&&before<b.max*1){
   if(!(b.adrenalineUntil>this.t))this.rareCue(b,30);
   b.adrenalineUntil=this.t+3;this.refreshPower(b)
  }
  if(shared)return unused;
  if(n>0&&b.m[29]){
   let excess=0;
   for(const h of this.heroes)if(h!==b&&h.hp>0)excess+=this.heal(b,h,1.5*n,'Contagious Recovery',true);
   if(!this.legacyPackRares&&excess>0&&b.hp<b.max){
    this.heal(b,b,Math.min(b.max-b.hp,excess*.5),'Contagious Recovery',true)
   }
  }
 }
 smokeBomb(h){
  h.smokeUsed=true;
  h.poison.length=0;h.chills=[];h.woundUntil=0;h.woundBy=null;
  h.slow=0;h.frozen=0;h.control=null;
  this.rareCue(h,smokeBombId);
  this.emit('ring',h,cards[smokeBombId][3],h.size*.7);
  this.heal(h,h,h.max*(this.legacyPredator?.15:smokeHeal),'Smoke Bomb')
 }
 // Armor, shields, revives and prevention belong to the defender. Credit kills and damage to the source.
 hurt(a,b,n,c='#ffed97',crit=false,quiet=false,depth=0,special=false,source='Basic attack'){
  if(!b||b.hp<=0||!(n>0)||stealthImmune(this,b))return 0;
  const defender=this.other,log=defender.log;
  const target=defender.focus.get(b);
  const flanking=target&&target!==a&&target.hp>0&&!target.stealth&&this.heroes.includes(target);
  const distracted=a.m[distractedId]&&flanking;
  const distractionBonus=this.legacyPredator?.4:distractedRate;
  if(distracted)n*=1+distractionBonus;
  if(a.m[32]&&a.hp<a.max*(this.legacyRares?.5:.6))n*=1.8;
  const primary=Array.isArray(source)?source[0][0]:source;
  const direct=primary==='Basic attack'||primary===cards[bloodWaterId][0];
  if(direct){
   defender.stats[b.owner].directHits++;
   if(a.m[21]&&summoned(b)||a.m[20]&&firesShot(b)){
    const parts=Array.isArray(source)?source:[['Basic attack',1]];
    const base=parts.reduce((v,x)=>v+x[1],0);
    let extra=0;
    for(const [key,value] of [['Hunter',a.m[20]&&firesShot(b)?hunterBonus:0],['Dispel',a.m[21]&&summoned(b)?1:0]]){
     if(value){parts.push([key,base*value]);extra+=value;this.log?.use(a,key)}
    }
    n*=1+extra;source=parts
   }
  }
  const guarded=n*defender.guard,armored=guarded*Math.pow(.92,b.m[5]);
  log?.block(b,'Pack guard',n-guarded);log?.block(b,'Earth',guarded-armored);
  if(direct&&b.m[5])this.onVisual?.('Earth',b,a);
  n=armored*(b.has(4)?.82:1);log?.block(b,'Glacier',armored-n);
  // Classify the attack, not the distance or every damage effect on a ranged animal.
  if(b.m[thickHideId]&&firesShot(a)&&(direct||source==='Web volley'||source==='Feather volley')){
   const saved=n*thickHideRate;
   log?.block(b,'Thick Hide',saved);
   n-=saved
  }
  if(source==='Poison'||Array.isArray(source)&&source[0][0]==='Poison'){
   if(b.legacyPurity&&b.m[18]){log?.block(b,'Purity',n*.55);n*=.45}
   defender.stats[b.owner].poisonTaken+=Math.min(b.hp,Math.max(0,n-b.shield-(b.sanctuaryUntil>this.t?b.sanctuary:0)))
  }
  const shield=Math.min(b.shield,n);log?.block(b,'Shields',shield);b.shield-=shield;n-=shield;defender.stats[b.owner].shielded+=shield;
  let pulse;
  if(n>0&&b.sanctuary>0&&this.t<b.sanctuaryUntil){
   const saved=Math.min(b.sanctuary,n);
   log?.block(b,'Sanctuary',saved);defender.linkStats[2].amount+=saved;
   n-=saved;b.sanctuary-=saved;defender.stats[b.owner].shielded+=saved;
   if(!b.sanctuary&&b.pulse){pulse=b.pulse;b.pulse=null}
  }
  if(!n){this.emit('ring',b,'#82eaff',31);if(pulse)defender.shieldBreak(b,pulse);return 0}
  if(b.m[33]&&!b.undyingUntil&&n>=b.hp){
   b.undyingUntil=this.t+2;defender.rareCue(b,33)
  }
  if(b.undyingUntil>this.t){
   const saved=Math.max(0,n-b.hp+1);
   if(saved)log?.block(b,'Undying',saved);
   n=Math.min(n,Math.max(0,b.hp-1))
  }
  const before=b.hp,dealt=Math.min(n,before);b.hp-=dealt;
  // The first nonlethal crossing consumes this animal's chance for the whole fight.
  if(this.hunter&&!b.hunted&&before>=b.max*.5&&b.hp>0&&b.hp<b.max*.5&&!summoned(b)){
   b.hunted=true;
   this.reactions.push([this,b])
  }
  // A lethal hit can cross half HP too. Phoenix never resets this first payment.
  if(b.m[24]&&!defender.legacyPackRares&&b.stage>=2&&!b.inheritanceAdvanced&&b.hp<=b.max*.5){
   b.inheritanceAdvanced=true;
   for(const h of defender.heroes)if(h!==b&&h.hp>0){
    defender.inherit(h,b,.3);
    defender.refreshPower(h)
   }
  }
  this.stats[a.owner].damage+=dealt;
  // Record actual HP removed once, before splitting credit between effects.
  if(this.log){
   const stats=this.stats[a.owner];
   stats.biggestHit=Math.max(stats.biggestHit,dealt);
   if(flanking&&!summoned(a))stats.flankDamage+=dealt
  }
  if(distracted&&dealt>0){
   const original=dealt/(1+distractionBonus);
   this.log?.damage(a,original,source);
   this.log?.damage(a,dealt-original,'Distracted');
   if(direct&&!(a.distractedCueUntil>this.t)){
    a.distractedCueUntil=this.t+1.5;
    this.emit('call',a,'Distracted',cards[distractedId][3])
   }
   this.log?.use(a,'Distracted')
  }else this.log?.damage(a,dealt,source);
  if(log)log.members[b.owner].taken+=dealt;
  b.flash=.115;
  if(!quiet||crit)this.emit('text',b,Math.round(dealt),c,crit);
  if(b.hp<.00001){
   b.hp=0;
   if(b.m[14]&&!summoned(b)&&!b.revived){
    b.hp=b.max*.4;b.revived=true;
    if(log)log.members[b.owner].revives++;
    this.onVisual?.('Phoenix',b,b);
    this.emit('call',b,'Reborn','#ffd165');
   }else{
    if(!summoned(b)){defender.stats[b.owner].fellAt=this.t;defender.mourn(b)}
    this.emit('down',b);this.kills++;this.stats[a.owner].kills++;
    defender.revealLastAllies();
   }
  }
  if(b.m[smokeBombId]&&!b.smokeUsed&&b.hp>0&&b.hp<=b.max*.5)defender.smokeBomb(b);
  if(pulse)defender.shieldBreak(b,pulse);
  // Use the fallen summon as the source so owner ATK, crits and Enrage never scale the blast.
  if(b.hp===0&&(b.mini||b.spawned)&&defender.heroes[b.owner].m[lastGiftId]){
   const [name,,,color]=cards[lastGiftId];
   defender.emit('call',b,name,color);
   defender.blast(b,b,lastGiftRange,lastGiftRate*b.max,color,0,0,name)
  }
  // Only the direct basic strike returns damage. A reflection can never reflect again.
  if(direct)this.directLoss=dealt;
  return dealt
 }
 strikeWounded(b){
  const a=this.hunter;
  if(b.hp<=0||b.stealth||a.hp<=0||a.frozen>0)return;
  const d=distance(a,b),reach=rivalReach(a,b),color=cards[bloodWaterId][3];
  if(d>reach){
   this.emit('ring',a,color,48);
   a.x=clamp(b.x+(a.x-b.x)*(reach-.01)/d,80,1360);
   a.y=clamp(b.y+(a.y-b.y)*(reach-.01)/d,244,640)
  }
  this.nudges.delete(a);
  a.moving=false;a.face=b.x<a.x?-1:1;
  this.onAim?.(a,b,true);
  this.rareCue(a,bloodWaterId);
  this.emit('ring',a,color,74);
  this.attack(a,b,true)
 }
 attack(a,b,freeStrike=false){
  if(b.stealth&&!this.legacyVolley)return;
  this.focus.set(a,b);
  if(innateId(b)===6&&this.roll()<.25){
   b.flash=.04;a.hits++;a.jump=.24;a.stealth=false;
   this.other.log?.block(b,'Evade',a.atk);this.emit('text',b,'Evade','#9feaff');return
  }
  if(b.has(4)&&!this.resists(a,'Slow'))a.slow=Math.max(a.slow,controlTime(a,1.5));
  if(a.m[17]&&!this.resists(b,'Wound')){
   if(!(b.woundUntil>this.t))this.emit('call',b,'Wound',cards[17][3]);
   b.woundUntil=this.t+3;b.woundBy=a.owner
  }
  if(a.m[21]){
   const intact=b.sanctuaryUntil>this.t&&b.sanctuary>0;
   const removed=b.shield+(intact?b.sanctuary:0);
   if(removed){
    b.shield=0;
    this.stats[a.owner].stripped+=removed;
    this.emit('call',b,'Dispel',cards[21][3]);
    this.emit('ring',b,cards[21][3],70);
    if(intact){
     b.sanctuary=0;
     if(b.pulse){this.other.shieldBreak(b,b.pulse);b.pulse=null}
    }
   }
  }
  this.directLoss=0;
  a.landed++;
  super.attack(a,b,this.roll(),freeStrike);
  if((a.mini||a.spawned)&&a.landed===1&&this.heroes[a.owner].m[firstFangId]){
   const owner=this.heroes[a.owner],card=cards[firstFangId];
   this.rareCue(owner,firstFangId);
   this.hurt(a,b,.60*owner.initialAtk,card[3],false,false,0,false,card[0])
  }
  // One heal per landed basic, even through shields. Web volleys and poison never retrigger it.
  if((a.mini||a.spawned)&&this.heroes[a.owner].m[mendingPawsId]){
   const weak=best(this.heroes,u=>u.hp/u.max);
   if(weak){
    const source=cards[mendingPawsId][0];
    this.log?.use(this.heroes[a.owner],source);
    this.heal(a,weak,weak.max*mendingPawsRate,source)
   }
  }
  if(a.m[20]&&!firesShot(b)){
   const mark=best(this.enemies,u=>u.stealth||!firesShot(u)?Infinity:distance(a,u));
   if(mark){
    this.log?.use(a,'Hunter');
    this.emit('shot',a,mark,cards[20][3]);
    this.hurt(a,mark,a.atk*hunterShot,cards[20][3],false,false,0,false,'Hunter')
   }
  }
  if(a.m[19]&&b.hp>0){
   this.log?.use(a,'Executioner');
   this.hurt(a,b,Math.min(.04*b.max,.75*a.atk),cards[19][3],false,false,0,false,'Executioner')
  }
  const briar=b.m[13]*briarRate,innate=innateId(b)===8?this.other.shell.reflection:0,reflect=briar+innate;
  if(b.m[16]&&a.hp>0){
   this.other.log?.use(b,'Thorns');
   this.other.hurt(b,a,thornsRate*b.atk,cards[16][3],false,false,0,false,'Thorns')
  }
  if(this.directLoss>0&&reflect&&a.hp>0){
   if(briar)this.onVisual?.('Briar Shell',b,a);
   const parts=[['Briar Shell',briar],['Shell reflection',innate]];
   for(const [name,w] of parts)if(w)this.other.log?.use(b,name);
   this.other.hurt(b,a,reflect*this.directLoss,'#d9ff87',false,false,0,false,parts)
  }
 }
 step(a){
  if(a.adrenalineUntil&&a.adrenalineUntil<=this.t){a.adrenalineUntil=0;this.refreshPower(a)}
  if(a.m[regrowthId]&&a.hp>0&&a.hp<a.max*.60&&(a.regrowthCount||0)<8){
   a.regrowthTicks=(a.regrowthTicks||0)+1;
   if(a.regrowthTicks===30){
    a.regrowthTicks=0;a.regrowthCount=(a.regrowthCount||0)+1;
    this.rareCue(a,regrowthId);this.heal(a,a,a.max*.05,cards[regrowthId][0])
   }
  }else a.regrowthTicks=0;
  if(a.slow>0||a.frozen>0)this.stats[a.owner].controlled+=dt;
  a.flash-=dt;a.jump-=dt;a.frozen-=dt;a.slow-=dt;
  if(a.has(9))this.heal(a,a,.02*a.max*dt,'Ancient');
  for(const p of a.poison){
   p.tick-=dt;
   if(p.tick<=0){
    p.tick+=1;p.t--;
    if(p.a.has(8))this.other.log?.use(p.a,'Nightshade');
    this.other.hurt(p.a,a,p.d,'#beff65',false,false,0,false,p.a.has(8)?[['Poison',1],['Nightshade',1]]:'Poison')
   }
  }
  a.poison=a.poison.filter(p=>p.t>0);
  if((a.hp<=0&&!(a.spiritUntil>this.t))||a.frozen>0)return;
  const pace=(a.slow>0?.62:1)*(this.rally>this.t?1.35:1);
  const missing=1-a.hp/a.max;
  const desperation=a.m[31]?(this.legacyRares?Math.floor(missing*50)/100:missing*.75):0;
  const hive=a.m[hiveMindId]?hiveMindBonus(this.allies):0;
  const rush=a.rushUntil>this.t?(this.legacyPredator?.85:rushRate):0;
  a.cool-=dt*pace*(1+rush)*(1+desperation)*(1+hive);
  const sp=innateId(a);
  const b=best(this.enemies,u=>u.stealth?Infinity:distance(a,u)+(sp===1?350*u.hp/u.max:sp===7?-Math.min(245,u.hp*.6):sp===10&&firesShot(u)?-440:0)-(innateId(u)===4&&a.range<130?168:0));
  this.focus.set(a,b);
  if(!b)return;
  const d=distance(a,b),speed=(a.stealth?Math.min(a.speed,115):a.speed)*dt*pace;
  const reach=rivalReach(a,b);
  a.moving=d>reach;
  // Undo only last tick's ally displacement on a ready attack. A moving
  // opponent must still be reachable from the original position.
  const nudge=this.nudges.get(a);
  if(a.moving&&a.cool<=0&&nudge?.target===b&&Math.abs(this.t-nudge.t-dt)<1e-7&&distance(nudge,b)<=reach){
   a.x=nudge.x;a.y=nudge.y;a.moving=false
  }
  a.face=b.x<a.x?-1:1;
  this.onAim?.(a,b,!a.moving&&a.cool<=0);
  if(a.moving){
   a.x+=speed*(b.x-a.x)/d;a.y+=speed*(b.y-a.y)/d;a.move+=dt*pace
  }else if(a.cool<=0){a.cool=a.delay;this.attack(a,b)}
  const standX=a.x,standY=a.y;
  for(const u of this.allies)if(u!==a&&u.hp>0){
   const dx=a.x-u.x,dy=a.y-u.y,space=.39*(a.size+u.size),length=Math.hypot(dx,dy*1.5);
   if(length<space&&length>.01){
    const f=Math.min(2,(space-length)*.065)/length;
    let px=dx*f,py=dy*f*1.65;
    // While closing in, keep sideways separation but never let an ally
    // push this unit back along its approach. At rest, separate normally.
    if(a.moving&&!this.legacyDraft){
     const towardX=b.x-a.x,towardY=b.y-a.y;
     const along=px*towardX+py*towardY;
     if(along<0){
      const scale=along/(towardX*towardX+towardY*towardY);
      px-=scale*towardX;py-=scale*towardY
     }
    }
    a.x+=px;a.y+=py
   }
  }
  a.x=clamp(a.x,80,1360);a.y=clamp(a.y,244,640)
  if(!this.legacySpacing&&(a.x!==standX||a.y!==standY)&&distance(a,b)>reach){
   const x=clamp(standX,80,1360),y=clamp(standY,244,640);
   if(Math.hypot(x-b.x,y-b.y)<=reach)this.nudges.set(a,{x,y,target:b,t:this.t})
  }
 }
}
class Duel {
 constructor(teams,day,seed,emit=()=>{},detailed=true,legacyShadow=false,legacyDraft=false,
             legacyBlizzard=legacyDraft,webDuration=legacyBlizzard ? .7 : webSlow,legacyTwin=legacyDraft,
             legacyPurity=legacyTwin,legacyTurtle=legacyPurity,legacyRares=legacyTurtle,legacyPackRares=legacyRares,
             legacyVolley=legacyPackRares,legacyPredator=legacyVolley,legacySpacing=legacyPredator,
             legacyPlasma=legacySpacing,legacyStealth=legacyPlasma){
  this.roll=duelRoll(seed);
  this.sides=teams.map((t,i)=>new RivalPack(t,day,i,this.roll,emit,detailed,legacyDraft,legacyTwin));
  this.reactions=[];
  this.sides.forEach((p,i)=>{
   p.reactions=this.reactions;
   p.other=this.sides[1-i];p.enemies=p.other.allies;
   p.legacyShadow=legacyShadow;p.legacyBlizzard=legacyBlizzard;p.webSlow=webDuration;
   p.legacyPurity=legacyPurity;
   p.legacyRares=legacyRares;
   p.legacyPackRares=legacyPackRares;
   p.legacyVolley=legacyVolley;
   p.legacyPredator=legacyPredator;
   p.legacySpacing=legacySpacing;
   p.legacyPlasma=legacyPlasma;
   p.legacyStealth=legacyStealth;
   p.shell=legacyTurtle?previousShell:turtleShell;
   if(legacyTurtle&&p.heroes.some(h=>h.id===8))p.guard=1-p.shell.guard;
   if(legacyPurity)for(const u of p.allies)u.legacyPurity=true
  });
  this.t=0;this.done=false;this.winner=-1;this.frames=0
 }
 get allies(){return this.sides[0].allies}
 get enemies(){return this.sides[1].allies}
 get burns(){return this.sides.flatMap(p=>p.burns)}
 // Finish the original hit, its follow-ups and reflection before either pack
 // responds. A free strike can queue another crossing, including for the rival.
 resolveReactions(){
  while(this.reactions.length){
   const [side,target]=this.reactions.shift();
   side.strikeWounded(target)
  }
 }
 tick(){
  if(this.done)return;
  this.t=++this.frames*dt;
  // Ties on a single simulation frame use seeded initiative, never fixed left-side priority.
  const first=this.roll()<.5?0:1,a=this.sides[first],b=this.sides[1-first];
  a.t=b.t=this.t;
  a.burnTick();b.burnTick();
  this.resolveReactions();
  const n=Math.max(a.allies.length,b.allies.length);
  for(let j=0;j<n;j++){
   const x=a.allies[j],y=b.allies[j];
   if(x&&(x.hp>0||x.spiritUntil>this.t)){a.step(x);this.resolveReactions()}
   if(y&&(y.hp>0||y.spiritUntil>this.t)){b.step(y);this.resolveReactions()}
  }
  for(const p of this.sides)p.allies=p.allies.filter(u=>u.hp>0||u.spiritUntil>this.t);
  a.enemies=b.allies;b.enemies=a.allies;
  if(!this.allies.length||!this.enemies.length||this.frames>=45*30||(!this.allies.some(h=>h.hp>0)&&!this.enemies.some(h=>h.hp>0))){
   const alive=p=>p.allies.filter(h=>h.hp>0).length;
   this.done=true;this.timeout=this.frames>=45*30&&!!(alive(a)&&alive(b));
   const remain=p=>p.heroes.reduce((v,h)=>v+h.hp,0)/p.heroes.reduce((v,h)=>v+h.max,0);
   const gap=this.timeout?remain(this.sides[0])-remain(this.sides[1]):alive(this.sides[0])-alive(this.sides[1]);
   this.winner=Math.abs(gap)<1e-7?-1:gap>0?0:1;
  }
 }
}

const rivals=[
 ['Juggernaut','Builds armor and healing around heavy frontliners.',4,[4,11,8,9,2,7],[5,4,7,13,14,9]],
 ['Assassin','Pairs quick bites with critical hits and extra strikes.',1,[1,10,0,5,7],[6,10,8,15,9,3]],
 ['Swarm','Summons mini spirits and hunts for the Plague fusion.',3,[3,6,0,8],[11,3,4,7,2,0]],
 ['Elementalist','Combines elemental fusions and pack synergies.',2,[2,9,3,5,4],[0,2,1,5,7,10]],
 ['Strategist','Studies the last battle report to counter your pack.',0,[0,7,6,8],[]],
 ['Gambler','Takes chances with unpredictable picks.',6,[],[]]
];
function pack(day=1){return {...stateFor([],day),tokens:2,phase:'recruit',options:[]}}
const formats=['four','open','lottery','fixed'];
function rarePlan(format){
 const decks=sharedThemes.map((_,i)=>draw(inTheme(i),2));
 // Four-card challenges keep their four encoded slots. Shared theme can also roll Predator.
 const theme=format==='fixed'?pick([0,1,2,3,themeOf(ambushId)]):rnd(sharedThemes.length);
 return {format,theme,first:decks.map(d=>d[0]),second:decks.map(d=>d[1])}
}
function rareHand(plan,team,d){
 const pool=plan.format==='four'?(d===6?plan.first:plan.second):plan.format==='fixed'?inTheme(plan.theme):rareIds;
 return pool.filter(k=>team.every(h=>!h.mods.includes(k))&&
  (!summoningIds.includes(k)||plan.format==='open'&&team.some(canSummon)))
}
function revealRare(p,group){
 if(p.rareFormat!=='lottery'||p.options.length<=1)return;
 const choices=p.options.filter(k=>themeOf(k)===group);
 if(choices.length)p.options=[pick(choices)]
}
function makeMatch(mode,ai=4,ghost=null,format='open'){
 const m={mode,ai,ghost,classic:!!ghost?.classic,plan:ghost?.plan||rarePlan(format),day:1,score:[0,0],players:[pack(),pack()],days:[]};
 for(const p of m.players)p.classic=m.classic;
 prepareDay(m);return m
}
// An animal enters the pack only when its first ability is locked in.
function chooseSpecies(p,id){
 if(!p.duel||p.phase!=='recruit'||!isRecruitDay(p.wave)||
   !p.options.some(o=>o.id===id)||p.team.some(h=>h.id===id))return false;
 p.pendingSpecies=id;
 p.phase='starterAbility';
 dealTrail(p);
 return true
}
function actions(p){
 if(p.phase==='recruit')return [];
 if(p.phase==='starterAbility')return p.options.map(k=>[p.pendingSpecies,k]);
 return p.options.flatMap(k=>p.team.flatMap((h,i)=>fits(h,k,p)?[[i,k]]:[]))
}
function addAction(team,d,[i,k],legacy=false){
 if(!Number.isInteger(k)||k<0||k>=cards.length||!Number.isInteger(i)||i<0)throw Error('Invalid pick');
 if(isRare(k)?(!rareDay(d)||team.some(h=>h.mods.includes(k))):rareDay(d)&&!legacy)throw Error('Invalid rare pick');
 if(isRecruitDay(d)){
  if(!beasts[i]||k>=16||team.some(h=>h.id===i))throw Error('Invalid companion');
  team.push({id:i,mods:[k]})
 }else{
  if(!team[i]||!fits(team[i],k,{team}))throw Error('Invalid skill');
  team[i].mods.push(k)
 }
}
// Check sources already in the pack, without assuming any future draft rolls.
function rareSources(team){
 const crit=team.map(h=>h.mods.includes(6)||h.mods.includes(25));
 const heal=team.map(h=>h.id===7||h.mods.some(k=>[9,smokeBombId,redFangId,regrowthId].includes(k)));
 for(const h of team){
  const m=h.mods;
  if(m.includes(4)||m.includes(mendingPawsId)||(m.includes(7)&&(m.includes(1)||m.includes(6))))heal.fill(true);
 }
 for(const l of packLinks(team))if(l.id===3){
  heal[l.from]=heal[l.to]=true;
  if(l.advanced)heal.fill(true)
 }
 if(team.some((h,i)=>heal[i]&&h.mods.includes(29)))heal.fill(true);
 return [team.map(()=>true),crit,heal,team.map(()=>true),team.map(canSummon),team.map(()=>true)]
}
// Rate only the visible pack. The lottery is scored by the mean value of its available cards.
function rareScore(team,i,k,id){
 const h=team[i],a=info(h),has=n=>h.mods.includes(n),crit=has(6)||has(25);
 const heals=has(9)||has(smokeBombId)||has(regrowthId)||has(redFangId)&&crit||h.id===7||a.has(9)||team.some(u=>u.mods.includes(4)||u.mods.includes(mendingPawsId));
 const dps=Math.min(2,a.atk/a.delay/25),speed=Math.min(1.6,1/a.delay);
 const attack=dps+.35*(has(3)||has(2)||has(8)||has(12)||has(15)?1:0);
 const repeat=has(23)||has(33),front=a.range<160;
 if(k===lastRoarId)return 1.8+Math.min(2,a.hp/160)+(front?.4:0);
 if(k===redFangId)return crit?2.2+speed+(has(28)||has(30)?.7:0):0;
 if(k===regrowthId)return 1.8+Math.min(1.7,a.hp/210)+(has(28)||has(30)?.9:0);
 if(k===firstFangId)return canSummon(h)?2+Math.min(2,a.atk/16)+(has(11)?.6:0):0;
 if(k===lastGiftId)return canSummon(h)?(has(11)?3.1:1.6)+(front?1.1:0)+Math.min(1.5,a.hp/250)+(id===2?1.25:0):0;
 if(k===mendingPawsId)return canSummon(h)?(has(11)?3.1:1.6)+speed+(front?0:.8)+(id===2?1.25:0):0;
 if(k===hiveMindId)return 1.6+attack+(team.some(u=>u.mods.includes(11))?1:0)+(id===2?.8:0);
 if(k===ambushId)return 1.7+attack+(front?.4:0)+(id===1?.75:0);
 if(k===smokeBombId)return 1.6+Math.min(1.6,a.hp/240)+(has(28)||has(29)||has(30)?1:0)+(id===0?.6:0);
 if(k===distractedId)return 1.5+attack+(front?0:.6)+(has(ambushId)||h.id===1?.5:0)+(team.some(u=>u!==h&&u.id===4)?.5:0);
 if(k===gigantismId)return 1.6+Math.min(1.6,a.hp/240)+(front?.8:0)+(has(11)||has(39)?.45:0)+(id===0?.8:0);
 if(k===bloodWaterId)return 1.6+Math.min(1.8,a.atk/20)+(h.id===1?1:0)+(has(8)||has(25)||crit?.5:0)+(id===1?.6:0);
 let v=[1.4+attack+(front?0:.8),2.7+attack+(front?.65:0),1.7+a.atk/24+(front?.6:0),
  1.8+attack+speed*.7+(has(6)?-.6:0),crit?2.4+attack:0,crit?2.5+attack:0,
  heals?2+(has(9)?.8:0):0,heals?2.1+(has(9)||h.id===7?1:0):0,heals?1.8+attack:0,
  2+attack+(repeat?.95:0),1.2+attack+(repeat?1.5:0),3+attack+(front?.7:0)][k-22];
 if(v>0&&[[28,29,30,33],[25,26,27,31],[22,23,24],[25,28,31,32],[]][id]?.includes(k))v+=1.25;
 return v+(evolves(h.mods.length+1)?.9:0)
}
function pickRare(p,id){
 const supported=rareSources(p.team);
 const directed=p.rareFormat==='open'||p.rareFormat==='lottery';
 if(p.rareFormat==='lottery'&&p.options.length>1){
  const means=rareThemes.map((_,g)=>{
   if(!supported[g].some(Boolean))return -Infinity;
   const options=p.options.filter(k=>themeOf(k)===g);
   if(!options.length)return -Infinity;
   return id===5?Math.random():options.reduce((n,k)=>n+Math.max(...p.team.map((_,j)=>supported[g][j]?rareScore(p.team,j,k,id):-Infinity)),0)/options.length+Math.random()*1.5
  });
  revealRare(p,means.indexOf(Math.max(...means)))
 }
 const legal=actions(p);
 const useful=legal.filter(([j,k])=>!directed||k===hiveMindId||k===25||k===regrowthId||supported[themeOf(k)][j]);
 const pool=useful.length?useful:legal;
 return id===5?pick(pool):pool.map(a=>[a,rareScore(p.team,...a,id)+Math.random()*1.5]).sort((a,b)=>b[1]-a[1])[0][0]
}
function pickAI(p,opponent,id,previous=null,side=1){
 if(rareDay(p.wave)){p.reason=null;return pickRare(p,id)}
 const evidence=id===4?readBattle(previous,side):{};
 p.reason=null;
 const [, , ,pets,skills]=rivals[id];
 if(p.phase==='recruit'){
  // Pick from the visible species before drawing any abilities.
  if(pets.length&&!p.options.some(o=>pets.includes(o.id)))reroll(p);
  const rankSpecies=({id:i})=>[i,Math.random()*2+(pets.includes(i)?2.7-pets.indexOf(i)*.37:0)];
  const [species]=p.options.map(rankSpecies).sort((a,b)=>b[1]-a[1])[0];
  chooseSpecies(p,species)
 }
 function rankAction([i,k]){
  if(id===5)return Math.random()*10;
  const next=copyTeam(p.team);
  addAction(next,p.wave,[i,k]);
  const h=next[isRecruitDay(p.wave)?next.length-1:i],old=h.mods.slice(0,-1);
  const more=packLinks(next).length-packLinks(p.team).length;
  const fuse=fusions.some(([a,b])=>k===a&&old.includes(b)||k===b&&old.includes(a));
  let v=2*Math.random()+1.65*more+(fuse?2:0)+(evolves(h.mods.length)?1.5:0);
  if(skills.includes(k))v+=3.4-skills.indexOf(k)*.33;
  if(id===2&&((old.includes(3)&&k===4)||(old.includes(4)&&k===3)))v+=6;
  if(id===3)v+=2*more+(fuse?2:0);
  if(k>=16)v+=1.65;
  if(id===4){
   const pool=opponent.flatMap(a=>a.mods);
   if((opponent.some(a=>[0,1,6].includes(a.id))||pool.includes(10))&&[1,13,5].includes(k))v+=3;
   if((opponent.some(a=>[2,4,8,9,11].includes(a.id))||pool.includes(5))&&[3,8,6].includes(k))v+=3;
   if((pool.includes(11)||pool.includes(4))&&[0,2,10,15].includes(k))v+=3;
   if(opponent.some(a=>[3,6].includes(a.id))&&[7,9,14,thickHideId].includes(k))v+=2.5;
   if(h.mods.length<=2)v+=.5;
   const item=evidence[k];
   if(item){
    const personal=item.owner>=0&&[5,9,13,14,16,18].includes(k);
    if(!personal||!isRecruitDay(p.wave)&&item.owner===i)v+=item.value+(personal?1.6:0)
   }
  }
  if(p.wave===1&&[2,12].includes(k))v-=2;
  if([8,9,10,14].includes(k))v+=.75;
  return v
 }
 const ranked=actions(p).map(a=>[a,rankAction(a)]).sort((a,b)=>b[1]-a[1]);
 if(id!==5&&ranked[0][1]<2.15&&p.tokens&&reroll(p))return pickAI(p,opponent,id,previous,side);
 const choice=ranked[0][0];
 const reason=evidence[choice[1]];
 if(reason&&(reason.owner<0||![5,9,13,14,16,18].includes(choice[1])||
  !isRecruitDay(p.wave)&&reason.owner===choice[0]))p.reason=reason.text;
 return choice
}
// Old saves and private rooms may be midway through a day. Preserve the
// packs, scores and any picks already locked, and only deal missing hands.
function upgradeMatch(m){
 if(m.classic===undefined){
  m.classic=true;
  for(const p of m.players)p.classic=true
 }
 if(m.plan)return m;
 m.plan=rarePlan('open');
 if(m.days.length)m.days[0].rarePlan=m.plan;
 for(const [i,p] of m.players.entries()){
  p.tokens+=Math.floor((m.day-1)/2);
  if(!['pick','pass'].includes(m.screen)||m.locked[i])continue;
  if(isRecruitDay(m.day))p.options=p.options.map(({id})=>({id}));
  if(rareDay(m.day)){
   p.rareFormat='open';
   p.options=rareHand(m.plan,p.team,m.day)
  }
 }
 return m
}
function prepareDay(m){
 m.screen='pick';m.turn=0;m.locked=[null,null];m.seed=Math.floor(Math.random()*4294967296);
 for(const [i,p] of m.players.entries()){
  p.scout=copyTeam(m.players[1-i].team);
  p.wave=m.day;p.phase=isRecruitDay(m.day)?'recruit':'upgrade';p.options=[];p.rareFormat=null;
  delete p.pendingSpecies;
  if(rareDay(m.day)){p.rareFormat=m.plan.format;p.options=rareHand(m.plan,p.team,m.day)}
  else dealTrail(p)
 }
 if(m.mode==='ai')m.locked[1]=pickAI(m.players[1],m.players[0].team,m.ai,m.days.at(-1),1);
 if(m.mode==='ghost')m.locked[1]=m.ghost[m.day-1]
}
function commit(m,a){
 const player=m.players[m.turn];
 if(player.rareFormat==='lottery'&&player.options.length!==1)return false;
 if(m.screen!=='pick'||!actions(m.players[m.turn]).some(t=>t[0]===a[0]&&t[1]===a[1]))return false;
 m.locked[m.turn]=[...a];
 if(!m.locked[1]){m.turn=1;m.screen='pass';return true}
 // Do not mutate either public pack until both picks are locked.
 m.players.forEach((p,i)=>addAction(p.team,m.day,m.locked[i],!p.rareFormat||m.mode==='ghost'&&i===1));
 m.turn=0;m.screen='versus';return true
}
function settle(m,f){
 if(m.screen!=='versus'||!f.done)return;
 const winner=f.winner;
 if(winner>=0)m.score[winner]+=stake(m.day);
 const row={wave:m.day,picks:m.locked,seed:m.seed,shadowRamp:true,splitDraft:true,blizzardCooldown,webSlow:f.sides[0].webSlow,
  spiritPack:!f.sides[0].legacyTwin,shedSkin:!f.sides[0].legacyPurity,turtleRebalanced:f.sides[0].shell===turtleShell,
  rareRebalanced:!f.sides[0].legacyRares,packRareBuffs:!f.sides[0].legacyPackRares,
  bouncingWebs:!f.sides[0].legacyVolley,
  predatorRebalanced:!f.sides[0].legacyPredator,
  readyAttacks:!f.sides[0].legacySpacing,
  singleHitPlasma:!f.sides[0].legacyPlasma,
  stealthImmunity:!f.sides[0].legacyStealth,
  time:f.t,timeout:f.timeout,winner,score:m.score.slice(),
  teams:m.players.map(p=>copyTeam(p.team)),reports:f.sides.map(p=>({report:p.log?.members,stats:p.stats,synergies:p.linkStats,
   narrowEscapes:p.heroes.map(a=>a.hp>0&&a.hp<a.max*.05),hp:p.heroes.map(a=>Math.ceil(a.hp))}))};
 if(m.day===1){row.rarePlan=m.plan;row.classic=m.classic}
 m.days.push(row);m.screen='recap'
}
function advanceMatch(m){
 if(m.screen!=='recap'||m.day===FINAL)return;
 if(m.day%2===0)for(const p of m.players)p.tokens++;
 m.day++;prepareDay(m);
 if(m.mode==='local')m.screen='pass'
}
// A ghost is a sequence of legal recruitment/upgrade decisions. No imported HTML or script.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_~abcdefghi';
function ghostCode(days,side=0){
 const sequence=days.map(r=>{const [i,k]=r.picks[side];return i.toString(12)+alphabet[k]}).join('');
 // Pre-update matches can contain a regular upgrade on one or both rare days.
 if(days.some(r=>rareDay(r.wave)&&!isRare(r.picks[side][1])))return 'WILD2-'+sequence;
 const p=days[0].rarePlan;
 return (days[0].classic?'RARE2-':'RARE3-')+formats.indexOf(p.format)+p.theme+[...p.first,...p.second].map((k,i)=>rareGroups[i%4].indexOf(k)).join('')+'-'+sequence
}
function parseGhost(raw){
 const input=raw.replace(/\s/g,'');
 if(/^WILD1-(?:[0-8][A-V]){15}$/.test(input)||/^WILD2-(?:[0-8][A-Z0-9_~a-i]){15}$/.test(input)){
  const picks=[],team=[];
  picks.classic=true;
  for(let d=1;d<=FINAL;d++){
   const pair=[+input[4+d*2],alphabet.indexOf(input[5+d*2])];
   addAction(team,d,pair,true);picks.push(pair)
  }
  return picks
 }
 if(!/^RARE[23]-[0-3][0-35][0-3]{8}-(?:[0-9ab][A-Z0-9_~a-i]){15}$/.test(input))throw Error('Paste a complete challenge code.');
 const [,meta,code]=input.split('-'),picks=[],team=[];
 if(input.startsWith('RARE2-')){
  if(!/^(?:[0-8].){15}$/.test(code))throw Error('Invalid classic species');
  picks.classic=true
 }
 const deck=i=>sharedThemes.map((_,g)=>rareGroups[g][Number(meta[i+g])]);
 const plan={format:formats[meta[0]],theme:Number(meta[1]),first:deck(2),second:deck(6)};
 if(plan.first.some((k,i)=>k===plan.second[i]))throw Error('Repeated offer');
 picks.plan=plan;
 for(let i=0;i<FINAL;i++){
  const pair=[parseInt(code[i*2],12),alphabet.indexOf(code[1+i*2])];
  if(rareDay(i+1)&&!rareHand(plan,team,i+1).includes(pair[1]))throw Error('Invalid rare');
  if(isRecruitDay(i+1)&&pair[1]>=16)throw Error("Counter on a recruit");
  addAction(team,i+1,pair);picks.push(pair)
 }
 return picks
}

export { milestones, stageOf, evolves, stackScale, shadowStarts, shadowCaps, shadowStep, shadowPercent, shadowText, thornsRate, briarRate, burstRate, hunterShot, hunterBonus, starburst, counterCards, counterLabels, controlTime, counterPool, addCounterOption, readBattle, mammothStomp, beasts, stages, cards, fusions, relics, rank, risks, DAYS, isBossDay, bossCharms, charmsThrough, charmSet, statusDuration, ramPush, stolenHealth, charmReduction, afterCharms, isRecruitDay, encounterRisk, trailPoints, trailLength, trailMarks, victoryPoints, trailRewards, updateTrailSave, monsters, rnd, pick, clamp, baby, packBonus, packInfo, info, cap, elementsOf, blocked, fits, eligible, patrols, budgets, costs, openings, route, counts, trialName, synergies, advancedLinks, linkNames, advancedRecipe, packLinks, draw, allCards, dealTrail, fresh, reroll, nextStep, recruit, upgrade, takeRelic, resolve, ended, advance, distance, attackReach, firesShot, enemyPace, bossMoves, bossMove, strikePower, drainsLife, best, dt, animalSize, encounterStats, enemyInfo, reportMember, addCredit, summoned, BattleLog, Fight, FINAL, stake, copyTeam, duelRoll, stateFor, RivalPack, Duel, rivals, pack, makeMatch, actions, addAction, pickAI, prepareDay, commit, settle, advanceMatch, alphabet, ghostCode, parseGhost };
export {inTheme,rareColors,upgradeMatch,rareDay,rareScore,rareIds,isRare,formats,rareThemes,rareHand,themeOf,revealRare,rareSources,chooseSpecies,spiritPack,spiritStats,spiritCopy,spiderlingHP,counterIds,thickHideId,thickHideRate,lastGiftId,lastGiftRate,mendingPawsId,mendingPawsRate,hiveMindId,hiveMindRate,hiveMindCap,hiveMindBonus,summoningIds,turtleShell};
export {ambushId,smokeBombId,distractedId,ambushRate,smokeHeal,distractedRate,gigantismId,giantSize,bloodWaterId};
export {lastRoarId,redFangId,regrowthId,firstFangId};
