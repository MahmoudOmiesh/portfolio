import { ease, useCanvas, type Frame } from "@/components/canvas";
import { profile } from "@/content/profile";

import { drawScene, height, width } from "./scene";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: profile.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function localHour() {
  const [hour, minute] = format.format(Date.now()).split(":").map(Number);

  return hour + minute / 60;
}

const turn = (from: number, to: number) => ((to - from + 36) % 24) - 12;

function paintNile(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  let image: ImageData | undefined;
  let hour = localHour();
  let drawn = -Infinity;

  return {
    resize() {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      const ratio = canvas.clientWidth / canvas.clientHeight;
      canvas.height = ratio < 1.6 ? Math.max(280, Math.round(244 / ratio)) : height;
      canvas.width = Math.round(canvas.height * ratio);
      image = context.createImageData(canvas.width, canvas.height);
      drawn = -Infinity;
    },
    frame({ now, elapsed, pointer }: Frame<undefined>) {
      if (!image) return;
      const scrub = pointer && pointer.y > canvas.clientHeight * 0.65;
      const target = scrub ? 4 + (16 * pointer.x) / canvas.clientWidth : localHour();
      const gap = turn(hour, target);

      if (Math.abs(gap) <= 0.01 && now - drawn < 80) return;
      hour = (hour + gap * ease(elapsed, 180) + 24) % 24;
      drawn = now;
      const night = drawScene(image.data, hour, now / 1000, image.width, image.height - height);
      canvas.toggleAttribute("data-night", night);
      context.putImageData(image, 0, 0);
    },
  };
}

export function NileScene() {
  const ref = useCanvas(paintNile, undefined);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      aria-hidden
      className="absolute inset-0 size-full [image-rendering:pixelated]"
    />
  );
}
