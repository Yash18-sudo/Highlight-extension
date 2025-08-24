console.log("✅ content.js loaded on", window.location.href);

document.addEventListener("mouseup", () => {
  const selected = window.getSelection().toString().trim();
  if (!selected) return;

  // Small floating bubble
  const popup = document.createElement("div");
  popup.textContent = "Save Highlight?";
  Object.assign(popup.style, {
    position: "absolute",
    background: "#D3D3D3",
    padding: "4px 8px",
    borderRadius: "6px",
    cursor: "pointer",
    zIndex: 2147483647,
    fontSize: "12px",
    boxShadow: "0 1px 3px rgba(0,0,0,.2)",
  });

  const range = window.getSelection().getRangeAt(0);
  const rect = range.getBoundingClientRect();
  popup.style.top = window.scrollY + rect.bottom + 5 + "px";
  popup.style.left = window.scrollX + rect.left + "px";

  document.body.appendChild(popup);

  popup.onclick = () => {
    chrome.runtime.sendMessage(
      {
        action: "saveHighlight",
        payload: {
          text: selected,
          url: location.href,
          date: new Date().toLocaleString(),
        },
      },
    );
  };

  // Auto-remove popup after 5s if not clicked
  setTimeout(() => popup.remove(), 5000);
});
