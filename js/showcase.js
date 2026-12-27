/* ==========================================================================
   ITI Memories - Project Showcase (showcase.js)
   Shows completed projects. The owner can add code and live demo links.
   ========================================================================== */

bootPage(({ config }) => {
  const activeUser = getActiveUser(config);
  const names = buildNameLookup(loadList(config, "students"));
  const grid = document.getElementById("showcase-grid");

  // Allow only web addresses. This blocks dangerous "javascript:" links.
  const isWebLink = (url) => /^https?:\/\/\S+$/i.test(url);

  // Optional links: only shown when the project has them.
  function createLinks(p) {
    let html = "";
    if (isWebLink(p.repoUrl || "")) html += `<a class="btn btn-secondary btn-small" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Code ↗</a>`;
    if (isWebLink(p.liveUrl || "")) html += `<a class="btn btn-primary btn-small" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`;
    return html ? `<div class="button-row">${html}</div>` : "";
  }

  // Only the owner gets this form. <details> opens and closes without JavaScript.
  function createLinkForm(p) {
    if (p.ownerId !== activeUser.id) return "";
    return `
      <details>
        <summary class="small-text">Add or edit links</summary>
        <form class="form-grid" data-proj="${escapeHtml(p.id)}" novalidate>
          <input name="repo" type="url" aria-label="Code link" placeholder="https://github.com/..." value="${escapeHtml(p.repoUrl || "")}" />
          <input name="live" type="url" aria-label="Live demo link" placeholder="https://your-demo-link" value="${escapeHtml(p.liveUrl || "")}" />
          <button class="btn btn-secondary btn-small fit-content" type="submit">Save links</button>
        </form>
      </details>`;
  }

  function renderShowcase() {
    renderList(
      grid,
      loadList(config, "projects").filter((p) => p.status === "Completed"),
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
            ${createLinkForm(p)}
          </article>
        `;
      },
      "No completed projects yet. Mark a project Completed in the Freelance Hub to see it here."
    );
  }

  // One listener saves the links for any card.
  grid.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const repoUrl = form.elements.repo.value.trim();
    const liveUrl = form.elements.live.value.trim();

    // An empty box is fine: it removes that link.
    if ((repoUrl && !isWebLink(repoUrl)) || (liveUrl && !isWebLink(liveUrl))) {
      showToast("Links must start with http:// or https://", "error");
      return;
    }

    const projects = loadList(config, "projects");
    const project = projects.find((p) => p.id === form.dataset.proj);
    if (!project || project.ownerId !== activeUser.id) return;

    project.repoUrl = repoUrl;
    project.liveUrl = liveUrl;
    if (saveList(config, "projects", projects)) {
      showToast("Links saved.");
      renderShowcase();
    }
  });

  renderShowcase();
});