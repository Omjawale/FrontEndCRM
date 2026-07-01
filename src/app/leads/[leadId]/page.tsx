"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { LeadV2, LeadStatus, Task, Ticket, Invoice, Payment } from "@/lib/types";
import { getLead, updateLead, deleteLead, getTasks, getTickets, getInvoices, getPayments } from "@/lib/data";
import { Phone, Mail, Edit, Trash2, CalendarIcon, Sparkles, AlertTriangle, PlusCircle } from "lucide-react";
import { format, formatDistanceToNow, setHours, setMinutes } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskForm } from "@/app/task/page";
import { TicketForm } from "@/app/tickets/page";
import { InvoiceForm } from "@/app/invoice/page";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PaymentForm } from "@/app/payment/page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.075-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.075-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

const stageColors: Record<LeadStatus, string> = {
    New: "bg-blue-100 text-blue-800",
    "Not-Contacted": "bg-yellow-100 text-yellow-800",
    Interested: "bg-orange-100 text-orange-800",
    Closed: "bg-green-100 text-green-800",
    Rejected: "bg-red-100 text-red-800",
};

const invoiceStatusColors: Record<Invoice['status'], string> = {
    Draft: "bg-gray-100 text-gray-800",
    Sent: "bg-blue-100 text-blue-800",
    Paid: "bg-green-100 text-green-800",
    Overdue: "bg-red-100 text-red-800",
};

const paymentStatusColors: Record<Payment['status'], string> = {
    Paid: "bg-green-100 text-green-800",
    Unpaid: "bg-red-100 text-red-800",
    Partial: "bg-orange-100 text-orange-800",
};

function FollowUpDialog({ lead, onFinished }: { lead: LeadV2, onFinished: () => void }) {
    const initialDate = lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate) : undefined;
    const [date, setDate] = useState<Date | undefined>(initialDate);
    const [hour, setHour] = useState<string>(initialDate ? format(initialDate, 'HH') : '09');
    const [minute, setMinute] = useState<string>(initialDate ? format(initialDate, 'mm') : '30');

    const { toast } = useToast();

    const handleSaveFollowUp = async () => {
        if (!date) {
            toast({ variant: "destructive", title: "Please select a date." });
            return;
        };
        const combinedDate = setMinutes(setHours(date, parseInt(hour)), parseInt(minute));

        try {
            await updateLead(lead.id, { nextFollowUpDate: combinedDate.toISOString() });
            toast({ title: "Follow-up Scheduled" });
            onFinished();
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to schedule follow-up", variant: "destructive" });
        }
    }

    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Add / Edit Follow-up</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className="w-full justify-start text-left font-normal"
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                    </PopoverContent>
                </Popover>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Select value={hour} onValueChange={setHour}>
                            <SelectTrigger className="w-[80px]"><SelectValue /></SelectTrigger>
                            <SelectContent>{hours.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                        </Select>
                        <span className="text-sm text-muted-foreground">Hr</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Select value={minute} onValueChange={setMinute}>
                            <SelectTrigger className="w-[80px]"><SelectValue /></SelectTrigger>
                            <SelectContent>{minutes.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                        </Select>
                        <span className="text-sm text-muted-foreground">Min</span>
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button onClick={handleSaveFollowUp}>Save Follow-up</Button>
            </DialogFooter>
        </DialogContent>
    )
}

