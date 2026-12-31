import assert from "node:assert/strict";
import { actions, advancedLinks, Duel, fusions, linkNames, packLinks, shadowPercent, shadowText, synergies, isRecruitDay, rareDay, rareHand, ghostCode, parseGhost, counterPool, thickHideId, lastGiftId, cards, isRare, addAction, makeMatch } from "../public/rivals-game/engine.js";
import { newRoom, change, view, RoomError, validCode, newCode } from "../lib/rivals/rooms.js";
import { mendingPawsId, rareSources, hiveMindId, hiveMindBonus, dt } from "../public/rivals-game/engine.js";
import { ambushId, smokeBombId, distractedId, gigantismId, bloodWaterId, rareIds, inTheme, themeOf } from "../public/rivals-game/engine.js";
import { beasts, lastRoarId, redFangId, regrowthId, firstFangId, upgradeMatch } from "../public/rivals-game/engine.js";

// Prehistoric keeps species IDs 0–8 stable. The last two IDs use one
// base-12 character so every daily choice still occupies exactly two.
{
  assert.equal(beasts.length,12);
  const plan={format:'open',theme:0,first:[43,44,45,41],second:[22,25,28,31]};
  const picks=[[9,11],[10,7],[0,thickHideId],[1,10],[11,0],[0,firstFangId],[0,1],[2,10],[0,2],[1,8],[0,regrowthId],[0,9],[2,8],[1,9],[0,12]];
  const code=ghostCode(picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:plan})));
  assert.equal(code.length,47);
  assert.deepEqual([...parseGhost(code)],picks);
  assert.deepEqual(parseGhost(code).plan,plan);
  assert.throws(()=>parseGhost(code.replace('RARE3','RARE2')));
  const old=makeMatch('local');delete old.classic;
  assert(upgradeMatch(old).players.every(p=>p.classic));
}
for(const detailed of [true,false]){
  const team=(...ids)=>ids.map(id=>({id,mods:[]}));
  const duel=new Duel([team(9,10,11),team(4,0,3)],5,1,undefined,detailed);
  const [p,q]=duel.sides,[rex,cat,longneck]=p.heroes,[tank,wolf,frog]=q.heroes;
  assert(cat.stealth);
  const hit=(a,b)=>{const before=b.hp;p.attack(a,b);return before-b.hp};
  const close=(a,b)=>assert(Math.abs(a-b)<1e-6);
  close(hit(rex,tank),1.2*rex.atk);
  close(hit(cat,tank),2.1*cat.atk);
  assert(!cat.stealth);
  close(hit(cat,tank),1.2*cat.atk);
  close(hit(cat,wolf),1.9*cat.atk);
  p.t=2.5;
  close(hit(cat,tank),cat.atk);
  cat.hp=cat.max/3;
  hit(longneck,frog);
  close(cat.shield,.08*longneck.max);
  hit(longneck,frog);
  close(cat.shield,.08*longneck.max);
  for(const u of [rex,cat,longneck])if(detailed){
    close(Object.values(p.log.members[u.owner].damage).reduce((a,b)=>a+b,0),p.stats[u.owner].damage)
  }
  const [l,r]=new Duel([[{id:4,mods:[lastRoarId,14]},{id:0,mods:[25,redFangId]},
     {id:11,mods:[regrowthId]}],team(4)],11,4,undefined,detailed).sides;
  const [dead,medic,growing]=l.heroes,foe=r.heroes[0];
  r.hurt(foe,dead,dead.max);
  assert.equal(medic.shield,0);
  r.hurt(foe,dead,dead.max);
  close(medic.shield,dead.max*.25);
  close(growing.shield,dead.max*.25);
  medic.hp=medic.max*.5;medic.landed=2;
  l.attack(medic,foe);
  close(medic.hp,medic.max*.6);
  growing.hp=growing.max*.1;growing.cool=100;
  for(let i=0;i<300;i++)l.step(growing);
  close(growing.hp,growing.max*.5);
  const [pack,enemy]=new Duel([[{id:4,mods:[11,firstFangId]}],team(4)],6,7,undefined,detailed).sides;
  const spirit=pack.allies.find(a=>a.mini),victim=enemy.heroes[0];
  pack.attack(spirit,victim);pack.attack(spirit,victim);
  close(victim.max-victim.hp,spirit.atk*2+.6*pack.heroes[0].initialAtk);
  if(detailed)close(pack.log.members[0].damage['First Fang'],.6*pack.heroes[0].initialAtk)
}

// Setup and trigger order must follow the skills even when the draft order flips.
for (const [id, def] of synergies.entries()) {
  const extra = advancedLinks[id];
  for (const reverse of [false, true]) {
    const team = [{id:2,mods:[def.ids[0]]},{id:1,mods:[def.ids[1]]},{id:6,mods:[]}];
    team[extra.slot].mods = fusions[extra.fusion].slice(0,2);
    if (reverse) team.reverse();
    const pair = packLinks(team).find(l=>l.id===id);
    assert.ok(pair.advanced);
    const names = linkNames(team,pair);
    assert.deepEqual(names,{from:'Triceratops',to:'Velociraptor',third:'Pterodactyl'});
    for (const kind of [def,extra]) {
      assert.match(kind.describe(names),/Triceratops/);
      assert.match(kind.describe(names),/Velociraptor/);
      assert.doesNotMatch(kind.describe(),/undefined|null|Velociraptor/);
    }
    if (id===3) assert.match(extra.describe(names),/Pterodactyl/);
  }
}
assert.match(synergies[3].describe({to:'Triceratops'}),/When Triceratops lands a critical hit, it and its Bloodlust partner/);
assert.match(synergies[3].describe(),/When an animal with Shadow lands a critical hit/);
// A second Bloodlust partner can take over after the first one falls.
{
  const pack = new Duel([[{id:2,mods:[6]},{id:1,mods:[9]},{id:6,mods:[9]}],[{id:0,mods:[2]}]],5,37).sides[0];
  const [trigger,first] = pack.heroes;
  trigger.hp = 10;
  pack.frenzy(trigger);
  first.hp = 0;
  pack.t = 3;
  pack.frenzy(trigger);
  pack.t = 6;
  pack.frenzy(trigger);
  assert.equal(pack.linkStats[3].uses,3);
  assert.deepEqual(pack.linkStats[3].pairs.map(p=>[p.from,p.to]),[[1,0],[2,0]]);
}

// Exercise the actual attack roll on both sides of each threshold. Use a wolf's
// first attack against a mammoth so no innate damage modifiers affect the check.
function strike(copies, time, roll, legacy=false) {
  const duel = new Duel([[{id:0,mods:Array(copies).fill(6)}],[{id:4,mods:[]}]], 6, 7209, undefined, true, legacy);
  const [pack, rival] = duel.sides;
  const wolf = pack.heroes[0], target = rival.heroes[0];
  pack.t = time;
  pack.roll = () => roll;
  pack.attack(wolf, target);
  const crit = pack.log.members[0].crits;
  assert.equal(target.max-target.hp, wolf.atk*(crit ? 3 : 1));
  assert.equal(pack.log.members[0].damage.Shadow ?? 0, crit ? 2*wolf.atk : 0);
  return crit;
}
for (const [copies, start, cap, capSecond] of [[1,10,50,20],[2,16,60,22],[3,22,70,24]]) {
  assert(shadowText(copies).includes(start+"%") && shadowText(copies).includes(cap+"%"));
  for (const t of [0, 0.999, 1, 7.2, capSecond-1/30, capSecond, 45]) {
    const expected = Math.min(cap, start+2*Math.floor(t));
    assert.equal(shadowPercent(copies, t), expected);
    assert.equal(strike(copies,t,expected/100-.000001), 1);
    assert.equal(strike(copies,t,expected/100), 0);
  }
}
assert.equal(strike(0,45,0), 0);
assert.equal(strike(1,0,.17,true), 1);
assert.equal(strike(1,30,.23,true), 0);
assert.equal(strike(1,0,.17), 0);
assert.equal(strike(1,30,.23), 1);

