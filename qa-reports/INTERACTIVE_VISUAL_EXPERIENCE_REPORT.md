# TalkMithra: Interactive Visual Experience & Signature Multilingual Particles Report

**Date:** November 27, 2026  
**Auditor / Designer:** Product Designer & Frontend Motion Engineer  
**Status:** **VERIFIED & OPERATIONAL**  

---

## 1. Signature Multilingual Floating Words (`FloatingLanguageParticles.tsx`)

A core brand visual experience was introduced to communicate TalkMithra's identity immediately: *different Indian languages, one connected community.*

### Cultural Words & Colors Displayed

| Script / Language | Word | Phonetic | English Meaning | Color Token & Hex |
| :--- | :--- | :--- | :--- | :--- |
| **Telugu (తెలుగు)** | **నమస్కారం** | *Namaskaram* | Hello / Greetings | Terracotta Coral (`#D95D39`) |
| **Hindi (हिन्दी)** | **नमस्ते** | *Namaste* | Greetings / Respect | Marigold Amber (`#D97706`) |
| **Tamil (தமிழ்)** | **வணக்கம்** | *Vanakkam* | Greetings / Welcome | Deep Peacock Indigo (`#1E3A5F`) |
| **Kannada (ಕನ್ನಡ)** | **ನಮಸ್ಕಾರ** | *Namaskara* | Hello / Salutations | Emerald Forest (`#047857`) |
| **Malayalam (മലയാളം)** | **നമസ്കാരം** | *Namaskaram* | Greetings | Royal Plum (`#6D28D9`) |
| **Bengali (বাংলা)** | **নমস্কার** | *Nomoshkar* | Hello / Warm Greetings | Crimson Rose (`#BE123C`) |
| **Punjabi (ਪੰਜਾਬੀ)** | **ਸਤ ਸ੍ਰੀ ਅਕਾਲ** | *Sat Sri Akaal* | Truth is the Timeless One | Saffron Gold (`#B45309`) |
| **Gujarati (ગુજરાતી)** | **કેમ છો** | *Kem Cho* | How are you? | Teal Cyan (`#0F766E`) |
| **Urdu (اردو)** | **آداب** | *Aadaab* | Respectful Salutations | Sapphire Blue (`#1D4ED8`) |
| **Marathi (मराठी)** | **नमस्कार** | *Namaskar* | Respectful Greeting | Burnt Orange (`#C2410C`) |

---

## 2. Cursor Physics & Framer Motion Mechanics

1. **Magnetic Attraction & Spring Physics:**
   - Tracks cursor coordinates dynamically using `useMotionValue`.
   - Applies smooth spring interpolation via `useSpring` (stiffness: 90, damping: 20).
   - Word badges calculate proximity (within 180px) and exert a gentle, pleasant magnetic pull (up to 16px) toward the user's cursor.
2. **Hover & Tap Feedback:**
   - Scales badge up to `1.15x`.
   - Casts a soft radial glow shadow matching the script's cultural accent color.
   - Reveals an animated floating tooltip displaying the phonetic transliteration, language name, and English meaning.
3. **Click to Pronounce:**
   - Clicking any word badge triggers an animated pulse and speaks the greeting aloud using `window.speechSynthesis` with Indian regional voice fallbacks (`te-IN`, `hi-IN`, `ta-IN`, `kn-IN`, `en-IN`).
4. **Ambient Idle Motion:**
   - Independent keyframe floating intervals (`floatY: -10px` to `-18px`, `rotate: [-1.5deg, 1.5deg]`) ensure the hero section feels living and energetic even when the user is idle.
5. **Responsive Layout Shield:**
   - Badges are positioned around whitespace and edges, never overlapping the main headline, language switcher, or primary Call-to-Action buttons.
   - On mobile viewports (`<640px`), secondary badges are gracefully hidden to prevent clutter, displaying the top 4 regional greetings.
