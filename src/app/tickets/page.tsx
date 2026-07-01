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
import type { Ticket, TaskStatus, Priority } from "@/lib/types";
import { getTickets, updateTicket } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';

const TicketFormContent = dynamic(() => import('@/components/forms/TicketForm').then(mod => mod.TicketFormContent), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});

const priorityColors: Record<Priority, string> = {
    High: "bg-red-500 hover:bg-red-500/90 text-white",
    Medium: "bg-yellow-500 hover:bg-yellow-500/90 text-white",
    Low: "bg-green-500 hover:bg-green-500/90 text-white",
}

export function TicketForm({ onFinished, leadId: initialLeadId }: { onFinished: () => void, leadId?: string }) {
    return (
        <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Add New Ticket</DialogTitle></DialogHeader>
            <TicketFormContent onFinished={onFinished} leadId={initialLeadId} />
        </DialogContent>
    );
}

function TicketCard({ ticket, onDragStart }: { ticket: Ticket, onDragStart: (e: DragEvent<HTMLDivElement>, ticketId: string) => void }) {
    return (
        <Card
            className="mb-2 cursor-grab active:cursor-grabbing animate-fade-in"
            draggable
            onDragStart={(e) => onDragStart(e, ticket.id)}
        >
            <CardContent className="p-3">
                <div className="flex justify-between items-start">
                    <p className="font-semibold text-sm">{ticket.heading}</p>
                    <Badge variant="secondary" className={cn("text-xs", priorityColors[ticket.priority])}>{ticket.priority}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{ticket.description}</p>
                <div className="flex justify-between items-center mt-3">
                    <p className="text-xs text-muted-foreground">Due: {ticket.dueDate ? format(new Date(ticket.dueDate), "MMM dd, p") : 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">To: {ticket.assignTo}</p>
                </div>
            </CardContent>
        </Card>
    )
}

const KANBAN_COLUMNS: TaskStatus[] = ["To Do", "Inprogress", "Completed"];

export default function TicketsPage() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { toast } = useToast();

    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchTickets = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await getTickets();
            setTickets(data);
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to fetch tickets", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    React.useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    const groupedTickets = useMemo(() => {
        const groups: Record<TaskStatus, Ticket[]> = { "To Do": [], "Inprogress": [], "Completed": [] };
        tickets.forEach(ticket => {
            if (groups[ticket.status]) {
                groups[ticket.status].push(ticket);
            }
        });
        return groups;
    }, [tickets]);

    const handleDragStart = (e: DragEvent<HTMLDivElement>, ticketId: string) => {
        e.dataTransfer.setData("ticketId", ticketId);
    };

    const handleDrop = async (e: DragEvent<HTMLDivElement>, newStatus: TaskStatus) => {
        e.preventDefault();
        const ticketId = e.dataTransfer.getData("ticketId");
        if (!ticketId) return;

        // Optimistic update
        const originalTickets = [...tickets];
        setTickets(currentTickets => currentTickets.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));

        try {
            await updateTicket(ticketId, { status: newStatus });
            toast({ title: "Ticket Updated", description: "Ticket status changed successfully." });
        } catch (error) {
            console.error(error);
            setTickets(originalTickets); // Revert
            toast({ title: "Error", description: "Failed to update ticket status", variant: "destructive" });
        }
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    return (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <div className="flex-1 space-y-4 p-6 md:p-8 animate-fade-in">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">Tickets</h1>
                    <DialogTrigger asChild>
                        <Button>Add Ticket +</Button>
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
                                <h2 className="font-semibold mb-3">{status} ({groupedTickets[status].length})</h2>
                                <div className="space-y-3 min-h-[200px]">
                                    {groupedTickets[status].map(ticket => (
                                        <TicketCard key={ticket.id} ticket={ticket} onDragStart={handleDragStart} />
                                    ))}
                                    {groupedTickets[status].length === 0 && <p className="text-center text-sm text-muted-foreground pt-10">No tickets here.</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <TicketForm onFinished={() => { setIsFormOpen(false); fetchTickets(); }} />
        </Dialog>
    );
}