// Each web can reach the next victim even if the third is outside primary range.
{
  const volley=(mods,webDuration,oldPurity=false)=>{
    const teams=[[{id:3,mods}],[{id:4,mods:[]},{id:2,mods:[18]},{id:7,mods:[]}]];
    const [p,q]=new Duel(teams,7,42,undefined,true,false,false,false,webDuration,false,oldPurity).sides;
    q.heroes.forEach((h,i)=>{h.x=500+i*260;h.y=360});
    const spider=p.heroes[0];
    p.attack(spider,q.heroes[0]);
    return {p,spider,targets:q.heroes};
  };
  const {p,spider,targets}=volley([]);
  assert.deepEqual(targets.map(u=>u.slow),[.3,.15,.075]);
  targets.forEach((u,i)=>assert(Math.abs((u.max-u.hp)-spider.atk*[1,.45,.25][i])<1e-8));
  targets[2].slow=.9;
  p.attack(spider,targets[0]);
  assert.equal(targets[2].slow,.9);
  assert.equal(targets[1].slow,0);
  const ice=volley([1,2]).targets;
  assert.deepEqual(ice.map(u=>u.slow),[1.4,.15,.075]);
  assert.deepEqual(ice.map(u=>u.frozen),[0,.6,.6]);
  assert.deepEqual(volley([],.7,true).targets.map(u=>u.slow),[.7,.315,.7]);
  assert.deepEqual(volley([1,2],.3,true).targets.map(u=>u.frozen),[0,.27,.6]);
  const spirits=volley([11]);
  spirits.targets.forEach(u=>u.slow=0);
  spirits.p.attack(spirits.p.allies.find(u=>u.mini),spirits.targets[0]);
  assert.deepEqual(spirits.targets.map(u=>u.slow),[0,0,0]);
}

// A web picks the nearest visible victim at each hop, keeps 3x crits and stops at a gap.
{
  const teams=[[{id:3,mods:[25]}],[{id:4,mods:[]},{id:1,mods:[]},{id:2,mods:[]}]];
  const path=[];
  const [p,q]=new Duel(teams,11,4,(k,a,b,c,crit,hop=0)=>{if(k==='web')path.push([a.id,b.id,hop])}).sides;
  const [spider]=p.heroes,[front,raptor,near]=q.heroes;
  const far=q.spawn({...near,id:5,owner:2,hp:200,ally:true});
  for(const [j,h] of [front,raptor,near,far].entries()){h.x=[300,310,490,590][j];h.y=400}
  spider.landed=2;
  p.attack(spider,front);
  assert.deepEqual(path,[[3,4,0],[4,2,1],[2,5,2]]);
  for(const [h,scale] of [[front,1],[near,.45],[far,.25],[raptor,0]])
    assert(Math.abs(h.max-h.hp-3*spider.atk*scale)<1e-7);
  assert.equal(raptor.slow,0);
  path.length=0;near.x=561;far.x=850;
  p.attack(spider,front);
  assert.deepEqual(path,[[3,4,0]]);
  q.attack(raptor,spider);
  assert(!raptor.stealth);
  p.attack(spider,front);
  assert.equal(raptor.slow,.15);
  assert.equal(path.at(-1)[1],2);
}
// Old replays allowed Overflow and other splash through stealth. Both rules
// still skip hidden animals when selecting direct hits, bounces and chains.
for(const id of [3,6])for(const legacy of [false,true]){
  const teams=[[{id,mods:[1,2,8,15,25,26]}],[{id:4,mods:[]},{id:1,mods:[]}]];
  const [p,q]=new Duel(teams,11,7,undefined,true,false,false,false,.3,false,false,false,false,false,false,false,false,false,legacy).sides;
  const [a]=p.heroes,[front,hidden]=q.heroes;
  hidden.x=front.x;hidden.y=front.y;
  p.attack(a,hidden);
  assert.equal(a.hits,0);
  a.hits=2;
  p.attack(a,front);
  assert.equal(hidden.hp,hidden.max);assert.equal(hidden.frozen+hidden.slow,0);
  a.landed=2;
  p.attack(a,front);
  assert(hidden.stealth);
  assert.equal(hidden.hp<hidden.max,legacy);
  const hp=hidden.hp;
  p.blast(a,front,60,5,'#fff');
  assert.equal(hidden.hp,legacy?hp-5:hp);
  p.hurt(a,front,1e4);
  assert(!hidden.stealth);
  assert.equal(p.hurt(a,hidden,5),5);
}
// Damage immunity protects HP and shields without triggering damage reactions.
// A hidden animal can take damage again as soon as it makes its opening attack.
for(const detailed of [true,false])for(const [id,mods] of [[1,[]],[10,[]],[0,[ambushId]]]){
  const teams=[[{id:3,mods:[0,2,12,bloodWaterId]}],[{id:4,mods:[]},{id:2,mods:[]},{id,mods}]];
  const stars=[];
  const [p,q]=new Duel(teams,11,7,(k,u)=>{if(k==='star')stars.push(u)},detailed).sides;
  const [frog]=p.heroes,[front,other,hidden]=q.heroes;
  for(const u of q.heroes){u.x=650;u.y=400}
  hidden.shield=4;
  p.attack(frog,front);
  assert.deepEqual(stars,[front,other]);
  assert(hidden.stealth&&hidden.hp===hidden.max);
  assert.equal(hidden.shield,4);
  for(const source of ['Poison','Last Gift','Shatter','Burning Ground','Stomp','Thorns']){
    assert.equal(p.hurt(frog,hidden,hidden.max*.75,null,false,true,0,false,source),0);
  }
  assert.equal(p.reactions.length,0);
  assert.equal(q.stats[2].shielded,0);
  assert.equal(q.stats[2].poisonTaken,0);
  if(detailed){
    assert.equal(q.log.members[2].taken,0);
    for(const effect of ['Fire','Starburst','Plasma'])assert.equal(p.log.members[0].hits[effect],2);
  }
  q.attack(hidden,frog);
  assert(!hidden.stealth);
  p.attack(frog,front);
  assert(stars.includes(hidden)&&hidden.hp<hidden.max);
  assert.equal(hidden.shield,0);
}
// A real heal refreshes the three-second window without stacking. Old replays retain +70%.
for(const old of [false,true]){
  const teams=[[{id:3,mods:[30]}],[{id:4,mods:[]},{id:1,mods:[]}]];
  const [p,q]=new Duel(teams,11,5,undefined,true,false,false,false,.3,false,false,false,false,false,old).sides;
  const [a]=p.heroes,[front,raptor]=q.heroes;
  p.heal(a,a,3,'Nature');
  assert.equal(a.atk,a.initialAtk);
  a.hp-=30;
  for(const t of [1,3]){
    p.t=t;p.heal(a,a,5,'Nature');
    assert.equal(a.adrenalineUntil,t+3);
    assert(Math.abs(a.atk-(old?1.7:1.5)*a.initialAtk)<1e-7);
  }
  p.t=6;p.step(a);
  assert.equal(a.atk,a.initialAtk);
  p.attack(a,front);
  assert.equal(raptor.slow,old?.3:0);
}

