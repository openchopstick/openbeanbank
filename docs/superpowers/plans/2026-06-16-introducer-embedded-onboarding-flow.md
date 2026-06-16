# Introducer Embedded Onboarding Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 OpenBeanBank demo 的入口与开户认证主路径改成介绍代理人模式：BeanBank 只提供入口和来源归因，BeanExchange 全屏完成注册、身份认证、合规检查和开户。

**Architecture:** 继续沿用当前 Vite + React 单文件原型，把流程状态保存在 `App` 的本地 React state 中。保留 BeanBank 首页作为入口，进入 BeanExchange 后使用全屏容器；旧的 BeanBank 分享 KYC/预填确认主路径从入口流中移除。测试继续使用 Node source-scan 回归脚本，重点守住全屏、用户不可见内部术语、独立注册/KYC 路径。

**Tech Stack:** React 18、TypeScript、Vite 6、Tailwind utility classes、Node `assert` 回归脚本。

---

## 文件结构

- Modify: `src/app/App.tsx`
  - 更新 `Screen` union，加入注册、身份认证、审核处理中、开户成功页面。
  - 移除 BeanBank 分享 KYC 同意弹层作为主路径。
  - 将 BeanExchange 容器改为全屏。
  - 新增 BeanExchange 注册、身份认证、审核处理中、开户成功页面组件。
  - 更新翻译文案，用户页面不展示 H5、Link ID、Client ID、API Key、Token、OAuth、VATP、Omnibus。
- Modify: `tests/consent-sheet.test.mjs`
  - 改成介绍代理人嵌入服务流程 guardrail。
  - 检查全屏容器不再包含底部 sheet 类名。
  - 检查主路径包含注册、身份认证、审核处理中、开户成功。
  - 检查旧 BeanBank 分享 KYC/预填确认文案不再出现在 `src/app/App.tsx`。

---

### Task 1: 更新流程测试为介绍代理人模式

**Files:**
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 写失败测试**

将 `tests/consent-sheet.test.mjs` 替换为：

```js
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
  "Bank ID: bb",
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
  "bx-kyc-verify-simple",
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
```

- [ ] **Step 2: 运行测试确认失败**

Run:

```bash
npm test
```

Expected before implementation:

```text
AssertionError [ERR_ASSERTION]: Introducer embedded flow should not keep old BeanBank KYC-sharing path
```

- [ ] **Step 3: 保持测试未提交**

不要提交红灯测试。继续 Task 2 和 Task 3，直到测试变绿后再提交。

---

### Task 2: 改造入口、状态和全屏容器

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 更新 Screen union**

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
  | "bx-profile"
  | "bx-phone-email-verify"
  | "bx-crypto-assessment";
```

- [ ] **Step 2: 新增注册资料类型和初始值**

在 `emptyKYCData` 之后加入：

```ts
interface RegistrationData {
  nameEn: string;
  nameZh: string;
  hkid: string;
  dob: string;
  mobile: string;
  email: string;
}

const emptyRegistrationData: RegistrationData = {
  nameEn: "",
  nameZh: "",
  hkid: "",
  dob: "",
  mobile: "",
  email: "",
};
```

- [ ] **Step 3: 更新 App state**

在 `App` 中保留现有 state，并加入：

```tsx
  const [referralSource, setReferralSource] = useState("");
  const [referralLinked, setReferralLinked] = useState(false);
  const [registrationData, setRegistrationData] = useState<RegistrationData>(emptyRegistrationData);
  const [identitySubmitted, setIdentitySubmitted] = useState(false);
  const [complianceReviewComplete, setComplianceReviewComplete] = useState(false);
```

删除：

```tsx
  const [consentGiven, setConsentGiven] = useState(false);
```

- [ ] **Step 4: 替换入口和流程 handlers**

将入口和开户相关 handlers 替换为：

```tsx
  const handleBannerClick = () => {
    setReferralSource("BeanBank");
    openMiniApp(accountOpened ? "bx-exchange" : "bx-welcome");
  };

  const handleReset = () => {
    setAccountOpened(false);
    setKycVerified(false);
    setPhoneEmailVerified(false);
    setCryptoAssessmentComplete(false);
    setReferralSource("");
    setReferralLinked(false);
    setRegistrationData(emptyRegistrationData);
    setIdentitySubmitted(false);
    setComplianceReviewComplete(false);
    setKycData(emptyKYCData);
    setMiniAppOpen(false);
    setScreen("bean-home");
  };

  const handleOpenAccount = () => {
    setScreen("bx-register");
  };

  const completeRegistration = (data: RegistrationData) => {
    setRegistrationData(data);
    setKycData({
      ...emptyKYCData,
      nameEn: data.nameEn,
      nameZh: data.nameZh,
      hkid: data.hkid,
      dob: data.dob,
      mobile: data.mobile,
      email: data.email,
      nationality: "Hong Kong",
    });
    setScreen("bx-identity");
  };

  const completeIdentityVerification = () => {
    setIdentitySubmitted(true);
    setScreen("bx-reviewing");
  };

  const completeComplianceReview = () => {
    setComplianceReviewComplete(true);
    setReferralLinked(true);
    setAccountOpened(true);
    setKycVerified(true);
    setPhoneEmailVerified(true);
    setCryptoAssessmentComplete(true);
    setScreen("bx-account-ready");
  };

  const enterTradingHome = () => {
    setScreen("bx-exchange");
  };
