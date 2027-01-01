/* v4: ส่วนเสริม เทรนด์ โปรเจกต์ ตัวช่วยเลือก เครื่องคำนวณ คู่มือ FAQ  (ถูกเรียกจาก picks.js ทุกครั้งที่ refresh) */
(function(){
var F={g:null,lv:null,bud:null};
var K={tankL:1000,flow:20,pw:300,hrs:4,psh:4.5,v:24,amp:10,len:20,sz:4,loc:0,solarMsg:""};
var LOCS=[["กรุงเทพฯ|Bangkok",13.75,100.5],["เชียงใหม่|Chiang Mai",18.79,98.98],["เชียงราย|Chiang Rai",19.91,99.83],["พิษณุโลก|Phitsanulok",16.82,100.26],["ขอนแก่น|Khon Kaen",16.44,102.83],["อุดรธานี|Udon Thani",17.41,102.79],["นครราชสีมา|Nakhon Ratchasima",14.97,102.1],["อุบลราชธานี|Ubon Ratchathani",15.24,104.85],["ชลบุรี|Chonburi",13.36,100.98],["นครศรีธรรมราช|Nakhon Si Thammarat",8.43,99.96],["สุราษฎร์ธานี|Surat Thani",9.14,99.33],["หาดใหญ่|Hat Yai",7.01,100.47]];
var CC=null;var GOALBG={health:"#FFE4EC,#FFC4D6",water:"#DDF1FF,#B5DEF7",power:"#FFF4CC,#FFE08A",monitor:"#E4F7F4,#BCE9E0",comm:"#E2ECFF,#C2D6FF",learn:"#EFE8FF,#D8CBFF",industry:"#FFF1DA,#FFDFA6"};


/* ---- สเปกแผนภาพ 3 มิติของแต่ละโปรเจกต์ [id ภาพ/อุปกรณ์, ป้าย, หมวดสีพื้น, เป็นอุปกรณ์จริงไหม(1), คอลัมน์, แถว] ---- */
function N(id,l,cat,item,c,r){return {id:id,l:l,cat:cat,item:item?id:null,c:c,r:r}}
var FL={
solarpump:{nodes:[N("panel","แผงโซลาร์|Solar panel","solar",1),N("fusebox","ฟิวส์ DC + SPD|DC fuse + SPD","solar",1),N("dcpump","ปั๊ม DC|DC pump","water",1),N("checkv","วาล์วกันไหลย้อน|Check valve","water",1),N("tank","ถัง + ลูกลอย|Tank + float","water",1)],links:[[0,1,"power"],[1,2,"power"],[2,3,"water"],[3,4,"water"]]},
autowater:{nodes:[N("soil","เซนเซอร์ดิน|Soil sensor","sense",1),N("esp32","ESP32|ESP32","iot",1),N("relay","รีเลย์|Relay","iot",1),N("solenoid","โซลินอยด์วาล์ว|Solenoid valve","water",1),N("drip","น้ำหยด|Drip line","water",1)],links:[[0,1,"data"],[1,2,"data"],[2,3,"power"],[3,4,"water"]]},
tankmon:{nodes:[N("ultra","เซนเซอร์ระดับ|Level sensor","sense",1),N("esp32","ESP32|ESP32","iot",1),N("x_wifi","Wi-Fi / LoRa|Wi-Fi / LoRa","iot"),N("x_phone","มือถือ|Phone","iot")],links:[[0,1,"data"],[1,2,"data"],[2,3,"radio"]]},
weather:{grid:1,nodes:[N("dht","อุณหภูมิ/ความชื้น|Temp / humidity","sense",1,0,0),N("lux","วัดแสง|Light","sense",1,0,1),N("raingauge","ถังวัดฝน|Rain gauge","sense",1,0,2),N("esp32","ESP32|ESP32","iot",1,1,1),N("x_chart","แดชบอร์ด|Dashboard","iot",0,2,1)],links:[[0,3,"data"],[1,3,"data"],[2,3,"data"],[3,4,"data"]]},
meshfarm:{nodes:[N("x_field","โหนดที่แปลง|Field node","iot"),N("lora","ส่ง LoRa|LoRa link","iot",1),N("x_home","เกตเวย์ที่บ้าน|Home gateway","iot"),N("x_cloud","อินเทอร์เน็ต|Internet","iot"),N("x_phone","มือถือ|Phone","iot")],links:[[0,1,"data"],[1,2,"radio"],[2,3,"data"],[3,4,"data"]]},
classroom:{nodes:[N("co2sensor","เซนเซอร์ CO₂|CO₂ sensor","sense",1),N("esp32","ESP32|ESP32","iot",1),N("oled","จอ OLED|OLED screen","iot",1),N("x_chart","กราฟ|Chart","iot")],links:[[0,1,"data"],[1,2,"data"],[2,3,"data"]]},
modbus:{nodes:[N("npk","เซนเซอร์ Modbus|Modbus sensor","sense",1),N("usb485","USB-RS485|USB-RS485","dev",1),N("rpi","Raspberry Pi|Raspberry Pi","dev",1),N("x_chart","SCADA / กราฟ|SCADA / charts","iot")],links:[[0,1,"data"],[1,2,"data"],[2,3,"data"]]},
solarcheck:{grid:1,nodes:[N("thermalcam","กล้องความร้อน|Thermal camera","tool",1,0,0),N("multimeter","มัลติมิเตอร์|Multimeter","tool",1,0,1),N("clamp","แคลมป์มิเตอร์|Clamp meter","sense",1,0,2),N("x_report","บันทึกผลตรวจ|Inspection log","iot",0,1,1)],links:[[0,3,"data"],[1,3,"data"],[2,3,"data"]]},
seedling:{grid:1,nodes:[N("dht","อุณหภูมิ/ความชื้น|Temp / humidity","sense",1,0,0),N("co2sensor","เซนเซอร์ CO₂|CO₂ sensor","sense",1,0,1),N("esp32","ESP32|ESP32","iot",1,1,0),N("relay","รีเลย์|Relay","iot",1,2,0),N("growlight","ไฟปลูก / พัดลม|Grow light / fan","field",1,3,0)],links:[[0,2,"data"],[1,2,"data"],[2,3,"data"],[3,4,"power"]]},
presence:{nodes:[N("mmwave24","mmWave ตรวจคน|mmWave presence","sense",1),N("esp32","ESP32|ESP32","iot",1),N("relay","รีเลย์|Relay","iot",1),N("x_load","ไฟ / พัดลม|Light / fan","iot")],links:[[0,1,"data"],[1,2,"data"],[2,3,"power"]]},
battery:{nodes:[N("lifepo4","เซลล์ LiFePO4|LiFePO4 cells","solar",1),N("jkbms","BMS|BMS","solar",1),N("fusebox","ฟิวส์|Fuse","solar",1),N("x_load","โหลด / ชาร์จเจอร์|Load / charger","iot")],links:[[0,1,"power"],[1,2,"power"],[2,3,"power"]]}
};
var SYS={grid:1,nodes:[N("panel","แผงโซลาร์|Solar panel","solar",1,0,0),N("mppt","MPPT ชาร์จเจอร์|MPPT charger","solar",1,1,0),N("lifepo4","แบตเตอรี่|Battery","solar",1,2,0),N("dcpump","ปั๊ม DC|DC pump","water",1,3,0),
 N("rtc","นาฬิกา RTC|RTC clock","iot",1,0,1),N("drip","น้ำหยด|Drip line","water",1,1,1),N("solenoid","โซลินอยด์วาล์ว|Solenoid valve","water",1,2,1),N("tank","ถังเก็บน้ำ|Water tank","water",1,3,1),
 N("soil","เซนเซอร์ดิน|Soil sensor","sense",1,0,2),N("esp32","ESP32|ESP32","iot",1,1,2),N("relay","รีเลย์|Relay","iot",1,2,2),N("ina","วัดไฟ INA|INA power meter","sense",1,3,2)],
 links:[[0,1,"power"],[1,2,"power"],[2,3,"power"],[3,7,"water"],[7,6,"water"],[6,5,"water"],[8,9,"data"],[4,9,"data"],[11,9,"data"],[9,10,"data"],[10,6,"data"]]};

window.__pkExtra=function(c){
CC=c;if(window.PICK_FL)for(var kk in window.PICK_FL)FL[kk]=window.PICK_FL[kk];
var t=c.t,el=c.el,$=c.$,byId=c.byId,st=c.st,rng=c.rng,fmt=c.fmt,D=document;
var LV=["","เริ่มต้น|Beginner","ปานกลาง|Intermediate","ขั้นสูง|Advanced"];
function tot(ids){var a=[0,0];ids.forEach(function(i){var p=byId(i);if(p){a[0]+=p.b[0];a[1]+=p.b[1]}});return a}
function flowEl(fl){var w=el("div","flow");fl.forEach(function(x,i){if(i)w.appendChild(el("span","fa","→"));var b=el("span","fb");b.appendChild(el("i",null,x[0]));b.appendChild(el("span",null,t(x[1])));w.appendChild(b)});return w}
function chips(ids){var w=el("div","chips2");ids.forEach(function(i){var a=c.chipItem(i);if(a)w.appendChild(a)});return w}
function audOk(a){return st.aud==="all"||a.indexOf(st.aud)>-1}

/* ---------- ระบบทั้งหมด 3 มิติ ---------- */
var sy=$("sys");if(sy){sy.innerHTML="";sy.appendChild(c.diagram(SYS,function(n){if(n.item)c.openItem(n.item)}))}
/* ---------- เทรนด์ ---------- */
var tr=$("trendList");if(tr){tr.innerHTML="";window.PICK_TRENDS.forEach(function(x){var d=el("article","trend");d.appendChild(el("span","hot",t("🔥 กำลังมา|🔥 Rising")));d.appendChild(el("div","ti",x.i));d.appendChild(el("h3",null,t(x.n)));d.appendChild(el("p",null,t(x.d)));d.appendChild(chips(x.items));
 var row=el("div","acts");var pr=byId2(x.p);if(pr){var b=el("button","btn2 sm",t("ดูโปรเจกต์ที่เกี่ยวข้อง|See a related project")+" →");b.onclick=function(){openProject(x.p)};row.appendChild(b)}d.appendChild(row);
 if(x.src.length){var s=el("small","src");s.appendChild(D.createTextNode(t("ที่มา|Source")+": "));x.src.forEach(function(u,i){var a=el("a",null,u[1]);a.href=u[0];a.target="_blank";a.rel="noopener nofollow";if(i)s.appendChild(D.createTextNode(" · "));s.appendChild(a)});d.appendChild(s)}
 tr.appendChild(d)})}
function byId2(id){return window.PICK_PROJECTS.filter(function(p){return p.id===id})[0]}

/* ---------- โปรเจกต์ ---------- */
function projCard(p){var d=el("article","proj");var g=(GOALBG[p.g[0]]||"#eef,#ddf").split(",");d.style.setProperty("--g1",g[0]);d.style.setProperty("--g2",g[1]);
 var top=el("div","pt");top.appendChild(el("div","pi",p.i));top.onclick=function(){openProject(p.id)};d.appendChild(top);
 var bd=el("div","bd");var h=el("h3",null,t(p.n));h.onclick=function(){openProject(p.id)};bd.appendChild(h);
 var bg=el("div","bdg");bg.appendChild(el("span","lv lv"+p.lv,t(LV[p.lv])));bg.appendChild(el("span","md","⏱ "+t(p.time)));bd.appendChild(bg);
 bd.appendChild(el("p","use",t(p.why)));var fsp=FL[p.id];var fl=el("div","fmini",(fsp?fsp.nodes.slice(0,4).map(function(x){return t(x.l)}):p.flow.map(function(x){return t(x[1])})).join(" → ")+((fsp&&fsp.nodes.length>4)?" …":""));bd.appendChild(fl);
 var tt=tot(p.items);bd.appendChild(el("div","bud",t("ชิ้นส่วนหลัก|Core parts")+" "+p.items.length+" · "+t("งบประเมิน|Est.")+" "+rng(tt)));
 var b=el("button","btn",t("ดูวิธีทำและรายการอุปกรณ์|See steps and parts list"));b.onclick=function(){openProject(p.id)};bd.appendChild(b);d.appendChild(bd);return d}
var pl=$("projList");if(pl){pl.innerHTML="";var n=0;window.PICK_PROJECTS.forEach(function(p){if(!audOk(p.a))return;n++;pl.appendChild(projCard(p))});if(!n)pl.appendChild(el("p","mut",t("ยังไม่มีโปรเจกต์สำหรับกลุ่มนี้ เลือก ทุกคน เพื่อดูทั้งหมด|No project for this group yet. Choose Everyone to see all.")))}


window.__pkItemExtra=function(cc,id){if(!CC)return;var c=CC,t=c.t,el=c.el,best=null,idxs=[],prs=[];
 window.PICK_PROJECTS.forEach(function(p){var fs=FL[p.id];if(!fs)return;var ix=[];fs.nodes.forEach(function(n,i){if(n.item===id)ix.push(i)});if(!ix.length)return;prs.push(p);if(!best){best=p;idxs=ix}});
 if(!best)return;var fs=FL[best.id];var s=el("section","ds");s.appendChild(el("h3",null,t("🗺️ ตัวอย่างการใช้งานในระบบ|🗺️ Where it fits in a system")));
 s.appendChild(c.diagram({nodes:fs.nodes,links:fs.links,grid:fs.grid,hl:idxs},function(n){if(n.item&&n.item!==id)c.openItem(n.item)}));
 s.appendChild(el("small","note",t("ตัวอย่างจากโปรเจกต์|Example from project")+": "+t(best.n)));
 var w=el("div","chips2");prs.slice(0,4).forEach(function(p){var b=el("button","chip",p.i+" "+t(p.n));b.onclick=function(){openProject(p.id)};w.appendChild(b)});s.appendChild(w);cc.appendChild(s)};
window.__pkOpenProject=openProject;
function openProject(id){var p=byId2(id);if(!p)return;var cc=$("dc");cc.innerHTML="";
 var x=el("button","x","✕");x.onclick=function(){c.closeDlg()};cc.appendChild(x);
 var h=el("div","pjh");h.appendChild(el("div","pi2",p.i));var ti=el("div");ti.appendChild(el("h2",null,t(p.n)));var bg=el("div","bdg");bg.appendChild(el("span","lv lv"+p.lv,t(LV[p.lv])));bg.appendChild(el("span","md","⏱ "+t(p.time)));ti.appendChild(bg);ti.appendChild(el("p",null,t(p.why)));h.appendChild(ti);cc.appendChild(h);
 var s=el("section","ds");s.appendChild(el("h3",null,t("🗺️ ภาพรวมระบบ 3 มิติ|🗺️ 3D system overview")));var fs=FL[p.id];if(fs){s.appendChild(c.diagram(fs,function(n){if(n.item){window.__pkBack=function(){openProject(id)};c.openItem(n.item)}}));s.appendChild(el("small","note",t("ขยับเมาส์หรือลากนิ้วเพื่อหมุนมุมมอง กดที่อุปกรณ์เพื่อดูสเปก|Move the mouse or drag to tilt the view; tap a device for its specs.")))}else s.appendChild(flowEl(p.flow));cc.appendChild(s);
 s=el("section","ds");s.appendChild(el("h3",null,t("📝 ขั้นตอนทำ|📝 Steps")));var ol=el("ol","stp");p.steps.forEach(function(x){ol.appendChild(el("li",null,t(x)))});s.appendChild(ol);cc.appendChild(s);
 s=el("section","ds");s.appendChild(el("h3",null,t("🔧 อุปกรณ์ที่ใช้|🔧 Parts you need")));var tb=el("table","spt");
 p.items.forEach(function(i){var q=byId(i);if(!q)return;var tr2=el("tr");var th=el("th");var a=el("a",null,t(q.n));a.href="#"+i;a.onclick=function(e){e.preventDefault();window.__pkBack=function(){openProject(id)};c.openItem(i)};th.appendChild(a);tr2.appendChild(th);tr2.appendChild(el("td",null,rng(q.b)));tb.appendChild(tr2)});s.appendChild(tb);
 var tt=tot(p.items);s.appendChild(el("div","bud",t("รวมชิ้นส่วนหลัก (ประเมิน)|Core total (estimate)")+" "+rng(tt)));s.appendChild(el("small","note",t("งบเป็นการประเมินคร่าวๆ ตรวจราคาจริงที่ร้าน|Budgets are rough estimates; check real prices at the shop.")));
 var act=el("div","acts");var ab=el("button","btn",t("เพิ่มชิ้นส่วนหลักทั้งหมดในรายการของฉัน|Add all core parts to My list"));ab.onclick=function(){p.items.forEach(function(i){if(st.wish.indexOf(i)<0)st.wish.push(i)});c.save();c.refresh();c.closeDlg();c.openWish()};act.appendChild(ab);
 var bb=el("button","btn2",t("คัดลอกรายการอุปกรณ์ (CSV)|Copy parts list (CSV)"));bb.onclick=function(){var rows=["no,item,est_min_thb,est_max_thb"];p.items.forEach(function(i,k){var q=byId(i);if(q)rows.push((k+1)+',"'+t(q.n).replace(/"/g,"'")+'",'+q.b[0]+","+q.b[1])});var txt=rows.join("\n");var done=function(){bb.textContent=t("คัดลอกแล้ว ✓|Copied ✓")};try{navigator.clipboard.writeText(txt).then(done,function(){window.prompt(t("คัดลอกข้อความนี้|Copy this text"),txt)})}catch(e){window.prompt(t("คัดลอกข้อความนี้|Copy this text"),txt)}};act.appendChild(bb);
 if(p.a.indexOf("i")>-1){var cb2=el("a","btn2",t("ปรึกษา CoreDash ออกแบบระบบนี้ให้|Ask CoreDash to design this system"));cb2.href="../";act.appendChild(cb2)}
 s.appendChild(act);
 if(p.opt&&p.opt.length){s.appendChild(el("p","mut",t("ตัวเลือกเสริมหรืออัปเกรด (ไม่รวมในงบ)|Optional upgrades (not in the total)")));s.appendChild(chips(p.opt))}cc.appendChild(s);
 s=el("section","ds warn");s.appendChild(el("h3",null,t("⚠ ข้อผิดพลาดที่พบบ่อย|⚠ Common mistakes")));var ul=el("ul");p.mk.forEach(function(x){ul.appendChild(el("li",null,t(x)))});s.appendChild(ul);cc.appendChild(s);
 s=el("section","ds");s.appendChild(el("h3",null,t("🎯 ผลที่ได้|🎯 What you get")));s.appendChild(el("p",null,t(p.res)));
 if(p.demo){var a2=el("a","btn2 wide",t(p.demo[1])+" →");a2.href=p.demo[0].indexOf("lang=")>-1&&p.demo[0].slice(-5)==="lang="?p.demo[0]+c.lang():p.demo[0];a2.style.display="block";s.appendChild(a2)}
 s.appendChild(el("small","note",t("ข้อมูลทั่วไปเพื่อการเรียนรู้ งานไฟฟ้ากำลังควรให้ช่างไฟตรวจ|General learning information; have an electrician check any mains-power work.")));cc.appendChild(s);
 try{history.replaceState(null,"","#p-"+id)}catch(e){}
 var dlg=c.dlg;if(!dlg.open){dlg.showModal?dlg.showModal():dlg.setAttribute("open","")}dlg.scrollTop=0}

/* ---------- ศูนย์สุขภาพ ---------- */
var hh=$("healthHub");if(hh&&window.PICK_HEALTH){hh.innerHTML="";var H=window.PICK_HEALTH;hh.appendChild(el("div","hdisc","⚠ "+t(H.disc)));var hg=el("div","hgrid");
 H.cards.forEach(function(x){var d=el("article","hcard");d.appendChild(el("div","hi",x.i));d.appendChild(el("h3",null,t(x.n)));d.appendChild(el("p",null,t(x.why)));d.appendChild(chips(x.items));
  var row=el("div","acts");if(x.p&&byId2(x.p)){var b=el("button","btn2 sm",t("ดูโปรเจกต์|See project")+" →");b.onclick=function(){openProject(x.p)};row.appendChild(b)}
  var g=el("button","btn2 sm",t("อ่านคู่มือ|Read the guide")+" →");g.onclick=function(){location.hash="g-"+x.gd;route()};row.appendChild(g);d.appendChild(row);
  if(x.src.length){var sm=el("small","src");sm.appendChild(D.createTextNode(t("ที่มา|Source")+": "));x.src.forEach(function(u,i){var a=el("a",null,u[1]);a.href=u[0];a.target="_blank";a.rel="noopener nofollow";if(i)sm.appendChild(D.createTextNode(" · "));sm.appendChild(a)});d.appendChild(sm)}
  hg.appendChild(d)});hh.appendChild(hg)}

/* ---------- ตัวช่วยเลือก ---------- */
var fd=$("finder");if(fd){fd.innerHTML="";var Q=window.PICK_FIND;
 function row(title,opts,key){var g=key==="g";var r=el("div","frow");r.appendChild(el("h4",null,t(title)));var w=el("div","wrow");opts.forEach(function(o){var v=g?o[2]:o[0],label=o[1],ico=g?o[0]+" ":"";var b=el("button","chip big"+(F[key]===v?" on":""),ico+t(label));b.onclick=function(){F[key]=v;c.refresh()};w.appendChild(b)});r.appendChild(w);return r}
 fd.appendChild(row("1. อยากทำอะไร|1. What do you want to do?",Q.q1,"g"));
 fd.appendChild(row("2. ฝีมือของคุณ|2. Your skill level",Q.q2,"lv"));
 fd.appendChild(row("3. งบที่คิดไว้|3. Your budget",Q.q3,"bud"));
 var out=el("div","fout");
 if(F.g&&F.lv&&F.bud){var all=window.PICK_PROJECTS.filter(function(p){return p.g.indexOf(F.g)>-1});var note="";
  var ok=all.filter(function(p){return p.lv<=F.lv&&tot(p.items)[0]<=F.bud});
  if(!ok.length){ok=all.filter(function(p){return p.lv<=F.lv});note=t("ยังไม่มีโปรเจกต์ที่อยู่ในงบนี้ แสดงที่ใกล้เคียงที่สุด|Nothing fits that budget; showing the closest matches.")}
  if(!ok.length){ok=all;note=t("แสดงโปรเจกต์ที่ตรงเป้าหมาย แต่ยากกว่าระดับของคุณ เริ่มจากเส้นทางเรียนรู้ก่อน|Showing projects for your goal that are above your level; start with a learning path first.")}
  ok.sort(function(a,b){return (F.lv-a.lv)-(F.lv-b.lv)||tot(a.items)[0]-tot(b.items)[0]});
  out.appendChild(el("h4",null,t("✨ แนะนำสำหรับคุณ|✨ Suggested for you")));if(note)out.appendChild(el("p","mut",note));
  var gr=el("div","projgrid");ok.slice(0,3).forEach(function(p){gr.appendChild(projCard(p))});out.appendChild(gr)}
 else out.appendChild(el("p","mut",t("เลือกให้ครบ 3 ข้อ แล้วเราจะแนะนำโปรเจกต์ที่เหมาะ|Pick all three and we will suggest matching projects.")));
 var rs=el("button","btn2 sm",t("เริ่มใหม่|Reset"));rs.onclick=function(){F.g=F.lv=F.bud=null;c.refresh()};out.appendChild(rs);fd.appendChild(out)}

/* ---------- เครื่องคำนวณ ---------- */
var cw=$("calcs");if(cw){cw.innerHTML="";
 function num(label,key,min,step,unit){var l=el("label","cf");l.appendChild(el("span",null,t(label)));var i=el("input");i.type="number";i.min=min;i.step=step;i.value=K[key];i.oninput=function(){var v=parseFloat(i.value);K[key]=isNaN(v)?0:v;upd()};l.appendChild(i);if(unit)l.appendChild(el("em",null,unit));return l}
 var outs={};
 function card(ico,title,sub){var d=el("div","calc");d.appendChild(el("h3",null,ico+" "+t(title)));d.appendChild(el("p","mut",t(sub)));return d}
 // A
 var a=card("🛢️","ถังเต็มใน กี่นาที|How long to fill the tank","ปริมาตรถัง ÷ อัตราไหลของปั๊ม ที่ head ใช้งานจริง|Tank volume ÷ pump flow at your real head");
 a.appendChild(num("ปริมาตรถัง (ลิตร)|Tank volume (L)","tankL",1,10,"L"));a.appendChild(num("อัตราไหล (ลิตร/นาที)|Pump flow (L/min)","flow",0.1,1,"L/min"));outs.a=el("div","res");a.appendChild(outs.a);cw.appendChild(a);
 // B
 var b=card("☀️","ขนาดแผงโซลาร์สำหรับปั๊ม|Solar panel size for a pump","พลังงานที่ปั๊มใช้ ÷ ชั่วโมงแดดเต็มที่ ÷ ประสิทธิภาพระบบ 0.75|Pump energy ÷ peak sun hours ÷ 0.75 system efficiency");
 b.appendChild(num("กำลังปั๊ม (วัตต์)|Pump power (W)","pw",1,10,"W"));b.appendChild(num("ชั่วโมงทำงานต่อวัน|Run hours per day","hrs",0.1,0.5,"h"));b.appendChild(num("ชั่วโมงแดดเต็มที่ (PSH)|Peak sun hours (PSH)","psh",0.5,0.1,"h"));
 outs.b=el("div","res");b.appendChild(outs.b);
 var ls=el("div","cf2");var sel=el("select");LOCS.forEach(function(o,i){var op=el("option",null,t(o[0]));op.value=i;sel.appendChild(op)});sel.value=K.loc;sel.onchange=function(){K.loc=+sel.value};ls.appendChild(sel);
 var fb=el("button","btn2 sm",t("ดึงแดดเฉลี่ยจาก NASA POWER|Load average sun from NASA POWER"));fb.onclick=function(){var o=LOCS[K.loc];solar(o[1],o[2])};ls.appendChild(fb);
 var gb=el("button","btn2 sm",t("ใช้ตำแหน่งของฉัน|Use my location"));gb.onclick=function(){if(!navigator.geolocation){K.solarMsg=t("เบราว์เซอร์ไม่รองรับ|Not supported by this browser");upd();return}navigator.geolocation.getCurrentPosition(function(p){solar(p.coords.latitude,p.coords.longitude)},function(){K.solarMsg=t("ไม่ได้รับอนุญาตตำแหน่ง|Location was not allowed");upd()},{timeout:8000})};ls.appendChild(gb);b.appendChild(ls);
 outs.sm=el("div","mut solarmsg");b.appendChild(outs.sm);cw.appendChild(b);
 // C
 var d=card("🔌","สายไฟตกแรงดัน (DC)|DC cable voltage drop","ตกแรงดัน = 2 × ระยะทางเดียว × กระแส × ความต้านทานทองแดง ÷ พื้นที่หน้าตัด|Drop = 2 × one-way length × current × copper resistivity ÷ cross-section");
 d.appendChild(num("แรงดันระบบ (โวลต์)|System voltage (V)","v",1,1,"V"));d.appendChild(num("กระแส (แอมป์)|Current (A)","amp",0.1,1,"A"));d.appendChild(num("ระยะสายทางเดียว (เมตร)|One-way length (m)","len",1,1,"m"));
 var l=el("label","cf");l.appendChild(el("span",null,t("ขนาดสาย (ตร.มม.)|Cable size (mm²)")));var s2=el("select");[1.5,2.5,4,6,10,16,25].forEach(function(z){var op=el("option",null,z+" mm²");op.value=z;s2.appendChild(op)});s2.value=K.sz;s2.onchange=function(){K.sz=+s2.value;upd()};l.appendChild(s2);d.appendChild(l);
 outs.c=el("div","res");d.appendChild(outs.c);cw.appendChild(d);
 function upd(){
  var m=K.flow>0?K.tankL/K.flow:0;outs.a.innerHTML="";outs.a.appendChild(el("b",null,m?(m<120?Math.round(m*10)/10+" "+t("นาที|min"):Math.round(m/6)/10+" "+t("ชั่วโมง|h")):"–"));
  var wh=K.pw*K.hrs,wp=K.psh>0?wh/(K.psh*0.75):0;outs.b.innerHTML="";outs.b.appendChild(el("b",null,"≈ "+Math.ceil(wp/10)*10+" Wp"));outs.b.appendChild(el("span",null," · "+Math.round(wh)+" Wh/"+t("วัน|day")));outs.b.appendChild(el("small","note",t("ปัดขึ้นเป็นขนาดแผงที่หาได้ และดูแรงดันแผงให้ตรงกับปั๊ม|Round up to an available panel and match panel voltage to the pump.")));
  outs.sm.textContent=K.solarMsg;
  var rho=0.0175,vd=2*K.len*K.amp*rho/K.sz,pc=K.v>0?vd/K.v*100:0;outs.c.innerHTML="";var cls=pc<=3?"ok":(pc<=5?"mid":"bad");var bb=el("b",null,vd.toFixed(2)+" V ("+pc.toFixed(1)+"%)");bb.className=cls;outs.c.appendChild(bb);
  var best=null;[1.5,2.5,4,6,10,16,25].forEach(function(z){if(!best&&2*K.len*K.amp*rho/z/K.v*100<=3)best=z});
  outs.c.appendChild(el("small","note",(pc<=3?t("อยู่ในเกณฑ์ดี ไม่เกิน 3%|Good, within 3%"):(pc<=5?t("พอใช้ แต่ควรเพิ่มขนาดสายถ้าทำได้|Acceptable, enlarge the cable if you can"):t("ตกมากเกินไป ควรเพิ่มขนาดสาย|Too much drop, use a larger cable")))+(best?" · "+t("ขนาดเล็กสุดที่ไม่เกิน 3%|Smallest size within 3%")+": "+best+" mm²":"")+" · "+t("ประมาณการที่ทองแดง 20 °C|Estimate at copper 20 °C")));
 }
 upd();
 cw.appendChild(el("p","mut calcnote",t("ผลเป็นการประมาณเพื่อวางแผนเบื้องต้น ไม่แทนการออกแบบของวิศวกรไฟฟ้า|Results are planning estimates and do not replace an electrical engineer's design.")));
 function solar(lat,lon){K.solarMsg=t("กำลังดึงข้อมูล...|Loading...");upd();
  var u="https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude="+lon.toFixed(3)+"&latitude="+lat.toFixed(3)+"&format=JSON";
  fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
   var o=j.properties.parameter.ALLSKY_SFC_SW_DWN,mon=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"].map(function(k){return o[k]}).filter(function(v){return typeof v==="number"&&v>-900});
   if(!mon.length)throw new Error("no data");var un="";try{un=String(j.parameters.ALLSKY_SFC_SW_DWN.units||"")}catch(e){}
   var k=(/MJ/i.test(un)||(!un&&Math.max.apply(null,mon)>12))?1/3.6:1;var v=mon.map(function(x){return x*k});
   var mn=Math.min.apply(null,v),mx=Math.max.apply(null,v),av=v.reduce(function(s,x){return s+x},0)/v.length;
   K.psh=Math.round(mn*10)/10;K.solarMsg=t("แดดเฉลี่ยรายเดือน|Monthly average sun")+": "+mn.toFixed(1)+"–"+mx.toFixed(1)+" h/"+t("วัน|day")+" ("+t("เฉลี่ย|avg")+" "+av.toFixed(1)+"). "+t("ใส่ค่าเดือนที่แดดน้อยสุดให้แล้ว ข้อมูลจาก NASA POWER|Filled with the weakest month. Data: NASA POWER.");c.refresh()
  }).catch(function(){K.solarMsg=t("ดึงข้อมูลไม่สำเร็จตอนนี้ ใช้ค่ากลาง 4.5 หรือกรอกเอง|Could not load right now. Use 4.5 as a typical value or type your own.");upd()})}
}

/* ---------- คู่มือสั้น + FAQ ---------- */
var gw=$("guideList");if(gw){gw.innerHTML="";window.PICK_GUIDES.forEach(function(g){var d=el("details","gd");d.id="g-"+g.id;var s=el("summary");s.appendChild(el("span","gi",g.i));s.appendChild(el("b",null,t(g.n)));d.appendChild(s);var ul=el("ul");g.b.forEach(function(x){ul.appendChild(el("li",null,t(x)))});d.appendChild(ul);d.appendChild(el("p","mut",t("อุปกรณ์ที่เกี่ยวข้อง|Related gear")));d.appendChild(chips(g.items));gw.appendChild(d)})}
if(!window.__pkRouted){window.__pkRouted=1;setTimeout(route,50)}
var fq=$("faqList");if(fq){fq.innerHTML="";window.PICK_FAQ.forEach(function(q){var d=el("details","gd faq");d.appendChild(el("summary",null,t(q[0])));d.appendChild(el("p",null,t(q[1])));fq.appendChild(d)})}
if(window.__pkCatalog)window.__pkCatalog(c);
};

/* ---------- ลิงก์ตรงไปโปรเจกต์/คู่มือ ---------- */
function route(){var h=(location.hash||"").slice(1);if(h.indexOf("c-")===0&&window.__pkOpenCat){window.__pkOpenCat(parseInt(h.slice(2),10));return}if(h.indexOf("g-")===0){var d=document.getElementById(h);if(d){d.open=true;d.scrollIntoView({behavior:"smooth",block:"start"})}}}
addEventListener("hashchange",route);
})();
