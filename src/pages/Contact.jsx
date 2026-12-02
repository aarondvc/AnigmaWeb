import { useState } from "react";
import { ArrowUpRight, Linkedin, Mail, Phone, Send } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { TiltCard } from "@/components/ui/TiltCard";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const channels = [
  { icon: Mail, label: "Email", value: "aarondverde@gmail.com", href: "mailto:aarondverde@gmail.com" },
  {
    icon: Linkedin,
    label: "LinkedIn",
    value: "linkedin.com/in/aaron-verde",
    href: "https://www.linkedin.com/in/aaron-verde/",
    external: true,
  },
  { icon: Phone, label: "Phone", value: "(470) 699-7935", href: "tel:+14706997935" },
];

const field =
  "w-full rounded-2xl border border-foreground/15 bg-background/60 px-4 py-3 transition-shadow placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary";

export const Contact = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("https://formspree.io/f/xeorlayv", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Formspree submission failed");
      toast({
        title: "Message sent",
        description: "Thanks for reaching out. I'll get back to you as soon as I can.",
      });
      setFormData({ name: "", email: "", message: "" });
    } catch {
      toast({
        title: "Your message wasn't sent",
        description: "Try again in a moment, or email me directly at aarondverde@gmail.com.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-6xl px-5 pb-24 pt-32 sm:pt-40">
      <PageHeader title="Get in touch">
        I'm open to new projects, creative ideas and roles where I can help
        build something good. Send a message or reach me directly.
      </PageHeader>

      <div className="grid gap-10 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-14">
        <ul className="grid content-start gap-3">
          {channels.map(({ icon: Icon, label, value, href, external }) => (
            <li key={label}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center gap-4 rounded-3xl border border-foreground/10 bg-background/40 p-4 backdrop-blur-xl transition-colors hover:border-primary/60"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary">
                  <Icon size={20} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-muted-foreground">{label}</span>
                  <span className="block truncate font-medium">{value}</span>
                </span>
                <ArrowUpRight
                  size={18}
                  aria-hidden
                  className="text-foreground/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </a>
            </li>
          ))}
        </ul>

        <TiltCard max={3} className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold">Send a message</h2>
          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium">
                  Your name
                </label>
                <input id="name" name="name" type="text" required autoComplete="name" value={formData.name} onChange={handleChange} className={field} />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                  Your email
                </label>
                <input id="email" name="email" type="email" required autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className={field} />
              </div>
            </div>
            <div>
              <label htmlFor="message" className="mb-2 block text-sm font-medium">
                Message
              </label>
              <textarea id="message" name="message" required rows={6} value={formData.message} onChange={handleChange} className={cn(field, "resize-none")} />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn("cosmic-button flex w-full items-center justify-center gap-2 py-3", isSubmitting && "cursor-not-allowed opacity-70")}
            >
              {isSubmitting ? "Sending…" : "Send message"}
              <Send size={16} aria-hidden className={cn(isSubmitting && "animate-pulse")} />
            </button>
          </form>
        </TiltCard>
      </div>
    </div>
  );
};
