/* ==========================================================================
   ITI Memories - Community Chat SIMULATION (chat.js)
   Messages are saved only in THIS browser. Other students cannot see them.
   The "reply" is a fake message added by setTimeout to show the idea.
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
            <span class="text-muted">• ${escapeHtml(m.time)} (Local Sim)</span>
          </div>
          <div>${escapeHtml(m.text)}</div>
        </div>
      `,
      `No simulated messages in #${currentChannel} yet.`
    );
    msgBox.scrollTop = msgBox.scrollHeight; // jump to newest message
  }

  /* ---------- 4. Send ---------- */
  document.getElementById("chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addMessage(currentChannel, activeUser.id, text);
    input.value = "";
    renderMessages();

    // Fake reply after half a second, from the student set in config.json.
    const replyChannel = currentChannel;
    const replyFrom = config.simulatedReplyStudentId || "stu_03";
    if (replyFrom === activeUser.id) return; // don't reply to yourself

    setTimeout(() => {
      addMessage(replyChannel, replyFrom, "Simulated reply: Noted! Remember this chat runs locally in your browser.");
      if (currentChannel === replyChannel) renderMessages();
    }, 500);
  });

  renderMessages();
});
