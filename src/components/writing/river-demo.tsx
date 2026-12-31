import { PauseIcon, PlayIcon, StepForwardIcon } from "lucide-react";
import { useState } from "react";

import { useCanvas, type Frame } from "@/components/canvas";
import { clockTime } from "@/components/nile/clock";
import { drawScene, horizon, rippleDuration, type Ripple } from "@/components/nile/scene";
import { Button } from "@/components/ui/button";

import { WindowGuide, height, hour, litWindow, onlyStreak, still, width } from "./river-example";

const closeUp = { left: litWindow.x - 35, top: litWindow.y - 11, width: 76, height: 48 };
const panorama = { left: 0, top: 0, width, height };
const river = { left: 0, top: 86, width, height: height - 86 };
const views = { sample: closeUp, drift: river, boat: panorama };

type Example = "sample" | "drift" | "boat";

type Settings = {
  example: Example;
  time: number;
  paused: boolean;
  step: number;
};

const isMoving = ({ example, paused }: Settings) => example !== "sample" && !paused;

function paintRiver(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const image = context.createImageData(width, height);
  const ripples: Ripple[] = [];
  let previous: Settings | undefined;
  let seconds = still;
  let last = -Infinity;

  return {
    moving: isMoving,
    onPointer(event: PointerEvent) {
      if (previous?.example !== "boat" || previous.paused) return;
      const x = Math.floor((event.offsetX * canvas.width) / canvas.clientWidth);
      const y = Math.floor((event.offsetY * canvas.height) / canvas.clientHeight);
      const latest = ripples.at(-1);

      if (y < horizon || (latest && seconds - latest.start < 0.1)) return;
      ripples.push({ x, y, start: seconds });
    },
    frame({ props, elapsed, now }: Frame<Settings>) {
      const { example, time, step } = props;
      const { left, top } = views[example];
      const moving = isMoving(props);

      if (moving && Number.isFinite(elapsed)) seconds += elapsed / 1000;

      if (previous) seconds += (step - previous.step) * 0.25;

      if (previous === props && (!moving || now - last < (ripples.length ? 32 : 65))) return;
      previous = props;
      last = now;

      while (ripples.length && seconds - ripples[0].start >= rippleDuration) ripples.shift();

      const streak = drawScene(image.data, time, seconds, width, 0, ripples, {
        stopAfter: example === "boat" ? undefined : "river",
        onlyStreak: example === "sample" ? onlyStreak : undefined,
      });

      const style = canvas.closest("figure")?.style;

      if (style && streak) {
        const color = (x: number, y: number) => {
          const index = (width * y + x) * 4;

          return "rgb(" + image.data.slice(index, index + 3).join(" ") + ")";
        };

        style.setProperty("--column", String(streak.x - left));
        style.setProperty("--length", String(streak.length));
        style.setProperty("--window", color(streak.x, litWindow.y));
        style.setProperty("--water", color(streak.x - 1, onlyStreak.y));
        style.setProperty("--line", color(streak.x, onlyStreak.y));
      }

      context.putImageData(image, -left, -top);
    },
  };
}

function Playback({
  subject,
  paused,
  toggle,
  advance,
}: {
  subject: string;
  paused: boolean;
  toggle: () => void;
  advance: () => void;
}) {
  return (
    <>
      <Button
        variant="secondary"
        size="icon-lg"
        className="size-11 cursor-pointer rounded-full motion-reduce:hidden"
        aria-label={`${paused ? "Play" : "Pause"} ${subject}`}
        onClick={toggle}
      >
        <span className="grid place-items-center *:col-start-1 *:row-start-1 *:transition-[opacity,filter,scale] *:duration-300 *:ease-[cubic-bezier(0.2,0,0,1)] *:data-[hidden=true]:scale-25 *:data-[hidden=true]:opacity-0 *:data-[hidden=true]:blur-xs">
          <PlayIcon data-hidden={!paused} className="ml-0.5 fill-current" />
          <PauseIcon data-hidden={paused} className="fill-current" />
        </span>
      </Button>
      <Button
        variant="secondary"
        size="icon-lg"
        className="size-11 cursor-pointer rounded-full motion-safe:hidden"
        aria-label={`Advance ${subject} by a quarter second`}
        onClick={advance}
      >
        <StepForwardIcon />
      </Button>
    </>
  );
}

