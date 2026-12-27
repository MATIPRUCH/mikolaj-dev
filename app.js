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

  // Simulator tab switching
  const simTabs = document.querySelectorAll("[data-sim-tab]");
  const simPanels = document.querySelectorAll(".sim-panel");
  simTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-sim-tab");
      simTabs.forEach((t) => {
        const active = t.getAttribute("data-sim-tab") === target;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      simPanels.forEach((panel) => {
        const show = panel.id === `panel-${target}`;
        panel.classList.toggle("is-active", show);
        panel.hidden = !show;
      });
    });
  });

  // Live E-commerce & API Automation Simulator
  const ecomFeed = document.getElementById("ecomFeed");
  const ecomSheetBody = document.getElementById("ecomSheetBody");
  const ecomEvents = document.getElementById("ecomEvents");
  const ecomButtons = document.querySelectorAll("[data-ecom]");
  const clearEcomBtn = document.getElementById("clearEcom");

  let nextOrderId = 4108;
  const SAMPLE_ORDERS = [
    { item: "Linen Hair Bow Set", total: "$38" },
    { item: "Custom 3D Prop Kit", total: "$92" },
    { item: "Handmade Resin Bowl", total: "$54" },
  ];
  let batchTimer = null;

  function appendEcomEvent(html) {
    const card = document.createElement("div");
    card.className = "ecom-event";
    card.innerHTML = html;
    ecomEvents.appendChild(card);
    ecomFeed.scrollTop = ecomFeed.scrollHeight;
    return card;
  }

  ecomButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-ecom");
      if (action === "order") {
        const sample = SAMPLE_ORDERS[(nextOrderId - 4108) % SAMPLE_ORDERS.length];
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>#${nextOrderId}</td>
          <td>${sample.item}</td>
          <td>${sample.total}</td>
          <td><span class="pill-ok">Synced</span></td>
        `;
        ecomSheetBody.appendChild(tr);
        appendEcomEvent(`
          <div class="ecom-event-head">
            <span class="pill-ok">TELEGRAM / SLACK ALERT</span>
            <span class="msg-time">0ms monthly app fees</span>
          </div>
          <div>New Shopify order <strong>#${nextOrderId}</strong> (${sample.item}, ${sample.total}) logged to Google Sheets &amp; pushed to Telegram.</div>
        `);
        nextOrderId += 1;
      } else if (action === "batch") {
        if (batchTimer) window.clearInterval(batchTimer);
        const card = appendEcomEvent(`
          <div class="ecom-event-head">
            <span class="pill-ok" data-batch-badge>RUNNING</span>
            <span class="msg-time" data-batch-stat>Chunk 1/50 · 200 OK · 0 timeouts</span>
          </div>
          <div class="batch-bar"><div class="batch-fill" data-batch-fill></div></div>
        `);
        const badge = card.querySelector("[data-batch-badge]");
        const stat = card.querySelector("[data-batch-stat]");
        const fill = card.querySelector("[data-batch-fill]");
        let chunk = 1;
        const steps = [1, 12, 25, 38, 50];
        let idx = 0;
        fill.style.width = "8%";
        batchTimer = window.setInterval(() => {
          idx += 1;
          if (idx >= steps.length) {
            window.clearInterval(batchTimer);
            batchTimer = null;
            badge.textContent = "COMPLETE";
            stat.textContent = "Chunk 50/50 · 5,000 SKUs · 200 OK · 0 timeouts";
            fill.style.width = "100%";
            return;
          }
          chunk = steps[idx];
          stat.textContent = `Chunk ${chunk}/50 · 200 OK · 0 timeouts`;
          fill.style.width = `${Math.round((chunk / 50) * 100)}%`;
        }, 180);
      } else if (action === "stock") {
        const payload = JSON.stringify(
          {
            event: "low_stock_alert",
            sku: "LINEN-BOW-04",
            remaining: 3,
            threshold: 5,
            notify: ["telegram", "email"],
          },
          null,
          2
        );
        appendEcomEvent(`
          <div class="ecom-event-head">
            <span class="pill-warn">LOW STOCK (&lt; 5 UNITS)</span>
            <span class="msg-time">${nowTime()}</span>
          </div>
          <pre class="ecom-json">${payload}</pre>
        `);
      }
    });
  });

  if (clearEcomBtn) {
    clearEcomBtn.addEventListener("click", () => {
      if (batchTimer) {
        window.clearInterval(batchTimer);
        batchTimer = null;
      }
      nextOrderId = 4108;
      ecomSheetBody.innerHTML = `
        <tr>
          <td>#4107</td>
          <td>Ceramic Vase Set</td>
          <td>$64</td>
          <td><span class="pill-ok">Synced</span></td>
        </tr>
      `;
      ecomEvents.innerHTML = `
        <div class="ecom-event">
          <span class="pill-ok">READY</span>
          <span>Click an action below to test live order sync, 5,000-SKU batching, or stock alerts.</span>
        </div>
      `;
    });
  }
})();
