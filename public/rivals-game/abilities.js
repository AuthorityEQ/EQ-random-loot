// Shared canvas choreography for combat, draft tryouts and the Field Guide.
// Actors are grounded at (x, y). Effects use a local 160-unit body width.
const abilityFX=(()=>{
 const life={
  Fire:.65,Ice:.85,Poison:1.16,Nature:.84,Earth:.84,'Double Claw':.48,
  Bloodlust:.71,Gale:.69,'Briar Shell':.68,Phoenix:1.32,Magma:1,Blizzard:.64,
  Plasma:.48,Eclipse:1.12,Plague:.76,Stomp:.83,Constrict:1
 };
 const {sin,cos,PI,pow}=Math,T=PI*2;
 const sat=x=>Math.min(1,Math.max(0,x)),mix=(x,y,u)=>x+(y-x)*u;
 const rnd=i=>{let v=sin(i*41.35+3.71)*16384;return v-Math.floor(v)};
 const out=u=>1-(1-sat(u))**3;
 const fade=(t,s=.6)=>1-sat((t-s)/(1-s));
 function oval(g,x,y,w,h,c){
  g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,T);g.fillStyle=c;g.fill()
 }
 function path(g,p,c,w=0,closed=false){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  if(closed)g.closePath();
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function grad(g,x,y,X,Y,...colors){
  const c=g.createLinearGradient(x,y,X,Y);
  colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c
 }
 function glow(g,x,y,r,c,w=1){
  if(r<=0)return;
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
  g.save();g.translate(x,y);g.scale(w,1);g.translate(-x,-y);
  g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function glint(g,x,y,r,c='#fffedc'){
  path(g,[x,y-r*1.4,x+r*.18,y-r*.2,x+r,y,x+r*.18,y+r*.2,x,y+r*1.4,x-r*.18,y+r*.2,x-r,y,x-r*.18,y-r*.2],c)
 }
 function sparks(g,x,y,t,n,color,reach=75,h=1){
  for(let i=0;i<n;i++){
   const u=sat(t*1.24-rnd(i*3)*.24),a=i*2.4,d=(.28+.72*rnd(i))*out(u)*reach;
   const X=x+cos(a)*d,Y=y+sin(a)*d*h-30*u;
   if(i%4===0)glint(g,X,Y,7*(1-u),color);
   else path(g,[X,Y,X+cos(a)*9*(1-u),Y+sin(a)*10*(1-u)],i%2?color:'#fff8cc',2.8*(1-u)+.2)
  }
 }
 // Tapered curved stroke, used for wind currents, splashes and siphons.
 function ribbon(g,point,start,end,w,c,n=18){
  const top=[],bottom=[];
  for(let i=0;i<=n;i++){
   const u=i/n,v=mix(start,end,u),[x,y]=point(v),[X,Y]=point(v+.002);
   const a=Math.atan2(Y-y,X-x)+PI/2,d=w*sin(PI*u);
   top.push(x+cos(a)*d,y+sin(a)*d);bottom.push([x-cos(a)*d,y-sin(a)*d])
  }
  path(g,top.concat(bottom.reverse().flat()),c)
 }
 function fire(g,t,r,small){
  const scale=out(t*1.75),flames=small?7:11;
  glow(g,0,-31,r*.85*(1-t),'#ff5d06d4',1.5);
  for(let i=0;i<flames;i++){
   const u=sat(1.24*t-.22*rnd(i)),a=i*2.4,q=1-u;
   const x=cos(a)*r*scale*(.5+.5*rnd(i+6)),y=-29+sin(a)*r*.39*scale-28*u;
   const h=(23+r*.45)*(.58+.56*rnd(i))*sin(PI*pow(u,.68));
   if(h<1)continue;
   g.save();g.globalAlpha*=.9-.34*Math.max(0,sin(a));g.translate(x,y);g.rotate(cos(a)*.6*q);
   const w=h*(.20+.17*rnd(i+16));
   g.rotate(.18*sin(i*1.94+t*12));
   glow(g,0,-h*.34,w*1.8,'#ff6e199c',1.2);
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w*1.7,-h*.22,0,-h*.56,-w*.24,-h);
   g.quadraticCurveTo(w*.51,-h*.79,w*.42,-h*.42);
   g.lineTo(w,-h*.62);g.quadraticCurveTo(w*1.38,-h*.16,0,0);
   g.fillStyle=grad(g,0,0,0,-h,'#fff082','#ff8f13','#fa3a13','#c5211c63');g.fill();
   g.beginPath();g.moveTo(-w*.42,-h*.17);
   g.quadraticCurveTo(-w*.5,-h*.36,w*.13,-h*.67);
   g.bezierCurveTo(-w*.06,-h*.38,w*.82,-h*.24,0,0);
   g.fillStyle='#fff6b4';g.fill();
   g.restore()
  }
  sparks(g,0,-52,t,small?8:23,'#ffbe32',r*1.16,.7)
 }
 function ice(g,t,storm,small){
  const amount=small?6:10;
  glow(g,0,-43,79,'#4edfff79');
  for(let i=0;i<amount;i++){
   const u=sat(1.6*t-.48*rnd(i)),a=i*2.4;
   const x=cos(a)*(storm?62:54),y=-17+sin(a)*17;
   const h=(storm?94:60)*(.45+.55*rnd(i+4))*out(u*1.73),w=h*.23;
   if(h<1)continue;
   g.save();g.translate(x,y);g.rotate(cos(a)*(.35+.21*rnd(i)));
   path(g,[-w,0,-w*.78,-h*.62,0,-h,w*.61,-h*.54,w,0],grad(g,0,0,0,-h,'#127bc79c','#6cd7ffc9','#eeffff'));
   path(g,[-w,0,0,-h,1,-h*.38,w,0],'#c1faffb0');
   path(g,[-w*.78,-h*.62,0,-h,w*.61,-h*.54],'#ecffff',1.7);g.restore()
  }
  for(let i=0;i<(small?3:7);i++){
   const x=(rnd(23+i)-.5)*128,y=-30-rnd(i)*68;
   g.save();g.translate(x,y);g.rotate(t+i);
   const l=(4+10*rnd(i))*sin(PI*sat(t*1.35-rnd(i)*.29));
   for(let j=0;j<6;j++){
    path(g,[0,0,0,-l,-l*.24,-l*.76,0,-l*.6,l*.24,-l*.83],'#ecffff',1.45);g.rotate(PI/3)
   }
   g.restore()
  }
  if(!storm)return;
  for(let i=0;i<4;i++){
   const spiral=u=>[sin(u*T)*88,-13-u*113+cos(u*T)*24];
   const a=(i*.25+t*1.6)%1;
   ribbon(g,spiral,a-.22,a+.12,i%2?4:7,i%2?'#cefeff':'#80dfffbd')
  }
  for(let i=0;i<24;i++){
   const phi=t*9+i*2.4,y=-137+((rnd(i)+t)%1)*130;
   oval(g,87*sin(phi),y+15*cos(phi),2+2*rnd(i),1.65,'#ffffff')
  }
 }
 function toxic(g,t,small){
  for(let i=0;i<(small?5:10);i++){
   const u=(t*.76+rnd(i))%1,x=(rnd(i+21)-.5)*127+sin(i+u*5)*8,y=-8-119*u;
   g.save();g.globalAlpha*=sin(PI*u);
   glow(g,x,y,24+14*rnd(i),'#a9fa2e96',1.31);
   g.restore()
  }
  for(let i=0;i<(small?8:17);i++){
   const u=sat(t*1.43-rnd(i)*.43),r=(4+9*rnd(i+1))*sin(PI*pow(u,.62));
   const x=(rnd(i+72)-.5)*146+sin(u*9+i)*6,y=-9-(54+65*rnd(i))*u;
   if(r<.2)continue;
   oval(g,x,y,r,r,'#36691d');oval(g,x,y,r*.85,r*.84,grad(g,x,y-r,x,y+r,'#f2ff64','#8be419','#368927'));
   oval(g,x-r*.24,y-r*.39,r*.31,r*.2,'#fdffe5')
  }
 }
 function leaf(g,x,y,size,angle){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
  g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.06,-1,1,0);g.quadraticCurveTo(0,1.02,-1,0);
  g.fillStyle=grad(g,0,-.5,0,.6,'#ffffae','#a4ff56','#139650');g.fill();g.lineWidth=.062;g.strokeStyle='#12572e';g.stroke();
  path(g,[-1.18,.12,.62,-.04],'#f6ffaf',.081);g.restore()
 }
 function transfer(g,t,x,y,blood,small){
  const tone=blood?'#ff364f':'#53ff9b',self=Math.hypot(x,y)<12;
  const count=small?3:6;
  for(let i=0;i<count;i++){
   const u=sat((t-i*.038)*1.54),bend=(i%2?1:-1)*(26+i*7);
   if(u<=0||u>=1)continue;
   const route=v=>self?[cos(6*v+i)*92*(1-v),-50+sin(6*v+i)*50*(1-v)-v*22]:
    [x*(1-v)+sin(i+v*4)*sin(PI*v)*15,-51+y*(1-v)+sin(PI*v)*bend];
   const [X,Y]=route(u),[dx,dy]=route(u+.015),a=Math.atan2(dy-Y,dx-X);
   ribbon(g,route,Math.max(0,u-.52),u,blood?4:2.6,tone+'b6');
   glow(g,X,Y,18,tone+'af');
   if(blood){
    g.save();g.translate(X,Y);g.rotate(a);
    g.beginPath();g.moveTo(-18,0);g.bezierCurveTo(10,-15,11,15,-18,0);
    g.fillStyle='#e61548';g.fill();g.strokeStyle='#ff9e94';g.lineWidth=1;g.stroke();
    oval(g,0,-2,3,1.4,'#fff4dc');g.restore()
   }else leaf(g,X,Y,14,a)
  }
  const v=sat((t-.45)*2);
  if(v>0){
   glow(g,0,-41,85*sin(PI*v),tone+'97');
   for(let i=0;i<6;i++){
    const X=(rnd(i)-.5)*111,Y=-25-i*6-v*46;
    if(blood)glint(g,X,Y,10*sin(PI*v),'#ffab95');
    else {path(g,[X-5,Y,X+5,Y],'#afff9d',4);path(g,[X,Y-6,X,Y+6],'#f2ffd7',4)}
   }
  }
 }
 function plate(g,x,y,r,a,hot=false){
  g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
  const p=[-.69,.84,-1,-.11,-.46,-.94,.42,-1,.95,-.26,.76,.75,.04,1];
  path(g,p,grad(g,-.2,-1,0,1,hot?'#f97829':'#a37b56',hot?'#4f1f22':'#4c3a2e','#281d20'));
  path(g,[-.98,-.12,-.46,-.94,.42,-1,.95,-.26,.21,-.44,-.58,-.16],hot?'#ff8d31':'#f3d3a1');
  path(g,[-.58,-.16,.21,-.44,.73,.04,.24,.62,-.42,.49],grad(g,0,-.44,0,.64,hot?'#c44d2d':'#bd9362',hot?'#612c28':'#704a3d'));
  path(g,[-.98,-.12,-.46,-.94,.21,-.44,-.42,.49],hot?'#8a483b':'#be9669');
  path(g,[-.98,-.12,-.46,-.94,.21,-.44,.76,-.03],hot?'#ffbb54':'#ffeaba',.054);
  path(g,[.81,.58,.37,.13,.42,-.03,.12,-.21],'#422324ab',.061);
  path(g,[-.68,.8,-.38,.45,-.06,.6,-.08,.89],'#3c212484');
  for(let i=0;i<9;i++)oval(g,(rnd(i)-.5)*1.12,(rnd(i+4)-.5)*.92,.073,.046,i%2?'#ffe9a659':'#30121566');
  path(g,p,hot?'#ffbf43':'#573223',.083,true);g.restore()
 }
 function earth(g,t,back){
  const u=out(t*2.55),v=sat((t-.74)*4);
  for(let i=0;i<11;i++){
   const a=i*T/11-.45+.22*u;
   if((sin(a)<-.01)!==back)continue;
   const x=cos(a)*(79-10*u),y=-43+sin(a)*37+56*(1-u)+51*v*v;
   plate(g,x,y,(17+3*rnd(i))*u,a+v);
   if(i%2)glint(g,x-7,y-12,6+sin(i+t*7)*2,'#ffdf8c')
  }
 }
 function slash(g,t,dir){
  for(let j=0;j<2;j++){
   const u=sat(t*1.58-j*.4);
   if(u<=0||u>=1)continue;
   g.save();g.globalAlpha*=fade(u,.38);
   g.translate(0,-59);g.rotate((j?-.78:.78)*dir);
   for(let i=-1;i<=1;i++){
    const curve=p=>[i*17+20*sin(p*PI),p*166-83];
    ribbon(g,curve,0,out(u*1.54),9,'#47289e7d');
    ribbon(g,curve,0,out(u*1.54),5,'#9bb6ff');
    ribbon(g,curve,0,out(u*1.54),2.7,'#fffdf6')
   }
   g.restore()
  }
  if(t>.29)sparks(g,0,-50,(t-.29)/.71,12,'#e6dcff')
 }
 function gust(g,t,dir){
  g.scale(dir,1);
  for(let i=0;i<6;i++){
   const a=(i*1.6+t*8),r=75+16*rnd(i);
   const sweep=u=>[r*sin(u)-29*(1-t),-16-i*15+23*cos(u)+12*sin(u)];
   const k=sin(PI*t);
   ribbon(g,sweep,a-2.2,a,5*k,'#48eaffba');
   ribbon(g,sweep,a-2.15,a,2.4*k,'#e2ffff');
   if(i%2){
    const [x,y]=sweep(a);glint(g,x,y,6*k,'#c6ffff')
   }
  }
 }
 function briar(g,t,x,y){
  const distance=Math.hypot(x,y),a=Math.atan2(y,x);
  g.translate(0,-48);g.rotate(a);
  for(let i=-2;i<=2;i++){
   const u=sat((t-.043*Math.abs(i))*1.54),shade=i%2?'#92ec44':'#caff64';
   const spine=s=>[36+s*(distance-36),i*(11+17*sin(PI*s))*(1-s*.75)];
   const [X,Y]=spine(u);
   if(u>=1||!u)continue;
   ribbon(g,spine,Math.max(0,u-.72),u,4,'#54902e');
   g.save();g.translate(X,Y);g.rotate(i*.039*cos(PI*u));
   path(g,[-25,-10,17,0,-21,8,-12,0],'#24411d');
   path(g,[-22,-8,15,0,-14,0],shade);path(g,[-21,7,15,0,-14,0],'#51bc51');
   g.restore()
  }
  if(t>.55)sparks(g,distance,0,(t-.55)/.45,14,'#cbff6c',58)
 }
 // Seven primary feathers and two rows of coverts unfold from each shoulder.
 function phoenix(g,t,back){
  const u=out(t*2.32),raise=sin(PI*sat((t-.31)*1.39)),rise=53*sat((t-.59)*2.5);
  if(!back){
   sparks(g,0,-66,t,28,'#ffb229',129,.89);
   for(let j=0;j<18;j++){
    const p=(t+rnd(j))%1,x=sin(j*3.76+p*3)*87;
    glint(g,x,-13-143*p,4*sin(p*PI),'#fffaa4')
   }
   glow(g,0,-35,86*(1-u)+24,'#fffaacbb');return
  }
  g.translate(0,-38-rise);
  glow(g,0,-37,116*u,'#ff7219ee',1.42);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   g.rotate(.73*(1-u)-.26*raise);
   for(let row=0;row<3;row++){
    for(let j=0;j<8;j++){
     const k=j/7,span=(1-row*.241)*u;
     const X=(106+31*sin(k*PI)-13*k)*span,Y=(-138+184*k)*span;
     const cx=46*span,cy=(-48+72*k)*span;
     g.beginPath();g.moveTo(3,0);
     g.bezierCurveTo(cx,-47*span,cx*1.45,Y*.39,X,Y);
     g.quadraticCurveTo(X*.91,Y*.78+32*span,cx,cy+12*span);
     g.quadraticCurveTo(20*span,cy+19,3,0);
     g.fillStyle=grad(g,0,0,X||1,Y,'#ffffb4','#ffdf45',row?'#ffb411':'#ff7a0e','#e73b15');
     g.fill();g.strokeStyle='#ffdf6a';g.lineWidth=1.5;g.stroke();
     g.beginPath();g.moveTo(6,0);g.quadraticCurveTo(cx,cy,X*.91,Y*.82);g.strokeStyle='#fffdb792';g.stroke()
    }
   }
   g.restore()
  }
 }
 function cracks(g,t,r,hot,back,small){
  const u=out(t*1.97);
  if(back){
   if(hot)glow(g,0,-3,r*.63,'#ff4e08c7',1.7);
   g.save();g.scale(1,.48);
   for(let j=0;j<10;j++){
    const a=j*T/10+sin(j)*.18,p=[0,0];
    for(let i=1;i<=6;i++){
     const d=r*i/6*u*(.82+.18*rnd(j)),theta=a+.315*(rnd(j*35+i)-.5);
     const x=d*cos(theta),y=d*sin(theta);
     p.push(x,y);
     if(i===4){
      const q=[x,y,x+cos(a+.7)*r*.31*u,y+sin(a+.7)*r*.31*u];
      path(g,q,'#281a17',5);path(g,q,hot?'#ff9c16':'#e7bd76',2)
     }
    }
    path(g,p,'#28170f',hot?12:9);
    path(g,p,hot?'#ff4e00':'#d7a768',hot?8:3);
    if(hot)path(g,p,'#ffeb56',3)
   }
   g.restore()
  }
  const n=small?10:19;
  for(let i=0;i<n;i++){
   const a=i*2.4,p=sat(t*1.34-rnd(53+i)*.326),h=sin(PI*p),d=r*(.49+.54*rnd(i))*out(p*1.6);
   if(!p||p>=1||(sin(a)<0)!==back)continue;
   const X=d*cos(a),Y=d*.45*sin(a),lift=(hot?112:61)*h*(.45+.7*rnd(i+4));
   if(hot){
    glow(g,X,Y,28*h,'#ff5512da',1.44);
    glow(g,X,Y-lift*.4,32*h,'#ff4a01aa');
    const flow=u=>[X+X*.14*u+sin(i+7*u)*6*h,Y-lift*u];
    ribbon(g,flow,0,1,9*h,'#e63e09');
    ribbon(g,flow,0,.85,5*h,'#ffa719');
    ribbon(g,flow,0,.63,2.5*h,'#fff777');
    oval(g,X,Y,13*h,3*h,'#fff7a1');
    for(let k=1;k<4;k++)oval(g,X+sin(i*5+k)*22*h,Y-lift*(.52+.24*k),3*h,5*h,'#ffb417');
    glint(g,X+8,Y-lift-5,5*h,'#fff4a3')
   }else{
    glow(g,X,Y-13*h,33*h,'#f9dea4cd',1.37)
   }
   plate(g,X+X*.14,Y-lift,(3+9*rnd(i+9))*h,p*5+i,hot)
  }
 }
 function plasma(g,t,r,small){
  const v=out(t*1.4),burst=1-t;
  g.translate(0,-48);
  glow(g,0,0,r*1.28,'#c543eeb9');
  for(let i=0;i<(small?5:9);i++){
   const a=i*2.4+sin(i)*.23,d=r*v*(.77+.28*rnd(i));
   g.save();g.rotate(a);
   const p=[0,0];
   for(let j=1;j<=7;j++)p.push(j*d/7,(rnd(i*40+j+Math.floor(t*5))-.5)*d*.32);
   path(g,p,'#a227ff88',13*burst+2);path(g,p,'#66ccff',5*burst+2);path(g,p,'#ffffff',1.8);
   path(g,[p[8],p[9],d*.68,-d*.18,d*.85,-d*.29],'#ffc8ff',1.9);
   glint(g,d,p[15],5*burst,'#fffaff');
   g.restore()
  }
  glow(g,0,0,52*burst,'#ffffff');
  glint(g,0,0,32*burst,'#ffffff')
 }
 function eclipse(g,t,x,y,beamOnly=false){
  const u=sin(PI*sat(t*1.2)),X=0,Y=-123;
  if(!beamOnly&&t<.82){
   const r=27*out(t*5)*fade(t,.59);
   glow(g,X,Y,r*2.65,'#c23af4d0');glow(g,X,Y,r*1.6,'#ffbc48');
   for(let j=0;j<18;j++){
    const a=j*T/18+t*.6;
    g.save();g.translate(X,Y);g.rotate(a);
    glint(g,0,-r*1.08,r*(j%2?.26:.48)*u,'#fff1a2');g.restore()
   }
   oval(g,X,Y,r,r,'#fff1a2');oval(g,X+r*(1-u)*.92,Y-2,r*.965,r*.965,'#210f36');
   glint(g,X-r*.79,Y+r*.59,9,'#fff3a0')
  }
  if(t<.38)return;
  const v=sat((t-.38)/.53);
  const route=p=>[x*p,Y+(y+72)*p-sin(PI*p)*Math.min(54,Math.abs(x)*.23)];
  ribbon(g,route,Math.max(0,v-.45),v,5,'#db88ffaf');ribbon(g,route,Math.max(0,v-.42),v,2,'#fff6a3');
  const [hx,hy]=route(v);glow(g,hx,hy,22,'#fff792');glint(g,hx,hy,10);
  if(v>.65)sparks(g,x,y-48,(v-.65)/.35,14,'#ffe48c',54)
 }
 function plague(g,t){
  const u=out(t*2.85),crack=sat((t-.31)/.58);
  g.translate(0,-23*u);
  glow(g,0,0,53,'#a6ff409e');
  if(t<.4){
   g.save();g.scale(u,u);
   g.rotate(.08*sin(t*52));
   oval(g,0,0,26,33,'#254928');
   oval(g,0,0,24,31,grad(g,-16,-30,8,38,'#ffffa4','#acfd37','#4b8c29','#0d512b'));
   for(let j=0;j<10;j++)oval(g,(rnd(j)-.5)*30,(rnd(j+26)-.5)*44,2+j%4,3+j%3,'#315b23a3');
   path(g,[-11,-29,-3,-15,-10,-6,7,4,1,14,11,28],'#ffffbb',3);
   g.restore()
  }else{
   for(let j=0;j<11;j++){
    const a=j*2.4,x=cos(a)*65*crack,y=sin(a)*48*crack-33*sin(PI*crack);
    path(g,[x-8,y,x,y-10,x+5,y+6,x-4,y+9],j%2?'#f2ff84':'#8ace38')
   }
   sparks(g,0,0,crack,13,'#adff57')
  }
 }
 function constrict(g,t,back,x,y){
  const close=out(t*2.3),r=86-23*close+3*sin(t*19);
  // Adjacent half-turns share an endpoint. Alternate their draw order
  // around the body to keep the far half occluded by the captive.
  const side=x>0?1:-1;
  const point=u=>[side*r*cos(u*PI),-17-10*u+8*sin(u*PI)];
  const tip=5.75*out((t-.076)*1.62);
  if(back){
   const trail=u=>[mix(x,side*r,u),mix(y-14,-17,u)+14*sin(u*PI)];
   const line=[];
   for(let j=0;j<=20;j++)line.push(...trail(j/20*out(t*13)));
   path(g,line,'#123b2b',17);path(g,line,'#619231',13);
   for(let i=1;i<20;i+=2){
    const [X,Y]=trail(i/20*out(t*13));
    oval(g,X,Y-1,3.6,5,i%4===1?'#204631':'#e6b74d')
   }
  }
  for(let j=back?1:0;j<tip;j+=2){
   const count=Math.ceil(22*Math.min(1,tip-j)),p=[];
   for(let i=0;i<=count;i++)p.push(...point(Math.min(tip,j+i/22)));
   path(g,p,'#092d27',18);path(g,p,'#407433',15);path(g,p,'#89a238',11);
   for(let i=1;i<count;i++){
    const [x,y]=point(j+i/22);
    path(g,[x-5,y-4,x+1,y-6,x+5,y-1,x-1,y+4],i%3?'#13523e':'#ecc769');
    oval(g,x,y-3,1.4,1.2,'#dcffac97')
   }
   path(g,p.map((v,k)=>k%2?v-6:v),'#ddff9396',2)
  }
 }
 const layered=new Set(['Earth','Stomp','Magma','Phoenix','Constrict']);
 const centered=new Set(['Earth','Gale','Briar Shell','Eclipse','Stomp','Magma','Phoenix']);
 function paint(g,key,from,to,age,back=false,radius=0,small=false,allies=[]){
  if(!from||!to||age<0||age>=life[key]||back&&!layered.has(key))return;
  const t=age/life[key],a=centered.has(key)?from:to,b=a===from?to:from;
  const unit=Math.min(1.4,Math.max(.55,(a.w||a.size)/160));
  const x=(b.x-a.x)/unit,y=(b.y-a.y)/unit;
  const r=radius?Math.max(58,Math.min(202,radius/unit)):92;
  g.save();g.translate(a.x,a.y);g.scale(unit,unit);g.lineJoin=g.lineCap='round';
  g.globalAlpha*=fade(t,key==='Phoenix'||key==='Constrict'?.81:.65)*(small&&key!=='Phoenix'?.78:1);
  switch(key){
   case 'Fire':fire(g,t,r,small);break;
   case 'Ice':ice(g,t,false,small);break;
   case 'Blizzard':ice(g,t,true,small);break;
   case 'Poison':toxic(g,t,small);break;
   case 'Nature':case 'Bloodlust':transfer(g,t,x,y,key==='Bloodlust',small);break;
   case 'Earth':earth(g,t,back);break;
   case 'Double Claw':slash(g,t,x>0?-1:1);break;
   case 'Gale':gust(g,t,x>0?1:-1);break;
   case 'Briar Shell':briar(g,t,x,y);break;
   case 'Phoenix':phoenix(g,t,back);break;
   case 'Stomp':case 'Magma':cracks(g,t,r,key==='Magma',back,small);break;
   case 'Plasma':plasma(g,t,r,small);break;
   case 'Eclipse':{
    eclipse(g,t,0,0);
    for(const p of allies)if(p!==a&&p.hp!==0&&(p.x!==a.x||p.y!==a.y))eclipse(g,t,(p.x-a.x)/unit,(p.y-a.y)/unit,true);
    break
   }
   case 'Plague':plague(g,t);break;
   case 'Constrict':constrict(g,t,back,x,y);break
  }
  g.restore()
 }
 // Keep references until drawing so attached effects follow the final spaced
 // sprites on either team, even during zoom, knockback and replays.
 function cue(key,from,to,radius){
  const len=life[key];
  if(!len||classicArt||landscape.still)return false;
  const main=centered.has(key)?from:to;
  // Rapid follow-ups can share frost, bubbles, armor and wind.
  const linger=['Poison','Ice','Earth','Gale'].includes(key);
  const active=effects.filter(e=>e.k==='ability');
  if(active.some(e=>e.main===main&&e.key===key&&e.age<(linger?len*.68:.068)))return true;
  if(active.length>=26){
   const replace=active.find(e=>!['Phoenix','Eclipse','Plague','Constrict'].includes(e.key));
   if(!replace)return true;
   effects.splice(effects.indexOf(replace),1)
  }
  const allies=key==='Eclipse'?fight.sides[from.side].allies.filter(u=>u!==from&&u.hp>0):[];
  effects.push({k:'ability',age:0,len,key,main,from,to,radius,allies});
  return true
 }
 // Composite once so overlapping strokes, particles and spells cannot
 // accumulate into a solid patch. Ground effects stay behind the animals.
 const levels=[70,50,100],pref='wildpack-effect-opacity';
 let level=70;
 try{const saved=Number(localStorage.getItem(pref));if(levels.includes(saved))level=saved}catch{}
 function cycleOpacity(){
  level=levels[(levels.indexOf(level)+1)%levels.length];
  try{localStorage.setItem(pref,level)}catch{}
 }
 const buffers=new WeakMap();
 function foreground(g,draw,count=1){
  let layer=buffers.get(g);
  if(!layer){
   layer=document.createElement('canvas').getContext('2d');
   buffers.set(g,layer)
  }
  const {width,height}=g.canvas;
  if(layer.canvas.width!==width||layer.canvas.height!==height){
   layer.canvas.width=width;layer.canvas.height=height
  }
  layer.resetTransform();layer.clearRect(0,0,width,height);
  layer.setTransform(g.getTransform());
  draw(layer);
  g.save();g.resetTransform();
  g.globalAlpha*=level/100*(1-.20*sat((count-4)/8));
  g.drawImage(layer.canvas,0,0);
  g.restore()
 }
 function battle(g,back){
  const live=effects.filter(e=>e.k==='ability');
  if(!live.length)return;
  const render=layer=>{
   for(const e of live){
    if(back&&!layered.has(e.key))continue;
    const a=screenAnimal(e.from),b=e.to===e.from?a:screenAnimal(e.to);
    paint(layer,e.key,a,b,e.age,back,e.radius,live.length>7,e.allies.map(screenAnimal))
   }
  };
  if(back)render(g);else foreground(g,render,live.length)
 }
 function draft(g,scene,time,back){
  const {points,visuals}=scene;
  if(!visuals||minimized())return;
  const active=visuals.filter(e=>time>=e.at&&time-e.at<life[e.key]);
  if(!active.length)return;
  const render=layer=>{
   for(const e of active)paint(layer,e.key,points[e.a],points[e.b],time-e.at,back,e.radius)
  }
  if(back)render(g);else foreground(g,render,active.length)
 }
 return {cue,battle,draft,paint,life,foreground,cycleOpacity,get opacity(){return level}}
})();

