# 🇮🇳 TalkMithra (టాక్‌మిత్ర / बातमित्र / டாக்மித்ரா)

> **Learn any Indian language through real human conversations — no alphabet required.**  
> A peer-to-peer Indian language learning platform featuring dual-language verified native speakers, phonetic transliteration for 100% spoken fluency, LiveKit WebRTC interactive stages, and a post-session **Google Gemini AI Voice Practice Companion** trained on regional slang and conversation transcripts.

---

## 🌟 Key Features

### 1. 🗣️ "Spoken-Only" (No Script Required) Learning Track
- Master conversational Telugu, Hindi, Tamil, Kannada, and other Indian languages without first having to learn the written scripts.
- Real-time phonetic transliteration cards (syllable-by-syllable stress markers, e.g., *"Ela un-naa-ru?"*) guide pronunciation instantly.
- Seamless bridge-language explanations (e.g., learn Spoken Telugu explained through Tamil or Hindi).

### 2. 🌐 Global 22+ Scheduled Indian Languages Localization
- Instantaneous UI switching across English, తెలుగు (Telugu), हिन्दी (Hindi), தமிழ் (Tamil), and ಕನ್ನಡ (Kannada) with zero page reloads.
- Culturally attuned typography using Google Fonts: *Plus Jakarta Sans*, *Noto Sans Devanagari*, *Noto Sans Telugu*, *Noto Sans Tamil*, and *Noto Sans Kannada*.

### 3. 🎨 Role-Aware Dynamic Theming ("Role Aura")
- **Learner Workspace:** Warm Terracotta Coral (`#D95D39`) and Ivory Cream (`#FAF8F5`) for energetic discovery.
- **Teacher Workspace:** Deep Peacock Indigo (`#1E3A5F`) and Warm Sage for focused mentorship.
- Seamless CSS design-token shifts based on user persona without changing the familiar layout.

### 4. 🎓 Dual-Language Teacher Verification & Top-Scorer Ranking
- Teachers verify both their **Target Language** (what they teach) and **Bridge Language** (what they explain in).
- Automated proctored assessments evaluate target language idioms/slang and bridge language pedagogical clarity.
- Top scorers receive a prominent badge and automated ranking boost in the learner discovery feed.

### 5. 📡 LiveKit WebRTC Session Room
- High-fidelity real-time voice and video stage.
- **Mutual Video Consent Guard:** Video streams remain disabled until both learner and teacher mutually opt-in.
- Synchronized collaborative whiteboard / presentation slide viewer.
- Live speech-to-text transcription logging directly into Supabase session records.

### 6. 🤖 Gemini AI Voice Companion (AI Mithra)
- Powered by `@google/genai` (`gemini-2.5-flash`).
- Trained on live conversation transcripts and teacher review notes.
- **Authentic Regional Slang Engine:** Native Indian fillers and street phrases (*Rey, Bhaiya, Anna, Macha, Yaar, Scene ledhu, Chala bagundi, Romba nalla irukku*).
- **"Street Slang vs. Polite Form"** side-by-side comparison with dedicated regional voice speech synthesis (`te-IN`, `hi-IN`, `ta-IN`, `kn-IN`).
- Persona switching:
  - **Kavya:** Patient elder sister celebrating pronunciation progress.
  - **Arjun:** High-energy peer practicing fast street slang.
  - **Meera:** Thoughtful coach for structured fluency.

### 7. 🛡️ AI Abuse Shield & Moderation Vault
- Automated keyword filtering against harassment and abuse.
- In-session instant complaint and safety reporting modals.
- Comprehensive Admin Moderation Vault to review teacher credential documents and resolve safety flags.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling** | Tailwind CSS, Framer Motion, Lucide Icons |
| **Database & Auth** | Supabase (PostgreSQL, Row-Level Security, Auth, Storage) |
| **Realtime WebRTC** | LiveKit Cloud / LiveKit Server SDK |
| **AI Engine** | Google Gemini (`@google/genai` `gemini-2.5-flash`) |
| **Voice & Speech** | Web Speech Recognition API & Web SpeechSynthesis API (`*-IN` regional engines) |
| **Testing & QA** | Playwright Core, Custom 42-Screenshot E2E Suite |

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ or 20+
- A [Supabase](https://supabase.com) account and project
- A [Google AI Studio](https://aistudio.google.com/) API Key (`GEMINI_API_KEY`)
- A [LiveKit Cloud](https://livekit.io/) project (optional for WebRTC video)

### 2. Installation
```bash
git clone https://github.com/sanjeevsura/Talkmithra.git
cd Talkmithra
npm install --legacy-peer-deps
```

### 3. Environment Setup
Copy the example environment file:
```bash
cp .env.example .env.local
```

Fill in your credentials in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000

# LiveKit WebRTC
LIVEKIT_URL=wss://your-livekit-project.livekit.cloud
NEXT_PUBLIC_LIVEKIT_URL=wss://your-livekit-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_key
LIVEKIT_API_SECRET=your_livekit_secret

# AI Companion
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Database Migrations
Run the SQL scripts in order in your Supabase SQL Editor:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_onboarding_and_verification.sql`
3. `supabase/migrations/0003_sessions_ai_and_safety.sql`

Ensure a storage bucket named `teacher-documents` exists in Supabase Storage with public read access.

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📸 Automated QA & Visual Gallery

TalkMithra includes an automated Playwright screenshot suite covering all 10 core modules:
- 📊 **Audit Report:** [qa-reports/TALKMITHRA_COMPLETE_AUDIT_REPORT.md](qa-reports/TALKMITHRA_COMPLETE_AUDIT_REPORT.md)
- 🖼️ **Screenshot Gallery:** Open [qa-reports/screenshots/index.html](qa-reports/screenshots/index.html) in any browser to inspect the 42 full-resolution desktop and mobile captures.

---

## 📄 License

This project is licensed under the MIT License.
