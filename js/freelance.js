/* ==========================================================================
   ITI Memories - Freelance Collaboration Hub (freelance.js)
   Flow: post project -> classmates apply -> owner accepts/rejects
         -> owner marks "Completed" -> project appears in Showcase.
   All requests are SIMULATED and saved only in this browser.
   ========================================================================== */

// "5d 3h left" text shown on each project card.
function getDeadlineText(deadlineIso) {
  if (Number.isNaN(new Date(deadlineIso).getTime())) return "No deadline";
  const left = getTimeLeft(deadlineIso);
  if (!left) return "Deadline passed";
  return `${left.days}d ${left.hours}h left`;
}

// Picks the CSS badge colour class for a status.
function statusBadgeClass(status) {
  if (status === "Open") return "badge-open";
  if (status === "In Progress") return "badge-progress";
  return "badge-completed";
}

// Members accepted in the app + people the owner found somewhere else.
function getFoundCount(proj) {
  return (proj.acceptedMemberIds || []).length + (proj.outsideCount || 0);
}

bootPage(({ config }) => {
  // Remove demo projects that this browser saved earlier (ids proj_101 to proj_109).
  const saved = loadList(config, "projects");
  const real = saved.filter((p) => !/^proj_10[1-9]$/.test(p.id));
  if (real.length !== saved.length) saveList(config, "projects", real);

  /* ---------- 1. State & elements ---------- */
  let activeTab = "all"; // "all" or "mine"
  let editingId = null;  // id of the project being edited, or null when adding
  let openId = null;     // id of my card that is showing its buttons
  const activeUser = getActiveUser(config);
  const names = buildNameLookup(loadList(config, "students"));
  const userSkills = activeUser.skills || [];

  const container = document.getElementById("projects-container");
  const searchInput = document.getElementById("search-input");
  const statusFilter = document.getElementById("status-filter");
  const typeFilter = document.getElementById("type-filter");
  const matchToggle = document.getElementById("skill-match-toggle");
  const form = document.getElementById("add-project-form");

  // Default deadline for new projects: 14 days from now (format needed by datetime-local).
  const defaultDeadline = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 16);
  document.getElementById("proj-deadline").value = defaultDeadline;

  /* ---------- 2. Filtering ---------- */

  // Returns true if the project should be visible with the current filters.
  function passesFilters(proj) {
    const accepted = proj.acceptedMemberIds || [];
    const pending = proj.pendingApplicantIds || [];

    // "My Projects" tab: only projects I own, joined, or applied to.
    if (activeTab === "mine") {
      const involved = proj.ownerId === activeUser.id || accepted.includes(activeUser.id) || pending.includes(activeUser.id);
      if (!involved) return false;
    }

    if (statusFilter.value !== "ALL" && proj.status !== statusFilter.value) return false;
    if (typeFilter.value !== "ALL" && proj.collaborationType !== typeFilter.value) return false;

    if (matchToggle.checked) {
      const userSkillsLower = userSkills.map((sk) => sk.toLowerCase());
      const hasMatch = (proj.requiredSkills || []).some((sk) => userSkillsLower.includes(sk.toLowerCase()));
      if (!hasMatch) return false;
    }

    const query = searchInput.value.trim().toLowerCase();
    if (query) {
      const searchText = `${proj.title} ${proj.description} ${(proj.requiredSkills || []).join(" ")}`.toLowerCase();
      if (!searchText.includes(query)) return false;
    }

    return true;
  }

  /* ---------- 3. Card building ---------- */

  // The owner sees Accept / Reject buttons for each pending applicant.
  function createPendingList(proj) {
    const pending = proj.pendingApplicantIds || [];
    if (proj.ownerId !== activeUser.id || openId !== proj.id || pending.length === 0) return "";

    const rows = pending.map((stuId) => `
      <div class="applicant-row">
        <span>Applicant: <strong>${escapeHtml(getStudentName(names, stuId))}</strong></span>
        <span class="button-row">
          <button class="btn btn-primary btn-small" data-action="accept" data-proj="${proj.id}" data-stu="${stuId}">Accept</button>
          <button class="btn btn-secondary btn-small" data-action="reject" data-proj="${proj.id}" data-stu="${stuId}">Reject</button>
        </span>
      </div>
    `).join("");

    return `<div class="pending-box"><strong class="small-text">Pending Requests:</strong>${rows}</div>`;
  }

  // Decides which button/badge to show at the bottom of a card.
  function createOwnerButtons(proj) {
    return `
      <button class="btn btn-secondary btn-small" type="button" data-action="edit" data-proj="${escapeHtml(proj.id)}">Edit</button>
      <button class="btn btn-secondary btn-small" type="button" data-action="delete" data-proj="${escapeHtml(proj.id)}">Delete</button>
    `;
  }

  function createActionArea(proj) {
    const accepted = proj.acceptedMemberIds || [];
    const pending = proj.pendingApplicantIds || [];

    if (proj.ownerId === activeUser.id) {
      if (proj.status === "Completed") {
      return createOwnerButtons(proj);      }
      return `${createOwnerButtons(proj)}<button class="btn btn-secondary btn-small" data-action="complete" data-proj="${proj.id}">Complete &amp; Send to Showcase</button>`;
    }
    if (accepted.includes(activeUser.id)) {
      return `<span class="badge badge-open">Your request: Accepted</span>`;
    }
    if (pending.includes(activeUser.id)) {
      return `<span class="badge badge-progress">Your request: Pending</span>`;
    }
    if ((proj.rejectedApplicantIds || []).includes(activeUser.id)) {
      return `<span class="badge badge-completed">Your request: Rejected</span>`;
    }

    const slotsFull = getFoundCount(proj) >= proj.slotsTotal;
const disabled = proj.status === "Completed" || slotsFull ? "disabled" : "";    const label = slotsFull ? "Slots Full" : "Apply to Collaborate";
    return `<button class="btn btn-primary btn-small" data-action="apply" data-proj="${proj.id}" ${disabled}>${label}</button>`;
  }

  // Yellow label on my own card: how many requests are waiting.
  function createRequestLabel(proj) {
    const count = (proj.pendingApplicantIds || []).length;
    if (proj.ownerId !== activeUser.id || count === 0) return "";
    return `<span class="badge badge-progress">${count} ${count === 1 ? "request" : "requests"}</span>`;
  }

  function createProjectCard(proj) {
    const foundCount = getFoundCount(proj);
    const percent = Math.min(100, Math.round((foundCount / Math.max(1, proj.slotsTotal)) * 100));

    return `
      <article class="card project-card ${proj.ownerId === activeUser.id ? "is-mine" : ""}"
        data-card="${escapeHtml(proj.id)}" ${proj.ownerId === activeUser.id ? `tabindex="0" aria-expanded="${openId === proj.id}"` : ""}>
        <div class="card-top-row">
          <div>
            ${proj.ownerId === activeUser.id ? `<span class="badge badge-mine">Your project</span>` : ""}
            <span class="badge ${statusBadgeClass(proj.status)}">${escapeHtml(proj.status)}</span>
            <span class="badge badge-type ${proj.collaborationType === "Paid" ? "project-type-paid" : ""}">${escapeHtml(proj.collaborationType)}</span>
          </div>
          <span class="project-deadline text-muted small-text">
            <span class="laptop-mark" aria-hidden="true"></span>
            <span>${escapeHtml(getDeadlineText(proj.deadline))}</span>
          </span>
        </div>

        <h3>${escapeHtml(proj.title)}</h3>
        <p class="text-muted no-margin">${escapeHtml(proj.description)}</p>
        <div class="text-muted small-text">Posted by <strong>${escapeHtml(getStudentName(names, proj.ownerId))}</strong></div>

        <div class="skill-list">${createSkillChips(proj.requiredSkills, userSkills)}</div>

        <div>
          <div class="card-top-row small-text">
            <strong>${foundCount} of ${proj.slotsTotal} found</strong>
            <span>${percent}%</span>
          </div>
          <progress class="slot-progress" max="100" value="${percent}" aria-label="Team slots filled: ${percent}%"></progress>
        </div>

        ${createPendingList(proj)}

        <div class="card-actions">${createRequestLabel(proj)}${
          proj.ownerId === activeUser.id && openId !== proj.id
            ? `<span class="text-muted small-text">Press to manage</span>`
            : createActionArea(proj)
        }</div>
      </article>
    `;
  }

  /* ---------- Add / edit form ---------- */

  // Sets the popup title and button text for "add" or "edit".
  function setFormMode(projectId) {
    editingId = projectId;
    document.getElementById("modal-title").textContent = projectId ? "Edit Project" : "Post a Freelance Project";
    form.querySelector('button[type="submit"]').textContent = projectId ? "Save Changes" : "Publish Project";
    form.reset();
    document.getElementById("proj-deadline").value = defaultDeadline;
    showFormError("proj-form-error", "");
  }

  // Fills the form with the project's current values, then opens the popup.
  function openEditForm(proj) {
    setFormMode(proj.id);
    document.getElementById("proj-title").value = proj.title;
    document.getElementById("proj-desc").value = proj.description;
    document.getElementById("proj-skills").value = (proj.requiredSkills || []).join(", ");
    document.getElementById("proj-slots").value = proj.slotsTotal;
    document.getElementById("proj-type").value = proj.collaborationType;
    document.getElementById("proj-status").value = proj.status;
    document.getElementById("proj-found").value = getFoundCount(proj);
    document.getElementById("proj-deadline").value = (proj.deadline || "").slice(0, 16);
    openModal("project-modal");
  }

  /* ---------- 4. Render ---------- */
  function renderProjects() {
    const visible = loadList(config, "projects").filter(passesFilters);
    renderList(container, visible, createProjectCard, "No freelance projects match your current filter.");
  }

  // Pressing my own card shows or hides its buttons.
  function toggleCard(card) {
    if (!card || !card.classList.contains("is-mine")) return;
    const id = card.dataset.card;
    openId = openId === id ? null : id;
    renderProjects();
    // Rendering makes new cards, so put keyboard focus back.
    container.querySelector(`[data-card="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }

  container.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".is-mine")) {
      event.preventDefault();
      toggleCard(event.target);
    }
  });

  /* ---------- 5. Card button clicks (one listener for all cards = event delegation) ---------- */
  container.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) {
      toggleCard(event.target.closest("[data-card]"));
      return;
    }

    const action = btn.dataset.action;
    const stuId = btn.dataset.stu;
    const projects = loadList(config, "projects");
    const proj = projects.find((p) => p.id === btn.dataset.proj);
    if (!proj) return;

    // Edit and delete are only for the owner.
    if (action === "edit" || action === "delete") {
      if (proj.ownerId !== activeUser.id) return;
      if (action === "edit") {
        openEditForm(proj);
        return;
      }
      if (!window.confirm(`Delete "${proj.title}"? This cannot be undone.`)) return;
      if (saveList(config, "projects", projects.filter((p) => p.id !== proj.id))) {
        showToast("Project deleted.");
        renderProjects();
      }
      return;
    }

    proj.pendingApplicantIds = proj.pendingApplicantIds || [];
    proj.acceptedMemberIds = proj.acceptedMemberIds || [];

    if (action === "apply") {
      if (!proj.pendingApplicantIds.includes(activeUser.id)) {
        proj.pendingApplicantIds.push(activeUser.id);
      }
      showToast("Request sent (simulated, saved in this browser).");
    } else if (action === "accept") {
      proj.pendingApplicantIds = proj.pendingApplicantIds.filter((id) => id !== stuId);
      if (getFoundCount(proj) >= proj.slotsTotal) {
        showToast("The team is already full.", "error");
        return;
      }
      proj.acceptedMemberIds.push(stuId);
      // Stay "Open" until every slot is filled.
      if (proj.status === "Open" && getFoundCount(proj) >= proj.slotsTotal) proj.status = "In Progress";
      showToast(`${getStudentName(names, stuId)} joined the team.`);
    } else if (action === "reject") {
      proj.rejectedApplicantIds = [...(proj.rejectedApplicantIds || []), stuId];
      proj.pendingApplicantIds = proj.pendingApplicantIds.filter((id) => id !== stuId);
    } else if (action === "complete") {
      proj.status = "Completed";
      showToast("Project moved to the Showcase!");
    }

    saveList(config, "projects", projects);
    renderProjects();
  });

  /* ---------- 6. Tabs & filters ---------- */
  setupTabs(document.getElementById("project-tabs"), (tab) => {
    activeTab = tab;
    renderProjects();
  });

  searchInput.addEventListener("input", renderProjects);
  statusFilter.addEventListener("change", renderProjects);
  typeFilter.addEventListener("change", renderProjects);
  matchToggle.addEventListener("change", renderProjects);

  /* ---------- 7. Add-project modal & form ---------- */
  setupModal("project-modal", "open-project-modal-btn", "close-project-modal-btn");

  // "+ Add Project" must always start with an empty form.
  document.getElementById("open-project-modal-btn").addEventListener("click", () => setFormMode(null));

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = getValue("proj-title");
    const description = getValue("proj-desc");
    const skills = splitCommaList(getValue("proj-skills"));
    const slotsTotal = Number(getValue("proj-slots"));

    // Validation: first problem found is shown to the user.
    let error = validateFields([
      { value: title, min: 3, label: "Title" },
      { value: description, min: 10, label: "Description" }
    ]);
    if (!error && skills.length === 0) error = "Please add at least one skill.";
    if (!error && (!Number.isInteger(slotsTotal) || slotsTotal < 1 || slotsTotal > 8)) error = "Team slots must be between 1 and 8.";

    if (error) {
      showFormError("proj-form-error", error);
      return;
    }

    const found = Number(getValue("proj-found"));
    const projects = loadList(config, "projects");
    const existing = projects.find((p) => p.id === editingId);
    // People accepted in the app can't be removed by typing a smaller number.
    const appMembers = existing ? (existing.acceptedMemberIds || []).length : 1;
    if (!Number.isInteger(found) || found < appMembers || found > slotsTotal) {
      showFormError("proj-form-error", `Members found must be from ${appMembers} to ${slotsTotal}.`);
      return;
    }

    // The fields that both "add" and "edit" can change.
    const fields = {
      title,
      description,
      requiredSkills: skills,
      slotsTotal,
      collaborationType: getValue("proj-type"),
      deadline: getValue("proj-deadline") || defaultDeadline,
      status: getValue("proj-status"),
      outsideCount: found - appMembers
    };

    if (editingId) {
      if (!existing || existing.ownerId !== activeUser.id) {
        showFormError("proj-form-error", "This project can no longer be edited.");
        return;
      }
      Object.assign(existing, fields); // keeps members, applicants and status
    } else {
      projects.unshift({
        id: createId("proj"),
        ...fields,
        ownerId: activeUser.id,
        acceptedMemberIds: [activeUser.id], // the owner is the first team member
        pendingApplicantIds: [],
        repoUrl: "",
        liveUrl: ""
      });
    }

    if (saveList(config, "projects", projects)) {
      showToast(editingId ? "Changes saved." : "Project published!");
      setFormMode(null);
      closeModal("project-modal");
      renderProjects();
    }
  });

  /* ---------- 8. First render ---------- */
  renderProjects();
});