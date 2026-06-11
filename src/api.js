// ─── OpenAI API Layer ─────────────────────────────────────────────────────────

const API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL   = "gpt-4o";

// ⚠️  APNA OPENAI API KEY YAHAN PASTE KAREIN
// Key milegi: https://platform.openai.com → API Keys
const API_KEY = "YOUR_API_KEY_HERE";
/**
 * Screen a single resume against a job description.
 * Returns a structured JSON result.
 */
async function screenSingleResume(jobDescription, resumeText, candidateName, depth, weights) {
  const depthInstructions = {
    quick: "Focus only on hard technical skills match. Keep analysis brief.",
    standard: "Analyse skills, years of experience, and overall fit. Provide moderate detail.",
    deep: "Provide a thorough analysis covering skills, experience, education, leadership signals, culture fit, red flags, and growth potential."
  };

  const prompt = `You are an expert technical recruiter. Analyse the candidate's resume against the job description and produce a structured scoring result.

JOB DESCRIPTION:
${jobDescription}

CANDIDATE NAME: ${candidateName}
RESUME:
${resumeText}

SCORING WEIGHTS (use these to compute the weighted overall score):
- Technical Skills Match: ${weights.skills}%
- Years of Experience: ${weights.experience}%
- Education: ${weights.education}%
- Soft Skills / Culture Fit: ${weights.soft}%

DEPTH INSTRUCTION: ${depthInstructions[depth]}

Respond ONLY with a valid JSON object — no markdown, no backticks, no preamble. Schema:
{
  "name": string,
  "overall_score": number (0-100, weighted composite),
  "scores": {
    "skills": number (0-100),
    "experience": number (0-100),
    "education": number (0-100),
    "soft_skills": number (0-100)
  },
  "recommendation": "Strong Hire" | "Hire" | "Maybe" | "No Hire",
  "matched_skills": string[],
  "missing_skills": string[],
  "years_of_experience": number,
  "highlights": string[],
  "concerns": string[],
  "summary": string (2-3 sentences),
  "interview_questions": string[] (3 tailored questions)
}`;

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are an expert technical recruiter. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const raw = data.choices[0].message.content;

  // Strip any accidental markdown fences
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

/**
 * Screen multiple resumes concurrently (with concurrency cap).
 * Returns array of results, sorted by overall_score descending.
 */
async function screenAllResumes(jobDescription, resumes, depth, weights, onProgress) {
  const CONCURRENCY = 3;
  const results = [];
  let completed = 0;

  // Chunk into batches
  for (let i = 0; i < resumes.length; i += CONCURRENCY) {
    const batch = resumes.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map(async (r) => {
        try {
          const result = await screenSingleResume(jobDescription, r.text, r.name, depth, weights);
          return { ...result, name: result.name || r.name, _raw_name: r.name };
        } catch (e) {
          console.error(`Failed to screen ${r.name}:`, e);
          return {
            name: r.name,
            _raw_name: r.name,
            overall_score: 0,
            scores: { skills: 0, experience: 0, education: 0, soft_skills: 0 },
            recommendation: "No Hire",
            matched_skills: [],
            missing_skills: [],
            years_of_experience: 0,
            highlights: [],
            concerns: [`Error processing resume: ${e.message}`],
            summary: "Could not process this resume.",
            interview_questions: [],
            _error: true
          };
        } finally {
          completed++;
          if (onProgress) onProgress(completed, resumes.length);
        }
      })
    );
    results.push(...batchResults);
  }

  // Sort by score descending
  results.sort((a, b) => b.overall_score - a.overall_score);

  // Assign ranks
  results.forEach((r, i) => { r.rank = i + 1; });

  return results;
}

/**
 * Export results to CSV string.
 */
function resultsToCSV(results, jobTitle) {
  const headers = [
    "Rank", "Name", "Overall Score", "Skills Score", "Experience Score",
    "Education Score", "Soft Skills Score", "Years Experience",
    "Recommendation", "Matched Skills", "Missing Skills", "Summary"
  ];
  const rows = results.map(r => [
    r.rank,
    r.name,
    r.overall_score,
    r.scores.skills,
    r.scores.experience,
    r.scores.education,
    r.scores.soft_skills,
    r.years_of_experience,
    r.recommendation,
    (r.matched_skills || []).join("; "),
    (r.missing_skills || []).join("; "),
    `"${(r.summary || "").replace(/"/g, '""')}"`
  ]);

  return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
}
