/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/src/scripts/i18n.ts */
// i18n.ts — Gestor de Internacionalización y soporte bilingüe en vivo (ES / EN)
import { showToast } from './toast';
import { eventBus } from './events';

export type Language = 'es' | 'en';

export const translations = {
  es: {
    // Topbar / Header
    'header.shortcuts': 'Atajos',
    'header.shortcuts_title': 'Atajos de teclado (tecla ?)',
    'header.motion': 'Movimiento',
    'header.motion_title': 'Alternar modo de movimiento reducido',
    'header.theme_title': 'Alternar tema claro y oscuro',
    'header.lang_label': 'ES',
    'header.lang_title': 'Cambiar idioma / Switch language (ES / EN)',

    // Hero
    'hero.eyebrow': 'CATÁLOGO TÉCNICO · CSS NATIVO',
    'hero.title_pre': 'Haz visible el',
    'hero.title_highlight': 'movimiento.',
    'hero.description': 'Explora efectos atómicos y patrones compuestos de interfaz (staggered lists, toasts, skeletons y acordeones) con selectores coordinados en HTML y CSS. Calibra parámetros en vivo y copia ejemplos completos listos para producción.',
    'hero.explore_btn': 'Explorar catálogo',
    'hero.replay_all_btn': 'Reproducir todas',
    'hero.stat_total': 'Ejemplos totales',
    'hero.stat_patterns': 'Patrones UI',
    'hero.stat_atomic': 'Efectos atómicos',
    'hero.stat_coordinated': 'Coordinados',

    // Filter Bar & Gallery Header
    'gallery.badge': 'CATÁLOGO INTERACTIVO',
    'gallery.title': 'Galería de Efectos y Patrones UI',
    'gallery.subtitle': 'Calibra duración, curvas Bézier y retrasos escalonados. Inspecciona el impacto en la composición del navegador, ábrelas en CodePen y exporta paquetes personalizados.',
    'gallery.mode_studio': 'Estudio',
    'gallery.mode_compact': 'Compacto',
    'gallery.speed_label': 'Velocidad de reproducción',
    'gallery.replay_btn': 'Reproducir',
    'gallery.search_placeholder': 'Buscar por nombre o propiedad (ej. fade, transform, blur)...',
    'gallery.showing': 'Mostrando',
    'gallery.of': 'de',
    'gallery.page': 'Pág.',

    // Categories
    'category.all': 'Todas',
    'category.patterns': 'Patrones UI',
    'category.entrances': 'Entrada',
    'category.emphasis': 'Énfasis',
    'category.loading': 'Carga',
    'category.text': 'Texto',
    'category.interaction': 'Interacción',
    'category.favorites': 'Favoritos',

    // Pipeline filter
    'pipeline.label': 'Pipeline de Renderizado:',
    'pipeline.all': 'Todos los costos',
    'pipeline.gpu': 'Solo GPU (Composición)',
    'pipeline.paint': 'Repintado (Paint)',
    'pipeline.layout': 'Maquetación (Layout)',

    // Card Actions & Tuner
    'card.play': 'Reproducir',
    'card.pause': 'Pausar',
    'card.resume': 'Reanudar',
    'card.calibrate': 'Calibrar',
    'card.code': 'Código',
    'card.favorite': 'Favorito',
    'card.copy': 'Copiar',
    'card.copied': '¡Copiado!',
    'card.codepen': 'CodePen',
    'card.bundle_add': 'Colección',
    'card.bundle_in': 'En paquete',
    'card.stage_grid': 'Alternar cuadrícula',
    'card.test_accordion': 'Probar apertura',
    'card.test_flip': 'Girar 3D',
    'card.properties_label': 'Propiedades:',
    'card.calibrate_params': 'Calibrar parámetros:',
    'card.reset_params': 'Restablecer',
    'card.duration_label': 'Duración:',
    'card.curve_label': 'Curva (timing):',
    'card.bezier_curve': 'Curva Bézier:',
    'card.ref_linear': 'ref. lineal',
    'card.stagger_label': 'Retraso escalonado (delay):',
    'card.tab_css': 'CSS',
    'card.tab_html': 'HTML',
    'card.tab_full': 'Completo',
    'card.tab_tailwind': 'Tailwind',

    // Pagination
    'pagination.showing': 'Mostrando',
    'pagination.page': 'Página