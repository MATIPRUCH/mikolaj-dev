(() => {
  const feed = document.getElementById("discordFeed");
  const clearBtn = document.getElementById("clearFeed");
  const cmdButtons = document.querySelectorAll(".cmd-btn");
  const copyBtn = document.getElementById("copyEmailBtn");

  const nowTime = () => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `Today at ${hh}:${mm}`;
  };

  const COMMANDS = {
    alert: {
      slash: "/alert target:RTX-4070 max_price:450",
      embedClass: "embed-amber",
      title: "Price Alert Triggered",
      desc: "Watched listing dropped below target threshold and posted instantly via webhook.",
      fields: [
        { name: "Item", val: "RTX 4070 Super 12GB" },
        { name: "Current / Target", val: "$429 / $450 (-14%)" },
        { name: "Source Feed", val: "Monitor #04 (JSON API)" },
        { name: "Latency", val: "1.4s poll check" },
      ],
    },
    ticket: {
      slash: "/ticket topic:Custom-Bot-Order",
      embedClass: "embed-green",
      title: "Ticket #0142 Opened",
      desc: "Private channel provisioned with auto-role ping and transcript logging enabled.",
      fields: [
        { name: "Owner", val: "@client_user" },
        { name: "Status", val: "Open (Awaiting brief)" },
        { name: "Permissions", val: "Private + Staff role" },
        { name: "Log Format", val: "HTML / Markdown export" },
      ],
      interactiveTicket: true,
    },
    stats: {
      slash: "/stats window:24h",
      embedClass: "embed-cyan",
      title: "Worker & Server Telemetry",
      desc: "Live runtime check across Discord slash handler, scheduler, and CSV export queue.",
      fields: [
        { name: "Gateway Ping", val: "18 ms" },
        { name: "Tasks Executed", val: "142 / 142 (100%)" },
        { name: "Queued Jobs", val: "0 failed" },
        { name: "Uptime", val: "99.98% (14d)" },
      ],
    },
  };

  function appendUserMessage(cmdText) {
    const row = document.createElement("div");
    row.className = "msg-row";
    row.innerHTML = `
      <div class="avatar avatar-user" aria-hidden="true">U</div>
      <div class="msg-body">
        <div class="msg-meta">
          <span class="msg-author">you</span>
          <span class="msg-time">${nowTime()}</span>
        </div>
        <p class="msg-text">used <code>${cmdText}</code></p>
      </div>
    `;
    feed.appendChild(row);
  }

  function appendBotEmbed(spec) {
    const row = document.createElement("div");
    row.className = "msg-row";
    const fieldsHtml = spec.fields
      .map(
        (f) => `
        <div>
          <div class="embed-field-name">${f.name}</div>
          <div class="embed-field-val">${f.val}</div>
        </div>`
      )
      .join("");

    const actionsHtml = spec.interactiveTicket
      ? `<div class="embed-actions">
           <button type="button" class="embed-btn primary" data-ticket-action="claim">Claim Ticket</button>
           <button type="button" class="embed-btn success" data-ticket-action="transcript">Export Transcript</button>
         </div>`
      : "";

    row.innerHTML = `
      <div class="avatar avatar-bot" aria-hidden="true">M</div>
      <div class="msg-body">
        <div class="msg-meta">
          <span class="msg-author">MikolajBot</span>
          <span class="bot-tag">BOT</span>
          <span class="msg-time">${nowTime()}</span>
        </div>
        <div class="embed ${spec.embedClass}">
          <div class="embed-title">${spec.title}</div>
          <p class="embed-desc">${spec.desc}</p>
          <div class="embed-fields">${fieldsHtml}</div>
          ${actionsHtml}
        </div>
      </div>
    `;

    if (spec.interactiveTicket) {
      row.querySelectorAll(".embed-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.getAttribute("data-ticket-action");
          const statusVal = row.querySelectorAll(".embed-field-val")[1];
          if (action === "claim") {
            if (statusVal) statusVal.textContent = "Claimed by @Mikolaj";
            btn.textContent = "Claimed";
            btn.disabled = true;
          } else {
            btn.textContent = "Saved ticket-0142.md";
            btn.disabled = true;
          }
        });
      });
    }

    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  cmdButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-cmd");
      const spec = COMMANDS[key];
      if (!spec) return;
      appendUserMessage(spec.slash);
      window.setTimeout(() => appendBotEmbed(spec), 120);
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      feed.innerHTML = `
        <div class="msg-row">
          <div class="avatar avatar-bot" aria-hidden="true">M</div>
          <div class="msg-body">
            <div class="msg-meta">
              <span class="msg-author">MikolajBot</span>
              <span class="bot-tag">BOT</span>
              <span class="msg-time">${nowTime()}</span>
            </div>
            <p class="msg-text">Feed cleared. Click <code>/alert</code>, <code>/ticket</code>, or <code>/stats</code> below to test a command.</p>
          </div>
        </div>
      `;
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "nchurpita2@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = prev;
        }, 1600);
      } catch {
        copyBtn.textContent = email;
      }
    });
  }
})();
