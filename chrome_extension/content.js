
function isVisible(element) {
    const style = window.getComputedStyle(element);
  
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      element.getClientRects().length > 0
    );
  }
  
  function extractEmail() {
    // Find the visible email subject.
    const subjectElement = [
      ...document.querySelectorAll(".hP")
    ].find(isVisible);
  
    // Find the visible message bodies.
    const messageBodies = [
      ...document.querySelectorAll(".a3s")
    ].filter(isVisible);
  
    // Find the sender of the currently expanded message.
    const senderElements = [
      ...document.querySelectorAll(".gD[email]")
    ].filter(isVisible);
  
    const bodyElement = messageBodies.at(-1);
    const senderElement = senderElements.at(-1);
  
    if (!bodyElement) {
      return {
        ok: false,
        error: "Open an email first, then try scanning again."
      };
    }
  
    return {
      ok: true,
      email: {
        sender: senderElement
          ? senderElement.getAttribute("email") || senderElement.innerText
          : "Unknown sender",
  
        subject: subjectElement
          ? subjectElement.innerText.trim()
          : "No subject",
  
        body: bodyElement.innerText.trim()
      }
    };
  }
  
  // Listen for requests from our security panel.
  chrome.runtime.onMessage.addListener(
    (request, sender, sendResponse) => {
  
      if (request.type === "EXTRACT_GMAIL_EMAIL") {
        sendResponse(extractEmail());
      }
  
    }
  );
  