// All nine sprite types keep basic hits only, including on third/fourth hit triggers.
for(let id=0;id<9;id++){
  const [p,q]=new Duel([[{id,mods:[11,1,2,7,25]}],[{id:4,mods:[]},{id:0,mods:[]}]],6,123).sides;
  const [hero]=p.heroes, spirits=p.allies.filter(a=>a.mini);
  const [front,other]=q.heroes;
  front.hp=front.max*.4;
  assert.equal(spirits.length,4);
  assert.equal(p.heroes.length,1);
  assert.equal(p.stats[0].summons,4);
  assert.equal(p.log.members[0].uses['Spirit Pack'],4);
  for(const u of spirits){
    assert.equal(u.owner,0);
    assert.equal(u.id,id);
    assert.equal(u.max,hero.max*.25);
    assert.equal(u.atk,hero.atk*.05);
    assert(u.shield>0);
    assert(!u.m.some(Boolean));
    assert(!u.active.length);
    u.hp-=4;
    p.heal(hero,u,2);
    assert.equal(u.hp,u.max-2);
  }
  const a=spirits[0],prior=front.hp;
  for(let n=0;n<4;n++)p.attack(a,front);
  assert(Math.abs(prior-front.hp-4*a.atk)<1e-8);
  assert(Math.abs(p.log.members[0].damage['Spirit Pack']-4*a.atk)<1e-8);
  assert.equal(a.hp,a.max-2);
  assert.equal(other.hp,other.max);
  assert.equal(front.frozen+front.slow,0);
  assert(!p.rally);
  a.shield=0;
  q.roll=()=>0;
  const beforeStrike=front.hp;
  q.attack(front,a);
  assert(a.hp<a.max-2);
  assert.equal(front.hp,beforeStrike);
}

// A ready strike can recover only last tick's ally nudge, never reach a retreating foe.
for(const rule of ['current','retreat','swap','stun','legacy']){
  const teams=[[{id:0,mods:[]},{id:4,mods:[]}],[{id:0,mods:[]},{id:0,mods:[]}]];
  const [p,q]=new Duel(teams,11,5,undefined,true,false,false,false,.3,false,false,false,false,false,false,false,rule==='legacy').sides;
  const [a,ally]=p.heroes,[b,second]=q.heroes;
  Object.assign(a,{x:500,y:420,cool:1.5*dt});
  Object.assign(ally,{x:510,y:420});
  const reach=a.range+b.size*.24/1.23;
  Object.assign(b,{x:500+reach-.5,y:420});
  Object.assign(second,{x:b.x+20,y:420});
  p.t=dt;p.step(a);
  assert(b.x-a.x>reach);
  if(rule==='retreat')b.x+=3;
  if(rule==='swap')second.x=b.x-.1;
  if(rule==='stun'){a.frozen=1.5*dt;p.t+=dt;p.step(a)}
  p.t+=dt;p.step(a);
  assert.equal(a.landed,rule==='current'?1:0,rule);
  assert.equal(a.range,65);
}
// The extra max HP is applied once, before shields and spirits. Size in combat is unchanged.
{
  const team=[{id:4,mods:[7,11,gigantismId]}];
  const [p,q]=new Duel([team,[{id:4,mods:[7,11,31]}]],6,42).sides;
  const giant=p.heroes[0],normal=q.heroes[0];
  assert.equal(giant.max,Math.round(normal.max*1.4));
  assert.equal(giant.hp,giant.max);
  assert.equal(giant.shield,giant.max*.12);
  assert.equal(giant.range,normal.range);
  assert.equal(giant.size,normal.size);
  assert(p.allies.filter(u=>u.mini).every(u=>u.max===giant.max*.25&&!u.m[gigantismId]));
  assert.equal(themeOf(gigantismId),3);
  assert.equal(inTheme(3).length,4);
  const plan={format:'four',theme:3,first:[22,25,28,gigantismId],second:[23,26,29,32]};
  assert(rareHand(plan,[],6).includes(gigantismId));
  assert(!rareHand({...plan,format:'open'},team,11).includes(gigantismId));
  const picks=[[4,11],[1,7],[0,thickHideId],[1,10],[3,0],[0,gigantismId],[0,1],[2,10],[0,2],[1,8],[0,32],[0,9],[2,8],[1,9],[0,12]];
  for(const format of ['four','fixed','open','lottery']){
    const rows=picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:{...plan,format}}));
    const parsed=parseGhost(ghostCode(rows));
    assert.deepEqual([...parsed],picks);
    assert.deepEqual(parsed.plan,rows[0].rarePlan);
  }
}
// Predator is always available in an open draft, including packs without summons.
{
  assert.equal(rareIds.length,24);
  for(let i=0;i<6;i++)assert.equal(inTheme(i).length,4);
  const plan=makeMatch('local').plan,team=[{id:0,mods:[]}];
  assert.deepEqual(inTheme(5),[ambushId,smokeBombId,distractedId,bloodWaterId]);
  for(const k of inTheme(5)){
    assert(rareHand(plan,team,6).includes(k));
    assert(!rareHand(plan,[{id:0,mods:[k]}],11).includes(k));
    const second=k===ambushId?smokeBombId:ambushId;
    const picks=[[4,11],[1,7],[0,thickHideId],[1,10],[3,0],[1,k],[0,1],[2,10],[0,2],[1,8],[0,second],[0,9],[2,8],[1,9],[0,12]];
    const code=ghostCode(picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:plan})));
    assert.deepEqual([...parseGhost(code)],picks);
  }
}
for(const detailed of [true,false]){
  // Any teammate can wound a rival. A free attack uses the ordinary hit rules
  // but leaves the attack timer untouched, even when the animal has to dash.
  const duel=new Duel([[{id:1,mods:[bloodWaterId,11]},{id:0,mods:[]}],
    [{id:4,mods:[11,14]},{id:4,mods:[]},{id:4,mods:[]}]],11,42,undefined,detailed);
  const [p,q]=duel.sides,[hunter,ally]=p.heroes,[target,next,last]=q.heroes;
  const name=cards[bloodWaterId][0];
  assert(p.allies.filter(u=>u.mini).every(u=>!u.m[bloodWaterId]));
  const spiderling=q.spawn({...target,hp:50,spawned:true,id:3});
  const twin=q.spawn({...target,hp:50,ghost:true});
  const summons=[...q.allies.filter(u=>u.mini),spiderling,twin];
  assert.equal(summons.length,6);
  for(const copy of summons)p.hurt(ally,copy,copy.hp*.6);
  hunter.cool=.73;
  p.hurt(ally,target,target.max*.5);
  duel.resolveReactions();
  assert.equal(hunter.landed,0);
  p.hurt(ally,target,1);
  const before=target.hp;
  duel.resolveReactions();
  assert.equal(hunter.cool,.73);
  assert.equal(hunter.landed,1);
  assert.equal(before-target.hp,2*hunter.atk); // Finisher
  assert(!hunter.stealth);
  assert(Math.abs(Math.hypot(hunter.x-target.x,hunter.y-target.y)-(hunter.range+target.size*.24/1.23))<.02);
  if(detailed){
    const row=p.log.members[0];
    assert.equal(row.uses[name],1);
    assert.equal(row.damage[name],hunter.atk);
    assert.equal(row.damage.Finisher,hunter.atk);
    assert.equal(row.damage['Basic attack'],0);
  }
  p.hurt(ally,target,target.hp);
  assert(target.revived);
  target.hp=target.max;
  p.hurt(ally,target,target.max*.6);
  duel.resolveReactions();
  assert.equal(hunter.landed,1);
  next.x=hunter.x+5;next.y=hunter.y;
  const x=hunter.x;
  p.hurt(ally,next,next.hp*.6);
  p.hurt(ally,last,last.hp);
  duel.resolveReactions();
  assert.equal(hunter.landed,2);
  assert.equal(hunter.x,x);
}
for(const detailed of [true,false]){
  // Reflection wounds the other hunter during the free hit. Both get exactly one.
  const duel=new Duel([[{id:0,mods:[bloodWaterId]}],[{id:0,mods:[bloodWaterId,13]}]],11,3,undefined,detailed);
  const [p,q]=duel.sides,a=p.heroes[0],b=q.heroes[0];
  a.hp=a.max*.5+1;
  p.hurt(a,b,b.max*.5+1);
  duel.resolveReactions();
  assert.equal(a.landed,1);
  assert.equal(b.landed,1);
  assert.equal(duel.reactions.length,0);
}
for(const detailed of [true,false]){
  // A miss reveals the attacker but leaves all three Ambush hits available.
  const [p,q]=new Duel([[{id:0,mods:[ambushId,smokeBombId]},{id:1,mods:[]},{id:4,mods:[]}],
    [{id:6,mods:[]},{id:4,mods:[]}]],11,3,undefined,detailed).sides;
  const [owner,raptor]=p.heroes,[bird,tank]=q.heroes;
  assert(owner.stealth&&raptor.stealth);
  p.roll=()=>0;
  p.attack(owner,bird);
  assert(!owner.stealth);
  assert.equal(owner.landed,0);
  p.roll=()=>.99;
  for(let j=0;j<4;j++){
    tank.frozen=0;
    const before=tank.hp;
    p.attack(owner,tank);
    assert(Math.abs(before-tank.hp-owner.atk*(j<3?1.5:1))<1e-7);
    assert.equal(tank.frozen,j===0?1:0);
  }
  Object.assign(owner,{woundUntil:3,woundBy:0,poison:[{}],chills:[3],slow:1,frozen:1,control:'Bound'});
  q.hurt(tank,owner,owner.max*.5);
  assert(Math.abs(owner.hp-owner.max*.75)<1e-7);
  assert(!owner.stealth&&!owner.woundUntil&&!owner.slow&&!owner.frozen&&!owner.control);
  assert.equal(owner.poison.length+owner.chills.length,0);
  owner.slow=1;
  q.hurt(tank,owner,owner.max*.2);
  assert(Math.abs(owner.hp-owner.max*.55)<1e-7);
  assert.equal(owner.slow,1);
  if(detailed){
    const row=p.log.members[0];
    assert.equal(row.uses.Ambush,3);
    assert.equal(row.uses['Smoke Bomb'],1);
    assert(Math.abs(row.damage.Ambush-1.5*owner.atk)<1e-7);
  }
}
{
  // If the only visible pack member falls, both hidden allies become targetable.
  const [p,q]=new Duel([[{id:0,mods:[ambushId]},{id:1,mods:[]},{id:4,mods:[smokeBombId]}],[{id:0,mods:[]}]],11,3).sides;
  q.hurt(q.heroes[0],p.heroes[2],9999);
  assert.equal(p.heroes[2].hp,0);
  assert(p.heroes.every(h=>!h.stealth));
  const [r,s]=new Duel([[{id:1,mods:[ambushId,smokeBombId]},{id:4,mods:[]}],[{id:0,mods:[]}]],11,3).sides;
  const a=r.heroes[0],b=s.heroes[0];
  assert(a.stealth);
  r.attack(a,b);
  s.hurt(b,a,.55*a.max);
  assert(a.smokeUsed&&!a.stealth);
}
{
  // Distracted follows actual target changes. A fallen ally cannot keep the bonus active.
  const [p,q]=new Duel([[{id:0,mods:[distractedId]},{id:4,mods:[]}],[{id:0,mods:[]}]],6,3).sides;
  const [actor,partner]=p.heroes,[foe]=q.heroes;
  assert.equal(p.hurt(actor,foe,10),10);
  q.attack(foe,partner);
  assert.equal(p.hurt(actor,foe,10),16);
  q.attack(foe,actor);
  assert.equal(p.hurt(actor,foe,10),10);
  q.attack(foe,partner);
  q.hurt(foe,partner,9999);
  assert.equal(p.hurt(actor,foe,10),10);
  assert.equal(p.log.members[0].damage.Distracted,6);
  assert.equal(p.log.members[0].damage['Basic attack'],40);
}

