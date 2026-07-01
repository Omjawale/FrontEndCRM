"use client";

import React, { useState, useMemo, useEffect } from "react";
import { DateRange } from "react-day-picker";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LockIcon } from "@/components/ui/lucide";
import { startOfDay, endOfDay, subDays, differenceInDays } from "date-fns";
import { LeadsOverview } from "@/components/reports/leads-overview";
import { AgentPerformance } from "@/components/reports/agent-performance";
import { CallingActivity } from "@/components/reports/calling-activity";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/reports/kpi-card";
import { PipelineForecast } from "@/components/reports/pipeline-forecast";
import { SlaComplianceReport } from "@/components/reports/sla-compliance-report";
import { CommissionReport } from "@/components/reports/commission-report";
import { AttendanceReport } from "@/components/reports/attendance-report";
import { CustomReport } from "@/components/reports/custom-report";
import { ReportHeader } from "@/components/reports/report-header";
import { LeadV2, Employee, Call } from "@/lib/types";

const reportCategories = [
  {
    name: "Leads",
    reports: ["Leads Overview", "Lead Source Analysis", "Conversion Funnel", "Follow-up & SLA"],
  },
  { name: "Calling", reports: ["Calling Activity"] },
  { name: "Agents", reports: ["Agent Performance"] },
  { name: "Finance", reports: ["Pipeline & Forecast", "Commission Report"] },
  { name: "HR", reports: ["Attendance Report"] },
  { name: "Custom", reports: ["My Saved Report"] },
];

function KpiSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6">
        {Array.from({length: 6}).map((_, i) => (
             <Card key={i}>
                <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                    <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-3 w-28 mt-1" />
                </CardContent>
            </Card>
        ))}
    </div>
  )
}

