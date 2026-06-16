# Introducer Embedded User Trading Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 OpenBeanBank demo 中实现终端用户在 BeanExchange 全屏服务内的入金指引、外部付款说明、到账确认、买入 BTC、订单处理和资产更新闭环。

**Architecture:** 继续沿用当前 Vite + React 单文件原型，把交易 demo 状态保存在 `App` 的本地 React state 中。BeanBank 只作为入口存在，交易、入金指引、到账确认、订单处理都在 BeanExchange 全屏容器内完成。测试继续使用 Node source-scan guardrail，守住用户不可见内部术语、佣金后台不进入用户页、以及关键交易页面和文案存在。

**Tech Stack:** React 18、TypeScript、Vite 6、Tailwind utility classes、Node `assert` source-scan 回归脚本。

---

## 文件结构

- Modify: `src/app/App.tsx`
  - 扩展 `Screen` union，加入入金和交易流程页面。
  - 新增交易 demo 常量、状态类型和本地 state。
  - 在 reset 中重置入金、余额、订单状态。
  - 给 `BXExchange` 增加余额、订单、入金入口、买入 BTC 入口。
  - 新增入金方式、入金指引、到账确认、入金完成、买入、订单确认、订单处理、交易成功组件。
  - 新增英文和繁中文案。
- Modify: `tests/consent-sheet.test.mjs`
  - 在现有开户 guardrail 基础上补充交易流程 guardrail。
  - 检查交易相关 screen、状态、关键文案存在。
  - 检查终端用户页不展示佣金、返佣、经纪商管理台等后台内容。
  - 检查入金文案说明真实付款在外部银行、付款渠道、钱包或其他平台发起。

---

### Task 1: 更新交易流程 guardrail 测试

**Files:**
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 扩展 forbiddenVisibleTerms**

在 `forbiddenVisibleTerms` 中保留现有内容，并追加合作方后台和误导性资金流文案：

```js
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
```

- [ ] **Step 2: 添加交易 screen 检查**

在 `requiredScreens` 断言之后添加：

```js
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
    `Introducer trading flow should include screen: ${screen}`,
  );
}
```

- [ ] **Step 3: 添加交易文案检查**

在 `requiredUserCopy` 断言之后添加：

```js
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
];

for (const copy of requiredTradingCopy) {
  assert.equal(
    appSource.includes(copy),
    true,
    `Introducer trading flow should include user copy: ${copy}`,
  );
}
```

- [ ] **Step 4: 添加状态与处理函数检查**

在文件末尾添加：

```js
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
  /const completeDepositArrival = \(\) => \{[\s\S]*?setDepositStatus\("completed"\);[\s\S]*?setCashBalanceHkd\(depositAmountHkd\);[\s\S]*?setScreen\("bx-deposit-complete"\);[\s\S]*?\};/,
  "Balance should update only after BeanExchange confirms deposit arrival.",
);

assert.match(
  appSource,
  /const fillTradeOrder = \(\) => \{[\s\S]*?setOrderStatus\("filled"\);[\s\S]*?setCashBalanceHkd\(\(balance\) => balance - TRADE_AMOUNT_HKD\);[\s\S]*?setBtcBalance\(\(balance\) => balance \+ TRADE_BTC_AMOUNT\);[\s\S]*?setTradeOrder\(\{[\s\S]*?status: "filled"[\s\S]*?\}\);[\s\S]*?setScreen\("bx-trade-success"\);[\s\S]*?\};/,
  "Filled order should update HKD balance, BTC balance, order record, and success screen.",
);
```

- [ ] **Step 5: 运行测试确认失败**

Run:

```bash
npm test
```

Expected before implementation:

```text
AssertionError [ERR_ASSERTION]: Introducer trading flow should include screen: bx-deposit-method
```

- [ ] **Step 6: 不提交红灯测试**

继续 Task 2 和 Task 3，直到测试变绿后再提交。

---

### Task 2: 增加交易状态、路由和处理函数

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 更新 import 图标**

将顶部 lucide import 替换为：

```tsx
import {
  ArrowRight,
  CheckCircle,
  ChevronRight,
  Copy,
  Globe,
  Home,
  Lock,
  Plus,
  Settings,
  TrendingUp,
  User,
  X,
} from "lucide-react";
```

- [ ] **Step 2: 扩展 Screen union**

将 `Screen` 类型替换为：

