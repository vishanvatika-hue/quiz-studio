const $ = (id) => document.getElementById(id);
const people = ["Vishan", "Vatika"];
const legacyKey = "studio.geo.v1";
const profileKey = (name) => "studio.review.v2." + name;
const read = (key) => JSON.parse(localStorage.getItem(key) || "{}");
let reviewer, reviews, key;

function chooseReviewer() {
  pairingPanel();
  const legacy =
    Object.keys(read(legacyKey)).length &&
    !localStorage.getItem("studio.legacyOwner");
  $("view").innerHTML = `<section><small>QUIZ STUDIO / REVIEW DESK</small>
 <h1>Who’s reviewing?</h1><p>Choose your name to resume your own quizzes.</p>
 <div class=row>${people.map((name) => `<button class=go onclick="startProfile('${name}')">${name} →</button>`).join("")}</div>
 <p>Use a trusted browser. Pairing shares existing local reviews for the selected person.</p>
 ${legacy ? "<label><input id=claim type=checkbox> Assign previous unnamed reviews to the person I select</label>" : ""}</section>`;
}
async function startProfile(name) {
  code = $("pair").value.trim() || code;
  reviewer = name;
  key = profileKey(name);
  reviews = read(key);
  if ($("claim")?.checked) {
    const previous = read(legacyKey);
    if (Object.keys(previous).some((id) => reviews[id]))
      return alert(
        "This profile already has overlapping reviews. No changes made. Untick the box to continue.",
      );
    reviews = { ...previous, ...reviews };
    localStorage.setItem(key, JSON.stringify(reviews));
    localStorage.setItem("studio.legacyOwner", name);
  }
  $("profile").hidden = $("export").hidden = false;
  $("profile").textContent = name + " · Switch";
  $("view").innerHTML = "<p>Opening your reviews…</p>";
  try {
    await connectProfile();
  } catch (error) {
    pauseSync(error);
  }
  home();
}

const escapeText = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(reviews));
    queueSave(currentQuiz.id);
  } catch {
    $("foot").textContent =
      "Storage unavailable. Export reviews before leaving.";
  }
}
function download() {
  let el = document.createElement("a");
  el.href = URL.createObjectURL(
    new Blob([JSON.stringify(reviews, null, 2)], { type: "application/json" }),
  );
  el.download =
    reviewer + "-reviews-" + new Date().toISOString().slice(0, 10) + ".json";
  el.click();
}
