<div align="center">

# isbot 🤖/👨‍🦰

[![isbot](./page/isbot.svg)](https://isbot.js.org)

**Identify bots, crawlers, and spiders using the user agent string.**

[![npm version](https://img.shields.io/npm/v/isbot?style=flat-square)](https://www.npmjs.com/package/isbot) [![build](https://img.shields.io/github/actions/workflow/status/omrilotan/isbot/publish.yml?branch=main&style=flat-square)](https://github.com/omrilotan/isbot/actions/workflows/publish.yml) [![last commit](https://img.shields.io/github/last-commit/omrilotan/isbot?style=flat-square)](https://github.com/omrilotan/isbot/graphs/commit-activity) [![npm downloads](https://img.shields.io/npm/dw/isbot?style=flat-square)](https://www.npmjs.com/package/isbot) [![jsDelivr hits](https://img.shields.io/jsdelivr/npm/hw/isbot?style=flat-square)](https://www.jsdelivr.com/package/npm/isbot) [![Socket Badge](https://badge.socket.dev/npm/package/isbot?badgeStyle=flat-square)](https://socket.dev/npm/package/isbot)

[Try it online](https://isbot.js.org) · [Changelog](./CHANGELOG.md) · [Report a missing bot](https://github.com/omrilotan/isbot/issues/new/choose)

</div>

## Usage

```ts
import { isBot } from "isbot";

isBot(request.headers.get("User-Agent")); // Fetch Request
isBot(request.headers["user-agent"]); // Node.js HTTP
isBot(req.get("user-agent")); // Express
isBot(navigator.userAgent); // Browser

isBot(
  "Mozilla/5.0 (iPhone; CPU iPhone OS 6_0 like Mac OS X) AppleWebKit/536.26 (KHTML, like Gecko) Version/6.0 Mobile/10A5376e Safari/8536.25 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
); // true

isBot(
  "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/41.0.2228.0 Safari/537.36",
); // false
```

### In the browser, from a CDN

Import directly from [jsDelivr](https://www.jsdelivr.com/package/npm/isbot).

ESM

```html
<script type="module">
  import { isBot } from "https://cdn.jsdelivr.net/npm/isbot@5/+esm";
  isBot(navigator.userAgent);
</script>
```

UMD

```html
<script src="https://cdn.jsdelivr.net/npm/isbot@5"></script>
<script>
  // isBot is now global
  isBot(navigator.userAgent);
</script>
```

## API

| Import                | Type                                 | Description                                        |
| --------------------- | ------------------------------------ | -------------------------------------------------- |
| `isBot`               | `(string?) => boolean`               | Check if the user agent is a bot                   |
| `isBotNaive`          | `(string?) => boolean`               | Same check with a naive pattern (less accurate)    |
| `getPattern`          | `() => RegExp`                       | The regular expression that identifies bots        |
| `list`                | `string[]`                           | All individual pattern parts                       |
| `findBotMatch`        | `(string?) => string \| null`        | The first substring the pattern matches            |
| `findBotMatches`      | `(string?) => string[]`              | All substrings the pattern matches                 |
| `findBotPattern`      | `(string?) => string \| null`        | The first pattern part that matches the user agent |
| `findBotPatterns`     | `(string?) => string[]`              | All pattern parts that match the user agent        |
| `createIsBot`         | `(RegExp) => (string?) => boolean`   | Create a custom `isBot` from a regular expression  |
| `createIsBotFromList` | `(string[]) => (string?) => boolean` | Create a custom `isBot` from a list of patterns    |

## Recipes

### Stop treating a user agent as a bot

A custom `isBot` that does not consider Chrome Lighthouse a bot.

```ts
import { createIsBotFromList, findBotPatterns, list } from "isbot";

const ChromeLighthouseUserAgentStrings: string[] = [
  "mozilla/5.0 (macintosh; intel mac os x 10_15_7) applewebkit/537.36 (khtml, like gecko) chrome/94.0.4590.2 safari/537.36 chrome-lighthouse",
  "mozilla/5.0 (linux; android 7.0; moto g (4)) applewebkit/537.36 (khtml, like gecko) chrome/94.0.4590.2 mobile safari/537.36 chrome-lighthouse",
];
const patternsToRemove = new Set<string>(
  ChromeLighthouseUserAgentStrings.map(findBotPatterns).flat(),
);
const isBot: (ua: string) => boolean = createIsBotFromList(
  list.filter(
    (record: string): boolean => patternsToRemove.has(record) === false,
  ),
);
```

### Treat another pattern as a bot

```ts
import { createIsBotFromList, list } from "isbot";

const isBot = createIsBotFromList(list.concat("shmulik"));
```

## What isbot does, and does not do

| Term         | Meaning                                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Bot**      | Autonomous program that imitates or replaces human behaviour, and performs repetitive tasks much faster than a human can.                                        |
| **Good bot** | Program that visits websites to collect useful information: web crawlers, site scrapers, stress testers, preview builders. Most websites welcome these programs. |
| **Bad bot**  | Program designed to perform malicious actions: credential stuffing, DDoS attacks, spam.                                                                          |

✅ **isbot identifies good bots.** These bots identify themselves voluntarily with a unique, preferably descriptive, user agent.

❌ **isbot does not recognise malicious bots**, or programs that disguise themselves as real users.

### Why identify good bots?

Serving different content to web crawlers like Googlebot is not recommended. You can still:

- Flag pageviews to consider in **business analysis**.
- Serve cached content and **relieve service load**.
- Omit third-party code (tags, pixels) and **reduce costs**.

> **Do not whitelist requests based on the user agent header alone.** Add another method of identification, such as [reverse DNS lookup](https://www.npmjs.com/package/reverse-dns-lookup).

## How isbot stays accurate

isbot builds one regular expression from expansive, regularly updated lists of user agent strings. The expression matches bots and only bots. A community of contributors keeps the lists up to date.

### Fallback

The pattern uses lookbehind, which some environments do not support. Those environments get a less accurate fallback. The test suite holds the fallback to at most 1% false positives and at least 90% bot coverage.

### Data sources

**Crawler user agents**

- [Kikobeats/top-crawler-agents](https://github.com/Kikobeats/top-crawler-agents/blob/master/index.json)
- [matomo.org](https://github.com/matomo-org/device-detector/blob/master/Tests/fixtures/bots.yml)
- [monperrus/crawler-user-agents](https://github.com/monperrus/crawler-user-agents/blob/master/crawler-user-agents.json)
- [myip.ms](https://www.myip.ms/files/bots/live_webcrawlers.txt)
- [stephenafamo/isbot](https://github.com/stephenafamo/isbot/blob/main/crawler-user-agents.json)
- [user-agents.net](https://user-agents.net/bots)
- [ua-parser-js](https://github.com/faisalman/ua-parser-js/blob/master/test/data/ua/extension/crawler.json)
- A manual list

**Non-bot user agents**

- [user-agents npm package](https://www.npmjs.com/package/user-agents)
- A manual list

Missing something? [Open an issue](https://github.com/omrilotan/isbot/issues/new/choose).

## Breaking changes

See the [full changelog](./CHANGELOG.md).

### Version 6 (not yet scheduled)

Drops the legacy names. Update your code:

| Old name              | New name              |
| --------------------- | --------------------- |
| `isbot`               | `isBot`               |
| `isbotNaive`          | `isBotNaive`          |
| `createIsbot`         | `createIsBot`         |
| `createIsbotFromList` | `createIsBotFromList` |
| `isbotMatch`          | `findBotMatch`        |
| `isbotMatches`        | `findBotMatches`      |
| `isbotPattern`        | `findBotPattern`      |
| `isbotPatterns`       | `findBotPatterns`     |

### Earlier versions

| Version                                                     | Change                                                                             |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [5](https://github.com/omrilotan/isbot/releases/tag/v5.0.0) | Removes the named export `pattern`. Use `getPattern()`.                            |
| [4](https://github.com/omrilotan/isbot/releases/tag/v4.0.0) | Removes the default export. Use the named export: `import { isbot } from "isbot"`. |
| [3](https://github.com/omrilotan/isbot/releases/tag/v3.0.0) | Removes testing for Node.js 6 and 8.                                               |
| [2](https://github.com/omrilotan/isbot/releases/tag/v2.0.0) | `isbot` returns `true` instead of the matched string.                              |
| [1](https://github.com/omrilotan/isbot/releases/tag/v1.0.0) | No functional change.                                                              |
