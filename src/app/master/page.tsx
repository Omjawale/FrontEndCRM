"use client";

import React, { useState, useMemo, useEffect, DragEvent } from "react";
import dynamic from 'next/dynamic';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Branch, Target, Incentive, Role, Employee, Product, LeadStage, RolePermissions, LeadAssignmentRule, Template } from "@/lib/types";
import { Edit, Trash2, Eye, Search, LockIcon, GripVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const BranchForm = dynamic(() => import('@/components/forms/BranchForm').then(mod => mod.BranchForm), {
    loading: () => <div className="p-8"><Skeleton className="h-48 w-full" /></div>,
    ssr: false
});
const RoleForm = dynamic(() => import('@/components/forms/RoleForm').then(mod => mod.RoleForm), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});
const EmployeeForm = dynamic(() => import('@/components/forms/EmployeeForm').then(mod => mod.EmployeeForm), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});
const TargetForm = dynamic(() => import('@/components/forms/TargetForm').then(mod => mod.TargetForm), {
    loading: () => <div className="p-8"><Skeleton className="h-32 w-full" /></div>,
    ssr: false
});
const IncentiveForm = dynamic(() => import('@/components/forms/IncentiveForm').then(mod => mod.IncentiveForm), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});
const ProductForm = dynamic(() => import('@/components/forms/ProductForm').then(mod => mod.ProductForm), {
    loading: () => <div className="p-8"><Skeleton className="h-32 w-full" /></div>,
    ssr: false
});
const LeadStageForm = dynamic(() => import('@/components/forms/LeadStageForm').then(mod => mod.LeadStageForm), {
    loading: () => <div className="p-8"><Skeleton className="h-24 w-full" /></div>,
    ssr: false
});
const LeadAssignmentForm = dynamic(() => import('@/components/forms/LeadAssignmentForm').then(mod => mod.LeadAssignmentForm), {
    loading: () => <div className="p-8"><Skeleton className="h-48 w-full" /></div>,
    ssr: false
});
const TemplateForm = dynamic(() => import('@/components/forms/TemplateForm').then(mod => mod.TemplateForm), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});


