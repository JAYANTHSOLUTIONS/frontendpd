"use client";

import * from "react";
import { ChevronLeft, ChevronRight } from "lucide-react@0.487.0";
import { DayPicker } from "react-day-picker@8.10.1";

import { cn } from "./utils";
import { buttonVariants } from "./button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}) {
  return (
    .day-range-end)]>.day-range-start)])])]
            )],
        ),
        day
          buttonVariants({ variant),
          "size-8 p-0 font-normal aria-selected,
        ),
        day_range_start,
        day_range_end,
        day_selected,
        day_today,
        day_outside,
        day_disabled,
        day_range_middle,
        day_hidden,
        ...classNames,
      }}
      components={{
        IconLeft, ...props }) => (),
        IconRight, ...props }) => (),
      }}
      {...props}
    />
  );
}

export { Calendar };
