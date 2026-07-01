
"use client";

import React, { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Call } from '@/lib/types';
import { format, getDay, getHours } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

interface CallingHeatmapProps {
  calls: Call[] | null;
  isLoading: boolean;
}

const chartConfig = {
  value: {
    label: "Calls",
    color: "hsl(var(--chart-1))",
  },
};

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hoursOfDay = Array.from({ length: 12 }, (_, i) => i + 9).map(h => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`);

export function CallingHeatmap({ calls, isLoading }: CallingHeatmapProps) {

  const heatmapData = useMemo(() => {
    if (!calls) return [];

    const callCounts = new Map<string, number>(); // Key: "day-hour"

    calls.forEach(call => {
      const callDate = new Date(call.startTime);
      const dayIndex = getDay(callDate);
      const hour = getHours(callDate);
      if(hour < 9 || hour >= 21) return; // Only business hours

      const day = daysOfWeek[dayIndex];
      const hourLabel = format(callDate, 'h a');

      const key = `${day}-${hourLabel}`;
      callCounts.set(key, (callCounts.get(key) || 0) + 1);
    });
    
    const data = [];
    for (const day of daysOfWeek) {
        for(const hour of hoursOfDay) {
            const key = `${day}-${hour}`;
            data.push({
                day: day,
                hour: hour,
                value: callCounts.get(key) || 0,
            });
        }
    }

    return data;
  }, [calls]);

  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className='h-6 w-40' />
                <Skeleton className='h-4 w-52 mt-1' />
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
        <CardTitle>Calling Heatmap</CardTitle>
        <CardDescription>Peak calling times by hour and day.</CardDescription>
      </CardHeader>
      <CardContent>
         <ResponsiveContainer width="100%" height={288}>
            <BarChart data={heatmapData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" angle={-45} textAnchor="end" height={50} />
                <YAxis dataKey="day" type="category" />
                <Tooltip 
                    cursor={{fill: 'hsl(var(--muted))'}}
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                            return (
                            <div className="p-2 bg-background border rounded-lg shadow-lg">
                                <p className="font-bold">{`${payload[0].payload.day}, ${payload[0].payload.hour}`}</p>
                                <p className="text-sm">{`Calls: ${payload[0].value}`}</p>
                            </div>
                            );
                        }
                        return null;
                    }}
                />
                <Bar dataKey="value" fill="var(--color-value)" />
            </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

    