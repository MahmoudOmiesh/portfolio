import { useEffect, useEffectEvent, useRef } from "react";

import { observeMotion } from "@/components/observe-motion";

export type Frame<Props> = {
  now: number;
  elapsed: number;
  pointer: { x: number; y: number } | undefined;
  props: Props;
};

type Painter<Props> = {
  frame: (frame: Frame<Props>) => void;
  moving?: (props: Props) => boolean;
  resize?: () => void;
  onPointer?: (event: PointerEvent) => void;
};

export const ease = (elapsed: number, duration: number) => 1 - Math.exp(-elapsed / duration);

export function useCanvas<Props>(
  setup: (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => Painter<Props>,
  props: Props,
  threshold = 0,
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
    const { motion, disconnect } = observeMotion(canvas, threshold, updateMotion);
    let visible = false;
    const { frame, moving, resize, onPointer } = start(canvas, context);
    let pointer: Frame<Props>["pointer"];
    let handle = 0;
    let last = 0;
    let density: MediaQueryList | undefined;

    function draw(now: number) {
      frame(
        motion.matches
          ? { now: 0, elapsed: Infinity, pointer, props: latestProps() }
          : { now, elapsed: Math.min(64, now - last), pointer, props: latestProps() },
      );
      last = now;
    }

    function loop(now: number) {
      draw(now);

      if (!moving || moving(latestProps())) handle = requestAnimationFrame(loop);
    }

    function redrawStill() {
      if (motion.matches) draw(performance.now());
    }

    function move(event: PointerEvent) {
      if (!motion.matches) onPointer?.(event);
      pointer = { x: event.offsetX, y: event.offsetY };
      redrawStill();
    }

    function leave() {
      pointer = undefined;
      redrawStill();
    }

    function updateMotion(inView: boolean) {
      visible = inView;
      cancelAnimationFrame(handle);

      if (motion.matches) redrawStill();
      else if (visible) handle = requestAnimationFrame(loop);
    }

    function fit() {
      resize?.();
      draw(performance.now());
    }

    // Moving to another monitor or zooming can change the pixel ratio without resizing the canvas.
    function watchDensity() {
      density?.removeEventListener("change", updateDensity);
      density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      density.addEventListener("change", updateDensity);
    }

    function updateDensity() {
      watchDensity();
      fit();
    }

    const resizer = new ResizeObserver(fit);

    redraw.current = () => {
      if (visible && !motion.matches) updateMotion(visible);
      else draw(performance.now());
    };

    watchDensity();
    resizer.observe(canvas);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);

    return () => {
      disconnect();
      resizer.disconnect();
      density?.removeEventListener("change", updateDensity);
      cancelAnimationFrame(handle);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      redraw.current = undefined;
    };
  }, [threshold]);

  return ref;
}
