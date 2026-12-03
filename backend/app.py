
import os
import joblib
import numpy as np
import pandas as pd
import xgboost as xgb

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from model_config import FEATURES, NUMERIC_FIELDS, CATEGORICAL_FIELDS


# ==================================================
# 1. APPLICATION CONFIGURATION
# ==================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

load_dotenv(os.path.join(BASE_DIR, ".env"))

app = Flask(__name__)

CORS(
    app,
    origins=[os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")]
)

PREPROCESSOR_PATH = os.path.join(
    MODEL_DIR, "mindcare_preprocessor.joblib"
)

XGBOOST_PATH = os.path.join(
    MODEL_DIR, "mindcare_xgb_model.json"
)

METADATA_PATH = os.path.join(
    MODEL_DIR, "mindcare_metadata.joblib"
)

preprocessor = None
booster = None
metadata = None
threshold = None
model_name = "Not loaded"
load_error = None


# ==================================================
# 2. LOAD DEPLOYMENT FILES
# ==================================================

def load_model():
    global preprocessor, booster, metadata
    global threshold, model_name, load_error

    try:
        preprocessor = joblib.load(PREPROCESSOR_PATH)
        metadata = joblib.load(METADATA_PATH)

        if list(metadata["features"]) != FEATURES:
            raise ValueError(
                "Model feature order does not match model_config.py."
            )

        if metadata["target"] != "Depression":
            raise ValueError("Unexpected model target.")

        threshold = float(metadata["threshold"])

        if not 0 <= threshold <= 1:
            raise ValueError("Invalid model threshold.")

        # Load XGBoost in its native JSON format
        booster = xgb.Booster()
        booster.load_model(XGBOOST_PATH)

        model_name = metadata.get(
            "model_name", "XGBoost Pipeline"
        )

        load_error = None

        app.logger.info("MindCare AI model loaded successfully.")

    except Exception as exc:
        preprocessor = None
        booster = None
        metadata = None
        threshold = None

        load_error = f"{type(exc).__name__}: {exc}"

        app.logger.exception("Model loading failed.")


load_model()


# ==================================================
# 3. INPUT VALIDATION
# ==================================================

def validate_payload(data):

    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    missing = [
        field for field in FEATURES
        if field not in data
        or data[field] is None
        or data[field] == ""
    ]

    if missing:
        raise ValueError(
            "Please complete all fields: " + ", ".join(missing)
        )

    row = {}

    # Numerical validation
    for field, (low, high) in NUMERIC_FIELDS.items():

        try:
            value = float(data[field])
        except (TypeError, ValueError):
            raise ValueError(f"{field} must be a number.")

        if not np.isfinite(value) or value < low or value > high:
            raise ValueError(
                f"{field} must be between {low} and {high}."
            )

        row[field] = value

    # Categorical validation
    for field, choices in CATEGORICAL_FIELDS.items():

        value = str(data[field]).strip()

        if value not in choices:
            raise ValueError(f"Invalid value for {field}.")

        row[field] = value

    # Degree validation
    degree = str(data["Degree"]).strip()

    if not degree or len(degree) > 80:
        raise ValueError(
            "Please enter a valid degree (maximum 80 characters)."
        )

    row["Degree"] = degree

    frame = pd.DataFrame(
        [[row[field] for field in FEATURES]],
        columns=FEATURES
    )

    return frame, row


# ==================================================
# 4. HEALTH CHECK
# ==================================================

@app.get("/api/health")
def health():

    model_loaded = (
        preprocessor is not None
        and booster is not None
    )

    return jsonify({
        "status": "ok" if model_loaded else "model_not_loaded",
        "model_loaded": model_loaded,
        "model_name": model_name,
        "threshold": threshold,
        "error": load_error,
        "persistence_enabled": (
            os.getenv("STORE_SCREENINGS", "false").lower() == "true"
        )
    }), (200 if model_loaded else 503)


# ==================================================
# 5. PREDICTION API
# ==================================================

@app.post("/api/predict")
def predict():

    if preprocessor is None or booster is None:
        return jsonify({
            "error": "Model could not be loaded.",
            "details": load_error
        }), 503

    try:
        payload = request.get_json(silent=True)

        frame, clean_row = validate_payload(payload)

        # Apply the exact preprocessing used during training
        transformed = preprocessor.transform(frame)

        # Convert processed features into XGBoost DMatrix
        dmatrix = xgb.DMatrix(transformed)

        # Binary classification probability
        probabilities = booster.predict(dmatrix)

        probability = float(np.asarray(probabilities).reshape(-1)[0])

        # Apply validation-selected threshold
        predicted = int(probability >= threshold)

        # Handle suicidal-thought disclosure independently
        direct_disclosure = (
            clean_row["Have you ever had suicidal thoughts ?"] == "Yes"
        )

        return jsonify({
            "model_name": model_name,
            "screening_probability": round(probability, 4),
            "threshold": round(threshold, 6),
            "screening_flag": bool(predicted),
            "direct_disclosure": direct_disclosure,

            "interpretation": (
                "The model's score is at or above its "
                "validation-selected threshold."
                if predicted else
                "The model's score is below its "
                "validation-selected threshold."
            ),

            "limitations": [
                "This is a dataset-trained research screening estimate, not a clinical diagnosis.",
                "A low estimate does not establish that a person is mentally healthy.",
                "The model cannot identify or rule out imminent danger.",
                "The model does not provide validated uncertainty estimates or causal explanations."
            ]
        })

    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    except Exception:
        app.logger.exception("Prediction failed.")

        return jsonify({
            "error": "Prediction failed. Check backend logs."
        }), 500


# ==================================================
# 6. RUN FLASK
# ==================================================

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
