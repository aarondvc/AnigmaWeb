import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Briefcase, Code, FileDown, Video } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { TiltCard } from "@/components/ui/TiltCard";

const focusAreas = [
  {
    icon: Code,
    title: "Software development",
    body: "I build responsive, dynamic applications across the front end and back end, using modern tools and good engineering habits.",
  },
  {
    icon: Video,
    title: "Content creation",
    body: "I edit video, handle marketing and create content that entertains and connects with the audience it's made for.",
  },
  {
    icon: Briefcase,
    title: "Project management",
    body: "I lead projects from idea to delivery, keeping client work on schedule and up to standard.",
  },
];

export const About = () => {
  const reduce = useReducedMotion();
  return (
    <div className="container mx-auto max-w-6xl px-5 pb-24 pt-32 sm:pt-40">
      <PageHeader title="About me">
        Software developer and content creator from the University of Georgia.
      </PageHeader>

      <div className="grid gap-12 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-5 text-[17px] leading-relaxed text-foreground/80">
          <p>
            My journey in software development began with a fascination for
            technology and a desire to build solutions that make a difference.
            Over the years I've sharpened my skills across languages and
            frameworks, which lets me bring new ideas to life.
          </p>
          <p>
            Beyond code, I'm a content creator: I share my love of gaming and
            I'm diving into social media. I believe in community and continuous
            learning, and I want to contribute positively to the tech world.
          </p>
          <p>
            When I'm not coding or creating, I'm exploring new technology,
            collaborating with other developers, or enjoying gaming and music.
          </p>
          <div className="flex flex-wrap gap-3 pt-3">
            <Link to="/contact" className="cosmic-button">
              Get in touch
            </Link>
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-6 py-2 font-medium transition-colors hover:border-primary hover:text-primary"
            >
              <FileDown size={18} aria-hidden /> Download résumé
            </a>
          </div>
        </div>

        <ul className="grid gap-4">
          {focusAreas.map(({ icon: Icon, title, body }, i) => (
            <motion.li
              key={title}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard className="glass-panel flex gap-4 rounded-3xl p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary">
                  <Icon size={22} aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-lg font-semibold">{title}</span>
                  <span className="mt-1 block text-muted-foreground">{body}</span>
                </span>
              </TiltCard>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
};
