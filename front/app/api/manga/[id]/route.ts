import { NextRequest, NextResponse } from "next/server";
import { getManga, MangaDexError } from "@/lib/manga/mangadex";

export async function GET(
	_req: NextRequest,
	context: { params: Promise<{ id: string }> }
) {
	const { id } = await context.params;

	if (!id) {
		return NextResponse.json({ error: "Missing id" }, { status: 400 });
	}

	try {
		return NextResponse.json(await getManga(id));
	} catch (error) {
		console.error("Failed to fetch manga details:", error);
		return NextResponse.json(
			{ error: "Manga service is temporarily unavailable." },
			{ status: error instanceof MangaDexError ? error.status : 503 }
		);
	}
}
