/* ทำจริง · ปลูกอะไรดี · หาตลาด · พึ่งพาตัวเอง */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var root=$('real'); if(!root) return;
var tabs=[].slice.call(root.querySelectorAll('.rbtabs button')), panels=[].slice.call(root.querySelectorAll('.rbp'));
function show(p){
  tabs.forEach(function(b){var on=b.dataset.p===p;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
  panels.forEach(function(x){x.hidden=(x.id!=='rlp-'+p)});
  if(p!=='clips') [].forEach.call(root.querySelectorAll('video'),function(v){v.pause()});
}
tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.p)})});
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- พืช ---------- */
var CROPS=[
 {n:'ยางพารา (ปลูกเพิ่มหรือปลูกแทน)',e:'🌳',light:'sun',water:0,yrs:7,labor:2,risk:1,note:'รายได้หลักเดิมของคุณ ใช้แรงงานกรีดทุกรอบ ควรดูแลต้นเดิมให้กรีดได้นานก่อน'},
 {n:'ยางนา',e:'🌲',light:'sun',water:0,yrs:15,labor:0,risk:1,note:'เป็นเงินเก็บระยะยาว ดูแลน้อย ต้องลงทะเบียนตามกฎหมายป่าไม้ก่อนตัดขาย'},
 {n:'มะพร้าว',e:'🥥',light:'sun',water:1,yrs:4,labor:1,risk:2,note:'ราคาปี 2569 แกว่งหนัก ควรปลูกเป็นพืชเสริมบนคัน และหาผู้ซื้อหรือแปรรูปก่อน'},
 {n:'กล้วย',e:'🍌',light:'sun',water:1,yrs:1,labor:1,risk:1,note:'ให้เงินภายในปีเดียว ปลูกแซมคันได้ ต้องหาผู้ซื้อประจำ เพราะเก็บนานไม่ได้'},
 {n:'ขมิ้น ข่า กระชาย',e:'🌿',light:'both',water:1,yrs:0.8,labor:1,risk:1,note:'ชอบร่มรำไร เหมาะใต้ต้นไม้ ขายสดหรือแปรรูปเป็นผง ราคาขึ้นลงตามฤดู'},
 {n:'ผักสวนครัวบนคัน',e:'🥬',light:'sun',water:2,yrs:0.2,labor:2,risk:1,note:'ได้เงินเร็วที่สุด ใช้น้ำและแรงงานมาก เหมาะขายตลาดนัดใกล้บ้านและกินเอง'},
 {n:'มะรุม',e:'🌱',light:'sun',water:0,yrs:0.7,labor:1,risk:2,note:'ทนแล้ง โตเร็ว ตลาดยังไม่แน่นอน ต้องรู้ผู้ซื้อก่อน เช่น ผู้แปรรูปผงหรือชา'},
 {n:'ไผ่',e:'🎋',light:'sun',water:1,yrs:3,labor:1,risk:1,note:'ใช้เองได้ทั้งปักค้ำ ทำรั้ว ขายหน่อหรือลำ ตลาดขึ้นกับพื้นที่'},
 {n:'กาแฟหรือโกโก้ใต้ร่ม',e:'☕',light:'shade',water:2,yrs:3,labor:2,risk:2,note:'กยท. มีโครงการสนับสนุนปลูกร่วมยาง ต้องมีแหล่งน้ำ และต้องเรียนรู้การแปรรูป'},
 {n:'ผักหวานป่า',e:'🍃',light:'shade',water:1,yrs:3,labor:1,risk:1,note:'ชอบร่มรำไร โตช้า ราคามักสูงกว่าผักทั่วไป ควรถามตลาดท้องถิ่นก่อน'}
];
function score(c,a){
  var s=0,why=[],warn=[];
  if(a.area==='shade'){ if(c.light==='sun'){s-=9;warn.push('ต้องการแดดเต็ม ใต้ร่มอาจโตไม่ดี')} else if(c.light==='shade'){s+=2;why.push('ชอบร่ม เหมาะใต้ต้นไม้')} else {s+=1;why.push('ทนร่มรำไรได้')} }
  else { if(c.light==='shade'){s-=3;warn.push('ชอบร่ม แดดเต็มอาจเหี่ยว')} else {s+=1} }
  if(a.water==='no'){ if(c.water===2){s-=4;warn.push('ต้องมีน้ำหน้าแล้ง')} else if(c.water===1){s-=1;warn.push('ต้นเล็กควรมีน้ำช่วยช่วงแรก')} else {s+=1.5;why.push('ทนแล้ง อาศัยน้ำฝนได้')} }
  if(a.time==='fast'){ if(c.yrs<=1){s+=3;why.push('ได้เงินภายใน 1 ปี')} else if(c.yrs<=3){s+=0} else {s-=2;warn.push('รอนาน กว่าจะได้เงิน')} }
  if(a.time==='mid'){ if(c.yrs>=2&&c.yrs<=5){s+=3;why.push('เริ่มได้เงินราว '+c.yrs+' ปี')} else if(c.yrs<2){s+=1} else {s-=1.5} }
  if(a.time==='long'){ if(c.yrs>=10){s+=4;why.push('เป็นเงินเก็บระยะยาว')} else if(c.yrs>=5){s+=1} else {s-=1} }
  if(a.labor==='few'){ if(c.labor===2){s-=2;warn.push('ใช้แรงงานมาก')} else if(c.labor===0){s+=1.5;why.push('ดูแลน้อย')} }
  if(a.mkt==='no'){ if(c.risk===2){s-=2;warn.push('ราคาเสี่ยง ควรหาผู้ซื้อก่อน')} else {s-=0.3} }
  else { s+=0.5 }
  return {s:s,why:why,warn:warn};
}
function pick(){
  var a={area:$('qArea').value,water:$('qWater').value,time:$('qTime').value,labor:$('qLabor').value,mkt:$('qMkt').value};
  var r=CROPS.map(function(c){var x=score(c,a);return {c:c,s:x.s,why:x.why,warn:x.warn}}).sort(function(p,q){return q.s-p.s}).slice(0,3);
  $('qOut').innerHTML='<h3>3 พืชที่เหมาะกับคุณตอนนี้</h3>'+r.map(function(x,i){
    return '<div class="rl-top"><h4><span class="n">'+(i+1)+'</span>'+x.c.e+' '+x.c.n+'</h4>'+
      (x.why.length?'<p><b>ทำไมเหมาะ:</b> '+x.why.join(' · ')+'</p>':'')+
      (x.warn.length?'<p class="w"><b>ระวัง:</b> '+x.warn.join(' · ')+'</p>':'')+
      '<p>'+x.c.note+'</p></div>';
  }).join('');
}
function crops(){
  $('rlCrops').innerHTML=CROPS.map(function(c){
    var w=['ไม่ต้องรดน้ำมาก','รดน้ำบ้าง','ต้องมีน้ำ'][c.water], l=['ดูแลน้อย','ดูแลปานกลาง','ใช้แรงงานมาก'][c.labor];
    var t=c.yrs<1?('เริ่มได้เงิน ~'+Math.round(c.yrs*12)+' เดือน'):('เริ่มได้เงิน ~'+c.yrs+' ปี');
    return '<div class="rl-crop"><h4>'+c.e+' '+c.n+'</h4><div class="rl-tags"><span>'+t+'</span><span>'+w+'</span><span>'+l+'</span></div><p>'+c.note+'</p></div>';
  }).join('');
}
['qArea','qWater','qTime','qLabor','qMkt'].forEach(function(i){$(i).addEventListener('change',pick)});