function StreakGuide() {
  const source = ((litWindow.y - closeUp.top + 0.5) * 100) / closeUp.height + "%";
  const target = ((onlyStreak.y - closeUp.top + 0.5) * 100) / closeUp.height + "%";
  const unit = 100 / closeUp.width + "%";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 text-xs text-white sm:text-sm">
      <div className="absolute left-[4%] right-[57%] flex -translate-y-1/2 items-center" style={{ top: source }}>
        <span className="rounded-md bg-[#161228]/95 px-2 py-1">1 yellow pixel</span>
        <span className="flex-1 border-t border-dashed border-white" />
      </div>

      <div
        className="absolute"
        style={{ width: unit, left: `calc(var(--column) * ${unit})`, top: source, bottom: `calc(100% - ${target})` }}
      >
        <div className="absolute top-0 left-1/2 aspect-square w-full -translate-1/2 border border-white shadow-[0_0_0_1px_#161228]" />
        <div className="absolute inset-y-[9%] left-1/2 border-l border-dashed border-white drop-shadow-[0_1px_1px_#161228]">
          <div className="absolute bottom-0 left-[-0.5px] size-2 -translate-x-1/2 rotate-45 border-r border-b border-white" />
        </div>
        <div
          className="absolute top-full -translate-y-1/2 outline-1 outline-offset-2 outline-white"
          style={{
            width: "calc(var(--length) * 100%)",
            aspectRatio: "var(--length)",
            backgroundImage: "linear-gradient(to right, #16122866 1px, transparent 1px)",
            backgroundSize: "calc(100% / var(--length)) 100%",
          }}
        />
      </div>

      <div className="absolute right-[4%] left-[61%] flex -translate-y-1/2 items-center" style={{ top: target }}>
        <span className="flex-1 border-t border-dashed border-white" />
        <span className="rounded-md bg-[#161228]/95 px-2 py-1 whitespace-nowrap">6 pixels</span>
      </div>
    </div>
  );
}

export function RiverDemo({ example }: { example: Example }) {
  const [paused, setPaused] = useState(true);
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(example === "boat" ? 18 : hour);

  const ref = useCanvas(paintRiver, { example, paused, step, time });
  const view = views[example];
  const label = clockTime(time);

  const caption =
    example === "sample"
      ? "The yellow from the window mixes with the purple of the water to make a six-pixel line."
      : example === "boat"
        ? "At sunset you can see the short lines just below the boat. They move with the hull."
        : "Watch the little box in the water. The streak flickers while the window above it stays lit.";

  return (
    <figure className="my-7 text-sm font-medium text-foreground">
      <div className="relative overflow-clip rounded-xl bg-muted image-outline">
        <canvas
          ref={ref}
          width={view.width}
          height={view.height}
          aria-label={
            example === "sample"
              ? "A square on a building is connected by an arrow to a line on the river below"
              : example === "boat"
                ? "A sailboat on the Nile between two palm-lined banks"
                : "The lights of Cairo reflected in the Nile"
          }
          className="w-full [image-rendering:pixelated]"
        />
        {example === "sample" && <StreakGuide />}
        {example === "drift" && <WindowGuide top={river.top} reflected />}
      </div>
      {example !== "sample" && (
        <div className="mt-2 flex min-h-11 flex-wrap items-center gap-3">
          <Playback
            subject={example === "boat" ? "the sailboat" : "the city lights"}
            paused={paused}
            toggle={() => setPaused(!paused)}
            advance={() => setStep(step + 1)}
          />
          {example === "drift" ? (
            <span className="flex-1 font-normal leading-relaxed text-muted-foreground">{caption}</span>
          ) : (
            <>
              <input
                className="time-dial"
                type="range"
                min="4"
                max="22"
                step=".25"
                aria-label="Time of day"
                aria-valuetext={label}
                value={time}
                onChange={(e) => setTime(e.currentTarget.valueAsNumber)}
              />
              <span className="w-20 text-right whitespace-nowrap tabular-nums">{label}</span>
            </>
          )}
        </div>
      )}
      {example !== "drift" && (
        <figcaption className="mt-3 leading-relaxed font-normal text-pretty text-muted-foreground">
          {example === "sample" ? (
            <>
              <span className="sr-only">{caption}</span>
              <span
                aria-hidden
                className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs sm:gap-7 sm:text-sm"
              >
                <span className="grid justify-items-center gap-1">
                  <i className="size-6 rounded-sm bg-(--window) image-outline" />
                  Window
                </span>
                <span className="mb-6">+</span>
                <span className="grid justify-items-center gap-1">
                  <i className="size-6 rounded-sm bg-(--water) image-outline" />
                  Water
                </span>
                <span className="mb-6">=</span>
                <span className="grid justify-items-center gap-1">
                  <span className="flex h-6 items-center gap-px">
                    {Array.from({ length: 6 }, (_, i) => (
                      <i key={i} className="size-3 bg-(--line) image-outline sm:size-4" />
                    ))}
                  </span>
                  Reflection
                </span>
              </span>
            </>
          ) : (
            caption
          )}
        </figcaption>
      )}
    </figure>
  );
}

