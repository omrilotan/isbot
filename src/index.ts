import patternsList from "./patterns.json";
import { fullPattern } from "./pattern.ts";

/**
 * Naive bot pattern.
 */
const naivePattern = /bot|crawl|http|lighthouse|scan|search|spider/i;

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
 * Individual patterns, compiled once. Patterns the current engine cannot
 * compile (for example the lookbehind patterns on Safari < 16.4) are
 * skipped, mirroring the naive fallback in getPattern: the find* helpers
 * degrade to the remaining patterns instead of throwing a SyntaxError.
 */
let compiledPatterns: { pattern: string; regex: RegExp }[] | undefined;
function getCompiledPatterns(): { pattern: string; regex: RegExp }[] {
	if (compiledPatterns === undefined) {
		const compiled: { pattern: string; regex: RegExp }[] = [];
		list.forEach((pattern) => {
			try {
				compiled.push({ pattern, regex: new RegExp(pattern, "i") });
			} catch (error) {
				// Skip patterns this engine cannot compile.
			}
		});
		compiledPatterns = compiled;
	}
	return compiledPatterns;
}

/**
 * Find all parts of the user agent that match a bot pattern.
 */
export const findBotMatches = (
	userAgent: Parameters<typeof isBot>[0],
): string[] =>
	userAgent
		? getCompiledPatterns()
				.map(({ regex }) => userAgent.match(regex)?.[0])
				.filter(isNonEmptyString)
		: [];

/**
 * Find the first bot pattern that match the given user agent.
 */
export const findBotPattern = (
	userAgent: Parameters<typeof isBot>[0],
): string | null =>
	userAgent
		? (getCompiledPatterns().find(({ regex }) => regex.test(userAgent))
				?.pattern ?? null)
		: null;

/**
 * Find all bot patterns that match the given user agent.
 */
export const findBotPatterns = (
	userAgent: Parameters<typeof isBot>[0],
): string[] =>
	userAgent
		? getCompiledPatterns()
				.filter(({ regex }) => regex.test(userAgent))
				.map(({ pattern }) => pattern)
		: [];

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
