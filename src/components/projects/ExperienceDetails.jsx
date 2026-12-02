import { useEffect, useRef, useState } from "react";
import { ImageIcon, Play, X } from "lucide-react";

/**
 * Landed view for a work-experience planet: results from the role, then
 * highlights grouped by area. The role, dates and stack are shown above the
 * planet's horizon, so this panel starts with the substance.
 */
export const ExperienceDetails = ({ item }) => (
  <article
    aria-label={`${item.title} details`}
    className="relative isolate overflow-hidden rounded-[2.5rem] border border-border/70 bg-card/70 p-6 text-left backdrop-blur-md sm:p-10 lg:p-14"
  >
    <div
      aria-hidden
      className="absolute -bottom-32 -right-24 -z-10 h-96 w-96 rounded-full opacity-30 blur-[80px]"
      style={{ background: item.accent }}
    />
    <div
      aria-hidden
      className="absolute -left-32 -top-32 -z-10 h-80 w-80 rounded-full bg-[#3E63DD] opacity-25 blur-[80px]"
    />

    <p className="max-w-prose text-lg text-foreground/85">{item.blurb}</p>

    {item.results?.length > 0 && (
      <dl className="mt-8 grid gap-3 sm:grid-cols-3">
        {item.results.map((r) => (
          <div
            key={r.label}
            className="flex flex-col rounded-3xl border border-foreground/10 bg-background/40 p-5"
          >
            <dt className="text-sm text-muted-foreground">{r.label}</dt>
            <dd
              className="order-first font-display text-4xl font-bold"
              style={{ color: item.accent }}
            >
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    )}

    {item.media && <MediaRow media={item.media} title={item.title} accent={item.accent} />}

    <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
      {item.highlights.map((group) => (
        <section key={group.heading}>
          <h3 className="font-display text-lg font-semibold">{group.heading}</h3>
          <ul className="mt-4 space-y-3 text-muted-foreground">
            {group.items.map((line) => (
              <li key={line} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-2 h-2 w-2 shrink-0 rounded-full"
                  style={{ background: item.accent }}
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </article>
);

/* ------------------------- video + screenshots ------------------------- */

/** Portrait phone frame; the app was iOS, so media is shown at phone shape. */
const Phone = ({ children, caption }) => (
  <figure className="w-[clamp(10rem,42vw,14rem)] shrink-0 snap-start">
    <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2rem] border-[5px] border-foreground/15 bg-background shadow-[0_24px_50px_-24px_rgb(0_0_0/0.6)]">
      {children}
    </div>
    {caption && (
      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>
    )}
  </figure>
);

const Placeholder = ({ icon: Icon, label, accent }) => (
  <div
    className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center"
    style={{
      background: `linear-gradient(160deg, #FFFFFF 0%, #E3ECFF 55%, ${accent}55 100%)`,
    }}
  >
    <span
      className="grid h-12 w-12 place-items-center rounded-full text-white shadow-lg"
      style={{ background: accent }}
    >
      <Icon size={20} aria-hidden />
    </span>
    <span className="text-xs font-medium text-[#1E3A8A]">{label}</span>
  </div>
);

const MediaRow = ({ media, title, accent }) => {
  const shots = media.screenshots ?? [];
  const [open, setOpen] = useState(null);
  return (
    <section aria-label={`${title} app walkthrough`} className="mt-12">
      <h3 className="font-display text-lg font-semibold">The app</h3>
      <div className="-mx-2 mt-5 flex snap-x gap-5 overflow-x-auto px-2 pb-2 [scrollbar-width:thin]">
        <Phone caption="Walkthrough">
          {media.video ? (
            <video
              src={media.video}
              poster={media.poster || undefined}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            >
              A walkthrough video of the {title} app.
            </video>
          ) : (
            <Placeholder icon={Play} label="Walkthrough video coming soon" accent={accent} />
          )}
        </Phone>
        {shots.map((shot, i) => (
          <Phone key={shot.caption ?? i} caption={shot.caption}>
            {shot.src ? (
              <button
                type="button"
                onClick={() => setOpen(shot)}
                aria-label={`View ${shot.caption ?? "screenshot"} full size`}
                className="group block h-full w-full cursor-zoom-in"
              >
                <img
                  src={shot.src}
                  alt={`${title}: ${shot.caption ?? "screenshot"}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>
            ) : (
              <Placeholder icon={ImageIcon} label="Screenshot coming soon" accent={accent} />
            )}
          </Phone>
        ))}
      </div>
      {open && <Lightbox shot={open} title={title} onClose={() => setOpen(null)} />}
    </section>
  );
};

/** Full-size view of one screenshot. The thumbnails are too small to read. */
const Lightbox = ({ shot, title, onClose }) => {
  const ref = useRef(null);
  useEffect(() => {
    // no close() in cleanup: StrictMode's re-run would fire onClose and shut it.
    // Unmounting the element removes it from the top layer anyway.
    if (!ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={shot.caption ?? "Screenshot"}
      onClose={onClose}
      // keep Escape from also flying the camera back to orbit
      onKeyDown={(e) => e.key === "Escape" && e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <figure className="flex flex-col items-center gap-3">
        <img
          src={shot.src}
          alt={`${title}: ${shot.caption ?? "screenshot"}`}
          className="max-h-[86vh] w-auto max-w-[92vw] rounded-[1.75rem] shadow-2xl"
        />
        {shot.caption && <figcaption className="text-sm text-white/80">{shot.caption}</figcaption>}
      </figure>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        autoFocus
        className="fixed right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25"
      >
        <X size={20} aria-hidden />
      </button>
    </dialog>
  );
};
