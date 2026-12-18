# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Esta traducción se ha realizado con ayuda de traducción automática. El [README en inglés](README.md) es la fuente de referencia. Los ejemplos de código y los identificadores de la API se conservan sin cambios.

SenangWebs Buy (SWB) es una biblioteca JavaScript liviana que transforma atributos HTML en una solución básica de comercio electrónico basada en WhatsApp. Cree experiencias de compra dinámicas con la integración de pago de WhatsApp, filtrado avanzado de productos, soporte para múltiples tiendas y más, todo con una configuración mínima y sin dependencias.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| listados | pago |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## Ejemplo

[Mak Cik Sarah's Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## Características

- Configuración declarativa basada en atributos HTML
- Soporte para múltiples tiendas con carros y configuraciones independientes
- Carro de compras persistente usando localStorage
- Sistema de pago basado en WhatsApp con formularios personalizables
- Totales precisos de carritos de artículos múltiples en el resumen de pedidos modal y de WhatsApp
- Filtrado y clasificación avanzados de productos.
- Funcionalidad de búsqueda en tiempo real
- Soporte multidivisa con formato automático
- Sistema de tematización personalizable
- Opción de carro flotante
- Enlaces de productos externos
- Componentes independientes del producto y del carrito.
- Diseño responsivo para todos los dispositivos
- Cero dependencias externas
- Compatibilidad con TypeScript
- Compatibilidad con campos de pago personalizados
- Texto de interfaz de usuario de pago personalizable
- Gestión de carrito mejorada
- Opciones avanzadas de formulario de facturación

<a id="installation"></a>
## Instalación

<a id="using-npm"></a>
### Usando npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### Usando una CDN

Incluya SenangWebs Buy directamente en su archivo HTML:

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## Uso

<a id="basic-catalog-setup"></a>
### Configuración básica del catálogo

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
### Componentes independientes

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
### API de JavaScript

La biblioteca se inicializa automáticamente en DOM listo (es seguro cargar en `<head>` sin `defer`). También expone una API en el global `SWB`:

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

Cada llamada `SWB.<method>()` se ejecuta en la instancia compartida que la biblioteca crea automáticamente. `SWB.getInstance()` devuelve esa instancia, que también está disponible como `window.swb`, por lo que el código de estilo `window.swb.refresh()` existente sigue funcionando. Los métodos estáticos son `refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal` y `formatWhatsAppMessage`.

Cuando se instala a través de npm, la compilación UMD también exporta la clase `SWB` para que pueda crear su propia instancia separada:

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## Opciones de configuración

<a id="catalog-attributes"></a>
### Atributos del catálogo

| Atributo | Tipo | Descripción | Predeterminado |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | bandera | Identificador de contenedor del catálogo principal | requerido |
| `data-swb-store-id` | cadena | Identificador de tienda único | requerido |
| `data-swb-store` | cadena | Nombre de la tienda para mensajes de pago | requerido |
| `data-swb-whatsapp` | cadena | Número de WhatsApp para realizar el pago | requerido |
| `data-swb-currency` | cadena | Código de moneda (USD, EUR, MYR, etc.) | USD |
| `data-swb-color-primary` | cadena | Color del tema principal (hexadecimal) | #007bff |
| `data-swb-color-secondary` | cadena | Color de tema secundario (hexadecimal) | #dc3545 |
| `data-swb-cart` | booleano | Enable/disable funcionalidad del carrito | verdadero |
| `data-swb-cart-floating` | booleano | Habilitar botón de carrito flotante | false |
| `data-swb-checkout-title` | cadena | Título modal de pago personalizado | "Su carrito" |
| `data-swb-enable-billing` | booleano | Enable/disable formulario de facturación | verdadero |
| `data-swb-billing-title` | cadena | Título del formulario de facturación personalizado | "Detalles de facturación" |
| `data-swb-submit-text` | cadena | Texto del botón de envío personalizado | "Continuar con WhatsApp" |
| `data-swb-custom-fields` | JSON | Configuración de campos de formulario personalizados | [] |

<a id="product-attributes"></a>
### Atributos del producto

| Atributo | Tipo | Descripción | Por defecto |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | bandera | Identificador de contenedor de producto | requerido |
| `data-swb-product-sku` | cadena | Producto SKU/ID | requerido |
| `data-swb-product-name` | cadena | Nombre del producto | requerido |
| `data-swb-product-price` | número | Precio del producto | requerido |
| `data-swb-product-link` | cadena | URL de enlace de producto externo | opcional |
| `data-swb-product-link-title` | cadena | Texto del botón de enlace externo | "Ver detalles" |
| `data-swb-product-add-cart-title` | cadena | Texto del botón Agregar al carrito | "Agregar al carrito" |
| `data-swb-product-description` | flag | Contenedor para descripción del producto | opcional |
| `data-swb-product-buttons` | flag | Contenedor para botones de producto | requerido |

<a id="advanced-features"></a>
## Funciones avanzadas

<a id="custom-form-fields"></a>
### Campos de formulario personalizados

- Soporte para varios tipos de campos:
  - Entradas de texto
  - Áreas de texto
  - Seleccionar menús desplegables
  - Tipos de campos personalizados
- Atributos de campo configurables:
  - Required/optional
  - Marcadores de posición
  - Patrones de validación personalizados
  - Valores Min/max
- Los campos aparecen en el formulario de pago
- Datos incluidos en el mensaje de WhatsApp

<a id="enhanced-checkout-experience"></a>
### Experiencia de pago mejorada

- Texto de interfaz de usuario personalizable
- Títulos de formulario configurables
- Texto del botón de envío personalizado
- Información de facturación opcional
- Diseño de formulario flexible
- Validación en tiempo real
- Borrar funcionalidad del carrito
- Gestión de cantidades
- Totales precisos en todas las líneas de artículos del carrito

<a id="multi-store-management"></a>
### Gestión de múltiples tiendas

- Soporte para múltiples tiendas independientes en una sola página
- Cada tienda mantiene su propia:
  - Carrito de compras
  - Configuración del tema
  - Configuración de moneda
  - Pago por WhatsApp
  - Catálogo de productos
  - Campos personalizados
  - Configuración de pago

<a id="enhanced-shopping-cart"></a>
### Carrito de compras mejorado

- Estado del carrito persistente en las actualizaciones de la página
- Actualizaciones de cantidades en tiempo real
- Cálculos automáticos de precios.
- Borrar funcionalidad del carrito
- Insignia de recuento de artículos del carrito
- Botón de carro flotante opcional
- Eliminación de elementos individuales
- Opción de borrado masivo

<a id="product-management"></a>
### Gestión de productos

- Búsqueda en tiempo real por nombre o SKU
- Opciones de clasificación avanzadas:
  - Alfabético (A-Z/Z-A)
  - Precio (Low-High/High-Low)
- Diseño de cuadrícula de productos con diseño responsivo
- Soporte para imágenes y descripciones de productos.
- Texto de botón personalizado y enlaces externos
- Soporte de insignias de venta

<a id="checkout-process"></a>
### Proceso de pago

1. Revisión del carrito
   - Lista de artículos con cantidades
   - Resúmenes de precios
   - Editar cantidades
   - Eliminar elementos
   - Opción Borrar todo
2. Recopilación de información del cliente
   - Nombre completo
   - Dirección de correo electrónico
   - Número de teléfono
   - Dirección de entrega
   - Campos personalizados
3. Integración de WhatsApp
   - Detalles del pedido formateado
   - Información del cliente
   - Datos de campo personalizados
   - Cálculos totales
   - Identificación de la tienda

<a id="theming-system"></a>
### Sistema de tematización

- Esquemas de colores personalizados
- Estilo consistente en todos los componentes
- Patrones de diseño responsivos
- Elementos de la interfaz de usuario moderna
- Estilo de botón personalizado
- Interfaces modales
- Diseño de carro flotante
- Estilo de insignia de venta

<a id="supported-currencies"></a>
## Monedas admitidas

La biblioteca incluye formato para múltiples monedas:

- USD ($)
- EUR (€)
- Libra esterlina (£)
- JPY (¥)
- CNY (¥)
- MYR (RM)
- SGD (S$)
- AUD (A$)
- CAD (C$)
- INR ($)
- KRW (₩)
- THB (฿)
- PHP ($)
- IDR (RP)
- VND ($)

<a id="browser-support"></a>
## Soporte del navegador

Compatible con todos los navegadores modernos:

- Cromo
- Firefox
- Safari
- Borde
- Ópera

<a id="contributing"></a>
## Contribuyendo

¡Las contribuciones son bienvenidas! No dude en enviar una solicitud de extracción.

<a id="license"></a>
## Licencia

Este proyecto tiene la licencia MIT; consulte el archivo [LICENSE.md](LICENSE.md) para obtener más detalles.

<a id="acknowledgments"></a>
## Agradecimientos

- Gracias a todos los contribuyentes que han ayudado a mejorar esta biblioteca.
- Inspirado por la necesidad de soluciones de comercio electrónico sencillas basadas en WhatsApp
