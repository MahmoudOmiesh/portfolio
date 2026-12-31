import { cn } from "cn";
import { CheckIcon, DiamondIcon, TypeIcon } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import { PlayButton, StepButtons } from "@/components/figure-controls";

import { BookingButton, BookingPage, newPrice, oldPrice, Trip } from "./felucca";
import { stepAt, usePlayback } from "./playback";

const duration = 12500;

const steps = [
  {
    name: "Page",
    start: 0,
    seek: 0,
    detail: "figdriver captured the page in the browser and spotted the three trip cards.",
  },
  {
    name: "Cards",
    start: 2500,
    seek: 4100,
    detail:
      "The agent made three versions of one Trip component. I changed their shared button from yellow to coral in Figma.",
  },
  {
    name: "Edit",
    start: 6400,
    seek: 7200,
    detail: `The agent used figdriver to raise the sunset price from ${oldPrice} to ${newPrice}. The other fares stayed the same.`,
  },
  {
    name: "Check",
    start: 9300,
    seek: duration,
    detail: "Two layers changed. The Trip card stores the price as a property and a text layer displays it.",
  },
] as const;

const views = [
  { name: "Full page", transform: "none", detail: "Even the boats and palm trees are editable vector layers." },
  {
    name: "Sunset card",
    transform: "translate(-109%, -159%) scale(2.98)",
    detail: "Each trip has its own departure time and price.",
  },
  {
    name: "Properties",
    transform: "translate(-300%, -39%) scale(4)",
    detail: `The Design panel shows the Sunset card’s original ${oldPrice} price.`,
  },
];

function navigateSteps(event: KeyboardEvent<HTMLElement>, current: number) {
  if (event.altKey || event.metaKey || event.ctrlKey) return;

  const buttons = event.currentTarget.closest("figure")?.querySelectorAll<HTMLButtonElement>("button[aria-pressed]");

  if (!buttons) return;
  const last = buttons.length - 1;

  const next = {
    Home: 0,
    End: last,
    ArrowLeft: Math.max(0, current - 1),
    ArrowRight: Math.min(last, current + 1),
  }[event.key];

  if (next === undefined) return;

  event.preventDefault();
  buttons[next].focus({ preventScroll: true });
  buttons[next].click();
}

function Caption({
  items,
  current,
  playing = false,
}: {
  items: readonly { detail: string }[];
  current: number;
  playing?: boolean;
}) {
  return (
    <figcaption
      aria-live={playing ? "off" : "polite"}
      aria-atomic="true"
      className="mt-2 grid text-sm leading-relaxed text-pretty text-muted-foreground"
    >
      {items.map(({ detail }, index) => (
        <span key={detail} className={cn("col-start-1 row-start-1", current !== index && "invisible")}>
          {detail}
        </span>
      ))}
    </figcaption>
  );
}

function Components({ coral }: { coral: boolean }) {
  return (
    <div data-note="Cards" className="felucca-note absolute inset-0 text-(--component)">
      <div className="absolute inset-x-0 top-0 flex h-[13cqw] items-center justify-center gap-[1.6cqw]">
        <span className="h-px w-[32%] bg-current/40" />
        <DiamondIcon className="size-[3.5cqw]" /> Trip
        <span className="h-px w-[32%] bg-current/40" />
      </div>
      <svg viewBox="0 0 1000 860" className="absolute inset-0 w-full fill-none stroke-current">
        <path
          vectorEffect="non-scaling-stroke"
          strokeWidth="1.5"
          d="M190 467v82q0 21 21 21h578q21 0 21-21v-82M500 467v210"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-[8cqw] flex items-center justify-center gap-[1.5cqw]">
        <DiamondIcon className="size-[3.5cqw]" /> Button <BookingButton coral={coral} />
      </div>
    </div>
  );
}

