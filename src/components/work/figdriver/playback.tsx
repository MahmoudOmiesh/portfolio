import {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

import { observeMotion } from "@/components/observe-motion";

type Player = "overview" | "price";

const Playback = createContext<[Player | null, Dispatch<SetStateAction<Player | null>>] | null>(null);

export function FigdriverDemo({ children }: { children: ReactNode }) {
  return <Playback value={useState<Player | null>(null)}>{children}</Playback>;
}

export function usePlayback(id: Player, duration: number) {
  const group = use(Playback);

  if (!group) throw new Error("Playback requires FigdriverDemo");

  const [active, setActive] = group;
  const playing = active === id;
  const ref = useRef<HTMLElement>(null);
  const seen = useRef(false);
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(0);
  const finished = time === duration;

  function pause() {
    setActive((current) => (current === id ? null : current));
  }

  function seek(value: number) {
    seen.current = true;
    pause();
    setTime(value);
  }

  function toggle() {
    seen.current = true;

    if (finished) setTime(0);
    setActive(playing ? null : id);
  }

  const stop = useEffectEvent(pause);

  useEffect(() => {
    const figure = ref.current;

    if (!figure) return;

    let visible = false;

    const { motion, disconnect } = observeMotion(figure, 0.55, (inView) => {
      visible = inView;
      update();
    });

    function update() {
      const allowed = visible && !document.hidden && !motion.matches;
      setReady(allowed);

      if (!allowed) stop();
    }

    document.addEventListener("visibilitychange", update);

    return () => {
      disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!ready || active || seen.current) return;

    const frame = requestAnimationFrame(() => {
      if (!seen.current) setActive((current) => current ?? id);
    });

    return () => cancelAnimationFrame(frame);
  }, [ready, active, id, setActive]);

  const position = useEffectEvent(() => time);

  useEffect(() => {
    if (!playing) return;
    seen.current = true;
    const start = performance.now() - position();

    const timer = setInterval(() => {
      const elapsed = Math.min(duration, Math.round((performance.now() - start) / 100) * 100);
      setTime(elapsed);

      if (elapsed === duration) stop();
    }, 100);

    return () => clearInterval(timer);
  }, [playing, duration]);

  return { ref, time, seek, pause, playing, finished, toggle };
}

export function stepAt(steps: readonly { start: number }[], time: number) {
  const next = steps.findIndex(({ start }) => start > time);

  return (next < 0 ? steps.length : next) - 1;
}
