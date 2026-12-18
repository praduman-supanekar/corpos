/**
 * Typography Animations
 * Crafted specifically for elegant, editorial text reveal.
 */

const textEase = [0.215, 0.61, 0.355, 1.0]; // Tailored cinematic ease

export const headingReveal = {
    hidden: { opacity: 0, y: "40%" },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: textEase },
    },
};

export const paragraphReveal = {
    hidden: { opacity: 0, y: 15 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease: [0.25, 1, 0.5, 1] },
    },
};

// Faster, snappy curves for responsive touch and micro-interactions
export const buttonInteraction = {
    initial: { scale: 1 },
    hover: { scale: 1.02, transition: { duration: 0.25, ease: "linear" } },
    tap: { scale: 0.98, transition: { duration: 0.1, ease: "linear" } },
};

// For wrapper elements hiding clipped lines/characters
export const splitTextParent = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.04 },
    },
};

export const splitTextChild = {
    hidden: { y: "110%" },
    visible: {
        y: 0,
        transition: { duration: 0.75, ease: [0.33, 1, 0.68, 1] },
    },
};
