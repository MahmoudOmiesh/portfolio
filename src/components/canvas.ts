import { useEffect, useEffectEvent, useRef } from "react";

export type Frame<Props> = {
  now: number;
  elapsed: number;
  pointer: { x: number; y: number } | undefined;
  props: Props;
};

type Painter<Props> = {
  frame: (frame: Frame<Props>) => void;
  resize?: () => void;
  pause?: () => void;
  onPointer?: (event: PointerEvent) => void;
};

export const ease = (elapsed: number, duration: number) => 1 - Math.exp(-elapsed / duration);

export function useCanvas<Props>(
  setup: (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => Painter<Props>,
  props: Props,
) {
  const ref = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(undefined);
  const start = useEffectEvent(setup);
  const latestProps = useEffectEvent(() => props);

  useEffect(() => redraw.current?.(), [props]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { frame, resize, pause, onPointer } = start(canvas, context);
    let pointer: Frame<Props>["pointer"];
    let handle = 0;
    let last = 0;
    let visible = true;

    function draw(now: number) {
      if (!visible) return;

      frame(
        still
          ? { now: 0, elapsed: Infinity, pointer, props: latestProps() }
          : { now, elapsed: Math.min(64, now - last), pointer, props: latestProps() },
      );
      last = now;
    }

    function loop(now: number) {
      draw(now);
      handle = requestAnimationFrame(loop);
    }

    function redrawStill() {
      if (still) draw(performance.now());
    }

    function move(event: PointerEvent) {
      if (!still) onPointer?.(event);
      pointer = { x: event.offsetX, y: event.offsetY };
      redrawStill();
    }

    function leave() {
      pointer = undefined;
      redrawStill();
    }

    const intersection = new IntersectionObserver((entries) => {
      cancelAnimationFrame(handle);
      visible = entries.at(-1)?.isIntersecting ?? false;

      if (!visible) pause?.();
      else if (still) redrawStill();
      else handle = requestAnimationFrame(loop);
    });

    const resizer = new ResizeObserver(() => {
      resize?.();
      draw(performance.now());
    });

    redraw.current = redrawStill;
    intersection.observe(canvas);
    resizer.observe(canvas);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);

    return () => {
      intersection.disconnect();
      resizer.disconnect();
      cancelAnimationFrame(handle);
      pause?.();
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      redraw.current = undefined;
    };
  }, []);

  return ref;
}
