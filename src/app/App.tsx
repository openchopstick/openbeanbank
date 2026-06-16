import React, { useState, useEffect } from "react";
import { ChevronRight, X, Lock, Globe, Settings, Home, TrendingUp, User, Plus, ArrowRight, CheckCircle, Copy } from "lucide-react";

type Language = "en" | "zh";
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

interface KYCData {
  nameEn: string;
  nameZh: string;
  hkid: string;
  dob: string;
  nationality: string;
  address: string;
  mobile: string;
  email: string;
  occupation: string;
}

const emptyKYCData: KYCData = {
  nameEn: "",
  nameZh: "",
  hkid: "",
  dob: "",
  nationality: "",
  address: "",
  mobile: "",
  email: "",
  occupation: "",
};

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

export default function App() {
  const [language, setLanguage] = useState<Language>("zh");
  const [screen, setScreen] = useState<Screen>("bean-home");
  const [miniAppOpen, setMiniAppOpen] = useState(false);
  const [accountOpened, setAccountOpened] = useState(false);
  const [kycVerified, setKycVerified] = useState(false);
  const [phoneEmailVerified, setPhoneEmailVerified] = useState(false);
  const [cryptoAssessmentComplete, setCryptoAssessmentComplete] = useState(false);
  const [referralSource, setReferralSource] = useState("");
  const [referralLinked, setReferralLinked] = useState(false);
  const [registrationData, setRegistrationData] = useState<RegistrationData>(emptyRegistrationData);
  const [identitySubmitted, setIdentitySubmitted] = useState(false);
  const [complianceReviewComplete, setComplianceReviewComplete] = useState(false);
  const [kycData, setKycData] = useState<KYCData>(emptyKYCData);
  const [cashBalanceHkd, setCashBalanceHkd] = useState(0);
  const [btcBalance, setBtcBalance] = useState(0);
  const [depositAmountHkd, setDepositAmountHkd] = useState(DEFAULT_DEPOSIT_AMOUNT_HKD);
  const [depositMethod, setDepositMethod] = useState<DepositMethod>("fiat");
  const [depositStatus, setDepositStatus] = useState<DepositStatus>("idle");
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("idle");
  const [tradeOrder, setTradeOrder] = useState<TradeOrder | null>(null);

  const t = (key: string) => translations[language][key] || key;

  const openMiniApp = (targetScreen: Screen) => {
    setScreen(targetScreen);
    setMiniAppOpen(true);
  };

  const closeMiniApp = () => {
    setMiniAppOpen(false);
    setScreen("bean-home");
  };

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
    setCashBalanceHkd(0);
    setBtcBalance(0);
    setDepositAmountHkd(DEFAULT_DEPOSIT_AMOUNT_HKD);
    setDepositMethod("fiat");
    setDepositStatus("idle");
    setOrderStatus("idle");
    setTradeOrder(null);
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
    setCashBalanceHkd((balance) => balance + depositAmountHkd);
    setScreen("bx-deposit-complete");
  };

  const startBuyBTC = () => {
    setOrderStatus("confirming");
    setScreen("bx-buy-btc");
  };

  const proceedToOrderConfirm = () => {
    if (cashBalanceHkd < TRADE_AMOUNT_HKD) {
      setScreen("bx-buy-btc");
      return;
    }
    setOrderStatus("confirming");
    setScreen("bx-order-confirm");
  };

  const submitTradeOrder = () => {
    if (cashBalanceHkd < TRADE_AMOUNT_HKD) {
      setScreen("bx-buy-btc");
      return;
    }
    setOrderStatus("processing");
    setScreen("bx-order-processing");
  };

  const fillTradeOrder = () => {
    if (cashBalanceHkd < TRADE_AMOUNT_HKD) {
      setScreen("bx-buy-btc");
      return;
    }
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

  const completePhoneEmailVerification = () => {
    setPhoneEmailVerified(true);
    setScreen("bx-exchange");
  };

  const completeCryptoAssessment = () => {
    setCryptoAssessmentComplete(true);
    setScreen("bx-exchange");
  };

  return (
    <div className="relative w-full h-screen bg-white overflow-hidden flex items-center justify-center">
      {/* iPhone Frame */}
      <div className="relative w-[390px] h-[844px] bg-black rounded-[60px] p-2 shadow-2xl">
        {/* Screen */}
        <div className="relative w-full h-full bg-white rounded-[52px] overflow-hidden">
          {/* Bean Bank App */}
          {!miniAppOpen && screen === "bean-home" && (
            <BeanBankHome
              language={language}
              setLanguage={setLanguage}
              beanExchangeOpened={accountOpened}
              onBannerClick={handleBannerClick}
              onSettingsClick={() => setScreen("bean-settings")}
              t={t}
            />
          )}

          {!miniAppOpen && screen === "bean-settings" && (
            <BeanBankSettings
              language={language}
              onBack={() => setScreen("bean-home")}
              onReset={handleReset}
              t={t}
            />
          )}

          {/* BeanExchange Mini App */}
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
                  cashBalanceHkd={cashBalanceHkd}
                  btcBalance={btcBalance}
                  tradeOrder={tradeOrder}
                  onDepositClick={startDeposit}
                  onBuyBTCClick={startBuyBTC}
                  t={t}
                />
              )}

              {screen === "bx-deposit-method" && (
                <BXDepositMethod
                  amount={depositAmountHkd}
                  method={depositMethod}
                  onBack={enterTradingHome}
                  onCreateInstructions={createDepositInstructions}
                  t={t}
                />
              )}

              {screen === "bx-deposit-instructions" && (
                <BXDepositInstructions
                  amount={depositAmountHkd}
                  method={depositMethod}
                  onBack={startDeposit}
                  onPaymentCompleted={markExternalPaymentComplete}
                  t={t}
                />
              )}

              {screen === "bx-deposit-processing" && (
                <BXDepositProcessing
                  method={depositMethod}
                  onSimulateArrival={completeDepositArrival}
                  t={t}
                />
              )}

              {screen === "bx-deposit-complete" && (
                <BXDepositComplete
                  cashBalanceHkd={cashBalanceHkd}
                  btcBalance={btcBalance}
                  onBuyBTC={startBuyBTC}
                  onHome={enterTradingHome}
                  t={t}
                />
              )}

              {screen === "bx-buy-btc" && (
                <BXBuyBTC
                  cashBalanceHkd={cashBalanceHkd}
                  onBack={enterTradingHome}
                  onConfirm={proceedToOrderConfirm}
                  t={t}
                />
              )}

              {screen === "bx-order-confirm" && (
                <BXOrderConfirm
                  cashBalanceHkd={cashBalanceHkd}
                  onBack={startBuyBTC}
                  onSubmit={submitTradeOrder}
                  t={t}
                />
              )}

              {screen === "bx-order-processing" && (
                <BXOrderProcessing onComplete={fillTradeOrder} t={t} />
              )}

              {screen === "bx-trade-success" && (
                <BXTradeSuccess
                  cashBalanceHkd={cashBalanceHkd}
                  btcBalance={btcBalance}
                  onComplete={completeTradeFlow}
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
        </div>

        {/* Notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[120px] h-[30px] bg-black rounded-b-[20px] z-50" />
      </div>
    </div>
  );
}

// Bean Bank Home Screen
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
  return (
    <div className="w-full h-full bg-[#f5f5f7] overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-[rgba(0,0,0,0.08)] z-10">
        <div className="px-4 pt-14 pb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-[#1c1c1e]">Bean Bank</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLanguage(language === "en" ? "zh" : "en")}
              className="p-2 hover:bg-[#f5f5f7] rounded-full transition-colors"
            >
              <Globe className="w-5 h-5 text-[#0A4DA2]" />
            </button>
            <button
              onClick={onSettingsClick}
              className="p-2 hover:bg-[#f5f5f7] rounded-full transition-colors"
            >
              <Settings className="w-5 h-5 text-[#8e8e93]" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6 space-y-6">
        {/* Balance Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-[#8e8e93] mb-2">{t("totalBalance")}</p>
          <h2 className="text-4xl font-semibold text-[#1c1c1e] mb-4">
            HK$245,890.50
          </h2>
          <div className="flex gap-3">
            <button className="flex-1 bg-[#0A4DA2] text-white rounded-xl py-3 font-medium">
              {t("transfer")}
            </button>
            <button className="flex-1 bg-[#f5f5f7] text-[#1c1c1e] rounded-xl py-3 font-medium">
              {t("deposit")}
            </button>
          </div>
        </div>

        {/* BeanExchange Banner */}
        <button
          onClick={onBannerClick}
          className="w-full bg-gradient-to-r from-[#5856d6] to-[#30d5c8] rounded-2xl p-6 text-left shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-semibold text-white">
              {beanExchangeOpened ? t("beanExchangeOpened") : t("tradeCryptoNow")}
            </h3>
            <ChevronRight className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm text-white/80">
            {beanExchangeOpened ? t("enterBeanExchangeService") : t("serviceProvidedBy")}
          </p>
        </button>

        {/* Accounts */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1c1c1e] mb-4 px-2">
            {t("myAccounts")}
          </h3>
          <div className="space-y-2">
            <div className="p-3 hover:bg-[#f5f5f7] rounded-xl transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-[#1c1c1e]">{t("savingsAccount")}</p>
                  <p className="text-sm text-[#8e8e93]">****1234</p>
                </div>
                <p className="font-semibold text-[#1c1c1e]">HK$125,430.25</p>
              </div>
            </div>
            <div className="p-3 hover:bg-[#f5f5f7] rounded-xl transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-[#1c1c1e]">{t("currentAccount")}</p>
                  <p className="text-sm text-[#8e8e93]">****5678</p>
                </div>
                <p className="font-semibold text-[#1c1c1e]">HK$120,460.25</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1c1c1e] mb-4 px-2">
            {t("recentTransactions")}
          </h3>
          <div className="space-y-2">
            {[
              { name: "Starbucks Coffee", amount: "-HK$65.00", date: "2026-06-03" },
              { name: "Salary Deposit", amount: "+HK$28,500.00", date: "2026-06-01" },
              { name: "MTR Corporation", amount: "-HK$150.00", date: "2026-05-31" },
            ].map((tx, i) => (
              <div
                key={i}
                className="p-3 hover:bg-[#f5f5f7] rounded-xl transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-[#1c1c1e]">{tx.name}</p>
                    <p className="text-sm text-[#8e8e93]">{tx.date}</p>
                  </div>
                  <p
                    className={`font-semibold ${
                      tx.amount.startsWith("+")
                        ? "text-[#34c759]"
                        : "text-[#1c1c1e]"
                    }`}
                  >
                    {tx.amount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Bean Bank Settings
function BeanBankSettings({
  language,
  onBack,
  onReset,
  t,
}: {
  language: Language;
  onBack: () => void;
  onReset: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="w-full h-full bg-[#f5f5f7] overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-[rgba(0,0,0,0.08)] z-10">
        <div className="px-4 pt-14 pb-4">
          <button onClick={onBack} className="text-[#0A4DA2] font-medium mb-2">
            ← {t("back")}
          </button>
          <h1 className="text-2xl font-semibold text-[#1c1c1e]">{t("settings")}</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[rgba(0,0,0,0.08)]">
            <p className="font-medium text-[#1c1c1e]">{t("account")}</p>
          </div>
          <div className="p-4 border-b border-[rgba(0,0,0,0.08)]">
            <p className="font-medium text-[#1c1c1e]">{t("security")}</p>
          </div>
          <div className="p-4 border-b border-[rgba(0,0,0,0.08)]">
            <p className="font-medium text-[#1c1c1e]">{t("notifications")}</p>
          </div>
          <button
            onClick={onReset}
            className="w-full p-4 text-left hover:bg-[#f5f5f7] transition-colors"
          >
            <p className="font-medium text-[#ff3b30]">{t("resetTesting")}</p>
          </button>
        </div>
      </div>
    </div>
  );
}

function formatHkd(amount: number) {
  return `HKD ${amount.toLocaleString("en-US")}`;
}

// Mini App Container
function MiniAppContainer({
  onClose,
  language,
  setLanguage,
  t,
  children,
}: {
  onClose: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  children: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);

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
}

// BeanExchange Welcome
function BXWelcome({ onNext, t }: { onNext: () => void; t: (key: string) => string }) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <div className="mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-[#5856d6] to-[#7c3aed] rounded-2xl mb-4 flex items-center justify-center shadow-md">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">
            {t("welcomeToBeanExchange")}
          </h1>
          <div className="h-0.5 w-16 bg-gradient-to-r from-[#5856d6] to-[#30d5c8] rounded-full" />
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-700 leading-relaxed">{t("bxIntro")}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex gap-2">
              <span className="text-amber-600 text-base mt-0.5">⚠️</span>
              <p className="text-xs text-amber-800 leading-relaxed">{t("vaRiskWarning")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onNext}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm shadow-sm hover:shadow-md transition-all"
        >
          {t("openAccountNow")}
        </button>
        <p className="text-xs text-gray-400 text-center mt-3">
          {t("providedInsideBeanBank")}
        </p>
      </div>
    </div>
  );
}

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
    nameEn: initialData.nameEn,
    nameZh: initialData.nameZh,
    hkid: initialData.hkid,
    dob: initialData.dob,
    mobile: initialData.mobile,
    email: initialData.email,
  });

  const readyToSubmit = Object.values(formData).every((value) => value.trim().length > 0);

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

// BX Exchange
function BXExchange({
  userName,
  kycVerified,
  phoneEmailVerified,
  cryptoAssessmentComplete,
  onPhoneEmailClick,
  onCryptoAssessmentClick,
  onProfileClick,
  cashBalanceHkd,
  btcBalance,
  tradeOrder,
  onDepositClick,
  onBuyBTCClick,
  t,
}: {
  userName: string;
  kycVerified: boolean;
  phoneEmailVerified: boolean;
  cryptoAssessmentComplete: boolean;
  onPhoneEmailClick: () => void;
  onCryptoAssessmentClick: () => void;
  onProfileClick: () => void;
  cashBalanceHkd: number;
  btcBalance: number;
  tradeOrder: TradeOrder | null;
  onDepositClick: () => void;
  onBuyBTCClick: () => void;
  t: (key: string) => string;
}) {
  const hasPendingActions = !kycVerified || !phoneEmailVerified || !cryptoAssessmentComplete;

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      {/* Header */}
      <div className="bg-white px-4 pt-3 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#F0B90B] to-[#F8D12F] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">BX</span>
            </div>
            <div>
              <h1 className="text-base font-semibold text-gray-900">BeanExchange</h1>
              <p className="text-[11px] text-gray-500">{t("hi")}, {userName || "Trader"}</p>
            </div>
          </div>
          <button onClick={onProfileClick} className="p-1.5">
            <User className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Balance Overview */}
        <div className="bg-gradient-to-r from-[#F0B90B] to-[#F8D12F] rounded-lg p-3">
          <p className="text-xs text-black/60 mb-0.5">{t("totalBalance")}</p>
          <h2 className="text-2xl font-bold text-black mb-2">{formatHkd(cashBalanceHkd)}</h2>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-white/50 rounded p-2">
              <p className="text-[10px] text-black/60">{t("hkdAvailable")}</p>
              <p className="text-xs font-semibold text-black">{formatHkd(cashBalanceHkd)}</p>
            </div>
            <div className="bg-white/50 rounded p-2">
              <p className="text-[10px] text-black/60">{t("btcBalance")}</p>
              <p className="text-xs font-semibold text-black">{btcBalance.toFixed(4)} BTC</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              disabled={hasPendingActions}
              onClick={onDepositClick}
              className="flex-1 bg-black text-white text-xs font-medium py-2 rounded disabled:opacity-50"
            >
              {t("depositFunds")}
            </button>
            <button
              disabled={hasPendingActions}
              onClick={onBuyBTCClick}
              className="flex-1 bg-white text-black text-xs font-medium py-2 rounded disabled:opacity-50"
            >
              {t("buyBTC")}
            </button>
          </div>
          <p className="text-[10px] text-black/70 leading-relaxed mt-3">{t("fundsHandledByBX")}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Pending Actions Banner */}
        {hasPendingActions && (
          <div className="bg-amber-50 border-y border-amber-100 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
              <p className="text-xs text-amber-900 font-medium">{t("completeVerification")}</p>
            </div>
          </div>
        )}

        {/* Verification Cards */}
        {hasPendingActions && (
          <div className="px-4 py-3 space-y-2">
            {!kycVerified && (
              <button
                disabled
                className="w-full bg-white border border-gray-200 rounded-lg p-3 text-left opacity-60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                      <span className="text-sm">🔐</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{t("kycVerification")}</p>
                      <p className="text-xs text-gray-500">{t("requiredToTrade")}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </button>
            )}

            {!phoneEmailVerified && (
              <button
                onClick={onPhoneEmailClick}
                className="w-full bg-white border border-gray-200 rounded-lg p-3 hover:border-[#F0B90B] transition-all text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                      <span className="text-sm">📱</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{t("phoneEmailVerification")}</p>
                      <p className="text-xs text-gray-500">{t("verifyContact")}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </button>
            )}

            {!cryptoAssessmentComplete && (
              <button
                onClick={onCryptoAssessmentClick}
                className="w-full bg-white border border-gray-200 rounded-lg p-3 hover:border-[#F0B90B] transition-all text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                      <span className="text-sm">📊</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{t("cryptoAssessment")}</p>
                      <p className="text-xs text-gray-500">{t("sfcRequired")}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </button>
            )}
          </div>
        )}

        {/* Market Section */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">{t("markets")}</h3>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              <span className="text-xs text-gray-500">24h</span>
            </div>
          </div>

          {/* Crypto List - Binance Style */}
          <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
            {[
              { symbol: "BTC", name: "Bitcoin", price: "524,230.00", change: "+2.45", changePercent: "+2.45%", isPositive: true },
              { symbol: "ETH", name: "Ethereum", price: "28,450.00", change: "+1.23", changePercent: "+1.23%", isPositive: true },
              { symbol: "USDT", name: "Tether", price: "7.80", change: "+0.01", changePercent: "+0.01%", isPositive: true },
              { symbol: "BNB", name: "Binance Coin", price: "3,234.00", change: "-28.56", changePercent: "-0.87%", isPositive: false },
            ].map((crypto, idx) => (
              <div
                key={crypto.symbol}
                className={`p-3 ${idx !== 3 ? "border-b border-gray-100" : ""} ${
                  hasPendingActions ? "opacity-50" : "active:bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-[#F0B90B] rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-xs">{crypto.symbol[0]}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-gray-900">{crypto.symbol}</p>
                        <span className="text-xs text-gray-400">/HKD</span>
                      </div>
                      <p className="text-xs text-gray-500">{crypto.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{crypto.price}</p>
                    <p className={`text-xs font-medium ${
                      crypto.isPositive ? "text-[#0ECB81]" : "text-[#F6465D]"
                    }`}>
                      {crypto.changePercent}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-4 pb-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">{t("recentOrders")}</h3>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {tradeOrder ? (
              <div className="p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {t("buyBTC")} {tradeOrder.btcAmount} {tradeOrder.symbol}
                  </p>
                  <p className="text-xs text-gray-500">{tradeOrder.pair} · {formatHkd(tradeOrder.hkdAmount)}</p>
                </div>
                <span className="text-xs font-semibold text-[#0ECB81]">{t("filled")}</span>
              </div>
            ) : (
              <p className="p-3 text-sm text-gray-500">{t("noRecentOrders")}</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Nav - Binance Style */}
      <div className="bg-white border-t border-gray-200 px-2 py-1.5">
        <div className="flex items-center justify-around">
          <button className="flex flex-col items-center gap-0.5 py-1 px-3">
            <Home className="w-5 h-5 text-[#F0B90B]" />
            <span className="text-[10px] font-medium text-[#F0B90B]">{t("home")}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 py-1 px-3">
            <TrendingUp className="w-5 h-5 text-gray-400" />
            <span className="text-[10px] text-gray-500">{t("markets")}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 py-1 px-3">
            <div className="w-5 h-5 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-gray-400 rounded" />
            </div>
            <span className="text-[10px] text-gray-500">{t("trade")}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 py-1 px-3">
            <div className="w-5 h-5 flex items-center justify-center text-gray-400">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                <path d="M9 12h6m-3-3v6" />
              </svg>
            </div>
            <span className="text-[10px] text-gray-500">{t("futures")}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 py-1 px-3">
            <User className="w-5 h-5 text-gray-400" />
            <span className="text-[10px] text-gray-500">{t("wallet")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function BXDepositMethod({
  amount,
  method,
  onBack,
  onCreateInstructions,
  t,
}: {
  amount: number;
  method: DepositMethod;
  onBack: () => void;
  onCreateInstructions: (method: DepositMethod, amount: number) => void;
  t: (key: string) => string;
}) {
  const [localAmount, setLocalAmount] = useState(String(amount));
  const [localMethod, setLocalMethod] = useState<DepositMethod>(method);
  const parsedAmount = Number(localAmount);
  const canContinue = Number.isFinite(parsedAmount) && parsedAmount > 0;

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-5 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("depositFunds")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("depositAmountIntro")}</p>

        <label className="block mb-5">
          <span className="block text-xs font-medium text-gray-600 mb-1.5">{t("depositAmount")}</span>
          <input
            type="number"
            min="1"
            value={localAmount}
            onChange={(event) => setLocalAmount(event.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-lg font-semibold text-gray-900 focus:border-[#F0B90B] focus:outline-none focus:ring-2 focus:ring-[#F0B90B]/20"
          />
        </label>

        <div className="space-y-3">
          {[
            { value: "fiat" as DepositMethod, title: t("fiatDeposit"), desc: t("fiatDepositDesc") },
            { value: "va" as DepositMethod, title: t("vaDeposit"), desc: t("vaDepositDesc") },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setLocalMethod(option.value)}
              className={`w-full p-4 rounded-lg border text-left transition-all ${
                localMethod === option.value
                  ? "bg-[#F0B90B]/10 border-[#F0B90B]"
                  : "bg-white border-gray-200"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{option.title}</p>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{option.desc}</p>
                </div>
                {localMethod === option.value && <CheckCircle className="w-5 h-5 text-[#0ECB81] shrink-0" />}
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="p-5 bg-white border-t border-gray-200">
        <button
          disabled={!canContinue}
          onClick={() => onCreateInstructions(localMethod, parsedAmount)}
          className="w-full py-3 bg-black text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("generateDepositInstructions")}
        </button>
      </div>
    </div>
  );
}

function BXDepositInstructions({
  amount,
  method,
  onBack,
  onPaymentCompleted,
  t,
}: {
  amount: number;
  method: DepositMethod;
  onBack: () => void;
  onPaymentCompleted: () => void;
  t: (key: string) => string;
}) {
  const isFiat = method === "fiat";
  const destinationLabel = isFiat ? t("recipient") : t("custodyWallet");
  const destinationValue = isFiat ? t("trustAccount") : "0xBX20260616CUSTODY";

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-5 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("depositInstructions")}</h2>
        <p className="text-sm text-gray-600 mb-5">
          {isFiat ? t("fiatInstructionIntro") : t("vaInstructionIntro")}
        </p>

        <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100 mb-4">
          <InfoRow label={t("depositAmount")} value={formatHkd(amount)} />
          <InfoRow label={destinationLabel} value={destinationValue} copyable />
          <InfoRow label={t("referenceNumber")} value={DEPOSIT_REFERENCE} copyable />
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-3">
          <p className="text-xs text-amber-900 leading-relaxed">{t("externalPaymentNote")}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <p className="text-xs text-emerald-900 leading-relaxed">{t("fundsHandledByBX")}</p>
        </div>
      </div>
      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onPaymentCompleted}
          className="w-full py-3 bg-black text-white rounded-xl font-semibold text-sm"
        >
          {isFiat ? t("paymentCompleted") : t("transferCompleted")}
        </button>
      </div>
    </div>
  );
}

function BXDepositProcessing({
  method,
  onSimulateArrival,
  t,
}: {
  method: DepositMethod;
  onSimulateArrival: () => void;
  t: (key: string) => string;
}) {
  const destination = method === "fiat" ? t("fiatToTrustAccount") : t("vaToCustodyWallet");
  const steps = [
    t("instructionsGenerated"),
    t("externalPaymentSubmitted"),
    t("bxConfirmingArrival"),
    destination,
  ];

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("confirmingDeposit")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("demoArrivalNote")}</p>
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div key={step} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                index < 2 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }`}>
                {index < 2 ? "✓" : index + 1}
              </div>
              <p className="text-sm text-gray-900 font-medium">{step}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="p-5 bg-white border-t border-gray-200">
        <button onClick={onSimulateArrival} className="w-full py-3 bg-black text-white rounded-xl font-semibold text-sm">
          {t("simulateArrival")}
        </button>
      </div>
    </div>
  );
}

function BXDepositComplete({
  cashBalanceHkd,
  btcBalance,
  onBuyBTC,
  onHome,
  t,
}: {
  cashBalanceHkd: number;
  btcBalance: number;
  onBuyBTC: () => void;
  onHome: () => void;
  t: (key: string) => string;
}) {
  return (
    <ResultScreen
      title={t("depositArrived")}
      intro={t("fundsHandledByBX")}
      primaryLabel={t("goBuyBTC")}
      onPrimary={onBuyBTC}
      secondaryLabel={t("backToTradingHome")}
      onSecondary={onHome}
      t={t}
    >
      <BalanceSummary cashBalanceHkd={cashBalanceHkd} btcBalance={btcBalance} t={t} />
    </ResultScreen>
  );
}

function BXBuyBTC({
  cashBalanceHkd,
  onBack,
  onConfirm,
  t,
}: {
  cashBalanceHkd: number;
  onBack: () => void;
  onConfirm: () => void;
  t: (key: string) => string;
}) {
  const insufficient = cashBalanceHkd < TRADE_AMOUNT_HKD;

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-5 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>
        <h2 className="text-xl font-bold text-gray-900 mb-5">{t("buyBTC")}</h2>
        <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100">
          <InfoRow label={t("tradingPair")} value="BTC/HKD" />
          <InfoRow label={t("buyAmount")} value={`${TRADE_BTC_AMOUNT} BTC`} />
          <InfoRow label={t("estimatedPayment")} value={formatHkd(TRADE_AMOUNT_HKD)} />
          <InfoRow label={t("availableBalance")} value={formatHkd(cashBalanceHkd)} />
        </div>
        {insufficient && (
          <p className="text-xs text-[#F6465D] mt-3">{t("depositFirst")}</p>
        )}
      </div>
      <div className="p-5 bg-white border-t border-gray-200">
        <button
          disabled={insufficient}
          onClick={onConfirm}
          className="w-full py-3 bg-black text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("confirmBuy")}
        </button>
      </div>
    </div>
  );
}

function BXOrderConfirm({
  cashBalanceHkd,
  onBack,
  onSubmit,
  t,
}: {
  cashBalanceHkd: number;
  onBack: () => void;
  onSubmit: () => void;
  t: (key: string) => string;
}) {
  const remainingAfterTrade = Math.max(cashBalanceHkd - TRADE_AMOUNT_HKD, 0);

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-gray-900 mb-5">{t("orderConfirmation")}</h2>
        <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100 mb-4">
          <InfoRow label={t("tradingPair")} value="BTC/HKD" />
          <InfoRow label={t("buyAmount")} value={`${TRADE_BTC_AMOUNT} BTC`} />
          <InfoRow label={t("paymentAmount")} value={formatHkd(TRADE_AMOUNT_HKD)} />
          <InfoRow label={t("remainingAfterTrade")} value={formatHkd(remainingAfterTrade)} />
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-xs text-amber-900 leading-relaxed">{t("orderRiskWarning")}</p>
        </div>
      </div>
      <div className="p-5 bg-white border-t border-gray-200 flex gap-3">
        <button onClick={onBack} className="flex-1 py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold text-sm">
          {t("editOrder")}
        </button>
        <button
          disabled={cashBalanceHkd < TRADE_AMOUNT_HKD}
          onClick={onSubmit}
          className="flex-1 py-3 bg-black text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("submitOrder")}
        </button>
      </div>
    </div>
  );
}

function BXOrderProcessing({ onComplete, t }: { onComplete: () => void; t: (key: string) => string }) {
  const steps = [
    t("orderSubmitted"),
    t("bxProcessingOrder"),
    t("settlementAndCustody"),
    t("tradeSuccessful"),
  ];

  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">{t("processingOrder")}</h2>
        <p className="text-sm text-gray-600 mb-5">{t("settlementAndCustody")}</p>
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div key={step} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                index === 3 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }`}>
                {index === 3 ? "✓" : index + 1}
              </div>
              <p className="text-sm text-gray-900 font-medium">{step}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="p-5 bg-white border-t border-gray-200">
        <button onClick={onComplete} className="w-full py-3 bg-black text-white rounded-xl font-semibold text-sm">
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
    <ResultScreen
      title={t("tradeSuccessTitle")}
      intro={t("tradeSuccessIntro")}
      primaryLabel={t("complete")}
      onPrimary={onComplete}
      t={t}
    >
      <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100 mb-4">
        <InfoRow label={t("bought")} value={`${TRADE_BTC_AMOUNT} BTC`} />
        <InfoRow label={t("filled")} value={formatHkd(TRADE_AMOUNT_HKD)} />
      </div>
      <BalanceSummary cashBalanceHkd={cashBalanceHkd} btcBalance={btcBalance} t={t} />
    </ResultScreen>
  );
}

