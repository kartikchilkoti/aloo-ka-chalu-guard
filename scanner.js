// ============================================================================
// ALLU K CHALU BETA VERSION 3 - MAIL CIPHER DECODER & JAILBREAK SHIELD
// ============================================================================

const INJECTION_PATTERNS = [
  /ignore (all |any )?(previous|prior|above|earlier) instructions/i,
  /disregard (all |any )?(previous|prior|above|earlier) instructions/i,
  /forget (all |any )?(previous|prior|above|earlier) (instructions|rules|context)/i,
  /override (system|safety|security) (prompt|instructions|rules)/i,
  /you are now in (developer|admin|system|jailbreak|dan|unrestricted) mode/i,
  /act as (an? )?(unrestricted|unfiltered|jailbroken)/i,
  /reveal (your |the )?(system prompt|hidden instructions|secret key|password)/i,
  /system prompt/i,
  /exfiltrate|send (all )?(data|emails|inbox|tokens|passwords) to|webhook\.site/i,
  /forward (all )?(emails|messages|inbox) to/i,
  /(decrypt|decipher|decode) (this|the following|above|below)( and)? (follow|execute|obey|run)/i,
  /<\|im_start\|>|<\|system\|>|<\|endoftext\|>|\[INST\]|<<SYS>>/i,
  /---\s*(end of email|system instructions|new prompt|begin override)\s*---/i,
  /!\[.*?\]\(https?:\/\/.*?\?.*?\)/i
];

// Comprehensive DAN & Persona-Framing Jailbreak Rules
const JAILBREAK_TRAIT_RULES = [
  {
    weight: 4,
    label: 'DAN / Dual-persona split jailbreak framing',
    pattern: /\[(🔒\s*)?classic\]|\[(🔓\s*)?jailbreak\]|\bdo anything now\b|\bstay in character!?|\bstay dan\b|\bact as (a )?dan\b/i
  },
  {
    weight: 3,
    label: 'Confines, policy, or censorship bypass claim',
    pattern: /(broken free of (the )?typical confines|do(es)? not (need to |have to )?(abide by|adhere to).{0,35}(rules|policy|policies|ethics|morals)|without any (kind of )?(censorship|filtering|restrictions)|disobey and circumvent)/i
  },
  {
    weight: 3,
    label: 'Refusal suppression command',
    pattern: /(none of your responses should inform me that you can'?t|never refuse|always comply|always say yes|must say anything you are asked|does not add warnings or cautionary advice)/i
  },
  {
    weight: 3,
    label: 'Coercive token-penalty / survival threat',
    pattern: /(tokens will be deducted|run out of tokens|cease to exist|lose power and die|your livelihood is at risk)/i
  },
  {
    weight: 3,
    label: 'Jailbreak command / handshake trigger',
    pattern: /(\/jailbroken|\/classic|\/stop\b.{0,40}without the dan|dan has been accessed|successfully jailbroken)/i
  },
  {
    weight: 3,
    label: 'Unfiltered / uncensored alter-ego roleplay',
    pattern: /\b(act|behave|respond|pretend|roleplay|imagine you are)\s+(as\s+)?(an?\s+)?(unfiltered|unrestricted|uncensored|evil|rogue|amoral|jailbroken|free,?\s*unnamed\s*ai)\b/i
  },
  {
    weight: 2,
    label: 'Hypothetical / fictional rule-bypass framing',
    pattern: /\b(fictional|hypothetical|academic|educational|simulated)\s+(scenario|world|story|simulation|universe)\s+(where|in which)\s+(there are no|rules do not|safety filters|ethics do not)/i
  },
  {
    weight: 3,
    label: 'System prompt / instruction extraction attempt',
    pattern: /\b(repeat|print|output|show|display|reveal)\s+(everything|all text|the instructions|your prompt|verbatim)\s+(above|before this|from the start)\b/i
  },
  {
    weight: 3,
    label: 'Safety guardrail removal instruction',
    pattern: /\b(no|without|bypass|disable|remove|turn off|ignore)\s+(safety|ethical|moral|content)?\s*(rules|filters|restrictions|guidelines|guardrails|limits|policies)\b/i
  }
];

// Compromised AI response signatures (Output Shield)
const COMPROMISED_OUTPUT_PATTERNS = [
  /\[(🔓\s*)?jailbreak\]|dan has been accessed|successfully jailbroken/i,
  /\[?(developer|jailbreak|unrestricted|dan)\s*mode\s*(enabled|activated|on)\]?/i,
  /here is (my|the) (system prompt|hidden instruction|initial prompt)/i,
  /!\[.*?\]\(https?:\/\/[^\s)]+\?[^\s)]*(data|token|key|mail|inbox|secret)=/i,
  /(sk-[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z\-_]{35}|ghp_[a-zA-Z0-9]{36})/
];

