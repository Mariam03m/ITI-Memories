bootPage(({ config }) => {
  let channel = "general";
  const activeUser = getActiveUser(config);
  const students = readCollection(config, "students");
  const names = Object.fromEntries(students.map((s) => [s.id, s.name]));

  const msgBox = document.getElementById("chat-messages");
  const titleEl = document.getElementById("active-channel-title");

  function renderMessages() {
    const chatData = readCollection(config, "chat");
    const list = chatData[channel] || [];
    titleEl.textContent = `#${channel}`;
    msgBox.innerHTML = list.map((m) => `
      <div class="chat-bubble">
        <div style="font-size:0.8rem; font-weight:600;">
          ${escapeHtml(names[m.senderId] || activeUser.name)}
          <span class="text-muted" style="font-weight:400;">• ${escapeHtml(m.time)} (Local Sim)</span>
        </div>
        <div>${escapeHtml(m.text)}</div>
      </div>
    `).join("") || `<p class="text-muted">No simulated messages in #${escapeHtml(channel)} yet.</p>`;
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  document.querySelectorAll("button[data-channel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("button[data-channel]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      channel = btn.getAttribute("data-channel");
      renderMessages();
    });
  });

  document.getElementById("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;

    const chatData = readCollection(config, "chat");
    chatData[channel] = chatData[channel] || [];
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    chatData[channel].push({
      id: `msg_${Date.now()}`,
      senderId: activeUser.id,
      text,
      time: nowTime
    });
    writeCollection(config, "chat", chatData);
    input.value = "";
    renderMessages();

    const targetChannel = channel;
    setTimeout(() => {
      const updated = readCollection(config, "chat");
      updated[targetChannel].push({
        id: `msg_${Date.now() + 1}`,
        senderId: "stu_03",
        text: "Simulated reply: Noted! Remember this chat runs locally in your browser.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });
      writeCollection(config, "chat", updated);
      if (channel === targetChannel) renderMessages();
    }, 500);
  });

  renderMessages();
});
