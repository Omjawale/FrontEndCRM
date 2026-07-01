"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { LeadStage } from "@/lib/types";

const leadStageSchema = z.object({
    name: z.string().min(1, "Stage name is required"),
});

type LeadStageFormValues = z.infer<typeof leadStageSchema>;

export function LeadStageForm({ onFinished, stageToEdit }: { onFinished: () => void, stageToEdit?: LeadStage | null }) {
  const { toast } = useToast();
  
  const form = useForm<LeadStageFormValues>({
    resolver: zodResolver(leadStageSchema),
    defaultValues: stageToEdit || { name: "" },
  });

  useEffect(() => {
    if (stageToEdit) {
      form.reset({ name: stageToEdit.name });
    } else {
      form.reset({ name: "" });
    }
  }, [stageToEdit, form]);

  const onSubmit = (values: LeadStageFormValues) => {
    if (stageToEdit) {
      console.log("Updating stage (simulated)", { ...values, isEditable: true });
      toast({ title: "Lead Stage Updated" });
    } else {
      console.log("Creating stage (simulated)", { ...values, isEditable: true });
      toast({ title: "Lead Stage Added" });
    }
    onFinished();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{stageToEdit ? "Edit Stage" : "Create Stage"}</DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Stage Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
          <DialogFooter>
            <Button type="submit">{stageToEdit ? "Save Changes" : "Add Stage"}</Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
}
