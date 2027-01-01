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
  tank:1200,pond:120,bat:70,cloud:.2,speed:10,online:true,pumpFrac:0,solarW:0,sun:0,flowIn:0,zoneFlow:[0,0,0,0],blocked:''};
var TANK_CAP=2000, PUMP_W=180, PUMP_LPM=20, ZONE_LPM=8, BAT_WH=600;
var logEl=$('rcLog'), logs=[];
function hhmm(m){m=Math.floor(m)%1440;var h=Math.floor(m/60),mm=m%60;return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm}
function log(x){logs.unshift(hhmm(S.t)+'  '+x); logs=logs.slice(0,5); logEl.innerHTML=logs.map(function(l){return '<div>'+l+'</div>'}).join('')}
function inWin(m){var h=m/60;return (h>=5.5&&h<=8.5)||(h>=16.5&&h<=18.5)}
function sunF(m){var h=(m/60)%24; return Math.max(0,Math.sin(Math.PI*(h-6)/12))}

function step(simMin){
  var i, f=sunF(S.t); S.sun=f*(1-0.75*S.cloud); S.solarW=250*S.sun;
  var pondOK=S.pond>=30;
  if(S.mode==='auto'){
    for(i=0;i<4;i++){ if(S.moist[i]<35) S.want[i]=true; else if(S.moist[i]>60) S.want[i]=false; }
    var wasP=S.pump, wasV=S.valve.slice();
    for(i=0;i<4;i++) S.valve[i]=S.want[i]&&inWin(S.t)&&pondOK;
    S.pump=S.valve.some(Boolean)&&pondOK;
    for(i=0;i<4;i++) if(S.valve[i]!==wasV[i]) log('อัตโนมัติ: '+(S.valve[i]?'เปิด':'ปิด')+'วาล์วโซน '+(i+1)+' (ความชื้น '+Math.round(S.moist[i])+'%)');
    if(S.pump!==wasP) log('อัตโนมัติ: '+(S.pump?'เปิด':'ปิด')+'ปั๊ม');
  }
  /* ป้องกัน */
  S.blocked='';
  if(S.pump&&!pondOK){S.pump=false;S.blocked='น้ำสระต่ำกว่า 30 ซม. ระบบตัดปั๊ม'; if(!S._pl){log('⚠ '+S.blocked);S._pl=true}} else if(pondOK) S._pl=false;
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
  S.t+=simMin; if(S.t>=1440) S.t-=1440;
}

/* ---------- UI ---------- */
var valvesEl=$('rcValves');
for(var vi=0;vi<4;vi++){(function(k){var b=document.createElement('button');b.dataset.v=k;b.innerHTML='วาล์วโซน '+(k+1)+'<small>ปิด</small>';valvesEl.appendChild(b);
  b.addEventListener('click',function(){ if(!canCmd()) return; if(S.mode!=='manual'){toast('สลับเป็น "สั่งมือ" ก่อน');return} S.valve[k]=!S.valve[k]; log('สั่งมือ: '+(S.valve[k]?'เปิด':'ปิด')+'วาล์วโซน '+(k+1)); ui()})})(vi)}
function toast(x){log('ℹ '+x)}
function canCmd(){ if(!S.online){toast('ไม่มีสัญญาณเน็ต สั่งจากมือถือไม่ได้ (โหมดอัตโนมัติยังทำงานในกล่องหน้างาน)');return false} return true }
$('rcPump').addEventListener('click',function(){ if(!canCmd()) return; if(S.mode!=='manual'){toast('สลับเป็น "สั่งมือ" ก่อน');return} S.pump=!S.pump; log('สั่งมือ: '+(S.pump?'เปิด':'ปิด')+'ปั๊ม'); ui()});
[].forEach.call($('rcMode').children,function(b){b.addEventListener('click',function(){ if(!canCmd()) return; S.mode=b.dataset.m; log('เปลี่ยนเป็นโหมด'+(S.mode==='auto'?'อัตโนมัติ':'สั่งมือ')); if(S.mode==='manual'){S.pump=false;S.valve=[false,false,false,false]} ui()})});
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

