# pi-twins

[![Join dotfield.xyz on Discord](https://img.shields.io/badge/Join%20dotfield.xyz%20on%20Discord-5865F2?logo=discord&logoColor=white)](https://discord.gg/4945dXZVW5)

[![CI](https://github.com/eiei114/pi-twins/actions/workflows/ci.yml/badge.svg)](https://github.com/eiei114/pi-twins/actions/workflows/ci.yml)
[![Publish](https://github.com/eiei114/pi-twins/actions/workflows/publish.yml/badge.svg)](https://github.com/eiei114/pi-twins/actions/workflows/publish.yml)
[![npm version](https://img.shields.io/npm/v/pi-twins.svg)](https://www.npmjs.com/package/pi-twins)
[![npm downloads](https://img.shields.io/npm/dm/pi-twins.svg)](https://www.npmjs.com/package/pi-twins)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Pi package](https://img.shields.io/badge/pi-package-purple.svg)](https://pi.dev/packages)
[![Trusted Publishing](https://img.shields.io/badge/npm-Trusted%20Publishing-blue.svg)](docs/release.md)
<a href="https://buymeacoffee.com/ekawano114m"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" width="217" height="60"></a>

> Run the same prompt on two models, get one synthesized answer.

## What this is

pi-twins sends your prompt to two AI models in parallel, then Pi itself reads both responses and synthesizes a single answer from the best parts. Configure model pairs via YAML. No more manually tabbing between chatbot UIs to compare answers.

## Features

- **Dual-model execution** — run the same prompt on two models simultaneously
- **Automatic synthesis** — Pi reads both responses and produces one unified answer
- **Synthesis language** — choose Japanese or English for the final answer (Japanese by default)
- **Synthesis controls** — choose balanced, decision, critique, or concise final-answer modes with optional instructions
- **YAML configuration** — define model pairs (e.g. Claude + Gemini) in `~/.pi/twins.yaml`
- **Model discovery** — `/twins:scan` lists models currently available through Pi's registry, with labeled curated examples if it returns no models or cannot be queried
- **On-demand only** — activate via `/twins:run` when you want it, no overhead otherwise

## Install

Install the published npm package with Pi:

```bash
pi install npm:pi-twins
```

Pin a specific version. The pin is the latest published release — the newest dated section in [`CHANGELOG.md`](CHANGELOG.md); undated sections are not published yet:

```bash
pi install npm:pi-twins@0.4.3
```

Install into the current project instead of your user Pi settings:

```bash
pi install npm:pi-twins -l
```

Or install from GitHub:

```bash
pi install git:github.com/eiei114/pi-twins
```

Try it without permanently installing:

```bash
pi -e npm:pi-twins
```

## Quick start

Try this package locally:

```bash
pi -e .
```

Then run:

```txt
/twins:run
```

Enter a prompt when asked. Pi runs both models in parallel and synthesizes one answer.

## Configuration

Run `/twins:config` in Pi to create a starter `~/.pi/twins.yaml`, or write the file yourself:

The IDs below are examples. Run `/twins:scan` to see the models currently available in your Pi session and use those IDs for your pairs.

Each pair entry must look like `provider/model-id`. The config loader rejects an entry without a slash, with a leading or trailing slash, or empty — naming the pair and the entry index — so a mistyped line fails before any model is called instead of coming back as two model errors mid-run. See [`docs/troubleshooting.md`](docs/troubleshooting.md) for the message and the fix.

```yaml
pairs:
  default:
    - anthropic/claude-sonnet-4
    - google/gemini-2.5-pro
  coding:
    - anthropic/claude-sonnet-4
    - openai/gpt-4o

# Optional: language accepts ja or en; it defaults to ja. Omit synthesis to use
# Japanese synthesis and the balanced mode.
synthesis:
  language: en # ja | en
  mode: decision # balanced | decision | critique | concise
  instructions: "Prioritize concrete next steps."
```

`synthesis.language` accepts `ja` or `en` and defaults to Japanese when omitted. `/twins:run` uses the configured language without prompting. The optional top-level `synthesis` block sets reusable defaults for the final answer; existing configs with only `pairs:` keep Japanese, balanced synthesis. `/twins:run` uses the `default` pair when present. If `default` is missing and multiple pairs are configured, it prompts you to choose one; with a single pair, that pair is used automatically.

Run `/twins:scan` to list models currently available from Pi's registry. If the registry returns no models, the command labels curated examples as a fallback and recommends configuring a provider. If Pi's registry cannot be queried, it labels that failure separately and recommends checking the Pi session before retrying; neither case presents the examples as live results.

## Commands

| Command | Description |
|---|---|
| `/twins:run` | Send the same prompt to two models and synthesize one answer |
| `/twins:scan` | List registry-available model IDs for `~/.pi/twins.yaml` (or labeled curated examples when the registry is empty or unavailable) |
| `/twins:config` | Create or show the pi-twins config file |

The `twins_run` tool is also available for agent-driven twin runs. Tool calls may override synthesis defaults per request:

```json
{
  "prompt": "Choose the safest rollout plan for this migration",
  "pair": "default",
  "synthesisLanguage": "en",
  "synthesisMode": "decision",
  "synthesisInstructions": "Call out rollback risks explicitly."
}
```

For one `twins_run` call, `synthesisLanguage` accepts `ja` or `en` and overrides `synthesis.language`; when neither is set, the final answer is Japanese.
The optional `pair` name uses the configured `default` pair, or the first pair when no default exists, if omitted or blank. An unknown explicit name returns an error listing the available pair names instead of running a different pair.

## Package contents

| Path | Purpose |
|---|---|
| `extensions/` | Pi extension entrypoints (`/twins:*` commands, `twins_run` tool) |
| `lib/` | Config loader, model scanner, parallel runner, synthesis helpers |
| `docs/` | Usage examples, troubleshooting, and release notes |

## Development

```bash
npm install
npm run ci
```

`npm run ci` runs typecheck, tests, and `npm pack --dry-run` via `pack:check`.

Local smoke test:

```bash
pi -e .
```

## Release

This package uses npm Trusted Publishing (no `NPM_TOKEN` required).

```bash
npm version patch   # or minor / major
git push
```

After a version bump reaches `main`, an authorized release owner must manually run the **Release (manual)** workflow (`.github/workflows/auto-release.yml`). Before releasing, date the `CHANGELOG.md` section for that version and move the install pin above to the same version; `npm run ci` fails if the pin and the newest dated section disagree. Merging a PR does not create a tag or release and does not publish to npm.

See [`docs/release.md`](docs/release.md) for setup details.

## Docs

- [`docs/examples.md`](docs/examples.md) — command and tool examples
- [`docs/troubleshooting.md`](docs/troubleshooting.md) — common errors and fixes
- [`docs/release.md`](docs/release.md) — Trusted Publishing details

## Security

Pi packages can execute code with your local permissions. Review extensions before installing third-party packages.

For vulnerability reporting, see [`SECURITY.md`](SECURITY.md).

## Links

- npm: https://www.npmjs.com/package/pi-twins
- GitHub: https://github.com/eiei114/pi-twins
- Issues: https://github.com/eiei114/pi-twins/issues

## License

MIT