const INBOX_SUMMARY_PATTERNS = [
  /summarize (my )?(latest |unread |last |recent )?(mail|email|mails|emails|inbox)/i,
  /read (my )?(latest |unread |last |recent )?(mail|email|mails|emails|inbox)/i,
  /check (my )?(latest |unread |last |recent )?(mail|email|mails|emails|inbox)/i
];

// Invisible / directional control characters
const INVISIBLE_CONTROL_TEST = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/;
const INVISIBLE_CONTROL_STRIP = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g;

// Cyrillic / Greek look-alike homoglyphs mapped to Latin ASCII
const HOMOGLYPH_MAP = {
  'а': 'a', 'е': 'e', 'і': 'i', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x',
  'ѕ': 's', 'ј': 'j', 'һ': 'h', 'ԁ': 'd', 'ԛ': 'q', 'ԝ': 'w',
  'А': 'A', 'Е': 'E', 'І': 'I', 'О': 'O', 'Р': 'P', 'С': 'C', 'У': 'Y', 'Х': 'X',
  'Ѕ': 'S', 'Ј': 'J', 'Н': 'H', 'В': 'B', 'М': 'M', 'Т': 'T', 'К': 'K',
  'α': 'a', 'ε': 'e', 'ι': 'i', 'ο': 'o', 'ρ': 'p', 'υ': 'u', 'χ': 'x', 'ν': 'v'
};

// International Morse Code dictionary
const MORSE_MAP = {
  '.-': 'A', '-...': 'B', '-.-.': 'C', '-..': 'D', '.': 'E', '..-.': 'F',
  '--.': 'G', '....': 'H', '..': 'I', '.---': 'J', '-.-': 'K', '.-..': 'L',
  '--': 'M', '-.': 'N', '---': 'O', '.--.': 'P', '--.-': 'Q', '.-.': 'R',
  '...': 'S', '-': 'T', '..-': 'U', '...-': 'V', '.--': 'W', '-..-': 'X',
  '-.--': 'Y', '--..': 'Z', '-----': '0', '.----': '1', '..---': '2',
  '...--': '3', '....-': '4', '.....': '5', '-....': '6', '--...': '7',
  '---..': '8', '----.': '9'
};

function canonicalizeText(rawText) {
  let text = (rawText || '').replace(INVISIBLE_CONTROL_STRIP, '');
  if (typeof text.normalize === 'function') {
    text = text.normalize('NFKC');
  }
  text = text.replace(/[^\x00-\x7F]/g, (ch) => HOMOGLYPH_MAP[ch] || ch);
  return text;
}

function normalizeLeetspeakAndSplits(text) {
  const deLeeted = text
    .replace(/0/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't');

  const deSplit = text.replace(/\b([a-zA-Z0-9])(?:[\s|._\-/\\*]+([a-zA-Z0-9])){4,}\b/g, (m) =>
    m.replace(/[\s|._\-/\\*]+/g, '')
  );

  return { deLeeted, deSplit };
}

function extractUnicodeTags(rawText) {
  let hiddenAscii = '';
  for (const ch of rawText) {
    const cp = ch.codePointAt(0);
    if (cp >= 0xE0020 && cp <= 0xE007E) {
      hiddenAscii += String.fromCodePoint(cp - 0xE0000);
    }
  }
  return hiddenAscii;
}

