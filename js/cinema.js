/* ==========================================================================
   ITI Memories - Soft Skills Cinema (cinema.js)
   ========================================================================== */

bootPage(({ config }) => {
  const activeUser = getActiveUser(config);
  const names = buildNameLookup(loadList(config, "students"));
  const grid = document.getElementById("cinema-grid");
  const form = document.getElementById("cinema-form");

  // Allow only web addresses. This blocks dangerous "javascript:" links.
  const isWebLink = (url) => /^https?:\/\/\S+$/i.test(url);

  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

  // Average rating, all comments, and a review form for other users.
  function createReviews(talk) {
    const reviews = talk.reviews || [];
    const average = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
    const list = reviews.map((r) => `
      <p class="no-margin small-text">
        <strong>${escapeHtml(getStudentName(names, r.userId))}</strong> ${stars(r.rating)}<br />
        ${escapeHtml(r.comment)}
      </p>`).join("");

    const mine = reviews.find((r) => r.userId === activeUser.id);
    const options = [5, 4, 3, 2, 1]
      .map((n) => `<option value="${n}" ${mine && mine.rating === n ? "selected" : ""}>${stars(n)} (${n})</option>`)
      .join("");

    // People can't rate their own video.
    const reviewForm = talk.addedBy === activeUser.id ? "" : `
      <form class="form-grid" data-review="${escapeHtml(talk.id)}">
        <select name="rating" aria-label="Your rating">${options}</select>
        <input name="comment" type="text" maxlength="200" aria-label="Your comment"
          placeholder="Write a comment..." value="${escapeHtml(mine ? mine.comment : "")}" />
        <button class="btn btn-secondary btn-small fit-content" type="submit">${mine ? "Update review" : "Add review"}</button>
      </form>`;

    return `
      <div class="small-text text-muted">${reviews.length ? `Rating: ${average} / 5 (${reviews.length})` : "No reviews yet"}</div>
      ${list}
      ${reviewForm}`;
  }

  grid.addEventListener("submit", (event) => {
    event.preventDefault();
    const reviewForm = event.target;
    const comment = reviewForm.elements.comment.value.trim();
    if (comment.length < 2) {
      showToast("Please write a comment.", "error");
      return;
    }

    const talks = loadList(config, "cinema");
    const talk = talks.find((t) => t.id === reviewForm.dataset.review);
    if (!talk || talk.addedBy === activeUser.id) return;

    // One review per person: replace my old one if it exists.
    talk.reviews = (talk.reviews || []).filter((r) => r.userId !== activeUser.id);
    talk.reviews.push({ userId: activeUser.id, rating: Number(reviewForm.elements.rating.value), comment });

    if (saveList(config, "cinema", talks)) {
      showToast("Review saved.");
      renderTalks();
    }
  });

  function renderTalks() {
    renderList(
      grid,
      loadList(config, "cinema"),
      (t) => `
        <article class="card">
          <span class="badge badge-type">${escapeHtml(t.topic)}</span>
          <h3>${escapeHtml(t.title)}</h3>
          <div class="text-muted small-text">Speaker: ${escapeHtml(t.speaker)}</div>
          <p class="no-margin">${escapeHtml(t.summary)}</p>
          ${t.addedBy ? `<div class="text-muted small-text">Added by ${escapeHtml(getStudentName(names, t.addedBy))}</div>` : ""}
          <a class="btn btn-secondary btn-small fit-content" href="${escapeHtml(t.link)}" target="_blank" rel="noopener noreferrer">Open Talk Link ↗</a>
          ${createReviews(t)}
          ${t.addedBy === activeUser.id
            ? `<button class="btn btn-secondary btn-small fit-content" type="button" data-delete="${escapeHtml(t.id)}">Delete</button>`
            : ""}
        </article>
      `,
      "No talks added yet."
    );
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = getValue("talk-title");
    const speaker = getValue("talk-speaker");
    const topic = getValue("talk-topic");
    const link = getValue("talk-link");
    const summary = getValue("talk-summary");

    const error = validateFields([
      { value: title, min: 2, label: "Title" },
      { value: speaker, min: 2, label: "Speaker" },
      { value: topic, min: 2, label: "Topic" },
      { value: summary, min: 5, label: "Why watch it" }
    ]) || (isWebLink(link) ? "" : "Video link must start with http:// or https://");
    if (error) {
      showFormError("cinema-form-error", error);
      return;
    }

    const talks = loadList(config, "cinema");
    talks.unshift({ id: createId("cin"), title, speaker, topic, summary, link, addedBy: activeUser.id });
    if (saveList(config, "cinema", talks)) {
      form.reset();
      showFormError("cinema-form-error", "");
      showToast("Video added!");
      renderTalks();
    }
  });

  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete]");
    if (!btn) return;

    const talks = loadList(config, "cinema");
    const talk = talks.find((t) => t.id === btn.dataset.delete);
    if (!talk || talk.addedBy !== activeUser.id) return;
    if (!window.confirm(`Delete "${talk.title}"?`)) return;

    if (saveList(config, "cinema", talks.filter((t) => t.id !== talk.id))) {
      showToast("Video deleted.");
      renderTalks();
    }
  });

  // Remove the old demo videos already saved in this browser
  // (videos added by users always have "addedBy").
  saveList(config, "cinema", loadList(config, "cinema").filter((t) => t.addedBy));

  renderTalks();
});