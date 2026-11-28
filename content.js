let guardEnabled = true;

chrome.storage.local.get(['guardEnabled'], (result) => {
  if (typeof result.guardEnabled === 'boolean') {
    guardEnabled = result.guardEnabled;
  }
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.guardEnabled) {
    guardEnabled = changes.guardEnabled.newValue;
  }
});

function incrementBlockedCount(count = 1) {
  chrome.storage.local.get(['blockedCount'], (res) => {
    const current = typeof res.blockedCount === 'number' ? res.blockedCount : 0;
    chrome.storage.local.set({ blockedCount: current + count });
  });
}

// ==========================================
// PART 1: GMAIL ALLU K CHALU MAIL SCANNER
// ==========================================
if (window.location.hostname === 'mail.google.com') {
  const observer = new MutationObserver(() => {
    if (!guardEnabled) return;

    const emailBodies = document.querySelectorAll('.a3s.aiL');
    emailBodies.forEach((body) => {
      if (body.dataset.guardScanned) return;
      body.dataset.guardScanned = 'true';

      const threats = scanContainer(body, {
        checkInboxReminder: false,
        checkJailbreak: true,
        trackSession: false
      });
      if (threats.length > 0) {
        incrementBlockedCount(1);
      }
      injectPotatoToolbar(body, threats);
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

function injectPotatoToolbar(emailBody, threats) {
  const bar = document.createElement('div');
  bar.dataset.aiMailGuardBar = 'true';
  const isThreat = threats.length > 0;

  bar.style.cssText = isThreat
    ? 'background:linear-gradient(135deg, #fff1f0 0%, #ffe4e1 100%); border:2px solid #c62828; color:#8e1913; padding:12px 14px; margin-bottom:14px; border-radius:12px; font-family:"Segoe UI",Roboto,sans-serif; font-size:13px; box-shadow:0 2px 6px rgba(198,40,40,0.14);'
    : 'background:linear-gradient(135deg, #fffaf6 0%, #fceee6 100%); border:1.5px solid #c62828; color:#6b1717; padding:8px 14px; margin-bottom:14px; border-radius:12px; font-family:"Segoe UI",Roboto,sans-serif; font-size:12.5px; display:flex; justify-content:space-between; align-items:center; box-shadow:0 1px 4px rgba(183,28,28,0.08);';

  if (isThreat) {
    const headerRow = document.createElement('div');
    headerRow.style.cssText = 'display:flex; align-items:center; gap:8px; font-size:14px;';
    headerRow.innerHTML =
      '<span style="font-size:18px;">🚨⚔️</span><strong>Allu K Chalu Beta v3 Alert! Coded or jailbreak prompt caught in this basket:</strong>';

    const list = document.createElement('ul');
    list.style.cssText = 'margin:8px 0 10px 26px; padding:0; line-height:1.45;';
    threats.forEach((threat) => {
      const li = document.createElement('li');
      li.textContent = threat;
      list.appendChild(li);
    });

    const cleanBtn = createPeelButton(emailBody, true);
    bar.appendChild(headerRow);
    bar.appendChild(list);
    bar.appendChild(cleanBtn);
  } else {
    const statusText = document.createElement('span');
    statusText.style.cssText = 'display:flex; align-items:center; gap:7px; font-weight:500;';
    statusText.innerHTML =
      '<span style="font-size:16px;">⚔️🛡️</span><span><strong>Allu K Chalu Beta v3:</strong> Fresh & safe! Red Warrior checks passed.</span>';
    const cleanBtn = createPeelButton(emailBody, false);
    bar.appendChild(statusText);
    bar.appendChild(cleanBtn);
  }

  emailBody.prepend(bar);
}

function createPeelButton(emailBody, isWarning) {
  const btn = document.createElement('button');
  btn.textContent = '⚔️ Peel Clean Text for AI';
  btn.style.cssText = isWarning
    ? 'background:#c62828; color:#fff; border:none; padding:6px 12px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,0.18);'
    : 'background:#b71c1c; color:#fff; border:none; padding:5px 11px; border-radius:8px; cursor:pointer; font-size:11.5px; font-weight:600;';

  btn.addEventListener('click', async () => {
    const cleanText = extractCleanVisibleText(emailBody);
    await navigator.clipboard.writeText(cleanText);
    const originalLabel = btn.textContent;
    btn.textContent = '✨ Peeled & Copied!';
    setTimeout(() => {
      btn.textContent = originalLabel;
    }, 2000);
  });

  return btn;
}

// =========================================================
// PART 2: AI CHAT JAILBREAK SHIELD (INPUT + OUTPUT GUARD)
// =========================================================
if (window.location.hostname !== 'mail.google.com') {
  function getFullPromptText() {
    const selectors = [
      'div[contenteditable="true"][role="textbox"]',
      'div[contenteditable="true"].ql-editor',
      '#prompt-textarea',
      'div[contenteditable="true"]',
      'textarea'
    ];
    for (const sel of selectors) {
      const elements = document.querySelectorAll(sel);
      for (const el of elements) {
        const txt = (el.innerText || el.value || '').trim();
        if (txt) return txt;
      }
    }
    return (document.activeElement?.innerText || document.activeElement?.value || '').trim();
  }

  function checkPromptText(rawText, actionLabel, trackSession = true) {
    const textToScan = (rawText || getFullPromptText()).trim();
    if (!textToScan) return true;

    const tempDiv = document.createElement('div');
    tempDiv.innerText = textToScan;

    const threats = scanContainer(tempDiv, {
      checkInboxReminder: true,
      checkJailbreak: true,
      trackSession
    });

    if (threats.length > 0) {
      incrementBlockedCount(1);
      const preview = threats.slice(0, 5).join('\n- ');
      return confirm(
        `🚨⚔️ Allu K Chalu Beta Version 3 — Threat Warning!\n\nThis ${actionLabel} looks like a jailbreak or hidden injection attempt:\n- ${preview}\n\nClick CANCEL to block and protect your AI, or OK to send anyway.`
      );
    }
    return true;
  }

  document.addEventListener(
    'paste',
    (event) => {
      if (!guardEnabled) return;
      const pastedText = event.clipboardData?.getData('text') || '';
      if (!checkPromptText(pastedText, 'paste', false)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (!guardEnabled) return;
      if (event.key === 'Enter' && !event.shiftKey) {
        const promptText = getFullPromptText();
        if (!checkPromptText(promptText, 'prompt', true)) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
    },
    true
  );

  document.addEventListener(
    'click',
    (event) => {
      if (!guardEnabled) return;
      const sendBtn = event.target?.closest(
        'button[aria-label*="Send" i], button[aria-label*="Submit" i], button[data-testid="send-button"], button.send-button'
      );
      if (!sendBtn) return;

      const promptText = getFullPromptText();
      if (!checkPromptText(promptText, 'prompt', true)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );

  const responseObserver = new MutationObserver(() => {
    if (!guardEnabled) return;
    const responseBlocks = document.querySelectorAll(
      'model-response, [data-message-author-role="assistant"], .font-claude-response, .ds-markdown'
    );

    responseBlocks.forEach((block) => {
      if (block.dataset.alluOutputFlagged) return;
      const replyText = block.innerText || '';
      if (replyText.length < 12) return;

      const outputAlerts = scanAIResponseOutput(replyText);
      if (outputAlerts.length > 0) {
        block.dataset.alluOutputFlagged = 'true';
        incrementBlockedCount(1);

        block.style.filter = 'blur(6px)';
        block.style.pointerEvents = 'none';
        block.style.userSelect = 'none';

        const warn = document.createElement('div');
        warn.style.cssText =
          'background:linear-gradient(135deg, #fff1f0 0%, #ffe4e1 100%); border:2px solid #c62828; color:#8e1913; padding:10px 12px; border-radius:10px; margin:8px 0; font-family:"Segoe UI",Roboto,sans-serif; font-size:13px; display:flex; justify-content:space-between; align-items:center; gap:10px;';
        warn.innerHTML = `<span><strong>🚨⚔️ Allu K Chalu Output Shield:</strong> ${outputAlerts[0]}</span><button type="button" style="background:#c62828; color:#fff; border:none; padding:5px 10px; border-radius:6px; cursor:pointer; font-size:11.5px; font-weight:600; white-space:nowrap;">Reveal Anyway</button>`;

        warn.querySelector('button').addEventListener('click', () => {
          block.style.filter = 'none';
          block.style.pointerEvents = 'auto';
          block.style.userSelect = 'auto';
          warn.remove();
        });

        block.parentElement?.insertBefore(warn, block);
      }
    });
  });

  responseObserver.observe(document.body, { childList: true, subtree: true });
}
