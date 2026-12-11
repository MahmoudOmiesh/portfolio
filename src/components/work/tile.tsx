import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";

import type { CaseStudy } from "@/content/case-studies";

export function Tile({
  to,
  slug,
  title,
  cover,
  loading = "lazy",
  compact = false,
}: Pick<CaseStudy, "to" | "slug" | "title" | "cover"> & { loading?: "eager" | "lazy"; compact?: boolean }) {
  return (
    <Link
      to={to}
      params={{ slug }}
      className="group block transition-transform duration-150 ease-out active:scale-[0.985]"
    >
      {!compact && (
        <div className="image-outline overflow-hidden rounded-xl bg-card">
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
              className="block aspect-16/10 w-full object-cover object-top transition-transform duration-200 ease-out group-hover:scale-[1.015] group-focus-visible:scale-[1.015]"
            />
          </div>
        </div>
      )}
      <h4
        style={{ viewTransitionName: `title-${slug}` }}
        className={`flex items-center justify-between gap-3 font-semibold tracking-tight transition-colors group-hover:text-brand group-focus-visible:text-brand ${compact ? "py-3 text-lg" : "mt-3 text-xl sm:text-2xl"}`}
      >
        {title}
        <ArrowRightIcon
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-[color,translate] duration-200 ease-out group-hover:translate-x-1 group-hover:text-brand group-focus-visible:translate-x-1 group-focus-visible:text-brand"
        />
      </h4>
    </Link>
  );
}
