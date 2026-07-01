"use client";

import React from "react";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import dynamic from 'next/dynamic';

const PaymentFormContent = dynamic(() => import('@/components/forms/PaymentForm').then(mod => mod.PaymentFormContent), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});

export function PaymentForm({ onFinished, leadId, leadName }: { onFinished: () => void, leadId: string, leadName: string }) {

  return (
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>Add Payment for {leadName}</DialogTitle>
      </DialogHeader>
      <PaymentFormContent onFinished={onFinished} leadId={leadId} />
    </DialogContent>
  );
}

export default function PaymentPage() {
    return (
        <div>
            <h1>Add Payment</h1>
            {/* This page is not used directly, the PaymentForm is. */}
        </div>
    )
}
