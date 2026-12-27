import patternsList from "./patterns.json";
import { fullPattern } from "./pattern.ts";

/**
 * Naive bot pattern.
 */
const naivePattern =
	/^[^a-z[]|-user|adbeat|agent|bot|crawl|get|http|lighthouse|partner|perl|php|preview|ptst|pyt|scan|script|search|spider|url|what/i;

let pattern: RegExp;
export function getPattern(): RegExp {
	if (pattern instanceof RegExp) {
		return pattern;
	}
	try {
		// Build this RegExp dynamically to avoid syntax errors in older engines.
		pattern = new RegExp(fullPattern, "i");
	} catch (error) {
		pattern = naivePattern;
	}
	return pattern;
}

const isNonEmptyString = (value: unknown): value is string =>
	typeof value === "string" && value !== "";

/**
 * A list of bot identifiers to be used in a regular expression against user agent strings.
 */
export const list: string[] = patternsList;

/**
 * Check if the given user agent includes a bot pattern.
 */
export function isBot(userAgent?: string | null): boolean {
	return isNonEmptyString(userAgent) && getPattern().test(userAgent);
}

/**
 * Check if the given user agent includes a bot pattern. Naive implementation (less accurate).
 */
export const isBotNaive: typeof isBot = (userAgent) =>
	isNonEmptyString(userAgent) && naivePattern.test(userAgent);

/**
 * Create a custom isBot function with a custom pattern.
 */
export const createIsBot: (customPattern: RegExp) => typeof isBot =
	(customPattern) => (userAgent) =>
		isNonEmptyString(userAgent) && customPattern.test(userAgent);

/**
 * Create a custom isBot function with a custom pattern.
 */
export const createIsBotFromList = (list: string[]): typeof isBot => {
	// An empty pattern would match every string, so drop empty entries:
	// a list built by splitting a config value, e.g. "bot,crawl,".split(","),
	// ends with one and would otherwise classify every visitor as a bot.
	const patterns = list.filter(Boolean);
	if (patterns.length === 0) {
		return () => false;
	}
	const pattern = new RegExp(patterns.join("|"), "i");
	return (userAgent) => isNonEmptyString(userAgent) && pattern.test(userAgent);
};

/**
 * Find the first part of the user agent that matches a bot pattern.
 */
export const findBotMatch = (
	userAgent: Parameters<typeof isBot>[0],
): string | null => userAgent?.match(getPattern())?.[0] ?? null;

/**
 * Compile a pattern, protecting against patterns the current engine
 * cannot compile (for example the lookbehind patterns on Safari < 16.4):
 * those compile to a pattern that never matches, mirroring the naive
 * fallback in getPattern, so the find* helpers degrade to the remaining
 * patterns instead of throwing a SyntaxError. Compiling on each call
 * keeps the compiled patterns out of the heap between calls.
 */
const compile = (pattern: string): RegExp => {
	try {
		return new RegExp(pattern, "i");
	} catch {
		return /(?!)/;
	}
};

/**
 * Find all parts of the user agent that match a bot pattern.
 */
export const findBotMatches = (
	userAgent: Parameters<typeof isBot>[0],
): string[] =>
	userAgent
		? list
				.map((pattern) => userAgent.match(compile(pattern))?.[0])
				.filter(isNonEmptyString)
		: [];

/**
 * Find the first bot pattern that match the given user agent.
 */
export const findBotPattern = (
	userAgent: Parameters<typeof isBot>[0],
): string | null =>
	userAgent
		? (list.find((pattern) => compile(pattern).test(userAgent)) ?? null)
		: null;

/**
 * Find all bot patterns that match the given user agent.
 */
export const findBotPatterns = (
	userAgent: Parameters<typeof isBot>[0],
): string[] =>
	userAgent ? list.filter((pattern) => compile(pattern).test(userAgent)) : [];

/////////////////////////////////////
// Aliases: Backward Compatibility //
/////////////////////////////////////

/**
 * Check if the given user agent includes a bot pattern.
 */
export const isbot = isBot;
/**
 * Check if the given user agent includes a bot pattern. Naive implementation (less accurate).
 */
export const isbotNaive = isBotNaive;
/**
 * Create a custom isBot function with a custom pattern.
 */
export const createIsbot = createIsBot;
/**
 * Create a custom isBot function with a custom pattern.
 */
export const createIsbotFromList = createIsBotFromList;
/**
 * Find the first part of the user agent that matches a bot pattern.
 */
export const isbotMatch = findBotMatch;
/**
 * Find all parts of the user agent that match a bot pattern.
 */
export const isbotMatches = findBotMatches;
/**
 * Find the first bot pattern that match the given user agent.
 */
export const isbotPattern = findBotPattern;
/**
 * Find all bot patterns that match the given user agent.
 */
export const isbotPatterns = findBotPatterns;