// Staged examples isolate one proc each. The artwork, ability renderer and
// contact frames are shared with matches. Scrubbing never advances a Duel.
function abilityShow(tour=false){
 const pages=[
  ['Elements',[
   ['Fire',9,0,'oak','Splash damage spreads from the hit.'],
   ['Ice',0,2,'cinder','Frost chills the animal you hit.'],
   ['Poison',3,10,'oak','Venom deals damage over two seconds.']]],
  ['Reactions',[
   ['Nature',11,1,'oak','Heal your weakest ally on hit.'],
   ['Bloodlust',7,0,'cinder','Heal on direct hits. Healing doubles below half HP.'],
   ['Briar Shell',2,9,'arena','Return 40% of HP lost to direct hits.']]],
  ['Combat',[
   ['Earth',4,1,'cinder','Start with more HP and resist damage.'],
   ['Gale',10,2,'ice','Move and attack faster.'],
   ['Double Claw',1,9,'oak','Every other attack lands a second hit.']]],
  ['Rebirth',[
   ['Phoenix',0,9,'cinder','Revive once with 40% HP.'],
   ['Eclipse',10,11,'oak','Critical hits heal your whole pack.'],
   ['Plague',5,3,'oak','Every third attack hatches a venomous froglet.']]],
  ['Storms',[
   ['Magma',8,2,'cinder','Erupt around yourself every third hit.'],
   ['Blizzard',6,9,'oak','Chain lightning freezes up to two targets.'],
   ['Plasma',3,0,'cinder','Arcs explode. Each foe can take one blast per attack.']]],
  ['Instincts',[
   ['Stomp',4,0,'arena','Every third hit stuns nearby enemies for '+mammothStomp.stun+'s.'],
   ['Constrict',5,2,'oak','Every third hit binds for 1s and deals 2.4× damage.']]]
 ];
 modal(`<section class="strikeStudio spellStudio">
  <div class="strikeTop">${emblem(12,64)}<div><span class="tag">Prehistoric · Field Guide</span><h2>Ability showcase</h2></div>
   <nav class="strikeSwitch" aria-label="Ability groups">${pages.map(([title],i)=>`<button data-spells="${i}">${title}</button>`).join('')}</nav>
  </div>
  <div class="strikeStages" id="spellStage"></div>
  <div class="strikeControls">
   <button class="pill" id="spellPlay"></button>
   <div class="strikeSwitch"><button data-speed=".25">¼×</button><button data-speed=".5">½×</button><button data-speed="1">1×</button></div>
   <label><span>Windup</span><b>Trigger</b><span>Recovery</span><input type="range" min="0" max="2000" step="1" id="spellTime" aria-label="Ability timeline"></label>
   <button class="pill dark" id="spellOpacity" title="Change opacity in previews and battles on this device"></button>
   <button class="pill dark" id="spellTour" title="Cycle through all six groups">Auto tour</button>
  </div>
 </section>`,true,()=>journalOpen());
 const holder=$('spellStage'),slider=$('spellTime'),play=$('spellPlay'),cycle=$('spellTour');
 const show=preview={rate:.5,paused:minimized(),tour:tour&&!minimized(),page:-1,elapsed:0};
 const hit=.49;
 let views=[];
 function buttons(){
  play.textContent=show.paused?'▶  Play':'Ⅱ  Pause';
  $('spellOpacity').textContent='Effects '+abilityFX.opacity+'%';
  $('spellOpacity').setAttribute('aria-label','Effect opacity '+abilityFX.opacity+'%. Change in previews and battles.');
  cycle.setAttribute('aria-pressed',show.tour);
  panel.querySelectorAll('[data-spells]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.spells)===show.page));
  panel.querySelectorAll('[data-speed]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.speed)===show.rate))
 }
 function choose(n){
  show.page=n;show.elapsed=show.paused?.76:0;
  holder.innerHTML=pages[n][1].map(([key,a,b,arena,note])=>{
   const index=cards.findIndex(c=>c[0]===key),fusion=fusions.find(f=>f[2]===key);
   const tag=fusion?'Fusion · '+cards[fusion[0]][0]+' + '+cards[fusion[1]][0]:index<0?beasts[a][0]+' · Innate':index<8?'Element':'Mutation';
   const badge=fusion?icon(fusion[0])+icon(fusion[1]):index<0?face(a,2):icon(index);
   return `<section style="--scene:var(--${arena})">
    <div class="tag">${tag}</div><h3>${key}</h3>
    <canvas width="732" height="711" role="img" aria-label="${key} · ${note}"></canvas>
    <div class="spellNote"><div>${badge}</div><span>${note}</span></div>
   </section>`
  }).join('');
  views=Array.from(holder.querySelectorAll('canvas'),c=>c.getContext('2d'));
  buttons();paint()
 }
 function pose(g,p,t,action,attacked){
  const {x,y,w,id,dir,n}=p;
  const reaction=attacked?Math.sin(Math.PI*unit(t/.24)):0;
  const lunge=action?Math.sin(Math.PI*unit((t+.17)/.4)):0;
  const swing=action&&strikes.pose(id,t,id===4?3:1);
  const lift=id===6?39+4*Math.sin(6*t):0;
  g.save();g.translate(x,y);g.beginPath();g.ellipse(0,0,w*.415,w*.092,0,0,Math.PI*2);
  g.fillStyle='#10142773';g.fill();
  g.scale(dir,1);
  g.translate((swing?2:12)*lunge-reaction*11,-lift-lunge*4-1.6*cos(t*6+id));
  g.rotate(-reaction*.116+(swing?0:lunge*.076));
  g.shadowColor='#070e1ba9';g.shadowBlur=7;g.shadowOffsetY=4;
  if(swing)strikes.draw(g,id,n,w,swing);
  else{g.scale(w,w);strikes.rest(g,id,n)}
  g.restore()
 }
 const {sin,cos,PI}=Math;
 function sample(g,[key,id,foe],t){
  const W=438,H=460;
  g.setTransform(g.canvas.width/W,0,0,g.canvas.height/H,0,0);g.clearRect(0,0,W,H);
  const animal=(id,x,y,w,dir=1,n=2)=>({id,x,y,w,dir,n});
  const a=animal(id,126,301,166),b=animal(foe,303,304,143,-1);
  const reverse=['Briar Shell','Earth'].includes(key);
  const center=['Phoenix','Eclipse','Stomp','Magma'].includes(key);
  const aoe=['Stomp','Magma'].includes(key),chain=['Blizzard','Plasma'].includes(key);
  const pack=[],group=[];
  if(center){a.x=219;a.w=180;a.y=key==='Stomp'?278:296}
  if(reverse){a.w=178;a.x=138;b.w=156}
  if(key==='Nature'){a.x=105;a.w=145;b.x=322;b.w=125;b.dir=1}
  if(key==='Plague'){a.x=133;b.x=297;b.w=97;b.n=0;b.dir=1}
  if(key==='Eclipse')pack.push(animal(11,86,318,116),animal(1,357,317,113,-1));
  if(aoe)group.push(animal(0,66,308,101),animal(2,366,309,115,-1));
  if(chain){a.x=93;a.w=134;b.x=293;b.y=264;b.w=114;group.push(animal(8,340,345,115,-1),animal(10,223,343,109,-1))}
  if(key==='Fire'){b.x=281;b.w=127;group.push(animal(1,354,239,87,-1,1))}
  if(!center&&!chain&&!['Nature','Plague','Poison','Constrict'].includes(key)){
   const lean=sin(PI*unit((t+.16)/.38));
   if(reverse)b.x-=12*lean;else a.x+=19*lean
  }
  const impact=key==='Bloodlust'?[b,a]:[a,b];
  const layer=(back,g)=>{
   const r=aoe?175:chain?62:key==='Fire'?93:0;
   if(chain){
    let origin=b;
    for(const target of group){
     if(!back&&t>=0&&t<.28){
      g.save();g.globalAlpha=1-t/.28;
      g.beginPath();g.moveTo(origin.x,origin.y-42);
      for(let j=1;j<=10;j++)g.lineTo(mix(origin.x,target.x,j/10)+(j===10?0:sin(j*5)*11),mix(origin.y,target.y,j/10)-42);
      g.strokeStyle=key==='Blizzard'?'#6addff':'#ffe861';g.lineWidth=6;g.stroke();
      g.strokeStyle='#ffffff';g.lineWidth=2;g.stroke();g.restore()
     }
     abilityFX.paint(g,key,origin,target,t,back,r);origin=target
    }
   }else abilityFX.paint(g,key,...impact,t,back,r,false,pack)
  };
  layer(true,g);
  if(key==='Phoenix'){
   g.save();g.globalAlpha=t<0?1-unit((t+.4)/.34):unit(t/.34);
   pose(g,a,t,false,false);g.restore()
  }else{
   for(const u of [a,...(center?[]:[b]),...pack,...group].sort((x,y)=>x.y-y.y)){
    if(key==='Plague'&&u===b){
     if(t<.3)continue;
     const jump=unit((t-.3)/.4);
     g.save();g.globalAlpha=unit(jump*4);
     pose(g,{...b,y:b.y-sin(jump*PI)*34,x:b.x-26*(1-jump)},t,false,false);
     g.restore();continue
    }
    const attacker=reverse?b:a;
    const targeted=reverse?u===a:!pack.includes(u)&&u!==a&&!['Plague','Nature'].includes(key);
    pose(g,u,t,u===attacker,targeted)
   }
  }
  if(t>=0&&t<abilityFX.life[key])abilityFX.foreground(g,front=>layer(false,front))
 }
 function paint(){
  slider.value=Math.round(show.elapsed*1000);
  views.forEach((g,i)=>sample(g,pages[show.page][1][i],show.elapsed-hit))
 }
 function loop(now){
  if(show!==preview||show.paused)return;
  show.elapsed+=Math.min(.06,(now-show.last)/1000)*show.rate;
  show.last=now;
  if(show.elapsed>=2){
   show.elapsed=0;
   if(show.tour)choose((show.page+1)%pages.length)
  }
  paint();show.frame=requestAnimationFrame(loop)
 }
 function pause(value){
  cancelAnimationFrame(show.frame);show.paused=value;buttons();
  if(!value){show.last=performance.now();show.frame=requestAnimationFrame(loop)}
 }
 panel.querySelectorAll('[data-spells]').forEach(el=>el.onclick=()=>{show.tour=false;choose(Number(el.dataset.spells))});
 panel.querySelectorAll('[data-speed]').forEach(el=>el.onclick=()=>{show.rate=Number(el.dataset.speed);buttons()});
 play.onclick=()=>pause(!show.paused);
 $('spellOpacity').onclick=()=>{abilityFX.cycleOpacity();buttons();paint()};
 cycle.onclick=()=>{show.tour=!show.tour;if(show.tour)pause(false);else buttons()};
 slider.oninput=()=>{pause(true);show.elapsed=Number(slider.value)/1000;paint()};
 show.paint=paint;show.choose=choose;
 choose(0);pause(show.paused);
 Promise.all(['armor','kings','rake','pack','pack2'].map(k=>images[k].decode())).then(()=>{if(preview===show)paint()}).catch(()=>{})
}
