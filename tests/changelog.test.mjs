import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const changelog = (await readFile(new URL("../CHANGELOG.md", import.meta.url), "utf8")).replace(/\r\n/g, "\n");

function parseSections(text) {
  const sections = [];
  let current = null;
  for (const line of text.split("\n")) {
    const heading = /^## (.+)$/.exec(line);
    if (heading) {
      const released = /^\[([^ \]]+)\]/.exec(heading[1].trim());
      current = { name: released ? released[1] : heading[1].trim(), entries: [] };
      sections.push(current);
      continue;
    }
    const entry = /^- (.+)$/.exec(line);
    if (entry && current) {
      current.entries.push(entry[1].trim());
    }
  }
  return sections;
}

const sections = parseSections(changelog);

test("CHANGELOG documents a section for the package version", () => {
  assert.ok(
    sections.some((section) => section.name === packageJson.version),
    `CHANGELOG.md needs a "## [${packageJson.version}]" section for package.json version ${packageJson.version}`,
  );
});

test("Unreleased does not repeat an entry a released section already documents", () => {
  const unreleased = sections.find((section) => section.name === "Unreleased");
  const releasedEntries = new Set(
    sections
      .filter((section) => section.name !== "Unreleased")
      .flatMap((section) => section.entries),
  );
  const duplicated = (unreleased?.entries ?? []).filter((entry) => releasedEntries.has(entry));
  assert.deepEqual(
    duplicated,
    [],
    `released entries must move out of "## Unreleased": ${duplicated.join(" / ")}`,
  );
});
