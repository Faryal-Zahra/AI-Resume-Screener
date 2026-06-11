// ─── UI Helpers ───────────────────────────────────────────────────────────────

const RECOMMENDATION_META = {
  "Strong Hire": { emoji: "🟢", cls: "rec-strong-hire" },
  "Hire":        { emoji: "🔵", cls: "rec-hire"        },
  "Maybe":       { emoji: "🟡", cls: "rec-maybe"       },
  "No Hire":     { emoji: "🔴", cls: "rec-no-hire"     }
};

function scoreColor(score) {
  if (score >= 80) return "var(--score-high)";
  if (score >= 60) return "var(--score-mid)";
  return "var(--score-low)";
}

function scoreRing(score, size = 54) {
  const r = (size / 2) - 5;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const col = scoreColor(score);
  return `
    <svg class="score-ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--border)" stroke-width="4"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="4"
        stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
        transform="rotate(-90 ${size/2} ${size/2})" stroke-linecap="round"/>
      <text x="${size/2}" y="${size/2 + 5}" text-anchor="middle"
        font-size="13" font-weight="700" fill="${col}">${score}</text>
    </svg>`;
}

function scoreBar(score) {
  return `<div class="score-bar-wrap">
    <div class="score-bar-fill" style="width:${score}%;background:${scoreColor(score)}"></div>
  </div>`;
}

function renderPodium(topN, results) {
  const top = results.slice(0, Math.min(topN, 3));
  if (top.length === 0) return;

  const podium = document.getElementById("podium");

  // Rearrange: 2nd, 1st, 3rd (classic podium order)
  const order = top.length === 1 ? [top[0]]
    : top.length === 2 ? [top[1], top[0]]
    : [top[1], top[0], top[2]];

  const heights = ["card-silver", "card-gold", "card-bronze"];
  const orderedHeights = top.length === 1 ? ["card-gold"]
    : top.length === 2 ? ["card-silver", "card-gold"]
    : heights;

  podium.innerHTML = order.map((r, i) => {
    const meta = RECOMMENDATION_META[r.recommendation] || RECOMMENDATION_META["Maybe"];
    return `
      <div class="podium-card ${orderedHeights[i]}" data-rank="${r.rank}">
        <div class="podium-rank">#${r.rank}</div>
        ${scoreRing(r.overall_score, 64)}
        <div class="podium-name">${r.name.replace(/_/g, " ")}</div>
        <span class="rec-badge ${meta.cls}">${meta.emoji} ${r.recommendation}</span>
        <p class="podium-summary">${r.summary}</p>
      </div>`;
  }).join("");

  // Click to open drawer
  podium.querySelectorAll(".podium-card").forEach(card => {
    card.addEventListener("click", () => {
      const rank = parseInt(card.dataset.rank);
      openDrawer(results.find(r => r.rank === rank));
    });
  });
}

