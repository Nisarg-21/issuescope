# Repository Issue Difficulty Classifier

Flask backend + React dashboard for issue classification and recommendation.

## Project Structure

```text
issuescope/
   issues.json
   train.py
  scraper.py
  classifier.py
  model.pkl
  requirements.txt
  webapp/
    app.py
    models.py
    routes.py
  frontend/
    package.json
    vite.config.js
    src/
      App.jsx
      components/
        Navbar.jsx
        RepoInput.jsx
        DistributionPanel.jsx
        IssueFilters.jsx
        IssueList.jsx
        Recommendations.jsx
        Footer.jsx
```

## Backend Setup (Flask)

```powershell
cd ...\issuescope
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m webapp.app
```

Backend runs on `http://127.0.0.1:5000`.

## Frontend Setup (React + Vite)

Open a second terminal:

```powershell
cd .....\frontend
npm install
npm run dev

Frontend runs on `http://127.0.0.1:5173`.




- Set GITHUB_TOKEN if you hit GitHub API rate limits.

