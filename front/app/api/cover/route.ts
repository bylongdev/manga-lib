export async function GET(req: Request) {
	const id = new URL(req.url).searchParams.get("id");
	const resp = await fetch(
		`${process.env.API_BASE_URL || "http://localhost:4000"}/api/manga/cover?id=${encodeURIComponent(id ?? "")}`
	);
	return new Response(resp.body, {
		status: resp.status,
		headers: {
			"Content-Type": resp.headers.get("content-type") ?? "image/jpeg",
		},
	});
}
