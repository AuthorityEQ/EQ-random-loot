// The URL carries only the invitation code. The private seat key never leaves
// this browser except in the Authorization header on same-origin room requests.
function createRoomClient(){
 const prefix='wildpack.room.',clientUrl='/api/rivals';
 let active=null,offline=null,poll,launch,countdown,busy=false;
 const read=k=>{try{return localStorage.getItem(prefix+k)||''}catch{return ''}};
 const store=(k,v)=>{try{localStorage.setItem(prefix+k,v);return true}catch{return false}};
 const clean=code=>String(code||'').toUpperCase().replace(/[\s-]+/g,'');
 const valid=code=>/^[A-HJ-NP-Z2-9]{8}$/.test(code);
 const pretty=code=>code.slice(0,4)+' '+code.slice(4);
 const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
 const invitation=code=>location.origin+'/rivals?room='+code;
 const seenKey=room=>room.code+'.seen.'+room.series;
 const recent=()=>read('last');
 function suspend(){clearTimeout(poll);clearTimeout(launch);clearInterval(countdown)}
 function leave(){
  if(!active||fight)return;
  suspend();active=null;match=offline;home=true;camp.style.cssText='';render()
 }
 function full(){
  if(document.fullscreenElement)document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(()=>toast('Use your browser’s full screen option.'))
 }
 function decorateLobby(){
  hud.lastElementChild.remove();
  hud.insertAdjacentHTML('beforeend','<div class="row"><button class="pill dark" onclick="trialMenu()">Draft options</button><button class="pill dark" id="ghostLink">Ghost duel</button><button class="pill dark" id="expandGame">Full screen</button></div>');
  $('ghostLink').onclick=ghostMenu;$('expandGame').onclick=full;
  const box=camp.querySelector('.modes');
  $('ghost').remove();
  box.insertAdjacentHTML('afterbegin','<button id="online" class="frame mode">'+face(0,4)+'<span><b>Play a friend</b><small>Online · Private room</small></span><strong>›</strong></button>');
  $('online').onclick=()=>open();
  const last=recent();
  if(valid(last)&&read(last)){
   const note=camp.querySelector('.lobbyNote');
   note.innerHTML='<button id="resumeRoom" class="pill dark">Rejoin room · '+pretty(last)+'</button>';
   $('resumeRoom').onclick=()=>open(last,true)
  }
 }
 function boot(){
  document.addEventListener('fullscreenchange',()=>{
   if($('expandGame'))$('expandGame').textContent=document.fullscreenElement?'Exit full screen':'Full screen'
  });
  let code='';
  try{code=clean(new URL(parent.location.href).searchParams.get('room'))}catch{}
  if(valid(code)){home=true;render();open(code,!!read(code));return}
  const last=recent();
  if(valid(last)&&read(last)&&read('active')===last){home=true;render();open(last,true)}
 }
 function message(text){
  const el=$('roomStatus')||$('onlineStatus');
  if(el&&(!shade.hidden||el.id!=='roomStatus'))el.textContent=text;
  else toast(text)
 }
 function open(code='',resume=false){
  modal('<div class="onlineMenu"><div class="tag">Online · Two players</div><h2>Play a friend</h2>'+
   '<div class="roomOptions"><section>'+face(0,4)+'<h3>Host a room</h3><p>Send an invite link or room code to your friend.</p><button class="play" id="createRoom">Create room</button></section>'+
   '<section>'+face(2,4)+'<h3>Join a room</h3><input aria-label="Room code" id="roomCode" placeholder="Room code" maxlength="12" autocomplete="off" spellcheck="false"><button id="joinRoom" class="play">'+(resume?'Rejoin room':'Join room')+'</button></section></div>'+
   '<p class="roomStatus" id="roomStatus" role="status">No account needed. Rooms expire after 24 hours of inactivity.</p></div>');
  $('roomCode').value=code;
  $('createRoom').onclick=()=>enter('');
  $('joinRoom').onclick=()=>{
   const id=clean($('roomCode').value);
   if(!valid(id))return message('Enter an eight-character room code.');
   enter(id)
  };
  $('roomCode').onkeydown=e=>{if(e.key==='Enter')$('joinRoom').click()};
  if(resume)$('joinRoom').click()
 }
 async function send(session,body){
  const r=await fetch(clientUrl,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(14000),
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.token},
   body:JSON.stringify({code:session.code,draft:15,...body})});
  const data=await r.json();
  if(!r.ok)throw Object.assign(new Error(data.error||'Could not enter room.'),{status:r.status});
  return data
 }
 async function enter(code){
  if(busy||active)return;
  busy=true;
  const client={code,token:(code&&read(code))||token()};
  message(code?'Joining room…':'Creating room…');
  const panelHere=$('roomStatus');
  try{
   const data=await send(client,{op:code?'join':'create'});
   client.code=data.code;
   const saved=store(data.code,client.token);
   store('last',data.code);
   if(panelHere!==$('roomStatus')||shade.hidden)return;
   store('active',data.code);
   offline=match;active=client;home=false;apply(data);
   if(!saved)toast('Storage is blocked. Keep this tab open to keep your seat.')
  }catch(e){
   if([403,404].includes(e.status)){store('active','');if(code===recent())store('last','')}
   message(e.status?e.message:'Connection failed. Try again.')
  }finally{busy=false}
 }
 function queue(delay=1200){
  clearTimeout(poll);
  poll=setTimeout(()=>action('sync'),delay)
 }
 function waiting(){
  const d=active?.data;
  return d&&(!d.joined||(d.match.screen==='pick'?d.picked[d.side]:d.ready[d.side]))
 }
 async function action(op,choice){
  if(!active||busy||fight)return;
  const client=active,d=client.data;
  busy=true;clearTimeout(poll);
  if(op!=='sync')message(op==='pick'?'Locking in…':op==='species'?'Drawing abilities…':op==='roll'?'Rerolling…':'Ready…');
  try{
   const fresh=await send(client,{op,choice,day:d.match.day,series:d.series,
    phase:d.match.players[d.side].phase,tokens:d.match.players[d.side].tokens,version:op==='sync'?d.version:undefined});
   if(active!==client)return;
   if(!fresh.unchanged){
    if(op==='roll')sfx.ui('shuffle');
    if(op==='pick')sfx.ui(isRecruitDay(d.match.day)?'join':'upgrade');
    apply(fresh)
   }else if(waiting()){
    if($('onlineStatus'))$('onlineStatus').textContent=client.status;
    queue(document.hidden?3200:1200)
   }
  }catch(e){
   if(active!==client)return;
   if([403,404].includes(e.status)){store('active','');store('last','');leave();toast(e.message);return}
   if(e.status===400){message(e.message);return}
   if(op==='sync'||waiting()){
    message('Reconnecting… Keep this tab open.');queue(3200)
   }else{
    message('Connection lost. Retry your action.');queue(2300)
   }
  }finally{busy=false}
 }
 function apply(data){
  suspend();active.data=data;
  const {side,match:m,ready}=data;
  match={...m};
  const seen=Number(read(seenKey(data)))||0;
  if(m.screen==='recap'&&seen<m.day&&!ready[side]){
   const days=m.days.slice(0,-1);
   match={...m,screen:'versus',days,score:days.at(-1)?.score||[0,0]}
  }
  render();
  if(waiting())queue()
 }
 function finish(){
  const d=active.data;
  match={...d.match};store(seenKey(d),String(match.day));
  if(match.day===FINAL){store('active','');try{localStorage.setItem(ghostKey,ghostCode(match.days,d.side))}catch{}}
  if(waiting())queue()
 }
 async function copy(text){
  try{await navigator.clipboard.writeText(text);message('Copied! Send it to your friend.')}
  catch{
   const input=$('inviteUrl');
   if(input){input.value=text;input.select();message('Select and copy the invite above.')}
  }
 }
 function draw(){
  const d=active.data,side=d.side,code=d.code;
  const btn=$('newMatch');
  if(btn){btn.textContent='Leave room';btn.onclick=()=>{store('active','');leave()}}
  if(!d.joined){
   camp.className='lobby';
   active.status='Waiting for your friend…';
   camp.innerHTML='<div class="handoff frame roomHost"><div class="tag">Private room · 1 of 2</div><h1>Invite your friend</h1>'+
    '<p>Share this code or send the link below.</p><div class="secretCode">'+pretty(code)+'</div>'+
    '<input id="inviteUrl" readonly aria-label="Invitation link" value="'+invitation(code)+'">'+
    '<div class="row"><button id="copyRoom" class="pill dark">Copy code</button><button id="invite" class="play">Copy invite link</button></div>'+
    '<div role="status" id="onlineStatus">'+active.status+'</div></div>';
   $('inviteUrl').onclick=e=>e.target.select();
   $('invite').onclick=()=>copy(invitation(code));$('copyRoom').onclick=()=>copy(code);
   return true
  }
  if(match.screen==='pick'&&d.picked[side]){
   camp.className='lobby';
   const [i,k]=match.locked[side];
   const id=isRecruitDay(match.day)?i:match.players[side].team[i].id;
   active.status='Waiting for your friend to lock in…';
   camp.innerHTML='<div class="handoff frame waitingRoom"><div class="tag">Day '+match.day+' · Private pick</div><h1>Locked in</h1>'+
    '<div class="row">'+face(id,0)+'<h3>'+beasts[id][0]+'</h3>'+icon(k)+'<h3>'+cards[k][0]+'</h3></div>'+
    '<p id="onlineStatus" role="status">'+active.status+'</p><small>Room '+pretty(code)+'</small></div>';
   return true
  }
  if(match.screen==='versus'){
   versus();
   const play=$('battle'),start=Date.now()+Math.max(600,d.startsIn);
   play.disabled=true;
   const tick=()=>play.textContent='Battle in '+Math.max(1,Math.ceil((start-Date.now())/1000));
   tick();countdown=setInterval(tick,150);
   launch=setTimeout(()=>{clearInterval(countdown);startBattle()},start-Date.now());
   return true
  }
  if(match.screen==='recap'){
   recap();
   if(match.day===FINAL){
    const back=camp.querySelector('.endBtns button:last-child');
    back.textContent='Main menu';
    back.insertAdjacentHTML('beforebegin','<button class="pill" id="next">Rematch</button>');
    $('next').onclick=passDay
   }
   if(d.ready[side]){
    camp.querySelector('.endBtns button:first-child').disabled=true;
    active.status=match.day===FINAL?'Waiting for rematch…':'Waiting for friend…';
    $('next').textContent=active.status;$('next').disabled=true;
    $('next').id='onlineStatus'
   }
   return true
  }
  return false
 }
 return {decorateLobby,boot,action,draw,finish,leave,outcome:()=>active.data.match.days.at(-1)}
}