function EditLeadDetailsDialog({ lead, onFinished }: { lead: LeadV2, onFinished: () => void }) {
    const [name, setName] = useState(lead.name);
    const [email, setEmail] = useState(lead.email);
    const [number, setNumber] = useState(lead.number);
    const { toast } = useToast();

    const handleSave = async () => {
        try {
            await updateLead(lead.id, { name, email, number });
            toast({ title: "Lead Details Updated" });
            onFinished();
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to update details", variant: "destructive" });
        }
    }

    return (
        <DialogContent>
            <DialogHeader><DialogTitle>Edit Lead Details</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
                <div><label className="text-sm font-medium">Name</label><Input value={name} onChange={e => setName(e.target.value)} /></div>
                <div><label className="text-sm font-medium">Email</label><Input value={email} onChange={e => setEmail(e.target.value)} /></div>
                <div><label className="text-sm font-medium">Mobile</label><Input value={number} onChange={e => setNumber(e.target.value)} /></div>
            </div>
            <DialogFooter><Button onClick={handleSave}>Save Changes</Button></DialogFooter>
        </DialogContent>
    )
}

function EditNoteDialog({ note, onSave, onCancel }: { note: { text: string; date: string; author: string; }, onSave: (newText: string) => void, onCancel: () => void }) {
    const [text, setText] = useState(note.text);

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Note</DialogTitle>
            </DialogHeader>
            <div className="py-4">
                <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} />
            </div>
            <DialogFooter>
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={() => onSave(text)}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    );
}