// Old battle records retain 85/15/40. New battles use 70/25/60.
for(const legacy of [false,true]){
  const teams=[[{id:0,mods:[27,smokeBombId,distractedId]},{id:4,mods:[]}],[{id:0,mods:[]}]];
  const [p,q]=new Duel(teams,11,3,undefined,true,false,false,false,.3,false,false,false,false,false,false,legacy).sides;
  const [actor,partner]=p.heroes,foe=q.heroes[0];
  actor.cool=1;actor.rushUntil=3;p.step(actor);
  assert(Math.abs(actor.cool-(1-dt*(legacy?1.85:1.70)))<1e-9);
  q.hurt(foe,actor,actor.max*.5);
  assert(Math.abs(actor.hp-actor.max*(legacy?.65:.75))<1e-7);
  q.attack(foe,partner);
  assert.equal(p.hurt(actor,foe,10),legacy?14:16);
}

// A summoner enables Hive Mind on any teammate. Only living summons boost its owner's clock.
{
  const team=[{id:4,mods:[11]},{id:1,mods:[10]},{id:3,mods:[3,4]}];
  const plan=makeMatch('local').plan,options=rareHand(plan,team,6);
  assert.equal(actions({team,options}).filter(t=>t[1]===hiveMindId).length,3);
  assert(!rareHand(plan,[team[1]],6).includes(hiveMindId));
  assert.throws(()=>addAction([team[1]],6,[0,hiveMindId]));
  addAction(team,6,[1,hiveMindId]);
  assert(!rareHand(plan,team,11).includes(hiveMindId));
  assert.throws(()=>addAction(team,11,[0,hiveMindId]));
  const [p,q]=new Duel([team,[{id:4,mods:[11]}]],6,7).sides;
  const [owner,recipient,spider]=p.heroes;
  const check=(h,rate)=>{
    h.cool=1;p.step(h);
    assert(Math.abs(h.cool-(1-dt*rate))<1e-7)
  };
  check(owner,1);check(recipient,1.48);
  for(let j=0;j<2;j++){spider.hits=2;p.attack(spider,q.heroes[0])}
  assert.equal(p.allies.filter(u=>u.spawned).length,2);
  check(recipient,1.60);
  for(const u of p.allies)if(u.mini)u.hp=0;
  check(recipient,1.24);
  for(const u of p.allies)if(u.spawned)u.hp=0;
  assert.equal(hiveMindBonus(p.allies),0);
  check(recipient,1);
  const picks=[[4,11],[1,7],[0,thickHideId],[1,10],[3,0],[1,hiveMindId],[0,1],[2,10],[0,2],[1,8],[0,lastGiftId],[0,9],[2,8],[1,9],[0,12]];
  assert.deepEqual([...parseGhost(ghostCode(picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:plan}))))],picks);
}
// Check both versions so archived fights continue to replay with the rules that scored them.
for(const legacy of [false,true]){
  const teams=[[{id:0,mods:[22,31]},{id:1,mods:[14]},{id:4,mods:[]}],[{id:2,mods:[32]}]];
  const [p,q]=new Duel(teams,11,5,undefined,true,false,false,false,.3,false,false,false,legacy).sides;
  const [wolf,raptor,mammoth]=p.heroes,foe=q.heroes[0],base=wolf.atk;
  wolf.hp=wolf.max*.5;wolf.cool=1;p.step(wolf);
  assert(Math.abs(wolf.cool-(1-dt*(legacy?1.25:1.375)))<1e-7);
  foe.hp=.60*foe.max;
  assert.equal(q.hurt(foe,wolf,5),5);
  foe.hp=.55*foe.max;
  assert.equal(q.hurt(foe,wolf,5),legacy?5:9);
  p.attack(raptor,foe); // Reveal before testing Phoenix and Cannibalize.
  q.hurt(foe,raptor,1000);
  assert(raptor.revived);
  assert.equal(wolf.atk,base);
  q.hurt(foe,mammoth,1000);
  assert(Math.abs(wolf.atk-1.6*base)<1e-7);
  q.hurt(foe,raptor,1000);
  assert(Math.abs(wolf.atk-(legacy?2.2:2.8)*base)<1e-7);
}
// Inheritance uses starting ATK and advances a portion only once, even across a revive.
{
  const close=(n,expected)=>assert(Math.abs(n-expected)<1e-7,n+' vs '+expected);
  for(const legacy of [false,true])for(const count of [1,3,5,7,9]){
    const mods=[24,9,14,3,10,1,9,10,8].slice(0,count);
    const teams=[[{id:0,mods},{id:1,mods:[11]},{id:2,mods:[]}],[{id:4,mods:[]}]];
    const [p,q]=new Duel(teams,11,42,undefined,true,false,false,false,.3,false,false,false,false,legacy).sides;
    const [owner,b,c]=p.heroes,foe=q.heroes[0],mini=p.allies.find(h=>h.mini),atk=owner.initialAtk;
    const early=count>=5&&!legacy?.3:0;
    owner.bonusAtk=17;p.refreshPower(owner);
    q.hurt(foe,owner,owner.max*.5-1);
    close(b.bonusAtk,0);
    q.hurt(foe,owner,1);
    close(b.atk,b.initialAtk+early*atk);close(c.bonusAtk,early*atk);
    p.heal(owner,owner,owner.max,'Test heal');
    q.hurt(foe,owner,owner.max*.6);
    close(b.bonusAtk,early*atk);
    q.hurt(foe,c,10000);
    q.hurt(foe,owner,10000);
    if(mods.includes(14)){
      assert(owner.revived);close(b.bonusAtk,early*atk);
      q.hurt(foe,owner,10000);
    }
    close(b.atk,b.initialAtk+.7*atk);close(c.bonusAtk,early*atk);close(mini.bonusAtk,0);
  }
  const [p,q]=new Duel([[{id:1,mods:[]},{id:0,mods:[24,3,9,8,10]}],[{id:4,mods:[]}]],11,2).sides;
  q.hurt(q.heroes[0],p.heroes[1],10000);
  close(p.heroes[0].bonusAtk,.7*p.heroes[1].initialAtk);
}
// Return unused shares once, after Wound. Dead allies and shield conversion give no refund.
for(const legacy of [false,true]){
  const close=(n,expected)=>assert(Math.abs(n-expected)<1e-7,n+' vs '+expected);
  const setup=(mods=[])=>{
    const teams=[[{id:4,mods:[29]},{id:0,mods},{id:1,mods:[]}],[{id:2,mods:[17]}]];
    return new Duel(teams,11,2,undefined,true,false,false,false,.3,false,false,false,false,legacy).sides[0];
  };
  {
    const p=setup(),[a,b,c]=p.heroes;
    a.hp-=100;b.hp-=10;
    p.heal(a,a,20,'Test heal');
    close(a.hp,a.max-80+(legacy?0:25));close(b.hp,b.max);close(c.hp,c.max);
    close(p.log.members[0].heal['Contagious Recovery'],legacy?10:35);
  }
  {
    const p=setup([28]),[a,b,c]=p.heroes;
    a.hp-=100;c.hp=0;
    p.heal(a,a,20,'Test heal');
    close(a.hp,a.max-80);close(b.shield,30+.2*b.max);close(c.hp,0);
  }
  {
    const p=setup(),[a,b,c]=p.heroes;
    a.hp-=100;b.woundUntil=3;b.woundBy=0;c.hp=0;
    p.heal(a,a,20,'Test heal');
    close(a.hp,a.max-80+(legacy?0:6.75));
  }
  {
    const p=setup(),[a,b,c]=p.heroes;
    b.hp-=60;c.hp-=60;
    p.heal(a,a,20,'Test heal');
    close(b.hp,b.max-30);close(c.hp,c.max-30);close(a.hp,a.max);
  }
}
// The previous tuning only applies when replaying battles saved before the Turtle update.
{
  const close=(n,expected)=>assert(Math.abs(n-expected)<1e-7,n+' vs '+expected);
  const teams=[[{id:0,mods:[]}],[{id:8,mods:[11]},{id:2,mods:[]}]];
  for(const old of [false,true]){
    const reflect=old?.45:.35,guard=old?.12:.10;
    const [p,q]=new Duel(teams,6,123,undefined,true,false,false,false,.3,false,false,old).sides;
    const [turtle,ally]=q.heroes,spirit=q.allies.find(u=>u.mini),attacker=p.heroes[0];
    turtle.shield=3;
    p.attack(attacker,turtle);
    const lost=attacker.atk*(1-guard)-3;
    close(turtle.max-turtle.hp,lost);
    close(attacker.max-attacker.hp,lost*reflect);
    close(q.log.members[0].damage['Shell reflection'],lost*reflect);
    close(q.log.members[0].guard['Pack guard'],attacker.atk*guard);
    // Mini copies receive pack protection and cannot reflect.
    p.attack(attacker,spirit);
    close(spirit.max-spirit.hp,attacker.atk*(1-guard));
    close(attacker.max-attacker.hp,lost*reflect);
    turtle.hp=0;
    close(p.hurt(attacker,ally,10),10*(1-guard));
  }
  assert.match(cards[lastGiftId][1],/25%/);
}

