/* ==========================================================================
   ITI Memories - Birthday Corner Controller (birthday.js)
   ========================================================================== */

bootPage(({ config }) => {
  const students = readCollection(config, "students");
  const activeUser = getActiveUser(config);
  const now = new Date();
  const todayStr = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const wishesKey = `${config.storageKeyPrefix || "iti_memories_"}birthday_wishes`;

  const todayBox = document.getElementById("today-birthdays");
  const todays = students.filter((s) => s.birthDate === todayStr);
  todayBox.innerHTML = todays.length
    ? `<h2>Today's Celebrations (${todayStr})</h2><p>${todays.map((s) => `<strong>${escapeHtml(s.name)}</strong>`).join(", ")}</p>`
    : `<h2>Today's Date: ${todayStr}</h2><p class="text-muted">No student birthdays match today's MM-DD in the current list.</p>`;

  const recipientSelect = document.getElementById("wish-recipient");
  recipientSelect.innerHTML = students.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");

  const wishesListEl = document.getElementById("wishes-list");
  function renderWishes() {
    const wishes = JSON.parse(localStorage.getItem(wishesKey) || "[]");
    wishesListEl.innerHTML = wishes.map((w) => `<div>• <strong>${escapeHtml(w.from)}</strong> → <strong>${escapeHtml(w.to)}</strong>: ${escapeHtml(w.text)}</div>`).join("");
  }

  document.getElementById("wish-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = document.getElementById("wish-text").value.trim();
    if (!text) return;
    const wishes = JSON.parse(localStorage.getItem(wishesKey) || "[]");
    wishes.unshift({ from: activeUser.name, to: recipientSelect.value, text });
    localStorage.setItem(wishesKey, JSON.stringify(wishes));
    e.target.reset();
    renderWishes();
  });

  const sorted = [...students].sort((a, b) => a.birthDate.localeCompare(b.birthDate));
  document.getElementById("birthdays-list").innerHTML = sorted.map((s) => `
    <article class="card">
      <span class="badge badge-type">${escapeHtml(s.birthDate)}</span>
      <h3>${escapeHtml(s.name)}</h3>
      <p class="text-muted" style="margin:0;">${escapeHtml(s.track)}</p>
    </article>
  `).join("");

  renderWishes();
});