```ts
type Screen =
  | "bean-home"
  | "bean-settings"
  | "bx-welcome"
  | "bx-register"
  | "bx-identity"
  | "bx-reviewing"
  | "bx-account-ready"
  | "bx-exchange"
  | "bx-deposit-method"
  | "bx-deposit-instructions"
  | "bx-deposit-processing"
  | "bx-deposit-complete"
  | "bx-buy-btc"
  | "bx-order-confirm"
  | "bx-order-processing"
  | "bx-trade-success"
  | "bx-profile"
  | "bx-phone-email-verify"
  | "bx-crypto-assessment";
```

- [ ] **Step 3: 新增交易常量与类型**

在 `emptyRegistrationData` 后加入：

```ts
const DEFAULT_DEPOSIT_AMOUNT_HKD = 500000;
const TRADE_AMOUNT_HKD = 490000;
const TRADE_BTC_AMOUNT = 0.1;
const DEPOSIT_REFERENCE = "BX-DEP-20260616";

type DepositMethod = "fiat" | "va";
type DepositStatus = "idle" | "instructions" | "user_paid" | "pending" | "completed";
type OrderStatus = "idle" | "confirming" | "processing" | "filled";

interface TradeOrder {
  side: "buy";
  symbol: "BTC";
  pair: "BTC/HKD";
  btcAmount: number;
  hkdAmount: number;
  status: "filled";
}
```

- [ ] **Step 4: 增加 App state**

在 `kycData` state 之后加入：

```tsx
  const [cashBalanceHkd, setCashBalanceHkd] = useState(0);
  const [btcBalance, setBtcBalance] = useState(0);
  const [depositAmountHkd, setDepositAmountHkd] = useState(DEFAULT_DEPOSIT_AMOUNT_HKD);
  const [depositMethod, setDepositMethod] = useState<DepositMethod>("fiat");
  const [depositStatus, setDepositStatus] = useState<DepositStatus>("idle");
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("idle");
  const [tradeOrder, setTradeOrder] = useState<TradeOrder | null>(null);
```

- [ ] **Step 5: 更新 reset**

在 `handleReset` 中 `setKycData(emptyKYCData);` 后加入：

```tsx
    setCashBalanceHkd(0);
    setBtcBalance(0);
    setDepositAmountHkd(DEFAULT_DEPOSIT_AMOUNT_HKD);
    setDepositMethod("fiat");
    setDepositStatus("idle");
    setOrderStatus("idle");
    setTradeOrder(null);
```

- [ ] **Step 6: 添加入金和交易 handlers**

在 `enterTradingHome` 后、`completePhoneEmailVerification` 前加入：

```tsx
  const startDeposit = () => {
    setScreen("bx-deposit-method");
  };

  const createDepositInstructions = (method: DepositMethod, amount: number) => {
    setDepositMethod(method);
    setDepositAmountHkd(amount);
    setDepositStatus("instructions");
    setScreen("bx-deposit-instructions");
  };

  const markExternalPaymentComplete = () => {
    setDepositStatus("user_paid");
    setScreen("bx-deposit-processing");
  };

  const completeDepositArrival = () => {
    setDepositStatus("completed");
    setCashBalanceHkd(depositAmountHkd);
    setScreen("bx-deposit-complete");
  };

  const startBuyBTC = () => {
    if (cashBalanceHkd < TRADE_AMOUNT_HKD) {
      setScreen("bx-deposit-method");
      return;
    }
    setOrderStatus("confirming");
    setScreen("bx-buy-btc");
  };

  const proceedToOrderConfirm = () => {
    setOrderStatus("confirming");
    setScreen("bx-order-confirm");
  };

  const submitTradeOrder = () => {
    setOrderStatus("processing");
    setScreen("bx-order-processing");
  };

  const fillTradeOrder = () => {
    setOrderStatus("filled");
    setCashBalanceHkd((balance) => balance - TRADE_AMOUNT_HKD);
    setBtcBalance((balance) => balance + TRADE_BTC_AMOUNT);
    setTradeOrder({
      side: "buy",
      symbol: "BTC",
      pair: "BTC/HKD",
      btcAmount: TRADE_BTC_AMOUNT,
      hkdAmount: TRADE_AMOUNT_HKD,
      status: "filled",
    });
    setScreen("bx-trade-success");
  };

  const completeTradeFlow = () => {
    setScreen("bx-exchange");
  };
```

