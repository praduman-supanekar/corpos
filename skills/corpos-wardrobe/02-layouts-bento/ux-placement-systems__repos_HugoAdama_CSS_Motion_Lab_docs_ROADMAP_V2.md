/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/docs/ROADMAP_V2.md */
# Hoja de Ruta Version 2.0 (Roadmap V2) — CSS Motion Lab

Este documento define la visión estrategica y las propuestas tecnicas para la evolucion de **CSS Motion Lab** hacia su Version 2.0. El objetivo central de la siguiente etapa es convertir el laboratorio en una suite integral de herramientas de movimiento tanto para la web como para flujos de trabajo de diseno UI/UX contemporaneos.

## 1. Generador y Exportador de Web Animations API (WAAPI)

### Contexto y Necesidad
Aunque CSS es el estandar mas eficiente para animaciones declarativas, en arquitecturas orientadas a componentes dinamicos (React, Vue, Svelte, Lit) los ingenieros con frecuencia requieren control programatico fino de la animacion (pausar en un frame exacto, sincronizar eventos de finalizacion con promesas o invertir la direccion en caliente).

### Propuesta Tecnica
- Incorporar una nueva pestana de exportacion en cada tarjeta: **WAAPI (JS)**.
- Compilar dinamicamente los keyframes CSS a la sintaxis nativa de JavaScript:
  ```javascript
  element.animate(
    [
      { transform: 'scale(0.95)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1 }
    ],
    {
      duration: 700,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      fill: 'forwards'
    }
  );
  ```
- Permitir la descarga de snippets encapsulados en funciones utilitarias o hooks (ejemplo: `useMotionAnimation(ref)`).

---

## 2. Exportador de Tokens de Diseno para Figma y Penpot (W3C Design Tokens)

### Contexto y Necesidad
La desconexion historica entre equipos de diseno UI/UX y desarrollo frontend surge por discrepancias en curvas de aceleracion y duraciones codificadas de forma independiente.

### Propuesta Tecnica
- Implementar un boton de descarga en el encabezado y en el creador de paquetes para exportar un archivo `motion-tokens.json` compatible con la especificacion oficial del W3C Design Tokens Community Group y plugins como Tokens Studio for Figma.
- Formato estructurado:
  ```json
  {
    "motion": {
      "duration": {
        "fast": { "$value": "150ms", "$type": "duration" },
        "normal": { "$value": "300ms", "$type": "duration" },
        "deliberate": { "$value": "600ms", "$type": "duration" }
      },
      "easing": {
        "out-expo": { "$value": [0.16, 1, 0.3, 1], "$type": "cubicBezier" },
        "spring-soft": { "$value": [0.34, 1.56, 0.64, 1], "$type": "cubicBezier" }
      }
    }
  }
  ```
- Soporte de sincronizacion bidireccional con Penpot y Variables de Figma mediante JSON/REST.

---

## 3. Animaciones Guiadas por Desplazamiento Nativo (Scroll-Driven Animations)

### Contexto y Necesidad
Las nuevas especificaciones de CSS (CSS Scroll-Driven Animations Module Level 1) permiten vincular el progreso de una animacion al desplazamiento de la ventana o de un contenedor contenedor sin necesidad de librerias pesadas como GSAP ScrollTrigger o eventos pasivos de scroll en JavaScript.

### Propuesta Tecnica
- Crear una nueva categoria en el catalogo dedicada a patrones de scroll nativos:
  - Barras de progreso de lectura vinculadas a `animation-timeline: scroll()`.
  - Revelado de elementos segun entran en el viewport con `animation-timeline: view()`.
  - Zoom de tarjetas y efecto cover-flow en listas horizontales.
- Selector de modo en el estudio para previsualizar la animacion en modo continuo tradicional o en modo scroll interactivo mediante un contenedor con scroll interno de prueba.

---

## 4. Simulador de Fisicas de Resortes (CSS Spring Physics con funcion linear)

### Contexto y Necesidad
Las curvas cubic-bezier clasicas no pueden reproducir rebotes complejos sin rec