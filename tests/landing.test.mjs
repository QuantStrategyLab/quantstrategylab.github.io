import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const I18N = require("../site/assets/i18n.js");
const html = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../site/assets/styles.css", import.meta.url), "utf8");
const appJs = readFileSync(new URL("../site/assets/app.js", import.meta.url), "utf8");
const i18nJs = readFileSync(new URL("../site/assets/i18n.js", import.meta.url), "utf8");
const favicon = readFileSync(new URL("../site/landing-light.svg", import.meta.url), "utf8");

const LOCALES = ["en", "zh-CN"];
const THEMES = ["light", "dark"];
const TOKENS = ["bg", "surf", "ink", "ink2", "ink3", "rule", "rule2", "acc", "acc2", "onacc"];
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
  const tokens = {};
  for (const match of block[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    tokens[match[1]] = match[2].trim();
  }
  return tokens;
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

test("i18n locales have identical key sets and non-empty values", () => {
  assert.deepEqual(Object.keys(I18N).sort(), LOCALES.slice().sort());
  assert.deepEqual(Object.keys(I18N["zh-CN"]).sort(), Object.keys(I18N.en).sort());
  for (const locale of LOCALES) {
    for (const [key, value] of Object.entries(I18N[locale])) {
      assert.equal(typeof value, "string", `${locale}.${key} must be a string`);
      assert.ok(value.trim().length > 0, `${locale}.${key} must not be empty`);
    }
  }
});

test("every referenced i18n key exists in both locales", () => {
  const referenced = new Set();
  for (const match of html.matchAll(/data-i18n(?:-html|-aria)?="([^"]+)"/g)) {
    referenced.add(match[1]);
  }
  for (const match of appJs.matchAll(/\btext\("([^"]+)"\)/g)) {
    referenced.add(match[1]);
  }
  assert.ok(referenced.size >= 60, "expected the full landing copy to be referenced");
  for (const key of referenced) {
    for (const locale of LOCALES) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(I18N[locale], key),
        `${locale} is missing the key ${key}`
      );
    }
  }
});

test("HTML-valued copy uses only em and br markup", () => {
  for (const locale of LOCALES) {
    const stripped = I18N[locale].h_title.replace(/<\/?(?:em|br)\s*\/?>/g, "");
    assert.doesNotMatch(stripped, /[<>]/, `${locale}.h_title contains unexpected markup`);
  }
});

