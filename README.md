# 360 Ghar — AI Property Search Assistant

> India's AI & VR-Powered Real Estate Platform — Technical Assignment Submission

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![OpenRouter](https://img.shields.io/badge/LLM-OpenRouter-orange) ![Model](https://img.shields.io/badge/Model-google%2Fgemma--3--27b--it%3Afree-blue)

---

## Live Demo

**[→ View Live on Vercel](#)** *(replace with your Vercel URL after deploy)*

---

## What Was Built

A polished, AI-powered property search experience that lets users describe what they're looking for in plain language (or by voice) and returns ranked, contextually-matched property cards — just like the assignment required.

### Features Implemented

| Requirement | Status |
|---|---|
| Natural language query parsing via LLM | ✅ |
| Structured filters (BHK, price, location, amenities) | ✅ |
| Property cards with match reason badges | ✅ |
| AI-generated personalised property summary (live LLM call) | ✅ |
| 360° VR thumbnail badge | ✅ |
| 12 realistic mock Gurgaon properties | ✅ |
| **Bonus: Voice Input** via Web Speech API | ✅ |
| **Bonus: AI Follow-up Clarification Question** | ✅ (added second bonus) |
| Graceful fallback when no API key provided | ✅ |
| Fully responsive design | ✅ |

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React 18 | Faster web prototype, easier Loom demo, no APK needed |
| Styling | Custom CSS (no framework) | Full design control, no Tailwind class bloat |
| LLM API | OpenRouter | Free tier, no credit card, great model variety |
| Model | `google/gemma-3-27b-it:free` | Best free model for structured JSON output + natural language |
| Fonts | Playfair Display + DM Sans | Luxury real estate aesthetic |
| Icons | Lucide React | Clean, consistent iconography |
| Voice | Web Speech API (built-in browser) | Zero dependency, works great in Chrome |

---

## Setup & Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/360ghar-property-search
cd 360ghar-property-search

# 2. Install dependencies
npm install

# 3. Start dev server
npm start
# App opens at http://localhost:3000
```

### Adding Your OpenRouter API Key

1. Sign up free at [openrouter.ai](https://openrouter.ai) — no credit card needed
2. Go to [openrouter.ai/keys](https://openrouter.ai/keys) and create a key
3. Click **"Connect AI"** in the top-right of the app
4. Paste your key (starts with `sk-or-v1-...`)

Your key is saved only in `localStorage` in your browser — it never touches any backend.

> **Note:** The app works without an API key too — it falls back to keyword-based filtering so you can still see the UI and property cards.

---

## Deploy to Vercel (Free)

```bash
npm install -g vercel
vercel --prod
```

Or connect your GitHub repo at [vercel.com](https://vercel.com) for auto-deploy on push.

---

## Architecture

```
src/
├── components/
│   ├── SearchBar.js        # Text input + voice search UI
│   ├── PropertyCard.js     # Card with match reason badges
│   ├── PropertyModal.js    # Detail view + live AI summary
│   ├── ApiKeyModal.js      # OpenRouter key setup
│   └── FollowUpBanner.js   # AI clarification question UI
├── data/
│   └── properties.js       # 12 mock Gurgaon properties
├── hooks/
│   └── useVoiceSearch.js   # Web Speech API hook
├── utils/
│   └── api.js              # All LLM calls + filtering logic
├── App.js                  # Main state management
└── App.css                 # Full design system
```

### Data Flow

```
User types/speaks query
    ↓
SearchBar → App.handleSearch()
    ↓
parseSearchQuery() → OpenRouter LLM → structured JSON filters
    ↓
filterAndRankProperties() → scored + ranked property list
    ↓ (async, in background)
generateFollowUpQuestion() → AI clarifying question banner
    ↓
User clicks card → PropertyModal
    ↓
generatePropertySummary() → live AI summary (personalised to query)
```

---

## Prompt Design Notes

### 1. Query Parsing Prompt

**Goal:** Convert a freeform Hindi-English query into a strict JSON object with predictable field names.

**What I tried first:** A simple "extract these fields from the query" prompt. This failed because the model would sometimes wrap the JSON in explanation text, or use inconsistent field names like `"max_budget"` vs `"maxPrice"`.

**What worked:** 
- Gave the model a **complete JSON schema** with field names, types, and allowed values upfront
- Added explicit **unit conversion rules** in the prompt (e.g., `"under 80 lakhs" = maxPrice: 8000000`) because Indian real estate uses lakhs/crores and models trained on Western data need this
- Instructed `"Return ONLY JSON, no explanation, no markdown"` — this dramatically reduced parsing failures
- Added a `summary` field so the model generates a human-readable description of what it understood (shown in the UI as confirmation)

**Fallback:** If JSON parsing fails (network error, malformed output), the app silently falls back to regex-based keyword extraction so the app never breaks.

**Temperature:** Set to `0.3` (lower = more consistent structured output, less creative wandering)

### 2. Property Summary Prompt

**Goal:** Generate a 2-3 line personalised summary explaining why *this specific property* matches *this specific query*.

**Key insight:** The first drafts felt generic ("This is a great apartment with good amenities"). The fix was to inject **both** the user's original query **and** the full property details into the prompt, and explicitly ask the model to reference both.

**What I added to the prompt:**
- "Be specific — mention actual details from the property"
- "Sound like a knowledgeable friend, not a salesperson"
- "Keep it under 60 words" — forces conciseness, prevents hallucination padding

**Result:** Summaries now say things like "Given your search for natural light and proximity to schools, this east-facing 8th floor flat in Nirvana Country is a strong fit — DPS Sector 45 is under 1km away."

### 3. Follow-Up Question Prompt

**Goal:** Generate one clarifying question if the query is ambiguous (e.g., "Sector 50 or Sector 57?")

**Why this works as a bonus feature:** It mimics how a real estate agent would respond — not just showing results, but asking a follow-up that helps narrow down. This reinforces the "AI that understands you" positioning of 360 Ghar.

**Design choice:** This call happens asynchronously after results are shown — so it never blocks the primary flow. The banner appears 1-2 seconds later as a subtle enhancement.

### Model Choice: `google/gemma-3-27b-it:free`

I tested three models on the free tier:
- `mistralai/mistral-7b-instruct:free` — fast but inconsistent JSON formatting
- `meta-llama/llama-3-8b-instruct:free` — good but sometimes verbose
- `google/gemma-3-27b-it:free` — **best balance of instruction-following and output quality**; most reliable for strict JSON schema adherence on the first attempt

---

## Design Decisions

**Dark luxury theme:** 360 Ghar is a premium product targeting property buyers in Gurgaon (high NRI/HNI market). The gold accent (`#c9a84c`) on dark backgrounds signals premium positioning — matching brands like DLF, Emaar, and Godrej Properties.

**Playfair Display headings:** Serif fonts communicate trust and permanence — important signals for a real estate product where users are making ₹50L+ decisions.

**Skeleton loading:** Instead of a spinner, skeleton cards maintain layout stability during AI parsing so the UI never feels broken while waiting.

**Graceful degradation:** The entire app works without an API key — useful for reviewers who want to see the UI before setting up OpenRouter.

---

## What I'd Build Next (if given more time)

1. **Map view** — Leaflet.js integration to show properties on a Gurgaon sector map
2. **Comparison mode** — Side-by-side property comparison table
3. **Persistent search history** — `localStorage` saved searches with instant recall
4. **WhatsApp share** — Deep-linked property cards shareable via WhatsApp (huge in Indian real estate market)
5. **Backend + real listings** — Replace mock JSON with a Supabase database

---

## Submission Checklist

- [x] GitHub repo (public)
- [x] README with setup, architecture, prompt notes
- [x] 12 mock Gurgaon properties with realistic data
- [x] Natural language search → structured filters via LLM
- [x] Property cards with match reason badges
- [x] Live AI property summary on card click
- [x] Bonus: Voice input (Web Speech API)
- [x] Bonus: AI follow-up clarification question
- [x] Loom demo: *[add link after recording]*

---

*Built for 360 Ghar Software Developer Intern Assignment — June 2025*
