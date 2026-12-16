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
function fingerprint(value) {
  let hash = 2166136261;
  for (const char of JSON.stringify(value))
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(36);
}
function itemStamp(x) {
  return fingerprint([
    x.id,
    x.version,
    x.prompt,
    x.options,
    x.answer,
    x.explanation,
  ]);
}
function quizStamp(q) {
  return fingerprint([
    q.title,
    q.brief,
    q.type,
    q.version,
    q.questions.map(itemStamp),
  ]);
}
const baseline = {
  "GEO-01": "ospivy",
  "GEO-01-1": "1k2qk90",
  "GEO-01-2": "c784vg",
  "GEO-01-3": "gbzrka",
  "GEO-01-4": "9f4n1f",
  "GEO-01-5": "hs70sj",
  "GEO-01-6": "16e4ghr",
  "GEO-01-7": "k0zp3s",
  "GEO-01-8": "1ij21jy",
  "GEO-01-9": "1q2cau4",
  "GEO-01-10": "15uq9va",
  "GEO-02": "uri7w8",
  "GEO-02-1": "r43t8h",
  "GEO-02-2": "1dnhi7s",
  "GEO-02-3": "9r70ds",
  "GEO-02-4": "z46eex",
  "GEO-02-5": "1qs8ce",
  "GEO-02-6": "ngishd",
  "GEO-02-7": "6tppf7",
  "GEO-02-8": "1tfulpu",
  "GEO-02-9": "1qkwkr7",
  "GEO-02-10": "1cy6nqc",
  "GEO-03": "1ggx8fr",
  "GEO-03-1": "y7ttsl",
  "GEO-03-2": "1bvr48g",
  "GEO-03-3": "1o4te39",
  "GEO-03-4": "1508mbh",
  "GEO-03-5": "1goo6ew",
  "GEO-03-6": "1eqdjuh",
  "GEO-03-7": "c44rtm",
  "GEO-03-8": "17acv32",
  "GEO-03-9": "1fjtqoz",
  "GEO-03-10": "239y5e",
  "GEO-04": "xga7ua",
  "GEO-04-1": "1gk5oar",
  "GEO-04-2": "1agv3an",
  "GEO-04-3": "1tdxsno",
  "GEO-04-4": "wh5lth",
  "GEO-04-5": "66zbxu",
  "GEO-04-6": "mx9g8",
  "GEO-04-7": "1an6fb3",
  "GEO-04-8": "b9jdjm",
  "GEO-04-9": "qmcumq",
  "GEO-04-10": "dy8d8y",
  "GEO-05": "r6acpy",
  "GEO-05-1": "1el9hj2",
  "GEO-05-2": "um1z0v",
  "GEO-05-3": "15q0dxi",
  "GEO-05-4": "dagkpt",
  "GEO-05-5": "1pba64n",
  "GEO-05-6": "bo4lol",
  "GEO-05-7": "65y0xc",
  "GEO-05-8": "1xkwi5o",
  "GEO-05-9": "5hxrve",
  "GEO-05-10": "h4mwk1",
  "GEO-06": "7vys69",
  "GEO-06-1": "8ndqrr",
  "GEO-06-2": "1r3ufq0",
  "GEO-06-3": "wwu0po",
  "GEO-06-4": "oigq1l",
  "GEO-06-5": "tuic2i",
  "GEO-06-6": "1co7gmi",
  "GEO-06-7": "f9icc6",
  "GEO-06-8": "1txil3p",
  "GEO-06-9": "1r5jihk",
  "GEO-06-10": "kk5qp9",
  "GEO-07": "1bkf3i9",
  "GEO-07-1": "2x15w7",
  "GEO-07-2": "y6icnb",
  "GEO-07-3": "diaf43",
  "GEO-07-4": "1h6vrf",
  "GEO-07-5": "tua7wq",
  "GEO-07-6": "l8q76c",
  "GEO-07-7": "ftj86y",
  "GEO-07-8": "9cgnpt",
  "GEO-07-9": "m8hcki",
  "GEO-07-10": "1yq6kx3",
  "GEO-08": "ka5ok",
  "GEO-08-1": "jpqqg7",
  "GEO-08-2": "15j1phw",
  "GEO-08-3": "1g02cgq",
  "GEO-08-4": "itdpex",
  "GEO-08-5": "1fyf2qw",
  "GEO-08-6": "r7dlhg",
  "GEO-08-7": "1xhheik",
  "GEO-08-8": "1c40kjk",
  "GEO-08-9": "16vddrk",
  "GEO-08-10": "fyph2i",
  "GEO-09": "1qaly3",
  "GEO-09-1": "1tzzq21",
  "GEO-09-2": "18hgrtf",
  "GEO-09-3": "ld6eog",
  "GEO-09-4": "1aik6a",
  "GEO-09-5": "d4biy9",
  "GEO-09-6": "n2ct4d",
  "GEO-09-7": "a9m9fc",
  "GEO-09-8": "rsmwin",
  "GEO-09-9": "1hffxiy",
  "GEO-09-10": "1drg9zt",
  "GEO-10": "k6im2w",
  "GEO-10-1": "15ff85h",
  "GEO-10-2": "1d2e4qn",
  "GEO-10-3": "v3c9rt",
  "GEO-10-4": "1r9covx",
  "GEO-10-5": "1ait3qt",
  "GEO-10-6": "1j37p0t",
  "GEO-10-7": "1unl2jm",
  "GEO-10-8": "u1sjul",
  "GEO-10-9": "1khn5yl",
  "GEO-10-10": "1p78nyy",
  "FOOD-01": "mhc5w1",
  "FOOD-01-1": "fqk0kx",
  "FOOD-01-2": "8u6txu",
  "FOOD-01-3": "1jejeuv",
  "FOOD-01-4": "sadw6r",
  "FOOD-01-5": "x8i4qa",
  "FOOD-01-6": "1v12pp0",
  "FOOD-01-7": "bnm496",
  "FOOD-01-8": "12rv63e",
  "FOOD-01-9": "1a44ldg",
  "FOOD-01-10": "1rkndw2",
  "FOOD-02": "1y99cfs",
  "FOOD-02-1": "1lb0367",
  "FOOD-02-2": "o1zkkk",
  "FOOD-02-3": "10l0w0u",
  "FOOD-02-4": "c7o1xc",
  "FOOD-02-5": "uxrivs",
  "FOOD-02-6": "zhsasl",
  "FOOD-02-7": "nwtf15",
  "FOOD-02-8": "1n7tuq0",
  "FOOD-02-9": "i9hbok",
  "FOOD-02-10": "1l86nkl",
  "FOOD-03": "yim56v",
  "FOOD-03-1": "159zna2",
  "FOOD-03-2": "zeghbi",
  "FOOD-03-3": "1fyjz26",
  "FOOD-03-4": "426vy5",
  "FOOD-03-5": "qxd5t0",
  "FOOD-03-6": "1fu411g",
  "FOOD-03-7": "q798t0",
  "FOOD-03-8": "ylapsy",
  "FOOD-03-9": "1eof7a7",
  "FOOD-03-10": "1kjv6iy",
  "FOOD-04": "1ut5zcm",
  "FOOD-04-1": "175l7wz",
  "FOOD-04-2": "1rbovfj",
  "FOOD-04-3": "rvk72b",
  "FOOD-04-4": "1yazozh",
  "FOOD-04-5": "t75m12",
  "FOOD-04-6": "1y0jb0k",
  "FOOD-04-7": "4a7pn7",
  "FOOD-04-8": "5gpmdw",
  "FOOD-04-9": "20nwps",
  "FOOD-04-10": "yff17x",
  "FOOD-05": "10ecxwe",
  "FOOD-05-1": "1yiqktm",
  "FOOD-05-2": "iraobv",
  "FOOD-05-3": "xkrat2",
  "FOOD-05-4": "1ja24p0",
  "FOOD-05-5": "1toxr1d",
  "FOOD-05-6": "7v37cx",
  "FOOD-05-7": "cawd5f",
  "FOOD-05-8": "1dbj6uv",
  "FOOD-05-9": "1306jq",
  "FOOD-05-10": "oo3ak6",
  "SCI-01": "1h1iy1x",
  "SCI-01-1": "1qo0kfl",
  "SCI-01-2": "1p3d2e6",
  "SCI-01-3": "j55sm5",
  "SCI-01-4": "l853a9",
  "SCI-01-5": "134i5tb",
  "SCI-01-6": "kr8bz6",
  "SCI-01-7": "6z2zx1",
  "SCI-01-8": "1lfl52z",
  "SCI-01-9": "dnuewp",
  "SCI-01-10": "tjh466",
  "SCI-02": "5v8anc",
  "SCI-02-1": "1iq8gaq",
  "SCI-02-2": "1d2ri8z",
  "SCI-02-3": "1gmm6yn",
  "SCI-02-4": "3cvuoq",
  "SCI-02-5": "66agjr",
  "SCI-02-6": "1ut3fij",
  "SCI-02-7": "1riaeo9",
  "SCI-02-8": "urjq6u",
  "SCI-02-9": "umft8l",
  "SCI-02-10": "xl7ymn",
  "SCI-03": "158nhpp",
  "SCI-03-1": "hj0opl",
  "SCI-03-2": "1l2fyww",
  "SCI-03-3": "8bz6wv",
  "SCI-03-4": "l56sm4",
  "SCI-03-5": "n0508e",
  "SCI-03-6": "12n60xy",
  "SCI-03-7": "bslfdg",
  "SCI-03-8": "1s2sxig",
  "SCI-03-9": "1x3bao1",
  "SCI-03-10": "1lcfhp2",
  "SCI-04": "cipxbs",
  "SCI-04-1": "ffdwd3",
  "SCI-04-2": "9bn6ha",
  "SCI-04-3": "2epjey",
  "SCI-04-4": "qbkj04",
  "SCI-04-5": "1rquhfv",
  "SCI-04-6": "s6qp6s",
  "SCI-04-7": "1j3vval",
  "SCI-04-8": "1nuk3y",
  "SCI-04-9": "100l8rr",
  "SCI-04-10": "th69qm",
  "SCI-05": "17rcltt",
  "SCI-05-1": "xdzxwa",
  "SCI-05-2": "1isvgiz",
  "SCI-05-3": "14etuoy",
  "SCI-05-4": "1dahkb5",
  "SCI-05-5": "1s3f72r",
  "SCI-05-6": "ctzo8q",
  "SCI-05-7": "eb0sr0",
  "SCI-05-8": "192reh1",
  "SCI-05-9": "1c6flg9",
  "SCI-05-10": "metk1e",
};

