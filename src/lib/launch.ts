import { getCollection, type CollectionEntry } from "astro:content";
import { LAUNCH_BASE, LOCALES, isLocale, type Locale } from "../i18n/config";

/** Chapters of the "Launch a supplement" section (src/content/launch/{locale}/{slug}.mdx). */
export type Chapter = CollectionEntry<"launch">;

export function chapterLocale(c: Chapter): Locale {
	const l = c.id.split("/")[0];
	if (!isLocale(l)) throw new Error(`Launch chapter "${c.id}" is not inside a locale folder (en/, es/, de/)`);
	return l;
}

/** Path below /{locale}/: the overview is the section's start page, the other chapters sit below it. */
export function chapterPath(c: Chapter): string {
	const base = LAUNCH_BASE[chapterLocale(c)];
	return c.data.chapterKey === "overview" ? base : `${base}/${c.id.split("/").slice(1).join("/")}`;
}
export const chapterUrl = (c: Chapter) => `/${chapterLocale(c)}/${chapterPath(c)}/`;

const visible = (c: Chapter) => import.meta.env.DEV || !c.data.draft;

/** Visible chapters, in reading order. */
export async function getChapters(locale?: Locale): Promise<Chapter[]> {
	const all = await getCollection("launch", visible);
	return all.filter((c) => !locale || chapterLocale(c) === locale).sort((a, b) => a.data.order - b.data.order);
}

/** hreflang map: only translations that are visible. */
export async function chapterAlternates(c: Chapter): Promise<Partial<Record<Locale, string>>> {
	const all = await getChapters();
	return Object.fromEntries(
		LOCALES.flatMap((l) => {
			const m = all.find((x) => x.data.chapterKey === c.data.chapterKey && chapterLocale(x) === l);
			return m ? [[l, chapterUrl(m)]] : [];
		}),
	);
}
