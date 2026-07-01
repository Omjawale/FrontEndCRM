"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Employee, Role, Branch, LeadV2, Target, Incentive } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

const stageColors: Record<LeadV2['stage'], string> = {
  New: "bg-blue-100 text-blue-800 border-blue-200",
  "Not-Contacted": "bg-yellow-100 text-yellow-800 border-yellow-200",
  Interested: "bg-orange-100 text-orange-800 border-orange-200",
  Closed: "bg-green-100 text-green-800 border-green-200",
  Rejected: "bg-red-100 text-red-800 border-red-200",
};


function EmployeeDetailSkeleton() {
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <Skeleton className="h-8 w-24" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardContent className="pt-6 flex flex-col items-center gap-4">
                            <Skeleton className="h-24 w-24 rounded-full" />
                            <div className="text-center space-y-1">
                                <Skeleton className="h-6 w-40" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-4/5" />
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-4/5" />
                           <Skeleton className="h-4 w-full" />
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                         <CardHeader>
                            <CardTitle>Performance Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                             <Skeleton className="h-20 w-full" />
                             <Skeleton className="h-20 w-full" />
                        </CardContent>
                    </Card>
                    <Card>
                         <CardHeader>
                            <CardTitle>Assigned Leads</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Stage</TableHead>
                                        <TableHead>Created On</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {Array.from({length: 3}).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default function EmployeeDetailPage() {
  const { employeeId } = useParams();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [assignedLeads, setAssignedLeads] = useState<LeadV2[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    setEmployee(null);
    setAssignedLeads([]);
    setTimeout(() => setIsLoading(false), 300);
  }, [employeeId]);

  const performanceSummary = useMemo(() => {
    if(!assignedLeads) return { totalLeads: 0, closedDeals: 0 };
    return {
        totalLeads: assignedLeads.length,
        closedDeals: assignedLeads.filter(l => l.stage === 'Closed').length
    }
  }, [assignedLeads]);

  if (isLoading) {
    return <EmployeeDetailSkeleton />;
  }

  if (!employee) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 text-center">
        <p>Employee not found.</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      <Button variant="outline" onClick={() => router.push('/master')} className="gap-2">
        <ArrowLeft />
        Back to Masters
      </Button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardContent className="pt-6 flex flex-col items-center gap-4">
                    <Avatar className="h-24 w-24">
                        <AvatarImage src={employee.photoUrl} />
                        <AvatarFallback className="text-3xl">{employee.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                        <h1 className="text-2xl font-bold">{employee.name}</h1>
                        <p className="text-muted-foreground">{employee.roleId || 'N/A'}</p>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <div className="flex justify-between"><strong>Employee ID:</strong> <span>{employee.empId}</span></div>
                    <div className="flex justify-between"><strong>Branch:</strong> <span>{employee.branchId || 'N/A'}</span></div>
                    <div className="flex justify-between"><strong>Gender:</strong> <span>{employee.gender}</span></div>
                    <div className="flex justify-between"><strong>Mobile:</strong> <span>{employee.mobile}</span></div>
                    <div className="flex justify-between"><strong>Official Email:</strong> <span>{employee.officialEmail}</span></div>
                    <div className="flex justify-between"><strong>Reporting To:</strong> <span>{employee.reportingTo || 'N/A'}</span></div>
                    <div className="flex justify-between"><strong>Target:</strong> <span>{employee.targetId || 'N/A'}</span></div>
                    <div className="flex justify-between"><strong>Incentive:</strong> <span>{employee.incentiveId || 'N/A'}</span></div>
                </CardContent>
            </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <div className="bg-muted/50 p-4 rounded-lg text-center">
                        <p className="text-3xl font-bold">{performanceSummary.totalLeads}</p>
                        <p className="text-sm text-muted-foreground">Total Assigned Leads</p>
                    </div>
                     <div className="bg-muted/50 p-4 rounded-lg text-center">
                        <p className="text-3xl font-bold">{performanceSummary.closedDeals}</p>
                        <p className="text-sm text-muted-foreground">Closed Deals</p>
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Assigned Leads</CardTitle>
                    <CardDescription>
                        Showing all leads currently assigned to {employee.name}.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Lead Name</TableHead>
                                <TableHead>Stage</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Created On</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assignedLeads && assignedLeads.length > 0 ? (
                                assignedLeads.map(lead => (
                                    <TableRow key={lead.id}>
                                        <TableCell>
                                            <Link href={`/leads/${lead.id}`} className="font-medium text-primary hover:underline">
                                                {lead.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                             <Badge variant="outline" className={`font-semibold ${stageColors[lead.stage]}`}>
                                                {lead.stage}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{lead.amount ? `₹${lead.amount.toLocaleString('en-IN')}`: 'N/A'}</TableCell>
                                        <TableCell>{format(new Date(lead.createdOn), "dd MMM, yyyy")}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">No leads assigned to this employee.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

    