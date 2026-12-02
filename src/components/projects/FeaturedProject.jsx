import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Github } from "lucide-react";
import { TiltPreview } from "./TiltPreview";

/**
 * Full-width "inspection deck" for the headline project. Tabs switch which
 * part of the app the tilting preview shows.
 */
/**
 * `compact` drops the title, tagline and stack (used when the landed view
 * already shows them above the planet's horizon).
 */
export const FeaturedProject = ({ project, compact = false }) => {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const reduce = useReducedMotion();
  const baseId = useId();
  const view = project.views[active];

  const onTabKey = (e) => {
    const n = project.views.length;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (active + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (active - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <article
      aria-labelledby={compact ? undefined : `${baseId}-title`}
      aria-label={compact ? `${project.title} details` : undefined}
      className="relative isolate text-left rounded-[2.5rem] border border-border/70 bg-card/60 backdrop-blur-md p-6 sm:p-10 lg:p-14 overflow-hidden"
    >
      {/* moody brick-amber light from the lower right */}
      <div
        aria-hidden
        className="nebula-glow -z-10 -right-24 -bottom-32 h-96 w-96 bg-brick"
      />
      <div
        aria-hidden
        className="nebula-glow -z-10 -left-32 -top-32 h-80 w-80 bg-nebula"
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 items-start">
        {/* ---- Copy column ---- */}
        <div className="min-w-0">
          {!compact && (
            <>
              <p className="text-sm font-medium text-brick">Newest project</p>
              <h3
                id={`${baseId}-title`}
                className="mt-2 text-[clamp(2.25rem,9.5vw,4.5rem)] font-bold leading-[0.95]"
              >
                {project.title}
              </h3>
              <p className="mt-4 text-xl text-foreground/90">{project.tagline}</p>
            </>
          )}
          <p className={compact ? "max-w-prose text-muted-foreground" : "mt-3 max-w-prose text-muted-foreground"}>
            {project.summary}
          </p>

          {!compact && <StackList stack={project.stack} />}

          {/* ---- Inspection tabs ---- */}
          <div
            role="tablist"
            aria-label={`${project.title} features`}
            className="mt-8 flex flex-wrap gap-1 rounded-2xl border border-border/70 bg-background/40 p-1"
            onKeyDown={onTabKey}
          >
            {project.views.map((v, i) => {
              const selected = i === active;
              return (
                <button
                  key={v.id}
                  ref={(el) => (tabRefs.current[i] = el)}
                  role="tab"
                  id={`${baseId}-tab-${v.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className="relative rounded-xl px-3 py-2 text-sm font-medium transition-colors"
                >
                  {selected && (
                    <motion.span
                      layoutId={reduce ? undefined : `${baseId}-pill`}
                      className="absolute inset-0 rounded-xl bg-brick"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span
                    className={
                      selected
                        ? "relative text-[hsl(231_63%_8%)]"
                        : "relative text-foreground/75 hover:text-foreground"
                    }
                  >
                    {v.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id={`${baseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${view.id}`}
            className="mt-5 min-h-[7.5rem]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <h4 className="font-display text-lg font-semibold">
                  {view.heading}
                </h4>
                <p className="mt-2 max-w-prose text-muted-foreground">
                  {view.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brick px-5 py-2.5 font-medium text-[hsl(231_63%_8%)] transition-transform hover:scale-[1.03] active:scale-95"
              >
                <ExternalLink size={16} aria-hidden /> Open live app
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-medium transition-colors hover:border-brick hover:text-brick"
              >
                <Github size={16} aria-hidden /> View code
              </a>
            )}
          </div>
        </div>

        {/* ---- Preview column ---- */}
        <div className="min-w-0 lg:sticky lg:top-28">
          <TiltPreview view={view} title={project.title} />

          <details className="group mt-6 rounded-2xl border border-border/70 bg-background/30 p-5">
            <summary className="cursor-pointer list-none font-display text-sm font-semibold flex items-center justify-between">
              How it's built
              <span
                aria-hidden
                className="text-brick transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {project.engineering.map((line) => (
                <li key={line} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-[3px] bg-brick"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </article>
  );
};

export const StackList = ({ stack, className = "mt-5" }) => (
  <ul className={`${className} flex flex-wrap gap-2`} aria-label="Tech stack">
    {stack.map((s) => (
      <li
        key={s}
        className="rounded-md border border-brick/40 px-2.5 py-1 text-xs font-medium text-foreground/90"
      >
        {s}
      </li>
    ))}
  </ul>
);
