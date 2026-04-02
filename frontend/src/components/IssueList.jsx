function normalizeDifficulty(value) {
  const text = String(value || "").toLowerCase(); 
  if (text.includes("easy")   || text === "0" || text === "0.0") return "Easy";   
  if (text.includes("medium") || text === "1" || text === "1.0") return "Medium"; 
  if (text.includes("hard")   || text === "2" || text === "2.0") return "Hard";   
  return "Medium"; 
}

function formatDate(value) {
  if (!value) return "-"; 
  const date = new Date(value); 
  if (Number.isNaN(date.getTime())) { 
    return String(value).slice(0, 10); 
  }
  return date.toISOString().slice(0, 10); 
}

function IssueList({ issues }) {
  return (
    <section className="panel animate-in"> 

      <div className="panel-head">
        <h2>Issues</h2> 
      </div>

      <div className="table-wrap">
        <table className="issue-table">

          <thead>
            <tr>
              <th>Title</th>      
              <th>Repository</th> 
              <th>Difficulty</th> 
              <th>Labels</th>     
              <th>Updated</th>    
              <th>Link</th>       
            </tr>
          </thead>

          <tbody>
            {issues.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-row">
                  No issues found for the current filters. 
                </td>
              </tr>
            ) : (
              issues.map((issue) => {
                const difficulty = normalizeDifficulty(issue.difficulty); 
                return (
                  <tr key={issue.id}> 

                    <td>
                      <p className="issue-title">{issue.title}</p>
                    </td>

                    <td>{issue.repo_name}</td>

                    <td>
                      <span className={`difficulty-badge ${difficulty.toLowerCase()}`}>
                        {difficulty}
                      </span>
                    </td>

                    <td>
                      <div className="labels-wrap"> 
                        {(issue.labels || []).map((label) => ( 
                          <span
                            className="label-pill"
                            key={`${issue.id}-${label}`} 
                          >
                            {label} 
                          </span>
                        ))}
                      </div>
                    </td>

                    <td>{formatDate(issue.last_updated)}</td>

                    <td>
                      <a
                        className="open-link"
                        href={issue.url}        
                        target="_blank"         
                        rel="noreferrer"        
                      >
                        Open
                      </a>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default IssueList; 
