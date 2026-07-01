"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormField, FormControl, FormLabel, FormMessage, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@/lib/types";

const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  description: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function ProductForm({ onFinished, productToEdit }: { onFinished: () => void; productToEdit?: Product | null }) {
  const { toast } = useToast();
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: productToEdit || { name: "", price: 0, description: "" },
  });

  useEffect(() => {
    form.reset(productToEdit || { name: "", price: 0, description: "" });
  }, [productToEdit, form]);

  const onSubmit = (values: ProductFormValues) => {
    if (productToEdit) {
      console.log("Updating item (simulated)", values);
      toast({ title: "Item Updated", description: `${values.name} has been updated.` });
    } else {
      console.log("Adding item (simulated)", values);
      toast({ title: "Item Added", description: `${values.name} has been added.` });
    }
    onFinished();
  };

  return (
    <>
      <DialogHeader><DialogTitle>{productToEdit ? "Edit Item" : "Add Item"}</DialogTitle></DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Item Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
          <FormField control={form.control} name="price" render={({ field }) => ( <FormItem><FormLabel>Price</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
          <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
          <DialogFooter><Button type="submit">{productToEdit ? "Save Changes" : "Add Item"}</Button></DialogFooter>
        </form>
      </Form>
    </>
  );
}