const filterKey = () => profileKey(reviewer) + ".filters." + page;
function rememberFilter(field, value) {
  localStorage.setItem(
    filterKey(),
    JSON.stringify({ ...read(filterKey()), [field]: value }),
  );
}
function quizStatus(q) {
  const r = reviews[q.id];
  if (!r?.appeal) return "Not started";
  if ((r.stamp ?? baseline[q.id]) !== quizStamp(q)) return "Updated";
  return r.finished ? "Reviewed" : "In progress";
}
function evaluationFor(record, item) {
  const candidates = [
    record?.standalone?.[item.id],
    record?.answers?.find((a) => a.id === item.id),
  ];
  return candidates
    .filter((a) => a?.verdict)
    .sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)))[0];
}
function itemStatus(q, item) {
  const record = reviews[q.id],
    result = evaluationFor(record, item);
  if (result)
    return (result.stamp ?? baseline[item.id]) === itemStamp(item)
      ? "Reviewed"
      : "Updated";
  return record?.answers?.some((a) => a.id === item.id)
    ? "In progress"
    : "Not started";
}
function matches(status, filter) {
  if (!filter || filter === "All") return true;
  if (filter === "Unreviewed")
    return status === "Not started" || status === "In progress";
  return filter === status;
}
function statusPicker(statuses) {
  const selected = read(filterKey()).status || "All";
  return (
    `<label>My review status<select id=status onchange="rememberFilter('status',this.value);home(page)">` +
    ["All", "Unreviewed", "Not started", "In progress", "Updated", "Reviewed"]
      .map(
        (label) =>
          `<option value="${label}" ${selected === label ? "selected" : ""}>${label} (${statuses.filter((s) => matches(s, label)).length})</option>`,
      )
      .join("") +
    "</select></label>"
  );
}
function home(tabIndex = 0) {
  page = tabIndex;
  const prefs = read(filterKey());
  subject = prefs.topic || 0;
  if (page === 3) return analytics();
  const filtered = quizzes.filter(
    (q) => !subject || category(q) === subjects[subject],
  );
  const total = quizzes.filter((q) => quizStatus(q) === "Reviewed").length;
  const count = quizzes.flatMap((q) =>
    q.questions.filter((item) => itemStatus(q, item) === "Reviewed"),
  ).length;
  if (page === 0) return desk(filtered, prefs, total, count);
  const golden = page === 2;
  const rows = filtered
    .flatMap((q) =>
      q.questions.map((item, i) => ({
        q,
        item,
        i,
        status: itemStatus(q, item),
        result: evaluationFor(reviews[q.id], item),
      })),
    )
    .filter(
      (row) => !golden || (row.result?.gold && row.status === "Reviewed"),
    );
  show(`<h1>${golden ? "Golden bank" : "Question bank"}</h1>${filters()}
 ${
   golden
     ? "<p>Personal nominations pending joint review and fact checking.</p>" +
       filtered
         .filter((q) => quizStatus(q) === "Reviewed" && reviews[q.id].gold)
         .map((q) => "<h3>★ " + q.title + "</h3>")
         .join("")
     : statusPicker(rows.map((row) => row.status))
 }
 <input placeholder="Search questions" aria-label="Search questions" id=search><p id=count></p><div id=list></div>`);
  $("search").value = prefs.search || "";
  function list() {
    const query = $("search").value.toLowerCase();
    const results = rows.filter(
      ({ q, item, status }) =>
        (golden || matches(status, prefs.status)) &&
        [q.title, item.id, item.prompt, ...item.options]
          .join(" ")
          .toLowerCase()
          .includes(query),
    );
    $("count").textContent = results.length + " questions";
    $("list").innerHTML = results
      .map(
        ({ q, item, i, status, result }) => `<article>
   <small>${q.title} · ${item.id} · ${status}</small><h3>${item.prompt}</h3>
   ${item.options.length === 2 ? item.options.join(" or ") : ""}
   ${status === "Reviewed" ? "" : `<button class=go onclick="reviewOne(${quizzes.indexOf(q)},${i})">Review question →</button>`}
   <details><summary>Show answer & feedback</summary><p>${item.options.join(" · ")}</p><strong>${item.answer}</strong><p>${item.explanation}</p>
   ${result ? (status === "Updated" ? "Previous review · " : "") + escapeText(result.verdict) + " " + escapeText(result.notes) : ""}</details></article>`,
      )
      .join("");
  }
  $("search").oninput = () => {
    rememberFilter("search", $("search").value);
    list();
  };
  list();
}

