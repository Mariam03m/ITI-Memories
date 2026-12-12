/* ==========================================================================
   ITI Memories - Project Showcase (showcase.js)
   Shows only projects whose status is "Completed" in the Freelance Hub.
   ========================================================================== */

bootPage(({ config }) => {
  const names = buildNameLookup(loadList(config, "students"));
  const completed = loadList(config, "projects").filter((p) => p.status === "Completed");

  // Optional links: only shown when the project has them.
  function createLinks(p) {
    let html = "";
    if (p.repoUrl) html += `<a class="btn btn-secondary btn-small" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Code ↗</a>`;
    if (p.liveUrl) html += `<a class="btn btn-primary btn-small" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`;
    return html ? `<div class="button-row">${html}</div>` : "";
  }

  renderList(
    document.getElementById("showcase-grid"),
    completed,
    (p) => {
      const team = (p.acceptedMemberIds || []).map((id) => getStudentName(names, id)).join(", ");
      return `
        <article class="card">
          <span class="badge badge-completed">Completed</span>
          <h3>${escapeHtml(p.title)}</h3>
          <p class="text-muted no-margin">${escapeHtml(p.description)}</p>
          <div class="small-text"><strong>Team:</strong> ${escapeHtml(team || "Intake Team")}</div>
          <div class="skill-list">${createSkillChips(p.requiredSkills)}</div>
          ${createLinks(p)}
        </article>
      `;
    },
    "No completed projects yet. Mark a project Completed in the Freelance Hub to see it here."
  );
});
