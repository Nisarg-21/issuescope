import os
import requests

GITHUB_API_BASE = "https://api.github.com"

def extract_owner_repo(repo_url):
    
    parts = repo_url.strip("/").split("/") 
    owner = parts[-2]   
    repo = parts[-1]    
    return owner, repo

def fetch_issues(repo_url, state="all"):
    
    owner, repo = extract_owner_repo(repo_url)  
    
    url = f"{GITHUB_API_BASE}/repos/{owner}/{repo}/issues"  
    
    headers = {"Accept": "application/vnd.github+json"}
    
    token = os.getenv("GITHUB_TOKEN")  # 
    if token:
        headers["Authorization"] = f"Bearer {token}"  
    
    issues = []  
    page = 1     

    while True:
        
        response = requests.get(
            url,
            headers=headers,
            params={"state": state, "per_page": 100, "page": page},
            timeout=20
        )

        if not response.ok:         
            raise ValueError(f"Could not fetch issues. GitHub returned: {response.status_code}")

        rows = response.json()  
        if not rows:            
            break

        for row in rows:
            if "pull_request" in row:   
                continue

            
            issues.append({
                "title":         row.get("title", ""),
                "description":   row.get("body") or "",
                "labels":        [l.get("name", "") for l in row.get("labels", [])],
                "comment_count": row.get("comments", 0),
                "last_updated":  row.get("updated_at", ""),
                "url":           row.get("html_url", ""),
            })

        page += 1  

    return issues  