
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const scheduleSchema = z.object({
  frequency: z.enum(["Daily", "Weekly", "Monthly"]),
  outputFormat: z.enum(["CSV", "XLSX", "PDF"]),
  recipients: z.string().min(1, "At least one recipient email is required.").email("Please enter a valid email."),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

export function ScheduleDialogContent({ onFinished }: { onFinished: () => void }) {
  const { toast } = useToast();
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      frequency: "Weekly",
      outputFormat: "PDF",
      recipients: "",
    },
  });

  const onSubmit = (values: ScheduleFormValues) => {
    console.log("Scheduling report with values:", values);
    toast({
      title: "Report Scheduled",
      description: `Your report will be sent ${values.frequency.toLowerCase()} to ${values.recipients}.`,
    });
    onFinished();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Schedule Report</DialogTitle>
        <DialogDescription>
          Configure automated delivery for the current report view.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
          <FormField
            control={form.control}
            name="frequency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frequency</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="Daily">Daily</SelectItem>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="outputFormat"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Output Format</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="CSV">CSV</SelectItem>
                    <SelectItem value="XLSX">XLSX</SelectItem>
                    <SelectItem value="PDF">PDF</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="recipients"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Recipients</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter emails, separated by commas" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="submit">Schedule Delivery</Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
}
