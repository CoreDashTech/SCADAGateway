/* ===== ไฟล์นี้คือที่เดียวที่ต้องแก้เมื่อได้ลิงก์ Affiliate =====
   วางลิงก์ที่สร้างจาก Involve Asia / Shopee / Lazada ฯลฯ ระหว่างเครื่องหมายคำพูด ถ้าเว้นว่าง ปุ่มจะพาไปหน้าค้นหาธรรมดา (ไม่มีค่าคอม) ไม่พัง
   id ของสินค้าดูได้ใน products.js / products2.js  คีย์ร้าน: shopee, lazada, ali, amazon
   Paste affiliate links here. Empty = a plain search link, nothing breaks. */
window.PICK_LINKS = {
  // "esp32":   { shopee: "https://...", lazada: "https://...", ali: "https://...", amazon: "https://..." },
};
/* อัตราแลกเปลี่ยนโดยประมาณ (บาทต่อ 1 ดอลลาร์) ใช้แสดงผลเท่านั้น แก้ได้ | Approximate THB per USD, display only */
window.PICK_FX = 35;
/* ===== ลิงก์พันธมิตรทั้งแคตตาล็อกในบรรทัดเดียว (ถ้าแพลตฟอร์มมีตัวสร้างลิงก์แบบ deep link) =====
   วางรูปแบบลิงก์โดยใส่ {URL} ตรงตำแหน่งที่ต้องการให้ใส่ที่อยู่ปลายทาง ถ้าเว้นว่างจะเป็นลิงก์ค้นหาธรรมดา
   ตัวอย่างรูปแบบ (ให้ตรวจกับคู่มือของแพลตฟอร์มก่อนใช้): "https://ตัวสร้างลิงก์ของคุณ/?url={URL}"
   Deep-link template for the whole catalog; put {URL} where the destination goes. Empty = plain search links. */
window.PICK_WRAP = { shopee: "", lazada: "", ali: "", amazon: "" };
