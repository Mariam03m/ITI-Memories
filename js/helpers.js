/* ==========================================================================
   ITI Memories - Small Reusable Helpers (helpers.js)
   --------------------------------------------------------------------------
   Load order on every page:  storage.js -> main.js -> helpers.js -> page.js
   Each helper does ONE small job, so when something breaks you can
   console.log() inside it and find the problem quickly.
   ========================================================================== */

/* ---------- 1. LocalStorage shortcuts ---------- */

// Read a list (e.g. "projects") from this browser's LocalStorage.
function loadList(config, name) {
  return readCollection(config, name);
}

// Save a list back. If the ~5 MB browser limit is reached, we tell the user
// with a toast instead of failing silently. Returns true when saved.
function saveList(config, name, list) {
  const result = writeCollection(config, name, list);
  if (!result.ok) {
    showToast(result.error, "error");
  }
  return result.ok;
}

/* ---------- 2. Student name lookups ---------- */

// Turns [{ id: "stu_01", name: "Mona" }, ...] into { stu_01: "Mona", ... }
// so we can quickly find a name by id: lookup["stu_01"].
function buildNameLookup(students) {
  const lookup = {};
  students.forEach((student) => {
    lookup[student.id] = student.name;
  });
  return lookup;
}

// Safe name getter: shows "Classmate" instead of undefined for unknown ids.
function getStudentName(lookup, id) {
  return lookup[id] || "Classmate";
}

// "Mona Adel" -> "MA" (used for avatar circles).
function getInitials(fullName) {
  const parts = String(fullName || "?").trim().split(" ");
  const first = parts[0] ? parts[0][0] : "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/* ---------- 3. Rendering helpers ---------- */

// Renders an array into a container using a "card function".
// cardFn(item) must return an HTML string for ONE item.
// If the array is empty, a friendly message is shown instead.
function renderList(container, items, cardFn, emptyMessage) {
  if (items.length === 0) {
    container.innerHTML = `<p class="text-muted empty-state">${escapeHtml(emptyMessage)}</p>`;
    return;
  }
  container.innerHTML = items.map(cardFn).join("");
}

function setupScrollReveal() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(".hero-card, .section-block, .stat-card, .card, .polaroid-card, .timeline-item")
    .forEach((element) => {
      element.classList.add("reveal");
      observer.observe(element);
    });
}

// Skill chips. If userSkills is passed, matching skills get a ★ highlight.
function createSkillChips(skills, userSkills = []) {
  const userSkillsLower = userSkills.map((sk) => sk.toLowerCase());
  return (skills || [])
    .map((skill) => {
      const isMatch = userSkillsLower.includes(skill.toLowerCase());
      const matchClass = isMatch ? "matched" : "";
      const star = isMatch ? " ★" : "";
      return `<span class="skill-chip ${matchClass}">${escapeHtml(skill)}${star}</span>`;
    })
    .join("");
}

// One Polaroid card, shared by the Home page and the Memories Wall.
// Optional like and edit buttons are used on the Memories Wall.
function createPolaroidCard(memory, authorName, showLikeButton = false, showEditButton = false) {
  const colorTones = {
    "#EADBC8": "tone-sand",
    "#E7D3CD": "tone-clay",
    "#DCE5DC": "tone-sage"
  };
  const toneClass = colorTones[String(memory.cardColor || "").toUpperCase()] || "tone-sand";
  const photo = memory.imageUrl
    ? `<img src="${escapeHtml(memory.imageUrl)}" alt="${escapeHtml(memory.title)}" loading="lazy" />`
    : `<span>${escapeHtml(memory.category)}</span>`;

  const likeButton = showLikeButton
    ? `<button class="btn btn-secondary btn-small" data-like="${escapeHtml(memory.id)}">♥ ${memory.likes || 0}</button>`
    : "";
  const editButton = showEditButton
    ? `<button class="btn btn-secondary btn-small" data-edit="${escapeHtml(memory.id)}" type="button">Edit</button>`
    : "";

  return `
    <article class="polaroid-card">
      <div class="polaroid-photo ${toneClass}">
        ${photo}
      </div>
      <h3>${escapeHtml(memory.title)}</h3>
      <p class="text-muted no-margin">${escapeHtml(memory.caption)}</p>
      <div class="card-footer-row text-muted small-text">
        <span>${escapeHtml(authorName)} • ${escapeHtml(memory.date)}</span>
        ${likeButton}
        ${editButton}
      </div>
    </article>
  `;
}

/* ---------- 4. Modals ---------- */

// Opens a modal (an element with class "modal-backdrop").
// CSS shows it when it has the "open" class.
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("open");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("open");
}

// Connects open/close buttons, plus: click on the dark backdrop or press Esc to close.
function setupModal(modalId, openBtnId, closeBtnId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  document.getElementById(openBtnId).addEventListener("click", () => openModal(modalId));
  document.getElementById(closeBtnId).addEventListener("click", () => closeModal(modalId));

  modal.addEventListener("click", (event) => {
    // Only close if the click was on the backdrop itself, not inside the box.
    if (event.target === modal) closeModal(modalId);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal(modalId);
  });
}

/* ---------- 5. Tabs ---------- */

// Makes a group of buttons behave like tabs.
// Each button needs a data-tab="value" attribute.
// onChange(value) runs whenever the user picks a new tab.
function setupTabs(container, onChange) {
  container.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-tab]");
    if (!btn) return;

    container.querySelectorAll("[data-tab]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    onChange(btn.dataset.tab);
  });
}

/* ---------- 6. Forms ---------- */

// Reads the trimmed value of an input/select/textarea by id.
function getValue(inputId) {
  return document.getElementById(inputId).value.trim();
}

// Shows (or clears) an error message under a form.
function showFormError(errorElementId, message) {
  const el = document.getElementById(errorElementId);
  if (el) el.textContent = message || "";
}

// Checks a list of simple rules and returns the FIRST error message,
// or "" if everything is valid. Example rule:
//   { value: title, min: 3, label: "Title" }
function validateFields(rules) {
  for (const rule of rules) {
    if (rule.value.length < rule.min) {
      return `${rule.label} must be at least ${rule.min} characters.`;
    }
  }
  return "";
}

// "html, css , js" -> ["html", "css", "js"]
function splitCommaList(text) {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
}

/* ---------- 7. Dates ---------- */

// Today as "MM-DD" (same format as student.birthDate).
function getTodayMMDD() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${month}-${day}`;
}

// Time left until a date, split into days / hours / minutes.
// Returns null if the date is invalid or already passed.
function getTimeLeft(isoDate) {
  const diffMs = new Date(isoDate).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) return null;

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor(totalMinutes / 60) % 24,
    minutes: totalMinutes % 60
  };
}

// Current time as "10:42 AM" for chat messages.
function getShortTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// A simple unique id like "mem_1712345678901".
function createId(prefix) {
  return `${prefix}_${Date.now()}`;
}

/* ---------- 8. Toast notifications ---------- */

// Shows a small message at the bottom of the screen for 3 seconds.
// type: "success" (default) or "error" -> changes the colour via CSS.
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}
