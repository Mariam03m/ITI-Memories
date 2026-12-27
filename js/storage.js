/* ==========================================================================
   ITI Memories - Storage & Data Layer (storage.js)
   Manages config, demo seed data, LocalStorage persistence, and JSON backup.
   ========================================================================== */

const FALLBACK_CONFIG = {
  appName: "ITI Memories",
  motto: "Learn Together. Build Together. Grow Together. Remember Forever.",
  branchName: "ITI Assiut Branch",
  intake: "Intake 47",
  track: "Client-Side & Software Engineering",
  accentColor: "#BE1E2D",
  graduationDate: "2027-04-01T18:00:00",
  defaultTheme: "light",
  organizationName: "Information Technology Institute (ITI)",
  organizationUrl: "https://iti.gov.eg/home",
  logo: "assets/images/iti-logo.png",
  logoWithText: "assets/images/iti-logo-text.png",
  storageKeyPrefix: "iti_memories_assiut_46_"
};

// Every piece of data we keep in LocalStorage has one of these names.
// Keeping the list in ONE place means we never forget a collection
// when seeding, resetting, exporting or importing.
const COLLECTION_NAMES = ["students", "projects", "memories", "books", "cinema", "timeline", "chat", "wishes"];

// "chat" is an object of channels ({ general: [...] }); everything else is an array.
function getEmptyValue(name) {
  if (name === "chat") {
    return { general: [] };
  }
  return [];
}

// Minimal safety-net data, used ONLY if demo-data.json cannot be fetched
// (for example when index.html is opened by double-click with file://).
// The real demo content lives in data/demo-data.json.
const FALLBACK_DATA = {
  students: [
    {
      id: "stu_01",
      name: "Demo Student",
      track: "Client-Side Development",
      birthDate: "01-01",
      bio: "Run the site with Live Server to load the full demo data.",
      skills: ["HTML5", "CSS3", "JavaScript"],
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
  chat: { general: [] },
  wishes: []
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

  // Seed each collection ONLY the first time (when the key does not exist yet),
  // so we never overwrite what the student already added in this browser.
  COLLECTION_NAMES.forEach((col) => {
    const key = makeKey(config, col);
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify(seedData[col] ?? getEmptyValue(col)));
    }
  });

  const activeUserKey = makeKey(config, "activeUserId");
  const students = readCollection(config, "students");
  if (!localStorage.getItem(activeUserKey) && students.length > 0) {
    localStorage.setItem(activeUserKey, students[0].id);
  }

  return { config, seedData };
}

// Reads one collection from LocalStorage and turns the JSON text back into JS.
function readCollection(config, name) {
  const raw = localStorage.getItem(makeKey(config, name));
  if (!raw) return getEmptyValue(name);
  try {
    return JSON.parse(raw);
  } catch (err) {
    // Broken JSON (e.g. edited by hand) -> start empty instead of crashing.
    return getEmptyValue(name);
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
  COLLECTION_NAMES.forEach((col) => {
    localStorage.setItem(makeKey(config, col), JSON.stringify(seedData[col] ?? getEmptyValue(col)));
  });
  localStorage.removeItem(makeKey(config, "config"));
  const students = readCollection(config, "students");
  if (students.length > 0) {
    localStorage.setItem(makeKey(config, "activeUserId"), students[0].id);
  }
}

function getActiveUser(config) {
  const students = readCollection(config, "students");
  const sessionId = localStorage.getItem(makeKey(config, "session"));
  const activeId = sessionId || localStorage.getItem(makeKey(config, "activeUserId"));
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
    config
  };
  // Add every collection to the backup object (payload.students, payload.chat, ...)
  COLLECTION_NAMES.forEach((col) => {
    payload[col] = readCollection(config, col);
  });
  return JSON.stringify(payload, null, 2);
}

function importAllDataJson(config, jsonText) {
  const parsed = JSON.parse(jsonText);
  if (parsed.config) {
    saveConfigOverride(config, parsed.config);
  }
  COLLECTION_NAMES.forEach((col) => {
    if (Array.isArray(parsed[col]) || (col === "chat" && parsed.chat && typeof parsed.chat === "object")) {
      writeCollection(config, col, parsed[col]);
    }
  });
}
