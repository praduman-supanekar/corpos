/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/docs/LEARNINGS.md */
# Aprendizajes y Lecciones Técnicas de Ingeniería — CSS Motion Lab

Este documento recopila los aprendizajes arquitectónicos, optimizaciones de rendimiento y lecciones de diseño web adquiridas durante el desarrollo, escalado y auditoría de **CSS Motion Lab**.

## 2. Optimización del Pipeline del Navegador (GPU vs CPU)

### La anatomía de los 60–120 FPS
El motor de renderizado del navegador opera en tres etapas sucesivas tras el cálculo de estilos: **Layout (Geometría) -> Paint (Rasterizado) -> Composite (Composición)**.

### Lecciones aprendidas:
- **Prioridad absoluta al hilo compositor**: El 70.6% de las animaciones del laboratorio utilizan exclusivamente `transform` y `opacity`. Estas propiedades no requieren recalcular la geometría del documento ni repintar mapas de bits de píxeles, ejecutándose directamente en la GPU sin bloquear el hilo principal.
- **Aislamiento de costos de maquetación (Layout)**: Propiedades como `grid-template-rows`, `max-height` o `clip-path` alteran la geometría dimensional. Deben reservarse estrictamente para componentes cuya función intrínseca lo exija (como acordeones o menús desplegables), evitando su uso en efectos cosméticos o decorativos.
- **Uso disciplinado de `will-change`**: Declarar `will-change: transform` indiscriminadamente en cientos de elementos genera capas de composición excesivas en la GPU, consumiendo memoria VRAM crítica en dispositivos móviles. La buena práctica es dejar que el navegador gestione la promoción de capas o aislarlo solo durante la interacción activa.

---

## 3. Rendimiento en Catálogos Extensos: Core Web Vitals

### Evitar el colapso de rendimiento con 180 componentes en el DOM
Tener 180 tarjetas interactivas ejecutando animaciones simultáneas puede degradar drásticamente el rendimiento del hilo principal y la batería del dispositivo.

### Lecciones aprendidas:
- **Virtualización CSS con `content-visibility: auto`**:
  Configurar `content-visibility: auto` con `contain-intrinsic-size: auto none auto 390px` permite al navegador omitir por completo el diseño y la pintura de las tarjetas fuera de la pantalla. Esto redujo el tiempo de renderizado inicial a una fracción sin provocar saltos visuales en el scrollbar (cero Cumulative Layout Shift / CLS).
- **Congelamiento de animaciones fuera del viewport (`IntersectionObserver`)**:
  Incluso con paginación, si el usuario selecciona visualizar 24 o 180 tarjetas, los bucles infinitos de CSS saturan la GPU. Un `IntersectionObserver` con un margen de `120px` añade la clase `.is-offscreen` aplicando `animation-play-state: paused !important`. Al aproximarse al área visible, las animaciones se reanudan instantáneamente, ahorrando hasta un 85% de uso continuo de CPU/GPU.
- **Filtrado en memoria a 0ms (Optimización de INP)**:
  Consultar el DOM con `querySelector` 180 veces dentro de un bucle de filtrado en cada pulsación del teclado provocaba bloqueos del hilo principal (*layout thrashing*). Precalcular un índice plano en memoria (`searchIndex`) en el arranque y añadir un debounce de 100ms convirtió la búsqueda en una operación instantánea en microsegundos, asegurando una interacción inmediata (Interaction to Next Paint óptimo).
- **Cómputo SVG diferido con `requestIdleCallback`**:
  Calcular la geometría trigonométrica de 180 curvas Bézier SVG durante la carga inicial elevaba el Total Blocking Time (TBT). Renderizar inmediatamente las tarjetas visibles y delegar las demás a `requestIdleCallback` o apertura bajo demanda garantiza un hilo principal libre de bloqueos.

---

## 4. Transiciones de Tema a 60–120 FPS (View Transitions API)