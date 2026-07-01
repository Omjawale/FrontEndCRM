"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Target } from "@/lib/types";

const targetSchema = z.object({
    name: z.string().min(1, "Name is required"),
    basedOn: z.enum(["Number of Sales", "Sales Amount"]),
    value: z.string().min(1, "Value is required")
});

type TargetFormValues = z.infer<typeof targetSchema>;

export function TargetForm({ onFinished, targetToEdit }: { onFinished: () => void, targetToEdit?: Target | null }) {
  const { toast } = useToast();
  const form = useForm<TargetFormValues>({ 
    resolver: zodResolver(targetSchema), 
    defaultValues: targetToEdit || { name: "", basedOn: "Sales Amount", value: "" } 
  });

  useEffect(() => {
    if (targetToEdit) {
      form.reset(targetToEdit);
    } else {
      form.reset({ name: "", basedOn: "Sales Amount", value: "" });
    }
  }, [targetToEdit, form]);

  const onSubmit = (values: TargetFormValues) => {
    if (targetToEdit) {
      console.log("Updating target (simulated)", values);
      toast({ title: "Target Updated", description: `${values.name} has been updated.` });
    } else {
      console.log("Creating target (simulated)", values);
      toast({ title: "Target Created", description: `${values.name} has been added.` });
    }
    onFinished();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{targetToEdit ? 'Edit Target' : 'Create Target'}</DialogTitle>
      </DialogHeader>
      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField
                  control={form.control}
                  name="basedOn"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Based On</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                          <SelectContent>
                              <SelectItem value="Number of Sales">Number of Sales</SelectItem>
                              <SelectItem value="Sales Amount">Sales Amount</SelectItem>
                          </SelectContent>
                      </Select>
                      <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField control={form.control} name="value" render={({ field }) => ( <FormItem><FormLabel>Value</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />

              <DialogFooter>
                  <Button type="submit">{targetToEdit ? 'Save Changes' : 'Create'}</Button>
              </DialogFooter>
          </form>
      </Form>
    </>
  )
}