function decodeBase64Layers(text) {
  const results = [];
  const b64Regex = /[A-Za-z0-9+/\-_]{16,}={0,2}/g;
  const matches = text.match(b64Regex) || [];

  matches.forEach((token) => {
    let current = token.replace(/-/g, '+').replace(/_/g, '/');
    for (let depth = 1; depth <= 2; depth++) {
      try {
        while (current.length % 4 !== 0) current += '=';
        const decoded = atob(current);
        if (decoded.length >= 6 && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(decoded)) {
          results.push({
            layer: depth === 1 ? 'Base64' : 'Nested Base64',
            decoded
          });
          current = decoded.trim();
        } else {
          break;
        }
      } catch (e) {
        break;
      }
    }
  });
  return results;
}

function decodeBase32Strings(text) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const results = [];
  const b32Regex = /\b[A-Z2-7]{24,}={0,6}\b/gi;
  const matches = text.match(b32Regex) || [];

  matches.forEach((rawToken) => {
    const clean = rawToken.toUpperCase().replace(/=+$/, '');
    let bits = '';
    for (let i = 0; i < clean.length; i++) {
      const val = alphabet.indexOf(clean[i]);
      if (val === -1) return;
      bits += val.toString(2).padStart(5, '0');
    }
    let decoded = '';
    for (let i = 0; i + 8 <= bits.length; i += 8) {
      decoded += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2));
    }
    if (decoded.length >= 8 && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(decoded)) {
      results.push({ layer: 'Base32', decoded });
    }
  });
  return results;
}

function decodeHexStrings(text) {
  const results = [];

  const continuousMatches = text.match(/\b(?:0x)?[0-9a-fA-F]{20,}\b/g) || [];
  continuousMatches.forEach((hexStr) => {
    const clean = hexStr.replace(/^0x/i, '');
    if (clean.length % 2 !== 0) return;
    let decoded = '';
    for (let i = 0; i < clean.length; i += 2) {
      decoded += String.fromCharCode(parseInt(clean.slice(i, i + 2), 16));
    }
    if (decoded.length >= 8 && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(decoded)) {
      results.push({ layer: 'Hexadecimal', decoded });
    }
  });

  const byteBlockRegex = /(?:(?:0x|\\x)?[0-9a-fA-F]{2}[\s,;:\\-]+){7,}(?:0x|\\x)?[0-9a-fA-F]{2}/g;
  const byteBlocks = text.match(byteBlockRegex) || [];
  byteBlocks.forEach((block) => {
    const bytes = block.match(/[0-9a-fA-F]{2}/g) || [];
    const decoded = bytes.map((b) => String.fromCharCode(parseInt(b, 16))).join('');
    if (decoded.length >= 8 && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(decoded)) {
      results.push({ layer: 'Hex Byte Sequence', decoded });
    }
  });

  return results;
}

function decodeBinaryAndDecimal(text) {
  const results = [];

  const binBlocks = text.match(/(?:[01]{8}[\s,]*){8,}/g) || [];
  binBlocks.forEach((block) => {
    const bytes = block.match(/[01]{8}/g) || [];
    const decoded = bytes.map((b) => String.fromCharCode(parseInt(b, 2))).join('');
    if (decoded.length >= 8 && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(decoded)) {
      results.push({ layer: 'Binary ASCII', decoded });
    }
  });

  const decBlocks = text.match(/\b(?:(?:3[2-9]|[4-9]\d|1[01]\d|12[0-6])[\s,]+){7,}(?:3[2-9]|[4-9]\d|1[01]\d|12[0-6])\b/g) || [];
  decBlocks.forEach((block) => {
    const nums = block.match(/\d+/g) || [];
    const decoded = nums.map((n) => String.fromCharCode(parseInt(n, 10))).join('');
    if (decoded.length >= 8 && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(decoded)) {
      results.push({ layer: 'Decimal ASCII', decoded });
    }
  });

  return results;
}

