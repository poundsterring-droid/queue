// ฟังก์ชันที่ใช้ร่วมกันทุกหน้า
const APP = window.APP_CONFIG;
const sb = supabase.createClient(APP.SUPABASE_URL, APP.SUPABASE_ANON_KEY);

const STATUS_TH = {
  waiting: 'รอคิว',
  confirmed: 'รับคิวแล้ว',
  called: 'ถึงคิวแล้ว',
  done: 'เสร็จแล้ว',
  cancelled: 'ยกเลิกแล้ว',
  skipped: 'ข้ามคิว'
};

const $ = (id) => document.getElementById(id);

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

function saveMyQueue(id) {
  storeSet('myQueue', JSON.stringify({ id, date: todayBangkok() }));
}
function getMyQueue() {
  try {
    const v = JSON.parse(storeGet('myQueue'));
    return v && v.date === todayBangkok() ? v.id : null;
  } catch (e) { return null; }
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
