
"use client";

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import type { Call } from '@/lib/types';
import { format, eachDayOfInterval, startOfToday, endOfToday, subDays } from 'date-fns';
import { Skeleton } from '../ui/skeleton';


interface CallingLineChartProps {
    calls: Call[] | null;
    isLoading: boolean;
}

const chartConfig = {
  calls: {
    label: "Calls",
    color: "hsl(var(--chart-1))",
  },
};

export function CallingLineChart({ calls, isLoading }: CallingLineChartProps) {

  const chartData = useMemo(() => {
    const today = startOfToday();
    const dateInterval = eachDayOfInterval({ start: subDays(today, 6), end: endOfToday() });
    
    if (!calls) {
        return dateInterval.map(day => ({
            day: format(day, 'EEE'),
            calls: 0,
        }));
    }

    const callsByDay = new Map<string, number>();
    dateInterval.forEach(day => {
        callsByDay.set(format(day, 'yyyy-MM-dd'), 0);
    });

    calls.forEach(call => {
        const day = format(new Date(call.startTime), 'yyyy-MM-dd');
        if (callsByDay.has(day)) {
            callsByDay.set(day, (callsByDay.get(day) || 0) + 1);
        }
    });
    
    return Array.from(callsByDay.entries()).map(([date, count]) => ({
        day: format(new Date(date), 'EEE'),
        calls: count
    })).sort((a,b) => dateInterval.findIndex(d => format(d, 'EEE') === a.day) - dateInterval.findIndex(d => format(d, 'EEE') === b.day));

  }, [calls]);

  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className='h-6 w-32' />
                <Skeleton className='h-4 w-48 mt-1' />
            </CardHeader>
            <CardContent>
                <Skeleton className='h-72 w-full' />
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calls Per Day</CardTitle>
        <CardDescription>Total calls made over the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line
              dataKey="calls"
              type="monotone"
              stroke="var(--color-calls)"
              strokeWidth={2}
              dot={true}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

    