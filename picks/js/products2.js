/* ส่วนขยายคลังอุปกรณ์ v3  ข้อความทุกช่องใช้ "ไทย|English"
   a = กลุ่มผู้ใช้ f เกษตรกร/ชาวบ้าน s นักเรียน/นักศึกษา t ครู/อาจารย์ i โรงงาน/อุตสาหกรรม m คนทำเอง/โปรแกรมเมอร์
   md = diy ทำเอง · learn เหมาะเรียนรู้ · pro ระดับมืออาชีพ · ready ของพร้อมใช้ · lv = 1 เริ่มต้น 2 กลาง 3 ขั้นสูง */
(function(){
var P=window.PICKS,META={
panel:['solar','f i m','ready',2],dcpump:['water','f','ready',2],mppt:['solar','f m','diy',2],lifepo4:['solar','f i m','ready',2],
solenoid:['water','f m','diy',2],drip:['water','f','ready',1],esp32:['iot','f s t m','diy learn',1],relay:['iot','f s t m','diy learn',1],
soil:['sense','f s t m','diy learn',1],rtc:['iot','s t m','learn',1],ina:['sense','s t m','learn',2],multimeter:['tool','f s t i m','learn ready',1],
crimp:['tool','f i m','ready',1],solder:['tool','s t m','learn diy',1],enclosure:['tool','f i m','diy',1],rpi:['dev','s t i m','learn pro',2],
ssd:['dev','s m','ready',1],usbttl:['dev','s t m','learn',2],stand:['dev','s m','ready',1]};
P.forEach(function(p){var m=META[p.id];if(m){p.c=m[0];p.a=m[1].split(' ');p.md=m[2].split(' ');p.lv=m[3]}});
function I(id,c,a,md,lv,b,n,use,how,s,tips,box,m,q,tool){P.push({id:id,c:c,a:a.split(' '),md:md.split(' '),lv:lv,b:b,n:n,tag:'',use:use,how:how,s:s,tips:tips,box:box,m:m,q:q,tool:tool||''})}
/* ---- ระบบน้ำ ---- */
I('floatsw','water','f m','diy ready',1,[80,400],'ลูกลอยไฟฟ้า ตรวจระดับน้ำ|Float level switch','ตัดปั๊มเมื่อถังเต็ม หรือเตือนเมื่อน้ำสระต่ำ|Cuts the pump when the tank is full or warns when the pond is low','ติดในถังหรือสระ สายต่ออนุกรมกับสัญญาณปั๊ม|Mounted in the tank or pond, wired in series with the pump signal',
 [['หน้าสัมผัส|Contact','NO หรือ NC ตามการต่อใช้งาน|NO or NC depending on wiring'],['พิกัดกระแส|Rating','ต้องเกินโหลดที่ตัด หรือใช้ผ่านรีเลย์|Must exceed the load or switch a relay'],['สาย|Cable','ยาวพอถึงก้นถัง กันน้ำ|Long enough, waterproof']],
 ['ใช้ผ่านรีเลย์ถ้าปั๊มกินกระแสสูง|Use a relay when the pump draws high current','ตรวจทิศทางลูกลอยเปิด/ปิดด้วยมัลติมิเตอร์ก่อนติด|Verify open/closed direction with a multimeter before mounting'],['relay','dcpump','multimeter'],['ตัดปั๊มตรงด้วยลูกลอยเล็กเกินพิกัด หน้าสัมผัสไหม้|Switching a big pump straight through a small float burns the contacts'],'ลูกลอย สวิตช์ระดับน้ำ float switch','how');
I('checkv','water','f i m','ready',2,[100,500],'เช็ควาล์ว / ฟุตวาล์ว|Check valve / foot valve','กันน้ำไหลย้อนกลับลงสระเมื่อปั๊มหยุด|Stops water flowing back to the pond when the pump stops','เช็ควาล์วที่ปลายส่งของปั๊ม ฟุตวาล์วที่ปลายดูดในสระ|Check valve on the pump outlet, foot valve on the suction end in the pond',
 [['ขนาด|Size','ตรงกับท่อ เช่น 1 นิ้ว|Match pipe, e.g. 1 in'],['ชนิด|Type','สปริง หรือแบบลิ้นปิด|Spring or swing'],['ข้อควรรู้|Note','ปั๊มผิวดินดูดสูงได้จำกัด ตามทฤษฎีไม่เกิน ~7 ม. ปฏิบัติจริงน้อยกว่า|A surface pump has a limited suction lift, at most ~7 m in theory and less in practice']],
 ['ติดฟุตวาล์วให้ลอยพ้นก้นสระ|Hang the foot valve clear of the pond bottom','ใช้เกลียวพันเทปให้แน่น กันอากาศรั่วฝั่งดูด|Seal suction threads well to avoid air leaks'],['dcpump','ballvalve'],['ท่อดูดรั่วนิดเดียว ปั๊มดูดน้ำไม่ขึ้น|A tiny leak on the suction side stops the pump priming'],'ฟุตวาล์ว เช็ควาล์ว 1 นิ้ว','pic');
I('flowm','water','f s t i m','diy learn',2,[100,350],'มิเตอร์วัดอัตราไหล (Hall)|Hall flow sensor','วัดว่ารดน้ำไปกี่ลิตร ตรวจท่อตัน/รั่ว|Measures litres delivered; spots blocked or leaking pipes','สอดอนุกรมกับท่อ ส่งพัลส์เข้า ESP32|Inline in the pipe, pulses go to the ESP32',
 [['ช่วงวัด|Range','ประมาณ 1–30 ลิตร/นาที (รุ่นทั่วไป)|About 1–30 L/min (common model)'],['สัญญาณ|Output','พัลส์ ≈ 450 พัลส์/ลิตร ต้องสอบเทียบ|Pulses ≈ 450 per litre, calibrate it'],['ไฟเลี้ยง|Supply','5–18 V|5–18 V']],
 ['สอบเทียบด้วยถังตวงจริง 1 ครั้ง|Calibrate once with a measuring bucket','ต่อหลังตะแกรงกรอง กันเศษติดใบพัด|Fit after a strainer so debris does not jam the rotor'],['esp32','filter','solenoid'],['ต่อสัญญาณ 5 V เข้า ESP32 ตรงๆ|Feeding 5 V signals straight into the ESP32'],'flow sensor YF-S201','how');
I('pressure','water','i m s','learn pro',2,[250,900],'เซนเซอร์ความดัน (Pressure transducer)|Pressure transducer','ดูความดันในท่อ รู้ว่าวาล์วตัน ท่อรั่ว ปั๊มตก|Reads line pressure to spot blockages, leaks or a weak pump','เกลียวเข้าท่อ สัญญาณอนาล็อก 0.5–4.5 V อ่านผ่าน ADS1115|Threads into the pipe, 0.5–4.5 V analog read through an ADS1115',
 [['ช่วงวัด|Range','เช่น 0–1 MPa|e.g. 0–1 MPa'],['เอาต์พุต|Output','0.5–4.5 V หรือ 4–20 mA|0.5–4.5 V or 4–20 mA'],['ไฟเลี้ยง|Supply','5 V (หรือ 12–24 V สำหรับ 4–20 mA)|5 V (or 12–24 V for 4–20 mA)']],
 ['เลือกช่วงวัดให้ใกล้ความดันใช้งานจริง|Pick a range close to the real working pressure','ESP32 รับได้ไม่เกิน 3.3 V ใช้ ADS1115 ที่ไฟ 5 V|The ESP32 takes 3.3 V max, use an ADS1115 on 5 V'],['ads1115','esp32'],['ต่อ 4.5 V เข้าขา ADC ของ ESP32 ตรงๆ จนเสีย|Connecting 4.5 V to an ESP32 ADC pin damages it'],'pressure transducer 0-1MPa 5V','');
I('tank','water','f','ready',1,[2500,5000],'ถังน้ำ 1,000 ลิตร|1,000 L water tank','เก็บน้ำบนหอสูง ปล่อยด้วยแรงโน้มถ่วง|Stores water on a tower for gravity feed','ปั๊มเติมถัง ถังปล่อยลงท่อประธาน|The pump fills it, gravity drains it into the main pipe',
 [['ความจุ|Capacity','1,000 ลิตร ≈ 1,000 กก. ต่อใบ|1,000 L ≈ 1,000 kg each'],['ความดัน|Pressure','สูง 5 ม. ≈ 0.5 bar ที่ปลายท่อ|5 m tower ≈ 0.5 bar at the outlet'],['ข้อต่อ|Fittings','ช่องเติม ช่องจ่าย ท่อล้น|Inlet, outlet, overflow']],
 ['หอต้องรับน้ำหนักถังเต็มได้ ให้ช่างโครงสร้างตรวจ|The tower must carry a full tank, have it checked','ใส่ท่อล้นและวาล์วระบายท้องถัง|Add an overflow and a bottom drain valve'],['floatsw','ballvalve','filter'],['ตั้งหอเตี้ยๆ ไม่ยึดฐาน ลมแรงล้ม|A light, unanchored tower tips over in wind'],'ถังน้ำ 1000 ลิตร','pic');
I('sprinkler','water','f','ready',1,[30,200],'สปริงเกอร์ / มินิสปริงเกอร์|Mini sprinkler','รดน้ำเป็นวงกว้างสำหรับแปลงผักและหญ้า|Wide-area watering for veg beds and lawn','ต่อปลายท่อ PE ผ่านข้อต่อเกลียว|Screws onto PE pipe via threaded fittings',
 [['รัศมี|Radius','ตามรุ่น 2–6 ม.|2–6 m depending on model'],['อัตราไหล|Flow','ตามหัวและความดัน ดูสเปกรุ่น|Depends on nozzle and pressure'],['ความดัน|Pressure','ต้องไม่ต่ำกว่าที่รุ่นกำหนด|Must meet the model minimum']],
 ['ตรวจความดันจากถังสูงว่าพอก่อนซื้อหลายหัว|Check tower pressure is enough before buying many','ติดตะแกรงกรองก่อนเข้าสายเสมอ|Always filter before the line'],['filter','drip'],['ต่อหัวมากเกินไป น้ำไม่พอดันทุกหัว|Too many heads for the available flow'],'มินิสปริงเกอร์ ชุดรดน้ำ','');
I('filter','water','f i m','ready',1,[100,600],'กรองน้ำ (Screen/Disc) 120 mesh|Screen / disc filter','กันเศษอุดสายน้ำหยดและวาล์ว|Keeps debris out of drip lines and valves','อยู่หลังถัง ก่อนวาล์วโซน|After the tank, before the zone valves',
 [['ความละเอียด|Mesh','120 mesh สำหรับน้ำหยด|120 mesh for drip'],['ขนาด|Size','ตรงท่อ 1 นิ้ว|Match the 1 in pipe'],['ล้างได้|Cleaning','ถอดไส้กรองล้างได้|Removable screen']],
 ['ล้างไส้กรองทุก 1–2 สัปดาห์ช่วงแรก|Rinse every 1–2 weeks at first','ติดวาล์วมือก่อน-หลังกรอง ล้างง่าย|Add manual valves each side for easy cleaning'],['solenoid','flowm'],['ไม่ล้างกรอง น้ำไหลอ่อนจนสงสัยว่าปั๊มเสีย|Never cleaning it, then blaming the pump'],'กรองน้ำ 120 mesh 1 นิ้ว','');
I('ballvalve','water','f i m','ready',1,[60,300],'บอลวาล์ว (วาล์วมือ)|Ball valve','ปิดน้ำด้วยมือเวลาซ่อม แยกโซนหรือถัง|Manual isolation for repair, zones and tanks','ติดก่อน-หลังอุปกรณ์สำคัญ ทุกโซนควรมี|Fit either side of key parts, one per zone',
 [['ขนาด|Size','1/2–1 นิ้ว ตรงท่อ|1/2–1 in, match pipe'],['วัสดุ|Material','PVC หรือทองเหลือง|PVC or brass'],['ความดัน|Pressure','พอสำหรับระบบแรงโน้มถ่วง|Fine for gravity systems']],
 ['ซื้อสำรองเผื่อซ่อม|Buy spares','ทองเหลืองทนแดดกว่า PVC ขนาดเล็ก|Brass outlasts small PVC in sun'],['solenoid','filter'],['ไม่มีวาล์วมือ ซ่อมวาล์วไฟฟ้าต้องปล่อยน้ำทั้งถัง|No manual valve means draining the tank to fix one solenoid'],'บอลวาล์ว pvc 1 นิ้ว','');
/* ---- โซลาร์ / ไฟฟ้า ---- */
I('fusebox','solar','f i m','ready',2,[300,1500],'ฟิวส์/เบรกเกอร์ DC + กันฟ้า (SPD)|DC fuse/breaker + surge protector','ตัดไฟเมื่อลัดวงจร และกันไฟกระชากจากฟ้าผ่า|Cuts power on a short and limits lightning surges','ติดใกล้เสาแผง ก่อนเข้าคอนโทรลเลอร์|Near the panel pole, before the controller',
 [['ชนิด|Type','ต้องเป็นพิกัด DC เท่านั้น|Must be DC-rated'],['กระแส|Current','≈ 1.25 × กระแสใช้งาน|≈ 1.25 × working current'],['แรงดัน|Voltage','สูงกว่า Voc ของสตริงแผง|Above the string Voc']],
 ['เบรกเกอร์ AC ใช้กับ DC ไม่ได้ ดับอาร์คไม่อยู่|AC breakers cannot safely interrupt DC','ต่อ SPD ลงสายดินสั้นที่สุด|Bond the SPD to earth with the shortest lead'],['ground','solarcable','panel'],['ใช้เบรกเกอร์ AC กับระบบ DC|Using an AC breaker on DC'],'เบรกเกอร์ DC ฟิวส์ DC SPD โซลาร์','do');
I('solarcable','solar','f i m','ready',2,[600,2500],'สายโซลาร์ PV + หัว MC4|PV cable + MC4 connectors','ต่อแผงเข้าคอนโทรลเลอร์ ทนแดดและฝน|Joins panel to controller, UV and weather proof','สาย PV 4–6 ตร.มม. หัว MC4 สายปั๊มใช้ขนาดตามเครื่องคำนวณ|4–6 mm² PV cable with MC4; pump cable sized by the calculator',
 [['ขนาดสาย|Size','4 หรือ 6 ตร.มม.|4 or 6 mm²'],['ฉนวน|Insulation','สองชั้น ทน UV|Double insulated, UV resistant'],['หัวต่อ|Connector','MC4 ยี่ห้อเดียวกันทั้งคู่|Matching MC4 pair']],
 ['สายปั๊ม 12 V ยาว ต้องใหญ่ ดูเครื่องคำนวณในเว็บ Farm|A long 12 V pump run needs thick cable, use the Farm calculator','ใช้หัว MC4 คู่เดียวกันจากผู้ผลิตเดียวกัน|Use matched MC4 pairs from one maker'],['crimp','fusebox','multimeter'],['ผสมหัว MC4 ต่างยี่ห้อ หลวมจนร้อน|Mixing MC4 brands gives loose, hot joints'],'สายโซลาร์ PV 4mm MC4','size');
I('ground','solar','f i m','ready',1,[250,800],'แท่งกราวด์ทองแดง + สายดิน|Copper earth rod + earth wire','ต่อเสาแผงและ SPD ลงดิน ลดอันตรายจากฟ้าผ่า|Earths the panel frame and SPD to reduce lightning risk','ตอกลงดินข้างเสาแผง สายเขียว-เหลืองเข้าโครงแผง|Driven beside the pole, green-yellow wire to the panel frame',
 [['ความยาวแท่ง|Rod length','ประมาณ 1.5–2.4 ม.|About 1.5–2.4 m'],['วัสดุ|Material','ทองแดงหุ้มเหล็ก|Copper-bonded steel'],['สายดิน|Wire','ตามขนาดที่ช่างแนะนำ|As specified by your electrician']],
 ['ค่าความต้านทานดินต้องตรวจตามมาตรฐานท้องถิ่น ให้ช่างไฟฟ้าตรวจ|Earth resistance must meet local rules, ask an electrician','ดินแห้งมาก อาจต้องหลายแท่ง|Very dry soil may need several rods'],['fusebox','solarcable'],['ไม่ต่อสายดิน หรือต่อหลวม|Leaving the earth unconnected or loose'],'แท่งกราวด์ ทองแดง 5/8','do');
I('inverter','solar','f i m','ready',3,[1200,6000],'อินเวอร์เตอร์ Pure Sine 12/24→230 V|Pure sine inverter','ใช้เครื่องมือไฟบ้านจากแบตโซลาร์ เช่น สว่านหรือปั๊ม AC|Runs mains tools from the solar battery, e.g. drills or AC pumps','ต่อตรงจากแบตผ่านฟิวส์ใหญ่|Direct from the battery through a heavy fuse',
 [['กำลัง|Power','มอเตอร์ AC ต้องการกระแสสตาร์ท 3–7 เท่า|AC motors draw 3–7× at start-up'],['รูปคลื่น|Waveform','Pure sine เหมาะกับมอเตอร์|Pure sine suits motors'],['แรงดันเข้า|Input','12 หรือ 24 V ตรงกับแบต|12 or 24 V to match the battery']],
 ['เลือกกำลังให้เกินโหลดสตาร์ท ≥ 2 เท่า|Choose ≥ 2× the start-up load','สายแบตต้องสั้นและหนา|Battery cables short and thick'],['lifepo4','fusebox'],['งานที่ใช้ไฟ DC ได้ แต่แปลงเป็น AC เสียพลังงานโดยไม่จำเป็น|Converting to AC when DC would do wastes energy'],'inverter pure sine wave 24V 1000W','');
I('buck','solar','s t m f','diy learn',1,[80,500],'โมดูลลดแรงดัน DC-DC (24→12 V)|DC-DC buck converter','ใช้ระบบ 24 V แต่ต้องจ่ายวาล์ว/บอร์ด 12 V|Feed 12 V valves and boards from a 24 V system','ต่อระหว่างแบต 24 V กับโหลด 12 V|Between the 24 V battery and 12 V loads',
 [['กระแส|Current','เผื่อ 30% เหนือโหลด|30% above the load'],['ไฟเข้า|Input','ต้องครอบคลุมแรงดันแบตเต็ม|Must cover full battery voltage'],['ความร้อน|Heat','ติดฮีตซิงค์ถ้าโหลดสูง|Heatsink for bigger loads']],
 ['ตั้งแรงดันขาออกด้วยมัลติมิเตอร์ก่อนต่อโหลด|Set the output with a multimeter before connecting loads'],['lifepo4','solenoid','multimeter'],['ตั้งแรงดันสูงเกินแล้วต่อบอร์ด ชิปไหม้|Setting it too high burns connected boards'],'buck converter 24V to 12V 10A','');
I('psu','solar','f i s t m','ready',1,[350,1200],'แหล่งจ่ายไฟ 24 V 10 A (SMPS)|24 V 10 A power supply','จ่ายไฟให้ชุดควบคุมและวาล์วเมื่อมีไฟบ้าน|Powers controls and valves where mains is present','ไฟบ้าน → SMPS → 24 V ไปยังโหลด|Mains → SMPS → 24 V to loads',
 [['กำลัง|Power','24 V × 10 A = 240 W|24 V × 10 A = 240 W'],['ไฟเข้า|Input','230 VAC|230 VAC'],['การป้องกัน|Protection','ลัดวงจร โอเวอร์โหลด|Short and overload']],
 ['ใส่ในกล่อง IP65 ถ้าติดตั้งกลางแจ้ง|Put it in an IP65 box outdoors'],['enclosure','buck'],['ไม่ใส่ฟิวส์ฝั่งไฟเข้า|No fuse on the mains side'],'power supply 24V 10A switching','');
/* ---- เครื่องมือเกษตร ---- */
I('shears','field','f','ready',1,[150,800],'กรรไกรตัดกิ่ง|Pruning shears','ตัดแต่งกิ่งต้นไม้ผลและไม้โตเร็ว|Trim fruit trees and fast-growing trees','ถือมือเดียว ตัดกิ่งเล็กถึงกลาง|One-hand use on small to medium branches',
 [['ใบมีด|Blade','เหล็กกล้าคาร์บอนสูง|High-carbon steel'],['ตัดได้|Cut capacity','ประมาณ 20–25 มม. (ดูสเปก)|About 20–25 mm, see spec'],['ชนิด|Type','Bypass ตัดสะอาดกับกิ่งสด|Bypass for clean cuts on live wood']],
 ['ทาน้ำมันและลับใบมีดสม่ำเสมอ|Oil and sharpen regularly','ถ้าตัดกิ่งใหญ่ใช้เลื่อยแทน|Use a saw for big branches'],['sprayer'],['ใช้ตัดลวดหรือกิ่งแข็ง ใบมีดบิ่น|Cutting wire or dead wood chips the blade'],'กรรไกรตัดกิ่ง SK5','');
I('tapknife','field','f','ready',1,[100,500],'มีดกรีดยาง|Rubber tapping knife','กรีดหน้ายางพาราให้ได้น้ำยางสม่ำเสมอ|Taps rubber trees for steady latex flow','กรีดตามความลึกและองศาที่เหมาะกับอายุต้น|Cut to the right depth and angle for the tree age',
 [['ใบมีด|Blade','เหล็กกล้า คมและบาง|Sharp, thin steel'],['ด้าม|Handle','จับถนัดมือ กันลื่น|Comfortable, non-slip'],['ฝึก|Skill','ความลึกผิด ทำให้ต้นเสีย|Wrong depth damages the tree']],
 ['เรียนวิธีกรีดจากช่างกรีดที่ชำนาญหรือหน่วยงานยางก่อน|Learn from an experienced tapper or a rubber agency first','ลับมีดบ่อย ให้คมเสมอ|Keep it sharp'],['shears'],['กรีดลึกเกินไปจนถึงเนื้อไม้|Cutting through to the wood'],'มีดกรีดยาง','');
I('sprayer','field','f','ready',1,[1200,3500],'เครื่องพ่นยา/ปุ๋ยน้ำ แบตเตอรี่ 16 ลิตร|Battery knapsack sprayer 16 L','พ่นปุ๋ยน้ำ น้ำหมัก หรือสารตามฉลากได้สม่ำเสมอ|Evenly sprays liquid fertiliser or labelled products','สะพายหลัง ปั๊มไฟฟ้าจากแบตเตอรี่|Backpack with a battery pump',
 [['ความจุ|Tank','16 ลิตร|16 L'],['แบตเตอรี่|Battery','12 V ชาร์จได้|Rechargeable 12 V'],['หัวฉีด|Nozzle','เปลี่ยนได้หลายแบบ|Interchangeable']],
 ['อ่านฉลากสารเคมีและใช้ชุดป้องกัน|Follow product labels and wear protection','ล้างถังหลังใช้ทุกครั้ง|Rinse after every use'],['shears'],['ใช้ถังเดียวกันกับสารเคมีและน้ำดื่ม|Reusing the same tank for chemicals and drinking water'],'เครื่องพ่นยา แบตเตอรี่ 16 ลิตร','');
/* ---- เครื่องวัด / เซนเซอร์ ---- */
I('phmeter','sense','f s t','learn ready',1,[300,3000],'เครื่องวัด pH (ดิน/น้ำ)|pH meter (soil / water)','วัดความเป็นกรด-ด่าง ปรับดินและน้ำให้เหมาะกับพืช|Reads acidity to tune soil and water for the crop','จุ่มหรือปักแล้วอ่านค่า สอบเทียบด้วยน้ำยามาตรฐาน|Dip or insert and read; calibrate with buffer solutions',
 [['ช่วงวัด|Range','pH 0–14|pH 0–14'],['ความแม่น|Accuracy','รุ่นปากกา ±0.1 pH, ตัวปักดินราคาถูกแค่พอประมาณ|Pen types ±0.1 pH; cheap soil spikes are only rough'],['สอบเทียบ|Calibration','น้ำยา pH 4.01 / 7.00|pH 4.01 / 7.00 buffers']],
 ['งานจริงจัง ใช้หัววัดแบบอิเล็กโทรด และสอบเทียบเป็นประจำ|For serious work use an electrode probe and calibrate often','เก็บหัววัดในน้ำยาเก็บ อย่าให้แห้ง|Keep the probe in storage solution'],['ecmeter'],['เชื่อค่าจากตัวปักดินราคาถูกเป็นจริงทั้งหมด|Trusting a cheap spike tester blindly'],'เครื่องวัด pH ดิน น้ำ ปากกา','');
I('ecmeter','sense','f s t','learn ready',1,[150,1500],'เครื่องวัด EC / TDS น้ำ|EC / TDS water meter','ดูความเค็ม/ปริมาณแร่ธาตุในน้ำและสารละลายปุ๋ย|Checks salinity and dissolved minerals in water and nutrient mixes','จุ่มปลายวัดลงน้ำ อ่านค่า|Dip the probe and read',
 [['หน่วย|Unit','mS/cm หรือ ppm (ระวังตัวคูณต่างกัน)|mS/cm or ppm (conversion factors differ)'],['ชดเชยอุณหภูมิ|Temp comp.','ควรมี ATC|Prefer ATC'],['ช่วงวัด|Range','ตามรุ่น|Model dependent']],
 ['บอกหน่วยเสมอเวลาเทียบค่า|Always state the unit when comparing','ล้างหัววัดด้วยน้ำสะอาดหลังใช้|Rinse the probe after use'],['phmeter'],['เทียบค่า ppm คนละสเกลแล้วสรุปผิด|Comparing ppm values from different scales'],'EC TDS meter ปากกา','');
I('clamp','sense','i f s t m','learn pro',1,[400,2500],'แคลมป์มิเตอร์ (AC/DC)|Clamp meter (AC/DC)','วัดกระแสโดยไม่ต้องตัดสาย ตรวจปั๊มและโหลด|Measures current without cutting the wire; checks pumps and loads','คล้องสายเส้นเดียว อ่านค่ากระแส|Clamp around one conductor and read',
 [['ชนิด|Type','ระบบโซลาร์ต้องเป็นแบบวัด DC ได้|Solar work needs a DC-capable clamp'],['ช่วงวัด|Range','เช่น 400–600 A|e.g. 400–600 A'],['มาตรฐาน|Safety','มีพิกัด CAT|Has a CAT rating']],
 ['แคลมป์แบบ AC อย่างเดียววัดสาย DC ไม่ได้|AC-only clamps cannot read DC','คล้องสายเส้นเดียวเท่านั้น|Clamp one conductor only'],['multimeter'],['คล้องสายคู่ ค่าหักล้างเป็นศูนย์|Clamping a pair of wires cancels to zero'],'แคลมป์มิเตอร์ DC AC','do');
I('irtemp','sense','i f s t m','learn ready',1,[400,1500],'เทอร์โมมิเตอร์อินฟราเรด|Infrared thermometer','วัดความร้อนมอเตอร์ สาย ข้อต่อ โดยไม่ต้องแตะ|Spots hot motors, cables and joints without touching','เล็งเลเซอร์ไปที่จุดวัด กดอ่านค่า|Aim the laser at the spot and read',
 [['ช่วงวัด|Range','เช่น −30 ถึง 500 °C|e.g. −30 to 500 °C'],['อัตราส่วนระยะ|Distance ratio','เช่น 12:1|e.g. 12:1'],['การปล่อยรังสี|Emissivity','ผิวมันวาวอ่านต่ำกว่าจริง|Shiny surfaces read low']],
 ['ตรวจจุดต่อสายไฟเป็นประจำ จุดร้อนผิดปกติเตือนก่อนพัง|Scan cable joints often; a hot spot warns you early'],['clamp','multimeter'],['วัดผิวโลหะมันวาวแล้วเชื่อค่า|Trusting readings off shiny metal'],'เทอร์โมมิเตอร์ อินฟราเรด','');
I('lux','sense','s t f m','learn ready',1,[350,1500],'เครื่องวัดแสง (Lux meter)|Light (lux) meter','ดูว่าจุดไหนแดดดี วางแผงตรงไหน หรือเรียนรู้เรื่องแสง|Compare spots for panels or teach about light','วางเซนเซอร์หันขึ้นฟ้า อ่านค่า|Place the sensor facing the sky and read',
 [['ช่วงวัด|Range','ถึง ~200,000 lux|Up to ~200,000 lux'],['ข้อควรรู้|Note','lux ไม่ใช่ W/m² ถ้าต้องการพลังงานแสงอาทิตย์ใช้ไพราโนมิเตอร์หรือข้อมูล NASA POWER/PVGIS|lux is not W/m²; use a pyranometer or NASA POWER/PVGIS data for solar energy']],
 ['วัดที่เวลาเดียวกันเพื่อเทียบหลายจุด|Measure at the same time when comparing spots'],['weather','panel'],['เอา lux ไปคำนวณวัตต์แผงตรงๆ|Converting lux straight into panel watts'],'เครื่องวัดแสง lux meter','');
I('weather','sense','f s t i','learn ready',2,[2500,12000],'สถานีอากาศ (ลม ฝน อุณหภูมิ ความชื้น)|Weather station','ดูสภาพอากาศหน้างานจริง วางแผนรดน้ำ พ่นยา|Real field weather to plan watering and spraying','ติดตั้งบนเสาโล่ง ส่งข้อมูลไร้สายหรือ RS485|Mount on an open pole, data by wireless or RS485',
 [['เซนเซอร์|Sensors','ลม ฝน อุณหภูมิ ความชื้น บางรุ่นมีความดัน|Wind, rain, temp, humidity, sometimes pressure'],['สื่อสาร|Output','ไร้สาย หรือ RS485 Modbus|Wireless or RS485 Modbus'],['ไฟเลี้ยง|Power','แผงเล็กในตัว หรือ 12 V|Small solar cell or 12 V']],
 ['ตั้งในที่โล่ง ห่างต้นไม้และอาคาร|Install in the open, away from trees and buildings','ดูเลย์เอาต์ RS485 ถ้าจะต่อเข้า Modbus|Check RS485 mapping if you will read it via Modbus'],['rs485','raingauge','dht'],['ตั้งใกล้ผนัง ลมและอุณหภูมิเพี้ยน|Placing it near a wall skews wind and temperature'],'สถานีอากาศ RS485 ลม ฝน','');
I('raingauge','sense','f s t','learn diy ready',1,[150,2500],'ถังวัดน้ำฝน|Rain gauge','บันทึกฝนจริงในแปลง ตัดสินใจรดน้ำหรือไม่|Log real rainfall to decide whether to water','แบบกระดกส่งพัลส์เข้า ESP32 หรือแบบอ่านด้วยตา|Tipping bucket into an ESP32, or read by eye',
 [['ความละเอียด|Resolution','ต่อการกระดกหนึ่งครั้ง ประมาณ 0.2–0.5 มม.|About 0.2–0.5 mm per tip'],['สัญญาณ|Output','สวิตช์กก (Reed)|Reed switch'],['ติดตั้ง|Mounting','ปากถังได้ระดับ ไม่มีสิ่งบัง|Level opening, unobstructed']],
 ['ตั้งในที่โล่ง และตรวจเศษใบไม้อุดบ่อยๆ|Site in the open and clear leaves'],['esp32','weather'],['ตั้งเอียง ค่าฝนคลาดเคลื่อน|A tilted gauge misreads'],'rain gauge tipping bucket','');
I('dht','sense','s t m f','learn diy',1,[60,300],'เซนเซอร์อุณหภูมิ/ความชื้น DHT22|DHT22 temperature / humidity sensor','วัดอุณหภูมิและความชื้นอากาศ|Measures air temperature and humidity','ขาข้อมูลเข้า ESP32 อ่านได้ทุก ~2 วินาที|Data pin to the ESP32, one reading about every 2 s',
 [['ช่วงวัด|Range','−40 ถึง 80 °C, ความชื้น 0–100%|−40 to 80 °C, 0–100% RH'],['ความแม่น|Accuracy','≈ ±0.5 °C, ±2–5 %RH (ตามดาต้าชีต)|≈ ±0.5 °C, ±2–5 %RH (datasheet)'],['ไฟเลี้ยง|Supply','3.3–5 V|3.3–5 V']],
 ['ต้องการความแม่นกว่านี้ ลอง BME280|For better accuracy try the BME280','ใส่กล่องกันแดด วัดอุณหภูมิอากาศจริง|Shield it from direct sun'],['esp32','oled'],['วางกลางแดดตรงๆ ค่าสูงเกินจริง|In direct sun the reading runs high'],'DHT22 AM2302','how');
I('ultra','sense','f s m i','diy learn',2,[150,500],'เซนเซอร์วัดระยะกันน้ำ JSN-SR04T|Waterproof ultrasonic sensor JSN-SR04T','วัดระดับน้ำในถังและสระ โดยไม่ต้องแตะน้ำ|Measures tank and pond level without touching the water','ติดเหนือผิวน้ำ ยิงเสียงลงแล้วนับเวลาสะท้อน|Mounted above the water, pings down and times the echo',
 [['ช่วงวัด|Range','ประมาณ 0.25–4.5 ม.|About 0.25–4.5 m'],['จุดบอด|Blind zone','ใกล้กว่า ~25 ซม. อ่านไม่ได้|Closer than ~25 cm is unreadable'],['ไฟ/สัญญาณ|Supply / logic','5 V ขา ECHO เป็น 5 V|5 V, ECHO pin is 5 V']],
 ['ขา ECHO 5 V ต้องลดแรงดันก่อนเข้า ESP32|Level-shift the 5 V ECHO pin before the ESP32','ติดให้ลำเสียงไม่โดนผนังถัง|Keep the beam clear of the tank wall'],['esp32','tank','floatsw'],['ติดใกล้เกินไปกว่าจุดบอด อ่านค่าผิด|Mounting inside the blind zone gives false readings'],'JSN-SR04T ultrasonic','how');
I('ads1115','sense','s t m i','learn',2,[100,300],'โมดูล ADC 16 บิต ADS1115|ADS1115 16-bit ADC','อ่านเซนเซอร์อนาล็อกได้ละเอียดและแม่นกว่า ADC ในตัว ESP32|Reads analog sensors more accurately than the ESP32 built-in ADC','ต่อ I2C ที่อยู่ 0x48 มี 4 ช่องสัญญาณ|I2C address 0x48, 4 input channels',
 [['ความละเอียด|Resolution','16 บิต 4 ช่อง|16-bit, 4 channels'],['ไฟเลี้ยง|Supply','2–5.5 V อินพุตไม่ควรเกิน VDD|2–5.5 V, inputs must not exceed VDD'],['การสื่อสาร|Interface','I2C 0x48|I2C 0x48']],
 ['ป้อน 5 V เพื่ออ่านเซนเซอร์ 0.5–4.5 V ได้|Run on 5 V to read 0.5–4.5 V sensors'],['esp32','pressure','soil'],['ป้อนสัญญาณเกินไฟเลี้ยงโมดูล|Feeding inputs above the module supply'],'ADS1115 module','');
I('npk','sense','f i s','pro learn ready',3,[1500,5000],'เซนเซอร์ดิน RS485 (NPK/EC/pH)|RS485 soil sensor (NPK / EC / pH)','อ่านค่าดินแบบอุตสาหกรรมผ่าน Modbus เข้า SCADA|Industrial-style soil readings over Modbus into SCADA','ต่อ RS485 A/B กับ MAX485 หรือ USB-RS485|RS485 A/B into a MAX485 or USB-RS485',
 [['สื่อสาร|Interface','RS485 Modbus RTU|RS485 Modbus RTU'],['ไฟเลี้ยง|Supply','9–24 V ตามรุ่น|9–24 V, model dependent'],['ค่าที่ได้|Readings','ค่า NPK เป็นค่าอ้างอิง ไม่ทดแทนผลแลป|NPK values are indicative, not a lab replacement']],
 ['ปรับเทียบกับผลแลปดินอย่างน้อย 1 ครั้ง|Compare against one soil lab result','ตั้งที่อยู่สลาฟและ baud ให้ตรงตามคู่มือ|Match slave ID and baud per the manual'],['rs485','usb485','psu'],['สรุปใส่ปุ๋ยตามค่า NPK ตรงๆ โดยไม่ตรวจซ้ำ|Fertilising purely from the sensor NPK values'],'เซนเซอร์ดิน RS485 NPK EC pH','');
/* ---- IoT ---- */
I('lora','iot','i f m s','diy pro learn',3,[150,900],'โมดูล LoRa (SX1276)|LoRa module (SX1276)','ส่งข้อมูลไกลหลาย กม. ในที่ไม่มี WiFi|Sends data several km where there is no WiFi','โหนดที่สวน → เกตเวย์ที่บ้าน|Field node → gateway at home',
 [['ความถี่|Frequency','ไทยใช้ย่าน 920–925 MHz (AS923) ตรวจประกาศ กสทช. ล่าสุด|Thailand uses 920–925 MHz (AS923); check current NBTC rules'],['ระยะ|Range','ขึ้นกับเสาอากาศและภูมิประเทศ|Depends on antenna and terrain'],['ความเร็ว|Data rate','ต่ำ เหมาะข้อความสั้นๆ|Low, for short payloads']],
 ['เลือกโมดูลที่ตรงกับความถี่ประเทศของคุณ|Choose the frequency band for your country','ต่อเสาอากาศก่อนจ่ายไฟเสมอ|Attach the antenna before powering'],['esp32','usbttl'],['จ่ายไฟโดยไม่ต่อเสาอากาศ โมดูลพัง|Powering it without an antenna damages the module'],'LoRa SX1276 Ra-02 920MHz','');
I('lte','iot','f i m','pro ready',2,[700,2500],'โมดูล 4G LTE สำหรับ IoT|4G LTE IoT module','ส่งข้อมูลขึ้นคลาวด์ในที่ที่มีแต่สัญญาณมือถือ|Uploads data where only mobile coverage exists','UART จาก ESP32 ไปโมดูล ใส่ซิมข้อมูล|UART from the ESP32 to the module with a data SIM',
 [['ย่านความถี่|Bands','ต้องรองรับย่าน LTE ของเครือข่ายในพื้นที่|Must support your carrier LTE bands'],['ไฟเลี้ยง|Supply','กระแสพีคสูง เตรียมแหล่งจ่าย ~2 A|High peak current, plan ~2 A'],['ซิม|SIM','แพ็กเกจข้อมูลเล็กๆ ก็พอ|A small data plan is enough']],
 ['ตรวจแผนที่สัญญาณที่แปลงก่อน|Check coverage at the plot first','ใส่ตัวเก็บประจุหน้าโมดูลกันรีเซ็ต|Add bulk capacitance at the module'],['esp32','solarcable'],['จ่ายไฟไม่พอ โมดูลรีเซ็ตซ้ำ|A weak supply makes it reboot repeatedly'],'โมดูล 4G LTE A7670 ESP32','');
I('rs485','iot','i s t m','learn pro diy',2,[30,150],'โมดูล RS485 (MAX485)|RS485 (MAX485) module','ต่อ ESP32 กับอุปกรณ์อุตสาหกรรม Modbus เช่น มิเตอร์ไฟ|Connects an ESP32 to industrial Modbus devices such as power meters','TX/RX ของ ESP32 → MAX485 → สาย A/B|ESP32 TX/RX → MAX485 → A/B pair',
 [['มาตรฐาน|Standard','RS485 Modbus RTU|RS485 Modbus RTU'],['สาย|Cable','คู่บิดเกลียว ปลายสาย 120 Ω|Twisted pair, 120 Ω termination'],['ควบคุมทิศทาง|Direction','ขา DE/RE|DE/RE pin']],
 ['ต่อ GND ร่วมกันทุกอุปกรณ์|Share a common ground','ปลายสายบัสใส่ตัวต้านทาน 120 Ω|Terminate the bus ends with 120 Ω'],['esp32','usb485','npk'],['สลับสาย A/B จนอ่านค่าไม่ได้|Swapped A/B gives no data'],'โมดูล RS485 MAX485 TTL','');
I('oled','iot','s t m f','learn diy',1,[80,250],'จอ OLED 0.96" SSD1306|0.96" OLED display','แสดงค่าจากเซนเซอร์หน้างาน ไม่ต้องเปิดมือถือ|Shows sensor values on site without a phone','ต่อ I2C 4 เส้น อยู่ที่ 0x3C|4-wire I2C at 0x3C',
 [['ขนาด|Resolution','128 × 64 พิกเซล|128 × 64 px'],['สื่อสาร|Interface','I2C ที่อยู่ 0x3C|I2C 0x3C'],['ไฟเลี้ยง|Supply','3.3–5 V|3.3–5 V']],
 ['ปิดจอตามเวลา ยืดอายุ OLED|Dim or blank it on a timer to extend OLED life'],['esp32','dht'],['ใช้ขา I2C ซ้ำกับอุปกรณ์ที่อยู่เดียวกัน|Two devices on the same I2C address'],'OLED 0.96 I2C SSD1306','');
I('espcam','iot','s t f m','learn diy',2,[250,600],'ESP32-CAM กล้องตรวจแปลง|ESP32-CAM field camera','ถ่ายภาพแปลง ดูผ่านมือถือ หรือทำตรวจจับพื้นฐาน|Snap field photos, view on a phone, basic detection','WiFi ส่งภาพ ต้องใช้ USB-TTL โปรแกรม|Streams over WiFi, needs a USB-TTL to flash',
 [['กล้อง|Camera','OV2640 2 ล้านพิกเซล|OV2640 2 MP'],['ไฟเลี้ยง|Supply','5 V เสถียร ไม่ต่ำกว่าที่รุ่นระบุ|Stable 5 V per the board spec'],['โปรแกรม|Flashing','ไม่มีพอร์ต USB ต้องมี USB-TTL|No USB port, use a USB-TTL']],
 ['ไฟไม่พอ ภาพเป็นเส้นหรือรีเซ็ต|Weak power gives streaks or reboots'],['usbttl','esp32','enclosure'],['ใช้ไฟ USB คอมตรงๆ จนรีเซ็ต|Powering from a weak USB port'],'ESP32-CAM OV2640','');
I('stm32','iot','s t i m','learn pro',3,[100,400],'บอร์ด STM32 (Blue Pill)|STM32 board (Blue Pill)','เรียนรู้ไมโครคอนโทรลเลอร์แบบอุตสาหกรรม|Learn industrial-style microcontrollers','โปรแกรมผ่าน ST-Link หรือ USB|Flash via ST-Link or USB',
 [['ชิป|Chip','STM32F103 72 MHz 3.3 V|STM32F103, 72 MHz, 3.3 V'],['หน่วยความจำ|Memory','ตามรุ่น (เช่น 64 KB Flash)|Varies (e.g. 64 KB flash)'],['โปรแกรม|Programmer','ST-Link|ST-Link']],
 ['CoreDash มี STM32 Lab ให้ฝึกด้วย|CoreDash has an STM32 Lab to practise with'],['usbttl','solder'],['บอร์ดเลียนแบบบางรุ่นคุณภาพไม่คงที่|Some clone boards vary in quality'],'STM32 Blue Pill STM32F103','');
I('arduino','iot','s t m','learn',1,[250,800],'Arduino Uno R3|Arduino Uno R3','บอร์ดเริ่มต้นเรียนอิเล็กทรอนิกส์ในห้องเรียน|Classroom starter board for electronics','เสียบ USB เขียนโปรแกรมด้วย Arduino IDE|Plug in USB and program with the Arduino IDE',
 [['ชิป|Chip','ATmega328P 16 MHz|ATmega328P, 16 MHz'],['ระดับสัญญาณ|Logic','5 V|5 V'],['ขา|Pins','14 ดิจิทัล 6 อนาล็อก|14 digital, 6 analog']],
 ['เหมาะห้องเรียน ใช้ง่าย ทนกว่าตัวเลียนแบบราคาถูกมาก|Good for classes, simple and robust','ถ้าจะต่อ WiFi เลือก ESP32 แทน|Pick an ESP32 for WiFi projects'],['breadboard','multimeter','oled'],['ต่อ 5 V เข้าบอร์ด 3.3 V จนเสีย|Connecting 5 V signals to 3.3 V boards'],'Arduino Uno R3','');
/* ---- โปรแกรมเมอร์ / เรียนรู้ ---- */
I('breadboard','dev','s t m','learn diy',1,[80,350],'เบรดบอร์ด + ชุดสายจัมเปอร์|Breadboard + jumper kit','ต่อวงจรทดลองโดยไม่ต้องบัดกรี|Build test circuits without soldering','เสียบขาอุปกรณ์ ใช้สายจัมเปอร์ต่อวงจร|Plug in parts and link them with jumpers',
 [['จุดต่อ|Points','830 จุด เหมาะโปรเจกต์เล็ก|830 points, for small projects'],['สาย|Jumpers','ชาย-ชาย ชาย-หญิง|M–M and M–F'],['ข้อจำกัด|Limit','ไม่เหมาะกระแสสูง|Not for high current']],
 ['ซื้อชุดที่มีสายหลายสี เดินวงจรง่ายขึ้น|Coloured jumpers make circuits easier'],['arduino','esp32','multimeter'],['ใช้กับโหลดกระแสสูงจนเบรดบอร์ดร้อน|Running high current through a breadboard'],'breadboard 830 jumper wire','');
I('usb485','dev','i m s t','pro learn',2,[100,400],'USB-RS485 อะแดปเตอร์|USB-RS485 adapter','อ่านและทดสอบอุปกรณ์ Modbus จากคอมพิวเตอร์โดยตรง|Read and test Modbus devices straight from a PC','เสียบ USB → สาย A/B → อุปกรณ์ Modbus|USB → A/B pair → Modbus device',
 [['ชิป|Chip','CH340 หรือ FT232|CH340 or FT232'],['มาตรฐาน|Standard','RS485 Modbus RTU|RS485 Modbus RTU'],['ซอฟต์แวร์|Software','Modbus tool บนพีซี|A Modbus tool on the PC']],
 ['ใช้ทดสอบอ่านค่าก่อนต่อเข้าระบบ SCADA|Test reads before wiring into SCADA'],['rs485','npk','rpi'],['ตั้ง baud/พาริตี้ไม่ตรงกับอุปกรณ์|Wrong baud or parity setting'],'USB to RS485 adapter','');
/* ---------- kits ---------- */
var K=window.PICK_KITS;K.forEach(function(k,i){k.a=[['f','s','t','m'],['f','m'],['m','s']][i]});
K.push(
{n:'ชุดสถานีอากาศ/วัดค่าสำหรับเรียนรู้|Weather & measurement learning kit',i:'🌦️',a:['s','t','f'],items:['esp32','dht','raingauge','lux','ads1115','oled','breadboard'],note:'ทำสถานีอากาศเล็กๆ ที่บ้านหรือโรงเรียน|Build a small weather station for home or school'},
{n:'ชุดเครื่องมือสวนยางและสวนผลไม้|Rubber & orchard tool kit',i:'🌳',a:['f'],items:['shears','tapknife','sprayer','phmeter','ecmeter','irtemp'],note:'เครื่องมือประจำสวนและตรวจดิน น้ำ|Everyday farm tools plus soil and water checks'},
{n:'ชุดอ่าน Modbus เข้า SCADA (โรงงาน)|Modbus to SCADA starter (industry)',i:'🏭',a:['i','m'],items:['rs485','usb485','psu','enclosure','clamp','irtemp'],note:'เริ่มอ่านค่ามิเตอร์ เซนเซอร์ แล้วส่งขึ้น CoreDash|Start reading meters and sensors and send them to CoreDash'},
{n:'ชุดห้องเรียนอิเล็กทรอนิกส์ (ครู)|Electronics classroom kit (teachers)',i:'📚',a:['t','s'],items:['arduino','breadboard','multimeter','solder','oled','esp32'],note:'ชุดพื้นฐานสำหรับสอน 1 กลุ่ม|A basic set for one teaching group'},
{n:'ชุดสถานีไกลสัญญาณ โซลาร์ + LoRa/4G|Remote site kit: solar + LoRa / 4G',i:'📡',a:['f','i'],items:['panel','mppt','lifepo4','fusebox','ground','lora','lte','enclosure'],note:'จุดวัดที่ไม่มีไฟบ้านและไม่มี WiFi|Measuring points with no mains power or WiFi'});
/* ---------- learning paths ---------- */
window.PICK_PATHS=[
{n:'เส้นทาง 1: รดน้ำอัตโนมัติ 1 โซน|Path 1: One-zone auto watering',a:['f','s','t','m'],steps:[
 {t:'รู้จัก ESP32 และเขียนโค้ดแรก|Meet the ESP32 and write your first code',items:['esp32','usbttl'],link:['../esp32-lab.html','ESP32 Lab']},
 {t:'อ่านความชื้นดินและเวลา|Read soil moisture and time',items:['soil','rtc','ads1115']},
 {t:'สั่งรีเลย์ เปิด-ปิดวาล์วน้ำ|Switch a relay and a water valve',items:['relay','solenoid','ballvalve']},
 {t:'ดูตรรกะตัดสินใจในเว็บ Farm|See the decision logic on the Farm site',items:[],link:['../farm/#install','Farm: simulator']},
 {t:'ใส่โซลาร์ให้ระบบอยู่ได้เอง|Add solar so it runs on its own',items:['panel','mppt','lifepo4']}]},
{n:'เส้นทาง 2: ระบบโซลาร์ปั๊มน้ำ|Path 2: Solar water pump system',a:['f','m'],steps:[
 {t:'คำนวณวัตต์ สายไฟ แรงม้า|Calculate watts, cable and horsepower',items:[],link:['../farm/#install','Farm: calculator']},
 {t:'เลือกแผง คอนโทรลเลอร์ แบตเตอรี่|Pick panel, controller, battery',items:['panel','mppt','lifepo4','solarcable']},
 {t:'ป้องกันไฟและฟ้าผ่า|Protect against faults and lightning',items:['fusebox','ground']},
 {t:'ปั๊ม ถัง ท่อ และกรอง|Pump, tank, pipes and filter',items:['dcpump','checkv','tank','floatsw','filter']},
 {t:'ทดสอบและวัดจริง|Test and measure',items:['multimeter','clamp','flowm']}]},
{n:'เส้นทาง 3: นักเรียน นักศึกษา ทำสถานีวัดค่า|Path 3: Student weather & sensing station',a:['s','t'],steps:[
 {t:'พื้นฐานวงจรและมัลติมิเตอร์|Circuit basics and the multimeter',items:['breadboard','multimeter','arduino']},
 {t:'เซนเซอร์อุณหภูมิ ความชื้น ฝน แสง|Temperature, humidity, rain and light sensors',items:['dht','raingauge','lux','oled']},
 {t:'ส่งข้อมูลขึ้นอินเทอร์เน็ต|Send data online',items:['esp32']},
 {t:'เทียบกับข้อมูลจริงจากแหล่งเปิด|Compare with open real-world data',items:[],link:['#data','Data sources']}]},
{n:'เส้นทาง 4: โรงงาน อ่าน Modbus ขึ้น SCADA|Path 4: Factory Modbus to SCADA',a:['i','m'],steps:[
 {t:'ทำความเข้าใจ Modbus RTU/TCP|Understand Modbus RTU/TCP',items:[],link:['../modbus/','CoreDash Modbus']},
 {t:'ทดสอบอ่านค่าจากพีซี|Test reads from a PC',items:['usb485','rs485']},
 {t:'ต่อเซนเซอร์และมิเตอร์|Wire sensors and meters',items:['npk','pressure','clamp','psu','enclosure']},
 {t:'ส่งขึ้น SCADA|Send it to SCADA',items:[],link:['../hydrolink/','CoreDash HydroLink']}]},
{n:'เส้นทาง 5: จาก ESP32 ไปเกตเวย์อุตสาหกรรม (ต่อจากเส้นทาง 4)|Path 5: From ESP32 to an industrial gateway',a:['i','m','t','s'],steps:[
 {t:'เริ่มที่ ESP32: ส่งเซนเซอร์ขึ้น AWS สั่งรีเลย์กลับ|Start with the ESP32: send sensors to AWS, switch relays back',items:['esp32','relay','usbttl'],link:['../esp32-lab.html?lang=','ESP32 Lab']},
 {t:'ลองจำลอง 81 อุปกรณ์ให้เห็นภาพก่อนซื้อ|Try 81 simulated devices before you buy anything',items:[],link:['../demo/lab/index.html?lang=','Demo Lab']},
 {t:'เรียน Modbus RTU/TCP และทดสอบอ่านค่า|Learn Modbus RTU/TCP and test reads',items:['usb485','rs485','multimeter'],link:['../modbus/?lang=','Modbus']},
 {t:'ทำเกตเวย์ด้วย Raspberry Pi ใช้ SSD กันการ์ดเสีย|Build the gateway on a Raspberry Pi, use an SSD to avoid card wear',items:['rpi','ssd','enclosure'],link:['../pi-lab.html?lang=','Pi Lab']},
 {t:'เลือกเกตเวย์ให้ตรงงาน (Pi, ESP32, มินิพีซี) และทำทีละแล็บ|Choose the right gateway (Pi, ESP32, mini PC) and build one lab at a time',items:[],link:['../gateway-lab.html?lang=','Gateway Lab']},
 {t:'ส่งขึ้น SCADA หรือให้ CoreDash ช่วยออกแบบ|Send it to SCADA or ask CoreDash to design it',items:[],link:['../hydrolink/','HydroLink'],more:[['../','ปรึกษา CoreDash|Ask CoreDash']]}]},
{n:'เส้นทาง 6: ครูและห้องเรียน IoT|Path 6: Teachers and the IoT classroom',a:['t','s'],steps:[
 {t:'เปิดดูตัวอย่าง 81 อุปกรณ์ให้นักเรียนลองปรับค่า|Let students play with 81 simulated devices',items:[],link:['../demo/lab/index.html?lang=','Demo Lab']},
 {t:'ทำจริงด้วย ESP32 ที่แรงดันต่ำ 5–12 V เท่านั้น|Build it for real with an ESP32, 5 to 12 V only',items:['esp32','breadboard','multimeter'],link:['../esp32-lab.html?lang=','ESP32 Lab']},
 {t:'ดูรายการอุปกรณ์และงบของโปรเจกต์ห้องเรียน|See the parts list and budget for the classroom project',items:[],link:['#p-classroom','โปรเจกต์ห้องเรียน|Classroom project']},
 {t:'ต่อยอดเป็นสถานีอากาศประจำโรงเรียน|Extend it into a school weather station',items:['dht','raingauge','lux'],link:['#p-weather','สถานีอากาศ|Weather station']}]}];
/* ---------- demos ---------- */
window.PICK_DEMOS=[
 {i:'❄️',n:'จำลอง 3 มิติ: ระบบโซลาร์ปั๊มน้ำสั่งงานทางไกล|3D simulator: remote solar pump system',d:'ลองเปิด-ปิดปั๊มและวาล์ว ดูน้ำไหลเหมือนจริง|Switch the pump and valves and watch water flow',h:'../farm/#install'},
 {i:'🔢',n:'เครื่องคำนวณวัตต์ แรงม้า สายไฟ|Watt, HP and cable calculator',d:'ใส่ตัวเลขของคุณ ได้ขนาดแผง ฟิวส์ สายไฟ|Enter your numbers for panel, fuse and cable size',h:'../farm/#install'},
 {i:'🛰️',n:'ภาพจริงจากดาวเทียมและระบบสด|Live satellite and system view',d:'ตัวอย่างระบบที่ใช้งานจริงของ CoreDash|A working CoreDash system',h:'../demo/live/index.html'},
 {i:'📟',n:'CoreDash Modbus: อ่านอุปกรณ์อุตสาหกรรม|CoreDash Modbus: read industrial devices',d:'ดูวิธีต่อและอ่านค่าจริง|See how to wire and read real values',h:'../modbus/?lang='},
 {i:'💧',n:'HydroLink: SCADA สถานีสูบน้ำ|HydroLink: pumping-station SCADA',d:'ตัวอย่างงานควบคุมน้ำระดับมืออาชีพ|Professional water-control example',h:'../hydrolink/'},
 {i:'📚',n:'ESP32 Lab และศูนย์การเรียนรู้|ESP32 Lab and learning hub',d:'บทเรียนลงมือทำสำหรับนักเรียนและครู|Hands-on lessons for students and teachers',h:'../esp32-lab.html?lang='}];
/* ---------- data sources ---------- */
window.PICK_DATA=[
 {n:'Open-Meteo',d:'API พยากรณ์อากาศฟรีสำหรับโปรเจกต์ที่ไม่ใช่เชิงพาณิชย์ เรียกข้อมูลฝน อุณหภูมิ ลม|Free weather API for non-commercial projects: rain, temperature, wind',h:'https://open-meteo.com',u:'ตัดสินใจรดน้ำจากพยากรณ์ฝน|Skip watering when rain is forecast'},
 {n:'NASA POWER',d:'ข้อมูลรังสีแสงอาทิตย์และอุตุนิยมวิทยาย้อนหลังทั่วโลก|Global historical solar and meteorological data',h:'https://power.larc.nasa.gov',u:'ประมาณชั่วโมงแดดสำหรับคำนวณแผง|Estimate sun hours for panel sizing'},
 {n:'PVGIS (EU JRC)',d:'เครื่องมือประมาณผลผลิตจากแผงโซลาร์ตามพิกัด|Tool that estimates PV output for a location',h:'https://re.jrc.ec.europa.eu/pvg_tools/en/',u:'เทียบกับค่าที่คำนวณเอง|Cross-check your own estimate'},
 {n:'กรมอุตุนิยมวิทยา (TMD)|Thai Meteorological Department',d:'พยากรณ์อากาศและเตือนภัยของไทย|Thai forecasts and warnings',h:'https://www.tmd.go.th',u:'ดูสภาพอากาศและเตือนฝนหนัก|Check forecasts and heavy-rain warnings'},
 {n:'ThaiWater',d:'ข้อมูลน้ำและอุทกวิทยาของไทย|Thai water and hydrology data',h:'https://www.thaiwater.net',u:'ดูสถานการณ์น้ำในพื้นที่กว้าง|Look at regional water conditions'}];
window.PICK_SHOPS=[
 {n:'Shopee Thailand',r:'th',d:'ของจัดส่งในไทย มีโค้ดส่วนลดบ่อย|Domestic Thai delivery, frequent vouchers',k:'shopee'},
 {n:'Lazada Thailand',r:'th',d:'มีร้านทางการหลายแบรนด์|Many official brand stores',k:'lazada'},
 {n:'AliExpress',r:'global',d:'เหมาะกับบอร์ดและเซนเซอร์ราคาถูก รอส่ง 1–4 สัปดาห์ (โดยทั่วไป)|Good for cheap boards and sensors; shipping usually takes 1–4 weeks',k:'ali'},
 {n:'Amazon',r:'global',d:'ลูกค้าต่างประเทศเลือกร้านในประเทศตัวเองได้|International buyers can use their local store',k:'amazon'}];
})();
window.PICK_CATS=[{k:'all',n:'ทั้งหมด|All'},{k:'water',n:'💧 ระบบน้ำ|💧 Water'},{k:'solar',n:'☀️ โซลาร์·ไฟฟ้า|☀️ Solar & power'},{k:'sense',n:'📏 เครื่องวัด·เซนเซอร์|📏 Measuring'},{k:'iot',n:'🔌 IoT·ควบคุม|🔌 IoT & control'},{k:'field',n:'🌾 เครื่องมือเกษตร|🌾 Farm tools'},{k:'tool',n:'🔧 เครื่องมือช่าง|🔧 Workshop'},{k:'dev',n:'💻 เรียนรู้·โปรแกรมเมอร์|💻 Learning & dev'}];
window.PICK_AUD=[{k:'all',n:'ทุกคน|Everyone',i:'🌍'},{k:'f',n:'เกษตรกร / ชาวบ้าน|Farmers & villagers',i:'🌾'},{k:'s',n:'นักเรียน / นักศึกษา|Students',i:'🎓'},{k:'t',n:'ครู / อาจารย์|Teachers',i:'📚'},{k:'i',n:'โรงงาน / อุตสาหกรรม|Industry',i:'🏭'},{k:'m',n:'คนทำเอง / โปรแกรมเมอร์|Makers & developers',i:'🛠️'}];
window.PICK_MODES=[{k:'all',n:'ทุกรูปแบบ|All types'},{k:'diy',n:'🔧 ทำเอง (DIY)|🔧 Build it yourself'},{k:'learn',n:'📘 เหมาะเรียนรู้|📘 Good for learning'},{k:'pro',n:'🏭 ระดับมืออาชีพ|🏭 Professional'},{k:'ready',n:'📦 ของพร้อมใช้|📦 Ready to use'}];
