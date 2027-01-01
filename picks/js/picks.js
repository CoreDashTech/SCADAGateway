(function(){
var D=document,$=function(i){return D.getElementById(i)},LK=window.PICK_LINKS||{},PK=window.PICKS;
var lang='th';try{var u=new URLSearchParams(location.search).get('lang');lang=(u==='en'||u==='th')?u:(localStorage.getItem('pk_lang')||'th')}catch(e){}
var st={cat:'all',q:'',sort:'rec',bud:'all',wish:[],cmp:[],open:null};
try{st.wish=JSON.parse(localStorage.getItem('pk_wish')||'[]').filter(function(i){return byId(i)})}catch(e){}
function t(s){if(s==null)return '';var i=String(s).indexOf('|');if(i<0)return s;return lang==='en'?s.slice(i+1):s.slice(0,i)}
function byId(id){return PK.filter(function(p){return p.id===id})[0]}
function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function fmt(n){return Math.round(n).toLocaleString(lang==='th'?'th-TH':'en-US')+' ฿'}
function rng(b){return fmt(b[0])+' – '+fmt(b[1])}
function link(p,shop){var l=LK[p.id]&&LK[p.id][shop];if(l)return{h:l,aff:true};var k=encodeURIComponent(p.q);return{h:shop==='shopee'?'https://shopee.co.th/search?keyword='+k:'https://www.lazada.co.th/catalog/?q='+k,aff:false}}
function shopBtn(p,shop){var L=link(p,shop),a=el('a',shop==='shopee'?'sh':'lz',shop==='shopee'?t('ดูที่ Shopee|View on Shopee'):t('ดูที่ Lazada|View on Lazada'));a.href=L.h;a.target='_blank';a.rel=(L.aff?'sponsored ':'')+'nofollow noopener';return a}
function save(){try{localStorage.setItem('pk_wish',JSON.stringify(st.wish))}catch(e){}}

/* ---------- static text ---------- */
function applyStatic(){D.documentElement.lang=lang;
 [].forEach.call(D.querySelectorAll('[data-t]'),function(n){n.textContent=t(n.getAttribute('data-t'))});
 [].forEach.call(D.querySelectorAll('[data-tp]'),function(n){n.placeholder=t(n.getAttribute('data-tp'))});
 [].forEach.call(D.querySelectorAll('[data-ta]'),function(n){n.setAttribute('aria-label',t(n.getAttribute('data-ta')))});
 D.title=t('CoreDash Picks · อุปกรณ์ที่ใช้จริง สายเกษตร โซลาร์ IoT และโปรแกรมเมอร์|CoreDash Picks · Gear for farm solar, IoT and developers');
 $('lgTH').classList.toggle('on',lang==='th');$('lgEN').classList.toggle('on',lang==='en')}

/* ---------- cards ---------- */
function specMini(p){var ul=el('ul','mini');p.s.slice(0,3).forEach(function(s){var li=el('li');var b=el('b',null,t(s[0])+': ');li.appendChild(b);li.appendChild(D.createTextNode(t(s[1])));ul.appendChild(li)});return ul}
function card(p){var d=el('article','card');
 var top=el('div','ph');top.innerHTML=window.pickArt(p.id,p.c);if(p.tag){top.appendChild(el('span','tag',t(p.tag)))}
 var hb=el('button','heart'+(st.wish.indexOf(p.id)>-1?' on':''),'♥');hb.title=t('เก็บไว้ในรายการของฉัน|Save to my list');hb.setAttribute('aria-label',hb.title);hb.onclick=function(e){e.stopPropagation();toggleWish(p.id)};top.appendChild(hb);
 top.onclick=function(){openItem(p.id)};top.style.cursor='pointer';d.appendChild(top);
 var bd=el('div','bd');var h=el('h3',null,t(p.n));h.style.cursor='pointer';h.onclick=function(){openItem(p.id)};bd.appendChild(h);
 bd.appendChild(el('p','use',t(p.use)));bd.appendChild(specMini(p));
 bd.appendChild(el('div','bud',t('งบประเมิน|Est. budget')+' '+rng(p.b)));
 var row=el('div','acts');var ob=el('button','btn2',t('ดูรายละเอียด|Details'));ob.onclick=function(){openItem(p.id)};row.appendChild(ob);
 var cl=el('label','cmp');var cb=el('input');cb.type='checkbox';cb.checked=st.cmp.indexOf(p.id)>-1;cb.onchange=function(){toggleCmp(p.id,cb)};cl.appendChild(cb);cl.appendChild(D.createTextNode(' '+t('เทียบ|Compare')));row.appendChild(cl);bd.appendChild(row);
 var buy=el('div','buy');buy.appendChild(shopBtn(p,'shopee'));buy.appendChild(shopBtn(p,'lazada'));bd.appendChild(buy);d.appendChild(bd);return d}
function list(){var a=PK.filter(function(p){
  if(st.cat!=='all'&&p.c!==st.cat)return false;
  if(st.q&&(t(p.n)+' '+t(p.use)+' '+p.id).toLowerCase().indexOf(st.q)<0)return false;
  if(st.bud==='lt1'&&p.b[0]>=1000)return false;if(st.bud==='mid'&&(p.b[1]<1000||p.b[0]>5000))return false;if(st.bud==='hi'&&p.b[1]<=5000)return false;return true});
 if(st.sort==='low')a.sort(function(x,y){return x.b[0]-y.b[0]});else if(st.sort==='high')a.sort(function(x,y){return y.b[1]-x.b[1]});else if(st.sort==='name')a.sort(function(x,y){return t(x.n).localeCompare(t(y.n),lang)});return a}
function renderGrid(){var g=$('grid');g.innerHTML='';var a=list();a.forEach(function(p){g.appendChild(card(p))});$('empty').style.display=a.length?'none':'block';$('cnt').textContent=a.length+' / '+PK.length}
function renderChips(){var c=$('chips');c.innerHTML='';window.PICK_CATS.forEach(function(x){var b=el('button','chip'+(st.cat===x.k?' on':''),t(x.n));b.onclick=function(){st.cat=x.k;renderChips();renderGrid()};c.appendChild(b)})}
function renderKits(){var k=$('kitList');k.innerHTML='';window.PICK_KITS.forEach(function(kit,ki){var d=el('div','kit');d.id='kit'+ki;d.appendChild(el('div','ic',kit.i));d.appendChild(el('h3',null,t(kit.n)));
 var tot=[0,0];var ul=el('ul');kit.items.forEach(function(id){var p=byId(id);tot[0]+=p.b[0];tot[1]+=p.b[1];var li=el('li');var a=el('a',null,t(p.n));a.href='#';a.onclick=function(e){e.preventDefault();openItem(id)};li.appendChild(a);ul.appendChild(li)});d.appendChild(ul);
 d.appendChild(el('div','bud',t('รวมประเมิน|Total est.')+' '+rng(tot)));d.appendChild(el('small',null,t(kit.note)));
 var b=el('button','btn',t('เพิ่มทั้งชุดในรายการของฉัน|Add whole kit to my list'));b.onclick=function(){kit.items.forEach(function(id){if(st.wish.indexOf(id)<0)st.wish.push(id)});save();refresh();openWish()};d.appendChild(b);k.appendChild(d)})}
function renderWiz(){var w=$('wiz');w.innerHTML='';var q=window.PICK_WIZ[0];w.appendChild(el('h3',null,t(q.q)));var row=el('div','wrow');q.o.forEach(function(o){var b=el('button','chip big',t(o[0]));b.onclick=function(){var kit=$('kit'+o[1]);if(kit){kit.scrollIntoView({behavior:'smooth',block:'center'});kit.classList.add('hl');setTimeout(function(){kit.classList.remove('hl')},2200)}};row.appendChild(b)});w.appendChild(row)}

/* ---------- system diagram ---------- */
function renderSys(){var N=[['panel',20,20],['mppt',190,20],['lifepo4',360,20],['dcpump',530,20],['tank',530,140],['solenoid',360,140],['drip',190,140],['rtc',20,165],['soil',20,290],['esp32',190,290],['relay',360,290],['ina',530,290]];
 var pos={};N.forEach(function(n){pos[n[0]]=n});
 var s='<svg viewBox="0 0 700 400" class="sysv" role="img" aria-label="'+t('แผนภาพการต่อระบบ|System wiring diagram')+'"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker><marker id="ahb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0284c7"/></marker><marker id="aha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d97706"/></marker></defs>';
 function ln(a,b,c,d,col,m,dash){s+='<path d="M'+a+' '+b+' L'+c+' '+d+'" stroke="'+col+'" stroke-width="3" fill="none" marker-end="url(#'+m+')"'+(dash?' stroke-dasharray="6 5"':'')+'/>'}
 ln(150,55,190,55,'#d97706','aha');ln(320,55,360,55,'#d97706','aha');ln(490,55,530,55,'#d97706','aha');
 ln(595,90,595,140,'#0284c7','ahb');ln(530,175,490,175,'#0284c7','ahb');ln(360,175,320,175,'#0284c7','ahb');
 ln(150,325,190,325,'#64748b','ah',1);ln(320,325,360,325,'#64748b','ah',1);ln(425,290,425,210,'#64748b','ah',1);
 s+='<path d="M595 360 L595 388 L255 388 L255 360" stroke="#64748b" stroke-width="3" fill="none" stroke-dasharray="6 5" marker-end="url(#ah)"/>';
 s+='<path d="M85 235 L85 262 L255 262 L255 290" stroke="#64748b" stroke-width="3" fill="none" stroke-dasharray="6 5" marker-end="url(#ah)"/>';
 N.forEach(function(n){var p=byId(n[0]);var nm=p?t(p.n):t('ถังสูง|Elevated tank');var f=p?(p.c==='farm'?'#dcfce7':p.c==='iot'?'#dbeafe':'#fef3c7'):'#e0f2fe';var sc=p?(p.c==='farm'?'#16a34a':'#2563eb'):'#0284c7';
  s+='<g '+(p?'class="nd" data-id="'+n[0]+'" tabindex="0" role="button"':'')+'><rect x="'+n[1]+'" y="'+n[2]+'" width="130" height="70" rx="14" fill="'+f+'" stroke="'+sc+'" stroke-width="2"/>'+
  '<foreignObject x="'+(n[1]+6)+'" y="'+(n[2]+6)+'" width="118" height="58"><div xmlns="http://www.w3.org/1999/xhtml" class="nl">'+nm.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div></foreignObject></g>'});
 s+='</svg>';$('sys').innerHTML=s;
 [].forEach.call($('sys').querySelectorAll('.nd'),function(g){g.onclick=function(){openItem(g.getAttribute('data-id'))};g.onkeydown=function(e){if(e.key==='Enter')openItem(g.getAttribute('data-id'))}})}

/* ---------- modal ---------- */
var dlg=$('dlg');
function openItem(id){var p=byId(id);if(!p)return;st.open=id;var c=$('dc');c.innerHTML='';
 var x=el('button','x','✕');x.setAttribute('aria-label',t('ปิด|Close'));x.onclick=function(){closeDlg()};c.appendChild(x);
 var hd=el('div','dh');var art=el('div','dart');art.innerHTML=window.pickArt(p.id,p.c,true);hd.appendChild(art);
 var ti=el('div','dt');ti.appendChild(el('h2',null,t(p.n)));if(p.tag)ti.appendChild(el('span','tag',t(p.tag)));ti.appendChild(el('p',null,t(p.use)));
 ti.appendChild(el('div','bud',t('งบประเมิน|Est. budget')+' '+rng(p.b)));ti.appendChild(el('small','note',t('ช่วงงบเป็นการประเมินคร่าวๆ ไม่ใช่ราคาจริง ตรวจราคาล่าสุดที่ร้านก่อนสั่ง|Budget is a rough estimate, not a live price. Check the current price at the shop.')));
 var b=el('div','buy');b.appendChild(shopBtn(p,'shopee'));b.appendChild(shopBtn(p,'lazada'));ti.appendChild(b);
 var r=el('div','acts');var wb=el('button','btn2',st.wish.indexOf(id)>-1?t('♥ อยู่ในรายการแล้ว|♥ In my list'):t('♡ เก็บไว้ในรายการ|♡ Save to my list'));wb.onclick=function(){toggleWish(id);openItem(id)};r.appendChild(wb);
 var cb=el('button','btn2',st.cmp.indexOf(id)>-1?t('✓ เลือกเทียบแล้ว|✓ Selected to compare'):t('⚖ เลือกไว้เทียบ|⚖ Add to compare'));cb.onclick=function(){toggleCmp(id);openItem(id)};r.appendChild(cb);ti.appendChild(r);hd.appendChild(ti);c.appendChild(hd);
 var sec=el('section','ds');sec.appendChild(el('h3',null,t('🔌 ต่อเข้ากับระบบยังไง|🔌 How it connects')));sec.appendChild(el('p','hw',t(p.how)));c.appendChild(sec);
 sec=el('section','ds');sec.appendChild(el('h3',null,t('📋 สเปกที่ควรดูก่อนซื้อ|📋 Specs to check before buying')));var tb=el('table','spt');p.s.forEach(function(s){var tr=el('tr');tr.appendChild(el('th',null,t(s[0])));tr.appendChild(el('td',null,t(s[1])));tb.appendChild(tr)});sec.appendChild(tb);c.appendChild(sec);
 sec=el('section','ds');sec.appendChild(el('h3',null,t('✅ เลือกยังไงไม่ให้พลาด|✅ How to choose well')));var ul=el('ul');p.tips.forEach(function(x){ul.appendChild(el('li',null,t(x)))});sec.appendChild(ul);c.appendChild(sec);
 sec=el('section','ds warn');sec.appendChild(el('h3',null,t('⚠ ข้อผิดพลาดที่พบบ่อย|⚠ Common mistakes')));ul=el('ul');p.m.forEach(function(x){ul.appendChild(el('li',null,t(x)))});sec.appendChild(ul);c.appendChild(sec);
 if(p.box&&p.box.length){sec=el('section','ds');sec.appendChild(el('h3',null,t('🧩 ซื้อคู่กับ|🧩 Usually bought with')));var ch=el('div','chips2');p.box.forEach(function(i){var q=byId(i);if(!q)return;var a=el('button','chip',q?t(q.n):i);a.onclick=function(){openItem(i)};ch.appendChild(a)});sec.appendChild(ch);c.appendChild(sec)}
 if(p.tool){var toolTxt={size:'🧮 เครื่องคำนวณวัตต์·แรงม้า·สายไฟ|🧮 Watt · HP · cable calculator',price:'💰 ตารางราคาและงบประมาณ|💰 Price table & budget',how:'🎛️ จำลองตรรกะตัดสินใจรดน้ำ|🎛️ Watering decision simulator',pic:'🖼️ ภาพติดตั้งทั้งระบบ|🖼️ Full installation picture',do:'🔧 ขั้นตอนและความปลอดภัย|🔧 Steps & safety'}[p.tool];
  var fa=el('a','btn2 wide',t(toolTxt));fa.href='/farm/#install';fa.style.display='block';c.appendChild(fa)}
 try{history.replaceState(null,'','#'+id)}catch(e){}
 if(!dlg.open){dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}dlg.scrollTop=0}
function closeDlg(){st.open=null;dlg.close?dlg.close():dlg.removeAttribute('open');try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
dlg.addEventListener('click',function(e){if(e.target===dlg)closeDlg()});dlg.addEventListener('cancel',function(){st.open=null});

/* ---------- wishlist / compare ---------- */
function toggleWish(id){var i=st.wish.indexOf(id);if(i>-1)st.wish.splice(i,1);else st.wish.push(id);save();refresh()}
function toggleCmp(id,cb){var i=st.cmp.indexOf(id);if(i>-1)st.cmp.splice(i,1);else{if(st.cmp.length>=3){if(cb)cb.checked=false;alert(t('เทียบได้สูงสุด 3 รายการ|You can compare up to 3 items'));return}st.cmp.push(id)}renderCmpBar();renderGrid()}
function renderCmpBar(){var b=$('cmpBar');b.style.display=st.cmp.length?'flex':'none';$('cmpN').textContent=st.cmp.length}
function wishTotals(){var a=[0,0];st.wish.forEach(function(i){var p=byId(i);a[0]+=p.b[0];a[1]+=p.b[1]});return a}
function renderWish(){var w=$('wlist');w.innerHTML='';$('wN').textContent=st.wish.length;
 if(!st.wish.length){w.appendChild(el('p','mut',t('ยังไม่มีรายการ กดหัวใจ ♥ ที่สินค้า หรือเพิ่มทั้งชุดจากชุดแนะนำ|Nothing here yet. Tap ♥ on a product or add a whole kit.')));$('wtot').textContent='';return}
 st.wish.forEach(function(id){var p=byId(id),r=el('div','wi');var n=el('a',null,t(p.n));n.href='#';n.onclick=function(e){e.preventDefault();openItem(id)};r.appendChild(n);r.appendChild(el('span','mut',rng(p.b)));var x=el('button','x2','✕');x.onclick=function(){toggleWish(id)};r.appendChild(x);w.appendChild(r)});
 $('wtot').textContent=t('รวมประเมิน|Total est.')+' '+rng(wishTotals())}
function openWish(){$('wp').classList.add('open');$('wp').setAttribute('aria-hidden','false')}
function closeWish(){$('wp').classList.remove('open');$('wp').setAttribute('aria-hidden','true')}
function wishText(){var tt=t('รายการอุปกรณ์ของฉัน (CoreDash Picks)|My gear list (CoreDash Picks)')+'\n';st.wish.forEach(function(id,i){var p=byId(id);tt+=(i+1)+'. '+t(p.n)+'  ['+rng(p.b)+']\n'});return tt+t('รวมประเมิน|Total est.')+': '+rng(wishTotals())}
$('wCopy').onclick=function(){var tx=wishText();var ok=function(){$('wmsg').textContent=t('คัดลอกแล้ว|Copied')};try{navigator.clipboard.writeText(tx).then(ok,function(){fb()})}catch(e){fb()}
 function fb(){var a=el('textarea');a.value=tx;D.body.appendChild(a);a.select();try{D.execCommand('copy');ok()}catch(e){}a.remove()}};
$('wPrint').onclick=function(){window.print()};$('wClear').onclick=function(){st.wish=[];save();refresh()};$('wOpen').onclick=openWish;$('wClose').onclick=closeWish;

function openCmp(){if(st.cmp.length<2){alert(t('เลือกอย่างน้อย 2 รายการเพื่อเทียบ|Pick at least 2 items to compare'));return}
 var c=$('dc');c.innerHTML='';var x=el('button','x','✕');x.onclick=function(){closeDlg()};c.appendChild(x);c.appendChild(el('h2',null,t('เปรียบเทียบ|Compare')));
 var tb=el('table','cmpt');var tr=el('tr');tr.appendChild(el('th'));st.cmp.forEach(function(id){var p=byId(id);var th=el('th');var a=el('div','ca');a.innerHTML=window.pickArt(p.id,p.c);th.appendChild(a);th.appendChild(el('div',null,t(p.n)));tr.appendChild(th)});tb.appendChild(tr);
 function row(lab,fn){var r=el('tr');r.appendChild(el('th',null,t(lab)));st.cmp.forEach(function(id){var td=el('td');fn(byId(id),td);r.appendChild(td)});tb.appendChild(r)}
 row('หน้าที่|Purpose',function(p,td){td.textContent=t(p.use)});row('งบประเมิน|Est. budget',function(p,td){td.textContent=rng(p.b)});row('ต่อกับระบบ|Connection',function(p,td){td.textContent=t(p.how)});
 row('สเปกที่ควรดู|Key specs',function(p,td){var ul=el('ul');p.s.forEach(function(s){var li=el('li');li.appendChild(el('b',null,t(s[0])+': '));li.appendChild(D.createTextNode(t(s[1])));ul.appendChild(li)});td.appendChild(ul)});
 row('ข้อผิดพลาดที่พบบ่อย|Common mistakes',function(p,td){var ul=el('ul');p.m.forEach(function(m){ul.appendChild(el('li',null,t(m)))});td.appendChild(ul)});
 row('ซื้อ|Buy',function(p,td){var bb=el('div','buy');bb.appendChild(shopBtn(p,'shopee'));bb.appendChild(shopBtn(p,'lazada'));td.appendChild(bb)});
 var wrap=el('div','cmpw');wrap.appendChild(tb);c.appendChild(wrap);if(!dlg.open)dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}
$('cmpGo').onclick=openCmp;$('cmpClr').onclick=function(){st.cmp=[];renderCmpBar();renderGrid()};

/* ---------- controls ---------- */
$('s').addEventListener('input',function(){st.q=this.value.trim().toLowerCase();renderGrid()});
$('sort').onchange=function(){st.sort=this.value;renderGrid()};$('bud').onchange=function(){st.bud=this.value;renderGrid()};
$('lgTH').onclick=function(){setLang('th')};$('lgEN').onclick=function(){setLang('en')};
function setLang(l){lang=l;try{localStorage.setItem('pk_lang',l)}catch(e){}refresh();if(st.open&&dlg.open)openItem(st.open)}
function refresh(){applyStatic();renderChips();renderGrid();renderKits();renderWiz();renderSys();renderWish();renderCmpBar()}
refresh();
function fromHash(){var h=(location.hash||'').slice(1);if(h&&byId(h))openItem(h)}
fromHash();addEventListener('hashchange',function(){var h=(location.hash||'').slice(1);if(h&&byId(h)&&st.open!==h)openItem(h)});
})();
