import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import assert from "node:assert/strict";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appSource = readFileSync(resolve(__dirname, "../src/app/App.tsx"), "utf8");

const forbiddenVisibleTerms = [
  "H5",
  "Link ID",
  "Client ID",
  "Redirect URL",
  "API Key",
  "Token",
  "OAuth",
  "VATP",
  "Omnibus",
  "Bank ID",
];

for (const term of forbiddenVisibleTerms) {
  assert.equal(
    appSource.includes(term),
    false,
    `Introducer embedded flow should not expose internal term: ${term}`,
  );
}

const removedKycSharingTerms = [
  "Bean Bank to share your KYC details",
  "由Bean Bank向BeanExchange分享",
  "Provided by Bean Bank",
  "由Bean Bank提供",
  "preFilled",
  "sharedByBeanBank",
  "consentToShare",
  "bean-consent",
  "ConsentSheet",
  "bx-kyc-verify-simple",
  "bx-kyc-verify-full",
  "bx-kyc-address",
  "bx-kyc-idv",
  "bx-kyc-liveness",
];

for (const term of removedKycSharingTerms) {
  assert.equal(
    appSource.includes(term),
    false,
    `Introducer flow should not keep old BeanBank KYC-sharing path: ${term}`,
  );
}

const forbiddenSheetClasses = [
  "h-[90%]",
  "rounded-t-3xl",
  "bg-black/20",
  "animate-slide-up",
];

for (const className of forbiddenSheetClasses) {
  assert.equal(
    appSource.includes(className),
    false,
    `BeanExchange service should be full-screen, not a bottom sheet: ${className}`,
  );
}

const requiredScreens = [
  "bx-register",
  "bx-identity",
  "bx-reviewing",
  "bx-account-ready",
];

for (const screen of requiredScreens) {
  assert.equal(
    appSource.includes(screen),
    true,
    `Introducer onboarding flow should include screen: ${screen}`,
  );
}

const requiredUserCopy = [
  "開始註冊",
  "提交個人資料",
  "提交認證",
  "正在進行合規檢查",
  "BeanExchange賬戶已開通",
  "您是透過BeanBank進入BeanExchange服務",
  "服務由BeanExchange提供",
];

for (const copy of requiredUserCopy) {
  assert.equal(
    appSource.includes(copy),
    true,
    `Introducer onboarding flow should include user copy: ${copy}`,
  );
}

assert.match(
  appSource,
  /const handleBannerClick = \(\) => \{[\s\S]*?setReferralSource\("BeanBank"\);[\s\S]*?openMiniApp\(accountOpened \? "bx-exchange" : "bx-welcome"\);[\s\S]*?\};/,
  "BeanBank entry should record referral source and open BeanExchange service.",
);

assert.match(
  appSource,
  /const completeComplianceReview = \(\) => \{[\s\S]*?setComplianceReviewComplete\(true\);[\s\S]*?setReferralLinked\(true\);[\s\S]*?setAccountOpened\(true\);[\s\S]*?setKycVerified\(true\);[\s\S]*?setPhoneEmailVerified\(true\);[\s\S]*?setCryptoAssessmentComplete\(true\);[\s\S]*?setScreen\("bx-account-ready"\);[\s\S]*?\};/,
  "Compliance completion should open the account, link referral source, and route to success.",
);

assert.match(
  appSource,
  /const readyToSubmit = Object\.values\(formData\)\.every\(\(value\) => value\.trim\(\)\.length > 0\);/,
  "Registration submit should stay disabled for whitespace-only values.",
);
