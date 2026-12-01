import assert from "node:assert/strict";
import { mock, test } from "node:test";

const pair = ["test/model-a", "test/model-b"];

mock.module("../lib/config.ts", {
  exports: {
    ...await import("../lib/config.ts"),
    loadConfig: () => ({ pairs: { default: pair } }),
  },
});

mock.module("../lib/extension-helpers.ts", {
  exports: {
    ...await import("../lib/extension-helpers.ts"),
    ensureConfig: async () => true,
    selectPair: async () => ({ name: "default", pair }),
  },
});

mock.module("../lib/runner.ts", {
  exports: {
    ...await import("../lib/runner.ts"),
    runTwins: async () => ({
      modelA: pair[0],
      modelB: pair[1],
      prompt: "hello",
      responseA: "alpha",
      responseB: "beta",
    }),
    formatResponsesMarkdown: () => "both responses",
    buildSynthesisPrompt: () => "synthesis prompt",
    formatBothModelsFailedMessage: () => "Both models failed",
  },
});

const registerExtension = (await import("../extensions/index.ts")).default;

function makePi() {
  const commands = new Map();
  const messages = [];
  const userMessages = [];
  const pi = {
    registerCommand: (name, command) => commands.set(name, command),
    registerTool: () => {},
    sendMessage: (message) => messages.push(message),
    sendUserMessage: async (content, options) => {
      userMessages.push({ content, options });
    },
  };
  return { pi, commands, messages, userMessages };
}

function makeCtx() {
  const statuses = [];
  const workingMessages = [];
  return {
    statuses,
    workingMessages,
    ui: {
      input: async () => "compare these options",
      select: async () => "default",
      notify: () => {},
      setStatus: (_key, value) => statuses.push(value),
      setWorkingVisible: () => {},
      setWorkingMessage: (value) => workingMessages.push(value),
    },
    modelRegistry: {},
    signal: undefined,
  };
}

test("/twins:run completes with a neutral English message and unchanged details", async () => {
  const { pi, commands, messages, userMessages } = makePi();
  registerExtension(pi);

  const run = commands.get("twins:run");
  assert.ok(run, "/twins:run should be registered");

  await run.handler([], makeCtx());

  assert.equal(userMessages.length, 1, "/twins:run should send the synthesis prompt once");

  const doneMessage = messages.at(-1);
  assert.equal(doneMessage.customType, "twins");
  assert.equal(doneMessage.content, "Synthesis complete.");
  assert.deepEqual(doneMessage.details, { kind: "run", pair, phase: "done" });
  assert.ok(!doneMessage.content.includes("完了"), "completion message must not be Japanese-only");

  const responseMessage = messages.find((message) => message.details?.phase === "responses");
  assert.ok(responseMessage, "/twins:run should send the paired responses first");
  assert.deepEqual(responseMessage.details, { kind: "run", pair, phase: "responses" });
});
