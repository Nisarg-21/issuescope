function Navbar() {
  return (
    <header className="navbar"> 

      <div className="brand">
        <span className="brand-icon">✓</span>   
        <span className="brand-name">IssueScope</span> 
      </div>

      <nav className="nav-links">
        <a href="#rec">Personalized Recommendations</a>         
      </nav>
    </header>
  );
}

export default Navbar; 
