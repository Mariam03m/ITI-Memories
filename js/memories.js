/* ==========================================================================
   ITI Memories - Memories Wall Controller (memories.js)
   Polaroid wall with category filter, shuffle, likes and an add form.
   ========================================================================== */

bootPage(({ config }) => {
  /* ---------- 1. Elements ---------- */
  const activeUser = getActiveUser(config);
  const names = buildNameLookup(loadList(config, "students"));

  const grid = document.getElementById("memories-grid");
  const filterSelect = document.getElementById("mem-category-filter");
  const form = document.getElementById("add-memory-form");
  const photoInput = document.getElementById("mem-photo");
  const photoUrlInput = document.getElementById("mem-img");
  const photoPreview = document.getElementById("mem-photo-preview");
  const photoPreviewImage = document.getElementById("mem-photo-preview-image");
  const photoName = document.getElementById("mem-photo-name");
  const submitButton = form.querySelector('button[type="submit"]');
  const submitButtonLabel = submitButton.textContent;
  const formTitle = form.querySelector("h3");
  const maxPhotoBytes = 10 * 1024 * 1024;
  const maxCompressedBytes = 300 * 1024;
  let selectedPhoto = null;
  let photoPreviewUrl = "";
  let editingMemoryId = null;
  let editingImageUrl = "";
  let savingMemory = false;

  function isAuthenticatedUser() {
    return localStorage.getItem(makeKey(config, "session")) === activeUser.id;
  }

  /* ---------- 2. Render ---------- */
  // listOverride lets "Shuffle" pass an already-mixed list.
  function renderMemories(listOverride) {
    let items = listOverride || loadList(config, "memories");

    if (!listOverride && filterSelect.value !== "ALL") {
      items = items.filter((m) => m.category === filterSelect.value);
    }

    renderList(
      grid,
      items,
      (m) => createPolaroidCard(m, getStudentName(names, m.authorId), true, isAuthenticatedUser() && m.authorId === activeUser.id),
      "No memories in this category yet."
    );
  }

  // Fisher–Yates shuffle: swap each item with a random earlier item.
  function shuffleArray(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function releasePhotoPreview() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    photoPreviewUrl = "";
    photoPreviewImage.removeAttribute("src");
    photoName.textContent = "";
    photoPreview.classList.add("hidden");
  }

  function clearSelectedPhoto() {
    selectedPhoto = null;
    editingImageUrl = "";
    photoInput.value = "";
    photoUrlInput.value = "";
    releasePhotoPreview();
    showFormError("mem-photo-error", "");
    photoInput.removeAttribute("aria-invalid");
  }

  function resetMemoryForm() {
    form.reset();
    editingMemoryId = null;
    clearSelectedPhoto();
    showFormError("mem-form-error", "");
    ["mem-title", "mem-caption", "mem-img"].forEach((inputId) => {
      document.getElementById(inputId).removeAttribute("aria-invalid");
    });
    formTitle.textContent = "New Polaroid Memory";
    submitButton.textContent = submitButtonLabel;
  }

  function showExistingPhotoPreview(imageUrl) {
    releasePhotoPreview();
    if (!imageUrl) return;
    photoPreviewImage.src = imageUrl;
    photoName.textContent = "Current photo";
    photoPreview.classList.remove("hidden");
  }

  function editMemory(memoryId) {
    if (!isAuthenticatedUser()) return;
    const memory = loadList(config, "memories").find((item) => item.id === memoryId);
    if (!memory || memory.authorId !== activeUser.id) return;

    resetMemoryForm();
    editingMemoryId = memory.id;
    editingImageUrl = memory.imageUrl || "";
    document.getElementById("mem-title").value = memory.title || "";
    document.getElementById("mem-caption").value = memory.caption || "";
    document.getElementById("mem-category").value = memory.category || "Labs & Coding";
    document.getElementById("mem-color").value = memory.cardColor || "#EADBC8";
    showExistingPhotoPreview(editingImageUrl);
    formTitle.textContent = "Edit Polaroid Memory";
    submitButton.textContent = "Update Memory";
    form.classList.remove("hidden");
    document.getElementById("mem-title").focus();
  }

  function showPhotoError(message) {
    showFormError("mem-photo-error", message);
    photoInput.setAttribute("aria-invalid", "true");
  }

  function loadPhotoImage(file) {
    const objectUrl = URL.createObjectURL(file);
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("This photo could not be opened. Try a JPG, PNG, WebP, or GIF."));
      };
      image.src = objectUrl;
    });
  }

  async function compressPhoto(file) {
    const image = await loadPhotoImage(file);
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height || width * height > 40000000) {
      throw new Error("This photo is too large to process. Choose a smaller image.");
    }

    const scale = Math.min(1, 1280 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare this photo.");

    context.fillStyle = "#faf7f2";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let compressed;
    for (const quality of [0.82, 0.72, 0.62, 0.52, 0.42]) {
      compressed = await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Your browser could not compress this photo."));
        }, "image/jpeg", quality);
      });
      if (compressed.size <= maxCompressedBytes) break;
    }

    if (!compressed || compressed.size > maxCompressedBytes) {
      throw new Error("This photo is still too large after compression. Try a smaller image.");
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Your browser could not read the prepared photo."));
      };
      reader.onerror = () => reject(new Error("Your browser could not read the prepared photo."));
      reader.readAsDataURL(compressed);
    });
  }

  /* ---------- 3. Events ---------- */

  // Always start a new memory with an empty form.
  document.getElementById("toggle-mem-form-btn").addEventListener("click", () => {
    resetMemoryForm();
    form.classList.remove("hidden");
  });

  document.getElementById("cancel-mem-form").addEventListener("click", () => {
    resetMemoryForm();
    form.classList.add("hidden");
  });

  photoInput.addEventListener("change", () => {
    releasePhotoPreview();
    selectedPhoto = null;
    showFormError("mem-photo-error", "");
    photoInput.removeAttribute("aria-invalid");

    const file = photoInput.files[0];
    if (!file) {
      showExistingPhotoPreview(editingImageUrl);
      return;
    }

    const acceptedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!acceptedTypes.includes(file.type.toLowerCase())) {
      photoInput.value = "";
      showPhotoError("Choose a JPG, PNG, WebP, or GIF image.");
      showToast("That file type is not supported.", "error");
      showExistingPhotoPreview(editingImageUrl);
      return;
    }
    if (file.size > maxPhotoBytes) {
      photoInput.value = "";
      showPhotoError("Choose a photo smaller than 10 MB.");
      showToast("That photo is too large to upload.", "error");
      showExistingPhotoPreview(editingImageUrl);
      return;
    }

    selectedPhoto = file;
    photoUrlInput.value = "";
    photoPreviewUrl = URL.createObjectURL(file);
    photoPreviewImage.src = photoPreviewUrl;
    photoName.textContent = file.name;
    photoPreview.classList.remove("hidden");
  });

  document.getElementById("remove-mem-photo").addEventListener("click", clearSelectedPhoto);

  photoUrlInput.addEventListener("input", () => {
    if (photoUrlInput.value.trim() && selectedPhoto) {
      selectedPhoto = null;
      photoInput.value = "";
      releasePhotoPreview();
    }
    photoUrlInput.removeAttribute("aria-invalid");
    showFormError("mem-form-error", "");
  });

  ["mem-title", "mem-caption"].forEach((inputId) => {
    const input = document.getElementById(inputId);
    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      showFormError("mem-form-error", "");
    });
  });

  filterSelect.addEventListener("change", () => renderMemories());

  document.getElementById("shuffle-memory-btn").addEventListener("click", () => {
    renderMemories(shuffleArray(loadList(config, "memories")));
  });

  // Like button (event delegation: one listener on the grid for all cards).
  grid.addEventListener("click", (event) => {
    const editButton = event.target.closest("button[data-edit]");
    if (editButton) {
      editMemory(editButton.dataset.edit);
      return;
    }

    const btn = event.target.closest("button[data-like]");
    if (!btn) return;

    const memories = loadList(config, "memories");
    const target = memories.find((m) => m.id === btn.dataset.like);
    if (!target) return;

    target.likes = (target.likes || 0) + 1;
    saveList(config, "memories", memories);
    renderMemories();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (savingMemory) return;

    const title = getValue("mem-title");
    const caption = getValue("mem-caption");
    const titleInput = document.getElementById("mem-title");
    const captionInput = document.getElementById("mem-caption");
    const photoUrl = getValue("mem-img");

    titleInput.removeAttribute("aria-invalid");
    captionInput.removeAttribute("aria-invalid");
    showFormError("mem-form-error", "");

    if (!title || !caption) {
      const missingField = title ? captionInput : titleInput;
      const message = title ? "Add a caption for this memory." : "Add a title for this memory.";
      missingField.setAttribute("aria-invalid", "true");
      showFormError("mem-form-error", message);
      missingField.focus();
      showToast(message, "error");
      return;
    }

    if (photoUrl) {
      try {
        const parsedUrl = new URL(photoUrl);
        if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
          throw new Error("Unsupported photo URL protocol.");
        }
      } catch {
        photoUrlInput.setAttribute("aria-invalid", "true");
        showFormError("mem-form-error", "Enter a valid http or https photo URL.");
        photoUrlInput.focus();
        return;
      }
    }

    savingMemory = true;
    submitButton.disabled = true;
    submitButton.textContent = "Saving memory...";
    const wasEditing = Boolean(editingMemoryId);

    try {
      const imageUrl = selectedPhoto ? await compressPhoto(selectedPhoto) : photoUrl || editingImageUrl;
      if (editingMemoryId && !isAuthenticatedUser()) {
        showToast("You must be logged in to edit a memory.", "error");
        return;
      }

      const memories = loadList(config, "memories");
      if (editingMemoryId) {
        const memory = memories.find((item) => item.id === editingMemoryId);
        if (!memory || memory.authorId !== activeUser.id) {
          showToast("This memory can no longer be edited.", "error");
          return;
        }
        Object.assign(memory, {
          title,
          caption,
          category: getValue("mem-category"),
          imageUrl,
          cardColor: getValue("mem-color")
        });
      } else {
        memories.unshift({
          id: createId("mem"),
          title,
          caption,
          category: getValue("mem-category"),
          authorId: activeUser.id,
          date: new Date().toISOString().slice(0, 10),
          imageUrl,
          cardColor: getValue("mem-color"),
          likes: 0
        });
      }

      if (saveList(config, "memories", memories)) {
        resetMemoryForm();
        form.classList.add("hidden");
        showToast(wasEditing ? "Memory updated!" : "Memory pinned to the wall!");
        renderMemories();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "The photo could not be saved.";
      showPhotoError(message);
      showToast(message, "error");
    } finally {
      savingMemory = false;
      submitButton.disabled = false;
      submitButton.textContent = submitButtonLabel;
    }
  });

  /* ---------- 4. First render ---------- */
  renderMemories();
});
