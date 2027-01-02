import { glob } from "astro/loaders";
import { defineCollection, type SchemaContext } from "astro:content";
import { z } from "astro/zod";
import { HUB_GROUPS } from "./lib/hub-groups";
import { NEWS_KINDS, NEWS_REGIONS } from "./lib/news-meta";

/**
 * Guides live in src/content/guides/{locale}/{url-slug}.mdx — edited via Keystatic (/keystatic).
 * Locale and URL slug come from the file path (see lib/guides.ts).
 * `translationKey` ties language versions of the same guide together (hreflang + "Also in").
 * Field definitions must stay in sync with keystatic.config.ts.
 */
const optionalDate = z.union([z.null(), z.coerce.date()]).optional();

/** Fails the build on impossible dates: an update before publication, or an update in the future. */
const checkDates = (d: { publishDate: Date; updatedDate?: Date | null }, ctx: z.RefinementCtx) => {
	if (!d.updatedDate) return;
	if (+d.updatedDate < +d.publishDate) ctx.addIssue({ code: "custom", path: ["updatedDate"], message: "updatedDate is before publishDate" });
	if (+d.updatedDate > Date.now() + 2 * 864e5) ctx.addIssue({ code: "custom", path: ["updatedDate"], message: "updatedDate is in the future" });
};
const optionalString = z.string().nullish();

/**
 * Hero image fields, shared by guides and hubs. Keystatic saves the upload as
 * src/assets/{guides|hubs}/{locale}/{slug}/heroImage.{ext} and writes the relative path here.
 * Alt text falls back to the page title in the templates, so a missing alt never breaks the build.
 */
const heroFields = (image: SchemaContext["image"]) => ({
	heroImage: image().nullish(),
	heroAlt: optionalString,
	heroCaption: optionalString,
	heroCredit: optionalString,
});

const guides = defineCollection({
	loader: glob({ base: "./src/content/guides", pattern: "**/*.{md,mdx}" }),
	schema: ({ image }) => z.object({
		...heroFields(image),
		title: z.string().max(60),
		description: z.string().max(155),
		dek: z.string(),
		category: z.string(),
		translationKey: z.string(),
		author: z.string(),
		authorBio: optionalString,
		reviewer: optionalString,
		publishDate: z.coerce.date(),
		updatedDate: optionalDate,
		readingMinutes: z.number().int().positive(),
		featured: z.boolean().default(false),
		draft: z.boolean().default(false),
		imageLabel: z.string().default("hero image"),
		tint: z.string().default("#E3F1EA"),
		takeaways: z.array(z.string()).default([]),
		faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
		sources: z.array(z.object({ title: z.string(), url: optionalString })).default([]),
	}).superRefine(checkDates),
});

/**
 * Supplement hubs (category pages) live in src/content/hubs/{locale}/{url-slug}.mdx — one per ingredient or goal.
 * URL: /{locale}/{supplements route}/{url-slug}/. `hubKey` ties the language versions together.
 * The page template (views/Hub.astro) adds the product table from scripts/seed/finder-data.json
 * and related guides; the MDX body holds the forms table and the evidence summary.
 * Field definitions must stay in sync with keystatic.config.ts.
 */
const hubs = defineCollection({
	loader: glob({ base: "./src/content/hubs", pattern: "**/*.{md,mdx}" }),
	schema: ({ image }) => z.object({
		...heroFields(image),
		title: z.string().max(60),
		description: z.string().max(155),
		dek: z.string(),
		hubKey: z.string(),
		kind: z.enum(["ingredient", "goal"]).default("ingredient"),
		group: z.enum(HUB_GROUPS).default("vitamins"),
		name: z.string(),
		order: z.number().int().default(100),
		author: z.string(),
		publishDate: z.coerce.date(),
		updatedDate: optionalDate,
		draft: z.boolean().default(false),
		takeaways: z.array(z.string()).default([]),
		facts: z.array(z.object({ label: z.string(), value: z.string(), note: optionalString })).default([]),
		checklist: z.array(z.string()).default([]),
		claims: z.array(z.string()).default([]),
		notClaims: z.array(z.string()).default([]),
		cautions: z.array(z.string()).default([]),
		finderIngredients: z.array(z.string()).default([]),
		finderShow: z.array(z.string()).default([]),
		finderGoal: optionalString,
		guides: z.array(z.string()).default([]),
		faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
		sources: z.array(z.object({ title: z.string(), url: optionalString })).default([]),
	}).superRefine(checkDates),
});