- [ ] **Step 7: 更新 `BXExchange` route props**

将 `screen === "bx-exchange"` 的 route 替换为：

```tsx
              {screen === "bx-exchange" && (
                <BXExchange
                  userName={language === "en" ? kycData.nameEn : kycData.nameZh}
                  kycVerified={kycVerified}
                  phoneEmailVerified={phoneEmailVerified}
                  cryptoAssessmentComplete={cryptoAssessmentComplete}
                  cashBalanceHkd={cashBalanceHkd}
                  btcBalance={btcBalance}
                  tradeOrder={tradeOrder}
                  onDepositClick={startDeposit}
                  onBuyBTCClick={startBuyBTC}
                  onPhoneEmailClick={() => setScreen("bx-phone-email-verify")}
                  onCryptoAssessmentClick={() => setScreen("bx-crypto-assessment")}
                  onProfileClick={() => setScreen("bx-profile")}
                  t={t}
                />
              )}
```

- [ ] **Step 8: 添加新 route 分支**

在 `bx-exchange` route 后、`bx-phone-email-verify` route 前加入：

```tsx
              {screen === "bx-deposit-method" && (
                <BXDepositMethod
                  initialAmount={depositAmountHkd}
                  onNext={createDepositInstructions}
                  t={t}
                />
              )}

              {screen === "bx-deposit-instructions" && (
                <BXDepositInstructions
                  amount={depositAmountHkd}
                  method={depositMethod}
                  reference={DEPOSIT_REFERENCE}
                  onPaid={markExternalPaymentComplete}
                  onBack={() => setScreen("bx-deposit-method")}
                  t={t}
                />
              )}

              {screen === "bx-deposit-processing" && (
                <BXDepositProcessing
                  amount={depositAmountHkd}
                  method={depositMethod}
                  status={depositStatus}
                  onNext={completeDepositArrival}
                  t={t}
                />
              )}

              {screen === "bx-deposit-complete" && (
                <BXDepositComplete
                  amount={depositAmountHkd}
                  cashBalanceHkd={cashBalanceHkd}
                  btcBalance={btcBalance}
                  onBuyBTC={startBuyBTC}
                  onHome={() => setScreen("bx-exchange")}
                  t={t}
                />
              )}

              {screen === "bx-buy-btc" && (
                <BXBuyBTC
                  cashBalanceHkd={cashBalanceHkd}
                  onNext={proceedToOrderConfirm}
                  onBack={() => setScreen("bx-exchange")}
                  t={t}
                />
              )}

              {screen === "bx-order-confirm" && (
                <BXOrderConfirm
                  cashBalanceHkd={cashBalanceHkd}
                  onSubmit={submitTradeOrder}
                  onBack={() => setScreen("bx-buy-btc")}
                  t={t}
                />
              )}

              {screen === "bx-order-processing" && (
                <BXOrderProcessing onNext={fillTradeOrder} t={t} />
              )}

              {screen === "bx-trade-success" && (
                <BXTradeSuccess
                  cashBalanceHkd={cashBalanceHkd}
                  btcBalance={btcBalance}
                  onComplete={completeTradeFlow}
                  t={t}
                />
              )}
```

- [ ] **Step 9: 更新 `BXExchange` signature**

将 `BXExchange` 参数和类型替换为：

```tsx
function BXExchange({
  userName,
  kycVerified,
  phoneEmailVerified,
  cryptoAssessmentComplete,
  cashBalanceHkd,
  btcBalance,
  tradeOrder,
  onDepositClick,
  onBuyBTCClick,
  onPhoneEmailClick,
  onCryptoAssessmentClick,
  onProfileClick,
  t,
}: {
  userName: string;
  kycVerified: boolean;
  phoneEmailVerified: boolean;
  cryptoAssessmentComplete: boolean;
  cashBalanceHkd: number;
  btcBalance: number;
  tradeOrder: TradeOrder | null;
  onDepositClick: () => void;
  onBuyBTCClick: () => void;
  onPhoneEmailClick: () => void;
  onCryptoAssessmentClick: () => void;
  onProfileClick: () => void;
  t: (key: string) => string;
}) {
  const hasPendingActions = !kycVerified || !phoneEmailVerified || !cryptoAssessmentComplete;
  const canTrade = !hasPendingActions && cashBalanceHkd >= TRADE_AMOUNT_HKD;
```

