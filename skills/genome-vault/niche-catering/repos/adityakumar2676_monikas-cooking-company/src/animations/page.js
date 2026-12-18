/**
 * Global Page Transitions
 * Configured for architectural routing changes.
 */

const pageEase = [0.25, 1, 0.5, 1];

export const pageTransition = {
    initial: { opacity: 0, y: 15 },
    animate: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: pageEase, when: "beforeChildren" },
    },
    exit: {
        opacity: 0,
        y: -15,
        transition: { duration: 0.4, ease: pageEase },
    },
};
