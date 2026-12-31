(function(){
  function v(id){var e=document.getElementById(id);var n=e?parseFloat(e.value):0;return isFinite(n)&&n>0?n:0}
  function fmt(n){return Math.round(n).toLocaleString('th-TH')}
  function run(){
    var rev=0,opex=0,i;
    for(i=1;i<=5;i++){rev+=v('r'+i);opex+=v('o'+i)}
    opex+=v('ow');
    var net=rev-opex,cap=v('cap');
    document.getElementById('kRev').textContent=fmt(rev)+' ฿';
    document.getElementById('kNet').textContent=fmt(net)+' ฿';
    var msg=document.getElementById('kMsg'),pay=document.getElementById('kPay');
    if(net<=0){pay.textContent='ไม่คืนทุน';msg.textContent='กำไรสุทธิไม่เป็นบวก ยังไม่ควรลงทุนตามตัวเลขนี้ ลองแก้ราคาหรือลดค่าใช้จ่าย'}
    else{var y=cap/net;pay.textContent=y.toFixed(1)+' ปี';msg.textContent=y>6?'คืนทุนนานกว่า 6 ปี เสี่ยงสูง ลองเริ่มให้เล็กลงก่อน':'คิดแบบง่าย คือ เงินลงทุน ÷ กำไรสุทธิต่อปี ตอนที่ผลผลิตเต็มที่'}
  }
  document.addEventListener('input',function(e){if(e.target&&e.target.closest&&e.target.closest('.calc'))run()});
  run();
})();
