// popup.js

const loadBtn = document.getElementById("loadBtn");
const emptyState = document.getElementById("emptyState");
const promptsList = document.getElementById("promptsList");
const promptCount = document.getElementById("promptCount");

let promptsCache = [];

// Load prompts on button click
loadBtn.addEventListener("click", async () => {
  loadBtn.classList.add("loading");

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const response = await chrome.tabs.sendMessage(tab.id, { action: "GET_PROMPTS" });

    if (!response || !response.prompts) {
      alert("Could not fetch prompts. Make sure you're on a ChatGPT chat page.");
      loadBtn.classList.remove("loading");
      return;
    }

    promptsCache = response.prompts;

    renderPrompts(promptsCache);

  } catch (error) {
    console.error("Popup error:", error);
  }

  loadBtn.classList.remove("loading");
});


// Render prompts in list
function renderPrompts(prompts) {
  promptsList.innerHTML = "";

  if (prompts.length === 0) {
    emptyState.classList.remove("hidden");
    promptsList.classList.add("hidden");
    promptCount.textContent = "0 prompts";
    return;
  }

  emptyState.classList.add("hidden");
  promptsList.classList.remove("hidden");

  prompts.forEach((prompt, idx) => {
    const card = document.createElement("div");
    card.className = "prompt-card";

    card.innerHTML = `
      <div class="prompt-number">${idx + 1}</div>
      <div class="prompt-content">
        <p class="prompt-text">${prompt.text}</p>
      </div>
      <div class="prompt-arrow">
        ➜
      </div>
    `;

    card.addEventListener("click", () => highlightPrompt(idx));

    promptsList.appendChild(card);
  });

  promptCount.textContent = `${prompts.length} prompts`;
}


// Send highlight request to content script
async function highlightPrompt(index) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.tabs.sendMessage(tab.id, {
    action: "HIGHLIGHT_PROMPT",
    index
  });
}
