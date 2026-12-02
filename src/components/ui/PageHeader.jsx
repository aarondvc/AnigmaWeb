import { motion, useReducedMotion } from "framer-motion";

/** Consistent, left-aligned header for the inner pages. */
export const PageHeader = ({ title, children }) => {
  const reduce = useReducedMotion();
  return (
    <header className="mb-12 text-left sm:mb-16">
      <motion.h1
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-[clamp(2.75rem,8vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.04em]"
      >
        {title}
      </motion.h1>
      {children && (
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-2xl text-lg text-muted-foreground"
        >
          {children}
        </motion.p>
      )}
    </header>
  );
};
