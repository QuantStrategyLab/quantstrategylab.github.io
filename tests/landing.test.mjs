import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const html = read("index.html");
const css = read("assets/styles.css");
const appJs = read("assets/app.js");
const favicon = read("landing-light.svg");

const THEMES = ["light", "dark"];
const ALLOWED_LINKS = new Set([
  "https://github.com/QuantStrategyLab",
  "https://github.com/orgs/QuantStrategyLab/repositories",
  "https://github.com/QuantStrategyLab/QuantPlatformKit",
  "https://github.com/QuantStrategyLab/UsEquityStrategies",
  "https://github.com/QuantStrategyLab/QuantAdvisorResearch",
  "/QuantAdvisorResearch/"
]);

function themeTokens(theme) {
  const block = css.match(new RegExp(`\\[data-theme=${theme}\\]\\s*\\{([^}]*)\\}`));
  assert.ok(block, `missing [data-theme=${theme}] token block`);
  return Object.fromEntries([...block[1].matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{6});/g)].map((match) => [match[1], match[2]]));
}

function channel(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const value = hex.replace("#", "");
  assert.equal(value.length, 6, `expected a 6-digit hex colour, got ${hex}`);
  const [r, g, b] = [0, 2, 4].map((offset) => channel(parseInt(value.slice(offset, offset + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test("the site is English only and carries no locale machinery", () => {
  assert.match(html, /<html lang="en" data-theme="light">/);
  for (const [name, text] of Object.entries({ html, css, appJs, manifest: read("manifest.webmanifest") })) {
    assert.doesNotMatch(text, /[\u4e00-\u9fff]/, `${name} contains Chinese text`);
    assert.doesNotMatch(text, /i18n|zh-CN|qsl-lang/, `${name} still refers to a second locale`);
  }
  assert.ok(!existsSync(new URL("../site/assets/i18n.js", import.meta.url)));
});

test("light and dark themes define the same tokens", () => {
  const light = Object.keys(themeTokens("light")).sort();
  assert.ok(light.length >= 11);
  assert.deepEqual(Object.keys(themeTokens("dark")).sort(), light);
});

test("text token pairs meet WCAG AA contrast in both themes", () => {
  for (const theme of THEMES) {
    const tokens = themeTokens(theme);
    for (const [fg, bg] of [["ink", "bg"], ["ink2", "bg"], ["stop", "bg"], ["on-a", "a"], ["on-b", "b"], ["bg", "ink"]]) {
      const ratio = contrast(tokens[fg], tokens[bg]);
      assert.ok(ratio >= 4.5, `${theme}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("the theme follows the system until the reader chooses", () => {
  for (const source of [html, appJs]) assert.match(source, /"qsl-theme"/);
  assert.match(html, /prefers-color-scheme: dark/);
  assert.match(css, /html:not\(\[data-js\]\) \.js-theme/, "controls must stay hidden without scripting");
  assert.match(appJs, /localStorage\.setItem\(STORAGE_THEME, next\)/);
  assert.match(html, /<button type="button" class="theme js-theme" aria-label="Use dark colours">/);
});

test("document has one h1 and no skipped heading levels", () => {
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
  assert.equal(levels.filter((level) => level === 1).length, 1, "expected exactly one h1");
  assert.equal(levels[0], 1, "h1 must come first");
  for (let index = 1; index < levels.length; index += 1) {
    assert.ok(
      levels[index] <= levels[index - 1] + 1,
      `heading level jumps from h${levels[index - 1]} to h${levels[index]}`
    );
  }
  assert.ok(levels.includes(2), "expected section headings");
});

test("all anchors target existing ids or allow-listed public pages", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "duplicate element ids");
  const hrefs = [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(hrefs.length >= 7, "expected navigation, CTA and publication links");
  for (const href of hrefs) {
    if (href.startsWith("#")) {
      assert.ok(href.length > 1, "empty fragment link");
      assert.ok(ids.includes(href.slice(1)), `missing internal target ${href}`);
    } else {
      assert.ok(ALLOWED_LINKS.has(href), `disallowed outbound link ${href}`);
    }
  }
  assert.ok(hrefs.includes("https://github.com/QuantStrategyLab"));
  assert.ok(hrefs.includes("/QuantAdvisorResearch/"));
  assert.ok(hrefs.includes("https://github.com/QuantStrategyLab/QuantAdvisorResearch"));
  assert.ok(hrefs.includes("https://github.com/QuantStrategyLab/QuantPlatformKit"));
  assert.ok(hrefs.includes("https://github.com/orgs/QuantStrategyLab/repositories"));
  assert.ok(!hrefs.some((href) => /console|login|gateway/i.test(href)), "console/login links must not be published");
});

test("page has no third-party requests or runtime network calls", () => {
  let stripped = html;
  for (const url of ALLOWED_LINKS) stripped = stripped.split(url).join("");
  assert.doesNotMatch(stripped, /https?:\/\//i, "unexpected absolute URL in HTML");
  assert.doesNotMatch(css, /@import\b/i, "CSS must not import remote styles");
  assert.doesNotMatch(css, /url\(\s*["']?https?:/i, "CSS must not fetch remote resources");
  for (const api of ["fetch(", "XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon"]) {
    assert.ok(!appJs.includes(api), `app.js must not use ${api}`);
  }
  assert.match(html, /<link rel="stylesheet" href="assets\/styles\.css">/);
  assert.match(html, /<script src="assets\/app\.js" defer><\/script>/);
});

test("the font is self-hosted with its licence", () => {
  assert.match(css, /url\("archivo\.woff2"\)/);
  assert.ok(statSync(new URL("../site/assets/archivo.woff2", import.meta.url)).size < 100_000);
  assert.match(read("assets/archivo-OFL.txt"), /SIL Open Font License, Version 1\.1/);
});

test("favicon is the local Direction A stepped equity mark", () => {
  assert.match(favicon, /<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(favicon, /viewBox="0 0 64 64"/);
  assert.match(favicon, /#22483E/); // Approved fixed green plate in both themes.
  assert.match(favicon, /#8EB8A8/);
  assert.match(favicon, /rx="14"/);
  assert.match(favicon, /stroke-width="5"/);
  assert.doesNotMatch(favicon, /<text\b/);
  assert.doesNotMatch(favicon, /#2F6FED|>QSL<\/text>/);
});

test("landing head links one Direction A icon family and its manifest", () => {
  assert.equal((html.match(/rel="icon"/g) || []).length, 2, "expected the SVG and ICO icon links");
  assert.equal((html.match(/rel="manifest"/g) || []).length, 1, "expected exactly one manifest link");
  assert.match(html, /<link rel="icon" href="\/favicon\.ico" sizes="16x16 32x32 48x48">/);
  assert.match(html, /<link rel="icon" href="\/landing-light\.svg" type="image\/svg\+xml">/);
  assert.match(html, /<link rel="apple-touch-icon" href="\/landing-light-apple-touch-180\.png">/);
  assert.match(html, /<link rel="manifest" href="\/manifest\.webmanifest">/);
  assert.match(html, /<meta name="theme-color" content="#EFF3F1" media="\(prefers-color-scheme: light\)">/);
  assert.match(html, /<meta name="theme-color" content="#101615" media="\(prefers-color-scheme: dark\)">/);
});

test("copy makes no performance, return or guarantee claims", () => {
  const copy = html.replace(/<script>[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(copy, /\b(?:returns?|yield|profit|alpha|sharpe)\s*(?:of|:)?\s*\d/i, "numeric return claim");
  assert.doesNotMatch(copy, /\b(?:guarantee|guaranteed|risk[- ]free)\b/i, "guarantee language");
  assert.match(copy, /Nothing here is investment advice/);
  assert.match(copy, /not anyone’s portfolio/);
});

test("site files contain no account identifiers, emails or tokens", () => {
  const all = [html, css, appJs, favicon].join("\n");
  assert.doesNotMatch(all, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, "email address");
  assert.doesNotMatch(all, /\b(?:acct|account)[-_]?\d{3,}\b/i, "account-like identifier");
  assert.doesNotMatch(all, /\b(?:sk|pk|ghp)_[A-Za-z0-9]{10,}\b/, "token-like value");
  assert.doesNotMatch(all, /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/, "card-like number");
});

test("sections appear in order", () => {
  const ids = [...html.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(ids, ["allocation", "stops", "compare", "research"]);
});

test("the static figure is the default split, drawn to scale", () => {
  const segments = [...html.matchAll(/class="seg seg-[abs]" style="--v:([\d.]+)"><b>\$([\d,]+)</g)];
  assert.deepEqual(segments.map((match) => Number(match[1])), [45.5, 19.5, 35]);
  for (const [, drawn, printed] of segments) assert.equal(Number(printed.replace(",", "")), Number(drawn) * 100, "printed amount differs from the drawn share of $10,000");
  // Padding or gaps would shift the scale, so the width is the share itself.
  assert.match(css, /\.seg \{[^}]*flex: none;[^}]*width: calc\(var\(--v\) \* 1%\)/s);
  const budgets = [...html.matchAll(/<li style="--v:(\d+)"[^>]*>\$([\d,]+)<\/li>/g)].map((match) => [match[1], match[2]]);
  assert.deepEqual(budgets, [["15", "1,500"], ["30", "3,000"], ["50", "5,000"]]);
});

test("each answer keeps its published exposure and loss limit", () => {
  const tiers = [...html.matchAll(/value="(\d+)" data-budget="(\d+)"( checked)?> \$([\d,]+)/g)]
    .map(([, share, budget, checked, loss]) => [Number(share), Number(budget), loss, Boolean(checked)]);
  assert.deepEqual(tiers, [[35, 15, "1,500", false], [65, 30, "3,000", true], [100, 50, "5,000", false]]);
  assert.match(appJs, /SLOT_SHARES = \[0\.7, 0\.3\]/);
});

test("figures have a text equivalent and controls are operable", () => {
  assert.match(html, /<a class="skip-link" href="#main">/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /role="status"/);
  assert.match(html, /<legend>[^<]*without selling\?<\/legend>/);
  assert.match(css, /\.theme \{ width: 44px; height: 44px;/);
  assert.match(css, /nav a \{[^}]*min-height: 44px/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /:focus-visible/);
});

test("the copy is plain and states the limits of the estimate", () => {
  const copy = html.replace(/<script>[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(copy, /λ|sharpe|drawdown|bayesian|sentinel|\bV[23]\b|\bslot\b/i, "jargon or a version name");
  assert.match(copy, /one of five modelled ten-year paths/);
  assert.match(copy, /does not sell/);
  assert.match(copy, /within three years/);
  assert.match(copy, /intraday add-on is not available/);
  assert.doesNotMatch(copy, /nothing is levered/i, "the core holds a fund that moves twice the index");
});
