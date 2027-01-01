/* ติดตั้งโซลาร์ปั๊ม: แท็บ, น้ำไหล, จำลองการสั่งงาน, คำนวณ */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var root=$('install'); if(!root) return;
var tabs=[].slice.call(root.querySelectorAll('.rbtabs button')), panels=[].slice.call(root.querySelectorAll('.rbp'));
var nf=function(n,d){return Number(n).toLocaleString('th-TH',{maximumFractionDigits:d==null?0:d,minimumFractionDigits:d||0})};
tabs.forEach(function(b){b.addEventListener('click',function(){
  tabs.forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',on?'true':'false')});
  panels.forEach(function(p){p.hidden=(p.id!=='inp-'+b.dataset.p)});
})});
/* น้ำไหล */
var svg=$('insSvg'), running=true;
function setRun(){svg.classList.toggle('ins-run',running);$('insRun').textContent=running?'⏸ หยุดปั๊ม':'▶ เปิดปั๊ม (ดูน้ำไหล)'}
$('insRun').addEventListener('click',function(){running=!running;setRun()}); setRun();

/* จำลองสั่งงาน */
var want=[false,false,false,false];
function hh(t){var h=Math.floor(t),m=(t-h)*60;return (h<10?'0':'')+h+':'+(m?'30':'00')}
function inWin(t){return (t>=5.5&&t<=8.5)||(t>=16.5&&t<=18.5)}
function sim(){
  var t=+$('smT').value,p=+$('smP').value,clk=$('smC').checked,z=[],i;
  $('smTv').textContent=hh(t);$('smPv').textContent=p;
  for(i=1;i<=4;i++){z.push(+$('smZ'+i).value);$('smZ'+i+'v').textContent=z[i-1]}
  for(i=0;i<4;i++){if(z[i]<35) want[i]=true; else if(z[i]>60) want[i]=false}
  var pondOK=p>=30, win=inWin(t), any=want.some(Boolean);
  var go=clk&&win&&pondOK, open=want.map(function(w){return w&&go}), pump=open.some(Boolean);
  var why=[];
  why.push(clk?'นาฬิกาปกติ':'<b>นาฬิกาเสีย → ระบบไม่รดเอง</b> (ตั้งใจออกแบบให้ปลอดภัยไว้ก่อน)');
  why.push(win?'อยู่ในช่วงเวลารด (เช้า/เย็น ลดการระเหย)':'อยู่นอกช่วงเวลารด ระบบรอ');
  why.push(pondOK?'น้ำสระพอ ('+p+' ซม. เหนือปั๊ม)':'<b>น้ำสระต่ำกว่า 30 ซม. → หยุดปั๊มกันเดินแห้ง</b>');
  why.push(any?'มีโซนขอน้ำ: '+want.map(function(w,k){return w?'โซน '+(k+1):''}).filter(Boolean).join(', '):'ทุกโซนชื้นพอ ไม่ต้องรด');
  var st=$('smPump');
  if(pump){st.className='ins-state on';st.innerHTML='🟢 ปั๊มทำงาน<small>เติมน้ำขึ้นถัง ขณะวาล์วเปิดรด '+open.filter(Boolean).length+' โซน</small>'}
  else if(any&&!pondOK){st.className='ins-state stop';st.innerHTML='🔴 หยุดเพื่อป้องกัน<small>มีโซนแห้ง แต่น้ำสระต่ำเกินไป</small>'}
  else{st.className='ins-state off';st.innerHTML='⚪ ปั๊มหยุด<small>'+(any?'รอเวลา/เงื่อนไขครบ':'ทุกโซนชื้นพอ')+'</small>'}
  $('smZones').innerHTML=z.map(function(v,k){return '<div class="ins-z'+(open[k]?' open':'')+'"><b>โซน '+(k+1)+'</b>'+v+'%<div class="m"><i style="width:'+v+'%"></i></div>'+(open[k]?'💧 วาล์วเปิด':(want[k]?'ขอน้ำ รอ':'ปิด'))+'</div>'}).join('');
  $('smWhy').innerHTML=why.map(function(w){return '<li>'+w+'</li>'}).join('');
}
['smT','smP','smZ1','smZ2','smZ3','smZ4'].forEach(function(id){$(id).addEventListener('input',sim)});$('smC').addEventListener('change',sim);sim();