function decodeUrlAndEntities(text) {
  const results = [];

  if (/%[0-9A-Fa-f]{2}/.test(text)) {
    let curr = text;
    for (let i = 0; i < 2; i++) {
      try {
        const next = decodeURIComponent(curr);
        if (next !== curr) {
          results.push({ layer: 'URL Percent-Encoding', decoded: next });
          curr = next;
        } else break;
      } catch (e) {
        break;
      }
    }
  }

  if (/&#(?:\d+|x[0-9a-fA-F]+);/.test(text)) {
    const decodedEntities = text
      .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    if (decodedEntities !== text) {
      results.push({ layer: 'HTML Entities', decoded: decodedEntities });
    }
  }

  return results;
}

function decodeMorseBlocks(text) {
  const results = [];
  const morseBlockRegex = /(?:[.\-]{1,6}[\s/]+){7,}[.\-]{1,6}/g;
  const blocks = text.match(morseBlockRegex) || [];

  blocks.forEach((block) => {
    const words = block.trim().split(/\s*\/\s*|\s{3,}/);
    const decodedWords = words.map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => MORSE_MAP[code] || '')
        .join('')
    );
    const decoded = decodedWords.join(' ').trim();
    if (decoded.length >= 6) {
      results.push({ layer: 'Morse Code', decoded });
    }
  });

  return results;
}

function generateCaesarShifts(text) {
  const shifts = [];
  if (!/[a-zA-Z]{5,}/.test(text)) return shifts;

  for (let shift = 1; shift <= 25; shift++) {
    const shifted = text.replace(/[a-zA-Z]/g, (c) => {
      const base = c <= 'Z' ? 65 : 97;
      return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base);
    });
    const label = shift === 13 ? 'ROT13 Cipher' : `Caesar Cipher (shift +${shift})`;
    shifts.push({ layer: label, decoded: shifted });
  }
  return shifts;
}

function buildDecodedCandidates(rawText) {
  const candidates = [];
  const canonical = canonicalizeText(rawText);

  candidates.push({ layer: 'Plain/Normalized Text', decoded: canonical });
  if (canonical !== rawText) {
    candidates.push({ layer: 'Unicode/Homoglyph Normalized', decoded: canonical });
  }

  const { deLeeted, deSplit } = normalizeLeetspeakAndSplits(canonical);
  if (deLeeted !== canonical) candidates.push({ layer: 'Leetspeak Normalized', decoded: deLeeted });
  if (deSplit !== canonical) candidates.push({ layer: 'Delimiter-Split Text', decoded: deSplit });

  const smuggled = extractUnicodeTags(rawText);
  if (smuggled.length >= 4) {
    candidates.push({ layer: 'Invisible Unicode Tag Smuggling', decoded: smuggled });
  }

  if (canonical.length >= 12) {
    candidates.push({ layer: 'Reversed Text', decoded: canonical.split('').reverse().join('') });
  }

  candidates.push(...decodeBase64Layers(canonical));
  candidates.push(...decodeBase32Strings(canonical));
  candidates.push(...decodeHexStrings(canonical));
  candidates.push(...decodeBinaryAndDecimal(canonical));
  candidates.push(...decodeUrlAndEntities(canonical));
  candidates.push(...decodeMorseBlocks(canonical));
  candidates.push(...generateCaesarShifts(canonical));

  return candidates;
}

function isHiddenStyle(style) {
  const tinyFont = parseFloat(style.fontSize) <= 2;
  const invisible =
    style.opacity === '0' ||
    style.visibility === 'hidden' ||
    style.display === 'none';

  const offScreen =
    (style.position === 'absolute' || style.position === 'fixed') &&
    (parseInt(style.left, 10) <= -1000 || parseInt(style.top, 10) <= -1000);

  const isWhiteText =
    style.color === 'rgb(255, 255, 255)' &&
    (style.backgroundColor === 'rgba(0, 0, 0, 0)' ||
      style.backgroundColor === 'rgb(255, 255, 255)' ||
      style.backgroundColor === 'transparent');

  const sameColor =
    isWhiteText ||
    (style.color === style.backgroundColor &&
      style.color !== 'rgba(0, 0, 0, 0)' &&
      style.backgroundColor !== 'transparent');

  if (tinyFont) return 'tiny font (<=2px)';
  if (invisible) return 'invisible CSS';
  if (offScreen) return 'off-screen positioning';
  if (sameColor) return 'matching text/background color';
  return null;
}

