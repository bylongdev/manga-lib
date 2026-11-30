"use client";

import { useEffect, useRef, useState } from "react";
import UpdatedCard from "../updatedCard";
import { useInView } from "motion/react";
import { Spinner } from "@/components/ui/spinner";
import MangaLoadState from "../mangaLoadState";

type ChapterData = {
	attributes: {
		updatedAt: string;
		translatedLanguage: string;
	};
};

type MangaSchema = {
	id: string;
	attributes: {
		title: string;
		altTitles: string[];
		latestUploadedChapter: string;
		chapters: {
			chapter: string;
			id: string;
			data: ChapterData;
			others: ChapterData[];
		}[];
	};
	relationships: [
		{
			type: string;
			attributes: {
				fileName: string;
			};
		}
	];
};

function LatestUpdatedSection() {
	const [manga, setManga] = useState<Array<MangaSchema>>([]);
	const [isLoading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [retry, setRetry] = useState(0);
	const [hasMore, setHasMore] = useState(true);
	const [offset, setOffset] = useState(0);
	const limit = useRef(20);

	const ref = useRef<HTMLDivElement | null>(null);
	const isInView = useInView(ref, { margin: "0px 0px 50px 0px" });

	const [isToggle, setToggle] = useState<string>();

	const infoToggle = (id: string) => {
		// const state = !isToggle;
		setToggle(id);
	};

	const loadMore = () => {
		setLoading(true);
		setOffset((prev) => prev + limit.current);
	};

	const retryFetch = () => {
		setError(false);
		setLoading(true);
		setRetry((value) => value + 1);
	};

	// Fetch manga
	useEffect(() => {
		const controller = new AbortController();
		const fetchManga = async () => {
			try {
				const res = await fetch(
					`/api/manga/latest?limit=${limit.current}&offset=${offset}`,
					{ signal: controller.signal }
				);
				if (!res.ok) throw new Error("Failed to fetch manga");
				const data = await res.json();
				if (!Array.isArray(data)) throw new Error("Invalid manga response");
				if (controller.signal.aborted) return;
				setManga((prev) => {
					const seen = new Set(prev.map((m) => m.id));
					const filtered = data.filter((m: MangaSchema) => !seen.has(m.id));
					return [...prev, ...filtered];
				});
				setHasMore(data.length >= limit.current);
			} catch {
				if (!controller.signal.aborted) setError(true);
			} finally {
				if (!controller.signal.aborted) setLoading(false);
			}
		};

		fetchManga();
		return () => controller.abort();
	}, [offset, retry]);

	// Auto load more when reach the end
	useEffect(() => {
		if (isLoading) return;
		if (error || !hasMore) return;
		if (!isInView) return;

		loadMore();
	}, [isInView, isLoading, error, hasMore]);

	return (
		<div className="flex flex-col w-full gap-2 p-2 bg-accent">
			{/* Loading handle */}
			{manga.length === 0 ? (
				<MangaLoadState
					isLoading={isLoading}
					error={error}
					onRetry={retryFetch}
				/>
			) : (
				<>
					{/* Title */}
					<h2 className="font-semibold md:text-lg lg:text-3xl">
						Recent Updates
					</h2>

					<div className="grid grid-cols-4 row-auto gap-2 md:grid-cols-5">
						{/* Display items from manga list */}
						{manga.map((item: MangaSchema) => (
							<div key={item.id}>
								{/* Manga Card */}
								<UpdatedCard
									isToggle={isToggle}
									infoToggle={infoToggle}
									data={{
										id: item.id,
										title: Object.values(item.attributes.title)[0],
										altTitle: Object.values(
											item.attributes.altTitles
												.sort((a, b) => {
													const x = Object.keys(a)[0];
													const y = Object.keys(b)[0];
													return y.localeCompare(x);
												})
												.find((item) =>
													["en", "ja-ro", "ja"].includes(Object.keys(item)[0])
												) || ""
										)[0],
										coverId: item.relationships.find(
											(entry) => entry.type == "cover_art"
										)?.attributes.fileName,
										publishedAt: item.attributes.latestUploadedChapter,
										chapters: item.attributes.chapters.filter((chapter) => {
											if (
												["en"].includes(
													chapter.data.attributes.translatedLanguage
												)
											)
												return chapter;

											return chapter.others.find((entry) =>
												["en"].includes(entry.attributes.translatedLanguage)
											);
										}),
									}}
								/>
							</div>
						))}
					</div>

					{error ? (
						<MangaLoadState
							isLoading={false}
							error={true}
							onRetry={retryFetch}
						/>
					) : isLoading ? (
						<div className="flex w-full justify-center py-10">
							<Spinner className="size-10" />
						</div>
					) : null}
					{/* <div className="flex justify-center">
						<Button
							className="px-1.5 text-[9px] tracking-wider uppercase h-fit py-0.5 rounded-xs"
							onClick={(e) => {
								e.preventDefault();
								loadMore();
							}}
							variant={"destructive"}
						>
							More
						</Button>
					</div> */}
				</>
			)}
			<div ref={ref} />
		</div>
	);
}

export default LatestUpdatedSection;
