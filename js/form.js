// Keep the original saved values so earlier reviews remain comparable.
function ratingGroup([name, label, options = levels], required) {
  const buttons = options.map(value => `
    <label class="choice">
      <input type="radio" name="${name}" value="${escapeText(value)}" ${required ? "required" : ""}>
      <span>${escapeText(value)}</span>
    </label>`).join("");
  return `<fieldset><legend>${escapeText(label)}</legend>
    <div class="choices">${buttons}</div></fieldset>`;
}

function renderForm(title, fieldDefinitions, target, onComplete, golden = false) {
  const instant = fieldDefinitions.length === 1;
  const essentials = ["enjoyment", "difficulty", "verdict"];
  const primary = fieldDefinitions.filter(([name]) => instant || essentials.includes(name));
  const optional = fieldDefinitions.filter(field => !primary.includes(field));
  const scale = fieldDefinitions.some(field => !field[2]);
  const detail = optional.length ? `
    <details class="extra"><summary>More detail · optional</summary>
      ${optional.map(field => ratingGroup(field, false)).join("")}
    </details>` : "";
  panel(`<h2>${title}</h2>
    ${scale ? "<small>1 = lowest · 5 = highest</small>" : ""}
    <form id="f">
      ${primary.map(field => ratingGroup(field, true)).join("")}
      ${detail}
      ${golden ? `<label>★ Nominate for golden bank<input type="checkbox" name="gold"></label>
        <textarea name="notes" aria-label="Notes" placeholder="Optional notes" rows="1"></textarea>` : ""}
      ${instant ? "" : '<button class="go">Save & continue →</button>'}
    </form>`);

  const form = $("f");
  form.onsubmit = event => {
    event.preventDefault();
    Object.assign(target, Object.fromEntries(new FormData(form)), {
      savedAt: new Date().toISOString(),
    });
    save();
    onComplete();
  };

  // A single choice completes the title or answer-method step.
  if (instant) {
    form.onchange = () => form.requestSubmit();
  }
}
