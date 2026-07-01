"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import type { Employee, LeadV2 } from "@/lib/types";
import { createTicket, getEmployees, getLeads } from "@/lib/data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { format, setHours, setMinutes } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UploadCloud, File as FileIcon, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const ticketSchema = z.object({
    heading: z.string().min(1, "Heading is required"),
    description: z.string().optional(),
    assignTo: z.string().min(1, "Please assign this ticket"),
    leadId: z.string().min(1, "Please link a lead"),
    requiredTime: z.string({ required_error: "A time is required." }),
    priority: z.enum(["High", "Medium", "Low"]),
    attachmentUrl: z.string().url("Attachment is required.").min(1, "Attachment is required."),
});

type TicketFormValues = z.infer<typeof ticketSchema>;

export function TicketFormContent({ onFinished, leadId: initialLeadId }: { onFinished: () => void, leadId?: string }) {
    const { toast } = useToast();

    const [isTimePopoverOpen, setIsTimePopoverOpen] = useState(false);
    const [tempHour, setTempHour] = useState("09");
    const [tempMinute, setTempMinute] = useState("30");

    const [file, setFile] = useState<File | null>(null);
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [leads, setLeads] = useState<LeadV2[]>([]);

    React.useEffect(() => {
        getEmployees().then(setEmployees);
        getLeads().then(setLeads);
    }, []);

    const assignableUsers = useMemo(() => {
        const users: { id: string, name: string }[] = [];
        if (employees) users.push(...employees.map(e => ({ id: e.id, name: e.name })));
        return users;
    }, [employees]);

    const leadOptions = useMemo(() => {
        if (!leads) return [];
        return leads.map(l => ({ value: l.id, label: l.name }));
    }, [leads]);

    const form = useForm<TicketFormValues>({
        resolver: zodResolver(ticketSchema),
        defaultValues: {
            heading: "",
            description: "",
            assignTo: "",
            leadId: initialLeadId || "",
            priority: "Medium",
            requiredTime: "09:30",
            attachmentUrl: "",
        },
    });

    const uploadFile = (fileToUpload: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            // Simulate upload
            setUploadProgress(0);
            const interval = setInterval(() => {
                setUploadProgress(prev => {
                    if (prev === null || prev >= 100) {
                        clearInterval(interval);
                        if (prev !== null) {
                            const dummyUrl = `https://dummy.storage/users/ticket_attachments/${Date.now()}_${fileToUpload.name}`;
                            form.setValue("attachmentUrl", dummyUrl, { shouldValidate: true });
                            resolve(dummyUrl);
                        }
                        return 100;
                    }
                    return prev + 10;
                });
            }, 100);
        });
    };

    const handleFileChange = (files: FileList | null) => {
        if (files && files[0]) {
            const fileToUpload = files[0];
            setFile(fileToUpload);
            uploadFile(fileToUpload).catch(() => setFile(null));
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        handleFileChange(e.dataTransfer.files);
    }

    const removeFile = () => {
        setFile(null);
        setUploadProgress(null);
        form.setValue("attachmentUrl", "");
    };

    const onSubmit = async (values: TicketFormValues) => {
        const [hour, minute] = values.requiredTime.split(':').map(Number);
        const today = new Date();
        const combinedDateTime = setMinutes(setHours(today, hour), minute);

        try {
            await createTicket({
                ...values,
                dueDate: combinedDateTime.toISOString(),
                status: "To Do",
                leadId: values.leadId
            });
            toast({ title: "Ticket Added", description: "The new ticket has been created." });
            onFinished();
            form.reset();
            setFile(null);
            setUploadProgress(null);
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to create ticket", variant: "destructive" });
        }
    };

    const handleSetTime = () => {
        form.setValue('requiredTime', `${tempHour}:${tempMinute}`, { shouldValidate: true });
        setIsTimePopoverOpen(false);
    }

    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="heading" render={({ field }) => (<FormItem><FormLabel>Heading</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="assignTo" render={({ field }) => (<FormItem><FormLabel>Assign To</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a user" /></SelectTrigger></FormControl><SelectContent>{assignableUsers.map(u => <SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField
                    control={form.control}
                    name="leadId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Link Lead</FormLabel>
                            <FormControl>
                                <Combobox
                                    options={leadOptions}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Select a lead..."
                                    searchPlaceholder="Search leads..."
                                    emptyText="No leads found."
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="requiredTime"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Required Time</FormLabel>
                            <Popover open={isTimePopoverOpen} onOpenChange={setIsTimePopoverOpen}>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                                            {field.value ? format(setMinutes(setHours(new Date(), parseInt(field.value.split(':')[0])), parseInt(field.value.split(':')[1])), 'p') : "Select a time"}
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-4">
                                    <div className="flex items-center gap-2">
                                        <Select value={tempHour} onValueChange={setTempHour}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {hours.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <span>:</span>
                                        <Select value={tempMinute} onValueChange={setTempMinute}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {minutes.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Button className="mt-4 w-full" onClick={handleSetTime}>Set Time</Button>
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField control={form.control} name="priority" render={({ field }) => (<FormItem><FormLabel>Priority</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="High">High</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Low">Low</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />

                <FormField
                    control={form.control}
                    name="attachmentUrl"
                    render={() => (
                        <FormItem>
                            <FormLabel>Attachments</FormLabel>
                            <FormControl>
                                <div className="px-4">
                                    {!file ? (
                                        <label
                                            htmlFor="file-upload"
                                            className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80"
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                        >
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                                                <UploadCloud className="w-8 h-8 mb-2 text-muted-foreground" />
                                                <p className="mb-2 text-sm text-muted-foreground">
                                                    <span className="font-semibold">Click to upload</span> or drag and drop
                                                </p>
                                                <p className="text-xs text-muted-foreground">PDF, PNG, JPG, DOCX (MAX. 5MB)</p>
                                            </div>
                                            <Input id="file-upload" type="file" className="hidden" onChange={(e) => handleFileChange(e.target.files)} accept=".pdf,.png,.jpg,.jpeg,.docx" />
                                        </label>
                                    ) : (
                                        <div className="w-full p-4 border rounded-lg flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <FileIcon className="h-6 w-6 text-muted-foreground" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium truncate max-w-xs">{file.name}</p>
                                                    {uploadProgress !== null && (
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Progress value={uploadProgress} className="w-32 h-2" />
                                                            <span className="text-xs text-muted-foreground">{Math.round(uploadProgress)}%</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <Button type="button" variant="ghost" size="icon" onClick={removeFile}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </FormControl>
                            <FormMessage className="px-4" />
                        </FormItem>
                    )}
                />

                <DialogFooter><Button type="submit" disabled={uploadProgress !== null && uploadProgress < 100}>Add Ticket</Button></DialogFooter>
            </form>
        </Form>
    );
}

