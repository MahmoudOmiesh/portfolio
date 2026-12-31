import { DeleteIcon, RotateCcwIcon, Undo2Icon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { observeMotion } from "@/components/observe-motion";
import { Button } from "@/components/ui/button";

import "./backspace.css";

const afterCameraSteps = [
  "The cursor is just after the camera.",
  "The camera is gone. The second bullet is still there.",
  "The empty bullet moves left to line up with Backpack.",
  "The two items become one. The cursor is at the end of Backpack.",
];

const beforeCameraSteps = [
  "The cursor is just before the camera.",
  "The camera moves up. The cursor lands between the k and the camera.",
  "Backspace deletes the k. The camera stays.",
];

function Example({
  label,
  captions,
  children,
}: {
  label: string;
  captions: string[];
  children: (presses: number) => ReactNode;
}) {
  const [presses, setPresses] = useState(0);
  const [animate, setAnimate] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const finished = presses === captions.length - 1;

  useEffect(() => {
    const figure = ref.current;

    if (!figure) return;

    return observeMotion(figure, 0, (visible) => figure.toggleAttribute("data-visible", visible)).disconnect;
  }, []);

  function show(next: number, pointer: boolean) {
    setAnimate(pointer);
    setPresses(next);
  }

  return (
    <figure ref={ref} className="backspace-demo my-7 text-foreground" aria-label={label} data-animate={animate}>
      <div className="overflow-clip rounded-2xl border bg-card">
        <div aria-hidden>{children(presses)}</div>
        <div className="flex flex-wrap items-center gap-1 border-t p-3 @max-[18rem]:px-2 @min-[24rem]:px-4">
          <Button
            size="lg"
            className="h-10 cursor-pointer gap-2 ps-3 pe-3.5 @max-[10rem]:px-2 pointer-coarse:h-11"
            aria-label={`Backspace — ${label}`}
            disabled={finished}
            focusableWhenDisabled
            onClick={(event) => show(presses + 1, event.detail > 0)}
            onKeyDown={(event) => {
              if (event.key !== "Backspace" || event.altKey || event.metaKey || event.ctrlKey) return;
              event.preventDefault();

              if (!event.repeat && !finished) show(presses + 1, false);
            }}
          >
            <DeleteIcon size={16} absoluteStrokeWidth className="@max-[10rem]:hidden" /> Backspace
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-10 cursor-pointer text-muted-foreground @max-[13rem]:size-9 pointer-coarse:size-11"
            aria-label={`Undo — ${label}`}
            title="Undo"
            disabled={!presses}
            focusableWhenDisabled
            onClick={(event) => show(presses - 1, event.detail > 0)}
          >
            <Undo2Icon />
          </Button>
          {captions.length > 2 && (
            <Button
              variant="ghost"
              size="icon-lg"
              className="size-10 cursor-pointer text-muted-foreground @max-[13rem]:size-9 pointer-coarse:size-11"
              aria-label={`Reset — ${label}`}
              title="Reset"
              disabled={!presses}
              focusableWhenDisabled
              onClick={() => show(0, false)}
            >
              <RotateCcwIcon />
            </Button>
          )}
          <span className="ms-auto px-1 text-sm text-muted-foreground tabular-nums">
            {presses} / {captions.length - 1}
          </span>
        </div>
      </div>
      <figcaption aria-live="polite" className="mt-2 grid text-sm leading-relaxed text-pretty text-muted-foreground">
        {captions.map((caption, index) => (
          <span
            key={caption}
            className="col-start-1 row-start-1"
            style={{ visibility: index === presses ? "visible" : "hidden" }}
          >
            {caption}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export function PackingList({ beforeCamera = false }: { beforeCamera?: boolean }) {
  return (
    <Example
      label={beforeCamera ? "before the camera" : "after the camera"}
      captions={beforeCamera ? beforeCameraSteps : afterCameraSteps}
    >
      {(presses) => {
        const joined = presses >= (beforeCamera ? 1 : 3);
        const indented = !joined && presses < 2;
        const camera = beforeCamera || presses === 0;
        const indent = indented || beforeCamera ? "1.5em" : "0px";
        const word = beforeCamera && presses === 2 ? "Backpac" : "Backpack";
        const position = { translate: joined ? "100%" : indent, transform: joined ? "none" : "translateY(100%)" };
        const cursor = !beforeCamera && camera ? { ...position, translate: "2.85em" } : position;

        return (
          <div className="grid @min-[31rem]:grid-cols-2">
            <div className="note grid place-items-center" data-join={beforeCamera ? joined : undefined}>
              <div className="w-[4.15em]">
                <div className="relative w-max font-medium tracking-tight">
                  <span className="bullet" />
                  {word}
                  <span
                    className="motion absolute inset-0"
                    style={{ transform: `translate(${indent}, 100%)`, opacity: joined ? 0 : 1 }}
                  >
                    <span className="bullet" data-hollow={indented} />
                  </span>
                  <span
                    className="motion text-position absolute inset-0"
                    style={{ ...position, opacity: camera ? 1 : 0 }}
                  >
                    <span className="inline-block w-[1.35em] text-center">📷</span>
                  </span>
                  <span
                    className="motion text-position absolute inset-0 flex items-center"
                    data-jump={joined && !beforeCamera}
                    style={cursor}
                  >
                    <span key={presses} className="caret h-[1.1em]" />
                  </span>
                </div>
              </div>
            </div>
            <div className="grid content-center bg-muted/45 px-[min(1rem,5cqw)] py-4 @min-[31rem]:py-6 text-[min(.875rem,8cqw)] @min-[31rem]:border-l @max-[31rem]:border-t">
              <div className="mb-2 flex justify-between px-[min(.75rem,4cqw)] text-[0.93em] font-medium text-muted-foreground">
                <span>Item text</span>
                <span>Indent</span>
              </div>
              <div className="grid gap-1 font-mono">
                <div className="item" data-active={joined}>
                  <span>
                    {word}
                    {joined && camera && "📷"}
                  </span>
                  <span>0</span>
                </div>
                <div
                  className="item motion"
                  data-active={!joined}
                  style={{ opacity: joined ? 0 : 1, transform: joined ? "translateY(-12px) scale(.98)" : "none" }}
                >
                  <span>{camera ? "📷" : '""'}</span>
                  <span>{indented ? 1 : 0}</span>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Example>
  );
}

const comparison = [
  "Both cursors start at position 2, just after the camera.",
  "The old editor stops at 1, leaving half the camera. The new one goes back to 0.",
];

export function Camera() {
  return (
    <Example label="compare emoji deletion" captions={comparison}>
      {(pressed) => (
        <div className="grid divide-y @min-[19rem]:grid-cols-2 @min-[19rem]:divide-x @min-[19rem]:divide-y-0">
          {["Old version", "Inscribe today"].map((title, index) => {
            const position = pressed ? 1 - index : 2;

            return (
              <div key={title} className="grid justify-items-center gap-3 px-2 py-6">
                <div className="text-sm font-semibold">{title}</div>
                <div className="relative grid h-10 place-items-center text-3xl">
                  <span
                    className="motion"
                    style={{ opacity: pressed ? 0 : 1, transform: pressed ? "translateY(-.2em) scale(.94)" : "none" }}
                  >
                    📷
                  </span>
                  <span className="motion absolute" style={{ opacity: pressed && position === 1 ? 1 : 0 }}>
                    �
                  </span>
                </div>
                <div className="relative flex text-[min(.75rem,8cqw)] font-medium">
                  {[0, 1].map((unit) => (
                    <span key={unit} className="unit motion" data-gone={unit >= position}>
                      1 unit
                    </span>
                  ))}
                  <span
                    className="motion absolute inset-y-0 left-0 w-1/2"
                    style={{ transform: `translateX(${position * 100}%)` }}
                  >
                    <span key={pressed} className="caret absolute -inset-y-1 -left-px" />
                  </span>
                </div>
                <div className="flex w-[10em] justify-between font-mono text-[min(.75rem,8cqw)] text-muted-foreground">
                  {[0, 1, 2].map((n) => (
                    <span
                      key={n}
                      className="w-0 flex justify-center data-[cursor=true]:font-bold data-[cursor=true]:text-brand"
                      data-cursor={position === n}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Example>
  );
}
