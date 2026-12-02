import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("renders hardware resources, bay map, and multi-pool controls", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /Hardware resources/);
  assert.match(html, /Server NVMe bays/);
  assert.match(html, /Server HDD bays/);
  assert.match(html, /Physical bay map/);
  assert.match(html, /Pools &amp; drive assignments/);
  assert.match(html, /Capacity summary/);
  assert.match(html, /Add hardware resource/);
  assert.match(html, /Add pool/);
});

test("keeps converter input editable and uses compact named pools with bay squares", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /setConvertValue\]=useState\("1"\)/);
  assert.match(page, /setConvertValue\(e\.target\.value\)/);
  assert.doesNotMatch(page, /purpose:/i);
  assert.doesNotMatch(page, />Purpose</);
  assert.match(page, /className="pool-config-row"/);
  assert.match(page, /className="bay-grid"/);
  assert.match(page, /unpopulated/);
  assert.match(page, /raidz1/);
  assert.match(page, /raidz2/);
});

test("provides local configuration and proposal-ready exports", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/exports.css", import.meta.url), "utf8"),
  ]);
  assert.match(page, /Save JSON/);
  assert.match(page, /Load JSON/);
  assert.match(page, /Print \/ Save PDF/);
  assert.match(page, /storage-lab-capacity/);
  assert.match(page, /run\("svg"\)/);
  assert.match(page, /run\("png"\)/);
  assert.match(page, /document\.body\.appendChild\(a\)/);
  assert.match(page, /canvas\.toBlob/);
  assert.doesNotMatch(page, /foreignObject/);
  assert.match(page, /fill:"#ffffff"/);
  assert.match(page, /printColor\(getComputedStyle\(bay\)\.backgroundColor/);
  assert.match(css, /@media print/);
  assert.match(css, /break-inside:avoid/);
});
