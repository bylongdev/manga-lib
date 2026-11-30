import { NextResponse } from "next/server";
import { getLatestManga, MangaDexError } from "@/lib/manga/mangadex";

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const limit = Number(searchParams.get("limit") ?? "40");
	const offset = Number(searchParams.get("offset") ?? "0");
	if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
		!Number.isInteger(offset) || offset < 0 || offset > 10000) {
		return NextResponse.json({ error: "Invalid pagination" }, { status: 400 });
	}

	try {
		const data = offset >= 10000 ? [] : await getLatestManga(Math.min(limit, 10000 - offset), offset);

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
			{ status: error instanceof MangaDexError ? error.status : 503 }
		);
	}
}