export default function LeadDetailPage() {
    const { leadId } = useParams();
    const searchParams = useSearchParams();
    const serial = searchParams.get('serial');
    const { toast } = useToast();

    const [newNote, setNewNote] = useState("");
    const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
    const [isTicketDialogOpen, setIsTicketDialogOpen] = useState(false);
    const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
    const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [isEditLeadOpen, setIsEditLeadOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<{ index: number; note: any } | null>(null);

    const [lead, setLead] = useState<LeadV2 | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Simulate data fetching
    // Fetch data
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            if (typeof leadId === 'string') {
                const [leadData, tasksData, ticketsData, invoicesData, paymentsData] = await Promise.all([
                    getLead(leadId),
                    getTasks(leadId),
                    getTickets(leadId),
                    getInvoices(leadId),
                    getPayments(leadId)
                ]);
                setLead(leadData);
                setTasks(tasksData);
                setTickets(ticketsData);
                setInvoices(invoicesData);
                setPayments(paymentsData);
            }
            setIsLoading(false);
        };
        fetchData();
    }, [leadId]);


    const displayId = useMemo(() => {
        if (serial) {
            return `LD${String(serial).padStart(4, '0')}`;
        }
        if (lead?.id) {
            return `LD${lead.id.substring(0, 4).toUpperCase()}`;
        }
        return "LD....";
    }, [serial, lead]);

    const handleStatusChange = async (newStatus: LeadStatus) => {
        if (!lead) return;
        try {
            await updateLead(lead.id, { stage: newStatus });
            setLead({ ...lead, stage: newStatus });
            toast({ title: "Status Updated", description: `Lead status changed to ${newStatus}.` });
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
        }
    };

    const handleSaveNote = async () => {
        if (!lead || !newNote.trim()) return;

        const noteWithTimestamp = {
            text: newNote,
            date: new Date().toISOString(),
            author: "User"
        };

        const updatedNotes = [...(lead.notes || []), noteWithTimestamp];

        try {
            await updateLead(lead.id, { notes: updatedNotes });
            setLead({ ...lead, notes: updatedNotes });
            setNewNote("");
            toast({ title: "Note Saved" });
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to save note", variant: "destructive" });
        }
    };

    const handleSaveEditedNote = async (newText: string) => {
        if (!lead || editingNote === null) return;
        const updatedNotes = [...lead.notes];
        updatedNotes[editingNote.index] = { ...editingNote.note, text: newText, date: new Date().toISOString() };

        try {
            await updateLead(lead.id, { notes: updatedNotes });
            setLead({ ...lead, notes: updatedNotes });
            toast({ title: "Note Updated" });
            setEditingNote(null);
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to update note", variant: "destructive" });
        }
    };

    const handleDeleteNote = async (noteToDelete: any) => {
        if (!lead) return;
        const updatedNotes = lead.notes.filter(note => note !== noteToDelete);
        try {
            await updateLead(lead.id, { notes: updatedNotes });
            setLead({ ...lead, notes: updatedNotes });
            toast({ title: "Note Deleted" });
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to delete note", variant: "destructive" });
        }
    };

    const logActivity = async (type: 'Mail' | 'WhatsApp', message: string) => {
        if (!lead) return;
        const activity = {
            type,
            message,
            timestamp: new Date().toISOString(),
        };
        const updatedActivityLog = [...(lead.activityLog || []), activity];
        try {
            await updateLead(lead.id, { activityLog: updatedActivityLog });
            setLead({ ...lead, activityLog: updatedActivityLog });
            toast({ title: "Activity Logged" });
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to log activity", variant: "destructive" });
        }
    };

    const handleClearFollowUp = async () => {
        if (!lead) return;
        try {
            await updateLead(lead.id, { nextFollowUpDate: null as any }); // supabase handles null
            const { nextFollowUpDate, ...rest } = lead;
            setLead(rest as LeadV2);
            toast({ title: "Follow-up Cleared" });
        } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to clear follow-up", variant: "destructive" });
        }
    }

    const formatCurrency = (amount?: number) => {
        if (typeof amount !== 'number') return "N/A";
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatPhoneNumber = (num?: string) => {
        if (!num) return "N/A";
        const cleanNum = num.replace(/\D/g, '');
        if (cleanNum.startsWith('91') && cleanNum.length === 12) {
            return `+91 ${cleanNum.slice(2, 7)} ${cleanNum.slice(7)}`;
        }
        if (cleanNum.length === 10) {
            return `+91 ${cleanNum.slice(0, 5)} ${cleanNum.slice(5)}`;
        }
        return num;
    };

    const formatDate = (dateString?: string, includeTime = false) => {
        if (!dateString || isNaN(new Date(dateString).getTime())) {
            return "__/__/____";
        }
        try {
            const formatString = includeTime ? "dd MMM yyyy, p" : "dd MMM yyyy";
            return format(new Date(dateString), formatString);
        } catch {
            return "__/__/____";
        }
    };

    if (isLoading) {
        return (
            <div className="flex-1 p-6 md:p-8 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <Skeleton className="h-40 w-full" />
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                    <div className="space-y-6">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (!lead) {
        return <div className="text-center p-8">Lead not found. Please go back to the leads page and select a lead.</div>;
    }

    return (
        <div className="flex-1 space-y-8 p-6 md:p-10 bg-muted/30">
            <Dialog open={!!editingNote} onOpenChange={(isOpen) => !isOpen && setEditingNote(null)}>
                {editingNote && <EditNoteDialog note={editingNote.note} onSave={handleSaveEditedNote} onCancel={() => setEditingNote(null)} />}
            </Dialog>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="shadow-sm border-border/50">
                        <CardContent className="p-10">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
                                <div className="flex-1 space-y-5">
                                    <h1 className="text-3xl font-bold tracking-tight">{displayId} - {lead.name}</h1>
                                    <div className="space-y-2.5 text-sm text-muted-foreground">
                                        <p className="flex items-center gap-2">
                                            <span className="font-medium text-foreground">Assign To:</span>
                                            <span>{lead.assignTo || "Unassigned"}</span>
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <span className="font-medium text-foreground">Created On:</span>
                                            <span>{formatDate(lead.createdOn)}</span>
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-foreground">Next Follow-up:</span>
                                            <span>{lead.nextFollowUpDate ? formatDate(lead.nextFollowUpDate, true) : "__/__/____"}</span>
                                            <Dialog open={isFollowUpOpen} onOpenChange={setIsFollowUpOpen}>
                                                <DialogTrigger asChild>
                                                    <Edit className="h-3.5 w-3.5 cursor-pointer hover:text-primary transition-colors" />
                                                </DialogTrigger>
                                                <FollowUpDialog lead={lead} onFinished={() => setIsFollowUpOpen(false)} />
                                            </Dialog>
                                            {lead.nextFollowUpDate && <Trash2 className="h-3.5 w-3.5 cursor-pointer text-red-500 hover:text-red-600 transition-colors" onClick={handleClearFollowUp} />}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-start md:items-end mt-4 md:mt-0 gap-4">
                                    <div className="flex items-center gap-3">
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button size="sm" variant="destructive" className="shadow-sm">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Delete Lead</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        Are you sure you want to delete this lead? This action cannot be undone.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction
                                                        onClick={async () => {
                                                            try {
                                                                await deleteLead(leadId as string);
                                                                toast({ title: "Lead Deleted Successfully" });
                                                                window.location.href = "/leads";
                                                            } catch (error) {
                                                                toast({ title: "Error", description: "Failed to delete lead", variant: "destructive" });
                                                            }
                                                        }}
                                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                    >
                                                        Delete
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                        <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button size="sm" className="shadow-sm">Add Payment +</Button>
                                            </DialogTrigger>
                                            <PaymentForm onFinished={() => setIsPaymentDialogOpen(false)} leadId={leadId as string} leadName={lead.name} />
                                        </Dialog>
                                        <a href={`tel:${lead.number}`} className="p-2.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors shadow-sm"><Phone className="h-5 w-5" /></a>
                                        <a href={`https://wa.me/${(lead.number || '').replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors shadow-sm">
                                            <WhatsAppIcon className="h-5 w-5 fill-current" />
                                        </a>
                                        <a href={`mailto:${lead.email}`} className="p-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors shadow-sm"><Mail className="h-5 w-5" /></a>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="font-semibold text-lg">{formatCurrency(lead.amount)}</p>
                                        <Select onValueChange={(val) => handleStatusChange(val as LeadStatus)} value={lead.stage}>
                                            <SelectTrigger className={`w-[140px] rounded-full text-xs font-semibold shadow-sm ${stageColors[lead.stage]}`}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.keys(stageColors).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-border/50">
                        <CardContent className="p-10">
                            <Tabs defaultValue="details">
                                <div className="flex justify-between items-center border-b pb-4 mb-6">
                                    <TabsList className="bg-transparent p-0 h-auto">
                                        <TabsTrigger value="details" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">Details</TabsTrigger>
                                        <TabsTrigger value="activity" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">Activities</TabsTrigger>
                                        <TabsTrigger value="tasks" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">Tasks</TabsTrigger>
                                        <TabsTrigger value="tickets" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">Tickets</TabsTrigger>
                                        <TabsTrigger value="invoices" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">Invoices</TabsTrigger>
                                        <TabsTrigger value="payments" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">Payments</TabsTrigger>
                                    </TabsList>
                                    <Dialog open={isEditLeadOpen} onOpenChange={setIsEditLeadOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="hover:bg-muted"><Edit className="h-4 w-4" /></Button>
                                        </DialogTrigger>
                                        <EditLeadDetailsDialog lead={lead} onFinished={() => setIsEditLeadOpen(false)} />
                                    </Dialog>
                                </div>
                                <TabsContent value="details" className="mt-0 min-h-[250px] px-2 py-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 text-sm">
                                        <div className="space-y-2.5">
                                            <p className="font-semibold text-foreground">Name</p>
                                            <p className="text-muted-foreground">{lead.name}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="font-semibold text-foreground">Mobile</p>
                                            <p className="text-muted-foreground">{formatPhoneNumber(lead.number)}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="font-semibold text-foreground">Email</p>
                                            <p className="text-muted-foreground">{lead.email}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="font-semibold text-foreground">DOB</p>
                                            <p className="text-muted-foreground">{formatDate(lead.dob)}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="font-semibold text-foreground">Lead Source</p>
                                            <p className="text-muted-foreground">{lead.leadSource || "N/A"}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="font-semibold text-foreground">Item</p>
                                            <p className="text-muted-foreground">{lead.item || "N/A"}</p>
                                        </div>
                                    </div>
                                </TabsContent>
                                <TabsContent value="activity" className="pt-6 min-h-[200px]">
                                    {lead.activityLog && lead.activityLog.length > 0 ? (
                                        <div className="space-y-4 text-sm">
                                            {lead.activityLog.slice().reverse().map((log, index) => (
                                                <div key={index} className="flex justify-between items-center">
                                                    <p className="text-muted-foreground">{log.type} Log - {log.message}</p>
                                                    <p className="text-muted-foreground text-xs">{format(new Date(log.timestamp), "dd MMM, p")}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : <p className="text-muted-foreground text-sm">Activity log will be shown here.</p>}
                                </TabsContent>
                                <TabsContent value="tasks" className="pt-6 min-h-[200px]">
                                    <Table>
                                        <TableHeader><TableRow><TableHead>Heading</TableHead><TableHead>Assignee</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                        <TableBody>
                                            {tasks && tasks.length > 0 ? tasks.map(task => (
                                                <TableRow key={task.id}><TableCell>{task.heading}</TableCell><TableCell>{task.assignTo}</TableCell><TableCell>{formatDate(task.dueDate)}</TableCell><TableCell>{task.status}</TableCell></TableRow>
                                            )) : <TableRow><TableCell colSpan={4} className="text-center h-24">No tasks for this lead.</TableCell></TableRow>}
                                        </TableBody>
                                    </Table>
                                </TabsContent>
                                <TabsContent value="tickets" className="pt-6 min-h-[200px]">
                                    <Table>
                                        <TableHeader><TableRow><TableHead>Heading</TableHead><TableHead>Assignee</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                        <TableBody>
                                            {tickets && tickets.length > 0 ? tickets.map(ticket => (
                                                <TableRow key={ticket.id}><TableCell>{ticket.heading}</TableCell><TableCell>{ticket.assignTo}</TableCell><TableCell>{format(new Date(ticket.dueDate as string), "dd MMM, p")}</TableCell><TableCell>{ticket.status}</TableCell></TableRow>
                                            )) : <TableRow><TableCell colSpan={4} className="text-center h-24">No tickets for this lead.</TableCell></TableRow>}
                                        </TableBody>
                                    </Table>
                                </TabsContent>
                                <TabsContent value="invoices" className="pt-6 min-h-[200px]">
                                    <Table>
                                        <TableHeader><TableRow><TableHead>Invoice #</TableHead><TableHead>Status</TableHead><TableHead>Due Date</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                                        <TableBody>
                                            {invoices && invoices.length > 0 ? invoices.map(invoice => (
                                                <TableRow key={invoice.id}>
                                                    <TableCell>{invoice.invoiceNumber}</TableCell>
                                                    <TableCell><Badge variant="outline" className={invoiceStatusColors[invoice.status]}>{invoice.status}</Badge></TableCell>
                                                    <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(invoice.totalAmount)}</TableCell>
                                                </TableRow>
                                            )) : <TableRow><TableCell colSpan={4} className="text-center h-24">No invoices for this lead.</TableCell></TableRow>}
                                        </TableBody>
                                    </Table>
                                </TabsContent>
                                <TabsContent value="payments" className="pt-6 min-h-[200px]">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Amount</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Method</TableHead>
                                                <TableHead>Reminder</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {payments && payments.length > 0 ? payments.map(payment => (
                                                <TableRow key={payment.id}>
                                                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                                                    <TableCell><Badge variant="outline" className={paymentStatusColors[payment.status]}>{payment.status}</Badge></TableCell>
                                                    <TableCell>{payment.method}</TableCell>
                                                    <TableCell>{payment.reminderDate ? formatDate(payment.reminderDate) : 'N/A'}</TableCell>
                                                </TableRow>
                                            )) : <TableRow><TableCell colSpan={4} className="text-center h-24">No payments recorded for this lead.</TableCell></TableRow>}
                                        </TableBody>
                                    </Table>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                    <Card className="shadow-sm border-border/50">
                        <CardHeader className="px-10 pt-10 pb-6">
                            <CardTitle className="text-lg">Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="px-10 pb-10">
                            <div className="flex flex-wrap gap-3">
                                <Button variant="default" size="sm" className="shadow-sm" onClick={() => logActivity('Mail', "Sent 'First Follow-up' Template")}>Log Mail</Button>
                                <Button variant="default" size="sm" className="shadow-sm" onClick={() => logActivity('WhatsApp', "Sent 'Intro' Template")}>Log WhatsApp</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Dialog open={isFollowUpOpen} onOpenChange={setIsFollowUpOpen}>
                        <DialogTrigger asChild>
                            <Button className="w-full shadow-sm h-11">Add Follow-up +</Button>
                        </DialogTrigger>
                        <FollowUpDialog lead={lead} onFinished={() => setIsFollowUpOpen(false)} />
                    </Dialog>

                    <Card className="shadow-sm border-border/50">
                        <CardHeader className="px-10 pt-10 pb-6">
                            <CardTitle className="text-lg">Quick Add</CardTitle>
                        </CardHeader>
                        <CardContent className="px-10 pb-10 space-y-3">
                            <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full justify-between h-11 shadow-sm hover:bg-muted/50">
                                        <span>Task</span>
                                        <PlusCircle className="text-primary h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                                <TaskForm onFinished={() => setIsTaskDialogOpen(false)} leadId={leadId as string} />
                            </Dialog>
                            <Dialog open={isTicketDialogOpen} onOpenChange={setIsTicketDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full justify-between h-11 shadow-sm hover:bg-muted/50">
                                        <span>Ticket</span>
                                        <PlusCircle className="text-primary h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                                <TicketForm onFinished={() => setIsTicketDialogOpen(false)} leadId={leadId as string} />
                            </Dialog>
                            <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full justify-between h-11 shadow-sm hover:bg-muted/50">
                                        <span>Invoice</span>
                                        <PlusCircle className="text-primary h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                                <InvoiceForm onFinished={() => setIsInvoiceDialogOpen(false)} leadId={leadId as string} leadName={lead.name} />
                            </Dialog>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-border/50">
                        <CardHeader className="px-10 pt-10 pb-6">
                            <CardTitle className="text-lg">Notes</CardTitle>
                        </CardHeader>
                        <CardContent className="px-10 pb-10 space-y-4">
                            <Textarea
                                id="notes-textarea"
                                placeholder="Type your note here..."
                                value={newNote}
                                onChange={(e) => setNewNote(e.target.value)}
                                className="min-h-[120px] resize-none"
                            />
                            <Button onClick={handleSaveNote} disabled={!newNote.trim()} className="w-full shadow-sm h-11">Save Note</Button>
                            {Array.isArray(lead.notes) && lead.notes.length > 0 && (
                                <div className="text-sm text-muted-foreground whitespace-pre-wrap border p-3 rounded-md max-h-60 overflow-y-auto space-y-3">
                                    {lead.notes.slice().reverse().map((note: any, index: number) => (
                                        <div key={index} className="border-b pb-2 last:border-b-0 group">
                                            <p>{note.text}</p>
                                            <div className="flex justify-between items-center mt-1">
                                                <p className="text-xs">{note.author} - {formatDistanceToNow(new Date(note.date), { addSuffix: true })}</p>
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setEditingNote({ index: lead.notes.length - 1 - index, note })}>
                                                        <Edit className="h-3 w-3" />
                                                    </Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:text-red-500">
                                                                <Trash2 className="h-3 w-3" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    This action cannot be undone. This will permanently delete this note.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleDeleteNote(note)}>Delete</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