/* คำนวณ */
var CABLE=[1.5,2.5,4,6,10,16,25,35,50,70], FUSE=[5,7.5,10,15,20,25,30,40,50,60,80,100];
function up(a,v){for(var i=0;i<a.length;i++) if(a[i]>=v) return a[i]; return null}
function calc(){
  var W=+$('zW').value||0,V=+$('zV').value,H=+$('zH').value||0,S=+$('zS').value||5,L=+$('zL').value||0,Q=+$('zQ').value||0,N=+$('zN').value||0,Hd=+$('zHd').value||0;
  var I=W/V, fuse=up(FUSE,I*1.25), Wh=W*H, panel=Wh/(S*0.7), bat=Wh/(V*0.5);
  var a=2*L*I*0.0175/(0.03*V), cab=up(CABLE,a);
  var vol=Q*60*H, hrs=Q?N/(Q*60):0, hp=W/746;
  var hyd=9.81*(Q/60)*Hd; /* วัตต์ที่น้ำได้รับ (Q ลิตร/นาที -> ลิตร/วินาที = กก./วินาที) */
  var cabTxt=cab?cab+' ตร.มม.':'เกิน 70 ตร.มม. ใช้ระบบแรงดันสูงขึ้น';
  var warn=(cab&&cab>=16)?'<p class="bad"><b>สายใหญ่มาก</b> ที่ระยะนี้ ลองขยับแผง/กล่องควบคุมเข้าใกล้ปั๊ม หรือเปลี่ยนเป็น 24 V</p>':'';
  var o='';
  o+='<div class="hd">ไฟฟ้า</div>';
  o+='<div class="row"><span>กระแสปั๊ม</span><b>'+nf(I,1)+' A</b></div>';
  o+='<div class="row"><span>ฟิวส์ที่ควรใช้ (×1.25)</span><b>'+(fuse||'สูงกว่า 100')+' A</b></div>';
  o+='<div class="row"><span>พลังงานต่อวัน</span><b>'+nf(Wh)+' Wh</b></div>';
  o+='<div class="row"><span>แผงโซลาร์ขั้นต่ำ</span><b class="good">'+nf(panel)+' W</b></div>';
  o+='<div class="row"><span>แบตเตอรี่ถ้าสูบจากแบตล้วนหนึ่งวัน</span><b>'+nf(bat)+' Ah</b></div>';
  o+='<div class="hd">สายไฟปั๊ม (แรงดันตก ≤ 3%)</div>';
  o+='<div class="row"><span>พื้นที่หน้าตัดที่ต้องการ</span><b>'+nf(a,1)+' ตร.มม.</b></div>';
  o+='<div class="row"><span>เบอร์สายที่ซื้อ</span><b class="'+(cab&&cab>=16?'bad':'good')+'">'+cabTxt+'</b></div>'+warn;
  o+='<div class="hd">น้ำ</div>';
  o+='<div class="row"><span>แรงม้าเทียบเท่า</span><b>'+nf(hp,2)+' HP</b></div>';
  o+='<div class="row"><span>น้ำที่ปั๊มได้ใน '+H+' ชม.</span><b>'+nf(vol)+' ลิตร</b></div>';
  o+='<div class="row"><span>เทียบความต้องการ '+nf(N)+' ลิตร/วัน</span><b class="'+(vol>=N?'good':'bad')+'">'+(vol>=N?'พอ':'ไม่พอ ต้องสูบ '+nf(hrs,1)+' ชม.')+'</b></div>';
  o+='<div class="row"><span>พลังงานน้ำขั้นต่ำที่ความสูง '+nf(Hd,1)+' ม.</span><b>'+nf(hyd,1)+' W</b></div>';
  o+='<p class="ins-sm">ปั๊มขนาดเล็กมีประสิทธิภาพจริงต่ำกว่าทฤษฎีมาก ถ้าวัตต์ปั๊มน้อยกว่าพลังงานน้ำขั้นต่ำ แสดงว่าปั๊มไม่พอ อัตราไหลที่ใส่ต้องเป็นค่าที่ป้ายให้ที่ความสูงนั้น</p>';
  $('zOut').innerHTML=o;
}
['zW','zV','zH','zS','zL','zQ','zN','zHd'].forEach(function(id){$(id).addEventListener('input',calc);$(id).addEventListener('change',calc)});calc();
})();
