function percent(value, total) {
  if (!total) return "0%"; 
  return `${Math.round((value / total) * 100)}%`; 
}

function DonutSlice({ cx, cy, r, strokeColor, fraction, offset }) {
  const circumference = 2 * Math.PI * r; 
  const dashLength = fraction * circumference; 
  const gapLength = circumference - dashLength; 

  const rotationDeg = offset * 360 - 90;

  return (
    <circle
      cx={cx}                                    
      cy={cy}                                    
      r={r}                                      
      fill="none"                                
      stroke={strokeColor}                       
      strokeWidth={40}                           
      strokeDasharray={`${dashLength} ${gapLength}`} 
      strokeDashoffset={0}                       
      transform={`rotate(${rotationDeg} ${cx} ${cy})`} 
    />
  );
}

function DistributionPanel({ stats }) {
  const total = stats.total || 0;   
  const safeTotal = total || 1;     

  const easyFraction   = stats.easy   / safeTotal; 
  const mediumFraction = stats.medium / safeTotal; 
  const hardFraction   = stats.hard   / safeTotal; 

  const easyColor   = "#2cb97d"; 
  const mediumColor = "#f2b335"; 
  const hardColor   = "#eb5a5a"; 
  const emptyColor  = "#e6edf7"; 

  return (
    <section className="panel animate-in"> 

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total</p>
          <strong>{stats.total}</strong> 
        </div>
        <div className="stat-card">
          <p>Easy</p>
          <strong>{stats.easy}</strong> 
        </div>
        <div className="stat-card">
          <p>Medium</p>
          <strong>{stats.medium}</strong> 
        </div>
        <div className="stat-card">
          <p>Hard</p>
          <strong>{stats.hard}</strong> 
        </div>
      </div>

      <div className="distribution-grid">
        <div className="distribution-pie-card">
          <h3>Issue Distribution</h3> 

          <div className="pie-wrap"> 
            <svg width="176" height="176" viewBox="0 0 176 176">

              {total === 0 ? (
                <circle
                  cx="88"             
                  cy="88"             
                  r="64"              
                  fill="none"         
                  stroke={emptyColor} 
                  strokeWidth="40"    
                />
              ) : (
                <>
                  <DonutSlice
                    cx={88} cy={88} r={64}
                    strokeColor={easyColor}
                    fraction={easyFraction}
                    offset={0} 
                  />

                  <DonutSlice
                    cx={88} cy={88} r={64}
                    strokeColor={mediumColor}
                    fraction={mediumFraction}
                    offset={easyFraction} 
                  />

                  <DonutSlice
                    cx={88} cy={88} r={64}
                    strokeColor={hardColor}
                    fraction={hardFraction}
                    offset={easyFraction + mediumFraction} 
                  />
                </>
              )}

              <circle cx="88" cy="88" r="44" fill="white" />
            </svg>
          </div>

          <ul className="pie-legend">
            <li>
              <span><span className="dot easy" /> Easy</span> 
              <em>{percent(stats.easy, total)}</em> 
            </li>
            <li>
              <span><span className="dot medium" /> Medium</span> 
              <em>{percent(stats.medium, total)}</em>
            </li>
            <li>
              <span><span className="dot hard" /> Hard</span> 
              <em>{percent(stats.hard, total)}</em>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default DistributionPanel; 
