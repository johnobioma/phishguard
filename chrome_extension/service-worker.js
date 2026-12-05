
chrome.runtime.onInstalled.addListener(() => {
    console.log("PhishGuard AI installed successfully.");
  });
  
  // Open the security panel when the extension icon is clicked.
  chrome.sidePanel.setPanelBehavior({
    openPanelOnActionClick: true
  });
  