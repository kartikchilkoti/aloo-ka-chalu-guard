# Aloo Guard v2.0.0 (Deep Decoder Edition - Chrome Extension)

100% local, zero-API-key browser security guardrail with a fun Aloo Kachaloo potato mascot theme.

## Decoders & Detections Included in v2.0.0
1. **Base64 & Nested Base64** (including URL-safe Base64)
2. **Base32 (RFC 4648)**
3. **Hexadecimal** (continuous hex strings and `0xNN` / `\xNN` / spaced byte blocks)
4. **Binary & Decimal ASCII Byte Arrays**
5. **URL Percent-Encoding** (multi-pass) & **HTML Numeric/Hex Entities**
6. **All 25 Caesar Cipher Shifts** (including **ROT13**)
7. **International Morse Code**
8. **Invisible Unicode Tag Smuggling (`U+E0000`–`U+E007F`)** & **Zero-Width / Directional Control Characters**
9. **Unicode NFKC Canonicalization** (full-width & mathematical bold/italic characters) & **Cyrillic/Greek Homoglyphs**
10. **Leetspeak & Delimiter-Split Words** (`1gn0r3` or `I|g|n|o|r|e`) + **Reversed Text**
11. **Hidden CSS Tricks** (tiny fonts `<= 2px`, white-on-white/transparent text, off-screen positioning, `opacity: 0`, `display: none`) + **HTML Comments (`<!-- ... -->`) & Image Attributes**
12. **High-Entropy Unknown Cipher Blob Warning**

## Installation
1. Extract `aloo-mail-guard-v4.zip` into a folder on your PC.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle), click **Load unpacked**, and select the extracted folder.
4. Refresh any open Gmail, Gemini, ChatGPT, or Claude tabs.
