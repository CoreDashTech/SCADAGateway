/* v4: อุปกรณ์ฮิตใหม่ 10 ชิ้น + โปรเจกต์ทำตามได้ + เทรนด์ + คู่มือ + คำถามที่พบบ่อย   ข้อความทุกช่องใช้ "ไทย|English" */
(function(){
var P=window.PICKS;
function I(id,c,a,md,lv,b,n,use,how,s,tips,box,m,q,tag){P.push({id:id,c:c,a:a.split(" "),md:md.split(" "),lv:lv,b:b,n:n,tag:tag||"",use:use,how:how,s:s,tips:tips,box:box,m:m,q:q,tool:""})}
var HOT="🔥 ฮิต|🔥 Trending";

I("esp32s3","iot","m s t f","diy learn",2,[180,700],"ESP32-S3 บอร์ดพัฒนา (รองรับกล้อง/AI)|ESP32-S3 dev board (camera / AI ready)",
"ชิปรุ่นใหม่ ประมวลผลแรงขึ้น รองรับกล้องและโมเดล AI ขนาดเล็กบนบอร์ด|Newer chip, faster, with camera support and small on-device AI models",
"ใช้แทน ESP32 เดิมได้ในโปรเจกต์ส่วนใหญ่ ต่อเซนเซอร์และรีเลย์แบบเดียวกัน|Works in place of a classic ESP32 in most projects; same sensors and relays",
[["ชิป|Chip","ดูอัลคอร์ มี Wi-Fi และ Bluetooth LE|Dual-core with Wi-Fi and Bluetooth LE"],["หน่วยความจำ|Memory","เลือกรุ่นที่มี PSRAM ถ้าจะใช้กล้องหรือ AI|Pick a PSRAM version for camera or AI work"],["พอร์ต|Ports","มี USB ในตัวชิป ต่อโปรแกรมง่าย|USB built into the chip, easy to flash"]],
["ตรวจว่าไลบรารีที่ใช้รองรับ S3|Check your libraries support the S3","นับขา GPIO ที่ต้องใช้ก่อนเลือกรุ่น|Count the GPIO pins you need before choosing"],["relay","soil","espcam"],
["คิดว่าทุกบอร์ดใช้ผังขาเหมือนกัน ต้องดูผังขาของรุ่นที่ซื้อ|Assuming every board shares one pinout; read the pinout of your exact board"],"ESP32-S3 dev board",HOT);

I("mmwave24","sense","m s t i f","learn diy",2,[150,600],"เซนเซอร์ตรวจคน mmWave 24 GHz|24 GHz mmWave presence sensor",
"ตรวจว่ามีคนอยู่แม้นั่งนิ่ง ใช้สั่งไฟ พัดลม หรือแจ้งเตือนในโรงเรือน|Detects people even when they sit still; lights, fans or shed alerts",
"ส่งสัญญาณผ่านขาดิจิทัลหรือ UART เข้า ESP32 แล้วสั่งรีเลย์|Output by digital pin or UART into an ESP32, which drives a relay",
[["ความถี่|Frequency","24 GHz|24 GHz"],["สัญญาณออก|Output","ขาดิจิทัลและ UART|Digital pin and UART"],["ระยะตรวจ|Range","หลายเมตร ขึ้นกับรุ่นและการตั้งค่า|Several meters, depends on model and settings"]],
["วางห่างพัดลมและม่านที่ขยับ|Keep it away from fans and moving curtains","ปรับความไวตามห้อง|Tune sensitivity per room"],["esp32","relay"],
["ใช้เป็นเครื่องนับคนแบบแม่นยำ|Using it as an exact people counter"],"mmWave 24GHz presence sensor LD2410",HOT);

I("radarlevel","sense","i f m","pro ready",3,[2500,12000],"เซนเซอร์เรดาร์วัดระดับน้ำ (ไม่สัมผัสน้ำ)|Radar level sensor (non-contact)",
"วัดระดับน้ำในถังหรือบ่อจากด้านบนโดยไม่ต้องจุ่มในน้ำ ส่งค่าผ่าน Modbus หรือ 4–20 mA|Measures tank or pond level from above without touching the water; Modbus or 4–20 mA output",
"ติดตั้งเหนือผิวน้ำ ต่อ RS485 เข้า USB-RS485 หรือ PLC|Mount above the surface and connect RS485 to a USB-RS485 adapter or PLC",
[["สัญญาณออก|Output","RS485 Modbus RTU หรือ 4–20 mA ตามรุ่น|RS485 Modbus RTU or 4–20 mA by model"],["ระยะบอด|Blind zone","ต้องติดตั้งสูงกว่าระยะบอดของรุ่น|Mount higher than the model blind zone"],["ไฟเลี้ยง|Supply","ส่วนมาก 12–24 V DC|Commonly 12–24 V DC"]],
["ตรวจระยะวัดและความแม่นยำจากดาต้าชีตของรุ่นที่ซื้อ|Read range and accuracy from the datasheet of your exact model","กันไอน้ำและฝุ่นเกาะหน้าเซนเซอร์|Keep condensation and dust off the sensor face"],["rs485","usb485","psu"],
["ติดใกล้ผนังถังเกินไป ทำให้สะท้อนผิด|Mounting too close to the tank wall causes false echoes"],"เซนเซอร์เรดาร์วัดระดับน้ำ RS485",HOT);

I("meshnode","iot","m s f","diy learn",2,[900,2500],"โหนด LoRa Meshtastic (สื่อสารนอกสัญญาณ)|Meshtastic LoRa node (off-grid messaging)",
"ส่งข้อความและตำแหน่งในที่ไม่มีสัญญาณมือถือ เช่น ไร่ ป่า ภูเขา|Send texts and location where there is no cell coverage: farm, forest, hills",
"จับคู่กับมือถือทาง Bluetooth แล้วโหนดจะส่งต่อข้อความกันเอง|Pair with a phone by Bluetooth; nodes relay messages between themselves",
[["ความถี่|Frequency","เลือกย่านให้ถูกกฎหมายของประเทศ ในไทยตรวจประกาศ กสทช.|Use a band legal in your country; in Thailand check NBTC rules"],["ระยะ|Range","ขึ้นกับเสาอากาศและภูมิประเทศ|Depends on antenna and terrain"],["พลังงาน|Power","บางรุ่นมีแบตและช่องโซลาร์|Some models include a battery and solar input"]],
["ตั้งค่าภูมิภาคให้ถูกก่อนเปิดส่ง|Set the correct region before transmitting","ติดเสาให้สูงที่สุดเท่าที่ทำได้|Mount the antenna as high as you can"],["lora","lifepo4","panel"],
["ส่งสัญญาณโดยไม่ต่อเสา โมดูลอาจเสียหาย|Transmitting without an antenna can damage the module"],"Meshtastic LoRa node",HOT);

I("zigbee","iot","f s t m","ready learn",1,[350,1800],"ชุดเซนเซอร์ Zigbee + ตัวเชื่อม|Zigbee sensors + coordinator",
"เซนเซอร์อุณหภูมิ ความชื้น ประตู ราคาไม่แพง แบตอยู่ได้นาน ใช้กับ Home Assistant|Inexpensive temperature, humidity and door sensors with long battery life; works with Home Assistant",
"เสียบตัวเชื่อมกับ Raspberry Pi หรือคอมพิวเตอร์ แล้วจับคู่เซนเซอร์ผ่านแอป|Plug the coordinator into a Raspberry Pi or PC, then pair sensors in the app",
[["ระยะ|Range","ในอาคารระยะสั้น ขยายด้วยอุปกรณ์ที่เสียบไฟ|Short indoor range, extended by mains-powered devices"],["แบตเตอรี่|Battery","ถ่านกระดุม ใช้ได้นานตามรุ่น|Coin cell, lasts long depending on model"],["ตัวเชื่อม|Hub","ต้องมี coordinator 1 ตัว|One coordinator is required"]],
["เลือกตัวเชื่อมที่ Home Assistant รองรับ|Pick a coordinator Home Assistant supports","วางอุปกรณ์เสียบไฟกระจายเพื่อขยายเครือข่าย|Spread mains devices out to extend the mesh"],["rpi","ssd"],
["ใช้กลางแจ้งไกลๆ แล้วสัญญาณหลุด|Using it far outdoors where the mesh cannot reach"],"Zigbee sensor coordinator Home Assistant",HOT);

I("thermalcam","tool","i f m s","pro ready",2,[2500,15000],"กล้องถ่ายภาพความร้อน|Thermal imaging camera",
"หาจุดร้อนผิดปกติในตู้ไฟ แผงโซลาร์ มอเตอร์ และสายไฟ|Find abnormal hot spots in panels, motors, breakers and cables",
"สแกนตอนระบบทำงานเต็มโหลด แล้วเทียบจุดที่ร้อนกว่าบริเวณรอบข้าง|Scan under full load and compare hot spots against their surroundings",
[["ความละเอียด|Resolution","ยิ่งสูงยิ่งเห็นจุดเล็กได้ชัด|Higher resolution shows smaller spots"],["ช่วงอุณหภูมิ|Range","ต้องครอบคลุมงานจริงของคุณ|Must cover your real job"],["ความแม่นยำ|Accuracy","ตรวจสเปกของรุ่นที่ซื้อ|Check the spec of your model"]],
["ตั้งค่า emissivity ให้ตรงวัสดุ|Set emissivity for the material","สแกนตอนโหลดสูง|Scan under real load"],["irtemp","multimeter","clamp"],
["อ่านผ่านกระจก เพราะกล้องความร้อนมองทะลุกระจกไม่ได้|Reading through glass; thermal cameras do not see through it"],"กล้องถ่ายภาพความร้อน thermal camera",HOT);

I("jkbms","solar","m f i","diy pro",3,[800,3500],"BMS แบตลิเธียม (Bluetooth / RS485)|Smart BMS for lithium packs (Bluetooth / RS485)",
"ป้องกันแบต LiFePO4 ที่ประกอบเอง และดูค่ารายเซลล์ผ่านมือถือ|Protects a DIY LiFePO4 pack and shows per-cell data on your phone",
"ต่อสายบาลานซ์เข้าแต่ละเซลล์ และต่อวงจรหลักผ่าน BMS ตามคู่มือของรุ่น|Balance leads to each cell; main current path through the BMS per the manual",
[["จำนวนเซลล์|Cells","4S / 8S / 16S ให้ตรงกับแบต|4S / 8S / 16S to match the pack"],["กระแส|Current","เลือกกระแสต่อเนื่องให้เกินโหลดจริงอย่างน้อย 25%|Continuous rating at least 25% above real load"],["บาลานซ์|Balancing","แบบกระแสเล็กหรือแบบแอคทีฟ|Passive or active balancing"]],
["ใส่ฟิวส์ที่ขั้วแบตเสมอ|Always fuse the battery terminal","ให้ช่างไฟตรวจก่อนใช้งานจริง|Have an electrician check before real use"],["lifepo4","fusebox","solarcable"],
["ต่อสายบาลานซ์ผิดลำดับ อาจทำให้บอร์ดเสียหาย|Wrong balance-lead order can destroy the board"],"Smart BMS LiFePO4 Bluetooth",HOT);

I("smarttimer","water","f s","ready",1,[350,1500],"ตัวตั้งเวลารดน้ำอัจฉริยะ (Wi-Fi / Zigbee)|Smart irrigation timer (Wi-Fi / Zigbee)",
"ของพร้อมใช้ ไม่ต้องเขียนโค้ด ตั้งเวลาเปิดปิดน้ำผ่านแอป|Ready-made, no coding; schedule watering from an app",
"ต่อระหว่างก๊อกน้ำกับสายยางหรือท่อ หรือใช้คุมโซลินอยด์วาล์ว|Fits between tap and hose or pipe, or drives a solenoid valve",
[["ไฟเลี้ยง|Power","ถ่านหรือไฟ DC ตามรุ่น|Batteries or DC depending on model"],["แรงดันน้ำ|Pressure","ดูช่วงแรงดันที่รองรับ|Check the rated water pressure"],["การเชื่อมต่อ|Connectivity","ต้องมี Wi-Fi หรือฮับอยู่ในระยะ|Needs Wi-Fi or a hub in range"]],
["เลือกรุ่นที่ทำงานตามเวลาต่อแม้เน็ตหลุด|Choose a model that keeps its schedule when offline","ใส่ตัวกรองก่อนเข้าวาล์ว|Add a filter before the valve"],["filter","drip","sprinkler"],
["วางกลางแดดจัด แบตหมดเร็ว|Leaving it in harsh sun drains batteries faster"],"ตั้งเวลารดน้ำอัตโนมัติ Wi-Fi",HOT);

I("co2sensor","sense","s t m i f","learn diy",2,[700,2500],"เซนเซอร์ CO₂ + อุณหภูมิ + ความชื้น|CO₂ + temperature + humidity sensor",
"วัดคุณภาพอากาศห้องเรียน โรงเรือนเห็ด หรือห้องเพาะกล้า|Air quality for classrooms, mushroom houses and seedling rooms",
"ต่อแบบ I²C เข้า ESP32 แล้วโชว์บนจอหรือส่งขึ้นแดชบอร์ด|I²C into an ESP32, shown on a display or sent to a dashboard",
[["หลักการวัด|Method","แบบ NDIR หรือโฟโตอะคูสติก ให้ค่า CO₂ จริง|NDIR or photoacoustic gives real CO₂ readings"],["สัญญาณ|Interface","I²C|I²C"],["ช่วงวัด|Range","ดูช่วง ppm ตามรุ่น|See the ppm range for your model"]],
["เลี่ยงรุ่นที่ให้ค่า eCO₂ ซึ่งประมาณจากสารระเหย|Avoid eCO₂ models that estimate from VOC","ให้เวลาเซนเซอร์อุ่นเครื่องและนิ่ง|Let the sensor warm up and settle"],["esp32","oled","dht"],
["เข้าใจว่าค่า eCO₂ เท่ากับ CO₂ จริง|Treating eCO₂ as real CO₂"],"เซนเซอร์ CO2 NDIR I2C",HOT);

I("growlight","field","f s t m","ready learn",1,[300,1800],"ไฟ LED ปลูกต้นไม้ (Full spectrum)|Full-spectrum LED grow light",
"เพาะกล้า ปลูกผักในร่ม ไมโครกรีน เมื่อแสงแดดไม่พอ|Seedlings, indoor veg and microgreens when sunlight is not enough",
"ติดตั้งเหนือต้นกล้า และต่อกับตัวตั้งเวลาหรือรีเลย์ให้เปิดปิดตามชั่วโมงแสง|Hang above seedlings and switch it with a timer or relay for the right light hours",
[["วัตต์|Watts","ดูวัตต์จริงจากปลั๊ก ไม่ใช่วัตต์เทียบเท่า|Check real wall watts, not equivalent claims"],["สเปกตรัม|Spectrum","Full spectrum ปรับตามชนิดพืช|Full spectrum, tuned per crop"],["ระบายความร้อน|Cooling","ครีบระบายความร้อนดี|Good heatsinking"]],
["ใช้ตัวตั้งเวลาคุมชั่วโมงแสงตามชนิดพืช|Use a timer for the photoperiod your crop needs","ปรับความสูงโคมตามคำแนะนำของรุ่น|Set lamp height per the model guide"],["relay","dht","tank"],
["แขวนใกล้ใบเกินไปจนใบไหม้|Hanging too close burns the leaves"],"ไฟปลูกต้นไม้ full spectrum",HOT);

/* ---------- โปรเจกต์ทำตามได้ ---------- */
/* g = เป้าหมาย water power monitor comm learn industry ; items = ชิ้นหลักที่ใช้คิดงบ ; opt = ชิ้นเสริมไม่รวมงบ */
window.PICK_PROJECTS=[
{id:"solarpump",i:"☀️",n:"ปั๊มน้ำโซลาร์เซลล์ + ถังเก็บน้ำ|Solar water pump + storage tank",a:["f","t"],g:["water","power"],lv:2,time:"1–2 วัน|1–2 days",
 flow:[["☀️","แผงโซลาร์|Solar panel"],["🛡️","ฟิวส์ DC + SPD|DC fuse + SPD"],["⚙️","ปั๊ม DC|DC pump"],["🚰","ท่อ + วาล์วกันน้ำไหลย้อน|Pipe + check valve"],["🛢️","ถัง + ลูกลอย|Tank + float"]],
 why:"ยกน้ำขึ้นถังโดยไม่ใช้ไฟบ้าน ปั๊มทำงานเมื่อมีแดด ถังเต็มลูกลอยตัดปั๊ม|Lifts water to a tank without grid power. The pump runs when the sun shines and the float stops it when the tank is full.",
 steps:["คำนวณ head รวมและปริมาณน้ำต่อวัน แล้วเลือกปั๊มจากกราฟของปั๊ม|Work out total head and daily volume, then choose a pump from its curve","ขนาดแผงให้ตรงกับแรงดันและกำลังของปั๊มตามคู่มือ|Match panel voltage and power to the pump manual","ติดฟิวส์ DC, SPD และสายดิน ก่อนต่อปั๊ม|Fit DC fuse, SPD and ground before connecting the pump","ใส่ตัวกรองหัวดูดและวาล์วกันน้ำไหลย้อน|Add an intake strainer and a check valve","ติดลูกลอยให้ตัดปั๊มเมื่อถังเต็ม และทดสอบ 1 วันเต็ม|Fit a float to stop the pump at full and run a full-day test"],
 items:["panel","dcpump","fusebox","solarcable","ground","checkv","filter","tank","floatsw"],opt:["mppt","flowm"],
 mk:["เลือกปั๊มจากวัตต์อย่างเดียว ไม่ดู head|Choosing a pump by watts only, ignoring head","ต่อสายเล็กเกินไป แรงดันตก ปั๊มทำงานไม่เต็ม|Undersized cable causes voltage drop and a weak pump"],
 res:"ถังเก็บน้ำเต็มทุกวันที่แดดดี ไม่ต้องเปิดปั๊มเอง|The tank fills on sunny days with no manual switching.",demo:["../farm/#install","ลองจำลอง 3 มิติและเครื่องคำนวณ|Try the 3D simulation and calculator"]},
{id:"autowater",i:"💧",n:"รดน้ำอัตโนมัติตามความชื้นดิน|Soil-moisture auto watering",a:["f","s","t","m"],g:["water","monitor","learn"],lv:2,time:"ครึ่งวัน|Half a day",
 flow:[["🌱","เซนเซอร์ดิน|Soil sensor"],["📟","ESP32|ESP32"],["🔌","รีเลย์|Relay"],["🚿","โซลินอยด์วาล์ว|Solenoid valve"],["💧","น้ำหยด|Drip line"]],
 why:"รดน้ำเมื่อดินแห้งเท่านั้น ประหยัดน้ำและแรงงาน และดูสถานะจากมือถือได้|Waters only when soil is dry, saving water and labour, with status on your phone.",
 steps:["ปรับเทียบเซนเซอร์ในอากาศและในดินเปียก|Calibrate the sensor in air and in wet soil","เขียนตรรกะ เปิดเมื่อต่ำกว่าเกณฑ์ ปิดเมื่อสูงกว่าเกณฑ์ (มีช่วงเว้น)|Logic: on below a low threshold, off above a high one (with hysteresis)","ต่อรีเลย์กับโซลินอยด์วาล์ว และใส่ไดโอดป้องกันไฟย้อนตามคู่มือ|Wire the relay to the valve and add a flyback diode as the manual says","ตั้งเวลาสูงสุดต่อรอบกันวาล์วค้าง|Add a maximum run time per cycle in case a reading sticks","ใส่กล่องกันน้ำและทดสอบ 3 วัน|Put it in a waterproof box and test for 3 days"],
 items:["esp32","soil","relay","solenoid","drip","enclosure"],opt:["rtc","oled"],
 mk:["ใช้เกณฑ์เปิดปิดค่าเดียว วาล์วเปิดปิดถี่|One single threshold makes the valve chatter","ปล่อยให้ไม่มีเวลาสูงสุด ถ้าเซนเซอร์ค้างน้ำจะไม่หยุด|No maximum run time: a stuck sensor never stops the water"],
 res:"แปลงรดเมื่อจำเป็น และย้อนดูค่าความชื้นได้|Beds are watered when needed and you can review the moisture history.",demo:["../farm/#install","ดูตรรกะตัดสินใจรดน้ำ|See the watering decision logic"]},
{id:"tankmon",i:"📏",n:"ดูระดับน้ำถัง/บ่อจากมือถือ|Tank or pond level on your phone",a:["f","i","m","s"],g:["water","monitor"],lv:2,time:"ครึ่งวัน|Half a day",
 flow:[["📡","เซนเซอร์ระดับ|Level sensor"],["📟","ESP32|ESP32"],["📶","Wi-Fi / LoRa|Wi-Fi / LoRa"],["📱","มือถือ / แดชบอร์ด|Phone / dashboard"]],
 why:"รู้ว่าน้ำเหลือเท่าไรโดยไม่ต้องเดินไปดู แจ้งเตือนเมื่อต่ำหรือล้น|Know the water level without walking out, with low and overflow alerts.",
 steps:["เลือกเซนเซอร์ อัลตราโซนิกสำหรับถังตื้นและงบน้อย เรดาร์สำหรับงานจริงจัง|Choose a sensor: ultrasonic for small budgets, radar for serious jobs","ติดตั้งให้ห่างผนังและอยู่เหนือระยะบอด|Mount away from walls and above the blind zone","ส่งค่าเข้า ESP32 แปลงเป็นเปอร์เซ็นต์ตามความสูงถัง|Read into an ESP32 and convert to percent from tank height","ตั้งแจ้งเตือนต่ำและสูง|Set low and high alerts","ใช้ค่าเฉลี่ยหลายครั้งกันค่ากระโดด|Average several readings to avoid jumps"],
 items:["esp32","ultra","oled","enclosure"],opt:["radarlevel","relay"],
 mk:["ติดเซนเซอร์ชิดขอบถัง เกิดเสียงสะท้อนผิด|Mounting by the tank rim causes false echoes","ไม่กันไอน้ำเกาะหน้าเซนเซอร์|Not protecting the sensor face from condensation"],
 res:"เห็นระดับน้ำจริงแบบเรียลไทม์และมีประวัติ|A live reading with history.",demo:["../demo/live/index.html","ดูระบบตัวอย่างที่ทำงานจริง|See a live example system"]},
{id:"weather",i:"🌦️",n:"สถานีอากาศประจำสวน|A weather station for your own plot",a:["f","s","t","m"],g:["monitor","learn"],lv:2,time:"1 วัน|1 day",
 flow:[["🌡️","อุณหภูมิ/ความชื้น|Temp / humidity"],["☀️","แสง|Light"],["🌧️","ฝน|Rain gauge"],["📟","ESP32|ESP32"],["📊","กราฟ/แดชบอร์ด|Charts"]],
 why:"รู้ฝน แดด และความชื้นของแปลงตัวเอง ใช้ตัดสินใจรดน้ำและพ่นยา|Know rain, sun and humidity at your own plot to decide when to water or spray.",
 steps:["เลือกตำแหน่งโล่ง ไม่ใกล้ผนังหรือหลังคา|Pick an open spot away from walls and roofs","ติดเซนเซอร์อุณหภูมิในที่กันแดดตรงแต่ระบายอากาศ|Shield the temperature sensor from direct sun but let air flow","ต่อเครื่องวัดฝนแบบกระดกเข้ากับขาอินเตอร์รัปต์|Connect a tipping-bucket rain gauge to an interrupt pin","ส่งค่าขึ้นแดชบอร์ดทุก 1–5 นาที|Upload every 1–5 minutes","เทียบกับข้อมูลพยากรณ์ของกรมอุตุฯ|Compare with the national forecast"],
 items:["esp32","dht","lux","raingauge","enclosure"],opt:["weather","ads1115"],
 mk:["วางเซนเซอร์อุณหภูมิกลางแดด ค่าสูงผิดจริง|Placing the temperature sensor in direct sun gives false highs","ไม่ปรับเทียบเครื่องวัดฝน|Never calibrating the rain gauge"],
 res:"ได้ข้อมูลอากาศจริงของแปลง ไม่ต้องเดาจากข่าว|Real weather data for your plot instead of guessing from the news.",demo:["../hydrolink/","ดูตัวอย่างระบบติดตามน้ำ/อากาศ|See an example monitoring system"]},
{id:"meshfarm",i:"📶",n:"เครือข่าย LoRa ครอบคลุมไร่ไกลสัญญาณ|LoRa network for remote land",a:["f","m","i"],g:["comm","monitor"],lv:3,time:"1–3 วัน|1–3 days",
 flow:[["🌱","โหนดที่แปลง|Field node"],["📡","LoRa|LoRa"],["🏠","เกตเวย์ที่บ้าน|Home gateway"],["🌐","อินเทอร์เน็ต|Internet"],["📱","มือถือ|Phone"]],
 why:"ส่งค่าน้ำ ดิน และอากาศจากที่ไม่มีสัญญาณมือถือ กินไฟน้อย ใช้โซลาร์เล็กได้|Send water, soil and weather data from places with no cell signal, at very low power and with a small solar panel.",
 steps:["ตรวจย่านความถี่ที่อนุญาตในไทย|Check the permitted frequency band in Thailand","ติดโหนดแรกและเกตเวย์ แล้วทดสอบระยะจริง|Install the first node and gateway, then test real range","ติดเสาอากาศให้สูงและปลอดสิ่งบัง|Mount the antenna high and clear of obstructions","ให้โหนดส่งเป็นรอบ แล้วหลับเพื่อประหยัดไฟ|Send on a schedule and sleep to save power","เพิ่มโหนดทีละจุดตามผลทดสอบ|Add nodes one by one based on test results"],
 items:["lora","esp32","lifepo4","panel","enclosure"],opt:["meshnode","lte"],
 mk:["ส่งถี่เกินไป ผิดกติกาการใช้ช่องสัญญาณและกินไฟ|Sending too often breaks channel rules and drains power","ไม่ต่อเสาอากาศก่อนจ่ายไฟ|Powering before the antenna is connected"],
 res:"ข้อมูลจากไร่ไกลขึ้นมือถือได้โดยไม่ต้องมีสัญญาณมือถือที่แปลง|Far-field data on your phone without cell coverage at the plot.",demo:["../esp32-lab.html?lang=","ฝึก ESP32 ในห้องทดลองออนไลน์|Practise ESP32 in the online lab"]},
{id:"classroom",i:"🎓",n:"ห้องเรียน IoT: วัดอากาศและแสดงผล|IoT classroom: measure air and display it",a:["s","t"],g:["learn"],lv:1,time:"2–3 ชั่วโมง|2–3 hours",
 flow:[["🌬️","เซนเซอร์ CO₂|CO₂ sensor"],["📟","ESP32|ESP32"],["🖥️","จอ OLED|OLED screen"],["📊","กราฟ|Chart"]],
 why:"กิจกรรมสอนเซนเซอร์ ตัวแปร และกราฟ จากข้อมูลจริงในห้องเรียน|A classroom activity covering sensors, variables and graphs with real data.",
 steps:["ต่อเซนเซอร์และจอกับ ESP32 บนเบรดบอร์ด|Wire sensor and display to an ESP32 on a breadboard","อ่านค่าและแสดงบนจอ|Read values and show them on the display","ให้นักเรียนทำนายก่อนว่าค่า CO₂ จะขึ้นเมื่อปิดประตู|Ask students to predict CO₂ when the door is closed","บันทึกค่าและวาดกราฟเทียบก่อนและหลังเปิดหน้าต่าง|Log values and graph before and after opening a window","อภิปรายผลและปรับการระบายอากาศ|Discuss results and adjust ventilation"],
 items:["esp32","co2sensor","oled","breadboard","usbttl"],opt:["dht"],
 mk:["ใช้เซนเซอร์ eCO₂ ค่าไม่ใช่ CO₂ จริง|Using an eCO₂ sensor that is not a true CO₂ reading","ไม่ให้เซนเซอร์อุ่นเครื่องก่อนอ่าน|Not letting the sensor warm up"],
 res:"ชุดสาธิตที่นักเรียนเห็นข้อมูลเปลี่ยนตามการกระทำของตัวเอง|A demo where students see data change with their own actions.",demo:["../esp32-lab.html?lang=","ห้องทดลอง ESP32|ESP32 Lab"]},
{id:"modbus",i:"🏭",n:"อ่านเซนเซอร์อุตสาหกรรมผ่าน Modbus|Read industrial sensors over Modbus",a:["i","m","s"],g:["industry","monitor","learn"],lv:3,time:"ครึ่งวัน|Half a day",
 flow:[["🔬","เซนเซอร์ Modbus|Modbus sensor"],["🔌","RS485 A/B|RS485 A/B"],["🔁","USB-RS485|USB-RS485"],["💻","Raspberry Pi / PC|Raspberry Pi / PC"],["📊","SCADA / กราฟ|SCADA / charts"]],
 why:"เริ่มอ่านค่าเซนเซอร์และมิเตอร์ตามมาตรฐานโรงงานเข้าสู่ระบบ SCADA|Start reading sensors and meters the industrial way into a SCADA system.",
 steps:["อ่านคู่มือ หา slave ID, baud, parity และตารางรีจิสเตอร์|Read the manual: slave ID, baud, parity, register map","ต่อ A/B และไฟเลี้ยงตามคู่มือ|Wire A/B and power per the manual","ทดสอบกับเครื่องมืออ่าน Modbus บนเครื่อง|Test with a Modbus reader tool","บันทึกค่าและแสดงผลในแดชบอร์ด|Log and show values in a dashboard","ทำเอกสารแผนผังการต่อ|Document the wiring"],
 items:["rs485","usb485","psu","npk","rpi"],opt:["radarlevel","clamp"],
 mk:["สลับ A/B แล้วคิดว่าเซนเซอร์เสีย|Swapped A/B lines mistaken for a dead sensor","slave ID ซ้ำกันในสายเดียว|Duplicate slave IDs on one bus"],
 res:"อ่านค่าเซนเซอร์อุตสาหกรรมเข้าระบบของตัวเองได้|Industrial sensor values flowing into your own system.",demo:["../modbus/?lang=","เครื่องมือเรียนรู้ Modbus|Modbus learning tool"]},
{id:"solarcheck",i:"🔍",n:"ตรวจสุขภาพระบบโซลาร์และตู้ไฟ|Health check for solar and panels",a:["i","f","m"],g:["industry","power"],lv:2,time:"2–3 ชั่วโมง|2–3 hours",
 flow:[["🌡️","กล้องความร้อน|Thermal camera"],["🔢","มัลติมิเตอร์|Multimeter"],["🔧","แคลมป์มิเตอร์|Clamp meter"],["📝","บันทึกผล|Log results"]],
 why:"หาจุดร้อน ขั้วหลวม และแผงผิดปกติ ก่อนเสียหายใหญ่|Find hot spots, loose terminals and weak panels before they fail.",
 steps:["ตรวจด้วยตาก่อน ดูสายแตก ขั้วไหม้ รอยความร้อน|Inspect by eye first: cracked cables, burnt terminals","วัดแรงดันวงจรเปิดและกระแสใช้งานของแต่ละสตริง|Measure open-circuit voltage and working current per string","สแกนความร้อนตอนโหลดสูง|Scan thermally under load","เทียบกับจุดอื่นที่ควรเหมือนกัน|Compare against points that should match","บันทึกรูปและค่า เพื่อเทียบรอบถัดไป|Record photos and values for the next check"],
 items:["multimeter","clamp","irtemp"],opt:["thermalcam","ina"],
 mk:["ตรวจตอนโหลดต่ำ จุดร้อนไม่แสดง|Scanning at low load hides hot spots","ปีนหรือจับขั้วไฟที่ยังมีไฟ|Touching live terminals"],
 res:"มีบันทึกสุขภาพระบบ รู้จุดเสี่ยงก่อนเสีย|A health record and early warning of weak points.",demo:null},
{id:"seedling",i:"🌿",n:"โรงเพาะกล้า/โรงเห็ดควบคุมอากาศ|Automated seedling or mushroom house",a:["f","s","t","m"],g:["monitor","water","learn"],lv:2,time:"1 วัน|1 day",
 flow:[["🌡️","อุณหภูมิ/ความชื้น|Temp / humidity"],["🌬️","CO₂|CO₂"],["📟","ESP32|ESP32"],["🔌","รีเลย์|Relay"],["💨","พัดลม / ไฟ / พ่นหมอก|Fan / light / mist"]],
 why:"คุมความชื้น อุณหภูมิ และแสงในห้องเพาะให้คงที่ ลดความเสี่ยงล้มทั้งล็อต|Keep humidity, temperature and light steady in the grow room and cut the risk of losing a batch.",
 steps:["กำหนดช่วงค่าที่พืชหรือเห็นต้องการจากแหล่งที่เชื่อถือได้|Set target ranges from a reliable source for your crop","ตั้งรีเลย์คุมพัดลม ไฟ และหมอก|Relays for fan, light and mist","ใช้เงื่อนไขเปิดปิดแบบมีช่วงเว้น|Use hysteresis for on/off logic","ตั้งเวลาไฟตามชั่วโมงแสง|Schedule lights for the photoperiod","ส่งแจ้งเตือนเมื่อค่าออกนอกช่วง|Alert when values leave the range"],
 items:["esp32","dht","co2sensor","relay","growlight","enclosure"],opt:["smarttimer","lux"],
 mk:["ไม่กันความชื้นเข้าบอร์ดควบคุม|Not protecting the controller from humidity","ควบคุมหมอกด้วยค่าความชื้นเดียวโดยไม่มีเว้นช่วง|Controlling mist from one humidity value with no hysteresis"],
 res:"ห้องเพาะที่รักษาสภาพอากาศได้เอง และดูย้อนหลังได้|A grow room that holds its own conditions, with history.",demo:null},
{id:"presence",i:"👤",n:"สั่งไฟและพัดลมอัตโนมัติด้วยเรดาร์ตรวจคน|Auto lights and fans with a radar presence sensor",a:["m","s","i","t"],g:["learn","monitor"],lv:2,time:"2–3 ชั่วโมง|2–3 hours",
 flow:[["📡","mmWave ตรวจคน|mmWave presence"],["📟","ESP32|ESP32"],["🔌","รีเลย์|Relay"],["💡","ไฟ / พัดลม|Light / fan"]],
 why:"เปิดไฟและพัดลมเมื่อมีคน แม้คนนั่งนิ่ง ต่างจาก PIR ที่ต้องขยับ|Switch lights and fans when someone is present, even sitting still, unlike PIR sensors that need movement.",
 steps:["ต่อเซนเซอร์กับ ESP32 ผ่านขาดิจิทัลหรือ UART|Connect the sensor to an ESP32 by digital pin or UART","ปรับความไวและระยะในห้องจริง|Tune sensitivity and range in the real room","ใส่หน่วงเวลาปิด 2–5 นาที กันดับเร็วเกินไป|Add a 2–5 minute off delay","ต่อรีเลย์กับโหลดที่ใช้ไฟต่ำ หรือให้ช่างไฟต่อโหลด 220 V|Relay to low-voltage loads, or have an electrician wire 220 V","ทดสอบตอนมีพัดลมหมุน|Test with a fan running"],
 items:["mmwave24","esp32","relay","enclosure"],opt:["zigbee"],
 mk:["วางเซนเซอร์หันหาพัดลม ทำให้ตรวจผิด|Pointing the sensor at a fan causes false triggers","ต่อไฟ 220 V เองโดยไม่มีความรู้|Wiring 220 V without the skills"],
 res:"ไฟและพัดลมทำงานตามคนจริงๆ|Lights and fans follow people for real.",demo:null},
{id:"battery",i:"🔋",n:"ชุดแบต LiFePO4 12 V ทำเองอย่างปลอดภัย|A safer DIY 12 V LiFePO4 battery",a:["m","f","i"],g:["power"],lv:3,time:"1 วัน|1 day",
 flow:[["🔋","เซลล์ LiFePO4|LiFePO4 cells"],["📟","BMS|BMS"],["🛡️","ฟิวส์|Fuse"],["⚡","โหลด / ชาร์จเจอร์|Load / charger"]],
 why:"ทำชุดแบตสำหรับระบบโซลาร์เล็กโดยมี BMS และฟิวส์ป้องกันครบ|Build a pack for a small solar system with BMS and fuse protection in place.",
 steps:["เลือกเซลล์และ BMS ให้ตรงกับกระแสโหลด|Match cells and BMS to your load current","ยึดเซลล์ให้แน่นและกดอัดตามคำแนะนำของผู้ผลิต|Hold cells firmly and compress per the manufacturer","ต่อสายบาลานซ์ตามลำดับที่คู่มือกำหนด|Connect balance leads in the order the manual gives","ใส่ฟิวส์ที่ขั้วบวกใกล้แบตที่สุด|Fuse the positive terminal nearest the battery","ชาร์จครั้งแรกอย่างช้าๆ และเฝ้าดู แล้วให้ช่างไฟตรวจ|Charge slowly the first time while watching, then have an electrician inspect it"],
 items:["lifepo4","jkbms","fusebox","solarcable","multimeter","crimp"],opt:["ina","mppt"],
 mk:["ไม่มีฟิวส์ ถ้าลัดวงจรเกิดความร้อนรุนแรง|No fuse: a short circuit can cause severe heating","ชาร์จด้วยเครื่องที่ไม่รองรับ LiFePO4|Charging with a charger not meant for LiFePO4"],
 res:"ชุดแบตที่มีระบบป้องกัน และดูค่ารายเซลล์ได้|A protected pack with per-cell monitoring.",demo:null}
];

/* ---------- เทรนด์ ---------- */
window.PICK_TRENDS=[
{i:"🌾",n:"Smart Farm แก้ปัญหาขาดแรงงาน|Smart farming for the labour shortage",
 d:"บทความด้านเกษตรไทยปี 2026 มองว่าการขาดแรงงานทำให้เกษตรอัจฉริยะเป็นทางรอด และมีข่าวโครงการชุดรดน้ำอัจฉริยะให้สวนทุเรียน ตรวจรายละเอียดกับผู้จัดโครงการเอง|A 2026 Thai agriculture article frames labour shortage as the driver for smart farming, and there is news of a smart irrigation kit programme for durian orchards. Check details with the organiser.",
 items:["esp32","soil","solenoid"],p:"autowater",src:[["https://www.epower.co.th/en/blog/10734/smart-farming-the-2026-agricultural-trend-solving-thailands-labor-shortage-crisis","ePower"],["https://www.khaosod.co.th/technologychaoban/techno-news/article_354114","Khaosod"]]},
{i:"📡",n:"เรดาร์ mmWave ตรวจคนและวัดระดับน้ำ|mmWave radar for presence and level",
 d:"มีบอร์ดตรวจคน 24 GHz ที่ใช้กับ ESPHome และ Home Assistant และเซนเซอร์เรดาร์ 80 GHz วัดระดับของเหลวแบบ Modbus ตามที่ CNX Software รายงาน|24 GHz presence boards for ESPHome and Home Assistant, and 80 GHz radar liquid-level sensors with Modbus, have been reported by CNX Software.",
 items:["mmwave24","radarlevel","esp32s3"],p:"presence",src:[["https://www.cnx-software.com/news/mmwave/?amp=1","CNX Software"]]},
{i:"📟",n:"ESP32-S3: กล้อง จอ และ AI ในบอร์ดเดียว|ESP32-S3: camera, display and AI on one board",
 d:"ESP32-S3 ปรากฏในเครื่องวัดคุณภาพอากาศ นาฬิกา และชุดผู้ช่วยเสียงจำนวนมาก ตามรายการสินค้าของ CNX Software|ESP32-S3 shows up in many air-quality monitors, watches and voice-assistant kits listed by CNX Software.",
 items:["esp32s3","espcam","co2sensor"],p:"classroom",src:[["https://www.cnx-software.com/page/31/?s=ESP32-S3","CNX Software"]]},
{i:"🛰️",n:"LoRa Meshtastic สื่อสารนอกสัญญาณ|Off-grid LoRa with Meshtastic",
 d:"CNX Software ระบุว่า Meshtastic เป็นโซลูชันข้อความนอกระบบที่นิยมที่สุดบน LoRa และมีทางเลือกอย่าง MeshCore|CNX Software calls Meshtastic the most popular off-grid LoRa messaging solution, with alternatives such as MeshCore.",
 items:["meshnode","lora","lifepo4"],p:"meshfarm",src:[["https://www.cnx-software.com/category/video/page/44/?amp=1&noamp=mobile","CNX Software"]]},
{i:"🏠",n:"Home Assistant + Zigbee ใช้ในโรงเรือนและห้องเรียน|Home Assistant + Zigbee in sheds and classrooms",
 d:"บอร์ด ESP32 จำนวนมากรองรับ Home Assistant ผ่าน ESPHome ทำให้ต่อเซนเซอร์และรีเลย์เข้าระบบกลางได้ง่าย|Many ESP32 boards support Home Assistant through ESPHome, making it simple to bring sensors and relays into one hub.",
 items:["zigbee","rpi","ssd"],p:"presence",src:[["https://www.cnx-software.com/news/home-assistant/page/10/?amp=1","CNX Software"]]},
{i:"🔋",n:"แบตลิเธียม LiFePO4 + BMS สำหรับโซลาร์เล็ก|LiFePO4 + BMS for small solar",
 d:"ข้อสังเกตของทีม CoreDash ว่างานโซลาร์เล็กหันมาใช้ LiFePO4 พร้อม BMS ที่ดูค่าผ่านมือถือได้มากขึ้น ไม่ได้อ้างสถิติตลาด|Our own observation: small solar builds increasingly use LiFePO4 with a phone-readable BMS. This is not a market statistic.",
 items:["lifepo4","jkbms","fusebox"],p:"battery",src:[]}
];

/* ---------- คู่มือสั้น ---------- */
window.PICK_GUIDES=[
{id:"pumpsize",i:"⚙️",n:"เลือกปั๊มโซลาร์ยังไงไม่ให้พลาด|How to choose a solar pump",items:["dcpump","panel","tank","floatsw"],
 b:["อย่าเลือกปั๊มจากวัตต์อย่างเดียว ให้ดูว่าปั๊มส่งน้ำได้กี่ลิตรต่อนาทีที่ head ของคุณจากกราฟของปั๊ม|Do not pick a pump by watts alone. Read from the pump curve how many litres per minute it gives at your head.",
 "head รวมคือความสูงที่ยกน้ำ บวกแรงเสียดทานในท่อ ท่อยาว ท่อเล็ก และข้อต่อมาก ทำให้ head เพิ่มขึ้น|Total head is the lift plus friction in the pipe. Long, narrow pipe and many fittings add to it.",
 "ตัวอย่างคิดคร่าว ต้องการ 10,000 ลิตรต่อวัน แดดใช้งานได้ 5 ชั่วโมง ต้องได้ราว 2,000 ลิตรต่อชั่วโมง หรือประมาณ 33 ลิตรต่อนาทีที่ head จริง|Rough example: 10,000 L per day over 5 usable sun hours needs about 2,000 L per hour, roughly 33 L per minute at your real head.",
 "ปั๊ม DC ต่อกับแผงได้ตรงและเรียบง่าย ปั๊ม AC ต้องมีอินเวอร์เตอร์ปั๊มโซลาร์หรือแบตเตอรี่|DC pumps connect to panels simply; AC pumps need a solar pump inverter or a battery.",
 "ปั๊มดูดผิวดินดูดลึกได้จำกัด ตรวจคู่มือของรุ่นเรื่องความลึกดูดสูงสุด|Surface pumps can only lift from a limited depth; check the suction limit in the manual.",
 "ใช้เครื่องคำนวณในเว็บ Farm ช่วยประเมินก่อนซื้อ|Use the calculator on the Farm site to estimate before buying."]},
{id:"boards",i:"📟",n:"ESP32, Arduino, STM32 หรือ Raspberry Pi เลือกตัวไหน|ESP32, Arduino, STM32 or Raspberry Pi: which one",items:["esp32","esp32s3","arduino","stm32","rpi"],
 b:["ESP32 มี Wi-Fi และ Bluetooth ในตัว ราคาไม่แพง เหมาะกับงาน IoT ส่วนใหญ่|ESP32 has Wi-Fi and Bluetooth built in and is inexpensive; right for most IoT work.",
 "Arduino เหมาะเรียนพื้นฐาน ง่าย ตัวอย่างเยอะ รุ่นพื้นฐานไม่มี Wi-Fi|Arduino suits first lessons: simple, lots of examples, basic boards have no Wi-Fi.",
 "STM32 เหมาะงานอุตสาหกรรมที่ต้องการอินเทอร์เฟซหลากหลายและเวลาแม่นยำ เรียนรู้ยากกว่า|STM32 suits industrial work needing varied interfaces and tight timing; steeper to learn.",
 "Raspberry Pi เป็นคอมพิวเตอร์เต็มรูปแบบ รันฐานข้อมูล แดชบอร์ด และ Home Assistant ได้ แต่ใช้ไฟมากกว่า|A Raspberry Pi is a full computer that can run a database, dashboard and Home Assistant but uses more power.",
 "ข้อแนะนำ เริ่มที่ ESP32 และเพิ่ม Raspberry Pi เป็นศูนย์กลางเมื่อมีหลายโหนด|Suggestion: start with an ESP32 and add a Raspberry Pi as a hub once you have several nodes."]},
{id:"modbusbasics",i:"🔌",n:"RS485 และ Modbus เบื้องต้น|RS485 and Modbus basics",items:["rs485","usb485","npk","radarlevel"],
 b:["RS485 ใช้สายคู่ A/B ควรเป็นสายคู่ตีเกลียว และต่อแบบเรียงต่อกันไป ไม่ใช่แบบดาว|RS485 uses an A/B pair, ideally twisted, wired as a daisy chain rather than a star.",
 "สายยาวหรือความเร็วสูงควรใส่ตัวต้านทานปลายสาย 120 โอห์มที่ปลายทั้งสองด้านของสาย|For long runs or high speed add 120 ohm termination at both ends of the bus.",
 "ตั้ง baud, parity, stop bit ให้ตรงกันทุกอุปกรณ์ และ slave ID ต้องไม่ซ้ำกัน|Baud, parity and stop bits must match on every device, and slave IDs must be unique.",
 "อ่านไม่ได้ ให้ลองสลับ A/B ก่อน เพราะผู้ผลิตบางรายติดป้ายต่างกัน และตรวจกราวด์อ้างอิงร่วม|If nothing reads, try swapping A/B first since makers label them differently, and check for a shared reference ground.",
 "งานโรงงานหรือสายไกล ใช้ตัวแปลงที่มีไอโซเลชัน|For factory or long runs use an isolated converter."]},
{id:"links",i:"📶",n:"Wi-Fi, LoRa หรือ 4G สำหรับไร่|Wi-Fi, LoRa or 4G for a farm",items:["lora","lte","meshnode","esp32"],
 b:["Wi-Fi เหมาะใกล้บ้านหรือโรงเรือนที่มีสัญญาณ ไม่มีค่าใช้จ่ายรายเดือน แต่ระยะสั้น|Wi-Fi suits places near the house with signal, no monthly fee, short range.",
 "LoRa ไปได้ไกลหลาย กม. กินไฟต่ำ ส่งข้อมูลได้น้อย ต้องมีเกตเวย์ที่ต่อเน็ต|LoRa reaches kilometres at very low power, carries little data, and needs a gateway with internet.",
 "4G ใช้ได้ตามพื้นที่ที่มีสัญญาณมือถือ ส่งข้อมูลได้มาก แต่มีค่าซิมและกินไฟมากกว่า|4G works where there is cell coverage and carries lots of data, but costs a SIM plan and uses more power.",
 "เลือกง่ายๆ ใกล้บ้านใช้ Wi-Fi ไร่ไกลแต่มีหลายจุดใช้ LoRa และจุดเดียวที่ไกลแต่มีสัญญาณมือถือใช้ 4G|A simple rule: near home use Wi-Fi; many far points use LoRa; one far point with cell coverage use 4G.",
 "ความถี่ LoRa ต้องตรงกฎของไทย ตรวจประกาศ กสทช. ล่าสุด|LoRa frequency must match Thai rules; check the latest NBTC notice."]},
{id:"soilsense",i:"🌱",n:"เซนเซอร์ดินให้อ่านค่าถูก|Getting honest soil-sensor readings",items:["soil","ads1115","npk","esp32"],
 b:["เซนเซอร์แบบ capacitive ทนกว่าแบบ resistive ที่ก้านกัดกร่อนเร็ว|Capacitive sensors last longer than resistive ones, whose probes corrode quickly.",
 "ปักให้แน่นไม่มีช่องอากาศ และวางหลายจุดให้เป็นตัวแทนแปลง|Push it in firmly with no air gaps, and use several points to represent the bed.",
 "ปรับเทียบด้วยค่าในอากาศและค่าในดินเปียกอิ่ม แล้วแมปเป็น 0–100%|Calibrate with a dry-air reading and a saturated-soil reading, then map to 0–100%.",
 "ค่าเปลี่ยนตามชนิดดิน ปุ๋ย และอุณหภูมิ ดูแนวโน้มมากกว่าตัวเลขเดียว|Readings shift with soil type, fertiliser and temperature; watch the trend rather than one number.",
 "กันน้ำที่รอยต่อบอร์ดของเซนเซอร์ด้วยอีพ็อกซีหรือท่อหด|Seal the sensor board joint with epoxy or heat-shrink."]},
{id:"dcsafety",i:"🛡️",n:"ความปลอดภัยไฟฟ้า DC และโซลาร์|DC and solar electrical safety",items:["fusebox","ground","solarcable","jkbms","multimeter"],
 b:["ไฟ DC อาร์กดับยาก ใช้ฟิวส์และเบรกเกอร์ที่ระบุว่ารองรับแรงดัน DC ของระบบเท่านั้น|DC arcs are hard to extinguish; use only fuses and breakers rated for your DC voltage.",
 "ใส่ฟิวส์บนสายบวกใกล้แบตเตอรี่ที่สุด|Fuse the positive line as close to the battery as possible.",
 "ใช้ SPD และสายดินเพื่อลดความเสียหายจากฟ้าผ่า|Use SPD and a ground rod to reduce lightning damage.",
 "ใช้สายโซลาร์ PV และขั้ว MC4 คู่ยี่ห้อเดียวกัน|Use PV solar cable and matching MC4 connectors from the same brand.",
 "งานไฟ AC 220 V ให้ช่างไฟที่มีความรู้ทำ และไม่ทำงานไฟคนเดียว|Have a qualified electrician do 220 V AC work, and do not work on live systems alone.",
 "ข้อมูลนี้เป็นความรู้ทั่วไป ไม่ใช่คำแนะนำวิศวกรรมเฉพาะงานของคุณ|This is general knowledge, not engineering advice for your specific job."]}
];

window.PICK_FAQ=[
["ราคาในเว็บเป็นราคาจริงไหม|Are the prices on this site real?","ไม่ใช่ เป็นช่วงงบที่เราประเมิน ราคาจริงเปลี่ยนตามร้านและเวลา ตรวจที่ร้านก่อนสั่ง|No. They are our estimated ranges; real prices change by shop and date. Check at the shop before ordering."],
["ภาพเป็นรูปสินค้าจริงไหม|Are the pictures photos of real products?","เป็นภาพวาดเพื่ออธิบายรูปร่างและหน้าที่ ไม่ใช่รูปถ่ายของรุ่นใดรุ่นหนึ่ง|They are drawings that explain shape and function, not photos of any specific model."],
["CoreDash ได้อะไรจากลิงก์ร้านค้า|What does CoreDash get from the shop links?","บางลิงก์เป็นลิงก์พันธมิตร ถ้าคุณซื้อผ่านลิงก์ เราอาจได้ค่าคอมมิชชั่นเล็กน้อย โดยราคาที่คุณจ่ายไม่เพิ่ม|Some are affiliate links. If you buy through them we may earn a small commission at no extra cost to you."],
["ไม่เคยทำเลย เริ่มตรงไหนดี|I have never built anything. Where do I start?","ใช้ตัวช่วยเลือกด้านบน หรือเริ่มจากชุดแนะนำและเส้นทางเรียนรู้ระดับเริ่มต้น|Use the finder above, or start with the beginner kits and learning paths."],
["สเปกตรงกับรุ่นที่ร้านขายไหม|Do the specs match the model in the shop?","เป็นค่าทั่วไปของอุปกรณ์ประเภทนั้น ให้เทียบกับหน้าสินค้าจริงและดาต้าชีตของรุ่นที่ซื้อ|They are typical values for that type of device. Compare with the real listing and the datasheet of your model."],
["อยากให้ช่วยออกแบบระบบให้|Can you design a system for me?","ได้ ติดต่อ CoreDash Technology ผ่านหน้าแรกของเว็บ|Yes, contact CoreDash Technology from the home page."]
];

/* ตัวช่วยเลือก */
window.PICK_FIND={
 q1:[["💧","ประหยัดแรงรดน้ำและยกน้ำ|Save effort on watering and pumping","water"],["☀️","ทำไฟใช้เองด้วยโซลาร์และแบตเตอรี่|Make my own solar power","power"],["📱","ดูค่าและควบคุมจากมือถือ|Monitor and control from my phone","monitor"],["📶","ที่ดินไกล ไม่มีสัญญาณ|Remote land with no signal","comm"],["🎓","เรียนรู้หรือสอน|Learn or teach","learn"],["🏭","งานโรงงานและตรวจระบบ|Factory work and inspection","industry"]],
 q2:[[1,"ไม่เคยทำ อยากได้ง่ายๆ|New to this, keep it simple"],[2,"พอลงมือประกอบได้|Comfortable building things"],[3,"ทำได้ขั้นสูง|Advanced"]],
 q3:[[3000,"ไม่เกิน 3,000 ฿|Up to 3,000 ฿"],[10000,"ไม่เกิน 10,000 ฿|Up to 10,000 ฿"],[9999999,"ไม่จำกัด|No limit"]]
};
})();