// The heal follows the lowest living hero by percentage. Each landed attack counts once.
{
  const team=[{id:4,mods:[11]},{id:1,mods:[3]},{id:3,mods:[3,4]}];
  const plan=makeMatch('local').plan,options=rareHand(plan,team,6);
  assert.deepEqual(actions({team,options}).filter(a=>a[1]===mendingPawsId),[[0,mendingPawsId],[2,mendingPawsId]]);
  assert.throws(()=>addAction(team,6,[1,mendingPawsId]));
  addAction(team,6,[0,mendingPawsId]);
  assert(!rareHand(plan,team,11).includes(mendingPawsId));
  assert(rareHand(plan,team,11).includes(lastGiftId));
  assert.deepEqual(rareSources(team.slice(0,2))[2],[true,true]);
  const picks=[[4,11],[1,7],[0,thickHideId],[1,10],[3,0],[0,mendingPawsId],[0,1],[2,10],[0,2],[1,8],[1,29],[0,9],[2,8],[1,9],[0,12]];
  assert.deepEqual([...parseGhost(ghostCode(picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:plan}))))],picks);
  const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-7,actual+' vs '+expected);
  for(const k of [28,29,30]){
    const [p,q]=new Duel([[{id:4,mods:[11,mendingPawsId]},{id:1,mods:[k]},{id:2,mods:[11]}],[{id:0,mods:[]}]],11,3).sides;
    const [a,b,c]=p.heroes,spirit=p.allies.find(u=>u.mini),other=p.allies.find(u=>u.mini&&u.owner===2),foe=q.heroes[0];
    a.hp=a.max*.75;b.hp=b.max*.45;c.hp=c.max*.8;
    const atk=b.atk;
    p.attack(other,foe);
    close(b.hp,b.max*.45);
    foe.shield=500;p.attack(spirit,foe);
    close(b.hp,b.max*.47);
    close(p.log.members[0].heal['Mending Paws'],.02*b.max);
    close(b.shield,k===28?.22*b.max:0);
    close(b.atk,k===30?1.5*atk:atk);
    close(a.hp,.75*a.max+(k===29?.03*b.max:0));
    close(c.hp,.80*c.max+(k===29?.03*b.max:0));
    if(k===29)close(p.log.members[1].heal['Contagious Recovery'],.06*b.max);
    b.hp=0;a.hp=a.max*.6;c.hp=c.max*.7;
    p.attack(spirit,foe);close(a.hp,.62*a.max);assert.equal(b.hp,0);
  }
  // Spiderling volleys and Poison do not add extra heals. Evades give none.
  const [p,q]=new Duel([[{id:4,mods:[3,4,mendingPawsId]}],[{id:4,mods:[]},{id:6,mods:[]},{id:2,mods:[]}]],11,11).sides;
  const hero=p.heroes[0];hero.hits=2;p.attack(hero,q.heroes[0]);
  const spider=p.allies.find(u=>u.spawned);
  hero.hp=hero.max*.5;
  p.roll=()=>0;p.attack(spider,q.heroes[1]);close(hero.hp,.5*hero.max);
  p.attack(spider,q.heroes[0]);close(hero.hp,.52*hero.max);
  hero.hp=hero.max;p.attack(spider,q.heroes[0]);
  close(p.log.members[0].waste['Mending Paws'],hero.max*.02);
}

