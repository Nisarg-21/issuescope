from pathlib import Path
import joblib

MODEL_PATH = Path(__file__).resolve().parent / "model.pkl"

model = joblib.load(MODEL_PATH)

LABEL_MAP = {
    "0": "Easy",   "1": "Medium",   "2": "Hard",       
    "easy": "Easy", "medium": "Medium", "hard": "Hard",
}


def predict_difficulty(text):
   
    raw = str(model.predict([str(text or "")])[0]).strip().lower()

    if raw not in LABEL_MAP:
        raise ValueError(f"Unexpected model output: {raw!r}")

    return LABEL_MAP[raw]  
