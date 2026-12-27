import { horizon, reflectionRow } from "@/components/nile/scene";

export const width = 320;
export const rows = 65;
export const height = horizon + rows;
export const hour = 22;
export const still = 1.8;
export const onlyStreak = { y: horizon + 18, index: 8 };
export const litWindow = { x: 251, y: reflectionRow((onlyStreak.y - horizon) / rows) };

export function WindowGuide({ top, label, reflected = false }: { top: number; label?: string; reflected?: boolean }) {
  const position = (x: number, y: number) => ({
    left: ((x + 0.5) * 100) / width + "%",
    top: ((y - top + 0.5) * 100) / (height - top) + "%",
  });

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute grid size-2.5 -translate-1/2 place-items-center border border-white shadow-[0_0_0_1px_#161228] sm:size-3"
        style={position(litWindow.x, litWindow.y)}
      >
        {label && (
          <>
            <span className="absolute bottom-full h-6 border-l border-dashed border-white" />
            <span className="absolute bottom-full mb-6 rounded-md bg-[#161228]/95 px-2 py-1 text-xs font-medium whitespace-nowrap text-white">
              {label}
            </span>
          </>
        )}
      </div>
      {reflected && (
        <div
          className="absolute h-2 w-[4%] min-w-4 -translate-1/2 border border-white shadow-[0_0_0_1px_#161228] sm:h-2.5"
          style={position(litWindow.x + 3, onlyStreak.y)}
        />
      )}
    </div>
  );
}
