
"use client";

import { useMemo } from "react";
import type { Employee, LeadV2 } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface CommissionReportProps {
    leads: LeadV2[] | null;
    employees: Employee[] | null;
    isLoading: boolean;
}

interface CommissionData {
    agent: string;
    month: string;
    gross: number;
    commissionRate: string;
    commissionAmount: number;
    adjustments: number;
    netPayout: number;
    status: 'Paid' | 'Pending';
}

const statusColors: Record<string, string> = {
    Paid: "bg-green-100 text-green-800",
    Pending: "bg-yellow-100 text-yellow-800",
    Failed: "bg-red-100 text-red-800"
}

export function CommissionReport({ leads, employees, isLoading }: CommissionReportProps) {
    
    const commissionData = useMemo((): CommissionData[] => {
        if (!leads || !employees) return [];

        const agentSales: Record<string, number> = {};
        
        leads.forEach(lead => {
            if (lead.stage === 'Closed' && lead.assignTo) {
                agentSales[lead.assignTo] = (agentSales[lead.assignTo] || 0) + (lead.amount || 0);
            }
        });

        return employees.map(emp => {
            const gross = agentSales[emp.name] || 0;
            const rate = gross > 200000 ? 0.05 : 0.045; // 5% or 4.5%
            const commission = gross * rate;
            
            return {
                agent: emp.name,
                month: 'June 2024', // Placeholder
                gross,
                commissionRate: `${(rate * 100).toFixed(1)}%`,
                commissionAmount: commission,
                adjustments: 0, // Placeholder
                netPayout: commission,
                status: 'Pending'
            }
        }).filter(data => data.gross > 0);

    }, [leads, employees]);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

    if (isLoading) {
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
                                {Array.from({length: 9}).map((_,i) => <TableHead key={i}><Skeleton className="h-5 w-20" /></TableHead>)}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({length: 4}).map((_, i) => (
                                <TableRow key={i}>
                                     {Array.from({length: 9}).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Commission Report</CardTitle>
                <CardDescription>
                    Breakdown of agent commissions for the selected period.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Agent</TableHead>
                            <TableHead>Month</TableHead>
                            <TableHead>Gross Revenue</TableHead>
                            <TableHead>Commission %</TableHead>
                            <TableHead>Commission Amount</TableHead>
                            <TableHead>Adjustments</TableHead>
                            <TableHead>Net Payout</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {commissionData.map((row, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-medium">{row.agent}</TableCell>
                                <TableCell>{row.month}</TableCell>
                                <TableCell>{formatCurrency(row.gross)}</TableCell>
                                <TableCell>{row.commissionRate}</TableCell>
                                <TableCell>{formatCurrency(row.commissionAmount)}</TableCell>
                                <TableCell className={row.adjustments < 0 ? 'text-red-600' : ''}>{formatCurrency(row.adjustments)}</TableCell>
                                <TableCell className="font-medium">{formatCurrency(row.netPayout)}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={statusColors[row.status]}>{row.status}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem>Mark as Paid</DropdownMenuItem>
                                            <DropdownMenuItem>Generate Payslip PDF</DropdownMenuItem>
                                            <DropdownMenuItem>Export for Payroll</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                 {commissionData.length === 0 && (
                    <div className="text-center py-16 text-muted-foreground">
                        No commission data for the selected period.
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}
