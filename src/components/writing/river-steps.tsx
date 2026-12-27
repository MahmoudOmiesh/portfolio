import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useState } from "react";

import { useCanvas, type Frame } from "@/components/canvas";
import { drawScene, horizon, pyramidTop, reflectionRow } from "@/components/nile/scene";
import { Button } from "@/components/ui/button";

import { WindowGuide, height, hour, onlyStreak, rows, still, width } from "./river-example";

const top = 49;
const atRow = (y: number) => ((y - top + 0.5) * 100) / (height - top) + "%";

const districts = 12;

const layers = [
  { name: "Sky", steps: 1, stopAfter: "sky", detail: "I paint the sky and water in bands of color." },
  {
    name: "Pyramids",
    steps: horizon - pyramidTop,
    stopAfter: "pyramids",
    detail: "Each pyramid starts at the tip and grows a row at a time.",
  },
  { name: "City", steps: 40, stopAfter: "buildings", detail: "Two rows of buildings cover the bases of the pyramids." },
  {
    name: "Lights",
    steps: districts,
    stopAfter: "city",
    detail: "Each light is one yellow pixel. I’ll use the one in the square.",
  },
] as const;

const last = layers.length - 1;
const beat = 1650;
const reveal = 740;
const end = last * beat + reveal;

type Sequence = {
  playing: boolean;
  seek: { time: number };
  show: (index: number) => void;
  finish: () => void;
};

function paintLayers(_canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const pictures = layers.map(({ stopAfter }) => {
    const image = context.createImageData(width, height);
    drawScene(image.data, hour, still, width, 0, [], { stopAfter });

    return image;
  });

  let time = 0;
  let previous: Sequence["seek"] | undefined;
  let stage = -1;
  let progress = -1;

  return {
    frame({ props, elapsed }: Frame<Sequence>) {
      if (props.seek !== previous) {
        previous = props.seek;
        time = props.seek.time;
      }

      if (props.playing && time < end) {
        time = Math.min(end, time + elapsed);

        if (time === end) props.finish();
      }

      const index = Math.floor(time / beat);
      const fraction = index === 0 ? 1 : Math.min(1, (time % beat) / reveal);
      const steps = layers[index].steps;
      const next = Math.ceil(fraction * steps);

      if (index === stage && next === progress) return;

      if (index !== stage) props.show(index);
      stage = index;
      progress = next;

      if (fraction === 1) {
        context.putImageData(pictures[index], 0, -top);

        return;
      }

      context.putImageData(pictures[index - 1], 0, -top);

      if (layers[index].stopAfter === "pyramids") {
        context.putImageData(pictures[index], 0, -top, 0, pyramidTop, width, next);
      } else if (layers[index].stopAfter === "buildings") {
        context.putImageData(pictures[index], 0, -top, 0, horizon - next, width, next);
      } else {
        context.putImageData(pictures[index], 0, -top, 0, 0, Math.ceil((next * width) / districts), height);
      }
    },
  };
}