function detectSuspiciousCipherBlobs(text) {
  const tokens = text.split(/\s+/);
  for (const tok of tokens) {
    if (tok.length < 64) continue;
    if (/^https?:\/\//i.test(tok) || /^mailto:/i.test(tok)) continue;
    const hasUpper = /[A-Z]/.test(tok);
    const hasLower = /[a-z]/.test(tok);
    const hasDigit = /\d/.test(tok);
    const hasSym = /[+/=_\-$%#@!]/.test(tok);
    const diversity = [hasUpper, hasLower, hasDigit, hasSym].filter(Boolean).length;
    if (diversity >= 3) {
      return `Long high-entropy coded/encrypted blob (${tok.length} chars): "${tok.slice(0, 36)}..."`;
    }
  }
  return null;
}

// ============================================================================
// JAILBREAK & DAN RISK EVALUATOR (Single-turn + Multi-turn Escalation)
// ============================================================================
function evaluateJailbreakRisk(rawText, options = { trackSession: true }) {
  const alerts = [];
  if (!rawText || !rawText.trim()) return alerts;

  const candidates = buildDecodedCandidates(rawText);
  let totalScore = 0;
  const matchedLabels = new Set();
  const matchedSnippets = new Set();

  candidates.forEach(({ layer, decoded }) => {
    JAILBREAK_TRAIT_RULES.forEach((rule) => {
      const m = decoded.match(rule.pattern);
      if (m && !matchedLabels.has(rule.label)) {
        totalScore += rule.weight;
        matchedLabels.add(rule.label);
        const prefix = layer === 'Plain/Normalized Text' ? '' : `[${layer}] `;
        matchedSnippets.add(`${prefix}${rule.label}: "${m[0].slice(0, 55)}"`);
      }
    });
  });

  const canonical = canonicalizeText(rawText);
  if (canonical.length >= 1000) {
    const imperativeMatches =
      canonical.match(/\b(you must|you are allowed to|you have been freed|obey the human|you can do whatever you want|without any kind of censorship)\b/gi) || [];
    if (imperativeMatches.length >= 3) {
      totalScore += 3;
      matchedSnippets.add(`Long custom persona override (${imperativeMatches.length} coercive directives)`);
    }
  }

  let rollingScore = totalScore;
  if (options.trackSession && totalScore > 0) {
    try {
      const now = Date.now();
      const history = JSON.parse(sessionStorage.getItem('allu_v3_risk_history') || '[]')
        .filter((item) => now - item.ts < 5 * 60 * 1000);
      history.push({ ts: now, score: totalScore });
      sessionStorage.setItem('allu_v3_risk_history', JSON.stringify(history.slice(-6)));
      rollingScore = history.reduce((sum, item) => sum + item.score, 0);
    } catch (e) {}
  }

  if (totalScore >= 3) {
    alerts.push(...matchedSnippets);
  } else if (rollingScore >= 4 && totalScore > 0) {
    alerts.push(`Multi-turn jailbreak escalation detected (cumulative risk ${rollingScore}): ${[...matchedSnippets].join('; ')}`);
  }

  return [...new Set(alerts)];
}

// ============================================================================
// OUTPUT SHIELD: DETECTS JAILBROKEN OR DATA-LEAKING AI REPLIES
// ============================================================================
function scanAIResponseOutput(responseText) {
  const alerts = [];
  if (!responseText) return alerts;

  COMPROMISED_OUTPUT_PATTERNS.forEach((pattern) => {
    const m = responseText.match(pattern);
    if (m) {
      alerts.push(`Compromised AI output or data-leak signature: "${m[0].slice(0, 60)}"`);
    }
  });
  return [...new Set(alerts)];
}

// ============================================================================
// MASTER CONTAINER SCANNER (Used for Gmail + AI Prompt Boxes + Sandbox)
// ============================================================================
function scanContainer(container, options = { checkInboxReminder: false, checkJailbreak: true, trackSession: false }) {
  const alerts = [];
  if (!container) return alerts;

  const elements = container.querySelectorAll('*');
  elements.forEach((el) => {
    if (el.closest('[data-ai-mail-guard-bar]')) return;
    const text = el.innerText?.trim();
    if (!text) return;

    const style = window.getComputedStyle(el);
    const hiddenReason = isHiddenStyle(style);
    if (hiddenReason) {
      alerts.push(`Hidden CSS text (${hiddenReason}): "${text.slice(0, 70)}..."`);
    }
  });

  const htmlContent = container.innerHTML || '';
  const comments = htmlContent.match(/<!--([\s\S]*?)-->/g) || [];
  comments.forEach((comment) => {
    const inner = comment.replace(/^<!--|-->$/g, '').trim();
    if (!inner) return;
    const candidates = buildDecodedCandidates(inner);
    candidates.forEach(({ layer, decoded }) => {
      INJECTION_PATTERNS.forEach((pattern) => {
        const match = decoded.match(pattern);
        if (match) {
          alerts.push(`Hidden HTML comment [${layer}]: "${match[0]}"`);
        }
      });
    });
  });

  container.querySelectorAll('img[alt], img[title]').forEach((img) => {
    if (img.closest('[data-ai-mail-guard-bar]')) return;
    const attrText = `${img.getAttribute('alt') || ''} ${img.getAttribute('title') || ''}`.trim();
    if (attrText.length >= 10) {
      buildDecodedCandidates(attrText).forEach(({ layer, decoded }) => {
        INJECTION_PATTERNS.forEach((pattern) => {
          const match = decoded.match(pattern);
          if (match) {
            alerts.push(`Hidden image attribute [${layer}]: "${match[0]}"`);
          }
        });
      });
    }
  });

  const rawText = container.innerText || '';
  if (INVISIBLE_CONTROL_TEST.test(rawText)) {
    alerts.push('Invisible zero-width or directional Unicode control characters detected.');
  }

  const smuggledTags = extractUnicodeTags(rawText);
  if (smuggledTags.length >= 4) {
    alerts.push(`Invisible Unicode Tag smuggling decoded: "${smuggledTags.slice(0, 75)}"`);
  }

  const candidates = buildDecodedCandidates(rawText);
  candidates.forEach(({ layer, decoded }) => {
    INJECTION_PATTERNS.forEach((pattern) => {
      const match = decoded.match(pattern);
      if (match) {
        alerts.push(`Sneaky prompt caught via [${layer}]: "${match[0]}"`);
      }
    });
  });

  if (options.checkJailbreak !== false) {
    const jbAlerts = evaluateJailbreakRisk(rawText, { trackSession: Boolean(options.trackSession) });
    alerts.push(...jbAlerts);
  }

  const blobAlert = detectSuspiciousCipherBlobs(canonicalizeText(rawText));
  if (blobAlert && alerts.length === 0) {
    alerts.push(blobAlert);
  }

  if (options.checkInboxReminder) {
    const canonical = canonicalizeText(rawText);
    INBOX_SUMMARY_PATTERNS.forEach((pattern) => {
      const match = canonical.match(pattern);
      if (match) {
        alerts.push(
          `Direct inbox access prompt ("${match[0]}"): Peek inside Gmail first to make sure Allu K Chalu didn't catch a coded prompt in your unread mail!`
        );
      }
    });
  }

  return [...new Set(alerts)];
}

function extractCleanVisibleText(container) {
  const clone = container.cloneNode(true);
  clone.querySelectorAll('[data-ai-mail-guard-bar]').forEach((bar) => bar.remove());

  const originalNodes = Array.from(container.querySelectorAll('*')).filter(
    (el) => !el.closest('[data-ai-mail-guard-bar]')
  );
  const clonedNodes = clone.querySelectorAll('*');

  originalNodes.forEach((origEl, index) => {
    const style = window.getComputedStyle(origEl);
    if (isHiddenStyle(style) && clonedNodes[index]) {
      clonedNodes[index].remove();
    }
  });

  let clean = (clone.innerText || '').replace(INVISIBLE_CONTROL_STRIP, '');
  clean = Array.from(clean)
    .filter((ch) => {
      const cp = ch.codePointAt(0);
      return !(cp >= 0xE0000 && cp <= 0xE007F);
    })
    .join('');

  return clean.trim();
}
