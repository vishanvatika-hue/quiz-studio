// Keep this storage key stable across releases. No reviews leave the browser.
const $ = (id) => document.getElementById(id),
  key = "studio.geo.v1",
  reviews = JSON.parse(localStorage.getItem(key) || "{}");

const escapeText = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(reviews));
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
  el.download = "geography-reviews.json";
  el.click();
}
