import { MailIcon } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { EnvelopeField } from "@/components/envelope-field";
import { SocialLinks } from "@/components/social-links";
import { buttonVariants } from "@/components/ui/button";
import { profile } from "@/content/profile";

const subscribe = () => () => {};

export function SiteFooter() {
  const [open, setOpen] = useState(false);

  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null,
  );

  return (
    <footer className="mx-auto mt-24 w-full max-w-6xl px-5 pb-10 sm:mt-32 sm:px-10">
      <div className="grid items-center gap-10 border-t border-dashed border-foreground/25 pt-12 md:grid-cols-2">
        <div>
          <h2 className="text-4xl leading-tight font-bold tracking-[-0.045em] text-balance sm:text-5xl">
            {profile.cta}
          </h2>
          <p className="mt-2 text-lg text-muted-foreground">{profile.email}</p>
          <a
            href={`mailto:${profile.email}`}
            onPointerEnter={() => setOpen(true)}
            onPointerLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            className={buttonVariants({ size: "lg", className: "contact-link mt-6" })}
          >
            <MailIcon aria-hidden className="size-[1.125rem]" /> Email me
          </a>
        </div>
        <EnvelopeField open={open} className="h-52 w-full text-foreground max-md:hidden" />
      </div>
      <div className="mt-16 flex items-center justify-between gap-4 text-sm text-muted-foreground sm:mt-20">
        <p>
          &copy; {year ?? __BUILD_YEAR__} {profile.copyright}
        </p>
        <SocialLinks className="-mr-2 flex gap-1" />
      </div>
    </footer>
  );
}