// Only the owner of a Spirit Pack or Plague can take Last Gift, once per pack.
{
  const team=[{id:4,mods:[11]},{id:1,mods:[3]},{id:3,mods:[3,4]}];
  const plan=makeMatch('local').plan;
  assert(isRare(lastGiftId));
  assert(!rareHand(plan,[team[1]],6).includes(lastGiftId));
  const options=rareHand(plan,team,6);
  assert.deepEqual(actions({team,options}).filter(a=>a[1]===lastGiftId),[[0,lastGiftId],[2,lastGiftId]]);
  for(const format of ['four','lottery','fixed']){
    assert(!rareHand(makeMatch('local',4,null,format).plan,team,6).includes(lastGiftId));
  }
  assert.throws(()=>addAction(team,6,[1,lastGiftId]));
  assert.throws(()=>addAction(team,7,[0,lastGiftId]));
  addAction(team,6,[0,lastGiftId]);
  assert(!rareHand(plan,team,11).includes(lastGiftId));
  assert.throws(()=>addAction(team,11,[2,lastGiftId]));
  const picks=[[4,11],[1,7],[0,thickHideId],[1,10],[3,0],[0,lastGiftId],[0,1],[2,10],[0,2],[1,8],[1,27],[0,9],[2,8],[1,9],[0,12]];
  const code=ghostCode(picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:plan})));
  assert.deepEqual([...parseGhost(code)],picks);
}
for(const detailed of [true,false]){
  const [p,q]=new Duel([[{id:4,mods:[11,lastGiftId,32]},{id:0,mods:[11]}],
    [{id:2,mods:[]},{id:1,mods:[]},{id:4,mods:[]}]],11,101,undefined,detailed).sides;
  const [a,b,c]=q.heroes,spirit=p.allies.find(u=>u.mini),other=p.allies.find(u=>u.mini&&u.owner===1);
  for(const u of [a,b,c,spirit,other]){u.x=500;u.y=400}
  b.x+=229;c.x+=231;
  q.attack(b,p.heroes[1]); // The in-range raptor has left stealth.
  // The source may be dead. The spirit's remaining HP, Enrage and Overkill don't scale damage.
  p.heroes[0].hp=0;
  spirit.hp=1;
  q.hurt(a,other,1000);
  assert.equal(a.hp,a.max);
  q.hurt(a,spirit,500);
  q.hurt(a,spirit,500);
  assert.equal(a.max-a.hp,spirit.max*.25);
  assert.equal(b.max-b.hp,spirit.max*.25);
  assert.equal(c.hp,c.max);
  if(detailed){
    assert.equal(p.log.members[0].uses['Last Gift'],1);
    assert.equal(p.log.members[0].damage['Last Gift'],spirit.max*.5);
    assert.equal(p.log.members[0].damage['Spirit Pack'],0);
  }
}
{
  const [p,q]=new Duel([[{id:4,mods:[3,4,lastGiftId]}],[{id:2,mods:[11,lastGiftId]}]],6,1).sides;
  const h=p.heroes[0],enemy=q.heroes[0],spirit=q.allies.find(u=>u.mini);
  h.hits=2;p.attack(h,enemy);
  const spider=p.allies.find(u=>u.spawned);
  assert(spider);
  spider.hp=spirit.hp=1;
  spider.x=spirit.x=h.x;spider.y=spirit.y=h.y;
  q.hurt(enemy,spider,1);
  assert.equal(spirit.hp,0);
  assert.equal(p.log.members[0].uses['Last Gift'],1);
  assert.equal(q.log.members[0].uses['Last Gift'],1);
  assert.equal(p.log.members[0].damage['Last Gift'],1);
  assert.equal(q.log.members[0].damage['Last Gift'],spirit.max*.25);
}

// The ranged reduction applies once per direct shot and separately on secondary volleys.
{
  const team=[{id:4,mods:[]}],hide=thickHideId;
  const canOffer=id=>counterPool({team,scout:[{id,mods:[]}]}).includes(hide);
  assert(!isRare(hide));
  assert.equal(cards[hide][0],'Thick Hide');
  for(let id=0;id<beasts.length;id++)assert.equal(canOffer(id),id===3||id===6);
  addAction(team,3,[0,hide]);
  assert(!canOffer(3));
  assert.throws(()=>addAction(team,4,[0,hide]));
  assert.throws(()=>addAction([{id:4,mods:[]}],6,[0,hide]));
  for(const id of [3,6])for(const detailed of [true,false]){
    const [p,q]=new Duel([[{id,mods:[]}],[...team,{id:0,mods:[hide]},{id:2,mods:[]}]],7,17,undefined,detailed).sides;
    const a=p.heroes[0], [front,second,third]=q.heroes;
    q.heroes.forEach((h,i)=>{h.x=600+i*140;h.y=400});
    const shot=a.atk,extra=shot*(id===3?.45:.50);
    p.attack(a,front);
    assert(Math.abs(front.max-front.hp-shot*.65)<1e-8);
    assert(Math.abs(second.max-second.hp-extra*.65)<1e-8);
    assert(Math.abs(third.max-third.hp-(id===3?shot*.25:extra))<1e-8);
    assert.equal(front.slow,id===3?.3:0);
    if(detailed)assert.equal(q.log.members[0].guard['Thick Hide'],shot*.35);
    for(const source of ['Poison','Lightning','Starburst','Shell reflection']){
      assert.equal(p.hurt(a,front,5,null,false,false,0,false,source),5);
    }
    assert.equal(p.hurt({...a,range:75},front,10),10);
  }
  const plan=makeMatch('local').plan;
  const picks=[[4,11],[1,7],[0,hide],[1,10],[3,0],[1,25],[0,1],[2,10],[0,2],[1,8],[1,27],[0,9],[2,8],[1,9],[0,12]];
  const code=ghostCode(picks.map((pick,i)=>({wave:i+1,picks:[pick],rarePlan:plan})));
  assert.deepEqual([...parseGhost(code)],picks);
}

// The two Plasma blasts share a set of victims for one attack only.
for(const detailed of [true,false])for(const legacy of [false,true]){
  const teams=[
    [{id:3,mods:[0,2]},{id:6,mods:[0,2]}],
    [{id:4,mods:[]},{id:2,mods:[]},{id:7,mods:[]}]
  ];
  const [p,q]=new Duel(teams,7,25,undefined,detailed,false,false,false,.3,false,false,false,false,false,false,false,false,legacy).sides;
  const [frog,bird]=p.heroes,[front,second,third]=q.heroes;
  for(const u of p.heroes)u.atk=100;
  q.heroes.forEach((h,i)=>{h.x=600+i*40;h.y=400;h.hp=h.max=2000});
  const hit=a=>{
    const before=q.heroes.map(h=>h.hp);
    p.attack(a,front);
    return q.heroes.map((h,i)=>before[i]-h.hp);
  };
  assert.deepEqual(hit(frog),legacy?[158,138,118]:[138,118,98]);
  assert.deepEqual(hit(bird),legacy?[158,143,143]:[138,123,123]);
  if(detailed)for(const log of p.log.members){
    assert.equal(log.damage.Plasma,legacy?120:60);
    assert.equal(log.hits.Plasma,legacy?6:3);
    assert.equal(log.uses.Plasma,2);
    assert.equal(log.damage.Lightning,70);
    assert.equal(log.damage.Fire,54);
  }
  // The first blast counts even when a shield fully absorbs it.
  front.shield=138;
  assert.equal(hit(bird)[0],legacy?20:0);
  // A separate arc outside the first blast still deals full splash.
  second.x=715;third.x=830;
  assert.deepEqual(hit(frog),[118,100,80]);
}

// Treat each summon as a different enemy, including when all four have the same owner.
{
  const [p,q]=new Duel([[{id:0,mods:[0,2]}],[{id:4,mods:[11]}]],7,19).sides;
  const a=p.heroes[0];
  for(const u of q.allies){u.x=650;u.y=400}
  p.attack(a,q.heroes[0]);
  assert.equal(p.log.members[0].hits.Plasma,5);
  assert(Math.abs(p.log.members[0].damage.Plasma-a.atk)<1e-8);
}

