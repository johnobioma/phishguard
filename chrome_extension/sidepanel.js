
const scanButton = document.getElementById("scanButton");
const statusMessage = document.getElementById("statusMessage");
const resultCard = document.getElementById("resultCard");

scanButton.addEventListener("click", scanEmail);

async function scanEmail() {
  scanButton.disabled = true;
  scanButton.textContent = "Scanning email...";
  statusMessage.textContent = "Reading the opened Gmail message...";

  resultCard.classList.add("hidden");

  try {
    // Find the currently active Chrome tab.
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.url || !tab.url.startsWith("https://mail.google.com/")) {
      throw new Error("Please open Gmail in the active Chrome tab.");
    }

    // Ask Gmail's content script to extract the message.
    const extracted = await chrome.tabs.sendMessage(
      tab.id,
      { type: "EXTRACT_GMAIL_EMAIL" }
    );

    if (!extracted || !extracted.ok) {
      throw new Error(
        extracted?.error || "Could not read the opened email."
      );
    }

    statusMessage.textContent = "Analysing email with machine learning...";

    // Send the extracted message to our FastAPI backend.
    const response = await fetch(
      "http://127.0.0.1:8000/scan",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(extracted.email)
      }
    );

    if (!response.ok) {
      throw new Error("The Python API returned an error.");
    }

    const result = await response.json();

    displayResult(result, extracted.email);

    statusMessage.textContent = "Email analysis completed.";

  } catch (error) {
    statusMessage.textContent = error.message;
  } finally {
    scanButton.disabled = false;
    scanButton.textContent = "Scan This Email";
  }
}

function displayResult(result, email) {
  resultCard.classList.remove("hidden");

  const isPhishing = result.result === "Phishing";

  document.getElementById("resultBadge").textContent =
    isPhishing ? "PHISHING DETECTED" : "MODEL CLASSIFIED AS LEGITIMATE";

  document.getElementById("resultBadge").className =
    "result-badge " + (isPhishing ? "phishing" : "legitimate");

  document.getElementById("resultTitle").textContent =
    isPhishing ? "Suspicious email detected" : "No phishing classification";

  document.getElementById("resultDescription").textContent =
    result.message;

  const score = Number(result.phishing_score);

  document.getElementById("scoreValue").textContent =
    score.toFixed(2) + "%";

  document.getElementById("scoreBar").style.width =
    Math.max(0, Math.min(100, score)) + "%";

  document.getElementById("scoreBar").style.background =
    isPhishing ? "#f43f5e" : "#2dd4bf";

  document.getElementById("senderValue").textContent =
    email.sender;

  document.getElementById("subjectValue").textContent =
    email.subject;

  document.getElementById("recommendationText").textContent =
    isPhishing
      ? "Avoid clicking links or opening attachments. Do not share passwords or financial details. Verify the sender independently."
      : "The model did not classify this message as phishing. Still verify the sender and links before taking action.";
}
