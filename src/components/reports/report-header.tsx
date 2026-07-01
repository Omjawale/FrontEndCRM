
"use client";

import React, { useState } from "react";
import { DateRange } from "react-day-picker";
import {
  FileDown,
  Search,
  Share2,
  Clock,
  Save,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ScheduleDialogContent } from "@/components/reports/schedule-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReportHeaderProps {
    onDateChange: (range: DateRange | undefined) => void;
    onReset: () => void;
}

export function ReportHeader({ onDateChange, onReset }: ReportHeaderProps) {
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    return (
         <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b bg-background px-4">
            <SidebarTrigger className="md:hidden" />
            <div className="flex-1 flex items-center gap-2">
                <DateRangePicker onDateChange={onDateChange} />
                <Select>
                <SelectTrigger className="w-[180px] hidden md:flex">
                    <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="main">Main Branch</SelectItem>
                    <SelectItem value="north">North Branch</SelectItem>
                </SelectContent>
                </Select>
                <Select>
                <SelectTrigger className="w-[180px] hidden lg:flex">
                    <SelectValue placeholder="All Teams" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="sales-a">Sales Team A</SelectItem>
                    <SelectItem value="sales-b">Sales Team B</SelectItem>
                </SelectContent>
                </Select>
                <div className="relative flex-1 max-w-xs hidden sm:block">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search reports..." className="pl-8" />
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex"><Save className="mr-2 h-4 w-4"/>Save View</Button>
                <Button variant="outline" size="sm" className="hidden sm:inline-flex"><Share2 className="mr-2 h-4 w-4"/>Share</Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm"><FileDown className="mr-2 h-4 w-4"/>Export</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Export as CSV</DropdownMenuItem>
                    <DropdownMenuItem>Export as XLSX</DropdownMenuItem>
                    <DropdownMenuItem>Export as PDF</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="hidden lg:inline-flex"><Clock className="mr-2 h-4 w-4"/>Schedule</Button>
                  </DialogTrigger>
                  <DialogContent>
                      <ScheduleDialogContent onFinished={() => setIsScheduleOpen(false)} />
                  </DialogContent>
                </Dialog>
                <Button variant="ghost" size="icon" onClick={onReset} title="Reset Filters"><RotateCcw className="h-4 w-4" /></Button>
            </div>
        </header>
    )
}

    