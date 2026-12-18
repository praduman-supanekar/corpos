<div align="center">

# Galeri Busana Buk Suryanti

**Website Katalog & E-Commerce Busana Muslim dan Fashion Wanita — Editorial Boutique, Responsif Semua Resolusi, Checkout Langsung via WhatsApp**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-9A7B56?style=for-the-badge&logo=githubpages&logoColor=white)](https://raihanprnwd.github.io/galeri-busana-buk-suryanti/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1A1715?style=for-the-badge)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#teknologi)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#teknologi)
[![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#teknologi)

<p>
  <a href="https://raihanprnwd.github.io/galeri-busana-buk-suryanti/"><strong>Kunjungi Website Live &rarr;</strong></a>
</p>

</div>

---

## Ringkasan

**Galeri Busana Buk Suryanti** adalah Single Page Application (SPA) katalog dan toko online busana wanita/muslimah yang ringan, tanpa build step, dan langsung siap dipakai calon pembeli di smartphone, tablet, laptop, maupun monitor lebar (2K/4K). Seluruh foto produk menggunakan aset lokal asli dengan alur pemesanan praktis tanpa akun langsung ke WhatsApp admin.

## Fitur Utama

- **Desain Editorial Boutique & Multi-Device**
  - Palet hangat *Soft Alabaster* (`#FAF8F5`), kartu putih bersih, teks *Deep Espresso* (`#1A1715`), dan aksen *Warm Champagne* (`#9A7B56`) dengan pasangan tipografi *Playfair Display* + *Plus Jakarta Sans*.
  - Tata letak adaptif penuh: 1 kolom (`< 360px`), 2 kolom + *Mobile Bottom Navigation Bar* (`360px–639px`), 3 kolom tablet (`640px–1023px`), dan 4 kolom desktop hingga monitor besar (`1024px+`, `max-width: 1360px`).
- **Katalog Interaktif & Filter Real-Time**
  - Visual category lookbook (*Dress & Abaya, Atasan, Celana & Kulot, Mukena*), pencarian instan di navbar & katalog, serta pengurutan (*Terbaru, Harga Terendah, Harga Tertinggi*).
  - Kartu produk dengan rasio seragam `3:4`, hover crossfade foto kedua, preview swatch warna, dan badge status (*Terlaris, Baru, Diskon*).
- **Modal Detail Produk & Panduan Ukuran**
  - Galeri foto lengkap dengan navigasi prev/next & thumbnail, sinkronisasi foto per varian, detail bahan, tabel *Size Chart* (LD, LP, Panjang), serta validasi wajib pilih varian & ukuran.
- **Keranjang Belanja (`localStorage`) & Checkout WhatsApp**
  - Slide-over cart drawer dengan pengaturan jumlah (`+`/`-`), hapus item, subtotal otomatis, dan form data pengiriman.
  - Otomatis menyusun pesan terformat rapi dan mengarahkan ke `https://wa.me/{whatsappNumber}?text=...`.
- **Live Activity Feed (Social Proof)**
  - Notifikasi mengambang compact yang muncul selang-seling setiap 8–12 detik antara pesanan terbaru dan ulasan bintang 5, klik kartu langsung membuka detail produk.
- **Smart CS Chat Assistant (100% Client-Side)**
  - Widget *Mbak Nadia — Admin Buk Suryanti* tanpa API eksternal; membaca `PRODUCTS` & `STORE_CONFIG` secara dinamis untuk menjawab harga, bahan, ukuran, cara pesan, pengiriman, dilengkapi *Quick Reply Chips*, animasi mengetik, dan fallback langsung ke WhatsApp.

## Daftar Koleksi (12 Produk Kurasi)

| Kategori | Produk | Bahan Utama |
| :--- | :--- | :--- |
| **Dress & Abaya** | Melina Abaya Dress — Lace Brokat Slate | Crinkle Airflow Premium + Lace Brokat Eyelet |
| **Atasan** | Jaket Blouse Kancing Bunga (Taupe & Deep Navy) | Katun Twill Washed Premium |
| **Atasan** | Blouse Kerah Peter Pan Tartan (Mocca & Olive) | Katun Flanel Lembut Premium |
| **Celana & Kulot** | Celana Mocci Balloon (Dark Espresso, Caramel, Navy, Jetblack) | Katun Linen Crinkle Premium |
| **Celana & Kulot** | Kulot Barel Highwaist (Khaki, Cream, Denim Blue, Black, White) | Semi-Wool / Katun Twill Tailored |
| **Mukena** | Mukena Lisa Princes Silk 3D (Champagne Gold, Dusty Rose, Jetblack, Ivory) | Silk 3D Embos Import Jumbo + Tas Mutiara |

## Struktur Proyek

```text
.
├── index.html               # Halaman utama SPA (semantik, mobile bottom bar, modal, drawer, CS widget)
├── styles.css               # Sistem desain editorial boutique & breakpoint semua resolusi
├── app.js                   # Logika katalog, keranjang, checkout WA, activity feed, dan Smart CS engine
├── config.js                # Konfigurasi pusat toko (nama brand, nomor WhatsApp, sosmed, jam operasional)
├── data/
│   ├── products.js          # Data produk, harga, varian, size chart, dan path foto lokal
│   └── activity-feed.js     # Data social proof pembelian & ulasan bintang 5
├── Assets/                  # Aset foto produk asli per folder kategori
├── LICENSE                  # Lisensi MIT
└── README.md
```

## Kustomisasi Cepat

### 1. Ubah Identitas & Nomor WhatsApp Admin
Edit [config.js](config.js):

```js
window.STORE_CONFIG = {
  storeName: "Galeri Busana Buk Suryanti",
  whatsappNumber: "6281234567890", // Format internasional tanpa + atau 0 di depan
  storeLocation: "Indonesia",
  operationalHours: "Senin – Sabtu, 08.00 – 20.00 WIB",
  shippingInfo: "Pengiriman ke seluruh Indonesia (JNE, J&T, SiCepat, & Kurir Instan)"
};
```

### 2. Tambah atau Ubah Produk
Edit array `window.PRODUCTS` di [data/products.js](data/products.js) dan simpan fotonya di dalam folder `Assets/`.

## Menjalankan Secara Lokal

Tidak memerlukan Node build tools atau bundler.

```bash
git clone https://github.com/RaihanPrnwd/galeri-busana-buk-suryanti.git
cd galeri-busana-buk-suryanti
```

Buka langsung `index.html` di browser, atau jalankan server lokal ringan (misalnya Live Server VS Code / `python -m http.server`).

## Teknologi

- **HTML5 Semantik** — aksesibel dengan atribut ARIA dan struktur bersih
- **CSS3 Modern** — CSS Variables, Grid, Flexbox, `clamp()` fluid typography, `backdrop-filter`
- **Vanilla JavaScript (ES6+)** — nol dependensi eksternal, cepat dimuat di jaringan seluler
- **GitHub Pages** — hosting statis gratis langsung dari branch `main`

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).
