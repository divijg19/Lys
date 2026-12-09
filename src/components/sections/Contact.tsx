"use client";

import { MessageCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import { SocialLink } from "@/components/layout/SocialLink";
import { useSectionMotion } from "@/hooks/useSectionMotion";
import { HERO_SOCIALS } from "./Hero.data";

const ContactAnimated = dynamic(() => import("./ContactAnimated").then((m) => m.ContactAnimated), {
  ssr: false,
});

/**
 * The form is the only client consumer of react-hook-form, @hookform/resolvers and zod, so it
 * loads as its own chunk instead of shipping that stack in the initial payload. It is mounted
 * when the section approaches the viewport (see `useInViewOnce`).
 */
const ContactFormPanel = dynamic(() => import("./ContactForm").then((m) => m.ContactFormPanel), {
  ssr: false,
  loading: () => <ContactFormSkeleton />,
});

function ContactFormSkeleton() {
  return (
    <div
      className="rounded-lg border bg-card p-8 shadow-card"
      aria-hidden="true"
    >
      <div className="animate-pulse space-y-6">
        {[
          { id: "name", inputHeight: "h-10" },
          { id: "email", inputHeight: "h-10" },
          { id: "message", inputHeight: "h-32" },
        ].map((field) => (
          <div
            key={field.id}
            className="space-y-2"
          >
            <div className="h-4 w-16 rounded bg-muted" />
            <div className={`rounded-md bg-muted/70 ${field.inputHeight}`} />
          </div>
        ))}
        <div className="h-11 w-full rounded-md bg-muted" />
      </div>
    </div>
  );
}

/**
 * True once the element is (or is about to be) on screen.
 *
 * The geometry check runs first and covers two cases at once: an element already visible on
 * mount, and test environments -- jsdom has no layout, so every rect is zero and the element
 * counts as visible there without needing an observer. The observer takes over only when the
 * element is genuinely off screen, and is disconnected after the first hit: the form never
 * needs to unload again.
 */
function useInViewOnce<T extends HTMLElement>() {
  // A callback ref, not useRef: the slot can mount *after* this component's first effect (it is
  // inside ContactAnimated, itself a lazy import), and a plain ref would still be null when the
  // effect ran, with nothing to re-run it. State from the callback re-runs the effect on mount.
  const [element, setElement] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView || !element) return;

    const margin = 200;
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight + margin && rect.bottom > -margin) {
      setInView(true);
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: `${margin}px` }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, inView]);

  return { ref: setElement, inView };
}

export function Contact() {
  const sectionId = useId();
  const sectionMotion = useSectionMotion();
  const { ref: formSlotRef, inView } = useInViewOnce<HTMLDivElement>();

  const Inner = (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
      <div className="flex flex-col items-start gap-y-6">
        <div className="flex items-center gap-4">
          <MessageCircle
            aria-hidden="true"
            focusable="false"
            className="h-8 w-8 text-primary"
          />
          <h2 className="font-bold text-4xl tracking-tight">Let's Connect</h2>
        </div>
        <p className="text-lg text-muted-foreground">
          Have a project in mind, a question, or just want to say hello? My inbox is always open.
          I'll do my best to get back to you!
        </p>
        <div className="flex items-center gap-4">
          {HERO_SOCIALS.filter((s) => s.name !== "Resume").map((social) => (
            <SocialLink
              key={social.name}
              {...social}
            />
          ))}
        </div>
      </div>

      <div ref={formSlotRef}>{inView ? <ContactFormPanel /> : <ContactFormSkeleton />}</div>
    </div>
  );

  if (sectionMotion) {
    return <ContactAnimated sectionId={sectionId}>{Inner}</ContactAnimated>;
  }

  return (
    <section
      id={sectionId}
      className="mx-auto w-full max-w-7xl px-4 py-16"
      data-section="contact"
    >
      {Inner}
    </section>
  );
}
