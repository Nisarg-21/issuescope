import { useState } from "react"; 
import Footer from "./components/Footer";
import IssueFilters from "./components/IssueFilters";
import IssueList from "./components/IssueList";
import Navbar from "./components/Navbar";
import Recommendations from "./components/Recommendations";
import RepoInput from "./components/RepoInput";
import DistributionPanel from "./components/DistributionPanel";

const DEFAULT_FILTERS = {
  difficulty: "All", 
  label: "All",      
  keyword: "",       

};

function normalizeDifficulty(value) {
  const text = String(value || "").trim().toLowerCase();
  if (text === "easy"   || text === "0" || text === "0.0") return "Easy";
  if (text === "medium" || text === "1" || text === "1.0") return "Medium";
  if (text === "hard"   || text === "2" || text === "2.0") return "Hard";
  return "Medium"; 
}

async function readError(response, fallback) {
  try {
    const data = await response.json();
    if (data.error) return data.error; 
  } catch (e) {
    
  }
  return fallback;
}


function App() {
  const [repoUrl, setRepoUrl] = useState("");           
  const [repoName, setRepoName] = useState("");
  const [issues, setIssues] = useState([]);             
  const [loadingAnalyze, setLoadingAnalyze] = useState(false);           
  const [loadingRecommendations, setLoadingRecommendations] = useState(false); 
  const [hasAnalyzed, setHasAnalyzed] = useState(false); 
  const [error, setError] = useState("");               
  const [filters, setFilters] = useState(DEFAULT_FILTERS); 
  const [skillInput, setSkillInput] = useState("");     
  const [recommendations, setRecommendations] = useState([]); 

  const allLabels = new Set();
  for (const issue of issues) {
    for (const label of (issue.labels || [])) {
      allLabels.add(label);
    }
  }
  const labelOptions = Array.from(allLabels).sort((a, b) => a.localeCompare(b));

  const filteredIssues = [];
  for (const issue of issues) {
    const difficulty = normalizeDifficulty(issue.difficulty);

    if (filters.difficulty !== "All" && difficulty !== filters.difficulty) {
      continue;
    }

    if (filters.label !== "All") {
      const issueLabels = (issue.labels || []).map(l => l.toLowerCase());
      if (!issueLabels.includes(filters.label.toLowerCase())) {
        continue;
      }
    }

    const keyword = filters.keyword.trim().toLowerCase();
    if (keyword) {
      const searchText = `${issue.title || ""} ${issue.description || ""}`.toLowerCase();
      if (!searchText.includes(keyword)) {
        continue;
      }
    }

    

    filteredIssues.push(issue); 
  }

  
  filteredIssues.sort((a, b) =>
    String(b.last_updated || "").localeCompare(String(a.last_updated || ""))
  );

  
  let easyCount = 0;
  let mediumCount = 0;
  let hardCount = 0;
  for (const issue of filteredIssues) {
    const difficulty = normalizeDifficulty(issue.difficulty);
    if (difficulty === "Easy")   easyCount   += 1;
    if (difficulty === "Medium") mediumCount += 1;
    if (difficulty === "Hard")   hardCount   += 1;
  }
  const difficultyStats = {
    total: filteredIssues.length,
    easy:   easyCount,
    medium: mediumCount,
    hard:   hardCount,
  };

  // LOAD ISSUES FROM BACKEND 
  async function loadIssues(currentRepoName) {
    const query = new URLSearchParams({ repo_name: currentRepoName });
    const response = await fetch(`/issues?${query.toString()}`);
    if (!response.ok) {
      const message = await readError(response, "Could not load issues.");
      throw new Error(message);
    }
    const payload = await response.json();
    setIssues(payload.issues || []);
  }

  async function analyzeRepo() {
    const trimmed = repoUrl.trim();
    if (!trimmed) {
      setError("Enter a GitHub repository URL first.");
      return;
    }

    setLoadingAnalyze(true);
    setError("");
    setHasAnalyzed(true);
    setRecommendations([]);

    try {
      const fetchResponse = await fetch("/fetch-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_url: trimmed, state: "open" }),
      });
      if (!fetchResponse.ok) {
        const message = await readError(fetchResponse, "Failed to fetch repository issues.");
        throw new Error(message);
      }
      const fetchPayload = await fetchResponse.json();
      const currentRepo = fetchPayload.repo_name;
      setRepoName(currentRepo);

      const classifyResponse = await fetch("/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_name: currentRepo }),
      });
      if (!classifyResponse.ok && classifyResponse.status !== 404) {
        const message = await readError(classifyResponse, "Failed to classify issues.");
        throw new Error(message);
      }

      await loadIssues(currentRepo);
      setFilters(DEFAULT_FILTERS); 

    } catch (err) {
      setIssues([]);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoadingAnalyze(false); 
    }
  }

  
  async function getRecommendations() {
    if (!repoName) {
      setError("Analyze a repository first.");
      return;
    }

    const skills = skillInput
      .split(",")           
      .map((s) => s.trim()) 
      .filter(Boolean);     

    if (!skills.length) {
      setError("Enter at least one skill (comma-separated).");
      return;
    }

    setLoadingRecommendations(true);
    setError("");

    try {
      const response = await fetch("/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_skills: skills,
          repo_name: repoName,
          limit: 12,
        }),
      });
      if (!response.ok) {
        const message = await readError(response, "Failed to generate recommendations.");
        throw new Error(message);
      }
      const payload = await response.json();
      setRecommendations(payload.issues || []);

    } catch (err) {
      setRecommendations([]);
      setError(err.message || "Recommendation request failed.");
    } finally {
      setLoadingRecommendations(false);
    }
  }

  
  return (
    <div className="page">
      <Navbar />

      <main className="layout">

        <section className="hero animate-in">
          <p className="hero-kicker">WNCC · REPOSITORY ISSUE CLASSIFIER</p>
          <h1>
            Classify issues.
            <span> Solve effectively.</span>
          </h1>
          <p className="hero-text">
            Paste a GitHub repository link. The dashboard fetches issues, classifies difficulty,
            and gives students recommended tasks based on skills.
          </p>
        </section>

        {/* URL input form */}
        <RepoInput
          repoUrl={repoUrl}
          setRepoUrl={setRepoUrl}
          onAnalyze={analyzeRepo}
          loading={loadingAnalyze}
          repoName={repoName}
        />

        {error ? <p className="error-banner">{error}</p> : null}

        {hasAnalyzed ? (
          <>
            <DistributionPanel stats={difficultyStats} />

            <IssueFilters
              filters={filters}
              setFilters={setFilters}
              labels={labelOptions}
              issueCount={filteredIssues.length}
            />

            <IssueList issues={filteredIssues} />

            <Recommendations
              skillInput={skillInput}
              setSkillInput={setSkillInput}
              onRecommend={getRecommendations}
              loading={loadingRecommendations}
              recommendations={recommendations}
            />
          </>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

export default App;
