
"use client";

import { useMemo } from "react";
import type { Call, Employee } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { format, formatDistanceStrict } from "date-fns";
import { CallingHeatmap } from "./calling-heatmap";
import { CallingLineChart } from "./calling-line-chart";
import { Button } from "../ui/button";
import { Play, Tag, Star } from "lucide-react";

interface CallingActivityProps {
  calls: Call[] | null;
  employees: Employee[] | null;
  isLoading: boolean;
}

interface AgentCallMetrics {
    agentId: string;
    agentName: string;
    totalCalls: number;
    connectedCalls: number;
    avgDuration: number; // in seconds
    totalDuration: number;
    recordings: number;
    outcomes: Record<string, number>;
}


function CallingActivitySkeleton() {
    return (
         <Table>
            <TableHeader>
                <TableRow>
                    {Array.from({length: 8}).map((_,i) => <TableHead key={i}><Skeleton className="h-5 w-20" /></TableHead>)}
                </TableRow>
            </TableHeader>
            <TableBody>
                {Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i}>
                         <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                         <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                         <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                         <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                         <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                         <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                         <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                         <TableCell><div className="flex gap-1"><Skeleton className="h-8 w-8" /><Skeleton className="h-8 w-8" /><Skeleton className="h-8 w-8" /></div></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}


export function CallingActivity({ calls, employees, isLoading}: CallingActivityProps) {
  
  const agentMetrics = useMemo(() => {
    if (!calls || !employees) return [];
    
    const metrics: Record<string, AgentCallMetrics> = {};
    const employeeMap = new Map(employees.map(emp => [emp.id, emp.name]));

    calls.forEach(call => {
        const agentName = employeeMap.get(call.agentId) || 'Unknown Agent';
        if (!metrics[call.agentId]) {
            metrics[call.agentId] = {
                agentId: call.agentId,
                agentName: agentName,
                totalCalls: 0,
                connectedCalls: 0,
                avgDuration: 0,
                totalDuration: 0,
                recordings: 0,
                outcomes: {},
            };
        }

        const agentMetric = metrics[call.agentId];
        agentMetric.totalCalls++;
        agentMetric.totalDuration += call.duration;
        if(call.outcome === 'Connected') {
            agentMetric.connectedCalls++;
        }
        if(call.recordingUrl) {
            agentMetric.recordings++;
        }
        agentMetric.outcomes[call.outcome] = (agentMetric.outcomes[call.outcome] || 0) + 1;
    });

    return Object.values(metrics).map(metric => {
        metric.avgDuration = metric.totalCalls > 0 ? metric.totalDuration / metric.totalCalls : 0;
        return metric;
    });
  }, [calls, employees]);
  
  const formatDuration = (seconds: number) => {
    if(isNaN(seconds) || seconds === 0) return '0s';
    return formatDistanceStrict(new Date(0), new Date(seconds * 1000));
  }
  
  const formatOutcomes = (outcomes: Record<string, number>) => {
    return Object.entries(outcomes)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
  };


  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CallingLineChart calls={calls} isLoading={isLoading} />
            <CallingHeatmap calls={calls} isLoading={isLoading} />
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Calling Activity Details</CardTitle>
                <CardDescription>
                A detailed breakdown of all calling activities in the selected period.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? <CallingActivitySkeleton /> : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Agent</TableHead>
                                <TableHead>Total Calls</TableHead>
                                <TableHead>Connected</TableHead>
                                <TableHead>Avg Duration</TableHead>
                                <TableHead>Recordings Count</TableHead>
                                <TableHead>Outcome Distribution</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(!agentMetrics || agentMetrics.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-48 text-center text-muted-foreground">
                                        No calling data available for this period.
                                    </TableCell>
                                </TableRow>
                            ) : (
                            agentMetrics.map(metric => (
                                <TableRow key={metric.agentId}>
                                    <TableCell>{format(new Date(), 'dd MMM yyyy')}</TableCell>
                                    <TableCell>{metric.agentName}</TableCell>
                                    <TableCell>{metric.totalCalls}</TableCell>
                                    <TableCell>{metric.connectedCalls}</TableCell>
                                    <TableCell>{formatDuration(metric.avgDuration)}</TableCell>
                                    <TableCell>{metric.recordings}</TableCell>
                                    <TableCell>{formatOutcomes(metric.outcomes)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button variant="ghost" size="icon" title="Play Recording" disabled={metric.recordings === 0}>
                                                <Play className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" title="Tag Call">
                                                <Tag className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" title="Add QA Score">
                                                <Star className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                            )}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    </div>
  );
}

    