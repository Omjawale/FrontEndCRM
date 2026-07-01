"use client";

import React, { useState, useMemo, useCallback, lazy, Suspense } from "react";
import dynamic from 'next/dynamic';
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Phone,
  Mail,
  MoreHorizontal,
  Trash2,
  Search,
  CalendarDays,
  ArrowDownWideNarrow,
  Filter,
  Download,
  X,
  ChevronRight,
} from "lucide-react";
import type { LeadV2, LeadStatus, Filters, Task, Ticket } from "@/lib/types";
import { getLeads, deleteLead } from "@/lib/data";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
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
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { format, isToday, isFuture, isPast, startOfDay, endOfDay, isSameDay } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";

const CreateLeadForm = dynamic(() => import('@/components/forms/CreateLeadForm').then(mod => mod.CreateLeadForm), {
  loading: () => <div className="p-8"><Skeleton className="h-32 w-full" /></div>,
  ssr: false
});

const ImportLeadsDialogContent = dynamic(() => import('@/components/forms/ImportLeadsDialog').then(mod => mod.ImportLeadsDialogContent), {
  loading: () => <div className="p-8"><Skeleton className="h-32 w-full" /></div>,
  ssr: false
});

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.075-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.075-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
)

const stageColors: Record<LeadV2['stage'], string> = {
  New: "border-transparent bg-blue-100 text-blue-800",
  "Not-Contacted": "border-transparent bg-yellow-100 text-yellow-800",
  Interested: "border-transparent bg-orange-100 text-orange-800",
  Closed: "border-transparent bg-green-100 text-green-800",
  Rejected: "border-transparent bg-red-100 text-red-800",
};

function AddLeadDialog({ onLeadAdded }: { onLeadAdded: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Lead +</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>
        <CreateLeadForm onFinished={() => { setOpen(false); onLeadAdded(); }} />
      </DialogContent>
    </Dialog>
  );
}


function ImportLeadsDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Import</Button>
      </DialogTrigger>
      <ImportLeadsDialogContent onFinished={() => setOpen(false)} />
    </Dialog>
  );
}

