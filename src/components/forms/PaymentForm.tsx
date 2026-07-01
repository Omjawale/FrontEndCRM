"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "../ui/textarea";
import { DialogFooter } from "../ui/dialog";
import { createPayment } from "@/lib/data";

const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be greater than zero"),
  status: z.enum(["Paid", "Unpaid", "Partial"]),
  method: z.enum(["Cash", "UPI", "Cheque", "Bank Transfer"]),
  transactionId: z.string().optional(),
  notes: z.string().optional(),
  reminderDate: z.date().optional(),
  reminderNote: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export function PaymentFormContent({ onFinished, leadId }: { onFinished: () => void, leadId: string }) {
  const { toast } = useToast();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      status: "Paid",
      method: "UPI",
    },
  });

  const showReminder = form.watch('status') !== 'Paid';

  const onSubmit = async (values: PaymentFormValues) => {
    try {
      await createPayment({
        ...values,
        leadId: leadId,
        reminderDate: values.reminderDate?.toISOString(),
      });
      toast({ title: "Payment Recorded", description: "The payment details have been saved." });
      onFinished();
      form.reset();
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to record payment", variant: "destructive" });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>Amount</FormLabel><FormControl><Input type="number" placeholder="Enter amount" {...field} /></FormControl><FormMessage /></FormItem>)} />
          <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>{["Paid", "Unpaid", "Partial"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
          <FormField control={form.control} name="method" render={({ field }) => (<FormItem><FormLabel>Method</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>{["Cash", "UPI", "Cheque", "Bank Transfer"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
          <FormField control={form.control} name="transactionId" render={({ field }) => (<FormItem><FormLabel>Transaction ID (Optional)</FormLabel><FormControl><Input placeholder="Enter ID" {...field} /></FormControl><FormMessage /></FormItem>)} />
        </div>
        <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Notes (Optional)</FormLabel><FormControl><Textarea placeholder="Any notes about this payment..." {...field} /></FormControl><FormMessage /></FormItem>)} />

        {showReminder && (
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <h3 className="font-semibold">Set Payment Reminder</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="reminderDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Reminder Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="reminderNote" render={({ field }) => (<FormItem><FormLabel>Reminder Note</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            </div>
          </div>
        )}

        <DialogFooter className="pt-6">
          <Button type="submit">Save Payment</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
