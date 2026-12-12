bootPage(({ config }) => {
  const activeUser = getActiveUser(config);
  const grid = document.getElementById("books-grid");

  function renderBooks() {
    const books = readCollection(config, "books");
    grid.innerHTML = books.map((b) => `
      <article class="card">
        <span class="badge badge-type">${escapeHtml(b.category || "Reading")}</span>
        <h3>${escapeHtml(b.title)}</h3>
        <div class="text-muted" style="font-size:0.88rem;">by ${escapeHtml(b.author)} • Rating: ${"★".repeat(Number(b.rating) || 4)}</div>
        <p style="margin:0;">${escapeHtml(b.review)}</p>
      </article>
    `).join("");
  }

  document.getElementById("book-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("book-title").value.trim();
    const author = document.getElementById("book-author").value.trim();
    const review = document.getElementById("book-review").value.trim();
    if (!title || !author || !review) return;

    const books = readCollection(config, "books");
    books.unshift({
      id: `bk_${Date.now()}`,
      title,
      author,
      category: "Intake Pick",
      rating: 5,
      review,
      recommendedBy: activeUser.id
    });
    writeCollection(config, "books", books);
    e.target.reset();
    renderBooks();
  });

  renderBooks();
});
