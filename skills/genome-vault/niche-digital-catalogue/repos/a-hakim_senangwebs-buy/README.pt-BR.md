# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Esta tradução foi feita com auxílio de tradução automática. O [README em inglês](README.md) é a referência principal. Os exemplos de código e os identificadores da API foram mantidos sem alterações.

SenangWebs Buy (SWB) é uma biblioteca JavaScript leve que transforma atributos HTML em uma solução básica de comércio eletrônico baseada no WhatsApp. Crie experiências de compra dinâmicas com integração de checkout do WhatsApp, filtragem avançada de produtos, suporte para várias lojas e muito mais - tudo com configuração mínima e zero dependências.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

Listagens | | checkout |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## Exemplo

[Mak Cik Sarah's Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## Características

- Configuração declarativa baseada em atributos HTML
- Suporte multiloja com carrinhos e configurações independentes
- Carrinho de compras persistente usando localStorage
- Sistema de checkout baseado em WhatsApp com formulários personalizáveis
- Totais precisos do carrinho de vários itens no modal e no resumo do pedido do WhatsApp
- Filtragem e classificação avançada de produtos
- Funcionalidade de pesquisa em tempo real
- Suporte multimoeda com formatação automática
- Sistema de tema customizável
- Opção de carrinho flutuante
- Links de produtos externos
- Componentes independentes do produto e do carrinho
- Design responsivo para todos os dispositivos
- Zero dependências externas
- Suporte TypeScript
- Suporte a campos de checkout personalizados
- Texto da UI de checkout personalizável
- Gerenciamento aprimorado de carrinho
- Opções avançadas de formulário de cobrança

<a id="installation"></a>
## Instalação

<a id="using-npm"></a>
### Usando npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### Usando um CDN

Inclua SenangWebs Buy diretamente em seu arquivo HTML:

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
### Configuração básica do catálogo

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
### Componentes Independentes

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

A biblioteca é inicializada automaticamente no DOM pronto (é seguro carregar em `<head>` sem `defer`). Também expõe uma API no `SWB` global:

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

Cada chamada `SWB.<method>()` é executada na instância compartilhada que a biblioteca cria automaticamente. `SWB.getInstance()` retorna essa instância, que também está disponível como `window.swb`, para que o código existente no estilo `window.swb.refresh()` continue funcionando. Os métodos estáticos são `refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal` e `formatWhatsAppMessage`.

Quando instalado via npm, a construção UMD também exporta a classe `SWB` para que você possa criar sua própria instância separada:

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## Opções de configuração

<a id="catalog-attributes"></a>
### Atributos do Catálogo

| Atributo | Tipo | Descrição | Padrão |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | sinalizador | Identificador de contêiner do catálogo principal | necessário |
| `data-swb-store-id` | string | Identificador exclusivo de loja | necessário |
| `data-swb-store` | string | Nome do armazenamento para mensagens de checkout | obrigatório |
| `data-swb-whatsapp` | string | Número do WhatsApp para checkout | necessário |
| `data-swb-currency` | string | Código da moeda (USD, EUR, MYR, etc.) | USD |
| `data-swb-color-primary` | string | Cor do tema primário (hex) | #007bff |
| `data-swb-color-secondary` | string | Cor do tema secundário (hex) | #dc3545 |
| `data-swb-cart` | booleano | Enable/disable funcionalidade de carrinho | verdadeiro |
| `data-swb-cart-floating` | booleano | Habilitar botão de carrinho flutuante | falso |
| `data-swb-checkout-title` | string | Título modal de checkout personalizado | "Seu carrinho" |
| `data-swb-enable-billing` | booleano | Enable/disable formulário de cobrança | verdadeiro |
| `data-swb-billing-title` | string | Título do formulário de cobrança personalizado | "Detalhes de cobrança" |
| `data-swb-submit-text` | string | Texto do botão de envio personalizado | "Prosseguir para WhatsApp" |
| `data-swb-custom-fields` | JSON | Configuração de campos de formulário personalizados | [] |

<a id="product-attributes"></a>
### Atributos do Produto

| Atributo | Tipo | Descrição | Padrão |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | sinalizador | Identificador de contêiner de produto | necessário |
| `data-swb-product-sku` | sequência | Produto SKU/ID | necessário |
| `data-swb-product-name` | string | Nome do produto | necessário |
| `data-swb-product-price` | número | Preço do produto | necessário |
| `data-swb-product-link` | string | URL de link de produto externo | opcional |
| `data-swb-product-link-title` | string | Texto do botão de link externo | "Ver detalhes" |
| `data-swb-product-add-cart-title` | string | Adicionar ao carrinho texto do botão | "Adicionar ao carrinho" |
| `data-swb-product-description` | sinalizador | Recipiente para descrição do produto | opcional |
| `data-swb-product-buttons` | bandeira | Recipiente para botões de produto | necessário |

<a id="advanced-features"></a>
## Recursos Avançados

<a id="custom-form-fields"></a>
### Campos de formulário personalizados

- Suporte para vários tipos de campos:
  - Entradas de texto
  - Áreas de texto
  - Selecionar menus suspensos
  - Tipos de campos personalizados
- Atributos de campo configuráveis:
  - Required/optional
  - Espaços reservados
  - Padrões de validação personalizados
  - Valores Min/max
- Os campos aparecem no formulário de checkout
- Dados incluídos na mensagem do WhatsApp

<a id="enhanced-checkout-experience"></a>
### Experiência de checkout aprimorada

- Texto de UI personalizável
- Títulos de formulário configuráveis
- Texto do botão de envio personalizado
- Informações de cobrança opcionais
- Layout de formulário flexível
- Validação em tempo real
- Limpar funcionalidade do carrinho
- Gerenciamento de quantidade
- Totais precisos em todos os itens de linha do carrinho

<a id="multi-store-management"></a>
### Gerenciamento de múltiplas lojas

- Suporte para múltiplas lojas independentes em uma única página
- Cada loja mantém o seu próprio:
  - Carrinho de compras
  - Configurações de tema
  - Configuração de moeda
  - Finalização de compra pelo WhatsApp
  - Catálogo de produtos
  - Campos personalizados
  - Configuração de check-out

<a id="enhanced-shopping-cart"></a>
### Carrinho de compras aprimorado

- Estado persistente do carrinho nas atualizações de página
- Atualizações de quantidade em tempo real
- Cálculos automáticos de preços
- Limpar funcionalidade do carrinho
- Selo de contagem de itens do carrinho
- Botão de carrinho flutuante opcional
- Remoção de item individual
- Opção de limpeza em massa

<a id="product-management"></a>
### Gestão de Produtos

- Pesquisa em tempo real por nome ou SKU
- Opções avançadas de classificação:
  - Alfabético (A-Z/Z-A)
  - Preço (Low-High/High-Low)
- Layout de grade de produto com design responsivo
- Suporte para imagens e descrições de produtos
- Texto de botão personalizado e links externos
- Suporte para crachás de venda

<a id="checkout-process"></a>
### Processo de Checkout

1. Revisão do carrinho
   - Lista de itens com quantidades
   - Resumos de preços
   - Editar quantidades
   - Remover itens
   - Limpar todas as opções
2. Coleta de Informações do Cliente
   - Nome Completo
   - Endereço de e-mail
   - Número de telefone
   - Endereço de entrega
   - Campos Personalizados
3. Integração WhatsApp
   - Detalhes do pedido formatados
   - Informações do cliente
   - Dados de campo personalizado
   - Cálculos totais
   - Identificação da loja

<a id="theming-system"></a>
### Sistema de Temas

- Esquemas de cores personalizados
- Estilo consistente entre componentes
- Padrões de projeto responsivos
- Elementos de UI modernos
- Estilo de botão personalizado
- Interfaces modais
- Projeto de carrinho flutuante
- Estilo de crachá de venda

<a id="supported-currencies"></a>
## Moedas Suportadas

A biblioteca inclui formatação para múltiplas moedas:

- USD ($)
- EUR (€)
- GBP (£)
- JPY (¥)
- CNY (¥)
- MYR (RM)
- SGD (S$)
- AUD (A$)
- CAD (C$)
- INR ($)
- KRW (₩)
- THB (฿)
- PHP (₱)
- IDR (Rp)
- VND(₫)

<a id="browser-support"></a>
## Suporte ao navegador

Compatível com todos os navegadores modernos:

- Cromo
- Raposa de fogo
- Safári
- Borda
- Ópera

<a id="contributing"></a>
## Contribuir

Contribuições são bem-vindas! Sinta-se à vontade para enviar uma solicitação pull.

<a id="license"></a>
## Licença

Este projeto está licenciado sob a Licença MIT - consulte o arquivo [LICENSE.md](LICENSE.md) para obter detalhes.

<a id="acknowledgments"></a>
## Agradecimentos

- Obrigado a todos os colaboradores que ajudaram a melhorar esta biblioteca
- Inspirado pela necessidade de soluções simples de comércio eletrônico baseadas no WhatsApp