```

删除旧 handlers：

```tsx
  const handleConsentContinue = () => { ... };
  const startKycVerification = () => { ... };
  const completeSimpleKyc = () => { ... };
  const completeFullKycInfo = () => { ... };
  const completeAddressVerification = () => { ... };
  const completeIdUpload = () => { ... };
  const completeLivenessCheck = () => { ... };
```

- [ ] **Step 5: 更新 JSX route**

删除 BeanExchange 背景和 `ConsentSheet` route。将 `miniAppOpen` 分支改成：

```tsx
          {miniAppOpen && (
            <MiniAppContainer
              onClose={closeMiniApp}
              language={language}
              setLanguage={setLanguage}
              t={t}
            >
              {screen === "bx-welcome" && (
                <BXWelcome onNext={handleOpenAccount} t={t} />
              )}

              {screen === "bx-register" && (
                <BXRegisterAccount
                  initialData={registrationData}
                  onNext={completeRegistration}
                  t={t}
                />
              )}

              {screen === "bx-identity" && (
                <BXIdentityVerification
                  onNext={completeIdentityVerification}
                  t={t}
                />
              )}

              {screen === "bx-reviewing" && (
                <BXComplianceReview
                  onNext={completeComplianceReview}
                  t={t}
                />
              )}

              {screen === "bx-account-ready" && (
                <BXAccountReady
                  referralSource={referralSource}
                  referralLinked={referralLinked}
                  onNext={enterTradingHome}
                  t={t}
                />
              )}

              {screen === "bx-exchange" && (
                <BXExchange
                  userName={language === "en" ? kycData.nameEn : kycData.nameZh}
                  kycVerified={kycVerified}
                  phoneEmailVerified={phoneEmailVerified}
                  cryptoAssessmentComplete={cryptoAssessmentComplete}
                  onPhoneEmailClick={() => setScreen("bx-phone-email-verify")}
                  onCryptoAssessmentClick={() => setScreen("bx-crypto-assessment")}
                  onProfileClick={() => setScreen("bx-profile")}
                  t={t}
                />
              )}

              {screen === "bx-phone-email-verify" && (
                <BXPhoneEmailVerify
                  kycData={kycData}
                  onComplete={completePhoneEmailVerification}
                  t={t}
                />
              )}

              {screen === "bx-crypto-assessment" && (
                <BXCryptoAssessment
                  onComplete={completeCryptoAssessment}
                  t={t}
                />
              )}

              {screen === "bx-profile" && (
                <BXProfile
                  kycData={kycData}
                  language={language}
                  onBack={() => setScreen("bx-exchange")}
                  t={t}
                />
              )}
            </MiniAppContainer>
          )}
```

- [ ] **Step 6: 更新 MiniAppContainer 为全屏**

将 `MiniAppContainer` return 替换为：

```tsx
  return (
    <div className="absolute inset-0 z-30 bg-white flex flex-col">
      <div
        className={`sticky top-0 z-50 flex items-center justify-between px-4 py-3 transition-all ${
          scrolled ? "bg-white/80 backdrop-blur-md shadow-sm" : "bg-white"
        }`}
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#34c759]" />
          <span className="text-sm font-medium text-[#8e8e93]">{t("secure")}</span>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-[#f5f5f7] rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-[#1c1c1e]" />
        </button>
      </div>

      <div
        className="flex-1 overflow-y-auto"
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 10)}
      >
        {children}
      </div>
    </div>
  );
