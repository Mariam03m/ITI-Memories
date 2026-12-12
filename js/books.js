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
        </article>
      `,
      "No books yet. Recommend the first one!"
    );
  }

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
