
"use client";

import { useMemo } from "react";
import type { LeadV2 } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, formatDistanceToNow, isPast, differenceInDays, startOfToday } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface SlaComplianceReportProps {
  leads: LeadV2[] | null;
  isLoading: boolean;
}

interface SlaLeadInfo {
    id: string;
    leadId: string;
    owner: string;
    lastFollowUp: string;
    nextFollowUp: string;
    status: "On-time" | "Late";
    missedCount: number;
}

const getMostRecentActivity = (lead: LeadV2) => {
    if (!lead.activityLog || lead.activityLog.length === 0) return "N/A";
    const mostRecent = lead.activityLog.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    return formatDistanceToNow(new Date(mostRecent.timestamp), { addSuffix: true });
}

const isSlaLate = (lead: LeadV2) => {
    if (!lead.nextFollowUpDate) return false;
    if (lead.stage === 'Closed' || lead.stage === 'Rejected') return false;
    return isPast(new Date(lead.nextFollowUpDate));
}

function ComplianceGauge({ value }: { value: number }) {
  const percentage = Math.max(0, Math.min(100, value));
  const rotation = (percentage / 100) * 180;
  const color = percentage > 80 ? 'hsl(var(--chart-2))' : percentage > 50 ? 'hsl(var(--chart-4))' : 'hsl(var(--destructive))';

  return (
    <div className="relative w-48 h-24 mx-auto">
        <svg width="100%" height="100%" viewBox="0 0 200 100">
            <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                stroke="hsl(var(--muted))"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
            />
            <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                stroke={color}
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${(percentage / 100) * Math.PI * 80}, ${Math.PI * 80}`}
            />
        </svg>
        <div className="absolute bottom-0 w-full text-center">
            <p className="text-3xl font-bold">{percentage.toFixed(0)}%</p>
            <p className="text-xs text-muted-foreground -mt-1">Compliance</p>
        </div>
    </div>
  )
}

export function SlaComplianceReport({ leads, isLoading }: SlaComplianceReportProps) {
  const { slaData, complianceRate, overdueData } = useMemo(() => {
    if (!leads) return { slaData: [], complianceRate: 0, overdueData: [] };
    
    const data = leads.map(lead => ({
        id: lead.id,
        leadId: `LD...${lead.id.slice(-4)}`,
        owner: lead.assignTo || "N/A",
        lastFollowUp: getMostRecentActivity(lead),
        nextFollowUp: lead.nextFollowUpDate ? format(new Date(lead.nextFollowUpDate), 'dd MMM, p') : "Not Set",
        status: isSlaLate(lead) ? "Late" : "On-time",
        missedCount: 0 // Placeholder
    }));
    
    const onTimeCount = data.filter(d => d.status === 'On-time').length;
    const rate = data.length > 0 ? (onTimeCount / data.length) * 100 : 0;
    
    const overdueByDays = leads
        .filter(isSlaLate)
        .reduce((acc, lead) => {
            const days = differenceInDays(startOfToday(), new Date(lead.nextFollowUpDate!));
            let bucket = "";
            if (days <= 1) bucket = "1 day";
            else if (days <= 7) bucket = "2-7 days";
            else if (days <= 30) bucket = "8-30 days";
            else bucket = ">30 days";
            acc[bucket] = (acc[bucket] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

    const chartData = ["1 day", "2-7 days", "8-30 days", ">30 days"].map(bucket => ({
        name: bucket,
        count: overdueByDays[bucket] || 0
    }));

    return { slaData: data, complianceRate: rate, overdueData: chartData };
  }, [leads]);
  
  const chartConfig = { count: { label: "Count", color: "hsl(var(--chart-1))" } };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card><CardHeader><Skeleton className="h-6 w-32"/></CardHeader><CardContent><Skeleton className="h-48 w-full"/></CardContent></Card>
            <Card className="lg:col-span-2"><CardHeader><Skeleton className="h-6 w-48"/></CardHeader><CardContent><Skeleton className="h-48 w-full"/></CardContent></Card>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {Array.from({length: 6}).map((_, i) => <TableHead key={i}><Skeleton className="h-5 w-24" /></TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({length: 6}).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Compliance Gauge</CardTitle>
                </CardHeader>
                <CardContent className="h-48 flex items-center justify-center">
                    <ComplianceGauge value={complianceRate} />
                </CardContent>
            </Card>
            <Card className="lg:col-span-2">
                 <CardHeader>
                    <CardTitle>Overdue Leads by Days</CardTitle>
                </CardHeader>
                <CardContent className="h-48">
                    <ChartContainer config={chartConfig} className="h-full w-full">
                        <BarChart data={overdueData} layout="vertical" margin={{left:10, right: 20}}>
                            <CartesianGrid horizontal={false} />
                            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} width={60} />
                            <XAxis type="number" dataKey="count" hide />
                            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
       </div>
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
            <div>
                <CardTitle>Follow-up & SLA Compliance</CardTitle>
                <CardDescription>
                Tracking lead follow-up status against defined SLAs.
                </CardDescription>
            </div>
            <Button>Send Reminders</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lead ID</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Last Follow-up</TableHead>
                <TableHead>Next Expected Follow-up</TableHead>
                <TableHead>Compliance Status</TableHead>
                <TableHead>Missed Follow-ups</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slaData.map(lead => (
                <TableRow key={lead.id}>
                  <TableCell>{lead.leadId}</TableCell>
                  <TableCell>{lead.owner}</TableCell>
                  <TableCell>{lead.lastFollowUp}</TableCell>
                  <TableCell>{lead.nextFollowUp}</TableCell>
                  <TableCell>
                    <Badge variant={lead.status === 'Late' ? 'destructive' : 'default'} className={lead.status === 'On-time' ? 'bg-green-100 text-green-800' : ''}>
                      {lead.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{lead.missedCount}</TableCell>
                </TableRow>
              ))}
              {slaData.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center">No leads with follow-up data in this period.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
