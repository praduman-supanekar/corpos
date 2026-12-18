# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Diese Übersetzung wurde maschinell unterstützt. Das [englische README](README.md) ist die maßgebliche Referenz. Codebeispiele und API-Bezeichner bleiben unverändert.

SenangWebs Buy (SWB) ist eine leichtgewichtige JavaScript-Bibliothek, die HTML-Attribute in eine grundlegende WhatsApp-basierte E-Commerce-Lösung umwandelt. Erstellen Sie dynamische Einkaufserlebnisse mit WhatsApp-Checkout-Integration, erweiterter Produktfilterung, Multi-Store-Unterstützung und mehr – alles mit minimalem Setup und ohne Abhängigkeiten.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| Auflistungen | Kasse |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## Beispiel

[Mak Cik Sarahs Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## Merkmale

- Deklarative, auf HTML-Attributen basierende Konfiguration
- Multi-Store-Unterstützung mit unabhängigen Warenkörben und Einstellungen
- Persistenter Warenkorb mit localStorage
- WhatsApp-basiertes Checkout-System mit anpassbaren Formularen
- Genaue Warenkorbsummen für mehrere Artikel im Modal und in der WhatsApp-Bestellzusammenfassung
- Erweiterte Produktfilterung und -sortierung
- Echtzeit-Suchfunktion
- Unterstützung mehrerer Währungen mit automatischer Formatierung
- Anpassbares Themensystem
- Floating-Cart-Option
- Externe Produktlinks
- Unabhängige Produkt- und Warenkorbkomponenten
- Responsive Design für alle Geräte
- Keine externen Abhängigkeiten
- TypeScript-Unterstützung
- Unterstützung für benutzerdefinierte Checkout-Felder
- Anpassbarer Text der Checkout-Benutzeroberfläche
- Verbesserte Warenkorbverwaltung
- Erweiterte Abrechnungsformularoptionen

## Installation

<a id="using-npm"></a>
### Verwendung von npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### Verwendung eines CDN

Fügen Sie SenangWebs Buy direkt in Ihre HTML-Datei ein:

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## Verwendung

<a id="basic-catalog-setup"></a>
### Grundlegendes Katalog-Setup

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
### Unabhängige Komponenten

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
### JavaScript-API

Die Bibliothek initialisiert sich automatisch, wenn DOM bereit ist (sicheres Laden in `<head>` ohne `defer`). Außerdem wird eine API auf der globalen Seite `SWB` verfügbar gemacht:

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

Jeder `SWB.<method>()`-Aufruf wird auf der gemeinsam genutzten Instanz ausgeführt, die die Bibliothek automatisch erstellt. `SWB.getInstance()` gibt diese Instanz zurück, die auch als `window.swb` verfügbar ist, sodass vorhandener Code im `window.swb.refresh()`-Stil weiterhin funktioniert. Die statischen Methoden sind `refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal` und `formatWhatsAppMessage`.

Bei der Installation über npm exportiert der UMD-Build auch die Klasse `SWB`, sodass Sie Ihre eigene separate Instanz erstellen können:

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## Konfigurationsoptionen

<a id="catalog-attributes"></a>
### Katalogattribute

| Attribut | Typ | Beschreibung | Standard |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | Flag | Hauptkatalog-Container-ID | erforderlich |
| `data-swb-store-id` | Zeichenfolge | Eindeutige Geschäftskennung | erforderlich |
| `data-swb-store` | Zeichenfolge | Speichername für Checkout-Nachrichten | erforderlich |
| `data-swb-whatsapp` | Zeichenfolge | WhatsApp-Nummer für den Checkout | erforderlich |
| `data-swb-currency` | Zeichenfolge | Währungscode (USD, EUR, MYR usw.) | USD |
| `data-swb-color-primary` | Zeichenfolge | Primäre Designfarbe (hex) | #007bff |
| `data-swb-color-secondary` | Zeichenfolge | Sekundäre Designfarbe (hex) | #dc3545 |
| `data-swb-cart` | boolescher Wert | Enable/disable Warenkorbfunktionalität | wahrer |
| `data-swb-cart-floating` | boolean | Floating-Cart-Schaltfläche aktivieren | false |
| `data-swb-checkout-title` | Zeichenfolge | Benutzerdefinierter modaler Checkout-Titel | „Ihr Warenkorb“ |
| `data-swb-enable-billing` | boolean | Enable/disable Abrechnungsformular | true |
| `data-swb-billing-title` | Zeichenfolge | Benutzerdefinierter Rechnungsformulartitel | „Rechnungsdetails“ |
| `data-swb-submit-text` | Zeichenfolge | Benutzerdefinierter Text für die Schaltfläche „Senden“ | „Weiter zu WhatsApp“ |
| `data-swb-custom-fields` | JSON | Benutzerdefinierte Formularfeldkonfiguration | [] |

<a id="product-attributes"></a>
### Produktattribute

| Attribut | Typ | Beschreibung | Standard |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | Flag | Produktbehälter-ID | erforderlich |
| `data-swb-product-sku` | Zeichenfolge | Produkt SKU/ID | erforderlich |
| `data-swb-product-name` | Zeichenfolge | Produktname | erforderlich |
| `data-swb-product-price` | Nummer | Produktpreis | erforderlich |
| `data-swb-product-link` | Zeichenfolge | Externe Produktlink-URL | optional |
| `data-swb-product-link-title` | Zeichenfolge | Externer Link-Schaltflächentext | „Details anzeigen“ |
| `data-swb-product-add-cart-title` | Zeichenfolge | Text der Schaltfläche „Zum Warenkorb hinzufügen“ | „Zum Warenkorb hinzufügen“ |
| `data-swb-product-description` | Flag | Container für Produktbeschreibung | optional |
| `data-swb-product-buttons` | Flag | Container für Produktschaltflächen | erforderlich |

<a id="advanced-features"></a>
## Erweiterte Funktionen

<a id="custom-form-fields"></a>
### Benutzerdefinierte Formularfelder

- Unterstützung verschiedener Feldtypen:
  - Texteingaben
  - Textbereiche
  - Dropdown-Menüs auswählen
  - Benutzerdefinierte Feldtypen
- Konfigurierbare Feldattribute:
  - Required/optional
  - Platzhalter
  - Benutzerdefinierte Validierungsmuster
  - Min/max-Werte
- Felder erscheinen im Checkout-Formular
- In der WhatsApp-Nachricht enthaltene Daten

<a id="enhanced-checkout-experience"></a>
### Verbessertes Checkout-Erlebnis

- Anpassbarer UI-Text
- Konfigurierbare Formulartitel
- Benutzerdefinierter Text für die Schaltfläche „Senden“.
- Optionale Rechnungsinformationen
- Flexibles Formularlayout
- Echtzeitvalidierung
- Übersichtliche Warenkorb-Funktionalität
- Mengenmanagement
- Genaue Gesamtsummen für alle Warenkorbpositionen

<a id="multi-store-management"></a>
### Multi-Store-Management

- Unterstützung für mehrere unabhängige Geschäfte auf einer einzigen Seite
- Jedes Geschäft unterhält sein eigenes:
  - Warenkorb
  - Theme-Einstellungen
  - Währungskonfiguration
  - WhatsApp-Checkout
  - Produktkatalog
  - Benutzerdefinierte Felder
  - Checkout-Konfiguration

<a id="enhanced-shopping-cart"></a>
### Erweiterter Warenkorb

- Permanenter Warenkorbstatus über Seitenaktualisierungen hinweg
- Mengenaktualisierungen in Echtzeit
- Automatische Preisberechnungen
- Klare Warenkorbfunktionalität
- Abzeichen für die Anzahl der Artikel im Warenkorb
- Optionaler schwebender Warenkorb-Button
- Entnahme einzelner Gegenstände
- Massenlöschoption

<a id="product-management"></a>
### Produktmanagement

- Echtzeitsuche nach Name oder SKU
- Erweiterte Sortieroptionen:
  - Alphabetisch (A-Z/Z-A)
  - Preis (Low-High/High-Low)
- Produktrasterlayout mit responsivem Design
- Unterstützung für Produktbilder und Beschreibungen
- Benutzerdefinierter Schaltflächentext und externe Links
- Unterstützung für Verkaufsabzeichen

<a id="checkout-process"></a>
### Checkout-Prozess

1. Warenkorbbewertung
   - Artikelliste mit Mengenangaben
   - Preisübersichten
   - Mengen bearbeiten
   - Gegenstände entfernen
   - Option „Alle löschen“.
2. Sammlung von Kundeninformationen
   - Vollständiger Name
   - E-Mail-Adresse
   - Telefonnummer
   - Lieferadresse
   - Benutzerdefinierte Felder
3. WhatsApp-Integration
   - Formatierte Bestelldetails
   - Kundeninformationen
   - Benutzerdefinierte Felddaten
   - Gesamtberechnungen
   - Filialidentifikation

<a id="theming-system"></a>
### Theming-System

- Benutzerdefinierte Farbschemata
- Konsistentes Design über alle Komponenten hinweg
- Responsive Designmuster
- Moderne UI-Elemente
- Benutzerdefiniertes Tastendesign
- Modale Schnittstellen
- Schwimmendes Wagendesign
- Gestaltung des Verkaufsabzeichens

<a id="supported-currencies"></a>
## Unterstützte Währungen

Die Bibliothek umfasst Formatierungen für mehrere Währungen:

- USD ($)
- EUR (€)
- GBP (£)
- JPY (¥)
- CNY (¥)
- MYR (RM)
- SGD (S$)
- AUD (A$)
- CAD (C$)
- INR (£)
- KRW (₩)
- THB (฿)
- PHP (₱)
- IDR (Rp)
- VND (₫)

<a id="browser-support"></a>
## Browser-Unterstützung

Kompatibel mit allen modernen Browsern:

- Chrom
- Firefox
- Safari
- Kante
- Oper

<a id="contributing"></a>
## Mitwirken

Beiträge sind willkommen! Bitte senden Sie gerne einen Pull Request.

<a id="license"></a>
## Lizenz

Dieses Projekt ist unter der MIT-Lizenz lizenziert – Einzelheiten finden Sie in der Datei [LICENSE.md](LICENSE.md).

<a id="acknowledgments"></a>
## Danksagungen

- Vielen Dank an alle Mitwirkenden, die zur Verbesserung dieser Bibliothek beigetragen haben
- Inspiriert durch den Bedarf an einfachen, WhatsApp-basierten E-Commerce-Lösungen
