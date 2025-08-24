const highlightsDiv = document.getElementById("highlights");
const summarizeBtn = document.getElementById("summarizeBtn");
const summaryDiv = document.getElementById("summary");

// render all highlights on open
chrome.storage.local.get({ highlights: [] }, (result) => {
  highlightsDiv.innerHTML = "";
  result.highlights.forEach((h, index) => addHighlight(h, index));
});

function addHighlight(h, index) {
  const div = document.createElement("div");
  div.className = "highlight";
  div.innerHTML = `
    <span class="delete-btn" title="Delete" data-index="${index}">✖</span>
    <div><b>Text:</b> ${escapeHtml(h.text)}</div>
    <div><b>From:</b> <a href="${
      h.url
    }" target="_blank" rel="noopener">page</a></div>
    <div><small>${h.date}</small></div>
  `;
  highlightsDiv.appendChild(div);
}

// delete handler
highlightsDiv.addEventListener("click", (e) => {
  if (!e.target.classList.contains("delete-btn")) return;

  const index = Number(e.target.dataset.index);
  chrome.storage.local.get({ highlights: [] }, (res) => {
    const highlights = res.highlights;
    highlights.splice(index, 1);
    chrome.storage.local.set({ highlights }, () => {
      // re-render with fresh indices
      highlightsDiv.innerHTML = "";
      highlights.forEach((h, i) => addHighlight(h, i));
    });
  });
});

// summarize handler
document.getElementById("summarizeBtn").addEventListener("click", async () => {
  chrome.storage.local.get(["highlights", "openaiKey"], async (result) => {
    let { highlights, openaiKey } = result;
    if (!highlights || highlights.length === 0) {
      alert("No highlights to summarize.");
      return;
    }
    if (!openaiKey) {
      alert("Please set your Groq API key in Options.");
      return;
    }

    try {
      let text = highlights.map((h) => h.text).join("\n");

      const resp = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant", // Free Groq model
            messages: [
              {
                role: "system",
                content:
                  "You are a concise summarizer. Produce a short summary with key bullets.",
              },
              { role: "user", content: `Summarize these highlights:\n${text}` },
            ],
            temperature: 0.2,
          }),
        }
      );

      const data = await resp.json();
      console.log("🔍 Groq response:", data);

      if (!resp.ok) {
        summaryDiv.textContent = data?.error?.message
          ? `⚠️ Groq Error: ${data.error.message}`
          : `⚠️ Groq HTTP ${resp.status}`;
        return;
      }

      const summary =
        data?.choices?.[0]?.message?.content ?? "⚠️ No summary returned";

      summaryDiv.textContent = summary;
    } catch (e) {
      console.error("❌ Error summarizing:", e);
      alert("Failed to summarize: " + e.message);
    }
  });
});


// simple HTML escaper for safety in popup rendering
function escapeHtml(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
