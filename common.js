// ฟังก์ชันที่ใช้ร่วมกันทุกหน้า
const APP = window.APP_CONFIG;
const sb = supabase.createClient(APP.SUPABASE_URL, APP.SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);

const PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น', 'จันทบุรี',
  'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด',
  'ตาก', 'นครนายก', 'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์',
  'นนทบุรี', 'นราธิวาส', 'น่าน', 'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์',
  'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร',
  'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต', 'มหาสารคาม', 'มุกดาหาร',
  'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี', 'ลพบุรี', 'ลำปาง',
  'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ', 'สมุทรสงคราม',
  'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี',
  'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์',
  'อุทัยธานี', 'อุบลราชธานี'
];

function ageText(a) {
  if (a === null || a === undefined) return '';
  if (a === 0) return 'ต่ำกว่า 1 ปี';
  if (a >= 16) return '16 ปีขึ้นไป';
  return a + ' ปี';
}

function todayBangkok() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function showMsg(text) {
  const m = $('msg');
  if (m) m.textContent = text;
}

// localStorage อาจใช้ไม่ได้ในบางเบราว์เซอร์ จึงครอบ try/catch
function storeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function storeSet(key, val) {
  try { localStorage.setItem(key, val); } catch (e) { /* ignore */ }
}

// เก็บได้หลายคิวต่อเครื่อง (ผู้ปกครองที่มีลูกหลายคน)
function getMyQueues() {
  try {
    const v = JSON.parse(storeGet('myQueues'));
    if (v && v.date === todayBangkok() && Array.isArray(v.ids)) return v.ids;
  } catch (e) {}
  try { // รูปแบบเก่า (คิวเดียว)
    const o = JSON.parse(storeGet('myQueue'));
    if (o && o.date === todayBangkok() && o.id) return [o.id];
  } catch (e) {}
  return [];
}
function saveMyQueue(id) {
  const ids = getMyQueues();
  if (!ids.includes(id)) ids.push(id);
  storeSet('myQueues', JSON.stringify({ date: todayBangkok(), ids }));
}
function getMyQueue() {
  const ids = getMyQueues();
  return ids.length ? ids[ids.length - 1] : null;
}

// ย่อรูปก่อนอัปโหลด ให้ส่งเร็วและประหยัดพื้นที่
function compressImage(file, maxSize = 1280, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let w = img.naturalWidth, h = img.naturalHeight;
      const scale = Math.min(1, maxSize / Math.max(w, h));
      w = Math.round(w * scale); h = Math.round(h * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('ย่อรูปไม่สำเร็จ'))), 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('อ่านรูปไม่ได้')); };
    img.src = url;
  });
}

// เสียงแจ้งเตือน (ต้องให้ผู้ใช้แตะปุ่มก่อน 1 ครั้ง เบราว์เซอร์จึงยอมให้เล่นเสียง)
let audioCtx = null;
async function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    await audioCtx.resume();
    return true;
  } catch (e) { return false; }
}
function beep(times = 3) {
  if (!audioCtx) return;
  for (let i = 0; i < times; i++) {
    const t = audioCtx.currentTime + i * 0.35;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = 880;
    o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.start(t); o.stop(t + 0.3);
  }
}

// ทำให้ชื่อแท็บกะพริบ เวลามีเรื่องต้องดู
const BASE_TITLE = document.title;
let flashTimer = null;
function flashTitle(text) {
  clearInterval(flashTimer);
  let on = false;
  flashTimer = setInterval(() => { document.title = (on = !on) ? '🔔 ' + text : BASE_TITLE; }, 1000);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { clearInterval(flashTimer); document.title = BASE_TITLE; }
});
