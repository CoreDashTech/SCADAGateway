/* คาร์บอนเครดิต: แท็บ, 3D, เครื่องคิดเลข */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var root=$('carbon'); if(!root) return;
var tabs=[].slice.call(root.querySelectorAll('.rbtabs button')), panels=[].slice.call(root.querySelectorAll('.rbp'));
var nf=function(n,d){return Number(n).toLocaleString('th-TH',{maximumFractionDigits:d==null?0:d,minimumFractionDigits:d||0})};
var STEP=[[5,1.07],[10,1.34],[15,1.21],[20,1.08],[25,0.96]];
function rate(age){for(var i=0;i<STEP.length;i++) if(age<=STEP[i][0]) return STEP[i][1]; return 0.96}
var T=null;
function show(p){
  tabs.forEach(function(b){var on=b.dataset.p===p;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
  panels.forEach(function(x){x.hidden=(x.id!=='cbp-'+p)});
  if(T) T.run(p==='d3');
  if(p==='d3') init3d();
}
tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.p)})});

/* แท่งตามอายุ */
(function(){
  var lab=['1–5 ปี','6–10 ปี','11–15 ปี','16–20 ปี','21–25 ปี'], h='';
  STEP.forEach(function(s,i){h+='<div class="cb-bar" data-i="'+i+'"><span>'+lab[i]+'</span><i style="width:'+(s[1]/1.34*100)+'%"></i><b>'+s[1].toFixed(2)+'</b></div>'});
  $('cbBars').innerHTML=h;
})();
function markBar(age){var idx=0;for(var i=0;i<STEP.length;i++){if(age<=STEP[i][0]){idx=i;break}idx=i}
  [].forEach.call($('cbBars').children,function(e,i){e.classList.toggle('now',i===idx&&kind==='rubber')})}

