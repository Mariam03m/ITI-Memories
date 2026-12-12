/* Demo login and sign up. Accounts live in this browser only. Not real security. */
async function hashText(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

bootPage(({ config }) => {
  const usersKey = makeKey(config, "users");
  const sessionKey = makeKey(config, "session");
  const readUsers = () => JSON.parse(localStorage.getItem(usersKey) || "[]");
  const statusEl = document.getElementById("auth-status");
  const form = document.getElementById("auth-form");
  const value = (id) => document.getElementById(id).value.trim();

  function startSession(student) {
    const students = readCollection(config, "students");
    if (!students.some((s) => s.id === student.id)) {
      writeCollection(config, "students", [...students, student]);
    }
    setActiveUserId(config, student.id);
    localStorage.setItem(sessionKey, student.id);
    window.location.href = "../index.html";
  }

  const current = readUsers().find((u) => u.student.id === localStorage.getItem(sessionKey));
  if (current) {
    form.hidden = true;
    statusEl.textContent = `You're logged in as ${current.student.name}. `;
    const logout = document.createElement("button");
    logout.className = "btn btn-secondary";
    logout.textContent = "Log out";
    logout.addEventListener("click", () => {
      localStorage.removeItem(sessionKey);
      localStorage.removeItem(makeKey(config, "activeUserId"));
      window.location.reload();
    });
    statusEl.append(logout);
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = value("auth-email").toLowerCase();
    const passwordHash = await hashText(`${email}:${document.getElementById("auth-password").value}`);
    const users = readUsers();
    const existing = users.find((u) => u.email === email);

    if (form.dataset.mode === "login") {
      if (!existing || existing.passwordHash !== passwordHash) {
        statusEl.textContent = "Wrong email or password. Try again, or sign up.";
        return;
      }
      startSession(existing.student);
      return;
    }

    if (existing) {
      statusEl.textContent = "This email already has an account. Log in instead.";
      return;
    }
    const name = value("auth-name");
    const track = value("auth-track");
    if (!name || !track) {
      statusEl.textContent = "Enter your name and track.";
      return;
    }
    const student = {
      id: `stu_${Date.now()}`,
      name,
      track,
      birthDate: value("auth-birth").slice(5),
      bio: "",
      skills: [],
      completedProjects: 0,
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    };
    localStorage.setItem(usersKey, JSON.stringify([...users, { email, passwordHash, student }]));
    startSession(student);
  });
});
