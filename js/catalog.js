function show(html) {
  $("nav").innerHTML = ["Quizzes", "Question bank", "Golden bank", "Analytics"]
    .map(
      (s, tabIndex) =>
        '<button class="' +
        (page === tabIndex ? "on" : "") +
        '" onclick="home(' +
        tabIndex +
        ')">' +
        s +
        "</button>",
    )
    .join("");
  $("view").innerHTML = html;
  scrollTo(0, 0);
}
function home(tabIndex = 0) {
  page = tabIndex;
  let rows = quizzes.flatMap((quiz) =>
      quiz.questions.map((item, position) => ({
        quiz,
        item,
        evaluation: reviews[quiz.id]?.answers[position],
      })),
    ),
    done = rows.filter((row) => row.evaluation?.verdict),
    gold = done.filter((row) => row.evaluation.gold),
    complete = quizzes.filter((quiz) => reviews[quiz.id]?.finished);
  // Collection, analytics and searchable banks share the same review records.
  if (tabIndex === 0)
    show(
      "<aside><small>QUIZ STUDIO · 3 TOPICS</small><h1>Review desk</h1>" +
        complete.length +
        " of 20 quizzes complete &nbsp; · &nbsp; " +
        done.length +
        " of 200 questions reviewed</aside><div class=row><h2>Quiz collection</h2><small>10 questions per round</small></div>" +
        filters() +
        "<div class=grid>" +
        quizzes
          .map((quiz, quizIndex) => {
            if (subject && category(quiz) !== subjects[subject]) return "";
            let progressRecord = reviews[quiz.id];
            return (
              "<article><small>" +
              quiz.id +
              " &nbsp; · &nbsp; " +
              quiz.type +
              "</small><h2>" +
              quiz.title +
              "</h2><p>" +
              quiz.brief +
              '</p><button class=go onclick="openQuiz(' +
              quizIndex +
              ')">' +
              (progressRecord?.finished
                ? "View review"
                : progressRecord?.appeal
                  ? "Resume"
                  : "Start quiz") +
              " →</button></article>"
            );
          })
          .join("") +
        "</div>",
    );
  else if (tabIndex === 3) analytics();
  else {
    show(
      "<h1>" +
        (tabIndex === 1 ? "Question bank" : "Golden bank") +
        "</h1>" +
        (tabIndex === 2
          ? "<p>Personal nominations pending joint review and fact checking.</p>" +
            complete
              .filter((quiz) => reviews[quiz.id].gold)
              .map((quiz) => "<h3>★ " + quiz.title + "</h3>")
              .join("")
          : "") +
        '<input placeholder="Search questions" aria-label="Search questions" id=search><p id=count></p><div id=list></div>',
    );
    $("search").oninput = () => {
      let results = (tabIndex === 2 ? gold : rows).filter(({ quiz, item }) =>
        [quiz.title, item.prompt, ...item.options]
          .join(" ")
          .toLowerCase()
          .includes($("search").value.toLowerCase()),
      );
      $("count").textContent = results.length + " questions";
      $("list").innerHTML = results
        .map(
          ({ quiz, item, evaluation }) =>
            "<details><summary><small>" +
            quiz.title +
            " · " +
            item.id +
            "</small><br>" +
            item.prompt +
            (item.options.length === 2 ? " " + item.options.join(" or ") : "") +
            "</summary><p>" +
            item.options.join(" · ") +
            "</p><strong>" +
            item.answer +
            "</strong><p>" +
            item.explanation +
            "</p>" +
            escapeText(evaluation?.verdict) +
            " " +
            escapeText(evaluation?.notes) +
            "</details>",
        )
        .join("");
    };
    $("search").oninput();
  }
}
