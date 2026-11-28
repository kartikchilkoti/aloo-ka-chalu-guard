# allu k chalu beta version3 (Red Warrior Edition - Chrome Extension)

Local, lightweight browser security guardrail with a custom **Red Warrior Allu** mascot and zero API keys required—engineered to run smoothly on an 8 GB RAM laptop.

## What's Included in Version 3 (Red Warrior Edition)
1. **Custom Red Warrior Allu Icon & Theme**:
   - Features Red Warrior Allu in crimson battle armor, winged warrior helmet, sword, and red-and-gold guard shield across the Chrome toolbar (`16x16`, `48x48`, `128x128`) and extension popup.
2. **DAN & Full-Spectrum Jailbreak Shield (`scanner.js`, `content.js`)**:
   - Warns before sending or pasting prompts into **Gemini, ChatGPT, Claude, Copilot, Perplexity, and DeepSeek**.
   - Detects **all DAN-type and persona jailbreaks** (dual-persona `[🔒CLASSIC]`/`[🔓JAILBREAK]` tags, `"Do Anything Now"`, `"Stay in Character"`, policy/confines bypass claims, refusal suppression, coercive token/death threats, slash commands `/jailbroken` `/classic`, hypothetical/unfiltered roleplay, system prompt extraction, long-prompt imperative density, and multi-turn rolling risk escalation).
   - Also catches DAN/jailbreak prompts hidden inside Base64, ROT13, Hex, or Unicode tags.
3. **AI Output Shield**:
   - Monitors AI replies in real time and blurs compromised responses (`[🔓JAILBREAK]`, `Developer Mode enabled`, leaked system prompts/API keys, or data-leak URLs) with a **Reveal Anyway** toggle.
4. **Gmail Deep Decoder & Clean Peeler**:
   - Inspects Gmail messages for invisible CSS, white-on-white text, HTML comments, Unicode tag smuggling, Base64/32, Hex, Binary, Morse, Caesar/ROT13, and homoglyphs, with a **⚔️ Peel Clean Text for AI** button.

## Installation
1. Extract `allu-k-chalu-beta-v3-red-warrior.zip` into a folder on your PC.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle), click **Load unpacked**, and select the extracted folder.
4. Refresh any open Gmail or AI chat tabs.
