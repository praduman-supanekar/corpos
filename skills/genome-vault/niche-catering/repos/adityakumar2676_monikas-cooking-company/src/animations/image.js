/**
 * Gourmet Food & Editorial Image Imagery Controls
 * Slower durations to ground the visuals luxuriously.
 */

const deliberateEase = [0.25, 1, 0.3, 1];

export const imageFade = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 1.2, ease: deliberateEase },
    },
};

export const imageReveal = {
    hidden: { clipPath: "inset(100% 0% 0% 0%)" }, // Elegant bottom-to-top uncurtain mask
    visible: {
        clipPath: "inset(0% 0% 0% 0%)",
        transition: { duration: 1.4, ease: deliberateEase },
    },
};

export const imageZoom = {
    hidden: { scale: 1.12, opacity: 0 },
    visible: {
        scale: 1,
        opacity: 1,
        transition: { duration: 1.5, ease: deliberateEase },
    },
};

export const imageParallax = {
    initial: { y: "-10%" },
    animate: { y: "10%" },
};
