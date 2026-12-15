// Render the selected rubric and persist a completed form.
function renderForm(
  title,
  fieldDefinitions,
  target,
  onComplete,
  golden = false,
) {
  panel(
    "<h2>" +
      title +
      "</h2><small>1 = lowest · 5 = highest</small><form id=f>" +
      fieldDefinitions
        .map(
          ([name, label, opts = levels]) =>
            "<label>" +
            label +
            "<select required name=" +
            name +
            '><option value="">Choose</option>' +
            opts.map((v) => "<option>" + v + "</option>").join("") +
            "</select></label>",
        )
        .join("") +
      (golden
        ? '<label>★ Nominate for golden bank<input type=checkbox name=gold></label><textarea name=notes placeholder="Why it stands out or what to improve"></textarea>'
        : "") +
      "<button class=go>Save & continue →</button></form>",
  );
  $("f").onsubmit = (e) => {
    e.preventDefault();
    Object.assign(target, Object.fromEntries(new FormData(e.target)), {
      savedAt: new Date().toISOString(),
    });
    save();
    onComplete();
  };
}
