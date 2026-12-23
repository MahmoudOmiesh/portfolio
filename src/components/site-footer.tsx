import { CheckIcon, CopyIcon, MailIcon } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { EnvelopeField } from "@/components/envelope-field";
import { SocialLinks } from "@/components/social-links";
import { buttonVariants } from "@/components/ui/button";
import { profile } from "@/content/profile";

const subscribe = () => () => {};

const swap =
  "absolute inset-0 size-4 transition-[opacity,scale,filter] duration-200 ease-out-strong data-[hidden=true]:opacity-0 motion-safe:data-[hidden=true]:scale-90 motion-safe:data-[hidden=true]:blur-[2px]";

export function SiteFooter() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"copied" | "selected" | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copied = status === "copied";

  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copyEmail(event: React.MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;

    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("copied");
    } catch {
      window.getSelection()?.selectAllChildren(button);
      setStatus("selected");
    }

    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setStatus(null), 1600);
  }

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
          <div className="mt-1">
            <button
              type="button"
              aria-label={`Copy ${profile.email}`}
              onClick={copyEmail}
              className="-ml-2 inline-flex items-center gap-2 rounded-md px-2 py-1 text-lg text-muted-foreground transition-[color,scale] duration-150 ease-out-strong select-text hover:text-foreground motion-safe:active:scale-[0.97]"
            >
              {profile.email}
              <span aria-hidden className="relative size-4">
                <CopyIcon data-hidden={copied} className={swap} />
                <CheckIcon data-hidden={!copied} className={swap} />
              </span>
            </button>
          </div>
          <output className="sr-only">
            {copied && "Email copied"}
            {status === "selected" && "Copy blocked. Email selected for manual copying."}
          </output>
          <a
            href={`mailto:${profile.email}`}
            onPointerEnter={() => setOpen(true)}
            onPointerLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            className={buttonVariants({ size: "lg", className: "contact-link mt-5" })}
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
