/* ==========================================================================
   ITI Memories - Homepage Controller (home.js)
   Fills the hero, stats, featured gigs, recent memories and birthday box.
   ========================================================================== */

// Builds the countdown HTML shown in the hero (#graduation-countdown).
function formatCountdown(targetIso) {
  const left = getTimeLeft(targetIso);
  if (!left) {
    return "Graduation milestone reached!";
  }
  return `Graduation Countdown: <strong>${left.days}d</strong> : <strong>${left.hours}h</strong> : <strong>${left.minutes}m</strong>`;
}

bootPage(({ config }) => {
  /* ---------- 1. Hero text comes from config.json (never hardcoded) ---------- */
  document.title = `${config.appName} — ${config.branchName}`;
  const intakeNumber = String(config.intake).replace(/^Intake\s*/i, "");
  document.getElementById("hero-badge").textContent = `Class of ${intakeNumber}`;
  document.getElementById("hero-heading").textContent = config.appName;
  document.getElementById("hero-motto").textContent = `“${config.motto}”`;
  document.getElementById("hero-subtext").textContent =
    `A shared yearbook and collaboration space for ${config.track}. Saved locally in this browser.`;

  /* ---------- 2. Countdown (updates every minute) ---------- */
  const countdownEl = document.getElementById("graduation-countdown");
  function updateClock() {
    countdownEl.innerHTML = formatCountdown(config.graduationDate);
  }
  updateClock();
  setInterval(updateClock, 60000);

  /* ---------- 3. Read data ---------- */
  const students = loadList(config, "students");
  const projects = loadList(config, "projects");
  const memories = loadList(config, "memories");
  const names = buildNameLookup(students);
  const openGigs = projects.filter((p) => p.status === "Open").length;

  /* ---------- 4. Stats cards ---------- */
  const stats = [
    { number: students.length, label: "Students" },
    { number: memories.length, label: "Memories" },
    { number: openGigs, label: "Open Gigs" },
    { number: projects.length, label: "Total Projects" }
  ];
  document.getElementById("home-stats").innerHTML = stats.map((stat) => `
    <div class="stat-card">
      <div class="stat-number">${stat.number}</div>
      <div>${stat.label}</div>
    </div>
  `).join("");

  /* ---------- 5. Featured gigs (first 3) ---------- */
  renderList(
    document.getElementById("home-projects-grid"),
    projects.slice(0, 3),
    (p) => `
      <article class="card">
        <div><span class="badge badge-type">${escapeHtml(p.collaborationType)}</span></div>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="text-muted">${escapeHtml(p.description)}</p>
        <strong>${(p.acceptedMemberIds || []).length + (p.outsideCount || 0)} of ${p.slotsTotal} found</strong>
      </article>
    `,
    "No projects yet. Visit the Freelance Hub to post one."
  );

  /* ---------- 6. Recent memories (first 3) ---------- */
  renderList(
    document.getElementById("home-memories-grid"),
    memories.slice(0, 3),
    (m) => createPolaroidCard(m, getStudentName(names, m.authorId)),
    "No memories logged yet."
  );

  /* ---------- 7. Today's birthdays ---------- */
  const today = getTodayMMDD();
  const todayBirthdays = students.filter((s) => s.birthDate === today);
  const bdayBox = document.getElementById("home-birthdays-box");

  if (todayBirthdays.length > 0) {
    const nameList = todayBirthdays.map((s) => escapeHtml(s.name)).join(", ");
    bdayBox.innerHTML = `<h3>Celebrating Today!</h3><p>${nameList}</p>`;
  } else {
    bdayBox.innerHTML = `<p class="text-muted">No birthdays matching today (${today}) in the current roster. Check Birthday Corner for upcoming dates.</p>`;
  }
});
