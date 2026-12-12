/* ==========================================================================
   ITI Memories - Freelance Collaboration Hub (freelance.js)
   ========================================================================== */

function getCountdownText(deadlineIso) {
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(diff)) return "No deadline";
  if (diff <= 0) return "Deadline passed";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return `${days}d ${hours}h left`;
}

function statusBadgeClass(status) {
  if (status === "Open") return "badge-open";
  if (status === "In Progress") return "badge-progress";
  return "badge-completed";
}

bootPage(({ config }) => {
  let activeTab = "all";
  const activeUser = getActiveUser(config);
  const students = readCollection(config, "students");
  const studentMap = Object.fromEntries(students.map((s) => [s.id, s.name]));

  const container = document.getElementById("projects-container");
  const searchInput = document.getElementById("search-input");
  const statusFilter = document.getElementById("status-filter");
  const typeFilter = document.getElementById("type-filter");
  const matchToggle = document.getElementById("skill-match-toggle");

  const defaultDeadline = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 16);
  document.getElementById("proj-deadline").value = defaultDeadline;

  function renderProjects() {
    const projects = readCollection(config, "projects");
    const query = searchInput.value.trim().toLowerCase();
    const statusVal = statusFilter.value;
    const typeVal = typeFilter.value;
    const onlyMatched = matchToggle.checked;
    const userSkillsLower = (activeUser.skills || []).map((sk) => sk.toLowerCase());

    const filtered = projects.filter((proj) => {
      if (activeTab === "mine") {
        const isOwner = proj.ownerId === activeUser.id;
        const isAccepted = (proj.acceptedMemberIds || []).includes(activeUser.id);
        const isPending = (proj.pendingApplicantIds || []).includes(activeUser.id);
        if (!isOwner && !isAccepted && !isPending) return false;
      }

      if (statusVal !== "ALL" && proj.status !== statusVal) return false;
      if (typeVal !== "ALL" && proj.collaborationType !== typeVal) return false;

      const matchesSkill = (proj.requiredSkills || []).some((sk) =>
        userSkillsLower.includes(sk.toLowerCase())
      );
      if (onlyMatched && !matchesSkill) return false;

      if (query) {
        const haystack = `${proj.title} ${proj.description} ${(proj.requiredSkills || []).join(" ")}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<p class="text-muted">No freelance projects match your current filter.</p>`;
      return;
    }

    container.innerHTML = filtered.map((proj) => {
      const foundCount = (proj.acceptedMemberIds || []).length;
      const pct = Math.min(100, Math.round((foundCount / Math.max(1, proj.slotsTotal)) * 100));
      const isOwner = proj.ownerId === activeUser.id;
      const alreadyApplied = (proj.pendingApplicantIds || []).includes(activeUser.id);
      const alreadyMember = (proj.acceptedMemberIds || []).includes(activeUser.id);
      const slotsFull = foundCount >= proj.slotsTotal;

      const skillChips = (proj.requiredSkills || []).map((sk) => {
        const isMatch = userSkillsLower.includes(sk.toLowerCase());
        return `<span class="skill-chip ${isMatch ? "matched" : ""}">${escapeHtml(sk)}${isMatch ? " ★" : ""}</span>`;
      }).join("");

      const pendingList = (proj.pendingApplicantIds || []).map((appId) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-top:0.35rem;">
          <span style="font-size:0.84rem;">Applicant: <strong>${escapeHtml(studentMap[appId] || appId)}</strong></span>
          <span style="display:flex; gap:0.35rem;">
            <button class="btn btn-primary btn-small" data-action="accept" data-proj="${proj.id}" data-stu="${appId}">Accept</button>
            <button class="btn btn-secondary btn-small" data-action="reject" data-proj="${proj.id}" data-stu="${appId}">Reject</button>
          </span>
        </div>
      `).join("");

      let actionButtons = "";
      if (isOwner) {
        actionButtons = `
          ${proj.status !== "Completed" ? `
            <button class="btn btn-secondary btn-small" data-action="complete" data-proj="${proj.id}">
              Complete &amp; Send to Showcase
            </button>
          ` : `<span class="text-muted" style="font-size:0.82rem;">In Project Showcase</span>`}
        `;
      } else if (alreadyMember) {
        actionButtons = `<span class="badge badge-open">Accepted Member</span>`;
      } else if (alreadyApplied) {
        actionButtons = `<span class="badge badge-progress">Request Pending (Simulated)</span>`;
      } else {
        const disabled = proj.status !== "Open" || slotsFull;
        actionButtons = `
          <button class="btn btn-primary btn-small" data-action="apply" data-proj="${proj.id}" ${disabled ? "disabled" : ""}>
            ${slotsFull ? "Slots Full" : "Apply to Collaborate"}
          </button>
        `;
      }

      return `
        <article class="card">
          <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
            <div>
              <span class="badge ${statusBadgeClass(proj.status)}">${escapeHtml(proj.status)}</span>
              <span class="badge badge-type">${escapeHtml(proj.collaborationType)}</span>
            </div>
            <span class="text-muted" style="font-size:0.8rem;">${escapeHtml(getCountdownText(proj.deadline))}</span>
          </div>

          <h3>${escapeHtml(proj.title)}</h3>
          <p class="text-muted" style="margin:0;">${escapeHtml(proj.description)}</p>
          <div style="font-size:0.82rem;" class="text-muted">
            Posted by <strong>${escapeHtml(studentMap[proj.ownerId] || proj.ownerId)}</strong>
          </div>

          <div class="skill-list">${skillChips}</div>

          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:0.25rem;">
              <strong>${foundCount} of ${proj.slotsTotal} found</strong>
              <span>${pct}%</span>
            </div>
            <div class="slot-bar"><div class="slot-fill" style="width:${pct}%;"></div></div>
          </div>

          ${isOwner && (proj.pendingApplicantIds || []).length > 0 ? `
            <div style="border-top:1px solid var(--border-subtle); padding-top:0.5rem;">
              <strong style="font-size:0.82rem;">Pending Requests:</strong>
              ${pendingList}
            </div>
          ` : ""}

          <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:auto; padding-top:0.35rem;">
            ${actionButtons}
          </div>
        </article>
      `;
    }).join("");
  }

  container.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const projId = btn.getAttribute("data-proj");
    const stuId = btn.getAttribute("data-stu");
    const projects = readCollection(config, "projects");
    const proj = projects.find((p) => p.id === projId);
    if (!proj) return;

    proj.pendingApplicantIds = proj.pendingApplicantIds || [];
    proj.acceptedMemberIds = proj.acceptedMemberIds || [];

    if (action === "apply") {
      if (!proj.pendingApplicantIds.includes(activeUser.id) && !proj.acceptedMemberIds.includes(activeUser.id)) {
        proj.pendingApplicantIds.push(activeUser.id);
      }
    } else if (action === "accept" && stuId) {
      proj.pendingApplicantIds = proj.pendingApplicantIds.filter((id) => id !== stuId);
      if (!proj.acceptedMemberIds.includes(stuId) && proj.acceptedMemberIds.length < proj.slotsTotal) {
        proj.acceptedMemberIds.push(stuId);
      }
      if (proj.status === "Open") proj.status = "In Progress";
    } else if (action === "reject" && stuId) {
      proj.pendingApplicantIds = proj.pendingApplicantIds.filter((id) => id !== stuId);
    } else if (action === "complete") {
      proj.status = "Completed";
    }

    writeCollection(config, "projects", projects);
    renderProjects();
  });

  document.getElementById("tab-all-projects").addEventListener("click", (e) => {
    activeTab = "all";
    e.target.classList.add("active");
    document.getElementById("tab-my-projects").classList.remove("active");
    renderProjects();
  });

  document.getElementById("tab-my-projects").addEventListener("click", (e) => {
    activeTab = "mine";
    e.target.classList.add("active");
    document.getElementById("tab-all-projects").classList.remove("active");
    renderProjects();
  });

  [searchInput, statusFilter, typeFilter, matchToggle].forEach((el) => {
    el.addEventListener("input", renderProjects);
    el.addEventListener("change", renderProjects);
  });

  const modal = document.getElementById("project-modal");
  document.getElementById("open-project-modal-btn").addEventListener("click", () => modal.classList.add("open"));
  document.getElementById("close-project-modal-btn").addEventListener("click", () => modal.classList.remove("open"));

  document.getElementById("add-project-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const errEl = document.getElementById("proj-form-error");
    const title = document.getElementById("proj-title").value.trim();
    const description = document.getElementById("proj-desc").value.trim();
    const skillsRaw = document.getElementById("proj-skills").value.trim();
    const slotsTotal = Number.parseInt(document.getElementById("proj-slots").value, 10);
    const collaborationType = document.getElementById("proj-type").value;
    const deadline = document.getElementById("proj-deadline").value;

    const skills = skillsRaw.split(",").map((s) => s.trim()).filter(Boolean);
    if (title.length < 3 || description.length < 10 || skills.length === 0 || Number.isNaN(slotsTotal) || slotsTotal < 1) {
      errEl.textContent = "Please fill a title (3+ chars), description (10+ chars), at least 1 skill, and valid slots.";
      return;
    }

    const projects = readCollection(config, "projects");
    projects.unshift({
      id: `proj_${Date.now()}`,
      title,
      description,
      ownerId: activeUser.id,
      requiredSkills: skills,
      slotsTotal,
      acceptedMemberIds: [activeUser.id],
      pendingApplicantIds: [],
      collaborationType,
      status: "Open",
      deadline: deadline || new Date(Date.now() + 7 * 86400000).toISOString(),
      repoUrl: "",
      liveUrl: ""
    });

    writeCollection(config, "projects", projects);
    e.target.reset();
    document.getElementById("proj-deadline").value = defaultDeadline;
    errEl.textContent = "";
    modal.classList.remove("open");
    renderProjects();
  });

  renderProjects();
});
