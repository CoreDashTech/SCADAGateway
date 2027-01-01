/* ประมาณงบโซลาร์ปั๊ม */
(function(){
'use strict';
var tb=document.querySelector('#prTbl tbody'); if(!tb) return;
var $=function(i){return document.getElementById(i)};
var nf=function(n){return Number(Math.round(n)).toLocaleString('th-TH')};
/* [ชื่อ, จำนวน, ราคา/หน่วย, f=พบราคา / e=ประมาณ] */
var COMMON=[['ถังน้ำ 1,000 ลิตร ×2',1,5000,'e'],['ฐานยกถังสูง ~2.5 ม.',1,2000,'e'],['โซลินอยด์วาล์ว 4 โซน + กรอง + ข้อต่อ',1,1800,'e'],['ชุดควบคุม ESP32 + นาฬิกา + รีเลย์ + เซนเซอร์ + กล่อง',1,3200,'e'],['ท่อ PE 25 มม. 100 ม.',1,650,'e'],['สายน้ำหยด 100 ม.',1,1050,'e'],['ข้อต่อท่อ',1,300,'e'],['ตะแกรงกรอง + เช็ควาล์ว + ท่อดูด/ลูกลอย',1,600,'e'],['ลูกลอยตัดปั๊ม + ท่อล้น + วาล์วระบายท้องถัง',1,500,'e'],['ฟิวส์/เบรกเกอร์ DC + กันฟ้าผ่า',1,900,'e'],['แท่งกราวด์ + สายดิน + ท่อร้อยสาย',1,800,'e']];
var TIERS={
 A:[['แผงโซลาร์ รวม ~250 W',1,3000,'e'],['ปั๊ม DC 12 V ~180 W',1,1800,'e'],['ชาร์จคอนโทรลเลอร์ 12 V (PWM 30 A)',1,900,'e'],['แบตเตอรี่ 12 V ขนาดเล็ก (~30 Ah)',1,2500,'e'],['สายไฟปั๊ม 25 ตร.มม. ~24 ม. + สายแผง',1,4200,'e'],['โครงยึดแผง ฟิวส์ สวิตช์',1,1200,'e']],
 B:[['แผงโซลาร์ 550 W ×1',1,3500,'e'],['ปั๊ม DC บัสเลส 24 V 370 W',1,2750,'f'],['MPPT 40 A',1,7430,'f'],['แบตเตอรี่ 24 V (2×12 V ขนาดเล็ก)',1,5000,'e'],['สายไฟปั๊ม 6 ตร.มม. ~24 ม. + สายแผง',1,2000,'e'],['โครงเสายึดแผงใหญ่ ฟิวส์ สวิตช์',1,2500,'e'],['ตัวแปลงไฟ 24→12 V สำหรับวาล์วและกล่องควบคุม',1,400,'e']]
};
var cur='A', rows=[];
function load(t){cur=t;rows=TIERS[t].concat(COMMON).map(function(r){return r.slice()});draw()}
function draw(){
  tb.innerHTML=''; rows.forEach(function(r,i){var tr=document.createElement('tr');
    tr.innerHTML='<td>'+r[0]+'</td><td><input class="q" type="number" min="0" value="'+r[1]+'" data-i="'+i+'" data-k="1" aria-label="จำนวน"></td><td><input type="number" min="0" value="'+r[2]+'" data-i="'+i+'" data-k="2" aria-label="ราคาต่อหน่วย"></td><td class="n" id="prs'+i+'">'+nf(r[1]*r[2])+'</td><td><span class="tag '+(r[3]==='f'?'f':'')+'">'+(r[3]==='f'?'พบราคา':'ประมาณ')+'</span></td>';
    tb.appendChild(tr)});
  [].forEach.call(tb.querySelectorAll('input'),function(inp){inp.addEventListener('input',function(){rows[+inp.dataset.i][+inp.dataset.k]=+inp.value||0;sum()})});
  sum();
}
function sum(){
  var tot=0,lo=0,hi=0;
  rows.forEach(function(r,i){var v=r[1]*r[2];tot+=v;var d=(r[3]==='f')?.1:.3;lo+=v*(1-d);hi+=v*(1+d);var c=$('prs'+i);if(c)c.textContent=nf(v)});
  var res=tot*.1;
  $('prOut').innerHTML='<div class="row"><span>รวมก่อนสำรอง</span><b>'+nf(tot)+' บาท</b></div><div class="row"><span>สำรองหน้างาน 10%</span><b>'+nf(res)+' บาท</b></div><div class="row"><span><b>รวมทั้งหมด (ประมาณ)</b></span><b class="good">'+nf(tot+res)+' บาท</b></div><div class="row"><span>ช่วงที่เป็นไปได้ (พบราคา ±10% · ประมาณ ±30%)</span><b>'+nf(lo*1.1)+' – '+nf(hi*1.1)+' บาท</b></div><p class="ins-sm">ยังไม่รวมค่าแรงช่างและค่าขนส่ง ถ้าทำเองตามที่ออกแบบไว้ ค่าแรงตัดออกได้ ยกเว้นงานไฟฟ้ากับโครงถังที่ควรให้ผู้มีประสบการณ์ตรวจ</p>';
}
[].forEach.call($('prTier').children,function(b){b.addEventListener('click',function(){[].forEach.call($('prTier').children,function(x){x.classList.toggle('on',x===b)});load(b.dataset.t)})});
load('A');
})();
