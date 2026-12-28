import { useNavigate } from "@tanstack/react-router";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import type { Heading } from "../../../remark-headings";

export function SectionNav({ headings }: { headings: Heading[] }) {
  return (
    <>
      <SectionList headings={headings} />
      <SectionMenu headings={headings} />
    </>
  );
}

export function useSectionClick() {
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

function SectionList({ headings }: { headings: Heading[] }) {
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

function SectionMenu({ headings }: { headings: Heading[] }) {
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
