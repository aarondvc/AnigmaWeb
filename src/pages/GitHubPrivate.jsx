import { Link } from "react-router-dom";

export const GitHubPrivate = () => (
  <section className="container mx-auto flex min-h-[100svh] max-w-3xl flex-col items-start justify-center px-5 text-left">
    <h1 className="text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
      This repository is private
    </h1>
    <p className="mt-4 text-lg text-muted-foreground">
      The code for this project isn't public. Get in touch if you'd like to hear more about it.
    </p>
    <div className="mt-8 flex flex-wrap gap-3">
      <Link to="/contact" className="cosmic-button">
        Get in touch
      </Link>
      <Link
        to="/"
        className="rounded-full border border-foreground/20 px-6 py-2 font-medium transition-colors hover:border-primary hover:text-primary"
      >
        Back to the projects
      </Link>
    </div>
  </section>
);
