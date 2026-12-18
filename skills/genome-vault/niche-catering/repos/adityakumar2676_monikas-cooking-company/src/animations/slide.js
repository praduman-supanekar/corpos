/**
 * Full Layout Slide Animations
 * Used for structural elements like mobile menus, side drawers, or premium full-bleed content overlays.
 */

const luxurySlideEase = [0.33, 1, 0.68, 1]; // Clean, non-abrupt motion

export const slideUp = {
    hidden: { y: "100%" },
    visible: {
        y: 0,
        transition: { duration: 0.8, ease: luxurySlideEase },
    },
};

export const slideDown = {
    hidden: { y: "-100%" },
    visible: {
        y: 0,
        transition: { duration: 0.8, ease: luxurySlideEase },
    },
};

export const slideLeft = {
    hidden: { x: "100%" },
    visible: {
        x: 0,
        transition: { duration: 0.8, ease: luxurySlideEase },
    },
};

export const slideRight = {
    hidden: { x: "-100%" },
    visible: {
        x: 0,
        transition: { duration: 0.8, ease: luxurySlideEase },
    },
};
