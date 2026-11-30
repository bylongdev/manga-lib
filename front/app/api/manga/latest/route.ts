import { NextResponse } from "next/server";

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const limit = searchParams.get("limit") ?? "40";
	const offset = searchParams.get("offset") ?? "0";

	try {
		const url = new URL(
			"/api/manga/latest_updated",
			process.env.API_BASE_URL || "https://manga.code-coffee.com"
		);
		url.searchParams.set("limit", limit);
		url.searchParams.set("offset", offset);
		const res = await fetch(url, { signal: AbortSignal.timeout(10000) });

		if (!res.ok) {
			return NextResponse.json(
				{ error: "Failed to fetch manga" },
				{ status: res.status }
			);
		}
		const data = await res.json();

		return NextResponse.json(data, {
			status: 200,
			headers: {
				"Cache-Control": "public, max-age=300",
			},
		});
	} catch (error) {
		console.error("Failed to fetch manga list:", error);
		return NextResponse.json(
			{ error: "Manga service is temporarily unavailable." },
			{ status: 503 }
		);
	}
}
