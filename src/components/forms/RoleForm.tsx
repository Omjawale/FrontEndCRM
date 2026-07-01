"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormControl, FormLabel, FormMessage, FormItem } from "@/components/ui/form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import type { Role, RolePermissions } from "@/lib/types";

const permissionsSchema = z.object({
  canAddLead: z.boolean().default(false),
  canBulkUpload: z.boolean().default(false),
  canAssignLeads: z.boolean().default(false),
  canAccessTickets: z.boolean().default(false),
  canAccessTasks: z.boolean().default(false),
  canAccessIntegrations: z.boolean().default(false),
  master: z.object({
    canAccessBranches: z.boolean().default(false),
    canAccessRoles: z.boolean().default(false),
    canAccessTargets: z.boolean().default(false),
    canAccessIncentives: z.boolean().default(false),
    canAccessEmployees: z.boolean().default(false),
    canAccessLeadStages: z.boolean().default(false),
    canAccessLeadForms: z.boolean().default(false),
    canAccessStageForms: z.boolean().default(false),
  }).default({}),
});

const roleSchema = z.object({
  name: z.string().min(1, "Role name is required"),
  permissions: permissionsSchema.default({}),
});

type RoleFormValues = z.infer<typeof roleSchema>;

export function RoleForm({ onFinished, roleToEdit }: { onFinished: () => void, roleToEdit?: Role | null }) {
    const { toast } = useToast();
    const isEditingAdmin = roleToEdit?.name.toLowerCase() === 'admin';
    
    const allPermissionsTrue = {
      canAddLead: true, canBulkUpload: true, canAssignLeads: true,
      canAccessTickets: true, canAccessTasks: true, canAccessIntegrations: true,
      master: {
        canAccessBranches: true, canAccessRoles: true, canAccessTargets: true,
        canAccessIncentives: true, canAccessEmployees: true, canAccessLeadStages: true,
        canAccessLeadForms: true, canAccessStageForms: true,
      }
    };

    const defaultPermissions: RolePermissions = {
        canAddLead: false, canBulkUpload: false, canAssignLeads: false,
        canAccessTickets: false, canAccessTasks: false, canAccessIntegrations: false,
        master: {
            canAccessBranches: false, canAccessRoles: false, canAccessTargets: false,
            canAccessIncentives: false, canAccessEmployees: false, canAccessLeadStages: false,
            canAccessLeadForms: false, canAccessStageForms: false,
        }
    };
    
    const form = useForm<RoleFormValues>({ 
      resolver: zodResolver(roleSchema), 
      defaultValues: roleToEdit ? {
        name: roleToEdit.name,
        permissions: isEditingAdmin ? allPermissionsTrue : { ...defaultPermissions, ...roleToEdit.permissions }
      } : {
        name: "",
        permissions: defaultPermissions
      }
    });

    useEffect(() => {
        form.reset(roleToEdit ? {
            name: roleToEdit.name,
            permissions: isEditingAdmin ? allPermissionsTrue : { ...defaultPermissions, ...roleToEdit.permissions }
        } : {
            name: "",
            permissions: defaultPermissions
        });
    }, [roleToEdit, form, isEditingAdmin]);
    
    const onSubmit = (values: RoleFormValues) => {
        if (isEditingAdmin) {
            toast({ variant: "destructive", title: "Error", description: "The Admin role cannot be modified." });
            onFinished();
            return;
        }

        const roleData = {
            name: values.name,
            permissions: values.permissions,
            createdBy: 'Admin',
        };

        if (roleToEdit) {
            console.log("Updating role (simulated)", roleData);
            toast({ title: "Role Updated", description: `${values.name} has been updated.` });
        } else {
            console.log("Adding role (simulated)", roleData);
            toast({ title: "Role Added", description: `${values.name} has been added.` });
        }
        onFinished();
    };
    
    const PermissionCheckbox = ({ name, label }: { name: `permissions.${keyof RolePermissions}` | `permissions.master.${keyof RolePermissions['master']}`, label: string }) => (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <FormLabel className="text-sm font-normal">{label}</FormLabel>
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={isEditingAdmin} />
                    </FormControl>
                </FormItem>
            )}
        />
    );


    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Role Name</FormLabel><FormControl><Input {...field} disabled={isEditingAdmin} /></FormControl><FormMessage /></FormItem> )} />
                
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger>Access Control</AccordionTrigger>
                        <AccordionContent className="space-y-3">
                            <PermissionCheckbox name="permissions.canAddLead" label="Add Lead" />
                            <PermissionCheckbox name="permissions.canBulkUpload" label="Bulk Upload" />
                            <PermissionCheckbox name="permissions.canAssignLeads" label="Lead Assignment" />
                            <PermissionCheckbox name="permissions.canAccessTickets" label="Access Tickets" />
                            <PermissionCheckbox name="permissions.canAccessTasks" label="Access Tasks" />
                            <PermissionCheckbox name="permissions.canAccessIntegrations" label="Access Integrations" />
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                          <AccordionTrigger>Master Access</AccordionTrigger>
                          <AccordionContent className="space-y-3">
                            <PermissionCheckbox name="permissions.master.canAccessBranches" label="Access Branches" />
                            <PermissionCheckbox name="permissions.master.canAccessRoles" label="Access Roles" />
                            <PermissionCheckbox name="permissions.master.canAccessTargets" label="Access Targets" />
                            <PermissionCheckbox name="permissions.master.canAccessIncentives" label="Access Incentives" />
                            <PermissionCheckbox name="permissions.master.canAccessEmployees" label="Access Employees" />
                            <PermissionCheckbox name="permissions.master.canAccessLeadStages" label="Access Lead Stages" />
                            <PermissionCheckbox name="permissions.master.canAccessLeadForms" label="Access Lead Forms" />
                            <PermissionCheckbox name="permissions.master.canAccessStageForms" label="Access Stage Forms" />
                          </AccordionContent>
                    </AccordionItem>
                </Accordion>
                
                <DialogFooter><Button type="submit" disabled={isEditingAdmin}>{roleToEdit ? "Save Changes" : "Add Role"}</Button></DialogFooter>
            </form>
        </Form>
    )
}
