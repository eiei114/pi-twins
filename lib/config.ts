import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { parse } from "yaml";
import { Check } from "typebox/schema";
import {
  SYNTHESIS_INSTRUCTIONS_MAX_LENGTH,
  SYNTHESIS_LANGUAGES,
  SYNTHESIS_MODES,
  TwinsConfigSchema,
  type TwinsConfig,
  DEFAULT_PAIR_NAME,
} from "./schema.ts";

const DEFAULT_CONFIG_DIR = join(homedir(), ".pi");
const DEFAULT_CONFIG_PATH = join(DEFAULT_CONFIG_DIR, "twins.yaml");

export class ConfigNotFoundError extends Error {
  readonly configPath: string;

  constructor(configPath: string) {
    super(formatConfigNotFoundMessage(configPath));
    this.name = "ConfigNotFoundError";
    this.configPath = configPath;
  }
}

function formatConfigNotFoundMessage(configPath: string): string {
  return [
    `pi-twins config not found at ${configPath}`,
    "",
    "Create ~/.pi/twins.yaml with model pairs, or run /twins:config to generate a template.",
    "Run /twins:scan to see available model IDs.",
    "",
    "Example:",
    "pairs:",
    "  default:",
    "    - anthropic/claude-sonnet-4",
    "    - google/gemini-2.5-pro",
  ].join("\n");
}

function formatValidationError(configPath: string, detail: string): string {
  return `Invalid pi-twins config at ${configPath}: ${detail}`;
}

function resolveConfigPath(configPath?: string): string {
  return configPath ?? DEFAULT_CONFIG_PATH;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Same shape rule `splitModelId` in lib/runner.ts applies: the id needs a
 * provider before the first slash and a model id after the last one. A deeper
 * slash inside the model segment stays valid.
 */
function isProviderModelId(modelId: string): boolean {
  const idx = modelId.indexOf("/");
  return idx !== -1 && idx !== 0 && modelId.lastIndexOf("/") !== modelId.length - 1;
}

/**
 * Reject a pair entry that is not a provider/model id at config load, before a
 * twin run starts. A pair that is not two strings keeps the schema error below,
 * so only well-formed tuples are inspected here.
 */
function validatePairModelIds(configPath: string, repairPath: string, parsed: unknown): void {
  if (!isObject(parsed) || !isObject(parsed.pairs)) return;

  for (const [pairName, pair] of Object.entries(parsed.pairs)) {
    if (!Array.isArray(pair) || pair.length !== 2) continue;
    if (!pair.every((modelId) => typeof modelId === "string")) continue;

    for (const [index, modelId] of pair.entries()) {
      if (isProviderModelId(modelId)) continue;
      throw new Error(
        formatValidationError(
          configPath,
          `expected "pairs.${pairName}[${index}]" to be a provider/model id, got "${modelId}". Run /twins:scan and update ${repairPath} with valid provider/model IDs.`,
        ),
      );
    }
  }
}

function validateSynthesisConfigDetails(configPath: string, parsed: unknown): void {
  if (!isObject(parsed) || !isObject(parsed.synthesis)) return;

  const { language, mode, instructions } = parsed.synthesis;
  if (
    language !== undefined
    && (typeof language !== "string" || !(SYNTHESIS_LANGUAGES as readonly string[]).includes(language))
  ) {
    throw new Error(
      formatValidationError(
        configPath,
        `expected "synthesis.language" to be one of: ${SYNTHESIS_LANGUAGES.join(", ")}`,
      ),
    );
  }

  if (mode !== undefined) {
    if (typeof mode !== "string") {
      throw new Error(formatValidationError(configPath, `expected "synthesis.mode" to be a string`));
    }
    if (!(SYNTHESIS_MODES as readonly string[]).includes(mode)) {
      throw new Error(
        formatValidationError(
          configPath,
          `expected "synthesis.mode" to be one of: ${SYNTHESIS_MODES.join(", ")}`,
        ),
      );
    }
  }

  if (instructions !== undefined && typeof instructions !== "string") {
    throw new Error(
      formatValidationError(configPath, `expected "synthesis.instructions" to be a string`),
    );
  }

  if (typeof instructions === "string" && instructions.length > SYNTHESIS_INSTRUCTIONS_MAX_LENGTH) {
    throw new Error(
      formatValidationError(
        configPath,
        `expected "synthesis.instructions" to be ${SYNTHESIS_INSTRUCTIONS_MAX_LENGTH} characters or fewer`,
      ),
    );
  }
}

/** Read and validate twins config from ~/.pi/twins.yaml (or an override path). */
export function loadConfig(configPath?: string): TwinsConfig {
  const path = resolveConfigPath(configPath);

  if (!existsSync(path)) {
    throw new ConfigNotFoundError(path);
  }

  let parsed: unknown;
  try {
    const raw = readFileSync(path, "utf-8");
    parsed = parse(raw);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(formatValidationError(path, `failed to parse YAML: ${msg}`));
  }

  validateSynthesisConfigDetails(path, parsed);

  const repairPath = configPath === undefined ? "~/.pi/twins.yaml" : path;

  validatePairModelIds(path, repairPath, parsed);

  if (!Check(TwinsConfigSchema, parsed)) {
    throw new Error(
      formatValidationError(
        path,
        `expected a "pairs" object mapping names to [modelA, modelB] tuples. Run /twins:scan and update ${repairPath} with valid provider/model IDs.`,
      ),
    );
  }

  if (Object.keys(parsed.pairs).length === 0) {
    throw new Error(
      formatValidationError(
        path,
        '"pairs" requires at least one named two-model pair. Run /twins:scan to find provider/model IDs, then add two IDs under a pair name in "pairs".',
      ),
    );
  }

  return parsed;
}

/** Get a specific pair by name, falling back to default. */
export function getPair(pairName?: string, configPath?: string): [string, string] {
  const config = loadConfig(configPath);
  const name = pairName || DEFAULT_PAIR_NAME;
  const pair = config.pairs[name];
  if (!pair) {
    throw new Error(
      `Pair "${name}" not found in config. Available: ${Object.keys(config.pairs).join(", ")}`,
    );
  }
  return pair;
}

/** Check if config file exists. */
export function configExists(configPath?: string): boolean {
  return existsSync(resolveConfigPath(configPath));
}

/** Get config file path for display. */
export function getConfigPath(configPath?: string): string {
  return resolveConfigPath(configPath);
}

/** Create default config file with a template. */
export function writeDefaultConfig(configPath: string = DEFAULT_CONFIG_PATH): void {
  const dir = dirname(configPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const template = `# pi-twins configuration
# Define model pairs to run in parallel.
pairs:
  default:
    - anthropic/claude-sonnet-4
    - google/gemini-2.5-pro
  coding:
    - anthropic/claude-sonnet-4
    - openai/gpt-4o

# Optional synthesis defaults. Omit this block to keep balanced synthesis.
# synthesis:
#   language: ja # ja | en (default: ja)
#   mode: balanced # balanced | decision | critique | concise
#   instructions: "Prefer concrete next steps when useful."
`;

  writeFileSync(configPath, template, "utf-8");
}
