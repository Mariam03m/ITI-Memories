bootPage(({ config }) => {
  const talks = readCollection(config, "cinema");
  document.getElementById("cinema-grid").innerHTML = talks.map((t) => `
    <article class="card">
      <span class="badge badge-type">${escapeHtml(t.topic)}</span>
      <h3>${escapeHtml(t.title)}</h3>
      <div class="text-muted" style="font-size:0.86rem;">Speaker: ${escapeHtml(t.speaker)}</div>
      <p style="margin:0;">${escapeHtml(t.summary)}</p>
      <a class="btn btn-secondary btn-small" style="width:fit-content;" href="${escapeHtml(t.link)}" target="_blank" rel="noopener noreferrer">Open Talk Link ↗</a>
    </article>
  `).join("");
});