/* 3D */
var kind='rubber', age=18;
function readout(){
  var a=+$('cbAge').value; age=a; $('cbAgeV').textContent=a;
  var r=rate(a), h='';
  if(kind==='rubber'){
    h='ยางพารา อายุ '+a+' ปี: ค่าเฉลี่ยประมาณ <b>'+r.toFixed(2)+' ตัน CO₂/ไร่/ปี</b><br>สวน 5 ไร่ ≈ <b>'+nf(r*5,1)+' ตัน/ปี</b>';
  } else {
    h=(kind==='yang'?'ยางนา':'มะพร้าว')+': <b>ยังไม่มีตัวเลขที่หน่วยงานรับรองให้ใช้</b><br>ต้องให้ผู้ประเมินวัดจริงและใช้วิธีคำนวณที่ อบก. ยอมรับ ภาพ 3D แสดงเพียงขนาดต้นที่โตตามอายุ';
  }
  $('cbRead').innerHTML=h; markBar(a);
  $('cbHud').innerHTML=(kind==='rubber'?'ยางพารา':kind==='yang'?'ยางนา':'มะพร้าว')+' · '+a+' ปี';
  if(T) T.set();
}
function init3d(){
  if(T){T.resize();return}
  var box=$('cb3d');
  if(!window.THREE||!THREE.OrbitControls){$('cb3dmsg').hidden=false;return}
  var renderer; try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){$('cb3dmsg').hidden=false;return}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)); box.insertBefore(renderer.domElement,box.firstChild);
  var scene=new THREE.Scene(); scene.background=new THREE.Color(0xdcecff); scene.fog=new THREE.Fog(0xdcecff,18,50);
  var cam=new THREE.PerspectiveCamera(42,1,.1,90); cam.position.set(11,5.5,13); 
  var ctl=new THREE.OrbitControls(cam,renderer.domElement); ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.target.set(0,2.2,0); ctl.maxPolarAngle=Math.PI*0.49;
  scene.add(new THREE.HemisphereLight(0xffffff,0x6b7a4f,.95));
  var sun=new THREE.DirectionalLight(0xfff3d6,.9); sun.position.set(4,8,5); scene.add(sun);
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({color:0x6e8f3e})); ground.rotation.x=-Math.PI/2; scene.add(ground);
  var forest=new THREE.Group(); scene.add(forest);
  var pos=[[-3.2,-2],[0,-2.4],[3.2,-2],[-1.6,1.6],[1.6,1.8]];
  var trunkMat=new THREE.MeshLambertMaterial({color:0x6a5540}), leafMat=new THREE.MeshLambertMaterial({color:0x2f8f3c}), leaf2=new THREE.MeshLambertMaterial({color:0x3aa04b});
  var trees=[];
  function treeH(a){ if(kind==='coco') return Math.min(1.2+a*.42,9); if(kind==='yang') return Math.min(1+a*.62,14); return Math.min(1+a*.5,11) }
  function build(){
    while(forest.children.length) forest.remove(forest.children[0]); trees=[];
    var H=treeH(age)*0.62, ts=Math.min(1,0.3+age/12);
    pos.forEach(function(p,i){
      var g=new THREE.Group(); g.position.set(p[0],0,p[1]);
      var rad=(kind==='coco'?.12:kind==='yang'?.13:.1)*(0.5+ts*.7)+(kind==='yang'?.04:0);
      var tr=new THREE.Mesh(new THREE.CylinderGeometry(rad*.8,rad,H,12),trunkMat); tr.position.y=H/2; g.add(tr);
      if(kind==='coco'){
        for(var k=0;k<7;k++){var fr=new THREE.Mesh(new THREE.ConeGeometry(.18,1.6+ts*.6,4),leafMat); fr.position.set(0,H,0); var an=k/7*Math.PI*2; fr.rotation.z=Math.PI/2.4; fr.rotation.y=an; fr.translateY(.5); g.add(fr)}
        g.userData.top=H+.3;
      } else if(kind==='yang'){
        var c=new THREE.Mesh(new THREE.SphereGeometry(.9+ts*.9,16,12),leafMat); c.position.y=H+.3; c.scale.y=.8; g.add(c);
        var c2=new THREE.Mesh(new THREE.SphereGeometry(.6+ts*.6,14,10),leaf2); c2.position.set(.4,H+.9+ts*.3,.1); g.add(c2); g.userData.top=H+.8;
      } else {
        var c=new THREE.Mesh(new THREE.SphereGeometry(.75+ts*.8,16,12),leafMat); c.position.y=H+.2; c.scale.y=.75; g.add(c);
        var c2=new THREE.Mesh(new THREE.SphereGeometry(.5+ts*.5,14,10),leaf2); c2.position.set(-.3,H+.7,.2); g.add(c2); g.userData.top=H+.5;
      }
      forest.add(g); trees.push(g);
    });
    ctl.target.set(0,Math.max(1.4,H*.5),0);
  }
  /* CO2 */
  var dotGeo=new THREE.SphereGeometry(.07,8,6), dotMat=new THREE.MeshBasicMaterial({color:0x8a94a8,transparent:true,opacity:.85}), dots=[];
  for(var i=0;i<90;i++){var m=new THREE.Mesh(dotGeo,dotMat); m.userData.t=Math.random(); m.userData.k=i%trees.length; scene.add(m); dots.push(m)}
  function nDots(){ if(kind!=='rubber') return 40; return Math.round(rate(age)/1.34*70+10) }
  var running=false, last=0;
  function tick(t){
    if(!running) return; requestAnimationFrame(tick);
    var dt=Math.min(.05,(t-last)/1000||.016); last=t; var n=nDots();
    dots.forEach(function(m,i){
      if(i>=n){m.visible=false;return}
      m.visible=true; var tr=trees[i%trees.length]; if(!tr) return;
      m.userData.t+=dt*.25; if(m.userData.t>1){m.userData.t=0; m.userData.a=Math.random()*6.28; m.userData.r=2+Math.random()*2.2}
      var u=m.userData.t, a=m.userData.a||0, r=(m.userData.r||3)*(1-u);
      m.position.set(tr.position.x+Math.cos(a)*r,tr.userData.top+ (1-u)*2.6, tr.position.z+Math.sin(a)*r);
      m.material.opacity=.85;
    });
    ctl.update(); renderer.render(scene,cam);
  }
  function resize(){var w=box.clientWidth,h=box.clientHeight||440; renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix()}
  window.addEventListener('resize',resize);
  T={resize:resize,set:function(){build()},run:function(on){if(on&&!running){running=true;requestAnimationFrame(tick)}else if(!on){running=false}}};
  build(); resize(); T.run(true); readout();
}
$('cbAge').addEventListener('input',readout);
[].forEach.call($('cbKind').children,function(b){b.addEventListener('click',function(){
  kind=b.dataset.k; [].forEach.call($('cbKind').children,function(x){x.classList.toggle('on',x===b)}); readout()})});
