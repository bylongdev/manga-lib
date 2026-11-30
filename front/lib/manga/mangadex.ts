const API_ORIGIN = "https://api.mangadex.org";

export class MangaDexError extends Error {
	constructor(public readonly status: number) {
		super(`MangaDex returned HTTP ${status}`);
	}
}

type Chapter = {
	id: string;
	attributes: {
		chapter: string | null;
		volume: string | null;
		updatedAt: string;
		translatedLanguage: string;
	};
};

type Manga = {
	id: string;
	attributes: {
		latestUploadedChapter: string | null;
		[key: string]: unknown;
	};
	[key: string]: unknown;
};

type Collection<T> = { data: T[]; total: number };

async function request<T>(path: string, params: URLSearchParams) {
	const url = new URL(path, API_ORIGIN);
	url.search = params.toString();
	const response = await fetch(url, {
		signal: AbortSignal.timeout(10000),
		next: { revalidate: 300 },
	});
	if (!response.ok) throw new MangaDexError(response.status);
	return (await response.json()) as T;
}

function withChapters(manga: Manga, chapters: Chapter[]) {
	const grouped = new Map<string, {
		id: string;
		chapter: string;
		data: Chapter;
		others: Chapter[];
	}>();
	for (const chapter of chapters) {
		const key = chapter.attributes.chapter === null
			? chapter.id
			: `${chapter.attributes.volume}:${chapter.attributes.chapter}`;
		const existing = grouped.get(key);
		if (existing) existing.others.push(chapter);
		else grouped.set(key, {
			id: chapter.id,
			chapter: chapter.attributes.chapter ?? "Oneshot",
			data: chapter,
			others: [],
		});
	}
	return {
		...manga,
		attributes: {
			...manga.attributes,
			chapters: [...grouped.values()],
		},
	};
}

export async function getLatestManga(limit = 40, offset = 0) {
	const params = new URLSearchParams({
		limit: String(limit),
		offset: String(offset),
		"order[latestUploadedChapter]": "desc",
		"hasAvailableChapters": "1",
	});
	for (const language of ["en", "vi"])
		params.append("availableTranslatedLanguage[]", language);
	for (const rating of ["safe", "suggestive"])
		params.append("contentRating[]", rating);
	for (const relation of ["cover_art", "author", "artist"])
		params.append("includes[]", relation);
	for (const tag of [
		"5920b825-4181-4a17-beeb-9918b0ff7a30",
		"65761a2a-415e-47f3-bef2-a9dababba7a6",
		"2bd2e8d0-f146-434a-9b51-fc9ff2c5fe6a",
	])
		params.append("excludedTags[]", tag);

	const { data } = await request<Collection<Manga>>("/manga", params);
	if (!Array.isArray(data)) throw new Error("Invalid MangaDex manga response");
	const ids = [...new Set(data.map((manga) => manga.attributes.latestUploadedChapter)
		.filter((id): id is string => Boolean(id)))];
	const chaptersById = new Map<string, Chapter>();
	if (ids.length > 0) {
		const chapterParams = new URLSearchParams({ limit: "100" });
		for (const id of ids) chapterParams.append("ids[]", id);
		const chapters = await request<Collection<Chapter>>("/chapter", chapterParams);
		if (!Array.isArray(chapters.data)) throw new Error("Invalid MangaDex chapter response");
		for (const chapter of chapters.data) chaptersById.set(chapter.id, chapter);
	}
	return data.map((manga) => {
		const chapter = chaptersById.get(manga.attributes.latestUploadedChapter ?? "");
		return withChapters(manga, chapter ? [chapter] : []);
	});
}

async function getChapters(id: string) {
	const chapters: Chapter[] = [];
	let offset = 0;
	while (offset < 10000) {
		const params = new URLSearchParams({
			limit: "500",
			offset: String(offset),
			"translatedLanguage[]": "en",
			"order[chapter]": "desc",
			"order[volume]": "desc",
		});
		const page = await request<Collection<Chapter>>(`/manga/${id}/feed`, params);
		if (!Array.isArray(page.data)) throw new Error("Invalid MangaDex chapter feed");
		chapters.push(...page.data);
		offset += page.data.length;
		if (page.data.length < 500 || offset >= page.total) break;
	}
	return chapters;
}

export async function getManga(id: string) {
	const params = new URLSearchParams();
	for (const relation of ["cover_art", "author", "artist"])
		params.append("includes[]", relation);
	const { data } = await request<{ data: Manga }>(`/manga/${encodeURIComponent(id)}`, params);
	if (!data?.id || !data.attributes) throw new Error("Invalid MangaDex manga response");
	return withChapters(data, await getChapters(encodeURIComponent(id)));
}
