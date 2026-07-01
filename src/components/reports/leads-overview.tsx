
"use client";

import type { LeadV2 } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { MoreHorizontal } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Funnel, FunnelChart, LabelList, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";
import { format, subDays, eachDayOfInterval, startOfToday, endOfToday, formatDistanceToNow, isPast } from "date-fns";


interface LeadsOverviewProps {
  leads: LeadV2[] | null;
  isLoading: boolean;
}

export function LeadsOverview({ leads, isLoading }: LeadsOverviewProps) {

  const { leadsByDayData, funnelData, totalLeads } = useMemo(() => {
    const today = startOfToday();
    const dateInterval = eachDayOfInterval({ start: subDays(today, 6), end: endOfToday() });

    if (!leads) {
        return { 
            leadsByDayData: dateInterval.map(day => ({ date: format(day, 'MMM d'), count: 0 })),
            funnelData: [
              { stage: 'New', value: 0, fill: 'hsl(var(--chart-1))' },
              { stage: 'Contacted', value: 0, fill: 'hsl(var(--chart-2))' },
              { stage: 'Qualified', value: 0, fill: 'hsl(var(--chart-3))' },
              { stage: 'Converted', value: 0, fill: 'hsl(var(--chart-4))' },
            ],
            totalLeads: 0
        };
    }
    
    const leadsByDay = new Map<string, number>();
    dateInterval.forEach(day => {
      leadsByDay.set(format(day, 'yyyy-MM-dd'), 0);
    });

    const stageCounts = {
      'New': 0,
      'Contacted': 0,
      'Qualified': 0,
      'Converted': 0,
    };

    leads.forEach(lead => {
        const day = format(new Date(lead.createdOn), 'yyyy-MM-dd');
        if(leadsByDay.has(day)){
            leadsByDay.set(day, (leadsByDay.get(day) || 0) + 1);
        }
        
        stageCounts.New++;
        if (lead.stage !== 'New' && lead.stage !== 'Not-Contacted') {
            stageCounts.Contacted++;
        }
        if (lead.stage === 'Interested' || lead.stage === 'Closed') {
            stageCounts.Qualified++;
        }
        if (lead.stage === 'Closed') {
           stageCounts.Converted++;
        }
    });

    const chartData = Array.from(leadsByDay.entries()).map(([date, count]) => ({
        date: format(new Date(date), 'MMM d'),
        count: count
    })).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const funnelChartData = [
      { stage: 'New', value: stageCounts.New, fill: 'hsl(var(--chart-1))' },
      { stage: 'Contacted', value: stageCounts.Contacted, fill: 'hsl(var(--chart-2))' },
      { stage: 'Qualified', value: stageCounts.Qualified, fill: 'hsl(var(--chart-3))' },
      { stage: 'Converted', value: stageCounts.Converted, fill: 'hsl(var(--chart-4))' },
    ];

    return { leadsByDayData: chartData, funnelData: funnelChartData, totalLeads: leads.length };
  }, [leads]);
  
  const chartConfig = {
    count: {
      label: "Leads",
      color: "hsl(var(--chart-1))",
    },
  };
  
  const getLastActivity = (lead: LeadV2) => {
    if (!lead.activityLog || lead.activityLog.length === 0) {
      return "N/A";
    }
    const lastLog = lead.activityLog.slice().sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    return `${formatDistanceToNow(new Date(lastLog.timestamp))} ago`;
  };
  
  const getSlaStatus = (lead: LeadV2): "On-Time" | "Late" => {
    if (!lead.nextFollowUpDate || lead.stage === 'Closed' || lead.stage === 'Rejected') {
      return "On-Time";
    }
    return isPast(new Date(lead.nextFollowUpDate)) ? "Late" : "On-Time";
  };


  if (isLoading) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <Card>
                    <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
                    <CardContent><Skeleton className="h-72 w-full" /></CardContent>
                </Card>
                 <Card>
                    <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
                    <CardContent><Skeleton className="h-72 w-full" /></CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {Array.from({length: 5}).map((_,i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
  }


  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Leads by Day</CardTitle>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="h-72 w-full">
                        <BarChart accessibilityLayer data={leadsByDayData}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                            />
                            <YAxis tickLine={false} axisLine={false} />
                            <ChartTooltip
                                cursor={false}
                                content={<ChartTooltipContent indicator="dashed" />}
                            />
                            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Conversion Funnel</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={288}>
                        <FunnelChart layout="vertical" data={funnelData}>
                             <Tooltip />
                             <Funnel dataKey="value" nameKey="stage">
                                <LabelList position="right" fill="#000" stroke="none" dataKey="stage" />
                             </Funnel>
                        </FunnelChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>All Leads ({totalLeads})</CardTitle>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Lead ID</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead>Owner</TableHead>
                            <TableHead>Contact Phone/Email</TableHead>
                            <TableHead>Value</TableHead>
                            <TableHead>Stage</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Last Activity</TableHead>
                            <TableHead>SLA Flag</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {leads && leads.length > 0 ? (
                             leads.map(lead => {
                                const slaStatus = getSlaStatus(lead);
                                return (
                                <TableRow key={lead.id}>
                                    <TableCell>LD...{lead.id.slice(-4)}</TableCell>
                                    <TableCell>{format(new Date(lead.createdOn), 'dd MMM yyyy')}</TableCell>
                                    <TableCell>{lead.leadSource}</TableCell>
                                    <TableCell>{lead.assignTo}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{lead.email}</span>
                                            <span className="text-xs text-muted-foreground">{lead.number}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{lead.amount ? `₹${lead.amount.toLocaleString()}` : 'N/A'}</TableCell>
                                    <TableCell><Badge variant="outline">{lead.stage}</Badge></TableCell>
                                    <TableCell><Badge variant="outline">Active</Badge></TableCell>
                                    <TableCell>{getLastActivity(lead)}</TableCell>
                                    <TableCell>
                                        <Badge variant={slaStatus === 'Late' ? 'destructive' : 'outline'} className={slaStatus === 'On-Time' ? 'text-green-600 border-green-300' : ''}>
                                            {slaStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                                    </TableCell>
                                </TableRow>
                             )})
                        ) : (
                            <TableRow>
                                <TableCell colSpan={11} className="h-24 text-center">
                                    No leads found for the selected period.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                 </Table>
            </CardContent>
        </Card>
    </div>
  );
}

    