import { cn } from "cn";
import { Maximize2Icon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { MDXComponents } from "mdx/types";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

function Screens({
  src,
  alt,
  width,
  height,
  caption,
  narrow,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  narrow?: boolean;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState<string>();
  const image = useRef<HTMLImageElement>(null);
  const [zoomed, setZoomed] = useState<number>();

  function zoom(x: number, y: number) {
    const fitted = image.current?.getBoundingClientRect().width ?? 0;

    flushSync(() =>
      setZoomed(zoomed ? undefined : Math.min(width, Math.max(width / window.devicePixelRatio, fitted * 2))),
    );

    const view = scroller.current;

    if (zoomed || !view) return;
    view.scrollTo(x * view.scrollWidth - view.clientWidth / 2, y * view.scrollHeight - view.clientHeight / 2);
  }

  return (
    <figure className="my-10">
      <Dialog
        onOpenChange={(open) => {
          if (!open || !trigger.current) return;
          const box = trigger.current.getBoundingClientRect();
          setOrigin(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
          setZoomed(undefined);
        }}
      >
        <div
          className={cn(
            "group relative transition-transform duration-150 ease-out-strong motion-safe:has-active:scale-[0.985]",
            narrow && "mx-auto max-w-64",
          )}
        >
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            className="image-outline block h-auto w-full rounded-lg"
          />
          <DialogTrigger
            ref={trigger}
            aria-label={`Enlarge: ${caption}`}
            className="absolute inset-0 cursor-zoom-in rounded-lg"
          >
            <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-has-focus-visible:opacity-100 pointer-coarse:opacity-100">
              <Maximize2Icon aria-hidden className="size-4" />
            </span>
          </DialogTrigger>
        </div>
        <DialogContent
          style={{ transformOrigin: origin }}
          className="pointer-events-none inset-y-0 right-[env(safe-area-inset-right)] left-[env(safe-area-inset-left)] flex w-auto max-w-none translate-none flex-col justify-center gap-3 rounded-none bg-transparent p-4 pt-12 text-white ring-0 *:pointer-events-auto sm:max-w-none sm:p-8 sm:pt-12 motion-safe:sm:data-starting-style:scale-60 motion-safe:sm:data-ending-style:scale-60"
        >
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <div
            ref={scroller}
            className={cn("flex min-h-0 rounded-lg", zoomed ? "overflow-auto overscroll-contain" : "overflow-hidden")}
          >
            <img
              src={src}
              alt=""
              role="presentation"
              ref={image}
              style={{ width: zoomed }}
              width={width}
              height={height}
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                zoom((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
              }}
              className={cn(
                "image-outline m-auto block rounded-lg",
                zoomed ? "max-w-none cursor-zoom-out" : "size-auto max-h-full max-w-full cursor-zoom-in object-contain",
              )}
            />
          </div>
          <DialogDescription className="mx-auto max-w-prose text-center text-sm text-white/70">
            {caption}
          </DialogDescription>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            onClick={() => zoom(0.5, 0.5)}
            className="absolute top-2 right-11 pointer-coarse:top-1 pointer-coarse:right-13 pointer-coarse:size-11"
          >
            {zoomed ? <ZoomOutIcon /> : <ZoomInIcon />}
          </Button>
        </DialogContent>
      </Dialog>
      <figcaption className={cn("mt-3 text-sm text-muted-foreground", narrow && "text-center")}>{caption}</figcaption>
    </figure>
  );
}

export const prose: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2
      tabIndex={-1}
      className="mt-16 mb-2 text-3xl font-extrabold tracking-tighter text-balance text-foreground outline-none"
      {...props}
    >
      {children}
    </h2>
  ),
  p: (props) => <p className="mt-5 text-pretty first:mt-0" {...props} />,
  ul: (props) => <ul className="mt-5 list-disc space-y-2.5 pl-5 marker:text-brand" {...props} />,
  ol: (props) => <ol className="mt-5 list-decimal space-y-2.5 pl-5 marker:text-brand marker:normal-nums" {...props} />,
  li: ({ className, ...props }) => <li className={cn("pl-1 [&>ol]:mt-2.5", className)} {...props} />,
  strong: (props) => <strong className="font-bold text-foreground" {...props} />,
  code: (props) => (
    <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-base text-foreground" {...props} />
  ),
  a: ({ href = "", children, ...props }) => (
    <a
      href={href}
      {...(!href.startsWith("/") && { target: "_blank", rel: "noreferrer noopener" })}
      className="link text-foreground"
      {...props}
    >
      {children}
    </a>
  ),
  Screens,
};
