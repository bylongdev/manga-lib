export async function GET() {
	const resp = await fetch(
		`${process.env.API_BASE_URL || "http://localhost:4000"}/api/manga/latest_updated`
	);

	return new Response(resp.body, {
		status: resp.status,
		headers: {
			"Content-Type": resp.headers.get("content-type") ?? "application/json",
		},
	});
}
