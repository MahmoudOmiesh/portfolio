import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { Separator } from "@/components/ui/separator";
import { prose } from "@/components/work/prose";
import { Tile } from "@/components/work/tile";
import { articles, type Article } from "@/content/articles";
import { caseStudies, type CaseStudy } from "@/content/case-studies";
import { profile } from "@/content/profile";

export function StoryArticle({ study: { slug, path, title, heading, details, site } }: { study: CaseStudy }) {
  const { default: Content, headings } = articles[`.${path}.mdx`];
  const next = caseStudies[(caseStudies.findIndex((study) => study.path === path) + 1) % caseStudies.length];

  return (
    <article className="mx-auto max-w-6xl px-5 pt-6 sm:px-10 sm:pt-10">
      <Link
        to="/"
        className="group -mt-2 mb-8 inline-flex items-center gap-2 py-2 font-pixel text-lg font-medium transition-colors hover:text-brand active:text-brand sm:mb-12"
      >
        <ArrowLeftIcon
          aria-hidden
          className="size-4 transition-transform duration-150 ease-out-strong motion-safe:group-hover:-translate-x-0.5"
        />
        {profile.name}
      </Link>
      <h1
        style={{ viewTransitionName: `title-${slug}` }}
        className="w-fit text-[clamp(2.25rem,7vw,5rem)] leading-[1.04] font-[750] tracking-[-0.05em] text-balance"
      >
        {title}
      </h1>

      <div className="mt-8 grid gap-6 border-t border-dashed border-foreground/25 pt-8 md:mt-12 md:grid-cols-3 md:gap-8 md:pt-12">
        <aside className="text-sm text-muted-foreground md:sticky md:top-8 md:self-start">
          <p className="text-lg font-bold text-foreground">{heading}</p>
          {details.map((detail) => (
            <p key={detail}>{detail}</p>
          ))}
          {site && (
            <a href={site} target="_blank" rel="noreferrer" className="link text-foreground">
              {new URL(site).hostname}
            </a>
          )}
          {headings.length > 0 && (
            <>
              <SectionNav headings={headings} />
              <SectionMenu headings={headings} />
            </>
          )}
        </aside>

        <div className="min-w-0 text-lg leading-relaxed text-foreground/90 md:col-span-2">
          <Content components={prose} />
        </div>
      </div>

      <Separator className="mt-24" />
      <nav aria-label="Next case study" className="grid gap-6 pt-10 md:grid-cols-3 md:gap-8">
        <p className="font-pixel text-2xl font-medium">Next</p>
        <div className="md:col-span-2">
          <Tile {...next} />
        </div>
      </nav>
    </article>
  );
}

function useSectionClick() {
  const navigate = useNavigate();

  return (event: MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = document.getElementById(id);

    // Navigating to the current hash makes the router jump there, cutting the smooth scroll short.
    if (window.location.hash !== `#${id}`)
      void navigate({ to: ".", hash: id, replace: true, resetScroll: false, hashScrollIntoView: false });

    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: still ? "instant" : "smooth" });
  };
}

function SectionNav({ headings }: { headings: Article["headings"] }) {
  const [active, setActive] = useState<string>();
  const onSectionClick = useSectionClick();

  useEffect(() => {
    const elements = headings.flatMap(({ id }) => document.getElementById(id) ?? []);

    function update() {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      const passed = elements.filter((element) => element.getBoundingClientRect().top < window.innerHeight / 3);

      setActive((atBottom ? elements : passed).at(-1)?.id);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  return (
    <nav aria-label="Sections" className="mt-8 hidden md:block">
      <ul className="space-y-2 border-l">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(event) => onSectionClick(event, id)}
              aria-current={active === id ? "location" : undefined}
              className="-ml-px block border-l-2 border-transparent pl-3 transition-colors hover:text-foreground aria-[current]:border-brand aria-[current]:text-foreground"
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SectionMenu({ headings }: { headings: Article["headings"] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const onSectionClick = useSectionClick();

  return (
    <details ref={ref} className="group mt-6 border-y md:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 select-none active:text-foreground [&::-webkit-details-marker]:hidden">
        Contents
        <ChevronDownIcon
          aria-hidden
          className="size-4 transition-transform duration-150 ease-out-strong group-open:rotate-180"
        />
      </summary>
      <ul className="pb-2">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(event) => {
                if (ref.current) ref.current.open = false;

                onSectionClick(event, id);
              }}
              className="block py-2.5 transition-colors hover:text-foreground active:text-foreground"
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