function CheckedLayers() {
  return (
    <div data-note="Check" className="felucca-note absolute inset-0 text-(--component)">
      <svg viewBox="0 0 1000 860" className="absolute inset-0 w-full fill-none stroke-current">
        <path
          vectorEffect="non-scaling-stroke"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          d="M538 230H596M149 617V676Q149 690 163 690H554Q568 690 568 676V594Q568 580 582 580H596"
        />
      </svg>
      <div className="absolute top-[21cqw] left-[61%] grid grid-cols-[auto_1fr] items-center gap-x-[1.4cqw] gap-y-[.4cqw]">
        <DiamondIcon className="size-[3.5cqw]" /> Trip
        <span className="col-start-2 text-[3cqw] font-medium text-[#2a1846]">Price property</span>
      </div>
      <div className="absolute top-[56cqw] left-[61%] grid grid-cols-[auto_1fr] items-center gap-x-[1.4cqw] gap-y-[.4cqw]">
        <TypeIcon className="size-[3.5cqw]" /> Price
        <span className="col-start-2 text-[3cqw] font-medium text-[#2a1846]">Text layer</span>
      </div>
      <div className="absolute inset-x-0 bottom-[6cqw] flex items-center justify-center gap-[1.6cqw] text-[#2a1846]">
        <CheckIcon className="size-[4cqw]" /> No unexpected changes
      </div>
    </div>
  );
}

export function FigdriverSteps() {
  const { ref, time, seek, playing, finished, toggle } = usePlayback("overview", duration, steps[1].start);
  const current = stepAt(steps, time);
  const step = steps[current].name;
  const coral = time >= steps[1].seek;
  const changed = time >= steps[2].seek;

  return (
    <figure ref={ref} className="@container my-7" data-figdriver="overview" data-playing={playing || undefined}>
      <div
        aria-hidden
        className="felucca relative isolate h-[86cqw] overflow-clip rounded-xl image-outline"
        data-step={step}
      >
        <BookingPage />
        <Components coral={coral} />
        {(["morning", "sunset", "moonlight"] as const).map((time) => (
          <div key={time} data-trip={time} className="absolute top-[17cqw] left-[28%] w-[44%] origin-top">
            <Trip
              time={time}
              coral={coral}
              changed={time === "sunset" && changed}
              selected={step === "Cards" || (time === "sunset" && step === "Check")}
              highlight={time === "sunset" && (step === "Edit" || step === "Check")}
            />
          </div>
        ))}
        <div
          data-note="Edit"
          className="felucca-note absolute inset-x-0 top-0 flex h-[18cqw] items-center justify-center gap-[3cqw]"
        >
          Sunset sail
          <strong className="text-[4.4cqw]">
            {oldPrice} → {newPrice}
          </strong>
        </div>
        <CheckedLayers />
      </div>
      <div className="mt-3 flex items-center gap-2 sm:gap-3">
        <PlayButton
          label="the four steps"
          onKeyDown={(event) => navigateSteps(event, current)}
          playing={playing}
          finished={finished}
          onClick={toggle}
          allowReducedMotion
        />
        <StepButtons
          steps={steps}
          onKeyDown={(event) => navigateSteps(event, current)}
          current={current}
          onSelect={(index) => seek(steps[index].seek)}
        />
      </div>
      <Caption items={steps} current={current} playing={playing} />
    </figure>
  );
}

export function FigmaViews() {
  const [view, setView] = useState(0);

  return (
    <figure className="my-7" data-figdriver="figma">
      <div className="overflow-clip rounded-xl bg-muted image-outline">
        <div
          style={{ transform: views[view].transform }}
          className="figma-zoom relative origin-top-left motion-safe:transition-transform motion-safe:duration-480 motion-safe:ease-[cubic-bezier(.65,0,.2,1)]"
        >
          <img
            src="/figdriver/figma.webp"
            width="2880"
            height="1800"
            loading="lazy"
            alt="Little Felucca in Figma with the Sunset card selected. The Design panel shows its Time, Title, Details and Price."
            className="w-full"
          />
          {view > 0 && (
            <img
              src="/figdriver/figma-zoom.webp"
              width="5760"
              height="3600"
              alt=""
              className="absolute inset-0 size-full"
            />
          )}
        </div>
      </div>
      <div className="mt-3">
        <StepButtons
          steps={views}
          onKeyDown={(event) => navigateSteps(event, view)}
          current={view}
          onSelect={setView}
        />
      </div>
      <Caption items={views} current={view} />
    </figure>
  );
}