/* ---------- ตารางผู้ซื้อ ---------- */
var BUY=['ยางพารา','ยางนา','มะพร้าว','พืชเสริม (กล้วย ขมิ้น ฯลฯ)'];
var buy={}; try{buy=JSON.parse(store.get('fsl_buy')||'{}')}catch(e){buy={}}
function buyTbl(){
  var h='<thead><tr><th>พืช</th><th>ผู้ซื้อ 1 · ราคา</th><th>ผู้ซื้อ 2 · ราคา</th><th>ผู้ซื้อ 3 · ราคา</th></tr></thead><tbody>';
  BUY.forEach(function(n,i){h+='<tr><td>'+n+'</td>'+[0,1,2].map(function(j){var k=i+'_'+j;return '<td><input data-k="'+k+'" value="'+String(buy[k]||'').replace(/"/g,'&quot;')+'" placeholder="ชื่อ / เบอร์ / ราคา" aria-label="'+n+' ผู้ซื้อ '+(j+1)+'"></td>'}).join('')+'</tr>'});
  $('buyTbl').innerHTML=h+'</tbody>';
  [].forEach.call($('buyTbl').querySelectorAll('input'),function(el){el.addEventListener('input',function(){buy[el.dataset.k]=el.value;store.set('fsl_buy',JSON.stringify(buy))})});
}
$('buyPrint').addEventListener('click',function(){window.print()});

/* ---------- ข้อความทักผู้ซื้อ ---------- */
function msg(){
  $('mgOut').value='สวัสดีครับ ผมมี'+($('mgCrop').value||'ผลผลิต')+' ประมาณ '+($('mgQty').value||'…')+' สนใจรับซื้อไหมครับ\nขอถามราคารับซื้อ จุดรับของ ขั้นต่ำต่อครั้ง และเงื่อนไขการจ่ายเงิน\nถ้าสะดวก ผมส่งรูปและคลิปสวนให้ดูครับ ขอบคุณครับ';
}
['mgCrop','mgQty'].forEach(function(i){$(i).addEventListener('input',msg)});
$('mgCopy').addEventListener('click',function(){
  var t=$('mgOut').value,done=function(ok){$('mgDone').textContent=ok?'คัดลอกแล้ว':'คัดลอกไม่ได้ กดค้างที่ข้อความแล้วเลือกคัดลอก'};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done(true)},function(){$('mgOut').select();done(false)})}
  else{$('mgOut').select();done(false)}
});

/* ---------- 5 อย่างสัปดาห์นี้ ---------- */
var TODO=['โทรถาม กยท. เรื่องโครงการสวนยางอารยเกษตร ปี 2570 (วันรับสมัคร เอกสารที่ต้องใช้)','ถามสำนักงานป่าไม้จังหวัด เรื่องลงทะเบียนและตัดขายยางนา','เก็บตัวอย่างดินส่งวิเคราะห์ เพื่อเลือกสูตรปุ๋ยยาง','ทักหรือโทรหาผู้ซื้อ 3 ราย (ยาง มะพร้าว พืชเสริม) แล้วจดราคา','ถ่ายคลิปทำจริง 1 คลิป ลงเพจหรือกลุ่ม LINE เพื่อให้คนรู้จักสวนคุณ'];
var done={}; try{done=JSON.parse(store.get('fsl_todo')||'{}')}catch(e){done={}}
$('rlTodo').innerHTML=TODO.map(function(t,i){return '<label><input type="checkbox" data-i="'+i+'"'+(done[i]?' checked':'')+'><span>'+t+'</span></label>'}).join('');
[].forEach.call($('rlTodo').querySelectorAll('input'),function(el){el.addEventListener('change',function(){done[el.dataset.i]=el.checked;store.set('fsl_todo',JSON.stringify(done))})});

crops(); pick(); buyTbl(); msg();
})();
