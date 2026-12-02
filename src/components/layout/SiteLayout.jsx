import { useEffect } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Navbar } from "../Navbar";
import { SkyBackground } from "../SkyBackground";
import { Toaster } from "../ui/toaster";

/**
 * Shell for every page: navigation, background and a short "warp"
 * transition between routes. The home page draws its own WebGL space scene,
 * so the CSS starfield is only used on the other pages.
 */
export const SiteLayout = () => {
  const location = useLocation();
  const outlet = useOutlet();
  const reduce = useReducedMotion();
  const isHome = location.pathname === "/";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen">
      {!isHome && <SkyBackground />}
      <Navbar />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={location.pathname}
          className="relative z-10"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985, filter: "blur(6px)" }}
          animate={{
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            // drop the filter afterwards: a lingering filter slows the WebGL canvas
            transitionEnd: { filter: "none" },
          }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.015, filter: "blur(6px)" }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Toaster />
    </div>
  );
};
