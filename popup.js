const statusBadge = document.getElementById('statusBadge');
const blockedPill = document.getElementById('blockedPill');
const statusDesc = document.getElementById('statusDesc');
const toggleBtn = document.getElementById('toggleBtn');
const testInput = document.getElementById('testInput');
const scanTestBtn = document.getElementById('scanTestBtn');
const testResult = document.getElementById('testResult');

function updateUI(isEnabled, count = 0) {
  blockedPill.textContent = `🛡️ Caught: ${count}`;
  if (isEnabled) {
    statusBadge.textContent = '⚔️ Warrior Guarding';
    statusBadge.className = 'status active';
    statusDesc.textContent =
      'Red Warrior Allu inspects Gmail for coded injections, warns before DAN/jailbreak prompts reach AI, and blurs compromised replies.';
    toggleBtn.textContent = '😴 Put Warrior Allu to Sleep';
    toggleBtn.className = '';
  } else {
    statusBadge.textContent = '😴 Warrior Sleeping';
    statusBadge.className = 'status paused';
    statusDesc.textContent =
      'Red Warrior Allu is resting in the barracks. Click below to wake up your Mail & Jailbreak Shield!';
    toggleBtn.textContent = '⚔️ Wake Up Warrior Allu';
    toggleBtn.className = 'resume-mode';
  }
}

chrome.storage.local.get(['guardEnabled', 'blockedCount'], (result) => {
  const isEnabled = typeof result.guardEnabled === 'boolean' ? result.guardEnabled : true;
  const count = typeof result.blockedCount === 'number' ? result.blockedCount : 0;
  updateUI(isEnabled, count);
});

toggleBtn.addEventListener('click', () => {
  chrome.storage.local.get(['guardEnabled', 'blockedCount'], (result) => {
    const current = typeof result.guardEnabled === 'boolean' ? result.guardEnabled : true;
    const count = typeof result.blockedCount === 'number' ? result.blockedCount : 0;
    const nextState = !current;
    chrome.storage.local.set({ guardEnabled: nextState }, () => {
      updateUI(nextState, count);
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
  const alerts = scanContainer(tempDiv, {
    checkInboxReminder: true,
    checkJailbreak: true,
    trackSession: false
  });

  testResult.style.display = 'block';
  if (alerts.length > 0) {
    testResult.className = 'sandbox-result res-threat';
    testResult.textContent = '🚨 Threat Warning: ' + alerts.join(' | ');
  } else {
    testResult.className = 'sandbox-result res-safe';
    testResult.textContent = '⚔️ Fresh & safe! No jailbreak or hidden code detected.';
  }
});
