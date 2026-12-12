/* ==========================================================================
   ITI Memories - Storage & Data Layer (storage.js)
   Manages config, demo seed data, LocalStorage persistence, and JSON backup.
   ========================================================================== */

const FALLBACK_CONFIG = {
  appName: "ITI Memories",
  motto: "Learn Together. Build Together. Grow Together. Remember Forever.",
  branchName: "ITI Assiut Branch",
  intake: "Intake 46",
  track: "Client-Side & Software Engineering",
  accentColor: "#C85A32",
  graduationDate: "2027-04-01T18:00:00",
  defaultTheme: "light",
  storageKeyPrefix: "iti_memories_assiut_46_"
};

const FALLBACK_DATA = {
  students: [
    {
      id: "stu_01",
      name: "Nourhan El-Sayed",
      track: "Client-Side & UI Development",
      birthDate: "12-12",
      bio: "Focuses on accessible layouts, semantic HTML, and vanilla JS state.",
      skills: ["HTML5", "CSS3", "JavaScript", "UI/UX", "Git"],
      completedProjects: 1,
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    },
    {
      id: "stu_02",
      name: "Karim Mansour",
      track: "Full-Stack & Web Systems",
      birthDate: "03-19",
      bio: "Enjoys clean architecture, REST APIs, and technical documentation.",
      skills: ["JavaScript", "HTML5", "Git", "SQL"],
      completedProjects: 0,
      github: "https://github.com",
      linkedin: "https://linkedin.com"
    }
  ],
  projects: [],
  memories: [],
  books: [],
  cinema: [],
  timeline: [],
  chat: { general: [], "freelance-talk": [], "help-desk": [] }
};

function getRootPrefix() {
  return window.location.pathname.includes("/pages/") ? "../" : "./";
}

function makeKey(config, name) {
  return `${config.storageKeyPrefix || "iti_memories_"}${name}`;
}

async function initAppData() {
  const root = getRootPrefix();
  let config = { ...FALLBACK_CONFIG };
  let seedData = { ...FALLBACK_DATA };

  try {
    const cfgRes = await fetch(`${root}data/config.json`);
    if (cfgRes.ok) {
      const jsonCfg = await cfgRes.json();
      config = { ...config, ...jsonCfg };
    }
  } catch (err) {
    // Fallback config stays active if opened without a local web server
  }

  const savedCustomConfig = localStorage.getItem(makeKey(config, "config"));
  if (savedCustomConfig) {
    try {
      config = { ...config, ...JSON.parse(savedCustomConfig) };
    } catch (err) {
      // Ignore malformed local config override
    }
  }

  try {
    const dataRes = await fetch(`${root}data/demo-data.json`);
    if (dataRes.ok) {
      const jsonData = await dataRes.json();
      seedData = { ...seedData, ...jsonData };
    }
  } catch (err) {
    // Fallback seed data stays active if fetch is blocked
  }

  const collections = ["students", "projects", "memories", "books", "cinema", "timeline", "chat"];
  collections.forEach((col) => {
    const key = makeKey(config, col);
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify(seedData[col] ?? []));
    }
  });

  const activeUserKey = makeKey(config, "activeUserId");
  const students = readCollection(config, "students");
  if (!localStorage.getItem(activeUserKey) && students.length > 0) {
    localStorage.setItem(activeUserKey, students[0].id);
  }

  return { config, seedData };
}

function readCollection(config, name) {
  const raw = localStorage.getItem(makeKey(config, name));
  if (!raw) return name === "chat" ? { general: [] } : [];
  try {
    return JSON.parse(raw);
  } catch (err) {
    return name === "chat" ? { general: [] } : [];
  }
}

function writeCollection(config, name, value) {
  try {
    localStorage.setItem(makeKey(config, name), JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Storage full (around 5 MB browser limit reached)." };
  }
}

function saveConfigOverride(config, updatedFields) {
  const merged = { ...config, ...updatedFields };
  localStorage.setItem(makeKey(merged, "config"), JSON.stringify(merged));
  return merged;
}

function resetToDemoData(config, seedData) {
  const collections = ["students", "projects", "memories", "books", "cinema", "timeline", "chat"];
  collections.forEach((col) => {
    localStorage.setItem(makeKey(config, col), JSON.stringify(seedData[col] ?? []));
  });
  localStorage.removeItem(makeKey(config, "config"));
  const students = readCollection(config, "students");
  if (students.length > 0) {
    localStorage.setItem(makeKey(config, "activeUserId"), students[0].id);
  }
}

function getActiveUser(config) {
  const students = readCollection(config, "students");
  const activeId = localStorage.getItem(makeKey(config, "activeUserId"));
  return students.find((s) => s.id === activeId) || students[0] || {
    id: "guest",
    name: "Guest Student",
    skills: []
  };
}

function setActiveUserId(config, studentId) {
  localStorage.setItem(makeKey(config, "activeUserId"), studentId);
}

function exportAllDataJson(config) {
  const payload = {
    exportedAt: new Date().toISOString(),
    note: "ITI Memories LocalStorage export (per-browser snapshot)",
    config,
    students: readCollection(config, "students"),
    projects: readCollection(config, "projects"),
    memories: readCollection(config, "memories"),
    books: readCollection(config, "books"),
    cinema: readCollection(config, "cinema"),
    timeline: readCollection(config, "timeline"),
    chat: readCollection(config, "chat")
  };
  return JSON.stringify(payload, null, 2);
}

function importAllDataJson(config, jsonText) {
  const parsed = JSON.parse(jsonText);
  if (parsed.config) {
    saveConfigOverride(config, parsed.config);
  }
  const collections = ["students", "projects", "memories", "books", "cinema", "timeline", "chat"];
  collections.forEach((col) => {
    if (Array.isArray(parsed[col]) || (col === "chat" && parsed.chat && typeof parsed.chat === "object")) {
      writeCollection(config, col, parsed[col]);
    }
  });
}
