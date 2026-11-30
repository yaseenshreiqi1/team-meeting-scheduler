function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function minsToLabel(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const period = h < 12 ? "ص" : "م";
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function getLevelClass(percent) {
  if (percent >= 80) return "level-high";
  if (percent >= 50) return "level-mid";
  return "level-low";
}

async function loadResults() {
  const subtitle = document.getElementById("resultsSubtitle");
  const statsGrid = document.getElementById("statsGrid");
  const bestList = document.getElementById("bestSlotsList");
  const daysStatsList = document.getElementById("daysStatsList");
  const membersList = document.getElementById("membersList");
  const refreshBtn = document.getElementById("refreshBtn");

  if (refreshBtn) {
    refreshBtn.disabled = true;
    refreshBtn.textContent = "جاري التحديث...";
  }

  try {
    const res = await fetch(SCRIPT_URL);
    const rows = await res.json();
    const total = rows.length;

    subtitle.textContent = `إجمالي المشاركين: ${total}`;

    if (!total) {
      statsGrid.style.display = "none";
      bestList.innerHTML = `<p class="empty-hint">لا توجد إجابات مسجلة بعد.</p>`;
      daysStatsList.innerHTML = `<p class="empty-hint">لا توجد بيانات بعد.</p>`;
      membersList.innerHTML = `<p class="empty-hint">لا توجد إجابات مسجلة بعد.</p>`;
      return;
    }

    // 1. عرض إجابات الأعضاء
    membersList.innerHTML = rows.map(r => `
      <div class="member-row">
        <div class="member-name">${r.name}</div>
        <div class="member-times">${r.summary}</div>
        ${r.notes ? `<div class="member-times">ملاحظة: ${r.notes}</div>` : ""}
      </div>
    `).join("");

    // 2. حساب إحصائيات الأيام + تقاطع الفترات
    const overlaps = [];
    const dayStats = [];

    DAYS.forEach(day => {
      const buckets = {};
      const availableMembersOnDay = new Set();

      rows.forEach(r => {
        const daySlots = (r.slots && r.slots[day.id]) || [];
        if (daySlots.length > 0) availableMembersOnDay.add(r.name);

        const memberMins = new Set();
        daySlots.forEach(s => {
          for (let t = toMinutes(s.from); t < toMinutes(s.to); t += 30) {
            memberMins.add(t);
          }
        });

        memberMins.forEach(t => {
          if (!buckets[t]) buckets[t] = [];
          buckets[t].push(r.name);
        });
      });

      const dayCount = availableMembersOnDay.size;
      const dayPercent = Math.round((dayCount / total) * 100);
      dayStats.push({
        label: day.label,
        count: dayCount,
        percent: dayPercent,
        names: Array.from(availableMembersOnDay)
      });

      // دمج الشرائح المتتالية بنفس الأعضاء
      const times = Object.keys(buckets).map(Number).sort((a, b) => a - b);
      let current = null;
      times.forEach(t => {
        const namesKey = buckets[t].slice().sort().join(",");
        if (current && current.end === t && current.key === namesKey) {
          current.end = t + 30;
        } else {
          if (current) overlaps.push(current);
          current = {
            day: day.label,
            start: t,
            end: t + 30,
            count: buckets[t].length,
            percent: Math.round((buckets[t].length / total) * 100),
            names: buckets[t],
            key: namesKey
          };
        }
      });
      if (current) overlaps.push(current);
    });

    // ترتيب الفترات حسب: أعلى عدد أعضاء، ثم أطول مدة
    overlaps.sort((a, b) => b.count - a.count || (b.end - b.start) - (a.end - a.start));

    // ترتيب الأيام حسب الأكثر احتمالية
    const sortedDays = dayStats.slice().sort((a, b) => b.count - a.count);

    // 3. تعبئة بطاقات التوصية العليا
    statsGrid.style.display = "grid";

    if (overlaps.length > 0) {
      const topSlot = overlaps[0];
      document.getElementById("bestTimeStat").textContent =
        `${topSlot.day} (${minsToLabel(topSlot.start)} – ${minsToLabel(topSlot.end)})`;
      document.getElementById("bestTimeSub").textContent =
        `يناسب ${topSlot.count} من ${total} أعضاء (${topSlot.percent}%)`;
    }

    if (sortedDays.length > 0 && sortedDays[0].count > 0) {
      const topDay = sortedDays[0];
      document.getElementById("bestDayStat").textContent = topDay.label;
      document.getElementById("bestDaySub").textContent =
        `متاح فيه ${topDay.count} من ${total} أعضاء (${topDay.percent}%)`;
    }

    // 4. عرض أفضل 8 فترات مشتركة مع الألوان
    const topSlots = overlaps.slice(0, 8);
    bestList.innerHTML = topSlots.map(item => {
      const lvl = getLevelClass(item.percent);
      return `
        <div class="best-item ${lvl}">
          <div>
            <div class="best-title">${item.day}: ${minsToLabel(item.start)} – ${minsToLabel(item.end)}</div>
            <div class="member-times">${item.names.join("، ")}</div>
          </div>
          <span class="badge ${lvl}">${item.count}/${total} (${item.percent}%)</span>
        </div>
      `;
    }).join("");

    // 5. عرض شريط إحصائيات الأيام
    daysStatsList.innerHTML = dayStats.map(d => {
      const lvl = getLevelClass(d.percent);
      return `
        <div class="day-stat-row">
          <div class="day-stat-top">
            <span><strong>${d.label}</strong></span>
            <span class="member-times">${d.count} / ${total} (${d.percent}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${lvl}" style="width: ${d.percent}%;"></div>
          </div>
        </div>
      `;
    }).join("");

  } catch (err) {
    subtitle.textContent = "تعذر تحميل النتائج. تأكد من صحة رابط Apps Script.";
  } finally {
    if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.textContent = "تحديث";
    }
  }
}