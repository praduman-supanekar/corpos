/**
 * Premium Fade Animations
 * Uses a highly sophisticated, subtle ease-out curve to mimic luxury UI interactions.
 */

const premiumEase = [0.25, 1, 0.5, 1]; // Smooth, organic deceleration

export const fadeIn = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 0.6, ease: premiumEase },
    },
};

export const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: premiumEase },
    },
};

export const fadeDown = {
    hidden: { opacity: 0, y: -30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: premiumEase },
    },
};

export const fadeLeft = {
    hidden: { opacity: 0, x: 30 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.8, ease: premiumEase },
    },
};

export const fadeRight = {
    hidden: { opacity: 0, x: -30 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.8, ease: premiumEase },
    },
};
