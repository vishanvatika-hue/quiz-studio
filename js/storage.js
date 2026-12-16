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
  $("view").innerHTML = `<section class="picker">
    <h1>Who’s reviewing?</h1>
    <p>Choose your profile to pick up where you left off.</p>
    ${legacy ? "<label><input id=claim type=checkbox> Assign previous unnamed reviews to the person I select</label>" : ""}
    <div class="profiles">${people.map((name) => `<button class="go" onclick="startProfile('${name}')">${name} →</button>`).join("")}</div>
    <details id="pairSettings" ${code ? "" : "open"}>
      <summary>${code ? "Browser paired · Manage sync" : "Pair this browser or continue locally"}</summary>
      <p>On a trusted device, enter the code before choosing a profile to share its existing reviews.</p>
    </details>
  </section>`;
  $("pairSettings").append(...$("syncStatus").childNodes);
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
