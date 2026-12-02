import { useEffect } from "react";
import { useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const SPRING = { stiffness: 60, damping: 20, mass: 0.6 };

/**
 * Window-level pointer position as springs in the range -1..1 (0 = centre).
 * Motion values update outside React render, so pointer movement never
 * re-renders the tree. Stays at 0 when the user prefers reduced motion or
 * has no fine pointer (touch devices).
 */
export const usePointerParallax = () => {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING);
  const y = useSpring(rawY, SPRING);

  useEffect(() => {
    if (reduce) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        rawX.set((e.clientX / window.innerWidth) * 2 - 1);
        rawY.set((e.clientY / window.innerHeight) * 2 - 1);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduce, rawX, rawY]);

  return { x, y, reduce };
};
