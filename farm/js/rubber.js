/* ยางพารา: แท็บ ภาพ/3D/ตัวจำลอง/รายได้ (ค่าที่แสดงเป็นแบบจำลองเพื่อความเข้าใจ) */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var nf=function(n){return Math.round(n).toLocaleString('th-TH')};
var rb=$('rubber'); if(!rb) return;

/* ---------- แท็บ ---------- */
var tabs=[].slice.call(rb.querySelectorAll('.rbtabs button')), panels=[].slice.call(rb.querySelectorAll('.rbp'));
function show(p){
  tabs.forEach(function(b){var on=b.dataset.p===p;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
  panels.forEach(function(x){x.hidden=(x.id!=='rbp-'+p)});
  var v=$('rbVid'); if(p!=='photo'&&v&&!v.paused) v.pause();
  if(p==='3d') init3d();
  if(p==='sim'){bark();decide()}
  if(p==='money') money();
}
tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.p)})});

/* ---------- ดูรูปขยาย ---------- */
var lb=$('rbLb');
rb.querySelectorAll('.rb-gal img').forEach(function(im){im.addEventListener('click',function(){lb.querySelector('img').src=im.src;lb.querySelector('img').alt=im.alt;lb.classList.add('on')})});
lb.addEventListener('click',function(){lb.classList.remove('on')});

