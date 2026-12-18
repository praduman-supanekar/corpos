# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> यह अनुवाद मशीन की सहायता से किया गया है। [अंग्रेज़ी README](README.md) को मुख्य संदर्भ मानें। कोड के उदाहरण और API पहचानकर्ता मूल रूप में रखे गए हैं।

SenangWebs Buy (SWB) एक हल्की जावास्क्रिप्ट लाइब्रेरी है जो HTML विशेषताओं को एक बुनियादी व्हाट्सएप आधारित ई-कॉमर्स समाधान में बदल देती है। व्हाट्सएप चेकआउट एकीकरण, उन्नत उत्पाद फ़िल्टरिंग, मल्टी-स्टोर समर्थन और बहुत कुछ के साथ गतिशील खरीदारी अनुभव बनाएं - सभी न्यूनतम सेटअप और शून्य निर्भरता के साथ।

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| लिस्टिंग | चेकआउट |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## उदाहरण

[Mak Cik सारा की कुइह-मुइह](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## विशेषताएं

- घोषणात्मक HTML विशेषता-आधारित कॉन्फ़िगरेशन
- स्वतंत्र कार्ट और सेटिंग्स के साथ मल्टी-स्टोर समर्थन
- लोकलस्टोरेज का उपयोग कर लगातार शॉपिंग कार्ट
- अनुकूलन योग्य फॉर्म के साथ व्हाट्सएप-आधारित चेकआउट प्रणाली
- मोडल और व्हाट्सएप ऑर्डर सारांश में सटीक मल्टी-आइटम कार्ट योग
- उन्नत उत्पाद फ़िल्टरिंग और सॉर्टिंग
- वास्तविक समय खोज कार्यक्षमता
- स्वचालित स्वरूपण के साथ बहु-मुद्रा समर्थन
- अनुकूलन योग्य थीम प्रणाली
- फ्लोटिंग कार्ट विकल्प
- बाहरी उत्पाद लिंक
- स्वतंत्र उत्पाद और कार्ट घटक
- सभी उपकरणों के लिए उत्तरदायी डिज़ाइन
- शून्य बाहरी निर्भरता
- टाइपस्क्रिप्ट समर्थन
- कस्टम चेकआउट फ़ील्ड समर्थन करते हैं
- अनुकूलन योग्य चेकआउट यूआई टेक्स्ट
- उन्नत कार्ट प्रबंधन
- उन्नत बिलिंग फॉर्म विकल्प

<a id="installation"></a>
## स्थापना

<a id="using-npm"></a>
### एनपीएम का उपयोग करना

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### सीडीएन का उपयोग करना

SenangWebs Buy को सीधे अपनी HTML फ़ाइल में शामिल करें:

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## उपयोग

<a id="basic-catalog-setup"></a>
### बेसिक कैटलॉग सेटअप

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
### स्वतंत्र घटक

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
### जावास्क्रिप्ट एपीआई

DOM रेडी पर लाइब्रेरी स्वतः प्रारंभ हो जाती है (`defer` के बिना `<head>` में लोड करना सुरक्षित है)। यह `SWB` वैश्विक पर एक एपीआई को भी उजागर करता है:

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

प्रत्येक`SWB.<method>()`कॉल उस साझा इंस्टेंस पर चलता है जिसे लाइब्रेरी स्वचालित रूप से बनाती है।`SWB.getInstance()`वह उदाहरण लौटाता है, जो इस रूप में भी उपलब्ध है`window.swb`, तो विद्यमान`window.swb.refresh()`-स्टाइल कोड काम करता रहता है। स्थैतिक विधियाँ हैं`refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal`और`formatWhatsAppMessage`.

एनपीएम के माध्यम से स्थापित होने पर, यूएमडी बिल्ड `SWB` क्लास को भी निर्यात करता है ताकि आप अपना अलग उदाहरण बना सकें:

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## कॉन्फ़िगरेशन विकल्प

<a id="catalog-attributes"></a>
### कैटलॉग विशेषताएँ

| विशेषता | प्रकार | विवरण | डिफ़ॉल्ट |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | ध्वज | मुख्य कैटलॉग कंटेनर पहचानकर्ता | आवश्यक |
| `data-swb-store-id` | स्ट्रिंग | अद्वितीय स्टोर पहचानकर्ता | आवश्यक |
| `data-swb-store` | स्ट्रिंग | चेकआउट संदेशों के लिए स्टोर का नाम | आवश्यक है |
| `data-swb-whatsapp` | स्ट्रिंग | चेकआउट के लिए व्हाट्सएप नंबर | आवश्यक है |
| `data-swb-currency` | स्ट्रिंग | मुद्रा कोड (USD, EUR, MYR, आदि) | USD |
| `data-swb-color-primary` | स्ट्रिंग | प्राथमिक थीम रंग (हेक्स) | #007bff |
| `data-swb-color-secondary` | स्ट्रिंग | सेकेंडरी थीम कलर (हेक्स) | #dc3545 |
| `data-swb-cart` | बूलियन | Enable/disable कार्ट कार्यक्षमता | सच |
| `data-swb-cart-floating` | बूलियन | फ्लोटिंग कार्ट बटन सक्षम करें | झूठा |
| `data-swb-checkout-title` | स्ट्रिंग | कस्टम चेकआउट मोडल शीर्षक | "आपका कार्ट" |
| `data-swb-enable-billing` | बूलियन | Enable/disable बिलिंग फॉर्म | सच |
| `data-swb-billing-title` | स्ट्रिंग | कस्टम बिलिंग फॉर्म शीर्षक | "बिलिंग विवरण" |
| `data-swb-submit-text` | स्ट्रिंग | कस्टम सबमिट बटन टेक्स्ट | "व्हाट्सएप पर आगे बढ़ें" |
| `data-swb-custom-fields` | JSON | कस्टम फॉर्म फ़ील्ड कॉन्फ़िगरेशन | [] |

<a id="product-attributes"></a>
### उत्पाद विशेषताएँ

| विशेषता | प्रकार | विवरण | डिफ़ॉल्ट |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | ध्वज | उत्पाद कंटेनर पहचानकर्ता | आवश्यक |
| `data-swb-product-sku` | स्ट्रिंग | उत्पाद SKU/ID | आवश्यक |
| `data-swb-product-name` | स्ट्रिंग | उत्पाद का नाम | आवश्यक |
| `data-swb-product-price` | नंबर | उत्पाद मूल्य | आवश्यक |
| `data-swb-product-link` | स्ट्रिंग | बाहरी उत्पाद लिंक URL | वैकल्पिक |
| `data-swb-product-link-title` | स्ट्रिंग | बाहरी लिंक बटन टेक्स्ट | "विवरण देखें" |
| `data-swb-product-add-cart-title` | स्ट्रिंग | कार्ट में जोड़ें बटन टेक्स्ट | "कार्ट में जोड़ें" |
| `data-swb-product-description` | ध्वज | उत्पाद विवरण के लिए कंटेनर | वैकल्पिक |
| `data-swb-product-buttons` | ध्वज | उत्पाद बटन के लिए कंटेनर | आवश्यक |

<a id="advanced-features"></a>
## उन्नत सुविधाएँ

<a id="custom-form-fields"></a>
### कस्टम फॉर्म फ़ील्ड्स

- विभिन्न फ़ील्ड प्रकारों के लिए समर्थन:
  - टेक्स्ट इनपुट
  - पाठ क्षेत्र
  - ड्रॉपडाउन चुनें
  - कस्टम फ़ील्ड प्रकार
- विन्यास योग्य फ़ील्ड विशेषताएँ:
  - Required/optional
  - प्लेसहोल्डर
  - कस्टम सत्यापन पैटर्न
  - Min/max मान
- फ़ील्ड चेकआउट फॉर्म में दिखाई देती हैं
- व्हाट्सएप संदेश में डेटा शामिल है

<a id="enhanced-checkout-experience"></a>
### उन्नत चेकआउट अनुभव

- अनुकूलन योग्य यूआई टेक्स्ट
- विन्यास योग्य प्रपत्र शीर्षक
- कस्टम सबमिट बटन टेक्स्ट
- वैकल्पिक बिलिंग जानकारी
- लचीला फॉर्म लेआउट
- वास्तविक समय सत्यापन
- कार्ट कार्यक्षमता साफ़ करें
- मात्रा प्रबंधन
- सभी कार्ट लाइन आइटमों का सटीक योग

<a id="multi-store-management"></a>
### मल्टी-स्टोर प्रबंधन

- एक ही पेज पर कई स्वतंत्र स्टोर के लिए समर्थन
- प्रत्येक दुकान अपना स्वयं का रखरखाव करती है:
  - शॉपिंग कार्ट
  - थीम सेटिंग्स
  - मुद्रा विन्यास
  - व्हाट्सएप चेकआउट
  - उत्पाद सूची
  - कस्टम फ़ील्ड
  - चेकआउट कॉन्फ़िगरेशन

<a id="enhanced-shopping-cart"></a>
### उन्नत शॉपिंग कार्ट

- पेज रिफ्रेश में लगातार कार्ट स्थिति
- वास्तविक समय मात्रा अद्यतन
- स्वचालित मूल्य गणना
- कार्ट कार्यक्षमता साफ़ करें
- कार्ट आइटम गिनती बैज
- वैकल्पिक फ्लोटिंग कार्ट बटन
- व्यक्तिगत आइटम हटाना
- थोक स्पष्ट विकल्प

<a id="product-management"></a>
### उत्पाद प्रबंधन

- नाम या एसकेयू द्वारा वास्तविक समय में खोज
- उन्नत छँटाई विकल्प:
  - वर्णमाला क्रम में (A-Z/Z-A)
  - कीमत (Low-High/High-Low)
- प्रतिक्रियाशील डिज़ाइन के साथ उत्पाद ग्रिड लेआउट
- उत्पाद छवियों और विवरणों के लिए समर्थन
- कस्टम बटन टेक्स्ट और बाहरी लिंक
- बिक्री बैज समर्थन

<a id="checkout-process"></a>
### चेकआउट प्रक्रिया

1. कार्ट समीक्षा
   - मात्रा सहित आइटम सूची
   - मूल्य सारांश
   - मात्राएँ संपादित करें
   - आइटम हटाएँ
   - सभी विकल्प साफ़ करें
2. ग्राहक सूचना संग्रह
   - पूरा नाम
   - ईमेल पता
   - फ़ोन नंबर
   - डिलिवरी पता
   - कस्टम फ़ील्ड
3. व्हाट्सएप एकीकरण
   - स्वरूपित आदेश विवरण
   - ग्राहक जानकारी
   - कस्टम फ़ील्ड डेटा
   - कुल गणना
   - स्टोर की पहचान

<a id="theming-system"></a>
### थीमिंग सिस्टम

- कस्टम रंग योजनाएं
- सभी घटकों में लगातार स्टाइलिंग
- रिस्पॉन्सिव डिज़ाइन पैटर्न
- आधुनिक यूआई तत्व
- कस्टम बटन स्टाइलिंग
- मोडल इंटरफ़ेस
- फ्लोटिंग कार्ट डिज़ाइन
- सेल बैज स्टाइलिंग

<a id="supported-currencies"></a>
## समर्थित मुद्राएँ

लाइब्रेरी में कई मुद्राओं के लिए फ़ॉर्मेटिंग शामिल है:

- यूएसडी ($)
- यूरो (€)
- जीबीपी (£)
- जेपीवाई (¥)
- सीएनवाई (¥)
- एमवायआर (आरएम)
- एसजीडी (एस$)
- एयूडी (ए$)
- सीएडी (सी$)
- आईएनआर (₹)
- केआरडब्ल्यू (₩)
- THB (฿)
- पीएचपी (₱)
- आईडीआर (आरपी)
- वीएनडी (₫)

<a id="browser-support"></a>
## ब्राउज़र समर्थन

सभी आधुनिक ब्राउज़रों के साथ संगत:

- क्रोम
- फ़ायरफ़ॉक्स
- सफ़ारी
- किनारा
- ओपेरा

<a id="contributing"></a>
## योगदान

योगदान का स्वागत है! कृपया बेझिझक एक पुल अनुरोध सबमिट करें।

<a id="license"></a>
## लाइसेंस

यह प्रोजेक्ट एमआईटी लाइसेंस के तहत लाइसेंस प्राप्त है - विवरण के लिए [LICENSE.md](LICENSE.md) फ़ाइल देखें।

<a id="acknowledgments"></a>
## आभार

- इस लाइब्रेरी को बेहतर बनाने में मदद करने वाले सभी योगदानकर्ताओं को धन्यवाद
- सरल, व्हाट्सएप-आधारित ई-कॉमर्स समाधानों की आवश्यकता से प्रेरित
