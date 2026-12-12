bootPage(({ config }) => {
  const items = readCollection(config, "timeline");
  document.getElementById("timeline-list").innerHTML = items.map((item) => `
    <div class="timeline-item card">
      <span class="badge badge-type">${escapeHtml(item.date)}</span>
      <h3 style="margin-top:0.35rem;">${escapeHtml(item.title)}</h3>
      <p class="text-muted" style="margin:0;">${escapeHtml(item.description)}</p>
    </div>
  `).join("");
});
