/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/src/data/categories/text.js */
// Catálogo de animaciones: Texto (10 ejemplos)

export const textAnimations = [
  {
    id: "typing",
    name: "Typing",
    category: "Texto",
    defaultDuration: 2.4,
    defaultTiming: "steps(22, end)",
    timingOptions: ["steps(22, end)","steps(14, end)","linear","ease-out"],
    properties: "width, border-color",
    renderCost: "Layout / Reflow (ancho)",
    renderCostType: "layout",
    costExplanation: "Animar width altera la geometría de la caja de texto en cada frame, disparando recálculos de diseño (layout).",
    description: "Revelación secuencial del texto letra por letra mediante recorte de anchura y parpadeo de cursor.",
    targetSelector: ".typing-text",
    previewClass: "shape--typing",
    htmlSnippet: "<div class=\"terminal-box\">\n  <span class=\"terminal-prompt\">$</span>\n  <span class=\"typing-text\">console.log(\"Motion!\");</span>\n</div>",
    previewHtml: "<div class=\"terminal-box is-playing\" data-motion-target>\n  <div class=\"terminal-bar\">\n    <span></span><span></span><span></span>\n  </div>\n  <div class=\"terminal-body\">\n    <span class=\"terminal-prompt\">$</span>\n    <span class=\"typing-text\">console.log(\"Motion!\");</span>\n  </div>\n</div>",
    generateCss: (dur, timing) => `.typing-text {
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  border-right: 2px solid #7b6ef6;
  animation:
    typing ${dur}s ${timing} both,
    blinkCaret 750ms step-end infinite;
}

@keyframes typing {
  from { width: 0; }
  to { width: 100%; }
}

@keyframes blinkCaret {
  50% { border-color: transparent; }
}

@media (prefers-reduced-motion: reduce) {
  .typing-text {
    animation: none !important;
    width: 100% !important;
    border-right-color: transparent !important;
  }
}`
  },
  {
    id: "text-shimmer",
    name: "Texto con Reflejo Metálico",
    category: "Texto",
    defaultDuration: 2.2,
    defaultTiming: "linear",
    timingOptions: ["linear","ease-in-out","ease-out"],
    properties: "background-position",
    renderCost: "Repintado / Paint (texto)",
    renderCostType: "paint",
    costExplanation: "Desplaza un degradado lineal sobre el texto usando background-clip: text en cada repintado.",
    description: "Haz de brillo cromado que viaja sobre el titular como en interfaces de Apple o Linear.",
    targetSelector: ".shimmer-headline",
    previewClass: "shape--text-shimmer",
    htmlSnippet: "<h3 class=\"shimmer-headline\">Diseño de Próxima Generación</h3>",
    previewHtml: "<h3 class=\"shimmer-headline is-playing\" data-motion-target>Diseño de Próxima Generación</h3>",
    generateCss: (dur, timing) => `.shimmer-headline {
  font-size: 16px;
  font-weight: 800;
  background: linear-gradient(90deg, #7b6ef6 0%, #ffffff 50%, #7b6ef6 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: textShine ${dur}s ${timing} infinite;
}

@keyframes textShine {
  to { background-position: -200% center; }
}

@media (prefers-reduced-motion: reduce) {
  .shimmer-headline {
    animation: none !important;
    background-position: 0 0 !important;
  }
}`
  },
  {
    id: "word-rotator",
    name: "Rotador de Palabras / Word Carousel",
    category: "Texto",
    defaultDuration: 3.2,
    defaultTiming: "cubic-bezier(0.16, 1, 0.3, 1)",
    timingOptions: ["cubic-bezier(0.16, 1, 0.3, 1)","ease-in-out","ease-out"],
    properties: "transform (translateY)",
    renderCost: "Favorables para composición",
    renderCostType: "composite",
    costExplanation: "Desplaza la columna de palabras con tran