import { ScriptOnce } from "@tanstack/react-router";
import { ChevronDownIcon } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { ease, useCanvas, type Frame } from "@/components/canvas";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { profile } from "@/content/profile";

import { drawScene, height, horizon, isNight, rippleDuration, skyColor, width, type Ripple } from "./scene";

const clockOptions = {
  timeZone: profile.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
} as const;

const clock = new Intl.DateTimeFormat("en-GB", clockOptions);

function readHour(clock: Intl.DateTimeFormat) {
  const [hour, minute] = clock.format().split(":").map(Number);

  return hour + minute / 60;
}

const localHour = () => readHour(clock);

function subscribeToMinute(update: () => void) {
  let timer: ReturnType<typeof setTimeout>;

  function schedule() {
    timer = setTimeout(
      () => {
        update();
        schedule();
      },
      60_000 - (Date.now() % 60_000),
    );
  }

  schedule();

  return () => clearTimeout(timer);
}

function clockTime(hour: number) {
  const hours = Math.floor(hour) % 24;
  const minutes = Math.round((hour % 1) * 60);

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
}

// Runs as source text in the prerendered page, so readHour and isNight can't reference anything outside themselves.
const setNightBeforeHydration = `{
  const hour = (${readHour})(new Intl.DateTimeFormat("en-GB", ${JSON.stringify(clockOptions)}));
  document.currentScript.previousElementSibling.toggleAttribute("data-night", (${isNight})(hour));
}`;

const turn = (from: number, to: number) => ((to - from + 36) % 24) - 12;

function paintNile(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  let image: ImageData | undefined;
  let hour = localHour();
  let sky = 0;
  let drawn = -Infinity;
  const ripples: Ripple[] = [];

  return {
    resize() {
      if (!canvas.clientWidth || !canvas.clientHeight) return;

      const spill = parseFloat(getComputedStyle(canvas).getPropertyValue("--hero-spill"));
      const visibleHeight = canvas.clientHeight - spill;
      const compact = canvas.clientWidth < 900 || visibleHeight < 680;
      const scale = Math.min(canvas.clientWidth / 208, visibleHeight / (compact ? 320 : 234));

      canvas.width = Math.round(canvas.clientWidth / scale);
      canvas.height = Math.round(canvas.clientHeight / scale);
      sky = Math.round((visibleHeight / scale) * (compact ? 0.77 : 0.7)) - horizon;
      ripples.length = 0;
      image = context.createImageData(canvas.width, canvas.height);
      drawn = -Infinity;
    },
    pause() {
      document.body.style.backgroundColor = "";
      drawn = -Infinity;
    },
    onPointer(event: PointerEvent) {
      if (!image) return;
      const x = Math.floor((event.offsetX * image.width) / canvas.clientWidth);
      const y = Math.floor((event.offsetY * image.height) / canvas.clientHeight) - sky;

      if (y < horizon) return;
      const start = performance.now() / 1000;
      const last = ripples.at(-1);

      if (event.type === "pointermove" && last && (start - last.start < 0.12 || Math.hypot(x - last.x, y - last.y) < 6))
        return;
      ripples.push({ x, y, start });
    },
    frame({ now, elapsed, props }: Frame<number | null>) {
      if (!image) return;
      const gap = turn(hour, props ?? localHour());

      if (Math.abs(gap) <= 0.01 && now - drawn < (ripples.length ? 32 : 80)) return;
      const seconds = now / 1000;

      while (ripples.length && seconds - ripples[0].start >= rippleDuration) ripples.shift();
      hour = (hour + gap * ease(elapsed, 180) + 24) % 24;
      drawn = now;
      drawScene(image.data, hour, seconds, image.width, sky, ripples);
      canvas.toggleAttribute("data-night", isNight(hour));
      // Safari 26 paints its status bar with the body's background and ignores theme-color.
      document.body.style.backgroundColor = skyColor(hour);
      context.putImageData(image, 0, 0);
    },
  };
}

export function NileScene() {
  const live = useSyncExternalStore(subscribeToMinute, localHour, () => null);
  const [preview, setPreview] = useState<number | null>(null);
  const hour = preview ?? live;
  const ref = useCanvas(paintNile, hour);
  const label = clockTime(hour ?? 12);
  const [hours, minutes] = label.split(":");
  const timeLabel = `Time of day in ${profile.location.place}`;

  return (
    <>
      <canvas
        ref={ref}
        width={width}
        height={height}
        aria-hidden
        suppressHydrationWarning
        className="absolute inset-0 -z-10 size-full [image-rendering:pixelated]"
      />
      <ScriptOnce>{setNightBeforeHydration}</ScriptOnce>
      <Popover>
        <PopoverTrigger
          disabled={hour === null}
          className="flex h-11 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap tabular-nums underline-offset-4 disabled:invisible hover:underline sm:gap-2"
        >
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="currentColor"
            className="size-4 [shape-rendering:crispEdges] sm:size-5"
          >
            {hour !== null && (hour < 6 || hour >= 18) ? (
              <path d="M6 0H8V2H6V7H8V9H10V10H14V8H16V11H15V13H13V15H11V16H5V15H3V13H1V11H0V5H1V3H3V1H6Z" />
            ) : (
              <path d="M7 0H9V2H7ZM7 14H9V16H7ZM0 7H2V9H0ZM14 7H16V9H14ZM2 2H4V4H2ZM12 2H14V4H12ZM2 12H4V14H2ZM12 12H14V14H12ZM6 4H10V5H11V6H12V10H11V11H10V12H6V11H5V10H4V6H5V5H6Z" />
            )}
          </svg>
          <span>
            {hours}
            <span className="normal-nums">:</span>
            {minutes}
            <span className="max-[24rem]:sr-only"> in {profile.location.place}</span>
          </span>
          <ChevronDownIcon aria-hidden className="size-4" />
        </PopoverTrigger>
        <PopoverContent align="start" aria-label={timeLabel} className="flex-row items-center rounded-full py-1 pl-4">
          <input
            type="range"
            min={0}
            max={24}
            step={0.25}
            value={Math.round((hour ?? 12) * 4) / 4}
            aria-label={timeLabel}
            aria-valuetext={label}
            onChange={(event) => setPreview(event.currentTarget.valueAsNumber)}
            className="time-dial h-11 min-w-0 flex-1 cursor-ew-resize touch-pan-y appearance-none px-1.5 focus-visible:-outline-offset-4"
          />
          <Button
            size="sm"
            aria-disabled={preview === null}
            onClick={() => setPreview(null)}
            className="h-9 cursor-pointer rounded-full px-3 aria-disabled:cursor-default aria-disabled:bg-muted aria-disabled:text-muted-foreground"
          >
            Live
          </Button>
        </PopoverContent>
      </Popover>
    </>
  );
}