function desk(filtered, prefs, total, count) {
  show(`<div class="heading"><h1>Quizzes</h1><span>${total}/${quizzes.length} complete &nbsp; · &nbsp; ${count} questions reviewed</span></div>
 ${filters()}
 <div class="tools"><input id="search" type="search" placeholder="Search quizzes" aria-label="Search quizzes">
 ${statusPicker(filtered.map(quizStatus))}
 <select id="order" aria-label="Sort quizzes"><option>Resume first</option><option>Title A–Z</option><option>Most reviewed</option></select></div>
 <div id="queue"></div>`);
  const priority = ["In progress", "Updated", "Not started", "Reviewed"];
  const rows = filtered
    .filter((q) => matches(quizStatus(q), prefs.status))
    .map((q) => ({
      q,
      status: quizStatus(q),
      done: q.questions.filter((i) => itemStatus(q, i) === "Reviewed").length,
    }));
  $("search").value = prefs.search || "";
  $("order").value = prefs.order || "Resume first";
  function draw() {
    const query = $("search").value.trim().toLowerCase();
    const sort = [
      (a, b) => priority.indexOf(a.status) - priority.indexOf(b.status),
      (a, b) => a.q.title.localeCompare(b.q.title),
      (a, b) => b.done - a.done,
    ][$("order").selectedIndex];
    const results = rows
      .filter(({ q }) =>
        [q.title, q.id, q.type, category(q), q.brief]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
      .sort(sort);
    $("queue").innerHTML =
      results
        .map(({ q, status, done }) => {
          const action = ["Resume", "Review update", "Start", "View"][
            priority.indexOf(status)
          ];
          return `<div class="quizRow">
 <div><h3>${q.title}</h3><small class="topic t${subjects.indexOf(category(q))}">${category(q)}</small> <small>${q.type}</small>
 <details><summary>${q.id} · About</summary>${q.brief}</details></div>
 <span class="state s${priority.indexOf(status)}">${status}</span>
 <div class="meter"><small>${done}/${q.questions.length} reviewed</small><progress aria-label="Questions reviewed" max="${q.questions.length}" value="${done}"></progress></div>
 <button class="${status === "In progress" ? "go" : ""}" aria-label="${action} ${escapeText(q.title)}" onclick="openQuiz(${quizzes.indexOf(q)})">${action} →</button></div>`;
        })
        .join("") || "<p>No matching quizzes. Try another topic or filter.</p>";
  }
  for (const id of ["search", "order"])
    $(id).oninput = () => {
      rememberFilter(id, $(id).value);
      draw();
    };
  draw();
}
