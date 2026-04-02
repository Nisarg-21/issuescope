"""Simple TF-IDF + LogisticRegression trainer for GitHub issue difficulty."""

import json
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split

LABEL_TO_ID = {"easy": 0, "medium": 1, "hard": 2}
ID_TO_LABEL = {0: "easy", 1: "medium", 2: "hard"}

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "issues.json"
MODEL_PATH = BASE_DIR / "model.pkl"
VECTORIZER_PATH = BASE_DIR / "vectorizer.pkl"


def load_data(path=DATA_PATH):
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        raise ValueError("issues.json must contain a list of objects.")
    return data


def preprocess(data):
    texts = []
    labels = []

    for item in data:
        # Accept either "label" or "difficulty" from dataset.
        label_value = item.get("label")
        if label_value is None:
            label_value = item.get("difficulty")

        label = str(label_value or "").strip().lower()
        if label not in LABEL_TO_ID:
            continue
        title = str(item.get("title", "")).strip()
        description = str(item.get("description", "")).strip()
        texts.append(f"{title} {description}".strip())
        labels.append(LABEL_TO_ID[label])

    if not texts:
        raise ValueError("No valid rows found. Labels must be easy/medium/hard.")
    return texts, labels


def train_model(x_train, y_train, model_type="logreg"):
    vectorizer = TfidfVectorizer(
        max_features=5000,
        stop_words="english",
        ngram_range=(1, 2),
    )
    x_train_vec = vectorizer.fit_transform(x_train)

    
    model = LogisticRegression(max_iter=2000, random_state=42)

    model.fit(x_train_vec, y_train)
    return model, vectorizer


def evaluate_model(model, vectorizer, x_test, y_test, name="Model"):
    x_test_vec = vectorizer.transform(x_test)
    y_pred = model.predict(x_test_vec)

    print(f"\n{name}")
    print("accuracy:", round(accuracy_score(y_test, y_pred), 4))
    print("classification report:")
    print(
        classification_report(
            y_test,
            y_pred,
            labels=[0, 1, 2],
            target_names=["easy", "medium", "hard"],
            zero_division=0,
        )
    )
    print("confusion matrix:")
    print(confusion_matrix(y_test, y_pred, labels=[0, 1, 2]))


def predict_issue(title, description):
    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)
    text = f"{title} {description}".strip()
    vector = vectorizer.transform([text])
    pred = int(model.predict(vector)[0])
    return ID_TO_LABEL[pred]


def main():
    data = load_data(DATA_PATH)
    texts, labels = preprocess(data)

    x_train, x_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    # Preferred model: Logistic Regression
    model, vectorizer = train_model(x_train, y_train, model_type="logreg")
    evaluate_model(model, vectorizer, x_test, y_test, name="LogisticRegression")

    # Optional comparison model

    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)

    print(f"\nSaved model to: {MODEL_PATH}")
    print(f"Saved vectorizer to: {VECTORIZER_PATH}")
    print(
        "Sample prediction:",
        predict_issue("Fix login bug", "Form crashes when password is empty"),
    )


if __name__ == "__main__":
    main()