readout();

/* เครื่องคิดเลข */
function calc(){
  var rai=Math.max(0,+$('ccRai').value||0), r=+$('ccAge').value, price=Math.max(0,+$('ccPrice').value||0), sh=Math.min(100,Math.max(0,+$('ccShare').value||0))/100, cost=Math.max(0,+$('ccCost').value||0);
  var t=rai*r, gross=t*price, mine=gross*sh-cost;
  $('ccOut').innerHTML='<div>ดูดซับรวม (ค่าเฉลี่ย)</div><div class="n">'+nf(t,1)+' ตัน CO₂/ปี</div>'+
   '<div class="cb-rows"><div><span>มูลค่าเครดิตก่อนหัก</span><b>'+nf(gross)+' บาท/ปี</b></div><div><span>ส่วนที่ถึงมือคุณ ('+Math.round(sh*100)+'%)</span><b>'+nf(gross*sh)+' บาท/ปี</b></div><div><span>หักค่าใช้จ่ายของคุณ</span><b>− '+nf(cost)+'</b></div><div><span><b>คงเหลือ</b></span><b class="'+(mine>0?'good':'bad')+'">'+nf(mine)+' บาท/ปี</b></div></div>'+
   '<div>เฉลี่ยต่อไร่ ประมาณ <b>'+nf(rai?mine/rai:0)+' บาท/ไร่/ปี</b></div>'+
   '<p class="cb-small" style="margin:8px 0 0">เทียบ: ค่าเฉลี่ยรายได้สุทธิจากน้ำยางที่คำนวณไว้ในแท็บยางพารา ประมาณหลักหมื่นบาทต่อปีสำหรับ 5 ไร่ คาร์บอนเป็นรายได้เสริมเล็ก ๆ ไม่ใช่รายได้หลัก</p>';
  /* ทำเอง: ต้นทุนคงที่รวมครั้งแรก + ผู้ตรวจ 1 ครั้ง, กระจายใน 10 ปี */
  var fixed=5000+5000+15000+50000, years=10, perYear=fixed/years, perRai=r*price;
  var need=perRai>0?Math.ceil(perYear/perRai):0;
  $('ccSolo').innerHTML='<p style="margin:0">ต้นทุนขั้นต่ำของโครงการเดียว (ขึ้นทะเบียน 5,000 + รับรอง 5,000 + ผู้ตรวจ 15,000 + ที่ปรึกษาขั้นต่ำ 50,000) ≈ <b>'+nf(fixed)+' บาท</b> เฉลี่ย '+nf(perYear)+' บาท/ปี ถ้ากระจาย '+years+' ปี</p>'+
   '<p>ที่ราคา '+nf(price)+' บาท และอัตรา '+r.toFixed(2)+' ตัน/ไร่/ปี ต้องมีอย่างน้อยประมาณ <b class="bad">'+nf(need)+' ไร่</b> ถึงจะเท่าทุนต่อปี (ยังไม่นับการตรวจซ้ำทุกปี) สวน '+nf(rai)+' ไร่ของคุณ '+(rai>=need?'<b class="good">เกินเกณฑ์นี้</b>':'<b class="bad">ต่ำกว่านี้มาก</b>')+' จึงควรเข้ากลุ่มมากกว่าทำเอง</p>'+
   '<p class="cb-small" style="margin:0">เป็นการประมาณหยาบเพื่อให้เห็นขนาด ไม่ใช่ใบเสนอราคา ค่าจริงขึ้นกับที่ปรึกษาและ VVB</p>';
}
['ccRai','ccAge','ccPrice','ccShare','ccCost'].forEach(function(id){$(id).addEventListener('input',calc);$(id).addEventListener('change',calc)});
calc();
})();
