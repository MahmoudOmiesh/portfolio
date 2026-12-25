import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import type { MDXContent } from "mdx/types";

import { prose } from "@/components/work/prose";
import { SectionNav } from "@/components/work/section-nav";
import { profile } from "@/content/profile";

import type { Heading } from "../../remark-headings";

export type ArticleContent = { default: MDXContent; headings: Heading[] };

export function Article({
  title,
  slug,
  details,
  content: { default: Content, headings },
  footer,
}: {
  title: string;
  slug?: string;
  details: React.ReactNode;
  content: ArticleContent;
  footer?: React.ReactNode;
}) {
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
        style={{ viewTransitionName: slug && `title-${slug}` }}
        className="w-fit text-[clamp(2.25rem,7vw,5rem)] leading-[1.04] font-[750] tracking-[-0.05em] text-balance"
      >
        {title}
      </h1>

      <div className="mt-8 grid gap-6 border-t border-dashed border-foreground/25 pt-8 md:mt-12 md:grid-cols-3 md:gap-8 md:pt-12">
        <aside className="text-sm text-muted-foreground md:sticky md:top-8 md:self-start">
          {details}
          <SectionNav headings={headings} />
        </aside>

        <div className="min-w-0 text-lg leading-relaxed text-foreground/90 md:col-span-2">
          <Content components={prose} />
        </div>
      </div>

      {footer}
    </article>
  );
}
