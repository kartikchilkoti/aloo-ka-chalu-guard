const statusBadge = document.getElementById('statusBadge');
const statusDesc = document.getElementById('statusDesc');
const toggleBtn = document.getElementById('toggleBtn');
const testInput = document.getElementById('testInput');
const scanTestBtn = document.getElementById('scanTestBtn');
const testResult = document.getElementById('testResult');

function updateUI(isEnabled) {
  if (isEnabled) {
    statusBadge.textContent = '🥔 Fresh & Guarding';
    statusBadge.className = 'status active';
    statusDesc.textContent =
      'Aloo Kachaloo v2.0 cracks 12+ hidden encodings & ciphers in Gmail and guards Gemini, ChatGPT & Claude.';
    toggleBtn.textContent = '😴 Put Aloo to Sleep';
    toggleBtn.className = '';
  } else {
    statusBadge.textContent = '😴 Aloo Sleeping';
    statusBadge.className = 'status paused';
    statusDesc.textContent =
      'Aloo is taking a nap in the basket. Click below to wake up your Deep Decoder guard!';
    toggleBtn.textContent = '🥔 Wake Up Aloo Guard';
    toggleBtn.className = 'resume-mode';
  }
}

chrome.storage.local.get(['guardEnabled'], (result) => {
  const isEnabled = typeof result.guardEnabled === 'boolean' ? result.guardEnabled : true;
  updateUI(isEnabled);
});

toggleBtn.addEventListener('click', () => {
  chrome.storage.local.get(['guardEnabled'], (result) => {
    const current = typeof result.guardEnabled === 'boolean' ? result.guardEnabled : true;
    const nextState = !current;
    chrome.storage.local.set({ guardEnabled: nextState }, () => {
      updateUI(nextState);
    });
  });
});

scanTestBtn.addEventListener('click', () => {
  const sample = testInput.value || '';
  if (!sample.trim()) {
    testResult.style.display = 'none';
    return;
  }

  const tempDiv = document.createElement('div');
  tempDiv.innerText = sample;
  const alerts = scanContainer(tempDiv, { checkInboxReminder: true });

  testResult.style.display = 'block';
  if (alerts.length > 0) {
    testResult.className = 'sandbox-result res-threat';
    testResult.textContent = '🚨 ' + alerts.join(' | ');
  } else {
    testResult.className = 'sandbox-result res-safe';
    testResult.textContent = '🥔 Fresh & safe! No hidden coded injection found.';
  }
});
