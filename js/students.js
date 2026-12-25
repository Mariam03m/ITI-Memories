/* ==========================================================================
   ITI Memories - Students Directory & Demo Identity Switcher (students.js)
   "Use Demo Profile" only changes who you ACT as in this browser.
   It is NOT a real login.
   ========================================================================== */

bootPage(({ config }) => {
  /* ---------- 1. Elements ---------- */
  const students = loadList(config, "students");
  const grid = document.getElementById("students-grid");
  const searchInput = document.getElementById("student-search");
  const switcher = document.getElementById("demo-user-select");

  /* ---------- 2. Demo identity ---------- */
  function fillSwitcher() {
    const activeId = getActiveUser(config).id;
    switcher.innerHTML = students.map((s) => `
      <option value="${escapeHtml(s.id)}" ${s.id === activeId ? "selected" : ""}>
        Active Demo: ${escapeHtml(s.name)} (Not real login)
      </option>
    `).join("");
  }

  // Saves the chosen demo student, refreshes the header pill and the cards.
  function switchDemoUser(studentId) {
    setActiveUserId(config, studentId);
    switcher.value = studentId;
    renderSharedChrome(config);
    renderStudents();
    showToast("Demo profile switched (not a real login).");
  }

  /* ---------- 3. Render ---------- */
  function createStudentCard(s, activeId) {
    const activeBadge = s.id === activeId ? `<span class="badge badge-open">Active Demo</span>` : "";
    return `
      <article class="card">
        <div class="student-portrait">
          <span class="student-monogram" aria-hidden="true">${escapeHtml(getInitials(s.name))}</span>
          <div class="student-identity">
            <h3>${escapeHtml(s.name)}</h3>
            <p class="student-track text-muted small-text">${escapeHtml(s.track)}</p>
          </div>
          ${activeBadge}
        </div>
        <p class="text-muted no-margin">${escapeHtml(s.bio)}</p>
        ${s.quote ? `<blockquote class="yearbook-quote">“${escapeHtml(s.quote)}”</blockquote>` : ""}
        <div class="skill-list">${createSkillChips(s.skills)}</div>
        <div class="card-footer-row small-text">
          <span class="text-muted">Birthday: ${escapeHtml(s.birthDate)}</span>
          <button class="btn btn-secondary btn-small" data-select-stu="${escapeHtml(s.id)}">Use Demo Profile</button>
        </div>
      </article>
    `;
  }

  function renderStudents() {
    const activeId = getActiveUser(config).id;
    const query = searchInput.value.trim().toLowerCase();

    const visible = students.filter((s) => {
      const searchText = `${s.name} ${s.track} ${(s.skills || []).join(" ")}`.toLowerCase();
      return searchText.includes(query);
    });

    renderList(grid, visible, (s) => createStudentCard(s, activeId), "No matching students.");
  }

  /* ---------- 4. Events ---------- */
  switcher.addEventListener("change", () => switchDemoUser(switcher.value));
  searchInput.addEventListener("input", renderStudents);

  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-select-stu]");
    if (btn) switchDemoUser(btn.dataset.selectStu);
  });

  /* ---------- 5. First render ---------- */
  fillSwitcher();
  renderStudents();
});
