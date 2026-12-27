/* ==========================================================================
   ITI Memories - Community Chat (chat.js)
   Messages are saved only in this browser.
   ========================================================================== */

bootPage(({ config }) => {
  /* ---------- 1. Data & elements ---------- */
  const activeUser = getActiveUser(config);
  const names = buildNameLookup(loadList(config, "students"));

  // Channel names come from config.json; if missing, use the channels found in saved data.
  const channels = config.chatChannels || Object.keys(loadList(config, "chat"));
  let currentChannel = channels[0] || "general";

  const channelList = document.getElementById("channel-list");
  const msgBox = document.getElementById("chat-messages");
  const titleEl = document.getElementById("active-channel-title");
  const input = document.getElementById("chat-input");

  /* ---------- 2. Channel buttons (generated, not hardcoded in HTML) ---------- */
  channelList.innerHTML = channels.map((name, index) => `
    <button class="tab-btn ${index === 0 ? "active" : ""}" type="button" data-tab="${escapeHtml(name)}">#${escapeHtml(name)}</button>
  `).join("");

  setupTabs(channelList, (channelName) => {
    currentChannel = channelName;
    renderMessages();
  });

  // Remove old automatic replies that are already saved in this browser.
  const saved = loadList(config, "chat");
  for (const name in saved) {
    saved[name] = saved[name].filter((m) => !m.text.startsWith("Simulated reply"));
  }
  saveList(config, "chat", saved);

  /* ---------- 3. Messages ---------- */

  // Adds one message to a channel and saves it.
  function addMessage(channelName, senderId, text) {
    const chatData = loadList(config, "chat");
    if (!chatData[channelName]) chatData[channelName] = [];
    chatData[channelName].push({ id: createId("msg"), senderId, text, time: getShortTime() });
    saveList(config, "chat", chatData);
  }

  function renderMessages() {
    const messages = loadList(config, "chat")[currentChannel] || [];
    titleEl.textContent = `#${currentChannel}`;

    renderList(
      msgBox,
      messages,
      (m) => `
        <div class="chat-bubble ${m.senderId === activeUser.id ? "chat-bubble-mine" : ""}">
          <div class="chat-meta">
            ${escapeHtml(getStudentName(names, m.senderId))}
            <span class="text-muted">• ${escapeHtml(m.time)}</span>
          </div>
          <div>${escapeHtml(m.text)}</div>
          ${m.senderId === activeUser.id
            ? `<button class="btn btn-secondary btn-small" type="button" data-delete="${messages.indexOf(m)}">Delete</button>`
            : ""}
        </div>
      `,
      `No messages in #${currentChannel} yet.`
    );
    msgBox.scrollTop = msgBox.scrollHeight; // jump to newest message
  }

  // Delete one of my own messages.
  msgBox.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete]");
    if (!btn) return;

    const chatData = loadList(config, "chat");
    const messages = chatData[currentChannel] || [];
    const index = Number(btn.dataset.delete);
    if (!messages[index] || messages[index].senderId !== activeUser.id) return;
    if (!window.confirm("Delete this message?")) return;

    messages.splice(index, 1);
    saveList(config, "chat", chatData);
    renderMessages();
  });

  /* ---------- 4. Send ---------- */
  document.getElementById("chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addMessage(currentChannel, activeUser.id, text);
    input.value = "";
    renderMessages();
  });

  renderMessages();
});