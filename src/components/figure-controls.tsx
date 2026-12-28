import { cn } from "cn";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";

import type { KeyboardEventHandler } from "react";

import { Button } from "@/components/ui/button";

export function PlayButton({
  label,
  playing,
  finished,
  onClick,
  allowReducedMotion = false,
  onKeyDown,
}: {
  label: string;
  playing: boolean;
  finished: boolean;
  onClick: () => void;
  allowReducedMotion?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
}) {
  const action = finished ? "Replay" : playing ? "Pause" : "Play";

  return (
    <Button
      variant="secondary"
      size="icon-lg"
      className={cn("size-11 cursor-pointer rounded-full", !allowReducedMotion && "motion-reduce:hidden")}
      aria-label={`${action} ${label}`}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      {finished ? (
        <RotateCcwIcon />
      ) : playing ? (
        <PauseIcon className="fill-current" />
      ) : (
        <PlayIcon className="ml-0.5 fill-current" />
      )}
    </Button>
  );
}

export function StepButtons({
  steps,
  current,
  onSelect,
  onKeyDown,
}: {
  steps: readonly { name: string }[];
  current: number;
  onSelect: (index: number) => void;
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-wrap gap-1 sm:gap-2">
      {steps.map(({ name }, index) => (
        <Button
          key={name}
          variant="ghost"
          aria-pressed={current === index}
          onKeyDown={onKeyDown}
          onClick={() => onSelect(index)}
          className="relative h-11 min-w-fit flex-1 cursor-pointer px-0 pt-1 text-xs text-muted-foreground aria-pressed:font-bold aria-pressed:text-foreground sm:text-sm"
        >
          <span className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-border group-aria-pressed/button:bg-brand" />
          {/* Every label keeps room for its bold width, so changing step never moves the others. */}
          <span
            data-name={name}
            className="after:invisible after:block after:h-0 after:font-bold after:content-[attr(data-name)]"
          >
            {name}
          </span>
        </Button>
      ))}
    </div>
  );
}