```

- [ ] **Step 7: 更新 BXExchange props**

删除 `BXExchange` props 中的 `onKycClick`：

```tsx
function BXExchange({
  userName,
  kycVerified,
  phoneEmailVerified,
  cryptoAssessmentComplete,
  onPhoneEmailClick,
  onCryptoAssessmentClick,
  onProfileClick,
  t,
}: {
  userName: string;
  kycVerified: boolean;
  phoneEmailVerified: boolean;
  cryptoAssessmentComplete: boolean;
  onPhoneEmailClick: () => void;
  onCryptoAssessmentClick: () => void;
  onProfileClick: () => void;
  t: (key: string) => string;
}) {
```

在 KYC card 上删除 `onClick={onKycClick}`，改成 disabled 状态即可：

```tsx
              <button
                disabled
                className="w-full bg-white border border-gray-200 rounded-lg p-3 text-left opacity-60"
              >
```

- [ ] **Step 8: 运行测试确认仍失败**

Run:

```bash
npm test
```

Expected:

```text
AssertionError [ERR_ASSERTION]: Introducer onboarding flow should include user copy: 開始註冊
```

不要提交，继续 Task 3。

---

### Task 3: 新增注册、身份认证、审核、开户成功页面

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `tests/consent-sheet.test.mjs`

- [ ] **Step 1: 删除旧 KYC 分享页面**

删除以下组件定义：

```tsx
function ConsentSheet(...) { ... }
function BXKYCVerifySimple(...) { ... }
function BXKYCVerifyFull(...) { ... }
function BXKYCAddress(...) { ... }
function BXKYCIDV(...) { ... }
function BXKYCLiveness(...) { ... }
```

保留 `BXPhoneEmailVerify`、`BXCryptoAssessment`、`BXProfile`。

- [ ] **Step 2: 新增注册页面组件**

在 `BXWelcome` 后加入：

```tsx
function BXRegisterAccount({
  initialData,
  onNext,
  t,
}: {
  initialData: RegistrationData;
  onNext: (data: RegistrationData) => void;
  t: (key: string) => string;
}) {
  const [formData, setFormData] = useState<RegistrationData>({
    nameEn: initialData.nameEn || "John Doe",
    nameZh: initialData.nameZh || "陳大文",
    hkid: initialData.hkid || "A1234567(8)",
    dob: initialData.dob || "1990-01-15",
    mobile: initialData.mobile || "+852 9123 4567",
    email: initialData.email || "john.doe@email.com",
  });

  const readyToSubmit = Object.values(formData).every(Boolean);

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("registerAccount")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("registrationIntro")}</p>

        <div className="space-y-4">
          {[
            ["nameEn", t("fullNameEn"), "text"],
            ["nameZh", t("fullNameZh"), "text"],
            ["hkid", t("hkid"), "text"],
            ["dob", t("dob"), "date"],
            ["mobile", t("phoneNumber"), "tel"],
            ["email", t("email"), "email"],
          ].map(([field, label, type]) => (
            <label key={field} className="block">
              <span className="block text-xs font-medium text-gray-600 mb-1.5">{label}</span>
              <input
                type={type}
                value={formData[field as keyof RegistrationData]}
                onChange={(e) =>
                  setFormData({ ...formData, [field]: e.target.value })
                }
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:border-[#5856d6] focus:outline-none focus:ring-2 focus:ring-[#5856d6]/20"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={() => onNext(formData)}
          disabled={!readyToSubmit}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("submitPersonalInfo")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 新增身份认证页面组件**

加入：

```tsx
function BXIdentityVerification({
  onNext,
  t,
}: {
  onNext: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("identityCheck")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("identityCheckIntro")}</p>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center bg-white">
            <Plus className="w-7 h-7 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-900 font-medium">{t("uploadHKID")}</p>
            <p className="text-xs text-gray-500 mt-1">{t("frontAndBack")}</p>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center bg-white">
            <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-900 font-medium">{t("faceRecognition")}</p>
            <p className="text-xs text-gray-500 mt-1">{t("faceRecognitionNote")}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-xs text-amber-800 leading-relaxed">{t("identityRiskDisclosure")}</p>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onNext}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("submitIdentity")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 新增审核处理中页面组件**

加入：

```tsx
function BXComplianceReview({
  onNext,
  t,
}: {
  onNext: () => void;
  t: (key: string) => string;
}) {
  const steps = [
    t("applicationReceived"),
    t("checkingIdentity"),
    t("complianceChecking"),
    t("openingTradingAccount"),
  ];

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">{t("reviewingApplication")}</h2>
        <p className="text-sm text-gray-600 mb-6">{t("reviewingApplicationIntro")}</p>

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
          {t("completeReview")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: 新增开户成功页面组件**

加入：

```tsx
function BXAccountReady({
  referralSource,
  referralLinked,
  onNext,
  t,
}: {
  referralSource: string;
  referralLinked: boolean;
  onNext: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8">
        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-5">
          <span className="text-3xl text-emerald-600">✓</span>
        </div>
        <h2 className="text-2xl font-bold text-[#1a1a2e] mb-2">{t("accountReady")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("accountReadyIntro")}</p>

        {referralLinked && referralSource && (
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-sm text-gray-900 font-medium">{t("enteredViaBeanBank")}</p>
          </div>
        )}
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onNext}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm"
        >
          {t("enterTradingHome")}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: 更新欢迎页按钮文案**

将 `openAccountNow` 翻译改成注册语言。英文：

```ts
    openAccountNow: "Start Registration",
```

繁中：

```ts
    openAccountNow: "開始註冊",
```

- [ ] **Step 7: 更新翻译**

在英文翻译中加入或替换：

```ts
    registerAccount: "Register Account",
    registrationIntro: "Submit your personal information to BeanExchange for account opening review.",
    submitPersonalInfo: "Submit Personal Information",
    identityCheck: "Identity Verification",
    identityCheckIntro: "Complete identity verification directly with BeanExchange.",
    faceRecognition: "Face Recognition",
    faceRecognitionNote: "Use a live selfie to confirm your identity.",
    identityRiskDisclosure: "BeanExchange will review your identity and risk acknowledgements before opening your trading account.",
    submitIdentity: "Submit Verification",
    reviewingApplication: "Reviewing Your Application",
    reviewingApplicationIntro: "BeanExchange is reviewing your identity and account opening application.",
    applicationReceived: "Application received",
    checkingIdentity: "Checking identity information",
    complianceChecking: "Running compliance checks",
    openingTradingAccount: "Opening trading account",
    completeReview: "Complete Review",
    accountReadyIntro: "Your BeanExchange account is ready. You can now deposit funds and trade.",
    enteredViaBeanBank: "You entered BeanExchange through BeanBank",
    enterTradingHome: "Enter Trading Home",
```

在繁中翻译中加入或替换：

```ts
    registerAccount: "註冊賬戶",
    registrationIntro: "請向BeanExchange提交個人資料，以進行開戶審核。",
    submitPersonalInfo: "提交個人資料",
    identityCheck: "身份認證",
    identityCheckIntro: "請直接在BeanExchange完成身份認證。",
    faceRecognition: "人臉識別",
    faceRecognitionNote: "使用即時自拍確認您的身份。",
    identityRiskDisclosure: "BeanExchange會審核您的身份資料及風險確認，然後開通交易賬戶。",
    submitIdentity: "提交認證",
    reviewingApplication: "正在審核您的申請",
    reviewingApplicationIntro: "BeanExchange正在審核您的身份資料及開戶申請。",
    applicationReceived: "已收到開戶申請",
    checkingIdentity: "正在核驗身份資料",
    complianceChecking: "正在進行合規檢查",
    openingTradingAccount: "正在開通交易賬戶",
    completeReview: "完成審核",
    accountReadyIntro: "您的BeanExchange賬戶已開通，現在可以入金及交易。",
    enteredViaBeanBank: "您是透過BeanBank進入BeanExchange服務",
    enterTradingHome: "進入交易首頁",
```

- [ ] **Step 8: 删除旧翻译键**

删除不再使用且会违反测试的翻译键：

```ts
    consentToShare: ...
    preFilled: ...
    sharedByBeanBank: ...
```

- [ ] **Step 9: 运行测试确认通过**

Run:

```bash
npm test
```

Expected:

```text
> openbeanbank@0.1.0 test
> node tests/consent-sheet.test.mjs
```

- [ ] **Step 10: 提交**

```bash
git add src/app/App.tsx tests/consent-sheet.test.mjs
git commit -m "feat: implement introducer onboarding flow"
```

---

### Task 4: 构建验证和最终源码检查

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

- [ ] **Step 3: 检查用户不可见术语**

Run:

```bash
rg -n "H5|Link ID|Client ID|API Key|Token|OAuth|VATP|Omnibus|由Bean Bank提供|Provided by Bean Bank|consentToShare|sharedByBeanBank|preFilled|h-\\[90%\\]|rounded-t-3xl|bg-black/20|animate-slide-up" src/app/App.tsx
```

Expected:

```text
```

No output.

- [ ] **Step 4: 检查工作区**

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
feat: implement introducer onboarding flow
docs: plan introducer embedded onboarding flow
docs: specify introducer embedded onboarding flow
```

---

## 自检

- Spec 覆盖：
  - BeanBank 只提供入口和来源归因：Task 2。
  - BeanExchange 全屏服务：Task 2。
  - 用户注册账户：Task 3。
  - 用户上传证件/人脸识别：Task 3。
  - BeanExchange 独立审核和开户成功：Task 3。
  - 不展示内部术语：Task 1 和 Task 4。
  - 不再使用 BeanBank 分享 KYC 主路径：Task 1、Task 2、Task 3。
- 占位符检查：
  - 本计划不包含延后实现描述。
- 类型一致性：
  - `RegistrationData` 用于 `registrationData` state、`BXRegisterAccount` 和 `completeRegistration`。
  - `referralSource` 与 `referralLinked` 用于内部归因状态和开户成功页产品文案。
  - `accountOpened` 只在 `completeComplianceReview` 后变为 true。
