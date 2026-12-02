import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PageHeader } from "@/components/ui/PageHeader";
import { TiltCard } from "@/components/ui/TiltCard";
import { cn } from "@/lib/utils";

const groups = [
  { id: "languages", label: "Languages", skills: ["Java", "JavaScript", "Python", "C#", "C", "C++"] },
  { id: "frontend", label: "Front end", skills: ["React", "JavaScript", "HTML", "CSS", "Tailwind CSS"] },
  { id: "backend", label: "Back end", skills: ["Node.js", "SQL", "RESTful APIs"] },
  { id: "design", label: "Design", skills: ["Canva", "Figma", "DaVinci Resolve"] },
  {
    id: "tools",
    label: "Tools",
    skills: ["Git & GitHub", "Docker", "VS Code", "IntelliJ", "Unity", "Microsoft Office", "macOS", "LaTeX", "Cisco Packet Tracer"],
  },
];

const filters = [{ id: "all", label: "All" }, ...groups.map(({ id, label }) => ({ id, label }))];

export const Skills = () => {
  const [active, setActive] = useState("all");
  const reduce = useReducedMotion();
  const shown = active === "all" ? groups : groups.filter((g) => g.id === active);

  return (
    <div className="container mx-auto max-w-6xl px-5 pb-24 pt-32 sm:pt-40">
      <PageHeader title="Skills">
        The languages, frameworks and tools I work with, grouped by what they're for.
      </PageHeader>

      <div
        role="group"
        aria-label="Filter skills"
        className="mb-10 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-foreground/10 bg-background/50 p-1 backdrop-blur-xl"
      >
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={active === f.id}
            onClick={() => setActive(f.id)}
            className={cn(
              "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
              active === f.id ? "text-primary-foreground" : "text-foreground/70 hover:text-foreground"
            )}
          >
            {active === f.id && (
              <motion.span
                layoutId="skills-filter"
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{f.label}</span>
          </button>
        ))}
      </div>

      <motion.div layout={!reduce} className="grid gap-5 text-left md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((g) => (
            <motion.section
              key={g.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={g.id === "tools" && active === "all" ? "md:col-span-2 lg:col-span-1" : ""}
              aria-labelledby={`skills-${g.id}`}
            >
              <TiltCard className="glass-panel h-full rounded-3xl p-6">
                <h2 id={`skills-${g.id}`} className="font-display text-xl font-semibold">
                  {g.label}
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {g.skills.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border border-foreground/10 bg-foreground/[0.06] px-3.5 py-1.5 text-sm"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </motion.section>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
