/* Demo login and sign up. Accounts live in this browser only. Not real security. */
async function hashText(text) {
  try {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch (err) {
    throw new Error("Password hashing is unavailable. Open the app using localhost or HTTPS.");
  }
}

bootPage(({ config }) => {
  const usersKey = makeKey(config, "users");
  const sessionKey = makeKey(config, "session");
  const form = document.getElementById("auth-form");
  const statusEl = document.getElementById("auth-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const value = (id) => document.getElementById(id).value.trim();

  function readUsers() {
    const raw = localStorage.getItem(usersKey);
    if (!raw) return [];
    let users;
    try {
      users = JSON.parse(raw);
    } catch (err) {
      throw new Error("Saved account data is invalid. Clear this app's account data before continuing.");
    }
    if (!Array.isArray(users)) {
      throw new Error("Saved account data is invalid. Clear this app's account data before continuing.");
    }
    return users;
  }

  function startSession(student) {
    const students = readCollection(config, "students");
    if (!students.some((item) => item.id === student.id)) {
      const result = writeCollection(config, "students", [...students, student]);
      if (!result.ok) throw new Error(result.error);
    }
    setActiveUserId(config, student.id);
    localStorage.setItem(sessionKey, student.id);
    window.location.href = "../index.html";
  }

  let current;
  try {
    const sessionId = localStorage.getItem(sessionKey);
    current = readUsers().find((user) => user && user.student && user.student.id === sessionId);
  } catch (err) {
    statusEl.textContent = err.message;
  }

  if (current) {
    form.hidden = true;
    statusEl.textContent = `You're logged in as ${current.student.name}. `;
    const logout = document.createElement("button");
    logout.className = "btn btn-secondary";
    logout.textContent = "Log out";
    logout.addEventListener("click", () => {
      try {
        localStorage.removeItem(sessionKey);
        localStorage.removeItem(makeKey(config, "activeUserId"));
        window.location.reload();
      } catch (err) {
        statusEl.textContent = "Could not log out. Check browser storage and try again.";
      }
    });
    statusEl.append(logout);
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    statusEl.textContent = "";

    try {
      const email = value("auth-email").toLowerCase();
      const password = document.getElementById("auth-password").value;
      const passwordHash = await hashText(`${email}:${password}`);
      const users = readUsers();
      const existing = users.find((user) =>
        user && typeof user.email === "string" && user.email.toLowerCase() === email
      );

      if (form.dataset.mode === "login") {
        if (!existing || existing.passwordHash !== passwordHash) {
          statusEl.textContent = "Wrong email or password. Try again, or sign up.";
          return;
        }
        if (!existing.student || !existing.student.id) {
          throw new Error("Saved account data is incomplete. Clear this app's account data before continuing.");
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
    } catch (err) {
      statusEl.textContent = err.message || "Could not complete authentication. Check browser storage and use localhost or HTTPS.";
    } finally {
      submitButton.disabled = false;
    }
  });
});
