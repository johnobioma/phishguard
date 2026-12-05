import streamlit as st
import joblib
from pathlib import Path

# Application configuration
st.set_page_config(
    page_title="AI Phishing Email Detector",
    page_icon="🛡️",
    layout="centered"
)

# Load the trained model
MODEL_PATH = Path("models/phishing_model.joblib")

if not MODEL_PATH.exists():

    st.error(
        "Trained model not found. "
        "Please run train_model.py first."
    )

    st.stop()

model = joblib.load(MODEL_PATH)

# Main heading
st.title("🛡️ AI-Powered Phishing Email Detector")

st.write(
    "This application uses Machine Learning "
    "to classify email messages as phishing "
    "or legitimate."
)

st.divider()

# Email input
st.subheader("Check an Email")

email_text = st.text_area(
    "Paste your email message below:",
    height=250,
    placeholder="Paste the email content here..."
)

# Detection button
if st.button("Detect Phishing", use_container_width=True):

    if not email_text.strip():

        st.warning(
            "Please enter an email message first."
        )

    else:

        # Make prediction
        prediction = model.predict([email_text])[0]

        # Get probability estimate
        probabilities = model.predict_proba(
            [email_text]
        )[0]

        phishing_probability = probabilities[
            list(model.classes_).index(1)
        ]

        st.divider()

        st.subheader("Detection Result")

        if prediction == 1:

            st.error(
                "⚠️ PHISHING EMAIL DETECTED"
            )

            st.write(
                "The model has classified this "
                "message as potentially fraudulent."
            )

        else:

            st.success(
                "LEGITIMATE EMAIL CLASSIFICATION"
            )

            st.write(
                "The model has classified this "
                "message as legitimate."
            )

        st.metric(
            "Estimated phishing probability",
            f"{phishing_probability * 100:.2f}%"
        )

        st.progress(
            float(phishing_probability)
        )

        st.caption(
            "This is a Machine Learning prediction, "
            "not a guarantee that the email is safe."
        )

st.divider()

st.caption(
    "AI-Powered Phishing Email Detection System | "
    "Machine Learning Academic Project"
)