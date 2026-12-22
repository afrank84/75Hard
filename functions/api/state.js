import { valid } from "../../model.js";
export async function onRequest({ request, env }) {
  const reply = (status, data = {}) =>
    Response.json(data, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (!env.DB) return reply(503);
  const token = request.headers
    .get("Authorization")
    ?.match(/^Bearer ([a-f0-9]{32})$/)?.[1];
  if (!token) return reply(401);
  const household = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)),
    ),
  ).join("-");
  if (request.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT player, revision, document FROM tracker WHERE household=?",
    )
      .bind(household)
      .all();
    const players = [null, null];
    for (const row of rows.results)
      players[row.player] = {
        revision: row.revision,
        data: JSON.parse(row.document),
      };
    return reply(200, { players });
  }
  if (request.method !== "PUT") return reply(405);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 4096) return reply(413);
  const body = await request.json().catch(() => null);
  if (
    !valid(body?.data) ||
    ![0, 1].includes(body.player) ||
    !Number.isSafeInteger(body.revision) ||
    body.revision < 0
  )
    return reply(400);
  const { start, days, name } = body.data;
  if (typeof name !== "string" || !name.trim() || name.length > 24)
    return reply(400);
  const doc = JSON.stringify({ start, days, name });
  const result =
    body.revision === 0
      ? await env.DB.prepare("INSERT OR IGNORE INTO tracker VALUES(?,?,1,?)")
          .bind(household, body.player, doc)
          .run()
      : await env.DB.prepare(
          "UPDATE tracker SET document=?,revision=revision+1 WHERE household=? AND player=? AND revision=?",
        )
          .bind(doc, household, body.player, body.revision)
          .run();
  return result.meta.changes
    ? reply(200, { revision: body.revision + 1 })
    : reply(409);
}
