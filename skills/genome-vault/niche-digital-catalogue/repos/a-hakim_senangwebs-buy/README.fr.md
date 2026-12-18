# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Cette traduction a été réalisée avec une assistance automatique. Le [README en anglais](README.md) fait référence. Les exemples de code et les identifiants de l’API sont conservés tels quels.

SenangWebs Buy (SWB) est une bibliothèque JavaScript légère qui transforme les attributs HTML en une solution de commerce électronique de base basée sur WhatsApp. Créez des expériences d'achat dynamiques avec l'intégration de paiement WhatsApp, le filtrage avancé des produits, la prise en charge de plusieurs magasins et bien plus encore, le tout avec une configuration minimale et aucune dépendance.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

Listes | Caisse | |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## Exemple

[Mak Cik Sarah's Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## Caractéristiques

- Configuration déclarative basée sur les attributs HTML
- Prise en charge de plusieurs magasins avec paniers et paramètres indépendants
- Panier d'achat persistant utilisant localStorage
- Système de paiement basé sur WhatsApp avec formulaires personnalisables
- Totaux précis du panier multi-articles dans le résumé de la commande modale et WhatsApp
- Filtrage et tri avancés des produits
- Fonctionnalité de recherche en temps réel
- Prise en charge multi-devises avec formatage automatique
- Système de thèmes personnalisable
- Option chariot flottant
- Liens vers des produits externes
- Composants indépendants du produit et du chariot
- Conception réactive pour tous les appareils
- Zéro dépendance externe
- Prise en charge de TypeScript
- Prise en charge des champs de paiement personnalisés
- Texte d'interface utilisateur de paiement personnalisable
- Gestion améliorée des paniers
- Options avancées du formulaire de facturation

## Installation

<a id="using-npm"></a>
### Utilisation de npm

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### Utilisation d'un CDN

Incluez SenangWebs Buy directement dans votre fichier HTML :

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## Utilisation

<a id="basic-catalog-setup"></a>
### Configuration de base du catalogue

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
### Composants indépendants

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

La bibliothèque s'initialise automatiquement lorsque le DOM est prêt (chargement sécurisé dans `<head>` sans `defer`). Il expose également une API sur le global `SWB` :

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

Chaque appel `SWB.<method>()` s'exécute sur l'instance partagée que la bibliothèque crée automatiquement. `SWB.getInstance()` renvoie cette instance, qui est également disponible sous le nom `window.swb`, de sorte que le code de style `window.swb.refresh()` existant continue de fonctionner. Les méthodes statiques sont `refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal` et `formatWhatsAppMessage`.

Lorsqu'elle est installée via npm, la version UMD exporte également la classe `SWB` afin que vous puissiez créer votre propre instance distincte :

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## Options de configuration

<a id="catalog-attributes"></a>
### Attributs du catalogue

| Attribut | Type | Description | Valeur par défaut |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` Indicateur | | Identifiant du conteneur du catalogue principal | requis |
| `data-swb-store-id` | chaîne | Identifiant unique du magasin | requis |
| `data-swb-store` | chaîne | Nom du magasin pour les messages de paiement | requis |
| `data-swb-whatsapp` | chaîne | Numéro WhatsApp pour le paiement | requis |
| `data-swb-currency` | chaîne | Code monétaire (USD, EUR, MYR, etc.) | USD |
| `data-swb-color-primary` | chaîne | Couleur du thème primaire (hexadécimal) | #007bff |
| `data-swb-color-secondary` | chaîne | Couleur du thème secondaire (hexadécimal) | #dc3545 |
| `data-swb-cart` | booléen | Enable/disable fonctionnalité de chariot | vrai |
| `data-swb-cart-floating` | booléen | Activer le bouton de panier flottant | false |
| `data-swb-checkout-title` | chaîne | Titre modal de paiement personnalisé | « Votre panier » |
| `data-swb-enable-billing` | booléen | Enable/disable formulaire de facturation | vrai |
| `data-swb-billing-title` Chaîne | | Titre du formulaire de facturation personnalisé | « Détails de facturation » |
| `data-swb-submit-text` Chaîne | | Texte du bouton de soumission personnalisé | « Passer à WhatsApp » |
| `data-swb-custom-fields` | JSON | Configuration des champs de formulaire personnalisés | [] |

<a id="product-attributes"></a>
### Attributs du produit

| Attribut | Type | Description | Valeur par défaut |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` Indicateur | | Identificateur du contenant du produit | requis |
| `data-swb-product-sku` | chaîne | Produit SKU/ID | requis |
| `data-swb-product-name` Chaîne | | Nom du produit | requis |
| `data-swb-product-price` Numéro | | Prix du produit | requis |
| `data-swb-product-link` | chaîne | Lien externe vers le produit URL | en option |
| `data-swb-product-link-title` | chaîne | Texte du bouton de lien externe | "Afficher les détails" |
| `data-swb-product-add-cart-title` | chaîne | Ajouter au panier texte du bouton | "Ajouter au panier" |
| `data-swb-product-description` | drapeau | Conteneur pour la description du produit | en option |
| `data-swb-product-buttons` | drapeau | Conteneur pour boutons de produits | requis |

<a id="advanced-features"></a>
## Fonctionnalités avancées

<a id="custom-form-fields"></a>
### Champs de formulaire personnalisés

- Prise en charge de différents types de champs :
  - Saisies de texte
  - Zones de texte
  - Sélectionnez les listes déroulantes
  - Types de champs personnalisés
- Attributs de champ configurables :
  - Required/optional
  - Espaces réservés
  - Modèles de validation personnalisés
  - Valeurs Min/max
- Les champs apparaissent dans le formulaire de paiement
- Données incluses dans le message WhatsApp

<a id="enhanced-checkout-experience"></a>
### Expérience de paiement améliorée

- Texte d'interface utilisateur personnalisable
- Titres de formulaire configurables
- Texte du bouton de soumission personnalisé
- Informations de facturation facultatives
- Disposition de formulaire flexible
- Validation en temps réel
- Effacer la fonctionnalité du panier
- Gestion des quantités
- Totaux précis pour tous les éléments de campagne du panier

<a id="multi-store-management"></a>
### Gestion multi-magasins

- Prise en charge de plusieurs magasins indépendants sur une seule page
- Chaque magasin possède ses propres :
  - Panier
  - Paramètres du thème
  - Configuration des devises
  - Paiement WhatsApp
  - Catalogue de produits
  - Champs personnalisés
  - Configuration de caisse

<a id="enhanced-shopping-cart"></a>
### Panier d'achat amélioré

- État persistant du panier lors des actualisations de page
- Mises à jour des quantités en temps réel
- Calculs de prix automatiques
- Effacer la fonctionnalité du panier
- Badge de comptage d'articles dans le panier
- Bouton de chariot flottant en option
- Suppression d'éléments individuels
- Option d'effacement en bloc

<a id="product-management"></a>
### Gestion de produits

- Recherche en temps réel par nom ou SKU
- Options de tri avancées :
  - Alphabétique (A-Z/Z-A)
  - Prix (Low-High/High-Low)
- Disposition de grille de produits avec un design réactif
- Prise en charge des images et des descriptions de produits
- Texte de bouton personnalisé et liens externes
- Prise en charge des badges de vente

<a id="checkout-process"></a>
### Processus de paiement

1. Examen du panier
   - Liste d'articles avec quantités
   - Résumés de prix
   - Modifier les quantités
   - Supprimer des éléments
   - Effacer toutes les options
2. Collecte d'informations client
   - Nom complet
   - Adresse électronique
   - Numéro de téléphone
   - Adresse de livraison
   - Champs personnalisés
3. Intégration WhatsApp
   - Détails de la commande formatés
   - Informations client
   - Données de champ personnalisées
   - Calculs totaux
   - Identification du magasin

<a id="theming-system"></a>
### Système de thématisation

- Schémas de couleurs personnalisés
- Style cohérent entre les composants
- Modèles de conception réactifs
- Éléments d'interface utilisateur modernes
- Style de bouton personnalisé
- Interfaces modales
- Conception de chariot flottant
- Style des badges de vente

<a id="supported-currencies"></a>
## Devises prises en charge

La bibliothèque inclut le formatage pour plusieurs devises :

- USD ($)
- EUR (€)
- GBP (£)
- JPY (¥)
- CNY (¥)
- MYR (RM)
- SGD ($S)
- AUD ($A)
- CAD ($CAN)
- INR ( ₹ )
- KRW (₩)
- THB (฿)
- PHP (₱)
- IDR (Rp)
- VND (₫)

<a id="browser-support"></a>
## Prise en charge du navigateur

Compatible avec tous les navigateurs modernes :

- Chromé
- Firefox
- Safari
- Bord
- Opéra

<a id="contributing"></a>
## Contribuer

Les contributions sont les bienvenues ! N'hésitez pas à soumettre une Pull Request.

<a id="license"></a>
## Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE.md](LICENSE.md) pour plus de détails.

<a id="acknowledgments"></a>
## Remerciements

- Merci à tous les contributeurs qui ont contribué à améliorer cette bibliothèque
- Inspiré par le besoin de solutions de commerce électronique simples basées sur WhatsApp
