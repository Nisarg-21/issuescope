
function RepoInput({ repoUrl, setRepoUrl, onAnalyze, loading, repoName }) {
  return (
    <section id="dashboard" className="panel repo-panel animate-in"> 

      <div className="panel-head">
        <h2>Repository Analysis</h2> 
        <p>Only repository URL input is required.</p> 
      </div>

      <div className="repo-form">
        <input
          type="text"
          value={repoUrl}  
          placeholder="https://github.com/owner/repository" 
          onChange={(event) => setRepoUrl(event.target.value)} 
          disabled={loading} 
        />
        <button
          onClick={onAnalyze} 
          disabled={loading}  
        >
          {loading ? "Analyzing..." : "Analyze"} 
        </button>
      </div>

      {repoName ? <p className="active-repo">Active repository: {repoName}</p> : null}
    </section>
  );
}

export default RepoInput; 
