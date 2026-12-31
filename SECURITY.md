# Security Policy

## Reporting a vulnerability

Report security problems through GitHub's private channel ("Report a vulnerability" on the repository's Security page). Do not open a public issue: it notifies every watcher, including people who should not see the details.

## Scope

This is a static site without a server, a database or user input. Injection, authorization and session problems in the usual sense do not apply here.

What matters is the published content:

- Every file under `site/` goes live, including comments and `data-*` attributes.
- A real account, hostname, internal address, personal subdomain or deployment path on the site is public.
- Environment variables read by build scripts must not leave their values in the output.

## Out of scope

- Problems in upstream projects: report them there. This repository has no runtime dependencies.
- Social engineering, physical access, and denial of service against the hosting platform.

## Handling

After confirming a report, maintainers agree on a repair window in private and publish an explanation once the repair is merged. Details do not appear in public issues before then.
