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

export function usePlayback(id: Player, duration: number, firstChange = 0) {
  const group = use(Playback);

  if (!group) throw new Error("Playback requires FigdriverDemo");

  const [active, setActive] = group;
  const playing = active === id;
  const ref = useRef<HTMLElement>(null);
  const [time, setTime] = useState(0);
  const finished = time === duration;

  function pause() {
    setActive((current) => (current === id ? null : current));
  }

  function seek(value: number) {
    pause();
    setTime(value);
  }

  function toggle() {
    if (finished) setTime(0);
    else if (time === 0) setTime(firstChange);

    setActive(playing ? null : id);
  }

  const stop = useEffectEvent(pause);

  useEffect(() => {
    const figure = ref.current;

    if (!figure) return;

    const { disconnect } = observeMotion(figure, 0.55, (visible) => {
      if (!visible) stop();
    });

    function pauseHidden() {
      if (document.hidden) stop();
    }

    document.addEventListener("visibilitychange", pauseHidden);

    return () => {
      disconnect();
      document.removeEventListener("visibilitychange", pauseHidden);
    };
  }, []);

  const position = useEffectEvent(() => time);

  useEffect(() => {
    if (!playing) return;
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
