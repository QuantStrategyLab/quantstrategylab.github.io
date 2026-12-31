# AGENTS.md

## Content boundary

<!-- content-boundary:begin -->
- Public material carries no real resource names or accounts: write
  `gs://<bucket>/...` and `<account-id>`, and use synthetic values in
  examples.
- Read bucket names, accounts and hostnames from `vars.*`, the
  environment, or protected configuration; do not hard-code them in
  source, workflows or documents.
- A hash is not anonymisation: a commit id, digest or truncated
  identifier that leads back to the real object does not belong in
  public material.
- Judge a change by `git diff` and `git ls-files`; `.gitignore` only
  affects untracked files and is not evidence that nothing leaked.
<!-- content-boundary:end -->

## What this repository is

The QuantStrategyLab website: a static site without a framework, server-side rendering or any runtime. The Pages workflow uploads only `site/`; no other directory reaches the public site.

## Stack

Plain HTML and CSS. Builds and tests use Node's own `node --test`. No third-party runtime dependencies.

## Layout

- `site/` — the published site: `index.html` and `assets/`. This is the only directory that goes live.
- `site-icons/` — icon sources, specifications and build inputs of the product surfaces. Not published.
- `scripts/` — `build-site-icons.mjs` generates the icons, `site-icons-spec.mjs` defines their specification.
- `tests/` — `node:test` cases for icon generation and the landing page.

## Local checks

```bash
npm test
python3 scripts/test_site.py && python3 scripts/check_site.py --phase 2
# Organization documentation rules (with a sibling .github checkout):
python3 ../.github/scripts/check_style.py --root . --phase 2
```

`pretest` runs `build:icons` first, so `npm test` also proves that the icons can be regenerated. A text-only change may run just the relevant cases; name the skipped ones in the pull request.

## Constraints

- The site is public: no real accounts, internal hostnames, personal subdomains or deployment paths. The only exception is `.github/CODEOWNERS`, where GitHub requires a literal `@username`.
- Icon changes must meet the geometry and contrast requirements in `scripts/site-icons-spec.mjs`; the tests check them.
- Only `site/` is published. Do not put internal material there.
- Write documentation, code and comments in English.
- Update `README.md` only when installation, configuration or public behavior changes. Do not write `this PR`, `remains unchanged` or pipeline stage numbers in it.
