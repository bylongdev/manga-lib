"use server";

import { getLatestManga } from "./mangadex";

export async function getLatest() {
	return getLatestManga(10);
}
