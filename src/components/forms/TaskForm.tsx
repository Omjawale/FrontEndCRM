"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import type { Employee } from "@/lib/types";
import { createTask, getEmployees } from "@/lib/data";

const taskSchema = z.object({
    heading: z.string().min(1, "Heading is required"),
    description: z.string().optional(),
    assignTo: z.string().min(1, "Please assign this task"),
    dueDate: z.date({ required_error: "A due date is required." }),
    priority: z.enum(["High", "Medium", "Low"]),
    attachment: z.string().url().optional().or(z.literal('')),
});

type TaskFormValues = z.infer<typeof taskSchema>;

export function TaskFormContent({ onFinished, leadId }: { onFinished: () => void, leadId?: string }) {
    const { toast } = useToast();
    const [employees, setEmployees] = useState<Employee[]>([]);

    useMemo(() => {
        getEmployees().then(setEmployees);
    }, []);

    const assignableUsers = useMemo(() => {
        const users: { id: string, name: string }[] = [];
        if (employees) users.push(...employees.map(e => ({ id: e.id, name: e.name })));
        return users;
    }, [employees]);

    const form = useForm<TaskFormValues>({
        resolver: zodResolver(taskSchema),
        defaultValues: {
            heading: "",
            description: "",
            assignTo: "",
            priority: "Medium",
            attachment: "",
        },
    });

    const onSubmit = async (values: TaskFormValues) => {
        try {
            await createTask({
                ...values,
                dueDate: values.dueDate.toISOString(),
                status: "To Do",
                leadId: leadId
            });
            toast({ title: "Task Added", description: "The new task has been created." });
            onFinished();
            form.reset();
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to create task", variant: "destructive" });
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="heading" render={({ field }) => (<FormItem><FormLabel>Heading</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="assignTo" render={({ field }) => (<FormItem><FormLabel>Assign To</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a user" /></SelectTrigger></FormControl><SelectContent>{assignableUsers.map(u => <SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="dueDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Due Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="priority" render={({ field }) => (<FormItem><FormLabel>Priority</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="High">High</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Low">Low</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="attachment" render={({ field }) => (<FormItem><FormLabel>Attachment Link (Optional)</FormLabel><FormControl><Input placeholder="https://example.com/file" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <DialogFooter><Button type="submit">Add Task</Button></DialogFooter>
            </form>
        </Form>
    );
}

