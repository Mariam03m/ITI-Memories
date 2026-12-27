/* ==========================================================================
   ITI Memories - Shared Layout, Theme & Navigation (main.js)
   ========================================================================== */

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function applyTheme(config) {
  const themeKey = `${config.storageKeyPrefix || "iti_memories_"}theme`;
  const savedTheme = localStorage.getItem(themeKey) || config.defaultTheme || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  if (config.accentColor) {
    document.documentElement.style.setProperty("--accent-primary", config.accentColor);
  }
  return savedTheme;
}

function toggleTheme(config) {
  const themeKey = `${config.storageKeyPrefix || "iti_memories_"}theme`;
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(themeKey, next);
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.textContent = next === "dark" ? "Light" : "Dark";
}

function renderSharedChrome(config) {
  const inPages = window.location.pathname.includes("/pages/");
  const root = inPages ? "../" : "./";
  const pagesDir = inPages ? "./" : "./pages/";
  const activeUser = getActiveUser(config);
  const currentTheme = applyTheme(config);

  const headerEl = document.getElementById("app-header");
  if (headerEl) {
    headerEl.innerHTML = `
      <div class="container nav-inner">
        <a class="brand-link" href="${root}index.html">
          <!-- ITI logo: path comes from config.json, "root" fixes it for /pages/ -->
          <img class="brand-logo" src="${root}${escapeHtml(config.logo || "assets/images/iti-logo.png")}" alt="ITI logo" />
          <span class="brand-text">
            <span class="brand-title">${escapeHtml(config.appName)}</span>
            <span class="brand-meta">${escapeHtml(config.branchName)} • ${escapeHtml(config.intake)}</span>
          </span>
        </a>

        <div class="nav-actions">
<button id="search-btn" class="icon-btn search-btn" type="button" aria-label="Search students" aria-expanded="false"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
          <form id="header-search" class="header-search" action="${pagesDir}students.html" role="search" hidden>
            <input id="header-search-input" name="q" type="search" placeholder="Search students..." aria-label="Search students" />
          </form>
          <div class="main-menu">
        <button
          id="hamburger-btn"
          class="hamburger-btn"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded="false"
        >☰</button>
        <nav id="primary-nav" class="nav-links" aria-label="Main navigation">
          <a href="${root}index.html">Home</a>
          <a href="${pagesDir}freelance.html">Freelance Hub</a>
          <a href="${pagesDir}memories.html">Memories</a>
          <a href="${pagesDir}students.html">Students</a>
          <a href="${pagesDir}birthday.html">Birthdays</a>

          <div class="nav-dropdown">
            <button id="more-menu-btn" class="dropdown-toggle" type="button" aria-expanded="false">
              More ▾
            </button>
            <div id="more-dropdown" class="dropdown-menu" role="menu">
              <a href="${pagesDir}showcase.html">Project Showcase</a>
              <a href="${pagesDir}books.html">Book Club</a>
              <a href="${pagesDir}cinema.html">Soft Skills Cinema</a>
              <a href="${pagesDir}timeline.html">Journey Timeline</a>
              <a href="${pagesDir}chat.html">Community Chat (Sim)</a>
            </div>
          </div>
        </nav>
          </div>
<a class="icon-btn account-btn" href="${pagesDir}login.html" title="Account"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3"/><circle cx="12" cy="12" r="10"/><path d="M6 19c2-5 10-5 12 0"/></svg>${
            document.body.classList.contains("guest") ? "" : `<span class="welcome-text">Welcome, ${escapeHtml(activeUser.name.split(" ")[0])}</span>`
          }</a>          <span class="demo-pill" title="Demo Identity – Not Real Login">
            Demo: ${escapeHtml(activeUser.name)} (Not real login)
          </span>
          <button id="theme-toggle-btn" class="icon-btn" type="button" aria-label="Toggle dark mode">
            ${currentTheme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </div>
    `;
  }

  const footerEl = document.getElementById("app-footer");
  if (footerEl) {
    footerEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <strong>${escapeHtml(config.appName)}</strong>
            <p>${escapeHtml(config.motto)}</p>
          </div>
          <div>
            <strong>${escapeHtml(config.branchName)} — ${escapeHtml(config.intake)}</strong>
            <p class="text-muted">
              A student yearbook project from
              <a href="${escapeHtml(config.organizationUrl || "https://iti.gov.eg/home")}" target="_blank" rel="noopener noreferrer">${escapeHtml(config.organizationName || "Information Technology Institute (ITI)")}</a>.
              Not an official ITI website.
            </p>
          </div>
          <div>
            <strong>Browser Storage Notice</strong>
            <p class="text-muted">Data stays in this browser's LocalStorage (~5 MB limit) and does not sync across students.</p>
          </div>
        </div>
        <div class="footer-bottom">
          <span>Client-Side Development Project • Vanilla HTML5, CSS3 &amp; ES6</span>
        </div>
      </div>
    `;
  }

  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("#primary-nav a").forEach((link) => {
    const hrefFile = link.getAttribute("href").split("/").pop();
    if (hrefFile === currentFile) {
      link.classList.add("active");
    }
  });

  const themeBtn = document.getElementById("theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => toggleTheme(config));
  }

  const burger = document.getElementById("hamburger-btn");
  const nav = document.getElementById("primary-nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const expanded = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open");
    });
  }

  // Search icon: show or hide the search line. Enter opens the Students page.
  const searchBtn = document.getElementById("search-btn");
  const searchForm = document.getElementById("header-search");
  if (searchBtn && searchForm) {
    const searchBox = document.getElementById("header-search-input");
    searchBtn.addEventListener("click", () => {
      searchForm.hidden = !searchForm.hidden;
      searchBtn.setAttribute("aria-expanded", String(!searchForm.hidden));
      if (!searchForm.hidden) searchBox.focus();
    });
    searchBox.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      searchForm.hidden = true;
      searchBtn.setAttribute("aria-expanded", "false");
      searchBtn.focus();
    });
  }

  const moreBtn = document.getElementById("more-menu-btn");
  const dropdown = document.getElementById("more-dropdown");
  if (moreBtn && dropdown) {
    moreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle("open");
      moreBtn.setAttribute("aria-expanded", String(isOpen));
    });
    document.addEventListener("click", () => {
      dropdown.classList.remove("open");
      moreBtn.setAttribute("aria-expanded", "false");
    });
  }
}

async function bootPage(pageInitCallback) {
  const appState = await initAppData();
  const loggedIn = Boolean(localStorage.getItem(makeKey(appState.config, "session")));
  const page = window.location.pathname.split("/").pop() || "index.html";
  const openPages = ["index.html", "login.html", "signup.html", "birthday.html", "memories.html"];

  if (!loggedIn && !openPages.includes(page)) {
    window.location.replace(`${getRootPrefix()}pages/login.html`);
    return;
  }

  document.body.classList.toggle("guest", !loggedIn);
  renderSharedChrome(appState.config);
  if (typeof pageInitCallback === "function") {
    pageInitCallback(appState);
  }
  // On the Students page, run the search typed in the header.
  const query = new URLSearchParams(window.location.search).get("q");
  const studentSearch = document.getElementById("student-search");
  if (query && studentSearch) {
    studentSearch.value = query;
    studentSearch.dispatchEvent(new Event("input"));
  }
  setupScrollReveal();
}