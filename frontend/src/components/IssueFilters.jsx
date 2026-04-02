
function IssueFilters({ filters, setFilters, labels, issueCount }) {

  function updateField(field, value) {
    setFilters({ ...filters, [field]: value });
  }

  return (
    <section className="panel animate-in"> 

      
      <div className="panel-head">
        <h2>Filter &amp; Search</h2> 
        <p>{issueCount} issues in current view</p> 
      </div>

      <div className="filters-grid">

        <input
          type="text"
          placeholder="Search titles and descriptions..." 
          value={filters.keyword}  
          onChange={(event) => updateField("keyword", event.target.value)} 
        />

        <select
          value={filters.difficulty} 
          onChange={(event) => updateField("difficulty", event.target.value)} 
        >
          <option value="All">All Difficulties</option> 
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={filters.label} 
          onChange={(event) => updateField("label", event.target.value)} 
        >
          <option value="All">All Labels</option> 
          {labels.map((label) => ( 
            <option key={label} value={label}>
              {label} 
            </option>
          ))}
        </select>

       

      

        <button
          className="btn-secondary" 
          onClick={() => setFilters({
            difficulty: "All", 
            label: "All",      
            keyword: "",       
                  
          })}
        >
          Clear
        </button>
      </div>
    </section>
  );
}

export default IssueFilters; 
