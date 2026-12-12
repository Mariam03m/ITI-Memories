bootPage(({ config, seedData }) => {
  document.getElementById("cfg-branch").value = config.branchName;
  document.getElementById("cfg-intake").value = config.intake;
  document.getElementById("cfg-motto").value = config.motto;
  document.getElementById("cfg-accent").value = config.accentColor || "#BE1E2D";

  const statusEl = document.getElementById("setup-status");
  const ioBox = document.getElementById("json-io-box");

  document.getElementById("setup-config-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = saveConfigOverride(config, {
      branchName: document.getElementById("cfg-branch").value.trim(),
      intake: document.getElementById("cfg-intake").value.trim(),
      motto: document.getElementById("cfg-motto").value.trim(),
      accentColor: document.getElementById("cfg-accent").value
    });
    renderSharedChrome(updated);
    statusEl.textContent = "Saved intake branding to this browser's LocalStorage.";
    showToast("Branding saved in this browser.");
  });

  document.getElementById("export-json-btn").addEventListener("click", () => {
    ioBox.value = exportAllDataJson(config);
    statusEl.textContent = "Exported JSON snapshot.";
  });

  document.getElementById("import-json-btn").addEventListener("click", () => {
    try {
      importAllDataJson(config, ioBox.value);
      statusEl.textContent = "Imported JSON into LocalStorage. Reloading...";
      setTimeout(() => window.location.reload(), 400);
    } catch (err) {
      statusEl.textContent = "Invalid JSON format. Please check syntax and try again.";
    }
  });

  document.getElementById("reset-demo-btn").addEventListener("click", () => {
    resetToDemoData(config, seedData);
    statusEl.textContent = "Reset to demo data. Reloading...";
    setTimeout(() => window.location.reload(), 400);
  });
});
