/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/src/scripts/interactions.ts */
// interactions.ts — Delegación de eventos interactivos (copiado, pestañas, demos UI y repetición)
import { replayCard } from './motion';
import { showToast } from './toast';
import { t } from './i18n';

export function initInteractions(): void {
  document.addEventListener('click', async (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    // 1. Botón reproducir individual
    const replayButton = target.closest<HTMLButtonElement>('[data-replay]');
    if (replayButton) {
      const card = replayButton.closest<HTMLElement>('[data-animation-card]');
      const icon = replayButton.querySelector<HTMLElement>('.replay-icon');
      if (icon) {
        icon.classList.add('is-spinning');
        window.setTimeout(() => icon.classList.remove('is-spinning'), 600);
      }
      if (card) {
        card.classList.remove('is-paused');
        const pauseBtn = card.querySelector<HTMLButtonElement>('[data-pause-toggle]');
        if (pauseBtn) {
          pauseBtn.classList.remove('is-paused');
          const pIcon = pauseBtn.querySelector<HTMLElement>('.pause-icon');
          const pText = pauseBtn.querySelector<HTMLElement>('.pause-text');
          if (pIcon) pIcon.textContent = '⏸';
          if (pText) pText.textContent = t('card.pause');
        }
        replayCard(card);
      }
      return;
    }

    // 1b. Botón pausar / reanudar individual
    const pauseBtn = target.closest<HTMLButtonElement>('[data-pause-toggle]');
    if (pauseBtn) {
      const card = pauseBtn.closest<HTMLElement>('[data-animation-card]');
      const motionTarget = card?.querySelector<HTMLElement>('[data-motion-target]');
      if (card && motionTarget) {
        const isPaused = card.classList.toggle('is-paused');
        pauseBtn.classList.toggle('is-paused', isPaused);
        const pIcon = pauseBtn.querySelector<HTMLElement>('.pause-icon');
        const pText = pauseBtn.querySelector<HTMLElement>('.pause-text');
        if (pIcon) pIcon.textContent = isPaused ? '▶' : '⏸';
        if (pText) pText.textContent = isPaused ? t('card.resume') : t('card.pause');

        const allAnimated = [motionTarget, ...Array.from(motionTarget.querySelectorAll<HTMLElement>('*'))];
        allAnimated.forEach((el) => {
          el.style.animationPlayState = isPaused ? 'paused' : 'running';
        });
        showToast(isPaused ? 'Animación pausada' : 'Animación reanudada');
      }
      return;
    }

    // 1c. Diálogo de Atajos de Teclado
    const shortcutsBtn = target.closest<HTMLButtonElement>('[data-shortcuts-toggle]');
    const shortcutsDialog = document.querySelector<HTMLDialogElement>('[data-shortcuts-dialog]');
    if (shortcutsBtn && shortcutsDialog) {
      if (shortcutsDialog.open) shortcutsDialog.close();
      else shortcutsDialog.showModal();
      return;
    }

    const shortcutsClose = target.closest<HTMLButtonElement>('[data-shortcuts-close]');
    if (shortcutsClose && shortcutsDialog) {
      shortcutsDialog.close();
      return;
    }

    // 2. Interacción del Acordeón en la vista previa
    const accordionTrigger = target.closest<HTMLElement>('.accordion-trigger, [data-toggle-accordion-demo]');
    if (accordionTrigger) {
      const card = accordionTrigger.closest<HTMLElement>('[data-animation-card]');
      const accordion = card?.querySelector<HTMLElement>('[data-accordion-widget]');
      if (accordion) {
        const isOpen = accordion.classList.contains('is-open');
        accordion.classList.toggle('is-open', !isOpen);
        const trigger = accordion.querySelector<HTMLElement>('.accordi