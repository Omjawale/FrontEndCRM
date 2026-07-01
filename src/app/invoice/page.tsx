"use client";

import React from "react";
import dynamic from 'next/dynamic';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

const InvoiceFormContent = dynamic(() => import('@/components/forms/InvoiceForm').then(mod => mod.InvoiceFormContent), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});

export function InvoiceForm({ onFinished, leadId, leadName }: { onFinished: () => void, leadId: string, leadName: string }) {

  return (
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader>
        <DialogTitle>Create New Invoice for {leadName}</DialogTitle>
      </DialogHeader>
      <InvoiceFormContent onFinished={onFinished} leadId={leadId} leadName={leadName} />
    </DialogContent>
  );
}

export default function InvoicePage() {
    return (
        <div>
            <h1>Create Invoice</h1>
            {/* This page is not used directly, the InvoiceForm is. */}
        </div>
    )
}
