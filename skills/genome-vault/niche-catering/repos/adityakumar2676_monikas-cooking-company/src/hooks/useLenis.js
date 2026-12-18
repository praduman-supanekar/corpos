import { useEffect } from "react";
import Lenis from "lenis";

export const useLenis = () => {
    useEffect(() => {
        // Premium Configuration parameters for buttery smooth trackpads/mice
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom exponential ease out
            direction: "vertical",
            gestureDirection: "vertical",
            smoothHorizontal: false,
            syncTouch: false, // Keep mobile natively responsive unless design mandates otherwise
            touchMultiplier: 2,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        const rafId = requestAnimationFrame(raf);

        // Cleanup hook instance
        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
        };
    }, []);
};