/**
 * Rankings (best-of lists) live in src/content/rankings/{locale}/{url-slug}.md — one per product form and market.
 * URL: /es/mejores/{slug}/ · /de/vergleich/{slug}/ (see RANKING_BASE in i18n/config.ts). Not editable in Keystatic yet.
 * Only label-verified products (claude/page-plan.md, rule 3). No Amazon prices, ratings or images.
 * The order comes from the weighted NutriMetrics score (lib/rankings.ts WEIGHTS), never from commission.
 */
const score = z.number().min(0).max(10);
const rankings = defineCollection({
	loader: glob({ base: "./src/content/rankings", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string().max(60),
		description: z.string().max(155),
		h1: z.string(),
		dek: z.string(),
		/** Short name for breadcrumbs and links, e.g. "Magnesio bisglicinato". */
		name: z.string(),
		/** Ties the market versions together (hreflang). */
		rankingKey: z.string(),
		/** The hub this ranking belongs to (breadcrumb + links both ways). */
		hubKey: z.string(),
		market: z.enum(["ES", "DE"]),
		author: z.string(),
		publishDate: z.coerce.date(),
		updatedDate: optionalDate,
		/** Date the labels were last verified. */
		checked: z.coerce.date(),
		draft: z.boolean().default(false),
		takeaways: z.array(z.string()).default([]),
		picks: z.array(z.object({ label: z.string(), product: z.string(), why: z.string() })).default([]),
		/** How each criterion is applied in this category (weights are global). */
		method: z.array(z.object({ criterion: z.enum(["dose", "form", "label", "additives", "practical"]), how: z.string() })),
		products: z
			.array(
				z.object({
					id: z.string(),
					/** offers.id in D1 — the shop button goes through /go/{offerId}. */
					offerId: z.number().int().positive(),
					asin: z.string(),
					brand: z.string(),
					name: z.string(),
					form: z.string(),
					daily: z.string(),
					dailyNote: z.string(),
					nrv: optionalString,
					limit: z.string(),
					limitLevel: z.enum(["ok", "above", "at", "low"]),
					pack: z.string(),
					additives: z.string(),
					extras: optionalString,
					scores: z.object({ dose: score, form: score, label: score, additives: score, practical: score }),
					summary: z.string(),
					verdict: z.string(),
					goodFor: z.string(),
					skipIf: z.string(),
					catch: optionalString,
					source: z.string().url(),
					sourceLabel: z.string(),
				}),
			)
			.min(6),
		excluded: z.array(z.object({ name: z.string(), reason: z.string() })).default([]),
		facts: z.array(z.object({ label: z.string(), value: z.string(), note: optionalString })).default([]),
		cautions: z.array(z.string()).default([]),
		/** Guides (translationKeys, same language) shown under "Go deeper" on the ranking. */
		guides: z.array(z.string()).default([]),
		/** Guides (translationKeys, same language) that show a box linking to this ranking near their top. */
		linkFrom: z.array(z.string()).default([]),
		faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
		sources: z.array(z.object({ title: z.string(), url: optionalString })).default([]),
	}).superRefine(checkDates),
});

/**
 * Brand pages live in src/content/brands/{locale}/{url-slug}.md — one per brand and market (ES or DE).
 * URL: /es/marcas/{slug}/ · /de/marken/{slug}/ (see BRAND_BASE in i18n/config.ts). Not editable in Keystatic yet.
 * Gate (claude/page-plan.md): at least 5 of the brand's products ranked in that market. The product table, scores
 * and positions come from the rankings (matched by `match` = the products' `brand` field), never typed by hand.
 * Company facts need a source each; no customer reviews or star ratings.
 */
