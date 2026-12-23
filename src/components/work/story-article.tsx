import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import type { MDXContent } from "mdx/types";

import { ExternalLink } from "@/components/external-link";
import { Separator } from "@/components/ui/separator";
import { prose } from "@/components/work/prose";
import { SectionNav } from "@/components/work/section-nav";
import { Tile } from "@/components/work/tile";
import { caseStudies, type CaseStudy } from "@/content/case-studies";
import { profile } from "@/content/profile";

import type { Heading } from "../../../remark-headings";

const articles = import.meta.glob<{ default: MDXContent; headings: Heading[] }>("/src/content/*/*.mdx", {
  eager: true,
});

export function StoryArticle({ study: { slug, path, title, heading, details, site } }: { study: CaseStudy }) {
  const { default: Content, headings } = articles[`/src/content${path}.mdx`];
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
            <ExternalLink href={site} className="link text-foreground">
              {new URL(site).hostname}
            </ExternalLink>
          )}
          <SectionNav headings={headings} />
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
