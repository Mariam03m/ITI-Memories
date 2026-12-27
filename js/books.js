/* ==========================================================================
   ITI Memories - Book Club (books.js)
   ========================================================================== */

bootPage(({ config }) => {
  const activeUser = getActiveUser(config);
  const names = buildNameLookup(loadList(config, "students"));
  const grid = document.getElementById("books-grid");

  // "★★★★☆" for a rating of 4 (filled stars + empty stars = 5).
  function createStars(rating) {
    const filled = Math.max(1, Math.min(5, Number(rating) || 0));
    return "★".repeat(filled) + "☆".repeat(5 - filled);
  }

  // Average rating, all comments, and a small form for other users.
  function createReviews(book) {
    const reviews = book.reviews || [];
    const average = reviews.length
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;
    const list = reviews.map((r) => `
      <p class="no-margin small-text">
        <strong>${escapeHtml(getStudentName(names, r.userId))}</strong> ${createStars(r.rating)}<br />
        ${escapeHtml(r.comment)}
      </p>`).join("");

    const mine = reviews.find((r) => r.userId === activeUser.id);
    const chosen = mine ? mine.rating : 5;
    const options = [5, 4, 3, 2, 1]
      .map((n) => `<option value="${n}" ${n === chosen ? "selected" : ""}>${createStars(n)} (${n})</option>`)
      .join("");

    // People can't rate their own recommendation.
    const form = book.recommendedBy === activeUser.id ? "" : `
      <form class="form-grid" data-review="${escapeHtml(book.id)}">
        <select name="rating" aria-label="Your rating">${options}</select>
        <input name="comment" type="text" maxlength="200" aria-label="Your comment"
          placeholder="Write a comment..." value="${escapeHtml(mine ? mine.comment : "")}" required />
        <button class="btn btn-secondary btn-small fit-content" type="submit">${mine ? "Update review" : "Add review"}</button>
      </form>`;

    return `
      <div class="small-text text-muted">${average
        ? `Readers: ${average} / 5 (${reviews.length})`
        : "No reader reviews yet"}</div>
      ${list}
      ${form}`;
  }

  // One listener handles every review form.
  grid.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-review]");
    if (!form) return;
    event.preventDefault();

    const rating = Number(form.elements.rating.value);
    const comment = form.elements.comment.value.trim();
    if (comment.length < 2) {
      showToast("Please write a comment.", "error");
      return;
    }

    const books = loadList(config, "books");
    const book = books.find((b) => b.id === form.dataset.review);
    if (!book || book.recommendedBy === activeUser.id) return;

    // One review per person: replace my old one if it exists.
    book.reviews = (book.reviews || []).filter((r) => r.userId !== activeUser.id);
    book.reviews.push({ userId: activeUser.id, rating, comment });

    if (saveList(config, "books", books)) {
      showToast("Review saved.");
      renderBooks();
    }
  });

  function renderBooks() {
    renderList(
      grid,
      loadList(config, "books"),
      (b) => `
        <article class="card">
          <span class="badge badge-type">${escapeHtml(b.category || "Reading")}</span>
          <h3>${escapeHtml(b.title)}</h3>
          <div class="text-muted small-text">by ${escapeHtml(b.author)} • <span aria-label="Rating ${b.rating} of 5">${createStars(b.rating)}</span></div>
          <p class="no-margin">${escapeHtml(b.review)}</p>
          <div class="text-muted small-text">Recommended by ${escapeHtml(getStudentName(names, b.recommendedBy))}</div>
          ${createReviews(b)}
          ${b.recommendedBy === activeUser.id
            ? `<button class="btn btn-secondary btn-small fit-content" type="button" data-delete="${escapeHtml(b.id)}">Delete</button>`
            : ""}
        </article>
      `,
      "No books yet. Recommend the first one!"
    );
  }

  // One listener on the grid handles every Delete button.
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete]");
    if (!btn) return;

    const books = loadList(config, "books");
    const book = books.find((b) => b.id === btn.dataset.delete);
    if (!book || book.recommendedBy !== activeUser.id) return;
    if (!window.confirm(`Delete "${book.title}"?`)) return;

    if (saveList(config, "books", books.filter((b) => b.id !== book.id))) {
      showToast("Book deleted.");
      renderBooks();
    }
  });

  document.getElementById("book-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const title = getValue("book-title");
    const author = getValue("book-author");
    const review = getValue("book-review");

    const error = validateFields([
      { value: title, min: 2, label: "Title" },
      { value: author, min: 2, label: "Author" },
      { value: review, min: 5, label: "Takeaway" }
    ]);
    if (error) {
      showFormError("book-form-error", error);
      return;
    }

    const books = loadList(config, "books");
    books.unshift({
      id: createId("bk"),
      title,
      author,
      category: "Intake Pick",
      rating: Number(getValue("book-rating")),
      review,
      recommendedBy: activeUser.id
    });

    if (saveList(config, "books", books)) {
      event.target.reset();
      showFormError("book-form-error", "");
      showToast("Book added to the club shelf!");
      renderBooks();
    }
  });

  renderBooks();
});