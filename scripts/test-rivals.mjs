import assert from "node:assert/strict";
import { actions, Duel, shadowPercent, shadowText } from "../public/rivals-game/engine.js";
import { newRoom, change, view, RoomError, validCode, newCode } from "../lib/rivals/rooms.js";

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
    const command=(key,op,choice)=>({op,day,choice,series:1,tokens:view(room,key).match.players[key===a?0:1].tokens});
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
    assert.equal(state.days.at(-1).shadowRamp,true);
    assert.deepEqual(view(room,b).match.days,state.days);
    const replay=new Duel(state.players.map(p=>p.team),day,state.seed);
    while(!replay.done)replay.tick();
    assert.equal(replay.winner,state.days.at(-1).winner);
    assert.equal(replay.t,state.days.at(-1).time);
    const stale=command(a,"next");
    assert(change(room,a,stale));assert(!change(room,a,stale));
    assert(call(b,"next"));assert(!change(room,a,stale));
    room=JSON.parse(JSON.stringify(room));
  }
  assert.equal(room.series,2);
  assert.deepEqual(room.match.score,[0,0]);
}
console.log("300 room duels verified including hidden hands, replays, duplicate actions and rematches.");
