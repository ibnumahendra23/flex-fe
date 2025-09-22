import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/utils/format";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row gap-4",
        month: "space-y-4",
        caption: "flex justify-between items-center",
        caption_label: "text-sm font-medium",
        nav: "flex items-center gap-1",
        nav_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-8 w-8 p-0 rounded-md"
        ),
        table: "w-full border-collapse",
        head_row: "flex",
        head_cell:
          "text-muted-foreground w-9 text-center text-[0.8rem] font-normal",
        row: "flex w-full mt-1",
        cell: "w-9 h-9 text-center text-sm relative",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "w-9 h-9 p-0 font-normal aria-selected:opacity-100"
        ),
        day_selected:
          "bg-primary text-white hover:bg-primary/90 hover:!text-white hover:!rounded-md focus:bg-primary/90",
        day_today: "border border-primary text-primary",
        day_outside:
          "text-muted-foreground opacity-50",
        day_disabled: "text-muted-foreground opacity-50 line-through",
        day_range_start: "bg-primary text-white !rounded-l-md",
        day_range_end: "bg-primary text-white !rounded-r-md",
        day_range_middle: "bg-primary/10 !text-primary !rounded-none",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };