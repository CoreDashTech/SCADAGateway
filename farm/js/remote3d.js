/* 3D สั่งงานทางไกล: จำลองระบบโซลาร์ปั๊ม */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var root=$('install'); if(!root||!$('rc3d')) return;
var tabBtns=[].slice.call(root.querySelectorAll('.rbtabs button'));
var started=false, visible=false, api=null;
tabBtns.forEach(function(b){b.addEventListener('click',function(){
  visible=(b.dataset.p==='rc');
  if(visible){ if(!started){started=true; init()} else if(api){api.resize()} }
})});

/* ---------- สถานะจำลอง ---------- */
var S={t:6*60,mode:'auto',pump:false,valve:[false,false,false,false],moist:[28,55,32,68],want:[false,false,false,false],
  tank:1200,pumpWant:false,pond:120,bat:70,cloud:.2,speed:10,online:true,pumpFrac:0,solarW:0,sun:0,flowIn:0,zoneFlow:[0,0,0,0],blocked:''};
var TANK_CAP=2000, PUMP_W=180, PUMP_LPM=20, ZONE_LPM=8, BAT_WH=600;
var logEl=$('rcLog'), logs=[];
function hhmm(m){m=Math.floor(m)%1440;var h=Math.floor(m/60),mm=m%60;return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm}
function log(x){logs.unshift(hhmm(S.t)+'  '+x); logs=logs.slice(0,5); logEl.innerHTML=logs.map(function(l){return '<div>'+l+'</div>'}).join('')}
function inWin(m){var h=m/60;return (h>=5.5&&h<=8.5)||(h>=16.5&&h<=18.5)}
function sunF(m){var h=(m/60)%24; return Math.max(0,Math.sin(Math.PI*(h-6)/12))}

function step(simMin){
  var i, f=sunF(S.t); S.sun=f*(1-0.75*S.cloud); S.solarW=250*S.sun;
  var pondOK=S.pond>=30, tankPct=S.tank/TANK_CAP*100;
  if(S.mode==='auto'){
    for(i=0;i<4;i++){ if(S.moist[i]<35) S.want[i]=true; else if(S.moist[i]>60) S.want[i]=false; }
    var wasP=S.pump, wasV=S.valve.slice();
    /* วาล์ว: ดินแห้ง + ช่วงเวลารด + มีน้ำในถัง (ไหลด้วยแรงโน้มถ่วง) */
    for(i=0;i<4;i++) S.valve[i]=S.want[i]&&inWin(S.t)&&S.tank>20;
    /* ปั๊ม: เติมถังด้วยลูกลอย ต่ำกว่า 40% เริ่ม เต็ม 95% หยุด */
    if(tankPct<40) S.pumpWant=true; else if(tankPct>=95) S.pumpWant=false;
    S.pump=S.pumpWant&&pondOK;
    for(i=0;i<4;i++) if(S.valve[i]!==wasV[i]) log('อัตโนมัติ: '+(S.valve[i]?'เปิด':'ปิด')+'วาล์วโซน '+(i+1)+' (ความชื้น '+Math.round(S.moist[i])+'%)');
    if(S.pump!==wasP) log('อัตโนมัติ: '+(S.pump?'เปิดปั๊มเติมถัง':'ปิดปั๊ม')+' (ถัง '+Math.round(tankPct)+'%)');
  }
  /* ป้องกัน */
  S.blocked='';
  if(S.pump&&!pondOK){S.pump=false;S.blocked='น้ำสระต่ำกว่า 30 ซม. ระบบตัดปั๊ม'; if(!S._pl){log('⚠ '+S.blocked);S._pl=true}} else if(pondOK) S._pl=false;
  if(S.pump&&tankPct>=98){S.pump=false;S.blocked='ถังเต็ม ลูกลอยตัดปั๊ม'; if(!S._fl){log('⚠ '+S.blocked);S._fl=true}} else if(tankPct<90) S._fl=false;
  /* ไฟ */
  S.pumpFrac=0; var draw=0;
  if(S.pump){ if(S.bat>10) S.pumpFrac=1; else S.pumpFrac=S.solarW>=30?Math.min(1,S.solarW/PUMP_W):0;
    if(S.pumpFrac===0){ if(!S._sl){log('⚠ แสงน้อยและแบตต่ำ ปั๊มหยุดทำงาน');S._sl=true} } else S._sl=false;
    draw=PUMP_W*S.pumpFrac; }
  var dE=(S.solarW-draw-4)/60*simMin; S.bat=Math.max(0,Math.min(100,S.bat+dE/BAT_WH*100));
  /* น้ำ */
  S.flowIn=PUMP_LPM*S.pumpFrac; var inL=S.flowIn*simMin;
  S.pond=Math.max(0,S.pond-inL/400);
  var out=0; for(i=0;i<4;i++){ var ef=(S.valve[i]&&S.tank>1)?ZONE_LPM:0; S.zoneFlow[i]=ef; out+=ef*simMin;
    S.moist[i]=Math.max(0,Math.min(100,S.moist[i]+(ef?0.5*simMin:0)-(0.02+0.05*f)*simMin)); }
  S.tank=Math.max(0,Math.min(TANK_CAP,S.tank+inL-out));
  if(S.tank<=1&&S.valve.some(Boolean)&&!S._te){log('⚠ ถังว่าง วาล์วเปิดแต่ไม่มีน้ำ ต้องเติมถังก่อน');S._te=true} else if(S.tank>50) S._te=false;
  S.t+=simMin; if(S.t>=1440) S.t-=1440;
}

/* ---------- UI ---------- */
var valvesEl=$('rcValves');
for(var vi=0;vi<4;vi++){(function(k){var b=document.createElement('button');b.dataset.v=k;b.innerHTML='วาล์วโซน '+(k+1)+'<small>ปิด</small>';valvesEl.appendChild(b);
  b.addEventListener('click',function(){ if(!canCmd()) return; if(S.mode!=='manual'){toast('สลับเป็น "สั่งมือ" ก่อน');return} S.valve[k]=!S.valve[k]; log('สั่งมือ: '+(S.valve[k]?'เปิด':'ปิด')+'วาล์วโซน '+(k+1)); ui()})})(vi)}
function toast(x){log('ℹ '+x)}
function canCmd(){ if(!S.online){toast('ไม่มีสัญญาณเน็ต สั่งจากมือถือไม่ได้ (โหมดอัตโนมัติยังทำงานในกล่องหน้างาน)');return false} return true }
$('rcPump').addEventListener('click',function(){ if(!canCmd()) return; if(S.mode!=='manual'){toast('สลับเป็น "สั่งมือ" ก่อน');return} S.pump=!S.pump; log('สั่งมือ: '+(S.pump?'เปิด':'ปิด')+'ปั๊ม'); ui()});
[].forEach.call($('rcMode').children,function(b){b.addEventListener('click',function(){ if(!canCmd()) return; S.mode=b.dataset.m; log('เปลี่ยนเป็นโหมด'+(S.mode==='auto'?'อัตโนมัติ':'สั่งมือ')); if(S.mode==='manual'){S.pump=false;S.pumpWant=false;S.valve=[false,false,false,false]} ui()})});
$('rcCloud').addEventListener('input',function(){S.cloud=+this.value/100;$('rcCloudV').textContent=this.value});
[].forEach.call($('rcSpd').children,function(b){b.addEventListener('click',function(){S.speed=+b.dataset.s;[].forEach.call($('rcSpd').children,function(x){x.classList.toggle('on',x===b)})})});
$('rcNetBtn').addEventListener('click',function(){S.online=!S.online;this.classList.toggle('on',S.online);this.textContent=S.online?'เปิด':'ปิด';this.setAttribute('aria-pressed',S.online);log(S.online?'สัญญาณเน็ตกลับมา':'สัญญาณเน็ตหาย');ui()});
$('rcT6').addEventListener('click',function(){S.t=360});$('rcT12').addEventListener('click',function(){S.t=720});$('rcT16').addEventListener('click',function(){S.t=990});
function ui(){
  var net=$('rcNet');net.className='rc-net'+(S.online?' on':'');net.textContent=S.online?'● ออนไลน์':'● ออฟไลน์';
  [].forEach.call($('rcMode').children,function(b){b.classList.toggle('on',b.dataset.m===S.mode)});
  var pb=$('rcPump'); pb.className='rc-pump'+(S.blocked?' stop':(S.pumpFrac>0?' on':'')); pb.textContent=S.blocked?'ปั๊มถูกตัด: น้ำสระต่ำ':(S.pump?(S.pumpFrac>0?'ปั๊มน้ำ: ทำงาน':'ปั๊มน้ำ: เปิดแต่ไฟไม่พอ'):'ปั๊มน้ำ: หยุด'); pb.disabled=(S.mode!=='manual'||!S.online);
  [].forEach.call(valvesEl.children,function(b,k){b.classList.toggle('on',S.valve[k]);b.querySelector('small').textContent=(S.valve[k]?'เปิด':'ปิด')+' · ดิน '+Math.round(S.moist[k])+'%';b.disabled=(S.mode!=='manual'||!S.online)});
  var g=function(id,txt,pct){$('g'+id).textContent=txt;$('b'+id).style.width=Math.max(0,Math.min(100,pct))+'%'};
  g('Tank',Math.round(S.tank/TANK_CAP*100)+'%',S.tank/TANK_CAP*100);g('Pond',Math.round(S.pond)+' ซม.',S.pond/150*100);g('Bat',Math.round(S.bat)+'%',S.bat);g('Sol',Math.round(S.solarW)+' W',S.solarW/250*100);
  $('rcHud').innerHTML='เวลา '+hhmm(S.t)+' · แดด '+Math.round(S.sun*100)+'%<br>ถัง '+Math.round(S.tank)+' ลิตร · ปั๊ม '+Math.round(S.flowIn)+' ล./นาที';
}

