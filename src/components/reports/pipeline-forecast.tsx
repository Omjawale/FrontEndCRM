
"use client";

import { useMemo } from "react";
import type { LeadV2, LeadStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "../ui/badge";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";


interface PipelineForecastProps {
  leads: LeadV2[] | null;
  isLoading: boolean;
}

const stageProbabilities: Record<LeadStatus, number> = {
  "New": 0.05, // 5%
  "Not-Contacted": 0.1, // 10%
  "Interested": 0.5, // 50%
  "Closed": 1, // 100%
  "Rejected": 0, // 0%
};

const stageOrder: LeadStatus[] = ["New", "Not-Contacted", "Interested", "Closed", "Rejected"];

interface StageMetric {
  stage: LeadStatus;
  dealsCount: number;
  totalValue: number;
  weightedValue: number;
}

const forecastData: { month: string, revenue: number }[] = []

const forecastChartConfig = {
    revenue: {
        label: "Revenue",
        color: "hsl(var(--chart-2))",
    },
};


export function PipelineForecast({ leads, isLoading }: PipelineForecastProps) {
  const pipelineData = useMemo((): StageMetric[] => {
    const initialMetrics = stageOrder.reduce((acc, stage) => {
        acc[stage] = { stage, dealsCount: 0, totalValue: 0, weightedValue: 0 };
        return acc;
    }, {} as Record<LeadStatus, StageMetric>);

    if (leads) {
      leads.forEach(lead => {
        const stage = lead.stage;
        if (initialMetrics[stage]) {
          const value = lead.amount || 0;
          initialMetrics[stage].dealsCount++;
          initialMetrics[stage].totalValue += value;
          initialMetrics[stage].weightedValue += value * stageProbabilities[stage];
        }
      });
    }

    return Object.values(initialMetrics);
  }, [leads]);
  
  const totals = useMemo(() => {
    return pipelineData.reduce((acc, metric) => {
        acc.dealsCount += metric.dealsCount;
        acc.totalValue += metric.totalValue;
        acc.weightedValue += metric.weightedValue;
        return acc;
    }, { dealsCount: 0, totalValue: 0, weightedValue: 0 });
  }, [pipelineData]);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {Array.from({length: 4}).map((_, i) => <TableHead key={i}><Skeleton className="h-5 w-24" /></TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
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
      <Card>
        <CardHeader>
          <CardTitle>Pipeline by Stage</CardTitle>
          <CardDescription>
            A breakdown of your sales pipeline, showing the number of deals, total value, and weighted value for each stage.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-4 mb-6 p-4 border rounded-lg bg-muted/20">
                <h4 className="font-semibold text-sm">Filters:</h4>
                <Select>
                    <SelectTrigger className="w-[180px] bg-background">
                        <SelectValue placeholder="All Products" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="p1">Product A</SelectItem>
                        <SelectItem value="p2">Service B</SelectItem>
                    </SelectContent>
                </Select>
                 <Select>
                    <SelectTrigger className="w-[180px] bg-background">
                        <SelectValue placeholder="All Regions" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="north">North</SelectItem>
                        <SelectItem value="south">South</SelectItem>
                    </SelectContent>
                </Select>
                 <Select>
                    <SelectTrigger className="w-[180px] bg-background">
                        <SelectValue placeholder="All Reps" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="rep1">Samir Sharma</SelectItem>
                        <SelectItem value="rep2">Sakshi Narayan</SelectItem>
                    </SelectContent>
                </Select>
                <Button variant="ghost">Apply</Button>
            </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead>Deals Count</TableHead>
                <TableHead>Total Value</TableHead>
                <TableHead>Weighted Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pipelineData.map(metric => (
                <TableRow key={metric.stage}>
                  <TableCell>
                    <Badge variant="outline">{metric.stage}</Badge>
                  </TableCell>
                  <TableCell>{metric.dealsCount}</TableCell>
                  <TableCell>{formatCurrency(metric.totalValue)}</TableCell>
                  <TableCell>{formatCurrency(metric.weightedValue)}</TableCell>
                </TableRow>
              ))}
                <TableRow className="font-bold bg-muted/50">
                    <TableCell>Total</TableCell>
                    <TableCell>{totals.dealsCount}</TableCell>
                    <TableCell>{formatCurrency(totals.totalValue)}</TableCell>
                    <TableCell>{formatCurrency(totals.weightedValue)}</TableCell>
                </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

       <Card>
            <CardHeader>
                <CardTitle>Revenue Projection</CardTitle>
                <CardDescription>
                    A visual forecast of expected monthly revenue based on historical conversion data.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={forecastChartConfig} className="h-72 w-full">
                    <BarChart accessibilityLayer data={forecastData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="month"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                        />
                         <YAxis
                            tickFormatter={(value) => `₹${value / 1000}k`}
                         />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dashed" />}
                        />
                        <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    </div>
  );
}
