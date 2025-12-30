// content-script.js

console.log("Prompt Locator content script loaded.");

// Extracts all user messages (prompts)
function getAllPrompts() {
  const messages = [...document.querySelectorAll('[data-message-author-role="user"]')];

  return messages.map((msg, i) => ({
    index: i,
    element: msg,
    text: msg.innerText.trim().substring(0, 300) // trim extra long prompts
  }));
}

// Cache results
let cachedPrompts = [];

// Refresh prompts when DOM changes (useful for infinite scroll)
const observer = new MutationObserver(() => {
  cachedPrompts = getAllPrompts();
});

observer.observe(document.body, { childList: true, subtree: true });


// Highlight specific prompt
function highlightPrompt(index) {
  if (!cachedPrompts.length) cachedPrompts = getAllPrompts();
  const target = cachedPrompts[index];

  if (!target) return;

  const el = target.element;

  // Remove old highlights
  document.querySelectorAll(".prompt-locator-highlight").forEach(n => {
    n.classList.remove("prompt-locator-highlight");
  });

  // Add highlight class
  el.classList.add("prompt-locator-highlight");

  // Smooth scroll into view
  el.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}


// Handle messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_PROMPTS") {
    cachedPrompts = getAllPrompts();
    sendResponse({ prompts: cachedPrompts });
  }

  if (msg.action === "HIGHLIGHT_PROMPT") {
    highlightPrompt(msg.index);
  }
});