/* ---------- 3D (เสมือนจริง · แบบในคลิป) ---------- */
function init(){
  var box=$('rc3d');
  if(!window.THREE||!THREE.OrbitControls){$('rc3dmsg').hidden=false;return}
  var R; try{R=new THREE.WebGLRenderer({antialias:true})}catch(e){$('rc3dmsg').hidden=false;return}
  R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  R.outputEncoding=THREE.sRGBEncoding; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=.9;
  R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
  box.insertBefore(R.domElement,box.firstChild);
  var scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(42,1,.1,500);
  var ctl=new THREE.OrbitControls(cam,R.domElement); ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.maxPolarAngle=Math.PI*.495; ctl.maxDistance=70; ctl.minDistance=2.5;
  var hemi=new THREE.HemisphereLight(0xcfe4ff,0x6b7a4f,.7); scene.add(hemi);
  var sun=new THREE.DirectionalLight(0xfff0d0,1.6); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  var sc=sun.shadow.camera; sc.left=-30;sc.right=30;sc.top=24;sc.bottom=-24;sc.near=1;sc.far=140; sun.shadow.bias=-.0006; scene.add(sun); scene.add(sun.target);
  var M=function(c,r,m,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.85:r,metalness:m||0},o||{}))};
  function shadowed(m,c,r){m.castShadow=c!==false;m.receiveShadow=r!==false;return m}
  function CV(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
  function rnd(a){return Math.random()*a}
  function add(m,x,y,z,p){m.position.set(x,y,z);(p||scene).add(m);return m}

  /* ท้องฟ้า */
  var skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color(0x3f86d6)},bot:{value:new THREE.Color(0xd8ecff)}},
    vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,pow(clamp(h,0.,1.),.55)),1.);}'});
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(320,24,16),skyMat));
  var sunBall=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:0xfff2b0,fog:false})); scene.add(sunBall);

  /* ผังสนาม: สระ | คันดินยาว (ปั๊ม ท่อ ต้นไม้) | คูน้ำข้างคัน | นาข้าวรอบ ๆ */
  var PX0=-14,PX1=-4,PZ0=-5,PZ1=5;           /* สระ */
  var CX0=-4,CX1=24,CZ0=-3.8,CZ1=-1.5;       /* คูน้ำ */
  var BX0=-4,BX1=24;                         /* คันดิน z -1.3..1.3 */
  var rice=CV(256,256,function(g,w,h){g.fillStyle='#63a43f';g.fillRect(0,0,w,h);for(var x=0;x<w;x+=16){g.fillStyle='rgba(30,100,30,.18)';g.fillRect(x,0,5,h);g.fillStyle='rgba(150,205,110,.12)';g.fillRect(x+7,0,3,h)}for(var i=0;i<1600;i++){g.fillStyle='rgba(40,120,30,.3)';g.fillRect(rnd(w),rnd(h),1.5,5)}});
  rice.repeat.set(.12,.12);
  var gs=new THREE.Shape(); gs.moveTo(-100,-70);gs.lineTo(100,-70);gs.lineTo(100,70);gs.lineTo(-100,70);gs.lineTo(-100,-70);
  [[PX0,PZ0,PX1,PZ1],[CX0,CZ0,CX1,CZ1]].forEach(function(a){var h=new THREE.Path();h.moveTo(a[0],a[1]);h.lineTo(a[0],a[3]);h.lineTo(a[2],a[3]);h.lineTo(a[2],a[1]);h.lineTo(a[0],a[1]);gs.holes.push(h)});
  var ground=new THREE.Mesh(new THREE.ShapeGeometry(gs),M(0xb0bfa8,1,0,{map:rice})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
  var wallM=M(0x6b4e30,1);
  function pit(x0,z0,x1,z1){var cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;
    [[cx,-.7,z0-.05,w,1.4,.1],[cx,-.7,z1+.05,w,1.4,.1],[x0-.05,-.7,cz,.1,1.4,d],[x1+.05,-.7,cz,.1,1.4,d]].forEach(function(a){var m=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),wallM);m.position.set(a[0],a[1],a[2]);m.receiveShadow=true;scene.add(m)});
    var b=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M(0x4b3a28,1));b.rotation.x=-Math.PI/2;b.position.set(cx,-1.4,cz);scene.add(b)}
  pit(PX0,PZ0,PX1,PZ1); pit(CX0,CZ0,CX1,CZ1);
  var wn=CV(256,256,function(g,w,h){g.fillStyle='#8080ff';g.fillRect(0,0,w,h);for(var i=0;i<260;i++){var x=rnd(w),y=rnd(h),r=6+rnd(22);var gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(170,170,255,.55)');gr.addColorStop(1,'rgba(128,128,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}); wn.encoding=THREE.LinearEncoding; wn.repeat.set(3,2);
  var waterM=M(0x1f4f4a,.3,0,{transparent:true,opacity:.92,normalMap:wn,normalScale:new THREE.Vector2(.5,.5)});
  var pondW=new THREE.Mesh(new THREE.PlaneGeometry(PX1-PX0,PZ1-PZ0),waterM);pondW.rotation.x=-Math.PI/2;pondW.position.x=(PX0+PX1)/2;pondW.receiveShadow=true;scene.add(pondW);
  var canalW=new THREE.Mesh(new THREE.PlaneGeometry(CX1-CX0,CZ1-CZ0),waterM);canalW.rotation.x=-Math.PI/2;canalW.position.set((CX0+CX1)/2,-.3,(CZ0+CZ1)/2);scene.add(canalW);
  function setPond(){ pondW.position.y=-1.4+.35+S.pond/150*1.0 }

  /* คันดิน 4 ช่วง (ตามโซน) + หินเรียงข้างคัน */
  var soilTex=CV(128,128,function(g,w,h){g.fillStyle='#9a7850';g.fillRect(0,0,w,h);for(var i=0;i<1100;i++){g.fillStyle='rgba('+(110+rnd(60)|0)+','+(85+rnd(40)|0)+','+(55+rnd(30)|0)+',.55)';g.beginPath();g.arc(rnd(w),rnd(h),1+rnd(5),0,6.3);g.fill()}});
  soilTex.repeat.set(2,1);
  var ZX=[2,7.5,13,18.5,24], bunds=[];
  for(var zi=0;zi<4;zi++){var w=ZX[zi+1]-ZX[zi]; var b=shadowed(new THREE.Mesh(new THREE.BoxGeometry(w-.02,.55,2.6),M(0xffffff,1,0,{map:soilTex})));b.position.set((ZX[zi]+ZX[zi+1])/2,.275,0);scene.add(b);bunds.push(b)}
  var bund0=shadowed(new THREE.Mesh(new THREE.BoxGeometry(5.98,.55,2.6),M(0xffffff,1,0,{map:soilTex})));bund0.position.set(-1,.275,0);scene.add(bund0);
  for(var ri=0;ri<70;ri++){var rk=shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(.16+rnd(.16),0),M(0x9a9590,.95)));rk.position.set(-4+rnd(28),.15+rnd(.15),(ri%2?-1.3:1.3)+rnd(.2)-.1);rk.rotation.set(rnd(3),rnd(3),rnd(3));rk.scale.y=.7;scene.add(rk)}


  /* ท่อ + แถบน้ำไหล */
  var pipeM=M(0x1c2026,.55,.1), flows=[];
  var stripe=CV(64,16,function(g,w,h){g.clearRect(0,0,w,h);var gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(120,200,250,0)');gr.addColorStop(.5,'rgba(120,200,250,.95)');gr.addColorStop(1,'rgba(120,200,250,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  function curveOf(pts){return new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2])}),false,'catmullrom',0)}
  function pipe(pts,r,key,mat){var c=curveOf(pts),L=c.getLength();
    var m=shadowed(new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(16,Math.round(L*5)),r,10,false),mat||pipeM));scene.add(m);
    var t=stripe.clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.repeat.set(Math.max(1,L*1.2),1);
    var fm=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false});
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(16,Math.round(L*5)),r*1.14,10,false),fm));
    flows.push({tex:t,mat:fm,key:key});return c}

  /* แผงโซลาร์บนเสาเดี่ยว ริมสระ */
  var solar=new THREE.Group(); solar.position.set(-3.6,0,3.6); scene.add(solar);
  var steel=M(0x4a5872,.55,.15);
  var ptex=CV(512,256,function(g,w,h){g.fillStyle='#14266b';g.fillRect(0,0,w,h);var gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'rgba(120,150,255,.25)');gr.addColorStop(1,'rgba(0,0,30,.2)');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(170,190,255,.55)';g.lineWidth=1.5;for(var x=0;x<=w;x+=w/12){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(var y=0;y<=h;y+=h/6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
  add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,2.6,14),steel)),0,1.3,0,solar);
  var base=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.7,.3,.7),M(0x9a9a98,.95))),0,.15,0,solar);
  var tilt=new THREE.Group(); tilt.position.set(0,2.7,0); tilt.rotation.x=-.3; solar.add(tilt);
  var fr=M(0xc9d0dc,.45,.25);
  add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.4,.07,1.7),[fr,fr,new THREE.MeshStandardMaterial({map:ptex,roughness:.15,metalness:.3}),fr,fr,fr])),0,0,0,tilt);
  [-.86,.86].forEach(function(z){add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.45,.1,.07),fr)),0,.02,z,tilt)});
  add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.1,.1,1.8),steel)),0,-.1,0,tilt);
  var cbox=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.5,.62,.24),M(0xe8ecf3,.5,.1))),.55,1.1,.17,solar);
  var led=add(new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),new THREE.MeshBasicMaterial({color:0x1fd17a})),.42,1.3,.3,solar);
  var batt=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.7,.4,.45),M(0x24272f,.6,.2))),.9,.2,.3,solar);

  /* อุปกรณ์ไฟฟ้าเพิ่ม: กล่องฟิวส์/ตัดไฟ DC, กล่อง ESP32, สายดิน, ท่อร้อยสาย */
  var fuseBox=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.32,.3,.18),M(0xc0392b,.5,.1))),.55,1.62,.17,solar);
  add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.06,.16,.06),M(0x222,.5))),.55,1.62,.3,solar);
  var espBox=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.42,.52,.2),M(0xf1f4f9,.45,.1))),1.2,1.1,.17,solar);
  add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.5,6),M(0x222,.5))),1.34,1.6,.17,solar);
  var espLed=add(new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0x2a9dff})),1.1,1.25,.28,solar);
  var gpost=add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.9,8),M(0xb87333,.4,.7))),-.5,.0,.5,solar);
  (function(){var c=curveOf([[-3.6,.5,3.6],[-3.85,.3,3.9],[-4.1,.05,4.1]]);var m=new THREE.Mesh(new THREE.TubeGeometry(c,12,.015,6,false),M(0x2e9e44,.5));scene.add(m)})();
  (function(){ /* ท่อร้อยสายจากกล่องไปปั๊ม */ var c=curveOf([[-3.05,.6,3.8],[-3.05,.08,3.9],[-3.0,.08,2.2],[-2.6,.25,.7],[-2.4,.62,.35]]);var m=shadowed(new THREE.Mesh(new THREE.TubeGeometry(c,36,.04,8,false),M(0x8a8f98,.6)));scene.add(m)})();
  (function(){ [0x111111,0xd9363e].forEach(function(col,ii){var c=curveOf([[-3.6+.0,3.7+0,3.6+.05*ii],[-3.35,2.2,3.7],[-3.1,1.7,3.7]]);var m=new THREE.Mesh(new THREE.TubeGeometry(c,16,.012,6,false),M(col,.5));scene.add(m)})})();

  /* ปั๊มหอยโข่งบนแท่นปูน + ท่อดูดลูกลอย */
  var pad=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.2,.14,.9),M(0xb9bab6,.95))),-2.4,.62,.2);
  var pumpG=new THREE.Group(); pumpG.position.set(-2.4,.69,.2); scene.add(pumpG);
  var teal=M(0x1f8a90,.4,.35);
  var motor=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.5,22),teal));motor.rotation.z=Math.PI/2;motor.position.set(.2,.24,0);pumpG.add(motor);
  var volute=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.22,22),teal));volute.rotation.z=Math.PI/2;volute.position.set(-.15,.24,0);pumpG.add(volute);
  var cap=shadowed(new THREE.Mesh(new THREE.BoxGeometry(.2,.1,.2),M(0x24272f,.6)));cap.position.set(.2,.5,0);pumpG.add(cap);
  var chk=shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.22,12),M(0x8c5a2b,.4,.5)));chk.position.set(-.05,.62,0);pumpG.add(chk);
  var hoseM=M(0x8f969e,.7);
  var suc=curveOf([[-2.95,.93,.2],[-3.6,.75,.35],[-4.3,.4,.6],[-5.3,-.1,.9],[-6,-.9,1.1]]);
  shadowed(add(new THREE.Mesh(new THREE.TubeGeometry(suc,30,.09,10,false),hoseM),0,0,0));
  var flo=add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.4,14),M(0xf3f3f0,.5))),-6.05,-.35,1.1);
  add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.35,12),M(0x9aa1a8,.5,.3))),-6.05,-.95,1.1);
  /* หอถังสูง 2 ถัง (ลูกลอยตัดปั๊ม ท่อล้น ท่อระบาย บันได) */
  var TXp=0,TZp=3.0;
  var tower=new THREE.Group(); tower.position.set(TXp,0,TZp); scene.add(tower);
  var steel2=M(0x4a5872,.55,.15);
  add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(2.6,.2,2.6),M(0xb9bab6,.95))),0,.1,0,tower);
  [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(function(p){add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.14,5,.14),steel2)),p[0],2.6,p[1],tower)});
  [1.3,3.2].forEach(function(y){[-.9,.9].forEach(function(z){add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.9,.08,.08),steel2)),0,y,z,tower);add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.9),steel2)),z,y,0,tower)})});
  [[-.9,1.3,3.2,0],[.9,1.3,3.2,0]].forEach(function(d){ });
  add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(2.4,.14,2.4),M(0x5d687f,.6,.2))),0,5.1,0,tower);
  var fills=[], tkM=M(0x2a78b5,.35,.05,{transparent:true,opacity:.55});
  [-.6,.6].forEach(function(z){
    add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.5,28),tkM),true,false),0,5.92,z,tower);
    add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.08,16),M(0x1c5a8a,.4))),0,6.71,z,tower);
    var fl=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.4,28),M(0x66c4f0,.1,.1)); fl.position.set(0,5.92,z); tower.add(fl); fills.push(fl)});
  function setTank(){var f=Math.max(.02,S.tank/TANK_CAP); fills.forEach(function(fl){fl.scale.y=f; fl.position.y=5.22+1.4*f/2+.02})}
  /* ลูกลอยในถัง + สายไปกล่อง ESP32 (แท่งสีส้มบนถัง) */
  add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.2,6),M(0xd8dde8,.4,.6))),.3,5.9,-.6,tower);
  var tfloat=add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.08,10),M(0xff8a1f,.5))),.3,5.6,-.6,tower);
  /* ท่อล้น (PVC ขาว) ลงพื้น */
  var pvcM=M(0xeeeeea,.5,.05);
  pipe([[0,6.35,TZp+1.15],[0,6.35,TZp+1.7],[0,.3,TZp+1.7],[0,.12,TZp+2.3]],.06,'ovf',pvcM);
  /* บันไดเหล็ก */
  [-.25,.25].forEach(function(dx){add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.05,5.2,.05),steel2)),TXp+dx,2.7,TZp+1.08)});
  for(var rg=0;rg<14;rg++) add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.5,.03,.03),steel2)),TXp,.35+rg*.36,TZp+1.08);

  /* ท่อ: ปั๊ม → เช็ควาล์ว → ขึ้นถัง */
  pipe([[-2.3,.95,.2],[-2.3,.85,1.6],[-1.3,.7,TZp-.6],[-1.3,5.35,TZp-.6],[-.5,5.35,TZp-.6]],.07,'in');
  /* ท่อออกจากถัง ลงมาเข้าท่อประธานบนคัน + วาล์วระบาย */
  var PY=.72, PZ=.35, VX=[4.2,9.7,15.2,20.7];
  pipe([[.5,5.3,TZp+.6],[1.35,5.3,TZp+.6],[1.35,.72,TZp+.6],[1.35,.72,1.0],[2.4,PY,PZ]],.075,'out');
  add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.22,12),M(0x2a6fd1,.4,.3))),1.35,1.1,TZp+.6);
  /* ตะแกรงกรอง + มิเตอร์น้ำ */
  var strM=M(0x3d86d8,.3,.2,{transparent:true,opacity:.85});
  var stb=add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.5,14),strM)),2.95,PY+.2,PZ); stb.rotation.z=.6;
  var mtr=add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.34,.3,.3),M(0x24272f,.5,.2))),3.5,PY+.2,PZ);
  add(new THREE.Mesh(new THREE.CircleGeometry(.09,14),new THREE.MeshBasicMaterial({color:0xf5f5f5})),3.5,PY+.36,PZ+.16);
  pipe([[2.4,PY,PZ],[VX[0],PY,PZ]],.075,'m0');
  for(var pj=1;pj<4;pj++) pipe([[VX[pj-1],PY,PZ],[VX[pj],PY,PZ]],.075,'m'+pj);
  pipe([[VX[3],PY,PZ],[23.6,PY,PZ]],.075,'mEnd');
  var valves=[], bodyM=M(0x2a6fd1,.4,.3);
  VX.forEach(function(x,k){
    add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.3,14),bodyM)),x,PY,PZ);
    add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.35,8),M(0xd8dde8,.3,.8))),x,PY+.3,PZ);
    var wheel=add(shadowed(new THREE.Mesh(new THREE.TorusGeometry(.11,.025,8,16),M(0xb91c1c,.5,.2))),x,PY+.5,PZ); wheel.rotation.x=Math.PI/2; valves.push(wheel);
    var x0=x+.3,x1=ZX[k+1]-.4;
    pipe([[x,PY,PZ],[x+.3,.6,-.2],[x0+.3,.58,-.2],[x1,.58,-.2]],.025,'z'+k);
    pipe([[x0+.3,.58,-.2],[x0+.5,.58,.85],[x1-.5,.58,.85]],.022,'z'+k);
    /* เซนเซอร์ความชื้นดินประจำโซน */
    add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.35,6),M(0xe8c21a,.5))),x+2.7,.72,-.75);
    add(shadowed(new THREE.Mesh(new THREE.BoxGeometry(.1,.07,.07),M(0xf1f4f9,.5))),x+2.7,.92,-.75);
    add(new THREE.Mesh(new THREE.SphereGeometry(.025,6,5),new THREE.MeshBasicMaterial({color:0x1fd17a})),x+2.7,.92,-.71);
  });

  /* ต้นไม้เล็กบนคัน (เหมือนในคลิป) + วงคลุมโคน */
  var drops=[], rings=[];
  var trunkM2=M(0x6a5036,.9);
  for(var zk=0;zk<4;zk++) for(var q=0;q<2;q++){var tx=VX[zk]+1+q*2.2, tz=-.2+(q?.3:-.1), ti=zk*2+q;
    var g=new THREE.Group(),h=2.0+((ti*7)%5)*.18;
    add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.04,.07,h,8),trunkM2)),0,h/2,0,g);
    for(var l=0;l<9;l++){var lf=shadowed(new THREE.Mesh(new THREE.SphereGeometry(.3+rnd(.15),8,6),M(0x3f8f35+(l*0x030503),.75)),true,false);lf.scale.y=.5;lf.position.set(Math.cos(l*1.4)*.42,h*.55+l*.17,Math.sin(l*1.4)*.42);lf.rotation.z=rnd(.8)-.4;g.add(lf)}
    g.position.set(tx,.55,tz);scene.add(g);
    var ring=new THREE.Mesh(new THREE.CircleGeometry(.5,24),M(0xffffff,1,0,{map:soilTex}));ring.rotation.x=-Math.PI/2;ring.position.set(tx,.565,tz);ring.receiveShadow=true;scene.add(ring);rings.push({m:ring,k:zk});
    for(var di=0;di<2;di++) drops.push({k:zk,x:tx+(di?.18:-.18),z:tz+.15,t:rnd(1),m:(function(){var m=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),new THREE.MeshBasicMaterial({color:0xa8e4ff}));m.visible=false;scene.add(m);return m})()});
  }
  /* ป้ายเลขอุปกรณ์ (ลอยบนฉาก) */
  var ANCH=[[-3.6,4.3,3.6],[-3.05,1.95,3.8],[-2.4,1.45,3.8],[-2.9,.55,4.0],[-4.1,.3,4.1],[-2.4,1.35,.2],[-6.05,-.1,1.1],[0,7.3,3.0],[0,3.4,TZp+1.7],[3.2,1.3,.35],[VX[0],1.4,.35],[VX[0]+2.7,1.2,-.75],[VX[1]+1,.95,.85],[12,.3,-2.6]];
  var pinsEl=$('rcPins'), pins=ANCH.map(function(p,i){var d=document.createElement('button');d.className='rc-pin';d.textContent=i+1;d.setAttribute('aria-label','อุปกรณ์ '+(i+1));
    d.addEventListener('click',function(){var li=$('rcLeg'+(i+1));if(li){[].forEach.call($('rcLeg').children,function(x){x.classList.remove('hl')});li.classList.add('hl');li.scrollIntoView({block:'nearest',behavior:'smooth'})}});
    pinsEl.appendChild(d);return {d:d,v:new THREE.Vector3().fromArray(p)}});
  var showPins=true;
  function placePins(w,h){pins.forEach(function(p){var v=p.v.clone().project(cam);if(!showPins||v.z>1||v.z<-1){p.d.style.display='none';return}p.d.style.display='';p.d.style.left=((v.x+1)/2*w)+'px';p.d.style.top=((1-v.y)/2*h)+'px'})}


  /* ฉากหลัง: ตาลโตนด มะพร้าว ต้นไม้ใหญ่ หญ้า */
  var gb=new THREE.InstancedMesh(new THREE.ConeGeometry(.06,.55,3),M(0x56a23b,.9),1500),dm=new THREE.Object3D();
  for(var gi=0;gi<1500;gi++){var gx=rnd(170)-85,gz=rnd(110)-55; var inPond=(gx>PX0-2&&gx<PX1+2&&gz>PZ0-2&&gz<PZ1+2), inBund=(gx>CX0-1&&gx<CX1+1&&gz>CZ0-1&&gz<1.6); if(inPond||inBund){gx+=60} dm.position.set(gx,.27,gz);dm.rotation.set(rnd(.3)-.15,rnd(6),rnd(.3)-.15);dm.scale.set(1,.6+rnd(.9),1);dm.updateMatrix();gb.setMatrixAt(gi,dm.matrix)}
  scene.add(gb);
  var trunkM=M(0x5d4a36,.9), leafA=M(0x2f7f35,.85), leafB=M(0x3f9a3a,.85);
  function bigTree(x,z,s){var g=new THREE.Group(),h=3.5*s;add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.14*s,.22*s,h,8),trunkM)),0,h/2,0,g);
    for(var i=0;i<4;i++){var c=shadowed(new THREE.Mesh(new THREE.SphereGeometry((1.3-i*.12)*s,10,8),i%2?leafA:leafB),true,false);c.position.set(rnd(.6)-.3,h+.3*s+i*.5*s,rnd(.6)-.3);c.scale.y=.8;g.add(c)} g.position.set(x,0,z);scene.add(g)}
  function palm(x,z,s,tall){var g=new THREE.Group(),h=(tall?9:7)*s;add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.26*s,h,8),M(0x6e5c44,.95))),0,h/2,0,g);
    for(var i=0;i<9;i++){var lf=shadowed(new THREE.Mesh(new THREE.ConeGeometry(.35*s,2.6*s,4),leafA),true,false);lf.position.y=h;lf.rotation.z=1.15;lf.rotation.y=i*.7;lf.translateY(1.1*s);g.add(lf)} g.position.set(x,0,z);scene.add(g)}
  [[-20,-22,1],[-6,-28,1.1],[10,-26,1],[28,-24,1],[40,-8,1],[-26,-10,1],[-28,14,1],[-12,26,1],[8,28,1],[30,22,1],[44,10,1]].forEach(function(p,i){ if(i%2===0) palm(p[0],p[1],p[2]+rnd(.3),true); else bigTree(p[0],p[1],1+rnd(.7)) });
  bigTree(-16,-9,.9);bigTree(-17,8,.8);bigTree(27,3,.9);bigTree(28,-6,.8);

  var clock=new THREE.Clock(), camTarget=null, camPos=null, camT=1, wT=0;
  var CAMS={all:[[-15,9,16],[5,1.8,1.5]],pond:[[-1.5,3.6,8],[-7,-.6,0]],pump:[[-6,2.4,4.4],[-2.4,.8,.6]],tank:[[8,6,11],[0,4.5,3]],solar:[[1,3.2,8.5],[-3.3,1.8,3.7]],field:[[9,3.2,6],[13,.6,0]],top:[[8,42,.1],[8,0,0]]};
  function goCam(n,instant){var c=CAMS[n]; camPos=new THREE.Vector3().fromArray(c[0]); camTarget=new THREE.Vector3().fromArray(c[1]); camT=0; if(instant){cam.position.copy(camPos);ctl.target.copy(camTarget);camT=1}}
  [].forEach.call($('rcCams').children,function(b){b.addEventListener('click',function(){
    if(b.dataset.c==='tags'){showPins=!showPins;b.classList.toggle('on',showPins);return}
    if(b.dataset.c==='fly'){ctl.autoRotate=!ctl.autoRotate;ctl.autoRotateSpeed=1.4;b.classList.toggle('on',ctl.autoRotate);return}
    [].forEach.call($('rcCams').children,function(x){if(x.dataset.c!=='fly'&&x.dataset.c!=='tags')x.classList.toggle('on',x===b)});goCam(b.dataset.c)})});
  goCam('all',true);
  function resize(){var w=box.clientWidth,h=box.clientHeight||520;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  window.addEventListener('resize',resize);
  var skyD=new THREE.Color(0x3f86d6), skyH=new THREE.Color(0xd8ecff), skyN=new THREE.Color(0x0a1230), skyNH=new THREE.Color(0x1b2a55), uiT=0;
  function anyAtLeast(k){for(var i=k;i<4;i++) if(S.zoneFlow[i]>0) return true; return false}
  function flowVal(key){ if(key==='in') return S.flowIn>.5?1:0; if(key==='out') return anyAtLeast(0)?1:0; if(key==='ovf') return (S.tank>=TANK_CAP-1&&S.flowIn>.5)?1:0; if(key[0]==='m'){ if(key==='mEnd') return 0; return anyAtLeast(+key[1])?1:0 } return S.zoneFlow[+key.slice(1)]>0?1:0 }
  function frame(){
    requestAnimationFrame(frame);
    if(!visible){clock.getDelta();return}
    var dt=Math.min(.1,clock.getDelta()); wT+=dt;
    step(dt*S.speed);
    var f=sunF(S.t), ang=Math.PI*((S.t/60%24)-6)/12;
    sun.position.set(Math.cos(ang)*40+6,Math.max(6,Math.sin(ang)*40),14); sun.target.position.set(6,0,0);
    sun.intensity=.05+1.7*f*(1-.5*S.cloud); hemi.intensity=.22+.6*f; sun.color.setHSL(.11,.55-.15*f,.6+.15*f);
    sunBall.position.set(Math.cos(ang)*220,Math.max(-20,Math.sin(ang)*160),-130); sunBall.visible=f>0.02;
    var k=Math.min(1,f*2.5); skyMat.uniforms.top.value.copy(skyN).lerp(skyD,k).multiplyScalar(1-.18*S.cloud); skyMat.uniforms.bot.value.copy(skyNH).lerp(skyH,k);
    scene.fog=scene.fog||new THREE.Fog(0xd8ecff,70,220); scene.fog.color.copy(skyMat.uniforms.bot.value);
    setPond(); setTank(); wn.offset.set(wT*.02,wT*.012); espLed.material.color.setHex(S.online?(Math.floor(wT*2)%2?0x2a9dff:0x1a5a9a):0x555555); tfloat.position.y=5.22+1.4*Math.max(.02,S.tank/TANK_CAP)+.02;
    valves.forEach(function(v,i){v.material.color.setHex(S.valve[i]?0x1fd17a:0xb91c1c)});
    bunds.forEach(function(b,i){var w=S.moist[i]/100; b.material.color.setRGB(1-.45*w,1-.5*w,1-.45*w)});
    rings.forEach(function(r){var w=S.moist[r.k]/100; r.m.material.color.setRGB(1-.55*w,1-.6*w,1-.55*w)});
    led.material.color.setHex(S.solarW>20?0x1fd17a:0x777777);
    flows.forEach(function(fo){var v=flowVal(fo.key); fo.mat.opacity+=(v-fo.mat.opacity)*Math.min(1,dt*6); fo.tex.offset.x-=dt*1.2*(v>0?1:0)});
    drops.forEach(function(d){ if(S.zoneFlow[d.k]>0){d.t=(d.t+dt*.9)%1;d.m.position.set(d.x,.95-d.t*.4,d.z);d.m.visible=true}else d.m.visible=false });
    if(camT<1){camT=Math.min(1,camT+dt/1.1); var e=camT*camT*(3-2*camT); cam.position.lerp(camPos,e*.35); ctl.target.lerp(camTarget,e*.35)}
    ctl.update(); R.render(scene,cam); placePins(box.clientWidth,box.clientHeight);
    uiT+=dt; if(uiT>.15){uiT=0;ui()}
  }
  api={resize:resize}; resize(); ui(); log('เริ่มจำลอง: โหมดอัตโนมัติ'); frame();
}
})();
