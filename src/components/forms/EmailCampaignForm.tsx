
"use client";

import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { LeadStatus, Template } from "@/lib/types";

const campaignSchema = z.object({
  campaignName: z.string().min(1, "Campaign name is required"),
  leadStage: z.string().min(1, "Target audience is required"),
  templateId: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Email body cannot be empty"),
});

type CampaignFormValues = z.infer<typeof campaignSchema>;

const leadStages: LeadStatus[] = ["New", "Not-Contacted", "Interested", "Closed", "Rejected"];

export function EmailCampaignForm({ onFinished }: { onFinished: () => void }) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);

  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      campaignName: "",
      leadStage: "Interested",
      subject: "",
      body: "",
      templateId: "",
    }
  });

  const selectedTemplateId = form.watch("templateId");

  useEffect(() => {
    if (selectedTemplateId && templates) {
      const selectedTemplate = templates.find(t => t.id === selectedTemplateId);
      if (selectedTemplate) {
        form.setValue("subject", selectedTemplate.subject);
        form.setValue("body", selectedTemplate.body);
      }
    }
  }, [selectedTemplateId, templates, form]);


  const onSubmit = async (values: CampaignFormValues) => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
        console.log("Sending campaign data to n8n (simulated):", values);
        toast({
            title: "Campaign Sent to n8n! (Simulated)",
            description: "Your campaign has been successfully triggered in n8n.",
        });
        setIsLoading(false);
        onFinished();
        form.reset();
    }, 1000);
  };

  return (
      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                  control={form.control}
                  name="campaignName"
                  render={({ field }) => (
                      <FormItem>
                          <FormLabel>Campaign Name</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g., Q3 Product Launch" {...field} />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                  )}
              />
               <FormField
                  control={form.control}
                  name="leadStage"
                  render={({ field }) => (
                      <FormItem>
                          <FormLabel>Target Audience</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                  <SelectTrigger>
                                      <SelectValue placeholder="Select leads by stage..." />
                                  </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                  {leadStages.map(stage => (
                                      <SelectItem key={stage} value={stage}>Leads with status: {stage}</SelectItem>
                                  ))}
                              </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField
                  control={form.control}
                  name="templateId"
                  render={({ field }) => (
                      <FormItem>
                          <FormLabel>Import From Template</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                  <SelectTrigger>
                                      <SelectValue placeholder={"Select a template..."} />
                                  </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                  {templates?.map(template => (
                                      <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                                  ))}
                              </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                  )}
              />
               <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                      <FormItem>
                          <FormLabel>Email Subject</FormLabel>
                          <FormControl>
                              <Input placeholder="Your email subject line" {...field} />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                  )}
              />
                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                      <FormItem>
                          <FormLabel>Email Body</FormLabel>
                          <FormControl>
                              <Textarea placeholder="Compose your email..." {...field} className="min-h-[150px]" />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                  )}
              />
              <DialogFooter>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Sending..." : "Send Campaign"}
                  </Button>
              </DialogFooter>
          </form>
      </Form>
  )
}