export default function ReportPage() {
  const [activeReport, setActiveReport] = useState("Leads Overview");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const [leads, setLeads] = useState<LeadV2[] | null>(null);
  const [previousPeriodLeads, setPreviousPeriodLeads] = useState<LeadV2[] | null>(null);
  const [calls, setCalls] = useState<Call[] | null>(null);
  const [prevCalls, setPrevCalls] = useState<Call[] | null>(null);
  const [employees, setEmployees] = useState<Employee[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Set initial date range on component mount for client-side rendering
    if(!dateRange) {
        handleReset();
    }
  }, []);

  const handleReset = () => {
    const initialDate = {
      from: subDays(new Date(), 6),
      to: new Date(),
    };
    setDateRange(initialDate);
  }

  const { previousDateRange } = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) {
      return { previousDateRange: undefined };
    }
    const diff = differenceInDays(dateRange.to, dateRange.from);
    const prevTo = subDays(dateRange.from, 1);
    const prevFrom = subDays(prevTo, diff);
    return { previousDateRange: { from: prevFrom, to: prevTo }};
  }, [dateRange]);

  useEffect(() => {
    setIsLoading(true);
    setEmployees([]);
    setLeads([]);
    setCalls([]);
    setPreviousPeriodLeads([]);
    setPrevCalls([]);
    setTimeout(() => setIsLoading(false), 300);
  }, [dateRange, previousDateRange]);


  const kpiData = useMemo(() => {
    const currentLeads = leads || [];
    const prevLeads = previousPeriodLeads || [];
    const currentCalls = calls || [];
    const prevPeriodCalls = prevCalls || [];

    const newLeadsCount = currentLeads.length;
    const prevNewLeadsCount = prevLeads.length;
    
    const convertedLeads = currentLeads.filter(l => l.stage === 'Closed').length;
    const prevConvertedLeads = prevLeads.filter(l => l.stage === 'Closed').length;

    const conversionRate = newLeadsCount > 0 ? (convertedLeads / newLeadsCount) * 100 : 0;
    const prevConversionRate = prevNewLeadsCount > 0 ? (prevConvertedLeads / prevNewLeadsCount) * 100 : 0;

    const mtdRevenue = currentLeads.filter(l => l.stage === 'Closed').reduce((sum, l) => sum + (l.amount || 0), 0);
    const prevMtdRevenue = prevLeads.filter(l => l.stage === 'Closed').reduce((sum, l) => sum + (l.amount || 0), 0);
    
    const callsMadeCount = currentCalls.length;
    const prevCallsMadeCount = prevPeriodCalls.length;
    
    const currentTotalDuration = currentCalls.reduce((sum, c) => sum + c.duration, 0);
    const avgCallDuration = callsMadeCount > 0 ? currentTotalDuration / callsMadeCount : 0;

    const prevTotalDuration = prevPeriodCalls.reduce((sum, c) => sum + c.duration, 0);
    const prevAvgCallDuration = prevCallsMadeCount > 0 ? prevTotalDuration / prevCallsMadeCount : 0;

    const calculateChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? "+100%" : "+0.0%";
        const change = ((current - previous) / previous) * 100;
        return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
    }
    
    const formatDuration = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return `${m}m ${s}s`;
    }

    return {
        totalLeads: { value: newLeadsCount, change: calculateChange(newLeadsCount, prevNewLeadsCount) },
        newLeads: { value: newLeadsCount, change: calculateChange(newLeadsCount, prevNewLeadsCount) },
        conversionRate: { value: `${conversionRate.toFixed(1)}%`, change: calculateChange(conversionRate, prevConversionRate) },
        mtdRevenue: { value: `₹${(mtdRevenue / 1000).toFixed(1)}k`, change: calculateChange(mtdRevenue, prevMtdRevenue) },
        callsMade: { value: callsMadeCount.toString(), change: calculateChange(callsMadeCount, prevCallsMadeCount) },
        avgCallDuration: { value: formatDuration(avgCallDuration), change: calculateChange(avgCallDuration, prevAvgCallDuration) }
    };
  }, [leads, previousPeriodLeads, calls, prevCalls]);

  const renderReportContent = () => {
    switch(activeReport) {
        case "Leads Overview":
            return <LeadsOverview leads={leads} isLoading={isLoading} />;
        case "Agent Performance":
            return <AgentPerformance leads={leads} employees={employees} isLoading={isLoading} />;
        case "Calling Activity":
            return <CallingActivity calls={calls} employees={employees} isLoading={isLoading}/>;
        case "Pipeline & Forecast":
            return <PipelineForecast leads={leads} isLoading={isLoading} />;
        case "Follow-up & SLA":
            return <SlaComplianceReport leads={leads} isLoading={isLoading} />;
        case "Commission Report":
            return <CommissionReport leads={leads} employees={employees} isLoading={isLoading} />;
        case "Attendance Report":
            return <AttendanceReport employees={employees} isLoading={isLoading} />;
        case "My Saved Report":
            return <CustomReport />;
        default:
            return (
                <Card>
                    <CardHeader>
                        <CardTitle>{activeReport}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-96 flex items-center justify-center text-muted-foreground bg-muted/20 rounded-lg">
                            <p>Report content for &quot;{activeReport}&quot; will be displayed here.</p>
                        </div>
                    </CardContent>
                </Card>
            );
    }
  };


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <h2 className="text-lg font-semibold tracking-tight p-2">Reports</h2>
        </SidebarHeader>
        <ScrollArea className="flex-1">
          <SidebarContent>
            {reportCategories.map((category) => (
              <SidebarGroup key={category.name}>
                <SidebarGroupLabel>{category.name}</SidebarGroupLabel>
                <SidebarMenu>
                  {category.reports.map((report) => (
                    <SidebarMenuItem key={report}>
                      <SidebarMenuButton
                        isActive={activeReport === report}
                        onClick={() => setActiveReport(report)}
                      >
                        {report}
                        {report === "Commission Report" && <LockIcon />}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </SidebarContent>
        </ScrollArea>
      </Sidebar>
      <SidebarInset>
        <ReportHeader onDateChange={setDateRange} onReset={handleReset} />
        <main className="flex-1 p-4 md:p-6 overflow-auto">
        {isLoading ? <KpiSkeleton /> : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6">
                <KpiCard title="Total Leads" value={kpiData.totalLeads.value.toString()} change={kpiData.totalLeads.change} chartData={[5,3,6,4,8,7,9]} />
                <KpiCard title="New Leads" value={kpiData.newLeads.value.toString()} change={kpiData.newLeads.change} chartData={[8,7,6,8,5,6,4]} />
                <KpiCard title="Conversion Rate" value={kpiData.conversionRate.value} change={kpiData.conversionRate.change} chartData={[3,4,4,5,6,7,7]} />
                <KpiCard title="MTD Revenue" value={kpiData.mtdRevenue.value} change={kpiData.mtdRevenue.change} chartData={[4,5,6,7,8,9,10]} />
                <KpiCard title="Calls Made" value={kpiData.callsMade.value.toString()} change={kpiData.callsMade.change} chartData={[5,6,5,7,8,7,8]} />
                <KpiCard title="Avg Call Duration" value={kpiData.avgCallDuration.value} change={kpiData.avgCallDuration.change} chartData={[6,5,6,5,4,5,6]} />
            </div>
        )}
        
        {renderReportContent()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

    