// Two casters, three possible victims. Rotate the primary target so that
// the chains hit one new target and one still on cooldown.
{
  const teams=[
    [{id:6,mods:[1,2]},{id:3,mods:[1,2]}],
    [{id:4,mods:[]},{id:2,mods:[18]},{id:7,mods:[]}]
  ];
  const [p,q]=new Duel(teams,7,25).sides;
  const [bird,spider]=p.heroes, [front,pure,third]=q.heroes;
  p.t=1;
  p.attack(bird,front);
  assert.equal(front.frozen,0);
  assert.equal(pure.frozen,.6);
  assert.equal(third.frozen,.6);
  assert.equal(third.control,'Frozen');
  const damage=third.max-third.hp;
  assert(damage>0);
  // An early second strike still damages the target without extending the freeze.
  third.frozen=.1;
  p.t=1.5;
  p.attack(bird,front);
  assert.equal(third.frozen,.1);
  assert(Math.abs(third.max-third.hp-2*damage)<1e-8);
  pure.frozen=third.frozen=0;
  p.t=2;
  p.attack(spider,pure);
  assert.equal(front.frozen,.6);
  assert.equal(third.frozen,0);
  assert.equal(third.blizzardReadyAt,2.5);
  front.frozen=0;
  p.t=2.5-1/30;
  p.attack(bird,front);
  assert.equal(third.frozen,0);
  assert.equal(pure.frozen,0);
  p.t=2.5;
  p.attack(spider,pure);
  assert.equal(third.frozen,.6);
  assert.equal(front.frozen,0);
  p.t=2.6;
  p.attack(bird,front);
  assert.equal(pure.frozen,0); // Second eligible freeze resisted, cooldown skips did not count.
  assert.equal(pure.blizzardReadyAt,4.1);
  p.t=4.2;
  p.attack(bird,front);
  assert.equal(pure.frozen,.6);
  // Pre-update replays still use the original repeat-freeze rule.
  const [old,foes]=new Duel(teams,7,25,undefined,true,false,false,true).sides;
  old.attack(old.heroes[0],foes.heroes[0]);
  foes.heroes[2].frozen=0;
  old.t=.7;
  old.attack(old.heroes[1],foes.heroes[0]);
  assert.equal(foes.heroes[2].frozen,.6);
}

// Shed Skin alternates for each effect across attackers, without skipping hit damage.
{
  assert.equal(cards[18][0],'Shed Skin');
  const t=[{id:4,mods:[18]},{id:2,mods:[18]}];
  assert(counterPool({team:[{id:0,mods:[]}],scout:[{id:2,mods:[17]}]}).includes(18));
  const teams=[[{id:0,mods:[1,3,17]},{id:1,mods:[3]},{id:5,mods:[2]}],t];
  const [p,q]=new Duel(teams,7,15).sides;
  const [wolf,raptor,boa]=p.heroes,[target,other]=q.heroes;
  p.attack(wolf,target);
  assert.equal(target.poison.length,1);
  assert.equal(target.woundUntil,3);
  assert.equal(target.slow,1.4);
  assert(target.chills[0]>0);
  p.attack(raptor,target);
  assert.equal(target.poison.length,0);
  assert.equal(target.slow,1.4);
  assert.equal(target.woundUntil,3);
  p.attack(wolf,target);
  assert.equal(target.poison.length,1);
  assert.equal(target.woundUntil,0);
  assert.equal(target.slow,0);
  assert(!target.chills[0]);
  assert.equal(q.stats[0].resisted,3);
  assert.equal(q.log.members[0].uses['Shed Skin'],3);
  assert.equal(p.stats[0].resisted,0);
  p.attack(wolf,other);
  assert.equal(other.slow,1.4);
  assert.equal(other.poison.length,1);
  assert.equal(other.woundUntil,3);
  assert.equal(q.stats[1].resisted,0);
  p.attack(wolf,target);
  assert.equal(target.poison.length,0);
  assert.equal(target.slow,1.4);
  assert.equal(target.woundUntil,3);
  const old=new Duel(teams,7,15,undefined,true,false,false,false,.3,false,true);
  const [pack,def]=old.sides;
  pack.attack(pack.heroes[0],def.heroes[0]);
  pack.attack(pack.heroes[0],def.heroes[0]);
  assert.equal(def.heroes[0].poison.length,2);
  assert.equal(pack.hurt(pack.heroes[0],def.heroes[0],100,null,false,false,0,false,'Poison'),45);
  assert.equal(def.log.members[0].guard.Purity,100*.55);
}
{
  const [p,q]=new Duel([[{id:5,mods:[]},{id:4,mods:[]}],[{id:4,mods:[18]}]],5,6).sides;
  const [boa,mammoth]=p.heroes,[target]=q.heroes;
  target.hp=target.max=1000;
  mammoth.x=target.x;
  mammoth.y=target.y;
  const third=(a)=>{a.hits=2;p.attack(a,target)};
  third(boa);
  assert.equal(target.control,'Bound');
  target.frozen=0;
  third(mammoth);
  assert.equal(target.control,'Stunned');
  const hp=target.hp;
  third(boa);
  assert.equal(target.control,'Stunned');
  assert.equal(target.frozen,.6);
  assert(Math.abs(hp-target.hp-boa.atk*2.4)<1e-6);
  target.frozen=-.1;
  p.blast(mammoth,target,100,1,'orange',0);
  third(mammoth);
  assert(target.frozen<=0);
  assert.equal(q.stats[0].resisted,2);
}
// Glacier applies its slow to the attacker. Attribute the cleanse to that side.
{
  const [p,q]=new Duel([[{id:0,mods:[18]}],[{id:4,mods:[1,5]}]],5,123).sides;
  p.attack(p.heroes[0],q.heroes[0]);
  assert.equal(p.heroes[0].slow,1.5);
  p.attack(p.heroes[0],q.heroes[0]);
  assert.equal(p.heroes[0].slow,0);
  assert.equal(p.stats[0].resisted,1);
  assert.equal(q.stats[0].resisted,0);
}

