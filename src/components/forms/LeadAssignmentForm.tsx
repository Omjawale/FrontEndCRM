"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { LeadAssignmentRule, Employee, Product } from "@/lib/types";

const assignmentRuleSchema = z.object({
  stage: z.string().min(1, "Lead stage is required"),
  item: z.string().min(1, "Item/Product is required"),
  assignTo: z.string().min(1, "Please select an employee to assign to"),
});

type AssignmentRuleFormValues = z.infer<typeof assignmentRuleSchema>;

const leadStages = ["New", "Not-Contacted", "Interested", "Closed", "Rejected"];

export function LeadAssignmentForm({ onFinished, ruleToEdit, initialStage }: { onFinished: () => void, ruleToEdit?: LeadAssignmentRule | null, initialStage?: string }) {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const form = useForm<AssignmentRuleFormValues>({
    resolver: zodResolver(assignmentRuleSchema),
    defaultValues: ruleToEdit || {
      stage: initialStage || "",
      item: "",
      assignTo: "",
    },
  });
  
  useEffect(() => {
    form.reset(ruleToEdit || { stage: initialStage || "", item: "", assignTo: "" });
  }, [ruleToEdit, initialStage, form]);

  const onSubmit = (values: AssignmentRuleFormValues) => {
    if (ruleToEdit) {
        console.log("Updating rule (simulated)", values);
        toast({ title: "Assignment Rule Updated" });
    } else {
        console.log("Creating rule (simulated)", values);
        toast({ title: "Assignment Rule Created" });
    }
    onFinished();
  };

  return (
      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="stage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>When Lead Stage is</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select a stage..."/></SelectTrigger></FormControl>
                      <SelectContent>
                        {leadStages.map(stage => <SelectItem key={stage} value={stage}>{stage}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="item"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>And Item/Product is</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select an item..."/></SelectTrigger></FormControl>
                      <SelectContent>
                        {products?.map(p => <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="assignTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Then Assign To</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select an employee..."/></SelectTrigger></FormControl>
                      <SelectContent>
                        {employees?.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                  <Button type="submit">{ruleToEdit ? "Save Changes" : "Create Rule"}</Button>
              </DialogFooter>
          </form>
      </Form>
  )
}

    