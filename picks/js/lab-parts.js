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

/* ===== Shopping list ("ตะกร้ารายการ"): shared by every lab page. Stored in this browser only (localStorage). ===== */
var CK='cdw.cart';
function ld(){try{return JSON.parse(localStorage.getItem(CK)||'[]')}catch(e){return[]}}
function sv(a){try{localStorage.setItem(CK,JSON.stringify(a))}catch(e){}}
function key(p){return (p.e||p.t||'').toLowerCase().replace(/\s+/g,' ').trim()}
function inCart(k){return ld().some(function(x){return x.k===k})}
function addBtn(p,lang){
 if(p.nobuy)return '';var en=lang==='en',k=key(p),on=inCart(k);
 return '<button type="button" class="cdp-add'+(on?' on':'')+'" data-k="'+esc(k)+'" data-t="'+esc(p.t)+'" data-q="'+esc(p.q||'')+'" data-e="'+esc(p.e||'')+'" data-pk="'+esc(p.pick||'')+'">'+(on?(en?'✓ In my list':'✓ อยู่ในรายการแล้ว'):(en?'+ Add to my list':'+ ใส่รายการของฉัน'))+'</button>';
}
function L(){return window.CDParts.lang==='en'?'en':'th'}
function count(){return ld().reduce(function(a,x){return a+(x.n||1)},0)}
function fab(){
 css2();var f=document.getElementById('cdp-fab');
 if(!f){f=document.createElement('button');f.id='cdp-fab';f.type='button';document.body.appendChild(f);f.onclick=function(){toggle()}}
 f.innerHTML='🛒 '+(L()==='en'?'My list':'รายการของฉัน')+' <b>'+count()+'</b>';f.style.display='block';
}
function css2(){
 if(document.getElementById('cdp-css2'))return;
 var s=document.createElement('style');s.id='cdp-css2';
 s.textContent='.cdp-add{font:inherit;font-size:.8rem;font-weight:700;border-radius:999px;padding:.2rem .7rem;border:1px dashed var(--acd,#6b4c00);background:transparent;color:var(--acd,#6b4c00);cursor:pointer;margin-left:auto}'
 +'.cdp-add.on{background:var(--acd,#6b4c00);color:var(--pbg,#fff);border-style:solid}'
 +'#cdp-fab{display:none;position:fixed;right:12px;bottom:12px;z-index:2147482000;background:#f5a623;color:#1a1200;border:0;border-radius:999px;padding:.5rem 1rem;font:inherit;font-weight:800;box-shadow:0 4px 16px rgba(0,0,0,.35);cursor:pointer}'
 +'#cdp-fab b{background:#1a1200;color:#f5a623;border-radius:999px;padding:0 .5rem;margin-left:.2rem}'
 +'#cdp-dr{position:fixed;right:0;top:0;bottom:0;width:min(440px,100vw);z-index:2147482500;background:var(--pbg,#fff);color:var(--tx,#111);border-left:1px solid var(--line,#ddd);box-shadow:-8px 0 30px rgba(0,0,0,.35);display:none;flex-direction:column;font:15px/1.5 system-ui,sans-serif}'
 +'#cdp-dr.open{display:flex}#cdp-dr header{display:flex;align-items:center;padding:.7rem 1rem;border-bottom:1px solid var(--line,#ddd);position:static;background:none}#cdp-dr header b{flex:1;font-size:1.05rem}'
 +'#cdp-dr .cdp-x{background:none;border:0;color:inherit;font-size:1.3rem;cursor:pointer}'
 +'#cdp-body{overflow:auto;padding:.7rem 1rem;flex:1}#cdp-body .it{border:1px solid var(--line,#ddd);border-radius:12px;padding:.55rem .7rem;margin-bottom:.6rem;background:var(--soft,#f1eee7)}'
 +'#cdp-body .q{display:inline-flex;align-items:center;gap:.4rem;margin:.3rem 0}#cdp-body .q button{width:26px;height:26px;border-radius:8px;border:1px solid var(--line,#ddd);background:var(--pbg,#fff);color:inherit;cursor:pointer}'
 +'#cdp-body .rm{float:right;background:none;border:0;color:var(--mut,#666);cursor:pointer;font-size:.8rem}'
 +'#cdp-ft{border-top:1px solid var(--line,#ddd);padding:.7rem 1rem;display:flex;flex-wrap:wrap;gap:.4rem}#cdp-ft button{font:inherit;font-size:.82rem;font-weight:700;border-radius:999px;padding:.3rem .8rem;border:1px solid var(--acd,#6b4c00);background:var(--pbg,#fff);color:var(--acd,#6b4c00);cursor:pointer}'
 +'#cdp-ft p{flex-basis:100%;margin:.2rem 0 0;font-size:.76rem;color:var(--mut,#666)}';
 document.head.appendChild(s);
}
function dr(){
 var d=document.getElementById('cdp-dr');
 if(!d){d=document.createElement('aside');d.id='cdp-dr';d.setAttribute('aria-label','Shopping list');document.body.appendChild(d)}
 return d;
}
function render(){
 var en=L()==='en',a=ld(),d=dr(),b='';
 if(!a.length)b='<p style="color:var(--mut,#666)">'+(en?'Your list is empty. Press "+ Add to my list" on any part.':'ยังไม่มีรายการ กดปุ่ม "+ ใส่รายการของฉัน" ที่อุปกรณ์ที่ต้องการ')+'</p>';
 a.forEach(function(x,i){
  var p={q:x.q,e:x.e,t:x.t};
  b+='<div class="it"><button class="rm" data-rm="'+i+'">'+(en?'remove':'ลบ')+'</button><div class="cdp-t">'+esc(x.t)+'</div><div class="q"><button data-mn="'+i+'">−</button><b>'+(x.n||1)+'</b><button data-pl="'+i+'">+</button> <span style="color:var(--mut,#666);font-size:.8rem">'+(en?'pcs':'ชิ้น')+'</span></div><div class="cdp-r">'+btns(p,L())+(x.pk?'<a class="cdp-p" href="'+(window.CDParts.base||'/')+'picks/?lang='+L()+'#'+esc(x.pk)+'">'+(en?'Specs':'ดูสเปก')+'</a>':'')+'</div></div>';
 });
 d.innerHTML='<header><b>🛒 '+(en?'My parts list':'รายการอุปกรณ์ของฉัน')+' ('+count()+')</b><button class="cdp-x" data-cx="1" aria-label="close">✕</button></header><div id="cdp-body">'+b+'</div><div id="cdp-ft"><button data-act="copy">'+(en?'Copy list':'คัดลอกรายการ')+'</button><button data-act="csv">'+(en?'Download CSV':'ดาวน์โหลด CSV')+'</button><button data-act="clear">'+(en?'Clear':'ล้างทั้งหมด')+'</button><p>'+(en?'Tap a shop button for each part to search it there. Stores do not share one cart, so the list keeps everything in one place. Some links may be affiliate links at no extra cost to you. Check the real price and stock at the shop. Stored only in this browser.':'กดปุ่มร้านของแต่ละรายการเพื่อค้นหาที่ร้านนั้น ร้านต่าง ๆ ใช้ตะกร้ารวมกันไม่ได้ รายการนี้จึงช่วยรวมทุกอย่างไว้ที่เดียว บางลิงก์อาจเป็นลิงก์พันธมิตร ราคาที่คุณจ่ายไม่เพิ่มขึ้น ตรวจราคาและสต็อกที่ร้านก่อนซื้อ รายการเก็บไว้ในเบราว์เซอร์นี้เท่านั้น')+'</p></div>';
}
function toggle(open){var d=dr();render();if(open===undefined)open=!d.classList.contains('open');d.classList.toggle('open',open)}
function textList(){return ld().map(function(x,i){return (i+1)+'. '+x.t+' x'+(x.n||1)+(x.e?'  ['+x.e+']':'')}).join('\n')}
function refreshBtns(){
 var en=L()==='en';
 Array.prototype.forEach.call(document.querySelectorAll('.cdp-add'),function(b){var on=inCart(b.getAttribute('data-k'));b.classList.toggle('on',on);b.textContent=on?(en?'✓ In my list':'✓ อยู่ในรายการแล้ว'):(en?'+ Add to my list':'+ ใส่รายการของฉัน')});
 fab();
}
document.addEventListener('click',function(e){
 var t=e.target;if(!t.closest)return;
 var ab=t.closest('.cdp-add');
 if(ab){var a=ld(),k=ab.getAttribute('data-k'),i=a.map(function(x){return x.k}).indexOf(k);
  if(i>-1)a.splice(i,1);else a.push({k:k,t:ab.getAttribute('data-t'),q:ab.getAttribute('data-q'),e:ab.getAttribute('data-e'),pk:ab.getAttribute('data-pk'),n:1});
  sv(a);refreshBtns();return}
 var d=document.getElementById('cdp-dr');if(!d||!d.contains(t))return;
 if(t.closest('[data-cx]')){d.classList.remove('open');return}
 var a2=ld(),m;
 if((m=t.closest('[data-rm]'))){a2.splice(+m.getAttribute('data-rm'),1);sv(a2);render();refreshBtns();return}
 if((m=t.closest('[data-pl]'))){var x=a2[+m.getAttribute('data-pl')];x.n=Math.min(99,(x.n||1)+1);sv(a2);render();refreshBtns();return}
 if((m=t.closest('[data-mn]'))){var y=a2[+m.getAttribute('data-mn')];y.n=Math.max(1,(y.n||1)-1);sv(a2);render();return}
 var act=t.closest('[data-act]');
 if(act){var w=act.getAttribute('data-act');
  if(w==='clear'){if(confirm(L()==='en'?'Clear the whole list?':'ล้างรายการทั้งหมด?')){sv([]);render();refreshBtns()}}
  if(w==='copy'){var tx=textList();try{navigator.clipboard.writeText(tx)}catch(er){var ta=document.createElement('textarea');ta.value=tx;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}act.textContent=L()==='en'?'Copied ✓':'คัดลอกแล้ว ✓'}
  if(w==='csv'){var rows=[['no','item','qty','search_keyword']].concat(ld().map(function(x,i){return [i+1,x.t,x.n||1,x.e||x.q||'']}));
   var csv='\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(',')}).join('\n');
   var a3=document.createElement('a');a3.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a3.download='coredash-parts-list.csv';a3.click()}
 }
});

window.CDParts={
 list:function(parts,lang){
  css();var en=lang==='en',h='<ul class="cdp">';window.CDParts.lang=lang;setTimeout(fab,0);
  parts.forEach(function(p){
   h+='<li><div class="cdp-t">'+esc(p.t)+'</div>';
   if(p.nobuy){h+='<div class="cdp-n">'+(en?'Mains / high-voltage gear: buy from an electrical shop and have a licensed electrician install it. No shop button on purpose.':'อุปกรณ์ไฟบ้าน/แรงสูง ซื้อที่ร้านไฟฟ้าและให้ช่างไฟติดตั้ง ไม่มีปุ่มร้านค้าโดยตั้งใจ')+'</div></li>';return}
   h+='<div class="cdp-r">';
   if(p.pick)h+='<a class="cdp-p" href="'+(window.CDParts.base||'')+'picks/?lang='+(en?'en':'th')+'#'+esc(p.pick)+'">'+(en?'Specs in Picks':'ดูสเปกใน Picks')+'</a>';
   h+=btns(p,lang)+addBtn(p,lang)+'</div></li>';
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