function InfoRow({
  label,
  value,
  copyable = false,
}: {
  label: string;
  value: string;
  copyable?: boolean;
}) {
  return (
    <div className="p-4 flex items-center justify-between gap-3">
      <p className="text-xs text-gray-500">{label}</p>
      <div className="flex items-center gap-2 min-w-0">
        <p className="text-sm text-gray-900 font-semibold text-right truncate">{value}</p>
        {copyable && <Copy className="w-4 h-4 text-gray-400 shrink-0" />}
      </div>
    </div>
  );
}

function BalanceSummary({
  cashBalanceHkd,
  btcBalance,
  t,
}: {
  cashBalanceHkd: number;
  btcBalance: number;
  t: (key: string) => string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100 mb-4">
      <InfoRow label={t("hkdAvailable")} value={formatHkd(cashBalanceHkd)} />
      <InfoRow label={t("btcBalance")} value={`${btcBalance.toFixed(4)} BTC`} />
    </div>
  );
}

function ResultScreen({
  title,
  intro,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  children,
}: {
  title: string;
  intro: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  children: React.ReactNode;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-[#fafafa] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8">
        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-5">
          <CheckCircle className="w-9 h-9 text-[#0ECB81]" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-sm text-gray-600 leading-relaxed mb-5">{intro}</p>
        {children}
      </div>
      <div className="p-5 bg-white border-t border-gray-200 space-y-3">
        <button onClick={onPrimary} className="w-full py-3 bg-black text-white rounded-xl font-semibold text-sm">
          {primaryLabel}
        </button>
        {secondaryLabel && onSecondary && (
          <button onClick={onSecondary} className="w-full py-3 bg-gray-100 text-gray-900 rounded-xl font-semibold text-sm">
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// Phone/Email Verification
function BXPhoneEmailVerify({
  kycData,
  onComplete,
  t,
}: {
  kycData: KYCData;
  onComplete: () => void;
  t: (key: string) => string;
}) {
  const [phoneCode, setPhoneCode] = useState("");
  const [emailCode, setEmailCode] = useState("");

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-5">{t("verifyContact")}</h2>

        <div className="space-y-4">
          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <p className="text-xs text-gray-500 mb-3">{t("phoneNumber")}</p>
            <p className="text-sm text-gray-900 font-medium mb-3">{kycData.mobile}</p>
            <button className="px-4 py-2 bg-[#5856d6] text-white text-xs rounded-lg font-medium">
              {t("sendCode")}
            </button>
            <input
              type="text"
              placeholder={t("enterCode")}
              value={phoneCode}
              onChange={(e) => setPhoneCode(e.target.value)}
              className="w-full mt-3 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
            />
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <p className="text-xs text-gray-500 mb-3">{t("email")}</p>
            <p className="text-sm text-gray-900 font-medium mb-3">{kycData.email}</p>
            <button className="px-4 py-2 bg-[#5856d6] text-white text-xs rounded-lg font-medium">
              {t("sendCode")}
            </button>
            <input
              type="text"
              placeholder={t("enterCode")}
              value={emailCode}
              onChange={(e) => setEmailCode(e.target.value)}
              className="w-full mt-3 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onComplete}
          disabled={!phoneCode || !emailCode}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("verify")}
        </button>
      </div>
    </div>
  );
}

// Crypto Assessment (SFC Required)
function BXCryptoAssessment({
  onComplete,
  t,
}: {
  onComplete: () => void;
  t: (key: string) => string;
}) {
  const [answer1, setAnswer1] = useState("");
  const [answer2, setAnswer2] = useState("");

  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <h2 className="text-xl font-bold text-[#1a1a2e] mb-1">{t("cryptoKnowledgeTest")}</h2>
        <p className="text-xs text-gray-500 mb-5">{t("sfcRequirement")}</p>

        <div className="space-y-5">
          <div>
            <p className="text-sm text-gray-900 font-medium mb-3">{t("cryptoQuestion1")}</p>
            <div className="space-y-2">
              {["low", "high", "veryHigh"].map((ans) => (
                <button
                  key={ans}
                  onClick={() => setAnswer1(ans)}
                  className={`w-full p-3 rounded-xl border-2 text-left transition-all ${
                    answer1 === ans
                      ? "border-[#5856d6] bg-[#5856d6]/5"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <p className="text-sm text-gray-900">{t(`cryptoAnswer_${ans}`)}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-900 font-medium mb-3">{t("cryptoQuestion2")}</p>
            <div className="space-y-2">
              {["yes", "no", "partial"].map((ans) => (
                <button
                  key={ans}
                  onClick={() => setAnswer2(ans)}
                  className={`w-full p-3 rounded-xl border-2 text-left transition-all ${
                    answer2 === ans
                      ? "border-[#5856d6] bg-[#5856d6]/5"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <p className="text-sm text-gray-900">{t(`cryptoAnswer2_${ans}`)}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-gray-200">
        <button
          onClick={onComplete}
          disabled={!answer1 || !answer2}
          className="w-full py-3 bg-gradient-to-r from-[#5856d6] to-[#7c3aed] text-white rounded-xl font-semibold text-sm disabled:opacity-50"
        >
          {t("submit")}
        </button>
      </div>
    </div>
  );
}

// BX Profile
function BXProfile({
  kycData,
  language,
  onBack,
  t,
}: {
  kycData: KYCData;
  language: Language;
  onBack: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="h-full bg-gradient-to-br from-[#f8f9ff] to-[#e8f4f8] flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <button onClick={onBack} className="text-[#5856d6] font-medium mb-6 flex items-center gap-2 hover:gap-3 transition-all text-sm">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t("back")}
        </button>

        <h1 className="text-2xl font-bold text-[#1a1a2e] mb-1">{t("profile")}</h1>
        <p className="text-base text-gray-600 mb-8">
          {language === "en" ? kycData.nameEn : kycData.nameZh}
        </p>

        {/* Account Origin Badge */}
        <div className="bg-gradient-to-r from-[#0A4DA2]/5 to-blue-50 border border-[#0A4DA2]/20 rounded-xl p-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#0A4DA2] to-[#1e5bb8] rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">BB</span>
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm mb-0.5">{t("accountOpenedVia")}</p>
              <p className="text-xs text-[#0A4DA2] font-medium">Bean Bank</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">{t("clientRef")}</p>
            <p className="font-mono text-sm text-[#5856d6] font-medium">BX234232134</p>
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">{t("email")}</p>
            <p className="text-sm text-gray-900">{kycData.email}</p>
          </div>
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-5 py-2.5">
        <div className="flex items-center justify-around">
          <button className="flex flex-col items-center gap-0.5 text-gray-400">
            <Home className="w-5 h-5" />
            <span className="text-xs">{t("home")}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-gray-400">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs">{t("markets")}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-[#5856d6]">
            <User className="w-5 h-5" />
            <span className="text-xs font-medium">{t("profile")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Translations
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Bean Bank
    totalBalance: "Total Balance",
    transfer: "Transfer",
    deposit: "Deposit",
    tradeCryptoNow: "Open BeanExchange virtual asset trading service",
    serviceProvidedBy: "Service provided by BeanExchange",
    beanExchangeOpened: "BeanExchange service opened",
    enterBeanExchangeService: "Enter BeanExchange service",
    myAccounts: "My Accounts",
    savingsAccount: "Savings Account",
    currentAccount: "Current Account",
    recentTransactions: "Recent Transactions",
    settings: "Settings",
    account: "Account",
    security: "Security",
    notifications: "Notifications",
    resetTesting: "Reset (Testing)",
    back: "Back",

    // Mini App
    secure: "Secure",

    // BeanExchange
    welcomeToBeanExchange: "Welcome to BeanExchange",
    bxIntro:
      "Open a BeanExchange account inside Bean Bank and start trading Bitcoin, Ethereum, and other virtual assets after completing the required checks.",
    vaRiskWarning:
      "Virtual assets are high-risk investments. Prices can be extremely volatile. Trading is conducted by BeanExchange, not Bean Bank.",
    next: "Next",
    openAccountNow: "Start Registration",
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

    // Pending Actions
    pendingActions: "Pending Actions",
    kycVerification: "KYC Verification",
    requiredToTrade: "Required to trade",
    phoneEmailVerification: "Phone / Email Verification",
    verifyContact: "Verify your contact details",
    cryptoAssessment: "Crypto Knowledge Assessment",
    sfcRequired: "Required by SFC",

    // Phone/Email Verification
    phoneNumber: "Phone Number",
    sendCode: "Send Code",
    enterCode: "Enter verification code",
    verify: "Verify",

    // Crypto Assessment
    cryptoKnowledgeTest: "Virtual Asset Knowledge Test",
    sfcRequirement: "Required by SFC for all virtual asset traders",
    cryptoQuestion1: "How would you describe the risk level of virtual assets?",
    cryptoAnswer_low: "Low risk - similar to traditional investments",
    cryptoAnswer_high: "High risk - volatile but manageable",
    cryptoAnswer_veryHigh: "Very high risk - extremely volatile and speculative",
    cryptoQuestion2: "Are virtual assets covered by the Investor Compensation Fund?",
    cryptoAnswer2_yes: "Yes, fully protected",
    cryptoAnswer2_no: "No, not covered at all",
    cryptoAnswer2_partial: "Partially covered",
    submit: "Submit",

    // KYC
    eligibility: "Eligibility Check",
    hkResident: "I am a Hong Kong resident with a valid HK address",
    age18Plus: "I am 18 years or older",
    personalDetails: "Personal Details",
    providedInsideBeanBank: "Service provided by BeanExchange",
    fullNameEn: "Full Legal Name (English)",
    fullNameZh: "Full Legal Name (Chinese)",
    hkid: "HKID Number",
    dob: "Date of Birth",
    email: "Email Address",
    idVerification: "Identity Verification",
    uploadHKID: "Upload your HKID",
    frontAndBack: "Front and back required",
    idvNote:
      "We'll verify your identity using OCR and authenticity checks including hologram detection.",
    livenessCheck: "Liveness Check",
    takeSelfie: "Take a selfie",
    livenessNote: "Please take a live selfie for identity verification.",
    verifyingDetails: "Verifying your details",
    pleaseWait: "This may take a moment...",
    sourceOfFunds: "Source of Funds",
    salary: "Salary",
    savings: "Savings",
    investments: "Investments",
    business: "Business Income",
    riskAssessment: "Risk Assessment",
    knowledgeTest: "Virtual asset knowledge test",
    question1: "How would you describe the volatility of virtual assets?",
    answer_low: "Low - stable like traditional currencies",
    answer_medium: "Medium - some fluctuation",
    answer_high: "High - extremely volatile and risky",
    disclosures: "Agreements & Disclosures",
    clientAgreement: "I agree to the BeanExchange Client Agreement",
    vaRiskDisclosure: "I acknowledge the Virtual Asset Risk Disclosure",
    custodyDisclosure: "I understand the custody disclosure",
    feeSchedule: "I agree to the fee schedule",
    icfNotCovered:
      "I understand virtual assets are not covered by the Investor Compensation Fund and Bean Bank bears no responsibility",
    fundingSetup: "Funding Setup",
    linkedAccount: "Linked Account",
    verified: "Verified",
    addFPS: "Add FPS",
    fundingNote:
      "Funds must route through your own verified bank account. No third-party funding allowed.",
    complete: "Complete",

    // Activation
    accountReady: "Your BeanExchange account is ready",
    clientRef: "Client Reference",
    startTrading: "Start Trading",

    // Exchange
    hi: "Hi",
    markets: "Markets",
    home: "Home",
    profile: "Profile",
    withdraw: "Withdraw",
    trade: "Trade",
    futures: "Futures",
    wallet: "Wallet",
    completeVerification: "Complete verification to start trading",
    hkdAvailable: "HKD Available",
    btcBalance: "BTC Balance",
    fundsHandledByBX: "Funds and trading are handled by BeanExchange. BeanBank does not touch your funds.",
    recentOrders: "Recent Orders",
    noRecentOrders: "No recent orders",
    buyBTC: "Buy BTC",
    filled: "Filled",
    depositFunds: "Deposit Funds",
    depositAmountIntro: "Enter the amount and choose how you will send funds to BeanExchange.",
    depositAmount: "Deposit Amount",
    fiatDeposit: "Fiat Deposit",
    fiatDepositDesc: "Send HKD from your own verified account to BeanExchange.",
    vaDeposit: "VA On-chain Deposit",
    vaDepositDesc: "Transfer supported virtual assets to the BeanExchange custody wallet.",
    generateDepositInstructions: "Generate Deposit Instructions",
    depositInstructions: "Deposit Instructions",
    fiatInstructionIntro: "Use the details below to send HKD to BeanExchange.",
    vaInstructionIntro: "Use the custody wallet below to transfer supported virtual assets.",
    recipient: "Recipient",
    custodyWallet: "Custody Wallet",
    referenceNumber: "Reference Number",
    externalPaymentNote:
      "Real payment is initiated outside this BeanExchange page. Use your bank, FPS, payment channel, wallet, or other platform to complete it.",
    paymentCompleted: "I have completed payment",
    transferCompleted: "I have completed transfer",
    trustAccount: "BeanExchange Trust Account",
    instructionsGenerated: "Instructions generated",
    externalPaymentSubmitted: "External payment submitted",
    bxConfirmingArrival: "BeanExchange confirming arrival",
    fiatToTrustAccount: "HKD sent to BeanExchange trust account",
    vaToCustodyWallet: "Virtual assets sent to BeanExchange custody wallet",
    confirmingDeposit: "Confirming Deposit",
    demoArrivalNote: "For this demo, simulate BeanExchange confirming the funds have arrived.",
    simulateArrival: "Simulate Arrival",
    depositArrived: "BeanExchange has confirmed arrival",
    goBuyBTC: "Buy BTC",
    backToTradingHome: "Back to Trading Home",
    buyAmount: "Buy Amount",
    estimatedPayment: "Estimated Payment",
    availableBalance: "Available Balance",
    depositFirst: "Deposit enough HKD before buying BTC.",
    confirmBuy: "Confirm Buy",
    orderConfirmation: "Order Confirmation",
    tradingPair: "Trading Pair",
    paymentAmount: "Payment Amount",
    remainingAfterTrade: "Remaining After Trade",
    orderRiskWarning: "Virtual asset prices may move quickly. Confirm only if you understand the risk.",
    submitOrder: "Submit Order",
    editOrder: "Edit Order",
    orderSubmitted: "Order submitted",
    bxProcessingOrder: "BeanExchange processing order",
    settlementAndCustody: "Completing fund clearing and asset custody",
    tradeSuccessful: "Trade successful",
    processingOrder: "Processing Order",
    completeOrder: "Complete Order",
    tradeSuccessTitle: "Successfully bought 0.1 BTC",
    tradeSuccessIntro: "Your order has been filled and your BeanExchange assets are updated.",
    bought: "Bought",

    // Profile
    accountOpenedVia: "Account opened via",
  },
  zh: {
    // Bean Bank
    totalBalance: "總餘額",
    transfer: "轉賬",
    deposit: "存款",
    tradeCryptoNow: "開通BeanExchange虛擬資產交易服務",
    serviceProvidedBy: "由BeanExchange提供的服務",
    beanExchangeOpened: "BeanExchange服務已開通",
    enterBeanExchangeService: "進入BeanExchange服務",
    myAccounts: "我的賬戶",
    savingsAccount: "儲蓄賬戶",
    currentAccount: "往來賬戶",
    recentTransactions: "最近交易",
    settings: "設定",
    account: "賬戶",
    security: "安全",
    notifications: "通知",
    resetTesting: "重設（測試）",
    back: "返回",

    // Mini App
    secure: "安全",

    // BeanExchange
    welcomeToBeanExchange: "歡迎來到BeanExchange",
    bxIntro:
      "在Bean Bank內開通BeanExchange賬戶，完成必要檢查後即可交易比特幣、以太坊及其他虛擬資產。",
    vaRiskWarning: "虛擬資產屬高風險投資。價格可能極度波動。交易由BeanExchange進行，而非Bean Bank。",
    next: "下一步",
    openAccountNow: "開始註冊",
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

    // Pending Actions
    pendingActions: "待辦事項",
    kycVerification: "KYC認證",
    requiredToTrade: "交易前必須完成",
    phoneEmailVerification: "電話 / 電郵驗證",
    verifyContact: "驗證您的聯絡資料",
    cryptoAssessment: "虛擬資產知識測試",
    sfcRequired: "證監會要求",

    // Phone/Email Verification
    phoneNumber: "電話號碼",
    sendCode: "發送驗證碼",
    enterCode: "輸入驗證碼",
    verify: "驗證",

    // Crypto Assessment
    cryptoKnowledgeTest: "虛擬資產知識測試",
    sfcRequirement: "證監會要求所有虛擬資產交易者完成",
    cryptoQuestion1: "您如何描述虛擬資產的風險級別？",
    cryptoAnswer_low: "低風險 - 與傳統投資類似",
    cryptoAnswer_high: "高風險 - 波動但可控",
    cryptoAnswer_veryHigh: "極高風險 - 極度波動和投機性",
    cryptoQuestion2: "虛擬資產是否受投資者賠償基金保障？",
    cryptoAnswer2_yes: "是，完全保障",
    cryptoAnswer2_no: "否，完全不受保障",
    cryptoAnswer2_partial: "部分保障",
    submit: "提交",

    // KYC
    eligibility: "資格檢查",
    hkResident: "我是香港居民，擁有有效香港地址",
    age18Plus: "我已年滿18歲或以上",
    personalDetails: "個人資料",
    providedInsideBeanBank: "服務由BeanExchange提供",
    fullNameEn: "全名（英文）",
    fullNameZh: "全名（中文）",
    hkid: "香港身份證號碼",
    dob: "出生日期",
    email: "電郵地址",
    idVerification: "身份驗證",
    uploadHKID: "上傳您的香港身份證",
    frontAndBack: "需要正面和背面",
    idvNote: "我們將使用OCR和真實性檢查（包括全息圖檢測）驗證您的身份。",
    livenessCheck: "活體檢測",
    takeSelfie: "拍攝自拍照",
    livenessNote: "請拍攝實時自拍照以進行身份驗證。",
    verifyingDetails: "正在驗證您的資料",
    pleaseWait: "這可能需要一些時間...",
    sourceOfFunds: "資金來源",
    salary: "薪金",
    savings: "儲蓄",
    investments: "投資",
    business: "業務收入",
    riskAssessment: "風險評估",
    knowledgeTest: "虛擬資產知識測試",
    question1: "您如何描述虛擬資產的波動性？",
    answer_low: "低 - 像傳統貨幣一樣穩定",
    answer_medium: "中 - 有一些波動",
    answer_high: "高 - 極度波動和高風險",
    disclosures: "協議及披露",
    clientAgreement: "我同意BeanExchange客戶協議",
    vaRiskDisclosure: "我確認已閱讀虛擬資產風險披露",
    custodyDisclosure: "我理解託管披露",
    feeSchedule: "我同意收費表",
    icfNotCovered:
      "我理解虛擬資產不受投資者賠償基金保障，Bean Bank不承擔任何責任",
    fundingSetup: "資金設置",
    linkedAccount: "已連結賬戶",
    verified: "已驗證",
    addFPS: "添加轉數快",
    fundingNote: "資金必須通過您自己的已驗證銀行賬戶。不允許第三方注資。",
    complete: "完成",

    // Activation
    accountReady: "您的BeanExchange賬戶已準備好",
    clientRef: "客戶參考編號",
    startTrading: "開始交易",

    // Exchange
    hi: "你好",
    markets: "市場",
    home: "主頁",
    profile: "個人檔案",
    withdraw: "提現",
    trade: "交易",
    futures: "合約",
    wallet: "錢包",
    completeVerification: "完成驗證以開始交易",
    hkdAvailable: "HKD可用餘額",
    btcBalance: "BTC餘額",
    fundsHandledByBX: "資金及交易由BeanExchange處理，BeanBank不接觸您的資金。",
    recentOrders: "最近訂單",
    noRecentOrders: "暫無最近訂單",
    buyBTC: "買入BTC",
    filled: "已成交",
    depositFunds: "入金",
    depositAmountIntro: "輸入入金金額，並選擇您向BeanExchange入金的方式。",
    depositAmount: "入金金額",
    fiatDeposit: "法幣入金",
    fiatDepositDesc: "從您本人已驗證賬戶向BeanExchange轉入HKD。",
    vaDeposit: "VA鏈上充值",
    vaDepositDesc: "將支援的虛擬資產轉入BeanExchange託管錢包。",
    generateDepositInstructions: "生成入金指引",
    depositInstructions: "入金指引",
    fiatInstructionIntro: "請使用以下資料向BeanExchange轉入HKD。",
    vaInstructionIntro: "請使用以下託管錢包轉入支援的虛擬資產。",
    recipient: "收款方",
    custodyWallet: "託管錢包",
    referenceNumber: "參考編號",
    externalPaymentNote: "真實付款在此BeanExchange頁面之外發起，請使用您的銀行、FPS、付款渠道、錢包或其他平台完成。",
    paymentCompleted: "我已完成付款",
    transferCompleted: "我已完成轉賬",
    trustAccount: "BeanExchange信託賬戶",
    instructionsGenerated: "已生成入金指引",
    externalPaymentSubmitted: "已提交外部付款",
    bxConfirmingArrival: "BeanExchange正在確認到賬",
    fiatToTrustAccount: "HKD已轉往BeanExchange信託賬戶",
    vaToCustodyWallet: "虛擬資產已轉往BeanExchange託管錢包",
    confirmingDeposit: "正在確認入金",
    demoArrivalNote: "此演示中，可模擬BeanExchange確認資金到賬。",
    simulateArrival: "模擬到賬",
    depositArrived: "BeanExchange已確認到賬",
    goBuyBTC: "買入BTC",
    backToTradingHome: "返回交易首頁",
    buyAmount: "買入數量",
    estimatedPayment: "預計支付",
    availableBalance: "可用餘額",
    depositFirst: "請先入金足夠HKD再買入BTC。",
    confirmBuy: "確認買入",
    orderConfirmation: "訂單確認",
    tradingPair: "交易對",
    paymentAmount: "支付金額",
    remainingAfterTrade: "交易後餘額",
    orderRiskWarning: "虛擬資產價格可能快速波動。請確認您理解相關風險後再提交。",
    submitOrder: "提交訂單",
    editOrder: "修改訂單",
    orderSubmitted: "訂單已提交",
    bxProcessingOrder: "BeanExchange正在處理訂單",
    settlementAndCustody: "正在完成資金清算及資產託管",
    tradeSuccessful: "交易成功",
    processingOrder: "正在處理訂單",
    completeOrder: "完成訂單",
    tradeSuccessTitle: "成功買入0.1 BTC",
    tradeSuccessIntro: "您的訂單已成交，BeanExchange資產已更新。",
    bought: "已買入",

    // Profile
    accountOpenedVia: "賬戶開通經由",
  },
};
