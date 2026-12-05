from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from pydantic import BaseModel
import joblib

app = FastAPI(
    title="Phishing Email Detection API",
    description="API for analysing selected emails",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"chrome-extension://[a-p]{32}",
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# Load our trained machine-learning model
model = joblib.load("models/phishing_model.joblib")


class EmailRequest(BaseModel):
    sender: str = ""
    subject: str = ""
    body: str


@app.get("/")
def home():
    return {
        "message": "Phishing Detection API is running"
    }


@app.post("/scan")
def scan_email(email: EmailRequest):

    # Combine the email information
    email_text = (
        f"Sender: {email.sender}\n"
        f"Subject: {email.subject}\n"
        f"Email Body: {email.body}"
    )

    # Make prediction
    prediction = int(model.predict([email_text])[0])

    # Calculate the model's phishing probability score
    probabilities = model.predict_proba([email_text])[0]
    phishing_index = list(model.classes_).index(1)
    phishing_score = float(probabilities[phishing_index])

    if prediction == 1:
        result = "Phishing"
    else:
        result = "Legitimate"

    return {
        "result": result,
        "phishing_score": round(phishing_score * 100, 2),
        "message": (
            "This email has suspicious characteristics."
            if prediction == 1
            else "This email was classified as legitimate."
        )
    }
