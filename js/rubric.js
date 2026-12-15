// Each row holds the saved field name, reviewer label and optional choices.
// Ratings default to 1–5. Renaming a saved field affects existing exports.
const levels = ["1", "2", "3", "4", "5"],
  yn = ["Yes", "No"];

const titleFields = [["appeal", "Title appeal"]];
const roundFields = [
  ["enjoyment", "Enjoyment"],
  ["fit", "Delivered on title"],
  ["variety", "Variety"],
  ["pacing", "Pacing"],
  ["challenge", "Difficulty balance"],
  ["learning", "Learning"],
  ["cohesion", "Cohesion"],
  ["share", "Would you share?", yn],
  ["again", "Play another?", yn],
  ["verdict", "Publish?", ["Exceptional", "Approve", "Improve", "Reject"]],
];
const questionFields = [
  ["enjoyment", "Enjoyment"],
  ["difficulty", "Difficulty"],
  ["fit", "Quiz fit"],
  [
    "reaction",
    "Reaction",
    ["Rewarded", "Surprised", "Learned something", "Indifferent", "Frustrated"],
  ],
  ["accuracy", "Accuracy", ["Unverified", "Verified", "Incorrect", "Unsure"]],
  ["ambiguous", "Ambiguous?", [...yn, "Unsure"]],
  ...["Wording", "Distractors", "Explanation"].map((v) => [
    v,
    v,
    ["Poor", "Acceptable", "Excellent"],
  ]),
  [
    "verdict",
    "Decision",
    [
      "Exceptional",
      "Approve",
      "Improve",
      "Reject from quiz",
      "Reject from bank",
    ],
  ],
];
const answerFields = (selectedChoice) => [
  [
    "method",
    selectedChoice,
    ["Knew it", "Deduced", "Educated guess", "Random guess"],
  ],
];
