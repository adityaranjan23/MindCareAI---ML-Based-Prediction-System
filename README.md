# MindCare AI — Website Starter

A local research screening-support prototype using React + Flask + your exported scikit-learn pipeline.

## Important model facts
- The uploaded notebook exports a dictionary artifact with `model`, `features`, `threshold`, `model_name`, and metadata.
- Inputs are the 12 features listed in `backend/model_config.py`.
- The app uses the threshold saved inside the artifact; it does not hard-code a different threshold.
- The uploaded artifact was serialized with scikit-learn 1.6.1 (the current inspection runtime emitted a version warning and could not unpickle it under scikit-learn 1.8.0). Install the pinned version below before running.
- The notebook does not implement calibrated uncertainty estimates or SHAP explanations. The UI therefore does not invent confidence scores or feature explanations.

## Requirements
- Python 3.10 or 3.11 recommended
- Node.js 20+
- MySQL 8+ (optional; persistence is OFF by default)

## 1. Backend setup
From this folder:

```bash
cd backend
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
```

Copy your uploaded `mindcare_ai_accuracy_model.joblib` into `backend/` (same folder as `app.py`).

Run:
```bash
python app.py
```
API: http://localhost:5000/api/health

## 2. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## 3. Optional MySQL storage
By default, the app does not save questionnaire answers or predictions.

To enable minimal audit storage only after you have configured and reviewed privacy/security:
1. Create a MySQL database, e.g. `mindcare`.
2. Set `DATABASE_URL` to a SQLAlchemy MySQL URL.
3. Set `STORE_SCREENINGS=true`.
4. Add a separate explicit consent checkbox in the UI before enabling persistence; do not enable it silently.

Example:
```bash
# Windows PowerShell
$env:DATABASE_URL="mysql+pymysql://USER:PASSWORD@localhost/mindcare"
$env:STORE_SCREENINGS="true"
```

## Model compatibility
The uploaded `.joblib` could not be loaded in the inspection runtime because it was produced with scikit-learn 1.6.1 while that runtime had 1.8.0. This project pins scikit-learn 1.6.1. If loading still fails, open the original Kaggle notebook environment, run its final export cell again, and download the new artifact. Never load untrusted joblib/pickle files.

## Safety and scope
This is a research screening-support prototype, not a diagnosis, treatment recommendation, or suicide-risk prediction system. A positive/negative model output must not determine access to services, discipline, academic decisions, or third-party alerts. A disclosure of suicidal thoughts requires a separate human safety-support pathway regardless of model score. Do not use real student data until consent, institutional review, security, and qualified professional oversight are in place.
