# Embedded H5 Referral Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 OpenBeanBank demo 改成只表达 BeanBank 嵌入 BeanExchange 服务的终端用户导流流程。

**Architecture:** 继续沿用现有 Vite + React 单文件原型，使用本地 React state 驱动 BeanBank 首页、同意弹层、BeanExchange 服务开户/KYC/交易首页。新增和调整的逻辑都留在 `src/app/App.tsx`，测试使用现有 Node source-scan 回归脚本，避免为原型引入新的测试框架。

**Tech Stack:** React 18、TypeScript、Vite 6、Tailwind utility classes、Node `assert` 回归脚本。

---

## 文件结构

- Modify: `package.json`
  - 保留 `npm test`，执行 `node tests/consent-sheet.test.mjs`。
- Modify: `src/app/App.tsx`
  - 调整 BeanBank 首页 banner 文案和已开通状态。
  - 保留同意开关控制 “确定，继续” 按钮禁用状态。
  - 移除 BeanExchange 欢迎页中的 `Bank ID` / `Client ID` 技术展示。
  - 调整同意弹层、欢迎页、KYC 确认页、profile 的文案，使其只表达 BeanExchange 服务，不向终端用户展示 H5 术语。
- Modify: `tests/consent-sheet.test.mjs`
  - 保留同意按钮禁用回归检查。
  - 增加用户可见技术术语排除检查。
  - 增加嵌入 H5 关键文案检查。

---

### Task 1: 锁定同意弹层按钮门槛

**Files:**
- Modify: `package.json`
- Modify: `src/app/App.tsx`
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 写失败测试**

在 `tests/consent-sheet.test.mjs` 中确保包含以下断言：

```js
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
```

- [ ] **Step 2: 运行测试确认失败**

Run:

```bash
npm test
```

Expected before implementation:

```text
AssertionError [ERR_ASSERTION]: ConsentSheet should disable Continue until first-time users grant consent.
```

- [ ] **Step 3: 实现最小代码**

在 `src/app/App.tsx` 的 `ConsentSheet` 组件 props 之后加入：

```tsx
  const continueDisabled = !accountOpened && !consent;
```

将 “确定，继续” 按钮替换为：

```tsx
          <button
            onClick={() => {
              if (continueDisabled) return;
              onContinue();
            }}
            disabled={continueDisabled}
            className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-colors ${
              continueDisabled
                ? "bg-[#d1d1d6] text-white cursor-not-allowed"
                : "bg-[#0A4DA2] text-white"
            }`}
          >
            {accountOpened ? t("go") : t("okContinue")}
          </button>
```

在 `package.json` 的 `scripts` 中保留：

```json
    "test": "node tests/consent-sheet.test.mjs"
```

- [ ] **Step 4: 运行测试确认通过**

Run:

```bash
npm test
```

Expected:

```text
> openbeanbank@0.1.0 test
> node tests/consent-sheet.test.mjs
```

- [ ] **Step 5: 提交**

```bash
git add package.json src/app/App.tsx tests/consent-sheet.test.mjs
git commit -m "fix: require consent before entering h5 flow"
```

---

### Task 2: 写嵌入服务模式文案与排除项测试

**Files:**
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 写失败测试**

将 `tests/consent-sheet.test.mjs` 扩展为：

```js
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
```

- [ ] **Step 2: 运行测试确认失败**

Run:

```bash
npm test
```

Expected before implementation:

```text
AssertionError [ERR_ASSERTION]: Embedded H5 user flow should not expose technical term: Client ID
```

- [ ] **Step 3: 不改生产代码，只确认测试红灯**

如果失败信息不是 `H5`、`Client ID`、`Bank ID: bb` 或缺少服务文案，先修正测试文本中的拼写，保持断言检查的是 `src/app/App.tsx` 中真实可见文案。

- [ ] **Step 4: 保持测试未提交**

不要提交这个红灯测试。继续执行 Task 3，在同一轮把文案和界面改到测试通过后再提交。

---

### Task 3: 调整 BeanBank 首页、同意弹层和 BeanExchange 服务文案

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 更新 BeanBankHome props**

将 `BeanBankHome` 调用处改成传入 `beanExchangeOpened={accountOpened}`。两个调用处都要改：

```tsx
            <BeanBankHome
              language={language}
              setLanguage={setLanguage}
              beanExchangeOpened={accountOpened}
              onBannerClick={handleBannerClick}
              onSettingsClick={() => setScreen("bean-settings")}
              t={t}
            />
```

```tsx
                <BeanBankHome
                  language={language}
                  setLanguage={setLanguage}
                  beanExchangeOpened={accountOpened}
                  onBannerClick={handleBannerClick}
                  onSettingsClick={() => setScreen("bean-settings")}
                  t={t}
                />
