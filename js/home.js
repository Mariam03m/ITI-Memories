/* ==========================================================================
   ITI Memories - Homepage Controller (home.js)
   ========================================================================== */

function formatCountdown(targetIso) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return "Graduation milestone reached!";
  }
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return `Graduation Countdown: <strong>${days}d</strong> : <strong>${hours}h</strong> : <strong>${mins}m</strong>`;
}

bootPage(({ config }) => {
  document.title = `${config.appName} — ${config.branchName}`;
  document.getElementById("hero-badge").textContent = `${config.branchName} • ${config.intake}`;
  document.getElementById("hero-heading").textContent = config.appName;
  document.getElementById("hero-motto").textContent = `“${config.motto}”`;
  document.getElementById("hero-subtext").textContent =
    `A shared yearbook and collaboration space for ${config.track}. Saved locally in this browser.`;

  const countdownEl = document.getElementById("graduation-countdown");
  const updateClock = () => {
    countdownEl.innerHTML = formatCountdown(config.graduationDate);
  };
  updateClock();
  setInterval(updateClock, 60000);

  const students = readCollection(config, "students");
  const projects = readCollection(config, "projects");
  const memories = readCollection(config, "memories");
  const openGigs = projects.filter((p) => p.status === "Open").length;

  document.getElementById("home-stats").innerHTML = `
    <div class="stat-card"><div class="stat-number">${students.length}</div><div>Students</div></div>
    <div class="stat-card"><div class="stat-number">${memories.length}</div><div>Memories</div></div>
    <div class="stat-card"><div class="stat-number">${openGigs}</div><div>Open Gigs</div></div>
    <div class="stat-card"><div class="stat-number">${projects.length}</div><div>Total Projects</div></div>
  `;

  const projGrid = document.getElementById("home-projects-grid");
  projGrid.innerHTML = projects.slice(0, 3).map((p) => {
    const found = p.acceptedMemberIds.length;
    return `
      <article class="card">
        <div><span class="badge badge-type">${escapeHtml(p.collaborationType)}</span></div>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="text-muted">${escapeHtml(p.description)}</p>
        <strong>${found} of ${p.slotsTotal} found</strong>
      </article>
    `;
  }).join("") || `<p class="text-muted">No projects yet. Visit the Freelance Hub to post one.</p>`;

  const memGrid = document.getElementById("home-memories-grid");
  memGrid.innerHTML = memories.slice(0, 3).map((m) => `
    <article class="polaroid-card">
      <div class="polaroid-photo" style="background:${escapeHtml(m.cardColor || "#EADBC8")};">
        ${m.imageUrl ? `<img src="${escapeHtml(m.imageUrl)}" alt="${escapeHtml(m.title)}" />` : escapeHtml(m.category)}
      </div>
      <h3>${escapeHtml(m.title)}</h3>
      <p class="text-muted">${escapeHtml(m.caption)}</p>
    </article>
  `).join("") || `<p class="text-muted">No memories logged yet.</p>`;

  const now = new Date();
  const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const todayBirthdays = students.filter((s) => s.birthDate === mmdd);
  const bdayBox = document.getElementById("home-birthdays-box");

  if (todayBirthdays.length > 0) {
    bdayBox.innerHTML = `<h3>Celebrating Today!</h3><p>${todayBirthdays.map((s) => escapeHtml(s.name)).join(", ")}</p>`;
  } else {
    bdayBox.innerHTML = `<p class="text-muted">No birthdays matching today (${mmdd}) in the current roster. Check Birthday Corner for upcoming dates.</p>`;
  }
});
