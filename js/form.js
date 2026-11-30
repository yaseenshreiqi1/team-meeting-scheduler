const selectedDays = {}; // { sat: [{ from: "16:00", to: "19:00" }] }

function initForm() {
  const grid = document.getElementById("daysGrid");
  DAYS.forEach(day => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-btn";
    btn.textContent = day.label;
    btn.dataset.day = day.id;
    btn.addEventListener("click", () => toggleDay(day.id, btn));
    grid.appendChild(btn);
  });

  document.getElementById("availabilityForm").addEventListener("submit", handleSubmit);
}

function toggleDay(dayId, btn) {
  if (selectedDays[dayId]) {
    delete selectedDays[dayId];
    btn.classList.remove("active");
  } else {
    selectedDays[dayId] = [{ from: "16:00", to: "19:00" }];
    btn.classList.add("active");
  }
  renderSelectedDays();
}

function buildTimeSelect(selectedVal, onChange) {
  const sel = document.createElement("select");
  TIME_OPTIONS.forEach(t => {
    const opt = document.createElement("option");
    opt.value = t.val;
    opt.textContent = t.label;
    if (t.val === selectedVal) opt.selected = true;
    sel.appendChild(opt);
  });
  sel.addEventListener("change", e => onChange(e.target.value));
  return sel;
}

function renderSelectedDays() {
  const container = document.getElementById("selectedDaysContainer");
  const hint = document.getElementById("emptyHint");
  container.innerHTML = "";

  const activeDayIds = DAYS.map(d => d.id).filter(id => selectedDays[id]);
  hint.style.display = activeDayIds.length ? "none" : "block";

  activeDayIds.forEach(dayId => {
    const dayObj = DAYS.find(d => d.id === dayId);
    const section = document.createElement("div");
    section.className = "day-section";

    const header = document.createElement("div");
    header.className = "day-section-header";

    const title = document.createElement("span");
    title.className = "day-section-title";
    title.textContent = dayObj.label;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-slot-btn";
    addBtn.textContent = "+ فترة أخرى";
    addBtn.addEventListener("click", () => {
      selectedDays[dayId].push({ from: "19:00", to: "21:00" });
      renderSelectedDays();
    });

    header.appendChild(title);
    header.appendChild(addBtn);
    section.appendChild(header);

    selectedDays[dayId].forEach((slot, idx) => {
      const row = document.createElement("div");
      row.className = "slot-row";

      const fromWrap = document.createElement("div");
      fromWrap.className = "slot-field";
      fromWrap.innerHTML = "<span>من</span>";
      fromWrap.appendChild(buildTimeSelect(slot.from, val => { slot.from = val; }));

      const toWrap = document.createElement("div");
      toWrap.className = "slot-field";
      toWrap.innerHTML = "<span>إلى</span>";
      toWrap.appendChild(buildTimeSelect(slot.to, val => { slot.to = val; }));

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "remove-slot-btn";
      rmBtn.textContent = "×";
      rmBtn.title = "حذف الفترة";
      rmBtn.addEventListener("click", () => {
        selectedDays[dayId].splice(idx, 1);
        if (selectedDays[dayId].length === 0) {
          delete selectedDays[dayId];
          document.querySelector(`.day-btn[data-day="${dayId}"]`).classList.remove("active");
        }
        renderSelectedDays();
      });

      row.appendChild(fromWrap);
      row.appendChild(toWrap);
      row.appendChild(rmBtn);
      section.appendChild(row);
    });

    container.appendChild(section);
  });
}

function showMessage(text, type) {
  const el = document.getElementById("statusMsg");
  el.textContent = text;
  el.className = `msg ${type}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function handleSubmit(e) {
  e.preventDefault();
  const name = document.getElementById("memberName").value.trim();
  const notes = document.getElementById("notes").value.trim();
  const activeDayIds = Object.keys(selectedDays);

  if (!name) return showMessage("يرجى كتابة الاسم.", "err");
  if (activeDayIds.length === 0) return showMessage("يرجى اختيار يوم واحد على الأقل.", "err");

  for (const dayId of activeDayIds) {
    const dayLabel = DAYS.find(d => d.id === dayId).label;
    for (const slot of selectedDays[dayId]) {
      if (slot.from >= slot.to) {
        return showMessage(`تأكد من أن وقت البداية يسبق وقت النهاية في يوم ${dayLabel}.`, "err");
      }
    }
  }

  const summaryParts = DAYS
    .filter(d => selectedDays[d.id])
    .map(d => {
      const ranges = selectedDays[d.id]
        .map(s => `${formatTimeLabel(s.from)} - ${formatTimeLabel(s.to)}`)
        .join(" ، ");
      return `${d.label}: (${ranges})`;
    });

  const payload = {
    name,
    notes,
    slots: selectedDays,
    summary: summaryParts.join(" | ")
  };

  const btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "جاري الحفظ...";

  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    showMessage("تم حفظ أوقاتك بنجاح. إذا أردت تعديلها لاحقاً، أعد الإرسال بنفس الاسم.", "ok");
    document.getElementById("availabilityForm").reset();
    Object.keys(selectedDays).forEach(k => delete selectedDays[k]);
    document.querySelectorAll(".day-btn.active").forEach(b => b.classList.remove("active"));
    renderSelectedDays();
  } catch (err) {
    showMessage("حدث خطأ أثناء الإرسال، يرجى المحاولة مرة أخرى.", "err");
  } finally {
    btn.disabled = false;
    btn.textContent = "حفظ الأوقات";
  }
}