/* ---------- 3D ---------- */
var T=null, mode='tap', span='third';
var depthF=function(d){return d<15?0:d<55?(d-15)/40:1};
function flowNow(){
  var d=+$('rbDepth').value, m=+$('rbMoist').value;
  return depthF(d)*(0.2+0.8*m/100)*(span==='half'?1:0.72);
}
function verdict(){
  var d=+$('rbDepth').value, m=+$('rbMoist').value, el=$('rbVerd');
  var t,c;
  if(d<30){c='wn';t='<b>ตื้นเกินไป:</b> มีดยังไม่ถึงชั้นท่อน้ำยาง น้ำยางออกน้อยหรือไม่ออก ต้องกรีดซ้ำเสียเปลือกเปล่า'}
  else if(d<=78){c='ok';t='<b>ลึกพอดี:</b> ถึงท่อน้ำยาง และยังเหลือเปลือกบางก่อนถึงเยื่อเจริญ ต้นฟื้นแผลได้'}
  else {c='bd';t='<b>ลึกเกินไป:</b> ถึงเยื่อเจริญ ต้นเป็นแผล เปลือกงอกใหม่ผิดรูป เสี่ยงหน้ายางแห้งและเสียหน้ากรีดเร็ว'}
  if(m<35&&d>=30) t+=' <br>น้ำในต้นต่ำ น้ำยางข้นและหยุดไหลเร็ว พิจารณาลดความถี่กรีดช่วงนี้';
  el.className='rb-verd '+c; el.innerHTML=t;
  $('rbDepthV').textContent=d<30?'ตื้น':d<=78?'พอดี':'ลึกเกิน';
  $('rbMoistV').textContent=m+'%';
  var f=flowNow(); $('rbHud').innerHTML='อัตราไหล (จำลอง): <b>'+Math.round(f*100)+'%</b>';
  drawSec(d);
}
function drawSec(d){
  var s=$('rbSec'), W=320, x0=30, w=220, xr=x0+w; // แนวนอน: ผิวนอก -> เนื้อไม้
  var depth=x0+ (d/100)*(w*0.62);
  var col=d>78?'#c0392b':d<30?'#d9a400':'#0f9f6e';
  s.innerHTML=
   '<rect x="'+x0+'" y="20" width="'+(w*0.18)+'" height="80" fill="#8a8f7a"/>'+
   '<rect x="'+(x0+w*0.18)+'" y="20" width="'+(w*0.44)+'" height="80" fill="#e9d9b5"/>'+
   '<rect x="'+(x0+w*0.62)+'" y="20" width="5" height="80" fill="#2e9e55"/>'+
   '<rect x="'+(x0+w*0.62+5)+'" y="20" width="'+(w*0.38-5)+'" height="80" fill="#c99a5b"/>'+
   '<path d="M'+x0+' 60 L'+depth+' 60" stroke="'+col+'" stroke-width="6" stroke-linecap="round"/>'+
   '<polygon points="'+(depth+2)+',60 '+(depth+14)+',52 '+(depth+14)+',68" fill="'+col+'"/>'+
   '<text x="'+(x0+2)+'" y="14" font-size="10" fill="#47526F">เปลือกนอก</text>'+
   '<text x="'+(x0+w*0.2)+'" y="14" font-size="10" fill="#47526F">ท่อน้ำยาง</text>'+
   '<text x="'+(x0+w*0.56)+'" y="114" font-size="10" fill="#2e7d32">เยื่อเจริญ</text>'+
   '<text x="'+(x0+w*0.72)+'" y="14" font-size="10" fill="#47526F">เนื้อไม้</text>'+
   '<text x="'+(x0)+'" y="114" font-size="10" fill="#47526F">มีดกรีด →</text>';
}
function barkTex(){
  var c=document.createElement('canvas'); c.width=256; c.height=512; var g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,512);
  gr.addColorStop(0,'#9aa08a'); gr.addColorStop(.30,'#858b74'); gr.addColorStop(.32,'#3d3026'); gr.addColorStop(1,'#2b221a');
  g.fillStyle=gr; g.fillRect(0,0,256,512);
  for(var i=0;i<900;i++){var x=Math.random()*256,y=Math.random()*512,l=6+Math.random()*34;g.strokeStyle='rgba('+(y<160?'60,62,50':'15,10,6')+','+(0.05+Math.random()*.16)+')';g.lineWidth=1+Math.random()*1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*3,y+l);g.stroke()}
  var t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; return t;
}
function init3d(){
  if(T){T.resize();return}
  var box=$('rb3d');
  if(!window.THREE||!THREE.OrbitControls){$('rb3dmsg').hidden=false;return}
  var renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){$('rb3dmsg').hidden=false;return}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)); box.insertBefore(renderer.domElement,box.firstChild);
  var scene=new THREE.Scene(); scene.background=new THREE.Color(0xdcecff); scene.fog=new THREE.Fog(0xdcecff,14,40);
  var cam=new THREE.PerspectiveCamera(42,1,0.05,80);
  var ctl=new THREE.OrbitControls(cam,renderer.domElement); ctl.enableDamping=true; ctl.dampingFactor=.08;
  scene.add(new THREE.HemisphereLight(0xffffff,0x6b7a4f,.95));
  var sun=new THREE.DirectionalLight(0xfff3d6,.9); sun.position.set(3,6,4); scene.add(sun);
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshLambertMaterial({color:0x6e8f3e})); ground.rotation.x=-Math.PI/2; ground.position.y=-1.2; scene.add(ground);

  /* --- ฉาก A: ลำต้น + รอยกรีด --- */
  var gA=new THREE.Group(); scene.add(gA);
  var R=0.17;
  var trunk=new THREE.Mesh(new THREE.CylinderGeometry(R,R*1.12,2.4,40,1,true),new THREE.MeshLambertMaterial({map:barkTex()})); gA.add(trunk);
  var cap=new THREE.Mesh(new THREE.CircleGeometry(R,32),new THREE.MeshLambertMaterial({color:0x6b5a3a})); cap.rotation.x=-Math.PI/2; cap.position.y=1.2; gA.add(cap);
  var cutG=new THREE.Group(), pathPts=[], curve=null, cupG=new THREE.Group(), liquid, drops=[];
  gA.add(cutG); gA.add(cupG);
  var grooveMat=new THREE.MeshBasicMaterial({color:0x2a1a10}), latexMat=new THREE.MeshBasicMaterial({color:0xffffff});
  var dropGeo=new THREE.SphereGeometry(0.014,8,8), dropMat=new THREE.MeshBasicMaterial({color:0xffffff});
  for(var i=0;i<46;i++){var m=new THREE.Mesh(dropGeo,dropMat); m.visible=false; m.userData.o=i/46; gA.add(m); drops.push(m)}
  var fill=0;
  function build(){
    while(cutG.children.length) cutG.remove(cutG.children[0]);
    while(cupG.children.length) cupG.remove(cupG.children[0]);
    var sp=(span==='half')?Math.PI:2.1, a0=-sp*0.55, y0=0.55, k=-(R*Math.tan(0.52)); // ลาด ~30 องศา
    var pts=[]; for(var i=0;i<=24;i++){var a=a0+sp*i/24; pts.push(new THREE.Vector3((R+0.004)*Math.sin(a),y0+k*(a-a0),(R+0.004)*Math.cos(a)))}
    var end=pts[pts.length-1];
    var dir=new THREE.Vector3(end.x,0,end.z).normalize();
    var tip=end.clone().add(dir.clone().multiplyScalar(0.07)); tip.y-=0.03;
    var cupC=end.clone().add(dir.clone().multiplyScalar(0.12)); cupC.y-=0.15;
    var groove=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.011,6,false),grooveMat); cutG.add(groove);
    var lat=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.009,6,false),latexMat); cutG.add(lat); cutG.userData.lat=lat;
    var spout=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.012,0.03),new THREE.MeshLambertMaterial({color:0x9aa3ad})); spout.position.copy(end.clone().add(dir.clone().multiplyScalar(0.035))); spout.position.y-=0.012; spout.lookAt(spout.position.clone().add(dir)); cutG.add(spout);
    var prof=[]; for(var j=0;j<=8;j++){var t=j/8; prof.push(new THREE.Vector2(0.05+0.045*t,t*0.11))}
    var cup=new THREE.Mesh(new THREE.LatheGeometry(prof,28),new THREE.MeshLambertMaterial({color:0x151515,side:THREE.DoubleSide})); cup.position.copy(cupC); cup.position.y-=0.0; cupG.add(cup);
    liquid=new THREE.Mesh(new THREE.CircleGeometry(0.08,28),new THREE.MeshBasicMaterial({color:0xffffff})); liquid.rotation.x=-Math.PI/2; liquid.position.copy(cupC); cupG.add(liquid);
    cupG.userData.base=cupC.y;
    var full=pts.concat([tip, new THREE.Vector3(cupC.x,cupC.y+0.08,cupC.z)]);
    curve=new THREE.CatmullRomCurve3(full); pathPts=full;
    cupG.userData.cup=cupC;
  }
  build();

  /* --- ฉาก B: แถวยาง + วงใส่ปุ๋ยคอก --- */
  var gB=new THREE.Group(); gB.visible=false; scene.add(gB);
  var trees=[-3.4,0,3.4], heapG=new THREE.Group(); gB.add(heapG);
  var soil=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshLambertMaterial({color:0x8b6b43})); soil.rotation.x=-Math.PI/2; soil.position.y=0.001; gB.add(soil);
  trees.forEach(function(x){
    var tr=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,2.4,14),new THREE.MeshLambertMaterial({color:0x5b4a36})); tr.position.set(x,1.2,0); gB.add(tr);
    var cn=new THREE.Mesh(new THREE.SphereGeometry(1.7,18,12),new THREE.MeshLambertMaterial({color:0x2f8f3c,transparent:true,opacity:.16})); cn.position.set(x,2.6,0); cn.scale.y=.6; gB.add(cn);
    var ring=new THREE.Mesh(new THREE.RingGeometry(1.0,1.8,48),new THREE.MeshBasicMaterial({color:0xc9a15b,transparent:true,opacity:.5,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; ring.position.set(x,0.01,0); gB.add(ring);
    var no=new THREE.Mesh(new THREE.CircleGeometry(.55,32),new THREE.MeshBasicMaterial({color:0xd64545,transparent:true,opacity:.55,side:THREE.DoubleSide})); no.rotation.x=-Math.PI/2; no.position.set(x,0.015,0); gB.add(no);
  });
  var heapMat=new THREE.MeshLambertMaterial({color:0x3e2a1a}), heapGeo=new THREE.SphereGeometry(.13,10,8);
  function heaps(){
    while(heapG.children.length) heapG.remove(heapG.children[0]);
    var kg=+$('rbKg').value, n=Math.min(24,Math.round(kg*1.2));
    trees.forEach(function(x){for(var i=0;i<n;i++){var a=i/Math.max(n,1)*Math.PI*2+0.3,r=1.05+((i%3)*0.27);var h=new THREE.Mesh(heapGeo,heapMat);h.position.set(x+Math.cos(a)*r,0.05,Math.sin(a)*r);h.scale.y=.6;heapG.add(h)}});
    var tot=kg*(+($('mTree')?$('mTree').value:50))*(+($('mRai')?$('mRai').value:5));
    $('rbKgV').textContent=kg;
    $('rbFertSum').innerHTML='<b>'+kg+' กก./ต้น/ปี</b> × '+nf(+($('mTree')?$('mTree').value:50))+' ต้น/ไร่ × '+($('mRai')?$('mRai').value:5)+' ไร่ = <b>'+(tot/1000).toFixed(1)+' ตัน/ปี</b><br><span style="font-size:.88rem">ช่วง 5–10 กก./ต้น เป็นจุดเริ่มทดลองในทางปฏิบัติ ไม่ใช่สูตรทางการ ปรับตามผลวิเคราะห์ดิน</span>';
    $('rbHud').innerHTML='วงน้ำตาล = เขตใส่ปุ๋ยคอก<br>วงแดง = ห้ามกองชิดโคน';
  }
  function setMode(m){
    mode=m; gA.visible=(m==='tap'); gB.visible=(m==='fert'); ground.position.y=(m==='tap')?-1.2:0;
    $('rbCtlTap').hidden=(m!=='tap'); $('rbCtlFert').hidden=(m!=='fert');
    [].forEach.call($('rbMode').children,function(b){b.classList.toggle('on',b.dataset.m===m)});
    if(m==='tap'){cam.position.set(1.05,0.45,1.75); ctl.target.set(0.03,0.22,0); ctl.minDistance=.5; ctl.maxDistance=5; verdict()}
    else{cam.position.set(0,12.5,7.5); ctl.target.set(0,0,0.2); ctl.minDistance=3; ctl.maxDistance=18; heaps()}
    ctl.update();
  }
  function resize(){var w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  if(window.ResizeObserver) new ResizeObserver(resize).observe(box); window.addEventListener('resize',resize);
  var clock=new THREE.Clock(), acc=0;
  function loop(){
    requestAnimationFrame(loop);
    var dt=Math.min(clock.getDelta(),.05); ctl.update();
    if(mode==='tap'&&gA.visible){
      var f=flowNow(); acc+=dt;
      cutG.userData.lat&&(cutG.userData.lat.scale.setScalar(1));
      latexMat.color.setScalar(.75+.25*Math.min(1,f*1.5)); latexMat.opacity=1;
      cutG.userData.lat.visible=f>0.02;
      var hot=(+$('rbDepth').value>78); grooveMat.color.setHex(hot?0x9b1d1d:0x2a1a10);
      drops.forEach(function(m,i){
        var on=f>0.03 && (i/drops.length)<Math.min(1,f*1.3);
        m.visible=on; if(!on) return;
        var u=(m.userData.o+acc*(0.10+0.35*f))%1;
        m.position.copy(curve.getPointAt(u)); m.scale.setScalar(.7+(u>.92?1:0)*.5);
      });
      if(f>0.02&&fill<1){fill=Math.min(1,fill+dt*f*0.035)}
      var base=cupG.userData.cup;
      liquid.position.y=base.y+0.02+fill*0.075; $('rbFill').textContent=Math.round(fill*100)+'%';
    }
    renderer.render(scene,cam);
  }
  T={resize:resize,setMode:setMode,rebuild:function(){build();verdict()},reset:function(){fill=0},heaps:heaps};
  resize(); setMode('tap'); loop();
  $('rbDepth').addEventListener('input',verdict); $('rbMoist').addEventListener('input',verdict);
  $('rbKg').addEventListener('input',heaps);
  [].forEach.call($('rbMode').children,function(b){b.addEventListener('click',function(){setMode(b.dataset.m)})});
  [].forEach.call($('rbSpan').children,function(b){b.addEventListener('click',function(){span=b.dataset.s;[].forEach.call($('rbSpan').children,function(x){x.classList.toggle('on',x===b)});T.rebuild()})});
  $('rbReset').addEventListener('click',T.reset);
}
/* แสดงข้อความตัวแปรตั้งแต่เริ่ม (แม้ยังไม่เปิด 3D) */
verdict();

/* ---------- วันนี้กรีดไหม ---------- */
function decide(){
  var rain=$('dRain').value, leaf=$('dLeaf').value, plan=+$('dPlan').value, gap=+$('dGap').value, dry=$('dDry').checked, drought=$('dDrought').checked;
  var res=[], lvl='ok', head;
  function bump(l){var o={ok:0,wn:1,bd:2};if(o[l]>o[lvl])lvl=l}
  if(dry){bump('bd');res.push('พบสัญญาณหน้ายางแห้ง: พักหน้านั้นก่อน อย่ากรีดลึกขึ้นเพื่อเอาน้ำยางเพิ่ม และปรึกษาเจ้าหน้าที่ กยท.')}
  if(rain==='wet'){bump('bd');res.push('เปลือกเปียกโชก: น้ำฝนชะน้ำยางและไหลลงถ้วย เสี่ยงโรคเปลือก รอให้แห้ง หรือใช้ที่บังฝน')}
  if(rain==='damp'){bump('wn');res.push('เปลือกยังชื้น: รอให้แห้งก่อน หรือกรีดสายขึ้นเล็กน้อย ถ้ามีที่บังฝน')}
  if(leaf==='fall'){bump('bd');res.push('กำลังผลัดใบ: ต้นกำลังใช้พลังงานสร้างใบใหม่ พักกรีดจนใบใหม่เริ่มแก่')}
  if(leaf==='young'){bump('wn');res.push('ใบอ่อนยังไม่แก่: กรีดเบา ลดความถี่ จนใบแก่เต็มที่')}
  if(gap<plan){bump('wn');res.push('ระบบที่ใช้กรีดทุก '+plan+' วัน แต่กรีดครั้งล่าสุดเพียง '+gap+' วันก่อน ควรรอให้ต้นได้พักตามรอบ')}
  if(drought){bump('wn');res.push('แล้งจัด: น้ำในต้นต่ำ น้ำยางจะข้นและหยุดไหลเร็ว ลดความถี่ กรีดบางลง คลุมโคน')}
  if(!res.length) res.push('สภาพพร้อม: กรีดตามรอบ เช้ามืด ปาดบางสม่ำเสมอ และเก็บน้ำยางก่อนสาย');
  head={ok:'✅ กรีดได้ตามรอบ',wn:'🟡 กรีดเบา หรือรอก่อน',bd:'🔴 พักกรีดวันนี้'}[lvl];
  var o=$('dOut'); o.className='rb-verd '+lvl; o.innerHTML='<b>'+head+'</b><ul style="margin:6px 0 0;padding-left:1.1em">'+res.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>';
}
['dRain','dLeaf','dPlan','dGap','dDry','dDrought'].forEach(function(i){$(i).addEventListener('change',decide)});

/* ---------- อายุหน้ากรีด ---------- */
function bark(){
  var mm=+$('bMm').value,H=+$('bH').value,rest=+$('bRest').value;
  $('bMmV').textContent=mm.toFixed(1); $('bHV').textContent=H; $('bRestV').textContent=rest;
  var rows=[['ทุกวัน (d/1)',1],['วันเว้นวัน (d/2)',2],['ทุก 3 วัน (d/3)',3],['ทุก 4 วัน (d/4)',4]];
  var data=rows.map(function(r){var taps=(365-rest)/r[1],mmy=taps*mm,yrs=H*10/mmy;return {n:r[0],taps:taps,mmy:mmy,yrs:yrs}});
  var max=Math.max.apply(null,data.map(function(d){return d.yrs}));
  $('bBars').innerHTML=data.map(function(d,i){return '<div class="rb-bar'+(i===2?' sel':'')+'"><span>'+d.n+'</span><i style="width:'+Math.max(4,d.yrs/max*100)+'%"></i><b>'+d.yrs.toFixed(1)+' ปี</b></div>'}).join('');
  var d2=data[1],d3=data[2];
  $('bOut').innerHTML='เปลี่ยนจาก d/2 เป็น d/3: วันกรีดลดจาก <b>'+nf(d2.taps)+'</b> เหลือ <b>'+nf(d3.taps)+'</b> วัน/ปี ใช้เปลือก <b>'+Math.round((1-d3.mmy/d2.mmy)*100)+'%</b> น้อยลง หน้ากรีดอยู่ได้เพิ่มจาก '+d2.yrs.toFixed(1)+' เป็น '+d3.yrs.toFixed(1)+' ปี และประหยัดแรงงานกรีดราว '+nf(d2.taps-d3.taps)+' วัน/ปี<br><span style="font-size:.88rem">ผลผลิตต่อปีที่เปลี่ยนไปของสวนคุณยังไม่ทราบ ต้องทดลองเทียบร่อง จดยอดขายต่อรอบกรีด</span>';
}
['bMm','bH','bRest'].forEach(function(i){$(i).addEventListener('input',bark)});

/* ---------- รายได้ ---------- */
function money(){
  var g=function(i){return Math.max(0,+$(i).value||0)};
  var rai=g('mRai'),tree=g('mTree'),yld=g('mYld'),price=g('mPrice'),share=Math.min(100,g('mShare')),fert=g('mFert'),okg=g('mOrgKg'),op=g('mOrgP'),oth=g('mOth'),yr=Math.max(1,g('mYr'));
  var trees=rai*tree;
  var cost=trees*fert+trees*okg*op+oth*rai;
  function calc(y){var rev=y*rai*price,lab=rev*share/100;return {rev:rev,lab:lab,cost:cost,net:rev-lab-cost}}
  var sc=[['ผลผลิตเฉลี่ยชาวสวน',235],['กรีดตามหลัก GAP',300],['ค่าที่คุณใส่',yld]];
  var cs=sc.map(function(s){return calc(s[1])});
  var rows=[['ผลผลิต (กก./ไร่/ปี)',function(i){return sc[i][1]}],['รายได้ขายยาง',function(i){return nf(cs[i].rev)}],['ส่วนแบ่งคนกรีด',function(i){return '−'+nf(cs[i].lab)}],['ปุ๋ย ถ้วย ราง ฯลฯ',function(i){return '−'+nf(cs[i].cost)}],['สุทธิต่อปี',function(i){return nf(cs[i].net)}]];
  var h='<thead><tr><th>บาทต่อปี (ทั้ง '+rai+' ไร่)</th>'+sc.map(function(s){return '<th>'+s[0]+'</th>'}).join('')+'</tr></thead><tbody>';
  rows.forEach(function(r,k){h+='<tr'+(k===4?' class="big"':'')+'><td>'+r[0]+'</td>'+[0,1,2].map(function(i){return '<td>'+r[1](i)+'</td>'}).join('')+'</tr>'});
  $('mTbl').innerHTML=h+'</tbody>';
  var me=cs[2];
  $('mNet').textContent=nf(me.net)+' บาท'; $('mMo').textContent=nf(me.net/12)+' บาท'; $('mYrV').textContent=yr; $('mTot').textContent=nf(me.net*yr)+' บาท';
}
['mRai','mTree','mYld','mPrice','mShare','mFert','mOrgKg','mOrgP','mOth','mYr'].forEach(function(i){$(i).addEventListener('input',function(){money();if(T&&mode==='fert')T.heaps()})});

bark(); decide(); money();
})();
