# SenangWebs Buy (SWB)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> 이 번역은 기계 번역의 도움을 받았습니다. [영문 README](README.md)를 기준으로 참고하세요. 코드 예제와 API 식별자는 원문 그대로 유지됩니다.

SenangWebs Buy(SWB)는 HTML 속성을 기본 WhatsApp 기반 전자 상거래 솔루션으로 변환하는 경량 JavaScript 라이브러리입니다. WhatsApp 체크아웃 통합, 고급 제품 필터링, 다중 매장 지원 등을 통해 최소한의 설정과 종속성 없이 역동적인 쇼핑 경험을 만들어 보세요.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| 목록 | 결제 |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-buy/master/swb_preview2.png) |

<a id="example"></a>
## 예

[Mak Cik Sarah의 Kuih-Muih](https://unpkg.com/senangwebs-buy@latest/examples/store-d/index.html)

<a id="features"></a>
## 특징

- 선언적 HTML 속성 기반 구성
- 독립적인 카트 및 설정을 통한 다중 매장 지원
- localStorage를 사용하는 영구 장바구니
- 사용자 정의 가능한 양식을 갖춘 WhatsApp 기반 결제 시스템
- 모달 및 WhatsApp 주문 요약의 정확한 다중 항목 장바구니 합계
- 고급 제품 필터링 및 정렬
- 실시간 검색 기능
- 자동 서식을 통한 다중 통화 지원
- 맞춤형 테마 시스템
- 플로팅 카트 옵션
- 외부 제품 링크
- 독립적인 제품 및 카트 구성요소
- 모든 장치에 대한 반응형 디자인
- 외부 종속성 없음
- 타입스크립트 지원
- 사용자 정의 결제 필드 지원
- 사용자 정의 가능한 결제 UI 텍스트
- 향상된 카트 관리
- 고급 청구 양식 옵션

<a id="installation"></a>
## 설치

<a id="using-npm"></a>
### npm 사용

```bash
npm install senangwebs-buy
```

<a id="using-a-cdn"></a>
### CDN 사용

HTML 파일에 직접 SenangWebs Buy를 포함합니다.

```html
<script src="https://unpkg.com/senangwebs-buy@latest/dist/swb.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-buy@latest/dist/swb.css"
/>
```

<a id="usage"></a>
## 용법

<a id="basic-catalog-setup"></a>
### 기본 카탈로그 설정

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
### 독립 구성요소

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
### 자바스크립트 API

라이브러리는 DOM 준비 시 자동 초기화됩니다(`defer` 없이 `<head>`에서 로드해도 안전함). 또한 `SWB` 전역에 API를 노출합니다.

```js
SWB.refresh();          // re-scan the DOM after dynamically adding catalogs/products (SPA-friendly)
SWB.addToCart("store1", { sku: "P1", name: "Product", price: 9.99, quantity: 1 });
SWB.showCheckout("store1");
SWB.clearCart("store1");
SWB.formatPrice(15, "store1"); // "RM 15.00" — Intl.NumberFormat, per-store currency
```

각 `SWB.<method>()` 호출은 라이브러리가 자동으로 생성하는 공유 인스턴스에서 실행됩니다. `SWB.getInstance()`는 `window.swb`로도 사용 가능한 해당 인스턴스를 반환하므로 기존 `window.swb.refresh()` 스타일 코드는 계속 작동합니다. 정적 메서드는 `refresh`, `setCurrency`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `showCheckout`, `closeCheckout`, `formatPrice`, `calculateCartTotal` 및 `formatWhatsAppMessage`.

npm을 통해 설치하면 UMD 빌드는 `SWB` 클래스도 내보내므로 별도의 인스턴스를 직접 만들 수 있습니다.

```js
const SWB = require("senangwebs-buy");
const swb = new SWB();
```

<a id="configuration-options"></a>
## 구성 옵션

<a id="catalog-attributes"></a>
### 카탈로그 속성

| 속성 | 유형 | 설명 | 기본값 |
| -------------------------- | ------- | ----------------------------------- | --------------------- |
| `data-swb-catalog` | 플래그 | 기본 카탈로그 컨테이너 식별자 | 필수 |
| `data-swb-store-id` | 문자열 | 고유 저장소 식별자 | 필수 |
| `data-swb-store` | 문자열 | 체크아웃 메시지의 저장소 이름 | 필수 |
| `data-swb-whatsapp` | 문자열 | 결제를 위한 WhatsApp 번호 | 필요 |
| `data-swb-currency` | 문자열 | 통화 코드(USD, EUR, MYR 등) | USD |
| `data-swb-color-primary` | 문자열 | 기본 테마 색상(16진수) | #007bff |
| `data-swb-color-secondary` | 문자열 | 보조 테마 색상(16진수) | #dc3545 |
| `data-swb-cart` | 부울 | Enable/disable 카트 기능 | true |
| `data-swb-cart-floating` | 부울 | 플로팅 카트 버튼 활성화 | false |
| `data-swb-checkout-title` | 문자열 | 사용자 정의 결제 모달 제목 | "장바구니" |
| `data-swb-enable-billing` | 부울 | Enable/disable 청구 양식 | true |
| `data-swb-billing-title` | 문자열 | 사용자 정의 청구 양식 제목 | "청구 세부 정보" |
| `data-swb-submit-text` | 문자열 | 사용자 정의 제출 버튼 텍스트 | "WhatsApp으로 진행" |
| `data-swb-custom-fields` | JSON | 사용자 정의 양식 필드 구성 | [] |

<a id="product-attributes"></a>
### 제품 속성

| 속성 | 유형 | 설명 | 기본값 |
| --------------------------------- | ------ | --------------------------------- | -------------- |
| `data-swb-product` | 플래그 | 제품 컨테이너 식별자 | 필수 |
| `data-swb-product-sku` | 문자열 | 제품 SKU/ID | 필수 |
| `data-swb-product-name` | 문자열 | 제품 이름 | 필수 |
| `data-swb-product-price` | 번호 | 제품 가격 | 필요 |
| `data-swb-product-link` | 문자열 | 외부 제품 링크 URL | 선택적 |
| `data-swb-product-link-title` | 문자열 | 외부 링크 버튼 텍스트 | "세부 정보 보기" |
| `data-swb-product-add-cart-title` | 문자열 | 장바구니에 추가 버튼 텍스트 | "장바구니에 추가" |
| `data-swb-product-description` | 플래그 | 제품 설명용 컨테이너 | 옵션 |
| `data-swb-product-buttons` | 플래그 | 제품 버튼용 컨테이너 | 필수 |

<a id="advanced-features"></a>
## 고급 기능

<a id="custom-form-fields"></a>
### 사용자 정의 양식 필드

- 다양한 필드 유형 지원:
  - 텍스트 입력
  - 텍스트 영역
  - 드롭다운 선택
  - 사용자 정의 필드 유형
- 구성 가능한 필드 속성:
  - Required/optional
  - 자리 표시자
  - 사용자 정의 검증 패턴
  - Min/max 값
- 결제 양식에 필드가 나타납니다.
- WhatsApp 메시지에 포함된 데이터

<a id="enhanced-checkout-experience"></a>
### 향상된 결제 경험

- 사용자 정의 가능한 UI 텍스트
- 구성 가능한 양식 제목
- 맞춤 제출 버튼 텍스트
- 선택적 결제 정보
- 유연한 양식 레이아웃
- 실시간 검증
- 장바구니 기능 지우기
- 수량관리
- 모든 장바구니 품목의 정확한 합계

<a id="multi-store-management"></a>
### 다중 매장 관리

- 단일 페이지에서 여러 독립 매장 지원
- 각 매장은 자체적으로 다음을 유지 관리합니다.
  - 장바구니
  - 테마 설정
  - 통화 구성
  - WhatsApp 결제
  - 제품 카탈로그
  - 사용자 정의 필드
  - 결제 구성

<a id="enhanced-shopping-cart"></a>
### 향상된 장바구니

- 페이지 새로고침 시 장바구니 상태 유지
- 실시간 수량 업데이트
- 자동 가격 계산
- 장바구니 기능 지우기
- 장바구니 항목 수 배지
- 선택적 부동 장바구니 버튼
- 개별 항목 제거
- 대량 지우기 옵션

<a id="product-management"></a>
### 제품 관리

- 이름 또는 SKU로 실시간 검색
- 고급 정렬 옵션:
  - 알파벳순(A-Z/Z-A)
  - 가격(Low-High/High-Low)
- 반응형 디자인을 갖춘 제품 그리드 레이아웃
- 제품 이미지 및 설명 지원
- 사용자 정의 버튼 텍스트 및 외부 링크
- 판매 배지 지원

<a id="checkout-process"></a>
### 체크아웃 프로세스

1. 장바구니 검토
   - 수량을 포함한 품목 목록
   - 가격 요약
   - 수량 편집
   - 항목 제거
   - 모든 옵션 지우기
2. 고객정보 수집
   - 성명
   - 이메일 주소
   - 전화 번호
   - 배송 주소
   - 사용자 정의 필드
3. WhatsApp 통합
   - 형식화된 주문 세부정보
   - 고객정보
   - 사용자 정의 필드 데이터
   - 총계산
   - 매장 식별

<a id="theming-system"></a>
### 테마 시스템

- 사용자 정의 색 구성표
- 구성 요소 전반에 걸쳐 일관된 스타일 지정
- 반응형 디자인 패턴
- 최신 UI 요소
- 사용자 정의 버튼 스타일
- 모달 인터페이스
- 플로팅 카트 디자인
- 세일 뱃지 스타일링

<a id="supported-currencies"></a>
## 지원되는 통화

라이브러리에는 여러 통화에 대한 형식이 포함되어 있습니다.

- 미국달러($)
- 유로(€)
- GBP(파운드)
- 엔(엔)
- 위안(엔)
- 미르(RM)
- 싱가포르달러(S$)
- 호주달러(A$)
- 캐나다 달러(C$)
- INR(₹)
- 원(₩)
- 바트(฿)
- PHP (₱)
- IDR (르프)
- 동(₫)

<a id="browser-support"></a>
## 브라우저 지원

모든 최신 브라우저와 호환 가능:

- 크롬
- 파이어폭스
- 원정 여행
- 가장자리
- 오페라

<a id="contributing"></a>
## 기여

기여를 환영합니다! 언제든지 Pull Request를 제출해 주세요.

<a id="license"></a>
## 특허

이 프로젝트는 MIT 라이선스에 따라 라이선스가 부여됩니다. 자세한 내용은 [LICENSE.md](LICENSE.md) 파일을 참조하세요.

<a id="acknowledgments"></a>
## 감사의 말

- 이 라이브러리를 개선하는 데 도움을 준 모든 기여자에게 감사드립니다.
- 간단한 WhatsApp 기반 전자상거래 솔루션의 필요성에서 영감을 얻었습니다.
