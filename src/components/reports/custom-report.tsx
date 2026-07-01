"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PlusCircle, Save } from "lucide-react";

export function CustomReport() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Custom Report Builder</CardTitle>
                <CardDescription>
                    Create your own reports by selecting fields, applying filters, and grouping data.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                {/* Data Source Selection */}
                <div className="space-y-4 p-4 border rounded-lg">
                    <h3 className="font-semibold">1. Select Data Source</h3>
                    <Select defaultValue="leads">
                        <SelectTrigger className="w-[280px]">
                            <SelectValue placeholder="Select a data source" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="leads">Leads</SelectItem>
                            <SelectItem value="calls" disabled>Calls (coming soon)</SelectItem>
                            <SelectItem value="tickets" disabled>Tickets (coming soon)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Field Selection */}
                <div className="space-y-4 p-4 border rounded-lg">
                     <h3 className="font-semibold">2. Choose Columns</h3>
                     <p className="text-sm text-muted-foreground">Select the fields you want to include in your report.</p>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center space-x-2"><Checkbox id="c_name" defaultChecked /><Label htmlFor="c_name">Lead Name</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_owner" defaultChecked /><Label htmlFor="c_owner">Owner</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_stage" defaultChecked /><Label htmlFor="c_stage">Stage</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_source" defaultChecked /><Label htmlFor="c_source">Source</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_created" /><Label htmlFor="c_created">Created Date</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_value" /><Label htmlFor="c_value">Value</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_last" /><Label htmlFor="c_last">Last Activity</Label></div>
                        <div className="flex items-center space-x-2"><Checkbox id="c_branch" /><Label htmlFor="c_branch">Branch</Label></div>
                     </div>
                </div>

                {/* Filters & Grouping */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4 p-4 border rounded-lg">
                        <h3 className="font-semibold">3. Add Filters</h3>
                         <div className="flex items-center gap-2">
                             <Select><SelectTrigger className="w-full"><SelectValue placeholder="Field" /></SelectTrigger></Select>
                             <Select><SelectTrigger className="w-full"><SelectValue placeholder="Operator" /></SelectTrigger></Select>
                             <Select><SelectTrigger className="w-full"><SelectValue placeholder="Value" /></SelectTrigger></Select>
                         </div>
                         <Button variant="outline" size="sm" className="w-full gap-2"><PlusCircle />Add Filter</Button>
                    </div>
                    <div className="space-y-4 p-4 border rounded-lg">
                        <h3 className="font-semibold">4. Group & Aggregate</h3>
                        <Select>
                            <SelectTrigger><SelectValue placeholder="Group by..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="owner">Owner</SelectItem>
                                <SelectItem value="stage">Stage</SelectItem>
                                <SelectItem value="source">Source</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline">Preview Report</Button>
                    <Button><Save className="mr-2 h-4 w-4" />Save as Template</Button>
                </div>

            </CardContent>
        </Card>
    );
}