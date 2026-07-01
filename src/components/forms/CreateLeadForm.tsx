"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { createLead } from "@/lib/data";

const leadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  number: z.string().regex(/^[0-9]{10}$/, "Please enter a valid 10-digit number"),
  email: z.string().email("A valid email is required"),
  stage: z.enum(["New", "Not-Contacted", "Interested", "Closed", "Rejected"]),
  notes: z.string().optional(),
  amount: z.union([z.coerce.number().positive("Amount must be a positive number"), z.literal("")]).optional(),
  leadSource: z.string().min(1, "Lead source is required"),
  item: z.string().min(1, "Item is required"),
});

type LeadFormValues = z.infer<typeof leadSchema>;

const stageColors: Record<string, string> = {
  New: "border-transparent bg-blue-100 text-blue-800",
  "Not-Contacted": "border-transparent bg-yellow-100 text-yellow-800",
  Interested: "border-transparent bg-orange-100 text-orange-800",
  Closed: "border-transparent bg-green-100 text-green-800",
  Rejected: "border-transparent bg-red-100 text-red-800",
};

export function CreateLeadForm({ onFinished }: { onFinished: () => void }) {
  const { toast } = useToast();

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      number: "",
      email: "",
      stage: "New",
      notes: "",
      amount: "", // Changed from undefined to empty string
      leadSource: "website",
      item: "product-a"
    }
  });

  const onSubmit = async (values: LeadFormValues) => {
    try {
      await createLead({
        ...values,
        amount: values.amount === "" ? undefined : Number(values.amount),
        // Default values for required fields in DB that are not in form
        stage: values.stage as any,
        notes: values.notes ? [{ text: values.notes, date: new Date().toISOString(), author: 'System' }] : [],
        activityLog: [{ type: 'Mail', message: 'Lead created', timestamp: new Date().toISOString() }],
        assignTo: undefined, // or some default
      });

      toast({
        title: "Lead Added",
        description: `${values.name} has been added.`,
      });

      onFinished();
      form.reset();
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to create lead. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter lead's name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Number</FormLabel>
              <FormControl>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-background text-sm text-muted-foreground h-10">
                    +91
                  </span>
                  <Input
                    placeholder="Enter 10-digit number"
                    {...field}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, '');
                      if (numericValue.length <= 10) {
                        field.onChange(numericValue);
                      }
                    }}
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="Enter email address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="stage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stage</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a stage" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.keys(stageColors).map(stage => (
                    <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="leadSource"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lead Source</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="advertisement">Advertisement</SelectItem>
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
              <FormLabel>Item</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="product-a">Product A</SelectItem>
                  <SelectItem value="product-b">Product B</SelectItem>
                  <SelectItem value="service-c">Service C</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter deal amount" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter>
          <Button type="submit">Add Lead</Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
