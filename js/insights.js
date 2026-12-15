const subjects = [
  "All topics",
  "Food & Drink",
  "Science & Nature",
  "Geography",
];
let subject = 0;
function category(q) {
  return subjects[{ FOOD: 1, SCI: 2, GEO: 3 }[q.id.split("-")[0]]];
}
function format(q) {
  if (category(q) !== "Geography") return q.type;
  return (
    { "GEO-04": "Clues", "GEO-08": "Comparison" }[q.id] || "Mixed geography"
  );
}
function filters() {
  return (
    "<div class=row>" +
    subjects
      .map(
        (name, i) =>
          `<button class="${subject === i ? "on" : ""}" onclick="subject=${i};rememberFilter('topic',subject);home(${page})">${name}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function analytics() {
  show(`<h1>Review insights</h1>${filters()}<label>Reviews from<select id=scope><option>${reviewer}</option><option>${cloudReady ? "Both reviewers" : "Both on this browser"}</option></select></label>
 <label>Compare by<select id=dimension>${["Format", "Topic", "Quiz", "Reviewer", "Difficulty", "Correctness", "Reaction", "Answer method", "Decision", "Month"].map((x) => "<option>" + x + "</option>").join("")}</select></label><div id=report></div>`);
  function render() {
    const groups = new Map(),
      unique = new Set();
    let count = 0;
    for (const name of $("scope").selectedIndex ? people : [reviewer]) {
      const records =
        name === reviewer
          ? reviews
          : cloudReady
            ? peerReviews
            : read(profileKey(name));
      for (const quiz of quizzes) {
        if (subject && category(quiz) !== subjects[subject]) continue;
        quiz.questions.forEach((item, i) => {
          const r = evaluationFor(records[quiz.id],item); if(r && (r.stamp??baseline[item.id])!==itemStamp(item))return;
          if (!r?.verdict || r.id !== item.id) return;
          const correct = r.choice === item.answer;
          const label = [
            format(quiz),
            category(quiz),
            quiz.title,
            name,
            r.difficulty + "/5",
            correct ? "Correct" : "Incorrect",
            r.reaction || "Unrated",
            r.method,
            r.verdict,
            r.savedAt?.slice(0, 7),
          ][$("dimension").selectedIndex];
          if (!groups.has(label)) groups.set(label, []);
          groups.get(label).push({ item, r, correct, name });
          unique.add(item.id);
          count++;
        });
      }
    }
    const stats = Array.from(groups, ([label, rows]) => ({
      label,
      rows,
      mean: rows.reduce((s, x) => s + Number(x.r.enjoyment), 0) / rows.length,
    })).sort((a, b) => b.mean - a.mean);
    $("report").innerHTML =
      `<p>${count} ratings across ${unique.size} questions · Expand a group to see individual feedback. Combined view includes all saved ratings, even before you finish the same round.</p>` +
      (stats.length
        ? stats
            .map(({ label, rows, mean }) => {
              const n = rows.length,
                total = (f) => rows.filter(f).length;
              return `<details><summary><strong>${escapeText(label)}</strong> · ${mean.toFixed(1)}/5 enjoyment · ${n} ratings
   <progress value="${mean}" max=5></progress>
   <small>${total((x) => x.r.enjoyment >= 4)} liked (4–5) · ${total((x) => x.r.enjoyment <= 2)} disliked (1–2) · ${total((x) => x.correct)} correct · ${total((x) => ["Approve", "Exceptional"].includes(x.r.verdict))} approved · ${total((x) => x.r.gold)} ★</small></summary>
   ${rows
     .sort((a, b) => a.r.enjoyment - b.r.enjoyment)
     .map(
       ({ item, r, name }) =>
         `<p><strong>${escapeText(r.enjoyment)}/5</strong> · ${name} · ${item.prompt} ${item.options.length === 2 ? item.options.join(" / ") : ""}<br>${escapeText(r.verdict)} · ${escapeText(r.reaction || "Unrated")} · ${escapeText(r.notes)}</p>`,
     )
     .join("")}</details>`;
            })
            .join("")
        : "<p>Complete a question review to see your first result.</p>") +
      "<p>Compare the same format in both subjects before changing the next batch. Each new format has one quiz per topic, so small differences may reflect the particular questions.</p>";
  }
  for(const id of ["scope","dimension"]){
    const el=$(id);
    el.selectedIndex=read(filterKey())[id]||0;
    el.onchange=()=>{rememberFilter(id,el.selectedIndex);render()};
  }
  render();
}
