import { cn } from "cn";
import { Maximize2Icon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function Screenshot({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}) {
  const scroller = useRef<HTMLElement>(null);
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
        onOpenChange={(open, { trigger }) => {
          if (!open || !trigger) return;
          const box = trigger.getBoundingClientRect();
          setOrigin(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
          setZoomed(undefined);
        }}
      >
        <div className="group relative transition-transform duration-150 ease-out-strong motion-safe:has-active:scale-[0.985]">
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            className="image-outline w-full rounded-lg"
          />
          <DialogTrigger aria-label={`Enlarge: ${caption}`} className="absolute inset-0 cursor-zoom-in rounded-lg">
            <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-has-focus-visible:opacity-100 pointer-coarse:opacity-100">
              <Maximize2Icon className="size-4" />
            </span>
          </DialogTrigger>
        </div>
        <DialogContent
          style={{ transformOrigin: origin }}
          className="pointer-events-none inset-y-0 right-[env(safe-area-inset-right)] left-[env(safe-area-inset-left)] flex w-auto max-w-none translate-none flex-col justify-center gap-3 rounded-none bg-transparent p-4 pt-12 text-white ring-0 *:pointer-events-auto *:outline-white sm:max-w-none sm:p-8 sm:pt-12 motion-safe:sm:data-starting-style:scale-60 motion-safe:sm:data-ending-style:scale-60"
        >
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <section
            ref={scroller}
            aria-label={zoomed ? alt : undefined}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- arrow keys pan the zoomed image
            tabIndex={zoomed ? 0 : undefined}
            className={cn(
              "flex min-h-0 rounded-lg",
              zoomed ? "overflow-auto overscroll-contain" : "pointer-events-none! overflow-hidden",
            )}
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
                "pointer-events-auto image-outline m-auto rounded-lg",
                zoomed ? "max-w-none cursor-zoom-out" : "size-auto max-h-full cursor-zoom-in object-contain",
              )}
            />
          </section>
          <DialogDescription className="mx-auto max-w-prose text-center text-white/70">{caption}</DialogDescription>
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
      <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}
