"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import type { Template } from "@/lib/types";

const templateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Body is required"),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

export function TemplateForm({ onFinished, templateToEdit }: { onFinished: () => void, templateToEdit?: Template | null }) {
  const { toast } = useToast();

  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: templateToEdit || { name: "", subject: "", body: "" },
  });

  useEffect(() => {
    form.reset(templateToEdit || { name: "", subject: "", body: "" });
  }, [templateToEdit, form]);

  const onSubmit = (values: TemplateFormValues) => {
    const data = { ...values, createdBy: "User" };

    if (templateToEdit) {
      console.log("Updating template (simulated)", data);
      toast({ title: "Template Updated" });
    } else {
      console.log("Creating template (simulated)", data);
      toast({ title: "Template Created" });
    }
    onFinished();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Template Name</FormLabel><FormControl><Input placeholder="e.g., Welcome Email" {...field} /></FormControl><FormMessage /></FormItem> )} />
        <FormField control={form.control} name="subject" render={({ field }) => ( <FormItem><FormLabel>Subject</FormLabel><FormControl><Input placeholder="Your subject line" {...field} /></FormControl><FormMessage /></FormItem> )} />
        <FormField control={form.control} name="body" render={({ field }) => ( <FormItem><FormLabel>Body</FormLabel><FormControl><Textarea placeholder="Compose your email here. Use placeholders for dynamic content." {...field} rows={12} /></FormControl><FormMessage /></FormItem> )} />
        <DialogFooter className="col-span-full pt-4">
          <Button type="submit">{templateToEdit ? "Save Changes" : "Create Template"}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

    