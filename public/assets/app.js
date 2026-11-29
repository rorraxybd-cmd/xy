const voiceFixes = {
  "র রাখছি জব": "Rorraxy Job",
  "রো রাখছি জব": "Rorraxy Job",
  "র রাখছি রিটেল": "Rorraxy Retail",
  "রো রাখছি রিটেল": "Rorraxy Retail",
  "rarraxy": "Rorraxy",
  "roraxybd": "Rorraxy",
  "roraxy": "Rorraxy",
  "raxy": "Rorraxy",
  "র রাখছি": "রোরাক্সি",
  "রো রাখছি": "রোরাক্সি",
  "রোরাকসি": "রোরাক্সি",
  "মিস্টার মাসুদ আর": "মিস্টার মাসুদার"
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeVoiceSearch(inputText = "") {
  let result = String(inputText);

  // বড় কী-ওয়ার্ডগুলো আগে রিপ্লেস করা হয় যাতে আংশিক শব্দে ভুল রিপ্লেস না হয়
  const sortedKeys = Object.keys(voiceFixes).sort((a, b) => b.length - a.length);

  for (const key of sortedKeys) {
    const replacement = voiceFixes[key];
    const isAsciiWord = /^[a-z0-9\s]+$/i.test(key);
    const pattern = isAsciiWord
      ? new RegExp(`\\b${escapeRegExp(key)}\\b`, "gi")
      : new RegExp(escapeRegExp(key), "gi");

    result = result.replace(pattern, replacement);
  }

  return result;
}

function attachVoiceSearchListeners(root = document) {
  const inputs = root.querySelectorAll(
    'input[type="search"], input[type="text"], #ecosystemSearchInput, [data-voice-fix="true"]'
  );

  inputs.forEach((input) => {
    if (input.dataset.voiceFixAttached === "true") return;
    input.dataset.voiceFixAttached = "true";

    input.addEventListener("input", () => {
      const original = input.value;
      const fixed = normalizeVoiceSearch(original);

      if (fixed !== original) {
        const cursorPos = input.selectionStart;
        const diff = fixed.length - original.length;
        input.value = fixed;

        if (typeof cursorPos === "number") {
          const nextPos = Math.max(0, Math.min(fixed.length, cursorPos + diff));
          input.setSelectionRange(nextPos, nextPos);
        }

        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  });
}

if (typeof window !== "undefined") {
  window.voiceFixes = voiceFixes;
  window.normalizeVoiceSearch = normalizeVoiceSearch;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => attachVoiceSearchListeners());
  } else {
    attachVoiceSearchListeners();
  }
}
