/* v6: หมวดสุขภาพและความปลอดภัยของคน + โปรเจกต์อุตสาหกรรม (ต่อหลายจุด) + ข้อมูลศูนย์สุขภาพ
   ข้อความทุกช่องใช้ "ไทย|English"  ข้อมูลทั่วไปเพื่อการเรียนรู้ ไม่ใช่คำแนะนำทางการแพทย์ */
(function(){
var P=window.PICKS;
function I(id,c,a,md,lv,b,n,use,how,s,tips,box,m,q,tag){P.push({id:id,c:c,a:a.split(" "),md:md.split(" "),lv:lv,b:b,n:n,tag:tag||"",use:use,how:how,s:s,tips:tips,box:box,m:m,q:q,tool:""})}
var A_=window.__A;A_.plccab=A_.x_cabinet;A_.kwhmeter=A_.x_meter;A_.vfd=A_.x_vfd;A_.pumpac=A_.x_pump;
window.PICK_CATS.push({k:"health",n:"❤️ สุขภาพ·ความปลอดภัย|❤️ Health · Safety"});
var NOTMED="ข้อมูลทั่วไปเพื่อการเรียนรู้ ไม่ใช่คำแนะนำทางการแพทย์ หากมีอาการผิดปกติให้ปรึกษาแพทย์|General learning information, not medical advice. If you feel unwell, see a doctor.";
var HL="❤️ สุขภาพ|❤️ Health";

/* ---------- อุปกรณ์สุขภาพ/ความปลอดภัย 10 ชิ้น ---------- */
I("pm25","health","f s t i m","diy learn ready",2,[350,2500],"เครื่องวัดฝุ่น PM2.5 (เซนเซอร์เลเซอร์)|PM2.5 dust monitor (laser sensor)",
"ดูแนวโน้มฝุ่นในบ้าน โรงเรือน หรือที่ทำงาน แล้วเทียบกับสถานีตรวจทางการ|Shows dust trends at home, in a shed or at work, to compare with official stations",
"เซนเซอร์เลเซอร์ต่อ ESP32 อ่านค่าทาง UART แล้วแสดงบนจอหรือส่งเข้ามือถือ|A laser sensor wired to an ESP32 over UART, shown on a screen or sent to a phone",
[["หลักการวัด|How it measures","สะท้อนแสงเลเซอร์จากอนุภาค|Scatters laser light off particles"],["ความแม่นยำ|Accuracy","เป็นค่าประมาณ อาจเพี้ยนเมื่อความชื้นสูงหรือมีฝุ่นหยาบ ควรเทียบกับสถานีทางการ|An estimate; it can drift in high humidity or coarse dust, so compare with official stations"],["อายุใช้งาน|Lifetime","พัดลมและเลเซอร์สึกหรอ ต้องทำความสะอาดและเปลี่ยนตามอายุ|Fan and laser wear out; clean and replace as they age"],["ไฟเลี้ยง|Supply","5 V ตามรุ่น|5 V on most models"]],
["ใช้ดูแนวโน้ม ไม่ใช่ตัวเลขทางกฎหมาย|Use it for trends, not as a legal measurement","วางกันฝนและห่างแหล่งควัน เช่น ครัวหรือท่อไอเสีย|Keep it rain-proof and away from smoke sources such as kitchens or exhausts","เทียบกับสถานีของกรมควบคุมมลพิษเป็นระยะ|Compare against Pollution Control Department stations now and then"],["esp32","oled","dht"],
["เชื่อตัวเลขเป๊ะทุกหลักแล้วตัดสินใจเรื่องสุขภาพเอง|Trusting every digit and making health decisions from it","วางในห้องครัวหรือใกล้ควันธูป ค่าจึงสูงผิดปกติ|Placing it near cooking or incense smoke, so readings run high"],"PMS5003 PM2.5 sensor",HL);

I("n95","health","f s t i m","ready",1,[30,400],"หน้ากากกรองฝุ่นละเอียด (N95 / KN95 หรือมาตรฐานเทียบเท่า)|Fine-dust mask (N95 / KN95 or equivalent standard)",
"กรองฝุ่นละเอียดได้ดีกว่าหน้ากากผ้าทั่วไป เมื่อสวมให้แนบหน้า|Filters fine dust better than a plain cloth mask when it seals to the face",
"เลือกรุ่นที่ระบุมาตรฐานบนซอง สวมให้ขอบแนบจมูกและคาง|Pick one that states its standard on the pack and seal the edges around nose and chin",
[["มาตรฐาน|Standard","ดูตัวอักษรมาตรฐานบนหน้ากากและซอง|Look for the standard printed on the mask and pack"],["การแนบหน้า|Fit","มีลวดดัดจมูกและสายรัดสองเส้น|Nose wire and two head straps"],["อายุใช้งาน|Reuse","เปลี่ยนเมื่อเปียก สกปรก ชำรุด หรือหายใจลำบาก|Replace when wet, dirty, damaged, or when breathing gets hard"]],
["ขอบไม่แนบหน้า ฝุ่นจะเล็ดลอดเข้าได้|If the edges leak, dust slips in","ผู้มีโรคหัวใจ โรคปอด หรือหญิงตั้งครรภ์ ควรถามแพทย์ก่อนใช้นานๆ|With heart or lung disease, or in pregnancy, ask a doctor before long use","ซื้อจากร้านที่มีรีวิวพร้อมรูปจริง|Buy from shops with reviews that show real photos"],["pm25","firstaid"],
["ใช้หน้ากากอนามัยผ้าบางๆ แล้วคิดว่ากันฝุ่นละเอียดได้|Assuming a thin surgical or cloth mask stops fine dust","ใส่หลวม มีช่องข้างแก้ม|Wearing it loose with gaps at the cheeks"],"หน้ากาก N95",HL);

I("wbgt","health","f s t i m","ready pro",2,[1500,18000],"เครื่องวัดความร้อน WBGT (ดัชนีความเครียดจากความร้อน)|WBGT heat-stress meter",
"วัดความร้อนที่คนงานรู้สึกจริง รวมแดด ความชื้น และลม ใช้ประกอบการพักงานกลางแจ้ง|Measures the heat people actually feel, combining sun, humidity and wind, to help plan rest breaks outdoors",
"ตั้งวัดที่จุดที่คนทำงานจริงและโดนแดดจริง อ่านค่าแล้วเทียบกับเกณฑ์ของหน่วยงานด้านความปลอดภัย|Place it where people actually work and stand in the sun, then compare with your safety authority limits",
[["ดัชนี|Index","WBGT ใช้กับงานกลางแจ้งและในโรงงาน|WBGT for outdoor and factory work"],["ส่วนประกอบ|Parts","ลูกโลกดำ เทอร์โมมิเตอร์เปียกและแห้ง|Black globe plus wet and dry thermometers"],["เกณฑ์|Limits","ให้ใช้เกณฑ์ตามประกาศของกรมสวัสดิการและคุ้มครองแรงงาน|Use the limits in your labour-protection authority notice"]],
["วัดที่จุดทำงานจริง ไม่ใช่ในที่ร่ม|Measure at the real work spot, not in the shade","ถามเจ้าหน้าที่ความปลอดภัยถึงเกณฑ์ที่ใช้กับงานของคุณ|Ask your safety officer which limit applies to your work","จัดน้ำดื่มและที่พักให้พร้อมก่อนวัด|Have water and shade ready before you measure"],["dht","esp32"],
["ดูแค่อุณหภูมิอากาศ ทั้งที่แดดและความชื้นเพิ่มความร้อนมาก|Looking at air temperature only when sun and humidity add much more heat","คิดว่าเครื่องวัดแทนการพักและดื่มน้ำได้|Thinking the meter replaces rest and drinking water"],"WBGT meter เครื่องวัดความร้อน",HL);

I("uvsensor","health","f s t i m","diy learn",1,[80,600],"เซนเซอร์แสง UV (ดัชนี UV คร่าวๆ)|UV sensor (rough UV index)",
"ดูความแรงรังสี UV ตอนทำงานกลางแจ้ง เพื่อเตือนให้ใส่หมวก เสื้อแขนยาว และทาครีมกันแดด|Shows UV strength outdoors as a reminder to wear a hat, long sleeves and sunscreen",
"ต่อเซนเซอร์เข้า ESP32 อ่านค่าอนาล็อกหรือ I2C แล้วแปลงเป็นระดับ|Wire it to an ESP32, read analog or I2C, and map it to levels",
[["สัญญาณ|Signal","อนาล็อกหรือ I2C ตามรุ่น|Analog or I2C by model"],["ความแม่นยำ|Accuracy","เป็นค่าประมาณสำหรับงานเรียนรู้|Approximate, good for learning"],["ไฟเลี้ยง|Supply","3.3 V หรือ 5 V ตามรุ่น|3.3 V or 5 V by model"]],
["ปรับเทียบกับดัชนี UV จากกรมอุตุนิยมวิทยา|Calibrate against the UV index from the Thai Meteorological Department","ใช้ฝาครอบใสกันฝนที่ไม่ดูดซับ UV|Use a rain cover that does not absorb UV"],["esp32","oled"],
["เชื่อว่าไม่มีแดดจ้า = ไม่มี UV ทั้งที่วันมีเมฆก็ยังมี UV ได้|Assuming no harsh sun means no UV; cloudy days still carry UV"],"UV sensor GUVA-S12SD",HL);

I("noise","health","i t s m","ready pro",1,[500,6000],"เครื่องวัดระดับเสียง (Sound level meter)|Sound level meter",
"ตรวจเสียงดังในโรงงาน ห้องเครื่อง หรือโรงสี เพื่อตัดสินใจเรื่องที่อุดหู|Checks noise in factories, pump rooms and mills to decide on hearing protection",
"ถือหรือตั้งวัดที่ระดับหูของผู้ทำงาน อ่านค่าเป็น dB(A)|Hold or mount it at ear height of the worker and read dB(A)",
[["หน่วย|Unit","dB(A)|dB(A)"],["การปรับเทียบ|Calibration","ควรมีตัวปรับเทียบหรือใบรับรอง ถ้าใช้ตามข้อกำหนด|Use a calibrator or certificate if you need it for compliance"],["แอปมือถือ|Phone apps","เหมาะดูคร่าวๆ ไม่ใช่ตัวเลขทางการ|Fine for a rough look, not an official number"]],
["วัดที่ตำแหน่งหูผู้ทำงาน|Measure at the worker ear position","เสียงดังต่อเนื่องหลายชั่วโมงเป็นอันตรายต่อการได้ยินแม้ไม่รู้สึกเจ็บ|Hours of loud noise harm hearing even if it does not hurt"],["firstaid"],
["คิดว่าชินแล้วไม่เป็นไร ทั้งที่การได้ยินเสียหายสะสม|Assuming you get used to it; hearing damage builds up"],"เครื่องวัดเสียง sound level meter",HL);

I("tds","health","f s t i m","ready diy",1,[100,700],"เครื่องวัด TDS น้ำดื่ม|Water TDS meter",
"ดูปริมาณสารละลายรวมในน้ำอย่างรวดเร็ว ใช้เฝ้าดูการเปลี่ยนแปลงของไส้กรอง|Quick look at total dissolved solids, handy for tracking filter condition",
"จุ่มหัววัดในน้ำสะอาดที่เก็บในภาชนะ อ่านค่า ppm|Dip the probe into a clean sample and read ppm",
[["วัดอะไร|What it measures","สารละลายรวมจากความนำไฟฟ้า|Dissolved solids estimated from conductivity"],["วัดไม่ได้|Cannot tell","เชื้อโรค ยาฆ่าแมลง โลหะหนัก หรือความปลอดภัยในการดื่ม|Germs, pesticides, heavy metals, or whether water is safe to drink"],["อุณหภูมิ|Temperature","รุ่นที่ชดเชยอุณหภูมิให้ค่านิ่งกว่า|Temperature-compensated models read more steadily"]],
["ใช้ดูแนวโน้มของไส้กรอง ไม่ใช่ตัดสินว่าดื่มได้|Use it to watch filter trends, not to judge drinkability","ถ้าสงสัยคุณภาพน้ำดื่ม ให้ส่งตรวจห้องปฏิบัติการ|If you doubt drinking-water quality, send a sample to a lab","ล้างหัววัดและเก็บให้แห้ง|Rinse and dry the probe after use"],["phmeter","filter"],
["เห็น TDS ต่ำแล้วสรุปว่าน้ำปลอดภัย|Concluding water is safe because TDS is low"],"เครื่องวัด TDS",HL);

I("oximeter","health","f s t i m","ready",1,[300,3500],"เครื่องวัดออกซิเจนปลายนิ้ว (พร้อมใช้)|Fingertip pulse oximeter (ready-made)",
"ดูค่าออกซิเจนและชีพจรคร่าวๆ ที่บ้าน ใช้เป็นข้อมูลประกอบ ไม่ใช่เครื่องวินิจฉัย|Gives a rough oxygen and pulse reading at home as supporting information, not a diagnosis",
"ใส่ปลายนิ้วขณะนั่งพัก มือนิ่งและอุ่น แล้วรออ่านค่าให้นิ่ง|Clip on at rest with a warm, still hand and wait for a steady reading",
[["ข้อจำกัด|Limits","ผิวคล้ำ มือเย็น เล็บทา หรือการขยับ อาจทำให้ค่าคลาดเคลื่อน|Dark skin, cold hands, nail polish or movement can skew readings"],["ทะเบียน|Registration","ตรวจว่าเป็นเครื่องมือแพทย์ที่ขึ้นทะเบียนกับ อย. ถ้าจะใช้ทางการแพทย์|Check Thai FDA medical-device registration if used for health decisions"],["ประเภท|Type","พร้อมใช้ ไม่ควรประกอบเอง|Ready-made; do not build your own"]],
["ถ้ามีอาการ เช่น เหนื่อย หายใจลำบาก ให้พบแพทย์ แม้ตัวเลขดูปกติ|If you have symptoms such as breathlessness, see a doctor even if the number looks normal","ล้างมือให้อุ่นและนิ่งก่อนวัด|Warm and steady your hand before measuring"],["bpmonitor","firstaid"],
["ยึดตัวเลขอย่างเดียวและไม่สนใจอาการ|Relying on the number and ignoring symptoms","ใช้แทนการตรวจของแพทย์|Using it instead of a medical check"],"เครื่องวัดออกซิเจนปลายนิ้ว",HL);

I("bpmonitor","health","f s t i m","ready",1,[900,4500],"เครื่องวัดความดันโลหิต (พร้อมใช้ ขึ้นทะเบียน)|Blood-pressure monitor (ready-made, registered)",
"บันทึกความดันที่บ้านเพื่อนำไปปรึกษาแพทย์ ไม่ควรประกอบเอง|Logs home blood pressure to discuss with your doctor; do not build your own",
"เลือกขนาดผ้าพันแขนให้พอดี นั่งพัก แล้ววัดตามคู่มือ|Choose a cuff that fits, sit and rest, then measure as the manual says",
[["ขนาดผ้าพันแขน|Cuff size","ต้องพอดีกับต้นแขน|Must fit your upper arm"],["ทะเบียน|Registration","เลือกที่ขึ้นทะเบียนเครื่องมือแพทย์|Choose one registered as a medical device"],["บันทึก|Logging","รุ่นที่เก็บค่าในเครื่องช่วยนำไปให้แพทย์ดู|Models with memory help you show readings to a doctor"]],
["พูดคุยกับแพทย์ว่าควรวัดเมื่อไรและตีความอย่างไร|Ask your doctor when to measure and how to read it","อย่าปรับยาเองจากตัวเลขที่บ้าน|Never change medication on your own from home readings"],["oximeter","firstaid"],
["วัดทันทีหลังเดินหรือกาแฟ ค่าจึงไม่สะท้อนปกติ|Measuring right after a walk or coffee","ปรับยาเองตามตัวเลข|Adjusting medicine yourself from the numbers"],"เครื่องวัดความดัน",HL);

I("gasalarm","health","f s t i m","ready",1,[350,2500],"เครื่องตรวจจับแก๊สรั่ว (LPG / CO)|Gas leak alarm (LPG / CO)",
"เตือนเสียงดังเมื่อมีแก๊สหุงต้มรั่วหรือแก๊สคาร์บอนมอนอกไซด์ ลดความเสี่ยงไฟไหม้และเป็นพิษ|Sounds an alarm for leaking cooking gas or carbon monoxide, lowering fire and poisoning risk",
"ติดตามตำแหน่งที่คู่มือบอก เช่น เหนือหรือใต้ระดับเครื่องใช้ตามชนิดแก๊ส กดปุ่มทดสอบเป็นระยะ|Mount it where the manual says, which depends on the gas, and press the test button regularly",
[["ชนิดแก๊ส|Gas type","แยกรุ่น LPG และ CO ดูชนิดที่ตรวจได้|LPG and CO models differ; check what it detects"],["อายุ|Service life","เซนเซอร์มีอายุ ดูวันหมดอายุในคู่มือ|The sensor ages; see the expiry in the manual"],["เสียง|Alarm","เสียงดังพอได้ยินข้ามห้อง|Loud enough to hear across a room"]],
["เลือกรุ่นที่มีมาตรฐานและคู่มือชัดเจน|Pick a model with clear standards and manual","ทดสอบเป็นประจำและเปลี่ยนตามอายุ|Test regularly and replace by age","ถ้าเตือน ให้เปิดหน้าต่าง ปิดวาล์วแก๊ส อย่าเปิดสวิตช์ไฟ แล้วออกจากบริเวณ|If it alarms, open windows, close the gas valve, avoid switches, and leave the area"],["firstaid","esp32"],
["ปิดเสียงเตือนถาวรเพราะรำคาญ|Silencing it for good because it is annoying","ใช้ตัวทำเองแทนอุปกรณ์ที่ผ่านมาตรฐานเพื่อความปลอดภัยชีวิต|Using a DIY sensor instead of a certified alarm for life safety"],"เครื่องตรวจจับแก๊สรั่ว",HL);

I("firstaid","health","f s t i m","ready",1,[250,2500],"ชุดปฐมพยาบาล|First-aid kit",
"เตรียมไว้ที่บ้าน ไร่ โรงงาน และรถ สำหรับบาดแผลเล็กน้อยและรอความช่วยเหลือ|Keep one at home, on the farm, in the plant and in the car for minor injuries while waiting for help",
"เก็บที่เห็นง่าย ตรวจวันหมดอายุทุกไม่กี่เดือน และเรียนปฐมพยาบาลเบื้องต้น|Store it where it is easy to see, check expiry dates every few months, and take a basic first-aid course",
[["ของที่ควรมี|Contents","ผ้าก๊อซ พลาสเตอร์ น้ำยาล้างแผล ผ้าพันแผล|Gauze, plasters, wound wash, bandages"],["วันหมดอายุ|Expiry","ตรวจและเปลี่ยนของหมดอายุ|Check and replace expired items"],["เบอร์ฉุกเฉิน|Emergency","เบอร์ฉุกเฉินการแพทย์ 1669|Thai emergency medical line 1669"]],
["ติดเบอร์ฉุกเฉินไว้ในกล่อง|Tape emergency numbers inside the lid","เรียนปฐมพยาบาลและ CPR จากหน่วยงานที่เชื่อถือได้|Learn first aid and CPR from a reputable provider"],["gasalarm","noise"],
["ซื้อแล้วไม่เคยเปิดดูว่าของหมดอายุ|Never checking for expired items after buying"],"ชุดปฐมพยาบาล",HL);

/* ---------- อุปกรณ์อุตสาหกรรมเพิ่ม ---------- */
I("plccab","iot","i t s m","pro ready",3,[4500,60000],"ตู้ควบคุมไฟฟ้า PLC / RTU|Control cabinet (PLC / RTU)",
"รวมตัวควบคุม ฟิวส์ เทอร์มินัล และการสื่อสารไว้ในตู้เดียว ต่อเซนเซอร์และมอเตอร์หลายจุด|Puts the controller, fuses, terminals and comms in one cabinet for many sensors and motors",
"ตู้รับสัญญาณจากเซนเซอร์ผ่าน RS485 หรือ 4–20 mA แล้วสั่งอินเวอร์เตอร์และรีเลย์|The cabinet takes sensor signals over RS485 or 4–20 mA and commands inverters and relays",
[["ตัวควบคุม|Controller","PLC หรือ RTU ตามงาน|PLC or RTU for the job"],["การสื่อสาร|Comms","RS485 Modbus RTU, Ethernet หรือ 4G ตามรุ่น|RS485 Modbus RTU, Ethernet or 4G by model"],["ความปลอดภัย|Safety","ต้องออกแบบและติดตั้งโดยช่างไฟที่มีคุณสมบัติ|Design and install by a qualified electrician"],["ระดับกันน้ำ|Enclosure","เลือกระดับ IP ให้เหมาะกับหน้างาน|Choose an IP rating for the site"]],
["กำหนดจุดต่อทั้งหมดบนกระดาษก่อนสั่งตู้|Write down every connection point before ordering","เผื่อช่องสำรองสำหรับขยาย|Leave spare capacity to expand","ติดสายดินและป้ายชื่อสายทุกเส้น|Ground the cabinet and label every wire"],["rs485","psu","fusebox"],
["ต่อไฟโดยไม่มีช่างไฟตรวจ|Wiring mains power without an electrician check","ไม่เผื่อที่สำหรับอุปกรณ์เพิ่ม|Leaving no room for growth"],"ตู้ควบคุม PLC RTU",null);

I("vfd","iot","i f t m","pro ready",3,[2500,25000],"อินเวอร์เตอร์ควบคุมมอเตอร์ (VFD)|Motor drive (VFD)",
"ปรับความเร็วปั๊มหรือพัดลมเพื่อประหยัดไฟและลดแรงกระชากตอนเริ่มเดิน|Adjusts pump or fan speed to save power and soften starting surges",
"รับคำสั่งจากตู้ควบคุมผ่านสัญญาณอนาล็อกหรือ Modbus แล้วจ่ายไฟให้มอเตอร์|Takes commands from the cabinet by analog signal or Modbus and feeds the motor",
[["กำลัง|Rating","เลือกให้เกินกำลังมอเตอร์ตามคู่มือ|Size above the motor rating as the manual says"],["ควบคุม|Control","อนาล็อก หรือ Modbus RTU|Analog or Modbus RTU"],["ความปลอดภัย|Safety","ต้องมีเบรกเกอร์และสายดินตามช่างไฟ|Breaker and ground as your electrician specifies"]],
["ตั้งค่าพารามิเตอร์ตามป้ายมอเตอร์|Set parameters from the motor nameplate","ระวังความร้อนสะสม ต้องมีระบายอากาศ|Mind heat build-up; provide ventilation"],["plccab","pumpac"],
["ตั้งค่ากระแสมอเตอร์ผิด ทำให้มอเตอร์ไหม้|Wrong motor current setting can burn the motor"],"VFD อินเวอร์เตอร์ควบคุมมอเตอร์",null);

I("kwhmeter","sense","i f t m","pro ready",2,[600,9000],"มิเตอร์วัดพลังงานไฟฟ้า (RS485)|Energy meter (RS485)",
"อ่านโวลต์ แอมป์ กิโลวัตต์ชั่วโมง ผ่าน Modbus เพื่อดูว่าเครื่องไหนใช้ไฟมาก|Reads volts, amps and kWh over Modbus to see which machine uses the most power",
"ต่อ CT หรือวัดตรง แล้วต่อ RS485 เข้าเกตเวย์|Use CTs or direct measurement and connect RS485 to the gateway",
[["สื่อสาร|Comms","RS485 Modbus RTU|RS485 Modbus RTU"],["วัด|Measures","แรงดัน กระแส กำลัง พลังงาน|Voltage, current, power, energy"],["การติดตั้ง|Install","งานไฟฟ้ากำลังให้ช่างไฟทำ|Mains work by an electrician"]],
["ตั้งที่อยู่ Modbus ไม่ให้ซ้ำกัน|Give each Modbus address a unique value","อ่านรีจิสเตอร์จากคู่มือของรุ่นนั้น|Read the register map of your exact model"],["clamp","usb485"],
["ตั้งที่อยู่ซ้ำ ทำให้ข้อมูลตีกัน|Duplicate addresses corrupt the data"],"มิเตอร์ไฟฟ้า RS485 Modbus",null);

I("pumpac","farm","i f t m","pro ready",2,[3500,30000],"ปั๊มน้ำไฟ AC สามเฟส/เฟสเดียว|AC water pump (single or three phase)",
"ปั๊มสำหรับสถานีสูบน้ำที่ต้องการน้ำมาก ต่อกับอินเวอร์เตอร์เพื่อควบคุมความเร็ว|Pump for stations that need plenty of water, run from a drive for speed control",
"เลือกจากกราฟปั๊มตาม head และอัตราไหล แล้วให้ช่างไฟต่อสายและป้องกัน|Choose from the pump curve by head and flow, and have an electrician wire and protect it",
[["กำลัง|Power","ตามขนาดมอเตอร์|By motor rating"],["กราฟปั๊ม|Curve","ดู head และอัตราไหลที่ต้องการ|Read the head and flow you need"],["ป้องกัน|Protection","โอเวอร์โหลดและป้องกันแห้ง|Overload and dry-run protection"]],
["ตรวจทิศหมุนก่อนเดินจริง|Check rotation before real running","ใส่ตัวป้องกันปั๊มเดินตอนไม่มีน้ำ|Fit protection against dry running"],["vfd","pressure"],
["เลือกปั๊มจากแรงม้าอย่างเดียว ไม่ดู head|Choosing by horsepower only, ignoring head"],"ปั๊มน้ำ AC",null);

/* ---------- โปรเจกต์ ---------- */
var PJ=window.PICK_PROJECTS;
PJ.push(
{id:"scadabus",i:"🏭",n:"ตู้ Modbus/SCADA ต่อหลายจุดบนสายเดียว|Modbus / SCADA cabinet with many points on one cable",a:["i","t","s"],g:["industry","monitor"],lv:3,time:"2–4 วัน|2–4 days",
 flow:[["🍓","เกตเวย์|Gateway"],["🔌","USB-RS485|USB-RS485"],["📡","เซนเซอร์หลายตัว|Several sensors"]],
 why:"ต่ออุปกรณ์ RS485 หลายตัวบนสายเดียว (daisy-chain) ให้เกตเวย์ดึงค่าทั้งหมดขึ้นแดชบอร์ดหรือ SCADA|Chain several RS485 devices on one cable so one gateway pulls every value into a dashboard or SCADA.",
 steps:["ทำตารางอุปกรณ์ ที่อยู่ Modbus อัตราบอด และรีจิสเตอร์|List each device with its Modbus address, baud rate and registers","ต่อสาย A-B แบบ daisy-chain ใช้สายคู่บิดเกลียว|Wire A-B in a daisy chain with twisted-pair cable","ใส่ตัวต้านทานปลายสาย (termination) ที่ปลายทั้งสองข้างตามคู่มือ|Fit termination at both ends of the bus as the manuals say","ตั้งที่อยู่ไม่ให้ซ้ำ แล้วทดสอบอ่านทีละตัว|Set unique addresses and test reads one by one","ให้เกตเวย์เก็บค่าและส่งเข้าแดชบอร์ด|Have the gateway log values and feed the dashboard"],
 items:["rpi","usb485","rs485","radarlevel","kwhmeter","npk","psu"],opt:["plccab","enclosure"],
 mk:["ที่อยู่ Modbus ซ้ำกัน|Duplicate Modbus addresses","ไม่ใส่ termination หรือต่อแบบแยกสายดาว สัญญาณเพี้ยน|No termination or star wiring distorts the signal","สายไฟแรงสูงเดินใกล้สาย RS485|Running mains cable next to RS485"],
 res:"อ่านค่าหลายจุดบนสายเดียว เห็นระดับน้ำ พลังงาน และดินบนแดชบอร์ดเดียว|Many readings on one cable: level, energy and soil in a single dashboard.",demo:["../","ปรึกษา CoreDash เรื่องระบบ Modbus/SCADA|Talk to CoreDash about Modbus / SCADA"]},
{id:"pumpstation",i:"🚰",n:"สถานีสูบน้ำอัตโนมัติ (PLC + VFD + เซนเซอร์)|Automatic pump station (PLC + VFD + sensors)",a:["i","t","f"],g:["industry","water","monitor"],lv:3,time:"1–2 สัปดาห์|1–2 weeks",
 flow:[["📦","ตู้ควบคุม|Cabinet"],["⚙️","VFD|VFD"],["🚰","ปั๊ม|Pump"],["🛢️","ถัง|Tank"]],
 why:"ตู้ควบคุมอ่านระดับน้ำ ความดัน และอัตราไหล แล้วสั่ง VFD ปรับความเร็วปั๊มให้น้ำพอดีและประหยัดไฟ|The cabinet reads level, pressure and flow, then commands the VFD to set pump speed for steady supply and lower power use.",
 steps:["กำหนดอัตราไหลและ head ที่ต้องการ แล้วเลือกปั๊มและ VFD|Define flow and head, then choose pump and VFD","ออกแบบตู้และผังไฟ ให้ช่างไฟตรวจ|Design the cabinet and wiring diagram and have an electrician review it","ต่อเซนเซอร์ระดับ ความดัน และอัตราไหลเข้าตู้|Wire level, pressure and flow sensors to the cabinet","ตั้งตรรกะ เริ่ม หยุด และป้องกันปั๊มแห้ง|Set start, stop and dry-run logic","ทดสอบเดินจริง บันทึกค่า และตั้งการแจ้งเตือน|Commission, log values and set alerts"],
 items:["plccab","vfd","pumpac","radarlevel","pressure","flowm","tank","fusebox"],opt:["lte","rpi"],
 mk:["ไม่ใส่ป้องกันปั๊มเดินแห้ง|No dry-run protection","ตั้งกระแสมอเตอร์ใน VFD ผิด|Wrong motor current in the VFD","เซนเซอร์ระดับติดใกล้ผนังถัง|Level sensor too close to the tank wall"],
 res:"ปั๊มปรับความเร็วเองตามระดับน้ำและความดัน ดูสถานะและเตือนเมื่อผิดปกติ|The pump adjusts itself to level and pressure, with status and alerts when something is wrong.",demo:["../","ปรึกษา CoreDash ออกแบบสถานีสูบน้ำ|Talk to CoreDash about a pump station"]},
{id:"energymon",i:"⚡",n:"ติดตามการใช้ไฟรายเครื่องในโรงงาน|Machine-level power monitoring for a plant",a:["i","t","s"],g:["industry","monitor"],lv:3,time:"2–3 วัน|2–3 days",
 flow:[["🔧","CT|CT clamps"],["📊","มิเตอร์|Meter"],["🍓","เกตเวย์|Gateway"],["☁️","คลาวด์|Cloud"]],
 why:"ดูว่าเครื่องไหนกินไฟเท่าไรแบบเกือบเรียลไทม์ เพื่อหาจุดสิ้นเปลืองและวางแผนลดค่าไฟ|See which machines draw how much power in near real time to find waste and plan savings.",
 steps:["เลือกจุดวัดและให้ช่างไฟติด CT ในตู้|Choose measurement points and have an electrician fit CTs in the cabinet","ต่อมิเตอร์พลังงานเข้า RS485|Connect the energy meter to RS485","ตั้งเกตเวย์ให้อ่าน Modbus ทุกไม่กี่วินาที|Have the gateway read Modbus every few seconds","ส่งค่าไปแดชบอร์ดและทำรายงานรายวัน|Send values to a dashboard with a daily report"],
 items:["clamp","kwhmeter","usb485","rpi","psu"],opt:["lte","plccab"],
 mk:["ใส่ CT ผิดทิศทางทำให้ค่ากำลังผิด|CT fitted in the wrong direction gives wrong power","ให้คนไม่ใช่ช่างไฟแตะตู้ที่มีไฟ|Non-electricians touching a live cabinet"],
 res:"เห็นการใช้ไฟรายเครื่องและรายชั่วโมง แยกส่วนที่ควรลดได้|Hourly, per-machine power use that shows where to cut.",demo:["../","ปรึกษา CoreDash เรื่องมิเตอร์พลังงาน|Talk to CoreDash about energy metering"]},
{id:"remote4g",i:"📡",n:"สถานีตรวจวัดระยะไกลแบบโซลาร์ + 4G|Remote solar + 4G monitoring station",a:["i","f","t"],g:["industry","comm","monitor","power"],lv:3,time:"3–5 วัน|3–5 days",
 flow:[["☀️","โซลาร์|Solar"],["🔋","แบต|Battery"],["📟","RTU|RTU"],["📡","4G|4G"]],
 why:"ตรวจระดับน้ำหรือค่าต่างๆ ในที่ไม่มีไฟฟ้าและอินเทอร์เน็ต ใช้โซลาร์ขับ และส่งข้อมูลผ่านสัญญาณมือถือ|Monitor level or other values where there is no grid or internet, powered by solar and sending data over the mobile network.",
 steps:["คำนวณพลังงานที่ใช้ต่อวัน แล้วเลือกแผงและแบต|Work out daily energy use and size panel and battery","ต่อแผง → MPPT → แบต → RTU ผ่านฟิวส์|Wire panel → MPPT → battery → RTU through fuses","ต่อเซนเซอร์เรดาร์ระดับน้ำเข้า RTU|Connect the radar level sensor to the RTU","ตั้งให้ RTU หลับระหว่างวัดเพื่อประหยัดไฟ|Let the RTU sleep between readings to save power","ทดสอบสัญญาณ 4G และการแจ้งเตือน|Test 4G signal and alerts"],
 items:["panel","mppt","lifepo4","esp32","radarlevel","lte","fusebox","enclosure"],opt:["lora","jkbms"],
 mk:["ไม่ตรวจสัญญาณ 4G ก่อนติดตั้ง|Not checking 4G signal before installing","แบตเล็กไป หมดช่วงฝนตกต่อเนื่อง|Battery too small for a long rainy spell"],
 res:"ได้ข้อมูลระดับน้ำจากที่ไกล โดยไม่ต้องลากสายไฟ|Remote level data with no power line.",demo:["../","ปรึกษา CoreDash เรื่องสถานีระยะไกล|Talk to CoreDash about remote stations"]},
/* สุขภาพ */
{id:"airmon",i:"💨",n:"สถานีวัดฝุ่น PM2.5 และคุณภาพอากาศในบ้าน/โรงเรียน|PM2.5 and air-quality station for home or school",a:["s","t","f","m"],g:["health","monitor","learn"],lv:2,time:"ครึ่งวัน|Half a day",
 flow:[["💨","PM2.5|PM2.5"],["📟","ESP32|ESP32"],["📱","มือถือ|Phone"]],
 why:"ดูแนวโน้มฝุ่นและ CO₂ ในห้อง เพื่อรู้ว่าเมื่อไรควรปิดหน้าต่าง เปิดเครื่องกรองอากาศ หรือสวมหน้ากาก|See dust and CO₂ trends indoors to know when to close windows, run an air purifier or wear a mask.",
 steps:["ต่อเซนเซอร์ PM2.5, CO₂ และอุณหภูมิ/ความชื้นเข้า ESP32|Wire the PM2.5, CO₂ and temperature / humidity sensors to an ESP32","แสดงค่าบนจอ OLED และส่งเข้ามือถือ|Show values on an OLED and send them to a phone","วางกันฝน ห่างควันครัว และห่างแหล่งลมแรง|Place it rain-proof and away from cooking smoke and strong drafts","เทียบกับสถานีทางการใน Air4Thai เป็นระยะ|Compare against official stations on Air4Thai now and then","ทำตารางว่าค่าระดับไหนจะทำอะไร โดยยึดคำแนะนำของหน่วยงานสาธารณสุข|Write a simple action list based on public-health advice"],
 items:["pm25","co2sensor","dht","esp32","oled","n95"],opt:["enclosure","psu"],
 mk:["เชื่อว่าเซนเซอร์ราคาถูกเท่ากับสถานีทางการ|Assuming a cheap sensor equals an official station","วางใกล้ควันครัว|Placing it near cooking smoke"],
 res:"เห็นแนวโน้มฝุ่นในห้องและตัดสินใจปิดหน้าต่างหรือสวมหน้ากากได้ดีขึ้น|A clearer view of indoor dust so you can decide when to close windows or wear a mask.",demo:null},
{id:"heatwatch",i:"🌡️",n:"เตือนความร้อนสำหรับคนทำงานกลางแจ้ง|Heat alert for outdoor workers",a:["f","i","t","s"],g:["health","monitor"],lv:2,time:"ครึ่งวัน|Half a day",
 flow:[["🌡️","วัดความร้อน|Heat sensor"],["📟","ESP32|ESP32"],["🚨","เตือน|Alert"]],
 why:"ช่วยเตือนให้พักและดื่มน้ำ เมื่อความร้อนในพื้นที่ทำงานสูง ใช้ประกอบการตัดสินใจ ไม่ใช่เครื่องวินิจฉัย|Reminds people to rest and drink when work-area heat is high. It supports decisions; it is not a diagnostic tool.",
 steps:["วางเซนเซอร์ในจุดทำงานจริงที่โดนแดด|Place the sensor at the real sunny work spot","ปรึกษาเจ้าหน้าที่ความปลอดภัยเรื่องเกณฑ์และตารางพัก|Ask your safety officer about limits and rest schedules","ตั้งให้ ESP32 เตือนด้วยเสียงและส่งข้อความเข้ามือถือ|Have the ESP32 sound an alarm and message a phone","เตรียมน้ำดื่ม ที่ร่ม และฝึกสังเกตอาการ|Prepare water, shade and learn the warning signs","ถ้ามีอาการรุนแรง ให้ขอความช่วยเหลือทางการแพทย์ทันที|Seek medical help at once for severe symptoms"],
 items:["wbgt","dht","esp32","relay","firstaid"],opt:["lte","meshnode"],
 mk:["คิดว่าเครื่องเตือนแทนการพักได้|Thinking the alarm replaces rest","วางเซนเซอร์ในที่ร่ม ค่าจึงต่ำเกินจริง|Putting the sensor in shade so it reads low"],
 res:"มีสัญญาณเตือนให้พักและดื่มน้ำ และมีข้อมูลประกอบการวางตารางงาน|A cue to rest and drink, plus data to help plan work shifts.",demo:null},
{id:"safework",i:"🛡️",n:"ตู้เฝ้าระวังความปลอดภัยโรงงาน (เสียง แก๊ส ความร้อน)|Plant safety monitoring cabinet (noise, gas, heat)",a:["i","t"],g:["health","industry","monitor"],lv:3,time:"1 สัปดาห์|1 week",
 flow:[["🔊","เสียง|Noise"],["📦","ตู้|Cabinet"],["🚨","เตือน|Alert"]],
 why:"รวมสัญญาณเสียง แก๊ส และความร้อนจากหลายจุดมาที่ตู้เดียว ส่งไปแดชบอร์ดและแจ้งเตือน ใช้เสริม ไม่ใช้แทนระบบความปลอดภัยที่กฎหมายกำหนด|Bring noise, gas and heat signals from many points into one cabinet, a dashboard and alerts. It adds to, and never replaces, legally required safety systems.",
 steps:["ทำรายการจุดเสี่ยงร่วมกับเจ้าหน้าที่ความปลอดภัย|List risk points with your safety officer","เลือกเซนเซอร์ที่ผ่านมาตรฐานสำหรับแก๊สที่เป็นอันตราย|Use certified sensors for hazardous gas","ต่อสัญญาณเข้าตู้ควบคุมและตั้งการแจ้งเตือน|Wire signals to the cabinet and set alerts","ส่งข้อมูลเข้าเกตเวย์และแดชบอร์ด|Send data to a gateway and dashboard","ทดสอบการเตือนเป็นประจำและบันทึกผล|Test alerts regularly and keep records"],
 items:["noise","gasalarm","wbgt","plccab","rpi","firstaid"],opt:["rs485","lte"],
 mk:["ใช้ระบบทำเองแทนอุปกรณ์ตรวจจับที่ผ่านมาตรฐาน|Using a DIY system in place of certified detectors","ไม่ทดสอบการเตือนเป็นประจำ|Never testing the alerts"],
 res:"เห็นภาพรวมความเสี่ยงของโรงงานในที่เดียว|One view of plant-wide risk signals.",demo:["../","ปรึกษา CoreDash เรื่องตู้เฝ้าระวัง|Talk to CoreDash about a monitoring cabinet"]},
{id:"cleanwater",i:"🚰",n:"ชุดตรวจติดตามคุณภาพน้ำใช้ในบ้าน/ไร่|Home and farm water quality monitor",a:["f","s","t","m"],g:["health","monitor","learn"],lv:2,time:"ครึ่งวัน|Half a day",
 flow:[["🚰","กรอง|Filter"],["🧂","TDS|TDS"],["📟","ESP32|ESP32"]],
 why:"ดูแนวโน้มค่า TDS และ pH หลังไส้กรอง เพื่อรู้ว่าควรเปลี่ยนไส้กรองเมื่อไร ไม่ได้ยืนยันว่าดื่มได้|Track TDS and pH trends after a filter to know when to change it. It does not confirm water is safe to drink.",
 steps:["ต่อหัววัด TDS และ pH เข้า ESP32 (แยกกราวด์ตามคู่มือ)|Wire TDS and pH probes to the ESP32 (isolate as the manual says)","ปรับเทียบ pH ด้วยน้ำบัฟเฟอร์|Calibrate pH with buffer solutions","บันทึกค่าก่อนและหลังไส้กรอง|Log values before and after the filter","ถ้าจะดื่ม ให้ส่งตรวจที่ห้องปฏิบัติการ|If it is for drinking, send samples to a lab"],
 items:["tank","filter","tds","phmeter","esp32","oled"],opt:["ecmeter"],
 mk:["คิดว่า TDS ต่ำ = ดื่มได้|Thinking low TDS means drinkable","ไม่ปรับเทียบ pH|Skipping pH calibration"],
 res:"เห็นแนวโน้มคุณภาพน้ำและเวลาเปลี่ยนไส้กรอง|A trend view of water and filter change timing.",demo:null}
);

/* ---------- สเปกแผนภาพ 3 มิติของโปรเจกต์ใหม่ (picks2.js อ่านจาก window.PICK_FL) ---------- */
function N(id,l,cat,item,c,r){return {id:id,l:l,cat:cat,item:item?id:null,c:c,r:r}}
window.PICK_FL={
scadabus:{grid:1,nodes:[N("x_chart","SCADA / แดชบอร์ด|SCADA / dashboard","iot",0,0,0),N("rpi","เกตเวย์|Gateway","dev",1,0,1),N("usb485","USB-RS485|USB-RS485","dev",1,1,1),N("radarlevel","วัดระดับ|Level","sense",1,2,1),N("kwhmeter","มิเตอร์ไฟ|Energy meter","sense",1,3,1),N("npk","เซนเซอร์ดิน|Soil sensor","sense",1,4,1)],links:[[1,0,"data"],[1,2,"data"],[2,3,"data"],[3,4,"data"],[4,5,"data"]]},
pumpstation:{grid:1,nodes:[N("plccab","ตู้ควบคุม|Cabinet","iot",1,1,1),N("vfd","VFD|VFD","iot",1,2,1),N("pumpac","ปั๊ม|Pump","water",1,3,1),N("tank","ถัง|Tank","water",1,3,0),N("radarlevel","ระดับน้ำ|Level","sense",1,2,0),N("pressure","ความดัน|Pressure","sense",1,0,0),N("flowm","อัตราไหล|Flow","sense",1,0,2),N("x_chart","แดชบอร์ด|Dashboard","iot",0,1,2)],links:[[4,0,"data"],[5,0,"data"],[6,0,"data"],[0,1,"data"],[1,2,"power"],[2,3,"water"],[0,7,"data"]]},
energymon:{grid:1,nodes:[N("clamp","CT เฟส L1|CT phase L1","sense",1,0,0),N("clamp","CT เฟส L2|CT phase L2","sense",1,0,1),N("clamp","CT เฟส L3|CT phase L3","sense",1,0,2),N("kwhmeter","มิเตอร์พลังงาน|Energy meter","sense",1,1,1),N("usb485","USB-RS485|USB-RS485","dev",1,2,1),N("rpi","เกตเวย์|Gateway","dev",1,3,1),N("x_cloud","คลาวด์|Cloud","iot",0,4,1)],links:[[0,3,"data"],[1,3,"data"],[2,3,"data"],[3,4,"data"],[4,5,"data"],[5,6,"data"]]},
remote4g:{grid:1,nodes:[N("panel","แผงโซลาร์|Solar panel","solar",1,0,0),N("mppt","MPPT|MPPT","solar",1,1,0),N("lifepo4","แบตเตอรี่|Battery","solar",1,2,0),N("esp32","RTU (ESP32)|RTU (ESP32)","iot",1,2,1),N("radarlevel","วัดระดับ|Level","sense",1,1,1),N("lte","โมเด็ม 4G|4G modem","iot",1,3,1),N("x_cloud","คลาวด์|Cloud","iot",0,4,1)],links:[[0,1,"power"],[1,2,"power"],[2,3,"power"],[4,3,"data"],[3,5,"data"],[5,6,"radio"]]},
airmon:{grid:1,nodes:[N("pm25","PM2.5|PM2.5","health",1,0,0),N("co2sensor","CO₂|CO₂","sense",1,0,1),N("dht","อุณหภูมิ/ชื้น|Temp / humidity","sense",1,0,2),N("esp32","ESP32|ESP32","iot",1,1,1),N("oled","จอ OLED|OLED","iot",1,2,0),N("x_wifi","Wi-Fi|Wi-Fi","iot",0,2,1),N("x_phone","มือถือ|Phone","iot",0,3,1)],links:[[0,3,"data"],[1,3,"data"],[2,3,"data"],[3,4,"data"],[3,5,"data"],[5,6,"radio"]]},
heatwatch:{grid:1,nodes:[N("wbgt","WBGT|WBGT","health",1,0,0),N("dht","อุณหภูมิ/ชื้น|Temp / humidity","sense",1,0,1),N("esp32","ESP32|ESP32","iot",1,1,0),N("x_alarm","สัญญาณเตือน|Alarm","health",0,2,0),N("x_phone","มือถือ|Phone","iot",0,2,1)],links:[[0,2,"data"],[1,2,"data"],[2,3,"data"],[2,4,"radio"]]},
safework:{grid:1,nodes:[N("noise","เสียง|Noise","health",1,0,0),N("gasalarm","แก๊ส|Gas","health",1,0,1),N("wbgt","ความร้อน|Heat","health",1,0,2),N("plccab","ตู้ควบคุม|Cabinet","iot",1,1,1),N("x_alarm","สัญญาณเตือน|Alarm","health",0,1,0),N("rpi","เกตเวย์|Gateway","dev",1,2,1),N("x_chart","แดชบอร์ด|Dashboard","iot",0,3,1)],links:[[0,3,"data"],[1,3,"data"],[2,3,"data"],[3,4,"data"],[3,5,"data"],[5,6,"data"]]},
cleanwater:{nodes:[N("tank","ถังน้ำ|Water tank","water",1),N("filter","ไส้กรอง|Filter","water",1),N("tds","TDS|TDS","health",1),N("esp32","ESP32|ESP32","iot",1),N("oled","จอ OLED|OLED","iot",1)],links:[[0,1,"water"],[1,2,"water"],[2,3,"data"],[3,4,"data"]]}
};

/* ---------- ตัวช่วยเลือก: เพิ่มเป้าหมายสุขภาพ ---------- */
window.PICK_FIND.q1.push(["❤️","สุขภาพและความปลอดภัยของคน|Health and safety of people","health"]);

/* ---------- ศูนย์รวมสุขภาพ ---------- */
window.PICK_HEALTH={
disc:"ข้อมูลในส่วนนี้เพื่อการเรียนรู้และการเฝ้าระวังทั่วไป ไม่ใช่คำแนะนำทางการแพทย์ และอุปกรณ์ที่แนะนำไม่ใช่เครื่องวินิจฉัยโรค หากมีอาการ เช่น แน่นหน้าอก หายใจลำบาก หน้ามืด หรือวิงเวียนมากจากความร้อน ให้ขอความช่วยเหลือทางการแพทย์ทันที (เบอร์ฉุกเฉินการแพทย์ 1669)|This section is for learning and general monitoring. It is not medical advice, and the devices shown are not diagnostic. If you have symptoms such as chest tightness, trouble breathing, fainting or severe dizziness from heat, get medical help right away (Thai emergency medical line 1669).",
cards:[
{i:"💨",n:"ฝุ่น PM2.5 ในอากาศ|PM2.5 in the air",
 why:"ฤดูฝุ่นปี 2569–2570 กรมควบคุมมลพิษและกรมป้องกันและบรรเทาสาธารณภัยวางแผนเชิงรุก หน่วยงานสาธารณสุขแนะนำให้สวมหน้ากากที่กรองฝุ่น PM2.5 เลี่ยงกิจกรรมกลางแจ้งเมื่อฝุ่นสูง และงดเผาในที่โล่ง|For the 2026–2027 dust season the Pollution Control Department and the Disaster Prevention department run a proactive plan. Public-health advice is to wear a mask that filters PM2.5, limit outdoor activity when dust is high, and avoid open burning.",
 items:["pm25","n95","co2sensor"],p:"airmon",gd:"pm25honest",
 src:[["https://prd.go.th/main/article/4309bb39-6d00-43af-bc84-731cc28f6c39","PRD"],["https://www.thansettakij.com/general-news/675726","Thansettakij"]]},
{i:"🌡️",n:"ความร้อนกับคนทำงานกลางแจ้ง|Heat and outdoor workers",
 why:"งานวิจัยในไทยพบว่าคนทำงานเกษตรและโรงงานเสี่ยงความเครียดจากความร้อน และสถานที่ทำงานที่ทำตามมาตรฐานความร้อนพบอาการจากความร้อนน้อยกว่าอย่างชัดเจน การวัด WBGT ช่วยวางตารางพักได้|Thai studies find farm and factory workers at risk of heat stress, and workplaces that follow the heat standard report clearly fewer heat symptoms. Measuring WBGT helps plan rest breaks.",
 items:["wbgt","dht","firstaid"],p:"heatwatch",gd:"heatwork",
 src:[["https://pmc.ncbi.nlm.nih.gov/articles/PMC3001853","PMC"],["https://doaj.org/article/f89bd391e4c64ebd957c5e408cc70fb0","Safety and Health at Work"]]},
{i:"🚰",n:"น้ำดื่มน้ำใช้|Drinking and household water",
 why:"TDS และ pH ช่วยดูแนวโน้มของระบบกรอง แต่บอกไม่ได้ว่าน้ำปลอดเชื้อหรือปลอดสารพิษ ถ้าจะดื่ม ให้ตรวจที่ห้องปฏิบัติการที่เชื่อถือได้|TDS and pH help you watch a filter, but they cannot tell whether water is free of germs or toxins. If it is for drinking, use a reputable lab.",
 items:["tds","phmeter","filter"],p:"cleanwater",gd:"cleanwater",src:[]},
{i:"🛡️",n:"ความปลอดภัยในที่ทำงาน|Workplace safety",
 why:"เสียงดัง แก๊สรั่ว และความร้อน เป็นความเสี่ยงที่เฝ้าระวังด้วยเซนเซอร์ได้ แต่ต้องใช้ควบคู่กับอุปกรณ์ที่ผ่านมาตรฐานและขั้นตอนความปลอดภัยของโรงงาน|Noise, gas leaks and heat can be watched with sensors, but always alongside certified detectors and your plant safety procedures.",
 items:["noise","gasalarm","firstaid","plccab"],p:"safework",gd:"homehealth",src:[]},
{i:"🏠",n:"เครื่องมือสุขภาพที่บ้าน|Home health devices",
 why:"เครื่องวัดออกซิเจนและความดันช่วยบันทึกข้อมูลเพื่อนำไปปรึกษาแพทย์ แต่มีข้อจำกัด เช่น ผิวคล้ำหรือมือเย็นอาจทำให้ค่าเพี้ยน และไม่ควรใช้แทนการตรวจโดยแพทย์|Oxygen and blood-pressure monitors help log data to discuss with a doctor, but have limits, for example dark skin or cold hands can skew readings, and they never replace a medical exam.",
 items:["oximeter","bpmonitor","firstaid"],p:null,gd:"homehealth",
 src:[["https://www.fda.gov/news-events/fda-brief/fda-brief-fda-warns-about-limitations-and-accuracy-pulse-oximeters","FDA"]]}
]};

/* ---------- เทรนด์ ---------- */
window.PICK_TRENDS.push(
{i:"💨",n:"ฤดูฝุ่น PM2.5 ทำให้เครื่องวัดฝุ่นและหน้ากากกลับมาฮิต|The dust season brings PM2.5 monitors and masks back",
 d:"หน่วยงานรัฐเตรียมแผนรับมือฝุ่นปี 2569–2570 ล่วงหน้า และมีการแจ้งเตือนฝุ่นผ่านช่องทางต่างๆ ผู้ใช้จึงสนใจเครื่องวัดฝุ่นราคาประหยัดและหน้ากากกรองฝุ่น โดยควรเข้าใจว่าเซนเซอร์ราคาถูกเป็นค่าประมาณ|Authorities prepared the 2026–2027 dust plan early and issue alerts through several channels, so interest in low-cost dust monitors and filter masks has grown. Low-cost sensors give estimates.",
 items:["pm25","n95","co2sensor"],p:"airmon",src:[["https://www.thansettakij.com/general-news/675726","Thansettakij"],["https://www.bangkokbiznews.com/sustainability/environment/1216509","Bangkok Biz News"]]},
{i:"🌡️",n:"ความร้อนจัดกับแรงงานกลางแจ้ง ทำให้เครื่องวัด WBGT ถูกพูดถึง|Extreme heat puts WBGT meters in focus",
 d:"งานวิจัยในไทยชี้ว่าอุณหภูมิสูงสุดเพิ่มขึ้นในช่วง 2544–2559 และคนทำงานกลางแจ้งเสี่ยงความเครียดจากความร้อน จึงมีความสนใจเครื่องวัดและระบบเตือน|Thai research shows maximum temperatures rose from 2001 to 2016 and outdoor workers face heat stress, so interest in meters and alert systems is growing.",
 items:["wbgt","dht","firstaid"],p:"heatwatch",src:[["https://doaj.org/article/f89bd391e4c64ebd957c5e408cc70fb0","Safety and Health at Work"],["https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12018072/","Annals of Work Exposures and Health"]]}
);

/* ---------- คู่มือ ---------- */
window.PICK_GUIDES.push(
{id:"pm25honest",i:"💨",n:"วัดฝุ่น PM2.5 ให้ตรงและใช้ให้ถูก|Measuring PM2.5 honestly and using it well",items:["pm25","n95","co2sensor"],
 b:["เซนเซอร์ราคาถูกใช้การสะท้อนแสงเลเซอร์ ค่าที่ได้เป็นค่าประมาณ|Low-cost sensors use laser scattering, so readings are estimates.",
 "ความชื้นสูงมักทำให้ค่าสูงเกินจริง และช่วงที่มีฝุ่นหยาบมากค่าอาจต่ำกว่าจริง ควรเทียบกับสถานีทางการ|High humidity tends to inflate readings and heavy coarse dust can make them read low, so compare with official stations.",
 "ใช้ Air4Thai ของกรมควบคุมมลพิษเป็นค่าอ้างอิงของพื้นที่|Use Air4Thai from the Pollution Control Department as the area reference.",
 "หน้ากากต้องกรองฝุ่นละเอียดและแนบหน้า หากอึดอัดหรือหายใจลำบากให้หยุดและขอคำแนะนำทางการแพทย์|A mask must filter fine dust and seal to the face; if it feels hard to breathe, stop and seek medical advice.",
 "งดเผาในที่โล่ง เพราะมีโทษทางกฎหมายและเพิ่มฝุ่น|Avoid open burning; it is illegal in many cases and adds dust.",
 NOTMED]},
{id:"heatwork",i:"🌡️",n:"ความร้อนกับงานกลางแจ้ง ตั้งระบบเตือนอย่างไร|Heat and outdoor work: setting up alerts",items:["wbgt","dht","firstaid"],
 b:["WBGT รวมอุณหภูมิ ความชื้น แดด และลม จึงสะท้อนความร้อนที่ร่างกายรับได้ดีกว่าอุณหภูมิอากาศอย่างเดียว|WBGT combines temperature, humidity, sun and wind, so it reflects heat load better than air temperature alone.",
 "ประเทศไทยมีมาตรฐานความร้อนในที่ทำงานที่อ้างอิง WBGT ให้ถามเจ้าหน้าที่ความปลอดภัยว่าเกณฑ์ที่ใช้กับงานคุณคืออะไร|Thailand has a workplace heat standard based on WBGT; ask your safety officer which limit applies to your work.",
 "ดื่มน้ำ พักในที่ร่ม และสังเกตอาการของเพื่อนร่วมงาน|Drink water, rest in shade and watch your coworkers for warning signs.",
 "ถ้าคนเป็นลม สับสน หรือหยุดเหงื่อออก ให้ถือเป็นเหตุฉุกเฉิน โทร 1669|If someone faints, is confused or stops sweating, treat it as an emergency and call 1669.",
 NOTMED]},
{id:"homehealth",i:"🏠",n:"เครื่องมือสุขภาพที่บ้าน ใช้ให้ถูกและรู้ข้อจำกัด|Home health devices: use them right and know the limits",items:["oximeter","bpmonitor","gasalarm","firstaid"],
 b:["เครื่องวัดออกซิเจนอาจคลาดเคลื่อนได้จากผิวคล้ำ มือเย็น หรือการขยับ ให้ใส่ใจอาการและปรึกษาแพทย์|Oximeters can be skewed by dark skin, cold hands or movement; pay attention to symptoms and talk to a doctor.",
 "เครื่องวัดความดันควรเลือกขนาดผ้าพันแขนพอดี และเลือกรุ่นที่ขึ้นทะเบียนเครื่องมือแพทย์|For blood pressure, use a fitting cuff and a model registered as a medical device.",
 "อย่าปรับยาเองจากตัวเลขที่บ้าน ให้ปรึกษาแพทย์|Never change your medicine from home readings; ask your doctor.",
 "เครื่องตรวจจับแก๊สควรเป็นรุ่นที่ผ่านมาตรฐาน ทดสอบเป็นประจำและเปลี่ยนตามอายุ|Use a certified gas alarm, test it regularly and replace it by age.",
 NOTMED]},
{id:"cleanwater",i:"🚰",n:"ตรวจน้ำด้วย TDS และ pH ทำได้แค่ไหน|What TDS and pH can and cannot tell you",items:["tds","phmeter","filter"],
 b:["TDS ดูปริมาณสารละลายรวม ใช้ติดตามสภาพไส้กรองได้|TDS shows total dissolved solids and can track filter condition.",
 "TDS ไม่บอกเชื้อโรค สารเคมี หรือโลหะหนัก|TDS does not show germs, chemicals or heavy metals.",
 "ถ้าจะใช้ดื่ม ควรส่งตรวจที่ห้องปฏิบัติการที่เชื่อถือได้|If the water is for drinking, send it to a reputable lab.",
 "ปรับเทียบเครื่องวัด pH ด้วยน้ำบัฟเฟอร์เป็นระยะ|Calibrate the pH probe with buffer solutions regularly.",
 NOTMED]}
);

/* ---------- FAQ ---------- */
window.PICK_FAQ.push(
["เครื่องวัดฝุ่นราคาประหยัดแม่นเท่าสถานีทางการไหม|Is a cheap dust monitor as accurate as an official station?","ไม่เท่า เซนเซอร์ราคาถูกให้ค่าประมาณ และอาจเพี้ยนเมื่อความชื้นสูง ใช้ดูแนวโน้มแล้วเทียบกับ Air4Thai|No. Low-cost sensors give estimates and can drift in high humidity. Use them for trends and compare with Air4Thai."],
["เครื่องมือในหมวดสุขภาพใช้วินิจฉัยโรคได้ไหม|Can the health devices diagnose illness?","ไม่ได้ เป็นข้อมูลประกอบเท่านั้น หากมีอาการให้พบแพทย์|No. They only give supporting information; see a doctor if you have symptoms."]
);

/* ---------- แหล่งข้อมูลเปิด ---------- */
window.PICK_DATA.push(
{n:"Air4Thai (กรมควบคุมมลพิษ)|Air4Thai (Pollution Control Dept.)",d:"ดัชนีคุณภาพอากาศและ PM2.5 จากสถานีตรวจวัดของรัฐทั่วไทย มีเว็บและแอป|Thai air-quality index and PM2.5 from government stations, with a website and app",h:"https://www.air4thai.com",u:"เทียบกับเครื่องวัดฝุ่นของคุณ|Compare against your own dust monitor"}
);
})();
