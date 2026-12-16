// Keep the original saved values so earlier reviews remain comparable.
function ratingGroup([name, label, options = levels], required) {
  const buttons = options
    .map(
      (value) => `
    <label class="choice">
      <input type="radio" name="${name}" value="${escapeText(value)}" ${required ? "required" : ""}>
      <span>${escapeText(value)}</span>
    </label>`,
    )
    .join("");
  return `<fieldset><legend>${escapeText(label)}</legend>
    <div class="choices">${buttons}</div></fieldset>`;
}

function renderForm(
  title,
  fieldDefinitions,
  target,
  onComplete,
  golden = false,
  context = "",
) {
  const instant = fieldDefinitions.length === 1;
  const essentials = ["enjoyment", "difficulty", "verdict"];
  const primary = fieldDefinitions.filter(
    ([name]) => instant || essentials.includes(name),
  );
  const optional = fieldDefinitions.filter((field) => !primary.includes(field));
  const scale = fieldDefinitions.some((field) => !field[2]);
  const detail = optional.length
    ? `
    <details class="extra"><summary>Notes & more ratings · optional</summary>
      <textarea name="notes" aria-label="Notes" placeholder="Optional notes" rows="1"></textarea>
      ${optional.map((field) => ratingGroup(field, false)).join("")}
    </details>`
    : "";
  panel(`${context ? '<div class="editor"><div>' : ""}<h2>${title}</h2>
    ${context ? context + "</div><div>" : ""}
    ${scale ? "<small>1 = lowest · 5 = highest</small>" : ""}
    <form id="f">
      ${primary.map((field) => ratingGroup(field, true)).join("")}
      ${detail}
      ${
        golden
          ? `<label>★ Nominate for golden bank<input type="checkbox" name="gold"></label>`
          : ""
      }
      ${instant ? "" : '<button class="go">Save & continue →</button>'}
    </form>${context ? '<small class="keys">1–5 to rate each row in order · Enter to save</small></div></div>' : ""}`);

  const form = $("f");
  if (context) {
    if (matchMedia("(max-width: 760px)").matches) form.closest("section").scrollIntoView();
    form.tabIndex = -1;
    form.focus({ preventScroll: true });
    form.onkeydown = (event) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target.closest("textarea,details,button,input[type=checkbox]")
      )
        return;
      if (event.key === "Enter" || /^[1-5]$/.test(event.key)) {
        event.preventDefault();
        if (event.repeat) return;
        if (event.key === "Enter") return form.requestSubmit();
        const row = [...form.querySelectorAll(":scope > fieldset")].find(
          (group) => !group.querySelector(":checked"),
        );
        row?.querySelectorAll("input")[Number(event.key) - 1]?.click();
      }
    };
  }
  form.onsubmit = (event) => {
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
