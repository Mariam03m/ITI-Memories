/* ==========================================================================
   ITI Memories - Soft Skills Cinema (cinema.js)
   ========================================================================== */

bootPage(({ config }) => {
  renderList(
    document.getElementById("cinema-grid"),
    loadList(config, "cinema"),
    (t) => `
      <article class="card">
        <span class="badge badge-type">${escapeHtml(t.topic)}</span>
        <h3>${escapeHtml(t.title)}</h3>
        <div class="text-muted small-text">Speaker: ${escapeHtml(t.speaker)}</div>
        <p class="no-margin">${escapeHtml(t.summary)}</p>
        <a class="btn btn-secondary btn-small fit-content" href="${escapeHtml(t.link)}" target="_blank" rel="noopener noreferrer">Open Talk Link ↗</a>
      </article>
    `,
    "No talks added yet."
  );
});
