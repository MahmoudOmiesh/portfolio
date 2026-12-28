import { cn } from "cn";

import { PlayButton } from "@/components/figure-controls";

import { newPrice, oldPrice, Trip } from "./felucca";
import { stepAt, usePlayback } from "./playback";

const duration = 10000;

const command = [
  { start: 0, flag: "npx figdriver edit text", detail: "The agent runs figdriver’s text edit command." },
  {
    start: 1300,
    flag: "--under",
    value: '"Landing Page / Landing Page"',
    detail: "The search stays inside the Landing Page frame.",
  },
  {
    start: 2600,
    flag: "--expect",
    value: `'${oldPrice}'`,
    detail: `If the price is no longer ${oldPrice}, the edit stops here.`,
  },
  { start: 4500, flag: "--value", value: `'${newPrice}'`, detail: `The sunset card now shows ${newPrice}.` },
  {
    start: 6100,
    flag: "--verify --out review",
    detail: "figdriver checks the page and saves images from before and after the edit.",
  },
];

const result = `Price "${oldPrice}" → "${newPrice}"
Checked 655 layers on page 0:1. 2 changed, 0 differ from the expected result.`;

function timestamp(ms: number) {
  return "0:" + String(Math.floor(ms / 1000)).padStart(2, "0");
}

export function PriceEdit() {
  const { ref, time, playing, finished, toggle, pause, seek } = usePlayback("price", duration);
  const done = time >= 8000;
  const index = stepAt(command, time);
  const current = command[index];

  return (
    <figure
      ref={ref}
      className="@container/command my-7 text-sm leading-relaxed text-foreground"
      data-figdriver="price"
      data-playing={playing || undefined}
    >
      <div className="overflow-clip rounded-xl border bg-card">
        <div className="grid @[29rem]/command:grid-cols-[42%_58%]">
          <div aria-hidden className="felucca grid content-center px-[7cqw] py-[4.5cqw] @[29rem]/command:px-[3.5cqw]">
            <Trip
              time="sunset"
              coral
              changed={time >= command[3].start}
              highlight={current.flag === "--expect" || current.flag === "--value"}
            />
          </div>
          <code className="self-center px-4 py-5 text-[clamp(.75rem,2.75cqw,.90625rem)] text-muted-foreground">
            {command.map(({ flag, value }, i) => (
              <span
                key={flag}
                className={cn(
                  "block rounded-sm px-1.5 py-0.5 first:font-semibold first:text-[light-dark(#005d82,#8cd5ff)] not-first:ms-[1.5ch] not-first:ps-[2ch] not-first:-indent-[1.5ch]",
                  i === index && !done && "bg-brand/12 text-foreground",
                )}
              >
                {flag}
                {value && (
                  <>
                    {" "}
                    <span className="text-[light-dark(#126747,#88ddb8)]">{value}</span>
                  </>
                )}
                {i < command.length - 1 && " \\"}
              </span>
            ))}
          </code>
        </div>
        <output
          aria-live={playing ? "off" : "polite"}
          className="grid items-center bg-muted px-5 py-4 text-pretty *:col-start-1 *:row-start-1"
        >
          {command.map(({ flag, detail }, i) => (
            <span key={flag} className={cn((done || i !== index) && "invisible")}>
              {detail}
            </span>
          ))}
          <code className={cn("text-[clamp(.75rem,2.75cqw,.90625rem)] whitespace-pre-wrap", !done && "invisible")}>
            {result}
          </code>
        </output>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <PlayButton label="the price edit" playing={playing} finished={finished} onClick={toggle} allowReducedMotion />
        <input
          className="time-dial"
          type="range"
          min={0}
          max={duration}
          step={100}
          aria-label="Price edit playback"
          aria-valuetext={`${timestamp(time)} of ${timestamp(duration)}`}
          value={time}
          onPointerDown={pause}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
        />
        <span aria-hidden className="font-mono text-xs text-muted-foreground tabular-nums">
          {timestamp(time)} / {timestamp(duration)}
        </span>
      </div>
    </figure>
  );
}
