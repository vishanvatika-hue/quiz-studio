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
  if (j && !review.answers[j - 1].seen) {
    response = review.answers[j - 1];
    question = currentQuiz.questions[j - 1];
    return panel(
      "<h2>" +
        (response.choice === question.answer
          ? "Correct"
          : "Answer · " + question.answer) +
        "</h2><p>Your answer · " +
        escapeText(response.choice) +
        "</p><div class=note>" +
        question.explanation +
        '</div><button class=go onclick="response.seen=true;save();resumeQuiz()">Continue →</button>',
    );
  }
  if (j < 10) {
    question = currentQuiz.questions[j];
    start = Date.now();
    return panel(
      "<p>Question " +
        (j + 1) +
        " / 10</p><progress max=10 value=" +
        j +
        "></progress><h2>" +
        question.prompt +
        "</h2>" +
        question.options
          .map(
            (v, k) =>
              '<button class=opt onclick="selectAnswer(' +
              k +
              ')">' +
              String.fromCharCode(65 + k) +
              " &nbsp; " +
              v +
              "</button>",
          )
          .join(""),
    );
  }
  let score = review.answers.filter(
    (r, k) => r.choice === currentQuiz.questions[k].answer,
  ).length;
  // Rate the round before reviewing individual questions.
  if (!review.verdict)
    return renderForm(
      score + "/10 correct · Rate the round",
      roundFields,
      review,
      resumeQuiz,
      true,
    );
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
function selectAnswer(k) {
  response = {
    id: question.id,
    choice: question.options[k],
    ms: Date.now() - start,
  };
  renderForm(
    "How did you answer?",
    answerFields(response.choice),
    response,
    () => {
      review.answers.push(response);
      save();
      resumeQuiz();
    },
  );
}
chooseReviewer();
