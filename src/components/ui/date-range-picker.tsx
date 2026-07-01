
"use client"

import * as React from "react"
import { format, addDays } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
    onDateChange: (range: DateRange | undefined) => void;
}

export function DateRangePicker({ className, onDateChange }: DateRangePickerProps) {
  const [date, setDate] = React.useState<DateRange | undefined>(undefined);

  // Effect to set the initial date range when the component mounts on the client
  React.useEffect(() => {
    const initialDate = {
      from: addDays(new Date(), -6), // Default to last 7 days
      to: new Date(),
    };
    setDate(initialDate);
    onDateChange(initialDate);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array ensures this runs only once on mount.

  // Effect to notify parent component of date changes
  React.useEffect(() => {
    onDateChange(date);
  }, [date, onDateChange]);

  const handlePresetChange = (preset: string) => {
    const now = new Date();
    let from: Date | undefined = now, to: Date | undefined = now;

    switch (preset) {
        case "today":
            from = now;
            break;
        case "yesterday":
            from = addDays(now, -1);
            to = addDays(now, -1);
            break;
        case "last7":
            from = addDays(now, -7);
            break;
        case "last30":
            from = addDays(now, -30);
            break;
        case "this_month":
            from = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case "last_month":
            from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            to = new Date(now.getFullYear(), now.getMonth(), 0);
            break;
        default:
            from = undefined;
            to = undefined;
            break;
    }
    setDate({ from, to });
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[260px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
            <div className="flex items-start">
                <div className="p-4 border-r">
                    <h4 className="text-sm font-medium mb-2">Presets</h4>
                    <div className="grid gap-1">
                        <Button variant="ghost" className="justify-start" onClick={() => handlePresetChange("today")}>Today</Button>
                        <Button variant="ghost" className="justify-start" onClick={() => handlePresetChange("yesterday")}>Yesterday</Button>
                        <Button variant="ghost" className="justify-start" onClick={() => handlePresetChange("last7")}>Last 7 days</Button>
                        <Button variant="ghost" className="justify-start" onClick={() => handlePresetChange("last30")}>Last 30 days</Button>
                        <Button variant="ghost" className="justify-start" onClick={() => handlePresetChange("this_month")}>This Month</Button>
                        <Button variant="ghost" className="justify-start" onClick={() => handlePresetChange("last_month")}>Last Month</Button>
                    </div>
                </div>
                <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                />
            </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

    