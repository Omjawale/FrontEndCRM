"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LeadStatus as LeadStatusType, LeadV2 } from "@/lib/types";
import { Phone, Handshake, Trophy, UserRoundX, CirclePlus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getLeads } from "@/lib/data";

const statusIcons: Record<LeadStatusType, React.ReactNode> = {
  New: <CirclePlus className="h-6 w-6 text-primary" />,
  "Not-Contacted": <Phone className="h-6 w-6 text-yellow-500" />,
  Interested: <Handshake className="h-6 w-6 text-orange-500" />,
  Closed: <Trophy className="h-6 w-6 text-green-500" />,
  Rejected: <UserRoundX className="h-6 w-6 text-red-500" />,
};

const statuses: LeadStatusType[] = ["New", "Not-Contacted", "Interested", "Closed", "Rejected"];

export function LeadStatus() {
  const [isLoading, setIsLoading] = useState(true);
  const [leads, setLeads] = useState<LeadV2[]>([]);

  useEffect(() => {
    setIsLoading(true);
    getLeads()
      .then(setLeads)
      .catch((err) => console.error("Failed to fetch leads for status:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const leadCounts = useMemo(() => {
    const counts = statuses.reduce(
      (acc, status) => {
        acc[status] = 0;
        return acc;
      },
      {} as Record<LeadStatusType, number>
    );

    for (const lead of leads) {
      if (lead.stage in counts) {
        counts[lead.stage as LeadStatusType]++;
      }
    }
    return counts;
  }, [leads]);

  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-5">
      {statuses.map((status) => (
        <Card key={status}>
           <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{status.replace("-", " ")}</CardTitle>
            {statusIcons[status]}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-9 w-16" />
            ) : (
              <p className="text-3xl font-bold">{leadCounts[status]}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

    