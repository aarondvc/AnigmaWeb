import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ChevronDown, Hand, MousePointerClick } from "lucide-react";
import { allProjects } from "@/data/projects";
import { useTheme } from "@/hooks/useTheme";
import { Planet } from "../projects/planets";
import { FeaturedProject } from "../projects/FeaturedProject";
import { ProjectDetails } from "../projects/ProjectDetails";
import { ExperienceDetails } from "../projects/ExperienceDetails";

// three.js only downloads when the home page is shown
const OrbitScene = lazy(() => import("./OrbitScene"));

const webglSupported = () => {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    this.props.onError?.(err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const EASE = [0.22, 1, 0.36, 1];

/**
 * The home page: a full-screen WebGL solar system where each planet is a
 * project. Picking a planet flies the camera down to its surface and shows
 * the project above the horizon.
 *
 * mode: "orbit" → "landing" → "landed" → "leaving" → "orbit"
 */
export const OrbitHome = () => {
  const reduce = useReducedMotion();
  const { isDark } = useTheme();
  const [has3D, setHas3D] = useState(webglSupported);
  const [mode, setMode] = useState("orbit");
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const selected = useMemo(
    () => allProjects.find((p) => p.id === selectedId) ?? null,
    [selectedId]
  );

  const select = useCallback(
    (id) => {
      if (mode !== "orbit") return;
      setHoveredId(null);
      setSelectedId(id);
      setMode(has3D ? "landing" : "landed");
    },
    [mode, has3D]
  );

  const leave = useCallback(() => {
    if (mode !== "landed") return;
    if (has3D) setMode("leaving");
    else {
      setMode("orbit");
      setSelectedId(null);
    }
  }, [mode, has3D]);

  const onLanded = useCallback(() => setMode("landed"), []);
  const onReturned = useCallback(() => {
    setMode("orbit");
    setSelectedId(null);
  }, []);

  useEffect(() => {
    if (mode !== "landed") return;
    const onKey = (e) => e.key === "Escape" && leave();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, leave]);

  const inOrbit = mode === "orbit";

  return (
    <div className="relative h-[100svh] overflow-hidden">
      {has3D ? (
        <SceneBoundary onError={() => setHas3D(false)}>
          <Suspense fallback={<SceneLoading />}>
            <OrbitScene
              projects={allProjects}
              mode={mode}
              selectedId={selectedId}
              hoveredId={hoveredId}
              isDark={isDark}
              reduce={reduce}
              onHover={setHoveredId}
              onSelect={select}
              onLanded={onLanded}
              onReturned={onReturned}
            />
          </Suspense>
        </SceneBoundary>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,hsl(var(--nebula)/0.25),transparent)]" />
      )}

      {/* ---------------- intro (top left) ---------------- */}
      <AnimatePresence>
        {inOrbit && (
          <motion.div
            key="intro"
            className="pointer-events-none absolute left-0 top-0 z-20 px-5 pt-24 text-left sm:px-10 sm:pt-32"
            initial={{ opacity: 0, y: reduce ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {/* soft fade so planets passing behind don't fight the text */}
            <div
              aria-hidden
              className="absolute -left-24 -top-24 -z-10 h-[150%] w-[140%] bg-[radial-gradient(closest-side,hsl(var(--background)/0.75),transparent)]"
            />
            <h1 className="text-[clamp(2.4rem,7vw,5.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em]">
              Aaron
              <br />
              Verde
            </h1>
            <p className="mt-4 max-w-xs text-sm text-foreground/75 sm:max-w-sm sm:text-base">
              Software developer from the University of Georgia. Every planet
              here is a project I've built or a team I've built with.
            </p>
            <p className="mt-5 hidden items-center gap-4 text-xs text-foreground/60 sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <Hand size={14} aria-hidden /> Drag to spin
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick size={14} aria-hidden /> Click a planet to land
              </span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------------- project dock (bottom) ---------------- */}
      <AnimatePresence>
        {inOrbit && (
          <motion.nav
            key="dock"
            aria-label="Projects"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4 sm:pb-8"
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 24 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <ul className="pointer-events-auto flex max-w-full snap-x gap-1.5 overflow-x-auto rounded-[1.6rem] border border-foreground/10 bg-background/55 p-1.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl [scrollbar-width:none]">
              {allProjects.map((p) => (
                <li key={p.id} className="snap-start">
                  <button
                    type="button"
                    onClick={() => select(p.id)}
                    onPointerEnter={() => setHoveredId(p.id)}
                    onPointerLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(p.id)}
                    onBlur={() => setHoveredId(null)}
                    className="group flex items-center gap-2.5 whitespace-nowrap rounded-[1.2rem] py-1.5 pl-1.5 pr-4 text-left transition-colors hover:bg-foreground/10 focus-visible:bg-foreground/10"
                  >
                    <Planet
                      kind={p.planet}
                      className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12"
                    />
                    <span className="text-sm font-medium">{p.title}</span>
                    {p.badge && (
                      <span className="rounded-full border border-foreground/15 px-1.5 py-px text-[10px] font-medium text-foreground/70">
                        {p.badge}
                      </span>
                    )}
                    {p.featured && (
                      <span
                        aria-label="newest project"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: p.accent }}
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ---------------- landed: project panel ---------------- */}
      <AnimatePresence>
        {mode === "landed" && selected && (
          <motion.div
            key={selected.id}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="absolute inset-0 z-30 overflow-y-auto overscroll-contain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <motion.div
              className="container mx-auto max-w-6xl px-4 pb-24 pt-24 sm:pt-28"
              initial={{ y: reduce ? 0 : 40 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <div className="sticky top-2 z-10 mb-5 flex">
                <BackButton onClick={leave} />
              </div>

              {/* first screen: the project name in the sky, the planet below */}
              <header className="relative isolate flex min-h-[calc(100svh-11rem)] flex-col text-left">
                {/* keeps the title readable over whatever floats behind it */}
                <div
                  aria-hidden
                  className="absolute -left-24 -top-16 -z-10 h-[22rem] w-[min(60rem,120%)] bg-[radial-gradient(closest-side,hsl(var(--background)/0.7),transparent)]"
                />
                {(selected.featured || selected.badge) && (
                  <p className="text-sm font-semibold" style={{ color: selected.accent }}>
                    {selected.featured ? "Newest project" : selected.badge}
                  </p>
                )}
                <h2 className="mt-1 text-[clamp(2.75rem,9vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.04em] drop-shadow-[0_4px_30px_rgb(0_0_0/0.5)]">
                  {selected.title}
                </h2>
                {selected.type === "experience" ? (
                  <p className="mt-4 flex max-w-xl flex-wrap gap-x-5 gap-y-1 text-lg text-foreground/85 sm:text-xl">
                    <span className="font-semibold text-foreground">{selected.role}</span>
                    <span>{selected.dates}</span>
                    {selected.location && <span>{selected.location}</span>}
                  </p>
                ) : (
                  <p className="mt-4 max-w-xl text-lg text-foreground/85 sm:text-xl">
                    {selected.tagline ?? selected.blurb}
                  </p>
                )}
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech stack">
                  {(selected.stack ?? selected.tags).map((t) => (
                    <li
                      key={t}
                      className="rounded-full border bg-background/40 px-3 py-1 text-xs font-medium backdrop-blur-md"
                      style={{ borderColor: `${selected.accent}99` }}
                    >
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto inline-flex items-center gap-2 self-start pb-4 text-sm text-foreground/70">
                  <ChevronDown size={16} className="motion-safe:animate-bounce" aria-hidden />
                  Scroll for the details
                </p>
              </header>

              {selected.type === "experience" ? (
                <ExperienceDetails item={selected} />
              ) : selected.featured ? (
                <FeaturedProject project={selected} compact />
              ) : (
                <ProjectDetails project={selected} compact />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BackButton = ({ onClick }) => {
  // focus the way out as soon as the panel opens
  const ref = useCallback((el) => el?.focus({ preventScroll: true }), []);
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-background/70 px-4 py-2 text-sm font-medium shadow-lg backdrop-blur-xl transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} aria-hidden />
      Back to orbit
    </button>
  );
};

const SceneLoading = () => (
  <div className="absolute inset-0 grid place-items-center">
    <div className="h-16 w-16 animate-pulse rounded-full bg-[radial-gradient(circle,#FFE9A8,#FFB000_55%,transparent_70%)]" />
  </div>
);
