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
      "<aside><small>GEOGRAPHY &nbsp; / &nbsp; COLLECTION 01</small><h1>Review desk</h1>" +
        complete.length +
        " of 10 quizzes complete &nbsp; · &nbsp; " +
        done.length +
        " of 100 questions reviewed</aside><div class=row><h2>Quiz collection</h2><small>10 questions per round</small></div><div class=grid>" +
        quizzes
          .map((quiz, quizIndex) => {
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
  else if (tabIndex === 3)
    show(
      "<h1>Analytics</h1><p>" +
        done.length +
        " reviewed · " +
        gold.length +
        " golden nominations · " +
        done.filter((row) => row.evaluation.choice === row.item.answer).length +
        " correct among reviewed questions</p>" +
        quizzes
          .map((quiz) => {
            let quizReviews = done.filter((row) => row.quiz === quiz);
            return (
              "<article><h3>" +
              quiz.title +
              "</h3><progress max=10 value=" +
              quizReviews.length +
              "></progress><p>" +
              quizReviews.length +
              "/10 reviewed · " +
              quizReviews.filter((row) =>
                ["Exceptional", "Approve"].includes(row.evaluation.verdict),
              ).length +
              " approved · Mean enjoyment " +
              (quizReviews.length
                ? (
                    quizReviews.reduce(
                      (s, row) => s + Number(row.evaluation.enjoyment),
                      0,
                    ) / quizReviews.length
                  ).toFixed(1) + "/5"
                : "—") +
              "</p></article>"
            );
          })
          .join(""),
    );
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