const cropLeft = litWindow.x - 5;

function paintComparison(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const image = context.createImageData(width, height);
  let previous: number | undefined;

  return {
    moving: () => false,
    frame({ props: seconds }: Frame<number>) {
      if (previous === seconds) return;
      previous = seconds;
      const streak = drawScene(image.data, hour, seconds, width, 0, [], { stopAfter: "river", onlyStreak });

      if (!streak) return;

      canvas.parentElement?.style.setProperty("--start", String(streak.x - cropLeft));
      context.putImageData(image, -cropLeft, 2 - litWindow.y);
      context.putImageData(image, -cropLeft, 7 - onlyStreak.y, cropLeft, onlyStreak.y - 2, canvas.width, 6);
    },
  };
}

function PixelFrame({ wall }: { wall: boolean }) {
  const ref = useCanvas(paintComparison, still + (wall ? 0.25 : 0));

  return (
    <figure className="min-w-0">
      <div className="relative overflow-clip rounded-xl bg-muted image-outline">
        <canvas
          ref={ref}
          width={14}
          height={11}
          className="w-full [image-rendering:pixelated]"
          aria-label={
            wall
              ? "The pixel just left of the window gives the line its dark purple color."
              : "The yellow window casts a bright line six pixels long."
          }
        />
        <svg
          aria-hidden
          viewBox="0 0 140 110"
          className="pointer-events-none absolute inset-0 w-full"
          fill="none"
          stroke="white"
        >
          <path
            d="M10 0v110M20 0v110M30 0v110M40 0v110M50 0v110M60 0v110M70 0v110M80 0v110M90 0v110M100 0v110M110 0v110M120 0v110M130 0v110M0 10h140M0 20h140M0 30h140M0 40h140M0 50h140M0 60h140M0 70h140M0 80h140M0 90h140M0 100h140"
            opacity=".14"
            strokeWidth=".6"
          />
          <g style={{ transform: "translateX(calc(var(--start) * 10px))" }} strokeWidth="1.1">
            <rect y="20" width="10" height="10" />
            <path d="M5 13V46M2 43L5 46L8 43" transform="translate(0 20)" />
            <rect y="70" width="60" height="10" />
          </g>
        </svg>
      </div>
      <figcaption className="mt-2 text-center text-sm font-medium text-foreground">
        {wall ? "One pixel left" : "On the window"}
      </figcaption>
    </figure>
  );
}

export function FlickerFrames() {
  return (
    <div className="my-7 grid grid-cols-2 gap-3 sm:gap-5">
      <PixelFrame wall={false} />
      <PixelFrame wall />
    </div>
  );
}
