/* ==========================================================================
   ITI Memories - Students Directory & Demo Identity Switcher (students.js)
   ========================================================================== */

bootPage(({ config }) => {
  const students = readCollection(config, "students");
  const activeUser = getActiveUser(config);
  const grid = document.getElementById("students-grid");
  const searchInput = document.getElementById("student-search");
  const switcher = document.getElementById("demo-user-select");

  switcher.innerHTML = students.map((s) => `
    <option value="${escapeHtml(s.id)}" ${s.id === activeUser.id ? "selected" : ""}>
      Active Demo: ${escapeHtml(s.name)} (Not real login)
    </option>
  `).join("");

  switcher.addEventListener("change", () => {
    setActiveUserId(config, switcher.value);
    renderSharedChrome(config);
    renderStudents();
  });

  function renderStudents() {
    const currentId = getActiveUser(config).id;
    const q = searchInput.value.trim().toLowerCase();
    const list = students.filter((s) => {
      if (!q) return true;
      return `${s.name} ${s.track} ${(s.skills || []).join(" ")}`.toLowerCase().includes(q);
    });

    grid.innerHTML = list.map((s) => {
      const isCurrent = s.id === currentId;
      return `
        <article class="card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="badge badge-type">${escapeHtml(s.track)}</span>
            ${isCurrent ? `<span class="badge badge-open">Active Demo</span>` : ""}
          </div>
          <h3>${escapeHtml(s.name)}</h3>
          <p class="text-muted" style="margin:0;">${escapeHtml(s.bio)}</p>
          <div class="skill-list">
            ${(s.skills || []).map((sk) => `<span class="skill-chip">${escapeHtml(sk)}</span>`).join("")}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; font-size:0.84rem;">
            <span class="text-muted">Birthday: ${escapeHtml(s.birthDate)}</span>
            <button class="btn btn-secondary btn-small" data-select-stu="${s.id}">Use Demo Profile</button>
          </div>
        </article>
      `;
    }).join("") || `<p class="text-muted">No matching students.</p>`;
  }

  searchInput.addEventListener("input", renderStudents);
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-select-stu]");
    if (!btn) return;
    setActiveUserId(config, btn.getAttribute("data-select-stu"));
    switcher.value = btn.getAttribute("data-select-stu");
    renderSharedChrome(config);
    renderStudents();
  });

  renderStudents();
});