/* ---------- 3D ---------- */
function init(){
  var box=$('rc3d');
  if(!window.THREE||!THREE.OrbitControls){$('rc3dmsg').hidden=false;return}
  var R; try{R=new THREE.WebGLRenderer({antialias:true})}catch(e){$('rc3dmsg').hidden=false;return}
  R.setPixelRatio(Math.min(devicePixelRatio||1,2)); box.insertBefore(R.domElement,box.firstChild);
  var scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(42,1,.1,200);
  var ctl=new THREE.OrbitControls(cam,R.domElement); ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.maxPolarAngle=Math.PI*.495;
  var hemi=new THREE.HemisphereLight(0xffffff,0x6b7a4f,.8); scene.add(hemi);
  var sun=new THREE.DirectionalLight(0xfff3d6,.9); scene.add(sun);
  var M=function(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))};
  var B=function(w,h,d,c){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c))};
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(90,60),M(0x5d8a3a)); ground.rotation.x=-Math.PI/2; scene.add(ground);
  var sunBall=new THREE.Mesh(new THREE.SphereGeometry(1.2,16,12),new THREE.MeshBasicMaterial({color:0xffd34d})); scene.add(sunBall);
  /* สระ */
  var pondG=new THREE.Group(); pondG.position.set(-8,0,0); scene.add(pondG);
  var bank=new THREE.Mesh(new THREE.CylinderGeometry(4.4,4.6,.5,40),M(0x8b6b43)); bank.position.y=.25; pondG.add(bank);
  var bed=new THREE.Mesh(new THREE.CylinderGeometry(3.9,3.9,.06,40),M(0x4a3a28)); bed.position.y=.5; pondG.add(bed);
  var water=new THREE.Mesh(new THREE.CylinderGeometry(3.9,3.9,1,40),M(0x2f86c4,{transparent:true,opacity:.62})); pondG.add(water);
  var pump=new THREE.Group(); var pb1=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.8,16),M(0xe58a1f)); pb1.rotation.z=Math.PI/2; pump.add(pb1);
  var scr=new THREE.Mesh(new THREE.BoxGeometry(.7,.14,.7),M(0x555555)); scr.position.y=-.3; pump.add(scr);
  pump.position.set(0.5,.85,.4); pondG.add(pump);
  function setPond(){ var h=.15+S.pond/150*.85; water.scale.y=h; water.position.y=.5+h/2 }
  /* ท่อ */
  var PC=0x8190a8;
  function tube(pts,r){var c=new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2])}),false,'catmullrom',0); var m=new THREE.Mesh(new THREE.TubeGeometry(c,80,r,8,false),M(PC)); scene.add(m); return c}
  function poly(pts){var v=pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2])}),L=[0],t=0;for(var i=1;i<v.length;i++){t+=v[i].distanceTo(v[i-1]);L.push(t)}
    return {len:t,at:function(u){var d=u*t;for(var i=1;i<v.length;i++){if(d<=L[i]){var a=(d-L[i-1])/(L[i]-L[i-1]||1);return v[i-1].clone().lerp(v[i],a)}}return v[v.length-1].clone()}}}
  var P1=[[-7.5,1.1,.4],[-7.5,1.6,.4],[-5,.7,.4],[3,.7,.4],[3,5.2,.4]];
  var P2=[[4.2,5.3,.9],[6,5.3,.9],[6,.7,.9],[6,.7,0]];
  tube(P1,.09); tube(P2,.08);
  var zs=[-6,-2,2,6], zonePaths=[];
  tube([[6,.7,-6.2],[6,.7,6.2]],.08);
  /* ถังบนหอ */
  var tower=new THREE.Group(); tower.position.set(3.6,0,0); scene.add(tower);
  [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(function(p){var l=B(.16,5,.16,0x3b4a66); l.position.set(p[0],2.5,p[1]); tower.add(l)});
  [1.3,3.2].forEach(function(y){[-.9,.9].forEach(function(z){var b=B(1.9,.1,.1,0x3b4a66); b.position.set(0,y,z); tower.add(b); var c=B(.1,.1,1.9,0x3b4a66); c.position.set(z,y,0); tower.add(c)})});
  var deck=B(2.4,.15,2.4,0x555f78); deck.position.y=5.0; tower.add(deck);
  var tanks=[],fills=[];
  [-.6,.6].forEach(function(z){var tk=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.5,24),M(0x2d7fb8,{transparent:true,opacity:.5})); tk.position.set(0,5.85,z); tower.add(tk);
    var fl=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.4,24),M(0x7fd0ff)); fl.position.set(0,5.85,z); tower.add(fl); fills.push(fl)});
  function setTank(){var f=Math.max(.02,S.tank/TANK_CAP); fills.forEach(function(fl){fl.scale.y=f; fl.position.y=5.15+1.4*f/2+.02})}
  /* แผง + กล่อง */
  var solar=new THREE.Group(); solar.position.set(-1,0,-9); scene.add(solar);
  var cv=document.createElement('canvas'); cv.width=256; cv.height=128; var g=cv.getContext('2d'); g.fillStyle='#17307a'; g.fillRect(0,0,256,128); g.strokeStyle='#7f95d6'; g.lineWidth=2; for(var x=0;x<=256;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,128);g.stroke()} for(var y=0;y<=128;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}
  var pan=new THREE.Mesh(new THREE.BoxGeometry(4.4,.1,2.2),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(cv)})); pan.position.set(0,2.2,0); pan.rotation.x=.3; solar.add(pan);
  [-1.8,1.8].forEach(function(x){var p1=B(.12,2.2,.12,0x3b4a66); p1.position.set(x,1.1,.5); solar.add(p1);var p2=B(.12,1.6,.12,0x3b4a66); p2.position.set(x,.8,-.6); solar.add(p2)});
  var ctrl=B(.7,.9,.3,0xeceff6); ctrl.position.set(3.2,1.4,0); solar.add(ctrl); var cp=B(.12,1.6,.12,0x3b4a66); cp.position.set(3.2,.8,-.2); solar.add(cp);
  var led=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),new THREE.MeshBasicMaterial({color:0x1fd17a})); led.position.set(3.0,1.7,.17); solar.add(led);
  var bat=B(.9,.5,.6,0x222233); bat.position.set(3.2,.25,.3); solar.add(bat);
  /* แปลง 4 โซน */
  var beds=[],valves=[];
  zs.forEach(function(z,k){
    var bd=new THREE.Mesh(new THREE.BoxGeometry(8,.3,2.6),M(0x8a6a44)); bd.position.set(11,.15,z); scene.add(bd); beds.push(bd);
    for(var r=-1;r<=1;r++){ var ln=B(7.6,.04,.04,0x111111); ln.position.set(11,.34,z+r*.8); scene.add(ln) }
    for(var i=0;i<10;i++){ var pl=new THREE.Mesh(new THREE.ConeGeometry(.22,.7+((i*7)%3)*.1,6),M(0x3ea34a)); pl.position.set(7.8+i*.75,.65,z+((i%3)-1)*.8); scene.add(pl) }
    var v=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),M(0xb91c1c)); v.position.set(6.3,.7,z); scene.add(v); valves.push(v);
    tube([[6,.7,z],[7,.7,z],[7,.34,z]],.06);
    zonePaths.push(poly([[6,.7,z],[7,.7,z],[7,.4,z],[9,.4,z+.8],[14,.4,z+.8]]));
  });
  /* อนุภาคน้ำ */
  var pMat=new THREE.MeshBasicMaterial({color:0x9fe0ff}), pGeo=new THREE.SphereGeometry(.13,8,6);
  function mk(path,n){var a=[];for(var i=0;i<n;i++){var m=new THREE.Mesh(pGeo,pMat);m.visible=false;scene.add(m);a.push({m:m,u:i/n})}return {path:path,a:a}}
  var ps1=mk(poly(P1),26), ps2=mk(poly(P2),10), pz=zonePaths.map(function(p){return mk(p,14)});
  var mainP=mk(poly([[6,.7,0],[6,.7,-6],[6,.7,6]]),0);
  function runPS(ps,on,dt,spd){ps.a.forEach(function(o){ if(!on){o.m.visible=false;return} o.u=(o.u+dt*spd)%1; o.m.position.copy(ps.path.at(o.u)); o.m.visible=true})}
  /* ใบพัด/ป้าย */
  var clock=new THREE.Clock(), camTarget=null, camPos=null, camT=1;
  var CAMS={all:[[16,12,22],[3,2.5,-1]],pond:[[-3,4,8],[-8,1,0]],tank:[[11,7,9],[3.6,4.5,0]],solar:[[7,4,-3],[-1,1.8,-9]],field:[[17,6,14],[11,.6,0]],top:[[3,34,.1],[3,0,0]]};
  function goCam(n,instant){var c=CAMS[n]; camPos=new THREE.Vector3().fromArray(c[0]); camTarget=new THREE.Vector3().fromArray(c[1]); camT=0; if(instant){cam.position.copy(camPos);ctl.target.copy(camTarget);camT=1}}
  [].forEach.call($('rcCams').children,function(b){b.addEventListener('click',function(){[].forEach.call($('rcCams').children,function(x){x.classList.toggle('on',x===b)});goCam(b.dataset.c)})});
  goCam('all',true);
  function resize(){var w=box.clientWidth,h=box.clientHeight||520;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  window.addEventListener('resize',resize);
  var skyD=new THREE.Color(0x9fd0ff), skyN=new THREE.Color(0x0b1430), acc=0, uiT=0;
  function frame(){
    requestAnimationFrame(frame);
    if(!visible) {clock.getDelta();return}
    var dt=Math.min(.1,clock.getDelta());
    var simMin=dt*S.speed; /* 1 วินาทีจริง = speed นาที */
    step(simMin);
    var f=sunF(S.t), ang=Math.PI*((S.t/60%24)-6)/12;
    sun.position.set(Math.cos(ang)*30,Math.max(3,Math.sin(ang)*30),10); sun.intensity=.15+.7*f*(1-.5*S.cloud); hemi.intensity=.4+.3*f;
    sunBall.position.set(Math.cos(ang)*45,Math.sin(ang)*30+2,-20); sunBall.visible=f>0;
    var sky=skyN.clone().lerp(skyD,Math.min(1,f*2.2)); scene.background=sky; scene.fog=new THREE.Fog(sky.getHex(),45,110);
    setPond(); setTank();
    valves.forEach(function(v,k){v.material.color.setHex(S.valve[k]?0x1fd17a:0xb91c1c)});
    beds.forEach(function(b,k){var w=S.moist[k]/100; b.material.color.setRGB(.58-.33*w,.44-.26*w,.28-.14*w)});
    led.material.color.setHex(S.solarW>20?0x1fd17a:0x777777);
    runPS(ps1,S.flowIn>0.5,dt,.18*Math.max(.3,S.pumpFrac));
    var anyOut=S.zoneFlow.some(Boolean); runPS(ps2,anyOut,dt,.3);
    pz.forEach(function(p,k){runPS(p,S.zoneFlow[k]>0,dt,.25)});
    if(camT<1){camT=Math.min(1,camT+dt/1.1); var e=camT*camT*(3-2*camT); cam.position.lerp(camPos,e*.35); ctl.target.lerp(camTarget,e*.35)}
    ctl.update(); R.render(scene,cam);
    uiT+=dt; if(uiT>.15){uiT=0;ui()}
  }
  api={resize:resize}; resize(); ui(); log('เริ่มจำลอง: โหมดอัตโนมัติ'); frame();
}
})();
