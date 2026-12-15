// Active quiz, its review and the current question and response.
let currentQuiz,
  review,
  question,
  response,
  start,
  page = 0;
function openQuiz(k) {
  currentQuiz = quizzes[k];
  review = reviews[currentQuiz.id] ??= { answers: [] };
  resumeQuiz();
}
function panel(html) {
  show(
    "<section><small>" +
      currentQuiz.id +
      " · " +
      currentQuiz.title +
      "</small>" +
      html +
      "</section>",
  );
}
// Resume from the first unfinished step, including pending answer reveals.
function resumeQuiz() {
  if (!review.appeal)
    return renderForm(
      "Would you click this title?",
      titleFields,
      review,
      resumeQuiz,
    );
  let j = review.answers.length;
  if (j && !review.answers[j - 1].seen) return reveal(j - 1);
  if (j < currentQuiz.questions.length) return showQuestion(j);
  let score = review.answers.filter(
    (r, k) => r.choice === currentQuiz.questions[k].answer,
  ).length;
  // Rate the round before reviewing individual questions.
  if (!review.verdict) {
    renderForm(
      score + "/10 correct · Rate the round",
      roundFields,
      review,
      resumeQuiz,
      true,
    );
    return addBackButton(j - 1);
  }
  j = review.answers.findIndex((r) => !r.verdict);
  if (j < 0) {
    review.finished = true;
    save();
    return panel(
      "<h1>" +
        score +
        "/10 correct</h1><p>" +
        escapeText(review.verdict) +
        " · " +
        review.answers.filter((r) => r.gold).length +
        " question nominations</p>" +
        review.answers
          .map(
            (r, k) =>
              "<details><summary>" +
              (k + 1) +
              ". " +
              escapeText(r.verdict) +
              " · " +
              currentQuiz.questions[k].answer +
              "</summary>" +
              currentQuiz.questions[k].prompt +
              "<p>Enjoyment " +
              escapeText(r.enjoyment) +
              "/5 · " +
              escapeText(r.notes) +
              "</p></details>",
          )
          .join("") +
        '<button class=go onclick="home()">Back to collection</button>',
    );
  }
  question = currentQuiz.questions[j];
  response = review.answers[j];
  renderForm(
    "Review " +
      (j + 1) +
      "/10 · " +
      question.prompt +
      "</h2><p>" +
      question.options.join(" · ") +
      "</p>Your answer · " +
      escapeText(response.choice) +
      "<div class=note>" +
      question.answer +
      " — " +
      question.explanation +
      "</div><h2>Editorial review",
    questionFields,
    response,
    resumeQuiz,
    true,
  );
}

// Navigation never removes a saved answer. Replace only the edited slot.
let position;
function addBackButton(index) {
  if (index < 0) return;
  const button = document.createElement("button");
  button.textContent = "← Back";
  button.onclick = () => showQuestion(index);
  document
    .querySelector("#view section")
    .prepend(button, document.createElement("br"));
}
function showQuestion(index, selected = review.answers[index]?.choice) {
  position = index;
  question = currentQuiz.questions[index];
  start = Date.now();
  const saved = review.answers[index];
  panel(`<p>Question ${index + 1} / ${currentQuiz.questions.length}</p>
 <progress max="${currentQuiz.questions.length}" value="${index + 1}"></progress>
 <h2>${question.prompt}</h2>
 ${question.options.map((option, k) => `<button class="opt ${option === selected ? "on" : ""}" aria-pressed="${option === selected}" onclick="selectAnswer(${k})">${String.fromCharCode(65 + k)} &nbsp; ${option}</button>`).join("")}
 ${saved ? '<button class="go" onclick="resumeQuiz()">Return to quiz →</button>' : ""}`);
  addBackButton(index - 1);
}
function reveal(index) {
  const answer = review.answers[index],
    item = currentQuiz.questions[index];
  panel(`<h2>${answer.choice === item.answer ? "Correct" : "Answer · " + item.answer}</h2>
 <p>Your answer · ${escapeText(answer.choice)}</p>
 <div class="note">${item.explanation}</div>
 <button class="go" onclick="continueAfterAnswer(${index})">Continue →</button>`);
  addBackButton(index);
}
function continueAfterAnswer(index) {
  review.answers[index].seen = true;
  save();
  resumeQuiz();
}
function selectAnswer(k) {
  const index = position;
  const original = review.answers[index];
  const draft = {
    id: question.id,
    choice: question.options[k],
    ms: Date.now() - start,
  };
  if (original) {
    draft.firstAttempt = original.firstAttempt ?? {
      choice: original.choice,
      ms: original.ms,
      method: original.method,
    };
  }
  renderForm("How did you answer?", answerFields(draft.choice), draft, () => {
    review.answers[index] = draft;
    save();
    reveal(index);
  });
  addBackButton(index);
}
chooseReviewer();
