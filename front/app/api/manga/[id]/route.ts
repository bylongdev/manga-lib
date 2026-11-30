import { NextRequest, NextResponse } from "next/server";

export async function GET(
	_req: NextRequest,
	context: { params: Promise<{ id: string }> }
) {
	const { id } = await context.params;

	if (!id) {
		return NextResponse.json({ error: "Missing id" }, { status: 400 });
	}

	try {
		const res = await fetch(
			new URL(
				`/api/manga/${encodeURIComponent(id)}`,
				process.env.API_BASE_URL || "https://manga.code-coffee.com"
			),
			{ signal: AbortSignal.timeout(10000) }
		);

		if (!res.ok) {
			return NextResponse.json(
				{ error: "Failed to fetch manga!" },
				{ status: res.status }
			);
		}

		return NextResponse.json(await res.json());
	} catch (error) {
		console.error("Failed to fetch manga details:", error);
		return NextResponse.json(
			{ error: "Manga service is temporarily unavailable." },
			{ status: 503 }
		);
	}
}
