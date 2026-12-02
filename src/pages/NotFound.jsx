import { Link } from "react-router-dom";

export const NotFound = () => (
  <section className="container mx-auto flex min-h-[100svh] max-w-3xl flex-col items-start justify-center px-5 text-left">
    <p className="font-display text-sm font-semibold text-primary">404</p>
    <h1 className="mt-2 text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
      This page drifted out of orbit
    </h1>
    <p className="mt-4 text-lg text-muted-foreground">
      The address may be mistyped, or the page may have moved.
    </p>
    <Link to="/" className="cosmic-button mt-8">
      Back to the projects
    </Link>
  </section>
);
