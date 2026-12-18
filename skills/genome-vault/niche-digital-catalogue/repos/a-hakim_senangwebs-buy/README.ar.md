# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> أُنجزت هذه الترجمة بمساعدة الترجمة الآلية. يُرجى الرجوع إلى [ملف README باللغة الإنجليزية](README.md) بوصفه المرجع الأساسي. تبقى أمثلة الشيفرة ومعرّفات API كما هي.

SenangWebs Buy (SWB) هي مكتبة JavaScript خفيفة الوزن تعمل على تحويل سمات HTML إلى حل أساسي للتجارة الإلكترونية يعتمد على WhatsApp. قم بإنشاء تجارب تسوق ديناميكية من خلال تكامل الدفع عبر WhatsApp، وتصفية المنتجات المتقدمة، ودعم المتاجر المتعددة، والمزيد - كل ذلك بأقل قدر من الإعداد وبدون أي تبعيات.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

قوائم | | الخروج |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## مثال

[Mak Cik Sarah's Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## المميزات

- تكوين مستند إلى سمات HTML التعريفية
- دعم المتاجر المتعددة مع عربات وإعدادات مستقلة
- عربة التسوق المستمرة باستخدام التخزين المحلي
- نظام الدفع المعتمد على الواتس اب مع نماذج قابلة للتخصيص
- إجماليات دقيقة لعربة التسوق متعددة العناصر في ملخص الطلب المشروط وWhatsApp
- تصفية وفرز المنتجات المتقدمة
- وظيفة البحث في الوقت الحقيقي
- دعم العملات المتعددة مع التنسيق التلقائي
- نظام السمات القابل للتخصيص
- خيار العربة العائمة
- روابط المنتج الخارجية
- مكونات المنتج وعربة التسوق المستقلة
- تصميم مستجيب لجميع الأجهزة
- صفر تبعيات خارجية
- دعم TypeScript
- دعم حقول السحب المخصصة
- نص واجهة مستخدم الخروج قابل للتخصيص
- إدارة عربة التسوق المحسنة
- خيارات نموذج الفوترة المتقدمة

<a id="installation"></a>
## التثبيت

<a id="using-npm"></a>
### استخدام npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### استخدام CDN

قم بتضمين SenangWebs Buy مباشرة في ملف HTML الخاص بك:

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## الاستخدام

<a id="basic-catalog-setup"></a>
### إعداد الكتالوج الأساسي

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
### المكونات المستقلة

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
### جافا سكريبت API

تتم التهيئة التلقائية للمكتبة عندما تكون DOM جاهزة (آمنة للتحميل في `<head>` بدون `defer`). ويكشف أيضًا عن واجهة برمجة التطبيقات (API) على `SWB` العمومية:

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

يتم تشغيل كل استدعاء `SWB.<method>()` على المثيل المشترك الذي تقوم المكتبة بإنشائه تلقائيًا. يقوم `SWB.getInstance()` بإرجاع هذا المثيل، والذي يتوفر أيضًا باسم `window.swb`، لذلك يستمر كود نمط `window.swb.refresh()` الموجود في العمل. الطرق الثابتة هي `refresh`، `setCurrency`، `addToCart`، `removeFromCart`، `updateQuantity`، `clearCart`، `showCheckout`، `closeCheckout`، `formatPrice`، `calculateCartTotal` و `formatWhatsAppMessage`.

عند التثبيت عبر npm، يقوم إصدار UMD أيضًا بتصدير فئة `SWB` بحيث يمكنك إنشاء مثيل منفصل خاص بك:

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## خيارات التكوين

<a id="catalog-attributes"></a>
### سمات الكتالوج

| السمة | النوع | الوصف | الافتراضي |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` علامة | | معرف حاوية الكتالوج الرئيسي | مطلوب |
سلسلة | `data-swb-store-id` | | معرف المتجر الفريد | مطلوب |
سلسلة | `data-swb-store` | | اسم المتجر لرسائل الدفع | مطلوب |
سلسلة | `data-swb-whatsapp` سلسلة | | رقم WhatsApp للدفع | مطلوب |
سلسلة | `data-swb-currency` | | رمز العملة (USD، EUR، MYR، إلخ.) | USD |
سلسلة | `data-swb-color-primary` | | لون السمة الأساسي (ست عشري) | #007bff |
سلسلة | `data-swb-color-secondary` | | لون السمة الثانوية (ست عشري) | #dc3545 |
| `data-swb-cart` | منطقية | Enable/disable وظيفة العربة | صحيح |
| `data-swb-cart-floating` | منطقي | زر تمكين العربة العائمة | false |
سلسلة | `data-swb-checkout-title` | | عنوان مشروط للدفع المخصص | "عربة التسوق" |
| `data-swb-enable-billing` | منطقي | Enable/disable نموذج إعداد الفواتير | صحيح |
سلسلة | `data-swb-billing-title` | | عنوان نموذج إعداد الفواتير المخصص | "تفاصيل إعداد الفواتير" |
سلسلة | `data-swb-submit-text` | | نص زر الإرسال المخصص | "المتابعة إلى WhatsApp" |
| `data-swb-custom-fields` | JSON | تكوين حقول النماذج المخصصة | [] |

<a id="product-attributes"></a>
### سمات المنتج

| السمة | النوع | الوصف | الافتراضي |
| --------------------------------- | ------ | --------------------------------- | -------------- |
علامة | `data-swb-product` | | معرف حاوية المنتج | مطلوب |
سلسلة | `data-swb-product-sku` | | المنتج SKU/ID | مطلوب |
سلسلة | `data-swb-product-name` | | اسم المنتج | مطلوب |
| `data-swb-product-price` رقم | | سعر المنتج | مطلوب |
سلسلة | `data-swb-product-link` | | عنوان URL لارتباط المنتج الخارجي | اختياري |
| `data-swb-product-link-title` سلسلة | | نص زر الارتباط الخارجي | "عرض التفاصيل" |
| `data-swb-product-add-cart-title` سلسلة | | نص زر الإضافة إلى سلة التسوق | "أضف إلى سلة التسوق" |
علامة | `data-swb-product-description` | حاوية | لوصف المنتج | اختياري |
علامة | `data-swb-product-buttons` | علامة | حاوية لأزرار المنتج | مطلوبة |

<a id="advanced-features"></a>
## الميزات المتقدمة

<a id="custom-form-fields"></a>
### حقول النموذج المخصص

- دعم لأنواع الحقول المختلفة:
  - مدخلات النص
  - المناطق النصية
  - حدد القوائم المنسدلة
  - أنواع الحقول المخصصة
- سمات الحقل القابلة للتكوين:
  - Required/optional
  - العناصر النائبة
  - أنماط التحقق المخصصة
  - قيم Min/max
- تظهر الحقول في نموذج السحب
- البيانات المضمنة في رسالة الواتساب

<a id="enhanced-checkout-experience"></a>
### تجربة الدفع المحسنة

- نص واجهة المستخدم قابل للتخصيص
- عناوين النماذج القابلة للتكوين
- نص زر الإرسال المخصص
- معلومات الفوترة الاختيارية
- تخطيط النموذج المرن
- التحقق من الصحة في الوقت الحقيقي
- مسح وظيفة عربة التسوق
- إدارة الكمية
- إجماليات دقيقة عبر كافة بنود عربة التسوق

<a id="multi-store-management"></a>
### إدارة المتاجر المتعددة

- دعم العديد من المتاجر المستقلة في صفحة واحدة
- يحتفظ كل مخزن خاص به:
  - عربة التسوق
  - إعدادات الموضوع
  - تكوين العملة
  - الخروج عبر الواتساب
  - كتالوج المنتجات
  - الحقول المخصصة
  - تكوين الخروج

<a id="enhanced-shopping-cart"></a>
### عربة التسوق المحسنة

- حالة عربة التسوق المستمرة عبر تحديثات الصفحة
- تحديثات الكمية في الوقت الحقيقي
- حسابات الأسعار التلقائية
- مسح وظيفة سلة التسوق
- شارة عدد عناصر سلة التسوق
- زر العربة العائمة الاختياري
- إزالة العنصر الفردي
- خيار المسح المجمع

<a id="product-management"></a>
### إدارة المنتج

- البحث في الوقت الحقيقي بالاسم أو SKU
- خيارات الفرز المتقدمة:
  - أبجدي (A-Z/Z-A)
  - السعر (Low-High/High-Low)
- تخطيط شبكة المنتج بتصميم سريع الاستجابة
- دعم صور المنتج وأوصافه
- نص الزر المخصص والروابط الخارجية
- دعم شارات البيع

<a id="checkout-process"></a>
### عملية الخروج

1. مراجعة سلة التسوق
   - قائمة العناصر بالكميات
   - ملخصات الأسعار
   - تحرير الكميات
   - إزالة العناصر
   - مسح كافة الخيارات
2. جمع معلومات العميل
   - الاسم الكامل
   - عنوان البريد الإلكتروني
   - رقم الهاتف
   - عنوان التسليم
   - الحقول المخصصة
3. تكامل الواتساب
   - تفاصيل الأمر المنسق
   - معلومات العميل
   - بيانات الحقل المخصصة
   - إجمالي الحسابات
   - تعريف المتجر

<a id="theming-system"></a>
### نظام السمات

- أنظمة الألوان المخصصة
- التصميم المتسق عبر المكونات
- أنماط التصميم سريعة الاستجابة
- عناصر واجهة المستخدم الحديثة
- تصميم الزر المخصص
- واجهات مشروطة
- تصميم العربة العائمة
- تصميم شارة البيع

<a id="supported-currencies"></a>
## العملات المدعومة

تتضمن المكتبة تنسيقًا لعملات متعددة:

- دولار أمريكي ($)
- يورو (€)
- الجنيه الاسترليني (جنيه استرليني)
- ين ياباني (¥)
- يوان صيني (¥)
- رينجت ماليزي (RM)
- دولار سنغافوري (دولار سنغافوري)
- دولار أسترالي (دولار أسترالي)
- دولار كندي (دولار كندي)
- روبية هندية (₹)
- وون كوري جنوبي (₩)
- بات تايلاندي (฿)
- PHP (₱)
- روبية إندونيسية (روبية)
- دونج فيتنامي (₫)

<a id="browser-support"></a>
## دعم المتصفح

متوافق مع كافة المتصفحات الحديثة:

- كروم
- فايرفوكس
- سفاري
- الحافة
- الأوبرا

<a id="contributing"></a>
## المساهمة

المساهمات موضع ترحيب! لا تتردد في تقديم طلب السحب.

<a id="license"></a>
## الترخيص

تم ترخيص هذا المشروع بموجب ترخيص MIT - راجع ملف [LICENSE.md](LICENSE.md) للحصول على التفاصيل.

<a id="acknowledgments"></a>
## شكر وتقدير

- شكرًا لجميع المساهمين الذين ساعدوا في تحسين هذه المكتبة
- مستوحاة من الحاجة إلى حلول التجارة الإلكترونية البسيطة المعتمدة على الواتساب
