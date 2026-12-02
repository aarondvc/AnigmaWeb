import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

const SPRING = { stiffness: 150, damping: 18 };

/**
 * A 3D "specimen" preview that tilts toward the pointer and catches a light
 * glare. Shows `view.screenshot` when provided, otherwise a generated
 * stud-grid plate so the layout never looks broken before assets exist.
 */
export const TiltPreview = ({ view, title }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), SPRING);
  const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), SPRING);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, hsl(0 0% 100% / 0.22), transparent 55%)`;

  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="[perspective:1200px]">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative aspect-[4/3] w-full rounded-[1.75rem] border border-brick/30 bg-card shadow-[0_40px_80px_-30px_hsl(var(--brick)/0.45)] overflow-hidden"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view.id}
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {view.screenshot ? (
              <img
                src={view.screenshot}
                alt={`${title}: ${view.label} screen`}
                className="h-full w-full object-cover object-top"
                loading="lazy"
              />
            ) : (
              <PlaceholderPlate view={view} title={title} />
            )}
          </motion.div>
        </AnimatePresence>

        {!reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-overlay"
            style={{ background: glare }}
          />
        )}
      </motion.div>
    </div>
  );
};

/** Generated stand-in until a real screenshot is supplied. */
const PlaceholderPlate = ({ view, title }) => (
  <div
    role="img"
    aria-label={`${title} ${view.label} preview (screenshot coming soon)`}
    className="relative h-full w-full bg-[hsl(231_55%_10%)]"
  >
    <div className="stud-field absolute inset-0 opacity-70" />
    {/* horizon glow, like a planet's limb */}
    <div className="absolute -bottom-1/2 left-1/2 h-full w-[140%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_top,hsl(var(--brick)/0.45),transparent_60%)]" />
    <div className="absolute inset-x-6 top-6 flex items-center gap-2 text-left">
      <span className="h-2.5 w-2.5 rounded-full bg-brick" />
      <span className="h-2.5 w-2.5 rounded-full bg-brick/50" />
      <span className="h-2.5 w-2.5 rounded-full bg-brick/25" />
    </div>
    <div className="absolute bottom-6 left-6 right-6 text-left">
      <p className="font-display text-2xl md:text-3xl font-semibold text-white">
        {view.label}
      </p>
      <p className="mt-1 text-sm text-white/60">Screenshot coming soon</p>
    </div>
  </div>
);
