"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "./ui/card";
import Image from "next/image";

type Tags = {
	attributes: {
		name: Record<string, string>;
	};
};

type MetaData = {
	id: string;
	attributes: {
		title: Record<string, string>;
		altTitles: Array<Record<string, string>>;
		description: Record<string, string>;
		tags: Array<Tags>;
	};
	relationships: Array<{
		type: string;
		attributes: {
			name?: string;
		};
	}>;
};

function LatestUpdated() {
	const [latest, setLatest] = useState<MetaData[]>([]);

	useEffect(() => {
		const fetch_latest = async () => {
			const res = await fetch(`http://localhost:4000/api/manga/latest_updated`);
			// const res = await fetch(`/api/latest`);
			if (!res.ok) return;

			const data = await res.json();
			console.log();
			setLatest(data);
		};

		fetch_latest();
	}, []);

	return (
		<div className="w-full p-6">
			<h2>Latest Updated</h2>
			<div className="grid w-full grid-cols-2 gap-4 auto-rows-fr">
				{latest.slice(0, 10).map((manga, index) => (
					<div key={index}>
						<Card className="h-full">
							<CardContent className="flex gap-4">
								<Image
									src={`/api/cover?id=${manga.id}`}
									alt="cover"
									height={250}
									width={250}
									className="object-cover w-40 h-50"
									preload={true}
								/>

								<div className="flex flex-col justify-between">
									<div>
										<h3 className="text-xl font-bold tracking-wide line-clamp-2">
											{Object.values(manga.attributes.title)}
										</h3>
										<h4 className="italic font-semibold tracking-wide line-clamp-1">
											{manga.attributes.altTitles.find((t) => t.en)?.en ||
												manga.attributes.altTitles.find((t) => t.vi)?.vi}
										</h4>
									</div>
									<div className="h-30">
										<div>c1</div>
										<div>c2</div>
										<div>c3</div>
										<div>c4</div>
										<div>c5</div>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>
				))}
			</div>
		</div>
	);
}

export default LatestUpdated;