- [ ] **Step 10: 运行测试确认仍失败**

Run:

```bash
npm test
```

Expected:

```text
AssertionError [ERR_ASSERTION]: Introducer trading flow should include user copy: 入金金額
```

不要提交，继续 Task 3。

---

### Task 3: 实现交易页面组件和文案

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 添加金额格式化 helper**

在 `MiniAppContainer` 之前加入：

```tsx
function formatHkd(amount: number) {
  return `HKD ${amount.toLocaleString("en-US")}`;
}
```

- [ ] **Step 2: 替换 `BXExchange` return 内资产区和操作区**

在 `BXExchange` 中，将 Balance Overview 内的固定 `0.00` 与入金按钮替换为：

```tsx
        <div className="bg-gradient-to-r from-[#F0B90B] to-[#F8D12F] rounded-lg p-3">
          <p className="text-xs text-black/60 mb-0.5">{t("totalBalance")}</p>
          <h2 className="text-2xl font-bold text-black mb-2">
            {cashBalanceHkd.toLocaleString("en-US")}
            <span className="text-sm font-normal"> HKD</span>
          </h2>
          <div className="grid grid-cols-2 gap-2 text-xs text-black/70 mb-3">
            <div>
              <p>{t("hkdAvailable")}</p>
              <p className="font-semibold text-black">{formatHkd(cashBalanceHkd)}</p>
            </div>
            <div>
              <p>{t("btcBalance")}</p>
              <p className="font-semibold text-black">{btcBalance.toFixed(1)} BTC</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onDepositClick}
              disabled={hasPendingActions}
              className="flex-1 bg-black text-white text-xs font-medium py-2 rounded disabled:opacity-50"
            >
              {t("deposit")}
            </button>
            <button
              onClick={onBuyBTCClick}
              disabled={hasPendingActions || !canTrade}
              className="flex-1 bg-white text-black text-xs font-medium py-2 rounded disabled:opacity-50"
            >
              {t("buyBTC")}
            </button>
          </div>
        </div>
```

在 pending actions banner 后加入边界提示：

```tsx
        {!hasPendingActions && (
          <div className="bg-blue-50 border-y border-blue-100 px-4 py-2.5">
            <p className="text-xs text-blue-900 leading-relaxed">{t("fundsHandledByBX")}</p>
          </div>
        )}
```

在 Market Section 前加入最近订单区：

```tsx
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">{t("recentOrders")}</h3>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3">
            {tradeOrder ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{t("buyBTC")}</p>
                  <p className="text-xs text-gray-500">0.1 BTC · HKD 490,000</p>
                </div>
                <span className="text-xs font-semibold text-emerald-600">{t("filled")}</span>
              </div>
            ) : (
              <p className="text-sm text-gray-500">{t("noRecentOrders")}</p>
            )}
          </div>
        </div>
```

- [ ] **Step 3: 添加入金方式组件**

在 `BXExchange` 组件结束后、`BXPhoneEmailVerify` 前加入：

