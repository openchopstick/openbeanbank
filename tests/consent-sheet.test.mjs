import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import assert from "node:assert/strict";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appSource = readFileSync(resolve(__dirname, "../src/app/App.tsx"), "utf8");

assert.match(
  appSource,
  /const continueDisabled = !accountOpened && !consent;/,
  "ConsentSheet should disable Continue until first-time users grant consent.",
);

assert.match(
  appSource,
  /disabled=\{continueDisabled\}/,
  "Continue button should use the native disabled attribute.",
);

assert.match(
  appSource,
  /onClick=\{\(\) => \{[\s\S]*?if \(continueDisabled\) return;[\s\S]*?onContinue\(\);[\s\S]*?\}\}/,
  "Continue button click handler should not continue while disabled.",
);
