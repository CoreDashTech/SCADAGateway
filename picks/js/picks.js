(function(){
var LK=window.PICK_LINKS||{}, cur='all', q='';
var $=function(i){return document.getElementById(i)};
function link(p,shop){var l=LK[p.id]&&LK[p.id][shop];
  if(l) return {h:l,aff:true};
  var k=encodeURIComponent(p.q);
  return {h:shop==='shopee'?'https://shopee.co.th/search?keyword='+k:'https://www.lazada.co.th/catalog/?q='+k,aff:false}}
function btn(p,shop){var L=link(p,shop);var a=document.createElement('a');a.href=L.h;a.target='_blank';
  a.rel=L.aff?'sponsored nofollow noopener':'nofollow noopener';a.className=shop==='shopee'?'sh':'lz';
  a.textContent=shop==='shopee'?'ดูที่ Shopee':'ดูที่ Lazada';return a}
function card(p){var d=document.createElement('article');d.className='card';d.dataset.c=p.c;
  d.innerHTML='<div class="ic">'+p.i+'</div>'+(p.tag?'<span class="tag">'+p.tag+'</span>':'')+'<h3></h3><p></p><details><summary>เลือกยังไงไม่ให้พลาด</summary><ul></ul></details><div class="buy"></div>';
  d.querySelector('h3').textContent=p.n;d.querySelector('p').textContent=p.use;
  var ul=d.querySelector('ul');p.tips.forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li)});
  var b=d.querySelector('.buy');b.appendChild(btn(p,'shopee'));b.appendChild(btn(p,'lazada'));
  if(p.tool){var a=document.createElement('a');a.className='rl link-tool';a.href='/farm/#install';a.textContent='🧮 ดูวิธีคำนวณ/ติดตั้งในเว็บ Farm';d.appendChild(a)}
  return d}
var grid=$('grid');window.PICKS.forEach(function(p){grid.appendChild(card(p))});
var bar=$('chips');window.PICK_CATS.forEach(function(c){var b=document.createElement('button');b.className='chip'+(c.k==='all'?' on':'');b.textContent=c.n;b.dataset.k=c.k;
  b.onclick=function(){cur=c.k;[].forEach.call(bar.children,function(x){x.classList.toggle('on',x===b)});apply()};bar.appendChild(b)});
$('s').addEventListener('input',function(){q=this.value.trim().toLowerCase();apply()});
function apply(){var n=0;[].forEach.call(grid.children,function(d,i){var p=window.PICKS[i];
  var ok=(cur==='all'||p.c===cur)&&(!q||(p.n+p.use).toLowerCase().indexOf(q)>-1);d.style.display=ok?'':'none';if(ok)n++});
  $('empty').style.display=n?'none':'block'}
var kits=$('kitList');window.PICK_KITS.forEach(function(k){var d=document.createElement('div');d.className='kit';
  var names=k.items.map(function(id){return window.PICKS.filter(function(p){return p.id===id})[0]}).filter(Boolean);
  d.innerHTML='<div class="ic">'+k.i+'</div><h3></h3><ul></ul><small></small>';d.querySelector('h3').textContent=k.n;d.querySelector('small').textContent=k.note;
  var ul=d.querySelector('ul');names.forEach(function(p){var li=document.createElement('li');li.textContent=p.n;ul.appendChild(li)});kits.appendChild(d)});
})();
