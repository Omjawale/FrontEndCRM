"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "../ui/scroll-area";
import type { LeadV2, Employee } from "@/lib/types";
import { getLeads, getEmployees } from "@/lib/data";


export function Leaderboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [leads, setLeads] = useState<LeadV2[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([getLeads(), getEmployees()])
      .then(([leadsData, employeesData]) => {
        setLeads(leadsData);
        setEmployees(employeesData);
      })
      .catch((err) => console.error("Failed to fetch leaderboard data:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const salesLeaderboard = useMemo(() => {
    if (!employees || !leads) return [];

    const employeeMap = new Map(employees.map(emp => [emp.name, emp]));
    const salesByPerson: Record<string, { name: string; totalSales: number; id: string; avatar: string; }> = {};

    employees.forEach(emp => {
        salesByPerson[emp.name] = {
            name: emp.name,
            totalSales: 0,
            id: emp.id,
            avatar: emp.name.split(' ').map(n => n[0]).join('')
        };
    });
    
    leads.forEach((lead) => {
      if (lead.stage === "Closed" && lead.assignTo && salesByPerson[lead.assignTo]) {
        salesByPerson[lead.assignTo].totalSales += lead.amount || 0;
      }
    });

    const sortedSales = Object.values(salesByPerson)
      .filter(person => person.totalSales > 0)
      .sort((a, b) => b.totalSales - a.totalSales)
      .map((person, index) => ({
        ...person,
        rank: index + 1,
      }));
      
    return sortedSales;

  }, [employees, leads]);
  
  const formatCurrency = (amount: number) => {
     return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>Leader Board</CardTitle>
        <CardDescription>Top performers this month based on sales amount.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <ScrollArea className="h-72">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Sales Person</TableHead>
                <TableHead className="text-right">Sales</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-6 w-6 rounded-full" /></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-24" /></div></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))}
              {!isLoading && salesLeaderboard && salesLeaderboard.map((person) => (
                <TableRow key={person.id}>
                  <TableCell>
                    <Badge
                      variant={person.rank === 1 ? "default" : "secondary"}
                      className="flex h-6 w-6 items-center justify-center rounded-full p-0"
                    >
                      {person.rank === 1 ? (
                        <Crown className="h-4 w-4 text-white" />
                      ) : (
                        person.rank
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`/avatars/${person.id}.png`}
                          alt={person.name}
                        />
                        <AvatarFallback>{person.avatar}</AvatarFallback>
                      </Avatar>
                      <span>{person.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(person.totalSales)}
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && (!salesLeaderboard || salesLeaderboard.length === 0) && (
                  <TableRow>
                      <TableCell colSpan={3} className="text-center h-24">No sales data available.</TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

    