
"use client";

import type { Employee } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { useMemo } from "react";

interface AttendanceReportProps {
    employees: Employee[] | null;
    isLoading: boolean;
}

const statusColors: Record<string, string> = {
    Present: "bg-green-100 text-green-800",
    Late: "bg-yellow-100 text-yellow-800",
    Absent: "bg-red-100 text-red-800"
};

export function AttendanceReport({ employees, isLoading }: AttendanceReportProps) {

    const attendanceData = useMemo(() => {
        if (!employees) return [];
        // This is mock data generation logic. In a real app, you'd fetch this from a 'punches' collection.
        return employees.map(emp => {
            const roll = Math.random();
            if (roll < 0.1) return { date: "2024-07-22", employee: emp.name, clockIn: "N/A", clockOut: "N/A", totalHours: "0h 0m", status: "Absent" };
            const isLate = Math.random() < 0.2;
            const clockInHour = isLate ? "09" : "08";
            const clockInMin = isLate ? Math.floor(Math.random() * 45) + 15 : Math.floor(Math.random() * 60);
            return {
                date: "2024-07-22",
                employee: emp.name,
                clockIn: `${clockInHour}:${clockInMin.toString().padStart(2, '0')} AM`,
                clockOut: `06:0${Math.floor(Math.random() * 10)} PM`,
                totalHours: isLate ? '8h 45m' : '9h 3m',
                status: isLate ? 'Late' : 'Present'
            }
        });
    }, [employees]);

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </CardHeader>
                <CardContent>
                     <div className="mb-6">
                        <Skeleton className="h-6 w-40 mb-2" />
                        <Skeleton className="h-40 w-full" />
                    </div>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                {Array.from({length: 6}).map((_,i) => <TableHead key={i}><Skeleton className="h-5 w-20" /></TableHead>)}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({length: 4}).map((_, i) => (
                                <TableRow key={i}>
                                     {Array.from({length: 6}).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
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
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Attendance Report</CardTitle>
                    <CardDescription>
                        Daily timesheet summary for all employees.
                    </CardDescription>
                </div>
                <Button variant="outline" size="sm"><FileDown className="mr-2 h-4 w-4" />Export</Button>
            </CardHeader>
            <CardContent>
                <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Monthly Heatmap</h3>
                    <div className="h-40 flex items-center justify-center text-muted-foreground bg-muted/20 rounded-lg">
                        <p>Monthly attendance heatmap will be displayed here.</p>
                    </div>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Employee</TableHead>
                            <TableHead>Clock In</TableHead>
                            <TableHead>Clock Out</TableHead>
                            <TableHead>Total Hours</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {attendanceData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    No attendance data available.
                                </TableCell>
                            </TableRow>
                        ) : (
                            attendanceData.map((row, index) => (
                                <TableRow key={index}>
                                    <TableCell>{row.date}</TableCell>
                                    <TableCell className="font-medium">{row.employee}</TableCell>
                                    <TableCell>{row.clockIn}</TableCell>
                                    <TableCell>{row.clockOut}</TableCell>
                                    <TableCell>{row.totalHours}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={statusColors[row.status]}>{row.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
