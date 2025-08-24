(async () => {
  const { openaiKey } = await chrome.storage.local.get("openaiKey");
  if (openaiKey) document.getElementById("key").value = openaiKey;
})();

document.getElementById("save").addEventListener("click", async () => {
  const val = document.getElementById("key").value.trim();
  await chrome.storage.local.set({ openaiKey: val });
  const s = document.getElementById("status");
  s.textContent = "✅ API Key saved!";
  s.className = "ok";
});
