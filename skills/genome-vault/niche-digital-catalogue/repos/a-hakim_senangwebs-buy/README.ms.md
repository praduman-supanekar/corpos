# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Terjemahan ini dibantu mesin. Rujuk [README bahasa Inggeris](README.md) sebagai sumber rujukan utama. Contoh kod dan pengecam API dikekalkan seperti asal.

SenangWebs Buy (SWB) ialah pustaka JavaScript ringan yang mengubah atribut HTML menjadi penyelesaian e-dagang asas WhatsApp. Cipta pengalaman beli-belah dinamik dengan penyepaduan pembayaran WhatsApp, penapisan produk lanjutan, sokongan berbilang kedai dan banyak lagi - semuanya dengan persediaan minimum dan kebergantungan sifar.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| penyenaraian | pembayaran |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## Contoh

[Mak Cik Sarah's Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## Ciri-ciri

- Konfigurasi berasaskan atribut HTML Deklaratif
- Sokongan berbilang kedai dengan troli dan tetapan bebas
- Troli beli-belah yang berterusan menggunakan localStorage
- Sistem pembayaran berasaskan WhatsApp dengan borang yang boleh disesuaikan
- Jumlah troli berbilang item yang tepat dalam ringkasan pesanan modal dan WhatsApp
- Penapisan dan pengisihan produk lanjutan
- Fungsi carian masa nyata
- Sokongan berbilang mata wang dengan pemformatan automatik
- Sistem tema boleh disesuaikan
- Pilihan troli terapung
- Pautan produk luaran
- Produk bebas dan komponen troli
- Reka bentuk responsif untuk semua peranti
- Sifar kebergantungan luaran
- Sokongan TypeScript
- Sokongan medan pembayaran tersuai
- Teks UI pembayaran boleh disesuaikan
- Pengurusan troli dipertingkatkan
- Pilihan borang pengebilan lanjutan

<a id="installation"></a>
## Pemasangan

<a id="using-npm"></a>
### Menggunakan npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### Menggunakan CDN

Sertakan SenangWebs Buy terus dalam fail HTML anda:

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## Penggunaan

<a id="basic-catalog-setup"></a>
### Persediaan Katalog Asas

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
### Komponen Bebas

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
### API JavaScript

Pustaka dimulakan secara automatik pada DOM sedia (selamat untuk dimuatkan dalam `<head>` tanpa `defer`). Ia juga mendedahkan API pada `SWB` global:

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

setiap satu`SWB.<method>()`panggilan berjalan pada contoh kongsi yang dibuat oleh pustaka secara automatik.`SWB.getInstance()`mengembalikan contoh itu, yang juga tersedia sebagai`window.swb`, begitu wujud`window.swb.refresh()`kod gaya terus berfungsi. Kaedah statik ialah`refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal`dan`formatWhatsAppMessage`.

Apabila dipasang melalui npm, binaan UMD juga mengeksport kelas `SWB` supaya anda boleh membuat contoh berasingan anda sendiri:

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## Pilihan Konfigurasi

<a id="catalog-attributes"></a>
### Atribut Katalog

| Atribut | Jenis | Penerangan | Lalai |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | bendera | Pengecam bekas katalog utama | diperlukan |
| `data-swb-store-id` | rentetan | Pengecam kedai unik | diperlukan |
| `data-swb-store` | rentetan | Nama kedai untuk mesej pembayaran | diperlukan |
| `data-swb-whatsapp` | rentetan | Nombor WhatsApp untuk pembayaran | diperlukan |
| `data-swb-currency` | rentetan | Kod mata wang (USD, EUR, MYR, dll.) | USD |
| `data-swb-color-primary` | rentetan | Warna tema utama (hex) | #007bff |
| `data-swb-color-secondary` | rentetan | Warna tema sekunder (hex) | #dc3545 |
| `data-swb-cart` | boolean | Enable/disable fungsi troli | benar |
| `data-swb-cart-floating` | boolean | Dayakan butang troli terapung | palsu |
| `data-swb-checkout-title` | rentetan | Tajuk modal pembayaran tersuai | "Keranjang Anda" |
| `data-swb-enable-billing` | boolean | Enable/disable borang pengebilan | benar |
| `data-swb-billing-title` | rentetan | Tajuk borang pengebilan tersuai | "Butiran Pengebilan" |
| `data-swb-submit-text` | rentetan | Teks butang serahkan tersuai | "Teruskan ke WhatsApp" |
| `data-swb-custom-fields` | JSON | Konfigurasi medan borang tersuai | [] |

<a id="product-attributes"></a>
### Atribut Produk

| Atribut | Jenis | Penerangan | Lalai |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | bendera | Pengecam bekas produk | diperlukan |
| `data-swb-product-sku` | rentetan | Produk SKU/ID | diperlukan |
| `data-swb-product-name` | rentetan | Nama produk | diperlukan |
| `data-swb-product-price` | nombor | Harga produk | diperlukan |
| `data-swb-product-link` | rentetan | URL pautan produk luaran | pilihan |
| `data-swb-product-link-title` | rentetan | Teks butang pautan luar | "Lihat Butiran" |
| `data-swb-product-add-cart-title` | rentetan | Tambahkan ke troli teks butang | "Tambah ke Troli" |
| `data-swb-product-description` | bendera | Bekas untuk penerangan produk | pilihan |
| `data-swb-product-buttons` | bendera | Bekas untuk butang produk | diperlukan |

<a id="advanced-features"></a>
## Ciri Lanjutan

<a id="custom-form-fields"></a>
### Medan Borang Tersuai

- Sokongan untuk pelbagai jenis medan:
  - Input teks
  - Textareas
  - Pilih lungsur turun
  - Jenis medan tersuai
- Atribut medan boleh dikonfigurasikan:
  - Required/optional
  - Pemegang tempat
  - Corak pengesahan tersuai
  - Nilai Min/max
- Medan muncul dalam borang pembayaran
- Data disertakan dalam mesej WhatsApp

<a id="enhanced-checkout-experience"></a>
### Pengalaman Checkout yang Dipertingkatkan

- Teks UI boleh disesuaikan
- Tajuk borang boleh dikonfigurasikan
- Teks butang hantar tersuai
- Maklumat pengebilan pilihan
- Susun atur borang yang fleksibel
- Pengesahan masa nyata
- Kosongkan fungsi troli
- Pengurusan kuantiti
- Jumlah tepat merentas semua item baris troli

<a id="multi-store-management"></a>
### Pengurusan Berbilang Stor

- Sokongan untuk berbilang kedai bebas pada satu halaman
- Setiap kedai mengekalkan sendiri:
  - Troli beli-belah
  - Tetapan tema
  - Konfigurasi mata wang
  - WhatsApp daftar keluar
  - Katalog produk
  - Medan tersuai
  - Konfigurasi pembayaran

<a id="enhanced-shopping-cart"></a>
### Troli Beli-belah Dipertingkat

- Keadaan troli yang berterusan merentas penyegaran halaman
- Kemas kini kuantiti masa nyata
- Pengiraan harga automatik
- Kosongkan fungsi troli
- Lencana kiraan item troli
- Butang troli terapung pilihan
- Penyingkiran item individu
- Pilihan jelas pukal

<a id="product-management"></a>
### Pengurusan Produk

- Carian masa nyata mengikut nama atau SKU
- Pilihan pengisihan lanjutan:
  - Abjad (A-Z/Z-A)
  - Harga (Low-High/High-Low)
- Susun atur grid produk dengan reka bentuk responsif
- Sokongan untuk imej dan penerangan produk
- Teks butang tersuai dan pautan luaran
- Sokongan lencana jualan

<a id="checkout-process"></a>
### Proses Pembayaran

1. Semakan Troli
   - Senarai item dengan kuantiti
   - Ringkasan harga
   - Edit kuantiti
   - Alih keluar item
   - Kosongkan semua pilihan
2. Pengumpulan Maklumat Pelanggan
   - Nama Penuh
   - Alamat E-mel
   - Nombor Telefon
   - Alamat Penghantaran
   - Medan Tersuai
3. Integrasi WhatsApp
   - Butiran pesanan terformat
   - Maklumat pelanggan
   - Data medan tersuai
   - Jumlah pengiraan
   - Pengenalan kedai

<a id="theming-system"></a>
### Sistem Tema

- Skim warna tersuai
- Penggayaan yang konsisten merentas komponen
- Corak reka bentuk responsif
- Elemen UI moden
- Penggayaan butang tersuai
- Antara muka modal
- Reka bentuk troli terapung
- Penggayaan lencana jualan

<a id="supported-currencies"></a>
## Mata Wang Disokong

Pustaka termasuk pemformatan untuk berbilang mata wang:

- USD ($)
- EUR (€)
- GBP (£)
- JPY (¥)
- CNY (¥)
- MYR (RM)
- SGD (S$)
- AUD (A$)
- CAD (C$)
- INR (₹)
- KRW (₩)
- THB (฿)
- PHP (₱)
- IDR (Rp)
- VND (₫)

<a id="browser-support"></a>
## Sokongan Penyemak Imbas

Serasi dengan semua penyemak imbas moden:

- Chrome
- Firefox
- Safari
- Tepi
- Opera

<a id="contributing"></a>
## Menyumbang

Sumbangan dialu-alukan! Sila serahkan Permintaan Tarik.

<a id="license"></a>
## Lesen

Projek ini dilesenkan di bawah Lesen MIT - lihat fail [LICENSE.md](LICENSE.md) untuk butiran.

<a id="acknowledgments"></a>
## Penghargaan

- Terima kasih kepada semua penyumbang yang telah membantu menambah baik pustaka ini
- Diilhamkan oleh keperluan untuk penyelesaian e-dagang berasaskan WhatsApp yang ringkas
