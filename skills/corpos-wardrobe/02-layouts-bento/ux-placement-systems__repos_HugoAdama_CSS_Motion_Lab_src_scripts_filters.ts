/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/src/scripts/filters.ts */
// filters.ts — Filtros de categoría, costo (pipeline), buscador en vivo, favoritos y paginación avanzada
import { eventBus } from './events';
import { showToast } from './toast';
import { t } from './i18n';

export function initFilters(cards: HTMLElement[]): void {
  // 1. Configuración de Paginación y Preferencias Persistentes
  const savedPageSize = localStorage.getItem('css_motion_page_size');
  let itemsPerPage = savedPageSize === 'all' ? 180 : parseInt(savedPageSize || '6', 10);
  if (isNaN(itemsPerPage) || itemsPerPage <= 0) itemsPerPage = 6;

  let currentPage = 1;
  let activeCategory = 'Todas';
  let activeCost = 'all';

  // 2. Gestión de Favoritos persistentes (localStorage)
  const favoriteIds = new Set<string>();
  try {
    const rawFavs = localStorage.getItem('css_motion_favorites');
    if (rawFavs) {
      const parsed = JSON.parse(rawFavs);
      if (Array.isArray(parsed)) {
        parsed.forEach((id) => favoriteIds.add(id));
      }
    }
  } catch {}

  function saveFavorites(): void {
    try {
      localStorage.setItem('css_motion_favorites', JSON.stringify(Array.from(favoriteIds)));
    } catch {}
  }

  function updateFavoritesUI(): void {
    const favCountEl = document.querySelector<HTMLElement>('[data-favorites-count]');
    if (favCountEl) {
      favCountEl.textContent = String(favoriteIds.size);
    }

    cards.forEach((card) => {
      const id = card.dataset.id;
      if (!id) return;
      const isFav = favoriteIds.has(id);
      const favBtn = card.querySelector<HTMLButtonElement>('[data-favorite-toggle]');
      if (favBtn) {
        favBtn.classList.toggle('is-favorite', isFav);
        favBtn.setAttribute('aria-pressed', String(isFav));
        const svg = favBtn.querySelector('svg');
        if (svg) {
          svg.setAttribute('fill', isFav ? 'currentColor' : 'none');
        }
      }
    });
  }

  // 3. Selectores del DOM
  const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  const costButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cost-filter]'));
  const searchInput = document.querySelector<HTMLInputElement>('[data-search]');
  const clearSearchBtn = document.querySelector<HTMLButtonElement>('[data-clear-search]');
  const resultCount = document.querySelector<HTMLElement>('[data-result-count]');
  const emptyState = document.querySelector<HTMLElement>('[data-empty-state]');
  const resetFiltersBtn = document.querySelector<HTMLButtonElement>('[data-reset-filters]');

  // Controles de Paginación Principal (Inferior)
  const paginationBar = document.querySelector<HTMLElement>('[data-pagination-bar]');
  const paginationInfo = document.querySelector<HTMLElement>('[data-pagination-info]');
  const paginationNumbers = document.querySelector<HTMLElement>('[data-pagination-numbers]');
  const prevBtn = document.querySelector<HTMLButtonElement>('[data-page-prev]');
  const nextBtn = document.querySelector<HTMLButtonElement>('[data-page-next]');
  const pageSizeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-page-size]'));

  // Controles de Paginación Rápida (Superior)
  const topPrevBtn = document.querySelector<HTMLButtonElement>('[data-page-prev-top]');
  const topNextBtn = document.querySelector<HTMLButtonElement>('[data-page-next-top]');
  const topIndicator = document.querySelector<HTMLElement>('[data-page-indicator-top]');

  // Botón Volver Arriba Flotante
  const backToTopBtn = document.querySelector<HTMLButtonElement>('[data-back-to-top]');

  // Controles de Velocidad Global
  const speedB