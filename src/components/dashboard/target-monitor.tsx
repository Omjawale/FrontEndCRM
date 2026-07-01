"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { LeadV2 } from "@/lib/types";
import { getLeads } from "@/lib/data";

function Speedometer({ value }: { value: number }) {
  const percentage = Math.max(0, Math.min(100, value));
  const rotation = (percentage / 100) * 180; // 0 (0%) to 180 (100%) degrees

  return (
    <svg width="100%" height="100%" viewBox="0 0 200 120" className="overflow-visible">
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="hsl(var(--foreground))" floodOpacity="0.1" />
        </filter>
        <linearGradient id="progressGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(var(--chart-2))" />
          <stop offset="60%" stopColor="hsl(var(--chart-1))" />
          <stop offset="100%" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>

      {/* Background Arc */}
      <path
        d="M 20 100 A 80 80 0 0 1 180 100"
        stroke="hsl(var(--muted))"
        strokeWidth="16"
        fill="none"
        strokeLinecap="round"
        filter="url(#shadow)"
      />

       {/* Progress Arc */}
      <path
        d="M 20 100 A 80 80 0 0 1 180 100"
        stroke="url(#progressGradient)"
        strokeWidth="16"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${(percentage / 100) * Math.PI * 80}, ${Math.PI * 80}`}
        className="transition-all duration-700 ease-out"
      />

       {/* Ticks */}
       <g stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinecap="round" opacity="0.6">
        {/* 0% tick */}
        <line x1="20" y1="90" x2="20" y2="80" transform="rotate(-90 20 100)" />
        {/* 25% tick */}
        <line x1="43.43" y1="43.43" x2="50.5" y2="50.5" transform="rotate(-45 100 100)" />
        {/* 50% tick */}
        <line x1="100" y1="15" x2="100" y2="25" />
        {/* 75% tick */}
        <line x1="156.57" y1="43.43" x2="149.5" y2="50.5" transform="rotate(45 100 100)" />
        {/* 100% tick */}
        <line x1="180" y1="90" x2="180" y2="80" transform="rotate(90 180 100)" />
      </g>

       {/* Labels */}
       <g fill="hsl(var(--muted-foreground))" className="text-xs font-medium">
        <text x="10" y="115" textAnchor="middle">0</text>
        <text x="100" y="10" textAnchor="middle">50</text>
        <text x="190" y="115" textAnchor="middle">100</text>
       </g>

      {/* Needle */}
      <g transform={`rotate(${rotation} 100 100)`} style={{ transition: 'transform 0.7s ease-out' }} filter="url(#shadow)">
        <path d="M 100 95 L 95 30 C 95 25 105 25 105 30 L 100 95 Z" fill="hsl(var(--foreground))" />
        <circle cx="100" cy="100" r="5" fill="hsl(var(--foreground))" />
      </g>
    </svg>
  );
}


export function TargetMonitor() {
  const [isLoading, setIsLoading] = useState(true);
  const [leads, setLeads] = useState<LeadV2[]>([]);

  useEffect(() => {
    setIsLoading(true);
    getLeads()
      .then(setLeads)
      .catch((err) => console.error("Failed to fetch target data:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const {
    completedTarget,
    totalTarget,
    remainingTarget,
    percentage,
    earned,
    potential,
  } = useMemo(() => {
    if (isLoading || !leads) { // Return 0 if data is loading
      return {
        completedTarget: 0,
        totalTarget: 20, // Set a default target
        remainingTarget: 20,
        percentage: 0,
        earned: 0,
        potential: 0,
      };
    }

    const closedLeads = leads.filter((l) => l.stage === "Closed");
    const openLeads = leads.filter(
      (l) => l.stage !== "Closed" && l.stage !== "Rejected"
    );

    const completed = closedLeads.length;
    // Set a dynamic but simple target. E.g., half the total leads, or a minimum of 20.
    const total = Math.max(20, Math.ceil(leads.length / 2));
    const remaining = Math.max(0, total - completed);
    let percent = total > 0 ? (completed / total) * 100 : 0;
    if (percent > 100) percent = 100;
    
    // Calculate incentive based on a 2% commission rate of the deal value
    const earnedValue = closedLeads.reduce((sum, lead) => sum + (lead.amount || 0), 0);
    const earnedIncentive = earnedValue * 0.02;

    const potentialValue = openLeads.reduce((sum, lead) => sum + (lead.amount || 0), 0);
    const potentialIncentive = potentialValue * 0.02;

    return {
      completedTarget: completed,
      totalTarget: total,
      remainingTarget: remaining,
      percentage: percent,
      earned: earnedIncentive,
      potential: potentialIncentive,
    };
  }, [leads, isLoading]);
  
  const formatCurrencyShorthand = (amount: number) => {
    if (amount >= 100000) {
        return `₹${(amount / 100000).toFixed(1)}L`;
    }
    if (amount >= 1000) {
        return `₹${(amount / 1000).toFixed(1)}k`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  const formatCount = (amount: number) => {
      return new Intl.NumberFormat('en-IN').format(amount);
  }
  
  const progressTextColor = useMemo(() => {
    if (percentage > 95) return 'text-green-500';
    if (percentage > 70) return 'text-blue-500';
    if (percentage > 40) return 'text-orange-500';
    return 'text-foreground';
  }, [percentage])

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-center">Target & Incentive</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="relative h-32 w-full max-w-xs">
          <Speedometer value={percentage} />
        </div>
         <div className="mt-4 w-full text-center">
             {isLoading ? (
                <div className="flex flex-col items-center gap-1">
                    <Skeleton className="h-7 w-12" />
                    <Skeleton className="h-4 w-24" />
                </div>
             ) : (
                <>
                  <p className={`text-3xl font-bold transition-colors ${progressTextColor}`}>{completedTarget}</p>
                  <p className="text-xs text-muted-foreground -mt-1">Leads Closed of {totalTarget}</p>
                </>
             )}
        </div>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-4 pt-4">
        <div className="rounded-lg border bg-card p-3 text-center shadow-sm">
          <p className="text-sm text-muted-foreground">Earned</p>
           {isLoading ? <Skeleton className="h-6 w-20 mx-auto mt-1" /> : <p className="text-lg font-bold">{formatCurrencyShorthand(earned)}</p>}
        </div>
        <div className="rounded-lg border bg-card p-3 text-center shadow-sm">
          <p className="text-sm text-muted-foreground">Potential</p>
          {isLoading ? <Skeleton className="h-6 w-20 mx-auto mt-1" /> : <p className="text-lg font-bold">{formatCurrencyShorthand(potential)}</p>}
        </div>
      </CardFooter>
    </Card>
  );
}

    