/* ==========================================================================
   ITI Memories - Birthday Corner Controller (birthday.js)
   Wishes are stored in the "wishes" collection, so they are included
   in Export / Import / Reset on the Setup page.
   ========================================================================== */

bootPage(({ config }) => {
  /* ---------- 1. Data & elements ---------- */
  const students = loadList(config, "students");
  const activeUser = getActiveUser(config);
  const today = getTodayMMDD();

  const todayBox = document.getElementById("today-birthdays");
  const recipientSelect = document.getElementById("wish-recipient");
  const wishesListEl = document.getElementById("wishes-list");

  /* ---------- 2. Today's birthdays ---------- */
  const todays = students.filter((s) => s.birthDate === today);
  if (todays.length > 0) {
    const nameList = todays.map((s) => `<strong>${escapeHtml(s.name)}</strong>`).join(", ");
    todayBox.innerHTML = `<h2>Today's Celebrations (${today})</h2><p>${nameList}</p>`;
  } else {
    todayBox.innerHTML = `<h2>Today's Date: ${today}</h2><p class="text-muted">No student birthdays match today's MM-DD in the current list.</p>`;
  }

  /* ---------- 3. Wishes ---------- */
  recipientSelect.innerHTML = students
    .map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`)
    .join("");

  function renderWishes() {
    renderList(
      wishesListEl,
      loadList(config, "wishes"),
      (w) => `<div>• <strong>${escapeHtml(w.from)}</strong> → <strong>${escapeHtml(w.to)}</strong>: ${escapeHtml(w.text)}</div>`,
      "No wishes yet. Be the first!"
    );
  }

  document.getElementById("wish-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = getValue("wish-text");
    if (!text) return;

    const wishes = loadList(config, "wishes");
    wishes.unshift({ id: createId("wish"), from: activeUser.name, to: recipientSelect.value, text });

    if (saveList(config, "wishes", wishes)) {
      event.target.reset();
      showToast("Wish posted! 🎂");
      renderWishes();
    }
  });

  /* ---------- 4. All birthdays sorted by MM-DD ---------- */
  const sorted = [...students].sort((a, b) => a.birthDate.localeCompare(b.birthDate));
  renderList(
    document.getElementById("birthdays-list"),
    sorted,
    (s) => `
      <article class="card">
        <span class="badge badge-type">${escapeHtml(s.birthDate)}</span>
        <h3>${escapeHtml(s.name)}</h3>
        <p class="text-muted no-margin">${escapeHtml(s.track)}</p>
      </article>
    `,
    "No students yet."
  );

  renderWishes();
});
