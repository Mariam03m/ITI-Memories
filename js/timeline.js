/* ==========================================================================
   ITI Memories - Journey Timeline (timeline.js)
   Milestones are sorted by date so the story reads from first day to graduation.
   ========================================================================== */

bootPage(({ config }) => {
  // Copy the array before sorting so we don't change the saved data order.
  const items = [...loadList(config, "timeline")].sort((a, b) => String(a.date).localeCompare(String(b.date)));

  renderList(
    document.getElementById("timeline-list"),
    items,
    (item) => `
      <div class="timeline-item card">
        <span class="badge badge-type">${escapeHtml(item.date)}</span>
        <h3 class="spaced-top-sm">${escapeHtml(item.title)}</h3>
        <p class="text-muted no-margin">${escapeHtml(item.description)}</p>
      </div>
    `,
    "No milestones yet."
  );
});
