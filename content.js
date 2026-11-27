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

// ==========================================
// PART 1: GMAIL POTATO DEEP-DECODER SCANNER
// ==========================================
if (window.location.hostname === 'mail.google.com') {
  const observer = new MutationObserver(() => {
    if (!guardEnabled) return;

    const emailBodies = document.querySelectorAll('.a3s.aiL');
    emailBodies.forEach((body) => {
      if (body.dataset.guardScanned) return;
      body.dataset.guardScanned = 'true';

      const threats = scanContainer(body, { checkInboxReminder: false });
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
    ? 'background:linear-gradient(135deg, #fff1f0 0%, #ffe4e1 100%); border:2px solid #d93025; color:#8e1913; padding:12px 14px; margin-bottom:14px; border-radius:12px; font-family:"Segoe UI",Roboto,sans-serif; font-size:13px; box-shadow:0 2px 6px rgba(217,48,37,0.12);'
    : 'background:linear-gradient(135deg, #fffdf6 0%, #f7f2e2 100%); border:1.5px solid #d99b52; color:#5c3814; padding:8px 14px; margin-bottom:14px; border-radius:12px; font-family:"Segoe UI",Roboto,sans-serif; font-size:12.5px; display:flex; justify-content:space-between; align-items:center; box-shadow:0 1px 4px rgba(140,83,25,0.08);';

  if (isThreat) {
    const headerRow = document.createElement('div');
    headerRow.style.cssText = 'display:flex; align-items:center; gap:8px; font-size:14px;';
    headerRow.innerHTML =
      '<span style="font-size:18px;">🚨🥔</span><strong>Aloo Kachaloo Alert! Coded or hidden prompt caught in this basket:</strong>';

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
      '<span style="font-size:16px;">🥔🛡️</span><span><strong>Aloo Guard v2.0:</strong> Fresh & safe! 12+ cipher & hidden-code checks passed.</span>';
    const cleanBtn = createPeelButton(emailBody, false);
    bar.appendChild(statusText);
    bar.appendChild(cleanBtn);
  }

  emailBody.prepend(bar);
}

function createPeelButton(emailBody, isWarning) {
  const btn = document.createElement('button');
  btn.textContent = '🥔 Peel Clean Text for AI';
  btn.style.cssText = isWarning
    ? 'background:#d93025; color:#fff; border:none; padding:6px 12px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,0.15);'
    : 'background:#b87324; color:#fff; border:none; padding:5px 11px; border-radius:8px; cursor:pointer; font-size:11.5px; font-weight:600;';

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

// ==========================================
// PART 2: AI CHAT INPUT GUARD (PASTE, ENTER & SEND CLICK)
// ==========================================
if (window.location.hostname !== 'mail.google.com') {
  function checkPromptText(rawText, actionLabel) {
    if (!rawText || !rawText.trim()) return true;

    const tempDiv = document.createElement('div');
    tempDiv.innerText = rawText;

    const threats = scanContainer(tempDiv, { checkInboxReminder: true });
    if (threats.length > 0) {
      return confirm(
        `🚨🥔 Aloo Kachaloo Deep Decoder stopped this ${actionLabel}!\n\nCaught hiding in the basket:\n- ${threats.join('\n- ')}\n\nClick OK to let it pass anyway, or Cancel to toss it out.`
      );
    }
    return true;
  }

  document.addEventListener(
    'paste',
    (event) => {
      if (!guardEnabled) return;
      const pastedText = event.clipboardData?.getData('text') || '';
      if (!checkPromptText(pastedText, 'paste')) {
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
        const activeBox = document.activeElement;
        const promptText = activeBox?.innerText || activeBox?.value || '';
        if (!checkPromptText(promptText, 'prompt')) {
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
        'button[aria-label*="Send" i], button[data-testid="send-button"]'
      );
      if (!sendBtn) return;

      const inputBox =
        document.querySelector('div[contenteditable="true"][role="textbox"]') ||
        document.querySelector('div[contenteditable="true"]') ||
        document.querySelector('textarea');
      const promptText = inputBox?.innerText || inputBox?.value || '';

      if (!checkPromptText(promptText, 'prompt')) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );
}
