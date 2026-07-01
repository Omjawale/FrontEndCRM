"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";
import type { LeadV2 } from "@/lib/types";

export function ImportLeadsDialogContent({ onFinished }: { onFinished: () => void }) {
    const [step, setStep] = useState(1);
    const [file, setFile] = useState<File | null>(null);
    const [fileHeaders, setFileHeaders] = useState<string[]>([]);
    const [fileData, setFileData] = useState<any[]>([]);
    const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
    const [duplicatesInFile, setDuplicatesInFile] = useState<any[]>([]);
    const [duplicatesInCrm, setDuplicatesInCrm] = useState<any[]>([]);
    const { toast } = useToast();
    const [existingLeads, setExistingLeads] = useState<LeadV2[]>([]);

    const resetState = () => {
        setStep(1);
        setFile(null);
        setFileHeaders([]);
        setFileData([]);
        setFieldMapping({});
        setDuplicatesInFile([]);
        setDuplicatesInCrm([]);
        onFinished();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const uploadedFile = e.target.files[0];
            setFile(uploadedFile);
            Papa.parse(uploadedFile, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    setFileHeaders(results.meta.fields || []);
                    setFileData(results.data);
                    const initialMapping: Record<string, string> = {};
                    const crmFields = ["name", "number", "email", "stage", "notes", "amount", "leadSource", "item"];
                    (results.meta.fields || []).forEach(header => {
                        const lowerHeader = header.toLowerCase().replace(/\s/g, '');
                        const foundField = crmFields.find(field => lowerHeader.includes(field));
                        if(foundField) {
                             initialMapping[header] = foundField;
                        } else {
                            initialMapping[header] = "Not-Mapped";
                        }
                    });
                    setFieldMapping(initialMapping);
                    toast({
                        title: "File Uploaded",
                        description: "Your file has been uploaded. Please proceed to map the fields.",
                    });
                    setStep(2);
                },
                error: (error: any) => {
                    toast({
                        variant: "destructive",
                        title: "Error parsing file",
                        description: error.message,
                    });
                }
            });
        }
    };
    
    const handleMappingChange = (fileHeader: string, crmField: string) => {
        setFieldMapping(prev => ({...prev, [fileHeader]: crmField}));
    }

    const checkDuplicates = () => {
        if (!fileData.length) {
            setStep(3);
            return;
        }

        const numberKey = Object.keys(fieldMapping).find(key => fieldMapping[key] === 'number');
        if (!numberKey) {
            toast({ variant: 'destructive', title: 'Number field not mapped', description: 'Please map the mobile number field.' });
            return;
        }
        
        const fileNumbers = new Set();
        const fileDuplicates: any[] = [];
        const crmDuplicates: any[] = [];
        
        const existingNumbers = new Set(existingLeads.map(lead => lead.number.replace(/\D/g, '').slice(-10)) || []);

        fileData.forEach(row => {
            const number = (row[numberKey] || '').toString().replace(/\D/g, '').slice(-10);
            if (!number) return;

            if (fileNumbers.has(number)) {
                fileDuplicates.push(row);
            } else {
                fileNumbers.add(number);
            }
            if(existingNumbers.has(number)) {
                crmDuplicates.push(row);
            }
        });

        setDuplicatesInFile(fileDuplicates);
        setDuplicatesInCrm(crmDuplicates);
        setStep(3);
    }


    const handleImport = async () => {
        if (!fileData.length) return;
        
        let importedCount = 0;

        const numberKey = Object.keys(fieldMapping).find(key => fieldMapping[key] === 'number');
        const fileDuplicateNumbers = new Set(duplicatesInFile.map(d => (d[numberKey] || '').toString().replace(/\D/g, '').slice(-10)));
        const crmDuplicateNumbers = new Set(duplicatesInCrm.map(d => (d[numberKey] || '').toString().replace(/\D/g, '').slice(-10)));
        
        const newLeads: LeadV2[] = [];
        fileData.forEach(row => {
            const leadData: Partial<LeadV2> = {
                id: `imported-${Date.now()}-${Math.random()}`,
                createdOn: new Date().toISOString(),
                assignTo: "Unassigned",
                activityLog: [],
                notes: []
            };
            
            for (const header in fieldMapping) {
                const crmField = fieldMapping[header];
                if (crmField !== 'Not-Mapped' && row[header] !== undefined) {
                    leadData[crmField as keyof LeadV2] = row[header];
                }
            }
            
            const number = numberKey ? (row[numberKey] || '').toString().replace(/\D/g, '').slice(-10) : '';

            if(fileDuplicateNumbers.has(number) || crmDuplicateNumbers.has(number)) {
                return;
            }

            if (leadData.name && leadData.number && leadData.email && leadData.stage) {
                 newLeads.push(leadData as LeadV2);
                 importedCount++;
            }
        });

        if (importedCount === 0) {
             toast({
                variant: "destructive",
                title: "Import Failed",
                description: "No new leads were imported. This may be due to duplicates or missing mandatory fields.",
            });
            return;
        }

        console.log("Importing new leads (simulated):", newLeads);
        toast({
            title: "Import Complete (Simulated)",
            description: `${importedCount} leads have been imported.`,
        });
        resetState();
    };

    const crmLeadFields = ["name", "number", "email", "stage", "notes", "amount", "leadSource", "item"];

    if (step === 1) {
        return (
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center">Import</DialogTitle>
                </DialogHeader>
                <div className="flex items-center justify-center w-full">
                    <label htmlFor="file-upload" className="flex flex-col justify-center items-center w-full h-32 bg-background rounded-lg border-2 border-dashed cursor-pointer hover:bg-muted/80">
                        <div className="flex flex-col justify-center items-center pt-5 pb-6">
                            <p className="text-sm text-muted-foreground">Drag & Drop File Here</p>
                        </div>
                        <Input id="file-upload" type="file" className="hidden" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" onChange={handleFileChange} />
                    </label>
                </div>
                <div className="flex flex-col space-y-2">
                    <Button type="button" onClick={() => document.getElementById('file-upload')?.click()} className="w-full">Upload CSV/Excel</Button>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary" className="w-full">Close</Button>
                    </DialogClose>
                </div>
            </DialogContent>
        );
    }

    if (step === 2) {
        return (
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Import &gt; Field Mapping</DialogTitle>
                    <DialogDescription>*Mobile Number Mapping Is Mandatory</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 items-center">
                    <div>
                        <Label className="font-semibold">Files Columns</Label>
                        <div className="space-y-2 mt-2">
                            {fileHeaders.map(header => (
                                <Input key={header} value={header} readOnly className="bg-muted/50 border-dashed" />
                            ))}
                        </div>
                    </div>
                    <div>
                        <Label className="font-semibold">Lead Fields</Label>
                        <div className="space-y-2 mt-2">
                            {fileHeaders.map(header => (
                            <Select key={header} value={fieldMapping[header]} onValueChange={(value) => handleMappingChange(header, value)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {crmLeadFields.map(f => <SelectItem key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</SelectItem>)}
                                    <SelectItem value="Not-Mapped">Not-Mapped</SelectItem>
                                </SelectContent>
                            </Select>
                            ))}
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={checkDuplicates}>Next</Button>
                </DialogFooter>
            </DialogContent>
        );
    }

    if (step === 3) {
        return (
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Import &gt; Field Mapping &gt; Duplicate</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="rounded-lg border p-4">
                        <h3 className="font-semibold">File Duplicate with the Same Number</h3>
                        <p className="text-sm text-muted-foreground mt-1">{duplicatesInFile.length} Duplicates!</p>
                        <p className="text-sm text-muted-foreground">
                            {duplicatesInFile.length > 0 ? "Duplicate leads found in the file." : "No duplicate leads found in the file."}
                        </p>
                    </div>
                        <div className="rounded-lg border p-4">
                        <h3 className="font-semibold">Leads From The File Which are Already Present In CRM Based on Number</h3>
                            <p className="text-sm text-muted-foreground mt-1">{duplicatesInCrm.length} Duplicates!</p>
                            <p className="text-sm text-muted-foreground">
                            {duplicatesInCrm.length > 0 ? "Leads from the file already exist in the CRM." : "No existing duplicate lead found."}
                        </p>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                    <Button onClick={handleImport}>Import</Button>
                </DialogFooter>
            </DialogContent>
        );
    }
    
    return null;
}

    