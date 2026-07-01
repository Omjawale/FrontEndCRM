"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Employee, Branch, Role, Target, Incentive } from "@/lib/types";

const employeeSchema = z.object({
    id: z.string().optional(),
    empId: z.string().optional(),
    name: z.string().min(1, "Name is required"),
    personalEmail: z.string().email("A valid personal email is required"),
    officialEmail: z.string().email("A valid official email is required"),
    mobile: z.string().min(10, "A valid mobile number is required"),
    gender: z.enum(["Male", "Female", "Other"], { required_error: "Gender is required" }),
    branchId: z.string().min(1, "Branch is required"),
    roleId: z.string().min(1, "Role is required"),
    status: z.enum(['Active', 'Inactive']).default('Active'),
    photoUrl: z.string().url().optional(),
    targetId: z.string().optional(),
    incentiveId: z.string().optional(),
    reportingTo: z.string().optional(),
    isProtected: z.boolean().optional(),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

export function EmployeeForm({ onFinished, employeeToEdit, employeesCount }: { onFinished: () => void, employeeToEdit?: Employee | null, employeesCount: number }) {
  const { toast } = useToast();
  
  const [roles, setRoles] = useState<Role[]>([]);
  
  const isEditingAdmin = !!employeeToEdit?.isProtected;

  const form = useForm<EmployeeFormValues>({ 
      resolver: zodResolver(employeeSchema),
      defaultValues: employeeToEdit || { 
        name: "", 
        personalEmail: "", 
        officialEmail: "", 
        mobile: "", 
        branchId: "",
        roleId: "", 
        gender: "Male",
        status: 'Active',
        targetId: "",
        incentiveId: "",
        reportingTo: "",
      }
  });
  
  useEffect(() => {
    form.reset(employeeToEdit || { 
        name: "", 
        personalEmail: "", 
        officialEmail: "", 
        mobile: "", 
        branchId: "",
        roleId: "", 
        gender: "Male",
        status: 'Active',
        targetId: "",
        incentiveId: "",
        reportingTo: "",
    });
  }, [employeeToEdit, form]);
  
  const [branches, setBranches] = useState<Branch[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [incentives, setIncentives] = useState<Incentive[]>([]);

  const seniorOptions = useMemo(() => {
    if (!employees) return [];
    return employees.filter(emp => emp.id !== employeeToEdit?.id);
  }, [employees, employeeToEdit]);

  const onSubmit = async (values: EmployeeFormValues) => {
    if (isEditingAdmin) {
      toast({ variant: 'destructive', title: 'Cannot modify Admin user.'});
      onFinished();
      return;
    }
    
    if (employeeToEdit) {
        console.log("Updating employee (simulated)", values);
        toast({ title: "Employee Updated", description: `${values.name} has been updated.` });
    } else {
      const newEmpId = `EMPATC${(employeesCount + 1).toString().padStart(3, '0')}`;
      console.log("Adding employee (simulated)", { ...values, empId: newEmpId });
      toast({ title: "Employee Added", description: `${values.name} has been added.` });
    }
    onFinished();
  };

  return (
    <>
      <DialogHeader><DialogTitle>{employeeToEdit ? "Edit Employee" : "Create New Employee"}</DialogTitle></DialogHeader>
      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[80vh] overflow-y-auto p-1">
               <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
               <FormField control={form.control} name="personalEmail" render={({ field }) => ( <FormItem><FormLabel>Personal Email</FormLabel><FormControl><Input {...field} type="email" /></FormControl><FormMessage /></FormItem> )} />
               <FormField control={form.control} name="officialEmail" render={({ field }) => ( <FormItem><FormLabel>Official Email</FormLabel><FormControl><Input {...field} type="email" /></FormControl><FormMessage /></FormItem> )} />
               <FormField control={form.control} name="mobile" render={({ field }) => ( <FormItem><FormLabel>Mobile No.</FormLabel><FormControl><Input {...field} /></FormControl></FormItem> )} />
               <FormField control={form.control} name="gender" render={({ field }) => (<FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender"/></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
               <FormField control={form.control} name="branchId" render={({ field }) => (<FormItem><FormLabel>Branch</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a branch"/></SelectTrigger></FormControl><SelectContent>{branches?.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
               <FormField control={form.control} name="roleId" render={({ field }) => (<FormItem><FormLabel>Role</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} disabled={isEditingAdmin}><FormControl><SelectTrigger><SelectValue placeholder="Select a role"/></SelectTrigger></FormControl><SelectContent>{roles?.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
               <FormField control={form.control} name="targetId" render={({ field }) => (<FormItem><FormLabel>Assign Target</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a target"/></SelectTrigger></FormControl><SelectContent>{targets?.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
               <FormField control={form.control} name="incentiveId" render={({ field }) => (<FormItem><FormLabel>Assign Incentive</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select an incentive"/></SelectTrigger></FormControl><SelectContent>{incentives?.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
               <FormField control={form.control} name="reportingTo" render={({ field }) => (<FormItem><FormLabel>Reporting To (Senior)</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a senior"/></SelectTrigger></FormControl><SelectContent>{seniorOptions?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
               <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} disabled={isEditingAdmin}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="Active">Active</SelectItem><SelectItem value="Inactive">Inactive</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
              <DialogFooter><Button type="submit" disabled={isEditingAdmin}>{employeeToEdit ? "Save Changes" : "Invite Employee"}</Button></DialogFooter>
          </form>
      </Form>
    </>
  );
}

    