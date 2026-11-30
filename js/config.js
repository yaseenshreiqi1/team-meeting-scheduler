// استبدل الرابط التالي برابط Google Apps Script بعد النشر
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzdjY_KgOlCqNHKXIyFAhUM7B_U6FJdvqan4Zh35VwCxRy8i0Dojyase3MbIi1tKXS1/exec";

const DAYS = [
  { id: "sat", label: "السبت" },
  { id: "sun", label: "الأحد" },
  { id: "mon", label: "الإثنين" },
  { id: "tue", label: "الثلاثاء" },
  { id: "wed", label: "الأربعاء" },
  { id: "thu", label: "الخميس" },
  { id: "fri", label: "الجمعة" }
];

// توليد الساعات من 09:00 صباحاً حتى 09:00 مساءً بفارق 30 دقيقة
const TIME_OPTIONS = [];
for (let h = 9; h <= 21; h++) {
  for (let m of [0, 30]) {
    if (h === 21 && m > 0) continue; // التوقف عند 9:00 مساءً بالضبط
    const val = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const period = h < 12 ? "ص" : "م";
    const label = `${h12}:${String(m).padStart(2, "0")} ${period}`;
    TIME_OPTIONS.push({ val, label, mins: h * 60 + m });
  }
}

function formatTimeLabel(val) {
  const found = TIME_OPTIONS.find(t => t.val === val);
  return found ? found.label : val;
}