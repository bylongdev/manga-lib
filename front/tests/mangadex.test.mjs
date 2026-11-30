import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import next from "next/server.js";

function load(file, fetchImpl, source) {
	const code = ts.transpileModule(
		readFileSync(new URL(file, import.meta.url), "utf8"),
		{ compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }
	).outputText;
	const exports = {};
	const require = (name) => name === "next/server" ? next : source;
	new Function("exports", "require", "fetch", "console", code)(
		exports, require, fetchImpl, { error() {} }
	);
	return exports;
}

const manga = (id = "manga", chapter = "latest") => ({
	id, attributes: { title: { en: "Test manga" }, latestUploadedChapter: chapter },
	relationships: [],
});
const chapter = (id, number = "1") => ({
	id, attributes: { chapter: number, volume: "1", translatedLanguage: "en", updatedAt: "2026-01-01" },
});
const sourceFile = "../lib/manga/mangadex.ts";

test("list keeps pagination and filters, batches chapter IDs and preserves manga metadata", async () => {
	const calls = [];
	const source = load(sourceFile, async (url, options) => {
		calls.push(new URL(url));
		assert.ok(options.signal instanceof AbortSignal);
		assert.equal(options.next.revalidate, 300);
		return Response.json(url.pathname === "/manga"
			? { data: [manga(), manga("other", null)], total: 2 }
			: { data: [chapter("latest")], total: 1 });
	});
	const data = await source.getLatestManga(20, 40);
	assert.equal(calls.length, 2);
	assert.equal(calls[0].origin, "https://api.mangadex.org");
	assert.equal(calls[0].searchParams.get("limit"), "20");
	assert.equal(calls[0].searchParams.get("offset"), "40");
	assert.deepEqual(calls[0].searchParams.getAll("contentRating[]"), ["safe", "suggestive"]);
	assert.ok(calls[0].searchParams.getAll("includes[]").includes("cover_art"));
	assert.deepEqual(calls[1].searchParams.getAll("ids[]"), ["latest"]);
	assert.equal(data[0].attributes.title.en, "Test manga");
	assert.equal(data[0].attributes.chapters[0].data.id, "latest");
	assert.deepEqual(data[1].attributes.chapters, []);
});

test("empty lists and missing chapter IDs avoid extra requests", async () => {
	for (const data of [[], [manga("no-chapters", null)]]) {
		let requests = 0;
		const source = load(sourceFile, async () => {
			requests++;
			return Response.json({ data, total: data.length });
		});
		assert.equal((await source.getLatestManga()).length, data.length);
		assert.equal(requests, 1);
	}
});

test("detail fetches all feed pages and groups alternate releases", async () => {
	const offsets = [];
	const source = load(sourceFile, async (url) => {
		if (!url.pathname.endsWith("/feed")) return Response.json({ data: manga() });
		assert.equal(url.searchParams.get("translatedLanguage[]"), "en");
		const offset = Number(url.searchParams.get("offset"));
		offsets.push(offset);
		const data = offset === 0
			? Array.from({ length: 500 }, (_, i) => chapter(`chapter-${i}`, String(i)))
			: [chapter("alternate", "499"), chapter("final", "500")];
		return Response.json({ data, total: 502 });
	});
	const detail = await source.getManga("manga");
	assert.deepEqual(offsets, [0, 500]);
	assert.equal(detail.attributes.chapters.length, 501);
	assert.equal(detail.attributes.chapters[499].others[0].id, "alternate");
});

test("empty chapter feeds terminate even if total is stale", async () => {
	let calls = 0;
	const source = load(sourceFile, async (url) => {
		calls++;
		return Response.json(url.pathname.endsWith("/feed")
			? { data: [], total: 1000 } : { data: manga() });
	});
	assert.deepEqual((await source.getManga("manga")).attributes.chapters, []);
	assert.equal(calls, 2);
});

test("route rejects invalid pagination and stops at the API result window", async () => {
	const source = { getLatestManga() { assert.fail("upstream must not be called"); } };
	const route = load("../app/api/manga/latest/route.ts", null, source);
	for (const query of ["limit=0", "limit=101", "limit=1.5", "limit=NaN", "offset=-1", "offset=10001"]) {
		assert.equal((await route.GET(new Request(`http://site.test/?${query}`))).status, 400);
	}
	assert.deepEqual(await (await route.GET(new Request("http://site.test/?offset=10000"))).json(), []);
});

test("routes preserve upstream statuses and turn network or invalid JSON failures into 503", async () => {
	for (const scenario of [404, 429, "network", "invalid-json"]) {
		const source = load(sourceFile, async () => {
			if (scenario === "network") throw new TypeError("fetch failed");
			if (scenario === "invalid-json") return new Response("invalid json");
			return Response.json({ errors: [] }, { status: scenario });
		});
		const latest = load("../app/api/manga/latest/route.ts", null, source);
		const detail = load("../app/api/manga/[id]/route.ts", null, source);
		const expected = typeof scenario === "number" ? scenario : 503;
		assert.equal((await latest.GET(new Request("http://site.test/"))).status, expected);
		assert.equal((await detail.GET(null, { params: Promise.resolve({ id: "manga" }) })).status, expected);
	}
});
