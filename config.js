// ===== ตั้งค่าระบบ — แก้แค่ไฟล์นี้ไฟล์เดียว =====
window.APP_CONFIG = {
  // เอามาจาก Supabase > Project Settings > API (หรือ API Keys)
  SUPABASE_URL: 'https://bcnjlfddhhadpztxhryx.supabase.co',
  // ใช้ anon key หรือ publishable key (ขึ้นต้นด้วย sb_publishable_) เท่านั้น
  // ห้ามใส่ service_role / secret key เด็ดขาด
  SUPABASE_ANON_KEY: 'sb_publishable_cqoepG9UlIk8CyMmNRlS5A_kogNmJpq',

  // ชื่อร้าน/งาน ที่แสดงบนหน้าเว็บ
  SHOP_NAME: 'กิจกรรมวันเด็ก 🎈',

  // แจ้งเตือนผู้ลงทะเบียนเมื่อเหลือคิวก่อนหน้าไม่เกินกี่คิว
  NOTIFY_WHEN_AHEAD: 3,

  // หน้าสถานะคิวเช็กข้อมูลใหม่ทุกกี่วินาที
  POLL_SECONDS: 5
};
