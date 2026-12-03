# Contributing

Thanks for helping improve this Pi package.

## Development

```bash
npm install
npm run ci
```

## Local Pi testing

```bash
pi -e .
```

## Where the work is planned

Maintenance work is planned in [`ROADMAP.md`](ROADMAP.md). Its **Candidate maintenance seeds** table lists the bounded candidates (`M-9` `docs/architecture.md`, `M-10` release-freshness check, `M-11` this guide's roadmap/test pointer). When a seed is finished, keep the candidate count at ≥3 so the planner always has options.

## Pull requests

Before opening a PR:

- Run `npm run ci`
- A behavior change needs a matching test under `tests/` (or an explicit reason why no test can be written); a docs-only change does not
- Update docs when behavior changes
- Update `CHANGELOG.md` for user-facing changes
- Keep package contents small and intentional

## Release

Releases use npm Trusted Publishing. Do not add `NPM_TOKEN` to GitHub Secrets.

```bash
npm version patch
git push
```

Creating a version bump does not release or publish the package. After the change reaches `main`, an authorized release owner must manually run the **Release (manual)** workflow in GitHub Actions.
