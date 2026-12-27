/* ==========================================================================
   ITI Memories - Students Directory (students.js)
   ========================================================================== */

bootPage(({ config }) => {
  /* ---------- 1. Elements ---------- */
  const students = loadList(config, "students");
  const grid = document.getElementById("students-grid");
  const searchInput = document.getElementById("student-search");

  /* ---------- 3. Render ---------- */
  function createStudentCard(s, activeId, loggedIn) {
    const activeBadge = loggedIn && s.id === activeId ? `<span class="badge badge-open">You</span>` : "";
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
        </div>
      </article>
    `;
  }

  function renderStudents() {
    const activeId = getActiveUser(config).id;
    const loggedIn = Boolean(localStorage.getItem(makeKey(config, "session")));
    const query = searchInput.value.trim().toLowerCase();

    const visible = students.filter((s) => {
      const searchText = `${s.name} ${s.track} ${(s.skills || []).join(" ")}`.toLowerCase();
      return searchText.includes(query);
    });

    renderList(grid, visible, (s) => createStudentCard(s, activeId, loggedIn), "No matching students.");
  }

  /* ---------- 4. Events ---------- */
  searchInput.addEventListener("input", renderStudents);

  /* ---------- 5. First render ---------- */
  renderStudents();
});