```tsx
function BXDepositMethod({
  initialAmount,
  onNext,
  t,
}: {
  initialAmount: number;
  onNext: (method: DepositMethod, amount: number) => void;
  t: (key: string) => string;
}) {
  const [amount, setAmount] = useState(String(initialAmount));
  const [method, setMethod] = useState<DepositMethod>("fiat");
  const parsedAmount = Number(amount.replace(/,/g, ""));
  const canContinue = Number.isFinite(parsedAmount) && parsedAmount > 0;

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("depositFunds")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("depositAmountIntro")}</p>

        <label className="block mb-5">
          <span className="block text-xs font-medium text-gray-600 mb-1.5">{t("depositAmount")}</span>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-3 bg-white border border-gray-200 rounded-lg text-base text-gray-900 focus:border-[#5856d6] focus:outline-none focus:ring-2 focus:ring-[#5856d6]/20"
          />
        </label>

        <div className="space-y-3">
          {[
            { value: "fiat" as DepositMethod, title: t("fiatDeposit"), desc: t("fiatDepositDesc") },
            { value: "va" as DepositMethod, title: t("vaDeposit"), desc: t("vaDepositDesc") },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setMethod(option.value)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                method === option.value ? "border-[#5856d6] bg-[#5856d6]/5" : "border-gray-200 bg-white"
              }`}
            >
              <p className="text-sm font-semibold text-gray-900">{option.title}</p>
              <p className="text-xs text-gray-500 mt-1">{option.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={() => onNext(method, parsedAmount)}
          disabled={!canContinue}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("generateDepositInstructions")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 添加入金指引组件**

加入：

```tsx
function BXDepositInstructions({
  amount,
  method,
  reference,
  onPaid,
  onBack,
  t,
}: {
  amount: number;
  method: DepositMethod;
  reference: string;
  onPaid: () => void;
  onBack: () => void;
  t: (key: string) => string;
}) {
  const isFiat = method === "fiat";

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-5 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("depositInstructions")}</h2>
        <p className="text-sm text-gray-600 mb-5">{isFiat ? t("fiatInstructionIntro") : t("vaInstructionIntro")}</p>

        <div className="space-y-3">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("depositAmount")}</p>
            <p className="text-lg font-bold text-gray-900">{formatHkd(amount)}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{isFiat ? t("recipient") : t("custodyWallet")}</p>
            <p className="text-sm font-semibold text-gray-900">BeanExchange</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">{t("referenceNumber")}</p>
                <p className="text-sm font-mono font-semibold text-gray-900">{reference}</p>
              </div>
              <Copy className="w-4 h-4 text-gray-400" />
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-xs text-blue-900 leading-relaxed">{t("externalPaymentNote")}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-xs text-amber-800 leading-relaxed">{t("fundsHandledByBX")}</p>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onPaid}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {isFiat ? t("paymentCompleted") : t("transferCompleted")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: 添加到账处理和完成组件**

加入：

```tsx
function BXDepositProcessing({
  amount,
  method,
  status,
  onNext,
  t,
}: {
  amount: number;
  method: DepositMethod;
  status: DepositStatus;
  onNext: () => void;
  t: (key: string) => string;
}) {
  const destination = method === "fiat" ? t("trustAccount") : t("custodyWallet");
  const steps = [
    t("instructionsGenerated"),
    t("externalPaymentSubmitted"),
    t("bxConfirmingArrival"),
    method === "fiat" ? t("fiatToTrustAccount") : t("vaToCustodyWallet"),
  ];

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("confirmingDeposit")}</h2>
        <p className="text-sm text-gray-600 mb-5">{formatHkd(amount)} · {destination}</p>
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4">
              <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm font-semibold">
                {index + 1}
              </div>
              <p className="text-sm text-gray-900 font-medium">{step}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-4">{status === "user_paid" ? t("demoArrivalNote") : t("pleaseWait")}</p>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onNext}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("simulateArrival")}
        </button>
      </div>
    </div>
  );
}

