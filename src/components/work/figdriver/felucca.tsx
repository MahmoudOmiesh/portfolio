import { cn } from "cn";

import "@fontsource-variable/figtree";
import "@fontsource-variable/gabarito";
import "./felucca.css";

export const oldPrice = "$24";
export const newPrice = "$28";

const trips = {
  morning: { title: "Morning sail", details: "90 minutes, leaves at 7:00 am", price: "$18" },
  sunset: { title: "Sunset sail", details: "2 hours, leaves at 5:00 pm", price: oldPrice },
  moonlight: { title: "Moonlight sail", details: "2 hours, leaves at 8:30 pm", price: "$30" },
};

export function BookingPage() {
  return (
    <div className="felucca-page absolute inset-x-0 top-0">
      <div className="relative aspect-24/11 text-white">
        <img src="/figdriver/luxor.svg" alt="" width="1440" height="660" className="absolute inset-0 -z-10 w-full" />
        <div className="flex items-center justify-between px-[5.55cqw] py-[2.22cqw] text-[1.25cqw] font-medium">
          <span className="felucca-heading text-[1.81cqw] leading-[2.22cqw]">Little Felucca</span>
          <span className="flex gap-[2.5cqw]">
            Trips <span>Our boats</span> Find the dock
          </span>
        </div>
        <div className="px-[5.55cqw] pt-[2.78cqw]">
          <div className="felucca-heading text-[6.39cqw] leading-none font-bold tracking-[-.02em]">
            See Luxor from the river
          </div>
          <div className="mt-[1.53cqw] w-[32cqw] text-[1.46cqw] leading-[1.48]">
            Small wooden boats, six seats each. We leave from the west bank every day, wind permitting.
          </div>
        </div>
      </div>
      <div className="felucca-heading mt-[2cqw] ml-[5.55cqw] text-[3.06cqw] leading-tight tracking-[-.011em]">
        Pick a time to sail
      </div>
    </div>
  );
}

export function BookingButton({ coral }: { coral: boolean }) {
  return <span className={cn("felucca-button", coral && "after:opacity-100")}>Book a seat</span>;
}

export function Trip({
  time,
  coral,
  changed,
  selected = false,
  highlight = false,
}: {
  time: keyof typeof trips;
  coral: boolean;
  changed: boolean;
  selected?: boolean;
  highlight?: boolean;
}) {
  const trip = trips[time];

  return (
    <div className="@container/trip">
      <div className={cn("felucca-card", selected && "felucca-selected")}>
        <img
          src={`/figdriver/${time}.svg`}
          width="400"
          height="240"
          alt=""
          className="w-full rounded-[4cqw] object-cover @max-[29rem]/command:h-full @max-[29rem]/command:rounded-[2.25cqw]"
        />
        <div className="felucca-body">
          <div className="felucca-heading text-[7cqw] leading-[1.2] @max-[29rem]/command:text-[5.5cqw]">
            {trip.title}
          </div>
          <div className="mt-[1cqw] text-[4.5cqw] leading-[1.55] text-[#6a5c80] @max-[29rem]/command:text-[3.85cqw]">
            {trip.details}
          </div>
          <div className="mt-[6cqw] flex items-center justify-between @max-[29rem]/command:mt-[3cqw]">
            <div
              className={cn(
                "felucca-heading grid text-[8cqw] leading-[1.25] @max-[29rem]/command:text-[6cqw] *:col-start-1 *:row-start-1 *:transition-[translate,opacity] *:duration-200 *:ease-out-strong",
                highlight && "felucca-selected",
              )}
            >
              <span className={cn(changed && "opacity-0 motion-safe:-translate-y-1/4")}>{trip.price}</span>
              {time === "sunset" && (
                <span className={cn(!changed && "opacity-0 motion-safe:translate-y-1/4")}>{newPrice}</span>
              )}
            </div>
            <BookingButton coral={coral} />
          </div>
        </div>
      </div>
    </div>
  );
}
