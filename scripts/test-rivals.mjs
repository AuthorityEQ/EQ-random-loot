import assert from "node:assert/strict";
import { actions, Duel } from "../public/rivals-game/engine.js";
import { newRoom, change, view, RoomError, validCode, newCode } from "../lib/rivals/rooms.js";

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
