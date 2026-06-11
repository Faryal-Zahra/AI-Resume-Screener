// ─── App State ────────────────────────────────────────────────────────────────

const state = {
  resumes:  [],
  results:  null,
  weights:  { skills: 40, experience: 25, education: 15, soft: 20 },
};

// ─── Tab Navigation ───────────────────────────────────────────────────────────

function switchTab(tabName) {
  document.querySelectorAll(".tab-content").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".nav-pill").forEach(el => el.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");

  if (tabName === "history") renderHistory(Storage.getHistory());
}

document.querySelectorAll(".nav-pill").forEach(pill => {
  pill.addEventListener("click", () => switchTab(pill.dataset.tab));
});

document.getElementById("btn-go-screen").addEventListener("click", () => switchTab("screener"));

// ─── Sample Data Loading ──────────────────────────────────────────────────────

document.getElementById("btn-load-sample-jd").addEventListener("click", () => {
  document.getElementById("job-description").value = SAMPLE_JD;
  document.getElementById("job-title").value = "Senior Full-Stack Engineer";
  document.getElementById("company-name").value = "Acme Corp";
});

document.getElementById("btn-load-sample-resumes").addEventListener("click", () => {
  state.resumes = [...SAMPLE_RESUMES];
  renderResumeList(state.resumes);
  attachRemoveHandlers();
});

// ─── Resume Management ────────────────────────────────────────────────────────

document.getElementById("file-input").addEventListener("change", async (e) => {
  const files = Array.from(e.target.files);
  for (const file of files) {
    const text = await file.text();
    const name = file.name.replace(/\.txt$/, "");
    if (!state.resumes.find(r => r.name === name)) {
      state.resumes.push({ name, text });
    }
  }
  renderResumeList(state.resumes);
  attachRemoveHandlers();
  e.target.value = "";
});

// Drag & drop
const dropZone = document.getElementById("drop-zone");
dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("drag-over"); });
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
dropZone.addEventListener("drop", async (e) => {
  e.preventDefault();
  dropZone.classList.remove("drag-over");
  const files = Array.from(e.dataTransfer.files).filter(f => f.name.endsWith(".txt"));
  for (const file of files) {
    const text = await file.text();
    const name = file.name.replace(/\.txt$/, "");
    if (!state.resumes.find(r => r.name === name)) {
      state.resumes.push({ name, text });
    }
  }
  renderResumeList(state.resumes);
  attachRemoveHandlers();
});

// Manual add
document.getElementById("btn-add-manual").addEventListener("click", () => {
  const name = prompt("Candidate name:");
  if (!name) return;
  const text = prompt("Paste resume text:");
  if (!text) return;
  state.resumes.push({ name: name.replace(/\s+/g, "_"), text });
  renderResumeList(state.resumes);
  attachRemoveHandlers();
});

function attachRemoveHandlers() {
  document.querySelectorAll(".btn-remove").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.index);
      state.resumes.splice(idx, 1);
      renderResumeList(state.resumes);
      attachRemoveHandlers();
    });
  });
}

// ─── Weights Modal ────────────────────────────────────────────────────────────

document.getElementById("btn-weights").addEventListener("click", () => {
  document.getElementById("weights-modal").classList.remove("hidden");
});
document.getElementById("btn-close-weights").addEventListener("click", () => {
  document.getElementById("weights-modal").classList.add("hidden");
});

["skills", "exp", "edu", "soft"].forEach(key => {
  const slider = document.getElementById(`w-${key}`);
  const label  = document.getElementById(`wv-${key}`);
  slider.addEventListener("input", () => { label.textContent = `${slider.value}%`; });
});

document.getElementById("btn-save-weights").addEventListener("click", () => {
  state.weights = {
    skills:     parseInt(document.getElementById("w-skills").value),
    experience: parseInt(document.getElementById("w-exp").value),
    education:  parseInt(document.getElementById("w-edu").value),
    soft:       parseInt(document.getElementById("w-soft").value)
  };
  document.getElementById("weights-modal").classList.add("hidden");
});

// ─── Drawer ───────────────────────────────────────────────────────────────────

document.getElementById("btn-close-drawer").addEventListener("click", closeDrawer);
document.getElementById("drawer-overlay").addEventListener("click", closeDrawer);

// ─── Main Screen Action ───────────────────────────────────────────────────────

document.getElementById("btn-screen").addEventListener("click", async () => {
  const jd = document.getElementById("job-description").value.trim();
  if (!jd) { alert("Please enter a job description."); return; }
  if (!state.resumes.length) { alert("Please add at least one resume."); return; }

  const depth   = document.getElementById("screening-depth").value;
  const topN    = parseInt(document.getElementById("top-n").value) || 3;
  const jobTitle = document.getElementById("job-title").value.trim() || "Untitled Role";

  setScreeningLoading(true);

  try {
    const results = await screenAllResumes(
      jd, state.resumes, depth, state.weights,
      (done, total) => showProgress(done, total)
    );

    state.results = results;

    // Switch to results tab
    switchTab("results");

    // Update header
    document.getElementById("results-title").textContent = `Results: ${jobTitle}`;
    document.getElementById("results-sub").textContent =
      `${results.length} candidate${results.length !== 1 ? "s" : ""} screened · ranked by overall fit`;

    // Show results
    document.getElementById("results-empty").classList.add("hidden");
    document.getElementById("results-container").classList.remove("hidden");

    renderPodium(topN, results);
    renderTable(results);

    // Save to history
    Storage.addScreening({
      jobTitle,
      timestamp: Date.now(),
      results
    });

  } catch (err) {
    alert(`Screening failed: ${err.message}`);
    console.error(err);
  } finally {
    setScreeningLoading(false);
  }
});

// ─── Export ───────────────────────────────────────────────────────────────────

document.getElementById("btn-export-csv").addEventListener("click", () => {
  if (!state.results) return;
  const jobTitle = document.getElementById("job-title").value.trim() || "results";
  const csv  = resultsToCSV(state.results, jobTitle);
  const blob = new Blob([csv], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement("a"), { href: url, download: `${jobTitle}-screening.csv` });
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btn-export-json").addEventListener("click", () => {
  if (!state.results) return;
  const jobTitle = document.getElementById("job-title").value.trim() || "results";
  const blob = new Blob([JSON.stringify(state.results, null, 2)], { type: "application/json" });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement("a"), { href: url, download: `${jobTitle}-screening.json` });
  a.click();
  URL.revokeObjectURL(url);
});

// ─── History: Restore ────────────────────────────────────────────────────────

document.getElementById("history-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".history-restore");
  if (!btn) return;
  const idx     = parseInt(btn.dataset.index);
  const history = Storage.getHistory();
  const entry   = history[idx];
  if (!entry) return;

  state.results = entry.results;
  switchTab("results");

  document.getElementById("results-title").textContent = `Results: ${entry.jobTitle}`;
  document.getElementById("results-sub").textContent =
    `${entry.results.length} candidates · screened ${new Date(entry.timestamp).toLocaleDateString()}`;

  document.getElementById("results-empty").classList.add("hidden");
  document.getElementById("results-container").classList.remove("hidden");

  const topN = parseInt(document.getElementById("top-n").value) || 3;
  renderPodium(topN, entry.results);
  renderTable(entry.results);
});
