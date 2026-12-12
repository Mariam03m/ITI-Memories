bootPage(({ config }) => {
  const projects = readCollection(config, "projects").filter((p) => p.status === "Completed");
  const students = readCollection(config, "students");
  const names = Object.fromEntries(students.map((s) => [s.id, s.name]));
  const grid = document.getElementById("showcase-grid");

  grid.innerHTML = projects.map((p) => {
    const team = (p.acceptedMemberIds || []).map((id) => names[id] || id).join(", ");
    return `
      <article class="card">
        <span class="badge badge-completed">Completed</span>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="text-muted" style="margin:0;">${escapeHtml(p.description)}</p>
        <div style="font-size:0.85rem;"><strong>Team:</strong> ${escapeHtml(team || "Intake Team")}</div>
        <div class="skill-list">
          ${(p.requiredSkills || []).map((sk) => `<span class="skill-chip">${escapeHtml(sk)}</span>`).join("")}
        </div>
      </article>
    `;
  }).join("") || `<p class="text-muted">No completed projects yet. Mark a project Completed in the Freelance Hub to see it here.</p>`;
});