for (let game = 0; game < 20; game++) {
  assert(validCode(newCode()));
  const a = "first", b = "second";
  let room = newRoom(a);
  assert.equal(view(room, a).joined, false);
  assert.throws(() => view(room,b), RoomError);
  assert(change(room, b, {op:"join"}));
  assert.throws(() => change(room,"stranger",{op:"join"}), RoomError);
  assert.throws(() => change(room,"stranger",{op:"roll"}), RoomError);
  for(let day=1; day<=15; day++){
    const command=(key,op,choice)=>{
      const {phase,tokens}=view(room,key).match.players[key===a?0:1];
      return {op,day,choice,series:1,phase,tokens}
    };
    const call=(...args)=>change(room,args[0],command(...args));
    const first=(day+game)%2, keys=first?[b,a]:[a,b];
    if(day===1){
      const req=command(a,"roll");
      assert(change(room,a,req));
      assert.equal(change(room,a,req),false);
      assert(call(a,"roll"));
      assert(!call(a,"roll"));
      assert.throws(()=>call(a,'pick',[0,99]),RoomError);
    }
    let idx=first;
    for(const seat of keys){
      const hand=()=>view(room,seat).match.players[idx];
      assert.equal(hand().tokens,(idx===0?0:day===1?2:1)+Math.floor((day-1)/2));
      if(isRecruitDay(day)){
        const options=hand().options;
        assert.equal(new Set(options.map(o=>o.id)).size,3);
        assert(options.every(o=>o.mod===undefined&&!hand().team.some(h=>o.id===h.id)));
        const id=options[game%3].id;
        const staleRoll=command(seat,'roll');
        assert.throws(()=>call(seat,'species',99),RoomError);
        assert.throws(()=>call(seat,'pick',[id,1]),RoomError);
        assert(call(seat,'species',id));
        assert(!change(room,seat,staleRoll));
        assert.throws(()=>call(seat,'species',id),RoomError);
        const other=view(room,seat===a?b:a);
        assert.equal(other.match.players[idx].pendingSpecies,undefined);
        assert.equal(other.picked[idx],false);
        assert.equal(hand().phase,'starterAbility');
        const before=hand().options;
        if(day===1&&idx===1){
          assert(call(seat,'roll'));
          assert(hand().options.every(k=>!before.includes(k)));
        }
        room=JSON.parse(JSON.stringify(room));
        assert.equal(hand().pendingSpecies,id);
        assert.equal(new Set(hand().options).size,3);
        assert.throws(()=>call(seat,'pick',[(id+1)%9,hand().options[0]]),RoomError);
      }
      if(rareDay(day)){
        assert.equal(hand().rareFormat,'open');
        const team=hand().team;
        const eligible=team.some(h=>h.mods.includes(11)||h.mods.includes(3)&&h.mods.includes(4));
        for(const id of [lastGiftId,mendingPawsId,hiveMindId]){
          assert.equal(hand().options.includes(id),eligible&&!team.some(h=>h.mods.includes(id)));
        }
        assert.equal(hand().options.length,(day===6?20:19)+(eligible?4:0));
        assert(!call(seat,'roll'));
      }
      const options=actions(view(room,seat).match.players[idx]);
      const selection=options[(day+game+idx)%options.length];
      assert(call(seat,"pick",selection));
      assert(!call(seat,"pick",selection));
      if(idx===first){
        room=JSON.parse(JSON.stringify(room));
        const waiting=view(room,keys[1]).match;
        assert.equal(waiting.players[first].options,undefined);
        assert.equal(waiting.players[first].tokens,undefined);
        assert.equal(waiting.locked[first],null);
        assert.equal(waiting.seed,null);
        assert.equal(waiting.days.length,day-1);
        assert.equal(waiting.players[first].team.flatMap(h=>h.mods).length,day-1);
      }
      idx=1-idx;
    }
    const state=view(room,a).match;
    assert.equal(state.days.length,day);
    for(const [side,p] of state.players.entries()){
      assert.equal(p.team.flatMap(h=>h.mods).length,day);
      if(day===15)assert.deepEqual([...parseGhost(ghostCode(state.days,side))],state.days.map(row=>row.picks[side]));
    }
    assert.equal(state.days.at(-1).shadowRamp,true);
    assert.equal(state.days.at(-1).blizzardCooldown,1.5);
    assert.equal(state.days.at(-1).webSlow,.3);
    assert.equal(state.days.at(-1).spiritPack,true);
    assert.equal(state.days.at(-1).shedSkin,true);
    assert.equal(state.days.at(-1).turtleRebalanced,true);
    assert.equal(state.days.at(-1).rareRebalanced,true);
    assert.equal(state.days.at(-1).packRareBuffs,true);
    assert.equal(state.days.at(-1).bouncingWebs,true);
    assert.equal(state.days.at(-1).predatorRebalanced,true);
    assert.equal(state.days.at(-1).readyAttacks,true);
    assert.equal(state.days.at(-1).singleHitPlasma,true);
    assert.equal(state.days.at(-1).stealthImmunity,true);
    assert.deepEqual(view(room,b).match.days,state.days);
    const replay=new Duel(state.players.map(p=>p.team),day,state.seed);
    while(!replay.done)replay.tick();
    assert.equal(replay.winner,state.days.at(-1).winner);
    assert.equal(replay.t,state.days.at(-1).time);
    const stale=command(a,"next");
    assert(change(room,a,stale));assert(!change(room,a,stale));
    if (day < 15) {
      assert.equal(view(room,a).match.screen, "pick");
      assert.equal(view(room,a).match.day, day + 1);
      assert.equal(view(room,b).match.screen, "recap");
      assert.equal(view(room,b).match.day, day);
    } else {
      assert.equal(view(room,a).match.screen, "recap");
      assert.deepEqual(view(room,b).ready, [true,false]);
    }
    assert(call(b,"next"));assert(!change(room,a,stale));
    room=JSON.parse(JSON.stringify(room));
  }
  assert.equal(room.series,2);
  assert.equal(room.match.players[0].tokens,2);
  assert.deepEqual(room.match.score,[0,0]);
}
// Alternate who leaves first. Let the early player finish the entire draft
// before their opponent even loads the previous fight from the server.
{
  let room = newRoom("host");
  change(room, "guest", {op:"join"});
  const reload = () => { room = JSON.parse(JSON.stringify(room)); };
  const hand = key => view(room, key).match.players[room.seats.indexOf(key)];
  const send = (key, op, choice) => {
    const {wave:day, phase, tokens} = hand(key);
    return change(room, key, {op, choice, day, phase, tokens, series:1});
  };
  const lock = key => {
    if (hand(key).phase === "recruit") {
      assert(send(key, "species", hand(key).options[0].id));
      reload();
    }
    const choice = actions(hand(key))[0];
    assert(send(key, "pick", choice));
    return choice;
  };
  room.seats.forEach(lock);
  // Rooms persisted by the previous release can have one ready seat.
  for (const reconnect of [false, true]) {
    const previous = structuredClone(room);
    previous.ready[0] = true;
    if (reconnect) {
      assert(change(previous, "host", {op:"join"}));
      assert.equal(view(previous, "host").match.day, 2);
      assert.equal(view(previous, "guest").match.day, 1);
    }
    assert(change(previous, "guest", {op:"next", day:1, series:1}));
    for (const key of previous.seats) assert.equal(view(previous, key).match.day, 2);
    assert.deepEqual(previous.ready, [false, false]);
  }
  for (let day = 1; day < 15; day++) {
    const early = day % 2, late = 1 - early;
    const fast = room.seats[early], slow = room.seats[late];
    const recap = structuredClone(view(room, slow).match);
    assert(send(fast, "next"));
    assert.equal(hand(fast).wave, day + 1);
    assert.equal(hand(slow).wave, day);
    if (day === 1) assert(send(fast, "roll"));
    const pick = lock(fast);
    reload();
    assert.deepEqual(view(room, slow).match, recap);
    assert.equal(view(room, fast).match.seed, null);
    assert.deepEqual(view(room, fast).match.locked[early], pick);
    const {phase,tokens} = room.match.players[late];
    assert(!change(room, slow, {op:"roll", day:day+1, phase, tokens, series:1}));
    assert(!change(room, fast, {op:"next", day, series:1}));
    const draft = structuredClone(room.match);
    assert(send(slow, "next"));
    assert(!send(slow, "next"));
    assert.deepEqual(room.match, draft);
    const waiting = view(room, slow).match;
    assert.equal(waiting.locked[early], null);
    assert.equal(waiting.players[early].options, undefined);
    assert.equal(waiting.players[early].pendingSpecies, undefined);
    assert.equal(waiting.seed, null);
    assert.deepEqual(waiting.players[early].team, recap.players[early].team);
    lock(slow);
    assert.equal(room.match.days.length, day + 1);
    assert.equal(room.match.screen, "recap");
    assert.deepEqual(room.match.days.at(-1).picks[early], pick);
  }
  assert(send("guest", "next"));
  assert(!change(room, "guest", {op:"join"}));
  assert.equal(room.series, 1);
  assert(send("host", "next"));
  assert.equal(room.series, 2);
  console.log("Independent recaps, early lock-in, reconnects, hidden drafts and mutual rematch verified.");
}
// Historic recaps retain the original single twin with the owner's innate.
for(const legacyDraft of [true,false]){
  const [p,q]=new Duel([[{id:3,mods:[11]}],[{id:7,mods:[7]}]],1,8,undefined,true,false,legacyDraft,false,.3,true).sides;
  const [owner,twin]=p.allies;
  assert.equal(p.allies.length,2);
  assert.equal(twin.max,Math.round(owner.max*(legacyDraft?.16:.5)));
  assert.equal(twin.atk,Math.round(owner.atk*.22));
  p.attack(twin,q.heroes[0]);
  assert.equal(q.heroes[0].slow,.3);
}
console.log("300 room duels verified including hidden hands, replays, duplicate actions and rematches.");
