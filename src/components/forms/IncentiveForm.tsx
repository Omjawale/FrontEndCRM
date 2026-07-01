"use client";

import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormField, FormControl, FormLabel, FormMessage, FormItem } from "@/components/ui/form";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Plus, Trash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Incentive } from "@/lib/types";

const incentiveCriteriaSchema = z.object({
    module: z.string().min(1, "Module is required"),
    group: z.string().min(1, "Group is required"),
    from: z.string().min(1, "From value is required"),
    to: z.string().min(1, "To value is required"),
    value: z.string().min(1, "Value is required"),
    valueType: z.enum(['Fixed', 'Percentage']).default('Fixed'),
});

const incentiveSchema = z.object({
  name: z.string().min(1, "Name is required"),
  criteria: z.array(incentiveCriteriaSchema).min(1, "At least one criterion is required"),
  teamOverride: z.boolean().default(false),
  overrideValue: z.string().optional(),
});

type IncentiveFormValues = z.infer<typeof incentiveSchema>;

export function IncentiveForm({ onFinished, incentiveToEdit }: { onFinished: () => void, incentiveToEdit?: Incentive | null }) {
  const { toast } = useToast();
  
  const form = useForm<IncentiveFormValues>({
    resolver: zodResolver(incentiveSchema),
    defaultValues: incentiveToEdit || {
      name: "",
      criteria: [{ module: "m1", group: "g1", from: "1", to: "5", value: "100", valueType: "Fixed" }],
      teamOverride: false,
      overrideValue: "0",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "criteria",
  });

  useEffect(() => {
    if (incentiveToEdit) {
      form.reset(incentiveToEdit);
    }
  }, [incentiveToEdit, form]);

  const onSubmit = (values: IncentiveFormValues) => {
    if (incentiveToEdit) {
      console.log("Updating incentive (simulated)", values);
      toast({ title: "Incentive Updated" });
    } else {
      console.log("Creating incentive (simulated)", values);
      toast({ title: "Incentive Created" });
    }
    onFinished();
  };

  const getFieldValueTypeSymbol = (index: number) => {
    const valueType = form.watch(`criteria.${index}.valueType`);
    return valueType === 'Fixed' ? '₹' : '%';
  };
  
  return (
    <>
      <DialogHeader>
          <DialogTitle>{incentiveToEdit ? 'Edit Incentive' : 'Create Incentive'}</DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-6 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div>
                <div className="flex justify-between items-center mb-2">
                  <FormLabel>Criteria</FormLabel>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ module: "m1", group: "g1", from: "", to: "", value: "", valueType: "Fixed" })}
                    className="gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    Add Criteria
                  </Button>
                </div>
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4">
                      <div className="flex flex-wrap items-start gap-4">
                          <div className="flex items-center gap-2 flex-shrink-0 pt-8">
                              <div className="bg-muted-foreground/20 h-6 w-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">{index + 1}</div>
                          </div>
                            <FormField
                              control={form.control}
                              name={`criteria.${index}.module`}
                              render={({ field }) => (<FormItem><FormLabel>Module</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger className="w-[140px]"><SelectValue placeholder="Select"/></SelectTrigger></FormControl><SelectContent><SelectItem value="m1">Number of Sales</SelectItem><SelectItem value="m2">Sales Amount</SelectItem></SelectContent></Select><FormMessage/></FormItem>)}
                          />
                            <FormField
                              control={form.control}
                              name={`criteria.${index}.group`}
                              render={({ field }) => (<FormItem><FormLabel>Group</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger className="w-[140px]"><SelectValue placeholder="Select"/></SelectTrigger></FormControl><SelectContent><SelectItem value="g1">Group 1</SelectItem></SelectContent></Select><FormMessage/></FormItem>)}
                          />
                          <FormField
                              control={form.control}
                              name={`criteria.${index}.from`}
                              render={({ field }) => (<FormItem><FormLabel>From</FormLabel><FormControl><Input {...field} placeholder="From" className="w-[100px]"/></FormControl><FormMessage/></FormItem>)}
                          />
                            <FormField
                              control={form.control}
                              name={`criteria.${index}.to`}
                              render={({ field }) => (<FormItem><FormLabel>To</FormLabel><FormControl><Input {...field} placeholder="To" className="w-[100px]"/></FormControl><FormMessage/></FormItem>)}
                          />
                          <FormField
                              control={form.control}
                              name={`criteria.${index}.value`}
                              render={({ field }) => (<FormItem><FormLabel>Value</FormLabel><div className="relative"><FormControl><Input {...field} placeholder="Value" className="w-[120px] pl-7"/></FormControl><span className="absolute left-2 top-1/2 -translate-y-1/2">{getFieldValueTypeSymbol(index)}</span></div><FormMessage/></FormItem>)}
                          />
                          <FormField
                              control={form.control}
                              name={`criteria.${index}.valueType`}
                              render={({ field }) => (<FormItem><FormLabel>Value Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="Fixed">Fixed</SelectItem><SelectItem value="Percentage">Percentage</SelectItem></SelectContent></Select><FormMessage/></FormItem>)}
                          />
                          <div className="flex items-end h-full pt-6">
                              <Button type="button" variant="outline" size="icon" className="text-red-500 border-red-500" onClick={() => remove(index)}>
                                  <Trash className="h-4 w-4" />
                              </Button>
                          </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 border-t pt-4">
                  <FormField
                      control={form.control}
                      name="overrideValue"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Override Value</FormLabel>
                          <div className="relative">
                          <FormControl>
                              <Input {...field} className="pl-7" />
                          </FormControl>
                          <span className="absolute left-2 top-1/2 -translate-y-1/2">₹</span>
                          </div>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                  <FormField
                      control={form.control}
                      name="teamOverride"
                      render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 pt-6">
                          <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <label htmlFor="team-override" className="text-sm font-medium leading-none">
                          Team Override?
                          </label>
                      </FormItem>
                      )}
                  />
              </div>
          </div>
          <DialogFooter>
              <Button type="submit">{incentiveToEdit ? "Save Changes" : "Create"}</Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
}

    