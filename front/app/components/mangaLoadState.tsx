"use client";

import { Button } from "@/components/ui/button";

export default function MangaLoadState({
	isLoading,
	error,
	onRetry,
}: {
	isLoading: boolean;
	error: boolean;
	onRetry: () => void;
}) {
	return (
		<div
			className="flex min-h-48 w-full flex-col items-center justify-center gap-3 p-4 text-center"
			role={error ? "alert" : "status"}
		>
			<p>
				{isLoading
					? "Loading manga…"
					: error
					? "Couldn't load manga. Please try again."
					: "No manga available yet."}
			</p>
			{error && (
				<Button variant="outline" onClick={onRetry}>
					Try again
				</Button>
			)}
		</div>
	);
}