function renderTable(results) {
  const tbody = document.getElementById("rankings-body");
  tbody.innerHTML = results.map(r => {
    const meta = RECOMMENDATION_META[r.recommendation] || RECOMMENDATION_META["Maybe"];
    return `<tr class="rank-row" data-rank="${r.rank}">
      <td class="rank-num">${r.rank}</td>
      <td class="rank-name">${r.name.replace(/_/g, " ")}</td>
      <td>${scoreRing(r.overall_score, 44)}</td>
      <td>${scoreBar(r.scores.skills)}<span class="bar-label">${r.scores.skills}</span></td>
      <td>${scoreBar(r.scores.experience)}<span class="bar-label">${r.scores.experience}</span></td>
      <td>${scoreBar(r.scores.education)}<span class="bar-label">${r.scores.education}</span></td>
      <td>${scoreBar(r.scores.soft_skills)}<span class="bar-label">${r.scores.soft_skills}</span></td>
      <td><span class="rec-badge ${meta.cls}">${meta.emoji} ${r.recommendation}</span></td>
      <td><button class="btn-detail" data-rank="${r.rank}">Details →</button></td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll(".btn-detail").forEach(btn => {
    btn.addEventListener("click", () => {
      const rank = parseInt(btn.dataset.rank);
      openDrawer(results.find(r => r.rank === rank));
    });
  });
}

function openDrawer(candidate) {
  const meta = RECOMMENDATION_META[candidate.recommendation] || RECOMMENDATION_META["Maybe"];
  document.getElementById("drawer-name").textContent = candidate.name.replace(/_/g, " ");
  document.getElementById("drawer-body").innerHTML = `
    <div class="drawer-score-row">
      ${scoreRing(candidate.overall_score, 80)}
      <div>
        <span class="rec-badge ${meta.cls} rec-lg">${meta.emoji} ${candidate.recommendation}</span>
        <p class="drawer-summary">${candidate.summary}</p>
      </div>
    </div>

    <div class="score-grid">
      ${[
        ["Technical Skills", candidate.scores.skills],
        ["Experience", candidate.scores.experience],
        ["Education", candidate.scores.education],
        ["Soft Skills", candidate.scores.soft_skills]
      ].map(([label, val]) => `
        <div class="score-grid-item">
          <span class="score-grid-label">${label}</span>
          ${scoreBar(val)}
          <span class="score-grid-val">${val}/100</span>
        </div>`).join("")}
    </div>

    <div class="drawer-section">
      <h4>Matched Skills</h4>
      <div class="tag-group">
        ${(candidate.matched_skills || []).map(s => `<span class="tag tag-match">${s}</span>`).join("") || "<em>None identified</em>"}
      </div>
    </div>

    <div class="drawer-section">
      <h4>Missing Skills</h4>
      <div class="tag-group">
        ${(candidate.missing_skills || []).map(s => `<span class="tag tag-miss">${s}</span>`).join("") || "<em>None</em>"}
      </div>
    </div>

    <div class="drawer-two-col">
      <div class="drawer-section">
        <h4>✅ Highlights</h4>
        <ul>${(candidate.highlights || []).map(h => `<li>${h}</li>`).join("")}</ul>
      </div>
      <div class="drawer-section">
        <h4>⚠️ Concerns</h4>
        <ul>${(candidate.concerns || []).map(c => `<li>${c}</li>`).join("") || "<li>None flagged</li>"}</ul>
      </div>
    </div>

    <div class="drawer-section">
      <h4>💬 Suggested Interview Questions</h4>
      <ol>${(candidate.interview_questions || []).map(q => `<li>${q}</li>`).join("")}</ol>
    </div>

    <div class="drawer-meta">
      Years of experience detected: <strong>${candidate.years_of_experience}</strong>
    </div>
  `;

  document.getElementById("candidate-drawer").classList.remove("hidden");
  document.getElementById("drawer-overlay").classList.remove("hidden");
}

function closeDrawer() {
  document.getElementById("candidate-drawer").classList.add("hidden");
  document.getElementById("drawer-overlay").classList.add("hidden");
}

function showProgress(current, total) {
  const text = document.getElementById("screen-btn-text");
  text.textContent = `Screening ${current}/${total}…`;
}

function setScreeningLoading(loading) {
  const btn    = document.getElementById("btn-screen");
  const text   = document.getElementById("screen-btn-text");
  const spin   = document.getElementById("screen-spinner");
  btn.disabled = loading;
  spin.classList.toggle("hidden", !loading);
  if (!loading) text.textContent = "Screen Candidates";
}

function renderResumeList(resumes) {
  const list = document.getElementById("resume-list");
  list.innerHTML = resumes.map((r, i) => `
    <div class="resume-item" data-index="${i}">
      <span class="resume-icon">📄</span>
      <span class="resume-name">${r.name.replace(/_/g, " ")}</span>
      <span class="resume-chars">${r.text.length} chars</span>
      <button class="btn-remove" data-index="${i}">✕</button>
    </div>`).join("");
}

function renderHistory(history) {
  const list = document.getElementById("history-list");
  const empty = document.getElementById("history-empty");

  if (!history.length) {
    empty.classList.remove("hidden");
    list.innerHTML = "";
    return;
  }

  empty.classList.add("hidden");
  list.innerHTML = history.map((h, i) => `
    <div class="history-card">
      <div class="history-meta">
        <span class="history-title">${h.jobTitle || "Untitled Role"}</span>
        <span class="history-date">${new Date(h.timestamp).toLocaleDateString()}</span>
      </div>
      <div class="history-stats">
        <span>${h.results.length} candidates screened</span>
        <span>Top: ${h.results[0]?.name?.replace(/_/g, " ") || "—"} (${h.results[0]?.overall_score || 0})</span>
      </div>
      <button class="btn-ghost history-restore" data-index="${i}">Restore →</button>
    </div>`).join("");
}
