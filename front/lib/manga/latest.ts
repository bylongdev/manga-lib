"use server";

export async function getLatest() {
	const res = await fetch(
		new URL(
			"/api/manga/latest_updated?limit=10",
			process.env.API_BASE_URL || "https://manga.code-coffee.com"
		),
		{
			method: "GET",
			signal: AbortSignal.timeout(10000),
			next: { revalidate: 300 },
		}
	);

	if (!res.ok) throw new Error("Failed to fetch ...");

	const data = await res.json();

	return data;
}