```

将 `BeanBankHome` 函数签名改为：

```tsx
function BeanBankHome({
  language,
  setLanguage,
  beanExchangeOpened,
  onBannerClick,
  onSettingsClick,
  t,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
  beanExchangeOpened: boolean;
  onBannerClick: () => void;
  onSettingsClick: () => void;
  t: (key: string) => string;
}) {
```

- [ ] **Step 2: 更新 banner UI**

将 BeanExchange Banner 的内部内容替换为：

```tsx
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-semibold text-white">
              {beanExchangeOpened ? t("beanExchangeOpened") : t("tradeCryptoNow")}
            </h3>
            <ChevronRight className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm text-white/80">
            {beanExchangeOpened ? t("enterBeanExchangeService") : t("serviceProvidedBy")}
          </p>
```

- [ ] **Step 3: 更新中英文翻译**

在英文 Bean Bank 翻译中替换/增加：

```ts
    tradeCryptoNow: "Open BeanExchange virtual asset trading service",
    serviceProvidedBy: "Service provided by BeanExchange",
    beanExchangeOpened: "BeanExchange service opened",
    enterBeanExchangeService: "Enter BeanExchange service",
```

在繁中 Bean Bank 翻译中替换/增加：

```ts
    tradeCryptoNow: "開通BeanExchange虛擬資產交易服務",
    serviceProvidedBy: "由BeanExchange提供的服務",
    beanExchangeOpened: "BeanExchange服務已開通",
    enterBeanExchangeService: "進入BeanExchange服務",
```

- [ ] **Step 4: 更新同意弹层翻译**

在英文 Consent 翻译中替换：

```ts
    leavingBeanBank: "Enter BeanExchange service",
    redirectNotice:
      "You are entering a service provided by BeanExchange. BeanExchange will provide account opening, virtual asset risk disclosure, and trading services.",
    consentToShare:
      "We'd like your consent for Bean Bank to share your KYC details with BeanExchange to provide this service.",
    redirectingToBX: "Enter BeanExchange service",
    simpleRedirectNotice: "You are entering the BeanExchange service.",
```

在繁中 Consent 翻译中替换：

```ts
    leavingBeanBank: "進入BeanExchange服務",
    redirectNotice:
      "您即將進入由BeanExchange提供的服務。BeanExchange將提供開戶、虛擬資產風險披露及交易服務。",
    consentToShare: "我們希望獲得您的同意，由Bean Bank向BeanExchange分享您的資料（KYC詳情）以提供此服務。",
    redirectingToBX: "進入BeanExchange服務",
    simpleRedirectNotice: "您即將進入BeanExchange服務。",
```

- [ ] **Step 5: 移除欢迎页技术展示**

删除 `BXWelcome` 底部的技术信息：

```tsx
        <p className="text-xs text-gray-400 text-center mt-3">
          Bank ID: bb · Client ID: bb_234232134
        </p>
```

在按钮下方替换为产品语言：

```tsx
        <p className="text-xs text-gray-400 text-center mt-3">
          {t("providedInsideBeanBank")}
        </p>
```

- [ ] **Step 6: 更新欢迎页和 KYC 文案**

在英文 BeanExchange 翻译中替换/增加：

```ts
    bxIntro:
      "Open a BeanExchange account inside Bean Bank and start trading Bitcoin, Ethereum, and other virtual assets after completing the required checks.",
    openAccountNow: "Open BeanExchange Account",
    providedInsideBeanBank: "BeanExchange service inside Bean Bank",
    preFilled: "Provided by Bean Bank",
    sharedByBeanBank: "Provided by Bean Bank",
    reviewAndConfirm:
      "Please review and confirm that Bean Bank may provide these KYC details to BeanExchange for this service.",
```

在繁中 BeanExchange 翻译中替换/增加：

```ts
    bxIntro:
      "在Bean Bank內開通BeanExchange賬戶，完成必要檢查後即可交易比特幣、以太坊及其他虛擬資產。",
    openAccountNow: "開通BeanExchange賬戶",
    providedInsideBeanBank: "Bean Bank內的BeanExchange服務",
    preFilled: "由Bean Bank提供",
    sharedByBeanBank: "由Bean Bank提供",
    reviewAndConfirm: "請檢查並確認Bean Bank可向BeanExchange提供以下KYC資料，以便使用此服務。",
```

- [ ] **Step 7: 运行测试确认通过**

Run:

```bash
npm test
```

Expected:

```text
> openbeanbank@0.1.0 test
> node tests/consent-sheet.test.mjs
```

- [ ] **Step 8: 提交**

```bash
git add src/app/App.tsx tests/consent-sheet.test.mjs
git commit -m "feat: frame referral journey as embedded h5"
```

---

### Task 4: 验证完整构建和源码范围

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

- [ ] **Step 3: 检查工作区 diff**

Run:

```bash
git status --short --branch
git log --oneline -5
```

Expected:

```text
## feature/h5-flow-update
```

最近提交应包含：

```text
feat: frame referral journey as embedded h5
fix: require consent before entering h5 flow
docs: translate h5 flow spec to chinese
```

- [ ] **Step 4: 不创建额外提交**

如果 `npm run build` 只更新 `dist/` 且该目录已被 git 忽略，不提交构建产物。如果出现未预期的 tracked 文件变化，先用 `git diff` 检查来源，再决定是否需要修正代码。

---

## 自检

- Spec 覆盖：
  - 同意开关禁用主按钮：Task 1。
  - 不展示 API Key、Client ID、Redirect URL、Token、Link ID：Task 2 和 Task 3。
  - BeanBank 首页表达嵌入 H5 服务：Task 3。
  - BeanExchange 欢迎页和 KYC 确认页表达 H5 服务与 BeanBank KYC 提供：Task 3。
  - 测试和构建验证：Task 4。
- 占位符检查：
  - 本计划不包含占位符或延后实现描述。
- 类型一致性：
  - `beanExchangeOpened` 是 `BeanBankHome` 的 boolean prop。
  - `continueDisabled` 是 `ConsentSheet` 内部 boolean 常量。
  - 新翻译 key 包括 `beanExchangeOpened`、`enterBeanExchangeService`、`providedInsideBeanBank`，均通过现有 `t(key)` 访问。
