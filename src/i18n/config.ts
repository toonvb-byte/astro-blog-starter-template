/** Launch locales. Add a locale here + in ui.ts + ROUTES below to switch it on. */
export const LOCALES = ["en", "es", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Language names for the editions (only LOCALES are live and shown). */
export const ALL_LANGUAGES: { code: string; name: string }[] = [
	{ code: "en", name: "English" },
	{ code: "de", name: "Deutsch" },
	{ code: "fr", name: "Français" },
	{ code: "es", name: "Español" },
	{ code: "it", name: "Italiano" },
	{ code: "nl", name: "Nederlands" },
	{ code: "pl", name: "Polski" },
	{ code: "pt", name: "Português" },
];

export const OG_LOCALE: Record<Locale, string> = { en: "en_GB", es: "es_ES", de: "de_DE" };

/** Default "ship to" country per locale (overridable by the visitor later). */
export const DEFAULT_COUNTRY: Record<Locale, string> = { en: "UK", es: "ES", de: "DE" };

/** Localised URL segments for every non-article page. */
export const ROUTES = {
	prices: { en: "price-tracker", es: "comparador-precios", de: "preisvergleich" },
	compare: { en: "compare", es: "comparar", de: "vergleichen" },
	finder: { en: "finder", es: "buscador", de: "zielfinder" },
	supplements: { en: "supplements", es: "suplementos", de: "nahrungsergaenzung" },
	guides: { en: "guides", es: "guias", de: "ratgeber" },
	about: { en: "about", es: "sobre-nosotros", de: "ueber-uns" },
	glossary: { en: "glossary", es: "glosario", de: "glossar" },
	news: { en: "news", es: "noticias", de: "aktuelles" },
	privacy: { en: "legal/privacy", es: "legal/privacidad", de: "rechtliches/datenschutz" },
	cookies: { en: "legal/cookies", es: "legal/cookies", de: "rechtliches/cookies" },
	imprint: { en: "legal/imprint", es: "legal/aviso-legal", de: "rechtliches/impressum" },
	disclosure: { en: "legal/affiliate-disclosure", es: "legal/divulgacion-afiliados", de: "rechtliches/affiliate-hinweis" },
} as const satisfies Record<string, Record<Locale, string>>;
export type RouteKey = keyof typeof ROUTES;

/**
 * Rankings exist per market, not in every language: Spanish rankings for Amazon.es, German for Amazon.de, none in English.
 * URL: /{locale}/{RANKING_BASE}/{slug}/, index at /{locale}/{RANKING_BASE}/ (views/RankingsIndex.astro).
 * Kept out of ROUTES so no empty English index page is generated.
 */
export const RANKING_BASE: Partial<Record<Locale, string>> = { es: "mejores", de: "vergleich" };

/** /es/mejores/ · /de/vergleich/ — undefined for locales without rankings. */
export const rankingsIndexPath = (locale: Locale): string | undefined =>
	RANKING_BASE[locale] ? `/${locale}/${RANKING_BASE[locale]}/` : undefined;

/** hreflang alternates for the rankings index pages (only locales that have rankings). */
export const rankingsIndexAlternates = (): Partial<Record<Locale, string>> =>
	Object.fromEntries(LOCALES.flatMap((l) => (RANKING_BASE[l] ? [[l, `/${l}/${RANKING_BASE[l]}/`]] : [])));

/**
 * Brand pages exist per market like rankings (they list the brand's ranked products): /es/marcas/ · /de/marken/.
 * Kept out of ROUTES so no English index is generated.
 */
export const BRAND_BASE: Partial<Record<Locale, string>> = { es: "marcas", de: "marken" };

/** /es/marcas/ · /de/marken/ — undefined for locales without brand pages. */
export const brandsIndexPath = (locale: Locale): string | undefined =>
	BRAND_BASE[locale] ? `/${locale}/${BRAND_BASE[locale]}/` : undefined;

/** hreflang alternates for the brand index pages. */
export const brandsIndexAlternates = (): Partial<Record<Locale, string>> =>
	Object.fromEntries(LOCALES.flatMap((l) => (BRAND_BASE[l] ? [[l, `/${l}/${BRAND_BASE[l]}/`]] : [])));

/**
 * "Launch a supplement" section for people starting a brand (views/Launch.astro).
 * Kept out of ROUTES so no page is generated while its chapters are drafts.
 */
export const LAUNCH_BASE: Record<Locale, string> = { en: "launch-a-supplement", es: "lanzar-un-suplemento", de: "supplement-marke-gruenden" };

export const isLocale = (v: unknown): v is Locale => LOCALES.includes(v as Locale);

/** Absolute path to a page in a given locale, always with trailing slash. */
export function path(locale: Locale, key?: RouteKey, sub?: string): string {
	let p = `/${locale}/`;
	if (key) p += `${ROUTES[key][locale]}/`;
	if (sub) p += `${sub}/`;
	return p;
}

/** hreflang alternates for a fixed route in all launch locales. */
export function routeAlternates(key?: RouteKey): Partial<Record<Locale, string>> {
	return Object.fromEntries(LOCALES.map((l) => [l, path(l, key)]));
}
