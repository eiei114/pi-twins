# Changelog

All notable changes to this project will be documented in this file.

This project follows semantic versioning.

## Unreleased

## [0.4.7] - 2026-12-29

### Changed

- Update the Pi SDK development dependencies to 1.7.0, refresh the curated Pi SDK smoke report and re-verify the actual Pi host behavior (DOT-5098).
- Update the Pi SDK development dependencies to 1.10.0, refresh the curated Pi SDK smoke report and re-verify the actual Pi host behavior.

## [0.4.6]

### Fixed

- Reject a pair entry that is not a `provider/model` id when the config loads, naming the pair, the entry index and `/twins:scan`, instead of letting `/twins:run` and `twins_run` fail both models first (DOT-4937).

## [0.4.5]

### Changed

- Refresh the README: state the install-pin rule (the pin is the latest published release, i.e. the newest dated CHANGELOG section), document `/twins:config` as the starter path for `~/.pi/twins.yaml`, and name `.github/workflows/auto-release.yml` next to the **Release (manual)** workflow (DOT-4936).

## [0.4.4]

### Changed

- Replace the hardcoded Japanese `完了` completion message in `/twins:run` with the neutral English `Synthesis complete.`; the message keeps its `{ kind: "run", pair, phase: "done" }` details so existing renderers are unaffected (DOT-4471).
- Update the Pi SDK development dependencies to 1.6.0, refresh the curated Pi SDK smoke report and re-verify the actual Pi host behavior (DOT-4506).
- Update the Pi SDK development dependencies to 1.5.2, refresh the curated Pi SDK smoke report and re-verify the actual Pi host behavior (DOT-3877).

### Fixed

- Reject empty or whitespace-only `twins_run` prompts before loading configuration or contacting models (DOT-4319).
- Report the offending field when `synthesis.mode` or `synthesis.instructions` is not a string, instead of suggesting changes to model pairs (DOT-4178).

## [0.4.3] - 2026-11-08

### Changed

- Update the Pi SDK development dependencies to 1.5.0 and verify against the actual Pi host (DOT-3375).

## [0.4.2] - 2026-11-02

### Changed

- Reduce temporary allocations when extracting model response text (DOT-2970).

## [0.4.1] - 2026-10-24

### Changed

- Update the Pi SDK development dependencies to 1.4.0 and verify against the actual Pi host (DOT-2702).

## [0.4.0] - 2026-10-19

### Added

- Add optional Japanese/English synthesis language configuration and `twins_run` call overrides, defaulting to Japanese (DOT-2605).

## [0.3.10] - 2026-10-17

### Changed

- Consolidate shared both-models-failed diagnostics in the runner module (DOT-2523).

## [0.3.9] - 2026-10-16

### Changed

- Pin the Pi SDK development dependencies to 1.2.0 and verify pi-twins against the actual Pi host.

## [0.3.8] - 2026-10-12

### Changed

- Pin the Pi SDK development dependencies to 1.1.0 and verify extension behavior against the real Pi host.
- Keep release and npm publish workflows manual so a version-bump merge cannot publish automatically.

## [0.3.7] - 2026-09-30

### Changed

- Update `@earendil-works/pi-*` dependencies to `0.99.1`.

## [0.3.6] - 2026-09-27

- chore: periodic patch bump after 7+ days without npm publish





All notable changes to this project will be documented in this file.

This project follows semantic versioning.
## [0.3.5] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.4] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.3] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.2] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.1] - 2026-08-22

### Changed

- Merge the 2026-08-22 managed OSS dependency and maintenance PR batch.
## [0.3.0] - 2026-08-10

### Added

- Add optional synthesis controls for config defaults and `twins_run` call overrides (`balanced`, `decision`, `critique`, `concise`) with bounded additional instructions (DOT-1436).

### Changed

- Bump package version to `0.3.0` for the minor user-facing synthesis controls release.
## [0.2.4] - 2026-08-04

### Changed

- Prune `scanner.ts` model catalog to real, non-duplicate IDs (DOT-1312).
- Align README release and development commands with the auto-release workflow (DOT-1172).
- Add Discord community badge to README.
- Bump dev dependencies: `actions/setup-node` 7, `typebox` 1.3.8, `@types/node` 26.1.0.

### Added

- Regression test anchoring the README install pin regex to the full line (DOT-973).
## [0.2.3] - 2026-07-20

### Changed

- Bump package version to `0.2.3` for the next patch release.
## [0.2.2] - 2026-07-04

### Changed

- Add Buy Me a Coffee sponsor button to README and native GitHub funding link via `.github/FUNDING.yml`.
## [0.2.1] - 2026-06-27

### Changed

- README install guidance now matches the current Pi OSS template: GitHub (`pi install git:`), project-local (`-l`), and explicit `npm pack --dry-run` in Development.
## [0.2.0] - 2026-06-23

### Changed

- Release prep: removed template example skill/prompt assets and trimmed README/docs for the published product.
- README now documents `/twins:run`, `/twins:scan`, `/twins:config`, and the `twins_run` tool without template bootstrap guidance.

### Added

- Parallel dual-model runner with Pi synthesis orchestration (`lib/runner.ts`, DOT-224).
- TypeBox-validated config loader and scanner unit tests.
## [0.1.5] - 2026-06-10

### Changed

- Release metadata bump for the latest Windows stability and `/twins:run` UX fixes.
- README now pins the current published install version and documents that `/twins:run` prefers the `default` pair.
## [0.1.4] - 2026-06-10

### Changed

- `/twins:run`: show thinking/progress-style status while waiting on model responses and synthesis.
  The command now updates working/status text for start, dual-model execution, synthesis, and completion.
## [0.1.3] - 2026-06-10

### Fixed

- `/twins:run`: stop hanging after prompt entry when multiple pairs exist in `~/.pi/twins.yaml`.
  The command now auto-selects the `default` pair when present, otherwise the first configured pair, instead of opening a second UI selection step.
## [0.1.2] - 2026-06-10

### Fixed

- Windows: fix child `pi -p` hangs when run from Node child processes.
  `execFile(...)` kept stdin piped, and child Pi could hang after producing output.
  `pi-twins` now uses `spawn(...)` with stdin ignored, adds a 120s timeout, and strips focus-control escape sequences from stderr.
## [0.1.1] - 2026-06-10

### Fixed

- Windows: fix `spawn EINVAL` error when invoking `pi.cmd` via `execFile` (Node.js v23+).
  Now uses `cmd.exe /c pi` wrapper on win32 to avoid the batch-file spawn issue.
## [0.1.0] - 2026-06-10

### Added

- Initial release of pi-twins — dual-model synthesis for Pi.
- `/twins:run` command: ask two models the same question and get a synthesized answer.
- `twins_run` tool: AI-accessible tool for twin model execution.
- `/twins:scan` command: display available models for configuration.
- `/twins:config` command: create or show `~/.pi/twins.yaml`.
- YAML configuration system with model pair definitions.
- Agent state machine for sequential model calling (model A → model B → synthesis).
- Error resilience: stale state timeout, model-not-found graceful fallback.

