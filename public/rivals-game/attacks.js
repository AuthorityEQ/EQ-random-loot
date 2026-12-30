// Signature attacks use world-independent units (one sprite width). Nothing here
// writes to the simulation. Frame zero is the instant of the real attack.
const strikes=(()=>{
 const timings=[[.26,.345],[.18,.20],[.34,.34],[.281,.26],[.40,.375],[.31,.287],
  [.34,.341],[.31,.31],[.33,.39],[.29,.32],[.285,.31],[.43,.42]];
 const artReady=id=>!!timings[id]&&!classicArt&&
  (id===8?images.turn?.naturalWidth&&images.pivot?.naturalWidth:id===1?images.rake?.naturalWidth:id===0?images.fangs?.naturalWidth:true);
 const sat=x=>Math.min(1,Math.max(0,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function ease(x){x=sat(x);return x*x*(3-2*x)}
 const ramp=(t,a,b)=>ease((t-a)/(b-a));
 function path(g,p){
  g.beginPath();for(let k=0;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.closePath()
 }
 function around(g,x,y,r){g.translate(x,y);g.rotate(r);g.translate(-x,-y)}
 function crop(g,img,b,x,y,w,h){
  const sw=b[2]-b[0],sh=b[3]-b[1];
  g.drawImage(img,b[0],b[1],sw,sh,x,y,w,h??w*sh/sw)
 }
 function rest(g,id,n){
  const [key,sx,sy,sw,sh]=rect(id,n),img=images[key];
  const h=Math.min(1.04,sh*img.height/(sw*img.width));
  g.save();clipAnimal({id,stage:n},1,h,g);
  g.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,-.5,-h,1,h);
  g.restore()
 }
 const quarters=[[270,34,554,233],[974,9,1296,242],[226,269,613,560],[916,264,1363,578],[150,579,697,1004]];
 const backs=[[271,40,499,233],[967,20,1242,236],[191,272,577,573],[888,256,1319,575],[113,577,654,999]];
 const clubs=[[25,220,82,266],[307,156,403,222],[605,122,721,203],[1007,64,1141,174],[1416,0,1594,154]];
 // Tail vertebrae follow a curved spine from the visible socket. As the
 // animal pivots, the club passes close to the camera before it swings out.
 function clubAt(t){
  const strike=ramp(t,-.201,.029),recover=ramp(t,.118,.326);
  const angle=Math.PI*(strike-recover);
  const sway=Math.sin(angle);
  const tuck=1-ramp(t,-.213,-.158)+ramp(t,.258,.317);
  return [-.544+.558*(1-Math.cos(angle))+.11*strike*(1-recover)-.045*ramp(t,.03,.115)+.134*tuck,
   -.434+.312*sway+.122*strike*(1-recover)-.177*recover-.09*ramp(t,.018,.108)+.28*ramp(t,.122,.33)-.114*tuck,
   .98+.21*sway,angle]
 }
 function tail(g,n,t,hx,hy){
  const [x,y,depth,angle]=clubAt(t);
  const bend=Math.sin(angle),mx=(hx+x)*.5+(t<.10?-.14:.14)*bend,my=(hy+y)*.5+.093;
  const spine=u=>[(1-u)**2*hx+2*u*(1-u)*mx+u*u*x,(1-u)**2*hy+2*u*(1-u)*my+u*u*y];
  const magma=n===4;
  g.save();g.lineCap='round';
  g.strokeStyle='#361f12';g.lineWidth=.102;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(mx,my,x,y);g.stroke();
  for(let j=0;j<12;j++){
   const u=j/12,[a,b]=spine(u),[ax,ay]=spine(u+.07),r=(.079-.03*u)*depth;
   g.save();g.translate(a,b);g.rotate(Math.atan2(ay-b,ax-a));
   g.beginPath();g.ellipse(0,0,r*.91,r,0,0,Math.PI*2);
   g.fillStyle='#4c3426';g.fill();g.clip();
   g.drawImage(images.pivot,magma?568:510,magma?780:407,39,39,-r,-r,2*r,2*r);
   g.restore();
   if(j%2===0){
    g.save();g.translate(a,b-r*.71);g.rotate(.29*Math.cos(angle));
    const z=r*.63;
    g.beginPath();g.ellipse(0,0,z,z*.54,0,0,Math.PI*2);g.clip();
    g.drawImage(images.pivot,magma?420:416,magma?717:371,67,42,-z,-z*.6,z*2,z*1.2);
    g.restore()
   }
  }
  const b=clubs[n],w=[.265,.304,.3,.325,.33][n]*depth,h=w*(b[3]-b[1])/(b[2]-b[0]);
  g.translate(x,y);g.rotate(-.08-.31*Math.cos(angle)+.12*bend);g.scale(w,h);
  g.beginPath();g.ellipse(0,0,.504,.496,-.14,0,Math.PI*2);g.clip();
  crop(g,images.armor,b,-.5,-.5,1,1);
  g.restore()
 }
 function ankylosaurus(g,n,t){
  if(t<-.213||t>.317){
   const load=t<0?ramp(t,-.33,-.21):1-ramp(t,.317,.39);
   g.save();g.translate(-.026*load,0);around(g,.12,-.04,.082*load);rest(g,8,n);g.restore();return
  }
  const spin=ramp(t,-.199,-.014)-ramp(t,.123,.308);
  const end=spin<.31?-1:spin>.69?1:0;
  const b=end?quarters[n]:backs[n];
  const width=end?.785-.086*Math.sin(Math.PI*spin):.637;
  const h=width*(b[3]-b[1])/(b[2]-b[0]);
  const cx=-.034+.058*spin,cy=.016*Math.sin(Math.PI*spin);
  g.save();g.translate(cx,cy);g.scale(end||1,1);
  crop(g,end?images.pivot:images.turn,b,-width/2,-h,width,h);
  g.restore();
  if(t>-.135&&t<.14){
   g.save();g.globalAlpha=.85*(1-ramp(t,.036,.14));g.lineCap='round';
   for(let i=1;i<=16;i++){
    const a=clubAt(Math.min(t,.036)-i*.0065),b=clubAt(Math.min(t,.036)-(i-1)*.0065);
    for(const j of [-1,0,1]){
     g.lineWidth=(1-i/17)*(j?.011:.04);g.strokeStyle=j?'#fff2a4':'#ffb125b0';
     g.beginPath();g.moveTo(a[0],a[1]+j*.07);g.lineTo(b[0],b[1]+j*.07);g.stroke()
    }
   }
   g.restore()
  }
  tail(g,n,t,cx+end*width*[.28,.30,.34,.35,.36][n],cy-h*(end?[.44,.46,.46,.50,.49][n]:.4))
 }
 // The jaw hinge, palate and neck are marked in the original atlas for
 // each growth stage. The lower teeth tuck behind the upper row on closure.
 const skulls=[
  [163,214,142,208, .40,[157,221,176,213,188,219,213,224,237,217,245,248,188,248,159,232]],
  [455,168,426,161, .52,[440,174,458,166,475,172,499,179,534,176,534,222,475,222,442,187]],
  [777,148,745,136, .57,[757,154,777,142,796,148,820,161,860,160,868,211,795,211,755,168]],
  [1112,121,1078,119, .66,[1092,130,1114,116,1132,126,1160,143,1215,140,1210,206,1145,206,1089,146]],
  [1501,103,1461,95, .73,[1478,120,1497,98,1526,111,1556,127,1601,120,1600,201,1530,201,1473,135]]
 ];
 function tyrant(g,n,t){
  const [x,y,w,h,W,H]=bodyCell(9,n),[hx,hy,nx,ny,close,jaw]=skulls[n];
  const cock=ramp(t,-.29,-.121),lunge=ramp(t,-.112,.018),release=ramp(t,.065,.32);
  const back=cock*(1-lunge),thrust=lunge*(1-release);
  const snap=ramp(t,-.05,.012)*(1-ramp(t,.101,.3));
  // Brace, extend the neck, then follow through over the front foot.
  g.save();g.translate(-.05*back+.162*thrust,.029*thrust);
  around(g,.06,-.15,-.152*back+.211*thrust);
  g.scale(1/w,1/w);g.translate(-x-w*.5,-y-h);
  const original=()=>{
   g.save();g.translate(x+w*.5,y+h);clipAnimal({id:9,stage:n},w,h,g);
   g.drawImage(images.kings,x,y,w,h,-w*.5,-h,w,h);g.restore()
  };
  // Use an overlapping strip at the nape so a small tilt cannot open a seam.
  const edge=nx-.042*w;
  g.save();g.beginPath();g.rect(x,y,nx-x+.025*w,h);g.clip();original();g.restore();
  around(g,nx,ny,-.073*back+.122*thrust);
  g.beginPath();g.rect(edge,y-1,x+w-edge+1,h+2);g.clip();
  g.save();g.beginPath();g.ellipse(hx-w*.047,hy+w*.039,w*.096,w*.103,0,0,Math.PI*2);g.clip();original();g.restore();
  g.save();around(g,hx,hy,-close*snap);
  path(g,jaw);g.clip();original();g.restore();
  // Keep the cheek and throat behind the hinge as the mandible rotates.
  g.beginPath();g.rect(x-1,y-1,w+2,h+2);
  const cutX=hx-w*.027;
  g.moveTo(cutX,jaw[3]);for(let i=2;i<=12;i+=2)g.lineTo(jaw[i],jaw[i+1]);
  g.lineTo(hx+w*.047,jaw[13]);g.quadraticCurveTo(cutX,hy+w*.084,cutX,jaw[3]);g.closePath();g.clip('evenodd');original();
  g.restore()
 }
 // Shoulder pivot and the top and bottom edges of the extended forelimb.
 const hunters=[
  [[124,43,609,269],414,172,[402,171,447,165,476,115,563,80,608,88,608,192,499,184,422,192]],
  [[797,18,1446,286],1183,166,[1163,145,1254,127,1323,97,1376,60,1444,72,1444,185,1310,162,1182,196,1161,181]],
  [[45,310,717,596],399,467,[386,453,452,447,547,419,604,349,713,354,715,478,530,478,407,490,384,480]],
  [[742,291,1506,610],1150,469,[1135,454,1208,442,1301,419,1379,337,1505,330,1505,470,1348,480,1154,492,1129,487]],
  [[7,614,969,1001],537,819,[517,798,641,789,687,784,813,663,963,652,965,844,694,856,536,843,509,830]]
 ];
 function hunter(g,n,t,hits){
  const [b,hx,hy,arm]=hunters[n],w=b[2]-b[0],h=b[3]-b[1];
  const leap=ramp(t,-.129,-.014),returning=ramp(t,.038,.161);
  const extension=leap-returning,up=Math.sin(Math.PI*sat((t+.137)/.298));
  const alt=hits%2===0?-1:1;
  if(t<-.102||t>.107){
   const load=t<0?ramp(t,-.18,-.102):1-ramp(t,.107,.20);
   const push=t<0?ramp(t,-.135,-.102):1-ramp(t,.107,.14);
   g.save();g.translate((t<0?-.048:.042)*load+.085*push,-up*.11);
   around(g,.015,-.12,load*(t<0?.099:.059)+.12*push);rest(g,1,n);g.restore()
  }else{
   const angle=alt*mix(-.24,.41,ramp(t,-.053,.048));
   const scale=1.2/w;
   g.save();g.translate(.163*extension,-.046-.121*up);
   g.rotate(.15*Math.sin(t*15));
   g.scale(scale,scale);g.translate(-b[0]-w*.5,-b[3]);
   const pose=()=>crop(g,images.rake,b,b[0],b[1],w,h);
   g.save();path(g,arm);g.rect(b[0],b[1],w,h);g.clip('evenodd');pose();g.restore();
   around(g,hx,hy,angle);path(g,arm);g.clip();pose();
   g.restore()
  }
  // Three tapered claw trails. The second hit is the reverse stroke.
  if(t<-.046||t>.139)return;
  const swipe=ramp(t,-.046,.054),fade=1-ramp(t,.034,.139);
  g.save();g.globalAlpha*=fade*sat(swipe*5);g.translate(.661,-.431);g.scale(1,alt);
  for(let i=-1;i<=1;i++){
   const point=u=>[.075*Math.sin(Math.PI*u)-.104*u+i*.054,-.24+u*.509+i*.046];
   const from=sat(swipe-.74*fade);
   g.beginPath();
   for(let j=0;j<=16;j++){const [x,y]=point(mix(from,swipe,j/16));g.lineTo(x,y)}
   for(let j=16;j>=0;j--){const [x,y]=point(mix(from,swipe,j/16));g.lineTo(x+.025*Math.sin(j*Math.PI/16)*swipe,y)}
   g.fillStyle='#fffcdf';g.strokeStyle='#ff9e2e';g.lineWidth=.006;g.stroke();g.fill()
  }
  g.restore()
 }
 // Articulated pieces share the sprite's ground anchor. Each joint has a
 // small overlap on its body side, so the socket stays covered in motion.
 function part(g,paint,points,px,py,angle,pad=0,radius=.228){
  if(!angle){paint();return}
  const clip=new Path2D();clip.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)clip.lineTo(points[i],points[i+1]);
  clip.closePath();
  const base=new Path2D(clip);base.rect(-2,-2,4,4);
  g.save();g.clip(base,'evenodd');paint();g.restore();
  // Fill only the wedge swept out between the old and new joint edges.
  // Keep this behind the moving silhouette, so a wingtip never doubles.
  g.save();g.beginPath();g.arc(px,py,radius,0,Math.PI*2);g.clip();
  g.clip(clip);around(g,px,py,angle);g.clip(base,'evenodd');
  around(g,px,py,-angle*.52);paint();
  around(g,px,py,-angle*.48);paint();
  g.restore();
  g.save();around(g,px,py,angle);
  if(pad){
   const socket=new Path2D();socket.arc(px,py,pad,0,Math.PI*2);
   g.save();g.clip(socket);paint();g.restore()
  }
  g.clip(clip);paint();g.restore()
 }
 function pulse(t,start,peak,end,back){
  return ramp(t,start,peak)*(1-ramp(t,end,back))
 }
 function gleam(g,x,y,r,color){
  g.save();g.translate(x,y);g.scale(r,r);
  g.fillStyle=color;path(g,[-1,0,-.2,-.15,0,-1.46,.21,-.17,1,0,.2,.16,0,1.46,-.16,.19]);g.fill();
  g.restore()
 }
 function streak(g,x,y,cx,cy,X,Y,w,color){
  g.save();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,X,Y);
  g.quadraticCurveTo(cx,cy+w,x,y);g.fillStyle=color;g.fill();g.restore()
 }
 function dust(g,t,x,scale=1){
  if(t<0||t>.31)return;
  const p=t/.31;
  g.save();g.translate(x,0);g.scale(scale,scale);g.globalAlpha*=Math.sin(Math.PI*p)*.72;
  for(let i=0;i<11;i++){
   const d=Math.sin(i*2.4),q=.1+((i*31)%10)*.024;
   g.fillStyle=i%2?'#e6c386b9':'#ffdf9ec9';g.beginPath();
   g.ellipse(d*(.06+p*q),-.6*q*4*p*(1-p),.033*(1-p),.022*(1-p),d,0,Math.PI*2);g.fill()
  }
  g.restore()
 }
 // Fangs atlas. The mouth coordinates are in sheet space. Swing only
 // the mandible, leaving the nose and the two upper canines stationary.
 const wolves=[
  [201,52,564,266,467,157,513,164,499,199,454,177],
  [772,42,1275,280,1161,138,1217,142,1204,188,1144,155],
  [53,335,680,632,546,438,605,439,590,494,526,457],
  [700,318,1378,632,1251,422,1313,425,1302,483,1232,453],
  [105,652,1307,1086,1077,832,1167,833,1149,910,1046,870]
 ];
 function snapJaw(g,art,box,m,angle){
  const [x,y,X,Y]=box,w=X-x,h=Y-y;
  const [hx,hy,tx,ty,bx,by,ax,ay]=m;
  g.save();g.translate(-.5,-h/w);g.scale(1/w,1/w);g.translate(-x,-y);
  const draw=()=>crop(g,art,box,x,y,w,h);
  if(art===images.pack2){
   g.translate(x+w*.5,Y);clipAnimal({id:7,stage:crocHinges.indexOf(m)},w,h,g);g.translate(-x-w*.5,-Y)
  }
  g.save();around(g,hx,hy,angle);
  const chin=art===images.fangs?[bx+7,by+2,bx-10,by+3,ax,ay+7]:[bx+14,by+4,bx-10,by+7,ax,ay];
  path(g,[ax,ay,hx,hy,tx+6,ty,...chin]);g.clip();draw();g.restore();
  const edge=hx+(tx-hx)*.078;
  const cut=art===images.fangs?[hx,ay+7]:[edge,ay+4];
  path(g,[edge,hy,tx+6,ty,chin[0],chin[1],chin[2],chin[3],...cut]);g.rect(x-1,y-1,w+2,h+2);g.clip('evenodd');draw();
  g.restore()
 }
 function wolf(g,n,t,hits){
  const wind=pulse(t,-.26,-.136,-.136,-.041),pounce=pulse(t,-.145,-.009,.033,.211);
  const leap=Math.sin(Math.PI*sat((t+.154)/.38));
  const howl=hits%4===0?pulse(t,.132,.23,.265,.344):0;
  if(t<-.113||t>.126){
   const ready=t<0?wind:pulse(t,.08,.13,.146,.272);
   g.save();g.translate(-.048*wind+.09*pounce,-.11*leap);
   around(g,.11,-.087,ready*.097-.20*howl);
   rest(g,0,n);g.restore();
   if(howl){
    g.save();g.globalAlpha*=howl*.77;
    for(let i=0;i<3;i++){
     g.beginPath();g.arc(.34,-.44,.21+i*.069,-1.03,-.06);g.lineWidth=.011;g.strokeStyle='#d7ffff';g.stroke()
    }
    g.restore()
   }
   dust(g,t-.139,.22,.72);return
  }
  const data=wolves[n],scale=[1.18,1.24,1.32,1.34,1.43][n];
  g.save();g.translate(.043+.143*pounce,-(.07+.061*n/4)*leap);
  around(g,0,-.28,.13*Math.sin(14*t)+.084);
  g.scale(scale,scale);
  snapJaw(g,images.fangs,data,data.slice(4),-.92*pulse(t,-.038,.014,.054,.119));
  g.restore()
 }
 // Triceratops braces its rear legs and drops the frill, bringing the
 // horns parallel with the ground before the forward drive.
 function horns(g,n,t,hits){
  const ready=pulse(t,-.34,-.155,-.13,-.018),drive=pulse(t,-.152,-.012,.057,.34);
  const thrust=hits%4===1;
  g.save();g.translate(-.069*ready+(thrust?.207:.165)*drive,-.044*Math.sin(Math.PI*sat((t+.143)/.195)));
  around(g,-.23,-.05,.029*ready-.041*drive);
  const head=()=>rest(g,2,n);
  const px=n===0?-.018:.014;
  part(g,head,[-.48,-.96,.96,-.96,.96,-.141,.34,-.174,.157,-.34,.02,-.35,-.177,-.48],px,-.37,
   -.098*ready+(.31+.055*n)*pulse(t,-.165,-.021,.025,.235)-.069*pulse(t,.065,.16,.174,.32),.101,.25);
  g.restore();
  if(thrust){
   dust(g,t+.165,-.285,1.25);dust(g,t,.25,1);
   if(t>=-.095&&t<.175){
    g.save();g.globalAlpha*=pulse(t,-.095,-.012,.02,.175);
    for(let i=0;i<3;i++)streak(g,-.59,-.25-i*.062,-.3,-.21-i*.08,-.014,-.24-i*.061,.015,'#ffdb85');
    g.restore()
   }
  }
 }
 // A side view of the head and tusks. On the stomp beat the leading
 // foot lifts first, then takes the full weight of the landing.
 function mammoth(g,n,t,hits){
  const stomp=hits%3===0;
  const lift=pulse(t,-.40,-.186,-.152,0),thrust=pulse(t,-.17,0,.052,.375);
  const foot=pulse(t,-.31,-.152,-.123,0);
  g.save();g.translate(-.05*lift+(stomp?.132:.175)*thrust,-(stomp?.103:.014)*lift);
  around(g,-.27,-.05,(stomp?-.19:.06)*lift-(stomp?-.026:.09)*thrust);
  const body=()=>rest(g,4,n);
  around(g,-.22,-.04,-.067*foot);
  part(g,body,[-.048,-.897,.78,-.897,.78,-.103,.315,-.121,.207,-.24,.056,-.315],.115,-.389,
   (stomp?-.222:.133)*lift+(stomp?.143:-.206)*thrust,.125,.393);
  g.restore();
  if(stomp)dust(g,t,.15,1.53);
  else if(t>-.084&&t<.17){
   g.save();g.globalAlpha*=pulse(t,-.084,.011,.039,.17);
   streak(g,.377,-.205,.712,-.197,.695,-.65,.066,'#ffdb87');
   streak(g,.452,-.225,.727,-.268,.678,-.578,.019,'#fffcce');g.restore()
  }
 }
 // The sabers lead a high arcing leap and a two-tooth downward strike.
 function cat(g,n,t){
  const crouch=pulse(t,-.285,-.165,-.16,-.064);
  const reach=pulse(t,-.163,.002,.039,.308);
  const arc=Math.sin(Math.PI*sat((t+.166)/.247));
  const down=pulse(t,-.087,.01,.047,.218);
  g.save();g.translate(.205*reach-.066*crouch,-.163*arc);
  around(g,-.14,-.22,.094*crouch-.19*arc+.19*down);
  const chest=()=>rest(g,10,n);
  part(g,chest,[.03,-.86,.87,-.86,.87,-.163,.355,-.218,.196,-.324,.056,-.34],.215,-.37,-.221*arc+.28*down,.094,.374);
  g.restore();
  if(t>-.092&&t<.171){
   g.save();g.globalAlpha*=pulse(t,-.092,.006,.031,.171);
   for(let i=0;i<2;i++){
    const x=.609+.073*i;
    streak(g,x-.026,-.561,x+.12,-.362,x-.042,-.206,.052,'#fff0ac');
    gleam(g,x-.018,-.245,.039,'#fffde8')
   }
   g.restore()
  }
  dust(g,t-.086,.264,.76)
 }
 const crocHinges=[
  [135,887,174,886,168,905,117,897],
  [369,872,416,868,411,898,343,885],
  [607,873,668,866,662,899,586,881],
  [861,858,939,852,929,898,834,875],
  [1158,845,1241,834,1238,903,1120,872]
 ];
 function croc(g,n,t){
  const pull=pulse(t,-.31,-.164,-.152,-.028),bite=pulse(t,-.146,-.006,.082,.31);
  const lock=pulse(t,-.043,.008,.126,.286);
  const shake=Math.sin(t*69)*pulse(t,.017,.055,.11,.218);
  const [x,y,w,h]=bodyCell(7,n);
  const tail=()=>{
   snapJaw(g,images.pack2,[x,y,x+w,y+h],crocHinges[n],-(.638+n*.041)*lock)
  };
  g.save();g.translate(-.076*pull+.206*bite+shake*.016,-.026*bite);
  around(g,.083,-.173,-.105*pull+.012*bite+.058*shake);
  part(g,tail,[-.66,-.62,-.376,-.559,-.32,-.26,-.35,-.146,-.42,-.049,-.66,.025],-.351,-.19,.183*bite-.141*pull,.074);
  g.restore()
 }
 // Place the coil seam just above the rear loop. The head, mouth and
 // forked tongue swing together, independently of the resting loops.
 const coils=[
  [129,443,[53,422,24,273,313,282,311,465,152,445,113,442,106,423]],
  [332,411,[202,417,185,201,534,204,554,422,381,420,342,400,321,417,304,416]],
  [578,403,[413,412,360,122,836,119,896,402,647,406,600,371,551,414]],
  [834,395,[617,401,589,132,1198,145,1298,398,905,398,856,366,802,406]],
  [1126,401,[856,400,790,68,1560,92,1567,391,1192,395,1141,372,1094,413,1058,400]]
 ];
 function neck(g,id,n,t){
  const snake=id===5;
  const [x,y,w,h]=bodyCell(id,n),ratio=h/w;
  const bend=snake?pulse(t,-.302,-.144,-.119,-.007):pulse(t,-.421,-.231,-.186,-.027);
  const extend=snake?pulse(t,-.119,-.003,.044,.287):pulse(t,-.20,.006,.082,.411);
  g.save();
  if(snake){
   const [sx,sy,outline]=coils[n];
   g.translate(.067*extend-.028*bend,0);
   part(g,()=>rest(g,id,n),outline.map((v,i)=>i%2?(v-y-h)/w:(v-x)/w-.5),
    (sx-x)/w-.5,(sy-y-h)/w,-.272*bend+.574*extend,.106,.112)
  }else{
   const tip=pulse(t,-.145,.023,.072,.324);
   const jointY=-ratio*.692;
   const upper=()=>part(g,()=>rest(g,id,n),[-.55,-1.5,1,-1.5,1,jointY,-.55,jointY],
    .252,jointY,.11*bend+.377*tip,.081);
   g.translate(.047*extend,0);
   part(g,upper,[-.3,-1.45,1.12,-1.45,1.12,-ratio*.37,.165,-ratio*.37,.066,-ratio*.519],
    .202,-ratio*.44,-.17*bend+.536*extend,.094,.208)
  }
  g.restore();
  if(snake&&t>=-.067&&t<.136){
   g.save();g.globalAlpha*=pulse(t,-.067,.006,.023,.136);
   const x=.634;
   for(let i=0;i<2;i++){
    streak(g,x-.178,-.487+.053*i,x-.074,-.426+.053*i,x+.091,-.362+.053*i,.022,'#edffb0')
   }
   g.restore()
  }else if(!snake&&t>=-.18&&t<.143){
   g.save();g.globalAlpha*=pulse(t,-.18,-.04,.028,.143);
   streak(g,.277,-.892,.694,-.82,.733,-.314,.035,'#ffdf78');
   streak(g,.162,-.883,.577,-.856,.702,-.366,.016,'#fff8db');g.restore()
  }
 }
 // Primary tongue tether and volley launch points are measured from
 // the actor, not the middle of its selection circle.
 function frog(g,n,t){
  const brace=pulse(t,-.281,-.151,-.136,-.033),spring=pulse(t,-.157,-.037,.021,.256);
  g.save();g.translate(.066*spring-.041*brace,-.043*spring);
  around(g,-.26,-.12,.084*brace-.047*spring);
  around(g,.147,-.312,.093*brace-.081*spring);rest(g,3,n);
  g.restore()
 }
 // Upper wing outline and shoulder joint in the original flight atlas.
 const wings=[
  [100,688,[17,640,64,642,89,652,99,672,115,690,89,699,68,703,17,714]],
  [326,674,[211,599,279,601,316,622,333,659,341,673,307,676,279,699,242,697,211,707]],
  [570,649,[430,564,510,563,550,588,578,619,589,648,542,657,505,687,430,681]],
  [815,640,[670,530,775,528,819,575,825,610,834,635,783,644,738,677,662,690]],
  [1100,625,[922,496,1054,488,1116,561,1094,612,1123,632,1064,642,1003,681,920,680]]
 ];
 function flyer(g,n,t){
  const [x,y,w,h]=bodyCell(6,n),[sx,sy,p]=wings[n];
  const up=pulse(t,-.339,-.174,-.144,-.026),dive=pulse(t,-.14,.018,.039,.319);
  const flop=pulse(t,.108,.229,.234,.341);
  const wing=p.map((v,i)=>i%2?(v-y-h)/w:(v-x)/w-.5);
  g.save();g.translate(.107*dive-.035*up,-.073*up+.048*dive-.022*flop);
  around(g,0,-.25,-.128*up+.165*dive);
  part(g,()=>rest(g,6,n),wing,(sx-x)/w-.5,(sy-y-h)/w,.464*up-.758*dive+.159*flop,.059,.06);
  g.restore()
 }
 function feather(g,x,y,X,Y,u,fan=0){
  if(u<=0||u>=1)return;
  const dx=X-x,dy=Y-y;
  const arc=fan*37-17;
  const px=x+dx*u,py=y+dy*u+arc*Math.sin(Math.PI*u);
  g.save();
  g.translate(px,py);g.rotate(Math.atan2(dy+arc*Math.PI*Math.cos(Math.PI*u),dx));
  const s=Math.min(1.23,Math.max(.72,Math.hypot(dx,dy)/214));g.scale(s,s);
  streak(g,-80,0,-36,-6,6,0,9,'#bcfaff8a');
  g.beginPath();g.moveTo(-22,0);g.quadraticCurveTo(-9,-17,19,-1);
  g.quadraticCurveTo(-9,15,-22,0);
  const light=g.createLinearGradient(0,-9,0,8);
  light.addColorStop(0,'#74ecff');light.addColorStop(.5,'#fff');light.addColorStop(1,'#8256e6');
  g.fillStyle=light;g.fill();g.strokeStyle='#56d4fc';g.lineWidth=1.25;g.stroke();
  g.strokeStyle='#f2fdff';g.beginPath();g.moveTo(-32,.5);g.lineTo(18,-1);g.stroke();
  for(let j=0;j<4;j++){
   g.beginPath();g.moveTo(-16+j*6,0);g.lineTo(-21+j*6,6);g.stroke()
  }
  g.restore()
 }
 function tongue(g,x,y,X,Y,progress){
  if(progress<=0)return;
  const u=sat(progress),tx=mix(x,X,u),ty=mix(y,Y,u);
  const dist=Math.hypot(X-x,Y-y);
  const w=Math.min(15,Math.max(7,dist*.048));
  g.save();g.lineCap='round';
  for(const [c,r] of [['#6c1031',1],['#ec3d69',.76],['#ff8c98',.41],['#ffdbba',.12]]){
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+tx)/2,(y+ty)/2+dist*.163*(1.16-u),tx,ty);
   g.lineWidth=w*r;g.strokeStyle=c;g.stroke()
  }
  g.translate(tx,ty);g.rotate(Math.atan2(Y-y,X-x));
  g.fillStyle='#ff7484';g.strokeStyle='#8c2247';g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,w*.98,w*.68,0,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle='#ffe7bc';g.beginPath();g.ellipse(w*.24,-w*.22,w*.41,w*.14,0,0,Math.PI*2);g.fill();g.restore()
 }
 const scratch=document.createElement('canvas');
 scratch.width=640;scratch.height=400;
 const brush=scratch.getContext('2d');
 function draw(g,id,n,w,pose,tint){
  const {t,hits}=pose;
  brush.clearRect(0,0,640,400);
  brush.save();brush.translate(297,329);brush.scale(326,326);
  switch(id){
   case 0:wolf(brush,n,t,hits);break;
   case 1:hunter(brush,n,t,hits);break;
   case 2:horns(brush,n,t,hits);break;
   case 3:frog(brush,n,t);break;
   case 4:mammoth(brush,n,t,hits);break;
   case 5:case 11:neck(brush,id,n,t);break;
   case 6:flyer(brush,n,t);break;
   case 7:croc(brush,n,t);break;
   case 8:ankylosaurus(brush,n,t);break;
   case 9:tyrant(brush,n,t);break;
   case 10:cat(brush,n,t);break
  }
  if(tint){
   brush.globalCompositeOperation='source-atop';
   const light=brush.createLinearGradient(-.5,-.7,.1,0);
   light.addColorStop(0,tint+'bc');light.addColorStop(.6,tint+'32');light.addColorStop(1,tint+'87');
   brush.fillStyle=light;brush.fillRect(-1,-1.1,2.1,1.4)
  }
  brush.restore();
  const s=w/326;
  g.drawImage(scratch,-297*s,-329*s,640*s,400*s)
 }
 function pose(id,t,hits){
  if(artReady(id)&&t>=-timings[id][0]&&t<timings[id][1])return {t,hits}
 }
 function demo(id,t,events){
  if(!artReady(id)||minimized())return;
  const e=events.find(e=>e.kind==='strike'&&t-e.at>=-timings[id][0]&&t-e.at<timings[id][1]);
  return e&&pose(id,t-e.at,e.h)
 }
 function aimAt(state,a,attacking,clock){
  // Measure the actual cooldown drain so slows and haste affect anticipation.
  if(!timings[a.id])return;
  if(state.time<clock&&a.cool<state.cool){
   const rate=(state.cool-a.cool)/(clock-state.time);
   if(rate>=.5&&rate<7)state.rate=rate
  }
  state.time=clock;state.cool=attacking?a.delay:a.cool;
  if(attacking)state.impact=clock
 }
 function battle(a,state,clock,over){
  if(!state||!artReady(a.id)||summoned(a)||a.frozen>0)return;
  const rate=state.rate||1,[wind,follow]=timings[a.id];
  const period=a.delay/rate;
  const stretch=Math.min(1,period/(wind+follow));
  const elapsed=clock-state.impact;
  if(elapsed>=0&&elapsed<follow*stretch)return pose(a.id,elapsed/stretch,a.hits);
  const b=state.target;
  if(over||!b||b.hp<=0)return;
  // Mirror rivalReach for visual prediction only. Impact always comes from onAim.
  const gap=distance(a,b)-(a.range+b.size*.24/1.23);
  const close=u=>u.moving?(u.stealth?Math.min(u.speed,115):u.speed)*(u.slow>0?.62:1):0;
  const eta=Math.max(0,a.cool/rate,gap/Math.max(1,close(a)+close(b)));
  return pose(a.id,-eta/stretch,a.hits+1)
 }
 return {draw,rest,pose,demo,aimAt,battle,artReady,feather,tongue}
})();

