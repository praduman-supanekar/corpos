/**
 * Orchestration & Stagger Containers
 * Manages the sequential presentation of child components smoothly.
 */

export const createStaggerContainer = (
    staggerChildren = 0.08,
    delayChildren = 0,
) => ({
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: staggerChildren,
            delayChildren: delayChildren,
        },
    },
});

// Production default instance for general grid/lists
export const staggerContainer = createStaggerContainer(0.08, 0);
