# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> この翻訳は機械翻訳を利用しています。[英語版 README](README.md) を正式な参照元としてください。コード例と API 識別子は原文のままです。

SenangWebs Buy (SWB) は、HTML 属性を基本的な WhatsApp ベースの電子商取引ソリューションに変換する軽量の JavaScript ライブラリです。 WhatsApp チェックアウトの統合、高度な製品フィルタリング、複数店舗のサポートなどを備えた動的なショッピング エクスペリエンスを、すべて最小限のセットアップと依存関係なしで作成します。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| リスト | チェックアウト |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## 例

[マク・チク・サラのクイ・ムイ](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## 特徴

- 宣言型ＨＴＭＬ属性ベースの構成
- 独立したカートおよび設定による複数店舗のサポート
- localStorageを使用した永続的なショッピングカート
- カスタマイズ可能なフォームを備えたWhatsAppベースのチェックアウトシステム
- モーダルおよびWhatsApp注文概要における正確な複数アイテムのカート合計
- 高度な製品のフィルタリングと分類
- リアルタイム検索機能
- 自動フォーマットによる複数通貨のサポート
- カスタマイズ可能なテーマシステム
- フローティングカートオプション
- 外部製品リンク
- 独立した製品およびカートのコンポーネント
- すべてのデバイス向けのレスポンシブデザイン
- 外部依存性がゼロ
- TypeScriptのサポート
- カスタムチェックアウトフィールドのサポート
- カスタマイズ可能なチェックアウトUIテキスト
- 強化されたカート管理
- 高度な請求フォームオプション

<a id="installation"></a>
## 設置

<a id="using-npm"></a>
### npmの使用

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### CDNの使用

HTML ファイルに SenangWebs Buy を直接含めます。

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## 使用法

<a id="basic-catalog-setup"></a>
### 基本的なカタログ設定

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
### 独立したコンポーネント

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

<a id="javascript-api"></a>
### ＪａｖａＳｃｒｉｐｔ ＡＰＩ

ライブラリは DOM 準備完了時に自動初期化されます (`defer` なしで `<head>` に安全にロードできます)。また、`SWB` グローバルの API も公開します。

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

各 `SWB.<method>()` 呼び出しは、ライブラリが自動的に作成する共有インスタンス上で実行されます。 `SWB.getInstance()` はそのインスタンスを返しますが、このインスタンスは `window.swb` としても使用できるため、既存の `window.swb.refresh()` スタイルのコードは引き続き機能します。静的メソッドは、`refresh`、`setCurrency`、`addToCart`、`removeFromCart`、`updateQuantity`、`clearCart`、`showCheckout`、`closeCheckout`、`formatPrice`、`calculateCartTotal`、および`formatWhatsAppMessage`。

npm経由でインストールすると、UMDビルドは`SWB`クラスもエクスポートするため、独自の別個のインスタンスを作成できます。

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## 構成オプション

<a id="catalog-attributes"></a>
### カタログ属性

| 属性 | タイプ | 説明 | デフォルト |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | フラグ | メインカタログコンテナ識別子 | 必須 |
| `data-swb-store-id` | 文字列 | 一意のストア識別子 | 必須 |
| `data-swb-store` | 文字列 | チェックアウト メッセージのストア名 | 必須 |
| `data-swb-whatsapp` | 文字列 | チェックアウト用の WhatsApp 番号 | 必須 |
| `data-swb-currency` | 文字列 | 通貨コード (USD、EUR、MYR など) | USD |
| `data-swb-color-primary` | 文字列 | プライマリテーマカラー (16 進数) | #007bff |
| `data-swb-color-secondary` | 文字列 | 二次テーマカラー (16 進数) | #dc3545 |
| `data-swb-cart` | ブール値 | Enable/disable カート機能 | true |
| `data-swb-cart-floating` | ブール値 | フローティング カート ボタンを有効にする | false |
| `data-swb-checkout-title` | 文字列 | カスタム チェックアウト モーダル タイトル | "Your Cart" |
| `data-swb-enable-billing` | ブール値 | Enable/disable 請求フォーム | true |
| `data-swb-billing-title` | 文字列 | カスタム請求フォームのタイトル | 「請求詳細」 |
| `data-swb-submit-text` | 文字列 | カスタム送信ボタンのテキスト | 「WhatsApp に進む」 |
| `data-swb-custom-fields` | JSON | カスタム フォーム フィールド構成 | [] |

<a id="product-attributes"></a>
### 製品の属性

| 属性 | タイプ | 説明 | デフォルト |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | フラグ | 製品コンテナ識別子 | 必須 |
| `data-swb-product-sku` | 文字列 | 製品 SKU/ID | 必須 |
| `data-swb-product-name` | 文字列 | 製品名 | 必須 |
| `data-swb-product-price` | 番号 | 商品価格 | 必須 |
| `data-swb-product-link` | 文字列 | 外部製品リンク URL | オプション |
| `data-swb-product-link-title` | 文字列 | 外部リンクボタンテキスト | 「詳細を見る」 |
| `data-swb-product-add-cart-title` | 文字列 | カートに追加ボタンのテキスト | 「カートに追加」 |
| `data-swb-product-description` | フラグ | 製品説明用コンテナ | オプション |
| `data-swb-product-buttons` | フラグ | 製品ボタン用のコンテナ | 必須 |

<a id="advanced-features"></a>
## 高度な機能

<a id="custom-form-fields"></a>
### カスタムフォームフィールド

- さまざまなフィールドタイプのサポート:
  - テキスト入力
  - テキストエリア
  - ドロップダウンの選択
  - カスタムフィールドタイプ
- 設定可能なフィールド属性:
  - Required/optional
  - プレースホルダー
  - カスタム検証パターン
  - Min/max値
- フィールドはチェックアウトフォームに表示されます
- WhatsAppメッセージに含まれるデータ

<a id="enhanced-checkout-experience"></a>
### 強化されたチェックアウト体験

- カスタマイズ可能なＵＩテキスト
- 設定可能なフォームタイトル
- カスタム送信ボタンのテキスト
- オプションの請求情報
- 柔軟なフォームレイアウト
- リアルタイム検証
- カート機能のクリア
- 数量管理
- すべてのカート品目にわたる正確な合計

<a id="multi-store-management"></a>
### 多店舗管理

- 単一ページ上の複数の独立したストアのサポート
- 各ストアは独自の以下を維持します。
  - ショッピングカート
  - テーマ設定
  - 通貨構成
  - WhatsAppチェックアウト
  - 製品カタログ
  - カスタムフィールド
  - チェックアウト構成

<a id="enhanced-shopping-cart"></a>
### 強化されたショッピングカート

- ページが更新されても永続的なカート状態
- リアルタイムの数量更新
- 自動価格計算
- カート機能のクリア
- カートのアイテム数バッジ
- オプションのフローティングカートボタン
- 個別アイテムの削除
- 一括クリアオプション

<a id="product-management"></a>
### 製品管理

- 名前またはSKUによるリアルタイム検索
- 高度な並べ替えオプション:
  - アルファベット順 (A-Z/Z-A)
  - 価格 (Low-High/High-Low)
- レスポンシブデザインによる製品グリッドレイアウト
- 製品画像と説明のサポート
- カスタムボタンテキストと外部リンク
- セールバッジのサポート

<a id="checkout-process"></a>
### チェックアウトプロセス

1. カートのレビュー
   - 数量を含む品目リスト
   - 価格の概要
   - 数量を編集する
   - アイテムを削除する
   - すべてのオプションをクリア
2. 顧客情報の収集
   - フルネーム
   - 電子メールアドレス
   - 電話番号
   - 配送先住所
   - カスタムフィールド
3. WhatsAppの統合
   - フォーマットされた注文の詳細
   - 顧客情報
   - カスタムフィールドデータ
   - 合計計算
   - 店舗識別

<a id="theming-system"></a>
### テーマシステム

- カスタム配色
- コンポーネント全体にわたる一貫したスタイル
- レスポンシブデザインパターン
- 最新のUI要素
- カスタムボタンのスタイル設定
- モーダルインターフェース
- フローティングカートの設計
- セールバッジのスタイリング

<a id="supported-currencies"></a>
## サポートされる通貨

ライブラリには、複数の通貨のフォーマットが含まれています。

- 米ドル（ドル）
- ユーロ（ユーロ）
- ポンド（ポンド）
- 円(円)
- 人民元(円)
- MYR(RM)
- シンガポールドル(S$)
- オーストラリアドル(A$)
- カナダドル（C$）
- INR (₹)
- ウォン (₩)
- THB (฿)
- フィリピンペソ (₱)
- IDR (ルピア)
- VND（₫）

<a id="browser-support"></a>
## ブラウザのサポート

すべての最新のブラウザと互換性がある:

- クロム
- ファイアーフォックス
- サファリ
- エッジ
- オペラ

<a id="contributing"></a>
## 貢献する

貢献は大歓迎です！お気軽にプルリクエストを送信してください。

<a id="license"></a>
## ライセンス

このプロジェクトは MIT ライセンスに基づいてライセンスされています。詳細については、[LICENSE.md](LICENSE.md) ファイルを参照してください。

<a id="acknowledgments"></a>
## 謝辞

- このライブラリの改善に協力してくれたすべての貢献者に感謝します
- シンプルな WhatsApp ベースの電子商取引ソリューションの必要性に触発された
