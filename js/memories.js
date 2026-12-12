/* ==========================================================================
   ITI Memories - Memories Wall Controller (memories.js)
   ========================================================================== */

bootPage(({ config }) => {
  const activeUser = getActiveUser(config);
  const students = readCollection(config, "students");
  const namesById = Object.fromEntries(students.map((s) => [s.id, s.name]));

  const grid = document.getElementById("memories-grid");
  const filterSelect = document.getElementById("mem-category-filter");
  const form = document.getElementById("add-memory-form");

  document.getElementById("toggle-mem-form-btn").addEventListener("click", () => {
    form.style.display = form.style.display === "none" ? "grid" : "none";
  });

  function renderMemories(listOverride) {
    const allMemories = listOverride || readCollection(config, "memories");
    const cat = filterSelect.value;
    const items = listOverride ? allMemories : allMemories.filter((m) => cat === "ALL" || m.category === cat);

    grid.innerHTML = items.map((m) => `
      <article class="polaroid-card">
        <div class="polaroid-photo" style="background:${escapeHtml(m.cardColor || "#EADBC8")};">
          ${m.imageUrl ? `<img src="${escapeHtml(m.imageUrl)}" alt="${escapeHtml(m.title)}" />` : escapeHtml(m.category)}
        </div>
        <h3>${escapeHtml(m.title)}</h3>
        <p class="text-muted" style="margin:0;">${escapeHtml(m.caption)}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; margin-top:auto;" class="text-muted">
          <span>${escapeHtml(namesById[m.authorId] || "Classmate")} • ${escapeHtml(m.date)}</span>
          <button class="btn btn-secondary btn-small" data-like="${m.id}">♥ ${m.likes || 0}</button>
        </div>
      </article>
    `).join("") || `<p class="text-muted">No memories in this category yet.</p>`;
  }

  filterSelect.addEventListener("change", () => renderMemories());

  document.getElementById("shuffle-memory-btn").addEventListener("click", () => {
    const items = [...readCollection(config, "memories")];
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    renderMemories(items);
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-like]");
    if (!btn) return;
    const id = btn.getAttribute("data-like");
    const items = readCollection(config, "memories");
    const target = items.find((m) => m.id === id);
    if (target) {
      target.likes = (target.likes || 0) + 1;
      writeCollection(config, "memories", items);
      renderMemories();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("mem-title").value.trim();
    const category = document.getElementById("mem-category").value;
    const caption = document.getElementById("mem-caption").value.trim();
    const imageUrl = document.getElementById("mem-img").value.trim();
    const cardColor = document.getElementById("mem-color").value;
    if (!title || !caption) return;

    const items = readCollection(config, "memories");
    items.unshift({
      id: `mem_${Date.now()}`,
      title,
      caption,
      category,
      authorId: activeUser.id,
      date: new Date().toISOString().slice(0, 10),
      imageUrl,
      cardColor,
      likes: 1
    });
    writeCollection(config, "memories", items);
    form.reset();
    form.style.display = "none";
    renderMemories();
  });

  renderMemories();
});
