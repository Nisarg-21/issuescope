function Recommendations({ skillInput, setSkillInput, onRecommend, loading, recommendations }) {
  return (
    <section id ="rec" className="panel animate-in">

      <div className="panel-head">
        <h2>Personalized Recommendations</h2>
        <p>Match student skills with issue labels and issue text.</p>
      </div>

      <div className="recommend-form">
        <input
          type="text"
          placeholder="Enter skills (comma-separated): Python, ML, Web, C++"
          value={skillInput}
          onChange={(event) => setSkillInput(event.target.value)} 
        />
        <button onClick={onRecommend} disabled={loading}>
          {loading ? "Finding..." : "Recommend"} 
        </button>
      </div>

      <div className="recommend-list">
        {recommendations.length === 0 ? (
          <p className="empty-rec">No recommendations yet.</p>
        ) : (
          recommendations.map((item) => (
            <article key={`rec-${item.id}`} className="recommend-card">
              <div>
                <h4>{item.title}</h4>
                <p>{item.repo_name}</p>
                <div className="labels-wrap">
                  {(item.matched_skills || []).map((skill) => (
                    <span key={`${item.id}-${skill}`} className="label-pill">{skill}</span>
                  ))}
                </div>
              </div>
              <div className="rec-right">
                <span className="score-pill">{item.match_score} pts</span>
                <a className="open-link" href={item.url} target="_blank" rel="noreferrer">Open</a>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default Recommendations;