"use client"

import { LeadStatus } from "@/components/dashboard/lead-status";
import { Leaderboard } from "@/components/dashboard/leaderboard";
import { TargetMonitor } from "@/components/dashboard/target-monitor";
import { TeamStatus } from "@/components/dashboard/team-status";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import React, { Suspense } from 'react';

function DashboardSkeleton() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-6 md:gap-8 md:p-8">
      {/* LeadStatus Skeleton */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
               <Skeleton className="h-4 w-24" />
               <Skeleton className="h-8 w-8 rounded-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-9 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      {/* Lower section skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4 md:gap-8">
        <div className="lg:col-span-3">
             <Card className="h-full">
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2">
            <Card className="h-full">
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-4 flex flex-col items-center">
                  <Skeleton className="h-40 w-full" />
                  <Skeleton className="h-4 w-32" />
                   <Skeleton className="h-4 w-36" />
                </CardContent>
            </Card>
        </div>
         <div className="lg:col-span-2">
            <Card className="h-full">
                <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48 mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}


export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <main className="flex flex-1 flex-col gap-6 p-6 md:gap-8 md:p-8 animate-fade-in">
          <>
            <LeadStatus />
            <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 md:gap-8">
                <div className="lg:col-span-3">
                    <Leaderboard />
                </div>
                <div className="lg:col-span-2">
                    <TargetMonitor />
                </div>
                <div className="lg:col-span-2">
                    <TeamStatus />
                </div>
            </div>
          </>
      </main>
    </Suspense>
  );
}