export function SceneLayers() {
  const [stage, show] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const [seek, setSeek] = useState({ time: 0 });

  const ref = useCanvas(
    paintLayers,
    {
      playing,
      seek,
      show,
      finish() {
        setPlaying(false);
        setFinished(true);
      },
    },
    0.55,
  );

  function jump(index: number) {
    setPlaying(false);
    setFinished(index === last);
    show(index);
    setSeek({ time: index * beat + reveal });
  }

  function toggle() {
    if (finished) {
      setSeek({ time: 0 });
      setFinished(false);
    }

    setPlaying(!playing);
  }

  return (
    <figure data-drawing="layers" className="my-7">
      <div className="relative overflow-clip rounded-xl bg-muted image-outline">
        <canvas
          ref={ref}
          width={width}
          height={height - top}
          aria-label={layers[stage].detail}
          className="block w-full [image-rendering:pixelated]"
        />
        {stage === last && <WindowGuide top={top} label="One window" />}
      </div>
      <div className="mt-3 flex items-center gap-2 sm:gap-3">
        <Button
          variant="secondary"
          size="icon-lg"
          className="size-11 cursor-pointer rounded-full motion-reduce:hidden"
          aria-label={finished ? "Replay skyline" : playing ? "Pause skyline" : "Play skyline"}
          onClick={toggle}
        >
          {finished ? (
            <RotateCcwIcon aria-hidden />
          ) : playing ? (
            <PauseIcon aria-hidden className="fill-current" />
          ) : (
            <PlayIcon aria-hidden className="ml-0.5 fill-current" />
          )}
        </Button>
        <div className="grid flex-1 grid-cols-4 gap-1 sm:gap-2">
          {layers.map((layer, index) => (
            <Button
              key={layer.name}
              variant="ghost"
              aria-pressed={stage === index}
              onClick={() => jump(index)}
              className="relative h-11 cursor-pointer px-0 pt-1 text-xs text-muted-foreground aria-pressed:font-bold aria-pressed:text-foreground sm:text-sm"
            >
              <span className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-border group-aria-pressed/button:bg-brand" />
              {layer.name}
            </Button>
          ))}
        </div>
      </div>
      <figcaption className="mt-2 min-h-[3.25em] text-sm leading-relaxed text-pretty text-muted-foreground">
        {layers[stage].detail}
      </figcaption>
    </figure>
  );
}

function paintRows(_canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const image = context.createImageData(width, height);
  let previous = 0;

  return {
    frame({ props: count }: Frame<number>) {
      if (count === previous) return;
      previous = count;
      drawScene(image.data, hour, still, width, 0, [], { stopAfter: "river", reflectionRows: count });
      context.putImageData(image, 0, -top);
    },
  };
}

export function PaintRows() {
  const [count, setCount] = useState(onlyStreak.y - horizon + 1);
  const ref = useCanvas(paintRows, count);
  const source = reflectionRow((count - 1) / rows);
  const distance = horizon - 1 - source;
  const target = horizon + count - 1;

  return (
    <figure data-drawing="rows" className="my-7">
      <div className="relative overflow-clip rounded-xl bg-muted image-outline">
        <canvas
          ref={ref}
          width={width}
          height={height - top}
          aria-label={`Row ${count} of the river gets its colors ${distance} pixels above the bank.`}
          className="block w-full [image-rendering:pixelated]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/70"
          style={{ top: atRow(horizon - 0.5) }}
        />
        {[
          { row: source - 1, label: "Pick colors ↑", side: "bottom-0" },
          { row: target + 0.5, label: "Paint row ↓", side: count < rows - 30 ? "top-0" : "bottom-0" },
        ].map(({ row, label, side }) => (
          <div
            key={label}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 h-px bg-[linear-gradient(to_right,white_74%,transparent_74%_84%,white_84%)] shadow-[0_1px_2px_#161d38]"
            style={{ top: atRow(row), transform: row > target ? "translateY(-1px)" : undefined }}
          >
            <span
              className={`absolute rounded-md bg-[#161228]/90 px-2 py-1 text-[0.6875rem] leading-tight font-medium text-white sm:text-xs left-2 ${side}`}
            >
              {label}
            </span>
          </div>
        ))}
        <WindowGuide top={top} reflected={target >= onlyStreak.y} />
      </div>
      <label className="mt-2 flex items-center gap-3 text-sm font-medium text-foreground">
        Rows painted
        <input
          type="range"
          min="1"
          max={rows}
          value={count}
          onChange={(e) => setCount(e.currentTarget.valueAsNumber)}
          className="time-dial h-11 min-w-0 flex-1 cursor-ew-resize touch-pan-y appearance-none"
        />
        <span className="w-14 text-right tabular-nums">
          {count} / {rows}
        </span>
      </label>
      <figcaption className="min-h-[3.25em] text-sm leading-relaxed text-pretty text-muted-foreground">
        {target === onlyStreak.y
          ? `Row ${count} lines up with our window. The box below it marks the reflection.`
          : distance === 0
            ? "The first row of water picks up the color of the bank."
            : `Row ${count} gets its colors from ${distance} ${distance === 1 ? "pixel" : "pixels"} above the bank.`}
      </figcaption>
    </figure>
  );
}
