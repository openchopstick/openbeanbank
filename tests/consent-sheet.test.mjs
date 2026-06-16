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
  "佣金",
  "返佣",
  "季度結算",
  "季度结算",
  "經紀商管理台",
  "经纪商管理台",
  "Commission",
  "Rebate",
  "Quarterly Settlement",
  "Broker Console",
  "BeanBank代",
  "BeanBank 代",
  "BeanBank接觸",
  "BeanBank 接触",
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

const requiredTradingScreens = [
  "bx-deposit-method",
  "bx-deposit-instructions",
  "bx-deposit-processing",
  "bx-deposit-complete",
  "bx-buy-btc",
  "bx-order-confirm",
  "bx-order-processing",
  "bx-trade-success",
];

for (const screen of requiredTradingScreens) {
  assert.equal(
    appSource.includes(screen),
    true,
    `Embedded trading flow should include screen: ${screen}`,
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

const requiredTradingCopy = [
  "入金金額",
  "法幣入金",
  "VA鏈上充值",
  "生成入金指引",
  "我已完成付款",
  "模擬到賬",
  "BeanExchange已確認到賬",
  "資金及交易由BeanExchange處理，BeanBank不接觸您的資金。",
  "買入BTC",
  "確認買入",
  "提交訂單",
  "正在完成資金清算及資產託管",
  "成功買入0.1 BTC",
  "已成交",
  "真實付款在此BeanExchange頁面之外發起，請使用您的銀行、FPS、付款渠道、錢包或其他平台完成。",
];

for (const copy of requiredTradingCopy) {
  assert.equal(
    appSource.includes(copy),
    true,
    `Embedded trading flow should include user copy: ${copy}`,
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

assert.match(
  appSource,
  /const \[depositAmountHkd, setDepositAmountHkd\] = useState\(DEFAULT_DEPOSIT_AMOUNT_HKD\);/,
  "Trading flow should keep editable deposit amount in local state.",
);

assert.match(
  appSource,
  /const DEFAULT_DEPOSIT_AMOUNT_HKD = 500000;[\s\S]*?const TRADE_AMOUNT_HKD = 490000;[\s\S]*?const TRADE_BTC_AMOUNT = 0\.1;/,
  "Trading flow should keep default deposit, trade amount, and BTC amount as explicit demo constants.",
);

assert.match(
  appSource,
  /const createDepositInstructions = \(method: DepositMethod, amount: number\) => \{[\s\S]*?setDepositMethod\(method\);[\s\S]*?setDepositAmountHkd\(amount\);[\s\S]*?setDepositStatus\("instructions"\);[\s\S]*?setScreen\("bx-deposit-instructions"\);[\s\S]*?\};/,
  "Deposit action should generate instructions instead of directly crediting balance.",
);

assert.match(
  appSource,
  /const completeDepositArrival = \(\) => \{[\s\S]*?setDepositStatus\("completed"\);[\s\S]*?setCashBalanceHkd\(\(balance\) => balance \+ depositAmountHkd\);[\s\S]*?setScreen\("bx-deposit-complete"\);[\s\S]*?\};/,
  "Balance should add funds only after BeanExchange confirms deposit arrival.",
);

assert.match(
  appSource,
  /const fillTradeOrder = \(\) => \{[\s\S]*?if \(cashBalanceHkd < TRADE_AMOUNT_HKD\) \{[\s\S]*?setScreen\("bx-buy-btc"\);[\s\S]*?return;[\s\S]*?\}[\s\S]*?setOrderStatus\("filled"\);[\s\S]*?setCashBalanceHkd\(\(balance\) => balance - TRADE_AMOUNT_HKD\);[\s\S]*?setBtcBalance\(\(balance\) => balance \+ TRADE_BTC_AMOUNT\);[\s\S]*?setTradeOrder\(\{[\s\S]*?status: "filled"[\s\S]*?\}\);[\s\S]*?setScreen\("bx-trade-success"\);[\s\S]*?\};/,
  "Filled order should update HKD balance, BTC balance, order record, and success screen.",
);

assert.match(
  appSource,
  /const proceedToOrderConfirm = \(\) => \{[\s\S]*?if \(cashBalanceHkd < TRADE_AMOUNT_HKD\) \{[\s\S]*?setScreen\("bx-buy-btc"\);[\s\S]*?return;[\s\S]*?\}[\s\S]*?setOrderStatus\("confirming"\);[\s\S]*?setScreen\("bx-order-confirm"\);[\s\S]*?\};/,
  "Order confirmation transition should guard against insufficient funds.",
);

assert.match(
  appSource,
  /const submitTradeOrder = \(\) => \{[\s\S]*?if \(cashBalanceHkd < TRADE_AMOUNT_HKD\) \{[\s\S]*?setScreen\("bx-buy-btc"\);[\s\S]*?return;[\s\S]*?\}[\s\S]*?setOrderStatus\("processing"\);[\s\S]*?setScreen\("bx-order-processing"\);[\s\S]*?\};/,
  "Order submission transition should guard against insufficient funds.",
);

assert.match(
  appSource,
  /const remainingAfterTrade = Math\.max\(cashBalanceHkd - TRADE_AMOUNT_HKD, 0\);[\s\S]*?disabled=\{cashBalanceHkd < TRADE_AMOUNT_HKD\}[\s\S]*?onClick=\{onSubmit\}[\s\S]*?\{t\("submitOrder"\)\}/,
  "Order confirmation screen should display non-negative remaining balance and disable submit when insufficient.",
);

assert.match(
  appSource,
  /const startBuyBTC = \(\) => \{[\s\S]*?setOrderStatus\("confirming"\);[\s\S]*?setScreen\("bx-buy-btc"\);[\s\S]*?\};/,
  "Buy action should route to the buy screen so insufficient users can see deposit guidance.",
);

assert.doesNotMatch(
  appSource,
  /const startBuyBTC = \(\) => \{[\s\S]*?cashBalanceHkd < TRADE_AMOUNT_HKD[\s\S]*?setScreen\("bx-deposit-method"\);[\s\S]*?\};/,
  "Buy action should not redirect insufficient users directly to deposit method.",
);

assert.match(
  appSource,
  /disabled=\{hasPendingActions\}[\s\S]*?onClick=\{onBuyBTCClick\}[\s\S]*?\{t\("buyBTC"\)\}/,
  "Trading home Buy BTC button should remain clickable after verification, even before deposit.",
);
