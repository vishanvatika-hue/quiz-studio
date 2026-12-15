import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const sql = readFileSync("supabase/pair.sql", "utf8");
try {
  await db.exec("create role anon; create role authenticated");
  const code = (await db.exec(sql)).at(-1).rows[0].pairing_code;
  await db.exec("set role anon");
  const call = async (...args) =>
    (
      await db.query(
        "select public.sync_quiz_reviews(" +
          args.map((_, i) => "$" + (i + 1)).join(",") +
          ") as result",
        args,
      )
    ).rows[0].result;
  await assert.rejects(call("bad"), /rejected/);
  await assert.rejects(db.query("select * from quiz_pair.reviews"));
  const add = (who, rev, n) =>
    call(code, who, "FOOD-01", rev, JSON.stringify({ answers: [], appeal: n }));
  const rev = await add("Vishan", null, 1);
  await add("Vatika", null, 4);
  await add("Vishan", rev, 2);
  await assert.rejects(add("Vishan", rev, 3), /conflict/);
  assert.equal((await call(code)).length, 2);
  await db.exec("reset role");
  const next = (await db.exec(sql)).at(-1).rows[0].pairing_code;
  await assert.rejects(call(code), /rejected/);
  assert.equal((await call(next)).length, 2);
  console.log(
    "Pairing, isolation from direct access, conflicts and rotation passed",
  );
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await db.close();
}
