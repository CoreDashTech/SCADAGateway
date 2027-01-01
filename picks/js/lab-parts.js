/* CoreDash Lab "Parts you need" widget — one shared file for all labs.
   A lab page loads:  <script src="picks/js/links.js"></script><script src="picks/js/lab-parts.js"></script>
   and then calls:    CDParts.list(parts, 'th'|'en')
   parts = [{ t:"text shown", q:"Thai shop search", e:"English shop search", pick:"esp32" (optional item id in Picks), nobuy:true (optional: mains/high-voltage, no shop button) }]
   Affiliate links: the same PICK_WRAP templates as the Picks catalogue (picks/js/links.js). Empty = plain search links. */
(function(){
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function shopUrl(k,th,en){
 var q=encodeURIComponent(th||en||''),e=encodeURIComponent(en||th||'');
 var u={shopee:'https://shopee.co.th/search?keyword='+q,lazada:'https://www.lazada.co.th/catalog/?q='+q,
  ali:'https://www.aliexpress.com/wholesale?SearchText='+e,amazon:'https://www.amazon.com/s?k='+e}[k];
 var w=window.PICK_WRAP&&window.PICK_WRAP[k];
 return w?w.replace('{URL}',encodeURIComponent(u)):u;
}
var NM={shopee:'Shopee',lazada:'Lazada',ali:'AliExpress',amazon:'Amazon'};
function btns(p,lang){
 var order=lang==='en'?['ali','amazon','shopee','lazada']:['shopee','lazada','ali','amazon'];
 return order.map(function(k){
  var aff=window.PICK_WRAP&&window.PICK_WRAP[k];
  return '<a class="cdp-b cdp-'+k+'" target="_blank" rel="'+(aff?'sponsored ':'')+'nofollow noopener" href="'+esc(shopUrl(k,p.q,p.e))+'">'+NM[k]+'</a>';
 }).join('');
}
function css(){
 if(document.getElementById('cdp-css'))return;
 var s=document.createElement('style');s.id='cdp-css';
 s.textContent='.cdp{list-style:none;margin:.3rem 0 0;padding:0;display:grid;gap:.55rem}'
 +'.cdp li{border:1px solid var(--line,#ddd8cc);border-radius:12px;padding:.55rem .7rem;background:var(--soft,#f1eee7)}'
 +'.cdp-t{font-weight:600;line-height:1.4}'
 +'.cdp-r{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.4rem;align-items:center}'
 +'.cdp-b,.cdp-p{font-size:.8rem;text-decoration:none;border-radius:999px;padding:.2rem .7rem;font-weight:700;border:1px solid transparent;white-space:nowrap}'
 +'.cdp-shopee{background:#ee4d2d;color:#fff}.cdp-lazada{background:#0f146d;color:#fff}.cdp-ali{background:#e62e04;color:#fff}.cdp-amazon{background:#232f3e;color:#fff}'
 +'.cdp-p{background:var(--pbg,#fff);color:var(--acd,#6b4c00);border-color:var(--acd,#6b4c00)}'
 +'.cdp-n{font-size:.82rem;color:var(--mut,#46536a)}'
 +'.cdp-d{margin-top:.6rem;font-size:.82rem;color:var(--mut,#46536a)}';
 document.head.appendChild(s);
}
window.CDParts={
 list:function(parts,lang){
  css();var en=lang==='en',h='<ul class="cdp">';
  parts.forEach(function(p){
   h+='<li><div class="cdp-t">'+esc(p.t)+'</div>';
   if(p.nobuy){h+='<div class="cdp-n">'+(en?'Mains / high-voltage gear: buy from an electrical shop and have a licensed electrician install it. No shop button on purpose.':'อุปกรณ์ไฟบ้าน/แรงสูง ซื้อที่ร้านไฟฟ้าและให้ช่างไฟติดตั้ง ไม่มีปุ่มร้านค้าโดยตั้งใจ')+'</div></li>';return}
   h+='<div class="cdp-r">';
   if(p.pick)h+='<a class="cdp-p" href="'+(window.CDParts.base||'')+'picks/?lang='+(en?'en':'th')+'#'+esc(p.pick)+'">'+(en?'Specs in Picks':'ดูสเปกใน Picks')+'</a>';
   h+=btns(p,lang)+'</div></li>';
  });
  h+='</ul><p class="cdp-d">'+(en
   ?'Shop buttons open a search in that shop. Some links may be affiliate links: if you buy through them we may earn a small commission at no extra cost to you. Check the real price, stock and seller reviews at the shop.'
   :'ปุ่มร้านค้าเป็นการค้นหาในร้านนั้น บางลิงก์อาจเป็นลิงก์พันธมิตร (Affiliate) ถ้าซื้อผ่านลิงก์ เราอาจได้ค่าคอมมิชชั่นเล็กน้อย โดยราคาที่คุณจ่ายไม่เพิ่มขึ้น ตรวจราคา สต็อก และรีวิวผู้ขายที่ร้านก่อนซื้อ')+'</p>';
  return h;
 },
 projects:function(lang){
  var en=lang==='en',P=[['autowater','รดน้ำอัตโนมัติตามความชื้นดิน','Soil-moisture auto watering'],['tankmon','ดูระดับน้ำถัง/บ่อจากมือถือ','Tank or pond level on your phone'],['weather','สถานีอากาศประจำสวน','A weather station for your own plot'],['classroom','ห้องเรียน IoT','IoT classroom']];
  css();
  return '<ul class="cdp">'+P.map(function(x){return '<li><div class="cdp-t">'+esc(en?x[2]:x[1])+'</div><div class="cdp-r"><a class="cdp-p" href="'+(window.CDParts.base||'')+'picks/?lang='+(en?'en':'th')+'#p-'+x[0]+'">'+(en?'Build list and budget in Picks':'ดูรายการอุปกรณ์และงบใน Picks')+'</a></div></li>'}).join('')+'</ul>';
 }
};
})();
