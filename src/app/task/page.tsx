"use client";

import React, { useState, useMemo, DragEvent } from "react";
import dynamic from 'next/dynamic';
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskStatus, Priority } from "@/lib/types";
import { getTasks, updateTask } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const TaskFormContent = dynamic(() => import('@/components/forms/TaskForm').then(mod => mod.TaskFormContent), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});

const priorityColors: Record<Priority, string> = {
    High: "bg-red-500 hover:bg-red-500/90 text-white",
    Medium: "bg-yellow-500 hover:bg-yellow-500/90 text-white",
    Low: "bg-green-500 hover:bg-green-500/90 text-white",
}

export function TaskForm({ onFinished, leadId }: { onFinished: () => void, leadId?: string }) {
    return (
        <DialogContent className="sm:max-w-[480px]">
            <DialogHeader><DialogTitle>Add New Task</DialogTitle></DialogHeader>
            <TaskFormContent onFinished={onFinished} leadId={leadId} />
        </DialogContent>
    );
}

function TaskCard({ task, onDragStart }: { task: Task, onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void }) {
    return (
        <Card
            className="mb-2 cursor-grab active:cursor-grabbing animate-fade-in"
            draggable
            onDragStart={(e) => onDragStart(e, task.id)}
        >
            <CardContent className="p-3">
                <div className="flex justify-between items-start">
                    <p className="font-semibold text-sm">{task.heading}</p>
                    <Badge variant="secondary" className={cn("text-xs", priorityColors[task.priority])}>{task.priority}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                <div className="flex justify-between items-center mt-3">
                    <p className="text-xs text-muted-foreground">Due: {format(new Date(task.dueDate), "MMM dd")}</p>
                    <p className="text-xs text-muted-foreground">To: {task.assignTo}</p>
                </div>
            </CardContent>
        </Card>
    )
}

const KANBAN_COLUMNS: TaskStatus[] = ["To Do", "Inprogress", "Completed"];

export default function TaskPage() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { toast } = useToast();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchTasks = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await getTasks();
            setTasks(data);
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to fetch tasks", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    React.useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const groupedTasks = useMemo(() => {
        const groups: Record<TaskStatus, Task[]> = { "To Do": [], "Inprogress": [], "Completed": [] };
        tasks.forEach(task => {
            if (groups[task.status]) {
                groups[task.status].push(task);
            }
        });
        return groups;
    }, [tasks]);

    const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
        e.dataTransfer.setData("taskId", taskId);
    };

    const handleDrop = async (e: DragEvent<HTMLDivElement>, newStatus: TaskStatus) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData("taskId");
        if (!taskId) return;

        // Optimistic update
        const originalTasks = [...tasks];
        setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

        try {
            await updateTask(taskId, { status: newStatus });
            toast({ title: "Task Updated", description: "Task status changed successfully." });
        } catch (error) {
            console.error(error);
            setTasks(originalTasks); // Revert
            toast({ title: "Error", description: "Failed to update task status", variant: "destructive" });
        }
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    return (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <div className="flex-1 space-y-4 p-6 md:p-8 animate-fade-in">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">Tasks</h1>
                    <DialogTrigger asChild>
                        <Button>Add Task +</Button>
                    </DialogTrigger>
                </div>
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {KANBAN_COLUMNS.map(status => (
                            <div key={status} className="bg-muted/50 rounded-lg p-3">
                                <h2 className="font-semibold mb-3"><Skeleton className="h-5 w-24" /></h2>
                                <div className="space-y-3 min-h-[200px]">
                                    <Card><CardContent className="p-3 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-full" /><div className="flex justify-between"><Skeleton className="h-3 w-12" /><Skeleton className="h-3 w-16" /></div></CardContent></Card>
                                    <Card><CardContent className="p-3 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-full" /><div className="flex justify-between"><Skeleton className="h-3 w-12" /><Skeleton className="h-3 w-16" /></div></CardContent></Card>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {KANBAN_COLUMNS.map((status, index) => (
                            <div
                                key={status}
                                className="bg-muted/50 rounded-lg p-3 animate-slide-in-from-top"
                                style={{ animationDelay: `${index * 100}ms` }}
                                onDrop={(e) => handleDrop(e, status)}
                                onDragOver={handleDragOver}
                            >
                                <h2 className="font-semibold mb-3">{status} ({groupedTasks[status].length})</h2>
                                <div className="space-y-3 min-h-[200px]">
                                    {groupedTasks[status].map(task => (
                                        <TaskCard key={task.id} task={task} onDragStart={handleDragStart} />
                                    ))}
                                    {groupedTasks[status].length === 0 && <p className="text-center text-sm text-muted-foreground pt-10">No tasks here.</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <TaskForm onFinished={() => { setIsFormOpen(false); fetchTasks(); }} />
        </Dialog>
    );
}

