import assert from "node:assert/strict";
import test from "node:test";

import siteWorker from "../worker/index.js";

test("the Kentucky dashboard is served as stored, not as a missing page", async () => {
  const stored = new Response("<title>Kentucky</title>", {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
  const response = await siteWorker.fetch(
    new Request("https://tamathe.com/kentucky/"),
    { ASSETS: { fetch: async () => stored } },
  );

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "<title>Kentucky</title>");
});