// A shared clock lines up the three contact frames for side-by-side review.
function attackShow(tour=false){
 const groups=[
  ['Hunters',[[0,'Running bite','ice'],[10,'Saber pounce','oak'],[7,'Jaw snap','arena']]],
  ['Giants',[[2,'Horn charge','arena'],[4,'Tusk sweep','ice'],[11,'Neck slam','oak']]],
  ['Specialists',[[3,'Tongue lash','oak'],[5,'Coiled strike','cinder'],[6,'Feather volley','ice']]],
  ['Original trio',[[8,'Tail sweep','oak'],[9,'Crushing bite','cinder'],[1,'Claw rake','ice']]]
 ];
 modal(`<section class="strikeStudio packStudio">
 <div class="strikeTop">${emblem(12,68)}<div><span class="tag">Prehistoric · Field Guide</span><h2>Signature attacks</h2></div>
 <div class="strikeSwitch" id="formPicker">${stages.map((s,n)=>`<button data-form="${n}">${s}</button>`).join('')}</div></div>
 <nav class="strikeGroups" aria-label="Attack groups">
  <div class="strikeSwitch">${groups.map(([label],i)=>`<button data-pack="${i}">${label}</button>`).join('')}</div>
  <button id="strikeTour" class="pill dark" title="Cycle through all four groups">Auto tour</button>
 </nav>
 <div class="strikeStages" id="packStage"></div>
 <div class="strikeControls">
 <button class="pill" id="strikePlay"></button>
 <div class="strikeSwitch" id="strikeRates"><button data-rate=".25">¼×</button><button data-rate=".5">½×</button><button data-rate="1">1×</button></div>
 <label><span>Windup</span><b>Impact</b><span>Recovery</span><input type="range" value="0" min="0" max="1200" step="1" aria-label="Attack timeline" id="strikeTime"></label>
 <button class="pill dark" id="strikeTarget">Targets</button>
 </div></section>`,true,()=>journalOpen());
 let views,actors;
 const scene=preview={rate:.5,stage:2,paused:minimized(),elapsed:minimized()?.6:0,hits:1,targets:true,page:0,tour:tour&&!minimized()};
 const holder=$('packStage'),cycle=$('strikeTour');
 const timeline=$('strikeTime'),toggle=$('strikePlay'),target=$('strikeTarget');
 const choose=(q,test)=>panel.querySelectorAll(q).forEach(el=>el.setAttribute('aria-pressed',test(el)));
 function controls(){
  toggle.textContent=scene.paused?'▶  Play':'Ⅱ  Pause';
  target.setAttribute('aria-pressed',scene.targets);
  cycle.setAttribute('aria-pressed',scene.tour);
  choose('[data-pack]',el=>Number(el.dataset.pack)===scene.page);
  choose('[data-rate]',el=>Number(el.dataset.rate)===scene.rate);
  choose('[data-form]',el=>Number(el.dataset.form)===scene.stage)
 }
 function group(i){
  scene.page=i;scene.hits=1;actors=groups[i][1];
  holder.innerHTML=actors.map(([id,title,place])=>`<section style="--scene:var(--${place})"><div class="tag">${title}</div><h3>${beasts[id][0]}</h3><canvas width="648" height="720" role="img" aria-label="${beasts[id][0]} · ${title}"></canvas></section>`).join('');
  views=Array.from(holder.querySelectorAll('canvas'),el=>el.getContext('2d'));
  controls();paint()
 }
 function stake(g,x,y,size,time,height){
  const u=Math.max(0,time);
  const clearance=Math.max(0,(427-x)/size-.138);
  const angle=Math.min(clearance/height,1.06*Math.sin(21*u)*Math.exp(-u*8));
  g.save();g.translate(x,y);g.scale(size,size);g.rotate(angle);
  g.lineWidth=.011;g.strokeStyle='#321612';
  const wood=g.createLinearGradient(-.034,0,.033,0);
  wood.addColorStop(0,'#9a522d');wood.addColorStop(.42,'#edb062');wood.addColorStop(1,'#6e361e');
  g.fillStyle=wood;g.fillRect(-.031,-height,.062,height);g.strokeRect(-.031,-height,.062,height);
  g.translate(0,-height);g.scale(.78,1);
  const disc=(r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()};
  disc(.161,'#341918');disc(.152,'#ac561f');g.translate(-.014,-.005);
  disc(.151,'#ffe299');disc(.138,'#5a2a18');disc(.126,'#a32e18');disc(.097,'#ffdb8f');
  disc(.07,'#b1361b');disc(.041,'#ffe6ae');disc(.022,'#c13a1d');
  g.restore()
 }
 function contact(g,x,y,size,t){
  if(t<0||t>.29)return;
  const q=t/.29;
  g.save();g.translate(x,y);g.scale(size,size);
  g.globalAlpha=(1-q)**2;
  const light=g.createRadialGradient(0,0,0,0,0,.19);
  light.addColorStop(0,'#fffadb');light.addColorStop(.22,'#ffd170bd');light.addColorStop(1,'#ff6e1000');
  g.fillStyle=light;g.fillRect(-.2,-.2,.4,.4);
  for(let j=0;j<15;j++){
   g.save();g.rotate(j*2.4);
   const d=(.07+.245*q)*(1+.33*Math.cos(7*j));
   g.fillStyle=j%3?'#fffacc':'#ffb443';
   g.beginPath();g.moveTo(d-.051,0);g.lineTo(d,.011);g.lineTo(d+.06*(1-q),0);g.lineTo(d,-.011);g.fill();g.restore()
  }
  g.restore()
 }
 // Each target meets the attacking limb at its own height and reach.
 const aim=[[.725,.437],[.755,.39],[.744,.422],[0,.42],[.652,.46],[.689,.448],
  [0,.49],[.662,.323],[.755,.33],[.66,.33],[.652,.374],[.706,.535]];
 function paint(){
  const t=scene.elapsed-.6,n=scene.stage;
  timeline.value=Math.round(scene.elapsed*1000);
  for(let j=0;j<3;j++){
   const id=actors[j][0],g=views[j],ranged=id===3||id===6;
   const w=ranged?151+n*12:id===0?193+n*13:id===8?198+n*10:203+n*15;
   const x=ranged?120:id===8?187:Math.max(174,208-w*.17),y=337+n*5;
   const [reach,height]=aim[id],point=ranged?305:Math.min(366,x+w*reach);
   const lift=id===6?55+6*Math.cos(t*6):1.6*Math.cos(t*6);
   const marks=[[point,y,w,t,height]];
   if(ranged)for(const side of [-1,1]){
    marks.push([370,y+side*76-21,w*.69,id===3?t-(side===1?2:1)*webHopTime:t,.45])
   }
   g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,432,480);
   g.save();
   const shade=(a,b,r)=>{g.beginPath();g.ellipse(a,b,r,r*.203,0,0,Math.PI*2);g.fillStyle='#10162070';g.fill()};
   shade(x,y,w*.423);
   if(scene.targets)for(const m of marks){shade(m[0],m[1],m[2]*.11);stake(g,...m)}
   g.translate(x,y-lift);g.scale(w,w);
   g.shadowColor='#14140699';g.shadowBlur=8;g.shadowOffsetY=4;
   const motion=strikes.pose(id,t,scene.hits);
   if(motion)strikes.draw(g,id,n,1,motion);else strikes.rest(g,id,n);
   g.restore();
   g.save();g.globalAlpha*=abilityFX.opacity/100;
   let fx=x+.36*w,fy=y-lift-.467*w;
   for(const [i,[X,base,size,age,h]] of marks.entries()){
    const Y=base-h*size;
    if(id===3){
     if(!i)strikes.tongue(g,fx,fy,X,Y,age<0?unit(1+age/.13):1-unit((age-.036)/.18));
     else webThread(g,fx,fy,X,Y,t+webHopTime,i);
     fx=X;fy=Y
    }else if(id===6)strikes.feather(g,x+w*.2,y-lift-w*.36,X,Y,unit(1+t/.18),[0,-1,1][i]);
    if(scene.targets)contact(g,X-.028*size,Y,size*.65,age)
   }
   g.restore()
  }
 }
 scene.paint=paint;scene.controls=controls;scene.choose=group;
 function tick(now){
  if(scene!==preview||scene.paused)return;
  scene.elapsed+=Math.min(.064,(now-scene.last)/1000)*scene.rate;
  if(scene.elapsed>=1.2){
   scene.elapsed-=1.2;scene.hits++;
   if(scene.tour&&scene.hits>2)group((scene.page+1)%groups.length)
  }
  scene.last=now;paint();scene.frame=requestAnimationFrame(tick)
 }
 function pause(value){
  cancelAnimationFrame(scene.frame);scene.paused=value;controls();
  if(!value){scene.last=performance.now();scene.frame=requestAnimationFrame(tick)}
 }
 panel.querySelectorAll('[data-form]').forEach(el=>el.onclick=()=>{scene.stage=Number(el.dataset.form);controls();paint()});
 panel.querySelectorAll('[data-rate]').forEach(el=>el.onclick=()=>{scene.rate=Number(el.dataset.rate);controls()});
 toggle.onclick=()=>pause(!scene.paused);
 target.onclick=()=>{scene.targets=!scene.targets;controls();paint()};
 cycle.onclick=()=>{scene.tour=!scene.tour;controls()};
 panel.querySelectorAll('[data-pack]').forEach(el=>el.onclick=()=>{
  scene.tour=false;if(!scene.paused)scene.elapsed=0;group(Number(el.dataset.pack))
 });
 timeline.oninput=()=>{pause(true);scene.elapsed=Number(timeline.value)/1000;paint()};
 group(0);pause(scene.paused);
 Promise.all(['armor','kings','pivot','turn','rake','pack','pack2','fangs'].map(k=>images[k].decode())).then(()=>{if(preview===scene)paint()}).catch(()=>{})
}
