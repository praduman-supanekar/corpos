/**
 * Micro-scale and Scale Inward Animations
 * Highly restrained scaling values to prevent any "pop-up" or cartoonish bounce effects.
 */

const softScaleEase = [0.25, 1, 0.5, 1];

export const scaleIn = {
    hidden: { opacity: 0, scale: 0.96 }, // Minimal reduction to look premium
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: 0.7, ease: softScaleEase },
    },
};

export const scaleSmall = {
    hidden: { opacity: 0, scale: 0.98 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: 0.6, ease: softScaleEase },
    },
};

export const scaleLarge = {
    hidden: { opacity: 0, scale: 1.04 }, // Soft zoom-in reveal variant
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: 0.9, ease: softScaleEase },
    },
};
