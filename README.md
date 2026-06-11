# ⚡ RecruitIQ — AI Resume Screener

A fully client-side AI-powered resume screening tool built with **vanilla JS + HTML/CSS** and the **Anthropic Claude API**. No backend required.

---

## 🚀 Quick Start

1. **Clone / download** this folder
2. Open `index.html` in any modern browser
3. That's it — no build step, no Node server

> The app calls the Anthropic API directly from the browser.
> Your API key is handled by the `anthropic_api_in_artifacts` proxy when running inside Claude.ai.
> For standalone use, see the "Standalone / Local" section below.

---

## 🗂️ Project Structure

```
ai-resume-screener/
├── index.html          # Entry point & markup
├── src/
│   ├── data.js         # Sample data + localStorage helpers
│   ├── api.js          # Anthropic API calls + CSV export
│   ├── ui.js           # Rendering helpers (podium, table, drawer)
│   └── app.js          # App state + all event wiring
└── README.md
```

---

## ✨ Features

| Feature | Description |
|---|---|
| **JD Input** | Paste any job description with optional title + company |
| **Resume Upload** | Drag-drop `.txt` files, browse files, or paste manually |
| **LLM Screening** | Claude scores each resume on 4 axes with configurable weights |
| **Configurable Weights** | Technical Skills / Experience / Education / Soft Skills sliders |
| **Screening Depth** | Quick / Standard / Deep modes |
| **Podium View** | Visual top-3 highlight with animated score rings |
| **Full Rankings Table** | All candidates with per-axis score bars |
| **Candidate Drawer** | Skills matched/missing, highlights, concerns, interview questions |
| **Export CSV / JSON** | Download full results |
| **Screening History** | Sessions saved to localStorage, restorable |
| **Sample Data** | Load a pre-built JD + 5 candidate resumes instantly |

---

## 🧠 How the AI Scoring Works

Each resume is sent to `claude-sonnet-4-20250514` individually (up to 3 concurrent requests) with:

1. The full job description
2. The candidate's resume text
3. Your configured scoring weights
4. The selected depth instruction

Claude returns structured JSON:

```json
{
  "overall_score": 87,
  "scores": {
    "skills": 92,
    "experience": 85,
    "education": 80,
    "soft_skills": 78
  },
  "recommendation": "Strong Hire",
  "matched_skills": ["React", "TypeScript", "Node.js", "AWS"],
  "missing_skills": ["Kubernetes"],
  "highlights": ["Led team of 6 engineers", "5M+ req/day system"],
  "concerns": [],
  "summary": "...",
  "interview_questions": ["...", "...", "..."]
}
```

The `overall_score` is a **weighted composite** — the weights you configure in the UI are passed directly into the prompt.

---

## 📝 Resume Format

Resumes must be `.txt` files (plain text). They can contain any free-form text:
- Name, contact info
- Work experience (any format)
- Skills section
- Education

Claude handles unstructured text well — even messy or informal resumes.

---

## ⚙️ Standalone / Local Use (outside Claude.ai)

To run this app outside Claude.ai with a real API key:

1. In `src/api.js`, find the `fetch(API_URL, ...)` call
2. Add your key to headers:
   ```js
   headers: {
     "Content-Type": "application/json",
     "x-api-key": "sk-ant-...",
     "anthropic-version": "2023-06-01",
     "anthropic-dangerous-direct-browser-access": "true"
   }
   ```
3. Serve with any static server (e.g. `npx serve .`)

---

## 🏗️ Architecture Decisions

- **No framework** — plain HTML/CSS/JS for zero-dependency portability
- **No build step** — open directly in a browser
- **Vanilla fetch** — direct Anthropic API calls, no SDK
- **Concurrent screening** — batches of 3 simultaneous API calls for speed
- **localStorage history** — persists last 20 screening sessions

---

## 📦 Dependencies

None. Zero. Nada.

---

## 🎓 Phase 6: What This Project Teaches

| Concept | Where |
|---|---|
| Structured LLM output (JSON mode) | `api.js → screenSingleResume()` |
| Prompt engineering with dynamic weights | `api.js` prompt template |
| Concurrent async API calls | `api.js → screenAllResumes()` |
| State management (vanilla JS) | `app.js → state` object |
| DOM-driven UI without a framework | `ui.js` |
| Local persistence | `data.js → Storage` |
| CSV/JSON export | `api.js → resultsToCSV()` |
| Error handling & fallbacks | `api.js` try/catch + error candidates |
