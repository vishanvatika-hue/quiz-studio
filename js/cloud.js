const revisions = new Map();
// Public frontend configuration. Only the shared pairing code grants data access.
const endpoint =
  "https://airpxkdujnyabhsmdidv.supabase.co/rest/v1/rpc/sync_quiz_reviews";
const publicKey = "sb_publishable_3Df8tfMgBrjqW0kkjw5AnA_fW-0h6sy";
const pairingKey = "studio.pair.v1";
let code = localStorage.getItem(pairingKey);
let cloudReady = false,
  peerReviews = {},
  writes = Promise.resolve(),
  pending = 0;
function statusLine(message) {
  const local = message.startsWith("Local only");
  const saved = message.startsWith("Saved") || message.startsWith("Shared");
  $("syncStatus").textContent = local ? message : "";
  $("syncBadge").textContent = local ? "" : saved ? "● Synced" : message;
  $("syncBadge").title = message;
}
const stampKey = (id) => key + ".sync." + id;
async function rpc(params = {}) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { apikey: publicKey, "Content-Type": "application/json" },
    body: JSON.stringify({ code, ...params }),
    signal: AbortSignal.timeout(12000),
    keepalive: true,
  });
  if (!res.ok) {
    const error = await res.json();
    throw Error(
      error.code === "40001"
        ? "Another device changed this review. Reload to compare."
        : error.code === "42501"
          ? "Check your pairing code."
          : error.code === "PGRST202"
            ? "Run pair.sql in Supabase first."
            : "Could not save. Check the connection.",
    );
  }
  return res.json();
}
function pairingPanel() {
  $("syncStatus").innerHTML =
    '<label>Shared sync <input type=password autocomplete=off id=pair placeholder="Pairing code (optional)"></label><small id=hint></small>';
  $("hint").textContent = code
    ? "Paired browser. Leave blank to reuse the saved code."
    : "Leave blank for local only. Each code holder can access both profiles.";
  if (code)
    $("hint").insertAdjacentHTML(
      "afterend",
      ' <button onclick="localStorage.removeItem(pairingKey);location.reload()">Forget code</button>',
    );
}
function stamp(id, revision, payload) {
  localStorage.setItem(stampKey(id), JSON.stringify({ revision, payload }));
}
// Only compare review content, ignoring Postgres JSON key order.
function canonical(value) {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
async function connectProfile() {
  if (!code) {
    statusLine("Local only · Switch profile to pair this browser");
    return;
  }
  statusLine("Connecting…");
  const rows = await rpc();
  const own = rows.filter((row) => row.person === reviewer);
  for (const row of own) revisions.set(row.quiz, row.revision);
  localStorage.setItem(pairingKey, code);
  const next = { ...reviews };
  for (const row of rows) {
    if (!quizzes.some((q) => q.id === row.quiz)) continue;
    if (row.person !== reviewer) {
      peerReviews[row.quiz] = row.payload;
      continue;
    }
    const id = row.quiz,
      old = read(stampKey(id)),
      local = next[id];
    if (
      local &&
      canonical(local) !== canonical(row.payload) &&
      canonical(local) !== canonical(old.payload)
    ) {
      if (old.revision === row.revision) continue;
      // Preserve both copies. Never silently replace a different draft.
      localStorage.setItem(
        key + ".backup." + id + "." + Date.now(),
        JSON.stringify(local),
      );
      if (
        !confirm(
          id +
            " has two different copies. OK loads the shared copy and backs up this draft locally. Cancel keeps local mode without syncing.",
        )
      )
        throw Error("Review conflict. Sync paused.");
    }
    next[id] = row.payload;
  }
  for (const row of rows)
    if (row.person === reviewer && next[row.quiz] === row.payload)
      stamp(row.quiz, row.revision, row.payload);
  reviews = next;
  localStorage.setItem(key, JSON.stringify(reviews));
  cloudReady = true;
  statusLine("Shared reviews loaded · Reload for the latest from both devices");
  for (const id of Object.keys(reviews)) {
    if (!quizzes.some((q) => q.id === id)) continue;
    if (canonical(read(stampKey(id)).payload) !== canonical(reviews[id]))
      queueSave(id);
  }
}
function queueSave(id) {
  if (!cloudReady) return;
  pending++;
  statusLine("Saving…");
  const data = structuredClone(reviews[id]);
  writes = writes
    .then(async () => {
      if (!cloudReady) return;
      const previous = revisions.get(id) || null;
      const revision = await rpc({
        who: reviewer,
        round_id: id,
        previous,
        data,
      });
      stamp(id, revision, data);
      revisions.set(id, revision);
    })
    .catch(pauseSync)
    .finally(() => {
      if (!--pending && cloudReady)
        statusLine("Saved to Supabase · Reload to refresh shared results");
    });
}
function pauseSync(error) {
  cloudReady = false;
  statusLine("Local only · " + error.message + " Reload to retry.");
}
window.addEventListener("beforeunload", (event) => {
  if (pending) {
    event.preventDefault();
    event.returnValue = true;
  }
});
