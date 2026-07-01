
"use client";

import { useMemo } from "react";
import type { Employee, LeadV2 } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, MessageSquare, UserPlus, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";


interface AgentPerformanceProps {
  leads: LeadV2[] | null;
  employees: Employee[] | null;
  isLoading: boolean;
}

interface AgentMetric {
    id: string;
    name: string;
    avatar: string;
    leadsAssigned: number;
    converted: number;
    conversionRate: number;
    revenue: number;
    contacted: number;
    followUps: number;
    avgCallDuration: string;
    attendance: number;
}

function AgentPerformanceSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-64 mt-2" />
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            {Array.from({length: 10}).map((_,i) => <TableHead key={i}><Skeleton className="h-5 w-20" /></TableHead>)}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Array.from({length: 4}).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-5 rounded-full" /></TableCell>
                                <TableCell><div className="flex items-center gap-2"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-5 w-24" /></div></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                 </Table>
            </CardContent>
        </Card>
    )
}

export function AgentPerformance({ leads, employees, isLoading }: AgentPerformanceProps) {

  const leaderboardData = useMemo((): AgentMetric[] => {
    if (!employees || !leads) return [];

    const agentMetrics: Record<string, AgentMetric> = {};

    employees.forEach(emp => {
        agentMetrics[emp.name] = {
            id: emp.id,
            name: emp.name,
            avatar: emp.name.split(' ').map(n => n[0]).join(''),
            leadsAssigned: 0,
            converted: 0,
            conversionRate: 0,
            revenue: 0,
            contacted: 0,
            followUps: 0,
            avgCallDuration: "N/A",
            attendance: 98 // Placeholder
        };
    });

    leads.forEach(lead => {
        if(lead.assignTo && agentMetrics[lead.assignTo]) {
            agentMetrics[lead.assignTo].leadsAssigned++;
            if(lead.stage === 'Closed') {
                agentMetrics[lead.assignTo].converted++;
                agentMetrics[lead.assignTo].revenue += lead.amount || 0;
            }
             if(lead.stage !== 'New' && lead.stage !== 'Not-Contacted') {
                agentMetrics[lead.assignTo].contacted++;
            }
        }
    });

    Object.values(agentMetrics).forEach(agent => {
        agent.conversionRate = agent.leadsAssigned > 0 ? (agent.converted / agent.leadsAssigned) * 100 : 0;
        // Placeholder logic for follow-ups
        agent.followUps = Math.floor(agent.contacted * 1.5);
    });

    return Object.values(agentMetrics).sort((a, b) => b.revenue - a.revenue);

  }, [employees, leads]);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  if(isLoading) {
    return <AgentPerformanceSkeleton />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agent Performance</CardTitle>
        <CardDescription>Leaderboard sorted by revenue generated in the selected period.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Rank</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Contacted</TableHead>
                    <TableHead>Converted</TableHead>
                    <TableHead>Follow-ups</TableHead>
                    <TableHead>Conversion %</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Avg. Call</TableHead>
                    <TableHead>Attendance %</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {leaderboardData.map((agent, index) => (
                    <TableRow key={agent.id}>
                        <TableCell>
                            <Button variant="ghost" size="icon"><ChevronDown className="h-4 w-4" /></Button>
                        </TableCell>
                        <TableCell>
                            <Badge variant={index < 3 ? "default" : "secondary"}>{index + 1}</Badge>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={`/avatars/${agent.id}.png`} />
                                    <AvatarFallback>{agent.avatar}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{agent.name}</span>
                            </div>
                        </TableCell>
                        <TableCell>{agent.leadsAssigned}</TableCell>
                        <TableCell>{agent.contacted}</TableCell>
                        <TableCell>{agent.converted}</TableCell>
                        <TableCell>{agent.followUps}</TableCell>
                        <TableCell>{agent.conversionRate.toFixed(1)}%</TableCell>
                        <TableCell>{formatCurrency(agent.revenue)}</TableCell>
                        <TableCell>{agent.avgCallDuration}</TableCell>
                        <TableCell>{agent.attendance}%</TableCell>
                        <TableCell className="text-right">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem>
                                        <MessageSquare className="mr-2 h-4 w-4" />
                                        Message Agent
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        <UserPlus className="mr-2 h-4 w-4" />
                                        Assign Leads
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href={`/master/employees/${agent.id}`}>View Details</Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        {leaderboardData.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
                No agent performance data for the selected period.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
