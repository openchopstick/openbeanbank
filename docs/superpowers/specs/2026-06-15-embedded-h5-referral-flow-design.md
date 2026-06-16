# 嵌入 H5 导流流程设计

## 目标

更新 OpenBeanBank demo，让它只表达一条清晰的嵌入 H5 导流路径：用户从
BeanBank 进入由 BeanExchange 提供的 H5 服务，同意 BeanBank 向
BeanExchange 分享 KYC 资料，完成 BeanExchange 的开户和交易前检查，最后
进入 BeanExchange 的交易首页。

本 demo 只关注嵌入 H5 模式，不在终端用户流程中呈现 API 导流或 Omnibus
模式的概念。

“H5”只作为内部模式名称使用，不应出现在终端用户可见文案中。面向客户的页面
应使用“BeanExchange 服务”“由 BeanExchange 提供的服务”等产品语言。

## 模式边界

### 嵌入 H5

BeanBank 将用户导入 BeanExchange 的 H5 体验。BeanExchange 直接面向终端
用户，负责用户账户、KYC 确认、交易前检查、托管和交易体验。BeanBank 可在
用户同意后向 BeanExchange 提供 KYC 资料。

这是本 demo 唯一要表达的模式。

### API 导流

API 导流可能涉及 broker/link 标识、子账户、API Key、交易权限、代理下单、
回调处理和服务端集成。这些内容属于 API 集成语境，不属于嵌入 H5 终端用户
demo。

### Omnibus

Omnibus 模式中，BeanBank 通过机构账户面向 BeanExchange，并由 BeanBank
保留终端用户关系、KYC、账本和持仓。本 demo 不引入 omnibus 账户、omnibus
账本或机构 API 概念。

## 用户流程

1. 用户从 BeanBank 首页开始。
2. 用户点击 BeanExchange 入口 banner。
3. BeanBank 展示同意弹层，说明用户即将进入由 BeanExchange 提供的服务，
   并请求用户同意向 BeanExchange 分享 KYC 资料。
4. 用户必须打开同意开关后，主按钮才可点击。
5. 用户同意后进入 BeanExchange H5 欢迎/开户页面。
6. BeanExchange 展示服务介绍和虚拟资产风险提示。
7. 用户开始开通 BeanExchange 账户。
8. BeanExchange 展示由 BeanBank 提供的 KYC 资料确认页。
9. 用户确认导入的 KYC 资料。
10. 用户完成 BeanExchange 要求的交易前检查，例如手机/邮箱验证和虚拟资产
    知识测评。
11. 用户进入 BeanExchange 交易首页。
12. 如果流程返回 BeanBank，BeanBank 可展示简单的服务状态，例如
    “BeanExchange 服务已开通”或“已连接 BeanExchange”。

## H5 Demo 明确排除的内容

- OAuth 技术页面。
- Client ID 展示。
- Redirect URL 展示。
- Token 展示。
- API Key 创建。
- API Key 保存。
- Link ID 展示或绑定。
- 面向终端用户展示 “H5” 术语。
- “BeanBank 通过 API Key 代表用户下单”这类文案。
- Omnibus 账户、omnibus 持仓、omnibus 账本或机构账户流程。

## 页面设计

### BeanBank 首页

入口 banner 应表达“开通”或“进入” BeanExchange 虚拟资产交易服务，不暗示
API 连接，也不展示技术集成细节或 “H5” 术语。

### BeanBank 同意弹层

弹层保持 BeanBank 的视觉语言。内容说明下一步服务由 BeanExchange 提供，并
请求用户同意 BeanBank 向 BeanExchange 分享 KYC 资料。

现有同意规则必须保留：同意开关变为绿色前，“确定，继续”按钮置灰并禁用。

### BeanExchange H5 欢迎页

欢迎页应呈现 BeanExchange 作为服务提供方，可包含风险提示和开户行动按钮。
页面不使用 H5、OAuth、API、Token、API Key 或 Link ID 这类技术语言。

### BeanExchange KYC 确认页

KYC 页面展示由 BeanBank 提供的预填资料。用户确认资料后继续。页面需要说明
这些资料是在用户同意后由 BeanBank 提供给 BeanExchange 的。

### BeanExchange 交易前检查

H5 流程可保留手机/邮箱验证和虚拟资产知识测评，作为 BeanExchange 在交易前
要求用户完成的产品和合规步骤。

### BeanExchange 交易首页

交易首页代表用户自己的 BeanExchange 账户。若仍有未完成检查，可继续展示
待完成状态。

### BeanBank 已开通状态

如果用户完成流程后返回 BeanBank，BeanBank 可展示简单的服务状态，例如
“BeanExchange 服务已开通”。不得展示 API Key、Link ID、Token 或其他技术
集成信息。

## 状态与数据

原型可以继续使用本地 React state。主要状态包括：

- BeanExchange H5 mini app 是否打开。
- 用户是否同意分享 BeanBank KYC 资料。
- BeanExchange 账户/服务是否已开通。
- BeanExchange KYC 资料确认是否完成。
- 交易前必需检查是否完成。

KYC 资料继续使用虚构 demo 数据，不存储或处理真实个人资料。

## 异常和边界情况

- 如果用户未同意分享 KYC 资料，BeanBank 同意弹层的继续按钮保持禁用。
- 如果用户取消，mini app 关闭并回到 BeanBank。
- 如果用户重置 demo，同意、开户、KYC 和验证状态都回到初始状态。

## 测试与验证

实现时需要验证：

- 同意开关打开前，继续按钮禁用。
- 终端用户可见流程中不存在 H5、API 导流术语，例如 API Key、Client ID、
  Redirect URL、Token 或 Link ID。
- 主路径在完成同意、开户、KYC 确认和交易前检查后进入 BeanExchange 交易首页。
- 项目仍可通过 `npm run build` 构建。

## 实现范围

实现应限制在现有 OpenBeanBank H5 原型内。除非可读性明显受影响，否则优先沿用
当前单文件原型风格。不要引入真实网络请求、OAuth 库、API Key mock 或后端模拟。
