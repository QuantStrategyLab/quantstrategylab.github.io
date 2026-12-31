# Contributing

This repository holds the public QuantStrategyLab website. Open a pull request for every change; do not push to `main`.

## Before you submit

```bash
npm test
```

`pretest` regenerates the icons, so this command also proves that the icon inputs match the generated files. For a text-only change, run at least the relevant cases and state in the pull request which ones you skipped and why.

## What the pull request must say

- What changed, and what happens without the change.
- Which checks you ran and their results; give the reason for any you did not run.
- Whether published content changes. Everything under `site/` goes live.

## Content rules

The site is public, so:

- Do not write real accounts, hostnames, internal addresses, personal subdomains or absolute deployment paths.
- Use placeholders in examples, not real values.
- Do not commit credentials, tokens, certificates or environment files.

## Commit messages

Use one imperative sentence that states the change, for example `docs: add icon installation steps`. Keep each pull request to one purpose.

Documentation follows the [QuantStrategyLab documentation style guide](https://github.com/QuantStrategyLab/.github/blob/main/docs/STYLE_GUIDE.md).