test("light and dark themes define the same complete token set", () => {
  const light = themeTokens("light");
  const dark = themeTokens("dark");
  assert.deepEqual(Object.keys(dark).sort(), Object.keys(light).sort());
  for (const token of TOKENS) {
    assert.ok(light[`--${token}`], `light theme is missing --${token}`);
    assert.ok(dark[`--${token}`], `dark theme is missing --${token}`);
    assert.match(light[`--${token}`], /^#[0-9A-Fa-f]{6}$/, `light --${token} must be a hex colour`);
    assert.match(dark[`--${token}`], /^#[0-9A-Fa-f]{6}$/, `dark --${token} must be a hex colour`);
  }
});

test("text token pairs meet WCAG AA contrast in both themes", () => {
  const pairs = [
    ["ink", "bg"],
    ["ink2", "bg"],
    ["ink3", "bg"],
    ["ink", "surf"],
    ["ink2", "surf"],
    ["ink3", "surf"],
    ["ink2", "acc2"],
    ["ink3", "acc2"],
    ["acc", "bg"],
    ["acc", "surf"],
    ["acc", "acc2"],
    ["onacc", "acc"],
    ["bg", "ink"]
  ];
  for (const theme of THEMES) {
    const tokens = themeTokens(theme);
    for (const [fg, bg] of pairs) {
      const ratio = contrast(tokens[`--${fg}`], tokens[`--${bg}`]);
      assert.ok(
        ratio >= 4.5,
        `${theme}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1, expected at least 4.5:1`
      );
    }
  }
});

test("theme and language preferences persist and follow browser defaults", () => {
  assert.match(appJs, /var STORAGE_LANG = "qsl-lang"/);
  assert.match(appJs, /var STORAGE_THEME = "qsl-theme"/);
  assert.match(appJs, /localStorage\.getItem\(key\)/);
  assert.match(appJs, /localStorage\.setItem\(key, value\)/);
  assert.match(appJs, /prefers-color-scheme: dark/);
  assert.match(appJs, /navigator\.language/);
  assert.match(appJs, /root\.lang = lang/);
  assert.match(appJs, /setAttribute\("data-theme", theme\)/);
  assert.match(html, /<html lang="en" data-theme="light">/);
  assert.match(html, /localStorage\.getItem\(key\)/);
  assert.match(html, /read\("qsl-lang"\)/);
  assert.match(html, /read\("qsl-theme"\)/);
  assert.match(html, /prefers-color-scheme: dark/);
  assert.match(html, /navigator\.language/);
  assert.match(css, /:lang\(zh-CN\) body/);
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
  assert.ok(levels.includes(2) && levels.includes(3), "expected section and item headings");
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
  assert.match(html, /<div class="row"><h3 data-i18n="i2"/, "reconciliation ledger must be unlinked text");
});

test("page has no third-party requests or runtime network calls", () => {
  let stripped = html;
  for (const url of ALLOWED_LINKS) stripped = stripped.split(url).join("");
  assert.doesNotMatch(stripped, /https?:\/\//i, "unexpected absolute URL in HTML");
  assert.doesNotMatch(css, /@import\b/i, "CSS must not import remote styles");
  assert.doesNotMatch(css, /url\(\s*["']?https?:/i, "CSS must not fetch remote resources");
  for (const api of ["fetch(", "XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon"]) {
    assert.ok(!appJs.includes(api), `app.js must not use ${api}`);
    assert.ok(!i18nJs.includes(api), `i18n.js must not use ${api}`);
  }
  assert.match(html, /<link rel="stylesheet" href="assets\/styles\.css">/);
  assert.match(html, /<link rel="icon" href="\/favicon\.ico"/);
  assert.match(html, /<link rel="icon" href="\/landing-light\.svg"/);
  assert.match(html, /<script src="assets\/i18n\.js" defer><\/script>/);
  assert.match(html, /<script src="assets\/app\.js" defer><\/script>/);
});

test("controls expose accessible names and state", () => {
  assert.match(html, /<button[^>]*class="tg js-lang"[^>]*aria-label="[^"]+"/);
  assert.match(html, /<button[^>]*class="tg js-theme"[^>]*aria-label="[^"]+"[^>]*aria-pressed="false"/);
  assert.match(html, /<button[^>]*class="tg menu js-menu"[^>]*aria-controls="primary-nav"[^>]*aria-expanded="false"/);
  assert.match(html, /<nav[^>]*aria-label="Primary"/);
  assert.match(appJs, /aria-pressed/);
  assert.match(appJs, /aria-expanded/);
  assert.match(appJs, /langButton\.lang = lang === "zh-CN" \? "en" : "zh-CN"/);
  assert.match(appJs, /menu_close/);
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
  assert.match(html, /<meta name="theme-color" content="#F8F9FB" media="\(prefers-color-scheme: light\)">/);
  assert.match(html, /<meta name="theme-color" content="#15161F" media="\(prefers-color-scheme: dark\)">/);
});

test("copy makes no performance, return or guarantee claims", () => {
  const copy = LOCALES.map((locale) => Object.values(I18N[locale]).join("\n")).join("\n");
  assert.doesNotMatch(copy, /\b\d+(?:\.\d+)?\s?%/, "percentage claim");
  assert.doesNotMatch(copy, /\b(?:returns?|yield|profit|alpha|sharpe)\s*(?:of|:)?\s*\d/i, "numeric return claim");
  assert.doesNotMatch(copy, /\b(?:guarantee|guaranteed|risk[- ]free)\b/i, "guarantee language");
  assert.doesNotMatch(copy, /保证|稳赚|无风险|收益率\s*\d/, "guarantee or return language (zh)");
});

test("site files contain no account identifiers, emails or tokens", () => {
  const all = [html, css, appJs, i18nJs, favicon].join("\n");
  assert.doesNotMatch(all, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, "email address");
  assert.doesNotMatch(all, /\b(?:acct|account)[-_]?\d{3,}\b/i, "account-like identifier");
  assert.doesNotMatch(all, /\b(?:sk|pk|ghp)_[A-Za-z0-9]{10,}\b/, "token-like value");
  assert.doesNotMatch(all, /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/, "card-like number");
});

test("quiet-finance design tokens use the --qsl- namespace", () => {
  for (const theme of THEMES) {
    const tokens = themeTokens(theme);
    for (const token of ["bg", "surf", "fill", "ink", "ink2", "ink3", "rule", "acc", "acc2", "onacc", "sage", "night", "night-ink", "night-ink2"]) {
      assert.match(
        tokens[`--qsl-${token}`] || "",
        /^#[0-9A-Fa-f]{6}$/,
        `${theme} is missing the --qsl-${token} token`
      );
    }
  }
});

test("the four approved sections appear in order", () => {
  const ids = [...html.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(ids, ["architecture", "risk", "rules", "index"]);
  for (const layer of ["Layer 0", "Layer 1", "Layer 2", "Layer 3"]) {
    assert.ok(html.includes(layer), `missing architecture ${layer}`);
  }
  for (const value of ["15", "30", "50"]) {
    assert.match(html, new RegExp(`class="budget-value">${value}<`), `missing drawdown budget ${value}`);
  }
  for (const value of ["0.35", "0.65", "1.00"]) {
    assert.match(html, new RegExp(`class="lambda-value">${value.replace(".", "\\.")}<`), `missing lambda ${value}`);
  }
  assert.ok(html.includes("λ × portfolio + (1 − λ) × SHY"), "missing the sizing formula");
  assert.equal((html.match(/class="rule"/g) || []).length, 4, "expected four enforced rules");
});

test("notes expose keyboard and touch state, not hover only", () => {
  const buttons = [...html.matchAll(/<button\b[^>]*class="tip-btn"[^>]*>/g)].map((match) => match[0]);
  assert.ok(buttons.length >= 3, "expected an i button for the notes");
  for (const button of buttons) {
    assert.match(button, /aria-expanded="false"/);
    assert.match(button, /aria-controls="[^"]+"/);
    assert.match(button, /aria-describedby="[^"]+"/);
  }
  assert.equal((html.match(/role="tooltip"/g) || []).length, buttons.length, "each tip needs a panel");
  assert.match(css, /\.tip-wrap:hover \.tip-panel/);
  assert.match(css, /\.tip-btn:focus-visible/);
  assert.match(css, /\.tip-panel\[data-open="true"\]/);
  assert.match(appJs, /tipButtons/);
  assert.match(appJs, /aria-expanded/);
  assert.match(appJs, /data-open/);
  assert.match(appJs, /event\.key !== "Escape"/);
  assert.doesNotMatch(html, /toggle\.js/);
});

test("architecture strata exposes four layer rows and one selected detail", () => {
  const buttons = [...html.matchAll(/<button\b[^>]*class="st [^"]*"[^>]*>/g)].map((match) => match[0]);
  assert.equal(buttons.length, 4, "expected one row per architecture layer");
  assert.deepEqual(
    buttons.map((button) => /data-layer="([0-3])"/.exec(button)?.[1]),
    ["3", "2", "1", "0"],
    "strata rows must run from Layer 3 down to Layer 0"
  );
  for (const button of buttons) {
    assert.match(button, /aria-controls="layer-detail"/);
    assert.match(button, /aria-pressed="(?:true|false)"/);
  }
  assert.equal(
    buttons.filter((button) => /aria-pressed="true"/.test(button)).length,
    1,
    "exactly one strata row is selected"
  );
  assert.match(buttons[2], /aria-pressed="true"/, "Layer 1 is the default selection");
  assert.match(html, /id="layer-detail"[^>]*aria-live="polite"/);
  assert.match(appJs, /LAYER_CONTENT/);
  assert.match(appJs, /data-layer/);
  assert.match(appJs, /renderLayer\(\)/);
});

test("risk cards allocate the model by lambda and each bar totals 100", () => {
  const cards = [...html.matchAll(/<article class="risk-card risk-[123]">([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length, 3, "expected a card per risk tier");
  const expected = [
    { lambda: "0.35", parts: [35, 65] },
    { lambda: "0.65", parts: [65, 35] },
    { lambda: "1.00", parts: [100] }
  ];
  cards.forEach((card, index) => {
    const body = card[1];
    const parts = [...body.matchAll(/class="alloc-seg alloc-[vs]" style="flex:(\d+)"/g)].map((match) => Number(match[1]));
    assert.deepEqual(parts, expected[index].parts, `risk card ${index + 1} allocation segments`);
    assert.equal(parts.reduce((sum, value) => sum + value, 0), 100, `risk card ${index + 1} must total 100`);
    const printed = [...body.matchAll(/class="alloc-pct">(\d+)%</g)].map((match) => Number(match[1]));
    assert.deepEqual(printed, parts, `risk card ${index + 1} printed shares must match its segments`);
    assert.match(body, new RegExp(`class="lambda-value">${expected[index].lambda.replace(".", "\\.")}<`));
    assert.match(body, /data-i18n-aria="alloc_aria_[123]"/);
  });
  assert.match(html, /data-i18n="alloc_note"/);
  assert.match(html, /data-i18n="alloc_portfolio"/);
  assert.match(html, /data-i18n="alloc_tbills"/);
});

test("section header side copy starts at the heading top and stacks when narrow", () => {
  const head = css.match(/\.section-head\s*\{([^}]*)\}/);
  assert.ok(head, "missing .section-head rule");
  assert.match(head[1], /align-items:\s*start/, "side copy must align to the top of the heading");
  assert.doesNotMatch(head[1], /align-items:\s*end/, "side copy must not sit on the heading baseline");
  const side = css.match(/\.section-side\s*\{([^}]*)\}/);
  assert.ok(side, "missing .section-side rule");
  assert.match(side[1], /padding-top:\s*[1-9]/, "side copy needs a small optical top offset");
  const narrow = css.slice(css.indexOf("@media (max-width: 980px)"));
  const narrowBlock = narrow.slice(0, narrow.indexOf("@media (max-width: 760px)"));
  assert.match(narrowBlock, /\.section-head\s*\{[^}]*grid-template-columns:\s*1fr/s, "section header must stack when narrow");
  assert.match(narrowBlock, /\.section-side\s*\{[^}]*padding-top:\s*0/s, "stacked side copy must not keep the top offset");
});

test("skip-link, 44px touch targets, and strata keyboard navigation are wired", () => {
  assert.match(html, /<a\b[^>]*class="skip-link"[^>]*href="#main"/);
  assert.match(html, /<main\b[^>]*id="main"/);
  assert.match(css, /\.skip-link\b/);
  assert.match(css, /@media \(pointer: coarse\)/);
  assert.match(css, /\.tg\s*\{[^}]*height:\s*44px/);
  assert.match(css, /\.budget-label\s*\{[^}]*var\(--qsl-ink3\)/);
  assert.match(appJs, /ArrowDown/);
  assert.match(appJs, /ArrowUp/);
  assert.match(appJs, /aria-current/);
});