function BXDepositComplete({
  amount,
  cashBalanceHkd,
  btcBalance,
  onBuyBTC,
  onHome,
  t,
}: {
  amount: number;
  cashBalanceHkd: number;
  btcBalance: number;
  onBuyBTC: () => void;
  onHome: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8">
        <CheckCircle className="w-16 h-16 text-emerald-500 mb-5" />
        <h2 className="text-2xl font-bold text-[#1a1a2e] mb-2">{t("depositArrived")}</h2>
        <p className="text-sm text-gray-600 mb-5">{formatHkd(amount)}</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("hkdAvailable")}</p>
            <p className="text-sm font-semibold text-gray-900">{formatHkd(cashBalanceHkd)}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("btcBalance")}</p>
            <p className="text-sm font-semibold text-gray-900">{btcBalance.toFixed(1)} BTC</p>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200 space-y-2">
        <button
          onClick={onBuyBTC}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("goBuyBTC")}
        </button>
        <button
          onClick={onHome}
          className="w-full py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold text-sm"
        >
          {t("backToTradingHome")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: 添加买入和订单组件**

加入：

```tsx
function BXBuyBTC({
  cashBalanceHkd,
  onNext,
  onBack,
  t,
}: {
  cashBalanceHkd: number;
  onNext: () => void;
  onBack: () => void;
  t: (key: string) => string;
}) {
  const insufficient = cashBalanceHkd < TRADE_AMOUNT_HKD;

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-5 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("buyBTC")}</h2>
        <p className="text-sm text-gray-600 mb-5">BTC / HKD</p>
        <div className="space-y-3">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("buyAmount")}</p>
            <p className="text-lg font-bold text-gray-900">0.1 BTC</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("estimatedPayment")}</p>
            <p className="text-lg font-bold text-gray-900">HKD 490,000</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("availableBalance")}</p>
            <p className="text-sm font-semibold text-gray-900">{formatHkd(cashBalanceHkd)}</p>
          </div>
          {insufficient && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-xs text-amber-800">{t("depositFirst")}</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onNext}
          disabled={insufficient}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("confirmBuy")}
        </button>
      </div>
    </div>
  );
}

function BXOrderConfirm({
  cashBalanceHkd,
  onSubmit,
  onBack,
  t,
}: {
  cashBalanceHkd: number;
  onSubmit: () => void;
  onBack: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-5 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-5">{t("orderConfirmation")}</h2>
        <div className="space-y-3">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("tradingPair")}</p>
            <p className="text-sm font-semibold text-gray-900">BTC / HKD</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("buyAmount")}</p>
            <p className="text-sm font-semibold text-gray-900">0.1 BTC</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("paymentAmount")}</p>
            <p className="text-sm font-semibold text-gray-900">HKD 490,000</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("remainingAfterTrade")}</p>
            <p className="text-sm font-semibold text-gray-900">{formatHkd(cashBalanceHkd - TRADE_AMOUNT_HKD)}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-xs text-amber-800 leading-relaxed">{t("orderRiskWarning")}</p>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200 space-y-2">
        <button
          onClick={onSubmit}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("submitOrder")}
        </button>
        <button
          onClick={onBack}
          className="w-full py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold text-sm"
        >
          {t("editOrder")}
        </button>
      </div>
    </div>
  );
}

function BXOrderProcessing({
  onNext,
  t,
}: {
  onNext: () => void;
  t: (key: string) => string;
}) {
  const steps = [
    t("orderSubmitted"),
    t("bxProcessingOrder"),
    t("settlementAndCustody"),
    t("tradeSuccessful"),
  ];

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("processingOrder")}</h2>
        <p className="text-sm text-gray-600 mb-5">BTC / HKD · 0.1 BTC</p>
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4">
              <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm font-semibold">
                {index + 1}
              </div>
              <p className="text-sm text-gray-900 font-medium">{step}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onNext}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("completeOrder")}
        </button>
      </div>
    </div>
  );
}

function BXTradeSuccess({
  cashBalanceHkd,
  btcBalance,
  onComplete,
  t,
}: {
  cashBalanceHkd: number;
  btcBalance: number;
  onComplete: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8">
        <CheckCircle className="w-16 h-16 text-emerald-500 mb-5" />
        <h2 className="text-2xl font-bold text-[#1a1a2e] mb-2">{t("tradeSuccessTitle")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("tradeSuccessIntro")}</p>
        <div className="space-y-3">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{t("bought")}</p>
            <p className="text-lg font-bold text-gray-900">0.1 BTC</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1">{t("hkdAvailable")}</p>
              <p className="text-sm font-semibold text-gray-900">{formatHkd(cashBalanceHkd)}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1">{t("btcBalance")}</p>
              <p className="text-sm font-semibold text-gray-900">{btcBalance.toFixed(1)} BTC</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onComplete}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("complete")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: 添加英文翻译**

在英文 `// Exchange` 区域加入：

```ts
    hkdAvailable: "HKD Available",
    btcBalance: "BTC Balance",
    fundsHandledByBX: "Funds and trading are handled by BeanExchange. BeanBank does not touch your funds.",
    recentOrders: "Recent Orders",
    noRecentOrders: "No recent orders",
    buyBTC: "Buy BTC",
    filled: "Filled",
    depositFunds: "Deposit Funds",
    depositAmountIntro: "Enter an amount and generate instructions. Payment is made from your own bank, payment channel, wallet, or other platform.",
    depositAmount: "Deposit Amount",
    fiatDeposit: "Fiat Deposit",
    fiatDepositDesc: "Generate bank or payment-channel instructions for HKD deposit.",
    vaDeposit: "VA On-chain Deposit",
    vaDepositDesc: "Generate wallet instructions for a virtual asset deposit.",
    generateDepositInstructions: "Generate Deposit Instructions",
    depositInstructions: "Deposit Instructions",
    fiatInstructionIntro: "Use your bank or payment channel to send funds to BeanExchange.",
    vaInstructionIntro: "Use your own wallet or another platform to send assets to BeanExchange.",
    recipient: "Recipient",
    custodyWallet: "Custody Wallet",
    referenceNumber: "Reference Number",
    externalPaymentNote: "The actual payment is initiated outside this BeanExchange page. This page does not debit your account directly.",
    paymentCompleted: "I Have Completed Payment",
    transferCompleted: "I Have Completed Transfer",
    trustAccount: "Exchange trust account",
    instructionsGenerated: "Deposit instructions generated",
    externalPaymentSubmitted: "Payment submitted outside BeanExchange",
    bxConfirmingArrival: "BeanExchange is confirming arrival",
    fiatToTrustAccount: "Fiat funds will enter BeanExchange trust account",
    vaToCustodyWallet: "Assets will enter BeanExchange custody wallet",
    confirmingDeposit: "Confirming Deposit",
    demoArrivalNote: "Demo mode: use the button below to simulate arrival confirmation.",
    simulateArrival: "Simulate Arrival",
    depositArrived: "BeanExchange has confirmed arrival",
    goBuyBTC: "Go Buy BTC",
    backToTradingHome: "Back to Trading Home",
    buyAmount: "Buy Amount",
    estimatedPayment: "Estimated Payment",
    availableBalance: "Available Balance",
    depositFirst: "Please deposit funds before buying BTC.",
    confirmBuy: "Confirm Buy",
    orderConfirmation: "Order Confirmation",
    tradingPair: "Trading Pair",
    paymentAmount: "Payment Amount",
    remainingAfterTrade: "Remaining After Trade",
    orderRiskWarning: "Virtual asset prices may fluctuate. Once filled, this order cannot be reversed.",
    submitOrder: "Submit Order",
    editOrder: "Edit Order",
    orderSubmitted: "Order submitted",
    bxProcessingOrder: "BeanExchange is processing the order",
    settlementAndCustody: "Completing fund settlement and asset custody",
    tradeSuccessful: "Trade successful",
    processingOrder: "Processing Order",
    completeOrder: "Complete Order",
    tradeSuccessTitle: "Successfully bought 0.1 BTC",
    tradeSuccessIntro: "BeanExchange has completed the order, settlement, and custody update.",
    bought: "Bought",
```

- [ ] **Step 8: 添加繁中翻译**

在繁中 `// Exchange` 区域加入：

```ts
    hkdAvailable: "HKD可用餘額",
    btcBalance: "BTC餘額",
    fundsHandledByBX: "資金及交易由BeanExchange處理，BeanBank不接觸您的資金。",
    recentOrders: "最近訂單",
    noRecentOrders: "暫無訂單",
    buyBTC: "買入BTC",
    filled: "已成交",
    depositFunds: "入金",
    depositAmountIntro: "輸入金額並生成入金指引。付款需由您的銀行、付款渠道、錢包或其他平台發起。",
    depositAmount: "入金金額",
    fiatDeposit: "法幣入金",
    fiatDepositDesc: "生成港元入金的銀行或付款渠道指引。",
    vaDeposit: "VA鏈上充值",
    vaDepositDesc: "生成虛擬資產充值的錢包指引。",
    generateDepositInstructions: "生成入金指引",
    depositInstructions: "入金指引",
    fiatInstructionIntro: "請使用您的銀行或付款渠道向BeanExchange付款。",
    vaInstructionIntro: "請使用您自己的錢包或其他平台向BeanExchange轉賬。",
    recipient: "收款方",
    custodyWallet: "託管錢包",
    referenceNumber: "參考編號",
    externalPaymentNote: "真實付款在此BeanExchange頁面之外發起。本頁面不會直接從您的賬戶扣款。",
    paymentCompleted: "我已完成付款",
    transferCompleted: "我已完成轉賬",
    trustAccount: "交易所信託賬戶",
    instructionsGenerated: "已生成入金指引",
    externalPaymentSubmitted: "已在BeanExchange之外提交付款",
    bxConfirmingArrival: "BeanExchange正在確認到賬",
    fiatToTrustAccount: "法幣資金將進入BeanExchange信託賬戶",
    vaToCustodyWallet: "資產將進入BeanExchange託管錢包",
    confirmingDeposit: "正在確認入金",
    demoArrivalNote: "Demo模式：使用下方按鈕模擬到賬確認。",
    simulateArrival: "模擬到賬",
    depositArrived: "BeanExchange已確認到賬",
    goBuyBTC: "去買入BTC",
    backToTradingHome: "返回交易首頁",
    buyAmount: "買入數量",
    estimatedPayment: "預計支付",
    availableBalance: "可用餘額",
    depositFirst: "請先入金再買入BTC。",
    confirmBuy: "確認買入",
    orderConfirmation: "訂單確認",
    tradingPair: "交易對",
    paymentAmount: "支付金額",
    remainingAfterTrade: "交易後餘額",
    orderRiskWarning: "虛擬資產價格可能波動，訂單成交後不可撤回。",
    submitOrder: "提交訂單",
    editOrder: "返回修改",
    orderSubmitted: "訂單已提交",
    bxProcessingOrder: "BeanExchange正在處理訂單",
    settlementAndCustody: "正在完成資金清算及資產託管",
    tradeSuccessful: "交易成功",
    processingOrder: "訂單處理中",
    completeOrder: "完成訂單",
    tradeSuccessTitle: "成功買入0.1 BTC",
    tradeSuccessIntro: "BeanExchange已完成訂單、清算及託管更新。",
    bought: "已買入",
```

- [ ] **Step 9: 运行测试和构建**

Run:

```bash
npm test
npm run build
```

Expected:

```text
> openbeanbank@0.1.0 test
> node tests/consent-sheet.test.mjs

✓ built in
```

- [ ] **Step 10: 提交实现**

```bash
git add src/app/App.tsx tests/consent-sheet.test.mjs
git commit -m "feat: add embedded user trading flow"
```

---

### Task 4: 最终验证和源码扫描

**Files:**
- Modify: none

- [ ] **Step 1: 运行测试**

Run:

```bash
npm test
```

Expected:

```text
> openbeanbank@0.1.0 test
> node tests/consent-sheet.test.mjs
```

- [ ] **Step 2: 运行构建**

Run:

```bash
npm run build
```

Expected:

```text
✓ built in
```

- [ ] **Step 3: 扫描用户不可见内容**

Run:

```bash
rg -n "H5|Link ID|Client ID|API Key|Token|OAuth|VATP|Omnibus|Bank ID|佣金|返佣|季度結算|季度结算|經紀商管理台|经纪商管理台|Commission|Rebate|Quarterly Settlement|Broker Console|由Bean Bank提供|Provided by Bean Bank|consentToShare|sharedByBeanBank|preFilled|h-\\[90%\\]|rounded-t-3xl|bg-black/20|animate-slide-up" src/app/App.tsx
```

Expected:

```text
```

No output.

- [ ] **Step 4: 检查交易流程源码锚点**

Run:

```bash
rg -n "bx-deposit-method|bx-deposit-instructions|bx-deposit-processing|bx-deposit-complete|bx-buy-btc|bx-order-confirm|bx-order-processing|bx-trade-success|depositAmountHkd|createDepositInstructions|completeDepositArrival|fillTradeOrder" src/app/App.tsx
```

Expected output includes all listed screens and handlers.

- [ ] **Step 5: 检查工作区和提交**

Run:

```bash
git status --short --branch
git log --oneline -8
```

Expected:

```text
## feature/h5-flow-update
```

最近提交应包含：

```text
feat: add embedded user trading flow
docs: clarify deposit instruction flow
docs: specify introducer embedded user trading flow
```

---

## 自检

- Spec 覆盖：
  - 终端用户只做入金和买入 BTC：Task 2、Task 3。
  - 入金金额可编辑：Task 2、Task 3。
  - 生成入金指引，不直接扣款：Task 1、Task 3。
  - 真实付款在银行、付款渠道、钱包或其他平台侧发起：Task 1、Task 3。
  - BeanBank 不接触资金：Task 1、Task 3。
  - 到账后才更新余额：Task 1、Task 2。
  - 下单、订单确认、订单处理、交易成功和资产更新：Task 1、Task 2、Task 3。
  - 不展示佣金、返佣、季度结算、经纪商管理台：Task 1、Task 4。
  - 不展示 H5、Link ID、API Key 等内部术语：Task 1、Task 4。
- 占位符检查：
  - 本计划不包含延后实现描述。
- 类型一致性：
  - `DepositMethod` 用于入金方式 state、`createDepositInstructions`、入金指引和处理组件。
  - `depositAmountHkd` 用于金额输入、入金指引、到账确认和余额更新。
  - `cashBalanceHkd` 和 `btcBalance` 用于首页、入金完成、买入页和交易成功页。
  - `TradeOrder` 用于最近订单显示和成交记录。