function FilterSheet({
  open,
  onOpenChange,
  leads,
  applyFilters,
  activeFilters,
  clearFilters
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leads: LeadV2[];
  applyFilters: (filters: Filters) => void;
  activeFilters: Filters;
  clearFilters: () => void;
}) {
  const [filters, setFilters] = useState<Filters>(activeFilters);

  React.useEffect(() => {
    setFilters(activeFilters);
  }, [activeFilters, open]);

  const uniqueAssignees = useMemo(() => {
    if (!leads) return [];
    const assignees = new Set<string>();
    leads.forEach((lead) => {
      if (lead.assignTo) assignees.add(lead.assignTo);
    });
    return Array.from(assignees);
  }, [leads]);

  const uniqueLeadSources = useMemo(() => {
    if (!leads) return [];
    const sources = new Set<string>();
    leads.forEach((lead) => {
      if (lead.leadSource) sources.add(lead.leadSource);
    });
    return Array.from(sources);
  }, [leads]);

  const uniqueItems = useMemo(() => {
    if (!leads) return [];
    const items = new Set<string>();
    leads.forEach((lead) => {
      if (lead.item) items.add(lead.item);
    });
    return Array.from(items);
  }, [leads]);

  const handleApply = () => {
    applyFilters(filters);
    onOpenChange(false);
  };

  const handleClear = () => {
    clearFilters();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[350px] sm:w-[450px]">
        <SheetHeader>
          <SheetTitle>Apply Filters</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 py-6">
          <div className="space-y-2">
            <Label>Assign To</Label>
            <Select
              value={filters.assignTo}
              onValueChange={(value) => setFilters((f) => ({ ...f, assignTo: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Search By Team Member" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {uniqueAssignees.map((assignee) => (
                  <SelectItem key={assignee} value={assignee}>
                    {assignee}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Stage</Label>
            <Select
              value={filters.stage}
              onValueChange={(value) => setFilters((f) => ({ ...f, stage: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {Object.keys(stageColors).map((stage) => (
                  <SelectItem key={stage} value={stage}>
                    {stage}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Lead Source</Label>
            <Select
              value={filters.leadSource}
              onValueChange={(value) => setFilters((f) => ({ ...f, leadSource: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Search By Lead Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {uniqueLeadSources.map((source) => (
                  <SelectItem key={source} value={source}>
                    {source.charAt(0).toUpperCase() + source.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Item</Label>
            <Select
              value={filters.item}
              onValueChange={(value) => setFilters((f) => ({ ...f, item: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an item" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {uniqueItems.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !filters.date && "text-muted-foreground"
                  )}
                >
                  <CalendarDays className="mr-2 h-4 w-4" />
                  {filters.date ? (
                    format(filters.date, "LLL dd, y")
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="single"
                  selected={filters.date}
                  onSelect={(date) => setFilters((f) => ({ ...f, date: date || undefined }))}
                  numberOfMonths={1}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <SheetFooter>
          <Button variant="ghost" onClick={handleClear}>Clear Filter</Button>
          <Button onClick={handleApply}>Apply Filter</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}


export default function LeadsPage() {
  const [stageFilter, setStageFilter] = useState("ALL");
  const { toast } = useToast();
  const router = useRouter();

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const initialFilters: Filters = {
    assignTo: "all",
    stage: "all",
    leadSource: "all",
    item: "all",
    date: undefined,
  };
  const [activeFilters, setActiveFilters] = useState<Filters>(initialFilters);
  const [followUpFilter, setFollowUpFilter] = useState("Due Today");

  const [leads, setLeads] = useState<LeadV2[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getLeads();
      setLeads(data);
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to fetch leads", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const isFilterActive = useMemo(() => {
    return (
      activeFilters.assignTo !== "all" ||
      activeFilters.stage !== "all" ||
      activeFilters.leadSource !== "all" ||
      activeFilters.item !== "all" ||
      activeFilters.date !== undefined
    );
  }, [activeFilters]);

  const filteredLeads = useMemo(() => {
    if (!leads) return [];
    return leads.filter(lead => {
      const stageMatch = stageFilter === "ALL" || lead.stage.replace("-", "") === stageFilter;

      const filterMatch =
        (activeFilters.assignTo === "all" || lead.assignTo === activeFilters.assignTo) &&
        (activeFilters.stage === "all" || lead.stage === activeFilters.stage) &&
        (activeFilters.leadSource === "all" || lead.leadSource === activeFilters.leadSource) &&
        (activeFilters.item === "all" || lead.item === activeFilters.item) &&
        (!activeFilters.date || isSameDay(new Date(lead.createdOn), activeFilters.date));

      return stageMatch && filterMatch;
    });
  }, [leads, stageFilter, activeFilters]);

  const filteredFollowUps = useMemo(() => {
    if (!leads) return [];
    let followUpLeads = leads.filter(lead => lead.nextFollowUpDate);

    if (followUpFilter === "Due Today") {
      followUpLeads = followUpLeads.filter(lead => lead.nextFollowUpDate && isToday(new Date(lead.nextFollowUpDate)));
    } else if (followUpFilter === "Upcoming") {
      followUpLeads = followUpLeads.filter(lead => lead.nextFollowUpDate && isFuture(new Date(lead.nextFollowUpDate)));
    } else if (followUpFilter === "Overdue") {
      followUpLeads = followUpLeads.filter(lead =>
        lead.nextFollowUpDate &&
        isPast(new Date(lead.nextFollowUpDate)) &&
        !isToday(new Date(lead.nextFollowUpDate)) &&
        lead.stage !== 'Closed' &&
        lead.stage !== 'Rejected'
      );
    }
    return followUpLeads;
  }, [leads, followUpFilter]);

  const applyFilters = (filters: Filters) => {
    setActiveFilters(filters);
  };

  const clearFilters = useCallback(() => {
    setActiveFilters(initialFilters);
  }, [initialFilters]);

  const handleDownload = () => {
    if (!filteredLeads || filteredLeads.length === 0) {
      toast({
        variant: "destructive",
        title: "No Data to Export",
        description: "There are no leads to download based on the current filters.",
      });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(filteredLeads);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");

    // Generate buffer
    XLSX.writeFile(workbook, "leads.xlsx");

    toast({
      title: "Download Started",
      description: "Your leads are being downloaded as leads.xlsx.",
    });
  };


  const formatPhoneNumber = (num: string) => {
    if (!num) return "";
    const cleanNum = num.replace(/\D/g, '');
    if (cleanNum.startsWith('91') && cleanNum.length === 12) {
      return `+91 ${cleanNum.slice(2, 7)} ${cleanNum.slice(7)}`;
    }
    if (cleanNum.length === 10) {
      return `+91 ${cleanNum.slice(0, 5)} ${cleanNum.slice(5)}`;
    }
    return num;
  }

  const handleDelete = async (leadId: string, leadName: string) => {
    try {
      await deleteLead(leadId);
      setLeads(currentLeads => currentLeads.filter(lead => lead.id !== leadId));
      toast({
        title: "Lead Deleted",
        description: `${leadName} has been removed from the list.`,
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to delete lead.",
        variant: "destructive",
      });
    }
  };


  return (
    <div className="flex-1 space-y-6 p-6 md:p-8 animate-fade-in">
      <div className="flex items-center justify-between space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Leads</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-semibold text-foreground">All Leads</span>
        </div>
        <div className="flex items-center justify-end space-x-2">
          <AddLeadDialog onLeadAdded={fetchLeads} />
          <ImportLeadsDialog />
        </div>
      </div>

      <Tabs defaultValue="all-leads">
        <TabsList className="bg-transparent p-0 border-b rounded-none w-full justify-start">
          <div className="flex items-center">
            <TabsTrigger value="all-leads" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary data-[state=active]:text-primary rounded-none">ALL</TabsTrigger>
            <TabsTrigger value="follow-ups" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary data-[state=active]:text-primary rounded-none">Follow-ups</TabsTrigger>
          </div>
        </TabsList>
        <TabsContent value="all-leads" className="mt-4 animate-fade-in">
          <div className="bg-card shadow-sm rounded-lg">
            <div className="p-4 border-b flex justify-between items-center gap-4">
              <div className="flex items-center gap-4">
                <Tabs defaultValue="ALL" onValueChange={setStageFilter}>
                  <TabsList className="bg-muted p-1 rounded-md">
                    <TabsTrigger value="ALL">ALL</TabsTrigger>
                    <TabsTrigger value="New">New</TabsTrigger>
                    <TabsTrigger value="NotContacted">Not-Contacted</TabsTrigger>
                    <TabsTrigger value="Interested">Interested</TabsTrigger>
                    <TabsTrigger value="Closed">Closed</TabsTrigger>
                    <TabsTrigger value="Rejected">Rejected</TabsTrigger>
                  </TabsList>
                </Tabs>
                {isFilterActive && (
                  <Button variant="ghost" size="sm" className="gap-1 text-red-500 hover:text-red-600" onClick={clearFilters}>
                    <X className="h-4 w-4" />
                    Clear Filter
                  </Button>
                )}
              </div>
              {stageFilter === "ALL" && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => setIsFilterSheetOpen(true)}>
                    <Filter className="h-4 w-4" />
                    Filter
                  </Button>
                  <Button variant="outline" size="icon" onClick={handleDownload}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Number</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Assign To</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 10 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><div className="flex items-center space-x-2"><Skeleton className="h-5 w-5" /><Skeleton className="h-5 w-5" /><Skeleton className="h-5 w-5" /></div></TableCell>
                      </TableRow>
                    ))
                  ) : filteredLeads.length > 0 ? (
                    filteredLeads.map((lead, index) => (
                      <TableRow key={lead.id} className="cursor-pointer" onClick={() => router.push(`/leads/${lead.id}?serial=${index + 1}`)}>
                        <TableCell className="font-medium">
                          LD{String(index + 1).padStart(4, '0')}
                        </TableCell>
                        <TableCell>{lead.name}</TableCell>
                        <TableCell>{formatPhoneNumber(lead.number)}</TableCell>
                        <TableCell>{lead.email}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`font-semibold ${stageColors[lead.stage]}`}
                          >
                            {lead.stage}
                          </Badge>
                        </TableCell>
                        <TableCell>{lead.assignTo}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <a href={`tel:${lead.number}`} onClick={(e) => e.stopPropagation()} className="text-green-500 hover:text-green-600">
                              <Phone className="h-5 w-5" />
                            </a>
                            <a href={`https://wa.me/${lead.number.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-green-500 hover:text-green-600">
                              <WhatsAppIcon className="h-5 w-5 fill-current" />
                            </a>
                            <a href={`mailto:${lead.email}`} onClick={(e) => e.stopPropagation()} className="text-blue-500 hover:text-blue-600">
                              <Mail className="h-5 w-5" />
                            </a>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center h-48">No leads found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="follow-ups" className="mt-4 animate-fade-in">
          <div className="bg-card shadow-sm rounded-lg">
            <div className="p-4 border-b flex justify-between items-center gap-4">
              <Tabs defaultValue="Due Today" onValueChange={setFollowUpFilter}>
                <TabsList className="bg-muted p-1 rounded-md">
                  <TabsTrigger value="Due Today">Due Today</TabsTrigger>
                  <TabsTrigger value="Upcoming">Upcoming</TabsTrigger>
                  <TabsTrigger value="Overdue">Overdue</TabsTrigger>
                  <TabsTrigger value="All">All</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Id</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Mobile No.</TableHead>
                    <TableHead>Allocate To</TableHead>
                    <TableHead>Next Followup Date</TableHead>
                    <TableHead>Disposition</TableHead>
                    <TableHead>Created On</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={7}>
                          <Skeleton className="h-8 w-full" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : filteredFollowUps.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-48 text-center text-muted-foreground">
                        No Rows To Show
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredFollowUps.map((lead, index) => (
                      <TableRow key={lead.id} className="cursor-pointer" onClick={() => router.push(`/leads/${lead.id}`)}>
                        <TableCell>LD{String(index + 1).padStart(4, '0')}</TableCell>
                        <TableCell>{lead.name}</TableCell>
                        <TableCell>{lead.number}</TableCell>
                        <TableCell>{lead.assignTo || 'Unassigned'}</TableCell>
                        <TableCell>{lead.nextFollowUpDate ? format(new Date(lead.nextFollowUpDate), 'dd MMM yyyy, hh:mm a') : 'Not set'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`font-semibold ${stageColors[lead.stage]}`}>
                            {lead.stage}
                          </Badge>
                        </TableCell>
                        <TableCell>{format(new Date(lead.createdOn), 'dd MMM yyyy')}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <FilterSheet
        open={isFilterSheetOpen}
        onOpenChange={setIsFilterSheetOpen}
        leads={leads || []}
        applyFilters={applyFilters}
        activeFilters={activeFilters}
        clearFilters={clearFilters}
      />
    </div>
  );
}