const brands = defineCollection({
	loader: glob({ base: "./src/content/brands", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string().max(60),
		description: z.string().max(155),
		h1: z.string(),
		dek: z.string(),
		/** Display name, e.g. "HSN". */
		name: z.string(),
		/** The `brand` value of this brand's products in the rankings (exact match). */
		match: z.string(),
		/** Ties market versions of the same brand together (hreflang). */
		brandKey: z.string(),
		market: z.enum(["ES", "DE"]),
		/** The brand's own shop (plain link, not an affiliate link). */
		website: z.string().url(),
		author: z.string(),
		publishDate: z.coerce.date(),
		updatedDate: optionalDate,
		/** Date the company facts were last checked. */
		checked: z.coerce.date(),
		draft: z.boolean().default(false),
		takeaways: z.array(z.string()).default([]),
		/** Company facts, each with its source. */
		company: z.array(z.object({ label: z.string(), value: z.string(), source: z.string().url() })).min(3),
		strengths: z.array(z.string()).default([]),
		weaknesses: z.array(z.string()).default([]),
		/** Guides (translationKeys, same language) under "Go deeper". */
		guides: z.array(z.string()).default([]),
		/** Guides (translationKeys, same language) that show a box linking to this brand page. */
		linkFrom: z.array(z.string()).default([]),
		faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
		sources: z.array(z.object({ title: z.string(), url: optionalString })).default([]),
	}).superRefine(checkDates),
});

/**
 * News items live in src/content/news/{locale}/{url-slug}.mdx — edited via Keystatic ("News").
 * URL: /{locale}/{news route}/{url-slug}/ (/en/news/, /es/noticias/, /de/aktuelles/). `newsKey` ties language versions together.
 * `region` drives the country filter on the index; `place` overrides the badge text (e.g. "Netherlands").
 * `eventDate` = when the news happened (report, decision, publication); `publishDate` = when we published it.
 * Every item needs at least one source. Field definitions must stay in sync with keystatic.config.ts.
 */
const news = defineCollection({
	loader: glob({ base: "./src/content/news", pattern: "**/*.{md,mdx}" }),
	schema: ({ image }) => z.object({
		...heroFields(image),
		title: z.string().max(70),
		description: z.string().max(155),
		dek: z.string(),
		newsKey: z.string(),
		region: z.enum(NEWS_REGIONS),
		place: optionalString,
		kind: z.enum(NEWS_KINDS),
		eventDate: z.coerce.date(),
		author: z.string(),
		publishDate: z.coerce.date(),
		updatedDate: optionalDate,
		draft: z.boolean().default(false),
		/** Related pages in the same language: guide translationKeys, hub hubKeys, ranking rankingKeys. */
		guides: z.array(z.string()).default([]),
		hubs: z.array(z.string()).default([]),
		rankings: z.array(z.string()).default([]),
		sources: z.array(z.object({ title: z.string(), url: optionalString })).min(1),
	}).superRefine((d, ctx) => {
		checkDates(d, ctx);
		if (+d.eventDate > +d.publishDate + 864e5) ctx.addIssue({ code: "custom", path: ["eventDate"], message: "eventDate is after publishDate" });
	}),
});

/**
 * "Launch a supplement" section (for people starting a supplement brand) lives in src/content/launch/{locale}/{url-slug}.mdx.
 * URL: /en/launch-a-supplement/, /es/lanzar-un-suplemento/, /de/supplement-marke-gruenden/ (LAUNCH_BASE in i18n/config.ts).
 * The chapter with chapterKey "overview" is the section's start page; the others sit below it. `chapterKey` ties languages together.
 * Not editable in Keystatic. No links to service providers: sources are official bodies only.
 */
const launch = defineCollection({
	loader: glob({ base: "./src/content/launch", pattern: "**/*.mdx" }),
	schema: z.object({
		title: z.string().max(60),
		description: z.string().max(155),
		dek: z.string(),
		/** Short name for the chapter list and breadcrumbs. */
		name: z.string(),
		chapterKey: z.enum(["overview", "rules", "taxes", "abroad"]),
		order: z.number().int(),
		author: z.string(),
		authorBio: optionalString,
		publishDate: z.coerce.date(),
		updatedDate: optionalDate,
		/** Date the rules, rates and fees were last checked. Shown on the page. */
		checked: z.coerce.date(),
		readingMinutes: z.number().int().positive(),
		draft: z.boolean().default(false),
		takeaways: z.array(z.string()).default([]),
		faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
		sources: z.array(z.object({ title: z.string(), url: optionalString })).min(1),
	}).superRefine(checkDates),
});

export const collections = { guides, hubs, rankings, brands, news, launch };
