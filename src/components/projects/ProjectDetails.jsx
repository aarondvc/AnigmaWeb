import { useId } from "react";
import { ExternalLink, Github } from "lucide-react";

const isExternal = (href) => /^https?:\/\//.test(href);

/** Landed view for a regular (non-featured) project. */
export const ProjectDetails = ({ project, compact = false }) => {
  const titleId = useId();
  return (
    <article
      aria-labelledby={compact ? undefined : titleId}
      aria-label={compact ? `${project.title} details` : undefined}
      className="relative isolate text-left rounded-[2.5rem] border border-border/70 bg-card/70 backdrop-blur-md p-6 sm:p-10 lg:p-14 overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute -right-24 -bottom-32 -z-10 h-96 w-96 rounded-full blur-[80px] opacity-30"
        style={{ background: project.accent }}
      />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 items-start">
        <div className="min-w-0">
          {!compact && (
            <>
          <h3
            id={titleId}
            className="text-[clamp(2rem,8vw,3.75rem)] font-bold leading-[0.98]"
          >
            {project.title}
          </h3>
          <p className="mt-4 text-xl text-foreground/90">{project.blurb}</p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech stack">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-md border px-2.5 py-1 text-xs font-medium text-foreground/90"
                style={{ borderColor: `${project.accent}88` }}
              >
                {tag}
              </li>
            ))}
          </ul>
            </>
          )}
          <p className={(compact ? "" : "mt-6 ") + "max-w-prose text-muted-foreground leading-relaxed"}>
            {project.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.demoLink && (
              <a
                href={project.demoLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-medium text-[hsl(231_63%_8%)] transition-transform hover:scale-[1.03] active:scale-95"
                style={{ background: project.accent }}
              >
                <ExternalLink size={16} aria-hidden /> Open demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                {...(isExternal(project.githubUrl)
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-medium transition-colors hover:text-primary hover:border-primary"
              >
                <Github size={16} aria-hidden /> View code
              </a>
            )}
          </div>
        </div>
        <div className="min-w-0">
          <img
            src={project.image}
            alt={`${project.title} screenshot`}
            className="w-full rounded-[1.75rem] border border-border/70 shadow-2xl"
          />
        </div>
      </div>
    </article>
  );
};