// Branch Components
function BranchTab() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const { toast } = useToast();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setIsFormOpen(true);
  }
  
  const handleDelete = (branchId: string) => {
    setBranches(current => current.filter(b => b.id !== branchId));
    toast({ title: "Branch Deleted", description: "The branch has been deleted." });
  }
  
  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
        setIsFormOpen(isOpen);
        if (!isOpen) setEditingBranch(null);
    }}>
      <div className="space-y-4">
        <div className="flex justify-end">
            <DialogTrigger asChild>
                <Button>Add +</Button>
            </DialogTrigger>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SR</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>City</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Pincode</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-5" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell className="flex space-x-2"><Skeleton className="h-8 w-8 rounded-full" /> <Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                    </TableRow>
                ))
            ) : branches.length > 0 ? ( branches.map((branch, index) => (
              <TableRow key={branch.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{branch.name}</TableCell>
                <TableCell>{branch.address}</TableCell>
                <TableCell>{branch.city}</TableCell>
                <TableCell>{branch.state}</TableCell>
                <TableCell>{branch.pincode}</TableCell>
                <TableCell className="flex space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(branch)}><Edit className="h-4 w-4" /></Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the branch "{branch.name}".
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(branch.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </TableCell>
              </TableRow>
            ))
            ) : (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">No branches created yet.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingBranch ? 'Edit Branch' : 'Add Branch'}</DialogTitle>
        </DialogHeader>
        <BranchForm onFinished={() => setIsFormOpen(false)} branchToEdit={editingBranch}/>
      </DialogContent>
    </Dialog>
  )
}

// Role Components
function RoleTab() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const { toast } = useToast();
    const [roles, setRoles] = useState<Role[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    const filteredRoles = useMemo(() => {
        const dbRoles = roles.filter(role => role.name.toLowerCase() !== 'admin');

        const allRoles: Role[] = [
            { id: 'admin-role', name: 'Admin', createdBy: 'System', permissions: {} as RolePermissions },
            ...dbRoles
        ];
        
        return allRoles.filter(role => role.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [roles, searchTerm]);

    const handleEdit = (role: Role) => {
        setEditingRole(role);
        setIsFormOpen(true);
    }

    const handleDelete = (roleId: string, roleName: string) => {
        if (roleName.toLowerCase() === 'admin') {
            toast({ variant: 'destructive', title: 'Cannot delete Admin role.'});
            return;
        }
        setRoles(current => current.filter(r => r.id !== roleId));
        toast({ title: "Role Deleted" });
    }

    return (
        <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setIsFormOpen(isOpen); if (!isOpen) setEditingRole(null); }}>
             <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                         <h2 className="text-xl font-semibold">ROLES</h2>
                        <DialogTrigger asChild>
                            <Button>+ Create New Role</Button>
                        </DialogTrigger>
                    </div>
                     <div className="relative mt-4">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search..." 
                            className="pl-8" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sr.No</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Created By</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-5 w-5" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                        <TableCell><div className="flex space-x-2"><Skeleton className="h-8 w-8 rounded-full" /> <Skeleton className="h-8 w-8 rounded-full" /></div></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredRoles.length > 0 ? (filteredRoles.map((role, index) => (
                                <TableRow key={role.id}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>{role.name}</TableCell>
                                    <TableCell>{role.createdBy || 'N/A'}</TableCell>
                                    <TableCell>
                                        {role.name.toLowerCase() === 'admin' ? (
                                            <Button variant="ghost" size="icon" disabled title="Admin role is protected">
                                                <LockIcon className="h-4 w-4 text-muted-foreground" />
                                            </Button>
                                        ) : (
                                            <div className="flex space-x-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(role)}><Edit className="h-4 w-4" /></Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button></AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>This will permanently delete the role "{role.name}".</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(role.id, role.name)}>Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">No roles created yet.</TableCell>
                                </TableRow>
                            )
                        }
                        </TableBody>
                    </Table>
                </CardContent>
             </Card>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>{editingRole ? "Edit Role" : "Add Role"}</DialogTitle>
                </DialogHeader>
                <RoleForm onFinished={() => setIsFormOpen(false)} roleToEdit={editingRole} />
            </DialogContent>
        </Dialog>
    )
}


// Employee Components
function EmployeeTab({ onTabChange }: { onTabChange: (value: string) => void }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const { toast } = useToast();
  const router = useRouter();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const isLoading = false;

  const employeeData = useMemo(() => {
    const roleMap = new Map(roles.map(r => [r.id, r.name]));
    
    let allEmployees: (Employee & { roleName?: string })[] = employees.map(e => ({
      ...e,
      roleName: roleMap.get(e.roleId) || "N/A"
    }));
    
    const protectedAdminFromDb = allEmployees.find(e => e.isProtected);
    
    if (!protectedAdminFromDb) {
      const adminPlaceholder: Employee & { roleName?: string } = {
        id: 'admin-placeholder',
        empId: 'EMP000',
        name: 'Admin',
        officialEmail: 'admin@system.com',
        mobile: 'N/A',
        gender: 'Other',
        roleId: 'admin-role',
        roleName: 'Admin',
        status: 'Active',
        branchId: '',
        isProtected: true,
      };
      allEmployees = [adminPlaceholder, ...allEmployees];
    } else {
       allEmployees = allEmployees.map(e => e.id === protectedAdminFromDb.id ? { ...e, isProtected: true, roleName: 'Admin'} : e);
    }
    
    return allEmployees
      .sort((a, b) => (a.isProtected ? -1 : b.isProtected ? 1 : 0))
      .filter(e =>
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (roleFilter === 'All' || (e.roleName && e.roleName.toLowerCase() === roleFilter.toLowerCase()))
      );

  }, [employees, roles, searchTerm, roleFilter]);


  const handleEdit = (employee: Employee) => {
    if (employee.isProtected) return;
    setEditingEmployee(employee);
    setIsFormOpen(true);
  };

  const handleDelete = async (employeeId: string) => {
    const employeeToDelete = employees.find(e => e.id === employeeId);
    if (employeeToDelete?.isProtected) {
      toast({ variant: 'destructive', title: 'Cannot delete the Admin user.' });
      return;
    }
    setEmployees(current => current.filter(e => e.id !== employeeId));
    toast({ title: "Employee Deleted" });
  };

  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setIsFormOpen(isOpen); if (!isOpen) setEditingEmployee(null); }}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">EMPLOYEES</h2>
            <div className="flex items-center gap-2">
              <DialogTrigger asChild>
                <Button>+ Invite Employee</Button>
              </DialogTrigger>
              <Button variant="outline" onClick={() => onTabChange("role")}>Role</Button>
              <Button variant="outline" onClick={() => onTabChange("incentive")}>Incentive Structure</Button>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Roles</SelectItem>
                {roles.map(role => (
                  <SelectItem key={role.id} value={role.name}>{role.name}</SelectItem>
                ))}
                <SelectItem value="Admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Actions</TableHead>
                <TableHead>Id</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Official Email</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="flex space-x-1"><Skeleton className="h-8 w-8" /><Skeleton className="h-8 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><div className="flex items-center gap-2"><Skeleton className="h-6 w-6 rounded-full" /><Skeleton className="h-5 w-24" /></div></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : employeeData.length > 0 ? ( employeeData.map((emp) => (
                <TableRow key={emp.id}>
                  <TableCell className="flex space-x-1">
                    {emp.isProtected ? (
                      <Button variant="ghost" size="icon" disabled title="Admin user is protected">
                        <LockIcon className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    ) : (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(emp)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => router.push(`/master/employees/${emp.id}`)}><Eye className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently delete the employee "{emp.name}".</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(emp.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </TableCell>
                  <TableCell>{emp.empId}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback>{emp.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {emp.name}
                      {emp.isProtected && <LockIcon className="h-4 w-4 text-muted-foreground ml-2" />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={emp.status === 'Active' ? 'default' : 'secondary'} className={emp.status === 'Active' ? 'bg-green-500/20 text-green-700 border-green-400' : ''}>
                      <div className={`h-2 w-2 rounded-full mr-2 ${emp.status === 'Active' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      {emp.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{emp.officialEmail}</TableCell>
                  <TableCell>{emp.mobile}</TableCell>
                  <TableCell>{emp.gender}</TableCell>
                  <TableCell>{emp.roleName}</TableCell>
                </TableRow>
              ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    No employees found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editingEmployee ? 'Edit Employee' : 'Add Employee'}</DialogTitle>
        </DialogHeader>
        <EmployeeForm
          onFinished={() => setIsFormOpen(false)}
          employeeToEdit={editingEmployee}
          employeesCount={employees?.length || 0}
        />
      </DialogContent>
    </Dialog>
  )
}

// Target Components
function TargetTab() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTarget, setEditingTarget] = useState<Target | null>(null);
    const { toast } = useToast();
    const [targets, setTargets] = useState<Target[]>([]);
    const [isLoading, setIsLoading] = useState(false);

  const handleEdit = (target: Target) => {
    setEditingTarget(target);
    setIsFormOpen(true);
  }

  const handleDelete = (targetId: string) => {
    setTargets(current => current.filter(t => t.id !== targetId));
    toast({ title: "Target Deleted", description: "The target has been deleted." });
  }

  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
        setIsFormOpen(isOpen);
        if (!isOpen) setEditingTarget(null);
    }}>
        <div className="space-y-4">
            <div className="flex justify-end">
                <DialogTrigger asChild><Button>Add +</Button></DialogTrigger>
            </div>
            <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>SR</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Based On</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Action</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {isLoading ? (
                     Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-5" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell className="flex space-x-2"><Skeleton className="h-8 w-8 rounded-full" /> <Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                        </TableRow>
                    ))
                ) : targets.length > 0 ? ( targets.map((target, index) => (
                <TableRow key={target.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{target.name}</TableCell>
                    <TableCell>{target.basedOn}</TableCell>
                    <TableCell>{target.value}</TableCell>
                    <TableCell className="flex space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(target)}><Edit className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>This will permanently delete the target "{target.name}".</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(target.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                </TableRow>
                ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">No targets created yet.</TableCell>
                    </TableRow>
                )}
            </TableBody>
            </Table>
        </div>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTarget ? 'Edit Target' : 'Create Target'}</DialogTitle>
          </DialogHeader>
          <TargetForm onFinished={() => setIsFormOpen(false)} targetToEdit={editingTarget} />
        </DialogContent>
    </Dialog>
  )
}

// Incentive Components
function IncentiveTab() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingIncentive, setEditingIncentive] = useState<Incentive | null>(null);
    const { toast } = useToast();
    const [incentives, setIncentives] = useState<Incentive[]>([]);
    const [isLoading, setIsLoading] = useState(false);

  const handleEdit = (incentive: Incentive) => {
    setEditingIncentive(incentive);
    setIsFormOpen(true);
  }

  const handleDelete = (incentiveId: string) => {
    setIncentives(current => current.filter(i => i.id !== incentiveId));
    toast({ title: "Incentive Deleted", description: "The incentive has been deleted." });
  }

  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
        setIsFormOpen(isOpen);
        if (!isOpen) setEditingIncentive(null);
    }}>
        <div className="space-y-4">
            <div className="flex justify-end">
                <DialogTrigger asChild><Button>Add +</Button></DialogTrigger>
            </div>
            <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Criteria Count</TableHead>
                    <TableHead>Team Override</TableHead>
                    <TableHead>Action</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell className="flex space-x-2"><Skeleton className="h-8 w-8 rounded-full" /> <Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                        </TableRow>
                    ))
                ) : incentives.length > 0 ? ( incentives.map((item) => (
                <TableRow key={item.id}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.criteria.length}</TableCell>
                    <TableCell>{item.teamOverride ? `Yes (${item.overrideValue})` : 'No'}</TableCell>
                    <TableCell className="flex space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>This will permanently delete the incentive "{item.name}".</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(item.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                </TableRow>
                ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">No incentives created yet.</TableCell>
                    </TableRow>
                )}
            </TableBody>
            </Table>
        </div>
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle className="sr-only">{editingIncentive ? 'Edit Incentive' : 'Create Incentive'}</DialogTitle>
            </DialogHeader>
            <IncentiveForm onFinished={() => setIsFormOpen(false)} incentiveToEdit={editingIncentive} />
        </DialogContent>
    </Dialog>
  )
}

// Product Components
function ProductsTab() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleDelete = (productId: string) => {
    setProducts(current => current.filter(p => p.id !== productId));
    toast({ title: "Item Deleted" });
  };

  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setIsFormOpen(isOpen); if (!isOpen) setEditingProduct(null); }}>
      <div className="space-y-4">
        <div className="flex justify-end"><DialogTrigger asChild><Button>Add Item +</Button></DialogTrigger></div>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Price</TableHead><TableHead>Description</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell className="flex space-x-2"><Skeleton className="h-8 w-8 rounded-full" /> <Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                </TableRow>
              ))
            ) : products.length > 0 ? ( products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>₹{product.price}</TableCell>
                <TableCell>{product.description}</TableCell>
                <TableCell className="flex space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}><Edit className="h-4 w-4" /></Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete "{product.name}".</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(product.id)}>Delete</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">No items created yet.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DialogContent>
        <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Item" : "Add Item"}</DialogTitle>
        </DialogHeader>
        <ProductForm onFinished={() => setIsFormOpen(false)} productToEdit={editingProduct} />
      </DialogContent>
    </Dialog>
  );
}

function LeadStageTab() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<LeadStage | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const [allStages, setAllStages] = useState<LeadStage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // In a real app, you'd filter on the server or memoize this.
    // For now, filtering the static initial list.
    const initialStages: LeadStage[] = []; 
    const filtered = initialStages.filter(stage => 
        stage.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setAllStages(filtered);
  }, [searchTerm]);
  
  const handleEdit = (stage: LeadStage) => {
    if (!stage.isEditable) return;
    setEditingStage(stage);
    setIsFormOpen(true);
  };
  
  const handleDelete = (stage: LeadStage) => {
    if (!stage.isEditable) return;
    setAllStages(current => current.filter(s => s.id !== stage.id));
    toast({ title: "Stage Deleted" });
  };
  
  const handleDragStart = (e: DragEvent<HTMLTableRowElement>, index: number) => {
    e.dataTransfer.setData("draggedIndex", index.toString());
  };

  const handleDrop = (e: DragEvent<HTMLTableRowElement>, dropIndex: number) => {
    const draggedIndex = parseInt(e.dataTransfer.getData("draggedIndex"), 10);
    const draggedItem = allStages[draggedIndex];

    if (!draggedItem.isEditable || !allStages[dropIndex].isEditable) {
        toast({ variant: 'destructive', title: 'Cannot reorder system stages.' });
        return;
    }
    
    const newStages = [...allStages];
    newStages.splice(draggedIndex, 1);
    newStages.splice(dropIndex, 0, draggedItem);
    
    setAllStages(newStages);
    toast({ title: "Stages Reordered (visual only)" });
  };


  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setIsFormOpen(isOpen); if (!isOpen) setEditingStage(null); }}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">LEAD STATUS</h2>
            <DialogTrigger asChild>
                <Button>+ Create Group</Button>
            </DialogTrigger>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="Search..." 
                className="pl-8"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">SR</TableHead>
                <TableHead>Group Name</TableHead>
                <TableHead className="w-[100px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-5" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><div className="flex items-center gap-2"><Skeleton className="h-8 w-8" /><Skeleton className="h-8 w-8" /></div></TableCell>
                  </TableRow>
                ))
              ) : allStages.length > 0 ? ( allStages.map((stage, index) => (
                <TableRow 
                    key={stage.id}
                    draggable={stage.isEditable}
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragOver={(e) => e.preventDefault()}
                    className={stage.isEditable ? 'cursor-grab' : ''}
                >
                  <TableCell className="flex items-center gap-2">
                    {stage.isEditable && <GripVertical className="h-4 w-4 text-muted-foreground" />}
                    {index + 1}
                  </TableCell>
                  <TableCell>{stage.name}</TableCell>
                  <TableCell>
                    {stage.isEditable ? (
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(stage)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the "{stage.name}" stage.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(stage)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    ) : (
                      <Button variant="ghost" size="icon" disabled>
                        <LockIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    No lead stages found.
                  </TableCell>
                </TableRow>
              )
              }
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingStage ? "Edit Stage" : "Create Stage"}</DialogTitle>
        </DialogHeader>
        <LeadStageForm onFinished={() => setIsFormOpen(false)} stageToEdit={editingStage} />
      </DialogContent>
    </Dialog>
  );
}


function LeadAssignmentTab() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<LeadAssignmentRule | null>(null);
  const [initialStage, setInitialStage] = useState<string | undefined>();
  
  const [rules, setRules] = useState<LeadAssignmentRule[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const employeeMap = useMemo(() => new Map(employees.map(e => [e.id, e.name])), [employees]);
  const productMap = useMemo(() => new Map(products.map(p => [p.id, p.name])), [products]);

  const handleEdit = (rule: LeadAssignmentRule) => {
    setEditingRule(rule);
    setIsFormOpen(true);
  };
  
  const handleDelete = (ruleId: string) => {
    setRules(current => current.filter(r => r.id !== ruleId));
    toast({ title: "Rule Deleted" });
  };

  const handleCreateRule = (stage?: string) => {
    setEditingRule(null);
    setInitialStage(stage);
    setIsFormOpen(true);
  }

  const toast = useToast().toast;

  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setIsFormOpen(isOpen); if (!isOpen) setEditingRule(null); }}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">LEAD ASSIGNMENT RULES</h2>
            <Button onClick={() => handleCreateRule()}>+ Create Rule</Button>
          </div>
           <p className="text-sm text-muted-foreground pt-2">Automate lead distribution by creating rules. When a new lead matches a rule's criteria, it will be automatically assigned to the specified employee.</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Condition: Lead Stage</TableHead>
                <TableHead>Condition: Item</TableHead>
                <TableHead>Action: Assign To</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({length: 3}).map((_,i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell className="text-right"><div className="flex justify-end gap-2"><Skeleton className="h-8 w-8" /><Skeleton className="h-8 w-8" /></div></TableCell>
                </TableRow>
              ))}
              {!isLoading && rules.map(rule => (
                <TableRow key={rule.id}>
                  <TableCell><Badge variant="secondary">{rule.stage}</Badge></TableCell>
                  <TableCell><Badge variant="secondary">{productMap.get(rule.item) || rule.item}</Badge></TableCell>
                  <TableCell>{employeeMap.get(rule.assignTo) || rule.assignTo}</TableCell>
                  <TableCell className="text-right">
                     <Button variant="ghost" size="icon" onClick={() => handleEdit(rule)}><Edit className="h-4 w-4" /></Button>
                     <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently delete this assignment rule.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(rule.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && rules.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">No assignment rules created yet.</TableCell>
                  </TableRow>
               )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
       <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingRule ? "Edit Rule" : "Create Rule"}</DialogTitle>
        </DialogHeader>
        <LeadAssignmentForm onFinished={() => setIsFormOpen(false)} ruleToEdit={editingRule} initialStage={initialStage} />
      </DialogContent>
    </Dialog>
  )
}

function TemplateTab() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setIsFormOpen(true);
  };

  const handleDelete = (templateId: string) => {
    setTemplates(current => current.filter(t => t.id !== templateId));
    toast({ title: "Template Deleted" });
  };

  return (
    <Dialog open={isFormOpen} onOpenChange={(isOpen) => { setIsFormOpen(isOpen); if (!isOpen) setEditingTemplate(null); }}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">EMAIL TEMPLATES</h2>
            <DialogTrigger asChild>
              <Button>+ Create Template</Button>
            </DialogTrigger>
          </div>
          <p className="text-sm text-muted-foreground pt-2">
            Create and manage reusable email templates for your integration workflows.
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template Name</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-2"><Skeleton className="h-8 w-8" /><Skeleton className="h-8 w-8" /></div></TableCell>
                  </TableRow>
                ))
              ) : templates.length > 0 ? (
                templates.map(template => (
                  <TableRow key={template.id}>
                    <TableCell>{template.name}</TableCell>
                    <TableCell>{template.subject}</TableCell>
                    <TableCell>{template.createdBy}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(template)}><Edit className="h-4 w-4" /></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>This action will permanently delete the "{template.name}" template.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(template.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                    No templates created yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingTemplate ? 'Edit Template' : 'Create Template'}</DialogTitle>
        </DialogHeader>
        <TemplateForm onFinished={() => setIsFormOpen(false)} templateToEdit={editingTemplate} />
      </DialogContent>
    </Dialog>
  );
}


export default function MasterPage() {
  const [activeTab, setActiveTab] = useState("employee");
  return (
    <div className="flex-1 space-y-6 p-6 md:p-8 animate-fade-in">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto justify-start bg-transparent p-0">
          <TabsTrigger value="branch" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Branch</TabsTrigger>
          <TabsTrigger value="role" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Role</TabsTrigger>
          <TabsTrigger value="incentive" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Incentive</TabsTrigger>
          <TabsTrigger value="employee" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Employee</TabsTrigger>
          <TabsTrigger value="target" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Target</TabsTrigger>
          <TabsTrigger value="products" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Items</TabsTrigger>
          <TabsTrigger value="leadStage" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Lead Stage</TabsTrigger>
          <TabsTrigger value="leadAssignment" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Lead Assignment</TabsTrigger>
          <TabsTrigger value="templete" className="m-1 px-3 py-2 text-sm font-semibold border rounded-lg shadow-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">Templete</TabsTrigger>
        </TabsList>
        <TabsContent value="branch" className="pt-4 animate-fade-in"><BranchTab /></TabsContent>
         <TabsContent value="role" className="pt-4 animate-fade-in"><RoleTab /></TabsContent>
         <TabsContent value="incentive" className="pt-4 animate-fade-in"><IncentiveTab /></TabsContent>
        <TabsContent value="employee" className="pt-4 animate-fade-in"><EmployeeTab onTabChange={setActiveTab} /></TabsContent>
         <TabsContent value="target" className="pt-4 animate-fade-in"><TargetTab /></TabsContent>
        <TabsContent value="products" className="pt-4 animate-fade-in"><ProductsTab /></TabsContent>
        <TabsContent value="leadStage" className="pt-4 animate-fade-in"><LeadStageTab /></TabsContent>
        <TabsContent value="leadAssignment" className="pt-4 animate-fade-in"><LeadAssignmentTab /></TabsContent>
        <TabsContent value="templete" className="pt-4 animate-fade-in"><TemplateTab /></TabsContent>
      </Tabs>
    </div>
  );
}

    