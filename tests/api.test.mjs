import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";
import { onRequest } from "../functions/api/state.js";
crypto.subtle.timingSafeEqual = timingSafeEqual;
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("schema.sql", "utf8"));
const env = {
  TRACKER_KEY: "a".repeat(32),
  DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        first: () => stmt.get(),
        bind: (...args) => ({
          all: () => ({ results: stmt.all(...args) }),
          run: () => ({ meta: stmt.run(...args) }),
        }),
      };
    },
  },
};
const call = (body, key = env.TRACKER_KEY) =>
  onRequest({
    env,
    request: new Request("https://example.org/api/state", {
      method: body ? "PUT" : "GET",
      headers: {
        "content-length": String(JSON.stringify(body || {}).length),
        Authorization: "Bearer " + key,
      },
      body: body ? JSON.stringify({ player: 0, ...body }) : undefined,
    }),
  });
test("Private storage validates progress and rejects stale writes", async () => {
  assert.equal((await call(undefined, "wrong")).status, 401);
  const data = { name: "Alex", start: "2026-01-01", days: Array(75).fill(0) };
  assert.equal(
    (await call({ data: { ...data, days: [64] }, revision: 0 })).status,
    400,
  );
  data.days[0] = 63;
  assert.equal((await call({ data, revision: 0 })).status, 200);
  assert.equal((await call({ data, revision: 0 })).status, 409);
  assert.deepEqual(await (await call()).json(), {
    players: [{ data, revision: 1 }, null],
  });
  assert.equal((await call({ player: 1, data, revision: 0 })).status, 200);
  assert.deepEqual(
    (await (await call(undefined, "b".repeat(32))).json()).players,
    [null, null],
  );
});
