import re

import requests
from flask import Blueprint, jsonify, request
from sqlalchemy import func, or_

from classifier import predict_difficulty
from scraper import fetch_issues
from webapp.models import Issue, db

api_bp = Blueprint("api", __name__)


def clean_skills(skill_list):
    result = []
    for skill in skill_list:
        cleaned = str(skill).strip().lower()  
        if cleaned:                            
            result.append(cleaned)
    return result


def score_issue(issue, skills):

    issue_labels = [label.lower() for label in issue.labels_as_list()]

    issue_text = (issue.title + " " + issue.description).lower()

    issue_tokens = set(re.findall(r"[a-z0-9_+#.-]+", issue_text))

    label_matches = []   
    keyword_matches = [] 
    token_hits = 0       

    for skill in skills:
        found_in_label = any(skill in label or label in skill for label in issue_labels)

        if found_in_label:
            label_matches.append(skill)
        elif skill in issue_text:
            keyword_matches.append(skill)
        else:
            for word in skill.split():
                if len(word) > 2 and word in issue_tokens:
                    token_hits += 1
                    break  

    total_score = len(label_matches) * 3 + len(keyword_matches) * 2 + token_hits

    return {
        "score": total_score,
        "matched": sorted(set(label_matches + keyword_matches)),  
    }


def copy_fields_to_row(row, item, repo_name):
    row.title         = str(item.get("title", "")).strip()
    row.description   = str(item.get("description", "")).strip()
    row.labels        = ", ".join(item.get("labels", []))  
    row.comment_count = int(item.get("comment_count", 0))
    row.last_updated  = str(item.get("last_updated", ""))
    row.repo_name     = repo_name


# fetch-repo

@api_bp.route("/fetch-repo", methods=["POST"])
def fetch_repo():

    data = request.get_json(silent=True) or {}  
    repo_url = str(data.get("repo_url", "")).strip()

    state = str(data.get("state", "all")).strip().lower()
    if state not in ("open", "closed", "all"):
        state = "all"  

    if not repo_url:
        return jsonify({"error": "repo_url is required."}), 400

    try:
        fetched_issues = fetch_issues(repo_url, state=state)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except requests.RequestException as e:
        return jsonify({"error": f"GitHub API request failed: {e}"}), 502
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 429
    except Exception as e:
        return jsonify({"error": f"Unexpected error: {e}"}), 500

    parts = repo_url.strip("/").split("/")
    repo_name = parts[-2] + "/" + parts[-1]

    Issue.query.filter(Issue.repo_name == repo_name).delete()

    for item in fetched_issues:
        url = item.get("url")
        if not url:
            continue  

        new_row = Issue(url=url, repo_name=repo_name)
        copy_fields_to_row(new_row, item, repo_name)  
        db.session.add(new_row)

    db.session.commit()  

    return jsonify({
        "repo_name": repo_name,
        "state": state,
        "fetched_count": len(fetched_issues),
    })


# classify
@api_bp.route("/classify", methods=["POST"])
def classify_issues():

    data = request.get_json(silent=True) or {}

    query = Issue.query
    repo_name = str(data.get("repo_name", "")).strip()
    if repo_name:
        query = query.filter(Issue.repo_name == repo_name)

    issues = query.all()

    if not issues:
        return jsonify({"error": "No issues found for classification."}), 404

    changed = 0
    for issue in issues:
        text = issue.title + "\n" + issue.description + "\n" + issue.labels
        new_difficulty = predict_difficulty(text)

        if issue.difficulty != new_difficulty:  
            issue.difficulty = new_difficulty
            changed += 1

    db.session.commit()

    return jsonify({"classified": len(issues), "updated": changed})


# issues
@api_bp.route("/issues", methods=["GET"])
def list_issues():

    query = Issue.query

    
    repo_name = request.args.get("repo_name", "").strip()
    if repo_name:
        query = query.filter(Issue.repo_name == repo_name)

    difficulty = request.args.get("difficulty", "").strip()
    if difficulty:
        query = query.filter(func.lower(Issue.difficulty) == difficulty.lower())

    label = request.args.get("label", "").strip()
    if label:
        query = query.filter(Issue.labels.ilike(f"%{label}%"))

    keyword = request.args.get("keyword", "").strip()
    if keyword:
        query = query.filter(or_(
            Issue.title.ilike(f"%{keyword}%"),
            Issue.description.ilike(f"%{keyword}%"),
            Issue.labels.ilike(f"%{keyword}%"),
        ))

    issues = query.order_by(Issue.id.desc()).all()  

    return jsonify({
        "count": len(issues),
        "issues": [issue.to_dict() for issue in issues],
    })


# recommend
@api_bp.route("/recommend", methods=["POST"])
def recommend_issues():

    data = request.get_json(silent=True) or {}

    skills_input = data.get("user_skills", data.get("skills", []))

    if not isinstance(skills_input, list) or not skills_input:
        return jsonify({"error": "user_skills must be a non-empty list."}), 400

    skills = clean_skills(skills_input)  

    if not skills:
        return jsonify({"error": "user_skills must contain non-empty skill strings."}), 400

    try:
        limit = int(data.get("limit", 10))
        limit = max(1, min(50, limit))
    except (TypeError, ValueError):
        limit = 10

    query = Issue.query

    repo_name = str(data.get("repo_name", "")).strip()
    if repo_name:
        query = query.filter(Issue.repo_name == repo_name)

    difficulty = str(data.get("difficulty", "")).strip()
    if difficulty:
        query = query.filter(func.lower(Issue.difficulty) == difficulty.lower())

    ranked = []
    for issue in query.all():
        result = score_issue(issue, skills)
        if result["score"] <= 0:
            continue  

        issue_dict = issue.to_dict()
        issue_dict["match_score"] = result["score"]
        issue_dict["matched_skills"] = result["matched"]
        ranked.append(issue_dict)

    ranked.sort(key=lambda x: (x["match_score"], x["comment_count"]), reverse=True)

    top_issues = ranked[:limit]  

    return jsonify({
        "repo_name": data.get("repo_name") or None,
        "requested_difficulty": data.get("difficulty") or None,
        "skills": skills,
        "count": len(top_issues),
        "issues": top_issues,
    })


