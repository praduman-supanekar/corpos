export * from "./fade";
export * from "./slide";
export * from "./scale";
export * from "./stagger";
export * from "./text";
export * from "./image";
export * from "./page";

// src/animations/index.js

export const accordionExpand = {
    collapsed: {
        height: 0,
        opacity: 0,
        transition: {
            duration: 0.3,
            ease: [0.25, 1, 0.5, 1],
        },
    },
    expanded: {
        height: "auto",
        opacity: 1,
        transition: {
            duration: 0.4,
            ease: [0.25, 1, 0.5, 1],
        },
    },
};

export const iconRotation = {
    closed: {
        rotate: 0,
        transition: { duration: 0.3, ease: "easeInOut" },
    },
    open: {
        rotate: 180,
        transition: { duration: 0.3, ease: "easeInOut" },
    },
};
