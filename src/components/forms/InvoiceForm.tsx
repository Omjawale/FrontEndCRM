"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@/lib/types";
import { DialogFooter } from "../ui/dialog";
import { products as mockProducts } from "@/lib/data-static";
import { createInvoice } from "@/lib/data";

const invoiceItemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
});

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  issueDate: z.date({ required_error: "Issue date is required." }),
  dueDate: z.date({ required_error: "Due date is required." }),
  status: z.enum(["Draft", "Sent", "Paid", "Overdue"]),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  taxRate: z.coerce.number().min(0).max(100).default(0),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export function InvoiceFormContent({ onFinished, leadId, leadName }: { onFinished: () => void, leadId: string, leadName: string }) {
  const { toast } = useToast();
  const [products] = useState<Product[]>(mockProducts);

  const productMap = useMemo(() => {
    if (!products) return new Map();
    return new Map(products.map(p => [p.id, p]));
  }, [products]);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      status: "Draft",
      items: [{ productId: "", quantity: 1, price: 0 }],
      taxRate: 18,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedItems = form.watch("items");
  const watchedTaxRate = form.watch("taxRate");

  const { subTotal, taxAmount, totalAmount } = useMemo(() => {
    const sub = watchedItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = sub * (watchedTaxRate / 100);
    const total = sub + tax;
    return { subTotal: sub, taxAmount: tax, totalAmount: total };
  }, [watchedItems, watchedTaxRate]);

  useEffect(() => {
    watchedItems.forEach((item, index) => {
      const product = productMap.get(item.productId);
      if (product && item.price !== product.price) {
        form.setValue(`items.${index}.price`, product.price);
      }
    });
  }, [watchedItems, productMap, form]);


  const onSubmit = async (values: InvoiceFormValues) => {
    try {
      await createInvoice({
        ...values,
        leadId: leadId,
        leadName: leadName,
        issueDate: values.issueDate.toISOString(),
        dueDate: values.dueDate.toISOString(),
        subTotal,
        taxAmount,
        totalAmount,
      });
      toast({ title: "Invoice Created", description: "The new invoice has been saved." });
      onFinished();
      form.reset();
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to create invoice", variant: "destructive" });
    }
  };

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Top Row: Invoice #, Dates, Status */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <FormField control={form.control} name="invoiceNumber" render={({ field }) => (<FormItem><FormLabel>Invoice #</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
          <FormField control={form.control} name="issueDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Issue Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
          <FormField control={form.control} name="dueDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Due Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
          <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>{["Draft", "Sent", "Paid", "Overdue"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
        </div>

        {/* Items Section */}
        <div className="space-y-2 pt-4">
          <h3 className="text-lg font-semibold">Items</h3>
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-end gap-2">
                <FormField control={form.control} name={`items.${index}.productId`} render={({ field }) => (
                  <FormItem className="flex-grow">
                    <FormLabel className={cn(index !== 0 && "sr-only")}>Product</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select a product" /></SelectTrigger></FormControl>
                      <SelectContent>{products?.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (<FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>Qty</FormLabel><FormControl><Input {...field} type="number" className="w-20" /></FormControl></FormItem>)} />
                <FormField control={form.control} name={`items.${index}.price`} render={({ field }) => (<FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>Price</FormLabel><FormControl><Input {...field} type="number" readOnly className="w-28 bg-muted/50" /></FormControl></FormItem>)} />
                <FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>Total</FormLabel><Input value={formatCurrency(watchedItems[index].price * watchedItems[index].quantity)} readOnly className="w-32 bg-muted/50" /></FormItem>
                <Button type="button" variant="ghost" size="icon" className="text-red-500" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ productId: "", quantity: 1, price: 0 })} className="gap-1 mt-2"><Plus className="h-4 w-4" />Add Item</Button>
        </div>

        {/* Totals Section */}
        <div className="flex justify-end pt-4">
          <div className="w-full max-w-sm space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(subTotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Tax (GST)</span>
              <div className="flex items-center gap-2">
                <FormField control={form.control} name="taxRate" render={({ field }) => (<FormItem><FormControl><Input type="number" {...field} className="w-20 h-8" /></FormControl></FormItem>)} /> %
              </div>
            </div>
            <div className="flex justify-between">
              <span></span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-6">
          <Button type="submit">Create Invoice</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
