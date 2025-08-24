// Receives save requests from content.js and writes to chrome.storage.local
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "saveHighlight") {
    chrome.storage.local.get({ highlights: [] }, (result) => {
      const highlights = result.highlights;
      highlights.push(msg.payload);
      chrome.storage.local.set({ highlights }, () => {
        sendResponse({ ok: true });
      });
    });
    return true;
  }
});
