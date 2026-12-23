import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";

import type { CaseStudy } from "@/content/case-studies";

export function Tile({
  to,
  slug,
  title,
  cover,
  loading = "lazy",
}: Pick<CaseStudy, "to" | "slug" | "title" | "cover"> & { loading?: "eager" | "lazy" }) {
  return (
    <Link
      to={to}
      params={{ slug }}
      className="group block rounded-2xl transition-transform duration-150 ease-out-strong focus-visible:outline-offset-6 motion-safe:active:scale-[0.985]"
    >
      <div className="rounded-2xl bg-linear-to-br from-foreground/10 to-foreground/4 p-1 shadow-sm ring-1 ring-foreground/10 transition-shadow duration-200 ease-out-strong group-hover:shadow-md motion-safe:transition-[translate,box-shadow] motion-safe:pointer-fine:group-hover:-translate-y-0.5 sm:p-1.5">
        <div className="overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-foreground/10 sm:rounded-[0.625rem]">
          <div
            style={{ "--zoom": cover.phone?.zoom ?? 1, "--origin": cover.phone?.origin ?? "center" }}
            className="max-sm:origin-(--origin) max-sm:scale-(--zoom)"
          >
            <img
              src={cover.src}
              alt=""
              width={cover.width}
              height={cover.height}
              loading={loading}
              style={{ objectPosition: cover.position }}
              className="block aspect-16/10 w-full object-cover object-top"
            />
          </div>
        </div>
      </div>
      <h4 className="mt-3 flex items-center justify-between gap-3 text-xl font-semibold tracking-tight transition-colors group-hover:text-brand group-focus-visible:text-brand sm:text-2xl">
        <span style={{ viewTransitionName: `title-${slug}` }}>{title}</span>
        <ArrowRightIcon
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-[color,translate] duration-200 ease-out-strong group-hover:text-brand group-focus-visible:text-brand motion-safe:group-hover:translate-x-1"
        />
      </h4>
    </Link>
  );
}
