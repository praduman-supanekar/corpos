# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> 本译文由机器辅助翻译。[英文 README](README.md) 是权威参考。代码示例和 API 标识符保持原样。

SenangWebs Buy (SWB)是一个轻量级JavaScript库，它将HTML属性转换成基于WhatsApp的基本电子商务解决方案。通过 WhatsApp 结账集成、高级产品过滤、多商店支持等创建动态购物体验 - 所有这些都只需最少的设置和零依赖性。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| 清单 | 结账 |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## 示例

[Mak Cik Sarah 的 Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## 特征

- 声明性HTML基于属性的配置
- 具有独立购物车和设置的多商店支持
- 使用localStorage持久化购物车
- 具有可定制表单的基于 WhatsApp 的结账系统
- 模式和 WhatsApp 订单摘要中准确的多商品购物车总计
- 先进的产品过滤和排序
- 实时搜索功能
- 具有自动格式化的多货币支持
- 可定制的主题系统
- 浮动推车选项
- 外部产品链接
- 独立的产品和购物车组件
- 适用于所有设备的响应式设计
- 零外部依赖性
- TypeScript支持
- 自定义结账字段支持
- 可定制的结账UI文本
- 增强的购物车管理
- 高级计费表格选项

<a id="installation"></a>
## 安装

<a id="using-npm"></a>
### 使用npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### 使用CDN

将 SenangWebs Buy 直接包含在您的 HTML 文件中：

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## 用途

<a id="basic-catalog-setup"></a>
### 基本目录设置

```html
<div
  data-swb-catalog
  data-swb-store-id="store1"
  data-swb-store="Your Store Name"
  data-swb-whatsapp="+1234567890"
  data-swb-currency="USD"
  data-swb-color-primary="#4F46E5"
  data-swb-color-secondary="#EF4444"
  data-swb-cart="true"
  data-swb-cart-floating="true"
  data-swb-checkout-title="Shopping Cart"
  data-swb-enable-billing="true"
  data-swb-billing-title="Your Information"
  data-swb-submit-text="Place Order"
  data-swb-custom-fields='[
       {"name": "notes", "type": "textarea", "placeholder": "Order Notes", "required": true},
       {"name": "size", "type": "select", "placeholder": "Size", "required": true}
     ]'
>
  <div class="swb-grid senangwebs-buy-products">
    <!-- Product Item -->
    <div
      data-swb-product
      data-swb-product-sku="PROD001"
      data-swb-product-name="Product Name"
      data-swb-product-price="99.99"
      data-swb-product-add-cart-title="Add to Cart"
      data-swb-product-link="https://example.com"
      data-swb-product-link-title="View Details"
    >
      <div data-swb-product-image>
        <img src="product-image.jpg" alt="Product" />
      </div>

      <div data-swb-product-name>
        <h3>Product Name</h3>
      </div>

      <div data-swb-product-price>$99.99</div>

      <div data-swb-product-description>
        <p>Product description goes here...</p>
      </div>

      <div data-swb-product-buttons></div>
    </div>
  </div>
</div>
```

<a id="independent-components"></a>
### 独立组件

```html
<!-- Standalone Add to Cart Button -->
<button
  data-swb-product-sku="PROD002"
  data-swb-product-name="Another Product"
  data-swb-product-price="49.99"
  data-swb-store-id="store1"
>
  Add to Cart
</button>

<!-- Standalone Cart Button -->
<button
  data-swb-cart
  data-swb-store-id="store1"
  data-swb-store="Store Name"
  data-swb-whatsapp="+1234567890"
  data-swb-currency="USD"
>
  View Cart (<span data-swb-cart-count>0</span>)
</button>
```

### JavaScript API

库在DOM准备好时自动初始化（在没有`defer`的情况下安全地加载到`<head>`中）。它还在 `SWB` 全局上公开了一个 API：

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

每个`SWB.<method>()`调用在库自动创建的共享实例上运行。 `SWB.getInstance()` 返回该实例，该实例也可用作 `window.swb`，因此现有的 `window.swb.refresh()` 样式代码可以继续工作。静态方法有 `refresh`、`setCurrency`、`addToCart`、`removeFromCart`、`updateQuantity`、`clearCart`、`showCheckout`、`closeCheckout`、`formatPrice`、`calculateCartTotal` 和`formatWhatsAppMessage`。

当通过npm安装时，UMD构建还导出`SWB`类，以便您可以创建您自己的单独实例：

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## 配置选项

<a id="catalog-attributes"></a>
### 目录属性

| 属性 | 类型 | 说明 | 默认值 |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | 标志 | 主目录容器标识符 | 必需 |
| `data-swb-store-id` | 字符串 | 需要唯一商店标识符 | |
| `data-swb-store` | 字符串 | 结帐消息的存储名称 | 必需 |
| `data-swb-whatsapp` | 字符串 | 用于结账的 WhatsApp 号码 | 需要 |
| `data-swb-currency` | 字符串 | 货币代码 (USD、EUR、MYR 等) | USD |
| `data-swb-color-primary` | 字符串 | 主要主题颜色（十六进制） | #007bff |
| `data-swb-color-secondary` | 字符串 | 辅助主题颜色（十六进制） | #dc3545 |
| `data-swb-cart` | 布尔值 | Enable/disable 购物车功能 | 真 |
| `data-swb-cart-floating` | 布尔值 | 启用浮动购物车按钮 | false |
| `data-swb-checkout-title` | 字符串 | 自定义结帐模式标题 |“您的购物车”|
| `data-swb-enable-billing` | 布尔值 | Enable/disable 计费形式 | 真 |
| `data-swb-billing-title` | 字符串 | 自定义帐单表单标题 |“帐单详细信息”|
| `data-swb-submit-text` | 字符串 | 自定义提交按钮文本 |“继续 WhatsApp”|
| `data-swb-custom-fields` | JSON | 自定义表单字段配置 | [] |

<a id="product-attributes"></a>
### 产品属性

| 属性 | 类型 | 描述 | 默认 |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | 标志 | 产品容器标识符 | 必需 |
| `data-swb-product-sku` | 字符串 | 产品 SKU/ID | 必需 |
| `data-swb-product-name` | 字符串 | 产品名称 | 必填 |
| `data-swb-product-price` | 编号 | 产品价格 | 必填 |
| `data-swb-product-link` | 字符串 | 外部产品链接 URL | 可选 |
| `data-swb-product-link-title` | 字符串 | 外部链接按钮文本 |“查看详细信息”|
| `data-swb-product-add-cart-title` | 字符串 | 添加到购物车按钮文本 |“添加到购物车”|
| `data-swb-product-description` | 标志 | 产品说明容器 | 可选 |
| `data-swb-product-buttons` | 标志 | 用于产品按钮的容器 | 需要 |

<a id="advanced-features"></a>
## 高级特征

<a id="custom-form-fields"></a>
### 自定义表单字段

- 对各种字段类型的支持：
  - 文本输入
  - 文本区域
  - 选择下拉菜单
  - 自定义字段类型
- 可配置的字段属性：
  - Required/optional
  - 占位符
  - 自定义验证模式
  - Min/max值
- 字段出现在结账表单中
- WhatsApp消息中包含的数据

<a id="enhanced-checkout-experience"></a>
### 增强的结账体验

- 可定制的UI文本
- 可配置的表格标题
- 自定义提交按钮文本
- 可选的计费信息
- 灵活的表单布局
- 实时验证
- 清除购物车功能
- 数量管理
- 所有购物车订单项的准确总计

<a id="multi-store-management"></a>
### 多店管理

- 支持单个页面上多个独立商店
- 每个商店都维护自己的：
  - 购物车
  - 主题设置
  - 货币配置
  - WhatsApp结账
  - 产品目录
  - 自定义字段
  - 结账配置

<a id="enhanced-shopping-cart"></a>
### 增强的购物车

- 跨页面刷新的持久购物车状态
- 数量实时更新
- 自动价格计算
- 清除购物车功能
- 购物车物品计数徽章
- 可选的浮动购物车按钮
- 单个项目移除
- 批量清除选项

<a id="product-management"></a>
### 产品管理

- 按名称或SKU实时搜索
- 高级排序选项：
  - 按字母顺序 (A-Z/Z-A)
  - 价格(Low-High/High-Low)
- 具有响应式设计的产品网格布局
- 支持产品图片和描述
- 自定义按钮文本和外部链接
- 销售徽章支持

<a id="checkout-process"></a>
### 结账流程

1. 购物车评论
   - 具有数量的物品清单
   - 价格概要
   - 编辑数量
   - 移除项目
   - 清除所有选项
2. 客户信息收集
   - 全名
   - 电子邮件地址
   - 电话号码
   - 送货地址
   - 自定义字段
3. WhatsApp集成
   - 格式化的订单详细信息
   - 客户信息
   - 自定义字段数据
   - 总计算
   - 商店标识

<a id="theming-system"></a>
### 主题系统

- 定制配色方案
- 跨组件的一致样式
- 响应式设计模式
- 现代UI元素
- 自定义按钮样式
- 模态接口
- 浮动推车设计
- 销售徽章造型

<a id="supported-currencies"></a>
## 支持的货币

该库包括多种货币的格式：

- 美元 ($)
- 欧元 (€)
- 英镑 (£)
- 日元 (¥)
- 人民币 (¥)
- 马币 (RM)
- 新元（新元）
- 澳元 (澳元)
- 加元 (加元)
- 印度卢比（卢比）
- 韩元 (₩)
- 泰铢 (฿)
- PHP(₱)
- IDR (卢比)
- 越南盾 (₫)

<a id="browser-support"></a>
## 浏览器支持

与所有现代浏览器兼容：

- 铬
- 火狐浏览器
- 野生动物园
- 边缘
- 歌剧

<a id="contributing"></a>
## 贡献

欢迎投稿！请随时提交 Pull 请求。

<a id="license"></a>
## 许可证

该项目根据 MIT 许可证获得许可——有关详细信息，请参阅 [LICENSE.md](LICENSE.md) 文件。

<a id="acknowledgments"></a>
## 致谢

- 感谢所有帮助改进这个库的贡献者
- 受到对基于 WhatsApp 的简单电子商务解决方案的需求的启发
