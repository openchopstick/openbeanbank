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

assert.match(
  appSource,
  /const handleOpenAccount = \(\) => \{[\s\S]*?setKycData\(beanBankKYCData\);[\s\S]*?setScreen\("bx-kyc-verify-simple"\);[\s\S]*?\};/,
  "Opening a BeanExchange account should first confirm Bean Bank-provided KYC details.",
);

const handleOpenAccountSource = appSource.match(
  /const handleOpenAccount = \(\) => \{[\s\S]*?\n  \};/,
)?.[0];

assert.ok(
  handleOpenAccountSource,
  "App should define a handleOpenAccount function.",
);

assert.match(
  handleOpenAccountSource,
  /setKycData\(beanBankKYCData\);[\s\S]*?setScreen\("bx-kyc-verify-simple"\);/,
  "handleOpenAccount should populate Bean Bank KYC data before routing to KYC confirmation.",
);

assert.doesNotMatch(
  handleOpenAccountSource,
  /setAccountOpened\(true\)/,
  "Opening a BeanExchange account should not mark the service opened before KYC completion.",
);

assert.doesNotMatch(
  handleOpenAccountSource,
  /setScreen\("bx-exchange"\);/,
  "handleOpenAccount should not route directly to the BeanExchange trading home.",
);

assert.match(
  appSource,
  /const completeLivenessCheck = \(\) => \{[\s\S]*?setKycVerified\(true\);[\s\S]*?setAccountOpened\(true\);[\s\S]*?setScreen\("bx-exchange"\);[\s\S]*?\};/,
  "Completing liveness should mark the BeanExchange service opened before entering exchange.",
);

const forbiddenVisibleTerms = [
  "H5",
  "Client ID",
  "Redirect URL",
  "API Key",
  "Link ID",
  "Token",
  "Bank ID: bb",
];

for (const term of forbiddenVisibleTerms) {
  assert.equal(
    appSource.includes(term),
    false,
    `Embedded H5 user flow should not expose technical term: ${term}`,
  );
}

const requiredServiceTerms = [
  "Enter BeanExchange service",
  "由BeanExchange提供的服務",
  "BeanExchange服務已開通",
  "由Bean Bank提供",
];

for (const term of requiredServiceTerms) {
  assert.equal(
    appSource.includes(term),
    true,
    `Embedded flow should include user-facing service copy: ${term}`,
  );
}
