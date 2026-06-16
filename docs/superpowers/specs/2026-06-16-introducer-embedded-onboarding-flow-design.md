# 介绍代理人嵌入服务开户流程设计

## 目标

更新 OpenBeanBank demo 的 BeanExchange 入口和开户认证流程，使其符合“导流
（介绍代理人）模式”的嵌入服务体验：

1. 用户在 BeanBank 看到 BeanExchange 虚拟资产交易服务入口。
2. 用户点击入口后进入 BeanExchange 提供的全屏服务页面。
3. BeanExchange 识别用户来源为 BeanBank，并在内部记录归属。
4. 用户在 BeanExchange 页面注册账户并提交个人资料。
5. 用户在 BeanExchange 页面上传身份证件并完成身份认证。
6. BeanExchange 独立执行 KYC、AML / CTF 等审核。
7. BeanExchange 开通交易账户并承担全部合规责任。
8. 用户看到开户成功，并进入 BeanExchange 交易首页。

本流程替换旧的“BeanBank 分享 KYC 资料给 BeanExchange，由用户确认预填资料”
主路径。新主路径中，BeanBank 只提供入口和来源归因，不提供用户 KYC 资料。

## 图示流程提炼

参考图中的 1-9 步，demo 中对应为：

1. BeanBank 在自身平台嵌入 BeanExchange 服务入口。
2. 用户在 BeanBank 看到加密货币交易入口。
3. 用户点击入口，进入 BeanExchange 页面。
4. BeanExchange 在后台识别推荐来源并记录归属。
5. 用户在 BeanExchange 页面注册账户，提交个人信息。
6. 用户在 BeanExchange 页面上传身份证件，进行人脸识别等身份认证。
7. BeanExchange 独立执行 KYC 审核。
8. BeanExchange 完成合规检查，开通交易账户并承担合规责任。
9. 用户收到开户成功通知，账户与 BeanBank 来源关系在后台完成绑定。

## 模式边界

### 介绍代理人 / 嵌入服务模式

BeanBank 是流量入口和来源归属方。BeanExchange 是开户、KYC、合规审核、交易账户
和交易服务的提供方。

### 用户可见内容

用户只看到：

- BeanBank 提供入口。
- BeanExchange 提供服务。
- 用户在 BeanExchange 注册和认证。
- BeanExchange 完成审核并开通账户。

### 用户不可见内容

以下内容只属于后台归因或技术集成，不得出现在终端用户可见页面：

- Link ID
- Client ID
- API Key
- Token
- OAuth
- H5
- VATP
- Omnibus
- 代理下单
- “BeanBank 代用户交易”这类表达

## 与旧流程的差异

旧流程中，BeanBank 会请求用户同意分享 KYC 资料，BeanExchange 展示由 BeanBank
提供的预填资料并让用户确认。

新流程中：

- 不再把“BeanBank 分享 KYC 资料”作为主路径。
- 不再展示“由 BeanBank 提供的 KYC 资料确认页”。
- 用户在 BeanExchange 页面自行注册并提交个人资料。
- 用户在 BeanExchange 页面自行上传身份证件并完成身份认证。
- BeanExchange 独立完成 KYC 和合规检查。

如需表达来源归属，只能使用用户可理解的产品文案，例如：

```text
您是透过 BeanBank 进入 BeanExchange 服务
```

不得显示 Link ID 或任何技术标识。

## 全屏要求

BeanExchange 服务页面必须是手机屏幕内的全屏体验：

- 用户进入 BeanExchange 后，页面占满整个手机屏幕区域。
- 不再使用从底部弹起的 sheet 样式。
- 不露出 BeanBank 背景，也不显示暗色遮罩背景。
- 不使用圆角顶部容器表达“临时弹层”。
- 页面视觉上应像一个完整的 BeanExchange 服务，而不是 BeanBank 内的弹窗。
- 退出 BeanExchange 时才回到 BeanBank 首页或 BeanBank 已开通状态。

## 用户流程

### BeanBank 首页入口

BeanBank 首页展示 BeanExchange 入口：

- 主文案：开通 BeanExchange 虚拟资产交易服务
- 副文案：服务由 BeanExchange 提供

用户点击入口后进入 BeanExchange 全屏服务页。

### BeanExchange 欢迎页

欢迎页展示：

- BeanExchange 服务介绍
- 虚拟资产风险提示
- 说明服务由 BeanExchange 提供
- 主按钮：开始注册

欢迎页不展示 H5、Link ID、Client ID、API Key 等内部信息。

### 注册账户

用户填写注册信息：

- 英文姓名
- 中文姓名
- 手机号
- 电邮
- 香港身份证号码
- 出生日期

主按钮：提交个人资料

页面需要表达这些资料将提交给 BeanExchange 用于开户审核。

### 身份认证

用户进入身份认证页面：

- 上传香港身份证
- 完成人脸识别
- 确认居住地或地址声明
- 确认虚拟资产风险提示

主按钮：提交认证

### 审核处理中

页面展示 BeanExchange 的处理状态：

1. 已收到开户申请
2. 正在核验身份资料
3. 正在进行合规检查
4. 正在开通交易账户

用户可见文案应使用“身份核验”“合规检查”等产品语言，不直接展示 AML / CTF
缩写，除非业务方特别需要在演示中说明。

### 开户成功

开户成功页展示：

- BeanExchange 账户已开通
- 您现在可以进行入金及交易
- 您是透过 BeanBank 进入 BeanExchange 服务
- 主按钮：进入交易首页

该页面不展示 Link ID，但 demo 内部可以用本地状态记录：

- `referralSource = "BeanBank"`
- `referralLinked = true`

### 交易首页

开户成功后进入 BeanExchange 交易首页。后续交易流程使用
`2026-06-16-embedded-service-trading-flow-design.md` 中定义的入金和买入 BTC
主路径。

## 状态与数据

原型可继续使用本地 React state。建议状态包括：

- `referralSource`：固定为 BeanBank。
- `referralLinked`：开户成功后为 true。
- `registrationData`：用户填写的注册资料。
- `identitySubmitted`：是否提交身份认证。
- `complianceReviewComplete`：是否完成审核。
- `accountOpened`：审核完成并开户成功后为 true。

demo 数据仍为虚构数据，不处理真实个人资料。

## 异常和边界情况

- 用户未完成注册资料时，不能进入身份认证。
- 用户未提交身份认证时，不能进入审核处理中。
- 用户在审核处理中返回或关闭服务，重新进入后仍应看到未完成状态，不应直接进入交易首页。
- 用户重置 demo 后，注册、身份认证、审核、开户和来源绑定状态都回到初始状态。

## 测试与验证

实现时需要验证：

- BeanExchange 服务页面为全屏，不使用底部 90% sheet 容器。
- 终端用户可见文案不出现 H5、Link ID、Client ID、API Key、Token、OAuth、
  VATP、Omnibus 等内部术语。
- 主路径为 BeanBank 入口 -> BeanExchange 欢迎页 -> 注册账户 -> 身份认证 ->
  审核处理中 -> 开户成功 -> 交易首页。
- 主路径不再出现 BeanBank 分享 KYC 资料或 BeanBank 预填 KYC 确认页。
- 开户成功后，内部状态可记录来源为 BeanBank，但用户页面不显示技术标识。
- `npm test` 和 `npm run build` 通过。

## 实现范围

本 spec 只覆盖 BeanExchange 服务的介绍代理人导流、注册、独立 KYC 和开户成功流程。
不要在本阶段实现真实网络请求、真实证件上传、真实人脸识别、真实 AML / CTF 接口、
API 导流、代理下单或 Omnibus 后台逻辑。
